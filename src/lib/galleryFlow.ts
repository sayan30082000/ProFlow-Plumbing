import { useLayoutEffect, type RefObject } from 'react';

const SPEED = 38; // px per second the strip drifts on its own, left to right
const SCROLL_PUSH = 0.6; // how much a scroll adds to the drift (px of strip per px scrolled)
/** The photo set is repeated this many times so the strip never runs out. */
export const FLOW_SETS = 3;

/**
 * The About photo strip: a full-width row that flows left to right by itself, faster while you scroll.
 * The photo nearest the middle of the screen sits largest, and every picture zooms with the scroll:
 * out as the strip comes up the screen, gently back in as it leaves. Paused while off screen.
 * With reduced motion it stays a plain row you can swipe.
 */
export function useFlowStrip(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const flow = ref.current;
    const track = flow?.querySelector<HTMLElement>('.flow-track');
    if (!flow || !track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    flow.classList.add('is-live');

    const cards = Array.from(track.querySelectorAll<HTMLElement>('.flow-card'));
    const imgs = cards.map((c) => c.querySelector<HTMLElement>('img'));
    let setW = 0;
    let base: { left: number; w: number }[] = [];
    const measure = () => {
      setW = track.scrollWidth / FLOW_SETS;
      base = cards.map((c) => ({ left: c.offsetLeft, w: c.offsetWidth }));
    };
    measure();

    let x = 0;
    let lastY = window.scrollY;
    let last = performance.now();
    let raf = 0;
    let visible = false;

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      x += SPEED * dt + Math.abs(y - lastY) * SCROLL_PUSH;
      lastY = y;
      const shift = setW ? (((x % setW) + setW) % setW) - setW : 0;
      track.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;

      // the photo nearest the middle sits largest
      const vw = flow.clientWidth;
      cards.forEach((c, i) => {
        const b = base[i];
        if (!b) return;
        const cx = b.left + b.w / 2 + shift;
        const d = Math.min(1.2, Math.abs(cx - vw / 2) / (vw / 2));
        c.style.transform = `scale(${(1 - 0.12 * d).toFixed(4)})`;
      });

      // scroll zoom: p is 0 as the strip enters at the bottom and 1 as it leaves at the top
      const r = flow.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      const z = p < 0.5 ? 1.3 - 0.6 * p : 1 + 0.3 * (p - 0.5);
      imgs.forEach((img) => img && (img.style.transform = `scale(${z.toFixed(4)})`));

      if (visible) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        lastY = window.scrollY;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(flow);
    const ro = new ResizeObserver(measure);
    ro.observe(track);

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      flow.classList.remove('is-live');
      track.style.removeProperty('transform');
      cards.forEach((c) => c.style.removeProperty('transform'));
      imgs.forEach((img) => img?.style.removeProperty('transform'));
    };
  }, [ref]);
}
