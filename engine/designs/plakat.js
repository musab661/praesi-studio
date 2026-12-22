/* ===== Design "plakat": ein Zeichen füllt den Bildschirm =====
   Auf jeder Folie steht ein einziges Wort, eine Zahl oder ein Satz so groß, dass die Ränder die Buchstaben anschneiden. Der Rest ist klein und steht in den Lücken.
   Durchgehendes Element ist dieses Zeichen: Zur nächsten Folie fährt die Kamera in einen seiner Balken hinein. Dessen Farbe wird zum neuen Grund, darin steht schon das nächste Zeichen.
   Rückwärts geht es denselben Weg wieder heraus. Innerhalb einer Folie werden die Buchstaben breiter und schmaler (Breiten-Achse der Schrift), statt dass etwas ein- und ausblendet.
   Bedeutung: Bei Anteilen ist das Zeichen so hoch gefüllt wie der Wert. Bei Punkten und Karten ist groß, worüber ich gerade rede, der Rest wird zur schmalen Zeile.
   Ein Zeichen besteht aus Wörtern (it: id → [x, y, Größe, Breite 0…2]), die es in jedem Klick-Stand einer Folie gibt, zur Not außerhalb des Bildes. So wandert jedes Wort einzeln. */
DESIGN.add('plakat',(()=>{
const {box,list,num,shares,value,stepsIn,photo,crop,onto,contrast,lum,plain}=DESIGN,F=PLAKAT_SCHRIFT,W=1920,H=1080,CAP=F.cap/1000,HEAVY=K.bez(.68,0,.1,1),ZOOM=K.bez(.62,0,.16,1),RISE=K.bez(.12,.8,.16,1),BL=-22,BW=1964;
/* ---------- Schrift: Umrisse in drei Breiten, dazwischen wird gerechnet ---------- */
const mc=document.createElement('canvas').getContext('2d'),G=new Map(),mix3=(m,a)=>{const i=a<1?0:1,t=a-i;return m[i]+(m[i+1]-m[i])*t};
/* Zeichen, die in der Schrift fehlen (z. B. Kyrillisch), kommen aus der Systemschrift */
const glyph=c=>{let g=G.get(c);if(g)return g;const d=F.g[c]||F.g[c.normalize('NFD')[0]];if(d){const xs=d[1].map(m=>{let a=1e9,b=-1e9,t=-1e9,u=1e9;for(let i=1;i<m.length;i+=2){a=Math.min(a,m[i]);b=Math.max(b,m[i]);t=Math.max(t,m[i+1]);u=Math.min(u,m[i+1])}return m.length>1?[a,b,t,u]:[0,m[0],0,0]});g={ops:d[0],m:d[1],adv:d[1].map(m=>m[0]),l:xs.map(x=>x[0]),r:xs.map(x=>x[1]),top:xs[1][2],bot:xs[1][3]}}
  else{mc.font='900 1000px system-ui,sans-serif';const w=mc.measureText(c).width||500;g={fb:c,adv:[w*.72,w,w*1.4],l:[20,30,40],r:[w*.72-20,w-30,w*1.4-40],top:750,bot:0}}G.set(c,g);return g};
const kern=(a,b)=>F.k[a+b]||[0,0,0],SP0=F.g[' '][1].map(m=>m[0]*.86),SP=(m,a)=>mix3(SP0,a)*(/^[%‰°€]/.test(m.t)?.42:1);
const WM=new Map(),word=t=>{let m=WM.get(t);if(m)return m;const c=[...t],g=c.map(glyph);m={t,c,g,adv:[0,0,0],l:g[0].l,r:null,top:Math.max(...g.map(q=>q.top)),bot:Math.min(0,...g.map(q=>q.bot)),kn:[]};c.forEach((q,i)=>{const k=i?kern(c[i-1],q):[0,0,0];m.kn.push(k);for(let j=0;j<3;j++)m.adv[j]+=g[i].adv[j]+k[j]});const z=g[g.length-1];m.r=[0,1,2].map(j=>m.adv[j]-z.adv[j]+z.r[j]);WM.set(t,m);return m};
const path=(m,a)=>{const P=new Path2D(),i=a<1?0:1,t=a-i;let x=0;m.g.forEach((g,n)=>{x+=mix3(m.kn[n],a);if(!g.fb){const A=g.m[i],B=g.m[i+1];let p=1;const v=()=>{const q=A[p]+(B[p]-A[p])*t;p++;return q};for(const o of g.ops){if(o==='M')P.moveTo(x+v(),v());else if(o==='L')P.lineTo(x+v(),v());else if(o==='Q')P.quadraticCurveTo(x+v(),v(),x+v(),v());else P.closePath()}}x+=mix3(g.adv,a)});return P};
/* ---------- Satz: Zeilen, die alle bis an beide Ränder reichen ---------- */
const lineW=(L,a)=>{let w=0;L.forEach((m,i)=>{w+=(i&&!m.glue?SP(m,a):0)+mix3(m.adv,a)});const z=L[L.length-1];return(w-mix3(L[0].l,a)-(mix3(z.adv,a)-mix3(z.r,a)))/1000};
const lineH=L=>[Math.max(...L.map(m=>m.top))/1000,-Math.min(...L.map(m=>m.bot))/1000];
const breaks=(M,n)=>{/* n Zeilen, die längste so kurz wie möglich */const N=M.length,w=(i,j)=>lineW(M.slice(i,j),1),B=Array.from({length:n+1},()=>Array(N+1).fill(1e9)),C=Array.from({length:n+1},()=>Array(N+1).fill(0));B[0][0]=0;for(let k=1;k<=n;k++)for(let j=k;j<=N;j++)for(let i=k-1;i<j;i++){if(M[i]&&M[i].glue)continue;const c=Math.max(B[k-1][i],w(i,j))+w(i,j)**2*1e-4;if(c<B[k][j]){B[k][j]=c;C[k][j]=i}}
  if(B[n][N]>=1e9)return null;const R=[];let j=N;for(let k=n;k>0;k--){const i=C[k][j];R.unshift(M.slice(i,j));j=i}return R};
const lay=(L,x,y,s,a)=>{let c=x-mix3(L[0].l,a)*s/1000;return L.map((m,i)=>{if(i&&!m.glue)c+=SP(m,a)*s/1000;const p=[c,y,s,a];c+=mix3(m.adv,a)*s/1000;return p})};
/* Wörter in ein Feld setzen: Zeilenzahl und Breite so, dass das Feld voll wird */
function block(M,x,y,w,h,o){o=o||{};if(!M.length)return[];const gap=o.gap??22;let best=null;for(let n=1;n<=Math.min(M.length,o.max||8);n++){const L=breaks(M,n);if(!L)continue;const mm=L.map(lineH),H_=h-gap*(n-1),tall=a=>L.reduce((s,l,i)=>s+w/lineW(l,a)*(mm[i][0]+mm[i][1]),0);let a,f=1,sc;if(tall(0)<H_){a=0;sc=tall(0)/H_}else if(tall(2)>H_){a=2;f=H_/tall(2);sc=f}else{let lo=0,hi=2;for(let i=0;i<22;i++){const q=(lo+hi)/2;if(tall(q)>H_)lo=q;else hi=q}a=(lo+hi)/2;sc=1.02-Math.abs(a-.8)*.07}
    const s=L.map(l=>w/lineW(l,a)*f),r=Math.max(...s)/Math.min(...s);sc-=Math.max(0,r-1.45)*.11;if(!best||sc>best.sc)best={L,mm,a,f,s,sc,h:s.reduce((q,z,i)=>q+z*(mm[i][0]+mm[i][1]),0)+gap*(n-1)}}
  let cy=y+(o.va==='t'?0:o.va==='b'?h-best.h:(h-best.h)/2);const R=[];best.L.forEach((l,i)=>{const s=best.s[i],lw=lineW(l,best.a)*s,lx=x+(o.al==='r'?w-lw:o.al==='c'?(w-lw)/2:0);cy+=s*best.mm[i][0];R.push(...lay(l,lx,cy,s,best.a));cy+=s*best.mm[i][1]+gap});R.w=Math.max(...best.L.map((l,i)=>lineW(l,best.a)*best.s[i]));R.fit=best;return R}
/* eine schmale Zeile, linksbündig */
function row(M,x,y,w,h,a0){if(!M.length)return[];let s=h/CAP,a=a0??1.15;if(lineW(M,a)*s>w){let lo=0,hi=a;for(let i=0;i<20;i++){const q=(lo+hi)/2;if(lineW(M,q)*s>w)hi=q;else lo=q}a=lo}const f=lineW(M,a)*s;if(f>w)s*=w/f;const R=lay(M,x,y+(h+s*CAP)/2,s,a);R.w=Math.min(f,w);return R}
/* ---------- Text aus dem Deck ---------- */
let X_={};const tmp=document.createElement('i'),clean=v=>{const t=PJ._.tx(v);if(!t)return'';tmp.innerHTML=PJ._.md(plain(t.text));return tmp.textContent.replace(/\s+/g,' ').trim()};
const caps=t=>t.replace(/ß/g,'ẞ').toLocaleUpperCase(X_.lang||'de'),words=(t,raw)=>(raw?t:caps(t)).split(' ').filter(Boolean).map(word);
const put=(it,id,M,P)=>M.forEach((m,i)=>{it[id+i]={m,v:P[i]}}),shift=(P,dy)=>P.map(p=>[p[0],p[1]+dy,p[2],p[3]]);
/* kleine Schrift in einer Lücke */
const small=o=>box({cls:'t',max:54,min:26,...o});
/* Zeilen, von denen eine groß ist. L = [{M, sub}], j = die große, seen = wie viele schon da sind */
function rows(L,R,j,seen,sub,id){const it={},tx={},n=L.length,k=Math.min(n,seen),th=Math.min(sub?92:86,R.h*.44/Math.max(1,n-1)),gap=34,small=k-1,big=R.h-small*(th+gap);let y=R.y;
  L.forEach((r,i)=>{const cur=i===j,out=i>=k,h=cur||out?(out?R.h-i*(th+gap):big):th,hs=r.sub?Math.min(170,h*.32):0,yy=out?R.y+i*(th+gap):y;let P;if(cur||out)P=block(r.M,BL,yy,BW,h-hs-(r.sub?18:0),{gap:20});else P=row(r.M,64,yy,r.sub?760:1792,th*.82);const d=out?1180:0;put(it,id+i+'_',r.M,shift(P,d));
    if(r.sub)tx[id+i]=cur||out?[64,yy+h-hs+d+12,1]:[Math.max(900,64+(P.w||0)+60),yy+th*.41-44,.74];if(!out)y+=h+gap});return{it,tx}}
const SL={
title(s,n,P){const M=words(clean(s.title)),b=s.sub?150:0,f=n%2;P.st=[{it:{}}];put(P.st[0].it,'t',M,block(M,BL,f?b-4:-16,BW,1112-b));if(s.sub)P.h+=small({x:64,y:f?34:948,w:1792,h:92,max:64,va:'m',v:s.sub})},
number(s,n,P){const q=shares(s),v=value(s),V=v&&v.v?v.v:[v],L=s.kind&&s.label&&s.title?s.label+' · '+clean(s.title):s.label||s.title,f=n%2,Q=V.map(x=>words(clean(x),true)),k=V.length;
  /* Schmale Zahl: Beschriftung neben ihr. Breite Zahl: Streifen darüber oder darunter */
  const full=block(Q[0],BL,40,BW,s.src?940:1000,{va:'m',al:f?'r':'l'}),side=full.w<1240&&k===1,bh=L?200:0,y0=side?40:f?bh:-10,hh=(side?1000:1090-bh)-(s.src&&(side||f)?60:0);P.st=V.map(()=>({it:{}}));
  Q.forEach((M,i)=>{const B=side?full:block(M,BL,y0,BW,hh);V.forEach((_,j)=>put(P.st[j].it,'v'+i+'_',M,shift(B,(i-j)*1200)))});
  if(q)P.st.forEach((z,j)=>{z.fill=q[j]??q[q.length-1];z.box=[y0,hh]});
  if(L)P.h+=side?small({x:f?64:full.w+40,y:140,w:1920-full.w-150,h:800,max:92,va:'b',v:L}):small({x:64,y:f?30:898,w:1792,h:140,max:78,va:'m',v:L});P.k=Math.max(k-1,stepsIn(L))},
text(s,n,P){const p=list(s.points);if(!p.length){const one=!s.title||!s.text,M=words(clean(s.title||s.text)),f=n%2;P.st=[{it:{}}];put(P.st[0].it,'t',M,one?block(M,BL,-16,BW,1112):block(M,BL,f?330:-16,BW,766));if(!one)P.h+=small({x:64,y:f?44:792,w:1792,h:246,max:66,va:'m',v:s.text});return}
  const top=(s.title?118:0),bot=s.text?96:0,L=p.map(q=>({M:words(clean(q))})),all=s.build==='none'||p.length<2;if(s.title)P.h+=small({x:64,y:32,w:1792,h:72,max:56,va:'m',v:s.title,tag:'h2',cls:'h2'});if(s.text)P.h+=small({x:64,y:986,w:1792,h:70,max:42,va:'m',v:s.text});SL._rows(L,{y:top||-16,h:1096-top-bot-(s.src?0:0)},all,P)},
_rows(L,R,all,P,sub){const n=L.length;if(all){const h=(R.h-26*(n-1))/n,it={},tx={};L.forEach((r,i)=>{const y=R.y+i*(h+26),hs=r.sub?Math.min(120,h*.34):0;put(it,'r'+i+'_',r.M,block(r.M,BL,y,BW,h-hs,{gap:16}));if(r.sub)tx['r'+i]=[64,y+h-hs+10,.8]});P.st=[{it,tx}];return}
  P.st=L.map((_,j)=>rows(L,R,j,j+1,sub,'r'));P.k=n-1},
cards(s,n,P){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),top=s.title?118:0;if(s.title)P.h+=small({x:64,y:32,w:1792,h:72,max:56,va:'m',v:s.title,tag:'h2',cls:'h2'});
  C.forEach((c,i)=>{if(c.text)P.h+=box({k:'mv',x:0,y:0,w:1500,h:150,max:62,min:32,g:'c',v:c.text,attrs:` data-tx="r${i}"`})});SL._rows(C.map(c=>({M:words(clean(c.head||c.text)),sub:c.head&&c.text})),{y:top||-16,h:1096-top-(C.some(c=>c.text)?36:0)},s.build==='all',P,1)},
big(s,n,P){const M=words(clean(s.text||s.title));P.st=[{it:{}}];put(P.st[0].it,'t',M,block(M,BL,-16,BW,1112))},
quote(s,n,P){const Q=PJ._.QM[String(X_.lang||'de').slice(0,2)]||PJ._.QM.de,M=words(clean(s.quote||s.text).replace(/^["„“«]|["“”»]$/g,'')),q=[word(Q[0])],it={};put(it,'q',q,block(q,60,40,1100,900,{va:'t'}));it.q0.r=1;put(it,'t',M,block(M,64,s.author?90:110,1792,s.author?800:860,{gap:26}));P.st=[{it}];if(s.author)P.h+=small({x:64,y:930,w:1792,h:80,max:56,va:'m',v:s.author})},
question(s,n,P){const t=clean(s.question||s.title).replace(/\s*\?+$/,''),M=words(t),q=word('?'),A=s.answer?words(clean(s.answer)):null,a={},b={};
  const hh=s.src?1030:1112;put(a,'f',M,block(M,BL,-16,1230,hh));put(a,'z',[q],block([q],1268,-40,720,s.src?1060:1170,{al:'c'}));if(!A){P.st=[{it:a}];return}
  const R=row([...M,{...q,glue:true}],64,40,1792,62);put(b,'f',M,R.slice(0,-1));put(b,'z',[q],R.slice(-1));const B=block(A,BL,150,BW,s.src?870:946);put(a,'a',A,shift(B,1150));put(b,'a',A,B);P.st=[{it:a},{it:b}];P.k=1},
compare(s,n,P){const foc=s.build!=='none',S=[s.left||{},s.right||{}],top=s.title?118:0,Y=top||10,HH=1050-Y;if(s.title)P.h+=small({x:64,y:32,w:1792,h:72,max:56,va:'m',v:s.title,tag:'h2',cls:'h2'});
  const L=S.map((c,i)=>{const t=[c.text,...list(c.points).map(p=>clean(p))].filter(Boolean).join(' · ');if(t)P.h+=box({k:'mv',x:0,y:0,w:1792,h:120,max:58,min:28,g:'c',v:t,attrs:` data-tx="r${i}"`});return{M:words(clean(c.head||'')),sub:t}});
  const at=(h0,h1)=>{const it={},tx={};let y=Y;[h0,h1].forEach((h,i)=>{const r=L[i],hs=r.sub?118:0,big=h>240;put(it,'r'+i+'_',r.M,big?block(r.M,BL,y,BW,h-hs-14,{va:'m'}):row(r.M,64,y,700,h*.6));if(r.sub)tx['r'+i]=big?[64,y+h-hs,1]:[860,y+h*.3-36,.74];y+=h+30});return{it,tx}},e=(HH-30)/2,t=150;P.st=foc?[at(e,e),at(HH-30-t,t),at(t,HH-30-t)]:[at(e,e)];P.k=foc?2:0},
chart(s,n,P){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n,P);const B=list(s.bars).slice(0,9),m=B.length||1,A=B.map(b=>list(b.value).map(Number)),ks=Math.max(1,...A.map(v=>v.length)),at=(v,k)=>v[Math.min(k,v.length-1)],mx=s.max||Math.max(1e-9,...A.flat()),gap=m>5?14:22,w=(1920-128-gap*(m-1))/m,base=960,top=s.title?300:170,dec=s.dec??Math.max(...A.flat().map(q=>(String(q).split('.')[1]||'').length)),F_=v=>FORM.num(v,{dec})+(s.suf||'');
  if(s.title)P.h+=small({x:64,y:34,w:1792,h:96,max:74,va:'t',v:s.title,tag:'h2',cls:'h2'});const long=A.map(v=>v.map(F_).reduce((a,b)=>b.length>a.length?b:a)),hv=Math.min(118,...long.map(t=>{const M=words(t,true);return w*.98/lineW(M,.35)*CAP}));
  B.forEach((b,i)=>{P.h+=small({x:64+i*(w+gap),y:base+20,w:w+gap-10,h:80,max:46,min:20,g:'l',v:b.label})});
  P.st=Array.from({length:ks},(_,k)=>({it:{},bars:A.map((v,i)=>[64+i*(w+gap),w,Math.max(8,at(v,k)/mx*(base-top)),B[i].hl?1:0,at(v,k)]),base,hv,wide:Math.min(1.2,...long.map(t=>{const M=words(t,true);let a=2;while(a>0&&lineW(M,a)*hv/CAP>w)a-=.05;return Math.max(0,a)})),F_}));P.k=ks-1},
image(s,n,P){const src=PJ._.imgSrc(s.img,X_),M=s.title?words(clean(s.title)):[],it={},f=n%2;photo(src);
  if(s.fit==='full'){const h=s.text?250:310,B=block(M,64,1080-60-h-(s.text?92:0),1500,h,{va:'b',gap:44,max:3});put(it,'t',M,B);P.st=[{it,img:[src,0,0,1920,1080],plate:M.length?1:0}];if(s.text)P.h+=`<div class="on">${small({x:64,y:940,w:1500,h:80,max:48,va:'m',v:s.text})}</div>`;if(s.credit)P.h+=`<div class="cr">${box({k:'d-src',x:1150,y:38,w:690,h:32,max:22,min:16,al:'r',v:s.credit})}</div>`;return}
  const tb=M.length?270:0,cb=s.text?96:s.credit?46:0,ph=1080-tb-cb-(tb?24:0);put(it,'t',M,block(M,BL,f?cb-6:ph+24,BW,tb,{gap:16}));P.st=[{it,img:[src,0,f?1080-ph:0,1920,ph]}];
  if(s.text)P.h+=small({x:64,y:f?8:1080-cb+4,w:s.credit?1300:1792,h:cb-16,max:46,min:24,va:'m',v:s.text});if(s.credit)P.h+=box({k:'d-src',x:1384,y:f?38:1036,w:456,h:32,max:22,min:16,al:'r',v:s.credit})},
custom(s,n,P){P.h+=s.html||'';P.st=[{it:{}}];P.k=s.steps||0}};
SL.figure=SL.stage=(s,n,P)=>s.text&&!s.title?SL.big(s,n,P):SL.text(s,n,P);
/* ---------- Farben: Grund und Zeichen wechseln reihum, die Zeichenfarbe ist der nächste Grund ---------- */
const cyc=()=>{if(X_.cyc)return X_.cyc;const c=n=>DESIGN.col(n),bg=c('--bg'),ac=c('--accent'),ink=c('--ink');return X_.cyc=[bg,ac,lum(ink)<.3?[255,255,255]:[14,14,18],ink]};
const tone=i=>{const c=cyc(),g=c[i%4],k=c[(i+1)%4],o=[c[(i+2)%4],c[(i+3)%4]];return{g,k,z:onto(g,...o),t:onto(g,...c.filter(q=>q!==g)),gh:K.mix(g,k,.2)}};
/* ---------- Szene zeichnen (Koordinaten der Folie) ---------- */
const flat=q=>{const r=[];for(const id in q.it)r.push(...q.it[id].v);return r},spread=(q,x)=>{let j=0;const o={};for(const id in q.it){o[id]=x.slice(j,j+4);j+=4}return o};
const PC=new Map();const drawWord=(g,m,v)=>{const[x,y,s,a]=v;if(y<-60&&y-s*m.bot/1000<-10||y-s*m.top/1000>1100||s<.5)return;g.save();g.translate(x,y);g.scale(s/1000,-s/1000);const k=m.t+'|'+a.toFixed(3);let p=PC.get(k);if(!p){p=path(m,a);if(PC.size>400)PC.clear();PC.set(k,p)}g.fill(p);if(m.g.some(q=>q.fb)){g.scale(1,-1);g.font='900 1000px system-ui,sans-serif';let c=0;m.g.forEach(q=>{const w=mix3(q.adv,a);if(q.fb){g.save();g.translate(c,0);g.scale(w/q.adv[1],1);g.fillText(q.fb,0,0);g.restore()}c+=w})}g.restore()};
function scene(g,sc,o){const q=sc.q,T=sc.tone,css=K.css,it=sc.it,ink=o&&o.mask?'#f00':css(T.k);
  if(q.img){if(!o){const p=photo(q.img[0]),[,x,y,w,h]=q.img;g.fillStyle=css(T.gh);g.fillRect(x,y,w,h);if(p.ok)g.drawImage(p.im,...crop(p,w,h),x,y,w,h)}else{g.clearRect(...q.img.slice(1))}}
  if(q.plate){/* Zeilen auf Streifen in der Grundfarbe */const L={};for(const id in it){const m=q.it[id].m,v=it[id],k=v[1].toFixed(0),b=L[k]||(L[k]=[1e9,-1e9,1e9,-1e9]);b[0]=Math.min(b[0],v[0]+mix3(m.l,v[3])*v[2]/1000);b[1]=Math.max(b[1],v[0]+mix3(m.r,v[3])*v[2]/1000);b[2]=Math.min(b[2],v[1]-m.top*v[2]/1000);b[3]=Math.max(b[3],v[1]-m.bot*v[2]/1000)}if(!o){g.fillStyle=css(T.g);for(const k in L){const b=L[k];g.fillRect(b[0]-26,b[2]-24,b[1]-b[0]+52,b[3]-b[2]+48)}}}
  const all=()=>{for(const id in it)if(!q.it[id].r)drawWord(g,q.it[id].m,it[id])};
  for(const id in it)if(q.it[id].r&&!o){g.fillStyle=css(T.gh);drawWord(g,q.it[id].m,it[id])}
  if(q.fill!=null){const y=q.box[0]+q.box[1]*(1-sc.fill/100);if(!o){g.fillStyle=css(K.mix(T.g,T.k,.26));all()}g.save();g.beginPath();g.rect(-40,y,2000,1200);g.clip();g.fillStyle=ink;all();g.restore()}else{g.fillStyle=ink;all()}
  if(q.bars)q.bars.forEach(([x,w,,hl],i)=>{const h=sc.bars[i];if(!(h>.3)||o&&hl)return;g.fillStyle=hl&&!o?css(T.z):ink;g.fillRect(x,q.base-h,w,h);if(!o){const M=words(q.F_(sc.vals[i]),true),s=q.hv/CAP,y=q.base-h-20+s*Math.min(...M.map(m=>m.bot))/1000;lay(M,x,y,s,q.wide).forEach((v,j)=>drawWord(g,M[j],v))}})}
/* ---------- Wohin die Kamera hineinfährt: die größte 16:9-Fläche, die ganz in der Zeichenfarbe liegt ---------- */
let mk=null;const AC=new Map();function door(i,k){const key=i+'|'+k;if(AC.has(key))return AC.get(key);const w=320,h=180,g=mk||(mk=Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d',{willReadFrequently:true})),q=DESIGN.stOf(i,k);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);let out=null;if(q&&q.it){g.setTransform(w/W,0,0,h/H,0,0);scene(g,{q,tone:tone(i),it:spread(q,flat(q)),fill:q.fill,bars:(q.bars||[]).map(b=>b[2]),vals:[]},{mask:1});
    const d=g.getImageData(0,0,w,h).data,S=new Int32Array((w+1)*(h+1));for(let y=0;y<h;y++){let r=0;for(let x=0;x<w;x++){r+=d[(y*w+x)*4+3]>250?1:0;S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+r}}
    const any=(bw,all)=>{const bh=Math.max(1,Math.round(bw*9/16));let b=null,bd=1e9;for(let y=2;y+bh<h-2;y++)for(let x=2;x+bw<w-2;x++){if(S[(y+bh)*(w+1)+x+bw]-S[y*(w+1)+x+bw]-S[(y+bh)*(w+1)+x]+S[y*(w+1)+x]===bw*bh){if(!all)return true;const e=(x+bw/2-w/2)**2+((y+bh/2-h/2)*1.4)**2;if(e<bd){bd=e;b=[(x+bw/2)*W/w,(y+bh/2)*H/h]}}}return b};
    let lo=2,hi=200;if(any(3)){while(hi-lo>1){const m=(lo+hi)>>1;if(any(m))lo=m;else hi=m}const u=Math.max(3,Math.floor(lo*.86)),c=any(u,true);out={c,q:Math.min(.3,(u-1.5)*W/w/W)}}}
  if(!out)out={c:[960,560],q:.05};AC.set(key,out);return out}
/* ---------- Kamera: Szenen stecken ineinander, D = Tiefe (ganze Zahl = eine Folie füllt das Bild) ---------- */
const Q0=.09,at=(S,s)=>{const f=S.D-s;if(f>=0){const l=S.ln.get(s);if(f<1e-6)return[1,0,0];if(!l){const z=Math.pow(Q0,-f);return[z,960*(1-z),540*(1-z)]}const z=Math.pow(l.q,-f),p=[0,1].map(j=>(l.c[j]-l.q*[960,540][j])/(1-l.q));return[z,p[0]*(1-z),p[1]*(1-z)]}
  const l=S.ln.get(s-1);if(!S.sl.has(s-1)||!l){const z=Math.pow(Q0,-f);return[z,960*(1-z),540*(1-z)]}const o=at(S,s-1);return[o[0]*l.q,(l.c[0]-960*l.q)*o[0]+o[1],(l.c[1]-540*l.q)*o[0]+o[2]]};
/* Vorwärts werden die Wörter erst schmal und rücken dann hoch, rückwärts umgekehrt: So laufen sie aneinander vorbei statt durcheinander */
const words3=(s,a,du,dir)=>{if(!a.length)return;const n=a.length/4,X=[],Y=[];for(let i=0;i<n;i++){X.push(a[i*4],a[i*4+2],a[i*4+3]);Y.push(a[i*4+1])}const go=()=>{if(!s.vx||!s.vy)return;const r=[];for(let i=0;i<n;i++)r.push(s.vx[i*3],s.vy[i],s.vx[i*3+1],s.vx[i*3+2]);s.it=spread(s.q,r)};
  flow(s.o,'wx',X,du*.8,x=>{s.vx=x.slice();go()},{ease:HEAVY,dl:dir<0?du*.2:0});flow(s.o,'wy',Y,du*.8,x=>{s.vy=x.slice();go()},{ease:HEAVY,dl:dir>0?du*.2:0})};
const make=(i,k,grow)=>{const q=DESIGN.stOf(i,k)||{},Q=q.it?q:{it:{}},s={i,k,q:Q,tone:tone(i),o:{isConnected:true},it:spread(Q,flat(Q)),fill:Q.fill,bars:(Q.bars||[]).map(b=>b[2]),vals:(Q.bars||[]).map(b=>b[4]),tx:Object.assign({},Q.tx)};
  words3(s,flat(Q),0,0);for(const id in s.tx)flow(s.o,'x'+id,s.tx[id],0,x=>{s.tx[id]=x.slice()});if(grow!=null){if(Q.fill!=null){s.fill=0;flow(s.o,'fill',[Q.fill],1300,x=>{s.fill=x[0]},{from:[0],dl:grow,ease:HEAVY})}if(Q.bars){const a=Q.bars.flatMap(b=>[b[2],b[4]]),p=x=>{s.bars=s.bars.map((_,j)=>x[j*2]);s.vals=s.vals.map((_,j)=>x[j*2+1])};p(a.map(()=>0));flow(s.o,'bars',a,1300,p,{from:a.map(()=>0),dl:grow,ease:HEAVY})}}
  else{if(Q.fill!=null)flow(s.o,'fill',[Q.fill],0,x=>{s.fill=x[0]});if(Q.bars)flow(s.o,'bars',Q.bars.flatMap(b=>[b[2],b[4]]),0,()=>{})}return s};
const turn=(s,k,du)=>{const Q=DESIGN.stOf(s.i,k),fwd=k>=s.k;s.k=k;if(!Q||!Q.it||Q===s.q)return;s.q=Q;words3(s,flat(Q),du,fwd?1:-1);for(const id in Q.tx||{})flow(s.o,'x'+id,Q.tx[id],du,x=>{s.tx[id]=x.slice()},{ease:HEAVY});if(Q.fill!=null)flow(s.o,'fill',[Q.fill],du,x=>{s.fill=x[0]},{ease:HEAVY});if(Q.bars)flow(s.o,'bars',Q.bars.flatMap(b=>[b[2],b[4]]),du,x=>{s.bars=s.bars.map((_,j)=>x[j*2]);s.vals=s.vals.map((_,j)=>x[j*2+1])},{ease:HEAVY})};
/* Kleine Schrift hängt an der Folie: fährt mit der Kamera mit und ist nur nah am Ziel zu sehen */
const texts=(el,s)=>{for(const e of el._mv||(el._mv=[...el.querySelectorAll('.d-b.mv')])){const p=s.tx[e.dataset.tx];if(!p)continue;const t=`translate(${p[0].toFixed(2)}px,${p[1].toFixed(2)}px) scale(${p[2].toFixed(4)})`;if(e._t!==t){e._t=t;e.style.transform=t}}};
const seat=(st,S)=>{for(const el of st.querySelectorAll(':scope>.slide')){if(el._i===undefined)continue;let s=null;for(const[n,q]of S.sl)if(q.i===el._i)s=n;const f=s==null?9:Math.abs(S.D-s);if(el._out&&f>.97){el.remove();continue}const o=1-K.clamp((f-.015)/.26),t=f<1e-5?'':(m=>`translate(${m[1].toFixed(3)}px,${m[2].toFixed(3)}px) scale(${m[0].toFixed(5)})`)(o>0?at(S,s):[1,0,0]);if(el._tt!==t){el._tt=t;el.style.transform=t;el.style.transformOrigin='0 0'}const v=o>=.9999?'':o.toFixed(4);if(el._oo!==v){el._oo=v;el.style.opacity=v}if(s!=null)texts(el,S.sl.get(s))}};
return{
setup(spec){X_=spec;WM.clear();return{}},
slide(s,i,X){const L=s.layout||(s.html?'custom':'text');if(!SL[L]||L[0]==='_')throw new Error(`Folie ${i+1}: unbekannte Vorlage "${L}"`);X.n=X.n||{};const n=X.n[L]=(X.n[L]??-1)+1,P={h:'',st:[{it:{}}],k:0};SL[L](s,n,P);if(s.src)P.h+=box({k:'d-src',x:1040,y:1038,w:800,h:32,max:22,min:17,al:'r',v:s.src,dl:500});if(s.tag&&!s.src)P.h+=box({k:'d-tag',x:1056,y:1036,w:800,h:32,max:24,min:16,al:'r',v:s.tag});
  return{html:`<div class="p-w" data-c="${i}">${P.h}</div>`,steps:Math.max(P.k,P.st.length-1),st:P.st}},
end(){return{st:[{it:{}}]}},
/* Farben stehen erst fest, wenn das CSS da ist */
mount(sec){const c=K.css,vars=i=>{const T=tone(i);return`;--bg:${c(T.g)};--ink:${c(T.t)};--mute:${c(T.t)};--soft:${c(K.mix(T.t,T.g,.22))};--accent:${c(T.t)}`};for(const e of sec.querySelectorAll('.p-w'))e.style.cssText+=vars(+e.dataset.c);
  const h=sec.querySelector(':scope>.quellen .q-h');if(h){h.closest('.quellen').style.cssText+=vars(sec._n??X_.slides.length);const e=DESIGN.stOf(X_.slides.length,0);if(!e.it.t0){const M=words(h.firstChild.textContent.trim());put(e.it,'t',M,block(M,BL,-16,BW,300))}}},
layer:()=>({screen:true,
warm(j,f){const q=DESIGN.stOf(j,0);if(!q||!q.img)return true;const p=photo(q.img[0],f);return p.ok},
init(){return{D:0,T:0,sl:new Map(),ln:new Map()}},
show(st,S,id,L,i,k,dir,first,same){if(same&&S.sl.has(S.T)){turn(S.sl.get(S.T),k,reduced?0:950);return 1}
  if(first||!S.sl.size){S.sl=new Map([[0,make(i,k,reduced?null:700)]]);S.ln.clear();S.T=0;S.D=reduced?0:-.5;flow(st,'tiefe',[0],reduced?0:1500,x=>{S.D=x[0]},{from:[S.D],ease:RISE});return 2.2}
  const t=S.T+(dir<0?-1:1),m=Math.min(S.T,t),was=S.sl.get(t);if(was&&was.i===i)turn(was,k,reduced?0:950);else{S.sl.set(t,make(i,k,dir<0||reduced?null:820));S.ln.delete(t);if(dir<0)S.ln.delete(t-1);S.ln.delete(m)}
  if(!S.ln.has(m)){const o=S.sl.get(m);S.ln.set(m,door(o.i,o.k))}S.T=t;const far=Math.abs(t-S.D),v=((st._flow&&st._flow.tiefe||{}).v||[0])[0]*(t-S.D);let du=reduced?0:1150+350*Math.max(0,far-1)+(dir<0?-100:0);
  /* schon mit viel Schwung in die richtige Richtung unterwegs: früher ankommen statt übers Ziel hinaus */if(v>0&&du)du=Math.max(260,Math.min(du,2.4*far*far/v));flow(st,'tiefe',[t],du,x=>{S.D=x[0]},{ease:ZOOM});return du/1000+1.1},
update(st,S){if(Math.abs(S.D-S.T)<1e-6&&S.sl.size>1){const q=S.sl.get(S.T);S.sl=new Map([[S.T,q]]);S.ln.clear()}seat(st,S)},
paint(g,S){if(!S.sl.size)return;let b=Math.floor(S.D+1e-9);const css=K.css;while(!S.sl.has(b)&&b<S.D+3)b++;const o=S.sl.get(b);if(!o)return;g.fillStyle=css(o.tone.g);g.fillRect(0,0,W,H);
  for(let s=b;S.sl.has(s)&&s<S.D+3;s++){const[z,x,y]=at(S,s),q=S.sl.get(s);if(z<.004)break;g.save();g.translate(x,y);g.scale(z,z);if(s>b){g.beginPath();g.rect(0,0,W,H);g.clip();g.fillStyle=css(q.tone.g);g.fillRect(0,0,W,H);/* das nächste Zeichen steht nicht plötzlich da, es taucht beim Losfahren auf */g.globalAlpha=K.clamp((S.D-s+1)/.09)}if(g.globalAlpha>.003)scene(g,q);g.restore();if(!S.ln.has(s))break}},
stat(S,id,L,i,k){S.D=0;S.T=0;S.sl=new Map([[0,make(i,k)]]);S.ln=new Map()}}),
way:()=>({base:650,
/* Beim Folienwechsel steht die kleine Schrift schon in ihrer Folie. Nur auf einen Klick und ganz am Anfang schiebt sie sich aus ihrer Zeile */
in(e,dl,dir,first){if(e.classList.contains('mv')||first===false)return;if(!e.classList.contains('d-b')){if(first)glide(e,'in',{},{from:{o:0},duration:500,delay:dl,flat:true});return}const n=e.firstElementChild,Fl=n._flow&&n._flow.zeile;e.classList.add('cut');mvOn(n);flow(n,'zeile',[0],first?900:650,x=>{n.style.translate=x[0]<1e-4?'':`0 ${(x[0]*105).toFixed(3)}%`},{from:Fl&&Fl.on?undefined:[1],dl:first?650+dl*.4:dl,ease:RISE,done(){e.classList.remove('cut')}})},
out(e){fade(e,false,0,300)},
leave(){},back(){},
still(st,el,i,k){el.style.transform='';el.style.opacity='';const q=DESIGN.stOf(i,k);if(q&&q.tx)texts(el,{tx:q.tx})},
step(){}})
}})());
