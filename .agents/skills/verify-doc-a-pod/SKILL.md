---
name: verify-doc-a-pod
description: "Launch an isolated Doc-a-Pod instance and drive its real web UI with Playwright (headless Chromium over CDP) to verify a change: health/freshness doctor, upload papers, wait for episodes, play/seek audio, download, retry, delete, screenshots, ARIA snapshots, console and network logs. Use when asked to verify, smoke-test, QA, or capture proof of Doc-a-Pod behavior."
---

# Verify Doc-a-Pod

Drive a running Doc-a-Pod build the way a listener does: pick a paper in the upload form, watch the episode move through the library, play and seek the audio, download it, retry or delete it. The driver starts its own server (own port, own `DATA_DIR`) and its own headless Chromium, so it never touches the developer's `npm start` instance or library.

`node .agents/skills/verify-doc-a-pod/verify.mjs --help` lists every command and flag. Run all commands from the repo root after `npm ci` (the driver reuses the `@playwright/test` dev dependency from the e2e suite and its Chromium; if doctor says the browser is missing, run `npx playwright install chromium`).

This skill complements `npm run test:e2e` (`e2e/`, Chromium desktop + WebKit iPhone profile). The e2e suite is the automated regression gate; this driver is for interactive, step-by-step proof of a specific change against a live instance.

## Pick a flow

`test -f .git && echo isolated || echo main` tells an isolated worktree (`.git` is a file) from the main checkout (`.git` is a directory).

- **Isolated checkout (worktree):** use `launch`. Ports are derived from the checkout path (app 3200–3799, CDP 9400–9899) and all state lives in `$TMPDIR/verify-doc-a-pod/<hash>/`, so parallel worktrees do not collide. `--attach` is refused here unless you pass `--force`, because another instance is not serving this tree.
- **Main checkout:** still use `launch` for anything that uploads, retries, or deletes. The developer's own server (`npm start`, port 3000, or the demo-mode server on 3100) holds their real library; never mutate it. `--attach http://localhost:3000` is allowed for read-only commands only (`doctor`, `info`, `snapshot`, `screenshot`, `text`, `eval`, `api`).

The driver never reads `.env` and strips `ELEVENLABS_*` from the server's environment, so the paid voice path stays off. It launches with `SCRIPT_PROVIDER=demo VOICE_PROVIDER=demo` unless you pass `--script ollama` and/or `--voice kokoro`.

Run `doctor` first, and again whenever anything looks off. It fails on: the app port owned by another process, a server whose working directory is a different checkout, `STALE BUILD` (a `src/` file changed after the server started; run `restart`), served `public/` files that differ from this checkout (wrong instance), and `STALE PAGE` (a `public/` file changed after the tab loaded; run `reload`). It warns if ElevenLabs is available or the page shows the offline banner.

## Quick start

```bash
V=.agents/skills/verify-doc-a-pod/verify.mjs
node $V launch --fresh                 # empty library, demo script + test tones
node $V doctor
FX=$(dirname "$(node $V fixtures | head -1)")   # paper.pdf, paper.md, too-short.txt, notes.docx, too-big.txt
node $V upload '#paper' "$FX/paper.pdf"
node $V click 'role=button[name="Create podcast"]'
node $V wait '#episode-detail audio' --timeout 30000
node $V screenshot /tmp/docapod-ready.png --full
node $V cleanup                        # stops server + browser, deletes the state dir
```

## Command surface

`--help` is canonical. Categories:

- **Lifecycle & health:** `launch`, `restart`, `stop-server`, `doctor`, `info`, `fixtures`, `cleanup`
- **Inspection:** `snapshot` (ARIA tree), `screenshot`, `text`, `eval`, `api` (GET JSON from the server), `data` (files in this instance's `DATA_DIR`)
- **Navigation:** `goto`, `reload`, `viewport <w> <h>` / `viewport reset`
- **Interaction:** `click` (with `--accept-dialog`, `--dismiss-dialog`, `--download <path>`), `fill`, `select`, `upload`, `press`, `wait`
- **Streaming:** `console`, `network` (listen for `--ms`, optionally `--reload` first)

Selectors are Playwright selectors: CSS, `text=...`, or `role=button[name="..."]`.

## Proof bar

"Look, it opens" is not proof. A proof drives the production user path and shows the observable result a skeptical reviewer would accept.

- Run `doctor` first and keep its output. Evidence against a stale server or page is not evidence.
- Drive through visible controls: the upload form, library rows, detail buttons, the native `<audio>` element. Use `eval`, `api`, and `data` to read state after the user path ran, never to call the API instead of clicking.
- Read the relevant file under `references/features/`. Cover every reachable entry point and the success, error, empty, retry, and persistence paths the change can affect.
- Capture the trigger and the stable end state together: the `click` output plus a `wait` on the end state, then a screenshot or snapshot of that end state.
- Verify side effects, not just pixels: `data` (source, `metadata.json`, `episode.wav` on disk), `api` status/message, downloaded file contents, a `network` log of the POST/DELETE, and a `reload` or `restart` round trip.
- Keep evidence outside the repo. `screenshot` and `--download` refuse paths inside the checkout.
- When a path is unreachable, name it and what blocks it (native iPhone Safari, OS file picker, paid ElevenLabs, timing too short with demo providers) and cover the closest real path.

## Driving conventions

- Prefer IDs and roles the app already exposes: `#paper`, `#script-provider`, `#voice-provider`, `#episode-count`, `#episode-detail`, `#connection-error`, `#form-error`, `.episode-row[aria-pressed=true]`, `.badge.<status>`, `role=button[name="Create podcast"]`.
- The page polls `/api/episodes` every 2.5 s. Wait on end states (`wait '.episode-row[aria-pressed=true] .badge.ready'`), not fixed sleeps.
- `confirm()` dialogs (Delete, ElevenLabs retry) are dismissed automatically unless you pass `--accept-dialog`.
- To capture a request a click makes, start `node $V network --ms 6000 > /tmp/net.log &`, then click, then read the log.
- `viewport` persists across commands until `viewport reset`. Use `viewport 390 844` for the iPhone-width layout.
- The native file picker, real drag-and-drop from Finder, iPhone Safari, Add to Home Screen, and audible playback are manual. `upload` sets the file input directly; that is the closest real path.

## Feature map

The behavior inventory lives in [`references/features/`](references/features/README.md). Each file uses the same four H2s: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify.mjs`, `Gotchas`.
