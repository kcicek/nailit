# Çivi Oyunu (The Nail Game – trapping) Prototype

A minimal TypeScript + Canvas prototype for the Turkish game Çivi Oyunu (trapping variant).

Focus is on core mechanics: turn-based aiming, line drawing, crossing invalidation, board expansion, and basic trap detection.

## Structure
- `index.html` – basic page and canvas
- `style.css` – minimal styling
- `src/main.ts` – game logic and rendering
- `tsconfig.json` – TS config
- `package.json` – dev scripts (build, watch, simple server)

## Run locally
1. Install Node.js 18+.
2. Install deps:

```powershell
npm install
```

3. Build TypeScript:

```powershell
npm run build
```

4. Open `index.html` directly in your browser, or start a simple local server:

```powershell
npm run serve
```

Then navigate to `http://localhost:8080/index.html`.

For dev, you can keep TypeScript compiling in watch mode:

```powershell
npm run watch
```

## Controls
- Click/Tap the board to choose your intended point. Then a + overlay appears:
	- Ball moves horizontally: click/Space to stop near the + center (sets horizontal deviation)
	- Ball moves vertically: click/Space to stop near the + center (sets vertical deviation)
- R – Reset game
- U – Undo last move (debug aid)

## Notes
- Line intersection uses standard orientation tests with colinear handling.
- Out-of-bounds or crossing lines invalidate the move and the turn is lost.
- Touching the border expands the world by +20% and the camera refits to keep everything visible.
- Trap detection is heuristic: it samples a ring of potential moves to see if any non-crossing path exists.

This is a prototype to validate rules and interactions; visuals and UX are intentionally minimal.

## Deploy to GitHub Pages (Quick Option A)
You can host the game directly from the repo without any build action workflow by committing the generated `dist/` folder.

Steps:
1. Build the project locally:
	```powershell
	npm install
	npm run build
	```
	This creates `dist/main.js` referenced by `index.html`.
2. Commit everything (including `dist/`):
	```powershell
	git init
	git add .
	git commit -m "Initial commit"
	git branch -M main
	git remote add origin https://github.com/<your-username>/<your-repo-name>.git
	git push -u origin main
	```
3. In the GitHub repository: Settings → Pages → Source: select `main` branch and root (`/`). Save.
4. After a minute your game will be live at:
	`https://<your-username>.github.io/<your-repo-name>/`

Updating later: repeat `npm run build`, commit changed `dist/` files, push.

If later you prefer automated builds (Option B), remove `dist/` from the repo, add it to `.gitignore`, and create a GitHub Actions workflow that runs the build and deploys.

