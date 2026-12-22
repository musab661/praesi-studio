#!/usr/bin/env python3
"""Buchstaben-Umrisse für das Design "plakat" erzeugen (nur nötig, wenn Schrift oder Zeichenvorrat sich ändern).

Aufruf: python engine/glyphen.py Anybody[wdth,wght].ttf      (braucht: pip install fonttools uharfbuzz)
Schrift: Anybody von Etcetera Type Co, SIL Open Font License, github.com/google/fonts/tree/main/ofl/anybody
Ergebnis: engine/designs/plakat-schrift.js mit den Umrissen in drei Breiten (50, 100, 150 %), dazwischen rechnet das Design selbst.
"""
import json, pathlib, sys
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

import uharfbuzz as hb

UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜẞÀÁÂÃÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕØÙÚÛÝÞĀĂĄĆČĎĐĒĖĘĚĞĢĪĮİĶĹĻĽŁŃŅŇŌŐŒŔŘŚŞŠȘŤȚŪŮŰŲŴŶŹŻŽ'
CHARS = ''.join(dict.fromkeys(' 0123456789' + UP + 'abcdefghijklmnopqrstuvwxyzäöüßéèêáàâíìîóòôúùûñçåøæœ'
                              '.,:;!?¿¡\'"„“”‚‘’«»‹›()[]/&%+-–—−×÷=<>*#@°·•…§€£$¥²³½¼µ'))
KERN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789.,:!?-–„“’%'
S = 1000


def main(path):
    out, order, kern = {}, [], {}
    for w in (50, 100, 150):
        f = instantiateVariableFont(TTFont(path), {'wdth': w, 'wght': 900})
        k, cm, gs = S / f['head'].unitsPerEm, f.getBestCmap(), f.getGlyphSet()
        for ch in CHARS:
            n = cm.get(ord(ch))
            if n is None:
                continue
            pen = DecomposingRecordingPen(gs)
            gs[n].draw(pen)
            ops, xy = '', []
            for op, a in pen.value:
                if op == 'qCurveTo':  # auf einzelne Kurven aufteilen
                    if a[-1] is None:
                        raise SystemExit(f'{ch}: Umriss ohne Startpunkt')
                    for i, c in enumerate(a[:-1]):
                        e = a[-1] if i == len(a) - 2 else ((c[0] + a[i + 1][0]) / 2, (c[1] + a[i + 1][1]) / 2)
                        ops += 'Q'
                        xy += [*c, *e]
                elif op in ('moveTo', 'lineTo'):
                    ops += op[0].upper()
                    xy += a[0]
                elif op == 'closePath':
                    ops += 'Z'
            q = out.setdefault(ch, [ops, []])
            if q[0] != ops:
                raise SystemExit(f'{ch}: Umrisse passen bei Breite {w} nicht zusammen')
            q[1].append([round(gs[n].width * k), *[round(v * k) for v in xy]])
        p = pathlib.Path('/tmp/_glyphen.ttf')
        f.save(p)
        face = hb.Font(hb.Face(hb.Blob.from_file_path(str(p))))
        adv = lambda t, kr: sum(g.x_advance for g in shape(face, t, kr))
        for a in KERN:
            for b in KERN:
                d = round((adv(a + b, True) - adv(a + b, False)) * k)
                kern.setdefault(a + b, []).append(d)
    kern = {p: v for p, v in kern.items() if any(abs(x) > 3 for x in v)}
    cap = max(v for v in out['H'][1][1][2::2])
    dst = pathlib.Path(__file__).parent / 'designs' / 'plakat-schrift.js'
    dst.write_text('/* Erzeugt mit engine/glyphen.py. Schrift "Anybody" (Etcetera Type Co, SIL Open Font License 1.1), Stärke 900, Breite 50/100/150 */\n'
                   'const PLAKAT_SCHRIFT=' + json.dumps({'cap': cap, 'g': out, 'k': kern}, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(dst.name, f'{dst.stat().st_size / 1024:.0f} KB', len(out), 'Zeichen,', len(kern), 'Paare, Versalhöhe', cap, '· fehlen:', ''.join(c for c in CHARS if c not in out))


def shape(font, text, kerning):
    b = hb.Buffer()
    b.add_str(text)
    b.guess_segment_properties()
    hb.shape(font, b, {'kern': kerning, 'liga': False})
    return b.glyph_positions


main(sys.argv[1])
