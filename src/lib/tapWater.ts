/**
 * The footer tap, running. The photo's own stream has been painted out (public/footer/tap-night.jpg), and
 * this pours a live one in its place:
 *  - a glowing column of fast streaks falls from the mouth of the spout under gravity, wobbling slightly;
 *  - every few seconds it bursts: the flow surges, widens, and throws glassy drops out to the sides;
 *  - where it meets the top of the big name it splashes (a fan of drops) and breathes out mist that floats
 *    up and drifts across the band above the name, slowly fading;
 *  - a pointer near the water pushes the stream and the mist aside, like a hand in the flow.
 * The spout's mouth is mapped from the photo through object-fit: cover, so it lines up at every size.
 * With reduced motion it settles once and holds a still frame.
 */

const MOUTH = { l: 0.452, r: 0.522, y: 0.354 }; // the spout's opening, as fractions of the photo
const IMG = { w: 2000, h: 1333 };
const POS = { x: 0.62, y: 0.3 }; // the photo's object-position

interface Streak { x: number; y: number; vx: number; vy: number; len: number; a: number }
interface Drop { x: number; y: number; vx: number; vy: number; r: number; life: number }
interface Floater { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; ph: number }
interface Mist { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number }

export function startTapWater(band: HTMLElement, canvas: HTMLCanvasElement, floorEl: HTMLElement, still = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0;
  let H = 0;
  let mL = 0;
  let mR = 0;
  let mY = 0;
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
    const ox = (W - iw) * POS.x;
    mL = ox + MOUTH.l * iw;
    mR = ox + MOUTH.r * iw;
    mY = (H - ih) * POS.y + MOUTH.y * ih;
    floorY = floorEl.offsetTop + 2;
    unit = Math.max(0.7, Math.min(1.5, iw / 1500));
  };
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(band);

  const streaks: Streak[] = [];
  const drops: Drop[] = [];
  const mist: Mist[] = [];
  const floaters: Floater[] = [];
  const G = 0.0024; // px/ms², scaled by unit
  let clock = 0;
  let nextBurst = 2600;
  let burst = 0; // 0..1, how hard the current surge is
  let px = -1e4;
  let py = -1e4;

  // a glass-clear drop: clear middle, bright refracted rim, highlight
  const bead = (x: number, y: number, r: number, alpha: number) => {
    if (!(r > 0.3) || !Number.isFinite(x + y)) return;
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.15)');
    g.addColorStop(0.65, 'rgba(160,225,255,0.25)');
    g.addColorStop(1, 'rgba(225,250,255,0.85)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.35, -0.5, 0, Math.PI * 2);
    ctx.fill();
  };

  // the pointer pushes water away from it
  const push = (x: number, y: number, dt: number) => {
    const dx = x - px;
    const dy = y - py;
    const d2 = dx * dx + dy * dy;
    const R = 120 * unit;
    if (d2 > R * R || d2 < 1) return 0;
    const d = Math.sqrt(d2);
    return ((dx / d) * (1 - d / R) * 0.012 * dt);
  };

  const step = (dt: number) => {
    clock += dt;
    // surges: every few seconds the flow bursts, then calms
    if (clock > nextBurst) {
      burst = 1;
      nextBurst = clock + 3200 + Math.random() * 2600;
    }
    burst = Math.max(0, burst - dt / 1400);
    const width = (mR - mL) * (1 + burst * 0.5);
    const cx = (mL + mR) / 2 + Math.sin(clock / 500) * 1.2 * unit;

    // the pour: streaks born across the mouth
    const born = Math.round((15 + burst * 16) * (dt / 16));
    for (let i = 0; i < born; i++) {
      const u = (Math.random() - 0.5) * width * 0.86;
      streaks.push({
        x: cx + u, y: mY + 2, vx: u * 0.0009 * (1 + burst * 3), vy: (0.18 + Math.random() * 0.08) * unit * (1 + burst * 0.4),
        len: 0, a: 0.35 + Math.random() * 0.4,
      });
    }
    // a burst throws drops out sideways from the mouth
    if (burst > 0.6 && Math.random() < 0.5) {
      const side = Math.random() < 0.5 ? -1 : 1;
      drops.push({ x: cx + side * width * 0.45, y: mY + 6, vx: side * (0.05 + Math.random() * 0.12) * unit, vy: (0.02 + Math.random() * 0.1) * unit, r: (1.6 + Math.random() * 2.8) * unit, life: 1 });
    }

    for (let i = streaks.length - 1; i >= 0; i--) {
      const s = streaks[i];
      s.vy += G * unit * dt;
      s.vx += push(s.x, s.y, dt);
      s.vx *= 0.985;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.len = Math.min(46 * unit, s.vy * 26);
      if (s.y >= floorY) {
        // splash: a few hop out as drops, and some breathe off as mist
        if (Math.random() < 0.16) {
          const a = Math.PI * (1.1 + Math.random() * 0.8);
          const sp = (0.12 + Math.random() * 0.22) * unit;
          drops.push({ x: s.x, y: floorY - 1, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 1.5, r: (1 + Math.random() * 2.2) * unit, life: 1 });
        }
        if (Math.random() < 0.05 && mist.length < 180) {
          const max = 5000 + Math.random() * 4000;
          mist.push({ x: s.x + (Math.random() - 0.5) * 40, y: floorY - 6, vx: (Math.random() - 0.5) * 0.09, vy: -(0.012 + Math.random() * 0.03), r: (10 + Math.random() * 22) * unit, life: max, max });
        }
        // a few drops lift off and float out over the band, slow and buoyant
        if (Math.random() < 0.025 && floaters.length < 80) {
          const max = 4500 + Math.random() * 4000;
          const side = Math.random() < 0.5 ? -1 : 1;
          floaters.push({ x: s.x, y: floorY - 8, vx: side * (0.03 + Math.random() * 0.09), vy: -(0.03 + Math.random() * 0.05), r: (1.2 + Math.random() * 3) * unit, life: max, max, ph: Math.random() * 6.28 });
        }
        streaks.splice(i, 1);
      }
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.vy += G * unit * dt * 0.85;
      d.vx += push(d.x, d.y, dt);
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt / 1100;
      if (d.life <= 0 || d.y > floorY + 12 * unit) drops.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.vx += push(f.x, f.y, dt) * 0.6;
      f.vx *= 0.998;
      f.vy = f.vy * 0.996 - 0.000004 * dt; // keeps rising, gently
      f.x += f.vx * dt + Math.sin((clock + f.ph * 900) / 700) * 0.15;
      f.y += f.vy * dt;
      f.life -= dt;
      if (f.life <= 0 || f.y < 0) floaters.splice(i, 1);
    }
    for (let i = mist.length - 1; i >= 0; i--) {
      const m = mist[i];
      m.vx += push(m.x, m.y, dt) * 0.4 + (Math.random() - 0.5) * 0.0004 * dt;
      m.vx *= 0.995;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.r += 0.004 * dt;
      m.life -= dt;
      if (m.life <= 0) mist.splice(i, 1);
    }
  };

  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // mist first, soft and cool, floating above the name
    for (const m of mist) {
      const k = m.life / m.max;
      const a = Math.min(1, (1 - k) * 4) * k * 0.3;
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r);
      g.addColorStop(0, `rgba(200,240,255,${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(200,240,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // the column's glow, behind the streaks
    const cx = (mL + mR) / 2;
    const glow = ctx.createLinearGradient(cx - 60 * unit, 0, cx + 60 * unit, 0);
    glow.addColorStop(0, 'rgba(2,219,242,0)');
    glow.addColorStop(0.5, `rgba(2,219,242,${(0.08 + burst * 0.08).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(2,219,242,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 60 * unit, mY, 120 * unit, floorY - mY);
    // the solid core of the pour: a tapering, wobbling sheet of light
    ctx.globalCompositeOperation = 'lighter';
    const w0 = (mR - mL) * (0.8 + burst * 0.35);
    const core = ctx.createLinearGradient(0, mY, 0, floorY);
    core.addColorStop(0, 'rgba(235,250,255,0.55)');
    core.addColorStop(0.5, `rgba(170,232,255,${(0.26 + burst * 0.12).toFixed(3)})`);
    core.addColorStop(1, 'rgba(120,220,255,0.12)');
    ctx.fillStyle = core;
    ctx.beginPath();
    const seg = 18;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const y = mY + (floorY - mY) * t;
      const half = (w0 / 2) * (1 - t * 0.38) + Math.sin(clock / 120 + t * 9) * 1.4 * unit;
      const x = cx + Math.sin(clock / 260 + t * 6) * 2 * unit * t - half;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = seg; i >= 0; i--) {
      const t = i / seg;
      const y = mY + (floorY - mY) * t;
      const half = (w0 / 2) * (1 - t * 0.38) + Math.cos(clock / 130 + t * 8) * 1.4 * unit;
      ctx.lineTo(cx + Math.sin(clock / 260 + t * 6) * 2 * unit * t + half, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // the streaks: bright, additive, so the dense middle reads as a solid pour
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const s of streaks) {
      const g = ctx.createLinearGradient(s.x, s.y - s.len, s.x, s.y);
      g.addColorStop(0, 'rgba(150,225,255,0)');
      g.addColorStop(1, `rgba(225,248,255,${s.a.toFixed(3)})`);
      ctx.strokeStyle = g;
      ctx.lineWidth = 2 * unit;
      ctx.beginPath();
      ctx.moveTo(s.x - s.vx * 20, s.y - s.len);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const d of drops) bead(d.x, d.y, d.r, Math.max(0, d.life));
    for (const f of floaters) {
      const k = f.life / f.max;
      bead(f.x, f.y, f.r, Math.min(1, (1 - k) * 6) * Math.min(1, k * 3) * 0.9);
    }
    ctx.globalAlpha = 1;
  };

  // reduced motion: let it run for a moment, then hold a still frame
  if (still) {
    for (let t = 0; t < 2400; t += 16) step(16);
    draw();
    return () => ro.disconnect();
  }

  const move = (e: PointerEvent) => {
    const r = band.getBoundingClientRect();
    px = e.clientX - r.left;
    py = e.clientY - r.top;
  };
  const leave = () => {
    px = -1e4;
    py = -1e4;
  };
  band.addEventListener('pointermove', move);
  band.addEventListener('pointerleave', leave);

  let last = performance.now();
  let raf = 0;
  let seen = false;
  const tick = (now: number) => {
    raf = 0;
    if (!seen) return;
    const dt = Math.max(0, Math.min(40, now - last));
    last = now;
    step(dt);
    draw();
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
    band.removeEventListener('pointermove', move);
    band.removeEventListener('pointerleave', leave);
  };
}
