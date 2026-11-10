'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { resolveTask, validateCatalog, catalogHash, loadCatalog, loadRoleGraph } = require('./resolve-research-task.cjs');
const { parseHeader, validateRoutingContracts } = require('./validate-research-framework.cjs');

const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(__dirname, 'resolve-research-task.cjs');
const catalog = loadCatalog();
const defaults = {
  'source.extract': ['Source Extractor', 'economy'],
  'code.locate': ['Code Locator', 'economy'],
  'run.observe': ['Run Observer', 'economy'],
  'validation.execute': ['Validation Runner', 'economy'],
  'edit.bounded': ['Bounded Editor', 'economy'],
  'research.investigate': ['Research Investigate', 'standard'],
  'implementation.coordinate': ['Implementation Lead', 'standard'],
  'experiment.coordinate': ['Experiment Lead', 'standard'],
  'literature.map': ['Literature Scout', 'standard'],
  'reproduction.assess': ['Reproducibility Engineer', 'standard'],
  'implementation.change': ['Research Implementer', 'standard'],
  'experiment.launch': ['Experiment Runner', 'standard'],
  'experiment.retry': ['Experiment Runner', 'standard'],
  'experiment.terminate': ['Experiment Runner', 'standard'],
  'experiment.design': ['Experiment Designer', 'critical'],
  'evidence.audit': ['Evidence Auditor', 'critical'],
  'review.critic': ['Critic', 'critical'],
  'dispute.moderate': ['Debate Moderator', 'critical'],
};

function fixtureRoles() {
  const leaves = [...new Set(Object.values(defaults).map(([role]) => role))];
  const roles = new Map([
    ['Fixture Root', { agents: leaves, tools: ['read', 'agent'], 'disable-model-invocation': true }],
    ...leaves.map(role => [role, { agents: [], tools: ['read'], 'disable-model-invocation': false }]),
  ]);
  for (const [role, agents] of [
    ['Implementation Lead', ['Research Implementer', 'Validation Runner', 'Code Locator']],
    ['Experiment Lead', ['Experiment Runner', 'Run Observer']],
    ['Research Investigate', ['Debate Moderator', 'Literature Scout']],
    ['Debate Moderator', ['Reproducibility Engineer', 'Critic']],
  ]) Object.assign(roles.get(role), { agents, tools: ['read', 'agent'] });
  return roles;
}

function taskFor(type = 'code.locate') {
  const spec = catalog.taskTypes[type];
  const inputs = Object.fromEntries(spec.requiredInputs.map(input => [input, `${input}-fixture`]));
  inputs.revision = 'code-r1/method-r1/protocol-r1';
  if (type === 'validation.execute') {
    inputs.cwd = ROOT;
    inputs.logPath = path.join(ROOT, 'logs/v4-routing-tests/validation.txt');
  }
  const task = {
    taskId: 'effort.round-1.task-1', taskType: type, caller: 'Fixture Root',
    depth: 0, remainingCalls: 12, project: ROOT, inputs,
    authority: { source: 'Fixture task authorization', actions: [...spec.requiredActions] },
    scope: { readPaths: [ROOT], writePaths: spec.requiredActions.some(action => action !== 'read') ? [path.join(ROOT, 'logs/v4-routing-tests')] : [] },
    acceptance: 'Return precisely located evidence and all unresolved gaps',
  };
  if (spec.requiredActions.some(action => ['edit', 'launch', 'terminate', 'environment-change'].includes(action))) {
    task.release = {
      revision: inputs.revision, conditions: 'Conditions checked for this revision',
      scope: 'Task-owned paths only', feasibility: 'Existing environment is ready',
      acceptance: task.acceptance, blockers: [],
    };
  }
  return task;
}

function resolve(task, customCatalog = catalog, roles = fixtureRoles()) {
  return resolveTask(task, { catalog: customCatalog, roles });
}

let fixtureCLI;
function installedFixtureCLI() {
  if (fixtureCLI) return fixtureCLI;
  const directory = path.join(ROOT, 'logs/v4-routing-tests');
  fs.mkdirSync(directory, { recursive: true });
  const installation = fs.mkdtempSync(path.join(directory, 'installation-'));
  for (const subdirectory of ['scripts', 'research-guides', 'agents']) {
    fs.mkdirSync(path.join(installation, subdirectory));
  }
  for (const script of ['resolve-research-task.cjs', 'validate-research-framework.cjs']) {
    fs.copyFileSync(path.join(__dirname, script), path.join(installation, 'scripts', script));
  }
  fs.writeFileSync(path.join(installation, 'research-guides/model-routing.json'), JSON.stringify(catalog));
  let index = 0;
  for (const [name, header] of fixtureRoles()) {
    const text = `---\nname: ${JSON.stringify(name)}\ntools: ${JSON.stringify(header.tools)}\nagents: ${JSON.stringify(header.agents)}\ndisable-model-invocation: ${header['disable-model-invocation']}\n---\n`;
    fs.writeFileSync(path.join(installation, 'agents', `${index++}.agent.md`), text);
  }
  fixtureCLI = path.join(installation, 'scripts/resolve-research-task.cjs');
  return fixtureCLI;
}

function cli(args, input) {
  return spawnSync(process.execPath, [installedFixtureCLI(), ...args], { cwd: ROOT, input, encoding: 'utf8' });
}

test('catalog has exactly the approved tasks, version and limits', () => {
  assert.equal(validateCatalog(catalog, fixtureRoles()), true);
  assert.deepEqual(Object.keys(catalog.taskTypes).sort(), Object.keys(defaults).sort());
  assert.equal(catalog.version, 4);
  assert.equal(catalog.harness, 'local');
  assert.deepEqual(catalog.limits, { callsPerRound: 12, maxDelegationEdges: 3 });
});

for (const [type, [role, tier]] of Object.entries(defaults)) {
  test(`default mapping and evidence: ${type}`, () => {
    const task = taskFor(type);
    const before = structuredClone(task);
    const result = resolve(task);
    assert.equal(result.role, role);
    assert.equal(result.caller, task.caller);
    assert.equal(result.requestedTier, tier);
    assert.equal(result.requestedModel, catalog.tiers[tier].model);
    assert.equal(result.task.role, role);
    assert.equal(result.task.tier, tier);
    assert.equal(result.task.harness, 'local');
    assert.equal(result.catalogVersion, 4);
    assert.equal(result.catalogHash, catalogHash(catalog));
    assert.equal(result.task.catalogHash, result.catalogHash);
    assert.equal(result.delegatedDepth, 1);
    assert.equal(result.actualModel, null);
    assert.deepEqual(result.requiredEvidence, catalog.taskTypes[type].requiredEvidence);
    assert.deepEqual(task, before);
    assert.equal(result.task.remainingCalls, 12);
    result.requiredEvidence.push('isolated');
    result.task.inputs.revision = 'isolated';
    assert.deepEqual(task, before);
    assert.ok(!catalog.taskTypes[type].requiredEvidence.includes('isolated'));
  });
}

test('read-only light packages need no release or writable paths', () => {
  const task = taskFor();
  task.scope.writePaths = [];
  assert.equal(resolve(task).task.release, undefined);
});

test('Lead inherits a bounded grant without gaining direct edit and projects it to Implementer', () => {
  const child = taskFor('implementation.change');
  const lead = taskFor('implementation.coordinate');
  lead.delegationAuthority = { source: 'Existing parent grant for this revision and paths', actions: [...child.authority.actions] };
  lead.scope = structuredClone(child.scope);
  lead.release = structuredClone(child.release);
  const result = resolve(lead).task;
  assert.deepEqual(result.authority.actions, ['read']);
  assert.deepEqual(result.delegationAuthority, lead.delegationAuthority);
  assert.notEqual(result.delegationAuthority, lead.delegationAuthority);
  assert.equal(resolve({ ...child, caller: result.role, depth: 1, scope: result.scope, release: result.release,
    authority: result.delegationAuthority }).role, 'Research Implementer');
  assert.throws(() => resolve({ ...lead, authority: lead.delegationAuthority }), /not allowed/);
  assert.throws(() => resolve({ ...lead, scope: { ...lead.scope, writePaths: [] } }), /Writing actions/);
  const { release, ...unreleased } = lead;
  assert.throws(() => resolve(unreleased), /release is required/);
  for (const [type, actions] of [['implementation.coordinate', ['validate']],
    ['implementation.coordinate', ['environment-change']], ['experiment.coordinate', ['edit', 'launch', 'terminate']]]) {
    const task = { ...taskFor(type), scope: lead.scope, release: lead.release, delegationAuthority: { source: 'Parent grant', actions } };
    assert.deepEqual(resolve(task).task.delegationAuthority.actions, actions);
  }
});

test('delegation grant schema, actual agent capability and callable descendants constrain projection', () => {
  const lead = taskFor('implementation.coordinate');
  for (const delegationAuthority of [null, {}, { source: ' ', actions: ['read'] },
    { source: 'grant', actions: ['read', 'read'] }, { source: 'grant', actions: ['unknown'] },
    { source: 'grant', actions: ['read'], extra: true }]) {
    assert.throws(() => resolve({ ...lead, delegationAuthority }), /delegationAuthority|Delegated action/);
  }
  lead.delegationAuthority = { source: 'Existing grant', actions: ['read'] };
  for (const mutate of [h => { h.tools = ['read']; }, h => { h.agents = []; }, h => { h.agents = ['*']; }]) {
    const roles = fixtureRoles();
    mutate(roles.get('Implementation Lead'));
    assert.throws(() => resolve(lead, catalog, roles), /delegationAuthority/);
  }
  const roles = fixtureRoles();
  roles.get('Implementation Lead').agents = ['Critic'];
  lead.delegationAuthority.actions = ['edit'];
  assert.throws(() => resolve(lead, catalog, roles), /reachable/);
  roles.get('Implementation Lead').agents = ['Research Implementer'];
  roles.get('Research Implementer')['disable-model-invocation'] = true;
  assert.throws(() => resolve(lead, catalog, roles), /reachable/);
  assert.throws(() => resolve({ ...lead, depth: 2 }), /reachable/);
  assert.deepEqual(resolve({ ...taskFor(), delegationAuthority: { source: 'No downstream grant', actions: [] } }).task.delegationAuthority.actions, []);
});

test('leaves reject inherited grants and pure read-only writePaths', () => {
  for (const [type, spec] of Object.entries(catalog.taskTypes).filter(([, s]) => !s.allowedDelegatedActions)) {
    const task = taskFor(type);
    assert.throws(() => resolve({ ...task, delegationAuthority: { source: 'Parent grant', actions: ['read'] } }), /delegationAuthority/);
    if (spec.allowedActions.every(action => action === 'read')) {
      task.scope.writePaths = [path.join(ROOT, 'logs/observe.txt')];
      assert.throws(() => resolve(task), /Read-only leaf/);
    }
  }
  const observation = taskFor('run.observe');
  observation.scope.writePaths = [path.join(ROOT, 'logs/observe.txt')];
  assert.throws(() => resolve(observation), /Read-only leaf/);
});

test('observation command logs require explicit validate grant and scoped logPath without lifecycle authority', () => {
  const task = taskFor('run.observe');
  task.authority.actions.push('validate');
  task.scope.writePaths = [path.join(ROOT, 'logs/v4-routing-tests/observe')];
  assert.throws(() => resolve(task), /logPath/);
  task.inputs.logPath = path.join(task.scope.writePaths[0], 'output.txt');
  assert.equal(resolve(task).task.release, undefined);
  task.inputs.logPath = path.join(ROOT, 'output.txt');
  assert.throws(() => resolve(task), /Observation logPath/);
  for (const action of ['edit', 'launch', 'terminate']) {
    assert.throws(() => resolve({ ...task, authority: { ...task.authority, actions: ['read', 'validate', action] } }), /not allowed/);
  }
});

test('scientific coordinators reject launch and project scoped validation only along reachable paths', () => {
  for (const type of ['research.investigate', 'dispute.moderate']) {
    assert.throws(() => resolve({ ...taskFor(type), delegationAuthority: { source: 'Parent launch grant', actions: ['launch'] } }), /not allowed/);
  }
  const task = taskFor('dispute.moderate');
  task.delegationAuthority = { source: 'Existing validation grant', actions: ['validate'] };
  task.scope.writePaths = [path.join(ROOT, 'logs/v4-routing-tests')];
  assert.equal(resolve(task).task.release, undefined);
  const roles = fixtureRoles();
  roles.get('Debate Moderator').tools = ['read'];
  roles.get('Implementation Lead').agents = ['Debate Moderator'];
  assert.throws(() => resolve({ ...task, taskType: 'implementation.coordinate', inputs: taskFor('implementation.coordinate').inputs }, catalog, roles), /reachable/);
  roles.get('Implementation Lead').agents = ['Research Investigate'];
  roles.get('Research Investigate').agents = ['Reproducibility Engineer'];
  assert.equal(resolve({ ...task, taskType: 'implementation.coordinate', inputs: taskFor('implementation.coordinate').inputs }, catalog, roles).role, 'Implementation Lead');
  roles.get('Research Investigate').agents = ['Literature Scout'];
  assert.throws(() => resolve({ ...task, taskType: 'implementation.coordinate', inputs: taskFor('implementation.coordinate').inputs }, catalog, roles), /reachable/);
  const investigation = { ...task, taskType: 'research.investigate', inputs: taskFor('research.investigate').inputs };
  assert.equal(resolve(investigation).role, 'Research Investigate');
  assert.throws(() => resolve({ ...investigation, authority: { source: 'Parent grant', actions: ['read', 'validate'] } }), /not allowed/);
  assert.throws(() => resolve({ ...investigation, depth: 1 }), /reachable/);
  roles.get('Research Investigate').agents = ['Reproducibility Engineer'];
  assert.equal(resolve({ ...investigation, depth: 1 }, catalog, roles).role, 'Research Investigate');
});

test('economy and standard upgrades require reasons; critical never downgrades', () => {
  for (const type of Object.keys(defaults)) {
    const spec = catalog.taskTypes[type];
    for (const tier of spec.allowedTiers) {
      const task = { ...taskFor(type), tier };
      if (tier !== spec.defaultTier) {
        assert.throws(() => resolve(task), /overrideReason/);
        task.overrideReason = 'Specific complexity or unresolved acceptance failure';
      }
      assert.equal(resolve(task).requestedTier, tier);
    }
    for (const tier of ['economy', 'standard', 'critical'].filter(t => !spec.allowedTiers.includes(t))) {
      assert.throws(() => resolve({ ...taskFor(type), tier, overrideReason: 'Please override' }), /cannot be downgraded/);
    }
  }
});

const invalidTasks = [
  ['unknown type', task => { task.taskType = 'unknown.task'; }, /Unknown taskType/],
  ['unknown role', task => { task.role = 'Missing'; }, /task.role/],
  ['role mismatch', task => { task.role = 'Critic'; }, /task.role/],
  ['unknown caller', task => { task.caller = 'Native Agent'; }, /Unknown caller/],
  ['empty ID', task => { task.taskId = ' '; }, /taskId/],
  ['numeric ID', task => { task.taskId = 1; }, /taskId/],
  ['unknown top-level field', task => { task.typo = true; }, /unknown field/],
  ['null role', task => { task.role = null; }, /task.role/],
  ['null tier', task => { task.tier = null; }, /task.tier/],
  ['unknown tier', task => { task.tier = 'cheap'; }, /not allowed/],
  ['empty optional reason', task => { task.overrideReason = ' '; }, /overrideReason/],
  ['boolean reason', task => { task.overrideReason = false; }, /overrideReason/],
  ['negative depth', task => { task.depth = -1; }, /depth/],
  ['missing depth', task => { delete task.depth; }, /depth/],
  ['fractional depth', task => { task.depth = 1.1; }, /depth/],
  ['depth is caller edges', task => { task.depth = 3; }, /maxDelegationEdges/],
  ['zero quota', task => { task.remainingCalls = 0; }, /remainingCalls/],
  ['negative quota', task => { task.remainingCalls = -1; }, /remainingCalls/],
  ['missing quota', task => { delete task.remainingCalls; }, /remainingCalls/],
  ['fractional quota', task => { task.remainingCalls = 1.1; }, /remainingCalls/],
  ['string quota', task => { task.remainingCalls = '1'; }, /remainingCalls/],
  ['overallocated quota', task => { task.remainingCalls = 13; }, /remainingCalls/],
  ['unsafe quota', task => { task.remainingCalls = Number.MAX_SAFE_INTEGER + 1; }, /remainingCalls/],
  ['relative project', task => { task.project = '.'; }, /absolute path/],
  ['missing inputs', task => { delete task.inputs; }, /inputs/],
  ['array inputs', task => { task.inputs = []; }, /inputs/],
  ['missing revision', task => { delete task.inputs.revision; }, /inputs.revision/],
  ['empty revision', task => { task.inputs.revision = ' '; }, /inputs.revision/],
  ['structured revision', task => { task.inputs.revision = {}; }, /inputs.revision/],
  ['missing type-specific input', task => { delete task.inputs.targets; }, /inputs.targets/],
  ['structured extension input', task => { task.inputs.extra = {}; }, /inputs.extra/],
  ['null extension input', task => { task.inputs.extra = null; }, /inputs.extra/],
  ['missing authority', task => { delete task.authority; }, /authority/],
  ['missing authority source', task => { delete task.authority.source; }, /authority.source/],
  ['empty authority source', task => { task.authority.source = ''; }, /authority.source/],
  ['unknown authority field', task => { task.authority.approval = true; }, /unknown field/],
  ['undeclared action', task => { task.authority.actions = []; }, /actions/],
  ['action is string', task => { task.authority.actions = 'read'; }, /actions/],
  ['duplicate action', task => { task.authority.actions = ['read', 'read']; }, /duplicates/],
  ['unknown action', task => { task.authority.actions.push('execute'); }, /not allowed/],
  ['scope missing', task => { delete task.scope; }, /scope/],
  ['readPaths missing', task => { delete task.scope.readPaths; }, /readPaths/],
  ['readPaths empty', task => { task.scope.readPaths = []; }, /readPaths/],
  ['writePaths missing', task => { delete task.scope.writePaths; }, /writePaths/],
  ['paths as scalar', task => { task.scope.readPaths = ROOT; }, /readPaths/],
  ['relative read path', task => { task.scope.readPaths = ['src']; }, /absolute path/],
  ['relative write path', task => { task.scope.writePaths = ['logs']; }, /absolute path/],
  ['nonstring path', task => { task.scope.writePaths = [12]; }, /writePaths/],
  ['unknown scope field', task => { task.scope.sandbox = true; }, /unknown field/],
  ['missing acceptance', task => { delete task.acceptance; }, /acceptance/],
  ['empty acceptance', task => { task.acceptance = ' '; }, /acceptance/],
  ['array acceptance', task => { task.acceptance = []; }, /acceptance/],
  ['nonlocal harness', task => { task.harness = 'copilot'; }, /harness/],
  ['null harness', task => { task.harness = null; }, /harness/],
  ['old version', task => { task.catalogVersion = 3; }, /catalogVersion/],
  ['string version', task => { task.catalogVersion = '4'; }, /catalogVersion/],
  ['old hash', task => { task.catalogHash = `sha256:${'0'.repeat(64)}`; }, /catalogHash/],
  ['nonstring hash', task => { task.catalogHash = {}; }, /catalogHash/],
];
for (const [name, mutate, pattern] of invalidTasks) {
  test(`reject task: ${name}`, () => {
    const task = taskFor();
    mutate(task);
    assert.throws(() => resolve(task), pattern);
  });
}

test('null, scalar and array task packages are rejected', () => {
  for (const task of [null, false, 42, 'task', []]) assert.throws(() => resolve(task), /task must be an object/);
});

test('valid explicit role, version/hash and boundary depth do not consume quota', () => {
  const task = { ...taskFor(), role: 'Code Locator', depth: 2, remainingCalls: 1, catalogVersion: 4, catalogHash: catalogHash(catalog) };
  const result = resolve(task);
  assert.equal(result.delegatedDepth, 3);
  assert.equal(result.task.remainingCalls, 1);
});

test('caller allowlist, agent tool, callable target, self edge and leaf restrictions are enforced', () => {
  const task = taskFor();
  const roles = fixtureRoles();
  roles.get(task.caller).agents = ['Critic'];
  assert.throws(() => resolve(task, catalog, roles), /does not allow/);
  roles.get(task.caller).agents = ['*'];
  assert.throws(() => resolve(task, catalog, roles), /does not allow/);
  roles.get(task.caller).agents = ['Code Locator'];
  roles.get(task.caller).tools = ['read'];
  assert.throws(() => resolve(task, catalog, roles), /non-delegating/);
  assert.throws(() => resolve({ ...task, caller: 'Critic' }), /Leaf/);
  assert.throws(() => resolve({ ...task, caller: 'Code Locator' }), /Self-delegation/);
  roles.get(task.caller).tools = ['agent'];
  roles.get('Code Locator')['disable-model-invocation'] = true;
  assert.throws(() => resolve(task, catalog, roles), /not callable/);
  roles.delete('Code Locator');
  assert.throws(() => resolve(task, catalog, roles), /Unknown role/);
  assert.throws(() => resolveTask(task, { catalog, roles: {} }), /Map/);
});

test('every task requires each configured input and action explicitly', () => {
  for (const type of Object.keys(defaults)) {
    for (const key of catalog.taskTypes[type].requiredInputs) {
      const task = taskFor(type);
      delete task.inputs[key];
      assert.throws(() => resolve(task), /task.inputs/);
      task.inputs[key] = [];
      assert.throws(() => resolve(task), /task.inputs/);
    }
    for (const action of catalog.taskTypes[type].requiredActions) {
      const task = taskFor(type);
      task.authority.actions = task.authority.actions.filter(value => value !== action);
      assert.throws(() => resolve(task), /actions|Missing required action/);
    }
  }
});

test('task action boundaries reject every disallowed action even with an upgrade', () => {
  const actions = ['read', 'edit', 'validate', 'launch', 'terminate', 'environment-change', 'external-write'];
  for (const type of Object.keys(defaults)) {
    for (const action of actions.filter(value => !catalog.taskTypes[type].allowedActions.includes(value))) {
      const task = taskFor(type);
      task.authority.actions.push(action);
      task.tier = 'critical';
      task.overrideReason = 'Complexity never grants more authority';
      assert.throws(() => resolve(task), /not allowed/);
    }
  }
  const implementation = taskFor('implementation.change');
  implementation.authority.actions.push('environment-change');
  assert.equal(resolve(implementation).role, 'Research Implementer');
});

test('launch/retry/terminate have distinct explicit authorities and keep edit for run-owned records', () => {
  for (const type of ['experiment.launch', 'experiment.retry', 'experiment.terminate']) {
    const task = taskFor(type);
    const action = type === 'experiment.terminate' ? 'terminate' : 'launch';
    assert.ok(catalog.taskTypes[type].requiredActions.includes(action));
    assert.ok(catalog.taskTypes[type].requiredActions.includes('edit'));
    task.authority.actions = ['read', 'edit', action === 'launch' ? 'terminate' : 'launch'];
    assert.throws(() => resolve(task), /not allowed/);
  }
});

test('writing actions need writePaths and applicable complete release', () => {
  for (const type of ['edit.bounded', 'implementation.change', 'experiment.launch', 'experiment.retry', 'experiment.terminate']) {
    const noPaths = taskFor(type);
    noPaths.scope.writePaths = [];
    assert.throws(() => resolve(noPaths), /Writing actions/);
    const noRelease = taskFor(type);
    delete noRelease.release;
    assert.throws(() => resolve(noRelease), /release is required/);
    for (const release of ['', ' ', null, [], {}, true, { revision: noRelease.inputs.revision }]) {
      assert.throws(() => resolve({ ...noRelease, release }), /release/);
    }
    assert.equal(resolve({ ...noRelease, release: 'Current revision and task scope are ready; no unresolved blockers' }).role,
      catalog.taskTypes[type].role);
  }
  const task = taskFor('edit.bounded');
  task.release.revision = 'old-r0';
  assert.throws(() => resolve(task), /does not match/);
  task.release.revision = task.inputs.revision;
  task.release.blockers = ['Unresolved validity issue'];
  assert.throws(() => resolve(task), /unresolved blockers/);
  task.release.blockers = [];
  for (const key of Object.keys(task.release)) {
    const incomplete = structuredClone(task);
    delete incomplete.release[key];
    assert.throws(() => resolve(incomplete), /release/);
  }
});

test('validation logs are scoped without granting source edit or requiring a release', () => {
  const task = taskFor('validation.execute');
  assert.equal(resolve(task).task.release, undefined);
  const base = task.scope.writePaths[0];
  for (const logPath of [`${base}-sibling/out.txt`, path.join(base, '../outside.txt')]) {
    task.inputs.logPath = logPath;
    assert.throws(() => resolve(task), /logPath must be in/);
  }
  task.inputs.logPath = 'relative.log';
  assert.throws(() => resolve(task), /absolute path/);
  task.inputs.logPath = path.join(base, 'out.txt');
  task.inputs.cwd = '.';
  assert.throws(() => resolve(task), /absolute path/);
  task.inputs.cwd = ROOT;
  task.scope.writePaths = [];
  assert.throws(() => resolve(task), /logPath must be in/);
});

test('catalog schema rejects malformed fields, missing constraints and downgrades', () => {
  const mutations = [
    c => { c.version = 3; },
    c => { c.harness = 'copilot'; },
    c => { c.unknown = true; },
    c => { c.tiers.economy.model = ''; },
    c => { delete c.tiers.standard; },
    c => { c.tiers.unknown = { model: 'unsupported' }; },
    c => { c.limits.callsPerRound = 0; },
    c => { c.limits.callsPerRound = '12'; },
    c => { c.limits.maxDelegationEdges = 4; },
    c => { c.limits.maxDelegationEdges = 0; },
    c => { c.taskTypes = {}; },
    c => { c.taskTypes['code.locate'].role = ''; },
    c => { c.taskTypes['code.locate'].defaultTier = 'missing'; },
    c => { c.taskTypes['code.locate'].allowedTiers = ['critical']; },
    c => { c.taskTypes['review.critic'].allowedTiers.push('standard'); },
    c => { c.taskTypes['code.locate'].requiredActions = ['edit']; },
    c => { c.taskTypes['code.locate'].allowedActions = ['unknown']; },
    c => { c.taskTypes['research.investigate'].allowedDelegatedActions = ['unknown']; },
    c => { c.taskTypes['research.investigate'].allowedDelegatedActions = ['read', 'read']; },
    c => { c.taskTypes['research.investigate'].allowedDelegatedActions = 'read'; },
    c => { c.taskTypes['code.locate'].requiredInputs = ['targets']; },
    c => { c.taskTypes['code.locate'].requiredEvidence = ['evidence']; },
    c => { c.taskTypes['code.locate'].unexpected = true; },
  ];
  for (const mutate of mutations) {
    const modified = structuredClone(catalog);
    mutate(modified);
    assert.throws(() => validateCatalog(modified), Error);
  }
  assert.throws(() => validateCatalog(null), /catalog/);
  assert.throws(() => validateCatalog(catalog, new Map()), /Unknown catalog role/);
  const roles = fixtureRoles();
  roles.get('Critic')['disable-model-invocation'] = true;
  assert.throws(() => validateCatalog(catalog, roles), /not callable/);
});

test('catalog hash is key-order independent and detects changes including bindings', () => {
  const reordered = Object.fromEntries(Object.entries(catalog).reverse());
  reordered.taskTypes = Object.fromEntries(Object.entries(catalog.taskTypes).reverse().map(([type, spec]) =>
    [type, Object.fromEntries(Object.entries(spec).reverse())]));
  assert.match(catalogHash(catalog), /^sha256:[a-f0-9]{64}$/);
  assert.equal(catalogHash(catalog), catalogHash(reordered));
  const modified = structuredClone(catalog);
  modified.tiers.economy.model = 'Changed local binding';
  assert.notEqual(catalogHash(catalog), catalogHash(modified));
  const task = { ...taskFor(), catalogVersion: 4, catalogHash: catalogHash(catalog) };
  assert.throws(() => resolve(task, modified), /Stale catalogHash/);
});

test('actual file graph resolves existing critic delegation and rejects a leaf caller', () => {
  const roles = loadRoleGraph();
  const task = { ...taskFor('review.critic'), caller: 'Research Run' };
  assert.equal(resolveTask(task, { catalog, roles }).role, 'Critic');
  assert.throws(() => resolveTask({ ...task, caller: 'Literature Scout' }, { catalog, roles }), /Leaf/);
  assert.ok(!roles.has('Method Lead'), 'inactive roles must not be callable through the CLI');
});

test('actual file graph includes new worker delegation after v4 roles are deployed', () => {
  const roles = loadRoleGraph();
  const task = { ...taskFor(), caller: 'Implementation Lead', depth: 1 };
  assert.equal(resolveTask(task, { catalog, roles }).role, 'Code Locator');
  assert.equal(validateCatalog(catalog, roles), true);
});

test('independent role invariants reject catalog mutations granting worker lifecycle actions', () => {
  const walk = directory => fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : file.endsWith('.agent.md') ? [file] : [];
  });
  const records = walk(path.join(ROOT, 'agents')).map(file => {
    const text = fs.readFileSync(file, 'utf8');
    return { file, text, header: parseHeader(text) };
  });
  validateRoutingContracts(records, catalog);
  for (const [type, forbidden] of [
    ['source.extract', ['edit', 'launch']], ['code.locate', ['validate', 'launch']],
    ['run.observe', ['edit', 'launch', 'terminate']], ['validation.execute', ['edit', 'launch']],
    ['edit.bounded', ['launch', 'terminate', 'environment-change']],
  ]) {
    for (const action of forbidden) {
      const mutated = structuredClone(catalog);
      mutated.taskTypes[type].allowedActions.push(action);
      assert.throws(() => validateRoutingContracts(records, mutated), /Role action boundary/);
    }
  }
});

test('CLI stdin success emits only JSON and leaves actualModel unknown', () => {
  const task = taskFor('review.critic');
  const result = cli(['-'], JSON.stringify(task));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  const output = JSON.parse(result.stdout);
  assert.equal(output.role, 'Critic');
  assert.equal(output.actualModel, null);
  assert.equal(output.task.remainingCalls, task.remainingCalls);
});

test('CLI taskfile success uses the same contract', () => {
  const directory = path.join(ROOT, 'logs/v4-routing-tests');
  fs.mkdirSync(directory, { recursive: true });
  const ownDirectory = fs.mkdtempSync(path.join(directory, 'cli-'));
  const file = path.join(ownDirectory, 'task.json');
  fs.writeFileSync(file, JSON.stringify(taskFor('review.critic')));
  const result = cli([file]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.equal(JSON.parse(result.stdout).role, 'Critic');
});

test('CLI failure is nonzero, stderr only; invalid JSON, authority, harness, caller and usage', () => {
  const task = taskFor('review.critic');
  const cases = [
    { args: ['-'], input: '{', pattern: /JSON|property|Unexpected/i },
    { args: ['-'], input: JSON.stringify({ ...task, remainingCalls: 0 }), pattern: /remainingCalls/ },
    { args: ['-'], input: JSON.stringify({ ...task, authority: { source: 'fixture', actions: ['read', 'launch'] } }), pattern: /not allowed/ },
    { args: ['-'], input: JSON.stringify({ ...task, harness: 'copilot' }), pattern: /harness/ },
    { args: ['-'], input: JSON.stringify({ ...task, caller: 'Native Agent' }), pattern: /Unknown caller/ },
    { args: [], pattern: /Usage:/ },
    { args: ['--fixture-roles'], pattern: /Usage:/ },
  ];
  for (const { args, input, pattern } of cases) {
    const result = cli(args, input);
    assert.equal(result.status, 1, result.stderr);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^FAIL: /);
    assert.match(result.stderr, pattern);
  }
});

test('actual CLI stdin resolves a new worker through deployed frontmatter', () => {
  const task = { ...taskFor(), caller: 'Implementation Lead', depth: 1 };
  const result = spawnSync(process.execPath, [CLI, '-'], { cwd: ROOT, input: JSON.stringify(task), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.equal(JSON.parse(result.stdout).role, 'Code Locator');
});

test('import reads no stdin/config/role files, writes nothing and does not run validator', () => {
  const code = `
    const fs = require('node:fs');
    const original = fs.readFileSync;
    fs.readFileSync = function (file, ...args) {
      if (typeof file !== 'string' || !file.endsWith('.cjs')) throw new Error('Import read data: ' + file);
      return original.call(this, file, ...args);
    };
    fs.readdirSync = () => { throw new Error('Import scanned directory'); };
    fs.writeFileSync = () => { throw new Error('Import wrote a file'); };
    require(${JSON.stringify(CLI)});
  `;
  const result = spawnSync(process.execPath, ['-e', code], { cwd: ROOT, input: 'do not read stdin', encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, '');
});
