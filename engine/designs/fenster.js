/* ===== Design "fenster": ein Ausschnitt, der sein Format wechselt =====
   Dunkler Grund, darauf ein Fenster in ein Foto oder Video. Dieses Fenster ist das durchgehende Element: Es ist mal ein Spalt, mal Breitbild, mal hochkant, mal das ganze Bild,
   teilt sich in mehrere Fenster (Karten, Vergleich) oder in Balken, und seine Größe bedeutet etwas (71 % = es füllt 71 % der Breite). Text macht dem Fenster Platz oder nimmt ihm welchen weg.
   Neues Bild: Das Fenster schließt sich zu einem Lichtspalt, wandert und geht am neuen Platz mit dem neuen Bild auf. Gleiches Bild: Es gleitet und zeigt einen anderen Teil davon.
   Schrift ist klein wie ein Untertitel und blendet nur ein, die Bewegung gehört dem Bild. Alles langsam.
   Ein Fenster: r = Rechteck, f = Rahmen, den das Bild füllt (sonst die ganze Bühne), at = [Stelle x, y (0 bis 1), Vergrößerung], dim abdunkeln, soft unscharf, shade dunkler Verlauf unten, src Bild */
DESIGN.add('fenster',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,W=1920,H=1080,GO=K.bez(.6,0,.12,1),SHUT=K.bez(.55,0,.35,1),WIDE=K.bez(.4,0,.08,1),N=15,SLIT=6,CLOSE=.4;
let X_={};
const VIEWS=[[.5,.45,1],[.3,.5,1.4],[.72,.42,1.55],[.5,.62,1.3],[.24,.35,1.6],[.78,.6,1.35]];
const T=(s,o)=>box({tag:'h2',cls:'h',...o,v:s}),lineOf=p=>{const t=PJ._.tx(p);return`<p class="t ink"${t.attrs}>${PJ._.md(t.text)}</p>`};
/* ---------- Folien ----------
   Jede Vorlage gibt {h: HTML, w: [je Klick eine Liste von Fenstern], k: Klicks}. data-ys = senkrechter Versatz je Klick, data-al = Deckkraft je Klick */
const SL={
title(s,n){if(n)return{h:T(s.title,{x:620,y:240,w:1180,h:s.sub?430:600,max:190,min:60,va:s.sub?'b':'m'})+box({x:620,y:710,w:1100,h:150,max:54,min:30,v:s.sub}),w:[[{r:[180,0,320,H]}]]};
  return{h:T(s.title,{x:140,y:826,w:1640,h:s.sub?124:200,max:112,min:48,al:'c',va:'m',tag:'h1'})+box({x:260,y:956,w:1400,h:64,max:46,min:28,al:'c',v:s.sub}),w:[[{r:[0,0,W,790]}]]}},
number(s,n){const q=shares(s),v=value(s),two=s.kind&&s.label&&s.title,L=two?s.label:s.label||s.title,num=o=>box({min:90,va:'b',...o,v,tag:'div',cls:'h nr'}),head=(x,y,w,al)=>two?T(s.title,{x,y,w,h:70,max:52,min:28,al}):'';
  if(q){const lo=Math.min(...q),hi=Math.max(...q);
    if(n%2&&hi<=58)return{h:num({x:110,y:650,w:860,h:320,max:330})+box({x:1010,y:two?740:700,w:800,h:two?230:262,max:58,min:30,va:'b',v:L})+head(1010,650,800),w:q.map(p=>[{r:[0,0,W,10.8*p]}])};
    if(hi<=66){const x=19.2*hi+90,w=W-x-90;return{h:head(x,150,w)+num({x,y:300,w,h:400,max:380})+box({x,y:730,w,h:240,max:56,min:28,v:L}),w:q.map(p=>[{r:[0,0,19.2*p,H]}])}}
    if(hi<=76){const w=19.2*(100-hi)-130;return{h:head(70,150,w)+num({x:70,y:360,w,h:300,max:300,min:60})+box({x:70,y:690,w,h:300,max:50,min:26,v:L}),w:q.map(p=>[{r:[W-19.2*p,0,19.2*p,H]}])}}
    return{on:1,h:head(110,500,1100)+num({x:110,y:540,w:1100,h:290,max:320})+box({x:110,y:880,w:1100,h:130,max:56,min:28,v:L}),w:q.map(p=>[{r:[0,0,19.2*p,H],shade:1}])}}
  if(n%2)return{h:num({x:160,y:630,w:1600,h:250,max:250,al:'c',va:'m'})+box({x:310,y:890,w:1300,h:110,max:52,min:28,al:'c',v:L}),w:[[{r:[610,80,700,520],f:[430,-40,1060,760]}]]};
  return{h:num({x:110,y:640,w:1080,h:340,max:340,va:'m'})+box({x:1240,y:660,w:570,h:300,max:58,min:30,va:'m',v:L}),w:[[{r:[620,0,1300,600]}]]}},
text(s,n){const P=list(s.points).slice(0,7),k=P.length;
  if(!k){if(n%2)return{h:T(s.title,{x:800,y:120,w:1010,h:340,max:120,min:44,va:'b'})+box({x:800,y:510,w:1010,h:460,max:62,min:28,v:s.text}),w:[[{r:[0,0,660,H]}]]};
    return{h:T(s.title,{x:110,y:630,w:760,h:370,max:112,min:40})+box({x:960,y:640,w:850,h:360,max:62,min:28,v:s.text}),w:[[{r:[0,0,1300,570]}]]}}
  const rev=s.build!=='none'&&k>1,st=i=>rev?{step:i,past:.62,dl:i?260:200}:{dl:200+i*140},K_=rev?k:1;
  /* Text oben schiebt das Fenster nach unten weg */
  if(n%2===0){const y0=s.text?290:200,rh=Math.min(126,(s.text?560:640)/k);return{h:T(s.title,{x:110,y:62,w:1700,h:116,max:88,min:40,va:'m'})+box({x:110,y:182,w:1700,h:78,max:52,min:28,v:s.text})+P.map((p,i)=>box({x:110,y:y0+i*rh,w:1700,h:rh-20,max:64,min:28,g:'p',va:'m',html:lineOf(p),...st(i)})).join(''),
    w:Array.from({length:K_},(_,j)=>{const y=y0+(rev?j+1:k)*rh+24;return[{r:[0,y,W,H-y]}]}),k:K_-1}}
  /* Text unten steigt wie ein Abspann und schiebt das Fenster nach oben zu */
  const rh=Math.min(112,(s.text?500:600)/k),y0=1016-k*rh,ty=y0-(s.text?204:124),ys=Array.from({length:K_},(_,j)=>rev?(k-1-j)*rh:0),at=` data-ys="${ys.map(q=>q.toFixed(1)).join(',')}"`;
  return{h:T(s.title,{x:210,y:ty,w:1500,h:104,max:80,min:36,al:'c',va:'m',attrs:at})+box({x:210,y:y0-100,w:1500,h:78,max:52,min:28,al:'c',v:s.text,attrs:at})+P.map((p,i)=>box({x:210,y:y0+i*rh,w:1500,h:rh-16,max:60,min:28,g:'p',al:'c',va:'m',html:lineOf(p),attrs:at,...st(i)})).join(''),w:ys.map(d=>[{r:[0,0,W,ty+d-44]}]),k:K_-1}},
big(s,n){const v=s.text||s.title;return n%2?{h:box({x:210,y:130,w:1500,h:480,max:150,min:52,al:'c',va:'b',v,cls:'h'}),w:[[{r:[0,700,W,170]}]]}:{on:1,h:box({x:210,y:180,w:1500,h:720,max:168,min:56,al:'c',va:'m',v,cls:'h'}),w:[[{r:[0,0,W,H],soft:.92,dim:.5}]]}},
quote(s,n){const Q=PJ._.QM[String(X_.lang||'de').slice(0,2)]||PJ._.QM.de,t=PJ._.tx(s.quote||s.text),has=/^["„“«]/.test(t.text),html=`<p class="h"${t.attrs}>${has?'':Q[0]}${PJ._.md(t.text)}${has?'':Q[1]}</p>`;
  if(n%2)return{on:1,h:box({x:260,y:200,w:1400,h:560,max:120,min:40,al:'c',va:'m',html})+box({x:360,y:800,w:1200,h:80,max:44,min:26,al:'c',v:s.author}),w:[[{r:[0,0,W,H],soft:.92,dim:.55}]],k:t.steps};
  return{h:box({x:210,y:540,w:1500,h:s.author?330:430,max:92,min:36,al:'c',va:'m',html})+box({x:360,y:900,w:1200,h:80,max:42,min:26,al:'c',va:'m',v:s.author}),w:[[{r:[770,70,380,420],f:[620,10,680,560]}]],k:t.steps}},
question(s){const a=!!s.answer;return{h:T(s.question||s.title,{x:210,y:a?110:150,w:1500,h:a?390:500,max:140,min:48,al:'c',va:a?'b':'b'})+(a?box({x:210,y:626,w:1500,h:390,max:100,min:36,al:'c',va:'m',v:s.answer,cls:'h on',step:1,dl:620}):''),
  w:a?[[{r:[0,562,W,SLIT]}],[{r:[0,562,W,H-562],soft:.75,dim:.5}]]:[[{r:[0,730,W,190]}]],k:a?1:0}},
/* Vergleich: Das Fenster, um das es gerade nicht geht, schließt sich zu einem Spalt */
compare(s){const foc=s.build!=='none',C=[s.left||{},s.right||{}],m=Math.max(...C.map(c=>(c.text?plain(c.text).length>34?2:1:0)+list(c.points).length)),y=s.title?176:84,h=(m<2?620:m<3?550:470)+(s.title?0:92),X=[110,990],al=['1,1,.62','1,.62,1'],big=i=>[X[i],y,820,h],shut=i=>[i?X[1]+820-SLIT:X[0],y,SLIT,h];
  return{h:(s.title?T(s.title,{x:110,y:56,w:1700,h:88,max:64,min:34,al:'c',va:'m'}):'')+C.map((c,i)=>{const L=[c.text,...list(c.points)].filter(Boolean),at=foc?` data-al="${al[i]}"`:'';return(c.head?T(c.head,{x:X[i],y:y+h+28,w:820,h:96,max:76,min:36,g:'ch',va:'m',tag:'h3',attrs:at}):'')+(L.length?box({x:X[i],y:y+h+(c.head?136:36),w:820,h:1012-y-h-(c.head?136:36),max:52,min:26,g:'cp',html:L.map(p=>lineOf(p)).join(''),attrs:at}):'')}).join(''),
  w:(foc?[[1,1],[1,0],[0,1]]:[[1,1]]).map(o=>o.map((q,i)=>({r:q?big(i):shut(i),f:C[i].img?[X[i]-60,y-60,940,h+120]:null,src:C[i].img}))),k:foc?2:0}},
cards(s){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),k=C.length||1,all=s.build==='all',gap=k>4?28:44,w=(1700-gap*(k-1))/k,TOP=[40,150,0,110,30,130],t0=s.title?184:80,txt=C.some(c=>c.text),base=!txt?800:C.some(c=>c.text&&plain(c.text).length>w/13)?690:760;
  return{h:(s.title?T(s.title,{x:110,y:58,w:1700,h:96,max:72,min:36}):'')+C.map((c,i)=>{const x=110+i*(w+gap),st=all?{dl:200+i*140}:{step:i,dl:i?520:300};return T(c.head||c.title,{x,y:base+26,w,h:txt?90:200,max:64,min:26,g:'h',va:txt?'m':'t',tag:'h3',...st})+box({x,y:base+126,w,h:886-base,max:46,min:24,g:'t',v:c.text,...st})}).join(''),
    w:Array.from({length:all?1:k},(_,j)=>C.map((c,i)=>{const x=110+i*(w+gap),y=t0+TOP[i],o=all||i<=j,h=base-y;return{r:[x,y,o?w:SLIT,h],f:c.img?[x-40,y-40,w+80,h+80]:null,src:c.img}})),k:all?0:k-1}},
/* Balken sind Fenster in dasselbe Bild */
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,0);const B=list(s.bars).slice(0,9),n=B.length||1,V=B.map(b=>list(b.value).map(Number)),ks=Math.max(1,...V.map(v=>v.length)),at=(v,k)=>v[Math.min(k,v.length-1)],mx=s.max||Math.max(1e-9,...V.flat()),gap=n>5?26:56,w=(1700-gap*(n-1))/n,base=890,Hm=s.title?560:680,hh=v=>Math.max(8,v/mx*Hm),dec=s.dec??Math.max(...V.flat().map(q=>(String(q).split('.')[1]||'').length)),hl=B.some(b=>b.hl);
  return{h:(s.title?T(s.title,{x:110,y:56,w:1700,h:104,max:76,min:36}):'')+B.map((b,i)=>{const x=110+i*(w+gap),L=V[i].map(v=>FORM.num(v,{dec})+(s.suf||''));return box({x:x-gap/2,y:base-hh(V[i][0])-94,w:w+gap,h:82,max:72,min:26,g:'v',al:'c',va:'b',v:L.length>1?{text:L[0],fx:'roll',v:L}:L[0],tag:'div',cls:'h nr',dl:300+i*70,attrs:` data-ys="${Array.from({length:ks},(_,k)=>(hh(V[i][0])-hh(at(V[i],k))).toFixed(1)).join(',')}"`})+box({x:x-gap/2+4,y:base+22,w:w+gap-8,h:92,max:42,min:20,g:'l',al:'c',v:b.label,dl:200+i*70})}).join(''),
    w:Array.from({length:ks},(_,k)=>B.map((b,i)=>{const h=hh(at(V[i],k));return{r:[110+i*(w+gap),base-h,w,h],dim:hl&&!b.hl?.5:0}})),k:ks-1}},
/* Bild: Format richtet sich nach dem Foto. Punkte mit "at" und "zoom" sind Kamerafahrten im Bild, ihr Text läuft als Untertitel */
image(s,n){const src=PJ._.imgSrc(s.img,X_),ar=DESIGN.aspect(src)||1.5,P=list(s.points),cap=s.title,t=s.text,cr=(x,y,w,al)=>s.credit?box({k:'d-src',x,y,w,h:30,max:22,min:16,al:al||'r',v:s.credit,dl:700}):'',look=[...(s.at||[.5,.42]),s.zoom||1];
  const shot=p=>p&&p.at?[p.at[0],p.at[1],p.zoom||p.at[2]||2]:look,first=cap||t?1:0,k=P.length?P.length-1+first:0,ws=q=>P.length?Array.from({length:k+1},(_,j)=>[{...q,at:shot(P[j-first])}]):[[{...q,at:look}]];
  const subs=o=>P.map((p,i)=>box({min:28,al:'c',va:'m',...o,html:lineOf(p),step:i+first||null,until:i<P.length-1?i+first+1:null,dl:i+first?700:200})).join(''),un=P.length&&first?{until:1}:{};
  if(s.fit==='full'){const x=110,w=1360;return{on:1,h:(cap?T(cap,{x,y:t?760:820,w,h:t?150:170,max:112,min:44,va:'b',...un}):'')+box({x,y:924,w,h:80,max:48,min:28,v:t,...un})+subs({x:210,y:860,w:1500,h:150,max:62,va:'b'})+cr(1310,1034,580),w:ws({r:[0,0,W,H],shade:1}),k}}
  if(ar<.95&&!P.length){const ww=Math.round(H*Math.max(.55,ar)),f=n%2,x=f?W-ww-170:170,tx=f?110:x+ww+90,w=f?x-200:W-tx-110;return{h:(cap?T(cap,{x:tx,y:330,w,h:t?380:420,max:120,min:44,va:t?'b':'m'}):'')+box({x:tx,y:740,w,h:230,max:50,min:26,v:t})+cr(tx,1034,w,'l'),w:[[{r:[x,0,ww,H],f:[x,0,ww,H],at:look}]]}}
  /* abwechselnd randlos breit und als freistehendes Bild in seinem eigenen Format */const own=n%2&&ar<2,h=own?760:Math.min(850,Math.max(560,W/Math.max(1.4,ar))),w=own?h*ar:W,x=(W-w)/2,y=own?70:(850-h)/2;return{h:(cap?T(cap,{x:160,y:t?868:884,w:1600,h:t?86:120,max:t?70:88,min:32,al:'c',va:'m',...un}):'')+box({x:210,y:956,w:1500,h:62,max:42,min:24,al:'c',va:'m',v:t,...un})+subs({x:210,y:872,w:1500,h:142,max:62})+cr(1310,1040,580),w:ws({r:[x,y,w,h],f:[x,y,w,h]}),k}},
custom(s){return{h:s.html||'',w:[[{r:[0,H-90,W,90]}]],k:s.steps||0}}};
SL.figure=SL.stage=(s,n)=>s.text&&!s.title?SL.big(s,n):SL.text(s,n);
/* ---------- Bilder ---------- */
/* Weichgezeichnete kleine Fassung: dreimal Mittelwert in beide Richtungen */
const blur=(im,w0,h0)=>{const w=240,h=Math.max(8,Math.round(w*h0/w0)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);try{const D=g.getImageData(0,0,w,h),d=D.data,o=new Float32Array(w*h),R=7;
  for(let ch=0;ch<3;ch++){for(let i=0;i<w*h;i++)o[i]=d[i*4+ch];for(let r=0;r<3;r++)for(const[len,cnt,st,sk]of[[w,h,1,w],[h,w,w,1]])for(let j=0;j<cnt;j++){const L=new Float32Array(len);let s=0;const v=i=>o[j*sk+Math.max(0,Math.min(len-1,i))*st];for(let i=-R;i<=R;i++)s+=v(i);for(let i=0;i<len;i++){L[i]=s/(2*R+1);s+=v(i+R+1)-v(i-R)}for(let i=0;i<len;i++)o[j*sk+i*st]=L[i]}for(let i=0;i<w*h;i++)d[i*4+ch]=o[i]}
  g.putImageData(D,0,0);let a=[0,0,0];for(let i=0;i<w*h;i++)for(let j=0;j<3;j++)a[j]+=d[i*4+j];return{c,avg:a.map(x=>x/(w*h))}}catch(e){return{c,avg:[90,90,90]}}};
const PIC=new Map(),VID=/^data:video|\.(mp4|m4v|mov|webm)$/i;
const pic=key=>{let q=PIC.get(key);if(q)return q;q={ok:false,im:null,w:3,h:2};PIC.set(key,q);const set=(im,w,h)=>{q.im=im;q.w=w;q.h=h;const b=blur(im,w,h);q.soft=b.c;q.avg=b.avg;q.ok=true;dispatchEvent(new Event('praesi-asset'))};
  if(!key){/* Deck ganz ohne Bilder: ein ruhiges Licht in den Farben des Decks */const c=document.createElement('canvas');c.width=480;c.height=270;const g=c.getContext('2d'),A=DESIGN.col('--accent','#C98B4A'),I=DESIGN.col('--ink');g.fillStyle=K.css(K.mix(A,[0,0,0],.72));g.fillRect(0,0,480,270);[[120,230,260,A,.95],[400,60,220,K.mix(A,I,.55),.8],[260,140,150,I,.35]].forEach(([x,y,r,f,a])=>{g.fillStyle=K.soft(g.createRadialGradient(x,y,0,x,y,r),f,a,0);g.fillRect(0,0,480,270)});const b=blur(c,480,270);set(b.c,240,b.c.height);return q}
  if(VID.test(key)&&typeof clipVideo==='function'){const C=clipVideo(key);q.vid=C;const go=()=>{const v=C.v;if(v&&v.videoWidth)set(v,v.videoWidth,v.videoHeight)};if(C.v){if(C.v.readyState>=2)go();else C.v.addEventListener('loadeddata',go)}return q}
  const p=DESIGN.photo(key,z=>go(z)),go=z=>{set(z.im,z.im.naturalWidth,z.im.naturalHeight);/* fertig entpackt halten, sonst ruckelt das erste Zeichnen */if(window.createImageBitmap)createImageBitmap(z.im).then(b=>{q.im=b}).catch(()=>{})};if(p.ok)go(p);return q};
/* ---------- Fenster rechnen ---------- */
const vec=o=>{const r=o.r,f=o.f||[0,0,W,H],a=o.at||[.5,.45,1];return[...r,...f,a[0],a[1],Math.log(a[2]||1),o.dim||0,o.soft||0,o.shade||0,SLIT]};
/* ein Rechteck in n Streifen: So wird aus einem Fenster mehrere und umgekehrt, ohne dass etwas aufblitzt */
const slices=(v,n)=>Array.from({length:n},(_,i)=>{const q=v.slice();q[0]=v[0]+v[2]*i/n;q[2]=v[2]/n;return q});
const zero=()=>Array(N).fill(0);
const winAt=(v,src,o=1)=>({v,vel:zero(),a:v.slice(),v0:zero(),to:v.slice(),o,vo:0,ao:o,o0:0,tO:o,src,next:src});
/* Öffnung über die Zeit: schließen, Bild tauschen, öffnen. Gleiches Bild: nur (weiter) öffnen */
const opening=(w,p)=>{if(w.next===w.src&&!w.cut)return w.ao+(w.tO-w.ao)*WIDE(p);const c=w.cut;return p<c?w.ao*(1-SHUT(p/c)):w.tO*WIDE((p-c)/(1-c))};
/* Restschwung nach einem schnellen Klick, bis zur Zeit d ausgelaufen */
const EMA=(t,d=.6)=>t<d?t*Math.pow(1-t/d,2):0;
const toneOf=(S,src)=>{const q=pic(src),B=S.C.bg;return!q.ok?B:S.C.light?K.mix(B,q.avg,.07):K.mix(B,q.avg.map(x=>x*26/Math.max(26,...q.avg)),.8)};
const lift=(el,k,now)=>{for(const e of el.querySelectorAll('[data-ys],[data-al]')){const at=a=>{const L=e.dataset[a].split(',');return+L[Math.min(k,L.length-1)]};
  if(e.dataset.ys){const f=x=>{e.style.transform=Math.abs(x[0])<.02?'':`translateY(${x[0].toFixed(2)}px)`},y=at('ys');flow(e,'ys',[y],now?0:1100,f,{ease:GO})}
  if(e.dataset.al){const n=e.firstElementChild,f=x=>{n.style.opacity=x[0]>.999?'':x[0].toFixed(3)};flow(e,'al',[at('al')],now?0:900,f)}}};
const texts=el=>[...el.querySelectorAll('.d-b,.quellen,.q-h,.q-col,.q-f')].filter(e=>!e.parentElement.closest('.d-b,.quellen'));
return{
setup(spec){X_=spec;PIC.clear();const all=[],put=k=>{const s=k&&PJ._.imgSrc(k,spec);if(s&&!all.includes(s))all.push(s);return s};
  /* welche Folie welches Bild zeigt: das eigene, sonst das der Folie davor (ein anderer Teil davon) */
  const own=spec.slides.map(s=>{const L=[s.img,...list(s.cards).map(c=>c&&c.img),(s.left||{}).img,(s.right||{}).img].filter(Boolean).map(put);return L[0]}),firstPic=own.find(Boolean)||'';let cur=firstPic,n=0;
  const use=own.map(o=>{if(o&&o!==cur){cur=o;n=0;return[cur,0]}return[cur,o?0:n++]});return{all,use,last:cur}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n),[src,m]=X.use[i],V=s.at?[...s.at,s.zoom||1]:VIEWS[(m+(s.img?0:1))%VIEWS.length];
  const st=(r.w||[]).map(w=>({w:w.map(q=>({...q,at:q.at||(q.src?[.5,.42,1]:V),src:q.src?PJ._.imgSrc(q.src,X_):src}))}));
  /* Hochkant-Bild in einem schmalen Fenster: Das Fenster zeigt das ganze Bild und nicht nur ein Stück Mitte */
  if(lay!=='image'&&st.length)st[0].w.forEach((_,j)=>{const L=st.map(q=>q.w[j]).filter(Boolean),ar=DESIGN.aspect(L[0].src),x0=Math.min(...L.map(q=>q.r[0])),y0=Math.min(...L.map(q=>q.r[1])),x1=Math.max(...L.map(q=>q.r[0]+q.r[2])),y1=Math.max(...L.map(q=>q.r[1]+q.r[3]));if(ar&&ar<1&&(x1-x0)/(y1-y0)<1.25)L.forEach(q=>{q.f=[x0,y0,x1-x0,y1-y0];if(!s.at)q.at=[.5,.45,1]})});
  const dark=st.some(q=>q.w.some(w=>w.r[1]+w.r[3]>1000&&w.r[0]<400&&w.r[2]>700));
  /* Quelle liegt auf dem Bild: unten etwas abdunkeln, damit sie lesbar bleibt */if(dark&&s.src)st.forEach(q=>q.w.forEach(w=>{w.shade=w.shade||.75}));
  return{html:`<div class="f-s${r.on?' on':''}">${r.h}</div>`+(s.src?box({k:'d-src'+(dark?' on':''),x:110,y:1008,w:1200,h:34,max:23,min:18,v:s.src,dl:700}):'')+(s.tag?box({k:'d-tag'+(st[0]&&st[0].w.some(w=>w.r[1]<40&&w.r[0]<110&&w.r[2]>400)?' on':''),x:110,y:22,w:1200,h:36,max:24,min:18,v:s.tag,dl:200}):''),steps:Math.max(r.k||0,stepsIn(s.title,s.sub,s.text,s.value,s.label)),st}},
/* Quellen: Alle Bilder stehen noch einmal als schmale Streifen nebeneinander */
end(X){const A=(X.all.length?X.all:['']).slice(0,8),m=A.length,w=(600-12*(m-1))/m;return{st:[{w:A.map((src,i)=>{const x=i*(w+12);return{r:[x,0,w,H],f:[x+w/2-420,0,840,H],at:[.5,.45,1],src}})}]}},
layer:X=>({screen:true,
warm(j){const L=X.use[j]?[X.use[j][0]]:[];const s=Core.slides[j];((s&&s.st)||[]).forEach(q=>(q.w||[]).forEach(w=>L.push(w.src)));let ok=true;for(const k of new Set(L)){const q=pic(k);if(!q.ok)ok=false;else if(!q.w8){q.w8=1;const c=document.createElement('canvas');c.width=c.height=2;try{c.getContext('2d').drawImage(q.im,0,0,2,2)}catch(e){}}}return ok},
init(){return{w:null}},
show(st,S,id,L,i,k,dir,first,same){const Z=DESIGN.stOf(i,k).w||[];if(!Z.length)return 0;const to=Z.map(vec),op=first&&i===0&&k===0&&!reduced;S.C=S.C||this.cols();
  if(!S.w)S.w=op?to.map((v,j)=>winAt(v,Z[j].src,0)):to.map((v,j)=>winAt(v,Z[j].src));
  let w=S.w,Q=to.map((v,j)=>({v,src:Z[j].src}));S.join=null;
  if(w.length===1&&Q.length>1)w=slices(w[0].v,Q.length).map(v=>({...w[0],v,vel:w[0].vel.slice()}));
  else if(w.length>1&&Q.length===1){S.join=Q[0];Q=slices(Q[0].v,w.length).map(v=>({v,src:S.join.src}))}
  while(w.length<Q.length){const j=w.length,v=Q[j].v.slice();v[14]=0;w.push(winAt(v,Q[j].src,0))}
  w.forEach((x,j)=>{const q=Q[j];x.a=x.v.slice();x.v0=x.vel.slice();x.ao=x.o;x.o0=x.vo||0;x.re=null;if(q){x.to=q.v;x.tO=1;x.next=q.src;x.gone=0}else{x.to=x.v.slice();x.to[14]=0;x.tO=0;x.next=x.src;x.gone=1}
    /* Ist der Spalt schon fast zu, geht das Schließen entsprechend schneller. Geht er gerade noch auf, zählt der Schwung mit: sonst klappte er danach schlagartig zu */x.cut=x.next!==x.src?CLOSE*Math.max(.2,Math.sqrt(K.clamp(x.ao+.09*Math.max(0,x.o0)))):0});
  S.w=w;S.t=0;S.du=reduced||first&&!op?0:op?2.6:same?(Z.length===1&&Math.abs(to[0][10]-w[0].a[10])>.05?2.1:1.15):w.some(x=>x.cut)?2.1:1.6;S.b0=S.bg;S.b1=toneOf(S,Z[0].src);if(!S.b0||!S.du)S.bg=S.b1;return S.du+.05},
update(st,S,id,L,s,t,T,dt){if(!S.w)return;const now=reduced||!dt&&!S.du,p=now||!S.du?1:K.clamp(t/S.du),e=GO(p),m=now||!S.du?0:EMA(t);
  for(const x of S.w){const ov=x.v,oo=x.o;x.v=x.to.map((b,j)=>p>=1&&!m?b:x.a[j]+(b-x.a[j])*e+x.v0[j]*m);x.o=p>=1&&!m?x.tO:K.clamp(opening(x,p)+(now||!S.du?0:x.o0*EMA(t,x.cut?Math.min(.6,x.cut*S.du):.6)));x.vel=dt?x.v.map((q,j)=>(q-ov[j])/dt):zero();x.vo=dt?(x.o-oo)/dt:0;
    if(x.cut&&p>=x.cut||x.cut&&p>=1){x.src=x.next;x.cut=0;x.ao=0;x.o0=0;x.re=p}
    if(x.re!=null&&p<1){x.o=K.clamp(x.tO*WIDE((p-x.re)/(1-x.re)))}if(p>=1)x.re=null}
  if(p>=1&&!m){if(S.join){S.w=[winAt(S.join.v,S.join.src)];S.join=null}else if(S.w.some(x=>x.gone))S.w=S.w.filter(x=>!x.gone)}
  /* Wie lange ein Bild schon zu sehen ist: gilt für alle Fenster, die es zeigen, sonst passten zwei Hälften nicht zusammen */
  const A=S.age||(S.age={});for(const k in A)if(!S.w.some(x=>x.src===k))delete A[k];for(const x of S.w)A[x.src]??=0;for(const k in A)A[k]+=dt||0;
  if(S.b1){if(!S.b0)S.b0=S.b1;S.bg=K.mix(S.b0,S.b1,K.eio(p))}
  for(const[k,q]of PIC)if(q.vid&&q.vid.v&&q.ok){const on=S.w.some(x=>x.src===k||x.next===k),v=q.vid.v;if(on&&v.paused)v.play().catch(()=>{});else if(!on&&!v.paused)v.pause()}},
cols(){const bg=DESIGN.col('--bg');return{bg,light:DESIGN.lum(bg)>.25}},
paint(g,S,L,t,T,stat){if(!S.w)return;S.C=S.C||this.cols();if(stat||!S.bg)S.bg=toneOf(S,S.w[0].src);g.fillStyle=K.css(S.bg);g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';
  const wide=x=>Math.max(0,x.v[14]*(1-x.o)+x.v[2]*x.o),left=x=>x.v[0]+(x.v[2]-wide(x))/2;
  for(const[j,x]of S.w.entries()){const v=x.v,h=v[3],X0=left(x),Y0=v[1],y=S.w[j+1];let w=wide(x);/* stoßen zwei Hälften desselben Bildes aneinander, überlappen sie ein wenig: sonst schimmert der Grund durch die Naht */if(y&&y.src===x.src&&Math.abs(X0+w-left(y))<1)w+=1.5;if(w<.2||h<.2)continue;const q=pic(x.src);g.save();g.beginPath();g.rect(X0,Y0,w,h);g.clip();
    g.fillStyle=K.css(K.mix(S.bg,S.C.light?[0,0,0]:[255,255,255],.12));g.fillRect(X0,Y0,w,h);
    if(q.ok){/* sehr langsames Herangehen, solange das Bild steht */const z=Math.exp(v[10])*(1+.06*(1-Math.exp(-((S.age||{})[x.src]||0)/16))),s=Math.max(v[6]/q.w,v[7]/q.h)*z,dw=q.w*s,dh=q.h*s,cl=(a,lo,hi)=>Math.max(lo,Math.min(hi,a)),dx=cl(v[4]+v[6]/2-v[8]*dw,v[4]+v[6]-dw,v[4]),dy=cl(v[5]+v[7]/2-v[9]*dh,v[5]+v[7]-dh,v[5]);
      if(v[12]<.995)try{g.drawImage(q.im,dx,dy,dw,dh)}catch(e){}
      if(v[12]>.004){g.globalAlpha=K.clamp(v[12]);g.drawImage(q.soft,dx-dw*.01,dy-dh*.01,dw*1.02,dh*1.02);g.globalAlpha=1}}
    if(v[11]>.003){g.fillStyle=S.C.light?`rgba(0,0,0,${K.clamp(v[11]).toFixed(3)})`:K.css(S.bg,K.clamp(v[11]));g.fillRect(X0,Y0,w,h)}
    if(v[13]>.003){const G=g.createLinearGradient(0,H,0,H-660);for(let j=0;j<=8;j++){const u=1-j/8;G.addColorStop(j/8,`rgba(0,0,0,${(.8*v[13]*u*u*(3-2*u)).toFixed(3)})`)}g.fillStyle=G;g.fillRect(X0,H-660,w,660)}
    g.restore()}},
stat(S,id,L,i,k){const Z=DESIGN.stOf(i,k).w||[];S.w=Z.map(q=>winAt(vec(q),q.src));S.bg=null}}),
way:()=>({base:950,
in(e,dl,dir,first){glide(e,'in',{},{from:e._flow&&e._flow['ch:in']&&e._flow['ch:in'].on?undefined:{o:0},duration:first?1100:800,delay:first?dl+700:dl,flat:true})},
out(e){fade(e,false,0,360)},
leave(st,el){el._frz=true;const B=[...el.children];let n=B.length||1;const end=()=>{if(--n<=0&&el._out)el.remove()};if(!B.length)end();B.forEach(e=>glide(e,'sec',{o:0},{duration:420,flat:true,done:end}))},
back(st,old,el){el._frz=false;[...el.children].forEach(e=>glide(e,'sec',{},{duration:600,flat:true}))},
still(st,el,i,k){lift(el,k,true)},
step(st,el,k){lift(el,k,!el._lf);el._lf=1}})
}})());
