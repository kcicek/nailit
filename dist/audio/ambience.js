// Ambient playground background sound (birds + distant children) using Web Audio
// Designed to be very lightweight and procedural so no external assets required.
// Public API:
//   startAmbience()
//   stopAmbience()
//   toggleAmbience()
//   isAmbienceOn()
// The ambience respects the global mute in sfx.ts (if user mutes, ambience silences but state retained).
import { isMuted } from './sfx.js';
let ctx = null;
let running = false;
let masterGain = null;
let loopId = null;
let scheduled = []; // timeouts for random events (birds/children shouts)
function ensureCtx() {
    if (!ctx)
        ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (!masterGain && ctx) {
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.18; // overall ambience loudness
        masterGain.connect(ctx.destination);
    }
}
function makeGain(v) { if (!ctx)
    return null; const g = ctx.createGain(); g.gain.value = v; return g; }
function scheduleBirdChirp(atTime) {
    if (!ctx || !masterGain)
        return;
    const spec = {
        clusters: 2 + Math.floor(Math.random() * 3),
        within: 0.35 + Math.random() * 0.35,
        baseFreq: 1200 + Math.random() * 1800,
    };
    for (let i = 0; i < spec.clusters; i++) {
        const t = atTime + Math.random() * spec.within;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const f = spec.baseFreq * (0.6 + Math.random() * 0.8);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        // Quick chirp envelope
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.9, t + 0.035);
        g.gain.exponentialRampToValueAtTime(0.002, t + 0.19 + Math.random() * 0.05);
        osc.start(t);
        osc.stop(t + 0.25);
        osc.connect(g).connect(masterGain);
    }
}
// Distant children ambient murmur: filtered noise w/ slow amplitude wobble + occasional shout partials.
let noiseNode = null;
let noiseGain = null;
let lfoOsc = null;
let lfoGain = null;
function startChildrenBed() {
    if (!ctx || !masterGain)
        return;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++)
        data[i] = (Math.random() * 2 - 1) * 0.4;
    noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;
    const biquad = ctx.createBiquadFilter();
    biquad.type = 'bandpass';
    biquad.frequency.value = 900; // somewhat distant high-mid chatter focus
    biquad.Q.value = 0.8;
    noiseGain = makeGain(0.07); // subtle base level
    noiseNode.connect(biquad).connect(noiseGain).connect(masterGain);
    noiseNode.start();
    // Slow amplitude LFO (simulate ebb/flow of crowd)
    lfoOsc = ctx.createOscillator();
    lfoGain = ctx.createGain();
    lfoOsc.frequency.value = 0.09 + Math.random() * 0.04; // ~0.1 Hz
    lfoGain.gain.value = 0.035; // depth
    lfoOsc.connect(lfoGain).connect(noiseGain.gain);
    lfoOsc.start();
}
function scheduleChildShout(atTime) {
    if (!ctx || !masterGain)
        return;
    // A short cluster of formant-ish partials
    const base = 400 + Math.random() * 250; // base fundamental estimate
    const partials = [1, 1.5 + Math.random() * 0.4, 2.2 + Math.random() * 0.4];
    partials.forEach((p, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        const f = base * p;
        osc.frequency.setValueAtTime(f, atTime);
        // subtle upward inflection
        osc.frequency.linearRampToValueAtTime(f * (1.04 + Math.random() * 0.02), atTime + 0.35);
        const peak = 0.18 / (idx + 1);
        g.gain.setValueAtTime(0, atTime);
        g.gain.linearRampToValueAtTime(peak, atTime + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0005, atTime + 0.55 + Math.random() * 0.1);
        osc.start(atTime);
        osc.stop(atTime + 0.8);
        osc.connect(g).connect(masterGain);
    });
}
function scheduleNextEvents() {
    if (!ctx)
        return;
    const now = ctx.currentTime;
    // Birds every 3-7 seconds
    const birdIn = 3 + Math.random() * 4;
    scheduleTimeout(() => scheduleBirdChirp(ctx.currentTime), birdIn * 1000);
    // Shouts every 7-15 seconds (25% chance)
    const shoutIn = 7 + Math.random() * 8;
    scheduleTimeout(() => { if (Math.random() < 0.25)
        scheduleChildShout(ctx.currentTime); }, shoutIn * 1000);
}
function scheduleTimeout(fn, ms) {
    const id = window.setTimeout(() => { scheduled = scheduled.filter(x => x !== id); if (running)
        fn(); if (running)
        scheduleNextEvents(); }, ms);
    scheduled.push(id);
}
export function startAmbience() {
    if (running)
        return;
    ensureCtx();
    if (!ctx || !masterGain)
        return;
    running = true;
    startChildrenBed();
    // initial immediate events
    scheduleBirdChirp(ctx.currentTime + 0.2);
    scheduleChildShout(ctx.currentTime + 2 + Math.random() * 2);
    scheduleNextEvents();
    console.log('[ambience] started');
}
export function stopAmbience() {
    running = false;
    scheduled.forEach(id => clearTimeout(id));
    scheduled = [];
    if (noiseNode) {
        try {
            noiseNode.stop();
        }
        catch (_a) { }
        noiseNode.disconnect();
        noiseNode = null;
    }
    if (lfoOsc) {
        try {
            lfoOsc.stop();
        }
        catch (_b) { }
        lfoOsc.disconnect();
        lfoOsc = null;
    }
    noiseGain = null;
    lfoGain = null;
    console.log('[ambience] stopped');
}
export function toggleAmbience() { if (running)
    stopAmbience();
else
    startAmbience(); }
export function isAmbienceOn() { return running; }
// Called each frame (optional) to adapt to mute state without restarting
export function ambienceUpdate() {
    if (!masterGain)
        return;
    masterGain.gain.value = isMuted() ? 0 : 0.18; // preserve relative design level
}
//# sourceMappingURL=ambience.js.map