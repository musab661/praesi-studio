"""Sprungprüfung: findet Ruckler am Ende von Animationen (etwas "rutscht in Position", springt oder blitzt auf).

Aufruf (im Projektordner):
  python engine/snap.py libyen           nur diese Präsentation (mehrere Namen möglich)
  python engine/snap.py                  alle in decks/

So funktioniert es: Die Prüfung hält in der Seite alle Zeitgeber an und spielt die Präsentation Schritt für Schritt selbst ab.
An jeder Nahtstelle macht sie zwei Bilder und vergleicht sie Pixel für Pixel:
  - Animationsende: 1 ms vor dem Ende jeder Animation gegen danach. Ein Unterschied heißt, das Element springt beim Ende.
  - Zeitgeber: unmittelbar vor und nach jedem verzögerten Schritt der Engine (z. B. "Kopie gegen fertigen Text tauschen").
    Ein Unterschied heißt, dass sich sofort etwas Sichtbares ändert, statt weich überzugehen.
Zwischen den beiden Bildern vergeht keine Zeit (alles angehalten), deshalb ist jeder Unterschied ein echter Sprung.
Ergebnis in checks/NAME/spruenge.txt und je Fund zwei Bilder (vorher/nachher). FEHLER muss behoben werden."""
import os, sys, json, time, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check import Browser, DECKS, OUT, url_of

# Wird vor jedem Skript der Seite geladen: Zeitgeber und Bildaufrufe lassen sich anhalten und einzeln abspielen.
HOOK = r"""(()=>{if(window.__snap)return;const ST=window.setTimeout.bind(window),CT=window.clearTimeout.bind(window),RAF=window.requestAnimationFrame.bind(window),CAF=window.cancelAnimationFrame.bind(window);
const S=window.__snap={hold:false,raf:false,Q:new Map(),short:[],held:[],seq:1,rid:1,rmap:new Map(),log:[]};
window.setTimeout=function(f,ms,...a){ms=+ms||0;if(typeof f!=='function')return ST(f,ms,...a);
  if(S.hold&&ms>=40){const id=-(S.seq++);S.Q.set(id,{f,a,due:performance.now()+ms,ms});return id}
  if(S.raf){const id=-(S.seq++);S.short.push({id,f,a,ms});return id}
  return ST(f,ms,...a)};
window.clearTimeout=function(id){if(typeof id==='number'&&id<0){S.Q.delete(id);const k=S.short.findIndex(s=>s.id===id);if(k>=0)S.short.splice(k,1);return}return CT(id)};
window.requestAnimationFrame=function(cb){const id=S.rid++;S.rmap.set(id,RAF(t=>{S.rmap.delete(id);if(S.raf){S.held.push({id,cb});return}cb(t)}));return id};
window.cancelAnimationFrame=function(id){const r=S.rmap.get(id);if(r!==undefined){CAF(r);S.rmap.delete(id)}const k=S.held.findIndex(h=>h.id===id);if(k>=0)S.held.splice(k,1)};
const fin=a=>{const t=a.effect&&a.effect.getComputedTiming&&a.effect.getComputedTiming();return t&&t.endTime!==Infinity&&t.iterations!==Infinity?t:null};
/* Endlose Animationen (Blinken, Atmen) stehen lassen, sonst unterscheiden sich die Bilder ohne Sprung */
S.status=()=>{let n=0;for(const a of document.getAnimations()){const t=fin(a);if(!t){if(a.playState!=='paused')try{a.pause()}catch(_){}continue}if(a.playState!=='finished'&&a.playState!=='idle')n++}return{fin:n,q:S.Q.size}};
/* Anhalten: Bildaufrufe, kurze Zeitgeber und alle laufenden Animationen stehen, bis thaw() kommt. So vergeht zwischen den beiden Bildern keine Zeit */
S.paused=new Set();
S.pauseAll=()=>{document.body&&document.body.offsetWidth;for(const a of document.getAnimations()){if(a.playState==='running'||a.pending){try{a.pause();S.paused.add(a)}catch(_){}}}};
S.freeze=()=>{S.raf=true;S.pauseAll()};
S.thaw=()=>{S.raf=false;S.paused.forEach(a=>{try{if(a.playState==='paused')a.play()}catch(_){}});S.paused.clear();
  S.held.splice(0).forEach(({id,cb})=>{S.rmap.set(id,RAF(t=>{S.rmap.delete(id);cb(t)}))});S.short.splice(0).forEach(s=>ST(s.f,s.ms,...s.a))};
S.toEnd=()=>{let n=0;for(const a of document.getAnimations()){const t=fin(a);if(!t||a.playState==='finished'||a.playState==='idle')continue;try{a.pause();a.currentTime=Math.max(0,t.endTime-1);n++}catch(_){}}return n};
S.finishAll=()=>{for(const a of document.getAnimations()){const t=fin(a);if(!t||a.playState==='finished'||a.playState==='idle')continue;try{a.finish()}catch(_){}}};
S.runNext=()=>{let best=null;S.Q.forEach((q,id)=>{if(!best||q.due<best.q.due)best={id,q}});if(!best)return'';S.Q.delete(best.id);
  try{best.q.f(...best.q.a)}catch(e){console.error('snap: '+e)}S.pauseAll();return String(best.q.f).replace(/\s+/g,' ').slice(0,90)};
/* Zwei Bilder (PNG, base64) vergleichen. Videos zählen nicht (laufen weiter); Zeichenflächen stehen still, weil alle Bildaufrufe angehalten sind.
   Nur der "Kern" zählt: Pixel, die sich ändern UND deren 8 Nachbarn sich auch ändern. Feine Kantenunterschiede (Kantenglättung,
   Bruchteile eines Pixels) fallen so heraus, ein echter Sprung ab etwa 3 px oder ein Aufblitzen bleibt. */
S.diff=async(a64,b64,sc)=>{const ld=async s=>createImageBitmap(await (await fetch('data:image/png;base64,'+s)).blob());const[A,B]=await Promise.all([ld(a64),ld(b64)]);
  const w=A.width,h=A.height,c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(A,0,0);const da=g.getImageData(0,0,w,h).data;g.clearRect(0,0,w,h);g.drawImage(B,0,0);const db=g.getImageData(0,0,w,h).data;
  const st=document.querySelector('#aud .stage'),R=st.getBoundingClientRect(),vids=[...st.querySelectorAll('video')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>2&&r.height>2).map(r=>[(r.left-R.left)*sc,(r.top-R.top)*sc,(r.right-R.left)*sc,(r.bottom-R.top)*sc]);
  const ch=new Uint8Array(w*h);let all=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=false;for(const m of vids)if(x>=m[0]&&x<m[2]&&y>=m[1]&&y<m[3]){v=true;break}if(v)continue;
    const j=(y*w+x)*4;if(Math.max(Math.abs(da[j]-db[j]),Math.abs(da[j+1]-db[j+1]),Math.abs(da[j+2]-db[j+2]))>40){ch[y*w+x]=1;all++}}
  let n=0,x0=w,y0=h,x1=-1,y1=-1;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!ch[i]||!ch[i-1]||!ch[i+1]||!ch[i-w]||!ch[i+w]||!ch[i-w-1]||!ch[i-w+1]||!ch[i+w-1]||!ch[i+w+1])continue;n++;if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}
  if(!n)return{n:0,all};
  /* Verschoben oder etwas anderes? Beste Verschiebung (bis 24 px) suchen, die vorher und nachher zur Deckung bringt */
  const P=8;x0=Math.max(0,x0-P);y0=Math.max(0,y0-P);x1=Math.min(w-1,x1+P);y1=Math.min(h-1,y1+P);
  const gy=(d,x,y)=>{const j=(y*w+x)*4;return d[j]*.3+d[j+1]*.59+d[j+2]*.11},RS=Math.round(24*sc),area=(x1-x0+1)*(y1-y0+1),stp=area>200000?4:area>50000?3:area>12000?2:1;
  const sad=(dx,dy)=>{let s=0;for(let y=y0;y<=y1;y+=stp)for(let x=x0;x<=x1;x+=stp){const xx=x+dx,yy=y+dy;s+=xx<0||yy<0||xx>=w||yy>=h?255:Math.abs(gy(da,x,y)-gy(db,xx,yy))}return s};
  const s0=sad(0,0);let bx=0,by=0,bs=s0;for(let dy=-RS;dy<=RS;dy++)for(let dx=-RS;dx<=RS;dx++){if(!dx&&!dy)continue;const v=sad(dx,dy);if(v<bs){bs=v;bx=dx;by=dy}}
  const moved=(bx||by)&&bs<s0*.45;
  const cx=R.left+(x0+x1)/2/sc,cy=R.top+(y0+y1)/2/sc;let what='';
  for(const e of document.elementsFromPoint(cx,cy)){if(!st.contains(e)||e===st)continue;const t=(e.closest('[data-fx]')||e).textContent.replace(/\s+/g,' ').trim();const fx=e.closest('[data-fx]');what=(fx?'['+fx.dataset.fx+'] ':'')+(t.slice(0,40)||e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:''));if(t)break}
  return{n,all,box:[Math.round(x0/sc),Math.round(y0/sc),Math.round((x1-x0+1)/sc),Math.round((y1-y0+1)/sc)],what,moved:!!moved,dx:Math.round(bx/sc),dy:Math.round(by/sc),ratio:+(bs/(s0||1)).toFixed(2)};
};
})()"""

SCALE = 1     # volle Größe: Sprünge ab etwa 3 px fallen auf
LIMIT = 60    # so viele Kern-Pixel (siehe diff) zählen als sichtbarer Sprung; ohne Verschiebung erst das Zehnfache (Aufblitzen)


def shot(b):
    return b.call('Page.captureScreenshot', {'format': 'png', 'clip': {'x': 0, 'y': 0, 'width': 1920, 'height': 1080, 'scale': SCALE}})['data']


def measure(b, prepare, action):
    """Alles anhalten, vorbereiten, Bild, Aktion, Bild, vergleichen, weiterlaufen lassen."""
    b.js('__snap.freeze()')
    if prepare: b.js(prepare)
    b.call('Runtime.evaluate', {'expression': '0'})
    a = shot(b); what = b.js(action); c = shot(b)
    r = b.js(f'__snap.diff({json.dumps(a)},{json.dumps(c)},{SCALE})') or {}
    b.js('__snap.thaw()'); b.wait(0.12)
    return r, a, c, what


def run(b, name, keep):
    url = url_of(os.path.join(DECKS, name + '.html'))
    b.errors.clear(); b.size(1920, 1080); b.go(url + '?check#publikum'); b.wait(1.2)
    info = b.js("JSON.stringify(window.__praesi.core.slides.map(s=>s.steps||0))")
    if not info: return ['FEHLER Präsentation lädt nicht'], 0
    steps = json.loads(info); states = [(i, k) for i, n in enumerate(steps) for k in range(n + 1)]
    b.settle(2.5)
    report, found = [], 0
    d = os.path.join(OUT, name)
    if os.path.isdir(d):  # Bilder vom letzten Lauf weg, sonst mischen sie sich
        for f in os.listdir(d):
            if f.startswith('sprung-'): os.remove(os.path.join(d, f))
    for j in range(len(states) - 1):
        c = states[j + 1]; where = f'Folie {c[0]+1}' + (f' Klick {c[1]}' if steps[c[0]] else '')
        b.js('__snap.hold=true'); b.key('ArrowRight', 39); b.wait(0.15)
        for _ in range(80):
            st = b.js('__snap.status()') or {}
            if st.get('fin'):
                r, a, cc, _w = measure(b, '__snap.toEnd()', '__snap.finishAll(),"Animationsende"'); kind = 'beim Ende einer Animation'
            elif st.get('q'):
                r, a, cc, w = measure(b, None, '__snap.runNext()'); kind = 'bei einem verzögerten Schritt'
            else:
                break
            # Schreibmaschine, Glitch und Neon-Flackern ändern sich absichtlich schlagartig (Buchstabe für Buchstabe, Störbilder, an/aus)
            if any(r.get('what', '').startswith(f'[{x}]') for x in ('type', 'glitch', 'neon')): continue
            if r.get('n', 0) > LIMIT and (r.get('moved') or r['n'] > 10 * LIMIT):
                found += 1; x, y, w_, h_ = r['box']
                if r.get('moved'):
                    report.append(f'FEHLER {where}: springt {kind} um {r["dx"]:+d}/{r["dy"]:+d} px (x/y), Bereich x {x}, y {y}, {w_}×{h_} px: {r.get("what") or "?"}')
                else:
                    report.append(f'WARNUNG {where}: ändert sich {kind} schlagartig ({r["n"]} Pixel, keine reine Verschiebung), Bereich x {x}, y {y}, {w_}×{h_} px: {r.get("what") or "?"}')
                if keep:
                    os.makedirs(d, exist_ok=True)
                    for tag, data in (('a', a), ('b', cc)): open(os.path.join(d, f'sprung-{found:02d}{tag}.png'), 'wb').write(base64.b64decode(data))
        b.js('__snap.hold=false;__snap.Q.forEach(q=>setTimeout(q.f,0,...q.a));__snap.Q.clear()'); b.settle(0.4, 3)
    report += [f'FEHLER JavaScript: {e}' for e in dict.fromkeys(b.errors)]
    return report, len(states) - 1


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    names = args or sorted(os.path.splitext(f)[0] for f in os.listdir(DECKS) if f.endswith('.html') and f != 'index.html')
    b = Browser(); total = 0
    b.call('Page.addScriptToEvaluateOnNewDocument', {'source': HOOK})
    try:
        for n in names:
            if not os.path.exists(os.path.join(DECKS, n + '.html')): print(f'{n}: nicht gefunden'); total += 1; continue
            t0 = time.time(); report, moves = run(b, n, True); uniq = list(dict.fromkeys(report))
            cnt = lambda w: sum(r.startswith(w) for r in uniq); total += cnt('FEHLER')
            text = f'{n}: {moves} Schritte geprüft, {cnt("FEHLER")} Fehler, {cnt("WARNUNG")} Warnungen ({time.time() - t0:.0f} s)\n' + ''.join(f'  {r}\n' for r in uniq)
            os.makedirs(os.path.join(OUT, n), exist_ok=True); open(os.path.join(OUT, n, 'spruenge.txt'), 'w', encoding='utf-8').write(text); print(text, end='')
    finally:
        b.close()
    sys.exit(1 if total else 0)


if __name__ == '__main__':
    main()
