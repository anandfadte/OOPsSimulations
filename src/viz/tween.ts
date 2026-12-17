/**
 * Lightweight deterministic tween and easing helpers for Canvas animations.
 */

export function clamp01(t: number): number {
  if (t < 0) return 0;
  if (t > 1) return 1;
  return t;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutQuad(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export interface TweenNumber {
  current: number;
  target: number;
}

export function stepTween(
  tween: TweenNumber,
  smoothing = 0.16
): number {
  const diff = tween.target - tween.current;
  if (Math.abs(diff) < 0.001) {
    tween.current = tween.target;
  } else {
    tween.current += diff * smoothing;
  }
  return tween.current;
}
