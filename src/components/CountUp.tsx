import { useEffect, useRef } from 'react';
import { isToken } from '../content/business';

/**
 * A price that counts up from zero the first time it scrolls into view ("$0" … "$149"), easing out so it
 * settles gently. The final text is always in the page for screen readers and stays the width it will end
 * at, so nothing around it shifts. Placeholder [tokens] and reduced motion just show the value.
 */
export function CountUp({ value, ms = 1400 }: { value: string; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const m = /^(\D*)([\d,]+)(.*)$/.exec(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || !m || isToken(value)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const [, pre, num, post] = m;
    const to = Number(num.replace(/,/g, ''));
    const fmt = (v: number) => `${pre}${Math.round(v).toLocaleString('en-US')}${post}`;
    let raf = 0;
    el.textContent = fmt(0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now() + 250;
        const tick = (now: number) => {
          const k = Math.min(1, Math.max(0, (now - t0) / ms));
          el.textContent = fmt(to * (1 - Math.pow(1 - k, 4)));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value, ms]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!m || isToken(value)) return <>{value}</>;
  return (
    <span className="count">
      <span className="sr">{value}</span>
      <span className="count-ghost" aria-hidden="true">{value}</span>
      <span className="count-live" aria-hidden="true" ref={ref}>{value}</span>
    </span>
  );
}
