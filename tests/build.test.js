import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, cp, writeFile, mkdir, symlink, access } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { build, expectedRuntimeAssetPaths } from '../cli/lib/build.js';
import { check } from '../cli/lib/check.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const FIXTURE_COURSE = path.join(ROOT, 'examples/sample-course');
const FIXTURE_REPO = path.join(ROOT, 'examples/sample-repo');

test('fixture build succeeds with expected files', async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'repolearn-build-'));
  const result = await build(FIXTURE_COURSE, { repo: FIXTURE_REPO, out });
  assert.equal(result.ok, true);
  assert.equal(result.report.ok, true);
  const expected = [
    'index.html',
    'lessons/checkout-flow.html',
    'lessons/what-it-does.html',
    ...expectedRuntimeAssetPaths(),
  ].sort((a, b) => a.localeCompare(b));
  assert.deepEqual([...result.files].sort((a, b) => a.localeCompare(b)), expected);
  const lesson = await readFile(path.join(out, 'lessons/checkout-flow.html'), 'utf8');
  assert.match(lesson, /<button type="button" class="ref-link" data-ref="create-loan">The route<\/button>/);
});

test('a cited Learn heading shows only its Source lines with their original numbers', async () => {
  const courseDir = await mkdtemp(path.join(os.tmpdir(), 'repolearn-inline-'));
  await cp(FIXTURE_COURSE, courseDir, { recursive: true });
  await writeFile(path.join(courseDir, 'lessons/checkout-flow.md'), `## Learn

### [Route](ref:error-to-409)

Read [the guard](ref:checkout-guards) for background.

\`\`\`text
A made-up example
\`\`\`

## Wrap up

Trace the request.
`);
  const out = await mkdtemp(path.join(os.tmpdir(), 'repolearn-inline-out-'));
  const result = await build(courseDir, { repo: FIXTURE_REPO, out });
  assert.equal(result.ok, true);
  const { window } = new JSDOM(await readFile(path.join(out, 'lessons/checkout-flow.html'), 'utf8'));
  try {
    const { document } = window;
    const [excerpt, illustration] = document.querySelectorAll('.stage-learn pre');
    assert.equal(excerpt.previousElementSibling.textContent, 'Route');
    assert.deepEqual([...excerpt.querySelectorAll('.line-num')].map(n => n.textContent), ['18', '19']);
    assert.match(excerpt.textContent, /except CheckoutError as err:/);
    assert.match(excerpt.textContent, /raise HTTPException\(status_code=409/);
    assert.doesNotMatch(excerpt.textContent, /return checkout/);
    assert.equal(illustration.textContent.trim(), 'A made-up example');
    assert.equal(illustration.querySelector('.line-num'), null);
    assert.equal(document.querySelector('.stage-learn p [data-ref]').textContent, 'the guard');
    assert.equal(document.querySelectorAll('.stage-learn pre').length, 2);
  } finally {
    window.close();
  }
});

test('building twice is byte-identical', async () => {
  const outA = await mkdtemp(path.join(os.tmpdir(), 'repolearn-a-'));
  const outB = await mkdtemp(path.join(os.tmpdir(), 'repolearn-b-'));
  const a = await build(FIXTURE_COURSE, { repo: FIXTURE_REPO, out: outA });
  const b = await build(FIXTURE_COURSE, { repo: FIXTURE_REPO, out: outB });
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  for (const rel of a.files) {
    const [fa, fb] = await Promise.all([
      readFile(path.join(outA, rel)),
      readFile(path.join(outB, rel)),
    ]);
    assert.deepEqual(fa, fb, rel);
  }
});

test('markdown XSS vectors are stripped from built lesson HTML', async () => {
  const courseDir = await mkdtemp(path.join(os.tmpdir(), 'repolearn-xss-'));
  await cp(FIXTURE_COURSE, courseDir, { recursive: true });
  const evil = `## Learn

<script>alert(1)</script>

<img src=x onerror="alert(1)">

[click](javascript:alert(1))

## Wrap up

Done.
`;
  await writeFile(path.join(courseDir, 'lessons/xss-probe.md'), evil, 'utf8');
  await writeFile(
    path.join(courseDir, 'lessons/xss-probe.json'),
    JSON.stringify({
      id: 'xss-probe',
      refs: {},
      steps: [{
        id: 'inspect',
        prompt: 'Which content was removed?',
        selfCheck: { expertAnswer: 'Unsafe markup.', checklist: ['Identified unsafe markup'] },
      }],
    }),
  );
  const course = JSON.parse(await readFile(path.join(courseDir, 'course.json'), 'utf8'));
  course.parts[0].lessons.push({
    id: 'xss-probe',
    title: 'XSS probe',
    objective: 'Strip unsafe HTML.',
  });
  await writeFile(path.join(courseDir, 'course.json'), JSON.stringify(course, null, 2) + '\n');
  const out = await mkdtemp(path.join(os.tmpdir(), 'repolearn-xss-out-'));
  const report = await check(courseDir, { repo: FIXTURE_REPO });
  if (!report.ok) {
    assert.fail('fixture copy should still pass check: ' + JSON.stringify(report.findings));
  }
  const result = await build(courseDir, { repo: FIXTURE_REPO, out });
  assert.equal(result.ok, true);
  const html = await readFile(path.join(out, 'lessons/xss-probe.html'), 'utf8');
  assert.doesNotMatch(html, /<script>alert/i);
  assert.doesNotMatch(html, /onerror/i);
  assert.doesNotMatch(html, /javascript:/i);
});

test('uncited repo text never appears in output', async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'repolearn-leak-'));
  const result = await build(FIXTURE_COURSE, { repo: FIXTURE_REPO, out });
  assert.equal(result.ok, true);
  for (const rel of result.files) {
    const text = await readFile(path.join(out, rel), 'utf8');
    assert.doesNotMatch(text, /Tide Tables for Beginners/);
  }
});

test('blocking check writes nothing', async () => {
  const courseDir = await mkdtemp(path.join(os.tmpdir(), 'repolearn-block-'));
  await cp(FIXTURE_COURSE, courseDir, { recursive: true });
  const lessonPath = path.join(courseDir, 'lessons/checkout-flow.json');
  const lesson = JSON.parse(await readFile(lessonPath, 'utf8'));
  lesson.refs['create-loan'].hash = 'sha256:' + '0'.repeat(64);
  await writeFile(lessonPath, JSON.stringify(lesson, null, 2) + '\n');
  const out = await mkdtemp(path.join(os.tmpdir(), 'repolearn-empty-'));
  const result = await build(courseDir, { repo: FIXTURE_REPO, out });
  assert.equal(result.ok, false);
  assert.equal(result.files.length, 0);
  await assert.rejects(async () => readFile(path.join(out, 'index.html')));
});

test('out-dir safety', async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'repolearn-safe-'));
  await assert.rejects(() => build(FIXTURE_COURSE, { repo: FIXTURE_REPO, out: FIXTURE_REPO }));
  await assert.rejects(() => build(FIXTURE_COURSE, { repo: FIXTURE_REPO, out: FIXTURE_COURSE }));
  const junk = path.join(out, 'junk');
  await mkdir(junk, { recursive: true });
  await writeFile(path.join(junk, 'stay.txt'), 'no', 'utf8');
  await assert.rejects(() => build(FIXTURE_COURSE, { repo: FIXTURE_REPO, out: junk }));
  const marked = path.join(out, 'marked');
  await mkdir(marked, { recursive: true });
  await writeFile(path.join(marked, '.repolearn-build'), 'old\n', 'utf8');
  await writeFile(path.join(marked, 'old.txt'), 'gone', 'utf8');
  const ok = await build(FIXTURE_COURSE, { repo: FIXTURE_REPO, out: marked });
  assert.equal(ok.ok, true);
  await assert.rejects(async () => readFile(path.join(marked, 'old.txt')));
  assert.ok(await readFile(path.join(marked, 'index.html')));
});

test('a not-yet-existing out dir reached through a symlink into the repo is refused', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'repolearn-link-'));
  const repo = path.join(tmp, 'repo');
  await cp(FIXTURE_REPO, repo, { recursive: true });
  await symlink(repo, path.join(tmp, 'alias'));
  const out = path.join(tmp, 'alias', 'site', 'nested');
  await assert.rejects(() => build(FIXTURE_COURSE, { repo, out }), /inside, contain, or equal the repo/);
  await assert.rejects(() => access(path.join(repo, 'site')));
});

test('offline pages forbid connections and omit directives ignored in meta policies', async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'repolearn-policy-'));
  const result = await build(FIXTURE_COURSE, { repo: FIXTURE_REPO, out });
  assert.equal(result.ok, true);
  for (const file of result.files.filter(name => name.endsWith('.html'))) {
    const html = await readFile(path.join(out, file), 'utf8');
    const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1];
    assert.match(policy, /connect-src 'none'/, file);
    assert.doesNotMatch(policy, /frame-ancestors/, file);
  }
});
