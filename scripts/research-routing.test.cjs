'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { resolveTask, validateCatalog, catalogHash, loadCatalog, loadRoleGraph } = require('./resolve-research-task.cjs');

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
  'paper.read': ['Paper Reader', 'standard'],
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
    ['Research Investigate', ['Debate Moderator', 'Literature Scout', 'Paper Reader']],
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
    inputs.logPath = path.join(ROOT, 'logs/v5-routing-tests/validation.txt');
  }
  const task = {
    taskId: 'effort.task-1', taskType: type, caller: 'Fixture Root', project: ROOT, inputs,
    authority: { source: 'Fixture task authorization', actions: [...spec.requiredActions] },
    scope: { readPaths: [ROOT], writePaths: spec.requiredActions.some(action => action !== 'read') ? [path.join(ROOT, 'logs/v5-routing-tests')] : [] },
    acceptance: 'Return evidence and all unresolved gaps',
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

test('v5 catalog removes artificial limits and includes Paper Reader', () => {
  assert.equal(validateCatalog(catalog, fixtureRoles()), true);
  assert.equal(catalog.version, 5);
  assert.equal(catalog.harness, 'local');
  assert.equal(Object.hasOwn(catalog, 'limits'), false);
  assert.equal(Object.hasOwn(catalog, 'callerActionLimits'), false);
  assert.deepEqual(catalog.taskTypes['paper.read'], {
    role: 'Paper Reader', defaultTier: 'standard', allowedTiers: ['standard', 'critical'],
    requiredActions: ['read'], allowedActions: ['read', 'edit'],
    requiredInputs: ['revision', 'papers', 'question'],
    requiredEvidence: ['taskId', 'inputRevision', 'status', 'evidence', 'gaps', 'requestedModel', 'actualModel', 'synthesis', 'sources', 'readingCoverage', 'claims', 'limitations', 'uncertainties'],
  });
});

test('every configured task resolves without quota or depth fields', () => {
  for (const [type, [role, tier]] of Object.entries(defaults)) {
    const task = taskFor(type);
    const before = structuredClone(task);
    const result = resolve(task);
    assert.equal(result.role, role);
    assert.equal(result.requestedTier, tier);
    assert.equal(result.requestedModel, catalog.tiers[tier].model);
    assert.equal(result.task.role, role);
    assert.equal(result.task.tier, tier);
    assert.equal(result.task.catalogVersion, 5);
    assert.equal(result.task.catalogHash, catalogHash(catalog));
    assert.equal(result.actualModel, null);
    assert.deepEqual(task, before);
    assert.equal(Object.hasOwn(result, 'delegatedDepth'), false);
  }
});

test('Paper Reader is callable from research coordinators', () => {
  const roles = loadRoleGraph();
  const task = taskFor('paper.read');
  task.caller = 'Research Investigate';
  assert.equal(resolveTask(task, { catalog, roles }).role, 'Paper Reader');
  assert.ok(roles.get('Research Investigate').agents.includes('Paper Reader'));
  assert.ok(roles.get('Research Context').agents.includes('Paper Reader'));
});

test('real action, scope, release and caller boundaries remain enforced', () => {
  const noAuthority = taskFor('paper.read');
  noAuthority.authority.actions = [];
  assert.throws(() => resolve(noAuthority), /actions must be a nonempty array/);
  const invalidAction = taskFor('paper.read');
  invalidAction.authority.actions.push('launch');
  assert.throws(() => resolve(invalidAction), /not allowed/);
  const writeTask = taskFor('implementation.change');
  delete writeTask.release;
  assert.throws(() => resolve(writeTask), /release is required/);
  const noPaths = taskFor('implementation.change');
  noPaths.scope.writePaths = [];
  assert.throws(() => resolve(noPaths), /Writing actions/);
  const roles = fixtureRoles();
  roles.get('Fixture Root').agents = ['Critic'];
  assert.throws(() => resolve(taskFor('paper.read'), catalog, roles), /does not allow/);
});

test('delegation grants retain downstream action checks without caller ledgers', () => {
  const lead = taskFor('implementation.coordinate');
  lead.delegationAuthority = { source: 'Existing parent grant', actions: ['validate'] };
  assert.equal(resolve(lead).task.delegationAuthority.actions[0], 'validate');
  const invalid = taskFor('implementation.coordinate');
  invalid.delegationAuthority = { source: 'Existing parent grant', actions: ['launch'] };
  assert.throws(() => resolve(invalid), /not allowed/);
});

test('CLI accepts a v5 package without quota or depth fields', () => {
  const task = taskFor('paper.read');
  task.caller = 'Research Investigate';
  const result = spawnSync(process.execPath, [CLI, '-'], { cwd: ROOT, input: JSON.stringify(task), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  const output = JSON.parse(result.stdout);
  assert.equal(output.role, 'Paper Reader');
  assert.equal(output.actualModel, null);
  assert.equal(output.task.catalogVersion, 5);
});

test('CLI rejects obsolete artificial quota and depth fields', () => {
  for (const field of ['remainingCalls', 'depth']) {
    const task = taskFor('paper.read');
    task.caller = 'Research Investigate';
    task[field] = 1;
    const result = spawnSync(process.execPath, [CLI, '-'], { cwd: ROOT, input: JSON.stringify(task), encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /unknown field/);
  }
});

test('actual role graph contains Paper Reader and no inactive Method Lead', () => {
  const roles = loadRoleGraph();
  assert.ok(roles.has('Paper Reader'));
  assert.ok(!roles.has('Method Lead'));
  assert.equal(validateCatalog(catalog, roles), true);
});

test('scientific report writes are optional and retain scope/release checks', () => {
  for (const type of ['literature.map', 'paper.read', 'reproduction.assess', 'experiment.design', 'evidence.audit']) {
    const task = taskFor(type);
    task.caller = 'Research Investigate';
    const resolveReport = () => resolve(task, catalog, loadRoleGraph());
    assert.ok(!resolveReport().task.authority.actions.includes('edit'));
    task.authority.actions.push('edit');
    assert.throws(resolveReport, /Writing actions require scope.writePaths/);
    task.scope.writePaths = [path.join(ROOT, 'logs/v5-routing-tests/reports')];
    assert.throws(resolveReport, /release is required/);
    task.release = {
      revision: task.inputs.revision, conditions: 'Write assigned report only',
      scope: 'Exclusive report artifact, no source/shared-body edits',
      feasibility: 'Parent assigned report path', acceptance: 'Located evidence', blockers: [],
    };
    const result = resolve(task, catalog, loadRoleGraph());
    assert.ok(result.task.authority.actions.includes('edit'));
  }
});

test('Investigate can relay report authority without gaining direct source edits', () => {
  const task = taskFor('research.investigate');
  task.caller = 'Research Run';
  task.delegationAuthority = { source: 'Parent assigned report artifacts', actions: ['edit'] };
  task.scope.writePaths = [path.join(ROOT, 'logs/v5-routing-tests/reports')];
  task.release = 'Current input revision checked; only assigned independent reports';
  assert.deepEqual(resolve(task, catalog, loadRoleGraph()).task.delegationAuthority.actions, ['edit']);
  task.authority.actions.push('edit');
  assert.throws(() => resolve(task, catalog, loadRoleGraph()), /not allowed/);
});
