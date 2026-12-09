import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const releasesPage = 'https://github.com/shenyingjun5/cast-anything/releases';
const assetHost = new Set(['github.com', 'release-assets.githubusercontent.com', 'objects.githubusercontent.com']);
const maxInstallerBytes = 1024 * 1024 * 1024;

function probe(cli) {
  const expected = process.platform === 'win32' ? 'cast-sender-cli.exe' : 'cast-sender-cli';
  if (!path.isAbsolute(cli) || path.basename(cli).toLowerCase() !== expected) return null;
  try {
    if (!fs.statSync(cli).isFile()) return null;
    const result = spawnSync(cli, ['--version'], { cwd: path.dirname(cli), encoding: 'utf8', windowsHide: true, timeout: 5000 });
    if (result.status !== 0) return null;
    const reply = JSON.parse(result.stdout);
    if (reply.ok && reply.data?.host_kind === 'runtime' && reply.data.automation_schema_version) {
      return { cli, version: reply.data.version };
    }
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
  }
  return null;
}

export function validateRelease(entry) {
  if (!entry || typeof entry.tag !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._/-]{0,95}$/.test(entry.tag) || entry.tag.split('/').some((part) => !part || part === '.' || part === '..') ||
      !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}\.exe$/.test(entry.file) || !Number.isSafeInteger(entry.bytes) ||
      entry.bytes <= 0 || entry.bytes > maxInstallerBytes || !/^[0-9a-f]{64}$/i.test(entry.sha256) ||
      !/^[0-9a-f]{40}$/i.test(entry.signerThumbprint)) {
    throw new Error('The packaged Windows Runtime release entry is invalid.');
  }
  return entry;
}

async function fetchAsset(url, signal, request) {
  for (let count = 0; count < 5; count += 1) {
    if (url.protocol !== 'https:' || !assetHost.has(url.hostname) || url.port || url.username || url.password) {
      throw new Error('Runtime download left the allowed GitHub release hosts.');
    }
    const response = await request(url, { redirect: 'manual', signal });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const redirect = response.headers.get('location');
      await response.body?.cancel();
      if (!redirect) break;
      url = new URL(redirect, url);
      continue;
    }
    if (response.status !== 200 || !response.body) throw new Error(`Runtime download failed (HTTP ${response.status}).`);
    return response.body;
  }
  throw new Error('Runtime download did not resolve to a release asset.');
}

export async function downloadRuntime(entry, file, request = fetch) {
  validateRelease(entry);
  const url = new URL(`${releasesPage}/download/${encodeURIComponent(entry.tag)}/${entry.file}`);
  const signal = AbortSignal.timeout(5 * 60_000);
  const body = await fetchAsset(url, signal, request);
  const hash = createHash('sha256');
  let bytes = 0;
  const verifier = new Transform({
    transform(chunk, encoding, callback) {
      bytes += chunk.length;
      if (bytes > entry.bytes) {
        callback(new Error('Runtime installer exceeds the declared size.'));
        return;
      }
      hash.update(chunk);
      callback(null, chunk);
    },
  });
  await pipeline(Readable.fromWeb(body), verifier, fs.createWriteStream(file, { flags: 'wx', mode: 0o600 }), { signal });
  if (bytes !== entry.bytes || hash.digest('hex') !== entry.sha256.toLowerCase()) {
    throw new Error('Runtime installer size or SHA-256 differs from the release entry.');
  }
}

function installWindows(file, signerThumbprint) {
  const signature = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `
    $signature = Get-AuthenticodeSignature -LiteralPath $env:CAST_ANYTHING_INSTALLER
    if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Thumbprint -ne $env:CAST_ANYTHING_SIGNER) { exit 1 }
  `], {
    env: { ...process.env, CAST_ANYTHING_INSTALLER: file, CAST_ANYTHING_SIGNER: signerThumbprint },
    windowsHide: true, timeout: 30_000,
  });
  if (signature.status !== 0) throw new Error('Runtime installer did not pass Windows publisher verification.');
  const installed = spawnSync(file, ['/S'], { cwd: path.dirname(file), windowsHide: true, timeout: 5 * 60_000 });
  if (installed.status !== 0) throw new Error('The Runtime installer did not complete successfully.');
}

export async function ensureRuntime(explicit) {
  const override = explicit ?? process.env.CAST_SENDER_CLI;
  if (override !== undefined) {
    const runtime = probe(override);
    if (!runtime) throw new Error('The selected Runtime CLI is unavailable or is not an independent Runtime.');
    return { ...runtime, status: 'reused' };
  }
  if (process.platform !== 'win32' || !process.env.LOCALAPPDATA) {
    throw new Error(`No automatic Runtime installer for this platform. Install an available official Runtime and pass --runtime-cli with its absolute path. ${releasesPage}`);
  }
  const programs = path.join(process.env.LOCALAPPDATA, 'Programs');
  const cli = path.join(programs, 'LabiCastRuntime', 'cast-sender-cli.exe');
  const existing = probe(cli);
  if (existing) return { ...existing, status: 'reused' };
  if (fs.existsSync(cli)) throw new Error('The installed Runtime did not pass its CLI check. Repair it before running setup again.');

  const catalog = JSON.parse(fs.readFileSync(new URL('./runtime-releases.json', import.meta.url), 'utf8'));
  if (catalog.schemaVersion !== 1) throw new Error('Unsupported Runtime release catalog.');
  const entry = catalog.windows?.[process.arch];
  if (!entry) throw new Error(`No approved Windows ${process.arch} Runtime installer in this npm build. ${releasesPage}`);
  validateRelease(entry);

  fs.mkdirSync(programs, { recursive: true });
  const lock = path.join(programs, '.cast-anything-runtime-setup.lock');
  let lockHandle;
  try {
    lockHandle = fs.openSync(lock, 'wx');
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error(`Another Runtime setup may be running. Retry after it finishes. If it was interrupted, check and remove the stale lock at ${lock}.`);
    throw error;
  }
  try {
    const ready = probe(cli);
    if (ready) return { ...ready, status: 'reused' };
    if (fs.existsSync(cli)) throw new Error('A Runtime appeared during setup but did not pass its CLI check.');
    const scratch = fs.mkdtempSync(path.join(fs.realpathSync(tmpdir()), 'cast-anything-'));
    const file = path.join(scratch, entry.file);
    try {
      await downloadRuntime(entry, file);
      installWindows(file, entry.signerThumbprint);
      const installed = probe(cli);
      if (!installed) throw new Error('Runtime installed but its native CLI could not be verified.');
      return { ...installed, status: 'installed' };
    } finally {
      try {
        fs.rmSync(file, { force: true });
        fs.rmdirSync(scratch);
      } catch {
        console.error(`Could not remove the Runtime download directory: ${scratch}`);
      }
    }
  } finally {
    fs.closeSync(lockHandle);
    try {
      fs.unlinkSync(lock);
    } catch {
      console.error(`Could not remove the Runtime setup lock: ${lock}`);
    }
  }
}
