import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

export const RUNTIME_ASSETS = [
  { from: 'runtime/shell/shell.css', to: 'assets/shell.css' },
  { from: 'runtime/shell/theme-init.js', to: 'assets/theme-init.js' },
  { from: 'runtime/shell/storage.js', to: 'assets/storage.js' },
  { from: 'runtime/shell/shell.js', to: 'assets/shell.js' },
  { from: 'runtime/self-check/self-check.js', to: 'assets/self-check.js' },
  { from: 'runtime/self-check/evidence.js', to: 'assets/evidence.js' },
  { from: 'runtime/interactions/bug-hunt.js', to: 'assets/bug-hunt.js' },
  { from: 'runtime/interactions/interactions.js', to: 'assets/interactions.js' },
  { from: 'runtime/shell/index-page.js', to: 'assets/index-page.js' },
  { from: 'runtime/shell/lesson-page.js', to: 'assets/lesson-page.js' },
];

export async function readRuntimeAssets() {
  const files = [];
  for (const { from, to } of RUNTIME_ASSETS) {
    const abs = path.join(ROOT, from);
    const content = await readFile(abs, 'utf8');
    files.push({ rel: to, content: content.replace(/\r\n/g, '\n') });
  }
  return files.sort((a, b) => a.rel.localeCompare(b.rel));
}