/* ===== Design "museum": ein heller Raum, jede Folie ist eine Wand =====
   Die Kamera steht in einem Ausstellungsraum und dreht sich beim Folienwechsel zur nächsten Wand. Bilder, Zahlen, Fragen und Diagramme hängen gerahmt, Text steht direkt auf der Wand.
   Durchgehendes Element ist das Licht: Ein weicher Lichtkegel liegt immer auf dem, worüber gerade gesprochen wird, und wandert mit jedem Klick ein Stück weiter.
   "img" geht auch auf Titel, Text, Zitat und Satz: Dann hängt das Bild rechts daneben. Mit "wild": true farbige Wände und Goldrahmen wie in einer alten Gemäldegalerie.
   Raum und Licht zeichnet die Ebene, alles an der Wand ist HTML und wird mit derselben Kamera verzerrt. Zustand je Klick: {x,y,b,h} = Lage und halbe Größe des Lichts auf der Wand. */
DESIGN.add('museum',(()=>{
const {box,list,shares,value,stepsIn,quoteHTML,el}=DESIGN;let X_={};
/* Raum: R = halbe Breite, VOR = so weit steht die Kamera vor der Mitte, F = Abstand zur Wand (dort ist alles 1 : 1), AUGE = Augenhöhe, BODEN = Fußboden auf der Wand */
const R=1700,VOR=300,F=R-VOR,AUGE=540,BODEN=986,W=1920,H=1080,GEH=K.bez(.45,0,.2,1);
/* ---------- An der Wand ---------- */
const rahmen=(q,html,at='')=>`<div class="ra" data-in="0"${at} style="left:${Math.round(q.x)}px;top:${Math.round(q.y)}px;width:${Math.round(q.w)}px;height:${Math.round(q.h)}px"><div class="bl">${html}</div></div>`;
/* Bild im eigenen Seitenverhältnis, mittig im Platz q */
const bild=(v,q)=>{const src=PJ._.imgSrc(v,X_),a=K.clamp(DESIGN.aspect(src)||1.5,.5,2.4),w=Math.min(q.w,q.h*a),h=w/a,r={x:q.x+(q.w-w)/2,y:q.y+(q.h-h)/2,w,h};return{r,h:rahmen(r,`<img src="${src}" alt="" style="left:10px;top:10px;width:${Math.round(w)-20}px;height:${Math.round(h)-20}px">`)}};
const licht=(x,y,b,h)=>({x,y,b,h}),um=(q,m=1)=>licht(q.x+q.w/2,q.y+q.h/2,q.w*.62*m+170,q.h*.62*m+150);
/* Text links, mit Bild schmaler. Das Bild hängt rechts, seine Mitte immer auf derselben Höhe */
const PL={x:1130,y:150,w:660,h:690},teil=s=>{const b=s.img?bild(s.img,PL):null;return{w:b?900:1500,h:b?b.h:'',b}};
const SL={
title(s,n){const t=teil(s);return{h:box({v:s.title,x:130,y:210,w:t.w,h:400,va:'b',max:n?112:128,min:50,k:'gr',tag:n?'h2':'h1'})+box({v:s.sub,x:130,y:646,w:t.w,h:140,max:42,min:26,k:'nb',dl:160})+t.h,k:stepsIn(s.title,s.sub),d:[licht(t.b?900:760,520,t.b?1000:900,560)]}},
text(s){const P=list(s.points).slice(0,8),m=P.length,rev=s.build!=='none',t=teil(s),w=t.w,T=box({v:s.title,x:130,y:110,w,h:130,va:'m',max:70,min:32,tag:'h2',k:'hd'});
  if(!m)return{h:T+box({v:s.text,x:130,y:s.title?280:180,w:Math.min(w,1260),h:s.title?620:740,va:s.title?'t':'m',max:54,min:30,k:'tx',dl:100})+t.h,k:stepsIn(s.title,s.text),d:[licht(130+w*.45,480,w*.6+200,480)]};
  const v=s.text?120:0,h=Math.min(116,(630-v)/m),y0=282+v;return{h:T+(v?box({v:s.text,x:130,y:262,w,h:112,max:38,min:26,k:'nb',dl:80}):'')+P.map((p,i)=>box({v:p,x:130,y:Math.round(y0+i*h+6),w,h:Math.round(h-12),va:'m',max:50,min:28,g:'zeile',k:'zl',step:rev?i:null,past:rev&&i<m-1?.72:null,dl:rev?i?0:200:160+i*70})).join('')+t.h,
    k:Math.max(rev?m-1:0,stepsIn(s.title,s.text,P)),d:rev?P.map((_,i)=>licht(620,y0+(i+.5)*h,900,300)):[licht(620,y0+m*h/2,900,460)]}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L?box({v:s.title,x:130,y:90,w:1500,h:110,va:'m',max:60,min:30,tag:'h2',k:'hd'}):'',y=T?230:170,h=T?620:670,b=!q&&s.img?bild(s.img,PL):null;
  if(q){/* Anteil: so viel vom Blatt ist gefüllt */const B={x:1210,y,w:520,h},f=h-20;return{h:T+box({v,x:130,y:y+40,w:960,h:300,va:'b',max:230,min:90,k:'za'})+box({v:L,x:130,y:y+380,w:860,h:230,max:46,min:28,k:'nb',dl:120})+rahmen(B,`<i class="fl" data-by="${q.map(p=>p/100).join(',')}" style="left:10px;top:10px;width:500px;height:${f}px"></i>`),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(()=>um(B,1.1))}}
  const B={x:130,y,w:940,h};if(b)return{h:T+box({v,x:130,y:y+40,w:900,h:300,va:'b',max:210,min:80,k:'za'})+box({v:L,x:130,y:y+380,w:820,h:230,max:46,min:28,k:'nb',dl:120})+b.h,k:stepsIn(v,L),d:[licht(900,500,1000,560)]};
  return{h:T+rahmen(B,box({v,al:'c',x:80,y:90,w:780,h:h-180,va:'m',max:230,min:80,k:'za'}))+box({v:L,x:1150,y,w:640,h,va:'m',max:46,min:28,k:'nb',dl:120}),k:stepsIn(v,L),d:[um(B,1.1)]}},
big(s){const t=teil(s);return{h:box({v:s.text||s.title,x:130,y:150,w:t.b?900:1440,h:700,va:'m',max:t.b?104:124,min:46,k:'gr'})+t.h,k:stepsIn(s.text||s.title),d:[licht(t.b?900:800,500,1000,520)]}},
quote(s){const t=quoteHTML(s,X_.lang),b=teil(s);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:130,y:150,w:b.b?900:1440,h:520,va:'b',max:88,min:36,k:'zi'})+box({v:s.author,x:130,y:712,w:900,h:110,max:42,min:26,k:'nb',dl:160})+b.h,k:t.steps,d:[licht(b.b?900:800,480,1000,520)]}},
question(s){const a=!!s.answer,B={x:130,y:150,w:a?940:1240,h:700};return{h:rahmen(B,box({v:s.question||s.title,al:'c',x:90,y:80,w:B.w-180,h:540,va:'m',max:96,min:42,tag:'h2',k:'gr'}))+(a?box({v:s.answer,x:1160,y:200,w:630,h:600,va:'m',max:58,min:30,k:'an',step:1,dl:140}):''),k:a?1:0,d:a?[um(B,1.05),licht(1420,500,620,470)]:[um(B,1.05)]}},
compare(s){const foc=s.build!=='none',T=box({v:s.title,x:130,y:70,w:1660,h:110,va:'m',max:62,min:30,tag:'h2',k:'hd'}),y=s.title?210:130,h=s.title?660:740,B=[{x:130,y,w:790,h},{x:1000,y,w:790,h}];
  return{h:T+[s.left||{},s.right||{}].map((c,i)=>{const P=list(c.points),t=c.text?120:0,z=P.length?Math.min(92,(h-250-t)/P.length):0;return rahmen(B[i],`<div class="foc" data-foc="${i+1}" data-foc-o=".74">`+box({v:c.head,x:80,y:70,w:630,h:110,va:'m',max:64,min:32,g:'vk',k:'vk'})+(c.text?box({v:c.text,x:80,y:200,w:630,h:P.length?110:h-280,max:42,min:25,g:'vt',k:'nb'}):'')+P.map((p,j)=>box({v:p,x:80,y:Math.round(200+t+j*z),w:630,h:Math.round(z-12),va:'m',max:44,min:25,g:'vp',k:'vp'})).join('')+'</div>')}).join(''),
    k:foc?2:0,d:foc?[licht(960,y+h/2,1250,520),um(B[0]),um(B[1])]:[licht(960,y+h/2,1250,520)]}},
cards(s){const C=list(s.cards).slice(0,8).map(c=>typeof c==='string'?{head:c}:c),n=C.length||1,all=s.build==='all',T=box({v:s.title,x:130,y:70,w:1660,h:110,va:'m',max:62,min:30,tag:'h2',k:'hd'}),rows=n>4?2:1,sp=Math.ceil(n/rows),gap=sp>3?36:50,w=(1660-gap*(sp-1))/sp,y0=s.title?rows>1?200:250:130,h=rows>1?(880-y0-40)/2:560;
  /* Alle Rahmen hängen schon, jeder Klick beleuchtet das nächste Blatt */const Q=C.map((_,i)=>({x:130+(i%sp)*(w+gap),y:y0+(i/sp|0)*(h+40),w,h})),m=w>420?56:40,st=(i,nb)=>({step:all?null:i,past:!all&&i<n-1?nb?.88:.74:null});
  return{h:T+C.map((c,i)=>rahmen(Q[i],box({v:c.head,x:m,y:c.text?rows>1?34:70:40,w:w-2*m,h:c.text?rows>1?90:150:h-80,va:c.text&&rows<2?'b':'m',max:c.text?54:62,min:26,g:'kk',k:'kk',dl:i?120:200,...st(i)})+box({v:c.text,x:m,y:rows>1?130:250,w:w-2*m,h:rows>1?h-165:h-300,max:38,min:24,g:'kt',k:'nb',dl:i?170:260,...st(i,1)}))).join(''),k:all?0:n-1,d:all?[licht(960,y0+h/2,1200,480)]:Q.map(q=>um(q))}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,8),n=Q.n,B={x:130,y:s.title?190:120,w:1660,h:s.title?690:760},g=(B.w-160)/n,b=B.h-150,top=150,L=b-top,w=Math.min(150,g*.56),hl=Q.B.findIndex(q=>q.hl),cx=j=>80+g*(j+.5),f=(j,k)=>Math.max(.012,Math.max(0,Q.at(j,k))/Q.max),ks=[...Array(Q.K).keys()];
  return{h:box({v:s.title,x:130,y:60,w:1660,h:110,va:'m',max:62,min:30,tag:'h2',k:'hd'})+rahmen(B,Q.B.map((q,j)=>`<i class="bk${j===hl?' an':''}" data-by="${ks.map(k=>f(j,k)).join(',')}" data-bd="${j*50+200}" style="left:${Math.round(cx(j)-w/2)}px;top:${top}px;width:${Math.round(w)}px;height:${L}px"></i>`+box({v:Q.text(j),al:'c',x:Math.round(cx(j)-g/2+4),y:b-92,w:Math.round(g-8),h:78,va:'b',max:52,min:26,g:'cw',k:'wt',attrs:` data-ty="${ks.map(k=>-Math.round(L*f(j,k))).join(',')}" data-ty0="0" data-bd="${j*50+200}"`})+box({v:q.label,al:'c',x:Math.round(cx(j)-g/2+4),y:b+24,w:Math.round(g-8),h:80,max:38,min:24,g:'cl',k:'nb'})).join('')+`<i class="ax" style="left:60px;top:${b}px;width:${B.w-120}px"></i>`),k:Q.K-1,d:ks.map(()=>licht(960,B.y+B.h/2,1250,540))}},
image(s){const t=s.title||s.text,full=s.fit==='full'||!t;if(full){const b=bild(s.img,{x:130,y:60,w:1660,h:t?710:800});return{h:b.h+box({v:s.title,al:'c',x:260,y:796,w:1400,h:s.text?84:130,va:'m',max:58,min:30,tag:'h2',k:'hd',dl:120})+box({v:s.text,al:'c',x:260,y:884,w:1400,h:70,va:'m',max:36,min:24,k:'nb',dl:180}),k:stepsIn(s.title,s.text),d:[um(b.r,1.15)]}}
  const b=bild(s.img,{x:830,y:110,w:960,h:760});return{h:b.h+box({v:s.title,x:130,y:180,w:620,h:330,va:'b',max:84,min:38,tag:'h2',k:'gr',dl:100})+box({v:s.text,x:130,y:540,w:600,h:330,max:42,min:28,k:'nb',dl:160}),k:stepsIn(s.title,s.text),d:[um(b.r,1.15)]}}};
/* ---------- Kamera ---------- */
/* Wand auf Platz n, wenn die Kamera auf q steht: Winkel und die Abbildung Wandpunkt (x, y in Folien-Pixeln) → Bildschirm */
const wand=(n,q)=>{const a=(n-q)*Math.PI/2,s=Math.sin(a),c=Math.cos(a),w0=(R*c-VOR+960*s)/F;return{a,s,c,w:x=>w0-x*s/F,x:x=>960+(R*s+(x-960)*c)/(w0-x*s/F),y:(x,y)=>AUGE+(y-AUGE)/(w0-x*s/F),
  /* Bildschirm-Spalte → Stelle auf der Wand */u:X=>{const t=(X-960)/F;return 960+(t*(R*c-VOR)-R*s)/(c+t*s)},m:[c-960*s/F,-AUGE*s/F,0,-s/F,0,1,0,0,0,0,1,0,960*w0+R*s-960*c,AUGE*w0-AUGE,0,w0]}};
const ECKE=[960-R,960+R];
/* Folien hängen an ihrer Wand. Was aus dem Bild ist, wird nicht mehr gezeichnet, was gegangen ist, kommt weg */
function haengen(st,S){for(const e of st.querySelectorAll(':scope>.slide')){if(e._i===undefined)continue;const n=S.k.platz(e),d=n==null?9:n-S.q;if(Math.abs(d)<1e-5){if(e._t!==''){e._t='';e.style.transform='';e.style.visibility='';e.style.willChange=''}continue}
    const M=wand(n,S.q),da=Math.abs(d)<.68&&(d<0?M.x(1860)>-20||M.w(1860)<=0:M.x(60)<1940||M.w(60)<=0);if(!da){if(e._out&&(S.ruht||Math.abs(d)>1&&!S.k.kommt(n,S.q))){e.remove();continue}if(e._t!=='x'){e._t='x';e.style.visibility='hidden'}continue}
    const t=`matrix3d(${M.m.map(v=>+v.toFixed(8)).join(',')})`;if(e._t!==t){e._t=t;e.style.visibility='';e.style.willChange='transform';e.style.transform=t}}}
/* ---------- Raum zeichnen ---------- */
const WILD=['#671C27','#19403B','#27375F','#5A3A1E'];
function malen(g,S){const C=S.C||(S.C={w:DESIGN.col('--bg'),b:DESIGN.col('--boden')}),q=S.q,css=K.css,wild=X_.wild,grund=n=>wild?K.rgb(WILD[((S.k.auf.get(n)??n)%4+4)%4]):C.w,A=[];
  for(let n=Math.floor(q)-1;n<=Math.ceil(q)+1;n++){const d=n-q;if(Math.abs(d)>.95)continue;const M=wand(n,q);/* sichtbarer Teil dieser Wand: von Ecke zu Ecke, am Bildrand abgeschnitten */const l=M.w(ECKE[0])>.02?M.x(ECKE[0]):d>0?W:-1,r=M.w(ECKE[1])>.02?M.x(ECKE[1]):d<0?0:W+1,x0=Math.max(0,l),x1=Math.min(W,r);if(x1-x0>.3)A.push({n,M,x0,x1})}
  for(const{n,M,x0,x1}of A){const G=g.createLinearGradient(x0,0,x1,0),c=grund(n),dunkel=[52,46,40];for(let j=0;j<=48;j++){const X=x0+(x1-x0)*j/48,u=M.u(X),e=Math.min(u-ECKE[0],ECKE[1]-u);G.addColorStop(j/48,css(K.mix(c,dunkel,.05*Math.abs(M.s)+.13*Math.exp(-Math.max(0,e)/230)+.035)))}g.fillStyle=G;g.fillRect(x0-.6,0,x1-x0+1.2,H);
    /* Lichtkegel auf dieser Wand, in schmalen Streifen, damit er mit der Wand verzerrt wird */const L=S.l.get(n);if(L){const T=S.T||(S.T=kegel()),f=L.x,gerade=Math.abs(n-q)<1e-5;g.globalCompositeOperation=wild?'screen':'source-over';g.globalAlpha=wild?.2:1;const a0=f[0]-f[2],a1=f[0]+f[2];
      if(gerade)g.drawImage(T,a0,f[1]-f[3],2*f[2],2*f[3]);else{const st=20;for(let X=x0;X<x1;X+=st){const Z=Math.min(x1,X+st),u=Math.max(a0,M.u(X)),v=Math.min(a1,M.u(Z));if(v-u<.01)continue;const m=(X+Z)/2,z=1/M.w(M.u(m)),X0=M.x(u),X1=M.x(v);g.drawImage(T,(u-a0)/(2*f[2])*T.width,0,Math.max(.01,(v-u)/(2*f[2])*T.width),T.height,X0,AUGE+(f[1]-f[3]-AUGE)*z,X1-X0,2*f[3]*z)}}g.globalCompositeOperation='source-over';g.globalAlpha=1}}
  /* Fußboden: Dielen laufen durch den ganzen Raum und drehen sich mit */
  const kante=[];for(const{M,x0,x1}of A)kante.push([x0,M.y(M.u(x0),BODEN)],[x1,M.y(M.u(x1),BODEN)]);if(!kante.length)return;const pfad=()=>{g.beginPath();g.moveTo(kante[0][0]-1,kante[0][1]);for(const[x,y]of kante)g.lineTo(x,y);g.lineTo(W+1,kante[kante.length-1][1]);g.lineTo(W+1,H+2);g.lineTo(-1,H+2);g.closePath()};
  const o=Math.min(...kante.map(p=>p[1])),B=g.createLinearGradient(0,o,0,H);B.addColorStop(0,css(K.mix(C.b,[70,56,42],.17)));B.addColorStop(1,css(C.b));g.save();pfad();g.fillStyle=B;g.fill();g.clip();
  const th=q*Math.PI/2,co=Math.cos(th),si=Math.sin(th),hf=BODEN-AUGE,P=(x,z)=>{/* Raumpunkt → vor der Kamera */const cx=x*co-z*si,cz=x*si+z*co-VOR;return[cx,cz]},NAH=hf*F/(H-AUGE+60);g.strokeStyle='rgba(74,56,38,.2)';g.lineWidth=1.6;g.beginPath();
  for(let x=-R;x<=R;x+=170){let[a,b]=P(x,-R),[c,d]=P(x,R);if(b<NAH&&d<NAH)continue;if(b<NAH){const t=(NAH-b)/(d-b);a+=(c-a)*t;b=NAH}if(d<NAH){const t=(NAH-d)/(b-d);c+=(a-c)*t;d=NAH}g.moveTo(960+F*a/b,AUGE+F*hf/b);g.lineTo(960+F*c/d,AUGE+F*hf/d)}g.stroke();g.restore();
  /* Schattenfuge zwischen Wand und Boden */for(const{M,x0,x1}of A){const a=M.u(x0),b=M.u(x1);g.fillStyle='rgba(48,40,32,.42)';g.beginPath();g.moveTo(x0,M.y(a,BODEN-9));g.lineTo(x1,M.y(b,BODEN-9));g.lineTo(x1,M.y(b,BODEN));g.lineTo(x0,M.y(a,BODEN));g.fill()}}
/* Lichtkegel als kleines Bild mit sehr weichem Rand */
const kegel=()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),G=g.createRadialGradient(256,256,0,256,256,256);for(let j=0;j<=16;j++){const u=j/16,v=Math.cos(u*Math.PI/2)**2;G.addColorStop(u,`rgba(255,254,250,${(v*.86).toFixed(4)})`)}g.fillStyle=G;g.fillRect(0,0,512,512);return c};
const ziel=(S,n,i,k,now)=>{let L=S.l.get(n);const q=DESIGN.stOf(i,k),v=[q.x??960,q.y??480,q.b??1100,q.h??540];if(!L||L.i!==i){L=DESIGN.feder(4,5.6);L.i=i;S.l.set(n,L);now=true}v.forEach((a,j)=>now?L.set(j,a):L.to(j,a))};
return{zahl:'blend',grund:true,
setup(spec){X_=spec;return{}},
slide:DESIGN.bau(SL,{src:{x:130,y:914,w:1000,h:34},tag:{x:130,y:36,w:900}}),end:()=>({st:[licht(800,520,1150,600)]}),
layer:()=>({screen:true,init:()=>({k:DESIGN.kette(),q:0,l:new Map(),ruht:true}),
show(st,S,id,L,i,k,dir,first,same){if(first||S.k.i<0){S.k.start(i);S.q=0;flow(st,'gang',[0],0,()=>{});ziel(S,0,i,k,true);return 1.6}
  if(i===S.k.i){ziel(S,S.k.s,i,k);return 1.2}
  const n=S.k.geh(i,S.q,.95);ziel(S,n,i,k,!!S.l.get(n)&&Math.abs(n-S.q)>.7);const w=Math.abs(n-S.q),d=reduced?0:1150+Math.min(3,w)*550;S.ruht=false;flow(st,'gang',[n],d,(x,p)=>{S.q=x[0];if(p>=1){S.q=n;S.ruht=true;for(const m of[...S.l.keys()])if(m!==n)S.l.delete(m)}},{ease:GEH});return d/1000+.2},
update(st,S,id,L,s,t,T,dt){for(const f of S.l.values())f.step(dt);haengen(st,S)},paint:malen,
stat(S,id,L,i,k){if(!S.k)Object.assign(S,this.init());S.k.start(i);S.q=0;S.l.clear();ziel(S,0,i,k,true)}}),
way(){const w=DESIGN.weg({in:{y:12,d:560},out:{d:240},base:0});return{...w,base:950,
/* An der nächsten Wand hängt schon alles. Eingeblendet wird nur auf einen Klick und ganz am Anfang */
in(e,dl,dir,first){if(first===false)return;if(first)glide(e,'in',{},{from:{o:0},duration:900,delay:dl*.6,easing:EZ.in,flat:true});else w.in(e,dl,dir)},
leave(){},back(){},still(st,e,i,k){DESIGN.act(e,k,true)},step(st,e,k){DESIGN.act(e,k,reduced)}}}}})());
