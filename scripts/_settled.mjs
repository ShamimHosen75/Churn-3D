import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:5173/?qa';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
await p.goto(base, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => document.documentElement.classList.add('qa-freeze'));
for (let i = 0; i < 6; i++) {
  if (i) { await p.evaluate((i) => { window.__churn.go(i); window.__churn.complete(); }, i); }
  await p.mouse.move(5, 5);
  await p.waitForTimeout(700);
  await p.screenshot({ path: `/tmp/settled-${i}.png` });
}
await b.close();
