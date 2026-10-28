import { chromium } from '@playwright/test';
import { mkdir, writeFile, readdir, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.DIORAMA_URL || 'http://127.0.0.1:5174';
const out = 'docs/design/evidence/diorama-interface';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.TIMEFOLD_CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const evidence = { browser: await browser.version(), base, results: [], assets: [] };
for (const size of [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => requests.push(r.url()));
  await page.goto(base + '/proof.html');
  await page.locator('.loading').waitFor({ state: 'detached' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}/${size.name}-1986.png`, fullPage: true });
  await page.getByRole('button', { name: 'Current', exact: true }).click();
  await page.getByRole('button', { name: /^2066/ }).click();
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `${out}/${size.name}-2066-dark.png`, fullPage: true });
  await page.getByRole('button', { name: 'Upper', exact: true }).click();
  assert.equal(await page.locator('.room-frame').getAttribute('data-powered'), 'false');
  await page.getByRole('button', { name: /^1986/ }).click();
  await page.getByRole('button', { name: 'C', exact: true }).click();
  await page.getByRole('button', { name: /^2066/ }).click();
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `${out}/${size.name}-2066-lit.png`, fullPage: true });
  assert.equal(await page.locator('.room-frame').getAttribute('data-powered'), 'true');
  await page.getByRole('button', { name: 'Nine covers', exact: true }).click();
  await page.getByRole('button', { name: /^1986/ }).click();
  await page.getByRole('button', { name: 'Cover 3', exact: true }).click();
  await page.getByRole('button', { name: 'Cover 6', exact: true }).click();
  await page.getByRole('button', { name: 'Optics', exact: true }).click();
  await page.getByRole('button', { name: /^2066/ }).click();
  await page.getByRole('button', { name: 'Window', exact: true }).click();
  await page.getByRole('button', { name: 'The door', exact: true }).click();
  await page.getByLabel('Four-digit sequence').fill('1111');
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  assert.match(await page.getByRole('status').innerText(), /does not match/);
  await page.getByLabel('Four-digit sequence').fill('4792');
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  assert.match(await page.getByRole('status').innerText(), /You found each other/);
  await page.screenshot({ path: `${out}/${size.name}-completed.png`, fullPage: true });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  const requestCount = requests.length;
  const frameRuns = [];
  for (let run = 0; run < 3; run++) {
    const frames = page.evaluate(
      () =>
        new Promise((resolve) => {
          const gaps = [];
          let last = performance.now();
          const start = last;
          function frame(now) {
            gaps.push(now - last);
            last = now;
            if (now - start < 2200) requestAnimationFrame(frame);
            else resolve(gaps.slice(1));
          }
          requestAnimationFrame(frame);
        }),
    );
    await page.getByRole('button', { name: /^1986/ }).click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: /^2066/ }).click();
    const gaps = await frames;
    const sorted = [...gaps].sort((a, b) => a - b);
    frameRuns.push({
      frames: gaps.length,
      meanMs: gaps.reduce((a, b) => a + b) / gaps.length,
      p95Ms: sorted[Math.floor(sorted.length * 0.95)],
      over25ms: gaps.filter((x) => x > 25).length,
    });
  }
  assert.equal(requests.length, requestCount, 'No interaction or animation network requests');
  const images = await page.locator('img').evaluateAll((imgs) =>
    imgs.map((i) => ({
      width: i.naturalWidth,
      height: i.naturalHeight,
      loaded: i.complete && i.naturalWidth > 0,
    })),
  );
  assert(images.every((i) => i.loaded));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const duration = await page
    .locator('.layer')
    .first()
    .evaluate((e) => getComputedStyle(e).transitionDuration);
  assert.equal(duration, '0s');
  await page.getByRole('button', { name: 'Begin again' }).click();
  assert.equal(await page.locator('.room-frame').getAttribute('data-powered'), 'false');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.inspector').isVisible(), false);
  assert.equal(
    await page.locator('.notes-toggle').evaluate((e) => e === document.activeElement),
    true,
  );
  await page.getByRole('button', { name: 'Field notes', exact: true }).click();
  assert.equal(await page.locator('.inspector').isVisible(), true);
  const badOrigins = requests.filter((url) => !url.startsWith(base));
  assert.deepEqual(badOrigins, []);
  assert.deepEqual(errors, []);
  evidence.results.push({
    viewport: size,
    frameRuns,
    images,
    errors,
    requests: requests.length,
    requestsDuringAnimation: requests.length - requestCount,
    reducedMotionDuration: duration,
    puzzle:
      'wrong feed, correct feed, bridge, wrong/right cover, lens, wrong/right code, reset passed',
    horizontalOverflow: false,
  });
  await context.close();
}
for (const viewport of [
  { width: 320, height: 568 },
  { width: 844, height: 390 },
]) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  await page.goto(base + '/proof.html');
  await page.locator('.loading').waitFor({ state: 'detached' });
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: 'Current', exact: true }).click();
  await page.getByRole('button', { name: 'C', exact: true }).click();
  assert.equal(
    await page.getByRole('button', { name: 'C', exact: true }).getAttribute('aria-pressed'),
    'true',
  );
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.screenshot({ path: `${out}/compact-${viewport.width}.png`, fullPage: true });
  await page.close();
}
for (const file of await readdir('public/proof', { recursive: true })) {
  const info = await stat('public/proof/' + file);
  if (info.isFile()) evidence.assets.push({ file, bytes: info.size });
}
await writeFile(`${out}/measurements.json`, JSON.stringify(evidence, null, 2) + '\n');
await browser.close();
console.log(JSON.stringify(evidence, null, 2));
