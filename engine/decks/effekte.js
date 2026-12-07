/* @deck {"title": "Effekte Teil 2", "lang": "de", "fonts": ["bricolage", "body", "hand", "mono", "typewriter", "neon", "condensed"], "media": {"VOR": "vorher.jpg", "NACH": "nachher.jpg"}} */
/* Katalog der Effekte aus engine/fx2.js. Jede Folie zeigt einen Effekt links erklärt, rechts in Aktion. Klicken = nächster Zustand.
   Bilder: selbst erzeugte Landschaft (engine/decks/effekte/), frei nutzbar. */
const VOR = 'data:image/jpeg;base64,__VOR__', NACH = 'data:image/jpeg;base64,__NACH__';
const tag = t => `<p class="tag" data-in="0">${t}</p>`;
const head = (t, sub) => `<h1 class="h" data-in="0" style="left:170px;top:300px;width:620px;font-size:88px">${t}</h1>` +
  `<p class="t" data-in="250" style="left:172px;top:520px;width:560px;font-size:32px">${sub}</p>`;
const S = (name, t, sub, demo, steps, notes) => ({ steps, html: tag('data-fx="' + name + '"') + head(t, sub) + demo, notes: notes || Array.from({ length: steps + 1 }, (_, k) => k ? 'Klick ' + k + ': nächster Zustand.' : 'Ausgangszustand von ' + name + '.') });
const R = 'left:900px;top:260px';
const DECK = {
  id: 'FX2', fonts: ['700 100px Bricolage', '500 40px Body', '600 40px Hand', '500 40px Mono', '400 40px Typewriter', '400 40px Neon', '500 40px Condensed'], stageClass: 'e-stage', duration: 15, sourceLevel: 'web',
  sources: [{ title: 'Google Fonts (SIL Open Font License)', site: 'Google Fonts', url: 'https://fonts.google.com/', accessed: '2026-12-07' }],
  layers: {},
  slides: [
    S('scramble', 'Entschlüsseln', 'Zufallszeichen werden zu Text. Code, Geheimnis, Daten.', `<p class="e-big e-mono" data-fx="scramble" data-in="300" data-v="ENIGMA|BROKEN 1941" style="${R};font-size:96px">ENIGMA</p>`, 1),
    S('slot', 'Wort rollt', 'Ein Wort im Satz wechselt wie ein Spielautomat.', `<p class="e-big" data-in="300" style="${R};font-size:84px;width:900px">Wir brauchen <span class="acc" data-fx="slot" data-v="Energie|Wasser|Zeit">Energie</span>.</p>`, 2),
    S('words', 'Wörter umstellen', 'Satzbau, Formeln, Reihenfolge. Gleiche Wörter wandern.', `<p class="e-big" data-fx="words" data-in="300" style="${R};font-size:80px" data-v="Gestern habe ich gelernt|Ich habe gestern gelernt|Habe ich gestern gelernt?">Gestern habe ich gelernt</p>`, 2),
    S('glitch', 'Glitch', 'Kurzes Flackern beim Wechsel. Fake News, Fehler. Sparsam.', `<p class="e-big e-mono" data-fx="glitch" data-in="300" style="${R};font-size:96px" data-v="ECHT|GEFÄLSCHT">ECHT</p>`, 1),
    S('write', 'Handschrift', 'Text schreibt sich von links nach rechts.', `<p class="e-hand" data-fx="write" data-in="300" style="${R};font-size:120px" data-v="Liebe Anna,|Dein Max">Liebe Anna,</p>`, 1),
    S('neon', 'Neon', 'Leuchtschrift flackert an. Nacht, Stadt, 80er.', `<div class="e-dark" style="left:860px;top:220px;width:900px;height:520px"><p class="e-neon" data-fx="neon" data-in="300" style="left:110px;top:150px;font-size:150px" data-v="OPEN|CLOSED">OPEN</p></div>`, 1),
    S('fill', 'Füllen', 'Schrift füllt sich wie ein Gefäß. Prozent, Fortschritt.', `<p class="e-huge" data-fx="fill" data-in="300" style="${R};font-size:320px" data-v="20|71">71%</p>`, 1),
    S('mark', 'Markieren', 'Textmarker, unterstreichen, einkreisen, durchstreichen.', `<p class="e-txt" data-fx="mark" data-in="300" style="${R};width:860px;font-size:58px">Die <mark>Mehrheit</mark> stimmte <mark data-shape="underline">dagegen</mark>, aber <mark data-shape="circle">knapp</mark> und <mark data-shape="strike">einstimmig</mark>.</p>`, 4),
    S('redact', 'Geschwärzt', 'Akte wird aufgedeckt (oder mit data-mode="cover" zensiert).', `<p class="e-type" data-fx="redact" data-in="300" style="${R};width:860px;font-size:48px">Agent <mark>K. Fuchs</mark> übergab am <mark>14. Juni</mark> die Pläne in <mark>Santa Fe</mark>.</p>`, 3),
    S('stamp', 'Stempel', 'Knallt auf die Folie. Genehmigt, abgelehnt, geheim.', `<p class="e-type" data-in="300" style="${R};width:780px;font-size:42px">Antrag Nr. 1138<br>Asyl, Familie Haddad</p><p class="e-stamp" data-fx="stamp" data-v="|ABGELEHNT|ANERKANNT" style="left:1050px;top:520px;font-size:90px"></p>`, 2),
    S('focus', 'Fokus wandert', '"On the one hand … on the other". Rest tritt zurück.', `<div class="e-list" data-fx="focus" data-in="300" style="${R};font-size:56px"><p>Arbeitsplätze</p><p>Umwelt</p><p>Kosten</p></div>`, 3),
    S('check', 'Abhaken', 'Liste wird Punkt für Punkt erledigt.', `<div class="e-list" data-fx="check" data-in="300" style="${R};font-size:54px"><p>Ziel 1: Armut</p><p>Ziel 2: Hunger</p><p>Ziel 3: Gesundheit</p></div>`, 3),
    { steps: 2, html: tag('data-fx="link"') + head('Verbinden', 'Begriffe vernetzen sich, Ursache → Wirkung.') +
      `<p class="e-node" data-node="a" data-in="200" style="left:960px;top:260px">CO₂</p><p class="e-node" data-node="b" data-in="300" style="left:1450px;top:330px">Wärme</p>` +
      `<p class="e-node" data-node="c" data-in="400" style="left:1000px;top:640px">Eis schmilzt</p><p class="e-node" data-node="d" data-in="500" style="left:1480px;top:720px">Meer steigt</p>` +
      `<svg data-fx="link" data-v="a>b|b>c|c>d, b>d"></svg>`, notes: ['Begriffe stehen da.', 'Klick 1: CO₂ führt zu Wärme.', 'Klick 2: Wärme lässt Eis schmelzen, beides lässt das Meer steigen.'] },
    S('ping', 'Orte pulsieren', 'Markierungen auf Bild oder Karte, mit Beschriftung.', `<div data-fx="ping" data-in="300" data-v="300,400|1050,330; 700,620" style="left:860px;top:220px;width:960px;height:600px;border-radius:18px;overflow:hidden;background:url(${NACH}) center/cover"><p class="fx-pl e-lab">Quelle</p><p class="fx-pl e-lab">Gipfel</p><p class="fx-pl e-lab">See</p></div>`, 1),
    S('meter', 'Tacho', 'Zeiger schwingt auf den Wert. Risiko, Tempo, Stimmung.', `<div data-fx="meter" data-in="300" data-v="22|87" data-suf=" %" style="left:960px;top:260px;width:700px;height:440px;font-size:400px"></div>`, 1),
    S('ring', 'Ring', 'Anteil als Ring mit Zahl.', `<div data-fx="ring" data-in="300" data-v="38|64" style="left:1050px;top:220px;width:520px;height:520px;font-size:130px"></div>`, 1),
    S('waffle', 'Hundert Kästchen', '"23 von 100" als Raster.', `<div data-fx="waffle" data-in="300" data-v="23|61" style="left:1000px;top:200px;width:620px"></div>`, 1),
    S('race', 'Balken-Rennen', 'Reihen sortieren sich nach Wert um.', `<div data-fx="race" data-in="300" data-suf=" GW" style="left:860px;top:300px;width:960px"><div data-v="230|1100">China</div><div data-v="180|420" data-c="#8C93A8">USA</div><div data-v="250|260" data-c="#8C93A8">Deutschland</div><div data-v="40|180" data-c="#8C93A8">Indien</div></div>`, 1, ['Erfundene Demo-Werte, nur zum Zeigen des Effekts.', 'Klick: Reihen sortieren sich um.']),
    S('tally', 'Strichliste', 'Zählen wie von Hand.', `<p data-fx="tally" data-in="300" data-v="4|13" style="left:980px;top:330px;font-size:200px;color:var(--ink)"></p>`, 1),
    S('clock', 'Uhr', 'Zeiger drehen vorwärts. "Fünf vor zwölf".', `<div data-fx="clock" data-in="300" data-v="10:10|11:55" data-num="roman" style="left:1080px;top:200px;width:560px;height:560px"></div>`, 1),
    S('calendar', 'Abreißkalender', 'Altes Blatt reißt ab, neues Datum.', `<div data-fx="calendar" data-in="300" data-v="9 NOV 1989|3 OKT 1990" style="left:1100px;top:220px;width:480px;height:520px"></div>`, 1),
    S('chat', 'Chat', 'Nachrichten mit Tipp-Punkten.', `<div data-fx="chat" data-in="300" style="left:960px;top:180px;width:760px;height:700px;font-size:40px"><p>Hast du die News gesehen?</p><p class="me">Welche?</p><p>Die Schule fällt morgen aus!</p><p class="me">Quelle?</p></div>`, 3),
    S('compare', 'Vorher / Nachher', 'Trennlinie schiebt sich durchs Bild.', `<div data-fx="compare" data-in="300" data-v="100|50|0" style="left:860px;top:220px;width:960px;height:600px;border-radius:18px"><img src="${VOR}"><img src="${NACH}"></div>`, 2),
    S('lens', 'Lupe', 'Vergrößert ein Detail.', `<div data-fx="lens" data-in="300" data-v="off|700,180,150,2.4|300,450,120,3" style="left:860px;top:220px;width:960px;height:600px;border-radius:18px"><img src="${NACH}" style="border-radius:18px"></div>`, 2),
    S('pan', 'Kamerafahrt', 'Langsamer Zoom auf ein Detail (Ken Burns).', `<div data-fx="pan" data-in="300" data-v=".5,.5,1|.72,.3,2.2|.25,.75,1.8" style="left:860px;top:220px;width:960px;height:600px;border-radius:18px"><img src="${NACH}"></div>`, 2),
    S('develop', 'Entwickeln', 'Wie ein Polaroid.', `<div class="e-pola" data-in="300" style="left:1040px;top:180px;width:600px;height:680px"><div data-fx="develop" style="left:30px;top:30px;width:540px;height:520px;overflow:hidden"><img src="${NACH}" style="width:100%;height:100%;object-fit:cover"></div></div>`, 1),
    S('colorize', 'Farbig werden', 'Schwarzweiß wird farbig. Damals → heute.', `<div data-fx="colorize" data-in="300" style="left:860px;top:220px;width:960px;height:600px;border-radius:18px"><img src="${NACH}"></div>`, 1),
    S('tiles', 'Zerfallen', 'Bild zerfällt in Kacheln (und setzt sich zusammen).', `<div data-fx="tiles" data-in="300" data-v="0|1" style="left:860px;top:220px;width:960px;height:600px"><img src="${NACH}" style="width:100%;height:100%"></div>`, 1),
    S('pixel', 'Verpixeln', 'Anonym, Auflösung, Überwachung.', `<div data-fx="pixel" data-in="300" data-v="1|36" style="left:860px;top:220px;width:960px;height:600px;border-radius:18px;overflow:hidden"><img src="${NACH}"></div>`, 1),
    S('signal', 'Signal', 'Laufende Kurve: Herzschlag, Puls, Nulllinie.', `<div data-fx="signal" data-in="300" data-v="62|140,1.2|0" style="left:880px;top:330px;width:900px;height:260px"></div>`, 2),
    S('route', 'Route', 'Weg zeichnet sich mit wanderndem Punkt.', `<svg data-fx="route" data-in="300" data-v="0|.45|1" viewBox="0 0 1920 1080" style="left:0;top:0;width:1920px;height:1080px"><path d="M960 820 C1100 600 1250 860 1380 640 S1650 300 1760 260"/></svg>`, 2),
    S('fan', 'Fächer', 'Stapel → Fächer → Reihe.', `<div data-fx="fan" data-in="300" data-v="stack|fan|row" style="left:860px;top:240px;width:960px;height:560px">${['A', 'B', 'C', 'D'].map((t, i) => `<div class="e-card" style="width:220px;height:300px">${t}</div>`).join('')}</div>`, 2)
  ]
};
