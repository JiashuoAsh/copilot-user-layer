'use strict';

const fs = require('node:fs');
const path = require('node:path');

const events = new Set([
  'SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse',
  'SubagentStart', 'SubagentStop', 'PreCompact',
]);
const maxInputBytes = 1024 * 1024;
const config = '.github/hooks/research-observer.json';
const log = 'research-observer.log';
// Exact native tool names only; do not accept arbitrary suffix lookalikes.
const subagentTools = new Set(['runSubagent', 'functions.runSubagent']);
const taskLine = /^research-task-id: ([A-Za-z0-9][A-Za-z0-9._-]{0,127})\r?$/gm;
const requestedName = /^[A-Za-z0-9][A-Za-z0-9 ./_():+\[\]-]{0,127}$/;
const probeId = /(?<![\w.-])RP-[A-Z0-9]{4,16}-[A-Z0-9-]{2,32}(?:\.[a-z][a-z0-9-]{0,20}){0,3}(?![\w.-])/g;

function bounded(value, pattern) {
  return typeof value === 'string' && pattern.exec(value)?.[0] === value ? value : undefined;
}

function project(event) {
  if (!event || !events.has(event.hook_event_name)) return;
  const id = /^[\w.-]{1,128}$/;
  const name = /^[\w./ -]{1,128}$/;
  const row = {
    event: event.hook_event_name,
    timestamp: bounded(event.timestamp, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z$/),
    sessionId: bounded(event.session_id, id),
    agentId: bounded(event.agent_id, id),
    parentAgentId: bounded(event.parent_agent_id, id),
    agentType: bounded(event.agent_type, name),
  };
  const markerInputs = [];
  if (row.event === 'UserPromptSubmit') markerInputs.push(event.prompt);
  if (row.event === 'PreToolUse' || row.event === 'PostToolUse') {
    row.toolName = bounded(event.tool_name, name);
    row.toolUseId = bounded(event.tool_use_id, id);
    const input = event.tool_input;
    // Never save raw arguments or responses. Keep only opt-in probe markers.
    if (input && typeof input === 'object' && !Array.isArray(input)) {
      markerInputs.push(input.prompt, input.description);
      if (typeof input.agentName === 'string') row.hasRequestedAgent = true;
      if (typeof input.model === 'string') row.hasRequestedModel = true;
      if (subagentTools.has(row.toolName)) {
        row.requestedAgent = bounded(input.agentName, requestedName);
        row.requestedModel = bounded(input.model, requestedName);
        const taskIds = new Set();
        for (const text of [input.prompt, input.description]) {
          if (typeof text !== 'string') continue;
          for (const match of text.matchAll(taskLine)) {
            taskIds.add(match[1]);
            if (taskIds.size === 8) break;
          }
          if (taskIds.size === 8) break;
        }
        if (taskIds.size) row.researchTaskIds = [...taskIds];
      }
    }
  }
  const markers = new Set();
  for (const text of markerInputs) {
    if (typeof text !== 'string') continue;
    for (const [match] of text.matchAll(probeId)) {
      markers.add(match);
      if (markers.size === 8) break;
    }
    if (markers.size === 8) break;
  }
  if (markers.size) row.probeTaskIds = [...markers];
  return row;
}

async function observe() {
  let size = 0;
  const chunks = [];
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size <= maxInputBytes) chunks.push(chunk);
  }
  if (process.env.RESEARCH_OBSERVER_ENABLED !== '1' || process.platform !== 'linux'
      || process.cwd() !== __dirname || !fs.existsSync(path.join(__dirname, config))) return;
  if (size > maxInputBytes) throw new Error('input exceeds observation limit');
  const row = project(JSON.parse(Buffer.concat(chunks).toString('utf8')));
  if (!row) return;
  const { O_WRONLY, O_APPEND, O_CREAT, O_NOFOLLOW, O_NONBLOCK } = fs.constants;
  const fd = fs.openSync(path.join(__dirname, log), O_WRONLY | O_APPEND | O_CREAT | O_NOFOLLOW | O_NONBLOCK, 0o600);
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.uid !== process.getuid() || stat.nlink !== 1 || (stat.mode & 0o077)) {
      throw new Error('log is not a private regular file');
    }
    const line = Buffer.from(`${JSON.stringify(row)}\n`);
    if (fs.writeSync(fd, line) !== line.length) throw new Error('short observation write');
  } finally {
    fs.closeSync(fd);
  }
}

if (require.main === module) {
  observe().catch(() => {
    process.stderr.write('research-observer: event was not recorded\n');
  }).finally(() => process.stdout.write('{}\n'));
}
