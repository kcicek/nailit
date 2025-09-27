export function fitView(world, canvas) {
    const w = canvas.width, h = canvas.height;
    const sx = w / world.width, sy = h / world.height;
    const s = Math.min(sx, sy);
    world.view.scale = s;
    world.view.offsetX = (w - world.width * s) / 2;
    world.view.offsetY = (h - world.height * s) / 2;
}
export function worldToScreen(world, p) {
    return { x: world.view.offsetX + p.x * world.view.scale, y: world.view.offsetY + p.y * world.view.scale };
}
export function screenToWorld(world, p) {
    return { x: (p.x - world.view.offsetX) / world.view.scale, y: (p.y - world.view.offsetY) / world.view.scale };
}
//# sourceMappingURL=view.js.map