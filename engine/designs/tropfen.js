/* ===== Design "tropfen": Kreise, die sich teilen und verschmelzen =====
   Ein Tropfen trägt den Gedanken, um den es gerade geht, und fließt beim Klick zum nächsten. Gesagtes bleibt ohne Tropfen stehen.
   Mit "wild": true: weiße Tropfen auf Koralle, jeder Gedanke behält seinen. Er löst sich vom vorigen, dazwischen zieht sich ein Hals, der dünner wird und abreißt.
   Beim Folienwechsel fließen die Tropfen zusammen und teilen sich neu. Bei Anteilen bleibt die Gesamtfläche immer gleich (45 zu 55 = Flächen 45 zu 55), im Diagramm ist die Fläche der Wert.
   Rechnen: Jeder Tropfen ist ein abgerundetes Rechteck mit Federn. Solange einer unterwegs ist, wird die gemeinsame Form als Abstandsfeld mit weichem Minimum gerechnet und als eine Kontur gezeichnet (läuft in Safari, ohne Filter).
   In Ruhe sind es exakte Rechtecke und Kreise. */
DESIGN.add('tropfen',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,M=12,G_=(laut,ruhig)=>X_.wild?laut:ruhig;let X_={};const MESS=new Map();
/* Tropfen {x, y: Mitte, w, h, r: Ecken, c: 0 weiß bis 1 blass, an: Kasten, an dessen Text sich die Breite anpasst}. Der erste trägt das Foto */
const kr=(x,y,r,o)=>({x,y,w:2*r,h:2*r,r,...o}),pl=(x,y,w,h,r,o)=>({x,y,w,h,r:Math.min(r??1e4,w/2,h/2),...o});
/* ---------- Folien ---------- */
const mi=o=>box({al:'c',va:'m',...o}),tit=(v,o)=>box({v,x:130,y:70,w:1660,h:110,va:'m',max:G_(62,56),min:32,tag:'h2',k:'hd',...o});
const SL={
title:(s,n)=>!X_.wild?{h:mi({v:s.title,x:430,y:s.sub?250:240,w:1060,h:s.sub?330:560,va:s.sub?'b':'m',max:120,min:46,tag:n?'h2':'h1',k:'gr',dl:n?160:260})+box({v:s.sub,al:'c',x:470,y:610,w:980,h:130,max:44,min:26,k:'nb',dl:n?240:360}),k:stepsIn(s.title,s.sub),d:[{T:[pl(960,520,1340,680),n%2?kr(312,836,44):kr(1622,210,44)]}]}:n%2?{h:mi({v:s.title,x:170,y:s.sub?300:260,w:940,h:s.sub?380:560,va:s.sub?'b':'m',max:150,min:50,tag:'h2',k:'gr',dl:160})+box({v:s.sub,al:'c',x:240,y:710,w:800,h:180,max:46,min:26,k:'nb',dl:240}),k:stepsIn(s.title,s.sub),d:[{T:[kr(640,560,600),kr(1430,300,120),kr(1660,560,46)]}]}
  :{h:mi({v:s.title,x:330,y:s.sub?230:220,w:1260,h:s.sub?400:640,va:s.sub?'b':'m',max:190,min:56,tag:n?'h2':'h1',k:'gr',dl:260})+box({v:s.sub,al:'c',x:380,y:660,w:1160,h:170,max:52,min:28,k:'nb',dl:360}),k:stepsIn(s.title,s.sub),d:[{T:[pl(960,540,1620,800),kr(1716,150,72),kr(1836,300,28)]}]},
text(s,n){const P=list(s.points),rev=s.build!=='none',m=P.length;
  if(!m){const nur=!s.title||!s.text;return{h:nur?box({v:s.text||s.title,x:130,y:180,w:1330,h:700,va:'m',max:G_(120,84),min:40,k:'gr'}):box({v:s.title,x:130,y:180,w:1300,h:160,va:'b',max:G_(84,60),min:36,tag:'h2',k:'hd'})+box({v:s.text,x:130,y:380,w:1330,h:480,max:G_(70,50),min:30,k:'nb',dl:120}),k:stepsIn(s.title,s.text),d:[{T:X_.wild?[pl(710,520,1840,860),kr(1766,820,66)]:[pl(790,520,1500,820,230,{c:1})]}]}}
  const y0=s.text?370:s.title?216:110,H=Math.min(G_(172,136),(985-y0)/m),g=G_(22,26),ph=H-g;
  return{h:tit(s.title)+(s.text?box({v:s.text,x:130,y:186,w:1600,h:150,max:46,min:27,k:'nb',dl:80}):'')+P.map((p,i)=>box({v:p,x:130+Math.round(ph*.42),y:Math.round(y0+i*H),w:1480,h:Math.round(ph),va:'m',max:G_(72,48),min:26,g:'zeile',k:'zl',step:rev?i:null,past:rev&&i<m-1?.72:null,dl:rev?i?330:240:200+i*80,attrs:` data-an="${i}"`})).join(''),k:Math.max(rev?m-1:0,stepsIn(s.title,s.text,P)),
    d:Array.from({length:rev?m:1},(_,k)=>({T:P.slice(0,rev?k+1:m).map((_,i)=>rev&&!X_.wild&&i<k?null:pl(860,Math.round(y0+i*H)+Math.round(ph)/2,1460,Math.round(ph),null,{an:`[data-an="${i}"]`,x0:130,pad:Math.round(ph*.42),c:rev&&i<k?1:0})).filter(Boolean)}))}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T_=s.title&&s.title!==L?s.title:null;
  if(q){/* zwei Tropfen, zusammen immer gleich viel Fläche */const R=G_(T_?330:360,T_?270:290),cy=T_?530:440,drin=Math.min(...q)>=16,lay=q.map(p=>{const a=R*Math.sqrt(p/100),b=R*Math.sqrt(1-p/100),g=p>99.5?0:70,l=960-(2*a+2*b+g)/2;return{a,b,x:l+a,x2:l+2*a+g+b}}),fest=q.length===1;
    return{h:(T_?tit(T_,{al:'c',max:54}):'')+(drin?q.map((p,j)=>{const o=lay[j],w=Math.round(o.a*1.7);return mi({v:v&&v.v?v.v[j]:v,x:Math.round(o.x-w/2),y:Math.round(cy-o.a*.5),w,h:Math.round(o.a),max:G_(210,150),min:44,k:'zahl',g:'anteil',step:fest?null:j,until:fest||j===q.length-1?null:j+1,dl:j?320:260})}).join('')+box({v:L,al:'c',x:260,y:cy+R*.98+(T_?-10:20),w:1400,h:110,max:G_(60,46),min:28,k:'nb',dl:200})
        :box({v,al:'c',x:260,y:cy+R*.78,w:1400,h:150,va:'b',max:G_(140,120),min:60,k:'zahl'})+box({v:L,al:'c',x:260,y:cy+R*.78+166,w:1400,h:80,max:G_(50,44),min:28,k:'nb',dl:120})),k:Math.max(q.length-1,stepsIn(v,L)),d:lay.map(o=>({T:[kr(o.x,cy,o.a),kr(o.x2,cy,Math.max(.5,o.b),{c:1})]}))}}
  const re=n%2,cx=re?1370:550,x=re?130:1030;return{h:mi({v,x:cx-G_(345,250),y:360,w:G_(690,500),h:320,max:G_(280,170),min:70,k:'zahl',dl:220})+(T_?box({v:T_,x,y:230,w:760,h:90,va:'b',max:44,min:26,k:'nb'}):'')+box({v:L,x,y:T_?350:290,w:760,h:T_?420:460,va:T_?'t':'m',max:G_(80,52),min:30,k:'zl',dl:320}),k:stepsIn(v,L),d:[{T:X_.wild?[kr(cx,520,410),kr(re?800:1010,880,52),kr(re?730:1090,960,20)]:[kr(cx,520,300),kr(re?1080:840,820,34)]}]}},
big:s=>({h:mi({v:s.text||s.title,x:G_(250,360),y:G_(s.src?150:170,250),w:G_(1420,1200),h:G_(s.src?700:740,540),max:G_(210,112),min:46,k:'gr',dl:240}),k:stepsIn(s.text||s.title),d:[{T:[X_.wild?pl(960,s.src?500:540,1840,s.src?920:1000,s.src?430:460):pl(960,520,1540,740)]}]}),
/* wie eine Denkblase: Die kleinen Tropfen führen zum Namen */
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:mi({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:310,y:130,w:1340,h:570,max:G_(104,68),min:36,k:'hd',dl:200})+box({v:s.author,x:430,y:858,w:1200,h:80,va:'m',max:46,min:28,k:'nb',dl:340}),k:t.steps,d:[{T:[pl(980,415,1700,730,340),kr(340,846,62),kr(236,944,27)]}]}},
question(s){const Q=s.question||s.title,A=s.answer;return{h:mi({v:Q,x:300,y:200,w:1320,h:640,max:G_(150,100),min:46,tag:'h2',k:'gr',until:A?1:null,dl:220})+(A?mi({v:Q,x:200,y:118,w:1000,h:170,max:56,min:28,k:'hd',step:1,dl:360})+mi({v:A,x:470,y:430,w:1220,h:450,max:G_(130,84),min:38,k:'gr',step:1,dl:460}):''),k:A?1:0,
  d:A?[{T:[pl(960,520,1660,840)]},{T:[pl(700,203,1160,226,null,{c:1}),pl(1080,655,1460,590,295)]}]:[{T:[pl(960,520,1660,840)]}]}},
compare(s){const foc=s.build!=='none',G=DESIGN.mengen(s,X_.lang),Z=foc?[0,1,2]:[0],k=foc?2:0,X=[510,1410];
  if(G){/* Kreisflächen im echten Verhältnis */const mx=Math.max(G.a,G.b),r=[G.a,G.b].map(v=>Math.max(3,G_(290,250)*Math.sqrt(v/mx))),side=(c,i)=>`<div class="foc" data-foc="${i}" data-foc-o=".72">`+box({v:c.text,al:'c',x:X[i-1]-430,y:800,w:860,h:110,va:'b',max:G_(84,68),min:34,k:'zahl',g:'vt'})+box({v:c.head,al:'c',x:X[i-1]-400,y:920,w:800,h:64,max:44,min:28,k:'nb',g:'vk'})+'</div>';
    return{h:tit(s.title,{al:'c',max:54})+side(s.left,1)+side(s.right,2),k,d:Z.map(z=>({T:r.map((q,i)=>kr(X[i],480,q,{c:z&&z!==i+1?1:0}))}))}}
  const side=(c,i)=>{c=c||{};const P=list(c.points),h=P.length?Math.min(84,(c.text?230:360)/P.length):0,x=X[i-1]-310;return`<div class="foc" data-foc="${i}" data-foc-o=".74">`+box({v:c.head,al:'c',x,y:300,w:620,h:130,va:'b',max:G_(74,54),min:32,g:'vk',k:'vk'})+(c.text?box({v:c.text,al:'c',x,y:462,w:620,h:P.length?120:330,max:P.length?G_(42,38):G_(58,46),min:25,g:'vt',k:'nb'}):'')+P.map((p,j)=>box({v:p,al:'c',x,y:Math.round((c.text?590:470)+j*h),w:620,h:Math.round(h-10),va:'m',max:G_(48,42),min:25,g:'vp',k:'nb'})).join('')+'</div>'};
  return{h:tit(s.title,{al:'c',max:54})+side(s.left,1)+side(s.right,2),k,d:Z.map(z=>({T:X.map((x,i)=>{const an=z===i+1,aus=z&&!an;return pl(x,580,an?850:aus?730:800,an?790:aus?670:730,320,{c:aus?1:0})})}))}},
cards(s){const C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',g=36,W=Math.min(620,(1700-(n-1)*g)/n),tx=C.some(c=>c.text),H=tx?Math.min(620,Math.max(520,W*1.1)):Math.min(W,440),x=i=>960+(i-(n-1)/2)*(W+g),cy=s.title?590:530,on=i=>({step:all?null:i,past:!all&&i<n-1?.74:null}),w=Math.round(W*.76);
  return{h:tit(s.title,{al:'c'})+C.map((c,i)=>box({v:c.head,al:'c',x:Math.round(x(i)-w/2),w,y:Math.round(cy-H/2+(c.text?H*.13:H*.2)),h:Math.round(c.text?H*.26:H*.6),va:c.text?'b':'m',max:G_(66,50),min:25,g:'kk',k:'vk',dl:all?200+i*90:i?340:260,...on(i)})+box({v:c.text,al:'c',x:Math.round(x(i)-w/2),w,y:Math.round(cy-H/2+H*.43),h:Math.round(H*.42),max:G_(44,38),min:23,g:'kt',k:'nb',dl:all?260+i*90:i?400:340,...on(i)})).join(''),k:all?0:n-1,
    d:Array.from({length:all?1:n},(_,k)=>({T:C.slice(0,all?n:k+1).map((_,i)=>!all&&!X_.wild&&i<k?null:pl(x(i),cy,W,H,Math.min(W,H)*.42,{c:!all&&i<k?1:0})).filter(Boolean)}))}},
chart(s,n_){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n_);const Q=DESIGN.bars(s,8),n=Q.n,W=1700/n,R=Math.min(G_(270,230),W/2-16),x=i=>Math.round(110+W*(i+.5)),cy=s.title?500:450,hl=Q.B.some(b=>b.hl),r=(i,k)=>Math.max(3,R*Math.sqrt(Math.max(0,Q.at(i,k))/Q.max)),innen=i=>Math.min(...Array.from({length:Q.K},(_,k)=>r(i,k)))>=78;
  return{h:tit(s.title)+Q.B.map((b,i)=>{const a=innen(i),w=a?Math.round(Math.min(...Array.from({length:Q.K},(_,k)=>r(i,k)))*1.66):Math.round(W-10);return box({v:Q.text(i),al:'c',x:Math.round(x(i)-w/2),y:a?cy-60:cy-104,w,h:a?120:92,va:a?'m':'b',max:a?G_(96,64):G_(58,50),min:24,g:a?'cw':'ca',k:'zahl',dl:300+i*60,attrs:a?'':` data-ty="${Array.from({length:Q.K},(_,k)=>-Math.round(r(i,k))).join(',')}"`})+box({v:b.label,al:'c',x:Math.round(x(i)-W/2+8),y:cy+R+30,w:Math.round(W-16),h:110,max:G_(46,38),min:23,g:'cl',k:'nb',dl:220+i*50})}).join(''),k:Q.K-1,
    /* Fläche = Wert, nicht der Durchmesser */d:Array.from({length:Q.K},(_,k)=>({T:Q.B.map((b,i)=>kr(x(i),cy,r(i,k),{c:hl&&!b.hl?1:0}))}))}},
image(s,n){const im=PJ._.imgSrc(s.img,X_),t=s.title||s.text,re=(X_.b=(X_.b||0)+1)%2===0;DESIGN.photo(im);
  if(s.fit==='full')return{h:t?box({html:el('p',s.title,'t hd')+el('p',s.text,'t nb'),x:150,y:792,w:1150,h:180,va:'m',max:56,min:26,dl:420,attrs:' data-an="0"'}):'',k:stepsIn(s.title,s.text),d:[{T:[pl(960,540,1960,1120,30),...(t?[pl(720,882,1240,200,100,{an:'[data-an="0"]',x0:80,pad:70})]:[])],ph:im}],src:{x:1390,w:460,al:'r'}};
  if(!t)return{h:'',k:0,d:[{T:[pl(960,510,1700,920,330),kr(1826,985,44)],ph:im}]};
  const x=re?1090:130;return{h:box({v:s.title,x,y:170,w:700,h:330,va:'b',max:G_(108,72),min:38,tag:'h2',k:'gr'})+box({v:s.text,x,y:536,w:690,h:320,max:G_(50,42),min:27,k:'nb',dl:140}),k:stepsIn(s.title,s.text),d:[{T:[pl(re?450:1470,540,1060,920,350),kr(re?1010:905,935,48)],ph:im}],src:{x,w:640}}},
custom:s=>({h:s.html||'',k:s.steps||0,d:[{T:[kr(1800,970,60)]}]})};
/* ---------- Tropfen rechnen ----------
   Felder je Tropfen: x, y, w, h, r, c. Größen federn etwas nach wie Wasser. kleb = wie zäh er gerade an den anderen hängt */
const F=6,zielT=(i,k)=>{const q=DESIGN.stOf(i,k),m=MESS.get(i);return(q.T||[kr(1800,970,60)]).map(b=>{const w=b.an&&m&&m[b.an];if(!w)return b;const B=Math.round(w+2*b.pad);return{...b,w:B,x:b.x0+B/2,r:Math.min(b.r,B/2)}})};
function aim(S,i,k,now){const T=zielT(i,k),q=DESIGN.stOf(i,k),l=T[T.length-1];S.i=i;S.k=k;
  for(let j=0;j<M;j++){/* Wer nicht gebraucht wird, steckt unsichtbar im letzten Tropfen und kann sich von dort lösen (bei Zeilen am linken Ende) */const b=T[j]||{x:l.an?l.x0+l.h*.5:l.x,y:l.y,w:Math.min(l.w,l.h)*(l.an?.8:.5),h:Math.min(l.w,l.h)*(l.an?.8:.5),r:Math.min(l.w,l.h)*(l.an?.4:.25),c:l.c||0},o=j*F,z=[b.x,b.y,b.w,b.h,b.r,b.c||0];S.da[j]=T[j]?1:0;for(let m=0;m<F;m++){S.z[o+m]=z[m];if(now){S.x[o+m]=S.m[o+m]=z[m];S.v[o+m]=0}}if(now)S.kleb[j]=S.kz[j]=0}
  S.ruhe=!!now;if(q.ph!==S.ph){if(S.ph&&S.pa>.01)S.alt={src:S.ph,a:S.pa,b:S.pb};S.ph=q.ph||null;S.pa=now&&q.ph?1:0;S.pt=0}if(now)S.alt=null}
function step(S,dt){if(S.ph)S.pt+=dt;if(S.ph&&S.pt>.28)S.pa=Math.min(1,S.pa+dt/.6);if(S.alt){S.alt.a-=dt/.32;if(S.alt.a<=0)S.alt=null}if(S.ruhe)return;const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;
  for(let s=0;s<n;s++)for(let o=0;o<M*F;o++){const c=o%F===5,w=c?9:9.4,d=c?1:.74;/* Ort und Größe federn gleich, damit linksbündige Zeilen linksbündig bleiben */S.m[o]+=(S.z[o]-S.m[o])*(1-Math.exp(-20*h));S.v[o]+=(w*w*(S.m[o]-S.x[o])-2*d*w*S.v[o])*h;S.x[o]+=S.v[o]*h}
  let mv=0;for(let j=0;j<M;j++){const o=j*F,D=Math.hypot(S.z[o]-S.x[o],S.z[o+1]-S.x[o+1]);/* zweistufig, damit die Tropfen nicht schlagartig zäh werden */S.kz[j]+=(Math.min(1,D/110)*120-S.kz[j])*(1-Math.exp(-20*dt));S.kleb[j]+=(S.kz[j]-S.kleb[j])*(1-Math.exp(-20*dt));for(let f=0;f<F;f++)mv=Math.max(mv,Math.abs(S.z[o+f]-S.x[o+f])*(f===5?60:1),Math.abs(S.v[o+f])*(f===5?6:.03));mv=Math.max(mv,S.kleb[j])}
  if(mv<.04){S.x.set(S.z);S.m.set(S.z);S.v.fill(0);S.kleb.fill(0);S.kz.fill(0);S.ruhe=true}}
/* sichtbare Form: streckt sich ein wenig in Laufrichtung */
const form=(S,j)=>{const o=j*F,x=S.x,a=Math.min(.22,Math.abs(S.v[o])/11000),b=Math.min(.22,Math.abs(S.v[o+1])/11000),w=Math.max(0,x[o+2])*(1+a-b*.6),h=Math.max(0,x[o+3])*(1+b-a*.6);return[x[o],x[o+1],w,h,Math.max(0,Math.min(x[o+4],w/2,h/2))]};
const G=12,GX=170,GY=100,feld=new Float32Array(GX*GY);
/* gemeinsame Form aller Tropfen als Kontur: Abstandsfeld im 12er-Raster, weiches Minimum, dann Linien durch die Nullstellen */
function kontur(g,S){const L=[];for(let j=0;j<M;j++)L.push([form(S,j),S.kleb[j]]);L.sort((a,b)=>a[1]-b[1]);let l=[0,0,0,0,0];feld.fill(1e4);
  for(const[[cx,cy,w,h,r],k]of L){if(w<.5||h<.5)continue;/* unbenutzte Tropfen stecken genau ineinander: nur einmal zählen, sonst bläht sich die Form auf */if(Math.abs(cx-l[0])+Math.abs(cy-l[1])+Math.abs(w-l[2])+Math.abs(h-l[3])<2)continue;l=[cx,cy,w,h,r];const hw=w/2-r,hh=h/2-r;for(let v=0;v<GY;v++){const qy=Math.abs(v*G-54-cy)-hh;if(qy>r+140)continue;for(let u=0;u<GX;u++){const qx=Math.abs(u*G-54-cx)-hw;if(qx>r+140)continue;const d=(qx>0&&qy>0?Math.sqrt(qx*qx+qy*qy):Math.max(qx,qy))-r,i=v*GX+u,a=feld[i];if(k>.5){const t=Math.max(0,k-Math.abs(a-d))/k;feld[i]=Math.min(a,d)-t*t*k*.25}else if(d<a)feld[i]=d}}}
  for(let u=0;u<GX;u++){feld[u]=Math.max(feld[u],1);feld[(GY-1)*GX+u]=Math.max(feld[(GY-1)*GX+u],1)}for(let v=0;v<GY;v++){feld[v*GX]=Math.max(feld[v*GX],1);feld[v*GX+GX-1]=Math.max(feld[v*GX+GX-1],1)}
  /* Kantenpunkte: waagerechte Kante u,v = 2i, senkrechte = 2i+1 */const nx=new Map(),P=(e)=>{const i=e>>1,u=i%GX,v=i/GX|0,a=feld[i],b=feld[e&1?i+GX:i+1],t=a/(a-b);return e&1?[u*G-54,(v+t)*G-54]:[(u+t)*G-54,v*G-54]};
  for(let v=0;v<GY-1;v++)for(let u=0;u<GX-1;u++){const i=v*GX+u,a=feld[i]<0,b=feld[i+1]<0,c=feld[i+GX+1]<0,d=feld[i+GX]<0;if(a===b&&b===c&&c===d)continue;const o=2*i,re=2*(i+1)+1,un=2*(i+GX),li=2*i+1,s=(a?1:0)|(b?2:0)|(c?4:0)|(d?8:0);
    switch(s){case 1:nx.set(li,o);break;case 2:nx.set(o,re);break;case 3:nx.set(li,re);break;case 4:nx.set(re,un);break;case 5:nx.set(li,o);nx.set(re,un);break;case 6:nx.set(o,un);break;case 7:nx.set(li,un);break;case 8:nx.set(un,li);break;case 9:nx.set(un,o);break;case 10:nx.set(o,re);nx.set(un,li);break;case 11:nx.set(un,re);break;case 12:nx.set(re,li);break;case 13:nx.set(re,o);break;case 14:nx.set(o,li);break}}
  g.beginPath();while(nx.size){const s=nx.keys().next().value;let e=s;const R=[];do{R.push(P(e));const q=nx.get(e);nx.delete(e);e=q}while(e!==undefined&&e!==s&&nx.has(e));const n=R.length;if(n<3)continue;/* Punkte weich verbinden */const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];g.moveTo(...m(R[n-1],R[0]));for(let j=0;j<n;j++)g.quadraticCurveTo(...R[j],...m(R[j],R[(j+1)%n]));g.closePath()}}
return{zahl:'blend',
setup(spec){X_={...spec,b:0};MESS.clear();return{}},
slide:DESIGN.bau(SL,{src:{x:130,y:1006,w:1300},tag:{x:130,y:30,w:900}}),
end:()=>({st:[{T:[pl(960,540,1840,1020,110,{c:G_(0,1)})]}]}),
/* Tropfen um eine Zeile: so breit wie ihr Text */
mount(sec){if(sec.classList.contains('quellen'))return;const E=sec.querySelectorAll('[data-an]');if(!E.length)return;const m={};E.forEach(e=>{const r=DESIGN.textRect(sec,e);if(r)m[`[data-an="${e.dataset.an}"]`]=r.w});MESS.set(sec._n,m);const S=DESIGN.lay(sec);if(S&&S.i===sec._n)aim(S,S.i,S.k,S.ruhe&&S.fest)},
layer:()=>({screen:true,
init(){const S={i:-1,k:0,pa:0,pt:0,ruhe:true};for(const a of['x','m','v','z'])S[a]=new Float64Array(M*F);S.kleb=new Float64Array(M);S.kz=new Float64Array(M);S.da=new Uint8Array(M);return S},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;S.fest=false;if(first){/* Anfang: Ein Tropfen fällt herein und breitet sich aus */for(let j=0;j<M;j++){const o=j*F;[960,-160,120,120,60,0].forEach((v,m)=>{S.x[o+m]=S.m[o+m]=v;S.v[o+m]=0})}}aim(S,i,k);return 1.7},
update(st,S,id,L,s,t,T,dt){if(S.i<0)return;if(!dt||reduced){if(!S.ruhe)aim(S,S.i,S.k,true);S.alt=null;if(S.ph)S.pa=1;return}step(S,dt)},
paint(g,S){const C=S.C||(S.C=[DESIGN.col('--tropf'),DESIGN.col('--blass')]),bahn=(j,e=0)=>{const[x,y,w,h,r]=form(S,j);if(w<.5||h<.5)return false;g.beginPath();g.roundRect(x-w/2-e,y-h/2-e,w+2*e,h+2*e,r+e);return true},rr=j=>bahn(j),
    blass=j=>K.clamp(S.x[j*F+5]),farbe=c=>K.css(C[0].map((v,m)=>v+(C[1][m]-v)*c)),/* auch die unbenutzten: Sie behalten ihre Farbe, bis sie im letzten Tropfen verschwunden sind */alle=[...S.da.keys()],hell=alle.filter(j=>blass(j)<.004),matt=alle.filter(j=>blass(j)>=.004);
  let kl=0;for(let j=0;j<M;j++)kl=Math.max(kl,S.kleb[j]);
  /* In Bewegung: die gemeinsame, zähe Form. Blasse Tropfen färben darin bis an den Rand */
  if(kl>.1){g.save();kontur(g,S);g.fillStyle=farbe(0);g.fill();g.clip();for(const j of matt)if(bahn(j,S.kleb[j]*.35)){g.fillStyle=farbe(blass(j));g.fill()}g.restore()}
  /* Darüber immer die genauen Formen. So ändert sich am Rand nichts mehr, wenn die zähe Form am Ende wegfällt */
  for(const j of[...hell,...matt])if(rr(j)){g.fillStyle=farbe(blass(j)<.004?0:blass(j));g.fill()}
  for(const p of[S.alt,S.ph&&{src:S.ph,a:S.pa}]){if(!p||p.a<=.004)continue;const q=DESIGN.photo(p.src);if(!q.ok)continue;const a=K.clamp(p.a),[x,y,w,h]=form(S,0);if(!rr(0))continue;g.save();g.globalAlpha=a*a*(3-2*a);g.clip();const o=p===S.alt?[w,h]:[Math.max(w,S.z[2]),Math.max(h,S.z[3])];g.drawImage(q.im,...DESIGN.crop(q,...o),x-o[0]/2,y-o[1]/2,...o);g.restore();/* Tropfen vor dem Foto (Schild) */for(let j=1;j<M;j++)if(S.da[j]&&p!==S.alt&&rr(j)){g.fillStyle=farbe(0);g.fill()}}},
stat(S,id,L,i,k){S.fest=true;aim(S,i,k,true)}}),
way(){return{base:460,
in(e,dl){glide(e,'in',{},{from:{o:0,y:16},duration:560,delay:dl,easing:EZ.in})},
out(e){fade(e,false,0,320)},
leave(st,el){glide(el,'sec',{o:0},{duration:190,easing:EZ.out,flat:true,done(){if(el._out)el.remove()}})},
back(st,old,el){glide(el,'sec',{},{duration:480,easing:EZ.in,flat:true})},
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
