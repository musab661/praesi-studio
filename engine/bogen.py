"""Kontaktbogen: kleine Bilder jeder Folie und jedes Klicks auf einem Blatt, zum schnellen Ansehen (braucht nur wenige Sekunden pro Folie, die Uhr der Seite wird vorgespult).

Aufruf (im Projektordner):
  python engine/bogen.py NAME                    alle Folien, je Klick das fertige Bild
  python engine/bogen.py NAME 2-5                nur Folie 2 bis 5
  python engine/bogen.py NAME 2 200,600,1200     Zwischenbilder: 200, 600 und 1200 ms nach jedem Klick
  python engine/bogen.py NAME 2-5 --breite=640 --spalten=3
  python engine/bogen.py NAME --fertig           springt direkt zu jedem fertigen Bild, mit 3 Browsern zugleich. Für Decks mit 3D-Modell, bei denen der normale Weg Minuten dauert
Ergebnis: checks/NAME/bogen.jpg (anderer Dateiname mit --datei=teil2, so laufen mehrere zugleich). Über jedem Bild steht Folie.Klick und die Zeit. Braucht Pillow (pip install pillow)."""
import base64, io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check import OUT
from snap import Film


def fertig(name, first, last, width):
    """Nur die fertigen Zustände, ohne die Wege dazwischen: [(Beschriftung, Bild)], Fehler"""
    from PIL import Image
    from concurrent.futures import ThreadPoolExecutor
    f = Film(name, 'publikum'); steps = f.steps; err = [str(e) for e in f.b.errors[:3]]; f.b.close()
    if not steps: sys.exit(f'{name}: lädt nicht {err}')
    todo = [(i, k) for i in range(first - 1, min(last or len(steps), len(steps))) for k in range(steps[i] + 1)]

    def work(part):
        f = Film(name, 'publikum'); b = f.b; got = []
        for i, k in part:
            b.js(f"__praesiRecv({{type:'state',idx:{i},step:{k},from:'bogen',deck:__praesi.core.id}});0")
            # grobe Schritte reichen: Zu sehen ist nur das Ende der Bewegung
            b.js('__vt.run(5200,80)')
            im = Image.open(io.BytesIO(base64.b64decode(b.call('Page.captureScreenshot', {'format': 'jpeg', 'quality': 88})['data']))).convert('RGB')
            im.thumbnail((width, width)); got.append(((i, k), im))
        e = list(map(str, b.errors)); b.close(); return got, e
    with ThreadPoolExecutor(3) as ex: parts = list(ex.map(work, [p for p in (todo[j::3] for j in range(3)) if p]))
    return [(f'{i + 1}.{k}', im) for (i, k), im in sorted(sum((g for g, _ in parts), []), key=lambda q: q[0])], sorted({e for _, E in parts for e in E})


def bogen(name, first=1, last=None, times=(4000,), width=480, cols=4, file='bogen', direkt=False):
    from PIL import Image
    if direkt: return blatt(name, *fertig(name, first, last, width), width, cols, file)
    f = Film(name, 'publikum'); b = f.b; pics = []
    if not f.steps: err = b.errors[:3]; b.close(); sys.exit(f'{name}: lädt nicht {err}')

    def shot(label):
        im = Image.open(io.BytesIO(base64.b64decode(b.call('Page.captureScreenshot', {'format': 'jpeg', 'quality': 88})['data']))).convert('RGB')
        im.thumbnail((width, width)); pics.append((label, im))
    if first > 1: f.goto(first - 2, f.steps[first - 2])
    for i in range(first - 1, min(last or len(f.steps), len(f.steps))):
        for k in range(f.steps[i] + 1):
            if i == 0 and k == 0: f.goto(0, 0); shot('1.0'); continue
            b.js("__vt.key('ArrowRight')"); t0 = 0
            for t in times: b.js(f'__vt.run({t - t0},40)'); t0 = t; shot(f'{i + 1}.{k}  {t} ms')
            if t0 < 4000: b.js(f'__vt.run({4000 - t0},50)')
    errors = sorted(set(map(str, b.errors))); b.close(); blatt(name, pics, errors, width, cols, file)


def blatt(name, pics, errors, width, cols, file):
    from PIL import Image, ImageDraw
    h = pics[0][1].height + 16; sheet = Image.new('RGB', (cols * (width + 4), -(-len(pics) // cols) * h), (120, 120, 120)); d = ImageDraw.Draw(sheet)
    for n, (label, im) in enumerate(pics):
        x, y = n % cols * (width + 4), n // cols * h; d.text((x + 3, y + 2), label, fill=(255, 255, 255)); sheet.paste(im, (x, y + 15))
    out = os.path.join(OUT, name, file + '.jpg'); os.makedirs(os.path.dirname(out), exist_ok=True); sheet.save(out, quality=82)
    print(f'{len(pics)} Bilder: {os.path.relpath(out)}' + (f'\n  Fehler im Browser: {errors[:5]}' if errors else ''))


if __name__ == '__main__':
    pos = [a for a in sys.argv[1:] if not a.startswith('--')]; opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
    if not pos: sys.exit(__doc__)
    r = (pos[1] if len(pos) > 1 else '1-').split('-'); a = int(r[0] or 1); z = int(r[-1]) if r[-1] else None
    bogen(pos[0], a, z, [int(t) for t in pos[2].split(',')] if len(pos) > 2 else (4000,), int(opt.get('breite', 480)), int(opt.get('spalten', 4)), opt.get('datei', 'bogen'), '--fertig' in sys.argv)
