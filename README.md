# Blockfall

Blockfall is a falling-block puzzle game written in TypeScript and rendered on an HTML canvas. This repo holds two things:

- **A step-by-step tutorial** that walks you through building the game from an empty folder, one phase at a time.
- **The finished game**, built by following the tutorial to the end.

## 📖 Read the tutorial

**https://gahrae.github.io/blockfall/**

## 🎮 Just want to play?

**https://gahrae.github.io/blockfall/play/**

| Key | Action |
| --- | --- |
| ← / → | Move |
| ↓ | Soft drop |
| ↑ or X / Z | Rotate clockwise / counter-clockwise |
| Space | Hard drop |
| C or Shift | Hold piece |
| P or Esc | Pause |
| Enter | New game (after game over) |

The game has a ghost piece, hard drop, a next-piece preview, a hold piece, sound, levels, and a saved best score.

## What's in the repo

| Path | What it is |
| --- | --- |
| `tutorial/index.html` | The whole tutorial as one self-contained page |
| `game/` | Source for the finished game (TypeScript + Vite) |
| `.github/workflows/deploy.yml` | Builds the game and publishes it with the tutorial to GitHub Pages |

## Run the game locally

You need [Node.js](https://nodejs.org/) 22 or newer.

```sh
cd game
npm install
npm run dev      # start a dev server, usually at http://localhost:5173
npm test         # run the unit tests
npm run build    # build a static site into game/dist/
```

To read the tutorial offline, open `tutorial/index.html` in a browser.
