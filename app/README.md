# Praesi: die iPad-App

Spielt die Präsentationen aus `decks/` ab.
- **Mit Fernseher** (AirPlay zum Apple TV oder Kabel): Der Fernseher zeigt nur die Folien, das iPad die Referentenansicht (Skript, nächster Klick, Timer, Weiter/Zurück).
- **Ohne Fernseher**: Das iPad zeigt die Folien. Rechts tippen heißt weiter, im linken Drittel tippen heißt zurück. Das ✕ oben rechts beendet die Präsentation.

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
- **Import-Knopf** in der App (oben rechts) → HTML-Datei auswählen.
- **Dateien-App**: HTML-Datei → **Teilen** → **Praesi**. Oder die Datei nach **Auf meinem iPad → Praesi** kopieren.
- **Vom PC per USB-Kabel**: iTunes öffnen → oben links aufs **iPad-Symbol** → **Dateifreigabe** → **Praesi** → HTML-Dateien in die Liste ziehen. Sie stehen dann unter **Importiert**.
- **Nicht über iCloud Drive vom PC**: Das alte iCloud für Windows (7.x, das Sideloadly braucht) legt dort nur Ordner an und lädt keine Dateien hoch.

Eine Datei mit gleichem Namen ersetzt die alte Version. Löschen: in der Liste nach links wischen.

## 6. Vortragen

- **Apple TV**: Kontrollzentrum öffnen → **Bildschirmsynchronisierung** → Apple TV wählen. Dann in Praesi die Präsentation öffnen.
- **Kabel** (USB-C auf HDMI): anstecken, Präsentation öffnen.
- Oben in der Referentenansicht steht, ob der Fernseher verbunden ist. Fällt er weg, bleibt die Referentenansicht stehen. Mit **Folien auf dem iPad zeigen** wechselst du auf die Folien.
- Der Bildschirm geht während einer offenen Präsentation nicht aus.

## Technik (für später)

- `project.yml`: XcodeGen-Beschreibung. Die `.xcodeproj` erzeugt der Workflow, sie liegt nicht im Repo.
- `Praesi/PresentationViewController.swift`: Präsentation, Brücke zwischen den beiden Ansichten, Scene Accessory für den Fernseher (ab iPadOS 27).
- `Praesi/ExternalSceneDelegate.swift`: Fenster auf dem Fernseher.
- `Praesi/DeckWebView.swift`: WKWebView mit der Brücke aus `docs/ENGINE.md`.
- `Praesi/DeckLibrary.swift`, `DeckListView.swift`: Liste und Import.
- `.github/workflows/ios.yml`: Build. Läuft nur auf `xcode-27`. **Nie** ein `-xlarge`-Label eintragen, das kostet Geld.
