import { test, expect } from '@playwright/test';
import { skipOpening } from './guide-helpers';

test('bounded public multiplayer smoke: one room, two contexts, explicit leave', async ({
  browser,
}) => {
  const contexts = await Promise.all([browser.newContext(), browser.newContext()]);
  const pages = await Promise.all(contexts.map((context) => context.newPage()));
  for (const page of pages) page.on('dialog', (dialog) => dialog.accept());
  try {
    await pages[0].goto('/');
    await skipOpening(pages[0]);
    await pages[0].getByRole('button', { name: 'Entry', exact: true }).click();
    await pages[0].getByLabel('Your name', { exact: true }).fill('Smoke Ada');
    await pages[0].getByRole('button', { name: 'Create a room', exact: true }).click();
    await expect(pages[0].getByText('Link established', { exact: true })).toBeVisible();
    const code = (await pages[0].getByTestId('room-code').innerText()).trim();
    await pages[1].goto(`/?room=${code}`);
    await pages[1].getByRole('button', { name: 'Entry', exact: true }).click();
    await pages[1].getByLabel('Your name', { exact: true }).fill('Smoke Lin');
    await pages[1].getByRole('button', { name: 'Enter room', exact: true }).click();
    for (const page of pages) {
      await expect(page.getByText('Link established', { exact: true })).toBeVisible();
    }
    // Joining legitimately clears readiness. Wait for both admissions before readying either seat.
    for (const page of pages) {
      await expect(page.getByTestId('timeline-2026')).toContainText('Smoke Lin');
      await page.getByRole('button', { name: 'I am ready', exact: true }).click();
    }
    await pages[0].getByRole('button', { name: 'Begin experiment' }).click();
    for (const page of pages)
      await expect(
        page.getByRole('heading', { name: 'Wake the room', exact: true }).first(),
      ).toBeVisible();
    await pages[1].reload();
    await expect(pages[1].getByText('Link established', { exact: true })).toBeVisible();
  } finally {
    for (const page of pages) {
      if (!page.isClosed()) {
        const leave = page.getByRole('button', { name: 'Leave room', exact: true });
        if (await leave.isVisible()) await leave.click();
      }
    }
    await Promise.all(contexts.map((context) => context.close()));
  }
});
