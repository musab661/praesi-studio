# Engine: wie die Präsentationen technisch funktionieren

## Aufbau
- `engine/shell.html`: Grundgerüst mit Start, Publikums- und Referentenansicht. Platzhalter `__CORE__`, `__COMMON__`, `__THEME_CSS__`, `__FONTFACES__`.
- `engine/common.js`: Referentenansicht, Klick-Schritte, Timer, Übersicht, Synchronisation.
- Kerne (je ein Darstellungs-Stil): `coreU.js` (Teilchen, die verschmelzen und sich teilen, gesteuert über `cfgD.js` bzw. `cfgK.js`), `coreX.js` (Sternbild), `coreY.js` (Roadtrip), `coreZ.js` (Schrift).
- `engine/build.py` baut alles nach `decks/` (eine HTML-Datei pro Präsentation, Schriften und Medien eingebettet, offline lauffähig).

## Schnittstelle eines Kerns
```js
const Core = {
  id: 'K',                       // eindeutig pro Präsentation (für die Synchronisation)
  fonts: ['400 100px Display'],  // vor dem Start laden
  slides: [{ notes: '...' oder ['Klick 0', 'Klick 1'], steps: 1 }],
  video: 'data:video/mp4;base64,...',  // optional
  init(stage, live) {},          // live=true: Publikum, sonst Vorschau
  renderStatic(stage, i, step) {},     // Endzustand ohne Animation (Vorschau)
  show(stage, i, dir, step) {},        // animiert zu Folie i, Klick step
  pollChanged(stage) {}          // optional
};
```
Die Bühne ist immer 1920 × 1080 und wird skaliert.

## Synchronisation (Reihenfolge)
1. **App** (WKWebView): Nachrichten gehen als JSON-String an `window.webkit.messageHandlers.praesi.postMessage(...)`. Die App reicht sie an die andere Ansicht weiter, indem sie dort `window.__praesiRecv(objekt)` aufruft. In der App ist der BroadcastChannel abgeschaltet (sonst kämen Nachrichten doppelt an, der Video-Knopf würde z. B. Play und sofort Pause auslösen).
2. **Gleiches Safari** (zwei Fenster): BroadcastChannel `praesi-<id>`.
3. **Server**: `GET sync/ping` → `ok`, `POST sync/msg`, `GET sync/events` (Server-Sent Events). Der Server merkt sich den letzten Stand pro Präsentation.

Nachrichten: `{type:'state', idx, step, deck}`, `{type:'hello', role:'audience'|'presenter'}`, `{type:'ask'}`, `{type:'video'}`.

## Ansicht wählen
URL-Hash `#publikum` startet direkt die Publikumsansicht, `#referent` die Referentenansicht. Ohne Hash erscheint die Auswahl.

## Startposition
Wer eine Ansicht mitten im Vortrag neu lädt (z. B. die App beim An- oder Abstecken des Fernsehers), setzt vor dem Laden der Seite `window.__praesiStart = {idx, step, h, c}` (in der App per `WKUserScript` zu Dokumentbeginn). Die Ansicht startet dann auf dieser Folie bzw. diesem Klick statt auf Folie 1; `h`/`c` sind optional (Umfrage-Werte). Ungültige Werte werden ignoriert.
