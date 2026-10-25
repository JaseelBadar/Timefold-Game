import { test, expect, type Page } from '@playwright/test';

async function create(page: Page, name = 'Ada') {
  await page.goto('/');
  await page.getByLabel('YOUR NAME').fill(name);
  await page.getByRole('button', { name: 'Create a room', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Link established');
  return (await page.getByTestId('room-code').textContent())!;
}
async function join(page: Page, code: string, name: string) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Join room', exact: true }).click();
  await page.getByLabel('YOUR NAME').fill(name);
  await page.getByLabel('ROOM CODE', { exact: true }).fill(code);
  await page.getByRole('button', { name: 'Enter room', exact: true }).click();
}

test('three independent clients join, synchronize in both directions, and release a seat', async ({
  browser,
}, testInfo) => {
  const contexts = await Promise.all([
    browser.newContext(),
    browser.newContext(),
    browser.newContext(),
    browser.newContext(),
  ]);
  try {
    const [a, b, c, d] = await Promise.all(contexts.map((context) => context.newPage()));
    const errors: string[] = [];
    for (const page of [a, b, c, d]) page.on('pageerror', (error) => errors.push(error.message));
    const code = await create(a);
    await expect(a.getByRole('button', { name: 'Send signal' })).toBeDisabled();
    await join(b, code.toLowerCase(), 'Lin');
    await expect(b.getByRole('status')).toContainText('Link established');
    for (const page of [a, b]) await expect(page.getByTestId('timeline-2026')).toContainText('Lin');
    await a.getByRole('button', { name: 'Send signal' }).click();
    for (const page of [a, b]) await expect(page.getByTestId('signal-count')).toHaveText('01');
    await b.getByRole('button', { name: 'Send signal' }).click();
    for (const page of [a, b]) await expect(page.getByTestId('signal-count')).toHaveText('02');
    await join(c, code, 'Sam');
    await expect(c.getByTestId('signal-count')).toHaveText('02');
    for (const page of [a, b, c])
      await expect(page.getByTestId('timeline-2066')).toContainText('Sam');
    await c.getByRole('button', { name: 'Send signal' }).click();
    for (const page of [a, b, c]) await expect(page.getByTestId('signal-count')).toHaveText('03');
    await join(d, code, 'Fourth');
    await expect(d.getByRole('alert')).toContainText('full');
    await a.screenshot({ path: testInfo.outputPath('lobby-desktop.png'), fullPage: true });
    await c.getByRole('button', { name: 'Leave room' }).click();
    await expect(a.getByTestId('timeline-2066')).toContainText('Awaiting a traveler');
    await d.getByRole('button', { name: 'Enter room', exact: true }).click();
    await expect(d.getByTestId('timeline-2066')).toContainText('Fourth');
    await expect(d.getByTestId('signal-count')).toHaveText('03');
    expect(errors).toEqual([]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('reload preserves identity, timeline and shared state', async ({ browser }) => {
  const contexts = await Promise.all([browser.newContext(), browser.newContext()]);
  try {
    const [a, b] = await Promise.all(contexts.map((context) => context.newPage()));
    const code = await create(a);
    await join(b, code, 'Lin');
    await expect(b.getByRole('status')).toContainText('Link established');
    await b.getByRole('button', { name: 'Send signal' }).click();
    await expect(a.getByTestId('signal-count')).toHaveText('01');
    const before = await b.evaluate(() => sessionStorage.getItem('timefold.session.v1'));
    await b.reload();
    await expect(b.getByRole('status')).toContainText('Link established');
    expect(await b.evaluate(() => sessionStorage.getItem('timefold.session.v1'))).toBe(before);
    await expect(b.getByTestId('timeline-2026')).toContainText('YOU');
    await expect(b.getByTestId('signal-count')).toHaveText('01');
    await b.getByRole('button', { name: 'Send signal' }).click();
    await expect(a.getByTestId('signal-count')).toHaveText('02');
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('network loss reconnects the existing session and catches up', async ({ browser }) => {
  const contexts = await Promise.all([
    browser.newContext(),
    browser.newContext(),
    browser.newContext(),
  ]);
  try {
    const [a, b, c] = await Promise.all(contexts.map((context) => context.newPage()));
    const code = await create(a);
    await join(b, code, 'Lin');
    await join(c, code, 'Sam');
    await expect(c.getByRole('status')).toContainText('Link established');
    await contexts[1].setOffline(true);
    await a.getByRole('button', { name: 'Send signal' }).click();
    await expect(c.getByTestId('signal-count')).toHaveText('01');
    await expect(b.getByRole('status')).toContainText('Reconnecting');
    await contexts[1].setOffline(false);
    await expect(b.getByRole('status')).toContainText('Link established');
    await expect(b.getByTestId('signal-count')).toHaveText('01');
    await expect(b.getByTestId('timeline-2026')).toContainText('Lin');
    await b.getByRole('button', { name: 'Send signal' }).click();
    await expect(a.getByTestId('signal-count')).toHaveText('02');
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('disconnect is visible and rooms stay isolated', async ({ browser }) => {
  const contexts = await Promise.all([
    browser.newContext(),
    browser.newContext(),
    browser.newContext(),
  ]);
  try {
    const [a, b, isolated] = await Promise.all(contexts.map((context) => context.newPage()));
    const code = await create(a);
    await join(b, code, 'Lin');
    const otherCode = await create(isolated, 'Elsewhere');
    expect(otherCode).not.toBe(code);
    await a.getByRole('button', { name: 'Send signal' }).click();
    await expect(b.getByTestId('signal-count')).toHaveText('01');
    await expect(isolated.getByTestId('signal-count')).toHaveText('00');
    await b.close();
    await expect(a.getByTestId('timeline-2026')).toContainText('Disconnected');
    await expect(a.getByRole('button', { name: 'Send signal' })).toBeDisabled();
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('invalid rooms and duplicate names show actionable errors', async ({ browser }) => {
  const contexts = await Promise.all([browser.newContext(), browser.newContext()]);
  try {
    const [a, b] = await Promise.all(contexts.map((context) => context.newPage()));
    const code = await create(a);
    await join(b, 'ZZZZZZZZ', 'Lin');
    await expect(b.getByRole('alert')).toContainText('not found');
    await b.getByLabel('ROOM CODE', { exact: true }).fill(code);
    await b.getByLabel('YOUR NAME').fill('ADA');
    await b.getByRole('button', { name: 'Enter room', exact: true }).click();
    await expect(b.getByRole('alert')).toContainText('already');
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('mobile layout supports joining and interacting without horizontal overflow', async ({
  browser,
}, testInfo) => {
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  try {
    const a = await desktop.newPage();
    const b = await mobile.newPage();
    await a.goto('/');
    await a.screenshot({ path: testInfo.outputPath('landing-desktop.png'), fullPage: true });
    const code = await create(a);
    await b.goto('/');
    await b.screenshot({ path: testInfo.outputPath('landing-mobile.png'), fullPage: true });
    expect(await b.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await join(b, code, 'Mobile traveler');
    await expect(b.getByRole('status')).toContainText('Link established');
    await b.getByRole('button', { name: 'Send signal' }).click();
    await expect(a.getByTestId('signal-count')).toHaveText('01');
    expect(await b.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await b.screenshot({ path: testInfo.outputPath('lobby-mobile.png'), fullPage: true });
  } finally {
    await mobile.close();
    await desktop.close();
  }
});
