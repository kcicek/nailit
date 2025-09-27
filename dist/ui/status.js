import { players, currentPlayer, winner, startOrder, aim, startingTargets } from '../game/state.js';
import { $winner, $turnBox } from './dom.js';
import { cloneVec } from '../core/utils.js';
import { AimPhase } from '../core/types.js';
export function playerLabel(pid) { return `Player ${pid + 1}`; }
export function playerName(pid) { return `Player ${pid + 1}`; }
export function updateStatus() {
    const elW = $winner();
    const tBox = $turnBox();
    if (!tBox)
        return;
    if (winner === null) {
        const pid = startOrder.active ? startOrder.attempt : currentPlayer;
        // Ensure start-order aim is primed if idle
        if (startOrder.active && aim.phase === AimPhase.Idle) {
            const idx = startOrder.attempt;
            if (idx >= 0 && idx < players.length && startOrder.distances[idx] == null) {
                aim.intended = cloneVec(startingTargets[idx] || players[idx].last);
                aim.tX = Math.random();
                aim.tY = Math.random();
                aim.dirX = 1;
                aim.dirY = 1;
                aim.devX = undefined;
                aim.devY = undefined;
                aim.phase = AimPhase.X;
            }
        }
        const color = players[pid].color;
        tBox.style.background = color;
        tBox.style.color = '#fff';
        tBox.style.border = 'none';
        tBox.style.fontWeight = '500';
        tBox.style.minHeight = '54px';
        if (startOrder.active) {
            tBox.innerHTML = `<strong>Player ${pid + 1}</strong>: Start order mini-game.<div class="hint" style="color:#f0f0f0">Lock the moving ball twice (X then Y) — closer to center is better. Click or press Space.</div>`;
        }
        else {
            const phaseHint = aim.phase === AimPhase.Idle ? 'Tap/click a point to begin aiming.' : 'Lock axis (Space/Click).';
            tBox.innerHTML = `<strong>Player ${pid + 1}</strong>: Your turn. <span class="hint" style="color:#f0f0f0">${phaseHint}</span>`;
        }
        if (elW) {
            elW.classList.add('hidden');
            elW.textContent = '';
        }
    }
    else {
        tBox.style.background = '#ececec';
        tBox.style.color = '#222';
        tBox.innerHTML = `<strong>Winner: Player ${winner + 1}</strong> <span class="hint">Press Reset to play again.</span>`;
        if (elW) {
            elW.textContent = `Winner: Player ${winner + 1}`;
            elW.classList.remove('hidden');
        }
    }
}
export function announce(msg) {
    const tBox = $turnBox();
    if (!tBox)
        return;
    const pid = startOrder.active ? startOrder.attempt : currentPlayer;
    const color = players[pid].color;
    tBox.style.background = color;
    tBox.style.color = '#fff';
    tBox.innerHTML = `<strong>Player ${pid + 1}</strong>: ${msg}`;
}
//# sourceMappingURL=status.js.map