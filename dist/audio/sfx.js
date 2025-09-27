// Simple procedural sound effects using Web Audio API
// Provides playSfx(name) with a small library of envelope-shaped tones/noise bursts.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; console.log(`[sfx] mute=${muted}`); }
export function isMuted() { return muted; }
function ensureCtx() { if (!ctx)
    ctx = new (window.AudioContext || window.webkitAudioContext)(); }
function playTone(opts) {
    if (muted)
        return;
    ensureCtx();
    if (!ctx)
        return;
    const now = ctx.currentTime;
    const { type = 'sine', freq = 440, freq2, duration = 0.4, attack = 0.01, decay = 0.08, sustain = 0.5, release = 0.12, gain = 0.3, noise = false, lfoFreq = 0, lfoDepth = 0 } = opts;
    const finalStop = now + duration + release + 0.05;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain, now + attack);
    g.gain.linearRampToValueAtTime(gain * sustain, now + attack + decay);
    g.gain.setValueAtTime(gain * sustain, now + duration);
    g.gain.linearRampToValueAtTime(0.0001, now + duration + release);
    let src;
    if (noise) {
        const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++)
            data[i] = (Math.random() * 2 - 1) * 0.6;
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = buffer;
        noiseSrc.start(now);
        noiseSrc.stop(now + duration + release);
        src = noiseSrc;
    }
    else {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (freq2 && freq2 !== freq) {
            osc.frequency.exponentialRampToValueAtTime(freq2, now + duration * 0.7);
        }
        osc.start(now);
        osc.stop(finalStop);
        src = osc;
    }
    // Optional vibrato via LFO
    if (!noise && lfoFreq && lfoDepth) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = lfoFreq;
        lfoGain.gain.value = lfoDepth;
        src.frequency && lfo.connect(lfoGain).connect(src.frequency);
        lfo.start(now);
        lfo.stop(finalStop);
    }
    src.connect(g).connect(ctx.destination);
}
// Preset collection
const PRESETS = {
    targetSelect: { type: 'sine', freq: 640, duration: 0.12, attack: 0.005, decay: 0.05, sustain: 0.3, release: 0.08, gain: 0.18 },
    lockX: { type: 'square', freq: 420, freq2: 480, duration: 0.18, gain: 0.22, attack: 0.005, decay: 0.07, sustain: 0.35, release: 0.1 },
    lockY: { type: 'square', freq: 520, freq2: 300, duration: 0.22, gain: 0.22, attack: 0.005, decay: 0.09, sustain: 0.4, release: 0.12 },
    success: { type: 'triangle', freq: 560, freq2: 840, duration: 0.35, attack: 0.01, decay: 0.12, sustain: 0.5, release: 0.18, gain: 0.28 },
    miss: { type: 'sawtooth', freq: 260, freq2: 140, duration: 0.28, attack: 0.005, decay: 0.08, sustain: 0.25, release: 0.16, gain: 0.24 },
    pebbleHit: { noise: true, duration: 0.12, attack: 0.005, decay: 0.06, sustain: 0.2, release: 0.08, gain: 0.25 },
    rockHit: { noise: true, duration: 0.26, attack: 0.008, decay: 0.12, sustain: 0.25, release: 0.18, gain: 0.32 },
    expansion: { type: 'sine', freq: 260, freq2: 520, duration: 0.5, attack: 0.01, decay: 0.15, sustain: 0.4, release: 0.25, gain: 0.3, lfoFreq: 8, lfoDepth: 6 },
    surrender: { type: 'triangle', freq: 180, freq2: 120, duration: 0.4, attack: 0.01, decay: 0.1, sustain: 0.3, release: 0.25, gain: 0.26 },
    startWin: { type: 'sine', freq: 660, freq2: 990, duration: 0.55, attack: 0.01, decay: 0.18, sustain: 0.45, release: 0.25, gain: 0.3 },
};
export function playSfx(name) {
    const preset = PRESETS[name];
    if (!preset) {
        console.warn('[sfx] unknown', name);
        return;
    }
    playTone(preset);
}
//# sourceMappingURL=sfx.js.map