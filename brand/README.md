# Doc-a-Pod brand kit

Start with **[promo/contact-sheet.png](promo/contact-sheet.png)** to review all four phone promos together, then [icons/app-store-1024.png](icons/app-store-1024.png) for the icon.

The original folded-paper mark pairs two teal bars (Maya) with two warm orange bars (Leo). It stays geometric and avoids tiny document details. The wordmark uses bold Arial; editorial headlines use Georgia, matching the app's serif/sans contrast. No stock imagery, purchased assets, generated artwork, or paid services were used.

## Palette and provenance

Palette is from `public/style.css` on `fm/docapod-build`, commit `d874764a6cc7cac7d5c7be3dfd6a20d3a127e5d5`: ink `#15363c`, teal `#08736c`, paper `#f4f7f6`, orange `#b76039`, mint `#d6e9df`, peach `#f7dfcc`. Secondary decorative tones derive from this palette.

Figma MCP read of https://www.figma.com/design/R3rXwZsAHoyNXXEg4GmQrD/doc-a-pod on 2026-11-28 returned an empty Page 1 (`0:1`). The pending redesign was therefore not used as a screen source.

## Files

| Path | Purpose |
| --- | --- |
| `logo/mark-light.svg` | Transparent ink mark for light surfaces; 256-unit viewBox. |
| `logo/mark-dark.svg` | Transparent paper mark for dark surfaces. |
| `logo/wordmark-light.svg` | Mark + wordmark on paper, 960 × 256. |
| `logo/wordmark-dark.svg` | Mark + wordmark on ink, 960 × 256. |
| `icons/app-icon.svg` | Editable square master with a solid teal background. |
| `icons/app-store-1024.png` | 1024 × 1024 RGB icon; opaque, square corners. |
| `icons/pwa-192.png`, `icons/pwa-512.png` | Standard opaque PWA icons. |
| `icons/maskable.svg`, `icons/pwa-maskable-512.png` | Extra inset master/export; critical artwork inside the central 80% diameter safe circle. |
| `icons/apple-touch-icon-180.png` | 180 × 180 opaque Apple touch icon. |
| `icons/favicon.svg`, `icons/favicon-32.png`, `icons/favicon-16.png`, `icons/favicon.ico` | Scalable, raster, and PNG-backed ICO favicon variants. |
| `promo/01-upload.{svg,png}` | “A paper in. A podcast out.” |
| `promo/02-hosts.{svg,png}` | “Two hosts. Fresh perspective.” |
| `promo/03-script.{svg,png}` | “Big ideas. A focused script.” |
| `promo/04-download.{svg,png}` | “Keep the audio. Keep exploring.” |
| `promo/social-square.{svg,png}` | 1080 × 1080 social artwork. |
| `promo/link-preview.{svg,png}` | 1200 × 630 link artwork. |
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

These are system fonts, as permitted by the brief. PNGs contain rendered text. SVGs reference system fonts by name and contain no embedded font files; install matching licensed system fonts to reproduce metrics. Logo marks themselves are pure vector paths and do not require fonts. Font licenses do not license the original logo artwork; the project owns the newly authored artwork subject to its repository terms.

## Reproduce and review

From the repository root, install the free renderer in temporary storage:

```sh
npm install --prefix /tmp/docapod-brand-tools sharp@0.35.6
node brand/tools/render.mjs
```

Preserve `promo/screens/` to reproduce the same demo exports. The script does not start the app, modify app code, call image services, or publish anything. It emits logo SVGs, icons, editable promo SVGs with embedded captures, PNG exports, and the contact sheet.

Review performed: all four portrait layouts in the rendered contact sheet; icon at full resolution; square/social and link artwork; exact PNG dimensions and RGB/opacity checks; listing character limits. Icon colors remain legible at 16/32 pixels, though the folded corner becomes a silhouette detail at favicon size. Runtime app checks are outside this asset-only change.
