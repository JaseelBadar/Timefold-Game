import { test, expect, type Browser, type BrowserContext } from '@playwright/test';
async function room(browser: Browser, reduced = false, width = 390) {
  const contexts: BrowserContext[] = [];
  for (let i = 0; i < 3; i++) {
    const c = await browser.newContext({
      viewport: { width, height: 844 },
      reducedMotion: reduced ? 'reduce' : 'no-preference',
    });
    await c.addInitScript(() => localStorage.setItem('timefold.sceneQuality', 'full'));
    contexts.push(c);
  }
  const pages = await Promise.all(contexts.map((c) => c.newPage()));
  const [past, middle, future] = pages;
  await past.goto('/');
  await past.getByLabel('Your name', { exact: true }).fill('Ada');
  await past.getByRole('button', { name: 'Create a room', exact: true }).click();
  const code = await past.getByTestId('room-code').innerText();
  for (let i = 1; i < 3; i++) {
    await pages[i].goto(`/?room=${code}`);
    await pages[i].getByLabel('Your name', { exact: true }).fill(i === 1 ? 'Lin' : 'Sam');
    await pages[i].getByRole('button', { name: 'Enter room', exact: true }).click();
  }
  for (const p of pages) await p.getByRole('button', { name: 'I am ready', exact: true }).click();
  await past.getByRole('button', { name: 'Begin experiment' }).click();
  await expect(future.locator('.station')).toBeVisible();
  return { contexts, pages, past, middle, future };
}
test('remote light stays in frame, settles and adds no visual socket traffic', async ({
  browser,
}) => {
  const { contexts, pages, past, middle, future } = await room(browser);
  try {
    const cdp = await contexts[2].newCDPSession(future);
    await cdp.send('Network.enable');
    const frames: string[] = [];
    cdp.on('Network.webSocketFrameSent', (e) => frames.push(e.response.payloadData));
    await expect(future.locator('.room-scene')).not.toHaveClass(/is-lit/);
    await past.getByRole('button', { name: 'Connect feed C', exact: true }).click();
    await expect(future.locator('.room-scene')).not.toHaveClass(/is-lit/);
    await middle.getByRole('button', { name: 'UPPER', exact: true }).click();
    await expect(future.locator('.room-scene')).toHaveClass(/is-lit/);
    await expect(future.locator('.lamp-spill')).toHaveCSS('animation-name', 'light-takes-shape');
    const bounds = await future.locator('.room-scene').boundingBox();
    expect(bounds!.y).toBeGreaterThanOrEqual(56);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(844);
    await expect
      .poll(() =>
        future.evaluate(
          () => document.getAnimations().filter((a) => a.playState === 'running').length,
        ),
      )
      .toBe(0);
    expect(frames).toEqual([]);
    await past
      .getByRole('button', { name: 'Middle row, right column, removable', exact: true })
      .click();
    await middle.getByRole('button', { name: 'WINDOW', exact: true }).click();
    await future.getByLabel('Four-digit sequence').fill('4792');
    await future.getByRole('button', { name: 'Test sequence', exact: true }).click();
    for (const p of pages)
      await p.getByRole('button', { name: 'Stand at the door', exact: true }).click();
    await expect(future.locator('.ending-triptych .is-open.is-lit')).toHaveCount(3);
    await expect(future.locator('.play-heading .time-controls')).toBeHidden();
    await expect(future.locator('.progress')).toBeHidden();
    const ids = await future
      .locator('.ending-triptych [id]')
      .evaluateAll((nodes) => nodes.map((n) => n.id));
    expect(new Set(ids).size).toBe(ids.length);
    await expect
      .poll(() =>
        future.evaluate(
          () => document.getAnimations().filter((a) => a.playState === 'running').length,
        ),
      )
      .toBe(0);
    await future.evaluate(() => scrollTo(0, 0));
    await future.screenshot({ path: test.info().outputPath('ending-mobile.png'), fullPage: true });
  } finally {
    for (const c of contexts) await c.close();
  }
});
test('320px reduced motion and simple lighting preserve the final scene and private clues', async ({
  browser,
}) => {
  const { contexts, past, middle, future } = await room(browser, true, 320);
  try {
    await past.getByRole('button', { name: 'Connect feed C', exact: true }).click();
    await middle.getByRole('button', { name: 'UPPER', exact: true }).click();
    await expect(future.locator('.room-scene')).toHaveClass(/is-lit/);
    expect(await future.evaluate(() => document.getAnimations().length)).toBe(0);
    const description = await future.locator('.room-scene').getAttribute('aria-label');
    await future.getByText('Comfort and recovery', { exact: true }).click();
    await future.getByLabel('Simpler lighting', { exact: true }).check();
    await expect(future.locator('.room-scene')).toHaveAttribute('data-quality', 'simple');
    await expect(future.locator('.room-scene')).toHaveAttribute('aria-label', description!);
    await expect(future.locator('.lamp-halo')).toBeHidden();
    await expect(future.locator('.lamp-spill')).toBeVisible();
    await expect(future.locator('.routing')).toHaveCount(0);
    await expect(past.locator('.map-clue')).toContainText(['Removable covers']);
    expect(await future.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(await future.evaluate(() => localStorage.getItem('timefold.sceneQuality'))).toBe(
      'simple',
    );
    await future
      .locator('.room-scene')
      .screenshot({ path: test.info().outputPath('simple-reduced-mobile.png') });
  } finally {
    for (const c of contexts) await c.close();
  }
});
