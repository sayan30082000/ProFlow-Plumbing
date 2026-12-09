import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { business } from '../content/business';
import { BookButton } from './Button';
import { CallLink } from './CallLink';
import { NAV } from './nav';
import { Ph } from './Ph';

interface Props {
  open: boolean;
  onClose: () => void;
  toggle: RefObject<HTMLButtonElement | null>;
}

/**
 * The menu panel under the header (below 1024px). While open, Tab cycles between the menu button and
 * the panel's links only; Esc closes it and returns focus to the menu button. The page behind does not scroll.
 */
export function MobileMenu({ open, onClose, toggle }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [top, setTop] = useState(0);

  // the panel hangs from the header (absolute: the header has a backdrop-filter, so fixed would not anchor to the viewport)
  // and fills the rest of the screen below it, wherever the header sits while the top bar is in view
  useLayoutEffect(() => {
    if (open) setTop(toggle.current?.closest('header')?.getBoundingClientRect().bottom ?? 0);
  }, [open, toggle]);

  useEffect(() => {
    if (!open) return;
    const panel = ref.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusables = () => {
      const inPanel = Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
      return toggle.current ? [toggle.current, ...inPanel] : inPanel;
    };
    const raf = requestAnimationFrame(() => panel?.querySelector<HTMLElement>('a[href]')?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        toggle.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      const at = document.activeElement as HTMLElement | null;
      if (!at || !f.includes(at)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && at === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 1024) onClose();
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, toggle]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          id="site-menu"
          className="m-menu"
          style={{ height: `calc(100dvh - ${top}px)` }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-8px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-6px)' }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        >
          <nav aria-label="Menu">
            <ul>
              <li><NavLink to="/" end onClick={onClose}>Home</NavLink></li>
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} onClick={onClose}>{n.label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="m-menu-foot">
            <BookButton onClick={onClose} />
            <CallLink onClick={onClose} />
            <p>
              Emergency line: <Ph>{business.emergencyHours}</Ph>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
