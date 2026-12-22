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
  B.forEach(e=>{const n=e.firstElementChild,[mx,mn]=e.dataset.fit.split(',').map(Number),W=e.clientWidth,H=e.clientHeight,ok=f=>{n.style.fontSize=f+'px';return n.scrollWidth<=W+1&&n.offsetHeight<=H+1};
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
const value=s=>{const v=s.value,suf=s.suf!=null?s.suf:s.kind?' %':'';if(Array.isArray(v)||typeof v==='number'){const f=q=>typeof q==='number'?FORM.num(q,{dec:s.dec??((String(q).split('.')[1]||'').length)})+suf:String(q),L=list(v).map(f);return L.length>1?{text:L[0],fx:'roll',v:L}:L[0]}return v};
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
/* ---------- Deck ---------- */
function add(name,def){REG[name]=def}
function deck(spec){const def=REG[spec.design];if(!def)throw new Error(`Unbekanntes Design "${spec.design}". Vorhanden: ${Object.keys(REG).join(', ')}`);
  CUR=def;D_.on=true;if(OBJ.clip)OBJ.clip.media=spec.media||{};if(OBJ.model){OBJ.model.media=spec.media||{};OBJ.model.views=spec.views||{}}if(OBJ.earth)OBJ.earth.media=spec.media||{};
  X=def.setup?def.setup(spec)||{}:{};X.spec=spec;
  const slides=spec.slides.map((s,i)=>{reset();const r=def.slide(s,i,X,spec)||{},base=Math.max(r.steps||0,s.steps||0,(r.st||[]).length-1),pn=PJ._.pens(s,base);
    return Object.assign({html:(r.html||'')+(s.html&&s.layout!=='custom'?s.html:'')+pn.html,steps:pn.steps,notes:s.notes,questions:s.questions,speaker:s.speaker,title:PJ._.titleOf(s)},r.extra,{st:r.st||[{}]})});
  const e=def.end?def.end(X,spec):{};slides.push(Object.assign({quellen:true,notes:spec.sourcesNotes},e.extra,{st:e.st||[{}]}));
  const layers=Object.assign({},X.under),impl=def.layer&&def.layer(X);if(impl)layers.design={type:'design',impl};Object.assign(layers,X.over);
  const sources=(spec.sources||[]).slice();
  return{id:spec.id||String(spec.title||'J').replace(/[^A-Za-z0-9]/g,'').slice(0,8)||'J',fonts:(spec.preload||[]).concat(spec.slides.some(s=>s.pen)?['600 52px Hand']:[]),stageClass:['design d-'+spec.design,spec.stageClass].filter(Boolean).join(' '),
    layers,way:def.way?def.way(X):{},slides,duration:spec.duration||0,speakers:spec.speakers,questions:spec.questions,sourceLevel:spec.sourceLevel,sources,sourcesTitle:spec.sourcesTitle,sourcesNotes:spec.sourcesNotes,sourcesPerSlide:spec.sourcesPerSlide}}
/* Zustand der eigenen Ebene auf Folie i nach k Klicks */
const stOf=(i,k)=>{const L=Core.slides[i]&&Core.slides[i].st||[{}];return L[Math.min(k,L.length-1)]||{}};
const D_={add,deck,plain,md,box,reset,stepsIn,fit,col,num,shares,value,list,stOf,photo,crop,aspect,lum,contrast,onto,on:false,names:()=>Object.keys(REG)};return D_})();
