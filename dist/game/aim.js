import { clamp } from '../core/utils.js';
// Overlay / aim constants (kept out of global constants to keep core lean)
export const BALL_SPEED = 1.6;
export const MAX_DEV_WORLD = 50;
export const STICK_DEV_MAX = 10; // currently only used in start-order mini-game (placeholder)
export function scoreFromDeviation(dev) {
    const ratio = clamp(dev / MAX_DEV_WORLD, 0, 1);
    return Math.round(100 - ratio * 100);
}
//# sourceMappingURL=aim.js.map