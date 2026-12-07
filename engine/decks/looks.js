/* @deck {"title": "Looks: Bilder und Hintergründe", "lang": "de", "style": "editorial", "fonts": ["mono"], "media": {"FOTO": "nachher.jpg"}} */
/* Katalog der Bild-Behandlungen (img-*) und Hintergründe (bg-*) aus engine/looks.css. Bild: selbst erzeugte Landschaft. */
const F = 'data:image/jpeg;base64,__FOTO__';
const tag = t => `<p class="tag" data-in="0">${t}</p>`;
const tile = (cls, i, kind) => { const c = i % 3, r = Math.floor(i / 3), x = 200 + c * 520, y = 200 + r * 400;
  return (kind === 'img' ? `<div class="${cls}" data-in="${100 + i * 80}" style="left:${x}px;top:${y}px;width:460px;height:280px"><img src="${F}"></div>`
    : `<div class="${cls}" data-in="${100 + i * 80}" style="left:${x}px;top:${y}px;width:460px;height:280px;border-radius:12px;box-shadow:0 0 0 1px rgba(0,0,0,.08)"></div>`) +
    `<p class="t lk" data-in="${150 + i * 80}" style="left:${x}px;top:${y + 300}px">${cls}</p>`; };
const page = (title, list, kind) => ({ html: tag(title) + list.map((c, i) => tile(c, i, kind)).join(''), notes: title });
const IMG = [['img-duotone', 'img-mono', 'img-sepia', 'img-tint', 'img-blueprint', 'img-riso'], ['img-halftone', 'img-grain img-mono', 'img-vignette', 'img-crt', 'img-circle', 'img-arch'],
  ['img-blob', 'img-round', 'img-fade-left', 'img-fade-bottom', 'img-torn', 'img-polaroid'], ['img-museum', 'img-tape', 'img-window', 'img-phone', 'img-sticker', 'img-duotone img-halftone']];
const BG = [['bg-paper', 'bg-grid', 'bg-dots', 'bg-lines', 'bg-blueprint', 'bg-chalk'], ['bg-newsprint', 'bg-topo', 'bg-mesh', 'bg-glow', 'bg-linen', 'bg-sunburst'], ['bg-stripes', 'bg-split', 'bg-halftone', 'bg-kraft', 'bg-space', 'bg-paper bg-dots']];
const DECK = { id: 'LK', layers: {}, duration: 5, sourceLevel: 'web',
  sources: [{ title: 'Google Fonts (SIL Open Font License)', site: 'Google Fonts', url: 'https://fonts.google.com/', accessed: '2026-12-07' }],
  slides: [...IMG.map((l, i) => page('Bild-Behandlungen ' + (i + 1) + '/4', l, 'img')), ...BG.map((l, i) => page('Hintergründe ' + (i + 1) + '/3', l, 'bg'))] };
