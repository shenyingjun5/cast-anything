import { spawnSync } from 'node:child_process';
import path from 'node:path';

const agents = ['workbuddy', 'codex', 'claude-code', 'cursor'];

function agentForProcess(command) {
  const name = path.win32.basename(command).toLowerCase().replace(/\.exe$/, '');
  if (/^workbuddy(?:-app|-cli|-agent)?$/.test(name)) return 'workbuddy';
  if (/^codex(?:-app)?$/.test(name)) return 'codex';
  if (name === 'claude') return 'claude-code';
  if (name === 'cursor' || name === 'cursor-agent') return 'cursor';
  return undefined;
}

function parents() {
  if (process.platform === 'win32') {
    const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `
      $current = [int]$env:CAST_ANYTHING_SETUP_PID
      for ($i = 0; $current -gt 0 -and $i -lt 14; $i++) {
        $item = Get-CimInstance Win32_Process -Filter "ProcessId = $current" -ErrorAction SilentlyContinue
        if (-not $item) { break }
        $item.Name
        $current = $item.ParentProcessId
      }
    `], {
      env: { ...process.env, CAST_ANYTHING_SETUP_PID: String(process.ppid) },
      encoding: 'utf8', windowsHide: true, timeout: 7000,
    });
    return result.status === 0 ? result.stdout.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) : [];
  }
  const commands = [];
  let pid = process.ppid;
  for (let depth = 0; pid > 1 && depth < 14; depth += 1) {
    const result = spawnSync('ps', ['-o', 'ppid=', '-o', 'comm=', '-p', String(pid)], { encoding: 'utf8', timeout: 1000 });
    const match = result.status === 0 && result.stdout.trim().match(/^(\d+)\s+(.+)$/);
    if (!match) break;
    commands.push(match[2]);
    pid = Number(match[1]);
  }
  return commands;
}

export function resolveAgent(explicit, env = process.env, getParents = parents) {
  const requested = explicit ?? env.CAST_ANYTHING_AGENT;
  if (requested !== undefined) {
    if (!agents.includes(requested)) throw new Error(`Choose --agent ${agents.join('|')}.`);
    return { agent: requested, selectedBy: explicit === undefined ? 'CAST_ANYTHING_AGENT' : 'flag' };
  }
  const agent = getParents().map(agentForProcess).find(Boolean);
  if (agent) return { agent, selectedBy: 'process' };
  const detected = [
    env.CODEX_THREAD_ID && 'codex',
    (env.CLAUDECODE === '1' || env.CLAUDE_CODE_ENTRYPOINT) && 'claude-code',
    env.CURSOR_AGENT === '1' && 'cursor',
  ].filter(Boolean);
  if (detected.length === 1) return { agent: detected[0], selectedBy: 'environment' };
  throw new Error(`Could not identify the current local agent. Run setup with --agent ${agents.join('|')}.`);
}
