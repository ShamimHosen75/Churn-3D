import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [w='1280',h='760'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
const r = await p.evaluate(() => { const W = document.documentElement.clientWidth; const out = [];
  for (const el of document.querySelectorAll('body *')) { const rr = el.getBoundingClientRect(); if (rr.right > W + 1 && rr.width > 0) { let clipped = false; for (let a = el.parentElement; a; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowX !== 'visible' && a !== document.body && a !== document.documentElement) { clipped = true; break; } } if (!clipped) out.push(el.className + ' ' + Math.round(rr.right)); } }
  return { W, sw: document.documentElement.scrollWidth, out: out.slice(0, 15) }; });
console.log(JSON.stringify(r)); await b.close();
