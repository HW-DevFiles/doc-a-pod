# Library

"Your episodes": the list of every episode on this Mac, newest first, with the count, empty state, selection, refresh, and the offline banner.

## Sub-features

- episode-list: `#episode-list` rows (`button.episode-row`) with title (file name without extension), date, voice label ("Test tones", "Local voices", "ElevenLabs"), page count once a script exists, and a status badge
- episode-count: `#episode-count` next to the heading
- empty-state: `#empty-state` "A little reading. A whole new way to listen." with four topic pills; hidden once any episode exists
- selection: clicking a row sets `aria-pressed="true"` and opens its detail; with nothing selected, the newest episode is selected
- refresh: **Refresh** re-fetches; the page also polls every 2.5 s while visible
- offline-banner: `#connection-error` "Cannot reach the Mac. Keep the app running and check your connection." when the API is unreachable, cleared on the next successful poll
- action-errors: retry, delete, and playback errors share `#connection-error`; they stay visible for about 8 s of polling, and clear sooner when you select another row, the selected episode disappears, or audio starts playing
- persistence: episodes live in `DATA_DIR` and survive a server restart

## How to get to it (user POV)

Right column (below the form on a phone). Pick a row to open it. If the Mac app stops, a banner appears above the list and the library comes back when the app restarts.

## Driving it with verify.mjs

```bash
node $V launch --fresh
node $V eval "({count: document.querySelector('#episode-count').textContent, empty: !document.querySelector('#empty-state').hidden})"  # 0, true

# after creating two episodes (see create-episode.md)
node $V snapshot --selector '#episode-list'          # two buttons, newest first, one [pressed]
node $V click '.episode-row >> nth=1'
node $V eval "document.querySelector('.episode-row[aria-pressed=true] strong').textContent"

node $V stop-server
node $V wait '#connection-error' --timeout 8000
node $V text '#connection-error'
node $V restart
node $V wait '#connection-error' --hidden --timeout 8000
node $V eval "[...document.querySelectorAll('.episode-row')].map(r => r.innerText.replace(/\n/g, ' | '))"   # same rows as before
```

## Gotchas

- Rows are rebuilt on every poll that changes the list. Re-query by selector after waiting; do not hold element handles across commands.
- Selection is client-only state. A `reload` resets it to the newest episode.
- The date uses the browser locale (`toLocaleDateString`). Do not assert a fixed format.
- An action error is not the offline banner. Assert it within 8 s of the action, and expect it to be gone after that.
- The banner appends the browser's fetch error ("Failed to fetch" in Chromium). Assert the leading sentence only.
