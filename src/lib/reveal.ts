import { useEffect } from 'react';

/**
 * Site-wide motion, set up once in App:
 *  1. Scroll reveal: blocks rise in as they enter the screen, siblings one after another,
 *     and headings inside them play their word-by-word rise. Photos open like a lid lifting.
 *  2. Lit cards (moodboard: Factura cursor-lit navigation): a soft cyan light follows the mouse over cards.
 * Nothing is hidden unless this script runs, nothing runs with reduced motion, and the classes are removed
 * once a block has arrived, so hover and focus styles behave exactly as before.
 */
const TARGETS = [
  '.sec-head', '.rev-intro', '.faq-intro', '.jobs-intro', '.about-copy', '.contact-main > :not(.console)', '.console',
  '.svc > li', '.plans > .plan', '.rev-list > .rev', '.faq-list > details', '.jobs tbody tr', '.facts > div',
  '.visit > li', '.sheet-head', '.sheet-photo', '.sheet-cols', '.board-index',
  '.legal-note', '.closing-in', '.not-found > *',
].join(',');

const STEP_MS = 70;
const MAX_STEP = 6;

export function useSiteMotion() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches || !('IntersectionObserver' in window)) return;
    const root = document.getElementById('root');
    if (!root) return;

    const arrive = (el: HTMLElement) => {
      el.classList.add('is-in');
      const delay = Number(el.style.getPropertyValue('--ri') || 0) * STEP_MS;
      window.setTimeout(() => {
        el.classList.remove('rv', 'is-in');
        el.style.removeProperty('--ri');
      }, delay + 1500);
    };

    // Blocks waiting to arrive. A fast scroll (or a jump with End / an anchor link) can carry a block
    // past the screen between two frames, so the observer never sees it cross; the scroll check below
    // catches those and shows them straight away, so nothing is ever left invisible.
    const pending = new Set<HTMLElement>();
    const settle = (el: HTMLElement, animate: boolean) => {
      pending.delete(el);
      io.unobserve(el);
      if (animate) return arrive(el);
      el.classList.remove('rv', 'is-in');
      el.style.removeProperty('--ri');
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) settle(e.target as HTMLElement, true);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0 },
    );

    const scan = () => {
      raf = 0;
      root.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (el.dataset.rv) return;
        el.dataset.rv = '1';
        if (el.closest('.hero') || el.closest('.faq-stage')) return; // these play their own entrance
        // stagger siblings that arrive together
        const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(TARGETS)) : [el];
        el.style.setProperty('--ri', String(Math.min(sibs.indexOf(el), MAX_STEP)));
        el.classList.add('rv');
        pending.add(el);
        io.observe(el);
      });
    };
    let raf = requestAnimationFrame(scan);
    const mo = new MutationObserver(() => {
      if (!raf) raf = requestAnimationFrame(scan);
    });
    mo.observe(root, { childList: true, subtree: true });

    let scrollRaf = 0;
    const sweep = () => {
      scrollRaf = 0;
      const vh = window.innerHeight;
      pending.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0) settle(el, false); // already scrolled past: just show it
        else if (r.top < vh) settle(el, true);
      });
    };
    const onScroll = () => {
      if (!scrollRaf && pending.size) scrollRaf = requestAnimationFrame(sweep);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // lit cards: mouse only
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    let lit: HTMLElement | null = null;
    let mx = 0;
    let my = 0;
    let litRaf = 0;
    const paint = () => {
      litRaf = 0;
      if (!lit) return;
      const r = lit.getBoundingClientRect();
      lit.style.setProperty('--mx', `${mx - r.left}px`);
      lit.style.setProperty('--my', `${my - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      lit = (e.target as Element | null)?.closest?.<HTMLElement>('.card, .plan, .closing-in, .faq-list details') ?? null;
      mx = e.clientX;
      my = e.clientY;
      if (lit && !litRaf) litRaf = requestAnimationFrame(paint);
    };
    if (fine.matches) window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (litRaf) cancelAnimationFrame(litRaf);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
}
