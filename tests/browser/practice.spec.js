import { test, expect } from './fixtures.js';

const WRONG_LIMITS = 'input[value="limits:10"]';
const WRONG_GUARDS = 'input[value="checkout-guards:25"]';
const WRONG_RETURN = 'input[value="return-book:44"]';
const ROOT_CAUSE = 'input[value="active-loans:22"]';

test.beforeAll(({ browser }) => {
  test.info().annotations.push({ type: 'browser', description: browser.browserType().name() + ' ' + browser.version() });
  console.log(`${browser.browserType().name()} version: ${browser.version()}`);
});

test('Practice comes first, Learn is conditional and Wrap up is reachable by keyboard', async ({ page, course }) => {
  await page.goto(course.lesson);
  const headings = await page.locator('article.lesson-stages h2').allTextContents();
  expect(headings.slice(0, 2)).toEqual(['Practice', 'Wrap up']);
  await expect(page.getByRole('heading', { name: 'Learn' })).toHaveCount(0);
  const wrap = page.locator('.lesson-jump a', { hasText: 'Wrap up' });
  await wrap.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#wrap-heading$/);
  await expect(page.locator('#wrap-heading')).toBeInViewport();
});

test('wrong pick nudges without the answer, retries, two hints, Reveal is review-only, by keyboard', async ({ page, course }) => {
  await page.goto(course.lesson);
  const feedback = page.locator('.try-again');
  await page.locator(WRONG_LIMITS).focus();
  await page.keyboard.press('Space');
  await page.locator('.bug-check').focus();
  await page.keyboard.press('Enter');
  await expect(feedback).toContainText('raising the limit');
  await expect(feedback).not.toContainText('active_loans returns every loan');
  await expect(page.locator('.bug-answer-key')).toBeHidden();

  await page.locator(WRONG_RETURN).check();
  await page.locator('.bug-check').click();
  await expect(feedback).toContainText('before and after this assignment');

  const hints = page.locator('.bug-hint');
  await expect(hints).toHaveCount(2);
  await expect(hints.locator('.md').first()).toBeHidden();
  await hints.first().locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(hints.first().locator('.md')).toBeVisible();
  await hints.nth(1).locator('summary').click();
  await expect(hints.nth(1).locator('.md')).toBeVisible();

  const reveal = page.locator('.bug-reveal-btn');
  await expect(reveal).toHaveText(/review only/i);
  await reveal.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.bug-answer-key')).toBeVisible();
  await expect(page.locator('.bug-answer-key')).toContainText('review only');
  await page.locator(ROOT_CAUSE).check();
  await page.locator('.bug-check').click();
  await expect(page.locator('.ok')).toHaveText('Matches the answer key (review only).');
  const status = await page.evaluate(() => RepolearnStorage.getProgress()['ada-409'].steps['hunt-the-bug'].status);
  expect(status).toBe('review');
});

test('each wrong candidate shows its own nudge, not the answer key why', async ({ page, course }) => {
  await page.goto(course.lesson);
  const feedback = page.locator('.try-again');
  await page.locator(WRONG_GUARDS).check();
  await page.locator('.bug-check').click();
  await expect(feedback).toContainText('What should happen if a member really has three active loans?');
  await expect(feedback).not.toContainText('count it receives');
  await page.locator(WRONG_LIMITS).check();
  await page.locator('.bug-check').click();
  await expect(feedback).toContainText('raising the limit');
});

test('wrong pick then correct without hints records correct_retry', async ({ page, course }) => {
  await page.goto(course.lesson);
  await page.locator(WRONG_GUARDS).check();
  await page.locator('.bug-check').click();
  await page.locator(ROOT_CAUSE).check();
  await page.locator('.bug-check').click();
  await expect(page.locator('.ok')).toHaveText('Correct.');
  const stored = await page.evaluate(() => {
    const p = RepolearnStorage.getProgress()['ada-409'].steps['hunt-the-bug'];
    const s = RepolearnStorage.getStepState('ada-409', 'hunt-the-bug');
    return { status: p.status, success: s.success, first: s.firstSubmission };
  });
  expect(stored.status).toBe('correct_retry');
  expect(stored.success).toBe('correct_retry');
  expect(stored.first).toBe('checkout-guards:25');
  await page.locator('.lesson-nav a', { hasText: 'Course home' }).click();
  await expect(page.locator('#results-summary')).toContainText('1 of 1 practice steps complete');
});

test('opening a hint before correct records correct_hinted', async ({ page, course }) => {
  await page.goto(course.lesson);
  await page.locator('.bug-hint summary').first().focus();
  await page.keyboard.press('Enter');
  await page.locator(ROOT_CAUSE).check();
  await page.locator('.bug-check').click();
  await expect(page.locator('.ok')).toHaveText('Correct.');
  const stored = await page.evaluate(() => {
    const p = RepolearnStorage.getProgress()['ada-409'].steps['hunt-the-bug'];
    const s = RepolearnStorage.getStepState('ada-409', 'hunt-the-bug');
    return { status: p.status, success: s.success, usedHint: s.usedHint };
  });
  expect(stored.status).toBe('correct_hinted');
  expect(stored.success).toBe('correct_hinted');
  expect(stored.usedHint).toBe(true);
});

test('unassisted correct first pick is recorded as correct', async ({ page, course }) => {
  await page.goto(course.lesson);
  await page.locator(ROOT_CAUSE).check();
  await page.locator('.bug-check').click();
  await expect(page.locator('.ok')).toHaveText('Correct.');
  const status = await page.evaluate(() => RepolearnStorage.getProgress()['ada-409'].steps['hunt-the-bug'].status);
  expect(status).toBe('correct');
});

test('prefers-reduced-motion: Inspect scrolls the marked line into view immediately', async ({ page, course }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 220 });
  await page.goto(course.lesson);
  const trigger = page.locator('.bug-inspect[data-ref="checkout-guards"]');
  await trigger.focus();
  await page.keyboard.press('Enter');
  const marker = page.locator('#code-panel-body .code-line-marker');
  await expect(marker).toBeInViewport();
});

test('wide width: Source opens on the right, marks the line with an outline, Escape restores trigger focus', async ({ page, course }) => {
  await page.goto(course.lesson);
  const trigger = page.locator('.bug-inspect[data-ref="active-loans"]');
  await trigger.focus();
  await page.keyboard.press('Enter');
  const panel = page.locator('#code-panel');
  await expect(panel).toBeVisible();
  await expect(page.locator('#code-panel-title')).toHaveText('app/store/memory.py');
  await expect(page.locator('#code-question')).toContainText('Find the root cause');
  const box = await panel.boundingBox();
  const main = await page.locator('#main').boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(main.x + main.width - 1);
  await expect(page.locator('#code-question')).toBeInViewport();
  const marker = page.locator('.code-line-marker');
  await expect(marker).toHaveAttribute('data-line', '22');
  const outline = await marker.evaluate(el => {
    const style = getComputedStyle(el);
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
  });
  expect(outline.style).not.toBe('none');
  expect(outline.width).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('320px: Source expands over the page, Close button restores the exact trigger', async ({ page, course }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(course.lesson);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const trigger = page.locator('.bug-inspect[data-ref="limits"]');
  await trigger.click();
  const panel = page.locator('#code-panel');
  await expect(panel).toBeVisible();
  const box = await panel.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320 + 1);
  await expect(page.locator('.code-line-marker')).toHaveAttribute('data-line', '10');
  await page.locator('#code-panel-close').click();
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.locator('.bug-hint summary').nth(1).click();
  const refLink = page.locator('.bug-hint .ref-link[data-ref="return-book"]');
  await refLink.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(refLink).toBeFocused();
});

test('reload restores selection, feedback, hint, Reveal and focus', async ({ page, course }) => {
  await page.goto(course.lesson);
  await page.locator(WRONG_LIMITS).check();
  await page.locator('.bug-check').click();
  await page.locator('.bug-hint summary').first().click();
  const reveal = page.locator('.bug-reveal-btn');
  await reveal.click();
  await page.reload();
  await expect(page.locator(WRONG_LIMITS)).toBeChecked();
  await expect(page.locator('.try-again')).toContainText('raising the limit');
  await expect(page.locator('.bug-hint').first()).toHaveJSProperty('open', true);
  await expect(page.locator('.bug-hint').nth(1)).toHaveJSProperty('open', false);
  await expect(page.locator('.bug-answer-key')).toBeVisible();
  await expect(page.locator('.bug-reveal-btn')).toHaveAttribute('aria-expanded', 'true');
  await expect(reveal).toBeFocused();
});

test('progress survives visiting course home and returning; home reports it', async ({ page, course }) => {
  await page.goto(course.lesson);
  await page.locator(WRONG_RETURN).check();
  await page.locator('.bug-check').click();
  await page.locator('.lesson-nav a', { hasText: 'Course home' }).click();
  await expect(page.locator('.lesson-progress')).toContainText('1 in progress or review');
  await expect(page.locator('#results-summary')).toContainText('in progress or review');
  await page.locator('#lesson-outline a').click();
  await expect(page.locator(WRONG_RETURN)).toBeChecked();
  await expect(page.locator('.try-again')).toContainText('before and after this assignment');
  await page.goBack();
  await page.goForward();
  await expect(page.locator(WRONG_RETURN)).toBeChecked();
});

test('a fresh context (isolated storage) shows no stale progress', async ({ browser, course }) => {
  const seeded = await browser.newContext();
  const seedPage = await seeded.newPage();
  await seedPage.goto(course.lesson);
  await seedPage.locator(ROOT_CAUSE).check();
  await seedPage.locator('.bug-check').click();
  await seeded.close();

  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(course.index);
  await expect(page.locator('#results-summary')).toContainText('Complete practice steps');
  await ctx.close();
});

test('storage denied: warns, keeps working in memory and never claims it saved', async ({ page, course }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('denied', 'SecurityError');
      },
    });
  });
  await page.goto(course.lesson);
  const warn = page.locator('.storage-warn');
  await expect(warn).toBeVisible();
  await expect(warn).toContainText('blocked saving progress');
  await expect(warn).toContainText('Export a backup');
  await page.locator(ROOT_CAUSE).check();
  await page.locator('.bug-check').click();
  await expect(page.locator('.ok')).toHaveText('Correct.');
  await expect(page.locator('#export-backup')).toBeEnabled();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#export-backup').click()]);
  expect(download.suggestedFilename()).toBe('repolearn-practice-control-ada409-backup.json');
});

test('opened from disk shows the isolated-storage notice', async ({ page, course }) => {
  await page.goto(course.lesson);
  await expect(page.locator('.storage-warn')).toContainText('Opened from disk');
});