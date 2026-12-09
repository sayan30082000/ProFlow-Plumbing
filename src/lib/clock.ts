import { useSyncExternalStore } from 'react';

/**
 * One shared tick for every clock on the page (status panel, footer clock),
 * so they never disagree by a second. The timer stops when nothing is listening.
 */
let now = Date.now();
const listeners = new Set<() => void>();
let timer: number | undefined;

function tick() {
  now = Date.now();
  listeners.forEach((l) => l());
  // land on the next whole second so the seconds digit flips on time
  timer = window.setTimeout(tick, 1000 - (now % 1000) + 5);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (listeners.size === 1) tick();
  return () => {
    listeners.delete(cb);
    if (!listeners.size && timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
  };
}

export function useNow(): Date {
  const t = useSyncExternalStore(subscribe, () => now, () => now);
  return new Date(t);
}

export const two = (n: number) => String(n).padStart(2, '0');

/** Late evening or the small hours, in the visitor's own time zone. */
export const isLate = (d: Date) => d.getHours() >= 21 || d.getHours() < 7;
