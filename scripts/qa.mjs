// Interaction + visual QA. Usage: node scripts/qa.mjs [baseUrl] [referenceMp4]
// Runs against a dev or preview server. Writes captures to qa-output/.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = (process.argv[2] || 'http://localhost:4173/').replace(/\/?$/, '/');
const VIDEO = process.argv[3] || process.env.CHURN_REFERENCE || '';
const OUT = 'qa-output';
mkdirSync(OUT, { recursive: true });
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

const browser = await chromium.launch();
const errors = [];
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1, ...opts });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('requestfailed', (r) => errors.push('request failed ' + r.url()));
  return page;
}
const settle = (page) => page.waitForFunction(() => !window.__churn.busy, null, { timeout: 8000 });
const state = (page) =>
  page.evaluate(() => ({
    current: window.__churn.current,
    scenes: document.querySelectorAll('.hero [data-scene]').length,
    copies: document.querySelectorAll('.hero [data-copy]').length,
    title: document.querySelector('.hero [data-copy="cur"] .copy__title')?.getAttribute('aria-label'),
    builder: document.querySelector('.builder__flavour')?.textContent,
    count: document.querySelector('.rail__count')?.textContent,
    clip: document.querySelector('[data-bg="in"]') !== null,
  }));

// ---------- Visual: settled flavours and the first crossover ----------
{
  const page = await newPage();
  await page.goto(BASE + '?qa', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.__churn.freezeAmbient(true));
  await page.mouse.move(2, 2);
  for (let i = 0; i < 6; i++) {
    if (i) {
      await page.evaluate((i) => window.__churn.go(i), i);
      await settle(page);
    }
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/settled-${i + 1}.png` });
  }
  await page.evaluate(() => window.__churn.go(0));
  await settle(page);
  await page.evaluate(() => {
    window.__churn.pause();
    window.__churn.next();
  });
  for (const f of [30, 33, 36, 39, 42, 48, 54]) {
    await page.evaluate((f) => window.__churn.seekFrame(f), f);
    await page.waitForTimeout(80);
    await page.screenshot({ path: `${OUT}/swap-f${f}.png` });
  }
  await page.evaluate(() => window.__churn.complete());
  await page.close();
  if (VIDEO && existsSync(VIDEO)) {
    const pairs = [
      ['settled-1', 0], ['settled-2', 60], ['settled-3', 100], ['settled-4', 160], ['settled-5', 220], ['settled-6', 255],
      ['swap-f30', 30], ['swap-f33', 33], ['swap-f36', 36], ['swap-f39', 39], ['swap-f42', 42], ['swap-f48', 48],
    ];
    for (const [name, f] of pairs) {
      const ref = `${OUT}/ref-f${f}.png`;
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', VIDEO, '-vf', `select=eq(n\\,${f})`, '-frames:v', '1', ref]);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${OUT}/${name}.png`, '-i', ref, '-filter_complex', '[0][1]hstack', `${OUT}/cmp-${name}.png`]);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${OUT}/${name}.png`, '-i', ref, '-filter_complex', '[1]format=rgba,colorchannelmixer=aa=0.5[r];[0][r]overlay', `${OUT}/overlay-${name}.png`]);
    }
    check('reference comparisons written', true, `${pairs.length} side-by-side + 50% overlays in ${OUT}/`);
  }
}

// ---------- Hero controller ----------
{
  const page = await newPage();
  await page.goto(BASE + '?qa', { waitUntil: 'networkidle' });
  await page.click('button[aria-label="Next flavour"]');
  await settle(page);
  let s = await state(page);
  check('next arrow → Pistachio Silk', s.current === 1 && s.title === 'Pistachio Silk' && s.builder === 'Pistachio Silk', JSON.stringify(s));
  check('no double glasses / copies after swap', s.scenes === 1 && s.copies === 1 && !s.clip);
  await page.click('button[aria-label="Previous flavour"]');
  await settle(page);
  await page.click('button[aria-label="Previous flavour"]');
  await settle(page);
  s = await state(page);
  check('previous wraps 01 → 06', s.current === 5 && s.title === 'Blackout Malt', JSON.stringify(s));
  await page.click('button[aria-label="Next flavour"]');
  await settle(page);
  check('next wraps 06 → 01', (await state(page)).current === 0);
  for (let i = 0; i < 5; i++) await page.click('button[aria-label="Next flavour"]', { delay: 10 });
  await settle(page);
  await page.waitForTimeout(100);
  await settle(page);
  s = await state(page);
  check('5 rapid clicks settle on the latest destination', s.current === 5 && s.scenes === 1 && s.copies === 1, JSON.stringify(s));
  for (let i = 0; i < 6; i++) {
    await page.click(`.rail__thumbs li:nth-child(${i + 2}) button`);
    await settle(page);
    const st = await state(page);
    if (st.current !== i || st.scenes !== 1) check(`thumbnail ${i + 1}`, false, JSON.stringify(st));
  }
  check('all six thumbnails select their flavour', true);
  // keyboard
  await page.focus('.rail__thumbs li:nth-child(2) button');
  await page.keyboard.press('ArrowRight');
  await settle(page);
  check('ArrowRight in hero advances', (await state(page)).current === 0 || (await state(page)).current === 1);
  await page.evaluate(() => window.__churn.go(0));
  await settle(page);
  // mouse drag left → next; short drag cancels
  await page.mouse.move(640, 300);
  await page.mouse.down();
  await page.mouse.move(600, 302, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  check('short drag cancels', (await state(page)).current === 0 && !(await page.evaluate(() => window.__churn.busy)));
  await page.mouse.move(700, 300);
  await page.mouse.down();
  await page.mouse.move(520, 305, { steps: 8 });
  await page.mouse.up();
  await settle(page);
  check('drag left goes to next', (await state(page)).current === 1);
  // wheel never changes the flavour
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.mouse.move(640, 300);
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(400);
  check('mouse wheel scrolls the page, not the slides', (await state(page)).current === 1 && (await page.evaluate(() => scrollY)) > 0);
  // pricing
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => window.__churn.go(0));
  await settle(page);
  const total = () => page.textContent('.add-to-bag__total');
  check('Cherry default total $8.25, FROM $7.25', (await total()) === '$8.25' && (await page.textContent('.hero [data-copy="cur"] .copy__amount')) === '$7.25');
  for (const t of ['Extra cherry ribbon', 'Chocolate shavings', 'A second cherry']) await page.click(`.finish__row:has-text("${t}")`);
  await page.click('button[aria-label="Increase quantity"]');
  check('all finishes × 2 = $19.50', (await total()) === '$19.50', await total());
  await page.click('.seg__opt:has-text("Spoon-only")');
  check('thickness helper updates', (await page.textContent('.builder__helper')).startsWith('Spoon-only'));
  await page.click('.seg__opt:has-text("Thick") >> nth=0');
  // product-specific state
  await page.evaluate(() => window.__churn.go(1));
  await settle(page);
  const pistachioTotal = await total();
  await page.evaluate(() => window.__churn.go(0));
  await settle(page);
  check('builder state kept per product', pistachioTotal === '$8.75' && (await total()) === '$19.50', `${pistachioTotal} / ${await total()}`);
  // bag + persistence
  await page.click('.add-to-bag');
  await page.click('[data-bag-trigger]');
  check('bag drawer opens with line', (await page.locator('.bag__line').count()) === 1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  check('Escape closes bag and returns focus', (await page.locator('.bag').isHidden()) && (await page.evaluate(() => document.activeElement?.hasAttribute('data-bag-trigger'))));
  await page.reload({ waitUntil: 'networkidle' });
  await page.click('[data-bag-trigger]');
  check('bag persists across reload', (await page.locator('.bag__line').count()) === 1 && (await page.textContent('.bag__subtotal')).includes('$19.50'));
  await page.click('.bag__line button[aria-label="Increase quantity"]');
  check('bag quantity change', (await page.textContent('.bag__subtotal')).includes('$29.25'));
  await page.click('.bag__remove');
  check('remove → empty state', (await page.locator('.bag__empty').count()) === 1);
  await page.keyboard.press('Escape');
  // filters
  await page.click('.filters button:has-text("Nut")');
  const nut = await page.locator('.card').count();
  await page.click('.filters button:has-text("Cocoa")');
  const cocoa = await page.locator('.card').count();
  await page.click('.filters button:has-text("All")');
  check('filters update grid', nut === 2 && cocoa === 1 && (await page.locator('.card').count()) === 6, `nut ${nut} cocoa ${cocoa}`);
  await page.click('.card--banoffee .card__add');
  check('ADD + adds default config', (await page.getAttribute('[data-bag-trigger]', 'aria-label')).includes('1 item'));
  await page.click('.card--ube .card__explore');
  await settle(page);
  await page.waitForTimeout(1200);
  check('Explore flavour selects drink and returns to hero', (await state(page)).current === 4 && (await page.evaluate(() => scrollY)) < 5);
  // anchors
  for (const [label, id] of [['Menu', '#menu'], ['Ingredients', '#ingredients'], ['Visit', '#visit']]) {
    await page.click(`.header__nav a:has-text("${label}")`);
    await page.waitForTimeout(1300);
    const top = await page.evaluate((id) => document.querySelector(id).getBoundingClientRect().top, id);
    check(`nav ${label} lands under header`, Math.abs(top - 82) < 12, `top ${Math.round(top)}`);
  }
  check('header switches to dark over footer', await page.evaluate(() => document.querySelector('.header').classList.contains('header--dark')));
  // newsletter
  await page.fill('#signup-email', 'not-an-email');
  await page.click('.signup button');
  check('newsletter rejects invalid email', (await page.getAttribute('#signup-email', 'aria-invalid')) === 'true');
  await page.fill('#signup-email', 'someone@example.com');
  await page.click('.signup button');
  const msg = await page.textContent('#signup-status');
  check('newsletter says delivery is unconfigured, clears field', /aren’t connected/.test(msg) && (await page.inputValue('#signup-email')) === '');
  check('no horizontal page scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.close();
}

// ---------- Touch: vertical swipe scrolls, horizontal swipe changes ----------
{
  const page = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await page.goto(BASE + '?qa', { waitUntil: 'networkidle' });
  check('touch-action pan-y on hero', (await page.evaluate(() => getComputedStyle(document.querySelector('.hero')).touchAction)) === 'pan-y');
  const box = await page.locator('.hero__art').boundingBox();
  const swipe = (dx, dy) =>
    page.evaluate(
      ({ x, y, dx, dy }) => {
        const el = document.querySelector('.hero__art');
        const fire = (type, cx, cy) =>
          el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: cx, clientY: cy, button: 0, isPrimary: true }));
        fire('pointerdown', x, y);
        for (let i = 1; i <= 6; i++) fire('pointermove', x + (dx * i) / 6, y + (dy * i) / 6);
        fire('pointerup', x + dx, y + dy);
      },
      { x: box.x + box.width / 2, y: box.y + box.height / 2, dx, dy },
    );
  await swipe(5, 160);
  await page.waitForTimeout(300);
  check('vertical swipe does not change flavour', (await state(page)).current === 0);
  await swipe(-160, 8);
  await settle(page);
  check('horizontal swipe changes flavour', (await state(page)).current === 1);
  check('follower hidden on touch', await page.evaluate(() => getComputedStyle(document.querySelector('.follower')).display === 'none'));
  check('no horizontal scroll at 390', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.close();
}

// ---------- Reduced motion ----------
{
  // The owner asked for motion even when the OS asks for less; calm mode is ?calm.
  const rm = await newPage({ reducedMotion: 'reduce' });
  await rm.goto(BASE + '?qa', { waitUntil: 'networkidle' });
  check('OS reduced motion: floats still animate', (await rm.evaluate(() => getComputedStyle(document.querySelector('.float--1')).animationName)) !== 'none');
  await rm.click('button[aria-label="Next flavour"]');
  await rm.waitForTimeout(150);
  check('OS reduced motion: swap still animates', (await state(rm)).scenes === 2);
  await rm.close();
  const page = await newPage({ reducedMotion: 'reduce' });
  await page.goto(BASE + '?qa&calm', { waitUntil: 'networkidle' });
  await page.click('button[aria-label="Next flavour"]');
  await page.waitForTimeout(50);
  const s = await state(page);
  check('reduced motion: immediate swap', s.current === 1 && s.scenes === 1);
  check('reduced motion: marquee paused', (await page.evaluate(() => getComputedStyle(document.querySelector('.marquee__track')).animationName)) === 'none');
  await page.evaluate(() => window.scrollTo(0, document.querySelector('#ingredients').offsetTop));
  check('reduced motion: heading visible', await page.evaluate(() => getComputedStyle(document.querySelector('.stack-title__char')).transform === 'none'));
  await page.close();
}

// ---------- Responsive captures ----------
for (const [w, h] of [[1440, 900], [1280, 760], [1024, 768], [768, 1024], [390, 844], [360, 800]]) {
  const page = await newPage({ viewport: { width: w, height: h } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}/viewport-${w}x${h}.png` });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const clipped = await page.evaluate(() =>
    [...document.querySelectorAll('.header button, .header a, .rail button')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.right > innerWidth + 1 || r.left < -1;
    }).length,
  );
  check(`${w}×${h}: no horizontal overflow, controls in bounds`, overflow <= 0 && clipped === 0, `overflow ${overflow}, clipped ${clipped}`);
  await page.close();
}

check('no console errors or failed requests', errors.length === 0, errors.slice(0, 5).join(' | '));
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
