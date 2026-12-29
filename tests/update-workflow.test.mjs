import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkPage, snapshotState } from '../scripts/lib.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const confirmed = ['--sources-checked', '--valuation-checked'];

// Runs the real scripts in a throwaway repository; npm test is stubbed so the
// finish step does not start this file again.
function workspace(t) {
  const dir = mkdtempSync(path.join(tmpdir(), 'aidata-update-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const item of ['index.html', 'assets', 'data', 'scripts']) {
    cpSync(path.join(root, item), path.join(dir, item), { recursive: true });
  }
  writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ type: 'module', scripts: { test: 'node -e 0' } }));
  const git = (...args) => execFileSync('git', [
    '-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args,
  ], { cwd: dir, stdio: 'ignore' });
  git('init', '-b', 'main');
  git('add', '-A');
  git('commit', '-m', 'base');
  const run = (script, ...args) => {
    const result = spawnSync(process.execPath, [`scripts/${script}.mjs`, ...args], { cwd: dir, encoding: 'utf8' });
    return { status: result.status, output: result.stdout + result.stderr };
  };
  const file = name => path.join(dir, name);
  return { git, run, file, read: name => readFileSync(file(name), 'utf8') };
}

test('the published page passes every update check', () => {
  const page = checkPage();
  assert.deepEqual(page.checks.filter(check => !check.passed), []);
  assert.ok(['root', 'current'].includes(snapshotState(page)), 'run npm run update:finish to create the dated snapshot');
});

test('start refuses unconfirmed sources, bad dates, old dates and unfinished work', t => {
  const { run, file, read } = workspace(t);
  const before = read('index.html');

  assert.notEqual(run('update-start', '--date', '2099-01-05').status, 0);
  assert.notEqual(run('update-start', '--date', '2099-01-05', '--sources-checked').status, 0);
  assert.notEqual(run('update-start', '--date', '2099-02-31', ...confirmed).status, 0);
  assert.notEqual(run('update-start', '--date', '2020-01-01', ...confirmed).status, 0);
  writeFileSync(file('notes.txt'), 'unfinished');
  assert.match(run('update-start', '--date', '2099-01-05', ...confirmed).output, /must be clean/);
  assert.equal(read('index.html'), before);
});

test('an update can be started, revised, finished and published once', t => {
  const { git, run, file, read } = workspace(t);
  const snapshot = 'ai_industry_penetration_2099-01-05.html';

  const started = run('update-start', '--date', '2099-01-05', ...confirmed);
  assert.equal(started.status, 0, started.output);
  assert.match(read('index.html'), /<meta name="page-version-number" content="v2099\.01\.05-1">/);
  assert.equal(JSON.parse(read('data/source_registry.json')).checkedDate, '2099-01-05');
  assert.match(run('update-status').output, /not created yet/);

  assert.equal(run('update-finish').status, 0);
  assert.equal(read(snapshot), read('index.html'));

  // Before publication the snapshot follows further edits.
  writeFileSync(file('index.html'), `${read('index.html')}<!-- review fix -->\n`);
  assert.equal(run('update-finish').status, 0);
  assert.equal(read(snapshot), read('index.html'));

  // After publication it is never overwritten.
  git('add', '-A');
  git('commit', '-m', 'release');
  const published = read(snapshot);
  writeFileSync(file('index.html'), `${read('index.html')}<!-- late edit -->\n`);
  const refused = run('update-finish');
  assert.notEqual(refused.status, 0);
  assert.match(refused.output, /must not be overwritten/);
  assert.equal(read(snapshot), published);
});

test('finish stops when an active source is missing from the page', t => {
  const { run, file, read } = workspace(t);
  assert.equal(run('update-start', '--date', '2099-01-05', ...confirmed).status, 0);
  const [source] = JSON.parse(read('data/source_registry.json')).sources.filter(item => item.status === 'active');
  writeFileSync(file('index.html'), read('index.html').replaceAll(source.url, 'https://example.com/'));

  const result = run('update-finish');
  assert.notEqual(result.status, 0);
  assert.match(result.output, new RegExp(source.id));
  assert.equal(existsSync(file('ai_industry_penetration_2099-01-05.html')), false);
});
