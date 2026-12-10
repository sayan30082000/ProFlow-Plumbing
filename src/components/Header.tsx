import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { business } from '../content/business';
import { hasFinePointer } from '../lib/env';
import { useTorch } from '../lib/torch';
import { useReducedMotion } from '../hooks/useMedia';
import { Brand } from './Brand';
import { BookButton } from './Button';
import { CallLink } from './CallLink';
import { Led } from './Led';
import { MobileMenu } from './MobileMenu';
import { NAV } from './nav';
import { Ph } from './Ph';

/**
 * Emergency bar + sticky header. With a mouse, a soft torch beam follows the cursor along the
 * header and its bottom rule picks up a cyan glint under the beam (the "cursor-lit nav").
 * Off on touch and under reduced motion.
 */
export function Header() {
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const headRef = useRef<HTMLElement>(null);
  const beamRef = useRef<HTMLSpanElement>(null);
  const glintRef = useRef<HTMLSpanElement>(null);
  const pipeRef = useRef<HTMLSpanElement>(null);
  const location = useLocation();
  const reduced = useReducedMotion();
  const [fine] = useState(hasFinePointer);

  // close the menu on navigation
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useTorch((x, y) => {
    const head = headRef.current;
    const beam = beamRef.current;
    const glint = glintRef.current;
    if (!head || !beam || !glint) return;
    const r = head.getBoundingClientRect();
    // fade with distance below the header, so the beam only shows when the torch is near it
    const dy = y - r.bottom;
    const near = y < -1000 ? 0 : Math.max(0, 1 - Math.max(0, dy) / 260);
    const lx = x - r.left;
    beam.style.transform = `translate3d(${lx - 260}px, ${Math.min(y - r.top, r.height) - 260}px, 0)`;
    beam.style.opacity = String(near);
    glint.style.transform = `translate3d(${lx - 160}px, 0, 0)`;
    glint.style.opacity = String(near);
  }, fine && !reduced);

  // the pipe along the header's bottom edge fills with water as you read down the page (moodboard: Étale depth meter)
  useEffect(() => {
    const pipe = pipeRef.current;
    if (!pipe) return;
    let raf = 0;
    const fill = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      pipe.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(fill); };
    fill();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    const ro = new ResizeObserver(on);
    ro.observe(document.body);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); ro.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <p>
            <Led live />
            <span>
              Emergency line: <Ph>{business.emergencyHours}</Ph>
            </span>
            <CallLink className="topbar-call" />
          </p>
          <p className="area">
            Serving <Ph>{business.serviceArea}</Ph>
          </p>
        </div>
      </div>

      <header className="site-header" ref={headRef}>
        <span className="pipe-fill" ref={pipeRef} aria-hidden="true" />
        <span className="torch-clip" aria-hidden="true">
          <span className="torch-beam" ref={beamRef} />
          <span className="torch-glint" ref={glintRef} />
        </span>
        <div className="wrap head">
          <Brand />
          <nav className="nav" aria-label="Main">
            <ul>
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.to === '/'}>{n.label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="head-actions">
            <CallLink className="head-call" />
            <BookButton className="head-book" />
            <button
              ref={menuBtn}
              className="menu-btn"
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span className="sr">{open ? 'Close menu' : 'Menu'}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                {open ? (
                  <path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <path d="M3 7h18M3 12h18M3 17h12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>
        <MobileMenu open={open} onClose={() => setOpen(false)} toggle={menuBtn} />
      </header>
    </>
  );
}
