import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('viewport console: phone reading turns reach every control without wheel scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/');
  const guide = page.locator('#opening-guide');
  await expect(guide).toBeVisible();
  for (let turn = 0; turn < 8; turn++) {
    const next = guide.getByRole('button', { name: 'Next', exact: true });
    if (!(await next.isVisible()) || (await next.isDisabled())) break;
    await next.click();
    await page.waitForTimeout(50);
  }
  await expect(guide.getByRole('button', { name: 'Continue', exact: true })).toBeInViewport();
  await guide.getByRole('button', { name: 'Inspect era', exact: true }).click();
  for (const [chapter, year] of [
    ['Chapter 1: The premise', 1986],
    ['Chapter 2: How to play', 2026],
    ['Chapter 3: Stay connected', 2066],
  ] as const) {
    await guide.getByRole('button', { name: chapter }).click();
    const scene = guide.locator('.diorama');
    await expect(scene).toHaveAttribute('data-year', String(year));
    await scene.getByRole('button', { name: 'Inspect optical lens' }).click();
    await expect(scene.locator('.inspection-caption')).toBeVisible();
  }
  await guide.getByRole('button', { name: 'Skip introduction' }).click();
  await page.getByRole('button', { name: 'Entry', exact: true }).click();
  await page.getByLabel('Your name', { exact: true }).fill('Viewport explorer');
  await page.getByRole('button', { name: 'Create a room', exact: true }).click();
  await expect(page.getByTestId('room-code')).toBeVisible();
  const screens = page.getByRole('navigation', { name: 'Game screens' });
  await expect(page.locator('.app-shell')).toHaveAttribute('data-console', 'preparation');
  await expect(screens.getByRole('button', { name: 'Next', exact: true })).toBeVisible();
  for (let turn = 0; turn < 10; turn++) {
    const next = screens.getByRole('button', { name: 'Next', exact: true });
    if (!(await next.isVisible()) || (await next.isDisabled())) break;
    await next.click();
    await page.waitForTimeout(50);
  }
  await expect(page.getByRole('button', { name: 'I am ready', exact: true })).toBeInViewport();
  await expect(page.locator('#launch-status')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(700);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await mkdir('docs/interface/evidence/viewport', { recursive: true });
  await page.screenshot({ path: 'docs/interface/evidence/viewport/preparation-phone.png' });
  await screens.getByRole('button', { name: 'Crew', exact: true }).click();
  await page.screenshot({ path: 'docs/interface/evidence/viewport/crew-phone.png' });
});
