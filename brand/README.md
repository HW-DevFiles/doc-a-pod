# Doc-a-Pod brand kit

Start with **[promo/review/before-after.png](promo/review/before-after.png)** for the requested revision comparison and actual-size 180, 60, and 29 px previews. Then review [icons/app-store-1024.png](icons/app-store-1024.png) at its native 1024 px size and [promo/contact-sheet.png](promo/contact-sheet.png) for the four updated phone promos.

The original seated-listener illustration uses a black silhouette, over-ear headphones with a visible cable, open resting hands, and crossed legs. A white-to-blue backlight separates the figure from a pure black field. Smooth, broad shapes keep the pose readable at small sizes; the headphone band gives the head a distinct listening cue. No paper or research motif was added because it reduced clarity at icon size. The wordmark uses bold Arial; editorial headlines use Georgia.

## Palette and provenance

The owner's revised direction supersedes the first teal/paper identity: pure black `#000000`, white-blue `#f3f6ff`, halo blue `#739aff`, cool accent `#4167bc`, and headphone highlight `#b9ccff`. Promos use the same cool palette. Captured app screens retain v1's existing colors because no app code or screenshot contents were changed.

Reference reviewed: the owner's local `Inspo/App-Icon/reference-1.jpg`, through steering message 001. Its `notes.txt` was empty when read. The image guided the calm listening concept only: every silhouette curve, headset shape, cable, and halo in this kit was authored from scratch in `tools/render.mjs`. The reference was not traced, sampled, embedded, or redistributed. No stock or paid media tools were used.

Original screen palette is from `public/style.css` on `fm/docapod-build`, commit `d874764a6cc7cac7d5c7be3dfd6a20d3a127e5d5`. Figma MCP read of https://www.figma.com/design/R3rXwZsAHoyNXXEg4GmQrD/doc-a-pod on 2026-11-28 returned an empty Page 1 (`0:1`), so the pending redesign was not used as a screen source.

## Files

| Path | Purpose |
| --- | --- |
| `logo/mark-light.svg` | Black-backed listener mark for light surfaces; 256-unit viewBox. |
| `logo/mark-dark.svg` | Black-backed listener mark for dark surfaces; halo maintains separation. |
| `logo/wordmark-light.svg` | Mark + wordmark on cool white, 960 × 256. |
| `logo/wordmark-dark.svg` | Mark + wordmark on pure black, 960 × 256. |
| `icons/app-icon.svg` | Editable square master with a pure black background and vector halo. |
| `icons/app-store-1024.png` | 1024 × 1024 RGB icon; opaque, square corners. |
| `icons/pwa-192.png`, `icons/pwa-512.png` | Standard opaque PWA icons. |
| `icons/maskable.svg`, `icons/pwa-maskable-512.png` | Extra inset master/export; critical artwork inside the central 80% diameter safe circle. |
| `icons/preview-60.png`, `icons/preview-29.png` | Exact-size inspection exports requested in the revision. |
| `icons/apple-touch-icon-180.png` | 180 × 180 opaque Apple touch icon. |
| `icons/favicon.svg`, `icons/favicon-32.png`, `icons/favicon-16.png`, `icons/favicon.ico` | Scalable, raster, and PNG-backed ICO favicon variants. |
| `promo/01-upload.{svg,png}` | “A paper in. A podcast out.” |
| `promo/02-hosts.{svg,png}` | “Two hosts. Fresh perspective.” |
| `promo/03-script.{svg,png}` | “Big ideas. A focused script.” |
| `promo/04-download.{svg,png}` | “Keep the audio. Keep exploring.” |
| `promo/social-square.{svg,png}` | 1080 × 1080 social artwork. |
| `promo/link-preview.{svg,png}` | 1200 × 630 link artwork. |
| `promo/review/before-after.png` | Before/after comparison, actual-size 180/60/29 px icons, and both promo sets. |
| `promo/review/before-icon.png`, `promo/review/before-promos.png` | First-round exports preserved for comparison only; do not ship as the revised identity. |
| `promo/contact-sheet.png` | Small review sheet for all four phone promos. |
| `promo/screens/*.png` | Original unretouched 430 × 932 browser captures of the v1 app. |
| `promo-copy.md` | Proposed listing text, limits, and publication notes. |
| `tools/render.mjs` | Local export generator; uses free Sharp 0.35.6 (Apache-2.0). |

All four portrait exports are **1290 × 2796**, the exact dimensions requested in the brief. These are App Store-style review assets; final App Store slot selection and submission are a later release task. Do not infer device approval or App Store acceptance from these files.

## Screen capture record

The unchanged build branch was extracted with `git archive` into a temporary directory. It ran with `SCRIPT_PROVIDER=demo VOICE_PROVIDER=demo PORT=3200 npm start`. Chrome DevTools AXI captured the mobile viewport at 430 × 932, device scale 1. Promos crop the captures inside a simple rounded panel; no device hardware is simulated. Embedded screens are raster; all surrounding artwork and typography are editable SVG.

The upload, library, dialogue, and audio screens are actual v1 UI. The episode uses an original fictional classroom example, not a published study. “sample” is the app's filename-derived episode title. Demo warnings remain visible; test tones are not presented as spoken audio. The old in-app icon remains visible in captures because this task does not wire the new brand into app code. Final production screenshots should be recaptured after integration and with speech providers enabled. Server availability is stated on each phone promo.

## Fonts and rights

- **Arial / Arial Bold:** system font supplied with macOS; proprietary Monotype/Microsoft font under Apple's supplied font license. Used locally for text rendering, not redistributed as font software.
- **Georgia:** system font supplied with macOS; proprietary Microsoft/Monotype font under Apple's supplied font license. Used locally for text rendering, not redistributed as font software.
- Captured app UI uses its system font fallback and Georgia; no remote fonts were downloaded.

These are system fonts, as permitted by the brief. PNGs contain rendered text. SVGs reference system fonts by name and contain no embedded font files; install matching licensed system fonts to reproduce metrics. Logo marks are vector paths with SVG gradients and blur filters; they contain no raster image and do not require fonts. Font licenses do not license the original logo artwork; the project owns the newly authored artwork subject to its repository terms.

## Reproduce and review

From the repository root, install the free renderer in temporary storage:

```sh
npm install --prefix /tmp/docapod-brand-tools sharp@0.35.6
node brand/tools/render.mjs
```

Preserve `promo/screens/` to reproduce the same demo exports. The script does not start the app, modify app code, call image services, or publish anything. It emits logo SVGs, icons, editable promo SVGs with embedded captures, PNG exports, the contact sheet, and the before/after comparison. The comparison reads preserved first-round exports from `promo/review/`.

Review performed: all four updated portrait layouts; icon at native 1024 px; actual-size 180, 60, and 29 px previews; square/social and link artwork; exact PNG dimensions and icon RGB/opacity checks; unchanged listing character limits. The seated pose and headphone band remain identifiable at 29 px; the cable and leg contours become secondary details. At 16 px, the favicon reads primarily as the glowing seated silhouette. Runtime app checks are outside this asset-only change.
