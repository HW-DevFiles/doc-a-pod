# Episode player

The selected episode's detail card (`#episode-detail`): what was made, the audio, downloads, the readable script, and deletion.

## Sub-features

- meta-line: "Offline excerpt preview" or "Written with Ollama" · words · "N of 10 pages" · minutes once audio exists
- notices: script warning (offline preview, long-paper summaries) and the test-tones notice
- audio-player: native `<audio controls>` streaming `/api/episodes/<id>/audio` with range requests; no autoplay
- listen-from-here: each script line has **Listen from here**, which seeks to that line's start and plays
- download-audio: **Download audio** link saves `doc-a-pod.wav`
- save-script: **Save script** saves `doc-a-pod-script.txt` (title, word/page line, `Host: text` turns)
- transcript: "The conversation" with topic headings (The question / method / findings / limits) and Maya/Leo turns with avatars
- delete: **Delete** (ready or failed only) asks "Delete this episode, script, and uploaded paper from this Mac?" and removes the episode folder

## How to get to it (user POV)

Select an episode in the library. The detail card opens under the list. Tap play or a **Listen from here** link, download the audio or script, or delete the episode.

## Driving it with verify.mjs

```bash
node $V launch --fresh
node $V upload '#paper' "$FX/paper.pdf" && node $V click 'role=button[name="Create podcast"]'
node $V wait '#episode-detail audio' --timeout 30000
node $V text '#episode-detail .meta'                 # Offline excerpt preview · N words · 1 of 10 pages · 1 min
node $V eval "({lines: document.querySelectorAll('.script-line').length, topics: [...document.querySelectorAll('.script-topic')].map(h => h.textContent)})"  # 8 lines, 4 topics

node $V click "#episode-detail .script-line >> nth=4 >> role=button[name='Listen from here']"
node $V eval "(() => { const a = document.querySelector('#episode-detail audio'); return {t: a.currentTime, paused: a.paused}; })()"  # t >= timeline[4].start (1.8 s for demo), paused false

node $V click 'role=link[name="Download audio"]' --download /tmp/docapod.wav        # suggested name doc-a-pod.wav
node $V click 'role=button[name="Save script"]' --download /tmp/docapod-script.txt   # title, counts, Leo:/Maya: lines
node $V data                                          # episode.wav size equals the downloaded file

node $V click 'role=button[name="Delete"]' --dismiss-dialog   # cancel: count unchanged
node $V click 'role=button[name="Delete"]' --accept-dialog
node $V eval "document.querySelector('#episode-count').textContent"   # one fewer
node $V data                                          # the episode folder is gone
```

## Gotchas

- Demo audio is under 4 seconds, so a seeked clip can end before the next command. Assert `currentTime >= start` and `played.length > 0` rather than `paused === false` if timing is flaky.
- Headless Chromium is started with `--mute-audio`. Playback state is provable; audible sound is not. Real iPhone Safari playback is manual.
- `Listen from here` buttons exist only when the episode has audio. A failed episode with a script shows the transcript without them.
- Delete has no undo and no button while the episode is Queued or Creating. Without `--accept-dialog` the confirm is dismissed and nothing happens.
- Save script builds a blob in the page, so there is no network request to log; prove it with the downloaded file.
