import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const packed = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], { encoding: 'utf8' }))[0].files.map((f) => f.path);
const shipped = (p) => packed.some((f) => f === p || f.startsWith(`${p}/`));

test('the package excludes generated courses, eval results, the eye-exam record and repo-only docs', () => {
  const leaked = packed.filter((f) => /^(out|test-results|evals\/results|evals\/eye-exam|examples|tests|docs)\//.test(f));
  assert.deepEqual(leaked, []);
});

test('shipped agents and skills only point at files the package ships', () => {
  const repoPath = /\b(?:cli|runtime|schemas|skills|agents|evals|docs|examples|tests|out)\/[\w./-]*\w/g;
  const missing = packed
    .filter((f) => /^(agents|skills)\/.*\.md$/.test(f))
    .flatMap((f) => [...readFileSync(f, 'utf8').matchAll(repoPath)].map((m) => `${f}: ${m[0]}`))
    .filter((ref) => !shipped(ref.split(': ')[1]));
  assert.deepEqual(missing, []);
});

test('eval commands pass at most one --case each, since the CLI keeps only the last', () => {
  const scripts = [readFileSync('evals/integrated-run.sh', 'utf8'), ...Object.values(JSON.parse(readFileSync('package.json', 'utf8')).scripts)];
  const repeated = scripts.flatMap((s) => s.split('\n')).filter((line) => (line.match(/--case\b/g) ?? []).length > 1);
  assert.deepEqual(repeated, []);
});
