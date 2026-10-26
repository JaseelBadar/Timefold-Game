import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:8788',
    launchOptions: process.env.TIMEFOLD_CHROMIUM_PATH
      ? {
          executablePath: process.env.TIMEFOLD_CHROMIUM_PATH,
          args: ['--no-zygote', '--disable-dev-shm-usage'],
        }
      : undefined,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command:
      'node node_modules/wrangler/bin/wrangler.js dev --local --ip 127.0.0.1 --port 8788 --persist-to .wrangler/e2e',
    url: 'http://127.0.0.1:8788/api/health',
    reuseExistingServer: false,
    timeout: 90_000,
    env: { WRANGLER_SEND_METRICS: 'false', XDG_CONFIG_HOME: `${process.cwd()}/.wrangler/config` },
  },
});
