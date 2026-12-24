"""Sprungprüfung: spielt jede Bewegung mit angehaltener Uhr Bild für Bild ab und findet, was hart springt, aufblitzt oder abgeschnitten ist.

Aufruf (im Projektordner):
  python engine/snap.py libyen           nur diese Präsentation (mehrere Namen möglich)
  python engine/snap.py                  alle in decks/
  python engine/snap.py libyen 3-5,8     nur Folie 3 bis 5 und 8
  python engine/snap.py libyen --vor     nur vorwärts (geht schneller); sonst vor, zurück und schnell durcheinander geklickt
  python engine/snap.py libyen --referent   dasselbe in der Referentenansicht (laufende Folie links, Vorschau rechts)
  python engine/snap.py libyen --jobs=2  höchstens 2 Browser gleichzeitig (Standard: 4)

So funktioniert es: Die Prüfung hält in der Seite alle Uhren an und lässt die Zeit in Schritten von 40 ms laufen, mit einem Bild pro Schritt.
  - Sprung: Von einem Bild zum nächsten ändert sich viel mehr als in den Bildern davor UND danach. Eine weiche Bewegung wird langsam schneller und langsamer.
  - Aufblitzen: Ein einzelnes Bild sieht anders aus als das davor und das danach, die sich gleichen.
  - Harter Anfang oder Halt: aus der Ruhe sofort volles Tempo, oder aus vollem Tempo sofort Ruhe (ohne den kleinsten Hauch davor oder danach).
  - Abgeschnitten: Teile von Buchstaben (Umlautpunkte, Unterlängen, der Haken vom j) ragen aus einem Kasten, der sie abschneidet (overflow), oder aus einer
    eigenen Ebene ohne Luft (das schneidet nur Safari ab, also auch die iPad-App).
Ergebnis in checks/NAME/spruenge.txt und je Fund zwei Bilder (vorher/nachher). FEHLER muss behoben werden, WARNUNG ansehen.
Schreibmaschine, Glitch, Neon-Flackern, Zeichensalat und Pixelbild ändern sich absichtlich schlagartig und zählen nicht, ebenso die Ziffern einer zählenden Zahl."""
import base64, json, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check import Browser, DECKS, OUT, url_of

DT = 40         # ms pro Bild
LIMIT = 15      # so viel muss sich mindestens ändern (Summe aller Unterschiede, 1 = ein ganzer Bildpunkt von 480 × 270 von Schwarz zu Weiß)
FACTOR = 2.8    # und so viel mehr als in den Nachbarbildern
ABRUPT = ('type', 'glitch', 'neon', 'scramble', 'pixel')

# Wird vor jedem Skript der Seite geladen: Uhr, Zeitgeber, Bildaufrufe und CSS-Animationen laufen nur weiter, wenn __vt.step(ms) kommt.
CLOCK = r"""(()=>{if(window.__vt)return;const P=performance,N0=P.now.bind(P),D0=Date.now.bind(Date),W=window,RAF=W.requestAnimationFrame.bind(W),CAF=W.cancelAnimationFrame.bind(W),ST=W.setTimeout.bind(W),CT=W.clearTimeout.bind(W);
const V=W.__vt={on:false,t:0,q:new Map(),raf:new Map(),seq:1,an:new Map(),real:new Map()},err=e=>console.error('snap: '+(e&&e.stack||e));
P.now=()=>V.on?V.t:N0();Date.now=()=>V.on?Math.round(V.d+(V.t-V.b)):D0();
W.setTimeout=(f,ms,...a)=>{if(!V.on||typeof f!=='function')return ST(f,ms,...a);const id=-(V.seq++);V.q.set(id,{f,a,due:V.t+Math.max(0,+ms||0),n:V.seq});return id};
W.clearTimeout=id=>{if(id<0)V.q.delete(id);else CT(id)};
W.requestAnimationFrame=cb=>{const id=-(V.seq++);if(V.on)V.raf.set(id,cb);else V.real.set(id,RAF(()=>{V.real.delete(id);if(V.on)V.raf.set(id,cb);else cb(P.now())}));return id};
W.cancelAnimationFrame=id=>{if(V.raf.delete(id))return;const r=V.real.get(id);if(r!==undefined){CAF(r);V.real.delete(id)}};
V.adopt=()=>{for(const a of document.getAnimations()){if(V.an.has(a)||a.playState==='finished'||a.playState==='idle')continue;const ct=a.currentTime||0;try{a.pause()}catch(_){continue}V.an.set(a,ct)}};
V.start=()=>{V.t=P.now();V.b=V.t;V.d=D0();V.on=true;V.adopt()};
V.step=async dt=>{V.adopt();V.t+=dt;
  for(let g=0;g<200;g++){let b=null;V.q.forEach((x,id)=>{if(x.due<=V.t&&(!b||x.due<b.x.due||x.due===b.x.due&&x.n<b.x.n))b={id,x}});if(!b)break;V.q.delete(b.id);try{b.x.f(...b.x.a)}catch(e){err(e)}}
  V.an.forEach((ct,a)=>{if(a.playState==='idle'||!a.effect){V.an.delete(a);return}ct+=dt*(a.playbackRate||1);if(ct>=a.effect.getComputedTiming().endTime){V.an.delete(a);try{a.finish()}catch(_){}}else{V.an.set(a,ct);try{a.currentTime=ct}catch(_){}}});
  const R=[...V.raf];V.raf.clear();R.forEach(([,cb])=>{try{cb(V.t)}catch(e){err(e)}});V.adopt();await new Promise(r=>RAF(()=>r()));return !!(W.__praesi&&W.__praesi.busy())};
V.run=async(ms,dt)=>{for(let t=0;t<ms;t+=dt)await V.step(dt)};
V.key=k=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}))};
})()"""

# Vergleicht die Bilder in der Seite (so braucht Python kein Zusatzpaket).
LOOK = r"""(()=>{if(window.__look)return;const W=480,H=270,S=window.__look={F:[],n:0};const c=new OffscreenCanvas(W,H),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='medium';
const box=()=>document.querySelector('#aud .stage')||document.querySelector('#pres');
/* Zählende Zahlen wechseln naturgemäß von Ziffer zu Ziffer: ihre Plätze (x0, y0, x1, y1) zählen nicht, solange sie laufen */
const nums=()=>{const k=innerWidth/W,L=[...document.querySelectorAll('.fx-sc')].filter(q=>q.closest('.fx-ghost')&&!q.closest('.fx-scramble'));document.querySelectorAll('[data-count],.fx-rc-n').forEach(q=>{const f=(q._flow&&q._flow.count)||(q.parentElement._flow&&q.parentElement._flow.v);if(f&&f.on)L.push(q)});
  return L.map(q=>q.getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left/k-2,r.top/k-2,r.right/k+2,r.bottom/k+2].map(Math.round))};
/* Unterschied zweier Bilder: Summe der größten Farbdifferenz je Bildpunkt, kleines Rauschen zählt nicht. no = Bereiche, die nicht zählen */
/* In der Referentenansicht zählen nur die laufende Folie und die Vorschau: Uhr und Sprechtext wechseln dort absichtlich sofort */
let O=null;const only=()=>{const k=innerWidth/W,R=[...document.querySelectorAll('#cur,#nxt')].map(q=>q.getBoundingClientRect()).filter(r=>r.width);O=null;if(!R.length)return;O=new Uint8Array(W*H).fill(1);
  R.forEach(r=>{for(let y=Math.max(0,Math.ceil(r.top/k));y<Math.min(H,r.bottom/k|0);y++)O.fill(0,y*W+Math.max(0,Math.ceil(r.left/k)),y*W+Math.min(W,r.right/k|0))})};
const dif=(a,b,no,M)=>{let s=0,X=O;if(no.length){X=O?O.slice():new Uint8Array(W*H);no.forEach(([x0,y0,x1,y1])=>{for(let y=Math.max(0,y0);y<Math.min(H,y1);y++)X.fill(1,y*W+Math.max(0,x0),y*W+Math.min(W,Math.max(0,x1)))})}
  for(let i=0,p=0;p<W*H;p++,i+=4){if(X&&X[p])continue;const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(d>8){s+=d;if(M)M[p]=d}}return s/255};
S.reset=()=>{S.F=[]};
/* Am Anfang und Ende einer Zählung steht dort dieselbe Zahl: Dann zählt der Bereich mit, sonst fiele ein Versatz der ganzen Zahl nicht auf */
const mask=(p,q)=>p.length&&q.length?p.concat(q):[];
/* Bewegte sich an den Stellen aus M auch zwischen diesen beiden Bildern schon (oder noch) etwas, und sei es nur ein Hauch? Anteil an der Änderung in M */
const hint=(a,b,M)=>{let s=0,n=0;for(let i=0,p=0;p<W*H;p++,i+=4)if(M[p]){n+=M[p];const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(d>1)s+=d}return s/n};
S.push=async(b64,lim,fac)=>{const im=await createImageBitmap(await (await fetch('data:image/jpeg;base64,'+b64)).blob());g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data,F=S.F,l=F[F.length-1],no=nums();only();
  F.push({d,no,e:l?dif(l.d,d,mask(l.no,no)):0});if(F.length>7)F.shift();const mv=F[F.length-1].e;if(F.length<7)return{e:mv};
  const e=F.map(q=>q.e),c=3;let kind='';if(e[c]>lim&&e[c]>fac*Math.max(e[c-2],e[c-1],e[c+1],e[c+2]))kind='Sprung';
  else if(e[c]>lim&&e[c+1]>lim&&Math.min(e[c],e[c+1])>fac*Math.max(e[c-1],e[c-2],e[c+2],e[c+3])&&dif(F[c-1].d,F[c+1].d,F[c-1].no.concat(F[c].no,F[c+1].no))<.25*e[c])kind='Blitz';
  /* aus der Ruhe sofort mit vollem Tempo los oder aus vollem Tempo in die Ruhe (nicht, wenn dort gerade eine Zahl zu zählen aufhört) */
  else if(F.some(q=>q.no.length!==F[c].no.length));
  else if(e[c]>200&&Math.max(e[c-1],e[c-2])<3&&e[c]>.7*Math.max(e[c+1],e[c+2],e[c+3]))kind='Start';
  else if(e[c]>200&&Math.max(e[c+1],e[c+2])<3&&e[c]>.7*Math.max(e[c-1],e[c-2],e[c-3]))kind='Stopp';if(!kind)return{e:mv};
  const M=new Uint8Array(W*H);dif(F[c-1].d,F[c].d,mask(F[c-1].no,F[c].no),M);
  /* Große Flächen, die gleichmäßig überblenden, liegen mal knapp über, mal knapp unter der Schwelle von dif: kein Sprung, wenn sich dieselben Stellen im Bild davor oder danach ähnlich stark ändern */
  if(kind==='Sprung'&&Math.max(hint(F[c-2].d,F[c-1].d,M),hint(F[c].d,F[c+1].d,M))>1/fac)return{e:mv};
  if(kind==='Start'&&hint(F[c-2].d,F[c-1].d,M)>.02||kind==='Stopp'&&hint(F[c].d,F[c+1].d,M)>.02)return{e:mv};
  let x0=W,y0=H,x1=-1,y1=-1,n=0,hard=0;for(let p=0;p<W*H;p++)if(M[p]>30){const x=p%W,y=p/W|0;n++;if(M[p]>64)hard++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(n<12)return{e:mv};
  /* Kommt etwas vom Rand herein (oder geht dort hinaus), war es draußen schon in Bewegung: kein harter Start */
  if((kind==='Start'||kind==='Stopp')&&(x0===0||y0===0||x1===W-1||y1===H-1)&&(x1-x0<W*.6))return{e:mv};
  /* Nur ein Hauch an den Kanten (Text rutscht um einen Bruchteil eines Bildpunkts)? Das sieht niemand */
  if(hard<15&&n<400&&e[c]<200)return{e:mv};
  /* Was liegt dort? Effekte, die absichtlich schlagartig wechseln, zählen nicht */
  const k=innerWidth/W,st=box(),names=new Set();let what='';for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=(x0+(x1-x0)*(i+.5)/5)*k,y=(y0+(y1-y0)*(j+.5)/5)*k;for(const q of document.elementsFromPoint(x,y)){if(!st.contains(q)||q===st)continue;const f=q.closest('[data-fx]'),n=q.closest('[data-count]')||q.querySelector&&q.children.length<4&&q.querySelector('[data-count]');if(n)names.add('count');if(f){names.add(f.dataset.fx);if(!what)what=f.textContent}else if(!what&&q.textContent.trim()&&q.children.length<4)what=q.textContent}}
  const z=1920/W;return{e:mv,hit:{kind,hard,e:Math.round(e[c]),nb:Math.round(Math.max(e[c-2],e[c-1],e[c+1],e[c+2])),box:[x0*z,y0*z,(x1-x0+1)*z,(y1-y0+1)*z],fx:[...names],what:what.replace(/\s+/g,' ').trim().slice(0,40)}}};
/* Buchstaben, die aus einem abschneidenden Kasten oder aus einer eigenen Ebene ohne Luft ragen */
const mc=c.getContext('2d'),rg=document.createRange(),seen=new Set();
S.clip=()=>{const st=box(),out=[],k=st.getBoundingClientRect().width/1920||1,tw=document.createTreeWalker(st,NodeFilter.SHOW_TEXT);
  for(let n;(n=tw.nextNode());){const p=n.parentElement,t=n.data.trim();if(!t||p.closest('script,style,video,svg'))continue;const cs=getComputedStyle(p),fs=parseFloat(cs.fontSize);if(cs.visibility==='hidden')continue;
    mc.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const m=mc.measureText(t);rg.selectNodeContents(n);const R=[...rg.getClientRects()].filter(r=>r.width>1);if(!R.length)continue;
    const w=p.offsetWidth,z=w&&!cs.transform.startsWith('matrix3d')?p.getBoundingClientRect().width/w:k,over=Math.max(0,m.actualBoundingBoxLeft)*z;
    let ink=null;for(const r of R){const base=r.top+(r.height-(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent)*z)/2+m.fontBoundingBoxAscent*z,a={l:r.left-over,r:r.right+Math.max(0,m.actualBoundingBoxRight-m.width)*z,t:base-m.actualBoundingBoxAscent*z,b:base+m.actualBoundingBoxDescent*z};ink=ink?{l:Math.min(ink.l,a.l),r:Math.max(ink.r,a.r),t:Math.min(ink.t,a.t),b:Math.max(ink.b,a.b)}:a}
    /* Gekippte Flächen: Der umschließende Kasten sagt dort nichts über die Buchstaben. Flach liegend wird derselbe Text ohnehin geprüft */let kipp=false;for(let e=p;e&&e!==st&&!kipp;e=e.parentElement){const t=getComputedStyle(e).transform;kipp=t.startsWith('matrix3d')&&!new DOMMatrix(t).is2D}if(kipp)continue;
    let op=1,air=null,bad='';const lim=1.5*k,cut=q=>Math.max(q.left-ink.l,ink.r-q.right,q.top-ink.t,ink.b-q.bottom);
    for(let e=p;e&&e!==st;e=e.parentElement){const s=getComputedStyle(e);op*=+s.opacity;if(s.display==='none'||op<.08){bad='';break}const r=e.getBoundingClientRect(),o=s.outlineStyle!=='none'?parseFloat(s.outlineWidth)*z:0,q={left:r.left-o,top:r.top-o,right:r.right+o,bottom:r.bottom+o};
      air=air?{left:Math.min(air.left,q.left),top:Math.min(air.top,q.top),right:Math.max(air.right,q.right),bottom:Math.max(air.bottom,q.bottom)}:q;
      if(/hidden|clip/.test(s.overflowX+s.overflowY)&&cut(r)>lim&&!e.classList.contains('stage')&&!e.querySelector('.stage')/* der Folienrand darf abschneiden */)bad=bad||'overflow';
      const layer=+s.opacity<.999||s.filter!=='none'||/transform|opacity|filter/.test(s.willChange);if(layer&&cut(air)>lim)bad=bad||'Ebene in Safari'}
    if(bad){const key=bad+t;if(!seen.has(key)){seen.add(key);out.push([bad,t.replace(/\s+/g,' ').slice(0,40),(p.closest('[data-fx]')||{dataset:{}}).dataset.fx||''])}}}
  return out};
})()"""


class Film:
    """Eine Präsentation in einem Browser. Merkt sich die letzten Bilder, damit zu einem Fund das Bild davor und danach gespeichert werden kann."""
    def __init__(self, name, view):
        self.b = Browser(); b = self.b
        for src in (CLOCK, LOOK): b.call('Page.addScriptToEvaluateOnNewDocument', {'source': src})
        self.name, self.report, self.found = name, [], []; b.size(1920, 1080)  # wie auf dem Fernseher: In einem kleineren Fenster malt Chrome Ebenen unschärfer als den Rest, das sähe wie ein Ruck aus
        b.go(url_of(os.path.join(DECKS, name + '.html')) + '?check#' + view); b.wait(1.5)
        info = b.js("JSON.stringify(window.__praesi?window.__praesi.core.slides.map(s=>s.steps||0):null)")
        self.steps = json.loads(info or 'null')
        # Unschärfe aus: Ohne Grafikkarte rechnet der Prüfbrowser sie nur in groben Stufen, das sähe wie ein Sprung aus
        b.js("(()=>{const s=document.createElement('style');s.textContent='[style*=\"blur(\"]{filter:none!important}';document.head.appendChild(s)})();0")
        if self.steps: b.js('__vt.start()')

    def goto(self, i, k):
        self.b.js(f"__praesiRecv({{type:'state',idx:{i},step:{k},from:'snap',deck:__praesi.core.id}});0"); self.b.js('__vt.run(5000,50)')

    def frame(self):  # in voller Größe aufnehmen und erst danach verkleinern: ein verkleinerter Bildschirm malt Ebenen unschärfer als den Rest
        d = self.b.call('Page.captureScreenshot', {'format': 'jpeg', 'quality': 90})['data']
        self.last = (self.last + [d])[-7:]
        return self.b.js(f'__look.push({json.dumps(d)},{LIMIT},{FACTOR})') or {}

    def play(self, seq, where, how):
        """seq = [(Taste, ms bis zur nächsten)]. Bei der letzten Taste ist Schluss, sobald alles steht."""
        b = self.b; self.last = []; b.js('__look.reset()'); self.frame(); t = 0; n = 0
        for _ in range(3): b.js(f'__vt.step({DT})'); self.frame()  # Bilder vor dem Klick: Nur so fällt ein harter Schnitt direkt beim Klick auf
        for j, (key, ms) in enumerate(seq):
            b.js(f'__vt.key({json.dumps(key)})'); still = 0
            for i in range(max(1, round(ms / DT))):
                busy = b.js(f'__vt.step({DT})'); t += DT; n += 1; r = self.frame()
                if n % 3 == 1:
                    for kind, txt, fx in b.js('__look.clip()') or []:
                        self.report.append(f'FEHLER {where}: Buchstaben abgeschnitten ({kind}) bei ' + (f'[{fx}] ' if fx else '') + f'"{txt}"')
                h = r.get('hit')
                if h: self.hit(h, where, how, t - 3 * DT)
                still = 0 if busy or r.get('e', 0) > .6 else still + 1
                if j == len(seq) - 1 and still >= 6: break
        b.js('__vt.run(2000,50)')

    def hit(self, h, where, how, t):
        if any(f in ABRUPT for f in h['fx']): return
        n = len(self.found) + 1; x, y, w, hh = (round(v) for v in h['box']); fx = f'[{", ".join(h["fx"])}] ' if h['fx'] else ''
        word = {'Sprung': 'springt', 'Blitz': 'blitzt auf', 'Start': 'läuft ohne weichen Anfang los', 'Stopp': 'stoppt hart'}[h['kind']]
        # Ein harter Anfang ist nur eine Warnung: Feiner Text ändert sich schon beim ersten Pixel Bewegung so stark wie bei vollem Tempo
        self.found.append((self.last[2], self.last[3]))
        self.report.append(f'{"FEHLER" if h["kind"] != "Start" and h["e"] >= 3 * LIMIT and (h["hard"] >= 40 or h["e"] >= 200) else "WARNUNG"} {where}, {how} geklickt, {t} ms: {word} (Änderung {h["e"]}, in den Bildern daneben {h["nb"]}), Bereich x {x}, y {y}, {w}×{hh} px: {fx}{h["what"] or "?"} · Bild {n}')

    def slide(self, i, only_fwd):
        n, R, L, w = self.steps[i], 'ArrowRight', 'ArrowLeft', f'Folie {i + 1}'
        if i: self.goto(i - 1, self.steps[i - 1]); self.play([(R, 5000)], w, 'vor')
        else: self.goto(0, 0)
        for k in range(1, n + 1): self.play([(R, 5000)], f'{w} Klick {k}', 'vor')
        if only_fwd: return
        for k in range(n - 1, -1, -1): self.play([(L, 5000)], f'{w} Klick {k}', 'zurück')
        if i: self.play([(L, 5000)], w, 'zurück')
        if i: self.goto(i - 1, self.steps[i - 1])
        k = min(n, 4) + (1 if i else 0)
        if k: self.play([(R, 280)] * k + [(L, 280)] * k + [(R, 480), (L, 200), (R, 5000)], w, 'schnell')


def run(name, rng, only_fwd, jobs, view):
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):  # Bilder vom letzten Lauf weg, sonst mischen sie sich
        if f.startswith('sprung-'): os.remove(os.path.join(d, f))
    first = Film(name, view)
    if not first.steps: first.b.close(); return ['FEHLER Präsentation lädt nicht'], 0
    todo = [i for i in range(len(first.steps)) if not rng or i + 1 in rng]; parts = {i: [] for i in todo}
    # Folien mit vielen Klicks zuerst verteilen, damit alle Browser etwa gleich lange arbeiten
    queue = sorted(todo, key=lambda i: -first.steps[i]); films = [first]; errs, pics = [], []

    def work(j):
        f = first if j == 0 else Film(name, view)
        if j: films.append(f)
        while True:
            try: i = queue.pop(0)
            except IndexError: break
            a, p = len(f.report), len(f.found); f.slide(i, only_fwd); parts[i] = (f.report[a:], f.found[p:])
            if len(todo) > 3: print(f'  Folie {i + 1} geprüft, {len(set(f.report[a:]))} Funde ({sum(map(bool, parts.values()))} von {len(todo)})', file=sys.stderr, flush=True)
        errs.extend(f.b.errors)
    try:
        with ThreadPoolExecutor(max(1, min(jobs, len(todo)))) as ex: list(ex.map(work, range(max(1, min(jobs, len(todo))))))
    finally:
        for f in films: f.b.close()
    report = []
    for i in todo:  # Bilder über alle Browser hinweg durchzählen
        lines, found = parts[i] or ([], []); base = len(pics); pics += found
        local = sorted({int(m) for l in lines for m in re.findall(r'· Bild (\d+)$', l)}); num = {m: base + q + 1 for q, m in enumerate(local)}
        report += [re.sub(r'· Bild (\d+)$', lambda m: f'· sprung-{num[int(m[1])]:02d}a/b.jpg', l) for l in lines]
    for q, pair in enumerate(pics, 1):
        for tag, data in zip('ab', pair): open(os.path.join(d, f'sprung-{q:02d}{tag}.jpg'), 'wb').write(base64.b64decode(data))
    return report + [f'FEHLER JavaScript: {e}' for e in dict.fromkeys(errs)], len(todo)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; opt = {a.split('=')[0]: a.split('=')[-1] for a in sys.argv[1:] if a.startswith('--')}
    rngs = [a for a in args if re.fullmatch(r'\d+(-\d+)?(,\d+(-\d+)?)*', a)]; names = [a for a in args if a not in rngs]
    rng = {n for r in ','.join(rngs).split(',') if r for a, b in [(r + '-' + r).split('-')[:2]] for n in range(int(a), int(b) + 1)}
    names = names or sorted(os.path.splitext(f)[0] for f in os.listdir(DECKS) if f.endswith('.html') and f != 'index.html'); total = 0
    for n in names:
        if not os.path.exists(os.path.join(DECKS, n + '.html')): print(f'{n}: nicht gefunden'); total += 1; continue
        t0 = time.time(); report, slides = run(n, rng, '--vor' in opt, int(opt.get('--jobs', 4)), 'referent' if '--referent' in opt else 'publikum'); uniq = list(dict.fromkeys(report))
        cnt = lambda w: sum(r.startswith(w) for r in uniq); total += cnt('FEHLER')
        text = f'{n}: {slides} Folien geprüft, {cnt("FEHLER")} Fehler, {cnt("WARNUNG")} Warnungen ({time.time() - t0:.0f} s)\n' + ''.join(f'  {r}\n' for r in uniq)
        open(os.path.join(OUT, n, 'spruenge.txt'), 'w', encoding='utf-8').write(text); print(text, end='', flush=True)
    sys.exit(1 if total else 0)


if __name__ == '__main__':
    main()
