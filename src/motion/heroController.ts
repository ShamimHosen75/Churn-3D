import gsap from 'gsap';
import { FLAVOURS, type Palette } from '../data/flavours';
import { clamp, kf, seg, type Keys } from './curves';
import { wipePath } from './liquid';

/**
 * Single controller for the hero flavour swap.
 * Every visual during the crossover is a pure function of `s` (seconds since the swap started),
 * so the timeline is interrupt-safe, deterministic and seekable for visual QA.
 */

export const SWAP_SECONDS = 0.9;

// Measured from the first forward swap in the reference (f27 = 0 s, 30 fps), as fractions of viewport width.
const IN_X: Keys = [
  [0, 0.62],
  [0.1, 0.36],
  [0.2, 0.065],
  [0.3, -0.115],
  [0.4, -0.085],
  [0.5, -0.028],
  [0.62, 0.007],
  [0.76, 0],
];
const OUT_X: Keys = [
  [0, 0],
  [0.1, -0.016],
  [0.2, -0.075],
  [0.3, -0.255],
  [0.4, -0.47],
  [0.5, -0.72],
  [0.62, -1],
];
const IN_ROT: Keys = [
  [0, 3],
  [0.25, -2.5],
  [0.38, 2.6],
  [0.5, -1],
  [0.62, 0.35],
  [0.76, 0],
];
const OUT_ROT: Keys = [
  [0, 0],
  [0.25, -1.5],
  [0.5, -4],
];

export type Dir = 1 | -1;

export interface HeroCallbacks {
  /** Render outgoing + incoming layers synchronously (flushSync). */
  start(from: number, to: number, dir: Dir): void;
  /** Swap builder content to the incoming flavour (called once, mid-swap). */
  swapPanel(to: number): void;
  /** Commit the incoming flavour as current (flushSync). */
  end(to: number): void;
}

const THEME_KEYS: (keyof Palette)[] = ['glow', 'base', 'edge', 'word', 'ink', 'slogan', 'accent', 'accentInk'];

export function applyTheme(index: number) {
  const p = FLAVOURS[index].palette;
  const root = document.documentElement;
  for (const k of THEME_KEYS) root.style.setProperty(`--t-${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}`, p[k]);
  root.dataset.heroTone = p.tone;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.base);
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Els {
  inBg: HTMLElement;
  outWord: HTMLElement[];
  inWord: HTMLElement[];
  outScene: HTMLElement;
  inScene: HTMLElement;
  outLayers: HTMLElement[];
  inLayers: HTMLElement[];
  outCopy: HTMLElement | null;
  inCopyParts: HTMLElement[];
  inTitleChars: HTMLElement[];
  panel: HTMLElement | null;
}

let intro: gsap.core.Timeline | null = null;
/** The page-load intro animates the same elements a swap does, so a swap settles it first. */
export function setIntro(tl: gsap.core.Timeline | null) {
  intro = tl;
}
export function settleIntro() {
  if (!intro) return;
  const tl = intro;
  intro = null;
  tl.progress(1).kill();
}

export class HeroController {
  current = 0;
  private target: number | null = null;
  private queued: { index: number; dir: Dir } | null = null;
  private tween: gsap.core.Tween | null = null;
  private dir: Dir = 1;
  private els: Els | null = null;
  private panelSwapped = false;
  private themed = false;
  private proxy = { s: 0 };
  paused = false;

  constructor(
    private root: HTMLElement,
    private cb: HeroCallbacks,
  ) {}

  get busy() {
    return this.target !== null;
  }

  next() {
    this.go((this.queuedOrTarget() + 1) % FLAVOURS.length, 1);
  }
  prev() {
    this.go((this.queuedOrTarget() - 1 + FLAVOURS.length) % FLAVOURS.length, -1);
  }
  private queuedOrTarget() {
    return this.queued?.index ?? this.target ?? this.current;
  }

  go(index: number, dir?: Dir) {
    const d: Dir = dir ?? (index > this.queuedOrTarget() ? 1 : -1);
    if (this.busy) {
      // Keep only the latest destination; settle the running swap first.
      this.queued = index === this.target ? null : { index, dir: d };
      this.tween?.timeScale(1.7);
      return;
    }
    if (index === this.current) return;
    this.begin(index, d);
  }

  private begin(to: number, dir: Dir) {
    settleIntro();
    const from = this.current;
    this.target = to;
    this.dir = dir;
    this.panelSwapped = false;
    this.themed = false;
    this.cb.start(from, to, dir);
    this.els = this.collect();
    if (reducedMotion() || !this.els) {
      this.cb.swapPanel(to);
      applyTheme(to);
      this.finish();
      return;
    }
    this.els.inBg.style.clipPath = wipePath(0, this.root.clientWidth, this.root.clientHeight);
    this.proxy.s = 0;
    this.render(0);
    this.tween = gsap.to(this.proxy, {
      s: SWAP_SECONDS,
      duration: SWAP_SECONDS,
      ease: 'none',
      paused: this.paused,
      onUpdate: () => this.render(this.proxy.s),
      onComplete: () => this.finish(),
    });
  }

  private collect(): Els | null {
    const q = (sel: string) => this.root.querySelector<HTMLElement>(sel);
    const qa = (sel: string) => Array.from(this.root.querySelectorAll<HTMLElement>(sel));
    const inBg = q('[data-bg="in"]');
    const outScene = q('[data-scene="cur"]');
    const inScene = q('[data-scene="in"]');
    if (!inBg || !outScene || !inScene) return null;
    return {
      inBg,
      outWord: qa('[data-bg="cur"] [data-char]'),
      inWord: qa('[data-bg-word="in"] [data-char]'),
      outScene,
      inScene,
      outLayers: Array.from(outScene.querySelectorAll<HTMLElement>('[data-layer]')),
      inLayers: Array.from(inScene.querySelectorAll<HTMLElement>('[data-layer]')),
      outCopy: q('[data-copy="cur"]'),
      inCopyParts: qa('[data-copy="in"] [data-part]'),
      inTitleChars: qa('[data-copy="in"] [data-title-char]'),
      panel: q('[data-panel-content]'),
    };
  }

  /** Pure render of the crossover at `s` seconds. */
  render(s: number) {
    const e = this.els;
    if (!e) return;
    const W = this.root.clientWidth;
    const H = this.root.clientHeight;
    const d = this.dir;
    const narrow = W < 820;

    // Background pour: always top-down, regardless of direction.
    e.inBg.style.clipPath = wipePath(s, W, H) || 'none';

    // Giant letters exchange independently.
    e.outWord.forEach((el, i) => {
      const p = seg(s, 0.1 + i * 0.028, 0.32);
      el.style.transform = `translate3d(${-d * p * 60}px, ${p * 22}%, 0) scaleY(${1 - p * 0.38}) skewX(${d * p * 8}deg)`;
      el.style.opacity = String(1 - p * 0.7);
    });
    e.inWord.forEach((el, i) => {
      const p = seg(s, 0.16 + i * 0.03, 0.36);
      el.style.transform = `translate3d(${d * (1 - p) * 80}px, ${-(1 - p) * 30}%, 0) scaleY(${1 + (1 - p) * 0.45}) skewX(${-d * (1 - p) * 12}deg)`;
      el.style.opacity = String(clamp(p * 1.4));
    });

    // Products travel horizontally; both stay outside the background clip.
    const span = narrow ? 1.1 : 1;
    this.moveScene(e.inLayers, IN_X, IN_ROT, d * span, W, s, true);
    this.moveScene(e.outLayers, OUT_X, OUT_ROT, d * span, W, s, false);
    e.inScene.style.opacity = String(clamp(s / 0.06));
    e.outScene.style.opacity = String(1 - seg(s, 0.5, 0.1));

    // Copy: old block softens out, new one resolves headline → body → tags → price.
    if (e.outCopy) {
      const p = seg(s, 0.12, 0.22);
      e.outCopy.style.opacity = String(1 - p);
      e.outCopy.style.filter = p > 0.01 && p < 0.99 ? `blur(${p * 5}px)` : '';
      e.outCopy.style.transform = `translate3d(${-d * p * 26}px,0,0)`;
    }
    e.inTitleChars.forEach((el, i) => {
      const p = seg(s, 0.3 + i * 0.022, 0.3);
      el.style.opacity = String(p);
      el.style.transform = `translate3d(${d * (1 - p) * 18}px, ${(1 - p) * 0.45}em, 0) skewX(${-(1 - p) * 14 * d}deg) rotate(${(1 - p) * 7 * d}deg)`;
    });
    e.inCopyParts.forEach((el) => {
      const at = Number(el.dataset.part);
      const p = seg(s, at, 0.28);
      el.style.opacity = String(p);
      el.style.transform = `translate3d(0, ${(1 - p) * 14}px, 0)`;
    });

    // Builder: soften in place, swap content and theme, sharpen again. Panel geometry never moves.
    if (s >= 0.36 && !this.themed) {
      this.themed = true;
      applyTheme(this.target!);
    }
    if (s >= 0.4 && !this.panelSwapped) {
      this.panelSwapped = true;
      this.cb.swapPanel(this.target!);
    }
    if (e.panel) {
      const out = seg(s, 0, 0.22);
      const back = seg(s, 0.44, 0.34);
      const blur = s < 0.42 ? out * 7 : (1 - back) * 7;
      const op = s < 0.42 ? 1 - out * 0.85 : 0.15 + back * 0.85;
      e.panel.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
      e.panel.style.opacity = String(op);
    }
  }

  private moveScene(layers: HTMLElement[], X: Keys, ROT: Keys, k: number, W: number, s: number, incoming: boolean) {
    for (const el of layers) {
      const depth = Number(el.dataset.depth) || 1;
      const isGlass = el.dataset.layer === 'glass';
      // Ingredients trail the incoming glass and lead the outgoing one, and travel farther.
      const ls = incoming ? s - (depth - 1) * 0.28 : s + (depth - 1) * 0.12;
      const x = kf(ls, X) * k;
      const v = (kf(ls + 0.012, X) - kf(ls - 0.012, X)) / 0.024;
      const tx = x * W * depth;
      const lift = incoming ? (1 - seg(s, 0, 0.55)) * (depth - 1) * -70 : seg(s, 0.15, 0.4) * (depth - 1) * 50;
      const rot = kf(ls, ROT) * k * (isGlass ? 1 : 2.2);
      el.style.transform = `translate3d(${tx.toFixed(1)}px, ${lift.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      // Motion blur only on ingredients; the glass stays sharp.
      const blur = isGlass ? 0 : Math.min(9, Math.abs(v) * W * 0.0016 * depth);
      el.style.filter = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : '';
      if (!incoming && !isGlass) el.style.opacity = String(1 - seg(s, 0.28, 0.2));
    }
  }

  private finish() {
    const to = this.target!;
    this.tween?.kill();
    this.tween = null;
    if (!this.themed) applyTheme(to);
    if (!this.panelSwapped) this.cb.swapPanel(to);
    this.current = to;
    this.target = null;
    this.els = null;
    this.cb.end(to);
    // Clear every inline style the swap wrote; the rest state is pure CSS.
    this.root
      .querySelectorAll<HTMLElement>('[data-layer],[data-char],[data-scene],[data-copy],[data-part],[data-title-char],[data-panel-content]')
      .forEach((el) => {
        el.style.transform = '';
        el.style.filter = '';
        el.style.opacity = '';
      });
    const q = this.queued;
    this.queued = null;
    if (q && q.index !== this.current) this.begin(q.index, q.dir);
  }

  // ---- QA hooks: pause and seek the swap with ambient motion frozen ----
  pause() {
    this.paused = true;
    this.tween?.pause();
  }
  resume() {
    this.paused = false;
    this.tween?.resume();
  }
  seek(s: number) {
    if (!this.tween) return;
    this.tween.pause();
    this.proxy.s = clamp(s, 0, SWAP_SECONDS);
    this.render(this.proxy.s);
  }
  complete() {
    if (this.tween) {
      this.proxy.s = SWAP_SECONDS;
      this.render(SWAP_SECONDS);
      this.finish();
    }
  }

  destroy() {
    this.tween?.kill();
    this.tween = null;
  }
}
