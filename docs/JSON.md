# JSON-Decks: Präsentation als Daten (Format `stagelo-deck/1`)

Neue Präsentationen entstehen als **eine JSON-Datei** `engine/decks/NAME.json`. Die KI schreibt nur Inhalt: Vorlage pro Folie, Text, Sprechtext, Quellen und was das Leitobjekt tut. Positionen, Schriftgrößen, Klick-Zahl und der Platz des Leitobjekts rechnet die Engine (`engine/json.js`). Das ist viel weniger zu schreiben als ein Deck als Code, und später kann die App solche Dateien selbst erzeugen.

**In der App:** Eine `.json`-Datei lässt sich direkt importieren (Import-Knopf, „Teilen → Praesi“ oder in den Praesi-Ordner der Dateien-App legen). Die App macht daraus selbst die Präsentation, genau wie `build.py`.

`python engine/build.py NAME` prüft die Datei (verständliche Fehlermeldung, wenn etwas fehlt) und baut daraus `decks/NAME.html` wie bisher. Prüfen mit `python engine/check.py NAME`. Ein vollständiges Beispiel mit allen Vorlagen: `engine/decks/vorlagen.json`.

Decks als Code (`NAME.js`, `ENGINE.md`) funktionieren weiter. Sie sind nur noch für Sonderfälle da, die JSON nicht kann (eigene Punkte-, Faden- oder Flächen-Ebenen, eigene Objekte mit `draw`).

## Aufbau

```json
{
  "format": "stagelo-deck/1",
  "title": "Die Reformation",
  "lang": "de",
  "style": "manuscript",
  "duration": 10,
  "sourceLevel": "mixed",
  "concept": "Ein Buch öffnet sich und blättert Kapitel für Kapitel weiter.",
  "object": {"obj": "book", "state": {"cover": "#6E2F2A", "open": 0}},
  "colors": {"accent": "#9E2F23"},
  "speakers": ["Musab", "Lena"],
  "sources": [{"title": "…", "site": "…", "date": "2026-11-04", "url": "https://…", "accessed": "2026-12-16", "short": "bpb"}],
  "questions": [{"q": "Frage?", "a": "Antwort."}],
  "slides": [ … ]
}
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `title` | ja | Titel (Browser, App-Liste) |
| `slides` | ja | Folien, siehe unten. Die Quellen-Folie hängt die Engine selbst an. |
| `sources` | ja | Quellenverzeichnis, Einträge wie in `ENGINE.md` („Quellenverzeichnis“): Web `{title, site, author, date, url, accessed, short}`, Buch `{type: "book", author, year, title, publisher}`, Studie `{type: "paper", …}`, mitgegeben `given: true` |
| `lang` | | `de` (Standard), `en`, `fr`, `es` … |
| `style` | | einer der 26 Styles (`KATALOG.md`, Abschnitt 3). Ohne Style: Grundfarben. |
| `colors` | | Farben überschreiben: `bg`, `ink`, `mute`, `soft`, `accent`, `accent2` (`"#hex"`) |
| `object` | | Leitobjekt: `{"obj": NAME, "state": {…Startwerte}, "ease": {…}}`. Namen und Felder: `ENGINE.md` („Ebenen → object“, „Mehr Leitobjekte“). Echtes Video als Leitobjekt: `clip` (Abschnitt „Video-Leitobjekt“), echtes 3D-Modell: `model` (Abschnitt „3D-Leitobjekt“). |
| `duration`, `speakers`, `questions`, `sourceLevel` | | wie in `ENGINE.md` |
| `concept` | | das Konzept in zwei Sätzen (nur zum Nachlesen, wird nicht angezeigt) |
| `media` | | Bilder: `{"FOTO": "foto.jpg"}`, Datei in `engine/decks/NAME/`. In Folien dann `"img": "FOTO"`. Auch `"img": "data:image/jpeg;base64,…"` geht. `build.py` bettet die Bilder ein. **In die App direkt importierte JSON-Dateien** brauchen Bilder als `data:`-Adresse in `media` (die App sieht keine Dateien daneben). |
| `imageLook` | | ein Bild-Look für alle Bilder (`img-duotone`, `img-mono img-grain` …, `ENGINE.md` „Looks“). Standard `img-round`. |
| `field` | | ruhige Hintergrund-Teilchen (Sterne, Staub): `{"n": 120, "color": "#ffffff", "alpha": 0.4}` |
| `stageClass` | | Hintergrund-Klassen `bg-*` |
| `css` | | eigenes CSS (Notausgang, sparsam) |
| `sourcesNotes` | | Sprechtext der Quellen-Folie |

## Video-Leitobjekt (`clip`)

Statt eines gezeichneten Objekts läuft ein **echtes Video** (Stock-Clip, Rendering) als Leitobjekt durchs Deck. Es läuft stumm in Schleife, und seine Form verwandelt sich per Klick.

```json
"media": {"BLASE": "blase.mp4"},
"object": {"obj": "clip", "state": {"src": "BLASE", "w": 820, "h": 820, "round": 1, "zoom": 1.7, "py": 1, "shade": 0.55, "glow": 0.35, "glowc": "#8FB8F2", "t0": 0, "t1": 8}}
```

| Feld | Bedeutung |
|---|---|
| `src` | Schlüssel aus `media` (Datei `.mp4`/`.webm` in `engine/decks/NAME/`, wird eingebettet) |
| `w`, `h` | Größe der Form |
| `round` | 0 = Rechteck mit runden Ecken … 1 = Kreis/Oval (gleitet) |
| `blob` | 0 … 1: flüssiger, wabernder Rand |
| `zoom`, `px`, `py` | Ausschnitt: `zoom` ≥ 1, `px`/`py` von −1 bis 1 (z. B. schwarzen Rand im Video wegschieben) |
| `t0`, `t1` | Abschnitt in Sekunden, der in Schleife läuft (`t1: 0` = ganzes Video). Neuer Abschnitt = Überblendung |
| `rate` | Tempo (0.25 … 3) |
| `tint`, `tintA` | in eine Farbe einfärben (0 … 1), damit der Clip zum Style passt |
| `shade` | Vignette innen (0 … 1), `glow` + `glowc` = weicher Schein außen |

Tipps: Clip vorher auf 1280 × 720, H.264, ohne Ton, 10–25 s kürzen (`ffmpeg … -an -crf 27 -movflags +faststart`), dann ist er 3–5 MB groß. Mehrere Szenen in einen Clip schneiden und per `t0`/`t1` wechseln. Lizenz der Quelle prüfen und den Clip ins Quellenverzeichnis (`type: "video"`) schreiben.

## 3D-Leitobjekt (`model`)

Ein **echtes 3D-Modell** (glTF/GLB) als Leitobjekt, live gerendert mit three.js (echtes Licht, Material, Spiegelungen). Gratis-Modelle ohne Bedingungen (CC0): Poly Haven (polyhaven.com/models), Kenney, Quaternius. Die Engine bindet three.js (0,8 MB) nur ein, wenn ein Deck `model` benutzt.

```json
"media": {"BUESTE": "buste.glb"},
"object": {"obj": "model", "state": {"src": "BUESTE", "w": 760, "h": 900, "rotY": -25, "spin": 5, "shadow": 0.5}}
```

| Feld | Bedeutung |
|---|---|
| `src` | Schlüssel aus `media` (`.glb`-Datei in `engine/decks/NAME/`, wird eingebettet) |
| `w`, `h` | Größe des Bildausschnitts |
| `rotY`, `rotX` | Drehung in Grad (gleitet), `spin` = Dauerdrehung in Grad pro Sekunde (0 = steht still) |
| `zoom`, `fx`, `fy` | näher heran (≥ 1) und auf welchen Teil die Kamera schaut (−0.5 … 0.5, `fy: 0.3` = oberer Teil, z. B. Gesicht) |
| `light` | Richtung des Hauptlichts in Grad |
| `tint`, `tintA` | einfärben (0 … 1) |
| `wire`, `wirec` | 0 → 1: Modell wird zum Drahtgitter (Röntgen-Blick), Farbe des Gitters |
| `shadow` | weicher Schatten darunter, `fade` = weicher Rand, wenn angeschnitten (Standard 0.12) |

Modell vorbereiten: glTF mit Texturen in 1k laden und zu einer `.glb` packen (`npx @gltf-transform/cli copy modell.gltf modell.glb`). Ziel: unter 2 MB. Das Modell ins Quellenverzeichnis schreiben (Titel, Autor, Poly Haven, Lizenz CC0).

## Folien

Jede Folie hat `layout` (Vorlage), Inhalt und `notes`. Dazu immer möglich:
- `notes`: `{"short": "• Stichpunkt", "long": "Ausformuliert."}` oder eine Liste davon, **ein Eintrag pro Klick-Zustand** (Klick 0, 1, 2 …).
- `obj`: Zustand des Leitobjekts auf dieser Folie, z. B. `{"open": 1, "page": 2}`. Eine Liste = ein Zustand pro Klick. Nicht genannte Felder bleiben wie auf der Folie davor.
- `place`: Platz des Leitobjekts, sonst wählt die Vorlage: `right`, `left`, `center`, `corner` (klein oben rechts), `low` (klein unten rechts), `off` (unsichtbar). Feiner: `{"at": "right", "x": 1400, "y": 500, "w": 600, "h": 700}`.
- `tag` (Etikett oben links), `src` (Quellenzeile unten, z. B. `"Quelle: bpb, 2025"`), `questions`, `speaker`, `steps` (mehr Klicks erzwingen), `camera`, `html` (zusätzliches HTML, Notausgang).

Klicks zählt die Engine selbst (Liste mit 4 Punkten = 3 Klicks, Zahl mit 3 Werten = 2 Klicks, `obj` mit 2 Zuständen = 1 Klick). Die Zahl der `notes`-Einträge muss dazu passen, `check.py` warnt sonst.

### Vorlagen

| `layout` | Felder | Leitobjekt | wann (Layout in `KATALOG.md`) |
|---|---|---|---|
| `title` | `title`, `sub` | rechts | Einstieg, Kapitelanfang (L1) |
| `number` | `value`, `label` | rechts | eine Schlüsselzahl (L2). `value` mit `fx: "roll"` und `v` = Werte pro Klick |
| `text` | `title`, `text` und/oder `points` (Liste), `build` | rechts | Standard-Erklärfolie (L3, L14). `build`: `reveal` (Punkt für Punkt, Standard), `focus` (Fokus wandert, Punkte + 1 Zustände), `check` (abhaken, Punkte + 1 Zustände), `none` |
| `big` | `text` | groß in der Mitte | ein Satz, Wow-Moment (L4) |
| `quote` | `quote`, `author` | Ecke | Zitat (L9) |
| `question` | `question`, `answer` | Ecke | Frage, Klick zeigt die Antwort (L10) |
| `compare` | `title`, `left` / `right` = `{head, text, points}`, `build` | Ecke | zwei Seiten, Klick 1 Fokus links, Klick 2 rechts (L7). `build: "none"` = ohne Fokus |
| `cards` | `title`, `cards` = `[{head, text}]` (2–4), `build` | Ecke | Kategorien, Beispiele (L8). Eine Karte pro Klick, `build: "all"` = alle sofort |
| `chart` | `title`, `bars` = `[{label, value, hl, color}]`, `suf`, `dec`, `max` | Ecke | Balken (L11). `value` als Liste = Werte pro Klick, Balken sortieren sich um. `hl: true` = Akzentfarbe |
| `chart` + `kind` | `kind: "ring"`, `"waffle"` oder `"meter"`, `value` (Zahl oder Liste), `label`, `suf` | Ecke | Anteil als Ring, 100 Kästchen, Tacho |
| `image` | `img`, `title`, `text`, `fit: "full"`, `look`, `credit` | Ecke | Bild links mit Text rechts, oder Vollbild (L5, L6) |
| `stage` | `text` (optional) | groß in der Mitte | nur das Leitobjekt in Bewegung (L19) |
| `custom` | `html`, `steps` | bleibt | freie Folie wie in `ENGINE.md` (nur, wenn keine Vorlage passt) |

### Text und Effekte

Jedes Textfeld ist ein String oder ein Objekt mit Effekt:
- `**Wort**` = Akzentfarbe, `==Wort==` = Markierung (für `fx: "mark"`), `\n` = Zeilenumbruch.
- `[[Energie|Wasser|Zeit]]` mitten im Satz: nur dieses Wort tauscht pro Klick (Effekt `slot`), der Rest des Satzes bleibt stehen. Beispiel: `"text": "Wir brauchen [[Energie|Wasser|Zeit]]"` = 2 Klicks.
- `{"text": "Erst das", "fx": "type", "v": ["Erst das", "Dann das"], "mode": "strike"}`: Effekt aus `ENGINE.md` („Effekte auf der Folie“), `v` = Zustände pro Klick. Weitere Angaben als Felder: `mode`, `speed`, `len`, `suf`, `pre`, `dec`, `shape`, `at` (eigene Klicks).
- Gute Kandidaten: `roll` (Zahl), `type` (+ `strike`), `letters`, `words`, `scramble`, `flap`, `mark`, `fill`, `stamp`. `slot` als `fx` tauscht das ganze Feld, für ein Wort im Satz `[[a|b|c]]` nehmen.

## Regeln, damit es gut aussieht
- Wenig Text: Überschriften bis etwa 8 Wörter, Punkte bis etwa 6 Wörter, höchstens 5 Punkte.
- Vorlagen abwechseln, nie zweimal dieselbe direkt hintereinander (außer bewusst).
- Das Leitobjekt spielt auf jeder Folie mit (`obj`), nicht nur Deko. Auf `big` und `stage` ist es groß: Da passiert etwas.
- Jede Zahl bekommt `src`, und `src` nennt einen Eintrag aus `sources` (`site` oder `short`).
- Lieber 2–3 Effekte pro Präsentation als auf jeder Folie einen anderen.
