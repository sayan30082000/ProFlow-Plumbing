import { useLayoutEffect, useRef } from 'react';
import { reviews } from '../content/reviews';
import { useMediaQuery } from '../hooks/useMedia';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { ServiceIcon } from './Icons';
import { SectionHeading } from './SectionHeading';

/** Same family as the "How it works" stage: hold the section still and let the scroll drive what happens inside it. */
export const STAGE_QUERY = '(prefers-reduced-motion: no-preference) and (min-height: 600px)';

const TURN = 42; // degrees a card turns when it is one card-width from the centre
const DEPTH = 220; // px a card sinks back at that distance

/**
 * Reviews on a 3D rail. While the section is pinned, scrolling down slides the row of review cards sideways:
 * the card in the middle faces you, the ones either side turn away and sink back. The counter and the pipe
 * under the rail fill as you go. Reduced motion (or a very short screen): a plain row you swipe or scroll.
 */
export function ReviewStage() {
  const live = useMediaQuery(STAGE_QUERY);
  const secRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const pipeRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const sec = secRef.current;
    const view = viewRef.current;
    const track = trackRef.current;
    if (!sec || !view || !track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    if (!live) {
      sec.style.removeProperty('height');
      track.style.removeProperty('transform');
      cards.forEach((c) => { c.style.removeProperty('transform'); c.style.removeProperty('opacity'); c.removeAttribute('data-on'); });
      return;
    }

    let travel = 0;
    let step = 1;
    const measure = () => {
      const head = (document.querySelector('.site-header') as HTMLElement | null)?.offsetHeight ?? 0;
      sec.style.setProperty('--stage-top', `${head}px`);
      sec.style.setProperty('--stage-h', `${window.innerHeight - head}px`);
      const first = cards[0];
      step = cards.length > 1 ? cards[1].offsetLeft - first.offsetLeft : first.offsetWidth;
      travel = step * (cards.length - 1);
      // the section is one stage tall plus the sideways distance, so one px of scroll moves the rail one px
      sec.style.height = `${window.innerHeight - head + travel}px`;
    };

    let lastOn = -1;
    const render = (p: number) => {
      const x = -travel * p;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      cards.forEach((c, i) => {
        const d = (i * step + x) / step; // cards from the centre, signed
        const a = Math.min(Math.abs(d), 2.4);
        c.style.transform = `translate3d(0, 0, ${-a * DEPTH}px) rotateY(${Math.max(-70, Math.min(70, -d * TURN))}deg)`;
        c.style.opacity = String(1 - Math.min(a, 2) * 0.3);
      });
      const on = Math.round(p * (cards.length - 1));
      if (on !== lastOn) {
        cards.forEach((c, i) => c.toggleAttribute('data-on', i === on));
        if (countRef.current) countRef.current.textContent = String(on + 1).padStart(2, '0');
        lastOn = on;
      }
      if (pipeRef.current) pipeRef.current.style.transform = `scaleX(${p})`;
    };

    measure();
    const state = { p: 0 };
    const tween = gsap.to(state, {
      p: 1,
      ease: 'none',
      onUpdate: () => render(state.p),
      scrollTrigger: {
        trigger: sec,
        start: () => `top ${parseFloat(sec.style.getPropertyValue('--stage-top')) || 0}px`,
        end: 'bottom bottom',
        scrub: 0.5,
        invalidateOnRefresh: true,
        onRefreshInit: measure,
      },
    });
    render(0);
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      window.clearTimeout(t);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [live]);

  return (
    <section ref={secRef} className={`reviews-3d${live ? ' is-live' : ''}`} aria-labelledby="reviews-3d-title">
      <div className="rv-stage">
        <div className="wrap">
          <SectionHeading
            id="reviews-3d-title"
            label="Reviews"
            title="Heard on the line."
            aside={<p>What customers said after the job was done. Keep scrolling to move along the line.</p>}
          />
        </div>
        <div className="rv-view" ref={viewRef}>
          <ul className="rv-track" ref={trackRef}>
            {reviews.map((r, i) => (
              <li className="rv-card" key={r.name} data-on={i === 0 ? '' : undefined}>
                <figure>
                  <ServiceIcon name={r.icon} />
                  <blockquote>
                    <p>{r.quote}</p>
                  </blockquote>
                  <figcaption>
                    <span className="rv-name">{r.name}</span>
                    <span className="label">{r.job}</span>
                    <span className="rv-area">{r.area}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
        <div className="wrap rv-foot">
          <p className="rv-count" aria-hidden="true">
            <span ref={countRef}>01</span> / {String(reviews.length).padStart(2, '0')}
          </p>
          <span className="rv-pipe" aria-hidden="true"><span ref={pipeRef} /></span>
          <p className="rv-note">Sample reviews for the design demo.</p>
        </div>
      </div>
    </section>
  );
}
