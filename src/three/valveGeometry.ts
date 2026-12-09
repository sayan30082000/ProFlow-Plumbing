import * as THREE from 'three';

/**
 * A cast shut-off valve handwheel, built in code:
 * a lobed rim (the grips), five dished and slightly swept spokes, a hub with a hex nut,
 * the stem, the hex bonnet and a short run of the pipe it sits on.
 * Segment counts drop on small screens.
 */
export interface ValveParts {
  rim: THREE.BufferGeometry;
  spokes: THREE.BufferGeometry[];
  hub: THREE.BufferGeometry;
  nut: THREE.BufferGeometry;
  stem: THREE.BufferGeometry;
  bonnet: THREE.BufferGeometry;
  pipe: THREE.BufferGeometry;
  union: THREE.BufferGeometry;
  glowRim: THREE.BufferGeometry;
  glowHub: THREE.BufferGeometry;
}

export const RIM_R = 1;
const TUBE = 0.1;
const GRIPS = 14;

export function buildValve(lowDetail: boolean): ValveParts {
  const radial = lowDetail ? 14 : 22;
  const tubular = lowDetail ? 112 : 196;

  // rim: a torus whose outer side is pushed out into GRIPS rounded lobes
  const rim = new THREE.TorusGeometry(RIM_R, TUBE, radial, tubular);
  const pos = rim.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = Math.hypot(v.x, v.y);
    const theta = Math.atan2(v.y, v.x);
    const outward = Math.max(0, (r - RIM_R) / TUBE); // 0 on the inner half, 1 at the outer edge
    const lobe = Math.pow(0.5 + 0.5 * Math.cos(GRIPS * theta), 2);
    const push = 0.045 * outward * lobe;
    v.x += (v.x / r) * push;
    v.y += (v.y / r) * push;
    v.z *= 1 + 0.25 * lobe * outward; // grips are a touch thicker front to back
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  rim.computeVertexNormals();

  // spokes: dished toward the hub (hub sits forward of the rim) and swept slightly, like a cast wheel
  const spokes: THREE.BufferGeometry[] = [];
  const count = 5;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.PI / 2;
    const sweep = 0.16;
    const start = new THREE.Vector3(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.14);
    const ctrl = new THREE.Vector3(Math.cos(a + sweep) * 0.58, Math.sin(a + sweep) * 0.58, 0.1);
    const end = new THREE.Vector3(Math.cos(a + sweep * 0.4) * 0.95, Math.sin(a + sweep * 0.4) * 0.95, 0);
    const curve = new THREE.QuadraticBezierCurve3(start, ctrl, end);
    spokes.push(new THREE.TubeGeometry(curve, lowDetail ? 16 : 28, 0.052, lowDetail ? 8 : 12, false));
  }

  const toZ = (g: THREE.BufferGeometry) => g.rotateX(Math.PI / 2);

  const hub = toZ(new THREE.CylinderGeometry(0.24, 0.28, 0.3, lowDetail ? 28 : 44)).translate(0, 0, 0.08);
  const nut = toZ(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 6)).translate(0, 0, 0.3);
  const stem = toZ(new THREE.CylinderGeometry(0.075, 0.075, 1.5, 20)).translate(0, 0, -0.7);
  const bonnet = toZ(new THREE.CylinderGeometry(0.27, 0.32, 0.42, 6)).translate(0, 0, -1.05);
  const pipe = new THREE.CylinderGeometry(0.3, 0.3, 10, lowDetail ? 28 : 40, 1, true).rotateZ(Math.PI / 2).translate(0, 0, -1.6);
  const union = toZ(new THREE.CylinderGeometry(0.42, 0.42, 0.62, 6)).rotateZ(Math.PI / 6).translate(0, 0, -1.6);

  // the cyan inner glow: a thin bright ring on the inside edge of the rim, and one round the hub
  const glowRim = new THREE.TorusGeometry(RIM_R - TUBE * 0.92, 0.012, 8, tubular);
  const glowHub = new THREE.TorusGeometry(0.262, 0.008, 6, 64).translate(0, 0, 0.2);

  return { rim, spokes, hub, nut, stem, bonnet, pipe, union, glowRim, glowHub };
}

export function disposeValve(p: ValveParts) {
  [p.rim, ...p.spokes, p.hub, p.nut, p.stem, p.bonnet, p.pipe, p.union, p.glowRim, p.glowHub].forEach((g) => g.dispose());
}

/** A soft radial glow drawn once into a small canvas, used behind the wheel. */
export function makeGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(2,219,242,0.55)');
  grad.addColorStop(0.35, 'rgba(2,219,242,0.18)');
  grad.addColorStop(0.7, 'rgba(4,65,207,0.06)');
  grad.addColorStop(1, 'rgba(4,65,207,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Drifting "embers": soft cyan points that rise slowly round the wheel, like the Ironflow glow. */
export function makeEmbers(count: number): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  const p = new Float32Array(count * 3);
  const s = new Float32Array(count);
  // deterministic scatter so the poster-to-canvas swap looks the same every visit
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 0.5 + Math.pow(rnd(), 0.7) * 1.9;
    p[i * 3] = Math.cos(a) * r * 1.15;
    p[i * 3 + 1] = rnd() * 3.8 - 1.9;
    p[i * 3 + 2] = rnd() * 2.0 - 1.1;
    s[i] = rnd();
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(s, 1));
  return g;
}

export const emberVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPx;
  uniform float uGlow;
  attribute float aSeed;
  varying float vA;
  void main() {
    vec3 p = position;
    float speed = 0.08 + aSeed * 0.16;
    p.y = mod(p.y + 1.9 + uTime * speed, 3.8) - 1.9;
    p.x += sin(uTime * 0.5 + aSeed * 12.0) * 0.07;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPx * (0.6 + aSeed * 1.6) * (6.0 / -mv.z);
    float edge = smoothstep(-1.9, -1.1, p.y) * (1.0 - smoothstep(0.9, 1.9, p.y));
    vA = edge * (0.25 + 0.75 * fract(aSeed * 7.13)) * uGlow;
  }
`;

export const emberFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    vec3 col = mix(uColor, vec3(1.0), smoothstep(0.22, 0.0, d) * 0.6);
    gl_FragColor = vec4(col, a * vA);
  }
`;
