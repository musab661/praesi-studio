/* ===== Design "leiterbahn": Bahnen auf einer Platine =====
   Durchgehendes Element ist ein Baustein mit bis zu acht feinen Leiterbahnen. Jede endet an einem Kontakt neben ihrer Zeile und knickt nur in 45 Grad ab.
   Jeder Klick legt eine Bahn: Sie wächst vom Baustein bis zum nächsten Punkt und ist kupferfarben, solange er dran ist. Beim Folienwechsel ziehen sich die Bahnen in den Baustein zurück, er rückt weiter und legt neue. */
DESIGN.add('leiterbahn',(()=>{
const N=8,BN=8,/* je Bahn: Kontakt x y, Anschluss am Baustein x y, Knick (Abstand vom Baustein), gelegt 0–1, Kupfer 0–1, Füllstand */W_=8,F={c:N*W_,b:N*W_+5},BK=DESIGN.balken(F.b,BN,.3),NF=F.b+BK.z;
const SL=DESIGN.grund({x:130,w:960,title:{x:130,y:200,w:1000,h:400,va:'b',max:104,sub:{x:130,y:634,w:900,h:120}},head:{x:130,y:120,w:1100,h:120,va:'m',max:60},rows:{x:130,w:920,y:310,h:640,row:116,max:48},
  num:{x:130,y:200,w:1100,h:290,max:220},lab:{x:130,y:650,w:900,h:220},big:{x:130,y:150,w:1300,h:520,va:'m',max:96},quote:{x:130,y:140,w:1300,h:440,max:78},author:{x:130,y:612,w:900,h:100},ask:{x:130,y:150,w:920,h:330,max:78},answer:{x:130,y:640,w:920,h:270,va:'t'},
  vs:{y:620,ph:330,c:[{x:130,w:760,row:86},{x:1030,w:760,row:86}]},cards:'zeilen',chart:{x:130,w:1660,y:300,h:640,dir:'h'},img:{x:1110,y:190,w:680,h:700},imgt:{x:130,w:760}});
/* Vier Eckpunkte einer Bahn: waagerecht vom Kontakt, schräg, waagerecht in den Baustein */
const eck=(x,o)=>{const x0=x[o],y0=x[o+1],x1=x[o+2],y1=x[o+3],r=x1>=x0?1:-1,d=Math.min(Math.abs(y1-y0),Math.max(0,Math.abs(x1-x0)-x[o+4]-10)),kx=x1-r*x[o+4];return[[x0,y0],[kx-r*d,y0],[kx,y1],[x1,y1]]};
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,put=(n,v,d)=>now?f.set(n,v):f.to(n,v,d),neuF=S.i!==i;S.i=i;let T=[],c=[1500,430,290,290],da=1,akt=-1;const pin=(j,m,s=1)=>[c[0]+(s>0?0:c[2]),c[1]+c[3]*(j+1)/(m+1)],zeile=(Y,x,m,k)=>Y.map((y,j)=>{const p=pin(j,m),u=y<p[1]?j:m-1-j;return{p:[x,y,p[0],p[1],34+Math.max(0,u)*24],an:j<=k}});
  if(q.a==='title'){c=[1390,370,340,340];T=[0,1,2,3,4,5,6].map(j=>{const re=j<4;const p=re?[c[0]+c[2],c[1]+c[3]*(j+1)/5]:[c[0]+c[2]*(j-3)/4,c[1]+c[3]];return re?{p:[1980,p[1]+(j-1.5)*74,p[0],p[1],30+[0,26,26,0][j]],an:1}:null}).filter(Boolean)}
  else if((q.a==='text'||q.a==='karten')&&q.m){const h=Math.max(200,Math.min(330,q.m*58)),mi=(q.Y[0]+q.Y[q.m-1])/2;c=[1500,Math.max(300,Math.round(mi-h/2)),290,h];T=zeile(q.Y,1130,q.m,q.k);akt=q.alle?-1:q.k}
  else if(q.a==='anteil'){c=[1590,470,200,200];T=[{p:[142,570,1590,570,40],an:1,fu:q.p}]}
  else if(q.a==='zahl'){c=[1390,370,340,340];T=[{p:[142,570,1390,500,120],an:1}];akt=0}
  else if(q.a==='big'||q.a==='zitat'){c=[1540,740,190,190];T=[{p:[142,810,1540,870,200],an:1}];akt=0}
  else if(q.a==='frage'){c=[1500,430,290,290];T=[{p:[1130,340,1500,527,60],an:1},{p:[1130,q.k?700:700,1500,624,60],an:!!q.k}];akt=q.k?1:-1}
  else if(q.a==='vs'){c=[865,290,150,150];T=[{p:[142,430,865,365,60],an:1},{p:[1778,430,1015,365,60],an:1}];akt=q.k-1}
  else if(q.a==='bild'){const b=q.q;c=[b.x-14,b.y-14,b.w+28,b.h+28];T=[0,1,2].map(j=>({p:[1000-j*0,940+j*0,b.x-14,860-j*0,40],an:j===0}))}
  else if(q.a==='text')T=[0,1,2].map(j=>({p:[1200,470+j*110,1500,pin(j,3)[1],34+(j===1?20:0)],an:1}));else da=0;
  /* Baustein: war er weg, taucht er gleich am neuen Platz auf */if(!now&&f.x[F.c+4]<.03)c.forEach((v,m)=>f.set(F.c+m,v));else c.forEach((v,m)=>put(F.c+m,v));put(F.c+4,da);
  for(let j=0;j<N;j++){const t=T[j],o=j*W_;if(t){const neu=!now&&f.x[o+5]<.04;t.p.forEach((v,m)=>neu?f.set(o+m,v):put(o+m,v));put(o+7,t.fu??0)}put(o+5,t&&t.an?1:0,t&&t.an&&neuF&&!now?.18+j*.05:0);put(o+6,j===akt?1:0)}
  S.fu=q.a==='anteil';BK.ziel(f,q,now,neuF)}
/* Linienzug vom Ende (Baustein) bis zum Anteil u zeichnen; gibt die Spitze zurück */
function zug(g,P,u,vorn){const Q=vorn?P:[...P].reverse(),L=[];let s=0;for(let i=1;i<Q.length;i++){const l=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);L.push(l);s+=l}let r=s*u,p=Q[0];g.beginPath();g.moveTo(...p);for(let i=1;i<Q.length&&r>0;i++){const v=Math.min(1,r/(L[i-1]||1));p=[Q[i-1][0]+(Q[i][0]-Q[i-1][0])*v,Q[i-1][1]+(Q[i][1]-Q[i-1][1])*v];g.lineTo(...p);r-=L[i-1]}g.stroke();return p}
function malen(g,S){const x=S.f.x,C=S.C||(S.C={b:DESIGN.col('--bahn'),a:DESIGN.col('--accent'),c:DESIGN.col('--chip'),g:DESIGN.col('--bg')});g.lineJoin='round';g.lineCap='round';
  for(let j=0;j<N;j++){const o=j*W_,u=K.clamp(x[o+5]);if(u<.006)continue;const h=K.clamp(x[o+6]),P=eck(x,o),t=K.css(K.mix(C.b,C.a,h)),e=K.clamp((u-.93)/.07);g.strokeStyle=t;g.lineWidth=2.5+1.8*h;zug(g,P,u);
    /* Anteil: dieselbe Bahn, von links her mit Kupfer gefüllt */const fu=K.clamp(x[o+7]),fw=K.clamp(fu*60)/* blendet weich aus, wenn der Anteil geht */;if(fu>.0005){g.strokeStyle=K.css(C.a,u);g.lineWidth=2.5+4.5*fw;const p=zug(g,P,fu,1);g.fillStyle=K.css(C.a,u);g.beginPath();g.arc(p[0],p[1],13*fw,0,7);g.fill()}
    if(e>.01){const[X,Y]=P[0];g.fillStyle=K.css(K.mix(C.g,C.a,Math.max(h,fw)));g.strokeStyle=K.css(K.mix(C.b,C.a,Math.max(h,fw)));g.lineWidth=2.5+h;g.beginPath();g.arc(X,Y,11*e,0,7);g.fill();g.stroke()}}
  const al=K.clamp(x[F.c+4]);if(al>.01){const[X,Y,w,h]=[0,1,2,3].map(m=>x[F.c+m]);g.globalAlpha=al;g.fillStyle=K.css(C.c);g.strokeStyle=K.css(C.b);g.lineWidth=2.5;g.beginPath();g.roundRect(X,Y,w,h,14);g.fill();g.stroke();g.fillStyle=K.css(C.b);g.beginPath();g.arc(X+32,Y+32,6,0,7);g.fill();g.globalAlpha=1}
  BK.jeder(S.f,(X,Y,l,h)=>{g.globalAlpha=K.clamp(l/20);g.strokeStyle=g.fillStyle=K.css(K.mix(C.b,C.a,h));g.lineWidth=5+2*h;g.beginPath();g.moveTo(X,Y);g.lineTo(X+l,Y);g.stroke();g.beginPath();g.arc(X+l,Y,Math.min(12,l),0,7);g.fill()},.3);g.globalAlpha=1}
return{zahl:'blend',grund:true,setup:()=>({}),slide:DESIGN.bau(SL,{src:{x:130,y:990,w:900},tag:{x:130,y:56,w:900}}),end:()=>({st:[{a:'frei'}]}),
layer:()=>({screen:true,init:()=>({f:DESIGN.feder(NF,5.8)}),show(st,S,id,L,i,k,dir,first){aim(S,i,k,false);return 2},update(st,S,id,L,s,t,T,dt){S.f.step(dt)},paint:malen,stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){return{...DESIGN.weg({in:{x:18,y:0,d:540},out:{d:240},leave:{d:240},base:280}),still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
