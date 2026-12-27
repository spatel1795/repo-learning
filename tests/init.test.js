import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { init } from '../cli/lib/init.js';
import { check } from '../cli/lib/check.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

async function tempGitRepo(objectFormat = 'sha1') {
  const dir = await mkdtemp(path.join(tmpdir(), 'rl-git-'));
  await writeFile(path.join(dir, 'README.md'), '# temp\n');
  const git = (args) => spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
  git(['init', `--object-format=${objectFormat}`]);
  git(['config', 'user.email', 'test@example.com']);
  git(['config', 'user.name', 'Test']);
  git(['add', '.']);
  git(['commit', '-m', 'init']);
  return dir;
}

test('init writes a skeleton that passes check', async () => {
  const repoDir = await tempGitRepo();
  const courseDir = await mkdtemp(path.join(tmpdir(), 'rl-init-'));
  const { files } = await init(courseDir, { repo: repoDir });
  assert.deepEqual(files, [
    'course.json',
    'glossary.json',
    'lessons/welcome.json',
    'lessons/welcome.md',
    'map.json',
    'notes/style.md',
  ]);
  const report = await check(courseDir, { repo: repoDir });
  assert.equal(report.ok, true);
  assert.equal(report.counts.block, 0);
  assert.equal(report.counts.warn, 0);
});

test('init records a commit from a SHA-256 repository that passes check', async () => {
  const repoDir = await tempGitRepo('sha256');
  const courseDir = await mkdtemp(path.join(tmpdir(), 'rl-init-'));
  await init(courseDir, { repo: repoDir });
  const { repo } = JSON.parse(await readFile(path.join(courseDir, 'course.json'), 'utf8'));
  assert.match(repo.commit, /^[0-9a-f]{64}$/);
  const report = await check(courseDir, { repo: repoDir });
  assert.equal(report.counts.block, 0);
});

test('init refuses a non-empty directory', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'rl-init-'));
  await writeFile(path.join(dir, 'existing.txt'), 'x\n');
  await assert.rejects(() => init(dir, {}), /not empty/);
});

test('init assigns a stable random course id independent of folder name', async () => {
  const parent = await mkdtemp(path.join(tmpdir(), 'rl-init-parent-'));
  const sameName = 'identical-folder-name';
  const dirA = path.join(parent, 'a', sameName);
  const dirB = path.join(parent, 'b', sameName);
  const { courseId: idA } = await init(dirA, {});
  const { courseId: idB } = await init(dirB, {});
  assert.match(idA, UUID_RE);
  assert.match(idB, UUID_RE);
  assert.notEqual(idA, idB);
  assert.notEqual(idA, sameName);
  const onDisk = JSON.parse(await readFile(path.join(dirA, 'course.json'), 'utf8'));
  assert.equal(onDisk.id, idA);
});

