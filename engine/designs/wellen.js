/* ===== Design "wellen": fünfzig Linien =====
   Fünfzig waagerechte Linien laufen über die ganze Folie. Sie sind Hintergrund, Diagramm und Bild zugleich:
   Wo eine Zahl steht, werden sie dick, ein Anteil ist die Zahl der dicken Linien (eine Linie = 2 %), Balken sind Bündel dicker Linien, ein Foto erscheint, indem die Linien so dick werden, dass sie es ausfüllen.
   Um Text fließen sie herum wie Wasser um einen Stein: Kommt ein Gedanke dazu, macht der Strom weiter auf. Beim Folienwechsel läuft eine Welle von links nach rechts durch alle Linien. */
DESIGN.add('wellen',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,Z=50,SP=1080/Z,DX=8,NX=1920/DX+1,A=Z*NX,PI2=Math.PI*2,VOLL=SP+1.4;let X_={};const MESS=new Map(),GL=new Map();
/* ---------- Folien ----------
   Zustand: amp = Höhe der Wellen, L = Löcher (Liste von Gruppen, jede Gruppe = Kästen, um die die Linien herumfließen), aus = Kästen, unter denen die Linien verschwinden, glyph = Zeichen aus dicken Linien, teil = Anteil in %, balken, foto, st = Strichstärke, dick = [links, rechts] */
const tit=(v,o)=>box({v,x:110,y:80,w:1500,h:120,va:'m',max:64,min:34,tag:'h2',k:'hd',...o}),la=n=>` data-l="${n}"`;
const zahlTeil=v=>{const m=/^([-−+]?\d[\d.,]*%?)\s*(.*)$/.exec((plain(v)||'').trim());return m&&m[1].length<8?[m[1],m[2]]:null};
const SL={
title:(s,n)=>({h:box({v:s.title,x:n%2?700:110,y:s.sub?250:270,w:n%2?1110:1250,h:s.sub?400:540,va:s.sub?'b':'m',max:190,min:56,tag:n?'h2':'h1',k:'gr',attrs:la(0),dl:n?420:900})+box({v:s.sub,x:n%2?706:116,y:676,w:1000,h:130,max:50,min:28,k:'nb',attrs:la(0),dl:n?520:1050}),k:stepsIn(s.title,s.sub),d:[{amp:n%2?30:42,L:[0],st:n%2?5:7}]}),
text(s,n){const P=list(s.points),rev=s.build!=='none',m=P.length,re=n%2;
  if(!m){const nur=!s.title||!s.text;return{h:nur?box({v:s.text||s.title,x:110,y:200,w:1330,h:680,va:'m',max:120,min:40,k:'gr',attrs:la(0)}):box({v:s.title,x:110,y:230,w:1250,h:150,va:'b',max:88,min:38,tag:'h2',k:'hd',attrs:la(0)})+box({v:s.text,x:110,y:420,w:1300,h:440,max:68,min:32,k:'nb',attrs:la(0),dl:420}),k:stepsIn(s.title,s.text),d:[{amp:24,L:[0]}]}}
  const y0=s.text?410:s.title?270:150,H=Math.min(150,(930-y0)/m);
  /* Der Strom öffnet sich nach unten, sobald eine Zeile dazukommt */
  return{h:tit(s.title,{y:110,attrs:la(0)})+(s.text?box({v:s.text,x:110,y:240,w:1300,h:140,max:46,min:27,k:'nb',attrs:la(0),dl:380}):'')+P.map((p,i)=>box({v:p,x:110,y:Math.round(y0+i*H),w:1330,h:Math.round(H-20),va:'m',max:72,min:27,g:'zeile',k:'zl',step:rev?i:null,past:rev&&i<m-1?.72:null,dl:rev?i?430:460:400+i*70,attrs:la(0)+` data-ab="${rev?i:0}"`})).join(''),k:Math.max(rev?m-1:0,stepsIn(s.title,s.text,P)),d:Array.from({length:rev?m:1},()=>({amp:16,L:[0]}))}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T_=s.title&&s.title!==L?s.title:null;
  if(q)return{h:(T_?box({v:T_,x:110,y:250,w:720,h:90,va:'b',max:44,min:26,k:'nb',attrs:la(0)}):'')+box({v,x:110,y:360,w:760,h:220,va:'b',max:230,min:80,k:'zahl',attrs:la(0),dl:420})+box({v:L,x:116,y:610,w:640,h:170,max:54,min:28,k:'nb',attrs:la(0),dl:500}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({amp:0,teil:p,L:[0]}))};
  const V=(v&&v.v?v.v:[v]).map(zahlTeil);
  if(V.every(Boolean)&&!(typeof v==='object'&&v.fx&&!v.v)){const e=V[V.length-1][1];return{h:`<p class="nur-text" data-in="0">${plain(v&&v.v?v.v[v.v.length-1]:v)}</p>`+(T_?box({v:T_,x:110,y:50,w:1500,h:60,va:'m',max:40,min:26,k:'nb',attrs:' data-aus'}):'')+(e?box({v:e,x:110,y:730,w:1500,h:120,va:'b',max:104,min:40,k:'zahl',attrs:la(0),dl:480}):'')+box({v:L,x:114,y:e?864:800,w:1560,h:e?90:130,va:e?'t':'m',max:e?50:64,min:30,k:'nb',attrs:la(0),dl:520}),k:Math.max(V.length-1,stepsIn(L)),
      d:V.map(z=>({amp:0,glyph:[z[0],[104,T_?130:76,1700,e?560:620]],L:[0]}))}}
  return{h:box({v,x:110,y:220,w:1660,h:340,va:'b',max:300,min:80,k:'zahl',attrs:la(0),dl:420})+box({v:L,x:116,y:600,w:1500,h:200,max:64,min:30,k:'nb',attrs:la(0),dl:500}),k:stepsIn(v,L),d:[{amp:26,L:[0]}]}},
/* Alle Linien werden so dick, dass die Folie schwarz ist */
big:s=>({h:box({v:s.text||s.title,x:110,y:140,w:1700,h:800,va:'m',max:230,min:60,k:'gr weiss',dl:560}),k:stepsIn(s.text||s.title),d:[{amp:0,st:VOLL}]}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:260,y:230,w:1400,h:460,va:'b',max:108,min:40,k:'gr',attrs:la(0),dl:420})+box({v:s.author,x:264,y:726,w:1300,h:80,max:46,min:28,k:'nb',attrs:la(0),dl:540}),k:t.steps,d:[{amp:0,stimme:1,L:[0]}]}},
question(s){const Q=s.question||s.title,G_={amp:0,glyph:['?',[1240,90,560,900]],L:[0]};return s.answer?{h:box({v:Q,x:110,y:200,w:980,h:680,va:'m',max:140,min:46,tag:'h2',k:'gr',until:1,attrs:la(0)+' data-bis="1"',dl:420})+box({v:Q,x:110,y:180,w:1300,h:130,va:'b',max:50,min:28,k:'nb',step:1,attrs:la(0)+' data-ab="1"',dl:420})+box({v:s.answer,x:110,y:340,w:1500,h:460,max:150,min:44,k:'gr',step:1,attrs:la(0)+' data-ab="1"',dl:500}),k:1,d:[G_,{amp:0,L:[0],st:9}]}
  :{h:box({v:Q,x:110,y:200,w:980,h:680,va:'m',max:140,min:46,tag:'h2',k:'gr',attrs:la(0),dl:420}),k:0,d:[G_]}},
/* Vergleich: Mengen in derselben Einheit werden zu zwei Balken. Sonst werden die Linien auf der Seite dick, über die gesprochen wird */
compare(s){const foc=s.build!=='none',G=DESIGN.mengen(s,X_.lang),Q=G&&DESIGN.fmtV(s,[[G.a],[G.b]]);if(G)return SL.chart({title:s.title,bars:[{label:s.left.head,value:G.a},{label:s.right.head,value:G.b}],suf:G.e?' '+G.e:'',src:s.src,_foc:foc,dec:s.dec});
  const side=(c,x,i)=>{c=c||{};const P=list(c.points),h=P.length?Math.min(90,(c.text?260:380)/P.length):0;return`<div class="foc" data-foc="${i}" data-foc-o=".74">`+box({v:c.head,al:'c',x,y:330,w:640,h:130,va:'b',max:92,min:34,g:'vk',k:'vk',attrs:la(i),dl:420})+(c.text?box({v:c.text,al:'c',x,y:484,w:640,h:P.length?120:300,max:P.length?46:62,min:26,g:'vt',k:'nb',attrs:la(i),dl:480}):'')+P.map((p,j)=>box({v:p,al:'c',x,y:Math.round((c.text?612:490)+j*h),w:640,h:Math.round(h-12),va:'m',max:52,min:26,g:'vp',k:'nb',attrs:la(i),dl:480+j*50})).join('')+'</div>'};
  return{h:tit(s.title,{al:'c',x:210,y:66,h:80,max:52,attrs:la(3),dl:380})+side(s.left,170,1)+side(s.right,1110,2),k:foc?2:0,d:(foc?[0,1,2]:[0]).map(k=>({amp:0,L:[3,1,2],oben:176,dick:k===1?[12,2]:k===2?[2,12]:[5,5]}))}},
/* Der Strom macht mit jeder Karte ein Stück weiter nach rechts auf */
cards(s){const C=list(s.cards).slice(0,5).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',W=1700/n,x=i=>Math.round(110+i*W+20),w=Math.round(W-90),on=i=>({step:all?null:i,past:!all&&i<n-1?.74:null});
  return{h:tit(s.title,{y:130,h:110,attrs:la(0),dl:360})+C.map((c,i)=>box({v:c.head,x:x(i),w,y:s.title?290:220,h:190,va:'b',max:84,min:28,g:'kk',k:'vk',attrs:la(0)+` data-ab="${all?0:i}"`,dl:all?380+i*80:i?330:440,...on(i)})+box({v:c.text,x:x(i),w,y:s.title?506:436,h:330,max:48,min:25,g:'kt',k:'nb',attrs:la(0)+` data-ab="${all?0:i}"`,dl:all?440+i*80:i?400:500,...on(i)})).join(''),k:all?0:n-1,
    d:Array.from({length:all?1:n},()=>({amp:18,L:[0]}))}},
/* liegende Balken: jedes Bündel dicker Linien so lang wie der Wert */
chart(s,n_){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n_);const Q=DESIGN.bars(s,8),n=Q.n,j0=s.title?12:6,frei=45-j0,m=Math.max(2,Math.min(7,Math.floor(frei/n)-2)),lu=Math.min(5,Math.floor((frei-m*n)/Math.max(1,n))),J=i=>j0+i*(m+lu),X0=560,/* rechts neben dem Balken bleibt Platz für den längsten Wert */W=Math.min(900,1250-Math.min(420,41*Math.max(...Q.V.flat().map(v=>DESIGN.fmtV(s,Q.V)(v).length)))),hl=Q.B.some(b=>b.hl),l=(i,k)=>Math.max(10,W*Math.max(0,Q.at(i,k))/Q.max),y=i=>Math.round(J(i)*SP),h=Math.round(m*SP),g=Math.round(lu*SP);
  return{h:tit(s.title,{attrs:' data-aus',dl:360})+Q.B.map((b,i)=>box({v:b.label,x:110,w:410,y:y(i)-Math.round(g/2)+4,h:h+g-8,va:'m',max:54,min:24,g:'cl',k:'zl',attrs:' data-aus',dl:380+i*50})+box({v:Q.text(i),x:0,w:420,y:y(i)-Math.round(g/2)+4,h:h+g-8,va:'m',max:76,min:28,g:'cw',k:'zahl',attrs:` data-wx="${Array.from({length:Q.K},(_,k)=>Math.round(X0+l(i,k)+34)).join(',')}"`,dl:560+i*60})).join(''),k:Math.max(Q.K-1,s._foc?2:0),
    d:Array.from({length:s._foc?3:Q.K},(_,k)=>({amp:0,balken:Q.B.map((b,i)=>({j:J(i),m,x0:X0,x1:Math.round(X0+l(i,s._foc?0:k)),c:s._foc?k&&k===i+1?1:0:!hl||b.hl?1:0}))}))}},
image(s,n){const im=PJ._.imgSrc(s.img,X_),t=s.title||s.text,re=(X_.b=(X_.b||0)+1)%2===0;DESIGN.photo(im);
  if(s.fit==='full')return{h:t?box({v:s.title,x:110,y:s.text?836:870,w:1200,h:s.text?86:120,va:'m',max:68,min:32,k:'hd',attrs:la(0),dl:560})+box({v:s.text,x:112,y:926,w:1300,h:64,max:38,min:25,k:'nb',attrs:la(0),dl:620}):'',k:stepsIn(s.title,s.text),d:[{amp:0,foto:t?[0,0,1920,SP*37]:[0,0,1920,1080],ph:im,L:[0],unten:t?1:0}],src:{x:1390,w:420,al:'r'}};
  if(!t)return{h:'',k:0,d:[{amp:12,foto:[240,SP*4,1440,SP*42],ph:im}]};const x=re?1080:110;
  return{h:box({v:s.title,x,y:230,w:730,h:300,va:'b',max:110,min:38,tag:'h2',k:'gr',attrs:la(0),dl:420})+box({v:s.text,x:x+4,y:566,w:690,h:300,max:48,min:27,k:'nb',attrs:la(0),dl:500}),k:stepsIn(s.title,s.text),d:[{amp:8,foto:re?[0,0,960,1080]:[960,0,960,1080],ph:im,L:[0]}],src:{x,w:640}}},
custom:s=>({h:s.html||'',k:s.steps||0,d:[{rand:1}]})};
/* ---------- Zeichen aus Linien ---------- */
function maske(t,B){const key=t+B.join();let m=GL.get(key);if(m)return m;const c=document.createElement('canvas');c.width=960;c.height=540;const g=c.getContext('2d',{willReadFrequently:true});g.font='800 100px Bricolage';const q=g.measureText(t),h=q.actualBoundingBoxAscent+q.actualBoundingBoxDescent,w=q.actualBoundingBoxRight+q.actualBoundingBoxLeft,s=Math.min(B[2]/w,B[3]/h)/2;
  g.setTransform(s,0,0,s,B[0]/2+q.actualBoundingBoxLeft*s,B[1]/2+(B[3]/2-h*s)/2+q.actualBoundingBoxAscent*s);g.fillText(t,0,0);const d=g.getImageData(0,0,960,540).data;m=(x,y)=>{const u=Math.max(0,Math.min(959,x/2|0)),v=Math.max(0,Math.min(539,y/2|0));return d[(v*960+u)*4+3]/255};GL.set(key,m);return m}
/* ---------- Ziel aller Linien ----------
   je Stützpunkt: y, Dicke, Farbe (0 schwarz, 1 Akzent). O = wie frei die Stelle ist (dort läuft beim Wechsel keine Welle durch den Text) */
const sm=(a,b,x)=>{const t=K.clamp((x-a)/(b-a));return t*t*(3-2*t)};
function feldvon(q,i,k,O,out){const M=MESS.get(i)||[],da=e=>k>=e.ab&&(e.bis==null||k<e.bis),L=[],aus=[];
  (q.L||[]).forEach(n=>{const R=M.filter(e=>e.l===n&&da(e));if(!R.length)return;const x0=Math.min(...R.map(e=>e.x)),x1=Math.max(...R.map(e=>e.x+e.w)),y0=Math.min(...R.map(e=>e.y)),y1=Math.max(...R.map(e=>e.y+e.h));const a=y0-30,b=y1+30,hh=(b-a)/2;/* Die Linien teilen sich immer an derselben Stelle, auch wenn das Loch mit den Klicks wächst: Sonst müssten welche quer durch den Text */const E=M.filter(e=>e.l===n&&!(e.ab>0)&&e.bis==null),s=K.clamp(E.length?(Math.min(...E.map(e=>e.y))+Math.max(...E.map(e=>e.y+e.h)))/2:(a+b)/2,a+20,b-20);
    L.push({x0:x0-46,x1:x1+(n===3||q.oben?30:60),a,b,s,f:Math.max(q.oben?150:220,Math.min(380,hh*1.05)),o:n!==3&&q.oben||-1e4})});
  M.filter(e=>e.aus&&da(e)).forEach(e=>aus.push(e));if(q.quellen)L.push({x0:150,x1:1740,a:94,b:1050,s:572,f:180,o:-1e4});
  const G=q.glyph&&maske(...q.glyph),st=q.st||3.4,F=q.foto,tl=q.teil!=null?q.teil/100*Z:0;
  for(let j=0;j<Z;j++){const y0=(j+.5)*SP,vu=Z-j,an=q.teil!=null?K.clamp(tl-(vu-1)):0,B=q.balken&&q.balken.find(b=>j>=b.j&&j<b.j+b.m);
    for(let u=0;u<NX;u++){const x=u*DX;let y=y0,en=1,fr=0,t=st,c=0;
      for(const h of L){const w=Math.min(sm(h.x0-h.f,h.x0,x),1-sm(h.x1,h.x1+h.f,x));if(w<=0)continue;const d=y-h.s,H=d<0?h.s-h.a:h.b-h.s,e=H*w,a=Math.abs(d),HH=Math.min(Math.max(H+230,H*1.32),d<0?h.s-h.o:1e4);fr=Math.max(fr,w);if(a<HH){const z=1-e/HH;y=h.s+(d<0?-1:1)*(e+a*z);en=Math.min(en,z)}}
      if(q.amp)y+=q.amp*Math.sin(x/1920*PI2*1.35+j*.13+(q.ph0||0))*(1-fr);
      if(q.dick)t=q.dick[0]+(q.dick[1]-q.dick[0])*sm(820,1100,x);
      if(q.stimme){const m=Math.abs(Math.sin(x*.021)*.55+Math.sin(x*.0093+1)*.45)*(1-Math.abs(x-960)/1150);t=st+15*Math.max(0,m)*Math.exp(-Math.pow((y0-540)/430,2))}
      if(q.teil!=null){t=st+(SP*.84-st)*an;c=an>.02?1:0}
      if(G){const m=G(x,y);if(m>.02){t=st+(SP*.86-st)*m;c=m>.45?1:0}}
      if(q.balken){/* Hinter dem Wert laufen die Linien eines Balkens dünn weiter, dazwischen ist Ruhe */const m=B?K.clamp((Math.min(x+DX/2,B.x1)-Math.max(x-DX/2,B.x0))/DX):0,w=B&&(M.find(e=>e.wx===q.balken.indexOf(B))||{w:300}).w;t=m>0?SP*.86*m:B&&x>B.x1+w+72?st*.5:0;c=B?B.c:0}
      if(en<1&&st<VOLL)t=Math.min(t,SP*en*(.66+.24*K.clamp(1-(1-en)*5)));
      if(F&&x>=F[0]-1&&x<=F[0]+F[2]+1&&y0>F[1]&&y0<F[1]+F[3]){t=VOLL;y=y0;c=0}
      for(const e of aus)if(y>e.y-14&&y<e.y+e.h+14&&x>e.x-40&&x<e.x+e.w+40){t=0;break}
      if(q.rand&&y0<1000)t=0;const o=j*NX+u;out(o,y,t,c);O[o]=1-fr}}}
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,same=S.i===i,r=S.rw,B=q.balken,V=same&&!now&&S.B||null,D=B&&Array(Z).fill(null);S.i=i;S.k=k;S.B=B||null;
  /* Balken wachsen am Ende weiter oder ziehen sich zurück, statt als Ganzes dicker zu werden */if(B)B.forEach((b,m)=>{for(let j=b.j;j<b.j+b.m;j++)D[j]={a:V&&V[m]?V[m].x1:b.x0,b:b.x1,d:V?0:.3}});
  feldvon(q,i,k,S.O,(o,y,t,c)=>{const u=(o%NX)/NX,Q=D&&D[o/NX|0],d=now?0:Q?Q.d+(Q.a===Q.b?0:(V?.28:.5)*K.clamp((u*1920+u*DX-Q.a)/(Q.b-Q.a))):(r?1-u:u)*(same&&!S.neu?.16:.34);if(now){f.set(o,y);f.set(A+o,t);f.set(2*A+o,c)}else{const e=Math.max(0,d-S.seit);f.to(o,y,e);f.to(A+o,t,e);f.to(2*A+o,c,e)}});
  S.ruhe=!!now;if(!same&&!now)S.hub=.32;/* seit = Zeit seit dem Klick: Wird der Text erst danach gemessen, laufen die Wartezeiten weiter statt neu zu beginnen */if(now)S.hub=S.w=S.wv=0;if((q.ph||null)!==S.ph){if(S.ph&&S.pa>.02)S.alt={src:S.ph,R:S.R,a:S.pa};S.ph=q.ph||null;S.R=q.foto;S.pa=now&&q.ph?1:0;S.pt=0}if(now)S.alt=null}
function messen(sec){const m=[];sec.querySelectorAll('[data-l],[data-aus],.d-src,.d-tag').forEach(e=>{const r=DESIGN.textRect(sec,e);if(r)m.push({...r,l:e.dataset.l!=null?+e.dataset.l:null,ab:+(e.dataset.ab||0),bis:e.dataset.bis!=null?+e.dataset.bis:null,aus:e.dataset.l==null})});sec.querySelectorAll('.d-b[data-wx]').forEach((e,i)=>{const r=DESIGN.textRect(sec,e);if(r)m.push({wx:i,w:r.w,ab:0})});MESS.set(sec._n,m)}
/* Streifen eines Bündels von Linien als Fläche: wo t > 0 ist */
function bahn(g,Y,T,ok,von=0,bis=Z){
  /* Fällt eine dicke Linie bis zum Nachbarn auf fast nichts ab (Balkenspitze), endet sie dort. z = wie weit die Spitze noch reicht: Sie wird stetig kürzer, statt mit einem Schlag gerade zu werden */
  const da=p=>T[p]>.12&&ok(p),ab=(p,q)=>Math.min(T[p],T[q])<Math.min(1,Math.max(T[p],T[q])/2),spitze=(p,q)=>{const z=(T[q]-.12)/.88;return[z,Y[p]+(Y[q]-Y[p])*z,(T[p]+(T[q]-T[p])*z)/2]};
  for(let j=von;j<bis;j++){const o=j*NX;let u=0;while(u<NX){while(u<NX&&!da(o+u))u++;if(u>=NX)break;const a=u++;while(u<NX&&da(o+u)&&!ab(o+u-1,o+u))u++;const b=u-1,L=a&&da(o+a-1)&&T[o+a]>T[o+a-1]?spitze(o+a,o+a-1):0,R=u<NX&&da(o+u)&&T[o+b]>T[o+u]?spitze(o+b,o+u):0;if(b===a&&!L&&!R)continue;
      if(L){g.moveTo((a-L[0])*DX,L[1]+L[2]);g.lineTo((a-L[0])*DX,L[1]-L[2]);g.lineTo(a*DX,Y[o+a]-T[o+a]/2)}else g.moveTo(a*DX,Y[o+a]-T[o+a]/2);
      for(let v=a+1;v<=b;v++)g.lineTo(v*DX,Y[o+v]-T[o+v]/2);if(R){g.lineTo((b+R[0])*DX,R[1]-R[2]);g.lineTo((b+R[0])*DX,R[1]+R[2])}
      for(let v=b;v>=a;v--)g.lineTo(v*DX,Y[o+v]+T[o+v]/2);g.closePath()}}}
return{zahl:'blend',
setup(spec){X_={...spec,b:0};MESS.clear();GL.clear();return{}},
slide:DESIGN.bau(SL,{src:{x:110,y:1014,w:1200},tag:{x:110,y:34,w:1200}}),
end:()=>({st:[{amp:0,quellen:1}]}),
mount(sec){if(sec.classList.contains('quellen'))return;messen(sec);sec.querySelectorAll('.d-b[data-wx]').forEach(e=>{if(e._wx==null)e.style.left=e.dataset.wx.split(',')[0]+'px'});const S=DESIGN.lay(sec);if(S&&S.i===sec._n)aim(S,S.i,S.k,S.fest)},
layer:()=>({screen:true,
init(){return{seit:0,f:DESIGN.feder(3*A,7),O:new Float32Array(A).fill(1),i:-1,k:0,hub:0,w:0,wv:0,pa:0,pt:0,ruhe:true,y:new Float32Array(A),tt:new Float32Array(A),cc:new Float32Array(A)}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;S.fest=false;S.rw=dir<0;if(first){/* Anfang: haarfeine Linien, die Welle bringt sie zum Klingen */S.fest=true;aim(S,i,k,true);for(let j=0;j<Z;j++)for(let u=0;u<NX;u++){const o=j*NX+u;S.f.set(o,(j+.5)*SP);S.f.set(A+o,0);S.f.set(2*A+o,0)}S.fest=false;S.i=-1}S.seit=0;S.neu=S.i!==i;aim(S,i,k);return 1.9},
update(st,S,id,L,s,t,T,dt){if(!dt||reduced){S.f.step(0);S.hub=S.w=S.wv=0;S.alt=null;if(S.ph)S.pa=1;return}S.seit+=dt;if(S.ph){S.pt+=dt;if(S.pt>.3)S.pa=Math.min(1,S.pa+dt/.5)}if(S.alt){S.alt.a-=dt/.4;if(S.alt.a<=0)S.alt=null}
  if(S.ruhe)return;S.f.step(dt);/* Hub der Welle: ein Anstoß von 0,32 Sekunden, federnd. So läuft sie weich an, auch wenn schon der nächste Klick kommt */for(let z=0;z<4;z++){S.wv+=(81*((S.hub>0?46:0)-S.w)-18*S.wv)*dt/4;S.w+=S.wv*dt/4}S.hub=Math.max(0,S.hub-dt);S.T=(S.T||0)+dt;let m=S.hub||(Math.abs(S.w)>.05?1:0);if(!m){const f=S.f;for(let o=0;o<3*A;o+=3)m=Math.max(m,Math.abs(f.z[o]-f.x[o])*(o<2*A?1:30),f.q?0:0);if(m<.02&&t>1){for(let o=0;o<3*A;o++)f.set(o,f.z[o]);S.w=S.wv=0;S.ruhe=true}}},
paint(g,S){const f=S.f,Y=S.y,T=S.tt,C=S.cc,W=S.w,ph=(S.T||0)*8*(S.rw?-1:1);
  for(let o=0;o<A;o++){const u=o%NX;Y[o]=f.x[o]+(W>.05?W*Math.sin(u*DX*.0062-ph+(o/NX|0)*.09)*S.O[o]:0);T[o]=f.x[A+o];C[o]=K.clamp(f.x[2*A+o])}
  const c=S.C||(S.C=[DESIGN.col('--ink'),DESIGN.col('--accent')]),q=S.ph&&DESIGN.photo(S.ph),R=S.R,fertig=q&&q.ok&&S.pa>=1&&S.ruhe;g.fillStyle=K.css(c[0]);
  if(fertig){g.save();g.beginPath();g.rect(0,0,1920,1080);g.rect(R[0],R[1],R[2],R[3]);g.clip('evenodd')}
  g.beginPath();bahn(g,Y,T,o=>C[o]<.995);g.fill();if(fertig)g.restore();
  const G=S.tg||(S.tg=new Float32Array(A));let an=false;for(let o=0;o<A;o++){const u=o%NX,c=Math.max(C[o],u?C[o-1]:0,u<NX-1?C[o+1]:0);G[o]=T[o]*c;an=an||G[o]>.12}if(an){g.fillStyle=K.css(c[1]);g.beginPath();bahn(g,Y,G,()=>true);g.fill()}
  /* Foto: füllt die dicken Linien, bis sie sich berühren */
  for(const p of[S.alt,S.ph&&{src:S.ph,R,a:S.pa}]){if(!p||p.a<=.004)continue;const b=DESIGN.photo(p.src);if(!b.ok)continue;const[x,y,w,h_]=p.R,z=DESIGN.crop(b,w,h_);if(fertig&&p!==S.alt){g.drawImage(b.im,...z,x,y,w,h_);continue}
    g.save();g.beginPath();g.rect(x,y,w,h_);g.clip();g.beginPath();bahn(g,Y,T,()=>true,Math.max(0,Math.floor(y/SP)-2),Math.min(Z,Math.ceil((y+h_)/SP)+2));g.clip();const a=K.clamp(p.a);g.globalAlpha=a*a*(3-2*a);g.drawImage(b.im,...z,x,y,w,h_);g.restore()}},
stat(S,id,L,i,k){S.fest=true;aim(S,i,k,true)}}),
way(){const wx=(sec,k,now)=>{for(const e of sec.querySelectorAll('.d-b[data-wx]')){const w=e.dataset.wx.split(',').map(Number),x=w[Math.min(k,w.length-1)],fresh=e._wx==null;if(e._wx===x&&!now)continue;e._wx=x;flow(e,'wx',x,now||fresh?0:900,v=>{e.style.left=v[0].toFixed(2)+'px'},{ease:EZ.firm})}};
  return{base:460,
in(e,dl,dir){glide(e,'in',{},{from:{o:0,x:-26*(dir<0?-1:1)},duration:620,delay:dl,easing:EZ.in})},
out(e){fade(e,false,0,240)},
leave(st,el){glide(el,'sec',{o:0},{duration:240,easing:EZ.out,flat:true,done(){if(el._out)el.remove()}})},
back(st,old,el){glide(el,'sec',{},{duration:480,easing:EZ.in,flat:true})},
still(st,el,i,k){wx(el,k,true);DESIGN.act(el,k,true)},step(st,el,k){wx(el,k,reduced);DESIGN.act(el,k,reduced)}}}
}})());
