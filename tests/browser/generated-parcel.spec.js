import { test, expect } from './fixtures.js';
import { generatedLesson } from './generated-build.js';

const lessonUrl = generatedLesson(process.env.GENERATED_PARCEL_OUT ?? 'out/generated-parcel', 'grams-501');
test.skip(!lessonUrl, 'No generated parcel course');

test('bug hunt: a wrong pick retries, the root cause is found by keyboard', async ({ page }) => {
  await page.goto(lessonUrl);
  await page.locator('input[value="validation:15"]').focus();
  await page.keyboard.press('Space');
  await page.locator('.bug-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.try-again').first()).toBeVisible();
  await page.locator('input[value="floor-line:4"]').check();
  await page.locator('.bug-check').click();
  await expect(page.locator('.ok').first()).toHaveText('Correct.');
});

test('click-line task: a wrong line retries and line 4 succeeds, by keyboard', async ({ page }) => {
  await page.goto(lessonUrl);
  const step = page.locator('[data-step-id="click-unit-line"]');
  await step.locator('.line-btn[data-line="5"]').focus();
  await page.keyboard.press('Enter');
  await expect(step.locator('.try-again')).toBeVisible();
  await step.locator('.line-btn[data-line="4"]').focus();
  await page.keyboard.press('Enter');
  await expect(step.locator('.ok')).toBeVisible();
});

test('cited Source opens from Learn and Escape restores focus', async ({ page }) => {
  await page.goto(lessonUrl);
  const trigger = page.locator('.stage-learn .ref-link').first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#code-panel')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('320px: no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(lessonUrl);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});