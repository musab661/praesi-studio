/* ===== Design "trennlinie": zwei Flächen, eine Kante =====
   Der Bildschirm besteht aus zwei Flächen A (hell) und B (dunkel). Ihre Grenze ist das durchgehende Element: Sie schiebt, kippt und dreht sich von Folie zu Folie,
   ihre Lage bedeutet etwas (70 zu 30 = 70 % der Fläche, Vergleich: Die Seite, über die ich rede, wird größer) und sie wird zum Balkendiagramm.
   Text kommt aus der Kante heraus und wird von ihr wieder verschluckt. Nichts blendet ein.
   Zustand der Kante: th = Richtung, in der B liegt (0 rechts, 90 unten, 180 links, 270 oben), d = Abstand der Kante von der Bühnenmitte in diese Richtung,
   bars = Balken [x0, x1, Höhe] auf der Kante (nur bei th 90), hl = Balken in Akzentfarbe. Alle Kästen gehören zu einer Seite (a, b) oder zu beiden (ab: Die Kante geht mitten durch den Text, bei Titel und Zahl nur noch mit "wild": true). */
DESIGN.add('trennlinie',(()=>{
const {box,list,num,shares,value,stepsIn}=DESIGN,CX=960,CY=540,NB=8,PI=Math.PI,OUT=K.bez(.55,0,.85,.3),IN=K.bez(.12,.82,.16,1),EDGE=K.bez(.62,0,.1,1);
/* ---------- Folien ---------- */
/* Seiten sammeln: side a, b oder ab (dann steht derselbe Text auf beiden Seiten in deren Farben und wird an der Kante geteilt) */
const page=()=>{const P={a:'',b:'',put(side,o){const h=box(o);if(side!=='b')P.a+=h;if(side!=='a')P.b+=h;return P},html:()=>`<div class="k-s k-a">${P.a}</div><div class="k-s k-b">${P.b}</div>`};return P};
const G=(laut,ruhig)=>X_.wild?laut:ruhig;
/* F = Platz der Quelle [Seite, x, Breite], damit die Kante nicht durch sie läuft */
const foot=(P,s,F)=>{const[z,fx,fw]=!X_.wild&&F||['ab',110,1700];if(s.src)P.put(z,{k:'d-src',x:fx,y:1008,w:fw,h:40,max:24,min:18,v:s.src,dl:500});if(s.tag)P.put('ab',{k:'d-tag',x:110,y:44,w:1700,h:44,max:28,min:20,v:s.tag,dl:0})};
const point=p=>{const t=PJ._.tx(p);return`<p class="t ink"${t.attrs}>${PJ._.md(t.text)}</p>`};
/* Große Zahl mit der Kante mitten durch. Mehrere Werte: Die Kante verschluckt den alten und gibt den neuen frei (ein Zählwerk wäre in dieser Größe zu unruhig) */
const big=(P,v,o)=>{const L=v&&v.v&&['roll','count',undefined].includes(v.fx)?v.v:[v];L.forEach((q,i)=>P.put('ab',{...o,va:'m',v:q,tag:'div',cls:'h k-n',g:'n',...(L.length>1?{step:i,...(i<L.length-1?{until:i+1}:{}),dl:i?430:0}:{})}))};
const SL={
title(s,n){const P=page(),f=n%2;if(!X_.wild){const x=f?690:110;P.put('a',{x,y:170,w:1120,h:s.sub?500:680,max:148,min:56,va:s.sub?'b':'m',v:s.title,tag:n?'h2':'h1',cls:'h'});if(s.sub)P.put('a',{x:x+4,y:720,w:1040,h:170,max:46,min:28,v:s.sub});return{P,st:[{th:f?194:-14,d:470}],steps:stepsIn(s.title,s.sub)}}
  const th=f?160:-20,d=f?90:150;P.put('ab',{x:110,y:210,w:1700,h:500,max:330,min:80,va:'m',v:s.title,tag:n?'h2':'h1',cls:'h'});
  if(s.sub)P.put('ab',{x:110,y:800,w:900,h:140,max:56,min:30,va:'b',v:s.sub});return{P,st:[{th,d}],steps:stepsIn(s.title,s.sub)}},
number(s,n){const P=page(),q=shares(s),v=value(s),L=s.label||s.title;
  /* ruhig: Zahl und Beschriftung stehen auf der Seite mit mehr Platz und wechseln sie, wenn sich das Verhältnis umkehrt */
  if(q&&!X_.wild){const Z=v&&v.v&&v.v.length===q.length?v.v:q.map(()=>v),gl=Z===v?.v?0:1,lab=s.kind?s.label:L,S=q.map(p=>p>=50),fest=(gl||q.length===1)&&S.every(b=>b===S[0]),one=!!fest;
    (one?[0]:q).forEach((_,i)=>{const b=S[i],p=q[i],eng=one?(b?Math.min(...q):100-Math.max(...q)):b?p:100-p,w=Math.round(19.2*eng-220),o={x:b?110:1810-w,w,al:b?'l':'r',...(one?{}:{step:i,...(i<q.length-1?{until:i+1}:{}),dl:i?380:0})},z=b?'b':'a';
      if(s.kind&&s.title)P.put(z,{...o,y:90,h:130,max:56,min:28,v:s.title,tag:'h2',cls:'h',g:'nt'});P.put(z,{...o,y:330,h:300,max:290,min:90,va:'b',v:Z[i],tag:'div',cls:'h k-n',g:'n'});if(lab)P.put(z,{...o,y:680,h:230,max:46,min:26,v:lab,g:'nl'})});
    return{P,st:q.map(p=>({th:180,d:960-19.2*p})),steps:Math.max(q.length-1,stepsIn(v,lab))}}
  if(q){const up=n%2,lo=Math.min(...q),hi=Math.max(...q);big(P,v,{x:110,y:up?200:230,w:1700,h:560,max:620,min:160,al:'c'});
    if(s.kind&&s.title)P.put('ab',{x:110,y:70,w:1700,h:110,max:72,min:36,al:'c',v:s.title,tag:'h2',cls:'h'});const lab=s.kind?s.label:L;
    /* Beschriftung auf der Seite, die bei jedem Klick genug Platz hat */
    if(lab){if(up){const z=lo>=20?'b':hi<=78?'a':'ab';P.put(z,{x:260,y:z==='a'?s.kind?190:60:884,w:1400,h:110,max:58,min:28,al:'c',va:'m',v:lab})}else{const b=lo>=42,w=Math.max(420,b?19.2*lo-200:19.2*(100-hi)-200);P.put(hi<=58?'a':b?'b':'ab',hi<=58||b?{x:b?110:1810-w,y:800,w,h:190,max:58,min:28,al:b?'l':'r',va:'b',v:lab}:{x:260,y:860,w:1400,h:120,max:54,min:28,al:'c',v:lab})}}
    return{P,st:q.map(p=>up?{th:90,d:540-10.8*p}:{th:180,d:960-19.2*p}),steps:Math.max(q.length-1,stepsIn(v,lab))}}
  if(!X_.wild){const f=n%2,x=f?690:110;big(P,v,{x,y:250,w:1120,h:330,max:290,min:100});if(L)P.put('a',{x:x+4,y:650,w:1040,h:230,max:48,min:28,v:L});return{P,st:[{th:f?194:-14,d:470}],steps:stepsIn(v,L),F:['a',x,1040]}}
  const f=n%2;big(P,v,{x:110,y:190,w:1700,h:520,max:560,min:140,al:f?'r':'l'});if(L)P.put(f?'b':'a',{x:f?1010:110,y:770,w:800,h:200,max:58,min:28,al:f?'r':'l',va:'b',v:L});
  return{P,st:[f?{th:38,d:-60}:{th:32,d:130}],steps:stepsIn(v,L)}},
text(s,n){const pts=list(s.points),k=pts.length,rev=s.build!=='none'&&k>1,mode=pts.length&&k<=4?n%3:n%2?2:0,P=page();const st=i=>rev?{step:i,past:.68,dl:i?120:400}:{};
  if(mode===1){P.put('b',{x:110,y:90,w:1700,h:250,max:G(140,80),min:44,va:'b',v:s.title,tag:'h2',cls:'h'});const gap=70,w=(1700-gap*(k-1))/k;pts.forEach((p,i)=>P.put('a',{x:110+i*(w+gap),y:480+(s.text?120:0),w,h:s.text?360:480,max:G(84,48),min:28,g:'p',html:point(p),...st(i)}));
    if(s.text)P.put('a',{x:110,y:470,w:1500,h:90,max:46,min:28,v:s.text});return{P,st:[{th:270,d:140}],steps:rev?k-1:0}}
  const r=mode===2,X=r?110:790,W=1020;P.put('b',{x:r?1370:90,y:110,w:470,h:860,max:G(112,66),min:36,va:r?'b':'t',v:s.title,tag:'h2',cls:'h'});let y=110,H=860;
  if(s.text){const h=k?230:860;P.put('a',{x:X,y,w:W,h,max:k?G(50,42):G(72,56),min:28,va:k?'t':'m',v:s.text,cls:k?'t':'t ink'});y+=h+30;H-=h+30}
  pts.forEach((p,i)=>P.put('a',{x:X,y:y+i*H/k,w:W,h:H/k-34,max:G(96,54),min:30,va:'m',g:'p',html:point(p),...st(i)}));
  return{P,st:[r?{th:0,d:320}:{th:180,d:320}],steps:Math.max(rev?k-1:0,stepsIn(s.title,s.text,pts)),F:['a',X,W]}},
big(s,n){const P=page(),f=n%2;P.put('b',{x:f?110:230,y:f?200:120,w:f?1700:1560,h:f?780:840,max:G(210,124),min:54,va:'m',v:s.text||s.title,cls:'h'});return{P,st:[f?{th:90,d:-420}:{th:0,d:-840}],steps:stepsIn(s.text||s.title),F:['b',f?110:230,1560]}},
quote(s){const P=page(),L=String(X_.lang||'de').slice(0,2),Q=PJ._.QM[L]||PJ._.QM.de,t=PJ._.tx(s.quote||s.text),has=/^["„“«]/.test(t.text);
  P.put('b',{x:790,y:130,w:1030,h:760,max:G(104,72),min:38,va:'m',html:`<p class="h k-q"${t.attrs}>${has?'':Q[0]}${PJ._.md(t.text)}${has?'':Q[1]}</p>`});if(s.author)P.put('a',{x:90,y:690,w:420,h:200,max:G(44,40),min:26,al:'r',va:'b',v:s.author});return{P,st:[{th:12,d:-330}],steps:t.steps,F:['b',790,1030]}},
question(s){const P=page(),a=!!s.answer;P.put('b',{x:160,y:a?270:140,w:1600,h:a?400:720,max:a?G(190,96):G(190,116),min:46,al:'c',va:'m',v:s.question||s.title,tag:'h2',cls:'h',attrs:' data-ride=".47"'});
  if(a)P.put('a',{x:210,y:640,w:1500,h:330,max:G(88,60),min:34,al:'c',va:'m',v:s.answer,cls:'t ink',step:1});return{P,st:a?[{th:270,d:-440},{th:270,d:-10}]:[{th:270,d:-440}],steps:a?1:0}},
compare(s){const P=page(),foc=s.build!=='none',W=600,cell=(c,al)=>`${c.head?`<h3 class="h">${PJ._.md(c.head)}</h3>`:''}${c.text?`<p class="t">${PJ._.md(c.text)}</p>`:''}${list(c.points).map(p=>`<p class="t">${PJ._.md(PJ._.tx(p).text)}</p>`).join('')}`,side=(c,b)=>({k:'k-c',x:b?1035:885-W,y:300,w:W,h:620,max:G(118,72),min:G(52,46),g:'c',al:b?'l':'r',va:'m',html:cell(c||{}),attrs:` data-ride="1" data-foc="${b?2:1}"`});
  if(s.title)P.put(G('ab','a'),{...G({x:330,y:90,w:1260,al:'c',va:'m'},{x:885-W,y:80,w:W,al:'r',va:'t'}),h:G(120,170),max:G(88,46),min:G(40,28),v:s.title,tag:'h2',cls:'h',attrs:' data-ride="1"'});P.put('a',side(s.left,0)).put('b',side(s.right,1));
  return{P,st:foc?[{th:0,d:0},{th:0,d:215},{th:0,d:-215}]:[{th:0,d:0}],steps:foc?2:0,/* so schmal, wie die linke Fläche werden kann */F:['a',110,foc?600:800]}},
cards(s){const P=page(),C=list(s.cards).slice(0,4).map(c=>typeof c==='string'?{head:c}:c),n=C.length||1,gap=64,w=(1700-gap*(n-1))/n,all=s.build==='all',/* kurze Köpfe (14, 1970, A) dürfen groß werden */kurz=C.every(c=>String(c.head||'').length<=5);if(s.title)P.put('a',{x:110,y:70,w:1700,h:130,max:G(88,58),min:34,v:s.title,tag:'h2',cls:'h'});
  C.forEach((c,i)=>{const st=all?{dl:300+i*110}:{step:i,past:.68,dl:i?100:350},x=110+i*(w+gap);if(c.head)P.put('a',{x,y:s.title?220:110,w,h:s.title?250:360,max:G(n>3?96:124,kurz?150:60),min:40,g:'h',va:'b',v:c.head,tag:'h3',cls:'h',...st});if(c.text)P.put('b',{x,y:556,w,h:400,max:G(56,40),min:26,g:'t',v:c.text,...st})});
  return{P,st:[{th:90,d:-26}],steps:all?0:n-1}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,1);const P=page(),B=list(s.bars).slice(0,NB),n=B.length||1,V=B.map(b=>list(b.value).map(Number)),K_=Math.max(1,...V.map(v=>v.length)),max=s.max||Math.max(1e-9,...V.flat()),gap=n>5?36:64,w=(1700-gap*(n-1))/n,H=470,base=880;
  if(s.title)P.put('a',{x:110,y:70,w:1700,h:170,max:G(104,60),min:38,v:s.title,tag:'h2',cls:'h'});const at=(v,k)=>v[Math.min(k,v.length-1)],hh=v=>Math.max(6,v/max*H);
  B.forEach((b,i)=>{const x=110+i*(w+gap),f=v=>FORM.num(v,{dec:s.dec??Math.max(...V.flat().map(q=>(String(q).split('.')[1]||'').length))})+(s.suf||''),L=V[i].map(f);
    P.put('a',{k:'k-v',x:x-gap/2,y:base-124,w:w+gap,h:104,max:G(92,58),min:28,g:'v',al:'c',va:'b',v:L.length>1?{text:L[0],fx:G('roll','blend'),v:L}:L[0],tag:'div',cls:'h',attrs:` data-bar="${i}"`,dl:200+i*60}).put('b',{x:x-gap/2+6,y:base+34,w:w+gap-12,h:84,max:G(44,38),min:22,g:'l',al:'c',v:b.label,dl:150+i*60})});
  return{P,st:Array.from({length:K_},(_,k)=>({th:90,d:base-CY,bars:V.map((v,i)=>[110+i*(w+gap),110+i*(w+gap)+w,hh(at(v,k))]),hl:B.map((b,i)=>b.hl?i:-1).filter(i=>i>=0)})),steps:K_-1}},
image(s,n){const P=page(),src=PJ._.imgSrc(s.img,X_),full=s.fit==='full',f=!full&&n%2,T=s.title,cap=s.text,pic=(x,w,sh='')=>`<div class="d-b k-pic" data-in="0" data-pic style="left:${x}px;top:0;width:${w}px;height:1080px"><img src="${src}" alt="">${sh}</div>`;
  P.b+=full?pic(0,1920,'<div class="k-shade"></div>'):pic(f?0:530,1390);const side=full?'b':'a',x=full?230:f?1370:110,w=full?1100:440;
  if(T)P.put(side,{x,y:full?620:110,w,h:full?220:420,max:full?G(130,84):G(92,62),min:40,va:full?'b':'t',v:T,tag:'h2',cls:'h'});if(cap)P.put(side,{x,y:full?860:560,w,h:full?110:380,max:G(46,40),min:26,v:cap});
  if(s.credit)P.put(side,{k:'d-src',x,y:1008,w,h:40,max:22,min:16,v:s.credit});return{P,st:[full?{th:0,d:-840}:f?{th:172,d:-310}:{th:8,d:-310}],steps:stepsIn(T,cap)}},
custom(s){const P=page();P.a+=s.html||'';return{P,st:[{th:90,d:450}],steps:s.steps||0}}};
SL.figure=SL.stage=(s,n)=>s.text&&!s.title?SL.big({text:s.text},n):SL.text(s,n);
let X_={};
/* ---------- Kante rechnen ---------- */
const vec=q=>{const b=[];for(let i=0;i<NB;i++){const r=q.bars&&q.bars[i];b.push(...(r||[NaN,NaN,0]))}return[q.th??0,q.d??0,...b]};
/* kürzester Weg für den Winkel, neue Balken wachsen an ihrem Platz aus der Kante, alte sinken an ihrem Platz ein */
const toward=(from,to)=>{const t=to.slice();t[0]=from[0]+(((to[0]-from[0]+180)%360+360)%360-180);if(Math.abs(t[0]-from[0]+180)<1e-6)t[0]+=360;for(let i=2;i<t.length;i+=3){if(isNaN(t[i])){t[i]=from[i];t[i+1]=from[i+1]}if(isNaN(from[i])||!(from[i+2]>.01)){from[i]=t[i];from[i+1]=t[i+1]}}return t};
const line=v=>{const a=v[0]*PI/180,n=[Math.cos(a),Math.sin(a)],t=[n[1],-n[0]],d=v[1],p=(u,h)=>[CX+n[0]*(d-h)+t[0]*u,CY+n[1]*(d-h)+t[1]*u],L=[p(-2600,0)];
  const B=[];for(let i=2;i<v.length;i+=3)if(!isNaN(v[i])&&v[i+2]>.05)B.push([v[i],v[i+1],v[i+2]]);B.sort((a,b)=>a[0]-b[0]).forEach(([x0,x1,h])=>L.push(p(x0-CX,0),p(x0-CX,h),p(x1-CX,h),p(x1-CX,0)));L.push(p(2600,0));return{n,t,d,L,p}};
const poly=(E,side)=>{const s=side==='b'?2600:-2600,A=E.L[E.L.length-1],Z=E.L[0];return[...E.L,[A[0]+E.n[0]*s,A[1]+E.n[1]*s],[Z[0]+E.n[0]*s,Z[1]+E.n[1]*s]]};
const css=P=>'polygon('+P.map(q=>q[0].toFixed(2)+'px '+q[1].toFixed(2)+'px').join(',')+')';
/* Text an die Kante binden: u = 1 ganz hinter der Kante, 0 an seinem Platz. ride = fährt mit der Kante mit, bar = sitzt auf einem Balken */
function seat(sec,v,E){const ca=css(poly(E,'a')),cb=css(poly(E,'b'));/* Balken ragen in die andere Fläche: Text der dunklen Seite muss auch hinter ihnen verschwinden */let top=0;for(let i=4;i<v.length;i+=3)if(!isNaN(v[i])&&v[i]>top)top=v[i];
  for(const c of sec.children){const b=c.classList.contains('k-b');if(!b&&!c.classList.contains('k-a'))continue;const p=b?cb:ca;if(c._cp!==p){c._cp=p;c.style.clipPath=p;c.style.webkitClipPath=p}
    for(const e of blocks(c)){let x=0,y=0;const u=e._u||0,r=e._r;
      if(e.dataset.ride&&!sec._frz){const w=(v[1]-(sec._v0??v[1]))*+e.dataset.ride;x+=E.n[0]*w;y+=E.n[1]*w}else if(e._rx){x+=e._rx[0];y+=e._rx[1]}if(!sec._frz)e._rx=e.dataset.ride?[x,y]:0;
      if(e.dataset.bar!==undefined){const h=v[2+3*e.dataset.bar+2];y-=isNaN(h)?0:h}
      if(u>1e-4&&r){let far=0;for(const q of[[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]]){const s=(q[0]+x-CX)*E.n[0]+(q[1]+y-CY)*E.n[1]-v[1];far=Math.max(far,b?s:-s)}far+=24+(b?top:0);x+=(b?-1:1)*E.n[0]*far*u;y+=(b?-1:1)*E.n[1]*far*u}
      /* Vergleich: Die Seite, um die es gerade nicht geht, tritt zurück */
      if(e.dataset.foc&&!sec._frz){const o=1-G(.62,.3)*K.clamp((e.dataset.foc==='2'?1:-1)*v[1]/215),q=e.firstElementChild,z=o>.999?'':o.toFixed(3);if(e._fo!==z){e._fo=z;q.style.opacity=z}}
      const t=Math.abs(x)+Math.abs(y)<.004?'':`translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`;if(e._t!==t){e._t=t;e.style.transform=t}}}}
/* alles, was einzeln an der Kante hängt */
const blocks=c=>c._bl||(c._bl=[...c.querySelectorAll('.d-b,.q-e,.q-h,.q-f')]);
const secs=st=>[...st.querySelectorAll(':scope>.slide')];
const slip=(e,to,dur,o)=>{mvOn(e);return flow(e,'kante',to,dur,x=>{e._u=x[0]},o)};
return{
setup(spec){X_=spec;return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n);foot(r.P,s,r.F);return{html:r.P.html(),steps:r.steps,st:r.st}},
end(){return{st:[{th:180,d:400}]}},
/* Quellen: Überschrift auf die dunkle Seite, Liste auf die helle */
mount(sec){const q=sec.querySelector(':scope>.quellen');if(q){const a=document.createElement('div'),b=document.createElement('div');a.className='k-s k-a quellen';b.className='k-s k-b quellen';a.style.cssText=b.style.cssText=q.style.cssText;[...q.children].forEach(c=>(/q-h|q-f/.test(c.className)?b:a).appendChild(c));q.replaceWith(a,b)}},
layer:()=>({screen:true,
init(){return{v:null,a:null,to:null,t0:0,du:1,dl:0,hl:0,C:null}},
show(st,S,id,L,i,k,dir,first,same){const q=DESIGN.stOf(i,k);if(!S.v){S.v=vec(q);S.vel=S.v.map(()=>0)}S.a=S.v.slice();S.to=toward(S.a,vec(q));for(let j=0;j<S.v.length;j++)if(isNaN(S.v[j]))S.v[j]=S.a[j];S.v0=S.vel.map(x=>isNaN(x)?0:x);S.q=q;S.same=same;S.du=first?0:same?1:1.2;S.dl=first?0:same?.02:.14;if(q.hl)S.hls=q.hl;
  /* Kästen, die mit der Kante fahren, merken sich die Lage, für die sie gesetzt sind (Klick 0) */S.d0=DESIGN.stOf(i,0).d;return S.du+S.dl+.05},
update(st,S,id,L,s,t,T,dt){if(!S.to)return;const now=reduced||!dt,p=now||!S.du?1:K.clamp((t-S.dl)/S.du),e=EDGE(p),mo=now||!S.du?0:(q=>q<.6?q*Math.pow(1-q/.6,2):0)(t),old=S.v;/* ruhig: Säulen sinken erst ein, dann dreht sich die Kante, dann wachsen die neuen */const zart=q=>q*q*(3-2*q),hoch=(a,b)=>X_.wild||S.same?e:b<.01&&a>.01?zart(K.clamp(p/.34)):a<.01&&b>.01?zart(K.clamp((p-.46)/.54)):e;
  S.v=S.to.map((b,j)=>p>=1&&!mo?b:S.a[j]+(b-S.a[j])*(j>3&&j%3===1?hoch(S.a[j],b):e)+S.v0[j]*mo);S.vel=dt?S.v.map((x,j)=>{const w=(x-old[j])/dt;return isNaN(w)?0:w}):S.v.map(()=>0);
  /* Akzentfarbe der Balken: läuft einem Wert nach, der selbst nachläuft, damit sie weich losgeht */const h=S.q.hl?1:0,z=1-Math.exp(-dt*11);S.h1=now?h:(S.h1??S.hl)+(h-(S.h1??S.hl))*z;S.hl=now?h:S.hl+(S.h1-S.hl)*z;if(Math.abs(S.hl-h)<.002)S.hl=h;S.E=line(S.v);
  for(const el of secs(st)){if(!el._out&&el===st._sec)el._v0=S.d0;seat(el,S.v,S.E)}},
paint(g,S){if(!S.v)return;const C=S.C||(S.C={b:DESIGN.col('--b-bg'),e:DESIGN.col('--edge','var(--accent)')}),E=S.E||line(S.v),P=poly(E,'b');g.fillStyle=K.css(C.b);g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();
  if(S.hl>0&&S.hls){g.globalAlpha=S.hl;g.fillStyle=K.css(C.e);for(const i of S.hls){const[x0,x1,h]=S.v.slice(2+3*i,5+3*i);if(!(h>.05))continue;g.beginPath();[[x0,0],[x0,h],[x1,h],[x1,0]].forEach(([x,y],j)=>{const q=E.p(x-CX,y);j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill()}g.globalAlpha=1}
  g.strokeStyle=K.css(C.e);g.lineWidth=G(10,5);g.lineJoin='miter';g.beginPath();E.L.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()},
stat(S,id,L,i,k){const q=DESIGN.stOf(i,k),v=vec(q);S.v=v;S.q=q;S.E=line(v);S.hl=q.hl?1:0;S.hls=q.hl}}),
way:()=>({base:640,
in(e,dl,dir,first){if(!e.closest('.k-s')){wordsIn(e,dl,dir);return}if(!e._r){const s=e.closest('.slide').getBoundingClientRect(),k=s.width/1920,r=e.getBoundingClientRect();if(!k)return;e._r={x:(r.left-s.left)/k,y:(r.top-s.top)/k,w:r.width/k,h:r.height/k}}
  const F=e._flow&&e._flow.kante;slip(e,0,first?1300:950,{from:F&&F.on?undefined:1,dl:first?dl*.8:dl,ease:IN})},
out(e){slip(e,1,520,{ease:OUT,done(){fade(e,false,0,0)}})},
leave(st,el){el._frz=true;const B=[...el.querySelectorAll('.k-s')].flatMap(blocks).filter(e=>opNow(e)>.01);let n=B.length;const end=()=>{if(--n<=0&&el._out)el.remove()};if(!n){n=1;end();return}
  B.forEach(e=>{if(!e._r)e._r={x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight};slip(e,1,470,{ease:OUT,done:end})});[...el.children].forEach(c=>{if(!c.classList.contains('k-s'))glide(c,'sec',{o:0},{duration:400,flat:true})})},
back(st,old,el){el._frz=false;[...el.querySelectorAll('.k-s')].flatMap(blocks).forEach(e=>{if(e._u)slip(e,0,800,{ease:IN})});[...el.children].forEach(c=>{if(!c.classList.contains('k-s'))glide(c,'sec',{},{duration:400,flat:true})})},
still(st,el,i,k){const v=vec(DESIGN.stOf(i,k));el._v0=DESIGN.stOf(i,0).d;seat(el,v,line(v))}})
}})());
