/* ===== Design "tiefenfahrt": ein hohes Bild, es geht nur nach unten =====
   Die ganze Präsentation ist EIN Bild aus Schichten. Jede Folie liegt tiefer als die vorige, jede Schicht ist dunkler. Es gibt keinen Folienwechsel: Die Kamera fährt am Lot hinab,
   der Text liegt fest in seiner Schicht. Am Lot hängt ein Licht: Auf einen Klick sinkt es zum nächsten Punkt und macht ihn sichtbar. Zum Schluss (Quellen) geht es in einem Zug wieder nach oben.
   Mit "wild": true große Schrift, Schwebteilchen und ein dickes Lot, sonst ist alles kleiner und das Wasser leer.
   Im Deck: "depth": {"unit": " m", "world": "meer" | "erde"} und pro Folie "depth": 200 (oder ein Wert pro Klick, auch Text wie "Bronzezeit"). Die Zahl läuft beim Hinabfahren mit.
   3D-Modelle sind einzelne Fundstücke: "obj": {"src": "lib:shell"} auf der Folie, die sie braucht.
   Zustand je Klick: lx = Lage des Lots auf dem Bildschirm, ly = Höhe des Lichts in der Folie, dp = Tiefe, bars = Balken, die von einer Kante hängen, tube = Anteil im Bohrrohr, img = Fotoschicht. */
DESIGN.add('tiefenfahrt',(()=>{
const {box,list,num,shares,value,stepsIn,photo,crop,onto}=DESIGN,STEP=1560,RIDE=K.bez(.5,0,.14,1),DROP=K.bez(.4,.05,.2,1),SHINE=K.bez(.2,.6,.2,1),INK=[11,40,54],PAP=[244,251,250];
const WORLD={meer:['#DDEFEA','#9AD3CD','#4FA9B0','#1C6F86','#114A67','#0B2F4A','#071D33','#040F1F'],erde:['#E3EDE8','#D3A95F','#BE7538','#944A2E','#6B3034','#472540','#2B1B39','#150F23']};
const G_=(laut,ruhig)=>X_.wild?laut:ruhig;let W0=null,X_={};
/* ---------- Folien: alle Kästen in Bildschirm-Koordinaten der Station ---------- */
/* Seite wechseln: Text rechts vom Lot, dann links. Auf der anderen Seite steht die Tiefe oder das Fundstück */
const sideOf=(s,X)=>{const r=(X.sd=!X.sd),find=!!s.obj,off=find?900:X.dep?600:330,lx=r?off:1920-off;return{r,lx,x:r?lx+96:110,w:r?1810-lx-96:lx-96-110,al:r?'l':'r'}};
/* Breite Vorlagen: schmaler Rand neben dem Lot, mit Tiefenangabe etwas breiter */
const wide=(X,m)=>{const r=(X.sd=!X.sd),e=X.dep?Math.max(m,470):m;return{r,lx:r?e:1920-e,b:{x:r?e+106:110,w:1920-e-216,al:r?'l':'r'}}};
const src=(s,d)=>s.src?box({k:'d-src',x:d?d.x:110,y:1010,w:d?d.w:1700,h:36,max:24,min:18,al:d?d.al:'l',v:s.src}):'';
const tag=(s,d)=>s.tag?box({k:'d-tag',x:d?d.x:110,y:56,w:d?d.w:1500,h:40,max:28,min:20,al:d?d.al:'l',v:s.tag}):'';
const SL={
title(s,n,X,i){if(!i)return{surface:690,html:box({x:110,y:s.tag?110:70,w:X.dep?1300:1450,h:s.tag?510:550,max:G_(330,170),min:70,va:'b',v:s.title,tag:'h1',cls:'h'})+tag(s)+(s.sub?box({x:110,y:770,w:1450,h:190,max:G_(72,50),min:30,v:s.sub,attrs:' data-below'}):''),steps:stepsIn(s.title,s.sub),st:[{lx:X.dep?1540:1720,ly:690}]};
  const{lx,b}=wide(X,250);return{steps:stepsIn(s.title,s.sub),html:tag(s,b)+box({...b,y:130,h:560,max:G_(300,150),min:64,va:'b',v:s.title,tag:'h2',cls:'h'})+(s.sub?box({...b,y:740,h:200,max:G_(68,50),min:30,v:s.sub}):''),st:[{lx,ly:716}]}},
number(s,n,X){const d=sideOf(s,X),q=shares(s);if(q){d.w-=44;if(d.r)d.x+=44}const v=value(s),L=s.label||s.title,up=s.kind&&s.title&&s.label;return{steps:Math.max((q||[]).length-1,stepsIn(v,L)),
  html:(up?box({...d,y:110,h:130,max:G_(80,56),min:34,v:s.title,tag:'h2',cls:'h'}):'')+box({...d,y:250,h:340,max:G_(q?400:380,270),min:100,va:'b',v,tag:'div',cls:'nr'})+(L?box({...d,y:640,h:250,max:G_(68,50),min:30,v:L}):'')+src(s,d),
  st:q?q.map(p=>({lx:d.lx,ly:130+8*p,tube:p})):[{lx:d.lx,ly:560}]}},
text(s,n,X){const d=sideOf(s,X),P=list(s.points),k=P.length,rev=s.build!=='none'&&k>1;let y=100;let h='';if(s.title){const H=k?(s.text?190:240):360;h+=box({...d,y,h:H,max:k?G_(130,76):G_(170,104),min:44,va:'b',v:s.title,tag:'h2',cls:'h'});y+=H+30}
  if(s.text){const H=k?160:980-y;h+=box({...d,y,h:H,max:k?G_(46,40):G_(66,52),min:28,v:s.text,cls:k?'t':'t ink'});y+=H+20}const g=k?(985-y)/k:0,cy=i=>y+g*(i+.5);
  P.forEach((p,i)=>{h+=box({...d,y:y+g*i,h:g,max:G_(108,60),min:32,va:'m',g:'p',v:p,cls:'pt',...(rev?{step:i,past:.8,dl:i?330:200}:{})})});
  return{html:h+src(s,d),steps:Math.max(rev?k-1:0,stepsIn(s.title,s.text,P)),st:(rev?P:[0]).map((_,i)=>({lx:d.lx,ly:k?cy(rev?i:k-1):s.title&&s.text?540:y+60}))}},
big(s,n,X){const{lx,b}=wide(X,250),t=s.text||s.title;return{steps:stepsIn(t),html:box({...b,y:130,h:820,max:G_(230,140),min:56,va:'m',v:t,tag:'h2',cls:'h'}),st:[{lx,ly:540}]}},
quote(s,n,X){const d=sideOf({...s,obj:s.obj},X),lx=d.r?Math.min(d.lx,460):Math.max(d.lx,1460),b=s.obj?d:{x:d.r?lx+96:110,w:d.r?1810-lx-96:lx-206,al:d.al},L=String(X_.lang||'de').slice(0,2),Q=PJ._.QM[L]||PJ._.QM.de,t=PJ._.tx(s.quote||s.text),has=/^["„“«]/.test(t.text);
  return{steps:t.steps,html:box({...b,y:130,h:660,max:G_(136,96),min:40,va:'m',html:`<p class="q"${t.attrs}>${has?'':Q[0]}${PJ._.md(t.text)}${has?'':Q[1]}</p>`})+(s.author?box({...b,y:830,h:110,max:44,min:26,v:s.author}):'')+src(s,b),st:[{lx:s.obj?d.lx:lx,ly:856}]}},
question(s,n,X){const{lx,b}=wide(X,330),a=!!s.answer;return{steps:a?1:0,html:box({...b,y:110,h:a?430:780,max:G_(190,a?92:130),min:50,va:a?'t':'m',v:s.question||s.title,tag:'h2',cls:'h'})+(a?box({...b,y:640,h:330,max:G_(104,62),min:34,va:'m',v:s.answer,cls:'pt',step:1,dl:420}):'')+src(s,b),st:a?[{lx,ly:300},{lx,ly:805}]:[{lx,ly:500}]}},
compare(s){const foc=s.build!=='none',cell=(c,i)=>box({x:i?1040:180,y:250,w:700,h:690,al:i?'l':'r',va:'m',max:G_(120,66),min:40,g:'c',k:'cp',attrs:` data-foc="${i+1}"`,html:`${c.head?`<h3 class="h">${PJ._.md(c.head)}</h3>`:''}${c.text?`<p class="t">${PJ._.md(c.text)}</p>`:''}${list(c.points).map(p=>`<p class="t">${PJ._.md(PJ._.tx(p).text)}</p>`).join('')}`});
  return{html:(s.title?box({k:'pl',x:310,y:80,w:1300,h:130,max:G_(88,66),min:38,al:'c',v:s.title,tag:'h2',cls:'h'}):'')+cell(s.left||{},0)+cell(s.right||{},1),steps:foc?2:0,st:foc?[{lx:960,ly:595,foc:0},{lx:1050,ly:595,foc:1},{lx:870,ly:595,foc:2}]:[{lx:960,ly:595,foc:0}]}},
cards(s){const C=list(s.cards).slice(0,5).map(c=>typeof c==='string'?{head:c}:c),n=C.length||1,all=s.build==='all',y0=s.title?260:110,g=(990-y0)/n,lx=790,cy=i=>y0+g*(i+.5),st=i=>all?{}:{step:i,past:.8,dl:i?330:200};
  return{steps:all?0:n-1,html:(s.title?box({k:'pl',x:140,y:80,w:1300,h:130,max:G_(92,66),min:38,al:'c',v:s.title,tag:'h2',cls:'h',attrs:' data-pl="790"'}):'')+C.map((c,i)=>(c.head?box({x:110,y:y0+g*i+12,w:lx-196,h:g-24,max:G_(104,60),min:34,g:'h',al:'r',va:'m',v:c.head,tag:'h3',cls:'h',...st(i)}):'')+(c.text?box({x:lx+86,y:y0+g*i+12,w:1810-lx-86,h:g-24,max:G_(56,42),min:26,g:'t',va:'m',v:c.text,cls:'t ink',...st(i)}):'')).join(''),st:(all?[0]:C).map((_,i)=>({lx,ly:cy(all?n-1:i)}))}},
chart(s,n,X){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n,X);const B=list(s.bars).slice(0,10),m=B.length||1,V=B.map(b=>list(b.value).map(Number)),ks=Math.max(1,...V.map(v=>v.length)),at=(v,k)=>v[Math.min(k,v.length-1)],max=s.max||Math.max(1e-9,...V.flat()),x0=330,slot=(1810-x0)/m,bw=Math.min(G_(210,130),slot*.62),top=330,H=520,dec=s.dec??Math.max(...V.flat().map(q=>(String(q).split('.')[1]||'').length)),hl=B.findIndex(b=>b.hl);
  const tip=(v)=>top+Math.max(8,v/max*H),big=V.map(v=>at(v,0)),lead=hl>=0?hl:big.indexOf(Math.max(...big));
  return{steps:ks-1,html:(s.title?box({x:x0,y:70,w:1810-x0,h:140,max:G_(96,66),min:40,va:'m',v:s.title,tag:'h2',cls:'h'}):'')+B.map((b,i)=>{const L=V[i].map(v=>FORM.num(v,{dec})+(s.suf||''));return box({x:x0+slot*i,y:236,w:slot,h:76,max:44,min:22,g:'l',al:'c',va:'b',v:b.label})+box({x:x0+slot*i-12,y:0,w:slot+24,h:100,max:G_(84,60),min:28,g:'v',al:'c',v:L.length>1?{text:L[0],fx:'roll',v:L}:L[0],tag:'div',cls:'nr',attrs:` data-ys="${Array.from({length:ks},(_,k)=>Math.round(tip(at(V[i],k))+18)).join(',')}"`})}).join('')+src(s),
  st:Array.from({length:ks},(_,k)=>({lx:180,ly:tip(at(V[lead],k)),top,bars:V.map((v,i)=>[x0+slot*(i+.5)-bw/2,bw,tip(at(v,k))-top,B[i].hl?1:0])}))}},
image(s,n,X){const key=PJ._.imgSrc(s.img,X_),full=s.fit==='full';if(full)return{on:1,steps:stepsIn(s.title,s.text),html:`<div class="z-onimg">${s.title?box({x:110,y:600,w:1400,h:230,max:G_(150,104),min:44,va:'b',v:s.title,tag:'h2',cls:'h'}):''}${s.text?box({x:110,y:850,w:1400,h:120,max:50,min:28,v:s.text}):''}${s.credit?box({k:'d-src',x:110,y:1010,w:1400,h:34,max:22,min:16,v:s.credit}):''}</div>`,st:[{lx:1480,ly:470,img:{src:key,y0:-240,y1:1320,full:1}}]};
  const{lx,b}=wide(X,250);return{steps:stepsIn(s.title,s.text),html:(s.title?box({...b,y:764,h:120,max:G_(92,64),min:38,va:'m',v:s.title,tag:'h2',cls:'h'}):'')+(s.text?box({...b,y:890,h:100,max:46,min:26,v:s.text}):'')+(s.credit?box({k:'d-src',...b,y:1014,h:34,max:22,min:16,v:s.credit}):''),st:[{lx,ly:824,img:{src:key,y0:-60,y1:720}}]}},
custom(s){return{html:s.html||'',steps:s.steps||0,st:[{lx:1840,ly:900}]}}};
SL.figure=SL.stage=(s,n,X,i)=>s.text&&!s.title?SL.big({text:s.text,obj:s.obj},n,X,i):SL.text(s,n,X,i);
/* ---------- Welt ---------- */
const ramp=(C,u)=>{u=K.clamp(u)*(C.length-1);const i=Math.min(C.length-2,u|0);return K.mix(C[i],C[i+1],u-i)};
function world(spec){const n=spec.slides.length,cs=getComputedStyle(document.documentElement),own=(spec.depth||{}).world;let C=(WORLD[own]||WORLD.meer).map(K.rgb),ink=INK,pap=PAP;
  /* Farben aus einem Style: vom hellen zum dunklen Ton des Styles */
  if(spec.style&&!own){const g=v=>K.rgb(cs.getPropertyValue(v).trim()),a=g('--bg'),b=g('--ink'),hell=DESIGN.lum(a)>DESIGN.lum(b)?a:b,dunkel=hell===a?b:a;C=[K.mix(hell,[255,255,255],.35),hell,K.mix(hell,dunkel,.35),K.mix(hell,dunkel,.66),K.mix(hell,dunkel,.84),dunkel,K.mix(dunkel,[0,0,0],.4),K.mix(dunkel,[0,0,0],.65)];ink=K.mix(dunkel,[0,0,0],.2);pap=K.mix(hell,[255,255,255],.6)}
  const sky=C[0],rest=C.slice(1),roh=i=>ramp(rest,n<2?.2:.02+.98*i/(n-1)),txt=c=>onto(c,ink,pap),Y=i=>i*STEP,TN=[];
  /* Mittlere Töne sind für dunkle und helle Schrift gleich schlecht lesbar. Ruhig: heller oder dunkler, bis die Schrift klar steht */
  const tone=i=>{if(X_.wild)return roh(i);const j=K.clamp(i,0,Math.max(0,n-1));if(TN[j])return TN[j];let c=roh(j);const t=txt(c),z=DESIGN.lum(t)<DESIGN.lum(c)?[255,255,255]:[0,0,0];for(let m=0;m<24&&DESIGN.contrast(c,t)<8;m++)c=K.mix(c,z,.05);return TN[j]=c};
  return{sky,tone,txt,Y,n,sea:own!=='erde',ink,pap}}
/* Grenzen zwischen den Schichten: über jeder liegt die hellere, dazwischen dünne Bänder */
function bounds(W,surf){const B=[];B.push({y:surf??-420,c:W.tone(0),a:26,p:0});
  /* In jeder Schicht noch feinere Lagen, die zur nächsten Schicht hin dunkler werden, aber nur so weit, dass der Text gut lesbar bleibt */
  const fein=i=>{const a=W.tone(i),b=i<W.n-1?W.tone(i+1):K.mix(a,[0,0,0],.4),t=W.txt(a);[[310,.16],[640,.32],[925,.48]].forEach(([y,f],j)=>{if(!i&&surf!=null&&y<surf+150)return;let c=K.mix(a,b,f);while(f>.02&&DESIGN.contrast(c,t)<Math.min(G_(5,7),DESIGN.contrast(a,t)))c=K.mix(a,b,f*=.7);if(DESIGN.contrast(c,a)<1.035)c=K.mix(c,DESIGN.contrast(t,[0,0,0])>10?[0,0,0]:[255,255,255],.045);B.push({y:W.Y(i)+y+((i*53+j*31)%70)-35,c,a:16+(i*7+j*5)%18,p:i*2.3+j*1.9})})};
  fein(0);for(let i=1;i<W.n;i++){const y=W.Y(i)-240,a=W.tone(i-1),b=W.tone(i);B.push({y:y-150,c:K.mix(a,b,.6),a:20+(i*7)%16,p:i*1.7},{y:y-70,c:K.mix(a,b,.8),a:24+(i*11)%18,p:i*2.9+1},{y,c:b,a:30+(i*5)%20,p:i*4.1+2});fein(i)}return B}
const wave=(x,b)=>b.y+b.a*(.62*Math.sin(x*.0031+b.p)+.38*Math.sin(x*.0079+b.p*2.3));
/* kleine Einschlüsse in den Schichten: Schwebteilchen im Wasser, Steine in der Erde */
function bits(W){if(!X_.wild)return[];const r=K.rng(23),L=[];for(let i=0;i<W.n;i++)for(let j=0;j<58;j++){const z=r();L.push({x:(r()*3400|0)-1700,y:W.Y(i)-260+r()*STEP,r:W.sea?1.6+z*z*5:4+z*z*20,q:.45+r()*.4,rot:r()*3,c:W.txt(W.tone(i)),a:W.sea?.16+.3*r():.05+.06*r(),z:i===0?1:0,p:.86+r()*.28})}return L}
/* ---------- Text und Licht ---------- */
const texts=el=>[...el.querySelectorAll('.d-b')];
/* Licht: Ein weicher Kreis geht vom Lot aus und macht den Text sichtbar */
/* Weite des Lichts nach der wirklichen Breite des Textes, sonst rast es bei kurzen Zeilen über sie hinweg */
const breit=e=>{if(e._bw)return e._bw;const r=document.createRange();r.selectNodeContents(e);const w=r.getBoundingClientRect().width/(e.getBoundingClientRect().width||1)*e.offsetWidth;return e._bw=Math.min(e.offsetWidth,w||e.offsetWidth)};
const shine=(e,x,ox)=>{e._l=x;let v='';if(x<.9999){const R=Math.hypot(breit(e)+90,e.offsetHeight/2)+250,r=x*R;v=`radial-gradient(circle at ${ox}px 50%,#000 ${Math.max(0,r-240).toFixed(1)}px,transparent ${Math.max(.1,r).toFixed(1)}px)`}e.style.webkitMaskImage=v;e.style.maskImage=v};
const light=(e,to,dur,o)=>{const ox=e.style.textAlign==='right'?e.offsetWidth+90:-90;return flow(e,'licht',to,dur,x=>shine(e,x[0],ox),o)};
const lift=(sec,k)=>{for(const e of sec.querySelectorAll('.d-b[data-ys]')){const y=e.dataset.ys.split(',').map(Number),to=y[Math.min(k,y.length-1)];if(e._y===to)continue;const now=e._y==null||sec._still;e._y=to;flow(e,'y',to,now?0:1200,x=>{e.style.top=x[0].toFixed(2)+'px'},{ease:DROP})}};
const focus=(sec,q,now)=>{for(const e of sec.querySelectorAll('.d-b[data-foc]')){const f=q.foc||0,to=f&&+e.dataset.foc!==f?.8:1;if(e._fo===to)continue;const first=e._fo==null;e._fo=to;glide(e.firstElementChild,'dim',{o:to},{duration:first||now?0:700,easing:EZ.in,flat:true})}};
/* Folien an ihre Stelle im hohen Bild setzen. Jeder Block hängt ein wenig nach, solange die Kamera fährt */
function seat(st,S){for(const el of st.querySelectorAll(':scope>.slide')){const i=el._i;if(i===undefined)continue;const y=X_.W.Y(i>=X_.W.n?X_.W.n-1-i:i)-S.y,x=S.lx-X_.home[i];if(el._out&&Math.abs(y)>1200){el.remove();continue}
    const t=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`;if(el._t!==t){el._t=t;el.style.transform=Math.abs(x)+Math.abs(y)<.004?'':t}
    const v=K.clamp(S.vy,-5200,5200);(el._tb||(el._tb=texts(el))).forEach((e,j)=>{const d=v*(.006+.007*(j%4)),z=Math.abs(d)<.01?'':`translateY(${d.toFixed(2)}px)`;if(e._d!==z){e._d=z;e.style.transform=z}})}}
const numOf=v=>typeof v==='number'?v:null;
const model=(s,i,W,l,r)=>{const lib=OBJ.model;if(!s.obj||!lib)return null;const o=Object.assign({},lib.state,{shadow:.35},X_.object&&X_.object.state,[].concat(s.obj)[0]),c=W.tone(i),q=Object.assign(o,{x:r?l/2-10:(l+1920)/2+10,y:o.y===540?X_.dep?440:520:o.y,w:Math.min(880,(r?l:1920-l)-60),h:X_.dep?760:880,a:1,bg:c});for(const f of['bloomc','haloc','tint','wirec'])if(typeof q[f]==='string'&&q[f])q[f]=K.rgb(q[f]);if(typeof q.lc==='string'&&q.lc)q.lc=K.rgb(q.lc);return q};
return{
setup(spec){X_=spec;const D=spec.depth;X_.dep=spec.slides.some(s=>s.depth!=null);W0=world(spec);X_.W=W0;X_.home=[];X_.find=[];X_.sd=false;return X_},
slide(s,i,X){const W=W0,lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n,X,i),c=r.surface?W.sky:W.tone(i),t=W.txt(c),dp=list(s.depth);
  X_.home[i]=r.st[0].lx;if(r.surface)X_.surf=r.surface;X_.find[i]=model(s,i,W,r.st[0].lx,r.st[0].lx<960);
  const vars=(c,t)=>`--bg:${K.css(c)};--ink:${K.css(t)};--mute:${K.css(K.mix(t,c,.1))};--soft:${K.css(K.mix(t,c,G_(.36,.14)))}`,b=W.tone(0);
  /* Neben einem Fundstück hängt das Licht tief, damit die Zahl darunter Platz hat */if(s.obj&&dp.length)r.st=r.st.map(q=>({...q,ly:Math.max(q.ly,930)}));
  if(dp.length)r.st=r.st.length<dp.length?dp.map((_,j)=>r.st[Math.min(j,r.st.length-1)]):r.st;
  return{html:`<div class="z-w" style="${vars(c,t)}">${(r.html||'').replace(/ data-below/g,` data-below style2="${vars(b,W.txt(b))}"`)}</div>`,steps:Math.max(r.steps||0,dp.length-1),st:r.st.map((q,j)=>({...q,i,dp:dp.length?dp[Math.min(j,dp.length-1)]:null,/* Steht dieselbe Zahl schon groß da, fällt sie neben dem Licht weg */hide:lay==='number'&&dp.length&&num(s.value)===dp[0]?1:0}))}},
/* Quellen: über der Oberfläche, weitere Quellen-Seiten noch ein Stück höher */
end(X){for(let j=0;j<12;j++)X_.home[W0.n+j]=1812;return{st:[{lx:1812,ly:860,i:W0.n,dp:null}]}},
mount(sec){sec.querySelectorAll('[style2]').forEach(e=>{e.style.cssText+=';'+e.getAttribute('style2');e.removeAttribute('style2')});sec.querySelectorAll('.d-b[data-pl]').forEach(e=>{e.style.left=+e.dataset.pl-e.offsetWidth/2+'px'});sec.querySelectorAll('.d-b[data-ys]').forEach(e=>{if(e._y==null)e.style.top=e.dataset.ys.split(',')[0]+'px'})},
layer:()=>{const Yof=i=>W0.Y(i>=W0.n?W0.n-1-i:i);return{screen:true,
warm(j,f){const o=X_.find[j];return!o||OBJ.model.warm(o,f)},
init(){return{y:0,lx:0,ly:0,vy:0,dp:0,B:bounds(W0,X_.surf),bits:bits(W0),lab:[],mem:{},bars:{},tube:{},f:{}}},
show(st,S,id,L,i,k,dir,first,same,T){const q=DESIGN.stOf(i,k),Y=Yof(i),far=Math.abs(Y-S.y),du=first||reduced?0:same?900:Math.min(3500,1250+far/STEP*480),E=same?DROP:RIDE;S.i=i;S.q=q;
  flow(st,'kamera',[Y,q.lx],du,x=>{S.y=x[0];S.lx=x[1]},{ease:E});flow(st,'lot',[Y+q.ly],first?0:du+(same?0:120),x=>{S.ly=x[0]},{ease:E});
  /* Tiefe: Zahl läuft mit, Text blendet über */
  const v=numOf(q.dp),cur=S.lab.find(l=>l.to);if(q.dp==null){if(cur)cur.to=0}else if(cur&&v!=null&&cur.num!=null){flow(st,'tiefe',[v],du,x=>{cur.num=x[0]},{ease:E});cur.end=v}else{if(!cur||cur.t!==String(q.dp)){if(cur)cur.to=0;S.lab.push({num:v,end:v,t:String(q.dp),a:first?1:0,to:1});if(v!=null)flow(st,'tiefe',[v],0,()=>{})}}
  S.side=q.lx<960||q.lx===960?1:-1;if(first)S.sd=S.side;
  if(q.bars){const b=S.bars[i]||(S.bars[i]={h:q.bars.map(()=>0)});flow(b,'h',q.bars.map(z=>z[2]),0,()=>{});const o={isConnected:true};b.o=b.o||o;flow(b.o,'h',q.bars.map(z=>z[2]),reduced?0:same?1200:1500,x=>{b.h=x.slice()},{from:b.o._flow?undefined:q.bars.map(()=>0),dl:same?0:first?500:du*.62,ease:DROP})}
  if(q.tube!=null){const b=S.tube[i]||(S.tube[i]={v:0});b.o=b.o||{isConnected:true};flow(b.o,'v',[q.tube],reduced?0:same?1100:1400,x=>{b.v=x[0]},{from:b.o._flow?undefined:[0],dl:same?0:first?500:du*.6,ease:DROP})}
  return du/1000+.1},
update(st,S,id,L,s,t,T,dt){const now=reduced||!dt;S.vy=dt&&S.py!=null?(S.y-S.py)/dt:0;S.py=S.y;S.sd=now?S.side:(S.sd??0)+(S.side-(S.sd??0))*(1-Math.exp(-dt*5));if(Math.abs(S.sd-S.side)<.004)S.sd=S.side;for(const l of S.lab)l.a=now?l.to:K.clamp(l.a+(l.to?dt/.6:-dt/.35));S.lab=S.lab.filter(l=>l.to||l.a>0);const hv=S.q.hide?0:1;S.lv=now?hv:K.clamp((S.lv??hv)+(hv?dt/.6:-dt/.35));S.dt=dt;seat(st,S)},
stat(S,id,L,i,k){const q=DESIGN.stOf(i,k);if(!S.B)Object.assign(S,this.init());S.i=i;S.q=q;S.y=Yof(i);S.lx=q.lx;S.ly=S.y+q.ly;S.sd=q.lx<=960?1:-1;S.lab=q.dp==null?[]:[{num:numOf(q.dp),end:numOf(q.dp),t:String(q.dp),a:1,to:1}];if(q.bars)S.bars[i]={h:q.bars.map(z=>z[2])};if(q.tube!=null)S.tube[i]={v:q.tube};S.vy=0;S.dt=0;S.lv=q.hide?0:1},
paint(g,S,L,t,T,stat){const W=W0,cy=S.y,ox=S.lx,css=K.css,AC=S.ac||(S.ac=DESIGN.col('--accent'));
  /* Schichten */
  let k0=-1;S.B.forEach((b,i)=>{if(b.y+60<=cy)k0=i});g.fillStyle=css(k0<0?W.sky:S.B[k0].c);g.fillRect(0,0,1920,1080);
  for(let i=k0+1;i<S.B.length;i++){const b=S.B[i];if(b.y-60>cy+1080)break;g.fillStyle=css(b.c);g.beginPath();g.moveTo(-5,1090);for(let x=-5;x<=1930;x+=24)g.lineTo(x,wave(x-ox,b)-cy);g.lineTo(1930,1090);g.fill()}
  for(const b of S.bits){let y=b.y-cy,x=b.x+960+(ox-960)*b.p;if(!stat&&W.sea){x+=Math.sin(T*.13+b.y)*16;y+=Math.cos(T*.17+b.x)*12}if(y<-30||y>1110||x<-30||x>1950||b.z&&b.y<(X_.surf??-420)+40)continue;g.globalAlpha=b.a;g.fillStyle=css(b.c);g.beginPath();if(W.sea)g.arc(x,y,b.r,0,K.TAU);else g.ellipse(x,y,b.r,b.r*b.q,b.rot,0,K.TAU);g.fill()}g.globalAlpha=1;
  /* Was in den Schichten liegt: Foto, Fundstück, Bohrrohr, Säulen. Gezeichnet wird, was gerade im Bild ist */
  for(let i=0;i<W.n;i++){const Y=W.Y(i)-cy;if(Math.abs(Y)>1500)continue;const q=i===S.i?S.q:DESIGN.stOf(i,0),dx=ox-X_.home[i],c=W.tone(i),tx=W.txt(c);
    if(q.img){const p=photo(q.img.src),a={y:q.img.y0+Y,a:24,p:i+.6},b={y:q.img.y1+Y,a:24,p:i*2+3.1};g.save();g.beginPath();for(let x=-5;x<=1930;x+=24)g.lineTo(x,wave(x-ox,a));for(let x=1930;x>=-5;x-=24)g.lineTo(x,wave(x-ox,b));g.closePath();g.clip();const h=q.img.y1-q.img.y0+60,y0=q.img.y0-30+Y;g.fillStyle=css(K.mix(c,tx,.2));g.fillRect(0,y0,1920,h);if(p.ok){const w=2100;g.drawImage(p.im,...crop(p,w,h),dx*.5-90,y0,w,h)}
      if(q.img.full){const G=g.createLinearGradient(0,Y+1080,0,Y+430);G.addColorStop(0,'rgba(0,0,0,.8)');G.addColorStop(.45,'rgba(0,0,0,.5)');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(0,Y+430,1920,900)}g.restore()}
    const o=X_.find[i];if(o&&Math.abs(Y)<1180){g.save();g.translate(dx,Y);try{OBJ.model.draw(g,o,stat?0:T,{t:stat?60:t,dt:stat?0:S.dt||0,k:0,i,stat,mem:S.f[i]||(S.f[i]={}),L,to:o,spin:stat?0:(S.f[i].sp=(S.f[i].sp||0)+(o.spin||0)*(S.dt||0))})}finally{g.restore();g.globalAlpha=1}}
    if(q.tube!=null){const v=(S.tube[i]||{v:0}).v,x=X_.home[i]+dx,w=G_(128,72);g.fillStyle=css(tx,.16);g.beginPath();g.roundRect(x-w/2,130+Y,w,800,w/2);g.fill();g.save();g.clip();g.fillStyle=css(tx,.92);g.fillRect(x-w/2,130+Y,w,8*v);g.restore()}
    if(q.bars){const h=(S.bars[i]||{h:[]}).h;g.fillStyle=css(tx,.9);g.fillRect(X_.home[i]+dx-26,q.top+Y-6,2000,6);q.bars.forEach(([x,w,,hl],j)=>{const H=h[j]||0;if(H<.2)return;g.fillStyle=css(hl?AC:tx,hl?1:q.bars.some(z=>z[3])?.5:.9);const r=Math.min(w/2,H);g.beginPath();g.roundRect(x+dx,q.top+Y,w,H,[0,0,r,r]);g.fill()})}}
  /* Lot: Schnur mit Marken, unten das Licht */
  const ly=S.ly-cy,tone=y=>{let c=W.sky;for(const b of S.B){const f=K.clamp((y-b.y+40)/80);if(f<=0)break;c=K.mix(c,b.c,f)}return c},lc=tone(S.ly),dark=1-K.clamp(DESIGN.lum(lc)*3.2);
  if(dark>.02){const R=430,G=g.createRadialGradient(ox,ly,0,ox,ly,R);for(let j=0;j<=6;j++){const u=j/6;G.addColorStop(u,css([255,226,190],.2*dark*(1-u)*(1-u)))}g.fillStyle=G;g.fillRect(ox-R,ly-R,2*R,2*R)}
  const tip=Math.min(1100,ly);g.strokeStyle=css(AC);g.lineWidth=G_(6,3);g.lineCap='butt';g.beginPath();g.moveTo(ox,-10);g.lineTo(ox,tip);g.stroke();
  const m0=Math.ceil((cy-20)/52);g.lineWidth=G_(4,2);g.beginPath();for(let m=m0;m*52-cy<tip-34;m++){const y=m*52-cy,w=m%5?G_(13,7):G_(26,16);g.moveTo(ox-w,y);g.lineTo(ox+w,y)}g.stroke();
  g.fillStyle=css(AC);g.beginPath();g.arc(ox,ly,G_(25,16),0,K.TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(ox,ly,G_(10,6),0,K.TAU);g.fill();
  /* Tiefe neben dem Licht, auf der freien Seite */
  if(S.lab.length){const D=X_.depth||{},cs=getComputedStyle(document.documentElement);S.ff=S.ff||cs.getPropertyValue('--fd').trim()||'sans-serif';g.textBaseline='middle';const col=onto(lc,W.ink,W.pap);for(const l of S.lab){const yr=!D.unit&&l.end!=null&&Number.isInteger(l.end)&&Math.abs(l.end)>=1000&&Math.abs(l.end)<2200,s=l.num==null?l.t:(yr?String(Math.round(l.num)):FORM.num(Number.isInteger(l.end)?Math.round(l.num):l.num,{dec:Number.isInteger(l.end)?0:1}))+(D.unit||'');
      for(const sg of[1,-1]){const a=l.a*(S.lv??1)*K.clamp(sg*S.sd*1.6-.6);if(a<.01)continue;const room=sg>0?ox-160:1920-ox-160;let fs=G_(104,64);g.font=`600 ${fs}px ${S.ff}`;const w=g.measureText(s).width;if(w>room){fs*=room/w;g.font=`600 ${fs.toFixed(1)}px ${S.ff}`}g.globalAlpha=a;g.fillStyle=css(col);g.textAlign=sg>0?'right':'left';g.fillText(s,ox-sg*62,ly+fs*.05)}g.globalAlpha=1}}}}},
way:()=>({base:900,
/* Beim Folienwechsel liegt der Text schon in seiner Schicht. Nur auf einen Klick (und ganz am Anfang) macht das Licht ihn sichtbar */
in(e,dl,dir,first){if(!e.classList.contains('d-b')){if(first)glide(e,'in',{},{from:{o:0},duration:500,delay:dl,flat:true});return}if(first===false)return;const F=e._flow&&e._flow.licht;light(e,1,first?1500:1000,{from:F&&F.on?undefined:0,dl:first?dl*.7:dl,ease:SHINE})},
out(e){light(e,0,500,{ease:K.bez(.45,0,.55,1),done(){fade(e,false,0,0)}})},
leave(){},back(){},
still(st,el,i,k){el._still=true;lift(el,k);focus(el,DESIGN.stOf(i,k),true);el._still=false;/* Beim Vergleich rückt die ganze Folie mit dem Lot */const dx=DESIGN.stOf(i,k).lx-X_.home[i];el._t=null;el.style.transform=dx?`translate(${dx}px,0)`:''},
step(st,el,k){lift(el,k);focus(el,DESIGN.stOf(el._i,k))}})
}})());
