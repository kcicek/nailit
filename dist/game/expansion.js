import { world, segments, players, incrementExpansions, obstacles } from './state.js';
import { spawnNewObstaclesAfterExpansion } from './obstacles.js';
import { shrinkEnvironment } from '../render/environment.js';
// Consumers should call fitView() after expandBoardDirectional; kept separate to avoid circular import.
import { EXPAND_FACTOR } from '../core/constants.js';
// Determine if nail is close enough to border to expand board
export function nailShouldExpand(p) {
    const center = { x: world.width / 2, y: world.height / 2 };
    const distToCenter = Math.hypot(p.x - center.x, p.y - center.y);
    const distToBorder = Math.min(p.x, world.width - p.x, p.y, world.height - p.y);
    return distToBorder < 0.5 * distToCenter;
}
export function getInitialICenter() {
    const spine = segments.find(s => s.owner === 'start');
    if (!spine)
        return { x: world.width / 2, y: world.height / 2 };
    return { x: (spine.a.x + spine.b.x) / 2, y: (spine.a.y + spine.b.y) / 2 };
}
export function expandBoardDirectional() {
    // Illusion expansion: keep world size static; shrink all existing geometry toward center by factor.
    const center = { x: world.width / 2, y: world.height / 2 };
    const shrink = 1 / EXPAND_FACTOR;
    for (const seg of segments) {
        seg.a.x = center.x + (seg.a.x - center.x) * shrink;
        seg.a.y = center.y + (seg.a.y - center.y) * shrink;
        seg.b.x = center.x + (seg.b.x - center.x) * shrink;
        seg.b.y = center.y + (seg.b.y - center.y) * shrink;
    }
    for (const pl of players) {
        pl.last.x = center.x + (pl.last.x - center.x) * shrink;
        pl.last.y = center.y + (pl.last.y - center.y) * shrink;
    }
    // Shrink obstacles similarly (positions and radii so they appear to move inward with everything else)
    for (const o of obstacles) {
        o.pos.x = center.x + (o.pos.x - center.x) * shrink;
        o.pos.y = center.y + (o.pos.y - center.y) * shrink;
        o.radius *= shrink; // maintain proportional appearance relative to shrunken geometry
    }
    // Shrink environment decorative features
    shrinkEnvironment(shrink);
    // Populate the newly created outer ring area with fresh obstacles
    spawnNewObstaclesAfterExpansion(shrink);
    incrementExpansions();
}
//# sourceMappingURL=expansion.js.map