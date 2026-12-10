/**
 * Opening-title particles. The real logo and "ProFlow Plumbing" are laid out (invisible) in the DOM; this
 * rasterises them at their exact on-screen boxes, samples the lit pixels, and flies a droplet to each one:
 * they pour in from a wavy stream along the bottom-left (water, for a plumber), swirl along a curve, and
 * settle into the mark and the letters, left to right. The crisp DOM version then fades in over them, so the
 * landing is seamless. On exit the droplets burst upward with the panel.
 */
interface Pt {
  sx: number; sy: number; cx: number; cy: number; tx: number; ty: number;
  d: number; c: string; s: number; vx: number; vy: number; ph: number;
}

const MAX = 2800;
const TRAVEL = 1000; // ms for one droplet's flight
const SPREAD = 550; // ms between the first and the last droplet leaving (left to right)

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function startIntroParticles(panel: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = panel.clientWidth;
  const H = panel.clientHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;

  // 1. draw the targets (logo + letters) where the DOM has them, then read the lit pixels back
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const o = off.getContext('2d', { willReadFrequently: true });
  if (!o) return null;
  const pr = panel.getBoundingClientRect();
  const mark = panel.querySelector<HTMLImageElement>('.intro-mark');
  if (mark?.complete && mark.naturalWidth) {
    const r = mark.getBoundingClientRect();
    o.drawImage(mark, r.left - pr.left, r.top - pr.top, r.width, r.height);
  }
  o.textBaseline = 'alphabetic';
  panel.querySelectorAll<HTMLElement>('.intro-ch').forEach((ch) => {
    const cs = getComputedStyle(ch);
    const r = ch.getBoundingClientRect();
    o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    o.fillStyle = cs.color;
    const raw = ch.textContent ?? '';
    const txt = cs.textTransform === 'uppercase' ? raw.toUpperCase() : cs.textTransform === 'lowercase' ? raw.toLowerCase() : raw;
    const m = o.measureText(txt);
    // centre the glyph in its box; sit it on the box's baseline (ascent from the top of the line box)
    const asc = m.fontBoundingBoxAscent ?? parseFloat(cs.fontSize) * 0.8;
    const desc = m.fontBoundingBoxDescent ?? parseFloat(cs.fontSize) * 0.2;
    const y = r.top - pr.top + (r.height - (asc + desc)) / 2 + asc;
    o.fillText(txt, r.left - pr.left + (r.width - m.width) / 2, y);
  });
  const gap = W < 700 ? 3 : 4;
  const data = o.getImageData(0, 0, W, H).data;
  let pts: Pt[] = [];
  for (let y = 0; y < H; y += gap) {
    for (let x = 0; x < W; x += gap) {
      const i = (y * W + x) * 4;
      if (data[i + 3] < 140) continue;
      pts.push({
        sx: 0, sy: 0, cx: 0, cy: 0, tx: x, ty: y, d: 0, s: 0, vx: 0, vy: 0, ph: Math.random() * Math.PI * 2,
        c: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`,
      });
    }
  }
  if (pts.length < 80) return null;
  if (pts.length > MAX) {
    for (let i = pts.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    pts = pts.slice(0, MAX);
  }

  // 2. each droplet starts in a wavy stream low on the left and swirls up to its target along a curve
  const minX = Math.min(...pts.map((p) => p.tx));
  const maxX = Math.max(...pts.map((p) => p.tx));
  const size = Math.max(1.6, gap * 0.62);
  for (const p of pts) {
    const k = Math.random();
    p.sx = -60 + k * W * 0.55;
    p.sy = H * 0.92 + Math.sin(k * Math.PI * 5) * H * 0.05 + (Math.random() - 0.5) * 40;
    const mx = (p.sx + p.tx) / 2;
    const my = (p.sy + p.ty) / 2;
    const swirl = (Math.random() - 0.3) * Math.min(W, H) * 0.45;
    p.cx = mx - swirl * 0.6;
    p.cy = my + swirl;
    p.d = ((p.tx - minX) / Math.max(1, maxX - minX)) * SPREAD + Math.random() * 160;
    p.s = size * (0.75 + Math.random() * 0.5);
  }

  let raf = 0;
  let t0 = performance.now();
  let burstAt = 0;
  let alpha = 1;
  const draw = (now: number) => {
    const t = now - t0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const b = burstAt ? (now - burstAt) / 800 : 0;
    ctx.globalAlpha = burstAt ? Math.max(0, alpha * (1 - b)) : alpha;
    for (const p of pts) {
      let x: number;
      let y: number;
      const u = Math.min(1, Math.max(0, (t - p.d) / TRAVEL));
      if (u <= 0) {
        // waiting in the stream: a gentle ripple
        x = p.sx + Math.sin(t / 260 + p.ph) * 6;
        y = p.sy + Math.cos(t / 300 + p.ph) * 4;
      } else {
        const e = ease(u);
        const a = 1 - e;
        x = a * a * p.sx + 2 * a * e * p.cx + e * e * p.tx;
        y = a * a * p.sy + 2 * a * e * p.cy + e * e * p.ty;
        if (u >= 1) {
          // settled: a faint shimmer, like light on water
          x += Math.sin(t / 420 + p.ph) * 0.6;
          y += Math.cos(t / 380 + p.ph) * 0.6;
        }
      }
      if (burstAt) {
        const bt = now - burstAt;
        x += p.vx * bt;
        y += p.vy * bt + 0.0004 * bt * bt * -1;
      }
      ctx.fillStyle = p.c;
      ctx.fillRect(x, y, p.s, p.s);
    }
    if (!burstAt || b < 1) raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame((now) => {
    t0 = now;
    draw(now);
  });

  return {
    /** ms from start until the last droplet has landed */
    landsIn: SPREAD + 160 + TRAVEL,
    /** dim the droplets once the crisp title has landed over them */
    settle() {
      alpha = 0.22;
    },
    /** throw them upward and outward as the panel lifts */
    burst() {
      for (const p of pts) {
        const a = Math.random() * Math.PI * 2;
        const v = 0.15 + Math.random() * 0.45;
        p.vx = Math.cos(a) * v;
        p.vy = Math.sin(a) * v - 0.35;
      }
      alpha = 1;
      burstAt = performance.now();
    },
    stop() {
      cancelAnimationFrame(raf);
    },
  };
}
