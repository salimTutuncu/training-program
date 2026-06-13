# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

- **`defi-anabolik/`** — the real app. An installable iOS PWA (training log) deployed to GitHub Pages. This is what you work on.
- **`base-app/defi-anabolik-app.html`** — the original single-file prototype the PWA was built from. Kept for reference; the program/form-cue data was ported verbatim into `defi-anabolik/js/data.js`. Don't edit it expecting changes to reach the app.
- **`.github/workflows/pages.yml`** — deploys `defi-anabolik/` (as the site root) to GitHub Pages on every push to `main` that touches `defi-anabolik/**`.

**Live URL:** https://salimtutuncu.github.io/training-program/ — UI is Turkish, single user, all data is on-device.

## Running & deploying

No build step, no dependencies, no tests. It's vanilla HTML/CSS/JS served statically.

- **Local dev:** `python3 -m http.server 4173 --directory defi-anabolik` then open `http://localhost:4173`. A real server (not `file://`) is required — the service worker and IndexedDB need a secure context, and `localhost` counts as one.
- **Deploy:** push to `main`. The workflow publishes automatically. iOS will only "Add to Home Screen" as an installable PWA over HTTPS, which the Pages URL provides.
- **Bump `VERSION` in `defi-anabolik/sw.js`** when you change cached app-shell files, or the service worker will keep serving stale assets after deploy.

## Architecture (`defi-anabolik/`)

Plain global-script modules loaded in dependency order by `index.html` (no bundler, no ES modules) — `data → store → charts → ui → program/history/profile/dashboard → app`. Each view module is an IIFE exposing a small API (e.g. `Program.render()`); `app.js` is the shell/router that swaps the active tab into `<main id="view">` and drives the bottom tab bar.

State and persistence live in **`store.js`**:
- A single global `State` object holds `settings`, the in-progress `active` workout, all `logs`, and body `metrics`. Views read from `State` and re-render; there is no reactive framework — mutate state, then call the relevant `render()`.
- Persistence is **IndexedDB** (`Store` IIFE) with three stores: `kv` (settings + the active workout), `logs` (one record per completed exercise, indexed by `exName`/`date`/`ts`), `metrics` (body measurements). `Store.init()` loads everything into `State` at startup.
- **Logs are the source of truth for history.** A log record is committed/removed by `syncExerciseLog()` whenever an exercise's sets flip to all-done / not-all-done during an active workout. History views (`history.js`) and the dashboard are just different reads/aggregations of `State.logs` (see `sessionDates`, `historyForExercise`, `lastForExercise`, `bestSet`, `topSet`, `epley1RM`).

Key conventions carried over from the prototype (see `data.js`):
- Exercises are `[rawName, reps, youtubeId]` tuples inside `PROGRAM[phase].days[i].ex`.
- **Superset naming:** `SS-A:` / `SS-B:` prefixes mark supersets. `cleanName()` strips the prefix for display and `CUES` lookup, but the **raw prefixed name stays the key** for active-workout state and log IDs so paired exercises stay distinct. `program.js` `grouped()` re-pairs consecutive A/B into one rendered block.
- `setCount(reps)` parses the leading `N x …` to decide how many set rows to render; `isMetric(reps)` detects time/step/distance exercises (`sn`/`adım`/`dk`) that have no kg input.
- YouTube IDs may be plain or `shorts/<id>`; `YT_EMBED` plays them in-app via a `youtube-nocookie` iframe (`ui.js` `playVideo`) — never link out by default.

`ui.js` provides shared primitives every view uses: `$`/`esc`/`el` DOM helpers, the bottom-sheet/modal (`openSheet`/`confirmSheet`), the in-app video player, toasts, haptics (`buzz`), and the `RestTimer`. `charts.js` renders dependency-free inline-SVG line charts and sparklines.

Adding an exercise: append the tuple to the right day in `PROGRAM`, and add a matching `CUES` entry under its **cleaned** name (or form notes render empty). New body metrics: add to `METRIC_FIELDS` in `profile.js`.
