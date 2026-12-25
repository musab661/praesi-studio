/* ===== Designs: Aufbau, Bewegung, Folienübergang und durchgehendes Element einer Präsentation =====
   Ein Style (engine/styles) ändert nur Farbe, Schrift und Hintergrund. Ein Design (engine/designs/NAME.js + NAME.css) bestimmt, WIE eine Präsentation gebaut ist:
   wo Text steht, was sich bewegt, wie eine Folie zur nächsten wird. Im Deck: "design": "trennlinie" (dazu optional "style": dann kommen die Farben von dort).
   Der Inhalt bleibt derselbe: Alle Designs lesen dieselben Folienfelder (docs/JSON.md), deshalb lässt sich ein Deck umstellen, ohne den Text anzufassen.

   Ein Design meldet sich mit DESIGN.add('name', {...}):
     setup(spec)            → X, frei wählbare Daten für das ganze Deck
     slide(s,i,X,spec)      → {html, steps, st: [ein Zustand der eigenen Ebene pro Klick]}
     end(X,spec)            → {st} für die Quellen-Folie
     layer(X)               → {init,show,update,paint,stat,screen}: die eigene Ebene (Zeichenfläche hinter dem Text), wie die Ebenen in coreP.js
     way(X)                 → {in,out,leave,back,still,base}: wie Text kommt und geht (siehe coreP.js)
     zahl                   → Effekt für Zahlen mit mehreren Ständen: 'roll' (Standard, Zählwerk) oder 'blend' (ruhig)
     mount(sec,X)           → nach dem Einhängen einer Folie, wenn die Schriftgrößen stehen
   Bewegung wie überall nur über flow/glide (common.js). */
const DESIGN=(()=>{
const REG={},{esc,md,plain,tx}=PJ._;let CUR=null,X=null;
const list=v=>v==null?[]:[].concat(v);
/* ---------- Textkasten ----------
   box({x,y,w,h, al:'l|c|r', va:'t|m|b', max, min, v|html, cls, tag, g, step, until, past, dl, attrs}): fester Platz, die Schrift wird so groß wie möglich (höchstens max).
   Gemessen wird in der echten Schrift, nicht geschätzt. g = Gruppe: Alle Kästen mit derselben Gruppe bekommen dieselbe Schriftgröße (die kleinste). */
let DL=0;const reset=()=>{DL=0};
function box(o){let inner=o.html,at='';if(inner==null){const t=tx(o.v);if(!t)return'';inner=`<${o.tag||'p'} class="${o.cls||'t'}"${t.attrs}>${md(t.text)}</${o.tag||'p'}>`}
  const dl=o.dl??(DL+=70)-70;if(o.step!=null)at+=` data-step="${o.step}"`;if(o.until!=null)at+=` data-until="${o.until}"`;
  return`<div class="d-b${o.k?' '+o.k:''}" data-in="${dl}"${at}${o.attrs||''} data-fit="${o.max||60},${o.min||20}"${o.g?` data-g="${o.g}"`:''} data-va="${o.va||'t'}" style="left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;text-align:${{l:'left',c:'center',r:'right'}[o.al||'l']}"><div class="d-i"${o.past!=null?` data-past="${o.past}"`:''}>${inner}</div></div>`}
/* Zusätzliche Klicks eines Textfelds (Effekte mit mehreren Werten) */
const stepsIn=(...v)=>Math.max(0,...v.flatMap(q=>list(q)).map(q=>{const t=tx(q);return t?t.steps:0}));
/* Größte Schrift, mit der jeder Kasten seinen Inhalt fasst */
function fit(sec){const B=[...sec.querySelectorAll('.d-b[data-fit]')].filter(e=>e.offsetWidth),G={};
  B.forEach(e=>{const n=e.firstElementChild,/* ganze Zahlen: Mit Kommastellen endet die Suche unten nie (hi 27,9, lo 26 → m bleibt 26) */[mx,mn]=e.dataset.fit.split(',').map(v=>Math.floor(+v)),W=e.clientWidth,H=e.clientHeight,ok=f=>{n.style.fontSize=f+'px';return n.scrollWidth<=W+1&&n.offsetHeight<=H+1};
    let lo=mn,hi=mx;if(ok(mx))lo=mx;else while(hi-lo>1){const m=(lo+hi)/2|0;if(ok(m))lo=m;else hi=m}
    e._fs=lo;const g=e.dataset.g;if(g)G[g]=Math.min(G[g]??1e9,lo)});
  B.forEach(e=>{const n=e.firstElementChild,g=e.dataset.g;n.style.fontSize=(g?G[g]:e._fs)+'px';const H=e.clientHeight,h=n.offsetHeight,y=e.dataset.va==='m'?(H-h)/2:e.dataset.va==='b'?H-h:0;n.style.top=Math.round(y)+'px';
    /* Was wirklich zu sehen ist (für Bewegungen und Prüfungen): Lage des Inhalts auf der Bühne */
    e._r={x:e.offsetLeft,y:e.offsetTop+y,w:e.clientWidth,h}});
  if(CUR&&CUR.mount)CUR.mount(sec,X)}
/* ---------- Farben aus dem CSS für die Zeichenfläche ---------- */
const col=(name,alt)=>{const e=document.createElement('i');e.style.cssText=`position:absolute;color:var(${name},${alt||'#000'})`;document.body.appendChild(e);const c=cssCol(getComputedStyle(e).color);e.remove();return c?c.slice(0,3):[0,0,0]};
/* ---------- Inhalt lesen ---------- */
const num=v=>{const t=plain(typeof v==='object'&&v?(v.text??(v.v||[])[0]):v),m=String(t??'').replace(/\s/g,'').match(/[-−]?\d[\d.,]*/);if(!m)return null;let q=m[0].replace('−','-');q=/,\d+$/.test(q)&&!/,\d{3}$/.test(q)?q.replace(/\./g,'').replace(',','.'):q.replace(/[.,](?=\d{3}(\D|$))/g,'').replace(',','.');return+q};
/* Anteil in Prozent (0 bis 100) je Klick, sonst null */
const shares=s=>{if(s.kind==='ring'||s.kind==='waffle'||s.kind==='meter')return list(s.value).map(Number).map(v=>v/(s.max||100)*100);const v=s.value,L=typeof v==='object'&&v&&v.v?v.v:list(v&&v.text!=null?v.text:v);
  if(!L.length||!L.every(q=>/%|Prozent|percent/i.test(String(q))))return null;const n=L.map(num);return n.every(q=>q!=null&&q>=0&&q<=100)?n:null};
/* Zahl als Text mit Zählwerk, wenn es mehrere Werte gibt */
const value=s=>{const v=s.value,suf=s.suf!=null?s.suf:s.kind?' %':'';if(Array.isArray(v)||typeof v==='number'){const f=q=>typeof q==='number'?FORM.num(q,{dec:s.dec??((String(q).split('.')[1]||'').length)})+suf:String(q),L=list(v).map(f);return L.length>1?{text:L[0],fx:CUR&&CUR.zahl||'roll',v:L}:L[0]}return v};
/* ---------- Fotos für die Zeichenfläche ----------
   photo(src) → {ok, im, ar}: lädt einmal, danach zeichnet sich alles neu. crop(q,b,h,fy) → Ausschnitt, der b × h füllt (fy = welcher Teil der Höhe bei hohen Bildern) */
const PH=new Map(),photo=(src,cb)=>{let q=PH.get(src);if(!q){q={ok:false,im:new Image(),ar:1.5,cb:[]};PH.set(src,q);q.im.onload=()=>{q.ok=true;q.ar=q.im.naturalWidth/q.im.naturalHeight;q.cb.forEach(f=>f(q));dispatchEvent(new Event('praesi-asset'))};q.im.src=src}if(cb&&!q.ok)q.cb.push(cb);return q};
const crop=(q,b,h,fy)=>{const w=q.im.naturalWidth,H=q.im.naturalHeight,s=Math.max(b/w,h/H),sw=b/s,sh=h/s;return[(w-sw)/2,(H-sh)*(fy??.42),sw,sh]};
/* Seitenverhältnis eines eingebetteten Bildes sofort aus dem Dateikopf (JPEG, PNG, WebP), ohne auf das Laden zu warten: Der Folienaufbau hängt davon ab. Unbekannt = null */
const ARS=new Map(),aspect=src=>{if(ARS.has(src))return ARS.get(src);let r=null;try{const m=/^data:image\/(\w+);base64,/.exec(src||'');if(m){const s=atob(src.slice(m[0].length,m[0].length+4*Math.ceil(Math.min(src.length-m[0].length,400000)/4)-4)),b=i=>s.charCodeAt(i),w=i=>b(i)<<8|b(i+1);
    if(s.slice(1,4)==='PNG')r=(w(16)*65536+w(18))/(w(20)*65536+w(22));
    else if(b(0)===255&&b(1)===216){for(let i=2;i<s.length-9;){if(b(i)!==255){i++;continue}const c=b(i+1);if(c>=192&&c<=207&&![196,200,204].includes(c)){r=w(i+7)/w(i+5);break}i+=2+w(i+2)}}
    else if(s.slice(8,12)==='WEBP'){const l=i=>b(i)|b(i+1)<<8,k=s.slice(12,16);r=k==='VP8 '?(l(26)&16383)/(l(28)&16383):k==='VP8X'?((l(24)|b(26)<<16)+1)/((l(27)|b(29)<<16)+1):k==='VP8L'?((l(21)&16383)+1)/(((l(22)>>6|b(24)<<10)&16383)+1):null}}}catch(e){}
  ARS.set(src,r);return r};
/* Farbe zum Lesen auf einem Grund: die von beiden mit mehr Abstand */
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])},contrast=(a,b)=>{const x=lum(a)+.05,y=lum(b)+.05;return x>y?x/y:y/x},onto=(bg,...C)=>C.sort((a,b)=>contrast(b,bg)-contrast(a,bg))[0];
/* ---------- Federn für viele Werte ----------
   S=feder(n,w): S.x laufen ihren Zielen nach, immer mit dem Schwung, den sie gerade haben. So darf man jederzeit neue Ziele setzen (schnelles Klicken), ohne dass etwas springt.
   S.to(i,wert,wartezeit s) neues Ziel, S.set(i,wert) sofort, S.step(dt) ein Bild weiter (dt 0 = alles sofort am Ziel). w = Tempo (6 ruhig, 12 flott).
   Das Ziel selbst wandert weich zum neuen Wert, deshalb geht jede Bewegung sanft los. */
const feder=(n,w=8)=>{const x=new Float64Array(n),v=new Float64Array(n),z=new Float64Array(n),m=new Float64Array(n),q=new Float64Array(n);
  return{x,v,z,n,w,set(i,a){x[i]=z[i]=m[i]=a;v[i]=q[i]=0},to(i,a,dl){if(z[i]!==a){z[i]=a;q[i]=dl||0}},
    step(dt){if(!dt||reduced){for(let i=0;i<n;i++){x[i]=m[i]=z[i];v[i]=q[i]=0}return}const e=Math.exp(-w*dt),g=1-Math.exp(-w*2.2*dt);for(let i=0;i<n;i++){let G=g;if(q[i]>0){q[i]-=dt;/* Wartezeit endet mitten im Bild: Das Ziel bekommt nur den Rest der Zeit, sonst starten Nachbarn in Stufen */if(q[i]<0)G=1-Math.exp(w*2.2*q[i]);if(q[i]>0){const d=x[i]-m[i],c=v[i]+w*d;x[i]=m[i]+(d+c*dt)*e;v[i]=(v[i]-w*c*dt)*e;continue}}
      m[i]+=(z[i]-m[i])*G;const d=x[i]-m[i],c=v[i]+w*d;x[i]=m[i]+(d+c*dt)*e;v[i]=(v[i]-w*c*dt)*e}}}};
/* ---------- Balken eines Diagramms in einer Feder ----------
   balken(o, n, dl): n Balken ab Platz o, je vier Werte (x, y, Länge, hervorgehoben 0–1); braucht .z Plätze. ziel() übernimmt q.B und q.hl aus DESIGN.stOf. Geht die Folie, schrumpfen sie und behalten dabei ihre Farbe. jeder(f, (x,y,l,h,j)=>…) zum Zeichnen */
const balken=(o,n,dl=.3)=>({z:n*4,ziel(f,q,now,neu){for(let j=0;j<n;j++){const b=q.B&&q.B[j],p=o+j*4,frei=now||f.x[p+2]<2;if(b)[b.x,b.y,0,+(j===q.hl)].forEach((v,m)=>{if(m!==2)frei?f.set(p+m,v):f.to(p+m,v)});const l=b?b.l:0;now?f.set(p+2,l):f.to(p+2,l,b&&neu?dl+j*.05:0)}},
  jeder(f,cb,min=1){for(let j=0;j<n;j++){const p=o+j*4,l=f.x[p+2];if(l>=min)cb(f.x[p],f.x[p+1],l,K.clamp(f.x[p+3]),j)}}});
/* ---------- Text kommt und geht: fertige Wege für ruhige Designs ----------
   weg({in:{x,y,o,d,ease}, out:{…}, leave:{…}, base}): Versatz und Dauer (ms) beim Erscheinen, beim Verschwinden eines Klick-Elements und wenn die ganze Folie geht. Rückwärts läuft der Versatz andersherum. ease = Name aus EZ (common.js) */
const weg=o=>{const I={x:0,y:26,o:0,d:620,ease:'in',...o.in},O={x:0,y:0,o:0,d:360,ease:'out',...o.out},L={x:0,y:0,o:0,d:420,ease:'out',...o.leave};
  return{base:o.base??420,in(e,dl,dir){const f=dir<0?-1:1;glide(e,'in',{},{from:{o:I.o,x:I.x*f,y:I.y*f},duration:I.d,delay:dl,easing:EZ[I.ease]})},
    out(e){fade(e,false,0,O.d);if(O.x||O.y)glide(e,'in',{x:O.x,y:O.y},{duration:O.d,easing:EZ[O.ease]})},
    leave(st,el,dir){const f=dir<0?-1:1;glide(el,'sec',{o:L.o,x:L.x*f,y:L.y*f},{duration:L.d,easing:EZ[L.ease],done(){if(el._out)el.remove()}})},
    back(st,old,el){glide(el,'sec',{},{duration:L.d*1.3,easing:EZ.in})}}};
/* ---------- Folien als Kette von Plätzen (museum: Wände, zoom: Ebenen) ----------
   Eine Kamera steht auf einer Kommazahl q: 3 = Platz 3, 3,4 = unterwegs zu Platz 4. Nachbarfolien liegen immer nebeneinander, auch beim Sprung von Folie 2 zu Folie 9.
   k.geh(i,q) → Platz, zu dem die Kamera soll. Ein Platz, der gerade zu sehen ist, wird nie mit einer anderen Folie belegt. k.auf = Platz → Folie, k.s = Ziel, k.i = Folie dort */
const kette=()=>({auf:new Map(),s:0,i:-1,start(i){this.auf.clear();this.auf.set(0,i);this.s=0;this.i=i},
  geh(i,q,weit=1.3){if(i===this.i)return this.s;const sicht=n=>Math.abs(n-q)<weit;let t=null;for(const[n,j]of this.auf)if(j===i&&(sicht(n)||Math.abs(n-this.s)===1))t=n;
    if(t==null){const d=i>this.i?1:-1;t=this.s+d;while(sicht(t)&&this.auf.has(t)&&this.auf.get(t)!==i)t+=d;this.auf.set(t,i)}
    const a=Math.min(q,t)-weit,z=Math.max(q,t)+weit;for(const n of[...this.auf.keys()])if((n<=a||n>=z)&&n!==this.s)this.auf.delete(n);this.s=t;this.i=i;return t},
  /* Platz eines Folien-Elements: einmal vergeben, bleibt er. null = die Folie wurde übersprungen, bevor sie zu sehen war */platz(el){if(el._i===this.i&&!el._out)el._pl=this.s;else if(el._pl==null)for(const[n,j]of this.auf)if(j===el._i)el._pl=n;return el._pl??null},
  /* Kommt die Kamera an diesem Platz noch vorbei? */kommt(n,q){return n!=null&&(n-q)*(this.s-q)>0&&Math.abs(n-q)<=Math.abs(this.s-q)}});
/* Zustand der eigenen Ebene auf der Bühne, zu der ein Element gehört */
const lay=e=>{const s=e.closest('.stage');return s&&s._L&&s._L.design};
/* Was sich auf der Folie mit den Klicks ändert, für alle Designs gleich. act(sec,k,now), k = Klick, now = sofort:
     data-bx / data-by="Anteil,Anteil,…"  Balken wächst nach rechts / nach oben (0 bis 1 je Klick), data-bd = Wartezeit beim ersten Mal
     data-ty="px,px,…"                    fährt auf und ab (z. B. der Wert über einer Säule)
     data-foc="1|2"                       Seite eines Vergleichs: tritt zurück, solange die andere dran ist (data-foc-o = Deckkraft)
     data-now="k"                         ist nur bei Klick k hervorgehoben: --an läuft von 0 bis 1
   Ziele liegen auf ganzen Pixeln, sonst rücken Kanten und Zahlen am Ende um einen Bruchteil. */
const act=(sec,k,now)=>{const at=(e,a)=>{const w=e.getAttribute(a).split(',').map(Number);return w[Math.min(k,w.length-1)]},each=(a,ch,f)=>{for(const e of sec.querySelectorAll(`[${a}]`)){const v=f(e);const key='_'+ch;if(e[key]===v&&!now)continue;const fresh=e[key]==null;e[key]=v;go[ch](e,v,fresh&&!now)}},
  go={bx:(e,v,f)=>flow(e,'bx',v,now?0:1000,x=>{e.style.transform=`scaleX(${Math.max(0,x[0]).toFixed(5)})`},{from:f?0:undefined,dl:f?+(e.dataset.bd||420):0,ease:EZ.firm}),
    by:(e,v,f)=>flow(e,'by',v,now?0:1000,x=>{e.style.transform=`scaleY(${Math.max(0,x[0]).toFixed(5)})`},{from:f?0:undefined,dl:f?+(e.dataset.bd||420):0,ease:EZ.firm}),
    ty:(e,v,f)=>flow(e,'ty',v,now?0:1000,x=>{e.style.transform=`translateY(${x[0].toFixed(2)}px)`},{from:f&&e.dataset.ty0?+e.dataset.ty0:undefined,dl:f?+(e.dataset.bd||420):0,ease:EZ.firm}),
    foc:(e,v)=>glide(e,'fokus',{o:v},{duration:now?0:600,easing:EZ.in,flat:true}),
    an:(e,v)=>flow(e,'an',v,now?0:520,x=>e.style.setProperty('--an',K.clamp(x[0]).toFixed(4)),{ease:EZ.in})};
  each('data-bx','bx',e=>{const W=e.offsetWidth||1;return Math.round(at(e,'data-bx')*W)/W});each('data-by','by',e=>{const H=e.offsetHeight||1;return Math.round(at(e,'data-by')*H)/H});each('data-ty','ty',e=>Math.round(at(e,'data-ty')));
  each('data-foc','foc',e=>k&&k!==+e.dataset.foc?+(e.dataset.focO||.25):1);each('data-now','an',e=>+e.dataset.now===k?1:0)};
/* Lage eines Elements oder Textbereichs in Bühnen-Pixeln */
const rect=(sec,e)=>{const s=(sec.closest('.stage')||sec).getBoundingClientRect(),k=s.width/1920||1,r=e.getBoundingClientRect();return{x:(r.left-s.left)/k,y:(r.top-s.top)/k,w:r.width/k,h:r.height/k}};
/* Zahl schön schreiben (Diagrammwerte): Nachkommastellen wie in den Daten */
const digits=V=>Math.max(0,...V.flat().map(q=>(String(q).split('.')[1]||'').length)),fmtV=(s,V)=>{const d=s.dec??digits(V);return v=>(s.pre||'')+FORM.num(v,{dec:d})+(s.suf||'')};
/* Balken eines Diagramms lesen: V = Werte je Balken und Klick, K = Zahl der Zustände, max, text(i) = Textfeld mit Zählwerk */
const bars=(s,n=8)=>{const B=list(s.bars).slice(0,n),V=B.map(b=>list(b.value).map(Number)),f=fmtV(s,V);return{B,V,n:B.length||1,K:Math.max(1,...V.map(v=>v.length)),max:s.max||Math.max(1e-9,...V.flat()),at:(i,k)=>V[i][Math.min(k,V[i].length-1)],text(i){const L=V[i].map(f);return L.length>1?{text:L[0],fx:CUR&&CUR.zahl||'roll',v:L}:L[0]}}};
/* Zitat mit den Anführungszeichen der Sprache */
const quoted=(s,lang)=>{const Q=PJ._.QM[String(lang||'de').slice(0,2)]||PJ._.QM.de,t=tx(s.quote||s.text);return/^["„“«]/.test(t.text)?t:{...t,text:t.text,q:Q}},quoteHTML=(s,lang)=>{const t=quoted(s,lang);return{attrs:t.attrs,steps:t.steps,html:(t.q?t.q[0]:'')+md(t.text)+(t.q?t.q[1]:'')}};
/* ein Textfeld als HTML */
const el=(tag,v,cls='',at='')=>{const t=tx(v);return t?`<${tag}${cls?` class="${cls}"`:''}${t.attrs}${at}>${md(t.text)}</${tag}>`:''};
/* ---------- Bausteine, die mehrere Designs gleich brauchen ----------
   bau(SL,o)            → slide() eines Designs aus seinen Folienvorlagen SL = {title, text, …} → {h: HTML, k: Klicks, d: Zustände der eigenen Ebene}. o.src / o.tag = Platz (box) für Quelle und Schildchen, auch als Funktion (s, r)
   zeilen(P,o)          → Punkte untereinander: o = {x,w,y,h,row,max,min,rev,past,al,k}. rev = eine pro Klick, Gesagtes tritt auf past zurück
   spalte(c,i,o)        → eine Seite eines Vergleichs {head,text,points}: o = {x,w,y (Kopf unten), al, k (Klasse Kopf)}, i = 1 links, 2 rechts (data-foc) */
const bau=(SL,o={})=>{SL.figure=SL.stage=s=>s.text&&!s.title?SL.big(s):SL.text(s);SL.custom=SL.custom||(s=>({h:s.html||'',k:s.steps||0}));
  return(s,i,X)=>{const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n,i),q=typeof o.src==='function'?o.src(s,r):o.src,src=s.src||s.credit,tag=typeof o.tag==='function'?o.tag(s,r):o.tag;
    return{html:r.h+(src&&q?box({k:'d-src',h:36,va:'m',max:25,min:18,dl:300,v:src,...q,...r.src}):'')+(s.tag&&tag?box({k:'d-tag',h:36,max:25,min:18,dl:0,v:s.tag,...tag}):''),steps:r.k||0,st:r.d||[{}]}}};
const zeilen=(P,o)=>{const n=P.length,H=Math.min(o.row||150,o.h/n),y=o.y+(o.va==='m'?(o.h-H*n)/2:0);return P.map((p,i)=>box({v:p,x:o.x,w:o.w,y:Math.round(y+i*H),h:Math.round(H-(o.gap??18)),va:o.zva||'t',al:o.al,max:o.max||64,min:o.min||26,g:'zeile',k:o.k||'zl',step:o.rev?i:null,past:o.rev&&i<n-1?(o.past??.3):null,dl:o.rev?i?o.dl||0:180:140+i*80,attrs:` data-z="${i}"`})).join('')};
const spalte=(c,i,o)=>{c=c||{};const P=list(c.points),h=P.length?Math.min(o.row||104,(o.ph||400)/P.length):0,y=o.y,t=c.text?o.th||150:0;return`<div class="foc" data-foc="${i}"${o.foc!=null?` data-foc-o="${o.foc}"`:''}>`+box({v:c.head,x:o.x,y:y-150,w:o.w,h:130,va:'b',al:o.al,max:o.max||80,min:32,g:'vk',k:o.k||'vk'})+(c.text?box({v:c.text,x:o.x,y:y+16,w:o.w,h:P.length?t-20:o.ph||400,al:o.al,max:P.length?48:o.tmax||56,min:26,g:'vt',k:'nb'}):'')+P.map((p,j)=>box({v:p,x:o.x,y:Math.round(y+16+t+j*h),w:o.w,h:Math.round(h-14),al:o.al,max:o.pmax||52,min:26,g:'vp',k:'vp'})).join('')+'</div>'};
/* Mengen eines Vergleichs in derselben Einheit: aus "value" oder aus der Zahl am Anfang von "text". {a, b, e: Einheit} oder null */
const mengen=(s,lang)=>{const en=String(lang||'de').startsWith('en'),R=[s.left,s.right].map(c=>{c=c||{};if(list(c.points).length)return null;const m=/^(?:ca\.|rund|etwa|über|fast|knapp|about)?\s*(\d[\d.,]*)\s*(.*)$/i.exec((plain(c.text)||'').trim()),z=m&&Number(en?m[1].replace(/,/g,''):m[1].replace(/\./g,'').replace(',','.'));return c.value!=null&&isFinite(c.value)?{v:+c.value,e:m?m[2]:''}:m&&z>0&&m[2]?{v:z,e:m[2]}:null});return R[0]&&R[1]&&R[0].v>0&&R[1].v>0&&R[0].e===R[1].e?{a:R[0].v,b:R[1].v,e:R[0].e}:null};
/* Lage des Textes in einem Kasten (nicht die ganze Kastenbreite), in Bühnen-Pixeln */
const textRect=(sec,b)=>{const r=document.createRange(),W=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),Q=[];while(W.nextNode()){r.selectNodeContents(W.currentNode);for(const a of r.getClientRects())if(a.width>1)Q.push(a)}if(!Q.length)return null;const s=(sec.closest('.stage')||sec).getBoundingClientRect(),z=s.width/1920||1,x=Math.min(...Q.map(a=>a.left)),y=Math.min(...Q.map(a=>a.top));return{x:(x-s.left)/z,y:(y-s.top)/z,w:(Math.max(...Q.map(a=>a.right))-x)/z,h:(Math.max(...Q.map(a=>a.bottom))-y)/z}};
/* ---------- Ruhige Folienvorlagen für alle Designs, deren Element neben dem Text steht (netz, netz3d, schichten, leiterbahn, techhell, cockpit) ----------
   grund(o) → SL für bau(). Das Design gibt nur die Plätze an, alle Texte folgen denselben Regeln: ein großes Element, höchstens drei Schriftgrößen, Gesagtes bleibt lesbar (past).
   o = {x,w (Textspalte), title:{…box, sub:{…}}, head, rows:{x,w,y,h,row,max}, num, lab, big, quote, author, ask, answer, vs:{y,ph,c:[{x,w},{x,w}],al}, cards:'zeilen'|'spalten', chart:{x,w,y,h,dir:'h'|'v'}, img:{x,y,w,h}, imgt:{x,w}, past, foto (Klasse)}
   Der Zustand für die Ebene sagt nur, WAS gerade zu sehen ist: {a:'title'|'text'|'zahl'|'anteil'|'big'|'zitat'|'frage'|'vs'|'karten'|'chart'|'bild'|'frei', k: Klick, m: Anzahl, Y: Zeilenmitten, p: Anteil 0–1, B: Balken [{x,y,l}], hl, n: wievielte Folie dieser Art} */
const grund=o=>{const PA=o.past??.66,R=o.rows,H0=(s,q)=>box({v:s.title,...o.head,min:32,tag:'h2',k:'hd',...q}),B0={al:o.al};
  /* Zeilen in der Textspalte: Höhe, Mitten */
  const reihe=(m,t)=>{const h=R.h-t,H=Math.min(R.row||116,h/m),y=R.y+t+(R.va==='m'?(h-H*m)/2:0);return{H,y,Y:Array.from({length:m},(_,i)=>Math.round(y+i*H+H/2))}};
  const SL={
  title:(s,n)=>{const q={...o.title},u=q.sub;delete q.sub;return{h:box({v:s.title,...B0,min:50,k:'gr',...q,max:n?Math.round(q.max*.88):q.max,tag:n?'h2':'h1'})+box({v:s.sub,...B0,max:42,min:26,k:'nb',dl:180,...u}),k:stepsIn(s.title,s.sub),d:[{a:'title',n}]}},
  text(s,n){const P=list(s.points).slice(0,8),rev=s.build!=='none',m=P.length;if(!m)return{h:H0(s)+box({v:s.text,x:R.x,w:R.w,y:s.title?R.y:200,h:s.title?R.h:680,va:s.title?'t':'m',max:54,min:30,k:'tx',dl:120}),k:stepsIn(s.title,s.text),d:[{a:'text',n,k:0,m:0,Y:[]}]};
    const t=s.text?130:0,q=reihe(m,t);return{h:H0(s)+(t?box({v:s.text,x:R.x,w:R.w,y:R.y-10,h:t-10,max:38,min:26,k:'nb',dl:90}):'')+P.map((p,i)=>box({v:p,x:R.x,w:R.w,y:Math.round(q.y+i*q.H+6),h:Math.round(q.H-12),va:'m',max:R.max||48,min:28,g:'zeile',k:'zl',step:rev?i:null,past:rev&&i<m-1?PA:null,dl:rev?i?60:200:160+i*70})).join(''),
      k:Math.max(rev?m-1:0,stepsIn(s.title,s.text,P)),d:Array.from({length:rev?m:1},(_,k)=>({a:'text',n,k:rev?k:m-1,m,Y:q.Y,alle:!rev}))}},
  number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L;return{h:(T?H0(s,o.numhead):'')+box({v,...B0,min:80,k:'za',dl:120,va:'b',...o.num})+box({v:L,...B0,max:42,min:28,k:'nb',dl:220,...o.lab}),k:Math.max(q?q.length-1:0,stepsIn(v,L)),d:q?q.map(p=>({a:'anteil',n,p:p/100})):[{a:'zahl',n}]}},
  big:(s,n)=>({h:box({v:s.text||s.title,...B0,va:'m',max:118,min:48,k:'gr',...o.big}),k:stepsIn(s.text||s.title),d:[{a:'big',n}]}),
  quote(s,n){const t=quoteHTML(s,X.spec.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,...B0,va:'b',max:84,min:36,k:'zi',...o.quote})+box({v:s.author,...B0,max:40,min:26,k:'nb',dl:200,...o.author}),k:t.steps,d:[{a:'zitat',n}]}},
  question:(s,n)=>({h:box({v:s.question||s.title,...B0,max:96,min:42,tag:'h2',k:'gr',va:'b',...o.ask})+(s.answer?box({v:s.answer,...B0,max:54,min:30,step:1,k:'an',dl:120,...o.answer}):''),k:s.answer?1:0,d:s.answer?[{a:'frage',n,k:0},{a:'frage',n,k:1}]:[{a:'frage',n,k:0}]}),
  compare(s,n){const foc=s.build!=='none',V=o.vs,sp=(c,i)=>spalte(c,i,{y:V.y,ph:V.ph,foc:PA,al:V.al&&V.al[i-1],max:60,pmax:44,tmax:46,row:92,...V.c[i-1]});return{h:H0(s,V.head)+sp(s.left,1)+sp(s.right,2),k:foc?2:0,d:(foc?[0,1,2]:[0]).map(k=>({a:'vs',n,k}))}},
  cards(s,n){const C=list(s.cards).slice(0,8).map(c=>typeof c==='string'?{head:c}:c),m=C.length,all=s.build==='all',st=(i,nb)=>({step:all?null:i,past:!all&&i<m-1?nb?.88:PA:null})/* Zusatztext ist schon grau, tritt deshalb kaum zurück */,z=o.cards!=='spalten'||m>4;let h,Y=[],P=[];
    if(z){const q=reihe(m,0),kw=Math.round(R.w*.4);Y=q.Y;h=C.map((c,i)=>{const y=Math.round(q.y+i*q.H+6),dl=all?140+i*80:i?60:200,H=Math.round(q.H-12);return c.text?box({v:c.head,x:R.x,w:kw-24,y,h:H,va:'m',max:R.max||48,min:26,g:'kk',k:'kk',dl,...st(i)})+box({v:c.text,x:R.x+kw,w:R.w-kw,y,h:H,va:'m',max:36,min:24,g:'kt',k:'nb',dl:dl+50,...st(i,1)}):box({v:c.head,x:R.x,w:R.w,y,h:H,va:'m',max:R.max||48,min:26,g:'kk',k:'kk',dl,...st(i)})}).join('')}
    else{const S=o.sp||{x:130,w:1660,y:430},W=S.w/m;P=C.map((_,i)=>[Math.round(S.x+W*i),S.y]);h=C.map((c,i)=>{const x=P[i][0],dl=all?140+i*80:i?60:200,w=Math.round(W-50);return box({v:c.head,x,w,y:S.y+50,h:120,va:'t',max:56,min:28,g:'kk',k:'kk',dl,...st(i)})+box({v:c.text,x,w,y:S.y+180,h:260,max:38,min:25,g:'kt',k:'nb',dl:dl+50,...st(i,1)})}).join('')}
    return{h:H0(s)+h,k:all?0:m-1,d:Array.from({length:all?1:m},(_,k)=>({a:'karten',n,k:all?m-1:k,m,Y,P,alle:all}))}},
  chart(s,n){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n);const Q=bars(s,8),m=Q.n,D=o.chart,hl=Q.B.findIndex(b=>b.hl),F=(j,k)=>Math.max(0,Q.at(j,k))/Q.max,K_=[...Array(Q.K).keys()];
    if(D.dir==='v'){const W=D.w/m,H=D.h-190,b=D.y+D.h-90,cx=j=>Math.round(D.x+W*(j+.5)),l=(j,k)=>Math.round(Math.max(6,H*F(j,k)));return{h:H0(s)+Q.B.map((q,j)=>box({v:Q.text(j),al:'c',x:Math.round(cx(j)-W/2+6),w:Math.round(W-12),y:b-104,h:80,va:'b',max:50,min:26,g:'cw',k:'wt'+(j===hl?' akz':''),dl:640+j*50,attrs:` data-ty="${K_.map(k=>-l(j,k)).join(',')}"`})+box({v:q.label,al:'c',x:Math.round(cx(j)-W/2+6),w:Math.round(W-12),y:b+22,h:68,max:36,min:24,g:'cl',k:'nb',dl:200+j*50})).join(''),k:Q.K-1,d:K_.map(k=>({a:'chart',n,dir:'v',hl,k,b,B:Q.B.map((_,j)=>({x:cx(j),y:b,l:l(j,k)}))}))}}
    const H=Math.min(120,D.h/m),y0=D.y+(D.h-H*m)/2*(D.va==='t'?0:1),lw=Math.round(D.w*.3),vw=Math.round(D.w*.2),x0=D.x+lw+24,L=D.w-lw-vw-48,Y=Q.B.map((_,j)=>Math.round(y0+H*(j+.5)));return{h:H0(s)+Q.B.map((q,j)=>box({v:q.label,x:D.x,w:lw,y:Math.round(Y[j]-H/2+6),h:Math.round(H-12),va:'m',max:38,min:24,g:'cl',k:'nb',dl:180+j*50})+box({v:Q.text(j),al:'r',x:D.x+D.w-vw,w:vw,y:Math.round(Y[j]-H/2+6),h:Math.round(H-12),va:'m',max:46,min:25,g:'cw',k:'wt'+(j===hl?' akz':''),dl:240+j*50})).join(''),k:Q.K-1,d:K_.map(k=>({a:'chart',n,dir:'h',hl,k,m,Y,L,B:Q.B.map((_,j)=>({x:x0,y:Y[j],l:Math.round(Math.max(6,L*F(j,k)))}))}))}},
  image(s,n){const im=PJ._.imgSrc(s.img,X.spec),t=s.title||s.text,full=s.fit==='full'||!t,f=(q,k='')=>`<div class="foto${k}" data-in="0" style="left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px"><img src="${im}" alt=""></div>`;
    if(full)return{h:f({x:0,y:0,w:1920,h:t?850:1080})+box({v:s.title,x:o.x,w:1660,y:872,h:s.text?84:150,va:'m',max:60,min:32,tag:'h2',k:'hd',dl:200})+box({v:s.text,x:o.x,w:1500,y:958,h:62,va:'m',max:36,min:24,k:'nb',dl:260}),k:stepsIn(s.title,s.text),d:[{a:'voll',n}]};
    const T=o.imgt||R;return{h:f(o.img,o.foto?' '+o.foto:'')+box({v:s.title,x:T.x,w:T.w,y:210,h:300,va:'b',max:80,min:38,tag:'h2',k:'gr',dl:160})+box({v:s.text,x:T.x,w:T.w,y:540,h:330,max:42,min:28,k:'nb',dl:240}),k:stepsIn(s.title,s.text),d:[{a:'bild',n,q:o.img}]}},
  custom:s=>({h:s.html||'',k:s.steps||0,d:[{a:'frei'}]})};return SL};
/* ---------- Deck ---------- */
function add(name,def){REG[name]=def}
function deck(spec){const def=REG[spec.design];if(!def)throw new Error(`Unbekanntes Design "${spec.design}". Vorhanden: ${Object.keys(REG).join(', ')}`);
  CUR=def;D_.on=true;if(OBJ.clip)OBJ.clip.media=spec.media||{};if(OBJ.model){OBJ.model.media=spec.media||{};OBJ.model.views=spec.views||{}}if(OBJ.earth)OBJ.earth.media=spec.media||{};
  /* Laut oder ruhig: "wild" im Deck, sonst was das Design selbst vorgibt (def.wild). Klasse an <html> für das CSS (:root:where(.wild)), spec.wild für den Code */spec.wild=spec.wild??!!def.wild;document.documentElement.classList.toggle('wild',!!spec.wild);
  X=def.setup?def.setup(spec)||{}:{};X.spec=spec;
  const slides=spec.slides.map((s,i)=>{reset();const r=def.slide(s,i,X,spec)||{},base=Math.max(r.steps||0,s.steps||0,(r.st||[]).length-1),pn=PJ._.pens(s,base);
    return Object.assign({html:(r.html||'')+(s.html&&s.layout!=='custom'?s.html:'')+pn.html,steps:pn.steps,notes:s.notes,questions:s.questions,speaker:s.speaker,title:PJ._.titleOf(s)},r.extra,{st:r.st||[{}]})});
  const e=def.end?def.end(X,spec):{};slides.push(Object.assign({quellen:true,notes:spec.sourcesNotes},e.extra,{st:e.st||[{}]}));
  const layers=Object.assign({},X.under),impl=def.layer&&def.layer(X);if(impl)layers.design={type:'design',impl};Object.assign(layers,X.over);
  const sources=(spec.sources||[]).slice();
  return{id:spec.id||String(spec.title||'J').replace(/[^A-Za-z0-9]/g,'').slice(0,8)||'J',fonts:(spec.preload||[]).concat(spec.slides.some(s=>s.pen)?['600 52px Hand']:[]),stageClass:['design d-'+spec.design,(typeof def.grund==='function'?def.grund(spec):def.grund)&&'d-grund',spec.stageClass].filter(Boolean).join(' '),
    layers,way:def.way?def.way(X):{},slides,duration:spec.duration||0,speakers:spec.speakers,questions:spec.questions,sourceLevel:spec.sourceLevel,sources,sourcesTitle:spec.sourcesTitle,sourcesNotes:spec.sourcesNotes,sourcesPerSlide:spec.sourcesPerSlide}}
/* Zustand der eigenen Ebene auf Folie i nach k Klicks */
const stOf=(i,k)=>{const L=Core.slides[i]&&Core.slides[i].st||[{}];return L[Math.min(k,L.length-1)]||{}};
const D_={add,deck,plain,md,box,reset,stepsIn,fit,col,num,shares,value,list,stOf,photo,crop,aspect,lum,contrast,onto,feder,balken,weg,kette,lay,rect,textRect,bars,fmtV,quoteHTML,el,act,bau,zeilen,spalte,grund,mengen,on:false,names:()=>Object.keys(REG)};return D_})();
