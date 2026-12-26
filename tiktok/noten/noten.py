"""TikTok-Format „Dein Referat als Note 6, 4, 2, 1“: drei schlechte bis gute Folien, dann bildfüllend die echte Präsentation.

Aufruf (im Projektordner):  python tiktok/noten/noten.py DECK.html AUSGABE.mp4 [--bilder 0.1,3,6 ORDNER]
Die Folien für 6, 4 und 2 stehen in noten.html, Ablauf und Kamera unten in den Listen. Ton: ton.py (alles selbst erzeugt, keine fremde Musik).
"""
import base64, io, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path[:0] = [HERE, os.path.join(ROOT, 'engine')]
from check import Browser
from snap import CLOCK
from PIL import Image, ImageDraw, ImageFont
import ton
W, H, FPS = 1080, 1920, 30
CUTS = [(0, 'n6'), (2.0, 'n4'), (3.5, 'n2')]; REAL, END = 5.0, 13.0
CLICKS = [5.5, 7.5, 8.5, 10.0, 10.5]                       # Klicks in der echten Präsentation
# Kamera: Sekunde, Mitte x, Mitte y, Breite des Ausschnitts (Folie = 1920 x 1080). Zwischen zwei Punkten weich.
CAM = [(5.0, 960, 480, 800), (5.5, 960, 470, 600), (6.3, 960, 470, 740), (7.4, 960, 470, 725), (7.9, 960, 510, 1010), (8.5, 960, 510, 930), (9.1, 960, 535, 1090), (9.9, 960, 535, 1010), (10.4, 900, 540, 1060), (11.2, 880, 560, 800), (13.0, 880, 565, 700)]
BOOM = [5.5, 8.5, 10.5]                                      # hier wackelt das Bild kurz

GERMAN = "Object.defineProperty(navigator,'language',{get:()=>'de-DE'});"


def ease(x):
    x = min(1, max(0, x)); return x * x * x * (x * (6 * x - 15) + 10)


def browser(url, w, h, scale):
    b = Browser(); b.call('Page.addScriptToEvaluateOnNewDocument', {'source': GERMAN + CLOCK})
    b.call('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': scale, 'mobile': False}); b.go(url); b.wait(3); b.js('__vt.start()'); return b


def shot(b):
    return base64.b64decode(b.call('Page.captureScreenshot', {'format': 'jpeg', 'quality': 93})['data'])


def bad(want):
    b = browser('file://' + os.path.join(HERE, 'noten.html'), W, H, 1); out = {}; at = {round(t * FPS): i for t, i in CUTS}
    for n in range(round(REAL * FPS)):
        if n in at: b.js(f"show('{at[n]}')")
        b.js(f'__vt.step({1000 / FPS})')
        if n in want: out[n] = shot(b)
    b.close(); return out


def real(deck, want):
    b = browser('file://' + os.path.abspath(deck) + '#publikum', 1920, 1080, 1.5); b.js('__vt.run(3000,150)'); out = {}; c = {round(t * FPS) for t in CLICKS}
    for n in range(round(REAL * FPS), round(END * FPS)):
        if n in c: b.js("__vt.key('ArrowRight')")
        b.js(f'__vt.step({1000 / FPS})')
        if n in want: out[n] = shot(b)
    if b.errors: print('Fehler in der Seite:', b.errors[:3])
    b.close(); return out


def cam(t):
    for a, b in zip(CAM, CAM[1:]):
        if t <= b[0]: k = ease((t - a[0]) / (b[0] - a[0])); return [p + (q - p) * k for p, q in zip(a[1:], b[1:])]
    return CAM[-1][1:]


def font(size):
    f = ImageFont.truetype(os.path.join(ROOT, 'engine/assets/fonts/Archivo-VF.woff2'), size); ax = f.get_variation_axes()
    f.set_variation_by_axes([900 if a['maximum'] >= 900 else 110 for a in ax]); return f


BIG, MID, TAG = font(250), font(86), font(46)


def word(im, t, f, y, k=1.0, color=(255, 255, 255)):
    """Zeile mittig, k < 1 = fliegt gerade groß herein"""
    if k <= 0: return
    box = f.getbbox(t); m = Image.new('L', (box[2] + 20, box[3] + 20), 0); ImageDraw.Draw(m).text((10 - box[0], 0), t, font=f, fill=255)
    z = 1 + 1.4 * (1 - k)
    if z > 1.001: m = m.resize((round(m.width * z), round(m.height * z)), Image.BILINEAR).point(lambda v: int(v * k))
    im.paste(color, (round((W - m.width) / 2), round(y - (z - 1) * box[3] / 2)), m)


def draw(n, jpg):
    im = Image.open(io.BytesIO(jpg)).convert('RGB'); t = n / FPS
    if t < REAL: return im
    x, y, w = cam(t); s = im.width / 1920
    for b in BOOM:
        if 0 <= t - b < .4: a = 16 * (1 - (t - b) / .4) ** 2; x += a * (1 if n % 2 else -1); y += a * (.6 if n % 4 < 2 else -.6)
    h = w * H / W; bg = im.getpixel((4, 4)); y0, y1 = y - h / 2, y + h / 2; top, bot = max(0, y0), min(1080, y1)
    part = im.resize((W, round((bot - top) * W / w)), Image.LANCZOS, box=((x - w / 2) * s, top * s, (x + w / 2) * s, bot * s))
    out = Image.new('RGB', (W, H), bg); out.paste(part, (0, round((top - y0) * W / w)))
    if t < 11.0:
        word(out, 'Dein Referat als', font(76), 170); word(out, 'Note 1', BIG, 248, ease((t - 5.5) / .2))
        if t < 5.5: word(out, 'Note ?', BIG, 248)
    else:
        word(out, 'Welche Note', MID, 215, ease((t - 11) / .2)); word(out, 'kriegt deins?', MID, 315, ease((t - 11.1) / .2))
    word(out, 'animiert mit Stagelo', TAG, 1590, min(1, max(0, (t - 7.6) / .3)), (170, 180, 192)) if t > 7.6 else None
    return out


def main():
    stills = '--bilder' in sys.argv; total = round(END * FPS)
    want = {round(float(t) * FPS) for t in sys.argv[4].split(',')} if stills else set(range(total))
    with ThreadPoolExecutor(2) as ex: a, b = ex.submit(bad, want), ex.submit(real, sys.argv[1], want); F = {**a.result(), **b.result()}
    if stills:
        os.makedirs(sys.argv[5], exist_ok=True)
        for n in sorted(F): draw(n, F[n]).save(os.path.join(sys.argv[5], f'{n / FPS:05.2f}.jpg'), quality=90)
        return
    wav = sys.argv[2] + '.wav'; ton.schreibe(wav, END)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
                          '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', sys.argv[2]], stdin=subprocess.PIPE)
    for n in range(total): p.stdin.write(draw(n, F[n]).tobytes())
    p.stdin.close()
    if p.wait(): raise SystemExit('ffmpeg ist gescheitert')
    os.remove(wav); print('Fertig:', sys.argv[2])


if __name__ == '__main__': main()
