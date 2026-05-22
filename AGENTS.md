# Flappy Bird — Agent Guide

## Architecture

```
src/
  components/FlappyBird.tsx   — Canvas game loop (all game logic here)
  routes/index.tsx            — Single-page route renders FlappyBird
  routes/__root.tsx           — HTML shell, imports styles.css
  styles.css                  — Tailwind CSS entry

netlify/
  functions/high-score.ts     — GET/POST /api/high-score (Netlify Function)
  database/migrations/        — Auto-applied Postgres migrations

db/
  schema.ts                   — Drizzle ORM schema (high_scores table)
  index.ts                    — Drizzle client (netlify-db adapter)

drizzle.config.ts             — Points migrations output to netlify/database/migrations
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Database | Netlify Database (Postgres) via Drizzle ORM |
| Language | TypeScript 5 (strict mode) |
| Deployment | Netlify |

## Key Decisions

- **No external state library** — game state lives in a `useRef` mutated each animation frame to avoid React re-renders inside the game loop.
- **Canvas over DOM** — the game renders entirely to `<canvas>`. React only mounts the canvas and wires up event listeners.
- **Netlify Database for high scores** — replaces the local `leaderboard.json` file from the pygame original. The `high_scores` table stores every submitted score; the API returns the maximum.
- **Drizzle ORM `@beta`** — required for the `drizzle-orm/netlify-db` adapter; do not change to a non-beta version.

## Coding Conventions

- TypeScript throughout; strict mode on.
- Game constants at the top of `FlappyBird.tsx` — change difficulty there.
- The animation loop runs at 60 fps via `requestAnimationFrame`; physics are frame-rate-dependent (matching the original `clock.tick(60)` design).
- Netlify Functions use ESM and the `.js` extension in relative imports.

## File-Based Routing

Routes are defined by files in `src/routes/`:
- `__root.tsx` — Root layout wrapping all pages
- `index.tsx` — Route for `/`

## Development Commands

```bash
netlify dev   # Start local dev server on port 8888
```
