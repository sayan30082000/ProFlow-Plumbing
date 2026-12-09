import type { ReactNode } from 'react';
import type { IconName } from '../content/services';

/** Hand-drawn service icons from the approved option: 40px box, 1.6 stroke, round caps. */
const paths: Record<IconName, ReactNode> = {
  emergency: (
    <>
      <path d="M3 16h11M3 24h11M26 16h11M26 24h11" />
      <path d="M14 16l3 3-2 2 2 3M26 16l-3 3 2 2-2 3" />
      <path d="M20 12V5M16 11l-3-5M24 11l3-5M20 30v4" />
    </>
  ),
  drain: (
    <>
      <circle cx="20" cy="20" r="14" />
      <circle cx="20" cy="20" r="3.5" />
      <path d="M20 9v5M20 26v5M9 20h5M26 20h5" />
    </>
  ),
  leak: (
    <>
      <circle cx="17" cy="17" r="11" />
      <path d="M25 25l11 11" />
      <path d="M17 10c3 3.8 4.6 6 4.6 8.4a4.6 4.6 0 0 1-9.2 0c0-2.4 1.6-4.6 4.6-8.4z" />
    </>
  ),
  heater: (
    <>
      <rect x="10" y="6" width="20" height="30" rx="5" />
      <path d="M15 6V2M25 6V2" />
      <path d="M20 18c-3 3-3 6 0 7.5 3-1.5 3-4.5 0-7.5z" />
    </>
  ),
  pipe: (
    <>
      <path d="M3 10h17a10 10 0 0 1 10 10v17" />
      <path d="M3 18h16a3 3 0 0 1 3 3v16" />
      <path d="M10 7v14M22 30h11" />
    </>
  ),
  fixture: (
    <>
      <path d="M5 17h18a7 7 0 0 1 7 7v2" />
      <path d="M5 23h16a3 3 0 0 1 3 3" />
      <path d="M14 17v-7M8 10h12" />
      <path d="M27 31v2M27 36v1" />
    </>
  ),
};

export function ServiceIcon({ name, className = 'ico' }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <g className="ic">{paths[name]}</g>
    </svg>
  );
}

export function Check() {
  return (
    <svg className="tick" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Plus() {
  return (
    <svg className="plus" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M10 3v14M3 10h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Small torch glyph for the "torch" hint, same stroke family. */
export function Torch() {
  return (
    <svg className="mini" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M3 8.5h7l3-2.5v8l-3-2.5H3z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M15.5 6.5l2-1.5M16 10h2.5M15.5 13.5l2 1.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
