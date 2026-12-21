/* ===== Mehr Effekte auf der Folie (Teil 2): Text, Anmerkung, Daten, Bild, Ablauf =====
   Gleiche Regeln wie engine/fx.js: data-fx="NAME", Zustände in data-v (getrennt mit |) oder als Kinder,
   Zustand 0 sobald sichtbar, jeder Klick einen weiter (oder data-at="1,3"). Rückwärts springt alles ohne Bewegung.
   Im Ruhezustand bleibt alles schlichtes HTML, damit Vorschau, PDF und Prüfung den echten Inhalt sehen.
   Leistung (iPad): nur transform, opacity, clip-path und kleine SVGs werden bewegt, keine großen Unschärfe-Flächen.
   Dauerbewegung (signal, ping) läuft nur, solange die Folie zu sehen ist, und nie bei "Bewegung reduzieren". */
(()=>{const R=FX.types,NS='http://www.w3.org/2000/svg';
const vals=e=>e._fxv||(e._fxv=e.dataset.v!==undefined?e.dataset.v.split('|'):[e.textContent.trim()]);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const stop=e=>{(e._fxStop||[]).forEach(f=>f());e._fxStop=[]};
const later=(e,ms,f)=>{const id=setTimeout(f,ms);(e._fxStop=e._fxStop||[]).push(()=>clearTimeout(id))};
const anim=(e,el,k,o)=>{const a=el.animate(k,o);(e._fxStop=e._fxStop||[]).push(()=>{try{a.cancel()}catch(_){}});return a};
const copy=el=>{el.setAttribute('data-fx-copy','');el.setAttribute('aria-hidden','true');return el};
/* Bild für Bild, bis f false liefert oder die Folie weg ist */
const raf=(e,f,own)=>{let live=true;const st=()=>{live=false};(own?(e[own]=e[own]||[]):(e._fxStop=e._fxStop||[])).push(st);const go=now=>{if(!live||!e.isConnected)return;if(f(now)!==false)requestAnimationFrame(go)};requestAnimationFrame(go)};
const tween=(e,dur,fn,ease,done,dl=0)=>{const t0=performance.now()+dl;ease=ease||K.eio;raf(e,now=>{if(now<t0)return;const p=Math.min(1,(now-t0)/dur);fn(ease(p),p);if(p>=1){done&&done();return false}})};
/* Ohne Übergang setzen (für Rückwärts, Vorschau, PDF): Klasse fx-now schaltet alle CSS-Übergänge kurz ab */
const now=(e,f)=>{e.classList.add('fx-now');f();void e.offsetWidth;e.classList.remove('fx-now')};
/* erst ausführen, wenn das Element im Dokument ist (Maße gibt es erst dann) */
const whenIn=(e,f,n=0)=>{if(e.isConnected&&e.offsetParent!==null||n>30){f();return}requestAnimationFrame(()=>whenIn(e,f,n+1))};
const nums=t=>String(t).split(',').map(s=>parseFloat(s));
const px=(e,p,d)=>parseFloat(e.style[p])||d;
const el=(tag,cls,html)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(html!==undefined)x.innerHTML=html;return x};
const sv=(tag,at)=>{const x=document.createElementNS(NS,tag);for(const k in at)x.setAttribute(k,at[k]);return x};
const kids=e=>e._kids||(e._kids=[...e.children]);
const fmtN=(v,e)=>{const d=+(e.dataset.dec||0);return(e.dataset.pre||'')+v.toLocaleString(document.documentElement.lang||'de',{minimumFractionDigits:d,maximumFractionDigits:d})+(e.dataset.suf||'')};
const bounce=()=>springF(.55),soft=()=>springF(.85);

/* ================= TEXT ================= */

/* scramble: Text entschlüsselt sich aus Zufallszeichen (Code, Geheimnis, Daten, Hacker). data-chars = Zeichenvorrat */
R.scramble={
mount(e){e.classList.add('fx-scramble');e.textContent=vals(e)[0]},
set(e,s,an,was){stop(e);const v=vals(e);if(!an){e.textContent=v[s];return}this.run(e,v[was]||'',v[s],0)},
intro(e,dl){stop(e);const t=vals(e)[e._fx.s];e.textContent='';this.run(e,'',t,dl)},
run(e,from,to,dl){const C=e.dataset.chars||'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*<>/=+',n=Math.max(from.length,to.length),r=K.rng(n*17+3),D=+(e.dataset.speed||1500);
  const lock=Array.from({length:n},(_,i)=>i/n*D*.55+r()*D*.45),t0=performance.now()+dl;let last=0;
  raf(e,now=>{const t=now-t0;if(t<0||now-last<45)return;last=now;let out='';
    for(let i=0;i<n;i++){const ch=to[i]??'';out+=t>=lock[i]?ch:ch===' '?' ':C[Math.floor(Math.random()*C.length)]}
    e.textContent=out;if(t>D){e.textContent=to;return false}})}};

/* slot: ein Wort im Satz rollt wie ein Spielautomat zum nächsten ("Wir brauchen [Energie|Wasser|Zeit]") */
R.slot={
mount(e){e.classList.add('fx-slot');this.rest(e,0)},
rest(e,s){e.innerHTML=`<span class="fx-slot-w">${esc(vals(e)[s])}</span>`;e.style.width=''},
set(e,s,an,was){stop(e);if(!an){this.rest(e,s);return}const v=vals(e),dn=s>was?1:-1,w0=e.offsetWidth;
  e.innerHTML=`<span class="fx-slot-s">${(dn>0?[v[was],v[s]]:[v[s],v[was]]).map(t=>`<span class="fx-slot-w">${esc(t)}</span>`).join('')}</span>`;
  const strip=e.firstChild,ws=[...strip.children].map(c=>c.offsetWidth),w1=dn>0?ws[1]:ws[0];
  anim(e,e,[{width:w0+'px'},{width:w1+'px'}],{duration:900,easing:SPR.soft,fill:'both'});
  anim(e,strip,dn>0?[{transform:'translateY(0)'},{transform:'translateY(-50%)'}]:[{transform:'translateY(-50%)'},{transform:'translateY(0)'}],{duration:1000,easing:SPR.bouncy,fill:'both'})
    .onfinish=()=>this.rest(e,s)}};

/* words: Wörter ordnen sich um (Satzbau, Formel umstellen, Reihenfolge ändern). Gleiche Wörter wandern, neue lösen sich vom nächsten ab */
R.words={
mount(e){e.classList.add('fx-words');e.textContent=vals(e)[0]},
set(e,s,an,was){stop(e);const v=vals(e);if(!an){e.textContent=v[s];return}this.run(e,v[was]||'',v[s])},
toks:t=>t.split(/(\s+)/).filter(x=>x!==''),
spans(e,t){const T=this.toks(t);e.innerHTML=T.map(c=>`<span class="fx-wt">${esc(c)}</span>`).join('');const b=e.getBoundingClientRect(),k=b.width/e.offsetWidth||1;
  return[...e.children].map((sp,i)=>{const r=sp.getBoundingClientRect();return{c:T[i],x:(r.left-b.left)/k,y:(r.top-b.top)/k,blank:/^\s+$/.test(T[i])}})},
run(e,from,to){const A=this.spans(e,from),B=this.spans(e,to),used=new Set(),pairs=[];
  B.forEach((q,j)=>{if(q.blank)return;let best=-1;A.forEach((p,i)=>{if(best<0&&!used.has(i)&&!p.blank&&p.c.toLowerCase()===q.c.toLowerCase())best=i});if(best>=0){used.add(best);pairs.push([A[best],q])}else pairs.push([null,q])});
  const k0=(()=>{const r=e.getBoundingClientRect();return r.width/(e.offsetWidth||1)||1})();
  e.textContent='';const lay=copy(el('span','fx-lay'));e.appendChild(lay);
  /* Ein frei gesetztes Wort ist so hoch wie die Zeile, die Schrift sitzt darin tiefer als bei normalem Text.
     Einmal messen, wo die Schrift im Kasten sitzt, und jedes Wort um genau diesen Versatz setzen (sonst springt es am Ende) */
  let off=null;const rg=document.createRange();
  const mk=(c,x,y)=>{const sp=el('span','fx-l');sp.textContent=c;lay.appendChild(sp);
    if(!off){sp.style.left='0px';sp.style.top='0px';rg.selectNodeContents(sp);const g=rg.getBoundingClientRect(),b=e.getBoundingClientRect();off={x:(g.left-b.left)/k0,y:(g.top-b.top)/k0}}
    sp.style.left=(x-off.x).toFixed(2)+'px';sp.style.top=(y-off.y).toFixed(2)+'px';return sp};
  const near=q=>{let b=null,bd=1e9;pairs.forEach(([p])=>{if(p){const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<bd){bd=d;b=p}}});return b||A[0]||q};
  pairs.forEach(([p,q],n)=>{const st=p||near(q),sp=mk(q.c,st.x,st.y),dx=q.x-st.x,dy=q.y-st.y,dl=n*40,lift=Math.min(60,20+Math.abs(dx)*.08);
    if(p)anim(e,sp,[{transform:'translate(0,0)'},{transform:`translate(${dx*.5}px,${dy*.5-lift}px)`,offset:.5},{transform:`translate(${dx}px,${dy}px)`}],{duration:1300,delay:dl,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'});
    else anim(e,sp,[{transform:'translate(0,0) scale(.3)',opacity:0},{transform:`translate(${dx}px,${dy}px) scale(1)`,opacity:1}],{duration:1100,delay:dl+300,easing:SPR.soft,fill:'both'})});
  A.forEach((p,i)=>{if(used.has(i)||p.blank)return;const sp=mk(p.c,p.x,p.y);anim(e,sp,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(24px) scale(.7)'}],{duration:650,easing:'ease-in',fill:'forwards'})});
  later(e,1400+pairs.length*40+300,()=>{e.textContent=to})}};

/* glitch: kurzes digitales Flackern beim Wechsel (Fake News, Fehler, Manipulation, digital). Sparsam einsetzen */
R.glitch={
mount(e){e.classList.add('fx-glitch');this.rest(e,0)},
rest(e,s){const t=vals(e)[s];e.textContent=t;e.dataset.text=t},
set(e,s,an,was){stop(e);if(!an){this.rest(e,s);return}e.classList.add('fx-glitching');later(e,260,()=>this.rest(e,s));later(e,620,()=>e.classList.remove('fx-glitching'));(e._fxStop).push(()=>e.classList.remove('fx-glitching'))},
intro(e,dl){stop(e);later(e,dl,()=>{e.classList.add('fx-glitching');later(e,520,()=>e.classList.remove('fx-glitching'))})}};

/* write: Text schreibt sich wie mit der Hand von links nach rechts (mit hand/script/chalk/marker). Nur eine Zeile */
R.write={
mount(e){e.classList.add('fx-write');e.textContent=vals(e)[0]},
set(e,s,an,was){stop(e);const v=vals(e);if(!an){e.textContent=v[s];e.style.clipPath='';return}
  const a=anim(e,e,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-14px)'}],{duration:380,easing:'ease-in',fill:'forwards'});a.onfinish=()=>{e.textContent=v[s];this.go(e,0);a.cancel()}},
intro(e,dl){stop(e);this.go(e,dl)},
go(e,dl){const n=e.textContent.length,du=+(e.dataset.speed||0)||Math.min(2600,420+n*75);
  anim(e,e,[{clipPath:'inset(-20% 100% -30% -2%)',opacity:1},{clipPath:'inset(-20% -2% -30% -2%)',opacity:1}],{duration:du,delay:dl,easing:'cubic-bezier(.3,.1,.5,1)',fill:'backwards'})}};

/* neon: Leuchtschrift flackert an (80er, Nacht, Stadt, Werbung). Farbe = color des Elements */
R.neon={
mount(e){e.classList.add('fx-neon');e.textContent=vals(e)[0]},
fl:[{opacity:.1},{opacity:1,offset:.08},{opacity:.2,offset:.12},{opacity:.9,offset:.2},{opacity:.3,offset:.27},{opacity:1,offset:.45},{opacity:.6,offset:.52},{opacity:1}],
set(e,s,an,was){stop(e);const v=vals(e);if(!an){e.textContent=v[s];return}
  const a=anim(e,e,[{opacity:1},{opacity:.4,offset:.3},{opacity:.9,offset:.45},{opacity:0}],{duration:420,fill:'forwards'});a.onfinish=()=>{e.textContent=v[s];anim(e,e,this.fl,{duration:1300,fill:'backwards'});a.cancel()}},
intro(e,dl){stop(e);anim(e,e,this.fl,{duration:1500,delay:dl,fill:'backwards'})}};

/* fill: Schrift füllt sich wie ein Gefäß (Prozent, Fortschritt). data-v="0|35|100" (Prozent). Kontur in Akzentfarbe */
R.fill={
mount(e){e.classList.add('fx-fill');e._f=this.p(e,0);this.paint(e,e._f)},
p:(e,s)=>K.clamp(parseFloat(vals(e)[s])/100),
paint(e,f){e.style.setProperty('--fx-f',(f*100).toFixed(2)+'%')},
set(e,s,an){stop(e);const to=this.p(e,s);if(!an){e._f=to;this.paint(e,to);return}const fr=e._f;tween(e,1800,k=>{e._f=fr+(to-fr)*k;this.paint(e,e._f)},soft())},
intro(e,dl){stop(e);const to=e._f;this.paint(e,0);tween(e,2200,k=>this.paint(e,to*k),soft(),null,dl)}};

/* ================= ANMERKEN ================= */

/* mark: Wörter werden wie mit Stift markiert. <p data-fx="mark">Das ist <mark>wichtig</mark> und <mark>neu</mark></p>
   Klick für Klick die nächste Markierung. data-shape (am Element oder einzelnen mark): highlight (Textmarker), underline,
   circle (eingekreist), box, strike (durchgestrichen). Farbe: --mark (Standard: Akzentfarbe) */
R.mark={
count:e=>e.querySelectorAll('mark').length+1,
mount(e){e.classList.add('fx-markfx');e.querySelectorAll('mark').forEach(m=>{m.classList.add('fx-mk','fx-mk-'+(m.dataset.shape||e.dataset.shape||'highlight'))})},
path(sh,w,h,r){const j=a=>(r()-.5)*a;
  if(sh==='underline')return`M${-4+j(4)} ${h*.98+j(4)} C${w*.3} ${h*1.02+j(6)} ${w*.7} ${h*.94+j(6)} ${w+6+j(4)} ${h*.99+j(4)}`;
  if(sh==='strike')return`M${-6} ${h*.56+j(4)} C${w*.35} ${h*.5+j(6)} ${w*.65} ${h*.6+j(6)} ${w+6} ${h*.52+j(4)}`;
  if(sh==='box'){const p=10;return`M${-p+j(6)} ${-p*.6+j(6)} L${w+p+j(6)} ${-p*.6+j(6)} L${w+p+j(6)} ${h+p*.6+j(6)} L${-p+j(6)} ${h+p*.6+j(6)} Z`}
  const cx=w/2,cy=h/2,rx=w/2+22,ry=h/2+14;let d='';for(let i=0;i<=56;i++){const a=-2.2+i/56*(Math.PI*2+.5),k=1+j(.06);d+=(i?'L':'M')+(cx+rx*k*Math.cos(a)).toFixed(1)+' '+(cy+ry*k*Math.sin(a)).toFixed(1)}return d},
draw(e,m,on,an){const sh=[...m.classList].find(c=>c.startsWith('fx-mk-')).slice(6);
  if(sh==='highlight'){const f=()=>m.classList.toggle('on',on);an?f():now(m,f);return}
  let s=m.querySelector('svg');if(!s){const w=m.offsetWidth,h=m.offsetHeight,r=K.rng(w*7+h);s=copy(sv('svg',{class:'fx-mk-svg',width:w+60,height:h+40,viewBox:`-30 -20 ${w+60} ${h+40}`}));
    s.appendChild(sv('path',{d:this.path(sh,w,h,r),pathLength:'1'}));m.appendChild(s)}
  const p=s.firstChild;if(!an){p.style.strokeDashoffset=on?0:1;return}
  p.style.strokeDashoffset=on?0:1;anim(e,p,[{strokeDashoffset:on?1:0},{strokeDashoffset:on?0:1}],{duration:on?750:300,easing:'cubic-bezier(.6,0,.3,1)',fill:'backwards'})},
set(e,s,an){[...e.querySelectorAll('mark')].forEach((m,i)=>{const on=i<s;if(m._on===on)return;m._on=on;this.draw(e,m,on,an&&on)})}};

/* redact: geschwärzte Akte. Wörter in <mark> sind schwarz überdeckt und werden Klick für Klick aufgedeckt.
   data-mode="cover": umgekehrt, die Wörter werden nacheinander geschwärzt (Zensur). Balkenfarbe: --redact */
R.redact={
count:e=>e.querySelectorAll('mark').length+1,
mount(e){e.classList.add('fx-redact');e.querySelectorAll('mark').forEach(m=>m.classList.add('fx-rd'));now(e,()=>this.set(e,0,false))},
set(e,s,an){const cov=e.dataset.mode==='cover';const f=()=>[...e.querySelectorAll('mark')].forEach((m,i)=>m.classList.toggle('hid',cov?i<s:i>=s));an?f():now(e,f)}};

/* stamp: Stempel knallt auf die Folie (genehmigt, abgelehnt, geheim, Datum). data-v="|GEHEIM|FREIGEGEBEN" (leer = kein Stempel).
   data-rot = Drehung in Grad (−8). Rahmen und Farbe über --stamp */
R.stamp={
mount(e){e.classList.add('fx-stamp');e.style.setProperty('--rot',(e.dataset.rot||-8)+'deg');this.rest(e,0)},
rest(e,s){const t=vals(e)[s]||'';e.textContent=t;e.classList.toggle('off',!t.trim())},
set(e,s,an,was){stop(e);if(!an){this.rest(e,s);return}const t=vals(e)[s]||'';
  if(!t.trim()){anim(e,e,[{opacity:1},{opacity:0}],{duration:400,fill:'forwards'}).onfinish=()=>this.rest(e,s);return}
  this.rest(e,s);anim(e,e,[{transform:'rotate(var(--rot)) scale(2.4)',opacity:0},{transform:'rotate(var(--rot)) scale(.94)',opacity:1,offset:.55},{transform:'rotate(var(--rot)) scale(1.02)',offset:.75},{transform:'rotate(var(--rot)) scale(1)',opacity:1}],{duration:620,easing:'cubic-bezier(.5,0,.75,0)',fill:'both'})},
intro(e,dl){if(e.classList.contains('off'))return;stop(e);anim(e,e,[{transform:'rotate(var(--rot)) scale(2.4)',opacity:0},{transform:'rotate(var(--rot)) scale(.94)',opacity:1,offset:.55},{transform:'rotate(var(--rot)) scale(1)',opacity:1}],{duration:620,delay:dl+300,easing:'cubic-bezier(.5,0,.75,0)',fill:'backwards'})}};

/* focus: Fokus wandert durch eine Liste ("on the one hand … on the other"). Kinder = Punkte. Zustand 0: alle gleich,
   dann je Klick ein Kind im Fokus (größer, Akzentfarbe), der Rest tritt zurück */
R.focus={
count:e=>kids(e).length+1,
mount(e){e.classList.add('fx-focus');kids(e)},
set(e,s,an){const f=()=>{e.classList.toggle('on',s>0);kids(e).forEach((c,i)=>c.classList.toggle('fx-f',i===s-1))};an?f():now(e,f)}};

/* check: Liste wird abgehakt. Kinder = Punkte, je Klick bekommt der nächste einen gezeichneten Haken */
R.check={
count:e=>kids(e).length+1,
mount(e){e.classList.add('fx-check');kids(e).forEach(c=>{const b=copy(el('span','fx-box'));b.innerHTML='<svg viewBox="0 0 40 40"><path d="M8 21 L17 30 L33 9" pathLength="1"/></svg>';c.prepend(b)});now(e,()=>this.set(e,0,false))},
set(e,s,an){const f=()=>kids(e).forEach((c,i)=>c.classList.toggle('done',i<s));an?f():now(e,f)}};

/* link: Verbindungen zwischen Elementen zeichnen sich (Begriffsnetz, Ursache → Wirkung). Elemente bekommen data-node="a".
   <svg data-fx="link" data-v="a>b, a>c|c-d"></svg> (ganze Bühne; > mit Pfeil, - ohne). Jeder Zustand fügt Linien hinzu.
   data-curve = Biegung (0.12) */
R.link={
mount(e){e.classList.add('fx-link');e.setAttribute('viewBox','0 0 1920 1080');copy(e);whenIn(e,()=>{this.build(e);this.set(e,e._fx.s,false)})},
box(n,root){let x=0,y=0,o=n;while(o&&o!==root){x+=o.offsetLeft;y+=o.offsetTop;o=o.offsetParent}return{x,y,w:n.offsetWidth,h:n.offsetHeight}},
edge(b,tx,ty){const cx=b.x+b.w/2,cy=b.y+b.h/2,dx=tx-cx,dy=ty-cy,pad=16,sx=dx?(b.w/2+pad)/Math.abs(dx):1e9,sy=dy?(b.h/2+pad)/Math.abs(dy):1e9,t=Math.min(sx,sy,1);return[cx+dx*t,cy+dy*t]},
build(e){if(e._edges)return;const sec=e.closest('section')||e.parentElement,cv=+(e.dataset.curve??.12);e._edges=[];
  vals(e).forEach((st,si)=>st.split(',').map(x=>x.trim()).filter(Boolean).forEach(spec=>{const m=spec.match(/^(.+?)\s*([>-])\s*(.+)$/);if(!m)return;
    const A=sec.querySelector(`[data-node="${m[1]}"]`),B=sec.querySelector(`[data-node="${m[3]}"]`);if(!A||!B)return;
    const a=this.box(A,sec),b=this.box(B,sec),P=this.edge(a,b.x+b.w/2,b.y+b.h/2),Q=this.edge(b,a.x+a.w/2,a.y+a.h/2),mx=(P[0]+Q[0])/2,my=(P[1]+Q[1])/2,L=Math.hypot(Q[0]-P[0],Q[1]-P[1]);
    const c=[mx-(Q[1]-P[1])*cv,my+(Q[0]-P[0])*cv],g=sv('g',{class:'fx-edge'});g.appendChild(sv('path',{d:`M${P[0]} ${P[1]} Q${c[0]} ${c[1]} ${Q[0]} ${Q[1]}`,pathLength:'1',class:'fx-ln'}));
    if(m[2]==='>'){const an=Math.atan2(Q[1]-c[1],Q[0]-c[0]),s=Math.min(22,L*.2);g.appendChild(sv('path',{class:'fx-ah',d:`M${Q[0]-s*Math.cos(an-.45)} ${Q[1]-s*Math.sin(an-.45)} L${Q[0]} ${Q[1]} L${Q[0]-s*Math.cos(an+.45)} ${Q[1]-s*Math.sin(an+.45)}`}))}
    e.appendChild(g);e._edges.push({g,si})}))},
set(e,s,an){if(!e._edges)return;let n=0;e._edges.forEach(({g,si})=>{const on=si<=s,ln=g.firstChild,ah=g.children[1];if(g._on===on)return;g._on=on;
  if(!an){ln.style.strokeDashoffset=on?0:1;if(ah)ah.style.opacity=on?1:0;return}const dl=on?n++*220:0;
  ln.style.strokeDashoffset=on?0:1;anim(e,ln,[{strokeDashoffset:on?1:0},{strokeDashoffset:on?0:1}],{duration:on?900:350,delay:dl,easing:'cubic-bezier(.6,0,.3,1)',fill:'backwards'});
  if(ah){ah.style.opacity=on?1:0;anim(e,ah,[{opacity:on?0:1},{opacity:on?1:0}],{duration:300,delay:on?dl+750:0,fill:'backwards'})}})}};

/* ping: pulsierende Markierungen auf Bild oder Karte. data-v="x,y; x,y|x,y" (Pixel im Element, ; trennt Orte), jeder Zustand fügt hinzu.
   Ein Kind mit class="fx-pl" je Ort wird als Beschriftung daneben gesetzt (optional, in derselben Reihenfolge). Farbe: --ping */
R.ping={
count:e=>vals(e).length,
mount(e){e.classList.add('fx-ping');const labels=[...e.querySelectorAll('.fx-pl')];let n=0;e._pts=[];
  vals(e).forEach((st,si)=>st.split(';').map(x=>x.trim()).filter(Boolean).forEach(p=>{const[x,y]=nums(p),d=copy(el('i','fx-pin'));d.style.left=x+'px';d.style.top=y+'px';e.appendChild(d);
    const lb=labels[n++];if(lb){lb.style.left=(x+28)+'px';lb.style.top=(y-22)+'px'}e._pts.push({d,lb,si})}));this.set(e,0,false)},
set(e,s,an){let n=0;e._pts.forEach(({d,lb,si})=>{const on=si<=s;if(d._on===on)return;d._on=on;const dl=an&&on?n++*180:0;
  [d,lb].forEach(x=>{if(!x)return;x.style.transitionDelay=dl+'ms';const f=()=>x.classList.toggle('on',on);an?f():now(x,f)})})}};

/* ================= DATEN ================= */

/* meter: Tacho mit Zeiger (Risiko, Stimmung, Tempo, Zustimmung). data-v="20|85", data-min/data-max (0/100), data-suf.
   Feste Breite und Höhe (z. B. 520 × 330). Farben: --meter-track, --accent */
R.meter={
mount(e){e.classList.add('fx-meter');e.innerHTML='';const s=copy(sv('svg',{viewBox:'0 0 200 150'}));
  const arc=(a0,a1,r)=>{const p=a=>[100+r*Math.cos(a),104+r*Math.sin(a)];const[x0,y0]=p(a0),[x1,y1]=p(a1);return`M${x0} ${y0} A${r} ${r} 0 ${a1-a0>Math.PI?1:0} 1 ${x1} ${y1}`};
  s.innerHTML=`<path class="fx-mt-tr" d="${arc(Math.PI,2*Math.PI,82)}"/><path class="fx-mt-v" pathLength="1" d="${arc(Math.PI,2*Math.PI,82)}"/>`+
    Array.from({length:11},(_,i)=>{const a=Math.PI+i/10*Math.PI;return`<line class="fx-mt-t" x1="${100+66*Math.cos(a)}" y1="${104+66*Math.sin(a)}" x2="${100+(i%5?60:56)*Math.cos(a)}" y2="${104+(i%5?60:56)*Math.sin(a)}"/>`}).join('')+
    `<g class="fx-mt-n"><path d="M-3 0 L0 -74 L3 0 Z"/><circle r="7"/></g>`;
  e.appendChild(s);e._num=el('span','fx-mt-num');e.appendChild(e._num);e._v=this.v(e,0);this.paint(e,e._v)},
v(e,s){const lo=+(e.dataset.min||0),hi=+(e.dataset.max||100);return{x:parseFloat(vals(e)[s]),lo,hi}},
paint(e,{x,lo,hi}){const f=K.clamp((x-lo)/(hi-lo),-.03,1.03),s=e.firstChild;s.querySelector('.fx-mt-n').setAttribute('transform',`translate(100 104) rotate(${-90+f*180})`);
  s.querySelector('.fx-mt-v').style.strokeDashoffset=1-K.clamp(f);e._num.textContent=fmtN(Math.round(x*10**(+(e.dataset.dec||0)))/10**(+(e.dataset.dec||0)),e)},
set(e,s,an){stop(e);const to=this.v(e,s);if(!an){e._v=to;this.paint(e,to);return}const fr=e._v;tween(e,1700,k=>{e._v={...to,x:fr.x+(to.x-fr.x)*k};this.paint(e,e._v)},bounce())},
intro(e,dl){stop(e);const to=e._v;this.paint(e,{...to,x:to.lo});tween(e,1900,k=>{this.paint(e,{...to,x:to.lo+(to.x-to.lo)*k})},bounce(),null,dl)}};

/* ring: Prozent-Ring mit Zahl in der Mitte. data-v="23|67", data-suf="%" (Standard). Feste Breite und Höhe (quadratisch) */
R.ring={
mount(e){e.classList.add('fx-ring');if(e.dataset.suf===undefined)e.dataset.suf='%';e.innerHTML='';const s=copy(sv('svg',{viewBox:'0 0 100 100'}));
  s.innerHTML='<circle class="fx-rg-tr" cx="50" cy="50" r="42"/><circle class="fx-rg-v" cx="50" cy="50" r="42" pathLength="1" transform="rotate(-90 50 50)"/>';e.appendChild(s);
  e._num=el('span','fx-rg-num');e.appendChild(e._num);e._v=parseFloat(vals(e)[0]);this.paint(e,e._v)},
paint(e,v){e.firstChild.lastChild.style.strokeDashoffset=1-K.clamp(v/100);e._num.textContent=fmtN(+v.toFixed(+(e.dataset.dec||0)),e)},
set(e,s,an){stop(e);const to=parseFloat(vals(e)[s]);if(!an){e._v=to;this.paint(e,to);return}const fr=e._v;tween(e,1500,k=>{e._v=fr+(to-fr)*k;this.paint(e,e._v)},soft())},
intro(e,dl){stop(e);const to=e._v;this.paint(e,0);tween(e,1800,k=>this.paint(e,to*k),soft(),null,dl)}};

/* waffle: 10 × 10 Kästchen, n davon gefüllt ("23 von 100"). data-v="23|61". data-cols/data-n für andere Raster.
   Farben: --waffle-on (Akzent), --waffle-off. Feste Breite, Höhe ergibt sich */
R.waffle={
mount(e){e.classList.add('fx-waffle');const n=+(e.dataset.n||100),c=+(e.dataset.cols||10);e.style.setProperty('--cols',c);e.innerHTML='';
  for(let i=0;i<n;i++){const d=copy(el('i'));/* von unten links zeilenweise füllen */const row=Math.floor(i/c),col=i%c;d.style.order=(Math.ceil(n/c)-1-row)*c+col;e.appendChild(d)}e._s=-1;now(e,()=>this.set(e,0,false))},
set(e,s,an){const v=Math.round(parseFloat(vals(e)[s])),cells=[...e.children],was=e._lastN??0;e._lastN=v;
  cells.forEach((d,i)=>{const on=i<v;d.style.transitionDelay=an?Math.abs(i-(on?was:v))*14+'ms':'0ms';const f=()=>d.classList.toggle('on',on);an?f():now(d,f)})}};

/* race: Balken-Rennen, Reihen sortieren sich nach Wert. Kinder: <div data-v="12|30|55" data-c="#hex">Name</div>.
   Feste Breite. data-row = Zeilenhöhe (72), data-max (sonst größter Wert), data-suf, data-dec */
R.race={
count:e=>Math.max(...kids(e).map(c=>c.dataset.v.split('|').length)),
mount(e){e.classList.add('fx-race');const H=+(e.dataset.row||72);e.style.height=kids(e).length*H+'px';
  e._rows=kids(e).map(c=>{const v=c.dataset.v.split('|').map(parseFloat),name=c.textContent.trim();c.innerHTML='';c.classList.add('fx-rc-row');c.style.height=H+'px';
    const lb=el('span','fx-rc-l');lb.textContent=name;const bar=copy(el('i','fx-rc-b'));if(c.dataset.c)bar.style.background=c.dataset.c;const num=el('span','fx-rc-n');c.append(lb,bar,num);return{c,v,bar,num,cur:v[0]}});
  e._max=+(e.dataset.max||0)||Math.max(...e._rows.flatMap(r=>r.v));now(e,()=>this.set(e,0,false,0,true))},
set(e,s,an,was,force){stop(e);const H=+(e.dataset.row||72),R2=e._rows,val=r=>r.v[Math.min(s,r.v.length-1)];
  const ord=R2.slice().sort((a,b)=>val(b)-val(a));const f=()=>ord.forEach((r,i)=>{r.c.style.transform=`translateY(${i*H}px)`;r.bar.style.width=`calc((100% - var(--rc-l,260px) - 150px) * ${K.clamp(val(r)/e._max)})`});
  an?f():now(e,f);R2.forEach(r=>{const fr=r.cur,to=val(r);if(!an){r.cur=to;r.num.textContent=fmtN(to,e);return}tween(e,1400,k=>{r.cur=fr+(to-fr)*k;r.num.textContent=fmtN(+r.cur.toFixed(+(e.dataset.dec||0)),e)},soft())})}};

/* tally: Strichliste (zählen, Stimmen, Tage im Gefängnis, Schule). data-v="3|7|12". Größe über font-size, Farbe über color */
R.tally={
mount(e){e.classList.add('fx-tally');e._n=0;e.innerHTML='';const mx=Math.max(...vals(e).map(parseFloat)),g=Math.ceil(mx/5),r=K.rng(mx*3+1);
  const s=copy(sv('svg',{viewBox:`0 0 ${g*70} 100`}));s.style.width=g*.7+'em';s.style.height='1em';
  for(let i=0;i<mx;i++){const G=Math.floor(i/5),j=i%5,x=G*70+8+j*12;const d=j<4?`M${x+(r()-.5)*3} ${10+r()*4} L${x+(r()-.5)*4} ${90+r()*4}`:`M${G*70-2} ${70+r()*6} L${G*70+58} ${22+r()*6}`;s.appendChild(sv('path',{d,pathLength:'1'}))}
  e.appendChild(s);this.set(e,0,false)},
set(e,s,an){const v=Math.round(parseFloat(vals(e)[s])),P=[...e.querySelectorAll('path')],was=e._n;e._n=v;
  P.forEach((p,i)=>{const on=i<v;if(!an){p.style.strokeDashoffset=on?0:1;return}if(on===(i<was))return;p.style.strokeDashoffset=on?0:1;anim(e,p,[{strokeDashoffset:on?1:0},{strokeDashoffset:on?0:1}],{duration:on?260:200,delay:on?(i-was)*140:0,easing:'ease-out',fill:'backwards'})})}};

/* clock: Uhr mit Zeigern (Zeitpunkt, Ablauf, Fristen, "fünf vor zwölf"). data-v="10:10|11:55". Zeiger drehen immer vorwärts.
   Feste Breite und Höhe (quadratisch). data-num="roman" für römische Ziffern, "none" ohne */
R.clock={
mount(e){e.classList.add('fx-clock');e.innerHTML='';const s=copy(sv('svg',{viewBox:'-100 -100 200 200'})),rom=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'],num=e.dataset.num||'arabic';
  let h='<circle class="fx-ck-f" r="94"/>';for(let i=0;i<60;i++){const a=i/60*K.TAU,L=i%5?4:10;h+=`<line class="${i%5?'fx-ck-m':'fx-ck-t'}" x1="${Math.sin(a)*86}" y1="${-Math.cos(a)*86}" x2="${Math.sin(a)*(86-L)}" y2="${-Math.cos(a)*(86-L)}"/>`}
  if(num!=='none')for(let i=0;i<12;i++){const a=i/12*K.TAU;h+=`<text class="fx-ck-x" x="${Math.sin(a)*64}" y="${-Math.cos(a)*64}">${num==='roman'?rom[i]:i||12}</text>`}
  h+='<line class="fx-ck-h" y2="-46"/><line class="fx-ck-mi" y2="-72"/><circle class="fx-ck-c" r="5"/>';s.innerHTML=h;e.appendChild(s);e._m=this.min(e,0);this.paint(e,e._m)},
min(e,s){const[h,m]=vals(e)[s].split(':').map(Number);return(h%12)*60+(m||0)},
paint(e,m){const s=e.firstChild;s.querySelector('.fx-ck-h').setAttribute('transform',`rotate(${m/720*360})`);s.querySelector('.fx-ck-mi').setAttribute('transform',`rotate(${m/60*360})`)},
set(e,s,an){stop(e);let to=this.min(e,s);if(!an){e._m=to;this.paint(e,to);return}const fr=e._m;while(to<fr)to+=720;const base=to%720;tween(e,Math.min(3200,1200+(to-fr)*2.2),k=>{e._m=fr+(to-fr)*k;this.paint(e,e._m)},K.eio,()=>{e._m=base})}};

/* calendar: Abreißkalender (Datum, Wendepunkt, Countdown). data-v="9 NOV 1989|3 OKT 1990": erstes Wort groß, Rest oben.
   Das alte Blatt reißt ab und fällt. Feste Breite und Höhe. Farben: --cal-head, --cal-paper */
R.calendar={
mount(e){e.classList.add('fx-cal');this.rest(e,0)},
page(t){const[d,...r]=t.trim().split(/\s+/);return`<div class="fx-cal-p"><div class="fx-cal-h">${esc(r.join(' '))}</div><div class="fx-cal-d">${esc(d)}</div></div>`},
rest(e,s){e.innerHTML=this.page(vals(e)[s])},
set(e,s,an,was){stop(e);if(!an||s<was){this.rest(e,s);return}e.innerHTML=this.page(vals(e)[s])+this.page(vals(e)[was]);const old=e.lastChild;copy(old);
  anim(e,old,[{transform:'none',opacity:1},{transform:'rotate(-7deg)',offset:.25},{transform:'translate(-60px,520px) rotate(-38deg)',opacity:0}],{duration:1200,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).onfinish=()=>this.rest(e,s)}};

/* chat: Nachrichtenverlauf baut sich auf (Social Media, Dialog, Interview). Kinder: <p>Text</p>, eigene mit class="me".
   Zustand 0 = erste Nachricht, je Klick die nächste (mit Tipp-Punkten davor). Feste Breite und Höhe, neue unten */
R.chat={
count:e=>kids(e).length,
mount(e){e.classList.add('fx-chat');const w=el('div','fx-ch-in');kids(e).forEach(c=>{c.classList.add('fx-ch-b');w.appendChild(c)});e.appendChild(w);now(e,()=>this.set(e,0,false))},
set(e,s,an,was){stop(e);const K2=kids(e);e.querySelectorAll('.fx-ch-ty').forEach(x=>x.remove());
  if(!an||s<was||s-was>1){K2.forEach((c,i)=>c.classList.toggle('on',i<=s));return}
  K2.forEach((c,i)=>{c.classList.toggle('on',i<s);c.classList.remove('fx-ch-grow')});const nx=K2[s],me=nx.classList.contains('me'),ty=copy(el('p','fx-ch-b fx-ch-ty on'+(me?' me':''),'<i></i><i></i><i></i>'));nx.before(ty);
  /* Die Tipp-Blase wird zur Nachricht: gleiche Ecke, gleiche Farbe, sie wächst auf die neue Größe, der Text blendet erst danach ein (kein Wegspringen) */
  later(e,900,()=>{const a=ty.getBoundingClientRect();ty.remove();nx.classList.add('on','fx-ch-grow');const b=nx.getBoundingClientRect();if(!b.width||!b.height)return;
    nx.style.transformOrigin=me?'100% 100%':'0 100%';const ink=getComputedStyle(nx).color;
    anim(e,nx,[{transform:`scale(${(a.width/b.width).toFixed(4)},${(a.height/b.height).toFixed(4)})`},{transform:'none'}],{duration:520,easing:SPR.soft});
    anim(e,nx,[{color:'transparent'},{color:'transparent',offset:.35},{color:ink}],{duration:520,easing:'ease-out'})})}};

/* ================= BILD ================= */

/* compare: Vorher/Nachher-Schieber. Zwei Kinder (vorher, nachher) übereinander, data-v="100|50|0" = Lage der Trennlinie in %
   (links davon vorher, rechts nachher). Feste Breite und Höhe */
R.compare={
mount(e){e.classList.add('fx-compare');const[a,b]=kids(e);a.classList.add('fx-cp-a');b.classList.add('fx-cp-b');e.appendChild(copy(el('i','fx-cp-line')));now(e,()=>this.set(e,0,false))},
set(e,s,an){const p=K.clamp(parseFloat(vals(e)[s]),0,100);const f=()=>e.style.setProperty('--p',p+'%');an?f():now(e,f)}};

/* lens: Lupe über einem Bild, einer Karte oder Grafik. Erstes Kind = Inhalt. data-v="x,y,r,zoom|off" (Pixel im Element).
   Feste Breite und Höhe */
R.lens={
mount(e){e.classList.add('fx-lens');const src=kids(e)[0],W=px(e,'width',800),H=px(e,'height',500),L=copy(el('div','fx-ln-g')),inner=src.cloneNode(true);
  inner.removeAttribute('data-fx');inner.style.cssText+=`;position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0`;L.appendChild(inner);e.appendChild(L);e._L=L;e._in=inner;e._p=this.pos(e,0);this.paint(e,e._p)},
pos(e,s){const t=(vals(e)[s]||'off').trim();if(t==='off')return[px(e,'width',800)/2,px(e,'height',500)/2,0,1.5];const v=nums(t);return[v[0],v[1],v[2]||120,v[3]||2]},
paint(e,[x,y,r,z]){const L=e._L;L.style.width=L.style.height=2*r+'px';L.style.left=x-r+'px';L.style.top=y-r+'px';L.style.opacity=r>2?1:0;e._in.style.transform=`translate(${r-x*z}px,${r-y*z}px) scale(${z})`},
set(e,s,an){stop(e);const to=this.pos(e,s);if(!an){e._p=to;this.paint(e,to);return}const fr=e._p.slice();if(fr[2]<2){fr[0]=to[0];fr[1]=to[1]}tween(e,1300,k=>{e._p=fr.map((v,i)=>v+(to[i]-v)*k);this.paint(e,e._p)},soft())}};

/* pan: langsame Kamerafahrt über ein Bild (Ken Burns). Erstes Kind = Bild. data-v="x,y,zoom|…" (x, y = 0..1 Bildmitte).
   data-drift: leises Weiterzoomen im Stillstand. Feste Breite und Höhe */
R.pan={
mount(e){e.classList.add('fx-pan');const c=kids(e)[0];c.classList.add('fx-pn-c');if(e.dataset.drift!==undefined)e.classList.add('drift');now(e,()=>this.set(e,0,false))},
set(e,s,an){const W=px(e,'width',800),H=px(e,'height',500),[x,y,z0]=nums(vals(e)[s]||'.5,.5,1'),z=Math.max(1,z0||1);
  const tx=K.clamp(W/2-x*W*z,W-W*z,0),ty=K.clamp(H/2-y*H*z,H-H*z,0),c=kids(e)[0],f=()=>{c.style.transform=`translate(${tx}px,${ty}px) scale(${z})`};an?f():now(c,f)}};

/* develop: Foto entwickelt sich wie ein Polaroid (Erinnerung, Geschichte, Beweis). data-v="0|1": 0 blass, 1 entwickelt */
R.develop={
count:e=>Math.max(2,vals(e).length),
mount(e){e.classList.add('fx-develop');now(e,()=>this.set(e,0,false))},
set(e,s,an){const f=()=>e.classList.toggle('dev',s>=1);an?f():now(e,f)}};

/* colorize: Schwarzweiß wird farbig, eine Lichtkante wischt durchs Bild (damals → heute). data-v="0|1" */
R.colorize={
count:e=>Math.max(2,vals(e).length),
mount(e){e.classList.add('fx-colorize');const c=kids(e)[0],g=copy(c.cloneNode(true));g.classList.add('fx-cz-g');g.removeAttribute('data-fx');e.appendChild(g);e.appendChild(copy(el('i','fx-cz-edge')));now(e,()=>this.set(e,0,false))},
set(e,s,an){const f=()=>e.classList.toggle('col',s>=1);an?f():now(e,f)}};

/* tiles: Bild zerfällt in Kacheln und setzt sich wieder zusammen (Zerfall, Krise, Puzzle, Zusammenhang).
   Erstes Kind = <img>. data-v="0|1" (0 ganz, 1 zerfallen, Zwischenwerte möglich). data-grid="8x5". Mit data-in setzt es sich beim Erscheinen zusammen.
   Feste Breite und Höhe */
R.tiles={
mount(e){e.classList.add('fx-tiles');const img=e.querySelector('img'),W=px(e,'width',800),H=px(e,'height',500),[gx,gy]=(e.dataset.grid||'8x5').split('x').map(Number),r=K.rng(gx*31+gy);
  img.classList.add('fx-tl-src');e._t=[];for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const d=copy(el('i','fx-tl'));const w=W/gx,h=H/gy;
    Object.assign(d.style,{left:i*w+'px',top:j*h+'px',width:w+.6+'px',height:h+.6+'px',backgroundImage:`url("${img.src}")`,backgroundSize:`${W}px ${H}px`,backgroundPosition:`${-i*w}px ${-j*h}px`});
    const cx=(i+.5)/gx-.5,cy=(j+.5)/gy-.5;e._t.push({d,dx:cx*W*.32+(r()-.5)*W*.12,dy:cy*H*.3+(r()-.5)*H*.16+H*.05,rot:(r()-.5)*36,dl:r()*260});e.appendChild(d)}
  now(e,()=>this.set(e,0,false))},
set(e,s,an){const v=K.clamp(parseFloat(vals(e)[s])||0);e.classList.toggle('broken',v>0);e._t.forEach(t=>{t.d.style.transitionDelay=an?t.dl+'ms':'0ms';const f=()=>{t.d.style.transform=v?`translate(${t.dx*v}px,${t.dy*v}px) rotate(${t.rot*v}deg) scale(${1-.25*v})`:'none'};an?f():now(t.d,f)})},
intro(e,dl){const v=K.clamp(parseFloat(vals(e)[e._fx.s])||0);if(v)return;e._t.forEach(t=>anim(e,t.d,[{transform:`translate(${t.dx}px,${t.dy}px) rotate(${t.rot}deg) scale(.75)`,opacity:0},{transform:'none',opacity:1}],{duration:1400,delay:dl+t.dl,easing:SPR.soft,fill:'backwards'}))}};

/* pixel: Bild wird verpixelt oder scharf (Anonymität, Auflösung, Überwachung, digital). Erstes Kind = <img>.
   data-v="40|1" = Größe der Pixel in Bildschirm-Pixeln (1 = scharf). Feste Breite und Höhe */
R.pixel={
mount(e){e.classList.add('fx-pixel');const img=e.querySelector('img'),W=px(e,'width',800),H=px(e,'height',500),c=copy(el('canvas'));c.width=W;c.height=H;e.appendChild(c);e._c=c;e._img=img;e._b=parseFloat(vals(e)[0])||1;
  const go=()=>this.paint(e,e._b);img.complete?go():img.addEventListener('load',go,{once:true})},
paint(e,b){const c=e._c,g=c.getContext('2d'),img=e._img;if(!img.complete||!img.naturalWidth)return;b=Math.max(1,b);e.classList.toggle('sharp',b<1.05);if(b<1.05)return;
  const w=Math.max(1,Math.round(c.width/b)),h=Math.max(1,Math.round(c.height/b));e._tmp=e._tmp||document.createElement('canvas');const t=e._tmp;t.width=w;t.height=h;
  t.getContext('2d').drawImage(img,0,0,w,h);g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);g.drawImage(t,0,0,w,h,0,0,c.width,c.height)},
set(e,s,an){stop(e);const to=parseFloat(vals(e)[s])||1;if(!an){e._b=to;this.paint(e,to);return}const fr=e._b,lf=Math.log(fr),lt=Math.log(to);tween(e,1600,k=>{e._b=Math.exp(lf+(lt-lf)*k);this.paint(e,e._b)},K.eio)}};

/* ================= ABLAUF ================= */

/* signal: laufende Kurve wie auf einem Monitor (Herzschlag, Puls, Signal, Börse, Erdbeben). data-kind = ecg | sine | noise.
   data-v="60|130|0" = Schläge (oder Wellen) pro Minute, 0 = Nulllinie; optional Ausschlag: "60,1.4". Feste Breite und Höhe */
R.signal={
mount(e){e.classList.add('fx-signal');const W=px(e,'width',700),H=px(e,'height',180),s=copy(sv('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'none'}));const p=sv('path',{});s.appendChild(p);e.appendChild(s);e._p=p;e._W=W;e._H=H;
  e._cur=this.v(e,0);e._ph=0;this.paint(e,0);whenIn(e,()=>{if(!reduced)this.loop(e)})},
v(e,s){const[r,a]=nums(vals(e)[s]);return{r:r||0,a:isNaN(a)?1:a}},
y(kind,ph,i){if(kind==='sine')return Math.sin(ph*K.TAU);if(kind==='noise'){const x=ph*6+i;return(Math.sin(x*1.7)*.5+Math.sin(x*3.1+1)*.3+Math.sin(x*7.3+2)*.2)}
  const p=((ph%1)+1)%1,G=(m,w)=>Math.exp(-(((p-m)/w)**2));return-.12*G(.08,.025)+G(.2,.012)-.32*G(.24,.014)+.2*G(.45,.05)},
paint(e,T){const{_W:W,_H:H}=e,kind=e.dataset.kind||'ecg',c=e._cur,span=4;let d='';const n=Math.ceil(W/3);
  for(let i=0;i<=n;i++){const x=i/n*W,tt=T-(1-i/n)*span,ph=c.r?tt*c.r/60:0,fade=K.clamp(i/n*8)*1,y=H/2-(c.r?this.y(kind,ph,0):0)*c.a*H*.42*fade;d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}
  e._p.setAttribute('d',d)},
loop(e){if(e._loop)return;e._loop=1;raf(e,now=>{this.paint(e,now/1000)},'_fxLoop')},
set(e,s,an){stop(e);const to=this.v(e,s);if(!an){e._cur=to;return}const fr={...e._cur};tween(e,1400,k=>{e._cur={r:fr.r+(to.r-fr.r)*k,a:fr.a+(to.a-fr.a)*k}},K.eio)}};

/* route: Weg zeichnet sich mit einem wandernden Punkt (Reise, Handelsroute, Ablauf auf einer Karte).
   <svg data-fx="route" data-v="0|.4|1" viewBox="0 0 1920 1080" style="left:0;top:0;width:1920px;height:1080px"><path d="…"/></svg> */
R.route={
mount(e){e.classList.add('fx-route');const p=e.querySelector('path');p.setAttribute('pathLength','1');p.classList.add('fx-rt-p');
  const bg=p.cloneNode();bg.setAttribute('class','fx-rt-bg');p.before(bg);e._p=p;e._dot=sv('circle',{r:12,class:'fx-rt-dot'});e.appendChild(e._dot);e._f=parseFloat(vals(e)[0])||0;whenIn(e,()=>this.paint(e,e._f))},
paint(e,f){const p=e._p;p.style.strokeDashoffset=1-f;let L=0;try{L=p.getTotalLength()}catch(_){}if(!L)return;const q=p.getPointAtLength(f*L);e._dot.setAttribute('cx',q.x);e._dot.setAttribute('cy',q.y);e._dot.style.opacity=f>0.001?1:0},
set(e,s,an){stop(e);const to=K.clamp(parseFloat(vals(e)[s])||0);if(!an){e._f=to;this.paint(e,to);return}const fr=e._f;tween(e,1400+Math.abs(to-fr)*1800,k=>{e._f=fr+(to-fr)*k;this.paint(e,e._f)},K.eio)}};

/* fan: Kartenstapel fächert sich auf (Beispiele, Kategorien, Optionen). Kinder = Karten mit fester Breite und Höhe.
   data-v="stack|fan|row" (Stapel, Fächer, Reihe). Behälter mit fester Breite und Höhe, Karten unten mittig */
R.fan={
mount(e){e.classList.add('fx-fan');now(e,()=>this.set(e,0,false))},
set(e,s,an){const C=kids(e),n=C.length,W=px(e,'width',1200),mode=(vals(e)[s]||'stack').trim(),cw=px(C[0],'width',260),gap=+(e.dataset.gap||36),r=K.rng(n*5+2);
  C.forEach((c,i)=>{const m=i-(n-1)/2;let t;if(mode==='fan')t=`translateX(${m*cw*.42}px) translateY(${m*m*10}px) rotate(${m*9}deg)`;
    else if(mode==='row')t=`translateX(${m*(cw+gap)}px)`;else t=`translate(${(r()-.5)*10}px,${-i*5}px) rotate(${(r()-.5)*6}deg)`;
    c.style.transitionDelay=an?(mode==='stack'?(n-1-i):i)*60+'ms':'0ms';c.style.zIndex=i;const f=()=>{c.style.transform=`translateX(-50%) ${t}`};an?f():now(c,f)})}};
})();
