import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, expect, ROOT } from './fixtures.js';

const ROOT_CAUSE = 'input[value="active-loans:22"]';
const WRONG = 'input[value="limits:10"]';

function buildSiblingCourse(parent) {
  const course = path.join(parent, 'course');
  const site = path.join(parent, 'site');
  const cli = (...args) => execFileSync(process.execPath, ['cli/repolearn.js', ...args], { cwd: ROOT });
  cli('init', course);
  const file = path.join(course, 'course.json');
  const { id } = JSON.parse(readFileSync(file, 'utf8'));
  cpSync(path.join(ROOT, 'examples/practice-control-course'), course, { recursive: true });
  writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), id }));
  cli('build', course, '--repo', 'examples/sample-repo', '--out', site);
  return pathToFileURL(path.join(site, 'lessons/ada-409.html')).href;
}

test.describe('file:// storage', () => {
  test('another Lesson, home and a reopened tab retain a partial investigation', async ({ page }, info) => {
    const site = info.outputPath('sample');
    execFileSync(process.execPath, ['cli/repolearn.js', 'build', 'examples/sample-course', '--repo', 'examples/sample-repo', '--out', site], { cwd: ROOT });
    const home = pathToFileURL(path.join(site, 'index.html')).href;
    const checkout = 'a[href="lessons/checkout-flow.html"]';
    await page.goto(home);
    await page.locator(checkout).click();
    await page.locator(WRONG).check();
    await page.locator('.bug-check').click();
    await page.locator('.bug-hint summary').first().press('Enter');
    await page.locator('.lesson-nav a[rel=prev]').click();
    await page.getByRole('link', { name: 'Course home' }).click();
    await expect(page.locator('#results-summary')).toContainText('1 in progress or review');
    const next = await page.context().newPage();
    await page.close();
    await next.goto(home);
    await next.locator(checkout).click();
    await next.reload();
    await expect(next.locator(WRONG)).toBeChecked();
    await expect(next.locator('.interaction-bug-hunt .try-again')).toBeVisible();
    await expect(next.locator('.bug-hint').first()).toHaveJSProperty('open', true);
    await expect(next.locator('.bug-hint summary').first()).toBeFocused();
  });
  test('a real quota failure preserves unsaved notes for export', async ({ page, course }) => {
    await page.goto(course.lesson);
    const notes = page.locator('#lesson-notes');
    await notes.fill('saved-before-quota');
    const error = await page.evaluate(() => {
      const chunk = 'x'.repeat(512 * 1024);
      try {
        for (let i = 0; i < 64; i++) localStorage.setItem('filler-' + i, chunk);
      } catch (err) {
        return err.name;
      }
    });
    expect(error).toBe('QuotaExceededError');
    const unsaved = 'after-quota'.repeat(50000);
    await notes.fill(unsaved);
    await expect(page.locator('.storage-warn')).toContainText('blocked saving');
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#export-backup').click()]);
    const backup = JSON.parse(readFileSync(await download.path(), 'utf8'));
    expect(backup.data.notes['ada-409']).toBe(unsaved);
  });

  test('identically named courses isolate notes, progress, focus and backup import', async ({ page }, info) => {
    const a = buildSiblingCourse(info.outputPath('a'));
    const b = buildSiblingCourse(info.outputPath('b'));
    await page.goto(a);
    await page.locator('#lesson-notes').fill('first');
    await page.locator(WRONG).check();
    await page.locator('.bug-check').click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#export-backup').click()]);
    await page.goto(b);
    await expect(page.locator('#lesson-notes')).toHaveValue('');
    await expect(page.locator(WRONG)).not.toBeChecked();
    await expect(page.locator('.bug-check')).not.toBeFocused();
    await page.locator('#lesson-notes').fill('second');
    await page.locator(ROOT_CAUSE).check();
    await page.locator('.bug-check').click();
    const dialog = page.waitForEvent('dialog');
    await page.locator('#import-backup').setInputFiles(await download.path());
    const alert = await dialog;
    await alert.accept();
    expect(alert.message()).toMatch(/different course/i);
    await page.reload();
    await expect(page.locator('#lesson-notes')).toHaveValue('second');
    await expect(page.locator('.ok')).toBeVisible();
    await page.goto(a);
    await expect(page.locator('#lesson-notes')).toHaveValue('first');
    await expect(page.locator('.try-again')).toBeVisible();
    await expect(page.locator('.bug-check')).toBeFocused();
  });

  test('export in one context and import in another restores step state after reload', async ({ browser, course }) => {
    const ctxA = await browser.newContext();
    const pageA = await ctxA.newPage();
    await pageA.goto(course.lesson);
    await pageA.locator(WRONG).check();
    await pageA.locator('.bug-check').click();
    await pageA.locator('.bug-hint summary').first().click();
    const [download] = await Promise.all([pageA.waitForEvent('download'), pageA.locator('#export-backup').click()]);
    const backupPath = path.join(course.dir, 'cross-context-backup.json');
    await download.saveAs(backupPath);
    await ctxA.close();

    const ctxB = await browser.newContext();
    const pageB = await ctxB.newPage();
    await pageB.goto(course.lesson);
    await expect(pageB.locator(WRONG)).not.toBeChecked();
    await pageB.locator('#import-backup').setInputFiles(backupPath);
    await pageB.waitForLoadState('load');
    await expect(pageB.locator(WRONG)).toBeChecked();
    await expect(pageB.locator('.try-again')).toContainText('raising the limit');
    await expect(pageB.locator('.bug-hint').first()).toHaveJSProperty('open', true);
    await ctxB.close();
  });
});