import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from '../lib/gsap';

/**
 * A section that has the screen to itself and is played by the scroll (Home FAQ, About "How a visit works").
 * Laptops and desktops: the section is tall and its content sits in a sticky frame under the header (the same
 * method as the Services stage, which survives the page-transition wrapper's transform). As the visitor scrolls
 * through it, the intro slides in, then each item rises in turn; the page moves on once the last one is in.
 * Phones and tablets: no stage; each item fades up as it reaches the screen.
 * Reduced motion: everything is simply there. Without JS, too: the hidden states are only set by script.
 * The site-wide reveal (lib/reveal.ts) leaves these sections alone.
 */
const STAGE = '(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)';

interface Props {
  labelledBy: string;
  /** extra classes for the section, e.g. "band" for the lighter background */
  className?: string;
  /** what slides in first, and the items that rise in turn */
  intro: string;
  items: string;
  children: ReactNode;
}

export function ScrollStage({ labelledBy, className = '', intro: introSel, items: itemsSel, children }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const intro = el.querySelector(introSel);
    const items = el.querySelectorAll(itemsSel);
    const mm = gsap.matchMedia();

    mm.add(STAGE, () => {
      el.classList.add('is-stage');
      // every start state is set up front: a staggered tween only renders its later items when their turn comes
      gsap.set(intro, { x: -60, autoAlpha: 0 });
      gsap.set(items, { y: 70, autoAlpha: 0, scale: 0.96 });
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: el, start: 'top 65%', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
      });
      tl.to(intro, { x: 0, autoAlpha: 1, duration: 0.6 })
        .to(items, { y: 0, autoAlpha: 1, scale: 1, duration: 0.6, stagger: 0.32 }, '-=0.25')
        .to({}, { duration: 0.35 }); // a short hold with everything in, before the page moves on
      return () => el.classList.remove('is-stage');
    });

    mm.add('(max-width: 1023px), (max-height: 599px)', () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(intro, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: intro, start: 'top 85%', once: true } });
      items.forEach((it) => {
        gsap.fromTo(it, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: it, start: 'top 90%', once: true } });
      });
    });

    return () => mm.revert();
  }, [introSel, itemsSel]);

  return (
    <section ref={ref} className={`sec stage ${className}`.trim()} aria-labelledby={labelledBy}>
      <div className="stage-sticky">{children}</div>
    </section>
  );
}
