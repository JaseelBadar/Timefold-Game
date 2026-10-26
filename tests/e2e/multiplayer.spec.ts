import { test, expect, type Page, type Browser, type BrowserContext } from '@playwright/test';
async function create(p: Page) {
  await p.goto('/');
  await p.getByLabel('Your name', { exact: true }).fill('Ada');
  await p.getByRole('button', { name: 'Create a room', exact: true }).click();
  await expect(p.getByText('Link established', { exact: true })).toBeVisible();
  return (await p.getByTestId('room-code').innerText()).trim();
}
async function join(p: Page, code: string, name: string) {
  await p.goto(`/?room=${code}`);
  await p.getByLabel('Your name', { exact: true }).fill(name);
  await p.getByRole('button', { name: 'Enter room', exact: true }).click();
  await expect(p.getByText('Link established', { exact: true })).toBeVisible();
}
async function party(browser: Browser, count = 2, mobile = false) {
  const contexts: BrowserContext[] = [],
    pages: Page[] = [];
  for (let i = 0; i < count; i++) {
    const c = await browser.newContext(
      i === count - 1 && mobile
        ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
        : {},
    );
    contexts.push(c);
    pages.push(await c.newPage());
  }
  const code = await create(pages[0]);
  for (let i = 1; i < count; i++) await join(pages[i], code, ['Ada', 'Lin', 'Sam'][i]);
  for (const p of pages) await p.getByRole('button', { name: 'I am ready', exact: true }).click();
  await pages[0].getByRole('button', { name: 'Begin experiment' }).click();
  for (const p of pages)
    await expect(
      p.getByRole('heading', { name: 'Wake the room', exact: true }).first(),
    ).toBeVisible();
  return { contexts, pages, code };
}
async function finish(pages: Page[]) {
  const [past, middle] = pages,
    future = pages.at(-1)!;
  await past.getByRole('button', { name: 'Connect feed C', exact: true }).click();
  await middle.getByRole('button', { name: 'UPPER', exact: true }).click();
  for (const p of pages)
    await expect(
      p.getByRole('heading', { name: 'Make a window', exact: true }).first(),
    ).toBeVisible();
  await past
    .getByRole('button', { name: 'Middle row, right column, removable', exact: true })
    .click();
  await middle.getByRole('button', { name: 'WINDOW', exact: true }).click();
  for (const p of pages)
    await expect(
      p.getByRole('heading', { name: 'Read the light', exact: true }).first(),
    ).toBeVisible();
  await future.getByLabel('Four-digit sequence').fill('4792');
  await future.getByRole('button', { name: 'Test sequence', exact: true }).click();
  for (const p of pages)
    await p.getByRole('button', { name: 'Stand at the door', exact: true }).click();
  for (const p of pages)
    await expect(
      p.getByRole('heading', { name: 'You found each other', exact: true }),
    ).toBeVisible();
}
for (const count of [2, 3])
  test(`${count} independent browsers finish and unanimously replay`, async ({ browser }) => {
    const { contexts, pages } = await party(browser, count);
    try {
      await finish(pages);
      await pages[0]
        .getByRole('button', { name: 'Swap years and play again', exact: true })
        .click();
      await expect(
        pages[1].getByRole('heading', { name: 'You found each other', exact: true }),
      ).toBeVisible();
      for (const p of pages.slice(1))
        await p.getByRole('button', { name: 'Swap years and play again', exact: true }).click();
      for (const p of pages)
        await expect(p.getByRole('button', { name: 'I am ready', exact: true })).toBeVisible();
      await expect(
        pages[0].getByTestId(count === 2 ? 'timeline-2066' : 'timeline-2026'),
      ).toContainText('Ada');
    } finally {
      for (const c of contexts) await c.close();
    }
  });
test('private clues, text-only relay, wrong inputs, late join and mobile completion', async ({
  browser,
}) => {
  const { contexts, pages, code } = await party(browser, 2, true);
  const [past, future] = pages;
  const extra = await browser.newContext();
  const stranger = await extra.newPage();
  try {
    await expect(past.locator('.discovery')).toHaveCount(0);
    await expect(future.locator('.routing')).toHaveCount(0);
    await future.getByRole('button', { name: /Open relay/ }).click();
    await future.getByLabel('Message to the other years').fill('<b>WAVE and UPPER</b>');
    await future.getByRole('button', { name: 'Send', exact: true }).click();
    await future.getByRole('button', { name: 'Close relay' }).click();
    await past.getByRole('button', { name: /Open relay/ }).click();
    await expect(past.locator('.relay-message p')).toHaveText('<b>WAVE and UPPER</b>');
    expect(await past.locator('.relay-message p b').count()).toBe(0);
    await past.keyboard.press('Escape');
    await expect(past.getByRole('dialog')).not.toBeVisible();
    await stranger.goto(`/?room=${code}`);
    await stranger.getByLabel('Your name', { exact: true }).fill('Late');
    await stranger.getByRole('button', { name: 'Enter room', exact: true }).click();
    await expect(stranger.getByRole('alert')).toContainText('already started');
    await past.getByRole('button', { name: 'Connect feed A', exact: true }).click();
    await future.getByRole('button', { name: 'LOWER', exact: true }).click();
    await expect(
      past.getByRole('heading', { name: 'Wake the room', exact: true }).first(),
    ).toBeVisible();
    await finish(pages);
    for (const width of [320, 390, 844]) {
      await future.setViewportSize({ width, height: 844 });
      expect(await future.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  } finally {
    for (const c of [...contexts, extra]) await c.close();
  }
});
test('refresh and offline recovery retain role and controls, require explicit continuation', async ({
  browser,
}) => {
  const { contexts, pages } = await party(browser);
  const [a, b] = pages;
  try {
    await a.getByRole('button', { name: 'Connect feed C', exact: true }).click();
    const id = await a.evaluate(
      () => JSON.parse(sessionStorage.getItem('timefold.session.v1')!).playerId,
    );
    await a.reload();
    await expect(a.getByText('Link established', { exact: true })).toBeVisible();
    expect(
      await a.evaluate(() => JSON.parse(sessionStorage.getItem('timefold.session.v1')!).playerId),
    ).toBe(id);
    await expect(a.getByRole('button', { name: 'Connect feed C', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await a.getByRole('button', { name: 'Continue together', exact: true }).click();
    await contexts[1].setOffline(true);
    await expect(a.getByText('The room is paused.', { exact: true })).toBeVisible();
    await contexts[1].setOffline(false);
    await expect(b.getByText('Link established', { exact: true })).toBeVisible();
    await b.getByRole('button', { name: 'Continue together', exact: true }).click();
    await finish(pages);
  } finally {
    for (const c of contexts) await c.close();
  }
});
test('untimed, deliberate hint reveal, keyboard and 320px reduced motion completion', async ({
  browser,
}) => {
  const ca = await browser.newContext({
      viewport: { width: 320, height: 800 },
      reducedMotion: 'reduce',
    }),
    cb = await browser.newContext();
  const a = await ca.newPage(),
    b = await cb.newPage();
  try {
    const code = await create(a);
    await join(b, code, 'Lin');
    await a.getByLabel('Untimed play', { exact: false }).click();
    await expect(a.getByLabel('Untimed play', { exact: false })).toBeChecked();
    for (const p of [a, b])
      await p.getByRole('button', { name: 'I am ready', exact: true }).click();
    await a.getByRole('button', { name: 'Begin experiment' }).click();
    await expect(a.locator('.timer')).toHaveText('Untimed');
    await expect(a.getByRole('button', { name: 'Need a hint?', exact: true })).toBeEnabled();
    await a.getByRole('button', { name: 'Need a hint?', exact: true }).focus();
    await a.keyboard.press('Enter');
    await expect(b.locator('.hint-panel')).toContainText('2066 can see');
    await a.getByRole('button', { name: 'Another nudge', exact: true }).click();
    await a.getByRole('button', { name: 'Reveal this step’s solution', exact: true }).click();
    await expect(b.locator('.hint-panel')).toContainText('Connect feed C');
    expect(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await finish([a, b]);
  } finally {
    await ca.close();
    await cb.close();
  }
});
test('invalid room, duplicate name and isolated rooms', async ({ browser }) => {
  const ca = await browser.newContext(),
    cb = await browser.newContext(),
    a = await ca.newPage(),
    b = await cb.newPage();
  try {
    const code = await create(a);
    await b.goto('/?room=ZZZZZZZZ');
    await b.getByLabel('Your name', { exact: true }).fill('Ada');
    await b.getByRole('button', { name: 'Enter room', exact: true }).click();
    await expect(b.getByRole('alert')).toContainText(/not found|expired/i);
    await b.getByLabel('Room code', { exact: true }).fill(code);
    await b.getByRole('button', { name: 'Enter room', exact: true }).click();
    await expect(b.getByRole('alert')).toContainText('already in this room');
    await b.getByRole('button', { name: 'Create room', exact: true }).click();
    await b.getByRole('button', { name: 'Create a room', exact: true }).click();
    await expect(b.getByText('Link established', { exact: true })).toBeVisible();
    expect(await b.getByTestId('room-code').innerText()).not.toBe(code);
    await expect(a.getByRole('button', { name: 'Begin experiment' })).toBeDisabled();
  } finally {
    await ca.close();
    await cb.close();
  }
});

test('rendered desktop and phone screens have no overflow or browser errors', async ({
  browser,
}, testInfo) => {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1080 } }),
    phone = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
  const a = await desktop.newPage(),
    b = await phone.newPage();
  const errors: string[] = [];
  for (const p of [a, b]) {
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
  }
  try {
    await a.goto('/');
    await a.evaluate(() => document.fonts.ready);
    await a.screenshot({ path: testInfo.outputPath('landing-desktop.png'), fullPage: true });
    await b.goto('/');
    await b.evaluate(() => document.fonts.ready);
    await b.screenshot({ path: testInfo.outputPath('landing-phone.png'), fullPage: true });
    const code = await create(a);
    await join(b, code, 'Lin');
    await a.screenshot({ path: testInfo.outputPath('lobby-desktop.png'), fullPage: true });
    for (const p of [a, b])
      await p.getByRole('button', { name: 'I am ready', exact: true }).click();
    await a.getByRole('button', { name: 'Begin experiment' }).click();
    await expect(
      b.getByRole('heading', { name: 'Wake the room', exact: true }).first(),
    ).toBeVisible();
    await a.screenshot({ path: testInfo.outputPath('power-desktop.png'), fullPage: true });
    await b.screenshot({ path: testInfo.outputPath('power-phone.png'), fullPage: true });
    await a.getByRole('button', { name: 'Connect feed C', exact: true }).click();
    await b.getByRole('button', { name: 'UPPER', exact: true }).click();
    await expect(
      a.getByRole('heading', { name: 'Make a window', exact: true }).first(),
    ).toBeVisible();
    await a.screenshot({ path: testInfo.outputPath('wall-desktop.png'), fullPage: true });
    for (const width of [320, 390, 844]) {
      await b.setViewportSize({ width, height: 844 });
      const launcher = b.getByRole('button', { name: 'Open relay', exact: true });
      await launcher.click();
      await expect(b.getByLabel('Message to the other years')).toBeFocused();
      await b.getByLabel('Message to the other years').press('Escape');
      await expect(b.getByRole('dialog')).not.toBeVisible();
      await expect(launcher).toBeFocused();
      const grid = b.locator('.wall-grid').first();
      await grid.scrollIntoViewIfNeeded();
      const launcherBox = (await launcher.boundingBox())!;
      const gridBox = (await grid.boundingBox())!;
      expect(launcherBox.y + launcherBox.height).toBeLessThanOrEqual(gridBox.y);
      for (const cell of await grid.locator(':scope > *').all()) {
        await cell.scrollIntoViewIfNeeded();
        expect(
          await cell.evaluate((element) => {
            const r = element.getBoundingClientRect();
            return element.contains(
              document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
            );
          }),
        ).toBe(true);
      }
      expect(await b.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await b.setViewportSize({ width: 390, height: 844 });
    await b.screenshot({ path: testInfo.outputPath('wall-phone.png'), fullPage: true });
    for (const p of [a, b])
      expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await desktop.close();
    await phone.close();
  }
});
