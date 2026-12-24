/* ===== Design "faden": ein Faden ohne Ende =====
   Ein einziger Faden kommt links herein und geht rechts wieder hinaus, auf jeder Folie, er reißt nie ab. Er biegt sich zu dem, was die Folie zeigt: Ziffern, Ring, vollgekritzelte Säulen, Kurve, Waage, Rahmen.
   Beim Text unterstreicht er, worüber gerade gesprochen wird. Die Änderung läuft wie eine Welle von links nach rechts durch den Faden, und der Text wird in derselben Richtung freigegeben.
   Formen kommen aus kit.js (glyphs, arc, curl, scribble) und formen.js (Waage). */
DESIGN.add('faden',(()=>{
const {box,list,shares,value,stepsIn,plain,zeilen,spalte}=DESIGN,N=1300,PI=Math.PI,L0=-180,R0=2100,G_=(laut,ruhig)=>X_.wild?laut:ruhig;let X_={};
/* ---------- Pfade ----------
   Stück = [Punkte, Kraft 0 bis 1 (0 = Ton in Ton, 1 = Tinte), Strichstärke]. weg_() verbindet Stücke zu einem Faden von links nach rechts */
const bogen=(a,b,n=22)=>{const h=Math.max(60,Math.abs(b[0]-a[0])*.5),s=b[0]>=a[0]?1:-1;return Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*u*a[0]+3*u*u*t*(a[0]+h*s)+3*u*t*t*(b[0]-h*s)+t*t*t*b[0],(u*u*u+3*u*u*t)*a[1]+(3*u*t*t+t*t*t)*b[1]]})};
const faden=(yi,S,yo,{v=.0,w=9}={})=>{const a=[];let p=[L0,yi];for(const s of S){const q=s[0][0];a.push([bogen(p,q),s[3]??v,s[4]??w]);a.push(s);p=s[0][s[0].length-1]}a.push([bogen(p,[R0,yo??yi]),v,w]);return a};
const welle=(y,amp=22,w=9)=>[[K.wave(L0,R0,y,amp,1250,.4),1,w]];
/* auf N Punkte verteilen, Ecken leicht runden wie bei einem echten Faden. G = alle Zustände derselben Figur: Jedes Stück behält dann über die Klicks seine eigenen Punkte und kann sich nur dehnen */
const lang=p=>p.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
function legen(S,G){const o={x:new Float64Array(N),y:new Float64Array(N),k:new Float64Array(N),w:new Float64Array(N)},le=S.map(s=>lang(s[0]));let mx=le.map(a=>a+.01);if(G)G.forEach(g=>g().forEach((s,i)=>{mx[i]=Math.max(mx[i],lang(s[0]))}));const sum=mx.reduce((a,b)=>a+b,0);let c=0,z=0;
  S.forEach(([p,k,w],s)=>{c+=mx[s];const e=s===S.length-1?N:Math.round(c/sum*N),n=e-z,P=p.length>1?p:[p[0],p[0]],Q=n>0?K.resample(P,Math.max(2,n+(z?1:0))):[];for(let i=0;i<n;i++){const q=Q[Math.min(Q.length-1,i+(z?1:0))];o.x[z+i]=q[0];o.y[z+i]=q[1];o.k[z+i]=k;o.w[z+i]=w*G_(1,.62)/* ruhig: dünner Faden */}z=e});const tot=sum;
  const m=Math.max(1,Math.min(14,Math.round(9/(tot/N))));for(let z=0;z<2;z++)for(const c of['x','y']){const a=o[c],b=a.slice();for(let i=1;i<N-1;i++){const r=Math.min(m,i,N-1-i);let s=0;for(let q=-r;q<=r;q++)s+=b[i+q];a[i]=s/(2*r+1)}}return o}
/* ---------- Folien ---------- */
const tit=(v,o)=>box({v,x:130,y:84,w:1560,h:120,max:G_(66,58),min:34,tag:'h2',k:'hd',...o});
const zahlTeil=v=>{const m=/^([-−+]?\d[\d.,]*%?)\s*(.*)$/.exec((plain(v)||'').trim());return m&&m[1].replace(/[^0-9]/g,'').length<8?[m[1].replace('−','-'),m[2]]:null};
/* Punkt und Komma ausgemalt statt als kleiner Ring */
const glyphen=(t,x,y,s)=>{const P=K.glyphs(t,x,y,s);let j=0;for(const ch of t){if(ch===' ')continue;const p=P[j++];if(p&&'.,?'.includes(ch)){const u=ch===','?13:p.length;p.splice(u,0,...K.arc(x_(p,u),y_(p,u),s*3,s*3,PI/2,PI*2.5,10))}}return P};
const x_=(p,u)=>{const q=p.slice(Math.max(0,u-12),u).map(a=>a[0]);return(Math.min(...q)+Math.max(...q))/2},y_=(p,u)=>{const q=p.slice(Math.max(0,u-12),u).map(a=>a[1]);return(Math.min(...q)+Math.max(...q))/2};
/* Zahl aus dem Faden: Höhe höchstens H, Breite höchstens B */
const ziffern=(t,x,y,H,B)=>{const s=Math.min(B/K.glyphWidth(t,1),H/160),w=Math.max(12,s*10.5);return{s,w:K.glyphWidth(t,s),h:160*s,S:glyphen(t,x,y,s).map((g,i)=>[g,1,w,0,9])}};
const SL={
title:(s,n)=>({h:box({v:s.title,x:130,y:120,w:1660,h:430,va:'b',max:G_(n?170:200,n?112:132),min:64,tag:n?'h2':'h1',k:'gr'})+box({v:s.sub,x:134,y:596,w:1080,h:200,max:G_(52,46),min:28,k:'nb',dl:220}),k:stepsIn(s.title,s.sub),
  d:[{S:()=>n%2?faden(940,[[[...K.curl(1330,940,26,70),...K.curl(1510,940,28,100),...K.curl(1710,940,30,135)],1,12]],940,{v:1,w:12}):faden(940,[[K.curl(1560,940,G_(52,42),G_(182,138)),1,12]],880,{v:1,w:12})}]}),
text(s){const P=list(s.points),rev=s.build!=='none',n=P.length;
  if(!n){const nur=!s.title||!s.text;return{h:nur?box({v:s.text||s.title,x:130,y:120,w:1560,h:680,va:'m',max:G_(118,84),min:40,k:'gr'}):tit(s.title)+box({v:s.text,x:130,y:250,w:1500,h:560,va:'m',max:G_(92,58),min:36,k:'zl',dl:140}),k:stepsIn(s.title,s.text),d:[{S:()=>welle(912,26)}]}}
  const y0=s.text?400:s.title?236:110,H=Math.min(G_(158,132),(944-y0)/n),y=i=>Math.round(y0+(i+1)*H-6);
  return{h:tit(s.title)+(s.text?box({v:s.text,x:130,y:222,w:1500,h:150,max:48,min:28,k:'nb',dl:80}):'')+zeilen(P,{x:130,w:1330,y:y0,h:n*H,row:H,gap:20,zva:'b',max:G_(72,48),min:28,rev,past:.7,dl:380}),k:Math.max(rev?n-1:0,stepsIn(s.title,s.text,P)),
    /* unterstreicht die Zeile, über die gesprochen wird, und dreht am Ende eine Schlaufe */
    d:gleich(Array.from({length:rev?n:1},(_,i)=>({S:()=>{const a=y(rev?i:n-1);return faden(a,[[[[130,a],[1400,a]],1,9,1],[K.curl(1590,a,24,Math.min(84,(a-90)/2)),1,9,1]],a>760?a:900,{v:1})}})))}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T_=s.title&&s.title!==L?tit(s.title,{max:50,k:'nb'}):'';
  if(q){const cx=1370,cy=500,R=G_(330,280);return{h:T_+box({v,x:130,y:290,w:820,h:270,va:'b',max:G_(270,190),min:80,k:'zahl'})+box({v:L,x:136,y:590,w:740,h:200,max:G_(58,46),min:28,k:'nb',dl:120}),k:Math.max(q.length-1,stepsIn(v,L)),
    /* kommt unten an, läuft links hoch, zeichnet ab oben den Wert und den Rest blass zu Ende */
    d:gleich(q.map(p=>({S:()=>{const a0=-PI/2,a1=a0+K.clamp(p/100,.004,.9999)*PI*2,Y=cy+R;
      return[[[[L0,Y],[cx,Y]],0,9],[K.arc(cx,cy,R,R,PI/2,PI*1.5,60),0,16],[K.arc(cx,cy,R,R,a0,a1,120),1,G_(46,34)],[K.arc(cx,cy,R,R,a1,PI*2.5,110),0,16],[[[cx,Y],[R0,Y]],0,9]]}})))}}
  const V=(v&&v.v?v.v:[v]).map(zahlTeil);
  if(V.every(Boolean)&&!(typeof v==='object'&&v.fx&&!v.v)){const e=V[V.length-1][1],H=G_(e||L?430:520,e||L?360:430),B=e?1130:1600,Z=V.map(z=>ziffern(z[0],150,200,H,B)),yu=Math.round(200+Math.max(...Z.map(z=>z.h))),ko=V.some(z=>/,/.test(z[0]))?Math.round((yu-200)*.15):0;
    return{h:T_+`<p class="nur-text" data-in="0">${plain(v&&v.v?v.v[v.v.length-1]:v)}</p>`+(e?box({v:e,x:Math.round(150+Math.max(...Z.map(z=>z.w))+70),y:yu-170,w:Math.round(1790-220-Math.max(...Z.map(z=>z.w))),h:166,va:'b',max:G_(120,80),min:34,k:'zahl',dl:420}):'')+box({v:L,x:150,y:yu+70+ko,w:1560,h:170-ko/2,max:G_(62,48),min:30,k:'nb',dl:300}),k:Math.max(V.length-1,stepsIn(L)),
      d:Z.map(z=>({S:()=>{const u=200+z.h+30;return faden(200+z.h*.97,[...z.S,[[[150+z.w+90,u],[1700,u]],0,9]],u)}}))}}
  return{h:T_+box({v,x:130,y:230,w:1660,h:360,va:'b',max:G_(300,220),min:80,k:'zahl'})+box({v:L,x:136,y:630,w:1560,h:180,max:G_(62,48),min:30,k:'nb',dl:140}),k:stepsIn(v,L),d:[{S:()=>welle(912,26)}]}},
/* Lasso um den Satz */
big:(s,n)=>({h:box({v:s.text||s.title,x:320,y:210,w:1280,h:620,va:'m',al:'c',max:G_(158,108),min:46,k:'gr'}),k:stepsIn(s.text||s.title),
  d:[{S:()=>{const o=n%2,P=Array.from({length:101},(_,i)=>{const u=i/100,a=PI/2-u*PI*2,r=1-.045*Math.sin(u*PI)-.03*u,c=Math.cos(a),q=Math.sin(a),y=520+410*r*Math.sign(q)*Math.pow(Math.abs(q),.78);return[960+840*r*Math.sign(c)*Math.pow(Math.abs(c),.78),o?1040-y:y]});return faden(o?40:1000,[[P,1,12]],o?30:1010,{v:1,w:12})}}]}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:130,y:330,w:1600,h:430,va:'m',max:G_(112,78),min:38,k:'gr'})+box({v:s.author,x:134,y:800,w:1300,h:80,max:46,min:28,k:'nb',dl:220}),k:t.steps,
  d:[{S:()=>faden(270,[[[...K.curl(230,270,18,70),...K.curl(420,270,18,70)],1,16,1]],270,{v:1})}]}},
/* offene Frage: Der Faden steht als Fragezeichen da. Antwort: Er zieht sich gerade und unterstreicht sie */
question(s){const Q=s.question||s.title,A=s.answer,g=()=>{const z=4.9;return faden(66,[[[[L0+40,66],[1000,66]],0,9],...glyphen('?',1290,120,z).map(p=>[p,1,46])],140+150*z)};
  return{h:A?box({v:Q,x:130,y:150,w:1060,h:680,va:'m',max:G_(140,100),min:44,tag:'h2',k:'gr',until:1})+box({v:Q,x:130,y:130,w:1500,h:120,va:'b',max:50,min:28,k:'nb',step:1,dl:260})+box({v:A,x:130,y:290,w:1640,h:500,va:'b',max:G_(140,92),min:40,k:'gr',step:1,dl:360}):box({v:Q,x:130,y:150,w:1060,h:680,va:'m',max:G_(140,100),min:44,tag:'h2',k:'gr'}),k:A?1:0,
    d:A?[{S:g},{S:()=>[[[[L0,850],[R0,850]],1,14]]}]:[{S:g}]}},
/* Waage: Bei echten Mengen hängt sie zur schwereren Seite, sonst neigt sie sich dahin, worüber gesprochen wird */
compare(s){const foc=s.build!=='none',M=DESIGN.mengen(s,X_.lang),fest=M?K.clamp(Math.log2(M.b/M.a)*.5,-1,1):0,T=k=>M?fest:k===1?-.62:k===2?.62:0,w=700,o={y:772,w,al:'c',ph:200,row:66,max:G_(72,54),tmax:G_(72,50),pmax:42,foc:.7,th:64};
  return{h:tit(s.title,{al:'c',x:180,y:56,h:96,max:54})+spalte(s.left,1,{...o,x:210})+spalte(s.right,2,{...o,x:1010}),k:foc?2:0,
    d:gleich((foc?[0,1,2]:[0]).map(k=>({S:()=>FORM.KINDS.line.scale({tilt:T(k)},[460,150,1000,500]).pieces.filter(q=>q[0].length>3).map(([p])=>[p,1,11]).reduce((_,q)=>faden(q[0][0][1],[q],q[0][0][1]),0)})))}},
cards(s){const C=list(s.cards).slice(0,5).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',W=1700/n,x=i=>Math.round(130+i*W),w=Math.round(W-50),y=s.title?462:380,on=i=>({step:all?null:i,past:!all&&i<n-1?.7:null});
  return{h:tit(s.title)+C.map((c,i)=>box({v:c.head,x:x(i),w,y:y+44,h:170,max:G_(78,54),min:28,g:'kk',k:'vk',dl:all?200+i*90:i?260:300,...on(i)})+box({v:c.text,x:x(i),w,y:y+230,h:250,max:G_(46,40),min:25,g:'kt',k:G_('nb','kx'),dl:all?260+i*90:i?340:380,...on(i)})).join(''),k:all?0:n-1,
    /* Stationen: Jede Karte ist eine Schlaufe, die aktuelle ist groß */
    d:gleich(Array.from({length:all?1:n},(_,k)=>({S:()=>faden(y,C.map((_,i)=>{const da=all||i<=k,b=!da?.01:all?62:i===k?96:44;return[K.curl(x(i)+Math.min(110,w*.35),y,b*.24,b),da?1:0,all||i===k?12:9,da?1:0]}),y,{v:0})})))}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,8),n=Q.n,Y=830,T0=s.title?330:210,H=Y-T0,hl=Q.B.some(b=>b.hl),zeit=n>2&&Q.B.every(b=>/^\D{0,4}[12]\d{3}\D{0,3}$/.test(plain(b.label)||'')),W=1660/n,cx=i=>Math.round(130+W*(i+.5)),hy=v=>Math.max(8,H*Math.max(0,v)/Q.max),b=Math.min(230,W*.66);
  return{h:tit(s.title)+Q.B.map((q,i)=>box({v:Q.text(i),al:'c',x:Math.round(cx(i)-W/2+4),y:Y-(zeit?132:112),w:Math.round(W-8),h:100,va:'b',max:G_(n>5?60:74,54),min:28,g:'cw',k:'zahl',dl:520+i*70,attrs:` data-ty="${Q.V[i].map(v=>-Math.round(hy(v))).join(',')}"`})+box({v:q.label,al:'c',x:Math.round(cx(i)-W/2+6),y:Y+26,w:Math.round(W-12),h:84,max:G_(42,38),min:22,g:'cl',k:'nb',dl:420+i*60})).join(''),k:Q.K-1,
    d:gleich(Array.from({length:Q.K},(_,k)=>({S:()=>{if(zeit){const P=Q.B.map((_,i)=>[cx(i),Y-hy(Q.at(i,k))]);return faden(P[0][1]+30,P.flatMap((p,i)=>{const o=!hl||Q.B[i].hl,r=o?19:12,z=[[[...K.arc(p[0],p[1],r,r,PI,PI*5,50),[p[0]+r,p[1]]],o?1:.0,o?14:10]];if(i<n-1)z.push([[[p[0]+r,p[1]],[P[i+1][0]-12,P[i+1][1]]],1,11]);return z}),P[n-1][1]-20)}
      const S=[];Q.B.forEach((q,i)=>{const h=hy(Q.at(i,k)),o=!hl||q.hl,P=kritzel(cx(i)-b/2,cx(i)+b/2,Y-8,Math.max(4,h-14),2*Math.ceil(Math.max(...Q.V[i].map(hy))/34)-1,3+i);S.push([P,o?1:0,13,0,9]);/* wieder hinunter auf die Grundlinie, dicht an der Säule */S.push([[[cx(i)+b/2+12,Y-h+10],[cx(i)+b/2+12,Y-4]],0,9,0,9])});return faden(Y,S,Y)}})))}},
image(s){const im=PJ._.imgSrc(s.img,X_),t=s.title||s.text,ar=DESIGN.aspect(im)||1.5;DESIGN.photo(im);
  if(s.fit==='full')return{h:t?box({v:s.title,x:130,y:s.text?858:872,w:1000,h:s.text?84:120,va:'m',max:70,min:32,k:'gr'})+box({v:s.text,x:134,y:942,w:1560,h:60,max:38,min:24,k:'nb',dl:160}):'',k:stepsIn(s.title,s.text),d:[{S:()=>welle(818,16,14),ph:im,R:[0,0,1920,820],rand:1}],src:{x:1190,w:600,al:'r',y:1010}};
  const w=t?Math.min(980,720*ar):Math.min(1560,790*ar),h=Math.min(t?720:790,w/ar),R=[Math.round(t?1790-w:960-w/2),Math.round(t?130+(720-h)/2:80+(790-h)/2),Math.round(w),Math.round(h)],[x,y]=R,yb=y+R[3];
  return{h:t?box({v:s.title,x:130,y:150,w:Math.round(x-130-90),h:340,va:'b',max:G_(100,70),min:36,tag:'h2',k:'gr'})+box({v:s.text,x:134,y:526,w:Math.round(x-130-100),h:300,max:G_(46,42),min:26,k:'nb',dl:200}):'',k:stepsIn(s.title,s.text),
    d:[{S:()=>[[[[L0,yb],[x,yb],[x,y],[x+R[2],y],[x+R[2],yb],[x,yb]],1,16],[[[x+R[2],yb],[R0,yb]],1,16]],ph:im,R}]}},
custom:s=>({h:s.html||'',k:s.steps||0,d:[{S:()=>welle(1000,10)}]})};
/* ---------- Der Faden ----------
   Jeder Punkt hat eine leicht federnde Feder, sein Start hängt davon ab, wie weit rechts er im Faden sitzt */
const ziel=q=>q._z||(q._z=legen(q.S(),q.G));
/* Zustände, die dieselbe Figur zeigen */
const gleich=D=>{const G=D.map(d=>d.S);D.forEach(d=>{d.G=G});return D};
/* Säule vollkritzeln: Die Zahl der Reihen bleibt über alle Klicks gleich, sie rücken nur zusammen oder auseinander */
const kritzel=(x0,x1,y,h,m,seed)=>{const r=K.rng(seed),P=[];for(let j=0;j<=m;j++){const a=r()*7,b=(r()-.5)*4;P.push([j%2?x1-a:x0+a,y-h*j/m+(j&&j<m?b:0)])}return P};
function aim(S,i,k,now,dir){const q=DESIGN.stOf(i,k),Z=ziel(q),same=S.i===i;S.i=i;S.s=k;for(let j=0;j<N;j++){S.zx[j]=Z.x[j];S.zy[j]=Z.y[j];S.zk[j]=Z.k[j];S.zw[j]=Z.w[j];S.dl[j]=now?0:(dir<0?1-j/N:j/N)*(same?.3:.5)}
  if(now){for(const[a,z]of[['x','zx'],['y','zy'],['mx','zx'],['my','zy'],['k','zk'],['w','zw']])S[a].set(S[z]);S.vx.fill(0);S.vy.fill(0)}S.t=0;S.ruhe=!!now;
  S.ph.forEach(p=>{p.to=2});if(q.ph){let p=S.ph.find(p=>p.src===q.ph&&p.q===q);if(!p){p={src:q.ph,q,R:q.R,rand:q.rand,a:0,b:0};S.ph.push(p)}p.to=1;if(now){p.a=0;p.b=1}}if(now)S.ph=S.ph.filter(p=>p.to===1);S.rw=dir<0}
return{zahl:'blend',
setup(spec){X_={...spec};return{}},
slide:DESIGN.bau(SL,{src:{x:130,y:1010,w:1400},tag:{x:134,y:42,w:1400}}),
end:()=>({st:[{S:()=>faden(262,[[[[120,262],[700,262]],1,9,1]],262,{v:1})}]}),
layer:()=>({screen:true,
init(){const o={i:-1,t:0,ph:[]};for(const a of['x','y','zx','zy','mx','my','vx','vy','k','zk','w','zw','dl'])o[a]=new Float64Array(N);return o},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;if(first){/* Anfang: Der Faden schießt von links herein */aim(S,i,k,true);for(let j=0;j<N;j++){S.x[j]=S.mx[j]=L0-(N-j)*1.6;S.y[j]=S.my[j]=S.zy[0]}S.ph=[]}aim(S,i,k,false,dir);return 2.1},
update(st,S,id,L,s,t,T,dt){if(S.i<0)return;if(!dt||reduced){if(!S.ruhe)aim(S,S.i,S.s,true);return}if(!S.ruhe){S.t+=dt;const n=Math.max(1,Math.ceil(dt/.009)),h=dt/n,w=9.2,g=1-Math.exp(-15*h),gk=1-Math.exp(-7*dt);let mv=0;
  for(let z=0;z<n;z++)for(let j=0;j<N;j++){/* jeder Punkt startet genau zu seiner Zeit, nicht erst im nächsten Rechenschritt (sonst Treppen im Faden) */
    const e=Math.min(h,S.t-dt+h*(z+1)-S.dl[j]);if(e<=0)continue;const u=e===h?g:1-Math.exp(-15*e);S.mx[j]+=(S.zx[j]-S.mx[j])*u;S.my[j]+=(S.zy[j]-S.my[j])*u;S.vx[j]+=(w*w*(S.mx[j]-S.x[j])-2*.8*w*S.vx[j])*e;S.vy[j]+=(w*w*(S.my[j]-S.y[j])-2*.8*w*S.vy[j])*e;S.x[j]+=S.vx[j]*e;S.y[j]+=S.vy[j]*e}
  for(let j=0;j<N;j++)if(S.t>=S.dl[j]){S.k[j]+=(S.zk[j]-S.k[j])*gk;S.w[j]+=(S.zw[j]-S.w[j])*gk;mv=Math.max(mv,Math.abs(S.zx[j]-S.x[j]),Math.abs(S.zy[j]-S.y[j]),Math.abs(S.vx[j])*.02,Math.abs(S.zw[j]-S.w[j])*.5,Math.abs(S.zk[j]-S.k[j])*4)}else mv=9;
  if(mv<.02){S.x.set(S.zx);S.y.set(S.zy);S.k.set(S.zk);S.w.set(S.zw);S.ruhe=true}}
  for(const p of S.ph){if(p.to===1){if(S.t>.34||p.b>0)p.b=Math.min(1,p.b+dt/.95);p.a=Math.max(0,p.a-dt/.5)}else p.a=Math.min(1,p.a+dt/.6)}S.ph=S.ph.filter(p=>p.to===1||p.a<p.b)},
paint(g,S){const C=S.C||(S.C=[DESIGN.col('--schwach'),DESIGN.col('--ink')]);
  /* Das Foto geht in der Richtung auf, in der die Welle durch den Faden läuft */
  for(const p of S.ph){const q=DESIGN.photo(p.src);if(!q.ok)continue;const[x,y,w,h]=p.R,e=u=>u*u*(3-2*u),a=e(p.a),b=e(p.b);if(b<=a)continue;const l=S.rw?1-b:a,r=S.rw?1-a:b;g.save();g.beginPath();if(p.rand){const W=K.wave(L0,R0,818,16,1250,.4).filter(q=>q[0]>=x+w*l-16&&q[0]<=x+w*r+16);g.rect(x+w*l,0,w*(r-l),h+40);g.clip();g.beginPath();g.moveTo(W[0][0],-10);W.forEach(q=>g.lineTo(...q));g.lineTo(W[W.length-1][0],-10);g.clip();const H=h+20;g.drawImage(q.im,...DESIGN.crop(q,w,H),x,0,w,H)}else{g.rect(x+w*l,y,w*(r-l),h);g.clip();g.drawImage(q.im,...DESIGN.crop(q,w,h),x,y,w,h)}g.restore()}
  g.lineCap='round';g.lineJoin='round';const X=S.x,Y=S.y,z=j=>{const k=K.clamp(S.k[j]);/* Stärke in feinen Stufen, sonst rückt sie am Ende sichtbar */return(k*24+.5|0)*1000+Math.round(S.w[j]*12)};
  /* erst die schwachen Teile, dann die starken darüber */
  for(const stark of[0,1]){let j=0;while(j<N-1){const c=z(j+1);let e=j+1;while(e<N-1&&z(e+1)===c)e++;const k=(c/1000|0)/24;if((k>.5)===!!stark){g.strokeStyle=K.css(C[0].map((v,m)=>v+(C[1][m]-v)*k));g.lineWidth=(c%1000)/12;g.beginPath();g.moveTo(X[j],Y[j]);for(let m=j+1;m<e;m++)g.quadraticCurveTo(X[m],Y[m],(X[m]+X[m+1])/2,(Y[m]+Y[m+1])/2);g.lineTo(X[e],Y[e]);g.stroke()}j=e}}},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
/* Text wird von links nach rechts freigegeben, wie die Welle durch den Faden läuft */
way(){const wisch=(e,a,b,d,o)=>flow(e,'wisch',[a,b],d,x=>{const[l,r]=x,z=l<.0005&&r>.9995;e.style.clipPath=z?'':`inset(-20% ${((1-r)*108-4).toFixed(2)}% -20% ${(l*108-4).toFixed(2)}%)`},o);
  return{base:460,
in(e,dl,dir,first){if(e.classList.contains('d-b')&&!e.classList.contains('d-src')){if(dir<0)wisch(e,0,1,820,{from:[1,1],dl,ease:EZ.soft});else wisch(e,0,1,820,{from:[0,0],dl,ease:EZ.soft})}else glide(e,'in',{},{from:{o:0},duration:560,delay:dl,easing:EZ.in,flat:true})},
out(e){fade(e,false,0,300)},
leave(st,el){glide(el,'sec',{o:0},{duration:340,easing:EZ.out,flat:true,done(){if(el._out)el.remove()}})},
back(st,old,el){glide(el,'sec',{},{duration:480,easing:EZ.in,flat:true})},
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
