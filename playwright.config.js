const { defineConfig, devices } = require('@playwright/test');

const { testOrigin } = require('./e2e/utils');
const port = Number(new URL(testOrigin).port);
const python = process.platform === 'win32' ? 'python' : 'python3';

module.exports = defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: testOrigin,
    colorScheme: 'light',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    ...['firefox', 'webkit'].map(browserName => ({
      name: browserName,
      use: { browserName },
      testMatch: /(?:layout|theme|books)\.spec\.js$/,
    })),
  ],
  webServer: {
    command: `${python} -m http.server ${port} --bind 127.0.0.1`,
    port,
    reuseExistingServer: false,
  },
});
