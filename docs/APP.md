# iPad-App „Praesi“: Spezifikation

## Ziel
Eine eigene iPad-App, mit der ich meine Präsentationen (HTML-Dateien aus `decks/`) vortrage:
- **Externer Bildschirm** (AirPlay zum Apple TV oder Kabel): zeigt nur die Publikumsansicht, bildschirmfüllend.
- **iPad**: zeigt die Referentenansicht (Skript groß, nächster Klick, aktuelle und nächste Folie, Uhr mit Zeitplan, Weiter/Zurück; Aufbau in `docs/ENGINE.md`, „Referentenansicht“).
- **Ohne Fernseher**: Folien oder, per Knopf, die Referentenansicht (die Wahl wird gemerkt). Sobald der Bildschirm geteilt wird, gilt automatisch die Aufteilung oben. Wird gespiegelt, ohne dass die App den externen Bildschirm bekommt (`sceneCaptureState` aktiv), wechselt das iPad nach 1,5 s auf die Folien, damit das Publikum nie das Skript sieht.
- Ohne externen Bildschirm: Publikumsansicht auf dem iPad, Weiterschalten per Tippen.

## Technik
- Swift, SwiftUI und wo nötig UIKit. Zielgerät iPad (iPadOS-Version vorher bei mir erfragen).
- Zwei `WKWebView`s: Referentenansicht auf dem iPad (`deck.html#referent`), Publikumsansicht auf dem externen Bildschirm (`deck.html#publikum`).
- Synchronisation über die Brücke aus `docs/ENGINE.md`: Message-Handler `praesi` empfängt JSON-Strings, die App ruft in der jeweils anderen WebView `window.__praesiRecv(<objekt>)` auf.
- Externer Bildschirm als nicht interaktive Szene (`UISceneSession.Role.windowExternalDisplayNonInteractive`). **Ab iOS/iPadOS 27 bekommt die App diese Szene nur, wenn sie vorher einen Scene Accessory registriert** (`UISceneAccessory.externalNonInteractive(sceneConfiguration:)` auf dem View-Controller der Präsentation, siehe Apple-Artikel „Presenting content on a connected display“). Für ältere Versionen den bisherigen Weg mit `#available` absichern. Prüfe, welches SDK auf dem Build-Rechner verfügbar ist, bevor du die neue API nutzt.
- Bildschirm darf während des Vortrags nicht ausgehen (`isIdleTimerDisabled`).

## Präsentationen in die App bringen
1. Mitgeliefert: die Decks aus `decks/` werden beim Build ins App-Bundle kopiert (offline).
2. Importieren: HTML- oder JSON-Datei über die Dateien-App, „Teilen → Praesi“ oder den Import-Knopf; die App speichert sie lokal (JSON wird beim Import in HTML umgewandelt).
3. Nicht umgesetzt: Liste vom PC-Server laden.

## Startbildschirm (wie die Vorlagen bei PowerPoint)
- Oben „Neu erstellen“: Kategorien-Leiste mit Anzahl, dann ein Raster aus der Kachel „Neue Präsentation“ und den Designs der Kategorie (Vorschaubild, Name, „Passt zu“). Die Kategorien sind nach Aussehen sortiert, jedes Design steht in genau einer (dazu „Alle“). Darunter „Meine Präsentationen“.
- Design antippen: Vorschau, „Passt zu“, „Mit diesem Design erstellen“, „Beispiel ansehen“ (kurzes Deck mit Platzhaltern in der Sprache der App, erscheint nicht in der Liste).
- „Neue Präsentation“: Thema, Fach/Anlass, Dauer, Design, Quellen/Notizen. Heute entsteht daraus ein kopierbarer Auftrag für Claude (Skill `praesi-studio`), das Ergebnis wird als `.json` importiert. **Später** (In-App-KI) erzeugt die App an dieser Stelle selbst ein JSON-Deck aus denselben Feldern; die Felder sind dafür schon so gewählt.
- Daten kommen aus `engine/galerie/` (siehe `docs/ENGINE.md`, „Vorlagen-Galerie“).

## Sprache
- Die App ist auf Deutsch oder Englisch, je nach eingestellter Sprache: der des iPads oder der eigenen unter Einstellungen → Apps → Praesi → Sprache. Alle anderen Sprachen bekommen Englisch.
- Im Swift-Code steht der deutsche Text in `L("…")` (`Texte.swift`), Englisch in `en.lproj/Localizable.strings`. `python3 app/texte.py` meldet fehlende Übersetzungen und läuft vor jedem App-Build.
- Auch Galerie, Beispiele, Referentenansicht und der Auftrag für Claude folgen der Sprache. Eigene Präsentationen bleiben, wie sie sind. Der Partner im Browser bekommt die Sprache seines Geräts.

## Übersicht der Präsentationen
- Raster mit Vorschaubild (erste Folie) oder Liste, Suche (Titel, Dateiname), Sortieren (neueste, älteste, zuletzt geöffnet, Name A–Z/Z–A), Filter (alle, importiert, mitgeliefert).
- Löschen für alle Präsentationen, auch mehrere auf einmal. Mitgelieferte werden nur ausgeblendet und lassen sich wiederherstellen.
- PDF für die Lehrkraft: nur die Folien, jede fertig aufgebaut, eine pro Seite (16:9), ohne Sprechtext. Danach Teilen-Menü (Mail, AirDrop, In Dateien sichern).

## Partner
- Ein Partner sieht die Referentenansicht auf seinem eigenen Gerät (DESIGN.md: „Partner sollen ihr eigenes Skript auf ihrem eigenen Gerät sehen können“).
- Umsetzung ohne zweite App: Die App startet auf Knopfdruck einen kleinen HTTP-Server (Network-Framework) mit denselben Regeln wie `decks/server.py`. Der Partner scannt einen QR-Code und öffnet die Präsentation im Browser. Die Adresse enthält einen Zugangscode und gilt nur, solange die Präsentation offen ist.
- Beide Geräte müssen im selben WLAN oder Hotspot sein. Schalter „Partner darf weiterschalten“.
- Adresse im QR-Code: zuerst eine normale IPv4-Adresse, sonst IPv6. Grund: Im iPhone-Hotspot ab iOS 18 haben alle Geräte die IPv4-Adresse 192.0.0.2 und erreichen sich nur über IPv6 (Apple Developer Forums, Thread 773086). 192.0.0.x, 169.254.x und fe80:: werden nie angezeigt.

## Bauen und installieren ohne Mac, ohne Kosten
- Projekt mit **XcodeGen** (`project.yml`) beschreiben, damit keine Xcode-Projektdatei von Hand nötig ist.
- **GitHub Actions** auf einem macOS-Runner baut eine **unsignierte IPA** und lädt sie als Artefakt hoch. Öffentliches Repository = kostenlose Standard-Runner. Bei privatem Repository: vorher Freikontingent prüfen und mich fragen.
- Installation vom Windows-PC mit **Sideloadly** und meiner kostenlosen Apple-ID (iPad per USB). Mit kostenloser Apple-ID läuft die Signatur nach 7 Tagen ab: Dann erneut mit Sideloadly aufspielen.
- Auf dem iPad danach: Entwicklermodus aktivieren und dem Entwickler vertrauen (Schritte für mich aufschreiben).

## Fertig, wenn
- Die App startet auf meinem iPad, zeigt die Liste der Präsentationen und öffnet eine.
- Mit Apple TV oder Kabel zeigt der Fernseher nur die Folien, das iPad die Referentenansicht, und Weiterschalten (auch Klicks innerhalb einer Folie) ist synchron.
- Video mit Ton läuft auf dem externen Bildschirm.
- Eine kurze `app/README.md` erklärt Bauen, Installieren und das Erneuern nach 7 Tagen.
