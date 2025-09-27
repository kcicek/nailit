import { AimPhase, AimState, Player, Segment, Vec2, World } from '../core/types';
import { getCSS } from '../core/utils';

export const world: World = { width: 500, height: 500, view: { scale: 1, offsetX: 0, offsetY: 0 } };
export let segments: Segment[] = [];
export const players: Player[] = [
  { id: 0, color: getCSS('--p1') || '#1565c0', last: { x: 0, y: 0 } },
  { id: 1, color: getCSS('--p2') || '#c62828', last: { x: 0, y: 0 } },
];
export let currentPlayer: 0 | 1 = 0;
export let winner: 0 | 1 | null = null;
export let aim: AimState = { phase: AimPhase.Idle, tX: 0, tY: 0, dirX: 1, dirY: 1 };

// Start-order mini-game
export const startOrder = { active: false, attempt: 0 as 0 | 1, distances: [null, null] as [number | null, number | null] };
export const startingTargets: [Vec2, Vec2] = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
export let flashMsg: string | null = null;

export function setFlash(msg: string | null) { flashMsg = msg; }