'use strict';

// This validates the scalar/array subset used here, not arbitrary YAML or runtime behavior.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const roots = ['Research Run', 'Research Auto'];
const rootChildren = ['Research Investigate', 'Implementation Lead', 'Experiment Lead', 'Literature Scout', 'Paper Reader', 'Evidence Auditor', 'Experiment Designer', 'Reproducibility Engineer', 'Research Implementer', 'Experiment Runner', 'Critic', 'Debate Moderator', 'Source Extractor', 'Code Locator', 'Run Observer', 'Validation Runner', 'Bounded Editor'];
const expected = {
  'Research Run': rootChildren,
  'Research Auto': rootChildren,
  'Research Investigate': ['Source Extractor', 'Code Locator', 'Critic', 'Literature Scout', 'Paper Reader', 'Evidence Auditor', 'Experiment Designer', 'Reproducibility Engineer', 'Debate Moderator'],
  'Research Explore': ['Source Extractor', 'Code Locator', 'Critic', 'Literature Scout', 'Paper Reader', 'Evidence Auditor', 'Experiment Designer', 'Reproducibility Engineer', 'Research Investigate'],
  'Research Context': ['Source Extractor', 'Code Locator', 'Literature Scout', 'Paper Reader', 'Research Investigate', 'Evidence Auditor', 'Reproducibility Engineer', 'Critic'],
  'Debate Moderator': ['Literature Scout', 'Evidence Auditor', 'Experiment Designer', 'Reproducibility Engineer', 'Critic'],
  'Implementation Lead': ['Code Locator', 'Reproducibility Engineer', 'Research Implementer', 'Validation Runner', 'Bounded Editor', 'Critic'],
  'Experiment Lead': ['Experiment Designer', 'Experiment Runner', 'Run Observer', 'Evidence Auditor', 'Reproducibility Engineer'],
};
const builtins = new Set(['Explore']);
const executors = new Set(['Research Implementer', 'Experiment Runner']);
const workerTools = {
  'Source Extractor': ['read', 'search', 'web'],
  'Code Locator': ['read', 'search'],
  'Run Observer': ['read', 'search', 'execute'],
  'Validation Runner': ['read', 'search', 'execute'],
  'Bounded Editor': ['read', 'search', 'edit', 'execute'],
};
// Independent role invariants catch a catalog accidentally granting lifecycle
// actions to a locator/observer, rather than deriving every check from that catalog.
const actionBoundaries = {
  'Source Extractor': ['read'],
  'Code Locator': ['read'],
  'Run Observer': ['read', 'validate'],
  'Validation Runner': ['read', 'validate'],
  'Bounded Editor': ['read', 'edit', 'validate'],
  'Literature Scout': ['read', 'edit'],
  'Paper Reader': ['read', 'edit'],
  'Evidence Auditor': ['read', 'edit'],
  'Experiment Designer': ['read', 'edit'],
  'Critic': ['read'],
  'Reproducibility Engineer': ['read', 'edit', 'validate'],
  'Research Investigate': ['read'],
  'Implementation Lead': ['read', 'validate'],
  'Experiment Lead': ['read'],
  'Debate Moderator': ['read'],
  'Research Implementer': ['read', 'edit', 'validate', 'environment-change'],
  'Experiment Runner': ['read', 'edit', 'validate', 'launch', 'terminate'],
};
const fail = message => { throw new Error(message); };

function scalar(value) {
  if (value === 'true' || value === 'false') return value === 'true';
  if (value.startsWith('"')) return JSON.parse(value);
  if (value.startsWith("'")) {
    if (!value.endsWith("'")) fail(`Unclosed quote: ${value}`);
    return value.slice(1, -1).replace(/''/g, "'");
  }
  if (!value || /^(?:[>|{[&*!]|null$)/.test(value) || /\s#|:\s/.test(value)) {
    fail(`Unsupported scalar syntax (not validated): ${value}`);
  }
  return value;
}

function parseHeader(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  if (lines[0] !== '---') fail('Missing frontmatter opening');
  const end = lines.indexOf('---', 1);
  if (end < 0) fail('Missing frontmatter closing');
  const result = {};
  let arrayKey;
  for (const line of lines.slice(1, end)) {
    if (!line.trim()) continue;
    const item = line.match(/^  - (.+)$/);
    if (item && arrayKey) { result[arrayKey].push(scalar(item[1])); continue; }
    const field = line.match(/^([a-z][a-z-]*|applyTo):(?: (.*))?$/);
    if (!field) fail(`Unsupported frontmatter syntax (not validated): ${line}`);
    const [, key, raw] = field;
    if (Object.hasOwn(result, key)) fail(`Duplicate key: ${key}`);
    arrayKey = undefined;
    if (raw === undefined) { result[key] = []; arrayKey = key; }
    else if (raw.startsWith('[') && raw.endsWith(']')) {
      result[key] = raw.slice(1, -1).trim() ? raw.slice(1, -1).split(',').map(x => scalar(x.trim())) : [];
    } else result[key] = scalar(raw);
  }
  return result;
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(target) : [target];
  });
}

function validateGraph(roles) {
  const visiting = new Set();
  const visit = name => {
    if (builtins.has(name)) return 0;
    if (!roles.has(name)) fail(`Unknown child role: ${name}`);
    if (visiting.has(name)) fail(`Delegation cycle: ${name}`);
    visiting.add(name);
    const children = roles.get(name).agents;
    if (children.includes('*')) fail(`Unbounded child allowlist: ${name}`);
    for (const child of children) {
      if (!builtins.has(child) && roles.has(child) && roles.get(child)['disable-model-invocation'] !== false) {
        // A back-edge to the manual root remains a cycle, not a visibility failure.
        if (!visiting.has(child)) fail(`Role must be configured callable: ${child}`);
      }
    }
    const depth = children.length ? 1 + Math.max(...children.map(visit)) : 0;
    visiting.delete(name);
    return depth;
  };
  const depths = new Map([...roles.keys()].map(name => [name, visit(name)]));
  return depths;
}

function validateExploration(roles) {
  const role = roles.get('Research Explore');
  if (!role || !role.agents.length || !role.tools.includes('agent') || role['user-invocable'] !== true || role['disable-model-invocation'] !== true) {
    fail('Research Explore must be a user-started entry with bounded delegation');
  }
}

function validateDirectoryLayout(records) {
  const expectedDirectories = new Map([
    ['entry', ['autonomous-research-orchestrator.agent.md', 'research-context.agent.md', 'research-explore.agent.md', 'research-orchestrator.agent.md', 'research.agent.md']],
    ['coordination', ['debate-moderator.agent.md', 'experiment-lead.agent.md', 'implementation-lead.agent.md']],
    ['specialists', ['evidence-auditor.agent.md', 'experiment-designer.agent.md', 'literature-scout.agent.md', 'paper-reader.agent.md', 'reproducibility-engineer.agent.md']],
    ['workers', ['bounded-editor.agent.md', 'code-locator.agent.md', 'experiment-runner.agent.md', 'research-implementer.agent.md', 'run-observer.agent.md', 'source-extractor.agent.md', 'validation-runner.agent.md']],
    ['inactive', ['method-lead.agent.md']],
  ]);
  const actual = new Map([...expectedDirectories.keys()].map(name => [name, []]));
  for (const { file, header } of records) {
    const relative = path.relative(path.join(root, 'agents/research'), file).split(path.sep);
    if (relative[0] in Object.fromEntries([...expectedDirectories.keys()].map(name => [name, true]))) {
      actual.get(relative[0]).push(relative.slice(1).join('/'));
    }
    if (header.name === 'Method Lead') {
      assert.deepEqual(relative, ['inactive', 'method-lead.agent.md'], 'Method Lead must remain inactive and unregistered as an active role');
      assert.equal(header['user-invocable'], false);
      assert.equal(header['disable-model-invocation'], true);
    }
  }
  for (const [directory, files] of expectedDirectories) {
    assert.deepEqual(actual.get(directory).sort(), files, `Unexpected files in research/${directory}`);
  }
  const rootLevel = records.filter(({ file }) => path.dirname(file) === path.join(root, 'agents/research'));
  assert.equal(rootLevel.length, 0, 'Legacy flat research Agent files must be migrated');
}

// These are static contract checks, not a simulation of Agent decisions or writes.
function validateResearchDelivery(files) {
  const get = name => {
    if (!files.has(name)) fail(`Missing delivery document: ${name}`);
    return files.get(name);
  };
  const requireText = (name, fragments) => {
    const text = get(name);
    for (const fragment of fragments) {
      if (!text.includes(fragment)) fail(`Missing delivery contract in ${name}: ${fragment}`);
    }
  };
  const entries = [
    'research-explore.agent.md', 'research.agent.md',
    'research-orchestrator.agent.md', 'autonomous-research-orchestrator.agent.md',
  ];
  for (const name of entries) requireText(`agents/research/entry/${name}`, [
    '../../../research-guides/proposal-delivery.md', '../../../research-guides/project-records.md',
  ]);
  requireText('agents/research/entry/research-context.agent.md', [
    '../../../research-guides/domain-context.md', '../../../research-guides/project-records.md',
    '../../../research-guides/literature-rules.md', '../../../instructions/academic-reasoning.instructions.md',
  ]);
  requireText('research-guides/proposal-delivery.md', [
    '短查询', '必要子问题', '假设或探索目标', '证据要求与判读',
    '具体方法的交付内容', 'project-records.md', 'orchestration.md',
  ]);
  requireText('research-guides/project-records.md', [
    '单一课题且无既有约定', 'research/topic-a/brief.md', 'notes/study-a/index.md',
    '不预建空模板', 'method.md', 'methods/<method-id>.md', '每类当前正文只有一个权威位置',
    '同一课题', '实际路径独占写者',
  ]);
  requireText('research-guides/orchestration.md', [
    '| topic |', 'Research Auto 默认授权', '不是用户批准队列',
    '候选假设', '用户明确锁定的条件', 'proposal-delivery.md', 'method/methods',
  ]);
  const autoFile = 'agents/research/entry/autonomous-research-orchestrator.agent.md';
  requireText(autoFile, [
    'Research Auto 默认授权', '旧笔记未列逐项许可不是启动阻塞',
    '方法、候选假设和必要协议调整本身不是停止或索权条件',
    '宿主实际阻断', '用户明确锁定',
  ]);
  for (const name of [autoFile, 'research-guides/orchestration.md']) {
    if (/不能更换核心研究问题或已有假设|必须改变核心问题、已有假设、评价标准或数据规则|存在会改变研究含义的实质决策时才询问用户/.test(get(name))) {
      fail(`Obsolete Auto approval gate: ${name}`);
    }
  }
  for (const name of ['orchestration-record.md', 'experiment-run.md']) {
    requireText(`research-guides/templates/${name}`, ['课题', '入口', '方法', '默认授权']);
  }
  for (const name of ['research-entry', 'research-question', 'research-hypothesis', 'research-design']) {
    requireText(`skills/${name}/SKILL.md`, ['项目记录规范', 'Auto 委派时继承其默认授权']);
  }
}

function deliverySelfTest(files) {
  validateResearchDelivery(files);
  const guide = 'research-guides/proposal-delivery.md';
  const entry = 'agents/research/entry/research-explore.agent.md';
  const auto = 'agents/research/entry/autonomous-research-orchestrator.agent.md';
  const protocol = 'research-guides/orchestration.md';
  const missingGuide = new Map(files);
  missingGuide.delete(guide);
  assert.throws(() => validateResearchDelivery(missingGuide), /Missing delivery document/);
  const missingPointer = new Map(files);
  missingPointer.set(entry, files.get(entry).replace('../../../research-guides/proposal-delivery.md', 'missing-guide.md'));
  assert.throws(() => validateResearchDelivery(missingPointer), /Missing delivery contract/);
  for (const name of [auto, protocol]) {
    const staleGate = new Map(files);
    staleGate.set(name, `${files.get(name)}\n必须改变核心问题、已有假设、评价标准或数据规则\n`);
    assert.throws(() => validateResearchDelivery(staleGate), /Obsolete Auto approval gate/);
  }
  console.log('PASS: proposal/topic/method/default-authority static contracts, including 4 negative mutations');
}

function selfTest() {
  const fixture = new Map([
    ['Root', { agents: ['Lead'] }],
    ['Lead', { agents: ['Leaf'], 'disable-model-invocation': false }],
    ['Leaf', { agents: [], 'disable-model-invocation': false }],
  ]);
  validateGraph(fixture);
  assert.equal(parseHeader('---\nname: "Leaf"\nagents: []\nuser-invocable: false\n---').name, 'Leaf');
  assert.equal(parseHeader('---\napplyTo: "**"\n---').applyTo, '**');
  assert.throws(() => parseHeader('---\napplyTo: "**"\napplyTo: "*.md"\n---'), /Duplicate/);
  assert.throws(() => parseHeader('---\nname: A\nname: B\n---'), /Duplicate/);
  assert.throws(() => parseHeader('---\nname: >-\n  Folded\n---'), /Unsupported/);
  assert.throws(() => parseHeader('---\nname: A'), /closing/);
  assert.throws(() => validateGraph(new Map([...fixture, ['Leaf', { agents: ['Root'], 'disable-model-invocation': false }]])), /cycle/);
  assert.throws(() => validateGraph(new Map([...fixture, ['Leaf', { agents: ['Missing'], 'disable-model-invocation': false }]])), /Unknown/);
  assert.throws(() => validateGraph(new Map([...fixture, ['Leaf', { agents: ['*'], 'disable-model-invocation': false }]])), /Unbounded/);
  assert.throws(() => validateGraph(new Map([...fixture, ['Leaf', { agents: [], 'disable-model-invocation': true }]])), /callable/);
  const exploration = { agents: ['Leaf'], tools: ['read', 'agent'], 'user-invocable': true, 'disable-model-invocation': true };
  validateExploration(new Map([['Research Explore', exploration]]));
  assert.throws(() => validateExploration(new Map([['Research Explore', { ...exploration, agents: [], tools: ['read'] }]])), /user-started/);
  assert.throws(() => validateExploration(new Map([['Research Explore', { ...exploration, 'disable-model-invocation': false }]])), /user-started/);
  assert.throws(() => parseHeader('---\nagents:\n\t- Leaf\n---'), /Unsupported/);
  const tooDeep = new Map([...fixture, ['Leaf', { agents: ['Deep'], 'disable-model-invocation': false }], ['Deep', { agents: ['End'], 'disable-model-invocation': false }], ['End', { agents: [], 'disable-model-invocation': false }]]);
  assert.equal(validateGraph(tooDeep).get('Root'), 4);
  console.log('PASS: parser/graph/visibility self-checks, including 11 negative fixtures');
}

function validateRoutingContracts(records, catalog) {
  // Lazy import avoids a cycle: the resolver imports this file's header parser.
  const { validateCatalog } = require('./resolve-research-task.cjs');
  const roles = new Map(records.map(({ header }) => [header.name, header]));
  validateCatalog(catalog, roles);
  for (const spec of Object.values(catalog.taskTypes)) {
    if (!actionBoundaries[spec.role] || spec.allowedActions.some(action => !actionBoundaries[spec.role].includes(action))) {
      fail(`Role action boundary exceeded: ${spec.role}`);
    }
  }
  assert.equal(catalog.version, 5, 'v5 routing catalog is required');
  assert.equal(Object.hasOwn(catalog, 'limits'), false, 'v5 must not define artificial call limits');
  assert.equal(Object.hasOwn(catalog, 'callerActionLimits'), false, 'v5 must not define caller action ledgers');
  const assigned = new Set(Object.values(catalog.taskTypes).map(spec => spec.role));
  const callable = records.filter(({ header, file }) => !file.includes(`${path.sep}inactive${path.sep}`) && header['disable-model-invocation'] === false);
  assert.deepEqual([...assigned].sort(), callable.map(({ header }) => header.name).sort(), 'Every callable role needs a task type');
  for (const { text, header } of records) {
    if (header.name === 'Method Lead') continue;
    if (!text.includes('research-guides/collaboration-core.md')) fail(`Missing collaboration core: ${header.name}`);
    if (['Literature Scout', 'Paper Reader', 'Evidence Auditor', 'Experiment Designer', 'Reproducibility Engineer'].includes(header.name)) {
      if (!header.tools.includes('edit')) fail(`Missing assigned-report edit tool: ${header.name}`);
      if (!/report artifact|报告路径/.test(text)) fail(`Missing report-only edit boundary: ${header.name}`);
    }
    if (header.agents.length) {
      for (const filename of ['task-contracts.md', 'model-routing.json']) {
        if (!text.includes(`research-guides/${filename}`)) fail(`Missing routing pointer on ${header.name}: ${filename}`);
      }
    } else if (text.includes('research-guides/model-routing.json')) {
      fail(`Leaf must use parent-supplied routing: ${header.name}`);
    }
    if (header.agents.length && !text.includes('research-guides/orchestration.md')) fail(`Missing delegator protocol: ${header.name}`);
    if (Object.hasOwn(workerTools, header.name)) {
      assert.deepEqual(header.tools, workerTools[header.name], `Unexpected tools: ${header.name}`);
      assert.deepEqual(header.agents, []);
      assert.equal(header['user-invocable'], false);
      assert.equal(header['disable-model-invocation'], false);
    }
    if (Object.hasOwn(expected, header.name)) assert.deepEqual(header.agents, expected[header.name], `Unexpected allowed edges for ${header.name}`);
  }
}

function routingSelfTest(records, catalog) {
  validateRoutingContracts(records, catalog);
  const missingPointer = structuredClone(records);
  const explore = missingPointer.find(record => record.header.name === 'Research Explore');
  explore.text = explore.text.replaceAll('research-guides/model-routing.json', 'missing-routing.json');
  assert.throws(() => validateRoutingContracts(missingPointer, catalog), /Missing routing pointer/);
  const missingRole = structuredClone(catalog);
  missingRole.taskTypes['code.locate'].role = 'Missing Worker';
  assert.throws(() => validateRoutingContracts(records, missingRole), /Unknown catalog role/);
  const wrongTools = structuredClone(records);
  wrongTools.find(record => record.header.name === 'Run Observer').header.tools.push('edit');
  assert.throws(() => validateRoutingContracts(wrongTools, catalog), /Unexpected tools/);
  const oldQuota = structuredClone(catalog);
  oldQuota.limits = { callsPerRound: 12 };
  assert.throws(() => validateRoutingContracts(records, oldQuota), /unknown field/);
  const locatorLaunch = structuredClone(catalog);
  locatorLaunch.taskTypes['code.locate'].allowedActions.push('launch');
  assert.throws(() => validateRoutingContracts(records, locatorLaunch), /Role action boundary/);
  const missingCore = structuredClone(records);
  missingCore.find(record => record.header.name === 'Paper Reader').text = 'No shared entry';
  assert.throws(() => validateRoutingContracts(missingCore, catalog), /Missing collaboration core/);
  const eagerLeaf = structuredClone(records);
  eagerLeaf.find(record => record.header.name === 'Paper Reader').text += '\nRead research-guides/model-routing.json';
  assert.throws(() => validateRoutingContracts(eagerLeaf, catalog), /parent-supplied routing/);
  console.log('PASS: v5 catalog/role/lazy-pointer/tool contracts, including 7 negative mutations');
}

// Text checks protect discoverability and removed rules; they do not measure
// the host's loaded context, retrieval recall or any Agent's actual decisions.
function validateContextLoading(files) {
  const requireText = (name, fragments) => {
    const text = files.get(name);
    if (!text) fail(`Missing scoped-loading document: ${name}`);
    for (const fragment of fragments) {
      if (!text.includes(fragment)) fail(`Missing scoped-loading rule in ${name}: ${fragment}`);
    }
  };
  requireText('research-guides/collaboration-core.md', [
    'task-contracts.md#派工顺序', 'orchestration.md#自主模式默认执行授权',
    'experiment-execution.instructions.md', 'experiment-comparison.instructions.md',
    '链接不是递归通读清单',
  ]);
  requireText('research-guides/literature-rules.md', [
    '检索截止日所属年份减二的 1 月 1 日', '2024-01-01 至 2026-11-15',
    '官方论文集', '录用列表', 'online-first', '覆盖不等于穷尽召回',
  ]);
  requireText('agents/research/specialists/literature-scout.agent.md', [
    'research-guides/literature-rules.md', 'official proceedings', 'Paper Reader',
  ]);
  requireText('research-guides/task-contracts.md', ['不要求 CLI、完整 JSON', '## JSON 输入']);
  const obsolete = /剩余子 Agent 配额|父级分支预算|最多两位|supplied branch quota|debit one remaining Agent call|默认十二次调用|remainingCalls|callsPerRound|maxDelegationEdges/;
  for (const [name, text] of files) {
    const activeAgent = name.startsWith('agents/') && !name.includes('/inactive/');
    const liveGuide = name.startsWith('research-guides/') && name.endsWith('.md');
    if ((activeAgent || liveGuide) && obsolete.test(text)) fail(`Obsolete call ledger in ${name}`);
  }
}

function contextLoadingSelfTest(files) {
  validateContextLoading(files);
  const reader = 'agents/research/specialists/paper-reader.agent.md';
  const scout = 'agents/research/specialists/literature-scout.agent.md';
  const literature = 'research-guides/literature-rules.md';
  const missingWindow = new Map(files);
  missingWindow.set(literature, files.get(literature).replace('检索截止日所属年份减二的 1 月 1 日', '滚动 24 个月'));
  assert.throws(() => validateContextLoading(missingWindow), /scoped-loading rule/);
  const missingVenuePointer = new Map(files);
  missingVenuePointer.set(scout, files.get(scout).replaceAll('research-guides/literature-rules.md', 'missing-guide.md'));
  assert.throws(() => validateContextLoading(missingVenuePointer), /scoped-loading rule/);
  const restoredQuota = new Map(files);
  restoredQuota.set(reader, `${files.get(reader)}\n剩余子 Agent 配额\n`);
  assert.throws(() => validateContextLoading(restoredQuota), /Obsolete call ledger/);
  console.log('PASS: scoped loading, recent-year/venue pointers and no live call ledgers, including 3 negative mutations');
}

// Document contracts catch missing instructions, not live research quality.
function validateDomainWorkflow(files) {
  const context = 'agents/research/entry/research-context.agent.md';
  const guide = 'research-guides/domain-context.md';
  const core = 'research-guides/collaboration-core.md';
  const required = new Map([
    [context, ['## 工作流', '划分工作线', '委派工作责任', '根据返回结果迭代', 'Research Investigate', 'Evidence Auditor', '决定性来源', '返修', '独占报告路径']],
    [guide, ['context/<domain>/README.md', '| 标准位置 |', '`problem-settings.md`', '`challenges.md`', '`literature-map.md`', '`benchmarks.md`', '`topics/`', '`open-questions.md`', '`papers/`', '未核对前不删除原材料', '不能长期用方法概览', '已读未综合']],
    [core, ['## 统一证据流程与纠错', '不按简单/复杂', '关键前提和直接来源', '回溯依赖它的比较']],
    ['agents/research/specialists/paper-reader.agent.md', ['按问题比较', '跨论文比较与未知', '原文定位']],
    ['agents/research/entry/research.agent.md', ['own that bounded question', 'not a mandatory intermediary', 'dependent comparisons and conclusions']],
  ]);
  for (const [name, fragments] of required) {
    const text = files.get(name);
    for (const fragment of fragments) {
      if (!text?.includes(fragment)) fail(`Missing domain workflow rule in ${name}: ${fragment}`);
    }
  }
  if (/已有等价库原位复用|小库可以合写/.test(files.get(guide))) fail('Obsolete domain layout compatibility');
  if (/局部提问直接回答/.test(files.get(context))) fail('Unverified direct-answer shortcut');
}

function domainWorkflowSelfTest(files) {
  validateDomainWorkflow(files);
  const mutations = [
    ['agents/research/entry/research-context.agent.md', '## 工作流', ''],
    ['research-guides/domain-context.md', '`topics/`', '`notes/`'],
    ['research-guides/collaboration-core.md', '关键前提和直接来源', '仅看报告格式'],
    ['research-guides/domain-context.md', null, '\n小库可以合写'],
    ['agents/research/entry/research-context.agent.md', null, '\n局部提问直接回答'],
  ];
  for (const [name, from, to] of mutations) {
    const changed = new Map(files);
    changed.set(name, from === null ? files.get(name) + to : files.get(name).replaceAll(from, to));
    assert.throws(() => validateDomainWorkflow(changed), /domain workflow|Obsolete domain|direct-answer shortcut/);
  }
  console.log('PASS: unified domain workflow/layout/evidence contracts, including 5 negative mutations');
}

function main() {
  selfTest();
  const agentFiles = walk(path.join(root, 'agents')).filter(file => file.endsWith('.agent.md'));
  const roles = new Map();
  const records = [];
  for (const file of agentFiles) {
    const text = fs.readFileSync(file, 'utf8');
    const header = parseHeader(text);
    if (typeof header.name !== 'string' || !header.name || roles.has(header.name)) fail(`Missing/duplicate name: ${file}`);
    if (typeof header.description !== 'string' || !header.description.trim()) fail(`Missing description: ${file}`);
    for (const key of ['tools', 'agents']) {
      if (!Array.isArray(header[key]) || !header[key].every(x => typeof x === 'string')) fail(`Invalid ${key}: ${file}`);
    }
    for (const key of ['user-invocable', 'disable-model-invocation']) {
      if (typeof header[key] !== 'boolean') fail(`Invalid ${key}: ${file}`);
    }
    if (header.agents.length && !header.tools.includes('agent')) fail(`Children without agent tool: ${header.name}`);
    if (!header.agents.length && header.tools.includes('agent')) fail(`Leaf exposes agent tool: ${header.name}`);
    roles.set(header.name, header);
    records.push({ file, text, header });
  }
  const depths = validateGraph(roles);
  validateExploration(roles);
  for (const [name, children] of Object.entries(expected)) {
    assert.deepEqual(roles.get(name)?.agents, children, `Unexpected allowed edges for ${name}`);
  }
  const userEntries = [...roots, 'Research Context', 'Research Explore'];
  for (const name of [...Object.keys(expected).filter(x => !userEntries.includes(x) && x !== 'Research Investigate'), ...executors, ...Object.keys(workerTools)]) {
    const header = roles.get(name);
    assert.equal(header?.['user-invocable'], false, `${name} must be hidden`);
    assert.equal(header?.['disable-model-invocation'], false, `${name} must be callable`);
    if (header.model !== undefined) fail(`Unexpected fixed model on ${name}`);
  }
  for (const name of userEntries) {
    assert.equal(roles.get(name)['user-invocable'], true, `${name} must be user-selectable`);
    assert.equal(roles.get(name)['disable-model-invocation'], true, `${name} must be user-started only`);
  }
  const coordinator = roles.get('Research Investigate');
  assert.equal(coordinator['user-invocable'], true);
  assert.equal(coordinator['disable-model-invocation'], false);
  validateDirectoryLayout(records);
  const { loadCatalog } = require('./resolve-research-task.cjs');
  routingSelfTest(records, loadCatalog());
  for (const { header } of records) if (header.model !== undefined) fail(`Unexpected fixed model: ${header.name}`);
  for (const name of executors) {
    assert.deepEqual(roles.get(name).agents, []);
    if (!roles.get(name).tools.includes('execute') || !roles.get(name).tools.includes('edit')) fail(`Missing executor tools: ${name}`);
  }
  for (const name of ['Experiment Lead', 'Implementation Lead', 'Debate Moderator']) {
    if (roles.get(name).tools.includes('edit')) fail(`Lead may not rewrite shared state: ${name}`);
  }
  const protocolUsers = new Set([...Object.keys(expected), ...executors,
    ...Object.keys(workerTools).filter(name => !['Source Extractor', 'Code Locator'].includes(name))]);
  for (const { text, header, file } of records) {
    const depth = path.relative(root, path.dirname(file)).split(path.sep).length;
    const prefix = '../'.repeat(depth);
    if (protocolUsers.has(header.name) && !text.includes(`${prefix}research-guides/orchestration.md`)) fail(`Missing protocol entry: ${header.name}`);
  }
  const instructionRecords = walk(path.join(root, 'instructions')).filter(file => file.endsWith('.instructions.md')).map(file => {
    const text = fs.readFileSync(file, 'utf8');
    const header = parseHeader(text);
    if (typeof header.description !== 'string' || !header.description.trim()) fail(`Missing instruction description: ${file}`);
    if (header.applyTo !== undefined && typeof header.applyTo !== 'string') fail(`Unsupported instruction applyTo: ${file}`);
    return { file, text, header };
  });
  const engineering = instructionRecords.find(record => path.basename(record.file) === 'engineering.instructions.md');
  const academic = instructionRecords.find(record => path.basename(record.file) === 'academic-reasoning.instructions.md');
  assert.equal(academic?.header.name, 'Academic Reasoning');
  assert.equal(academic.header.applyTo, undefined);
  const judgment = instructionRecords.find(record => path.basename(record.file) === 'judgment-and-communication.instructions.md');
  const policy = fs.readFileSync(path.join(root, 'research-guides/orchestration.md'), 'utf8');
  const checkAcademicPointers = (general, protocol) => {
    if (!general?.includes('](academic-reasoning.instructions.md)') || !protocol.includes('../instructions/academic-reasoning.instructions.md')) fail('Missing academic entry pointer');
  };
  checkAcademicPointers(judgment?.text, policy);
  assert.throws(() => checkAcademicPointers('', policy), /Missing academic entry/);
  assert.throws(() => checkAcademicPointers(judgment.text, ''), /Missing academic entry/);
  console.log('PASS: task-scoped academic entry pointers, including 2 negative mutations');
  for (const [filename, name] of [['experiment-comparison.instructions.md', 'Experiment Comparison'], ['experiment-execution.instructions.md', 'Experiment Execution']]) {
    const record = instructionRecords.find(item => path.basename(item.file) === filename);
    assert.equal(record?.header.name, name, `Missing experiment instruction: ${filename}`);
    assert.equal(record.header.applyTo, undefined, `Experiment instruction should use task relevance: ${filename}`);
    if (!engineering?.text.includes(`](${filename})`)) fail(`Missing engineering policy pointer: ${filename}`);
    for (const role of ['Experiment Lead', 'Experiment Runner']) {
      if (!records.find(item => item.header.name === role)?.text.includes(`../../../instructions/${filename}`)) fail(`Missing experiment policy pointer on ${role}: ${filename}`);
    }
    const policy = fs.readFileSync(path.join(root, 'research-guides/orchestration.md'), 'utf8');
    if (!policy.includes(`../instructions/${filename}`)) fail(`Missing protocol policy pointer: ${filename}`);
  }
  const docs = [...records, ...instructionRecords, ...walk(path.join(root, 'research-guides')).filter(file => file.endsWith('.md')).map(file => ({ file, text: fs.readFileSync(file, 'utf8') })),
    ...['research-entry', 'research-question', 'research-hypothesis', 'research-design'].flatMap(name =>
      walk(path.join(root, 'skills', name)).filter(file => file.endsWith('.md')).map(file => ({ file, text: fs.readFileSync(file, 'utf8') }))),
    ...['COPILOT_USER_LAYER_SPEC.md', 'docs/research-agent-v4-deployment.md', 'docs/research-orchestration-validation.md', 'docs/research-agent-collaboration-plan.md', 'docs/agent-content-review.md', 'docs/skill-validation.md', 'docs/discussions/research-proposal-and-record-layout.md', 'docs/discussions/archive/research-proposal-and-record-layout.md'].map(name => {
      const file = path.join(root, name); return { file, text: fs.readFileSync(file, 'utf8') };
    })];
  const fileMap = new Map(docs.map(({ file, text }) => [path.relative(root, file).split(path.sep).join('/'), text]));
  deliverySelfTest(fileMap);
  contextLoadingSelfTest(fileMap);
  domainWorkflowSelfTest(fileMap);
  let links = 0;
  for (const { file, text } of docs) {
    if (/[^\S\r\n]+$/m.test(text)) fail(`Trailing whitespace: ${file}`);
    for (const match of text.matchAll(/\[[^\]\n]*\]\(([^)\s]+)\)/g)) {
      const link = match[1];
      if (/^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(link)) continue;
      const target = decodeURIComponent(link.split('#')[0]);
      if (!target) continue;
      if (!fs.existsSync(path.resolve(path.dirname(file), target))) fail(`Broken link in ${file}: ${link}`);
      links += 1;
    }
  }
  console.log(`PASS: ${agentFiles.length} agents, restricted frontmatter syntax and required fields`);
  console.log('PASS: research Agent directory layout, no legacy flat files, and inactive Method Lead isolation');
  console.log('PASS: approved allowlists, no cycles/wildcards, callable graph, leaf/tool and visibility constraints');
  console.log(`PASS: ${instructionRecords.length} user instructions, frontmatter, task-scoped experiment policies and engineering/worker/protocol pointers`);
  console.log(`PASS: ${docs.length} documents, ${links} local file links, protocol entry references and whitespace`);
  console.log('NOT TESTED: arbitrary YAML, tool discovery, semantic permission enforcement, concurrent locking, live nesting or scientific efficacy');
}

module.exports = { parseHeader, validateGraph, validateRoutingContracts };

if (require.main === module) {
  try { main(); } catch (error) { console.error(`FAIL: ${error.message}`); process.exitCode = 1; }
}