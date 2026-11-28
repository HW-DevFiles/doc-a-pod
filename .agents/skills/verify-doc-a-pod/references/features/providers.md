# Providers

Which engine writes the script and which voices read it. Defaults come from the server environment; the upload form can override per episode.

## Sub-features

- script-ollama: "Ollama · local AI" writes the conversation with the local model (`OLLAMA_MODEL`, default `qwen3.5:9b`); detail meta says "Written with Ollama"
- script-demo: "Offline excerpt preview" quotes source sentences per topic; detail shows the warning "Offline preview: selected source excerpts, not an AI research summary."
- voice-kokoro: "Kokoro · free, local voices"; first use downloads the ONNX model into `.cache/`
- voice-elevenlabs: disabled option "ElevenLabs · setup required" unless a key and two distinct voice IDs are configured; then "ElevenLabs · cloud voices" plus a charges note and a retry confirmation
- voice-demo: "Test tones · no speech"; detail shows "This is a test recording with alternating tones, not spoken audio."
- settings-defaults: the page selects the server's `SCRIPT_PROVIDER` / `VOICE_PROVIDER` on load (falls back to Kokoro if ElevenLabs is the default but unavailable)

## How to get to it (user POV)

The two dropdowns in the Create an episode card. The provider note under them changes as you pick. The episode detail meta line and notices show what was used.

## Driving it with verify.mjs

```bash
node $V restart --script ollama --voice demo
node $V eval "[document.querySelector('#script-provider').value, document.querySelector('#voice-provider').value]"  # ["ollama","demo"]
node $V eval "document.querySelector('#voice-provider option[value=elevenlabs]').disabled"                           # true
node $V api /api/settings                                                                                              # elevenlabsAvailable false

# real local model run (several minutes; uses the Mac's Ollama, no download)
node $V upload '#paper' "$FX/paper.md" && node $V click 'role=button[name="Create podcast"]'
node $V wait '.episode-row[aria-pressed=true] .badge:is(.ready,.failed)' --timeout 540000
node $V text '#episode-detail .meta'                 # Written with Ollama · N words · N of 10 pages · …
node $V restart --script demo
```

Kokoro: `restart --voice kokoro`, then create an episode. Expect "Loading Kokoro (first use downloads the voice model)…" and a few minutes of work; the meta line gains real minutes and there is no test-tones notice.

## Gotchas

- Check `ollama list` before an Ollama run. A missing model fails the episode with "Ollama could not generate a script…", which is a valid error-path proof.
- The driver passes through `OLLAMA_URL` / `OLLAMA_MODEL` from your shell but never reads `.env`.
- ElevenLabs is paid. The driver strips `ELEVENLABS_*`, so the enabled state, the charges note, and the retry confirmation are unreachable here. Cover the disabled option and its label; mark the rest manual with the paid-service reason.
- Kokoro needs `onnxruntime-node`'s native binary. If `npm ci` blocked install scripts, a Kokoro failure may be an environment issue; check `server.log` in the state dir before calling it a regression.
- Per-episode providers stick to the episode. Retrying after `restart --script demo` still uses the provider the episode was created with.
