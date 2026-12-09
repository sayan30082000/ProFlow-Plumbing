/** Mutable state shared between the hero's DOM handlers and the valve scene, without React re-renders. */
export interface ValveCtrl {
  /** pointer position over the hero, -1..1 (x right, y up) */
  px: number;
  py: number;
  /** true while a mouse is over the hero (torch on) */
  torch: boolean;
  /** 0..1 as the hero scrolls away: the wheel turns a quarter, like opening the valve */
  scroll: number;
  invalidate?: () => void;
}

export const createCtrl = (): ValveCtrl => ({ px: 0, py: 0, torch: false, scroll: 0 });
