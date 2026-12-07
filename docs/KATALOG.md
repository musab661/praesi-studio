# Katalog: welcher Baustein wofür

Die Engine hat jetzt weit über 100 Bausteine. Das ist nur dann ein Vorteil, wenn pro Präsentation **wenige, passende** gewählt werden. Diese Datei sagt, wie. Technische Details stehen in `ENGINE.md`, der Geschmack in `DESIGN.md` (der hat Vorrang).

## 1. Auswahl in fünf Schritten (Reihenfolge einhalten)

1. **Kernbild finden** (Abschnitt 2): Welches Bild steckt im Inhalt? Daraus folgt das Konzept und meist schon das Leitobjekt.
2. **Style wählen** (Abschnitt 3): nach Epoche, Fach und Stimmung, nicht nach Lieblingsfarbe. Danach höchstens `--accent` und ein, zwei Farben im Deck-CSS anpassen.
3. **Leitobjekt wählen**: genau eins. Fertig (`book`, `helix`, `globe`, `scale`, `tree`, `hourglass`, dazu die 19 aus `objects2.js`) oder eigenes `draw`.
4. **Effekte wählen**: zwei bis drei Effekte, die eine Bedeutung tragen (Abschnitt 4). Jeder darf mehrmals vorkommen, aber nicht jeder auf jeder Folie.
5. **Layouts pro Folie** (Abschnitt 5): Abwechslung, aber ein festes Raster für die ganze Präsentation.

### Mengen-Regeln (gegen Überladung)
| Was | pro Präsentation |
|---|---|
| Style | 1 |
| Leitobjekt | 1 (immer sichtbar oder geparkt am Rand, nie zwei aufwendige gleichzeitig) |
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

Ein Konzept ist ein Bild, das sich durch die ganze Präsentation verwandelt und dabei den Inhalt erklärt. Die Liste ist ein Startpunkt, kein Menü zum Abhaken: Kombinieren und Abwandeln ist erwünscht. Spalte „Bausteine“ = guter Startpunkt in der Engine.

| # | Kernbild | passt zu | Bausteine |
|---|---|---|---|
| 1 | **Pegel steigt**: ein Gefäß füllt sich Folie für Folie | Klima, Schulden, Ressourcen, Druck, Wartezeit | `vessel`, `fill`, `thermo` |
| 2 | **Kettenreaktion**: Steine fallen, jede Ursache stößt die nächste an | Geschichte (Weltkriege), Finanzkrise, Ökosysteme | `domino`, `link`, `thread` |
| 3 | **Aufstieg**: ein Weg führt auf einen Gipfel, jede Etappe ein Abschnitt | Biografie, Karriere, Projekt, Lernziel | `mountain`, `route` |
| 4 | **Maschine**: Zahnräder greifen ineinander, eines blockiert | Wirtschaftskreislauf, Staat, Körper, Lieferkette | `gears`, `link`, `focus` |
| 5 | **Akte öffnet sich**: Beweise werden aufgedeckt und gestempelt | Kalter Krieg, Kriminalfall, Skandal, Justiz | `book` (Akte) oder eigenes Objekt, `redact`, `stamp`, `type` |
| 6 | **Zeitmaschine**: ein Kalender reißt Blätter ab, Bilder werden farbig | Zeitgeschichte, Vorher/Nachher, Wandel einer Stadt | `calendar`, `colorize`, `compare`, `hourglass` |
| 7 | **Ein Licht geht an**: eine Idee leuchtet auf, wird heller, flackert | Erfindungen, Aufklärung, Wissenschaft, Innovation | `bulb`, `spot` |
| 8 | **Start**: eine Rakete zündet, steigt, wirft Ballast ab | Raumfahrt, Start-ups, Wachstum, Ehrgeiz | `rocket`, `roll`, `field` |
| 9 | **Waage kippt**: Argumente fallen in die Schalen | Ethik, Pro/Contra, Gerichtsurteile, Abwägungen | `scale`, `focus`, `mark` |
| 10 | **Kompass dreht**: Orientierung ändert sich mit jeder Entdeckung | Entdeckungsreisen, Werte, Berufswahl, Politik-Richtungen | `compass`, `globe`, `route` |
| 11 | **Kette bricht**: ein Glied nach dem anderen gibt nach | Sklaverei, Befreiung, Mauerfall, Lieferketten | `chain`, `stamp`, `calendar` |
| 12 | **Atom im Kern**: vom Ganzen ins Innerste und wieder zurück | Chemie, Kernkraft, Physik, „was hält die Welt zusammen“ | `atom`, `camera`-Zoom, `lens` |
| 13 | **Stadt wächst**: Häuser steigen, Lichter gehen an | Urbanisierung, Industrialisierung, Wohnungsnot | `skyline`, `race`, `pan` |
| 14 | **Münzstapel**: Geld häuft sich ungleich an | Ungleichheit, Steuern, Inflation, Taschengeld | `coins`, `waffle`, `dots` mit `r0` |
| 15 | **Herzschlag**: Tempo zeigt Zustand (ruhig, Stress, Stillstand) | Medizin, Sport, Krisen, Emotionen in Literatur | `heart`, `signal`, `meter` |
| 16 | **Wetterlage**: die Wolke wird dunkler, es regnet, Sonne kommt | Stimmung, Klima, Konjunktur, Romanhandlung | `cloud`, `thermo` |
| 17 | **Kerze brennt herunter**: Zeit läuft ab, Erinnerung bleibt | Gedenken, Religion, Fristen, Vergänglichkeit | `candle`, `clock`, `write` |
| 18 | **Batterie leert sich**: Kraft geht aus und wird neu geladen | Energiewende, Burn-out, Schlaf, E-Mobilität | `battery`, `meter`, `ring` |
| 19 | **Schloss und Schlüssel**: etwas wird geschützt oder geknackt | Datenschutz, Verschlüsselung, Freiheit, Geheimnis | `lock`, `scramble`, `pixel` |
| 20 | **Feder schreibt Geschichte**: Zeilen entstehen, Wörter werden gestrichen | Verfassung, Literatur, Verträge, Briefe | `quill`, `type` mit `strike`, `write`, `mark` |
| 21 | **Sonnensystem**: Dinge kreisen um ein Zentrum, das Zentrum wechselt | Weltbild (geo/helio), Machtzentren, Ego, Abhängigkeit | `orbit`, `focus` |
| 22 | **Chatverlauf**: die Geschichte erzählt sich in Nachrichten | Social Media, Mobbing, Fake News, Dialog im Drama | `chat`, `glitch`, `img-phone` |
| 23 | **Schwarzweiß wird Farbe**: das Damals bekommt Gegenwart | Geschichte trifft Heute, Restaurierung, Erinnerung | `colorize`, `develop`, `img-sepia` |
| 24 | **Lupe auf das Detail**: ein großes Bild, Klick für Klick ein Detail | Kunstwerk, Karte, Foto, Quelle analysieren | `lens`, `spot`, `pan`, `ping` |
| 25 | **Netz knüpft sich**: Begriffe verbinden sich zu einem System | Ökologie, Ursachen eines Konflikts, Begriffsklärung | `link`, `dots` mit `lines` |
| 26 | **Wörter wandern**: Satzbau und Bedeutung verschieben sich | Sprache, Grammatik, Rhetorik, Propaganda | `words`, `letters`, `slot` |
| 27 | **Strichliste**: zählen macht Ausmaß greifbar | Opferzahlen (respektvoll), Tage, Stimmen, Rekorde | `tally`, `waffle`, `roll` |
| 28 | **Zerfall und Zusammensetzen**: ein Bild zerbricht und ordnet sich neu | Krise, Revolution, Identität, Puzzle eines Rätsels | `tiles`, `shapes` |
| 29 | **Rennen**: Akteure überholen sich über die Zeit | Wirtschaftsmächte, Energiequellen, Sport, Parteien | `race`, `flap`, `clock` |
| 30 | **Wachstum**: aus einem Samen wird ein Baum, Herbst, Wurzeln | Evolution, Familie, Nachhaltigkeit, Bildung | `tree`, `thread` |
| 31 | **Globale Ströme**: Bögen zwischen Orten, Länder leuchten auf | Migration, Handel, Pandemie, Kolonialismus | `globe`, `route`, `ping` |
| 32 | **Erbgut**: ein Strang dreht sich, öffnet sich, mutiert | Genetik, Medizin, Herkunft, Identität | `helix`, `scramble` (Basenfolge) |

Neues Konzept erfinden, wenn keins wirklich passt: Frag „Was würde ein Erklärvideo zu diesem Thema als durchgehendes Bild nehmen?“ und prüfe, ob das Bild sich in **jedem** Abschnitt sinnvoll verwandeln kann. Ein eigenes Objekt mit `draw` ist ausdrücklich erlaubt.

## 3. Styles: welcher wann

Erst Epoche und Fach, dann Stimmung. Styles verändern Farbe, Schrift und Hintergrund, nicht die Bewegung.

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

- **Kalter Krieg (Geschichte)**: `dossier` · Leitobjekt eigene Akte oder `book` mit `cover` in Manila · `redact` + `stamp` + `calendar` · Bilder `img-mono img-grain` · Layouts L1, L5, L16, L7.
- **Klimawandel (Erdkunde)**: `datajournal` · `vessel` (Meeresspiegel) oder `thermo` · `race` + `ring` + `compare` · Bilder `img-round` · L2, L11, L12, L20.
- **Künstliche Intelligenz (Informatik)**: `mono` · eigenes Objekt (neuronales Netz aus `dots` mit `lines`) · `scramble` + `words` + `meter` · L3, L13, L10.
- **Gedichtanalyse (Deutsch/Englisch)**: `editorial` · `quill` · `mark` + `write` + `focus` · L9, L14, L4.
- **Weimarer Republik**: `deco` · `scale` (Kräfte) oder `domino` (Weg in die Diktatur) · `calendar` + `flap` · Bilder `img-sepia img-vignette` · L1, L6, L16.
- **Herz-Kreislauf (Biologie)**: `science` · `heart` · `signal` + `meter` + `lens` · L3, L4, L11.
- **Social Media und Jugend (Ethik/Englisch)**: `riso` oder `pastel` · Handy als eigenes Objekt oder `img-phone` · `chat` + `waffle` + `glitch` (einmal) · L17, L2, L7.
- **Industrialisierung**: `newspaper` oder `blueprint` · `gears` oder `skyline` · `race` + `colorize` · L5, L11, L13.
- **Reformation**: `manuscript` · `book` · `type` mit `strike` + `stamp` · L1, L9, L14.
- **Raumfahrt**: `space` · `rocket` oder `orbit` · `roll` + `clock` + `route` · Ebene `field` · L4, L2, L19.

## 7. Prüfen der Auswahl (vor dem Bauen, eine Minute)

1. Kann ich das Konzept in zwei Sätzen sagen, und kommt das Leitobjekt auf jeder Folie sinnvoll vor?
2. Hat jeder gewählte Effekt eine Bedeutung aus Abschnitt 4?
3. Passen Style, Effekte und Bild-Look in dieselbe Welt?
4. Sind es höchstens 3 Effekte und 1 Bild-Look?
5. Wechseln die Layouts, ohne das Raster zu brechen?
6. Würde dieses Deck neben den Beispiel-Decks eigenständig aussehen?
