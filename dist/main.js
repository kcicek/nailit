/*
  Nail It! (Trapping version) Prototype
  - Canvas-based TypeScript game with skill-based aiming.
  - Minimal UI; focus on geometry and rules.

  Key mechanics implemented:
  - World coordinates and camera to handle board expansion
  - I-shaped starting line in the center
  - Alternating turns with X-then-Y skill lock
  - Line intersection checks to validate moves
  - Border/out-of-bounds invalidation
  - Auto board expansion by 20% when touching border; camera fits
  - Rudimentary trap detection (opponent has no valid sampled moves)

  Controls:
  - Click or press Space to lock X or Y in the skill bar
  - R = Reset game, U = Undo last valid move
*/
import { clamp, cloneVec, eq, segmentsIntersect } from './core/utils.js';
import { AimPhase } from './core/types.js';
import { CANVAS_BG, BALL_RADIUS, BALL_SPEED, MAX_DEV_WORLD } from './core/constants.js';
import { drawEnvironment } from './render/environment.js';
import { showPopup, showAimScore } from './ui/popup.js';
import { playerLabel, updateStatus, announce } from './ui/status.js';
import { setupGameDynamic, attachWelcomeHandlers, showWelcomeModal, hideWelcomeModal } from './game/init.js';
import { $reset, $instructionsBtn, $howto, $surrender } from './ui/dom.js';
import { world, segments, players, startOrder, startingTargets, aim, resetAim, currentPlayer, winner, obstacles } from './game/state.js';
import { setCurrentPlayer, setWinner, setPlayerCount } from './game/state.js';
import { checkTrap } from './game/trap.js';
import { nailShouldExpand, expandBoardDirectional } from './game/expansion.js';
import { pointHitsObstacle } from './game/obstacles.js';
import { ensureObstacleSprites, drawObstacleSprite } from './render/obstacleSprites.js';
// Scoring utility (kept local to rendering/input)
function scoreFromDeviation(dev) { const ratio = clamp(dev / MAX_DEV_WORLD, 0, 1); return Math.round(100 - ratio * 100); }
let canvas;
let ctx; // canvas refs
// Timers (kept outside of aim state)
// (popup timers & label helpers moved to ui modules)
// (DOM getters & status helpers imported from ui modules)
function pointOutside(p) { return p.x < 0 || p.y < 0 || p.x > world.width || p.y > world.height; }
// Camera fit to include whole world into the canvas
function fitView() {
    const w = canvas.width, h = canvas.height;
    const sx = w / world.width;
    const sy = h / world.height;
    const s = Math.min(sx, sy);
    world.view.scale = s;
    world.view.offsetX = (w - world.width * s) / 2;
    world.view.offsetY = (h - world.height * s) / 2;
}
function worldToScreen(p) {
    return {
        x: world.view.offsetX + p.x * world.view.scale,
        y: world.view.offsetY + p.y * world.view.scale,
    };
}
function screenToWorld(p) {
    return {
        x: (p.x - world.view.offsetX) / world.view.scale,
        y: (p.y - world.view.offsetY) / world.view.scale,
    };
}
// (setupGame moved to game/init.ts, state resetAim imported)
// Try making a move to target world point; return whether it was valid
function tryMove(target) {
    const moverIndex = currentPlayer;
    const moverId = players[moverIndex].id;
    const p = players[moverIndex].last;
    const seg = { a: cloneVec(p), b: cloneVec(target), owner: moverId };
    if (pointOutside(target))
        return false;
    const shouldExpand = nailShouldExpand(target);
    for (const s of segments) {
        const sharesStart = (eq(s.a.x, p.x) && eq(s.a.y, p.y)) || (eq(s.b.x, p.x) && eq(s.b.y, p.y));
        if (sharesStart)
            continue;
        if (segmentsIntersect(seg, s)) {
            if (shouldExpand) {
                expandBoardDirectional();
            }
            return false;
        }
    }
    segments.push(seg);
    players[moverIndex].last = cloneVec(target);
    if (shouldExpand) {
        expandBoardDirectional();
    }
    setCurrentPlayer((moverIndex + 1) % players.length);
    resetAim();
    updateStatus();
    checkTrap();
    return true;
}
// Expand world by EXPAND_FACTOR, then recenter all geometry so the initial I stays at the board center
// (expansion handled in game/expansion.ts)
// Simple trap check: sample a set of candidate points around opponent's last position
// and see if any move would be valid without crossing. If none, current player (who just moved) wins.
// (trap logic now in game/trap.ts)
// Rendering
function draw() {
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Clear whole canvas, then draw environment pattern only within world bounds
    ctx.fillStyle = CANVAS_BG; // fallback margin color
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawEnvironment(ctx);
    // Board border
    const tl = worldToScreen({ x: 0, y: 0 });
    const br = worldToScreen({ x: world.width, y: world.height });
    ctx.strokeStyle = '#9e9e9e';
    ctx.lineWidth = 1;
    ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
    // (Removed on request: Virtual Board size & Turn HUD)
    // Debug overlay: draw initial I-shape in magenta
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = 'magenta';
    ctx.lineWidth = 2;
    for (const s of segments) {
        if (s.owner === 'start') {
            const a = worldToScreen(s.a);
            const b = worldToScreen(s.b);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
    }
    ctx.restore();
    // Start and existing segments
    // Obstacles (pebbles/rocks) drawn first so lines sit over them
    if (obstacles.length) {
        for (const o of obstacles) {
            drawObstacleSprite(ctx, o);
            // Fallback if image not yet loaded (draw simple placeholder circle outline)
            // We can detect absence indirectly by not scaling alpha; just outline to avoid pop-in jank.
            // (drawObstacleSprite silently returns if not loaded)
            // We'll draw a subtle outline for visibility while loading.
            const sp = worldToScreen(o.pos);
            const r = o.radius * world.view.scale;
            ctx.save();
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(80,80,80,0.25)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
        }
    }
    // Start and existing segments
    for (const s of segments) {
        const a = worldToScreen(s.a);
        const b = worldToScreen(s.b);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        if (s.owner === 'start') {
            ctx.strokeStyle = '#424242';
            ctx.lineWidth = 3;
        }
        else if (typeof s.owner === 'number') {
            const pl = players.find(p => p.id === s.owner);
            ctx.strokeStyle = pl ? pl.color : '#000';
            ctx.lineWidth = 2.5;
        }
        ctx.stroke();
    }
    // Players last points
    for (const pl of players) {
        const p = worldToScreen(pl.last);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = pl.color;
        ctx.fill();
    }
    // If player selected an intended target, draw a subtle crosshair preview
    if (aim.intended) {
        const s = worldToScreen(aim.intended);
        ctx.save();
        ctx.strokeStyle = '#666';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x - 8, s.y);
        ctx.lineTo(s.x + 8, s.y);
        ctx.moveTo(s.x, s.y - 8);
        ctx.lineTo(s.x, s.y + 8);
        ctx.stroke();
        ctx.restore();
    }
    // (Aim mini-game moved to separate DOM canvas)
    ctx.restore();
}
// Separate mini-game drawing
let aimCanvas = null;
let aimCtx = null;
function hideAimOverlay() {
    const wrap = document.getElementById('aim-overlay');
    if (wrap) {
        wrap.classList.add('hidden');
        wrap.style.display = 'none';
        wrap.style.pointerEvents = 'none';
    }
}
function showAimOverlay() {
    const wrap = document.getElementById('aim-overlay');
    if (wrap) {
        wrap.classList.remove('hidden');
        wrap.style.display = 'flex';
        wrap.style.pointerEvents = 'none'; // canvas inside still handles
    }
}
function drawAimMini() {
    if (!aimCanvas || !aimCtx)
        return;
    const wrap = document.getElementById('aim-overlay');
    // Only visible while actively oscillating for X or Y (ball moving). Hidden in any other phase or if game ended.
    const isOscillating = (aim.phase === AimPhase.X || aim.phase === AimPhase.Y);
    const hasTarget = !!aim.intended;
    // Only show during oscillation phases AND only after mini-game started (X/Y). Never during Idle target selection.
    const active = (winner === null) && isOscillating && hasTarget;
    if (!active) {
        hideAimOverlay();
        return;
    }
    showAimOverlay();
    // Determine target point for positioning (world coords)
    let targetWorld = null;
    if (startOrder.active) {
        // During start-order mini-game, origin = player's starting target if defined else last position
        const idx = startOrder.attempt || 0;
        if (players[idx]) {
            targetWorld = startingTargets[idx] ? cloneVec(startingTargets[idx]) : cloneVec(players[idx].last);
        }
    }
    else {
        targetWorld = aim.intended ? cloneVec(aim.intended) : null;
    }
    if (!targetWorld) {
        if (wrap && !wrap.classList.contains('hidden'))
            wrap.classList.add('hidden');
        return;
    }
    const screenPt = worldToScreen(targetWorld); // position in canvas space
    const size = 160; // mini-game canvas size
    const radius = size / 2;
    // Compute world board corners in screen space to get exact playground frame (excluding surrounding canvas padding)
    const boardTL = worldToScreen({ x: 0, y: 0 });
    const boardBR = worldToScreen({ x: world.width, y: world.height });
    // Desired center (cx, cy) = screenPt.x, screenPt.y. Clamp so circle stays fully inside board rect.
    let cx = screenPt.x;
    let cy = screenPt.y;
    if (cx - radius < boardTL.x)
        cx = boardTL.x + radius;
    if (cy - radius < boardTL.y)
        cy = boardTL.y + radius;
    if (cx + radius > boardBR.x)
        cx = boardBR.x - radius;
    if (cy + radius > boardBR.y)
        cy = boardBR.y - radius;
    // Convert center to viewport coordinates
    const canvasRect = canvas.getBoundingClientRect();
    const vx = canvasRect.left + cx - radius;
    const vy = canvasRect.top + cy - radius;
    if (wrap) {
        wrap.style.position = 'fixed';
        wrap.style.left = vx + 'px';
        wrap.style.top = vy + 'px';
    }
    // If screenPt extremely outside board (shouldn't happen unless camera mismatch), hide safeguard
    if (screenPt.x < boardTL.x - 200 || screenPt.y < boardTL.y - 200 || screenPt.x > boardBR.x + 200 || screenPt.y > boardBR.y + 200) {
        if (wrap && !wrap.classList.contains('hidden'))
            wrap.classList.add('hidden');
        return;
    }
    aimCanvas.width = 160;
    aimCanvas.height = 160;
    const ctx2 = aimCtx;
    const s = aimCanvas.width;
    ctx2.clearRect(0, 0, s, s);
    // Drawing: circle centered within its own canvas. (Position already set earlier using board clamp.)
    // Draw only the circle (same as before, centered)
    ctx2.save();
    ctx2.beginPath();
    ctx2.arc(s / 2, s / 2, s / 2 - 2, 0, Math.PI * 2);
    ctx2.clip();
    // Transparent radial fade so mud field shows through
    const rad = ctx2.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
    rad.addColorStop(0, 'rgba(255,255,255,0.20)');
    rad.addColorStop(0.65, 'rgba(255,255,255,0.10)');
    rad.addColorStop(1, 'rgba(255,255,255,0.02)');
    ctx2.fillStyle = rad;
    ctx2.fillRect(0, 0, s, s);
    ctx2.lineWidth = 1.5;
    ctx2.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx2.beginPath();
    ctx2.arc(s / 2, s / 2, s / 2 - 2, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.restore();
    // Plus sign
    ctx2.save();
    ctx2.beginPath();
    ctx2.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx2.lineWidth = 1.4;
    ctx2.moveTo(s / 2 - (s / 2 - 12), s / 2);
    ctx2.lineTo(s / 2 + (s / 2 - 12), s / 2);
    ctx2.moveTo(s / 2, s / 2 - (s / 2 - 12));
    ctx2.lineTo(s / 2, s / 2 + (s / 2 - 12));
    ctx2.stroke();
    ctx2.restore();
    // Moving ball
    let pidForBall = startOrder.active ? startOrder.attempt : currentPlayer;
    if (pidForBall < 0 || pidForBall >= players.length)
        pidForBall = 0;
    ctx2.fillStyle = players[pidForBall].color;
    let bx = s / 2, by = s / 2;
    const ballRadius = BALL_RADIUS;
    const ballLimit = s / 2 - ballRadius - 8;
    if (aim.phase === AimPhase.X) {
        const nx = aim.tX * 2 - 1;
        bx = s / 2 + nx * ballLimit;
    }
    else if (aim.phase === AimPhase.Y) {
        const ny = aim.tY * 2 - 1;
        by = s / 2 + ny * ballLimit;
    }
    ctx2.beginPath();
    ctx2.arc(bx, by, ballRadius, 0, Math.PI * 2);
    ctx2.fill();
    // Label closer to center
    ctx2.fillStyle = 'rgba(255,255,255,0.85)';
    ctx2.font = '13px system-ui, Arial';
    const phaseLabel = aim.phase === AimPhase.X ? 'Lock X' : 'Lock Y';
    ctx2.textAlign = 'left';
    // Shift left so it doesn't sit on the vertical axis; keep inside circle
    const labelX = s / 2 - 50; // shifted further left inside circle
    ctx2.fillText(phaseLabel, labelX, s / 2 - 32);
}
// Update loop
function tick(dt) {
    // Animate overlay ball if needed
    if (aim.phase === AimPhase.X) {
        aim.tX += aim.dirX * dt * BALL_SPEED; // speed
        if (aim.tX >= 1) {
            aim.tX = 1;
            aim.dirX = -1;
        }
        if (aim.tX <= 0) {
            aim.tX = 0;
            aim.dirX = 1;
        }
    }
    else if (aim.phase === AimPhase.Y) {
        aim.tY += aim.dirY * dt * BALL_SPEED;
        if (aim.tY >= 1) {
            aim.tY = 1;
            aim.dirY = -1;
        }
        if (aim.tY <= 0) {
            aim.tY = 0;
            aim.dirY = 1;
        }
    }
}
let lastTime = 0;
function frame(t) {
    const dt = Math.min(0.033, (t - lastTime) / 1000); // cap dt to 33ms
    lastTime = t;
    // Safety: if start-order should be active but aim never initialized (edge race), re-initialize
    if (startOrder.active && aim.phase === AimPhase.Idle) {
        const idx = startOrder.attempt || 0;
        if (players[idx]) {
            aim.intended = cloneVec(startingTargets[idx] || players[idx].last);
            aim.tX = Math.random();
            aim.tY = Math.random();
            aim.dirX = 1;
            aim.dirY = 1;
            aim.devX = undefined;
            aim.devY = undefined;
            aim.phase = AimPhase.X;
        }
    }
    tick(dt);
    draw();
    drawAimMini();
    requestAnimationFrame(frame);
}
// Input
function lock() {
    if (winner !== null)
        return;
    if (aim.phase === AimPhase.Idle) {
        // If a target is selected but mini-game not started yet, start it
        if (aim.intended) {
            startMiniGame();
            return;
        }
        return; // nothing to do otherwise
    }
    else if (aim.phase === AimPhase.X) {
        const nx = aim.tX * 2 - 1; // -1..1
        aim.devX = nx * MAX_DEV_WORLD;
        aim.phase = AimPhase.Y;
    }
    else if (aim.phase === AimPhase.Y) {
        const ny = aim.tY * 2 - 1;
        aim.devY = ny * MAX_DEV_WORLD;
        // finalize
        if (!aim.intended) {
            resetAim();
            return;
        }
        const target = { x: aim.intended.x + (aim.devX || 0), y: aim.intended.y + (aim.devY || 0) };
        const devMag = Math.hypot(aim.devX || 0, aim.devY || 0);
        aim.phase = AimPhase.Idle;
        let score = scoreFromDeviation(devMag);
        if (startOrder.active) {
            const pid = startOrder.attempt;
            const missed = score < 50;
            if (missed) {
                startOrder.distances[pid] = Infinity;
                showPopup('You missed!');
                showAimScore(`Score: ${score}`);
            }
            else {
                startOrder.distances[pid] = devMag;
                showAimScore(`Score: ${score}`);
            }
            // Advance to next player or resolve
            let next = pid + 1;
            if (next < players.length) {
                startOrder.attempt = next;
                // Show overlay for next player at their starting cap
                aim.intended = cloneVec(startingTargets[next] || players[next].last);
                aim.tX = Math.random();
                aim.tY = Math.random();
                aim.dirX = 1;
                aim.dirY = 1;
                aim.devX = undefined;
                aim.devY = undefined;
                aim.phase = AimPhase.X;
                updateStatus();
                return;
            }
            else {
                // All players have played, determine winner
                const distances = startOrder.distances;
                // If all missed, retry
                if (distances.every(d => !isFinite(d))) {
                    startOrder.active = true;
                    startOrder.attempt = 0;
                    startOrder.distances = Array(players.length).fill(null);
                    aim.intended = cloneVec(startingTargets[0] || players[0].last);
                    aim.tX = Math.random();
                    aim.tY = Math.random();
                    aim.dirX = 1;
                    aim.dirY = 1;
                    aim.devX = undefined;
                    aim.devY = undefined;
                    aim.phase = AimPhase.X;
                    updateStatus();
                    announce(`All missed. ${playerLabel(0)}, aim again at your starting cap.`);
                    return;
                }
                // If tie, retry
                const valid = distances.map((d, i) => ({ i, d: d })).filter(x => isFinite(x.d));
                if (valid.length > 1) {
                    const minDev = Math.min(...valid.map(x => x.d));
                    const tied = valid.filter(x => Math.abs(x.d - minDev) < 1e-6);
                    if (tied.length > 1) {
                        startOrder.active = true;
                        startOrder.attempt = 0;
                        startOrder.distances = Array(players.length).fill(null);
                        aim.intended = cloneVec(startingTargets[0] || players[0].last);
                        aim.tX = Math.random();
                        aim.tY = Math.random();
                        aim.dirX = 1;
                        aim.dirY = 1;
                        aim.devX = undefined;
                        aim.devY = undefined;
                        aim.phase = AimPhase.X;
                        updateStatus();
                        announce(`Tie. ${playerLabel(0)}, aim again at your starting cap.`);
                        return;
                    }
                }
                // Find winner (lowest deviation)
                let winnerIdx = -1;
                let minDev = Infinity;
                for (let i = 0; i < distances.length; ++i) {
                    const d = distances[i];
                    if (isFinite(d) && d < minDev) {
                        minDev = d;
                        winnerIdx = i;
                    }
                }
                setCurrentPlayer(winnerIdx);
                startOrder.active = false;
                aim.intended = undefined;
                resetAim(); // sets phase Idle
                // Explicitly hide overlay and mark that no auto-start until new target chosen
                const wrapSO = document.getElementById('aim-overlay');
                if (wrapSO && !wrapSO.classList.contains('hidden'))
                    wrapSO.classList.add('hidden');
                updateStatus();
                announce(`${playerLabel(currentPlayer)} starts!<div class="hint">Tap/click a point you want to aim.</div>`);
                return;
            }
        }
        // Normal gameplay finalize
        aim.intended = undefined; // next player must pick
        showAimScore(`Score: ${score}`);
        // Obstacle landing check
        const obstacle = pointHitsObstacle(target);
        if (obstacle) {
            // Treated as a miss (no segment placed)
            setCurrentPlayer((currentPlayer + 1) % players.length);
            resetAim();
            updateStatus();
            const msg = obstacle.kind === 'rock' ? 'Thud! Rock blocked you.' : 'Tink! Pebble deflected your nail.';
            showPopup(msg);
            hideAimOverlay();
            return;
        }
        const ok = tryMove(target);
        if (!ok) {
            const missedMoverId = players[currentPlayer].id;
            setCurrentPlayer((currentPlayer + 1) % players.length);
            resetAim();
            updateStatus();
            checkTrap();
            showPopup('You missed!');
            hideAimOverlay();
        }
        hideAimOverlay();
    }
    else {
        // Idle: ignore lock
    }
}
function onKey(e) {
    if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        lock();
    }
    if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        showWelcomeModal();
    }
    if (e.key.toLowerCase() === 'u') {
        e.preventDefault();
        undo();
    }
}
function onClick() { lock(); }
function getCanvasLocal(evt) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (evt.clientX - rect.left) * scaleX, y: (evt.clientY - rect.top) * scaleY };
}
function startMiniGame() {
    aim.tX = Math.random();
    aim.tY = Math.random();
    aim.dirX = 1;
    aim.dirY = 1;
    aim.devX = undefined;
    aim.devY = undefined;
    aim.phase = AimPhase.X;
}
function onCanvasClick(evt) {
    if (winner !== null)
        return;
    if (startOrder.active) {
        // Start-order: only locking phases X/Y; Idle not expected except re-init safety
        if (aim.phase === AimPhase.X || aim.phase === AimPhase.Y)
            lock();
        return;
    }
    const local = getCanvasLocal(evt);
    const worldPt = screenToWorld(local);
    if (pointOutside(worldPt))
        return;
    if (aim.phase === AimPhase.Idle) {
        // Single-click: choose target and immediately start mini-game
        aim.intended = worldPt;
        startMiniGame();
        updateStatus();
        showAimOverlay();
    }
    else if (aim.phase === AimPhase.X || aim.phase === AimPhase.Y) {
        lock();
    }
}
// Undo the last non-start move
function undo() {
    if (segments.length <= 3)
        return; // only start lines present
    const last = segments.pop();
    // revert player's last position (supports N players)
    const pid = (typeof last.owner === 'number') ? last.owner : 0;
    const playerIndex = players.findIndex(p => p.id === pid);
    if (playerIndex >= 0) {
        // find previous last for that player
        let prev = players[playerIndex].last; // default to current last
        for (let i = segments.length - 1; i >= 0; i--) {
            const s = segments[i];
            if (s.owner === pid) {
                prev = s.b;
                break;
            }
        }
        players[playerIndex].last = cloneVec(prev);
        setCurrentPlayer(playerIndex);
    }
    setWinner(null);
    resetAim();
    updateStatus();
}
// updateStatus & announce now provided by ui/status.ts
function surrender() {
    if (winner !== null)
        return;
    if (startOrder.active)
        return; // cannot surrender during start order mini-game
    if (players.length <= 1)
        return;
    // Remove current player from players array
    const surrenderedPlayer = players[currentPlayer];
    players.splice(currentPlayer, 1);
    // Remove segments owned by surrendered player
    for (let i = segments.length - 1; i >= 0; i--) {
        if (segments[i].owner === surrenderedPlayer.id) {
            segments.splice(i, 1);
        }
    }
    // If only one player left, declare them winner
    if (players.length === 1) {
        setWinner(players[0].id);
        updateStatus();
        announce(`${playerLabel(surrenderedPlayer.id)} surrendered. ${playerLabel(winner)} wins!`);
        return;
    }
    // Adjust currentPlayer to next remaining player
    if (currentPlayer >= players.length) {
        setCurrentPlayer(0);
    }
    resetAim();
    updateStatus();
    announce(`${playerLabel(surrenderedPlayer.id)} surrendered. Game continues!`);
}
// Boot
window.addEventListener('load', () => {
    canvas = document.getElementById('game');
    const context = canvas.getContext('2d');
    if (!context)
        throw new Error('Canvas 2D not supported');
    ctx = context;
    // Responsive fit when canvas size changes
    const resize = () => { fitView(); };
    window.addEventListener('resize', resize);
    // Buttons
    $reset().addEventListener('click', () => { hideAimOverlay(); showWelcomeModal(); });
    hideAimOverlay(); // ensure hidden on load
    // Undo / Lock buttons removed from UI (no listeners)
    $instructionsBtn().addEventListener('click', () => {
        const el = $howto();
        if (el.classList.contains('hidden')) {
            el.classList.remove('hidden');
            $instructionsBtn().setAttribute('aria-expanded', 'true');
        }
        else {
            el.classList.add('hidden');
            $instructionsBtn().setAttribute('aria-expanded', 'false');
        }
    });
    attachWelcomeHandlers({ onSelect: (count) => { setPlayerCount(count); hideWelcomeModal(); setupGameDynamic(count); fitView(); } });
    showWelcomeModal();
    // Input
    canvas.addEventListener('click', onCanvasClick);
    window.addEventListener('keydown', onKey);
    const sbtn = $surrender();
    if (sbtn)
        sbtn.addEventListener('click', surrender);
    // Aim mini-game canvas
    aimCanvas = document.getElementById('aim-canvas');
    if (aimCanvas) {
        aimCtx = aimCanvas.getContext('2d');
        const handleMiniClick = (e) => {
            // Only process if overlay currently active (aim phases X/Y with target)
            if (winner !== null)
                return;
            if (!(aim.phase === AimPhase.X || aim.phase === AimPhase.Y))
                return;
            if (!aim.intended)
                return; // must have target selected
            e.preventDefault();
            e.stopPropagation();
            lock();
        };
        aimCanvas.addEventListener('click', handleMiniClick);
        aimCanvas.addEventListener('touchstart', handleMiniClick, { passive: false });
    }
    requestAnimationFrame(frame);
    // Preload obstacle sprites (pebble & rock icons)
    ensureObstacleSprites().catch(err => console.warn('Obstacle sprite load failed', err));
});
//# sourceMappingURL=main.js.map