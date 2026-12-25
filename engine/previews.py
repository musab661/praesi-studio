"""Vorschaubilder für die Vorlagen-Galerie der App (Startbildschirm): die Titelfolie des Beispiel-Decks jedes Designs (engine/designs).

Aufruf (im Projektordner):
  python engine/previews.py              alle
  python engine/previews.py karte buch   nur diese

Baut zuerst die Beispiel-Decks (python engine/build.py --gallery, nach checks/galerie/), öffnet jedes unsichtbar
in Edge/Chrome wie check.py, wartet, bis die Titelfolie fertig aufgebaut ist, und speichert
engine/galerie/previews/NAME.jpg (768 x 432). Neu ausführen, wenn sich ein Design oder galerie.json ändert.
Die App bekommt die Bilder über python engine/build.py --player.
Zum Schluss setzt der Browser aus allen Vorschaubildern das Übersichtsbild für den Skill zusammen
(skill/praesi-studio/references/styles.jpg, danach python skill/sync.py)."""
import base64, json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check import Browser, ROOT, url_of

H = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'checks', 'galerie')
OUT = os.path.join(H, 'galerie', 'previews')
SHEET = os.path.join(ROOT, 'skill', 'praesi-studio', 'references', 'styles.jpg')


def overview(b):
    """Alle Vorschaubilder mit ihrem Namen auf einem Bild (vom Browser gesetzt, kein Zusatzpaket nötig)."""
    order = list(json.load(open(os.path.join(H, 'galerie', 'galerie.json'), encoding='utf-8'))['designs'])
    for f in os.listdir(OUT):  # Bilder von Vorlagen, die es nicht mehr gibt
        if f.endswith('.jpg') and f[:-4] not in order:
            for q in (os.path.join(OUT, f), os.path.join(OUT, 'en', f)):
                if os.path.exists(q): os.remove(q)
    tiles = [n + '.jpg' for n in order if os.path.exists(os.path.join(OUT, n + '.jpg'))]
    page = ('<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;background:#14161c;font:600 20px system-ui,sans-serif;color:#e6e8ee}'
            '.g{display:grid;grid-template-columns:repeat(4,480px);gap:12px;padding:12px}img{width:480px;height:270px;display:block}p{margin:6px 2px 4px}</style>'
            '<div class="g">' + ''.join(f'<div><img decoding="sync" src="{url_of(os.path.join(OUT, f))}"><p>{f[:-4]}</p></div>' for f in tiles) + '</div>')
    os.makedirs(SRC, exist_ok=True)
    p = os.path.join(SRC, 'styles.html')
    open(p, 'w', encoding='utf-8').write(page)
    b.size(1980, 1080); b.go(url_of(p)); b.wait(0.8)
    b.size(1980, int(b.js('document.documentElement.scrollHeight') or 1080))
    for _ in range(60):  # bei vollem Rechner sind nach kurzer Zeit noch nicht alle Bilder da
        if b.js('[...document.images].every(i=>i.complete&&i.naturalWidth)'): break
        b.wait(0.25)
    b.wait(0.4)
    b.shot(SHEET)
    print(f'Übersicht: {os.path.relpath(SHEET, ROOT)} ({len(tiles)} Designs)')


def main():
    subprocess.run([sys.executable, os.path.join(H, 'build.py'), '--gallery', SRC], check=True)
    os.makedirs(os.path.join(OUT, 'en'), exist_ok=True)
    designs = json.load(open(os.path.join(H, 'galerie', 'galerie.json'), encoding='utf-8'))['designs']
    names = sys.argv[1:] or list(designs)
    b = Browser()
    b.size(1280, 720)
    try:
        for n, en in [(n, e) for n in names for e in ('', 'en-')]:  # jede Vorlage auf Deutsch und Englisch (previews/en/)
            page = os.path.join(SRC, en + n + '.html')
            if not os.path.exists(page):
                print(f'{n}: kein Beispiel-Deck (Name wie in engine/designs/)')
                continue
            b.errors.clear()
            b.go(url_of(page) + '#publikum')
            b.settle(4.5, 8)
            for _ in range(designs.get(n, {}).get('klicks', 0)):  # zeigt die Titelfolie nicht, was das Design ausmacht: so viele Klicks weiter
                b.js("document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))"); b.settle(2.5, 6)
            b.js("(()=>{const f=document.getElementById('fs');if(f)f.style.display='none'})()")
            b.wait(0.3)
            shot = b.call('Page.captureScreenshot', {'format': 'jpeg', 'quality': 80,
                                                     'clip': {'x': 0, 'y': 0, 'width': 1280, 'height': 720, 'scale': 0.6}})
            dest = os.path.join(OUT, 'en' if en else '', n + '.jpg')
            open(dest, 'wb').write(base64.b64decode(shot['data']))
            print(f'{en}{n}: {os.path.getsize(dest) // 1024} KB' + (f'  Fehler: {b.errors[0]}' if b.errors else ''))
        overview(b)
    finally:
        b.close()


if __name__ == '__main__':
    main()
