import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { ROOT } from './fixtures.js';

export function generatedLesson(folder, id) {
  const file = path.resolve(ROOT, folder, 'lessons', `${id}.html`);
  if (existsSync(file)) return pathToFileURL(file).href;
  if (process.env.REQUIRE_GENERATED === '1') {
    throw new Error(`Missing generated Lesson: ${file}. See docs/first-trial.md.`);
  }
  return null;
}