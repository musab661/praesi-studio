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
2. Prüfen nach dem Abschnitt „Gezielt prüfen“ unten.
3. Viele Decks auf einmal prüfen oder lange Ausgaben durchsuchen: an einen Subagent geben, der nur „Fehler/Warnungen pro Deck“ zurückmeldet.
4. Wenn sich `docs/DESIGN.md`, `docs/ENGINE.md`, `docs/JSON.md`, `docs/KATALOG.md` oder Engine-Dateien geändert haben: `python skill/sync.py`.
5. Fixes immer allgemein in der Engine, nicht in einem einzelnen Deck.
6. Ehrlich sagen: Was nicht auf dem echten iPad lief, ist ungetestet.

## Gezielt prüfen
Musab will schnelle Runden, ohne dass Fehler in `main` landen (24.12.2026). Darum zwei Stufen: wenig beim Bauen, alles Betroffene einmal vor dem Merge.

**Beim Bauen** (pro geänderter Vorlage, erst wenn sie fertig aussieht):
- `python engine/bogen.py NAME 2-5` zum Ansehen (Sekunden). Mit 3D-Modell `--fertig` dazu, sonst dauert es Minuten.
- `python engine/check.py NAME` (~1 Min.).
- Nur wenn sich Bewegung geändert hat: `python engine/snap.py NAME --vor` (nur vorwärts, geht schneller).
- Nach einem Fix nur das Deck und die Prüfung wiederholen, die den Fehler gezeigt hat.

**Vor dem Merge** (genau einmal, wenn am Code nichts mehr geändert wird, im Hintergrund):
- `python engine/pruefen.py NAME` macht für ein Deck alles in einem Lauf (Auswahl, bauen, `check`, `motion`, `snap`). Ein neues Design immer mit einem Diagramm, einem Anteil und mindestens acht Quellen testen: Genau das fehlte im Beispiel von `modell`, darum fielen fehlende Balken erst im echten Deck auf.
- `check.py` und das volle `snap.py` (vor, zurück, schnell) für jede neue oder geänderte Vorlage.
- Gemeinsamer Code geändert (`common.js`, `coreP.js`, `fx*.js`, `objects*.js`, `design.js`, `json.js`, `formen.js`): zusätzlich 3 ältere Decks, die genau diesen Code benutzen.
- Bewegung geändert: `python engine/motion.py NAME` und 2 bis 3 Übergänge in der Safari-Engine (WebKitGTK), weil Chromium die iPad-Fehler nicht zeigt.
- Neuer oder geänderter Effekt: Folie in `engine/testdeck_bewegung.py`, dann `python engine/snap.py zz-qa-bewegung`.
- Findet sich etwas: beheben, nur das Betroffene neu prüfen. Musab erst dann sagen, dass er mergen kann.

Was unverändert und schon geprüft ist, nicht noch einmal prüfen.

## Neue Vorlagen (Galerie)
- Höchstens 3 bis 4 Vorlagen pro Runde, dann zeigen.
- **Beispiel-Decks nur mit Platzhaltern, keine Recherche:** „Titel der Präsentation“, „Untertitel“, „Dein Name“, Lorem ipsum für Text, runde Beispielzahlen für Diagramme. Etwa 5 bis 6 Folien, die zeigen, was die Vorlage kann. Kein ausgearbeiteter Sprechtext, pro Klick ein kurzer Platzhaltersatz.
- `sources`: ein erkennbarer Platzhalter (Titel „Beispielquelle“, `https://example.com`), sonst meldet `check.py` das fehlende Quellenverzeichnis. Nie erfundene Fakten oder Quellen, die echt wirken.
- **Zweisprachig:** Jeder neue Text in einem Beispiel und jedes neue Design braucht die englische Fassung in `engine/galerie/en.json`, sonst bricht `build.py --gallery`/`--player` ab. Neue Texte der Referentenansicht: `U('…')` und die Zeile in `UI_EN` (`common.js`).
- **Flüssig auf dem iPad:** höchstens ein großer Zeichendurchgang und eine Kopie pro Bild. Mehrere Vollbilder pro Bild (je Deckkraft, je Schatten) ruckeln dort, auch wenn es am Rechner gut aussieht.
- Das gilt nur für Vorlagen-Beispiele. Echte Präsentationen brauchen weiter echte Quellen (Skill `praesi-studio`).
