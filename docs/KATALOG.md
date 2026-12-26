# Katalog: welcher Baustein wofür

Die Engine hat jetzt weit über 100 Bausteine. Das ist nur dann ein Vorteil, wenn pro Präsentation **wenige, passende** gewählt werden. Diese Datei sagt, wie. Sie gilt für den **klassischen Weg ohne `design`**. Mit einem Design (`DESIGNS.md`, der Normalfall) braucht man hier nur Abschnitt 2a, die Modell-Bibliothek. Technische Details stehen in `ENGINE.md`, der Geschmack in `DESIGN.md` (der hat Vorrang).

## 1. Auswahl in fünf Schritten (Reihenfolge einhalten)

1. **Kernbild finden** (Abschnitt 2): Welches Bild steckt im Inhalt? Daraus folgt das Konzept und meist schon das Leitobjekt.
2. **Style wählen** (Abschnitt 3): nach Epoche, Fach und Stimmung, nicht nach Lieblingsfarbe. Danach höchstens `--accent` und ein, zwei Farben im Deck-CSS anpassen.
3. **Durchgehendes Element wählen**: genau eins, das sich durch alle Folien zieht und verwandelt. Das kann ein Leitobjekt sein, muss aber nicht: Punkte, eine Linie, Flächen, eine Straße oder die Buchstaben der Überschriften tragen eine Präsentation genauso (Abschnitt 2b). Wenn Leitobjekt, dann ein echtes: ein 3D-Modell aus der Bibliothek (`"obj": "model"`, `"src": "lib:NAME"`, Liste in Abschnitt 2a) oder eins aus dem 3D-Baukasten (Ende von 2a), die echte Erde (`"obj": "earth"`) oder ein Video (`"obj": "clip"`). Die alten gezeichneten Objekte (`book`, `gears`, `bulb`, `globe` …) nicht mehr verwenden: Sie sehen nach einfachen Formen und KI aus.
4. **Effekte wählen**: zwei bis drei Effekte, die eine Bedeutung tragen (Abschnitt 4). Jeder darf mehrmals vorkommen, aber nicht jeder auf jeder Folie.
5. **Layouts pro Folie** (Abschnitt 5): Abwechslung, aber ein festes Raster für die ganze Präsentation.

### Mengen-Regeln (gegen Überladung)
| Was | pro Präsentation |
|---|---|
| Style | 1 |
| Durchgehendes Element | 1: Leitobjekt **oder** Punkte/Linie/Flächen/Straße. Ein 3D-Modell darf dann noch auf einzelnen Folien auftauchen |
| Leitobjekt | 0–1 (immer sichtbar oder geparkt am Rand, nie zwei aufwendige gleichzeitig) |
| Daten-Ebenen (`dots`, `shapes`, `thread`) | 1, höchstens 2 |
| Effekte (`data-fx`) | 2–3 verschiedene, höchstens 4 bei 15+ Minuten |
| Bild-Behandlung (`img-*`) | 1 Look für alle Bilder (z. B. alle `img-duotone`), Kombinationen nur einheitlich |
| Hintergrund (`bg-*`) | 0–1, meist schon im Style enthalten |
| Dauerbewegung (`signal`, `ping`, Spin, Drift) | höchstens ein Element gleichzeitig |
| Laute Effekte (`glitch`, `stamp`, `neon`, `tiles`) | je höchstens 1–2 Einsätze, nur an Wendepunkten |

### Gegen den Einheitslook
- Nicht immer dieselben Lieblinge. Wenn zwei Konzepte gleich gut passen, nimm das, das in den Beispiel-Decks (`engine/decks/`, `references/beispiele/`) **noch nicht** vorkommt.
- Kein Baustein nur, weil es ihn gibt. Test: Kann ich in einem Satz sagen, was diese Bewegung bedeutet? Wenn nein, weglassen.
- Effekte passen zur Welt des Styles: `stamp`/`redact`/`type` zu `dossier`, `write`/`mark` zu `chalkboard`, `scramble`/`signal` zu `terminal`, `neon` zu `neon`, `calendar`/`flap` zu `newspaper`, `compare`/`colorize` zu `museum`. Ein Neon-Schild in einem Botanik-Deck bricht die Welt.

## 2. Konzepte: vom Thema zum Kernbild

Ein Konzept ist ein Bild, das sich durch die ganze Präsentation verwandelt und dabei den Inhalt erklärt. Das Leitobjekt ist dabei immer ein **echtes** Objekt (3D-Modell, Erde, Video). Es verwandelt sich nicht durch Zeichnen, sondern wie in einem Erklärvideo mit einer Kamera: Drehen, Heranzoomen auf ein Detail, Licht wechseln, Aufleuchten, Röntgenblick (`wire`), Überblenden in ein anderes Modell (`src` wechseln). Die Liste ist ein Startpunkt, kein Menü zum Abhaken.

| Kernbild | passt zu | Leitobjekt | so spielt es mit |
|---|---|---|---|
| **Ein Licht geht an** | Erfindungen, Ideen, Aufklärung, Energie | `lib:bulb`, `lib:oillamp` | `emit` 0 → 1 → 2,5 und `bloom` steigen mit jeder Erkenntnis |
| **Die Welt im Blick** | Länder, Migration, Handel, Klima, Kolonialismus | `earth` | dreht sich zum Land (`lon`, `lat`), `zoom`, Land leuchtet (`hl`), Orte (`pts`), Wege (`arcs` + `arcp`), Nacht mit Stadtlichtern (`night`) |
| **Ins Innere schauen** | Zellen, Medizin, Technik, Computer | `lib:microscope`, `lib:circuit` | `zoom` + `fx`/`fy` auf ein Detail, `wire` 1 = Röntgenblick |
| **Die Zeit läuft** | Geschichte, Industrialisierung, Fristen | `lib:watch` | dreht sich, `zoom` aufs Zifferblatt, Licht wird wärmer (`light`) |
| **Kurs setzen** | Entdeckungen, Entscheidungen, Orientierung | `lib:compass`, `lib:ship` | Drehung pro Abschnitt, `zoom`, dann Überblendung zu `earth`-Folien |
| **Ein Gesicht der Geschichte** | Antike, Philosophie, Biografie | `lib:bust`, `lib:statue`, `lib:horse` | Licht wandert von links nach rechts (zwei Seiten einer Person), `rim` lässt die Kante leuchten |
| **Stimme erheben** | Protest, Demokratie, Rhetorik | `lib:megaphone` | dreht sich zum Publikum, `zoom` |
| **Unterwegs** | Migration, Flucht, Reisen | `lib:suitcase` | Überblendung zu `earth`-Folien mit `arcs` |
| **Was übrig bleibt** | Plastik, Umwelt, Meere | `lib:bottle` → `lib:shell` | Überblendung (`src` wechseln): Müll, dann das Meer, das es trifft |
| **Medien im Wandel** | Fernsehen, Propaganda, Digitalisierung | `lib:tv` → `lib:laptop` → `lib:gamepad` | ein Objekt pro Epoche, Überblendung beim Wechsel |
| **Wachsen** | Photosynthese, Pflanzen, Ernährung | `lib:plant`, `lib:apple` | Licht wandert wie die Sonne (`light`), `zoom` aufs Blatt |
| **Wissen sammeln** | Bildung, Literatur, Schule | `lib:books`, `lib:notebook` | Drehung, `zoom` auf die Buchrücken |
| **Geld und Handel** | Wirtschaft, Konsum, Einzelhandel | `lib:register` | `zoom` auf Tasten und Lade, `tint` |
| **Krieg und Schutz** | Weltkriege, Chemie, Luft | `lib:gasmask` | Licht wird dunkler (`exp`), `rim`, langsame Drehung |
| **Licht im Glauben** | Religion, Feste, Rituale | `lib:diya`, `lib:oillamp` | Flamme geht an (`emit`, `bloom`) |
| **Handwerk wird Maschine** | Industrialisierung, Textil, Arbeit | `lib:spinningwheel` | `zoom` aufs Rad, Überblendung zu `lib:watch` (Takt der Fabrik) |
| **Ausgrabung** | Antike, Archäologie, Kunst | `lib:vase` | Licht von der Seite, langsame Drehung |
| **Die Kamera läuft** | Fotografie, Journalismus, Erinnerung | `lib:camera` | `zoom` aufs Objektiv |
| **Messen und verstehen** | Physik, Elektrizität, Experiment | `lib:multimeter` | `zoom` auf die Anzeige |
| **Vom Mond aus** | Raumfahrt, Geologie, Apollo | `lib:moonrock` ↔ `earth` | Überblendung zwischen Mond und Erde |
| **Akte öffnet sich** | Kalter Krieg, Kriminalfall, Justiz | `lib:camera` oder `lib:notebook` + Effekte | `redact`, `stamp`, `type` tragen die Geschichte |
| **Wörter wandern** | Sprache, Rhetorik, Propaganda | Objekt klein am Rand | `words`, `letters`, `slot` |
| **Rennen** | Wirtschaftsmächte, Energie, Parteien | passend zum Thema | `race`, `flap` |

Neues Konzept erfinden, wenn keins wirklich passt: Frag „Was würde ein Erklärvideo zu diesem Thema als durchgehendes Bild nehmen?“ und prüfe, ob das Objekt in **jedem** Abschnitt etwas Sinnvolles tun kann. Fehlt das passende Modell: `python engine/lib.py add POLYHAVEN_ID NAME --title "…" --topics "…"` (Poly Haven, CC0, kostenlos) oder ein Video als `clip` (Pexels). **Nie selbst zeichnen.**

### 2a. Bibliothek: echte 3D-Modelle (`"obj": "model"`, `"src": "lib:NAME"`)
Alle außer `herz` von Poly Haven (Fotoscans und Modelle von echten Gegenständen, Lizenz CC0). Jedes Modell hat eine gute Grundansicht, `rotY`, `rotX`, `zoom`, `fx`, `fy` im Deck gelten zusätzlich. Liste im Terminal: `python engine/lib.py`.

| src | Objekt | Themen |
|---|---|---|
| `lib:apple` | Apfel | Ernährung, Biologie, Newton, Gesundheit, Landwirtschaft |
| `lib:books` | Lexikon-Bücher | Bildung, Wissen, Literatur, Bibliothek, Schule |
| `lib:bottle` | Plastikkanister | Plastikmüll, Umwelt, Recycling, Konsum, Meer |
| `lib:bulb` | Glühbirne | Idee, Elektrizität, Erfindungen, Energie, Edison |
| `lib:bust` | Marmorbüste | Antike, Philosophie, Kunst, Renaissance, Biografie |
| `lib:camera` | Alte Kamera | Fotografie, Medien, Kunst, Journalismus, Erinnerung |
| `lib:circuit` | Platine | Informatik, Elektronik, Technik, Halbleiter, Computer |
| `lib:compass` | Kompass | Navigation, Entdeckungen, Orientierung, Entscheidung, Magnetismus |
| `lib:diya` | Messing-Diya | Religion, Hinduismus, Diwali, Licht, Kultur |
| `lib:elephant` | Holzelefant | Tiere, Afrika, Indien, Artenschutz, Kultur |
| `lib:gamepad` | Gamepad | Videospiele, Medien, Jugend, Unterhaltung, Digitalisierung |
| `lib:gasmask` | Gasmaske | Erster Weltkrieg, Chemie, Krieg, Luftverschmutzung, Schutz |
| `lib:herz` | Herz mit 15 Teilen, innen echt (Klappen, Kammern) | Biologie, Medizin, Kreislauf, Sport (BodyParts3D, CC BY 4.0, Quelle setzt die Engine selbst) |
| `lib:horse` | Pferdekopf-Skulptur | Kunst, Antike, Pferde, Skulptur, Mythologie |
| `lib:laptop` | Alter Laptop | Informatik, Internet, Digitalisierung, Computer, Technik |
| `lib:megaphone` | Megafon | Protest, Demokratie, Politik, Rhetorik, Kommunikation |
| `lib:microscope` | Mikroskop | Biologie, Zellen, Medizin, Forschung, Bakterien |
| `lib:moonrock` | Mondgestein | Raumfahrt, Mond, Geologie, Astronomie, Apollo |
| `lib:multimeter` | Messgerät | Physik, Elektrizität, Messen, Experiment, Technik |
| `lib:notebook` | Notizbuch | Tagebuch, Schreiben, Literatur, Notizen, Biografie |
| `lib:oillamp` | Öllampe | Aufklärung, Geschichte, Licht, Energie, Erfindungen |
| `lib:plant` | Topfpflanze | Photosynthese, Pflanzen, Biologie, Wachstum, Natur |
| `lib:register` | Registrierkasse | Wirtschaft, Handel, Konsum, Geld, Einzelhandel |
| `lib:shell` | Meeresschnecke | Meer, Biologie, Evolution, Ozean, Artenvielfalt |
| `lib:ship` | Segelschiff | Entdeckungen, Kolonialismus, Handel, Seefahrt, Frühe Neuzeit |
| `lib:spinningwheel` | Spinnrad | Industrialisierung, Handwerk, Textil, Arbeit, Wirtschaft |
| `lib:statue` | Gotische Statue | Mittelalter, Religion, Kirche, Kunst, Architektur |
| `lib:suitcase` | Koffer | Migration, Flucht, Reisen, Tourismus, Heimat |
| `lib:tv` | Röhrenfernseher | Medien, Fernsehen, Propaganda, Werbung, Nachkriegszeit |
| `lib:ukulele` | Ukulele | Musik, Kultur, Hawaii, Instrumente, Freizeit |
| `lib:vase` | Antike Vase | Antike, Griechenland, Kunst, Archäologie, Handwerk |
| `lib:watch` | Taschenuhr | Zeit, Geschichte, Industrialisierung, Pünktlichkeit, Physik |
| `earth` (eigenes obj) | Erde aus Satellitenbildern | Geografie, Länder, Migration, Handel, Klima, Raumfahrt (Texturen: Solar System Scope, CC BY 4.0) |

**Nichts dabei? Selbst bauen** (`JSON.md`, „3D-Baukasten“, am besten mit `"design": "modell"`). Was gut geht:

| Thema | Modell | Moment beim Klicken |
|---|---|---|
| Wie versteht eine KI Wörter? | Vektorraum (`kind: "vectors"`) | zwei Begriffe rein, dann einer, der nicht passt. Danach das Publikum Wörter rufen lassen |
| Neuronale Netze | `kind: "network"` | Signal läuft durch (`flow`) |
| Wasser, CO₂, Koffein | `kind: "molecule"` | Bindungen hervorheben |
| Akku, Motor, Lautsprecher, Kamera | Drehkörper, Rohre, Platten als Teile | aufschneiden, dann zerlegen |
| Erde, Vulkan, Boden, Gletscher | Schichten als `lathe` mit `arc: 270` oder ein Block mit `cut` | Schicht für Schicht mit `hl` |
| Zelle, Virus, Atom | durchsichtige Hülle (`glass`), innen Teile, `dots` für Ribosomen oder Proteine | Hülle weg mit `show`, ein Teil mit `focus` |
| Sonnensystem, Umlaufbahnen | Kugeln und `torus` | näher heran mit `focus` |
| Herz, Organe, Tiere, Menschen | nie selbst bauen, `lib:herz` oder eine `.glb` mit freier Lizenz | aufschneiden, Klappen beschriften |

### 2b. Durchgehendes Element ohne 3D-Modell (`JSON.md`, „Punkte, Linie, Flächen“)

| Wenn es geht um … | Element | So trägt es |
|---|---|---|
| viele Einzelne: Menschen, Stimmen, Geld, Fälle, Atome | `dots` | ein Punkt = einer. Sie zählen sich ab, bilden Säulen, Karte, Netz und werden am Ende wieder eins |
| Wahl, Abstimmung, Akten, Briefe | `dots` mit `look: "card"` | Zettel drehen sich beim Auszählen um und stapeln sich |
| Sprache, Musik, Lautstärke, Daten im Takt | `dots` mit `look: "bar"` | Balken bewegen sich wie eine Stimme und wachsen zum Diagramm zusammen |
| Sterne, Orientierung, Zusammenhänge | `dots` mit `look: "star"`, Form `stars` oder `net` | Sterne verbinden sich zu Bildern und Begriffen |
| Verlauf, Entscheidung, roter Faden, Argumentation | `line` | ein Faden wird Kurve, Waage, Zeitstrahl, Umriss, Knoten |
| Anteile, Vergleiche, Länder, Grundformen | `shapes` | eine Fläche teilt sich zur Torte, klappt zu Säulen auf, wird zum Land |
| Weg, Biografie, Reise, Projekt, Epoche | `road` | jede Folie ist eine Station, die Kamera fährt mit |
| Begriffe, Sprache, Philosophie, wenige Zahlen | `letters` | die Buchstaben einer Überschrift bauen die nächste, sonst fast nichts |

Der Folienaufbau darf und soll wechseln: `figure` (ganze Breite), `number` und `text` (Figur daneben), `question` (Figur darunter), dazwischen eine Folie nur mit Text. `pen` nur an der Stelle, um die es wirklich geht.

## 3. Styles: welcher wann

**Vorher prüfen, ob ein `design` besser passt** (`DESIGNS.md`): Designs unterscheiden sich im ganzen Aufbau. Ein Style ist mit `design` nur noch die Farbwelt, ohne `design` steht er für den klassischen Aufbau.

Erst Epoche und Fach, dann Stimmung. Styles verändern Farbe, Schrift, Hintergrund und das Studiolicht hinter dem Leitobjekt, nicht die Bewegung. Dunkle Styles (`museum`, `space`, `luxury`, `deco`, `neon`, `hud`) lassen 3D-Modelle am stärksten wirken, wie im Fotostudio. Jeder Style bringt einen Look für das Leitobjekt mit (Foto, Hologramm, Comic, Ton, Strich, flach; `JSON.md`, „Looks“).

| Style | Charakter | erste Wahl für |
|---|---|---|
| `swiss` | streng, sachlich, Rot-Akzent | Politik, Statistik, Architektur, Design |
| `editorial` | Magazin, elegant | Literatur, Gesellschaft, Kultur, Porträts |
| `datajournal` | Zahlen im Mittelpunkt | Wirtschaft, Wahlen, Umfragen, Klimadaten |
| `science` | Fachzeitschrift | Biologie, Chemie, Physik, Medizin |
| `mono` | Code, Logik | Informatik, KI, Mathematik |
| `terminal` | alter Bildschirm | Hacker, Computergeschichte, Cybersicherheit |
| `blueprint` | technischer Plan | Erfindungen, Ingenieurwesen, Architektur |
| `bauhaus` | geometrisch, 1920er | Kunst, Design, Moderne |
| `deco` | Schwarz und Gold | 1920er, Weimarer Republik, Gatsby, Kino |
| `newspaper` | Schlagzeile | Zeitgeschichte, Medien, Propaganda |
| `dossier` | Akte, Schreibmaschine | Kalter Krieg, Spionage, Kriminalfälle |
| `manuscript` | Pergament, Fraktur | Mittelalter, Reformation, Gutenberg |
| `museum` | dunkle Galerie | Kunstgeschichte, Antike, Archäologie |
| `zen` | Leerraum, Siegelrot | Japan, Philosophie, Religion |
| `botanical` | Salbei, Natur | Ökologie, Ernährung, Gesundheit |
| `pastel` | weich, freundlich | Psychologie, Soziales, jüngeres Publikum |
| `chalkboard` | Kreidetafel | Erklären, Mathe, Pädagogik |
| `kraft` | Packpapier, Marker | Protest, Umwelt, DIY, Bürgerrechte |
| `riso` | zwei Druckfarben | Jugendkultur, Musik, Kunst |
| `comic` | Pop-Art | Comics, Werbung, Popkultur |
| `retro70` | Orange, Braun | 70er, Musikgeschichte, Ölkrise |
| `neon` | Nacht, Leuchtfarben | Großstadt, 80er, Gaming |
| `space` | Weltraum | Astronomie, Raumfahrt, Zukunft |
| `hud` | Helm-Display wie Jarvis: Eckmarken, Gradskala, Hologramm-Objekt | KI, Robotik, Technik, Medizintechnik, Zukunft |
| `reise` | flache Illustration wie „Roadtrip“, sanfte Hügel, Objekt flach | Reisen, Geschichten, Biografien, Geografie, Fantasy |
| `sport` | Übertragung | Sport, Olympia, Rekorde |
| `luxury` | dunkel, Champagner | Mode, Marken, Kunstmarkt, Monarchie |
| `brutalist` | roh, Mono | Internet, Systemkritik, Architektur |

Kein Style passt wirklich? Kein Style, eigene Variablen in `NAME.css` (wie bisher). Ein Style ist ein Startpunkt, kein Zwang.

## 4. Effekte: Bedeutung statt Deko

| Aussage auf der Folie | Effekt |
|---|---|
| Irrtum → Korrektur, Mythos → Fakt | `type` mit `data-mode="strike"`, `mark` mit `strike` |
| Begriff wandelt sich, Wortgeschichte | `letters`, `words`, `slot` |
| Zahl wächst oder vergleicht | `roll`, `ring`, `meter`, `fill`, `waffle` |
| Rangfolge ändert sich | `race` |
| Anteil „x von 100“ | `waffle` |
| Datum, Ort, Wendepunkt | `calendar`, `flap`, `clock` |
| Geheimnis, Zensur, Beweis | `redact`, `stamp`, `scramble` |
| Abwägen, nacheinander betrachten | `focus`, `check`, `flip` |
| Zusammenhänge | `link`, Linien in `dots` |
| Bild analysieren | `lens`, `spot`, `pan`, `ping` |
| Vorher/Nachher, Damals/Heute | `compare`, `colorize`, `develop` |
| Zustand, Puls, Stress | `signal`, `meter` |
| Weg, Reise, Prozess auf Karte | `route`, `ping` |
| Kommunikation | `chat` |
| Anonymität, Überwachung | `pixel` |
| Zerbrechen, Neuordnung | `tiles` |

## 5. Layouts: feste Rezepte auf der 1920 × 1080-Bühne

Ränder links und rechts 170–200 px, oben 70 (Etikett), unten 1000 (Quelle). Innerhalb einer Präsentation **ein** Raster beibehalten (z. B. immer Textkante x = 200), aber die Komposition von Folie zu Folie wechseln. Nie zwei gleiche Layouts direkt hintereinander.

| # | Name | Aufbau (x, y in px) | wann |
|---|---|---|---|
| L1 | **Titel groß** | Überschrift 160–220 px bei x 200, y 330; Unterzeile darunter; Leitobjekt rechts (x 1300–1450) | Einstieg, Kapitelanfang |
| L2 | **Eine Zahl** | Zahl 260–320 px bei x 200, y 300 (`roll`/`fill`), eine Zeile Erklärung darunter, Quelle unten | Haken, Schlüsselfakt |
| L3 | **Links Text, rechts Objekt** | Text x 200–820, Objekt Mitte x ≈ 1350 | Standard-Erklärfolie |
| L4 | **Objekt groß, Text klein** | Objekt füllt die Mitte (Kamera nah), ein Satz unten links x 200, y 880 | Wow-Moment, Detail |
| L5 | **Vollbild-Bild** | Bild 0, 0, 1920 × 1080 mit `img-fade-bottom` oder `pan`; Text unten links auf ruhiger Fläche | Atmosphäre, Quelle zeigen |
| L6 | **Bild links, Text rechts** | Bild x 0–900 (randlos, `img-fade-right`), Text x 1020–1720 | Porträt, Ort |
| L7 | **Zweispaltig vergleichen** | zwei Blöcke x 200–880 und x 1040–1720, Trennlinie bei x 960, `focus` wechselt | Pro/Contra, damals/heute |
| L8 | **Drei nebeneinander** | drei Spalten à 460 px bei x 200, 730, 1260 (`flip`- oder `fan`-Karten) | Kategorien, Beispiele |
| L9 | **Zitat** | Zitat 64–80 px kursiv, x 300–1500, y 360; Urheber darunter rechts; großes Anführungszeichen in `--soft` | Stimme einer Person |
| L10 | **Frage** | Frage zentriert in einer Zeile 120 px, sonst leer; nächster Klick beantwortet | Neugier wecken |
| L11 | **Diagramm groß** | Diagramm x 200–1720, y 260–900; Überschrift als Aussage („Kohle halbiert sich“), nicht als Thema | Daten |
| L12 | **Karte** | Karte/Globus rechts oder mittig, Beschriftungen per `ping`; Text links knapp | Geografie |
| L13 | **Netz** | Begriffe auf einem Kreis oder in Lagen, `link`; Fokusbegriff in der Mitte | Zusammenhänge |
| L14 | **Liste mit Fokus** | 3–4 Punkte links (`focus`/`check`), rechts reagiert das Leitobjekt | Abwägen, Schritte |
| L15 | **Schritt-Zoom** | ein Bild, Kamera oder `lens` fährt pro Klick zu einem Detail | Bildanalyse |
| L16 | **Zeit-Achse ohne Zeitstrahl** | ein Objekt wechselt pro Klick (Kalender, Uhr, Kerze), Ereignis daneben | Chronologie |
| L17 | **Chat/Handy** | `img-phone` oder `chat` mittig-rechts, links eine Zeile Einordnung | Medien, Dialog |
| L18 | **Asymmetrisch** | Überschrift oben links sehr groß angeschnitten, Inhalt unten rechts | Spannung, Kapitelwechsel |
| L19 | **Leere Bühne** | nur das Leitobjekt in Bewegung, kein Text | Übergang, Pause, Spannung |
| L20 | **Fazit-Echo** | Layout und Objektzustand der Einstiegsfolie wiederholen, verwandelt | Schluss, Rückbezug |

## 6. Rezepte (fertige Kombinationen zum Abwandeln)

Leitobjekte nur aus der Bibliothek (`lib:NAME`, Abschnitt 2a) oder dem 3D-Baukasten, die Erde (`earth`) oder ein echtes Video (`clip`).

- **Kalter Krieg (Geschichte)**: `dossier` · `lib:camera` (Spionage, dreht sich zur Linse) · `redact` + `stamp` + `calendar` · Bilder `img-mono img-grain` · Layouts L1, L5, L16, L7.
- **Klimawandel (Erdkunde)**: `datajournal` · `earth` (dreht sich zu betroffenen Regionen, `night` für Energieverbrauch) · `race` + `ring` + `compare` · Bilder `img-round` · L2, L11, L12, L20.
- **Künstliche Intelligenz (Informatik)**: `mono` · `lib:circuit` (Platine, `wire` als Röntgen-Blick, nah heran an den Chip) · `scramble` + `words` + `meter` · L3, L13, L10.
- **Gedichtanalyse (Deutsch/Englisch)**: `editorial` · `lib:notebook` oder `lib:books` · `mark` + `write` + `focus` · L9, L14, L4.
- **Weimarer Republik**: `deco` · `lib:megaphone` (Propaganda, Massenmedien) · `calendar` + `flap` · Bilder `img-sepia img-vignette` · L1, L6, L16.
- **Zelle und Mikroskopie (Biologie)**: `science` · `lib:microscope` (zoomt aufs Objektiv) · `signal` + `meter` + `lens` · L3, L4, L11.
- **Social Media und Jugend (Ethik/Englisch)**: `riso` oder `pastel` · `lib:laptop` oder `lib:gamepad` · `chat` + `waffle` + `glitch` (einmal) · L17, L2, L7.
- **Industrialisierung**: `newspaper` oder `blueprint` · `lib:spinningwheel` (Handarbeit), Wendepunkt: Verwandlung per `src` in eine Maschine, wenn ein passendes Modell geholt wurde · `race` + `colorize` · L5, L11, L13.
- **Reformation**: `manuscript` · `lib:books` (Buchdruck, die Kamera fährt an den Buchrücken entlang) · `type` mit `strike` + `stamp` · L1, L9, L14.
- **Raumfahrt**: `space` · `earth` (Bahnen als `arcs`) oder `lib:moonrock` · `roll` + `clock` + `route` · Ebene `field` · L4, L2, L19.

## 7. Prüfen der Auswahl (vor dem Bauen, eine Minute)

1. Kann ich das Konzept in zwei Sätzen sagen, und kommt das Leitobjekt auf jeder Folie sinnvoll vor?
2. Hat jeder gewählte Effekt eine Bedeutung aus Abschnitt 4?
3. Passen Style, Effekte und Bild-Look in dieselbe Welt?
4. Sind es höchstens 3 Effekte und 1 Bild-Look?
5. Wechseln die Layouts, ohne das Raster zu brechen?
6. Würde dieses Deck neben den Beispiel-Decks eigenständig aussehen?
7. Ist das Leitobjekt echt (Bibliothek, Erde, Video) und nirgends selbst gezeichnet?

## 8. Klassischer Weg: Darstellung, Klick-Techniken, Stolpersteine

| Inhalt | Darstellung |
|---|---|
| Mengen, Menschen, Anteile von Gruppen | `dots`: Einheiten mit `r0` (Fläche passt zur Menge), verschmelzen und teilen |
| Teil vom Ganzen | `shapes`: `K.pieShapes` → `K.barShapes` (gleiche keys) |
| Verlauf über Zeit | `shapes` mit `open: true` und `K.chart`, oder `thread`. Keine Zeitstrahl-Optik |
| Ort, Land, Region | `K.geo` mit echten Koordinaten → `dots` (`K.inside`) oder `shapes` (`pg`) |
| Weg, Prozess, Ursache → Wirkung | `thread`, Linien zwischen `dots`-Einheiten |
| Beziehungen, Netzwerk | `dots` mit `lines` |
| Atmosphäre, Tiefe | `field` und `camera` |
| Schlüsselbegriff, der wiederkehrt | `data-id`: wandert und verwandelt sich |
| Thema mit einem typischen Gegenstand | Leitobjekt `model` mit `lib:NAME` (echtes 3D-Modell) |
| Aufbau, Innenleben, Schichten, „wie funktioniert …“ | 3D-Baukasten: Modell für das Thema bauen, aufschneiden, zerlegen, beschriften |
| Bedeutung, Ähnlichkeit von Wörtern, KI-Sprachmodelle | Vektorraum (`kind: "vectors"`), Wörter live eingeben |
| Land, Region, Weltgeschichte | Leitobjekt `earth` (dreht sich zum Land, hebt es hervor) |
| Irrtum → Korrektur, Begriff wandelt sich | `data-fx="type"` mit `data-mode="strike"`, `data-fx="letters"` |
| Zahl wächst, Ort oder Jahr wechselt | `data-fx="roll"`, `data-fx="flap"` |
| Frage → Antwort, Detail zeigen | `data-fx="flip"`, `data-fx="spot"` |

Die sechs Klick-Techniken aus DESIGN.md:
1. **Daneben aufbauen:** neue Einheiten oder Flächen mit `from` lösen sich vom Bestehenden.
2. **Platz machen und neu skalieren:** gleiche keys, neue Lage und Größe pro Klick (`k => ...`).
3. **Verwandeln:** dieselben Daten als Raster, Ring, Balken oder Torte.
4. **Hineinzoomen:** `camera` pro Klick, der Rest wird blass (`a`).
5. **Anmerkung einzeichnen:** `.draw`-Pfade in `data-step`, Linien in `dots`, Faden-Stücke.
6. **Fokus wechseln:** Fokusfarbe auf einem Element, Grau auf dem Rest, beim Klick tauschen.

**Gestaltung**
- **Farben:** Hintergrund, Textfarbe, ein bis zwei Akzente, dazu ein Grau für alles Zurückgenommene. Ruhig, nie grell. Abgeleitet aus der Stimmung des Themas, nicht jedes Mal Blau auf Weiß. Gleiche Farbe = gleiche Bedeutung, durch die ganze Präsentation.
- **Hintergrund:** hell, dunkel oder farbig, passend zum Konzept.
- **Bilder:** Ein Look für alle Bilder (`img-*` aus `looks.css`, z. B. alle `img-duotone` oder alle `img-mono img-grain`). Uneinheitlich behandelte Bilder sind das deutlichste Vorlagen-Zeichen.
- **Schriften:** Eine charaktervolle Überschriften-Schrift plus eine ruhige Text-Schrift aus der Tabelle in ENGINE.md (`references/schriften.jpg` zeigt die ersten 33, dazu neu: `atkinson`, `news`, `archivo`, `plexmono`). Wähle nach Thema und Epoche: `garamond`/`playfair` für Religion, Literatur, Geschichte; `fraktur` für Gutenberg und Mittelalter (nur kurze Titel); `roman` für die Antike; `typewriter` für Akten und Zeitgeschichte; `chalk` für Schule; `pixel`/`terminal` für Computer; `wide` für Technik und Raumfahrt; `arabic` für arabische Zitate. Schriften mit „nur groß“ nie für Fließtext. Nicht immer `display` und `body` nehmen: Das ist der Standard und wird schnell zum Einheitslook.
- **Größen:**
  - Überschriften 110–200 px, Schlüsselzahlen bis 300 px
  - Beschriftungen 36–56 px, Text mindestens 30 px
  - Quellen 22 px
- **Raster:** großzügige Ränder (links und rechts etwa 150–200 px), wenige feste Kanten, an denen alles ausgerichtet ist.

**Stolpersteine**
- **`dots`:** `n` ist fest für die ganze Präsentation, jede Einheit braucht mindestens ein Teilchen. Gut sind 200–600, fürs iPad höchstens etwa 800.
- **`thread`:** 1200–2000 Punkte. Stücke in Zeichenreihenfolge, Verbindungsstücke `'pale'`. Verbindungen nicht durch Text führen.
- **`shapes`:** Gleicher key = Verwandlung. Mehr als etwa 40 Flächen gleichzeitig wird unruhig.
- **Text:** Ohne `data-in` springt er sofort herein. Gib jedem Text ein `data-in` mit 100–300 ms Abstand. Text gehört ins HTML, nie auf die Zeichenfläche: So bleibt er scharf und die Prüfung sieht ihn.
- **Leitobjekt:** Es darf Text nie verdecken. Plane seinen Platz pro Folie (meist rechte Hälfte, x 1250–1400) und schieb es kleiner an den Rand, wenn eine Folie Platz braucht. Das Studiolicht dahinter bringt der Style mit. Prüfe es mit `check.py --mid` auch mitten in der Bewegung.
- **Effekte (`data-fx`):** Ein Effekt-Element mit `data-in` braucht keinen weiteren Text daneben im selben Element. `flip` braucht feste Breite und Höhe. Das Spotlight dunkelt auch den Text ab: Lass den Satz, über den du sprichst, im Licht, oder setz das Licht erst, wenn der Text gelesen ist.
- **Neue Effekte (`fx2.js`):** Bild-, Daten- und SVG-Effekte brauchen feste Breite und Höhe. `lens`-Koordinaten sind Pixel **im Element**, nicht auf der Bühne. `signal` und `ping` bewegen sich dauerhaft: höchstens eins pro Folie. `glitch`, `stamp`, `tiles`, `neon` nur an Wendepunkten. `race`-, `waffle`- und Zahlen-Effekte zeigen nur belegte Werte (Quellenzeile!).
- **Gezeichnete Leitobjekte (`objects.js`, `objects2.js`):** nicht mehr verwenden, nur noch für alte Decks da. Bibliothek, Erde oder Video nehmen.
