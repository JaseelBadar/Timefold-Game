import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from '@playwright/test';
const out = 'docs/audio/evidence';
await mkdir(out, { recursive: true });
const results = [];
for (const [label, root, port] of [
  ['audited', process.env.TIMEFOLD_BASELINE_DIST ?? 'E:/Timefold-Game/dist', 8791],
  ['living', resolve('dist'), 8792],
]) {
  const server = createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));
      if (!file.startsWith(resolve(root))) throw Error();
      res.setHeader(
        'Content-Type',
        {
          '.html': 'text/html',
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.webp': 'image/webp',
          '.wav': 'audio/wav',
          '.mp3': 'audio/mpeg',
          '.woff2': 'font/woff2',
        }[extname(file)] ?? 'application/octet-stream',
      );
      res.end(await readFile(file));
    } catch {
      res.statusCode = 404;
      res.end();
    }
  });
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  const browser = await chromium.launch();
  for (const [device, width, height] of [
    ['desktop', 1440, 1000],
    ['phone', 390, 844],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      ...(process.env.RECORD_EVIDENCE && label === 'living'
        ? { recordVideo: { dir: out, size: { width: 720, height: 500 } } }
        : {}),
    });
    const p = await context.newPage();
    await p.goto(`http://127.0.0.1:${port}`);
    await p.evaluate(() => document.fonts.ready);
    await p.locator('.opening-scene img').evaluate((el) => el.decode());
    if (label === 'living')
      await p.screenshot({ path: `${out}/${device}-opening.png`, fullPage: true });
    const frameTask = p.evaluate(async () => {
      const gaps = [];
      let last;
      await new Promise((resolve) => {
        function frame(t) {
          if (last) gaps.push(t - last);
          last = t;
          if (gaps.length < 180) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
      gaps.sort((a, b) => a - b);
      return {
        frames: gaps.length,
        p95: gaps[Math.floor(gaps.length * 0.95)],
        max: Math.max(...gaps),
        over25: gaps.filter((x) => x > 25).length,
      };
    });

    await p.getByRole('button', { name: 'Chapter 2: How to play' }).click();
    await p.waitForTimeout(700);
    await p.getByRole('button', { name: 'Chapter 3: Stay connected' }).click();
    await p.waitForTimeout(700);
    await p.getByRole('button', { name: 'Skip introduction' }).click();
    const frames = await frameTask;
    if (label === 'living')
      await p.screenshot({ path: `${out}/${device}-home.png`, fullPage: true });
    results.push({
      label,
      device,
      scope:
        '180 frames spanning chapter 1 to 2 to 3 and return home; decoded first plate; default audio behavior',
      video: !!process.env.RECORD_EVIDENCE && label === 'living',
      ...frames,
    });
    const video = p.video();
    await context.close();
    if (video) {
      await video.saveAs(`${out}/${device}-transitions.webm`);
      await video.delete();
    }
  }
  await browser.close();
  await new Promise((r) => server.close(r));
}
await writeFile(
  `${out}/${process.env.RECORD_EVIDENCE ? 'recording-run' : 'comparison'}.json`,
  JSON.stringify(results, null, 2) + '\n',
);
console.log(results);
