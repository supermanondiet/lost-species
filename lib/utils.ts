// Math + helpers shared across cursor, camera, cards.
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const map = (v: number, a: number, b: number, c: number, d: number) =>
  c + ((v - a) * (d - c)) / (b - a);

// Frame-rate independent damping (use instead of fixed lerp inside rAF/useFrame).
export const damp = (current: number, target: number, smoothing: number, dt: number) =>
  lerp(current, target, 1 - Math.pow(smoothing, dt));

export const splitWords = (text: string) => text.split(/(\s+)/);
