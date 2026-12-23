/* ===== Design "buch": ein aufgeschlagenes Buch =====
   Jede Folie ist eine Doppelseite, der Text ist darauf gedruckt. Weiterblättern heißt hier wirklich umblättern: Die rechte Seite dreht sich um den Buchrücken und ist hinten schon die nächste linke.
   Titel = Buchdeckel, der sich öffnet. Durchgehendes Element: das Lesebändchen, es legt sich an die Zeile, um die es gerade geht. Die Blattstapel links und rechts zeigen, wie weit der Vortrag ist. */
DESIGN.add('buch',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,SW=850,SH_=980,SX=110,SY=50,M=82,B=690,OX=-425;let X_={};
/* Kasten auf einer Seite, x und y ab Seitenrand */
const b=(o)=>box({x:M,w:B,...o,dl:0});
const seite=(lr,i,html,o)=>{o=o||{};return`<div class="pg ${lr}${o.k?' '+o.k:''}" style="z-index:${lr==='r'?4000-i:1000+i}">${html}${o.leer?'':`<span class="nr">${i*2+(lr==='r'?1:0)+(X_.zu?0:2)}</span>`}<i class="falz"></i><i class="sch"></i></div>`};
const kopf=s=>b({v:s.title,y:112,h:300,max:92,min:40,tag:'h2',k:'gr'});
const src=s=>s.src||s.credit?b({v:s.src||s.credit,y:872,h:36,max:23,min:17,k:'d-src'}):'';
const zeilen=(P,y0,h,rev)=>{const n=P.length,H=Math.min(230,h/n);return P.map((p,i)=>b({v:p,y:Math.round(y0+i*H),h:Math.round(H-20),max:72,min:27,g:'zeile',k:'zl',step:rev?i:null,attrs:` data-z="${rev?i:0}"`})).join('')};
const SL={
title(s,n,i){if(!i)return{l:'',r:b({v:s.title,al:'c',x:90,w:670,y:150,h:480,va:'m',max:150,min:50,tag:'h1',k:'gr'})+b({v:s.sub,al:'c',x:110,w:630,y:680,h:190,max:48,min:26}),k:stepsIn(s.title,s.sub),kr:'deckel'};
  return{l:'<i class="zier"></i>',r:b({v:s.title,al:'c',y:230,h:360,va:'b',max:120,min:46,tag:'h2',k:'gr'})+b({v:s.sub,al:'c',y:640,h:200,max:50,min:28,k:'nb'}),k:stepsIn(s.title,s.sub)}},
text(s){const P=list(s.points),rev=s.build!=='none';if(!P.length)return{l:kopf(s),r:b({v:s.text,y:120,h:740,va:'t',max:72,min:28,k:'ab'+((plain(s.text)||'').length>90?' ini':'')}),k:stepsIn(s.title,s.text)};
  return{l:kopf(s)+b({v:s.text,y:470,h:380,max:54,min:26,k:'nb'}),r:zeilen(P,120,750,rev),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P)),z:1}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L?b({v:s.title,y:112,h:90,max:50,min:28,tag:'h2',k:'kol'}):'';
  if(q)return{l:torte(q),r:T+b({v,y:270,h:250,va:'b',max:230,min:80,k:'zahl'})+b({v:L,y:560,h:280,max:56,min:28}),k:Math.max(q.length-1,stepsIn(v,L))};
  return{l:T+b({v,x:50,w:750,y:250,h:460,va:'m',max:280,min:70,al:'c',k:'zahl'}),r:b({v:L,y:250,h:460,va:'m',max:78,min:32}),k:stepsIn(v,L)}},
big:s=>({l:'<i class="zier"></i>',r:b({v:s.text||s.title,y:110,h:760,va:'m',max:124,min:44,k:'gr'}),kr:'farbe',k:stepsIn(s.text||s.title)}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{l:b({html:`<p class="t"${t.attrs}>${t.html}</p>`,y:120,h:740,va:'m',max:92,min:34,k:'kursiv'}),r:'<i class="zier"></i>'+b({v:s.author,al:'c',y:610,h:160,max:52,min:28}),k:t.steps}},
question:s=>({l:b({v:s.question||s.title,y:120,h:740,va:'m',max:116,min:42,tag:'h2',k:'gr kursiv'}),r:s.answer?b({v:s.answer,y:120,h:740,va:'m',max:80,min:32,step:1,attrs:' data-z="1"'}):'<i class="zier"></i>',k:s.answer?1:0,z:s.answer?1:0}),
compare(s){const foc=s.build!=='none',side=(c,i)=>{c=c||{};const P=list(c.points),h=P.length?Math.min(140,560/P.length):0;return`<div class="foc" data-foc="${i}" data-foc-o=".34">`+b({v:c.head,y:170,h:130,va:'b',max:86,min:36,g:'vk',k:'gr rot'})+(c.text?b({v:c.text,y:340,h:P.length?150:520,max:50,min:27,g:'vt'}):'')+P.map((p,j)=>b({v:p,y:Math.round((c.text?500:340)+j*h),h:Math.round(h-16),max:58,min:27,g:'vp'})).join('')+'</div>'};
  return{l:b({v:s.title,y:84,h:60,max:38,min:22,tag:'h2',k:'kol'})+side(s.left,1),r:side(s.right,2),k:foc?2:0}},
cards(s){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',a=n<3?0:Math.floor(n/2),R=n-a,te=(L,ab,y0,h)=>{const H=Math.min(330,h/L.length);return L.map((c,j)=>{const i=ab+j,y=Math.round(y0+j*H);return`<div class="art"${all?'':` data-step="${i}"`} data-in="0"><div${all||i===n-1?'':' data-past=".45"'}>`+b({v:c.head,y,h:c.text?78:Math.round(H-30),max:58,min:28,g:'kk',k:'gr rot zl',attrs:` data-z="${all?0:i}"`})+b({v:c.text,y:y+84,h:Math.round(H-112),max:44,min:25,g:'kt'})+'</div></div>'}).join('')};
  return{l:b({v:s.title,y:112,h:a?170:300,max:a?72:92,min:34,tag:'h2',k:'gr'})+(a?te(C.slice(0,a),0,320,560):''),r:te(C.slice(a),a,120,760),k:all?0:n-1,z:all?0:2}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,8),n=Q.n,H=Math.min(180,760/n);
  return{l:kopf(s),r:Q.B.map((e,i)=>{const y=Math.round(110+i*H+(760-H*n)/2*.3);return b({v:e.label,y,w:430,h:Math.round(H*.5),va:'b',max:46,min:24,g:'cl'})+b({v:Q.text(i),x:M+430,w:B-430,y,h:Math.round(H*.5),va:'b',al:'r',max:52,min:26,g:'cw',k:'zahl'+(e.hl?'':' dunkel')})+`<div class="lauf${e.hl?' hl':''}" style="top:${Math.round(y+H*.5+10)}px;height:${Math.round(Math.min(40,H*.24))}px"><i data-bx="${Q.V[i].map(v=>Math.max(.004,v/Q.max).toFixed(4)).join(',')}" data-bd="${520+i*80}"></i></div>`}).join(''),k:Q.K-1}},
image(s){const im=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full'||!t;
  if(full)return{l:`<img class="dopp" src="${im}" alt="">`,r:`<img class="dopp" style="left:-850px" src="${im}" alt="">`+(t?`<div class="zettel">${box({v:s.title,x:40,y:22,w:620,h:s.text?66:130,va:'m',max:50,min:26,tag:'h2',k:'gr',dl:0})+box({v:s.text,x:40,y:92,w:620,h:s.credit||s.src?62:80,max:36,min:22,k:'nb',dl:0})}</div>`:''),kl:'bild',kr:'bild',k:stepsIn(s.title,s.text)};
  return{l:`<img class="voll" src="${im}" alt="">`,r:b({v:s.title,y:112,h:330,max:92,min:38,tag:'h2',k:'gr'})+b({v:s.text,y:480,h:360,max:52,min:27}),kl:'bild',k:stepsIn(s.title,s.text)}},
custom:s=>({frei:s.html||'',l:'',r:'',k:s.steps||0})};
SL.figure=SL.stage=s=>s.text&&!s.title?SL.big(s):SL.text(s);
/* Anteil als Kreis, Fläche wie im Kupferstich schraffiert. Der Bogen wächst über --p (0 bis 1) */
const torte=q=>`<div class="torte"><canvas width="1160" height="1160" data-p="${q.map(p=>(p/100).toFixed(4)).join(',')}"></canvas></div>`;
const TC={};const maleTorte=(c,p)=>{const g=c.getContext('2d'),R=520,m=580;TC.r=TC.r||DESIGN.col('--accent');TC.i=TC.i||DESIGN.col('--ink');g.clearRect(0,0,1160,1160);g.strokeStyle=K.css(TC.i);g.lineWidth=5;g.beginPath();g.arc(m,m,R,0,7);g.stroke();const a=-Math.PI/2,e=a+Math.PI*2*K.clamp(p);if(p<.0005)return;
  g.save();g.beginPath();g.moveTo(m,m);g.arc(m,m,R,a,e);g.closePath();g.clip();g.strokeStyle=K.css(TC.r);g.lineWidth=7;g.beginPath();for(let d=-1160;d<1160;d+=17){g.moveTo(d,1160);g.lineTo(d+1160,0)}g.stroke();g.restore();g.lineWidth=8;g.strokeStyle=K.css(TC.r);g.beginPath();g.moveTo(m,m);g.arc(m,m,R,a,e);g.closePath();g.stroke()};
/* ---------- Blätter ----------
   Blatt j liegt zwischen Folie j und j+1 (0° = noch rechts, 180° = umgeblättert). Seine Vorderseite ist die rechte Seite von Folie j, die Rückseite die linke von Folie j+1.
   Alle Winkel laufen auf Federn, deshalb darf man mitten im Umblättern weiterklicken */
const NB=5;/* Federn vor den Blättern: 0 Versatz des Buchs, 1 und 2 Ende des Bändchens, 3 Fortschritt, 4 Bändchen da */
const Z=new Map(),pose=(sec,F,ox)=>{if(!sec.querySelector('.pg')&&sec.querySelector('.quellen'))sec.insertAdjacentHTML('afterbegin',seite('l',sec._n,'',{leer:1})+seite('r',sec._n,'',{leer:1}));const i=sec._n,L=sec.querySelector('.pg.l'),R=sec.querySelector('.pg.r');if(!R)return;const aL=i>0&&F?F[NB+i-1]:180,aR=F?F[NB+i]??0:0,sin=a=>Math.sin(K.clamp(a/180)*Math.PI);
  const set=(e,w,sh)=>{const vis=Math.abs(w)<89.6;e.style.visibility=vis?'':'hidden';if(!vis)return;const t=`translateX(${ox.toFixed(2)}px)`+(Math.abs(w)>.03?` perspective(3200px) rotateY(${w.toFixed(3)}deg)`:'');if(e._t!==t){e._t=t;e.style.transform=t}const o=sh.toFixed(3);if(e._s!==o){e._s=o;e.lastElementChild.style.opacity=o}};
  /* Schatten: das Blatt selbst dunkelt beim Aufrichten ab, die Seite darunter liegt im Schlagschatten */
  const nL=F&&F[NB+i]!=null?K.clamp((F[NB+i]-90)/90):0,nR=i>0&&F?K.clamp((90-F[NB+i-1])/90):0;if(L)set(L,180-aL,Math.max(.34*sin(aL),.3*nL*(1-nL)*4*.6));set(R,-aR,Math.max(.4*sin(aR),.42*(1-Math.abs(nR*2-1))*.7))};
const zielBand=(sec,k)=>{const r=X_.R[sec._n];if(!r||!r.z)return null;const e=[...sec.querySelectorAll('[data-z]')].find(e=>+e.dataset.z===k);if(!e)return null;const p=e.closest('.pg'),li=p.classList.contains('l'),n=e.firstElementChild,t=n.querySelector('.t')||n,lh=parseFloat(getComputedStyle(t).lineHeight)||60;return li?null:[SX+SW+M-22,SY+e.offsetTop+n.offsetTop+lh*.52]};
function band(S){const x=S.f.x,E=S.el;if(!E)return;const a=K.clamp(x[4]);E.style.opacity=a.toFixed(3);if(a<.01)return;const ox=x[0],X0=960+ox,Y0=SY-4,X1=x[1]+ox,Y1=x[2],P=[],n=22,d=Math.min(1,Math.abs(X1-X0)/40);/* vom oberen Buchrand den Falz hinunter, dann in einem Bogen zur Zeile */
  const c1=[X0+4,Y0+(Y1-Y0)*.62],c2=[X0+(X1-X0)*.1,Y1-6*d-(1-d)*200];for(let j=0;j<=n;j++){const u=j/n,v=1-u;P.push([v*v*v*X0+3*v*v*u*c1[0]+3*v*u*u*c2[0]+u*u*u*X1,v*v*v*Y0+3*v*v*u*c1[1]+3*v*u*u*c2[1]+u*u*u*Y1])}
  const W=7.5,A=[],Z=[];let T=[0,1];P.forEach((p,j)=>{const q=P[Math.min(n,j+1)],o=P[Math.max(0,j-1)],l=Math.hypot(q[0]-o[0],q[1]-o[1])||1;T=[(q[0]-o[0])/l,(q[1]-o[1])/l];A.push([p[0]-T[1]*W,p[1]+T[0]*W]);Z.push([p[0]+T[1]*W,p[1]-T[0]*W])});const e=P[n],f=q=>q.map(v=>v.toFixed(1)).join(' ');
  const D='M'+A.map(f).join('L')+'L'+f([e[0]-T[1]*W+T[0]*12,e[1]+T[0]*W+T[1]*12])+'L'+f(e)+'L'+f([e[0]+T[1]*W+T[0]*12,e[1]-T[0]*W+T[1]*12])+'L'+Z.reverse().map(f).join('L')+'Z';E.children[0].setAttribute('d',D);E.children[1].setAttribute('d',D)}
const aim=(S,i,k,now)=>{const N=Core.slides.length,put=(j,v,d)=>now?S.f.set(j,v):S.f.to(j,v,d);S.i=i;S.k=k;put(0,i||!X_.zu?0:OX);for(let j=0;j<N;j++)put(NB+j,j<i?180:0);put(3,i/Math.max(1,N-1));put(4,i||!X_.zu?1:0,i?.7:0);const q=Z.get(i)&&Z.get(i)[k]||[966,1062];put(1,q[0]);put(2,q[1])};
return{zahl:'blend',
setup(spec){X_=spec;X_.R=[];Z.clear();return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n,i);X_.R[i]=r;
  const zu=i===0&&lay==='title';X_.zu=X_.zu||zu;return{html:(r.frei?'':(zu?'':seite('l',i,r.l+(r.kl==='bild'?'':src(s)),{k:r.kl,leer:r.kl==='bild'}))+seite('r',i,r.r+(r.kl==='bild'&&r.kr!=='bild'?src(s):''),{k:r.kr,leer:r.kr}))+(r.frei?seite('l',i,'',{leer:1})+seite('r',i,'',{leer:1})+`<div class="frei">${r.frei}</div>`:''),steps:r.k,st:[{}]}},
end:()=>({st:[{}]}),
mount(sec){sec.querySelectorAll('[data-p]').forEach(c=>maleTorte(c,0));const S=DESIGN.lay(sec),R=X_.R[sec._n];if(R&&R.z)Z.set(sec._n,Array.from({length:(R.k||0)+1},(_,k)=>zielBand(sec,k)));
  if(!S)return;if(S.i===sec._n){const q=Z.get(sec._n)&&Z.get(sec._n)[S.k];if(q){S.f.to(1,q[0],.55);S.f.to(2,q[1],.55)}}pose(sec,S.f.x,S.f.x[0])},
layer:()=>({screen:true,
init(st){const N=Core.slides.length,s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 1920 1080');s.setAttribute('class','baendchen');s.innerHTML='<path class="bs"/><path class="bb"/>';st.appendChild(s);return{f:DESIGN.feder(NB+N,5.6),el:s,st}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;if(first)aim(S,i,k,true);aim(S,i,k);return 2.4},
update(st,S,id,L,s,t,T,dt){S.f.step(dt);if(!dt)return;for(const e of st.querySelectorAll(':scope>.slide'))pose(e,S.f.x,S.f.x[0]);band(S)},
paint(g,S){const x=S.f.x,C=S.C||(S.C={t:DESIGN.col('--tisch'),d:DESIGN.col('--deckel'),p:DESIGN.col('--papier'),i:DESIGN.col('--ink')}),N=NB;g.fillStyle=K.css(C.t);g.fillRect(0,0,1920,1080);const ox=x[0],auf=X_.zu?K.clamp(x[N]/180):1,h=SH_;
  /* Schlagschatten, Einband, Blattstapel */const L0=SX-16,sch=(X0,w)=>{for(let j=0;j<9;j++){g.fillStyle=`rgba(0,0,0,${(.055).toFixed(3)})`;g.beginPath();g.roundRect(X0-6-j*2.2,SY+2+j*1.2,w+12+j*4.4,h+12+j*2.4,16+j*2);g.fill()}};
  const lx=960+ox-(SW+16)*Math.abs(Math.cos(Math.PI*(1-auf)))*(auf>.5?1:0),rx=960+ox+SW+16;sch(auf>.5?lx:960+ox-10,rx-(auf>.5?lx:960+ox-10));
  g.fillStyle=K.css(C.d);g.beginPath();g.roundRect(auf>.5?lx:960+ox-10,SY-12,rx-(auf>.5?lx:960+ox-10),h+24,8);g.fill();
  const p=K.clamp(x[3]),stapel=(X0,dirX,n)=>{for(let j=Math.round(n);j>0;j--){g.fillStyle=K.css(C.p.map((v,z)=>v-(j%2?26:10)-j*1.2));dirX>0?g.fillRect(X0,SY,j*1.5,h):g.fillRect(X0-j*1.5,SY,j*1.5,h)}};stapel(960+ox+SW,1,8-6*p);if(auf>.98)stapel(960+ox-SW,-1,2+6*p);
  g.fillStyle=K.css(C.p);g.fillRect(960+ox,SY,SW,h);if(auf>.98)g.fillRect(960+ox-SW,SY,SW,h)},
stat(S,id,L,i,k){aim(S,i,k,true);if(S.st){for(const e of S.st.querySelectorAll(':scope>.slide'))pose(e,S.f.x,S.f.x[0]);band(S)}}}),
way(){return{base:300,
/* Gedrucktes ist schon da, wenn die Seite umgeblättert wird. Nur was mit einem Klick kommt, erscheint wie Tinte, die ins Papier zieht */
in(e,dl,dir,first){const k=+(e.dataset.step||0);if(e.closest('.quellen')){glide(e,'in',{},{from:{o:0},duration:500,delay:dl+650,easing:EZ.in,flat:true});return}if(!k&&!first){glide(e,'in',{},{duration:0,flat:true});return}glide(e,'in',{},{from:{o:0},duration:first?900:820,delay:first?dl:Math.min(dl,260),easing:EZ.in,flat:true})},
out(e){fade(e,false,0,320)},
leave(st,el){/* Quellen sind kein Teil der Seite, die umgeblättert wird: Sie verblassen zuerst */for(const q of el.querySelectorAll('.quellen'))glide(q,'weg',{o:0},{duration:260,easing:EZ.out,flat:true});flow(el,'weg',1,1900,()=>{},{from:0,done(){if(el._out)el.remove()}})},
back(st,old,el){for(const q of el.querySelectorAll('.quellen'))glide(q,'weg',{},{duration:400,easing:EZ.in,flat:true})},
still(st,el,i,k){DESIGN.act(el,k,true);kreise(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced);kreise(el,k,reduced)}}}
};
function kreise(el,k,now){for(const c of el.querySelectorAll('[data-p]')){const w=c.dataset.p.split(',').map(Number),v=w[Math.min(k,w.length-1)];if(c._v===v&&!now)continue;const f=c._v==null;c._v=v;flow(c,'p',v,now?0:1100,x=>maleTorte(c,x[0]),{from:f&&!now?0:undefined,dl:f?620:0,ease:EZ.firm})}}
})());
