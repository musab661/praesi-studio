"""Automatische Prüfung: klickt jede Präsentation komplett durch, prüft sie und macht Bilder.

Aufruf (im Projektordner):
  python engine/check.py                 alle Präsentationen in decks/
  python engine/check.py punkte          nur diese (mehrere Namen möglich)
  python engine/check.py punkte --pdf    zusätzlich PDF für die Lehrkraft: handouts/punkte.pdf (nur die Folien, ohne Sprechtext)
  python engine/check.py punkte --sprechtext   zusätzlich handouts/punkte-sprechtext.pdf (jede Folie mit Sprechtext, Rückfragen, Quellen)
  python engine/check.py punkte --mid    zusätzlich je ein Bild mitten in jeder Bewegung

Ergebnis in checks/NAME/:
  01-0.jpg ...      Folie 1, Klick 0 (Zustand, nachdem die Bewegung fertig ist)
  uebersicht.jpg    alle Zustände auf einem Bild
  referent.jpg      Referentenansicht;  vorschau.jpg: deren Folien-Übersicht (statische Darstellung)
  bericht.txt       gefundene Probleme

FEHLER muss behoben werden. WARNUNG ist sehr wahrscheinlich ein Problem (Bild ansehen). HINWEIS: prüfen, ob gewollt.
Geprüft: JavaScript-Fehler (auch bei schnellem Vor- und Zurückklicken), Text außerhalb der Folie oder sehr nah am Rand,
überlappende Texte, Text auf Grafik, zu kleine Schrift, zu viel Text, Sprechtext pro Klick, Zahlen ohne Quelle,
Quellenverzeichnis (vorhanden, letzte Folie, Einträge vollständig, passend zur Quellen-Stufe, Quellenzeilen passen zum Verzeichnis),
dazu Ursachen für Fehler, die nur auf dem iPad zu sehen sind (CSS-Übergänge, große Verläufe ohne Korn).
Alles auf einmal (bauen, dieses Skript, Bewegungen, Sprünge): python engine/pruefen.py NAME
Braucht nur Python und Microsoft Edge oder Google Chrome (läuft unsichtbar im Hintergrund)."""
import base64, glob, html, json, os, re, shutil, socket, struct, subprocess, sys, tempfile, time, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
DECKS, OUT, HANDOUTS = (os.path.join(ROOT, d) for d in ('decks', 'checks', 'handouts'))
BROWSERS = [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
            r'C:\Program Files\Google\Chrome\Application\chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
            '/usr/bin/microsoft-edge', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
url_of = lambda p: 'file:///' + os.path.abspath(p).replace(os.sep, '/').lstrip('/')

def find_browser():
    """Edge/Chrome/Chromium suchen: feste Pfade, PATH, dann Playwright- und Puppeteer-Ordner (auch in Containern, z. B. auf claude.ai)."""
    if os.environ.get('BROWSER'): return os.environ['BROWSER']
    on_path = [shutil.which(n) for n in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome', 'microsoft-edge', 'msedge')]
    roots = [r for r in (os.environ.get('PLAYWRIGHT_BROWSERS_PATH'), os.path.expanduser('~/.cache/ms-playwright'), '/ms-playwright') if r]
    newest = lambda *pats: [p for r in roots for pat in pats for p in sorted(glob.glob(os.path.join(r, pat)), reverse=True)]
    full = newest('chromium-*/chrome-*/chrome') + sorted(glob.glob(os.path.expanduser('~/.cache/puppeteer/chrome/*/chrome-*/chrome')), reverse=True)
    shell = newest('chromium_headless_shell-*/chrome-*/headless_shell', 'chromium_headless_shell-*/chrome-*/chrome-headless-shell')  # zur Not
    return next((b for b in BROWSERS + on_path + full + shell if b and os.path.isfile(b)), None)

class Browser:
    """Unsichtbarer Browser, gesteuert über das DevTools-Protokoll (nur Standardbibliothek)."""
    def __init__(self, port=None):
        exe = find_browser()
        if port is None:  # freien Port nehmen, damit mehrere Prüfungen gleichzeitig laufen können
            with socket.socket() as s0: s0.bind(('127.0.0.1', 0)); port = s0.getsockname()[1]
        if not exe: sys.exit('Kein Edge/Chrome/Chromium gefunden. Pfad über die Umgebungsvariable BROWSER angeben.')
        self.exe = exe
        self.proc = subprocess.Popen([exe, '--headless=new', f'--remote-debugging-port={port}', '--user-data-dir=' + tempfile.mkdtemp(prefix='praesi-check-'),
                                      '--no-first-run', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required',
                                      '--window-size=1920,1080', 'about:blank'] + self.extra(), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(100):
            try: pages = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list')); break
            except Exception: time.sleep(0.15)
        else: sys.exit('Browser startet nicht.')
        ws = [p for p in pages if p['type'] == 'page'][0]['webSocketDebuggerUrl']
        host, path = ws[len('ws://'):].split('/', 1); h, p = host.split(':')
        self.s = socket.create_connection((h, int(p))); key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(f'GET /{path} HTTP/1.1\r\nHost: {host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode())
        self.buf = b''
        while b'\r\n\r\n' not in self.buf: self.buf += self.s.recv(4096)
        self.buf = self.buf.split(b'\r\n\r\n', 1)[1]; self.mid = 0; self.errors = []
        self.call('Runtime.enable'); self.call('Page.enable')
        # Headless meldet sonst "weniger Bewegung" und die Präsentation zeigt nur Endzustände
        self.call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'no-preference'}]})
        self.size(1920, 1080)
    @staticmethod
    def extra():
        """Linux als root (z. B. Container): Chromium startet nur ohne Sandbox."""
        return ['--no-sandbox'] if os.name != 'nt' and hasattr(os, 'geteuid') and os.geteuid() == 0 else []
    def _send(self, obj):
        d = json.dumps(obj).encode(); m = os.urandom(4); n = len(d)
        hdr = bytes([0x81]) + (bytes([0x80 | n]) if n < 126 else bytes([0x80 | 126]) + struct.pack('>H', n) if n < 65536 else bytes([0x80 | 127]) + struct.pack('>Q', n))
        self.s.sendall(hdr + m + bytes(b ^ m[i % 4] for i, b in enumerate(d)))
    def _exact(self, n):
        while len(self.buf) < n: self.buf += self.s.recv(1 << 20)
        r, self.buf = self.buf[:n], self.buf[n:]; return r
    def _recv(self):
        msg = b''
        while True:
            b1, b2 = self._exact(2); n = b2 & 0x7f
            if n == 126: n = struct.unpack('>H', self._exact(2))[0]
            elif n == 127: n = struct.unpack('>Q', self._exact(8))[0]
            msg += self._exact(n)
            if b1 & 0x80: return json.loads(msg)
    def call(self, method, params=None):
        self.mid += 1; self._send({'id': self.mid, 'method': method, 'params': params or {}})
        while True:
            m = self._recv()
            if m.get('method') == 'Runtime.exceptionThrown':
                d = m['params']['exceptionDetails']; self.errors.append((d.get('exception', {}).get('description') or d.get('text', '?')).split('\n')[0][:200])
            elif m.get('method') == 'Runtime.consoleAPICalled' and m['params']['type'] == 'error':
                self.errors.append('console.error: ' + ' '.join(str(a.get('value', a.get('description', ''))) for a in m['params']['args'])[:200])
            if m.get('id') == self.mid:
                if 'error' in m: raise RuntimeError(f'{method}: {m["error"].get("message")}')
                return m.get('result', {})
    def js(self, expr):
        return self.call('Runtime.evaluate', {'expression': expr, 'returnByValue': True, 'awaitPromise': True}).get('result', {}).get('value')
    def wait(self, sec):
        end = time.time() + sec
        while time.time() < end: self.call('Runtime.evaluate', {'expression': '0'}); time.sleep(0.08)
    def settle(self, minimum, most=40):
        """Mindestens `minimum` Sekunden warten, danach bis alles steht. Auf langsamen Rechnern (ohne Grafikkarte) laufen die Bewegungen langsamer, nie ruckartig."""
        self.wait(minimum); t0 = time.time()
        while time.time() - t0 < most and (self.js(RUNNING) or 0) > 0: self.wait(0.15)
    def go(self, url): self.call('Page.navigate', {'url': url})
    def key(self, k, code):
        for t in ('keyDown', 'keyUp'): self.call('Input.dispatchKeyEvent', {'type': t, 'key': k, 'code': k, 'windowsVirtualKeyCode': code})
    def size(self, w, h): self.call('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': False})
    def shot(self, path):
        open(path, 'wb').write(base64.b64decode(self.call('Page.captureScreenshot', {'format': 'jpeg', 'quality': 88})['data']))
    def pdf(self, url, path):
        """PDF über den eingebauten Druck des Browsers (über die Fernsteuerung lässt Edge nicht drucken)."""
        if os.path.exists(path): os.remove(path)
        subprocess.run([self.exe, '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=8000',
                        # Fenster so breit wie eine Seite und doppelt fein, sonst sind 3D-Modelle und Fotos auf den Zeichenflächen unscharf
                        '--window-size=1400,900', '--force-device-scale-factor=2',
                        '--user-data-dir=' + tempfile.mkdtemp(prefix='praesi-pdf-'), '--print-to-pdf=' + os.path.abspath(path), url] + self.extra(), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
        if not os.path.exists(path) or os.path.getsize(path) < 1000: raise RuntimeError('PDF konnte nicht erstellt werden')
    def close(self): self.proc.kill()

# Läuft noch etwas? Die Engine rechnet ihre Bewegungen selbst (__praesi.busy), dazu CSS-Animationen mit Ende
RUNNING = "(window.__praesi&&window.__praesi.busy&&window.__praesi.busy()?1:0)+document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&isFinite(a.effect.getComputedTiming().endTime)).length"

# Liest Folien, Sprechtext, Rückfragen und Quellen über den Lesezugang window.__praesi (common.js)
INFO = r"""(()=>{const P=window.__praesi;if(!P)return null;const C=P.core;
const one=(s,k)=>{const n=s.notes,e=Array.isArray(n)?(n[k]??n[n.length-1]):n,sp=s.speaker||'';
  if(e==null)return{long:'',short:'',speaker:sp};if(typeof e==='string')return{long:e,short:'',speaker:sp};return{long:e.long||e.short||'',short:e.short||'',speaker:e.speaker||sp}};
return JSON.stringify({title:document.title,speakers:C.speakers||[],questions:C.questions||[],raw:C.sources||[],level:C.sourceLevel||'',
  sources:P.sources?P.sources():[],qh:P.sourcesTitle||'Quellen',
  slides:C.slides.map(s=>({steps:s.steps||0,quellen:!!s.quellen,parts:Array.isArray(s.notes)?s.notes.length:(s.notes?1:0),questions:s.questions||[],
    notes:Array.from({length:(s.steps||0)+1},(_,k)=>one(s,k))}))})})()"""

# Läuft in der Seite: prüft den aktuellen Zustand der Publikumsansicht.
# Textblock = nächstes absolut positioniertes Element über einem Text (bei SVG das <text>-Element).
# Verblasster Text (Deckkraft unter 50 %) gilt als Hintergrund, Text komplett außerhalb als nicht sichtbar.
PROBE = r"""(()=>{const st=document.querySelector('#aud .stage');if(!st)return{err:['Publikumsansicht nicht gefunden']};
const R0=st.getBoundingClientRect(),sc=R0.width/1920,out=[],warn=[],hint=[],SVG='http://www.w3.org/2000/svg';
const opac=e=>{let o=1;for(let x=e;x&&x!==st;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden')return 0;if(c.backfaceVisibility==='hidden'){/* Rückseite einer Karte, die gerade weggedreht ist */const m=q=>new DOMMatrix(q.transform==='none'?'':q.transform),q=getComputedStyle(x.parentElement);if((q.transformStyle==='preserve-3d'?m(q).multiply(m(c)):m(c)).m33<0)return 0}o*=+c.opacity}return o};
const ownerOf=n=>{for(let x=n.parentElement;x&&x!==st;x=x.parentElement){if(x.namespaceURI===SVG){if(x.tagName==='text')return x;continue}
  const p=getComputedStyle(x).position;if((p==='absolute'||p==='fixed')&&!x.classList.contains('w'))return x}return n.parentElement};
const scaleOf=e=>{if(e.namespaceURI===SVG){const m=e.getScreenCTM();return m?Math.hypot(m.a,m.b)/sc:1}const w=e.offsetWidth;return w?e.getBoundingClientRect().width/w/sc:1};
const own=new Map(),tw=document.createTreeWalker(st,NodeFilter.SHOW_TEXT);
for(let n;(n=tw.nextNode());){const p=n.parentElement;if(!n.textContent.trim()||!p||p.closest('script,style,video,[data-fx-copy],.wand'/* ganze Pinnwand in klein */))continue;const o=ownerOf(n);own.has(o)?own.get(o).push(n):own.set(o,[n])}
const rg=document.createRange(),mc=document.createElement('canvas').getContext('2d');
/* Sichtbare Buchstaben statt Schrift-Box: Platz für Ober- und Unterlängen abziehen, den dieser Text nicht nutzt */
const ink=(p,t)=>{const c=getComputedStyle(p);mc.font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;const m=mc.measureText(t);
  return m.fontBoundingBoxAscent===undefined?[0,0]:[Math.max(0,m.fontBoundingBoxAscent-m.actualBoundingBoxAscent),Math.max(0,m.fontBoundingBoxDescent-m.actualBoundingBoxDescent)]};
const messen=()=>{const items=[];own.forEach((all,e)=>{const ns=all.filter(n=>opac(n.parentElement)>=.05)/* noch nicht gekommene Zeilen zählen nicht */;let op=0,fs=1e9,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const s=scaleOf(e),k=s*sc;
  const add=(r,it,ib)=>{if(r.width<.5||r.height<.5)return;x0=Math.min(x0,r.left);y0=Math.min(y0,Math.min(r.top+it,r.bottom-1));x1=Math.max(x1,r.right);y1=Math.max(y1,Math.max(r.bottom-ib,r.top+1))};
  ns.forEach(n=>{const p=n.parentElement;op=Math.max(op,opac(p));fs=Math.min(fs,parseFloat(getComputedStyle(p).fontSize)*s);const[a,d]=ink(p,n.textContent.trim());
    rg.selectNodeContents(n);const rs=[...rg.getClientRects()];rs.length?rs.forEach(r=>add(r,a*k,d*k)):add(p.getBoundingClientRect(),0,0)});
  if(op<.05||x1<x0)return;let cls='';for(let x=e;x&&x!==st;x=x.parentElement)cls+=' '+(x.getAttribute('class')||'');
  items.push({e,op,fs,t:ns.map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim(),src:/src|quelle|source/i.test(cls),x:(x0-R0.left)/sc,y:(y0-R0.top)/sc,w:(x1-x0)/sc,h:(y1-y0)/sc})});return items};
const items=messen();
/* Folien, die als Ganzes schräg stehen (data-schief): Überlappungen gerade gerichtet messen, sonst berühren sich die Rechtecke um schräge Zeilen immer */
const schief=[...st.querySelectorAll('[data-schief]')],gerade=new Map();if(schief.length){schief.forEach(e=>e.style.transform='none');messen().forEach(b=>gerade.set(b.e,b));schief.forEach(e=>e.style.transform='')}
const vis=items.filter(b=>b.x+b.w>0&&b.y+b.h>0&&b.x<1920&&b.y<1080),/* Design Trennlinie: derselbe Text liegt zweimal übereinander, hell und dunkel, jede Hälfte zeigt ihren Teil. Zählt einmal */twin=(b,i,L)=>b.e.closest('.k-b')&&L.some(a=>a!==b&&a.t===b.t&&Math.abs(a.x-b.x)<1&&Math.abs(a.y-b.y)<1&&a.e.closest('.k-a')),main=vis.filter(b=>b.op>=.5).filter((b,i,L)=>!twin(b,i,L));
const short=t=>t.length>44?t.slice(0,42)+'…':t;
const cv=st.querySelector('canvas'),g=cv&&cv.getContext('2d');let D=null,CW=0,CH=0;if(g){try{CW=cv.width;CH=cv.height;D=g.getImageData(0,0,CW,CH).data}catch(_){}}
const cf=CW/1920,cover=(x,y,w,h)=>{if(!D)return 0;const X0=Math.max(0,x*cf|0),Y0=Math.max(0,y*cf|0),X1=Math.min(CW,(x+w)*cf|0),Y1=Math.min(CH,(y+h)*cf|0);let n=0,m=0;
  for(let yy=Y0;yy<Y1;yy+=2)for(let xx=X0;xx<X1;xx+=2){m++;if(D[(yy*CW+xx)*4+3]>60)n++}return m?n/m:0};
/* In diesen Designs ist die gezeichnete Fläche der Untergrund des Textes, keine Grafik dahinter */
const bgCanvas=cover(0,0,1920,1080)>.5||!!st.closest('.d-trennlinie,.d-plakat,.d-pinnwand,.d-fenster,.d-punkt,.d-comic,.d-karte,.d-buch,.d-tafel,.d-tageslicht,.d-magazin,.d-tropfen,.d-wellen,.d-laufband,.d-siebdruck,.d-schlagzeile,.d-schwerkraft,.d-anzeigetafel,.d-pixel,.d-desktop,.d-editor');
/* Folientext in Lesereihenfolge; einzeln gesetzte Buchstaben (Buchstaben-Animationen) wieder zu Wörtern zusammenfügen */
const seq=main.filter(b=>!b.src).sort((a,c)=>Math.round(a.y/40)-Math.round(c.y/40)||a.x-c.x);let txt='';
seq.forEach((b,i)=>{const p=seq[i-1],glue=p&&p.t.length<=2&&b.t.length<=2&&Math.abs(p.y-b.y)<b.h*.5&&b.x-(p.x+p.w)<b.fs*.3;txt+=(glue?'':' ')+b.t});
const words=txt.split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length;
main.forEach(b=>{
  if(b.x<-1||b.y<-1||b.x+b.w>1921||b.y+b.h>1081)out.push(`Text ragt aus der Folie: "${short(b.t)}"`);
  else if(b.x<72||b.x+b.w>1848||b.y<36||b.y+b.h>1044)warn.push(`Text sehr nah am Rand (manche Fernseher schneiden ab): "${short(b.t)}"`);
  if(b.fs<21.5)warn.push(`Schrift zu klein (${Math.round(b.fs)} px, mindestens 22): "${short(b.t)}"`);
  if(!bgCanvas&&!b.e.closest('.j-fl[data-fix],.j-chip,.d-kacheln .kt,.nur-text')/* Beschriftung, die in die Fläche gehört */){const f=cover(b.x,b.y,b.w,b.h);if(f>.12)warn.push(`Text liegt auf Grafik (${Math.round(f*100)} % der Textfläche): "${short(b.t)}"`)}});
for(let i=0;i<main.length;i++)for(let j=i+1;j<main.length;j++){const da=main[i].e.closest('[data-schief]'),um=da&&da===main[j].e.closest('[data-schief]')?b=>gerade.get(b.e)||b:b=>b,a=um(main[i]),c=um(main[j]),ox=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x),oy=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);
  if(ox>3&&oy>3&&!a.e.contains(c.e)&&!c.e.contains(a.e)&&!(a.t.length<=2&&c.t.length<=2))out.push(`Texte überlappen: "${short(a.t)}" und "${short(c.t)}"`)}
if(words>30)warn.push(`Viel Text (${words} Wörter ohne Quellen). Folien ergänzen das Gesprochene.`);
/* Sprachregeln für Folientext: kein Gedankenstrich (Punkt, Doppelpunkt oder neue Zeile), keine Gegensatzformel wie "nicht X, sondern Y" */
const dash=txt.match(/\S*\s[–—-]\s\S*/);if(dash)warn.push(`Gedankenstrich auf der Folie (besser Punkt, Doppelpunkt oder neue Zeile): "${short(dash[0].trim())}"`);
if(/\b(nicht|kein[a-z]*)\b[^.!?]{1,48}\bsondern\b|\bnot\b[^.!?]{1,48},\s*but\b/i.test(txt))hint.push('Gegensatzformel („nicht X, sondern Y“) wirkt wie KI-Sprache. Schlicht sagen, worum es geht.');
const num=txt.replace(/\b(1[5-9]|20)\d\d\b/g,'').match(/\S*\d\S*/);
if(num&&!vis.some(b=>b.src))hint.push(`Zahl ohne sichtbare Quelle: "${short(num[0])}"`);
return{out,warn,hint,words,srcT:main.filter(b=>b.src).map(b=>b.t)}})()"""

def check(b, name, mid=False):
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):
        if f.endswith(('.png', '.jpg')): os.remove(os.path.join(d, f))
    url = url_of(os.path.join(DECKS, name + '.html'))
    b.errors.clear(); b.size(1920, 1080); b.go(url + '?check#publikum'); b.wait(1.0)
    raw = b.js(INFO)
    if not raw: return [f'FEHLER Präsentation lädt nicht: {"; ".join(b.errors) or "Lesezugang fehlt (neu bauen: python engine/build.py)"}'], [], None
    info = json.loads(raw); report, tiles, spoken = [], [], 0
    for i, s in enumerate(info['slides']):
        n = s['steps'] + 1
        if s['parts'] == 0: report.append(f'WARNUNG Folie {i+1}: kein Sprechtext')
        elif s['parts'] not in (1, n): report.append(f'WARNUNG Folie {i+1}: Sprechtext hat {s["parts"]} Teile, die Folie aber {n} Klick-Zustände')
        last = None
        for k, nt in enumerate(s['notes']):
            if nt['long'] == last: continue
            last = nt['long']; w = len(nt['long'].split()); spoken += w
            if s['parts'] and w < 8: report.append(f'HINWEIS Folie {i+1}' + (f' Klick {k}' if s['steps'] else '') + f': Sprechtext sehr kurz ({w} Wörter)')
    report += source_checks(info); keys = src_keys(info['raw'])
    first = True
    for i, s in enumerate(info['slides']):
        for k in range(s['steps'] + 1):
            where = f'Folie {i+1}' + (f' Klick {k}' if s['steps'] else '')
            if not first:
                b.key('ArrowRight', 39)
                if mid: b.wait(0.7); b.shot(os.path.join(d, f'{i+1:02d}-{k}-mitte.jpg'))
            first = False
            b.settle(3.3 - (0.7 if mid else 0))
            r = b.js(PROBE) or {'err': ['Prüfung in der Seite fehlgeschlagen']}
            f = f'{i+1:02d}-{k}.jpg'; b.shot(os.path.join(d, f)); tiles.append((f, where, i, k))
            report += [f'FEHLER {where}: {m}' for m in r.get('out', []) + r.get('err', [])]
            lang = ('Gedankenstrich', 'Gegensatzformel')  # Sprachregeln gelten nicht für Titel im Quellenverzeichnis
            report += [f'WARNUNG {where}: {m}' for m in r.get('warn', []) if not (s['quellen'] and m.startswith(lang))]
            report += [f'HINWEIS {where}: {m}' for m in r.get('hint', []) if not (s['quellen'] and m.startswith(lang))]
            if k == s['steps']: report += [f'{m.split(" ", 1)[0]} Folie {i+1}: {m.split(" ", 1)[1]}' for m in b.js(SAFARI) or []]
            if keys and not s['quellen']:
                report += [f'HINWEIS {where}: Quellenzeile passt zu keinem Eintrag im Quellenverzeichnis: "{t[:60]}"' for t in r.get('srcT', []) if not src_match(t, keys)]
    # Robustheit: schnell zurück und wieder vor klicken (Bewegungen werden unterbrochen)
    for key, code in (('ArrowLeft', 37), ('ArrowRight', 39)):
        for _ in range(len(tiles) - 1): b.key(key, code); b.wait(0.25)
    b.settle(2.5)
    report += [f'FEHLER JavaScript (Publikum): {e}' for e in dict.fromkeys(b.errors)]
    # Referentenansicht: alle Zustände statisch durchgehen, dann ihre Folien-Übersicht öffnen
    b.errors.clear(); b.go(url + '?ref#referent'); b.wait(1.4); b.shot(os.path.join(d, 'referent.jpg'))
    for _ in range(len(tiles) - 1): b.key('ArrowRight', 39); b.wait(0.1)
    b.js("document.querySelector('#ovBtn').click()"); b.wait(1.2); b.shot(os.path.join(d, 'vorschau.jpg'))
    report += [f'FEHLER JavaScript (Referent): {e}' for e in dict.fromkeys(b.errors)]
    sheet(b, d, tiles)
    info['spoken'] = spoken
    return report, tiles, info

# Ursachen, die auf dem iPad (Safari) springen oder Stufen zeigen, im Prüfbrowser aber nicht zu sehen sind. Darum wird nach der Ursache gesucht, nicht nach dem Bild:
# CSS-Übergänge und CSS-Animationen (bleiben in Safari unter Kästen stehen und springen am Ende) und große weiche Verläufe ohne Korn (Ringe und Kanten).
# Verläufe direkt auf .stage rechnet softBg (common.js) selbst um. Angaben in px sind Kanten und Muster, keine weichen Flächen.
SAFARI = r"""(()=>{const st=document.querySelector('#aud .stage');if(!st)return[];const sc=st.getBoundingClientRect().width/1920,out=new Set();
st.querySelectorAll('*').forEach(e=>['','::before','::after'].forEach(p=>{const c=getComputedStyle(e,p||null);if(p&&(c.content==='none'||c.content==='normal'))return;
  const n=(e.tagName.toLowerCase()+(e.getAttribute('class')?'.'+e.getAttribute('class').trim().split(/\s+/)[0]:'')+p);
  if(c.transitionProperty!=='none'&&c.transitionDuration.split(',').some(t=>parseFloat(t)>0))out.add(`FEHLER ${n} hat einen CSS-Übergang (transition). Auf dem iPad bleibt er stehen und springt am Ende: Bewegung nur über flow/glide`);
  if(c.animationName!=='none')out.add(`WARNUNG ${n} hat eine CSS-Animation (${c.animationName}). Auf dem iPad kann sie springen: Bewegung nur über flow/glide`);
  const r=e.getBoundingClientRect(),w=p?parseFloat(c.width):r.width/sc,h=p?parseFloat(c.height):r.height/sc;
  if(w>=900&&h>=450)for(const g of c.backgroundImage.match(/(?:repeating-)?(?:linear|radial|conic)-gradient\((?:[^()]|\([^()]*\))*\)/g)||[]){
    if(g.startsWith('repeating')||/\dpx/.test(g.replace(/^.*? at [^,]*,/,''))||new Set(g.match(/rgba?\([^)]*\)/g)||[]).size<2)continue;
    out.add(`WARNUNG ${n} hat einen großen Verlauf ohne Korn. Auf dem iPad zeigt er Stufen: als Hintergrund der Bühne setzen oder mit K.soft/K.glow zeichnen`)}}));return[...out]})()"""

LEVELS = ('web', 'mixed', 'academic')
def kind(s):
    return s.get('type') or ('web' if s.get('url') else 'paper' if s.get('doi') or s.get('journal') else 'book' if s.get('publisher') or s.get('isbn') else 'other')

def source_checks(info):
    """Quellenverzeichnis: vorhanden, letzte Folie, Einträge vollständig und passend zur Stufe (sourceLevel)."""
    raw, sl, lv, out = info['raw'], info['slides'], info['level'], []
    if not raw: return ['FEHLER Präsentation: kein Quellenverzeichnis. DECK.sources fehlt (jede Präsentation endet mit ihren Quellen).']
    if not sl[-1]['quellen']: out.append('FEHLER Präsentation: Das Quellenverzeichnis muss die letzte Folie sein.')
    if not lv: out.append("HINWEIS Präsentation: sourceLevel fehlt ('web', 'mixed' oder 'academic', passend zum Anlass)")
    elif lv not in LEVELS: out.append(f"WARNUNG Präsentation: sourceLevel '{lv}' unbekannt (erlaubt: 'web', 'mixed', 'academic')")
    today, seen = time.strftime('%Y-%m-%d'), {}
    for n, s in enumerate(raw, 1):
        q = f'Quelle {n}'
        if isinstance(s, str):
            if lv == 'web' and 'http' not in s: out.append(f'WARNUNG {q}: kein Link (Stufe web heißt Internetquellen)')
            continue
        url, typ, given, acc = s.get('url', ''), kind(s), s.get('given'), str(s.get('accessed', ''))
        if not (s.get('title') or s.get('text')): out.append(f'WARNUNG {q}: Titel fehlt')
        if url and not re.fullmatch(r'https?://\S+', url): out.append(f'WARNUNG {q}: Link sieht ungültig aus: {url[:60]}')
        if url and not acc: out.append(f'WARNUNG {q}: Abrufdatum fehlt (accessed: "JJJJ-MM-TT")')
        elif acc and not re.fullmatch(r'\d{4}-\d\d-\d\d', acc): out.append(f'HINWEIS {q}: Abrufdatum als JJJJ-MM-TT angeben ({acc})')
        elif acc > today: out.append(f'WARNUNG {q}: Abrufdatum liegt in der Zukunft ({acc})')
        if lv == 'web' and not given:
            if typ in ('book', 'paper'): out.append(f"WARNUNG {q}: {'Buch' if typ == 'book' else 'wissenschaftliche Arbeit'}, aber Stufe web verlangt Internetquellen")
            elif not url: out.append(f'WARNUNG {q}: kein Link (Stufe web heißt Internetquellen)')
        if 'wikipedia.org' in url and not given: out.append(f'HINWEIS {q}: Wikipedia nur angeben, wenn ausdrücklich erlaubt')
        if url in seen: out.append(f'HINWEIS {q}: gleicher Link wie Quelle {seen[url]}')
        if url: seen.setdefault(url, n)
    return out

norm = lambda t: ' '.join(re.sub(r'\W+', ' ', str(t).lower()).split())
def src_keys(raw):
    """Woran man einen Eintrag in einer kurzen Quellenzeile erkennt: short, Herausgeber, Autor (Nachname), Name der Website."""
    keys = []
    for s in raw:
        if isinstance(s, str): keys.append(re.split(r'[:,(]', s)[0]); continue
        keys += [s.get(f, '') for f in ('short', 'site', 'author')]
        au = s.get('author', '')
        if au: keys.append(au.split(',')[0] if ',' in au else au.split()[-1])
        host = [p for p in re.sub(r'^https?://', '', s.get('url', '')).split('/')[0].split('.') if p and p != 'www']
        if len(host) >= 2: keys.append(host[-2])
    return [k for k in dict.fromkeys(norm(k) for k in keys) if k]
def src_match(text, keys):
    t = ' ' + norm(text) + ' '
    return any(' ' + k + ' ' in t for k in keys)

def sheet(b, d, tiles):
    """Übersichtsbild aller Zustände, vom Browser zusammengesetzt (kein Zusatzpaket nötig)."""
    page = ('<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;background:#1a1c22;font:600 18px system-ui,sans-serif;color:#cfd3dc}'
            '.g{display:grid;grid-template-columns:repeat(4,472px);gap:16px;padding:16px}img{width:472px;height:265.5px;display:block;border-radius:6px}p{margin:6px 2px 0}</style>'
            '<div class="g">' + ''.join(f'<div><img src="{f}"><p>{html.escape(lab)}</p></div>' for f, lab, *_ in tiles) + '</div>')
    p = os.path.join(d, 'uebersicht.html'); open(p, 'w', encoding='utf-8').write(page)
    b.size(1968, 1080); b.go(url_of(p)); b.wait(0.8)
    b.size(1968, int(b.js('document.documentElement.scrollHeight') or 1080)); b.wait(0.4)
    b.shot(os.path.join(d, 'uebersicht.jpg')); b.size(1920, 1080)

def slides_pdf(b, name, info):
    """PDF für die Lehrkraft: nur die Folien, jede fertig aufgebaut auf einer eigenen Seite (16:9), ohne Sprechtext.
    Druckt die Ansicht #pdf der Präsentation (dieselbe wie „Nur die Folien als PDF“ auf der Startseite). Text bleibt Text (scharf, durchsuchbar)."""
    os.makedirs(HANDOUTS, exist_ok=True); path = os.path.join(HANDOUTS, name + '.pdf')
    b.pdf(url_of(os.path.join(DECKS, name + '.html')) + '#pdf', path)
    pages, want = len(re.findall(rb'/Type\s*/Page[^s]', open(path, 'rb').read())), len(info['slides'])
    if pages and pages != want: print(f'  WARNUNG: PDF hat {pages} Seiten, die Präsentation {want} Folien (PDF ansehen)')
    if info['sources']:  # Quellenverzeichnis zusätzlich als Textdatei (zum Abgeben oder Kopieren)
        open(os.path.join(HANDOUTS, name + '-quellen.txt'), 'w', encoding='utf-8').write(
            f'{info["qh"]}: {info["title"]}\n\n' + ''.join(f'{i}. {s["text"]}\n' for i, s in enumerate(info['sources'], 1)))
    return os.path.join('handouts', name + '.pdf')

def handout(b, name, tiles, info):
    """Zum Üben (mit --sprechtext): jede Folie mit ausformuliertem Sprechtext, danach Rückfragen und Quellen."""
    e, d = html.escape, os.path.join(OUT, name)
    mins = info['spoken'] / 130
    sub = [f'{len(info["slides"])} Folien', f'Sprechzeit etwa {int(mins)}:{int(mins % 1 * 60):02d} min']
    if info['speakers']: sub.insert(0, 'Vortragende: ' + ', '.join(info['speakers']))
    parts, last = [f'<h1>{e(info["title"])}</h1><p class="sub">{e(" · ".join(sub))} · Stand {time.strftime("%d.%m.%Y")}</p>'], None
    for f, where, i, k in tiles:
        nt = info['slides'][i]['notes'][k]; text = nt['long'] if nt['long'] != last else '(wie oben)'; last = nt['long']
        meta = where + (f' · {nt["speaker"]}' if nt['speaker'] else '')
        parts.append(f'<section><img src="{f}"><div class="meta">{e(meta)}</div><div class="n">{e(text)}</div></section>')
    qs = [(f'Folie {i+1}', q) for i, s in enumerate(info['slides']) for q in s['questions']] + [('', q) for q in info['questions']]
    if qs:
        parts.append('<h2>Mögliche Rückfragen</h2>' + ''.join(f'<div class="q"><b>{e(q.get("q", ""))}</b>{f"<i>{e(w)}</i>" if w else ""}<p>{e(q.get("a", ""))}</p></div>' for w, q in qs))
    if info['sources']:
        li = lambda s: e(s['text']).replace(e(s['url']), f'<a href="{e(s["url"])}">{e(s["url"])}</a>', 1) if s['url'] else e(s['text'])
        parts.append(f'<h2>{e(info["qh"])}</h2><ol>' + ''.join(f'<li>{li(s)}</li>' for s in info['sources']) + '</ol>')
    css = ('@page{size:A4;margin:14mm 14mm 16mm}body{margin:0;font:10.5pt/1.45 "Segoe UI",system-ui,sans-serif;color:#1d2230}'
           'h1{font-size:22pt;margin:0 0 1mm}.sub{color:#5d6475;margin:0 0 7mm}section{break-inside:avoid;margin:0 0 7mm}'
           'img{width:100%;display:block;border:.3mm solid #d5d9e2;border-radius:1.5mm}.meta{font-weight:700;font-size:9pt;color:#5d6475;margin:2mm 0 1mm}'
           '.n{white-space:pre-wrap}h2{break-before:page;font-size:16pt;margin:0 0 5mm}.q{break-inside:avoid;margin:0 0 5mm}.q b{display:block}'
           '.q i{font-size:9pt;color:#5d6475}.q p{margin:1mm 0 0}li{margin:0 0 2mm;overflow-wrap:anywhere}a{color:#2b4bc4}')
    p = os.path.join(d, 'handout.html'); open(p, 'w', encoding='utf-8').write(f'<!DOCTYPE html><html lang="de"><meta charset="utf-8"><title>{e(info["title"])}</title><style>{css}</style>' + ''.join(parts))
    os.makedirs(HANDOUTS, exist_ok=True); b.pdf(url_of(p), os.path.join(HANDOUTS, name + '-sprechtext.pdf'))
    return os.path.join('handouts', name + '-sprechtext.pdf')

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; mid, pdf, talk_pdf = '--mid' in sys.argv, '--pdf' in sys.argv, '--sprechtext' in sys.argv
    names = args or sorted(os.path.splitext(f)[0] for f in os.listdir(DECKS) if f.endswith('.html') and f != 'index.html')
    b = Browser(); total = 0
    try:
        for n in names:
            if not os.path.exists(os.path.join(DECKS, n + '.html')): print(f'{n}: nicht gefunden (erst python engine/build.py?)'); total += 1; continue
            t0 = time.time(); report, tiles, info = check(b, n, mid)
            uniq = list(dict.fromkeys(report)); cnt = lambda w: sum(r.startswith(w) for r in uniq); total += cnt('FEHLER')
            talk = f', Sprechtext für etwa {info["spoken"] / 130:.0f} min' if info else ''
            text = (f'{n}: {len(tiles)} Zustände geprüft, {cnt("FEHLER")} Fehler, {cnt("WARNUNG")} Warnungen, {cnt("HINWEIS")} Hinweise{talk} ({time.time() - t0:.0f} s)\n'
                    + ''.join(f'  {r}\n' for r in uniq))
            os.makedirs(os.path.join(OUT, n), exist_ok=True); open(os.path.join(OUT, n, 'bericht.txt'), 'w', encoding='utf-8').write(text)
            print(text + f'  Bilder: checks/{n}/uebersicht.jpg')
            if pdf and info: print(f'  PDF für die Lehrkraft (nur Folien): {slides_pdf(b, n, info)}')
            if talk_pdf and info: print(f'  PDF mit Sprechtext (zum Üben): {handout(b, n, tiles, info)}')
    finally:
        b.close()
    sys.exit(1 if total else 0)

if __name__ == '__main__':
    main()
