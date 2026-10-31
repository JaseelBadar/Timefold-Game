import { test, expect, type Browser } from '@playwright/test';
import type { RoomSnapshot, Timeline } from '../../shared/protocol';
import { cellName } from '../../shared/game-types';
import { skipOpening } from './guide-helpers';

async function party(browser: Browser, count: number) {
  const clients = [];
  for (let i = 0; i < count; i++) {
    const context = await browser.newContext(
      i === count - 1
        ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
        : {},
    );
    const page = await context.newPage();
    let state: RoomSnapshot | undefined;
    page.on('websocket', (ws) =>
      ws.on('framereceived', ({ payload }) => {
        const message = JSON.parse(String(payload));
        if (message.type === 'state') state = message.room;
      }),
    );
    const client = { context, page, state: () => state!, name: `Audit ${i}` };
    clients.push(client);
    await page.goto(i ? `/?room=${clients[0].state().code}` : '/');
    if (!i) await skipOpening(page);
    await page.getByRole('button', { name: 'Entry', exact: true }).click();
    await page.getByLabel('Your name', { exact: true }).fill(client.name);
    await page
      .getByRole('button', { name: i ? 'Enter room' : 'Create a room', exact: true })
      .click();
    await expect(page.getByText('Link established', { exact: true })).toBeVisible();
  }
  return clients;
}

async function begin(clients: Awaited<ReturnType<typeof party>>) {
  for (const c of clients)
    await c.page.getByRole('button', { name: 'I am ready', exact: true }).click();
  const host = clients.find(
    (c) => c.state().players.find((p) => p.name === c.name)?.id === c.state().game!.hostId,
  )!;
  await host.page.getByRole('button', { name: 'Begin experiment' }).click();
  for (const c of clients)
    await expect(c.page.locator('[data-stage-focus]')).toHaveText('Wake the room');
}

// Infer answers only from the separate authenticated views received by real
// browsers, then operate the rendered controls. No imported puzzle answer table.
async function escape(clients: Awaited<ReturnType<typeof party>>) {
  const era = (year: Timeline) =>
    clients.find((c) => c.state().players.find((p) => p.name === c.name)?.timeline === year)!;
  const past = era(1986),
    future = era(2066),
    middle = era(clients.length === 2 ? 2066 : 2026);
  const clues = () =>
    Object.assign({}, ...clients.map((c) => c.state().game!.clues)) as NonNullable<
      RoomSnapshot['game']
    >['clues'];
  let c = clues();
  await past.page
    .getByRole('button', { name: `Connect feed ${c.routing![c.coil!]}`, exact: true })
    .click();
  await middle.page.getByRole('button', { name: c.intact!, exact: true }).click();
  for (const client of clients)
    await expect(client.page.locator('[data-stage-focus]')).toHaveText('Make a window');
  c = clues();
  const opening = c.removable!.find((n) => c.passages!.includes(n) && c.detectors!.includes(n))!;
  await past.page
    .getByRole('button', { name: `${cellName(opening)}, removable`, exact: true })
    .click();
  await expect.poll(() => past.state().game!.clues.inscription).toBeTruthy();
  await middle.page
    .getByRole('button', { name: past.state().game!.clues.inscription!, exact: true })
    .click();
  for (const client of clients)
    await expect(client.page.locator('[data-stage-focus]')).toHaveText('Read the light');
  c = clues();
  let index = c.projection!.indexOf(c.first!);
  let code = c.key![c.projection![index]];
  for (const move of c.moves!) {
    index ^= move === 'COLUMN' ? 2 : 1;
    code += c.key![c.projection![index]];
  }
  await future.page.getByLabel('Four-digit sequence').fill(code);
  await future.page.getByRole('button', { name: 'Test sequence', exact: true }).click();
  // Concurrent independent users exercise the final unanimity transition.
  await Promise.all(
    clients.map((client) =>
      client.page.getByRole('button', { name: 'Stand at the door', exact: true }).click(),
    ),
  );
  for (const client of clients) await expect(client.page.locator('.ending')).toBeVisible();
}

for (const count of [2, 3])
  test(`audit: ${count} browsers solve every configuration and rotate every role`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const clients = await party(browser, count);
    try {
      const runs = new Set<string>();
      for (let run = 0; run < 3; run++) {
        await begin(clients);
        runs.add(clients[0].state().game!.runId);
        await escape(clients);
        if (run < 2) {
          for (const c of clients)
            await c.page
              .getByRole('button', { name: 'Swap years and play again', exact: true })
              .click();
          for (const c of clients)
            await expect(
              c.page.getByRole('button', { name: 'I am ready', exact: true }),
            ).toBeVisible();
        }
      }
      expect(runs.size).toBe(3);
    } finally {
      for (const c of clients) await c.context.close();
    }
  });

test('audit: a departing past, a swap and a replacement still produce a playable trio', async ({
  browser,
}) => {
  test.setTimeout(60_000);
  const clients = await party(browser, 3);
  try {
    await clients[0].page.getByRole('button', { name: 'Leave room', exact: true }).click();
    await expect.poll(() => clients[1].state().players.length).toBe(2);
    await clients[1].page.getByRole('button', { name: 'Swap years', exact: true }).click();
    await expect
      .poll(() =>
        clients[1]
          .state()
          .players.map((p) => p.timeline)
          .sort(),
      )
      .toEqual([1986, 2066]);
    const page = clients[0].page;
    await page.goto(`/?room=${clients[1].state().code}`);
    await page.getByRole('button', { name: 'Entry', exact: true }).click();
    await page.getByLabel('Your name', { exact: true }).fill(clients[0].name);
    await page.getByRole('button', { name: 'Enter room', exact: true }).click();
    await expect
      .poll(() =>
        clients[1]
          .state()
          .players.map((p) => p.timeline)
          .sort(),
      )
      .toEqual([1986, 2026, 2066]);
    await begin(clients);
    await escape(clients);
  } finally {
    for (const c of clients) await c.context.close();
  }
});

test('audit: exhausted offline retries recover the same seat when the network returns', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const clients = await party(browser, 2);
  try {
    await begin(clients);
    const c = clients[1];
    const before = c.state().players.find((p) => p.name === c.name)!.id;
    await c.context.setOffline(true);
    await expect(c.page.getByRole('button', { name: 'Return home', exact: true })).toBeVisible({
      timeout: 60_000,
    });
    await c.context.setOffline(false);
    await expect(c.page.getByText('Link established', { exact: true })).toBeVisible();
    await expect(c.page.getByText(/Cannot reach this room/)).not.toBeVisible();
    expect(c.state().players.find((p) => p.name === c.name)!.id).toBe(before);
    await c.page.getByRole('button', { name: 'Continue together', exact: true }).click();
    await escape(clients);
  } finally {
    for (const c of clients) await c.context.close();
  }
});

test('playthrough: Relay drafts stay in their room', async ({ browser }) => {
  const [client] = await party(browser, 1);
  const { page, context } = client;
  try {
    const original = await page.getByTestId('room-code').innerText();
    await page.getByRole('button', { name: 'Open relay', exact: true }).click();
    await page.getByLabel('Message to the other years').fill('Only for my first group');
    await page.getByRole('button', { name: 'Close relay', exact: true }).click();
    await page.getByRole('button', { name: 'Open relay', exact: true }).click();
    await expect(page.getByLabel('Message to the other years')).toHaveValue(
      'Only for my first group',
    );
    await page.getByRole('button', { name: 'Close relay', exact: true }).click();
    await page.getByRole('button', { name: 'Leave room', exact: true }).click();
    await page.getByRole('button', { name: 'Entry', exact: true }).click();
    await page.getByRole('button', { name: 'Create a room', exact: true }).click();
    await expect(page.getByText('Link established', { exact: true })).toBeVisible();
    await expect(page.getByTestId('room-code')).not.toHaveText(original);
    await page.getByRole('button', { name: 'Open relay', exact: true }).click();
    await expect(page.getByLabel('Message to the other years')).toHaveValue('');
  } finally {
    await context.close();
  }
});

test('playthrough: a replaced tab stays ended across network changes', async ({ browser }) => {
  const [client] = await party(browser, 1);
  const replacement = await browser.newContext();
  try {
    // Reproduce browser tab duplication without logging or recording the credential.
    const session = await client.page.evaluate(() =>
      sessionStorage.getItem('timefold.session.v1')!,
    );
    await replacement.addInitScript(
      (value) => sessionStorage.setItem('timefold.session.v1', value),
      session,
    );
    const page = await replacement.newPage();
    await page.goto('/');
    await expect(page.getByText('Link established', { exact: true })).toBeVisible();
    await expect(
      client.page.getByRole('button', { name: 'Return home', exact: true }),
    ).toBeVisible();
    await client.context.setOffline(true);
    await expect(client.page.getByText('Connection ended', { exact: true })).toBeVisible();
    await client.context.setOffline(false);
    await expect(
      client.page.getByRole('button', { name: 'Return home', exact: true }),
    ).toBeVisible();
    await expect(page.getByText('Link established', { exact: true })).toBeVisible();
  } finally {
    await client.context.close();
    await replacement.close();
  }
});
