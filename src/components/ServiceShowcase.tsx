import { useLayoutEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { serviceFrom } from '../content/prices';
import { services } from '../content/services';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { Check, ServiceIcon } from './Icons';
import { ZoomThrough } from './ZoomThrough';

/** Wide, tall-enough screens with motion on get the pinned stage; everything else keeps the long board. */
export const SHOWCASE_QUERY = '(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)';

const STEP = 0.8; // screens of scrolling per service
const n = services.length;

/**
 * Services as one pinned stage. On the left, the index of six services with their starting price, a cyan
 * pointer that glides to the one you are on, and that service's photo underneath (cross-fading, easing back
 * through to the next as you scroll; each service's three photos fly past in turn while you read it). On the right, that service's job sheet. Scrolling moves to the next service
 * and settles on it; the index links jump straight to one. Each service keeps its #id, so links from the home
 * page and the rate card land on the right one.
 */
export function ServiceShowcase({ onTooTight }: { onTooTight: () => void }) {
  const secRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const index = sec.querySelector<HTMLElement>('.sc-index')!;
    const rail = sec.querySelector<HTMLElement>('.sc-rail i')!;
    const links = Array.from(sec.querySelectorAll<HTMLElement>('.sc-index a'));
    const shots = Array.from(sec.querySelectorAll<HTMLElement>('.sc-shot'));
    const sheets = Array.from(sec.querySelectorAll<HTMLElement>('.sc-sheet'));
    const right = sec.querySelector<HTMLElement>('.sc-right')!;
    let stageTop = 0;
    let cur = -1;

    const measure = () => {
      const head = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 76;
      const stageH = window.innerHeight - head;
      const step = Math.round(window.innerHeight * STEP);
      stageTop = head;
      sec.style.setProperty('--stage-top', `${head}px`);
      sec.style.setProperty('--stage-h', `${stageH}px`);
      sec.style.setProperty('--sc-step', `${step}px`);
      sec.style.height = `${stageH + step * (n - 1)}px`;
    };

    // the longest sheet must fit the stage: first try the tighter type, then fall back to the long board
    const fits = () => sheets.every((s) => s.scrollHeight <= right.clientHeight + 2);
    measure();
    sec.classList.remove('is-tight');
    if (!fits()) {
      sec.classList.add('is-tight');
      if (!fits()) {
        onTooTight();
        return;
      }
    }

    const show = (i: number) => {
      if (i === cur) return;
      cur = i;
      index.style.setProperty('--at', String(i));
      links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      // the frame flies through: services you have passed rush past the camera, the next ones wait in the distance
      shots.forEach((s, k) => {
        s.toggleAttribute('data-on', k === i);
        s.toggleAttribute('data-past', k < i);
        s.toggleAttribute('data-zt-off', k !== i);
      });
      sheets.forEach((s, k) => {
        s.toggleAttribute('data-on', k === i);
        s.inert = k !== i;
      });
    };

    const render = (p: number) => {
      const f = p * (n - 1);
      show(Math.round(f));
      rail.style.transform = `scaleY(${p})`;
    };

    const state = { p: 0 };
    render(0);
    const tween = gsap.to(state, {
      p: 1,
      ease: 'none',
      onUpdate: () => render(state.p),
      scrollTrigger: {
        trigger: sec,
        start: () => `top ${stageTop}px`,
        end: 'bottom bottom',
        scrub: 0.6,
        snap: { snapTo: 1 / (n - 1), inertia: false, duration: { min: 0.3, max: 0.8 }, delay: 0.12, ease: 'power2.inOut' },
        invalidateOnRefresh: true,
        onRefreshInit: measure,
      },
    });
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      window.clearTimeout(t);
      tween.scrollTrigger?.kill();
      tween.kill();
      sec.style.removeProperty('height');
      sheets.forEach((s) => (s.inert = false));
    };
  }, [onTooTight]);

  const jump = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    const el = document.getElementById(slug);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="sc" ref={secRef} aria-label="Services, one at a time">
      {services.map((s, i) => (
        <span className="sc-anchor" id={s.slug} key={s.slug} style={{ '--i': i } as CSSProperties} aria-hidden="true" />
      ))}
      <div className="sc-stage">
        <div className="wrap sc-grid">
          <div className="sc-left">
            <nav className="sc-index" aria-label="Services on this page" style={{ '--at': 0 } as CSSProperties}>
              <span className="sc-rail" aria-hidden="true"><i /></span>
              <span className="sc-pointer" aria-hidden="true" />
              <ol>
                {services.map((s, i) => (
                  <li key={s.slug}>
                    <a href={`#${s.slug}`} onClick={(e) => jump(e, s.slug)} aria-current={i === 0 ? 'true' : undefined}>
                      <span className="sc-num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="sc-name">{s.name}</span>
                      <span className="sc-from">{serviceFrom[s.slug]?.from}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="sc-frame">
              {services.map((s, i) => (
                <div className="sc-shot" key={s.slug} data-on={i === 0 ? '' : undefined} data-zt-off={i === 0 ? undefined : ''}>
                  <ZoomThrough photos={[s.photo, ...s.more]} sizes="(max-width: 1279px) 42vw, 540px" widths={[640, 1000]} eager={i === 0} />
                  <p className="sc-chip"><ServiceIcon name={s.icon} />{serviceFrom[s.slug]?.time}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="sc-right">
            {services.map((s, i) => (
              <article className="sc-sheet" key={s.slug} data-on={i === 0 ? '' : undefined} aria-labelledby={`${s.slug}-t`}>
                <p className="label sc-k" style={{ '--k': 0 } as CSSProperties}>
                  <span className="sc-count">{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
                  {i === 0 ? 'Day or night' : 'Service'}
                </p>
                <h2 id={`${s.slug}-t`} className="sc-k" style={{ '--k': 1 } as CSSProperties}>{s.name}</h2>
                <p className="sc-short sc-k" style={{ '--k': 2 } as CSSProperties}>{s.short}</p>
                <div className="sc-k" style={{ '--k': 3 } as CSSProperties}>
                  <h3 className="label">Typical signs</h3>
                  <ul className="sc-signs">
                    {s.signs.map((t) => <li key={t}><Check /><span>{t}</span></li>)}
                  </ul>
                </div>
                <div className="sc-how sc-k" style={{ '--k': 4 } as CSSProperties}>
                  <h3 className="label">How we handle it</h3>
                  {s.approach.map((t) => <p key={t}>{t}</p>)}
                </div>
                {s.meanwhile && (
                  <p className="sc-wait sc-k" style={{ '--k': 5 } as CSSProperties}><strong className="label">While you wait</strong> {s.meanwhile}</p>
                )}
                <p className="sc-act sc-k" style={{ '--k': 6 } as CSSProperties}>
                  <Link className="text-link text-link--strong" to={`/contact?problem=${s.slug}`}>Book this: {s.name}</Link>
                  <span className="sc-price">{serviceFrom[s.slug]?.from}</span>
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
