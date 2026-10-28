import type { Page } from '@playwright/test';

// Gameplay regressions enter as a visitor who elects to skip the optional guide.
// Fresh-visitor, replay and keyboard behavior are exercised in opening.spec.ts.
export async function skipOpening(page: Page) {
  const guide = page.locator('#opening-guide');
  if (await guide.isVisible())
    await guide.getByRole('button', { name: 'Skip introduction' }).click();
}
