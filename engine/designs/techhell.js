/* ===== Design "techhell": weiß, feines Raster, eine Akzentfarbe =====
   Durchgehendes Element ist ein Rasterfeld am rechten Rand, nie hinter Text. Pro Klick rückt eine blaue Zelle ein Feld weiter, die alten bleiben blass stehen und bilden eine Treppe.
   Alles sitzt auf demselben 80er-Raster: Anteile sind hundert Zellen, Säulen eine Zelle breit, Fotos füllen ganze Felder. Beim Folienwechsel schiebt sich das Rasterfeld auf seine neue Breite. */
DESIGN.add('techhell',(()=>{
const G=80,OY=60,NZ=100,BN=8,NL=9,F={x:0,z:1,zx:1+NZ,l:1+NZ*2,b:1+NZ*2+NL*2,m:1+NZ*2+NL*2+BN},NF=F.m+4;/* linke Kante des Rasters, Zellen (da, blau), Trennlinien (da, y), Säulen, wandernde Zelle x y da blau */
const SL=DESIGN.grund({x:130,w:1010,title:{x:130,y:220,w:880,h:380,va:'b',max:124,sub:{x:130,y:634,w:860,h:120}},head:{x:130,y:120,w:1050,h:120,va:'m',max:74},rows:{x:130,w:1010,y:290,h:660,row:120,max:48},
  num:{x:130,y:250,w:840,h:300,max:260},lab:{x:130,y:590,w:820,h:220},big:{x:130,y:180,w:1080,h:720},quote:{x:130,y:170,w:1080,h:500},author:{x:130,y:712,w:900,h:120},ask:{x:130,y:170,w:1050,h:330},answer:{x:130,y:620,w:1050,h:280},
  vs:{y:520,ph:420,c:[{x:130,w:740},{x:1040,w:740}]},cards:'zeilen',chart:{x:130,w:1660,y:270,h:690,dir:'v'},img:{x:1040,y:140,w:800,h:800},imgt:{x:130,w:800}});
const TREPPE=[[17,10],[18,8],[19,7],[20,4],[21,2],[22,1],[18,3],[20,9]],hash=(i,m)=>((i*7+m*5)%3);
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,put=(n,v,d)=>now?f.set(n,v):f.to(n,v,d),neuF=S.i!==i;S.i=i;let x=1920,Z=[],w=null,LN=[];const stufe=(n,ox=0)=>TREPPE.slice(0,n).map(([a,b],m)=>[a+ox,(b+hash(i,0)*(m%2))%12]);
  if(q.a==='title'){x=1120;const T=[[15,10],[16,9],[17,7],[18,6],[20,4]];Z=T.map(p=>[...p,.0]);w=[21,2]}
  else if((q.a==='text'||q.a==='karten')&&q.m){x=1280;const T=stufe(q.m);T.slice(0,q.alle?q.m:q.k).forEach(p=>Z.push([...p,0]));if(!q.alle)w=T[q.k];LN=q.Y.slice(0,q.k+1).map((y,j)=>Math.round((q.Y[1]?y-(q.Y[1]-q.Y[0])/2:y-60)))}
  else if(q.a==='anteil'){x=1040;for(let j=0;j<100;j++){const v=K.clamp(q.p*100-j);if(v>0)Z.push([13+j%10,10-Math.floor(j/10),0,v,j])}}
  else if(q.a==='frage'){x=1280;w=q.k?[19,7]:[19,4];if(q.k)Z=[[19,4,0]]}
  else if(q.a==='vs'){w=[q.k===2?13:1,3]}
  else if(q.a==='zahl'){x=1280;Z=stufe(4).map(p=>[...p,0]);w=[21,2]}else if(q.a==='big'||q.a==='zitat'||q.a==='text'){x=1360;w=[19+hash(i,1),5]}
  put(F.x,x);S.Zp=S.Zp||[];
  /* Zellen: Platz j gehört beim Anteil fest zur Zelle, sonst der Reihe nach */const da=new Map(Z.map((z,m)=>[z[4]??m,z]));for(let j=0;j<NZ;j++){const z=da.get(j);if(z){const neu=S.Zp[j]&&(S.Zp[j][0]!==z[0]||S.Zp[j][1]!==z[1]);if(neu&&!now)f.set(F.z+j,0);S.Zp[j]=[z[0],z[1]]}put(F.z+j,z?z[3]??1:0,z&&q.a==='anteil'&&neuF&&!now?.25+Math.floor(j/10)*.045:0)}
  /* Die blaue Zelle wandert */if(w){const X=w[0]*G,Y=OY+w[1]*G,vs=q.a==='vs';const px=vs?(q.k===2?1040:130):X,py=vs?300:Y;if(!now&&f.x[F.m+2]<.03){f.set(F.m,px);f.set(F.m+1,py)}else{put(F.m,px);put(F.m+1,py)}}put(F.m+2,w?1:0);
  for(let j=0;j<NL;j++){const y=LN[j];if(y!=null){if(!now&&f.x[F.l+j]<.03)f.set(F.l+NL+j,y);else put(F.l+NL+j,y)}put(F.l+j,y!=null?1:0)}
  S.hl=q.hl;if(q.B)S.B=q.B;if(q.a==='chart')S.b0=q.b;for(let j=0;j<BN;j++)put(F.b+j,q.B&&q.B[j]?q.B[j].l:0,q.B&&neuF?.26+j*.05:0)}
function malen(g,S){const x=S.f.x,C=S.C||(S.C={r:DESIGN.col('--raster'),z:DESIGN.col('--zelle'),a:DESIGN.col('--accent')}),X=x[F.x];
  for(let j=0;j<NZ;j++){const v=K.clamp(x[F.z+j]),z=S.Zp&&S.Zp[j];if(v<.01||!z)continue;g.fillStyle=K.css(C.z,v);g.fillRect(z[0]*G,OY+z[1]*G,G,G)}
  const m=K.clamp(x[F.m+2]);if(m>.01){g.fillStyle=K.css(C.a,m);g.fillRect(x[F.m],x[F.m+1],G,G)}
  /* Raster über den Zellen, damit die Linien durchlaufen */if(X<1918){g.save();g.beginPath();g.rect(X-1,0,1922-X,1080);g.clip();g.strokeStyle=K.css(C.r);g.lineWidth=1.5;g.beginPath();for(let a=0;a<=1920;a+=G)if(a>=X-G){g.moveTo(a,0);g.lineTo(a,1080)}for(let b=OY-G;b<=1080;b+=G){g.moveTo(X,b);g.lineTo(1920,b)}g.moveTo(X,0);g.lineTo(X,1080);g.stroke();g.restore()}
  g.lineWidth=1.5;for(let j=0;j<NL;j++){const v=K.clamp(x[F.l+j]);if(v<.01)continue;g.strokeStyle=K.css(C.r,v);g.beginPath();g.moveTo(130,x[F.l+NL+j]);g.lineTo(130+1010*v,x[F.l+NL+j]);g.stroke()}
  let gr=0;(S.B||[]).forEach((b,j)=>{const l=x[F.b+j];gr=Math.max(gr,l);if(l<1)return;g.fillStyle=K.css(j===S.hl?C.a:C.z);g.fillRect(b.x-G/2,b.y-l,G,l)});const gl=K.clamp(gr/40);if(gl>.02&&S.b0){g.strokeStyle=K.css(C.r,gl);g.lineWidth=2;g.beginPath();g.moveTo(130,S.b0+1);g.lineTo(1790,S.b0+1);g.stroke()}}
return{zahl:'blend',grund:true,setup:()=>({}),slide:DESIGN.bau(SL,{src:{x:130,y:990,w:900},tag:{x:130,y:56,w:900}}),end:()=>({st:[{a:'frei'}]}),
layer:()=>({screen:true,init:()=>({f:DESIGN.feder(NF,6)}),show(st,S,id,L,i,k,dir,first){aim(S,i,k,false);if(first)S.f.set(F.x,1920);return 1.9},update(st,S,id,L,s,t,T,dt){S.f.step(dt)},paint:malen,stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){return{...DESIGN.weg({in:{x:0,y:0,d:480},out:{d:220},leave:{d:220},base:240}),still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
