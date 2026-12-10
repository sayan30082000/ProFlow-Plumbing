import { Link } from 'react-router-dom';

/**
 * The footer logo, alive: the ProFlow drop slowly morphs into a cog, then a hex nut, and back into the drop,
 * turning one full revolution per cycle like a fitting being tightened. The wrench stays put in the middle.
 * Every shape is the same 72-point outline, so SVG can morph between them (SMIL, which every browser runs);
 * with reduced motion the drop simply holds.
 */
const N = 72;
const R = 40;

const pt = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`;
const path = (f: (i: number) => [number, number]) =>
  `M${Array.from({ length: N }, (_, i) => pt(...f(i))).join(' L')} Z`;

// a water drop, point up: x = sin t · sin(t/2), y = −cos t
const DROP = path((i) => {
  const t = (i / N) * Math.PI * 2;
  return [R * 0.98 * Math.sin(t) * Math.sin(t / 2), R * 1.08 * -Math.cos(t) + 3];
});

// a cog with eight square-ish teeth
const COG = path((i) => {
  const a = (i / N) * Math.PI * 2;
  const tooth = Math.min(1, Math.max(0, (Math.cos(a * 8) + 0.15) * 2.2));
  const r = R * 0.8 + R * 0.2 * tooth;
  return [r * Math.sin(a), -r * Math.cos(a)];
});

// a hex nut, flats left and right
const NUT = path((i) => {
  const a = (i / N) * Math.PI * 2;
  const seg = Math.PI / 3;
  const r = (R * 0.86) / Math.cos((((a % seg) + seg) % seg) - seg / 2);
  return [r * Math.sin(a), -r * Math.cos(a)];
});

const KEYS = '0;0.22;0.32;0.52;0.62;0.82;0.92;1';
const HOLD = '0 0 1 1';
const MOVE = '0.65 0 0.35 1';
const SPLINES = [HOLD, MOVE, HOLD, MOVE, HOLD, MOVE, HOLD].join(';');

export function MorphMark() {
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Link className="brand brand--morph" to="/" aria-label="ProFlow Plumbing, home">
      <svg className="morph-mark" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="mm-fill" x1="0" y1="-1" x2="0" y2="1" gradientUnits="objectBoundingBox">
            <stop offset="0" stopColor="#2f7bff" />
            <stop offset="0.55" stopColor="#0441cf" />
            <stop offset="1" stopColor="#02dbf2" />
          </linearGradient>
        </defs>
        <g>
          {!reduce && (
            <animateTransform
              attributeName="transform" type="rotate" dur="12s" repeatCount="indefinite"
              values="0;0;120;120;240;240;360;360" keyTimes={KEYS} calcMode="spline" keySplines={SPLINES}
            />
          )}
          <path className="mm-shape" d={DROP} fill="url(#mm-fill)">
            {!reduce && (
              <animate
                attributeName="d" dur="12s" repeatCount="indefinite"
                values={[DROP, DROP, COG, COG, NUT, NUT, DROP, DROP].join(';')} keyTimes={KEYS} calcMode="spline" keySplines={SPLINES}
              />
            )}
          </path>
        </g>
        {/* the wrench: an open ring head on a rounded handle */}
        <g className="mm-wrench" transform="translate(0 6)">
          <circle cx="0" cy="-9" r="10" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="46 17" transform="rotate(-62 0 -9)" />
          <rect x="-4" y="-1" width="8" height="24" rx="4" fill="#fff" />
        </g>
      </svg>
      <span className="mm-name"><span>ProFlow</span><span className="mm-2">Plumbing</span></span>
    </Link>
  );
}
