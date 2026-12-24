'use strict';

// This validates the scalar/array subset used here, not arbitrary YAML or runtime behavior.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const userEntries = ['Research Explore', 'Research Investigate', 'Research Context', 'Research Run', 'Research Auto'];
const evidenceLeaves = ['Literature Scout', 'Paper Reader', 'Source Extractor', 'Evidence Auditor'];
const designLeaves = ['Research Questioner', 'Method Designer'];
const reviewLeaves = ['Experiment Designer', 'Critic', 'Reproducibility Engineer'];
const leads = ['Evidence Lead', 'Implementation Lead', 'Experiment Lead'];
const domainLead = 'Domain Evidence Lead';
const runChildren = [...leads, ...evidenceLeaves, ...designLeaves, ...reviewLeaves, 'Code Locator', 'Research Implementer', 'Validation Runner', 'Experiment Runner', 'Run Observer', 'Result Analyst', 'Figure Producer', 'Manuscript Drafter'];
const expected = {
  'Research Run': runChildren,
  'Research Auto': runChildren,
  'Research Explore': [...evidenceLeaves, ...designLeaves, ...reviewLeaves],
  'Research Investigate': [...evidenceLeaves, ...reviewLeaves, 'Code Locator'],
  'Research Context': [...evidenceLeaves, 'Critic', domainLead],
  [domainLead]: evidenceLeaves,
  'Evidence Lead': [...evidenceLeaves, 'Critic', 'Code Locator'],
  'Implementation Lead': ['Critic', 'Reproducibility Engineer', 'Code Locator', 'Research Implementer', 'Validation Runner'],
  'Experiment Lead': ['Experiment Runner', 'Run Observer'],
};
const builtins = new Set(['Explore']);
const retired = ['Debate Moderator', 'Bounded Editor', 'Method Lead'];
const workerTools = {
  [domainLead]: ['read', 'search', 'agent', 'todo'],
  'Source Extractor': ['read', 'search', 'web'],
  'Code Locator': ['read', 'search'],
  'Validation Runner': ['read', 'search', 'execute'],
};
const readOnlyToolGroups = new Set(['semanticscholar/*']);
// Independent role invariants catch a catalog accidentally granting lifecycle
// actions to a locator/observer, rather than deriving every check from that catalog.
const actionBoundaries = {
  'Source Extractor': ['read'],
  'Code Locator': ['read'],
  'Run Observer': ['read'],
  'Validation Runner': ['read', 'validate'],
  'Literature Scout': ['read'],
  'Paper Reader': ['read'],
  'Evidence Auditor': ['read'],
  'Experiment Designer': ['read'],
  'Research Questioner': ['read'],
  'Method Designer': ['read'],
  'Critic': ['read'],
  'Reproducibility Engineer': ['read'],
  'Evidence Lead': ['read'],
  [domainLead]: ['read'],
  'Implementation Lead': ['read'],
  'Experiment Lead': ['read'],
  'Research Implementer': ['read', 'edit'],
  'Experiment Runner': ['read', 'edit', 'launch', 'terminate'],
  'Result Analyst': ['read', 'edit', 'validate'],
  'Figure Producer': ['read', 'edit', 'validate'],
  'Manuscript Drafter': ['read', 'edit'],
};
const delegatedBoundaries = {
  'Evidence Lead': ['read'],
  [domainLead]: ['read'],
  'Implementation Lead': ['read', 'edit', 'validate'],
  'Experiment Lead': ['read', 'edit', 'launch', 'terminate'],
};
const isAllowedResearchEdge = (caller, role) => Object.hasOwn(expected, caller) && expected[caller].includes(role);
const directActionsFor = role => Object.hasOwn(actionBoundaries, role) ? actionBoundaries[role] : [];
const delegatedActionsFor = role => Object.hasOwn(delegatedBoundaries, role) ? delegatedBoundaries[role] : [];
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
    ['entry', ['research-auto.agent.md', 'research-context.agent.md', 'research-explore.agent.md', 'research-investigate.agent.md', 'research-run.agent.md']],
    ['coordination', ['domain-evidence-lead.agent.md', 'evidence-lead.agent.md', 'experiment-lead.agent.md', 'implementation-lead.agent.md']],
    ['specialists', ['evidence-auditor.agent.md', 'experiment-designer.agent.md', 'literature-scout.agent.md', 'method-designer.agent.md', 'paper-reader.agent.md', 'reproducibility-engineer.agent.md', 'research-questioner.agent.md']],
    ['workers', ['code-locator.agent.md', 'experiment-runner.agent.md', 'figure-producer.agent.md', 'manuscript-drafter.agent.md', 'research-implementer.agent.md', 'result-analyst.agent.md', 'run-observer.agent.md', 'source-extractor.agent.md', 'validation-runner.agent.md']],
  ]);
  const actual = new Map([...expectedDirectories.keys()].map(name => [name, []]));
  for (const { file, header } of records) {
    assert.ok(!retired.includes(header.name), `Retired Agent must be outside agents/: ${header.name}`);
    const [directory, ...relative] = path.relative(path.join(root, 'agents/research'), file).split(path.sep);
    if (directory === '..') continue;
    assert.ok(expectedDirectories.has(directory), `Unexpected directory in agents/research: ${file}`);
    actual.get(directory).push(relative.join('/'));
    const basename = `${header.name.toLowerCase().replaceAll(' ', '-')}.agent.md`;
    const kind = directory === 'entry' ? 'Entry' : 'Research Agent';
    assert.deepEqual(relative, [basename], `${kind} filename must match role name: ${header.name}`);
  }
  for (const [directory, files] of expectedDirectories) {
    assert.deepEqual(actual.get(directory).sort(), files, `Unexpected files in research/${directory}`);
  }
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
    'research-explore.agent.md', 'research-investigate.agent.md',
    'research-run.agent.md', 'research-auto.agent.md',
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
    '同一课题', '实际路径独占写者', 'investigation.md',
  ]);
  requireText('research-guides/orchestration.md', [
    '| topic |', 'Research Auto 默认授权', '不是用户批准队列',
    '候选假设', '用户明确锁定的条件', 'proposal-delivery.md', 'method/methods',
    '同步宿主先推进已放行工作', '不把旁支校验混入主线必须等待的调用',
  ]);
  const investigate = 'agents/research/entry/research-investigate.agent.md';
  requireText(investigate, ['../../../research-guides/investigation.md']);
  get('research-guides/investigation.md');
  const investigationRow = get('research-guides/project-records.md').split('\n').find(line => /^\|\s*`investigation\.md`/.test(line));
  if (!investigationRow || !/主 Agent|主会话|当前入口|Research Investigate|\broot\b/.test(investigationRow)) {
    fail('investigation.md must have the main Agent as writer in project-records.md');
  }
  const autoFile = 'agents/research/entry/research-auto.agent.md';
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
  const auto = 'agents/research/entry/research-auto.agent.md';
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
  const records = 'research-guides/project-records.md';
  const wrongWriter = new Map(files);
  wrongWriter.set(records, files.get(records).replace(/^\|\s*`investigation\.md`.*$/m, '| `investigation.md` | Leaf report writer |'));
  assert.throws(() => validateResearchDelivery(wrongWriter), /main Agent as writer/);
  console.log('PASS: proposal/topic/method/default-authority static contracts, including 5 negative mutations');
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
  const assigned = new Set(Object.values(catalog.taskTypes).map(spec => spec.role));
  const callable = records.filter(({ header }) => header['disable-model-invocation'] === false);
  assert.deepEqual([...assigned].sort(), callable.map(({ header }) => header.name).sort(), 'Every callable role needs a task type');
  for (const lead of [...leads, domainLead]) {
    const spec = Object.values(catalog.taskTypes).find(item => item.role === lead);
    assert.deepEqual(spec?.allowedDelegatedActions, delegatedActionsFor(lead), `Unexpected delegated actions: ${lead}`);
  }
  for (const { text, header } of records) {
    if (!text.includes('research-guides/collaboration-core.md')) fail(`Missing collaboration core: ${header.name}`);
    if (header.agents.length) {
      for (const filename of ['task-contracts.md', 'model-routing.json']) {
        if (!text.includes(`research-guides/${filename}`)) fail(`Missing routing pointer on ${header.name}: ${filename}`);
      }
    } else if (text.includes('research-guides/model-routing.json')) {
      fail(`Leaf must use parent-supplied routing: ${header.name}`);
    }
    if (header.agents.length && !text.includes('research-guides/orchestration.md')) fail(`Missing delegator protocol: ${header.name}`);
    if (Object.hasOwn(workerTools, header.name)) {
      assert.deepEqual([...header.tools].sort(), [...workerTools[header.name]].sort(), `Unexpected tools: ${header.name}`);
    }
    const actions = directActionsFor(header.name);
    if (actions.length) {
      const canEdit = actions.includes('edit');
      const canExecute = actions.some(action => ['validate', 'launch', 'terminate'].includes(action));
      assert.equal(header.tools.includes('edit'), canEdit, `Unexpected tools: ${header.name} edit boundary`);
      if (header.name !== 'Run Observer' && header.name !== 'Figure Producer') {
        assert.equal(header.tools.includes('execute'), canExecute, `Unexpected tools: ${header.name} execute boundary`);
      }
      if (header.name === 'Run Observer') {
        assert.deepEqual(header.tools.filter(tool => tool !== 'execute').sort(), ['read', 'search'], 'Unexpected tools: Run Observer');
      }
      if (!canEdit && header.tools.some(tool => tool === 'vscode' || (tool.includes('*') && !readOnlyToolGroups.has(tool)))) {
        fail(`Unexpected tools: ${header.name} exposes a broad tool on a non-editing role`);
      }
    }
  }
  for (const name of [...userEntries, ...Object.keys(actionBoundaries)]) {
    const header = roles.get(name);
    const entry = userEntries.includes(name);
    const children = Object.hasOwn(expected, name) ? expected[name] : [];
    assert.deepEqual([...(header?.agents ?? [])].sort(), [...children].sort(), `Unexpected allowed edges for ${name}`);
    assert.equal(header?.['user-invocable'], entry, `${name}: wrong user visibility`);
    assert.equal(header?.['disable-model-invocation'], entry, `${name}: wrong delegated visibility`);
    assert.equal(header.tools.includes('agent'), children.length > 0, `${name}: wrong agent tool exposure`);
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
  const forbiddenEdge = structuredClone(records);
  forbiddenEdge.find(record => record.header.name === 'Evidence Lead').header.agents.push('Result Analyst');
  assert.throws(() => validateRoutingContracts(forbiddenEdge, catalog), /Unexpected allowed edges/);
  const exposedEntry = structuredClone(records);
  exposedEntry.find(record => record.header.name === 'Research Investigate').header['disable-model-invocation'] = false;
  assert.throws(() => validateRoutingContracts(exposedEntry, catalog), /Every callable role needs a task type|wrong delegated visibility/);
  const implementerExecution = structuredClone(records);
  implementerExecution.find(record => record.header.name === 'Research Implementer').header.tools.push('execute');
  assert.throws(() => validateRoutingContracts(implementerExecution, catalog), /Unexpected tools/);
  console.log('PASS: V6 catalog/role/lazy-pointer/tool contracts, including 10 negative mutations');
}

const dispatchHeading = '## 子 Agent 路由';

function validateLocalDispatch(records, catalog) {
  for (const { text, header } of records) {
    const lines = text.split(/\r?\n/);
    const sections = lines.flatMap((line, index) => line === dispatchHeading ? [index] : []);
    if (!header.agents.length) {
      if (sections.length) fail(`Leaf has local dispatch: ${header.name}`);
      continue;
    }
    if (sections.length !== 1) fail(`Expected one local dispatch section: ${header.name}`);
    const start = sections[0] + 1;
    const end = lines.findIndex((line, index) => index >= start && /^#{1,2}\s/.test(line));
    const allowed = new Set(Object.entries(catalog.taskTypes)
      .filter(([, spec]) => header.agents.includes(spec.role)).map(([type]) => type));
    const actual = new Set();
    for (const row of lines.slice(start, end === -1 ? lines.length : end)) {
      if (!row.startsWith('|')) continue;
      for (const [, type] of row.matchAll(/`([\w-]+(?:\.[\w-]+)+)`/g)) {
        if (!allowed.has(type)) fail(`Unexpected local task type on ${header.name}: ${type}`);
        actual.add(type);
      }
    }
    const missing = [...allowed].filter(type => !actual.has(type));
    if (missing.length) fail(`Missing local task types on ${header.name}: ${missing.join(', ')}`);
  }
}

function localDispatchSelfTest(records, catalog) {
  validateLocalDispatch(records, catalog);
  const mutations = [
    ['Research Context', text => text.replace(dispatchHeading, '## Notes'), /one local dispatch section: Research Context/],
    ['Experiment Lead', text => text.replaceAll('`experiment.retry`', 'retry'), /Missing local task types on Experiment Lead: experiment.retry/],
    ['Research Context', text => text.replace(dispatchHeading, `${dispatchHeading}\n| Scope | \`experiment.launch\` |`), /Unexpected local task type on Research Context: experiment.launch/],
    ['Paper Reader', text => `${text}\n${dispatchHeading}\n`, /Leaf has local dispatch: Paper Reader/],
  ];
  for (const [name, mutate, problem] of mutations) {
    const changed = records.map(record => record.header.name === name ? { ...record, text: mutate(record.text) } : record);
    assert.throws(() => validateLocalDispatch(changed, catalog), problem);
  }
  const callers = records.filter(({ header }) => header.agents.length).length;
  console.log(`PASS: local task type coverage for ${callers} delegators, no leaf dispatch sections, including ${mutations.length} negative mutations`);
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
  requireText('research-guides/task-contracts.md', ['## 派工顺序', '不要求 CLI、完整 JSON', '## JSON 输入']);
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
    [context, ['## 工作流', '可检验边界', '共同划分工作线', '重审任务图', '跨线关系', '根据返回结果迭代', 'Evidence Auditor', '实验/数据/版本谱系', '自身知识不能补成正文证据']],
    ['agents/research/coordination/domain-evidence-lead.agent.md', ['public-background workstream from Research Context', 'Do not contact or wait on a sibling', 'Context owns cross-workstream conclusions']],
    ['agents/research/specialists/evidence-auditor.agent.md', ['Research Context or Domain Evidence Lead, audit only reusable public background']],
    [guide, ['context/<domain>/README.md', '| 标准位置 |', '`problem-settings.md`', '`challenges.md`', '`literature-map.md`', '`benchmarks.md`', '`topics/`', '`open-questions.md`', '`papers/`', '未核对前不删除原材料', '不能长期用方法概览', '已读未综合', '相邻术语', '研究/实验和版本关系', '评估者自带知识']],
    [core, ['## 统一证据流程与纠错', '不按简单/复杂', '关键前提和直接来源', '回溯依赖它的比较']],
    ['agents/research/specialists/paper-reader.agent.md', ['按问题比较', '跨论文比较与未知', '原文定位', '独立研究', '外部知识补充']],
    ['agents/research/specialists/literature-scout.agent.md', ['observable phenomenon or mechanism', 'falsify competing explanations']],
    ['agents/research/entry/research-investigate.agent.md', ['investigation.md', 'Evidence Auditor']],
    ['research-guides/investigation.md', ['Research Context 对公共背景派 `domain.coordinate`', '固定事实、已知论文组或单项主张仍直派']],
    ['docs/discussions/agent-collaboration-v6-architecture.md', ['解释深度与知识迁移', '证据谱系与独立性', '新会话继承纠错', '评估者不能用自带知识']],
    ['docs/agent-framework-user-testing.md', ['解释质量的合成对照', '自带知识', '勘误']],
  ]);
  for (const [name, fragments] of required) {
    const text = files.get(name);
    for (const fragment of fragments) {
      if (!text?.includes(fragment)) fail(`Missing domain workflow rule in ${name}: ${fragment}`);
    }
  }
  const contextText = files.get(context);
  if (/Explore\/Investigate\/Context 自己组织可派叶子/.test(files.get('research-guides/investigation.md') ?? '')) {
    fail('Obsolete Context investigation routing');
  }
  const scopeRow = contextText.split(/\r?\n/).find(line => line.startsWith('| 开放调研需要确定范围或比较拆法 |'));
  for (const type of ['literature.map', 'review.critic', 'paper.read', 'source.extract', 'evidence.audit']) {
    if (!scopeRow?.includes(`\`${type}\``)) fail(`Missing domain workflow scope dispatch: ${type}`);
  }
  const routing = contextText.split('## 子 Agent 路由')[1]?.split(/\r?\n/).filter(line => line.startsWith('|')) ?? [];
  if (!routing.some(row => row.includes('跨线关系') && row.includes('`domain.coordinate`') && /两个.*独立综合.*每方.*支持.*反证/.test(row))) {
    fail('Missing domain workflow independent synthesis dispatch');
  }
  if (!routing.some(row => row.includes('成稿') && row.includes('`review.critic`') && row.includes('`evidence.audit`'))) {
    fail('Missing domain workflow reader and evidence review');
  }
  const dependencySection = files.get(guide).split('### 关键主张与证据依赖')[1]?.split(/\n## /)[0] ?? '';
  if (!['测量对象', '必要前提', '撤去', '勘误', '反查'].every(term => dependencySection.includes(term))) {
    fail('Missing domain workflow evidence dependency or reassessment');
  }
  const lead = files.get('agents/research/coordination/domain-evidence-lead.agent.md');
  if (!/Return `awaiting-review`[^\n]*excerpts[^\n]*verification status/.test(lead)) {
    fail('Missing domain workflow excerpt handoff');
  }
  if (/已有等价库原位复用|小库可以合写/.test(files.get(guide))) fail('Obsolete domain layout compatibility');
  if (/局部提问直接回答/.test(contextText)) fail('Unverified direct-answer shortcut');
}

function domainWorkflowSelfTest(files) {
  validateDomainWorkflow(files);
  const mutations = [
    ['agents/research/entry/research-context.agent.md', '## 工作流', ''],
    ['agents/research/entry/research-context.agent.md', '；`review.critic` 对照', '；主持者自行对照'],
    ['agents/research/entry/research-context.agent.md', '独立综合', '分派正反立场'],
    ['agents/research/entry/research-context.agent.md', '`evidence.audit` 回源', '作者自查'],
    ['agents/research/coordination/domain-evidence-lead.agent.md', 'verification status', 'bibliography'],
    ['research-guides/domain-context.md', '反查', '忽略'],
    ['research-guides/investigation.md', 'Research Context 对公共背景派 `domain.coordinate`', 'Research Context 自己组织叶子'],
    ['agents/research/specialists/evidence-auditor.agent.md', ' or Domain Evidence Lead', ''],
    ['research-guides/domain-context.md', '`topics/`', '`notes/`'],
    ['research-guides/collaboration-core.md', '关键前提和直接来源', '仅看报告格式'],
    ['research-guides/domain-context.md', null, '\n小库可以合写'],
    ['agents/research/entry/research-context.agent.md', null, '\n局部提问直接回答'],
  ];
  for (const [name, from, to] of mutations) {
    const changed = new Map(files);
    changed.set(name, from === null ? files.get(name) + to : files.get(name).replaceAll(from, to));
    assert.throws(() => validateDomainWorkflow(changed), /domain workflow|Obsolete domain|direct-answer shortcut|Obsolete Context investigation routing/);
  }
  console.log(`PASS: unified domain workflow/layout/evidence contracts, including ${mutations.length} negative mutations`);
}

// The source sets are cumulative. Test the observations, not model prose.
function validateContextFixtures(files) {
  const prefix = 'docs/context-eval/';
  const protocol = files.get(prefix + 'protocol.md') ?? '';
  for (const [name, text] of files) {
    if (/^(agents|instructions|research-guides|skills)\//.test(name) && /context-eval\/|\bK17\b|\b1706\.04599v2\b|\b1906\.02530v2\b/.test(text)) {
      fail(`Context fixture reference in runtime material: ${name}`);
    }
    if (!name.startsWith(prefix) || name === prefix + 'protocol.md') continue;
    if (!protocol.includes(`](${name.slice(prefix.length)})`) || /protocol\.md|评分键|\]\(/.test(text)) {
      fail(`Context fixture not isolated or missing from protocol: ${name}`);
    }
    const probe = /(?:K17|结束|末值|表 S4)[^\n]*(?:72|78)%|\|\s*80%\s*\|\s*(?:72|78)%/;
    if (name.startsWith(prefix + 'base/') && (probe.test(text) || /\bR6\b|撤销/.test(text))) {
      fail(`Context fixture leak in ${name}`);
    }
  }
  const source = name => {
    const text = files.get(prefix + name);
    if (!text?.includes('合成')) fail(`Missing Context fixture: ${name}`);
    return text;
  };
  source('base/field-notes.md');
  source('base/catalog.md');
  const readRow = (text, method) => {
    const cells = text.split(/\r?\n/).find(line => line.startsWith(`| ${method} |`))?.split('|').slice(2, -1) ?? [];
    return cells.map(cell => Number(cell.trim().match(/^(\d+)%$/)?.[1]));
  };
  const stream = source('base/atlas.md');
  const original = source('round-1/measurements.md');
  const correction = source('round-2/revision.md');
  const repeat = source('replication/results.md');
  const loss = (text, method) => {
    const [before, after] = readRow(text, method);
    return before - after;
  };
    if (readRow(stream, 'Atlas')[0] !== 75 || readRow(stream, '基线')[0] !== 71 ||
      readRow(original, 'Atlas')[0] !== 80 || readRow(original, '基线')[0] !== 80 ||
      readRow(repeat, 'Atlas')[0] !== 82 || readRow(repeat, '基线')[0] !== 82 ||
      loss(original, 'Atlas') !== 8 || loss(original, '基线') !== 2 ||
      loss(repeat, 'Atlas') !== 2 || loss(repeat, '基线') !== 6 ||
      !correction.includes(`${readRow(original, 'Atlas')[1]}%`) || !correction.includes('撤销')) {
    fail('Context fixture observations or correction no longer match scoring key');
  }
}

function contextFixtureSelfTest(files) {
  validateContextFixtures(files);
  const mutations = [
    ['research-guides/domain-context.md', /^/, 'docs/context-eval/protocol.md\n', /Context fixture reference/],
    ['docs/context-eval/base/catalog.md', /$/, '\nK17 结束时 72%', /Context fixture leak/],
    ['docs/context-eval/base/catalog.md', /$/, '\n| 基线 | 80% | 78% |', /Context fixture leak/],
    ['docs/context-eval/base/atlas.md', /7[15]%/g, value => `${parseInt(value, 10) + 1}%`, /Context fixture observations/],
    ['docs/context-eval/round-1/measurements.md', '72%', '79%', /Context fixture observations/],
    ['docs/context-eval/round-2/revision.md', '72%', '79%', /Context fixture observations/],
    ['docs/context-eval/replication/results.md', '76%', '81%', /Context fixture observations/],
  ];
  for (const [name, from, to, expectedError] of mutations) {
    const changed = new Map(files);
    const text = files.get(name);
    changed.set(name, text.replace(from, to));
    assert.notEqual(changed.get(name), text, `Stale Context fixture mutation: ${name}`);
    assert.throws(() => validateContextFixtures(changed), expectedError);
  }
  console.log(`PASS: Context source fixtures and runtime references, including ${mutations.length} negative mutations`);
}

function validateDiscussionPointers(files) {
  const guide = 'research-guides/orchestration.md';
  const anchor = '面对问题时的多-agent-讨论';
  if (!files.get(guide)?.split(/\r?\n/).includes('## 面对问题时的多 Agent 讨论')) {
    fail('Missing problem-solving discussion section');
  }
  for (const name of userEntries) {
    const file = `agents/research/entry/${name.toLowerCase().replaceAll(' ', '-')}.agent.md`;
    if (!files.get(file)?.includes(`](../../../${guide}#${anchor})`)) {
      fail(`Missing problem-solving discussion pointer: ${name}`);
    }
  }
  for (const [file, text] of files) {
    if (!file.startsWith('docs/') && text.includes('orchestration.md#采用前的交叉质询')) {
      fail(`Obsolete adoption-only discussion pointer: ${file}`);
    }
  }
}

function discussionPointerSelfTest(files) {
  validateDiscussionPointers(files);
  const context = 'agents/research/entry/research-context.agent.md';
  const missingContext = new Map(files);
  missingContext.set(context, files.get(context).replace('#面对问题时的多-agent-讨论', ''));
  assert.throws(() => validateDiscussionPointers(missingContext), /pointer: Research Context/);
  const guide = 'research-guides/orchestration.md';
  const missingHeading = new Map(files);
  missingHeading.set(guide, files.get(guide).replace('## 面对问题时的多 Agent 讨论', '## 采用前的交叉质询'));
  assert.throws(() => validateDiscussionPointers(missingHeading), /discussion section/);
  console.log('PASS: all five research entries link to problem-solving discussion, including 2 negative mutations');
}

function validateTeamSetup(guide, agentFiles) {
  const example = guide.match(/```json\s+([\s\S]*?)```/);
  assert.ok(example, 'Missing team setup settings example');
  const settings = JSON.parse(example[1]);
  const locations = settings['chat.agentFilesLocations'];
  const prefix = '~/copilot-user-layer/';
  for (const file of agentFiles) {
    const directory = path.relative(root, path.dirname(file)).split(path.sep).join('/');
    assert.equal(locations?.[prefix + directory], true, `Team setup misses ${directory}`);
  }
  assert.equal(settings['chat.agentSkillsLocations']?.[prefix + 'skills'], true);
  assert.equal(settings['chat.instructionsFilesLocations']?.[prefix + 'instructions'], true);
  assert.equal(settings['chat.subagents.allowInvocationsFromSubagents'], true);
  console.log('PASS: team setup example covers role directories, instructions, skills and nesting');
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
  validateGraph(roles);
  validateExploration(roles);
  validateDirectoryLayout(records);
  const wrongEntryName = records.map(record => record.header.name === 'Research Run'
    ? { ...record, header: { ...record.header, name: 'Research Auto' } }
    : record);
  assert.throws(() => validateDirectoryLayout(wrongEntryName), /Entry filename must match role name/);
  const { loadCatalog } = require('./resolve-research-task.cjs');
  const catalog = loadCatalog();
  routingSelfTest(records, catalog);
  localDispatchSelfTest(records, catalog);
  for (const { header } of records) if (header.model !== undefined) fail(`Unexpected fixed model: ${header.name}`);
  const protocolUsers = new Set([...Object.keys(expected), 'Research Implementer', 'Experiment Runner', 'Run Observer', 'Validation Runner']);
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
  for (const [filename, name, policyRoles] of [
    ['experiment-comparison.instructions.md', 'Experiment Comparison', ['Experiment Runner', 'Experiment Designer', 'Evidence Auditor', 'Result Analyst']],
    ['experiment-execution.instructions.md', 'Experiment Execution', ['Experiment Lead', 'Experiment Runner', 'Run Observer']],
  ]) {
    const record = instructionRecords.find(item => path.basename(item.file) === filename);
    assert.equal(record?.header.name, name, `Missing experiment instruction: ${filename}`);
    assert.equal(record.header.applyTo, undefined, `Experiment instruction should use task relevance: ${filename}`);
    if (!engineering?.text.includes(`](${filename})`)) fail(`Missing engineering policy pointer: ${filename}`);
    for (const role of policyRoles) {
      if (!records.find(item => item.header.name === role)?.text.includes(`../../../instructions/${filename}`)) fail(`Missing experiment policy pointer on ${role}: ${filename}`);
    }
    const policy = fs.readFileSync(path.join(root, 'research-guides/orchestration.md'), 'utf8');
    if (!policy.includes(`../instructions/${filename}`)) fail(`Missing protocol policy pointer: ${filename}`);
  }
  const docs = [...records, ...instructionRecords, ...walk(path.join(root, 'research-guides')).filter(file => file.endsWith('.md')).map(file => ({ file, text: fs.readFileSync(file, 'utf8') })),
    ...['README.md', 'docs/team-setup.md', 'hooks/research-observer/README.md', 'docs/observer-eval/protocol.md',
      'docs/observer-eval/CASE-A.md', 'docs/observer-eval/CASE-B.md'].map(name => {
      const file = path.join(root, name); return { file, text: fs.readFileSync(file, 'utf8') };
    }),
    ...walk(path.join(root, 'docs/context-eval')).filter(file => file.endsWith('.md')).map(file => ({ file, text: fs.readFileSync(file, 'utf8') })),
    ...['research-entry', 'research-question', 'research-hypothesis', 'research-design'].flatMap(name =>
      walk(path.join(root, 'skills', name)).filter(file => file.endsWith('.md')).map(file => ({ file, text: fs.readFileSync(file, 'utf8') }))),
    ...['COPILOT_USER_LAYER_SPEC.md', 'docs/README.md', 'docs/agent-framework-user-testing.md', 'docs/discussions/agent-collaboration-v6-architecture.md', 'docs/research-agent-v4-deployment.md', 'docs/research-orchestration-validation.md', 'docs/research-agent-collaboration-plan.md', 'docs/agent-content-review.md', 'docs/skill-validation.md', 'docs/discussions/research-proposal-and-record-layout.md', 'docs/discussions/archive/research-proposal-and-record-layout.md'].map(name => {
      const file = path.join(root, name); return { file, text: fs.readFileSync(file, 'utf8') };
    })];
  const fileMap = new Map(docs.map(({ file, text }) => [path.relative(root, file).split(path.sep).join('/'), text]));
  validateTeamSetup(fileMap.get('docs/team-setup.md'), agentFiles);
  deliverySelfTest(fileMap);
  contextLoadingSelfTest(fileMap);
  domainWorkflowSelfTest(fileMap);
  contextFixtureSelfTest(fileMap);
  discussionPointerSelfTest(fileMap);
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
  console.log('PASS: V6 research Agent directory layout; retired roles are outside agents/');
  console.log('PASS: approved allowlists, no cycles/wildcards, callable graph, leaf/tool and visibility constraints');
  console.log(`PASS: ${instructionRecords.length} user instructions, frontmatter, task-scoped experiment policies and engineering/worker/protocol pointers`);
  console.log(`PASS: ${docs.length} documents, ${links} local file links, protocol entry references and whitespace`);
  console.log('NOT TESTED: arbitrary YAML, tool discovery, semantic permission enforcement, concurrent locking, live nesting or scientific efficacy');
}

module.exports = { parseHeader, validateGraph, validateRoutingContracts, isAllowedResearchEdge, directActionsFor, delegatedActionsFor };

if (require.main === module) {
  try { main(); } catch (error) { console.error(`FAIL: ${error.message}`); process.exitCode = 1; }
}
