// Local real-multiplayer capture and scheduling benchmark. Never targets Cloudflare.
import { chromium, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
const label = process.argv[2] ?? 'prototype';
if (!/^[a-z0-9-]+$/.test(label)) throw Error('Use a simple evidence label');
const assetDir = process.env.TIMEFOLD_LOCAL_ASSETS ?? 'dist';
const origin = 'http://127.0.0.1:8790';
const out = `docs/design/evidence/${label}`;
await mkdir(out, { recursive: true });
const server = spawn(
  process.execPath,
  [
    'node_modules/wrangler/bin/wrangler.js',
    'dev',
    '--local',
    '--ip',
    '127.0.0.1',
    '--port',
    '8790',
    '--persist-to',
    '.wrangler/design',
    '--assets',
    assetDir,
  ],
  {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      WRANGLER_SEND_METRICS: 'false',
      XDG_CONFIG_HOME: `${process.cwd()}/.wrangler/config`,
    },
  },
);
let serverLog = '';
server.stdout.on('data', (b) => {
  serverLog += b.toString();
});
server.stderr.on('data', (b) => {
  serverLog += b.toString();
});
let browser;
try {
  const started = Date.now();
  for (;;) {
    try {
      if ((await fetch(`${origin}/api/health`)).ok) break;
    } catch {
      /* starting */
    }
    if (Date.now() - started > 90000) throw Error('Local server did not start');
    await new Promise((r) => setTimeout(r, 500));
  }
  browser = await chromium.launch({
    executablePath: process.env.TIMEFOLD_CHROMIUM_PATH,
    args: ['--no-zygote', '--disable-dev-shm-usage'],
  });
  const results = [];
  for (const scenario of [
    { name: 'desktop', width: 1440, height: 1000, rate: 1 },
    { name: 'mobile', width: 390, height: 844, rate: 1 },
    { name: 'mobile-cpu4', width: 390, height: 844, rate: 4 },
  ]) {
    for (let trial = 0; trial < 3; trial++) {
      const contexts = [],
        pages = [];
      try {
        for (let i = 0; i < 3; i++) {
          const c = await browser.newContext({
            viewport: { width: scenario.width, height: scenario.height },
            deviceScaleFactor: 1,
          });
          await c.addInitScript(() => localStorage.setItem('timefold.sceneQuality', 'full'));
          contexts.push(c);
          pages.push(await c.newPage());
        }
        const [past, middle, future] = pages;
        await past.goto(origin);
        await past.getByLabel('Your name', { exact: true }).fill('Ada');
        await past.getByRole('button', { name: 'Create a room', exact: true }).click();
        const code = await past.getByTestId('room-code').innerText();
        for (let i = 1; i < 3; i++) {
          await pages[i].goto(`${origin}/?room=${code}`);
          await pages[i].getByLabel('Your name', { exact: true }).fill(i === 1 ? 'Lin' : 'Sam');
          await pages[i].getByRole('button', { name: 'Enter room', exact: true }).click();
        }
        for (const p of pages)
          await p.getByRole('button', { name: 'I am ready', exact: true }).click();
        await past.getByRole('button', { name: 'Begin experiment' }).click();
        await expect(future.locator('.station')).toBeVisible();
        await future.bringToFront();
        const cdp = await contexts[2].newCDPSession(future);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: scenario.rate });
        await cdp.send('Performance.enable');
        await cdp.send('Network.enable');
        let sent = 0;
        cdp.on('Network.webSocketFrameSent', () => sent++);
        const metrics = async () =>
          Object.fromEntries(
            (await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
          );
        async function capture(state) {
          if (trial || scenario.rate !== 1) return;
          await future.evaluate(() => scrollTo(0, 0));
          await future.screenshot({ path: `${out}/${scenario.name}-${state}.png`, fullPage: true });
          if (state !== 'ending')
            await future
              .locator('.room-scene')
              .screenshot({ path: `${out}/${scenario.name}-room-${state}.png` });
        }
        async function sample(phase, trigger) {
          const before = await metrics(),
            sentBefore = sent;
          const pending = future.evaluate(
            () =>
              new Promise((resolve) => {
                const times = [],
                  longTasks = [];
                let first, last;
                const observer = new PerformanceObserver((list) =>
                  longTasks.push(...list.getEntries().map((e) => e.duration)),
                );
                observer.observe({ type: 'longtask' });
                function frame(t) {
                  if (first === undefined) first = t;
                  if (last !== undefined) times.push(t - last);
                  last = t;
                  if (t - first < 3000) requestAnimationFrame(frame);
                  else {
                    observer.disconnect();
                    const sorted = [...times].sort((a, b) => a - b);
                    resolve({
                      frames: times.length,
                      elapsed: t - first,
                      median: sorted[Math.floor(sorted.length * 0.5)],
                      p95: sorted[Math.floor(sorted.length * 0.95)],
                      max: Math.max(...times),
                      over25ms: times.filter((n) => n > 25).length,
                      longTasks,
                      activeAnimations: document
                        .getAnimations()
                        .filter((a) => a.playState === 'running').length,
                    });
                  }
                }
                requestAnimationFrame(frame);
              }),
          );
          if (trigger) await trigger();
          const timing = await pending,
            after = await metrics();
          return {
            phase,
            ...timing,
            sentFrames: sent - sentBefore,
            taskMs: (after.TaskDuration - before.TaskDuration) * 1000,
            layoutMs: (after.LayoutDuration - before.LayoutDuration) * 1000,
            styleMs: (after.RecalcStyleDuration - before.RecalcStyleDuration) * 1000,
          };
        }
        await capture('dark');
        await future.locator('.room-scene').scrollIntoViewIfNeeded();
        const idle = await sample('idle');
        const arrival = await sample('remote-light-arrival', async () => {
          await past.getByRole('button', { name: 'Connect feed C', exact: true }).click();
          await middle.getByRole('button', { name: 'UPPER', exact: true }).click();
          await expect(future.locator('.room-scene')).toHaveClass(/is-lit/);
        });
        await capture('lit');
        await past
          .getByRole('button', { name: 'Middle row, right column, removable', exact: true })
          .click();
        await middle.getByRole('button', { name: 'WINDOW', exact: true }).click();
        await future.getByLabel('Four-digit sequence').fill('4792');
        await future.getByRole('button', { name: 'Test sequence', exact: true }).click();
        for (const p of [past, middle])
          await p.getByRole('button', { name: 'Stand at the door', exact: true }).click();
        const ending = await sample('three-era-ending', async () => {
          await future.getByRole('button', { name: 'Stand at the door', exact: true }).click();
          await expect(future.locator('.ending-triptych .is-lit')).toHaveCount(3);
        });
        await capture('ending');
        const loadedAssets = await future.evaluate(() =>
          performance
            .getEntriesByType('resource')
            .map((e) => new URL(e.name).pathname)
            .filter((n) => /\.(js|css)$/.test(n)),
        );
        results.push({ scenario: scenario.name, trial, loadedAssets, idle, arrival, ending });
        console.log(`${label}: ${scenario.name} trial ${trial + 1} complete`);
      } finally {
        for (const c of contexts) await c.close();
      }
    }
  }
  const index = await readFile(`${assetDir}/index.html`, 'utf8');
  const assets = [];
  for (const m of index.matchAll(/(?:src|href)="\/assets\/([^"/]+\.(?:js|css))"/g)) {
    const b = await readFile(`${assetDir}/assets/${m[1]}`);
    assets.push({ file: m[1], bytes: b.length, gzipBytes: gzipSync(b).length });
  }
  const cdp = await browser.newBrowserCDPSession();
  const gpu = await cdp
    .send('SystemInfo.getInfo')
    .then((i) => i.gpu.devices)
    .catch(() => null);
  await writeFile(
    `${out}/measurements.json`,
    JSON.stringify(
      {
        label,
        environment: {
          browser: browser.version(),
          node: process.version,
          gpu,
          headless: true,
          deviceScaleFactor: 1,
          sceneQuality: 'full',
          physicalDevice: false,
          notes:
            'rAF measures browser scheduling, not presented hardware frames. CPU4 is synthetic throttling. Three 3-second samples per phase and viewport.',
        },
        assets,
        results,
      },
      null,
      2,
    ) + '\n',
  );
} finally {
  await browser?.close();
  server.kill('SIGTERM');
  await mkdir('.tools', { recursive: true });
  await writeFile(`.tools/${label}-server.log`, serverLog);
}
