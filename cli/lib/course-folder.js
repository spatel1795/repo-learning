import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

// Loads a CourseFolder without judging it: `check` decides what is wrong.
// Missing top-level files load as null; unparsable JSON is reported in `parseErrors`.
export async function loadCourseFolder(dir) {
  const parseErrors = [];
  const readJson = async (rel) => {
    let text;
    try {
      text = await readFile(path.join(dir, rel), 'utf8');
    } catch {
      return null;
    }
    try {
      return JSON.parse(text);
    } catch (err) {
      parseErrors.push({ file: rel, message: err.message });
      return null;
    }
  };

  const [course, glossary, map] = await Promise.all(
    ['course.json', 'glossary.json', 'map.json'].map(readJson),
  );

  const lessons = new Map();
  let entries = [];
  try {
    entries = await readdir(path.join(dir, 'lessons'));
  } catch {
    // No lessons/ folder: every lesson in course.json is then missing its files.
  }
  for (const name of entries.sort()) {
    const match = /^(.+)\.(md|json)$/.exec(name);
    if (!match) continue;
    const [, id, ext] = match;
    const lesson = lessons.get(id) ?? { id, md: null, json: null };
    const rel = `lessons/${name}`;
    if (ext === 'md') lesson.md = await readFile(path.join(dir, rel), 'utf8');
    else lesson.json = await readJson(rel);
    lesson[`${ext}Path`] = rel;
    lessons.set(id, lesson);
  }

  return { dir, course, glossary, map, lessons, parseErrors };
}

// Lesson ids in course order.
export function courseLessons(course) {
  return (course?.parts ?? []).flatMap((part) => part.lessons ?? []);
}

// Splits lesson Markdown into its stages by "## Learn", "## Practice", "## Wrap up".
// Text before the first stage heading is ignored.
export function parseLessonMarkdown(md) {
  const stages = { learn: null, practice: null, wrapUp: null };
  const keys = { learn: 'learn', practice: 'practice', 'wrap up': 'wrapUp' };
  let current = null;
  const buf = [];
  const flush = () => {
    if (current) stages[current] = buf.join('\n').trim();
    buf.length = 0;
  };
  for (const line of md.replace(/\r\n?/g, '\n').split('\n')) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    const key = heading && keys[heading[1].toLowerCase()];
    if (key) {
      flush();
      current = key;
    } else if (current) {
      buf.push(line);
    }
  }
  flush();
  return stages;
}
