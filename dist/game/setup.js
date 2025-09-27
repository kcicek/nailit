import { INITIAL_BOARD } from '../core/constants.js';
import { cloneVec } from '../core/utils.js';
import { aim, currentPlayer, players, segments, startingTargets, winner, world, startOrder } from '../state/gameState.js';
import { announce, updateStatus } from './status.js';
export function setupGame() {
    segments.length = 0;
    world.width = INITIAL_BOARD;
    world.height = INITIAL_BOARD;
    // view fitting will be handled by the main bootstrap after canvas is attached
    const cx = world.width / 2, cy = world.height / 2;
    const iHalf = world.height * 0.2;
    const cap = world.width * 0.06;
    const top = { x: cx, y: cy - iHalf };
    const bottom = { x: cx, y: cy + iHalf };
    const leftCapTop = { x: cx - cap, y: top.y };
    const rightCapTop = { x: cx + cap, y: top.y };
    const leftCapBottom = { x: cx - cap, y: bottom.y };
    const rightCapBottom = { x: cx + cap, y: bottom.y };
    // spine and caps
    segments.push({ a: top, b: bottom, owner: 'start' });
    segments.push({ a: leftCapTop, b: rightCapTop, owner: 'start' });
    segments.push({ a: leftCapBottom, b: rightCapBottom, owner: 'start' });
    // players start
    players[0].last = cloneVec(rightCapTop);
    players[1].last = cloneVec(leftCapBottom);
    startingTargets[0] = cloneVec(rightCapTop);
    startingTargets[1] = cloneVec(leftCapBottom);
    currentPlayer = 0;
    winner = null;
    aim.phase = 2; // Idle
    ;
    aim.tX = Math.random();
    aim.tY = Math.random();
    aim.dirX = 1;
    aim.dirY = 1;
    aim.intended = undefined;
    announce('Start order: Player 1 try to stick to your start point');
    startOrder.active = true;
    startOrder.attempt = 0;
    startOrder.distances = [null, null];
    updateStatus();
}
//# sourceMappingURL=setup.js.map