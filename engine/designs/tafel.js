/* ===== Design "tafel": Schultafel mit Kreide =====
   Alles wird angeschrieben: Text Zeile für Zeile, Linien, Säulen, Kreise und die Gedankenkarte (cards) mit derselben Kreide.
   Folienwechsel: Der nasse Schwamm wischt in vier Bahnen drüber, dahinter ist die Tafel dunkel, trocknet und wird neu beschrieben.
   Durchgehendes Element: die Strichliste unten rechts, pro Folie ein Strich. */
DESIGN.add('tafel',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,BAHN=4,WISCH=.92,PI=Math.PI;let X_={};
/* ---------- Kreidestriche ----------
   Eine Form ist {t: Art, c: Farbe (0 weiß, 1 gelb, 2 blau), s: ab welchem Klick, dl, w: Strichstärke, S: [Linienzüge], v: [Wert je Klick]} */
const rnd=seed=>{let a=(seed*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* Linie mit ruhigem Zittern: Stützpunkte alle 40 px leicht versetzt */
const zug=(P,seed,amp=2.2)=>{const r=rnd(seed),o=[];for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/40));for(let j=i?1:0;j<=n;j++){const u=j/n,e=j&&j<n?amp:amp*.3;o.push([a+(c-a)*u+(r()-.5)*2*e,b+(d-b)*u+(r()-.5)*2*e])}}return o};
let SEED=1;const nx=()=>SEED=SEED*16807%2147483647;
const linie=(x1,y1,x2,y2,o)=>({w:6,c:0,...o,S:[zug([[x1,y1],[x2,y2]],nx())]});
const strich=(x,y,w,o)=>{const s=nx();return{w:7,c:1,...o,S:[zug([[x,y+3],[x+w*.5,y-2],[x+w,y+1]],s),...(o&&o.doppelt?[zug([[x+w*.96,y+17],[x+w*.4,y+15],[x+w*.05,y+20]],s+7)]:[])]}};
const kreis=(cx,cy,rx,ry,o)=>{const P=[],r=rnd(nx()),n=40;for(let j=0;j<=n*1.06;j++){const u=j/n,a=-2.35+u*2*PI,q=1+.035*Math.sin(a*2+r()*.2)+u*.02;P.push([cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q])}return{w:7,c:1,...o,S:[P]}};
const rahmen=(x,y,w,h,o)=>({w:6,c:0,...o,S:[zug([[x-6,y-2],[x+w+8,y+2]],nx()),zug([[x+w+1,y-8],[x+w-1,y+h+7]],nx()),zug([[x+w+7,y+h],[x-8,y+h+1]],nx()),zug([[x,y+h+8],[x+1,y-9]],nx())]});
/* gemessene Lage eines Textes (Zeilen eng zusammengefasst) */
const mess=(sec,q)=>{const e=typeof q==='string'?sec.querySelector(q):q,t=e&&(e.querySelector('.t')||e);if(!t)return null;const r=document.createRange();r.selectNodeContents(t);const L=[...r.getClientRects()].filter(a=>a.width>1);if(!L.length)return null;const s=(sec.closest('.stage')||sec).getBoundingClientRect(),k=s.width/1920||1,f=a=>(a-s.left)/k,g=a=>(a-s.top)/k,bot=Math.max(...L.map(a=>a.bottom)),Z=L.filter(a=>a.bottom>bot-a.height*.5);
  return{x:f(Math.min(...L.map(a=>a.left))),y:g(Math.min(...L.map(a=>a.top))),r:f(Math.max(...L.map(a=>a.right))),b:g(bot),lx:f(Math.min(...Z.map(a=>a.left))),lr:f(Math.max(...Z.map(a=>a.right))),fy:g(L[0].top+L[0].height/2),fs:parseFloat(getComputedStyle(t).fontSize)}};
const unter=(m,o)=>m&&strich(m.lx-8,m.b+(o&&o.ab||2),m.lr-m.lx+16,o);
/* ---------- Folien: h = Text, k = Klicks, z(sec) = was gezeichnet wird, sobald die Schrift steht ---------- */
const hd=(s,o)=>box({v:s.title,x:120,y:70,w:1500,h:120,va:'m',max:74,min:34,tag:'h2',k:'hd',...o});
const src=s=>s.src||s.credit?box({k:'d-src',x:120,y:1006,w:1200,h:38,max:25,min:18,v:s.src||s.credit,dl:500}):'';
const SL={
title:(s,n)=>({h:box({v:s.title,al:'c',x:200,y:s.sub?200:260,w:1520,h:s.sub?430:560,va:s.sub?'b':'m',max:n?170:200,min:64,tag:n?'h2':'h1',k:'gr'})+box({v:s.sub,al:'c',x:320,y:720,w:1280,h:180,max:62,min:32,k:'nb',dl:700}),k:stepsIn(s.title,s.sub),z:sec=>[unter(mess(sec,'.gr'),{doppelt:true,dl:1.6,w:9})]}),
text(s){const P=list(s.points),rev=s.build!=='none',n=P.length;if(!n)return{h:hd(s)+box({v:s.text,x:s.title?120:180,y:s.title?250:150,w:s.title?1680:1560,h:s.title?690:780,va:s.title?'t':'m',max:100,min:38,k:'tx',dl:380}),k:stepsIn(s.title,s.text),z:sec=>[unter(mess(sec,'.hd'),{dl:1.15})]};
  const y0=s.text?430:250,H=Math.min(172,(950-y0)/n);
  return{h:hd(s)+(s.text?box({v:s.text,x:120,y:230,w:1660,h:170,max:54,min:30,k:'nb',dl:380}):'')+P.map((p,i)=>box({v:p,x:216,y:Math.round(y0+i*H),w:1580,h:Math.round(H-16),va:'m',max:80,min:30,g:'zeile',k:'zl',step:rev?i:null,past:rev&&i<n-1?.5:null,dl:rev?i?120:s.text?900:520:520+i*260})).join(''),k:Math.max(rev?n-1:0,stepsIn(s.title,s.text,P)),
    z:sec=>[unter(mess(sec,'.hd'),{dl:1.15}),...[...sec.querySelectorAll('.zl')].map((e,i)=>{const m=mess(sec,e);return m&&linie(134,m.fy+4,180,m.fy+1,{c:1,w:9,s:rev?i:0,dl:rev?i?0:s.text?1.5:1.15:1.15+i*.26})})]}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L;
  if(q)return{h:(T?hd(s):'')+box({v,x:1010,y:330,w:800,h:260,va:'b',max:240,min:80,k:'zahl',dl:300})+box({v:L,x:1014,y:640,w:780,h:260,max:62,min:30,k:'nb',dl:560}),k:Math.max(q.length-1,stepsIn(v,L)),z:sec=>[T&&unter(mess(sec,'.hd'),{dl:1.15}),{...kreis(520,570,320,320,{c:0,dl:.6}),t:'torte',x:520,y:570,r:300,v:q.map(p=>p/100)}]};
  return{h:(T?hd(s):'')+box({v,al:'c',x:200,y:270,w:1520,h:320,va:'m',max:300,min:90,k:'zahl'})+box({v:L,al:'c',x:300,y:730,w:1320,h:200,max:68,min:32,k:'nb',dl:600}),k:stepsIn(v,L),z:sec=>{const m=mess(sec,'.zahl');return[T&&unter(mess(sec,'.hd'),{dl:1.15}),m&&kreis((m.x+m.r)/2,430,Math.min(900,(m.r-m.x)/2+90),Math.min(225,m.fs*.72),{dl:1.25,w:9})]}}},
big:s=>({h:box({v:s.text||s.title,al:'c',x:180,y:170,w:1560,h:660,va:'m',max:176,min:60,k:'gr'}),k:stepsIn(s.text||s.title),z:sec=>[unter(mess(sec,'.gr'),{doppelt:true,dl:1.6,w:9})]}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,al:'c',x:200,y:140,w:1520,h:600,va:'m',max:120,min:44,k:'tx'})+box({v:s.author,al:'c',x:300,y:800,w:1320,h:110,max:54,min:30,k:'gelb au',dl:1100}),k:t.steps,z:sec=>{const m=mess(sec,'.au');return[m&&linie(m.x-110,m.fy+3,m.x-34,m.fy,{c:1,dl:1.7})]}}},
question:s=>({h:box({v:s.question||s.title,al:'c',x:180,y:s.answer?130:200,w:1560,h:s.answer?380:620,va:'m',max:s.answer?130:170,min:52,tag:'h2',k:'gr'})+(s.answer?box({v:s.answer,al:'c',x:240,y:590,w:1440,h:280,va:'m',max:100,min:38,step:1,k:'gelb aw'}):''),k:s.answer?1:0,z:sec=>[s.answer&&unter(mess(sec,'.aw'),{s:1,dl:.6,doppelt:true})]}),
compare(s){const foc=s.build!=='none',side=(c,x,i)=>{c=c||{};const P=list(c.points),h=P.length?Math.min(130,500/P.length):0;return`<div class="foc" data-foc="${i}" data-foc-o=".34">`+box({v:c.head,al:'c',x,y:200,w:760,h:120,va:'m',max:80,min:34,g:'vk',k:'gelb',dl:340})+(c.text?box({v:c.text,x:x+20,y:390,w:720,h:P.length?150:500,max:56,min:28,g:'vt',dl:620}):'')+P.map((p,j)=>box({v:p,x:x+20,y:Math.round((c.text?550:400)+j*h),w:720,h:Math.round(h-14),va:'m',max:64,min:28,g:'vp',dl:620+j*140})).join('')+'</div>'};
  return{h:(s.title?box({v:s.title,al:'c',x:200,y:56,w:1520,h:110,va:'m',max:62,min:30,tag:'h2',k:'hd'}):'')+side(s.left,140,1)+side(s.right,1020,2),k:foc?2:0,z:()=>[linie(140,346,1780,342,{dl:.7,w:7}),linie(961,205,958,950,{dl:.95,w:7})]}},
/* Gedankenkarte: Thema in der Mitte, jeder Klick ein Ast */
cards(s){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',W=560,L=110,R=1810-W,P={1:[[R,390]],2:[[L,390],[R,390]],3:[[L,110],[R,110],[680,760]],4:[[L,110],[R,110],[L,690],[R,690]],5:[[L,110],[R,110],[L,690],[R,690],[680,780]],6:[[L,90],[R,90],[L,410],[R,410],[L,730],[R,730]]}[n]||[],H=n>5?250:270,cy=n===3||n===5?430:540;
  return{h:box({v:s.title,al:'c',x:710,y:cy-110,w:500,h:220,va:'m',max:72,min:30,tag:'h2',k:'gr mitte'})+C.map((c,i)=>{const[x,y]=P[i],a=x<400?'r':x>1000?'l':'c',t=c.text;return`<div class="ast" data-in="${all?500+i*160:i?260:900}"${all?'':` data-step="${i}"`}><div${all||i===n-1?'':' data-past=".55"'}>`+box({v:c.head,al:a,x,y,w:W,h:t?86:H,va:t?'b':'m',max:64,min:30,g:'kk',k:'gelb',dl:0})+box({v:t,al:a,x,y:y+100,w:W,h:H-100,max:46,min:26,g:'kt',dl:0})+'</div></div>'}).join(''),k:all?0:n-1,
    z:sec=>{const m=mess(sec,'.mitte'),rx=m?Math.max(180,(m.r-m.x)/2+70):250,ry=m?Math.max(90,(m.b-m.y)/2+44):130;return[kreis(960,cy,rx,ry,{dl:.95,c:0,w:8}),...C.map((c,i)=>{const[x,y]=P[i],tx=x<400?x+W+24:x>1000?x-24:960,ty=x>400&&x<1000?y-6:y+H/2-20,a=Math.atan2((ty-cy)/ry,(tx-960)/rx),sx=960+Math.cos(a)*rx*1.06,sy=cy+Math.sin(a)*ry*1.08;return{w:7,c:1,s:all?0:i,dl:all?1.2+i*.16:i?0:1.4,S:[zug([[sx,sy],[(sx+tx)/2,(sy+ty)/2+(tx<sx?-1:1)*8],[tx,ty]],nx(),3)]}})]}}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,8),n=Q.n,W=1640/n,bw=Math.min(210,W*.56),Y=850,H=500,x=i=>140+W*(i+.5);
  return{h:hd(s)+Q.B.map((b,i)=>box({v:b.label,al:'c',x:Math.round(x(i)-W/2+6),y:Y+20,w:Math.round(W-12),h:100,max:50,min:26,g:'cl',dl:380+i*90})+`<div class="wert" data-ty0="${Y-100}" data-bd="${1050+i*90}" data-ty="${Array.from({length:Q.K},(_,k)=>(Y-H*Math.max(0,Q.at(i,k))/Q.max-104).toFixed(1)).join(',')}">${box({v:Q.text(i),al:'c',x:Math.round(x(i)-W/2+6),y:0,w:Math.round(W-12),h:88,va:'b',max:66,min:28,g:'cw',k:b.hl?'gelb':'',dl:900+i*90})}</div>`).join(''),k:Q.K-1,
    z:sec=>[unter(mess(sec,'.hd'),{dl:1.15}),linie(120,Y+2,1800,Y,{w:8,dl:.75}),...Q.B.map((b,i)=>({t:'saeule',w:7,c:b.hl?1:0,x:x(i)-bw/2,b:bw,y:Y,dl:1.05+i*.09,S:[],v:Q.V[i].length?Array.from({length:Q.K},(_,k)=>H*Math.max(0,Q.at(i,k))/Q.max):[0]}))]}},
image(s){const im=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full',ar=DESIGN.aspect(im)||1.5,hoch=ar<1,H=t?(full?760:700):860,w=Math.min(full?1500:hoch?900:1160,H*ar),h=Math.min(H,w/ar),neben=t&&!full&&w<1200&&hoch,x=neben?1760-w:(1920-w)/2,y=t&&!neben?80:(1080-h)/2-(full?20:0);
  return{h:`<div class="foto" data-in="60" style="left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.round(w)}px;height:${Math.round(h)}px"><img src="${im}" alt=""></div>`+(neben?box({v:s.title,x:120,y:y+40,w:1760-w-220,h:240,max:90,min:38,tag:'h2',k:'gr',dl:380})+box({v:s.text,x:120,y:y+320,w:1760-w-220,h:360,max:56,min:28,dl:700}):box({v:s.title,al:'c',x:200,y:Math.round(y+h+24),w:1520,h:s.text?84:120,va:'m',max:66,min:30,tag:'h2',k:'gelb',dl:380})+box({v:s.text,al:'c',x:240,y:Math.round(y+h+110),w:1440,h:76,max:48,min:26,dl:700})),k:stepsIn(s.title,s.text),z:()=>[rahmen(x-14,y-14,w+28,h+28,{dl:.2})]}},
custom:s=>({h:s.html||'',k:s.steps||0,z:()=>[]})};
SL.figure=SL.stage=s=>s.text&&!s.title?SL.big(s):SL.text(s);
/* ---------- Schwamm ---------- */
/* Fläche, die nach p (0 bis 4 Bahnen) noch nicht gewischt ist, als Punkte im Uhrzeigersinn; Bahnen laufen abwechselnd nach rechts und links */
const rest=p=>{const b=Math.min(BAHN,Math.floor(p)),f=p-b,h=1080/BAHN,y=b*h,Y=y+h;if(b>=BAHN)return null;const x=(b%2?1-f:f)*1980-30,s=34;/* schräge Kante */return b%2?[[-40,y],[x+s,y],[x-s,Y],[1960,Y],[1960,1090],[-40,1090]]:[[x+s,y],[1960,y],[1960,1090],[-40,1090],[-40,Y],[x-s,Y]]};
const clip=P=>P?`polygon(${P.map(([a,b])=>`${a.toFixed(1)}px ${b.toFixed(1)}px`).join(',')})`:'polygon(0 0,0 0,0 0)';
/* Text wird angeschrieben: fertige Zeilen und die laufende Zeile bis zur Kreide */
const zeilen=(n,p,w,lh,y0)=>{const i=Math.min(n-1,Math.floor(p)),f=p>=n?1:p-i,o=60,x=-o+(w+o*2)*f,a=y0-lh*.35,y=y0+i*lh-(i?lh*.02:lh*.35),Y=y0+(i+1)*lh+(i===n-1?lh*.4:-lh*.02);return i?[[-o,a],[w+o,a],[w+o,y],[x,y],[x,Y],[-o,Y]]:[[-o,a],[x,a],[x,Y],[-o,Y]]};
/* ---------- Tafelgrund: Spuren vom letzten Wischen, dreimal verschieden ---------- */
let BG=null,KORN=null;const grund=C=>BG||(BG=[0,1,2].map(m=>{const c=document.createElement('canvas');c.width=480;c.height=270;const g=c.getContext('2d'),r=rnd(31+m*17);g.fillStyle=K.css(C);g.fillRect(0,0,480,270);
  /* breite, fast unsichtbare Schlieren: viele dünne Bögen übereinander */for(let b=0;b<BAHN;b++)for(let j=0;j<70;j++){const y=(b+r())*270/BAHN,x=r()*480,l=60+r()*260,d=r()*10-5;g.strokeStyle=r()<.72?`rgba(255,255,255,${(.006+r()*.014).toFixed(4)})`:`rgba(0,0,0,${(.01+r()*.03).toFixed(4)})`;g.lineWidth=2+r()*9;g.beginPath();g.moveTo(x-l/2,y);g.quadraticCurveTo(x,y+d,x+l/2,y+d*.4);g.stroke()}return c}));
/* Körnung: Flecken in Tafelfarbe über der Kreide, so bricht jeder Strich auf wie echte Kreide */
const korn=C=>{if(KORN)return KORN;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256),r=rnd(5),L=Array.from({length:32*32},()=>r());for(let i=0;i<65536;i++){const x=i%256,y=i>>8,a=L[(x>>3)+(y>>3)*32],q=r(),o=i*4;d.data[o]=C[0];d.data[o+1]=C[1];d.data[o+2]=C[2];d.data[o+3]=q<.13+a*.16?80+r()*120:q<.5?r()*30:0}g.putImageData(d,0,0);return KORN=`url(${c.toDataURL()})`};
/* ---------- Formen zeigen ---------- */
const SH=new Map();
function formen(sec){const r=X_.R[sec._n];if(!r)return[];SEED=7+sec._n*131;const L=(r.z?r.z(sec):[]).filter(Boolean);SH.set(sec._n,L);return L}
const neu=(i)=>{const L=SH.get(i)||[];return{i,L,f:DESIGN.feder(Math.max(1,L.length*2),6.2)}};
const ziel=(Q,k,now)=>Q.L.forEach((q,j)=>{const on=k>=(q.s||0)?1:0,v=q.v?q.v[Math.min(k,q.v.length-1)]:0;if(now){Q.f.set(j*2,on);Q.f.set(j*2+1,v)}else{Q.f.to(j*2,on,on?(q.s&&q.s===k||!k?q.dl||0:0):0);Q.f.to(j*2+1,v,k?0:q.dl||0)}});
function strokes(g,S,p){let L=0;const len=S.map(P=>{let n=0;for(let i=1;i<P.length;i++)n+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);L+=n;return n});let R=L*p;g.beginPath();S.forEach((P,j)=>{if(R<=0)return;g.moveTo(P[0][0],P[0][1]);if(R>=len[j]-.01){for(let i=1;i<P.length-1;i++)g.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);if(P.length>1)g.lineTo(...P[P.length-1])}
  else{let r=R;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(r<d){const u=r/d;g.lineTo(P[i-1][0]+(P[i][0]-P[i-1][0])*u,P[i-1][1]+(P[i][1]-P[i-1][1])*u);break}r-=d;const n=P[i+1];n?g.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+n[0])/2,(P[i][1]+n[1])/2):g.lineTo(P[i][0],P[i][1])}}R-=len[j]});g.stroke()}
const schraff=(g,x,y,w,h,off)=>{g.beginPath();for(let d=-h;d<w;d+=19){g.moveTo(x+d,y+h);g.lineTo(x+d+h,y)}g.stroke()};
function malen(g,Q,C){const x=Q.f.x;g.lineCap='round';g.lineJoin='round';Q.L.forEach((q,j)=>{const p=K.clamp(x[j*2]),v=Math.max(0,x[j*2+1]);if(p<.002)return;const col=K.css(C[q.c||0],.94);g.strokeStyle=col;g.lineWidth=q.w;
  if(q.t==='saeule'){if(v<2)return;const y=q.y-v;g.save();g.beginPath();g.rect(q.x,y,q.b,v);g.clip();g.lineWidth=5;g.strokeStyle=K.css(C[q.c||0],q.c?.8:.55);const H=Math.ceil(v/19)*19;schraff(g,q.x,q.y-H,q.b,H);g.restore();g.lineWidth=q.w;g.strokeStyle=col;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+1.5,y+1);g.lineTo(q.x+q.b,y-1.5);g.lineTo(q.x+q.b-1,q.y);g.stroke();return}
  strokes(g,q.S,p);
  if(q.t==='torte'&&v>.001){g.save();g.beginPath();g.moveTo(q.x,q.y);g.arc(q.x,q.y,q.r,-PI/2,-PI/2+2*PI*Math.min(1,v));g.closePath();g.clip();g.strokeStyle=K.css(C[1],.85);g.lineWidth=6;schraff(g,q.x-q.r,q.y-q.r,q.r*2,q.r*2);g.restore();g.strokeStyle=K.css(C[1],.94);g.lineWidth=7;g.beginPath();g.moveTo(q.x,q.y-q.r);g.lineTo(q.x,q.y);const a=-PI/2+2*PI*Math.min(1,v);g.lineTo(q.x+Math.cos(a)*q.r,q.y+Math.sin(a)*q.r);g.stroke()}})}
/* Strichliste: jeder fünfte Strich geht quer durch */
function liste(g,n,N,C){const G=Math.ceil(N/5),X0=1816-G*66;g.lineCap='round';g.strokeStyle=K.css(C,.8);g.lineWidth=5;for(let j=0;j<Math.ceil(n);j++){const p=K.clamp(n-j),q=Math.floor(j/5),m=j%5,x=X0+q*66,r=rnd(j+3),a=r()*3-1.5,b=r()*3-1.5;g.beginPath();if(m<4){const X=x+m*11;g.moveTo(X+a,1008);g.lineTo(X+a+(b-a)*p,1008+40*p)}else{g.moveTo(x-9,1042+a);g.lineTo(x-9+54*p,1042+a-(30+a-b)*p)}g.stroke()}}
return{zahl:'blend',
setup(spec){X_=spec;X_.R=[];SH.clear();return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n);X_.R[i]=r;
  return{html:r.h+src(s)+(s.tag?box({k:'d-tag',x:120,y:30,w:900,h:36,max:26,min:18,v:s.tag,dl:0}):''),steps:r.k,st:[{}]}},
end:()=>({st:[{ende:1}]}),
mount(sec){if(sec.classList.contains('quellen'))return;formen(sec);const S=DESIGN.lay(sec);if(S&&S.i===sec._n&&S.cur.i===sec._n&&!S.cur.L.length){S.cur=neu(S.i);ziel(S.cur,S.k)}},
layer:()=>({screen:true,
init(st){const c=DESIGN.col('--bg');st.style.setProperty('--korn',korn(c));return{f:DESIGN.feder(1,6),cur:{i:-1,L:[],f:DESIGN.feder(1)},alt:[],bg:0,b0:0,naß:[]}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;const n=i+(DESIGN.stOf(i,k).ende?0:1);S.f.to(0,n);if(first)S.f.set(0,Math.max(0,n-1)),S.f.to(0,n,.6);
  if(S.cur.i!==i){if(!first&&S.cur.i>=0){S.alt.push({...S.cur,p:0});S.b0=S.bg}S.bg=i%3;S.cur=neu(i)}S.i=i;S.k=k;ziel(S.cur,k);return 2.6},
update(st,S,id,L,s,t,T,dt){S.f.step(dt);S.cur.f.step(dt);S.alt.forEach(q=>{q.f.step(dt);q.p=dt?q.p+dt/WISCH*BAHN:99});S.alt=S.alt.filter(q=>q.p<BAHN+5.5)},
paint(g,S){const C=S.C||(S.C=[DESIGN.col('--ink'),DESIGN.col('--accent'),DESIGN.col('--blau')]),B=grund(DESIGN.col('--bg'));g.imageSmoothingEnabled=true;g.drawImage(B[S.bg],0,0,1920,1080);malen(g,S.cur,C);
  for(const q of S.alt){const P=rest(Math.min(BAHN,q.p));if(P){/* noch nicht gewischt: alte Tafel samt Zeichnung */g.save();g.beginPath();P.forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.clip();g.drawImage(B[S.b0],0,0,1920,1080);malen(g,q,C);g.restore()}
    /* nasse Bahnen: gerade gewischt am dunkelsten, trocknen von vorn nach hinten */const h=1080/BAHN;for(let b=0;b<BAHN;b++){const f=q.p-b;if(f<=0)continue;const G=g.createLinearGradient(b%2?1920:0,0,b%2?0:1920,0),e=Math.min(1,f);for(let j=0;j<=6;j++){const u=j/6;G.addColorStop(u,u>e?'rgba(0,0,0,0)':`rgba(4,14,10,${(.34*Math.exp(-(f-u)*.62)).toFixed(3)})`);if(u<e&&u+1/6>e&&e<1)G.addColorStop(Math.min(1,e+.001),'rgba(0,0,0,0)')}g.fillStyle=G;g.fillRect(0,b*h,1920,h+.5)}}
  liste(g,Math.max(0,S.f.x[0]),Core.slides.length-1,C[0])},
stat(S,id,L,i,k){S.alt=[];S.bg=i%3;S.i=i;S.k=k;S.cur=neu(i);ziel(S.cur,k,true);S.f.set(0,i+(DESIGN.stOf(i,k).ende?0:1))}}),
way(){return{base:760,
in(e,dl,dir,first){const n=e.classList.contains('d-b')&&e.firstElementChild,q=n&&(n.querySelector('.t')||n);if(!q||!n.offsetHeight){glide(e,'in',{},{from:{o:0},duration:e.classList.contains('foto')?700:420,delay:dl,easing:EZ.in,flat:true});return}
  /* So schnell, wie man eine Zeile anschreibt, bei viel Text zügiger */const lh=parseFloat(getComputedStyle(q).lineHeight)||n.offsetHeight,N=Math.max(1,Math.round(n.offsetHeight/lh)),w=e.clientWidth,r=e._r,lw=n.scrollWidth,du=Math.min(1500,Math.max(420,N*Math.min(760,240+w*.34)));
  glide(e,'in',{},{from:{o:0},duration:60,delay:dl,flat:true});flow(e,'schreib',N,du,x=>{e.style.clipPath=x[0]>=N-.002?'':clip(zeilen(N,Math.max(0,x[0]),w,lh,n.offsetTop))},{from:0,dl,ease:K.bez(.3,.1,.45,1)})},
out(e){fade(e,false,0,260)},
leave(st,el){const t=flow(el,'wisch',BAHN,WISCH*1000,x=>{el.style.clipPath=clip(rest(x[0]))},{from:0,ease:x=>x,done(){if(el._out)el.remove()}})},
back(st,old,el){flow(el,'wisch',0,0,()=>{el.style.clipPath=''})},
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
