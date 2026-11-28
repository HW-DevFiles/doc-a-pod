#!/usr/bin/env python3
"""Rebuild the silent ad with ffmpeg + Pillow. Run inside Higgsfield sandbox.

Usage: python3 render.py /path/to/scratch
Expected: raw/01.mp4 through raw/06.mp4, raw/cast.png.
Outputs: out/*.mp4, out/poster.png, out/end-card-*.png.
"""
from pathlib import Path
import json
import subprocess
import sys
import os
import re
import shutil
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(sys.argv[1])
OUT = ROOT / 'out'
OUT.mkdir(parents=True, exist_ok=True)
FONT = os.environ.get('AD_FONT', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')
BOLD = os.environ.get('AD_FONT_BOLD', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')
GREEN = '#2E8B57'
HUNTER = '#355E3B'
WHITE = '#F7F7EE'

def run(*args):
    if args[0] == 'ffmpeg':
        args = (FFMPEG, *args[1:])
    subprocess.run(args, check=True)

def text_center(d, xy, text, size, fill=WHITE, bold=False):
    font = ImageFont.truetype(BOLD if bold else FONT, size)
    d.text(xy, text, font=font, fill=fill, anchor='mm')

def lockup(im, y, scale=1):
    d = ImageDraw.Draw(im)
    cx = im.width // 2
    # Plain typographic brand lockup, not a replacement for the app icon.
    d.rounded_rectangle((cx-70*scale,y-115*scale,cx+70*scale,y-109*scale),radius=3*scale,fill=GREEN)
    text_center(d, (cx,y), 'Doc-a-Pod', int(84*scale), bold=True)
    text_center(d, (cx,y+95*scale), 'A paper. A conversation.', int(34*scale))

for name, size in [('landscape',(1920,1080)), ('vertical',(1080,1920))]:
    im=Image.new('RGB',size,HUNTER)
    lockup(im,size[1]*.48,1 if name=='landscape' else .95)
    im.save(OUT/f'end-card-{name}.png')

poster_source=ROOT/'raw/player-still.png'
if not poster_source.exists():
    poster_source=ROOT/'raw/cast.png'
cast=Image.open(poster_source).convert('RGB')
poster=ImageOps.fit(cast,(1080,1920),centering=(.50,.40)).convert('RGBA')
shade=Image.new('RGBA',poster.size,(0,0,0,0))
sd=ImageDraw.Draw(shade)
for y in range(1100,1920):
    alpha=int(240*((y-1100)/820))
    sd.line((0,y,1080,y), fill=(25,52,35,alpha))
poster=Image.alpha_composite(poster,shade)
d=ImageDraw.Draw(poster)
text_center(d,(540,1610),'Doc-a-Pod',82,bold=True)
text_center(d,(540,1715),'A paper. A conversation.',37)
poster.convert('RGB').save(OUT/'poster.png')
if '--cards-only' in sys.argv:
    raise SystemExit(0)

# All six editorial selections are 3.5 seconds, followed by a 3s card.
# Crop the shared study space to an intimate two-person portrait composition.
for name, (w,h) in [('landscape',(1920,1080)), ('vertical',(1080,1920))]:
    parts=[]
    for i in range(1,7):
        dest=OUT/f'{name}-{i:02d}.mp4'
        focal=[.5,.5,.5,.70,.10,.5][i-1] if name=='vertical' else .5
        vf=f'scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}:(iw-ow)*{focal}:(ih-oh)/2,setsar=1,setpts=PTS-STARTPTS,fps=30'
        run('ffmpeg','-hide_banner','-loglevel','error','-y','-ss','0.5','-i',str(ROOT/f'raw/{i:02d}.mp4'),'-frames:v','105','-vf',vf,'-an','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-threads','2',str(dest))
        parts.append(dest)
    card=OUT/f'{name}-07.mp4'
    run('ffmpeg','-hide_banner','-loglevel','error','-y','-loop','1','-i',str(OUT/f'end-card-{name}.png'),'-frames:v','90','-vf','fps=30,setsar=1','-an','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-threads','2',str(card))
    parts.append(card)
    manifest=OUT/f'{name}-concat.txt'
    manifest.write_text(''.join(f"file '{p}'\n" for p in parts))
    final=OUT/f'docapod-library-{name}.mp4'
    run('ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(manifest),'-c','copy','-movflags','+faststart',str(final))
    if shutil.which('ffprobe'):
        probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(final)]))
    else:
        decoded=subprocess.run([FFMPEG,'-hide_banner','-nostats','-i',str(final),'-progress','pipe:1','-f','null','-'],capture_output=True,text=True,check=True)
        frames=max(int(n) for n in re.findall(r'^frame=(\d+)$',decoded.stdout,re.M))
        assert frames==720, f'Expected 720 decoded frames, got {frames}'
        assert re.search(rf'Video: h264.*?{w}x{h}',decoded.stderr)
        assert 'Duration: 00:00:24.00' in decoded.stderr
        probe={'format':{'duration':'24.0','size':str(final.stat().st_size)},'streams':[{'codec_name':'h264','width':w,'height':h,'decoded_frames':frames,'r_frame_rate':'30/1'}]}
    (OUT/f'{name}-probe.json').write_text(json.dumps(probe,indent=2))
    assert final.stat().st_size < 40_000_000, 'Export exceeds 40 MB'
    assert abs(float(probe['format']['duration'])-24)<.1, 'Unexpected duration'
    stream=probe['streams'][0]
    assert (stream['width'],stream['height'])==(w,h)
    assert stream['codec_name']=='h264'
    print(name, final.stat().st_size, probe['format']['duration'], flush=True)
