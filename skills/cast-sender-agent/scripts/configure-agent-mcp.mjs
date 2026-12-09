import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

const serverName = 'cast-anything';
const serverArgs = ['mcp', '--stdio'];
const restart = {
  workbuddy: 'Restart WorkBuddy or save the existing configuration in Custom Connector to reload it. If prompted, trust only Cast Anything, then open a new chat.',
  codex: 'Open a new Codex chat or terminal session. Restart Codex if the new chat does not load Cast Anything.',
  'claude-code': 'Restart the Claude Code session and check /mcp.',
  cursor: 'Reload the Cursor window and check the MCP settings before opening a new chat.',
};

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd, encoding: 'utf8', windowsHide: true, timeout: 15_000,
  });
  if (result.error || result.status !== 0) {
    throw new Error(`Cannot run ${command} ${args.slice(0, 2).join(' ')}. Check the installation or use the manual setup.`);
  }
  return result.stdout;
}

function readFile(file) {
  try {
    if (!fs.lstatSync(file).isFile()) throw new Error(`Expected a regular config file: ${file}`);
    return fs.readFileSync(file);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function sameLauncher(entry, cli) {
  if (typeof entry?.command !== 'string' || !path.isAbsolute(entry.command)) return false;
  const comparable = (value) => process.platform === 'win32' ? path.normalize(value).toLowerCase() : path.normalize(value);
  return (entry.type === undefined || entry.type === 'stdio') && comparable(entry.command) === comparable(cli) &&
    Array.isArray(entry.args) && entry.args.length === serverArgs.length && serverArgs.every((arg, index) => entry.args[index] === arg);
}

function existingServer(servers, cli) {
  const named = servers.find(([name]) => name === serverName);
  if (named && !sameLauncher(named[1], cli)) {
    throw new Error(`A different ${serverName} entry already exists. Review it in the host settings. It was preserved.`);
  }
  const same = named ?? servers.find(([, entry]) => sameLauncher(entry, cli));
  if (!same) return null;
  return { status: same[1].enabled === false || same[1].disabled === true ? 'disabled' : 'already_configured', server: same[0] };
}

function mergeJson(file, source, config) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const suffix = `.cast-anything-${randomUUID()}`;
  const temporary = `${file}${suffix}.tmp`;
  const backup = source === null ? undefined : `${file}${suffix}.bak`;
  const priorText = source?.toString('utf8') ?? '';
  const bom = priorText.startsWith('\uFEFF') ? '\uFEFF' : '';
  const newline = priorText.includes('\r\n') ? '\r\n' : '\n';
  const serialized = bom + (JSON.stringify(config, null, 2) + '\n').replaceAll('\n', newline);
  try {
    fs.writeFileSync(temporary, serialized, { flag: 'wx', mode: 0o600, flush: true });
    if (source === null) {
      // Publish without overwriting a file the host has just created.
      fs.linkSync(temporary, file);
    } else {
      fs.writeFileSync(backup, source, { flag: 'wx', mode: 0o600, flush: true });
      if (!readFile(file)?.equals(source)) throw new Error(`Config changed while being read: ${file}. Retry after closing the settings editor.`);
      fs.chmodSync(temporary, fs.statSync(file).mode & 0o777);
      fs.renameSync(temporary, file);
    }
  } finally {
    fs.rmSync(temporary, { force: true });
  }
  return backup;
}

function configureJson(file, cli, apply) {
  const source = readFile(file);
  let config;
  try {
    config = source === null ? {} : JSON.parse(source.toString('utf8').replace(/^\uFEFF/, ''));
  } catch {
    throw new Error(`Cannot parse JSON config: ${file}. Repair it or use the host settings.`);
  }
  if (!isObject(config) || (Object.hasOwn(config, 'mcpServers') && !isObject(config.mcpServers))) {
    throw new Error(`Invalid MCP configuration structure: ${file}`);
  }
  const servers = config.mcpServers ?? {};
  const existing = existingServer(Object.entries(servers), cli);
  if (existing) return existing;
  if (!apply) return { status: 'would_configure', server: serverName };
  config.mcpServers = { ...servers, [serverName]: { type: 'stdio', command: cli, args: serverArgs } };
  return { status: 'configured', server: serverName, backup: mergeJson(file, source, config) };
}

function configureCodex(cli, apply, home) {
  const list = () => JSON.parse(run('codex', ['mcp', 'list', '--json'], home));
  const servers = list();
  if (!Array.isArray(servers)) throw new Error('Unrecognized Codex MCP list. Use the Codex MCP settings.');
  const existing = existingServer(servers.map(({ name, transport, enabled }) => [name, { ...transport, enabled }]), cli);
  if (existing) return existing;
  if (!apply) return { status: 'would_configure', server: serverName };
  run('codex', ['mcp', 'add', serverName, '--', cli, ...serverArgs], home);
  const added = list().find(({ name }) => name === serverName);
  if (!sameLauncher(added?.transport, cli)) throw new Error('Codex did not report the expected MCP entry after registration. Check Codex settings.');
  return { status: added.enabled === false ? 'disabled' : 'configured', server: serverName };
}

function main() {
  const [agent, cli, applyFlag, extra] = process.argv.slice(2);
  if (!Object.hasOwn(restart, agent) || !cli || !path.isAbsolute(cli) || (applyFlag !== undefined && applyFlag !== '--apply') || extra !== undefined) {
    throw new Error('Usage: node configure-agent-mcp.mjs <codex|workbuddy|claude-code|cursor> <absolute path to installed Runtime CLI> [--apply]');
  }
  const runtimeName = process.platform === 'win32' ? 'cast-sender-cli.exe' : 'cast-sender-cli';
  if (path.basename(cli).toLowerCase() !== runtimeName || !fs.statSync(cli).isFile()) {
    throw new Error('Select the installed native cast-sender-cli from the official Runtime package.');
  }
  const version = JSON.parse(run(cli, ['--version'], path.dirname(cli)));
  if (!version.ok || version.data?.host_kind !== 'runtime' || !version.data.automation_schema_version) {
    throw new Error('The selected CLI does not identify itself as the independent Runtime. See the setup instructions for Desktop-hosted versions.');
  }
  const home = homedir();
  const configPaths = {
    workbuddy: path.join(home, '.workbuddy', 'mcp.json'),
    codex: path.join(process.env.CODEX_HOME || path.join(home, '.codex'), 'config.toml'),
    'claude-code': path.join(home, '.claude.json'),
    cursor: path.join(home, '.cursor', 'mcp.json'),
  };
  const file = configPaths[agent];
  const apply = applyFlag === '--apply';
  const result = agent === 'codex' ? configureCodex(cli, apply, home) : configureJson(file, cli, apply);
  const nextByStatus = {
    would_configure: 'Run the same command with --apply to register Cast Anything.',
    disabled: `Enable ${result.server} in the host MCP settings, then reload the host.`,
  };
  console.log(JSON.stringify({ agent, config: file, ...result, next: nextByStatus[result.status] ?? restart[agent] }, null, 2));
}

try {
  main();
} catch (error) {
  console.error(error instanceof SyntaxError ? 'An installed tool returned an unexpected configuration or version response.' : error.message);
  process.exitCode = 1;
}
