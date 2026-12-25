"""Alles auf einmal prüfen: Auswahl (wahl.py), bauen, Bilder und Texte (check.py), Übergänge (motion.py), Sprünge und abgeschnittene Buchstaben (snap.py).

Aufruf (im Projektordner):
  python engine/pruefen.py NAME              alles, Sprünge vorwärts, rückwärts und schnell durcheinander geklickt
  python engine/pruefen.py NAME --schnell    Sprünge nur vorwärts (beim Bauen, spart mehr als die Hälfte der Zeit)
  python engine/pruefen.py NAME 3-5,8        nach einer Änderung: nur Folie 3 bis 5 und 8 auf Sprünge prüfen (check.py läuft immer ganz, motion.py nur ohne Folienangabe)
  python engine/pruefen.py NAME --ohne=snap  einen Teil weglassen (auswahl, check, motion, snap), z. B. wenn ein einzelner Befehl nur wenige Minuten laufen darf

Zeigt nur, was zu tun ist: FEHLER beheben, WARNUNG ansehen. Alles zusammen steht in checks/NAME/pruefung.txt.
Welche Fehler das findet: hartes Springen und Aufblitzen, abgeschnittene Buchstaben, Überlappungen im Übergang, CSS-Bewegungen und Verläufe,
die nur auf dem iPad schiefgehen. Was es nicht kann: beurteilen, ob es gut aussieht (checks/NAME/uebersicht.jpg ansehen), und das echte iPad ersetzen."""
import os, re, subprocess, sys, time

E = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(E)


def main():
    opt = {a.split('=')[0]: a.split('=')[-1] for a in sys.argv[1:] if a.startswith('--')}; args = [a for a in sys.argv[1:] if not a.startswith('--')]
    rng = [a for a in args if re.fullmatch(r'\d+(-\d+)?(,\d+(-\d+)?)*', a)]; names = [a for a in args if a not in rng]
    if len(names) != 1: sys.exit(__doc__)
    name, skip = names[0], opt.get('--ohne', '').split(',')
    jobs = [('auswahl', ['wahl.py', name]), ('bauen', ['build.py', name]), ('check', ['check.py', name])]
    if not rng: jobs.append(('motion', ['motion.py', name]))
    jobs.append(('snap', ['snap.py', name] + rng + (['--vor'] if '--schnell' in opt else [])))
    out, bad, warn = [], 0, 0
    for key, cmd in jobs:
        if key in skip: out.append(f'{key}: ausgelassen'); print(out[-1], flush=True); continue
        t0 = time.time(); r = subprocess.run([sys.executable, os.path.join(E, cmd[0])] + cmd[1:], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
        lines = [l.strip() for l in r.stdout.splitlines()]; f = [l for l in lines if l.startswith('FEHLER')]; w = [l for l in lines if l.startswith('WARNUNG') or key == 'auswahl' and l.startswith('HINWEIS')]
        if r.returncode and not f: f = ['FEHLER ' + (r.stderr.strip() or r.stdout.strip() or 'abgebrochen')[-600:]]  # Bau oder Skript abgebrochen
        bad += len(f); warn += len(w); talk = next((m[1] for l in lines for m in [re.search(r'(Sprechtext für etwa \d+ min)', l)] if m), '')
        text = f'{key}: {len(f)} Fehler, {len(w)} zum Ansehen' + (f', {talk}' if talk else '') + f' ({time.time() - t0:.0f} s)' + ''.join(f'\n  {l}' for l in f + w)
        out.append(text); print(text, flush=True)
        if key == 'bauen' and f: break  # ohne gebautes Deck gibt es nichts zu prüfen
    end = f'{name}: ' + ('fertig, keine Fehler' if not bad else f'{bad} Fehler beheben, dann noch einmal') + (f', {warn} Meldungen ansehen' if warn else '') + f'. Bilder: checks/{name}/uebersicht.jpg'
    d = os.path.join(ROOT, 'checks', name); os.makedirs(d, exist_ok=True); open(os.path.join(d, 'pruefung.txt'), 'w', encoding='utf-8').write('\n'.join(out + [end]) + '\n')
    print(end); sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
