// Centralized DOM element getters so other modules can import without duplicating query logic
export const $player = () => document.getElementById('player-indicator')!;
export const $winner = () => document.getElementById('winner')!;
export const $reset = () => document.getElementById('reset-btn') as HTMLButtonElement;
export const $instructionsBtn = () => document.getElementById('instructions-btn') as HTMLButtonElement;
export const $howto = () => document.getElementById('howto') as HTMLDivElement;
export const $turnBox = () => document.getElementById('turn-instructions') as HTMLDivElement;
export const $surrender = () => document.getElementById('surrender-btn') as HTMLButtonElement | null;
export const $popup = () => document.getElementById('popup') as HTMLDivElement | null;
export const $aimScore = () => document.getElementById('aim-score') as HTMLDivElement | null;
export const $welcomeModal = () => document.getElementById('welcome-modal') as HTMLDivElement | null;
export const $playerBtns = () => Array.from(document.querySelectorAll('.player-btn')) as HTMLButtonElement[];
