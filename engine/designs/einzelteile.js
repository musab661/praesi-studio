/* ===== Design "einzelteile": ein 3D-Modell, das sich zerlegt =====
   Dieselben Teile sind auf jeder Folie da: zusammengesetzt, auseinandergezogen, ordentlich nebeneinander, oder ein einziges Teil groß und der Rest weg.
   Im Deck: "object": {"obj": "model", "state": {"src": "lib:microscope"}}. Welches Teil gezeigt wird: "part" an Punkt, Karte, Seite (left/right) oder Folie,
   entweder die Nummer (1 = größtes Teil) oder ein Name aus der Bibliothek ("okular"). Ohne "part" kommt einfach das nächste Teil dran.
   Lage je Klick (st): {art, x, y, w, h (Platz auf der Bühne), ry, rx (Blick), p (Teil)}. art: ganz | offen | held | reihe | zellen. Ausgerechnet wird sie erst, wenn das Modell geladen ist (lage). */
DESIGN.add('einzelteile',(()=>{
const {box,list,num,shares,value,stepsIn,bars,zeilen,quoteHTML}=DESIGN,D=Math.PI/180,F=8/* x y k a ry rx zu z */;
let X_={},nr=0;
/* Teil eines Eintrags: ausdrücklich genannt oder das nächste in der Reihe */
const teil=o=>o&&typeof o==='object'&&o.part!=null?o.part:{n:nr++};
const tit=(v,o={})=>box({v,x:110,y:76,w:1700,h:130,max:96,min:42,va:'t',tag:'h2',cls:'h',...o});
const SL={
title(s,n){if(!n)return{h:box({v:s.title,x:110,y:s.tag?150:110,w:1010,h:560,max:140,min:60,va:'m',tag:'h1',cls:'h',dl:520})+box({v:s.sub,x:110,y:s.tag?750:710,w:900,h:180,max:52,min:28,dl:760}),d:[{art:'ganz',x:1440,y:550,w:760,h:920,ry:0,rx:4}]};
  return{h:box({v:s.title,x:110,y:200,w:860,h:440,max:120,min:56,va:'b',tag:'h2',cls:'h'})+box({v:s.sub,x:110,y:680,w:800,h:170,max:48,min:28}),d:[{art:'offen',x:1420,y:540,w:900,h:1000,ry:40+n*30,rx:8}]}},
text(s,n){const P=list(s.points),k=P.length,rev=s.build!=='none'&&k>1,f=n%2===1;
  if(!k){const p=teil(s);return{h:box({v:s.title||s.text,x:f?1000:110,y:170,w:810,h:330,max:88,min:42,va:'b',tag:'h2',cls:'h'})+(s.title?box({v:s.text,x:f?1000:110,y:540,w:790,h:380,max:54,min:28}):''),k:stepsIn(s.title,s.text),d:[{art:'held',p,x:f?490:1430,y:540,w:760,h:860,ry:f?-30:35,rx:10}]}}
  const T=P.map(teil),x=f?1010:110,w=800,H=box({v:s.title,x,y:110,w,h:s.text?170:220,max:72,min:40,va:'t',tag:'h2',cls:'h'})+(s.text?box({v:s.text,x,y:300,w,h:150,max:40,min:26}):'')+zeilen(P.map(p=>p&&p.part!=null?p.text:p),{x,w,y:s.text?480:370,h:s.text?500:590,row:168,max:54,min:30,rev,past:.86,zva:'t'}),cx=f?500:1430;
  /* gerade Folien: das ganze Gerät liegt zerlegt da, das besprochene Teil bleibt kräftig. Ungerade: nur dieses eine Teil, groß */
  return{h:H,k:rev?k-1:0,d:(rev?T:[T[0]]).map((p,i)=>f?{art:'held',p,x:cx,y:540,w:760,h:820,ry:-40+i*35,rx:10}:{art:'offen',p:rev?p:null,x:cx,y:540,w:880,h:960,ry:-10+i*14,rx:8})}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,f=n%2===1,p=teil(s),x=f?800:110,w=1010;
  return{h:box({v,x,y:q?170:200,w,h:380,max:280,min:100,va:'b',tag:'div',cls:'nr'})+box({v:L,x,y:q?690:620,w:900,h:220,max:54,min:30})+(q?`<div class="leiste" data-in="200" style="left:${x}px;top:606px;width:${w}px"></div><div class="balken" data-in="200" data-bx="${q.map(a=>(a/100).toFixed(4)).join(',')}" style="left:${x}px;top:606px;width:${w}px;height:26px"></div>`:''),k:Math.max(q?q.length-1:0,stepsIn(v,L)),
    d:Array.from({length:Math.max(1,q?q.length:1)},(_,i)=>({art:'held',p,x:f?420:1480,y:540,w:720,h:900,ry:(f?-50:30)+i*40,rx:12}))}},
big(s){const t=s.text||s.title;return{h:box({v:t,x:110,y:90,w:1700,h:520,max:132,min:56,va:'m',tag:'h2',cls:'h'}),k:stepsIn(t),d:[{art:'reihe',x:960,y:850,w:1700,h:330,ry:-20,rx:8}]}},
quote(s,n){const q=quoteHTML(s,X_.lang),f=n%2===1;return{h:box({html:`<p class="q"${q.attrs}>${q.html}</p>`,x:f?110:760,y:120,w:1050,h:610,max:84,min:38,va:'b'})+box({v:s.author,x:f?110:760,y:780,w:1050,h:110,max:44,min:26}),k:q.steps,d:[{art:'held',p:teil(s),x:f?1530:370,y:560,w:600,h:900,ry:f?-60:60,rx:14}]}},
question(s){const a=!!s.answer;return{h:box({v:s.question||s.title,x:110,y:a?110:170,w:1000,h:a?420:700,max:a?84:112,min:48,va:a?'b':'m',tag:'h2',cls:'h'})+(a?box({v:s.answer,x:110,y:600,w:930,h:330,max:56,min:32,step:1,cls:'kp'}):''),k:a?1:0,d:[{art:'ganz',x:1470,y:540,w:640,h:860,ry:-30,rx:6},{art:'offen',x:1470,y:540,w:800,h:980,ry:10,rx:10}].slice(0,a?2:1)}},
compare(s){const foc=s.build!=='none',A=[s.left||{},s.right||{}],T=A.map(teil),cell=(c,i)=>{const x=i?1010:110,P=list(c.points);return`<div class="foc" data-foc="${i+1}" data-foc-o=".86">`+box({v:c.head,x,y:640,w:800,h:92,max:56,min:32,va:'m',g:'vk',cls:'kp'})+(c.text?box({v:c.text,x,y:750,w:800,h:P.length?80:200,max:50,min:26,g:'vt'}):'')+P.map((p,j)=>box({v:p,x,y:Math.round((c.text?830:750)+j*Math.min(72,216/P.length)),w:800,h:64,max:44,min:26,g:'vp'})).join('')+'</div>'};
  const d=foc_=>({art:'zellen',Z:T.map((p,i)=>({p,x:i?1410:510,y:s.title?420:350,w:700,h:s.title?370:500,a:foc_&&foc_!==i+1?.22:1})),ry:-25+foc_*18,rx:10});
  return{h:tit(s.title,{max:76,h:100,y:70})+cell(A[0],0)+cell(A[1],1),k:foc?2:0,d:foc?[d(0),d(1),d(2)]:[d(0)]}},
cards(s){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=C.length||1,all=s.build==='all',T=C.map(teil),cols=n<5?n:3,rows=n<5?1:2,W=1700/cols,top=s.title?230:90,H=(1010-top)/rows,bh=rows>1?H*.55:H*.58,X=i=>110+W*(i%cols),Y=i=>top+H*Math.floor(i/cols);
  return{h:(s.title?tit(s.title):'')+C.map((c,i)=>{const o=all?{dl:200+i*80}:{step:i,past:.88,dl:i?120:260};return box({v:c.head,x:Math.round(X(i)),y:Math.round(Y(i)+bh+14),w:Math.round(W-50),h:rows>1?60:84,max:50,min:28,va:'t',g:'kk',cls:'kp',...o})+box({v:c.text,x:Math.round(X(i)),y:Math.round(Y(i)+bh+(rows>1?78:104)),w:Math.round(W-60),h:Math.round(H-bh-(rows>1?84:112)),max:40,min:24,g:'kt',...o,dl:o.dl+60})}).join(''),k:all?0:n-1,
    d:Array.from({length:all?1:n},(_,k)=>({art:'zellen',Z:T.map((p,i)=>({p,x:X(i)+(W-50)/2,y:Y(i)+bh/2,w:W-90,h:bh-30,a:all||i<=k?1:0,wart:!all&&i>k})),ry:-20+k*10,rx:10}))}},
chart(s,n){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n);const Q=bars(s,7),m=Q.n,y0=s.title?250:110,H=(960-y0)/m,b=Math.min(76,H*.52),T=Q.B.map(teil),W=760;
  return{h:tit(s.title)+Q.B.map((q,i)=>{const y=Math.round(y0+H*i+(H-b)/2);return box({v:q.label,x:330,y:Math.round(y0+H*i),w:410,h:Math.round(H),va:'m',max:48,min:24,g:'cl',dl:160+i*60})+`<div class="balken${q.hl?' hl':''}" data-in="0" data-bd="${360+i*70}" data-bx="${Array.from({length:Q.K},(_,k)=>(Math.max(.004,Q.at(i,k)/Q.max)).toFixed(4)).join(',')}" style="left:770px;top:${y}px;width:${W}px;height:${Math.round(b)}px"></div>`+box({v:Q.text(i),x:1560,y:Math.round(y0+H*i),w:300,h:Math.round(H),va:'m',max:56,min:28,g:'cw',tag:'div',cls:'nr',dl:420+i*70})}).join(''),k:Q.K-1,
    d:Array.from({length:Q.K},(_,k)=>({art:'zellen',Z:T.map((p,i)=>({p,x:205,y:y0+H*(i+.5),w:170,h:Math.min(150,H*.86),a:1})),ry:-20+k*40,rx:10}))}},
image(s,n){const im=PJ._.imgSrc(s.img,X_),full=s.fit==='full',f=n%2===1;
  if(full)return{h:`<img class="foto" data-in="0" src="${im}" alt="" style="left:0;top:0;width:1920px;height:1080px">`+(s.title||s.text?`<div data-in="300" style="position:absolute;left:0;top:${s.text?770:850}px;width:1920px;height:${s.text?310:230}px;background:var(--bg)"></div>`+box({v:s.title,x:110,y:s.text?800:870,w:1500,h:120,max:88,min:36,va:'m',tag:'h2',cls:'h',dl:420})+box({v:s.text,x:110,y:930,w:1500,h:80,max:44,min:26,dl:500}):''),k:stepsIn(s.title,s.text),d:[{art:'weg'}]};
  const x=f?110:700;return{h:`<img class="foto" data-in="80" src="${im}" alt="" style="left:${x}px;top:110px;width:1110px;height:${s.credit||s.src?820:860}px">`+box({v:s.title,x:f?1280:110,y:110,w:530,h:220,max:80,min:36,tag:'h2',cls:'h'})+box({v:s.text,x:f?1280:110,y:350,w:530,h:220,max:42,min:26}),k:stepsIn(s.title,s.text),d:[{art:'held',p:teil(s),x:f?1545:375,y:790,w:430,h:400,ry:f?-30:30,rx:10}]}},
custom:s=>({h:s.html||'',k:s.steps||0,d:[{art:'weg'}]})};
/* ---------- Geometrie der Teile ---------- */
const T_=()=>OBJ.model.teile(X_.src),dreh=(p,ry,rx)=>{const c=Math.cos(ry*D),s=Math.sin(ry*D),x=p[0]*c+p[2]*s,z=-p[0]*s+p[2]*c,a=Math.cos(rx*D),b=Math.sin(rx*D);return[x,p[1]*a-z*b,p[1]*b+z*a]};
/* Umriss eines Teils auf der Bühne (Mitte und halbe Größe, in Modell-Einheiten) */
const um=(t,ry,rx)=>{let a=9,b=-9,c=9,d=-9;for(let i=0;i<t.pt.length;i+=3){const q=dreh([t.pt[i],t.pt[i+1],t.pt[i+2]],ry,rx);if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<c)c=q[1];if(q[1]>d)d=q[1]}return{x:(a+b)/2,y:(c+d)/2,w:Math.max(.01,(b-a)/2),h:Math.max(.01,(d-c)/2)}};
const wer=(p,T)=>{if(p==null)return-1;if(typeof p==='object')return X_.folge?wer(X_.folge[p.n%X_.folge.length],T):p.n%T.length;if(typeof p==='number')return K.clamp(Math.round(p)-1,0,T.length-1);const a=String((X_.namen||{})[String(p).toLowerCase()]||p).toLowerCase(),j=T.findIndex(t=>t.n.toLowerCase().includes(a));if(j<0)console.warn(`Teil "${p}" gibt es in diesem Modell nicht. Vorhanden: ${Object.keys(X_.namen||{}).join(', ')||T.map((t,i)=>i+1).join(', ')}`);return j};
/* Auseinanderziehen: Die Teile starten an ihrem echten Ort und schieben sich, bis sich keine zwei mehr überdecken */
const platz1=(T,ry,rx,w,h,br)=>{const U=T.map(t=>um(t,ry,rx)),P=T.map((t,j)=>{const q=dreh(t.c,ry,rx);return[q[0]*1.5+U[j].x+br*(j%2?1:-1)*(1+(j%3)*.35),q[1]*1.25+U[j].y]}),g=.045,as=w/h;
  for(let it=0;it<400;it++){let mv=0;for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){let dx=P[j][0]-P[i][0],dy=P[j][1]-P[i][1];const ox=U[i].w+U[j].w+g-Math.abs(dx),oy=U[i].h+U[j].h+g-Math.abs(dy);if(ox<=0||oy<=0)continue;mv=1;if(ox<oy*Math.max(.6,Math.min(1.7,as))){const s=(dx||(j%2?1:-1))<0?-1:1;P[i][0]-=s*ox*.27;P[j][0]+=s*ox*.27}else{const s=(dy||(j%2?1:-1))<0?-1:1;P[i][1]-=s*oy*.27;P[j][1]+=s*oy*.27}}if(!mv)break}
  const L=Math.min(...P.map((p,j)=>p[0]-U[j].w)),R=Math.max(...P.map((p,j)=>p[0]+U[j].w)),B=Math.min(...P.map((p,j)=>p[1]-U[j].h)),O=Math.max(...P.map((p,j)=>p[1]+U[j].h)),k=Math.min(w/(R-L),h/(O-B));return P.map((p,j)=>({x:(p[0]-(L+R)/2-U[j].x)*k,y:-(p[1]-(B+O)/2-U[j].y)*k,k}))};
/* Lange, schmale Geräte würden als ein Stapel winzig: verschieden weit in die Breite ziehen und die Anordnung nehmen, bei der die Teile am größten werden. Etwas mehr Ordnung (weniger Versatz) zählt mit */
const platz=(T,ry,rx,w,h)=>[0,.18,.32,.5,.75].map(b=>({b,P:platz1(T,ry,rx,w,h,b)})).sort((a,b)=>b.P[0].k*(1-b.b*.12)-a.P[0].k*(1-a.b*.12))[0].P;
/* passt Teil t mittig in einen Kasten: Lage der Teilmitte und Größe */
const rein=(t,ry,rx,x,y,w,h,max)=>{const u=um(t,ry,rx),k=Math.min(w/(2*u.w),h/(2*u.h),max||1e9)/(1+Math.max(...t.h)*.0004*Math.min(w,h)/Math.max(u.w,u.h));/* was nach vorn ragt, wirkt größer */return{x:x-u.x*k,y:y+u.y*k,k}};
const LG=new Map();
/* Lage aller Teile für einen Zustand: O = [x, y, k] des zusammengesetzten Geräts, je Teil {x, y, k, a, ry, rx, zu} (zu 1 = sitzt im Gerät) */
function lage(q){const T=T_();if(!T)return null;if(LG.has(q))return LG.get(q);const v=X_.blick,ry=(q.ry||0)+v[0],rx=(q.rx||0)+v[1],n=T.length,/* wer nicht dran ist, geht auf der Seite hinaus, auf der das Gerät gerade steht: nicht quer über den Text */leer=()=>T.map((t,j)=>{const re=(q.x??1500)>960?1:-1;return{x:960+re*(1420+90*(j%3)),y:540+((j*5)%n/Math.max(1,n-1)-.5)*1300,k:520,a:0,ry,rx,zu:0,weg:1}});let O=null,P;
  if(q.art==='ganz'){let a=9,b=-9,c=9,d=-9;T.forEach(t=>{const u=um(t,ry,rx),m=dreh(t.c,ry,rx);a=Math.min(a,m[0]+u.x-u.w);b=Math.max(b,m[0]+u.x+u.w);c=Math.min(c,m[1]+u.y-u.h);d=Math.max(d,m[1]+u.y+u.h)});const k=Math.min(q.w/(b-a),q.h/(d-c));O=[q.x-(a+b)/2*k,q.y+(c+d)/2*k,k];P=T.map(()=>({x:null,k,a:1,ry,rx,zu:1}))}
  else if(q.art==='offen'){const s=wer(q.p,T);P=platz(T,ry,rx,q.w,q.h).map((p,j)=>({x:q.x+p.x,y:q.y+p.y,k:p.k*(s===j?1.12:1),a:s<0||s===j?1:.22,ry,rx,zu:0}))}
  else if(q.art==='held'){P=leer();const j=Math.max(0,wer(q.p,T));P[j]={...rein(T[j],ry,rx,q.x,q.y,q.w,q.h,3300),a:1,ry,rx,zu:0,held:1}}
  else if(q.art==='zellen'){P=leer();q.Z.forEach(z=>{let j=Math.max(0,wer(z.p,T));/* gibt es weniger Teile als Karten, bleibt die Zelle leer */if(P[j].b)return;P[j]={...rein(T[j],ry,rx,z.x,z.y,z.w,z.h,2200),a:z.a,ry,rx,zu:0,b:1};if(z.wart)P[j].y+=60})}
  else if(q.art==='reihe'){const U=T.map((t,j)=>{const u=um(t,ry,rx),g=Math.pow(Math.max(u.w,u.h),-.45);return{u,g,w:u.w*2*g,h:u.h*2*g}}),W=U.reduce((s,u)=>s+u.w,0),mh=Math.max(...U.map(u=>u.h)),k=Math.min(q.w*.86/W,q.h/mh),ga=(q.w-W*k)/Math.max(1,n-1);let x=q.x-q.w/2;P=T.map((t,j)=>{const u=U[j],r={x:x+u.w*k/2-u.u.x*k*u.g,y:q.y+u.u.y*k*u.g,k:k*u.g,a:1,ry,rx,zu:0};x+=u.w*k+ga;return r})}
  else P=leer();
  const r={O,P,ry,rx};LG.set(q,r);return r}
return{
setup(spec){X_=spec;nr=0;LG.clear();const o=spec.object;if(!o||o.obj!=='model'||!(o.state&&o.state.src))throw new Error('Das Design "einzelteile" braucht ein 3D-Modell: "object": {"obj": "model", "state": {"src": "lib:NAME"}}');
  OBJ.model.split=o.parts||8;X_.src=o.state.src;const V=(spec.views||{})[X_.src]||{};X_.blick=[V.rotY||0,V.rotX||0];X_.namen=Object.assign({},V.teile,o.names);X_.folge=V.folge||null;const b={};for(const k of['look','lc','light','rim','exp','emit'])if(o.state[k]!=null)b[k]=typeof o.state[k]==='string'&&o.state[k][0]==='#'?K.rgb(o.state[k]):o.state[k];
  X_.basis=Object.assign({},OBJ.model.state,{bg:[169,190,243],rim:.8,exp:1.1},b);for(const k of['tint','wirec','bloomc','haloc','bg'])if(typeof X_.basis[k]==='string')X_.basis[k]=K.rgb(X_.basis[k]);Object.assign(X_.basis,{src:X_.src,x:960,y:540,w:1920,h:1080,fade:0,shadow:0,halo:0,spin:0,a:1});return{}},
slide:DESIGN.bau(SL,{src:s=>({x:110,y:1012,w:1500}),tag:{x:110,y:62,w:900}}),
end:()=>({st:[{art:'weg'}]}),
layer:()=>({screen:true,
warm(j,f){return OBJ.model.warm(X_.basis,f)},
init(){return{f:null,mem:{},i:-1}},
show(st,S,id,L,i,k,dir,first){S.i=i;S.k=k;S.q=DESIGN.stOf(i,k);S.neu=first?1:0;S.dir=dir;S.soll=null;return 2},
/* Neue Ziele setzen, sobald das Modell da ist */
ziel(S,now){const G=lage(S.q);if(!G)return false;const T=T_(),n=T.length;if(!S.f||S.f.n!==n*F+3){S.f=DESIGN.feder(n*F+3,5.2);S.frisch=1}const f=S.f,O=G.O||S.O||[960,540,700],oz=n*F;
  if(S.frisch||now){/* Anfang: Teile kommen von allen Seiten und setzen sich zusammen */O.forEach((v,m)=>f.set(oz+m,v));G.P.forEach((p,j)=>{const o=j*F,w=j/n*6.283+.4,s=now?p:{x:960+Math.cos(w)*1500,y:540+Math.sin(w)*1000,k:p.k||O[2],a:0,ry:p.ry+90,rx:p.rx+30,zu:0};[s.x??960,s.y??540,s.k,s.a,s.ry,s.rx,s.zu,0].forEach((v,m)=>f.set(o+m,v))});S.frisch=0}
  if(now){S.O=O;S.soll=S.q;return true}
  if(G.O){const da=G.P.some((p,j)=>f.x[j*F+6]>.02);O.forEach((v,m)=>da?f.to(oz+m,v):f.set(oz+m,v))}S.O=O;const alt=S.A||{ry:G.ry,rx:G.rx};
  G.P.forEach((p,j)=>{const o=j*F,sitz=f.x[o+6]>.999&&p.zu<1,dl=j*.045;if(sitz){const a=this.ort(S,j,T);f.set(o,a[0]);f.set(o+1,a[1]);f.set(o+2,a[2])}
    /* war das Teil unsichtbar, kommt es von dort, wo es verschwunden ist, aber schon in der richtigen Größe */if(f.x[o+3]<.004&&f.z[o+3]<.004&&p.a>0&&p.zu<1)f.set(o+2,p.k*.8);
    if(p.x!=null){f.to(o,p.x,dl);f.to(o+1,p.y,dl)}if(!p.weg)f.to(o+2,p.k,dl);f.to(o+3,p.a,p.a?dl:0);if(!p.weg){f.to(o+4,p.ry,dl);f.to(o+5,p.rx,dl)}f.to(o+6,p.zu,dl);f.to(o+7,p.held?1:0)});
  S.A={ry:G.ry,rx:G.rx};S.soll=S.q;return true},
/* Ort eines Teils im zusammengesetzten Gerät */
ort(S,j,T){const f=S.f,oz=T.length*F,o=j*F,k=f.x[oz+2],q=dreh(T[j].c,f.x[o+4],f.x[o+5]);return[f.x[oz]+q[0]*k,f.x[oz+1]-q[1]*k,k]},
update(st,S,id,L,s,t,T,dt){if(S.i<0)return;if(S.soll!==S.q&&!this.ziel(S,reduced||!dt))return;S.f.step(dt);S.dt=dt},
stat(S,id,L,i,k){if(!S.mem)Object.assign(S,this.init());S.i=i;S.k=k;S.q=DESIGN.stOf(i,k);S.soll=null;S.frisch=1},
paint(g,S,L,t,T,stat){if(!S.q)return;if(stat&&S.soll!==S.q&&!this.ziel(S,true)){OBJ.model.draw(g,{...X_.basis,a:.001},0,{t:60,dt:0,k:0,i:S.i,stat,mem:S.mem,L,to:X_.basis,spin:0});return}if(!S.f){OBJ.model.draw(g,{...X_.basis,a:.001},T,{t:.2,dt:0,k:0,i:S.i,stat,mem:S.mem,L,to:X_.basis,spin:0});return}
  const A=T_();if(!A)return;const f=S.f,ruhig=stat||reduced?0:1,parts=A.map((q,j)=>{const o=j*F,z=K.clamp(f.x[o+6]),a=z>0?this.ort(S,j,A):null,x=z>0?f.x[o]+(a[0]-f.x[o])*z:f.x[o],y=z>0?f.x[o+1]+(a[1]-f.x[o+1])*z:f.x[o+1],k=z>0?f.x[o+2]+(a[2]-f.x[o+2])*z:f.x[o+2];
    /* Tiefe: im Gerät die echte, sonst flach */const c=z>0?dreh(q.c,f.x[o+4],f.x[o+5])[2]*k*z:0,w=ruhig*Math.sin(T*.5)*(2+6*K.clamp(f.x[o+7]));return{x:(x-960)/1080,y:(540-y)/1080,z:c/1080,k:k/1080,a:K.clamp(f.x[o+3]),ry:f.x[o+4]+(z>0?w*(1-z):w),rx:f.x[o+5]}});
  const s={...X_.basis,parts,sil:{x:20,y:30,a:.26,c:'#0E1530'}};OBJ.model.draw(g,s,stat?0:T,{t:stat?60:Math.max(.2,t),dt:stat?0:S.dt||0,k:0,i:S.i,stat,mem:S.mem,L,to:s,spin:0})}}),
way(){const W=DESIGN.weg({in:{x:44,y:0,d:640},out:{d:300},leave:{x:-40,d:320},base:520});return{...W,still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
