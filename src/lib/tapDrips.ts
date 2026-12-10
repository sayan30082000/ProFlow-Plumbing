/**
 * Water drops for the footer band's tap photo. A bead swells on the right lip of the spout (where water
 * really clings, beside the running stream), stretches, lets go, falls under gravity (lengthening as it
 * speeds up) and bursts where the name begins: a ring ripples out and a few droplets hop away. The drops
 * are drawn like little lenses: clear in the middle, a bright refracted rim, a cool tint low down and a
 * sharp highlight, so they read as glass-clear water in the night photo.
 *
 * The photo is object-fit: cover with a known object-position, so the lip's spot in the image is mapped
 * to the band at every size.
 */

// where the spout's right lip sits in the source photo (fractions of its width/height)
const LIPS = [0.519, 0.446]; // right and left lip, across the photo's width
const LIP_Y = 0.347;
const IMG = { w: 1400, h: 933 };
const POS = { x: 0.62, y: 0.3 }; // the photo's object-position

interface Drop { phase: 'grow' | 'fall'; t: number; y: number; v: number; r: number; x: number; lip: number; wait: number }
interface Bit { x: number; y: number; vx: number; vy: number; life: number; r: number }
interface Ring { t: number; x: number }

export function startTapDrips(band: HTMLElement, canvas: HTMLCanvasElement, floorEl: HTMLElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0;
  let H = 0;
  let lipXs: number[] = [];
  let lipY = 0;
  let floorY = 0;
  let unit = 1;

  const layout = () => {
    W = band.clientWidth;
    H = band.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    const s = Math.max(W / IMG.w, H / IMG.h);
    const iw = IMG.w * s;
    const ih = IMG.h * s;
    lipXs = LIPS.map((x) => (W - iw) * POS.x + x * iw);
    lipY = (H - ih) * POS.y + LIP_Y * ih;
    // drops land on the top line of the big name
    floorY = floorEl.offsetTop + 2;
    unit = Math.max(0.75, Math.min(1.5, iw / 1440));
  };
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(band);

  const fresh = (lip: number, wait: number): Drop => ({ phase: 'grow', t: 0, y: 0, v: 0, r: 0, x: 0, lip, wait });
  const drops: Drop[] = [fresh(0, 0), fresh(1, 1250)];
  const bits: Bit[] = [];
  const rings: Ring[] = [];
  const GROW = 1300; // ms for a bead to gather and let go
  const G = 0.0021; // px per ms² (scaled by unit)

  // one glassy drop: a teardrop pointing up, stretched by speed
  const bead = (x: number, y: number, r: number, stretch: number, alpha = 1) => {
    if (![x, y, r, stretch].every(Number.isFinite)) return; // never let one bad frame stop the loop
    const top = y - r * (1.25 + stretch);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(2,219,242,0.75)';
    ctx.shadowBlur = r * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.bezierCurveTo(x + r * 0.35, top + r * 0.9, x + r, y - r * 0.35, x + r, y);
    ctx.arc(x, y, r, 0, Math.PI, false);
    ctx.bezierCurveTo(x - r, y - r * 0.35, x - r * 0.35, top + r * 0.9, x, top);
    ctx.closePath();
    // body: clear centre, brighter refracted rim, cool at the bottom
    const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.15, x, y, r * 1.25);
    g.addColorStop(0, 'rgba(255,255,255,0.10)');
    g.addColorStop(0.55, 'rgba(170,225,255,0.20)');
    g.addColorStop(0.85, 'rgba(120,215,255,0.55)');
    g.addColorStop(1, 'rgba(230,250,255,0.85)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = Math.max(0.6, r * 0.12);
    ctx.strokeStyle = 'rgba(235,252,255,0.8)';
    ctx.stroke();
    // caustic: the light focused through the drop, low and to the right
    ctx.beginPath();
    ctx.ellipse(x + r * 0.2, y + r * 0.45, r * 0.42, r * 0.22, 0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200,245,255,0.55)';
    ctx.fill();
    // specular highlight
    ctx.beginPath();
    ctx.ellipse(x - r * 0.38, y - r * 0.32, r * 0.22, r * 0.34, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();
    ctx.restore();
  };

  let last = performance.now();
  let raf = 0;
  let seen = false;
  const tick = (now: number) => {
    raf = 0;
    if (!seen) return;
    const dt = Math.min(48, now - last);
    last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const R = 9.5 * unit;

    drops.forEach((d, i) => {
      const lipX = lipXs[d.lip];
      if (d.phase === 'grow') {
        if (d.wait > 0) {
          d.wait -= dt;
          return;
        }
        d.t += dt;
        const k = Math.min(1, d.t / GROW);
        // swells slowly, then sags just before it lets go
        const r = R * (0.25 + 0.75 * Math.pow(k, 0.7));
        const sag = k > 0.78 ? (k - 0.78) / 0.22 : 0;
        bead(lipX, lipY + r * (0.55 + sag * 0.9), r, sag * 0.8);
        if (k >= 1) drops[i] = { ...d, phase: 'fall', t: 0, y: lipY + r * 1.6, v: 0.02, r, x: lipX };
        return;
      }
      d.v += G * unit * dt;
      d.y += d.v * dt;
      const stretch = Math.min(1.4, d.v * 0.9);
      if (d.y >= floorY) {
        rings.push({ t: 0, x: d.x });
        const n = 8;
        for (let j = 0; j < n; j++) {
          const a = Math.PI * (1.06 + (j / (n - 1)) * 0.88); // a fan, upward
          const sp = (0.2 + Math.random() * 0.25) * unit;
          bits.push({ x: d.x, y: floorY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 1.7, life: 1, r: R * (0.2 + Math.random() * 0.22) });
        }
        drops[i] = fresh(d.lip, 500 + Math.random() * 900);
      } else {
        bead(d.x, d.y, d.r * (1 - Math.min(0.15, stretch * 0.1)), stretch);
      }
    });

    // splash droplets: little arcs that fall back and fade
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.vy += G * unit * dt * 0.8;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt / 650;
      if (b.life <= 0 || b.y > floorY + 30 * unit) {
        bits.splice(i, 1);
        continue;
      }
      bead(b.x, b.y, b.r, 0, Math.max(0, b.life));
    }
    // ripple rings, flattened into the surface
    for (let i = rings.length - 1; i >= 0; i--) {
      const g = rings[i];
      g.t += dt / 1000;
      if (g.t >= 1) {
        rings.splice(i, 1);
        continue;
      }
      const e = 1 - Math.pow(1 - g.t, 3);
      ctx.beginPath();
      ctx.ellipse(g.x, floorY + 2, 5 * unit + e * 34 * unit, 1.4 * unit + e * 4.5 * unit, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(190,245,255,${(0.75 * (1 - g.t)).toFixed(3)})`;
      ctx.lineWidth = 1.8 * unit;
      ctx.stroke();
    }
    raf = requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  });
  io.observe(band);

  return () => {
    io.disconnect();
    ro.disconnect();
    cancelAnimationFrame(raf);
  };
}
