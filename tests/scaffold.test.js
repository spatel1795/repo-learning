import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const run = (...args) => spawnSync(process.execPath, ['cli/repolearn.js', ...args], { encoding: 'utf8' });

test('unknown command prints usage and exits 2', () => {
  const r = run('generate', 'x');
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage:/);
});

test('check and build without their required flags exit 2', () => {
  assert.equal(run('check', 'examples/sample-course').status, 2);
  assert.equal(run('build', 'examples/sample-course', '--repo', 'examples/sample-repo').status, 2);
});

test('the fixture course passes check', () => {
  const r = run('check', 'examples/sample-course', '--repo', 'examples/sample-repo');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^PASS: 0 blocking/m);
});
