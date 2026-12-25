---
name: praesi-studio
description: Baut aus nur einem Thema eine komplette, animierte Präsentation mit eigenem Konzept. Recherchiert Fakten mit Quellen passend zum Anlass (oder nutzt mitgegebene Quellen), entscheidet Design und Klick-Aufbau selbst, schreibt Sprechtext (Stichpunkte und ausformuliert) und Rückfragen, baut eine offline lauffähige HTML-Präsentation mit Publikums- und Referentenansicht (für die Praesi-iPad-App, AirPlay, Browser) und Quellenverzeichnis als letzter Folie, prüft sie automatisch per Screenshot und liefert ein PDF für die Lehrkraft. Immer verwenden, wenn jemand eine Präsentation, ein Referat, eine GFS, einen Vortrag, Folien, slides, a presentation oder a talk zu einem Thema möchte, auch wenn nur das Thema genannt wird ("mach mir was zu X für Englisch"), und wenn eine Präsentation aus engine/decks/ verbessert oder neu gestaltet werden soll. Nicht verwenden, wenn ausdrücklich eine PowerPoint-Datei (.pptx) verlangt wird.
---

# Praesi Studio

Aus einem Thema entsteht die bestmögliche Präsentation, ohne Rückfragen zum Stil. Du entscheidest Konzept, Design und Klick-Aufbau selbst. Maßstab ist `DESIGN.md`, der Geschmack der Person, die du unterstützt. Sie hat diese Regeln Schritt für Schritt beigebracht. Wo diese Anleitung und `DESIGN.md` sich widersprechen, gilt `DESIGN.md`.

Das Ergebnis soll nie nach Vorlage oder KI aussehen. Darum steckt der größte Teil der Arbeit nicht im Code, sondern in der Idee (Schritt 4) und im kritischen Prüfen (Schritt 8).

## 0. Arbeitsumgebung

1. **Projekt suchen.** Gibt es im aktuellen Ordner, einem Elternordner oder unter `%USERPROFILE%\Desktop\praesi-studio` die Dateien `engine/build.py` und `docs/DESIGN.md`? Dann arbeite direkt dort. Die Dateien im Projekt sind die neuesten.
2. **Sonst Kopie anlegen:** `scripts/engine/` aus diesem Skill-Ordner nach `praesi/engine/` in einen beschreibbaren Arbeitsordner kopieren (auf claude.ai z. B. `/home/claude/praesi/engine/`, nicht in den Ausgabeordner). Liegt dort `paket.json`, stecken `designs/`, `styles/` und die Schriften darin: `build.py` packt sie beim ersten Aufruf von selbst aus. Doku dann aus `references/`. Dateien, die die Person hochgeladen hat (z. B. Quellen als PDF), liegen auf claude.ai unter `/mnt/user-data/uploads/`.
3. **Lesen, bevor du anfängst:** `DESIGN.md` komplett, dann `JSON.md` (das Format, in dem du die Präsentation schreibst: Vorlagen, Felder, Leitobjekt), dann `KATALOG.md` Abschnitte 1–4 (Konzepte, Styles, Effekte, Mengen-Regeln) und das Beispiel `vorlagen.json` (`engine/decks/` im Projekt, sonst `references/beispiele/`). Dazu `references/styles.jpg` (alle 26 Styles) und in `KATALOG.md` Abschnitt 2a (die Modell-Bibliothek). **`ENGINE.md` nicht komplett lesen**, nur gezielt die Effekte nachschlagen, die du nutzt. Das spart viel Zeit.
4. **Werkzeuge:** Python 3 (nur Standardbibliothek). Für die automatische Prüfung Microsoft Edge, Google Chrome oder Chromium. `check.py` sucht selbst (feste Pfade, `PATH`, Playwright- und Puppeteer-Ordner, `PLAYWRIGHT_BROWSERS_PATH`); eigener Pfad über die Umgebungsvariable `BROWSER`. Installiere nichts, was Geld kosten könnte.
   - **Kein Browser gefunden** (z. B. auf claude.ai): einmal `pip install playwright` und `python -m playwright install --with-deps chromium` versuchen. Das ist kostenlos, kann aber am gesperrten Netz scheitern.
   - **Klappt auch das nicht:** Präsentation trotzdem bauen und liefern (`build.py` braucht keinen Browser). Code und Layout besonders sorgfältig prüfen, die Quellen-Datei selbst aus `sources` schreiben und ehrlich sagen, dass keine Bilder geprüft wurden und das PDF fehlt. Das PDF entsteht dann später am PC: HTML-Datei nach `decks/` legen, `python engine/check.py NAME --pdf`.

## 1. Auftrag verstehen

Eingaben: Thema. Optional: Vorgaben der Lehrkraft, Material und Quellen (Dateien, Links, Texte), Partner, Dauer, Sprache, Fach, Anlass.

Fehlt etwas, nimm diese Standards und frag nicht nach:
- **Dauer:** 10 Minuten
- **Zielgruppe:** Oberstufen-Kurs plus Lehrkraft
- **Partner:** keine
- **Sprache:** aus dem Auftrag ableiten. Ist es Englischunterricht oder ein englisches Thema, dann Englisch auf LK-Niveau, ohne Aussprachehilfen (DESIGN.md).
- **Quellen-Stufe:** aus Fach und Anlass ableiten (Tabelle in Schritt 2). Sprachfach → `web`, Sachfach → `mixed`.

Frag höchstens einmal, alles gebündelt in einer kurzen Nachricht, und nur nach Dingen, die du wirklich nicht selbst entscheiden kannst:
- Die Sprache ist unklar und lässt sich nicht ableiten.
- Vorgaben der Lehrkraft werden erwähnt, aber nicht genannt.
- Partner werden erwähnt, aber ihre Namen fehlen.

## 2. Recherche mit Quellen

Fakten sind das Fundament. Eine erfundene Zahl macht die ganze Präsentation angreifbar, und die Person steht damit vor der Klasse.

**Quellen passend zum Anlass.** Die Quellen sollen zum Anlass passen, nicht möglichst wissenschaftlich klingen. Eine Englisch-Präsentation mit Fachaufsätzen und Büchern wirkt fremd und ist für Mitschüler und Lehrkraft schwer nachzuprüfen. Lege die Stufe fest und trag sie als `sourceLevel` ins DECK ein:

| Stufe | Anlass | Quellen |
|---|---|---|
| `web` | Sprachfächer (Englisch, Französisch, Spanisch, Deutsch …), allgemeine Themen, kurze Referate, Mittelstufe | seriöse Internetquellen: Nachrichtenseiten, offizielle Seiten von Behörden, Organisationen, Museen und Firmen, Online-Lexika. Keine wissenschaftlichen Arbeiten, keine Bücher. Möglichst in der Sprache der Präsentation. |
| `mixed` | Sachfach-Referat in der Oberstufe (Geschichte, Biologie, Erdkunde, Politik, Informatik …), GFS | wie `web`, dazu amtliche Statistik und Fachportale (z. B. Destatis, Eurostat, bpb). Ein Buch oder eine Studie nur, wenn sie zentral ist. |
| `academic` | Seminarkurs, Facharbeit, Wettbewerb, Uni, oder ausdrücklich „wissenschaftlich“ verlangt | Fachliteratur, Studien, Bücher; Webseiten nur von Institutionen. |

Im Zweifel die einfachere Stufe. `academic` nur, wenn der Anlass es klar verlangt.

**Mitgegebene Quellen haben Vorrang.** Gibt die Person Links, Dateien, Texte oder Buchtitel mit:
- Sie sind die Grundlage. Lies sie zuerst und nimm die Fakten vorrangig daraus.
- Sie kommen vollständig ins Verzeichnis, mit `given: true`, auch wenn sie nicht zur Stufe passen.
- Ergänze eigene Quellen nur für Aussagen, die sonst unbelegt wären, passend zur Stufe. Nenne in der Antwort, welche du ergänzt hast.
- „Nur meine Quellen“ heißt: nichts ergänzen. Was sich damit nicht belegen lässt, fällt weg.
- Lässt sich eine Quelle nicht öffnen (Bezahlschranke, gesperrt), sag das und arbeite mit dem, was die Person dazu geschrieben hat.

**Arbeitsweise:**
- Suche im Web, wenn das möglich ist. Jede Quelle, die ins Verzeichnis kommt, hast du selbst geöffnet. Titel, Herausgeber, Autor, Datum und Link übernimmst du genau so, wie sie auf der Seite stehen. Nie einen Link raten oder zusammensetzen. Abrufdatum (`accessed`) ist der Tag der Recherche.
- Wikipedia nur zur Orientierung, nicht ins Verzeichnis, außer die Person erlaubt es.
- Prüfe, wie aktuell die Daten sind (heutiges Datum beachten), und nenne das Jahr der Daten.
- Führe eine Faktenliste: Aussage, Zahl, Quelle. Jede Zahl und jedes Zitat auf einer Folie bekommt eine kurze Quellenzeile (`.src`, z. B. „Quelle: Destatis, 2025“). Sie nennt den Herausgeber oder das `short` eines Eintrags im Verzeichnis.
- Nie Zahlen, Zitate, Datenreihen oder Karten-Umrisse erfinden. Was du nicht belegen kannst, lässt du weg oder kennzeichnest es klar als Schätzung mit Quelle.
- Politische oder umstrittene Themen: Argumente beider Seiten, neutrale Sprache, keine eigene Wertung.
- Ohne Webzugang: Sag das, arbeite mit dem Material und gesichertem Wissen und markiere, was die Person nachprüfen sollte.

## 3. Geschichte

- **Kernbotschaft in einem Satz:** Was soll das Publikum am Ende behalten?
- **Aufbau:**
  1. **Impuls vor dem Titel**, wenn es ein echtes Fundstück gibt (Foto, Zitat, Karikatur, eine überraschende Zahl mit Quelle): zuerst zeigen, kommentarlos, erst danach der Titel. Sonst Einstieg mit Haken (überraschende Zahl, Frage, Gegensatz), nie „Today I'm going to talk about“.
  2. **Titel** mit dem Rahmen (Fach, Kursthema oder Anlass), der im Fazit wiederkommt.
  3. Gliederung nur, wenn sie hilft, und dann nur mit Themenbereichen, nie mit den Titeln einzelner Folien.
  4. 3–5 Abschnitte, die aufeinander aufbauen. **Fachbegriffe** dort erklären, wo sie zum ersten Mal vorkommen: was der Begriff bedeutet, woher er stammt und warum er hier gebraucht wird. Ein Begriff, der nur genannt wird, ist ein Fehler.
  5. **Ein Moment zum Mitmachen in der Mitte:** eine echte Schätzfrage mit überraschender Auflösung (A, B oder C per Handzeichen; Vorlage `question`, Auflösung danach als `number` mit `fx: "roll"`), nicht „Wer von euch kennt …?“. Im Sprechtext Zeit fürs Abstimmen einplanen (`@10`).
  6. **Fazit:** drei Kernsätze, der letzte führt zum Einstieg oder zum Rahmen zurück.
  7. **Quellen vor der Diskussion:** Keine leere „Danke“-Folie. Danach kommt nur noch das Quellenverzeichnis, dort bedankt man sich und nimmt Fragen an. Die Referentenansicht zeigt dort die Rückfragen des Decks als Karten.
- **Zeit:** Gesprochen werden etwa 120 Wörter pro Minute, in einer Fremdsprache eher 110. Gesamter Sprechtext ≈ Dauer × 115 Wörter. Ein Klick-Zustand trägt meist 20–60 Sekunden. Für 10 Minuten sind das grob 15–25 Zustände. Plane auf die Zielzeit, nicht darunter: Kürzbare Sätze und Zusätze (`~`, `+`, Abschnitt 7) geben Luft nach beiden Seiten.

## 4. Konzept: die eine Idee, die alles trägt

DESIGN.md verlangt für jede Präsentation ein eigenes Konzept: ein Element, das sich durch die ganze Präsentation zieht und sich verwandelt. Bewegung, die etwas bedeutet. Nichts, was aus dem Nichts erscheint. Das ist der Unterschied zwischen „schön animiert“ und „man versteht es sofort“.

So kommst du dahin:
1. **Mindestens fünf Ideen sammeln**, abgeleitet aus der Bedeutung des Themas: Welches Bild steckt im Inhalt? Nimm die Konzept-Tabelle in `KATALOG.md` (32 Kernbilder) als Startpunkt und denk auch eigene. Beispiele: Wanderung → Ströme; Ungleichheit → ungleich große Haufen; Wahl → Karte, die zu Anteilen zerfällt; Klima → steigender Pegel; Entwicklung einer Idee → Faden; Spannung zwischen zwei Seiten → zwei Pole, die Punkte anziehen.
2. **Aussortieren:**
   - Dekoration: ein Element wandert herum, ohne etwas zu zeigen
   - Generisches: Zeitstrahl, Aufzählungen, Icon-Raster, zentrierter Titel mit Stichpunkten
   - Kopien früherer Konzepte (Punkte, Sternbild, Roadtrip, Schrift, Roter Faden). Sie sind nur Beispiele.
3. **Wählen,** bei welcher Idee das Bild selbst den Inhalt erklärt. Schreib sie in zwei Sätzen ins Feld `concept` der JSON-Datei.
4. **Leitobjekt wählen (DESIGN.md):** ein Gegenstand, der zum Thema passt und durch die ganze Präsentation da ist und mitspielt (`JSON.md`):
   - `model` mit einem beliebigen 3D-Modell (`.glb`): aus der Bibliothek `"src": "lib:NAME"` (Liste in `KATALOG.md` 2a oder `python engine/lib.py`), eine eigene Datei in `media` oder direkt eine Adresse `"src": "https://…/modell.glb"` (wird beim Bauen eingebettet).
   - `model` mit einem **selbst gebauten Modell** (`"src": "bau:NAME"`, `JSON.md` Abschnitt „3D-Baukasten“, Ideen in `KATALOG.md` 2a): wenn das Thema ein Innenleben, einen Aufbau, Schichten oder ein Prinzip hat, das man zeigen kann (Akku, Vulkan, Zelle, Molekül, neuronales Netz, Vektorraum für KI). Es lässt sich auf Klick aufschneiden, zerlegen und beschriften. **Bau dann das Modell für genau dieses Thema**, statt ein ungefähr passendes aus der Bibliothek zu nehmen. Am besten mit `"design": "modell"`.
   - `earth`: die Erde, für Länder, Geschichte, Politik, Klima, Reisen.
   - `clip`: ein echtes Video (Stock-Clip mit freier Lizenz).
   **Look passend zum Thema wählen** (`look`, `JSON.md` Abschnitt „Looks“): `real` (Foto), `holo` (Hologramm wie Jarvis, für Technik/KI/Zukunft), `toon` (Comic/Fantasy), `clay` (Skulptur), `ink` (Strichzeichnung), `flat` (flache Illustration wie Roadtrip). Ohne `look` nimmt das Objekt den Look des Styles. Nicht alles foto-echt machen: Das wirkt schnell tot.
   **Nicht jedes Deck braucht ein 3D-Objekt.** Bei abstrakten Themen (Rechte, Gefühle, Statistik, Sprache) lieber ohne `object` und Typografie, Zahlen, Diagramme und Effekte tragen lassen, als ein beliebiges Modell hineinzusetzen.
   **Nie ein Objekt selbst zeichnen** (kein eigenes `draw`, keine Formen aus Kreisen und Rechtecken, nicht die alten gezeichneten Objekte wie `book`, `globe`, `bulb` aus `objects.js`/`objects2.js`): Das sieht nach Basic Shapes und KI aus. Der 3D-Baukasten ist die Ausnahme, aber nur für Technisches, Schichten und Erklärmodelle, mit Details an jedem Teil und einer Quelle für den Aufbau. Organisches (Organe, Tiere, Menschen) nie nachbauen: `lib:herz`, eins von Poly Haven (CC0) mit `python engine/lib.py add ID NAME --title "…"` oder eine `.glb`-Adresse mit freier Lizenz.
   Ein gebautes Modell immer ansehen, bevor du ablieferst (`python engine/bogen.py NAME`): Stimmen Proportionen, Lage der Teile, Schnitt und Beschriftung? Sieht es nach Klötzen aus, mehr Details oder eine andere Darstellung.
   Plane pro Folie, was das Objekt tut: Es dreht sich zu einer neuen Seite (`rotY`), zoomt auf ein Detail (`zoom`, `fx`, `fy`), leuchtet auf (`emit`, `bloom`), wird zum Röntgenbild (`wire`), verwandelt sich an einem Wendepunkt in ein anderes Modell (anderes `src`). Die Erde dreht sich zum Land (`lon`, `lat`), hebt es hervor (`hl`), zeigt Orte (`pts`) und Wege (`arcs`). Das Objekt rückt beiseite, wenn Text oder Grafik Platz brauchen (kleiner, an den Rand), statt zu verschwinden. Eine Folie ohne Eintrag behält den letzten Zustand.
5. **Zuerst das Design wählen** (`"design"` im Deck, `references/DESIGNS.md`, Bilder in `references/styles.jpg`): 38 Bauweisen in sechs Kategorien nach Aussehen (Schlicht, Bewegte Formen, Papier & Handgemacht, Kamera & Raum, Laut & Plakativ, Technologie), jede mit eigenem Aufbau, Übergang und durchgehendem Element. Nennt der Auftrag ein Design, nimm genau das. Nennt er nur eine Kategorie („was Schlichtes“, „mit bewegten Formen“), wähle daraus das, was am besten zum Thema passt. Sonst über die Spalten „Passt zu“ und „Braucht“ wählen und nicht jedes Mal dasselbe. Sag kurz, warum es passt, und nenne ein Geschwister aus derselben Kategorie als Alternative. **Ruhe ist der Standard:** Für ein normales Referat keine Vorlage aus „Laut & Plakativ“ und keine mit dem Label „Show“ (`schwarm`, `wellen`, `pinnwand`) nehmen, außer Thema oder Auftrag verlangen es. Pro Folie ein großes Element, drei bis fünf Punkte, keine zusätzlichen Farben (Regeln in DESIGNS.md, „Ruhe-Regeln“). **Nur auf Wunsch:** `chat`, `editor`, `desktop`, `pixel` und `anzeigetafel` sowie `"wild": true` nur benutzen, wenn jemand ausdrücklich so etwas will („mach es wie ein Videospiel“, „richtig bunt und wild“). Von selbst nie vorschlagen, auch nicht als Alternative. Wer es ausdrücklich wild will, bekommt es ohne Diskussion. Mit Design entfallen `style`, `object`, `fx` und eigenes CSS, außer DESIGNS.md nennt sie für dieses Design. Nur ohne Design gilt der klassische Weg: **Style und Bausteine wählen** nach den fünf Schritten und Mengen-Regeln in `KATALOG.md`: ein Style (`"style"` im `@deck`-Kopf), ein Leitobjekt, zwei bis drei Effekte mit Bedeutung, ein Bild-Look (`img-*`) für alle Bilder, Layouts aus der Layout-Tabelle mit Abwechslung. Prüfe die Auswahl mit Abschnitt 7 im Katalog, bevor du baust. Die vielen Bausteine sind ein Werkzeugkasten, kein Pflichtprogramm: Ein ruhiges Deck mit wenigen, passenden Bausteinen schlägt ein volles.
6. **Auf die Vorlagen übertragen (`JSON.md`):** Das Leitobjekt trägt die Präsentation und spielt auf jeder Folie mit (`obj`, pro Klick eine Liste). Für jede Folie die Vorlage wählen, die den Inhalt am besten zeigt (`number` für eine Schlüsselzahl, `chart` für Vergleiche, `compare` für zwei Seiten, `big`/`stage`, wenn das Objekt etwas Wichtiges tut). Effekte (`fx` an einem Textfeld) setzt du gezielt ein, wo sie etwas bedeuten (Tabelle „Effekte“ in `KATALOG.md`). Pro Präsentation zwei bis drei verschiedene Effekte reichen, sonst wird es unruhig.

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

## 5. Design

- **Farben:** Hintergrund, Textfarbe, ein bis zwei Akzente, dazu ein Grau für alles Zurückgenommene. Ruhig, nie grell. Abgeleitet aus der Stimmung des Themas, nicht jedes Mal Blau auf Weiß. Gleiche Farbe = gleiche Bedeutung, durch die ganze Präsentation.
- **Hintergrund:** hell, dunkel oder farbig, passend zum Konzept.
- **Style, wenn kein Design:** Ein Style aus `engine/styles/` (Auswahl `KATALOG.md`) bringt Farben, Schriften und Hintergrund mit. Passe danach im Deck-CSS höchstens Akzent und ein, zwei Farben an. Kein Style passt? Dann wie bisher eigene Variablen.
- **Bilder:** Ein Look für alle Bilder (`img-*` aus `looks.css`, z. B. alle `img-duotone` oder alle `img-mono img-grain`). Uneinheitlich behandelte Bilder sind das deutlichste Vorlagen-Zeichen.
- **Schriften:** Eine charaktervolle Überschriften-Schrift plus eine ruhige Text-Schrift aus der Tabelle in ENGINE.md (`references/schriften.jpg` zeigt die ersten 33, dazu neu: `atkinson`, `news`, `archivo`, `plexmono`). Wähle nach Thema und Epoche: `garamond`/`playfair` für Religion, Literatur, Geschichte; `fraktur` für Gutenberg und Mittelalter (nur kurze Titel); `roman` für die Antike; `typewriter` für Akten und Zeitgeschichte; `chalk` für Schule; `pixel`/`terminal` für Computer; `wide` für Technik und Raumfahrt; `arabic` für arabische Zitate. Schriften mit „nur groß“ nie für Fließtext. Nicht immer `display` und `body` nehmen: Das ist der Standard und wird schnell zum Einheitslook.
- **Größen:**
  - Überschriften 110–200 px, Schlüsselzahlen bis 300 px
  - Beschriftungen 36–56 px, Text mindestens 30 px
  - Quellen 22 px
- **Raster:** großzügige Ränder (links und rechts etwa 150–200 px), wenige feste Kanten, an denen alles ausgerichtet ist.
- **Ein Fokus pro Moment:** Das Größte, Hellste oder sich gerade Bewegende ist das, worüber gerade gesprochen wird. Alles andere tritt zurück.
- **Wenig Text, nie Fließtext:** ideal höchstens 12 Wörter pro Folie, keine Sätze in Listen. Auf die Folie kommen Schlüsselwörter, Zahlen, Grafiken und erklärte Begriffe. Die Folie ist der Anker, gesprochen wird der Rest.
- **Lieber eine Folie mehr als eine volle.** Wird es eng, auf zwei Folien oder mehr Klicks verteilen.
- **Keine zusätzlichen Textebenen:** Überschrift und Inhalt, mehr nicht. Keine Unterzeile in Kleinschrift, kein Kleingedrucktes außer der Quellenzeile. Hervorheben mit Farbe, nicht mit Größe oder Fettdruck. Groß ist nur die eine Zahl, die die Botschaft der Folie ist.
- **Titel sagen schlicht, worum es geht** („Wie wurde gemessen?“). Keine Slogan-Titel („Leugnen war gestern. Heute: verzögern.“), keine Gegensatzformeln („X, nicht Y“, „kein X, sondern Y“). Lieber etwas plump als clever. `check.py` weist darauf hin.
- **Keine Gedankenstriche** (– —) im Folientext: Punkt, Doppelpunkt oder neue Zeile. `check.py` warnt.
- **Ein Akzent pro Deck**, passend zum Thema. Eigene Akzentfarben (`colors`) nie im Terrakotta-Orange um #D97757 (typisches KI-Merkmal). Keine Kästen mit farbiger Seitenlinie.
- **Zahlen gerundet und lesbar** („1,2 Millionen“), und die Folie behauptet genau das, was gemessen wurde, nicht mehr.
- **Keine Dopplungen:** dieselbe Zahl oder Aussage nicht zweimal, auch nicht auf aufeinanderfolgenden Folien.
- **Raum bedenken:** Beamer im hellen Klassenraum: lieber ein heller Style, dunkle Folien wirken dort grau und flau. Fernseher oder Apple TV: dunkle Styles wirken gut.

## 6. Storyboard

Plane vor dem Code jeden Zustand (Folie und Klick):
- Fokus
- was sich verwandelt (welche Technik)
- Text auf der Folie
- Kern des Sprechtexts
- Quelle

Halte es kurz im Kopf oder als Notiz, nicht als lange Datei. Dann kontrolliere:
- Stammt jedes neue Element von etwas Sichtbarem ab?
- Hat jede Bewegung einen Grund?
- Sehen zwei Folien hintereinander gleich aus?
- Passt die Zeit?

Warte nicht auf eine Freigabe, sondern baue weiter.

## 7. Bauen

- **Datei:** `engine/decks/NAME.json` im Format aus `JSON.md`. NAME ist kurz, klein geschrieben, ASCII, mit Bindestrichen (z. B. `klimawandel`). Pro Folie eine Vorlage (`layout`), Inhalt und `notes`, dazu was das Leitobjekt tut (`obj`). Positionen, Größen und Klick-Zahl rechnet die Engine.
- **Nur wenn JSON es wirklich nicht kann** (eigene `dots`-, `thread`- oder `shapes`-Ebene, eigenes Objekt mit `draw`): einzelne Folien mit `layout: "custom"` und `html`, oder im Ausnahmefall ein Deck als Code `NAME.js` nach ENGINE.md. Sag dann in der Antwort, warum.
- **Schnell bleiben:** die Datei einmal komplett schreiben, Korrekturen danach als gezielte Änderung einzelner Stellen, nie die ganze Datei neu.
- **Sprechtext pro Klick-Zustand** als `{short, long}`:
  - `short`: 2–4 Stichpunkte zum Draufschauen
  - `long`: ausformuliert, so dass man es 1:1 vorlesen kann, natürliche gesprochene Sprache auf dem Zielniveau, passend zu dem, was in diesem Moment zu sehen ist. Jede sichtbare Veränderung (Farbe, Bewegung, Objekt) bekommt im Sprechtext ihren Grund.
  - **Markierungen für die Referentenansicht** (am Zeilenanfang, Zeilen mit `\n` trennen, Tabelle in `JSON.md`): `~ ` kürzbar, `+ ` Zusatz, `! ` Regie, `!! ` wichtige Regie, `@N` als eigene Zeile = N Sekunden Pause. Pro Deck 3–4 `!!`-Höhepunkte gegen monotones Sprechen (erste große Zahl, Auflösung der Schätzfrage, wichtigstes Ergebnis mit `@2` danach, Schlusssatz). Etwa jede dritte Folie eine `~`-Zeile, im ganzen Deck 2–3 `+`-Zeilen. Kernaussagen nie markieren.
  - Bei mehreren Vortragenden: kurze, natürliche Übergabesätze („Damit gebe ich an Lena weiter.“), keine eigene Übergabefolie. Die Referentenansicht kündigt die Übergabe selbst an.
- **Rückfragen:** pro Folie (`questions`) die naheliegenden Fragen mit kurzen Antworten, sie stehen in der Referentenansicht unter „Falls gefragt“. Für das ganze Deck (`questions` oben) die 8–10 schwersten realistischen Fragen, auch kritische (was würde die Lehrkraft fragen?), Antwort höchstens 25 Wörter. Sie erscheinen auf der Quellen-Folie als Karten.
- **Quellenverzeichnis:** `sources` als Objekte `{title, site, author, date, url, accessed}` (Buch: `type: 'book'`, `year`, `publisher`; Studie: `type: 'paper'`, `journal`, `doi`; mitgegeben: `given: true`), dazu `sourceLevel` und `lang` in der JSON-Datei. Daraus baut die Engine automatisch die letzte Folie im Design der Präsentation, das Leitobjekt rückt dort klein in die Ecke.
- **Dazu:** `duration` nur, wenn eine Dauer vorgegeben ist (sonst zeigt die App eine Zeitvorgabe, die es gar nicht gibt), bei Partnern `speakers` und pro Folie oder Klick `speaker` (Redeanteile fair verteilen).
- **Allgemein Nützliches gehört in die Engine**: eine fehlende Vorlage nach `engine/json.js` und `JSON.md`, Bausteine nach `kit.js`, `coreP.js` und ENGINE.md, nicht nur in ein Deck. So profitiert jede künftige Präsentation.

## 8. Prüfen und verbessern (mindestens zwei Runden)

1. `python engine/build.py NAME`
2. `python engine/check.py NAME`: jeden **FEHLER** beheben. **WARNUNGEN** beheben oder bewusst akzeptieren und das in der Antwort begründen.
3. **Bilder ansehen:** `checks/NAME/uebersicht.jpg` und jeden Zustand `NN-K.jpg`. Beurteile sie wie eine Designerin, nicht wie ein Compiler. Das Prüfskript sieht keine Qualität. Danach verbessern und neu bauen.
4. `python engine/motion.py NAME`: prüft jeden Übergang und Klick Bild für Bild (Neues über noch sichtbarem Altem, Leitobjekt fährt über Text, Springen, Aufblitzen). Jeden **FEHLER** beheben.
5. **Wichtige Übergänge** mit `--mid` prüfen (Bild mitten in der Bewegung): Verwandeln sich die Dinge glaubwürdig, ohne Knäuel oder Springen?
6. `checks/NAME/referent.jpg`: Ist das Skript gut lesbar?
7. **Faktencheck**, sobald alles steht, und nach jeder Änderung für die betroffenen Stellen: jede Zahl, jedes Zitat, jeder Name und jedes Datum auf der Folie **und** im Sprechtext gegen die Quelle. Ist die Zahl auf der Folie dieselbe wie im Sprechtext und in der Quelle? Ergeben Anteile 100 %? Steht die Aussage wirklich in dieser Quelle? Ergebnis als Tabelle (Folie, Angabe, Fundstelle, Status: ✓ bestätigt, ≈ gerundet oder sinngemäß, ✗ falsch, ? nicht prüfbar) in `handouts/NAME-faktencheck.md`. ✗ sofort korrigieren, ? in der Antwort nennen.

Selbstkritik bei jeder Runde:
- Ist das Konzept auf jeder Folie sichtbar? Bedeutet jedes bewegte Element etwas?
- Gibt es pro Zustand genau einen klaren Fokus?
- Erscheint oder verschwindet irgendwo etwas aus dem bzw. ins Nichts?
- Ist der Text knapp, groß genug, nicht auf Grafik und sauber ausgerichtet?
- Sind die Farben ruhig, mit genug Kontrast und gleicher Bedeutung für gleiche Farbe?
- Gedankenstriche, Slogan-Titel, Gegensatzformeln, Fließtext? Fachbegriffe beim ersten Auftreten erklärt?
- Würde jemand Vorlage oder KI erkennen? Anzeichen: Standard-Icons, Emoji, Verläufe nur als Deko, alle Folien gleich gebaut, gezeichnete Objekte aus einfachen Formen, Etiketten in Großbuchstaben über jeder Folie, ein einzeln eingefärbtes Wort in der Überschrift, 01/02/03 ohne echte Reihenfolge, Inhalte in gleichen Kästen.
- Sind Zahlen als Größen sichtbar (nicht nur als Text) und belegt? Passt jede Quellenzeile zu einem Eintrag im Verzeichnis?
- Quellen-Folie: lesbar, nichts abgeschnitten, passt die Stufe zum Anlass?
- Passt die Sprechzeit? `check.py` nennt eine Schätzung.

## 9. Liefern

1. `python engine/check.py NAME --pdf` erzeugt `handouts/NAME.pdf` für die Lehrkraft (nur die Folien, jede fertig aufgebaut, ohne Sprechtext) und `handouts/NAME-quellen.txt`. Das PDF kurz ansehen: eine Seite pro Folie, nichts abgeschnitten. Eine Version mit Sprechtext zum Üben (`--sprechtext`, `handouts/NAME-sprechtext.pdf`) nur, wenn jemand danach fragt.
2. Dateien hinlegen (`engine/decks/NAME.json`, `decks/NAME.html`, das PDF, die Quellen-Datei, den Faktencheck):
   - **Am PC:** Sie bleiben in `decks/` und `handouts/`. Nicht in den iCloud-Drive-Ordner kopieren: iCloud für Windows 7.x (die Version, die Sideloadly braucht) legt dort nur Ordner an und lädt keine Dateien hoch.
   - **Auf claude.ai** (Claude-App auf dem iPad oder im Browser): nach `/mnt/user-data/outputs/` kopieren und in der Antwort als Dateien anbieten.
3. Kurze Nachricht auf Deutsch, locker und direkt:
   - das Konzept in zwei Sätzen
   - welche Dateien wo liegen
   - so kommt die Präsentation in die Praesi-App:
     - **am einfachsten die `.json`-Datei:** in der App unter **Neu erstellen** → **Neue Präsentation** → **Fertige .json-Datei importieren**, oder über den Import-Knopf oben rechts. Die App baut daraus selbst die Präsentation mit der aktuellen Referentenansicht. Eigene Bilder müssen dafür als `data:`-Adresse in `media` stecken (`JSON.md`).
     - vom PC per USB-Kabel: iPad anschließen, **iTunes** öffnen, oben links aufs **iPad-Symbol** klicken, links **Dateifreigabe** → **Praesi** wählen und die HTML-Datei in die Liste ziehen. In Praesi steht sie dann unter **Importiert**.
     - aus der Claude-App: die HTML-Datei antippen, **Herunterladen** (Download) wählen, in der Vorschau, die sich öffnet, aufs Teilen-Symbol tippen und **Praesi** wählen. Fehlt Praesi dort: **In Dateien sichern** → **Auf meinem iPad** → **Praesi** → **Sichern**. In Praesi steht sie dann unter **Importiert**.
     - im Browser: die HTML-Datei öffnen und **Publikum** oder **Referent** wählen
   - das PDF für die Lehrkraft (nur Folien) kann die Person jederzeit auch selbst machen: in der Praesi-App lange auf die Präsentation drücken → **PDF für Lehrkraft**, oder im Browser auf der Startseite **Nur die Folien als PDF**
   - die geschätzte Sprechzeit
   - die Quellen-Stufe und welche Quellen du selbst ergänzt hast (bei mitgegebenen Quellen)
   - was die Person selbst prüfen sollte (Fakten anhand der Quellen)
   - ehrlich, was ungetestet ist: Alles, was nicht auf dem echten iPad oder Fernseher lief, gilt als ungetestet
   - Bitte um Rückmeldung nach dem Vortrag

## 10. Lernen

So wird jede Präsentation besser als die letzte:
- **Rückmeldung in eine allgemeine Regel übersetzen:** Aus Sätzen wie „zu viel los“, „das Verschmelzen war super“ oder „Text zu klein“ wird eine Regel, die für jedes Thema gilt. Trag sie kurz, an der passenden Stelle und im Ton der Datei in `docs/DESIGN.md` im Projekt ein. Zeig in deiner Antwort genau, was du ergänzt hast.
- **Technische Verbesserungen** kommen in die Engine und in ENGINE.md.
- **Danach** `python skill/sync.py` ausführen. Das aktualisiert die Skill-Kopie, den installierten Skill und das ZIP.
- **Ohne Projekt (z. B. auf claude.ai)** kannst du `DESIGN.md` nicht dauerhaft ändern. Schreib die neue Regel dann als kurzen Block „Für DESIGN.md:“ in die Antwort. Die Person gibt sie am PC an Claude Code weiter, danach ist sie in jeder künftigen Präsentation drin.

## Stolpersteine aus der Praxis

- **`dots`:** `n` ist fest für die ganze Präsentation, jede Einheit braucht mindestens ein Teilchen. Gut sind 200–600, fürs iPad höchstens etwa 800.
- **`thread`:** 1200–2000 Punkte. Stücke in Zeichenreihenfolge, Verbindungsstücke `'pale'`. Verbindungen nicht durch Text führen.
- **`shapes`:** Gleicher key = Verwandlung. Mehr als etwa 40 Flächen gleichzeitig wird unruhig.
- **Text:** Ohne `data-in` springt er sofort herein. Gib jedem Text ein `data-in` mit 100–300 ms Abstand. Text gehört ins HTML, nie auf die Zeichenfläche: So bleibt er scharf und die Prüfung sieht ihn.
- **Offline:** keine externen Adressen für Schriften, Bilder oder Skripte. Bilder über `media` einbetten, nur mit klarer Lizenz (eigene, gemeinfreie, CC) und Nennung in den Quellen.
- **Karten-Umrisse:** nur aus echten Koordinaten. Die Engine hat alle Staaten eingebaut: `K.world('Frankreich').main` für `K.geo`/`shapes`, `hl: ['FRA']` beim Globus. Natural Earth dann im Quellenverzeichnis nennen. Lieber keine Karte als eine erfundene.
- **Leitobjekt:** Es darf Text nie verdecken. Plane seinen Platz pro Folie (meist rechte Hälfte, x 1250–1400) und schieb es kleiner an den Rand, wenn eine Folie Platz braucht. Das Studiolicht dahinter bringt der Style mit. Prüfe es mit `check.py --mid` auch mitten in der Bewegung.
- **Keine Vorlagen-Muster:** kein `tag` über jeder Folie (nur, wo es echte Information ist), keine Großbuchstaben-Etiketten, `**Wort**` nur im Fließtext (in Überschriften bleibt es neutral), Nummern nur bei echter Reihenfolge, keine gleichen Kästen um Inhalte. Mut an einer Stelle: das Leitobjekt. Alles drumherum ruhig.
- **Effekte (`data-fx`):** Ein Effekt-Element mit `data-in` braucht keinen weiteren Text daneben im selben Element. `flip` braucht feste Breite und Höhe. Das Spotlight dunkelt auch den Text ab: Lass den Satz, über den du sprichst, im Licht, oder setz das Licht erst, wenn der Text gelesen ist.
- **Neue Effekte (`fx2.js`):** Bild-, Daten- und SVG-Effekte brauchen feste Breite und Höhe. `lens`-Koordinaten sind Pixel **im Element**, nicht auf der Bühne. `signal` und `ping` bewegen sich dauerhaft: höchstens eins pro Folie. `glitch`, `stamp`, `tiles`, `neon` nur an Wendepunkten. `race`-, `waffle`- und Zahlen-Effekte zeigen nur belegte Werte (Quellenzeile!).
- **Gezeichnete Leitobjekte (`objects.js`, `objects2.js`):** nicht mehr verwenden, nur noch für alte Decks da. Bibliothek, Erde oder Video nehmen.
- **iPad:** Unschärfe-Effekte und sehr viele Teilchen kosten Leistung. Im Zweifel weniger. Ein 3D-Leitobjekt pro Deck (Verwandlung per `src` ist in Ordnung, es läuft immer nur eins). Ein Deck mit 3D-Modell ist 2–6 MB groß, das ist normal.

## Dateien in diesem Skill

- `references/DESIGN.md`, `references/JSON.md`, `references/KATALOG.md`, `references/ENGINE.md`: Kopien. Im Projekt gelten die Dateien in `docs/`.
- `references/styles.jpg`: die Titelfolien aller 38 Designs (dieselben Bilder wie in der Vorlagen-Galerie der App). `references/schriften.jpg`: alle verfügbaren Schriften.
- `references/beispiele/`: fertige Decks (`.js`, `.css`, Übersichtsbild `.jpg`, wenn vorhanden). `kerne/` enthält alte Spezialkerne, nur als Anregung.
- `scripts/engine/`: Kopie der Engine (`build.py`, `check.py`, `json.js`, `json.css`, `kit.js`, `coreP.js`, `common.js`, `objects*.js`, `fx*.js`, `looks.css`, `styles/`, `shell.html`, Schriften).
