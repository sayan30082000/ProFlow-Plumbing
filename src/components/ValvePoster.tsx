/**
 * The valve wheel as flat SVG: shown until the first WebGL frame, kept when WebGL is missing,
 * and reused (small) on the 404 page. Same parts as the 3D: lobed rim, five swept spokes, hub, nut, cyan inner glow.
 */
const GRIPS = 14;
const R = 150;

function rimPath() {
  // outer edge with rounded lobes, as one closed path
  const pts: string[] = [];
  const steps = 280;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const lobe = Math.pow(0.5 + 0.5 * Math.cos(GRIPS * a), 2);
    const r = R + 13 + 9 * lobe;
    pts.push(`${(200 + Math.cos(a) * r).toFixed(1)} ${(200 + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

const RIM = rimPath();

function spoke(i: number) {
  const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
  const s = 0.16;
  const p = (ang: number, r: number) => `${(200 + Math.cos(ang) * r).toFixed(1)} ${(200 + Math.sin(ang) * r).toFixed(1)}`;
  return `M${p(a, 30)} Q${p(a + s, 88)} ${p(a + s * 0.4, 142)}`;
}

export function ValvePoster({ embers = true }: { embers?: boolean }) {
  return (
    <svg className="valve-poster" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="vp-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#02DBF2" stopOpacity=".34" />
          <stop offset=".45" stopColor="#02DBF2" stopOpacity=".1" />
          <stop offset="1" stopColor="#0441CF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vp-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5A6680" />
          <stop offset=".5" stopColor="#2C3446" />
          <stop offset="1" stopColor="#1A2030" />
        </linearGradient>
        <filter id="vp-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <circle cx="200" cy="200" r="200" fill="url(#vp-halo)" />
      {/* rim: lobed outer edge minus the inner opening */}
      <path d={`${RIM} M${200 + R - 13} 200 A${R - 13} ${R - 13} 0 1 0 ${200 - R + 13} 200 A${R - 13} ${R - 13} 0 1 0 ${200 + R - 13} 200Z`} fill="url(#vp-metal)" fillRule="evenodd" />
      <circle cx="200" cy="200" r={R - 14} fill="none" stroke="#02DBF2" strokeWidth="6" opacity=".45" filter="url(#vp-blur)" />
      <circle cx="200" cy="200" r={R - 14} fill="none" stroke="#02DBF2" strokeWidth="1.6" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={spoke(i)} fill="none" stroke="url(#vp-metal)" strokeWidth="15" strokeLinecap="round" />
      ))}
      <circle cx="200" cy="200" r="40" fill="url(#vp-metal)" />
      <circle cx="200" cy="200" r="42" fill="none" stroke="#02DBF2" strokeWidth="1.2" opacity=".85" />
      <path d="M200 178 L219 189 L219 211 L200 222 L181 211 L181 189Z" fill="#1E2533" stroke="#4A5670" strokeWidth="1.5" />
      {embers && (
        <g fill="#02DBF2">
          <circle cx="74" cy="96" r="1.6" opacity=".7" />
          <circle cx="332" cy="70" r="1.2" opacity=".5" />
          <circle cx="352" cy="244" r="1.8" opacity=".6" />
          <circle cx="40" cy="268" r="1.1" opacity=".45" />
          <circle cx="292" cy="358" r="1.4" opacity=".55" />
          <circle cx="118" cy="30" r="1" opacity=".4" />
        </g>
      )}
    </svg>
  );
}
