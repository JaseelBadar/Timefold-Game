import { test, expect, type Page, type Browser, type BrowserContext } from '@playwright/test';
import { skipOpening, viewportFits } from './guide-helpers';
async function create(p: Page) {
  await p.goto('/');
  await skipOpening(p);
  await p.getByRole('button', { name: 'Entry', exact: true }).click();
  await p.getByLabel('Your name', { exact: true }).fill('Ada');
  await p.getByRole('button', { name: 'Create a room', exact: true }).click();
  await expect(p.getByText('Link established', { exact: true })).toBeVisible();
  return (await p.getByTestId('room-code').innerText()).trim();
}
async function join(p: Page, code: string, name: string) {
  await p.goto(`/?room=${code}`);
  await p.getByRole('button', { name: 'Entry', exact: true }).click();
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
    await stranger.getByRole('button', { name: 'Entry', exact: true }).click();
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
      expect(await viewportFits(future)).toBe(true);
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
    await expect(b.locator('.film-backdrop')).toHaveAttribute('data-film', 'recovery');
    await expect(a.getByText('The room is paused.', { exact: true })).toBeVisible();
    await expect(a.locator('.film-backdrop')).toHaveAttribute('data-film', 'paused');
    await contexts[1].setOffline(false);
    await expect(b.getByText('Link established', { exact: true })).toBeVisible();
    await b.getByRole('button', { name: 'Continue together', exact: true }).click();
    await expect(b.locator('.film-backdrop')).toHaveAttribute('data-film', 'power-2066');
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
  // Explicit silent completion now that sound is enabled by default.
  for (const context of [ca, cb])
    await context.addInitScript(() => localStorage.setItem('timefold.sound.v2', '0'));
  const a = await ca.newPage(),
    b = await cb.newPage();
  const soundRequests: string[] = [];
  for (const page of [a, b])
    page.on('request', (request) => {
      const path = new URL(request.url()).pathname;
      if (path.startsWith('/audio/')) soundRequests.push(path);
    });
  try {
    const code = await create(a);
    await join(b, code, 'Lin');
    expect(await viewportFits(b)).toBe(true);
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
    expect(await viewportFits(a)).toBe(true);
    await finish([a, b]);
    expect(soundRequests).toEqual([]);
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
    await b.getByRole('button', { name: 'Entry', exact: true }).click();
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
    await skipOpening(a);
    await a.evaluate(() => document.fonts.ready);
    await a.screenshot({ path: testInfo.outputPath('landing-desktop.png'), fullPage: true });
    await b.goto('/');
    await skipOpening(b);
    await expect(b.locator('.entry-heading h2')).toHaveText(
      /Call across the years\.\s+Defy the experiment/,
    );
    await expect(b.locator('.entry-heading > p').last()).toContainText(
      'No single screen has the whole story',
    );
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
      expect(await viewportFits(b)).toBe(true);
    }
    await b.setViewportSize({ width: 390, height: 844 });
    await b.screenshot({ path: testInfo.outputPath('wall-phone.png'), fullPage: true });
    for (const p of [a, b]) expect(await viewportFits(p)).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await desktop.close();
    await phone.close();
  }
});

for (const count of [2, 3])
  for (const width of [320, 390])
    test(
      count + ' players: keyboard, inline errors and reachable relay at ' + width + 'px',
      async ({ browser }, testInfo) => {
        const { contexts, pages } = await party(browser, count);
        const [past, middle] = pages,
          future = pages.at(-1)!;
        try {
          for (const page of pages) await page.setViewportSize({ width, height: 844 });
          if (count === 2) {
            await expect(past.locator('.station')).not.toContainText('Tell 1986 the matching feed');
            await expect(past.locator('.handoff')).toContainText('Lin in 2066');
          }
          const feed = past.getByRole('button', { name: 'Connect feed A', exact: true });
          await expect(feed).toBeEnabled();
          await feed.evaluate((button) => {
            new MutationObserver(() => {
              if (button.getAttribute('aria-disabled') === 'true')
                button.setAttribute(
                  'data-focused-while-waiting',
                  String(document.activeElement === button),
                );
            }).observe(button, { attributes: true, attributeFilter: ['aria-disabled'] });
          });
          await feed.focus();
          await past.keyboard.press('Enter');
          await expect(feed).toHaveAttribute('aria-pressed', 'true');
          await expect(feed).toBeFocused();
          await expect(feed).toHaveAttribute('data-focused-while-waiting', 'true');
          await expect(future.locator('.timeline-effect')).toContainText('Ada');
          await expect(future.locator('.timeline-effect')).toContainText('Feed A is connected');
          await past.getByRole('button', { name: 'Connect feed C', exact: true }).click();
          await middle.getByRole('button', { name: 'UPPER', exact: true }).click();
          for (const page of pages)
            await expect(page.locator('[data-stage-focus]')).toHaveText('Make a window');
          await expect(past.locator('[data-stage-focus]')).toBeFocused();
          const fixed = past.getByRole('button', {
            name: 'Top row, center column, fixed cover',
            exact: true,
          });
          await expect(fixed).toBeEnabled();
          await fixed.focus();
          await past.keyboard.press('Enter');
          await expect(past.getByRole('alert')).toContainText('cover is fixed');
          await expect(past.getByRole('alert')).toBeInViewport();
          await expect(fixed).toBeFocused();
          // The receiver stays deep in its puzzle while a teammate sends a real message.
          await future.locator('.notes summary').scrollIntoViewIfNeeded();
          const launcher = future.getByRole('button', { name: /Open relay/ });
          await expect(launcher).toBeInViewport();
          await past.getByRole('button', { name: /Open relay/ }).click();
          await past
            .getByLabel('Message to the other years')
            .fill('Compare the middle right cover.');
          await past.getByRole('button', { name: 'Send', exact: true }).click();
          await expect(past.getByLabel('Message to the other years')).toBeFocused();
          await past.keyboard.press('Escape');
          await expect(launcher).toHaveText(/1 unread/);
          await expect(launcher).toBeInViewport();
          await launcher.focus();
          // Keyboard focus may legitimately scroll a partially visible sticky
          // control on Linux. Measure modal restoration from its focused position.
          await expect(launcher).toBeInViewport({ ratio: 1 });
          const scrollBefore = await future.evaluate(
            () => document.querySelector('main')!.scrollTop,
          );
          const beforeLayout = await future.evaluate(() => ({
            y: document.querySelector('main')!.scrollTop,
            height: document.documentElement.scrollHeight,
            rail: document.querySelector('.room-actions')?.getBoundingClientRect().height,
          }));
          await future.keyboard.press('Enter');
          const dialog = future.getByRole('dialog');
          await expect(future.getByLabel('Message to the other years')).toBeFocused();
          await expect(dialog.getByRole('log')).toContainText('Compare the middle right cover.');
          await future.keyboard.press('Shift+Tab');
          await expect(dialog.getByRole('button', { name: 'Close relay' })).toBeFocused();
          await future.keyboard.press('Escape');
          await expect(launcher).toBeFocused();
          const afterLayout = await future.evaluate(() => ({
            y: document.querySelector('main')!.scrollTop,
            height: document.documentElement.scrollHeight,
            rail: document.querySelector('.room-actions')?.getBoundingClientRect().height,
          }));
          expect(
            Math.abs(afterLayout.y - scrollBefore),
            JSON.stringify({ beforeLayout, afterLayout }),
          ).toBeLessThan(3);
          await past
            .getByRole('button', { name: 'Middle row, right column, removable', exact: true })
            .click();
          await expect(future.locator('.timeline-effect')).toContainText('future lens');
          await middle.getByRole('button', { name: 'WINDOW', exact: true }).click();
          await expect(future.locator('[data-stage-focus]')).toHaveText('Read the light');
          await expect(count === 2 ? future.locator('[data-stage-focus]') : launcher).toBeFocused();
          const input = future.getByLabel('Four-digit sequence');
          await input.evaluate((element) => {
            new MutationObserver(() => {
              if (element.hasAttribute('readonly'))
                element.setAttribute(
                  'data-focused-while-checking',
                  String(document.activeElement === element),
                );
            }).observe(element, { attributes: true, attributeFilter: ['readonly'] });
          });
          const testSequence = future.getByRole('button', { name: 'Test sequence', exact: true });
          await expect(testSequence).toBeEnabled();
          await input.fill('12');
          await input.press('Enter');
          await expect(future.getByRole('alert')).toHaveText('Enter exactly four digits.');
          await expect(input).toBeFocused();
          await expect(input).toHaveValue('12');
          await input.fill('0000');
          await input.press('Enter');
          await expect(future.getByRole('alert')).toContainText('sequence did not match');
          await expect(future.getByRole('alert')).toBeInViewport({ ratio: 1 });
          await expect(input).toHaveValue('0000');
          await expect(input).toBeFocused();
          await expect(input).toHaveAttribute('data-focused-while-checking', 'true');
          await expect(input).toHaveAttribute('aria-invalid', 'true');
          await expect(input).toHaveAttribute('aria-describedby', 'sequence-feedback');
          await future.screenshot({
            path: testInfo.outputPath('sequence-error-' + count + '-' + width + '.png'),
          });
          await future.getByRole('button', { name: 'Test sequence', exact: true }).click();
          await expect(future.getByRole('alert')).toContainText('sequence did not match');
          await expect(future.getByRole('alert')).toBeInViewport();
          await expect(input).toBeFocused();
          await input.fill('4792');
          await expect(testSequence).toBeEnabled();
          await input.press('Enter');
          await expect(future.locator('[data-stage-focus]')).toContainText('for everyone');
          for (const page of pages) {
            await expect(
              page.getByRole('button', { name: 'Stand at the door', exact: true }),
            ).toBeEnabled();
            await page.getByRole('button', { name: 'Stand at the door', exact: true }).focus();
            await page.keyboard.press('Enter');
          }
          for (const page of pages) {
            await expect(page.locator('.ending-triptych figure')).toHaveCount(3);
            await expect(page.locator('.ending-triptych .is-lit')).toHaveCount(3);
            await expect(
              page.locator('.ending-triptych [role="group"][aria-label*="open"]'),
            ).toHaveCount(3);
            await expect(page.locator('.ending-contributions')).toContainText('Ada');
            await expect(page.locator('.ending-contributions')).toContainText('connected the feed');
            await expect(page.locator('.ending-contributions')).toContainText(
              'entered the sequence',
            );
            expect(await viewportFits(page)).toBe(true);
          }
          await expect(future.locator('.ending-contributions')).toContainText(
            count === 2 ? 'Lin, you' : 'Sam, you',
          );
          await future.screenshot({
            path: testInfo.outputPath('ending-' + count + '-' + width + '.png'),
            fullPage: true,
          });
          for (const page of pages)
            await page
              .getByRole('button', { name: 'Swap years and play again', exact: true })
              .click();
          await expect(
            future.getByRole('button', { name: 'I am ready', exact: true }),
          ).toBeVisible();
          await past.getByRole('button', { name: /Open relay/ }).click();
          await past.getByLabel('Message to the other years').fill('A new year, together.');
          await past.getByRole('button', { name: 'Send', exact: true }).click();
          await expect(future.getByRole('button', { name: /Open relay/ })).toContainText(
            '1 unread',
          );
        } finally {
          for (const context of contexts) await context.close();
        }
      },
    );
