import { defineConfig, devices } from '@playwright/test';
const publicOrigin = process.env.TIMEFOLD_BASE_URL;

export default defineConfig({
  testDir: './tests/e2e',
  // Public runs are deliberately bounded to one two-seat room. Full regression,
  // long liveness waits and adversarial protocol coverage always use local workerd.
  testMatch: publicOrigin ? '**/public-smoke.spec.ts' : '**/*.spec.ts',
  testIgnore: publicOrigin ? [] : ['**/public-smoke.spec.ts'],
  fullyParallel: false,
  workers: 1,
  timeout: publicOrigin ? 180_000 : 45_000,
  expect: { timeout: publicOrigin ? 30_000 : 10_000 },
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: publicOrigin ?? 'http://127.0.0.1:8788',
    launchOptions: process.env.TIMEFOLD_CHROMIUM_PATH
      ? {
          executablePath: process.env.TIMEFOLD_CHROMIUM_PATH,
          args: ['--no-zygote', '--disable-dev-shm-usage'],
        }
      : undefined,
    trace: 'off',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: publicOrigin
    ? undefined
    : {
        command:
          'node node_modules/wrangler/bin/wrangler.js dev --local --ip 127.0.0.1 --port 8788 --persist-to .wrangler/e2e',
        url: 'http://127.0.0.1:8788/api/health',
        reuseExistingServer: false,
        timeout: 90_000,
        env: {
          WRANGLER_SEND_METRICS: 'false',
          XDG_CONFIG_HOME: `${process.cwd()}/.wrangler/config`,
        },
      },
});
