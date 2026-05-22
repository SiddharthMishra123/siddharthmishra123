# Flappy Bird

A browser-based Flappy Bird game built with React and HTML Canvas, deployed on Netlify. The game faithfully ports a Python pygame implementation to the web — same physics, same scoring, same level progression.

## Features

- Smooth 60 fps canvas rendering with a polished bird, pipes, and sky background
- Gravity, jump, and collision physics matching the original pygame game
- Level progression — every 5 points increases pipe speed
- Persistent high score stored in Netlify Database (Postgres)
- Keyboard (`Space`) and touch/click controls

## Tech Stack

- **Framework**: TanStack Start (React 19, SSR)
- **Styling**: Tailwind CSS v4
- **Database**: Netlify Database (Postgres) via Drizzle ORM
- **Platform**: Netlify (Functions, Database)

## Running Locally

```bash
npm install
netlify dev
```

The app is served at [http://localhost:8888](http://localhost:8888). A Netlify Database branch is provisioned automatically.
