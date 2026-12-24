/* ===== Design "tageslicht": ein Tag vom Morgen bis zum Abend =====
   Eine große Sonne geht auf der ersten Folie links auf, steht in der Mitte des Vortrags oben und geht am Ende rechts unter. Himmel und Hügel wechseln dabei ihre Farbe.
   Wo die Sonne steht, bestimmt den Aufbau: Der Text steht ihr gegenüber. Mit "wild": true ist sie riesig und grell, mittags steht der Text dann in ihr. Zahlen stehen in der Sonne, Anteile laufen als Bogen um sie herum,
   Säulen wachsen aus dem Horizont, Fotos stehen als Rundbogen darauf. Bei einer Frage ist sie noch untergegangen und geht mit der Antwort auf.
   Alles bewegt sich langsam und weich, Text steigt ein kleines Stück mit. */
DESIGN.add('tageslicht',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,NB=8,B0=17,N=B0+NB*4,PI2=Math.PI*2;let X_={};
/* Stand des Tages auf Folie i (0 bis 1) und Seite der Sonne */
const tag=i=>X_.n>1?i/(X_.n-1):0,G=(laut,ruhig)=>X_.wild?laut:ruhig,seite=i=>{const p=tag(i);return p<.36?'l':p>.64||!X_.wild?'r':'m'};
/* Platz für den Text gegenüber der Sonne */
const feld=i=>({l:{x:G(810,640),w:G(990,1130),al:'l'},m:{x:260,w:1400,al:'c'},r:{x:130,w:G(990,1130),al:'l'}})[seite(i)];
/* Sonne auf ihrem Weg: links, oben in der Mitte, rechts */
const bahn=(i,r,o)=>{const p=tag(i),s=seite(i);/* ruhig: kleine Sonne, steigt links, steht mittags rechts oben, sinkt am Abend */if(!X_.wild)return{x:Math.round(s==='l'?290+p*160:1440+(p-.36)*330),y:Math.round(s==='l'?620-p*640:330+Math.pow(Math.max(0,p-.5)*2,2)*330),r:r||150,h:930,...o};return{x:s==='m'?960:Math.round(s==='l'?330+p*260:1330+p*260),y:s==='m'?500:Math.round(560-90*Math.sin(Math.PI*p)),r:r||(s==='m'?440:330),h:930,...o}};
const kopf=(s,F,o)=>box({v:s.title,x:F.x,w:F.w,al:F.al,y:110,h:130,va:'b',max:G(68,60),min:34,tag:'h2',k:'hd',...o});
const SL={
title(s,n,i){const F=feld(i),a=!i;return{h:box({v:s.title,x:F.x,w:F.w,al:F.al,y:150,h:s.sub?400:560,va:'b',max:G(172,128),min:60,tag:n?'h2':'h1',k:'gr'})+box({v:s.sub,x:F.x+4,w:F.w-40,al:F.al,y:574,h:180,max:G(56,46),min:30,k:'nb auf',dl:220}),k:stepsIn(s.title,s.sub),d:[a?{x:G(390,320),y:650,r:G(350,210),h:850}:bahn(i,0,{h:900})]}},
text(s,n,i){const F=feld(i),P=list(s.points),rev=s.build!=='none',T=s.title?270:150;if(!P.length)return{h:kopf(s,F)+box({v:s.text,x:F.x,w:F.w,al:F.al,y:T,h:860-T,va:F.al==='c'?'m':'t',max:G(80,58),min:34,k:'tx',dl:120}),k:stepsIn(s.title,s.text),d:[bahn(i)]};
  return{h:kopf(s,F)+(s.text?box({v:s.text,x:F.x,w:F.w,al:F.al,y:T-6,h:170,max:46,min:28,k:'nb auf',dl:90}):'')+DESIGN.zeilen(P,{...F,y:s.text?T+180:T+16,h:(s.text?680:840)-T,row:G(158,132),max:G(70,48),rev,past:.68}),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P)),d:Array.from({length:rev?P.length:1},(_,k)=>bahn(i,0,{y:bahn(i).y-k*G(16,0)}))}},
number(s,n,i){const F=feld(i),m=F.al==='c',q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L,sx=m?960:seite(i)==='l'?430:1490,sy=m?420:480,r=m?300:G(330,240);
  return{h:(T?kopf(s,{...F,al:'c',x:260,w:1400},{y:36,h:80,max:46,min:26,va:'m'}):'')+box({v,al:'c',x:sx-r*.87,y:sy-150,w:Math.round(r*1.74),h:300,va:'m',max:G(210,150),min:60,k:'zahl',dl:200})+(m?box({v:L,al:'c',x:260,w:1400,y:812,h:120,max:58,min:30,k:'nb auf',dl:320}):box({v:L,x:seite(i)==='l'?920:130,w:870,y:sy-220,h:440,va:'m',max:G(84,54),min:34,k:'tx',dl:320})),
    k:Math.max(q?q.length-1:0,stepsIn(v,L)),d:(q||[null]).map(p=>({x:sx,y:sy,r,h:m?800:930,...(p==null?{}:{ring:p/100})}))}},
big(s,n,i){if(!X_.wild)return{h:box({v:s.text||s.title,...feld(i),y:150,h:680,va:'m',max:104,min:46,k:'gr'}),k:stepsIn(s.text||s.title),d:[bahn(i)]};return{h:box({v:s.text||s.title,al:'c',x:230,w:1460,y:150,h:700,va:'m',max:150,min:54,k:'gr'}),k:stepsIn(s.text||s.title),d:[{x:Math.round(960+(tag(i)-.5)*420),y:500,r:430,h:940}]}},
quote(s,n,i){const F=feld(i),t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:F.x,w:F.w,al:F.al,y:130,h:560,va:'m',max:G(96,72),min:38,k:'tx'})+box({v:s.author,x:F.x,w:F.w,al:F.al,y:716,h:110,max:46,min:28,k:'nb auf',dl:240}),k:t.steps,d:[bahn(i)]}},
question(s){return{h:box({v:s.question||s.title,al:'c',x:230,w:1460,y:s.answer?60:180,h:s.answer?230:460,va:'m',max:s.answer?G(96,72):G(140,100),min:42,tag:'h2',k:'gr'})+(s.answer?box({v:s.answer,al:'c',x:665,y:475,w:590,h:320,va:'m',max:G(86,60),min:32,step:1,k:'hd',dl:320}):''),k:s.answer?1:0,d:s.answer?[{x:960,y:1010,r:330,h:800},{x:960,y:640,r:330,h:890}]:[{x:960,y:930,r:330,h:800}]}},
compare(s){const foc=s.build!=='none',p={y:530,w:740,al:'c',ph:370,foc:.7,max:G(80,58),pmax:G(null,42),tmax:G(null,46)};return{h:kopf(s,{x:230,w:1460,al:'c'},{y:56,h:90,max:52,va:'m'})+DESIGN.spalte(s.left,1,{...p,x:170})+DESIGN.spalte(s.right,2,{...p,x:1010}),k:foc?2:0,d:(foc?[960,540,1380]:[960]).map(x=>({x,y:280,r:G(122,88),h:950}))}},
cards(s){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',W=Math.min(560,1640/n),x0=960-W*n/2,x=i=>Math.round(x0+W*i);
  return{h:kopf(s,{x:230,w:1460,al:'c'},{y:56,h:90,max:52,va:'m'})+C.map((c,i)=>box({v:c.head,al:'c',x:x(i)+18,y:430,w:Math.round(W-36),h:120,va:'b',max:G(62,50),min:28,g:'kk',k:'vk',step:all?null:i,past:!all&&i<n-1?.68:null,dl:all?120+i*70:i?180:260})+box({v:c.text,al:'c',x:x(i)+24,y:572,w:Math.round(W-48),h:280,max:G(44,38),min:26,g:'kt',k:'nb auf',step:all?null:i,past:!all&&i<n-1?.68:null,dl:all?180+i*70:i?240:320})).join(''),k:all?0:n-1,d:(all?[0]:C).map((_,i)=>({x:all?960:Math.round(x(i)+W/2),y:290,r:all?G(150,96):G(120,88),h:930}))}},
chart(s,n,i){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n,i);const Q=DESIGN.bars(s,NB),m=Q.n,H=850,top=310,W=Math.min(330,1600/m),b=Math.round(Math.min(170,W*.62)),x0=960-W*m/2,cx=j=>Math.round(x0+W*(j+.5)),hy=v=>Math.round(Math.max(14,(H-top)*Math.max(0,v)/Q.max));
  return{h:kopf(s,{x:230,w:1460,al:'c'},{y:64,h:110,max:G(64,56),va:'m'})+Q.B.map((q,j)=>box({v:Q.text(j),al:'c',x:Math.round(cx(j)-W/2),y:H-96,w:Math.round(W),h:84,va:'b',max:G(62,50),min:28,g:'cw',k:'zahl',dl:300+j*60,attrs:` data-ty="${Q.V[j].map(v=>-hy(v)).join(',')}" data-ty0="0"`})+box({v:q.label,al:'c',x:Math.round(cx(j)-W/2+6),y:H+22,w:Math.round(W-12),h:96,max:G(44,38),min:24,g:'cl',k:'nb auf',dl:340+j*60})).join(''),k:Q.K-1,
    d:Array.from({length:Q.K},(_,k)=>({...bahn(i,G(170,58)),x:Math.round(G(420+tag(i)*1080,seite(i)==='l'?150:1770)),y:G(330,130),h:H,am:0,bars:Q.B.map((q,j)=>({x:cx(j)-b/2,w:b,h:hy(Q.at(j,k)),on:q.hl||!Q.B.some(z=>z.hl)?1:0}))})),src:{y:1006}}},
image(s,n,i){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,F=feld(i),full=s.fit==='full',p=X_.ph=(X_.ph||0)+1,q={ph:src,sl:p%2};DESIGN.photo(src);
  if(full)return{h:box({v:s.title,x:130,w:1660,y:s.text?838:858,h:96,va:'m',max:76,min:34,k:'hd'})+box({v:s.text,x:130,w:1660,y:934,h:70,va:'m',max:46,min:26,k:'nb auf',dl:120}),k:stepsIn(s.title,s.text),d:[{...bahn(i,150),y:1300,h:t?812:1000,am:t?14:0,...q,pr:[0,0,1920,t?880:1080],bo:0}]};
  if(!t)return{h:'',k:0,d:[{...bahn(i,300),h:960,...q,pr:[460,90,1000,900],bo:1}]};
  const l=seite(i)!=='r',x=l?150:1050,X=l?970:130;return{h:box({v:s.title,x:X,w:820,y:170,h:300,va:'b',max:G(104,76),min:40,k:'gr'})+box({v:s.text,x:X,w:800,y:s.title?500:300,h:320,max:G(54,42),min:30,k:'nb auf',dl:140}),k:stepsIn(s.title,s.text),d:[{x:l?760:1160,y:210,r:G(190,110),h:950,...q,pr:[x,130,720,860],bo:1}]}}};
/* ---------- Himmel, Sonne, Horizont ----------
   Federn: 0–2 Sonne (x, y, Radius), 3 Horizont, 4 Wellen im Hügel, 5 Lage der Wellen, 6 Tageszeit, 7 Bogen da, 8 Bogen Wert, 9–10 Foto A/B, 11–14 Foto-Rahmen, 15 Rundbogen, 16 frei, dann je Säule x, Breite, Höhe, hervorgehoben */
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,put=(j,v,d)=>now?f.set(j,v):f.to(j,v,d);S.i=i;S.k=k;put(0,q.x);put(1,q.y);put(2,q.r);put(3,q.h);put(4,q.am??26);put(5,i*.55);put(6,q.tag??Math.min(1,tag(i)));
  put(7,q.ring!=null?1:0);if(q.ring!=null){if(!now&&f.z[7]===1&&f.x[7]<.02)f.set(8,0);put(8,q.ring,k?0:.35)}
  if(q.ph){S.ph[q.sl]=q.ph;S.top=q.sl;/* Kommt das Foto neu, wächst sein Rahmen aus dem Horizont */if(!now&&f.x[9]<.02&&f.x[10]<.02){f.set(11,q.pr[0]);f.set(12,q.bo?q.h:q.pr[1]);f.set(13,q.pr[2]);f.set(14,q.bo?20:q.pr[3]);f.set(15,q.bo)}q.pr.forEach((v,j)=>put(11+j,v));put(15,q.bo)}
  put(9,q.ph&&q.sl===0?1:0);put(10,q.ph&&q.sl===1?1:0);
  for(let j=0;j<NB;j++){const b=q.bars&&q.bars[j],o=B0+j*4;if(b){if(!now&&f.x[o+2]<2){f.set(o,b.x);f.set(o+1,b.w)}put(o,b.x);put(o+1,b.w);put(o+3,b.on)}/* ohne Säule bis hinter den vorderen Hügel, sonst bleibt im Tal eine Kante stehen */put(o+2,b?b.h:-70,b&&!k?.3+j*.06:0)}}
const huegel=(g,y,a,ph)=>{g.beginPath();g.moveTo(0,1080);for(let x=0;x<=1920;x+=32)g.lineTo(x,y+a*Math.sin(x/1920*4.1+ph)+a*.4*Math.sin(x/1920*9.7+ph*1.7));g.lineTo(1920,1080);g.closePath();g.fill()};
const bogen=(g,x,y,w,h,b)=>{const r=Math.min(w/2,h)*b;g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+r);if(r>.5)g.ellipse(x+w/2,y+r,w/2,r,0,Math.PI,PI2);else{g.lineTo(x,y);g.lineTo(x+w,y)}g.lineTo(x+w,y+h);g.closePath()};
return{zahl:'blend',
setup(spec){X_={...spec,n:spec.slides.length,ph:0};return{}},
slide:DESIGN.bau(SL,{src:(s)=>({x:130,w:1660,y:1004,al:'l'}),tag:{x:130,y:44,w:900}}),
end:()=>({st:[{x:1660,y:1010,r:G(210,130),h:1000,tag:1,am:14}]}),
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(N,3.6),ph:[null,null],top:0}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;if(first){aim(S,i,k,true);S.f.set(1,Math.min(1250,S.f.x[1]+420))}aim(S,i,k);return 2.6},
update(st,S,id,L,s,t,T,dt){S.f.step(dt)},
paint(g,S){const x=S.f.x,C=S.C||(S.C=['h','s','a','v'].map(c=>[0,1,2,3].map(j=>DESIGN.col('--'+c+j)))),I=S.I||(S.I=DESIGN.col('--ink')),d=K.clamp(x[6])*3,mix=c=>{const a=Math.min(2,Math.floor(d));return c[a].map((v,j)=>v+(c[a+1][j]-v)*(d-a))},hy=x[3],am=x[4];
  g.fillStyle=K.css(mix(C[0]));g.fillRect(0,0,1920,1080);
  g.fillStyle=K.css(mix(C[1]));g.beginPath();g.arc(x[0],x[1],Math.max(0,x[2]),0,PI2);g.fill();
  /* Anteil: Bogen um die Sonne */const ra=K.clamp(x[7]);if(ra>.004){g.lineCap='round';g.lineWidth=G(26,14);const R=x[2]+G(44,32);g.strokeStyle=K.css(I,.12*ra);g.beginPath();g.arc(x[0],x[1],R,0,PI2);g.stroke();const w=K.clamp(x[8]);if(w>.002){g.strokeStyle=K.css(I,ra);g.beginPath();g.arc(x[0],x[1],R,-Math.PI/2,-Math.PI/2+PI2*Math.min(.9999,w));g.stroke()}}
  for(const j of S.top?[0,1]:[1,0]){const a=K.clamp(x[9+j]*1.15),src=S.ph[j];if(a<.004||!src)continue;const q=DESIGN.photo(src);if(!q.ok)continue;const[X,Y,W,H]=[x[11],x[12],x[13],Math.max(1,x[14])];g.save();bogen(g,X,Y,W,H+60,K.clamp(x[15]));g.clip();g.globalAlpha=a;const T=S.f.z,/* Ausschnitt für den fertigen Rahmen, damit sich im Bild nichts verzerrt */[sx,sy,sw,sh]=DESIGN.crop(q,T[13],T[14]);g.drawImage(q.im,sx,sy,sw,sh,X+(W-T[13])/2,Y,T[13],T[14]);g.restore()}
  g.fillStyle=K.css(mix(C[2]));huegel(g,hy-30-am*.5,am,x[5]*1.4+2.2);
  /* Säulen stehen zwischen den Hügeln */const A=mix(C[1]),V=mix(C[3]);for(let j=0;j<NB;j++){const o=B0+j*4,h=x[o+2],w=x[o+1];if(h<-68||w<1)continue;const u=K.clamp(x[o+3]),r=Math.min(w/2,Math.max(0,h),46),c=V.map(v=>v*G(.7,.84));g.fillStyle=K.css(c.map((v,m)=>v+(I[m]-v)*u));g.beginPath();g.roundRect(x[o],hy-h,w,h+90,[r,r,0,0]);g.fill()}
  g.fillStyle=K.css(V);huegel(g,hy,am,x[5])},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){return{...DESIGN.weg({in:{y:44,d:980},out:{d:380},leave:{y:34,d:460},base:420}),
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
