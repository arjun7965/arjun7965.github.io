const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4000',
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
    command: process.platform === 'win32' ? 'python -m http.server 4000' : 'python3 -m http.server 4000',
    port: 4000,
    reuseExistingServer: !process.env.CI,
  },
});
