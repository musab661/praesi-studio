/* ===== Design "zoom": in jeder Folie steckt schon die nächste =====
   Rechts im Bild steht ein kleines Feld in einem anderen Ton. Das ist die nächste Folie, darin steckt wieder die übernächste, und so weiter. Beim Folienwechsel fährt die Kamera hinein,
   bis das Feld den Bildschirm füllt. Zurück geht es wieder heraus. Es gibt keinen anderen Übergang und kein weiteres Element.
   Bei einem Anteil ist die Fläche des Feldes der Wert, bei Fotos sieht man das nächste Bild schon klein. Mit "wild": true bekommt jede Ebene eine kräftige eigene Farbe.
   Die Ebenen zeichnet die Zeichenfläche, der Text ist HTML und fährt mit derselben Kamera. Zustand je Klick: f = Feld {x,y,w} (immer 16 : 9), dazu Foto, Balken, Rahmen für den Anteil. */
DESIGN.add('zoom',(()=>{
const {onto,contrast,photo,crop}=DESIGN,W=1920,H=1080,Q=9/16,FAHRT=K.bez(.45,0,.2,1),TON=['#F2EEF2','#CFBFD0','#5A4260','#30213A','#B9A6BE'],WILD=['#F4F0E6','#FF9B7A','#1E3FE0','#FFD23F','#0B7A5C','#F7A8C9','#2A174A'],DUNKEL=[38,26,43],HELL=[250,246,250];
let X_={};
const ton=i=>{const L=X_.eig||(X_.wild?WILD:TON),c=L[i%L.length];return typeof c==='string'?K.rgb(c):c},schrift=i=>onto(ton(i),DUNKEL,HELL);
/* Rahmenlose Plätze: Text links, Feld rechts. Es sitzt je nach Folienart woanders, dadurch schraubt sich die Reihe der Felder in die Tiefe */
const f=(x,y,w)=>({x,y,w}),FELD={title:n=>n%2?f(1150,130,640):f(1010,300,780),text:n=>n%2?f(1270,130,520):f(1230,635,560),zahl:n=>n%2?f(1190,590,600):f(1150,130,640),big:()=>f(1370,714,420),zitat:()=>f(1370,130,420),frage:()=>f(1230,130,560),vs:()=>f(1430,738,360),karten:()=>f(1330,130,460),chart:n=>f(1390,130,400),bild:()=>f(1420,740,370),voll:()=>f(1500,884,290),frei:()=>f(1500,790,290)};
const AN={x:1010,y:300,w:780};
const SL=DESIGN.grund({x:130,w:960,past:.74,title:{x:130,y:210,w:820,h:420,va:'b',max:112,min:48,sub:{x:130,y:664,w:800,h:130}},head:{x:130,y:120,w:1040,h:130,va:'m',max:68},rows:{x:130,w:1040,y:290,h:650,row:114,max:46},numhead:{x:130,y:120,w:900,h:110,max:56},
  num:{x:130,y:250,w:860,h:300,max:230},lab:{x:130,y:590,w:820,h:260},big:{x:130,y:150,w:1160,h:780,max:112},quote:{x:130,y:150,w:1160,h:520,max:80},author:{x:130,y:712,w:900,h:120},ask:{x:130,y:150,w:1010,h:370,max:92},answer:{x:130,y:590,w:1010,h:330},
  vs:{y:440,ph:440,c:[{x:130,w:590},{x:780,w:590}],head:{x:130,y:110,w:1240,h:120}},chart:{x:130,w:1190,y:290,h:640,dir:'h'},img:{x:0,y:0,w:10,h:10},imgt:{x:130,w:720}});
/* Fotos liegen auf der Zeichenfläche, damit man sie schon im kleinen Feld der Folie davor sieht */
const bild0=SL.image;SL.image=(s,n)=>{const r=bild0(s,n);r.h=r.h.replace(/<div class="foto[^>]*><img[^>]*><\/div>/,'');const src=PJ._.imgSrc(s.img,X_),d=r.d[0];photo(src);d.ph=d.a==='voll'?{src,x:0,y:0,w:W,h:s.title||s.text?850:H}:{src,x:920,y:130,w:870,h:570};return r};
const feld=(i,k)=>{const q=DESIGN.stOf(i,k);if(i>=X_.nf)return Core.slides[i+1]?f(1600,120,190):null;/* weitere Quellen-Seite */if(!q.a)return null;if(q.a==='anteil'){const m=Math.sqrt(K.clamp(q.p,.0004,1)),w=AN.w*m;return{x:AN.x+AN.w-w,y:AN.y+AN.w*Q-w*Q,w}}return(FELD[q.a]||FELD.frei)(q.n||0)};
/* ---------- Kamera: q = Platz in der Kette, dazwischen gleichmäßig in die Tiefe ---------- */
const mal=(T,p)=>({s:T.s*p.w/W,x:T.x+T.s*p.x,y:T.y+T.s*p.y});
/* Abbildung der äußersten sichtbaren Ebene n = ⌊q⌋: Der feste Punkt der Fahrt bleibt stehen, alles andere wächst um ihn herum */
const aussen=(p,t)=>{if(!p||t<1e-7)return{s:1,x:0,y:0};const v=p.w/W,s=Math.pow(1/v,t),cx=p.x/(1-v),cy=p.y/(1-v);return{s,x:cx*(1-s),y:cy*(1-s)}};
const folie=(S,n)=>{const j=S.k.auf.get(n);if(j!=null)return j;/* Was noch tiefer steckt: einfach weiterzählen */let m=n;while(m>S.k.s-3&&!S.k.auf.has(m))m--;const b=S.k.auf.get(m);return b==null?-1:b+(n-m)};
const lage=(S,n)=>{const i=folie(S,n);if(i<0||!Core.slides[i])return null;if(i===S.k.i&&S.p)return feld(i,S.kk)&&{x:S.p.x[0],y:S.p.x[1],w:S.p.x[2]};return feld(i,(S.st&&S.st.get(i))||0)};
const fahrt=S=>{const n=Math.floor(S.q+1e-9),t=S.q-n;return{n,t,T:aussen(lage(S,n),t)}};
function setzen(st,S){const{n,t,T}=fahrt(S);for(const e of st.querySelectorAll(':scope>.slide')){if(e._i===undefined)continue;const m=S.k.platz(e),da=m===n&&t<.62||m===n+1&&t>.3;if(!da){if(e._out&&(S.ruht||(m==null||m<n-1||m>n+2)&&!S.k.kommt(m,S.q))){e.remove();continue}if(e._z!=='x'){e._z='x';e.style.visibility='hidden'}continue}
    let A=T;if(m===n+1){const p=lage(S,n);if(!p)continue;A=mal(T,p)}const a=m===n?1-ein(t/.5):ein((t-.42)/.5),z=Math.abs(A.s-1)<1e-6?'':`translate(${A.x.toFixed(3)}px,${A.y.toFixed(3)}px) scale(${A.s.toFixed(6)})`,key=z+a.toFixed(4);if(e._z===key)continue;e._z=key;e.style.visibility='';e.style.transform=z;e.style.willChange=z?'transform':'';flow(e,'ebene',a,0,x=>{e.style.opacity=x[0]>.9995?'':x[0].toFixed(4)})}}
const ein=v=>{v=K.clamp(v);return v*v*(3-2*v)};
/* ---------- Zeichnen ---------- */
function ebene(g,S,n,T,tief){const i=folie(S,n);if(i<0||!Core.slides[i])return;const c=ton(i),q=DESIGN.stOf(i,i===S.k.i?S.kk:(S.st&&S.st.get(i))||0),X=v=>T.x+T.s*v,Y=v=>T.y+T.s*v,s=T.s,css=K.css,x0=Math.max(-2,X(0)),y0=Math.max(-2,Y(0)),x1=Math.min(W+2,X(W)),y1=Math.min(H+2,Y(H));if(x1<=x0||y1<=y0)return;g.save();g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.fillStyle=css(c);g.fill();g.clip();
  if(q.ph){const p=photo(q.ph.src);g.fillStyle=css(K.mix(c,schrift(i),.12));g.fillRect(X(q.ph.x),Y(q.ph.y),q.ph.w*s,q.ph.h*s);if(p.ok){g.imageSmoothingQuality='high';g.drawImage(p.im,...crop(p,q.ph.w,q.ph.h),X(q.ph.x),Y(q.ph.y),q.ph.w*s,q.ph.h*s)}}
  if(q.a==='anteil'){g.fillStyle=css(K.mix(c,schrift(i),.13));g.fillRect(X(AN.x),Y(AN.y),AN.w*s,AN.w*Q*s)}
  const b=S.b.get(i);if(b&&q.B){const t=schrift(i),ak=X_.wild?t:onto(c,[169,86,47],[240,178,122]);b.x.forEach((l,j)=>{const B=q.B[j];if(!B||l<.5)return;g.fillStyle=css(j===q.hl?ak:K.mix(c,t,q.hl>=0?.34:.5));g.fillRect(X(B.x),Y(B.y-26),l*s,52*s)})}
  const p=lage(S,n);if(p&&p.w*s>2&&tief<9)ebene(g,S,n+1,mal(T,p),tief+1);g.restore()}
const malen=(g,S)=>{const{n,T}=fahrt(S);ebene(g,S,n,T,0);/* Sprung zu einer anderen Folie: Im Feld steckt plötzlich etwas anderes, das alte blendet weg */const w=S.alt;if(!w)return;const p=lage(S,n),neu=S.k.auf.get(w.n);if(!p||w.n!==n+1)return;S.k.auf.set(w.n,w.i);g.save();g.globalAlpha=ein(w.a);ebene(g,S,n+1,mal(T,p),1);g.restore();neu==null?S.k.auf.delete(w.n):S.k.auf.set(w.n,neu)};
/* Nach einem Sprung zurück gehört ins Feld wieder die Folie, die als Nächstes kommt */
const ordnen=S=>{const s=S.k.s;for(const[n,j]of[...S.k.auf])if(n!==s&&j!==S.k.i+n-s){if(n===s+1)S.alt={n,i:j,a:1};S.k.auf.delete(n)}};
/* Feld und Balken der aktuellen Folie an ihre Ziele */
function ziel(S,i,k,now){const p=feld(i,k),q=DESIGN.stOf(i,k);if(S.pi!==i||!S.p){S.p=DESIGN.feder(3,6);S.pi=i;now=true}S.kk=k;if(p)[p.x,p.y,p.w].forEach((v,j)=>now?S.p.set(j,v):S.p.to(j,v));
  if(q.B){let b=S.b.get(i);const neu=!b;if(neu){b=DESIGN.feder(q.B.length,5.2);S.b.set(i,b)}q.B.forEach((B,j)=>S.stand?b.set(j,B.l):b.to(j,B.l,neu?.75+j*.06:0))}}
return{zahl:'blend',grund:true,
setup(spec){X_=spec;X_.nf=spec.slides.length;/* Eigene Farben oder ein Style: Die Ebenen gehen von seinem hellen zu seinem dunklen Ton */if(spec.style||spec.colors){const cs=getComputedStyle(document.documentElement),g=v=>K.rgb(cs.getPropertyValue(v).trim()),a=g('--bg'),b=g('--ink'),h=DESIGN.lum(a)>DESIGN.lum(b),H_=h?a:b,D=h?b:a;X_.eig=[0,.17,.74,.94,.3].map(v=>K.mix(H_,D,v));if(!h)X_.eig=[3,2,1,0,4].map(j=>X_.eig[j])}return{}},
slide(s,i,X){const r=DESIGN.bau(SL,{src:{x:130,y:986,w:1000},tag:{x:130,y:56,w:900}})(s,i,X),c=ton(i),t=schrift(i);
  r.html=`<div class="ze" style="--bg:${K.css(c)};--ink:${K.css(t)};--mute:${K.css(K.mix(t,c,X_.wild?.05:.13))};--soft:${K.css(K.mix(t,c,X_.wild?.05:.13))};color:${K.css(t)}">${r.html}</div>`;return r},
end:()=>({st:[{}]}),
mount(sec){/* Die Quellen sind die innerste Ebene und haben deren Farben */if(sec.classList.contains('slide')&&sec.querySelector(':scope>.quellen')){const i=sec._n??X_.nf,c=ton(i),t=schrift(i),m=K.css(K.mix(t,c,X_.wild?.05:.13));for(const[k,v]of[['--bg',K.css(c)],['--ink',K.css(t)],['--mute',m],['--soft',m],['--accent',m]])sec.style.setProperty(k,v)}},
layer:()=>({screen:true,init:()=>({k:DESIGN.kette(),q:0,b:new Map(),st:new Map(),ruht:true}),
show(st,S,id,L,i,k,dir,first){if(first||S.k.i<0){S.k.start(i);S.q=0;flow(st,'fahrt',[0],0,()=>{});ziel(S,i,k,true);return 1.4}
  if(i===S.k.i){ziel(S,i,k);return 1}
  S.st.set(S.k.i,S.kk);const s0=S.k.s,i0=S.k.i,n=S.k.geh(i,S.q,1.02);if(n===s0+1&&i!==i0+1&&S.q<s0+.5)S.alt={n,i:i0+1,a:1};const w=Math.abs(n-S.q),d=reduced?0:900+Math.min(3,w)*600;S.ruht=false;ziel(S,i,k,true);flow(st,'fahrt',[n],d,(x,p)=>{S.q=x[0];if(p>=1){S.q=n;S.ruht=true;ordnen(S)}},{ease:FAHRT});return d/1000+.2},
update(st,S,id,L,s,t,T,dt){if(S.alt&&(S.alt.a-=dt/.4)<=0)S.alt=null;if(S.p)S.p.step(dt);for(const b of S.b.values())b.step(dt);setzen(st,S)},paint:malen,
stat(S,id,L,i,k){if(!S.k)Object.assign(S,this.init());S.k.start(i);S.q=0;S.b.clear();S.stand=true;ziel(S,i,k,true)}}),
way(){const w=DESIGN.weg({in:{y:14,d:520},out:{d:240}});return{...w,base:0,
/* Der Text gehört zu seiner Ebene und wird sichtbar, wenn sie groß genug ist. Einzeln eingeblendet wird nur auf einen Klick und am Anfang */
in(e,dl,dir,first){if(first===false)return;w.in(e,first?300+dl:dl,dir)},leave(){},back(){},still(st,e,i,k){DESIGN.act(e,k,true)},step(st,e,k){DESIGN.act(e,k,reduced)}}}}})());
