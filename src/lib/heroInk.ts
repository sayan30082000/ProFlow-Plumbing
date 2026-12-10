import { photoUrl, type Photo } from '../content/photos';

/**
 * Colour that follows the pointer across the hero, like ink let go in water. A soft leader glides after the
 * cursor and lays down blobs of light along its path; each blob drifts on with the hand's momentum, curls,
 * swells and fades. Their colours come from the hero photo itself: the pixel under the leader is sampled,
 * lifted to a clear, glowing tone and nudged round the hue wheel over time, so the trail is always the
 * site's own blues and cyans, with the photo's warm tones where the hand passes over them.
 * Without a pointer (touch screens, or the cursor elsewhere) the leader drifts slowly by itself.
 */

interface Blob { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; c: [number, number, number]; ph: number }

// the site's own tones, used until the photo has been read (or if it cannot be)
const PALETTE: [number, number, number][] = [
  [2, 219, 242],
  [4, 65, 207],
  [47, 123, 255],
  [0, 179, 164],
  [120, 90, 255],
];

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
  h = ((h % 360) + 360) % 360 / 360;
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

export function startHeroInk(hero: HTMLElement, canvas: HTMLCanvasElement, photo: Photo, objPos = { x: 0.72, y: 0.4 }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  // drawn at half resolution: the blobs are soft, and it keeps the hero light
  const SCALE = 0.5;
  let W = 0;
  let H = 0;
  const layout = () => {
    W = hero.clientWidth;
    H = hero.clientHeight;
    canvas.width = Math.round(W * SCALE);
    canvas.height = Math.round(H * SCALE);
  };
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(hero);

  // read the hero photo (a small copy is plenty) so the trail can take its colours from it
  let sample: ImageData | null = null;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.src = photoUrl(photo.id, 320);
  img.onload = () => {
    try {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const x = c.getContext('2d', { willReadFrequently: true });
      if (!x) return;
      x.drawImage(img, 0, 0);
      sample = x.getImageData(0, 0, c.width, c.height);
    } catch {
      sample = null; // the palette carries on
    }
  };

  let clock = 0;
  const colourAt = (x: number, y: number): [number, number, number] => {
    let base: [number, number, number];
    if (sample) {
      // map the hero point into the photo, which is object-fit: cover at objPos
      const s = Math.max(W / sample.width, H / sample.height);
      const iw = sample.width * s;
      const ih = sample.height * s;
      const ix = Math.min(sample.width - 1, Math.max(0, Math.round((x - (W - iw) * objPos.x) / s)));
      const iy = Math.min(sample.height - 1, Math.max(0, Math.round((y - (H - ih) * objPos.y) / s)));
      const i = (iy * sample.width + ix) * 4;
      base = [sample.data[i], sample.data[i + 1], sample.data[i + 2]];
    } else {
      base = PALETTE[Math.floor(clock / 900) % PALETTE.length];
    }
    // lift it into a clear, glowing tone and let the hue wander a little with time
    const [h, s, l] = rgbToHsl(...base);
    const flat = s < 0.12; // greys and blacks take the site's cyan instead of turning muddy
    const hue = (flat ? 190 : h) + Math.sin(clock / 1400) * 22;
    return hslToRgb(hue, Math.max(0.7, s), Math.min(0.64, Math.max(0.5, l + 0.2)));
  };

  const blobs: Blob[] = [];
  let lx = W * 0.7;
  let ly = H * 0.45;
  let tx = lx;
  let ty = ly;
  let pvx = 0;
  let pvy = 0;
  let pointer = false;
  let spawn = 0;

  const tick = (dt: number) => {
    clock += dt;
    if (!pointer) {
      // no hand on it: a slow figure-of-eight through the right of the hero, away from the headline
      tx = W * (0.68 + 0.2 * Math.sin(clock / 4200));
      ty = H * (0.45 + 0.22 * Math.sin(clock / 2100));
    }
    const ox = lx;
    const oy = ly;
    lx += (tx - lx) * Math.min(1, dt * 0.009);
    ly += (ty - ly) * Math.min(1, dt * 0.009);
    pvx = (lx - ox) / Math.max(1, dt);
    pvy = (ly - oy) / Math.max(1, dt);
    const speed = Math.hypot(pvx, pvy);

    spawn += dt;
    const every = pointer ? 26 : 70;
    while (spawn > every) {
      spawn -= every;
      if (blobs.length > 70) blobs.shift();
      const max = (pointer ? 1700 : 2600) + Math.random() * 600;
      blobs.push({
        x: lx + (Math.random() - 0.5) * 20, y: ly + (Math.random() - 0.5) * 20,
        vx: pvx * 0.55 + (Math.random() - 0.5) * 0.03, vy: pvy * 0.55 + (Math.random() - 0.5) * 0.03,
        r: (pointer ? 90 : 120) + Math.min(120, speed * 140) + Math.random() * 40,
        life: max, max, c: colourAt(lx, ly), ph: Math.random() * 6.28,
      });
    }
    for (let i = blobs.length - 1; i >= 0; i--) {
      const b = blobs[i];
      // carry on with the hand, then curl and slow, like ink spreading
      const curl = Math.sin(clock / 600 + b.ph) * 0.0006 * dt;
      b.vx = b.vx * 0.985 - b.vy * curl;
      b.vy = b.vy * 0.985 + b.vx * curl;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.r += 0.035 * dt;
      b.life -= dt;
      if (b.life <= 0) blobs.splice(i, 1);
    }
  };

  const draw = () => {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const b of blobs) {
      const k = b.life / b.max;
      const a = Math.min(1, (1 - k) * 5) * k * 0.24;
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      const [r, gg, bb] = b.c;
      g.addColorStop(0, `rgba(${r},${gg},${bb},${a.toFixed(3)})`);
      g.addColorStop(0.55, `rgba(${r},${gg},${bb},${(a * 0.4).toFixed(3)})`);
      g.addColorStop(1, `rgba(${r},${gg},${bb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  const move = (e: PointerEvent) => {
    const r = hero.getBoundingClientRect();
    tx = e.clientX - r.left;
    ty = e.clientY - r.top;
    if (!pointer) {
      pointer = true;
      hero.classList.add('ink-on');
    }
  };
  const leave = () => {
    pointer = false;
    hero.classList.remove('ink-on');
  };
  hero.addEventListener('pointermove', move);
  hero.addEventListener('pointerleave', leave);

  let raf = 0;
  let last = performance.now();
  let seen = false;
  const frame = (now: number) => {
    raf = 0;
    if (!seen || document.hidden) return;
    const dt = Math.min(40, now - last);
    last = now;
    tick(dt);
    draw();
    raf = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  });
  io.observe(hero);
  const vis = () => {
    if (!document.hidden && seen && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener('visibilitychange', vis);

  return () => {
    io.disconnect();
    ro.disconnect();
    cancelAnimationFrame(raf);
    hero.removeEventListener('pointermove', move);
    hero.removeEventListener('pointerleave', leave);
    document.removeEventListener('visibilitychange', vis);
  };
}
