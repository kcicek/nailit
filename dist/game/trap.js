import { players, segments, winner, currentPlayer, setCurrentPlayer, setWinner, resetAim, world } from './state.js';
import { clamp, eq, segmentsIntersect } from '../core/utils.js';
import { announce } from '../ui/status.js';
// Heuristic trap detection & elimination (multiplayer). Called after a move or miss.
// TODO: Replace with robust search of reachable space (graph of potential nail endpoints) to avoid false traps.
export function checkTrap() {
    if (winner !== null)
        return;
    if (players.length <= 1)
        return;
    const trappedIndex = currentPlayer; // player whose turn it is
    const trappedPlayer = players[trappedIndex];
    const from = trappedPlayer.last;
    const radius = Math.max(world.width, world.height) * 0.08;
    const samples = 24;
    for (let i = 0; i < samples; i++) {
        const ang = (i / samples) * Math.PI * 2;
        const candidate = { x: from.x + Math.cos(ang) * radius, y: from.y + Math.sin(ang) * radius };
        // clamp
        candidate.x = clamp(candidate.x, 0, world.width);
        candidate.y = clamp(candidate.y, 0, world.height);
        const testSeg = { a: from, b: candidate, owner: trappedPlayer.id };
        let crosses = false;
        for (const s of segments) {
            const sharesStart = (eq(s.a.x, from.x) && eq(s.a.y, from.y)) || (eq(s.b.x, from.x) && eq(s.b.y, from.y));
            if (sharesStart)
                continue;
            if (segmentsIntersect(testSeg, s)) {
                crosses = true;
                break;
            }
        }
        if (!crosses)
            return; // at least one escape
    }
    const eliminated = players.splice(trappedIndex, 1)[0];
    announce(`Player ${eliminated.id + 1} is trapped and eliminated!`);
    if (players.length === 1) {
        setWinner(players[0].id);
        announce(`Player ${eliminated.id + 1} eliminated. Player ${players[0].id + 1} wins!`);
        return;
    }
    if (trappedIndex >= players.length)
        setCurrentPlayer(0);
    else
        setCurrentPlayer(trappedIndex);
    resetAim();
}
//# sourceMappingURL=trap.js.map