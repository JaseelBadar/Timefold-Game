import type { Page } from '@playwright/test';

export async function viewportFits(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.scrollWidth;
    if (width > innerWidth)
      (() => {
        throw new Error(
          'LAYOUT_OVERFLOW ' +
            JSON.stringify({
              width,
              viewport: innerWidth,
              items: [...document.querySelectorAll('body *')]
                .filter((el) => {
                  const r = el.getBoundingClientRect();
                  return (
                    r.width > 0 &&
                    (r.right > innerWidth + 0.1 || r.left < -0.1) &&
                    getComputedStyle(el).visibility !== 'hidden'
                  );
                })
                .slice(-20)
                .map((el) => ({
                  tag: el.tagName,
                  cls: typeof el.className === 'string' ? el.className : 'svg',
                  left: el.getBoundingClientRect().left,
                  right: el.getBoundingClientRect().right,
                })),
            }),
        );
      })();
    return width <= innerWidth;
  });
}

// Gameplay regressions enter as a visitor who elects to skip the optional guide.
// Fresh-visitor, replay and keyboard behavior are exercised in opening.spec.ts.
export async function skipOpening(page: Page) {
  const guide = page.locator('#opening-guide');
  if (await guide.isVisible())
    await guide.getByRole('button', { name: 'Skip introduction' }).click();
}
