"""TikTok-Film: baut aus einer Präsentation ein Hochkant-Video (1080 x 1920). Oben die Folien (Publikum), unten die Referentenansicht.

Aufruf (im Projektordner):
  python tiktok/film.py tiktok/skripte/NAME.json AUSGABE.mp4            ganzes Video
  python tiktok/film.py tiktok/skripte/NAME.json --bilder 0.1,2,5 ORDNER    nur einzelne Bilder zum Prüfen

Braucht ffmpeg und das Python-Paket Pillow. Die Bilder sind echte Aufnahmen der Engine mit angehaltener Uhr (wie engine/snap.py), nichts ist nachgestellt.

Skript (JSON):
  deck      HTML-Datei der Präsentation
  start     [Folie, Klick], beide ab 0 gezählt: Dieser Zustand steht im ersten Bild
  klicks    Sekunden, in denen weitergeklickt wird
  dauer     Länge in Sekunden
  hook      Text oben am Anfang (Zeilen mit \\n trennen)
  ipad_ab   Sekunde, in der die Referentenansicht von unten hereinfährt
  oben, unten   Beschriftung der beiden Bilder, sobald beide zu sehen sind
  ende      Text der letzten 2,5 Sekunden
"""
import base64, io, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'engine'))
from check import Browser
from snap import CLOCK
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
TV = (1040, 585)     # Folie im Video
PAD = (880, 660)     # iPad im Video (4:3)
BG, INK = (244, 243, 239), (22, 24, 29)
GERMAN = "Object.defineProperty(navigator,'language',{get:()=>'de-DE'});Object.defineProperty(navigator,'languages',{get:()=>['de-DE']});"
# Beide Ansichten laufen hier in getrennten Browsern. In der App sind sie verbunden, also zeigt auch die Anzeige das.
LINKED = "(()=>{const a=document.querySelector('#stAud');if(a){a.textContent='Publikum verbunden';a.className='chip ok'}})()"


def ease(x):
    x = min(1, max(0, x)); return x * x * x * (x * (6 * x - 15) + 10)


def font(size, weight='Bold'):
    return ImageFont.truetype(f'/usr/share/fonts/opentype/inter/InterDisplay-{weight}.otf', size)


def record(sc, mode, times, first):
    """Nimmt eine Ansicht auf. Ergebnis: Bildnummer -> JPEG. Bilder vor `first` werden nur gerechnet, nicht fotografiert."""
    (w, h), out = ((1920, 1080), TV) if mode == 'publikum' else ((1366, 1024), PAD)
    b = Browser(); frames = {}
    try:
        b.call('Page.addScriptToEvaluateOnNewDocument', {'source': GERMAN + CLOCK})
        b.call('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': out[0] / w, 'mobile': False})
        b.go('file://' + os.path.abspath(sc['deck']) + '#' + mode); b.wait(4)
        b.js('__vt.start()')
        for _ in range(60):
            if b.js('[__praesi.state.idx,__praesi.state.step].join()') == ','.join(map(str, sc['start'])): break
            b.js("__vt.key('ArrowRight')"); b.js('__vt.run(1500,100)')
        else: raise SystemExit('Startzustand nicht gefunden: ' + str(sc['start']))
        b.js('__vt.run(5000,100)')
        clicks = sorted(round(t * FPS) for t in sc['klicks']); last = max(times)
        for n in range(last + 1):
            if n in clicks: b.js("__vt.key('ArrowRight')")
            b.js(f'__vt.step({1000 / FPS})')
            if n >= first and n in times:
                if mode == 'referent': b.js(LINKED)
                frames[n] = base64.b64decode(b.call('Page.captureScreenshot', {'format': 'jpeg', 'quality': 94})['data'])
        if b.errors: print(mode, 'Fehler in der Seite:', b.errors[:3])
    finally: b.close()
    return frames


def rounded(size, r):
    m = Image.new('L', (size[0] * 2, size[1] * 2), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] * 2 - 1, size[1] * 2 - 1), r * 2, fill=255); return m.resize(size, Image.LANCZOS)


def device(size, edge, r):
    """Schwarzer Geräterahmen mit runden Ecken."""
    s = (size[0] + 2 * edge, size[1] + 2 * edge); return Image.new('RGB', s, (14, 15, 18)), rounded(s, r)


class Look:
    def __init__(self, sc):
        self.sc = sc; self.tv, self.tvm = device(TV, 10, 16); self.pad, self.padm = device(PAD, 20, 40); self.padin = rounded(PAD, 20)
        self.hook = self.text(sc['hook'], 76); self.up = self.text(sc['oben'], 50); self.down = self.text(sc['unten'], 50); self.end = self.text(sc['ende'], 50)

    def text(self, t, size):
        f = font(size); d = ImageDraw.Draw(Image.new('L', (1, 1))); box = d.multiline_textbbox((0, 0), t, font=f, spacing=14, align='center')
        if box[2] - box[0] > W - 120: raise SystemExit(f'Text zu breit, bitte umbrechen: {t!r}')
        m = Image.new('L', (int(box[2] - box[0]) + 4, int(box[3]) + 12), 0); ImageDraw.Draw(m).multiline_text((2 - box[0], 0), t, font=f, fill=255, spacing=14, align='center'); return m

    def put(self, im, mask, y, a, color=INK, mid=W / 2):
        if a > 0: im.paste(color, (round(mid - mask.width / 2), round(y)), mask if a >= 1 else mask.point(lambda v: int(v * a)))

    def frame(self, n, tv, pad):
        sc, t = self.sc, n / FPS; im = Image.new('RGB', (W, H), BG)
        k = ease((t - sc['ipad_ab']) / .9); e = ease((t - (sc['dauer'] - 2.5)) / .5)
        y = 650 + (270 - 650) * k                                # Fernseher rückt nach oben
        self.put(im, self.hook, y - 60 - self.hook.height, 1 - ease((t - sc['ipad_ab']) / .35))
        self.put(im, self.up, 185, ease((t - sc['ipad_ab'] - .55) / .4) * (1 - ease((t - sc['dauer'] + 2.8) / .3)))
        im.paste(self.tv, ((W - self.tv.width) // 2, round(y) - 10), self.tvm); im.paste(tv, ((W - TV[0]) // 2, round(y)))
        if pad is not None:
            py = 1010 + (H - 1010) * (1 - k); x = 60             # rechts bleibt Platz für die TikTok-Knöpfe
            self.put(im, self.down, py - 95, ease((t - sc['ipad_ab'] - .55) / .4), mid=x + PAD[0] / 2)
            im.paste(self.pad, (x - 20, round(py) - 20), self.padm); im.paste(pad, (x, round(py)), self.padin)
            for c in sc['klicks']:                               # Fingertipp auf „Weiter“
                q = (t - c + .12) / .5
                if 0 < q < 1:
                    r = 26 + 34 * ease(q); m = Image.new('L', (160, 160), 0)
                    ImageDraw.Draw(m).ellipse((80 - r, 80 - r, 80 + r, 80 + r), fill=int(150 * (1 - q)))
                    im.paste((255, 255, 255), (round(x + PAD[0] * .875) - 80, round(py + PAD[1] * .948) - 80), m)
        self.put(im, self.end, 185 - (self.end.height - self.up.height), e)
        return im


def main():
    sc = json.load(open(sys.argv[1], encoding='utf-8')); sc['deck'] = os.path.join(ROOT, sc['deck'])
    total = round(sc['dauer'] * FPS); stills = '--bilder' in sys.argv
    want = {min(total - 1, round(float(t) * FPS)) for t in sys.argv[3].split(',')} if stills else set(range(total))
    with ThreadPoolExecutor(2) as ex:
        a = ex.submit(record, sc, 'publikum', want, 0); p = ex.submit(record, sc, 'referent', want, round(sc['ipad_ab'] * FPS)); a, p = a.result(), p.result()
    look = Look(sc); pic = lambda d, n: Image.open(io.BytesIO(d[n])).convert('RGB') if n in d else None
    draw = lambda n: look.frame(n, pic(a, n), pic(p, n))
    if stills:
        os.makedirs(sys.argv[4], exist_ok=True)
        for n in sorted(want): draw(n).save(os.path.join(sys.argv[4], f'{n / FPS:05.2f}.jpg'), quality=90)
        return
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                           '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', sys.argv[2]], stdin=subprocess.PIPE)
    for n in range(total): ff.stdin.write(draw(n).tobytes())
    ff.stdin.close()
    if ff.wait(): raise SystemExit('ffmpeg ist gescheitert')
    print('Fertig:', sys.argv[2], f'{total / FPS:.1f} s')


if __name__ == '__main__': main()
