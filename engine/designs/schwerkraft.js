/* ===== Design "schwerkraft": Wörter sind schwere Klötze =====
   Jede Aussage ist ein Klotz mit Gewicht. Er fällt von oben, schlägt auf, federt kurz nach und bleibt liegen. Der nächste landet darauf oder daneben, so baut sich die Folie von unten auf.
   Weiter: Der Boden gibt nach, alles Alte fällt hinaus und das Neue kommt von oben. Zurück läuft die Zeit rückwärts: Die Klötze heben ab und die alten steigen von unten wieder auf.
   Anteile sind hundert kleine Würfel, Säulen sind Pfeiler, die im Boden stecken und bei neuen Werten weiter heraus- oder hineinrutschen.
   Die Klötze sind HTML (Text und Fläche in einem), nur die Würfel liegen auf der Zeichenfläche. */
DESIGN.add('schwerkraft',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,B=1000/* Boden */,FA=['li','we','na'];let X_={},ruhig=true;/* ruhig: gedämpfte Klötze auf einer Kante, nur der neueste trägt die Akzentfarbe. "wild": true holt Blau, Limette und den verrutschten Stapel zurück */
/* Klotz {x,y,w,h,c: Farbe} mit Inhalt. hug = so breit wie sein Text (l linksbündig, c mittig) */
const klotz=(b,inner,o={})=>`<div class="kl ${b.c||'we'}${o.k?' '+o.k:''}" data-in="${o.dl||0}"${o.step!=null?` data-step="${o.step}"`:''}${o.hug?` data-hug="${o.hug}"`:''}${o.at||''} style="left:${Math.round(b.x)}px;top:${Math.round(b.y)}px;width:${Math.round(b.w)}px;height:${Math.round(b.h)}px">${inner}</div>`;
const innen=(b,v,o)=>{const p=o&&o.p||Math.min(46,b.h*.2);return box({v,x:p,y:Math.round(b.h*.06),w:Math.round(b.w-2*p),h:Math.round(b.h*.88),va:'m',max:300,min:26,...o})};
const kz=(b,v,o={},q={})=>v==null||v===''?'':klotz(b,innen(b,v,o),q);
/* Text ohne Klotz: steht weiß auf Blau */
const frei=(v,o)=>box({v,x:100,w:560,k:'fr',...o});
/* Satz in 2 bis 4 Zeilen teilen, möglichst gleich lang. Texte mit Effekt bleiben ganz */
const zeil=(v,mx)=>{const t=PJ._.tx(v);if(!t||t.attrs||/[*_<`]/.test(t.text))return[v];const w=t.text.split(/\s+/).filter(Boolean),n=ruhig&&t.text.length<16?1:Math.min(mx,w.length);let best=[t.text],bs=1e9;for(let m=1;m<=n;m++){const ziel=t.text.length/m,L=[];let c='';for(const q of w){if(c&&L.length<m-1&&Math.abs((c+' '+q).length-ziel)>Math.abs(c.length-ziel)){L.push(c);c=q}else c=c?c+' '+q:q}L.push(c);const l=Math.max(...L.map(q=>q.length)),s=Math.max(l*.62*1.0/1700,m/860)*1e3+Math.abs(m-(ruhig?mx:3))*.02;if(ruhig?m===n||(m>1&&l<20):s<bs){bs=s;best=L}}return best};
const RU=[0,110,40,170,70,20],FB=j=>ruhig?'we':FA[j%3];
/* Stapel: Zeilen von oben nach unten lesbar, gefallen wird von unten nach oben */
function stapel(L,o){const n=L.length,H=Math.min((o.max||250)*(ruhig?.72:1),(o.y1-o.y0)/n),y=j=>o.y1-(n-j)*H;return L.map((v,j)=>kz({x:o.x+(o.ruck&&!ruhig?RU[(j+(o.v||0))%6]:0),y:y(j),w:o.w-(o.ruck?170:0),h:H-6,c:ruhig?'we':(o.c||FA)[j%(o.c||FA).length]},v,{max:H*.78,min:34,g:'st',tag:o.tag&&!j?o.tag:'p'},{dl:(o.dl||0)+(n-1-j)*150,hug:'l'})).join('')}
const SL={
title(s,n){const su=s.sub?118:0,L=zeil(s.title,ruhig?2:4);return{h:stapel(L,{x:100,w:1720,y0:70,y1:B-su,ruck:1,v:n,max:290,tag:n?'h2':'h1',dl:su?150:0})+kz({x:ruhig?100:180,y:B-su+2,w:1500,h:su-8,c:'na'},s.sub,{max:56,min:28,k:'nb'},{hug:'l'}),k:stepsIn(s.title,s.sub)}},
text(s,n){const P=list(s.points),rev=s.build!=='none',m=P.length;if(!m){const nur=!s.title||!s.text;if(nur)return SL.big({...s,text:s.text||s.title},n);const h=Math.min(560,300+String(plain(s.text)||'').length*2);return{h:kz({x:100,y:B-h,w:1720,h:h-6,c:'we'},s.text,{max:92,min:34,k:'nb',p:60})+kz({x:180,y:B-h-230,w:1500,h:224,c:'li'},s.title,{max:150,tag:'h2'},{dl:170,hug:'l'}),k:stepsIn(s.title,s.text)}}
  const H=Math.min(210,860/m);return{h:frei(s.title,{y:110,h:s.text?330:560,max:ruhig?84:104,min:40,tag:'h2'})+frei(s.text,{y:470,h:420,max:46,min:27,k:'fr nb',dl:80})+P.map((p,j)=>kz({x:740+(ruhig?0:[0,36,12,52,24,44][j%6]),y:B-(j+1)*H,w:1040,h:H-6,c:rev?'um':FB(j)},p,{max:ruhig?54:H*.5,min:28,g:'zl'},{step:rev?j:null,dl:rev?j?0:120:j*150,at:rev?` data-now="${j}"`:''})).join(''),k:Math.max(rev?m-1:0,stepsIn(s.title,s.text,P))}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L;
  if(q)return{h:frei(s.title&&T?s.title:null,{y:90,h:110,w:800,max:54,min:30,k:'fr nb'})+frei(v,{y:230,h:330,w:800,va:'b',max:ruhig?260:300,min:90,k:'fr za'})+frei(L,{y:590,h:330,w:ruhig?640:760,max:ruhig?48:72,min:ruhig?28:32,dl:80,k:ruhig?'fr nb':'fr'}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({W:p}))};
  return{h:frei(T?s.title:null,{y:60,h:90,w:1500,max:52,min:30,k:'fr nb'})+kz({x:180,y:B-190,w:1560,h:184,c:'we'},L,{max:88,min:34,k:'nb'},{hug:'l'})+kz({x:100,y:B-190-(T?600:680),w:1720,h:(T?600:680)-6,c:'li'},v,{max:640,min:130,k:'za'},{dl:190,hug:'l'}),k:stepsIn(v,L)}},
big:(s,n)=>({h:stapel(zeil(s.text||s.title,ruhig?3:4),{x:100,w:1720,y0:60,y1:B,ruck:1,v:n+2,max:300,c:n%2?['we','li','na']:FA}),k:stepsIn(s.text||s.title)}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang),a=s.author?140:0,b={x:100,y:B-a-640,w:1720,h:634,c:'we'};return{h:kz({x:760,y:B-a,w:1060,h:a-6,c:'na'},s.author,{max:58,min:28,k:'nb'},{hug:'r'})+klotz(b,innen(b,null,{html:`<p class="t"${t.attrs}>${t.html}</p>`,max:170,min:46,p:70}),{dl:170}),k:t.steps}},
/* Die Antwort landet auf der Frage */
question(s){const Q=s.question||s.title,A=s.answer,h=A?330:640;return{h:kz({x:100,y:B-h,w:1720,h:h-6,c:A?'um':'li'},Q,{max:A?150:230,min:44,tag:'h2',p:60},{at:A?' data-now="0"':''})+kz({x:180,y:B-h-500,w:1560,h:494,c:'li'},A,{max:210,min:44,p:60},{step:1}),k:A?1:0}},
compare(s){const foc=s.build!=='none',seite=(c,i)=>{c=c||{};const P=list(c.points),x=i===1?100:980,t=c.text?P.length?150:330:0,top=s.title?250:140,frei_=B-top-170-t,H=P.length?Math.min(150,frei_/P.length):0;let y=B,h='',d=(i-1)*110;P.slice().reverse().forEach((p,j)=>{h+=kz({x:x+[0,14,6][j%3],y:y-=H,w:810,h:H-6,c:'na'},p,{max:62,min:26,g:'vp',k:'nb'},{dl:d+=90})});if(c.text)h+=kz({x,y:y-=t,w:830,h:t-6,c:'na'},c.text,{max:62,min:27,g:'vt',k:'nb'},{dl:d+=90});h+=kz({x:x+10,y:y-170,w:800,h:164,c:i===1?'we':'li'},c.head,{max:112,min:38,g:'vk'},{dl:d+110});return`<div class="foc" data-foc="${i}" data-foc-o=".32">${h}</div>`};
  return{h:frei(s.title,{y:56,h:100,w:1720,max:62,min:32,tag:'h2'})+seite(s.left,1)+seite(s.right,2),k:foc?2:0}},
cards(s){const C=list(s.cards).slice(0,8).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',R=n>4?2:1,m=Math.ceil(n/R),W=1720/m,top=s.title?200:90,HH=(B-top)/R;
  return{h:frei(s.title,{y:56,h:100,w:1720,max:62,min:32,tag:'h2'})+C.map((c,j)=>{const r=Math.floor(j/m),i=j%m,H=R>1?HH:Math.min(ruhig?460:640,HH)-(ruhig?0:[60,0,90,30][i%4]),b={x:100+i*W,y:B-(r+1)*H,w:W-8,h:H-6,c:all?FA[j%3]:'um'},p=Math.min(44,W*.1),k=c.text?.44:.9;return klotz(b,box({v:c.head,x:p,y:Math.round(H*.07),w:Math.round(b.w-2*p),h:Math.round(H*k-10),va:c.text?'t':'m',max:ruhig?58:96,min:28,g:'kk'})+box({v:c.text,x:p,y:Math.round(H*.5),w:Math.round(b.w-2*p),h:Math.round(H*.43),va:'b',max:ruhig?44:50,min:24,g:'kt',k:'nb'}),{step:all?null:j,dl:all?j*110:j?0:120,at:all?'':` data-now="${j}"`})}).join(''),k:all?0:n-1}},
/* Pfeiler: fallen einmal, rutschen dann im Boden auf und ab */
chart(s,n){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n);const Q=DESIGN.bars(s,9),m=Q.n,W=1720/m,w=Math.min(300,W-Math.min(40,W*.14)),top=s.title?330:210,b=B-60,hl=Q.B.some(q=>q.hl),hy=(j,k)=>Math.round(Math.max(10,(b-top)*Math.max(0,Q.at(j,k))/Q.max));
  return{h:frei(s.title,{y:56,h:100,w:1720,max:62,min:32,tag:'h2'})+Q.B.map((q,j)=>{const x=Math.round(100+W*(j+.5)-w/2);return`<div class="wert" data-ty="${Array.from({length:Q.K},(_,k)=>b-hy(j,k)).join(',')}">${klotz({x,y:0,w,h:b-top+40,c:q.hl||!hl?'li':'we'},box({v:Q.text(j),al:'c',x:-20,y:-112,w:Math.round(w+40),h:104,va:'b',max:88,min:28,g:'cw',k:'fr za'}),{dl:60+j*90,k:'pf'})}</div>`}).join('')+`<div class="bo" data-in="0" style="top:${b}px"></div>`+Q.B.map((q,j)=>box({v:q.label,al:'c',x:Math.round(104+W*j),y:b+14,w:Math.round(W-8),h:86,va:'m',max:46,min:22,g:'cl',k:'fr nb ob'})).join(''),k:Q.K-1,hoch:1}},
image(s,n){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,bild=(b,o)=>klotz({...b,c:'fo'},`<img class="ph" alt="" src="${src}">`,o);DESIGN.photo(src);
  if(s.fit==='full'||!t)return{h:bild({x:0,y:0,w:1920,h:B})+kz({x:180,y:B-126,w:1500,h:120,c:'we'},s.title?s.text:null,{max:50,min:26,k:'nb'},{dl:260,hug:'l'})+kz({x:100,y:B-(s.title&&s.text?126:0)-190,w:1720,h:184,c:'li'},s.title||s.text,{max:120,min:38,tag:'h2'},{dl:400,hug:'l'}),k:stepsIn(s.title,s.text)};
  const re=n%2,x=re?1080:100,fx=re?100:860,L=s.title?zeil(s.title,3):[],h=s.text?300:0;return{h:bild({x:fx,y:B-780,w:960,h:774})+kz({x,y:B-h,w:720,h:h-6,c:'na'},s.text,{max:52,min:27,k:'nb',p:44},{dl:90})+stapel(L,{x,w:720,y0:150,y1:B-h,max:170,dl:h?220:90,tag:'h2',c:['li','we']}),k:stepsIn(s.title,s.text)}},
custom:s=>({h:s.html||'',k:s.steps||0})};
/* ---------- Fallen ----------
   AUF(a): Weg über die Zeit: freier Fall bis zum Aufschlag bei 62 %, dann zwei kleine Hopser (a = Höhe des ersten, Anteil am Weg). Beide setzen weich auf, ein harter Halt sieht wie ein Ruckler aus */
const hops=u=>u*Math.pow(1-u,1.6)*5.7,AUF=a=>p=>p<.62?(p/.62)**2:p<.9?1-a*hops((p-.62)/.28):1-a*.15*16*(((p-.9)/.1)*(1-(p-.9)/.1))**2,HOCH=p=>1-(1-p)**2.4,WEG=p=>p*p*(1.15-.15*p);
const lage=(e,runter)=>{let y=e.offsetTop,p=e.parentElement;if(p&&p.classList.contains('wert')){/* nach oben zählt der tiefste Stand, nach unten der höchste, sonst ragt ein Pfeiler noch ins Bild */y+=Math[runter?'min':'max'](...p.dataset.ty.split(',').map(Number))}return[y,e.offsetHeight]},hoehe=e=>e.classList.contains('pf')?130:0;
const dreh=e=>{if(e._dr==null){const r=K.rng(Math.round(e.offsetLeft*3+e.offsetTop*7+e.offsetWidth)+1);r();e._dr=(r()<.5?-1:1)*(1.5+r()*3.5)*Math.min(1,700/Math.max(1,e.offsetWidth))}return e._dr};
const malT=e=>x=>{const y=x[0],w=dreh(e)*K.clamp(Math.abs(y)/700)*(y<0?1:-1);e.style.transform=Math.abs(y)<.02?'':`translateY(${y.toFixed(2)}px) rotate(${w.toFixed(3)}deg)`};
const fall=(e,bis,d,o)=>{if(d&&!reduced)mvOn(e);if(!e._flow||!e._flow.fall)flow(e,'fall',0,0,malT(e));flow(e,'fall',bis,d,malT(e),o)};
const beben=(e,dl,k)=>{const s=e.closest('.sk');if(!s||reduced)return;flow(s,'beben',0,340,x=>{s.style.transform=Math.abs(x[0])<.02?'':`translateY(${x[0].toFixed(2)}px)`},{dl,add:p=>[k*Math.sin(p*Math.PI*3)*(1-p)**2]})};
/* ---------- Hundert Würfel ---------- */
let GR=76,WX=1040;const ort=j=>[WX+(j%10)*GR,B-(Math.floor(j/10)+1)*GR],START=j=>.05+Math.floor(j/10)*.075+((j*37)%10)*.022,G_=5200;
const satz=p=>({p,t:0,aus:0,dir:1,f:DESIGN.feder(100,9)}),ziel=(q,p,now)=>{q.p=p;for(let j=0;j<100;j++)now?q.f.set(j,j<Math.round(p)?1:0):q.f.to(j,j<Math.round(p)?1:0,(j%10)*.02)};
const wy=(q,j)=>{const[,y]=ort(j),d=y+GR+40;let o=0;const t=q.t-START(j),tf=Math.sqrt(2*d/G_);if(q.rauf){const u=K.clamp((q.t-.1-(9-Math.floor(j/10))*.03)/.62);o=(1180-y)*(1-HOCH(u))}else if(t<=0)o=-d;else if(t<tf)o=-d+G_*t*t/2;else{const u=(t-tf)/.16;if(u<1)o=-16*4*u*(1-u)}
  if(q.aus)o+=q.dir*(G_*q.aus*q.aus/2);return y+o};
return{zahl:'blend',wild:true,/* laut ist hier der Standard, ruhig mit "wild": false im Deck */
setup(spec){X_={...spec};ruhig=!spec.wild;[GR,WX]=ruhig?[60,1160]:[76,1040];return{}},
slide:(()=>{const f=DESIGN.bau(SL,{src:{x:1020,y:1011,w:800,al:'r',k:'d-src'},tag:{x:100,y:1011,w:800}});return(s,i,X)=>{const r=f(s,i,X);/* Der Bodenstreifen liegt über den Pfeilern */return{...r,html:`<div class="sk">${r.html}</div>`}}})(),
end:()=>({st:[{}]}),
mount(sec){for(const e of sec.querySelectorAll('.kl[data-hug]')){const n=e.firstElementChild,t=n&&DESIGN.textRect(sec,n);if(!t)continue;const p=n.offsetLeft,w=Math.min(e.offsetWidth,Math.ceil(t.w)+2*p+4),W=e.offsetWidth;if(e.dataset.hug==='r')e.style.left=e.offsetLeft+W-w+'px';e.style.width=w+'px';n.style.width=w-2*p+'px';e.removeAttribute('data-hug')}},
layer:()=>({screen:true,
init(){return{L:[],i:-1}},
show(st,S,id,L,i,k,dir,first,same){const q=DESIGN.stOf(i,k);if(S.i!==i){for(const o of S.L)if(!o.aus){o.aus=1e-3;o.dir=dir<0?-1:1}S.i=i;if(q.W!=null){const o=satz(q.W);o.rauf=dir<0;ziel(o,q.W,true);if(reduced)o.t=9;S.L.push(o)}}else if(q.W!=null){const o=S.L[S.L.length-1];if(o)ziel(o,q.W)}if(reduced)S.L=S.L.filter(o=>!o.aus);return 2.2},
update(st,S,id,L,s,t,T,dt){for(const o of S.L){o.t+=dt;if(o.aus)o.aus+=dt;o.f.step(dt)}S.L=S.L.filter(o=>o.aus<.75)},
paint(g,S){const C=S.C||(S.C={b:DESIGN.col('--bg'),l:DESIGN.col('--li'),n:DESIGN.col('--na')});g.fillStyle=K.css(C.b);g.fillRect(0,0,1920,1080);
  for(const o of S.L)for(let j=0;j<100;j++){const y=wy(o,j);if(y>1080||y<-GR)continue;g.fillStyle=K.css(K.mix(C.n,C.l,K.clamp(o.f.x[j])));g.fillRect(ort(j)[0],y,GR-6,GR-6)}
  g.fillStyle=K.css(C.n);g.fillRect(0,B,1920,80)},
stat(S,id,L,i,k){const q=DESIGN.stOf(i,k);S.i=i;S.L=[];if(q.W!=null){const o=satz(q.W);o.t=9;ziel(o,q.W,true);S.L.push(o)}}}),
way:()=>({base:260,
in(e,dl,dir,first){if(!e.classList.contains('kl')){if(e.closest('.kl'))return;if(e.classList.contains('bo')){glide(e,'in',{},{from:{y:140},duration:360,easing:EZ.in});return}glide(e,'in',{},{from:{o:0},duration:420,delay:dl,easing:EZ.in,flat:true});return}
  const[y,h]=lage(e,dir<0);if(dir<0){fall(e,0,640,{from:1180-y+hoehe(e),dl:dl*.5,ease:HOCH});return}const d=y+h+60,T=Math.max(520,Math.sqrt(2*d/G_)*1000/.62);fall(e,0,T,{from:-d,dl,ease:AUF(Math.min(.12,22/d))});beben(e,dl+T*.62,Math.min(9,h/50))},
out(e){const[y,h]=lage(e);fall(e,-(y+h+60),460,{ease:WEG,done(){fade(e,false,0,0)}})},
leave(st,el,dir){const L=[...el.querySelectorAll('.kl')];for(const e of L){const[y,h]=lage(e,dir>=0);fall(e,dir<0?-(y+h+60):1140-y+hoehe(e),dir<0?520:Math.max(300,480-y*.12),{ease:WEG,dl:dir<0?0:Math.round((B-y-h)*.08)})}
  el.querySelectorAll('.bo').forEach(e=>glide(e,'sec',{y:140},{duration:360,delay:240,easing:EZ.out}));const R=[...el.querySelectorAll('.d-b')].filter(e=>!e.closest('.kl'));(L.length?R:[el]).forEach(e=>glide(e,'sec',{o:0},{duration:260,easing:EZ.out,flat:true}));flow(el,'weg',1,640,()=>{},{from:0,done(){if(el._out)el.remove()}})},
back(st,old,el){flow(el,'weg',0,0,()=>{});el.querySelectorAll('.kl').forEach(e=>fall(e,0,520,{ease:HOCH}));[el,...el.querySelectorAll('.d-b,.bo')].forEach(e=>{if(e._ch&&e._ch.sec)glide(e,'sec',{},{duration:360,easing:EZ.in,flat:true})})},
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}})
}})());
