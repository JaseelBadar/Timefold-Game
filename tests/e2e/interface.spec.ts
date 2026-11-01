import { viewportFits } from './guide-helpers';
import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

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
      expect(await page.evaluate(() => document.fonts.check('16px "Newsreader"'))).toBe(true);
      expect(await page.evaluate(() => document.fonts.check('16px "Oxanium"'))).toBe(true);
      expect(
        await page
          .locator('.sound-controls > summary')
          .evaluate((el) => getComputedStyle(el).fontFamily),
      ).toContain('Oxanium');
      await expect(page.locator('main')).toBeHidden();
      expect(
        await page
          .locator('.opening-description')
          .evaluate((el) => getComputedStyle(el).fontFamily),
      ).toContain('Newsreader');
      expect(await viewportFits(page)).toBe(true);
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
      await page.getByRole('button', { name: 'Entry', exact: true }).click();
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
      expect(await viewportFits(page)).toBe(true);
      await page.getByRole('button', { name: 'Leave room', exact: true }).click();
    } finally {
      await context.close();
    }
  }
});

test('interface: dismissible equipment, code-only clipboard, launch reasons and fitted puzzle cases', async ({
  browser,
}) => {
  test.setTimeout(90000);
  const hostContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const guestContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const host = await hostContext.newPage(),
    guest = await guestContext.newPage();
  const evidence = 'docs/interface/evidence/instruments';
  await mkdir(evidence, { recursive: true });
  try {
    await host.goto('/');
    await host.locator('.opening-copy').screenshot({ path: `${evidence}/chapter-desktop.png` });
    await host.setViewportSize({ width: 1440, height: 600 });
    await host.locator('.sound-controls > summary').click();
    await expect(host.locator('.sound-controls')).toHaveAttribute('open', '');
    await host
      .locator('.sound-panel')
      .evaluate((el) => el.dispatchEvent(new Event('scroll', { bubbles: false })));
    await expect(host.locator('.sound-controls')).toHaveAttribute('open', '');
    await host.locator('.opening-chapter').evaluate((el) => el.scrollBy(0, 80));
    await expect(host.locator('.sound-controls')).not.toHaveAttribute('open');
    await host.locator('.sound-controls > summary').click();
    await host.getByRole('button', { name: 'Skip introduction' }).click();
    await expect(host.locator('.sound-controls')).not.toHaveAttribute('open');
    await host.setViewportSize({ width: 1440, height: 1000 });
    await host.getByRole('button', { name: 'Archive', exact: true }).click();
    await host.locator('footer').screenshot({ path: `${evidence}/footer-desktop.png` });
    await host.getByRole('button', { name: 'Home', exact: true }).click();
    expect(await host.locator('main').evaluate((el) => getComputedStyle(el).cursor)).toContain(
      'cursor.svg',
    );
    expect(await host.evaluate(() => getComputedStyle(document.documentElement).cursor)).toContain(
      'cursor.svg',
    );
    await host.locator('.sound-controls > summary').click();
    await host.getByRole('button', { name: 'Entry', exact: true }).click();
    await expect(host.locator('.sound-controls')).not.toHaveAttribute('open');
    await host.getByRole('button', { name: 'Entry', exact: true }).click();
    await host.getByLabel('Your name', { exact: true }).fill('Ada');
    await host.getByRole('button', { name: 'Create a room', exact: true }).click();
    const code = (await host.getByTestId('room-code').innerText()).trim();
    await expect(host.locator('#launch-status')).toContainText('One more voice is needed');
    await expect(host.getByRole('button', { name: 'Begin experiment' })).toHaveAttribute(
      'aria-describedby',
      'launch-status',
    );
    await host.getByRole('button', { name: 'Copy room code', exact: true }).click();
    await expect(host.locator('.copy-status')).toHaveText('Room code copied');
    expect(await host.evaluate(() => navigator.clipboard.readText())).toBe(code);
    await host.locator('.lobby-controls').screenshot({ path: `${evidence}/launch-desktop.png` });
    await host.locator('.room-actions').screenshot({ path: `${evidence}/channel-desktop.png` });
    await guest.goto(`/?room=${code}`);
    await guest.getByRole('button', { name: 'Entry', exact: true }).click();
    await guest.getByLabel('Your name', { exact: true }).fill('Lin');
    await guest.getByRole('button', { name: 'Enter room', exact: true }).click();
    await expect(host.locator('#launch-status')).toContainText('Waiting for you and Lin');
    await host.getByRole('button', { name: 'I am ready', exact: true }).click();
    await expect(host.locator('#launch-status')).toContainText('Waiting for Lin');
    await guest.getByRole('button', { name: 'I am ready', exact: true }).click();
    await expect(host.locator('#launch-status')).toContainText('Every voice is accounted for');
    await guest.locator('.lobby-controls').screenshot({ path: `${evidence}/launch-phone.png` });
    await host.getByRole('button', { name: 'Begin experiment' }).click();
    await expect(host.locator('.progress .current')).toContainText('Power');
    const focusHeading = guest.locator('[data-stage-focus]').first();
    await expect(focusHeading).toBeVisible();
    await expect
      .poll(async () => (await focusHeading.boundingBox())!.y)
      .toBeGreaterThanOrEqual((await guest.locator('.room-actions').boundingBox())!.height);
    await host.locator('.progress').screenshot({ path: `${evidence}/stages-desktop.png` });
    await host.locator('.station').screenshot({ path: `${evidence}/station-desktop.png` });
    await guest.screenshot({ path: `${evidence}/station-phone.png`, fullPage: true });
    await guest.getByRole('button', { name: 'Recovery', exact: true }).click();
    await guest.locator('.settings > summary').click();
    await guest.locator('.settings').screenshot({ path: `${evidence}/recovery-phone.png` });
    await guest.getByRole('button', { name: 'Archive', exact: true }).click();
    await guest.locator('footer').screenshot({ path: `${evidence}/footer-phone.png` });
    expect(await viewportFits(host)).toBe(true);
    expect(await viewportFits(guest)).toBe(true);
  } finally {
    await hostContext.close();
    await guestContext.close();
  }
});
