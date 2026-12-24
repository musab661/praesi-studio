/* ===== Design "netz": wenige Punkte, feine Linien =====
   Durchgehendes Element ist ein kleines Netz neben dem Text. Jeder Klick knüpft genau eine Verbindung: Die Linie wächst vom letzten Punkt zum nächsten, der leuchtet auf.
   Beim Folienwechsel sind es dieselben Punkte, sie rücken nur an andere Plätze: zu einer Strecke für einen Anteil, unter die Säulen, neben Frage und Antwort. */
DESIGN.add('netz',(()=>{
const N=8,BN=8,F={x:0,y:N,g:N*2,h:N*3,ch:N*4,b:N*4+1,st:N*4+1+BN*3,l:N*4+2+BN*3/* wie weit die Linie zu diesem Punkt gewachsen ist; beim Verschwinden bleibt sie stehen und verblasst */},NF=F.l+N;
/* Eine Anordnung ohne Kreuzungen (0 bis 1), je Folie gespiegelt oder gekippt. Die ersten Paare sind die Kette, die übrigen Linien kommen mit ihrem Punkt mit */
const LAGE=[[.04,.34],[.32,.05],[.60,.28],[.26,.62],[.46,.95],[.82,.60],[1,.24],[.90,.98]],PAAR=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[0,3],[2,5]];
const dreh=[(u,v)=>[u,v],(u,v)=>[1-u,v],(u,v)=>[v,u],(u,v)=>[1-v,1-u]];
const SL=DESIGN.grund({x:130,w:960,title:{x:130,y:250,w:930,h:380,va:'b',max:118,sub:{x:130,y:662,w:930,h:120}},head:{x:130,y:120,w:1000,h:120,va:'m',max:70},rows:{x:130,w:980,y:300,h:640,row:112},
  num:{x:130,y:210,w:900,h:300,max:240},lab:{x:130,y:660,w:900,h:200},big:{x:130,y:180,w:1080,h:720},quote:{x:130,y:170,w:1080,h:500},author:{x:130,y:712,w:900,h:120},ask:{x:130,y:170,w:900,h:330},answer:{x:130,y:640,w:900,h:260},
  vs:{y:470,ph:440,c:[{x:130,w:720},{x:1030,w:720}]},cards:'spalten',sp:{x:130,w:1660,y:420},chart:{x:130,w:1660,y:270,h:690,dir:'v'},img:{x:1000,y:150,w:790,h:780},imgt:{x:130,w:760}});
const platz=(q,i,m)=>{const f=dreh[i%4],w=m?620:560,h=m?700:640,x=1240,y=(1080-h)/2;return LAGE.map(([u,v])=>{const[a,b]=f(u,v);return[x+a*w,y+b*h]})};
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,put=(n,v,d)=>now?f.set(n,v):f.to(n,v,d),neuF=S.i!==i;S.i=i;let P=platz(q,i,q.a==='title'),da=0,ak=-1,kette=0,strich=0/* Frage: beide Punkte stehen da, die Verbindung kommt erst mit der Antwort */,B=[];
  if(q.a==='title'){da=8}else if(q.a==='text'){da=q.m?Math.min(8,q.k+2):5;ak=q.m&&!q.alle?da-1:-1}else if(q.a==='zahl')da=6;else if(q.a==='big'||q.a==='zitat'){da=4;P=P.map(([x,y])=>[x+90,y])}
  else if(q.a==='anteil'){P=[[136,590],[136+Math.max(.004,q.p)*1650,590],[1786,590]];da=3;ak=1;kette=1}
  else if(q.a==='frage'){P=[[1330,340],[1610,700]];da=2;ak=q.k?1:-1;kette=1;strich=q.k?0:1}
  else if(q.a==='vs'){P=[[142,300],[1042,300]];da=2;ak=q.k-1;kette=1}
  else if(q.a==='karten'&&q.P.length){P=q.P.map(([x,y])=>[x+12,y]);da=q.k+1;ak=q.alle?-1:q.k;kette=1}else if(q.a==='karten'){da=Math.min(8,q.k+2);ak=q.alle?-1:da-1}
  else if(q.a==='chart')B=q.B;
  for(let j=0;j<N;j++){const an=j<da;if(an){const neu=!now&&f.x[F.g+j]<.03&&!f.z[F.g+j];if(neu){f.set(F.l+j,0);f.set(F.x+j,P[j][0]);f.set(F.y+j,P[j][1])}else{put(F.x+j,P[j][0]);put(F.y+j,P[j][1])}}put(F.g+j,an?1:0);if(an)put(F.l+j,1);put(F.h+j,j===ak?1:0)}
  put(F.ch,kette);put(F.st,strich);S.hl=q.hl;for(let j=0;j<BN;j++){const b=B[j],o=F.b+j*3;if(b){if(!now&&f.x[o+2]<2){f.set(o,b.x);f.set(o+1,b.y)}else{put(o,b.x);put(o+1,b.y)}}put(o+2,b?b.l:0,b&&neuF?.28+j*.05:0)}}
function malen(g,S){const x=S.f.x,C=S.C||(S.C={k:DESIGN.col('--knoten'),a:DESIGN.col('--accent'),b:DESIGN.col('--bg')}),ton=h=>K.css(K.mix(C.k,C.a,K.clamp(h))),kr=(X,Y,r)=>{g.beginPath();g.arc(X,Y,Math.max(0,r),0,7);g.fill()};g.lineCap='round';
  PAAR.forEach(([a,b],m)=>{const ex=m>6?1-K.clamp(x[F.ch]):1,v=K.clamp(x[F.l+b])*(1-K.clamp(x[F.st])),da=Math.min(1,K.clamp(x[F.g+b])*1.5)*K.clamp(x[F.g+a]),h=m>6?0:x[F.h+b];if(v*ex*da<.01)return;g.globalAlpha=ex*da;g.strokeStyle=ton(h);g.lineWidth=2.5+1.5*K.clamp(h);const X=x[F.x+a],Y=x[F.y+a];g.beginPath();g.moveTo(X,Y);g.lineTo(X+(x[F.x+b]-X)*v,Y+(x[F.y+b]-Y)*v);g.stroke()});g.globalAlpha=1;
  for(let j=0;j<N;j++){const v=x[F.g+j],h=K.clamp(x[F.h+j]);if(v<.02)continue;const X=x[F.x+j],Y=x[F.y+j],r=(12+2*h)*Math.min(1,v*1.05);g.fillStyle=ton(h);kr(X,Y,r);if(h>.01){g.globalAlpha=.5*h;g.strokeStyle=ton(1);g.lineWidth=2;g.beginPath();g.arc(X,Y,16+11*h,0,7);g.stroke();g.globalAlpha=1}}
  for(let j=0;j<BN;j++){const o=F.b+j*3,l=x[o+2];if(l<1.5)continue;const t=ton(S.hl===j?1:0);g.strokeStyle=g.fillStyle=t;g.lineWidth=S.hl===j?5:3.5;g.beginPath();g.moveTo(x[o],x[o+1]);g.lineTo(x[o],x[o+1]-l);g.stroke();kr(x[o],x[o+1]-l,Math.min(14,l))}}
return{zahl:'blend',grund:true,setup:()=>({}),slide:DESIGN.bau(SL,{src:{x:130,y:990,w:900},tag:{x:130,y:56,w:900}}),end:()=>({st:[{a:'frei'}]}),
layer:()=>({screen:true,init:()=>({f:DESIGN.feder(NF,5.6)}),show(st,S,id,L,i,k,dir,first){aim(S,i,k,false);return 2},update(st,S,id,L,s,t,T,dt){S.f.step(dt)},paint:malen,stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){return{...DESIGN.weg({in:{y:14,d:560},out:{d:240},leave:{d:260},base:260}),still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
