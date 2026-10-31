import { format } from 'prettier';
import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
test('sound: gesture, real PCM decoding, mute, storage, guide eras and unavailable API', async ({
  page,
}) => {
  const errors: string[] = [],
    requests: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (r.url().includes('/audio/')) requests.push(r.url());
  });
  await page.addInitScript(() => {
    const Original = window.AudioContext;
    (window as any).audioContexts = [];
    window.AudioContext = class extends Original {
      constructor(options?: AudioContextOptions) {
        super(options);
        (window as any).audioContexts.push(this);
      }
    };
  });
  await page.goto('/');
  // Autoplay availability depends on the browser policy; both paths are covered below.
  await page.locator('#opening-guide .sound-controls > summary').click();
  await expect(page.getByRole('button', { name: 'Mute sound' })).toBeVisible();
  await expect(page.getByLabel('Music volume')).toHaveValue('0.5');
  await expect(page.getByLabel('Effects volume')).toHaveValue('0.5');
  await expect.poll(() => requests.some((r) => r.endsWith('/licensed/descent.mp3'))).toBe(true);
  await expect
    .poll(() => page.evaluate(() => (window as any).audioContexts[0].state))
    .toBe('running');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect
    .poll(() => page.evaluate(() => (window as any).audioContexts[0].state))
    .toBe('suspended');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect
    .poll(() => page.evaluate(() => (window as any).audioContexts[0].state))
    .toBe('running');
  await page.getByLabel('Music volume').fill('0.2');
  await page.getByLabel('Effects volume').fill('0.4');
  await page.locator('#opening-guide .sound-controls > summary').click();
  await page.getByRole('button', { name: 'Chapter 2: How to play' }).click();
  await expect.poll(() => requests.some((r) => r.endsWith('/2026.wav'))).toBe(true);
  await page.getByRole('button', { name: 'Skip introduction' }).click();
  await page.getByRole('button', { name: 'Entry', exact: true }).click();
  await page.getByLabel('Your name', { exact: true }).fill('Sound explorer');
  await page.getByRole('button', { name: 'Create a room', exact: true }).click();
  await expect(page.getByText('Link established', { exact: true })).toBeVisible();
  await page.context().setOffline(true);
  await expect
    .poll(() => page.evaluate(() => (window as any).audioContexts[0].state))
    .toBe('suspended');
  await page.context().setOffline(false);
  await expect(page.getByText('Link established', { exact: true })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => (window as any).audioContexts[0].state))
    .toBe('running');
  await page.locator('.sound-controls > summary').click();
  await test.step('mute after recovery', async () => {
    await page.getByRole('button', { name: 'Mute sound' }).click();
  });
  await expect
    .poll(() => page.evaluate(() => (window as any).audioContexts[0].state))
    .toBe('suspended');
  await test.step('reload with persisted mute', async () => {
    await page.reload();
  });
  await page.locator('.sound-controls > summary').click();
  await expect(page.getByLabel('Music volume')).toHaveValue('0.2');
  await expect(page.getByLabel('Effects volume')).toHaveValue('0.4');
  await expect(page.getByRole('button', { name: 'Enable sound', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
  await mkdir('docs/audio', { recursive: true });
  await writeFile(
    'docs/audio/browser-validation.json',
    await format(JSON.stringify({ requests: requests.map((x) => new URL(x).pathname), errors }), {
      parser: 'json',
    }),
  );
});

for (const allowed of [true, false]) {
  test(`music attempts page-load playback: autoplay ${allowed ? 'permitted' : 'blocked'}`, async ({
    browser,
    baseURL,
  }) => {
    const controlled = await browser.browserType().launch({
      ...(process.env.TIMEFOLD_CHROMIUM_PATH
        ? { executablePath: process.env.TIMEFOLD_CHROMIUM_PATH }
        : {}),
      args: [
        `--autoplay-policy=${allowed ? 'no-user-gesture-required' : 'document-user-activation-required'}`,
      ],
    });
    try {
      const context = await controlled.newContext();
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      const withoutGesture = async (expression: string) =>
        (
          await cdp.send('Runtime.evaluate', {
            expression,
            returnByValue: true,
            userGesture: false,
          })
        ).result.value;
      const tracks: string[] = [];
      page.on('request', (r) => {
        if (r.url().endsWith('/licensed/descent.mp3')) tracks.push(r.url());
      });
      await page.addInitScript(() => {
        const Original = window.AudioContext;
        (window as any).audioContexts = [];
        window.AudioContext = class extends Original {
          constructor(options?: AudioContextOptions) {
            super(options);
            (window as any).audioContexts.push(this);
          }
        };
      });
      await page.goto(baseURL!);
      await expect.poll(() => withoutGesture('window.audioContexts.length')).toBe(1);
      if (!allowed) {
        expect(await withoutGesture('window.audioContexts[0].state')).toBe('suspended');
        expect(tracks).toHaveLength(0);
        await page.getByRole('button', { name: 'Skip introduction' }).click();
      }
      await expect.poll(() => tracks.length).toBe(1);
      await expect.poll(() => withoutGesture('window.audioContexts[0].state')).toBe('running');
      expect(await withoutGesture('navigator.userActivation.hasBeenActive')).toBe(!allowed);
    } finally {
      await controlled.close();
    }
  });
}
test('sound failure is recoverable and never blocks room entry', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
  });
  await page.goto('/');
  await page.locator('#opening-guide .sound-controls > summary').click();
  await expect(page.locator('.sound-panel p[role=status]')).toContainText('Audio could not start');
  await page.getByRole('button', { name: 'Skip introduction' }).click();
  await page.getByRole('button', { name: 'Entry', exact: true }).click();
  await page.getByLabel('Your name', { exact: true }).fill('Silent player');
  await page.getByRole('button', { name: 'Create a room', exact: true }).click();
  await expect(page.getByTestId('room-code')).toBeVisible();
});

test('sound settings remain visible and operable in the guide and on narrow phones', async ({
  browser,
}) => {
  for (const width of [320, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.goto('/');
      for (const inGuide of [true, false]) {
        await page.locator('.sound-controls > summary').click();
        const panel = page.locator('.sound-panel');
        const rect = (await panel.boundingBox())!;
        expect(rect.x).toBeGreaterThanOrEqual(0);
        expect(rect.x + rect.width).toBeLessThanOrEqual(width);
        expect(rect.y).toBeGreaterThanOrEqual(0);
        expect(rect.y + rect.height).toBeLessThanOrEqual(844);
        await page.getByLabel('Music volume').fill('0.33');
        await expect(page.getByLabel('Music volume')).toHaveValue('0.33');
        await page
          .getByRole('button', { name: inGuide ? 'Mute sound' : 'Enable sound', exact: true })
          .click();
        await expect(
          page.getByRole('button', { name: inGuide ? 'Enable sound' : 'Mute sound', exact: true }),
        ).toBeVisible();
        await page.locator('.sound-controls > summary').click();
        if (inGuide) await page.getByRole('button', { name: 'Skip introduction' }).click();
      }
    } finally {
      await context.close();
    }
  }
});
