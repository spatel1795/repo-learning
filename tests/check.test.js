import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, mkdir, writeFile, symlink, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { check } from '../cli/lib/check.js';
import { hashLines } from '../cli/lib/refs.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const FIXTURE = path.join(ROOT, 'examples/sample-course');
const REPO = path.join(ROOT, 'examples/sample-repo');

async function copyFixture() {
  const dir = await mkdtemp(path.join(tmpdir(), 'rl-course-'));
  await cp(FIXTURE, dir, { recursive: true });
  return dir;
}

function finding(report, rule, severity) {
  return report.findings.find((f) => f.rule === rule && f.severity === severity);
}

test('sample fixture passes with zero findings', async () => {
  const report = await check(FIXTURE, { repo: REPO });
  assert.equal(report.ok, true);
  assert.equal(report.counts.block, 0);
  assert.equal(report.counts.warn, 0);
  assert.equal(report.findings.length, 0);
  assert.ok(report.repo.commit);
});

test('check --json has documented shape', () => {
  const r = spawnSync(process.execPath, ['cli/repolearn.js', 'check', FIXTURE, '--repo', REPO, '--json'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  const report = JSON.parse(r.stdout);
  assert.equal(typeof report.ok, 'boolean');
  assert.equal(typeof report.repo.path, 'string');
  assert.ok('commit' in report.repo);
  assert.equal(typeof report.counts.block, 'number');
  assert.equal(typeof report.counts.warn, 'number');
  assert.ok(Array.isArray(report.findings));
});

test('block: json-parse', async () => {
  const dir = await copyFixture();
  await writeFile(path.join(dir, 'glossary.json'), '{');
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'json-parse', 'block'));
});

test('block: missing-file', async () => {
  const dir = await copyFixture();
  await rm(path.join(dir, 'map.json'));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'missing-file', 'block'));
});

test('block: schema', async () => {
  const dir = await copyFixture();
  const course = JSON.parse(await readFile(path.join(dir, 'course.json'), 'utf8'));
  delete course.title;
  await writeFile(path.join(dir, 'course.json'), JSON.stringify(course));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'schema', 'block'));
});

test('block: ref-path absolute', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.refs['create-loan'].path = '/etc/passwd';
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'ref-path', 'block'));
});

test('block: ref-path dotdot', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.refs['create-loan'].path = '../README.md';
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'ref-path', 'block'));
});

test('block: ref-path symlink outside repo', async () => {
  const repoDir = await mkdtemp(path.join(tmpdir(), 'rl-repo-'));
  const outside = await mkdtemp(path.join(tmpdir(), 'rl-out-'));
  await writeFile(path.join(outside, 'secret.txt'), 'outside\n');
  await writeFile(path.join(repoDir, 'inside.txt'), 'inside\n');
  await symlink(path.join(outside, 'secret.txt'), path.join(repoDir, 'escape.txt'));

  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.refs.escape = { path: 'escape.txt', lines: [1, 1], hash: 'sha256:0000000000000000000000000000000000000000000000000000000000000000' };
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: repoDir });
  assert.ok(finding(report, 'ref-path', 'block'));
});

test('block: ref-missing', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.refs['create-loan'].path = 'no/such/file.py';
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'ref-missing', 'block'));
});

test('block: ref-drift', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.refs['create-loan'].hash = 'sha256:0000000000000000000000000000000000000000000000000000000000000000';
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'ref-drift', 'block'));
});

test('block: secret in cited ref lines', async () => {
  const repoDir = await mkdtemp(path.join(tmpdir(), 'rl-repo-'));
  await mkdir(path.join(repoDir, 'app'), { recursive: true });
  const lines = ['x = 1', 'api_key = "supersecretvalue"', 'y = 2'];
  await writeFile(path.join(repoDir, 'app/leak.py'), `${lines.join('\n')}\n`);

  const dir = await copyFixture();
  const ref = { path: 'app/leak.py', lines: [1, 3], hash: hashLines(lines) };
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.refs.leak = ref;
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: repoDir });
  const f = finding(report, 'secret', 'block');
  assert.ok(f);
  assert.doesNotMatch(f.message, /supersecretvalue/);
});

test('block: lesson-pair', async () => {
  const dir = await copyFixture();
  await rm(path.join(dir, 'lessons/what-it-does.json'));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'lesson-pair', 'block'));
});

test('block: lesson-missing', async () => {
  const dir = await copyFixture();
  const course = JSON.parse(await readFile(path.join(dir, 'course.json'), 'utf8'));
  course.parts[0].lessons.push({ id: 'ghost', title: 'Ghost', objective: 'Nowhere' });
  await writeFile(path.join(dir, 'course.json'), JSON.stringify(course, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'lesson-missing', 'block'));
});

test('block: lesson-duplicate', async () => {
  const dir = await copyFixture();
  const course = JSON.parse(await readFile(path.join(dir, 'course.json'), 'utf8'));
  course.parts[0].lessons.push({ ...course.parts[0].lessons[0] });
  await writeFile(path.join(dir, 'course.json'), JSON.stringify(course, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'lesson-duplicate', 'block'));
});

test('block: lesson-id', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.id = 'wrong-id';
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'lesson-id', 'block'));
});

test('block: sample-lesson', async () => {
  const dir = await copyFixture();
  const course = JSON.parse(await readFile(path.join(dir, 'course.json'), 'utf8'));
  course.sampleLesson = 'not-a-lesson';
  await writeFile(path.join(dir, 'course.json'), JSON.stringify(course, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'sample-lesson', 'block'));
});

test('block: lesson-structure', async () => {
  const dir = await copyFixture();
  await writeFile(path.join(dir, 'lessons/what-it-does.md'), '## Learn\n\nOnly learn.\n');
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'lesson-structure', 'block'));
});

test('block: ref-undefined', async () => {
  const dir = await copyFixture();
  const md = await readFile(path.join(dir, 'lessons/what-it-does.md'), 'utf8');
  await writeFile(path.join(dir, 'lessons/what-it-does.md'), `${md}\n[ghost](ref:missing-ref) [inherited](ref:constructor)\n`);
  const report = await check(dir, { repo: REPO });
  const undefinedRefs = report.findings.filter(f => f.rule === 'ref-undefined' && f.severity === 'block');
  assert.deepEqual(new Set(undefinedRefs.map(f => f.message)), new Set([
    'Ref "missing-ref" is cited but not defined in refs',
    'Ref "constructor" is cited but not defined in refs',
  ]));
});

test('block: step-ungraded', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.steps.push({ id: 'empty-step', prompt: 'No grading here.' });
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'step-ungraded', 'block'));
});

test('block: step-duplicate', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.steps.push({ ...lesson.steps[0] });
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'step-duplicate', 'block'));
});

test('block: line-range', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/checkout-flow.json'), 'utf8'));
  lesson.steps.find((s) => s.id === 'click-the-limit').evidence.line = 2;
  await writeFile(path.join(dir, 'lessons/checkout-flow.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'line-range', 'block'));
});

test('block: interaction', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/checkout-flow.json'), 'utf8'));
  const hunt = lesson.steps.find((s) => s.id === 'hunt-the-bug');
  for (const c of hunt.interaction.data.candidates) c.rootCause = false;
  await writeFile(path.join(dir, 'lessons/checkout-flow.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'interaction', 'block'));
});

test('warn: layer-untaught', async () => {
  const dir = await copyFixture();
  const map = JSON.parse(await readFile(path.join(dir, 'map.json'), 'utf8'));
  map.layers.push({
    id: 'orphan',
    title: 'Orphan',
    summary: 'Nothing cites this.',
    paths: ['app/orphan.py'],
  });
  await writeFile(path.join(dir, 'map.json'), JSON.stringify(map, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'layer-untaught', 'warn'));
});

test('warn: map-path', async () => {
  const dir = await copyFixture();
  const map = JSON.parse(await readFile(path.join(dir, 'map.json'), 'utf8'));
  map.layers[0].paths = ['app/does-not-exist.py'];
  await writeFile(path.join(dir, 'map.json'), JSON.stringify(map, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'map-path', 'warn'));
});

test('warn: term-undefined', async () => {
  const dir = await copyFixture();
  const md = await readFile(path.join(dir, 'lessons/what-it-does.md'), 'utf8');
  await writeFile(path.join(dir, 'lessons/what-it-does.md'), md.replace('## Practice', 'A **MysteryTerm** appears.\n\n## Practice'));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'term-undefined', 'warn'));
});

test('warn: long-sentence', async () => {
  const dir = await copyFixture();
  const words = Array.from({ length: 31 }, (_, i) => `word${i}`).join(' ');
  const md = await readFile(path.join(dir, 'lessons/what-it-does.md'), 'utf8');
  await writeFile(path.join(dir, 'lessons/what-it-does.md'), md.replace('## Practice', `${words}.\n\n## Practice`));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'long-sentence', 'warn'));
});

test('block: no-practice', async () => {
  const dir = await copyFixture();
  const lesson = JSON.parse(await readFile(path.join(dir, 'lessons/what-it-does.json'), 'utf8'));
  lesson.steps = [];
  await writeFile(path.join(dir, 'lessons/what-it-does.json'), JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'no-practice', 'block'));
});

test('warn: lesson-unlisted', async () => {
  const dir = await copyFixture();
  await cp(path.join(dir, 'lessons/what-it-does.md'), path.join(dir, 'lessons/extra.md'));
  await cp(path.join(dir, 'lessons/what-it-does.json'), path.join(dir, 'lessons/extra.json'));
  const extra = JSON.parse(await readFile(path.join(dir, 'lessons/extra.json'), 'utf8'));
  extra.id = 'extra';
  await writeFile(path.join(dir, 'lessons/extra.json'), JSON.stringify(extra, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'lesson-unlisted', 'warn'));
});

test('warn: interactions-mismatch', async () => {
  const dir = await copyFixture();
  const course = JSON.parse(await readFile(path.join(dir, 'course.json'), 'utf8'));
  const lesson = course.parts[0].lessons.find((l) => l.id === 'checkout-flow');
  lesson.interactions = ['bug-hunt'];
  await writeFile(path.join(dir, 'course.json'), JSON.stringify(course, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'interactions-mismatch', 'warn'));
});

test('warn: repo-commit', async () => {
  const dir = await copyFixture();
  const course = JSON.parse(await readFile(path.join(dir, 'course.json'), 'utf8'));
  course.repo.commit = '0000000000000000000000000000000000000000';
  await writeFile(path.join(dir, 'course.json'), JSON.stringify(course, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.ok(finding(report, 'repo-commit', 'warn'));
});

test('warn: ref-unused names a Ref the learner never reaches', async () => {
  const dir = await copyFixture();
  const file = path.join(dir, 'lessons/what-it-does.json');
  const lesson = JSON.parse(await readFile(file, 'utf8'));
  lesson.refs.spare = lesson.refs.entrypoint;
  await writeFile(file, JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  const unused = report.findings.filter((f) => f.rule === 'ref-unused');
  assert.deepEqual(unused.map((f) => [f.severity, f.message]), [['warn', 'Ref "spare" is never shown to the learner']]);
});

test('a Ref cited in a self-check expert answer is shown, and must be defined', async () => {
  const dir = await copyFixture();
  const file = path.join(dir, 'lessons/what-it-does.json');
  const lesson = JSON.parse(await readFile(file, 'utf8'));
  lesson.refs.spare = lesson.refs.entrypoint;
  lesson.steps.find((s) => s.id === 'swap-the-store').selfCheck.expertAnswer +=
    ' See [the entry point](ref:spare) and [a ghost](ref:ghost).';
  await writeFile(file, JSON.stringify(lesson, null, 2));
  const report = await check(dir, { repo: REPO });
  assert.equal(report.findings.filter((f) => f.rule === 'ref-unused').length, 0);
  assert.deepEqual(report.findings.filter((f) => f.rule === 'ref-undefined').map((f) => [f.severity, f.step, f.message]), [
    ['block', 'swap-the-store', 'Ref "ghost" is cited but not defined in refs'],
  ]);
});

test('warn: term-unintroduced when no lesson so far bolds a glossary term it uses', async () => {
  const dir = await copyFixture();
  const file = path.join(dir, 'lessons/what-it-does.md');
  const md = await readFile(file, 'utf8');
  await writeFile(file, md.replace('The **Store** keeps', 'The store keeps'));
  const report = await check(dir, { repo: REPO });
  const hits = report.findings.filter((f) => f.rule === 'term-unintroduced');
  const message = 'Glossary term "Store" is used before any lesson introduces it as **Store**';
  assert.deepEqual(new Set(hits.map((f) => [f.severity, f.lesson, f.message].join('|'))), new Set([
    `warn|what-it-does|${message}`,
    `warn|checkout-flow|${message}`,
  ]));
});

test('term-unintroduced accepts a term introduced by an earlier lesson', async () => {
  const dir = await copyFixture();
  const course = JSON.parse(await readFile(path.join(dir, 'course.json'), 'utf8'));
  const ids = course.parts.flatMap((p) => p.lessons.map((l) => l.id));
  assert.deepEqual(ids, ['what-it-does', 'checkout-flow']);
  const report = await check(dir, { repo: REPO });
  assert.equal(report.findings.filter((f) => f.rule === 'term-unintroduced').length, 0);
});
