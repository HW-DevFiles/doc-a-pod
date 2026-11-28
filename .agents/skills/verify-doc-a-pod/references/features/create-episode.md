# Create episode

The "Create an episode" card: choose a paper, pick a script writer and voices, and submit.

## Sub-features

- paper-picker: dropzone label over a file input (`#paper`) accepting `.pdf,.txt,.md,.markdown`; the label (`#file-label`) shows the chosen file name
- utf8-titles: non-ASCII file names (for example `Étude café.md`) keep their characters in the episode title
- provider-selects: **Script writer** (`#script-provider`) and **Voices** (`#voice-provider`); initial values come from server settings
- provider-note: `#provider-note` explains what the chosen combination does (offline preview disclaimer, test tones, Kokoro download, ElevenLabs charges)
- submit: **Create podcast** shows "Uploading paper…" and is disabled while the upload is in flight; on success the file input resets, the new episode is selected, and its detail gets focus
- client-size-guard: files over 20 MB are rejected in the browser before any request
- server-errors: unsupported extension, missing file, unknown or unconfigured provider, low disk (507), and queue full (429) appear in `#form-error`
- limits-copy: "Up to 20 MB · 100 source pages · Text-based PDFs" and the 10-page cap note

## How to get to it (user POV)

Left column (top on a phone). Click the dashed dropzone, choose a paper, optionally change the two dropdowns, click **Create podcast**. Errors appear in red under the button.

## Driving it with verify.mjs

```bash
node $V snapshot --selector '#upload-form'           # both comboboxes, ElevenLabs option [disabled]
node $V upload '#paper' "$FX/paper.pdf"
node $V text '#file-label'                           # paper.pdf
node $V select '#script-provider' demo
node $V select '#voice-provider' demo
node $V text '#provider-note'                        # offline preview + test tones sentences
node $V click 'role=button[name="Create podcast"]'
node $V wait '.episode-row[aria-pressed=true]' --text paper
node $V eval "({label: document.querySelector('#file-label').textContent, focused: document.activeElement.id})"  # label reset, focused episode-detail
node $V data                                         # <id>/source and metadata.json exist

# errors
node $V upload '#paper' "$FX/notes.docx" && node $V click 'role=button[name="Create podcast"]'
node $V text '#form-error'                           # Choose a PDF, .txt, or Markdown file.
node $V upload '#paper' "$FX/too-big.txt" && node $V click 'role=button[name="Create podcast"]'
node $V text '#form-error'                           # This file exceeds the 20 MB upload limit.  (no request; api count unchanged)
```

Queue full: `restart --script ollama`, then upload and click four times in a row. The fourth shows "The queue is full (3 episodes). Wait for an episode to finish." Then `stop-server` and `restart --script demo` to release the queue (the three jobs become failed episodes).

## Gotchas

- `upload` sets the input directly. The OS file picker and drag-and-drop from Finder are manual. The dropzone only toggles a `dragging` class; a real drop reaches the transparent input stretched over the label, which the driver does not exercise.
- The `accept` attribute does not stop `upload` from choosing `notes.docx`; the server rejects it. That is the real server-side path.
- Clicking **Create podcast** with no file triggers native `required` validation, which has no DOM message to assert. Assert that no request was made (`api` count unchanged).
- The 20 MB check is client-side only for the message; the server's multer limit returns the same text with 413.
- To check UTF-8 titles, copy `paper.md` to a non-ASCII name and upload it; assert the row title, not just the file label (the label is client-side and never shows mojibake).
- Queue full is only reachable while one job is slow; demo providers finish before a second click.
- Low disk (507) needs under 300 MB free on the `DATA_DIR` volume; mark it unreachable on a normal machine.
