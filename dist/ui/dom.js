// Centralized DOM element getters so other modules can import without duplicating query logic
export const $player = () => document.getElementById('player-indicator');
export const $winner = () => document.getElementById('winner');
export const $reset = () => document.getElementById('reset-btn');
export const $instructionsBtn = () => document.getElementById('instructions-btn');
export const $howto = () => document.getElementById('howto');
export const $turnBox = () => document.getElementById('turn-instructions');
export const $surrender = () => document.getElementById('surrender-btn');
export const $popup = () => document.getElementById('popup');
export const $aimScore = () => document.getElementById('aim-score');
export const $welcomeModal = () => document.getElementById('welcome-modal');
export const $playerBtns = () => Array.from(document.querySelectorAll('.player-btn'));
//# sourceMappingURL=dom.js.map