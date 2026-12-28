import { defineConfig, devices } from '@playwright/test';

const chrome = {
  name: 'chrome',
  use: { ...devices['Desktop Chrome'], channel: 'chrome', headless: true, viewport: { width: 1280, height: 800 } },
};

const firefox = {
  name: 'firefox',
  use: { ...devices['Desktop Firefox'], headless: true, viewport: { width: 1280, height: 800 } },
};

const webkit = {
  name: 'webkit',
  use: { ...devices['Desktop Safari'], headless: true, viewport: { width: 1280, height: 800 } },
};

export default defineConfig({
  testDir: 'tests/browser',
  testMatch: '*.spec.js',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  outputDir: 'test-results',
  projects: [chrome, firefox, webkit],
});