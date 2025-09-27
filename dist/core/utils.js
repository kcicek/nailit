export function getCSS(name) {
    var _a;
    return ((_a = getComputedStyle(document.documentElement).getPropertyValue(name)) === null || _a === void 0 ? void 0 : _a.trim()) || null;
}
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function cloneVec(p) { return { x: p.x, y: p.y }; }
export function eq(a, b, eps = 1e-9) { return Math.abs(a - b) < eps; }
export function onSegment(p, q, r) {
    return q.x <= Math.max(p.x, r.x) + 1e-9 && q.x + 1e-9 >= Math.min(p.x, r.x)
        && q.y <= Math.max(p.y, r.y) + 1e-9 && q.y + 1e-9 >= Math.min(p.y, r.y);
}
export function orient(p, q, r) {
    const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
    if (eq(val, 0))
        return 0;
    return val > 0 ? 1 : 2;
}
export function segmentsIntersect(a, b) {
    const p1 = a.a, q1 = a.b, p2 = b.a, q2 = b.b;
    const o1 = orient(p1, q1, p2);
    const o2 = orient(p1, q1, q2);
    const o3 = orient(p2, q2, p1);
    const o4 = orient(p2, q2, q1);
    if (o1 !== o2 && o3 !== o4)
        return true;
    if (o1 === 0 && onSegment(p1, p2, q1))
        return true;
    if (o2 === 0 && onSegment(p1, q2, q1))
        return true;
    if (o3 === 0 && onSegment(p2, p1, q2))
        return true;
    if (o4 === 0 && onSegment(p2, q1, q2))
        return true;
    return false;
}
//# sourceMappingURL=utils.js.map