import { $popup, $aimScore } from './dom.js';
let popupTimer = null;
let aimScoreTimer = null;
export function showPopup(text, ms = 1400) {
    const el = $popup();
    if (!el)
        return;
    if (popupTimer !== null) {
        window.clearTimeout(popupTimer);
        popupTimer = null;
    }
    el.textContent = text;
    el.classList.remove('hidden');
    popupTimer = window.setTimeout(() => { el.classList.add('hidden'); popupTimer = null; }, ms);
}
export function showAimScore(text, ms = 3000) {
    const el = $aimScore();
    if (!el)
        return;
    if (aimScoreTimer !== null) {
        window.clearTimeout(aimScoreTimer);
        aimScoreTimer = null;
    }
    el.textContent = text;
    el.classList.remove('hidden');
    el.classList.add('visible');
    aimScoreTimer = window.setTimeout(() => {
        el.classList.remove('visible');
        window.setTimeout(() => { if (!el.classList.contains('visible'))
            el.classList.add('hidden'); }, 200);
        aimScoreTimer = null;
    }, ms);
}
//# sourceMappingURL=popup.js.map