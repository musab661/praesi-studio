/* ===== Design "papierschnitt": Bögen aus buntem Papier mit ausgeschnittenen Löchern =====
   Jede Folie ist ein Bogen Papier, den man durch die Löcher der Bögen davor sieht. Weiter heißt hier: Der Bogen, auf dem man gerade liest, wird selbst aufgeschnitten, das Loch wächst auf und darunter liegt der nächste. Man gerät immer tiefer in den Stapel.
   Alles, was keine Schrift ist, ist ein Ausschnitt: Punkte werden gelocht, Säulen und Karten sind Fenster, Anteile ein Ringstück, Fotos liegen unter dem Bogen.
   Die Farben der Ränder sind die Bögen der letzten Folien, dadurch hat jede Folie eine andere Farbe und trotzdem denselben Kasten Papier. */
DESIGN.add('papierschnitt',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,NC=8,CW=7,BL=NC*CW+2,/* Federn: 0 Tiefe, 1–4 Öffnung (Mitte, halbe Breite, halbe Höhe), 5 Rundung, dann zwei Sätze Ausschnitte (gerade und ungerade Folien): je Ausschnitt x, y, b, h, Rundung, Wellen, hervorgehoben; danach Ring da, Ring Wert */B0=6,N=B0+BL*2,PI2=Math.PI*2;let X_={},ruhig=true;/* ruhig: ein Farbton, flachere Wellen, weiche Schatten, schmalere Ränder. "wild": true holt die bunten Bögen zurück */const Z=new Map();
const FA=5,farbe=i=>i>=X_.n?X_.ende:((i%FA)+FA)%FA;
const F=(x,y,w,h,r)=>({x:x+w/2,y:y+h/2,w:w/2,h:h/2,r:r??.16});
const C=(x,y,w,h,o)=>({x:x+w/2,y:y+h/2,w,h,r:.12,am:5,on:1,...o});
const kopf=(s,o)=>box({v:s.title,x:300,w:1320,y:150,h:130,va:'m',max:80,min:36,tag:'h2',k:'hd',...o});
const SL={
title:(s,n)=>({h:box({v:s.title,al:'c',x:330,w:1260,y:s.sub?210:240,h:s.sub?430:600,va:s.sub?'b':'m',max:ruhig?156:210,min:ruhig?56:64,tag:n?'h2':'h1',k:'gr'})+box({v:s.sub,al:'c',x:380,w:1160,y:670,h:170,max:56,min:30,k:'nb',dl:160}),k:stepsIn(s.title,s.sub),d:[{f:F(200,100,1520,880,n%2?.34:.46)}]}),
text(s,n){const P=list(s.points),rev=s.build!=='none',l=n%2===0,x=l?420:170,w=1330,f=l?F(310,74,1560,930):F(50,74,1560,930);if(!P.length)return{h:kopf(s,{x,w,y:170,h:150,va:'b',max:112})+box({v:s.text,x,w:w-40,y:s.title?370:220,h:s.title?500:640,va:s.title?'t':'m',max:100,min:36,k:'tx',dl:120}),k:stepsIn(s.title,s.text),d:[{f}]};
  const T=s.text?450:350,H=Math.min(ruhig?130:190,(900-T)/P.length);
  return{h:kopf(s,{x,w,y:140,h:160,max:ruhig?84:112})+(s.text?box({v:s.text,x,w:w-60,y:292,h:150,max:46,min:28,k:'nb',dl:80}):'')+DESIGN.zeilen(P,{x:x+96,w:w-96,y:T,h:900-T,row:ruhig?130:190,max:ruhig?58:88,rev,dl:140,past:ruhig?.68:.5}),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P)),
    d:Array.from({length:rev?P.length:1},(_,k)=>({f,c:P.map((p,j)=>rev&&j>k?null:{x:x+36,y:T+H*.3,z:j,w:j===k||!rev?58:34,h:j===k||!rev?58:34,r:1,am:1.5,on:1})}))}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L;if(q)return{h:(T?kopf(s,{x:960,w:720,y:170,h:110,max:54}):'')+box({v,al:'c',x:290,w:460,y:400,h:270,va:'m',max:190,min:70,k:'gr za',dl:160})+box({v:L,x:950,w:740,y:T?300:240,h:T?520:590,va:'m',max:ruhig?56:92,min:ruhig?30:36,k:ruhig?'nb':'hd',dl:260}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({f:F(110,74,1700,930,.2),ring:p/100}))};
  return{h:(T?kopf(s,{al:'c',x:460,w:1000,y:150,h:90,max:52}):'')+box({v,al:'c',x:400,w:1120,y:250,h:390,va:'m',max:ruhig?260:340,min:80,k:'gr za',dl:120})+box({v:L,al:'c',x:430,w:1060,y:660,h:190,max:72,min:32,k:'tx',dl:240}),k:stepsIn(v,L),d:[{f:F(270,80,1380,920,ruhig?.36:.95)}]}},
big:(s,n)=>({h:box({v:s.text||s.title,al:'c',x:330,w:1260,y:190,h:700,va:'m',max:ruhig?130:190,min:ruhig?50:58,k:'gr'}),k:stepsIn(s.text||s.title),d:[{f:F(210,70,1500,940,ruhig?.3:n%2?.62:.3)}]}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:210,w:1270,y:190,h:510,va:'m',max:116,min:42,k:'hd'})+box({v:s.author,x:210,w:1270,y:740,h:120,max:52,min:30,k:'nb',dl:220}),k:t.steps,d:[{f:F(60,70,1520,940,.26)}]}},
question:s=>({h:box({v:s.question||s.title,al:'c',x:300,w:1320,y:s.answer?150:200,h:s.answer?290:680,va:'m',max:s.answer?110:170,min:44,tag:'h2',k:'gr'})+(s.answer?box({v:s.answer,al:'c',x:470,w:980,y:530,h:310,va:'m',max:92,min:34,step:1,k:'hd un',dl:480}):''),k:s.answer?1:0,d:s.answer?[{f:F(170,64,1580,952,.2)},{f:F(170,64,1580,952,.2),c:[C(390,490,1140,390,{r:.5,am:13})]}]:[{f:F(200,70,1520,940,.4)}]}),
compare(s){const foc=s.build!=='none',f=F(90,46,1740,988,.12),fe=(l,a)=>C((l?170:980)-a*14,250-a*14,770+a*28,700+a*28,{r:.1,am:9});const p={y:450,w:640,ph:440,foc:.5};
  return{h:kopf(s,{al:'c',x:260,w:1400,y:112,h:96,max:72})+'<div class="un al">'+DESIGN.spalte(s.left,1,{...p,x:235})+DESIGN.spalte(s.right,2,{...p,x:1045})+'</div>',k:foc?2:0,d:(foc?[0,1,2]:[0]).map(k=>({f,c:[fe(1,k===1?1:k?-1:0),fe(0,k===2?1:k?-1:0)]}))}},
cards(s){const A=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=A.length,all=s.build==='all',R=n>4?2:1,m=Math.ceil(n/R),W=Math.min(R>1?500:560,1600/m),H=R>1?350:610,x0=960-W*m/2,y0=R>1?220:270,P=i=>[Math.round(x0+W*(i%m)),y0+Math.floor(i/m)*(H+16)],f=F(80,40,1760,1000,.12);
  return{h:kopf(s,{al:'c',x:260,w:1400,y:104,h:96,max:72})+A.map((c,i)=>{const[x,y]=P(i),o={step:all?null:i,past:!all&&i<n-1?.62:null},d=all?260+i*70:i?430:420;return box({v:c.head,al:'c',x:x+50,y:y+(R>1?44:90),w:Math.round(W-100),h:R>1?90:170,va:'b',max:ruhig?56:70,min:28,g:'kk',k:'hd un',dl:d,...o})+box({v:c.text,al:'c',x:x+50,y:y+(R>1?150:290),w:Math.round(W-100),h:R>1?150:240,max:46,min:25,g:'kt',k:'un',dl:d+60,...o})}).join(''),k:all?0:n-1,
    d:Array.from({length:all?1:n},(_,k)=>({f,c:A.map((c,i)=>{if(!all&&i>k)return null;const[x,y]=P(i),g=!all&&i===k?0:7;return C(x+16+g,y+g,W-32-2*g,H-2*g,{r:.2,am:9})})}))}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,NC),m=Q.n,H=850,top=390,W=Math.min(330,1460/m),b=Math.round(Math.min(190,W*.66)),x0=960-W*m/2,cx=j=>Math.round(x0+W*(j+.5)),hy=v=>Math.round(Math.max(18,(H-top)*Math.max(0,v)/Q.max)),hl=Q.B.some(z=>z.hl);
  return{h:kopf(s,{al:'c',x:260,w:1400,y:124,h:110,max:72})+Q.B.map((q,j)=>box({v:Q.text(j),al:'c',x:Math.round(cx(j)-W/2),y:H-100,w:Math.round(W),h:84,va:'b',max:66,min:28,g:'cw',k:'hd za',dl:300+j*60,attrs:` data-ty="${Q.V[j].map(v=>-hy(v)).join(',')}" data-ty0="0"`})+box({v:q.label,al:'c',x:Math.round(cx(j)-W/2+6),y:H+18,w:Math.round(W-12),h:80,max:44,min:24,g:'cl',k:'nb',dl:340+j*60})).join(''),k:Q.K-1,
    d:Array.from({length:Q.K},(_,k)=>({f:F(110,56,1700,970,.13),c:Q.B.map((q,j)=>{const h=hy(Q.at(j,k));return{x:cx(j),y:H-h/2,w:b,h,r:.12,am:3,on:ruhig?q.hl?2:0:q.hl||!hl?1:0,saul:H}})}))}},
image(s,n){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text;DESIGN.photo(src);if(s.fit==='full'||!t)return{h:box({v:s.title,al:'c',x:240,w:1440,y:s.text?848:864,h:s.text?86:120,va:'m',max:72,min:32,k:'hd'})+box({v:s.text,al:'c',x:240,w:1440,y:934,h:64,va:'m',max:42,min:25,k:'nb',dl:120}),k:stepsIn(s.title,s.text),d:[{f:F(-10,-30,1940,1140,.1),ph:src,c:[t?C(130,56,1660,752,{r:.14,am:16}):C(80,60,1760,960,{r:.14,am:16})]}]};
  const l=n%2===0;return{h:box({v:s.title,x:l?1010:210,w:690,y:200,h:310,va:'b',max:108,min:42,k:'gr'})+box({v:s.text,x:l?1010:210,w:680,y:s.title?540:330,h:300,max:56,min:30,k:'nb',dl:140}),k:stepsIn(s.title,s.text),d:[{f:F(60,46,1800,988,.13),ph:src,c:[C(l?130:950,130,840,810,{r:.62,am:24})]}]}}};
/* ---------- Schnitt ----------
   Umriss mit der Schere: ein rundliches Rechteck (r 0 eckig bis 1 rund) mit langen, ungleichen Wellen. Dieselbe Nummer gibt immer denselben Schnitt */
const PH_=new Map(),phase=s=>{let p=PH_.get(s);if(!p){const r=K.rng(s*7+31);p=[r()*PI2,r()*PI2,r()*PI2,.7+r()*.6];PH_.set(s,p)}return p};
const NP=132,umriss=(g,x,y,a,b,r,am,s)=>{am*=ruhig?.45:1;const p=phase(s),e=2/(2+10*Math.pow(1-K.clamp(r),2.2)),L=a+b;for(let j=0;j<=NP;j++){const t=j/NP*PI2,c=Math.cos(t),d=Math.sin(t),ux=Math.sign(c)*Math.pow(Math.abs(c),e),uy=Math.sign(d)*Math.pow(Math.abs(d),e),/* Wellen nach der Richtung, nicht nach t: In den Ecken liegen die Punkte dicht, dort gäbe es sonst Kerben */q=Math.atan2(uy,ux),w=am*p[3]*(.6*Math.sin(3*q+p[0])+.34*Math.sin(5*q+p[1])+.12*Math.sin(8*q+p[2])),X=x+ux*(a+w),Y=y+uy*(b+w);j?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath();return L};
/* Körnung: einmal gezeichnet, liegt über allen Bögen */
let KORN=null;const korn=g=>{if(!KORN){const c=document.createElement('canvas');c.width=c.height=320;const q=c.getContext('2d'),r=K.rng(5);for(let i=0;i<5200;i++){q.fillStyle=r()<.5?'rgba(255,255,255,.10)':'rgba(20,24,60,.055)';const a=r()*PI2,l=2+r()*7;q.save();q.translate(r()*320,r()*320);q.rotate(a);q.fillRect(0,0,l,1.1);q.restore()}KORN=c}g.fillStyle=g.createPattern(KORN,'repeat');g.fillRect(0,0,1920,1080)};
/* Schnittkante: Schatten auf das, was darunter liegt, und die helle Papierkante */
const SCH=[[84,.045],[58,.05],[36,.06],[18,.07]];
const schatten=(g,pfad,k)=>{g.save();g.translate(9*k,15*k);g.lineJoin='round';g.beginPath();pfad(g);for(const[w,a]of SCH){g.strokeStyle=`rgba(12,16,48,${ruhig?a*.55:a})`;g.lineWidth=w*k;g.stroke()}g.restore()},
kante=(g,col,pfad)=>{g.strokeStyle=K.css(K.mix(col,[255,255,255],.5));g.lineWidth=3;g.beginPath();pfad(g);g.stroke()},rand=g=>g.rect(-20,-20,1960,1120);
/* Bogen mit der großen Öffnung (auf) und kleinen Ausschnitten (P). Wächst die Öffnung über einen Ausschnitt, gehört er zu ihr: Alles Kleine wird nur außerhalb der Öffnung gezeichnet */
function bogen(g,col,auf,P,k){const alle=q=>{for(const f of P)f(q)};g.save();if(auf){schatten(g,auf,k);g.beginPath();rand(g);auf(g);g.clip('evenodd')}if(P.length)schatten(g,alle,.8);
  g.fillStyle=K.css(col);g.beginPath();rand(g);alle(g);g.fill('evenodd');if(P.length)kante(g,col,alle);g.restore();if(auf)kante(g,col,auf)}
/* ---------- Zustand ---------- */
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,put=(j,v,d)=>now?f.set(j,v):f.to(j,v,d),a=q.f||F(60,40,1800,1000,.1);S.i=i;S.k=k;put(0,i);put(1,a.x);put(2,a.y);put(3,a.w);put(4,a.h);put(5,a.r);
  const u=i%2,o=B0+u*BL,neu=S.wer[u]!==i;S.wer[u]=i;S.ph[u]=q.ph||null;const y=Z.get(i);
  for(let j=0;j<NC;j++){const c=q.c&&q.c[j],p=o+j*CW;if(c){const Y=c.z!=null&&y?y[c.z]??c.y:c.y;/* geht aus der Mitte auf, Säulen wachsen vom Boden */if(!now&&f.x[p+2]<3){f.set(p,c.x);f.set(p+1,c.saul||Y);f.set(p+2,c.saul?c.w:0);f.set(p+3,0);f.set(p+4,c.r);f.set(p+5,c.am);f.set(p+6,c.on)}const d=neu?.42+j*.05:0;put(p,c.x);put(p+1,Y,c.saul?d:0);put(p+2,c.w,d);put(p+3,c.h,d);put(p+4,c.r);put(p+5,c.am);put(p+6,c.on)}else{put(p+2,0);put(p+3,0)}}
  /* Reste auf dem Bogen davor (oder danach) schließen sich, wenn die Öffnung darüber hinweg ist */const o2=B0+(1-u)*BL;for(let j=0;j<NC;j++){put(o2+j*CW+2,0,neu?.4:0);put(o2+j*CW+3,0,neu?.4:0)}put(o2+NC*CW,0,neu?.4:0);
  const r=o+NC*CW;if(q.ring!=null){if(!now&&f.x[r]<.02)f.set(r+1,0);put(r,1,neu?.35:0);put(r+1,q.ring,neu?.45:0)}else put(r,0)}
return{zahl:'blend',
setup(spec){X_={...spec,n:spec.slides.length};ruhig=!spec.wild;/* Die Quellen stehen auf hellem Papier, das sich vom Bogen davor abhebt */X_.ende=(X_.n-1)%FA===2?3:2;Z.clear();return{}},
slide:(()=>{const f=DESIGN.bau(SL,{src:(s,r)=>{const f=r.d&&r.d[0].f;return{x:Math.round(f.x)-450,w:900,y:Math.min(1032,Math.round(f.y+f.h-(f.r>.9?112:66))),al:'c'}},tag:(s,r)=>({x:Math.round(r.d[0].f.x)-400,w:800,y:Math.max(24,Math.round(r.d[0].f.y-r.d[0].f.h+28)),al:'c'})});return(s,i,X)=>{const r=f(s,i,X);return{...r,html:`<div class="bg f${farbe(i)} u${farbe(i+1)}">${r.html}</div>`}}})(),
end:()=>({st:[{f:F(44,30,1832,1020,.08)}]}),
mount(sec){const E=[...sec.querySelectorAll('[data-z]')];if(!E.length)return;Z.set(sec._n,E.map(e=>{const n=e.firstElementChild,t=n.querySelector('.t')||n;return Math.round(e.offsetTop+n.offsetTop+(parseFloat(getComputedStyle(t).lineHeight)||60)*.5)}));const S=DESIGN.lay(sec);if(S&&S.i===sec._n)aim(S,S.i,S.k,!S.lebt)},
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(N,5),wer:[-1,-1],ph:[null,null]}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;if(first){aim(S,i,k,true);S.f.set(0,i-1);S.lebt=true}aim(S,i,k);return 2.2},
update(st,S,id,L,s,t,T,dt){S.f.step(dt)},
paint(g,S){const x=S.f.x,FB=S.C||(S.C=[0,1,2,3,4].map(j=>DESIGN.col('--p'+j))),c=x[0],top=Math.ceil(c-1e-4),pal=i=>FB[farbe(i)];
  /* unterster sichtbarer Bogen */g.fillStyle=K.css(pal(top+1));g.fillRect(0,0,1920,1080);
  const ink=ruhig?[31,59,64]:[20,34,84],/* ruhig: kräftiger Ton für die hervorgehobene Säule und den Anteil, dunkel auf Hell und hell auf Dunkel */stark=c=>DESIGN.lum(c)>.3?FB[0]:FB[1];
  for(let L=top;L>c-8;L--){const u=c-L,P=[];let ri=null,auf=null;/* Öffnung dieses Bogens: geht von 0 bis zur Öffnung der Folie auf und rückt danach nach außen */
    if(u>1e-4){const v=Math.min(1,u),m=Math.max(0,u-1),d=m*(ruhig?46:74)*(1+.3*m),a=x[3]*v+d,b=x[4]*v+d*.86;if(a-30>Math.max(x[1],1920-x[1])&&b-30>Math.max(x[2],1080-x[2])&&x[5]<.5||u>7)break;auf=q=>umriss(q,x[1]+(960-x[1])*(1-v),x[2],a,b,x[5]+(1-v)*.4,22*v,L)}
    /* Ausschnitte gehören zu dem Bogen, auf dem die Folie steht */
    const w=S.wer[((L%2)+2)%2]===L?((L%2)+2)%2:-1;if(w>=0&&u<2){const o=B0+w*BL,ph=S.ph[w],aussen=()=>{if(auf){g.beginPath();rand(g);auf(g);g.clip('evenodd')}};
      for(let j=0;j<NC;j++){const p=o+j*CW,W=x[p+2],H=x[p+3];if(W<2||H<2)continue;const f=q=>umriss(q,x[p],x[p+1],W/2,H/2,x[p+4],Math.min(x[p+5],W*.06,H*.06),j+40);P.push(f);
        if(ph){const e=DESIGN.photo(ph);if(e.ok){const z=S.f.z,TW=Math.max(z[p+2],W),TH=Math.max(z[p+3],H),[sx,sy,sw,sh]=DESIGN.crop(e,TW+50,TH+50);g.save();aussen();g.beginPath();f(g);g.clip();g.drawImage(e.im,sx,sy,sw,sh,x[p]-TW/2-25,x[p+1]-TH/2-25,TW+50,TH+50);g.restore()}}
        else if(x[p+6]>1.005){g.save();aussen();g.globalAlpha=K.clamp(x[p+6]-1);g.fillStyle=K.css(stark(pal(L)));g.beginPath();f(g);g.fill();g.restore()}
        else if(x[p+6]<.995){/* nicht hervorgehoben: darunter liegt ein dunklerer Bogen in der Farbe der Folie */g.save();aussen();g.globalAlpha=1-K.clamp(x[p+6]);g.fillStyle=K.css(K.mix(pal(L),ink,.3));g.beginPath();f(g);g.fill();g.restore()}}
      const r=o+NC*CW,ra=K.clamp(x[r]);if(ra>.03){const R=330,D=74*K.clamp(ra*1.03-.03),cx=520,cy=535;/* ganzer Ring: eingeprägt, der Anteil ist ausgeschnitten */ri=[cx,cy,R,D,ra,K.clamp(x[r+1])];const an=ri[5];if(an>.002)P.push(q=>{const a=-Math.PI/2,e=a+PI2*Math.min(.9995,an);q.moveTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);q.arc(cx,cy,R,a,e);q.arc(cx,cy,R-D,e,a,true);q.closePath()});if(ruhig&&an>.002){g.save();aussen();g.fillStyle=K.css(stark(pal(L)));g.beginPath();P[P.length-1](g);g.fill();g.restore()}}}
    bogen(g,pal(L),auf,P,Math.min(1,.35+u*.65));
    if(ri){g.save();if(auf){g.beginPath();rand(g);auf(g);g.clip('evenodd')}g.strokeStyle=K.css(ink,.13*ri[4]);g.lineWidth=Math.max(0,ri[3]);const a=-Math.PI/2+PI2*Math.min(.9995,ri[5]);g.beginPath();g.arc(ri[0],ri[1],ri[2]-ri[3]/2,a,Math.PI*1.5);g.stroke();g.restore()}}
  korn(g)},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){return{...DESIGN.weg({in:{y:26,d:640},out:{d:300},leave:{d:240},base:640}),
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
