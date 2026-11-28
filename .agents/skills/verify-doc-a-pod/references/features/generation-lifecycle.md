# Generation lifecycle

What happens between **Create podcast** and a playable episode: status badges, progress messages, failures, Retry, and recovery after the server stops.

## Sub-features

- statuses: row badge `Queued` → `Creating` → `Ready` or `Needs attention` (classes `.badge.queued|working|ready|failed`)
- progress-messages: detail `.progress-message` (role status) shows "Waiting for the local worker…", "Starting…", "Extracting the paper…", "Writing the conversation with Ollama…", "Preparing audio…", and similar
- script-before-audio: with a slow voice, the script appears in the detail before recording finishes
- extraction-failures: empty, too-short, scanned, invalid, or oversized sources fail with a specific message in red (role status)
- retry: **Retry episode** on failed episodes re-queues them, clearing old script and audio
- restart-recovery: a graceful stop marks in-flight jobs "Generation was interrupted. Retry this episode."; a hard kill leaves them for startup, which marks them "The app restarted during generation. Retry this episode."
- one-at-a-time: one worker runs; others wait as Queued

## How to get to it (user POV)

Create an episode and watch its row and detail. A failed episode shows its reason and a **Retry episode** button. Stopping the Mac app mid-job and starting it again leaves the episode as Needs attention with a retry.

## Driving it with verify.mjs

```bash
# failure + retry
node $V upload '#paper' "$FX/too-short.txt" && node $V click 'role=button[name="Create podcast"]'
node $V wait '.episode-row[aria-pressed=true] .badge.failed' --timeout 20000
node $V text '#episode-detail [role=status]'          # Not enough readable text. Scanned PDFs need OCR first; …
node $V network --ms 5000 > /tmp/docapod-net.log &
node $V click 'role=button[name="Retry episode"]'
sleep 5; grep retry /tmp/docapod-net.log              # -> POST …/retry, <- 202
node $V wait '.episode-row[aria-pressed=true] .badge.failed' --timeout 20000   # fails again, same reason

# in-flight interruption (needs a slow job)
node $V restart --script ollama
node $V upload '#paper' "$FX/paper.md" && node $V click 'role=button[name="Create podcast"]'
node $V wait '.episode-row[aria-pressed=true] .badge.working' --timeout 15000
node $V stop-server
node $V restart --script demo
node $V wait '.episode-row[aria-pressed=true] .badge.failed' --timeout 15000
node $V text '#episode-detail [role=status]'          # Generation was interrupted. Retry this episode.
```

## Gotchas

- Demo jobs finish in about a second, so Queued and Creating are usually skipped by the time `wait` connects. Use `--script ollama` (or `--voice kokoro`) when the change touches intermediate states.
- Waiting for `.badge.failed` right after clicking Retry passes immediately on the old state. Prove the retry with the `network` log (POST `/retry` → 202) or a status change.
- The detail re-renders only when the episode JSON changes, so a stable message does not mean polling stopped. Check `api /api/episodes/<id>` for the truth.
- A failed episode still shows the voice notice (for example the test-tones notice) even though no audio exists. That is current behavior.
- `stop-server` sends SIGTERM, which produces the "interrupted" message. The "app restarted during generation" message needs a hard kill (`kill -9` on the server pid from `info`) during a job.
