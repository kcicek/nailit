import { world } from '../game/state.js';
import { MUD_BASE_COLOR, MUD_NOISE_VARIANCE, POND_COUNT, POND_MIN_RADIUS, POND_MAX_RADIUS, GRASS_TUFT_COUNT, GRASS_TUFT_MIN, GRASS_TUFT_MAX, GRASS_COLOR_PRIMARY, GRASS_COLOR_SECONDARY } from '../core/constants.js';
export const ponds = [];
export const grassTufts = [];
// Offscreen pattern for muddy ground
let mudPattern = null;
function hslAdjust(base, deltaL) {
    // Accept #rrggbb; convert to HSL quickly and adjust lightness.
    if (!base.startsWith('#') || (base.length !== 7))
        return base;
    const r = parseInt(base.slice(1, 3), 16);
    const g = parseInt(base.slice(3, 5), 16);
    const b = parseInt(base.slice(5, 7), 16);
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 510; // normalize 0..1
    const d = max - min;
    if (d !== 0) {
        s = l > 0.5 ? d / (510 - max - min) : d / (max + min);
        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / d + 2;
                break;
            case b:
                h = (r - g) / d + 4;
                break;
        }
        h /= 6;
    }
    const newL = Math.min(1, Math.max(0, l + deltaL / 100));
    // convert back to rgb for simplicity using small helper
    function hue2rgb(p, q, t) {
        if (t < 0)
            t += 1;
        if (t > 1)
            t -= 1;
        if (t < 1 / 6)
            return p + (q - p) * 6 * t;
        if (t < 1 / 2)
            return q;
        if (t < 2 / 3)
            return p + (q - p) * (2 / 3 - t) * 6;
        return p;
    }
    let r2, g2, b2;
    if (s === 0) {
        r2 = g2 = b2 = newL;
    }
    else {
        const q = newL < .5 ? newL * (1 + s) : newL + s - newL * s;
        const p2 = 2 * newL - q;
        r2 = hue2rgb(p2, q, h + 1 / 3);
        g2 = hue2rgb(p2, q, h);
        b2 = hue2rgb(p2, q, h - 1 / 3);
    }
    const toHex = (x) => ('0' + Math.round(x * 255).toString(16)).slice(-2);
    return '#' + toHex(r2) + toHex(g2) + toHex(b2);
}
function buildMudPattern() {
    const size = 128; // screen-space pattern size
    const cvs = document.createElement('canvas');
    cvs.width = size;
    cvs.height = size;
    const c = cvs.getContext('2d');
    c.fillStyle = MUD_BASE_COLOR;
    c.fillRect(0, 0, size, size);
    // Noise speckles
    const cells = 42;
    for (let i = 0; i < cells; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 2 + Math.random() * 5;
        const dl = (Math.random() * 2 - 1) * MUD_NOISE_VARIANCE; // +/- variance
        c.fillStyle = hslAdjust(MUD_BASE_COLOR, dl);
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
    }
    mudPattern = c.createPattern(cvs, 'repeat');
}
function randomPoint() { return { x: Math.random() * world.width, y: Math.random() * world.height }; }
function genPonds() {
    ponds.length = 0;
    for (let i = 0; i < POND_COUNT; i++) {
        const pos = randomPoint();
        const radius = POND_MIN_RADIUS + Math.random() * (POND_MAX_RADIUS - POND_MIN_RADIUS);
        ponds.push({ pos, radius });
    }
}
function genGrass() {
    grassTufts.length = 0;
    for (let i = 0; i < GRASS_TUFT_COUNT; i++) {
        const pos = randomPoint();
        const radius = GRASS_TUFT_MIN + Math.random() * (GRASS_TUFT_MAX - GRASS_TUFT_MIN);
        grassTufts.push({ pos, radius });
    }
}
export function generateEnvironment() {
    if (!mudPattern)
        buildMudPattern();
    genPonds();
    genGrass();
}
export function drawEnvironment(ctx) {
    // Background mud
    if (!mudPattern)
        buildMudPattern();
    ctx.save();
    const tl = { x: world.view.offsetX, y: world.view.offsetY };
    const w = world.width * world.view.scale;
    const h = world.height * world.view.scale;
    ctx.fillStyle = mudPattern;
    ctx.fillRect(tl.x, tl.y, w, h);
    ctx.restore();
    // Ponds (enhanced appearance: vivid gradient, shoreline, highlight, ripple rings)
    for (const p of ponds) {
        const sp = { x: world.view.offsetX + p.pos.x * world.view.scale, y: world.view.offsetY + p.pos.y * world.view.scale };
        const r = p.radius * world.view.scale;
        const rx = r * 1.3;
        const ry = r * 0.95;
        const waterGrad = ctx.createRadialGradient(sp.x - rx * 0.3, sp.y - ry * 0.35, r * 0.15, sp.x, sp.y, rx);
        waterGrad.addColorStop(0, 'rgba(170,235,255,0.95)');
        waterGrad.addColorStop(0.35, 'rgba(90,175,220,0.9)');
        waterGrad.addColorStop(0.75, 'rgba(40,100,150,0.85)');
        waterGrad.addColorStop(1, 'rgba(20,55,85,0.8)');
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, rx, ry, -0.4, 0, Math.PI * 2);
        ctx.fillStyle = waterGrad;
        ctx.fill();
        // Shoreline
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = Math.max(1.5, r * 0.12);
        ctx.strokeStyle = 'rgba(55,40,25,0.55)';
        ctx.stroke();
        ctx.restore();
        // Highlight glint
        ctx.save();
        ctx.beginPath();
        const hlRx = rx * 0.45, hlRy = ry * 0.40;
        ctx.ellipse(sp.x - rx * 0.18, sp.y - ry * 0.22, hlRx, hlRy, -0.4, 0, Math.PI * 2);
        const hlGrad = ctx.createRadialGradient(sp.x - rx * 0.18, sp.y - ry * 0.22, 2, sp.x - rx * 0.18, sp.y - ry * 0.22, Math.max(hlRx, hlRy));
        hlGrad.addColorStop(0, 'rgba(255,255,255,0.65)');
        hlGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = hlGrad;
        ctx.fill();
        ctx.restore();
        // Ripple rings
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = 1;
        for (let k = 1; k <= 3; k++) {
            ctx.beginPath();
            const f = k / 3;
            ctx.ellipse(sp.x, sp.y, rx * f * 0.75, ry * f * 0.75, -0.4, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }
    // Grass tufts (simple radial clusters)
    for (const g of grassTufts) {
        const sp = { x: world.view.offsetX + g.pos.x * world.view.scale, y: world.view.offsetY + g.pos.y * world.view.scale };
        const r = g.radius * world.view.scale;
        for (let i = 0; i < 5; i++) {
            const ang = (Math.PI * 2 / 5) * i + Math.random() * 0.3;
            const len = r * 0.9 + Math.random() * r * 0.4;
            const x2 = sp.x + Math.cos(ang) * len * 0.6;
            const y2 = sp.y + Math.sin(ang) * len;
            ctx.beginPath();
            ctx.moveTo(sp.x, sp.y);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = (i % 2 === 0) ? GRASS_COLOR_PRIMARY : GRASS_COLOR_SECONDARY;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }
}
// Called during expansion illusion to shrink environment features
export function shrinkEnvironment(factor) {
    const center = { x: world.width / 2, y: world.height / 2 };
    for (const p of ponds) {
        p.pos.x = center.x + (p.pos.x - center.x) * factor;
        p.pos.y = center.y + (p.pos.y - center.y) * factor;
        p.radius *= factor;
    }
    for (const g of grassTufts) {
        g.pos.x = center.x + (g.pos.x - center.x) * factor;
        g.pos.y = center.y + (g.pos.y - center.y) * factor;
        g.radius *= factor;
    }
}
//# sourceMappingURL=environment.js.map