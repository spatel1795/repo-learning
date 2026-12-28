import { test as base, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const ROOT = path.resolve(import.meta.dirname, '../..');

export function attachZeroNetworkPageMonitoring(page) {
  const remote = [];
  const errors = [];
  page.on('request', req => {
    if (!req.url().startsWith('file:')) remote.push(req.url());
  });
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(String(err)));
  return {
    assertClean() {
      expect(remote, 'non-file requests').toEqual([]);
      expect(errors, 'console errors').toEqual([]);
    },
  };
}

export function buildPracticeControl(outDir = mkdtempSync(path.join(os.tmpdir(), 'rl-browser-'))) {
  execFileSync(
    process.execPath,
    ['cli/repolearn.js', 'build', 'examples/practice-control-course', '--repo', 'examples/sample-repo', '--out', outDir],
    { cwd: ROOT },
  );
  return {
    dir: outDir,
    index: pathToFileURL(path.join(outDir, 'index.html')).href,
    lesson: pathToFileURL(path.join(outDir, 'lessons/ada-409.html')).href,
    courseId: 'practice-control-ada409',
  };
}

export const test = base.extend({
  course: [
    async ({ browser: _browser }, use) => {
      await use(buildPracticeControl());
    },
    { scope: 'worker' },
  ],
  page: async ({ page }, use) => {
    const monitor = attachZeroNetworkPageMonitoring(page);
    await use(page);
    monitor.assertClean();
  },
});

export { expect };