/* ===== Design "vitrine": ein Ausstellungsstück, um das die Kamera fliegt =====
   Das 3D-Modell steht auf einem Drehteller und füllt das Bild, oft angeschnitten. Folienwechsel = Kameraflug zu einer neuen Ansicht (von oben, ganz nah, von hinten).
   Text hängt mit feinen Linien an Teilen des Modells: Die Linie wächst aus dem Modell, der Text steigt aus der Linie. Der Rand des Drehtellers zeigt Anteile.
   Im Deck: "object": {"obj": "model", "state": {"src": "lib:microscope"}}. Pro Folie optional "obj": {rotY, rotX, zoom, fx, fy, src …} (eigene Ansicht) und pro Punkt oder Karte
   "at": [0…1, 0…1] = Stelle am Modell in der Grundansicht (links oben = 0, 0). Ohne "at" sucht sich jede Linie die nächste sichtbare Stelle.
   Zustand je Klick: Ansicht {ry, rx, z, ox, oy, fx, fy, w, h} und share (Drehteller), split (zweite Ansicht), rods (Messstäbe), pic (Foto an der Wand). */
DESIGN.add('vitrine',(()=>{
const {box,list,shares,value,stepsIn,photo,crop,zeilen}=DESIGN,FLY=K.bez(.5,0,.14,1),RISE=K.bez(.16,.75,.2,1),SINK=K.bez(.6,0,.9,.4),TAU=K.TAU,KEYS=['ry','rx','z','ox','oy','fx','fy','w','h'],BASE={ry:0,rx:14,z:1,ox:0,oy:0,fx:0,fy:0,w:980,h:760};
let X_={};
/* ---------- Beschriftung: Kopf über einer feinen Linie, Text darunter. Die Linie läuft zu einem Teil des Modells ---------- */
/* o: x, w, y (Höhe der Linie), side 'l' = Text steht links vom Modell */
const label=(P,o,head,text,st,at)=>{const j=P.lab.length;P.lab.push({x:o.x,w:o.w,y:o.y,side:o.side,step:(st||{}).step||0,until:(st||{}).until,at});const s=st||{},al=o.al||(o.side==='r'?'l':'l');
  if(head!=null)P.h+=box({x:o.x,y:o.y-(o.hh||170)-14,w:o.w,h:o.hh||170,va:'b',al,max:o.max||64,min:28,g:o.g||'lb',v:head,tag:o.tag||'p',cls:o.cls||'lb',attrs:` data-ln="${j}"`,...s});
  if(text!=null&&text!=='')P.h+=box({x:o.x,y:o.y+18,w:o.w,h:o.th||150,al,max:o.tm||36,min:24,g:o.tg||'lt',v:text,cls:'t',attrs:` data-ln="${j}" data-dn`,...s})};
/* Plätze rund um das Modell, Leserichtung links oben → rechts oben → links unten → rechts unten */
const slots=k=>{const L=k<4?430:420,A=90,B=1830-L,R={1:[[B,480]],2:[[A,430],[B,520]],3:[[A,330],[B,480],[A,760]],4:[[A,320],[B,320],[A,740],[B,740]],5:[[A,270],[B,320],[A,520],[B,740],[A,780]]}[k]||[[A,270],[B,270],[A,520],[B,520],[A,780],[B,780]];return R.map(([x,y])=>({x,y,w:L,side:x<900?'l':'r'}))};
/* Plätze so auf die Stellen am Modell verteilen, dass sich keine Linien kreuzen und alle kurz bleiben */
const seats=(k,ats)=>{const S=slots(k);if(k<2||k>6||!ats.every(Array.isArray))return S;const e=S.map(q=>[q.side==='l'?640:1280,q.y]),a=ats.map(q=>[960+(q[0]-.5)*320,470+(q[1]-.5)*660]);
  const cr=(p,q,r,s)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,s)<0&&d(r,s,p)*d(r,s,q)<0};let best=null,bc=1e12;
  const go=(o,left)=>{if(!left.length){let c=0;for(let i=0;i<k;i++){c+=Math.hypot(e[o[i]][0]-a[i][0],(e[o[i]][1]-a[i][1])*1.6);for(let j=0;j<i;j++)if(cr(e[o[i]],a[i],e[o[j]],a[j]))c+=5000}if(c<bc-1e-6){bc=c;best=o}return}left.forEach((q,i)=>go([...o,q],left.filter((_,j)=>j!==i)))};go([],S.map((_,i)=>i));return best.map(i=>S[i])};
const cap=(s,P,v)=>{const L=v&&v.ox<-.1,m=L&&(v.rods||v.pic),r=L&&!m;if(s.src)P.h+=box({k:'d-src',x:r?960:m?660:110,y:1006,w:850,h:34,max:22,min:16,al:r?'r':'l',v:s.src,dl:500});if(s.tag)P.h+=box({k:'d-tag',x:110,y:44,w:1000,h:40,max:28,min:20,v:s.tag})};
const V=o=>({...BASE,...o});
const SL={
title(s,n,P){if(!n){P.h+=box({x:110,y:s.tag?96:60,w:1700,h:s.sub?330:420,max:132,min:60,va:'m',al:'c',v:s.title,tag:'h1',cls:'h'})+(s.sub?box({x:360,y:s.tag?432:400,w:1200,h:90,max:46,min:28,al:'c',v:s.sub}):'');return{v:[V({ry:-18,rx:16,oy:s.sub?.5:.42,w:1500,h:1080})]}}
  P.h+=box({x:110,y:560,w:840,h:330,max:120,min:56,va:'b',v:s.title,tag:'h2',cls:'h'})+(s.sub?box({x:110,y:910,w:640,h:120,max:52,min:28,v:s.sub}):'');return{v:[V({ry:70+n*50,rx:34,z:2.1,ox:.2,oy:-.14,fy:.12})]}},
text(s,n,P){const pts=list(s.points),k=pts.length,rev=s.build!=='none'&&k>1;
  if(!k){const f=n%2;label(P,{x:f?110:1130,y:s.text?430:560,w:680,side:f?'l':'r',hh:330,max:88,g:'h',tag:'h2',cls:'h',th:420,tm:48},s.title||s.text,s.title&&s.text);return{v:[f?V({ry:-120,rx:22,z:1.75,ox:.24,oy:.04,fy:.1}):V({ry:46,rx:8,z:1.9,ox:-.22,oy:.02,fy:.16})]}}
  const st=i=>rev?{step:i,past:.86}:{},turn=i=>[-26,24,-8,40,10,-40][i%6],at=p=>p&&typeof p==='object'?p.at:null;
  /* Ab vier Punkten wird es rund um das Modell zu voll und zu klein: Dann steht eine Liste daneben, ohne Linien */
  if(k>3){const f=n%2,x=f?1010:110,w=800,y0=s.title?s.text?400:300:180;if(s.title)P.h+=box({x,y:90,w,h:150,max:64,min:38,va:'b',v:s.title,tag:'h2',cls:'h'});if(s.text)P.h+=box({x,y:262,w,h:110,max:40,min:26,v:s.text});
    P.h+=zeilen(pts.map(p=>at(p)?p.text:p),{x,w,y:y0,h:970-y0,row:132,max:52,min:28,rev,past:.86,k:'lb'});return{steps:rev?k-1:0,v:(rev?pts:[0]).map((_,i)=>V({ry:(f?150:-50)+i*16,rx:14,z:1,ox:f?-.24:.24,oy:.02,w:760,h:880}))}}
  if(n%2&&!s.text){/* Spalte neben dem angeschnittenen Modell */const f=n%4===1,x=f?1180:110,w=630,y0=s.title?330:250,g=(960-y0)/Math.max(1,k-1)*(k>1?1:0);if(s.title)P.h+=box({x:f?1180:110,y:60,w,h:150,max:64,min:38,va:'m',v:s.title,tag:'h2',cls:'h'});
    pts.forEach((p,i)=>label(P,{x,y:y0+g*i+(k===1?200:0),w,side:f?'r':'l',hh:Math.min(150,g?g-30:150),max:52},at(p)?p.text:p,null,st(i),at(p)));return{steps:rev?k-1:0,v:(rev?pts:[0]).map((_,i)=>V({ry:(f?120:-60)+i*20,rx:20-i*3,z:1.45+.05*i,ox:f?-.24:.24,oy:.02}))}}
  if(s.title)P.h+=box({x:360,y:s.text?890:910,w:1200,h:s.text?82:110,max:62,min:36,al:'c',va:'m',v:s.title,tag:'h2',cls:'h'});if(s.text)P.h+=box({x:360,y:974,w:1200,h:50,max:36,min:26,al:'c',v:s.text});
  seats(k,pts.map(at)).forEach((q,i)=>label(P,{...q,hh:160,max:52},at(pts[i])?pts[i].text:pts[i],null,st(i),at(pts[i])));return{steps:rev?k-1:0,v:(rev?pts:[0]).map((_,i)=>V({ry:n*70+turn(i),rx:12+(i%3)*4,oy:-.105,w:780,h:670,z:1+.03*i}))}},
number(s,n,P){const q=shares(s),v=value(s),L=s.label||s.title,f=n%2;if(q){if(s.kind&&s.title&&s.label)P.h+=box({x:110,y:70,w:1700,h:100,max:58,min:34,al:'c',va:'m',v:s.title,tag:'h2',cls:'h'});
    P.h+=box({x:f?1110:110,y:s.kind?200:130,w:700,h:290,max:250,min:100,al:f?'r':'l',va:'b',v,tag:'div',cls:'nr'})+(L?box({x:f?1110:110,y:s.kind?500:430,w:600+(f?100:0),h:150,max:48,min:28,al:f?'r':'l',v:L}):'');return{steps:Math.max(q.length-1,stepsIn(v,L)),v:q.map((p,i)=>V({ry:30+i*26,rx:38,ox:f?-.2:.2,oy:.045,w:760,h:720,share:p}))}}
  label(P,{x:f?110:960,y:560,w:850,side:f?'l':'r',hh:380,max:280,g:'n',tag:'div',cls:'nr',th:200,tm:48},v,L);return{steps:stepsIn(v,L),v:[f?V({ry:200,rx:58,z:1.5,ox:.24,oy:.06}):V({ry:-70,rx:6,z:1.8,ox:-.27,oy:.1,fy:.06})]}},
big(s,n,P){const t=s.text||s.title;P.h+=box({x:160,y:60,w:1600,h:500,max:124,min:54,al:'c',va:'m',v:t,tag:'h2',cls:'h'});return{steps:stepsIn(t),v:[V({ry:150+n*80,rx:36,z:1.25,oy:.64,w:1300,h:1000})]}},
quote(s,n,P){const L=String(X_.lang||'de').slice(0,2),Q=PJ._.QM[L]||PJ._.QM.de,t=PJ._.tx(s.quote||s.text),has=/^["„“«]/.test(t.text),f=n%2;P.h+=box({x:f?110:800,y:120,w:1010,h:640,max:88,min:40,va:'b',html:`<p class="q"${t.attrs}>${has?'':Q[0]}${PJ._.md(t.text)}${has?'':Q[1]}</p>`});
  P.lab.push({x:f?110:800,w:1010,y:800,side:f?'l':'r',step:0});if(s.author)P.h+=box({x:f?110:800,y:820,w:1010,h:110,max:44,min:26,v:s.author,attrs:` data-ln="${P.lab.length-1}" data-dn`});return{steps:t.steps,v:[V({ry:f?-150:100,rx:10,z:2.2,ox:f?.36:-.36,oy:.02,fy:.18})]}},
question(s,n,P){const a=!!s.answer;P.h+=box({x:210,y:60,w:1500,h:a?250:330,max:a?88:112,min:48,al:'c',va:'m',v:s.question||s.title,tag:'h2',cls:'h'});if(a)label(P,{x:1200,y:640,w:610,side:'r',hh:270,max:60},s.answer,null,{step:1});
  const v=V({ry:210,rx:70,oy:.17,w:900,h:860});return{steps:a?1:0,v:a?[v,V({ry:330,rx:14,z:1.12,ox:-.17,oy:.19,w:820,h:700})]:[v]}},
compare(s,n,P){const foc=s.build!=='none',cell=(c,i)=>box({x:i?1040:180,y:772,w:700,h:240,al:'c',max:62,min:36,g:'c',k:'cp',dl:i*90,attrs:` data-foc="${i+1}"`,html:`${c.head?`<h3 class="h">${PJ._.md(c.head)}</h3>`:''}${c.text?`<p class="t">${PJ._.md(c.text)}</p>`:''}${list(c.points).length?`<p class="t">${list(c.points).map(p=>PJ._.md(PJ._.tx(p).text)).join(', ')}</p>`:''}`});
  if(s.title)P.h+=box({x:310,y:56,w:1300,h:110,max:60,min:36,al:'c',va:'m',v:s.title,tag:'h2',cls:'h'});P.h+=cell(s.left||{},0)+cell(s.right||{},1);const b=V({ry:-35,rx:12,ox:-.22,oy:-.1,w:620,h:460,split:1});return{steps:foc?2:0,v:foc?[b,{...b,z:1.12,z2:.86,foc:1},{...b,z:.86,z2:1.12,foc:2}]:[b]}},
cards(s,n,P){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),k=C.length||1,all=s.build==='all',turn=i=>[-26,24,-8,40,10,-40][i%6];
  if(k>3){const f=n%2,x=f?1010:110,w=800,y0=s.title?290:120,g=(980-y0)/k;if(s.title)P.h+=box({x,y:90,w,h:150,max:64,min:38,va:'b',v:s.title,tag:'h2',cls:'h'});
    C.forEach((c,i)=>{const o=all?{dl:i*80}:{step:i,past:i<k-1?.86:null};P.h+=box({x,y:Math.round(y0+i*g),w,h:Math.round(g*.46),va:'b',max:48,min:28,g:'lb',v:c.head,tag:'h3',cls:'lb',...o})+box({x,y:Math.round(y0+(i+.48)*g),w,h:Math.round(g*.4),max:36,min:24,g:'lt',v:c.text,cls:'t',...o})});return{steps:all?0:k-1,v:(all?[0]:C).map((_,i)=>V({ry:(f?150:-50)+i*16,rx:14,z:1,ox:f?-.24:.24,oy:.02,w:760,h:880}))}}
  if(s.title)P.h+=box({x:360,y:910,w:1200,h:110,max:62,min:36,al:'c',va:'m',v:s.title,tag:'h2',cls:'h'});
  seats(k,C.map(c=>c.at)).forEach((q,i)=>label(P,{...q,hh:130,max:52,tm:38,g:'lb'},C[i].head,C[i].text,all?{}:{step:i,past:.86},C[i].at));return{steps:all?0:k-1,v:(all?[0]:C).map((_,i)=>V({ry:-60+n*70+turn(i),rx:12+(i%3)*4,oy:s.title?-.105:-.03,w:780,h:s.title?670:760,z:1+.03*i}))}},
chart(s,n,P){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n,P);const B=list(s.bars).slice(0,9),m=B.length||1,A=B.map(b=>list(b.value).map(Number)),ks=Math.max(1,...A.map(v=>v.length)),at=(v,k)=>v[Math.min(k,v.length-1)],max=s.max||Math.max(1e-9,...A.flat()),f=n%2,x0=f?660:110,W=1150,slot=W/m,base=880,H=460,dec=s.dec??Math.max(...A.flat().map(q=>(String(q).split('.')[1]||'').length)),hh=v=>Math.max(4,v/max*H);
  if(s.title)P.h+=box({x:x0,y:60,w:W,h:170,max:62,min:38,va:'t',v:s.title,tag:'h2',cls:'h'});B.forEach((b,i)=>{const L=A[i].map(v=>FORM.num(v,{dec})+(s.suf||''));P.h+=box({x:x0+slot*i,y:0,w:slot+6,h:104,max:60,min:30,g:'v',va:'b',v:L.length>1?{text:L[0],fx:'roll',v:L}:L[0],tag:'div',cls:'nr',dl:i*70,attrs:` data-ys="${Array.from({length:ks},(_,k)=>Math.round(base-hh(at(A[i],k))-122)).join(',')}"`})+box({x:x0+slot*i,y:base+18,w:slot-18,h:90,max:38,min:20,g:'l',v:b.label,dl:80+i*70})});
  return{steps:ks-1,v:Array.from({length:ks},(_,k)=>V({ry:(f?140:-40)+k*24,rx:18,z:1,ox:f?-.3:.31,oy:.06,w:560,h:640,rods:A.map((v,i)=>[x0+slot*i,hh(at(v,k)),B[i].hl?1:0]),base}))}},
image(s,n,P){const src=PJ._.imgSrc(s.img,X_),full=s.fit==='full',f=n%2;if(full){P.h+=`<div class="v-onimg">${s.title?box({x:110,y:650,w:1100,h:210,max:140,min:48,va:'b',v:s.title,tag:'h2',cls:'h'}):''}${s.text?box({x:110,y:876,w:1100,h:110,max:48,min:28,v:s.text}):''}${s.credit?box({k:'d-src',x:110,y:1016,w:1100,h:34,max:22,min:16,v:s.credit}):''}</div>`;return{steps:stepsIn(s.title,s.text),v:[V({ry:60,rx:14,z:1,ox:.33,oy:.16,w:620,h:640,pic:[src,-20,-20,1960,1120,1]})]}}
  const x=f?110:1340;P.h+=(s.title?box({x,y:100,w:470,h:200,max:80,min:36,va:'b',v:s.title,tag:'h2',cls:'h'}):'')+(s.text?box({x,y:324,w:470,h:200,max:40,min:24,v:s.text}):'')+(s.credit?box({k:'d-src',x:f?660:110,y:960,w:1150,h:34,max:22,min:16,v:s.credit}):'');return{steps:stepsIn(s.title,s.text),v:[V({ry:f?-60:35,rx:16,z:1,ox:f?-.34:.33,oy:.23,w:480,h:470,pic:[src,f?660:110,100,1150,830,0]})]}},
custom(s,n,P){P.h+=s.html||'';return{steps:s.steps||0,v:[V({ry:30,rx:20,z:1,ox:.38,oy:.3,w:340,h:340})]}}};
SL.figure=SL.stage=(s,n,P)=>s.text&&!s.title?SL.big(s,n,P):SL.text(s,n,P);
/* ---------- Modell und Ansicht ---------- */
const rgb=o=>{for(const f of['bloomc','haloc','tint','wirec','bg','lc'])if(typeof o[f]==='string'&&o[f])o[f]=K.rgb(o[f]);return o};
/* Ansicht in Werte des 3D-Objekts übersetzen: rx = Blick von oben in Grad, die Grundneigung des Modells ist schon abgezogen */
const cam=(b,v,o)=>{const q=(OBJ.model.views||{})[b.src]||{};return Object.assign({},b,{x:960,y:540,w:1920,h:1080,fade:0,shadow:0,halo:0,spin:0,a:1,rotY:v[0]+(o.rotY||0),rotX:v[1]-(q.rotX||0)+(o.rotX||0),zoom:v[2]*(o.zoom||1),ox:v[3]+(o.ox||0),oy:v[4]+(o.oy||0),fx:v[5]+(o.fx||0),fy:v[6]+(o.fy||0),fitw:v[7],fith:v[8]})};
const vec=v=>KEYS.map(k=>v[k]);
/* Wo hängt die Linie am Modell? Vom Text aus auf die Mitte des Modells zu, erste sichtbare Stelle, ein Stück weiter innen */
function anchor(b,o,v,l){const D=OBJ.model.dims(b.src);if(!D)return null;if(l.at){const c0={...BASE,rx:((OBJ.model.views||{})[b.src]||{}).rotX||0},s0=cam(b,vec(c0),{}),c=OBJ.model.points(s0,0,[[0,0,0],[0,.5,0]]);if(c){const u=Math.abs(c[1][1]-c[0][1])*2,h=OBJ.model.hit(s0,0,960+(l.at[0]-.5)*Math.max(D[0],.2)*u,540+(l.at[1]-.5)*D[1]*u);if(h)return h}}
  const s=cam(b,vec(v),o),m=OBJ.model.points(s,0,[[0,0,0]])[0],x0=l.side==='l'?l.x+l.w:l.x,y0=l.y,tx=K.clamp(m[0],200,1720),ty=y0+(K.clamp(m[1],150,930)-y0)*.55;let first=null;for(let t=.08;t<=1.001;t+=.046){const h=OBJ.model.hit(s,0,x0+(tx-x0)*t,y0+(ty-y0)*t);if(h){if(first)return h;first=h}else if(first)return first}
  if(first)return first;for(let t=.3;t<=1.001;t+=.1){const h=OBJ.model.hit(s,0,x0+(m[0]-x0)*t,y0+(m[1]-y0)*t);if(h)return h}return[0,0,0]}
/* ---------- Text ---------- */
const blocks=el=>[...el.querySelectorAll('.d-b,.q-e,.q-h,.q-f')];
/* Text steigt aus seiner Linie auf (oder sinkt aus ihr herab), der Rand ist weich */
const rise=(e,x)=>{e._u=x;const n=e.classList.contains('d-b')?e.firstElementChild:null,dn=e.dataset.dn!==undefined,q=1-x;if(!n){e.style.opacity=x>=.9999?'':x.toFixed(4);return}const h=Math.min(190,(e._r?e._r.h:120)+16);n.style.translate=q<1e-4?'':`0 ${((dn?-1:1)*h*q).toFixed(2)}px`;const m=q<1e-4?'':`linear-gradient(to ${dn?'bottom':'top'},transparent 0,#000 22px)`;if(e._m!==m){e._m=m;e.style.webkitMaskImage=m;e.style.maskImage=m}n.style.opacity=x>.999?'':K.clamp(x*2.2).toFixed(4)};
const move=(e,to,dur,o)=>{mvOn(e.classList.contains('d-b')?e.firstElementChild:e);return flow(e,'linie',to,dur,x=>rise(e,x[0]),o)};
const lift=(sec,k)=>{for(const e of sec.querySelectorAll('.d-b[data-ys]')){const y=e.dataset.ys.split(',').map(Number),to=y[Math.min(k,y.length-1)];if(e._y===to)continue;const now=e._y==null||sec._still;e._y=to;flow(e,'y',to,now?0:1200,x=>{e.style.top=x[0].toFixed(2)+'px'},{ease:RISE})}};
const focus=(sec,q,now)=>{for(const e of sec.querySelectorAll('.d-b[data-foc]')){const f=(q||{}).foc||0,to=f&&+e.dataset.foc!==f?.78:1;if(e._fo===to)continue;const first=e._fo==null;e._fo=to;glide(e,'dim',{o:to},{duration:first||now?0:700,easing:EZ.in,flat:true})}};
return{
setup(spec){X_=spec;const o=spec.object;if(!o||o.obj!=='model'||!(o.state&&o.state.src))throw new Error('Das Design "vitrine" braucht ein 3D-Modell: "object": {"obj": "model", "state": {"src": "lib:NAME"}}');
  const base=rgb(Object.assign({},OBJ.model.state,{bg:'#CFD5D8',rim:.7},o.state));let cur={};X_.vb=[];X_.lb=[];X_.vo=[];
  /* "obj" pro Folie: src, look und Licht bleiben ab da, eigene Drehungen und Zoom gelten nur für diese Folie */
  spec.slides.forEach((s,i)=>{const L=s.obj?list(s.obj):[{}];X_.vo[i]=[];X_.vb[i]=[];L.forEach(q=>{const{rotY,rotX,zoom,fx,fy,ox,oy,...rest}=q;cur=Object.assign({},cur,rest);X_.vo[i].push({rotY,rotX,zoom,fx,fy,ox,oy});X_.vb[i].push(rgb(Object.assign({},base,cur)))})});return X_},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,P={h:'',lab:[]},r=SL[lay](s,n,P);cap(s,P,r.v[0]);X_.lb[i]=P.lab;const m=Math.max(r.v.length,X_.vo[i].length);return{html:P.h,steps:Math.max(r.steps||0,X_.vo[i].length-1),st:Array.from({length:m},(_,k)=>r.v[Math.min(k,r.v.length-1)])}},
end(X){const i=X.spec.slides.length;X_.vb[i]=[X_.vb[i-1][X_.vb[i-1].length-1]];X_.vo[i]=[{}];X_.lb[i]=[];return{st:[V({ry:-18,rx:20,z:1,ox:.35,oy:.04,w:440,h:560})]}},
mount(sec){sec.querySelectorAll('.d-b[data-ys]').forEach(e=>{if(e._y==null)e.style.top=e.dataset.ys.split(',')[0]+'px'})},
layer:()=>{const at=(L,k)=>L[Math.min(k,L.length-1)],nr=i=>Math.min(i,X_.vb.length-1)/* weitere Quellen-Seiten = erste */,baseOf=(i,k)=>at(X_.vb[nr(i)],k),offOf=(i,k)=>at(X_.vo[nr(i)],k);
/* Stellen am Modell einmal pro Folie bestimmen: für jede Linie in der Ansicht, in der sie erscheint */
const AN=new Map(),anchors=i=>{if(AN.has(i))return AN.get(i);const L=X_.lb[i]||[];if(L.length&&!OBJ.model.dims(baseOf(i,0).src))return null;const A=L.map(l=>anchor(baseOf(i,l.step),offOf(i,l.step),DESIGN.stOf(i,l.step),l));AN.set(i,A);return A};
const vis=(l,k)=>k>=l.step&&(l.until==null||k<l.until);
return{screen:true,
warm(j,f){const s=cam(baseOf(j,0),vec(DESIGN.stOf(j,0)),{});if(OBJ.model.warm(s,f)===false)return false;anchors(j);return true},
init(){return{v:null,o2:.9,z2:1,ln:[],mA:{},mB:{},pics:[],rods:null,sh:null,shA:0,foc:[1,1]}},
show(st,S,id,L,i,k,dir,first,same){const q=DESIGN.stOf(i,k),o=offOf(i,k),to=[...vec(q),q.split?.22:.95,q.z2??1];S.i=i;S.k=k;S.b=baseOf(i,k);S.o=o;
  /* kürzester Weg um das Modell */if(S.v){const a=S.v[0]%360;const d=((to[0]-a+180)%360+360)%360-180;to[0]=a+d;if(st._flow&&st._flow.kam){const c=S.v[0]-a;st._flow.kam.x[0]-=c;S.v[0]-=c}}
  const du=first||reduced?0:same?1250:1750;flow(st,'kam',to,du,x=>{S.v=x.slice()},{ease:FLY});const ov=['rotY','rotX','zoom','ox','oy','fx','fy'].map((f,j)=>o[f]??(f==='zoom'?1:0));flow(st,'eigen',ov,du,x=>{S.w={rotY:x[0],rotX:x[1],zoom:x[2],ox:x[3],oy:x[4],fx:x[5],fy:x[6]}},{ease:FLY});
  /* Linien: alte ziehen sich ins Modell zurück, neue wachsen, sobald die Kamera fast da ist */
  const now=reduced;S.ln.forEach(l=>{const on=l.i===i&&vis(l.l,k);if(on!==l.on){l.on=on;flow(l.o,'f',on?1:0,now?0:on?700:340,x=>{l.f=x[0]},{ease:on?RISE:SINK,dl:on?250:0})}});
  (X_.lb[i]||[]).forEach((l,j)=>{if(vis(l,k)&&!S.ln.some(q=>q.i===i&&q.j===j)){const e={i,j,l,f:0,on:true,o:{isConnected:true}};S.ln.push(e);flow(e.o,'f',1,now?0:760,x=>{e.f=x[0]},{from:0,ease:FLY,dl:first?700:same?300+0*j:950+j*90})}});
  if(q.share!=null){const nw=S.sh==null||S.shA<.02;if(!st._flow||!st._flow.teller)S.sh=0;flow(st,'teller',q.share,now?0:1300,x=>{S.sh=x[0]},{from:nw?0:undefined,ease:FLY,dl:same?120:700});S.sOn=1}else S.sOn=0;
  if(q.rods){S.rods=S.rods&&S.rods.i===i?S.rods:{i,h:q.rods.map(()=>0),f:1,o:{isConnected:true}};S.rods.d=q.rods;S.rods.base=q.base;S.rods.on=1;flow(S.rods.o,'h',q.rods.map(r=>r[1]),now?0:1300,x=>{S.rods.h=x.slice()},{from:S.rods.o._flow?undefined:q.rods.map(()=>0),ease:FLY,dl:same?0:650})}else if(S.rods){S.rods.on=0;flow(S.rods.o,'h',S.rods.h.map(()=>0),now?0:420,x=>{if(S.rods)S.rods.h=x.slice()},{ease:SINK})}
  S.pics.forEach(p=>{p.on=q.pic&&p.key===q.pic[0]+i});if(q.pic&&!S.pics.some(p=>p.on))S.pics.push({key:q.pic[0]+i,p:q.pic,f:0,on:true,t0:first?0:.45});
  S.fo=q.foc||0;return Math.max(du/1000,X_.lb[i]&&X_.lb[i].length?2.1:0)+.05},
update(st,S,id,L,s,t,T,dt){const now=reduced||!dt;S.ln=S.ln.filter(l=>l.on||l.f>0);S.shA=now?S.sOn||0:K.clamp(S.shA+(S.sOn?dt/.4:-dt/.35));if(S.rods&&!S.rods.on&&Math.max(...S.rods.h)<.5)S.rods=null;
  for(const p of S.pics)p.f=now?(p.on?1:0):p.on?(t>p.t0?Math.min(1,p.f+dt/1.1):p.f):Math.max(0,p.f-dt/.6);S.pics=S.pics.filter(p=>p.on||p.f>0);[0,1].forEach(j=>{const to=S.fo&&S.fo!==j+1?.45:1;S.foc[j]=now?to:S.foc[j]+(to-S.foc[j])*(1-Math.exp(-dt*6))});S.dt=dt},
stat(S,id,L,i,k){if(!S.mA)Object.assign(S,this.init());const q=DESIGN.stOf(i,k),o=offOf(i,k);S.i=i;S.k=k;S.b=baseOf(i,k);S.v=[...vec(q),q.split?.22:.95,q.z2??1];S.w=o;S.ln=(X_.lb[i]||[]).map((l,j)=>({i,j,l,f:vis(l,k)?1:0,on:true})).filter(l=>l.f);S.sh=q.share;S.shA=q.share!=null?1:0;S.rods=q.rods?{i,d:q.rods,h:q.rods.map(r=>r[1]),base:q.base,on:1}:null;S.pics=q.pic?[{key:q.pic[0]+i,p:q.pic,f:1,on:true}]:[];S.foc=[1,2].map(j=>q.foc&&q.foc!==j?.45:1);S.dt=0},
paint(g,S,L,t,T,stat){if(!S.v)return;const C=S.c||(S.c={ink:DESIGN.col('--ink'),ac:DESIGN.col('--accent'),bg:DESIGN.col('--bg'),tl:DESIGN.col('--teller','#DEE3E5'),soft:DESIGN.col('--soft')}),css=K.css,sway=stat||reduced?0:Math.sin(T*.32)*2.4;
  /* Foto an der Wand, geht wie ein Rollo von oben auf */
  for(const p of S.pics){const[src,x,y,w,h,full]=p.p,q=photo(src),e=K.eio(p.f),H=h*e;if(H<1)continue;g.save();if(!full){g.globalAlpha=.16;g.fillStyle='#000';g.fillRect(x+10,y+14,w,H);g.globalAlpha=1}g.beginPath();g.rect(x,p.on||full?y:y+h-H,w,H);g.clip();g.fillStyle=css(C.soft);g.fillRect(x,y,w,h);if(q.ok)g.drawImage(q.im,...crop(q,w,h),x,y,w,h);
    if(full){const G=g.createLinearGradient(0,1080,0,480);G.addColorStop(0,'rgba(0,0,0,.76)');G.addColorStop(.5,'rgba(0,0,0,.42)');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(0,480,1920,600)}g.restore()}
  /* Messstäbe */
  if(S.rods){const{d,h,base}=S.rods;g.lineCap='butt';d.forEach(([x,,hl],j)=>{const H=h[j]||0;if(H<.3)return;g.fillStyle=css(hl?C.ac:C.ink);g.fillRect(x,base-H,hl?30:14,H)});const f=K.clamp(Math.max(...h)/30);g.globalAlpha=f;g.fillStyle=css(C.ink);g.fillRect(d[0][0],base,1130*f,3);g.globalAlpha=1}
  const one=(s,mem,al,share,shA)=>{const D=OBJ.model.dims(s.src);if(!D){OBJ.model.draw(g,s,0,{t:stat?60:t,dt:0,k:0,i:S.i,stat,mem,L,to:s,spin:sway});return}
    /* Drehteller: Punkte im Raum, deshalb dreht und kippt er mit der Kamera */
    const R=.5*Math.hypot(D[0],D[2])*1.16+.06,y=-D[1]/2-.004,N=72,ring=r=>OBJ.model.points(s,sway,Array.from({length:N+1},(_,j)=>{const a=j/N*TAU;return[Math.sin(a)*r,y,Math.cos(a)*r]})),A=ring(R),B=ring(R*1.13);if(A){g.save();g.globalAlpha=al;const path=(P,c)=>{g.fillStyle=c;g.beginPath();P.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
      path(B.map(p=>[p[0],p[1]+7]),css(K.mix(C.bg,C.ink,.2)));path(B,css(K.mix(C.tl,C.bg,.35)));path(A,css(C.tl));
      const band=(a,b,c)=>{const m=Math.max(2,Math.ceil((b-a)*N)),pt=r=>OBJ.model.points(s,sway,Array.from({length:m+1},(_,j)=>{const w=(a+(b-a)*j/m)*TAU;return[Math.sin(w)*r,y,Math.cos(w)*r]})),P=pt(R*1.005),Q=pt(R*1.125);g.fillStyle=c;g.beginPath();P.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));Q.reverse().forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fill()};
      if(shA>.004){g.globalAlpha=al*shA*.22;band(0,1,css(C.ink));g.globalAlpha=al*shA;if(share>.05)band(0,Math.min(1,share/100),css(C.ac))}
      g.globalAlpha=al*.5*(1-shA);g.strokeStyle=css(C.ink);g.lineWidth=2;g.beginPath();const I=ring(R*1.035),O=ring(R*1.095);for(let j=0;j<N;j+=2){g.moveTo(I[j][0],I[j][1]);g.lineTo(O[j][0],O[j][1])}g.stroke();
      /* Schatten auf dem Teller */const c=OBJ.model.points(s,sway,[[0,y,0],[R*.62,y,0],[0,y,R*.62],[0,y,-R*.62]]),rx=Math.max(8,Math.hypot(c[2][0]-c[0][0],c[1][0]-c[0][0])),ry=Math.max(2,Math.abs(c[2][1]-c[3][1])/2);g.globalAlpha=al;g.translate(c[0][0],c[0][1]);g.scale(rx*1.25,ry*1.25);K.glow(g,0,0,1,[10,16,20],.5,1);g.restore()}
    g.save();g.globalAlpha=1;OBJ.model.draw(g,{...s,a:al},stat?0:T,{t:stat?60:Math.max(.2,t),dt:stat?0:S.dt||0,k:0,i:S.i,stat,mem,L,to:{...s,a:al},spin:sway});g.restore();g.globalAlpha=1};
  const v=S.v,A=cam(S.b,v,S.w||{}),o2=v[9];if(o2<.9){const w=v.slice();w[0]+=150;w[2]=v[2]/(S.zA||1);w[3]=o2;w[2]=v[10];one(cam(S.b,w,S.w||{}),S.mB,S.foc[1],null,0)}
  one(A,S.mA,S.foc[0],S.sh||0,S.shA);
  /* Linien zum Text */
  g.lineJoin='round';for(const l of S.ln){if(l.f<=.002)continue;const P=anchors(l.i);if(!P||!P[l.j])continue;const p=OBJ.model.points(A,sway,[P[l.j]])[0],q=l.l,x0=q.side==='l'?q.x+q.w:q.x,x1=q.side==='l'?q.x:q.x+q.w,a=Math.hypot(x0-p[0],q.y-p[1]),b=q.w,f=l.f*(a+b),u=Math.min(1,f/a),w=K.clamp((f-a)/b);
    g.strokeStyle=css(C.ink);g.lineWidth=2.6;g.lineCap='butt';g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+(x0-p[0])*u,p[1]+(q.y-p[1])*u);if(w>0)g.lineTo(x0+(x1-x0)*w,q.y);g.stroke();
    const r=11*K.clamp(l.f*5);g.fillStyle='#fff';g.beginPath();g.arc(p[0],p[1],r+3.5,0,TAU);g.fill();g.fillStyle=css(C.ac);g.beginPath();g.arc(p[0],p[1],r,0,TAU);g.fill()}}}},
way:()=>({base:720,
in(e,dl,dir,first){const F=e._flow&&e._flow.linie,ln=e.dataset.ln!==undefined;move(e,1,first?1100:820,{from:F&&F.on?undefined:0,dl:first?dl*.6+(ln?700:0):dl+(ln?first===undefined?420:640:0),ease:RISE})},
out(e){move(e,0,300,{ease:SINK,done(){fade(e,false,0,0)}})},
leave(st,el){const B=blocks(el).filter(e=>opNow(e)>.01);let n=B.length+1;const end=()=>{if(--n<=0&&el._out)el.remove()};B.forEach(e=>move(e,0,330,{ease:SINK,done:end}));[...el.children].forEach(c=>{if(!c.matches('.d-b,.quellen,.v-onimg'))glide(c,'sec',{o:0},{duration:330,flat:true})});setTimeout(end,420)},
back(st,old,el){blocks(el).forEach(e=>{if((e._u??1)<1)move(e,1,620,{ease:RISE})});[...el.children].forEach(c=>{if(!c.matches('.d-b,.quellen,.v-onimg'))glide(c,'sec',{},{duration:400,flat:true})})},
still(st,el,i,k){el._still=true;lift(el,k);focus(el,DESIGN.stOf(i,k),true);el._still=false},
step(st,el,k){lift(el,k);focus(el,DESIGN.stOf(el._i,k))}})
}})());
