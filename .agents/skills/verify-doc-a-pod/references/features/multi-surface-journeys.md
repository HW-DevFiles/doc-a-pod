# Multi-surface journeys

Journeys that cross the form, the library, the player, and the server lifecycle. Per-surface selectors live in the linked files; read those first. Baseline preconditions in [the feature-map README](README.md) apply.

## Paper to download

The core promise: a paper becomes a downloadable conversation.

- `launch --fresh`, upload `paper.pdf`, create (see `create-episode.md`), wait for `.badge.ready`.
- Play from the third Maya line, download the WAV and the script (see `episode-player.md`).
- Proof: the row says Ready, `data` shows `source`, `metadata.json`, `episode.wav`, the downloaded WAV size matches `episode.wav`, and the script file's turns match the on-page transcript.

## Restart persistence

- With one ready and one failed episode, `restart`. Both rows return with the same badges and messages; the ready one still plays.
- With a job in progress (`--script ollama`), `stop-server` then `restart --script demo`. The job becomes Needs attention with a retry (see `generation-lifecycle.md`). Retry it after restarting with the right provider.

## Phone-width run

- `viewport 390 844`, then repeat "Paper to download". The form stacks above the library, the detail card fits, and `document.documentElement.scrollWidth > innerWidth` stays false at every step.
- This is not iPhone Safari. Native file picker, audio session, Add to Home Screen, and Tailscale HTTPS stay manual.

## Queue pressure and isolation

- With `--script ollama`, create three episodes, then try a fourth: the form shows the queue-full error and no fourth row appears. Only one row is Creating at a time; the others are Queued.
- Select a queued row while another is Creating. Each detail shows its own progress message; switching back and forth does not reset playback of a ready episode (its detail re-renders only when its data changes).

## Manual gaps

Mark these precisely in any report instead of claiming coverage:

- OS file picker and Finder drag-and-drop onto the dropzone (driver uses `upload`).
- iPhone Safari on LAN HTTP and on Tailscale HTTPS, Add to Home Screen, standalone mode.
- Audible playback (headless is muted).
- ElevenLabs enabled path, charges note, and retry confirmation (paid; driver disables it).
- Low-disk rejection (needs under 300 MB free).
