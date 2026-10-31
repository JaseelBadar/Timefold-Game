import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from '@playwright/test';
import { format } from 'prettier';

const out = process.env.TIMEFOLD_EVIDENCE_DIR ?? 'docs/film/evidence';
await mkdir(out, { recursive: true });
const results = [];
const recording = process.env.RECORD_EVIDENCE === '1';
const builds =
  !recording && process.env.TIMEFOLD_BASELINE_SINGLE
    ? [
        ['previous', process.env.TIMEFOLD_BASELINE_SINGLE],
        ['films', 'dist'],
      ]
    : recording
      ? [['films', 'dist']]
      : [
          ['audited-b25d9de', '.tools/film/audited/dist'],
          ['previous-334d694', '.tools/film/previous/dist'],
          ['films', 'dist'],
        ];
for (const [label, path] of builds) {
  const root = resolve(path);
  const server = createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, 'http://localhost').pathname;
      const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
      if (!file.startsWith(root + sep)) throw Error('Outside build');
      const body = await readFile(file);
      res.setHeader(
        'Content-Type',
        {
          '.html': 'text/html',
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.webp': 'image/webp',
          '.mp4': 'video/mp4',
          '.mp3': 'audio/mpeg',
          '.wav': 'audio/wav',
          '.woff2': 'font/woff2',
        }[extname(file)] ?? 'application/octet-stream',
      );
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('Accept-Ranges', 'bytes');
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
      if (range) {
        const start = Number(range[1]),
          end = Math.min(range[2] ? Number(range[2]) : body.length - 1, body.length - 1);
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${body.length}`,
          'Content-Length': end - start + 1,
        });
        res.end(body.subarray(start, end + 1));
      } else {
        res.setHeader('Content-Length', body.length);
        res.end(body);
      }
    } catch {
      res.statusCode = 404;
      res.end();
    }
  });
  await new Promise((resolve) => server.listen(8792, '127.0.0.1', resolve));
  const browser = await chromium.launch();
  try {
    for (const [device, width, height] of [
      ['desktop', 1440, 1000],
      ['phone', 390, 844],
    ]) {
      for (let trial = 1; trial <= (recording ? 1 : 2); trial++) {
        const context = await browser.newContext({
          viewport: { width, height },
          ...(recording
            ? {
                recordVideo: {
                  dir: out,
                  size:
                    device === 'phone' ? { width: 390, height: 844 } : { width: 960, height: 667 },
                },
              }
            : {}),
        });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.addInitScript(() => {
          window.filmMetrics = { cls: 0, lcp: 0, longTasks: [] };
          new PerformanceObserver((list) =>
            list.getEntries().forEach((e) => {
              if (!e.hadRecentInput) window.filmMetrics.cls += e.value;
            }),
          ).observe({ type: 'layout-shift', buffered: true });
          new PerformanceObserver((list) => {
            window.filmMetrics.lcp = list.getEntries().at(-1).startTime;
          }).observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver((list) =>
            window.filmMetrics.longTasks.push(...list.getEntries().map((e) => e.duration)),
          ).observe({ type: 'longtask', buffered: true });
        });
        await page.goto('http://127.0.0.1:8792/');
        await page.evaluate(() => document.fonts.ready);
        await page.locator('.opening-scene img').evaluate((el) => el.decode());
        if (label === 'films')
          await page.waitForFunction(
            () => document.querySelector('.film-backdrop').dataset.ready === 'true',
          );
        const firstReadyMs = await page.evaluate(() => performance.now());
        if (recording) await page.screenshot({ path: `${out}/${device}-opening.jpg`, quality: 88 });
        const frameTask = page.evaluate(async () => {
          const gaps = [];
          let last;
          await new Promise((resolve) => {
            function frame(t) {
              if (last) gaps.push(t - last);
              last = t;
              if (gaps.length < 240) requestAnimationFrame(frame);
              else resolve();
            }
            requestAnimationFrame(frame);
          });
          gaps.sort((a, b) => a - b);
          return {
            frames: gaps.length,
            medianMs: gaps[Math.floor(gaps.length * 0.5)],
            p95Ms: gaps[Math.floor(gaps.length * 0.95)],
            maxMs: Math.max(...gaps),
            over25: gaps.filter((x) => x > 25).length,
          };
        });
        const transitions = [];
        for (const labelText of [
          'Chapter 2: How to play',
          'Chapter 3: Stay connected',
          'Skip introduction',
        ]) {
          const started = Date.now();
          await page.getByRole('button', { name: labelText }).click();
          if (label === 'films')
            await page.waitForFunction(
              (expected) => {
                const film = document.querySelector('.film-backdrop');
                const video = document.querySelector('video');
                return (
                  film.dataset.film === expected &&
                  film.dataset.ready === 'true' &&
                  video.currentTime > 0.1
                );
              },
              labelText === 'Skip introduction'
                ? 'home'
                : labelText.startsWith('Chapter 2')
                  ? 'opening-2026'
                  : 'opening-2066',
            );
          transitions.push({ to: labelText, controlToPlayingMs: Date.now() - started });
          await page.waitForTimeout(recording ? 1800 : 900);
        }
        const pacing = await frameTask;
        if (recording) {
          await page.screenshot({ path: `${out}/${device}-home.jpg`, quality: 88 });
          await page.locator('.sound-controls > summary').click();
          await page.waitForTimeout(1800);
          await page.screenshot({ path: `${out}/${device}-settings.jpg`, quality: 88 });
          await page.locator('.sound-controls > summary').click();
          const entryScreen = page.getByRole('button', { name: 'Entry', exact: true });
          if (await entryScreen.count()) await entryScreen.click();
          await page.getByLabel('Your name', { exact: true }).scrollIntoViewIfNeeded();
          await page.waitForTimeout(1800);
          await page.screenshot({ path: `${out}/${device}-entry.jpg`, quality: 88 });
        }
        const metrics = await page.evaluate(() => {
          const video = document.querySelector('video');
          const quality = video?.getVideoPlaybackQuality();
          return {
            ...window.filmMetrics,
            fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
            filmResources: performance
              .getEntriesByType('resource')
              .filter((r) => r.name.includes('/motion/'))
              .map((r) => ({
                path: new URL(r.name).pathname,
                encodedBytes: r.encodedBodySize,
                durationMs: r.duration,
              })),
            currentFilm: video
              ? {
                  decoded: quality?.totalVideoFrames,
                  dropped: quality?.droppedVideoFrames,
                  size: [video.videoWidth, video.videoHeight],
                  paused: video.paused,
                }
              : null,
          };
        });
        results.push({
          label,
          device,
          trial,
          recording,
          firstReadyMs,
          transitions,
          pacing,
          metrics,
          errors,
        });
        const video = page.video();
        await context.close();
        if (video) {
          await video.saveAs(`${out}/${device}-transitions.webm`);
          await video.delete();
        }
        console.log(
          label,
          device,
          trial,
          `p95=${pacing.p95Ms.toFixed(2)}ms`,
          `errors=${errors.length}`,
        );
      }
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
await writeFile(
  `${out}/${recording ? 'capture' : 'performance'}.json`,
  await format(
    JSON.stringify({
      scope:
        'Local headless Chromium; fresh contexts and local HTTP ranges; 240 UI frames spanning chapter changes and home. No CPU/network throttling. Two unrecorded trials per build/device. Not physical Safari, hardware decoding, battery or remote-network acceptance.',
      results,
    }),
    { parser: 'json' },
  ),
);
