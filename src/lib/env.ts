/** WebGL check before any <Canvas> is mounted. */
export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    const ok = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

/** Phones and tablets: smaller, calmer 3D and no torch. */
export const isSmallScreen = (): boolean =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(max-width: 767px)').matches || window.matchMedia('(pointer: coarse)').matches);

/** The torch only makes sense with a mouse. */
export const hasFinePointer = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
