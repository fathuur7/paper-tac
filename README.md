# Paper Tac — Tic-Tac-Toe

A tactile, modular Tic-Tac-Toe web application built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Motion**, and **server-authoritative Supabase Realtime** multiplayer.

- **Live Demo (Vercel Production):** https://paper-tac.vercel.app
- **Demo Video (1280×720, 30 fps MP4):** [Watch / Download `demo-paper-tac-multiplayer.mp4`](docs/media/demo-paper-tac-multiplayer.mp4)

![Paper Tac Live Demo — Local 2-Player, Minimax Bot, Themes & Split-Screen Online Multiplayer](docs/media/demo-preview.gif)

---

## Key Features

- **2-Player Local Mode (default):** Two players take turns on a tactile 3×3 card-stock board, with animated SVG mark drawing, winning-line strike-through, draw detection, Undo, and a persistent **Scoreboard** (`Player 1`, `Draws`, `Player 2`).
- **Unbeatable Minimax Bot (`vs Bot`):** Alpha-beta pruned Minimax search with depth scoring (exhaustively verified across all 569 reachable terminal states).
- **Live Online 2-Player Rooms (`/online`):** Create a 6-character room code or share a `?room=CODE` invite link to play across devices in real time, with live spectator support and alternating rematch starters.
- **Server-Authoritative Anti-Cheat (Supabase PostgreSQL + RLS + RPC):**
  - Every player gets a cryptographic **Supabase Anonymous Auth** session (`auth.uid()`).
  - Direct client `INSERT`/`UPDATE`/`DELETE` on `public.online_rooms` is revoked via strict **Row Level Security** (`SELECT`-only for `authenticated`).
  - All mutations (`create_room`, `join_room`, `play_move`, `start_new_game`, `reset_room_scores`, `leave_room`) execute inside atomic **`FOR UPDATE` PostgreSQL `SECURITY DEFINER` RPCs** that validate seats, turns, bounds, and wins server-side.
  - Mid-round restarts and score resets require **2-of-2 mutual consent** when an opponent is seated, preventing unilateral rage-quit resets.
  - State updates stream solely via **`postgres_changes`** (zero trusted client broadcasts; Presence is used strictly for online/spectator status).
- **Custom Themes, Motion & Accessibility:**
  - 3 bespoke geometric SVG mark sets (**Classic**, **Geometric**, **Celestial**) and 3 cut-paper themes (**Cream Stock**, **Kraft Desk**, **Ink Night**) on `/customize`.
  - Smooth `motion/react` route transitions (`template.tsx`), staggered entrances, SVG path drawing, tactile hover/press states, and `<MotionConfig reducedMotion="user">`.
  - Keyboard shortcuts (`1–9` place mark, `N` new game, `Z` undo) and synthesized Web Audio clicks/chords with mute toggle.

---

## Screenshots

### Local 2-Player Win & Scoreboard
![Local 2-Player diagonal win with mint winning line and scoreboard](docs/media/01-game-win-desktop.png)

### Live 2-Player Online Multiplayer (Side-by-Side Sync)
![Two browsers synced live via Supabase Realtime](docs/media/06-online-two-players-side-by-side.png)

### Anti-Cheat Mutual Restart Consent (Mid-Round Protection)
![Mid-round mutual restart confirmation preventing unilateral resets](docs/media/07-online-anticheat-mutual-restart.png)

### Draw State, Custom Themes & Mobile Responsive (`375px`)
| Draw State | Customize (`Celestial` + `Ink Night`) | Mobile `375px` (`vs Bot`) |
| :---: | :---: | :---: |
| ![Draw board state](docs/media/02-game-draw-desktop.png) | ![Customize page Ink Night](docs/media/03-customize-ink-night.png) | ![Mobile responsive layout](docs/media/04-game-mobile-bot.png) |

---

## Modular Architecture

Every source file under `src/` is cleanly separated by responsibility (UI, hooks, pure game logic, storage, audio, types, constants, Motion config, styles) and kept concise (<= 178 lines per file):

```text
src/
├── app/            # Next.js App Router pages (/, /online, /customize, /rules) + template.tsx
├── components/     # Modular UI components grouped by feature (game, online, customize, rules, layout, icons)
├── hooks/          # useTicTacToe.ts, useOnlineRoom.ts, usePreferences.ts
├── lib/
│   ├── game/       # Pure engine: evaluateBoard.ts, minimaxBot.ts, applyMove.ts, createInitialState.ts
│   ├── realtime/   # Server-authoritative Supabase client, RPCs, row mapper, session & controller
│   ├── storage/    # useSyncExternalStore localStorage adapters
│   └── audio/      # Web Audio API tactile sound synthesizer
├── motion/         # Reusable transitions.ts and variants.ts
├── constants/      # Board lines, mark packs, paper themes, realtime constants
├── types/          # Strict TypeScript domain contracts
└── styles/         # Hallmark OKLCH tokens, base floor rules, controls, board, and online styles
supabase/
└── migrations/
    └── 001_authoritative_rooms.sql   # Table, strict RLS, Realtime publication & 6 atomic RPCs
```

---

## Running Locally

```bash
npm install
cp .env.example .env.local
# Fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local
# (Local 2-Player and vs Bot modes work even without Supabase configured.)
npm run dev
```

Open `http://localhost:3000`.

### Enabling Online Rooms on Your Own Supabase Project
1. Enable **Allow anonymous sign-ins** in **Authentication → Providers / Sign In**.
2. Run [`supabase/migrations/001_authoritative_rooms.sql`](supabase/migrations/001_authoritative_rooms.sql) in the Supabase SQL Editor.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` (and Vercel Environment Variables for production).

## Build & Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```
