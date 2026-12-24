'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

// Test actual discovery of untracked files. Existing index entries can mask a
// broken allowlist, and a matching negation is not itself an exclusion.
function visibleFiles(samples) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'copilot-ignore-'));
  try {
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)));
    const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' });
    git('init', '--quiet');
    fs.copyFileSync(path.join(__dirname, '..', '.gitignore'), path.join(cwd, '.gitignore'));
    for (const file of samples) {
      const target = path.join(cwd, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, '');
    }
    return git('ls-files', '--others', '--exclude-per-directory=.gitignore', '-z').split('\0').filter(Boolean).sort();
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

test('new team documents, roles, reusable templates and source files are discoverable', () => {
  const shared = [
    '.gitattributes', 'README.md', 'COPILOT_USER_LAYER_SPEC.md',
    'agents/research/coordination/new.agent.md', 'instructions/team.instructions.md',
    'docs/team-setup.md', 'docs/context-eval/new-case/source.md', 'docs/discussions/archive/note.md',
    'scripts/new-test.cjs', 'scripts/checks/paths.mjs', 'research-guides/domains/new.md',
    'research-guides/model-routing.json', 'research-guides/templates/inputs.json',
    'skills/example/SKILL.md', 'skills/example/references/tokenization.md', 'skills/example/LICENSE',
    'skills/paper-reading/assets/minimal-paper.html', 'skills/code-review/LICENSE',
    'skills/example/agents/openai.yaml', 'skills/example/assets/page.html', 'skills/example/evals/evals.json',
    'skills/example/tests/test_example.py', 'hooks/safety/pretool-safety.json',
    'hooks/safety/guard.ps1', 'hooks/safety/guard.sh', 'hooks/research-observer/observe.test.cjs',
    'hooks/research-observer/research-observer.json.example',
  ];
  assert.deepEqual(visibleFiles(shared), ['.gitignore', ...shared].sort());
});

test('personal state, active probes, local configs, backups and secrets stay out', () => {
  const local = [
    'config.json', 'testing-cmtta.md', 'output.txt', 'session-store.db-wal', 'logs/sample.md', 'logs/demo/.gitignore',
    'session-state/test/.gitattributes', 'research-observer-workspace/CASE-B.md',
    'agents/local-settings.json', 'agents/research/entry/notes.md', 'instructions/private/test.instructions.md',
    'docs/discussions/draft.bak.md', 'docs/results.local.md', 'docs/tmp/notes.md',
    'scripts/node_modules/pkg/index.js', 'scripts/.cache/tool.js', 'scripts/scratch/test.cjs',
    'hooks/private/config.json', 'hooks/research-observer/research-observer.json',
    'hooks/research-observer/password.json.example', 'skills/.staging/paper-reading/SKILL.md',
    'research-guides/templates/api-key.json', 'research-guides/templates/API_KEY.json',
    'research-guides/templates/.env.dev.json', 'research-guides/templates/ACCESS_TOKEN.json',
    'skills/example/scratch.db', 'skills/example/.env', 'skills/example/.env.local',
    'skills/example/assets/private.pem', 'skills/example/scripts/access_token.py',
    'skills/example/scripts/__pycache__/demo.pyc', 'skills/example/scripts/.venv/helper.py',
    'research-guides/templates/credentials.json', 'research-guides/templates/tokens.json',
    'research-guides/templates/config.local.json', 'research-guides/secrets.md',
  ];
  assert.deepEqual(visibleFiles(local), ['.gitignore']);
});
