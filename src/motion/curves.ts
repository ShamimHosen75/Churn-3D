// Deterministic interpolation helpers for the hero choreography.
// Everything is a pure function of time so the timeline can be seeked for QA.

export type Keys = [number, number][];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Smooth (Catmull-Rom / cubic Hermite) interpolation through keyframes, flat outside the range. */
export function kf(s: number, keys: Keys): number {
  if (s <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (s >= last[0]) return last[1];
  let i = 0;
  while (s > keys[i + 1][0]) i++;
  const [t0, v0] = keys[i];
  const [t1, v1] = keys[i + 1];
  const prev = keys[i - 1] ?? keys[i];
  const next = keys[i + 2] ?? keys[i + 1];
  const dt = t1 - t0;
  const m0 = i === 0 ? 0 : ((v1 - prev[1]) / (t1 - prev[0])) * dt;
  const m1 = i + 2 >= keys.length ? 0 : ((next[1] - v0) / (next[0] - t0)) * dt;
  const u = (s - t0) / dt;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * m1;
}

export const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x: number) => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
/** 0→1 over [start, start+dur] with an ease. */
export const seg = (s: number, start: number, dur: number, ease = easeOutCubic) => ease((s - start) / dur);
