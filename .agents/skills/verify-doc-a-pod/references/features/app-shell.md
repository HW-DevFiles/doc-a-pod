# App shell

The single page's frame: header, the "Use on iPhone" help dialog, intro and footer copy, the phone-width layout, and the installable PWA shell.

## Sub-features

- header: brand link (home), "Your personal research studio" label, **Use on iPhone** button
- help-dialog: modal "Take your research with you" with LAN address, HTTPS/Tailscale and Add to Home Screen guidance, **Got it** closes
- intro-and-footer: "Give your research a voice." hero, Maya/Leo host cards, footer warning that summaries can miss details
- phone-layout: at 390 px the form stacks above the library with no horizontal scroll
- pwa-shell: `manifest.webmanifest` and icons; the service worker (`/sw.js`) registers on secure contexts (localhost or HTTPS) and caches only the shell, never `/api` data or audio

## How to get to it (user POV)

Open the app URL. The header is always visible. Click **Use on iPhone** for the help dialog, then **Got it** or Escape to close it. On a phone the same page renders in one column. On HTTPS (Tailscale Serve) Safari offers Share → Add to Home Screen.

## Driving it with verify.mjs

```bash
node $V click 'role=button[name="Use on iPhone"]'
node $V snapshot --selector '#help-dialog'          # heading, three paragraphs, "Got it"
node $V eval "document.querySelector('#help-dialog').open"   # true
node $V click 'role=button[name="Got it"]'
node $V eval "document.querySelector('#help-dialog').open"   # false

node $V viewport 390 844
node $V eval "({w: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth})"  # overflow false
node $V screenshot /tmp/docapod-phone.png --full
node $V viewport reset

node $V doctor                                       # reports "service worker registered"
node $V stop-server && node $V reload                # shell still loads from the SW cache
node $V eval "({controlled: !!navigator.serviceWorker.controller, banner: document.querySelector('#connection-error').textContent})"
node $V restart
```

## Gotchas

- `localhost` and `127.0.0.1` are secure contexts, so the service worker registers in the driver even though plain LAN HTTP on an iPhone would not get one.
- With the server stopped, the reloaded shell shows both "Could not load settings" in the form and the "Cannot reach the Mac" banner. That is the expected offline state, not a regression.
- Add to Home Screen, standalone display, and the iPhone safe-area insets need real iPhone Safari. Mark them manual; the 390 px viewport is the closest driven path.
- The help dialog text hard-codes port 3000; the driver's instance runs on another port. That is copy, not a bug.
