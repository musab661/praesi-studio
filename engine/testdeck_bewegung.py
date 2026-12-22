"""Testdeck „Bewegung“: jeder Effekt allein auf einer Folie, mit Umlauten, Ober- und Unterlängen, dazu Wandern, Punkte, Faden, Flächen und Kamera.
Damit fällt auf, wenn eine Bewegung springt oder Buchstaben abschneidet.

Aufruf (im Projektordner):
  python engine/testdeck_bewegung.py
  python engine/build.py zz-qa-bewegung
  python engine/snap.py zz-qa-bewegung        (alle Folien; mit "20-25" am Ende nur Folie 20 bis 25)
Neuer Effekt in fx.js oder fx2.js? Hier eine Folie dafür anlegen. Die Dateien zz-qa-* landen nicht im Repo."""
import json, os, shutil
P='left:240px;top:380px'
S=[]
def s(name,steps,html,extra=''): S.append('{title:%s,steps:%d,html:%s%s}'%(json.dumps(name),steps,json.dumps(html,ensure_ascii=False),(','+extra) if extra else ''))
big='font-family:Bricolage,sans-serif;font-weight:700;color:var(--ink);line-height:1;white-space:nowrap;font-size:150px'
def t(fx,v,css='',steps=None,attr='',inner=None):
    vv=v.split('|'); s(fx,(len(vv)-1) if steps is None else steps,f'<p data-fx="{fx}" data-in="200" {attr} data-v="{v}" style="{P};{big};{css}">{inner or vv[0]}</p>')
s('worte',2,f'<h1 class="h" data-in="0" style="{P};{big}">Übung Ärgyq</h1><p class="t" data-in="250" style="left:240px;top:600px;width:900px;font-size:44px;line-height:1.05">Größe jagt Öl, quer gypsy Âge und Çj</p><p class="t" data-step="1" style="left:240px;top:760px;width:900px;font-size:60px;line-height:1">Ägypten zögert jäh</p><p class="t" data-step="1" data-until="2" style="left:240px;top:900px;width:900px;font-size:60px;line-height:1">Nur kurz: Öfgjy</p>')
s('morph-a',0,f'<h1 class="h" data-id="m" data-in="0" style="left:240px;top:380px;{big}">Übergang</h1><div data-id="k" data-in="0" style="left:1300px;top:300px;width:300px;height:300px;background:#C0584A;border-radius:30px"></div>')
s('morph-b',0,f'<h1 class="h" data-id="m" data-in="0" style="left:200px;top:120px;{big};font-size:70px">Übergang</h1><div data-id="k" data-in="0" style="left:400px;top:500px;width:500px;height:400px;background:#3E6FA8;border-radius:10px"></div>')
s('zahl',2,f'<p class="h" data-in="200" style="{P};{big}"><span data-count="1234"></span></p><p class="h" data-step="1" data-count="87" data-suf=" %" style="left:240px;top:640px;{big}"></p><p class="h" data-step="2" data-count="3.5" data-dec="1" style="left:900px;top:640px;{big}"></p>')
t('type','Ägypten jagt|Ägypten gähnt|Öl')
t('type','Alt Äg|Neu jÖ|Dritt',attr='data-mode="strike"',css='font-size:90px')
t('flap','ÄGYPTEN|ÖLQUELLE|JÄGER',css='font-size:110px')
t('roll','1.200|86.489|9.750.306')
t('roll','12 %|48 %|97 %',css='font-size:360px;line-height:.86;letter-spacing:-.03em;top:300px')
t('letters','Ägypten|Gepäck jy|Öl')
c='position:absolute;inset:0;border-radius:24px;display:flex;align-items:center;justify-content:center;font:700 90px Bricolage;color:#fff'
s('flip',2,f'<div data-fx="flip" data-in="200" style="left:600px;top:300px;width:620px;height:420px"><div style="{c};background:#C0584A">Übung</div><div style="{c};background:#3E6FA8">Jäger</div><div style="{c};background:#5FA883">Öl</div></div>')
s('spot',3,f'<h1 class="h" data-in="0" style="{P};{big}">Übung Ärgyq</h1><div data-fx="spot" data-v="off|500,460,240|1400,700,300|off"></div>')
t('scramble','ÄGYPTEN|BRÜCKE 41|ÖL')
s('slot',3,f'<p data-in="200" style="{P};{big};font-size:110px">Wir jagen <span data-fx="slot" data-v="Energie|Ägypten jy|Öl|Zeit">Energie</span>.</p>')
t('words','Gestern jagte Ömer|Ömer jagte gestern|Jagte Ömer Ägypten?',css='font-size:110px')
t('glitch','ECHTÄ|FÄLSCHUNG jy')
t('write','Handschrift jgÄ|Übung fy|Öl jÿ',css='font-family:Hand,cursive;line-height:.9')
t('neon','Köln jy|Ägypten',css='font-family:Neon,sans-serif;color:#C0385A')
t('fill','0|45|100|20',css='font-size:360px;line-height:.86;letter-spacing:-.03em;top:300px',inner='97 % gjÄ')
s('mark',5,f'<p data-fx="mark" data-in="200" style="{P};{big};font-size:70px;line-height:2.2;white-space:normal;width:1400px">Das ist <mark>wichtig jy</mark>, <mark data-shape="underline">neu</mark>, <mark data-shape="circle">Übung</mark>, <mark data-shape="box">Kasten</mark> und <mark data-shape="strike">falsch</mark></p>')
s('redact',3,f'<p data-fx="redact" data-in="200" style="{P};{big};font-size:80px">Agent <mark>Müller</mark> traf <mark>Jäger</mark> in <mark>Öland</mark></p>')
t('stamp',' |GEHEIM|FREIGÄBE| ',steps=3)
s('focus',3,f'<div data-fx="focus" data-in="200" style="{P};{big};font-size:80px;display:flex;flex-direction:column;gap:30px"><p style="margin:0">Übung eins</p><p style="margin:0">Jäger zwei</p><p style="margin:0">Öl drei</p></div>')
s('check',3,f'<div data-fx="check" data-in="200" style="{P};{big};font-size:80px;display:flex;flex-direction:column;gap:30px"><p style="margin:0">Übung eins</p><p style="margin:0">Jäger zwei</p><p style="margin:0">Öl drei</p></div>')
n='font:700 52px Bricolage;padding:18px 30px;border-radius:16px;background:#fff;color:#1D2230'
s('link',2,f'<p data-node="a" data-in="0" style="left:300px;top:300px;{n}">Ursache</p><p data-node="b" data-in="0" style="left:1300px;top:260px;{n}">Wirkung</p><p data-node="c" data-in="0" style="left:800px;top:760px;{n}">Folge</p><svg data-fx="link" data-in="0" data-v="|a>b|b>c, a-c"></svg>')
s('ping',2,f'<div data-fx="ping" data-in="0" data-v="200,200|700,300; 400,500|1000,200" style="left:300px;top:200px;width:1200px;height:700px;background:#dfe5e8"><span class="fx-pl" style="font:700 40px Body">Äq</span><span class="fx-pl" style="font:700 40px Body">Berlin</span><span class="fx-pl" style="font:700 40px Body">Öj</span><span class="fx-pl" style="font:700 40px Body">Paris</span></div>')
s('meter',3,'<div data-fx="meter" data-in="200" data-v="20|85|40|95" data-suf=" %" style="left:600px;top:300px;width:700px;height:460px;font-size:300px"></div>')
s('ring',3,'<div data-fx="ring" data-in="200" data-v="23|67|12|100" style="left:700px;top:280px;width:520px;height:520px;font-size:120px"></div>')
s('waffle',3,'<div data-fx="waffle" data-in="200" data-v="23|61|12|90" style="left:700px;top:240px;width:600px"></div>')
s('race',3,'<div data-fx="race" data-in="200" style="left:300px;top:300px;width:1300px"><div data-v="12|30|55|10">Ägypten</div><div data-v="25|20|40|50">Jemen</div><div data-v="8|45|20|30">Österreich</div></div>')
t('tally','3|7|12|4',css='font-size:200px',inner=' ')
s('clock',3,'<div data-fx="clock" data-in="200" data-v="10:10|11:55|3:00|9:30" style="left:700px;top:260px;width:560px;height:560px"></div>')
t('calendar','9 NOV 1989|3 OKT 1990|24 DEZ 2026',css='width:420px;height:460px;font-size:200px;top:280px;left:700px',inner=' ')
s('chat',3,'<div data-fx="chat" data-in="200" style="left:500px;top:200px;width:900px;height:640px;font-size:44px"><p>Hast du Ägypten gesehen?</p><p class="me">Ja, gestern. Jäh und groß!</p><p>Übrigens: Öl ist teuer</p><p class="me">Oje</p></div>')
im='position:absolute;inset:0;width:100%;height:100%'
g1='background:linear-gradient(135deg,#2B4C7E,#8FB8D8 60%,#E8D9B0)';g2='background:linear-gradient(135deg,#7E2B2B,#D8A88F 60%,#F0E8B0)'
s('compare',3,f'<div data-fx="compare" data-in="200" data-v="100|50|0|70" style="left:460px;top:220px;width:1000px;height:640px"><div style="{g1}"></div><div style="{g2}"></div></div>')
grid='background:repeating-linear-gradient(0deg,#2B4C7E 0 40px,#8FB8D8 40px 80px)'
s('lens',3,f'<div data-fx="lens" data-in="200" data-v="off|300,300,140,2|700,400,180,2.4|off" style="left:460px;top:220px;width:1000px;height:640px"><div style="{grid}"></div></div>')
s('pan',3,f'<div data-fx="pan" data-in="200" data-v=".5,.5,1|.2,.3,2|.8,.7,2.4|.5,.5,1" style="left:460px;top:220px;width:1000px;height:640px"><div style="{grid}"></div></div>')
s('develop',1,f'<div data-fx="develop" data-in="200" data-v="0|1" style="left:460px;top:220px;width:1000px;height:640px"><div style="{im};{g1}"></div></div>')
s('colorize',1,f'<div data-fx="colorize" data-in="200" data-v="0|1" style="left:460px;top:220px;width:1000px;height:640px"><div style="{g1}"></div></div>')
s('tiles',3,'<div data-fx="tiles" data-in="200" data-v="0|1|.4|0" style="left:460px;top:220px;width:1000px;height:640px"><img src="FOTO"></div>')
s('pixel',3,'<div data-fx="pixel" data-in="200" data-v="60|1|20|1" style="left:460px;top:220px;width:1000px;height:640px"><img src="FOTO"></div>')
s('signal',3,'<div data-fx="signal" data-in="200" data-v="60|130|0|60,1.4" style="left:300px;top:380px;width:1300px;height:300px"></div>')
s('route',3,'<svg data-fx="route" data-in="200" data-v="0|.4|1|.6" viewBox="0 0 1920 1080" style="left:0;top:0;width:1920px;height:1080px"><path d="M300 800 C600 200 1000 900 1600 300"/></svg>')
fc='width:260px;height:360px;border-radius:20px;color:#fff;font:700 60px Bricolage;display:flex;align-items:center;justify-content:center'
s('fan',3,f'<div data-fx="fan" data-in="200" data-v="stack|fan|row|stack" style="left:260px;top:300px;width:1400px;height:420px">'+''.join(f'<div style="{fc};background:{c}">{l}</div>' for c,l in (('#C0584A','Ä'),('#3E6FA8','j'),('#5FA883','Öy'),('#C77D3A','q')))+'</div>')
# Effekte und Zahlen direkt auf Klick-Elementen und in zentrierten Kästen: Dort sitzt der Text anders im Layout
s('aufklick',3,f'<p class="h" data-step="1" data-fx="roll" data-v="10|12|97|1.234" style="left:240px;top:200px;{big}"></p><p class="h" data-step="1" data-fx="letters" data-v="Äpfel|Äpfel|Übung|Jäger" style="left:240px;top:460px;{big}"></p><div class="h" data-step="2" data-count="4567" style="left:1100px;top:200px;width:620px;height:300px;display:flex;align-items:center;justify-content:center;{big}"></div><p class="h" data-step="1" style="left:1100px;top:640px;{big}">Wir <span data-fx="slot" data-v="Ägypten|Ägypten|jagen|Öl"></span></p>')
rot='units:Array.from({length:12},(_,i)=>({x:500+%s,y:400+%s,r:%s,c:%s}))'
dots=lambda f:'dots:k=>'+f
S.append('''{title:"punkte",steps:3,html:"",dots:k=>k===0?{units:Array.from({length:12},(_,i)=>({x:400+i*100,y:540,r:26,c:'#3E6FA8'}))}:k===1?{units:Array.from({length:12},(_,i)=>({x:960+330*Math.cos(i/12*6.283),y:540+330*Math.sin(i/12*6.283),r:30,c:'#C0584A'})),lines:Array.from({length:12},(_,i)=>[i,(i+1)%12])}:k===2?{units:[{x:960,y:540,r:200,c:'#5FA883'}]}:{units:Array.from({length:40},(_,i)=>({x:300+(i%10)*140,y:240+Math.floor(i/10)*180,r:12,c:'#1D2230'}))}}''')
S.append('''{title:"faden",steps:2,html:"",faden:k=>k===0?[[200,540],[1700,540]]:k===1?Array.from({length:80},(_,i)=>[960+(100+i*4)*Math.cos(i/8),540+(60+i*4)*Math.sin(i/8)]):[[300,200],[1600,200],[1600,880],[300,880],[300,200]]}''')
S.append('''{title:"flaechen",steps:2,html:"",flaechen:k=>k===0?[{key:'a',pts:K.circle?K.circle(600,540,220):Array.from({length:40},(_,i)=>[600+220*Math.cos(i/40*6.283),540+220*Math.sin(i/40*6.283)]),c:'#C0584A'}]:k===1?[{key:'a',pts:[[900,200],[1500,200],[1500,880],[900,880]],c:'#3E6FA8'},{key:'b',pts:[[300,700],[700,700],[500,300]],c:'#5FA883'}]:[{key:'b',pts:[[200,880],[1700,880],[1700,780],[200,780]],c:'#C77D3A'}]}''')
S.append('''{title:"kamera",steps:2,html:"",camera:k=>k===0?{}:k===1?{x:600,y:400,z:2}:{x:1300,y:700,z:1.4},dots:k=>({units:Array.from({length:12},(_,i)=>({x:400+i*100,y:540,r:26,c:'#3E6FA8'}))})}''')
D='/* @deck {"title":"Bewegung","lang":"de","fonts":["bricolage","body","hand","mono","typewriter","neon","condensed"],"media":{"FOTO":"foto.jpg"}} */\nconst FOTO="data:image/jpeg;base64,__FOTO__";\nconst DECK={id:"QABEW",fonts:["700 100px Bricolage","500 40px Body","600 40px Hand","400 40px Neon"],stageClass:"q-stage",duration:9,layers:{dots:{type:"dots",n:400,color:"#3E6FA8",park:{a:0,x:960,y:1200}},faden:{type:"thread",n:500,color:"#C0584A",park:{y:1200}},flaechen:{type:"shapes",n:120}},slides:[\n'+',\n'.join(x.replace('src=\\"FOTO\\"','src=\\"\'+FOTO+\'\\"') if False else x for x in S)+'\n]};\nDECK.slides.forEach(s=>{s.html=(s.html||"").replace(/src="FOTO"/g,()=>\'src="\'+FOTO+\'"\')});\n'
H = os.path.dirname(os.path.abspath(__file__)); E = os.path.join(H, 'decks', 'zz-qa-bewegung')
open(E + '.js', 'w', encoding='utf-8').write(D)
open(E + '.css', 'w', encoding='utf-8').write(':root{--bg:#F4F1EA;--ink:#1D2230;--mute:#5F6676;--soft:#9A9A94;--accent:#2F6F6A;--fd:Bricolage;--fdw:700;--fb:Body;--startbg:#F4F1EA;--startink:#1D2230}\n'
                                              '.q-stage{background:#F4F1EA}.t{font-family:Body,sans-serif;font-weight:500;color:var(--ink)}\n')
os.makedirs(E, exist_ok=True); shutil.copy(os.path.join(H, 'assets', 'testfoto.jpg'), os.path.join(E, 'foto.jpg'))
print(f'zz-qa-bewegung: {len(S)} Folien')

# Zweites Testdeck: die Formen aus formen.js, die in keinem Demo-Deck vorkommen, und jede Art von Stift (JSON-Deck)
import json
F = lambda layer, *st, **k: {'layout': k.pop('layout', 'figure'), 'title': k.pop('title', f'{layer}: ' + ', '.join(str(q.get('form', '')) for q in st if q.get('form'))), layer: list(st), 'notes': ['Test.'] * len(st), **k}
sl = [
    F('dots', {'form': 'groups', 'values': [120, 60, 20], 'labels': ['Äpfel', 'Birnen', 'Übrige']}, {'form': 'cloud'}, {'form': 'frame'}),
    F('dots', {'form': 'stars', 'look': 'star', 'points': [[5, 70], [25, 20], [45, 60], [70, 10], [95, 50]], 'labels': ['Anfang', '', 'Mitte', '', 'Ende']}, {'form': 'net', 'n': 24}),
    F('dots', {'form': 'map', 'look': 'bar', 'country': 'IT'}, {'form': 'map', 'look': 'square', 'country': 'LU', 'wave': False, 'plain': True}, layout='text', text='Streifen und Quadrate.'),
    F('dots', {'form': 'path', 'd': 'M100 500 C400 100 800 900 1200 300'}, {'form': 'rest'}, {'form': 'off'}),
    F('dots', {'form': 'grid', 'n': 60, 'hl': [3, 4, 5], 'place': 'left'}, layout='text', text='Figur links, Text rechts daneben.'),
    F('line', {'form': 'discs', 'n': 6, 'hl': 2}, {'form': 'frame'}, {'form': 'flat'}),
    F('line', {'form': 'path', 'd': 'M100 500 C400 100 800 900 1200 300'}, {'form': 'ring', 'value': 30}, layout='text', text='Weniger als die Hälfte.'),
    F('shapes', {'form': 'donut', 'values': [5, 3, 2], 'labels': ['A', 'B', 'C'], 'hl': 'all'}, {'form': 'area', 'values': [2, 5, 3, 8], 'labels': ['1', '2', '3', '4']}, {'form': 'blob'}, {'form': 'off'}),
    F('shapes', {'groups': [{'form': 'columns', 'values': [3, 5], 'labels': ['a', 'b'], 'title': 'Früher'}, {'form': 'columns', 'values': [6, 4], 'labels': ['a', 'b'], 'title': 'Heute'}]}, {'focus': 0}),
    {'layout': 'number', 'value': '146 Mio.', 'label': 'Menschen, mehr als je zuvor', 'pen': [{'on': 'number', 'kind': 'underline', 'text': 'Rekord'}, {'on': 'mehr als je zuvor', 'kind': 'box'}, {'on': [1200, 700, 300, 90], 'kind': 'circle', 'text': 'hier', 'side': 'above'}], 'notes': ['Test.'] * 4},
    {'layout': 'text', 'title': 'Stift', 'points': ['falsche Antwort', 'richtige Antwort', 'durchgestrichen', 'mit Pfeil'], 'build': 'none', 'pen': [{'on': 'falsche', 'kind': 'cross', 'step': 1}, {'on': 'richtige Antwort', 'kind': 'check', 'step': 1}, {'on': 'durchgestrichen', 'kind': 'strike', 'step': 2, 'until': 3}, {'on': 'Pfeil', 'kind': 'arrow', 'text': 'darum geht es', 'side': 'right', 'step': 3, 'color': 'accent2'}], 'notes': ['Test.'] * 4},
    {'layout': 'quote', 'quote': 'Ein Zitat, die Punkte ruhen.', 'author': 'Niemand', 'notes': 'Test.'}]
json.dump({'format': 'stagelo-deck/1', 'title': 'Formen', 'lang': 'de', 'style': 'swiss', 'slides': sl, 'dots': {'rest': 'on'}, 'letters': {'bar': False},
           'sources': [{'title': 'Testdeck', 'site': 'praesi-studio', 'url': 'https://example.org', 'accessed': '2026-12-22', 'short': 'Test'}]},
          open(os.path.join(H, 'decks', 'zz-qa-formen.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'zz-qa-formen: {len(sl)} Folien')
