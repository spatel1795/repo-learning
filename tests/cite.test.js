import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { cite, parseLineRange } from '../cli/lib/cite.js';
import { hashLines } from '../cli/lib/refs.js';
import { check } from '../cli/lib/check.js';
import { build } from '../cli/lib/build.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const REPO = path.join(ROOT, 'examples/sample-repo');
test('parseLineRange accepts start-end', () => {
  assert.deepEqual(parseLineRange('7-9'), { start: 7, end: 9 });
  assert.equal(parseLineRange('bad'), null);
});

test('cite returns valid ref for sample-repo main.py', async () => {
  const result = await cite(REPO, { path: 'app/main.py', start: 7, end: 9 });
  assert.equal(result.ok, true);
  assert.equal(result.ref.path, 'app/main.py');
  assert.deepEqual(result.ref.lines, [7, 9]);
  assert.match(result.ref.hash, /^sha256:[0-9a-f]{64}$/);
  const expected = hashLines(result.preview);
  assert.equal(result.ref.hash, expected);
});

test('cite rejects absolute path', async () => {
  const result = await cite(REPO, { path: '/etc/passwd', start: 1, end: 1 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'absolute');
});

test('cite rejects dotdot path', async () => {
  const result = await cite(REPO, { path: '../README.md', start: 1, end: 1 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'dotdot');
});

test('cite rejects symlink escape', async () => {
  const repoDir = await mkdtemp(path.join(tmpdir(), 'rl-cite-repo-'));
  const outside = await mkdtemp(path.join(tmpdir(), 'rl-cite-out-'));
  await writeFile(path.join(outside, 'secret.txt'), 'outside\n');
  await symlink(path.join(outside, 'secret.txt'), path.join(repoDir, 'escape.txt'));
  const result = await cite(repoDir, { path: 'escape.txt', start: 1, end: 1 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'outside');
});

test('cite rejects secrets in range', async () => {
  const repoDir = await mkdtemp(path.join(tmpdir(), 'rl-cite-leak-'));
  await mkdir(path.join(repoDir, 'app'), { recursive: true });
  await writeFile(path.join(repoDir, 'app/leak.py'), 'x = 1\napi_key = "supersecretvalue"\ny = 2\n');
  const result = await cite(repoDir, { path: 'app/leak.py', start: 1, end: 3 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'secret');
  assert.doesNotMatch(result.message, /supersecretvalue/);
});

test('authored cite passes check; drift fails after source edit', async () => {
  const repoDir = await mkdtemp(path.join(tmpdir(), 'rl-cite-drift-'));
  await mkdir(path.join(repoDir, 'app'), { recursive: true });
  const filePath = path.join(repoDir, 'app/widget.py');
  await writeFile(filePath, 'def widget():\r\n    return 1\r\n');

  const cited = await cite(repoDir, { path: 'app/widget.py', start: 1, end: 2 });
  assert.equal(cited.ok, true);

  const courseDir = await mkdtemp(path.join(tmpdir(), 'rl-cite-course-'));
  await mkdir(path.join(courseDir, 'lessons'), { recursive: true });
  await writeFile(
    path.join(courseDir, 'course.json'),
    JSON.stringify({
      id: 'drift-course',
      title: 'Drift',
      repo: { name: 'repo' },
      parts: [{ id: 'p', title: 'P', lessons: [{ id: 'one', title: 'One', objective: 'Drift demo' }] }],
      sampleLesson: 'one',
    }),
  );
  await writeFile(path.join(courseDir, 'glossary.json'), JSON.stringify({ terms: [] }));
  await writeFile(path.join(courseDir, 'map.json'), JSON.stringify({ layers: [], flows: [] }));
  await writeFile(
    path.join(courseDir, 'lessons/one.md'),
    '## Learn\n\nSee [widget](ref:widget).\n\n## Wrap up\n\nDone.\n',
  );
  await writeFile(
    path.join(courseDir, 'lessons/one.json'),
    JSON.stringify({
      id: 'one',
      refs: { widget: cited.ref },
      steps: [
        {
          id: 's1',
          prompt: 'OK?',
          selfCheck: { expertAnswer: 'yes', checklist: ['cited'] },
        },
      ],
    }),
  );

  const passReport = await check(courseDir, { repo: repoDir });
  assert.equal(passReport.ok, true);
  await writeFile(filePath, 'def widget():\n    return 1\n');
  const out = await mkdtemp(path.join(tmpdir(), 'rl-cite-site-'));
  assert.equal((await build(courseDir, { repo: repoDir, out })).ok, true);

  await writeFile(filePath, 'def widget():\n    return 2\n');
  const driftReport = await check(courseDir, { repo: repoDir });
  assert.ok(driftReport.findings.some((f) => f.rule === 'ref-drift'));
});

test('repolearn cite CLI prints JSON ref', () => {
  const r = spawnSync(
    process.execPath,
    ['cli/repolearn.js', 'cite', '--repo', REPO, '--path', 'app/main.py', '--lines', '7-9', '--json'],
    { cwd: ROOT, encoding: 'utf8' },
  );
  assert.equal(r.status, 0, r.stderr || r.stdout);
  const body = JSON.parse(r.stdout);
  assert.equal(body.ok, true);
  assert.equal(body.ref.path, 'app/main.py');
});

test('repolearn cite missing flags exits 2', () => {
  const r = spawnSync(process.execPath, ['cli/repolearn.js', 'cite', '--repo', REPO], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 2);
});