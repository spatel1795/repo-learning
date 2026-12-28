import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const GATE = path.resolve(import.meta.dirname, '../evals/pass-rate.js');

async function runGate(cases) {
  const dir = await mkdtemp(path.join(tmpdir(), 'rl-eval-'));
  const file = path.join(dir, 'result.json');
  const result = {
    cases: Object.entries(cases).map(([name, runs]) => ({
      name,
      arms: { with: runs.map((passed) => ({ passed })) },
    })),
  };
  await writeFile(file, JSON.stringify(result));
  return spawnSync(process.execPath, [GATE, file], { encoding: 'utf8' });
}

test('a case with two of three passing runs clears the gate', async () => {
  const { status, stderr } = await runGate({ steady: [true, false, true] });
  assert.equal(status, 0, stderr);
});

test('a result with no cases fails the gate', async () => {
  const { status, stderr } = await runGate({});
  assert.equal(status, 1);
  assert.match(stderr, /no eval cases/i);
});

test('a case with no runs fails the gate', async () => {
  const { status, stderr } = await runGate({ steady: [true, true, true], unrun: [] });
  assert.equal(status, 1);
  assert.match(stderr, /unrun: 0 of 0 runs passed/);
});

test('a case with one of three passing runs fails the gate and is named', async () => {
  const { status, stderr } = await runGate({ steady: [true, true, false], flaky: [false, true, false] });
  assert.equal(status, 1);
  assert.match(stderr, /flaky: 1 of 3 runs passed/);
  assert.doesNotMatch(stderr, /steady/);
});
