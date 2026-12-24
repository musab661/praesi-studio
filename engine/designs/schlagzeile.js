/* ===== Design "schlagzeile": Titelseiten einer Boulevardzeitung =====
   Jede Folie ist eine neue Ausgabe. Beim Weiterklicken knallt sie von oben auf den Stapel, die alten Seiten schauen an den Rändern hervor. Zurück wird die oberste Seite wieder weggenommen, darunter liegt die alte.
   Alles auf der Seite ist schon gedruckt und bewegt sich nicht. Nur was mit einem Klick kommt, wird als Störer aufgeklatscht. Rot ist immer das, worüber gerade geredet wird.
   Die Seite ist ein einziges HTML-Blatt (.bl) und bewegt sich als Ganzes, der Stapel darunter liegt auf der Zeichenfläche. */
DESIGN.add('schlagzeile',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,X0=60,Y0=24,BW=1800,BH=1032;let X_={};
/* Schräglage je Ausgabe, immer dieselbe */
const lage=i=>{const r=K.rng(i*13+5);r();return{r:(i%2?-1:1)*(.35+r()*.75),x:(r()-.5)*22,y:(r()-.5)*12}};
const kopf=(s,o)=>box({v:s.title,x:100,w:1720,y:184,h:176,va:'m',max:150,min:44,tag:'h2',k:'hl',...o});
const mast=(i)=>{const en=/^en/.test(X_.lang||'de');return`<div class="ma">${box({v:X_.title,x:122,w:1180,y:62,h:84,va:'m',max:66,min:24,k:'mt'})}</div>`+box({v:(en?'No. ':'Nr. ')+(i+1),x:1500,w:320,y:70,h:70,al:'r',va:'m',max:44,min:24,k:'nr'})+'<div class="li" style="top:160px"></div>'};
const SL={
title(s,n,i){return{h:`<div class="fl" style="left:${X0}px;top:${Y0}px;width:${BW}px;height:${s.sub?690:800}px"></div>`+box({v:s.title,x:110,w:1700,y:64,h:s.sub?610:720,va:'m',max:380,min:90,tag:n?'h2':'h1',k:'hl ws'})+box({v:s.sub,x:110,w:1700,y:740,h:210,va:'m',max:120,min:36,k:'hl'})+'<div class="li" style="top:976px"></div>',k:stepsIn(s.title,s.sub),ohne:1}},
text(s,n){const P=list(s.points),rev=s.build!=='none',m=P.length;if(!m){const nur=!s.title||!s.text;return nur?SL.big({...s,text:s.text||s.title},n):{h:kopf(s,{h:330,max:300})+'<div class="li dk" style="top:540px"></div>'+box({v:s.text,x:100,w:1560,y:576,h:410,max:92,min:32,k:'le'}),k:stepsIn(s.title,s.text)}}
  const y0=s.text?500:s.title?384:190,H=Math.min(200,(1000-y0)/m);return{h:kopf(s)+box({v:s.text,x:104,w:1660,y:364,h:120,max:48,min:27,k:'le'})+P.map((p,j)=>box({v:p,x:rev?74:100,w:rev?1772:1720,y:Math.round(y0+j*H),h:Math.round(H-16),va:'m',max:150,min:32,g:'zeile',k:'hl zl'+(rev?' um':' rt'),step:rev?j:null,dl:0,attrs:rev?` data-now="${j}"`:''})).join(''),k:Math.max(rev?m-1:0,stepsIn(s.title,s.text,P))}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L;
  if(q)return{h:(T?kopf(s,{h:100,max:84}):'')+box({v,x:92,w:1000,y:T?290:190,h:T?440:520,va:'m',max:560,min:120,k:'hl ro za'})+box({v:L,x:1130,w:690,y:T?290:190,h:T?440:520,va:'m',max:150,min:38,k:'hl'})+`<div class="um-b"><div class="f" data-bx="${q.map(p=>(p/100).toFixed(4)).join(',')}"></div></div>`,k:Math.max(q.length-1,stepsIn(v,L))};
  return{h:(T?kopf(s,{h:100,max:84}):'')+box({v,x:92,w:1740,y:T?276:170,h:T?430:530,va:'m',max:700,min:140,k:'hl ro za'})+'<div class="li dk" style="top:764px"></div>'+box({v:L,x:100,w:1720,y:784,h:210,va:'m',max:170,min:40,k:'hl'}),k:stepsIn(v,L)}},
big(s,n){const r=n%2;return{h:(r?`<div class="fl" style="left:${X0}px;top:164px;width:${BW}px;height:${Y0+BH-164}px"></div>`:'')+box({v:s.text||s.title,x:104,w:1712,y:190,h:800,va:'m',max:420,min:80,k:'hl'+(r?' ws':'')}),k:stepsIn(s.text||s.title),hell:r}},
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:104,w:1712,y:190,h:640,va:'m',max:260,min:56,k:'hl'})+box({html:s.author?`<p class="t"><span class="kb">${DESIGN.md(plain(s.author))}</span></p>`:'',x:104,w:1500,y:856,h:120,va:'m',max:78,min:34,k:'hl ws'}),k:t.steps}},
question(s){const A=s.answer;return{h:box({v:s.question||s.title,x:104,w:1712,y:190,h:A?390:800,va:'m',max:A?260:380,min:56,tag:'h2',k:'hl'})+(A?`<div class="st" data-step="1" data-in="0">${box({v:A,x:60,w:1500,y:26,h:308,va:'m',max:230,min:48,k:'hl ws'})}</div>`:''),k:A?1:0}},
compare(s){const foc=s.build!=='none',y=s.title?384:196,seite=(c,i)=>{c=c||{};const x=i===1?100:980,P=list(c.points),y1=y+190,th=c.text?P.length?130:400:0,H=P.length?Math.min(124,(996-y1-th)/P.length):0;return`<div class="foc" data-foc="${i}" data-foc-o=".22">`+`<div class="bx ${i===1?'sz':''}" style="left:${x}px;top:${y}px;width:840px;height:160px"></div>`+box({v:c.head,x:x+30,w:780,y:y+10,h:140,va:'m',max:130,min:40,g:'vk',k:'hl ws'})+box({v:c.text,x:x+4,w:820,y:y1,h:Math.max(1,th-10),max:78,min:28,g:'vt',k:'le'})+P.map((p,j)=>`<div class="li" style="top:${Math.round(y1+th+(j+1)*H-8)}px;left:${x}px;width:840px"></div>`+box({v:p,x:x+4,w:820,y:Math.round(y1+th+j*H),h:Math.round(H-12),va:'m',max:92,min:28,g:'vp',k:'hl'})).join('')+'</div>'};
  return{h:kopf(s)+seite(s.left,1)+seite(s.right,2),k:foc?2:0}},
cards(s){const C=list(s.cards).slice(0,8).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',R=n>4?2:1,m=Math.ceil(n/R),W=1720/m,y0=s.title?390:196,HH=(1000-y0)/R;
  return{h:kopf(s)+C.map((c,j)=>{const x=Math.round(100+(j%m)*W),y=Math.round(y0+Math.floor(j/m)*HH),w=Math.round(W-28),h=Math.round(HH-26),kh=Math.round(c.text?h*.46:h-36);return`<div class="ka" data-in="0"${all?'':` data-step="${j}"`}><div class="ba${all?'':' um'}"${all?'':` data-now="${j}"`} style="left:${x}px;top:${y}px;width:${w}px"></div>`+box({v:c.head,x:x+2,w:w-4,y:y+36,h:kh,va:'t',max:R>1?110:160,min:32,g:'kk',k:'hl'})+box({v:c.text,x:x+4,w:w-8,y:y+44+kh,h:h-kh-44,max:62,min:25,g:'kt',k:'le'})+'</div>'}).join(''),k:all?0:n-1}},
chart(s,n){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n);const Q=DESIGN.bars(s,9),m=Q.n,W=1720/m,w=Math.round(Math.min(320,W*.8)),b=906,top=s.title?500:320,hl=Q.B.some(q=>q.hl),hy=v=>Math.round(Math.max(8,(b-top)*Math.max(0,v)/Q.max));
  return{h:kopf(s)+Q.B.map((q,j)=>{const c=100+W*(j+.5);return`<div class="sa${q.hl||!hl?' ro':''}" data-by="${Q.V[j].map(v=>(hy(v)/(b-top)).toFixed(5)).join(',')}" data-bd="${440+j*60}" style="left:${Math.round(c-w/2)}px;top:${top}px;width:${w}px;height:${b-top}px"></div>`+box({v:Q.text(j),al:'c',x:Math.round(c-W/2),w:Math.round(W),y:b-126,h:118,va:'b',max:118,min:34,g:'cw',k:'hl za'+(q.hl?' ro':''),attrs:` data-ty="${Q.V[j].map(v=>-hy(v)).join(',')}" data-ty0="0" data-bd="${440+j*60}"`})+box({v:q.label,al:'c',x:Math.round(c-W/2+6),w:Math.round(W-12),y:b+14,h:80,va:'m',max:64,min:26,g:'cl',k:'hl'})}).join('')+`<div class="li dk" style="top:${b}px"></div>`,k:Q.K-1}},
image(s,n){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,bild=(x,y,w,h)=>`<img class="ph" alt="" src="${src}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">`;DESIGN.photo(src);
  if(s.fit==='full'||!t){const z=s.title&&s.text;return{h:bild(X0,164,BW,Y0+BH-164)+(t?box({html:`<h2 class="t"><span class="kb">${DESIGN.md(plain(s.title||s.text))}</span></h2>`,x:104,w:1700,y:z?610:700,h:z?230:270,va:'b',max:230,min:56,k:'hl ws'}):'')+(z?box({html:`<p class="t"><span class="kb sw">${DESIGN.md(plain(s.text))}</span></p>`,x:104,w:1700,y:866,h:110,va:'m',max:70,min:30,k:'hl ws'}):''),k:0,hell:1}}
  const re=n%2,x=re?100:1130;return{h:bild(re?820:X0,164,1040,Y0+BH-164)+box({v:s.title,x,w:690,y:196,h:s.text?430:780,va:s.text?'t':'m',max:220,min:48,tag:'h2',k:'hl'})+(s.title&&s.text?`<div class="ba" style="left:${x}px;top:660px;width:200px"></div>`:'')+box({v:s.text,x:x+2,w:680,y:s.title?704:200,h:s.title?280:760,max:66,min:28,k:'le'}),k:stepsIn(s.title,s.text),li:re?100:1130}}};
/* ---------- Bewegung ----------
   Eine Seite fällt aus der Hand auf den Stapel: z 1 = noch oben außerhalb, 0 = liegt. Danach federt sie einmal kurz */
const WURF=K.bez(.5,.02,.86,.62),HEB=K.bez(.36,0,.8,.5);
const legen=(b,z,d,o)=>{if(d&&!reduced)mvOn(b);const r=+b.dataset.r,x=+b.dataset.x,y=+b.dataset.y,mal=q=>{const u=q[0];b.style.transform=`translate(${(x+u*120).toFixed(2)}px,${(y-u*1330).toFixed(2)}px) rotate(${(r+u*11).toFixed(3)}deg) scale(${(1+u*.16).toFixed(4)})`};/* noch nie bewegt: es liegt */if(!b._flow||!b._flow.blatt)flow(b,'blatt',0,0,mal);flow(b,'blatt',z,d,mal,o)};
/* Unter der neuen Ausgabe geht die alte weich in den gezeichneten Stapel über, ihr Rand schaut noch heraus */
/* Mehrere Quellenseiten sind ein Blatt */
const erste=i=>{while(i>0&&DESIGN.stOf(i-1,0).q)i--;return i};
const blass=b=>x=>{b.style.opacity=x[0]>.55?((1-x[0])/.45).toFixed(3):''};
const huepf=(b,dl)=>{if(!reduced)flow(b,'huepf',0,260,x=>{b.style.scale=Math.abs(x[0])<1e-5?'':(1+x[0]).toFixed(5)},{dl,add:p=>[-.012*Math.sin(p*Math.PI)*(1-p)]})};
const blatt=el=>el.querySelector('.bl');
return{zahl:'blend',
setup(spec){X_={...spec};return{}},
slide:(()=>{const f=DESIGN.bau(SL,{src:(s,r)=>({x:r.li||100,y:994,w:r.li?690:900,h:34,al:'l'}),tag:{x:1000,y:994,w:820,h:34,al:'r'}});return(s,i,X)=>{const n0=SL[s.layout||'text'],r=f(s,i,X),l=lage(i),t=s.layout==='title'||s.html&&!s.layout,hell=/class="fl" style="left:60px;top:164px|class="ph" alt="" src="[^"]*" style="left:60px;top:164px;width:1800/.test(r.html);
  return{...r,html:`<div class="bl${hell?' hell':''}" data-in="0" data-r="${l.r.toFixed(3)}" data-x="${l.x.toFixed(1)}" data-y="${l.y.toFixed(1)}" style="transform:translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) rotate(${l.r.toFixed(3)}deg)"><div class="pa"></div>${t?'':mast(i)}${r.html}</div>`}}})(),
end:()=>({st:[{q:1}]}),
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(3,9),i:0}}/* f: Quellenblatt (Lage), Höhe des Stapels, Quellenblatt (Deckkraft) */,
show(st,S,id,L,i,k,dir,first){const q=DESIGN.stOf(i,k);if(q.q)i=erste(i);S.i=i;first?S.f.set(1,i):S.f.to(1,i);if(q.q){if(!S.q||S.f.z[2]===0){S.f.set(0,0);if(!S.q)S.f.set(2,0);S.f.to(2,1)}S.q=1;S.qi=i;S.f.to(0,0)}/* zurück aus den Quellen: die Ausgabe fällt darauf, das Blatt darunter vergeht */else if(S.q)S.f.to(2,0,.5);return 1.6},
update(st,S,id,L,s,t,T,dt){S.f.step(dt);if(S.q&&S.f.z[2]===0&&S.f.x[2]<.004)S.q=0},
paint(g,S){const C=S.C||(S.C={b:DESIGN.col('--tisch'),r:DESIGN.col('--accent'),p:DESIGN.col('--bg')});g.fillStyle=K.css(C.b);g.fillRect(0,0,1920,1080);
  const seite=(i,u,al,o=1)=>{const l=lage(i);g.save();g.globalAlpha=o;g.translate(960+l.x+u*120,540+l.y-u*1330);g.rotate((l.r+u*11)*Math.PI/180);g.translate(-960,-540);for(const[w,a]of[[26,.05],[14,.07],[6,.1]]){g.strokeStyle=`rgba(40,0,4,${a})`;g.lineWidth=w;g.strokeRect(X0+2,Y0+5,BW,BH)}g.fillStyle=K.css(K.mix(C.p,[120,110,104],al));g.fillRect(X0,Y0,BW,BH);g.restore()};
  const h=Math.abs(S.f.x[1]-S.i)<.002?S.i:S.f.x[1];for(let j=Math.max(0,Math.floor(h)-4);j<h;j++)seite(j,0,Math.min(.24,.05*(h-j)),K.clamp(Math.min(h-j,j-h+5)));if(S.q){seite(S.qi,Math.max(0,S.f.x[0]),0,K.clamp(S.f.x[2]))}},
stat(S,id,L,i,k){const q=DESIGN.stOf(i,k);if(q.q)i=erste(i);S.i=i;S.q=q.q?1:0;S.qi=i;S.f.set(0,q.q?0:1);S.f.set(1,i);S.f.set(2,1)}}),
way:()=>({base:0,
in(e,dl,dir,first){const s=e.closest('.slide');
  if(e.classList.contains('bl')){if(dir<0&&![...s.parentElement.querySelectorAll(':scope>.slide')].some(a=>a!==s&&!blatt(a))){s.style.zIndex=1;return}s.style.zIndex=3;legen(e,0,first?620:460,{from:1,ease:WURF});huepf(e,first?620:460);return}
  if(!e.closest('.bl')){glide(e,'in',{},{from:{o:0},duration:320,delay:dl+380,easing:EZ.in,flat:true});return}
  if(first!==undefined)return;/* aufgeklatscht */glide(e,'in',{},{from:{o:0,s:1.32},duration:300,delay:dl,easing:K.bez(.6,0,.3,1)})},
out(e){glide(e,'in',{o:0,s:1.18},{duration:220,easing:EZ.out,done(){fade(e,false,0,0)}})},
leave(st,el,dir){const b=blatt(el),weg=()=>{if(el._out)el.remove()};if(!b){glide(el,'sec',{o:0},{duration:220,easing:EZ.out,flat:true,done:weg});return}
  if(dir<0||DESIGN.stOf(el._i+1,0).q/* darunter liegen schon die Quellen */){el.style.zIndex=3;legen(b,1,480,{ease:HEB,done:weg})}else{el.style.zIndex=1;flow(el,'weg',1,1100,blass(b),{from:0,ease:p=>p,done:weg})}},
back(st,old,el){const b=blatt(el);flow(el,'weg',0,0,b?blass(b):()=>{});if(!b){glide(el,'sec',{},{duration:260,easing:EZ.in,flat:true});return}el.style.zIndex=el._i>old._i?3:1;legen(b,0,420,{ease:EZ.in})},
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}})
}})());
