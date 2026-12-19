"""Rebuild the plugin and two animation previews from the supplied media."""
from pathlib import Path
import base64, json, io, zipfile
import av
import numpy as np
from PIL import Image

base = Path(__file__).resolve().parent
src = base / 'sources'
pkg = base
previews = base / 'previews'
dist = base / 'dist'
previews.mkdir(exist_ok=True)
dist.mkdir(exist_ok=True)

def embed(kind, data):
    return 'data:' + kind + ';base64,' + base64.b64encode(data).decode('ascii')

def outline(im):
    # Keep all fine strands. Trace a tight outer envelope in two-pixel bands.
    mask = np.array(im.getchannel('A')) >= 8
    left, right = [], []
    for y in range(0, 256, 2):
        xs = np.where(mask[y:y+2].any(axis=0))[0]
        if len(xs):
            for yy in (y, y+2):
                left.append((max(0, int(xs[0])-1), yy))
                right.append((min(256, int(xs[-1])+2), yy))
    assert left and right
    return 'polygon(' + ','.join(f'{x/2.56:.3f}% {y/2.56:.3f}%' for x,y in left + right[::-1]) + ')'

def extract(code, box, count, name):
    frames = []
    with av.open(str(src / f'T_FAM_STANDBY_A_TYPEC_{code}.mp4')) as vid:
        assert vid.streams.video[0].average_rate == 24
        for frame in vid.decode(video=0):
            rgb = np.array(frame.to_image().crop(box), dtype=np.float32)
            red, green, blue = rgb.transpose(2,0,1)
            key = np.clip((green - np.maximum(red, blue) - 15) / 167, 0, 1)
            alpha = 1 - key * key * (3 - 2*key)
            green[:] = np.minimum(green, np.maximum(red, blue))
            rgba = np.dstack((rgb, alpha * 255)).astype('uint8')
            crop = Image.fromarray(rgba)
            crop.thumbnail((236,236), Image.Resampling.LANCZOS)
            im = Image.new('RGBA',(256,256))
            im.alpha_composite(crop,((256-crop.width)//2,(256-crop.height)//2))
            frames.append(im)
    assert len(frames) == count
    sheet = Image.new('RGBA',(256*count,256))
    for i, im in enumerate(frames): sheet.paste(im,(i*256,0))
    stream = io.BytesIO()
    sheet.save(stream, format='PNG', optimize=True)
    if code == '01': frames[0].save(pkg/'icon.png', optimize=True)
    if count > 1:
        cuts = [round(i*1000/24) for i in range(count+1)]
        frames[0].save(previews/name, save_all=True, append_images=frames[1:], lossless=True,
                       duration=[b-a for a,b in zip(cuts, cuts[1:])], loop=0)
    print(code, count, 'frames', frames[0].getbbox())
    return embed('image/png', stream.getvalue()), [outline(f) for f in frames]

probe, idle = extract('01', (801,681,1814,1440), 6, 'probe.webp')
squash, reaction = extract('07', (593,238,1826,1339), 24, 'squash.webp')
with av.open(str(src/'bgm050-1.mp3')) as audio:
    stream = io.BytesIO()
    with av.open(stream, 'w', format='webm') as out:
        track = out.add_stream('libopus',rate=48000)
        track.layout = 'stereo'
        track.bit_rate = 96000
        for frame in audio.decode(audio=0):
            for packet in track.encode(frame): out.mux(packet)
        for packet in track.encode(None): out.mux(packet)
    bgm = embed('audio/webm', stream.getvalue())
media = json.dumps([probe,squash,bgm,idle+reaction],separators=(',',':'))
template = (base/'client.source.js').read_text(encoding='utf-8')
assert template.count('__LOCAL_MEDIA__') == 1
(pkg/'client.js').write_text(template.replace('__LOCAL_MEDIA__',media),encoding='utf-8')
manifest = json.loads((pkg/'package.json').read_text(encoding='utf-8'))
with zipfile.ZipFile(dist/f"{manifest['name']}-{manifest['version']}.zip",'w',zipfile.ZIP_DEFLATED) as z:
    for pattern in ['package.json',*manifest['files']]:
        matches = list(pkg.glob(pattern))
        assert matches, pattern
        for f in matches: z.write(f, f.relative_to(base))
print('Built', pkg, 'and', dist/f"{manifest['name']}-{manifest['version']}.zip")
