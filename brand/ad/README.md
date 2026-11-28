# Doc-a-Pod library spot

Watch [docapod-library-vertical.mp4](docapod-library-vertical.mp4) first. The [landscape companion](docapod-library-landscape.mp4) shows the full group. Both are 24-second silent H.264 MP4s at 30 fps, with fast-start metadata. [poster.png](poster.png) is the 1080×1920 vertical poster.

| Deliverable | Dimensions | Exact bytes |
| --- | --- | ---: |
| Vertical master | 1080×1920 | 9,007,032 |
| Landscape master | 1920×1080 | 9,777,827 |

Both MP4s are under the requested 40 MB. Two selected generated stills are in [stills/](stills/); both end cards are included as PNGs.

## Creative

Four fictional adult students study together in a fictional library. Warm window light, candid reactions, shallow focus, quiet camera moves. Green `#2E8B57`, hunter green `#355E3B`, warm white. The screen scenes dramatize the paper upload and Maya + Leo podcast workflow; no university or device brands, real people, testimonials or App Store availability claims. End card uses a clean typographic Doc-a-Pod wordmark and “A paper. A conversation.” The separately evolving brand logo is not overwritten by this ad.

See [storyboard.md](storyboard.md) for the timed edit and caption / optional voice-over script. No paid voice service or third-party music is used. The master is intentionally silent, ready for an independently recorded voice-over.

## Generation provenance and budget

All photographic content is generated through the signed-in Higgsfield MCP. Image model: GPT Image 2.6, medium quality, 2k. Footage model: MAGI-2, five seconds, 1080p, silent. The default Seedance quote was 80 credits per five-second clip and was rejected without generation. MAGI-2 quotes 12.5 credits per clip. Firstmate authorized at most 150 task credits and fewer/shorter sources if needed.

Exact prompts and generation settings are in [prompts.json](prompts.json). Cast reference job: `6c053468-a1e4-4b69-ad98-6449a3629196`. All people were prompted as fictional adults, 22–26, with no real likeness references.

**Task spend: 78.5 credits.** Initial balance: 276; final observed balance: 197.5, Starter. The transaction ledger confirms six MAGI-2 charges of 12.5 and two image charges of 1.75. No paid audio, upscale, or retry generation was purchased. This is a shared account; the eight identified task transactions determine the spend.

The initial six-item video batch hit a two-job concurrency limit: two jobs were accepted, three were rejected for concurrency, and one returned an out-of-credits rejection even though a follow-up balance showed sufficient credits. Only rejected indices were resubmitted, sequentially in pairs after active jobs completed. All six accepted sources completed; no duplicate generation was purchased. The second still is job `55dd1a2c-11ef-4968-9ee4-98b04e298b5d`; its prompt is [still-player-prompt.json](still-player-prompt.json).

## Edit and verification

[edit-list.tsv](edit-list.tsv) maps every shot to its generation ID and source range. Each source contributes 105 frames (3.5 seconds), followed by a 90-frame end card. Cuts are direct; no music, fabricated podcast dialogue, voice service or speech captions are embedded. The optional script is in the storyboard. Suggested social caption: “Your research, in conversation. Upload a paper. Listen with Maya and Leo. Doc-a-Pod.”

Both final files were fully decoded with ffmpeg: 720 frames each, 24.0 seconds, H.264, requested dimensions and 30 fps. See [vertical-metadata.json](vertical-metadata.json) and [landscape-metadata.json](landscape-metadata.json). Reviewed source samples at 0.5, 2 and 4 seconds; reviewed encoded shot samples and frames on both sides of every cut, first/last frames, end cards, portrait framing and poster. Portrait reframing deliberately favors the phone, one listening student and the writing hand; landscape retains the full shared study group. Generated small UI/document text is illustrative, not an accurate capture of shipped software; the Doc-a-Pod name reads on the phone/player and the still clearly identifies Maya + Leo.

[render.py](render.py) is the editable assembly source. It requires Pillow and ffmpeg, and uses ffprobe when available; otherwise it checks decoded frames and ffmpeg stream metadata. Set `FFMPEG` to an executable path if it is outside PATH. Set `AD_FONT` and `AD_FONT_BOLD` to the desired font files; these masters used macOS Arial and Arial Bold. Place the six source downloads at `raw/01.mp4` through `raw/06.mp4`, and the two stills at `raw/cast.png` and `raw/player-still.png`, then run `python3 render.py /path/to/scratch`. Outputs land in `out/`; `--cards-only` regenerates just the poster and end-card PNGs.

## Commercial license note

Checked 2026-11-28 against Higgsfield's [Terms of Use, section 4.4](https://higgsfield.ai/terms-of-use-agreement) and its [official commercial-use explanation](https://higgsfield.ai/creator-hub/help-center/account/who-owns-my-generations-and-can-i-use-them-commercially). Higgsfield states that it does not claim ownership of inputs or outputs and does not restrict commercial use of generated outputs, including advertising; its explanation says these rights apply to all users, with no separate commercial license purchase. This covers the observed Starter account. The producer remains responsible for third-party rights. No real-person likeness or third-party brand assets were supplied. These assets are original generated fictional scenes; no Apple marks, footage, music, product designs or claims of endorsement are included.

## Raw material policy

Raw generations and QA intermediates stay outside Git under local `/tmp/docapod-ad/` and the Higgsfield sandbox `/home/user/docapod-ad/`. All six accepted video generations listed in the edit list are used; their unused heads/tails and original 5.2-second files remain outside Git. Both image generations are used and selected stills are committed. No wholly unused paid generation exists. Rejected submissions had no job ID and produced no raw asset. Scratch locations may be ephemeral; the committed deliverables are the durable handoff.

An automatic approval review rejected reserving a delivery ZIP upload to Higgsfield due to possible exposure of private project material. No archive was uploaded. Delivery instead downloaded the existing generated-media URLs and assembled locally with task-scoped ffmpeg/Pillow dependencies in `/tmp/docapod-ad-venv/`. No new external sharing path or public Higgsfield publication was created.

This is a lifestyle social ad. App Store preview submission eligibility has not been verified; the landscape and vertical exports are creative masters, not a claim of store approval.
