import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildValve, disposeValve, emberFragment, emberVertex, makeEmbers, makeGlowTexture } from './valveGeometry';
import type { ValveCtrl } from './ctrl';

export interface ValveCanvasProps {
  ctrl: RefObject<ValveCtrl>;
  active: boolean;
  reduced: boolean;
  mobile: boolean;
  onReady: () => void;
}

/**
 * The hero object: a gunmetal shut-off valve wheel with a cyan inner glow and rising embers.
 * - frameloop "never" while off-screen or the tab is hidden; "demand" (one still frame) under reduced motion.
 * - DPR capped at 1.75 desktop / 1.25 mobile.
 * - Everything built here is disposed on unmount; R3F disposes the renderer.
 */
export default function ValveCanvas({ ctrl, active, reduced, mobile, onReady }: ValveCanvasProps) {
  const frameloop = !active ? 'never' : reduced ? 'demand' : 'always';
  return (
    <Canvas
      dpr={[1, mobile ? 1.25 : 1.75]}
      frameloop={frameloop}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 32, near: 0.1, far: 40, position: [0, 0, 6.2] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.setClearColor(0x000000, 0);
      }}
      aria-hidden="true"
    >
      <ValveScene ctrl={ctrl} reduced={reduced} mobile={mobile} onReady={onReady} />
    </Canvas>
  );
}

interface SceneProps {
  ctrl: RefObject<ValveCtrl>;
  reduced: boolean;
  mobile: boolean;
  onReady: () => void;
}

const CYAN = new THREE.Color('#02DBF2');

function ValveScene({ ctrl, reduced, mobile, onReady }: SceneProps) {
  const { gl, scene, invalidate, viewport } = useThree();
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const torch = useRef<THREE.PointLight>(null);
  const clock = useRef({ t: 0, spin: 0, ready: false });
  const readyCb = useRef(onReady);
  useLayoutEffect(() => {
    readyCb.current = onReady;
  });

  const res = useMemo(() => {
    const parts = buildValve(mobile);
    const glow = { value: reduced ? 1 : 0 };

    // gunmetal, with a fresnel edge that glows cyan (the "emissive edges" of the Ironflow block)
    const metal = new THREE.MeshStandardMaterial({ color: '#3B4558', metalness: 0.88, roughness: 0.36, envMapIntensity: 0.55 });
    metal.onBeforeCompile = (shader) => {
      shader.uniforms.uGlow = glow;
      shader.uniforms.uEdge = { value: CYAN };
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uGlow;\nuniform vec3 uEdge;')
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\nfloat fres = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);\ntotalEmissiveRadiance += uEdge * fres * 0.55 * uGlow;',
        );
    };
    const darkMetal = new THREE.MeshStandardMaterial({ color: '#1E2533', metalness: 0.8, roughness: 0.5, envMapIntensity: 0.35 });

    const glowMat = new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const glowTex = makeGlowTexture();
    const haloMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const halo = new THREE.PlaneGeometry(5.2, 5.2);

    const embers = makeEmbers(mobile ? 70 : 220);
    const emberMat = new THREE.ShaderMaterial({
      vertexShader: emberVertex,
      fragmentShader: emberFragment,
      uniforms: { uTime: { value: 0 }, uPx: { value: 2.4 * Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.75) }, uGlow: glow, uColor: { value: CYAN } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { parts, glow, metal, darkMetal, glowMat, glowTex, haloMat, halo, embers, emberMat };
  }, [mobile, reduced]);

  // reflections: RoomEnvironment through PMREM (no HDR file)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    invalidate();
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
      room.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
    };
  }, [gl, scene, invalidate]);

  useEffect(() => () => {
    disposeValve(res.parts);
    [res.metal, res.darkMetal, res.glowMat, res.haloMat, res.emberMat].forEach((m) => m.dispose());
    res.glowTex.dispose();
    res.halo.dispose();
    res.embers.dispose();
  }, [res]);

  useEffect(() => {
    const c = ctrl.current;
    if (c) c.invalidate = invalidate;
    return () => {
      if (c) c.invalidate = undefined;
    };
  }, [ctrl, invalidate]);

  // a smaller wheel on narrow stages
  const scale = Math.min(1, viewport.width / 3.1);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const c = ctrl.current;
    const k = clock.current;
    k.t += dt;

    if (reduced) {
      res.glow.value = 1;
      res.glowMat.opacity = 0.9;
      res.haloMat.opacity = 0.55;
    } else {
      // the one authored moment: the glow comes up over ~1.6s, ease-out
      const p = Math.min(1, k.t / 1.6);
      const e = 1 - Math.pow(1 - p, 3);
      res.glow.value = e;
      res.glowMat.opacity = 0.9 * e;
      res.haloMat.opacity = 0.55 * e;
      res.emberMat.uniforms.uTime.value = k.t;
      k.spin += dt * (mobile ? 0.035 : 0.07);
    }

    const scroll = reduced ? 0 : c?.scroll ?? 0;
    if (spin.current) spin.current.rotation.z = -(k.spin + scroll * Math.PI * 0.5);

    if (tilt.current) {
      const usePointer = !reduced && !mobile && c?.torch;
      const tx = -0.2 + (usePointer ? -(c?.py ?? 0) * 0.28 : 0);
      const ty = 0.5 + (usePointer ? (c?.px ?? 0) * 0.34 : 0);
      tilt.current.rotation.x = reduced ? tx : THREE.MathUtils.damp(tilt.current.rotation.x, tx, 3, dt);
      tilt.current.rotation.y = reduced ? ty : THREE.MathUtils.damp(tilt.current.rotation.y, ty, 3, dt);
    }

    if (torch.current) {
      const on = !reduced && !mobile && c?.torch;
      const lx = on ? (c?.px ?? 0) * 2.6 : -1.3;
      const ly = on ? (c?.py ?? 0) * 1.7 : 1.1;
      const li = on ? 14 : 6;
      const L = torch.current;
      L.position.x = reduced ? lx : THREE.MathUtils.damp(L.position.x, lx, 6, dt);
      L.position.y = reduced ? ly : THREE.MathUtils.damp(L.position.y, ly, 6, dt);
      L.intensity = reduced ? li : THREE.MathUtils.damp(L.intensity, li, 4, dt);
    }

    if (!k.ready) {
      k.ready = true;
      // next frame: the canvas has painted, the poster can go
      requestAnimationFrame(() => readyCb.current());
    }
  });

  const { parts } = res;
  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight position={[2.5, 3, 4]} intensity={0.45} color="#DCE8FF" />
      <directionalLight position={[-3, 1.5, -2.5]} intensity={2.2} color="#02DBF2" />
      <pointLight ref={torch} position={[-1.3, 1.1, 2.3]} intensity={6} distance={7} decay={1.6} color="#E6F4FF" />

      <group scale={scale} position={[0, 0.05, 0]}>
        <mesh geometry={res.halo} material={res.haloMat} position={[0, 0, -1.4]} />
        <group ref={tilt} rotation={[-0.2, 0.5, 0]}>
          <group ref={spin}>
            <mesh geometry={parts.rim} material={res.metal} />
            {parts.spokes.map((g, i) => (
              <mesh key={i} geometry={g} material={res.metal} />
            ))}
            <mesh geometry={parts.hub} material={res.metal} />
            <mesh geometry={parts.nut} material={res.darkMetal} />
            <mesh geometry={parts.glowRim} material={res.glowMat} />
            <mesh geometry={parts.glowHub} material={res.glowMat} />
          </group>
          <mesh geometry={parts.stem} material={res.metal} />
          <mesh geometry={parts.bonnet} material={res.darkMetal} />
          <mesh geometry={parts.pipe} material={res.darkMetal} />
          <mesh geometry={parts.union} material={res.metal} />
        </group>
        <points geometry={res.embers} material={res.emberMat} />
      </group>
    </>
  );
}
