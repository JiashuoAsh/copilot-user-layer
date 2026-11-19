'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');

const template = path.join(__dirname, 'research-observer.json.example');
const config = JSON.parse(fs.readFileSync(template, 'utf8'));

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'research-observer-test-'));
  t.after(() => fs.rmSync(cwd, { recursive: true }));
  const installed = path.join(cwd, '.github/hooks/research-observer.json');
  fs.mkdirSync(path.dirname(installed), { recursive: true });
  fs.copyFileSync(template, installed);
  const script = path.join(cwd, 'observe.cjs');
  fs.copyFileSync(path.join(__dirname, 'observe.cjs'), script);
  const log = path.join(cwd, 'research-observer.log');

  function invoke(input, { event = 'PreToolUse', enabled = true, workdir = cwd, external = false } = {}) {
    const command = config.hooks[event][0];
    const run = spawnSync(external ? process.execPath : command.command, external ? [script] : [], {
      cwd: workdir,
      env: { ...process.env, ...command.env, ...(enabled ? {} : { RESEARCH_OBSERVER_ENABLED: '0' }) },
      encoding: 'utf8',
      input: typeof input === 'string' ? input : JSON.stringify({ hook_event_name: event, ...input }),
      shell: !external,
      timeout: command.timeout * 1000,
    });
    assert.ifError(run.error);
    assert.equal(run.status, 0);
    assert.deepEqual(JSON.parse(run.stdout), {});
    return run.stderr;
  }

  return { cwd, installed, log, invoke, rows: () => fs.readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse) };
}

test('workspace template starts all supported Local events without a decision', (t) => {
  const f = fixture(t);
  const events = ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'SubagentStart', 'SubagentStop', 'PostToolUse', 'PreCompact'];
  assert.deepEqual(Object.keys(config.hooks).sort(), [...events].sort());
  for (const event of events) assert.equal(f.invoke({ session_id: 'session-a' }, { event }), '');
  assert.deepEqual(f.rows(), events.map((event) => ({ event, sessionId: 'session-a' })));
  assert.equal(fs.statSync(f.log).mode & 0o777, 0o600);
});

test('interleaved work preserves distinct tool, session and agent IDs without inferring parents', (t) => {
  const f = fixture(t);
  const top = { session_id: 'session-a', tool_name: 'runSubagent', tool_use_id: 'call-a', tool_input: { prompt: 'RP-DEMO-FRESH.investigate' } };
  const next = { session_id: 'session-a', tool_name: 'runSubagent', tool_use_id: 'call-child', agent_id: 'child-caller', parent_agent_id: 'host-parent', tool_input: { prompt: 'RP-DEMO-FRESH.investigate.map' } };
  f.invoke(top);
  f.invoke({ session_id: 'session-b', tool_name: 'runSubagent', tool_use_id: 'call-b' });
  f.invoke({ session_id: 'session-a', agent_type: 'Research Investigate', agent_id: 'child-caller' }, { event: 'SubagentStart' });
  f.invoke(next);
  f.invoke(top, { event: 'PostToolUse' });
  const [pre, other, started, nested, post] = f.rows();
  assert.equal(pre.toolUseId, post.toolUseId);
  assert.notEqual(pre.sessionId, other.sessionId);
  assert.equal(started.agentId, nested.agentId);
  assert.equal(nested.parentAgentId, 'host-parent');
  assert.equal(pre.parentAgentId, undefined);
  assert.equal(started.toolUseId, undefined);
  assert.deepEqual(nested.probeTaskIds, ['RP-DEMO-FRESH.investigate.map']);
});

test('does not persist raw prompts, commands, responses, paths or invalid metadata', (t) => {
  const f = fixture(t);
  f.invoke({ prompt: 'private prompt RP-DEMO-FRESH with personal notes', cwd: '/private/project' }, { event: 'UserPromptSubmit' });
  f.invoke({ tool_name: 'runSubagent', tool_use_id: 'call-a\n', transcript_path: '/private/transcript',
    tool_input: { agentName: 'Code Locator', model: 'GPT-5 mini (copilot)', command: 'private command',
      prompt: 'private RP-DEMO-FRESH.investigate prompt', description: 'RP-DEMO-FRESH.investigate private description' },
    tool_response: { text: 'private result RP-DEMO-RESULT' },
  }, { event: 'PostToolUse' });
  assert.deepEqual(f.rows(), [
    { event: 'UserPromptSubmit', probeTaskIds: ['RP-DEMO-FRESH'] },
    { event: 'PostToolUse', toolName: 'runSubagent', hasRequestedAgent: true, hasRequestedModel: true,
      requestedAgent: 'Code Locator', requestedModel: 'GPT-5 mini (copilot)', probeTaskIds: ['RP-DEMO-FRESH.investigate'] },
  ]);
  assert.doesNotMatch(fs.readFileSync(f.log, 'utf8'), /private|transcript|personal notes/);
});

test('only exact subagent tools capture bounded requested metadata and standalone task lines', (t) => {
  const f = fixture(t);
  const tool_input = { agentName: 'Code Locator', model: 'GPT-5 mini (copilot)',
    prompt: 'private raw\nresearch-task-id: effort-a.round-1.locate-1\r\nresearch-task-id: other-2\ninline research-task-id: wrong\nresearch-task-id: bad id\nresearch-task-id: final\n',
    description: 'research-task-id: other-2' };
  for (const tool_name of ['runSubagent', 'functions.runSubagent', 'fake.runSubagent', 'run_in_terminal']) {
    f.invoke({ tool_name, tool_input });
  }
  for (const row of f.rows().slice(0, 2)) {
    assert.equal(row.requestedAgent, 'Code Locator');
    assert.equal(row.requestedModel, 'GPT-5 mini (copilot)');
    assert.deepEqual(row.researchTaskIds, ['effort-a.round-1.locate-1', 'other-2', 'final']);
  }
  for (const row of f.rows().slice(2)) {
    assert.equal(row.requestedAgent, undefined);
    assert.equal(row.requestedModel, undefined);
    assert.equal(row.researchTaskIds, undefined);
    assert.equal(row.hasRequestedAgent, true);
  }
  f.invoke({ tool_name: 'runSubagent', tool_input: { agentName: 'x'.repeat(129), model: 'model\n|injected',
    prompt: Array.from({ length: 20 }, (_, i) => `research-task-id: t-${i}`).join('\n') + `\nresearch-task-id: ${'x'.repeat(129)}` } });
  const last = f.rows().at(-1);
  assert.equal(last.requestedAgent, undefined);
  assert.equal(last.requestedModel, undefined);
  assert.equal(last.hasRequestedModel, true);
  assert.equal(last.researchTaskIds.length, 8);
  f.invoke({ tool_name: 'runSubagent', tool_input: { agentName: 'Critic\n', model: 'Model|escape',
    prompt: `research-task-id: ${'x'.repeat(129)}\n research-task-id: indented\nresearch-task-id: trailing ` } });
  assert.equal(f.rows().at(-1).researchTaskIds, undefined);
  assert.equal(f.rows().at(-1).requestedAgent, undefined);
});

test('all configured qualified model names survive observation and summary comparison', (t) => {
  const f = fixture(t);
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '../../research-guides/model-routing.json'), 'utf8'));
  const { summarize } = require('./summarize.cjs');
  for (const [tier, { model }] of Object.entries(catalog.tiers)) {
    const taskId = `effort-a.${tier}`;
    f.invoke({ session_id: 'session-a', tool_use_id: tier, tool_name: 'runSubagent',
      tool_input: { agentName: 'Critic', model, prompt: `research-task-id: ${taskId}` } });
    assert.equal(f.rows().at(-1).requestedModel, model);
    const report = summarize([f.rows().at(-1)], { session: 'session-a',
      preflights: [{ task: { taskId }, role: 'Critic', requestedModel: model }] });
    assert.match(report, /记录参数一致/);
  }
});

test('logging requires explicit enablement, the fixture root and installed workspace config', (t) => {
  const f = fixture(t);
  f.invoke({}, { enabled: false });
  f.invoke({}, { external: true, workdir: os.tmpdir() });
  fs.unlinkSync(f.installed);
  f.invoke({});
  assert.equal(fs.existsSync(f.log), false);
});

test('malformed, oversized and unsupported events do not affect tool decisions', (t) => {
  const f = fixture(t);
  assert.match(f.invoke('{'), /event was not recorded/);
  assert.match(f.invoke(JSON.stringify({ prompt: 'a'.repeat(1024 * 1024) })), /event was not recorded/);
  assert.equal(f.invoke({ hook_event_name: 'Unsupported' }), '');
  assert.equal(fs.existsSync(f.log), false);
});

test('a symlink or non-private destination is never written', (t) => {
  const f = fixture(t);
  const target = path.join(f.cwd, 'unchanged');
  fs.writeFileSync(target, 'original');
  fs.symlinkSync(target, f.log);
  assert.match(f.invoke({}), /event was not recorded/);
  assert.equal(fs.readFileSync(target, 'utf8'), 'original');
  fs.unlinkSync(f.log);
  fs.writeFileSync(f.log, 'original');
  fs.chmodSync(f.log, 0o644);
  assert.match(f.invoke({}), /event was not recorded/);
  assert.equal(fs.readFileSync(f.log, 'utf8'), 'original');
});
