import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { business } from '../content/business';
import { photos } from '../content/photos';
import { hasFinePointer, hasWebGL, isSmallScreen } from '../lib/env';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { INTRO_DONE, introCovering } from '../lib/intro';
import { useTorch } from '../lib/torch';
import { startHeroInk } from '../lib/heroInk';
import { useReducedMotion } from '../hooks/useMedia';
import { createCtrl, type ValveCtrl } from '../three/ctrl';
import { BookButton } from './Button';
import { CallLink } from './CallLink';
import { Led } from './Led';
import { Ph } from './Ph';
import { Photo } from './Photo';
import { StatusPanel } from './StatusPanel';
import { ValvePoster } from './ValvePoster';
import { Kinetic } from './Kinetic';

const ValveCanvas = lazy(() => import('../three/ValveCanvas'));

/** If the 3D chunk fails to load or WebGL throws, keep the poster instead of breaking the page. */
class CanvasBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn('[ProFlow valve] 3D unavailable, keeping the poster', err);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function ValveHero() {
  const reduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const litRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLCanvasElement>(null);

  // colour from the photo follows the hand across the whole hero (lib/heroInk.ts); off with reduced motion
  useEffect(() => {
    const hero = heroRef.current;
    const canvas = inkRef.current;
    if (!hero || !canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return startHeroInk(hero, canvas, photos.sinkBlue);
  }, []);
  const ctrl = useRef<ValveCtrl>(createCtrl());
  const [webgl, setWebgl] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mobile] = useState(isSmallScreen);
  const [fine] = useState(hasFinePointer);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const torchOn = fine && !mobile && !reduced;

  useEffect(() => {
    setWebgl(hasWebGL());
  }, []);

  // while the opening title plays, keep the still valve: starting WebGL then would stutter the title
  const [introBusy, setIntroBusy] = useState(introCovering);
  useEffect(() => {
    if (!introBusy) return;
    const done = () => setIntroBusy(false);
    window.addEventListener(INTRO_DONE, done);
    if (!introCovering()) done();
    return () => window.removeEventListener(INTRO_DONE, done);
  }, [introBusy]);

  // pause the scene when the hero is off-screen or the tab is hidden
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    let inView = true;
    const update = () => setActive(inView && !document.hidden);
    const io = new IntersectionObserver((es) => {
      inView = es[0]?.isIntersecting ?? true;
      update();
    }, { threshold: 0 });
    io.observe(el);
    document.addEventListener('visibilitychange', update);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  // scrolling away turns the wheel a quarter, like opening the valve (never under reduced motion)
  useEffect(() => {
    const el = heroRef.current;
    if (reduced || !el) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          ctrl.current.scroll = self.progress;
        },
      });
    }, el);
    return () => {
      ctx.revert();
      ctrl.current.scroll = 0;
    };
  }, [reduced]);

  // the torch: lights the dim photo around the cursor and steers the point light in the scene
  useTorch((x, y) => {
    const hero = heroRef.current;
    const lit = litRef.current;
    if (!hero || !lit) return;
    const r = hero.getBoundingClientRect();
    const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    lit.style.setProperty('--tx', `${x - r.left}px`);
    lit.style.setProperty('--ty', `${y - r.top}px`);
    lit.style.opacity = inside ? '1' : '0';
    const c = ctrl.current;
    c.torch = inside;
    if (inside) {
      c.px = ((x - r.left) / r.width) * 2 - 1;
      c.py = -(((y - r.top) / r.height) * 2 - 1);
    }
  }, torchOn);

  // The valve gets the space above the status panel, never behind it: --valve-h ends the stage
  // a gap above the panel's top edge (CSS uses it on wide screens, where the two share a column).
  useEffect(() => {
    const hero = heroRef.current;
    const status = hero?.querySelector<HTMLElement>('.status');
    if (!hero || !status) return;
    const fit = () => {
      let top = 0;
      for (let el: HTMLElement | null = status; el && el !== hero; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
      hero.style.setProperty('--valve-h', `${Math.max(0, top - 28)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(hero);
    ro.observe(status);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  // on phones the still valve paints first and the 3D (about 230 KB of script) waits until the page is idle
  // or the visitor touches or scrolls, so the first screen and the Book button arrive sooner on a slow connection
  const [settled, setSettled] = useState(!mobile);
  useEffect(() => {
    if (settled) return;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      setSettled(true);
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const idle = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 2500 }) : window.setTimeout(go, 1500);
    const opts = { once: true, passive: true } as const;
    window.addEventListener('touchstart', go, opts);
    window.addEventListener('scroll', go, opts);
    return () => {
      if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      window.removeEventListener('touchstart', go);
      window.removeEventListener('scroll', go);
    };
  }, [settled]);

  const onReady = useCallback(() => setReady(true), []);
  const show3d = webgl && !failed && !introBusy && settled;

  return (
    <section
      ref={heroRef}
      className={`hero${ready ? ' is-ready' : ''}${torchOn ? ' has-torch' : ''}`}
      aria-labelledby="hero-title"
      data-valve={failed ? 'error' : ready ? 'ready' : show3d ? 'loading' : 'poster'}
    >
      <div className="hero-dark" aria-hidden="true">
        <Photo photo={photos.sinkBlue} sizes="100vw" widths={[800, 1400, 2000]} eager decorative tag={false} className="hero-photo" position="72% 40%" />
        <div ref={litRef} className="hero-lit">
          <Photo photo={photos.sinkBlue} sizes="100vw" widths={[800, 1400, 2000]} eager decorative tag={false} className="hero-photo" position="72% 40%" />
        </div>
        <div className="hero-shade" />
        <canvas ref={inkRef} className="hero-ink" />
      </div>

      <div className="valve-stage" aria-hidden="true">
        <div className="valve-poster-wrap">
          <ValvePoster />
        </div>
        {show3d && (
          <div className="valve-canvas">
            <CanvasBoundary onError={() => setFailed(true)}>
              <Suspense fallback={null}>
                <ValveCanvas ctrl={ctrl} active={active} reduced={reduced} mobile={mobile} onReady={onReady} />
              </Suspense>
            </CanvasBoundary>
          </div>
        )}
      </div>

      <div className="wrap hero-in">
        <div className="hero-copy">
          <p className="label label--led">
            <Led live />
            <span>
              Emergency line: <Ph>{business.emergencyHours}</Ph>
            </span>
          </p>
          <h1 id="hero-title">
            <Kinetic text="Burst pipe at 2am?" /> <span className="l2"><Kinetic text="We pick up." start={4} /></span>
          </h1>
          <p className="lede">
            Licensed plumbers for burst pipes, blocked drains, hidden leaks and hot water across <Ph after=".">{business.serviceArea}</Ph>{' '}
            The price is agreed in writing before any work begins.
          </p>
          <div className="cta-stack">
            <BookButton />
            <CallLink big />
          </div>
        </div>
        <StatusPanel />
      </div>

      <div className="wrap trust">
        <ul>
          <li><Led />Written price before any work</li>
          <li><Led />Licence <Ph>{business.licence}</Ph></li>
          <li><Led />Insurance <Ph>{business.insurance}</Ph></li>
          <li><Led />Guarantee <Ph>{business.guarantee}</Ph></li>
        </ul>
      </div>
    </section>
  );
}
