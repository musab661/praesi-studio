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
/* Umlenken mitten in der Bewegung: Der alte Schwung (Geschwindigkeit × coast(t)) läuft weich aus, statt schlagartig zu enden. t = Sekunden seit dem Klick */
const COAST=.6,coast=t=>{if(!(t<COAST))return 0;const q=t/COAST;return COAST*q*(1-q)*(1-q)};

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
/* Wie weit ist Teilchen p schon unter Teilchen h hervorgekommen (0 = liegt genau darunter, 1 = ganz daneben) */
const beside=(p,h)=>K.clamp((Math.hypot(p.x-h.x,p.y-h.y)-.4)/(.3*Math.max(p.w,h.w)+1.5));
const Dots={
init(st,id,L){const o=L.origin||{x:960,y:540,r:100,c:L.color||'#333'},r=K.rng(9),ps=[];
  for(let i=0;i<L.n;i++)ps.push({id:i,x:o.x,y:o.y,w:2*(o.r??100),c:K.rgb(o.c||L.color||'#333'),a:o.a??1,vx:0,vy:0,u:null,slot:i,q:i?0:1,hs:[],sx:0,sy:0,sw:0,sc:null,sa:1,dl:0,du:1.6,cv:(r()-.5)*70,jit:r(),om:9+r()*5});
  return{ps,units:[],L:[]}},
show(st,S,id,L,i,k,dir,first,same,T){const sh=dotsShape(id,L,i,k),s=SL[i];S.units=sh.units.map(u=>({...u}));S.k=k;
  S.units.forEach(u=>u.cur=curDots(id,L,u,s,0,T,k));
  /* Reihenfolge erhalten: Teilchen und Ziele nach Lage sortieren und der Reihe nach zuordnen. Das Teilchen, das eine Einheit sichtbar vertritt, bleibt nach Möglichkeit dasselbe */
  /* hs = Teilchen, unter denen es bisher verborgen lag. Bei schnellem Weiterklicken können das mehrere sein: Sie zählen, solange es noch unter ihnen liegt */
  S.ps.forEach(p=>{p.hs=p.hs.filter(h=>beside(p,h)<1);const h=p.slot&&p.u&&p.u.p0;if(h&&!p.hs.includes(h))p.hs.push(h)});
  const ps=S.ps.slice().sort((a,b)=>(a.x+a.y*.0001)-(b.x+b.y*.0001)),us=S.units.slice().sort((a,b)=>a.key-b.key);let n=0,end=0,mv=false;
  us.forEach(u=>{const g=ps.slice(n,n+=u.n).sort((a,b)=>b.q-a.q);g.forEach((p,q)=>{p.u=u;p.slot=q});u.p0=g[0]});
  S.ps.forEach(p=>{p.sx=p.x;p.sy=p.y;p.sw=p.w;p.sc=p.c.slice();p.sa=p.a;p.ox=p.vx;p.oy=p.vy;const t=p.u.cur,ord=orderOf(s,t.x,t.y,p.u.j,S.units.length,dir,p.jit);if(!mv&&Math.hypot(t.x-p.x,t.y-p.y)>14)mv=true;
    p.dl=(first?.4:same?.02:.05)+ord*(same?.3:.5)+p.jit*.2;p.du=(same?1.2:1.5)+p.jit*.4;end=Math.max(end,p.dl+p.du)});
  /* Linien gehören zu zwei Punkten: Bleibt das Paar, bleibt die Linie stehen. Neue zeichnen sich nacheinander, sobald die Punkte liegen, wegfallende ziehen sich zurück */
  const want=new Map();sh.lines.forEach(([a,b,c])=>{const A=S.units[a],B=S.units[b];if(A&&B)want.set(A.p0.id+'-'+B.p0.id,{a:A.p0,b:B.p0,c:K.rgb(c??L.lineColor??A.c)})});
  S.L.forEach(l=>{const f=l.a.id+'-'+l.b.id,r=l.b.id+'-'+l.a.id,w=want.get(f)||want.get(r);l.on=!!w;if(w){l.to=w.c;want.delete(f);want.delete(r)}});
  const lt=mv?(same?.9:1.7):.15,gap=want.size?Math.min(.12,1.4/want.size):0;let j=0;want.forEach(w=>S.L.push({a:w.a,b:w.b,col:w.c,to:w.c,f:0,on:true,t0:T+lt+gap*j++}));
  return end+.5+(want.size?lt+gap*want.size+.5:0)},
/* Jedes Teilchen hängt an einer Feder: ein Führungspunkt fährt die Bahn, das Teilchen folgt mit Schwung und pendelt sich ein */
update(st,S,id,L,s,t,T,dt){S.units.forEach(u=>u.cur=curDots(id,L,u,s,t,T,S.k));const now=reduced||!dt,mo=coast(t);
  for(const p of S.ps){const g=p.u.cur,pr=reduced?1:(t-p.dl)/p.du;let gx=g.x,gy=g.y;
    if(pr<1){const e=K.eio(K.clamp(pr)),dx=g.x-p.sx,dy=g.y-p.sy,Ln=Math.hypot(dx,dy)||1,bow=Math.sin(Math.PI*e)*p.cv*Math.min(1,Ln/500),eg=e*e*e,es=1-Math.pow(1-e,3);
      gx=p.sx+dx*e-dy/Ln*bow+p.ox*mo;gy=p.sy+dy*e+dx/Ln*bow+p.oy*mo;p.w=p.sw+(g.w-p.sw)*(g.w>p.sw?eg:es);p.c=K.mix(p.sc,g.c,e);p.a=lerp(p.sa,g.a,e)}
    /* Schaltet eine Folie einzelne Punkte um (dyn), gehen Farbe und Größe weich über */
    else if(now){p.w=g.w;p.c=g.c;p.a=g.a}else{const m=1-Math.exp(-dt*11);p.w+=(g.w-p.w)*m;p.c=K.mix(p.c,g.c,m);p.a+=(g.a-p.a)*m}
    if(now){p.x=gx;p.y=gy;p.vx=p.vy=0}else{const w=p.om;p.vx+=(w*w*(gx-p.x)-w*p.vx)*dt;p.vy+=(w*w*(gy-p.y)-w*p.vy)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}
  /* Verschmolzene Teilchen liegen übereinander, gezeichnet wird dann nur eins (q = Sichtbarkeit). Die übrigen verschwinden erst, wenn sie wirklich angekommen sind,
     und zeigen sich beim Teilen erst, wenn sie unter ihrem bisherigen Vertreter hervorkommen (sonst bekäme der Punkt beim Klick mit einem Schlag einen dickeren Rand) */
  for(const p of S.ps){if(now){p.q=p.slot?0:1;continue}
    if(!p.slot){if(p.q>.5||t>p.dl+p.du||!p.hs.some(h=>!h.slot&&h.q>.5&&beside(p,h)<.15))p.q=Math.min(1,p.q+dt*9);continue}
    let to=beside(p,p.u.p0);for(const h of p.hs)to=Math.min(to,beside(p,h));p.q+=(to-p.q)*(1-Math.exp(-dt*16));if(to<=0&&p.q<.012)p.q=0}
  for(const l of S.L){if(now){l.f=l.on?1:0;l.col=l.to;continue}if(l.on?T>=l.t0||l.f>0:true)l.f=K.clamp(l.f+(l.on?dt/.5:-dt/.4));l.col=K.mix(l.col,l.to,1-Math.exp(-dt*6))}
  S.L=S.L.filter(l=>l.on||l.f>0)},
paint(g,S,L,t,T,stat){const look=L.look||'dot';
  /* Linien zuerst (unter den Punkten), sie zeichnen sich mit leuchtender Stiftspitze */
  g.lineCap='round';for(const l of S.L){const e=stat?1:K.eio(l.f);if(e<=.001)continue;const ax=l.a.x,ay=l.a.y,px=ax+(l.b.x-ax)*e,py=ay+(l.b.y-ay)*e;
    g.strokeStyle=K.css(l.col,L.lineAlpha??.55);g.lineWidth=L.lineWidth??2.5;g.beginPath();g.moveTo(ax,ay);g.lineTo(px,py);g.stroke();
    if(e<1){const q=Math.min(1,4*e*(1-e));g.fillStyle=K.css(l.col,.9*q);g.beginPath();g.arc(px,py,3.4,0,K.TAU);g.fill();g.fillStyle=K.css(l.col,.15*q);g.beginPath();g.arc(px,py,15,0,K.TAU);g.fill()}}
  for(const p of S.ps){const al=p.a*(stat?1:p.q);if(al<=.004)continue;const r=Math.max(.5,p.w/2),v=p.vx?Math.hypot(p.vx,p.vy):0;g.globalAlpha=al;
    if(typeof look==='function'){look(g,p,r,v,T);continue}
    g.fillStyle=K.css(p.c);
    if(look==='star'){/* Stern: Schweif bei Bewegung, Leuchten, Fokus-Sterne mit feinem Lichtstrahl */
      if(v>70){const Lt=Math.min(.09,26/v+.03),x0=p.x-p.vx*Lt,y0=p.y-p.vy*Lt,gr=g.createLinearGradient(x0,y0,p.x,p.y);gr.addColorStop(0,K.css(p.c,0));gr.addColorStop(1,K.css(p.c,.7));g.strokeStyle=gr;g.lineWidth=Math.max(1,r*1.4);g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(p.x,p.y);g.stroke()}
      if(r>3.5){g.globalAlpha=al*.16;g.beginPath();g.arc(p.x,p.y,r*2.6+Math.sin(T*2+p.jit*6)*1.5,0,K.TAU);g.fill();g.globalAlpha=al}
      if(p.u&&p.u.focus&&r>5){const Lf=r*(5.5+.8*Math.sin(T*1.3+p.jit*6)),an=T*.12+p.jit*6;g.strokeStyle=K.css(p.c,.32*al);g.lineWidth=1.4;g.beginPath();for(let q=0;q<4;q++){const a=an+q*Math.PI/2,ll=q%2?Lf*.6:Lf;g.moveTo(p.x+Math.cos(a)*r*1.6,p.y+Math.sin(a)*r*1.6);g.lineTo(p.x+Math.cos(a)*ll,p.y+Math.sin(a)*ll)}g.stroke()}
      g.beginPath();g.arc(p.x,p.y,r,0,K.TAU);g.fill();continue}
    g.beginPath();
    if(look==='square'){g.save();g.translate(p.x,p.y);g.rotate(v>40?Math.atan2(p.vy,p.vx):0);g.fillRect(-r,-r,2*r,2*r);g.restore();continue}
    /* Punkt: schnell bewegte Punkte ziehen sich in Flugrichtung zu einer Schliere */
    if(v>40){const sx=1+Math.min(1.5,v/(800+r*45));g.ellipse(p.x,p.y,r*sx,r/Math.sqrt(sx),Math.atan2(p.vy,p.vx),0,K.TAU)}else g.arc(p.x,p.y,r,0,K.TAU);g.fill()}
  g.globalAlpha=1},
stat(S,id,L,i,k){const sh=dotsShape(id,L,i,k),s=SL[i];S.units=sh.units.map(u=>({...u}));S.ps=S.units.map(u=>{u.cur=curDots(id,L,u,s,60,0,k);return u.p0={x:u.cur.x,y:u.cur.y,w:u.cur.w,c:u.cur.c,a:u.cur.a,u,slot:0,q:1,jit:(u.j*.618)%1}});
  S.L=sh.lines.map(([a,b,c])=>S.units[a]&&S.units[b]&&{a:S.units[a].p0,b:S.units[b].p0,col:K.rgb(c??L.lineColor??S.units[a].c)}).filter(Boolean)}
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
  om:Float32Array.from({length:N},(_,n)=>11.5+1.8*Math.sin(n*.004)+1.2*Math.sin(n*.011+1)),O:null,F:null,V:null,dl:0,spread:1,du:1.25,back:false}},
show(st,S,id,L,i,k,dir,first,same){S.O={x:Float32Array.from(S.x),y:Float32Array.from(S.y),c:S.c.slice()};S.V={x:Float32Array.from(S.vx),y:Float32Array.from(S.vy)};S.F=threadShape(id,L,i,k);S.back=dir<0;
  S.dl=first?.3:same?.05:.1;S.spread=first?1.6:same?.7:1.0;S.du=first?1.4:1.25;return S.dl+S.spread+S.du+.5},
/* Der Faden wird vom Anfang her (rückwärts: vom Ende her) in die neue Form gezogen; dazu ein leises Zittern wie bei einer gespannten Schnur */
update(st,S,id,L,s,t,T,dt){const N=L.n,O=S.O,F=S.F,V=S.V,mo=coast(t),amp=reduced?0:(L.tremble??1);
  for(let n=0;n<N;n++){const fr=n/(N-1),d=S.dl+(S.back?1-fr:fr)*S.spread,pr=reduced?1:K.clamp((t-d)/S.du),e=K.eio(pr);
    const gx=O.x[n]+(F.x[n]-O.x[n])*e+V.x[n]*mo+Math.sin(T*.9+n*.031)*1.3*amp,gy=O.y[n]+(F.y[n]-O.y[n])*e+V.y[n]*mo+Math.cos(T*1.15+n*.027)*1.7*amp;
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
/* Jede Fläche hat ihre eigene Startzeit t0: Wegfallende verwandeln sich zu Ende, auch wenn schon weitergeklickt wurde, und werden beim Zurückgehen wiederbelebt.
   fa = Füllung (Fläche 1, Linie 0), sc = Strichfarbe */
show(st,S,id,L,i,k,dir,first,same,T){const F=shapesOf(id,L,i,k),n=L.n||120,s=SL[i],live=S.items.filter(q=>!q.dying);
  S.items.forEach(q=>{let x=0,y=0;for(let m=0;m<n;m++){x+=q.x[m];y+=q.y[m]}q.cx=x/n;q.cy=y/n});
  const snap=q=>({x:Float32Array.from(q.x),y:Float32Array.from(q.y),vx:q.vx,vy:q.vy,c:q.c.slice(),a:q.a,st:q.st||0,fa:q.fa,sc:q.sc.slice()});
  const near=(x,y,list)=>{let b=null,bd=1e18;list.forEach(q=>{const d=(q.cx-x)**2+(q.cy-y)**2;if(d<bd){bd=d;b=q}});return b};
  const byKey=new Map(S.items.slice().sort((a,b)=>!!b.dying-!!a.dying).map(q=>[q.key,q])),rest=new Set(S.items),next=[],o=L.origin;let end=0;
  F.forEach(f=>{let q=byKey.get(f.key),src;const line=f.open?f.c:f.sc;
    if(q){rest.delete(q);src=snap(q)}
    else{const par=(f.from!==undefined&&live.find(c=>c.key===f.from))||near(f.cx,f.cy,live);
      src=par?snap(par):{x:new Float32Array(n).fill(o?.x??f.cx),y:new Float32Array(n).fill(o?.y??f.cy),c:f.c.slice(),a:0,st:0,fa:f.open?0:1,sc:line.slice()};
      if(par&&par.a<.97)src.a=0;/* auf einer durchscheinenden Fläche läge die neue sonst sofort doppelt */
      q={key:f.key,x:Float32Array.from(src.x),y:Float32Array.from(src.y),c:src.c.slice(),a:src.a,st:src.st,fa:src.fa,sc:src.sc.slice(),ph:Math.random()*100}}
    const ord=orderOf(s,f.cx,f.cy,f.j,F.length,dir,(f.j*.618)%1);
    Object.assign(q,{from:src,to:{...f,fa:f.open?0:1,sc:line,P:alignTo(src.x,src.y,f.P,f.open)},dying:false,t0:T,dl:(first?.35:same?.02:.06)+ord*(same?.25:.45),du:same?1.1:1.4});end=Math.max(end,q.dl+q.du);next.push(q)});
  /* Übrig gebliebene Flächen verschmelzen mit der nächstgelegenen neuen (ohne neue: ziehen sich zusammen) */
  rest.forEach(q=>{next.push(q);if(q.dying)return;const t=near(q.cx,q.cy,F),P=t?alignTo(q.x,q.y,t.P,t.open):Array.from({length:n},()=>[q.cx,q.cy]);
    Object.assign(q,{from:snap(q),to:{P,c:t?t.c:q.c,a:0,stroke:0,fa:q.fa,sc:q.sc,open:q.fa<.5},dying:true,t0:T,dl:.02,du:1.2})});
  S.items=next;return end+.2},
update(st,S,id,L,s,t,T,dt){SPRS=SPRS||springF(.72);const now=reduced||!dt&&t>=60;
  for(const q of S.items){const P=q.to.P,n=P.length,fx=q.from.x,fy=q.from.y,sw=.14,tt=T-q.t0,mo=now?0:coast(tt),ux=q.from.vx,uy=q.from.vy;let done=true;if(!q.vx){q.vx=new Float32Array(n);q.vy=new Float32Array(n)}else if(ux===q.vx){q.vx=new Float32Array(n);q.vy=new Float32Array(n)}
    /* Die Verwandlung läuft als Welle um den Umriss; geschlossen ohne Naht (Anfang und Ende gleich spät) */
    for(let m=0;m<n;m++){const dm=q.to.open?sw*m/n:sw*(1-Math.cos(2*Math.PI*m/n))/2,pr=now?1:K.clamp((tt-q.dl-dm)/q.du);if(pr<1)done=false;const e=pr>=1?1:SPRS(pr);let x=fx[m]+(P[m][0]-fx[m])*e,y=fy[m]+(P[m][1]-fy[m])*e;
      if(mo&&ux){x+=ux[m]*mo;y+=uy[m]*mo}if(dt){q.vx[m]=(x-q.x[m])/dt;q.vy[m]=(y-q.y[m])/dt}q.x[m]=x;q.y[m]=y}
    const pr=now?1:K.clamp((tt-q.dl)/q.du),e=K.eio(pr);q.c=K.mix(q.from.c,q.to.c,e);q.sc=K.mix(q.from.sc,q.to.sc,e);q.fa=lerp(q.from.fa,q.to.fa,e);q.st=lerp(q.from.st,q.to.stroke??0,e);
    q.a=lerp(q.from.a,q.to.a,q.dying||q.to.a<q.from.a?e:1-Math.pow(1-K.clamp(pr*1.6),3));q.done=done&&!mo}
  S.items=S.items.filter(q=>!(q.dying&&q.done))},
paint(g,S,L,t,T,stat){g.lineJoin='round';g.lineCap='round';for(const q of S.items){if(q.a<=.004)continue;const n=q.x.length;let ox=0,oy=0;
    if(!stat&&T&&!reduced&&L.drift!==0)[ox,oy]=K.drift(T,q.ph*37,q.ph*53,L.drift??1.6);
    g.beginPath();g.moveTo(q.x[0]+ox,q.y[0]+oy);for(let m=1;m<n;m++)g.lineTo(q.x[m]+ox,q.y[m]+oy);if(q.fa>=1)g.closePath();
    if(q.fa>.004){g.globalAlpha=q.a*q.fa;g.fillStyle=K.css(q.c);g.fill()}
    if(q.st>.05){g.globalAlpha=q.a;g.strokeStyle=K.css(q.sc);g.lineWidth=q.st;g.stroke();
      if(q.fa>.004&&q.fa<1){g.globalAlpha=q.a*q.fa;g.beginPath();g.moveTo(q.x[n-1]+ox,q.y[n-1]+oy);g.lineTo(q.x[0]+ox,q.y[0]+oy);g.stroke()}}}g.globalAlpha=1},
stat(S,id,L,i,k){S.items=shapesOf(id,L,i,k).map(f=>({key:f.key,x:Float32Array.from(f.P,p=>p[0]),y:Float32Array.from(f.P,p=>p[1]),c:f.c,a:f.a,fa:f.open?0:1,st:f.stroke,sc:f.open?f.c:f.sc,ph:0}))}
};
/* ---------- object: ein Leitobjekt (Buch, DNA, Globus … aus OBJ in objects.js oder eigenes mit draw), das über alle Folien bleibt ----------
   Pro Folie ein Zustand {feld: wert} (oder k => {...}). Fehlt er, behält das Objekt den Zustand der letzten Folie, die einen hatte.
   'park' = L.park. Zahlen, Zahlenlisten und Farben gleiten mit Federn, alles andere wechselt in der Mitte der Bewegung.
   Sonderfelder im Zustand: _d (Verzögerung in s), _dur (Dauer in s). ease pro Feld: 'spring', 'soft', 'bouncy', 'eio', 'out', 'linear', 'step'
   oder {e: 'eio', d: 0.4, dur: 1.2} (eigene Verzögerung und Dauer, z. B. erst öffnen, dann blättern). */
function objDef(L){if(L._def)return L._def;const lib=L.obj?OBJ[L.obj]:null;if(L.obj&&!lib)throw new Error('Unbekanntes Objekt "'+L.obj+'". Vorhanden: '+Object.keys(OBJ).join(', '));
  if(!lib&&!L.draw)throw new Error('Ebene vom Typ object braucht obj (z. B. "book") oder draw');
  return L._def={state:Object.assign({},lib&&lib.state,L.state),ease:Object.assign({},lib&&lib.ease,L.ease),draw:L.draw||lib.draw,init:L.init||(lib&&lib.init),dur:L.dur??(lib&&lib.dur)??1.6,turn:L.turn??(lib&&lib.turn),rate:L.rate||(lib&&lib.rate)||(q=>q.spin)}}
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
const isNum=v=>typeof v==='number'||Array.isArray(v)&&v.length>0&&v.every(isNum);
const alike=(a,b)=>typeof a===typeof b&&(typeof a==='number'||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,j)=>alike(x,b[j])));
const velV=(a,b,dt)=>typeof a==='number'?(b-a)/dt:a.map((x,j)=>velV(x,b[j],dt)),addV=(a,v,h)=>typeof a==='number'?a+v*h:a.map((x,j)=>addV(x,v[j],h));
const Obj={
init(st,id,L){const d=objDef(L);return{cur:null,from:null,to:null,v:{},v0:null,mem:d.init?d.init(L):{},k:0,i:0,dt:0,spin:0,sv:0,sg:null}},
show(st,S,id,L,i,k){const d=objDef(L),to=objTarget(id,L,i,k);S.from=S.cur?Object.fromEntries(Object.entries(S.cur).map(([a,v])=>[a,cloneV(v)])):null;S.v0=S.v;S.v={};S.to=to;S.k=k;S.i=i;
  if(!S.cur)S.cur=Object.fromEntries(Object.entries(to).map(([a,v])=>[a,cloneV(v)]));else for(const f in S.cur)if(!(f in to))delete S.cur[f];
  let end=0;for(const f in to){const es=d.ease[f],o=es&&typeof es==='object'?es:null;end=Math.max(end,(to._d||0)+(o&&o.d||0)+((o&&o.dur)||to._dur||d.dur))}
  /* Dreht sich das Objekt nicht weiter (spin 0), läuft es bis zur nächsten ganzen Umdrehung (def.turn) aus und steht dann genau so da wie in der Vorschau */
  if(to.spin)S.sg=null;else if(d.turn&&S.sg===null&&S.spin)S.sg=Math.round((S.spin+S.sv*.7)/d.turn)*d.turn;
  return end+(S.sg===null?0:1.5)},
update(st,S,id,L,s,t,T,dt){const d=objDef(L),to=S.to,fr=S.from;if(!to)return;S.dt=dt;const now=reduced||!dt&&t>=60,mo=now?0:coast(t);
  for(const f in to){if(!fr||now){S.cur[f]=cloneV(to[f]);continue}
    const es=d.ease[f],o=es&&typeof es==='object'?es:null,dl=(to._d||0)+(o&&o.d||0),du=(o&&o.dur)||to._dur||d.dur,old=S.cur[f],p=K.clamp((t-dl)/du),num=isNum(to[f]);
    let x=lerpV(f in fr?fr[f]:to[f],to[f],p>=1?1:easeOf(es)(p));const v=S.v0&&S.v0[f];if(mo&&num&&v!==undefined&&alike(v,x))x=addV(x,v,mo);
    if(dt&&num&&alike(old,x))S.v[f]=velV(old,x,dt);S.cur[f]=x}
  /* Eigendrehung aufsummieren (nicht Zeit × Tempo: dann wirbelte das Objekt bei jeder Tempoänderung herum) */
  if(now){S.spin=S.sv=0;S.sg=null}else if(dt){const sp=+d.rate(S.cur)||0;if(S.sg===null){S.sv=sp;S.spin+=sp*dt}else{S.sv+=(5.3*(S.sg-S.spin)-4.6*S.sv)*dt;S.spin+=S.sv*dt;if(Math.abs(S.sg-S.spin)<d.turn*3e-5&&Math.abs(S.sv)<d.turn*3e-4){S.spin=S.sv=0;S.sg=null}}}},
paint(g,S,L,t,T,stat,cam){if(!S.cur)return;const d=objDef(L);g.save();try{d.draw(g,S.cur,stat?0:T,{t:stat?60:t,dt:stat?0:S.dt,k:S.k,i:S.i,stat,mem:S.mem,cam,L,to:S.to,spin:stat?0:S.spin})}finally{g.restore();g.globalAlpha=1}},
stat(S,id,L,i,k){const d=objDef(L);S.to=objTarget(id,L,i,k);S.cur={...S.to};S.from=null;S.k=k;S.i=i;if(!S.mem)S.mem=d.init?d.init(L):{}}
};
const TYPES={dots:Dots,thread:Thread,field:Field,shapes:Shapes,object:Obj};

/* ---------- Text und Klick-Elemente ---------- */
/* st-now = gerade dazugekommen, st-past = schon besprochen (Listen und Karten treten dann zurück: ein Fokuspunkt pro Klick) */
const counts=e=>[e,...e.querySelectorAll('[data-count]')].filter(c=>c.dataset.count!==undefined);
const pen=(d,to,dur,from,dl)=>flow(d,'draw',to,dur,x=>{d.style.strokeDashoffset=1-x[0]},{from,dl,ease:EZ.pen});
function stepVis(el,k,anim){el.querySelectorAll('[data-step],[data-until]').forEach(e=>{const a=+(e.dataset.step||0),u=e.dataset.until!==undefined?+e.dataset.until:99,on=k>=a&&k<u,was=e._on;e._on=on;
  const now=on&&a===k,past=on&&a<k,d0=anim&&was?600:0;e.classList.toggle('st-now',now);e.classList.toggle('st-past',past);
  /* data-past="0.4" auf einem Kind: tritt auf diese Deckkraft zurück, sobald der Punkt besprochen ist. data-now: bekommt --now (0 bis 1), solange der Punkt der neueste ist */
  for(const c of e.children){if(c.dataset.past&&c._past!==past){c._past=past;glide(c,'dim',{o:past?+c.dataset.past:1},{duration:d0,easing:EZ.in,flat:true})}
    if(c.dataset.now!==undefined&&c._now!==now){c._now=now;flow(c,'now',now?1:0,d0,x=>c.style.setProperty('--now',x[0].toFixed(3)))}}
  if(!anim||reduced){fade(e,on,0,0);e.querySelectorAll('.draw').forEach(d=>pen(d,1,0));if(on)counts(e).forEach(countSet);return}
  if(on===was)return;
  /* Kommt ein Element zurück, das gerade noch verschwindet (vis), macht es von dort aus kehrt: keine Wartezeit, keine neue Einleitung */
  const vis=opNow(e)>.03,dl=vis?0:+(e.dataset.in||250);
  if(on){fade(e,true,dl,400);wordsIn(e,dl,0);if(!vis){FX.appear(e,dl,true);counts(e).forEach(c=>countUp(c,dl))}
    e.querySelectorAll('.draw').forEach(d=>pen(d,1,1100,vis?undefined:0,dl+200))}
  else{fade(e,false,0,420);wordsOut(e)}})}
/* JSON-Decks: zu breite Wörter (breite Schriften) nach dem Einhängen etwas kleiner setzen */
const fitSec=el=>{if(typeof PJ!=='undefined'&&PJ.fitText)PJ.fitText(el)};
const rawSec=i=>{const el=document.createElement('section');el.className='slide';el.innerHTML=SL[i].html||'';return el};
function buildSec(i,pre){const el=pre&&pre.get(i)||rawSec(i);if(pre)pre.delete(i);FX.mount(el);return el}

/* ---------- Zeichnen ---------- */
function sizeCanvas(c){const k=c.parentElement.getBoundingClientRect().width/1920||.2,f=Math.max(.35,Math.min(2,k*(devicePixelRatio||1)));const W=Math.round(1920*f);if(c.width!==W){c.width=W;c.height=Math.round(1080*f)}return f}
function paintAll(st,t,T,stat){const c=st._cv,f=sizeCanvas(c),g=c.getContext('2d'),cam=st._cam;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
  for(const[id,L]of LAY){const S=st._L[id];if(!S)continue;
    if(L.type==='field'){g.setTransform(f,0,0,f,0,0);TYPES.field.paint(g,S,L,t,T,stat,cam);continue}
    g.setTransform(f*cam.z,0,0,f*cam.z,f*(960-cam.x*cam.z),f*(540-cam.y*cam.z));TYPES[L.type].paint(g,S,L,t,T,stat,cam)}}

/* Bild ohne Bewegung: für Vorschauen, Übersicht, PDF und den ersten Stand */
function still(st,i,k){st.querySelectorAll(':scope>.slide').forEach(x=>x.remove());const el=buildSec(i,st._pre);st.appendChild(el);fitSec(el);finalText(el);stepVis(el,k,false);FX.set(el,k,false);return el}

const busyStage=st=>!reduced&&(st._tl<st._end||MO.busy()||document.getAnimations().some(a=>a.playState==='running'&&a.effect&&a.effect.getComputedTiming().endTime!==Infinity));
/* Vorausschauen: Solange sich nichts bewegt, werden die Folien direkt daneben vorbereitet (Text und Bilder der nächsten Folie einlesen, 3D-Modelle laden).
   So muss beim Klick nichts mehr geladen werden, das stockte vorher mitten in der Bewegung */
function ahead(st){clearTimeout(st._ah);const i=st._i,pre=st._pre||(st._pre=new Map()),near=[i+1,i+2,i-1].filter(j=>SL[j]),todo=[];
  for(const j of pre.keys())if(!near.includes(j))pre.delete(j);
  for(const j of near){if(j<i+2)todo.push(()=>{if(pre.has(j)||j===st._i)return true;const el=rawSec(j);pre.set(j,el);el.querySelectorAll('img').forEach(m=>{if(m.decode)m.decode().catch(()=>{})});return true});
    for(const[id,L]of LAY)if(L.type==='object'){const o=OBJ[L.obj];if(!o||!o.warm)continue;const seen=new Set();for(let k=0;k<=(SL[j].steps||0);k++){const q=objTarget(id,L,j,k),key=q.src+'|'+q.look;if(!seen.has(key)){seen.add(key);todo.push(()=>o.warm(q,st._cv.width/1920))}}}}
  let n=0;const go=()=>{if(st._i!==i||!st.isConnected||!todo.length)return;let wait=150;if(!busyStage(st)){let ok=true;try{ok=todo[0]()}catch(e){}if(ok!==false||++n>150){todo.shift();n=0;wait=40}}st._ah=setTimeout(go,wait)};st._ah=setTimeout(go,500)}

return{id:D.id,fonts:D.fonts,slides:SL,video:D.video,speakers:D.speakers,questions:D.questions,duration:D.duration,htmlSlides:true,live:true,
  sources:D.sources,sourceLevel:D.sourceLevel,sourcesTitle:D.sourcesTitle,sourcesNotes:D.sourcesNotes,sourcesPerSlide:D.sourcesPerSlide,
init(st,live){if(D.stageClass)st.classList.add(...String(D.stageClass).split(/\s+/).filter(Boolean));const c=document.createElement('canvas');c.className='pcv';st.appendChild(c);st._cv=c;st._L={};st._cam={x:960,y:540,z:1,vx:0,vy:0,vz:0};st._i=-1;
  st._redraw=()=>{if(st._static)st._static();else if(st._i>=0)paintAll(st,st._tl,st._T,false)};addEventListener('praesi-asset',()=>{if(st.isConnected)st._redraw()});
  if(!live)return;
  for(const[id,L]of LAY)st._L[id]=TYPES[L.type].init(st,id,L);
  /* Eigene Bühnenzeit: st._T läuft durch, st._tl zählt ab dem letzten Klick. Pro Bild höchstens 50 ms: Hängt der Browser (großes 3D-Modell, neue Bilder),
     bleibt die Bewegung kurz stehen und läuft danach weiter, statt den verpassten Teil zu überspringen */
  st._T=10;st._tl=0;st._end=0;let last=0,odd=false;
  const loop=now=>{requestAnimationFrame(loop);if(st._i<0){last=now;return}
    if(st._eco&&st._tl>st._end+1&&(odd=!odd))return;/* Referentenansicht: im Ruhezustand reicht jedes zweite Bild */
    const dt=Math.min(.05,Math.max(.001,(now-(last||now-16))/1000));last=now;const T=st._T+=dt,t=st._tl+=dt,s=SL[st._i],cam=st._cam,ct=st._camT;
    /* Kamera: weiche Feder zum Ziel */
    if(reduced)Object.assign(cam,{x:ct.x,y:ct.y,z:ct.z});else{const w=4.2;for(const a of['x','y','z']){const va='v'+a;cam[va]+=(w*w*(ct[a]-cam[a])-1.7*w*cam[va])*dt;cam[a]+=cam[va]*dt}}
    for(const[id,L]of LAY)TYPES[L.type].update(st,st._L[id],id,L,s,t,T,dt);
    paintAll(st,t,T,false)};
  requestAnimationFrame(loop)},
/* Läuft gerade noch eine Bewegung? (für die Prüfskripte) */
busy:busyStage,
renderStatic(st,i,k){k=k||0;const el=still(st,i,k);el.querySelectorAll('.video-slot').forEach(v=>{v.classList.add('video-ph');v.textContent='Video'});
  const cam=camOf(SL[i],k);st._cam={...cam,vx:0,vy:0,vz:0};
  for(const[id,L]of LAY){if(!st._L[id])st._L[id]=L.type==='field'?TYPES.field.init(st,id,L):{};TYPES[L.type].stat(st._L[id],id,L,i,k)}
  st._static=()=>paintAll(st,60,0,true);st._static()},
/* dir 1 vor, -1 zurück, 0 Start. now = sofort im Endzustand (erstes Bild der Referentenansicht, PDF aus der App) */
show(st,i,dir,k,now){k=k||0;const same=st._i===i,first=st._i<0,old=st._sec;st._i=i;st._tl=0;st._camT=camOf(SL[i],k);
  if(first||now)Object.assign(st._cam,st._camT,{vx:0,vy:0,vz:0});
  ahead(st);let end=0;for(const[id,L]of LAY)end=Math.max(end,TYPES[L.type].show(st,st._L[id],id,L,i,k,dir,first,same,st._T)||0);st._end=end;
  if(now||reduced){st._tl=60;for(const[id,L]of LAY)TYPES[L.type].update(st,st._L[id],id,L,SL[i],60,st._T,0);paintAll(st,60,st._T,false);const el=still(st,i,k);el._i=i;return st._sec=el}
  if(same){stepVis(old,k,true);FX.set(old,k,true,dir);return old}
  /* Schnell zurück: Die Folie blendet gerade noch aus, dann kehrt genau sie um, statt noch einmal neu zu erscheinen */
  let el=[...st.querySelectorAll(':scope>.slide')].reverse().find(x=>x._i===i&&x._out);
  if(el){el.querySelectorAll('[data-id]').forEach(n=>{n.style.visibility=''});secIn(el);morph(old,el);stepVis(el,k,true);FX.set(el,k,true,dir);st._sec=el;textOut(old,dir);return el}
  el=buildSec(i,st._pre);el._i=i;st.appendChild(el);fitSec(el);st._sec=el;const base=first?900:550;
  /* Elemente mit gleicher data-id wandern von der alten Folie herüber, statt neu zu erscheinen */
  const kept=morph(old,el),isKept=e=>{for(const m of kept)if(m===e||m.contains(e))return true;return false};
  el.querySelectorAll('[data-in]:not([data-step]):not([data-until])').forEach(e=>{if(!e.parentElement.closest('[data-in]')&&!isKept(e))wordsIn(e,base+(+e.dataset.in),dir)});
  stepVis(el,0,false);if(k>0)stepVis(el,k,false);FX.set(el,k,false);FX.appear(el,base,dir>=0&&k===0,true);
  /* Klick-Elemente, die schon beim Betreten sichtbar sind (data-step="0"), blenden genauso verzögert ein wie der übrige Text, statt sofort über der alten Folie zu stehen */
  el.querySelectorAll('[data-step],[data-until]').forEach(e=>{if(!e._on||isKept(e)||e.parentElement.closest('[data-step],[data-until]'))return;const dl=base+(+(e.dataset.in||0));
    glide(e,'in',{},{from:{o:0},duration:400,delay:dl,easing:EZ.in,flat:true});wordsIn(e,dl,dir);FX.appear(e,dl,dir>=0&&k===0)});
  if(dir>=0)el.querySelectorAll('[data-count]').forEach(e=>{if(isKept(e))countSet(e);else if(!e.closest('[data-step],[data-until]'))countUp(e,base+(+e.dataset.in||0))});else finalText(el);
  if(old)textOut(old,dir);
  return el}
};
})();
