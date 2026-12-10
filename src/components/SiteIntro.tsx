import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { startIntroParticles } from '../lib/introParticles';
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

const particles0 = () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The opening title, once per visit: on a night-blue field, droplets pour in from a stream along the bottom
 * and swirl together into the logo and "ProFlow Plumbing" (lib/introParticles.ts); the crisp title lands over
 * them, a cyan line runs under it, and the whole panel lifts away as the droplets burst upward.
 * It plays by itself (no scrolling needed); a click, tap or key skips it. While it plays, the hero's own
 * entrance waits (html.intro pauses it) so the page arrives fresh as the panel lifts.
 */
export function SiteIntro() {
  const [phase, setPhase] = useState<'in' | 'out' | 'off'>(() => (firstVisit() ? 'in' : 'off'));
  const [particles] = useState(() => !reduced());
  // pt: droplets flying, crisp title hidden · landed: crisp title fades in over them · plain: the letter-zoom title
  const [mode, setMode] = useState<'pt' | 'landed' | 'plain'>(() => (particles0() ? 'pt' : 'plain'));
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fx = useRef<ReturnType<typeof startIntroParticles>>(null);

  // droplets: wait for the title font and the logo so the targets are measured right, but never past 700ms
  useEffect(() => {
    if (phase !== 'in' || !particles) return;
    const panel = panelRef.current;
    const canvas = canvasRef.current;
    if (!panel || !canvas) return;
    let live = true;
    const mark = panel.querySelector<HTMLImageElement>('.intro-mark');
    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      mark && !mark.complete ? new Promise((r) => { mark.onload = r; mark.onerror = r; }) : Promise.resolve(),
    ]);
    const timers: number[] = [];
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    Promise.race([ready, new Promise((r) => setTimeout(r, 700))]).then(() => {
      if (!live) return;
      fx.current = startIntroParticles(panel, canvas);
      if (!fx.current) {
        // nothing to aim at: the plain title plays instead, on its own clock
        setMode('plain');
        later(2700, () => setPhase('out'));
        return;
      }
      const land = fx.current.landsIn;
      later(land - 120, () => setMode('landed'));
      later(land + 250, () => fx.current?.settle());
      later(land + 1000, () => setPhase('out'));
    });
    return () => {
      live = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [phase, particles]);

  useEffect(() => {
    if (phase === 'out') fx.current?.burst();
    if (phase === 'off') {
      fx.current?.stop();
      fx.current = null;
    }
  }, [phase]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (phase === 'in') {
      root.classList.add('intro', 'intro-busy');
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const t = window.setTimeout(() => setPhase('out'), reduce ? 1000 : particles ? 6000 : 2700 /* with droplets, their landing sets the clock; this is only a safety net */);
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
    <div ref={panelRef} className={`intro-panel${mode === 'plain' ? '' : ' pt'}${mode === 'landed' ? ' landed' : ''}${phase === 'out' ? ' is-out' : ''}`} aria-hidden="true">
      <div className="intro-grid" />
      {particles && <canvas ref={canvasRef} className="intro-fx" />}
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
