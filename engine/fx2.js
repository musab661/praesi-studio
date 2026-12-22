/* ===== Mehr Effekte auf der Folie (Teil 2): Text, Anmerkung, Daten, Bild, Ablauf =====
   Gleiche Regeln wie engine/fx.js: data-fx="NAME", Zustände in data-v (getrennt mit |) oder als Kinder,
   Zustand 0 sobald sichtbar, jeder Klick einen weiter (oder data-at="1,3"). Rückwärts läuft jeder Effekt denselben Weg zurück,
   und wer mitten in der Bewegung klickt, lenkt sie vom sichtbaren Stand aus um (flow, glide und tint in common.js, keine CSS-Übergänge).
   Im Ruhezustand bleibt alles schlichtes HTML, damit Vorschau, PDF und Prüfung den echten Inhalt sehen.
   Leistung (iPad): nur transform, opacity und kleine Flächen werden bewegt, keine großen Unschärfe-Flächen.
   Dauerbewegung (signal, ping) läuft nur, solange die Folie zu sehen ist, und nie bei "Bewegung reduzieren". */
(()=>{const R=FX.types,NS='http://www.w3.org/2000/svg',{E,copy,esc,mod,clear}=FX;
const vals=e=>e._fxv||(e._fxv=e.dataset.v!==undefined?e.dataset.v.split('|'):[e.textContent.trim()]);
/* erst ausführen, wenn das Element im Dokument ist (Maße gibt es erst dann) */
const whenIn=(e,f,n=0)=>{if(e.isConnected&&e.offsetParent!==null||n>30){f();return}requestAnimationFrame(()=>whenIn(e,f,n+1))};
/* Wechsel des ganzen Inhalts: Altes geht (q 1 → 0), dann tauscht put(j) den Inhalt, dann kommt Neues (0 → 1). Wird mittendrin zurückgeklickt, kehrt es an der Stelle um.
   paint(q) gilt für beide Richtungen, sonst spränge es beim Umkehren */
const swapSet=(e,j,o)=>{e._sw={j,to:j};o.put(j);flow(e,'sw',1,0,x=>o.paint(x[0]))};
const swap=(e,to,o,dl)=>{const S=e._sw;S.to=to;const go=d=>{if(S.j===S.to)flow(e,'sw',1,o.dIn,x=>o.paint(x[0]),{dl:d,ease:o.eIn});else flow(e,'sw',0,o.dOut,x=>o.paint(x[0]),{ease:o.eOut||E.out,done(){S.j=S.to;o.put(S.j);go(0)}})};go(dl||0)};
/* Strich zeichnen (0 … 1). Bei 0 ganz aus, sonst bliebe vom runden Strichende ein Punkt stehen */
const pen=(p,k)=>{k=K.clamp(k);p.style.strokeDashoffset=1-k;p.style.visibility=k<.002?'hidden':'visible'};
const nums=t=>String(t).split(',').map(s=>parseFloat(s));
const px=(e,p,d)=>parseFloat(e.style[p])||d;
const el=(tag,cls,html)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(html!==undefined)x.innerHTML=html;return x};
const sv=(tag,at)=>{const x=document.createElementNS(NS,tag);for(const k in at)x.setAttribute(k,at[k]);return x};
const kids=e=>e._kids||(e._kids=[...e.children]);
const fmtN=(v,e)=>{const d=+(e.dataset.dec||0);return(e.dataset.pre||'')+v.toLocaleString(document.documentElement.lang||'de',{minimumFractionDigits:d,maximumFractionDigits:d})+(e.dataset.suf||'')};
/* Zahl in Ring und Tacho (mittig gesetzt): zählt von a nach b, ohne dass die Ziffern wackeln. an = bewegt */
const counter=(e,num,a,b,an)=>{const f=v=>fmtN(+v.toFixed(+(e.dataset.dec||0)),e),T=an&&!reduced&&f(a)!==f(b)?FX.tally(num,f,b,e.dataset.pre||'',a):null;if(!T){clear(num);num.textContent=f(b)}return{show(v){if(T)T.show(v)},done(){if(T)T.done()}}};
/* bounce: mit etwas Schwung (Zeiger, Stempel), soft: ruhig ausrollend. Erst beim ersten Aufruf bauen, springF steht in common.js */
let _b,_s;const bounce=t=>(_b=_b||springF(.6))(t),soft=t=>(_s=_s||springF(.9))(t);

/* ================= TEXT ================= */

/* scramble: Text entschlüsselt sich aus Zufallszeichen (Code, Geheimnis, Daten, Hacker). data-chars = Zeichenvorrat.
   Jedes Zeichen sitzt fest an seinem Platz (nichts zappelt in der Breite), würfelt eine Weile und rastet dann ein */
R.scramble={
mount(e){e.classList.add('fx-scramble');e.textContent=vals(e)[0]},
set(e,s,an,was){const v=vals(e);if(!an){clear(e);e.textContent=v[s];return}this.run(e,v[was]||'',v[s],0)},
intro(e,dl){this.run(e,'',vals(e)[e._fx.s],dl)},
run(e,from,to,dl){const C=e.dataset.chars||'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*<>/=+',S0=e._sc,r0=S0&&S0.L.lay.getBoundingClientRect(),A0=S0||!from?null:FX.glyphs(e,from),B0=FX.glyphs(e,to);if(!FX.shown(B0)){clear(e);e.textContent=to;return}
  const S=FX.open(e,r0,S0&&S0.it),L=S.L,D=+(e.dataset.speed||1500),n=Math.max(B0.length,S0?S0.it.length:0,A0?A0.length:0),r=K.rng(n*17+3),t0=MO.now()+dl,wd=FX.widths(L,[...(A0||[]),...B0].map(g=>g.c));
  /* Jeder Platz ist genau so breit wie sein Zeichen, Zufallszeichen stehen mittig darin */
  const spot=(el,g)=>{const[x,y]=L.pos(g.r);el.style.width=wd.get(g.c)+'px';FX.at(L,el,x,y);return[x,y]};
  const mk=(c,g,o,i)=>{const el=FX.span('fx-l fx-sc',c),p=spot(el,g);L.lay.appendChild(el);flow(el,'p',[...p,o],0,FX.paintP(el));return{c,el,i}};
  if(A0)S.it=A0.map((g,i)=>g.r&&g.c.trim()?mk(g.c,g,1,i):null).filter(Boolean);
  const old=new Map(S.it.map(q=>[q.i,q])),out=[];
  B0.forEach((g,i)=>{if(!g.r||!g.c.trim())return;let q=old.get(i);old.delete(i);const p=q?spot(q.el,g):L.pos(g.r);if(!q)q=mk(C[Math.floor(r()*C.length)],g,0,i);const a=i/n*D*.5,z=a+D*(.2+r()*.3);
    flow(q.el,'p',[...p,1],q.el._flow.p.x[2]<.5?260:D*.45,FX.paintP(q.el),{dl:dl+a*.6,ease:E.move});Object.assign(q,{to:g.c,t0:t0+a*.6,t1:t0+z,nx:0,ok:q.c===g.c&&!!from});out.push(q)});
  old.forEach(q=>{flow(q.el,'p',[q.el._flow.p.x[0],q.el._flow.p.x[1],0],320,FX.paintP(q.el),{ease:E.out});q.t1=0;out.push(q)});S.it=out;
  MO.add(now=>{if(e._sc!==S)return false;for(const q of out){if(!q.t1||q.ok)continue;if(now>=q.t1){q.ok=true;q.c=q.el.textContent=q.to}else if(now>=q.t0&&now>=q.nx){q.nx=now+55;q.c=q.el.textContent=C[Math.floor(Math.random()*C.length)]}}});
  FX.close(e,S,dl+D+120)}};

/* slot: ein Wort im Satz rollt wie ein Spielautomat zum nächsten ("Wir brauchen [Energie|Wasser|Zeit]").
   q = Lage auf der Walze (0.4 = zwischen Wort 0 und 1). Ganze Wörter schieben sich nach und blenden dabei, nichts wird abgeschnitten */
R.slot={
mount(e){e.classList.add('fx-slot');this.set(e,0,false)},
rest(e,s){e.innerHTML=`<span class="fx-slot-w">${esc(vals(e)[s])}</span>`;e.style.width='';e._w=null},
wd(e,i){const W=e._w||(e._w=[]);if(W[i]===undefined){const p=copy(FX.span('fx-slot-w fx-slot-m',vals(e)[i]));p.style.visibility='hidden';e.appendChild(p);W[i]=parseFloat(getComputedStyle(p).width)||p.offsetWidth;p.remove()}return W[i]},
set(e,s,an){if(!an){flow(e,'q',s,0,()=>{});this.rest(e,s);return}const V=vals(e),n=V.length;if(!e._flow.q.on)this.rest(e,s);const base=e.firstChild;base.textContent=V[s];base.style.visibility='hidden';
  flow(e,'q',s,950,([q],p)=>{if(p>=1)return this.rest(e,s);const i=Math.max(0,Math.min(n-1,Math.floor(q))),j=Math.min(n-1,i+1),f=K.clamp(q-i),a=this.wd(e,i),b=this.wd(e,j);e.style.width=(a+(b-a)*f).toFixed(2)+'px';
    e.querySelectorAll('[data-i]').forEach(w=>{if(+w.dataset.i!==i&&+w.dataset.i!==j)w.remove()});
    new Set([i,j]).forEach(m=>{let w=e.querySelector(`[data-i="${m}"]`);if(!w){w=copy(FX.span('fx-slot-w fx-slot-m',V[m]));w.dataset.i=m;e.appendChild(w);const r=e.getBoundingClientRect();FX.whole(w,0,0,FX.stagePos(e,r,r.width/e.offsetWidth||1))}const d=m-q;w.style.transform=`translateY(${(d*.95).toFixed(4)}em)`;w.style.opacity=K.clamp(1-Math.abs(d)*1.25).toFixed(3)})},{ease:E.move})}};

/* words: Wörter ordnen sich um (Satzbau, Formel umstellen, Reihenfolge ändern). Gleiche Wörter wandern, neue lösen sich vom nächsten ab */
R.words={
mount(e){e.classList.add('fx-words');e.textContent=vals(e)[0]},
set(e,s,an,was){const v=vals(e);if(!an){clear(e);e.textContent=v[s];return}FX.retext(e,v[was]||'',v[s],{split:t=>t.split(/(\s+)/).filter(x=>x!==''),dur:1250,gap:36,drop:24,small:.4,lift:(x,y)=>Math.hypot(x,y)<4?0:Math.min(60,20+Math.abs(x)*.08)})}};

/* glitch: kurzes digitales Flackern beim Wechsel (Fake News, Fehler, Manipulation, digital). Sparsam einsetzen */
R.glitch={
mount(e){e.classList.add('fx-glitch');this.rest(e,0)},
rest(e,s){const t=vals(e)[s];e.textContent=t;e.dataset.text=t},
flick(e,a,b,f){const G=e._gl2={};MO.after(a,()=>{if(e._gl2!==G)return;e.classList.add('fx-glitching');if(f)MO.after(260,()=>e._gl2===G&&f());MO.after(b,()=>{if(e._gl2===G){e.classList.remove('fx-glitching');e._gl2=null}})})},
set(e,s,an){if(!an){e._gl2=null;e.classList.remove('fx-glitching');this.rest(e,s);return}this.flick(e,0,620,()=>this.rest(e,s))},
intro(e,dl){this.flick(e,dl,520)}};

/* write: Text schreibt sich wie mit der Hand von links nach rechts (mit hand/script/chalk/marker). Nur eine Zeile.
   Die Schreibkante ist weich und breiter als ein Buchstabe, zurück nimmt sie den Text genauso wieder weg */
R.write={
mount(e){e.classList.add('fx-write');this.put(e,0);flow(e,'f',1,0,()=>{})},
put(e,j){e.textContent=vals(e)[j];e._j=j},
open(e){let i=e.querySelector('.fx-wr');if(!i){i=FX.span('fx-wr',e.textContent);e.textContent='';e.appendChild(i)}return i},
du(e,j){const n=vals(e)[j].length;return+(e.dataset.speed||0)||Math.min(2600,420+n*75)},
paint(e,f,o){const i=this.open(e),w=i.offsetWidth||1,sw=Math.min(w*.5,parseFloat(getComputedStyle(e).fontSize)*1.1),x=-sw+f*(w+sw),m=`linear-gradient(90deg,#000 ${x.toFixed(1)}px,rgba(0,0,0,.5) ${(x+sw*.5).toFixed(1)}px,transparent ${(x+sw).toFixed(1)}px)`;i.style.webkitMaskImage=m;i.style.maskImage=m;e.style.opacity=o},
done(e){this.put(e,e._j);e.style.opacity=''},
/* f = geschriebener Anteil, o = Sichtbarkeit. Vorwärts blendet der alte Text aus und der neue wird geschrieben, rückwärts wird der neue weggenommen und der alte kommt zurück */
set(e,s,an){if(!an){flow(e,'f',1,0,()=>{});flow(e,'o',1,0,()=>{});this.put(e,s);e.style.opacity='';return}e._to=s;this.go(e,0)},
go(e,dl){const F=()=>e._flow.f.x[0],O=()=>e._flow.o?e._flow.o.x[0]:1,p=()=>this.paint(e,F(),O());flow(e,'o',O(),0,()=>{});
  if(e._j===e._to){flow(e,'o',1,O()<.99?320:0,p);flow(e,'f',1,this.du(e,e._j)*Math.max(.25,1-F()),p,{dl,ease:K.bez(.3,.1,.6,1),done:()=>{if(O()>.99)this.done(e);else MO.after(330,()=>{if(e._j===e._to&&!e._flow.f.on&&O()>.99)this.done(e)})}});return}
  const fw=e._to>e._j,nx=()=>{e.textContent='';this.put(e,e._to);flow(e,'f',fw?0:1,0,()=>{});flow(e,'o',fw?1:0,0,()=>{});p();this.go(e,0)};
  if(fw&&F()>.6)flow(e,'o',0,300,p,{ease:E.out,done:nx});else flow(e,'f',0,520*Math.max(.3,F()),p,{ease:E.out,done:nx})},
intro(e,dl){flow(e,'f',0,0,()=>{});e._to=e._fx.s;this.put(e,e._to);this.paint(e,0,1);this.go(e,dl)}};

/* neon: Leuchtschrift flackert an (80er, Nacht, Stadt, Werbung). Farbe = color des Elements */
R.neon={
/* Flackerkurve: Helligkeit über den Verlauf (0 aus … 1 an) */
K:[[0,0],[.08,.9],[.14,.3],[.22,.95],[.3,.5],[.42,1],[.5,.78],[.62,1],[1,1]],
o:e=>({dIn:1300,dOut:360,eIn:x=>x,eOut:x=>x,put:j=>{e.textContent=vals(e)[j]},paint(x){const k=R.neon.K;let i=0;while(i<k.length-2&&k[i+1][0]<x)i++;const t=K.clamp((x-k[i][0])/(k[i+1][0]-k[i][0]));e.style.opacity=x>=1?'':(k[i][1]+(k[i+1][1]-k[i][1])*t*t*(3-2*t)).toFixed(3)}}),
mount(e){e.classList.add('fx-neon');swapSet(e,0,this.o(e))},
set(e,s,an){an?swap(e,s,this.o(e)):swapSet(e,s,this.o(e))},
intro(e,dl){const o=this.o(e);flow(e,'sw',0,0,x=>o.paint(x[0]));swap(e,e._fx.s,o,dl)}};

/* fill: Schrift füllt sich wie ein Gefäß (Prozent, Fortschritt). data-v="0|35|100" (Prozent). Kontur in Akzentfarbe.
   Der Pegel läuft von der Grundlinie bis zur Oberkante der Ziffern: 35 % sehen auch nach 35 % aus */
R.fill={
mount(e){e.classList.add('fx-fill');const i=FX.span('fx-fl',e.textContent);e.textContent='';e.appendChild(i);e._in=i;this.set(e,0,false);whenIn(e,()=>{if(e._flow&&!e._flow.f.on)this.paint(e,e._flow.f.x[0])})},
p:(e,s)=>K.clamp(parseFloat(vals(e)[s])/100),
/* Grundlinie und Ziffernhöhe messen, als Anteil der Höhe des Kastens */
box(e){const i=e._in,h=i.offsetHeight;if(!h)return[.3,.7];if(e._bx&&e._bh===h)return e._bx;e._bh=h;const cs=getComputedStyle(i),g=document.createElement('canvas').getContext('2d'),b=document.createElement('span');g.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const up=g.measureText('0').actualBoundingBoxAscent||parseFloat(cs.fontSize)*.72;
  b.style.cssText='display:inline-block;width:0;height:0';i.appendChild(b);const base=h-(b.offsetTop+b.offsetHeight);b.remove();return e._bx=[base/h,(base+up)/h]},
paint(e,f){const[a,b]=this.box(e),q=K.clamp(f),y=q<.03?a*q/.03:q>.97?b+(1-b)*(q-.97)/.03:a+(b-a)*(q-.03)/.94;e._in.style.setProperty('--fx-f',(y*100).toFixed(2)+'%')},
set(e,s,an){flow(e,'f',this.p(e,s),an?1700:0,x=>this.paint(e,x[0]),{ease:E.move})},
intro(e,dl){flow(e,'f',this.p(e,e._fx.s),2100,x=>this.paint(e,x[0]),{from:0,dl,ease:E.move})}};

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
  const du=an?(on?750:320):0,o={ease:on?K.bez(.6,0,.3,1):E.out};
  if(sh==='highlight'){flow(m,'k',on?1:0,du,x=>{m.style.backgroundSize=(K.clamp(x[0])*100).toFixed(2)+'% 62%'},o);return}
  let s=m.querySelector('svg');if(!s){const w=m.offsetWidth,h=m.offsetHeight,r=K.rng(w*7+h);s=copy(sv('svg',{class:'fx-mk-svg',width:w+60,height:h+40,viewBox:`-30 -20 ${w+60} ${h+40}`}));
    s.appendChild(sv('path',{d:this.path(sh,w,h,r),pathLength:'1'}));m.appendChild(s)}
  flow(m,'k',on?1:0,du,x=>pen(s.firstChild,x[0]),o)},
set(e,s,an){[...e.querySelectorAll('mark')].forEach((m,i)=>{const on=i<s;if(m._on===on)return;m._on=on;if(!m._flow)this.draw(e,m,false,false);this.draw(e,m,on,an)})}};

/* redact: geschwärzte Akte. Wörter in <mark> sind schwarz überdeckt und werden Klick für Klick aufgedeckt.
   data-mode="cover": umgekehrt, die Wörter werden nacheinander geschwärzt (Zensur). Balkenfarbe: --redact.
   Der Balken hat je Modus eine feste Kante (aufdecken: rechts, schwärzen: links), damit er auf demselben Weg zurückkommt */
R.redact={
count:e=>e.querySelectorAll('mark').length+1,
mount(e){e.classList.add('fx-redact');const cov=e.dataset.mode==='cover';e.querySelectorAll('mark').forEach(m=>{m.classList.add('fx-rd');if(cov)m.classList.add('cov')});this.set(e,0,false)},
set(e,s,an){const cov=e.dataset.mode==='cover';[...e.querySelectorAll('mark')].forEach((m,i)=>flow(m,'k',(cov?i<s:i>=s)?1:0,an?700:0,x=>m.style.setProperty('--k',x[0].toFixed(4)),{ease:K.bez(.6,0,.2,1)}))}};

/* stamp: Stempel knallt auf die Folie (genehmigt, abgelehnt, geheim, Datum). data-v="|GEHEIM|FREIGEGEBEN" (leer = kein Stempel).
   data-rot = Drehung in Grad (−8). Rahmen und Farbe über --stamp. Zurück hebt er wieder ab */
R.stamp={
o:e=>({dIn:560,dOut:300,eIn:x=>x,eOut:x=>x,put(j){const t=vals(e)[j]||'';e.textContent=t;e.classList.toggle('off',!t.trim())},
  paint(x){/* bis .55 fällt er immer schneller, dann federt er kurz nach */const z=x<.55?2.4-1.46*Math.pow(x/.55,2.2):1-.06*Math.cos((x-.55)/.45*Math.PI*1.5)*Math.pow(1-(x-.55)/.45,1.5);e.style.transform=`rotate(var(--rot)) scale(${z.toFixed(4)})`;e.style.opacity=x>=.5||e.classList.contains('off')?'':(.88*x/.5).toFixed(3)}}),
mount(e){e.classList.add('fx-stamp');e.style.setProperty('--rot',(e.dataset.rot||-8)+'deg');swapSet(e,0,this.o(e))},
set(e,s,an){const o=this.o(e);if(!an)return swapSet(e,s,o);if(!(vals(e)[e._sw.j]||'').trim()&&e._sw.j===e._sw.to){e._sw.j=s;o.put(s);flow(e,'sw',0,0,x=>o.paint(x[0]))}swap(e,s,o)},
intro(e,dl){if(e.classList.contains('off'))return;const o=this.o(e);flow(e,'sw',0,0,x=>o.paint(x[0]));swap(e,e._fx.s,o,dl+300)}};

/* focus: Fokus wandert durch eine Liste ("on the one hand … on the other"). Kinder = Punkte. Zustand 0: alle gleich,
   dann je Klick ein Kind im Fokus (größer, Akzentfarbe), der Rest tritt zurück */
R.focus={
count:e=>kids(e).length+1,
mount(e){e.classList.add('fx-focus');this.set(e,0,false)},
set(e,s,an){kids(e).forEach((c,i)=>{const f=s>0&&i===s-1;c.classList.toggle('fx-f',f);glide(c,'fok',{o:s&&!f?.3:1,s:f?1.05:1},{duration:an?800:0,flat:true});tint(c,f,an?600:0,'var(--focus,var(--accent))')})}};

/* check: Liste wird abgehakt. Kinder = Punkte, je Klick bekommt der nächste einen gezeichneten Haken */
R.check={
count:e=>kids(e).length+1,
mount(e){e.classList.add('fx-check');kids(e).forEach(c=>{const b=copy(el('span','fx-box'));b.innerHTML='<svg viewBox="0 0 40 40"><path d="M8 21 L17 30 L33 9" pathLength="1"/></svg>';c.prepend(b)});this.set(e,0,false)},
set(e,s,an){kids(e).forEach((c,i)=>{const on=i<s;c.classList.toggle('done',on);glide(c,'fok',{o:on?1:.55},{duration:an?500:0,easing:EZ.in,flat:true});
  flow(c,'k',on?1:0,an?(on?550:300):0,x=>pen(c.querySelector('.fx-box path'),x[0]),{dl:on?100:0,ease:K.bez(.6,0,.3,1)})})}};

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
set(e,s,an){if(!e._edges)return;let n=0;e._edges.forEach(({g,si})=>{const on=si<=s,ln=g.firstChild,ah=g.children[1];if(g._on===on)return;g._on=on;if(!g._flow)flow(g,'k',0,0,()=>{});
  flow(g,'k',on?1:0,an?(on?1000:380):0,x=>{pen(ln,x[0]/.92);if(ah)ah.style.opacity=K.clamp((x[0]-.86)/.14).toFixed(3)},{dl:on?n++*220:0,ease:on?K.bez(.6,0,.3,1):E.out})})}};

/* ping: pulsierende Markierungen auf Bild oder Karte. data-v="x,y; x,y|x,y" (Pixel im Element, ; trennt Orte), jeder Zustand fügt hinzu.
   Ein Kind mit class="fx-pl" je Ort wird als Beschriftung daneben gesetzt (optional, in derselben Reihenfolge). Farbe: --ping */
R.ping={
count:e=>vals(e).length,
mount(e){e.classList.add('fx-ping');const labels=[...e.querySelectorAll('.fx-pl')];let n=0;e._pts=[];
  vals(e).forEach((st,si)=>st.split(';').map(x=>x.trim()).filter(Boolean).forEach(p=>{const[x,y]=nums(p),d=copy(el('i','fx-pin'));d.style.left=x+'px';d.style.top=y+'px';e.appendChild(d);
    const lb=labels[n++];if(lb){lb.style.left=(x+28)+'px';lb.style.top=(y-22)+'px'}e._pts.push({d,lb,si})}));this.set(e,0,false)},
set(e,s,an){let n=0;e._pts.forEach(({d,lb,si})=>{const on=si<=s;if(d._on===on)return;d._on=on;const dl=on?n++*180:0;
  glide(d,'ping',{s:on?1:0},{duration:an?(on?800:350):0,delay:dl,easing:on?EZ.bouncy:EZ.out});if(lb)glide(lb,'ping',on?{}:{o:0,x:-12},{duration:an?(on?800:300):0,delay:dl+200,easing:on?EZ.soft:EZ.out})})}};

/* ================= DATEN ================= */

/* meter: Tacho mit Zeiger (Risiko, Stimmung, Tempo, Zustimmung). data-v="20|85", data-min/data-max (0/100), data-suf.
   Feste Breite und Höhe (z. B. 520 × 330). Farben: --meter-track, --accent */
R.meter={
mount(e){e.classList.add('fx-meter');e.innerHTML='';const s=copy(sv('svg',{viewBox:'0 0 200 150'}));
  const arc=(a0,a1,r)=>{const p=a=>[100+r*Math.cos(a),104+r*Math.sin(a)];const[x0,y0]=p(a0),[x1,y1]=p(a1);return`M${x0} ${y0} A${r} ${r} 0 ${a1-a0>Math.PI?1:0} 1 ${x1} ${y1}`};
  s.innerHTML=`<path class="fx-mt-tr" d="${arc(Math.PI,2*Math.PI,82)}"/><path class="fx-mt-v" pathLength="1" d="${arc(Math.PI,2*Math.PI,82)}"/>`+
    Array.from({length:11},(_,i)=>{const a=Math.PI+i/10*Math.PI;return`<line class="fx-mt-t" x1="${100+66*Math.cos(a)}" y1="${104+66*Math.sin(a)}" x2="${100+(i%5?60:56)*Math.cos(a)}" y2="${104+(i%5?60:56)*Math.sin(a)}"/>`}).join('')+
    `<g class="fx-mt-n"><path d="M-3 0 L0 -74 L3 0 Z"/><circle r="7"/></g>`;
  e.appendChild(s);e._num=el('span','fx-mt-num');e.appendChild(e._num);this.set(e,0,false)},
v(e,s){const lo=+(e.dataset.min||0),hi=+(e.dataset.max||100);return{x:parseFloat(vals(e)[s]),lo,hi}},
paint(e,{x,lo,hi},x0,x1,N){const f=K.clamp((x-lo)/(hi-lo),-.03,1.03),s=e.firstChild;s.querySelector('.fx-mt-n').setAttribute('transform',`translate(100 104) rotate(${-90+f*180})`);
  s.querySelector('.fx-mt-v').style.strokeDashoffset=1-K.clamp(f);/* Der Zeiger schwingt um das Ziel, die Zahl nicht: Einmal angekommen, bleibt sie stehen */if((x-x1)*(x0-x1)<=0)N.hit=true;N.show(N.hit?x1:x)},
go(e,s,dur,o){const v=this.v(e,s),x0=o.from??(e._flow&&e._flow.v?e._flow.v.x[0]:v.x);const N=counter(e,e._num,x0,v.x,dur);flow(e,'v',v.x,dur,x=>this.paint(e,{...v,x:x[0]},x0,v.x,N),{...o,ease:bounce,done:N.done})},
set(e,s,an){this.go(e,s,an?1700:0,{})},
intro(e,dl){this.go(e,e._fx.s,1900,{from:this.v(e,e._fx.s).lo,dl})}};

/* ring: Prozent-Ring mit Zahl in der Mitte. data-v="23|67", data-suf="%" (Standard). Feste Breite und Höhe (quadratisch) */
R.ring={
mount(e){e.classList.add('fx-ring');if(e.dataset.suf===undefined)e.dataset.suf='%';e.innerHTML='';const s=copy(sv('svg',{viewBox:'0 0 100 100'}));
  s.innerHTML='<circle class="fx-rg-tr" cx="50" cy="50" r="42"/><circle class="fx-rg-v" cx="50" cy="50" r="42" pathLength="1" transform="rotate(-90 50 50)"/>';e.appendChild(s);
  e._num=el('span','fx-rg-num');e.appendChild(e._num);this.set(e,0,false)},
go(e,s,dur,o){const v=parseFloat(vals(e)[s]),N=counter(e,e._num,o.from??(e._flow&&e._flow.v?e._flow.v.x[0]:v),v,dur);flow(e,'v',v,dur,x=>{pen(e.firstChild.lastChild,x[0]/100);N.show(x[0])},{...o,ease:E.move,done:N.done})},
set(e,s,an){this.go(e,s,an?1500:0,{})},
intro(e,dl){this.go(e,e._fx.s,1800,{from:0,dl})}};

/* waffle: 10 × 10 Kästchen, n davon gefüllt ("23 von 100"). data-v="23|61". data-cols/data-n für andere Raster.
   Farben: --waffle-on (Akzent), --waffle-off. Feste Breite, Höhe ergibt sich */
R.waffle={
mount(e){e.classList.add('fx-waffle');const n=+(e.dataset.n||100),c=+(e.dataset.cols||10);e.style.setProperty('--cols',c);e.innerHTML='';
  for(let i=0;i<n;i++){const d=copy(el('i'));/* von unten links zeilenweise füllen */const row=Math.floor(i/c),col=i%c;d.style.order=(Math.ceil(n/c)-1-row)*c+col;e.appendChild(d)}this.set(e,0,false)},
paint(d,p){const k=K.eio(K.clamp(p*1.3)),z=EZ.bouncy(p),on='var(--waffle-on,var(--accent))';d.style.background=k<=0?'':k>=1?on:`color-mix(in srgb,${on} ${(k*100).toFixed(1)}%,var(--waffle-off,color-mix(in srgb,var(--soft) 28%,transparent)))`;d.style.scale=z?(1+.04*z).toFixed(4):''},
/* Kästchen füllen sich der Reihe nach, zurück leeren sie sich in umgekehrter Reihenfolge */
set(e,s,an){const v=Math.round(parseFloat(vals(e)[s])),was=e._lastN??0;e._lastN=v;
  [...e.children].forEach((d,i)=>{const on=i<v;if(an&&on===i<was)return;flow(d,'k',on?1:0,an?560:0,x=>this.paint(d,x[0]),{dl:Math.abs(i-(on?was:was-1))*14,ease:x=>x})})}};

/* race: Balken-Rennen, Reihen sortieren sich nach Wert. Kinder: <div data-v="12|30|55" data-c="#hex">Name</div>.
   Feste Breite. data-row = Zeilenhöhe (72), data-max (sonst größter Wert), data-suf, data-dec. Balken und Zahl laufen aus demselben Wert */
R.race={
count:e=>Math.max(...kids(e).map(c=>c.dataset.v.split('|').length)),
mount(e){e.classList.add('fx-race');const H=+(e.dataset.row||72);e.style.height=kids(e).length*H+'px';
  e._rows=kids(e).map(c=>{const v=c.dataset.v.split('|').map(parseFloat),name=c.textContent.trim();c.innerHTML='';c.classList.add('fx-rc-row');c.style.height=H+'px';
    const lb=el('span','fx-rc-l');lb.textContent=name;const bar=copy(el('i','fx-rc-b'));if(c.dataset.c)bar.style.background=c.dataset.c;const num=el('span','fx-rc-n');c.append(lb,bar,num);return{c,v,bar,num}});
  e._max=+(e.dataset.max||0)||Math.max(...e._rows.flatMap(r=>r.v));this.set(e,0,false)},
paint(e,r,x,y){r.bar.style.width=`calc((100% - var(--rc-l,260px) - 150px) * ${K.clamp(x/e._max).toFixed(5)})`;/* linksbündig hinter dem Balken: gleich breite Ziffern reichen */const t=fmtN(+x.toFixed(+(e.dataset.dec||0)),e);if(r.num.textContent!==t)r.num.textContent=t;r.c.style.transform=`translateY(${y.toFixed(2)}px)`},
set(e,s,an){const H=+(e.dataset.row||72),val=r=>r.v[Math.min(s,r.v.length-1)];
  e._rows.slice().sort((a,b)=>val(b)-val(a)).forEach((r,i)=>{/* steigt eine Reihe auf, läuft sie über den anderen */const y=i*H,F=r.c._flow;if(an)mvOn(r.c);if(F)r.c.style.zIndex=y<F.v.x[1]?2:1;flow(r.c,'v',[val(r),y],an?1350:0,x=>this.paint(e,r,x[0],x[1]),{ease:E.move})})},
intro(e,dl){e._rows.forEach(r=>{const[v,y]=r.c._flow.v.x;flow(r.c,'v',[v,y],1500,q=>this.paint(e,r,q[0],q[1]),{from:[0,y],dl:dl+y*1.2,ease:E.move})})}};

/* tally: Strichliste (zählen, Stimmen, Tage im Gefängnis, Schule). data-v="3|7|12". Größe über font-size, Farbe über color */
R.tally={
mount(e){e.classList.add('fx-tally');e._n=0;e.innerHTML='';const mx=Math.max(...vals(e).map(parseFloat)),g=Math.ceil(mx/5),r=K.rng(mx*3+1);
  const s=copy(sv('svg',{viewBox:`0 0 ${g*70} 100`}));s.style.width=g*.7+'em';s.style.height='1em';
  for(let i=0;i<mx;i++){const G=Math.floor(i/5),j=i%5,x=G*70+8+j*12;const d=j<4?`M${x+(r()-.5)*3} ${10+r()*4} L${x+(r()-.5)*4} ${90+r()*4}`:`M${G*70-2} ${70+r()*6} L${G*70+58} ${22+r()*6}`;const p=sv('path',{d,pathLength:'1'});flow(p,'k',0,0,()=>pen(p,0));s.appendChild(p)}
  e.appendChild(s);this.set(e,0,false)},
set(e,s,an){const v=Math.round(parseFloat(vals(e)[s])),P=[...e.querySelectorAll('path')],was=e._n;e._n=v;
  P.forEach((p,i)=>{const on=i<v;if(an&&on===(i<was))return;flow(p,'k',on?1:0,an?260:0,x=>pen(p,x[0]),{dl:on?(i-was)*140:(was-1-i)*70,ease:E.land})})}};

/* clock: Uhr mit Zeigern (Zeitpunkt, Ablauf, Fristen, "fünf vor zwölf"). data-v="10:10|11:55". Zeiger drehen vorwärts, beim Zurückgehen rückwärts.
   Feste Breite und Höhe (quadratisch). data-num="roman" für römische Ziffern, "none" ohne */
R.clock={
mount(e){e.classList.add('fx-clock');e.innerHTML='';const s=copy(sv('svg',{viewBox:'-100 -100 200 200'})),rom=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'],num=e.dataset.num||'arabic';
  let h='<circle class="fx-ck-f" r="94"/>';for(let i=0;i<60;i++){const a=i/60*K.TAU,L=i%5?4:10;h+=`<line class="${i%5?'fx-ck-m':'fx-ck-t'}" x1="${Math.sin(a)*86}" y1="${-Math.cos(a)*86}" x2="${Math.sin(a)*(86-L)}" y2="${-Math.cos(a)*(86-L)}"/>`}
  if(num!=='none')for(let i=0;i<12;i++){const a=i/12*K.TAU;h+=`<text class="fx-ck-x" x="${Math.sin(a)*64}" y="${-Math.cos(a)*64}">${num==='roman'?rom[i]:i||12}</text>`}
  h+='<line class="fx-ck-h" y2="-46"/><line class="fx-ck-mi" y2="-72"/><circle class="fx-ck-c" r="5"/>';s.innerHTML=h;e.appendChild(s);this.set(e,0,false)},
min(e,s){const[h,m]=vals(e)[s].split(':').map(Number);return(h%12)*60+(m||0)},
paint(e,m){const s=e.firstChild;s.querySelector('.fx-ck-h').setAttribute('transform',`rotate(${m/720*360})`);s.querySelector('.fx-ck-mi').setAttribute('transform',`rotate(${m/60*360})`)},
set(e,s,an,was){let to=this.min(e,s);if(!an){flow(e,'m',to,0,x=>this.paint(e,x[0]));return}const x=e._flow.m.x[0];to=s>was?x+mod(to-x,720):x-mod(x-to,720);flow(e,'m',to,Math.min(3200,1200+Math.abs(to-x)*2.2),q=>this.paint(e,q[0]),{ease:E.move})}};

/* calendar: Abreißkalender (Datum, Wendepunkt, Countdown). data-v="9 NOV 1989|3 OKT 1990": erstes Wort groß, Rest oben.
   Das alte Blatt reißt ab und fällt, beim Zurückgehen fliegt es wieder an seinen Platz. q = abgerissene Blätter (0.5 = das erste fällt gerade).
   Feste Breite und Höhe. Farben: --cal-head, --cal-paper */
R.calendar={
mount(e){e.classList.add('fx-cal');this.set(e,0,false)},
page(t){const[d,...r]=t.trim().split(/\s+/);return`<div class="fx-cal-p"><div class="fx-cal-h">${esc(r.join(' '))}</div><div class="fx-cal-d">${esc(d)}</div></div>`},
paint(e,q){const n=vals(e).length,i=Math.max(0,Math.min(n-1,Math.floor(q+1e-4))),f=i<n-1?Math.max(0,q-i):0,key=i+(f>1e-3?'+':'');if(e._ck!==key){e._ck=key;e.innerHTML=f>1e-3?this.page(vals(e)[i+1])+this.page(vals(e)[i]):this.page(vals(e)[i]);if(f>1e-3)copy(e.lastChild)}
  if(f<=1e-3)return;const g=K.clamp((f-.22)/.78),a=-7*Math.sin(Math.min(1,f/.22)*Math.PI/2)-31*g*g,p=e.lastChild;p.style.transform=`translate(${(-60*g).toFixed(1)}px,${(520*g*g).toFixed(1)}px) rotate(${a.toFixed(2)}deg)`;p.style.opacity=K.clamp((1-g)*2.2).toFixed(3)},
set(e,s,an){flow(e,'q',s,an?1150:0,x=>this.paint(e,x[0]),{ease:K.bez(.35,0,.6,1)})}};

/* chat: Nachrichtenverlauf baut sich auf (Social Media, Dialog, Interview). Kinder: <p>Text</p>, eigene mit class="me".
   Zustand 0 = erste Nachricht, je Klick die nächste (mit Tipp-Punkten davor). Feste Breite und Höhe, neue unten.
   Jede Nachricht trägt ihre eigene Verschiebung y: Die stehenden gleiten nach oben (zurück nach unten), eine neue wächst an ihrem Platz, eine wegfallende verblasst dort.
   So ragt keine über den unteren Rand hinaus, wo sie abgeschnitten wäre */
R.chat={
count:e=>kids(e).length,
mount(e){e.classList.add('fx-chat');const w=e._in=el('div','fx-ch-in');kids(e).forEach(c=>{c.classList.add('fx-ch-b');w.appendChild(c);flow(c,'z',0,0,()=>{});flow(c,'y',0,0,()=>{})});e.appendChild(w);this.set(e,0,false)},
pt:c=>()=>{const F=c._flow,k=K.clamp(F.z.x[0],0,1.1),y=F.y?F.y.x[0]:0;c.style.opacity=K.clamp(k).toFixed(3);c.style.transform=(y?`translateY(${y.toFixed(2)}px)`:'')+(k===1?'':` scale(${(.72+.28*k).toFixed(4)})`)},
go(c,key,to,dur,o){flow(c,key,to,dur,this.pt(c),o)},
/* Höhe der Nachrichten a … b samt Abstand */
h(e,a,b){const C=kids(e),gap=parseFloat(getComputedStyle(e._in).rowGap)||18;let h=0;for(let i=a;i<=b;i++)if(C[i].classList.contains('on'))h+=C[i].offsetHeight+gap;return h},
rest(e,s){kids(e).forEach((c,i)=>{c.classList.toggle('on',i<=s);this.go(c,'y',0,0);this.go(c,'z',i<=s?1:0,0)});this.dots(e,null)},
dots(e,me){let d=e._ty;if(me===null){if(d)this.go(d,'z',0,d.isConnected&&d._flow&&d._flow.z.x[0]>.02?180:0,{ease:E.out,done:()=>{if(e._ty===d){d.remove();e._ty=null}}});return 0}
  if(d)d.remove();d=e._ty=copy(el('p','fx-ch-b fx-ch-ty on'+(me?' me':''),'<i></i><i></i><i></i>'));e.appendChild(d);this.go(d,'z',0,0);this.go(d,'z',1,420,{ease:bounce});return d.offsetHeight+(parseFloat(getComputedStyle(e._in).rowGap)||18)},
set(e,s,an){const C=kids(e),run=e._cr={},on=c=>c.classList.contains('on');if(!an||!e.offsetHeight){this.rest(e,s);return}const top=C.reduce((m,c,i)=>on(c)?i:m,0);this.dots(e,null);
  const show=(c,dl)=>{c.style.transformOrigin=c.classList.contains('me')?'100% 100%':'0 100%';this.go(c,'z',1,560,{dl,ease:bounce})};
  const add=()=>{const neu=C.filter((c,i)=>i<=s&&!on(c)),old=C.filter((c,i)=>i<=s&&on(c));neu.forEach(c=>{c.classList.add('on');this.go(c,'y',0,0);this.go(c,'z',0,0)});const grow=this.h(e,top+1,s),room=grow+C[top]._flow.y.x[0];
    old.forEach(c=>{c._flow.y.x[0]+=grow;this.pt(c)();show(c,0);this.go(c,'y',0,620,{ease:E.move})});
    /* Erst wenn die alten Platz gemacht haben, wächst die neue */
    neu.forEach((c,j)=>show(c,room>8?220+j*90:0))};
  if(s>top){if(s-top>1)return add();const hd=this.dots(e,C[s].classList.contains('me'));C.forEach((c,i)=>{if(i<=top){show(c,0);this.go(c,'y',-hd,480,{ease:E.move})}});
    MO.after(950,()=>{if(e._cr!==run||!e.isConnected)return;this.dots(e,null);add()});return}
  /* zurück: Die späteren Nachrichten verblassen, die übrigen gleiten an den unteren Rand. Danach fallen die späteren aus dem Layout */
  const H=this.h(e,s+1,top);C.forEach((c,i)=>{if(!on(c))return;if(i>s){this.go(c,'y',c._flow.y.x[0],0);this.go(c,'z',0,240,{ease:E.out});return}
    show(c,0);this.go(c,'y',H,560,{dl:H?60:0,ease:E.move,done:i<s?null:()=>{if(e._cr!==run)return;C.forEach((q,j)=>{if(j>s)q.classList.remove('on');else this.go(q,'y',0,0)})}})})}};

/* ================= BILD ================= */

/* compare: Vorher/Nachher-Schieber. Zwei Kinder (vorher, nachher) übereinander, data-v="100|50|0" = Lage der Trennlinie in %
   (links davon vorher, rechts nachher). Feste Breite und Höhe */
R.compare={
mount(e){e.classList.add('fx-compare');const[a,b]=kids(e);a.classList.add('fx-cp-a');b.classList.add('fx-cp-b');e._ln=copy(el('i','fx-cp-line'));e.appendChild(e._ln);this.set(e,0,false)},
paint(e,p){p=K.clamp(p,0,100);const b=kids(e)[1],c=`inset(0 0 0 ${p.toFixed(3)}%)`;b.style.webkitClipPath=c;b.style.clipPath=c;e._ln.style.left=p.toFixed(3)+'%'},
set(e,s,an){flow(e,'p',K.clamp(parseFloat(vals(e)[s]),0,100),an?1400:0,x=>this.paint(e,x[0]),{ease:E.move})}};

/* lens: Lupe über einem Bild, einer Karte oder Grafik. Erstes Kind = Inhalt. data-v="x,y,r,zoom|off" (Pixel im Element).
   Feste Breite und Höhe */
R.lens={
mount(e){e.classList.add('fx-lens');const src=kids(e)[0],W=px(e,'width',800),H=px(e,'height',500),L=copy(el('div','fx-ln-g')),inner=src.cloneNode(true);
  inner.removeAttribute('data-fx');inner.style.cssText+=`;position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0`;L.appendChild(inner);e.appendChild(L);e._L=L;e._in=inner;this.set(e,0,false)},
pos(e,s){const t=(vals(e)[s]||'off').trim();if(t==='off')return[px(e,'width',800)/2,px(e,'height',500)/2,0,1.5];const v=nums(t);return[v[0],v[1],v[2]||120,v[3]||2]},
paint(e,[x,y,r,z]){r=Math.max(0,r);const L=e._L;L.style.width=L.style.height=2*r+'px';L.style.left=x-r+'px';L.style.top=y-r+'px';L.style.opacity=K.clamp((r-1)/14);e._in.style.transform=`translate(${r-x*z}px,${r-y*z}px) scale(${z})`},
/* aus: Die Lupe schrumpft an Ort und Stelle, beim nächsten Mal wächst sie am neuen Platz */
set(e,s,an){const to=this.pos(e,s),x=e._flow&&e._flow.p.x,off=to[2]<2;if(an&&off){to[0]=x[0];to[1]=x[1];to[3]=x[3]}flow(e,'p',to,an?1200:0,q=>this.paint(e,q),{from:an&&x[2]<2?[to[0],to[1],0,to[3]]:undefined,ease:E.move})}};

/* pan: langsame Kamerafahrt über ein Bild (Ken Burns). Erstes Kind = Bild. data-v="x,y,zoom|…" (x, y = 0..1 Bildmitte).
   data-drift: leises Weiterzoomen im Stillstand. Feste Breite und Höhe */
R.pan={
mount(e){e.classList.add('fx-pan');const c=kids(e)[0];c.classList.add('fx-pn-c');if(e.dataset.drift!==undefined)e.classList.add('drift');this.set(e,0,false)},
set(e,s,an){const W=px(e,'width',800),H=px(e,'height',500),[x,y,z0]=nums(vals(e)[s]||'.5,.5,1'),z=Math.max(1,z0||1);
  const tx=K.clamp(W/2-x*W*z,W-W*z,0),ty=K.clamp(H/2-y*H*z,H-H*z,0),c=kids(e)[0];if(an)mvOn(c);flow(c,'p',[tx,ty,z],an?2800:0,([x,y,z])=>{c.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${z.toFixed(5)})`},{ease:K.bez(.45,.05,.25,1)})}};

/* develop: Foto entwickelt sich wie ein Polaroid (Erinnerung, Geschichte, Beweis). data-v="0|1": 0 blass, 1 entwickelt */
R.develop={
count:e=>Math.max(2,vals(e).length),
mount(e){e.classList.add('fx-develop');this.set(e,0,false)},
set(e,s,an){kids(e).forEach(c=>{if(an)mvOn(c);flow(c,'k',s>=1?1:0,an?3600:0,x=>{const q=1-x[0],f=(a,b)=>(a+(b-a)*q).toFixed(3);c.style.filter=q<=0?'':`brightness(${f(1,1.7)}) contrast(${f(1,.35)}) saturate(${f(1,.2)}) sepia(${f(0,.35)})`},{ease:K.bez(.3,0,.2,1)})})}};

/* colorize: Schwarzweiß wird farbig, eine Lichtkante wischt durchs Bild (damals → heute), zurück wischt sie wieder heim. data-v="0|1" */
R.colorize={
count:e=>Math.max(2,vals(e).length),
mount(e){e.classList.add('fx-colorize');const c=kids(e)[0],g=e._g=copy(c.cloneNode(true));g.classList.add('fx-cz-g');g.removeAttribute('data-fx');e.appendChild(g);e._ln=copy(el('i','fx-cz-edge'));e.appendChild(e._ln);this.set(e,0,false)},
paint(e,p){p=K.clamp(p);const c=`inset(0 0 0 ${(p*100).toFixed(3)}%)`;e._g.style.webkitClipPath=c;e._g.style.clipPath=c;e._ln.style.left=(p*100).toFixed(3)+'%';e._ln.style.opacity=K.clamp(Math.min(p,1-p)*18).toFixed(3)},
set(e,s,an){flow(e,'p',s>=1?1:0,an?2300:0,x=>this.paint(e,x[0]),{ease:E.move})}};

/* tiles: Bild zerfällt in Kacheln und setzt sich wieder zusammen (Zerfall, Krise, Puzzle, Zusammenhang).
   Erstes Kind = <img>. data-v="0|1" (0 ganz, 1 zerfallen, Zwischenwerte möglich). data-grid="8x5". Mit data-in setzt es sich beim Erscheinen zusammen.
   Feste Breite und Höhe */
R.tiles={
mount(e){e.classList.add('fx-tiles');const img=e.querySelector('img'),W=px(e,'width',800),H=px(e,'height',500),[gx,gy]=(e.dataset.grid||'8x5').split('x').map(Number),r=K.rng(gx*31+gy);
  img.classList.add('fx-tl-src');e._t=[];for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const d=copy(el('i','fx-tl'));const w=W/gx,h=H/gy;
    Object.assign(d.style,{left:i*w+'px',top:j*h+'px',width:w+.6+'px',height:h+.6+'px',backgroundImage:`url("${img.src}")`,backgroundSize:`${W}px ${H}px`,backgroundPosition:`${-i*w}px ${-j*h}px`});
    const cx=(i+.5)/gx-.5,cy=(j+.5)/gy-.5;e._t.push({d,dx:cx*W*.32+(r()-.5)*W*.12,dy:cy*H*.3+(r()-.5)*H*.16+H*.05,rot:(r()-.5)*36,dl:r()*260});e.appendChild(d)}
  this.set(e,0,false)},
/* v = Zerfall (0 ganz, 1 zerfallen), o = Sichtbarkeit. Jede Kachel ist ein wenig früher oder später dran, vorwärts wie rückwärts gleich */
paint(e){const v=K.clamp(e._flow.v.x[0]),o=e._flow.o?e._flow.o.x[0]:1;e._t.forEach(t=>{const q=t.dl/260,k=K.clamp(v*1.3-q*.3),x=k*k*(3-2*k);t.d.style.transform=x?`translate(${(t.dx*x).toFixed(2)}px,${(t.dy*x).toFixed(2)}px) rotate(${(t.rot*x).toFixed(2)}deg) scale(${(1-.25*x).toFixed(4)})`:'none';t.d.style.setProperty('--sh',x.toFixed(3));t.d.style.opacity=o>=1?'':K.clamp(o*1.4-q*.4).toFixed(3)})},
set(e,s,an){flow(e,'v',K.clamp(parseFloat(vals(e)[s])||0),an?1500:0,()=>this.paint(e),{ease:E.land})},
intro(e,dl){const v=K.clamp(parseFloat(vals(e)[e._fx.s])||0);if(v)return;flow(e,'o',1,900,()=>{},{from:0,dl});flow(e,'v',0,1700,()=>this.paint(e),{from:1,dl,ease:E.land})}};

/* pixel: Bild wird verpixelt oder scharf (Anonymität, Auflösung, Überwachung, digital). Erstes Kind = <img>.
   data-v="32|1" = Größe der Pixel in Bildschirm-Pixeln (1 = scharf, sonst auf 2, 4, 8, 16, 32, 64 gerundet). Feste Breite und Höhe.
   Zwischengrößen blenden zwischen zwei Rastern über (jedes halb so grob wie das vorige), so springt das Raster nicht hin und her */
R.pixel={
mount(e){e.classList.add('fx-pixel');const img=e.querySelector('img'),W=px(e,'width',800),H=px(e,'height',500),c=copy(el('canvas'));c.width=W;c.height=H;e.appendChild(c);e._c=c;e._img=img;e._m={};flow(e,'l',this.l(e,0),0,()=>{});
  const go=()=>{e._m={};this.paint(e,e._flow.l.x[0])};img.complete?go():img.addEventListener('load',go,{once:true})},
l:(e,s)=>Math.round(Math.log2(Math.max(1,parseFloat(vals(e)[s])||1))),
/* Raster mit 2^n Pixeln je Kästchen: Mittelwerte durch schrittweises Halbieren (sauberer als einmal stark verkleinern) */
mos(e,n){if(e._m[n])return e._m[n];const c=e._c,img=e._img,b=2**n,w=Math.max(1,Math.round(c.width/b)),h=Math.max(1,Math.round(c.height/b)),t=document.createElement('canvas');t.width=w;t.height=h;const g=t.getContext('2d');g.imageSmoothingQuality='high';
  if(n<=1){const r=Math.max(c.width/img.naturalWidth,c.height/img.naturalHeight),sw=c.width/r,sh=c.height/r;g.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,0,0,w,h)}else g.drawImage(this.mos(e,n-1),0,0,w,h);return e._m[n]=t},
paint(e,l){const c=e._c,g=c.getContext('2d'),img=e._img;if(!img.complete||!img.naturalWidth)return;l=Math.max(0,l);const a=Math.floor(l),f=l-a,dr=(n,o)=>{if(o<=0||n<1)return;g.globalAlpha=o;g.drawImage(this.mos(e,n),0,0,c.width,c.height)};
  g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);dr(a,1);dr(a+1,f);g.globalAlpha=1},
set(e,s,an){flow(e,'l',this.l(e,s),an?1600:0,x=>this.paint(e,x[0]),{ease:E.move})}};

/* ================= ABLAUF ================= */

/* signal: laufende Kurve wie auf einem Monitor (Herzschlag, Puls, Signal, Börse, Erdbeben). data-kind = ecg | sine | noise.
   data-v="60|130|0" = Schläge (oder Wellen) pro Minute, 0 = Nulllinie; optional Ausschlag: "60,1.4". Feste Breite und Höhe.
   Wie ein Papierstreifen: Rechts kommt der neue Wert dazu, alles Ältere wandert unverändert nach links. Ein neues Tempo gilt also ab dem Klick, die Kurve davor bleibt stehen */
R.signal={
mount(e){e.classList.add('fx-signal');const W=px(e,'width',700),H=px(e,'height',180),s=copy(sv('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'none'}));const p=sv('path',{});s.appendChild(p);e.appendChild(s);e._p=p;e._W=W;e._H=H;
  const n=e._n=Math.ceil(W/3);e._dt=4/n;this.fill(e,0);whenIn(e,()=>{if(!reduced)this.loop(e)})},
v(e,s){const[r,a]=nums(vals(e)[s]);return[r||0,r?isNaN(a)?1:a:0]},
y(kind,ph){if(kind==='sine')return Math.sin(ph*K.TAU);if(kind==='noise'){const x=ph*6;return(Math.sin(x*1.7)*.5+Math.sin(x*3.1+1)*.3+Math.sin(x*7.3+2)*.2)}
  const p=((ph%1)+1)%1,G=(m,w)=>Math.exp(-(((p-m)/w)**2));return-.12*G(.08,.025)+G(.2,.012)-.32*G(.24,.014)+.2*G(.45,.05)},
/* Streifen mit Zustand s vollschreiben (Vorschau und erster Stand) */
fill(e,s){const[r,a]=this.v(e,s),k=e.dataset.kind||'ecg',n=e._n;flow(e,'v',[r,a],0,()=>{});e._ph=0;e._ac=0;e._b=Array.from({length:n+2},(_,i)=>this.y(k,(i-n-1)*e._dt*r/60)*a);this.paint(e)},
paint(e){const{_W:W,_H:H,_n:n,_b:b}=e,dx=W/n,off=e._ac/e._dt;let d='';for(let i=0;i<b.length;i++){const x=(i-off)*dx;if(x<-dx||x>W+dx)continue;d+=(d?'L':'M')+K.clamp(x,0,W).toFixed(1)+' '+(H/2-b[i]*H*.42*K.clamp(x/W*8)).toFixed(1)}e._p.setAttribute('d',d)},
loop(e){if(e._loop)return;e._loop=1;const k=e.dataset.kind||'ecg';MO.add((now,dt)=>{if(!e.isConnected){e._loop=0;return false}e._ac+=dt/1000;while(e._ac>=e._dt){e._ac-=e._dt;const[r,a]=e._flow.v.x;e._ph+=e._dt*r/60;e._b.shift();e._b.push(this.y(k,e._ph)*a)}this.paint(e)},true)},
set(e,s,an){if(!an){this.fill(e,s);return}flow(e,'v',this.v(e,s),700,()=>{},{ease:E.move})}};

/* route: Weg zeichnet sich mit einem wandernden Punkt (Reise, Handelsroute, Ablauf auf einer Karte).
   <svg data-fx="route" data-v="0|.4|1" viewBox="0 0 1920 1080" style="left:0;top:0;width:1920px;height:1080px"><path d="…"/></svg> */
R.route={
mount(e){e.classList.add('fx-route');const p=e.querySelector('path');p.setAttribute('pathLength','1');p.classList.add('fx-rt-p');
  const bg=p.cloneNode();bg.setAttribute('class','fx-rt-bg');p.before(bg);e._p=p;e._dot=sv('circle',{r:12,class:'fx-rt-dot'});e.appendChild(e._dot);flow(e,'f',K.clamp(parseFloat(vals(e)[0])||0),0,()=>{});whenIn(e,()=>this.paint(e,e._flow.f.x[0]))},
paint(e,f){const p=e._p;f=K.clamp(f);pen(p,f);let L=0;try{L=p.getTotalLength()}catch(_){}if(!L)return;const q=p.getPointAtLength(f*L);e._dot.setAttribute('cx',q.x);e._dot.setAttribute('cy',q.y);e._dot.style.opacity=K.clamp(f*40).toFixed(3)},
set(e,s,an){const to=K.clamp(parseFloat(vals(e)[s])||0);flow(e,'f',to,an?1400+Math.abs(to-e._flow.f.x[0])*1800:0,x=>this.paint(e,x[0]),{ease:E.move})}};

/* fan: Kartenstapel fächert sich auf (Beispiele, Kategorien, Optionen). Kinder = Karten mit fester Breite und Höhe.
   data-v="stack|fan|row" (Stapel, Fächer, Reihe). Behälter mit fester Breite und Höhe, Karten unten mittig */
R.fan={
mount(e){e.classList.add('fx-fan');this.set(e,0,false)},
set(e,s,an){const C=kids(e),n=C.length,W=px(e,'width',1200),mode=(vals(e)[s]||'stack').trim(),cw=px(C[0],'width',260),gap=+(e.dataset.gap||36),r=K.rng(n*5+2);
  C.forEach((c,i)=>{const m=i-(n-1)/2;let t;if(mode==='fan')t=[m*cw*.42,m*m*10,m*9];else if(mode==='row')t=[m*(cw+gap),0,0];else t=[(r()-.5)*10,-i*5,(r()-.5)*6];c.style.zIndex=i;
    flow(c,'p',t,an?1150:0,x=>{c.style.transform=`translateX(-50%) translate(${x[0].toFixed(2)}px,${x[1].toFixed(2)}px) rotate(${x[2].toFixed(3)}deg)`},{dl:(mode==='stack'?n-1-i:i)*55,ease:E.move})})}};
})();
