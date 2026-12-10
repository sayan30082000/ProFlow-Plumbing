import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { business, telHref } from '../content/business';
import { startTapWater } from '../lib/tapWater';
import { Ph } from './Ph';

/**
 * The closing band of every page: a full-bleed night photo of running water, the small print and two quick
 * actions in the top-left, and "ProFlow Plumbing" set huge across the bottom edge. The name catches light:
 * a soft lamp follows the pointer (eased, so it glides rather than jumps), brightening the letters under it
 * with a white core and a cyan halo, and warming the photo behind. Without a mouse the lamp drifts slowly
 * across the name by itself; with reduced motion it rests in the middle. The tap in the photo runs: a live
 * stream pours, bursts and splashes on the name, and its mist floats above it (lib/tapWater.ts).
 */
export function FooterBand() {
  const band = useRef<HTMLElement>(null);
  const name = useRef<HTMLParagraphElement>(null);
  const drips = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = band.current;
    const canvas = drips.current;
    const floor = name.current?.parentElement;
    if (!host || !canvas || !floor) return;
    return startTapWater(host, canvas, floor, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  // the name always spans the full width: scale the type to the band, whatever the screen
  useLayoutEffect(() => {
    const el = name.current;
    const host = band.current;
    if (!el || !host) return;
    const box = el.parentElement!;
    const fit = () => {
      box.style.fontSize = '100px';
      const w = el.scrollWidth;
      const room = host.clientWidth * 0.965;
      if (w) box.style.fontSize = `${((100 * room) / w).toFixed(2)}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const host = band.current;
    if (!host) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const word = name.current?.parentElement;
    const set = (x: number, y: number) => {
      host.style.setProperty('--lx', `${x.toFixed(1)}px`);
      host.style.setProperty('--ly', `${y.toFixed(1)}px`);
      // the same point, measured from the name's own box (its light layers are painted in that box)
      if (word) {
        const t = name.current!;
        host.style.setProperty('--nx', `${(x - word.offsetLeft - t.offsetLeft).toFixed(1)}px`);
        host.style.setProperty('--ny', `${(y - word.offsetTop - t.offsetTop).toFixed(1)}px`);
      }
    };
    const rest = () => {
      const r = host.getBoundingClientRect();
      return { x: r.width * 0.5, y: r.height * 0.78 };
    };
    let { x, y } = rest();
    set(x, y);
    if (reduce) return;

    let tx = x;
    let ty = y;
    let seen = false;
    let pointerIn = false;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(host);

    const t0 = performance.now();
    function tick(now: number) {
      raf = 0;
      if (!seen) return;
      if (!pointerIn) {
        // no pointer on it: the lamp drifts along the name on its own, slow as a lighthouse beam
        const r = host!.getBoundingClientRect();
        const k = (now - t0) / 7000;
        tx = r.width * (0.5 + 0.42 * Math.sin(k * Math.PI * 2));
        ty = r.height * (0.8 + 0.05 * Math.sin(k * Math.PI * 4));
      }
      // ease towards the target: soft, never twitchy
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      set(x, y);
      raf = requestAnimationFrame(tick);
    }

    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      pointerIn = true;
      host.classList.add('is-lit');
    };
    const leave = () => {
      pointerIn = false;
      host.classList.remove('is-lit');
    };
    if (fine) {
      host.addEventListener('pointermove', move);
      host.addEventListener('pointerleave', leave);
    }
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
    };
  }, []);

  const year = new Date().getFullYear();
  return (
    <section className="fband" ref={band} aria-label="ProFlow Plumbing">
      {/* the tap photo with its running water painted out: the stream is drawn live on top */}
      <figure className="photo fband-photo">
        <img src={`${import.meta.env.BASE_URL}footer/tap-night.jpg`} alt="" width="2000" height="1333" loading="lazy" decoding="async" style={{ objectPosition: '62% 30%' }} />
      </figure>
      <span className="fband-lamp" aria-hidden="true" />
      <canvas className="fband-drips" ref={drips} aria-hidden="true" />
      <div className="fband-top">
        <div className="fband-acts">
          <a className="fband-pill" href={telHref() ?? undefined}>
            <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M6.6 2.8l1.9 3.4-1.5 1.6a10.5 10.5 0 0 0 5.2 5.2l1.6-1.5 3.4 1.9-.8 3a1.6 1.6 0 0 1-1.7 1.1A14.6 14.6 0 0 1 2.4 5.3a1.6 1.6 0 0 1 1.1-1.7z" /></svg>
            {business.phone}
          </a>
          <Link className="fband-pill" to="/contact">Book a plumber</Link>
        </div>
        <p className="fband-note">
          ProFlow Plumbing is a licensed and insured plumbing contractor (Licence <Ph after=").">{business.licence}</Ph> Prices shown
          are starting rates for standard residential jobs. Your final price is quoted on-site and agreed in writing before any
          work begins. Emergency visits outside normal hours may carry an after-hours fee of <Ph after=",">{business.afterHoursFee}</Ph>{' '}
          which we always tell you before dispatch.
        </p>
        <p className="fband-copy">© {year} ProFlow Plumbing. Design capstone demo: names, numbers, prices and reviews are sample data.</p>
      </div>
      {/* the name: a base layer, a light layer the lamp reveals, and a soft bloom behind */}
      <div className="fband-name" aria-hidden="true">
        <p className="fband-word fband-bloom">ProFlow Plumbing</p>
        <p className="fband-word fband-base" ref={name}>ProFlow Plumbing</p>
        <p className="fband-word fband-shine">ProFlow Plumbing</p>
      </div>
    </section>
  );
}
