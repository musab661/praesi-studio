/* ===== Design "netz3d": räumliches neuronales Netz =====
   Durchgehendes Element ist ein Netz aus Knoten im Raum, links neben dem Text. Es pendelt sehr langsam hin und her, sonst bewegt es sich nie von selbst.
   Weiter heißt hier: Die Kamera fährt um das Netz herum, bis ein anderer Knoten vorn steht. Beim Klicken bleibt sie stehen, nur der nächste Knoten auf dem Weg leuchtet auf.
   Ein Anteil sind so viele leuchtende Knoten von allen. Alles auf der normalen Zeichenfläche, ohne WebGL. */
DESIGN.add('netz3d',(()=>{
const N=28,BN=8,F={gi:0,ni:1,x:2,y:3,z:4,al:5,h:6,b:6+N},NF=F.b+BN;
/* Knoten auf einer unregelmäßigen Kugelschale, gleichmäßig verteilt, Linien zu den zwei nächsten Nachbarn */
const P=(()=>{const r=K.rng(11),L=[];for(let i=0;i<N;i++){const u=1-2*(i+.5)/N,a=i*2.399963+r()*.5,q=Math.sqrt(1-u*u),R=.82+.36*r();L.push([R*q*Math.cos(a),R*u*.92,R*q*Math.sin(a)])}return L})();
const abst=(i,j)=>Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1],P[i][2]-P[j][2]),NB=P.map((_,i)=>P.map((_,j)=>j).filter(j=>j!==i).sort((a,b)=>abst(i,a)-abst(i,b))),KANTEN=[];
P.forEach((_,i)=>NB[i].slice(0,2).forEach(j=>{if(!KANTEN.some(([a,b])=>a===j&&b===i||a===i&&b===j))KANTEN.push([i,j])}));
const NACH=P.map((_,i)=>KANTEN.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[]));
/* Von welcher Seite man schauen muss, damit ein Knoten vorn steht */
const blick=i=>[Math.atan2(P[i][0],-P[i][2]),Math.atan2(P[i][1],Math.hypot(P[i][0],P[i][2]))*.55];
/* Je Folie ein anderer Knoten in mittlerer Höhe, immer etwa ein Drittel weiter herum */
const mitte=P.map((_,i)=>i).filter(i=>Math.abs(P[i][1])<.5&&NACH[i].length>1).sort((a,b)=>blick(a)[0]-blick(b)[0]),start=i=>mitte[(i*Math.max(1,Math.round(mitte.length*.29)))%mitte.length];
/* Weg für die Klicks: von Nachbar zu Nachbar, möglichst vorn bleiben */
const WEG=new Map(),pfad=f=>{let w=WEG.get(f);if(w)return w;const[a]=blick(f),vorn=j=>Math.sin(a)*P[j][0]-Math.cos(a)*P[j][2];w=[f];while(w.length<8){const c=w[w.length-1],seit=j=>Math.cos(a)*P[j][0]+Math.sin(a)*P[j][2],/* sichtbar bleiben: nicht hinten und nicht links aus dem Bild */frei=L=>L.filter(j=>!w.includes(j)&&vorn(j)>-.1&&seit(j)>-.62);const n=frei(NACH[c]).sort((p,q)=>vorn(q)-vorn(p))[0]??frei(NB[c])[0]??NB[c].filter(j=>seit(j)>-.62).find(j=>!w.includes(j));w.push(n)}WEG.set(f,w);return w};
const X=940,W=850,SL=DESIGN.grund({x:X,w:W,title:{x:X,y:230,w:W,h:400,va:'b',max:116,sub:{x:X,y:664,w:W,h:120}},head:{x:X,y:120,w:W,h:130,va:'m',max:68},rows:{x:X,w:W,y:300,h:640,row:112,max:47},
  num:{x:X,y:250,w:W,h:300,max:230},lab:{x:X,y:600,w:W,h:220},big:{x:X,y:180,w:W,h:720,max:104},quote:{x:X,y:180,w:W,h:500,max:76},author:{x:X,y:722,w:W,h:120},ask:{x:X,y:170,w:W,h:350,max:88},answer:{x:X,y:580,w:W,h:320},
  vs:{y:680,ph:270,c:[{x:130,w:700,row:78},{x:1090,w:700,row:78}],head:{x:130,w:700}},cards:'zeilen',chart:{x:X,w:W,y:300,h:640,dir:'h'},img:{x:130,y:150,w:690,h:780}});
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,put=(n,v,d)=>now?f.set(n,v):f.to(n,v,d),st=start(i);let[g,ni]=blick(st),x=350,y=540,z=405,al=1;const hell=new Float64Array(N),w=pfad(st),neuF=S.i!==i;S.i=i;
  /* kürzester Weg herum */const alt=now?0:f.z[F.gi];g+=Math.round((alt-g)/(Math.PI*2))*Math.PI*2;
  const licht=(k)=>w.slice(0,k+1).forEach((j,m)=>{hell[j]=m===k?1:.42});
  if(q.a==='title'){z=455;x=330;hell[st]=1}else if((q.a==='text'&&q.m||q.a==='karten')&&!q.alle)licht(q.k);else if(q.a==='frage')licht(q.k);
  else if(q.a==='anteil'){const n=q.p*N;[...P.keys()].sort((a,b)=>P[b][1]-P[a][1]).forEach((j,m)=>{hell[j]=.52*K.clamp(n-m)})}
  else if(q.a==='vs'){x=960;y=350;z=235;const a=w[0],b=w[3];hell[a]=q.k===2?0:1;hell[b]=q.k===1?0:1}
  else if(q.a==='bild'||q.a==='voll'||q.a==='frei')al=0;else if(q.a==='chart'){al=.55}else hell[st]=1;
  put(F.gi,g);put(F.ni,ni);put(F.x,x);put(F.y,y);put(F.z,z);put(F.al,al);for(let j=0;j<N;j++)put(F.h+j,hell[j]);
  S.hl=q.hl;if(q.B)S.B=q.B;for(let j=0;j<BN;j++)put(F.b+j,q.B&&q.B[j]?q.B[j].l:0,q.B&&neuF?.34+j*.05:0)}
function malen(g,S){const x=S.f.x,C=S.C||(S.C={k:DESIGN.col('--knoten'),f:DESIGN.col('--faden'),a:DESIGN.col('--accent')}),al=K.clamp(x[F.al]);
  if(al>.01){const a=x[F.gi]+(S.pend||0),b=x[F.ni],ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),Z=x[F.z],Q=P.map(([u,v,w])=>{/* drehen, bis der Blickpunkt vorn ist (z klein = nah) */const X=u*ca+w*sa,z=-u*sa+w*ca,Y=v*cb+z*sb,t=z*cb-v*sb,k=2.6/(t+2.6);return[x[F.x]+X*Z*k,x[F.y]+Y*Z*k,k]}),
    tiefe=k=>K.clamp((k-.66)/.62,.07,1),gr=Math.sqrt(Z/405);g.lineCap='round';
    for(const[i,j]of KANTEN){const k=(Q[i][2]+Q[j][2])/2,h=K.clamp(Math.min(x[F.h+i],x[F.h+j])*1.6);g.strokeStyle=K.css(K.mix(C.f,C.a,h),al*tiefe(k)*(.5+.4*h));g.lineWidth=(1.7+1.3*h)*k*gr;g.beginPath();g.moveTo(Q[i][0],Q[i][1]);g.lineTo(Q[j][0],Q[j][1]);g.stroke()}
    [...Q.keys()].sort((p,q)=>Q[p][2]-Q[q][2]).forEach(j=>{const[X,Y,k]=Q[j],h=K.clamp(x[F.h+j]);g.fillStyle=K.css(K.mix(C.k,C.a,Math.min(1,h*1.8)),al*Math.max(tiefe(k)*.92,h));g.beginPath();g.arc(X,Y,(7.5+9*h)*k*gr,0,7);g.fill()})}
  (S.B||[]).forEach((b,j)=>{const l=x[F.b+j];if(l<1)return;g.lineCap='butt';g.strokeStyle=K.css(j===S.hl?C.a:C.f,j===S.hl?1:.85);g.lineWidth=j===S.hl?10:7;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x+l,b.y);g.stroke()})}
return{zahl:'blend',grund:true,setup:()=>({}),slide:DESIGN.bau(SL,{src:s=>s.layout==='compare'||s.layout==='image'&&(s.fit==='full'||!(s.title||s.text))?{x:130,y:990,w:900}:{x:X,y:990,w:W},tag:{x:X,y:56,w:W}}),end:()=>({st:[{a:'frei'}]}),
layer:()=>({screen:true,init:()=>({f:DESIGN.feder(NF,4.2),pend:0}),show(st,S,id,L,i,k,dir,first){aim(S,i,k,false);if(first){S.f.set(F.x,350);S.f.set(F.y,540);S.f.set(F.z,405);S.f.set(F.gi,S.f.z[F.gi]-.5)}return 2.4},
  /* Pendeln: gut 10 Grad hin und her in fast einer Minute */update(st,S,id,L,s,t,T,dt){S.f.step(dt);if(!reduced)S.pend=.19*Math.sin((T-10)*.115)},paint:malen,stat(S,id,L,i,k){aim(S,i,k,true);S.pend=0}}),
way(){return{...DESIGN.weg({in:{y:0,d:760},out:{d:260},leave:{d:300},base:380}),still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
