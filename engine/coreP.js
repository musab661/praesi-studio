/* ===== Allgemeiner Kern P: Ebenen, die sich von Folie zu Folie verwandeln =====
   Erwartet DECK aus engine/decks/NAME.js (Aufbau: siehe docs/ENGINE.md, Abschnitt "Neue Präsentation").
   Ebenen-Typen:
   - dots:   Teilchen, die zu Einheiten verschmelzen und sich wieder teilen. Nichts erscheint aus dem Nichts.
             Optional Linien zwischen Einheiten (Netz, Sternbild, Verbindungen), die sich wie mit einem Stift zeichnen.
   - thread: ein Faden aus gleichmäßig verteilten Punkten, der in jede Form gezogen wird.
   - shapes: Flächen und Linien (Kreise, Balken, Tortenstücke, Länder, Blobs), die sich ineinander verwandeln.
   - field:  ruhige Hintergrund-Teilchen (Sterne, Staub), die sich mit der Kamera bewegen (Tiefe).
   - object: ein Leitobjekt zum Thema (Buch, DNA, Globus, Waage, Baum, Sanduhr oder ein eigenes), das sich verwandelt.
   Pro Folie: je Ebene eine Form (Wert oder Funktion des Klicks k). Fehlt sie, parkt die Ebene (layer.park).
   Außerdem optional: camera ({x,y,z} oder k => ...), dyn (Bewegung während der Folie), order (Reihenfolge). */
const Core=(()=>{
const D=DECK,SL=D.slides,LAY=Object.entries(D.layers||{});
const FIRST_DOTS=(LAY.find(([,l])=>l.type==='dots')||[])[0];
const val=(v,k)=>typeof v==='function'?v(k):v;
const shapeOf=(s,id,k)=>{let v=s[id];if(v===undefined&&id===FIRST_DOTS&&s.build)v=s.build;return v===undefined?undefined:val(v,k)};
const dynOf=(s,id)=>!s.dyn?null:typeof s.dyn==='function'?(id===FIRST_DOTS?s.dyn:null):s.dyn[id]||null;
const camOf=(s,k)=>Object.assign({x:960,y:540,z:1},val(s.camera,k)||{});
const lerp=(a,b,t)=>a+(b-a)*t;

/* ---------- dots ---------- */
function alloc(units,N){const W=units.reduce((a,u)=>a+(u.wt||1),0),raw=units.map(u=>(u.wt||1)/W*N),cnt=raw.map(v=>Math.max(1,Math.floor(v)));let s=cnt.reduce((a,b)=>a+b,0);
  const ord=raw.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]);let k=0;while(s<N){cnt[ord[k%ord.length][1]]++;s++;k++}
  const big=raw.map((v,i)=>[cnt[i],i]).sort((a,b)=>b[0]-a[0]);k=0;while(s>N){const i=big[k%big.length][1];if(cnt[i]>1){cnt[i]--;s--}k++}
  units.forEach((u,i)=>{u.n=cnt[i]})}
const prepDots=new Map();
function dotsShape(id,L,i,k){const key=id+':'+i+':'+k;if(prepDots.has(key))return prepDots.get(key);
  let raw=shapeOf(SL[i],id,k),lines=[];if(raw===undefined){const pk=L.park||{};raw=[{x:pk.x??L.origin?.x??960,y:pk.y??L.origin?.y??540,r:pk.r??3,c:pk.c??L.color??L.origin?.c??'#888',a:pk.a??0}]}
  if(!Array.isArray(raw)){lines=raw.lines||[];raw=raw.units}
  const us=raw.map((u,j)=>({...u,j,c:K.rgb(u.c??L.color??'#333'),a:u.a??1}));alloc(us,L.n);
  us.forEach(u=>{u.w=u.r0?2*u.r0*Math.sqrt(u.n):2*(u.r??L.r??4);u.key=u.key??(u.x+u.y*.0001)});
  const out={units:us,lines};prepDots.set(key,out);return out}
function curDots(id,L,u,s,t,T,k){const o={x:u.x,y:u.y,w:u.w,c:u.c,a:u.a};const d=dynOf(s,id);if(d)d(u,o,t,T,k);
  if(T&&!reduced&&L.drift!==0){const[dx,dy]=K.drift(T,u.x,u.y,L.drift??2.4);o.x+=dx;o.y+=dy}return o}
const orderOf=(s,x,y,j,n,dir,jit)=>{const o=s.order||'x';let v=o==='y'?y/1080:o==='index'?j/Math.max(1,n-1):o==='random'?jit:Array.isArray(o)?Math.min(1,Math.hypot(x-o[0],y-o[1])/1400):x/1920;return dir<0?1-v:v};
const Dots={
init(st,id,L){const o=L.origin||{x:960,y:540,r:100,c:L.color||'#333'},r=K.rng(9),ps=[];
  for(let i=0;i<L.n;i++)ps.push({x:o.x,y:o.y,w:2*(o.r??100),c:K.rgb(o.c||L.color||'#333'),a:o.a??1,vx:0,vy:0,u:null,slot:i,sx:0,sy:0,sw:0,sc:null,sa:1,dl:0,du:1.6,cv:(r()-.5)*70,jit:r(),om:9+r()*5});
  return{ps,units:null,lines:[],lt0:0}},
show(st,S,id,L,i,k,dir,first,same,now){const sh=dotsShape(id,L,i,k),T=now/1000,s=SL[i];S.units=sh.units;S.lines=sh.lines;S.k=k;
  sh.units.forEach(u=>u.cur=curDots(id,L,u,s,0,T,k));
  /* Reihenfolge erhalten: Teilchen und Ziele nach Lage sortieren und der Reihe nach zuordnen */
  const ps=S.ps.slice().sort((a,b)=>(a.x+a.y*.0001)-(b.x+b.y*.0001)),us=sh.units.slice().sort((a,b)=>a.key-b.key);let n=0;
  us.forEach(u=>{u.p0=null;for(let q=0;q<u.n;q++){const p=ps[n++];p.u=u;p.slot=q;if(!q)u.p0=p}});
  S.ps.forEach(p=>{p.sx=p.x;p.sy=p.y;p.sw=p.w;p.sc=p.c.slice();p.sa=p.a;const t=p.u.cur,ord=orderOf(s,t.x,t.y,p.u.j,sh.units.length,dir,p.jit);
    p.dl=(first?.4:same?.02:.05)+ord*(same?.3:.5)+p.jit*.2;p.du=(same?1.2:1.5)+p.jit*.4});
  S.lt0=same?.9:1.7},
/* Jedes Teilchen hängt an einer Feder: ein Führungspunkt fährt die Bahn, das Teilchen folgt mit Schwung und pendelt sich ein */
update(st,S,id,L,s,t,T,dt){S.units.forEach(u=>u.cur=curDots(id,L,u,s,t,T,S.k));
  for(const p of S.ps){const g=p.u.cur,pr=reduced?1:(t-p.dl)/p.du;p.done=pr>=1;let gx=g.x,gy=g.y;
    if(pr<1){const e=K.eio(K.clamp(pr)),dx=g.x-p.sx,dy=g.y-p.sy,Ln=Math.hypot(dx,dy)||1,bow=Math.sin(Math.PI*e)*p.cv*Math.min(1,Ln/500),eg=e*e*e,es=1-Math.pow(1-e,3);
      gx=p.sx+dx*e-dy/Ln*bow;gy=p.sy+dy*e+dx/Ln*bow;p.w=p.sw+(g.w-p.sw)*(g.w>p.sw?eg:es);p.c=K.mix(p.sc,g.c,e);p.a=lerp(p.sa,g.a,e)}
    else{p.w=g.w;p.c=g.c;p.a=g.a}
    if(reduced||!dt){p.x=gx;p.y=gy;p.vx=p.vy=0}else{const w=p.om;p.vx+=(w*w*(gx-p.x)-w*p.vx)*dt;p.vy+=(w*w*(gy-p.y)-w*p.vy)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}},
paint(g,S,L,t,T,stat){const look=L.look||'dot';
  /* Linien zuerst (unter den Punkten), sie zeichnen sich nacheinander mit leuchtender Stiftspitze */
  if(S.lines.length){const P=u=>stat||!u.p0?[u.cur.x,u.cur.y]:[u.p0.x,u.p0.y],lp=stat?1:K.clamp((t-S.lt0)/(.35+S.lines.length*.08)),tot=S.lines.length;
    g.lineCap='round';S.lines.forEach(([a,b,c],n)=>{const A=S.units[a],B=S.units[b];if(!A||!B)return;const loc=K.clamp(lp*tot-n);if(loc<=0)return;const[ax,ay]=P(A),[bx,by]=P(B),px=ax+(bx-ax)*loc,py=ay+(by-ay)*loc;
      g.strokeStyle=K.css(c??L.lineColor??A.c,L.lineAlpha??.55);g.lineWidth=L.lineWidth??2.5;g.beginPath();g.moveTo(ax,ay);g.lineTo(px,py);g.stroke();
      if(loc<1&&!stat){g.fillStyle=K.css(c??L.lineColor??A.c,.9);g.beginPath();g.arc(px,py,3.4,0,K.TAU);g.fill();g.fillStyle=K.css(c??L.lineColor??A.c,.15);g.beginPath();g.arc(px,py,15,0,K.TAU);g.fill()}})}
  for(const p of S.ps){if(p.done&&p.slot>0)continue;if(p.a<=.01)continue;const r=Math.max(.5,p.w/2),v=p.vx?Math.hypot(p.vx,p.vy):0;g.globalAlpha=p.a;
    if(typeof look==='function'){look(g,p,r,v,T);continue}
    g.fillStyle=K.css(p.c);
    if(look==='star'){/* Stern: Schweif bei Bewegung, Leuchten, Fokus-Sterne mit feinem Lichtstrahl */
      if(v>70){const Lt=Math.min(.09,26/v+.03),x0=p.x-p.vx*Lt,y0=p.y-p.vy*Lt,gr=g.createLinearGradient(x0,y0,p.x,p.y);gr.addColorStop(0,K.css(p.c,0));gr.addColorStop(1,K.css(p.c,.7));g.strokeStyle=gr;g.lineWidth=Math.max(1,r*1.4);g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(p.x,p.y);g.stroke()}
      if(r>3.5){g.globalAlpha=p.a*.16;g.beginPath();g.arc(p.x,p.y,r*2.6+Math.sin(T*2+p.jit*6)*1.5,0,K.TAU);g.fill();g.globalAlpha=p.a}
      if(p.u&&p.u.focus&&r>5){const Lf=r*(5.5+.8*Math.sin(T*1.3+p.jit*6)),an=T*.12+p.jit*6;g.strokeStyle=K.css(p.c,.32*p.a);g.lineWidth=1.4;g.beginPath();for(let q=0;q<4;q++){const a=an+q*Math.PI/2,ll=q%2?Lf*.6:Lf;g.moveTo(p.x+Math.cos(a)*r*1.6,p.y+Math.sin(a)*r*1.6);g.lineTo(p.x+Math.cos(a)*ll,p.y+Math.sin(a)*ll)}g.stroke()}
      g.beginPath();g.arc(p.x,p.y,r,0,K.TAU);g.fill();continue}
    g.beginPath();
    if(look==='square'){g.save();g.translate(p.x,p.y);g.rotate(v>40?Math.atan2(p.vy,p.vx):0);g.fillRect(-r,-r,2*r,2*r);g.restore();continue}
    /* Punkt: schnell bewegte Punkte ziehen sich in Flugrichtung zu einer Schliere */
    if(v>40){const sx=1+Math.min(1.5,v/(800+r*45));g.ellipse(p.x,p.y,r*sx,r/Math.sqrt(sx),Math.atan2(p.vy,p.vx),0,K.TAU)}else g.arc(p.x,p.y,r,0,K.TAU);g.fill()}
  g.globalAlpha=1},
stat(S,id,L,i,k){const sh=dotsShape(id,L,i,k),s=SL[i];S.units=sh.units;S.lines=sh.lines;S.ps=[];
  sh.units.forEach(u=>{u.cur=curDots(id,L,u,s,60,0,k);u.p0=null;S.ps.push({x:u.cur.x,y:u.cur.y,w:u.cur.w,c:u.cur.c,a:u.cur.a,u,slot:0,done:true,jit:(u.j*.618)%1})})}
};

/* ---------- thread ---------- */
const prepThread=new Map();
function threadShape(id,L,i,k){const key=id+':'+i+':'+k;if(prepThread.has(key))return prepThread.get(key);
  const N=L.n,pale=K.rgb(L.pale||'#cfc8bc'),col=c=>c==='pale'?pale:K.rgb(c??L.color??'#b5442e');let raw=shapeOf(SL[i],id,k);
  if(raw===undefined){const y=L.park?.y??L.start?.[1]??540;raw=[[[[-140,y],[-120,y]],'pale']]}
  if(raw.length&&typeof raw[0][0]==='number')raw=[[raw,L.color]];
  const P=[],C=[],Pale=[];raw.forEach(([pts,c])=>pts.forEach(q=>{P.push(q);C.push(col(c));Pale.push(c==='pale')}));if(P.length<2){P.push(P[0]||[-120,540]);C.push(C[0]||pale);Pale.push(true)}
  const Lc=[0];for(let n=1;n<P.length;n++)Lc.push(Lc[n-1]+Math.hypot(P[n][0]-P[n-1][0],P[n][1]-P[n-1][1]));const tot=Lc[Lc.length-1]||1;
  const x=new Float32Array(N),y=new Float32Array(N),c=[];let j=0;
  /* Abschnitte, die an ein blasses Verbindungsstück grenzen, sind blass; sonst Farbe des Stücks */
  for(let n=0;n<N;n++){const s=n/(N-1)*tot;while(j<P.length-2&&Lc[j+1]<s)j++;const seg=Lc[j+1]-Lc[j]||1,t=K.clamp((s-Lc[j])/seg);x[n]=P[j][0]+(P[j+1][0]-P[j][0])*t;y[n]=P[j][1]+(P[j+1][1]-P[j][1])*t;c.push(Pale[j]||Pale[j+1]?pale:C[j+1])}
  const out={x,y,c};prepThread.set(key,out);return out}
function drawThread(g,L,x,y,c){const N=x.length;g.lineWidth=L.width??6.5;g.lineCap='round';g.lineJoin='round';const q=v=>v>>3<<3,col=m=>`rgb(${q(c[m][0])},${q(c[m][1])},${q(c[m][2])})`;let n=0;
  while(n<N-1){const key=col(n);g.strokeStyle=key;g.beginPath();g.moveTo(n?(x[n-1]+x[n])/2:x[0],n?(y[n-1]+y[n])/2:y[0]);
    while(n<N-1){g.quadraticCurveTo(x[n],y[n],(x[n]+x[n+1])/2,(y[n]+y[n+1])/2);n++;if(col(n)!==key)break}g.stroke()}}
const Thread={
init(st,id,L){const N=L.n,s=L.start||[-120,540];return{x:new Float32Array(N).fill(s[0]),y:new Float32Array(N).fill(s[1]),vx:new Float32Array(N),vy:new Float32Array(N),c:Array.from({length:N},()=>K.rgb(L.color||'#b5442e')),
  om:Float32Array.from({length:N},(_,n)=>11.5+1.8*Math.sin(n*.004)+1.2*Math.sin(n*.011+1)),O:null,F:null,dl:0,spread:1,du:1.25,back:false}},
show(st,S,id,L,i,k,dir,first,same){S.O={x:Float32Array.from(S.x),y:Float32Array.from(S.y),c:S.c.slice()};S.F=threadShape(id,L,i,k);S.back=dir<0;
  S.dl=first?.3:same?.05:.1;S.spread=first?1.6:same?.7:1.0;S.du=first?1.4:1.25},
/* Der Faden wird vom Anfang her (rückwärts: vom Ende her) in die neue Form gezogen; dazu ein leises Zittern wie bei einer gespannten Schnur */
update(st,S,id,L,s,t,T,dt){const N=L.n,O=S.O,F=S.F,amp=reduced?0:(L.tremble??1);
  for(let n=0;n<N;n++){const fr=n/(N-1),d=S.dl+(S.back?1-fr:fr)*S.spread,pr=reduced?1:K.clamp((t-d)/S.du),e=K.eio(pr);
    const gx=O.x[n]+(F.x[n]-O.x[n])*e+Math.sin(T*.9+n*.031)*1.3*amp,gy=O.y[n]+(F.y[n]-O.y[n])*e+Math.cos(T*1.15+n*.027)*1.7*amp;
    const a=O.c[n],b=F.c[n];S.c[n]=e>=1?b:[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e];
    if(reduced||!dt){S.x[n]=gx;S.y[n]=gy;S.vx[n]=S.vy[n]=0}else{const w=S.om[n];S.vx[n]+=(w*w*(gx-S.x[n])-w*S.vx[n])*dt;S.vy[n]+=(w*w*(gy-S.y[n])-w*S.vy[n])*dt;S.x[n]+=S.vx[n]*dt;S.y[n]+=S.vy[n]*dt}}},
paint(g,S,L){drawThread(g,L,S.x,S.y,S.c)},
stat(S,id,L,i,k){const F=threadShape(id,L,i,k);S.x=F.x;S.y=F.y;S.c=F.c}
};

/* ---------- field (Hintergrund, bewegt sich mit der Kamera: nahe Teilchen mehr, ferne weniger) ---------- */
const Field={
init(st,id,L){const r=K.rng(L.seed??21),n=L.n??200,[s0,s1]=L.size||[.6,2.2];return{s:Array.from({length:n},()=>{const z=.25+r()*.75;return{bx:-300+r()*2520,by:-200+r()*1480,z,ph:r()*6.28,tw:.6+r()*1.6,sz:s0+z*(s1-s0)}})}},
show(){},update(){},
paint(g,S,L,t,T,stat,cam){const c=K.rgb(L.color||'#9aa6c2'),A=L.alpha??.6;g.fillStyle=K.css(c);
  for(const s of S.s){const par=(L.parallax??.35)*s.z,x=s.bx-(cam.x-960)*par+(stat?0:Math.sin(T*.05+s.ph)*18),y=s.by-(cam.y-540)*par+(stat?0:Math.cos(T*.04+s.ph)*14),zz=1+(cam.z-1)*s.z*.6;
    g.globalAlpha=A*(.35+.65*s.z)*(stat||L.twinkle===false?1:.65+.35*Math.sin(T*s.tw+s.ph));g.beginPath();g.arc(960+(x-960)*zz,540+(y-540)*zz,s.sz*zz,0,K.TAU);g.fill()}g.globalAlpha=1},
stat(){}
};
/* ---------- shapes: Flächen und Linien (Kreise, Balken, Tortenstücke, Länder, Blobs), die sich ineinander verwandeln ----------
   Gleicher key = dieselbe Fläche. Neue Flächen wachsen aus einer bestehenden heraus (from oder die nächstgelegene),
   wegfallende verschmelzen mit der nächstgelegenen. Ecken bleiben beim Verwandeln exakt erhalten. */
function keepPts(P,n,open){P=P.filter((p,i)=>!i||Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1])>.01);if(!open&&P.length>2&&Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<.01)P.pop();
  if(P.length<2)P=[P[0]||[960,540],P[0]||[960,540]];const m=P.length,E=open?m-1:m;
  if(!open){let A=0;for(let i=0;i<m;i++){const a=P[i],b=P[(i+1)%m];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)P=P.slice().reverse()}
  let out;if(m>=n)out=open?K.resample(P,n):K.resample([...P,P[0]],n+1).slice(0,n);
  else{const L=Array.from({length:E},(_,i)=>{const a=P[i],b=P[(i+1)%m];return Math.hypot(b[0]-a[0],b[1]-a[1])}),tot=L.reduce((a,b)=>a+b,0)||1,extra=n-m,raw=L.map(l=>l/tot*extra),cnt=raw.map(Math.floor);
    let s=cnt.reduce((a,b)=>a+b,0);raw.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(s<extra){cnt[i]++;s++}});
    out=[];for(let i=0;i<E;i++){const a=P[i],b=P[(i+1)%m];out.push([a[0],a[1]]);for(let j=1;j<=cnt[i];j++){const t=j/(cnt[i]+1);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}if(open)out.push(P[m-1].slice())}
  if(!open){const cx=out.reduce((s,p)=>s+p[0],0)/out.length,cy=out.reduce((s,p)=>s+p[1],0)/out.length;let b=0,bd=1e9;out.forEach(([x,y],i)=>{const d=Math.abs(Math.atan2(y-cy,x-cx)+Math.PI/2);if(d<bd){bd=d;b=i}});out=out.slice(b).concat(out.slice(0,b))}
  return out}
const prepShapes=new Map();
function shapesOf(id,L,i,k){const key=id+':'+i+':'+k;if(prepShapes.has(key))return prepShapes.get(key);const n=L.n||120,raw=shapeOf(SL[i],id,k)||[];
  const out=raw.map((u,j)=>{const open=!!u.open,P=keepPts(u.pts,n,open);let cx=0,cy=0;P.forEach(p=>{cx+=p[0];cy+=p[1]});
    return{key:u.key??'#'+j,from:u.from,P,cx:cx/n,cy:cy/n,c:K.rgb(u.c??L.color??'#333'),a:u.a??1,open,stroke:u.stroke??(open?(L.width??5):(L.stroke??0)),sc:K.rgb(u.sc??L.strokeColor??u.c??L.color??'#333'),j}});
  prepShapes.set(key,out);return out}
let SPRS=null;
/* Punkte zweier Umrisse so zuordnen, dass die Wege am kürzesten sind (sonst verdreht sich die Form beim Verwandeln) */
function alignTo(sx,sy,P,open){const n=P.length;let ax=0,ay=0,bx=0,by=0;for(let m=0;m<n;m++){ax+=sx[m];ay+=sy[m];bx+=P[m][0];by+=P[m][1]}ax/=n;ay/=n;bx/=n;by/=n;
  const cost=Q=>{let d=0;for(let m=0;m<n;m+=2){const dx=sx[m]-ax-(Q(m)[0]-bx),dy=sy[m]-ay-(Q(m)[1]-by);d+=dx*dx+dy*dy}return d};
  if(open){const R=P.slice().reverse();return cost(m=>R[m])<cost(m=>P[m])?R:P}
  let best=0,bd=Infinity;for(let s=0;s<n;s++){let d=0;for(let m=0;m<n;m+=2){const p=P[(m+s)%n],dx=sx[m]-ax-(p[0]-bx),dy=sy[m]-ay-(p[1]-by);d+=dx*dx+dy*dy;if(d>=bd)break}if(d<bd){bd=d;best=s}}
  return best?P.slice(best).concat(P.slice(0,best)):P}
const Shapes={
init(){return{items:[]}},
show(st,S,id,L,i,k,dir,first,same){const F=shapesOf(id,L,i,k),n=L.n||120,s=SL[i],live=S.items.filter(q=>!q.dying);
  live.forEach(q=>{let x=0,y=0;for(let m=0;m<n;m++){x+=q.x[m];y+=q.y[m]}q.cx=x/n;q.cy=y/n});
  const snap=q=>({x:Float32Array.from(q.x),y:Float32Array.from(q.y),c:q.c.slice(),a:q.a,st:q.st||0});
  const near=(x,y,list)=>{let b=null,bd=1e18;list.forEach(q=>{const d=(q.cx-x)**2+(q.cy-y)**2;if(d<bd){bd=d;b=q}});return b};
  const byKey=new Map(live.map(q=>[q.key,q])),next=[],o=L.origin;
  F.forEach(f=>{let q=byKey.get(f.key),src;
    if(q){byKey.delete(f.key);src=snap(q)}
    else{const par=(f.from!==undefined&&live.find(c=>c.key===f.from))||near(f.cx,f.cy,live);
      src=par?snap(par):{x:new Float32Array(n).fill(o?.x??f.cx),y:new Float32Array(n).fill(o?.y??f.cy),c:f.c.slice(),a:par?par.a:0,st:0};
      q={key:f.key,x:Float32Array.from(src.x),y:Float32Array.from(src.y),c:src.c.slice(),a:src.a,ph:Math.random()*100}}
    const ord=orderOf(s,f.cx,f.cy,f.j,F.length,dir,(f.j*.618)%1);
    Object.assign(q,{from:src,to:{...f,P:alignTo(src.x,src.y,f.P,f.open)},dying:false,open:f.open,sc:f.sc,dl:(first?.35:same?.02:.06)+ord*(same?.25:.45),du:same?1.1:1.4});next.push(q)});
  /* Übrig gebliebene Flächen verschmelzen mit der nächstgelegenen neuen (ohne neue: ziehen sich zusammen) */
  byKey.forEach(q=>{const t=near(q.cx,q.cy,F),P=t?alignTo(q.x,q.y,t.P,t.open):Array.from({length:n},()=>[q.cx,q.cy]);Object.assign(q,{from:snap(q),to:{P,c:t?t.c:q.c,a:0,stroke:0},dying:true,dl:.02,du:1.2});next.push(q)});
  S.items=next},
update(st,S,id,L,s,t,T,dt){SPRS=SPRS||springF(.72);
  for(const q of S.items){const P=q.to.P,n=P.length,fx=q.from.x,fy=q.from.y,sw=reduced?0:.14;let done=true;
    /* Die Verwandlung läuft als Welle um den Umriss; geschlossen ohne Naht (Anfang und Ende gleich spät) */
    for(let m=0;m<n;m++){const dm=q.open?sw*m/n:sw*(1-Math.cos(2*Math.PI*m/n))/2,pr=reduced?1:K.clamp((t-q.dl-dm)/q.du);if(pr<1)done=false;const e=reduced?1:SPRS(pr);q.x[m]=fx[m]+(P[m][0]-fx[m])*e;q.y[m]=fy[m]+(P[m][1]-fy[m])*e}
    const pr=reduced?1:K.clamp((t-q.dl)/q.du),e=K.eio(pr);q.c=K.mix(q.from.c,q.to.c,e);q.a=lerp(q.from.a,q.to.a,e);q.st=lerp(q.from.st,q.to.stroke??0,e);q.done=done}
  S.items=S.items.filter(q=>!(q.dying&&q.done))},
paint(g,S,L,t,T,stat){for(const q of S.items){if(q.a<=.01)continue;const n=q.x.length;let ox=0,oy=0;
    if(!stat&&T&&!reduced&&L.drift!==0)[ox,oy]=K.drift(T,q.ph*37,q.ph*53,L.drift??1.6);
    g.beginPath();g.moveTo(q.x[0]+ox,q.y[0]+oy);for(let m=1;m<n;m++)g.lineTo(q.x[m]+ox,q.y[m]+oy);if(!q.open)g.closePath();g.globalAlpha=q.a;
    if(!q.open){g.fillStyle=K.css(q.c);g.fill()}
    if(q.st>.05){g.strokeStyle=K.css(q.open?q.c:q.sc);g.lineWidth=q.st;g.lineJoin='round';g.lineCap='round';g.stroke()}}g.globalAlpha=1},
stat(S,id,L,i,k){S.items=shapesOf(id,L,i,k).map(f=>({key:f.key,x:Float32Array.from(f.P,p=>p[0]),y:Float32Array.from(f.P,p=>p[1]),c:f.c,a:f.a,open:f.open,st:f.stroke,sc:f.sc,ph:0}))}
};
/* ---------- object: ein Leitobjekt (Buch, DNA, Globus … aus OBJ in objects.js oder eigenes mit draw), das über alle Folien bleibt ----------
   Pro Folie ein Zustand {feld: wert} (oder k => {...}). Fehlt er, behält das Objekt den Zustand der letzten Folie, die einen hatte.
   'park' = L.park. Zahlen, Zahlenlisten und Farben gleiten mit Federn, alles andere wechselt in der Mitte der Bewegung.
   Sonderfelder im Zustand: _d (Verzögerung in s), _dur (Dauer in s). ease pro Feld: 'spring', 'soft', 'bouncy', 'eio', 'out', 'linear', 'step'
   oder {e: 'eio', d: 0.4, dur: 1.2} (eigene Verzögerung und Dauer, z. B. erst öffnen, dann blättern). */
function objDef(L){if(L._def)return L._def;const lib=L.obj?OBJ[L.obj]:null;if(L.obj&&!lib)throw new Error('Unbekanntes Objekt "'+L.obj+'". Vorhanden: '+Object.keys(OBJ).join(', '));
  if(!lib&&!L.draw)throw new Error('Ebene vom Typ object braucht obj (z. B. "book") oder draw');
  return L._def={state:Object.assign({},lib&&lib.state,L.state),ease:Object.assign({},lib&&lib.ease,L.ease),draw:L.draw||lib.draw,init:L.init||(lib&&lib.init),dur:L.dur??(lib&&lib.dur)??1.6}}
const normV=v=>typeof v==='string'&&/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)?K.rgb(v):Array.isArray(v)?v.map(normV):v;
const prepObj=new Map();
function objTarget(id,L,i,k){const key=id+':'+i+':'+k;if(prepObj.has(key))return prepObj.get(key);const d=objDef(L);
  let j=i,kk=k;while(j>=0&&SL[j][id]===undefined){j--;if(j>=0)kk=SL[j].steps||0}
  let raw=j>=0?val(SL[j][id],kk):(L.park||{});if(raw==='park')raw=L.park||{a:0};
  const src=Object.assign({},d.state,raw),out={};for(const f in src)out[f]=normV(src[f]);prepObj.set(key,out);return out}
let EASE=null;
function easeOf(es){EASE=EASE||{spring:springF(.78),soft:springF(.9),bouncy:springF(.5),eio:K.eio,out:K.eout,linear:x=>x,step:x=>x<1?0:1};const n=es&&typeof es==='object'?es.e:es;return typeof n==='function'?n:EASE[n]||EASE.spring}
const lerpV=(a,b,e)=>typeof a==='number'&&typeof b==='number'?a+(b-a)*e:Array.isArray(a)&&Array.isArray(b)&&a.length===b.length?a.map((x,j)=>lerpV(x,b[j],e)):e<.5?a:b;
const cloneV=v=>Array.isArray(v)?v.map(cloneV):v;
const Obj={
init(st,id,L){const d=objDef(L);return{cur:null,from:null,to:null,mem:d.init?d.init(L):{},k:0,i:0,dt:0}},
show(st,S,id,L,i,k){const to=objTarget(id,L,i,k);S.from=S.cur?Object.fromEntries(Object.entries(S.cur).map(([a,v])=>[a,cloneV(v)])):null;S.to=to;S.k=k;S.i=i;
  if(!S.cur)S.cur=Object.fromEntries(Object.entries(to).map(([a,v])=>[a,cloneV(v)]))},
update(st,S,id,L,s,t,T,dt){const d=objDef(L),to=S.to,fr=S.from;if(!to)return;S.dt=dt;
  if(!fr||reduced){for(const f in to)S.cur[f]=to[f];return}
  for(const f in to){const es=d.ease[f],o=es&&typeof es==='object'?es:null,dl=(to._d||0)+(o&&o.d||0),du=(o&&o.dur)||to._dur||d.dur;
    S.cur[f]=lerpV(f in fr?fr[f]:to[f],to[f],easeOf(es)(K.clamp((t-dl)/du)))}},
paint(g,S,L,t,T,stat,cam){if(!S.cur)return;const d=objDef(L);g.save();try{d.draw(g,S.cur,stat?0:T,{t:stat?60:t,dt:stat?0:S.dt,k:S.k,i:S.i,stat,mem:S.mem,cam,L,to:S.to})}finally{g.restore();g.globalAlpha=1}},
stat(S,id,L,i,k){const d=objDef(L);S.to=objTarget(id,L,i,k);S.cur={...S.to};S.from=null;S.k=k;S.i=i;if(!S.mem)S.mem=d.init?d.init(L):{}}
};
const TYPES={dots:Dots,thread:Thread,field:Field,shapes:Shapes,object:Obj};

/* ---------- Text und Klick-Elemente ---------- */
/* st-now = gerade dazugekommen, st-past = schon besprochen (Listen und Karten treten dann zurück: ein Fokuspunkt pro Klick) */
function stepVis(el,k,anim){el.querySelectorAll('[data-step],[data-until]').forEach(e=>{const a=+(e.dataset.step||0),u=e.dataset.until!==undefined?+e.dataset.until:99,on=k>=a&&k<u,was=e._on;e._on=on;
  e.classList.toggle('st-now',on&&a===k);e.classList.toggle('st-past',on&&a<k);
  if(!anim||reduced){e.style.opacity=on?1:0;e.querySelectorAll('.draw').forEach(d=>d.style.strokeDashoffset=0);if(on)[e,...e.querySelectorAll('[data-count]')].forEach(c=>{if(c.dataset&&c.dataset.count!==undefined)c.textContent=fmt(c,+c.dataset.count)});return}
  if(on===was)return;const dl=+(e.dataset.in||250);
  if(on){e.style.opacity=1;e.animate([{opacity:0},{opacity:1}],{duration:400,delay:dl,fill:'backwards'});wordsIn(e,dl,0);FX.appear(e,dl,true);
    e.querySelectorAll('.draw').forEach(d=>d.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1100,delay:dl+200,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'}));
    [e,...e.querySelectorAll('[data-count]')].forEach(c=>{if(c.dataset&&c.dataset.count!==undefined)countUp(c,dl)})}
  else{const x=e.animate([{opacity:1,filter:'blur(0px)'},{opacity:0,filter:'blur(10px)'}],{duration:550,easing:'cubic-bezier(.55,0,.8,.2)',fill:'forwards'});x.onfinish=()=>{x.cancel();e.style.opacity=e._on?1:0}}})}
/* JSON-Decks: zu breite Wörter (breite Schriften) nach dem Einhängen etwas kleiner setzen */
const fitSec=el=>{if(typeof PJ!=='undefined'&&PJ.fitText)PJ.fitText(el)};
function buildSec(i){const el=document.createElement('section');el.className='slide';el.innerHTML=SL[i].html||'';FX.mount(el);return el}

/* ---------- Zeichnen ---------- */
function sizeCanvas(c){const k=c.parentElement.getBoundingClientRect().width/1920||.2,f=Math.max(.35,Math.min(2,k*(devicePixelRatio||1)));const W=Math.round(1920*f);if(c.width!==W){c.width=W;c.height=Math.round(1080*f)}return f}
function paintAll(st,t,T,stat){const c=st._cv,f=sizeCanvas(c),g=c.getContext('2d'),cam=st._cam;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
  for(const[id,L]of LAY){const S=st._L[id];if(!S)continue;
    if(L.type==='field'){g.setTransform(f,0,0,f,0,0);TYPES.field.paint(g,S,L,t,T,stat,cam);continue}
    g.setTransform(f*cam.z,0,0,f*cam.z,f*(960-cam.x*cam.z),f*(540-cam.y*cam.z));TYPES[L.type].paint(g,S,L,t,T,stat,cam)}}

return{id:D.id,fonts:D.fonts,slides:SL,video:D.video,speakers:D.speakers,questions:D.questions,duration:D.duration,htmlSlides:true,
  sources:D.sources,sourceLevel:D.sourceLevel,sourcesTitle:D.sourcesTitle,sourcesNotes:D.sourcesNotes,sourcesPerSlide:D.sourcesPerSlide,
init(st,live){if(D.stageClass)st.classList.add(...String(D.stageClass).split(/\s+/).filter(Boolean));const c=document.createElement('canvas');c.className='pcv';st.appendChild(c);st._cv=c;st._L={};st._cam={x:960,y:540,z:1,vx:0,vy:0,vz:0};st._i=-1;
  st._redraw=()=>{if(st._static)st._static()};addEventListener('praesi-asset',()=>{if(st.isConnected)st._redraw()});
  if(!live)return;
  for(const[id,L]of LAY)st._L[id]=TYPES[L.type].init(st,id,L);
  st._t0=performance.now();let last=0;
  const loop=now=>{const dt=Math.min(.05,(now-(last||now))/1000);last=now;const T=now/1000,t=(now-st._t0)/1000;
    if(st._i>=0){const s=SL[st._i],cam=st._cam,ct=st._camT;
      /* Kamera: weiche Feder zum Ziel */
      if(reduced||!dt){Object.assign(cam,{x:ct.x,y:ct.y,z:ct.z})}else{const w=4.2;for(const a of['x','y','z']){const va='v'+a;cam[va]+=(w*w*(ct[a]-cam[a])-1.7*w*cam[va])*dt;cam[a]+=cam[va]*dt}}
      for(const[id,L]of LAY)TYPES[L.type].update(st,st._L[id],id,L,s,t,T,dt);
      paintAll(st,t,T,false)}
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop)},
renderStatic(st,i,k){k=k||0;st.querySelectorAll('.slide').forEach(x=>x.remove());const el=buildSec(i);el.querySelectorAll('.video-slot').forEach(v=>{v.classList.add('video-ph');v.textContent='Video'});st.appendChild(el);fitSec(el);finalText(el);stepVis(el,k,false);FX.set(el,k,false);
  const cam=camOf(SL[i],k);st._cam={...cam,vx:0,vy:0,vz:0};
  for(const[id,L]of LAY){if(!st._L[id])st._L[id]=L.type==='field'?TYPES.field.init(st,id,L):{};TYPES[L.type].stat(st._L[id],id,L,i,k)}
  st._static=()=>paintAll(st,60,0,true);st._static()},
show(st,i,dir,k){k=k||0;const same=st._i===i,first=st._i<0,old=st._sec,now=performance.now();st._i=i;st._t0=now;st._camT=camOf(SL[i],k);
  if(first)Object.assign(st._cam,st._camT);
  for(const[id,L]of LAY)TYPES[L.type].show(st,st._L[id],id,L,i,k,dir,first,same,now);
  if(same){stepVis(st._sec,k,true);FX.set(st._sec,k,true,dir);return st._sec}
  const el=buildSec(i);st.appendChild(el);fitSec(el);st._sec=el;const base=first?900:550;
  /* Elemente mit gleicher data-id wandern von der alten Folie herüber, statt neu zu erscheinen */
  const kept=morph(old,el),isKept=e=>{for(const m of kept)if(m===e||m.contains(e))return true;return false};
  el.querySelectorAll('[data-in]:not([data-step]):not([data-until])').forEach(e=>{if(!e.parentElement.closest('[data-in]')&&!isKept(e))wordsIn(e,base+(+e.dataset.in),dir)});
  stepVis(el,0,false);if(k>0)stepVis(el,k,false);FX.set(el,k,false);FX.appear(el,base,dir>=0&&k===0,true);
  /* Klick-Elemente, die schon beim Betreten sichtbar sind (data-step="0"), blenden genauso verzögert ein wie der übrige Text, statt sofort über der alten Folie zu stehen */
  if(!reduced)el.querySelectorAll('[data-step],[data-until]').forEach(e=>{if(!e._on||isKept(e)||e.parentElement.closest('[data-step],[data-until]'))return;const dl=base+(+(e.dataset.in||0));
    e.animate([{opacity:0},{opacity:1}],{duration:400,delay:dl,fill:'backwards'});wordsIn(e,dl,dir);FX.appear(e,dl,dir>=0&&k===0)});
  if(dir>=0&&!reduced)el.querySelectorAll('[data-count]').forEach(e=>{if(isKept(e))e.textContent=fmt(e,+e.dataset.count);else if(!e.closest('[data-step],[data-until]'))countUp(e,base+(+e.dataset.in||0))});else finalText(el);
  if(old)textOut(old,dir);
  return el}
};
})();
