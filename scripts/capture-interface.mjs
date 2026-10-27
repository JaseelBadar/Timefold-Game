// Capture the production interface against local workerd, with real room sessions.
import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
const label = process.argv[2];
if (!/^[a-z0-9-]+$/.test(label ?? '')) throw Error('Provide an evidence label');
const origin = 'http://127.0.0.1:8791';
const out = `docs/design/evidence/${label}`;
await mkdir(out, { recursive: true });
const server = spawn(
  process.execPath,
  [
    'node_modules/wrangler/bin/wrangler.js',
    'dev',
    '--local',
    '--ip',
    '127.0.0.1',
    '--port',
    '8791',
    '--persist-to',
    '.wrangler/capture',
    '--assets',
    process.env.TIMEFOLD_LOCAL_ASSETS ?? 'dist',
  ],
  {
    stdio: 'ignore',
    env: {
      ...process.env,
      WRANGLER_SEND_METRICS: 'false',
      XDG_CONFIG_HOME: `${process.cwd()}/.wrangler/config`,
    },
  },
);
let browser;
const checks = [];
try {
  const started = Date.now();
  for (;;) {
    try {
      if ((await fetch(`${origin}/api/health`)).ok) break;
    } catch {
      /* starting */
    }
    if (Date.now() - started > 90000) throw Error('Local server did not start');
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  browser = await chromium.launch({
    executablePath: process.env.TIMEFOLD_CHROMIUM_PATH,
    args: ['--no-zygote', '--disable-dev-shm-usage'],
  });
  for (const width of [1440, 390, 320]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 1440 ? 1000 : 844 },
      reducedMotion: 'reduce',
    });
    await context.addInitScript(() => localStorage.setItem('timefold.sceneQuality', 'full'));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.goto(origin);
      await page.evaluate(() => document.fonts.ready);
      for (const state of ['landing', 'lobby', 'relay']) {
        if (state === 'lobby') {
          await page.getByLabel('Your name', { exact: true }).fill('Alexandria');
          await page.getByRole('button', { name: 'Create a room', exact: true }).click();
          await expect(page.locator('.lobby')).toBeVisible();
        }
        if (state === 'relay') {
          await page.getByRole('button', { name: /^Open relay/ }).click();
          await expect(page.getByLabel('Message to the other years')).toBeFocused();
        }
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: `${out}/${width}-${state}.png`, fullPage: true });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        );
        checks.push({ width, state, overflow, errors: [...errors] });
      }
      await page.getByRole('button', { name: 'Close relay', exact: true }).click();
      await expect(page.getByRole('button', { name: /^Open relay/ })).toBeFocused();
      await page.getByRole('button', { name: 'Leave room', exact: true }).click();
    } finally {
      await context.close();
    }
  }
  await writeFile(`${out}/interface-checks.json`, JSON.stringify(checks, null, 2) + '\n');
  const failures = checks.filter((check) => check.overflow || check.errors.length);
  console.log(JSON.stringify({ checks: checks.length, failures, relayFocusRestored: true }));
  if (failures.length) process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
