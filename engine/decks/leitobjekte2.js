/* @deck {"title": "Leitobjekte Teil 2", "lang": "de", "fonts": ["syne", "manrope"]} */
/* Katalog der Leitobjekte aus engine/objects2.js. In einer echten Präsentation gibt es EIN Leitobjekt.
   Hier parkt jedes Objekt (a: 0), solange es nicht dran ist. Jede Folie: links Name und was es kann, rechts das Objekt, Klicks zeigen die Zustände. */
const tag = t => `<p class="tag" data-in="0">${t}</p>`;
const head = (t, sub) => `<h1 class="h" data-in="0" style="left:170px;top:300px;width:640px;font-size:86px">${t}</h1><p class="t" data-in="250" style="left:172px;top:520px;width:560px;font-size:32px">${sub}</p>`;
const OB = {
  gears: [{}, { n: 1 }, { n: 3, turn: 1 }, { n: 4, turn: 2, jam: 1 }],
  rocket: [{ y: 700 }, { thrust: .4, y: 700 }, { thrust: 1, lift: 260, trail: 1, y: 700 }, { thrust: 1, lift: 420, rot: 25, trail: 1, y: 700 }],
  bulb: [{}, { glow: 1 }, { glow: 1, rays: 1 }, { glow: .8, flick: 1 }],
  atom: [{}, { hl: 1 }, { excite: 1 }, { split: 1, shells: [0, 0, 0] }],
  coins: [{ stacks: [2, 2, 2] }, { stacks: [1, 3, 9] }, { stacks: [1, 2, 12], flip: 1 }],
  compass: [{}, { dir: 70 }, { dir: -130 }],
  candle: [{}, { burn: .5 }, { burn: .7, lit: 0 }],
  orbit: [{ n: 1 }, { n: 4 }, { n: 8 }, { n: 8, focus: 2, tilt: .6 }],
  skyline: [{ grow: .15 }, { grow: 1 }, { grow: 1, lights: .7 }],
  vessel: [{ level: .2 }, { level: .7 }, { level: .7, bubbles: 1 }],
  battery: [{ charge: 1 }, { charge: .1 }, { charge: .6, bolt: 1 }],
  lock: [{}, { key: 1 }, { key: 1, open: 1, glow: 1 }],
  domino: [{}, { fall: .45 }, { fall: 1 }],
  mountain: [{}, { prog: .5 }, { prog: 1, flag: 1 }],
  quill: [{}, { write: .5 }, { write: 1 }],
  thermo: [{ temp: 2 }, { temp: 22 }, { temp: 38 }],
  heart: [{}, { bpm: 130 }, { bpm: 0, crack: 1 }],
  chain: [{}, { brk: 1 }],
  cloud: [{}, { rain: 1 }, { rain: 1, storm: 1 }, { sun: 1 }]
};
const INFO = {
  gears: ['Zahnräder', 'Technik, Wirtschaft, System. Räder greifen ineinander, blockieren.'],
  rocket: ['Rakete', 'Raumfahrt, Start-up, Wachstum. Zündet, hebt ab, kippt.'],
  bulb: ['Glühbirne', 'Idee, Erfindung, Energie. Leuchtet, strahlt, flackert.'],
  atom: ['Atom', 'Chemie, Physik, Kernkraft. Schale hervorheben, Elektron springt, Spaltung.'],
  coins: ['Münzen', 'Geld, Ungleichheit, Steuern. Stapel wachsen, Münzwurf.'],
  compass: ['Kompass', 'Orientierung, Entdeckung, Werte. Nadel schwingt in neue Richtung.'],
  candle: ['Kerze', 'Erinnerung, Zeit, Religion. Brennt herunter, erlischt, Rauch.'],
  orbit: ['Sonnensystem', 'Weltbild, Raumfahrt. Planeten kommen dazu, einer im Fokus.'],
  skyline: ['Skyline', 'Stadt, Urbanisierung. Häuser wachsen, Fenster leuchten.'],
  vessel: ['Gefäß mit Pegel', 'Ressourcen, Klima, Chemie. Pegel steigt und schwappt.'],
  battery: ['Batterie', 'Energie, Erschöpfung. Entlädt sich, blinkt, lädt.'],
  lock: ['Schloss', 'Datenschutz, Freiheit. Schlüssel dreht, Bügel springt auf.'],
  domino: ['Dominosteine', 'Ursache und Wirkung, Kipppunkt. Fallen nacheinander.'],
  mountain: ['Berg mit Weg', 'Ziel, Fortschritt. Aufstieg, Fahne am Gipfel.'],
  quill: ['Feder', 'Literatur, Verfassung, Verträge. Schreibt Zeile für Zeile.'],
  thermo: ['Thermometer', 'Klima, Fieber, Konflikt. Steigt, wird rot.'],
  heart: ['Herz', 'Gesundheit, Gefühle. Schlägt schneller, bricht.'],
  chain: ['Kette', 'Freiheit, Lieferkette. Ein Glied bricht.'],
  cloud: ['Wolke', 'Wetter, Klima, Stimmung. Regen, Gewitter, Sonne.']
};
const BASE = {
  gears: { x: 1250, y: 520 }, rocket: { x: 1350 }, bulb: { x: 1350, y: 470 }, atom: { x: 1350, y: 540, bg: '#F2EFE8' }, coins: { x: 1350, y: 860 },
  compass: { x: 1350, y: 540 }, candle: { x: 1350, y: 880 }, orbit: { x: 1330, y: 560, scale: .95 }, skyline: { x: 1330, y: 880, w: 860 }, vessel: { x: 1350, y: 540 },
  battery: { x: 1330, y: 540 }, lock: { x: 1350, y: 560 }, domino: { x: 1330, y: 760, w: 820, size: 170 }, mountain: { x: 1330, y: 900, w: 900, h: 600 },
  quill: { x: 1380, y: 520 }, thermo: { x: 1350, y: 540 }, heart: { x: 1350, y: 470 }, chain: { x: 1330, y: 540, w: 900 }, cloud: { x: 1330, y: 430 }
};
const names = Object.keys(OB), layers = {};
names.forEach(n => { layers[n] = { type: 'object', obj: n, state: Object.assign({}, BASE[n], { a: 0 }), park: { a: 0 } }; });
const DECK = {
  id: 'LO2', fonts: ['700 100px Syne', '500 40px Manrope'], stageClass: 'l2-stage', duration: 12, sourceLevel: 'web',
  sources: [{ title: 'Google Fonts (SIL Open Font License)', site: 'Google Fonts', url: 'https://fonts.google.com/', accessed: '2026-12-07' }],
  layers,
  slides: names.map(n => {
    const st = OB[n], s = { steps: st.length - 1, html: tag(`obj: '${n}'`) + head(...INFO[n]),
      notes: st.map((x, k) => k ? 'Klick ' + k + ': ' + JSON.stringify(x) : INFO[n][0] + ' im Ausgangszustand.') };
    names.forEach(m => { s[m] = m === n ? (k => Object.assign({ a: 1 }, st[k])) : 'park'; });
    return s;
  }).concat([Object.assign({ quellen: true, notes: 'Quellen.' }, Object.fromEntries(names.map(m => [m, 'park'])))])
};
