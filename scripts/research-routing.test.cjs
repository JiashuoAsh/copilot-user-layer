'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { resolveTask, validateCatalog, catalogHash, loadCatalog, loadRoleGraph } = require('./resolve-research-task.cjs');

const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(__dirname, 'resolve-research-task.cjs');
const OUTPUT = path.join(ROOT, 'logs/v6-routing-tests');
const catalog = loadCatalog();
const defaults = {
  'source.extract': ['Source Extractor', 'economy'],
  'code.locate': ['Code Locator', 'economy'],
  'run.observe': ['Run Observer', 'economy'],
  'validation.execute': ['Validation Runner', 'economy'],
  'evidence.coordinate': ['Evidence Lead', 'standard'],
  'domain.coordinate': ['Domain Evidence Lead', 'standard'],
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
  'question.propose': ['Research Questioner', 'critical'],
  'method.propose': ['Method Designer', 'critical'],
  'result.analyze': ['Result Analyst', 'standard'],
  'figure.produce': ['Figure Producer', 'standard'],
  'manuscript.draft': ['Manuscript Drafter', 'standard'],
};

function fixtureRoles() {
  const leaves = [...new Set(Object.values(defaults).map(([role]) => role))];
  const runChildren = leaves.filter(role => role !== 'Domain Evidence Lead');
  const roles = new Map([
    ['Research Run', { agents: runChildren, tools: ['read', 'agent'], 'disable-model-invocation': true }],
    ...leaves.map(role => [role, { agents: [], tools: ['read'], 'disable-model-invocation': false }]),
  ]);
  for (const [role, agents] of [
    ['Research Context', ['Literature Scout', 'Paper Reader', 'Source Extractor', 'Evidence Auditor', 'Critic', 'Domain Evidence Lead']],
    ['Research Investigate', ['Literature Scout', 'Paper Reader', 'Source Extractor', 'Evidence Auditor', 'Experiment Designer', 'Critic', 'Reproducibility Engineer', 'Code Locator']],
    ['Research Explore', ['Literature Scout', 'Paper Reader', 'Source Extractor', 'Evidence Auditor', 'Research Questioner', 'Method Designer', 'Experiment Designer', 'Critic', 'Reproducibility Engineer']],
    ['Research Auto', runChildren],
    ['Implementation Lead', ['Research Implementer', 'Validation Runner', 'Code Locator', 'Critic', 'Reproducibility Engineer']],
    ['Experiment Lead', ['Experiment Runner', 'Run Observer']],
    ['Evidence Lead', ['Literature Scout', 'Paper Reader', 'Source Extractor', 'Evidence Auditor', 'Critic', 'Code Locator']],
    ['Domain Evidence Lead', ['Literature Scout', 'Paper Reader', 'Source Extractor', 'Evidence Auditor']],
  ]) roles.set(role, { agents, tools: ['read', 'agent'], 'disable-model-invocation': role.startsWith('Research ') });
  return roles;
}

function taskFor(type = 'code.locate', caller = type === 'domain.coordinate' ? 'Research Context' : 'Research Run') {
  const spec = catalog.taskTypes[type];
  const inputs = Object.fromEntries(spec.requiredInputs.map(input => [input, `${input}-fixture`]));
  inputs.revision = 'code-r1/method-r1/protocol-r1';
  if (spec.requiredInputs.includes('cwd')) inputs.cwd = ROOT;
  if (spec.requiredInputs.includes('outputDir')) inputs.outputDir = path.join(OUTPUT, type);
  if (type === 'validation.execute') inputs.logPath = path.join(OUTPUT, 'validation.txt');
  const task = {
    taskId: 'effort.task-1', taskType: type, caller, project: ROOT, inputs,
    authority: { source: 'Fixture task authorization', actions: [...spec.requiredActions] },
    scope: { readPaths: [ROOT], writePaths: spec.requiredActions.some(action => action !== 'read') ? [inputs.outputDir ?? OUTPUT] : [] },
    acceptance: 'Return evidence and all unresolved gaps',
  };
  if (spec.requiredActions.some(action => ['edit', 'launch', 'terminate', 'environment-change'].includes(action))) {
    task.release = {
      revision: inputs.revision, conditions: 'Conditions checked for this revision',
      scope: 'Task-owned paths only', feasibility: 'Existing environment is ready',
      acceptance: task.acceptance, blockers: [],
    };
    if (type === 'experiment.retry') task.release.retry = { previousRun: inputs.previousRun, runId: inputs.runId };
  }
  return task;
}

function resolve(task, customCatalog = catalog, roles = fixtureRoles()) {
  return resolveTask(task, { catalog: customCatalog, roles });
}

test('V6 catalog retains the model tiers, removes retired types and has no artificial limits', () => {
  assert.equal(validateCatalog(catalog, fixtureRoles()), true);
  assert.equal(catalog.version, 6);
  assert.equal(catalog.harness, 'local');
  assert.equal(Object.hasOwn(catalog, 'limits'), false);
  assert.equal(Object.hasOwn(catalog, 'callerActionLimits'), false);
  assert.deepEqual(Object.keys(catalog.taskTypes).sort(), Object.keys(defaults).sort());
  assert.deepEqual(Object.values(catalog.tiers).map(tier => tier.model), [
    'DeepSeek V4 Flash (customendpoint)', 'gpt-6.2-sol [ddt-gpt-pro] (customendpoint)', 'gpt-6.2-astra [ddt-gpt-pro] (customendpoint)',
  ]);
  assert.deepEqual(catalog.taskTypes['paper.read'], {
    role: 'Paper Reader', defaultTier: 'standard', allowedTiers: ['standard', 'critical'],
    requiredActions: ['read'], allowedActions: ['read'],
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
    assert.equal(result.task.catalogVersion, 6);
    assert.equal(result.task.catalogHash, catalogHash(catalog));
    assert.equal(result.actualModel, null);
    assert.deepEqual(task, before);
    assert.equal(Object.hasOwn(result, 'delegatedDepth'), false);
  }
});

test('installed V6 role graph supports Context and Investigate direct reads and Run/Auto evidence coordination', () => {
  const roles = loadRoleGraph();
  for (const caller of ['Research Context', 'Research Investigate']) {
    assert.equal(resolve(taskFor('paper.read', caller), catalog, roles).role, 'Paper Reader');
  }
  for (const caller of ['Research Run', 'Research Auto']) {
    assert.equal(resolve(taskFor('evidence.coordinate', caller), catalog, roles).role, 'Evidence Lead');
  }
  assert.equal(resolve(taskFor('evidence.audit', 'Evidence Lead'), catalog, roles).role, 'Evidence Auditor');
  assert.throws(() => resolve(taskFor('evidence.coordinate', 'Research Context'), catalog, roles), /does not allow/);
  assert.throws(() => resolve(taskFor('result.analyze', 'Evidence Lead'), catalog, roles), /does not allow/);
});

test('Context can review a scope and delegate a bounded public-background investigation', () => {
  const roles = loadRoleGraph();
  assert.equal(resolve(taskFor('review.critic', 'Research Context'), catalog, roles).role, 'Critic');
  const task = taskFor('domain.coordinate');
  task.delegationAuthority = { source: 'Assigned public-background workstream', actions: ['read'] };
  const lead = resolve(task, catalog, roles);
  assert.equal(lead.role, 'Domain Evidence Lead');
  assert.deepEqual(lead.task.delegationAuthority.actions, ['read']);
  assert.ok(lead.requiredEvidence.includes('synthesis'));
  const missingBoundary = structuredClone(task);
  delete missingBoundary.inputs.boundary;
  assert.throws(() => resolve(missingBoundary, catalog, roles), /inputs.boundary/);
  for (const type of ['literature.map', 'paper.read', 'source.extract', 'evidence.audit']) {
    const child = resolve(taskFor(type, lead.role), catalog, roles);
    assert.deepEqual(child.task.authority.actions, ['read']);
    assert.deepEqual(child.task.scope.writePaths, []);
    assert.deepEqual(roles.get(child.role).agents, []);
  }
  for (const action of ['edit', 'validate', 'launch', 'external-write']) {
    const direct = structuredClone(task);
    direct.authority.actions.push(action);
    assert.throws(() => resolve(direct, catalog, roles), /Action .* is not allowed/);
    const excessive = structuredClone(task);
    excessive.delegationAuthority.actions.push(action);
    assert.throws(() => resolve(excessive, catalog, roles), /Delegated action .* is not allowed/);
  }
});

test('dispatch contracts distinguish open exploration, existing evidence and authorized follow-through', () => {
  const roles = loadRoleGraph();
  // The caller has already selected the task type; these are not natural-language routing tests.
  const observation = 'Table 2 shows A scoring two points above B';
  for (const [caller, type, input, role] of [
    ['Research Explore', 'question.propose', 'observations', 'Research Questioner'],
    ['Research Explore', 'method.propose', 'question', 'Method Designer'],
    ['Research Explore', 'experiment.design', 'question', 'Experiment Designer'],
    ['Research Investigate', 'evidence.audit', 'claim', 'Evidence Auditor'],
    ['Research Run', 'evidence.audit', 'claim', 'Evidence Auditor'],
  ]) {
    const task = taskFor(type, caller);
    task.inputs[input] = observation;
    const result = resolve(task, catalog, roles);
    assert.equal(result.role, role);
    assert.deepEqual(result.task.authority.actions, ['read']);
  }
  const design = taskFor('experiment.design', 'Research Explore');
  assert.ok(!Object.hasOwn(design.inputs, 'candidates'));
  assert.equal(resolve(design, catalog, roles).role, 'Experiment Designer');
  assert.throws(() => resolve(taskFor('method.propose', 'Research Investigate'), catalog, roles), /does not allow/);
  const analysis = taskFor('result.analyze', 'Research Run');
  assert.throws(() => resolve({ ...analysis, caller: 'Research Investigate' }, catalog, roles), /does not allow/);
  assert.equal(resolve(analysis, catalog, roles).role, 'Result Analyst');
});

test('the installed role graph supports distinct read-only three-seat panels without delegation from seats', () => {
  const roles = loadRoleGraph();
  const exploration = ['question.propose', 'experiment.design', 'evidence.audit'];
  for (const [caller, types] of [
    ['Research Explore', exploration],
    ['Research Explore', ['question.propose', 'experiment.design', 'review.critic']],
    ['Research Run', ['method.propose', 'experiment.design', 'reproduction.assess']],
    ['Research Run', ['review.critic', 'reproduction.assess', 'evidence.audit']],
    ['Research Run', ['code.locate', 'reproduction.assess', 'evidence.audit']],
    ['Research Auto', ['method.propose', 'experiment.design', 'evidence.audit']],
    ['Research Auto', ['experiment.design', 'evidence.audit', 'reproduction.assess']],
    ['Research Investigate', ['evidence.audit', 'review.critic', 'experiment.design']],
    ['Research Investigate', ['evidence.audit', 'review.critic', 'reproduction.assess']],
    ['Research Context', ['literature.map', 'review.critic', 'paper.read']],
    ['Research Context', ['literature.map', 'review.critic', 'evidence.audit']],
    ['Research Context', ['literature.map', 'review.critic', 'source.extract']],
    ['Evidence Lead', ['paper.read', 'evidence.audit', 'review.critic']],
  ]) {
    const seats = types.map(type => resolve(taskFor(type, caller), catalog, roles));
    assert.equal(new Set(seats.map(seat => seat.role)).size, 3);
    for (const { role, task } of seats) {
      assert.deepEqual(task.authority.actions, ['read']);
      assert.deepEqual(task.scope.writePaths, []);
      assert.deepEqual(roles.get(role).agents, []);
    }
  }
  assert.equal(resolve(taskFor('source.extract', 'Research Context'), catalog, roles).role, 'Source Extractor');
  assert.throws(() => resolve(taskFor('experiment.design', 'Evidence Lead'), catalog, roles), /does not allow/);
  assert.throws(() => resolve(taskFor('evidence.audit', 'Research Questioner'), catalog, roles), /non-delegating caller/);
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
  roles.get('Research Run').agents = ['Critic'];
  assert.throws(() => resolve(taskFor('paper.read'), catalog, roles), /does not allow/);
});

test('delegation grants retain downstream action checks without caller ledgers', () => {
  for (const [type, actions, denied] of [
    ['evidence.coordinate', ['read'], 'edit'],
    ['implementation.coordinate', ['read', 'edit', 'validate'], 'launch'],
    ['experiment.coordinate', ['read', 'edit', 'launch', 'terminate'], 'validate'],
  ]) {
    const lead = taskFor(type);
    lead.delegationAuthority = { source: 'Existing parent grant', actions };
    if (actions.includes('edit')) {
      lead.scope.writePaths = [OUTPUT];
      lead.release = 'Child writes authorized for the current revision only';
    }
    assert.deepEqual(resolve(lead).task.delegationAuthority.actions, actions);
    const tooBroad = structuredClone(lead);
    tooBroad.delegationAuthority.actions.push(denied);
    assert.throws(() => resolve(tooBroad), /Delegated action .* is not allowed/);
    lead.authority.actions.push('edit');
    assert.throws(() => resolve(lead), /Action edit is not allowed/);
  }
  const lead = taskFor('implementation.coordinate');
  lead.delegationAuthority = { source: 'Existing parent grant', actions: ['validate'] };
  const roles = fixtureRoles();
  roles.get('Implementation Lead').agents = ['Code Locator', 'Result Analyst'];
  assert.throws(() => resolve(lead, catalog, roles), /validate is not reachable within callable children/);
});

test('CLI accepts a V6 package without quota or depth fields', () => {
  const task = taskFor('paper.read');
  task.caller = 'Research Investigate';
  const result = spawnSync(process.execPath, [CLI, '-'], { cwd: ROOT, input: JSON.stringify(task), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  const output = JSON.parse(result.stdout);
  assert.equal(output.role, 'Paper Reader');
  assert.equal(output.actualModel, null);
  assert.equal(output.task.catalogVersion, 6);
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

test('installed role graph has five non-delegable entries and no retired role', () => {
  const roles = loadRoleGraph();
  for (const entry of ['Research Run', 'Research Auto', 'Research Investigate', 'Research Explore', 'Research Context']) {
    assert.equal(roles.get(entry)?.['user-invocable'], true);
    assert.equal(roles.get(entry)?.['disable-model-invocation'], true);
    assert.ok([...roles.values()].every(role => !role.agents.includes(entry)), `${entry} must not be an allowed target`);
  }
  for (const role of ['Method Lead', 'Bounded Editor', 'Debate Moderator']) assert.ok(!roles.has(role));
  assert.equal(validateCatalog(catalog, roles), true);
});

test('read-only research and observing accept no report writes or check execution', () => {
  for (const type of ['literature.map', 'paper.read', 'reproduction.assess', 'experiment.design', 'evidence.audit',
    'question.propose', 'method.propose', 'source.extract', 'code.locate', 'review.critic', 'run.observe', 'evidence.coordinate', 'domain.coordinate']) {
    const task = taskFor(type);
    if (type === 'run.observe') task.inputs.processQuery = 'Inspect the specified process identity without writes';
    assert.deepEqual(resolve(task).task.authority.actions, ['read'], type);
    task.scope.writePaths = [OUTPUT];
    assert.throws(() => resolve(task), /Read-only task cannot declare scope.writePaths/, type);
    for (const action of ['edit', 'validate', 'launch']) {
      task.authority.actions = ['read', action];
      assert.throws(() => resolve(task), new RegExp(`Action ${action} is not allowed`), type);
    }
  }
});

test('V6 preflight rejects forbidden edges even with a bad frontmatter allowlist', () => {
  const cases = [
    ['Research Context', 'evidence.coordinate'], ['Research Explore', 'code.locate'],
    ['Research Investigate', 'question.propose'], ['Evidence Lead', 'result.analyze'],
    ['Experiment Lead', 'evidence.audit'], ['Paper Reader', 'source.extract'],
    ['Research Run', 'domain.coordinate'], ['Research Auto', 'domain.coordinate'],
    ['Research Investigate', 'domain.coordinate'], ['Research Explore', 'domain.coordinate'],
    ['Domain Evidence Lead', 'review.critic'], ['Domain Evidence Lead', 'code.locate'],
    ['Domain Evidence Lead', 'reproduction.assess'], ['Domain Evidence Lead', 'experiment.launch'],
    ['Domain Evidence Lead', 'implementation.change'], ['Domain Evidence Lead', 'validation.execute'],
    ['Research Context', 'implementation.coordinate'], ['Research Context', 'experiment.coordinate'],
  ];
  const coordinates = ['evidence.coordinate', 'implementation.coordinate', 'experiment.coordinate', 'domain.coordinate'];
  for (const type of coordinates) {
    for (const other of coordinates.filter(candidate => candidate !== type)) cases.push([defaults[type][0], other]);
  }
  for (const [caller, type] of cases) {
    const roles = fixtureRoles();
    roles.set(caller, { agents: [defaults[type][0]], tools: ['read', 'agent'] });
    assert.throws(() => resolve(taskFor(type, caller), catalog, roles), /V6 does not allow/, `${caller} -> ${type}`);
  }
  for (const type of ['research.investigate', 'dispute.moderate', 'edit.bounded']) {
    assert.throws(() => resolve({ ...taskFor(), taskType: type }), /Unknown taskType/);
  }
});

test('Context cannot grant report or execution authority, directly or via a Lead', () => {
  const roles = fixtureRoles();
  const task = taskFor('paper.read', 'Research Context');
  assert.equal(resolve(task, catalog, roles).task.caller, 'Research Context');
  task.scope.writePaths = [OUTPUT];
  for (const action of ['edit', 'validate']) {
    task.authority.actions = ['read', action];
    assert.throws(() => resolve(task, catalog, roles), /Action .* is not allowed/);
  }
  const delegated = taskFor('evidence.coordinate', 'Research Context');
  delegated.delegationAuthority = { source: 'Not part of the Context task', actions: ['read', 'validate'] };
  assert.throws(() => resolve(delegated, catalog, roles), /does not allow/);
  delegated.caller = 'Research Run';
  assert.throws(() => resolve(delegated, catalog, roles), /Delegated action validate is not allowed/);
  delegated.delegationAuthority.actions = ['read'];
  assert.deepEqual(resolve(delegated, catalog, roles).task.delegationAuthority.actions, ['read']);
});

test('technical edits, validation, and experiment lifecycle checks stay separate', () => {
  for (const [type, forbidden] of [
    ['implementation.change', 'validate'], ['implementation.change', 'environment-change'],
    ['experiment.launch', 'validate'], ['experiment.retry', 'validate'], ['experiment.terminate', 'launch'],
  ]) {
    const task = taskFor(type);
    assert.ok(resolve(task));
    task.authority.actions.push(forbidden);
    assert.throws(() => resolve(task), /Action .* is not allowed/);
  }
  const validation = taskFor('validation.execute', 'Implementation Lead');
  assert.ok(resolve(validation));
  validation.inputs.logPath = path.join(OUTPUT, '..', 'validation.txt');
  assert.throws(() => resolve(validation), /Validation logPath must be in scope.writePaths/);
  assert.throws(() => resolve(taskFor('validation.execute', 'Experiment Lead')), /does not allow/);
});

test('only draw an editable SVG: route without analysis or drafting; bound optional rendering', () => {
  const task = taskFor('figure.produce');
  task.inputs.figureInput = 'Adopted method r1; no empirical results';
  task.inputs.format = 'editable SVG';
  task.scope.writePaths = [path.join(task.inputs.outputDir, 'figure.svg')];
  assert.equal(resolve(task).role, 'Figure Producer');
  assert.deepEqual(resolve(task).task.authority.actions, ['read', 'edit']);
  assert.ok(resolve(task).requiredEvidence.includes('editableSource'));
  for (const role of ['Result Analyst', 'Manuscript Drafter']) {
    assert.throws(() => resolve({ ...task, role }), /task.role must be Figure Producer/);
  }
  for (const extra of [ROOT, path.join(ROOT, 'manuscript.md'), path.join(task.inputs.outputDir, '..', 'metrics.csv')]) {
    const wrongScope = structuredClone(task);
    wrongScope.scope.writePaths.push(extra);
    assert.throws(() => resolve(wrongScope), /must stay within inputs.outputDir/);
  }
  task.authority.actions.push('validate');
  assert.throws(() => resolve(task), /renderCommand for local rendering/);
  Object.assign(task.inputs, { renderCommand: 'Approved local SVG render', cwd: ROOT, environment: 'local' });
  assert.deepEqual(resolve(task).task.authority.actions, ['read', 'edit', 'validate']);
  task.authority.actions.push('external-write');
  assert.throws(() => resolve(task), /external-write is not allowed/);
});

test('retry requires a fresh release declaration bound to both distinct attempts', () => {
  const retry = taskFor('experiment.retry');
  assert.ok(resolve(retry));
  const launchRelease = taskFor('experiment.launch').release;
  assert.throws(() => resolve({ ...retry, release: launchRelease }), /release.retry binding/);
  assert.throws(() => resolve({ ...retry, release: 'Previous launch release' }), /release bound to both attempts/);
  assert.throws(() => resolve({ ...retry, inputs: { ...retry.inputs, previousRun: 'unapproved' } }), /bind the previousRun and new runId/);
  assert.throws(() => resolve({ ...retry, inputs: { ...retry.inputs, runId: 'unapproved' } }), /bind the previousRun and new runId/);
  retry.inputs.runId = retry.inputs.previousRun;
  retry.release.retry.runId = retry.inputs.runId;
  assert.throws(() => resolve(retry), /must use a new runId/);
});

test('analysis and draft writes stay inside their declared exclusive artifacts', () => {
  const analysis = taskFor('result.analyze');
  assert.equal(resolve(analysis).role, 'Result Analyst');
  delete analysis.inputs.analysisCommand;
  assert.throws(() => resolve(analysis), /inputs.analysisCommand/);
  analysis.inputs.analysisCommand = 'Approved bounded calculation';
  analysis.scope.writePaths.push(path.join(ROOT, 'raw-runs'));
  assert.throws(() => resolve(analysis), /must stay within inputs.outputDir/);
  const draft = taskFor('manuscript.draft');
  assert.equal(resolve(draft).role, 'Manuscript Drafter');
  draft.authority.actions.push('edit');
  draft.release = 'Current baseline checked; exclusive draft only';
  draft.inputs.manuscriptBase = path.join(ROOT, 'manuscript.md');
  draft.inputs.draftPath = path.join(OUTPUT, 'draft.md');
  draft.scope.writePaths = [draft.inputs.draftPath];
  assert.ok(resolve(draft));
  draft.scope.writePaths.push(draft.inputs.manuscriptBase);
  assert.throws(() => resolve(draft), /must name only inputs.draftPath/);
  draft.scope.writePaths = [draft.inputs.manuscriptBase];
  draft.inputs.draftPath = draft.inputs.manuscriptBase;
  assert.throws(() => resolve(draft), /must not overwrite inputs.manuscriptBase/);
  draft.inputs.manuscriptBase = './paper/../manuscript.md';
  assert.throws(() => resolve(draft), /must not overwrite inputs.manuscriptBase/);
});

test('stale catalog and release revisions do not pass preflight', () => {
  const task = taskFor('implementation.change');
  assert.throws(() => resolve({ ...task, catalogVersion: 5 }), /Stale or invalid catalogVersion/);
  assert.throws(() => resolve({ ...task, catalogHash: 'sha256:stale' }), /Stale catalogHash/);
  task.release.revision = 'old revision';
  assert.throws(() => resolve(task), /release.revision does not match/);
});
