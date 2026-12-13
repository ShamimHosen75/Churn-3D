// Dimensional drips at the hero's lower edge. Deterministic widths and depths, shaded like tubes.
const DRIPS: [number, number, number][] = [
  // x (%), width (px at 1280), depth (px)
  [2.6, 52, 62], [7.2, 26, 22], [12.4, 30, 30], [16.8, 44, 40], [21.6, 22, 18], [25, 26, 52], [29.6, 34, 28],
  [33.5, 20, 22], [36.2, 40, 74], [41, 36, 50], [45, 54, 58], [49.8, 28, 46], [52.5, 22, 30], [55.2, 22, 92],
  [58.6, 30, 30], [62.6, 32, 100], [66.4, 20, 16], [70.6, 26, 22], [75.6, 48, 70], [80.2, 38, 80], [84.6, 22, 60],
  [88.4, 22, 20], [91.6, 30, 52], [96.8, 44, 78],
];

// Flat top hidden in the band, rounded bottom.
const tube = (x0: number, w: number, h: number) => {
  const r = w / 2;
  return `M${x0} 0 H${x0 + w} V${h - r} A${r} ${r} 0 0 1 ${x0} ${h - r} Z`;
};

export function HeroDrips() {
  return (
    <div className="drips" aria-hidden="true">
      <svg className="drips__svg" viewBox="0 0 1280 110" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tube" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" className="drips__dark" />
            <stop offset="0.28" className="drips__mid" />
            <stop offset="0.42" className="drips__hi" />
            <stop offset="0.62" className="drips__mid" />
            <stop offset="1" className="drips__dark" />
          </linearGradient>
          <linearGradient id="band" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" className="drips__mid" />
            <stop offset="1" className="drips__dark" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="1280" height="24" fill="url(#band)" />
        {DRIPS.map(([x, w, d], i) => (
          <path key={i} d={tube((x / 100) * 1280 - w / 2, w, 24 + d)} fill="url(#tube)" />
        ))}
      </svg>
    </div>
  );
}
