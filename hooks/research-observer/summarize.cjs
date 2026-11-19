'use strict';

const fs = require('node:fs');
const subagentTools = new Set(['runSubagent', 'functions.runSubagent']);
const events = new Set(['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'SubagentStart', 'SubagentStop', 'PreCompact']);
const idPattern = /^[\w.-]{1,128}$/;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const present = value => typeof value === 'string' && value.length > 0;

// Escape imported text before rendering, including Markdown delimiters and bidi controls.
function safe(value) {
  if (!present(value)) return '未知';
  return [...value.slice(0, 256)].map(char => {
    const code = char.codePointAt(0);
    return /[\p{C}\p{Zl}\p{Zp}|`<>\\]/u.test(char)
      ? `\\u{${code.toString(16)}}` : char;
  }).join('') + (value.length > 256 ? '…' : '');
}

function parseLog(text) {
  const rows = [];
  for (const [index, line] of text.split('\n').entries()) {
    if (!line.trim()) continue;
    let row;
    try { row = JSON.parse(line); } catch { throw new Error(`日志第 ${index + 1} 行不是有效 JSON`); }
    if (!object(row) || !events.has(row.event)) throw new Error(`日志第 ${index + 1} 行缺少有效事件`);
    for (const key of ['sessionId', 'toolUseId', 'toolName', 'requestedAgent', 'requestedModel', 'agentId', 'parentAgentId']) {
      if (row[key] !== undefined && !present(row[key])) throw new Error(`日志第 ${index + 1} 行字段 ${key} 无效`);
    }
    if (row.researchTaskIds !== undefined && (!Array.isArray(row.researchTaskIds)
        || row.researchTaskIds.length > 8 || !row.researchTaskIds.every(id => present(id) && idPattern.test(id)))) {
      throw new Error(`日志第 ${index + 1} 行任务 ID 无效`);
    }
    rows.push(row);
  }
  return rows;
}

function validatePreflight(record) {
  if (!object(record) || !object(record.task) || !present(record.task.taskId)
      || !idPattern.test(record.task.taskId)) throw new Error('预检不是包含 task.taskId 的 resolver 原输出对象');
  for (const key of ['sessionId', 'role', 'requestedModel']) {
    if (record[key] !== undefined && !present(record[key])) throw new Error(`预检字段 ${key} 无效`);
  }
  return record;
}

function summarize(rows, { session, preflights = [] } = {}) {
  if (session !== undefined && (!present(session) || !idPattern.test(session))) throw new Error('session ID 无效');
  preflights.forEach(validatePreflight);
  const calls = [];
  const paired = new Map();
  for (const row of rows) {
    if (!['PreToolUse', 'PostToolUse'].includes(row.event) || !subagentTools.has(row.toolName)
        || (session !== undefined && row.sessionId !== session)) continue;
    const key = present(row.sessionId) && present(row.toolUseId) ? JSON.stringify([row.sessionId, row.toolUseId]) : null;
    let call = key === null ? undefined : paired.get(key);
    if (!call) {
      call = { sessionId: row.sessionId, toolUseId: row.toolUseId, events: [], linked: key !== null };
      calls.push(call);
      if (key !== null) paired.set(key, call);
    }
    call.events.push(row);
  }
  for (const call of calls) {
    call.taskIds = [...new Set(call.events.flatMap(row => row.researchTaskIds || []))];
  }
  const lines = ['仅比较记录到的调用参数；不证明真实模型、执行成功或父级验收。'];
  if (!calls.length) lines.push('未观察到可列出的 runSubagent 调用；无法核对。');
  if (session === undefined && preflights.some(record => !present(record.sessionId))) {
    lines.push('未指定 --session：无 sessionId 的预检不参与匹配，无法跨会话归属。');
  }
  for (const call of calls) {
    const pre = call.events.filter(row => row.event === 'PreToolUse');
    const post = call.events.filter(row => row.event === 'PostToolUse');
    lines.push(`调用 ${safe(call.toolUseId)} | 会话 ${safe(call.sessionId)} | pre=${pre.length} post=${post.length}`);
    for (const row of call.events) {
      lines.push(`  ${row.event}: 请求role=${safe(row.requestedAgent)}; 请求model=${safe(row.requestedModel)}; 调用者agentId=${safe(row.agentId)}; 调用者parentAgentId=${safe(row.parentAgentId)}`);
    }
    lines.push('  被调子代理及其父级归属：未知（上述父字段只属于工具事件调用者）。');
    lines.push(`  taskId=${call.taskIds.length ? call.taskIds.map(safe).join(', ') : '未知'}`);
    const reasons = [];
    if (!call.linked) reasons.push('缺少 sessionId/toolUseId，事件未关联');
    if (pre.length > 1 || post.length > 1) reasons.push('重复 Pre/Post，关联有歧义');
    if (call.taskIds.length !== 1) reasons.push('任务 ID 缺失或多个');
    const taskId = call.taskIds[0];
    if (taskId && calls.filter(other => other.sessionId === call.sessionId && other.taskIds.includes(taskId)).length > 1) {
      reasons.push('同会话任务 ID 重试或重复，无法唯一匹配');
    }
    const values = key => [...new Set(call.events.map(row => row[key]).filter(present))];
    const roles = values('requestedAgent');
    const models = values('requestedModel');
    if (roles.length > 1 || models.length > 1) reasons.push('role/model 前后冲突');
    const candidates = preflights.filter(record => record.task.taskId === taskId
      && (present(record.sessionId) ? record.sessionId === call.sessionId
        : session !== undefined && call.sessionId === session));
    if (candidates.length !== 1) reasons.push(`预检记录数量=${candidates.length}，需唯一匹配`);
    if (reasons.length) {
      lines.push(`  无法核对：${reasons.join('；')}。`);
      continue;
    }
    const expected = candidates[0];
    const checks = [['角色', roles[0], expected.role], ['模型', models[0], expected.requestedModel]];
    let complete = pre.length === 1;
    let mismatch = false;
    for (const [label, actual, planned] of checks) {
      if (!present(actual) || !present(planned)) {
        complete = false;
        lines.push(`  ${label}无法比较：请求=${safe(actual)}; 预检=${safe(planned)}。`);
      } else if (actual !== planned) {
        mismatch = true;
        lines.push(`  ${label}不一致：请求=${safe(actual)}; 预检=${safe(planned)}。`);
      } else lines.push(`  ${label}一致：${safe(actual)}。`);
    }
    // A missing Pre or a field omitted from Pre cannot be repaired by Post metadata.
    if (!pre.length || !present(pre[0].requestedAgent) || !present(pre[0].requestedModel)) complete = false;
    lines.push(`  ${mismatch ? '记录参数不一致' : complete ? '记录参数一致' : '无法完整核对'}${!complete ? '（缺少调用前参数）' : ''}。`);
  }
  return `${lines.join('\n')}\n`;
}

function main(args = process.argv.slice(2)) {
  let log;
  let session;
  const files = [];
  const usage = '用法: node summarize.cjs LOG [--session ID] [--preflight PATH ...]';
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === '--session' || arg === '--preflight') {
      const value = args[++index];
      if (!value || value.startsWith('--')) throw new Error(usage);
      if (arg === '--preflight') files.push(value);
      else {
        if (session !== undefined) throw new Error(usage);
        session = value;
      }
    } else if (arg.startsWith('-') || log !== undefined) throw new Error(usage);
    else log = arg;
  }
  if (!log) throw new Error(usage);
  const rows = parseLog(fs.readFileSync(log, 'utf8'));
  const preflights = files.map(file => {
    const text = fs.readFileSync(file, 'utf8');
    let record;
    try { record = JSON.parse(text); } catch { throw new Error('预检文件不是有效 JSON'); }
    return validatePreflight(record);
  });
  process.stdout.write(summarize(rows, { session, preflights }));
}

module.exports = { parseLog, summarize, validatePreflight, safe, main };

if (require.main === module) {
  try { main(); } catch (error) {
    process.stderr.write(`research-observer summary: ${safe(error.message)}\n`);
    process.exitCode = 1;
  }
}
