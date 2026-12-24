#!/usr/bin/env python3
"""Prüft, ob jeder Text L("…") aus app/Praesi/*.swift in en.lproj/Localizable.strings steht. Aufruf: python3 app/texte.py"""
import glob, os, re, sys
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Praesi')
STR = r'"((?:[^"\\]|\\.)*)"'
code = {k for f in glob.glob(os.path.join(H, '*.swift')) for k in re.findall(r'\bL\(' + STR, open(f, encoding='utf-8').read())}
en = dict(re.findall(r'^' + STR + r' = ' + STR + r';$', open(os.path.join(H, 'en.lproj', 'Localizable.strings'), encoding='utf-8').read(), re.M))
bad = [f'fehlt auf Englisch: {k}' for k in sorted(code - set(en))] + [f'nicht mehr benutzt: {k}' for k in sorted(set(en) - code)]
bad += [f'andere Platzhalter: {k}' for k in sorted(code & set(en)) if sorted(re.findall(r'\{\d\}', k)) != sorted(re.findall(r'\{\d\}', en[k]))]
print('\n'.join(bad) or f'{len(code)} Texte, alle auf Englisch vorhanden'); sys.exit(bool(bad))
