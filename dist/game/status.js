import { currentPlayer, winner, startOrder } from '../state/gameState.js';
const $player = () => document.getElementById('player-indicator');
const $winner = () => document.getElementById('winner');
export function updateStatus() {
    const elP = $player();
    const elW = $winner();
    if (winner === null) {
        if (startOrder.active) {
            elP.textContent = `Start order: Player ${startOrder.attempt + 1}`;
        }
        else {
            elP.textContent = `Current: Player ${currentPlayer + 1}`;
        }
        elW.classList.add('hidden');
        elW.textContent = '';
    }
    else {
        elP.textContent = '';
        elW.textContent = `Winner: Player ${winner + 1}`;
        elW.classList.remove('hidden');
    }
}
export function announce(msg) {
    console.log(msg);
    const elP = $player();
    if (elP)
        elP.textContent = msg;
}
//# sourceMappingURL=status.js.map