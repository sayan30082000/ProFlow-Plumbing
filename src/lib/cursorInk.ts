/**
 * A small trail of light that follows the mouse across the whole site. Each step lays down a little blob
 * that drifts on with the hand, swells and fades within a second. Its colour is read from the photo under
 * the cursor (sampled from a small copy of that image) and lifted into a clear, glowing tone; away from
 * photos it walks through the site's own blues and cyans. Over links, buttons and cards it glows a little
 * larger and brighter. Mouse only: never on touch screens or with reduced motion (the caller decides).
 */

interface Blob { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; c: [number, number, number]; a: number }

const PALETTE: [number, number, number][] = [
  [2, 219, 242],
  [47, 123, 255],
  [0, 196, 180],
  [4, 65, 207],
  [110, 160, 255],
];
const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label, summary, .card, .pcard, .chip';

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = (((h % 360) + 360) % 360) / 360;
  const f = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255].map(Math.round) as [number, number, number];
}

// small copies of the site's photos, read once each, so the trail can take their colours
const samples = new Map<string, ImageData | null>();
function sampleFor(img: HTMLImageElement): ImageData | null | undefined {
  const src = img.currentSrc || img.src;
  if (!src) return null;
  const small = src.includes('images.unsplash.com') ? src.replace(/([?&])w=\d+/, '$1w=120') : src;
  if (samples.has(small)) return samples.get(small);
  samples.set(small, null); // in flight; the palette covers until it lands
  const im = new Image();
  im.crossOrigin = 'anonymous';
  im.decoding = 'async';
  im.onload = () => {
    try {
      const c = document.createElement('canvas');
      const k = Math.min(1, 120 / im.naturalWidth);
      c.width = Math.max(1, Math.round(im.naturalWidth * k));
      c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const x = c.getContext('2d', { willReadFrequently: true });
      if (!x) return;
      x.drawImage(im, 0, 0, c.width, c.height);
      samples.set(small, x.getImageData(0, 0, c.width, c.height));
    } catch {
      samples.set(small, null);
    }
  };
  im.src = small;
  return undefined;
}

/** The photo pixel under a client point, honouring object-fit: cover and object-position. */
function photoColour(img: HTMLImageElement, cx: number, cy: number): [number, number, number] | null {
  const s = sampleFor(img);
  if (!s) return null;
  const r = img.getBoundingClientRect();
  const pos = getComputedStyle(img).objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
  const k = Math.max(r.width / s.width, r.height / s.height);
  const iw = s.width * k;
  const ih = s.height * k;
  const ix = Math.round((cx - r.left - (r.width - iw) * (pos[0] ?? 0.5)) / k);
  const iy = Math.round((cy - r.top - (r.height - ih) * (pos[1] ?? 0.5)) / k);
  if (ix < 0 || iy < 0 || ix >= s.width || iy >= s.height) return null;
  const i = (iy * s.width + ix) * 4;
  return [s.data[i], s.data[i + 1], s.data[i + 2]];
}

export function startCursorInk() {
  const canvas = document.createElement('canvas');
  canvas.className = 'cursor-ink';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return () => {};
  }
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  let W = 0;
  let H = 0;
  const layout = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };
  layout();
  window.addEventListener('resize', layout);

  const blobs: Blob[] = [];
  let clock = 0;
  let lx = -1;
  let ly = -1;
  let raf = 0;
  let last = performance.now();
  let hot = false;
  let colour: [number, number, number] = PALETTE[0];

  const pickColour = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    hot = !!el?.closest(INTERACTIVE);
    let img: HTMLImageElement | null = null;
    if (el instanceof HTMLImageElement) img = el;
    else img = el?.closest('figure, .photo, li, article, section')?.querySelector('img') ?? null;
    if (img && img.getBoundingClientRect().width > 0) {
      const r = img.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        const c = photoColour(img, x, y);
        if (c) {
          const [h, s, l] = rgbToHsl(...c);
          const flat = s < 0.12;
          colour = hslToRgb((flat ? 192 : h) + Math.sin(clock / 900) * 14, Math.max(0.72, s), Math.min(0.66, Math.max(0.52, l + 0.22)));
          return;
        }
      }
    }
    // no photo here: walk slowly through the site's own tones
    const t = clock / 1100;
    const a = PALETTE[Math.floor(t) % PALETTE.length];
    const b = PALETTE[(Math.floor(t) + 1) % PALETTE.length];
    const f = t % 1;
    colour = [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * f)) as [number, number, number];
  };

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const x = e.clientX;
    const y = e.clientY;
    if (lx < 0) {
      lx = x;
      ly = y;
    }
    const dx = x - lx;
    const dy = y - ly;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) return;
    pickColour(x, y);
    // lay blobs evenly along the path so a quick flick still draws a line, not dots
    const steps = Math.min(8, Math.ceil(dist / 10));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (blobs.length > 140) blobs.shift();
      const max = 650 + Math.random() * 400;
      blobs.push({
        x: lx + dx * t, y: ly + dy * t,
        vx: (dx / Math.max(16, dist)) * 0.05 + (Math.random() - 0.5) * 0.02,
        vy: (dy / Math.max(16, dist)) * 0.05 + (Math.random() - 0.5) * 0.02,
        r: (hot ? 20 : 13) + Math.random() * 6, life: max, max, c: colour, a: hot ? 0.5 : 0.34,
      });
    }
    lx = x;
    ly = y;
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const leave = () => {
    lx = -1;
    ly = -1;
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.max(0, Math.min(40, now - last));
    last = now;
    clock += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = blobs.length - 1; i >= 0; i--) {
      const b = blobs[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.97;
      b.vy *= 0.97;
      b.r += 0.012 * dt;
      b.life -= dt;
      if (b.life <= 0) {
        blobs.splice(i, 1);
        continue;
      }
      const k = b.life / b.max;
      const a = Math.min(1, (1 - k) * 6) * k * b.a;
      const [r, g, bl] = b.c;
      const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      grad.addColorStop(0, `rgba(${r},${g},${bl},${a.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${r},${g},${bl},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (blobs.length) raf = requestAnimationFrame(frame); // sleeps when the trail has faded
  };

  window.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('resize', layout);
    document.documentElement.removeEventListener('pointerleave', leave);
    canvas.remove();
  };
}
