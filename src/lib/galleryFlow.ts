import { useLayoutEffect, type RefObject } from 'react';
import { gsap } from './gsap';

/** How far each photo drifts (px) while the gallery crosses the screen: different speeds read as a slow flow.
 *  Photos stacked above one another differ by no more than the grid gap, so they never touch. */
const DRIFT = [20, 44, 52, 60];

/**
 * The About gallery, driven by the scroll: the four photos float up at slightly different speeds, each opens
 * out from a smaller window as it arrives, and the picture inside zooms out as it comes into view and gently
 * back in as it leaves. Phones keep the zoom and the opening but not the drift (the photos are stacked there).
 * Nothing runs with reduced motion.
 */
export function useGalleryFlow(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    const mm = gsap.matchMedia();
    mm.add(
      { wide: '(min-width: 768px) and (prefers-reduced-motion: no-preference)', narrow: '(max-width: 767px) and (prefers-reduced-motion: no-preference)' },
      (c) => {
        const wide = Boolean(c.conditions?.wide);
        g.querySelectorAll<HTMLElement>('.photo').forEach((fig, i) => {
          const img = fig.querySelector('img');
          if (wide) {
            const d = DRIFT[i] ?? 40;
            gsap.fromTo(fig, { y: d }, { y: -d, ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
          }
          gsap.fromTo(
            fig,
            { clipPath: 'inset(12% 9% 12% 9% round 8px)' },
            { clipPath: 'inset(0% 0% 0% 0% round 8px)', ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'top 50%', scrub: 0.8 } },
          );
          if (img) {
            gsap
              .timeline({ scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: 0.8 } })
              .fromTo(img, { scale: 1.32 }, { scale: 1, ease: 'none', duration: 1 })
              .to(img, { scale: 1.14, ease: 'none', duration: 1 });
          }
        });
      },
      g,
    );
    return () => mm.revert();
  }, [ref]);
}
