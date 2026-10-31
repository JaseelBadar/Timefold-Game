import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('archive: living triptych, apparatus inspection, phone era selection and Still Scene', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip introduction' }).click();
  await page.getByRole('button', { name: 'Archive', exact: true }).click();
  await expect(page.locator('.archive-record')).toHaveCount(3);
  for (const year of [1986, 2026, 2066]) {
    const record = page.getByRole('article', { name: `${year} archive observation` });
    await expect(record).toBeInViewport();
    await expect
      .poll(() =>
        record.evaluate(
          (el) =>
            el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
        ),
      )
      .toBeGreaterThan(0);
    await record.getByRole('button', { name: 'Inspect optical lens' }).click();
    await expect(record.locator('.inspection-caption')).toBeVisible();
  }
  await expect(page.locator('video')).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  await mkdir('docs/interface/evidence/archive', { recursive: true });
  await page.screenshot({ path: 'docs/interface/evidence/archive/desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const year of [1986, 2026, 2066]) {
    await page
      .getByRole('navigation', { name: 'Archive eras' })
      .getByRole('button', { name: new RegExp(String(year)) })
      .click();
    await expect(page.getByRole('article', { name: `${year} archive observation` })).toBeVisible();
    await expect(page.locator('.archive-record:visible')).toHaveCount(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.screenshot({ path: 'docs/interface/evidence/archive/phone.png' });
  await page.locator('.sound-controls > summary').click();
  await page.getByRole('checkbox', { name: /^Still scene/ }).check();
  await page.locator('.sound-controls > summary').click();
  expect(
    await page
      .locator('.archive-gallery')
      .evaluate(
        (el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
      ),
  ).toBe(0);
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await expect(page.locator('.archive-record')).toHaveCount(0);
});
