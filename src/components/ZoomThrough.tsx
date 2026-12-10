import { useEffect, useRef, useState } from 'react';
import type { Photo as PhotoData } from '../content/photos';
import { Photo } from './Photo';

const DWELL = 3000; // ms on each photo before flying through to the next

/**
 * A stack of photos you fly through: the one in front drifts slowly towards you, then rushes past the
 * camera (scales up, fades, softens) while the next one rises out of the distance. It only runs while it
 * is on screen and not inside a parked frame ([data-zt-off], set by the services stage on the services
 * you are not reading). Reduced motion: it stays on the first photo.
 */
export function ZoomThrough({ photos, sizes, widths, eager = false }: { photos: PhotoData[]; sizes: string; widths: number[]; eager?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const n = photos.length;

  useEffect(() => {
    const el = ref.current;
    if (!el || n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    const t = window.setInterval(() => {
      if (!seen || document.hidden || el.closest('[data-zt-off]') || el.matches(':hover')) return;
      setAt((a) => (a + 1) % n);
    }, DWELL);
    return () => {
      io.disconnect();
      window.clearInterval(t);
    };
  }, [n]);

  return (
    <div className="zt" ref={ref}>
      {photos.map((p, i) => {
        const z = i === at ? 'on' : i === (at - 1 + n) % n ? 'past' : 'next';
        return (
          <div className="zt-layer" data-z={z} key={p.id} aria-hidden={i !== at ? 'true' : undefined}>
            <Photo photo={p} sizes={sizes} widths={widths} eager={eager && i === 0} />
          </div>
        );
      })}
      <span className="zt-dots" aria-hidden="true">
        {photos.map((p, i) => <i key={p.id} data-on={i === at ? '' : undefined} />)}
      </span>
    </div>
  );
}
