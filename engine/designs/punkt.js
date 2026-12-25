/* ===== Design "punkt": ein Punkt trägt alles =====
   Weiß, alles auf der Mittelachse, und genau ein roter Punkt. Er ist der Schlusspunkt des Titels, springt als Aufzählungszeichen vor den aktuellen Satz, wächst zur Zahl,
   füllt sich als Anteil, wird zum runden Fenster für ein Foto und hält die Antwort. Braucht eine Folie mehrere Punkte (Vergleich in Kreisen, Stationen), teilt er sich, danach laufen sie wieder zusammen.
   Bei Aufzählungen steht immer nur ein Satz da. Ist er gesagt, bleibt von ihm ein kleiner grauer Punkt in der Reihe darunter.
   Kein Folienwechsel im üblichen Sinn: Der Text macht Platz, der Punkt wandert weiter. */
DESIGN.add('punkt',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,KID=8,N=11+KID*4,PI2=Math.PI*2;let X_={};
/* Lage des Punktes, die erst nach dem Setzen der Schrift feststeht: Folie → [Lage je Klick] */
const MEAS=new Map();
const c=o=>box({al:'c',x:260,w:1400,...o});
/* Text, dessen Schlusspunkt der rote Punkt ist (das echte Zeichen steht unsichtbar an seiner Stelle) */
const dot=(tag,v)=>{const h=el(tag,v,'t'),p=plain(v)||'';return/data-fx/.test(h)||/[!?…:]["“”»]?\s*$/.test(p)?h:h.replace(/\.?\s*<\/(\w+)>$/,'<i class="pt">.</i></$1>')};
/* Immer nur ein Satz: Der nächste löst ihn ab, der gesagte bleibt als kleiner Punkt in der Reihe */
const REIHE=870,eins=(P,y,h)=>P.map((p,i)=>c({html:dot('p',p),y,h,va:'m',max:116,min:40,g:'satz',k:'tx',step:i||null,until:i<P.length-1?i+1:null,dl:i?160:260,attrs:` data-dot="${i}"`})).join(''),reihe=(n,i)=>({at:'pt',i,kids:Array.from({length:i},(_,j)=>({x:Math.round(960+(j-(n-2)/2)*52),y:REIHE,r:11}))});
const rows=(P,rev,y0,h,o)=>{const n=P.length,H=Math.min(o.row||168,h/n),y=y0+(h-H*n)/2;return P.map((p,i)=>c({v:p,y:Math.round(y+i*H),h:Math.round(H-18),va:'m',max:o.max||80,min:28,g:'zeile',k:'zl',step:rev?i:null,past:rev&&i<n-1?.66:null,dl:rev?i?0:240:160+i*80,attrs:` data-dot="${i}"`})).join('')};
const SL={
title:(s,n)=>({h:c({html:dot(n?'h2':'h1',s.title),y:250,h:s.sub?370:520,va:s.sub?'b':'m',max:n?150:176,min:60,k:'gr'})+c({v:s.sub,y:676,h:170,x:360,w:1200,max:50,min:28,k:'nb',dl:260}),k:stepsIn(s.title,s.sub),d:[{at:'pt'}]}),
text(s){const P=list(s.points),rev=s.build!=='none',has=!!s.text;if(!P.length)return{h:(s.title?c({v:s.title,y:210,h:150,va:'b',max:60,min:30,k:'hd'}):'')+c({html:dot('p',s.text),y:s.title?400:250,h:s.title?430:560,va:s.title?'t':'m',max:s.title?72:92,min:34,k:'tx',dl:120}),k:stepsIn(s.title,s.text),d:[{at:'pt'}]};
  return{h:c({v:s.title,y:120,h:150,va:'m',max:54,min:30,k:'hd'})+(has?c({v:s.text,y:280,h:200,max:46,min:26,k:'nb',dl:100}):'')+(rev?eins(P,has?470:290,has?340:500):rows(P,rev,has?490:300,has?460:620,{})),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P)),d:rev?P.map((_,i)=>reihe(P.length,i)):[{at:'row',i:0,all:1}]}},
number(s){const q=shares(s),v=value(s),L=s.label||(s.kind?s.title:null)||s.title,T=s.title&&s.title!==L?c({v:s.title,y:96,h:96,va:'m',max:46,min:26,k:'nb'}):'';
  if(q)return{h:T+c({v,y:660,h:160,va:'m',max:130,min:60,k:'zahl',dl:260})+c({v:L,y:832,h:130,x:360,w:1200,max:46,min:26,k:'nb',dl:340}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({x:960,y:430,r:186,sw:p/100,tr:1}))};
  return{h:T+box({v,al:'c',x:778,y:340,w:364,h:220,va:'m',max:140,min:48,k:'weiss',dl:300})+c({v:L,y:726,h:190,x:360,w:1200,max:50,min:28,k:'nb',dl:360}),k:stepsIn(v,L),d:[{x:960,y:450,r:214}]}},
big:s=>({h:c({html:dot('p',s.text||s.title),y:200,h:680,va:'m',max:150,min:54,k:'gr'}),k:stepsIn(s.text||s.title),d:[{at:'pt'}]}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:c({html:`<p class="t"${t.attrs}>${t.html}</p>`,y:170,h:510,va:'b',max:96,min:36,k:'tx'})+c({v:s.author,y:800,h:110,max:44,min:26,k:'nb',dl:240}),k:t.steps,d:[{x:960,y:744,r:14}]}},
question(s){return{h:c({v:s.question||s.title,y:s.answer?90:240,h:s.answer?250:460,va:s.answer?'m':'b',max:s.answer?88:130,min:38,k:'gr',tag:'h2'})+(s.answer?box({v:s.answer,al:'c',x:724,y:500,w:472,h:340,va:'m',max:66,min:30,step:1,k:'weiss',dl:260}):''),k:s.answer?1:0,d:s.answer?[{x:960,y:670,r:22},{x:960,y:670,r:290}]:[{x:960,y:790,r:22}]}},
compare(s){const foc=s.build!=='none',side=(o,x,i)=>{o=o||{};const P=list(o.points),h=P.length?Math.min(96,330/P.length):0;return`<div class="foc" data-foc="${i}">`+box({v:o.head,al:'c',x,y:220,w:700,h:130,va:'b',max:76,min:32,g:'vk',k:'vk'})+(o.text?box({v:o.text,al:'c',x,y:470,w:700,h:P.length?130:380,max:P.length?46:72,min:24,g:'vt',k:'nb'}):'')+P.map((p,j)=>box({v:p,al:'c',x,y:Math.round((o.text?610:480)+j*h),w:700,h:Math.round(h-10),va:'m',max:52,min:24,g:'vp',k:'vp'})).join('')+'</div>'};
  const m=[{x:480,y:410,r:8},{x:1440,y:410,r:8}],q={ln:[480,1440,410],kids:m,y:410,r:22};return{h:c({v:s.title,y:70,h:110,va:'m',max:54,min:28,k:'nb'})+side(s.left,130,1)+side(s.right,1090,2),k:foc?2:0,d:foc?[{...q,x:960},{...q,x:480},{...q,x:1440}]:[{...q,x:960}]}},
cards(s){const C=list(s.cards).slice(0,KID).map(o=>typeof o==='string'?{head:o}:o),n=C.length,all=s.build==='all',W=1600/n,x=i=>Math.round(160+W*(i+.5)),Y=all?430:730,kids=C.map((_,i)=>({x:x(i),y:Y,r:10})),q={ln:[x(0),x(n-1),Y],kids,y:Y,r:22},pic=C.some(o=>o.text);
  return{h:c({v:s.title,y:90,h:130,va:'m',max:60,min:30,k:'hd'})+C.map((o,i)=>box({v:o.head,al:'c',x:Math.round(x(i)-W/2+14),y:Y+46,w:Math.round(W-28),h:all?120:170,max:all?52:44,min:24,g:'kk',k:'kk'+(all?'':' kn'),dl:140+i*60,attrs:all?'':` data-kn="${i}"`})
    +(all?box({v:o.text,al:'c',x:Math.round(x(i)-W/2+20),y:Y+180,w:Math.round(W-40),h:330,max:36,min:22,g:'kt',k:'nb',dl:220+i*60}):c({v:pic?o.text||o.head:o.head,y:280,h:330,va:'m',max:pic?72:110,min:32,g:'kt',k:'tx',step:i||null,until:i<n-1?i+1:null,dl:i?160:260}))).join(''),k:all?0:n-1,d:all?[{...q,x:x(0)}]:C.map((_,i)=>({...q,x:x(i)}))}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,KID),n=Q.n,W=Math.min(460,1640/n),x0=960-W*n/2,R=Math.min(190,W/2-12),x=i=>Math.round(x0+W*(i+.5)),Y=500;let h=Q.B.findIndex(b=>b.hl);if(h<0)h=Q.V.reduce((a,v,i)=>v[v.length-1]>Q.V[a][Q.V[a].length-1]?i:a,0);
  return{h:c({v:s.title,y:90,h:130,va:'m',max:60,min:30,k:'hd'})+Q.B.map((b,i)=>box({v:Q.text(i),al:'c',x:Math.round(x(i)-W/2+8),y:Y+R+36,w:Math.round(W-16),h:92,va:'m',max:68,min:28,g:'cw',k:'zahl'+(i===h?' an':''),dl:240+i*60})+box({v:b.label,al:'c',x:Math.round(x(i)-W/2+8),y:Y+R+132,w:Math.round(W-16),h:96,max:42,min:22,g:'cl',k:'nb',dl:280+i*60})).join(''),k:Q.K-1,
    /* Fläche der Kreise = Wert, nicht der Durchmesser */d:Array.from({length:Q.K},(_,k)=>{const r=i=>R*Math.sqrt(Math.max(0,Q.at(i,k))/Q.max);return{x:x(h),y:Y,r:Math.max(4,r(h)),kids:Q.B.map((b,i)=>i===h?null:{x:x(i),y:Y,r:Math.max(4,r(i))})}})}},
image(s){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full';const p=X_._ph=(X_._ph||0)+1;DESIGN.photo(src);
  if(full&&t)return{h:box({v:s.title,x:130,y:300,w:640,h:240,va:'b',max:84,min:36,k:'gr'})+box({v:s.text,x:130,y:570,w:600,h:300,max:46,min:26,k:'nb',dl:120}),k:stepsIn(s.title,s.text),d:[{x:1370,y:540,r:560,ph:src,sl:p%2}]};
  return{h:c({v:s.title,y:800,h:s.text?90:150,va:s.text?'b':'m',max:62,min:30,k:'hd',dl:200})+c({v:s.text,y:900,h:90,max:42,min:24,k:'nb',dl:260}),k:stepsIn(s.title,s.text),d:[{x:960,y:t?420:540,r:t?350:470,ph:src,sl:p%2}]}},
custom:s=>({h:s.html||'',k:s.steps||0,d:[{x:960,y:1010,r:12}]})};
SL.figure=SL.stage=s=>s.text&&!s.title?SL.big(s):SL.text(s);
/* ---------- Der Punkt ---------- */
const posOf=(i,k)=>{const q=DESIGN.stOf(i,k),m=MEAS.get(i);return m?{...q,...m[Math.min(k,m.length-1)]}:q};
function aim(S,i,k,now){const q=posOf(i,k),f=S.f,put=now?(j,v)=>f.set(j,v):(j,v,d)=>f.to(j,v,d);S.i=i;S.k=k;
  const x=q.x??S.lx??960,y=q.y??S.ly??540,r=q.r??16;S.lx=x;S.ly=y;put(0,x);put(1,y);put(2,r);put(3,q.sw??1);put(4,q.tr||0);
  if(q.ph){S.ph[q.sl]=q.ph;S.top=q.sl}put(5,q.ph&&q.sl===0?1:0);put(6,q.ph&&q.sl===1?1:0);
  const L=q.ln;if(L){if(f.x[7]<.02&&!now){f.set(8,L[0]);f.set(9,L[1]);f.set(10,L[2])}else{put(8,L[0]);put(9,L[1]);put(10,L[2])}}put(7,L?1:0);
  /* Wer gerade nicht gebraucht wird, liegt unter dem Punkt */for(let j=0;j<KID;j++){const c=q.kids&&q.kids[j],o=11+j*4;put(o,c?c.x:x);put(o+1,c?c.y:y);put(o+2,c?c.r:r*.86);put(o+3,c?1:0)}}
function measure(sec){const i=sec._n,D=X_.D[i];if(!D)return;const M=D.map(d=>{if(!d.at)return{};
    if(d.at==='pt'){const W=d.i==null?sec:sec.querySelector(`[data-dot="${d.i}"]`),e=W&&W.querySelector('.pt');if(!e){const b=(d.i==null?[...sec.querySelectorAll('.d-b')]:[W]).map(b=>b._r).filter(Boolean),q=b[b.length-1];return{x:960,y:q?Math.min(1000,Math.max(...b.map(r=>r.y+r.h))+74):900,r:16}}
      const cs=getComputedStyle(e),fs=parseFloat(cs.fontSize),g=measure.g||(measure.g=document.createElement('canvas').getContext('2d')),R=DESIGN.rect(sec,e);g.font=`${cs.fontWeight} ${fs}px ${cs.fontFamily}`;const m=g.measureText('.'),r=fs*.092,base=R.y+(R.h-(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent))/2+m.fontBoundingBoxAscent;return{x:R.x+Math.max(0,-m.actualBoundingBoxLeft)+r+fs*.02,y:base-r+fs*.004,r}}
    const b=sec.querySelector(`[data-dot="${d.i}"]`);if(!b)return{};const p=b.querySelector('.t'),r=document.createRange();r.selectNodeContents(p);const q=[...r.getClientRects()].filter(a=>a.width>1),s=(sec.closest('.stage')||sec).getBoundingClientRect(),z=s.width/1920||1;if(!q.length)return{};const top=Math.min(...q.map(a=>a.top)),fl=q.filter(a=>a.top<top+a.height*.5),lx=Math.min(...q.map(a=>a.left));
    return{x:(lx-s.left)/z-52,y:((fl[0].top+fl[0].bottom)/2-s.top)/z+2,r:15}});
  MEAS.set(i,M)}
/* Vergleich: die Seite, um die es nicht geht, tritt zurück. Stationen: ihr Name wird dunkel */
function act(sec,k,now){for(const e of sec.querySelectorAll('[data-foc]')){const o=k&&k!==+e.dataset.foc?.72:1;if(e._fo===o&&!now)continue;e._fo=o;glide(e,'fokus',{o},{duration:now?0:640,easing:EZ.in,flat:true})}
  for(const e of sec.querySelectorAll('[data-kn]')){const o=+e.dataset.kn===k?1:.72,n=e.firstElementChild;if(e._fo===o&&!now)continue;e._fo=o;glide(n,'fokus',{o},{duration:now?0:560,easing:EZ.in,flat:true})}}
return{zahl:'blend',
setup(spec){X_=spec;X_.D=[];X_._ph=0;MEAS.clear();return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n);X_.D[i]=r.d||[{x:960,y:1010,r:12}];
  const src=s.src||s.credit;return{html:r.h+(src?c({k:'d-src',y:1000,h:38,va:'m',max:25,min:18,v:src,dl:320}):'')+(s.tag?c({k:'d-tag',y:44,h:36,max:25,min:18,v:s.tag,dl:0}):''),steps:r.k,st:X_.D[i]}},
end:()=>({st:[{x:146,y:178,r:17}]}),
mount(sec){if(sec.classList.contains('quellen'))return;measure(sec);const S=DESIGN.lay(sec);if(S&&S.i===sec._n)aim(S,S.i,S.k)},
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(N,7.2),ph:[null,null],top:0}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;aim(S,i,k);if(first){S.f.step(0);S.f.set(2,0)}return 1.5},
update(st,S,id,L,s,t,T,dt){S.f.step(dt)},
paint(g,S){const f=S.f,x=f.x,v=f.v,C=S.C||(S.C={a:DESIGN.col('--accent'),i:DESIGN.col('--ink'),l:DESIGN.col('--leise')}),r=Math.max(0,x[2]);
  if(x[7]>.01){g.strokeStyle=K.css(C.l,K.clamp(x[7]));g.lineWidth=3;g.beginPath();g.moveTo(x[8],x[10]);g.lineTo(x[8]+(x[9]-x[8])*K.clamp(x[7]),x[10]);g.stroke()}
  /* Beim Springen von Zeile zu Zeile macht er einen kleinen Bogen um den Text */const bow=r<40?Math.min(46,Math.abs(v[1])*.05):0;
  for(let j=0;j<KID;j++){const o=11+j*4,q=K.clamp(x[o+3]);if(q<.004&&Math.hypot(x[o]-x[0],x[o+1]-x[1])<2)continue;g.fillStyle=K.css(C.a.map((a,z)=>a+(C.l[z]-a)*q));g.beginPath();g.arc(x[o]-bow*(1-q),x[o+1],Math.max(0,x[o+2]),0,PI2);g.fill()}
  const tr=K.clamp(x[4]);if(tr>.004){g.fillStyle=K.css(C.l,tr*.55);g.beginPath();g.arc(x[0],x[1],r,0,PI2);g.fill()}
  /* In Bewegung streckt sich der Punkt ein wenig in Laufrichtung */const sp=Math.hypot(v[0],v[1]),e=r<90?Math.min(.42,sp/5200):0,w=K.clamp(x[3]);
  g.save();g.translate(x[0]-bow,x[1]);g.fillStyle=K.css(C.a);if(e>.004){g.rotate(Math.atan2(v[1],v[0]));g.scale(1+e,1-e*.42)}g.beginPath();if(w<.9995){g.moveTo(0,0);g.arc(0,0,r,-Math.PI/2,-Math.PI/2+PI2*w);g.closePath()}else g.arc(0,0,r,0,PI2);g.fill();g.restore();
  for(const j of S.top?[0,1]:[1,0]){const a=K.clamp(x[5+j]),src=S.ph[j];if(a<.004||!src)continue;const q=DESIGN.photo(src);if(!q.ok)continue;g.save();g.globalAlpha=a;g.beginPath();g.arc(x[0],x[1],r,0,PI2);g.clip();const[sx,sy,sw,sh]=DESIGN.crop(q,1,1);/* Das Bild bleibt etwas größer als das Fenster und zieht sich mit ihm auf */const d=r*2*(1.12-.1*a);g.drawImage(q.im,sx,sy,sw,sh,x[0]-d/2,x[1]-d/2,d,d);g.restore()}},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){const w=DESIGN.weg({in:{y:0,d:520},out:{d:240},leave:{d:260},base:460});return{...w,
in(e,dl,dir,first){glide(e,'in',{},{from:{o:0,y:14},duration:first?900:680,delay:dl,easing:EZ.in})},
still(st,el,i,k){act(el,k,true)},step(st,el,k){act(el,k,reduced||!el._act);el._act=true}}}
}})());
