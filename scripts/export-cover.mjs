// Offline export from the game's SVG and locally licensed fonts.
import fs from 'node:fs/promises';
import { transform } from 'esbuild';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { chromium } from '@playwright/test';
await fs.mkdir('.tools', { recursive: true });
await fs.mkdir('submission', { recursive: true });
const compiled = (
  await transform(await fs.readFile('src/RoomScene.tsx', 'utf8'), {
    loader: 'tsx',
    jsx: 'automatic',
    format: 'esm',
  })
).code;
await fs.writeFile('.tools/cover-scene.mjs', compiled);
const { RoomScene } = await import('../.tools/cover-scene.mjs');
const font = async (family, path, style = 'normal') =>
  `@font-face{font-family:${family};font-style:${style};font-weight:500;src:url(data:font/woff2;base64,${(await fs.readFile(path)).toString('base64')})}`;
const fonts =
  (await font(
    'Newsreader',
    'node_modules/@fontsource/newsreader/files/newsreader-latin-500-normal.woff2',
  )) +
  (await font(
    'Newsreader',
    'node_modules/@fontsource/newsreader/files/newsreader-latin-500-italic.woff2',
    'italic',
  )) +
  (await font(
    'Plex',
    'node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2',
  ));
const rooms = [1986, 2026, 2066]
  .map(
    (year) =>
      `<figure><div class="year">${year}</div>${renderToStaticMarkup(React.createElement(RoomScene, { year, preview: true }), { identifierPrefix: `cover-${year}-` })}<figcaption>${year === 1986 ? 'REPAIR THE PAST' : year === 2026 ? 'CARRY THE LIGHT' : 'REVEAL THE FUTURE'}</figcaption></figure>`,
  )
  .join('');
const html = `<!doctype html><html><meta charset="utf-8"><title>TIMEFOLD cover</title><style>${fonts}
*{box-sizing:border-box}body{margin:0;width:1800px;height:1200px;background:#111d20;color:#f0e7d6;padding:76px 86px;font-family:Plex,sans-serif}header{display:flex;justify-content:space-between;border-bottom:1px solid #536963;padding-bottom:30px;font-size:20px;letter-spacing:6px}h1{font:500 130px/1 Newsreader,serif;margin:64px 0 24px;letter-spacing:-3px}h1 em{color:#dfc283}p{font:500 34px/1.4 Newsreader,serif;margin:0;color:#c9d4cc}.rooms{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:68px;position:relative}.rooms:before{content:'';height:1px;position:absolute;background:#dfc283;top:44px;left:0;right:0}figure{margin:0;position:relative}.year{font:500 48px Newsreader,serif;padding-bottom:26px;background:#111d20;width:130px}svg{width:100%;height:auto;border:1px solid #75887c}figcaption{font-size:16px;letter-spacing:4px;margin-top:26px;color:#c5d2c5}footer{display:flex;justify-content:space-between;align-items:end;border-top:1px solid #536963;margin-top:68px;padding-top:30px}footer strong{font:italic 500 37px Newsreader,serif;color:#dfc283}footer span{font-size:18px;letter-spacing:3px}</style><header><span>TIMEFOLD</span><span>A COOPERATIVE ESCAPE</span></header><h1>Leave the <em>light on.</em></h1><p>You are in the same room. Eighty years apart.</p><div class="rooms">${rooms}</div><footer><strong>What you change becomes someone else’s way out.</strong><span>2–3 PLAYERS · ONE SHARED ESCAPE</span></footer></html>`;
await fs.writeFile('submission/cover.html', html);
const browser = await chromium.launch({
  executablePath: process.env.TIMEFOLD_CHROMIUM_PATH,
  args: ['--no-zygote', '--disable-dev-shm-usage'],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1800, height: 1200 },
    deviceScaleFactor: 1,
  });
  await page.route('**/*', (route) => route.abort());
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'submission/TIMEFOLD-cover-1800x1200.png' });
} finally {
  await browser.close();
}
