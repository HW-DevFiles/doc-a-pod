# Doc-a-Pod brand kit

Start with **[promo/review/before-after.png](promo/review/before-after.png)** for the requested revision comparison and actual-size 180, 60, and 29 px previews. Then review [icons/app-store-1024.png](icons/app-store-1024.png) at its native 1024 px size and [promo/contact-sheet.png](promo/contact-sheet.png) for the four updated phone promos.

The seated-listener identity was remade through four Higgsfield concepts, then redrawn with explicit SVG geometry. Option 03 supplied the clearest pose and headphone hierarchy; the final removes facial features, hair, finger details, and fabric shading so the silhouette survives at 29 px. A green circular backlight separates the deep green figure from the hunter green field. The wordmark uses bold Arial; editorial headlines use Georgia.

## Palette and provenance

The owner's green direction supersedes the blue identity: hunter green `#355E3B` base, deep green `#173b26` silhouette/type, fresh green `#8fe34f` halo, pale green `#c3f493` headset, and warm green-white `#f3f8ed` surfaces. Promos use the same palette. Unretouched app captures retain v1's colors; review-only before assets retain the prior blue identity.

Higgsfield MCP account check on 2026-11-28: **Starter plan, 280 credits before / 276 after; 4 credits used for 4 generations**, no purchases or refills. Model: `gpt_image_2_6`, medium quality, square PNG. All four completed; no further generation was needed. Source concepts and job IDs are recorded in [promo/review/options/README.md](promo/review/options/README.md). Options 01, 02, and 04 were rejected because chest symbols and extra detail compete with the headset. Option 03 was selected and simplified into the editable source in `tools/render.mjs`. Generated PNGs are preserved unchanged as exploration evidence, not used as the final shipping icon.

Commercial use was checked before using outputs against [Higgsfield Terms of Use §4.4](https://higgsfield.ai/terms-of-use-agreement) (updated October 23, 2026) and its [commercial-use guidance](https://higgsfield.ai/creator-hub/help-center/account/who-owns-my-generations-and-can-i-use-them-commercially). They permit commercial use of outputs for all plans, including this Starter account; no additional commercial license is required. The terms do not guarantee output exclusivity. This kit discloses AI-assisted concept development; final vector geometry was authored for this project. No third-party artwork or likeness was uploaded to Higgsfield, and no community publication was performed.

The earlier owner's local `Inspo/App-Icon/reference-1.jpg` guided the calm listening concept in the previous revision. It was not traced, sampled, embedded, uploaded, or redistributed. No stock images were used. This revision uses the expressly authorized owner's Higgsfield credits, superseding the original free-tools-only direction for these four concepts.

Original screen palette is from `public/style.css` on `fm/docapod-build`, commit `d874764a6cc7cac7d5c7be3dfd6a20d3a127e5d5`. Figma MCP read of https://www.figma.com/design/R3rXwZsAHoyNXXEg4GmQrD/doc-a-pod on 2026-11-28 returned an empty Page 1 (`0:1`), so the pending redesign was not used as a screen source.

## Files

| Path | Purpose |
| --- | --- |
| `logo/mark-light.svg` | Hunter-green-backed listener mark for light surfaces; 256-unit viewBox. |
| `logo/mark-dark.svg` | Hunter-green-backed listener mark for dark surfaces; green halo maintains separation. |
| `logo/wordmark-light.svg` | Mark + wordmark on green-white, 960 × 256. |
| `logo/wordmark-dark.svg` | Mark + wordmark on deep green, 960 × 256. |
| `icons/app-icon.svg` | Editable square master with a hunter green background and vector halo. |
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
| `promo/review/before-icon.png`, `promo/review/before-promos.png` | Previous blue revision exports preserved for comparison only; do not ship as the revised identity. |
| `promo/review/options/01.png`–`04.png`, `options/README.md` | Unmodified Higgsfield explorations, selected/rejected rationale, prompt, job IDs and credit record. |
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

These are system fonts, as permitted by the brief. PNGs contain rendered text. SVGs reference system fonts by name and contain no embedded font files; install matching licensed system fonts to reproduce metrics. Logo marks are vector paths with SVG gradients; they contain no raster image and do not require fonts. Font licenses do not license the original logo artwork; the newly authored vector artwork is delivered under the repository terms; Higgsfield concepts have the commercial-use terms described above.

## Reproduce and review

From the repository root, install the free renderer in temporary storage:

```sh
npm install --prefix /tmp/docapod-brand-tools sharp@0.35.6
node brand/tools/render.mjs
```

Preserve `promo/screens/` to reproduce the same demo exports. The script does not start the app, modify app code, call image services, or publish anything. It emits logo SVGs, icons, editable promo SVGs with embedded captures, PNG exports, the contact sheet, and the before/after comparison. The comparison reads preserved previous-revision exports and the four Higgsfield concept PNGs from `promo/review/`.

Review performed: all four updated portrait layouts; icon at native 1024 px; actual-size 180, 60, and 29 px previews; square/social and link artwork; exact PNG dimensions and icon RGB/opacity checks; unchanged listing character limits. The seated pose and headphone band remain identifiable at 29 px; leg contours become secondary details. At 16 px, the favicon reads primarily as the glowing seated silhouette. The maskable master places critical figure geometry within the central 80% diameter circle; the decorative glow may crop. Runtime app checks are outside this asset-only change.
