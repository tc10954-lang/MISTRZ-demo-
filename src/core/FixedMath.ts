/**
 * Deterministic Fixed-Point Math (Scale: 1000 units = 1.000 pixel).
 * Prevents floating-point non-determinism across different CPUs/browsers.
 */
export const FIXED_SCALE = 1000;

export function toFixed(pixels: number): number {
  return Math.round(pixels * FIXED_SCALE);
}

export function toPixels(fixed: number): number {
  return fixed / FIXED_SCALE;
}

export function fixedMul(a: number, b: number): number {
  return Math.trunc((a * b) / FIXED_SCALE);
}

export function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}
