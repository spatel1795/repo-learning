import { test, expect } from './fixtures.js';
import { generatedLesson } from './generated-build.js';

const lessonUrl = generatedLesson(process.env.GENERATED_COURSE_OUT ?? 'out/generated-tour', process.env.GENERATED_LESSON ?? 'ada-409');
test.skip(!lessonUrl, 'No generated checkout tour');

test('cited Source opens from Learn by keyboard before any quiz, and Escape restores focus', async ({ page }) => {
  await page.goto(lessonUrl);
  await expect(page.getByRole('heading', { name: 'Learn' })).toBeVisible();
  const trigger = page.locator('#learn-heading ~ * .ref-link, .lesson-stages .ref-link').first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#code-panel')).toBeVisible();
  await expect(page.locator('#code-panel-title')).toContainText('app/');
  await page.keyboard.press('Escape');
  await expect(page.locator('#code-panel')).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('bug hunt: wrong pick nudges without the answer, retry then correct, by keyboard', async ({ page }) => {
  await page.goto(lessonUrl);
  const feedback = page.locator('.try-again').first();
  await page.locator('input[value="limit-constant:10"]').focus();
  await page.keyboard.press('Space');
  await page.locator('.bug-check').focus();
  await page.keyboard.press('Enter');
  await expect(feedback).toBeVisible();
  await expect(feedback).not.toContainText('returned loans are counted');
  await page.locator('input[value="active-loans:22"]').check();
  await page.locator('.bug-check').click();
  await expect(page.locator('.ok').first()).toHaveText('Correct.');
});

test('evidence task: wrong path retries, right path succeeds', async ({ page, browserName }) => {
  await page.goto(lessonUrl);
  const input = page.locator('#path-find-the-rules');
  await input.fill('app/routes/loans.py');
  await input.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.locator('[data-step-id="find-the-rules"] .check-answer')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-step-id="find-the-rules"] .try-again')).toBeVisible();
  await input.fill('app/services/checkout.py');
  await page.locator('[data-step-id="find-the-rules"] .check-answer').click();
  await expect(page.locator('[data-step-id="find-the-rules"] .ok')).toBeVisible();
});

test('self-check: the expert answer stays hidden until requested by keyboard', async ({ page }) => {
  await page.goto(lessonUrl);
  const expert = page.locator('#expert-choose-the-fix');
  await expect(expert).toBeHidden();
  await page.locator('#answer-choose-the-fix').fill('Fix the store query.');
  await page.locator('.reveal-btn[aria-controls="expert-choose-the-fix"]').focus();
  await page.keyboard.press('Enter');
  await expect(expert).toBeVisible();
});

test('320px: no horizontal overflow and Source closes back to its trigger', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(lessonUrl);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const trigger = page.locator('.bug-inspect[data-ref="active-loans"]');
  await trigger.click();
  await expect(page.locator('#code-panel')).toBeVisible();
  await page.locator('#code-panel-close').click();
  await expect(trigger).toBeFocused();
});