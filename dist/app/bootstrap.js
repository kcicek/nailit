import { setupGame } from '../game/setup.js';
import { world, aim } from '../state/gameState.js';
import { fitView } from '../render/view.js';
import { updateStatus } from '../game/status.js';
let canvas;
let ctx;
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // ...existing code for drawing segments, overlay, HUD, etc. (to be migrated next)
}
function tick(dt) {
    // Animate overlay ball if needed
    if (aim.phase === 0) { // X
        aim.tX += aim.dirX * dt * 0.9;
        if (aim.tX >= 1) {
            aim.tX = 1;
            aim.dirX = -1;
        }
        if (aim.tX <= 0) {
            aim.tX = 0;
            aim.dirX = 1;
        }
    }
    else if (aim.phase === 1) { // Y
        aim.tY += aim.dirY * dt * 0.9;
        if (aim.tY >= 1) {
            aim.tY = 1;
            aim.dirY = -1;
        }
        if (aim.tY <= 0) {
            aim.tY = 0;
            aim.dirY = 1;
        }
    }
}
let lastTime = 0;
function frame(t) {
    const dt = Math.min(0.033, (t - lastTime) / 1000);
    lastTime = t;
    tick(dt);
    draw();
    requestAnimationFrame(frame);
}
export function startGameLoop(_canvas, _ctx) {
    canvas = _canvas;
    ctx = _ctx;
    fitView(world, canvas);
    setupGame();
    updateStatus();
    requestAnimationFrame(frame);
}
//# sourceMappingURL=bootstrap.js.map