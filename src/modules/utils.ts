import type { Vec2 } from '../core/types';

export function getCSS(name: string): string | null {
  return getComputedStyle(document.documentElement).getPropertyValue(name)?.trim() || null;
}
export function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
export function cloneVec(p: Vec2): Vec2 { return { x: p.x, y: p.y }; }
