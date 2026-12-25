/* ===== Design "comic": jede Folie ist eine Comicseite =====
   Durchgehendes Element sind die Panels: schräg geschnittene Kästen mit dickem Rand. Von Folie zu Folie schneidet sich die Seite neu zu, dieselben Panels wandern, wachsen und teilen sich.
   Jeder Klick ist das nächste Panel. Zahlen sitzen in einer Explosion, Zitate in der Sprechblase, Säulen sind Panels, ein Anteil schneidet die Seite im richtigen Verhältnis. */
DESIGN.add('comic',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,NP=9,PF=12,XT=NP*PF,F={st:XT,sx:XT+1,sy:XT+2,bl:XT+3,b:XT+4/* 4 Werte: x y w h */,zx:XT+8,zy:XT+9,fr:XT+10,dr:XT+11,ra:XT+12},NF=XT+13,G=24,L0=40,T0=40,R0=1880,B0=1040;let X_={},ruhig=true;
const FARBE={g:[255,210,63],b:[92,200,226],w:[255,255,255],r:[232,56,66],p:[255,157,176],n:[205,232,120],x:[226,226,222],z:[246,246,243]},
/* Ruhige Fassung ("wild": false im Deck): weiße Panels, nur das aktuelle ist hell getönt. Sonst gelten die vollen Farben oben */
RUHE={w:[255,255,255],x:[250,248,243],z:[250,248,243],g:[253,236,190],b:[255,255,255],p:[255,255,255],n:[255,255,255],r:[253,236,190]},farbe=f=>(ruhig?RUHE:FARBE)[f],
/* Farbe von Panel j, wenn Panel k an der Reihe ist: ruhig ist nur das aktuelle getönt */
ton=(bunt,j,k)=>ruhig?(j===k?'g':'w'):bunt;
/* Noch leeres Panel: blass und etwas kleiner, damit man die ganze Seite schon ahnt */
const leer=z=>{const[a,b]=[(z.q[0]+z.q[2]+z.q[4]+z.q[6])/4,(z.q[1]+z.q[3]+z.q[5]+z.q[7])/4];return[{q:z.q.map((v,m)=>v+Math.sign((m%2?b:a)-v)*12)},'z']};
const rnd=seed=>{let a=(seed*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* ---------- Seitenaufteilung ----------
   seite([{h: Anteil, c: [Anteile]}, …], Nummer) → Zellen {q: vier Ecken, t: Platz für Text}. Trennlinien stehen leicht schräg, jede Folie etwas anders */
function seite(rows,i,o){o=o||{};const r=rnd(i*7+3),x0=o.x0??L0,x1=o.x1??R0,y0=o.y0??T0,y1=o.y1??B0,H=rows.reduce((a,q)=>a+q.h,0),Y=[y0];rows.forEach(q=>Y.push(Y[Y.length-1]+(y1-y0)*q.h/H));const tilt=Y.map((_,j)=>j&&j<rows.length?(r()<.5?-1:1)*(12+r()*16)*(ruhig?.3:1):0),yy=(j,x)=>Y[j]+tilt[j]*(x-960)/960,out=[];
  rows.forEach((q,j)=>{const S=q.c.reduce((a,b)=>a+b,0),X=[x0];q.c.forEach(c=>X.push(X[X.length-1]+(x1-x0)*c/S));const sl=X.map((_,m)=>m&&m<q.c.length?(q.s??(r()<.5?-1:1)*(22+r()*30)*(ruhig?.55:1)):0),xx=(m,u)=>X[m]+sl[m]*(1-2*u);
    q.c.forEach((_,m)=>{const gl=m?G/2:0,gr=m<q.c.length-1?G/2:0,gt=j?G/2:0,gb=j<rows.length-1?G/2:0,a=xx(m,0)+gl,b=xx(m+1,0)-gr,c=xx(m+1,1)-gr,d=xx(m,1)+gl,Q=[a,yy(j,a)+gt,b,yy(j,b)+gt,c,yy(j+1,c)-gb,d,yy(j+1,d)-gb];out.push(zelle(Q))})});return out}
const zelle=Q=>{const x=Math.max(Q[0],Q[6])+38,X=Math.min(Q[2],Q[4])-38,y=Math.max(Q[1],Q[3])+30,Y=Math.min(Q[5],Q[7])-30;return{q:Q,t:{x:Math.round(x),y:Math.round(y),w:Math.round(X-x),h:Math.round(Y-y)}}};
const eck=(x,y,w,h)=>zelle([x,y,x+w,y,x+w,y+h,x,y+h]);
const TEIL={1:[{h:1,c:[1]}],2:[{h:1,c:[1.1,1]}],3:[{h:1,c:[1.2,1]},{h:1,c:[1]}],4:[{h:1,c:[1.25,1]},{h:1,c:[1,1.25]}],5:[{h:1,c:[1,1.15]},{h:1,c:[1.1,1,1.05]}],6:[{h:1,c:[1.1,1,1.15]},{h:1,c:[1,1.2,1]}],7:[{h:1,c:[1.1,1,1.1]},{h:1,c:[1,1,1.05,1]}],8:[{h:1,c:[1.1,1,1.1,1]},{h:1,c:[1,1.1,1,1.1]}]};
/* ---------- Text ---------- */
const b=(t,o)=>box({x:t.x,y:t.y,w:t.w,h:t.h,...o});
/* Erzählkasten: gelber Zettel mit Rand, so groß wie sein Text */
const kap=(v,o)=>v==null||v===''?'':box({html:el(o.tag||'p',v,'t kp'+(o.f?' '+o.f:'')),max:50,min:26,...o});
const titelzeile=(s,i)=>s.title?{h:kap(s.title,{x:ruhig?80:L0+18,y:ruhig?44:22,w:1500,h:96,va:'m',max:ruhig?68:62,min:32,tag:'h2',dl:0,k:'laut'}),y0:ruhig?170:140}:{h:'',y0:T0};
const src=(s,re)=>s.src||s.credit?box({k:'d-src',html:`<p class="t"><span>${plain(s.src||s.credit)}</span></p>`,x:re?1080:78,al:re?'r':'l',y:1002,w:760,h:34,max:23,min:17,dl:200}):'';
const REIH=[['g','b','w','p','n','w'],['b','w','g','n','w','p'],['w','p','b','g','w','n']];
const SL={
/* Ruhig sitzt der Titel in einer Sprechblase, das Raster füllt nur die freie Ecke daneben */
title:(s,n,i)=>ruhig?{h:b({x:380,y:s.sub?230:200,w:1160,h:s.sub?320:460},{v:s.title,al:'c',va:'m',max:150,min:56,tag:n?'h2':'h1',k:'wucht',dl:120})+kap(s.sub,{al:'c',x:430,y:575,w:1060,h:80,va:'m',max:46,min:26,dl:280}),k:stepsIn(s.title,s.sub),d:[{p:[[eck(L0,T0,1840,1000),'g']],ra:1,bl:1,b:[960,435,1500,640],zx:620,zy:930}]}:({h:b({x:130,y:s.sub?170:150,w:1660,h:s.sub?600:780},{v:s.title,al:'c',va:'m',max:ruhig?168:n?240:280,min:ruhig?64:80,tag:n?'h2':'h1',k:'wucht',dl:120})+kap(s.sub,{al:'c',x:260,y:800,w:1400,h:150,va:'m',max:56,min:28,dl:320}),k:stepsIn(s.title,s.sub),d:[{p:[[eck(L0,T0,1840,1000),n?'b':'g']],ra:ruhig?0:1}]}),
text(s,n,i){const P=list(s.points),rev=s.build!=='none',m=P.length;if(!m){const Z=seite([{h:1,c:[1,1.7]}],i);return{h:b(Z[0].t,{v:s.title,va:'m',max:130,min:40,tag:'h2',k:'laut'})+b(Z[1].t,{v:s.text,va:'m',max:78,min:32,dl:120}),k:stepsIn(s.title,s.text),d:[{p:[[Z[0],ruhig?'g':['b','g','p'][n%3]],[Z[1],'w']]}]}}
  const T=titelzeile(s,i),ex=s.text?1:0,N=Math.min(8,m+ex),Z=seite(TEIL[N],i,{y0:T.y0}),C=REIH[n%3];return{h:T.h+(ex?b(Z[0].t,{v:s.text,va:'m',max:56,min:26,dl:60}):'')+P.slice(0,8-ex).map((p,j)=>b(Z[j+ex].t,{v:p,al:'c',va:'m',max:ruhig?56:92,min:28,g:'pk',k:'satz',step:rev?j:null,dl:rev?j?140:200:160+j*110})).join(''),k:Math.max(rev?m-1:0,stepsIn(s.title,s.text,P)),d:Array.from({length:rev?m:1},(_,k)=>({p:Z.map((z,j)=>rev&&j>ex+k?leer(z):[z,ex&&!j?'w':ton(C[(j-ex)%6],j-ex,rev?k:-1)])}))}},
number(s,n,i){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L?titelzeile(s,i):{h:'',y0:T0};
  /* Anteil: Die Seite wird genau in diesem Verhältnis geschnitten */
  if(q){const y0=T.y0,Z=p=>{const W=1840*K.clamp(p/100,.02,.98),x=L0+W,s_=Math.min(40,W*.3,(1840-W)*.3);return[zelle([L0,y0,x+s_-G/2,y0,x-s_-G/2,B0,L0,B0]),zelle([x+s_+G/2,y0,R0,y0,R0,B0,x-s_+G/2,B0])]};
    return{h:T.h+box({v,x:90,y:y0+60,w:900,h:430,va:'m',max:ruhig?300:360,min:110,k:'wucht',dl:160})+kap(L,{x:90,y:760,w:1100,h:200,va:'b',max:60,min:28,dl:280}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({p:Z(p).map((z,j)=>[z,j?'w':'r'])}))}}
  return{h:T.h+box({v,al:'c',x:430,y:300,w:1060,h:360,va:'m',max:300,min:90,k:'wucht',dl:140})+kap(L,{al:'c',x:260,y:850,w:1400,h:150,va:'m',max:58,min:28,dl:260}),k:stepsIn(v,L),d:[{p:[[eck(L0,T.y0,1840,B0-T.y0),['b','n','p'][n%3]]],st:1,sx:960,sy:480}]}},
big:(s,n)=>({h:b({x:150,y:120,w:1620,h:840},{v:s.text||s.title,al:'c',va:'m',max:ruhig?150:220,min:ruhig?56:64,k:'wucht',dl:100}),k:stepsIn(s.text||s.title),d:[{p:[[eck(L0,T0,1840,1000),ruhig?'g':['r','b'][n%2]]],ra:ruhig?0:1}]}),
quote(s,n){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,al:'c',x:330,y:170,w:1260,h:470,va:'m',max:96,min:34,k:'satz',dl:180})+kap(s.author,{x:760,y:880,w:1040,h:110,va:'m',al:'r',max:58,min:28,dl:320}),k:t.steps,d:[{p:[[eck(L0,T0,1840,1000),['b','g'][n%2]]],bl:1,b:[960,405,1520,620],zx:560,zy:930}]}},
question(s,n,i){const a=!!s.answer,Z=a?seite([{h:1,c:[1.15,1]}],i):[eck(L0,T0,1840,1000)],V=eck(L0,T0,1840,1000);return{h:b(a?Z[0].t:{x:120,y:120,w:1160,h:840},{v:s.question||s.title,va:'m',max:150,min:46,tag:'h2',k:'laut'})+(a?b(Z[1].t,{v:s.answer,al:'c',va:'m',max:104,min:34,step:1,k:'satz',dl:180}):''),k:a?1:0,d:a?[{p:[[V,'g']],fr:1},{p:[[Z[0],'g'],[Z[1],'w']],fr:0}]:[{p:[[V,'g']],fr:1}]}},
compare(s,n,i){const foc=s.build!=='none',T=titelzeile(s,i),y0=T.y0,Z=sh=>seite([{h:1,c:[920+sh,920-sh],s:36}],i,{y0}),M=Z(0),side=(c,z,j)=>{c=c||{};const P=list(c.points),t=z.t,x=t.x+(j===2?70:0),w=t.w-70,h=P.length?Math.min(130,(t.h-190-(c.text?150:0))/P.length):0;return`<div class="foc" data-foc="${j}" data-foc-o=".5">`+box({v:c.head,x,y:t.y,w,h:140,va:'m',max:110,min:40,g:'vk',k:'laut',dl:80})+(c.text?box({v:c.text,x,y:t.y+160,w,h:P.length?140:t.h-170,max:52,min:26,g:'vt',dl:140}):'')+P.map((p,m)=>box({v:p,x,y:Math.round(t.y+(c.text?310:165)+m*h),w,h:Math.round(h-14),va:'m',max:62,min:26,g:'vp',dl:160+m*60})).join('')+'</div>'};
  return{h:T.h+side(s.left,M[0],1)+side(s.right,M[1],2),k:foc?2:0,d:(foc?[0,70,-70]:[0]).map((sh,k)=>({p:Z(sh).map((z,j)=>[z,ruhig?(k===j+1?'g':'w'):k&&k!==j+1?'x':j?'b':'g'])}))}},
cards(s,n,i){const C=list(s.cards).slice(0,8).map(c=>typeof c==='string'?{head:c}:c),m=C.length,all=s.build==='all',T=titelzeile(s,i),Z=seite(TEIL[m]||TEIL[1],i,{y0:T.y0}),F_=REIH[(n+1)%3];
  return{h:T.h+C.map((c,j)=>{const t=Z[j].t,h=c.text?Math.min(130,t.h*.42):t.h;return`<div class="foc"${all?'':` data-step="${j}"`} data-in="${all?140+j*110:j?120:180}">`+box({v:c.head,x:t.x,y:t.y,w:t.w,h:Math.round(h),va:c.text?'t':'m',al:c.text?'l':'c',max:ruhig?64:104,min:32,g:'kk',k:'laut',dl:0})+box({v:c.text,x:t.x,y:Math.round(t.y+h+8),w:t.w,h:Math.round(t.h-h-8),max:ruhig?44:54,min:24,g:'kt',dl:0})+'</div>'}).join(''),k:all?0:m-1,d:Array.from({length:all?1:m},(_,k)=>({p:Z.map((z,j)=>!all&&j>k?leer(z):[z,ton(F_[j%6],j,all?-1:k)])}))}},
/* Säulen sind Panels: Höhe = Wert, oben gerade, damit man sie vergleichen kann */
chart(s,n,i){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n,i);const Q=DESIGN.bars(s,NP),m=Q.n,T=titelzeile(s,i),W=1840/m,Y=930,H=Y-T.y0-130,x=j=>L0+W*j+Math.min(26,W*.07),w=W-2*Math.min(26,W*.07),h=Q.B.findIndex(b=>b.hl),hh=(j,k)=>H*Math.max(0,Q.at(j,k))/Q.max;
  return{h:T.h+Q.B.map((e,j)=>box({v:e.label,al:'c',x:Math.round(x(j)-8),y:Y+14,w:Math.round(w+16),h:84,va:'m',max:50,min:24,g:'cl',k:'satz',dl:140+j*50})+`<div class="wert" data-ty0="${Y-120}" data-bd="${180+j*50}" data-ty="${Array.from({length:Q.K},(_,k)=>Math.round(Y-hh(j,k)-112)).join(',')}">${box({v:Q.text(j),al:'c',x:Math.round(x(j)-10),y:0,w:Math.round(w+20),h:100,va:'b',max:96,min:32,g:'cw',k:'laut'+(j===h?' rot':''),dl:220+j*50})}</div>`).join(''),k:Q.K-1,d:Array.from({length:Q.K},(_,k)=>({p:Q.B.map((_,j)=>[eck(x(j),Y-Math.max(8,hh(j,k)),w,Math.max(8,hh(j,k))),j===h?'r':ruhig?'w':h<0?REIH[0][j%2]:'b'])}))}},
image(s,n,i){const im=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full'||!t;DESIGN.photo(im);X_.ph=(X_.ph||0)+1;
  if(full)return{h:kap(s.title,{x:80,y:s.text?770:850,w:1500,h:130,va:'b',max:92,min:36,tag:'h2',k:'laut',dl:240})+kap(s.text,{x:80,y:912,w:1400,h:86,va:'m',max:48,min:26,f:'weiss',dl:340}),k:stepsIn(s.title,s.text),d:[{p:[[eck(L0,T0,1840,1000),'w',im]]}],re:1};
  const li=n%2,Z=seite([{h:1,c:li?[1.65,1]:[1,1.65]}],i),a=Z[li?1:0],f=Z[li?0:1],A=zelle([...a.q]),h=Math.round(a.t.h*.42);return{h:b({...a.t,h},{v:s.title,va:'t',max:120,min:38,tag:'h2',k:'laut'})+b({...a.t,y:a.t.y+h+20,h:a.t.h-h-20},{v:s.text,va:'b',max:56,min:27,dl:120}),k:stepsIn(s.title,s.text),d:[{p:li?[[f,'w',im],[A,'g']]:[[A,'g'],[f,'w',im]]}],re:!li}},
custom:s=>({h:s.html||'',k:s.steps||0,d:[{p:[[eck(L0,T0,1840,1000),'w']]}]})};
SL.figure=SL.stage=(s,n,i)=>s.text&&!s.title?SL.big(s,n):SL.text(s,n,i);
/* ---------- Ziele ---------- */
const mitte=q=>[(q[0]+q[2]+q[4]+q[6])/4,(q[1]+q[3]+q[5]+q[7])/4];
/* Foto in einem Panel wechseln: Das alte blendet aus, während das neue kommt */
const foto=(S,j,ph,now)=>{if(S.qh[j]===ph&&ph&&!now){/* zurück zum eben gezeigten */const a=S.qa[j];S.qh[j]=S.ph[j];S.qa[j]=S.pa[j];S.ph[j]=ph;S.pa[j]=a;return}if(S.ph[j]&&!now){S.qh[j]=S.ph[j];S.qa[j]=S.pa[j]}else S.qh[j]=null;S.ph[j]=ph;S.pa[j]=now?1:0};
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,put=(n,v,d)=>now?f.set(n,v):f.to(n,v,d),P=q.p||[];S.i=i;S.k=k;
  for(let j=0;j<NP;j++){const o=j*PF,p=P[j];if(p){const z=p[0].q,c=farbe(p[1]),aus=!S.an[j];/* Neues Panel klappt aus seiner Mitte auf */if(aus&&!now){const[a,b]=mitte(z);for(let m=0;m<4;m++){f.set(o+m*2,a+(z[m*2]-a)*.05);f.set(o+m*2+1,b)}for(let m=0;m<3;m++)f.set(o+8+m,c[m]);f.set(o+11,p[1]==='z'?.16:1)}
      for(let m=0;m<8;m++)put(o+m,z[m],aus&&!k?j*.05:0);for(let m=0;m<3;m++)put(o+8+m,c[m]);put(o+11,p[1]==='z'?.16:1);S.an[j]=1;const ph=p[2]||null;if(ph!==S.ph[j])foto(S,j,ph,now)}
    else{if(S.an[j]){const z=Array.from({length:8},(_,m)=>f.z[o+m]),[a,b]=mitte(z);for(let m=0;m<4;m++){put(o+m*2,a+(z[m*2]-a)*.03);put(o+m*2+1,b)}}S.an[j]=0;if(S.ph[j])foto(S,j,null,now)}}
  const neu=(n,v)=>{if(f.x[n]<.02&&!now)return true};put(F.st,q.st||0,q.st?.12:0);if(q.st){f.x[F.st]<.02?(f.set(F.sx,q.sx),f.set(F.sy,q.sy)):(put(F.sx,q.sx),put(F.sy,q.sy))}
  put(F.bl,q.bl||0,q.bl?.12:0);if(q.b){const L=[...q.b,q.zx,q.zy],I=[F.b,F.b+1,F.b+2,F.b+3,F.zx,F.zy];L.forEach((v,m)=>f.x[F.bl]<.02?f.set(I[m],v):put(I[m],v))}put(F.fr,q.fr||0);put(F.ra,q.ra||0);put(F.dr,i*.35)}
/* ---------- Zeichnen ---------- */
let RA=null;/* Rasterpunkte, die nach unten rechts größer werden */const raster=()=>{if(RA)return RA;const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');g.fillStyle='rgba(16,16,20,.13)';g.beginPath();for(let y=0,m=0;y<1100;y+=15,m++)for(let x=m%2*15;x<1940;x+=30){const r=9.5*K.clamp((x*.45+y*1.1-520)/1300);if(r>.8){g.moveTo(x+r,y);g.arc(x,y,r,0,7)}}g.fill();return RA=c};
const stern=(()=>{const r=rnd(12);return Array.from({length:36},(_,j)=>j%2?.70+r()*.06:.94+r()*.16)})();
const weg=(g,Q)=>{g.beginPath();g.moveTo(Q[0],Q[1]);g.lineTo(Q[2],Q[3]);g.lineTo(Q[4],Q[5]);g.lineTo(Q[6],Q[7]);g.closePath()};
function malen(g,S){const x=S.f.x,I=S.C.i;g.fillStyle=K.css(S.C.bg);g.fillRect(0,0,1920,1080);g.lineJoin='miter';g.miterLimit=6;
  for(let j=0;j<NP;j++){const o=j*PF,Q=Array.from({length:8},(_,m)=>x[o+m]),w=Math.max(Math.abs(Q[2]-Q[0]),Math.abs(Q[4]-Q[6])),h=Math.max(Math.abs(Q[7]-Q[1]),Math.abs(Q[5]-Q[3]));if(w<6||h<6)continue;if(!S.an[j]&&w<130)continue;
    const c=[x[o+8],x[o+9],x[o+10]].map(v=>Math.max(0,Math.min(255,v)));g.save();weg(g,Q);g.fillStyle=K.css(c);g.fill();g.clip();
    const ra=K.clamp(x[F.ra]);if(!ruhig&&!j&&ra>.004){/* Strahlen hinter dem Titel */g.fillStyle=`rgba(255,255,255,${(.34*ra).toFixed(3)})`;g.beginPath();for(let m=0;m<18;m++){const a=x[F.dr]+m/18*Math.PI*2,b=a+Math.PI/18;g.moveTo(960,540);g.lineTo(960+Math.cos(a)*1400,540+Math.sin(a)*1400);g.lineTo(960+Math.cos(b)*1400,540+Math.sin(b)*1400);g.closePath()}g.fill()}
    const wei=ruhig?j||ra<.004:c[0]+c[1]+c[2]>764;if(!wei&&x[o+11]>.2){g.globalAlpha=K.clamp((x[o+11]-.2)*1.4)*(ruhig?.7*ra:K.clamp((765-c[0]-c[1]-c[2])/90));g.drawImage(raster(),0,0);g.globalAlpha=1}
    for(const[h,al]of[[S.qh[j],S.qa[j]],[S.ph[j],S.pa[j]]]){const src=h&&al>0&&DESIGN.photo(h);if(!src||!src.ok)continue;const X0=Math.min(Q[0],Q[6]),Y0=Math.min(Q[1],Q[3]),X1=Math.max(Q[2],Q[4]),Y1=Math.max(Q[5],Q[7]);g.globalAlpha=al>=1?1:al*al*(3-2*al);g.drawImage(src.im,...DESIGN.crop(src,X1-X0,Y1-Y0),X0,Y0,X1-X0,Y1-Y0);g.globalAlpha=1}
    const fr=K.clamp(x[F.fr]);if(!j&&fr>.004){g.globalAlpha=fr;g.font='760px Comic';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(1560,590);g.rotate(.12);g.fillStyle='#fff';g.strokeStyle=K.css(I);g.lineWidth=26;g.lineJoin='round';g.strokeText('?',0,0);g.fillText('?',0,0);g.restore();g.globalAlpha=1}
    g.restore();weg(g,Q);g.strokeStyle=K.css(I,K.clamp(x[o+11]));g.lineWidth=ruhig?4:Math.min(11,w*.12,h*.3+3);g.stroke()}
  /* Explosion */const st=K.clamp(x[F.st]*1);if(st>.01){const pts=(q,dx,dy)=>{g.beginPath();stern.forEach((r,m)=>{const a=m/36*Math.PI*2-.12,X=x[F.sx]+dx+Math.cos(a)*r*720*q,Y=x[F.sy]+dy+Math.sin(a)*r*395*q;m?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath()};if(ruhig){g.fillStyle=K.css(RUHE.g);pts(st*.94,0,0);g.fill();g.lineWidth=4;g.strokeStyle=K.css(I);g.stroke()}else{g.fillStyle=K.css(I);pts(st,14,16);g.fill();g.fillStyle=K.css(FARBE.g);pts(st,0,0);g.fill();g.lineWidth=11;g.strokeStyle=K.css(I);g.stroke();g.fillStyle=K.css(FARBE.r);pts(st*.84,0,0);g.fill()}}
  /* Sprechblase: Körper und Zipfel in einem Zug */const bl=K.clamp(x[F.bl]);if(bl>.01){const cx=x[F.b],cy=x[F.b+1],a=x[F.b+2]/2*bl,h=x[F.b+3]/2*bl,zx=cx+(x[F.zx]-cx)*bl,zy=cy+(x[F.zy]-cy)*bl,t0=2.02,t1=1.74,N=56,e=.62,pt=t=>{const c=Math.cos(t),s=Math.sin(t);return[cx+Math.sign(c)*Math.pow(Math.abs(c),e)*a,cy+Math.sign(s)*Math.pow(Math.abs(s),e)*h]};const form=()=>{g.beginPath();for(let m=0;m<=N;m++){const t=t0+(Math.PI*2-(t0-t1))*m/N,p=pt(t);m?g.lineTo(...p):g.moveTo(...p)}const p=pt(t1),q=pt(t0);g.quadraticCurveTo((p[0]+zx)/2+30,(p[1]+zy)/2+20,zx,zy);g.quadraticCurveTo((q[0]+zx)/2+10,(q[1]+zy)/2-10,...q);g.closePath()};if(!ruhig){g.save();g.translate(12,14);form();g.fillStyle=K.css(I);g.fill();g.restore()}form();g.fillStyle='#fff';g.fill();g.lineWidth=ruhig?4:11;g.lineJoin='round';g.strokeStyle=K.css(I);g.stroke()}}
return{zahl:'blend',wild:true,/* laut ist hier der Standard, ruhig mit "wild": false im Deck */
setup(spec){X_=spec;ruhig=!spec.wild;X_.ph=0;return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n,i);
  return{html:r.h+src(s,r.re)+(s.tag&&lay==='title'?kap(s.tag,{k:'d-tag',x:1200,al:'r',y:70,w:620,h:60,va:'m',max:30,min:20,f:'weiss',dl:0}):''),steps:r.k,st:r.d}},
end:()=>({st:[{p:[[eck(L0,T0,1840,1000),'w']]}]}),
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(NF,9.5),an:Array(NP).fill(0),ph:Array(NP).fill(null),pa:Array(NP).fill(0),qh:Array(NP).fill(null),qa:Array(NP).fill(0),C:{i:DESIGN.col('--ink'),bg:DESIGN.col('--papier')}}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;aim(S,i,k);return 1.6},
update(st,S,id,L,s,t,T,dt){S.f.step(dt);for(let j=0;j<NP;j++){if(S.ph[j])S.pa[j]=dt?Math.min(1,S.pa[j]+dt*3.2):1;if(S.qh[j]&&!((S.qa[j]=dt?S.qa[j]-dt*(S.ph[j]?1.6:4.5):0)>0))S.qh[j]=null}},
paint(g,S){malen(g,S)},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){const w=DESIGN.weg({in:{},out:{d:160},leave:{d:170},base:230});return{...w,
in(e,dl,dir,first){/* springt auf, als käme das nächste Bild */glide(e,'in',{},{from:{o:0,s:ruhig?.96:.82},duration:460,delay:dl,easing:EZ.soft})},
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
