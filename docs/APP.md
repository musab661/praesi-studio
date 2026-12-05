# iPad-App „Praesi“: Spezifikation

## Ziel
Eine eigene iPad-App, mit der ich meine Präsentationen (HTML-Dateien aus `decks/`) vortrage:
- **Externer Bildschirm** (AirPlay zum Apple TV oder Kabel): zeigt nur die Publikumsansicht, bildschirmfüllend.
- **iPad**: zeigt die Referentenansicht (Skript, nächster Klick, Timer, Weiter/Zurück).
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
2. Importieren: HTML-Datei über die Dateien-App oder „Teilen → Praesi“ öffnen; die App speichert sie lokal.
3. Optional: Liste vom PC-Server laden (Adresse eingeben, z. B. `http://192.168.x.x:8000/`), herunterladen, offline nutzen.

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
