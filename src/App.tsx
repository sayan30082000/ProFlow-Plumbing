import { lazy, Suspense, useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SiteIntro } from './components/SiteIntro';
import { useSiteMotion } from './lib/reveal';
import { startCursorInk } from './lib/cursorInk';

const Home = lazy(() => import('./pages/Home'));
const Services = lazy(() => import('./pages/Services'));
const Pricing = lazy(() => import('./pages/Pricing'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));

/**
 * #hash links: jump to the target once it exists (retrying while the lazy page loads and the old page exits).
 * Returns a ref that is true after the first in-app navigation, so focus moves to <main> only then.
 */
function useArrival(pathname: string, hash: string) {
  const navigated = useRef(false);
  const prev = useRef<string | null>(null);
  useEffect(() => {
    if (prev.current !== null && prev.current !== pathname) navigated.current = true;
    prev.current = pathname;
    if (!hash) return;
    let tries = 0;
    let raf = 0;
    const find = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView({ block: 'start' });
      else if (tries++ < 180) raf = requestAnimationFrame(find);
    };
    raf = requestAnimationFrame(find);
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);
  return navigated;
}

export default function App() {
  const location = useLocation();
  const reduce = useReducedMotion();
  const navigated = useArrival(location.pathname, location.hash);
  useSiteMotion();

  // a small trail of colour follows the mouse on every page while it moves, and rests when the mouse is still
  // (lib/cursorInk.ts); mouse only, off with reduced motion
  useEffect(() => {
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    return startCursorInk();
  }, [reduce]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => {
          if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }}
      >
        <motion.main
          id="main"
          key={location.pathname}
          tabIndex={-1}
          initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(8px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-4px)' }}
          transition={{ duration: reduce ? 0.12 : 0.22, ease: [0.23, 1, 0.32, 1] }}
          onAnimationComplete={(def) => {
            // after an in-app navigation, put focus at the start of the new page (not on first load, not for #links)
            if (def === 'exit' || !navigated.current || window.location.hash) return;
            (document.getElementById('main') as HTMLElement | null)?.focus({ preventScroll: true });
          }}
        >
          <Suspense fallback={<div className="page-loading" aria-hidden="true" />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <SiteIntro />
    </>
  );
}
