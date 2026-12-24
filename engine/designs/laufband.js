/* ===== Design "laufband": schräge Bänder mit riesigem Text =====
   Schwarze Bühne, darüber gelbe Bänder wie Absperrband, alles in derselben Schräge. Was gesagt wird, steht auf dem breiten Band. Darüber und darunter läuft der Titel der Präsentation als Endlostext.
   Alles bewegt sich nur längs der Bänder: Beim Folienwechsel zieht das Band den alten Text nach links hinaus und bringt den neuen von rechts, zurück läuft es andersherum. Jeder Klick zieht ein weiteres Band ein.
   Die Endlostexte laufen beim Klicken und bleiben dann stehen, damit nichts vom Reden ablenkt.
   Band = {y: Mitte, h, c: 1 gelb bis 0 dunkel, a, b: linkes und rechtes Ende}, gerechnet in der gedrehten Fläche (Bühne um W Grad gekippt). */
DESIGN.add('laufband',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,W=-5*Math.PI/180,L0=-220,R0=2140,NB=8,/* Plätze: 0 oben, 1 unten, 2–9 Inhalt, 10–11 Fotos, 12 quer */P0=10,Q0=12,NS=13,NF=5,PH=NS*NF,N=PH+1;let X_={};
const bd=(y,h,o)=>({y,h,c:1,a:L0,b:R0,...o}),OB=bd(66,88,{c:0}),UN=bd(1018,96,{c:1});
/* Kopfzeile und Zusatz stehen gelb auf Schwarz */
const kopf=(s,o)=>box({v:s.title,x:130,w:1660,y:134,h:100,va:'m',max:66,min:32,tag:'h2',k:'ge',...o}),neb=(v,o)=>box({v,x:130,w:1660,y:800,h:96,va:'m',max:58,min:28,k:'ge nb',dl:140,...o});
/* Text auf einem Band */
const auf=(b,v,o)=>box({v,x:130,w:1660,y:b.y-b.h/2+b.h*.07,h:b.h*.86,va:'m',max:400,min:34,k:'sw',...o});
/* Zeilen, eine pro Klick: {v, t: Zusatz rechts}. Die aktuelle ist gelb */
function reihen(Z,y0,y1,rev,o){const n=Z.length,g=18,H=Math.min(o&&o.max||190,(y1-y0-g*(n-1))/n),B=Z.map((_,j)=>bd(Math.round(y0+H/2+j*(H+g)),Math.round(H))),zwei=Z.some(z=>z.t);
  const h=Z.map((z,j)=>{const at=rev?` data-now="${j}"`:'',st=rev?j:null,dl=rev&&j?0:j*60;return auf(B[j],z.v,{w:zwei?700:1660,max:H*.62,min:26,g:'zeile',k:rev?'sw um':'sw',step:st,dl,attrs:at})+(z.t?auf(B[j],z.t,{x:880,w:910,max:52,min:24,g:'zusatz',k:(rev?'sw um':'sw')+' nb',step:st,dl:dl+40,attrs:at}):'')}).join('');
  return{h,k:rev?n-1:0,d:Array.from({length:rev?n:1},(_,k)=>({B:B.map((b,j)=>rev&&j>k?null:{...b,c:rev&&j<k?0:1})}))}}
const SL={
title(s,n){const b=bd(s.sub?470:520,s.sub?430:560);return{h:auf(b,s.title,{max:n?250:290,min:70,tag:n?'h2':'h1'})+neb(s.sub,{y:730,h:120,max:64}),k:stepsIn(s.title,s.sub),d:[{B:[b],q:1}]}},
text(s,n){const P=list(s.points),rev=s.build!=='none';if(!P.length){const nur=!s.title||!s.text,b=nur?bd(520,620):bd(360,220);return{h:nur?auf(b,s.text||s.title,{max:150}):auf(b,s.title,{tag:'h2',max:150})+box({v:s.text,x:130,w:1560,y:510,h:380,max:78,min:32,k:'ge nb',dl:120}),k:stepsIn(s.title,s.text),d:[{B:[b]}]}}
  const r=reihen(P.slice(0,NB).map(v=>({v})),s.text?380:s.title?262:150,890,rev);return{h:kopf(s)+box({v:s.text,x:130,w:1600,y:240,h:118,max:44,min:26,k:'ge nb',dl:80})+r.h,k:Math.max(r.k,stepsIn(s.title,s.text,P)),d:r.d}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L;
  if(q){const b=bd(690,210);return{h:(T?kopf(s):'')+box({v,x:122,w:1500,y:T?236:140,h:T?330:420,va:'m',max:380,min:100,k:'ge za'})+neb(L,{y:806,h:92}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({B:[{...b,b:Math.round(1920*p/100)},{...b,c:0,a:Math.round(1920*p/100)}]}))}}
  const b=bd(T?500:460,T?470:540);return{h:(T?kopf(s):'')+auf(b,v,{max:560,min:120,k:'sw za'})+neb(L,{y:b.y+b.h/2+22,h:130,max:72}),k:stepsIn(v,L),d:[{B:[b]}]}},
big(s){const b=bd(525,690);return{h:auf(b,s.text||s.title,{max:250,min:60}),k:stepsIn(s.text||s.title),d:[{B:[b],q:1}]}},
quote(s){const t=DESIGN.quoteHTML(s,X_.lang),b=bd(470,580);return{h:auf(b,null,{html:`<p class="t"${t.attrs}>${t.html}</p>`,max:150,min:42})+neb(s.author,{y:788,h:104}),k:t.steps,d:[{B:[b]}]}},
question(s){const b=bd(s.answer?330:525,s.answer?330:640),a=bd(700,340);return{h:auf(b,s.question||s.title,{max:210,min:46,tag:'h2',k:s.answer?'sw um':'sw',attrs:s.answer?' data-now="0"':''})+(s.answer?auf(a,s.answer,{max:210,min:40,step:1}):''),k:s.answer?1:0,d:s.answer?[{B:[b]},{B:[{...b,c:0},a]}]:[{B:[b]}]}},
/* oben die eine Seite, unten die andere */
compare(s){const foc=s.build!=='none',B=[bd(s.title?405:310,s.title?290:350),bd(s.title?730:700,s.title?290:350)],seite=(c,b,i)=>{c=c||{};const t=[c.text,...list(c.points).map(p=>plain(p))].filter(Boolean),at=foc?` data-hell="${i}"`:'',k=foc?'sw um':'sw';return auf(b,c.head,{w:690,max:150,min:40,g:'vk',k,attrs:at})+box({html:t.map(x=>`<p class="t">${DESIGN.md(x)}</p>`).join(''),x:880,w:910,y:b.y-b.h*.42,h:b.h*.84,va:'m',max:64,min:24,g:'vt',k:k+' nb',dl:60,attrs:at})};
  return{h:kopf(s)+seite(s.left,B[0],1)+seite(s.right,B[1],2),k:foc?2:0,d:(foc?[0,1,2]:[0]).map(k=>({B:B.map((b,j)=>({...b,c:k&&k!==j+1?0:1}))}))}},
cards(s){const r=reihen(list(s.cards).slice(0,NB).map(c=>typeof c==='string'?{v:c}:c.head?{v:c.head,t:c.text}:{v:c.text}),s.title?262:150,890,s.build!=='all');return{h:kopf(s)+r.h,k:r.k,d:r.d}},
/* Balken = abgeschnittene Bänder, der Wert hängt am Ende */
chart(s,n){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n);const Q=DESIGN.bars(s,NB),m=Q.n,y0=s.title?262:160,g=m>5?14:22,H=Math.min(150,(890-y0-g*(m-1))/m),hl=Q.B.some(q=>q.hl),x0=530,lang=Math.max(...Q.V.flat().map(v=>DESIGN.fmtV(s,Q.V)(v).length)),wv=Math.min(420,60+lang*H*.42),L=1790-x0-wv,y=j=>Math.round(y0+H/2+j*(H+g)),len=(j,k)=>x0+Math.round(Math.max(10,L*Math.max(0,Q.at(j,k))/Q.max));
  return{h:kopf(s)+Q.B.map((q,j)=>box({v:q.label,al:'r',x:130,w:x0-160,y:Math.round(y(j)-H/2),h:Math.round(H),va:'m',max:60,min:24,g:'cl',k:'ge nb',dl:j*50})+`<div class="wert" data-j="${j}">${box({v:Q.text(j),x:24,w:Math.round(wv),y:Math.round(y(j)-H/2),h:Math.round(H),va:'m',max:92,min:30,g:'cw',k:'ge za',dl:120+j*50})}</div>`).join(''),k:Q.K-1,d:Array.from({length:Q.K},(_,k)=>({B:Q.B.map((q,j)=>bd(y(j),Math.round(H),{a:x0,b:len(j,k),c:q.hl||!hl?1:.34}))}))}},
image(s,n){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full'||!t,sl=(X_.b=(X_.b||0)+1)%2;DESIGN.photo(src);const p={src,sl,b:full?bd(540,1500):bd(s.title&&s.text?400:440,s.title&&s.text?560:660)};
  if(!t)return{h:'',k:0,d:[{B:[],p,leer:1}]};const b=full?bd(s.text&&s.title?800:850,190):bd(s.title&&s.text?765:850,150);
  return{h:auf(b,s.title||s.text,{max:130,min:34,tag:'h2'})+(s.title?box({v:s.text,x:130,w:s.src||s.credit?1100:1600,y:full?905:850,h:72,va:'m',max:46,min:24,k:full?'ge nb pl':'ge nb',dl:120}):''),k:stepsIn(s.title,s.text),d:[{B:[b],p,leer:full?1:0}],src:{x:1260,w:530,al:'r',y:full?930:868}}}};
/* ---------- Zustand ---------- */
function aim(S,i,k,now,dir){const q=DESIGN.stOf(i,k),f=S.f,o=(n,m)=>n*NF+m,rein=dir<0?L0:R0,raus=dir<0?R0:L0,B=q.B||[],put=(n,b)=>{const j=o(n,0);if(!b){/* läuft aus dem Bild */if(now){f.set(j+3,raus);f.set(j+4,raus)}else if(S.da[n]){f.to(j+3,raus);f.to(j+4,raus)}S.da[n]=0;return}
    const V=[b.y,b.h,b.c,b.a,b.b];if(!now&&(!S.da[n]&&f.x[j+4]-f.x[j+3]<8)){V.slice(0,3).forEach((v,m)=>f.set(j+m,v));f.set(j+3,rein);f.set(j+4,rein)}V.forEach((v,m)=>now?f.set(j+m,v):f.to(j+m,v));S.da[n]=1};
  S.i=i;S.k=k;put(0,q.leer?null:OB);put(1,q.leer?null:UN);for(let j=0;j<NB;j++)put(2+j,B[j]);for(const z of[0,1]){const p=q.p&&q.p.sl===z?q.p:null;if(p)S.ph[z]=p.src;put(P0+z,p&&p.b)}put(Q0,q.q?bd(600,120):null);
  const ph=i*900+k*260;now?f.set(PH,ph):f.to(PH,ph)}
/* ---------- Zeichnen ---------- */
let BR=new Map();const breit=(g,t)=>{let w=BR.get(t);if(!w){g.font='800 100px Syne';w=g.measureText(t).width;if(document.fonts.check('800 100px Syne'))BR.set(t,w)}return w};
const lauf=(g,y,h,off,col)=>{/* Endlostext: füllt das Band, off = wie weit es gelaufen ist */const t=X_.lauf,z=h*.56,w=breit(g,t)*z/100;if(w<20)return;g.font=`800 ${z}px Syne`;g.textBaseline='middle';g.textAlign='left';g.fillStyle=col;let x=L0-((off%w)+w)%w;for(;x<R0;x+=w)g.fillText(t,x,y+z*.04)};
const dreh=(g,a)=>{g.translate(960,540);g.rotate(a);g.translate(-960,-540)};
function malen(g,S){const x=S.f.x,C=S.C||(S.C={b:DESIGN.col('--bg'),g:DESIGN.col('--band'),d:DESIGN.col('--dunkel')}),css=K.css,at=n=>{const j=n*NF;return{y:x[j],h:x[j+1],c:K.clamp(x[j+2]),a:x[j+3],b:x[j+4]}},da=b=>b.b-b.a>.5&&b.h>.5;g.fillStyle=css(C.b);g.fillRect(0,0,1920,1080);
  const quer=at(Q0);if(da(quer)){g.save();dreh(g,-W*1.9);g.beginPath();g.rect(quer.a,quer.y-quer.h/2,quer.b-quer.a,quer.h);g.clip();g.fillStyle=css(C.d);g.fillRect(L0,quer.y-quer.h/2,R0-L0,quer.h);lauf(g,quer.y,quer.h,-x[PH]*1.1,css(C.g));g.restore()}
  for(const z of[0,1]){const b=at(P0+z),p=S.ph[z]&&DESIGN.photo(S.ph[z]);if(!da(b))continue;g.save();dreh(g,W);g.beginPath();g.rect(b.a,b.y-b.h/2,b.b-b.a,b.h);g.clip();dreh(g,-W);/* Das Foto selbst steht gerade, nur sein Ausschnitt ist schräg */if(p&&p.ok){const h=Math.min(1080,b.h+180),y=K.clamp(b.y-h/2,0,1080-h);g.drawImage(p.im,...DESIGN.crop(p,1920,h),0,y,1920,h)}else{g.fillStyle=css(C.d);g.fillRect(0,0,1920,1080)}g.restore()}
  g.save();dreh(g,W);for(let n=0;n<P0;n++){const b=at(n);if(!da(b))continue;g.fillStyle=css(K.mix(C.d,C.g,b.c));g.fillRect(b.a,b.y-b.h/2,b.b-b.a,b.h);if(n<2){g.save();g.beginPath();g.rect(b.a,b.y-b.h/2,b.b-b.a,b.h);g.clip();lauf(g,b.y,b.h,x[PH]*(n?1:-.8),css(n?C.b:C.g));g.restore()}}g.restore()}
/* Werte hängen am Ende ihres Balkens */
const haengen=(st,S)=>{for(const el of st.querySelectorAll(':scope>.slide')){const M=el._ww||(el._ww=[...el.querySelectorAll('.wert')]);if(!M.length||el._i!=null&&el._i!==S.i)continue;for(const e of M){const t=`translateX(${S.f.x[(2+ +e.dataset.j)*NF+4].toFixed(2)}px)`;if(e._t!==t){e._t=t;e.style.transform=t}}}};
const LZ=K.bez(.5,0,.14,1),D=860,band=el=>el.querySelector('.lz');
return{zahl:'blend',
setup(spec){X_={...spec};X_.lauf=plain(spec.title||'').toLocaleUpperCase(spec.lang||'de')+'  ·  ';return{}},
slide:(()=>{const f=DESIGN.bau(SL,{src:{x:1090,y:905,w:700,al:'r'},tag:{x:130,y:905,w:800}});return(s,i,X)=>{const r=f(s,i,X);return{...r,html:`<div class="sl" data-schief><div class="lz">${r.html}</div></div>`}}})(),
end:()=>({st:[{B:[],leer:1}]}),
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(N,6.6),da:Array(NS).fill(0),ph:[null,null]}},
show(st,S,id,L,i,k,dir,first,same){if(first){for(let n=0;n<NS;n++){S.f.set(n*NF+3,R0);S.f.set(n*NF+4,R0)}S.f.set(PH,i*900-900)}aim(S,i,k,false,same?(k>=S.k?1:-1):dir);return 2},
update(st,S,id,L,s,t,T,dt){S.f.step(dt);haengen(st,S)},
paint(g,S){malen(g,S)},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way:()=>({base:0,
in(e,dl,dir,first){const g=e.dataset.g;if(g==='cl'||g==='cw'){/* Beschriftung der Balken: erst wenn der Balken an seinem Platz ist */glide(e,'in',{},{from:{o:0},duration:320,delay:dl+(first===undefined?0:380),easing:EZ.in,flat:true});return}/* kommt auf dem Band herein */glide(e,'in',{},{from:{x:first===undefined||dir>=0?2150:-2150},duration:D,delay:dl*.6,easing:LZ})},
out(e){glide(e,'in',{x:2150},{duration:620,easing:EZ.out,done(){fade(e,false,0,0)}})},
leave(st,el,dir){const b=band(el);if(!b){glide(el,'sec',{o:0},{duration:300,flat:true,done(){if(el._out)el.remove()}});return}glide(b,'sec',{x:dir<0?2150:-2150},{duration:D,easing:LZ,done(){if(el._out)el.remove()}})},
back(st,old,el){const b=band(el);glide(b||el,'sec',{},{duration:D,easing:LZ})},
still(st,el,i,k){DESIGN.act(el,k,true);el.querySelectorAll('[data-hell]').forEach(e=>e.style.setProperty('--an',!k||+e.dataset.hell===k?1:0));el.querySelectorAll('.wert').forEach(e=>{const b=(DESIGN.stOf(i,k).B||[])[+e.dataset.j];if(b)e.style.transform=`translateX(${b.b}px)`})},
step(st,el,k){DESIGN.act(el,k,reduced);el.querySelectorAll('[data-hell]').forEach(e=>{const v=!k||+e.dataset.hell===k?1:0;if(e._hv===v)return;const neu=e._hv==null;e._hv=v;flow(e,'an',v,reduced||neu?0:520,x=>e.style.setProperty('--an',K.clamp(x[0]).toFixed(4)),{ease:EZ.in})})}})
}})());
