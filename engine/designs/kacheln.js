/* ===== Design "kacheln": hundert Kacheln bauen jede Folie =====
   Immer dieselben 100 Kacheln. Auf dem Titel stehen sie als Feld neben dem Text, danach warten sie unter dem Bildrand.
   Mit "wild": true sind sie auf dem Titel eine Wand in Vollfarbe und liegen sonst als Streifen am unteren Rand (gefüllt so weit, wie der Vortrag ist).
   Braucht eine Folie etwas zum Zeigen, holt sie sich ihre Kacheln: als Ziffern, als Prozentfeld (eine Kachel = 1 %), als Säulen, als Aufzählungszeichen, als Karte oder als Foto.
   Folienwechsel: Die Kacheln werden umgebaut, sonst nichts. */
DESIGN.add('kacheln',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,T=100,V=7,G=(laut,ruhig)=>X_.wild?laut:ruhig;let X_={};
/* Pixelziffern 5 × 7 */
const PX={0:'0111010001100011000110001100010111',1:'00100011000010000100001000010001110',2:'01110100010000100010001000100011111',3:'11110000010000101110000010000111110',4:'00010001100101010010111110001000010',5:'11111100001111000001000011000101110',6:'01110100001000011110100011000101110',7:'11111000010001000100010000100001000',8:'01110100011000101110100011000101110',9:'01110100011000101111000010000101110','-':'00000000000000011111000000000000000','.':'0000001','?':'01110100010000100010001000000000100'};
PX[0]='01110100011000110001100011000101110';PX[',']='00000011';
/* ---------- Anordnungen: je Kachel {x,y,b,h,r,c (0 hell bis 1 Akzent),a (Deckkraft),d (Wartezeit s)} ---------- */
const grid=(x,y,cols,cell,gap,c)=>(j,o)=>({x:x+(j%cols)*(cell+gap),y:y+Math.floor(j/cols)*(cell+gap),b:cell,h:cell,r:Math.min(10,cell*.16),c:c==null?1:c,a:1,...o});
const pixels=(txt,x,y,H,maxW)=>{let w=0;const G=[];for(const ch of txt){const p=PX[ch];if(!p)return null;const C=p.length<9?1:5;for(let i=0;i<p.length;i++)if(p[i]==='1')G.push([w+i%C,Math.floor(i/C)]);w+=C+1}w--;if(G.length>T)return null;const s=Math.min(H/7,maxW/w);return{n:G.length,w:w*s,h:(/,/.test(txt)?8:7)*s,at:G.map(([a,b])=>({x:x+a*s,y:y+b*s,b:s*.88,h:s*.88,r:s*.17,c:1,a:1}))}};
const nice=v=>{const e=Math.pow(10,Math.floor(Math.log10(v)));for(const m of[1,2,5,10])if(m*e>=v*.9999)return m*e;return 10*e};
/* ---------- Folien ---------- */
const tit=(v,o)=>box({v,x:120,y:92,w:1500,h:130,max:G(68,60),min:34,tag:'h2',k:'hd',...o});
const src=s=>s.src||s.credit?box({k:'d-src',x:120,y:962,w:1400,h:36,max:25,min:18,v:s.src||s.credit,dl:300}):'';
const SL={
title:(s,n)=>!X_.wild?{h:box({v:s.title,x:120,y:s.sub?190:200,w:1010,h:s.sub?410:640,va:s.sub?'b':'m',max:128,min:50,tag:n?'h2':'h1',k:'gr',dl:n?200:120})+box({v:s.sub,x:124,y:634,w:960,h:180,max:46,min:28,k:'nb',dl:240}),k:stepsIn(s.title,s.sub),d:[{treppe:1}]}:n%2?{h:box({v:s.title,x:120,y:120,w:1500,h:300,va:'b',max:150,min:56,tag:'h2',k:'gr'})+box({v:s.sub,x:120,y:440,w:1300,h:80,max:46,min:26,k:'nb',dl:160}),k:stepsIn(s.title,s.sub),d:[{wand:[0,580,1920,500]}]}
  :{h:box({v:s.title,x:120,y:s.sub?250:200,w:1560,h:s.sub?420:640,va:s.sub?'b':'m',max:190,min:64,tag:n?'h2':'h1',k:'gr hell',dl:n?320:120})+box({v:s.sub,x:124,y:700,w:1400,h:180,max:56,min:30,k:'hell lt',dl:n?400:240}),k:stepsIn(s.title,s.sub),d:[{wand:[0,0,1920,1080]}],bare:true},
text(s){const P=list(s.points),rev=s.build!=='none',n=P.length;if(!n)return{h:tit(s.title)+box({v:s.text,x:120,y:s.title?290:140,w:1560,h:s.title?600:760,max:G(88,58),min:36,k:'tx',dl:120}),k:stepsIn(s.title,s.text),d:[{}]};
  const top=s.text?450:270,H=Math.min(G(168,134),(920-top)/n),kb=Math.round(G(Math.min(64,H*.44),Math.min(26,H*.2)));
  return{h:tit(s.title)+(s.text?box({v:s.text,x:120,y:250,w:1500,h:160,max:50,min:28,k:'nb',dl:80}):'')+P.map((p,i)=>box({v:p,x:120+kb+G(44,30),y:Math.round(top+i*H),w:1500,h:Math.round(H-16),va:'m',max:G(74,50),min:28,g:'zeile',step:rev?i:null,past:rev&&i<n-1?.66:null,dl:rev?i?60:200:140+i*80})).join(''),k:Math.max(rev?n-1:0,stepsIn(s.title,s.text,P)),
    d:Array.from({length:rev?n:1},(_,k)=>({punkte:P.slice(0,rev?k+1:n).map((_,i)=>({x:120,y:Math.round(top+i*H+(H-16-kb)/2),b:kb,h:kb,r:kb*.18,c:!rev||i===k?1:.28,a:1}))}))}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T_=s.title&&s.title!==L?tit(s.title,{max:52,k:'nb'}):'';
  if(q)return{h:T_+box({v,x:120,y:330,w:760,h:260,va:'b',max:G(250,190),min:80,k:'zahl'})+box({v:L,x:126,y:620,w:720,h:260,max:G(56,48),min:28,k:'nb',dl:100}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({feld:p}))};
  const t=plain(Array.isArray(s.value)?s.value[0]:s.value)||'',m=/^([-−]?\d[\d.,]*)\s*(.*)$/.exec(t.trim()),one=!(typeof v==='object'&&(v.fx||v.v)),p=m&&one&&pixels(m[1].replace('−','-'),120,m[2]?300:320,400,m[2]?1160:1500);
  if(p)return{h:T_+`<p class="nur-text" data-in="0">${plain(m[1])}</p>`+(m[2]?box({v:m[2],x:Math.round(120+p.w+50),y:Math.round(300+p.at[0].h/.88*7-150),w:Math.round(1800-170-p.w),h:150,va:'b',max:G(110,76),min:34,k:'zahl',dl:240}):'')+box({v:L,x:120,y:Math.round((m[2]?300:320)+p.h+50),w:1500,h:170,max:G(62,48),min:30,k:'nb',dl:200}),k:stepsIn(v,L),d:[{pix:p.at}]};
  return{h:T_+box({v,x:120,y:290,w:1600,h:320,va:'b',max:G(280,220),min:80,k:'zahl'})+box({v:L,x:126,y:650,w:1500,h:200,max:G(62,48),min:30,k:'nb',dl:120}),k:stepsIn(v,L),d:[{}]}},
big:s=>({h:box({v:s.text||s.title,x:120,y:G(170,230),w:G(1660,1500),h:G(640,600),va:G('m','t'),max:G(168,112),min:50,k:'gr'}),k:stepsIn(s.text||s.title),d:[X_.wild?{balken:1}:{punkte:[{x:124,y:150,b:40,h:40,r:7,c:1,a:1}]}]}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:420,y:170,w:1340,h:570,va:'m',max:G(104,72),min:38,k:'tx'})+box({v:s.author,x:420,y:790,w:1300,h:100,max:46,min:28,k:'nb',dl:160}),k:t.steps,d:[{zitat:1}]}},
question:s=>({h:box({v:s.question||s.title,x:120,y:150,w:1050,h:s.answer?380:720,va:s.answer?'b':'m',max:s.answer?G(104,80):G(140,104),min:44,tag:'h2',k:'gr'})+(s.answer?box({v:s.answer,x:120,y:590,w:1050,h:320,max:G(76,58),min:34,step:1,k:'an',dl:220}):''),k:s.answer?1:0,d:s.answer?[{frage:1},{haken:1}]:[{frage:1}]}),
/* Vergleich: Stehen auf beiden Seiten Mengen in derselben Einheit ("value" oder die Zahl am Anfang von "text"), liegen die Kacheln im echten Verhältnis da. Sonst trägt jede Seite eine große Kachel, die nichts über Mengen behauptet. */
compare(s){const foc=s.build!=='none',M=DESIGN.mengen(s,X_.lang),k=foc?2:0,Z=foc?[0,1,2]:[0];
  if(M){const u=nice(Math.max(M.a,M.b)/90),f=DESIGN.fmtV(s,[[u]]),en=String(X_.lang||'de').startsWith('en'),side=(c,x,i)=>`<div class="foc" data-foc="${i}">`+box({v:c.head,x,y:236,w:760,h:96,va:'b',max:G(66,52),min:30,g:'vk',k:'vk'})+box({v:c.text??f(M[i===1?'a':'b']),x,y:346,w:760,h:130,max:G(104,76),min:34,g:'vt',k:'zahl'})+'</div>';
    return{h:tit(s.title,{max:56,k:'nb'})+side(s.left,120,1)+side(s.right,1040,2)+box({v:(en?'1 tile = ':'1 Kachel = ')+f(u)+(M.e?' '+M.e:''),x:1040,y:962,w:760,h:36,max:25,min:18,k:'d-src',dl:300}),k,d:Z.map(z=>({menge:[M.a/u,M.b/u],zwei:z}))}}
  const side=(c,x,i)=>{c=c||{};const P=list(c.points),h=P.length?Math.min(104,(c.text?330:440)/P.length):0;return`<div class="foc" data-foc="${i}" data-kt="${i}" data-vgl>`+box({v:c.head,x,y:300,w:700,h:110,va:'b',max:G(80,58),min:34,g:'vk',k:'vk'})+(c.text?box({v:c.text,x,y:446,w:700,h:P.length?110:400,max:P.length?G(46,40):G(76,48),min:26,g:'vt',k:'kx'}):'')+P.map((p,j)=>box({v:p,x,y:Math.round((c.text?566:446)+j*h),w:700,h:Math.round(h-12),va:'m',max:G(56,42),min:26,g:'vp',k:'kx'})).join('')+'</div>'};
  return{h:tit(s.title,{max:56,k:'nb'})+side(s.left,176,1)+side(s.right,1044,2),k,d:Z.map(z=>({punkte:[1,2].map(i=>({x:i===1?120:988,y:250,b:812,h:670,r:24,c:z===i?G(1,.26):G(.12,0),a:1}))}))}},
cards(s){const C=list(s.cards).slice(0,5).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',W=(1680-(n-1)*26)/n,H=C.some(c=>c.text)?540:320,x=i=>Math.round(120+i*(W+26));
  return{h:tit(s.title)+C.map((c,i)=>`<div class="kt" data-kt="${i}"${all?'':` data-step="${i}"`} data-in="${all?120+i*70:i?60:180}">`+box({v:c.head,x:x(i)+38,y:300,w:Math.round(W-76),h:c.text?150:H-60,va:c.text?'t':'m',max:G(62,50),min:28,g:'kk',k:'vk',dl:0})+box({v:c.text,x:x(i)+38,y:470,w:Math.round(W-76),h:330,max:G(54,40),min:24,g:'kt',k:'kx',dl:0})+'</div>').join(''),k:all?0:n-1,
    d:Array.from({length:all?1:n},(_,k)=>({punkte:C.slice(0,all?n:k+1).map((_,i)=>({x:x(i),y:262,b:Math.round(W),h:H,r:22,c:!all&&i===k?G(1,.26):G(.12,0),a:1}))}))}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,8),n=Q.n,sum=Math.max(...Array.from({length:Q.K},(_,k)=>Q.B.reduce((a,_,i)=>a+Math.max(0,Q.at(i,k)),0)));
  /* Eine Kachel steht für einen runden Betrag, sodass höchstens 100 gebraucht werden */let u=nice(sum/T*1.0001);while(Q.B.reduce((a,_,i)=>a+Math.max(...Q.V[i].map(v=>Math.round(v/u))),0)>T)u=nice(u*1.01);
  const W=1680/n,co=Math.max(2,Math.min(6,Math.floor(Math.sqrt(Q.max/u)*.72)||2)),rowsN=Math.ceil(Q.max/u/co),cell=Math.min(62,(W-50)/co-5,440/rowsN-5),bw=co*(cell+5)-5,x=i=>Math.round(120+W*i),Y=790,f=DESIGN.fmtV(s,[[u]]);let h=Q.B.findIndex(b=>b.hl);const en=String(X_.lang||'de').startsWith('en');
  return{h:tit(s.title)+Q.B.map((b,i)=>box({v:b.label,x:x(i),y:Y+20,w:Math.round(W-24),h:92,max:G(44,38),min:24,g:'cl',k:'nb',dl:140+i*50})).join('')+Q.B.map((b,i)=>`<div class="wert" data-w="${Array.from({length:Q.K},(_,k)=>{const q=Math.ceil(Math.round(Q.at(i,k)/u)/co);return Math.round(Y-q*(cell+5)-88)}).join(',')}">${box({v:Q.text(i),x:x(i),y:0,w:Math.round(W-16),h:76,va:'b',max:G(62,50),min:28,g:'cw',k:'zahl',dl:200+i*50})}</div>`).join('')+box({v:(en?'1 tile = ':'1 Kachel = ')+f(u),x:1240,y:962,w:560,h:36,al:'r',max:25,min:18,k:'d-src',dl:300}),
    k:Q.K-1,d:Array.from({length:Q.K},(_,k)=>{const P=[];/* Jede Säule behält über alle Klicks ihre eigenen Kacheln, was sie gerade nicht braucht, liegt im Streifen */Q.B.forEach((b,i)=>{const m=Math.round(Q.at(i,k)/u),M=Math.max(...Q.V[i].map(v=>Math.round(v/u)));for(let j=0;j<M;j++)P.push(j>=m?null:{x:x(i)+(j%co)*(cell+5),y:Y-(Math.floor(j/co)+1)*(cell+5),b:cell,h:cell,r:cell*.16,c:h<0||i===h?1:.3,a:1})});return{pix:P}})}},
image(s){const im=PJ._.imgSrc(s.img,X_),full=s.fit==='full',t=s.title||s.text,ar=DESIGN.aspect(im)||1.5;DESIGN.photo(im);X_._ph=(X_._ph||0)+1;
  if(full)return{h:t?`<div class="plate" data-in="420">${box({html:el('h2',s.title,'t')+el('p',s.text,'t lt'),x:120,y:770,w:1100,h:200,va:'m',max:60,min:28,dl:0})}</div>`:'',k:stepsIn(s.title,s.text),d:[{foto:[0,0,1920,1080],ph:im,plate:t?1:0}],bare:true};
  const hoch=ar<.95,w=hoch?Math.min(700,860*ar):Math.min(1060,760*ar),R=hoch?[1800-w,100,w,Math.min(860,w/ar)]:[1800-w,t?170:120,w,Math.min(760,w/ar)];if(!t){R[0]=(1920-w)/2}
  return{h:t?box({v:s.title,x:120,y:R[1],w:Math.round(1800-w-120-70),h:300,max:G(78,68),min:34,tag:'h2',k:'gr'})+box({v:s.text,x:120,y:Math.round(R[1]+R[3]-300),w:Math.round(1800-w-120-80),h:300,va:'b',max:46,min:26,k:'nb',dl:120}):'',k:stepsIn(s.title,s.text),d:[{foto:R,ph:im}]}},
custom:s=>({h:s.html||'',k:s.steps||0,d:[{}]})};
SL.figure=SL.stage=s=>s.text&&!s.title?SL.big(s):SL.text(s);
/* ---------- Ziel jeder Kachel ---------- */
function plan(q,i,k){const R=place(q,i,k),n=R.filter(p=>!p).length,w=1686/Math.max(1,n);let z=0;/* Was übrig ist, schließt im Streifen die Lücken */
  const S=Core.slides,sh=(i+k/((S[i].steps||0)+1))/Math.max(1,S.length-1),y=q.unten||G(1022,1110)/* ruhig: unter dem Bildrand */;return R.map(p=>p||{x:120+w*z,y,b:Math.max(3,w-Math.min(5,w*.4)),h:12,r:3,c:++z<=Math.round(sh*n)?1:0,a:1,d:z*.0025})}
function place(q,i,k){const R=Array(T).fill(null);
  if(q.wand){const[x,y,w,h]=q.wand,b=w/10,g=h/10;return R.map((_,j)=>{const c=j%10,r=Math.floor(j/10);/* ohne Fugen, sonst laufen Linien durch den Titel: Nur ein Hauch Farbunterschied zeigt die Kacheln */return{x:x+c*b-.4,y:y+r*g-.4,b:b+.8,h:g+.8,r:0,c:1-((c*7+r*11)%5)*.022,a:1,d:(9-r)*.018+c*.012}})}
  if(q.treppe){/* Feld aus 10 × 10, eine Treppe darin ist kräftiger, nur die oberste Stufe hat die volle Farbe */const F=grid(1270,290,10,44,8);return R.map((_,j)=>{const c=j%10,r=9-Math.floor(j/10);return{...F(j),c:r===c&&c===9?1:r<=c?.34:0,d:(c+r)*.02}})}
  if(q.punkte){q.punkte.forEach((p,z)=>{const j=Math.min(T-1,3+z*9);R[j]=p});return R}
  if(q.feld!=null){const G=X_.wild?grid(1010,130,10,66,9):grid(1190,220,10,52,8),p=Math.round(q.feld);return R.map((_,j)=>{const c=j%10,r=Math.floor(j/10);return{...G((9-r)*10+c),c:j<p?1:0,d:j*.004}})}
  if(q.pix){const n=Math.min(T,q.pix.length);for(let z=0;z<n;z++)if(q.pix[z])R[Math.floor(z*T/n)]={...q.pix[z],d:z*.004};return R}
  if(q.balken){return R.map((_,j)=>({x:120+(j%50)*33.7,y:890+Math.floor(j/50)*33.7,b:27,h:27,r:6,c:1,a:1,d:(j%50)*.006}))}
  if(q.zitat){/* „ aus Kacheln: zwei Haken */const P=[];for(const o of[0,3.6])for(const[a,b]of[[0,0],[1,0],[0,1],[1,1],[1,2],[0,3]])P.push({x:120+(a+o)*34,y:250+b*34,b:30,h:30,r:6,c:1,a:1});P.forEach((p,z)=>{R[z*8]={...p,d:z*.012}});return R}
  if(q.frage||q.haken){const P=q.frage?[[1,0],[2,0],[3,0],[0,1],[4,1],[4,2],[3,3],[2,4],[2,6]]:[[4,1],[3.5,1.7],[3,2.4],[2.5,3.1],[2,3.8],[1.5,4.5],[1,3.8],[.5,3.1],[0,2.4]];/* jedes Feld aus vier Kacheln */P.forEach(([a,b],z)=>{for(let m=0;m<4;m++)R[2+z*11+m]={x:1300+(a+(m%2)*.5)*100,y:170+(b+(m>1?.5:0))*100,b:44,h:44,r:8,c:1,a:1,d:z*.02}});return R}
  if(q.menge){/* Mengen im echten Verhältnis: Der Rest hinter dem Komma ist eine kleinere Kachel mit entsprechend kleinerer Fläche */const[a,b]=q.menge.map(v=>Math.ceil(v-.001)),z0=[0,Math.min(T-b,a)];[a,b].forEach((n,s)=>{for(let m=0;m<n&&z0[s]+m<T;m++){const f=Math.sqrt(Math.min(1,Math.max(.012,q.menge[s]-m)));R[z0[s]+m]={x:(s?1040:120)+(m%15)*50.6,y:530+Math.floor(m/15)*50.6,b:44*f,h:44*f,r:7*f,c:q.zwei&&q.zwei!==s+1?.22:1,a:1,d:m*.005}}});return R}
  if(q.foto){const[x,y,w,h]=q.foto,b=w/10,g=h/10;return R.map((_,j)=>{const c=j%10,r=Math.floor(j/10);/* Unter dem Textschild fehlen keine Kacheln, das Schild liegt darüber */return{x:x+c*b-.4,y:y+r*g-.4,b:b+.8,h:g+.8,r:0,c:0,a:1,p:1,d:(c+9-r)*.016}})}
  return R}
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),P=plan(q,i,k),f=S.f;if(q.ph&&q.ph!==S.ph){S.old=S.ph;S.ph=q.ph}
  /* Größe und Fotoausschnitt bleiben je Kachel fest: Kachel j zeigt immer Feld j des Bildes */
  P.forEach((p,j)=>{const o=j*V,L=[p.x+p.b/2,p.y+p.h/2,p.b,p.h,p.r,p.c,p.p||0];for(let z=0;z<V;z++)now?f.set(o+z,L[z]):f.to(o+z,L[z],p.d||0)});S.fr=q.foto?q.foto[2]/q.foto[3]:S.fr||1.5}
/* Werte über den Säulen, Karten und Seiten */
function act(sec,k,now){for(const e of sec.querySelectorAll('[data-w]')){const w=e.dataset.w.split(',').map(Number),y=w[Math.min(k,w.length-1)],fresh=e._y==null;if(e._y===y&&!now)continue;e._y=y;flow(e,'hoch',y,now||fresh?0:760,x=>{e.style.transform=`translateY(${x[0].toFixed(2)}px)`},{ease:EZ.in})}
  for(const e of sec.querySelectorAll('[data-foc]')){const o=k&&k!==+e.dataset.foc?(e.hasAttribute('data-vgl')?G(.42,.7):G(.3,.7)):1;if(e._fo===o&&!now)continue;e._fo=o;glide(e,'fokus',{o},{duration:now?0:600,easing:EZ.in,flat:true})}
  const all=sec.querySelector('[data-kt]')&&!sec.querySelector('[data-kt][data-step],[data-vgl]');for(const e of sec.querySelectorAll('[data-kt]')){const on=X_.wild&&!all&&+e.dataset.kt===k?1:0;if(e._on===on&&!now)continue;e._on=on;flow(e,'hell',on,now?0:520,x=>e.style.setProperty('--h',(x[0]*100).toFixed(1)+'%'),{ease:EZ.in})}}
return{zahl:'blend',
setup(spec){X_=spec;return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n);
  return{html:r.h+(r.bare?'':src(s))+(s.tag?box({k:'d-tag'+(r.bare?' hell':''),x:120,y:40,w:1400,h:36,max:25,min:18,v:s.tag,dl:0}):''),steps:r.k,st:r.d}},
end:()=>({st:[X_.wild?{unten:1050}:{}]}),
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(T*V,7.4),ph:null,fr:1.5}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;if(first){aim(S,i,k,true);/* Anfang: Die Wand baut sich von unten auf */for(let j=0;j<T;j++){S.f.set(j*V+2,0);S.f.set(j*V+3,0)}}aim(S,i,k);return 1.9},
update(st,S,id,L,s,t,T_,dt){S.f.step(dt)},
paint(g,S){const x=S.f.x,C=S.C||(S.C={a:DESIGN.col('--accent'),b:DESIGN.col('--leise')}),ph=S.ph&&DESIGN.photo(S.ph);
  for(let j=0;j<T;j++){const o=j*V,b=x[o+2],h=x[o+3];if(b<.3||h<.3)continue;const X0=x[o]-b/2,Y0=x[o+1]-h/2,r=Math.max(0,Math.min(x[o+4],b/2,h/2)),c=K.clamp(x[o+5]),p=K.clamp(x[o+6]);
    if(p<.997){g.fillStyle=K.css(C.b.map((v,z)=>v+(C.a[z]-v)*c));g.beginPath();r>.6?g.roundRect(X0,Y0,b,h,r):g.rect(X0,Y0,b,h);g.fill()}
    if(p>.004&&ph&&ph.ok){const[sx,sy,sw,sh]=DESIGN.crop(ph,S.fr*100,100),u=j%10,w=Math.floor(j/10);g.save();g.globalAlpha=p;if(r>.6){g.beginPath();g.roundRect(X0,Y0,b,h,r);g.clip()}g.drawImage(ph.im,sx+u*sw/10,sy+w*sh/10,sw/10,sh/10,X0,Y0,b,h);g.restore()}}
},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){const w=DESIGN.weg({in:{y:0,d:560},out:{d:240},leave:{d:240},base:400});return{...w,
in(e,dl,dir,first){glide(e,'in',{},{from:{o:0,y:e.classList.contains('kt')?0:18},duration:first?900:640,delay:first?dl+500:dl,easing:EZ.in})},
still(st,el,i,k){act(el,k,true)},step(st,el,k){act(el,k,reduced||!el._act);el._act=true}}}
}})());
