---
name: engine-arbeit
description: Änderungen an der Präsentations-Engine (engine/*.js, shell.html, build.py, check.py, Vorlagen, Effekte, Leitobjekte). Nicht für das Erstellen einer Präsentation (dafür praesi-studio).
---

# Engine ändern

## Was du liest (nur das Nötige)
- `docs/ENGINE.md` ist groß (~5.600 Wörter). Erst die Überschriften ansehen (`grep -n "^#" docs/ENGINE.md`), dann nur die Abschnitte lesen, die die Änderung betreffen.
- Code-Aufbau, Synchronisation, Ansicht wählen, Startposition: Abschnitte „Aufbau“, „Synchronisation“, „Ansicht wählen“, „Startposition“.
- Neue Effekte, Leitobjekte, Looks, Styles: der passende Unterabschnitt von „Neue Präsentation“ und dazu `docs/KATALOG.md` (nur der betroffene Teil).
- Alles, was sich bewegt: Abschnitt „Bewegung“ in `docs/ENGINE.md` (nur `flow`, `glide`, `fade`, `tint`, keine CSS-Übergänge, keine Web Animations).
- JSON-Vorlagen (`engine/json.js`): `docs/JSON.md`.
- Designs (`engine/design.js`, `engine/designs/`): `docs/DESIGNS.md`. Testdeck: `python engine/testdeck_designs.py NAME`.
- Referentenansicht (`shell.html`, `common.js` ab „Referent:“) und Vorlagen-Galerie der App (`engine/galerie/`, `previews.py`): Abschnitte „Referentenansicht“ und „Vorlagen-Galerie“ in `docs/ENGINE.md`. Die Vorgabe für Vorschaubilder und PDF der App dort beachten (`#cur` allein in `#pres>.left`).
- `docs/DESIGN.md` nur, wenn sich etwas am Aussehen oder an den Animationen ändert.

## Nach jeder Änderung
1. `python engine/build.py` (baut alle Decks in `decks/`). Style oder `engine/galerie/galerie.json` geändert: zusätzlich `python engine/previews.py STYLE`.
2. Nur die betroffenen Decks prüfen: `python engine/check.py NAME` (nicht alle, ein Deck dauert schon ~1 Min.). Bei Bewegungen zusätzlich `python engine/motion.py NAME` und `python engine/snap.py NAME`, zum schnellen Ansehen `python engine/bogen.py NAME 2-5` (ein Blatt mit kleinen Bildern) und `python engine/snap.py NAME` (harte Sprünge, abgeschnittene Buchstaben). Neuer oder geänderter Effekt: Folie in `engine/testdeck_bewegung.py`, dann `python engine/snap.py zz-qa-bewegung`.
3. Viele Decks auf einmal prüfen oder lange Ausgaben durchsuchen: an einen Subagent geben, der nur „Fehler/Warnungen pro Deck“ zurückmeldet.
4. Wenn sich `docs/DESIGN.md`, `docs/ENGINE.md`, `docs/JSON.md`, `docs/KATALOG.md` oder Engine-Dateien geändert haben: `python skill/sync.py`.
5. Fixes immer allgemein in der Engine, nicht in einem einzelnen Deck.
6. Ehrlich sagen: Was nicht auf dem echten iPad lief, ist ungetestet.
