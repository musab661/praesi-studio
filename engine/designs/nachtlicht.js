/* ===== Design "nachtlicht": nichts bewegt sich, nur Licht =====
   Der Inhalt einer Folie steht im Dunkeln, Punkt unter Punkt (mit "wild": true als ein einziger großer Textblock). Hell sind nur die Worte, über die gerade gesprochen wird: Beim Klick läuft das Licht Wort für Wort weiter,
   Gesagtes glimmt nach, Kommendes ist noch ganz dunkel. Kein Element fährt, wächst oder dreht sich. Fotos gehen an wie Licht in einem Zimmer, Balken leuchten auf.
   Durchgehendes Element ist die Helligkeit selbst: Über den Vortrag wird aus der Nacht langsam Dämmerung. */
DESIGN.add('nachtlicht',(()=>{
const {list,shares,value,stepsIn,plain,el}=DESIGN,GLIMM=.6,DUNKEL=0;let X_={};
/* Satz im Textblock: s = Klick, bei dem er hell wird, bis = Klick, ab dem er nur noch glimmt */
const G=(laut,ruhig)=>X_.wild?laut:ruhig,satz=(v,s,o={})=>{const h=el(o.tag||'span',v,o.cls||'');return h?`<span class="licht" data-l="${s}"${o.bis!=null?` data-bis="${o.bis}"`:''}${o.o!=null?` data-o="${o.o}"`:''}>${h}</span>`:''};
/* mx = größte Schrift, sonst füllt der Block die Folie */
const block=(h,mx=G(176,100))=>`<div class="blatt" data-mx="${mx}">${h}</div>`;
/* Satzzeichen, damit die Sätze hintereinander als ein Text lesbar sind */
const punkt=v=>{const t=typeof v==='object'&&v?v.text:v,s=String(t??'');return/[.!?…:;“"»]\s*$/.test(plain(s)||'')?v:typeof v==='object'?{...v,text:s+'.'}:s+'.'};
const fluss=(L,k)=>`<p${k?` class="${k}"`:''}>${L.filter(Boolean).join(' ')}</p>`;
const SL={
title:(s,n)=>({h:block(fluss([satz(s.title,0,{o:0})],'gr')+(s.sub?`<div class="klein">${satz(s.sub,0,{o:.35})}</div>`:''),n?G(200,116):G(240,136)),k:stepsIn(s.title,s.sub)}),
text(s){const P=list(s.points),rev=s.build!=='none';
  if(!X_.wild)return{h:block((s.title?`<p class="kopf">${satz(s.title,0)}</p>`:'')+(s.text?`<p class="pkt"${P.length?' style="margin-bottom:.75em"':''}>${satz(s.text,0,{bis:P.length>1&&rev?1:null,o:.25})}</p>`:'')+P.map((p,i)=>`<p class="pkt">${satz(p,rev?i:0,{bis:rev&&i<P.length-1?i+1:null,o:i&&rev?0:.35})}</p>`).join(''),P.length?58:66),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P))};
  return{h:block(fluss([s.title&&satz(punkt(s.title),0,{bis:P.length>1&&rev?1:null}),s.text&&satz(punkt(s.text),0,{bis:P.length>1&&rev?1:null,o:.25}),...P.map((p,i)=>satz(punkt(p),rev?i:0,{bis:rev&&i<P.length-1?i+1:null,o:i&&rev?0:.35}))])),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P))}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L;return{h:block((T?`<p class="klein" style="margin:0 0 .5em">${satz(s.title,0)}</p>`:'')+`<div class="gross">${satz(v,0,{o:.1})}</div>`+(q?`<div class="voll"><span class="band licht" data-l="0" data-o=".3"><i data-bx="${q.map(p=>(p/100).toFixed(4)).join(',')}" data-bd="1"></i></span></div>`:'')+`<p style="margin-top:.35em">${satz(L,0,{o:.6})}</p>`,G(140,60)),k:Math.max(q?q.length-1:0,stepsIn(v,L))}},
big:s=>({h:block(fluss([satz(s.text||s.title,0)],'gr'),G(250,130)),k:stepsIn(s.text||s.title)}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:block(`<p><span class="licht" data-l="0"><span${t.attrs}>${t.html}</span></span></p>`+(s.author?`<div class="klein">${satz(s.author,0,{o:.9})}</div>`:'')),k:t.steps}},
question:s=>({h:block(fluss([satz(s.question||s.title,0,{bis:s.answer?1:null}),s.answer&&satz(s.answer,1)],'gr'),G(200,104)),k:s.answer?1:0}),
compare(s){const foc=s.build!=='none',side=(c,i)=>{c=c||{};const Z=[c.head,...(c.text?[c.text]:[]),...list(c.points)];return`<div>${Z.map((z,j)=>`<p${j?' class="klein"':G('',' class="gr"')}>`+satz(z,0,{o:.2+j*.12+(i-1)*.2}).replace('class="licht"',`class="licht" data-seite="${i}"`)+'</p>').join('')}</div>`};return{h:block((s.title?`<p class="klein" style="margin:0 0 .9em">${satz(s.title,0)}</p>`:'')+`<div class="zwei">${side(s.left,1)}${side(s.right,2)}</div>`,G(130,76)),k:foc?2:0}},
cards(s){const all=s.build==='all',C=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=C.length;return{h:block((s.title?G(`<p class="klein" style="margin:0 0 .7em">${satz(s.title,0)}</p>`,`<p class="kopf">${satz(s.title,0)}</p>`):'')+C.map((c,i)=>`<p style="margin-top:${i?'.42em':0}">`+satz(c.text?punkt(c.head):c.head,all?0:i,{bis:!all&&i<n-1?i+1:null,o:i&&!all?0:.3})+(c.text?` <span style="font-weight:420">${satz(c.text,all?0:i,{bis:!all&&i<n-1?i+1:null,o:i&&!all?.25:.5})}</span>`:'')+'</p>').join(''),G(130,58)),k:all?0:n-1}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,8);return{h:block((s.title?`<p class="kopf" style="margin:0 0 .5em">${satz(s.title,0)}</p>`:'')+Q.B.map((b,i)=>`<div class="bz licht${b.hl?' hl':''}" data-l="0" data-o="${(.35+i*.16).toFixed(2)}" data-ganz>${el('p',b.label)}<span class="band"><i data-bx="${Q.V[i].map(v=>Math.max(.004,v/Q.max).toFixed(4)).join(',')}" data-bd="1"></i></span>${el('p',Q.text(i),'v')}</div>`).join(''),G(96,62)),k:Q.K-1}},
image(s){const im=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full',re=(X_.b=(X_.b||0)+1)%2,F=(l,o,w,h)=>`<div class="foto licht" data-l="0" data-ganz style="left:${l}px;top:${o}px;width:${w}px;height:${h}px"><img src="${im}" alt=""></div>`,T=(st,mx)=>`<div class="blatt" data-mx="${mx}" style="${st}">`+(s.title?`<p class="gr">${satz(s.title,0,{o:.5})}</p>`:'')+(s.text?`<div class="klein">${satz(s.text,0,{o:.8})}</div>`:'')+'</div>';
  if(full&&t)return{h:F(0,0,1920,850)+T('top:850px;height:200px',G(72,60)),k:stepsIn(s.title,s.text)};
  return{h:t?F(re?0:960,0,960,1080)+T(re?'left:1070px;width:740px':'left:120px;width:740px',G(130,76)):F(0,0,1920,1080),k:stepsIn(s.title,s.text)}}};
const slide=DESIGN.bau(SL);
/* ---------- Licht ----------
   Jeder Satz (.licht) besteht aus Wörtern, jedes hat seine Helligkeit. x läuft von 0 bis zur Zahl der Wörter, die Wörter leuchten nacheinander auf. */
const words=e=>{if(e._w)return e._w;if(e.hasAttribute('data-ganz')||e.classList.contains('band')||e.querySelector('[data-fx],[data-fx-copy]')||/data-fx/.test(e.innerHTML))return e._w=[e];
  const T=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),L=[];while(T.nextNode())L.push(T.currentNode);const W=[];L.forEach(n=>{const p=n.textContent.split(/(\s+)/),f=document.createDocumentFragment();p.forEach(q=>{if(!q)return;if(/^\s+$/.test(q)){f.append(q);return}const i=document.createElement('span');i.textContent=q;f.append(i);W.push(i)});n.replaceWith(f)});return e._w=W.length?W:[e]};
const setz=(e,x)=>{e._x=x;const W=words(e),v=e._v||0,z=e._z,n=W.length;W.forEach((w,j)=>{const u=K.clamp((x*(n+2.5)-j)/2.5),o=v[j]+(z-v[j])*(u*u*(3-2*u));w._o=o;w.style.opacity=o>.997?'':o.toFixed(3)})};
function leuchte(e,z,now,dl){if(e._z===z&&!now)return;const W=words(e);e._v=W.map(w=>w._o??0);e._z=z;if(now){W.forEach(w=>w._o=z);flow(e,'licht',1,0,x=>setz(e,1),{from:1});setz(e,1);return}
  flow(e,'licht',1,z>.9?Math.min(1500,520+W.length*85):520,x=>setz(e,x[0]),{from:0,dl,ease:z>.9?K.bez(.3,.1,.6,1):EZ.in})}
const licht=(sec,k,now,fresh)=>{for(const e of sec.querySelectorAll('.licht')){const s=+e.dataset.l,b=e.dataset.bis,S=+e.dataset.seite;leuchte(e,k<s?DUNKEL:b!=null&&k>=+b||S&&k&&k!==S?GLIMM:1,now,(fresh?300:k===s?160:0)+(k===s||fresh?1000*(e.dataset.o||0):0))}};
return{zahl:'blend',
setup(spec){X_={...spec,b:0};return{}},
slide(s,i,X){const r=slide(s,i,X),src=s.src||s.credit,neben=s.layout==='image'&&s.fit!=='full'&&(s.title||s.text);
  return{...r,html:r.html+(src?`<p class="rand licht" data-l="0" data-o=".9" data-ganz style="top:1012px;${neben?`left:${X_.b%2?1070:120}px;width:740px`:''}">${plain(src)}</p>`:'')+(s.tag?`<p class="rand licht" data-l="0" data-ganz style="top:48px">${plain(s.tag)}</p>`:'')}},
/* Der Textblock so groß wie möglich: füllt die Folie, höchstens data-mx */
mount(sec){for(const b of sec.querySelectorAll('.blatt')){const H=b.clientHeight,W=b.clientWidth,mx=+b.dataset.mx,mn=26,L=[...b.querySelectorAll('.bz')];
    const ok=f=>{b.style.fontSize=f+'px';if(L.length){b.style.setProperty('--lw','max-content');b.style.setProperty('--vw','max-content');b.style.setProperty('--lw',Math.min(620,Math.max(...L.map(e=>e.children[0].offsetWidth)))+'px');b.style.setProperty('--vw',Math.max(...L.map(e=>e.children[2].offsetWidth))+4+'px')}const h=[...b.children].reduce((a,c)=>Math.max(a,c.offsetTop+c.offsetHeight),0)-Math.min(...[...b.children].map(c=>c.offsetTop));return b.scrollWidth<=W+1&&[...b.querySelectorAll('.gross,p,span')].every(e=>e.scrollWidth<=W+1||!e.offsetWidth)&&h<=(H>900?830:H)};
    let lo=mn,hi=mx;if(ok(mx))lo=mx;else while(hi-lo>1){const m=(lo+hi)>>1;if(ok(m))lo=m;else hi=m}ok(lo)}},
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(1,1.6)}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;const p=X_.slides.length>1?Math.min(1,i/(X_.slides.length-1)):0;if(first)S.f.set(0,p);else S.f.to(0,p);return 1.6},
update(st,S,id,L,s,t,T,dt){S.f.step(dt)},
paint(g,S){const C=S.C||(S.C=[DESIGN.col('--nacht'),DESIGN.col('--daemmer')]),u=K.clamp(S.f.x[0]);g.fillStyle=K.css(C[0].map((v,j)=>v+(C[1][j]-v)*u));g.fillRect(0,0,1920,1080)},
stat(S,id,L,i){S.f.set(0,X_.slides.length>1?Math.min(1,i/(X_.slides.length-1)):0)}}),
way(){return{base:0,
in(e,dl){glide(e,'in',{},{from:{o:0},duration:600,delay:dl,easing:EZ.in,flat:true})},out(e){fade(e,false,0,300)},
leave(st,el){glide(el,'sec',{o:0},{duration:420,easing:EZ.in,flat:true,done(){if(el._out)el.remove()}})},
back(st,old,el){glide(el,'sec',{},{duration:520,easing:EZ.in,flat:true})},
still(st,el,i,k){licht(el,k,true);DESIGN.act(el,k,true)},
step(st,el,k){const fresh=!el._an;el._an=true;licht(el,k,reduced,fresh);DESIGN.act(el,k,reduced||fresh)}}}
}})());
