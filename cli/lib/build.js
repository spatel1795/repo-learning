import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { check } from './check.js';
import { loadCourseFolder, courseLessons } from './course-folder.js';
import { assertSafeOutDir, emptyOutDir, MARKER } from './render/out-dir.js';
import { renderIndexPage, renderLessonPage } from './render/pages.js';
import { resolveLessonRefs } from './render/refs-data.js';
import { readRuntimeAssets, RUNTIME_ASSETS } from './render/assets.js';

export async function build(courseDir, { repo, out }) {
  const report = await check(courseDir, { repo });
  if (!report.ok) {
    return { ok: false, report, files: [] };
  }

  const { outAbs } = await assertSafeOutDir(out, courseDir, repo);
  await emptyOutDir(outAbs);
  await mkdir(outAbs, { recursive: true });

  const folder = await loadCourseFolder(courseDir);
  const lessonsOrdered = courseLessons(folder.course);
  const navById = new Map();
  lessonsOrdered.forEach((entry, i) => {
    const prev = lessonsOrdered[i - 1];
    const next = lessonsOrdered[i + 1];
    navById.set(entry.id, {
      prev: prev?.id ?? null,
      prevTitle: prev?.title ?? '',
      next: next?.id ?? null,
      nextTitle: next?.title ?? '',
    });
  });

  const files = [];
  const write = async (rel, content) => {
    const norm = content.replace(/\r\n/g, '\n');
    const abs = path.join(outAbs, rel);
    await mkdir(path.dirname(abs), { recursive: true });
    await writeFile(abs, norm, 'utf8');
    files.push(rel.replace(/\\/g, '/'));
  };

  await write('index.html', renderIndexPage(folder));

  for (const entry of lessonsOrdered) {
    const lessonRecord = folder.lessons.get(entry.id);
    if (!lessonRecord?.json || !lessonRecord.md) continue;
    const refs = await resolveLessonRefs(repo, lessonRecord.json);
    const html = renderLessonPage({
      folder,
      lessonEntry: entry,
      lessonRecord,
      refs,
      nav: navById.get(entry.id),
    });
    await write(`lessons/${entry.id}.html`, html);
  }

  for (const { rel, content } of await readRuntimeAssets()) {
    await write(rel, content);
  }
  await write(MARKER, 'repolearn build output\n');

  files.sort((a, b) => a.localeCompare(b));
  const index = path.join(outAbs, 'index.html');
  return { ok: true, report, files, index };
}

export function expectedRuntimeAssetPaths() {
  return [...RUNTIME_ASSETS.map((a) => a.to), MARKER].sort((a, b) => a.localeCompare(b));
}