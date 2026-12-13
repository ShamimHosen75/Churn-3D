// Quick screenshot helper: node scripts/shot.mjs <url> <out.png> [w] [h] [scrollY] [js]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, out, w = '1280', h = '760', y = '0', js = ''] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && logs.push(m.type() + ': ' + m.text()));
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => document.documentElement.classList.add('qa-freeze'));
if (+y) await page.evaluate((yy) => window.scrollTo(0, yy), +y);
if (js) await page.evaluate(js);
await page.waitForTimeout(900);
await page.screenshot({ path: out });
console.log(logs.join('\n') || 'no console errors');
await browser.close();
