"""Aktualisiert den Skill aus dem Projekt.

Aufruf (im Projektordner):  python skill/sync.py

1. kopiert Engine, Schriften, Doku und Beispiel-Decks nach skill/praesi-studio/
2. installiert den Skill nach ~/.claude/skills/praesi-studio/ (für Claude Code auf diesem PC)
3. baut zwei ZIP-Dateien:
   - skill/praesi-studio-upload.zip zum Hochladen auf claude.ai (SKILL.md direkt auf oberster Ebene, so verlangt es der Upload)
   - skill/praesi-studio.zip (oberste Ebene: Ordner praesi-studio/, das übliche Skill-Format)

Nach jeder Änderung an docs/DESIGN.md, docs/ENGINE.md oder der Engine einmal ausführen.
SKILL.md, references/schriften.jpg und references/styles.jpg werden nicht überschrieben (die pflegt man direkt in skill/praesi-studio/)."""
import base64, json, os, shutil, sys, zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SK = os.path.join(ROOT, 'skill', 'praesi-studio')
J = os.path.join
ENGINE = ['shell.html', 'common.js', 'kit.js', 'objects.js', 'objects2.js', 'bau.js', 'fx.js', 'fx.css', 'fx2.js', 'fx2.css', 'looks.css', 'formen.js', 'json.js', 'json.css', 'design.js', 'coreP.js', 'build.py', 'check.py', 'pruefen.py', 'wahl.py', 'motion.py', 'snap.py', 'bogen.py', 'lib.py']
FONTS = ['display.ttf', 'body.ttf', 'montserrat.ttf', 'world.js', 'three.js']  # world.js: Ländergrenzen für Erde, Globus und K.world; three.js: 3D (model, earth)
PACK = ('scripts/engine/designs/', 'scripts/engine/styles/', 'scripts/engine/assets/fonts/')  # in den ZIP-Dateien zusammen in paket.json, build.py packt sie aus
MAX_FILES = 200  # Grenze beim Hochladen auf claude.ai
OLD_CORES = ['coreX.js', 'coreY.js', 'coreZ.js']

def copy(src, dst_dir):
    os.makedirs(dst_dir, exist_ok=True); shutil.copy2(src, dst_dir)

def pack(files):
    out = {}
    for rel in files:
        d = open(J(SK, rel), 'rb').read()
        try: e = {'text': d.decode('utf-8')}
        except UnicodeDecodeError: e = {'b64': base64.b64encode(d).decode()}
        out[rel[len('scripts/engine/'):]] = e
    return json.dumps(out, ensure_ascii=False)

def main():
    if not os.path.exists(J(SK, 'SKILL.md')): sys.exit('skill/praesi-studio/SKILL.md fehlt')
    # 1. Kopien neu anlegen (SKILL.md und schriften.jpg bleiben)
    for d in ('scripts', J('references', 'beispiele')): shutil.rmtree(J(SK, d), ignore_errors=True)
    eng = J(SK, 'scripts', 'engine')
    for f in ENGINE: copy(J(ROOT, 'engine', f), eng)
    for f in FONTS: copy(J(ROOT, 'engine', 'assets', f), J(eng, 'assets'))
    shutil.copytree(J(ROOT, 'engine', 'styles'), J(eng, 'styles'), dirs_exist_ok=True)
    shutil.copytree(J(ROOT, 'engine', 'designs'), J(eng, 'designs'), dirs_exist_ok=True)
    fdir = J(ROOT, 'engine', 'assets', 'fonts')
    for f in sorted(os.listdir(fdir)): copy(J(fdir, f), J(eng, 'assets', 'fonts'))
    # Modell-Bibliothek (lib:NAME) und Erd-Texturen. In die ZIP-Dateien kommen nur Katalog und Erde, die .glb-Modelle (35 MB)
    # nicht: Die App setzt sie beim Import einer .json selbst ein, und build.py baut ohne sie (mit Hinweis).
    shutil.copytree(J(ROOT, 'engine', 'library'), J(eng, 'library'), dirs_exist_ok=True)
    os.makedirs(J(eng, 'decks'), exist_ok=True)
    open(J(eng, 'decks', 'LIESMICH.txt'), 'w', encoding='utf-8').write(
        'Hier entstehen neue Präsentationen: NAME.json (Format: references/JSON.md, Medien in NAME/).\n'
        'Fertige Beispiele: references/beispiele/ im Skill-Ordner.\n')
    for f in ('DESIGN.md', 'DESIGNS.md', 'JSON.md', 'KATALOG.md', 'ENGINE.md'): copy(J(ROOT, 'docs', f), J(SK, 'references'))
    bsp = J(SK, 'references', 'beispiele')
    for f in sorted(os.listdir(J(ROOT, 'engine', 'decks'))):
        if f.endswith(('.js', '.css', '.json')) and not f.startswith('zz-') and '-test' not in f:  # zz-… und …-test: Testdecks, keine Beispiele
            copy(J(ROOT, 'engine', 'decks', f), bsp)
            sheet = J(ROOT, 'checks', os.path.splitext(f)[0], 'uebersicht.jpg')  # Übersichtsbild, falls geprüft
            if f.endswith(('.js', '.json')) and os.path.exists(sheet): shutil.copy2(sheet, J(bsp, os.path.splitext(f)[0] + '.jpg'))
    for f in OLD_CORES: copy(J(ROOT, 'engine', f), J(bsp, 'kerne'))
    # 2. installieren
    dst = os.path.expanduser(J('~', '.claude', 'skills', 'praesi-studio'))
    shutil.rmtree(dst, ignore_errors=True); shutil.copytree(SK, dst)
    # 3. ZIP-Dateien (Pfade immer mit /, SKILL.md als erster Eintrag)
    files = sorted(os.path.relpath(J(b, f), SK).replace(os.sep, '/') for b, _, fs in os.walk(SK) for f in fs)
    files = [f for f in files if not (f.startswith('scripts/engine/library/') and f.endswith('.glb'))]
    packed = [f for f in files if f.startswith(PACK)]; files = [f for f in files if not f.startswith(PACK)]; paket = pack(packed)
    if len(files) + 1 > MAX_FILES: sys.exit(f'ZIP hätte {len(files) + 1} Dateien, claude.ai erlaubt höchstens {MAX_FILES}: weitere Ordner in PACK aufnehmen')
    zips = (('praesi-studio-upload.zip', ''), ('praesi-studio.zip', 'praesi-studio/'))
    for name, prefix in zips:
        with zipfile.ZipFile(J(ROOT, 'skill', name), 'w', zipfile.ZIP_DEFLATED) as z:
            for rel in files: z.write(J(SK, rel), prefix + rel)
            z.writestr(prefix + 'scripts/engine/paket.json', paket, zipfile.ZIP_DEFLATED)
    print(f'Skill aktualisiert: {len(files) + len(packed)} Dateien, in der ZIP {len(files) + 1}')
    print(f'  installiert: {dst}')
    for name, prefix in zips:
        print(f'  ZIP: skill/{name} ({os.path.getsize(J(ROOT, "skill", name)) / 1e6:.1f} MB, oberste Ebene: {prefix or "SKILL.md und Ordner direkt"})')

if __name__ == '__main__':
    main()
