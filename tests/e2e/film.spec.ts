import { test, expect, type Page } from '@playwright/test';

async function playing(page: Page, scene: string, width = 1920) {
  const film = page.locator('.film-backdrop');
  await expect(film).toHaveAttribute('data-film', scene);
  await expect(film).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('video')).toHaveCount(1);
  await expect(page.locator('video')).toHaveAttribute(
    'src',
    `/motion/${scene}-${width === 720 ? 'phone' : 'desktop'}.mp4`,
  );
  await expect
    .poll(() =>
      page
        .locator('video')
        .evaluate(
          (v: HTMLVideoElement, expectedWidth) =>
            !v.paused && v.muted && v.loop && v.videoWidth === expectedWidth && v.currentTime > 0.1,
          width,
        ),
    )
    .toBe(true);
}

test('films: chapters, home, entry and Settings select and decode their own shots', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await playing(page, 'opening-1986');
  for (const [label, scene] of [
    ['Chapter 2: How to play', 'opening-2026'],
    ['Chapter 3: Stay connected', 'opening-2066'],
  ]) {
    await page.getByRole('button', { name: label }).click();
    await playing(page, scene);
  }
  await page.getByRole('button', { name: 'Skip introduction' }).click();
  await playing(page, 'home');
  // Verify the decoded pixels change, not just the video's clock or CSS state.
  const changed = await page.locator('video').evaluate(async (video: HTMLVideoElement) => {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 54;
    const ctx = canvas.getContext('2d')!;
    const sample = () => {
      ctx.drawImage(video, 0, 0, 96, 54);
      return ctx.getImageData(0, 0, 96, 54).data;
    };
    const before = sample();
    await new Promise((resolve) => setTimeout(resolve, 900));
    const after = sample();
    return after.reduce((sum, value, i) => sum + Math.abs(value - before[i]), 0) / after.length;
  });
  expect(changed).toBeGreaterThan(0.3);
  // Rapid source replacements must not let an obsolete play() rejection hide the new film.
  for (let i = 0; i < 4; i++) await page.locator('.sound-controls > summary').click();
  await playing(page, 'home');
  await page.locator('.sound-controls > summary').click();
  await playing(page, 'settings');
  await page.locator('.sound-controls > summary').click();
  await page.getByRole('button', { name: 'Entry', exact: true }).click();
  await page.getByLabel('Your name', { exact: true }).scrollIntoViewIfNeeded();
  await playing(page, 'create');
  await page.getByRole('button', { name: 'Join room', exact: true }).click();
  await playing(page, 'join');
  expect(errors).toEqual([]);
});

test('films: portrait encoding, hidden-tab suspension and persisted Still Scene', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript(() => localStorage.setItem('timefold.opening.v1', 'true'));
  const page = await context.newPage();
  try {
    await page.goto('/');
    await playing(page, 'home', 720);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect
      .poll(() => page.locator('video').evaluate((v: HTMLVideoElement) => v.paused))
      .toBe(true);
    const time = await page.locator('video').evaluate((v: HTMLVideoElement) => v.currentTime);
    await page.waitForTimeout(300);
    expect(await page.locator('video').evaluate((v: HTMLVideoElement) => v.currentTime)).toBe(time);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await playing(page, 'home', 720);
    await page.locator('.sound-controls > summary').click();
    await page.getByRole('checkbox', { name: /^Still scene/ }).check();
    await expect(page.locator('video')).not.toHaveAttribute('src');
    const requests: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('/motion/')) requests.push(r.url());
    });
    await page.reload();
    await page.locator('.sound-controls > summary').click();
    await expect(page.getByRole('checkbox', { name: /^Still scene/ })).toBeChecked();
    await expect(page.locator('.film-backdrop')).toHaveAttribute('data-motion', 'off');
    await page.waitForTimeout(300);
    expect(requests).toEqual([]);
    await page.getByRole('checkbox', { name: /^Still scene/ }).uncheck();
    await page.locator('.sound-controls > summary').click();
    await playing(page, 'home', 720);
  } finally {
    await context.close();
  }
});

test('films: reduced motion makes no movie requests and failed playback leaves entry usable', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/motion/')) requests.push(r.url());
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.film-backdrop')).toHaveAttribute('data-motion', 'off');
  await page.getByRole('button', { name: 'Chapter 2: How to play' }).click();
  await page.getByRole('button', { name: 'Skip introduction' }).click();
  expect(requests).toEqual([]);
  await page.evaluate(() => {
    const original = HTMLMediaElement.prototype.play;
    (window as any).restoreVideoPlay = () => {
      HTMLMediaElement.prototype.play = original;
    };
    HTMLMediaElement.prototype.play = function () {
      return this instanceof HTMLVideoElement
        ? Promise.reject(new DOMException('Unavailable', 'NotSupportedError'))
        : original.call(this);
    };
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('video')).toHaveAttribute('src', /\.mp4$/);
  await expect(page.locator('.film-backdrop')).toHaveAttribute('data-ready', 'false');
  await page.getByRole('button', { name: 'Entry', exact: true }).click();
  await page.getByLabel('Your name', { exact: true }).fill('Film fallback');
  await page.getByRole('button', { name: 'Create a room', exact: true }).click();
  await expect(page.getByTestId('room-code')).toBeVisible();
  await page.evaluate(() => {
    (window as any).restoreVideoPlay();
    window.dispatchEvent(new Event('online'));
  });
  await playing(page, 'lobby');
});
