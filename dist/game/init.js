import { world, segments, players, startOrder, startingTargets, resetAim, aim } from './state.js';
import { setCurrentPlayer, setWinner } from './state.js';
import { INITIAL_BOARD } from '../core/constants.js';
import { cloneVec, getCSS } from '../core/utils.js';
import { AimPhase } from '../core/types.js';
import { announce, updateStatus, playerLabel } from '../ui/status.js';
import { generateObstacles, clearObstacles } from './obstacles.js';
import { generateEnvironment } from '../render/environment.js';
// Player color palette central reference (duplicated previously)
const PLAYER_COLORS = [
    getCSS('--p1') || '#1565c0',
    getCSS('--p2') || '#c62828',
    '#2e7d32',
    '#f9a825'
];
export function setupGameDynamic(count) {
    // Reset world
    world.width = INITIAL_BOARD;
    world.height = INITIAL_BOARD;
    segments.length = 0;
    clearObstacles();
    // Build I shape
    const cx = world.width / 2;
    const cy = world.height / 2;
    const iHalf = world.height * 0.2;
    const cap = world.width * 0.06;
    const top = { x: cx, y: cy - iHalf };
    const bottom = { x: cx, y: cy + iHalf };
    const leftCapTop = { x: cx - cap, y: top.y };
    const rightCapTop = { x: cx + cap, y: top.y };
    const leftCapBottom = { x: cx - cap, y: bottom.y };
    const rightCapBottom = { x: cx + cap, y: bottom.y };
    segments.push({ a: top, b: bottom, owner: 'start' });
    segments.push({ a: leftCapTop, b: rightCapTop, owner: 'start' });
    segments.push({ a: leftCapBottom, b: rightCapBottom, owner: 'start' });
    // Players
    players.length = 0;
    const caps = [rightCapTop, leftCapBottom, leftCapTop, rightCapBottom];
    for (let i = 0; i < count; i++) {
        players.push({ id: i, color: PLAYER_COLORS[i] || '#000', last: cloneVec(caps[i]) });
    }
    startingTargets.length = 0;
    for (let i = 0; i < count; i++)
        startingTargets.push(cloneVec(players[i].last));
    // Obstacles then environment features
    generateObstacles();
    generateEnvironment();
    startOrder.active = true;
    startOrder.attempt = 0;
    startOrder.distances = Array(count).fill(null);
    setWinner(null);
    setCurrentPlayer(0);
    resetAim();
    aim.intended = cloneVec(players[0].last);
    aim.phase = AimPhase.X;
    announce(`${playerLabel(0)}, try to aim at your starting cap to decide who starts.`);
    updateStatus();
}
export function attachWelcomeHandlers(selectCallbacks) {
    const buttons = Array.from(document.querySelectorAll('.player-btn'));
    buttons.forEach(btn => btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        const count = parseInt(btn.dataset.count || '2', 10);
        setTimeout(() => selectCallbacks.onSelect(count), 280);
    }));
}
export function hideWelcomeModal() { const m = document.getElementById('welcome-modal'); if (m)
    m.classList.add('hidden'); }
export function showWelcomeModal() { const m = document.getElementById('welcome-modal'); if (m)
    m.classList.remove('hidden'); }
//# sourceMappingURL=init.js.map