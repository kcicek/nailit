import { AimPhase } from '../core/types';
import { getCSS } from '../core/utils';
export const world = { width: 500, height: 500, view: { scale: 1, offsetX: 0, offsetY: 0 } };
export let segments = [];
export const players = [
    { id: 0, color: getCSS('--p1') || '#1565c0', last: { x: 0, y: 0 } },
    { id: 1, color: getCSS('--p2') || '#c62828', last: { x: 0, y: 0 } },
];
export let currentPlayer = 0;
export let winner = null;
export let aim = { phase: AimPhase.Idle, tX: 0, tY: 0, dirX: 1, dirY: 1 };
// Start-order mini-game
export const startOrder = { active: false, attempt: 0, distances: [null, null] };
export const startingTargets = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
export let flashMsg = null;
export function setFlash(msg) { flashMsg = msg; }
//# sourceMappingURL=gameState.js.map