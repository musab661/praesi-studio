/* ===== Design "cockpit" (in der Galerie "Leuchtring"): ein feiner Ring, sonst leere Fläche =====
   Standard ist die ruhige Fassung ganz unten (RUHE): Ein einziger Ring fasst Titel, Überschrift, Zahl oder Foto. Ein helles Stück darauf wandert mit jedem Klick zur nächsten Zeile.
   Mit "wild": true kommt das große Instrument (LAUT), das hier zuerst beschrieben ist:
   Durchgehendes Element ist eine Skalenscheibe aus Ringen, Teilstrichen und einem Kranz mit einem Feld pro Folie. Sie dreht sich bei jedem Wechsel eine Stufe weiter und sucht sich einen neuen Platz:
   riesig um den Titel, halb am Rand mit den Punkten auf ihrem Bogen, als Messgerät um die Zahl, als Ringdiagramm, als Umschalter zwischen zwei Seiten oder als Karussell für Stationen.
   Ein Zeiger zeigt immer auf das, worum es gerade geht. */
DESIGN.add('cockpit',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,PI=Math.PI,RAD=PI/180,NR=7,F={x:0,y:1,r:2,dreh:3,wert:4,wa:5,seg:6,ra:7,lx:8,ly:9,la:10,na:11,nv:12,kar:13,ka:14,hell:15,b0:16};let X_={};
const c=o=>box({al:'c',x:260,w:1400,...o});
const src=s=>s.src||s.credit?box({k:'d-src',x:1000,y:1014,w:810,h:36,al:'r',max:25,min:18,v:s.src||s.credit,dl:340}):'';
const KW=24;/* Grad zwischen zwei Stationen im Karussell */
const ringe=n=>{const g=Math.min(62,330/n);return i=>400-i*g};
const SL={
title:(s,n)=>({h:c({v:s.title,x:n?300:230,w:n?1320:1460,y:s.sub?250:220,h:s.sub?400:640,va:s.sub?'b':'m',max:n?150:176,min:56,tag:n?'h2':'h1',k:'gr'})+c({v:s.sub,x:420,w:1080,y:690,h:170,max:52,min:28,k:'nb',dl:220}),k:stepsIn(s.title,s.sub),d:[n?{x:960,y:540,r:560,hell:.7}:{x:960,y:540,r:850}]}),
/* Punkte sitzen auf dem Bogen der Scheibe */
text(s){const P=list(s.points),rev=s.build!=='none',n=P.length;if(!n)return{h:box({v:s.title,x:760,y:110,w:1050,h:200,va:'b',max:84,min:36,tag:'h2',k:'hd'})+box({v:s.text,x:760,y:s.title?350:140,w:1050,h:s.title?580:780,va:s.title?'t':'m',max:72,min:32,dl:140}),k:stepsIn(s.title,s.text),d:[{x:120,y:540,r:480,lx:740,ly:s.title?262:540}]};
  const cx=-60,R=560,y0=s.text?400:240,H=Math.min(180,(960-y0)/n),Y=i=>y0+H*(i+.5)+(s.text?0:Math.max(0,(720-H*n)/2*.7)),X=i=>{const q=Math.asin(Math.max(-1,Math.min(1,(Y(i)-540)/R)));return cx+Math.cos(q)*R};
  return{h:box({v:s.title,x:640,y:70,w:1170,h:130,va:'m',max:76,min:34,tag:'h2',k:'hd'})+(s.text?box({v:s.text,x:640,y:210,w:1170,h:170,max:46,min:26,k:'nb',dl:100}):'')+P.map((p,i)=>box({v:p,x:Math.round(X(i)+130),y:Math.round(Y(i)-H/2+8),w:Math.round(1810-X(i)-130),h:Math.round(H-16),va:'m',max:66,min:27,g:'zeile',step:rev?i:null,past:rev&&i<n-1?.4:null,dl:rev?i?80:240:200+i*80})).join(''),k:Math.max(rev?n-1:0,stepsIn(s.title,s.text,P)),
    d:Array.from({length:rev?n:1},(_,i)=>({x:cx,y:540,r:R,lx:X(i)+112,ly:Y(i)}))}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L?box({v:s.title,x:110,y:64,w:1200,h:96,va:'m',max:52,min:28,tag:'h2',k:'nb'}):'';
  return{h:T+box({v,al:'c',x:660,y:290,w:600,h:300,va:'m',max:q?200:230,min:60,k:'zahl',dl:200})+c({v:L,x:330,w:1260,y:860,h:130,va:'m',max:54,min:28,dl:320}),k:Math.max(q?q.length-1:0,stepsIn(v,L)),d:(q||[null]).map(p=>({x:960,y:440,r:390,wert:p==null?0:p/100,wa:p==null?0:1,hell:1}))}},
big:s=>({h:c({v:s.text||s.title,x:210,w:1500,y:110,h:640,va:'m',max:150,min:54,k:'gr'}),k:stepsIn(s.text||s.title),d:[{x:960,y:1600,r:800,hell:.8}]}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:110,y:170,w:1180,h:560,va:'m',max:94,min:36})+box({v:s.author,x:110,y:780,w:1100,h:110,max:46,min:26,k:'akz',dl:200}),k:t.steps,d:[{x:1860,y:540,r:520,lx:0,ly:0}]}},
question:s=>({h:c({v:s.question||s.title,x:480,w:960,y:s.answer?170:240,h:s.answer?330:600,va:'m',max:104,min:40,tag:'h2',k:'gr'})+(s.answer?c({v:s.answer,x:480,w:960,y:560,h:310,va:'m',max:72,min:32,step:1,k:'akz',dl:260}):''),k:s.answer?1:0,d:s.answer?[{x:960,y:540,r:700,wa:1,wert:.004},{x:960,y:540,r:700,wa:1,wert:1}]:[{x:960,y:540,r:700}]}),
/* Vergleich: Umschalter in der Mitte */
compare(s){const foc=s.build!=='none',side=(o,x,al,i)=>{o=o||{};const P=list(o.points),h=P.length?Math.min(112,430/P.length):0;return`<div class="foc" data-foc="${i}" data-foc-o=".28">`+box({v:o.head,al,x,y:240,w:520,h:130,va:'b',max:80,min:34,g:'vk',k:'hd'})+(o.text?box({v:o.text,al,x,y:400,w:520,h:P.length?150:480,max:P.length?48:72,min:25,g:'vt',k:'nb'}):'')+P.map((p,j)=>box({v:p,al,x,y:Math.round((o.text?560:410)+j*h),w:520,h:Math.round(h-14),va:'m',max:54,min:25,g:'vp'})).join('')+'</div>'};
  const q={x:960,y:540,r:270,hell:1,nv:1};return{h:c({v:s.title,y:64,h:110,va:'m',max:58,min:28,tag:'h2',k:'nb'})+side(s.left,90,'r',1)+side(s.right,1310,'l',2),k:foc?2:0,d:foc?[{...q,na:0},{...q,na:-90},{...q,na:90}]:[{...q,na:0}]}},
cards(s){const C=list(s.cards).slice(0,8).map(o=>typeof o==='string'?{head:o}:o),n=C.length,all=s.build==='all';
  if(all){const W=1700/n;return{h:c({v:s.title,y:80,h:120,va:'m',max:66,min:32,tag:'h2',k:'hd'})+C.map((o,i)=>{const x=Math.round(110+W*i),u=(i-(n-1)/2)/n*2,y=Math.round(330+Math.abs(u)*60);return box({v:o.head,al:'c',x:x+12,y,w:Math.round(W-24),h:130,va:'b',max:60,min:26,g:'kk',k:'akz',dl:140+i*70})+box({v:o.text,al:'c',x:x+12,y:y+150,w:Math.round(W-24),h:330,max:42,min:23,g:'kt',dl:200+i*70})}).join(''),k:0,d:[{x:960,y:2300,r:1400}]}}
  return{h:c({v:s.title,y:70,h:110,va:'m',max:60,min:30,tag:'h2',k:'nb'})+C.map((o,i)=>`<div class="rad" data-rad="${i}">`+c({v:o.head,x:460,w:1000,y:240,h:o.text?160:440,va:o.text?'b':'m',max:110,min:40,g:'kk',k:'gr',dl:160})+c({v:o.text,x:460,w:1000,y:430,h:290,max:60,min:28,g:'kt',dl:240})+'</div>').join(''),k:n-1,d:C.map((_,i)=>({x:960,y:2300,r:1440,kar:i,ka:1,lx:960,ly:790}))}},
/* Ringdiagramm: je Balken ein Ring, dreiviertel Umlauf = größter Wert */
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,NR),n=Q.n,rr=ringe(n),g=Math.min(62,330/n),cx=1310,cy=600;let h=Q.B.findIndex(b=>b.hl);
  return{h:box({v:s.title,x:110,y:64,w:740,h:140,va:'m',max:66,min:32,tag:'h2',k:'hd'})+Q.B.map((b,i)=>box({v:b.label,al:'r',x:300,y:Math.round(cy-rr(i)-g/2),w:620,h:Math.round(g),va:'m',max:46,min:22,g:'cl',k:i===h?'warn':'',dl:200+i*70})+box({v:Q.text(i),al:'r',x:945,y:Math.round(cy-rr(i)-g/2),w:340,h:Math.round(g),va:'m',max:50,min:22,g:'cw',k:'zahl2'+(i===h?' warn':''),dl:240+i*70})).join(''),k:Q.K-1,d:Array.from({length:Q.K},(_,k)=>({x:cx,y:cy,r:440,ra:1,n,hl:h,b:Q.B.map((_,i)=>Math.max(0,Q.at(i,k))/Q.max*.75)}))}},
image(s){const im=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full',ar=DESIGN.aspect(im)||1.5;
  if(full)return{h:`<div class="foto" data-in="0" style="left:0;top:0;width:1920px;height:${t?810:1080}px"><img src="${im}" alt=""></div>`+box({v:s.title,x:360,y:836,w:1400,h:s.text?100:190,va:'m',max:76,min:34,tag:'h2',k:'gr',dl:260})+box({v:s.text,x:360,y:942,w:1300,h:66,max:42,min:24,dl:340}),k:stepsIn(s.title,s.text),d:[{x:210,y:945,r:84,hell:1}],bare:1};
  const H=t?800:860,w=Math.min(1080,H*ar),h=Math.min(H,w/ar),x=t?1810-w:(1920-w)/2,y=(1080-h)/2;
  return{h:`<div class="foto" data-in="0" style="left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.round(w)}px;height:${Math.round(h)}px"><img src="${im}" alt=""></div><div class="ecken" data-in="200" style="left:${Math.round(x-22)}px;top:${Math.round(y-22)}px;width:${Math.round(w+44)}px;height:${Math.round(h+44)}px"><i></i><i></i><i></i><i></i></div>`+box({v:s.title,x:110,y:130,w:Math.round(x-110-80),h:250,max:84,min:32,tag:'h2',k:'hd',dl:200})+box({v:s.text,x:110,y:400,w:Math.round(x-110-80),h:270,max:48,min:25,k:'nb',dl:280}),k:stepsIn(s.title,s.text),d:[t?{x:110,y:1080,r:310,hell:.9}:{x:960,y:540,r:760}]}},
custom:s=>({h:s.html||'',k:s.steps||0,d:[{x:1920,y:1080,r:420}]})};
SL.figure=SL.stage=s=>s.text&&!s.title?SL.big(s):SL.text(s);
/* ---------- Federn ---------- */
const aim=(S,i,k,now)=>{const q=DESIGN.stOf(i,k),N=Core.slides.length,f=S.f,put=(n,v,d)=>now?f.set(n,v):f.to(n,v,d);S.i=i;S.k=k;put(F.x,q.x??960);put(F.y,q.y??540);put(F.r,q.r??500);
  /* Drehung: eine Stufe pro Folie, dazu im Karussell genau so weit wie die Karten */put(F.dreh,-i*30-(q.ka?q.kar*KW:0));put(F.seg,i);put(F.wert,q.wert||0);put(F.wa,q.wa||0);put(F.ra,q.ra||0);put(F.hell,q.hell??.55);
  if(q.lx){if(f.x[F.la]<.02&&!now){f.set(F.lx,q.lx);f.set(F.ly,q.ly)}else{put(F.lx,q.lx);put(F.ly,q.ly)}}put(F.la,q.lx?1:0,q.lx&&f.x[F.la]<.02?.45:0);if(q.nv)put(F.na,q.na);put(F.nv,q.nv||0);if(q.ka)f.x[F.ka]<.02?f.set(F.kar,q.kar):put(F.kar,q.kar);put(F.ka,q.ka||0);
  if(q.ra){S.n=q.n;S.hl=q.hl}for(let j=0;j<NR;j++)put(F.b0+j,q.b&&q.b[j]||0,q.b&&!k?.25+j*.07:0)};
const karussell=(sec,p)=>{for(const e of sec.querySelectorAll('[data-rad]')){const d=+e.dataset.rad-p,a=Math.abs(d),o=a<1?1-a*.72:Math.max(0,.28*(2-a));e.style.transform=`rotate(${(d*KW).toFixed(3)}deg)`;e.style.opacity=o.toFixed(3);e.style.visibility=o<.004?'hidden':''}};
/* ---------- Zeichnen ---------- */
function scheibe(g,x,S,C){const cx=x[F.x],cy=x[F.y],R=Math.max(10,x[F.r]),d=x[F.dreh]*RAD,h=K.clamp(x[F.hell]),N=Core.slides.length,k=Math.min(1,R/420),bar=K.clamp(x[F.ra]),A=C.a,arc=(r,a,b,w,col,al)=>{g.strokeStyle=K.css(col,al);g.lineWidth=w;g.beginPath();g.arc(cx,cy,r,a,b);g.stroke()};
  const seen=(a,r)=>{const X=cx+Math.cos(a)*r,Y=cy+Math.sin(a)*r;return X>-60&&X<1980&&Y>-60&&Y<1140};
  arc(R,0,PI*2,14,A,.05+.05*h);arc(R,0,PI*2,3,A,.5+.4*h);
  /* Teilstriche: bei großer Scheibe dichter */const T=R>1000?360:R>600?240:R>200?120:60;g.lineWidth=2.5;for(const big of[0,1]){g.strokeStyle=K.css(A,big?.7+.3*h:.38+.3*h);g.beginPath();for(let j=0;j<T;j++){if((j%10===0)!==!!big)continue;const a=d+j/T*PI*2;if(!seen(a,R))continue;const l=big?26*k+8:13*k+4,co=Math.cos(a),si=Math.sin(a);g.moveTo(cx+co*(R-6),cy+si*(R-6));g.lineTo(cx+co*(R-6-l),cy+si*(R-6-l))}g.stroke()}
  /* Kranz: ein Feld pro Folie, erledigte schwach, das aktuelle hell. Auf dem Ringdiagramm macht er Platz */
  const r2=R+24*k+10,st=PI*2/N,a0=-PI/2-st/2+d*0;for(let j=0;j<N;j++){const near=K.clamp(1-Math.abs(x[F.seg]-j)),a=a0+(j-x[F.seg])*st,b=a+st-Math.min(st*.4,10/r2);arc(r2,a,b,(9+7*near)*k+2,A,(j<x[F.seg]?.42:.16)+.56*near);if(near>.01)arc(r2,a,b,(30)*k+6,A,.14*near)}
  const inn=(1-bar);if(inn>.01){const r3=R*.86;for(let j=0;j<3;j++)arc(r3,-d*1.7+j*PI*2/3,-d*1.7+j*PI*2/3+1.35,3.5,A,.6*inn*(.5+h*.5));const r4=R*.8;/* Der Ring dreht über den Strichversatz: Ein Vollkreis mit krummem Startwinkel fehlt in Chrome in einzelnen Bildern ganz */const um=PI*2*r4,st4=um/Math.max(12,Math.round(um/17));g.setLineDash([3,st4-3]);g.lineDashOffset=-d*.6*r4;arc(r4,0,7,5,A,.55*inn*(.5+h*.5));g.setLineDash([]);g.lineDashOffset=0}
  /* Messbogen */const wa=K.clamp(x[F.wa]);if(wa>.004){const r=R*.93;arc(r,0,PI*2,20*k+4,A,.13*wa);const w=K.clamp(x[F.wert]);if(w>.0005){arc(r,-PI/2,-PI/2+PI*2*w,20*k+4,C.w,wa);const e=-PI/2+PI*2*w;g.strokeStyle=K.css(C.i,wa);g.lineWidth=5;g.beginPath();g.moveTo(cx+Math.cos(e)*(r-26*k),cy+Math.sin(e)*(r-26*k));g.lineTo(cx+Math.cos(e)*(r+26*k),cy+Math.sin(e)*(r+26*k));g.stroke()}}
  if(bar>.004){const rr=ringe(S.n||1),w=Math.min(62,330/(S.n||1))*.56;for(let j=0;j<(S.n||0);j++){const r=rr(j);arc(r,-PI/2,-PI/2+PI*1.5,w,A,.09*bar);const v=x[F.b0+j];if(v>.0005)arc(r,-PI/2,-PI/2+PI*2*v,w,j===S.hl?C.w:A,(j===S.hl?1:.62)*bar)}}
  /* Umschalter */const nv=K.clamp(x[F.nv]);if(nv>.004){const a=(x[F.na]-90)*RAD,r=R*.66;g.fillStyle=K.css(A,.1*nv);g.beginPath();g.arc(cx,cy,r,0,PI*2);g.fill();arc(r,0,PI*2,3,A,.8*nv);g.strokeStyle=K.css(C.w,nv);g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*r*.76,cy+Math.sin(a)*r*.76);g.stroke();g.lineCap='butt';g.fillStyle=K.css(C.w,nv);g.beginPath();g.arc(cx,cy,20,0,PI*2);g.fill()}
  /* Zeiger: vom Rand der Scheibe zur Zeile */const la=K.clamp(x[F.la]);if(la>.004){const lx=x[F.lx],ly=x[F.ly],a=Math.atan2(ly-cy,lx-cx),sx=cx+Math.cos(a)*(R+6),sy=cy+Math.sin(a)*(R+6),ex=sx+(lx-sx)*la,ey=sy+(ly-sy)*la;g.strokeStyle=K.css(C.w,la);g.lineWidth=5;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke();g.fillStyle=K.css(C.w,la);g.beginPath();g.arc(sx,sy,11,0,PI*2);g.fill();if(Math.abs(ly-sy)>Math.abs(lx-sx)){g.beginPath();g.moveTo(ex,ey-16);g.lineTo(ex-13,ey+6);g.lineTo(ex+13,ey+6);g.fill()}}}
const LAUT={
setup(spec){X_=spec;return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n);
  return{html:r.h+(r.bare&&!(s.src||s.credit)?'':src(s))+(s.tag?box({k:'d-tag',x:110,y:30,w:900,h:36,max:25,min:18,v:s.tag,dl:0}):''),steps:r.k,st:r.d}},
end:()=>({st:[{x:1700,y:150,r:64,hell:1}]}),
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(F.b0+NR,5.8),n:1,hl:-1}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;if(first){aim(S,i,k,true);S.f.set(F.r,DESIGN.stOf(i,k).r*.72);S.f.set(F.dreh,-i*30+70);S.f.set(F.la,0);S.f.set(F.wert,0)}aim(S,i,k);return 2.2},
update(st,S,id,L,s,t,T,dt){S.f.step(dt);if(S.f.x[F.ka]>.01)for(const e of st.querySelectorAll(':scope>.slide'))karussell(e,S.f.x[F.kar])},
paint(g,S){const C=S.C||(S.C={a:DESIGN.col('--accent'),w:DESIGN.col('--warn'),i:DESIGN.col('--ink')});scheibe(g,S.f.x,S,C)},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){const w=DESIGN.weg({in:{x:0,y:0},out:{d:260},leave:{d:280},base:420});return{...w,
in(e,dl,dir,first){glide(e,'in',{},{from:{o:0,x:e.classList.contains('foto')||e.closest('.rad')?0:-30*(dir<0?-1:1)},duration:first?900:660,delay:dl,easing:EZ.in})},
still(st,el,i,k){DESIGN.act(el,k,true);karussell(el,k)},step(st,el,k){if(!el._act){el._act=true;karussell(el,k)}DESIGN.act(el,k,reduced)}}}};
/* ---------- Ruhige Fassung: der Leuchtring ---------- */
const BN=8,R={x:0,y:1,r:2,al:3,sa:4,sl:5,sh:6,p:7,pa:8,da:9,d:17,b:25},CX=560,CY=540;
const RSL=DESIGN.grund({x:1040,w:750,title:{x:600,y:260,w:720,h:330,va:'b',al:'c',max:94,min:36,sub:{x:640,y:622,w:640,h:120,al:'c',max:38}},head:{x:300,y:330,w:520,h:420,va:'m',al:'c',max:60,min:28},rows:{x:1040,w:750,y:190,h:700,row:112,va:'m',max:44},
  numhead:{x:1040,y:330,w:750,h:120,va:'b',al:'l',max:52},num:{x:270,y:380,w:580,h:320,va:'m',al:'c',max:170,min:44},lab:{x:1040,y:440,w:750,h:200,va:'m'},big:{x:210,y:120,w:1500,h:470,al:'c',max:104},quote:{x:130,y:170,w:980,h:480,max:72},author:{x:130,y:690,w:900,h:120},
  ask:{x:270,y:320,w:580,h:440,va:'m',al:'c',max:66,min:30},answer:{x:1040,y:380,w:750,h:320,va:'m',max:56},vs:{y:430,ph:470,head:{x:130,y:100,w:1660,h:110},c:[{x:130,w:560},{x:1230,w:560}],al:['r','l']},cards:'zeilen',chart:{x:1040,w:750,y:190,h:700,dir:'h'},
  img:{x:CX-345,y:CY-345,w:690,h:690},foto:'rund',imgt:{x:1040,w:750}});
/* Wo auf dem Ring die Zeile sitzt */
const wink=y=>(y-CY)/430*.86;
function rziel(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,put=(n,v,d)=>now?f.set(n,v):f.to(n,v,d),neuF=S.i!==i;S.i=i;let x=CX,y=CY,r=330,al=1,sa=f.z[R.sa]||0,sl=.13,sh=0,p=0,pa=0,D=[];
  if(q.a==='title'){x=960;r=450;sa=-Math.PI/2;sh=1;sl=.2}else if(q.a==='text'||q.a==='karten'){if(q.m&&!q.alle){sh=1;D=q.Y.map(wink);sa=D[q.k]}else if(q.m)D=q.Y.map(wink)}
  else if(q.a==='anteil'){pa=1;p=q.p;r=345}else if(q.a==='zahl'){r=345;sh=1;sa=0}else if(q.a==='big'){x=960;y=1560;r=900;sh=1;sa=-Math.PI/2;sl=.09}else if(q.a==='zitat'){x=1760;r=540;sh=1;sa=-Math.PI}
  else if(q.a==='frage'){r=360;sh=1;sa=q.k?0:-Math.PI/2}else if(q.a==='vs'){x=960;y=560;r=170;sh=1;sl=.32;sa=q.k===1?-Math.PI:q.k===2?0:-Math.PI/2}
  else if(q.a==='bild')r=372;else if(q.a==='chart'){}else al=0;
  if(al&&!now&&f.x[R.al]<.03){f.set(R.x,x);f.set(R.y,y);f.set(R.r,r*.9)}else if(now&&al){f.set(R.x,x);f.set(R.y,y);f.set(R.r,r)}if(al){put(R.x,x);put(R.y,y);put(R.r,r)}put(R.al,al);
  if(!now&&f.x[R.sh]<.03&&sh)f.set(R.sa,sa);put(R.sa,sa);put(R.sl,sl);put(R.sh,sh);put(R.p,p,pa&&neuF&&!now?.25:0);put(R.pa,pa);
  for(let j=0;j<8;j++){const an=D[j]!=null&&(q.alle||j<q.k);if(D[j]!=null){if(!now&&f.x[R.da+j]<.03)f.set(R.d+j,D[j]);else put(R.d+j,D[j])}put(R.da+j,an?1:0,an&&!now?.12:0)}
  S.hl=q.hl;if(q.B)S.B=q.B;for(let j=0;j<BN;j++)put(R.b+j,q.B&&q.B[j]?q.B[j].l:0,q.B&&neuF?.36+j*.05:0)}
function ring(g,S){const x=S.f.x,C=S.C||(S.C={a:DESIGN.col('--accent'),h:DESIGN.col('--hell')}),al=K.clamp(x[R.al]),X=x[R.x],Y=x[R.y],r=Math.max(4,x[R.r]);
  const arc=(a,b,w,c,o)=>{g.strokeStyle=K.css(c,o);g.lineWidth=w;g.beginPath();g.arc(X,Y,r,a,b);g.stroke()};
  if(al>.01){g.lineCap='butt';const pa=K.clamp(x[R.pa]);/* weicher Schein aus wenigen breiten, sehr blassen Strichen */for(const[w,o]of[[64,.012],[44,.016],[28,.022],[15,.035]])arc(0,7,w,C.a,o*al);arc(0,7,2.5,C.a,(.62-.3*pa)*al);
    g.lineCap='round';if(pa>.01&&x[R.p]>.001)arc(-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(.9999,x[R.p]),10,C.a,pa*al);
    for(let j=0;j<8;j++){const v=K.clamp(x[R.da+j]);if(v<.01)continue;const a=x[R.d+j];g.fillStyle=K.css(C.a,v*al);g.beginPath();g.arc(X+Math.cos(a)*r,Y+Math.sin(a)*r,6.5*v,0,7);g.fill()}
    const sh=K.clamp(x[R.sh]);if(sh>.01)arc(x[R.sa]-x[R.sl]*sh,x[R.sa]+x[R.sl]*sh,7,C.h,sh*al)}
  (S.B||[]).forEach((b,j)=>{const l=x[R.b+j];if(l<2)return;g.lineCap='round';g.strokeStyle=K.css(j===S.hl?C.h:C.a,j===S.hl?1:.6);g.lineWidth=j===S.hl?8:6;g.beginPath();g.moveTo(b.x+4,b.y);g.lineTo(b.x+Math.max(4.1,l-4),b.y);g.stroke()})}
const RUHE={setup(){return{}},slide:DESIGN.bau(RSL,{src:s=>['quote','compare'].includes(s.layout)?{x:130,y:990,w:900}:s.layout==='big'?{x:510,y:1000,w:900,al:'c'}:{x:1040,y:990,w:750},tag:s=>s.layout==='title'?{x:510,y:44,w:900,al:'c'}:{x:1040,y:56,w:750}}),end:()=>({st:[{a:'frei'}]}),
layer:()=>({screen:true,init:()=>({f:DESIGN.feder(R.b+BN,6.6)}),show(st,S,id,L,i,k,dir,first){rziel(S,i,k,false);return 2.2},update(st,S,id,L,s,t,T,dt){S.f.step(dt)},paint:ring,stat(S,id,L,i,k){rziel(S,i,k,true)}}),
way(){return{...DESIGN.weg({in:{x:16,y:0,d:620},out:{d:240},leave:{d:240},base:440}),still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}};
let A=RUHE;return{zahl:'blend',grund:spec=>!spec.wild,setup(spec){A=spec.wild?LAUT:RUHE;return A.setup(spec)},slide:(...q)=>A.slide(...q),end:(...q)=>A.end(...q),layer:(...q)=>A.layer(...q),way:(...q)=>A.way(...q)}
})());
