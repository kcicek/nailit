export function getCSS(name) {
    var _a;
    return ((_a = getComputedStyle(document.documentElement).getPropertyValue(name)) === null || _a === void 0 ? void 0 : _a.trim()) || null;
}
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function cloneVec(p) { return { x: p.x, y: p.y }; }
//# sourceMappingURL=utils.js.map