/* ===== Design "gliederung": die Kapitel stehen immer da =====
   Links steht die ganze Präsentation als Liste ihrer Kapitel. Eine grüne Marke liegt auf dem aktuellen Kapitel und wandert mit, so weiß jeder, wo wir sind.
   Auf dem Titel steht die Liste schon da, als Vorschau auf das, was kommt. Beginnt ein neues Kapitel, wächst die Liste groß auf und die Marke rückt weiter, danach geht sie wieder an ihren Platz. Rechts wird gelesen: Serifen, feine Linien, viel Rand.
   Kapitel sind die Folien mit layout "title" (außer der ersten) oder das Feld "chapter". Ohne beides (oder mit nur einem Kapitel) sind es die Folientitel. */
DESIGN.add('gliederung',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,X0=712,W=1088,LW=478,FS=44,LH=52,PX=24,PY=14,GAP=10;let X_={};
/* ---------- Folien (rechte Seite) ---------- */
const hd=(s,o)=>box({v:s.title,x:X0,y:104,w:W,h:130,va:'b',max:60,min:32,tag:'h2',k:'hd',...o});
const src=s=>s.src||s.credit?box({k:'d-src',x:X0,y:1000,w:W,h:36,max:25,min:18,v:s.src||s.credit,dl:280}):'';
const rows=(P,y0,h,o)=>{const n=P.length,H=Math.min(o.row||150,h/n);return P.map((p,i)=>box({v:p,x:X0,y:Math.round(y0+i*H),w:W,h:Math.round(H-18),max:o.max||62,min:26,g:'zeile',step:o.rev?i:null,past:o.rev&&i<n-1?.66:null,dl:o.rev?i?0:160:120+i*80})).join('')};
const SL={
title(s,n,i){if(!i||!X_.A.some(a=>a.i===i)){const A=!i&&X_.A.length<6&&X_.A.length/* mehr passt nicht lesbar auf den Titel */;return{h:box({v:s.title,x:172,y:A?96:150,w:1580,h:A?300:s.sub?500:760,va:A||s.sub?'b':'m',max:178,min:60,tag:i?'h2':'h1',k:'gr',dl:120})+box({v:s.sub,x:178,y:A?424:680,w:1500,h:A?90:200,max:54,min:30,k:'nb',dl:240}),k:stepsIn(s.title,s.sub),d:[{tafel:1,vor:A?1:0}]}}
  return{h:`<h2 class="nur-text" data-in="0">${plain(s.title)}</h2>`+box({v:s.sub,x:1300,y:300,w:520,h:480,va:'m',max:52,min:28,k:'nb',dl:420}),k:stepsIn(s.sub),d:[{gross:1}]}},
text(s){const P=list(s.points),rev=s.build!=='none',y=s.title?290:150;if(!P.length)return{h:hd(s)+box({v:s.text,x:X0,y,w:W,h:940-y,max:76,min:34,k:'tx',dl:120}),k:stepsIn(s.title,s.text)};
  return{h:hd(s)+(s.text?box({v:s.text,x:X0,y,w:W,h:200,max:48,min:28,k:'nb',dl:80}):'')+rows(P,s.text?y+230:y,s.text?920-y-230:940-y,{rev}),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P))}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L;
  if(q)return{h:(T?hd(s):'')+box({v,x:X0,y:360,w:820,h:270,va:'b',max:250,min:80,k:'zahl'})+box({v:L,x:X0+4,y:660,w:760,h:240,max:52,min:28,k:'nb',dl:100})+`<div class="saeule" data-in="80"><i data-by="${q.map(p=>(p/100).toFixed(4)).join(',')}"></i></div>`,k:Math.max(q.length-1,stepsIn(v,L))};
  return{h:(T?hd(s):'')+box({v,x:X0-6,y:270,w:W+6,h:350,va:'b',max:330,min:80,k:'zahl'})+box({v:L,x:X0,y:664,w:W-100,h:240,max:58,min:30,k:'nb',dl:120}),k:stepsIn(v,L)}},
big:s=>({h:box({v:s.text||s.title,x:X0,y:130,w:W+20,h:800,va:'m',max:128,min:50,k:'gr'}),k:stepsIn(s.text||s.title)}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:X0,y:150,w:W,h:580,va:'m',max:98,min:38,k:'tx kursiv'})+box({v:s.author,x:X0,y:770,w:W,h:130,max:44,min:26,k:'nb',dl:160}),k:t.steps}},
question:s=>({h:box({v:s.question||s.title,x:X0,y:150,w:W,h:s.answer?400:760,va:s.answer?'b':'m',max:118,min:46,tag:'h2',k:'gr kursiv'})+(s.answer?box({v:s.answer,x:X0,y:610,w:W,h:320,max:72,min:32,step:1,k:'an'}):''),k:s.answer?1:0}),
compare(s){const foc=s.build!=='none',side=(c,x,i)=>{c=c||{};const P=list(c.points),h=P.length?Math.min(112,480/P.length):0;return`<div class="foc" data-foc="${i}" data-foc-o=".72">`+box({v:c.head,x,y:290,w:494,h:110,va:'b',max:66,min:30,g:'vk',k:'an'})+(c.text?box({v:c.text,x,y:440,w:500,h:P.length?140:460,max:46,min:25,g:'vt',k:'nb'}):'')+P.map((p,j)=>box({v:p,x,y:Math.round((c.text?590:440)+j*h),w:500,h:Math.round(h-14),max:50,min:25,g:'vp'})).join('')+'</div>'};
  return{h:hd(s,{max:54})+`<i class="mitte" data-in="60"></i>`+side(s.left,X0,1)+side(s.right,1306,2),k:foc?2:0}},
cards(s){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',H=Math.min(190,650/n),t=C.some(c=>c.text);
  return{h:hd(s)+C.map((c,i)=>{const y=Math.round(280+i*H);return`<div class="eintrag" data-in="${all?100+i*70:i?0:160}"${all?'':` data-step="${i}"`}><div${!all&&i<n-1?' data-past=".72"':''}><i class="linie" style="top:${y}px"></i>`+box({v:c.head,x:X0,y:y+24,w:t?390:W,h:Math.round(H-36),max:54,min:26,g:'kk',k:'an',dl:0})+box({v:c.text,x:X0+430,y:y+24,w:W-430,h:Math.round(H-36),max:46,min:24,g:'kt',dl:0})+'</div></div>'}).join(''),k:all?0:n-1}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,8),n=Q.n,H=Math.min(150,670/n);
  return{h:hd(s)+Q.B.map((b,i)=>{const y=Math.round(270+i*H);return box({v:b.label,x:X0,y,w:W-330,h:Math.round(H-30),va:'b',max:54,min:26,g:'cl',k:b.hl?'an':'',dl:100+i*60})+box({v:Q.text(i),x:X0+W-320,y,w:320,h:Math.round(H-30),va:'b',al:'r',max:58,min:28,g:'cw',k:'zahl'+(b.hl?'':' dunkel'),dl:140+i*60})+`<div class="lauf${b.hl?' hl':''}" data-in="${100+i*60}" style="top:${Math.round(y+H-22)}px"><i data-bx="${Q.V[i].map(v=>Math.max(.003,v/Q.max).toFixed(4)).join(',')}" data-bd="${300+i*60}"></i></div>`}).join(''),k:Q.K-1}},
image(s){const im=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full';
  if(full)return{h:`<div class="bild" data-in="0" style="left:613px;top:0;width:1307px;height:${t?860:1080}px"><img src="${im}" alt=""></div>`+(t?box({v:s.title,x:X0,y:888,w:W,h:s.text?70:110,va:'m',max:52,min:26,k:'hd',dl:160})+box({v:s.text,x:X0,y:962,w:W,h:76,max:38,min:22,k:'nb',dl:220}):''),k:stepsIn(s.title,s.text)};
  return{h:hd(s)+`<div class="bild" data-in="60" style="left:${X0}px;top:${s.title?270:130}px;width:${W}px;height:${(s.text?820:940)-(s.title?270:130)}px"><img src="${im}" alt=""></div>`+box({v:s.text,x:X0,y:852,w:W,h:120,max:42,min:24,k:'nb',dl:200}),k:stepsIn(s.title,s.text)}},
custom:s=>({h:s.html||'',k:s.steps||0})};
SL.figure=SL.stage=s=>s.text&&!s.title?SL.big(s):SL.text(s);
/* ---------- Kapitel ---------- */
function agenda(spec){const S=spec.slides,A=[],add=(i,v)=>{const t=plain(v);if(t&&(!A.length||A[A.length-1].t!==t))A.push({i,t})};
  if(S.some(s=>s.chapter))S.forEach((s,i)=>s.chapter&&add(i,s.chapter));else if(S.filter((s,i)=>i&&s.layout==='title').length>1)S.forEach((s,i)=>i&&s.layout==='title'&&add(i,s.title));else S.forEach((s,i)=>i&&s.title&&add(i,s.title));return A}
const nr=i=>{let n=-1;X_.A.forEach((a,j)=>{if(a.i<=i)n=j});return n};
/* ---------- Liste ----------
   Federn: 0 Größe (0 klein, 1 groß), 1 Marke (Nummer), 2 Sichtbarkeit, 3 Fläche (1 = Marke ist die grüne Titelfläche), 4 Quellen-Rand, 5 Trennlinie, 6 Marke da (vor dem ersten Kapitel gibt es noch keine), 7 Vorschau auf dem Titel */
function lines(g,S){if(S.T)return S.T;g.font=FONT();let y=0;S.T=X_.A.map(a=>{const w=a.t.split(/\s+/),L=[];let c='';for(const q of w){const n=c?c+' '+q:q;if(c&&g.measureText(n).width>LW-PX*2){L.push(c);c=q}else c=n}L.push(c);const L2=L.length>3?[...L.slice(0,2),L[2]+' …']:L,r={L:L2,y,h:L2.length*LH+PY*2};y+=r.h+GAP;return r});S.H=y-GAP;return S.T}
const FONT=()=>`500 ${FS}px News`;
const aim=(S,i,k,now)=>{const q=DESIGN.stOf(i,k),f=S.f,put=(j,v)=>now?f.set(j,v):f.to(j,v),n=nr(i);S.i=i;put(0,q.gross?1:0);if(n>=0)put(1,n);put(2,q.tafel&&!q.vor||q.rand||!X_.A.length?0:1);put(6,n<0?0:1);put(7,q.vor?1:0);put(3,q.tafel?1:0);put(4,q.rand?1:0);put(5,q.tafel||q.gross||q.rand||!X_.A.length?0:1)};
const mix=(a,b,t)=>a+(b-a)*t;
return{zahl:'blend',
setup(spec){X_=spec;X_.A=agenda(spec);return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n,i);
  return{html:r.h+src(s)+(s.tag&&!(r.d&&r.d[0].tafel)?box({k:'d-tag',x:X0,y:52,w:W,h:36,max:25,min:18,v:s.tag,dl:0}):''),steps:r.k,st:r.d||[{}]}},
end:()=>({st:[{rand:1}]}),
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(8,6.6)}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;if(first){aim(S,i,k,true);S.f.set(3,0)}aim(S,i,k);return 1.8},
update(st,S,id,L,s,t,T,dt){S.f.step(dt)},
paint(g,S){const x=S.f.x,C=S.C||(S.C={a:DESIGN.col('--accent'),i:DESIGN.col('--ink'),m:DESIGN.col('--mute'),s:DESIGN.col('--soft'),l:DESIGN.col('--linie')}),A=X_.A,z=K.clamp(x[0]),on=K.clamp(x[2]),fl=x[3],rd=x[4];
  if(x[5]>.004){g.fillStyle=K.css(C.l,K.clamp(x[5]));g.fillRect(612,0,2,1080*K.clamp(x[5]))}
  let M=null;if(A.length){const T=lines(g,S),big=Math.max(1.7,Math.min(2.4,900/S.H,1040/LW)),vor=K.clamp(x[7]),scT=Math.min(1.42,Math.max(.62,430/S.H)),sc=mix(mix(1,big,z),scT,vor),n=Math.max(0,Math.min(A.length-1,x[1])),a=Math.floor(n),b=Math.min(A.length-1,a+1),u=n-a,cy=mix(T[a].y+T[a].h/2,T[b].y+T[b].h/2,u);
    /* Passt die Liste nicht auf die Höhe, läuft sie mit der Marke mit */
    const room=mix(900,960,z),oy=mix(S.H*sc<=room?mix(100,540-S.H*sc/2,z):540-Math.min(Math.max(cy*sc,room/2),S.H*sc-room/2),1010-S.H*scT,vor),ox=mix(mix(76,150,z),178-PX*scT,vor);
    M={x:ox,y:oy+mix(T[a].y,T[b].y,u)*sc,w:LW*sc,h:mix(T[a].h,T[b].h,u)*sc,r:7*sc};
    /* Was oben und unten hinausläuft, wird vorher blass */const lang=S.H*sc>room+1,rand=y=>lang?K.clamp((y-24)/110)*K.clamp((1056-y)/110):1;S.D=(c,al)=>{g.font=FONT();g.textBaseline='alphabetic';A.forEach((q,j)=>{const t=T[j];g.fillStyle=c?K.css(c):K.css(j<n-.5&&x[6]>.5?C.s:C.m,al*rand(oy+(t.y+t.h/2)*sc));t.L.forEach((l,m)=>g.fillText(l,PX,t.y+PY+LH*(m+.5)+FS*.34))})};
    if(on>.004){g.save();g.translate(ox,oy);g.scale(sc,sc);S.D(null,on);g.restore()}}
  /* Die Marke: auf dem Titel und bei den Quellen ein Streifen am linken Rand, sonst liegt sie auf dem Kapitel */
  const mk=on*K.clamp(x[6]),o=Math.max(mk,K.clamp(fl),K.clamp(rd));if(o<.004)return;const P={x:0,y:0,w:70,h:1080,r:0},R={x:0,y:0,w:70,h:1080,r:0};let B=M||R;const mixB=(p,q,t)=>({x:mix(p.x,q.x,t),y:mix(p.y,q.y,t),w:mix(p.w,q.w,t),h:mix(p.h,q.h,t),r:mix(p.r,q.r,t)});
  if(fl>.0005)B=mixB(B,P,Math.min(1,fl));if(rd>.0005)B=mixB(B,R,Math.min(1,rd));
  g.globalAlpha=o;g.fillStyle=K.css(C.a);g.beginPath();g.roundRect(B.x,B.y,B.w,B.h,Math.max(0,B.r));g.fill();g.globalAlpha=1;
  if(M&&mk>.004){const T=S.T;g.save();g.beginPath();g.rect(B.x,B.y,B.w,B.h);g.clip();const sc=M.w/LW;g.translate(M.x,M.y);g.scale(sc,sc);const n=Math.max(0,Math.min(A.length-1,x[1])),a=Math.floor(n),b=Math.min(A.length-1,a+1);g.translate(0,-mix(T[a].y,T[b].y,n-a));g.globalAlpha=mk;S.D([255,255,255]);g.restore()}},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){const w=DESIGN.weg({in:{x:0,y:0,d:600},out:{d:280},leave:{x:0,y:0,d:260},base:380});return{...w,
in(e,dl,dir,first){glide(e,'in',{},{from:{o:0,x:28*(dir<0?-1:1)},duration:first?900:700,delay:dl,easing:EZ.in})},
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
