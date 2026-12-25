/* ===== Design "magazin": eine Spalte wie ein Vorhang =====
   Viel Weiß, große feine Serifen, dazu genau eine Spalte über die volle Höhe: puderrosa oder ein Foto. Sie steht auf jeder Folie anders, schmal am Rand, breit in der Mitte, einmal über die ganze Seite.
   Beim Weiterklicken öffnet und schließt sie sich wie ein Vorhang: Die vordere Kante fährt los, die hintere kommt nach. Im Vergleich steht sie hinter der Seite, um die es geht,
   bei Anteilen füllt sie sich, im Diagramm teilt sie sich in Säulen. Text schiebt sich Zeile für Zeile hinter einer Kante hervor. */
DESIGN.add('magazin',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,NB=8,B0=10,N=B0+NB*4;let X_={};
/* Spalte: [links, oben, rechts, unten] */
const sp=(x,w,y=0,h=1080)=>({r:[x,y,x+w,y+h]});
/* Auch andere Folien dürfen "img" haben: Dann zeigt die Spalte das Foto statt der Farbe */
const foto=s=>{if(!s.img||s.layout==='image')return{};const src=PJ._.imgSrc(s.img,X_);DESIGN.photo(src);return{ph:src,sl:(X_.ph=(X_.ph||0)+1)%2}};
const hd=(s,o)=>box({v:s.title,y:120,h:120,va:'b',max:58,min:32,tag:'h2',k:'hd',...o});
const SL={
title(s,n){const f=foto(s),b=f.ph,q=n%2;return n?{h:box({v:s.title,x:q?760:130,w:1030,y:200,h:460,va:'b',max:160,min:60,tag:'h2',k:'gr'})+box({v:s.sub,x:q?768:138,w:900,y:704,h:150,max:46,min:28,k:'nb',dl:240}),k:stepsIn(s.title,s.sub),d:[{...sp(q?0:1290,630),...f}]}
  :{h:box({v:s.title,x:130,w:b?930:980,y:150,h:560,va:'b',max:190,min:64,tag:'h1',k:'gr'})+box({v:s.sub,x:140,w:b?880:940,y:756,h:160,max:48,min:28,k:'nb',dl:300}),k:stepsIn(s.title,s.sub),d:[{...sp(b?1130:1180,b?790:740),...f}]}},
text(s,n){const f=foto(s),P=list(s.points),rev=s.build!=='none',re=n%2,W=f.ph?620:330,x=re?130:W+130,w=1920-W-290,col=sp(re?1920-W:0,W);
  if(!P.length)return{h:hd(s,{x,w})+box({v:s.text,x,w:Math.min(w,1240),y:s.title?300:150,h:s.title?600:760,va:s.title?'t':'m',max:78,min:32,k:'zl',dl:140}),k:stepsIn(s.title,s.text),d:[{...col,...f}]};
  return{h:hd(s,{x,w})+(s.text?box({v:s.text,x,w:Math.min(w,1100),y:276,h:180,max:42,min:26,k:'nb',dl:100}):'')+DESIGN.zeilen(P,{x,w,y:s.text?490:310,h:s.text?440:620,row:176,max:86,min:32,rev,past:.66}),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P)),
    /* mit jedem Punkt rückt die Kante ein Stück weiter */d:Array.from({length:rev?P.length:1},(_,k)=>({...(re?sp(1920-W+k*22,W-k*22):sp(0,W-k*22)),...f}))}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L,re=n%2;
  if(q)return{h:(T?hd(s,{x:re?860:130,w:930,y:90}):'')+box({v,x:re?860:124,w:940,y:270,h:360,va:'b',max:330,min:90,k:'zahl'})+box({v:L,x:re?870:138,w:860,y:672,h:240,max:54,min:30,k:'nb',dl:200}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({...sp(re?130:1190,600,Math.round(1080*(1-p/100)),Math.round(1080*p/100)),leer:1,lx:[re?130:1190,600]}))};
  return{h:(T?hd(s,{x:re?460:130,w:1100,y:90}):'')+box({v,x:re?450:120,w:1330,y:220,h:470,va:'b',max:380,min:110,k:'zahl'})+box({v:L,x:re?468:138,w:900,y:730,h:180,max:54,min:30,k:'nb auf',dl:220}),k:stepsIn(v,L),d:[{...sp(re?0:1590,330),...foto(s)}]}},
big(s,n){const c=n%2;return{h:box({v:s.text||s.title,x:c?130:300,w:c?1380:1320,y:130,h:820,va:'m',al:c?'l':'c',max:146,min:54,k:'gr'}),k:stepsIn(s.text||s.title),d:[c?sp(1660,260):sp(0,220)]}},
/* Zitat: Die Spalte öffnet sich über die ganze Seite */
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:210,w:1500,y:130,h:620,va:'m',max:142,min:44,k:'kursiv'})+box({v:s.author,x:216,w:1400,y:820,h:110,max:44,min:28,k:'nb auf',dl:320}),k:t.steps,d:[sp(0,1920)]}},
question:s=>({h:box({v:s.question||s.title,x:130,w:s.answer?860:1500,y:150,h:760,va:'m',max:s.answer?122:170,min:46,tag:'h2',k:'gr'})+(s.answer?box({v:s.answer,x:1150,w:640,y:180,h:720,va:'m',max:84,min:32,step:1,k:'kursiv',dl:420}):''),k:s.answer?1:0,d:s.answer?[sp(1880,40),sp(1060,860)]:[sp(1700,220)]}),
compare(s){const foc=s.build!=='none',p={y:420,w:700,ph:480,foc:.66,max:96};return{h:hd(s,{x:130,w:1500,y:60,h:110,max:46})+DESIGN.spalte(s.left,1,{...p,x:130})+DESIGN.spalte(s.right,2,{...p,x:1090}),k:foc?2:0,d:foc?[sp(930,60),sp(0,960),sp(960,960)]:[sp(930,60)]}},
cards(s){const C=list(s.cards).slice(0,5).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',W=1920/n,x=i=>Math.round(W*i+(n<4?70:44)),w=Math.round(W-(n<4?120:76));
  return{h:hd(s,{x:Math.max(44,x(0)),w:1500,y:60,h:110,max:46})+C.map((c,i)=>box({v:c.head,x:x(i),w,y:330,h:200,va:'b',max:88,min:30,g:'kk',k:'vk',step:all?null:i,past:!all&&i<n-1?.66:null,dl:all?160+i*80:i?200:300})+box({v:c.text,x:x(i)+2,w:w-10,y:560,h:360,max:42,min:25,g:'kt',k:'nb auf',step:all?null:i,past:!all&&i<n-1?.66:null,dl:all?220+i*80:i?280:380})).join(''),k:all?0:n-1,d:(all?[0]:C).map((_,i)=>all?sp(0,1920,1040,40):sp(Math.round(W*i),Math.round(W)))}},
chart(s,n){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n);const Q=DESIGN.bars(s,NB),m=Q.n,L=600,W=1920-L-90,sl=W/m,b=Math.round(Math.min(230,sl*.74)),cx=j=>Math.round(L+sl*(j+.5)),top=230,H=930,hy=v=>Math.round(Math.max(6,(H-top)*Math.max(0,v)/Q.max)),hl=Q.B.some(q=>q.hl);
  return{h:box({v:s.title,x:130,w:440,y:140,h:700,max:84,min:34,tag:'h2',k:'hd'})+Q.B.map((q,j)=>box({v:Q.text(j),al:'c',x:Math.round(cx(j)-sl/2+4),y:H-110,w:Math.round(sl-8),h:100,va:'b',max:78,min:30,g:'cw',k:'zahl',dl:420+j*70,attrs:` data-ty="${Q.V[j].map(v=>-hy(v)).join(',')}" data-ty0="0"`})+box({v:q.label,al:'c',x:Math.round(cx(j)-sl/2+6),y:H+16,w:Math.round(sl-12),h:84,max:36,min:22,g:'cl',k:'nb',dl:460+j*70})).join(''),k:Q.K-1,
    d:Array.from({length:Q.K},(_,k)=>({r:null,bars:Q.B.map((q,j)=>({x:cx(j)-b/2,w:b,h:hy(Q.at(j,k)),on:q.hl||!hl?1:0}))})),src:{x:130,w:440}}},
image(s,n){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,re=n%2,f={ph:src,sl:(X_.ph=(X_.ph||0)+1)%2};DESIGN.photo(src);
  if(!t)return{h:'',k:0,d:[{...sp(0,1920),...f}],src:{x:0,w:0}};if(s.fit==='full')return{h:box({v:s.title,x:110,w:470,y:150,h:380,va:'b',max:92,min:36,k:'gr'})+box({v:s.text,x:114,w:450,y:566,h:320,max:40,min:26,k:'nb',dl:180}),k:stepsIn(s.title,s.text),d:[{...sp(640,1280),...f}],src:{x:114,w:460}};
  const x=re?1050:130;return{h:box({v:s.title,x,w:740,y:200,h:400,va:'b',max:136,min:42,k:'gr'})+box({v:s.text,x:x+6,w:690,y:640,h:260,max:44,min:27,k:'nb',dl:180}),k:stepsIn(s.title,s.text),d:[{...sp(re?0:960,960),...f}],src:{x:x+6,w:700}}}};
/* ---------- Die Spalte ----------
   Federn 0–3 Kanten links, oben, rechts, unten, 4–5 Foto A/B, 6–7 Rahmen der vollen Säule (Anteil) links/Breite, 8 Rahmen da, 9 Spalte da, dann je Säule x, Breite, Höhe, hervorgehoben */
function aim(S,i,k,now,dir){const q=DESIGN.stOf(i,k),f=S.f,put=(j,v,d)=>now?f.set(j,v):f.to(j,v,d);S.i=i;S.k=k;const B=q.bars;
  if(q.r){const r=q.r,m=(r[0]+r[2])/2,a=(f.z[0]+f.z[2])/2;/* Vorhang: Die Kante in Fahrtrichtung geht voraus */if(!now&&f.x[9]<.02){f.set(0,r[0]);f.set(2,r[2]);f.set(1,1080);f.set(3,1080)}const vor=m>=a?[.16,0]:[0,.16];put(0,r[0],vor[0]);put(2,r[2],vor[1]);put(1,r[1]);put(3,r[3])}put(9,q.r?1:0);
  if(q.ph){S.ph[q.sl]=q.ph;S.top=q.sl;S.pz[q.sl]=DESIGN.stOf(i,0).r||q.r}put(4,q.ph&&q.sl===0?1:0);put(5,q.ph&&q.sl===1?1:0);
  if(q.lx){if(!now&&f.x[8]<.02){f.set(6,q.lx[0]);f.set(7,q.lx[1])}put(6,q.lx[0]);put(7,q.lx[1])}put(8,q.leer?1:0);
  for(let j=0;j<NB;j++){const b=B&&B[j],o=B0+j*4;if(b){/* Die Spalte teilt sich: Jede Säule beginnt als ihr Streifen */if(!now&&f.x[o+2]<2){const l=f.x[0],w=f.x[2]-f.x[0],n=B.length;f.set(o,f.x[9]>.5?l+w*j/n:b.x);f.set(o+1,f.x[9]>.5?w/n:b.w);f.set(o+2,f.x[9]>.5?f.x[3]-f.x[1]:0);f.set(o+3,f.x[9]>.5?1:b.on)}put(o,b.x);put(o+1,b.w);put(o+3,b.on);put(o+2,b.h)}else{if(!now&&q.r&&f.z[o+2]>0){const n=S.nb||1;put(o,q.r[0]+(q.r[2]-q.r[0])*j/n);put(o+1,(q.r[2]-q.r[0])/n);put(o+3,1);S.weg=1}put(o+2,0)}}
  if(B)S.nb=B.length}
return{zahl:'blend',
setup(spec){X_={...spec,ph:0};return{}},
slide:DESIGN.bau(SL,{src:(s,r)=>{const q=r.d[0].r,l=q&&q[0]<700&&q[2]<1200;return{x:l?Math.max(130,Math.round(q[2])+(q[2]>1?60:0)):130,w:l?900:q&&q[0]>100?Math.min(1000,Math.max(300,q[0]-170)):900,y:1006,al:'l'}},tag:{x:134,y:44,w:900}}),
end:()=>({st:[sp(1850,70)]}),
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(N,5.4),ph:[null,null],pz:[null,null],top:0}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;aim(S,i,k,first);if(first){const f=S.f;f.set(0,f.z[2]);aim(S,i,k)}return 1.9},
update(st,S,id,L,s,t,T,dt){S.f.step(dt)},
paint(g,S){const x=S.f.x,C=S.C||(S.C={b:DESIGN.col('--bg'),s:DESIGN.col('--spalte'),i:DESIGN.col('--ink')});g.fillStyle=K.css(C.b);g.fillRect(0,0,1920,1080);
  const le=K.clamp(x[8]);if(le>.004){g.fillStyle=K.css(C.i,.06*le);g.fillRect(x[6],0,x[7],1080)}
  const da=K.clamp(x[9]),X=x[0],Y=x[1],W=x[2]-X,H=x[3]-Y;
  if(da>.004&&W>.3&&H>.3){g.save();g.globalAlpha=da;g.fillStyle=K.css(C.s);g.fillRect(X,Y,W,H);g.restore()}
  for(let j=0;j<NB;j++){const o=B0+j*4,h=x[o+2];if(h<.6)continue;const u=K.clamp(x[o+3]);g.fillStyle=K.css(C.s.map((v,m)=>{const g_=C.b[m]*.88;return g_+(v-g_)*u}));g.fillRect(x[o],930-h+(h>930?h-930:0),x[o+1],h)}
  /* Das Foto liegt über den Säulen und blendet aus, sonst wäre es mit einem Schlag weg, sobald sich die Spalte in Säulen teilt */
  if(da>.004&&W>.3&&H>.3){g.save();g.beginPath();g.rect(X,Y,W,H);g.clip();
    for(const j of S.top?[0,1]:[1,0]){const a=K.clamp(x[4+j]*1.1),src=S.ph[j];if(a<.004||!src)continue;const q=DESIGN.photo(src);if(!q.ok)continue;/* Das Foto liegt still in seinem fertigen Rahmen, der Vorhang gibt es frei. Außerhalb davon bleibt er Farbe */const z=S.pz[j],zw=z[2]-z[0],zh=z[3]-z[1],[sx,sy,sw,sh]=DESIGN.crop(q,zw,zh);g.globalAlpha=a*da;g.drawImage(q.im,sx,sy,sw,sh,z[0],z[1],zw,zh)}
    g.restore()}},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){/* kommt zügig an: Ein langer, langsamer Auslauf würde auf den letzten Pixeln in Stufen rücken */const ENDE=K.bez(.22,.5,.66,1),schieb=(e,von,bis,d,o)=>{/* Text schiebt sich hinter einer Kante hervor */if(d&&!reduced&&e.firstElementChild)mvOn(e.firstElementChild)/* eigene Ebene: gleitet ohne Pixelstufen */;flow(e,'schieb',bis,d,x=>{const u=x[0],n=e.firstElementChild;e.style.clipPath=u>.0005?`inset(-12% -8% ${(u*112-12).toFixed(2)}% -8%)`:'';if(n)n.style.transform=u>.0005?`translateY(${(u*46).toFixed(2)}px)`:''},{from:von,...o})};
  return{base:520,
in(e,dl,dir,first){if(!e.classList.contains('d-b')){glide(e,'in',{},{from:{o:0},duration:600,delay:dl,easing:EZ.in,flat:true});return}glide(e,'in',{},{from:{o:0},duration:460,delay:dl,easing:EZ.in,flat:true});schieb(e,1,0,first?1000:820,{dl,ease:ENDE})},
out(e){fade(e,false,0,300)},
leave(st,el){glide(el,'sec',{o:0},{duration:340,easing:EZ.out,flat:true,done(){if(el._out)el.remove()}})},
back(st,old,el){glide(el,'sec',{},{duration:460,easing:EZ.in,flat:true})},
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
