import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { format } from 'prettier';
import { skipOpening } from './guide-helpers';

test('spatial presentation: input-driven depth, still mode, idle and frame budget', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const stage = page.locator('.opening-scene .scene-stage');
  await stage.locator('img').evaluate((el: HTMLImageElement) => el.decode());
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5);
  await expect
    .poll(() => stage.evaluate((el) => el.style.getPropertyValue('--scene-x')))
    .not.toBe('');
  // Verify visible picture movement, not merely custom-property writes.
  await expect
    .poll(() =>
      stage.locator('.scene-world').evaluate((el) => {
        const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        return Math.abs(matrix.m41);
      }),
    )
    .toBeGreaterThan(2);
  const result = await stage.evaluate(async (el) => {
    const rect = el.getBoundingClientRect();
    const samples: number[] = [];
    const tasks: number[] = [];
    const observer = new PerformanceObserver((list) =>
      tasks.push(...list.getEntries().map((e) => e.duration)),
    );
    observer.observe({ type: 'longtask', buffered: false });
    let previous = performance.now();
    await new Promise<void>((resolve) => {
      let i = 0;
      function sample(now: number) {
        samples.push(now - previous);
        previous = now;
        el.dispatchEvent(
          new PointerEvent('pointermove', {
            pointerType: 'mouse',
            clientX: rect.x + rect.width * (0.5 + Math.sin(i / 15) * 0.35),
            clientY: rect.y + rect.height * (0.5 + Math.cos(i / 15) * 0.3),
          }),
        );
        if (++i < 120) requestAnimationFrame(sample);
        else resolve();
      }
      requestAnimationFrame(sample);
    });
    observer.disconnect();
    const sorted = samples.slice(5).sort((a, b) => a - b);
    return {
      frames: sorted.length,
      p95Ms: sorted[Math.floor(sorted.length * 0.95)],
      maxMs: Math.max(...sorted),
      over25: sorted.filter((n) => n > 25).length,
      longTasks: tasks,
    };
  });
  await page.mouse.move(0, 0);
  await expect.poll(() => stage.evaluate((el) => el.style.getPropertyValue('--scene-x'))).toBe('');
  await expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length),
    )
    .toBeGreaterThan(0);
  await page.locator('#opening-guide .sound-controls > summary').click();
  await page
    .locator('#opening-guide')
    .getByRole('checkbox', { name: /^Still scene/ })
    .check();
  await page.locator('#opening-guide .sound-controls > summary').click();
  expect(
    await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === 'running').length,
    ),
  ).toBe(0);
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5);
  expect(await stage.evaluate((el) => el.style.getPropertyValue('--scene-x'))).toBe('');
  await page.reload();
  await page.locator('#opening-guide .sound-controls > summary').click();
  await expect(
    page.locator('#opening-guide').getByRole('checkbox', { name: /^Still scene/ }),
  ).toBeChecked();
  await page
    .locator('#opening-guide')
    .getByRole('checkbox', { name: /^Still scene/ })
    .uncheck();
  await page.locator('#opening-guide .sound-controls > summary').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.6);
  expect(await stage.evaluate((el) => el.style.getPropertyValue('--scene-x'))).toBe('');
  expect(await stage.locator('.scene-world').evaluate((el) => getComputedStyle(el).transform)).toBe(
    'none',
  );
  await mkdir('docs/design/evidence/spatial', { recursive: true });
  await writeFile(
    'docs/design/evidence/spatial/depth-performance.json',
    await format(
      JSON.stringify({
        ...result,
        scope:
          'Local headless Chromium, decoded artwork, scripted pointer motion; not a physical-device guarantee.',
        stillSceneAnimations: 0,
      }),
      { parser: 'json' },
    ),
  );
  // A generous automated regression ceiling; report the measured 60 Hz target
  // separately instead of treating shared-runner scheduling as a device promise.
  expect(result.p95Ms).toBeLessThan(35);
});

test('spatial presentation: touch remains still and narrow controls stay inside the viewport', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 800 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  try {
    await page.goto('/');
    const stage = page.locator('.opening-scene .scene-stage');
    await stage.dispatchEvent('pointermove', { pointerType: 'touch', clientX: 200, clientY: 200 });
    expect(await stage.evaluate((el) => el.style.getPropertyValue('--scene-x'))).toBe('');
    await skipOpening(page);
    await page.getByRole('button', { name: 'Entry', exact: true }).click();
    await expect(page.getByLabel('Your name', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  } finally {
    await context.close();
  }
});
