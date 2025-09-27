import { startGameLoop } from './app/bootstrap.js';
window.addEventListener('load', () => {
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    if (!ctx)
        throw new Error('Canvas 2D not supported');
    startGameLoop(canvas, ctx);
});
fitView(world, canvas);
//# sourceMappingURL=entry.js.map