/* ===== Design "faltplan": ein großes Blatt, das sich auffaltet =====
   Der Vortrag steht auf einem gefalteten Plan. Jeder Klick klappt ein weiteres Feld auf, an der Kante des Feldes, das schon offen ist. Beim Folienwechsel faltet sich alles zusammen, das Blatt wird umgedreht und die nächste Folie klappt auf.
   Felder sitzen auf einem Raster aus Falzen (3 Spalten, 2 Zeilen), die Knicke bleiben immer zu sehen. Fotos sind über die Knicke gedruckt, Säulen sind gefaltete Streifen.
   Jedes Feld ist eine echte Fläche, die um ihre Kante gedreht wird, der Text ist darauf gedruckt und dreht sich mit. */
DESIGN.add('faltplan',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,X0=90,Y0=66,B=1740,H=948,S1=580,P=2600,G_=(laut,ruhig)=>X_.wild?laut:ruhig;let X_={};
/* Feld: Lage, Farbe (w weiß, g gelb, s schwarz), h = Kante, an der es hängt (l, r, t, b oder u = umdrehen), an = Feld, an dem es hängt, k = Klick */
const feld=(x,y,w,h,f,html,o={})=>({x,y,w,h,f,html,h_:o.h||'u',an:o.an??-1,k:o.k||0,cls:o.cls||''});
const b=(w,o)=>box({x:58,w:w-116,...o,dl:0});
const kopfFeld=(s,ex='')=>feld(X0,Y0,S1,H,'g',b(S1,{v:s.title,y:52,h:s.text&&!s._t?430:560,max:G_(128,68),min:38,tag:'h2',k:'gr'})+(s.text&&!s._t?b(S1,{v:s.text,y:520,h:370,va:'b',max:G_(50,42),min:28,k:'nb'}):'')+ex);
const streifen=(s,h=190)=>feld(X0,Y0,B,h,'g',b(B,{v:s.title,y:20,h:h-40,va:'m',max:G_(104,66),min:38,tag:'h2',k:'gr'}));
const SL={
title(s,n){return{p:[feld(X0,Y0,S1,H,n?'s':'w',b(S1,{v:s.sub,y:500,h:390,va:'b',max:G_(66,48),min:30,k:'nb'})),feld(X0+S1,Y0,B-S1,H,'g',b(B-S1,{v:s.title,y:60,h:828,va:'b',max:G_(290,150),min:60,tag:n?'h2':'h1',k:'gr'}),{h:'l',an:0})],k:stepsIn(s.title,s.sub)}},
text(s){const L=list(s.points).slice(0,8),rev=s.build!=='none',n=L.length;if(!n)return{p:[kopfFeld({...s,_t:1}),feld(X0+S1,Y0,B-S1,H,'w',b(B-S1,{v:s.text,y:70,h:808,va:'m',max:G_(108,60),min:36,k:'tx'}),{h:'l',an:0})],k:stepsIn(s.title,s.text)};
  const h=H/n;return{p:[kopfFeld(s),...L.map((p,j)=>feld(X0+S1,Y0+Math.round(j*h),B-S1,Math.round((j+1)*h)-Math.round(j*h),'w',`<div class="nun" data-now="${rev?j:-1}"></div>`+b(B-S1,{v:p,y:18,h:Math.round(h)-36,va:'m',max:G_(104,60),min:30,g:'zeile',k:'zl'}),{h:j?'t':'l',an:j,k:rev?j:0}))],k:Math.max(rev?n-1:0,stepsIn(s.title,s.text,L))}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L,W=B-S1;return{p:[feld(X0,Y0,S1,H,'g',(T?b(S1,{v:s.title,y:52,h:150,max:G_(60,46),min:28,tag:'h2',k:'gr'}):'')+b(S1,{v:L,y:T?240:200,h:T?640:690,va:'b',max:G_(92,54),min:34,k:'gr'})),
  feld(X0+S1,Y0,W,H,'w',b(W,{v,al:'c',y:q?130:90,h:q?440:768,va:'m',max:G_(560,290),min:100,k:'gr za'})+(q?`<div class="maß" style="left:58px;top:690px;width:${W-116}px;height:130px"><i data-bx="${q.map(p=>(p/100).toFixed(4)).join(',')}" data-bd="900"></i></div>`:''),{h:'l',an:0})],k:Math.max(q?q.length-1:0,stepsIn(v,L))}},
big:(s,n)=>({p:[feld(X0,Y0,B,H,n%2?'w':'g',box({v:s.text||s.title,x:100,w:B-200,y:80,h:H-160,va:'m',max:G_(330,140),min:56,k:'gr',dl:0}))],k:stepsIn(s.text||s.title)}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang),h=H-218;return{p:[feld(X0,Y0,B,s.author?h:H,'w',box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:100,w:B-200,y:50,h:(s.author?h:H)-100,va:'m',max:G_(180,100),min:44,k:'gr',dl:0})),...(s.author?[feld(X0,Y0+h,B,218,'g',box({v:s.author,x:100,w:B-200,y:30,h:158,va:'m',max:G_(76,48),min:30,dl:0}),{h:'t',an:0})]:[])],k:t.steps}},
question:s=>s.answer?{p:[feld(X0,Y0,B,H/2,'g',box({v:s.question||s.title,x:80,w:B-160,y:40,h:H/2-80,va:'m',max:G_(170,92),min:46,tag:'h2',k:'gr',dl:0})),feld(X0,Y0+H/2,B,H/2,'w',box({v:s.answer,x:80,w:B-160,y:40,h:H/2-80,va:'m',max:G_(130,64),min:38,k:'tx',dl:0}),{h:'t',an:0,k:1})],k:1}:{p:[feld(X0,Y0,B,H,'g',box({v:s.question||s.title,x:100,w:B-200,y:80,h:H-160,va:'m',max:G_(280,130),min:54,tag:'h2',k:'gr',dl:0}))],k:0},
compare(s){const foc=s.build!=='none',w=B/2,y=s.title?190:0,side=(c,i)=>`<div class="nun" data-now="${foc?i:-1}"></div>`+DESIGN.spalte(c,i,{x:58,w:w-116,y:210,al:'l',ph:H-y-270,row:130,max:G_(110,60),pmax:G_(66,48),tmax:G_(70,50),foc:.76});
  return{p:[...(s.title?[streifen(s)]:[]),feld(X0,Y0+y,w,H-y,'w',side(s.left,1),s.title?{h:'t',an:0}:{}),feld(X0+w,Y0+y,w,H-y,'w',side(s.right,2),{h:'l',an:s.title?1:0})],k:foc?2:0}},
cards(s){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',R=n>4?2:1,m=Math.ceil(n/R),w=B/m,h=(H-190)/R;
  return{p:[streifen({title:s.title||' '}),...C.map((c,i)=>{const u=i%m,z=Math.floor(i/m);return feld(X0+Math.round(u*w),Y0+190+Math.round(z*h),Math.round(w),Math.round(h),X_.wild&&(u+z)%2?'g':'w',box({v:c.head,x:44,w:w-88,y:R>1?26:60,h:R>1?110:220,va:'b',max:G_(104,56),min:30,g:'kk',k:'gr',dl:0})+box({v:c.text,x:46,w:w-90,y:R>1?150:310,h:h-(R>1?172:350),max:G_(58,42),min:26,g:'kt',k:'nb',dl:0}),{h:i?u?'l':'t':'t',an:u?i:z?i-m+1:0,k:all?0:i})})],k:all?0:n-1}},
chart(s,n){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n);const Q=DESIGN.bars(s,8),m=Q.n,W=B-S1,F=(W-90)/m,bb=Math.min(180,F*.66),G=H-130,top=150,cx=j=>45+F*(j+.5),hl=Q.B.some(q=>q.hl);
  return{p:[kopfFeld(s),feld(X0+S1,Y0,W,H,'w',Q.B.map((q,j)=>{const hh=Q.V[j].map(v=>Math.max(.012,Math.max(0,v)/Q.max));return`<div class="saul${q.hl||!hl&&X_.wild?' hl':''}" style="left:${Math.round(cx(j)-bb/2)}px;top:${top}px;width:${Math.round(bb)}px;height:${G-top}px"><i data-by="${hh.map(v=>v.toFixed(4)).join(',')}" data-bd="${850+j*70}"></i></div>`+box({v:Q.text(j),al:'c',x:Math.round(cx(j)-F/2),w:Math.round(F),y:G-98,h:86,va:'b',max:G_(78,56),min:28,g:'cw',k:'gr za',dl:0,attrs:` data-ty="${hh.map(v=>-Math.round(v*(G-top))).join(',')}" data-ty0="0" data-bd="${850+j*70}"`})+box({v:q.label,al:'c',x:Math.round(cx(j)-F/2+6),w:Math.round(F-12),y:G+16,h:84,max:G_(50,40),min:24,g:'cl',k:'nb',dl:0})}).join('')+`<b class="lin" style="left:45px;width:${W-90}px;top:${G}px"></b>`,{h:'l',an:0})],k:Q.K-1}},
image(s,n){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,im=`<img src="${src}" alt="">`;if(s.fit==='full'||!t){const h=t?H-190:H;return{p:[feld(X0,Y0,B,h,'w',im,{cls:'foto'}),...(t?[feld(X0,Y0+h,B,190,'g',box({v:s.title,x:60,w:s.text?B*.46:B-120,y:20,h:150,va:'m',max:G_(96,62),min:34,k:'gr',dl:0})+(s.text?box({v:s.text,x:s.title?B*.5:60,w:s.title?B*.5-60:B-120,y:20,h:150,va:'m',max:50,min:26,k:'nb',dl:0}):''),{h:'t',an:0})]:[])],k:stepsIn(s.title,s.text)}}
  return{p:[kopfFeld(s),feld(X0+S1,Y0,B-S1,H,'w',im,{h:'l',an:0,cls:'foto'})],k:stepsIn(s.title,s.text)}},
custom:s=>({p:[feld(X0,Y0,B,H,'w','')],frei:s.html||'',k:s.steps||0})};
SL.figure=SL.stage=s=>s.text&&!s.title?SL.big(s,1):SL.text(s);
/* Knicke: Falze des Rasters, die durch ein Feld laufen */
const knicke=p=>{let t='';for(const x of[X0+S1,X0+2*S1])if(x>p.x+40&&x<p.x+p.w-40)t+=`<b class="kn v" style="left:${x-p.x}px"></b>`;const y=Y0+H/2;if(y>p.y+40&&y<p.y+p.h-40)t+=`<b class="kn q" style="top:${y-p.y}px"></b>`;return t};
const html=(p,j)=>`<div class="fp ${p.f}${p.cls?' '+p.cls:''}" data-h="${p.h_}" data-an="${p.an}" data-k="${p.k}" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;z-index:${40-j}">${p.html}${knicke(p)}<i class="sch"></i></div>`;
/* ---------- Falten ----------
   Winkel je Feld auf Federn (0 = liegt offen, 90 = weggeklappt). Ein Feld klappt erst auf, wenn das, an dem es hängt, fast liegt, und hängt dabei immer an dessen Kante */
const lies=sec=>{if(sec._f)return sec._f;if(!sec.querySelector('.fp')&&sec.querySelector('.quellen'))sec.insertAdjacentHTML('afterbegin',html(feld(X0-40,Y0-36,B+80,H+72,'w',''),0));const E=[...sec.querySelectorAll('.fp')].map(e=>({e,sch:e.querySelector('.sch'),h:e.dataset.h,an:+e.dataset.an,k:+e.dataset.k,x:parseFloat(e.style.left),y:parseFloat(e.style.top),w:parseFloat(e.style.width),H:parseFloat(e.style.height)}));
  const f=DESIGN.feder(E.length,8.5);E.forEach((_,j)=>f.set(j,90));return sec._f={E,f}};
const RAD=Math.PI/180;
/* Drehung um eine Kante im Raum der Bühne. Felder hängen aneinander: Die Lage eines Feldes ist die Lage des Feldes davor mal seine eigene Drehung */
/* Weggeklappt heißt: genau von der Kante gesehen. Dieser Winkel hängt davon ab, wo das Feld auf der Bühne liegt und wie das Feld davor gerade steht. Die Feder (0 bis 90) wird darauf umgerechnet, sonst taucht ein Feld mit einem Schlag auf */
const rand=(p,V,um)=>{const e=V?V.inverse().transformPoint(new DOMPoint(960,540,P,1)):{x:960,y:540,z:P},w=p.h==='t'?p.y-e.y:p.h==='l'?p.x-e.x:um*(p.x+p.w/2-e.x);return Math.atan2(Math.max(1,e.z),w)/RAD};
const dreh=(p,a,um)=>{const m=new DOMMatrix();if(!a)return m;const X=p.h==='l'?p.x:p.x+p.w/2;return p.h==='t'?m.translate(0,p.y,0).rotateAxisAngle(1,0,0,-a).translate(0,-p.y,0):m.translate(X,0,0).rotateAxisAngle(0,1,0,p.h==='l'?a:um*a).translate(-X,0,0)};
const SICHT=(()=>{const m=new DOMMatrix();m.m34=-1/P;return new DOMMatrix().translate(960,540,0).multiply(m).translate(-960,-540,0)})();
function falte(sec,k,auf,dt,now){const{E,f}=lies(sec);let zu=true;E.forEach((p,j)=>{const an=p.an<0?null:p.an,offen=auf&&p.k<=k&&(an==null||now||f.x[an]<26&&f.z[an]===0||f.z[j]===0&&f.z[an]===0);
    /* Zusammenfalten: erst die äußeren Felder, dann das, an dem sie hängen, zuletzt dreht sich das Blatt um */const warte=!offen&&!now&&E.some((q,m)=>q.an===j&&f.x[m]<(an==null?80:38));const z=offen||warte?0:90;now?f.set(j,z):f.to(j,z)});f.step(now?0:auf?dt:dt*Math.min(1.7,1+.12*E.length));
  E.forEach((p,j)=>{const a=f.x[j]<.02?0:f.x[j];if(a<88)zu=false;const v=E[p.an];p.a=a;/* Die Richtung wechselt nur, wenn das Blatt flach oder ganz weggeklappt ist, sonst kippt es beim schnellen Klicken auf die andere Seite */if(!p.um||!a||a>=88)p.um=v||sec._out?1:-1;const um=p.um,A=a?a/90*rand(p,v&&!v.fl?v.M:null,um):0;p.M=v?v.fl&&!a?v.M:v.M.multiply(dreh(p,A,um)):dreh(p,A,um);p.fl=!a&&(!v||v.fl);p.vis=a<89.9&&(!v||v.vis);
    const s=p.e.style,vis=p.vis?'visible':'hidden';if(p.vz!==vis)s.visibility=p.vz=vis;if(!p.vis)return;p.W=p.fl?null:SICHT.multiply(p.M);const t=p.fl?'none':new DOMMatrix().translate(-p.x,-p.y).multiply(p.W).translate(p.x,p.y).toString();if(p.t!==t){p.t=t;s.transform=t}
    /* Wer sich wegdreht, wird dunkler: aus der wirklichen Neigung der Fläche */const n=p.fl?1:Math.min(1,Math.abs(p.M.m33)),o=(Math.sqrt(1-n*n)*.46).toFixed(3);if(p.o!==o){p.o=o;p.sch.style.opacity=o}});return zu}
const alle=(S,dt,now)=>{const V=[...S.st.querySelectorAll(':scope>.slide')];let frei=true;for(const e of V)if(e._out||e._n!==S.i)if(!falte(e,e._kk??99,false,dt,now)&&e._f.f.x[0]<84)frei=false;for(const e of V)if(!e._out&&e._n===S.i){e._kk=S.k;const F=lies(e);falte(e,S.k,frei||F.f.z[0]===0,dt,now)}};
return{zahl:'blend',
setup(spec){X_=spec;return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n,i),src=s.src||s.credit;
  return{html:r.p.map(html).join('')+(r.frei?`<div class="frei">${r.frei}</div>`:'')+(src?box({k:'d-src',x:X0,w:B,y:1018,h:28,va:'m',max:22,min:18,v:src,dl:900}):'')+(s.tag?box({k:'d-src',x:X0,w:B,y:34,h:28,va:'m',max:22,min:18,v:s.tag,dl:500}):''),steps:r.k||0,st:[{}]}},
end:()=>({st:[{}]}),
layer:()=>({screen:true,
init(st){return{st}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;S.i=i;S.k=k;return 3},
update(st,S,id,L,s,t,T,dt){alle(S,dt,!dt||reduced)},
paint(g,S){g.fillStyle=K.css(S.C||(S.C=DESIGN.col('--tisch')));g.fillRect(0,0,1920,1080);if(!S.st)return;
  /* weicher Schatten des Blatts auf dem Tisch. Ein Feld, das sich wegklappt, nimmt seinen Schatten vorher mit */for(const e of S.st.querySelectorAll(':scope>.slide'))if(e._f)for(const p of e._f.E){if(!p.vis)continue;const q=[[p.x,p.y],[p.x+p.w,p.y],[p.x+p.w,p.y+p.H],[p.x,p.y+p.H]].map(([x,y])=>{if(!p.W)return[x,y];const v=p.W.transformPoint(new DOMPoint(x,y,0,1));return[v.x/v.w,v.y/v.w]});g.save();g.translate(4,10);g.lineJoin='round';g.beginPath();q.forEach((v,j)=>j?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();for(const[w,a]of[[44,.03],[30,.04],[18,.05],[8,.07]]){g.strokeStyle=`rgba(24,32,44,${a*K.clamp((89.9-p.a)/14)})`;g.lineWidth=w;g.stroke()}g.restore()}},
stat(S,id,L,i,k){S.i=i;S.k=k;if(S.st)alle(S,0,true)}}),
way(){return{base:0,
/* Gedrucktes ist mit dem Feld da. Nur Quellen und Quellenangaben blenden ein */
in(e,dl,dir,first){if(e.closest('.fp')){glide(e,'in',{},{duration:0,flat:true});return}glide(e,'in',{},{from:{o:0},duration:460,delay:e.closest('.quellen')?dl+950:dl,easing:EZ.in,flat:true})},
out(e){fade(e,false,0,260)},
leave(st,el){for(const q of el.querySelectorAll('.quellen,.d-src,.frei'))glide(q,'weg',{o:0},{duration:200,easing:EZ.out,flat:true});flow(el,'weg',1,1300,()=>{},{from:0,done(){if(el._out)el.remove()}})},
back(st,old,el){for(const q of el.querySelectorAll('.quellen,.d-src,.frei'))glide(q,'weg',{},{duration:380,easing:EZ.in,flat:true})},
still(st,el,i,k){DESIGN.act(el,k,true);falte(el,k,true,0,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
