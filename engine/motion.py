"""Bewegungsprüfung: schaut sich jeden Übergang und jeden Klick Bild für Bild an (etwa 60 Messungen pro Sekunde).

Aufruf (im Projektordner):
  python engine/motion.py libyen           nur diese Präsentation (mehrere Namen möglich)
  python engine/motion.py                  alle in decks/
  python engine/motion.py libyen --back    zusätzlich alle Übergänge rückwärts

Findet, was auf Standbildern nicht zu sehen ist:
  - Überlappung: Neues erscheint, während Altes an derselben Stelle noch zu sehen ist (alte Folie, ausgeblendeter Klick-Schritt)
  - Leitobjekt fährt über Text, der gerade noch sichtbar ist (oder neuer Text erscheint auf dem fahrenden Objekt)
  - Sprung: ein schon sichtbares Element springt in einem einzigen Bild an eine andere Stelle oder Größe
  - Aufblitzen: Inhalt ist sofort voll da, ohne Einblenden
Ergebnis in checks/NAME/bewegung.txt. FEHLER muss behoben werden, WARNUNG ansehen."""
import os, sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check import Browser, DECKS, OUT, url_of

# Läuft in der Seite: misst in jedem Bild Deckkraft und Lage aller Texte und Grafiken der Publikumsansicht.
SAMPLER = r"""(()=>{const st=document.querySelector('#aud .stage');if(!st)return 'no stage';
const R0=st.getBoundingClientRect(),sc=R0.width/1920,SVG='http://www.w3.org/2000/svg';
const opac=e=>{let o=1;for(let x=e;x&&x!==st;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden')return 0;o*=+c.opacity;/* Von der Kante gesehene Fläche: so gut wie unsichtbar */if(c.transform.startsWith('matrix3d')&&x.offsetWidth&&x.offsetHeight){const r=x.getBoundingClientRect(),k=innerWidth/1920;o*=Math.min(1,r.width/x.offsetWidth/k,r.height/x.offsetHeight/k)}}return o};
const ownerOf=n=>{for(let x=n.parentElement;x&&x!==st;x=x.parentElement){if(x.namespaceURI===SVG){if(x.tagName==='text')return x;continue}
  const p=getComputedStyle(x).position;if((p==='absolute'||p==='fixed')&&!x.classList.contains('w'))return x}return n.parentElement};
let ids=new WeakMap(),next=1,names={};const idOf=(e,t)=>{let i=ids.get(e);if(!i){i=next++;ids.set(e,i);names[i]=t}return i};
const rg=document.createRange();
const items=()=>{const m=new Map(),tw=document.createTreeWalker(st,NodeFilter.SHOW_TEXT);
  for(let n;(n=tw.nextNode());){const p=n.parentElement;if(!n.textContent.trim()||!p||p.closest('script,style,video,.q-p,[data-fx-copy]'))continue;const o=ownerOf(n);
    if(!m.has(o))m.set(o,{k:'t',ns:[]});m.get(o).ns&&m.get(o).ns.push(n)}
  st.querySelectorAll('section [data-fx],section img,section svg,section .j-card,section .j-rule').forEach(e=>{if(!m.has(e))m.set(e,{k:'g'})});return m};
/* Von einer Fläche abgeschnittener Text (clip-path: polygon, z. B. Design "trennlinie"): Nur was innerhalb des Vielecks liegt, ist zu sehen */
const POL={},clipOf=e=>{for(let x=e;x&&x!==st;x=x.parentElement){const c=x.style&&x.style.clipPath;if(c&&c.startsWith('polygon(')){if(POL.s!==c){POL.s=c;POL.p=(c.match(/-?[\d.]+px\s+-?[\d.]+px/g)||[]).map(q=>q.split(/\s+/).map(parseFloat))}return POL.p.length>2?POL.p:null}}return null};
const drin=(P,x,y)=>{let o=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])o=!o}return o};
const cvs=[...st.querySelectorAll('canvas')];
const frames=[],t0=performance.now(),stopAt=t0+(window.__motDur||2600);
const tick=()=>{const now=performance.now(),f={t:Math.round(now-t0),it:[]};
  items().forEach((v,e)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,op=0;
    if(v.k==='t'){v.ns.forEach(n=>{op=Math.max(op,opac(n.parentElement));rg.selectNodeContents(n);for(const r of rg.getClientRects()){if(r.width<.5||r.height<.5)continue;x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);x1=Math.max(x1,r.right);y1=Math.max(y1,r.bottom)}})}
    else{op=opac(e);const r=e.getBoundingClientRect();if(r.width>.5&&r.height>.5){x0=r.left;y0=r.top;x1=r.right;y1=r.bottom}}
    if(x1<x0)return;const sec=e.closest('section'),P=v.k==='t'?clipOf(e):null;
    if(P&&op){let n=0;for(let j=0;j<8;j++)for(let i=0;i<16;i++)n+=drin(P,(x0+(x1-x0)*(i+.5)/16-R0.left)/sc,(y0+(y1-y0)*(j+.5)/8-R0.top)/sc);op*=n/128}
    f.it.push([idOf(e,(v.k==='t'?v.ns.map(n=>n.textContent).join(' '):'['+(e.dataset.fx||e.className&&e.className.baseVal!==undefined?e.dataset.fx||'svg':e.className||e.tagName)+']').replace(/\s+/g,' ').trim().slice(0,40)),
      +op.toFixed(3),Math.round((x0-R0.left)/sc),Math.round((y0-R0.top)/sc),Math.round((x1-x0)/sc),Math.round((y1-y0)/sc),v.k,sec===st._sec?1:0,v.k==='t'?v.ns.map(n=>n.textContent).join(''):'',P])});
  /* Leitobjekt: wie viel der Textflächen von nicht transparenten Pixeln der Zeichenflächen bedeckt ist (nur jedes dritte Bild, ist teuer) */
  if(frames.length%3===0){f.cov={};const ds=cvs.map(c=>{try{return{c,g:c.getContext('2d'),f:c.width/1920}}catch(_){return null}}).filter(Boolean);
    f.it.forEach(r=>{if(r[6]!=='t'||r[1]<.12)return;let n=0,m=0;for(const d of ds){const X0=Math.max(0,r[2]*d.f|0),Y0=Math.max(0,r[3]*d.f|0),X1=Math.min(d.c.width,(r[2]+r[4])*d.f|0),Y1=Math.min(d.c.height,(r[3]+r[5])*d.f|0);
      if(X1<=X0||Y1<=Y0)continue;const D=d.g.getImageData(X0,Y0,X1-X0,Y1-Y0).data,W=X1-X0;for(let y=0;y<Y1-Y0;y+=4)for(let x=0;x<W;x+=4){if(r[9]&&!drin(r[9],(X0+x)/d.f,(Y0+y)/d.f))continue;m++;if(D[(y*W+x)*4+3]>60)n++}}
      f.cov[r[0]]=m?+(n/m*ds.length).toFixed(3):0})}
  frames.push(f);/* auf langsamen Rechnern dauert die Bewegung länger: weiter messen, bis alles steht */if(now<stopAt||now<t0+20000&&window.__praesi.busy())requestAnimationFrame(tick);else window.__motDone=true};
window.__motDone=false;window.__motData={frames,names};requestAnimationFrame(tick);return 'ok'})()"""

# Wertet die Messungen aus (läuft in der Seite, Ergebnis als Liste von Meldungen)
ANALYZE = r"""(()=>{const {frames,names}=window.__motData,out=[],warn=[],F=frames.length;if(F<10)return{err:['zu wenige Messungen: '+F]};
const tr={};frames.forEach((f,fi)=>f.it.forEach(r=>{(tr[r[0]]=tr[r[0]]||[]).push({fi,t:f.t,op:r[1],x:r[2],y:r[3],w:r[4],h:r[5],k:r[6],cur:r[7],tx:r[8],cl:!!r[9],cov:f.cov?f.cov[r[0]]:undefined})}));
const at=(id,fi)=>{const a=tr[id];if(!a)return null;for(const s of a)if(s.fi===fi)return s;return null};
const opAt=(id,fi)=>{const s=at(id,fi);return s?s.op:0};
const ids=Object.keys(tr),first=0,last=F-1,nm=id=>'"'+names[id]+'"';
/* Rolle: geht (am Anfang sichtbar, am Ende weg) oder kommt (am Anfang unsichtbar oder nicht da, am Ende sichtbar) */
const goes=ids.filter(id=>opAt(id,first)>.5&&opAt(id,last)<.08),comes=ids.filter(id=>opAt(id,first)<.08&&opAt(id,last)>.5);
const inside=(a,b)=>a.x>=b.x-2&&a.y>=b.y-2&&a.x+a.w<=b.x+b.w+2&&a.y+a.h<=b.y+b.h+2;
/* 1. Überlappung Alt/Neu */
const seen=new Set();
for(let fi=0;fi<F;fi++)for(const g of goes){const a=at(g,fi);if(!a||a.op<.15)continue;for(const c of comes){const b=at(c,fi);if(!b||b.op<.15)continue;
  const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(ox<6||oy<6)continue;
  const key=g+'/'+c;if(seen.has(key))continue;seen.add(key);(Math.min(a.op,b.op)>.3?out:warn).push(`Überlappung bei ${frames[fi].t} ms: alt ${nm(g)} (${Math.round(a.op*100)} %) und neu ${nm(c)} (${Math.round(b.op*100)} %)`)}}
/* 2. Leitobjekt über Text: Bedeckung steigt gegenüber dem Anfang (gehender Text) oder liegt über dem Ende (kommender Text) */
for(const id of ids){const a=tr[id].filter(s=>s.cov!==undefined&&s.k==='t');if(a.length<2)continue;const isGo=goes.includes(id),isCome=comes.includes(id);if(!isGo&&!isCome)continue;
  const base=isGo?a[0].cov:a[a.length-1].cov;/* Text, den eine Kante gerade abschneidet: Dass sie dort liegt, ist gewollt */const bad=a.find(s=>s.op>.3&&s.cov>base+.15&&!(s.cl&&s.op<.97));
  if(bad)(bad.op>.5?out:warn).push(`Grafik/Leitobjekt fährt über ${isGo?'alten':'neuen'} Text ${nm(id)} bei ${bad.t} ms (${Math.round(bad.cov*100)} % bedeckt, Text zu ${Math.round(bad.op*100)} % sichtbar)`)}
/* 3. Sprung: sichtbares Element ändert Lage/Größe in einem Bild stark, davor und danach steht es fast still */
for(const id of ids){const a=tr[id];for(let i=2;i<a.length-2;i++){const p=a[i-1],s=a[i],q=a[i+1],pp=a[i-2];if(s.fi!==p.fi+1||q.fi!==s.fi+1||p.fi!==pp.fi+1)continue;if(p.op<.9||s.op<.9||p.tx!==s.tx||pp.tx!==p.tx||q.tx!==s.tx)continue;
  const d=(u,v)=>Math.max(Math.abs(u.x-v.x),Math.abs(u.y-v.y),Math.abs(u.w-v.w),Math.abs(u.h-v.h));const j=d(p,s),before=d(pp,p),after=d(s,q);
  if(j>=6&&before<=Math.max(1.5,j*.2)&&after<=Math.max(1.5,j*.2)){warn.push(`Sprung bei ${s.t} ms: ${nm(id)} um ${j} px (Lage/Größe)`);break}}}
/* 4. Aufblitzen: kommendes Element ist schon im ersten Bild, in dem es da ist, voll sichtbar */
for(const c of comes){const a=tr[c].filter(s=>s.op>0.01);if(a.length&&!a[0].cl&&a[0].op>.9&&a[0].fi<=F-3&&tr[c][0].fi>0||(a.length&&tr[c][0].fi===0&&opAt(c,0)>.9&&opAt(c,last)>.9&&false))out.push(`Erscheint ohne Einblenden: ${nm(c)} (bei ${a[0].t} ms sofort ${Math.round(a[0].op*100)} %)`)}
return{out,warn,frames:F,ms:frames[F-1].t}})()"""

def run(b, name, back=False):
    url = url_of(os.path.join(DECKS, name + '.html'))
    b.errors.clear(); b.size(1920, 1080); b.go(url + '?check#publikum'); b.wait(1.2)
    info = b.js("JSON.stringify(window.__praesi.core.slides.map(s=>s.steps||0))")
    if not info: return [f'FEHLER Präsentation lädt nicht'], 0
    steps = json.loads(info); states = [(i, k) for i, n in enumerate(steps) for k in range(n + 1)]
    report = []; b.settle(2.5)
    moves = [('ArrowRight', 39, states[j], states[j + 1]) for j in range(len(states) - 1)]
    if back: moves += [('ArrowLeft', 37, states[j + 1], states[j]) for j in reversed(range(len(states) - 1))]
    for key, code, a, c in moves:
        where = f'Folie {a[0]+1}' + (f' Klick {a[1]}' if steps[a[0]] else '') + ' → ' + f'Folie {c[0]+1}' + (f' Klick {c[1]}' if steps[c[0]] else '')
        if key == 'ArrowLeft' and moves[0][0] == 'ArrowRight' and (key, code, a, c) == moves[len(states) - 1]: b.settle(1.0)
        b.js(SAMPLER); b.key(key, code)
        t0 = time.time()
        while not b.js('window.__motDone') and time.time() - t0 < 25: time.sleep(0.1)
        r = b.js(ANALYZE) or {'err': ['Auswertung fehlgeschlagen']}
        report += [f'FEHLER {where}: {m}' for m in r.get('out', []) + r.get('err', [])]
        report += [f'WARNUNG {where}: {m}' for m in r.get('warn', [])]
        b.settle(0.6, 4)
    report += [f'FEHLER JavaScript: {e}' for e in dict.fromkeys(b.errors)]
    return report, len(moves)

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; back = '--back' in sys.argv
    names = args or sorted(os.path.splitext(f)[0] for f in os.listdir(DECKS) if f.endswith('.html') and f != 'index.html')
    b = Browser(); total = 0
    try:
        for n in names:
            if not os.path.exists(os.path.join(DECKS, n + '.html')): print(f'{n}: nicht gefunden'); total += 1; continue
            t0 = time.time(); report, moves = run(b, n, back); uniq = list(dict.fromkeys(report))
            cnt = lambda w: sum(r.startswith(w) for r in uniq); total += cnt('FEHLER')
            text = f'{n}: {moves} Übergänge geprüft, {cnt("FEHLER")} Fehler, {cnt("WARNUNG")} Warnungen ({time.time() - t0:.0f} s)\n' + ''.join(f'  {r}\n' for r in uniq)
            os.makedirs(os.path.join(OUT, n), exist_ok=True); open(os.path.join(OUT, n, 'bewegung.txt'), 'w', encoding='utf-8').write(text); print(text, end='')
    finally:
        b.close()
    sys.exit(1 if total else 0)

if __name__ == '__main__':
    main()
