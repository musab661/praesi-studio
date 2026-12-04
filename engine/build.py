"""Baut alle Präsentationen aus engine/ nach decks/.  Aufruf: python build.py"""
import base64, os
H = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(H, 'assets')
OUT = os.path.join(H, '..', 'decks')
b64 = lambda f: base64.b64encode(open(os.path.join(A, f), 'rb').read()).decode()
def ff(name, f, w='400'):
    return f'@font-face{{font-family:{name};src:url(data:font/ttf;base64,{b64(f)}) format("truetype");font-weight:{w};font-display:block}}'
rd = lambda f: open(os.path.join(H, f), encoding='utf-8').read()
shell, common = rd('shell.html'), rd('common.js')
DB = [ff('Display', 'display.ttf'), ff('Body', 'body.ttf', '100 1000')]
MO = [ff('Mont', 'montserrat.ttf', '100 900')]
CSS_DOTS = '''
:root{--startbg:#fff;--startink:#1B2233}
.stage{background:#fff}#aud{background:#fff}
.pcv{position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:1}
.disp{font-family:Display,Impact,sans-serif;font-weight:400;line-height:.95;color:#1B2233}
.lab{font-family:Body,system-ui,sans-serif;font-weight:500;color:#707B92}
.src{font-family:Body,system-ui,sans-serif;font-size:22px;color:#8A93A8;left:200px;top:1000px}
.slide>[data-step],.slide>[data-until]{inset:0}
.slide [data-step]>*,.slide [data-until]>*{position:absolute;margin:0}
.tag{font-family:Body,system-ui,sans-serif;font-weight:600;font-size:24px;color:#9AA2B5;left:200px;top:70px}
.hand{font-family:Body,system-ui,sans-serif;font-weight:700;font-style:italic;color:rgb(214,96,72)}'''
CSS_X = '''
:root{--startbg:#0E1424;--startink:#E8ECF5}#aud{background:#0E1424}
.x-stage{background:radial-gradient(ellipse at 60% 40%,#17213A 0%,#0E1424 60%,#0A0F1C 100%)}
.pcv{position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:1}
.x-disp{font-family:Mont,sans-serif;font-weight:800;line-height:1;color:#E8ECF5;letter-spacing:-.01em}
.x-txt{font-family:Mont,sans-serif;font-weight:500;color:#E8ECF5;line-height:1.25}
.x-src{font-family:Mont,sans-serif;font-size:22px;color:#6E7A98;left:180px;top:1000px}'''
CSS_Y = '''
:root{--startbg:#EEF1EC;--startink:#22302C}#aud{background:#EEF1EC}
.y-stage{background:#EEF1EC}.y-cam{position:absolute;left:0;top:0;transform-origin:0 0}
.y-base{fill:none;stroke:#D5DCD5;stroke-width:34;stroke-linecap:round}
.y-road{fill:none;stroke:#33433E;stroke-width:34;stroke-linecap:round}
.y-mid{fill:none;stroke:#fff;stroke-width:4;stroke-dasharray:26 30;opacity:.75}
.y-stop{opacity:0;transition:opacity .6s ease}.y-stop.on{opacity:1;transition:opacity 1s ease var(--d,0ms)}.y-stop.past{opacity:.28}
.y-big{font-family:Display,sans-serif;fill:#22302C}.y-sign{font-family:Body,sans-serif;font-weight:700;fill:#22302C}
.y-small{font-family:Body,sans-serif;font-weight:500;fill:#5E716B}.y-src{font-family:Body,sans-serif;font-size:24px;fill:#8A9A94}
.y-gx{transform-box:fill-box;transform-origin:0 50%;transform:scaleX(0);transition:transform 1.1s cubic-bezier(.22,1,.36,1) var(--d,0ms)}
.y-gy{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);transition:transform 1.2s cubic-bezier(.22,1,.36,1) var(--d,0ms)}
.on .y-gx,.past .y-gx,.on .y-gy,.past .y-gy{transform:none}
.y-ring{animation:yr 2.2s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes yr{from{transform:scale(1);opacity:.8}to{transform:scale(2.8);opacity:0}}
.y-flag{animation:yf 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:0 50%}@keyframes yf{50%{transform:scaleX(.8)}}'''
CSS_Z = '''
:root{--startbg:#ECEAF4;--startink:#241F3A}#aud{background:#ECEAF4}.z-stage{background:#ECEAF4}
.z-meas{position:absolute;left:0;top:0;visibility:hidden}
.z-line{position:absolute;white-space:pre;font-family:Mont,sans-serif;font-weight:800;line-height:1}.z-line span{display:inline-block}
.z-l{position:absolute;font-family:Mont,sans-serif;font-weight:800;line-height:1;transform-origin:0 0;z-index:2}
.z-bar{position:absolute;left:0;top:0;width:100px;height:14px;border-radius:7px;background:#5B45D6;transform-origin:0 0;transition:transform 1.4s cubic-bezier(.65,0,.35,1);z-index:1}
.z-txt{font-family:Mont,sans-serif;font-weight:500;color:#7D7898;line-height:1.25}
.z-src{font-family:Mont,sans-serif;font-size:22px;color:#9C97B5;left:175px;top:1000px}'''
DECKS = [  # Dateiname, Titel, Schriften, Kern-Dateien, CSS
    ('punkte', 'Punkte', DB, ['cfgD.js', 'coreU.js'], CSS_DOTS),
    ('klick-aufbau', 'Klick-Aufbau und Technik-Test', DB, ['cfgK.js', 'coreU.js'], CSS_DOTS),
    ('sternbild', 'Sternbild', MO, ['coreX.js'], CSS_X),
    ('roadtrip', 'Roadtrip', DB, ['coreY.js'], CSS_Y),
    ('schrift', 'Schrift', MO, ['coreZ.js'], CSS_Z),
]
os.makedirs(OUT, exist_ok=True)
for name, title, fonts, cores, css in DECKS:
    h = (shell.replace('__TITLE__', title).replace('__HEADING__', title).replace('__FONTFACES__', '\n'.join(fonts))
         .replace('__THEME_CSS__', css).replace('__CORE__', '\n'.join(rd(c) for c in cores)).replace('__COMMON__', common))
    h = h.replace('__VID__', b64('video.mp4'))
    open(os.path.join(OUT, name + '.html'), 'w', encoding='utf-8', newline='\n').write(h)
    print(f'{name}.html  {len(h)/1e6:.2f} MB')
