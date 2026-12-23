/* ===== Design "schwarm": immer dieselben Punkte =====
   Das ganze Bild besteht aus einem Schwarm von N Punkten. Kein Punkt kommt dazu, keiner geht verloren: Er schreibt den Titel, teilt sich in Gruppen, füllt Säulen, wird zum Foto.
   Es gibt keinen Folienwechsel, nur einen Schwarm, der sich neu ordnet. Text ist eine ruhige Zeile unten in der Mitte, sie öffnet sich aus ihrer Mitte heraus.
   Eigene Formen: "dots" auf der Folie wie in docs/JSON.md (Karte, Netz, Raster, Wort …), jede Einheit wird dann aus mehreren Punkten gelegt.
   Zustand: {f: () => Ziele [{x,y,r,c,a,g,am,c2,t2}], photo, ln: Verbindungen, voice}. g = Gruppe: Bei einem Klick innerhalb der Folie wandern nur die Punkte, die die Gruppe wechseln. */
DESIGN.add('schwarm',(()=>{
const {box,list,num,shares,value,stepsIn,col,photo}=DESIGN,TAU=K.TAU,FLY=K.bez(.45,.02,.12,1),OPEN=K.bez(.2,.7,.1,1),A0=[130,64,1660,690];
let N=1500,C=null,SPEC={};
const pal=()=>C||(C={bg:col('--bg'),ink:col('--ink'),mute:col('--mute'),soft:col('--soft'),accent:col('--accent')});
/* ---------- Formen: alle liefern Ziele, der Rest des Schwarms treibt als feiner Staub ---------- */
/* Punkte im Dreiecksraster, die in fn liegen. Der Abstand wird so gewählt, dass höchstens n Punkte passen */
function mask(fn,B,n,max){let lo=5,hi=max||60,best=null;const at=sp=>{const P=[];let j=0;for(let y=B[1];y<=B[1]+B[3];y+=sp*.866,j++)for(let x=B[0]+(j%2?sp/2:0);x<=B[0]+B[2];x+=sp)if(fn(x,y))P.push([x,y]);return P};
  for(let i=0;i<13;i++){const m=(lo+hi)/2,P=at(m);if(P.length>n)lo=m;else{hi=m;best={P,sp:m}}}return best||{P:at(hi).slice(0,n),sp:hi}}
/* Ansammlung: von der Mitte nach außen gelegt, dadurch bleibt beim Wachsen jeder Punkt an seinem Platz */
const blob=(cx,cy,n,c,o,asp=1)=>Array.from({length:n},(_,j)=>{const a=j*2.399963,r=c*Math.sqrt(j+.5);return{x:cx+r*Math.cos(a)*Math.sqrt(asp),y:cy+r*Math.sin(a)/Math.sqrt(asp),r:c*.66,...o}});
const dust=(n,seed=5)=>{const r=K.rng(seed),cl=Math.max(1,Math.ceil(Math.sqrt(n*1.78))),rw=Math.max(1,Math.ceil(n/cl)),P=pal();return Array.from({length:n},(_,i)=>({x:((i%cl)+.08+r()*.84)*1920/cl,y:((i/cl|0)+.08+r()*.84)*1080/rw,r:2.2+r()*2,c:P.soft,a:.2+r()*.3,am:9,g:'~'}))};
const fill=(T,seed)=>T.length<N?T.concat(dust(N-T.length,seed)):T.slice(0,N);
/* Wort oder Zahl. Zeilen werden so umbrochen, dass die Buchstaben möglichst groß sind */
const lines=(t,w)=>{const W=t.split(/\s+/),out=[];for(let m=1;m<=Math.min(3,W.length);m++){const max=W.reduce((a,b)=>Math.max(a,b.length),0);let L=[''];const lim=Math.max(max,Math.ceil(t.length/m));for(const q of W){const c=L[L.length-1];if(c&&(c+' '+q).length>lim+1)L.push(q);else L[L.length-1]=c?c+' '+q:q}out.push(L)}return out};
function word(t,B,share,c){const cv=document.createElement('canvas');cv.width=960;cv.height=540;const g=cv.getContext('2d',{willReadFrequently:true}),cs=getComputedStyle(document.documentElement),fam=cs.getPropertyValue('--fd').trim()||'sans-serif',wt=cs.getPropertyValue('--fdw').trim()||'700';let best=null;
  const cap=/[gjpqyQ,;]/.test(t)?.24:.02,up=/[ÄÖÜÅÉÈ]/.test(t)?.95:.76;
  for(const L of lines(t)){g.font=`${wt} 100px ${fam}`;const w=Math.max(...L.map(q=>g.measureText(q).width)),lh=L.length>1?1.02:1,h=((L.length-1)*lh+up+cap)*100,s=Math.min(B[2]/w,B[3]/h);if(!best||s>best.s*1.06)best={L,s,lh,h}}
  const{L,s,lh,h}=best;g.font=`${wt} ${50*s}px ${fam}`;g.textAlign='center';L.forEach((q,i)=>g.fillText(q,(B[0]+B[2]/2)/2,((B[1]+B[3]/2)-h*s/2+(up+i*lh)*100*s)/2));
  const d=g.getImageData(0,0,960,540).data,{P,sp}=mask((x,y)=>{const X=x>>1,Y=y>>1;return X>=0&&Y>=0&&X<960&&Y<540&&d[(Y*960+X)*4+3]>120},B,Math.round(N*(share||.94)),34);return P.map(([x,y])=>({x,y,r:sp*.45,c:c||pal().ink,am:1.6,g:'w'}))}
/* freier Schwarm: ein Band, das über die ganze Breite zieht und sich dabei bewegt wie Stare am Abend */
const flock=(s=3,y0=400)=>{const r=K.rng(s),P=pal();return Array.from({length:N},(_,i)=>{const u=(i+r())/N,x=-60+u*2040,a=(r()+r()+r())/1.5-1,w=70+230*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u*1.06-.03))),1.4)*(.55+.45*Math.sin(u*7+s));return{x,y:y0+Math.sin(u*5.2+s)*110+a*w,r:2.6+r()*5.4,c:i%9===(s|0)%9?P.accent:P.ink,a:.45+.55*r(),am:26}})};
/* derselbe Schwarm steigt auf einer Seite der Folie auf, der Text steht daneben */
const rise=(s,cx)=>{const r=K.rng(s),P=pal();return Array.from({length:N},(_,i)=>{const u=(i+r())/N,y=1140-u*1200,a=(r()+r()+r())/1.5-1,w=60+300*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u*1.04-.02))),1.3)*(.6+.4*Math.sin(u*6+s));return{x:cx+Math.sin(u*4.6+s)*120+a*w,y,r:3+r()*6.4,c:i%9===(s|0)%9?P.accent:P.ink,a:.45+.55*r(),am:26}})};
/* Mengen nebeneinander, Fläche = Anteil */
const heaps=(G,cy=405,H=640,asp=1.25,gap=90,cx=960,B=1700)=>{const n=G.reduce((a,g)=>a+g.n,0),big=Math.max(...G.map(g=>g.n));let c=H/2/Math.sqrt(big)*Math.sqrt(asp);const W=()=>G.reduce((a,g)=>a+2*c*Math.sqrt(g.n*asp),0)+gap*(G.length-1);while(W()>B)c*=.97;c=Math.min(c,12.5);let x=cx-W()/2;return G.flatMap(g=>{const w=c*Math.sqrt(g.n*asp),T=blob(x+w,cy,g.n,c,{c:g.c,a:g.a??1,am:2.6,g:g.g},asp);g.x=x+w;g.w=w;x+=2*w+gap;return T})};
/* Rahmen um einen Text aus mehreren Reihen: hx/hy = halbe Innenmaße, cr = Radius der Ecken */
const ringAt=(cx,cy,hx,hy,n,o,cr)=>{const path=m=>{const X=hx+m,Y=hy+m,R=Math.min(cr+m,X,Y),P=[];[[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]].forEach(([a,b,w])=>{for(let q=0;q<=18;q++){const z=(w+q*5)*Math.PI/180;P.push([cx+a*(X-R)+R*Math.cos(z),cy+b*(Y-R)+R*Math.sin(z)])}});P.push(P[0]);return P},len=P=>P.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-P[i][0],q[1]-P[i][1]),0);
  const m=Math.max(2,Math.round(n*13.5/len(path(20)))),L=q=>Array.from({length:m},(_,i)=>len(path(i*q*.87))).reduce((a,b)=>a+b,0);let sp=13.5;for(let i=0;i<4;i++)sp=L(sp)/n;const out=[];for(let i=0;i<m;i++){const P=path(i*sp*.87),k=Math.floor(len(P)/sp),Q=K.resample(P,k+1);for(let j=0;j<k;j++)out.push({x:Q[j][0],y:Q[j][1],r:sp*.41,am:1.6,...o})}return out.slice(0,n)};
/* ---------- Text ---------- */
const one=(o)=>box({x:210,w:1500,al:'c',...o});
const zone=(s,main,up,o={})=>(up?one({y:804,h:50,max:38,min:26,va:'m',v:up,cls:'t up',dl:0,...o.up}):'')+(main?one({y:up?862:826,h:up?134:176,max:up?62:72,min:32,va:up?'t':'m',v:main,cls:'t ln',tag:o.tag,dl:80,...o.main}):'')+(s.src?one({k:'d-src',y:1014,h:36,max:24,min:18,v:s.src,dl:260}):'');
/* Der Schwarm steht mal links, mal rechts, der Text linksbündig daneben. L = Folien mit dieser Anordnung bisher */
let LR=0;const seite=()=>LR++%2;
const neben=(s,x,w,main,up,o={})=>{const h=up?620:760,y=(1080-h-(up?90:0))/2;return(up?box({x,y,w,h:60,al:'l',va:'b',max:40,min:26,v:up,cls:'t up',dl:0,...o.up}):'')+(main?box({x,y:up?y+84:y,w,h,al:'l',va:up?'t':'m',max:112,min:36,v:main,cls:'t ln gr',tag:o.tag,dl:80,...o.main}):'')+(s.src?box({k:'d-src',x,y:1014,w,h:36,al:'l',max:24,min:18,v:s.src,dl:260}):'')};
const accentIf=(on,P)=>on?P.accent:P.ink;
const SL={
title(s,n){const t=PJ._.plain(s.title),short=t.length<=30;return{html:short?zone(s,s.sub,s.tag):zone(s,s.title,s.sub||s.tag,{tag:n?'h2':'h1',main:{y:842,h:160,max:84}}),alt:short&&s.title,st:[short?{f:()=>fill(word(t,s.sub||s.tag?[120,80,1680,660]:[120,110,1680,860],.93),n+2)}:{f:()=>flock(3+n,400)}]}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title;if(q){const up=s.kind&&s.title&&s.label?s.title:null,re=seite(),x=re?110:1200,cx=re?1330:590;return{steps:Math.max(q.length-1,stepsIn(v,L)),
    html:(up?box({x,y:300,w:620,h:60,al:'l',va:'b',max:38,min:26,v:up,cls:'t up',dl:140}):'')+box({x,y:380,w:620,h:230,max:210,min:70,al:'l',va:'b',v,tag:'div',cls:'vl',dl:0})+box({x,y:640,w:620,h:260,max:64,min:30,al:'l',v:L,cls:'t ln',dl:90})+(s.src?box({k:'d-src',x,y:1014,w:620,h:34,al:'l',max:24,min:18,v:s.src}):''),
    st:q.map(p=>({f(){const P=pal(),a=Math.round(N*p/100);return heaps([{n:Math.max(1,a),c:P.accent,g:'a'},{n:Math.max(1,N-a),c:P.mute,a:.62,g:'b'}].slice(0,p>=100?1:2),540,900,.92,46,cx,1040)}}))}}
  const V=v&&v.v?v.v:[v];return{steps:Math.max(V.length-1,stepsIn(L)),html:zone(s,L),alt:PJ._.plain(V[V.length-1]),st:V.map((t,i)=>({f:()=>fill(word(PJ._.plain(t),[90,90,1740,640],.95,pal().accent),7+i)}))}},
text(s,n){const pts=list(s.points),k=pts.length,rev=s.build!=='none'&&k>1;if(!k){const re=seite();return{html:neben(s,re?900:110,re?910:880,s.text||s.title,s.text&&s.title,{main:{max:s.text?78:112}}),steps:stepsIn(s.title,s.text),st:[{f:()=>rise(5+n,re?420:1480)}]}}
  const lab=!!s.text||!rev,G=i=>{const P=pal(),m=Math.floor(N/k),L=[];for(let j=0;j<=i;j++)L.push({n:m,c:rev&&j===i?P.accent:P.ink,a:rev&&j<i?.72:1,g:'g'+j});if(i<k-1)L.push({n:N-m*(i+1),c:P.soft,a:.85,g:'rest'});return L};
  const lay=i=>heaps(G(i),lab?330:400,lab?480:640,1.1,k>4?50:84),st=(rev?pts.map((_,i)=>i):[k-1]).map(i=>({f:()=>fill(lay(i))}));
  if(!lab)return{st,steps:Math.max(k-1,stepsIn(pts)),html:(s.title?one({y:804,h:50,max:40,min:26,va:'m',v:s.title,cls:'t up',tag:'h2',dl:0}):'')+pts.map((p,i)=>one({y:862,h:134,max:66,min:34,v:p,cls:'t ln',step:i,...(i<k-1?{until:i+1}:{}),dl:i?230:90})).join('')+(s.src?one({k:'d-src',y:1014,h:36,max:24,min:18,v:s.src}):'')};
  /* mit Fließtext: Text auf einer Seite, auf der anderen steht jeder Punkt neben seiner Gruppe, alle Gruppen haben feste Plätze */
  const re=seite(),x0=re?110:1010,h=Math.min(300,900/k),y0=540-h*(k-1)/2,R=Math.min(125,h*.42),m=Math.floor(N/k),fix=i=>pts.flatMap((_,j)=>blob(x0+R,y0+h*j,m,R/Math.sqrt(m),{c:rev&&j===i?pal().accent:j<=i?pal().ink:pal().soft,a:j<=i?1:.5,am:2,g:'g'+j}));
  return{st:(rev?pts.map((_,i)=>i):[k-1]).map(i=>({f:()=>fill(fix(i))})),steps:rev?k-1:0,html:pts.map((p,i)=>box({x:x0+2*R+46,y:y0+h*i-h/2+8,w:800-2*R-46,h:h-16,max:56,min:26,g:'p',al:'l',va:'m',v:p,cls:'t ln',...(rev?{step:i,past:.6,dl:i?230:200}:{dl:100+i*60})})).join('')+neben(s,re?1020:110,790,s.text||s.title,s.text&&s.title,{main:{max:60}})}},
big(s,n){const t=s.text||s.title,W=690,H=235;return{html:one({x:330,y:540-H+20,w:1260,h:2*H-40,max:150,min:50,va:'m',v:t,tag:'h2',cls:'h',dl:0}),steps:stepsIn(t),st:[{f(){const P=pal(),r=K.rng(31+n),{P:Q,sp}=mask((x,y)=>Math.pow(Math.abs(x-960)/W,4)+Math.pow(Math.abs(y-540)/H,4)>1,[-20,-20,1960,1120],N,60);return fill(Q.map(([x,y])=>{const d=Math.max(Math.abs(x-960)/W,Math.abs(y-540)/H)-1,z=K.clamp(1-d/1.3);return{x,y,r:sp*(.13+.3*z*z),c:r()<.1?P.accent:P.ink,a:.35+.65*z,am:3}}))}}]}},
quote(s){const L=String(SPEC.lang||'de').slice(0,2),Q=PJ._.QM[L]||PJ._.QM.de,t=PJ._.tx(s.quote||s.text),has=/^["„“«]/.test(t.text);
  return{steps:t.steps,html:box({x:210,y:610,w:1500,h:310,max:86,min:38,al:'c',va:'m',html:`<p class="t ln"${t.attrs}>${has?'':Q[0]}${PJ._.md(t.text)}${has?'':Q[1]}</p>`,dl:0})+(s.author?one({y:940,h:52,max:38,min:26,va:'m',v:s.author,cls:'t up',dl:160}):'')+(s.src?one({k:'d-src',y:1014,h:36,max:24,min:18,v:s.src}):''),
    st:[{voice:1,f(){const P=pal(),r=K.rng(12),cl=92,out=[];let H=[];for(let i=0;i<cl;i++)H.push(.12+.88*Math.pow(Math.abs(Math.sin(i*.41)*.6+Math.sin(i*.17+1)*.5+(r()-.5)*.5),1.1)*Math.sin(Math.PI*(i+.5)/cl));const S=H.reduce((a,b)=>a+b,0),m=H.map(h=>Math.max(2,Math.round(h/S*N)));const sp=Math.min(17,500/Math.max(...m));for(let i=0;i<cl;i++)for(let j=0;j<m[i];j++)out.push({x:960+(i-(cl-1)/2)*20.4,y:330+(j-(m[i]-1)/2)*sp,r:Math.min(7.2,sp*.44),c:i%11===4?P.accent:P.ink,am:0,v:i,hy:(j-(m[i]-1)/2)*sp,g:'v'});return fill(out)}}]}},
question(s){const a=!!s.answer,Q=s.question||s.title,re=seite(),x=re?110:860,w=950,g=(t,c)=>({f:()=>fill(word(t,[re?1150:70,70,680,940],.86,c&&pal().accent),t==='?'?3:4)});return{steps:a?1:0,st:a?[g('?'),g('!',1)]:[g('?')],
  html:a?box({x,y:160,w,h:760,al:'l',va:'m',max:120,min:40,v:Q,cls:'t ln gr',tag:'h2',until:1,dl:80})+box({x,y:200,w,h:110,al:'l',va:'b',max:42,min:26,v:Q,cls:'t up',step:1,dl:250})+box({x,y:345,w,h:560,al:'l',max:104,min:38,v:s.answer,cls:'t ln gr',step:1,dl:330})+(s.src?box({k:'d-src',x,y:1014,w,h:36,al:'l',max:24,min:18,v:s.src}):''):neben(s,x,w,Q,null,{tag:'h2',main:{max:120}})}},
compare(s){const foc=s.build!=='none',X=[500,1420],hx=390,hy=300,cy=390,cell=(c,i)=>box({x:X[i]-hx+45,y:cy-hy+42,w:2*hx-90,h:2*hy-84,al:'c',va:'m',max:62,min:26,g:'c',k:'cp',dl:100+i*90,html:`${c.head?`<h3 class="hd">${PJ._.md(c.head)}</h3>`:''}${c.text?`<p class="t">${PJ._.md(c.text)}</p>`:''}${list(c.points).map(p=>`<p class="t">${PJ._.md(PJ._.tx(p).text)}</p>`).join('')}`});
  const f=z=>({f(){const P=pal(),m=N/2|0,on=i=>z===i,mk=i=>ringAt(X[i],cy,hx,hy,m,{c:on(i)?P.accent:z<0?P.ink:P.soft,a:z<0||on(i)?1:.7,g:'r'+i},150).map(q=>on(i)?{...q,r:q.r*1.22}:q);return fill([...mk(0),...mk(1)])}});
  return{html:cell(s.left||{},0)+cell(s.right||{},1)+zone(s,s.title,null,{tag:'h2'}),steps:foc?2:0,st:foc?[f(-1),f(0),f(1)]:[f(-1)]}},
cards(s){const L=list(s.cards).slice(0,5).map(c=>typeof c==='string'?{head:c}:c),n=L.length||1,all=s.build==='all',w=1780/n,R=Math.min(230,w*.5-62),cy=s.title?300:350,cx=i=>70+w*(i+.5),txt=L.some(c=>c.text),st=i=>all?{dl:200+i*90}:{step:i,past:.62,dl:i?420:300};
  const f=k=>({f(){const P=pal(),m=N/n|0;return fill(L.flatMap((c,i)=>i<=k?ringAt(cx(i),cy,R,R,m,{c:!all&&i===k?P.accent:P.ink,g:'c'+i},R):blob(cx(i),cy,m,Math.min(9,R*.62/Math.sqrt(m)),{c:P.soft,a:.85,am:2.4,g:'c'+i})))}});
  return{steps:all?0:n-1,st:all?[f(n)]:L.map((_,i)=>f(i)),html:L.map((c,i)=>box({x:cx(i)-R*.8,y:cy-R*.62,w:R*1.6,h:R*1.24,al:'c',va:'m',max:n>3?54:70,min:22,g:'h',v:c.head,tag:'h3',cls:'hd',...st(i)})+(c.text?box({x:cx(i)-w/2+18,y:cy+R+80,w:w-36,h:txt&&s.title?190:230,al:'c',max:44,min:24,g:'t',v:c.text,cls:'t ln',...st(i)}):'')).join('')+(s.title?zone(s,s.title,null,{tag:'h2',main:{y:864,h:140,max:64}}):'')}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,0);const B=list(s.bars).slice(0,10),n=B.length||1,V=B.map(b=>list(b.value).map(Number)),ks=Math.max(1,...V.map(v=>v.length)),at=(v,k)=>v[Math.min(k,v.length-1)],max=s.max||Math.max(1e-9,...V.flat()),slot=1700/n,cw=Math.min(slot*.72,270),base=690,H=500,dec=s.dec??Math.max(...V.flat().map(q=>(String(q).split('.')[1]||'').length)),hl=B.some(b=>b.hl);
  /* Abstand der Punkte so, dass beim vollsten Stand fast alle Punkte in den Säulen liegen */
  const sum=Math.max(...Array.from({length:ks},(_,k)=>V.reduce((a,v)=>a+at(v,k)/max*H,0))),q=Math.max(2,Math.round(cw/Math.min(25,Math.sqrt(cw*sum/(.866*N*.95))))),sp=cw/q,rows=h=>Math.max(1,Math.round(h/(sp*.866)));
  const f=k=>({f(){const P=pal(),T=[];V.forEach((v,i)=>{const x=110+slot*(i+.5)-cw/2,m=rows(at(v,k)/max*H)*q;for(let j=0;j<m;j++){const r=j/q|0;T.push({x:x+(j%q+(r%2?.75:.25))*sp,y:base-sp*.5-r*sp*.866,r:sp*.43,c:hl?B[i].hl?P.accent:P.mute:P.ink,am:.8,g:'s'+i})}});return fill(T,8)}});
  const top=v=>base-rows(v/max*H)*sp*.866;return{steps:ks-1,st:Array.from({length:ks},(_,k)=>f(k)),html:B.map((b,i)=>{const L=V[i].map(v=>FORM.num(v,{dec})+(s.suf||''));
    return box({k:'s-v',x:110+slot*i-10,y:0,w:slot+20,h:86,max:72,min:26,g:'v',al:'c',va:'b',v:L.length>1?{text:L[0],fx:'roll',v:L}:L[0],tag:'div',cls:'vl'+(hl&&b.hl?'':' w'),dl:350+i*60,attrs:` data-ys="${Array.from({length:ks},(_,k)=>Math.round(top(at(V[i],k))-96)).join(',')}"`})+box({x:110+slot*i+4,y:702,w:slot-8,h:62,max:38,min:20,g:'l',al:'c',v:b.label,cls:'t up',dl:200+i*50})}).join('')+zone(s,s.title,null,{tag:'h2'})}},
image(s,n){const src=PJ._.imgSrc(s.img,SPEC),full=s.fit==='full',txt=s.title||s.text,sd=!full&&txt?1+seite():0,x=sd===1?1110:110;return{html:sd?neben({src:s.credit||s.src},x,700,s.text||s.title,s.text&&s.title,{main:{max:s.text?68:96}}):(full?'<div class="s-shade" data-in="500"></div>':'')+zone(s,s.text||s.title,s.text&&s.title,{main:{max:58}})+(s.credit?one({k:'d-src',y:1014,h:34,max:22,min:16,v:s.credit}):''),steps:stepsIn(s.title,s.text),st:[{photo:{src,full,sd},f(){return photoDots(src,full,n,sd)}}]}},
custom(s){return{html:s.html||'',steps:s.steps||0,st:[{f:floor}]}}};
/* Ruhe: Der Schwarm liegt als flache Düne am unteren Rand */
const floor=()=>{const r=K.rng(6),P=pal();return Array.from({length:N},(_,i)=>{const u=(i+r())/N,h=34+22*Math.sin(u*9)+16*Math.sin(u*23+2);return{x:u*1940-10,y:1084-Math.pow(r(),1.5)*h,r:3+r()*3,c:i%13?P.soft:P.accent,a:.9,am:1.5}})};
/* ---------- Foto aus Punkten: Jeder Punkt nimmt die Farbe seiner Stelle an, dann wachsen alle, bis das Foto geschlossen ist ---------- */
const photoOf=src=>photo(src,()=>CACHE.clear());
const rectOf=(q,full,sd)=>{if(full)return[0,0,1920,1080];/* neben dem Text: 1 links, 2 rechts */if(sd)return[sd===1?0:890,0,1030,1080];const H=788;if(q.ok&&q.ar<1.25){const h=H-40,w=h*q.ar;return[960-w/2,40,w,h]}return[0,0,1920,H]};
const crop=(q,R)=>DESIGN.crop(q,R[2],R[3]);
function photoDots(src,full,n,sd){const q=photoOf(src),R=rectOf(q,full,sd),P=pal(),{P:Q,sp}=mask(()=>true,[R[0]-10,R[1]-10,R[2]+44,R[3]+44],N,70);let px=null;
  if(q.ok){const c=document.createElement('canvas');c.width=192;c.height=Math.round(192*R[3]/R[2]);const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(q.im,...crop(q,R),0,0,c.width,c.height);try{const d=g.getImageData(0,0,c.width,c.height).data;px=(x,y)=>{const X=K.clamp((x-R[0])/R[2],0,.999)*c.width|0,Y=K.clamp((y-R[1])/R[3],0,.999)*c.height|0,i=(Y*c.width+X)*4;return[d[i],d[i+1],d[i+2]]}}catch(e){}}
  return fill(Q.map(([x,y])=>({x,y,r:sp*.4,rf:sp*.66,c:px?px(x,y):P.soft,am:0,ph:true})),9)}
/* ---------- eigene Formen aus "dots": Jede Einheit wird aus mehreren Punkten gelegt ---------- */
const unitDots=(r)=>{const U=r.units,m=U.length,P=pal(),per=Math.max(1,Math.floor(N/m)),out=[];U.forEach((u,i)=>{const R=u.r??Math.max(u.bw||0,u.bh||0)/2,k=R<9?1:Math.max(1,Math.min(per,Math.round(R*R*1.25/17))),q=u.q||{},o={c:K.rgb(u.c),a:u.a??1,g:u.id!=null?'u'+u.id:undefined,am:q.jit||1.6,...(q.c?{c2:K.rgb(q.c),t2:q.still?0:q.t}:{})};if(k===1)out.push({x:u.x,y:u.y,r:R,...o});else out.push(...blob(u.x,u.y,k,R*1.12/Math.sqrt(k),o))});
  return{T:fill(out),ln:(r.lines||[]).map(([a,b,c])=>[U[a].x,U[a].y,U[b].x,U[b].y,K.rgb(c||P.soft),(U[a].r||8)*1.2,(U[b].r||8)*1.2])}};
/* Voreinstellungen: Jede Einheit besteht hier aus mehreren Punkten und muss dafür groß genug sein */
const DEF={net:{size:2.2},stars:{size:2.2},map:{n:1300,size:1.5},path:{n:260,size:2.4},frame:{n:300,size:2.6},grid:{size:1.35}};
const CACHE=new Map(),targets=(i,k)=>{const key=i+':'+k;let T=CACHE.get(key);if(!T){const q=DESIGN.stOf(i,k);T=q.f?q.f():floor();T.length=Math.min(T.length,N);CACHE.set(key,T)}return T};
/* Nachbarn bleiben Nachbarn: Schwarm und Ziele in Spalten schneiden, in jeder Spalte von oben nach unten zuordnen */
const inOrder=(A,x,y)=>{const m=Math.ceil(Math.sqrt(A.length)),S=A.slice().sort((a,b)=>x(a)-x(b)),out=[];for(let i=0;i<S.length;i+=m)out.push(...S.slice(i,i+m).sort((a,b)=>y(a)-y(b)));return out};
function assign(ps,T,same){let P=ps,Q=T;if(same&&T[0]&&T.some(t=>t.g)&&ps.some(p=>p.tg&&p.tg.g)){const by=new Map();ps.forEach(p=>{const g=p.tg&&p.tg.g||'?';by.has(g)?by.get(g).push(p):by.set(g,[p])});for(const L of by.values())L.sort((a,b)=>a.ti-b.ti);const n={},fp=new Set(ps),ft=[];T.forEach((t,i)=>{const g=t.g||'?',L=by.get(g),j=n[g]=(n[g]??-1)+1;if(L&&L[j]){L[j].nt=t;L[j].ni=i;fp.delete(L[j])}else ft.push(Object.assign(t,{_i:i}))});P=[...fp];Q=ft}
  else T.forEach((t,i)=>{t._i=i});const A=inOrder(P,p=>p.x,p=>p.y),B=inOrder(Q,t=>t.x,t=>t.y);A.forEach((p,i)=>{p.nt=B[i];p.ni=B[i]._i});ps.forEach(p=>{p.tg=p.nt;p.ti=p.ni})}
const voiceY=(t,T)=>t.hy*((.42+.58*Math.abs(Math.sin(t.v*.23+T*1.1)*.6+Math.sin(t.v*.61-T*1.9)*.4))-1);
/* Größe und Lage der Werte über den Säulen */
const lift=(sec,k)=>{for(const e of sec.querySelectorAll('.d-b[data-ys]')){const y=e.dataset.ys.split(',').map(Number),to=y[Math.min(k,y.length-1)];if(e._y===to)continue;const now=e._y==null||sec._still;e._y=to;flow(e,'y',to,now?0:1300,x=>{e.style.top=x[0].toFixed(2)+'px'},{ease:FLY})}};
const texts=el=>[...el.querySelectorAll('.d-b,.q-e,.q-h,.q-f,.s-shade')];
/* Die Zeile öffnet sich aus der Mitte, mit weichem Rand (kein Buchstabe wird hart abgeschnitten) */
const slit=(e,x)=>{e._s=x;let v='';if(x<.9999){const h=x*64,L=50-h,m=Math.min(50,L+14),a=Math.min(1,h/14).toFixed(3),q=n=>n.toFixed(2)+'%';v=`linear-gradient(90deg,transparent ${q(L)},rgba(0,0,0,${a}) ${q(m)},rgba(0,0,0,${a}) ${q(100-m)},transparent ${q(100-L)})`}e.style.webkitMaskImage=v;e.style.maskImage=v};
const open=(e,to,dur,o)=>{mvOn(e);return flow(e,'spalt',to,dur,x=>slit(e,x[0]),o)};
return{
setup(spec){SPEC=spec;LR=0;N=Math.min(2600,(spec.dots&&spec.dots.n)||1500);C=null;CACHE.clear();spec.slides.forEach(s=>{if(s.layout==='image'&&s.img)photoOf(PJ._.imgSrc(s.img,spec))});
  /* "dots" pro Folie: vorhandene Formen, immer im großen Bildfeld über der Zeile */
  const own=spec.slides.some(s=>s.dots);return{fig:own?PJ._.figures({...spec,line:null,shapes:null,dots:{n:N,color:(spec.dots||{}).color,rest:'off'},slides:spec.slides.map(s=>s.dots?{layout:'figure',dots:list(s.dots).map((d,j)=>{const f=d.form||(list(s.dots)[j-1]||{}).form,q={...d,look:undefined};if(!Array.isArray(d.place))q.place=[150,f==='map'||f==='path'?56:100,1620,f==='map'||f==='path'?700:620];if(DEF[f])for(const w in DEF[f])if(q[w]==null)q[w]=DEF[f][w];return q})}:{layout:'text',title:'x'})}):null}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1;
  if(s.dots&&X.fig){const F=X.fig.slides[i],D=list(s.dots),pts=lay==='text'?list(s.points):[],k=pts.length,up=(lay==='number'||lay==='question')?null:s.title,main=lay==='number'?s.label||s.title:s.text||s.question||(up?null:s.title);
    const st=D.map((_,j)=>({get r(){return this._r||(this._r=unitDots(F.set.dots(j)))},f(){return this.r.T},get ln(){return this.r.ln}}));
    const steps=Math.max(D.length-1,F.steps||0,k-1),html=k?(up?one({y:804,h:50,max:40,min:26,va:'m',v:up,cls:'t up',tag:'h2',dl:0}):'')+pts.map((p,j)=>one({y:862,h:134,max:66,min:34,v:p,cls:'t ln',step:j,...(j<k-1?{until:j+1}:{}),dl:j?230:90})).join('')+(s.src?one({k:'d-src',y:1014,h:36,max:24,min:18,v:s.src}):''):zone(s,main||up,main?up:null,{});
    return{html:html+F.html,steps,st}}
  const L=SL[lay]||(s.dots||!SL[lay]&&!['figure','stage'].includes(lay)?null:SL.text);if(!L)throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);const r=L(s,n);if(r.alt)r.html+=`<p class="s-alt" style="position:absolute;width:1px;height:1px;overflow:hidden;opacity:0">${PJ._.md(PJ._.plain(r.alt))}</p>`;return r},
end(){return{st:[{f:floor}]}},
layer:()=>({screen:true,
init(){const P=pal(),r=K.rng(17);return{ps:Array.from({length:N},(_,i)=>{const a=i*2.399963,d=7*Math.sqrt(i);return{x:960+d*Math.cos(a),y:470+d*Math.sin(a),r:4,c:P.ink.slice(),a:1,vx:0,vy:0,j:r(),tg:null,ti:0}}),ph:[],ln:[]}},
show(st,S,id,L,i,k,dir,first,same,T){const q=DESIGN.stOf(i,k),Z=targets(i,k),hold=S.ph.some(p=>p.to&&p.f>.2)&&!(q.photo&&S.ph.some(p=>p.to&&p.src===q.photo.src&&p.sd===q.photo.sd));S.ps.forEach(p=>{p.hr=!!(p.tg&&p.tg.ph)});assign(S.ps,Z,same);S.voice=!!q.voice;let end=0;
  S.ps.forEach(p=>{p.sx=p.x;p.sy=p.y;p.sr=p.r;p.sc=p.c.slice();p.sa=p.a;p.ox=p.vx;p.oy=p.vy;const t=p.tg,far=Math.hypot(t.x-p.x,t.y-p.y),o=(dir<0?1-t.x/1920:t.x/1920);p.still=far<3;p.dl=(first?.25:0)+(hold?.34:0)+(same?.22:.42)*K.clamp(o)+p.j*(same?.35:.22);p.du=(same?1.25:1.55)+p.j*.35;end=Math.max(end,p.dl+p.du)});
  /* Fotos: das alte zieht sich in seine Punkte zurück, das neue wächst, sobald die Punkte liegen */
  S.ph.forEach(p=>{p.to=0});if(q.photo){let p=S.ph.find(p=>p.src===q.photo.src&&p.sd===q.photo.sd);if(!p){p={...q.photo,f:0,at:0};S.ph.push(p)}p.rf=S.ps.map(d=>d.tg.rf||0);/* Größe jedes Punkts im fertigen Foto: gilt auch noch, wenn die Punkte schon zur nächsten Form gehören */p.to=1;p.at=p.f>.5?0:end-.25;end+=.9}
  /* Verbindungen (Netz) */
  const want=q.ln||[];S.ln.forEach(l=>{l.to=0});want.forEach((w,j)=>{const key=w.slice(0,4).map(Math.round).join();const l=S.ln.find(l=>l.key===key);if(l){l.to=1;l.w=w;l.at=0}else S.ln.push({key,w,f:0,to:1,at:(same?1:1.6)+j*.05})});if(want.length)end=Math.max(end,2.2+want.length*.05);return end+.05},
update(st,S,id,L,s,t,T,dt){const now=reduced||!dt,mo=t<.6?t*Math.pow(1-t/.6,2):0;
  for(const p of S.ps){const g=p.tg,pr=now?1:K.clamp((t-p.dl)/p.du),e=pr>=1?1:FLY(pr);let x=g.x,y=g.y,c=g.c,r=g.r,a=g.a??1;if(g.c2){const f=now?1:K.clamp((t-g.t2)/.5);if(f>0)c=K.mix(c,g.c2,f)}
    if(pr<1){const dx=x-p.sx,dy=y-p.sy,far=Math.hypot(dx,dy),h=Math.sin(Math.PI*e)*Math.min(1,far/520)*95,q=p.sx*.0031+p.sy*.0047,an=q+Math.sin(p.sy*.004+T*.4)*1.7;x=p.sx+dx*e+Math.cos(an)*h+p.ox*mo;y=p.sy+dy*e+Math.sin(an)*h*.9+p.oy*mo;const w=Math.min(1,e*1.15);c=K.mix(p.sc,c,w);r=p.sr+(r-p.sr)*e;a=p.sa+(a-p.sa)*e}else if(mo){x+=p.ox*mo;y+=p.oy*mo}
    if(!now||T){if(g.am){const[u,v]=K.drift(T,g.x,g.y,g.am*e);x+=u;y+=v}if(g.v!=null&&!reduced)y+=voiceY(g,T)*e}
    if(dt){p.vx=K.clamp((x-p.x)/dt,-2600,2600);p.vy=K.clamp((y-p.y)/dt,-2600,2600)}else p.vx=p.vy=0;p.x=x;p.y=y;p.c=c;p.r=r;p.a=a}
  for(const p of S.ph)p.f=now?p.to:p.to?t>p.at?Math.min(1,p.f+dt/.95):p.f:Math.max(0,p.f-dt/.42);S.ph=S.ph.filter(p=>p.to||p.f>0);
  for(const l of S.ln)l.f=now?l.to:l.to?t>l.at?Math.min(1,l.f+dt/.55):l.f:Math.max(0,l.f-dt/.3);S.ln=S.ln.filter(l=>l.to||l.f>0)},
paint(g,S,L,t,T,stat){if(stat&&S.re&&S.re()){}
  for(const l of S.ln){const[x0,y0,x1,y1,c,ra,rb]=l.w,e=K.eio(l.f),d=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/d,uy=(y1-y0)/d,ln=Math.max(0,d-ra-rb)*(l.to?e:1);if(e<=.002)continue;g.globalAlpha=l.to?1:e;g.strokeStyle=K.css(c);g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(x0+ux*ra,y0+uy*ra);g.lineTo(x0+ux*(ra+ln),y0+uy*(ra+ln));g.stroke()}
  g.globalAlpha=1;/* Unter einem fertigen Foto ziehen sich die Punkte zurück (sie stehen sonst am Rand über) */const cur=S.ph.slice().sort((a,b)=>b.f-a.f)[0],hid=cur&&photoOf(cur.src).ok?1-K.clamp((cur.f-.35)/.4):1,done=S.ph.some(p=>p.f>=1&&p.full&&photoOf(p.src).ok);let key='';
  if(!done){for(const p of S.ps){const a=p.a,z=(p.c[0]&255)<<16|(p.c[1]&255)<<8|p.c[2]&255,q=z+'/'+(a*50|0);if(q!==key){if(key)g.fill();key=q;g.fillStyle=K.css(p.c,a);g.beginPath()}const r=hid<1&&(p.tg.ph||p.hr)?p.r*hid:p.r;if(r<.05)continue;g.moveTo(p.x+r,p.y);g.arc(p.x,p.y,r,0,TAU)}if(key)g.fill()}
  for(const p of S.ph){const q=photoOf(p.src);if(!q.ok||p.f<=0)continue;const R=rectOf(q,p.full,p.sd);if(p.f>=1){g.drawImage(q.im,...crop(q,R),...R);continue}
    const m=g.getTransform(),W=g.canvas.width,H=g.canvas.height,o=S.off||(S.off=document.createElement('canvas'));if(o.width!==W||o.height!==H){o.width=W;o.height=H}const h=o.getContext('2d');h.setTransform(1,0,0,1,0,0);h.globalCompositeOperation='source-over';h.clearRect(0,0,W,H);h.setTransform(m);const e=K.eio(p.f);h.fillStyle='#000';h.beginPath();
    for(let j=0;j<S.ps.length;j++){const d=S.ps[j],rf=p.rf&&p.rf[j];if(!rf)continue;const r=d.r+(rf-d.r)*e;h.moveTo(d.x+r,d.y);h.arc(d.x,d.y,r,0,TAU)}h.fill();h.globalCompositeOperation='source-in';h.drawImage(q.im,...crop(q,R),...R);g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=Math.min(1,p.f*3.2);g.drawImage(o,0,0);g.restore()}},
stat(S,id,L,i,k){const set=()=>{const q=DESIGN.stOf(i,k),Z=targets(i,k);S.ps=Z.map(t=>{const c=t.c2||t.c;return{x:t.x,y:t.y+(t.v!=null?voiceY(t,3):0),r:t.r,c,a:t.a??1,tg:t}});S.ph=q.photo?[{...q.photo,f:1,to:1,rf:S.ps.map(d=>d.tg.rf||0)}]:[];S.ln=(q.ln||[]).map(w=>({w,f:1,to:1}));return q};const q=set();S.re=q.photo&&!photoOf(q.photo.src).ok?()=>{if(photoOf(q.photo.src).ok){S.re=null;set()}}:null}}),
mount(sec){sec.querySelectorAll('.d-b[data-ys]').forEach(e=>{if(e._y==null)e.style.top=e.dataset.ys.split(',')[0]+'px'})},
way:()=>({base:700,
in(e,dl,dir,first){const F=e._flow&&e._flow.spalt;if(e.classList.contains('s-shade')){glide(e,'in',{},{from:{o:0},duration:700,delay:dl,flat:true});return}open(e,1,first?1200:820,{from:F&&F.on?undefined:0,dl,ease:OPEN})},
out(e){open(e,0,300,{ease:K.bez(.5,0,.8,.4),done(){fade(e,false,0,0)}})},
leave(st,el){const B=texts(el).filter(e=>opNow(e)>.01);let n=B.length+1;const end=()=>{if(--n<=0&&el._out)el.remove()};B.forEach(e=>e.classList.contains('s-shade')?glide(e,'sec',{o:0},{duration:380,flat:true,done:end}):open(e,0,330,{ease:K.bez(.5,0,.8,.4),done:end}));const R=[...el.children].filter(c=>!c.matches('.d-b,.quellen,.s-shade'));R.forEach(c=>glide(c,'sec',{o:0},{duration:330,flat:true}));setTimeout(end,430)},
back(st,old,el){texts(el).forEach(e=>{if(e.classList.contains('s-shade'))glide(e,'sec',{},{duration:400,flat:true});else if((e._s??1)<1)open(e,1,600,{ease:OPEN})});[...el.children].forEach(c=>{if(!c.matches('.d-b,.quellen,.s-shade'))glide(c,'sec',{},{duration:400,flat:true})})},
still(st,el,i,k){el._still=true;lift(el,k);el._still=false},
step(st,el,k){lift(el,k)}})
}})());
