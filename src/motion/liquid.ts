import { clamp, kf, seg } from './curves';

// Liquid wipe contour. Lobes are fixed (deterministic) so the same time always yields the same edge.
interface Lobe {
  c: number; // centre, fraction of width
  w: number; // half width, fraction of width
  d: number; // max depth, fraction of height
  lag: number; // seconds of delay before the lobe starts to hang
}

const LOBES: Lobe[] = [
  { c: 0.02, w: 0.055, d: 0.075, lag: 0.16 },
  { c: 0.105, w: 0.06, d: 0.11, lag: 0.2 },
  { c: 0.2, w: 0.05, d: 0.06, lag: 0.17 },
  { c: 0.275, w: 0.045, d: 0.095, lag: 0.23 },
  { c: 0.36, w: 0.065, d: 0.14, lag: 0.19 },
  { c: 0.46, w: 0.042, d: 0.07, lag: 0.21 },
  { c: 0.54, w: 0.06, d: 0.12, lag: 0.16 },
  { c: 0.635, w: 0.05, d: 0.08, lag: 0.24 },
  { c: 0.715, w: 0.058, d: 0.13, lag: 0.18 },
  { c: 0.805, w: 0.045, d: 0.075, lag: 0.22 },
  { c: 0.885, w: 0.06, d: 0.115, lag: 0.17 },
  { c: 0.975, w: 0.05, d: 0.085, lag: 0.2 },
];

// Hanging droplets beneath some lobes: [lobe index, size fraction of lobe width, appear time]
const DROPS: [number, number, number][] = [
  [1, 0.22, 0.27],
  [4, 0.18, 0.3],
  [6, 0.2, 0.26],
  [8, 0.16, 0.31],
  [10, 0.2, 0.28],
];

/** Base fill level (fraction of height) as a function of seconds since the transition started. */
export const wipeLevel = (s: number) =>
  kf(s, [
    [0.1, -0.2],
    [0.2, -0.02],
    [0.3, 0.31],
    [0.4, 0.66],
    [0.5, 0.97],
    [0.62, 1.3],
  ]);

/** Returns a CSS `path()` string clipping the incoming background. */
export function wipePath(s: number, W: number, H: number): string {
  const level = wipeLevel(s) * H;
  if (level >= H * 1.25) return '';
  const depths = LOBES.map((l) => l.d * H * seg(s, l.lag, 0.22));
  const edge = (x: number) => {
    const fx = x / W;
    let extra = 0;
    for (let i = 0; i < LOBES.length; i++) {
      const l = LOBES[i];
      const u = (fx - l.c) / l.w;
      if (u > -1 && u < 1) extra = Math.max(extra, depths[i] * Math.sqrt(1 - u * u));
    }
    return level + extra;
  };
  const step = Math.max(4, W / 260);
  let d = `M0 -2 L${W.toFixed(1)} -2 L${W.toFixed(1)} ${edge(W).toFixed(1)}`;
  for (let x = W - step; x > 0; x -= step) d += ` L${x.toFixed(1)} ${edge(x).toFixed(1)}`;
  d += ` L0 ${edge(0).toFixed(1)} Z`;
  for (const [li, size, t0] of DROPS) {
    const a = clamp((s - t0) / 0.18);
    if (a <= 0) continue;
    const l = LOBES[li];
    const r = Math.min(H * 0.022, l.w * W * size * (0.6 + 0.4 * a));
    const cx = l.c * W + (li % 2 ? 0.2 : -0.2) * l.w * W;
    const cy = level + depths[li] + r * 1.4 + a * H * 0.05;
    d += ` M${(cx - r).toFixed(1)} ${cy.toFixed(1)} a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0 a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0 Z`;
  }
  return `path('${d}')`;
}
