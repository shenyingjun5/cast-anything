#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { resolveAgent } from '../setup/agent.mjs';
import { ensureRuntime } from '../setup/runtime.mjs';

const usage = 'Usage: cast-anything setup [--agent workbuddy|codex|claude-code|cursor] [--runtime-cli PATH] [--json]';

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      agent: { type: 'string' },
      'runtime-cli': { type: 'string' },
      json: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
    allowPositionals: true,
  });
  if (values.help || positionals[0] === 'help') {
    console.log(usage);
    return;
  }
  if (positionals.length > 1 || (positionals.length === 1 && positionals[0] !== 'setup')) {
    throw new Error(usage);
  }
  const { agent, selectedBy } = resolveAgent(values.agent);
  const runtime = await ensureRuntime(values['runtime-cli']);
  const configure = fileURLToPath(new URL('../skills/cast-sender-agent/scripts/configure-agent-mcp.mjs', import.meta.url));
  const result = spawnSync(process.execPath, [configure, agent, runtime.cli, '--apply'], {
    encoding: 'utf8', windowsHide: true, timeout: 60_000,
  });
  if (result.error || result.status !== 0) {
    const reason = result.stderr?.trim() || 'Check the host configuration and run setup again.';
    throw new Error(`Runtime ${runtime.status}. MCP configuration failed. ${reason}`);
  }
  const config = JSON.parse(result.stdout);
  const reloadRequired = config.status === 'configured';
  const next = config.status === 'already_configured'
    ? `Cast Anything is already registered. If its MCP tools are missing, reload the host. ${config.next}`
    : config.next;
  const receipt = { ...config, next, reload_required: reloadRequired, agent_selected_by: selectedBy, runtime };
  if (values.json) {
    console.log(JSON.stringify(receipt, null, 2));
  } else {
    console.log(`Cast Anything Runtime ${runtime.status}: ${runtime.cli}`);
    console.log(`MCP ${config.status}: ${config.config} (${config.server})`);
    console.log(next);
  }
}

try {
  await main();
} catch (error) {
  console.error(`Cast Anything setup: ${error.message}`);
  process.exitCode = 1;
}
