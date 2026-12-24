/* ===== Design "pixel": 8-Bit-Spiel =====
   Der Vortrag ist ein Level. Jede Folie ist ein Abschnitt von 1920 px, alle liegen in einer Welt nebeneinander. Weiter heißt: Die Figur läuft nach rechts und die Welt rollt vorbei, Text und Landschaft als ein Bild. Zurück läuft sie nach links.
   Klicks sind Spielzüge: Punkte sammelt sie als Fundstücke ein, Karten stößt sie aus Kisten, Anteile sind ein Energiebalken, Säulen sind Stapel aus Kisten.
   Alle Figuren und Dinge sind fertige Pixelbilder (pixel-material.js, CC0). Sie werden nur in ganzen Vielfachen vergrößert, ohne Glättung.
   Zustand einer Folie: {a: Art, V: [Werte 0 bis 1, laufen als Federn], fx: Platz der Figur, blick: -1 schaut nach links, …}. Die Lage des Textes setzt update() im selben Bild wie die Zeichenfläche, sonst laufen beide auseinander. */
DESIGN.add('pixel',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,W=1920,GY=952/* Boden */,FU=GY+14/* Füße */;let X_={};
const BILD=new Image();let da=false;BILD.onload=()=>{da=true;dispatchEvent(new Event('praesi-asset'))};BILD.src=PIXELBILD.src;
const FUND=['schwert','trank','beere','truhe','trank2'];
/* Textfeld mit Pixel-Ecken. zi = Spitze einer Sprechblase bei x */
const feld=(b,inner,o={})=>`<div class="pf${o.k?' '+o.k:''}" data-in="${o.dl||0}"${o.step!=null?` data-step="${o.step}"`:''}${o.at||''} style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px">${inner}${o.zi!=null?`<i class="zi" style="left:${o.zi}px"></i>`:''}</div>`;
const innen=(b,v,o)=>{const p=o&&o.p||44;return box({v,x:p,y:20,w:b.w-2*p,h:b.h-40,va:'m',max:120,min:30,...o})};
const titel=(s,o)=>box({v:s.title,x:100,y:64,w:1720,h:130,va:'m',max:140,min:44,tag:'h2',k:'ti',dl:0,...o});
const SL={
title(s,n){const u=s.sub?130:0;return{h:box({v:s.title,x:100,y:110,w:1290,h:560-u,va:'m',max:n?270:330,min:70,tag:n?'h2':'h1',k:'ti',dl:0})+box({v:s.sub,x:100,y:690-u,w:1290,h:120,max:84,min:32,dl:90}),k:stepsIn(s.title,s.sub),d:[{a:'start',b:n?'baum'+(n%2+1):'stand',fx:n?420:300}]}},
text(s){const P=list(s.points),rev=s.build!=='none',m=P.length;if(!m){if(!s.title||!s.text)return SL.big({...s,text:s.text||s.title,title:null});return{h:titel(s)+box({v:s.text,x:100,y:220,w:1500,h:510,max:116,min:36,dl:80}),k:stepsIn(s.title,s.text),d:[{a:'weg',fx:300}]}}
  const y0=s.title?s.text?330:215:s.text?210:110,H=Math.min(150,(745-y0)/m),z=H>112?8:H>84?6:H>66?5:4;
  return{h:titel(s)+box({v:s.text,x:100,y:s.title?190:80,w:1720,h:120,va:'m',max:72,min:32,dl:60})+P.map((p,j)=>box({v:p,x:222,y:Math.round(y0+j*H),w:1590,h:Math.round(H-8),va:'m',max:Math.min(112,H*.84),min:30,g:'pk',step:rev?j:null,dl:rev?j?260:0:0})).join(''),k:Math.max(rev?m-1:0,stepsIn(s.title,s.text,P)),
  d:Array.from({length:rev?m:1},(_,k)=>({a:'punkte',m,z,y:P.map((_,j)=>Math.round(y0+(j+.5)*H-4)),V:P.map((_,j)=>!rev||j<=k?1:0),fx:rev?spur(k,m):W*.72,hop:rev}))}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L?s.title:null;return{h:titel({title:T})+box({v,x:100,y:T?200:90,w:1720,h:q?330:400,va:'m',max:q?430:560,min:130,k:'za',dl:0})+box({v:L,x:100,y:q?(T?660:630):T?610:520,w:1720,h:q?100:130,va:'m',max:104,min:36,dl:80}),k:Math.max((q||[0]).length-1,stepsIn(v,L)),
  d:q?q.map(p=>({a:'energie',V:[p/100],y:T?550:500,fx:300,hop:1})):Array.from({length:stepsIn(v)+1},()=>({a:'weg',fx:300,hop:1}))}},
big:s=>({h:box({v:s.text||s.title,x:100,y:90,w:1720,h:640,va:'m',max:340,min:70,k:'ti',dl:0}),k:stepsIn(s.text||s.title),d:[{a:'weg',fx:960}]}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang),b={x:110,y:80,w:1700,h:600};return{h:feld(b,innen(b,null,{html:`<p class="t"${t.attrs}>${t.html}</p>`,max:210,min:44,p:70}),{zi:190})+box({v:s.author,x:460,y:770,w:900,h:150,va:'m',max:84,min:32,dl:60}),k:t.steps,d:[{a:'zitat',fx:1560,blick:-1}]}},
question(s){const Q=s.question||s.title,A=s.answer,b={x:110,y:70,w:1700,h:A?320:590},c={x:110,y:440,w:1300,h:250};return{h:feld(b,innen(b,Q,{max:A?170:260,tag:'h2',p:60}),{zi:1420})+(A?feld(c,innen(c,A,{max:160,p:60}),{zi:150,step:1,dl:200,k:'an'}):''),k:A?1:0,d:[{a:'frage',fx:340},...(A?[{a:'frage',fx:340,hop:1}]:[])]}},
compare(s){const foc=s.build!=='none',y=s.title?215:90,seite=(c,i)=>{c=c||{};const P=list(c.points),x=i===1?100:1010,w=810,t=c.text?P.length?130:380:0,y1=y+150+t,H=P.length?Math.min(100,(745-y1)/P.length):0;return`<div class="foc" data-foc="${i}" data-foc-o=".28">`+box({v:c.head,x,y,w,h:130,va:'m',max:150,min:44,g:'vk',k:'ti'})+box({v:c.text,x,y:y+150,w,h:t-14,max:84,min:32,g:'vt'})+P.map((p,j)=>box({v:p,x,y:Math.round(y1+j*H),w,h:Math.round(H-8),va:'m',max:86,min:30,g:'vp'})).join('')+'</div>'};
  return{h:titel(s)+seite(s.left,1)+seite(s.right,2),k:foc?2:0,d:(foc?[0,1,2]:[0]).map(k=>({a:'gegen',V:[k===2?.3:1,k===1?.3:1],fx:230,ich:k===2?.3:1,hop:k===1,hop2:k===2}))}},
cards(s){const C=list(s.cards).slice(0,8).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',R=n>4?2:1,m=Math.ceil(n/R),top=s.title?220:90,HR=(740-top)/R,WS=1720/m,hat=C.some(c=>c.text);
  return{h:titel(s)+C.map((c,j)=>{const r=Math.floor(j/m),i=j%m,b={x:Math.round(110+i*WS),y:Math.round(top+r*HR),w:Math.round(WS-30),h:Math.round(HR-28)},p=30;return feld(b,box({v:c.head,x:p,y:16,w:b.w-2*p,h:Math.round((b.h-32)*(hat?.36:1)),va:hat?'t':'m',max:124,min:32,g:'kk',k:'ti'})+(hat?box({v:c.text,x:p,y:Math.round(16+(b.h-32)*.4),w:b.w-2*p,h:Math.round((b.h-32)*.6),va:'t',max:72,min:28,g:'kt'}):''),{step:all?null:j,dl:all?0:j?230:0,k:'ka',at:all?'':` data-now="${j}"`})}).join(''),k:all?0:n-1,
  d:all?[{a:'weg',fx:960}]:C.map((_,k)=>({a:'kisten',m,R,V:C.map((_,j)=>j<=k?1:0),fx:Math.round(110+(k%m+.5)*WS-15),x:C.map((_,j)=>Math.round(110+(j%m+.5)*WS-15)),hop:1}))}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,9),m=Q.n,x0=330,WS=1310/m,z=Math.max(5,Math.min(15,Math.floor((WS-26)/14))),top=s.title?320:200,H=GY-top,hl=Q.B.some(b=>b.hl),X=Q.B.map((_,j)=>Math.round(x0+WS*(j+.5)));
  return{h:titel(s)+Q.B.map((b,j)=>`<div class="wert" data-j="${j}" style="top:${GY-116}px">`+box({v:Q.text(j),al:'c',x:Math.round(X[j]-WS/2),y:0,w:Math.round(WS),h:104,va:'b',max:116,min:34,g:'cw',k:'za'})+'</div>').join('')+Q.B.map((b,j)=>box({v:b.label,al:'c',x:Math.round(X[j]-WS/2+5),y:GY+30,w:Math.round(WS-10),h:62,va:'m',max:72,min:26,g:'cl',k:'erd'})).join(''),k:Q.K-1,
  d:Array.from({length:Q.K},(_,k)=>({a:'stapel',X,z,H,al:Q.B.map(b=>hl&&!b.hl?.5:1),V:Q.B.map((_,j)=>Math.round(H*Math.max(.02,Q.at(j,k)/Q.max))/H),fx:180,hop:1}))}},
image(s,n){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full'||!t;DESIGN.photo(src);if(full){const b={x:110,y:80,w:1100,h:150},c={x:110,y:264,w:1100,h:100};return{h:(t?feld(b,innen(b,t,{max:100,tag:'h2',k:'ti'}),{k:'hug'}):'')+(s.title&&s.text?feld(c,innen(c,s.text,{max:54,min:28}),{k:'hug',dl:60}):''),k:stepsIn(s.title,s.text),d:[{a:'foto',src,r:[0,0,W,GY],voll:1,fx:300}]}}
  return{h:box({v:s.title,x:100,y:90,w:680,h:s.text?300:640,va:s.text?'b':'m',max:170,min:48,tag:'h2',k:'ti',dl:0})+box({v:s.text,x:100,y:s.title?410:90,w:680,h:s.title?320:640,max:78,min:32,dl:80,va:s.title?'t':'m'}),k:stepsIn(s.title,s.text),d:[{a:'foto',src,r:[850,82,960,650],fx:300}]}},
custom:s=>({h:s.html||'',k:s.steps||0,d:[{a:'weg',fx:300}]})};
const spur=(k,m)=>Math.round(m<2?960:300+k*1400/(m-1));
/* ---------- Zeichnen ---------- */
/* Bild n mit den Füßen auf (x Mitte, y), z-fach, sp = gespiegelt, b = Bild einer Figur (24 px breit) */
let F=1;const rd=v=>Math.round(v*F)/F;
const setz=(g,n,x,y,z,sp,b)=>{let[sx,sy,w,h]=PIXELBILD.T[n];if(b!=null){sx+=b*24;w=24}const X=rd(x-w*z/2),Y=rd(y-h*z);if(X>W||X+w*z<0||Y>1080)return;if(sp){g.save();g.translate(X+w*z,0);g.scale(-1,1);g.drawImage(BILD,sx,sy,w,h,0,Y,w*z,h*z);g.restore()}else g.drawImage(BILD,sx,sy,w,h,X,Y,w*z,h*z)};
/* Bäume weit hinten: nur ihr Umriss in einer Himmelsfarbe */
const UM_=new Map(),umriss=(n,c)=>{const key=n+c;let q=UM_.get(key);if(!q){const[sx,sy,w,h]=PIXELBILD.T[n];q=document.createElement('canvas');q.width=w;q.height=h;const g=q.getContext('2d');g.drawImage(BILD,sx,sy,w,h,0,0,w,h);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,w,h);UM_.set(key,q)}return q};
const HIMMEL=[['#FFC93C',0],['#FFD155',250],['#FFD96E',430],['#FFE188',580],['#FFE9A5',700],['#FFF1C4',800]];
const zuf=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)};
const DUNKEL='#2B1533';
function welt(g,cam,ab){g.imageSmoothingEnabled=false;HIMMEL.forEach(([c,y],i)=>{g.fillStyle=c;g.fillRect(0,y,W,(HIMMEL[i+1]||[0,1080])[1]-y)});if(!da)return;
  for(const[p,c,z,st,s]of[[.3,'#FFDC82',4,210,1],[.55,'#FFCB5C',5,390,2]]){const o=cam*p,j0=Math.floor((o-300)/st);for(let j=j0;j*st-o<W+300;j++){if(zuf(j,s)<.28)continue;const u=umriss('baum1',c),x=rd(j*st+zuf(j,s+5)*st*.6-o),h=u.height*z;g.drawImage(u,x,rd(GY+30-h+zuf(j,s+9)*60+ab),u.width*z,h)}}
  /* Boden: 16 Kacheln pro Bild, dazu kleine Pflanzen und Steine */
  const T=128,o=cam;for(let j=Math.floor(o/T);j*T-o<W;j++){const n='erde'+(1+Math.floor(zuf(j,3)*5)),[sx,sy,w,h]=PIXELBILD.T[n],x=rd(j*T-o),x2=rd((j+1)*T-o);g.drawImage(BILD,sx,sy,w,h,x,rd(GY+ab),x2-x,T)}
  for(let j=Math.floor((o-100)/240);j*240-o<W+100;j++){const r=zuf(j,7);if(r<.3)continue;setz(g,['gras1','blume1','gras2','blume2','stein1','gras1','blume3'][Math.floor(zuf(j,8)*7)],j*240+zuf(j,9)*170-o,GY+10+ab,6)}}
const leerV=()=>DESIGN.feder(12,8);
const mitte=(a,b,t)=>a+(b-a)*t;
/* Was zu einer Folie gehört. x = ihr linker Rand auf dem Bildschirm */
const ART={
start(g,P,x,ab){setz(g,P.q.b,x+1590,GY+(P.q.b==='stand'?12:44)+ab,8)},
punkte(g,P,x,ab){const q=P.q,z=q.z;for(let j=0;j<q.m;j++){const n=FUND[j%5],[,,w,h]=PIXELBILD.T[n],u=K.clamp(P.f.x[j],0,1.05),e=1-(1-u)**2,sx=spur(j,q.m)+(q.m<2?0:70),X=mitte(sx,100+w*z/2+(12-w)*z/2,e),Y=mitte(GY+4,q.y[j]+h*z/2,e)-Math.sin(Math.min(1,u)*Math.PI)*90;setz(g,n,x+X,Y+ab*(1-e),z)}},
energie(g,P,x,ab){const y=P.q.y,h=104,p=K.clamp(P.f.x[0]),B=1704;g.fillStyle=DUNKEL;g.fillRect(rd(x+108),y-8,B,h);g.fillRect(rd(x+100),y,B+16,h-16);g.fillStyle='#FFF6DC';g.fillRect(rd(x+108),y,B,h-16);const w=B*p;g.fillStyle='#E5164F';g.fillRect(rd(x+108),y,rd(w),h-16);g.fillStyle='#FF6C86';g.fillRect(rd(x+108),y+8,rd(w),16);g.fillStyle='#A00B4B';g.fillRect(rd(x+108),y+h-32,rd(w),16);
  g.fillStyle='rgba(43,21,51,.28)';for(let i=1;i<10;i++)g.fillRect(rd(x+108+B*i/10-2),y,4,h-16)},
gegen(g,P,x,ab,S){setz(g,'schild2',x+960,GY+22+ab,8);const a=P.f.x[1],h=S.hop2;g.globalAlpha=K.clamp(a);setz(g,'mani',x+W-230,FU+ab-huepf(h),8,true,h>=0&&h<1?3:0);g.globalAlpha=1},
frage(g,P,x,ab){setz(g,'sensei',x+1560,FU+ab,8,PIXELBILD.sp)},
zitat(g,P,x,ab){setz(g,'hut',x+330,FU+ab,8)},
kisten(g,P,x,ab){const q=P.q,z=6;for(let j=q.V.length-1;j>=0;j--){const v=P.f.x[j],r=Math.floor(j/q.m),u=K.clamp(v);if(v>.985)continue;const stand=720-(r?108*(1-K.clamp(P.f.x[j-q.m]*1.4-.4)):0);g.globalAlpha=1-K.clamp((u-.55)/.4);setz(g,'kiste',x+q.x[j],stand-70*Math.sin(Math.min(1,u*1.3)*Math.PI/2),z)}g.globalAlpha=1},
stapel(g,P,x,ab){const q=P.q,z=q.z,b=14*z,h=18*z,[sx,sy]=PIXELBILD.T.kiste;q.X.forEach((X,j)=>{const H=Math.max(0,P.f.x[j]*q.H);if(H<1)return;g.save();g.beginPath();g.rect(0,0,W,GY+4+ab);g.clip();if(q.al[j]<1){g.fillStyle='#FFF6DC';g.fillRect(rd(x+X-b/2)+z,rd(GY-H+ab)+z,b-2*z,H);g.globalAlpha=q.al[j]}for(let y=GY-H;y<GY;y+=h)g.drawImage(BILD,sx,sy,14,18,rd(x+X-b/2),rd(y+ab),b,h);g.restore()})},
foto(g,P,x){const q=P.q,p=DESIGN.photo(q.src),[X,y,w,h]=q.r;if(!q.voll){for(const d of[90,w-90]){setz(g,'kiste',x+X+d,GY+8,6);setz(g,'kiste',x+X+d,GY-96,6)}g.fillStyle=DUNKEL;g.fillRect(rd(x+X-8),y-16,w+16,h+32);g.fillRect(rd(x+X-16),y-8,w+32,h+16)}
  if(!p.ok){g.fillStyle='#F3B93C';g.fillRect(rd(x+X),y,w,h);return}const c=DESIGN.crop(p,w,h),n=P.t>1.15?0:P.t>.95?8:P.t>.8?16:P.t>.65?32:64;
  if(!n){g.imageSmoothingEnabled=true;g.drawImage(p.im,...c,rd(x+X),y,w,h);g.imageSmoothingEnabled=false}else{const k=kachel(p,c,w,h,n);g.drawImage(k,0,0,k.width,k.height,rd(x+X),y,w,h)}}};
const KA=new Map(),kachel=(p,c,w,h,n)=>{const key=p.im.src.length+'|'+w+'|'+h+'|'+n;let k=KA.get(key);if(!k){if(KA.size>30)KA.clear();k=document.createElement('canvas');k.width=Math.round(w/n);k.height=Math.round(h/n);const g=k.getContext('2d');g.imageSmoothingQuality='high';if(n<64){g.drawImage(p.im,...c,0,0,k.width,k.height)}else g.drawImage(kachel(p,c,w,h,16),0,0,k.width,k.height);KA.set(key,k)}return k};
const huepf=h=>h>=0&&h<1?Math.sin(Math.PI*h)**1.4*92:0;
/* Alles rastet auf ganzen Bildpunkten ein. Eine Feder kriecht am Ende, das wären einzelne sichtbare Rucke. Darum bremst sie auf den letzten Punkten (ab nah, Tempo v) gleichmäßig und ist nach kurzer Zeit wirklich da */
const auslauf=(f,nah,v,dt)=>{const p=f.p||(f.p=Float64Array.from(f.x));if(dt)for(let i=0;i<f.n;i++){const z=f.z[i],d=z-p[i],a=Math.abs(d);if(!a||a>=nah||f.v[i]*d<0||Math.abs(f.x[i]-p[i])<1e-9)continue;const w=v*Math.max(.12,Math.sqrt(a/nah)),n=p[i]+Math.sign(d)*w*dt;if(a<=w*dt)f.set(i,z);else{f.x[i]=n;f.v[i]=Math.sign(d)*w}}p.set(f.x)};
const quell=i=>!DESIGN.stOf(i,0).a;
const seite=(i,k)=>{const q=DESIGN.stOf(i,k),f=leerV();(q.V||[]).forEach((v,j)=>f.set(j,v));return{i,q,f,t:9}};
/* Text einer Folie dorthin, wo ihr Abschnitt gerade ist */
const rueck=(st,S)=>{for(const e of st.querySelectorAll(':scope>.slide')){const x=e._i*W-S.cam;if(e._out&&Math.abs(x)>=W-1){e.remove();continue}if(Math.abs(x)<.01){if(e._px){e.style.transform='';e._px=0}}else{e._px=1;e.style.transform=`translateX(${x.toFixed(2)}px)`}
  const P=S.P.find(p=>p.i===e._i);if(P&&P.q.a==='stapel')hoch(e,P)}};
const hoch=(e,P)=>{for(const w of e.querySelectorAll('.wert')){const y=-P.f.x[+w.dataset.j]*P.q.H;if(w._y!==y){w._y=y;w.style.transform=`translateY(${y.toFixed(2)}px)`}}};
return{zahl:'blend',
setup(spec){X_={...spec};return{}},
slide:DESIGN.bau(SL,{src:s=>s.layout==='chart'&&!shares(s)?{x:100,y:36,w:1720,al:'r',k:'d-src erd'}:{x:100,y:1006,w:1500,k:'d-src erd'},tag:{x:1220,y:28,w:600,al:'r',max:42}}),
end:()=>({st:[{}]}),
mount(sec){for(const e of sec.querySelectorAll('.pf.hug')){const n=e.firstElementChild,t=n&&DESIGN.textRect(sec,n);if(!t)continue;const p=n.offsetLeft,w=Math.min(e.offsetWidth,Math.ceil(t.w)+2*p+4);e.style.width=w+'px';n.style.width=w-2*p+'px';e.classList.remove('hug')}},
layer:()=>({screen:true,
warm(j,f){let ok=da;for(const q of Core.slides[j].st||[])if(q.src){const p=DESIGN.photo(q.src,f);if(!p.ok)ok=false;else for(const n of[8,16,32,64])kachel(p,DESIGN.crop(p,q.r[2],q.r[3]),q.r[2],q.r[3],n)}return ok},
init(){return{P:[],i:-1,c:DESIGN.feder(1,7),l:DESIGN.feder(1,7.5),ab:DESIGN.feder(1,6),ich:DESIGN.feder(1,8),cam:0,hop:-1,hop2:-1,lauf:0,bl:1}},
show(st,S,id,L,i,k,dir,first,same){const q=DESIGN.stOf(i,k),alt=S.i;let P=S.P.find(p=>p.i===i);
  if(!P){P=seite(i,k);P.t=0;if(!first&&dir>=0||first){(q.V||[]).forEach((v,j)=>{if(q.a==='stapel'||q.a==='energie'){P.f.set(j,q.a==='stapel'?.0:0);P.f.to(j,v,.5+j*.07)}else if(q.a==='punkte'&&q.hop&&j===k){P.f.set(j,0);P.f.to(j,1,.75)}})}S.P.push(P)}
  else{P.q=q;(q.V||[]).forEach((v,j)=>P.f.to(j,v,same&&v>P.f.z[j]&&(q.a==='punkte'||q.a==='kisten')?.12:0))}
  S.i=i;if(first){S.c.set(0,i*W);S.l.set(0,i*W-160)}else S.c.to(0,i*W);if(q.fx!=null)S.l.to(0,i*W+q.fx,first?.3:0);S.ab.to(0,quell(i)?1:0);if(first)S.ab.set(0,quell(i)?1:0);S.ich.to(0,q.ich??1);S.blick=q.blick||1;
  if(same&&dir>0&&q.hop)S.hop=-.3;if(same&&dir>0&&q.hop2)S.hop2=-.2;return 2},
update(st,S,id,L,s,t,T,dt){const z0=S.l.x[0];for(const f of[S.c,S.l,S.ab,S.ich])f.step(dt);auslauf(S.c,14,84,dt);auslauf(S.l,14,88,dt);auslauf(S.ab,.03,.16,dt);S.cam=S.c.x[0];for(const P of S.P){P.t+=dt||9;P.f.step(dt);auslauf(P.f,.02,.13,dt)}for(const h of['hop','hop2'])if(S[h]<1&&S[h]!==-1){S[h]=dt?Math.min(1,S[h]+dt/.42):1}
  const v=dt?(S.l.x[0]-z0)/dt:0;S.v=v;if(Math.abs(v)>60){S.bl=v<0?-1:1;S.lauf=(S.lauf+dt*Math.min(15,6+Math.abs(v)/90))%6}else{S.lauf=0;S.bl=S.blick||1}
  S.P=S.P.filter(P=>P.i===S.i||Math.abs(P.i*W-S.cam)<W);if(st&&st.querySelectorAll)rueck(st,S)},
paint(g,S){F=g.getTransform().a||1;const ab=S.ab.x[0]*460;welt(g,S.cam,ab);if(!da)return;for(const P of S.P){const x=P.i*W-S.cam;if(Math.abs(x)>=W)continue;const f=ART[P.q.a];if(f){g.save();f(g,P,x,ab,S);g.restore()}}
  const h=huepf(S.hop);g.globalAlpha=K.clamp(S.ich.x[0]);setz(g,'gabe',S.l.x[0]-S.cam,FU+ab-h,8,S.bl<0,h>0?3:Math.abs(S.v)>60?1+Math.floor(S.lauf):0);g.globalAlpha=1;
  const n=Math.round(S.cam/W);if(!quell(n)){g.fillStyle=DUNKEL;g.font='400 54px Jersey';g.textAlign='right';g.textBaseline='alphabetic';g.fillText('Level '+(n+1),1820,1042+ab)}g.imageSmoothingEnabled=true},
stat(S,id,L,i,k){const q=DESIGN.stOf(i,k);S.i=i;S.P=[seite(i,k)];S.cam=i*W;S.c.set(0,S.cam);S.l.set(0,S.cam+(q.fx??-400));S.ab.set(0,quell(i)?1:0);S.ich.set(0,q.ich??1);S.bl=S.blick=q.blick||1;S.v=0;S.hop=S.hop2=-1}}),
way:()=>({base:0,
in(e,dl,dir,first){if(first===false)return;if(first){glide(e,'in',{},{from:{o:0},duration:420,delay:dl,easing:EZ.in,flat:true});return}glide(e,'in',{},{from:{o:0,y:e.classList.contains('ka')?70:16},duration:380,delay:dl,easing:EZ.in})},
out(e){fade(e,false,0,220)},
leave(st,el,dir){if(!reduced)mvOn(el);flow(el,'weg',1,2200,()=>{},{from:0,done(){if(el._out)el.remove()}})},
back(st,old,el){flow(el,'weg',0,0,()=>{})},
still(st,el,i,k){DESIGN.act(el,k,true);el.style.transform='';const q=DESIGN.stOf(i,k);if(q.a==='stapel')el.querySelectorAll('.wert').forEach(w=>{w.style.transform=`translateY(${-q.V[+w.dataset.j]*q.H}px)`})},
step(st,el,k){DESIGN.act(el,k,reduced);const S=st._L.design;if(!el._da){el._da=1;if(!reduced)mvOn(el);flow(el,'da',1,1500,()=>{},{from:0})}if(S)rueck(st,S)}})
}})());
