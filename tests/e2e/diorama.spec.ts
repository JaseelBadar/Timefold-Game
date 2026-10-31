import { test, expect, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { format } from 'prettier';
import { skipOpening } from './guide-helpers';
const out = 'docs/design/evidence/spatial';
const auditIssues: unknown[] = [];
async function evidence(name: string, data: unknown) {
  await writeFile(`${out}/${name}.json`, await format(JSON.stringify(data), { parser: 'json' }));
}
async function sampleFrames(p: Page) {
  return p.evaluate(
    () =>
      new Promise((resolve) => {
        const gaps: number[] = [];
        let last = performance.now();
        const start = last;
        function frame(now: number) {
          gaps.push(now - last);
          last = now;
          if (now - start < 2200) requestAnimationFrame(frame);
          else {
            const a = gaps.slice(1).sort((x, y) => x - y);
            resolve({
              frames: a.length,
              meanMs: a.reduce((x, y) => x + y, 0) / a.length,
              p95Ms: a[Math.floor(a.length * 0.95)],
              over25: a.filter((x) => x > 25).length,
            });
          }
        }
        requestAnimationFrame(frame);
      }),
  );
}
async function audit(p: Page, name: string) {
  const results = await p.evaluate(
    async () =>
      await (window as any).axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      }),
  );
  await evidence(`accessibility-${name}`, {
    violations: results.violations,
    passes: results.passes.length,
    incomplete: results.incomplete.length,
  });
  auditIssues.push(
    ...results.violations.map((v: any) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n: any) => n.target),
    })),
  );
}
test('diorama: real three-year game, private rendering, accessibility and finite lighting', async ({
  browser,
}) => {
  test.setTimeout(150000);
  await mkdir(out, { recursive: true });
  const contexts = await Promise.all(
    [
      { width: 1440, height: 1000 },
      { width: 1280, height: 900 },
      { width: 390, height: 844 },
    ].map((viewport) => browser.newContext({ viewport, reducedMotion: 'reduce' })),
  );
  for (const c of contexts) await c.addInitScript({ path: 'node_modules/axe-core/axe.min.js' });
  const pages = await Promise.all(contexts.map((c) => c.newPage()));
  const soundRequests: string[] = [];
  pages[0].on('request', (r) => {
    if (r.url().includes('/audio/')) soundRequests.push(new URL(r.url()).pathname);
  });
  const errors: string[] = [];
  for (const p of pages) p.on('pageerror', (e) => errors.push(e.message));
  const shot = async (name: string) => {
    const cue =
      ({ sequence: 'door', escape: 'exit', ending: 'won' } as Record<string, string>)[name] ?? name;
    const track = (
      {
        lobby: 'frontier',
        power: 'descent',
        wall: 'frontier',
        door: 'descent',
        exit: 'descent',
        won: 'heart',
      } as Record<string, string>
    )[cue];
    await expect.poll(() => soundRequests.includes(`/audio/licensed/${track}.mp3`)).toBe(true);
    for (let i = 0; i < 3; i++) {
      const scene =
        cue === 'won' ? 'ending' : cue === 'lobby' ? 'lobby' : `${cue}-${[1986, 2026, 2066][i]}`;
      await expect(pages[i].locator('.film-backdrop')).toHaveAttribute('data-film', scene);
      if (await pages[i].evaluate(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        await expect(pages[i].locator('video')).toHaveAttribute(
          'src',
          `/motion/${scene}-${i === 2 ? 'phone' : 'desktop'}.mp4`,
        );
        await expect(pages[i].locator('.film-backdrop')).toHaveAttribute('data-ready', 'true');
        await expect
          .poll(() =>
            pages[i]
              .locator('video')
              .evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0.1),
          )
          .toBe(true);
      }
      await pages[i].evaluate(() => document.fonts.ready);
      await pages[i].evaluate(() => window.scrollTo(0, 0));
      await pages[i].screenshot({
        path: `${out}/${name}-${[1986, 2026, 2066][i]}.png`,
        fullPage: true,
      });
    }
  };
  try {
    for (const p of pages) {
      await p.goto('/');
      await skipOpening(p);
    }
    await pages[0].evaluate(() => document.fonts.ready);
    await pages[0].screenshot({ path: `${out}/onboarding-desktop.png`, fullPage: true });
    await audit(pages[0], 'onboarding');
    await pages[0].locator('.sound-controls > summary').click();
    await expect(pages[0].getByRole('button', { name: 'Mute sound' })).toBeVisible();
    await pages[0].locator('.sound-controls > summary').click();
    await pages[0].getByRole('button', { name: 'Entry', exact: true }).click();
    await pages[0].getByLabel('Your name', { exact: true }).fill('Ada');
    await pages[0].getByRole('button', { name: 'Create a room', exact: true }).click();
    await expect(pages[0].getByText('Link established', { exact: true })).toBeVisible();
    const code = (await pages[0].getByTestId('room-code').innerText()).trim();
    for (let i = 1; i < 3; i++) {
      await pages[i].goto('/?room=' + code);
      await pages[i].getByLabel('Your name', { exact: true }).fill(['Ada', 'Lin', 'Sam'][i]);
      await pages[i].getByRole('button', { name: 'Enter room', exact: true }).click();
      await expect(pages[i].getByText('Link established', { exact: true })).toBeVisible();
    }
    await shot('lobby');
    await audit(pages[2], 'lobby-phone');
    for (const p of pages) await p.getByRole('button', { name: 'I am ready', exact: true }).click();
    await pages[0].getByRole('button', { name: 'Begin experiment' }).click();
    await expect(
      pages[2].getByRole('heading', { name: 'Wake the room', exact: true }).first(),
    ).toBeVisible();
    await shot('power');
    await audit(pages[0], 'power');
    for (const p of pages) await p.emulateMedia({ reducedMotion: 'no-preference' });
    const arrivalSamples = pages.map((p) => sampleFrames(p));
    await pages[0].getByRole('button', { name: 'Connect feed C', exact: true }).click();
    await pages[1].getByRole('button', { name: 'UPPER', exact: true }).click();
    for (const p of pages)
      await expect(p.locator('.room-panel .diorama')).toHaveAttribute('data-lit', 'true');
    await evidence('lighting-performance', await Promise.all(arrivalSamples));
    await shot('wall');
    await audit(pages[2], 'wall-phone');
    for (const p of pages) await p.emulateMedia({ reducedMotion: 'no-preference' });
    const requestCounts = pages.map(() => 0);
    const wsCounts = pages.map(() => 0);
    pages.forEach((p, i) => {
      p.on('request', () => requestCounts[i]++);
      p.on('websocket', (ws) => ws.on('framesent', () => wsCounts[i]++));
    });
    const metrics = [];
    for (const p of [pages[0], pages[2]])
      metrics.push(
        await p.evaluate(
          () =>
            new Promise((resolve) => {
              const d: number[] = [];
              let last = performance.now();
              const start = last;
              function f(now: number) {
                d.push(now - last);
                last = now;
                if (now - start < 2200) requestAnimationFrame(f);
                else {
                  const a = d.slice(1).sort((x, y) => x - y);
                  resolve({
                    frames: a.length,
                    meanMs: a.reduce((x, y) => x + y, 0) / a.length,
                    p95Ms: a[Math.floor(a.length * 0.95)],
                    over25: a.filter((x) => x > 25).length,
                  });
                }
              }
              requestAnimationFrame(f);
            }),
        ),
      );
    await evidence('performance', { metrics, animationRequests: requestCounts, errors });
    expect(requestCounts).toEqual([0, 0, 0]);
    await pages[0]
      .getByRole('button', { name: 'Middle row, right column, removable', exact: true })
      .click();
    await expect(pages[0].locator('.physical-aperture')).toHaveCount(1);
    await pages[1].getByRole('button', { name: 'WINDOW', exact: true }).click();
    await expect(
      pages[2].getByRole('heading', { name: 'Read the light', exact: true }).first(),
    ).toBeVisible();
    await expect(pages[0].locator('.wall-projection')).toHaveCount(0);
    await expect(pages[1].locator('.wall-projection')).toHaveCount(0);
    await expect(pages[2].locator('.wall-projection')).toHaveCount(1);
    await shot('sequence');
    await audit(pages[2], 'sequence-phone');
    await pages[2].getByRole('button', { name: 'Open relay', exact: true }).click();
    await expect(pages[2].locator('.film-backdrop')).toHaveAttribute('data-film', 'relay');
    await expect(pages[2].locator('.film-backdrop')).toHaveAttribute('data-ready', 'true');
    await audit(pages[2], 'relay-phone');
    await pages[2].getByLabel('Message to the other years').press('Escape');
    await pages[2].getByLabel('Four-digit sequence').fill('4792');
    await pages[2].getByRole('button', { name: 'Test sequence', exact: true }).click();
    await shot('escape');
    for (const p of pages)
      await p.getByRole('button', { name: 'Stand at the door', exact: true }).click();
    await expect(
      pages[0].getByRole('heading', { name: 'You found each other', exact: true }),
    ).toBeVisible();
    await shot('ending');
    await audit(pages[2], 'ending-phone');
    await expect(pages[0].locator('.physical-door')).toHaveCount(3);
    await mkdir('docs/audio', { recursive: true });
    await writeFile(
      'docs/audio/playthrough.json',
      await format(
        JSON.stringify({
          soundRequests,
          errors,
          stages: ['lobby', 'power', 'wall', 'door', 'exit', 'won'],
          transport: 'three independent real workerd clients',
        }),
        { parser: 'json' },
      ),
    );
    expect(errors).toEqual([]);
    expect(auditIssues).toEqual([]);
  } finally {
    for (const c of contexts) await c.close();
  }
});
