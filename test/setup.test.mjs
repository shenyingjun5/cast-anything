import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { resolveAgent } from '../setup/agent.mjs';
import { downloadRuntime, validateRelease } from '../setup/runtime.mjs';

test('explicit host wins and only the nearest supported host is selected', () => {
  const parents = () => ['node.exe', 'C:\\Program Files\\WorkBuddy\\WorkBuddy-app.exe', 'Codex.exe'];
  assert.deepEqual(resolveAgent(undefined, {}, parents), { agent: 'workbuddy', selectedBy: 'process' });
  assert.deepEqual(resolveAgent('cursor', { CAST_ANYTHING_AGENT: 'codex' }, parents), { agent: 'cursor', selectedBy: 'flag' });
  assert.deepEqual(resolveAgent(undefined, { CAST_ANYTHING_AGENT: 'claude-code' }, parents), { agent: 'claude-code', selectedBy: 'CAST_ANYTHING_AGENT' });
  assert.deepEqual(resolveAgent(undefined, { CODEX_THREAD_ID: 'from-codex' }, () => []), { agent: 'codex', selectedBy: 'environment' });
  assert.throws(() => resolveAgent(undefined, { CODEX_THREAD_ID: 'codex', CLAUDECODE: '1' }, () => []), /Could not identify/);
  assert.throws(() => resolveAgent('unknown', {}, parents), /Choose --agent/);
});

const payload = Buffer.from('cast-anything installer test fixture');
const release = {
  tag: 'runtime/windows/v0.1.0', file: 'LabiCastRuntime-x64-Setup.exe',
  bytes: payload.length, sha256: createHash('sha256').update(payload).digest('hex'), signerThumbprint: 'a'.repeat(40),
};

test('reject incomplete and escaping release references', () => {
  assert.equal(validateRelease(release), release);
  for (const entry of [{}, { ...release, tag: 'runtime/../other' }, { ...release, file: '../unsafe.exe' }, { ...release, signerThumbprint: '' }]) {
    assert.throws(() => validateRelease(entry), /invalid/);
  }
});

test('verify GitHub release origin, redirects, bytes and checksum', async () => {
  const scratch = fs.mkdtempSync(path.join(fs.realpathSync(tmpdir()), 'cast-anything-download-test-'));
  const file = path.join(scratch, release.file);
  try {
    const urls = [];
    await downloadRuntime(release, file, async (url) => {
      urls.push(url.href);
      return urls.length === 1 ? new Response(null, { status: 302, headers: { location: 'https://release-assets.githubusercontent.com/path' } }) : new Response(payload);
    });
    assert.equal(urls[0], 'https://github.com/shenyingjun5/cast-anything/releases/download/runtime%2Fwindows%2Fv0.1.0/LabiCastRuntime-x64-Setup.exe');
    assert.deepEqual(fs.readFileSync(file), payload);
    fs.unlinkSync(file);
    await assert.rejects(downloadRuntime(release, file, async () => new Response(null, { status: 302, headers: { location: 'http://example.com/invalid.exe' } })), /allowed GitHub/);
    assert.equal(fs.existsSync(file), false);
    await assert.rejects(downloadRuntime({ ...release, sha256: '0'.repeat(64) }, file, async () => new Response(payload)), /SHA-256/);
    fs.unlinkSync(file);
    await assert.rejects(downloadRuntime({ ...release, bytes: payload.length - 1 }, file, async () => new Response(payload)), /declared size/);
  } finally {
    fs.rmSync(file, { force: true });
    fs.rmdirSync(scratch);
  }
});
