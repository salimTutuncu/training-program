# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`defi-anabolik-app.html` is a single, self-contained workout-tracking web app (Turkish UI) for a 12-week training program. It has **no build step, no dependencies, and no tests** — inline CSS and vanilla JS in one file. To run it, open the file in a browser (or `open defi-anabolik-app.html` on macOS). All persistence is client-side via `localStorage`; there is no backend.

## Architecture

Everything lives in `defi-anabolik-app.html`. The app is **data-driven**: two large literal objects define all content, and a set of render functions paint the DOM from them plus `localStorage` state. There is no framework — DOM is rebuilt with `innerHTML` on every state change via `renderAll()` / `renderExercises()`.

The three pillars:

- **`CUES`** (`<script>` ~line 101) — dictionary keyed by exercise name. Each value holds form tips (`f`), common mistakes (`m`), tempo/breathing note (`t`), and optional blurb (`b`). To add form guidance for an exercise, add a key here. Keys must exactly match the exercise names used in `PROGRAM`.
- **`PROGRAM`** (~line 172) — the program itself: phases (`haz`, `f1`, `f2`, `f3`) → days → exercises. Each exercise is a `[name, reps, youtubeId]` tuple. The reps string (e.g. `"3 x 8-12"`) is parsed by `setCount()` to decide how many set-input rows to render. A `youtubeId` starting with `shorts/` is expanded differently by the `YT()` helper.
- **Render functions** — `renderPhases`, `renderDays`, `renderMeta`, `renderExercises`, `renderSets`, `renderForm`. `renderAll()` calls them in order.

### Superset convention

Exercise names prefixed `SS-A:` / `SS-B:` (Phase III) are supersets. The prefix is detected by regex, stripped via `cleanName()` for CUES lookup and display, but the **raw prefixed name is kept as the storage/DOM key** so paired SS-A/SS-B exercises stay distinct. When touching name handling, preserve the raw-name-as-key / clean-name-for-lookup split.

### Persistence model

All state is one `localStorage` object under key `defi_anabolik_v1`, held in memory as `DB` and flushed by `save()`. Composite string keys namespace the data:

- `cur|<phase>|<day>|<rawName>` — array of `{w, r}` (weight, reps) per set, currently entered.
- `last|<phase>|<rawName>` — snapshot of the last completed session, shown as the "Geçen sefer" (last time) hint. Written only when an exercise is marked done (`toggleDone`).
- `done|<phase>|<day>|<rawName>` — completion flag.
- `__lastPhase` — restores the user's phase on reload (defaults to `f1`).

`resetDay()` clears only `cur|` and `done|` keys for the current phase/day, deliberately preserving `last|` history.

## Conventions

- **UI text is Turkish** — keep new user-facing strings in Turkish to match.
- When adding an exercise to `PROGRAM`, add a matching `CUES` entry under the cleaned (non-`SS-` prefixed) name, or form notes will silently render empty.
