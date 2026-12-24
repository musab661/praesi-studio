# Praesi: die iPad-App

Spielt die Präsentationen aus `decks/` ab.
- **Mit Fernseher** (AirPlay zum Apple TV oder Kabel): Der Fernseher zeigt nur die Folien, das iPad die Referentenansicht (Skript, nächster Klick, Timer, Weiter/Zurück).
- **Ohne Fernseher**: Das iPad zeigt die Folien. Rechts tippen heißt weiter, im linken Drittel tippen heißt zurück. Das ✕ oben rechts beendet die Präsentation.
- **Referentenansicht ohne Fernseher** (z. B. zum Üben): oben rechts auf den runden Knopf mit dem Zettel tippen. Zurück mit **Folien auf dem iPad zeigen**. Die App merkt sich deine Wahl für die nächste Präsentation. Sobald du den Bildschirm mit einem Fernseher teilst, zeigt der Fernseher trotzdem automatisch nur die Folien und das iPad die Referentenansicht.
- **Mit Partner**: Ein zweites Gerät (Handy, Tablet, Laptop) zeigt die Referentenansicht im Browser, synchron und mit eigenem Skript (Abschnitt 7).

Die App ist nur ein Abspieler. Wie Präsentationen aussehen und gebaut werden, steht in `docs/DESIGN.md` und in der Engine. Dafür muss die App nicht neu gebaut werden.

## 1. Bauen

Das macht GitHub automatisch, du brauchst keinen Mac.
- **Automatisch** bei jedem Push, der etwas in `app/`, `decks/` oder am Workflow ändert.
- **Von Hand**: Auf github.com das Repo öffnen → oben **Actions** → links **iPad-App bauen** → rechts **Run workflow** → grüner Knopf **Run workflow**.

Ein Build dauert ein paar Minuten. Er läuft auf dem Standard-Runner `xcode-27`, und der ist für öffentliche Repos kostenlos.

## 2. IPA herunterladen

1. **Actions** → den obersten Lauf mit grünem Haken anklicken.
2. Unten unter **Artifacts** auf **Praesi-ipa** klicken. Es lädt eine ZIP-Datei herunter.
3. ZIP entpacken. Darin liegt `Praesi.ipa`.

Oder im Terminal (im Projektordner):
```powershell
& "C:\Program Files\GitHub CLI\gh.exe" run download --name Praesi-ipa
```
GitHub löscht die IPA nach 7 Tagen. Danach einfach neu bauen (siehe 1.).

## 3. Aufs iPad bringen (Sideloadly)

Einmalig vorbereitet sein müssen: iTunes und iCloud **von Apples Website** (nicht aus dem Microsoft Store) und Sideloadly von sideloadly.io.

1. iPad per USB-Kabel an den PC anschließen und entsperren. Falls das iPad fragt „Diesem Computer vertrauen?“: **Vertrauen**.
2. **Sideloadly** öffnen.
3. `Praesi.ipa` in das Feld mit dem IPA-Symbol (links oben) ziehen.
4. Bei **iDevice** dein iPad auswählen.
5. Bei **Apple account** deine Apple-ID eintippen. Nur hier in Sideloadly, niemals in eine Datei oder in den Chat.
6. **Start** klicken. Passwort eingeben, eventuell den Bestätigungscode, den Apple auf deine Geräte schickt.
7. Warten, bis unten **Done** steht.

### Beim ersten Mal auf dem iPad

**Entwicklermodus einschalten:**
1. **Einstellungen** → **Datenschutz & Sicherheit** → ganz nach unten → **Entwicklermodus**.
2. Schalter an → **Neustart**.
3. Nach dem Neustart erscheint ein Hinweis: **Einschalten** antippen und den iPad-Code eingeben.

(Der Punkt „Entwicklermodus“ taucht erst auf, nachdem Sideloadly einmal eine App installiert hat.)

**Dem Entwickler vertrauen:**
1. **Einstellungen** → **Allgemein** → **VPN & Geräteverwaltung**.
2. Unter **Entwickler-App** deine Apple-ID antippen.
3. **„… vertrauen“** antippen → **Vertrauen**.

Danach startet Praesi ganz normal vom Home-Bildschirm.

## 4. Nach 7 Tagen erneuern

Mit kostenloser Apple-ID läuft die Signatur nach 7 Tagen ab. Die App startet dann nicht mehr. So bringst du sie wieder zum Laufen:
1. Eine aktuelle `Praesi.ipa` besorgen (Schritt 2, notfalls vorher neu bauen).
2. Schritt 3 wiederholen (Sideloadly, gleiche Apple-ID).

Deine importierten Präsentationen bleiben dabei erhalten.

Grenzen der kostenlosen Apple-ID: höchstens **3** selbst installierte Apps gleichzeitig, höchstens **10** neue App-IDs pro 7 Tage. Praesi braucht immer dieselbe ID.

## 5. Präsentationen in die App bringen

- **Mitgeliefert**: alles aus `decks/` (außer `index.html`), Stand des letzten Builds.
- **Import-Knopf** in der App (oben rechts) → HTML- oder **JSON**-Datei auswählen. Aus einer JSON-Präsentation (Format in `docs/JSON.md`) macht die App selbst die fertige Präsentation, ohne PC. Bilder müssen dafür in der JSON-Datei stecken.
- **Dateien-App**: HTML- oder JSON-Datei → **Teilen** → **Praesi**. Oder die Datei nach **Auf meinem iPad → Praesi** kopieren.
- **Vom PC per USB-Kabel**: iTunes öffnen → oben links aufs **iPad-Symbol** → **Dateifreigabe** → **Praesi** → HTML-Dateien in die Liste ziehen. Sie stehen dann unter **Importiert**.
- **Nicht über iCloud Drive vom PC**: Das alte iCloud für Windows (7.x, das Sideloadly braucht) legt dort nur Ordner an und lädt keine Dateien hoch.

Eine Datei mit gleichem Namen ersetzt die alte Version.

### Startbildschirm

Ganz oben steht **Neu erstellen**, darunter **Meine Präsentationen**.
- **Kategorien** nach Aussehen (Schlicht, Bewegte Formen, Papier & Handgemacht, Kamera & Raum, Laut & Plakativ, Digital, Alle): antippen, das Raster darunter zeigt die Designs. Wozu ein Design passt, steht unter seinem Namen. Die App merkt sich die Kategorie.
- **Neue Präsentation** (erste Kachel): Thema, Fach oder Anlass, Dauer, Design und deine Quellen oder Notizen eintragen → **Auftrag für Claude kopieren** → **Claude öffnen** → einfügen. Claude baut mit dem Skill „praesi-studio“ eine `.json`-Datei. Die holst du mit **Fertige .json-Datei importieren** in die App. Später, wenn die KI eingebaut ist, erstellt die App die Präsentation an dieser Stelle selbst.
- **Design antippen**: großes Vorschaubild, wozu es passt, und zwei Knöpfe. **Mit diesem Design erstellen** öffnet „Neue Präsentation“ mit diesem Design. **Beispiel ansehen** öffnet eine kurze Beispiel-Präsentation (Platzhalter statt echter Fakten, landet nicht in deiner Liste). Dort oben rechts auf den Zettel-Knopf tippen, dann siehst du die Referentenansicht.
- Beim Suchen oder Auswählen ist „Neu erstellen“ ausgeblendet.

### Übersicht

- **Suchen**: Suchfeld oben, findet Titel und Dateinamen.
- **Sortieren** (Pfeile oben rechts): Neueste zuerst, Älteste zuerst, Zuletzt geöffnet, Name A–Z, Name Z–A. Die App merkt sich die Wahl.
- **Filtern**: Alle / Importiert / Mitgeliefert (über der Übersicht).
- **Raster oder Liste**: ⋯ → Darstellung. Im Raster zeigt jede Karte die erste Folie. Die Vorschaubilder entstehen beim ersten Öffnen der Übersicht nacheinander, das dauert pro Präsentation 1–3 Sekunden.
- **Löschen**: lange auf eine Präsentation drücken → **Löschen** (in der Liste auch nach links wischen). Mehrere auf einmal: ⋯ → **Auswählen**.
- **Mitgelieferte** lassen sich auch löschen. Sie sind dann nur ausgeblendet: ⋯ → **Mitgelieferte wiederherstellen** holt sie zurück.
- **Teilen**: lange drücken → **Teilen …**, z. B. per AirDrop an deinen Partner zum Üben im Browser.
- **PDF für die Lehrkraft**: lange drücken → **PDF für Lehrkraft**. Nur die Folien, jede fertig aufgebaut, eine pro Seite, ohne Sprechtext. Dauert etwa eine halbe Sekunde pro Folie. Danach öffnet sich das Teilen-Menü: **Mail**, **AirDrop** oder **In Dateien sichern** (z. B. zum Hochladen bei iServ oder Moodle).

## 6. Vortragen

- **Apple TV**: Kontrollzentrum öffnen → **Bildschirmsynchronisierung** → Apple TV wählen. Dann in Praesi die Präsentation öffnen.
- **Kabel** (USB-C auf HDMI): anstecken, Präsentation öffnen.
- Oben in der Referentenansicht steht, ob der Fernseher verbunden ist. Die Leiste und die Referentenansicht haben die Farben der Präsentation. Fällt er weg, bleibt die Referentenansicht stehen. Mit **Folien auf dem iPad zeigen** wechselst du auf die Folien.
- Sicherheitsnetz: Wird der Bildschirm gespiegelt, ohne dass die App den Fernseher als eigenen Bildschirm bekommt, wechselt das iPad nach 1,5 Sekunden von selbst auf die Folien. So sieht das Publikum nie dein Skript. Das passiert auch bei einer Bildschirmaufnahme.
- Der Bildschirm geht während einer offenen Präsentation nicht aus.

### Referentenansicht

- **Links groß dein Skript**: oben „Jetzt“ (was du gerade sagst), darunter „Mit dem nächsten Klick“ (was danach kommt, mit dem Titel der nächsten Folie oder „Übergabe an Lena“). Rechts die aktuelle Folie, darunter die nächste, darunter „Falls gefragt“ (Rückfragen zu dieser Folie) oder der **Ablauf** (die nächsten Folien mit geplanter Uhrzeit).
- **Oben**: Uhr (startet mit dem ersten **Weiter**, Antippen hält sie an), „Plan hier 3:20 · Ziel 10:00“ und ob du im Plan bist („+0:40 hinter Plan“ wird rot, „−0:30 vor Plan“ grün). Der Balken zeigt die verstrichene Zeit, der Strich, wo du laut Plan sein solltest.
- **Automatisch kürzen**: Bist du über 20 Sekunden hinter dem Plan, verschwinden kürzbare Sätze. Bist du über 20 Sekunden davor, erscheinen Zusätze. Das funktioniert, wenn die Präsentation solche Sätze hat (neue Präsentationen von Claude haben sie).
- **Probelauf**: Einmal ganz durchgehen (mindestens drei Viertel der Zielzeit). Danach rechnet der Plan mit deinen echten Zeiten statt mit der Schätzung. **Uhr auf 0** setzt Uhr und Probelauf zurück.
- **Knöpfe unten**: **Stichpunkte/Ausformuliert**, **Üben** (antippen: nur Anfangsbuchstaben → nur die Folie, dann zeigt Antippen des Skripts den Text → aus), **Rückfragen**, **Übersicht** (alle Folien, antippen springt hin), **Video**, **A−/A+** (Schriftgröße des Skripts).
- Auf der Quellen-Folie zeigt das Skript die Rückfragen als Karten. Eine antippen macht sie groß.
- Ältere Präsentationen (vor dem 21.12.2026 importiert) haben die alte Referentenansicht eingebaut. Die `.json`-Datei einfach noch einmal importieren.

## 7. Mit Partner vortragen

Dein Partner sieht die Referentenansicht auf seinem eigenen Gerät: Skript, nächste Folie, Timer. Alles bleibt auf derselben Folie. Er braucht keine App, nur einen Browser.

1. iPad und das Gerät deines Partners ins **selbe WLAN** bringen, am besten in den Hotspot deines Handys (Schul-WLANs blockieren so etwas oft).
2. In Praesi die Präsentation öffnen.
3. Oben auf **Partner** tippen. Ohne Fernseher ist das der runde Knopf mit den zwei Personen neben dem ✕.
4. Fragt das iPad, ob Praesi auf das **lokale Netzwerk** zugreifen darf: **Erlauben**.
5. Dein Partner scannt den QR-Code mit der Kamera und tippt auf den Link. Oder du tippst auf **Link senden, z. B. per AirDrop** und schickst ihm den Link.
6. Haben die Folien mehrere Vortragende (`speakers`), wählt er oben **Skript: Name**. Dann sieht er nur sein Skript hervorgehoben und wann er dran ist.
7. Das Fenster mit **Fertig** schließen. Auf dem Knopf steht dann, wie viele Geräte verbunden sind (z. B. **Partner: 1**).

- **Partner darf weiterschalten** (Schalter im Fenster): an = ihr könnt beide umblättern, aus = er sieht nur mit.
- Kommt dein Partner mitten im Vortrag dazu oder lädt er die Seite neu, steht er sofort auf der aktuellen Folie. Bei dir springt nichts zurück.
- Auf seinem Handy die automatische Sperre ausschalten, sonst geht der Bildschirm aus (iPhone: **Einstellungen** → **Anzeige & Helligkeit** → **Automatische Sperre** → **Nie**).
- Die Adresse gilt nur, solange die Präsentation offen ist. Jede neu geöffnete Präsentation hat einen neuen Code, dann neu scannen.
- **iPhone-Hotspot:** Ab iOS 18 bekommen dort alle Geräte dieselbe IPv4-Adresse (192.0.0.2) und erreichen sich nur über IPv6. Die App nimmt deshalb im Hotspot automatisch die IPv6-Adresse (die lange mit eckigen Klammern, z. B. `http://[2a01:598:…]:8000/4821/`). Zeigt das Fenster eine Warnung, hat der Hotspot gerade kein IPv6: dann ein anderes WLAN nehmen.

## Technik (für später)

- `project.yml`: XcodeGen-Beschreibung. Die `.xcodeproj` erzeugt der Workflow, sie liegt nicht im Repo.
- `Praesi/PresentationViewController.swift`: Präsentation, Brücke zwischen den beiden Ansichten, Scene Accessory für den Fernseher (ab iPadOS 27). Die Nachricht `{type:'theme', bg, dark}` der Referentenansicht färbt die Leiste oben und wird nicht weitergereicht.
- `Praesi/ExternalSceneDelegate.swift`: Fenster auf dem Fernseher.
- `Praesi/DeckWebView.swift`: WKWebView mit der Brücke aus `docs/ENGINE.md`.
- `Praesi/DeckLibrary.swift`, `DeckListView.swift`: Startbildschirm und Übersicht (Suche, Sortieren, Löschen/Ausblenden) und Import.
- `Praesi/TemplateGallery.swift`: „Neu erstellen“: Kategorien, Design-Kacheln, Design-Fenster, „Neue Präsentation“ (Auftrag für Claude). Liest `gallery.json`, `previews/NAME.jpg` und `samples/NAME.json` aus `Player/gallery/de` oder `en` (alles von `build.py --player` aus `engine/galerie/`, siehe `docs/ENGINE.md` „Vorlagen-Galerie“).
- `Praesi/Texte.swift`, `de.lproj`, `en.lproj`: Sprache der App (siehe `docs/APP.md`, „Sprache“). Neuer Text im Code: `L("…")` und die englische Zeile in `en.lproj/Localizable.strings`, dann `python3 app/texte.py`.
- `Praesi/JSONDeckBuilder.swift`: macht aus einer JSON-Präsentation die HTML-Datei, mit den Teilen aus `Praesi/Player/` (erzeugt der Workflow mit `python3 engine/build.py --player`, nicht im Repo). Muss dasselbe tun wie `assemble()` in `engine/build.py`.
- `Praesi/Thumbnails.swift`: Vorschaubilder (unsichtbare WKWebView zeichnet die erste Folie, Cache im Ordner Caches/Vorschaubilder).
- `Praesi/PDFExport.swift`: PDF für die Lehrkraft (unsichtbare Referentenansicht, jede Folie im Endzustand per `createPDF`, zusammengesetzt mit CoreGraphics).
- `Praesi/PartnerServer.swift`, `PartnerView.swift`: Partner-Modus. Kleiner HTTP-Server (Network-Framework) mit denselben Regeln wie `decks/server.py`, dazu QR-Code und Fenster.
- `.github/workflows/ios.yml`: Build. Läuft nur auf `xcode-27`. **Nie** ein `-xlarge`-Label eintragen, das kostet Geld.
