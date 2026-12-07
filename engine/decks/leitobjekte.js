/* @deck {"title": "Leitobjekte", "lang": "de", "fonts": ["playfair", "body", "garamond"]} */
/* Katalog der Leitobjekte aus engine/objects.js: Buch, DNA, Globus, Waage, Baum, Sanduhr und ein eigenes Objekt (Herz).
   In einer echten Präsentation gibt es EIN Leitobjekt, das durch alle Folien geht. Hier parken die anderen, solange sie nicht dran sind.
   Danach drei Folien mit den Effekten aus engine/fx.js (Schreibmaschine, Fallblatt, Zählwerk, Buchstaben, Karten, Spotlight). */
const PARK = 'park';
const tag = t => `<p class="tag" data-in="0">${t}</p>`;
const head = (t, sub, y) => `<h1 class="h" data-in="0" style="left:170px;top:${y || 300}px;width:640px;font-size:84px">${t}</h1>` +
  (sub ? `<p class="t" data-in="250" style="left:172px;top:${(y || 300) + 210}px;width:600px;font-size:34px">${sub}</p>` : '');
const step = (k, t, y) => `<div data-step="${k}"><p class="t" style="left:172px;top:${y}px;width:620px;font-size:30px"><span class="acc">Klick ${k}:</span> ${t}</p></div>`;
/* eigenes Objekt: ein schlagendes Herz mit EKG-Linie */
function heart(g, s, T, o) {
  const beat = t => { const p = (t * s.bpm / 60) % 1; return Math.exp(-Math.pow((p - .1) / .05, 2)) + .5 * Math.exp(-Math.pow((p - .3) / .06, 2)); };
  const b = o.stat ? 0 : beat(T), k = s.size * (1 + .07 * b);
  g.globalAlpha = K.clamp(s.a); g.save(); g.translate(s.x, s.y); g.scale(k / 100, k / 100);
  g.fillStyle = K.css(s.c); g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-10, 18, -55, -5, -55, -38); g.bezierCurveTo(-55, -62, -28, -75, 0, -48);
  g.bezierCurveTo(28, -75, 55, -62, 55, -38); g.bezierCurveTo(55, -5, 10, 18, 0, 30); g.fill();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-28, -45, 12, 7, -.6, 0, K.TAU); g.fill(); g.restore();
  /* EKG: Linie läuft von links nach rechts, Zacke bei jedem Schlag */
  const x0 = s.x - 420, x1 = s.x + 420, y = s.y + s.size * 1.1; g.strokeStyle = K.css(s.c, .85); g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath();
  for (let x = x0; x <= x1; x += 3) { const tt = T - (x1 - x) / 420, v = o.stat ? 0 : beat(tt), fade = K.clamp((x - x0) / 120) * K.clamp((x1 - x) / 120);
    const yy = y - 70 * (Math.exp(-Math.pow(((tt * s.bpm / 60) % 1 - .1) / .015, 2)) - .3 * Math.exp(-Math.pow(((tt * s.bpm / 60) % 1 - .13) / .015, 2))) * fade * (o.stat ? 0 : 1);
    x === x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
  g.stroke(); g.globalAlpha = 1;
}
const DECK = {
  id: 'LO', fonts: ['600 100px Playfair', '500 40px Body', '500 40px Garamond'], stageClass: 'lo-stage', duration: 10, sourceLevel: 'web',
  sources: [
    { title: 'Admin 0 – Countries (1:110m)', site: 'Natural Earth', url: 'https://www.naturalearthdata.com/downloads/110m-cultural-vectors/', accessed: '2026-12-07', short: 'Natural Earth' },
    { title: 'Google Fonts (SIL Open Font License)', site: 'Google Fonts', url: 'https://fonts.google.com/', accessed: '2026-12-07' }
  ],
  layers: {
    book: { type: 'object', obj: 'book', state: { x: 1300, y: 560, w: 330, h: 450, open: 0, pitch: 30, title: 'Das Buch', font: 'Garamond, serif', cover: '#5E2B2B', a: 1 },
      park: { x: 1300, y: 1300, a: 0, open: 0, page: 0 } },
    dna: { type: 'object', obj: 'helix', state: { x: 1340, y: 560, len: 1000, r: 105, a: 1, bg: '#F5F2EB' }, park: { x: 2400, a: 0 } },
    globe: { type: 'object', obj: 'globe', state: { x: 1350, y: 540, r: 360, a: 1, sea: '#D6E2EC', land: '#BFCDB5', hlc: '#C0584A', ptc: '#2F4B8F', arcc: '#2F4B8F' },
      park: { x: 1300, y: 1500, r: 200, a: 0 } },
    waage: { type: 'object', obj: 'scale', state: { x: 1290, y: 330, w: 700, h: 500, a: 1 }, park: { y: 1400, a: 0 } },
    baum: { type: 'object', obj: 'tree', state: { x: 1360, y: 950, h: 220, grow: 1, ground: 1, a: 1 }, park: { grow: 0, leaf: 0, a: 0 } },
    sand: { type: 'object', obj: 'hourglass', state: { x: 1300, y: 540, h: 520, w: 280, a: 1 }, park: { y: 1500, a: 0 } },
    herz: { type: 'object', state: { x: 1300, y: 480, size: 190, bpm: 62, c: '#C0584A', a: 0 }, draw: heart, park: { a: 0 } }
  },
  slides: [
    { steps: 3, html: tag('Leitobjekt: Buch') + head('Ein Buch, das lebt', 'Liegt, öffnet sich, blättert um, leuchtet.') + step(1, 'öffnet sich', 620) + step(2, 'eine Seite wird umgeblättert', 670) + step(3, 'Licht und schwebende Punkte', 720),
      notes: ['Das Buch liegt geschlossen da.', 'Klick 1: Es öffnet sich.', 'Klick 2: Eine Seite biegt sich und wird umgeblättert.', 'Klick 3: Licht und schwebende Lichtpunkte, z. B. für ein heiliges Buch.'],
      book: k => ({ open: k >= 1 ? 1 : 0, page: k >= 2 ? 1 : 0, glow: k >= 3 ? 1 : 0, motes: k >= 3 ? 1 : 0 }), dna: PARK, globe: PARK, waage: PARK, baum: PARK, sand: PARK, herz: PARK },
    { steps: 1, html: tag('Leitobjekt: Buch') + head('Es bleibt da', 'Auf der nächsten Folie wandert es, dreht sich und blättert weiter.') + step(1, 'zwei Seiten weiter', 620),
      notes: ['Das Buch zieht nach rechts oben, dreht sich und zeigt zweispaltige Seiten wie in einer Schrift.', 'Klick: zwei Blätter weiter.'],
      book: k => ({ x: 1340, y: 520, scale: 1.12, yaw: -14, pitch: 22, roll: -4, open: 1, page: k ? 3 : 1, style: 'verse', glow: .55, motes: .5 }) },
    { steps: 2, html: tag('Leitobjekt: DNA') + head('Ein Strang durch alles', 'Dreht sich ruhig. Teile treten hervor, eine Mutation leuchtet auf.') + step(1, 'ein Abschnitt tritt hervor', 620) + step(2, 'eine Mutation', 670),
      notes: ['Die Doppelhelix dreht sich langsam.', 'Klick 1: Ein Abschnitt (ein Gen) tritt hervor, der Rest wird blass.', 'Klick 2: Ein Basenpaar ändert sich: eine Mutation.'],
      book: PARK, dna: k => ({ hl: k >= 1 ? [.42, .62] : [0, 1], mut: k >= 2 ? .52 : -1 }) },
    { steps: 1, html: tag('Leitobjekt: DNA') + head('Öffnen und verdoppeln', 'Wie ein Reißverschluss, dann legen sich neue Stränge an.') + step(1, 'neue Stränge, zwei Helices', 620),
      notes: ['Die Helix öffnet sich von links wie ein Reißverschluss.', 'Klick: An jeden alten Strang legt sich ein neuer: zwei Helices.'],
      dna: k => ({ unzip: 1, rep: k ? 1 : 0, gap: 1.7 }) },
    { steps: 2, html: tag('Leitobjekt: Globus') + head('Die Welt dreht sich', 'Echte Ländergrenzen, Länder hervorheben, Wege einzeichnen.') + step(1, 'heranzoomen, ein Land leuchtet', 620) + step(2, 'Bögen zwischen Orten', 670),
      notes: ['Der Globus dreht sich langsam.', 'Klick 1: Er dreht nach Europa, zoomt heran, Deutschland leuchtet auf.', 'Klick 2: Bögen von Berlin nach New York und Tokio.'],
      dna: PARK, globe: k => k === 0 ? { spin: 6 } : k === 1 ? { lon: 12, lat: 46, r: 470, spin: 0, hl: ['DEU'] } :
        { lon: -20, lat: 40, r: 380, spin: 0, hl: ['DEU'], pts: [[13.4, 52.5], [-74, 40.7], [139.7, 35.7]], arcs: [[13.4, 52.5, -74, 40.7], [13.4, 52.5, 139.7, 35.7]], arcp: 1 } },
    { steps: 2, html: tag('Leitobjekt: Waage') + head('Abwägen', 'Für Pro und Contra: Gewichte fallen in die Schalen, der Balken schwingt nach.') + step(1, 'zwei Argumente links', 620) + step(2, 'drei rechts', 670),
      notes: ['Die Waage steht im Gleichgewicht.', 'Klick 1: Zwei Gewichte fallen links hinein, die Waage kippt.', 'Klick 2: Drei Gewichte rechts, sie kippt zur anderen Seite.'],
      globe: PARK, waage: k => ({ l: k >= 1 ? 2 : 0, r: k >= 2 ? 3 : 0, tilt: k === 1 ? -12 : k >= 2 ? 7 : 0 }) },
    { steps: 3, html: tag('Leitobjekt: Baum') + head('Wachsen und vergehen', 'Wächst aus dem Boden, verfärbt sich, verliert Blätter, zeigt Wurzeln.') + step(1, 'Herbst', 620) + step(2, 'die Blätter fallen', 670) + step(3, 'Wurzeln', 720),
      notes: ['Der Baum wächst aus dem Boden.', 'Klick 1: Die Blätter färben sich.', 'Klick 2: Sie segeln zu Boden.', 'Klick 3: Unter der Erde werden die Wurzeln sichtbar.'],
      waage: PARK, baum: k => ({ grow: 1, leaf: 1, lc: k >= 1 ? '#D98A3D' : '#6E9E57', lc2: k >= 1 ? '#C4573A' : '#A6C77A', fall: k >= 2 ? 1 : 0, roots: k >= 3 ? 1 : 0 }) },
    { steps: 3, html: tag('Leitobjekt: Sanduhr') + head('Die Zeit läuft', 'Sand rinnt, die Uhr wird umgedreht.') + step(1, 'der Sand rinnt', 620) + step(2, 'umdrehen', 670) + step(3, 'er rinnt zurück', 720),
      notes: ['Eine Sanduhr, oben voll.', 'Klick 1: Der Sand rinnt nach unten.', 'Klick 2: Sie wird umgedreht.', 'Klick 3: Der Sand rinnt wieder.'],
      baum: PARK, sand: k => ({ down: k === 0 ? 0 : k >= 3 ? .25 : .8, flip: k >= 2 ? 1 : 0, _dur: k === 1 || k === 3 ? 2.6 : 1.8 }) },
    { steps: 1, html: tag('Eigenes Leitobjekt') + head('Für jedes Thema', 'Gibt es kein fertiges Objekt, zeichnet die Präsentation ihr eigenes. Hier: ein Herz mit Puls.') + step(1, 'der Puls steigt', 700),
      notes: ['Ein eigenes Objekt, direkt in der Präsentation gezeichnet: ein Herz, das schlägt, mit EKG-Linie.', 'Klick: Der Puls steigt, das Herz wird größer und dunkler.'],
      sand: PARK, herz: k => ({ a: 1, bpm: k ? 120 : 62, size: k ? 220 : 190, c: k ? '#A63A3A' : '#C0584A' }) },
    /* Effekte auf der Folie (engine/fx.js): reines HTML, laufen mit den Klicks */
    { steps: 2, html: tag('Effekt: Schreibmaschine und Fallblatt') +
        `<h1 class="h" data-fx="type" data-mode="strike" data-in="200" data-v="Die Erde ist eine Scheibe.|Die Erde ist eine Kugel." style="left:170px;top:230px;width:780px;font-size:74px"></h1>` +
        `<p class="t" data-in="500" style="left:172px;top:640px;width:640px;font-size:30px">Tippt sich selbst. Korrekturen werden durchgestrichen.</p>` +
        `<div class="lo-board" data-in="300" data-whole style="left:1040px;top:330px"><p class="lo-bl"><span>Zeit</span><span>Ziel</span></p>` +
        `<div class="lo-row"><div data-fx="flap" data-v="08:15|09:40|11:05"></div><div data-fx="flap" data-len="8" data-v="BERLIN|NEW YORK|TOKIO"></div></div></div>`,
      notes: ['Die Überschrift tippt sich selbst, rechts klappert eine Fallblatt-Anzeige.', 'Klick 1: Die Aussage wird durchgestrichen und korrigiert, die Anzeige springt um.', 'Klick 2: Die Anzeige springt noch einmal um.'],
      herz: PARK },
    { steps: 2, html: tag('Effekt: Zählwerk und Buchstaben') + head('Rollen und umbauen', 'Ziffern rollen wie ein Zählwerk. Gleiche Buchstaben wandern an ihren neuen Platz, neue spalten sich ab.', 260) +
        `<p class="h lo-num" data-fx="roll" data-in="300" data-v="60|3.600|86.400" style="left:1000px;top:330px;width:760px">60</p>` +
        `<p class="t lo-unit" data-fx="letters" data-in="500" data-v="Sekunden pro Minute|Sekunden pro Stunde|Sekunden pro Tag" style="left:1006px;top:560px;width:760px">Sekunden pro Minute</p>`,
      notes: ['Rechts eine große Zahl: 60 Sekunden pro Minute.', 'Klick 1: Das Zählwerk rollt auf 3.600, aus „Minute“ wird „Stunde“.', 'Klick 2: 86.400 Sekunden pro Tag.'] },
    { steps: 3, html: tag('Effekt: Karten und Spotlight') + head('Umdrehen und hinsehen', 'Karten zeigen ihre Rückseite, das Licht folgt dem, worüber gerade gesprochen wird.', 230) +
        [['Ein Thema', 'Religion', 'heiliges Buch'], ['Ein Objekt', 'Genetik', 'DNA-Strang'], ['Ein roter Faden', 'Geschichte', 'Sanduhr']].map(([f, t, o], i) =>
          `<div data-fx="flip" data-at="${i + 1}" data-in="${300 + i * 150}" style="left:${930 + i * 320}px;top:330px;width:280px;height:380px">` +
          `<div class="lo-card"><b>${i + 1}</b><span>${f}</span></div><div class="lo-card lo-back"><span>${t}</span><i>→</i><span>${o}</span></div></div>`).join('') +
        `<div data-fx="spot" data-v="off|1070,520,260|1390,520,260|1710,520,260" data-dim=".55"></div>`,
      notes: ['Drei Karten, noch verdeckt.', 'Klick 1: Das Licht fällt auf die erste Karte, sie dreht sich um: Religion, heiliges Buch.', 'Klick 2: Genetik, DNA-Strang.', 'Klick 3: Geschichte, Sanduhr.'] },
    { quellen: true, herz: PARK, book: { x: 1500, y: 1500, a: 0 },
      notes: { short: '• Quellen\n• Danke', long: 'Die Ländergrenzen stammen von Natural Earth, die Schriften von Google Fonts.' } }
  ]
};
