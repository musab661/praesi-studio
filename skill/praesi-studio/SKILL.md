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
3. **Lesen, was du brauchst, und nicht mehr.** Die Doku ist groß, jede unnötige Datei kostet die Person Zeit und Kontingent. Überschriften mit `grep -n "^#" DATEI` ansehen und nur die passenden Abschnitte lesen:

   | wann | was |
   |---|---|
   | immer, am Anfang | `DESIGN.md` ganz |
   | in Schritt 4 | `DESIGNS.md`: „Vom Thema zum Design“, „Alle Designs“, „Ruhe-Regeln“ |
   | Design gewählt | `DESIGNS.md`: der Absatz zu diesem Design. `JSON.md`: „Aufbau“ und „Folien“ bis zum Ende. Dazu das Beispiel `demo-DESIGN.json` für den Aufbau (Text und Zahlen dort sind Platzhalter, nie übernehmen) |
   | nur mit 3D | `JSON.md`: „3D-Baukasten“ (selbst bauen) oder „3D-Leitobjekt“ (fertiges Modell). `KATALOG.md` 2a: die Modell-Bibliothek |
   | nur ohne Design (klassischer Weg) | `KATALOG.md`, dazu in `JSON.md` „Punkte, Linie, Flächen“ oder „Erde“ |
   | nur zum Nachschlagen | `ENGINE.md` |

   Beispiele liegen in `engine/decks/` im Projekt, sonst in `references/beispiele/`. `references/styles.jpg` zeigt die Titelfolien der Designs aus der Galerie.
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
- Prüfe, wie aktuell die Daten sind (heutiges Datum beachten), und nenne das Jahr der Daten. Zählungen und Zuständigkeiten („7 von 16 Ländern“, „in Betrieb sind …“, Ämter, Gesetze) veralten am schnellsten: gezielt nach der letzten Änderung suchen und mit einer zweiten Quelle abgleichen. Widersprechen sich Quellen, eine dritte öffnen und den Widerspruch im Faktencheck festhalten.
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

Jede Präsentation hat **ein Element, das sich durch das Ganze zieht und sich dabei weiterentwickelt**. Seine Bewegung bedeutet etwas, nichts erscheint aus dem Nichts. Das ist der Unterschied zwischen „schön animiert“ und „man versteht es sofort“. Meist ist das Element kein 3D-Modell, sondern eine Linie, eine Fläche, ein Feld, ein Licht.

Die Gefahr ist hier, dass jede Präsentation gleich wird: immer das Lieblingsdesign, immer links Text und rechts ein Modell. Geh darum in dieser Reihenfolge vor und überspring nichts:

1. **Steckbrief des Themas** (vier Zeilen, nur für dich, aus der Recherche und noch ohne an ein Aussehen zu denken):
   - *Kern:* Was soll man danach verstanden haben?
   - *Form:* Welche Form haben die Informationen? Innenleben, Orte, zwei Seiten, Mengen, Verlauf, Ablauf, Zusammenhänge, ein Text, Bilder, Argumente …
   - *Material:* Was hast du wirklich? Belegte Zahlen, freie Fotos, Orte, ein Zitat, einen Gegenstand mit bekanntem Aufbau.
   - *Rahmen:* Anlass, Raum, Stimmung des Themas.
2. **Was war schon da?** `python engine/wahl.py` zeigt, welche Designs und Modelle die letzten Präsentationen benutzt haben. Ohne Projekt: Was du aus dem Gespräch oder deiner Erinnerung über frühere Präsentationen weißt. Weißt du nichts, zählt Punkt 4 umso mehr.
3. **3D: trägt es alles, kommt es einmal vor, oder gar nicht?** Tabelle in `DESIGNS.md`, „Vom Thema zum Design“. Gegenprobe: Würde ohne das Modell ein Stück Erklärung fehlen? Wenn nur etwas Hübsches fehlt, kein 3D.
4. **Drei Designs als Kandidaten** aus mindestens zwei Kategorien, über die Form aus dem Steckbrief (dieselbe Tabelle). Aussortieren nach den Fragen dort, dann eins wählen. Dabei gilt:
   - Nennt der Auftrag ein Design, nimm genau das. Nennt er nur eine Kategorie („was Schlichtes“), wähle daraus.
   - **Ruhe ist der Standard.** Für ein normales Referat nichts aus „Laut & Plakativ“ und nichts mit dem Label „Show“ (`schwarm`, `wellen`, `pinnwand`), außer Thema oder Auftrag verlangen es.
   - **Nur auf Wunsch:** `chat`, `editor`, `desktop`, `pixel`, `anzeigetafel` und `"wild": true` nur, wenn jemand ausdrücklich so etwas will („mach es wie ein Videospiel“, „richtig bunt und wild“). Von selbst nie vorschlagen, auch nicht als Alternative. Wer es ausdrücklich will, bekommt es ohne Diskussion.
   - Mit Design entfallen `style`, `object`, `fx` und eigenes CSS, außer `DESIGNS.md` nennt sie für dieses Design.
5. **Dem Element eine Bedeutung geben** und sie ins Feld `concept` schreiben: Was **ist** das Element in diesem Thema, wie sieht es am Anfang aus, was passiert ihm an der wichtigsten Stelle, wie sieht es am Ende aus? Beispiel: „Der Faden ist das Vertrauen in die Währung. Er steigt ruhig, verknotet sich 1923 und läuft am Ende als gerade Linie weiter.“ Findest du keinen Satz, der nur für dieses Thema stimmt, ist es das falsche Design: zurück zu 4.
6. **Die Folien danach bauen.** Für jeden Inhalt die Vorlage, die ihn zeigt (`number` für die eine Schlüsselzahl, `chart` für Vergleiche von Mengen, `compare` für zwei Seiten, `cards` für Beispiele, `quote` für eine Stimme, `question` für die Schätzfrage). Keine Vorlage zweimal hintereinander, keine auf mehr als 40 % der Folien. Der Höhepunkt des Vortrags bekommt die Folie, auf der das Element am meisten tut.

**Wenn 3D die Präsentation trägt:**
- **Woher das Modell kommt:** Technisches, Schichten und Prinzipien baust du mit dem 3D-Baukasten **für genau dieses Thema** (`"src": "bau:NAME"`, `JSON.md`), statt ein ungefähr passendes zu nehmen. Einen Gegenstand mit echter Oberfläche nimmst du aus der Bibliothek (`"src": "lib:NAME"`) oder als `.glb` mit freier Lizenz (`python engine/lib.py add ID NAME --title "…"` holt eins von Poly Haven). Organisches (Organe, Tiere, Menschen) nie nachbauen: `lib:herz` oder eine Datei.
- **Es arbeitet auf jeder zweiten Folie mindestens einmal mit:** aufschneiden, zerlegen, ein Teil hervorheben oder heranholen, beschriften, sich verwandeln. Pro Klick ein Schritt. Auf Folien mit Zahlen oder Text tritt es zurück.
- **Aufbau und Maße mit Quelle**, und ein vereinfachtes Schema auch so nennen.
- **Ansehen, bevor du weiterbaust:** `python engine/bogen.py NAME --fertig` (braucht Pillow). Stimmen Proportionen, Lage der Teile, Schnitt und Beschriftung? Sieht es nach Klötzen aus, mehr Details pro Teil oder ein anderer Weg.
- Nie ein Objekt mit eigenem `draw` zeichnen, nie die alten gezeichneten Objekte (`book`, `globe`, `bulb` …): Das sieht nach Basic Shapes und KI aus.

**Klassischer Weg ohne Design:** nur, wenn die Erde als Globus das Thema trägt (`earth`), ein echtes Video Leitobjekt sein soll oder Punkte, Linie, Flächen oder Straße etwas zeigen müssen, was kein Design kann. Dann gilt `KATALOG.md` (Styles, Effekte, Layouts, Mengen-Regeln).

## 5. Gestaltung

Das Design bringt Farben, Schriften, Größen und Bewegung mit. Du entscheidest, was darauf steht:

- **Ein Fokus pro Moment:** ein großes Element pro Folie, Überschrift oder Zahl. Alles andere tritt zurück.
- **Wenig Text, nie Fließtext:** ideal höchstens 12 Wörter pro Folie, keine Sätze in Listen, drei bis fünf Punkte. Auf die Folie kommen Schlüsselwörter, Zahlen, Grafiken und erklärte Begriffe, gesprochen wird der Rest.
- **Lieber eine Folie mehr als eine volle.** Wird es eng, auf zwei Folien oder mehr Klicks verteilen.
- **Keine zusätzlichen Textebenen:** Überschrift und Inhalt, mehr nicht. Kein Kleingedrucktes außer der Quellenzeile.
- **Titel sagen schlicht, worum es geht** („Wie wurde gemessen?“). Keine Slogan-Titel („Leugnen war gestern. Heute: verzögern.“), keine Gegensatzformeln („X, nicht Y“, „kein X, sondern Y“). Lieber etwas plump als clever.
- **Keine Gedankenstriche** (– —) im Folientext: Punkt, Doppelpunkt oder neue Zeile.
- **Zahlen gerundet und lesbar** („1,2 Millionen“), und die Folie behauptet genau das, was gemessen wurde, nicht mehr.
- **Keine Dopplungen:** dieselbe Zahl oder Aussage nicht zweimal.
- **Farben:** die des Designs sind abgestimmt. Mit `colors` nur ändern, wenn das Thema es verlangt, höchstens den Akzent. Gleiche Farbe = gleiche Bedeutung. Kein Terrakotta-Orange um #D97757 (typisches KI-Merkmal).
- **Bilder:** nur mit klarer Lizenz (eigene, gemeinfreie, CC), Nennung in `credit` und im Verzeichnis. Uneinheitliche Bilder sind das deutlichste Vorlagen-Zeichen: gleiche Art, gleiches Licht.
- **Raum:** Beamer im hellen Klassenraum: helles Design, dunkle Folien wirken dort grau. Fernseher oder Apple TV: Dunkles wirkt gut.
- **Nichts, was nach Vorlage aussieht:** kein `tag` über jeder Folie, keine Etiketten in Großbuchstaben, kein einzeln eingefärbtes Wort in der Überschrift, Nummern nur bei echter Reihenfolge.

## 6. Storyboard

Plane vor dem Schreiben jeden Zustand (Folie und Klick): Fokus, was das durchgehende Element tut, Text auf der Folie, Kern des Sprechtexts, Quelle. Halte es kurz im Kopf oder als Notiz, nicht als lange Datei. Dann kontrolliere:
- Entwickelt sich das Element vom Anfang bis zum Ende, wie es im `concept` steht?
- Hat jede Bewegung einen Grund?
- Sehen zwei Folien hintereinander gleich aus?
- Passt die Zeit?

Warte nicht auf eine Freigabe, sondern baue weiter.

## 7. Bauen

- **Datei:** `engine/decks/NAME.json` im Format aus `JSON.md`. NAME ist kurz, klein geschrieben, ASCII, mit Bindestrichen (z. B. `klimawandel`). Pro Folie eine Vorlage (`layout`), Inhalt und `notes`. Positionen, Größen und Klick-Zahl rechnet die Engine.
- **Nur wenn JSON es wirklich nicht kann:** einzelne Folien mit `layout: "custom"` und `html`, oder im Ausnahmefall ein Deck als Code `NAME.js` nach ENGINE.md. Sag dann in der Antwort, warum. In eigenem `css` und `html` keine `transition`, keine `animation`, keine großen Verläufe: Auf dem iPad springen sie oder zeigen Stufen.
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

1. **`python engine/pruefen.py NAME --schnell`** macht alles in einem Lauf und zeigt nur, was zu tun ist:

   | Teil | findet |
   |---|---|
   | auswahl | gleiche Vorlagen hintereinander, zu viele Effekte, Design oder Modell wie beim letzten Mal, 3D, das nur dasteht |
   | bauen | Fehler in der Datei |
   | check | Text außerhalb, überlappend oder zu klein, Quellen, Sprechtext, CSS-Bewegungen und Verläufe, die auf dem iPad springen oder Stufen zeigen |
   | motion | Altes und Neues übereinander, Aufblitzen im Übergang |
   | snap | harte Sprünge in jedem Zwischenbild, abgeschnittene Buchstaben und Ziffern |

   Jeden **FEHLER** beheben. **WARNUNGEN** beheben oder bewusst lassen und das in der Antwort begründen. Darf ein Befehl nur wenige Minuten laufen, die Teile einzeln starten (`check.py`, `motion.py`, `snap.py NAME 1-4 --vor`, dann `5-8` …) oder im Hintergrund. Mit 3D dauert `snap` am längsten.
2. **Bilder ansehen:** `checks/NAME/uebersicht.jpg` und jeden Zustand `NN-K.jpg`. Beurteile sie wie eine Designerin, nicht wie ein Compiler: Das Skript sieht keine Qualität. Danach verbessern.
3. **Zweite Runde:** nach gezielten Änderungen nur die betroffenen Folien (`pruefen.py NAME 3-5`). Ganz am Ende einmal vollständig ohne `--schnell`: Dann wird auch rückwärts und schnell durcheinander geklickt, wie es im Vortrag passiert.
4. `checks/NAME/referent.jpg`: Ist das Skript gut lesbar?
5. **Faktencheck**, sobald alles steht, und nach jeder Änderung für die betroffenen Stellen: jede Zahl, jedes Zitat, jeder Name und jedes Datum auf der Folie **und** im Sprechtext gegen die Quelle. Ist die Zahl auf der Folie dieselbe wie im Sprechtext und in der Quelle? Ergeben Anteile 100 %? Steht die Aussage wirklich in dieser Quelle? Ergebnis als Tabelle (Folie, Angabe, Fundstelle, Status: ✓ bestätigt, ≈ gerundet oder sinngemäß, ✗ falsch, ? nicht prüfbar) in `handouts/NAME-faktencheck.md`. ✗ sofort korrigieren, ? in der Antwort nennen.

Fehler in der Bewegung kommen fast immer aus der Engine, nicht aus dem Deck. Im Projekt dort allgemein beheben (Skill `engine-arbeit`), ohne Projekt eine andere Vorlage nehmen und den Fehler in der Antwort nennen. Nicht im einzelnen Deck überdecken.

Selbstkritik bei jeder Runde:
- Stimmt der Satz im `concept` mit dem überein, was man sieht? Bedeutet jedes bewegte Element etwas?
- Könnte man das Design gegen ein anderes tauschen, ohne dass etwas verloren geht? Dann trägt das Element den Inhalt noch nicht.
- Gibt es pro Zustand genau einen klaren Fokus?
- Ist der Text knapp, groß genug und sauber ausgerichtet?
- Gedankenstriche, Slogan-Titel, Gegensatzformeln, Fließtext? Fachbegriffe beim ersten Auftreten erklärt?
- Würde jemand Vorlage oder KI erkennen? Anzeichen: Standard-Icons, Emoji, alle Folien gleich gebaut, Inhalte in gleichen Kästen.
- Sind Zahlen als Größen sichtbar (nicht nur als Text) und belegt? Passt jede Quellenzeile zu einem Eintrag im Verzeichnis?
- Quellen-Folie: lesbar, nichts abgeschnitten, passt die Stufe zum Anlass?
- Passt die Sprechzeit? `check.py` nennt eine Schätzung.

## 9. Liefern

1. `python engine/check.py NAME --pdf` erzeugt `handouts/NAME.pdf` für die Lehrkraft (nur die Folien, jede fertig aufgebaut, ohne Sprechtext) und `handouts/NAME-quellen.txt`. Das PDF kurz ansehen: eine Seite pro Folie, nichts abgeschnitten. Eine Version mit Sprechtext zum Üben (`--sprechtext`, `handouts/NAME-sprechtext.pdf`) nur, wenn jemand danach fragt.
2. Dateien hinlegen (`engine/decks/NAME.json`, `decks/NAME.html`, das PDF, die Quellen-Datei, den Faktencheck):
   - **Am PC:** Sie bleiben in `decks/` und `handouts/`. Nicht in den iCloud-Drive-Ordner kopieren: iCloud für Windows 7.x (die Version, die Sideloadly braucht) legt dort nur Ordner an und lädt keine Dateien hoch.
   - **Auf claude.ai** (Claude-App auf dem iPad oder im Browser): nach `/mnt/user-data/outputs/` kopieren und in der Antwort als Dateien anbieten.
3. Kurze Nachricht auf Deutsch, locker und direkt:
   - das Konzept in zwei Sätzen, warum dieses Design zum Thema passt, und ein Design als Alternative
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

- **Offline:** keine externen Adressen für Schriften, Bilder oder Skripte. Bilder über `media` einbetten.
- **Karten-Umrisse:** nur aus echten Koordinaten (Design `karte`, `form: "map"` oder `earth`), nie selbst gezeichnet. Natural Earth im Quellenverzeichnis nennen. Lieber keine Karte als eine erfundene.
- **Klick-Zahl und Sprechtext:** `notes` braucht so viele Einträge wie Zustände. `check` meldet, wenn es nicht passt.
- **iPad:** Ein 3D-Modell pro Deck läuft gut, Verwandlung in ein zweites ist in Ordnung. Ein Deck mit 3D ist 2–6 MB groß, das ist normal.
- **Klassischer Weg** (Styles, `dots`, `line`, `shapes`, Effekte, Leitobjekt neben Text): Stolpersteine in `KATALOG.md`, Abschnitt 8.

## Dateien in diesem Skill

- `references/DESIGN.md`, `DESIGNS.md`, `JSON.md`, `KATALOG.md`, `ENGINE.md`: Kopien. Im Projekt gelten die Dateien in `docs/`.
- `references/styles.jpg`: die Titelfolien der Designs aus der Galerie. `references/schriften.jpg`: die Schriften für den klassischen Weg.
- `references/beispiele/`: fertige Decks (`.json`, ältere als `.js` und `.css`). `kerne/` enthält alte Spezialkerne, nur als Anregung.
- `scripts/engine/`: Kopie der Engine mit `build.py`, `pruefen.py`, `wahl.py`, `check.py`, `motion.py`, `snap.py`, `bogen.py`, `lib.py`.
