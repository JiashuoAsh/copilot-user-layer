'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { parseHeader, isAllowedResearchEdge, directActionsFor, delegatedActionsFor } = require('./validate-research-framework.cjs');

const ROOT = path.resolve(__dirname, '..');
const TIERS = ['economy', 'standard', 'critical'];
const ACTIONS = ['read', 'edit', 'validate', 'launch', 'terminate', 'environment-change', 'external-write'];
const WRITE_ACTIONS = ['edit', 'launch', 'terminate', 'environment-change', 'external-write'];
const RELEASE_ACTIONS = ['edit', 'launch', 'terminate', 'environment-change'];
const COMMON_EVIDENCE = ['taskId', 'inputRevision', 'status', 'evidence', 'gaps', 'requestedModel', 'actualModel'];

function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

function record(value, label) {
  requireThat(value !== null && typeof value === 'object' && !Array.isArray(value) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value)), `${label} must be an object`);
}

function text(value, label) {
  requireThat(typeof value === 'string' && value.trim().length > 0, `${label} must be a nonempty string`);
}

function keys(value, allowed, label) {
  for (const key of Object.keys(value)) {
    requireThat(allowed.includes(key), `${label}: unknown field ${key}`);
  }
}

function strings(value, label, nonempty = true) {
  requireThat(Array.isArray(value) && (!nonempty || value.length > 0), `${label} must be ${nonempty ? 'a nonempty' : 'an'} array`);
  value.forEach((item, index) => text(item, `${label}[${index}]`));
  requireThat(new Set(value).size === value.length, `${label} contains duplicates`);
}

function absolute(value, label) {
  text(value, label);
  requireThat(path.isAbsolute(value), `${label} must be an absolute path`);
}

function canDelegate(header) {
  return Array.isArray(header?.agents) && header.agents.length > 0 && !header.agents.includes('*') &&
    Array.isArray(header.tools) && header.tools.includes('agent');
}

function reachableActions(role, catalog, roles) {
  const children = roles.get(role).agents.filter(child => isAllowedResearchEdge(role, child) &&
    roles.get(child)?.['disable-model-invocation'] === false);
  return new Set(Object.values(catalog.taskTypes).filter(spec => children.includes(spec.role)).flatMap(spec => spec.allowedActions));
}

function validateCatalog(catalog, roles) {
  record(catalog, 'catalog');
  keys(catalog, ['version', 'harness', 'tiers', 'taskTypes'], 'catalog');
  requireThat(catalog.version === 6, 'catalog.version must be 6');
  requireThat(catalog.harness === 'local', 'catalog.harness must be local');
  record(catalog.tiers, 'catalog.tiers');
  keys(catalog.tiers, TIERS, 'catalog.tiers');
  for (const tier of TIERS) {
    record(catalog.tiers[tier], `catalog.tiers.${tier}`);
    keys(catalog.tiers[tier], ['model'], `catalog.tiers.${tier}`);
    text(catalog.tiers[tier].model, `catalog.tiers.${tier}.model`);
  }
  record(catalog.taskTypes, 'catalog.taskTypes');
  requireThat(Object.keys(catalog.taskTypes).length > 0, 'catalog.taskTypes must not be empty');
  if (roles !== undefined) requireThat(roles instanceof Map, 'roles must be a Map of frontmatter headers');
  for (const [type, spec] of Object.entries(catalog.taskTypes)) {
    requireThat(/^[a-z]+\.[a-z]+$/.test(type), `Invalid taskType: ${type}`);
    record(spec, `taskTypes.${type}`);
    keys(spec, ['role', 'defaultTier', 'allowedTiers', 'requiredActions', 'allowedActions', 'allowedDelegatedActions', 'requiredInputs', 'requiredEvidence'], type);
    text(spec.role, `${type}.role`);
    requireThat(TIERS.includes(spec.defaultTier), `${type}.defaultTier is unknown`);
    strings(spec.allowedTiers, `${type}.allowedTiers`);
    requireThat(spec.allowedTiers.includes(spec.defaultTier), `${type}.allowedTiers must include defaultTier`);
    for (const tier of spec.allowedTiers) {
      requireThat(TIERS.includes(tier) && TIERS.indexOf(tier) >= TIERS.indexOf(spec.defaultTier),
        `${type}.allowedTiers cannot downgrade defaultTier`);
    }
    strings(spec.requiredActions, `${type}.requiredActions`);
    strings(spec.allowedActions, `${type}.allowedActions`);
    requireThat(spec.allowedActions.every(action => ACTIONS.includes(action)), `${type}.allowedActions contains an unknown action`);
    requireThat(spec.requiredActions.every(action => spec.allowedActions.includes(action)), `${type}.requiredActions must be allowed`);
    if (Object.hasOwn(spec, 'allowedDelegatedActions')) {
      strings(spec.allowedDelegatedActions, `${type}.allowedDelegatedActions`, false);
      requireThat(spec.allowedDelegatedActions.every(action => ACTIONS.includes(action)), `${type}.allowedDelegatedActions contains an unknown action`);
      if (roles && spec.allowedDelegatedActions.length) requireThat(canDelegate(roles.get(spec.role)), `${type}.allowedDelegatedActions requires agents and agent tool`);
    }
    strings(spec.requiredInputs, `${type}.requiredInputs`);
    requireThat(spec.requiredInputs.includes('revision'), `${type}.requiredInputs must include revision`);
    requireThat(spec.requiredInputs.every(key => /^[a-z][a-zA-Z0-9]*$/.test(key)), `${type}.requiredInputs contains an invalid field`);
    strings(spec.requiredEvidence, `${type}.requiredEvidence`);
    requireThat(COMMON_EVIDENCE.every(key => spec.requiredEvidence.includes(key)), `${type}.requiredEvidence lacks common report fields`);
    if (roles !== undefined) {
      requireThat(roles.has(spec.role), `Unknown catalog role: ${spec.role}`);
      requireThat(roles.get(spec.role)['disable-model-invocation'] === false, `Catalog role is not callable: ${spec.role}`);
    }
    const allowed = directActionsFor(spec.role).filter(action => spec.role !== 'Experiment Runner' ||
      (action !== 'launch' && action !== 'terminate') || (type === 'experiment.terminate' ? action === 'terminate' : action === 'launch'));
    requireThat(allowed.length > 0 && spec.allowedActions.every(action => allowed.includes(action)), `Role action boundary exceeded: ${spec.role}`);
    requireThat((spec.allowedDelegatedActions ?? []).every(action => delegatedActionsFor(spec.role).includes(action)),
      `Role delegated action boundary exceeded: ${spec.role}`);
  }
  return true;
}

// Canonical JSON makes the fingerprint independent of object-key insertion order.
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function catalogHash(catalog) {
  validateCatalog(catalog);
  return `sha256:${crypto.createHash('sha256').update(canonical(catalog)).digest('hex')}`;
}

function validateRelease(release, task) {
  const { taskType, inputs } = task;
  const retry = taskType === 'experiment.retry';
  if (typeof release === 'string') {
    requireThat(!retry, 'experiment.retry requires a release bound to both attempts');
    text(release, 'release');
    return;
  }
  record(release, 'release');
  const fields = ['revision', 'conditions', 'scope', 'feasibility', 'acceptance', 'blockers'];
  keys(release, retry ? [...fields, 'retry'] : fields, 'release');
  for (const key of ['revision', 'conditions', 'scope', 'feasibility', 'acceptance']) text(release[key], `release.${key}`);
  requireThat(release.revision === inputs.revision, 'release.revision does not match inputs.revision');
  strings(release.blockers, 'release.blockers', false);
  requireThat(release.blockers.length === 0, 'release has unresolved blockers');
  if (retry) {
    record(release.retry, 'release.retry binding');
    keys(release.retry, ['previousRun', 'runId'], 'release.retry');
    requireThat(inputs.previousRun !== inputs.runId, 'Retry must use a new runId');
    requireThat(release.retry.previousRun === inputs.previousRun && release.retry.runId === inputs.runId,
      'release.retry must bind the previousRun and new runId');
  }
}

function inside(candidate, base) {
  const relative = path.relative(base, candidate);
  return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}

// Pure preflight: all configuration and role headers are caller-supplied snapshots.
function resolveTask(task, { catalog, roles } = {}) {
  validateCatalog(catalog);
  requireThat(roles instanceof Map, 'roles must be a Map of frontmatter headers');
  record(task, 'task');
  keys(task, ['taskId', 'taskType', 'caller', 'role', 'tier', 'overrideReason', 'harness', 'catalogVersion', 'catalogHash',
    'project', 'inputs', 'authority', 'delegationAuthority', 'scope', 'acceptance', 'release'], 'task');
  for (const key of ['taskId', 'taskType', 'caller', 'acceptance']) text(task[key], `task.${key}`);
  requireThat(Object.hasOwn(catalog.taskTypes, task.taskType), `Unknown taskType: ${task.taskType}`);
  const spec = catalog.taskTypes[task.taskType];
  const hash = catalogHash(catalog);
  if (Object.hasOwn(task, 'catalogVersion')) {
    requireThat(task.catalogVersion === catalog.version, 'Stale or invalid catalogVersion');
  }
  if (Object.hasOwn(task, 'catalogHash')) {
    text(task.catalogHash, 'task.catalogHash');
    requireThat(task.catalogHash === hash, 'Stale catalogHash');
  }
  if (Object.hasOwn(task, 'harness')) requireThat(task.harness === 'local', 'task.harness must be local');
  const role = Object.hasOwn(task, 'role') ? task.role : spec.role;
  text(role, 'task.role');
  requireThat(role === spec.role, `task.role must be ${spec.role} for ${task.taskType}`);
  requireThat(roles.has(task.caller), `Unknown caller: ${task.caller}`);
  requireThat(roles.has(role), `Unknown role: ${role}`);
  requireThat(task.caller !== role, 'Self-delegation is not allowed');
  const caller = roles.get(task.caller);
  const target = roles.get(role);
  record(caller, 'caller header');
  record(target, 'target header');
  strings(caller.agents, 'caller.agents', false);
  strings(caller.tools, 'caller.tools', false);
  requireThat(caller.agents.length > 0 && caller.tools.includes('agent'), `Leaf or non-delegating caller: ${task.caller}`);
  requireThat(!caller.agents.includes('*') && caller.agents.includes(role), `Caller ${task.caller} does not allow role ${role}`);
  requireThat(target['disable-model-invocation'] === false, `Role is not callable: ${role}`);
  requireThat(isAllowedResearchEdge(task.caller, role), `V6 does not allow ${task.caller} -> ${role}`);
  const tier = Object.hasOwn(task, 'tier') ? task.tier : spec.defaultTier;
  text(tier, 'task.tier');
  requireThat(spec.allowedTiers.includes(tier), `Tier ${tier} is not allowed for ${task.taskType}; default ${spec.defaultTier} cannot be downgraded`);
  if (Object.hasOwn(task, 'overrideReason')) text(task.overrideReason, 'task.overrideReason');
  if (tier !== spec.defaultTier) text(task.overrideReason, 'task.overrideReason for tier override');
  absolute(task.project, 'task.project');
  record(task.inputs, 'task.inputs');
  for (const input of spec.requiredInputs) text(task.inputs[input], `task.inputs.${input}`);
  for (const [input, value] of Object.entries(task.inputs)) text(value, `task.inputs.${input}`);
  record(task.authority, 'task.authority');
  keys(task.authority, ['source', 'actions'], 'task.authority');
  text(task.authority.source, 'task.authority.source');
  strings(task.authority.actions, 'task.authority.actions');
  for (const action of task.authority.actions) {
    requireThat(ACTIONS.includes(action) && spec.allowedActions.includes(action), `Action ${action} is not allowed for ${task.taskType}`);
  }
  for (const action of spec.requiredActions) {
    requireThat(task.authority.actions.includes(action), `Missing required action: ${action}`);
  }
  let delegatedActions = [];
  if (Object.hasOwn(task, 'delegationAuthority')) {
    const grant = task.delegationAuthority;
    record(grant, 'task.delegationAuthority');
    keys(grant, ['source', 'actions'], 'task.delegationAuthority');
    text(grant.source, 'task.delegationAuthority.source');
    strings(grant.actions, 'task.delegationAuthority.actions', false);
    if (grant.actions.length) {
      requireThat(canDelegate(target), 'task.delegationAuthority requires agents and agent tool; leaves cannot inherit grants');
      const reachable = reachableActions(role, catalog, roles);
      for (const action of grant.actions) {
        requireThat(spec.allowedDelegatedActions?.includes(action), `Delegated action ${action} is not allowed for ${task.taskType} delegationAuthority`);
        requireThat(reachable.has(action), `Delegated action ${action} is not reachable within callable children`);
      }
    }
    delegatedActions = grant.actions;
  }
  const scopedActions = [...task.authority.actions, ...delegatedActions];
  if (task.caller === 'Research Context') {
    for (const action of scopedActions) {
      requireThat(action === 'read', `Research Context cannot grant ${action}`);
    }
  }
  record(task.scope, 'task.scope');
  keys(task.scope, ['readPaths', 'writePaths'], 'task.scope');
  strings(task.scope.readPaths, 'task.scope.readPaths');
  strings(task.scope.writePaths, 'task.scope.writePaths', false);
  for (const key of ['readPaths', 'writePaths']) {
    task.scope[key].forEach((value, index) => absolute(value, `task.scope.${key}[${index}]`));
  }
  if (scopedActions.some(action => WRITE_ACTIONS.includes(action))) {
    requireThat(task.scope.writePaths.length > 0, 'Writing actions require scope.writePaths');
  }
  requireThat(!task.scope.writePaths.length || scopedActions.some(action => action === 'validate' || WRITE_ACTIONS.includes(action)),
    'Read-only task cannot declare scope.writePaths');
  if (task.taskType === 'validation.execute') {
    absolute(task.inputs.cwd, 'task.inputs.cwd');
    absolute(task.inputs.logPath, 'task.inputs.logPath');
    requireThat(task.scope.writePaths.some(base => inside(task.inputs.logPath, base)), 'Validation logPath must be in scope.writePaths');
  }
  if (task.taskType === 'result.analyze' || task.taskType === 'figure.produce') {
    absolute(task.inputs.outputDir, 'task.inputs.outputDir');
    requireThat(task.scope.writePaths.every(candidate => inside(candidate, task.inputs.outputDir)), 'scope.writePaths must stay within inputs.outputDir');
    if (task.taskType === 'result.analyze') absolute(task.inputs.cwd, 'task.inputs.cwd');
    else if (task.authority.actions.includes('validate')) {
      text(task.inputs.renderCommand, 'task.inputs.renderCommand for local rendering');
      absolute(task.inputs.cwd, 'task.inputs.cwd');
      text(task.inputs.environment, 'task.inputs.environment');
    }
  }
  if (task.taskType === 'manuscript.draft' && task.authority.actions.includes('edit')) {
    absolute(task.inputs.draftPath, 'task.inputs.draftPath');
    requireThat(task.scope.writePaths.every(candidate => path.resolve(candidate) === path.resolve(task.inputs.draftPath)),
      'scope.writePaths must name only inputs.draftPath');
    requireThat(path.resolve(task.project, task.inputs.manuscriptBase) !== path.resolve(task.inputs.draftPath),
      'inputs.draftPath must not overwrite inputs.manuscriptBase');
  }
  if (scopedActions.some(action => RELEASE_ACTIONS.includes(action))) {
    requireThat(Object.hasOwn(task, 'release'), 'release is required for edit/launch/terminate/environment-change');
  }
  if (Object.hasOwn(task, 'release')) validateRelease(task.release, task);
  const normalized = structuredClone(task);
  Object.assign(normalized, { role, tier, harness: 'local', catalogVersion: catalog.version, catalogHash: hash });
  return {
    task: normalized,
    catalogVersion: catalog.version,
    catalogHash: hash,
    caller: task.caller,
    role,
    requestedTier: tier,
    requestedModel: catalog.tiers[tier].model,
    requiredEvidence: [...spec.requiredEvidence],
    actualModel: null,
  };
}

function loadCatalog(root = ROOT) {
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'research-guides/model-routing.json'), 'utf8'));
  validateCatalog(catalog);
  return catalog;
}

function loadRoleGraph(root = ROOT) {
  const roles = new Map();
  const walk = directory => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory() && entry.name !== 'inactive') walk(file);
      else if (entry.isFile() && entry.name.endsWith('.agent.md')) {
        const header = parseHeader(fs.readFileSync(file, 'utf8'));
        text(header.name, `Agent name in ${file}`);
        requireThat(!roles.has(header.name), `Duplicate role: ${header.name}`);
        strings(header.agents, `${header.name}.agents`, false);
        strings(header.tools, `${header.name}.tools`, false);
        requireThat(typeof header['disable-model-invocation'] === 'boolean', `Invalid callable flag: ${header.name}`);
        roles.set(header.name, header);
      }
    }
  };
  walk(path.join(root, 'agents'));
  return roles;
}

function main() {
  const args = process.argv.slice(2);
  requireThat(args.length === 1 && (args[0] === '-' || !args[0].startsWith('-')),
    'Usage: node scripts/resolve-research-task.cjs <task.json|->');
  const task = JSON.parse(fs.readFileSync(args[0] === '-' ? 0 : args[0], 'utf8'));
  const result = resolveTask(task, { catalog: loadCatalog(), roles: loadRoleGraph() });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

module.exports = { resolveTask, validateCatalog, catalogHash, loadCatalog, loadRoleGraph };

if (require.main === module) {
  try { main(); } catch (error) {
    process.stderr.write(`FAIL: ${error.message}\n`);
    process.exitCode = 1;
  }
}
