# Paper Tac (Tic-Tac-Toe)

A tactile, modular Tic-Tac-Toe game built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Motion**.

## Highlights

- **2-Player Local Mode (default)** and **vs Bot (unbeatable alpha-beta Minimax)**
- **Persistent Scoreboard** tracking Player 1 wins, draws, and Player 2 / Bot wins (`localStorage`)
- **Custom SVG Mark Sets** (`Classic`, `Geometric`, `Celestial`) and **3 Paper Surface Moods** (`Cream Stock`, `Kraft Desk`, `Ink Night`) on the `/customize` route
- **Motion Animations** (`motion/react` + `<MotionConfig reducedMotion="user">`): route transitions via `template.tsx`, staggered entrances, SVG mark path drawing, animated winning strike line, and tactile card-stock hover/press feedback
- **Keyboard Controls**: `1`–`9` to place marks, `N` for New Game, `Z` to Undo
- **Synthesized Web Audio** tactile clicks and victory chords with one-click mute toggle

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Build & Lint

```bash
npx tsc --noEmit
npm run lint
npm run build
```
