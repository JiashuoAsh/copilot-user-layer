'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const { summarize, parseLog } = require('./summarize.cjs');
const script = path.join(__dirname, 'summarize.cjs');
const taskId = 'effort-a.round-1.locate-1';
const preflight = (extra = {}) => ({ task: { taskId }, role: 'Code Locator', requestedModel: 'Model A', ...extra });
const event = (extra = {}) => ({ event: 'PreToolUse', sessionId: 's1', toolUseId: 'c1', toolName: 'runSubagent',
  requestedAgent: 'Code Locator', requestedModel: 'Model A', researchTaskIds: [taskId], ...extra });
const pair = (extra = {}) => [event(extra), event({ ...extra, event: 'PostToolUse' })];
const summary = (rows, preflights = [preflight()], extra = {}) => summarize(rows, { session: 's1', preflights, ...extra });

test('unique task and same-session tool ID compare requested parameters only', () => {
  const result = summary(pair());
  assert.match(result, /调用 c1.*会话 s1.*pre=1 post=1/);
  assert.match(result, /记录参数一致/);
  assert.match(result, /不证明真实模型、执行成功或父级验收/);
  assert.match(summary([event()]), /pre=1 post=0/);
  assert.doesNotMatch(summary([event()]), /失败/);
});

test('mismatches retain actual and planned values; absent model still reports role mismatch', () => {
  const result = summary(pair({ requestedAgent: 'Critic', requestedModel: 'Model B' }));
  assert.match(result, /角色不一致：请求=Critic; 预检=Code Locator/);
  assert.match(result, /模型不一致：请求=Model B; 预检=Model A/);
  const partial = summary(pair({ requestedAgent: 'Critic', requestedModel: undefined }));
  assert.match(partial, /角色不一致/);
  assert.match(partial, /模型无法比较/);
  assert.doesNotMatch(partial, /记录参数一致/);
});

test('legacy or missing fields never become a full comparison', () => {
  for (const key of ['requestedAgent', 'requestedModel', 'researchTaskIds']) {
    assert.doesNotMatch(summary(pair({ [key]: undefined, hasRequestedAgent: true, hasRequestedModel: true })), /记录参数一致/);
  }
  assert.match(summary(pair({ requestedModel: undefined })), /未知/);
  assert.doesNotMatch(summary(pair(), [preflight({ requestedModel: undefined })]), /记录参数一致/);
  assert.doesNotMatch(summary([event({ event: 'PostToolUse' })]), /记录参数一致/);
  assert.doesNotMatch(summary([event({ requestedModel: undefined }), event({ event: 'PostToolUse' })]), /记录参数一致/);
});

test('duplicate Pre or Post and same-task retries stay ambiguous', () => {
  for (const duplicate of ['PreToolUse', 'PostToolUse']) {
    const result = summary([...pair(), event({ event: duplicate })]);
    assert.match(result, /重复 Pre\/Post/);
    assert.doesNotMatch(result, /记录参数一致/);
  }
  const retry = summary([...pair(), ...pair({ toolUseId: 'retry' })]);
  assert.equal((retry.match(/同会话任务 ID 重试/g) || []).length, 2);
  assert.doesNotMatch(retry, /记录参数一致/);
});

test('conflicting role, model or task metadata cannot be silently overwritten', () => {
  for (const change of [{ requestedAgent: 'Critic' }, { requestedModel: 'Model B' }]) {
    const result = summary([event(), event({ event: 'PostToolUse', ...change })]);
    assert.match(result, /role\/model 前后冲突/);
    assert.doesNotMatch(result, /记录参数一致/);
  }
  assert.match(summary([event(), event({ event: 'PostToolUse', researchTaskIds: ['different'] })]), /任务 ID 缺失或多个/);
});

test('sessions do not mix and missing identifiers never merge events', () => {
  const rows = [event(), event({ event: 'PostToolUse', sessionId: 's2' })];
  const all = summary(rows, [preflight()], { session: undefined });
  assert.match(all, /会话 s1 \| pre=1 post=0/);
  assert.match(all, /会话 s2 \| pre=0 post=1/);
  assert.doesNotMatch(all, /记录参数一致/);
  assert.match(all, /无 sessionId 的预检不参与匹配/);
  assert.doesNotMatch(summary(pair(), [preflight({ sessionId: 's2' })]), /记录参数一致/);
  assert.match(summary(pair(), [preflight({ sessionId: 's1' })], { session: undefined }), /记录参数一致/);
  for (const key of ['sessionId', 'toolUseId']) {
    const result = summarize(pair({ [key]: undefined }), { preflights: [preflight()] });
    assert.equal((result.match(/调用 /g) || []).length, 2);
    assert.match(result, /事件未关联/);
    assert.doesNotMatch(result, /记录参数一致/);
  }
});

test('no or multiple preflights never choose a record; multiple task markers are ambiguous', () => {
  assert.match(summary(pair(), []), /预检记录数量=0/);
  assert.match(summary(pair(), [preflight(), preflight()]), /预检记录数量=2/);
  assert.doesNotMatch(summary(pair(), [preflight(), preflight()]), /记录参数一致/);
  assert.match(summary(pair({ researchTaskIds: [taskId, 'another'] })), /任务 ID 缺失或多个/);
});

test('caller parent fields and resolver caller never invent a child relationship', () => {
  const result = summary(pair({ agentId: 'caller-agent', parentAgentId: 'caller-parent' }), [preflight({ caller: 'planned-parent' })]);
  assert.match(result, /调用者agentId=caller-agent; 调用者parentAgentId=caller-parent/);
  assert.match(result, /被调子代理及其父级归属：未知/);
  assert.doesNotMatch(result, /planned-parent/);
});

test('untrusted strings are escaped for terminal output and never expose raw fields', () => {
  const result = summary(pair({ requestedAgent: 'Critic\u001b[31m\r\n|`<>\u202e', prompt: 'SECRET', command: 'SECRET', tool_response: 'SECRET' }));
  assert.doesNotMatch(result, /\u001b|\r|\u202e|SECRET/);
  assert.match(result, /\\u\{1b\}/);
  assert.match(result, /\\u\{7c\}/);
  assert.match(result, /\\u\{202e\}/);
});

test('CLI accepts repeated preflights and fails nonzero on invalid input without success output', (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'research-summary-test-'));
  t.after(() => fs.rmSync(cwd, { recursive: true }));
  const log = path.join(cwd, 'log');
  const pf = path.join(cwd, 'preflight.json');
  fs.writeFileSync(log, pair().map(row => JSON.stringify(row)).join('\n') + '\n');
  fs.writeFileSync(pf, JSON.stringify(preflight()));
  const run = args => {
    const child = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
    assert.ifError(child.error);
    return child;
  };
  const ok = run([log, '--session', 's1', '--preflight', pf]);
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /记录参数一致/);
  assert.equal(ok.stderr, '');
  const duplicate = run([log, '--session', 's1', '--preflight', pf, '--preflight', pf]);
  assert.equal(duplicate.status, 0);
  assert.match(duplicate.stdout, /预检记录数量=2/);
  for (const args of [[], [log, '--bad'], [log, '--session'], [log, '--session', 'bad\n'],
    [log, '--session', 's1', '--session', 's2'], [path.join(cwd, 'missing')], [log, '--preflight', log]]) {
    const result = run(args);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.ok(result.stderr.length > 0);
  }
  for (const bad of ['{', '{}', '[]', '{"event":"PreToolUse","researchTaskIds":"bad"}', '{"event":"PreToolUse","requestedModel":42}']) {
    fs.writeFileSync(log, bad);
    const result = run([log]);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
  }
  fs.writeFileSync(log, '');
  assert.match(run([log]).stdout, /未观察到.*无法核对/);
  assert.throws(() => parseLog('{'), /不是有效 JSON/);
});

test('import exposes functions without running CLI or writing output', () => {
  const result = spawnSync(process.execPath, ['-e', 'const api = require(process.argv[1]); if (typeof api.summarize !== "function") process.exit(2)', script], { encoding: 'utf8' });
  assert.ifError(result.error);
  assert.equal(result.status, 0);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, '');
});
