import { test, expect } from '@playwright/test';

test('interface: isolated chapters, loaded body font, Settings comfort control and navigation icons', async ({
  browser,
}) => {
  test.setTimeout(60000);
  for (const width of [1440, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 } });
    const page = await context.newPage();
    try {
      await page.goto('/');
      await expect(page.locator('#opening-guide')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.fonts.check('16px "IBM Plex Sans"'))).toBe(true);
      await expect(page.locator('main')).toBeHidden();
      expect(
        await page
          .locator('.opening-description')
          .evaluate((el) => getComputedStyle(el).fontFamily),
      ).toContain('IBM Plex Sans');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.locator('#opening-guide .sound-controls > summary').click();
      const comfort = page.getByRole('checkbox', { name: /^Still scene/ });
      await expect(comfort).toHaveCount(1);
      await expect(
        page.locator('.sound-panel').getByRole('checkbox', { name: /^Still scene/ }),
      ).toBeVisible();
      await comfort.check();
      await expect(page.locator('.film-backdrop')).toHaveAttribute('data-motion', 'off');
      await page.locator('#opening-guide .sound-controls > summary').click();
      await page.getByRole('button', { name: 'Skip introduction' }).click();
      await expect(page.locator('main')).toBeVisible();
      await expect(page.locator('.facts')).not.toContainText(/minutes|NO ACCOUNT/);
      await expect(page.locator('.facts .game-icon')).toHaveCount(3);
      await page.getByLabel('Your name', { exact: true }).fill('Interface explorer');
      await page.getByRole('button', { name: 'Create a room', exact: true }).click();
      await expect(page.getByTestId('room-code')).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'How to play', exact: true }).locator('svg'),
      ).toHaveCount(1);
      await expect(
        page.getByRole('button', { name: 'Leave room', exact: true }).locator('svg'),
      ).toHaveCount(1);
      await expect(page.locator('.sound-controls > summary svg')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.getByRole('button', { name: 'Leave room', exact: true }).click();
    } finally {
      await context.close();
    }
  }
});
