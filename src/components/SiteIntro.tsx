import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react';
import { INTRO_DONE } from '../lib/intro';

const KEY = 'pf-intro-seen';
const WORDS = ['ProFlow', 'Plumbing'];

function firstVisit() {
  try {
    return typeof window !== 'undefined' && !window.sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/**
 * The opening title, once per visit: on a night-blue field the logo lands, then "ProFlow Plumbing" zooms in
 * letter by letter (first to last), a cyan line runs under it, and the whole panel lifts away to the page.
 * It plays by itself (no scrolling needed); a click, tap or key skips it. While it plays, the hero's own
 * entrance waits (html.intro pauses it) so the page arrives fresh as the panel lifts.
 */
export function SiteIntro() {
  const [phase, setPhase] = useState<'in' | 'out' | 'off'>(() => (firstVisit() ? 'in' : 'off'));

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (phase === 'in') {
      root.classList.add('intro', 'intro-busy');
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const t = window.setTimeout(() => setPhase('out'), reduce ? 1000 : 2700);
      const skip = () => setPhase('out');
      window.addEventListener('pointerdown', skip);
      window.addEventListener('keydown', skip);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener('pointerdown', skip);
        window.removeEventListener('keydown', skip);
        document.body.style.overflow = prev;
      };
    }
    root.classList.remove('intro'); // the hero starts its entrance as the panel lifts
    try { window.sessionStorage.setItem(KEY, '1'); } catch { /* private mode: it just plays again next time */ }
    if (phase === 'off') {
      root.classList.remove('intro-busy'); // the panel has gone: heavy work (the 3D valve) may start
      window.dispatchEvent(new Event(INTRO_DONE));
    }
  }, [phase]);

  useEffect(() => {
    if (phase !== 'out') return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => setPhase('off'), reduce ? 350 : 900);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === 'off') return null;
  let n = 0;
  return (
    <div className={`intro-panel${phase === 'out' ? ' is-out' : ''}`} aria-hidden="true">
      <div className="intro-grid" />
      <div className="intro-in">
        <img className="intro-mark" src={`${import.meta.env.BASE_URL}brand/proflow-mark.png`} alt="" width="593" height="829" />
        <p className="intro-name">
          {WORDS.map((w, wi) => (
            <span className={`intro-word${wi ? ' intro-word--2' : ''}`} key={w}>
              {Array.from(w).map((ch, ci) => (
                <span className="intro-ch" key={ci} style={{ '--ci': n++ } as CSSProperties}>{ch}</span>
              ))}
            </span>
          ))}
        </p>
        <span className="intro-line" />
        <p className="intro-tag">Emergency line open 24/7</p>
      </div>
    </div>
  );
}
