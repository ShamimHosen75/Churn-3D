import { useEffect, useRef } from 'react';

const HIDE_OVER = 'a, button, input, textarea, select, label, [role="button"], .builder, .copy, .rail, .card__body';

/** Small cream "‹ DRAG ›" disc that trails a fine pointer over the artwork. pointer-events: none throughout. */
export function DragFollower() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    const reduce = { get matches() { return document.documentElement.classList.contains('calm'); } };
    const el = ref.current!;
    let x = -200;
    let y = -200;
    let tx = x;
    let ty = y;
    let vx = 0;
    let visible = false;
    let raf = 0;
    const tick = () => {
      const nx = x + (tx - x) * 0.2;
      const ny = y + (ty - y) * 0.2;
      vx = nx - x;
      x = nx;
      y = ny;
      const stretch = Math.min(0.14, Math.abs(vx) * 0.006);
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${visible ? 1 + stretch : 0.4}, ${visible ? 1 - stretch * 0.7 : 0.4})`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !fine.matches || reduce.matches) return;
      const t = e.target instanceof Element ? e.target : null;
      const over = !!t?.closest('[data-follower]') && !t?.closest(HIDE_OVER);
      if (over !== visible) {
        visible = over;
        el.classList.toggle('is-visible', over);
      }
      tx = e.clientX;
      ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      visible = false;
      el.classList.remove('is-visible');
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} className="follower" aria-hidden="true">
      <span>‹</span> Drag <span>›</span>
    </div>
  );
}
