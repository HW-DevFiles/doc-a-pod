# Doc-a-Pod feature map

Behavior-level inventory of Doc-a-Pod, the single-page web app that turns a research paper into a Maya-and-Leo audio conversation. Agents use this map to decide what to drive and what evidence counts. Humans use it as the regression checklist.

The app is one page (`public/index.html` + `public/app.js`) over a small JSON API. Everything below is reachable from that page; there are no routes, accounts, or settings screens.

## Baseline preconditions

- An isolated instance from `node .agents/skills/verify-doc-a-pod/verify.mjs launch` (add `--fresh` for an empty library). Never drive the developer's `npm start` library.
- Fresh build: run `doctor` and clear every `FAIL` (`STALE BUILD`, `STALE PAGE`, wrong instance, port owner) before driving.
- Demo providers (`--script demo --voice demo`) unless the feature file says otherwise. They need no models, finish in about a second, and are deterministic.
- Desktop viewport (1280 wide) unless the step says `viewport 390 844`.
- Sample papers from `fixtures`: `paper.pdf` and `paper.md` (valid), `too-short.txt` (fails extraction), `notes.docx` (unsupported type), `too-big.txt` (21 MB, client-side limit).
- Prefer IDs, ARIA roles, and `.badge.<status>`; the page re-renders the list every 2.5 s, so wait on end states, not sleeps.
- `eval`, `api`, and `data` read state after the user path ran. They are not a substitute for clicking.

## Proof and skip reporting

For a fix or feature, the relevant feature file defines the coverage set. When a change spans upload, generation, and playback, also read `multi-surface-journeys.md`.

- Exercise every reachable entry point and the success, error, empty, retry, and persistence paths the change can affect.
- Record the action and the final observable state (command output + `wait` + screenshot or snapshot).
- Check side effects: `data` for files on disk, `api` for status and message, downloaded file bytes, a `network` log for POST/DELETE, and a `reload` or `restart` round trip.
- Demo providers count as the production boundary for script and voice: the worker, store, API, and UI all run for real. They do not count as proof of Ollama prompt quality or Kokoro speech; say so if the change touches those.
- When a path is unreachable, name it and its blocker (iPhone hardware, OS file picker, paid ElevenLabs, a race too fast with demo providers) and cover the closest real path.

## Full sweep

Walk this map top to bottom for a broad regression, starting from `launch --fresh`, then finish with `multi-surface-journeys.md`. Keep new entries behavior-level, grounded in selectors or visible state, and short enough to run without reading source.

## Page & install

- [app-shell](app-shell.md): Header, iPhone help dialog, intro and footer copy, responsive phone layout, PWA manifest and service-worker shell.

## Making an episode

- [create-episode](create-episode.md): Upload form: paper picker, script and voice selectors, provider note, client and server upload errors, queue limit.
- [providers](providers.md): Script writer (Ollama, offline excerpt preview) and voices (Kokoro, ElevenLabs gate, test tones): defaults, gating, real-model runs.
- [generation-lifecycle](generation-lifecycle.md): Queued, Creating, Ready, Needs attention; progress messages, extraction failures, Retry, restart recovery.

## Listening

- [library](library.md): Episode list, count, empty state, selection, Refresh, auto-polling, offline banner.
- [episode-player](episode-player.md): Episode detail: notices, audio player, Listen from here, Download audio, Save script, transcript, Delete.

## Multi-surface journeys

- [multi-surface-journeys](multi-surface-journeys.md): Paper-to-download round trip, restart persistence, phone-width run, queue pressure, and the manual gaps.

## Entry contract

Every feature file uses the same four H2s:

1. `Sub-features`
2. `How to get to it (user POV)`
3. `Driving it with verify.mjs`
4. `Gotchas`

In the commands below, `V=.agents/skills/verify-doc-a-pod/verify.mjs` and `FX=$(dirname "$(node $V fixtures | head -1)")`.
