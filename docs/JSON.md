# JSON-Decks: Präsentation als Daten (Format `stagelo-deck/1`)

Neue Präsentationen entstehen als **eine JSON-Datei** `engine/decks/NAME.json`. Die KI schreibt nur Inhalt: Vorlage pro Folie, Text, Sprechtext, Quellen und was das Leitobjekt tut. Positionen, Schriftgrößen, Klick-Zahl und der Platz des Leitobjekts rechnet die Engine (`engine/json.js`). Das ist viel weniger zu schreiben als ein Deck als Code, und später kann die App solche Dateien selbst erzeugen.

**In der App:** Eine `.json`-Datei lässt sich direkt importieren (Import-Knopf, „Teilen → Praesi“ oder in den Praesi-Ordner der Dateien-App legen). Die App macht daraus selbst die Präsentation, genau wie `build.py`.

`python engine/build.py NAME` prüft die Datei (verständliche Fehlermeldung, wenn etwas fehlt) und baut daraus `decks/NAME.html` wie bisher. Prüfen mit `python engine/check.py NAME`. Ein vollständiges Beispiel mit allen Vorlagen: `engine/decks/vorlagen.json`.

Decks als Code (`NAME.js`, `ENGINE.md`) funktionieren weiter. Sie sind nur noch für Sonderfälle da, die JSON nicht kann (eigene Objekte mit `draw`, eigene Punktwolken Teilchen für Teilchen). Punkte, Linie, Flächen, Straße, fliegende Buchstaben und Stift gehen in JSON, siehe „Punkte, Linie, Flächen“.

## Aufbau

```json
{
  "format": "stagelo-deck/1",
  "title": "Die Reformation",
  "lang": "de",
  "style": "manuscript",
  "duration": 10,
  "sourceLevel": "mixed",
  "concept": "Ein echter Bücherstapel (3D) dreht sich zu jedem Kapitel weiter und rückt nah heran, wenn es um Luthers Schriften geht.",
  "object": {"obj": "model", "state": {"src": "lib:books", "spin": 0}},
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
| `design` | | die Bauweise der Präsentation: schlicht: `klartext`, `gliederung`, `punkt`, `tageslicht`, `magazin`, `nachtlicht`; bewegte Formen: `schwarm`, `kacheln`, `trennlinie`, `faden`, `tropfen`, `wellen`; Papier: `tafel`, `buch`, `pinnwand`, `papierschnitt`, `aquarell`, `faltplan`; Kamera und Raum: `fenster`, `karte`, `tiefenfahrt`, `vitrine`, `einzelteile`, `modell`, `museum`, `zoom`; laut: `plakat`, `comic`, `laufband`, `schlagzeile`, `siebdruck`, `schwerkraft`; Technologie: `netz`, `netz3d`, `schichten`, `cockpit`, `leiterbahn`, `techhell`; nur auf ausdrücklichen Wunsch: `chat`, `editor`, `desktop`, `pixel`, `anzeigetafel` (Auswahl und eigene Felder wie `geo`, `via`, `chapter`, `part`: `DESIGNS.md`). Bestimmt Aufbau, Bewegung, Folienübergang und das durchgehende Element. Ohne `design`: klassischer Aufbau mit Leitobjekt. |
| `wild` | | `true` = laute Fassung (`papierschnitt`, `cockpit`, `tageslicht`, `nachtlicht`, `kacheln`, `trennlinie`, `faden`, `tropfen`, `aquarell`, `faltplan`, `karte`, `tiefenfahrt`, `museum`, `zoom`), `false` = ruhige Fassung (`comic`, `schwerkraft`). Nur setzen, wenn es ausdrücklich gewünscht ist. Andere Designs ändert es nicht |
| `style` | | einer der 28 Styles (`KATALOG.md`, Abschnitt 3). Ohne Style: Grundfarben. |
| `colors` | | Farben überschreiben: `bg`, `ink`, `mute`, `soft`, `accent`, `accent2` (`"#hex"`) |
| `object` | | Leitobjekt (optional): `{"obj": NAME, "state": {…Startwerte}, "ease": {…}}`. `model` = beliebiges 3D-Modell (`.glb` aus der Bibliothek `"lib:NAME"`, aus `media` oder direkt als Adresse `"https://…/x.glb"`, Abschnitt „3D-Leitobjekt“), `earth` (Erde, Abschnitt „Erde“) oder `clip` (Video). Beide 3D-Objekte gibt es in mehreren **Looks** (Abschnitt „Looks“): nicht jedes Thema will ein Foto-Objekt. **Nicht jedes Deck braucht ein 3D-Objekt:** Ohne `object` tragen Typografie, Zahlen, Diagramme, Bilder und Effekte die Präsentation. Die alten gezeichneten Objekte aus `ENGINE.md` laufen noch, sind aber nicht mehr empfohlen: Sie sehen nach Basic Shapes aus. |
| `models` | | eigene 3D-Modelle für `"src": "bau:NAME"`, Abschnitt „3D-Baukasten“ |
| `duration`, `speakers`, `questions`, `sourceLevel` | | wie in `ENGINE.md`. `duration` (Minuten) ist die Zielzeit: Die Referentenansicht streckt ihren Zeitplan darauf und zeigt „+0:40 hinter Plan“. Nur angeben, wenn die Zeit vorgegeben ist. `questions` erscheinen in der Referentenansicht auf der Quellen-Folie als Karten. |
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

Ein **echtes 3D-Modell** (glTF/GLB) als Leitobjekt, live gerendert mit three.js: echtes Licht, echtes Material, Spiegelungen, weicher Schatten. Die Engine bindet three.js (0,8 MB) nur ein, wenn ein Deck `model` oder `earth` benutzt.

**Zuerst in die Bibliothek schauen.** `engine/library/` hat 32 fertige Modelle (Poly Haven, CC0, dazu ein Herz mit Innenleben): Liste mit `python engine/lib.py` oder in `KATALOG.md` (Abschnitt 2a). Ein Bibliotheksmodell braucht keinen Eintrag in `media`, `build.py` bettet es selbst ein:

```json
"object": {"obj": "model", "state": {"src": "lib:bulb", "spin": 4, "emit": 0}},
"slides": [
  {"layout": "title", "title": "Licht", "obj": {"emit": 0}},
  {"layout": "big", "text": "Plötzlich wird es hell.", "obj": [{"emit": 0}, {"emit": 2.4, "bloom": 0.8}]}
]
```

Jedes Bibliotheksmodell hat eine gute Grundansicht (`view` in `library.json`). `rotY`, `rotX`, `zoom`, `fx`, `fy` im Deck gelten **zusätzlich** dazu: `rotY: 0` zeigt das Modell also schon von seiner besten Seite.

**Verwandlung:** Steht auf einer Folie ein anderes `src`, blendet das alte Modell weich in das neue über (es wird dabei etwas kleiner und verschwindet). Beispiel: `{"src": "lib:oillamp"}` → `{"src": "lib:bulb"}` für „von der Öllampe zur Glühbirne“. Sparsam einsetzen, ein Objekt pro Deck ist die Regel.

| Feld | Bedeutung |
|---|---|
| `src` | `lib:NAME` (Bibliothek) oder ein Schlüssel aus `media` (eigene `.glb`-Datei in `engine/decks/NAME/`) |
| `w`, `h` | Größe des Bildausschnitts (setzt sonst die Vorlage) |
| `rotY`, `rotX` | Drehung in Grad (gleitet), `spin` = Dauerdrehung in Grad pro Sekunde (0 = steht still, ruhiger: 3–5) |
| `zoom`, `fx`, `fy` | näher heran (≥ 1) und auf welchen Teil die Kamera schaut (−0.5 … 0.5 der größten Abmessung, `fy: 0.3` = oberer Teil, z. B. Gesicht). Dreht sich das Modell, bleibt dieser Teil in der Mitte |
| `light` | Richtung des Hauptlichts in Grad, `rim` = Kantenlicht von hinten (0 … 2, Standard 0.5), `exp` = Helligkeit (Standard 1) |
| `emit` | Leuchten der selbstleuchtenden Teile (Glühfaden, Flamme, Bildschirm): 0 = aus, 1 = normal, 2–3 = hell |
| `bloom`, `bloomc` | weicher Lichtschein um diese Teile (0 … 1) und seine Farbe |
| `halo`, `haloc` | Studiolicht hinter dem Objekt (0 … 1). Kommt sonst vom Style (`--halo`), nur ändern, wenn nötig |
| `tint`, `tintA` | einfärben (0 … 1) |
| `wire`, `wirec` | 0 → 1: Modell wird zum Drahtgitter (Röntgen-Blick), Farbe des Gitters |
| `shadow` | weicher Schatten darunter, `fade` = weicher Rand, wenn angeschnitten (Standard 0.12) |
| `look`, `lc`, `hud` | Bildsprache, Farbe dazu, HUD-Ringe beim Hologramm (0 … 1), siehe „Looks“ |

**Jedes `.glb` geht, nicht nur die Bibliothek.** `"src"` kann sein:
- `"lib:NAME"`: Bibliothek (`engine/library/`, offline, mit guter Grundansicht)
- ein Schlüssel aus `media` (eigene Datei in `engine/decks/NAME/`)
- eine Adresse `"https://…/modell.glb"` (Sketchfab-Download, Poly Haven, GitHub, eigener Server). `build.py` lädt sie einmal und bettet sie ein, die Präsentation läuft danach offline. In der App direkt importierte JSON-Dateien laden die Adresse beim Abspielen (braucht Internet).
- eine `data:model/gltf-binary;base64,…`-Adresse
Die Engine passt jedes Modell automatisch in den Ausschnitt (Größe und Mitte). Nur `.glb` (alles in einer Datei), kein `.gltf` mit getrennten Texturen. Lizenz der Quelle prüfen und ins Quellenverzeichnis schreiben.

**Passt keins?** Technisches, Schichten und Erklärmodelle selbst bauen (Abschnitt „3D-Baukasten“). Gegenstände mit echter Oberfläche von Poly Haven (polyhaven.com/models, CC0) in die Bibliothek holen:
`python engine/lib.py add POLYHAVEN-ID NAME --title "Deutscher Titel" --topics "thema1,thema2"`
Das lädt das Modell in 1k, packt es zu einer `.glb`, verkleinert die Texturen und trägt es in `library.json` ein. Danach in `zz-lib` (Testdeck aller Modelle) prüfen und bei Bedarf eine Grundansicht (`view`) eintragen. Ziel: unter 2 MB pro Modell. Poly-Haven-Modelle sind CC0 (keine Namensnennung nötig), ins Quellenverzeichnis schreiben ist trotzdem fair.

Eigene Modelle (Blender, Kenney, Quaternius, alle frei) gehen auch: `.glb` in `engine/decks/NAME/`, Eintrag in `media`, `"src": "SCHLUESSEL"`.

## 3D-Baukasten (`models`): Modelle, die mit der Präsentation entstehen

Passt kein fertiges Modell, **bau das passende**: Unter `"models"` am Deck steht, wie es aussieht, das Leitobjekt zeigt es mit `"src": "bau:NAME"`. Jedes Modell besteht aus benannten Teilen und lässt sich auf Klick zerlegen, aufschneiden, beschriften und hervorheben, vor und zurück. Am einfachsten mit `"design": "modell"`, geht aber überall, wo `model` geht.

```json
"design": "modell",
"object": {"obj": "model", "state": {"src": "bau:vulkan"}},
"models": {
  "vulkan": {"parts": [
    {"id": "kruste", "name": "Erdkruste", "shape": "cylinder", "r": 2.4, "h": 1.3, "at": [0, -0.65, 0], "color": "#6A5747", "mat": "stone"},
    {"id": "kegel", "name": "Vulkankegel", "shape": "lathe", "smooth": true, "profile": [[0, 0], [2.1, 0], [1.05, 0.72], [0.4, 1.62], [0.2, 1.5], [0, 1.44]], "noise": [0.05, 2.6], "color": "#5E6A4B", "color2": "#5A514C", "blend": "height", "cap": "#7C6455", "mat": "stone"},
    {"id": "schlot", "name": "Schlot", "shape": "tube", "points": [[0, -1, 0], [0.05, -0.4, 0], [0, 1.47, 0]], "r": 0.1, "color": "#F0682A", "mat": "glow"},
    {"id": "kammer", "name": "Magmakammer", "shape": "sphere", "r": 0.5, "scale": [1.5, 0.5, 1.1], "at": [0, -0.95, 0], "color": "#E9511F", "mat": "glow"}
  ]}
},
"slides": [
  {"layout": "stage", "title": "So sieht er innen aus", "obj": [{}, {"cut": 0.5, "labels": true}], "notes": ["…", "…"]}
]
```

### Drei Wege zum Modell

| Weg | wofür | Eintrag |
|---|---|---|
| **Teile bauen** | Technik, Aufbau, Schichten, Geologie, Astronomie, Schema einer Zelle: alles, was man aus klaren Körpern zusammensetzen kann | `{"parts": [ … ]}` |
| **Erklärmodell** | Vektorraum (Bedeutung von Wörtern), neuronales Netz, Molekül | `{"kind": "vectors"}`, `{"kind": "network", …}`, `{"kind": "molecule", …}` |
| **Datei** | Organisches und Figuren (Herz, Knochen, Tiere, Personen). Nie aus Körpern nachbauen, das sieht nach Basic Shapes aus | `{"file": "lib:herz"}`, ein Schlüssel aus `media` oder `"https://…/x.glb"` |

### Teile (`parts`)

Einheit und Größe sind egal, das Modell wird eingepasst. y zeigt nach oben, z zum Publikum. Winkel in Grad.

| Feld | Bedeutung |
|---|---|
| `id`, `name` | `id` = kurzer Name für die Befehle (Pflicht, eindeutig), `name` = Beschriftung. Beides auch zweisprachig: `{"de": "Gehäuse", "en": "Casing"}` |
| `shape` oder `shapes` | eine Form, oder eine Liste von Formen, die zusammen ein Teil sind (jede mit eigenen `at`, `rot`, `color`, `mat`) |
| `at`, `rot`, `scale` | Lage `[x, y, z]`, Drehung `[x, y, z]`, Größe (Zahl oder `[x, y, z]`) |
| `color`, `color2` | Farbe. Mit `color2` fleckig gemischt (`grain` = Feinheit, Standard 3) oder mit `"blend": "height"` von unten nach oben |
| `mat` | `matte` (Standard), `gloss`, `metal`, `rubber`, `stone`, `wet` (Organe), `glass` (durchsichtig), `glow` (leuchtet). Feiner: `rough` 0–1, `opacity` 0–1 |
| `noise` | `[Stärke, Feinheit]`: unregelmäßige Oberfläche für Stein, Berghang, Zellhaut, z. B. `[0.05, 2.5]` |
| `repeat` | `{"n": 8, "axis": "y"}` = im Kreis verteilt, `{"n": 5, "step": [0.4, 0, 0]}` = in einer Reihe, dazu `turn` = Drehung je Stück |
| `out` | Weg beim Zerlegen `[x, y, z]`. Ohne: automatisch (entlang der längsten Achse, Schalen nebeneinander, sonst nach außen). Am Modell erzwingen: `"explode": "x"`, `"y"`, `"z"`, `"radial"`, `"schalen"` |
| `cap` | Farbe der Schnittfläche (sonst `color`), `false` = hohl. `"cut": false` = dieses Teil wird nie geschnitten |

| Form | Felder |
|---|---|
| `sphere` | `r` |
| `box` | `size [x, y, z]`, `round` (Kantenradius) |
| `cylinder` | `r`, `h`, `r2` (oberer Radius), `ri` (Innenradius = Rohr), `round`. `disc`, `ring`, `cone` sind Kurzformen |
| `lathe` | Drehkörper: `profile [[Radius, Höhe], …]` von unten nach oben, `smooth: true` = weiche Kurve, `round` = gerundete Ecken, `arc: 270` = Teilstück (offene Erde, Tortenstück). Die wichtigste Form: Flaschen, Kegel, Kolben, Gehäuse |
| `plate` | Platte mit beliebigem Umriss: `outline [[x, y], …]`, `depth`, `holes [{"x", "y", "r"}]`, `smooth`, `round` |
| `tube` | Rohr, Kabel, Ader, Gang: `points [[x, y, z], …]`, `r`, `closed` |
| `rod`, `arrow` | Stab und Pfeil: `from`, `to`, `r` |
| `torus`, `capsule` | `r`, `w` (Dicke) / `r`, `h` |
| `gear`, `spring` | `teeth`, `r`, `depth`, `spokes`, `hole` / `turns`, `r`, `h`, `w` |
| `surface` | Gelände oder Funktion: `heights` = Zeilen mit Höhen (hinten → vorn), `size [Breite, Tiefe]`, `h` = Maßstab |
| `dots` | viele kleine Kugeln: `points` oder `n` Stück in einer Kugel `r` (`shell: true` = nur außen), `w` = Größe |

**Damit es gut aussieht:** 4 bis 8 Teile. Mehrere Körper pro Teil (`shapes`), damit jedes Teil Details hat (Rand, Nut, Bohrung, Schraube). Gedeckte Farben, höchstens eine kräftige für das, worum es geht. Schichten, die einzeln einen Namen verdienen, auch als einzelne Teile. Teile dürfen ineinanderstecken: Liegen zwei in derselben Ebene, ist immer das kleinere vorn. Maße und Aufbau an einer Quelle prüfen und sagen, wenn es ein vereinfachtes Schema ist.

### Erklärmodelle

- **Vektorraum:** `{"kind": "vectors"}`, die Wörter stehen im Zustand: `"obj": [{"src": "bau:raum", "words": ["Wasserflasche", "Thermoskanne"]}, {"words": ["Wasserflasche", "Thermoskanne", "Fußballtrikot"]}]`. Das erste Wort ist der Bezug, Bögen und Zahlen zeigen die Ähnlichkeit (1 = gleiche Bedeutung, 0 = nichts gemeinsam). Höchstens acht Wörter. Die Zahlen kommen aus echten Wortvektoren (spaCy, CC0, 30.000 deutsche und 25.000 englische Wörter liegen bei), leicht vereinfacht gespeichert, die Lage auf der Kugel ist daran angenähert: Mit vielen Wörtern stimmen die Abstände nur ungefähr, dann den Zahlen trauen. **Live im Vortrag:** Auf solchen Folien hat die Referentenansicht den Knopf „Wörter eingeben“, das Publikum sieht jedes Wort sofort (`"live": 0` schaltet ihn ab). Wörter außerhalb der Liste meldet `build.py`.
- **Neuronales Netz:** `{"kind": "network", "layers": [4, 6, 6, 3], "names": ["Eingabe", "Schicht 1", "Schicht 2", "Ausgabe"]}`. Teile `schicht1`, `schicht2` … und `kanten1` …, `"flow": 1` lässt das Signal durchlaufen. Farben `color`, `colors` (je Schicht), `edge`.
- **Molekül:** `{"kind": "molecule", "atoms": [["O", 0, 0, 0], ["H", 0.76, -0.59, 0], ["H", -0.76, -0.59, 0]], "bonds": [[0, 1], [0, 2]], "names": {"O": "Sauerstoff", "H": "Wasserstoff"}}`. Koordinaten in Ångström (aus PubChem o. Ä.), dritte Zahl in `bonds` = Doppel- oder Dreifachbindung. Teile `O1`, `H1`, `H2`, `bindungen`.

### Fertige Dateien

`{"file": "lib:herz"}` hat schon benannte Teile: `kammern`, `vorhof-links`, `vorhof-rechts`, `aorta`, `lungenarterie`, `lungenvenen`, `hohlvene-oben`, `hohlvene-unten`, `kranzarterien`, `kranzvenen`, `mitralklappe`, `trikuspidalklappe`, `aortenklappe`, `pulmonalklappe`, `papillarmuskeln`. Die Quelle (CC BY 4.0) hängt die Engine selbst ans Quellenverzeichnis. Eigene `.glb` mit mehreren Netzen: `"parts": {"motor": {"node": "Mesh_012", "name": "Motor"}}` ordnet Namen zu (`node` auch als Liste). Die meisten Fotoscans haben innen nichts: Zerlegen und Schneiden lohnt nur bei Dateien mit echten Einzelteilen. Lizenz der Datei prüfen.

### Befehle im Zustand (`obj`, ein Eintrag pro Klick)

| Feld | Wirkung |
|---|---|
| `explode` | 0 → 1: Teile fahren auseinander, zurück auf 0 setzt sie zusammen |
| `cut` | 0 → 1: Schnitt von vorn nach hinten, `0.5` = genau durch die Mitte. `cutdir [x, y, z]` = andere Richtung (`[0, 1, 0]` von oben, `[1, 0, 0]` von rechts) |
| `labels` | `true` = alle Teile mit Namen, oder eine Liste `["schlot", {"part": "kammer", "text": "Hier sammelt sich Magma"}]`. Mehr als acht werden unübersichtlich. Die Schrift sucht sich selbst einen freien Platz, die Linie trifft immer eine sichtbare Stelle |
| `hl` | diese Teile hervorheben, der Rest wird blass (`dim` 0–1, Standard 0.8) |
| `show` | nur diese Teile zeigen, der Rest verschwindet |
| `focus` | Kamera fährt an ein Teil heran (`"kolben"` oder Liste), `fz` = Vergrößerung zusätzlich. Leer = zurück |
| `rotY`, `rotX` | Modell drehen, wie bei jedem `model` |

Ein gutes Muster pro Folie: ganz zeigen → aufschneiden mit `labels` → ein Teil mit `hl` oder `focus` erklären. Pro Klick nur ein neuer Schritt. Zerlegen und Schneiden gleichzeitig ist unübersichtlich. Alle Befehle gehen auch bei `lib:microscope` (Teile `tubus`, `revolver`, `tisch`, `triebknopf`, `kondensor`, `spiegel`, `spiegelarm`, `fuss`) und bei anderen Dateien mit mehreren Netzen, dort heißen die Teile wie in der Datei.

## Erde (`earth`)

Die **echte Erde** mit Satellitenbildern (Tag, Nacht mit Stadtlichtern, Wolken, Atmosphäre), live mit three.js. Darüber zeichnet die Engine Länder, Punkte und Bögen. Für Geografie, Geschichte, Politik, Reisen, Klima.

```json
"object": {"obj": "earth", "state": {"lon": 17, "lat": 27, "hl": ["LBY"], "hlc": "#E8A33D"}},
"slides": [
  {"layout": "title", "title": "Libyen", "obj": {"zoom": 1}},
  {"layout": "number", "value": "1.759.540 km²", "label": "Fläche", "obj": {"zoom": 2.1}},
  {"layout": "text", "title": "Hauptstadt Tripolis", "points": ["…"], "obj": {"pts": [[13.19, 32.89]], "zoom": 2.8, "lon": 14, "lat": 30}}
]
```

| Feld | Bedeutung |
|---|---|
| `lon`, `lat` | welcher Punkt zur Kamera zeigt (Längengrad, Breitengrad), gleitet: die Erde dreht sich dorthin |
| `zoom` | 1 = ganze Erde, bis etwa 5 = Land/Region. Ab 1.02 wird sie zu einer runden Lupe mit weichem Rand |
| `spin` | langsame Dauerdrehung (Grad pro Sekunde, 0 = steht) |
| `hl`, `hlc` | Länder hervorheben: Liste von ISO-Codes mit 3 Buchstaben (`"LBY"`, `"DEU"`, `"EGY"`), Farbe |
| `pts`, `ptc` | Punkte (Städte, Orte): `[[lon, lat], …]`, Farbe |
| `arcs`, `arcp`, `arcc` | Bögen (Flug, Handel, Wanderung): `[[lon1, lat1, lon2, lat2], …]`, `arcp` 0 → 1 zeichnet sie (per Klick), Farbe |
| `clouds` | Wolken (0 … 1, Standard 0.55) |
| `night` | 0 → 1: Nachtseite mit Stadtlichtern |
| `light` | Richtung der Sonne in Grad, `atmo` = Atmosphäre (0 … 1), `halo`/`haloc` = Schein dahinter |

| `look`, `lc`, `sea` | Bildsprache (siehe „Looks“): `real` (Satellitenbild), `holo` (Kugel aus Lichtpunkten mit Gradnetz), `flat` (flache Illustration, auch bei `toon`, `clay`, `ink`). `lc` = Landfarbe bzw. Leuchtfarbe, `sea` = Meer |

Lizenz: Die Texturen sind von Solar System Scope (CC BY 4.0, nach NASA-Daten). Die Engine schreibt den Eintrag selbst ins Quellenverzeichnis, wenn er fehlt.

## Looks: dieselben Objekte in verschiedenen Bildsprachen

Ein Foto-echtes Objekt passt nicht zu jedem Thema. `look` im Zustand von `model` und `earth` wählt die Bildsprache. Ohne `look` entscheidet der Style (CSS `--look`), so passt es automatisch.

| `look` | wirkt wie | passt zu | Styles mit diesem Look |
|---|---|---|---|
| `real` | Foto: echte Materialien, Licht, Spiegelungen | Museum, Geschichte, Produkt, Daten | editorial, luxury, museum, deco, datajournal, botanical, science, brutalist |
| `holo` | Hologramm wie Jarvis/Iron Man: leuchtende Kanten, Scanlinien, Lichtkegel, kreisende HUD-Skalen | Technik, KI, Zukunft, Raumfahrt, Gaming | hud, neon, space, terminal |
| `toon` | Comic, Illustration: flache Farbstufen, dunkle Kontur | Kinder, Popkultur, Fantasy, Geschichten | comic, retro70, riso, bauhaus, sport |
| `clay` | Knetmodell, Skulptur: eine matte Farbe (auf hellem Grund automatisch dunkler, damit es sich abhebt) | ruhige, edle, abstrakte Themen | pastel, zen, swiss, mono |
| `ink` | Strichzeichnung: Linien auf Papier, die Schattenseite schraffiert (Kreide auf Tafel, Blaupause) | Wissenschaft, Technik-Zeichnung, Historie | blueprint, manuscript, newspaper, chalkboard, dossier, kraft |
| `flat` | flache Illustration wie im Deck „Roadtrip“: jede Fläche in ihrer Farbe, zwei Helligkeitsstufen, keine Kontur | Reisen, Geschichten, Erklären, Fantasy, jüngeres Publikum | reise |

- `lc` = Farbe des Looks (Leuchten bei `holo`, Linien bei `ink`/`toon`, Farbe bei `clay`). Ohne `lc` kommt sie vom Style (`--look-c`, sonst Akzent- bzw. Schriftfarbe).
- `hud: 0` schaltet die Ringe und den Lichtkegel beim Hologramm ab.
- Wechselt `look` auf einer Folie (z. B. `real` → `holo` für „so funktioniert es innen“), blendet das Modell weich über. Wie bei `src`: sparsam, als bewusster Moment.
- `holo` wirkt am besten auf dunklem Hintergrund. Auf hellem Hintergrund lieber `ink` oder `clay`.
- `flat` passt zu Objekten mit klarer Form (Tier, Schiff, Glühbirne, Kamera, Pflanze). Statuen und Büsten mit vielen kleinen Details werden flach zum Klumpen: dort `real`, `clay` oder `ink`. Mit `lc` wird alles einfarbig.

## Punkte, Linie, Flächen

Ein durchgehendes Element muss kein 3D-Modell sein. Hier baut **dieselbe Sache** jedes Bild der Präsentation: Punkte laufen von der Karte ins Balkendiagramm, ein Faden zeichnet erst die Kurve und dann die Waage, eine Fläche teilt sich zur Torte. Nichts erscheint aus dem Nichts, alles entsteht aus dem Bild davor. Demos: `engine/decks/demo-punkte.json`, `demo-linie.json`, `demo-flaechen.json`, `demo-strasse.json`.

Pro Folie stehen die Zustände in `dots`, `line` oder `shapes`: ein Objekt oder eine Liste, **ein Eintrag pro Klick**. Jeder Eintrag ergänzt den vorigen, man nennt nur, was sich ändert:

```json
{"layout": "figure", "title": "Säulen aus einzelnen Punkten",
 "dots": [
  {"form": "stacks", "values": [146], "labels": ["A"], "suf": " €", "unitLabel": "1 Punkt = 1 €"},
  {"values": [146, 22], "labels": ["A", "B"]},
  {"values": [146, 22, 467], "labels": ["A", "B", "C"], "unit": 5, "unitLabel": "1 Punkt = 5 €"}]}
```

Einstellungen für das ganze Deck (alle optional) stehen auf der obersten Ebene:
- `"dots": {"look": "dot", "color": "accent", "n": 400}`. `look`: `dot`, `star` (Leuchtpunkte, nur fürs ganze Deck), `square`, `card` (Zettel mit Papierkante, drehen sich beim Farbwechsel um), `bar` (Balken). `look` geht auch pro Folie: Aus Punkten werden Zettel, aus Zetteln Balken. `n` wählt die Engine selbst (400 bis 900). Mehr Punkte als `n` sind ein Fehler.
- `"line": {"width": 7}`.
- `"rest": "off"` in einem der drei: Auf Folien ohne eigenen Zustand ist nichts zu sehen. Standard: Kommt das Element auf mindestens der Hälfte der Folien vor, ruht es dort sichtbar (Punkte als ein Punkt oben rechts, die Linie blass am unteren Rand), sonst nicht.

Felder für jede Form: `form`, `place`, `color` und `off` (Farbe des Rests), `caption` (Zeile darunter). Farben: `accent`, `accent2`, `ink`, `mute`, `soft`, `off` oder `#hex`. `place`: `right`, `left`, `full`, `center`, `low`, `top` oder `[x, y, Breite, Höhe]`. Ohne Angabe wählt die Vorlage: `title` und `question` unten, `number` und `text` rechts, `figure` unter der Überschrift, `stage` und `custom` die ganze Folie.

**`dots`**

| `form` | Felder | Bild |
|---|---|---|
| `grid` | `n` (100), `hl`, `cols` | Raster, `hl` leuchten nacheinander auf („67 von 100“) |
| `ring`, `bar` | `n`, `hl`, bei `bar` `rows` | dieselben Punkte als Ring oder Balken |
| `zoom` | `n`, `hl`, `per` | die hervorgehobenen treten groß nach vorn, je `per` andere verschmelzen zu einem grauen |
| `stacks` | `values`, `labels`, `unit`, `unitLabel`, `suf`, `pre`, `dec`, `hl` | Säulen, in die die Punkte rieseln. `card` = Stapel, `bar` = Balken |
| `groups` | wie `stacks` | Haufen, Fläche entspricht dem Wert |
| `row` | `n`, `hl`, `ends` oder `labels` | Reihe, z. B. ein Punkt pro Jahr |
| `map` | `country` (`"DE"`, `"Libyen"`), `marks` = `[{"at": [Länge, Breite], "label": "Berlin"}]`, `wave: false` | Land aus Punkten, die Farbe läuft von der ersten Marke aus los |
| `text` | `text` | Wort oder Zahl aus Punkten, in der Schrift des Styles |
| `net` | `nodes`, `links` (`["A-B", …]`), `show`, `hl` | Netz mit Namen. `show` = wie viele Knoten schon da sind, so wächst es |
| `stars` | `points` (0 bis 100), `links`, `labels` | Sternbild in fester Lage |
| `wave` | | ruhige Linie aus Punkten. `look: "bar"` = Balken wie eine Stimme |
| `cloud`, `frame`, `path` (`d` = SVG-Pfad), `one` | | verstreut, Rahmen, eigene Form, ein großer Punkt |

`groups` statt `form` stellt mehrere Formen nebeneinander, `focus` setzt eine ins Licht: `[{"groups": [{"form": "grid", "n": 100, "hl": 67, "title": "67 von 100"}]}, {"groups": [… dieselbe, …zweite]}, {"focus": 1}]`. Steht dieselbe Gruppe schon da, wird sie nicht noch einmal aufgebaut. Geht mit `dots` und `shapes`.

**`line`** (ein einziger Faden, der nie abreißt)

| `form` | Felder | Bild |
|---|---|---|
| `chart`, `bars` | `values`, `labels`, `hl`, `suf` | Kurve, Säulen aus dem Faden |
| `ring` | `value`, `max` | Anteil |
| `timeline` | `items` = `[{"t": "1989", "text": "Mauerfall"}]`, `hl` | Zeitstrahl, `hl` = Station, an der man steht |
| `scale` | `tilt` (−1 bis 1), `labels` (links, rechts) | Waage |
| `steps` | `labels`, `hl` | Treppe |
| `map` | `country`, `marks` | Umriss eines Landes |
| `digits` | `text` (Ziffern, `?`, `%`) | Zahl in einem Zug |
| `spikes`, `pulse`, `discs` | `n`, `hl` | Ausschläge, Herzschlag, Schlaufen |
| `knot`, `frame`, `wave`, `flat`, `path` (`d`) | | Knoten, Rahmen, Welle, gerade, eigene Form |

**`shapes`** (Flächen, die ineinander übergehen): `pie`, `donut`, `columns`, `circles`, `lanes` (waagerechte Bahnen), `area`, `steps`, `map` (`countries`, `hl`), `blob`, `one`. Dieselben `values` mit neuer `form` = Torte klappt zu Säulen auf.

### Straße

`"road": {"look": "road"}` auf der obersten Ebene (oder `"line"` für einen schlichten Weg): Unter der ganzen Präsentation läuft eine Straße, jede Folie ist eine Station, die Kamera fährt mit. Pro Folie optional `"road": {"label": "1949", "marks": {"n": 12, "hl": [2, 5]}, "flag": "Ziel"}`. `marks` = Schilder am Rand (`hl` = welche leuchten, ab 0), `flag` = Fahne am Ende (`true` = ohne Text), nur auf der letzten Folie. Passt zu Biografien, Reisen, Geschichte, Projektverläufen. Unten 260 px frei lassen.

### Fliegende Buchstaben

`"letters": true` auf der obersten Ebene: Die Buchstaben jeder Überschrift bauen die nächste, ein Strich wandert mit. `{"bar": false}` = ohne Strich. Überschriften ohne `fx` und unter etwa 40 Zeichen.

### Stift

`"pen"` auf einer Folie kreist ein, unterstreicht und beschriftet wie von Hand, jeder Eintrag ein Klick (danach, wenn die Folie fertig aufgebaut ist, oder mit eigenem `step`; `until` = Klick, bei dem es wieder verschwindet):

```json
"pen": [{"on": "467 €", "kind": "circle", "text": "mehr als dreimal so viel", "side": "left"}]
```

`on` = Text, der auf der Folie steht (auch Beschriftungen einer Figur), `title`, `number`, `label`, `quote` oder `[x, y, Breite, Höhe]`. `kind`: `circle`, `underline`, `box`, `strike`, `cross`, `check`, `arrow` (nur Text mit Pfeil). `text` = Handschrift mit Pfeil, `side` = `left`, `right`, `above`, `below`. Höchstens einer pro Folie, sonst wirkt keiner.

## Folien

Jede Folie hat `layout` (Vorlage), Inhalt und `notes`. Dazu immer möglich:
- `notes`: `{"short": "• Stichpunkt", "long": "Ausformuliert."}` oder eine Liste davon, **ein Eintrag pro Klick-Zustand** (Klick 0, 1, 2 …). `long` ist der Text, den man 1:1 vorlesen kann (130–140 Wörter pro Minute); daraus rechnet die Referentenansicht den Zeitplan. Zeilen (mit `\n` getrennt) dürfen am Anfang eine Markierung haben:

  | Zeilenanfang | Bedeutung in der Referentenansicht |
  |---|---|
  | `~ ` | kürzbar: wird ausgeblendet, wenn man über 20 s hinter dem Plan ist |
  | `+ ` | Zusatz: wird nur eingeblendet, wenn man über 20 s vor dem Plan ist |
  | `! ` | Regieanweisung (grau, kursiv, nicht sprechen), z. B. `! auf die Karte zeigen` |
  | `!! ` | wichtige Regieanweisung (rot, fett), z. B. `!! Pause, Blickkontakt` |
  | `@3` | 3 Sekunden Pause (als eigene Zeile): zählt nur im Zeitplan, wird nicht angezeigt. Sichtbare Pause: `!! Pause` |

  Beispiel: `"long": "Libyen ist fast fünfmal so groß wie Deutschland.\n~ Davon ist aber 90 Prozent Wüste.\n@2\n!! Frage ans Publikum: Wer war schon mal dort?"`. Sparsam: pro Folie höchstens eine `~`- oder `+`-Zeile, die Kernaussage nie markieren.
- `obj`: Zustand des Leitobjekts auf dieser Folie, z. B. `{"open": 1, "page": 2}`. Eine Liste = ein Zustand pro Klick. Nicht genannte Felder bleiben wie auf der Folie davor.
- `place`: Platz des Leitobjekts, sonst wählt die Vorlage: `right`, `left`, `center`, `corner` (klein oben rechts), `low` (klein unten rechts), `off` (unsichtbar). Feiner: `{"at": "right", "x": 1400, "y": 500, "w": 600, "h": 700}`.
- `tag` (Etikett oben links), `src` (Quellenzeile unten, z. B. `"Quelle: bpb, 2025"`), `questions` (Rückfragen zu dieser Folie: stehen in der Referentenansicht unter „Falls gefragt“), `speaker`, `steps` (mehr Klicks erzwingen), `camera`, `html` (zusätzliches HTML, Notausgang). Den Folientitel für Zähler und Übersicht der Referentenansicht nimmt die Engine selbst aus `title`, `question`, `tag` oder Zahl + `label`.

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
| `compare` | `title`, `left` / `right` = `{head, text, points, value}`, `build` | Ecke | zwei Seiten, Klick 1 Fokus links, Klick 2 rechts (L7). `build: "none"` = ohne Fokus. Zwei Mengen in derselben Einheit (`text`: „2 Millionen Tonnen“ und „380 Millionen Tonnen“) zeigen manche Designs im echten Verhältnis (`DESIGNS.md`) |
| `cards` | `title`, `cards` = `[{head, text}]` (2–4), `build` | Ecke | Kategorien, Beispiele (L8). Eine Karte pro Klick, `build: "all"` = alle sofort |
| `chart` | `title`, `bars` = `[{label, value, hl, color}]`, `suf`, `dec`, `max` | Ecke | Balken (L11). `value` als Liste = Werte pro Klick, Balken sortieren sich um. `hl: true` = Akzentfarbe |
| `chart` + `kind` | `kind: "ring"`, `"waffle"` oder `"meter"`, `value` (Zahl oder Liste), `label`, `suf` | Ecke | Anteil als Ring, 100 Kästchen, Tacho |
| `image` | `img`, `title`, `text`, `fit: "full"`, `look`, `credit` | Ecke | Bild links mit Text rechts, oder Vollbild (L5, L6) |
| `figure` | `title`, `text` (optional, eine Zeile) | Ecke | Überschrift, darunter die ganze Breite für `dots`, `line` oder `shapes` |
| `stage` | `text` (optional) | groß in der Mitte | nur das Leitobjekt in Bewegung (L19) |
| `custom` | `html`, `steps` | bleibt | freie Folie wie in `ENGINE.md` (nur, wenn keine Vorlage passt) |

### Text und Effekte

Jedes Textfeld ist ein String oder ein Objekt mit Effekt:
- `**Wort**` = Akzentfarbe, aber nur in Fließtext und Punkten. In Überschriften bleibt `**Wort**` in Textfarbe: ein einzeln eingefärbtes Wort in der Überschrift ist ein typisches Muster von KI-Vorlagen. `==Wort==` = Markierung (für `fx: "mark"`), `\n` = Zeilenumbruch.
- `[[Energie|Wasser|Zeit]]` mitten im Satz: nur dieses Wort tauscht pro Klick (Effekt `slot`), der Rest des Satzes bleibt stehen. Beispiel: `"text": "Wir brauchen [[Energie|Wasser|Zeit]]"` = 2 Klicks.
- `{"text": "Erst das", "fx": "type", "v": ["Erst das", "Dann das"], "mode": "strike"}`: Effekt aus `ENGINE.md` („Effekte auf der Folie“), `v` = Zustände pro Klick. Weitere Angaben als Felder: `mode`, `speed`, `len`, `suf`, `pre`, `dec`, `shape`, `at` (eigene Klicks).
- Gute Kandidaten: `roll` (Zahl), `blend` (Zahl wechselt ruhig, ohne Rollen), `type` (+ `strike`), `letters`, `words`, `scramble`, `flap`, `mark`, `fill`, `stamp`. `slot` als `fx` tauscht das ganze Feld, für ein Wort im Satz `[[a|b|c]]` nehmen.

## Regeln, damit es gut aussieht
- Wenig Text: Überschriften bis etwa 8 Wörter, Punkte bis etwa 6 Wörter, höchstens 5 Punkte.
- Vorlagen abwechseln, nie zweimal dieselbe direkt hintereinander (außer bewusst).
- Das Leitobjekt spielt auf jeder Folie mit (`obj`), nicht nur Deko. Auf `big` und `stage` ist es groß: Da passiert etwas.
- Das Leitobjekt ist ein echtes Modell (Bibliothek, `.glb`, oder mit dem 3D-Baukasten gebaut), die Erde oder ein Video, im passenden Look. Gebaute Modelle brauchen Details und echte Funktion (Schnitt, Teile, Beschriftung), ein Würfel mit Kugel drauf ist keins. Passt kein Objekt zum Thema, lieber ohne `object` arbeiten als ein beliebiges nehmen.
- Ein Style, ein Leitobjekt, 2–3 Effekte, ein Bild-Look pro Deck. Lieber ruhig und sauber als viel.
- Keine Muster von KI-Vorlagen: kein `tag` über jeder Folie, keine Großbuchstaben-Etiketten, kein einzeln eingefärbtes Wort in Überschriften, Nummern (01, 02 …) nur, wenn der Inhalt wirklich eine Reihenfolge ist.
- Jede Zahl bekommt `src`, und `src` nennt einen Eintrag aus `sources` (`site` oder `short`).
- Lieber 2–3 Effekte pro Präsentation als auf jeder Folie einen anderen.
