import { test, expect, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { format } from 'prettier';

const out = 'docs/design/evidence/spatial';
async function audit(page: Page, name: string) {
  const result = await page.evaluate(async () => {
    const r = await (window as any).axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
    });
    return { violations: r.violations, passes: r.passes.length };
  });
  await writeFile(
    `${out}/accessibility-${name}.json`,
    await format(JSON.stringify(result), { parser: 'json' }),
  );
  expect(result.violations).toEqual([]);
}

for (const [device, width, height] of [
  ['desktop', 1440, 1000],
  ['mobile', 390, 844],
] as const) {
  test(`opening: ${device} chapters, accessibility, skip, remember and replay`, async ({
    browser,
  }) => {
    await mkdir(out, { recursive: true });
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await context.addInitScript({ path: 'node_modules/axe-core/axe.min.js' });
    try {
      await page.goto('/');
      const dialog = page.getByRole('dialog', { name: /You can hear them/ });
      await expect(dialog).toBeVisible();
      await expect(page.locator('#opening-title')).toBeFocused();
      await page.evaluate(() => document.fonts.ready);
      for (let chapter = 1; chapter <= 3; chapter++) {
        await page.locator('.opening-scene img').evaluate((el: HTMLImageElement) => el.decode());
        await expect(page.locator('#opening-title')).toBeFocused();
        expect(
          await page.locator('#opening-guide').evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBe(true);
        expect(
          await page
            .locator('.opening-chapter')
            .evaluate((el) => getComputedStyle(el).animationName),
        ).toBe('none');
        // The modal traps both directions of keyboard navigation.
        await page.locator('#opening-title').press('Shift+Tab');
        expect(await page.evaluate(() => !!document.activeElement?.closest('#opening-guide'))).toBe(
          true,
        );
        await page.locator('#opening-title').focus();
        await page.locator('#opening-guide').evaluate((el) => el.scrollTo({ top: 0 }));
        await page.screenshot({ path: `${out}/opening-${chapter}-${device}.png` });
        if (device === 'mobile') {
          await page
            .locator('#opening-guide')
            .evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
          await page.screenshot({ path: `${out}/opening-${chapter}-mobile-reading.png` });
        }
        await audit(page, `opening-${chapter}-${device}`);
        if (chapter < 3) await page.getByRole('button', { name: 'Continue', exact: true }).click();
      }
      await expect(page.locator('#opening-description')).toContainText('Relay');
      await page.getByRole('button', { name: 'Find your people', exact: true }).click();
      await expect(page.locator('#opening-guide')).not.toBeVisible();
      await expect(page.getByRole('button', { name: 'How to play', exact: true })).toBeFocused();
      await page.screenshot({ path: `${out}/landing-${device}.png`, fullPage: true });
      await page.reload();
      await expect(page.locator('#opening-guide')).not.toBeVisible();
      await page.getByRole('button', { name: 'How to play', exact: true }).click();
      await expect(page.locator('#opening-title')).toHaveText(/You can hear them/);
      await page.getByRole('button', { name: 'Chapter 2: How to play' }).click();
      await expect(page.locator('#opening-description')).toContainText(
        'Every breakthrough belongs to the whole crew',
      );
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'How to play', exact: true })).toBeFocused();
      await page.getByRole('button', { name: 'How to play', exact: true }).click();
      await page.getByRole('button', { name: 'Skip introduction' }).click();
      await expect(page.locator('#opening-guide')).not.toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test('opening: invitation and reconnect bypass; help preserves live room and Relay draft', async ({
  browser,
}) => {
  const aContext = await browser.newContext();
  const bContext = await browser.newContext();
  const a = await aContext.newPage(),
    b = await bContext.newPage();
  try {
    await a.goto('/');
    await a.getByRole('button', { name: 'Skip introduction' }).click();
    await a.getByRole('button', { name: 'Entry', exact: true }).click();
    await a.getByLabel('Your name', { exact: true }).fill('Ada');
    await a.getByRole('button', { name: 'Create a room', exact: true }).click();
    await expect(a.getByText('Link established', { exact: true })).toBeVisible();
    const code = (await a.getByTestId('room-code').innerText()).trim();
    await b.goto('/?room=' + code);
    await expect(b.locator('#opening-guide')).not.toBeVisible();
    await expect(b.getByLabel('Room code', { exact: true })).toHaveValue(code);
    await b.getByRole('button', { name: 'Entry', exact: true }).click();
    await b.getByLabel('Your name', { exact: true }).fill('Lin');
    await b.getByRole('button', { name: 'Enter room', exact: true }).click();
    await expect(b.getByText('Link established', { exact: true })).toBeVisible();
    for (const p of [a, b])
      await p.getByRole('button', { name: 'I am ready', exact: true }).click();
    await a.getByRole('button', { name: 'Begin experiment' }).click();
    await a.getByRole('button', { name: 'Open relay', exact: true }).click();
    await a.getByLabel('Message to the other years').fill('An unfinished thought');
    await a.keyboard.press('Escape');
    await expect(a.getByRole('button', { name: 'Open relay', exact: true })).toBeFocused();
    const before = await a.locator('.station').innerText();
    const help = a.getByRole('button', { name: 'How to play', exact: true });
    // Establish the keyboard starting viewport before recording it. Focus/press
    // may scroll an offscreen masthead on a later rendering step on Linux.
    await help.scrollIntoViewIfNeeded();
    await help.focus();
    await expect(help).toBeInViewport();
    const scroll = await a.evaluate(() => scrollY);
    await help.press('Enter');
    await expect(a.locator('#opening-guide')).toBeVisible();
    await expect(a.locator('.opening-reassurance')).toContainText('Help keeps the room running');
    await a.keyboard.press('Escape');
    await expect(a.locator('#opening-guide')).not.toBeVisible();
    await expect(a.getByRole('button', { name: 'How to play', exact: true })).toBeFocused();
    expect(await a.locator('.station').innerText()).toBe(before);
    await expect.poll(() => a.evaluate(() => scrollY)).toBe(scroll);
    await expect(a.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
    await a.getByRole('button', { name: 'Open relay', exact: true }).click();
    await expect(a.getByLabel('Message to the other years')).toHaveValue('An unfinished thought');
    await a.keyboard.press('Escape');
    await a.evaluate(() => localStorage.removeItem('timefold.opening.v1'));
    await a.reload();
    await expect(a.getByText('Link established', { exact: true })).toBeVisible();
    await expect(a.locator('#opening-guide')).not.toBeVisible();
    await expect(a.getByTestId('room-code')).toHaveText(code);
  } finally {
    await aContext.close();
    await bContext.close();
  }
});

test('opening: narrow layouts and unavailable preference storage remain usable', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 700 } });
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage unavailable');
      },
    });
  });
  const page = await context.newPage();
  try {
    await page.goto('/');
    await expect(page.locator('#opening-guide')).toBeVisible();
    for (const width of [320, 768, 1024]) {
      await page.setViewportSize({ width, height: 700 });
      expect(
        await page.locator('#opening-guide').evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await page.getByRole('button', { name: 'Chapter 3: Stay connected' }).click();
      await expect(
        page.getByRole('button', { name: 'Find your people', exact: true }),
      ).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('#opening-guide')).not.toBeVisible();
    await page.getByRole('button', { name: 'How to play', exact: true }).click();
    await expect(page.locator('#opening-guide')).toBeVisible();
  } finally {
    await context.close();
  }
});
