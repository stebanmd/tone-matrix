# Tone Matrix

A 16×16 grid that loops a melody. Switch cells on, and a playhead sweeps across the columns, playing a crystal-like tone for every lit cell. Each note sends a ripple across the grid like a drop in water.

<p align="center">
  <img src="public/imgs/playing.png" alt="A pattern of lit cells on the dark grid, with the cell being played glowing white" width="45%">
  <img src="public/imgs/ripple.png" alt="A ripple of lighter cells spreading out from the note being played" width="45%">
</p>

Runs entirely in the browser: React, Vite and TypeScript, with the Web Audio API for sound and a canvas for the visuals. No backend, no audio libraries.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## How to play

- **Click** a cell to switch it on or off.
- **Drag** to paint several cells at once. The drag switches cells on or off to match the first cell you touched.
- **Clear** empties the grid.

Sound starts with your first click, because browsers block audio until the page has been interacted with.

Each row is a note on the C major pentatonic scale, from C3 at the bottom to C6 at the top, so any pattern sounds good together. The loop runs at 8 steps per second.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm test` | Run the unit tests (Vitest) |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

## How it works

| File | Role |
|---|---|
| `src/notes.ts` | Maps a row to its pentatonic frequency |
| `src/scheduler.ts` | Decides which steps to play next. Notes are scheduled slightly ahead on the audio clock, so timing stays tight even when the page is busy |
| `src/audio.ts` | The sound: two sine waves per note (a fundamental plus a quieter high overtone) with a fast fade, generated reverb, and a compressor so full columns don't clip |
| `src/wave.ts` | A small water-wave simulation. Each played note drops a pulse into it, and cell brightness follows the wave height |
| `src/layout.ts` | Grid dimensions, and which cell sits under a pointer |
| `src/ToneMatrix.tsx` | The component: canvas drawing, pointer input, and wiring the pieces together |

Design notes and the implementation plan live in `docs/superpowers/`.

## Known limitations

- Mouse and touch only. The grid can't be played with a keyboard.
- Ripples move faster on high refresh-rate displays (120 Hz and up).
- The canvas resolution is set on load, so it can look blurry after browser zoom or moving to another monitor, until you reload.
- Patterns aren't saved. Reloading the page clears the grid.
