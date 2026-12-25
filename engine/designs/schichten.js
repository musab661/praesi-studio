/* ===== Design "schichten": neuronales Netz aus Ein- und Ausgabe =====
   Durchgehendes Element sind Schichten aus Knoten, jede mit jeder verbunden. Auf Textfolien gehört zu jeder Zeile eine Schicht auf gleicher Höhe.
   Jeder Klick schickt das Signal eine Schicht weiter. Beim Folienwechsel ordnen sich dieselben Knoten neu: senkrecht neben den Zeilen, waagerecht unter Titel und Zahl, als Entscheidung beim Vergleich. */
DESIGN.add('schichten',(()=>{
const LS=8,JE=4,N=LS*JE,BN=8,F={x:0,y:N,a:N*2,v:N*3,s:N*4,e:N*4+1,sa:N*4+2,w:N*4+3,/* je Schicht: über welchen Knoten der Weg läuft, gleitet beim Wechsel */b:N*4+3+LS},BK=DESIGN.balken(F.b,BN,.3),NF=F.b+BK.z,ANZ=[3,4,4,3,4,4,3,4],WEG_=[1,2,1,2,2,1,0,2];
const X=860,W=930,SL=DESIGN.grund({x:X,w:W,title:{x:130,y:130,w:1500,h:330,va:'b',max:128,sub:{x:130,y:490,w:1300,h:80}},head:{x:X,y:110,w:W,h:130,va:'m',max:72},rows:{x:X,w:W,y:280,h:680,row:132,max:50},
  num:{x:X,y:240,w:W,h:300,max:240},lab:{x:X,y:580,w:W,h:240},big:{x:130,y:120,w:1500,h:470,va:'b',max:120},quote:{x:130,y:110,w:1500,h:400},author:{x:130,y:545,w:1100,h:70},ask:{x:130,y:120,w:1500,h:250},answer:{x:130,y:400,w:1500,h:190},
  vs:{y:560,ph:380,head:{x:130,w:1500},c:[{x:130,w:760},{x:1030,w:760}]},cards:'zeilen',chart:{x:X,w:W,y:280,h:680,dir:'h'},img:{x:130,y:130,w:640,h:820}});
const KOPF=new Set(['title','big','zitat','frage']);
/* Lagen: wie viele Schichten, wie viele Knoten je Schicht, wo */
const saeule=(m,Y,o={})=>({m,n:l=>l===m-1&&m>1&&!o.gleich?2:ANZ[l],ort:(l,j,n)=>[430+(j-(n-1)/2)*(o.dx||148),Y[l]]}),band=(m,y,h)=>({m,n:l=>l===m-1?2:ANZ[l],ort:(l,j,n)=>[142+l*(1636/(m-1)),y+(j-(n-1)/2)*h]});
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,put=(n,v,d)=>now?f.set(n,v):f.to(n,v,d),neuF=S.i!==i;S.i=i;let L=null,seite=-1,sig=-1,ed=1,voll=null;
  if(q.a==='title'){L=band(6,810,80);sig=0}else if(KOPF.has(q.a)){L=band(q.a==='frage'?5:6,810,78);sig=q.a==='frage'?(q.k?4:0):5}
  else if((q.a==='text'||q.a==='karten')&&q.m){L=saeule(q.m,q.Y);sig=q.alle?-1:q.k}
  else if(q.a==='chart'&&q.m){L=saeule(q.m,q.Y,{gleich:1})}
  else if(q.a==='anteil'){L={m:5,n:()=>4,ort:(l,j)=>[430+(j-1.5)*148,244+l*148]};ed=0;voll=q.p*20}
  else if(q.a==='vs'){L={m:2,n:l=>l?2:1,ort:(l,j)=>l?[j?1046:146,400]:[596,290]};sig=q.k?1:0;seite=q.k===2?1:0}
  else if(q.a==='zahl'||q.a==='text')L=saeule(5,[260,400,540,680,820]),sig=q.a==='zahl'?4:-1;
  const neuAlles=!now;for(let l=0;l<LS;l++){const n=L&&l<L.m?L.n(l):0;for(let j=0;j<JE;j++){const o=l*JE+j,an=j<n,p=an?L.ort(l,j,n):null;if(an){if(neuAlles&&f.x[F.a+o]<.03&&!f.z[F.a+o]){f.set(F.x+o,p[0]);f.set(F.y+o,p[1])}else{put(F.x+o,p[0]);put(F.y+o,p[1])}}put(F.a+o,an?1:0);
      put(F.v+o,voll!=null?K.clamp(voll-o):0)}}
  S.M=L?L.m:S.M||0;S.cnt=L?Array.from({length:L.m},(_,l)=>L.n(l)):S.cnt||[];if(L)for(let l=0;l<L.m;l++){const w=seite>=0?(l?seite:0):Math.min(WEG_[l],L.n(l)-1);if(now||f.x[F.sa]<.03||f.x[F.s]<l-.9)f.set(F.w+l,w);else put(F.w+l,w)}
  if(sig>=0&&!now&&f.x[F.sa]<.03)f.set(F.s,Math.max(0,sig-(q.k?1:0)));put(F.s,Math.max(0,sig));put(F.sa,sig>=0?1:0);put(F.e,ed);
  BK.ziel(f,q,now,neuF)}
/* Ort des Wegs in Schicht l, auch zwischen zwei Knoten */const wegP=(x,l,pt)=>{const w=x[F.w+l],a=Math.floor(w+1e-6),b=Math.min(JE-1,a+1),u=K.clamp(w-a),p=pt(l,a),q=pt(l,b);return u<.001?p:p.map((v,m)=>v+(q[m]-v)*u)};
function malen(g,S){const x=S.f.x,C=S.C||(S.C={l:DESIGN.col('--linie'),r:DESIGN.col('--rand'),s:DESIGN.col('--spur'),a:DESIGN.col('--accent'),b:DESIGN.col('--bg')}),pt=(l,j)=>[x[F.x+l*JE+j],x[F.y+l*JE+j],K.clamp(x[F.a+l*JE+j])];
  const ed=K.clamp(x[F.e]);if(ed>.01){g.lineWidth=1.8;for(let l=0;l<LS-1;l++)for(let a=0;a<JE;a++){const p=pt(l,a);if(p[2]<.02)continue;for(let b=0;b<JE;b++){const q=pt(l+1,b),al=p[2]*q[2]*ed;if(al<.02)continue;g.strokeStyle=K.css(C.l,al);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}}}
  /* Weg des Signals: von Schicht zu Schicht, die letzte Strecke in der Akzentfarbe */const sa=K.clamp(x[F.sa]),s=x[F.s],M=S.cnt.length;g.lineCap='round';if(sa>.01)for(let l=0;l<M-1;l++){const u=K.clamp(s-l);if(u<.004)break;const p=wegP(x,l,pt),q=wegP(x,l+1,pt),al=sa*Math.min(p[2],q[2]),h=K.clamp(1-(s-l-1));g.strokeStyle=K.css(K.mix(C.s,C.a,h),al);g.lineWidth=3+1.5*h;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u);g.stroke()}
  for(let l=0;l<LS;l++)for(let j=0;j<JE;j++){const[X,Y,al]=pt(l,j);if(al<.02)continue;const o=l*JE+j,an=sa*(l<M?K.clamp(1-Math.abs(x[F.w+l]-j))*K.clamp((s-l)*4+1):0),ak=K.clamp(1-Math.abs(s-l)*1.2),v=K.clamp(x[F.v+o]),col=K.mix(K.mix(C.b,K.mix(C.s,C.a,ak),an),C.a,v),rd=K.mix(K.mix(C.r,K.mix(C.s,C.a,ak),an),C.a,v),r=16*al;
    g.beginPath();g.arc(X,Y,r,0,7);g.fillStyle=K.css(col);g.fill();g.strokeStyle=K.css(rd,al);g.lineWidth=2.5;g.stroke()}
  BK.jeder(S.f,(X,Y,l,h)=>{g.fillStyle=K.css(K.mix(C.s,C.a,h));g.beginPath();g.roundRect(X,Y-7,l,14,Math.min(7,l/2));g.fill()})}
return{zahl:'blend',grund:true,setup:()=>({}),slide:DESIGN.bau(SL,{src:s=>['big','quote','question','compare'].includes(s.layout)||s.layout==='image'&&(s.fit==='full'||!(s.title||s.text))?{x:130,y:1000,w:900}:{x:X,y:990,w:W},tag:s=>({x:130,y:56,w:900})}),end:()=>({st:[{a:'frei'}]}),
layer:()=>({screen:true,init:()=>({f:DESIGN.feder(NF,5.4),cnt:[],M:0}),show(st,S,id,L,i,k,dir,first){aim(S,i,k,false);return 2.1},update(st,S,id,L,s,t,T,dt){S.f.step(dt)},paint:malen,stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){return{...DESIGN.weg({in:{y:-14,d:560},out:{d:240},leave:{y:10,d:260},base:300}),still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
