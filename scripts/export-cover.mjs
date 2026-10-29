import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
const data = async (path, mime) =>
  `data:${mime};base64,${(await readFile(path)).toString('base64')}`;
const fonts = `@font-face{font-family:Alegreya;src:url(${await data('public/proof/fonts/alegreya-regular.woff2', 'font/woff2')})}@font-face{font-family:Barlow;src:url(${await data('public/proof/fonts/barlow-condensed-medium.woff2', 'font/woff2')})}`;
const panels = await Promise.all(
  [1986, 2026, 2066].map(
    async (year) =>
      `<figure><h2>${year}</h2><img src="${await data(`public/proof/${year === 1986 ? '1986' : `${year}-lit`}.webp`, 'image/webp')}"/><figcaption>${year === 1986 ? 'REPAIR THE PAST' : year === 2026 ? 'CARRY THE LIGHT' : 'REVEAL THE FUTURE'}</figcaption></figure>`,
  ),
);
const html = `<!doctype html><html><meta charset="utf-8"><title>TIMEFOLD cover</title><style>${fonts}*{box-sizing:border-box}body{margin:0;width:1800px;height:1200px;padding:74px 80px;background:#111a1b;color:#eee0c2;font-family:Alegreya}header,footer{display:flex;justify-content:space-between;font-family:Barlow;letter-spacing:4px;font-size:24px;color:#d1ac72}h1{font-family:Barlow;font-weight:500;letter-spacing:20px;font-size:160px;margin:36px 0 0}p{font-size:43px;margin:8px 0 30px;color:#dbc99f}main{display:flex;gap:28px}figure{margin:0;flex:1;min-width:0}h2{font-family:Barlow;font-weight:500;font-size:48px;margin:10px 0 14px;color:#d1ac72}img{width:100%;aspect-ratio:1.5;object-fit:contain;border:1px solid #71664d}figcaption{font-family:Barlow;letter-spacing:3px;font-size:24px;margin:22px 0}aside{border-top:1px solid #71664d;margin-top:35px;padding-top:30px;font-size:42px}footer{margin-top:50px;font-size:22px}</style><header><span>LEAVE THE LIGHT ON</span><span>A COOPERATIVE BROWSER ESCAPE</span></header><h1>TIMEFOLD</h1><p>One room. Eighty years apart. Your friends are the missing piece.</p><main>${panels.join('')}</main><aside>What you change becomes someone else’s way out.</aside><footer><span>2–3 PLAYERS · PRIVATE CLUES · SHARED CONSEQUENCES</span><span>ACTUAL IN-GAME DIORAMA ART</span></footer></html>`;
await writeFile('submission/cover.html', html);
const browser = await chromium.launch({ executablePath: process.env.TIMEFOLD_CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1800, height: 1200 } });
  await page.route('**/*', (route) => route.abort());
  await page.setContent(html);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode()));
  });
  await page.screenshot({ path: 'submission/TIMEFOLD-cover-1800x1200.png' });
} finally {
  await browser.close();
}
