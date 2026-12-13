import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url = 'http://localhost:5173/?qa', w = '1280', h = '760', out = '/tmp/full.png'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
const logs = []; p.on('console', (m) => ['error','warning'].includes(m.type()) && logs.push(m.text())); p.on('pageerror', (e) => logs.push(e.message));
await p.goto(url, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => document.documentElement.classList.add('qa-freeze'));
// scroll through so lazy images + scroll reveals trigger
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 400) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(120); }
await p.waitForTimeout(1500);
await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
await p.screenshot({ path: out, fullPage: true });
console.log('height', H, 'scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth), logs.join('\n'));
await b.close();
