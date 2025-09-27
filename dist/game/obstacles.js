import { obstacles, players, world } from './state.js';
import { PEBBLE_COUNT, ROCK_COUNT, PEBBLE_RADIUS, ROCK_RADIUS, OBSTACLE_MIN_DIST_FROM_PLAYERS, OBSTACLE_MIN_SEPARATION } from '../core/constants.js';
import { cloneVec } from '../core/utils.js';
function dist2(a, b) { const dx = a.x - b.x; const dy = a.y - b.y; return dx * dx + dy * dy; }
export function clearObstacles() { obstacles.length = 0; }
export function generateObstacles() {
    obstacles.length = 0;
    const attempts = (PEBBLE_COUNT + ROCK_COUNT) * 40;
    const minSep2 = OBSTACLE_MIN_SEPARATION * OBSTACLE_MIN_SEPARATION;
    const minFromPlayer2 = OBSTACLE_MIN_DIST_FROM_PLAYERS * OBSTACLE_MIN_DIST_FROM_PLAYERS;
    let pebblesPlaced = 0;
    let rocksPlaced = 0;
    for (let i = 0; i < attempts && (pebblesPlaced < PEBBLE_COUNT || rocksPlaced < ROCK_COUNT); i++) {
        const kind = (rocksPlaced < ROCK_COUNT && Math.random() < 0.25) ? 'rock' : 'pebble';
        if (kind === 'pebble' && pebblesPlaced >= PEBBLE_COUNT)
            continue;
        const radius = kind === 'pebble' ? PEBBLE_RADIUS : ROCK_RADIUS;
        const pos = { x: Math.random() * world.width, y: Math.random() * world.height };
        // Keep clear of players starting/last positions
        let tooClosePlayer = false;
        for (const p of players) {
            if (dist2(pos, p.last) < minFromPlayer2) {
                tooClosePlayer = true;
                break;
            }
        }
        if (tooClosePlayer)
            continue;
        // Keep clear of other obstacles
        let overlap = false;
        for (const o of obstacles) {
            const needed = (o.radius + radius + OBSTACLE_MIN_SEPARATION);
            if (dist2(pos, o.pos) < needed * needed) {
                overlap = true;
                break;
            }
        }
        if (overlap)
            continue;
        obstacles.push({ kind, pos: cloneVec(pos), radius });
        if (kind === 'pebble')
            pebblesPlaced++;
        else
            rocksPlaced++;
    }
}
export function pointHitsObstacle(pt) {
    for (const o of obstacles) {
        const dx = pt.x - o.pos.x;
        const dy = pt.y - o.pos.y;
        if (dx * dx + dy * dy <= o.radius * o.radius)
            return o;
    }
    return null;
}
// After an expansion illusion (existing geometry shrunk toward center by factor shrink),
// fill the new outer ring (between innerSquareSize and world.width) with additional obstacles.
export function spawnNewObstaclesAfterExpansion(shrinkFactor) {
    const innerWidth = world.width * shrinkFactor; // previous content now lies inside this size (approx square centered)
    const margin = (world.width - innerWidth) / 2;
    const attempts = 120; // limited attempts per expansion
    for (let i = 0; i < attempts; i++) {
        const kind = Math.random() < 0.25 ? 'rock' : 'pebble';
        const radius = kind === 'pebble' ? PEBBLE_RADIUS : ROCK_RADIUS;
        // Pick a point in the outer ring by rejection sampling
        const pos = { x: Math.random() * world.width, y: Math.random() * world.height };
        if (pos.x > margin && pos.x < world.width - margin && pos.y > margin && pos.y < world.height - margin) {
            // inside inner content area; skip
            continue;
        }
        // Avoid too close to players (current positions) and overlap with existing obstacles
        let tooClose = false;
        for (const p of players) {
            if (dist2(pos, p.last) < OBSTACLE_MIN_DIST_FROM_PLAYERS * OBSTACLE_MIN_DIST_FROM_PLAYERS) {
                tooClose = true;
                break;
            }
        }
        if (tooClose)
            continue;
        let overlap = false;
        for (const o of obstacles) {
            const need = (o.radius + radius + OBSTACLE_MIN_SEPARATION);
            if (dist2(pos, o.pos) < need * need) {
                overlap = true;
                break;
            }
        }
        if (overlap)
            continue;
        obstacles.push({ kind, pos: cloneVec(pos), radius });
    }
}
//# sourceMappingURL=obstacles.js.map