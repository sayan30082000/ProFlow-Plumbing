import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { business } from '../content/business';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useMediaQuery, useReducedMotion } from '../hooks/useMedia';
import { CallLink } from './CallLink';
import { Ph } from './Ph';

/**
 * "How a call-out works" as a night dispatch map: a quiet network of abstract nodes (no real places)
 * where a pulse runs Your call → Plumber on the way → Fixed as the section scrolls through.
 * The ordered list underneath is the real content; the canvas is decoration (aria-hidden).
 * Under 768px the canvas is not drawn and the list becomes a vertical three-step line.
 */

type Pt = { x: number; y: number };

// map space is 1000 × 380
const W = 1000;
const H = 380;
const KEY: Pt[] = [
  { x: 110, y: 250 },
  { x: 500, y: 120 },
  { x: 890, y: 230 },
];

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function buildNetwork() {
  const rnd = seeded(20260);
  const nodes: Pt[] = [...KEY];
  let guard = 0;
  while (nodes.length < 62 && guard++ < 4000) {
    const p = { x: 24 + rnd() * (W - 48), y: 20 + rnd() * (H - 40) };
    if (nodes.every((n) => Math.hypot(n.x - p.x, n.y - p.y) > 58)) nodes.push(p);
  }
  // each node links to its two or three nearest neighbours
  const edges = new Set<string>();
  nodes.forEach((n, i) => {
    const near = nodes
      .map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, i < 3 ? 4 : 2 + (rnd() > 0.6 ? 1 : 0));
    near.forEach((o) => edges.add(i < o.j ? `${i}-${o.j}` : `${o.j}-${i}`));
  });
  // the route: hop through the nodes nearest to points along each leg
  const route: number[] = [0];
  const legs: number[] = [0];
  for (let leg = 0; leg < 2; leg++) {
    const a = KEY[leg];
    const b = KEY[leg + 1];
    for (let s = 1; s <= 6; s++) {
      const t = s / 6;
      const bend = Math.sin(t * Math.PI) * (leg === 0 ? -30 : 34);
      const target = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + bend };
      let best = s === 6 ? leg + 1 : -1;
      if (best < 0) {
        let bd = Infinity;
        nodes.forEach((n, i) => {
          if (i < 3) return;
          const d = Math.hypot(n.x - target.x, n.y - target.y);
          if (d < bd) { bd = d; best = i; }
        });
      }
      if (route[route.length - 1] !== best && !route.includes(best)) route.push(best);
    }
    legs.push(route.length - 1);
  }
  route.forEach((n, i) => {
    if (i) edges.add(route[i - 1] < n ? `${route[i - 1]}-${n}` : `${n}-${route[i - 1]}`);
  });
  // cumulative lengths so progress maps to distance travelled
  const pts = route.map((i) => nodes[i]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = cum[cum.length - 1];
  const keyAt = legs.map((ri) => cum[ri] / total); // progress at which each key node is reached
  return { nodes, edges: [...edges].map((e) => e.split('-').map(Number) as [number, number]), route, pts, cum, total, keyAt };
}

export const PIN_QUERY = '(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)';

const STEPS = [
  { title: 'Your call', body: <>Call <Ph>{business.phone}</Ph> or book online. Tell us what you can see and where you are, and we help you shut the water off if it’s still running.</> },
  { title: 'Plumber on the way', body: <>We tell you who is coming and when to expect them. For emergencies that is usually <Ph after=".">{business.responseTime}</Ph> Any after-hours fee is told to you before anyone is sent.</> },
  { title: 'Fixed', body: <>Your plumber finds the cause, agrees the price with you in writing, then fixes it, tests it and tidies up.</> },
];

export function DispatchMap() {
  const reduced = useReducedMotion();
  const narrow = useMediaQuery('(max-width: 767px)');
  // same query as the sticky stage in index.css: the section holds still while the pulse runs
  const pinned = useMediaQuery(PIN_QUERY);
  const secRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const net = useMemo(buildNetwork, []);
  const [reached, setReached] = useState(reduced ? 3 : 0);
  const progress = useRef(reduced ? 1 : 0);
  const drawRef = useRef<() => void>(() => {});

  // drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || narrow) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (canvas.width !== Math.round(cw * dpr)) { canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); }
      const sx = cw / W;
      const sy = ch / H;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      const P = (p: Pt) => [p.x * sx, p.y * sy] as const;
      const p = progress.current;

      // the quiet network
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(180,192,218,0.13)';
      ctx.beginPath();
      net.edges.forEach(([a, b]) => {
        const [ax, ay] = P(net.nodes[a]);
        const [bx, by] = P(net.nodes[b]);
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
      });
      ctx.stroke();

      // the route, faint all the way, then lit up to the pulse
      ctx.strokeStyle = 'rgba(2,219,242,0.18)';
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      net.pts.forEach((pt, i) => { const [x, y] = P(pt); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke();
      ctx.setLineDash([]);

      const dist = p * net.total;
      let head: readonly [number, number] = P(net.pts[0]);
      ctx.strokeStyle = '#02DBF2';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(2,219,242,0.7)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(...P(net.pts[0]));
      for (let i = 1; i < net.pts.length; i++) {
        if (net.cum[i] <= dist) {
          ctx.lineTo(...P(net.pts[i]));
          head = P(net.pts[i]);
        } else {
          const seg = net.cum[i] - net.cum[i - 1];
          const t = seg ? (dist - net.cum[i - 1]) / seg : 0;
          const a = net.pts[i - 1];
          const b = net.pts[i];
          head = P({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
          ctx.lineTo(...head);
          break;
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // nodes: dim dots; route nodes light once the pulse has passed them
      net.nodes.forEach((n, i) => {
        if (i < 3) return;
        const [x, y] = P(n);
        const ri = net.route.indexOf(i);
        const lit = ri >= 0 && net.cum[ri] <= dist;
        ctx.fillStyle = lit ? '#02DBF2' : 'rgba(180,192,218,0.38)';
        ctx.beginPath();
        ctx.arc(x, y, lit ? 2.6 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // the pulse head
      if (p > 0.001 && p < 0.999) {
        const g = ctx.createRadialGradient(head[0], head[1], 0, head[0], head[1], 22);
        g.addColorStop(0, 'rgba(2,219,242,0.9)');
        g.addColorStop(0.3, 'rgba(2,219,242,0.25)');
        g.addColorStop(1, 'rgba(2,219,242,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(head[0], head[1], 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(head[0], head[1], 3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    drawRef.current = draw;
    draw();
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [net, narrow]);

  // scroll drives the pulse (GSAP ScrollTrigger, scrubbed); reduced motion shows the finished route
  useEffect(() => {
    const el = secRef.current;
    if (!el) return;
    if (reduced || narrow) {
      progress.current = 1;
      setReached(3);
      drawRef.current();
      return;
    }
    progress.current = 0;
    setReached(0);
    const state = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(state, {
        p: 1,
        ease: 'none',
        scrollTrigger: pinned
          ? { trigger: el.closest('section') ?? el, start: 'top top', end: 'bottom bottom', scrub: 0.6 }
          : { trigger: el, start: 'top 72%', end: 'bottom 55%', scrub: 0.6 },
        onUpdate: () => {
          // pinned: the route completes at 80% of the runway, so "Fixed" holds on screen before the page moves on
          const p = pinned ? Math.min(1, state.p / 0.8) : state.p;
          progress.current = p;
          const n = net.keyAt.filter((k) => p >= k - 0.001).length;
          setReached((r) => (r === n ? r : n));
          drawRef.current();
        },
      });
    }, el);
    // positions change once the route transition settles and the webfonts swap in
    let live = true;
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    document.fonts?.ready.then(() => live && ScrollTrigger.refresh());
    return () => {
      live = false;
      window.clearTimeout(t);
      ctx.revert();
    };
  }, [reduced, narrow, pinned, net]);

  return (
    <div className="dispatch" ref={secRef}>
      {!narrow && (
        <div className="dispatch-map" aria-hidden="true">
          <canvas ref={canvasRef} />
          {KEY.map((k, i) => (
            <span
              key={i}
              className={`dm-node${reached > i ? ' is-on' : ''}`}
              style={{ left: `${(k.x / W) * 100}%`, top: `${(k.y / H) * 100}%` }}
            >
              <i />
              <b>{STEPS[i].title}</b>
            </span>
          ))}
        </div>
      )}
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className={reached > i ? 'is-on' : undefined}>
            <span className="node" aria-hidden="true" />
            <span className="label when">Step {i + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
      <p className="dispatch-foot">
        Not an emergency? <CallLink /> or <Link className="text-link" to="/contact">book a time</Link> that suits you.
      </p>
    </div>
  );
}
