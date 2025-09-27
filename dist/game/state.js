import { AimPhase } from '../core/types.js';
import { getCSS, cloneVec } from '../core/utils.js';
import { INITIAL_BOARD } from '../core/constants.js';
// Core dynamic state of the game (multiplayer capable)
export let world = { width: INITIAL_BOARD, height: INITIAL_BOARD, view: { scale: 1, offsetX: 0, offsetY: 0 } };
export let segments = [];
export let players = [
    { id: 0, color: getCSS('--p1') || '#1565c0', last: { x: 0, y: 0 } },
    { id: 1, color: getCSS('--p2') || '#c62828', last: { x: 0, y: 0 } },
];
export let playerCount = 2;
export let currentPlayer = 0; // index into players array
export let winner = null; // player id of winner
export let startOrder = { active: false, attempt: 0, distances: [null, null] };
export let startingTargets = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
export let aim = { phase: AimPhase.Idle, tX: 0, tY: 0, dirX: 1, dirY: 1 };
export let obstacles = [];
// Number of virtual expansions applied (for illusion scaling / HUD display)
export let expansions = 0; // each expansion multiplies virtual size by EXPAND_FACTOR
export function incrementExpansions() { expansions++; }
// Utility mutators
export function setPlayerCount(n) { playerCount = n; }
export function setWinner(id) { winner = id; }
export function setCurrentPlayer(idx) { currentPlayer = idx; }
export function resetWorld() {
    world.width = INITIAL_BOARD;
    world.height = INITIAL_BOARD;
    world.view.scale = 1;
    world.view.offsetX = 0;
    world.view.offsetY = 0;
}
export function resetAim() {
    aim = { phase: AimPhase.Idle, tX: Math.random(), tY: Math.random(), dirX: 1, dirY: 1 };
}
export function initPlayers(colors, capPoints) {
    players = [];
    for (let i = 0; i < playerCount; i++) {
        const color = colors[i] || '#000';
        const p = capPoints[i] || { x: 0, y: 0 };
        players.push({ id: i, color, last: cloneVec(p) });
    }
    startingTargets = capPoints.map(cloneVec);
}
export function clearSegments() { segments = []; }
export function pushSegment(seg) { segments.push(seg); }
export function removePlayerByIndex(idx) {
    const removed = players.splice(idx, 1)[0];
    return removed;
}
//# sourceMappingURL=state.js.map