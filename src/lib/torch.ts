import { useEffect, useRef } from 'react';

/**
 * The plumber's torch: one shared pointer tracker for everything the cursor lights
 * (the header strip, the hero photo, the point light in the valve scene).
 * Mouse only; callers decide whether to subscribe (never on touch or reduced motion).
 * Updates are batched into one rAF, and each subscriber writes only to its own element.
 */
type Target = (x: number, y: number) => void;

const targets = new Set<Target>();
let px = -9999;
let py = -9999;
let raf = 0;

const flush = () => {
  raf = 0;
  targets.forEach((t) => t(px, py));
};
const schedule = () => {
  if (!raf) raf = requestAnimationFrame(flush);
};
const onMove = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return;
  px = e.clientX;
  py = e.clientY;
  schedule();
};
const onLeave = () => {
  px = -9999;
  py = -9999;
  schedule();
};

function add(t: Target) {
  targets.add(t);
  if (targets.size === 1) {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  }
  t(px, py);
}

function remove(t: Target) {
  targets.delete(t);
  if (!targets.size) {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('scroll', schedule);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
}

/** Subscribe while `enabled`. The callback receives viewport coordinates (-9999 when the pointer is away). */
export function useTorch(cb: Target, enabled: boolean) {
  const ref = useRef(cb);
  useEffect(() => {
    ref.current = cb;
  });
  useEffect(() => {
    if (!enabled) return;
    const t: Target = (x, y) => ref.current(x, y);
    add(t);
    return () => remove(t);
  }, [enabled]);
}
