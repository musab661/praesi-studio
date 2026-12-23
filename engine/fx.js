/* ===== Effekte auf der Folie (HTML): Schreibmaschine, Fallblatt-Anzeige, Zählwerk, Buchstaben-Umbau, Karte, Spotlight =====
   <p data-fx="type" data-in="300" data-v="Erst das|Dann das">: data-v = Zustände, getrennt mit |.
   Zustand 0 gilt, sobald das Element sichtbar ist, jeder weitere kommt mit einem Klick (ab dem Klick, an dem es erscheint).
   Eigene Klicks: data-at="1,3" (ab Klick 1 Zustand 1, ab Klick 3 Zustand 2). Mit data-in läuft beim Erscheinen eine Einleitung
   (Schreibmaschine tippt, Fallblätter klappern, Zählwerk rollt von 0). Im Ruhezustand ist alles schlichtes HTML
   (so sehen Vorschau, PDF und Prüfung den echten Text).
   Bewegt wird nur mit flow (common.js): Jeder Effekt besteht aus ein paar Zahlen und einer Funktion, die sie zeichnet. Dadurch läuft er vorwärts wie rückwärts
   und macht bei schnellem Klicken vom sichtbaren Stand aus weiter. */
const FX=(()=>{const R={};
const vals=e=>e._fxv||(e._fxv=e.dataset.v!==undefined?e.dataset.v.split('|'):[e.textContent.trim()]);
const count=e=>R[e.dataset.fx].count?R[e.dataset.fx].count(e):vals(e).length;
function stateOf(e,k){if(e.dataset.at)return e.dataset.at.split(/[\s,]+/).filter(Boolean).map(Number).filter(a=>k>=a).length;
  const host=e.parentElement&&e.parentElement.closest('[data-step]'),base=host?+host.dataset.step:0;return Math.max(0,Math.min(count(e)-1,k-base))}
const all=sec=>[...sec.querySelectorAll('[data-fx]')].filter(e=>R[e.dataset.fx]);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const copy=el=>{el.setAttribute('data-fx-copy','');el.setAttribute('aria-hidden','true');return el};
const span=(cls,t)=>{const x=document.createElement('span');x.className=cls;if(t!==undefined)x.textContent=t;return x};
const mod=(a,n)=>((a%n)+n)%n;
/* Zeitkurven: move = Lage und Größe, roll = Zählwerk (zügig los, lang ausrollend), out = Ausblenden */
const E={move:K.bez(.45,0,.15,1),roll:K.bez(.32,.02,.12,1),out:K.bez(.4,0,.7,1),land:K.bez(.2,.7,.2,1)};

/* Ohne Endsprung: Der echte Text steht schon während der Animation an seinem fertigen Platz (unsichtbar), die Animation läuft in einer
   Ebene darüber, gebaut aus den gemessenen Plätzen der Zeichen IM durchgehenden Text. Am Ende verschwindet nur die Ebene.
   Früher wurde am Ende der Text aus einzelnen <span> durch normalen Text ersetzt. Safari setzt Zeichen in eigenen <span> aber anders
   als im durchgehenden Text (Abstände, Kerning, Zeilenhöhe), deshalb rutschte auf dem iPad nach jeder Animation alles ein Stück. */
const rg=document.createRange();
const rectAt=(n,a,b)=>{rg.setStart(n,a);rg.setEnd(n,b);return[...rg.getClientRects()].find(q=>q.width>.1)||rg.getBoundingClientRect()};
/* Genaue Plätze von Textteilen, L = [{n: Textknoten, a, b}] in Lesereihenfolge. Safari rundet die Lage einzelner Zeichen im Text auf ganze Pixel: Alles, was dort landete,
   rutschte am Ende um bis zu 1 Pixel an seinen echten Platz. Deshalb zwei Messungen: der Zeilenanfang über einen Kasten um die ganze Zeile (nicht gerundet) und die
   Abstände in der Zeile als Mittel aus unsichtbaren Kopien, die je 1/16 Pixel weiter rechts beginnen (so hebt sich die Rundung auf; bei langem Text weniger Kopien) */
/* static: Kinder von [data-step] sind sonst absolut gesetzt, dann hätte die Zeile eine andere Höhe */
const LN=()=>{const x=document.createElement('fx-ln');x.style.position='static';return x};
function place(L){const SHIFTS=L.length>90?4:L.length>40?8:16,R=L.map(q=>rectAt(q.n,q.a,q.b)),G=[];let g=null;
  L.forEach((q,i)=>{const r=R[i];if(!(r.width>.1))return;if(!g||g.n!==q.n||Math.abs(r.top-g.top)>r.height*.4)G.push(g={n:q.n,top:r.top,a:q.a,b:q.b,i:[]});g.b=Math.max(g.b,q.b);g.i.push(i)});
  if(!G.length)return R;
  const N=[...new Set(G.map(q=>q.n))].map(n=>{const ls=G.filter(q=>q.n===n),t=n.data,w=[];let p=0;
    ls.forEach((q,j)=>{const z=j+1<ls.length?ls[j+1].a:t.length;if(q.a>p)w.push(document.createTextNode(t.slice(p,q.a)));q.box=LN();q.box.textContent=t.slice(q.a,z);w.push(q.box);p=z;
      q.cp=Array.from({length:SHIFTS},(_,m)=>{const c=span('fx-gl',t.slice(q.a,q.b));c.style.cssText='left:0;top:0;visibility:hidden;text-indent:'+m/SHIFTS+'px';return c})});
    /* Steht der Text direkt in einem flex- oder grid-Kasten, wäre jede Zeile ein eigener Kasten mit anderer Höhe. Ein gemeinsamer Block hält die Lage wie im Original */
    let bl=null;if(/flex|grid/.test(getComputedStyle(n.parentNode).display)){bl=LN();bl.style.cssText='position:static;display:block;min-width:auto';n.replaceWith(bl);bl.append(...w)}else n.replaceWith(...w);
    ls.forEach(q=>q.box.parentNode.append(...q.cp));return[n,w,ls,bl]});
  G.forEach(q=>{const B=[...q.box.getClientRects()].filter(r=>r.width>.1),X=new Map(),len=q.b-q.a,at=p=>{if(!X.has(p))X.set(p,q.cp.reduce((m,c)=>{const r=p<len?rectAt(c.firstChild,p,p+1):rectAt(c.firstChild,p-1,p);return m+(p<len?r.left:r.right)},0)/SHIFTS+(p&&p<len?bias:0));return X.get(p)};
    /* Abgerundet wird immer nach links: im Mittel fehlt ein halber Schritt */
    const w0=q.cp[0].getBoundingClientRect(),lf=c=>rectAt(c.firstChild,0,1).left,bias=lf(q.cp[SHIFTS-1])-lf(q.cp[0])<.001*w0.height?w0.width/Math.max(1,q.cp[0].offsetWidth)/SHIFTS/2:0;
    if(B.length!==1)return;const b=B[0],x0=at(0);q.i.forEach(i=>{const x=b.left+at(L[i].a-q.a)-x0,x2=b.left+at(L[i].b-q.a)-x0;R[i]={left:x,right:x2,width:Math.max(.2,x2-x),top:b.top,height:b.height,bottom:b.bottom}})});
  N.forEach(([n,w,ls,bl])=>{(bl||w[0]).before(n);if(bl)bl.remove();w.forEach(x=>x.remove());ls.forEach(q=>q.cp.forEach(c=>c.remove()))});return R}
/* Rechteck (Bildschirm) jedes Teils von t im echten Text; parts = Zeichen (Standard) oder z. B. Wörter mit Leerraum */
const glyphs=(e,t,parts)=>{e.textContent=t;const n=e.firstChild,out=[];let i=0;for(const c of parts||[...t]){out.push({c,a:i,b:i+=c.length})}if(!n)return out.map(q=>({c:q.c,r:null}));
  const R=place(out.map(q=>({n,a:q.a,b:q.b})));return out.map((q,j)=>({c:q.c,r:q.c.length?R[j]:null}))};
/* Chrome setzt ein Element mit eigener Ebene (will-change: transform) auf ganze Pixel und verliert dabei den Bruchteil seiner Lage. Buchstaben flogen dort bis zu 1 Pixel neben ihrem Platz
   und rutschten erst am Ende hinein. whole beginnt die Ebene deshalb auf einem ganzen Bühnen-Pixel, der Bruchteil steckt als Innenabstand darin.
   o0 = stagePos des Elternkastens. inner(fx,fy) nimmt den Bruchteil, wenn ein Innenabstand nichts bewegt */
const stagePos=(e,r,k)=>{const b=e.closest('.stage'),q=b&&b.getBoundingClientRect();let x=q?(r.left-q.left)/k:0,y=q?(r.top-q.top)/k:0;
  for(let p=e;p&&p!==b;p=p.parentElement){const t=p.style&&p.style.translate;if(t){const[a,c]=t.split(' ');x-=parseFloat(a)||0;y-=parseFloat(c)||0}}return[x,y]};
const whole=(el,x,y,o0,inner)=>{const i=Math.floor(o0[0]+x+.004)-o0[0],j=Math.floor(o0[1]+y+.004)-o0[1],f=q=>Math.max(0,q).toFixed(3)+'px';el.style.left=i.toFixed(3)+'px';el.style.top=j.toFixed(3)+'px';
  inner?inner(f(x-i),f(y-j)):el.style.padding=f(y-j)+' 0 0 '+f(x-i)};
/* Echten Text verstecken, Ebene darüber anlegen. pos(r) = Platz eines gemessenen Rechtecks in der Ebene (Bühnen-Pixel),
   put(el,x,y) = Element so setzen, dass sein Text genau dort steht (misst einmal, wo die Schrift in einem Kasten sitzt) */
const ghost=e=>{let H=e._gh;if(!H){const cs=getComputedStyle(e);H=e._gh={stat:cs.position==='static',ts:cs.textShadow};if(H.stat)e.style.position='relative'}
  const lay=H.lay=copy(span('fx-lay fx-glay'));if(H.ts&&H.ts!=='none')lay.style.textShadow=H.ts;e.appendChild(lay);e.classList.add('fx-ghost');
  const b=e.getBoundingClientRect(),bn=e.closest('.stage'),k=(b.width&&e.offsetWidth?b.width/e.offsetWidth:0)||(b.height&&e.offsetHeight?b.height/e.offsetHeight:0)||(bn&&bn.getBoundingClientRect().width/1920)||1,o=lay.getBoundingClientRect();
  const pr=span('fx-gl'),pl=LN();pl.textContent='H';pr.appendChild(pl);lay.appendChild(pr);const q=pl.getBoundingClientRect(),dx=(q.left-o.left)/k,dy=(q.top-o.top)/k,o0=stagePos(e,o,k);pr.remove();
  return{lay,k,o,dx,dy,o0,pos:r=>[(r.left-o.left)/k,(r.top-o.top)/k],put(el,x,y){whole(el,x-dx,y-dy,o0);return el},
    done(){lay.remove();if(e._gh===H&&H.lay===lay){e.classList.remove('fx-ghost');if(H.stat&&!e._al)e.style.position='';e._gh=null}}}};
const shown=G=>G.some(g=>g.r&&g.r.width>.1);
/* Laufende Ebene eines Elements (e._sc): L = Ebene, it = Teile darin. open legt sie an und nimmt die Teile einer noch laufenden an ihrem sichtbaren Platz mit */
const clear=e=>{if(e._sc){e._sc.L.done();e._sc=null}flowStop(e)};
const shift=(el,key,dx,dy)=>{const s=el._flow&&el._flow[key];if(s){s.x[0]+=dx;s.x[1]+=dy}};
const open=(e,r0,it)=>{const L=ghost(e),S=e._sc={L,it:it||[]};if(it){const dx=(r0.left-L.o.left)/L.k,dy=(r0.top-L.o.top)/L.k;it.forEach(q=>{shift(q.el,'p',dx,dy);L.lay.appendChild(q.el)})}return S};
const close=(e,S,ms)=>MO.after(ms,()=>{if(e._sc===S)clear(e)});

/* Eigene Breite einzelner Zeichen (ohne Unterschneidung zum Nachbarn), in Bühnen-Pixeln */
const widths=(L,cs)=>{const m=new Map([...new Set(cs)].map(c=>[c,L.lay.appendChild(span('fx-gl',c))]));for(const[c,el]of m)m.set(c,[el,el.getBoundingClientRect().width/L.k]);for(const[c,[el,w]]of m){el.remove();m.set(c,w)}return m};

/* Zahl, die zählt: Jede Ziffer hat ihren festen Platz (von rechts gezählt). Sonst wackelt beim Zählen alles, was daneben steht (z. B. das %), denn eine 1 ist schmaler als eine 8.
   full(v) = Text zu einem Wert, end = Endwert, pre = fester Text davor. Mit from (Startwert) wandern die Plätze während des Zählens weich von der Lage der ersten zur Lage der letzten Zahl:
   für mittig gesetzte Zahlen, deren Länge sich ändert (100 % → 12 %). Läuft schon eine Zählung, geht es von den sichtbaren Plätzen aus weiter.
   show(v) zeigt einen Wert, done() legt den echten Text frei */
function tally(e,full,end,pre,from){const S0=e._sc,was=S0&&S0.C?S0.C.map(c=>{const r=c&&c.getBoundingClientRect();return r&&r.left+r.width/2}):null,n=[...pre].length;clear(e);
  const t1=[...full(end)],t0=from===undefined?t1:[...full(from)],A=from===undefined?null:glyphs(e,t0.join('')),B=glyphs(e,t1.join(''));if(!shown(B))return null;
  const N=Math.max(t0.length,t1.length),L=ghost(e),wd=widths(L,[...t0,...t1]),S=e._sc={L,it:[]},mid=(G,k,len)=>{const g=G&&G[k<n?k:len-N+k];return g&&g.r&&g.c.trim()&&(k<n||len-N+k>=n)?[L.pos(g.r)[0]+wd.get(g.c)/2,L.pos(g.r)[1],wd.get(g.c)]:null};
  let d=0,y=0;const P=Array.from({length:N},(_,q)=>N-1-q).map(k=>{const b=mid(B,k,t1.length),a=mid(A,k,t0.length),z=was&&was[was.length-N+k];let x0=z?(z-L.o.left)/L.k:a?a[0]:null;const x1=b?b[0]:x0===null?null:x0-d;if(x1===null)return null;
    if(x0===null)x0=x1+(A||was?d:0);else d=x0-x1;y=b?b[1]:y;return{k,x0,x1,y,w:(b||a||[0,0,20])[2]}}).reverse();
  S.C=P.map(q=>{if(!q)return null;const c=span('fx-l fx-sc','');c.style.width=q.w+'px';L.put(c,q.x1-q.w/2,q.y);L.lay.appendChild(c);return c});
  return{show(v){if(e._sc!==S)return;const x=[...full(v)],m=from===undefined||from===end?1:K.clamp((v-from)/(end-from));
      S.C.forEach((c,k)=>{if(!c)return;const j=k<n?k:x.length-N+k,t=k<n||j>=n?x[j]||'':'';if(c.textContent!==t)c.textContent=t;const u=(P[k].x0-P[k].x1)*(1-m);if(c._u!==u){c._u=u;c.style.transform=u?`translateX(${u.toFixed(2)}px)`:''}})},done(){if(e._sc===S)clear(e)}}}

/* Text zu Text umbauen: Gleiche Teile (Zeichen oder Wörter) wandern, neue lösen sich vom nächstgelegenen ab, überzählige fallen weg.
   o: split(text) = Zerlegung in Wörter, lift(dx) = Höhe des Bogens, dur, gap = Versatz pro Teil, drop, small */
/* Ein Teil liegt im Layout schon an seinem Ziel (at), transform ist nur der Abstand dorthin. Am Ende steht er damit auf genau denselben Bruchteilen von Pixeln wie der echte Text */
const at=(L,el,x,y)=>{L.put(el,x,y);el._at=[x,y];const s=el._flow&&el._flow.p;if(s&&el._pp)el._pp(s.x)};
const paintP=el=>el._pp=x=>{const[u,v]=el._at;el.style.transform=`translate(${(x[0]-u).toFixed(2)}px,${(x[1]-v).toFixed(2)}px)`+(x.length>3?` scale(${Math.max(0,x[3]).toFixed(4)})`:'');if(x.length>2)el.style.opacity=K.clamp(x[2]).toFixed(3)};
function retext(e,from,to,o){const S0=e._sc,r0=S0&&S0.L.lay.getBoundingClientRect(),A0=S0?null:glyphs(e,from,o.split&&o.split(from)),B0=glyphs(e,to,o.split&&o.split(to));
  if(!shown(S0?B0:A0.concat(B0))){clear(e);e.textContent=to;return}
  const S=open(e,r0,S0&&S0.it),L=S.L,real=g=>g.r&&g.c.trim();
  const mk=(c,x,y,v,z)=>{const el=span('fx-l',c);at(L,el,x,y);L.lay.appendChild(el);flow(el,'p',[x,y,v,z],0,paintP(el));return{c,el}};
  if(A0)S.it=A0.map((g,i)=>real(g)&&Object.assign(mk(g.c,...L.pos(g.r),1,1),{u:i/A0.length})).filter(Boolean);
  const old=S.it,used=new Set(),pos=q=>q.el._flow.p.x,go=(q,t,dur,p)=>{if(t[2]>=1)at(L,q.el,t[0],t[1]);flow(q.el,'p',t,dur,paintP(q.el),p)},out=[],B=B0.map((g,j)=>({c:g.c,j,u:j/B0.length,ok:real(g),p:g.r?L.pos(g.r):[0,0]})).filter(q=>q.ok);
  const find=(b,same)=>{let h=null,bd=1e9;old.forEach(q=>{if(used.has(q)||!same(q.c,b.c))return;const d=Math.abs(q.u-b.u)+(q.gone?.6:0);if(d<bd){bd=d;h=q}});if(h)used.add(h);return h};
  B.forEach(b=>{b.q=find(b,(x,y)=>x===y)});B.forEach(b=>{if(!b.q)b.alt=find(b,(x,y)=>x.toLowerCase()===y.toLowerCase())});
  const src=B.filter(b=>b.q||b.alt).map(b=>[b.p,pos(b.q||b.alt).slice()]),near=b=>{let h=null,bd=1e9;src.forEach(([p,a])=>{const d=Math.hypot(p[0]-b.p[0],p[1]-b.p[1]);if(d<bd){bd=d;h=a}});return h};
  B.forEach((b,n)=>{const dl=n*o.gap,arc=a=>{const h=o.lift(b.p[0]-a[0],b.p[1]-a[1]);return p=>[0,-h*Math.sin(Math.PI*p),0,0]};let q=b.q;
    if(q){const a=pos(q);go(q,[...b.p,1,1],o.dur,{dl,ease:E.move,add:arc(a)})}
    else if(b.alt){const a=pos(b.alt).slice();q=mk(b.c,a[0],a[1],0,1);go(q,[...b.p,1,1],o.dur,{dl,ease:E.move,add:arc(a)});go(b.alt,[...b.p,0,1],o.dur,{dl,ease:E.move,add:arc(a)});b.alt.gone=true;out.push(b.alt)}
    else{const a=near(b)||b.p;q=mk(b.c,a[0],a[1],0,o.small);go(q,[...b.p,1,1],o.dur*.9,{dl:dl+200,ease:E.land})}
    q.u=b.u;q.gone=false;out.push(q)});
  old.forEach(q=>{if(used.has(q))return;q.gone=true;out.push(q);const a=pos(q);go(q,[a[0],a[1]+o.drop,0,o.small+.3],520,{ease:E.out})});
  S.it=out;close(e,S,o.dur+B.length*o.gap+280)}

/* Buchstaben fliegen von einer Überschrift zur nächsten Folie (morph in common.js, wenn beide data-id und data-fly haben): Gleiche Buchstaben werden wiederverwendet, übrige
   verschmelzen mit dem nächstgelegenen, fehlende spalten sich ab. Nichts erscheint aus dem Nichts. o = alte, e = neue Überschrift, verschiedene Größe, Lage und Farbe sind erlaubt */
const letters=e=>{const N=[];(function walk(n){for(const c of n.childNodes){if(c.nodeType===3)N.push(c);else if(c.nodeType===1&&!c.hasAttribute('data-fx-copy'))walk(c)}})(e);
  const G=N.flatMap(n=>{const c=getComputedStyle(n.parentNode).color;let i=0;return[...n.data].map(ch=>({c:ch,n,a:i,b:i+=ch.length,col:c}))}).filter(g=>g.c.trim()),R=G.length?place(G):[];return G.map((g,i)=>({c:g.c,col:g.col,r:R[i]})).filter(g=>g.r&&g.r.width>.1)};
/* Fliegen sie noch, geht es von ihrem sichtbaren Platz aus weiter: auch die, die gerade verschwinden, und halb eingeblendete */
function fly(o,e,op){const rg=document.createRange(),all=o._sc&&o._sc.fly?o._sc.it.map(q=>{rg.selectNodeContents(q.el);return{c:q.c,col:getComputedStyle(q.el).color,r:rg.getBoundingClientRect(),o:K.clamp(q.el._flow.p.x[3]),gone:q.gone}}).filter(q=>q.r.width>.1):letters(o),A=all.filter(q=>!q.gone);if(op<1)all.forEach(q=>{q.o=(q.o??1)*op});clear(e);const B=letters(e);if(!A.length||!B.length)return false;
  const L=ghost(e),S=e._sc={L,it:[],fly:true},mid=r=>{const[x,y]=L.pos(r);return[x+r.width/L.k/2,y+r.height/L.k/2]},used=new Set(),D=1150,gap=Math.min(26,420/B.length),pr=L.lay.appendChild(span('fx-l','H')),W=widths(L,[...all,...B].map(q=>q.c));rg.selectNodeContents(pr);const hN=rg.getBoundingClientRect().height||B[0].r.height;pr.remove();
  /* Alle Buchstaben haben die Schriftgröße der neuen Überschrift, alte und kleinere (Einheit neben einer Zahl) werden dafür skaliert */
  const go=(g,from,to,dl,at,gone)=>{const el=span('fx-l',g.c),w=W.get(g.c),ctr=r=>{const[x,y]=L.pos(r);return[x+w*r.height/hN/2,y+r.height/L.k/2]},c1=ctr(at.r);L.put(el,c1[0]-w/2,c1[1]-hN/L.k/2);el.style.transformOrigin='50% 50%';L.lay.appendChild(el);const a=ctr(from.r),b=ctr(to.r),sa=from.r.height/hN,sb=to.r.height/hN,d=Math.hypot(b[0]-a[0],b[1]-a[1]),up=Math.min(70,d*.16);
    flow(el,'p',[...b,sb,gone?0:1,1],D,q=>{el.style.transform=`translate(${(q[0]-c1[0]).toFixed(2)}px,${(q[1]-c1[1]).toFixed(2)}px) scale(${Math.max(0,q[2]).toFixed(4)})`;el.style.opacity=K.clamp(q[3]).toFixed(3);const k=K.clamp(q[4]);el.style.color=k>=1||from.col===to.col?to.col:`color-mix(in srgb,${to.col} ${(k*100).toFixed(1)}%,${from.col})`},
      {from:[...a,sa,from.o??1,0],dl,ease:E.move,add:p=>[0,-up*Math.sin(Math.PI*p),0,0,0]});S.it.push({c:g.c,el,gone})};
  const find=(b,j,same)=>{let h=null,bd=1e9;A.forEach((q,i)=>{if(used.has(q)||!same(q.c,b.c))return;const d=Math.abs(i/A.length-j/B.length);if(d<bd){bd=d;h=q}});if(h)used.add(h);return h},near=(r,X)=>{const c=mid(r);let h=X[0],bd=1e18;X.forEach(q=>{const m=mid(q.r),d=(m[0]-c[0])**2+(m[1]-c[1])**2;if(d<bd){bd=d;h=q}});return h};
  B.forEach((b,j)=>{b.q=find(b,j,(x,y)=>x===y)});B.forEach((b,j)=>{if(!b.q)b.alt=find(b,j,(x,y)=>x.toLowerCase()===y.toLowerCase())});
  B.forEach((b,j)=>{const dl=j*gap;if(b.q)go(b,b.q,b,dl,b);else{const a=b.alt||near(b.r,A);if(b.alt)go(b.alt,b.alt,b,dl,b.alt,true);go(b,{...a,o:0},b,dl,b)}});
  A.forEach((a,i)=>{if(!used.has(a))go(a,a,near(a.r,B),i*gap*.5,a,true)});all.forEach(a=>{if(a.gone&&a.o>.02)go(a,a,near(a.r,B),0,a,true)});close(e,S,D+B.length*gap+120);return true}

/* ---------- type: Schreibmaschine. data-mode="strike": Altes wird durchgestrichen statt gelöscht ----------
   Der Text steht von Anfang an in seiner fertigen Lage (keine wandernde Mitte, keine Wörter, die beim Tippen in die nächste Zeile springen), sichtbar werden nur
   die schon getippten Zeichen. Zustand: Fassung j, getippte Zeichen n und Strich k je Abschnitt. step() macht von jedem Stand aus den nächsten Schritt zum Ziel. */
R.type={
mount(e){e.classList.add('fx-type');this.rest(e,0)},
strike:e=>e.dataset.mode==='strike',
html(e,s){const v=vals(e);e.innerHTML=this.strike(e)?v.slice(0,s).map(t=>`<s class="fx-struck">${esc(t)}</s> `).join('')+esc(v[s]):esc(v[s])},
rest(e,s){clear(e);if(e._ty){e._ty.on=false;e._ty=null}this.html(e,s)},
set(e,s,an,was){if(!an){this.rest(e,s);return}this.go(e,s,was,0)},
intro(e,dl){this.go(e,e._fx.s,-1,dl)},
go(e,s,was,dl){const v=vals(e),st=this.strike(e);let T=e._ty;if(st&&was<0&&s>0){this.rest(e,s);return}
  if(!T){T=e._ty={on:true,st,seg:v.map((t,j)=>({t:[...t],n:was>=0&&(st?j<=was:j===was)?[...t].length:0,k:st&&j<was?1:0})),it:new Map(),j:-1,wait:dl,rnd:K.rng(v[s].length*31+7),out:1};if(!this.lay(e,T,was>=0?was:s,true)){e._ty=null;this.rest(e,s);return}
    MO.add((now,dt)=>{if(!T.on||!e.isConnected)return false;this.step(e,T,dt)})}
  T.s=s;T.wait=Math.min(T.wait,was>=0?0:dl);T.out=1;T.hold=false},
/* Fassung j setzen: Plätze aller Zeichen messen, schon sichtbare Zeichen gleiten an ihren neuen Platz */
lay(e,T,j,first){const r0=T.L&&T.L.lay.getBoundingClientRect(),old=T.it;this.html(e,j);const G=[];let sg=T.st?0:j;
  [...e.childNodes].forEach(nd=>{const tx=nd.nodeType===3?nd:nd.firstChild;if(!tx)return;if(T.st&&nd.nodeType===3&&nd!==e.lastChild)return;let i=T.st&&nd.nodeType===3&&j>0?1:0,n=0;for(const c of tx.data.slice(i)){G.push({c,sg,n:n++,tx,a:i,b:i+=c.length})}sg++});place(G.map(q=>({n:q.tx,a:q.a,b:q.b}))).forEach((r,i)=>{G[i].r=r});
  const bars=T.st?[...e.querySelectorAll('.fx-struck')].map(x=>[...x.getClientRects()]):[];if(!shown(G)&&G.length){T.on=false;return false}
  const L=T.L=ghost(e);e._sc={L,it:[]};T.j=j;T.it=new Map();if(r0){T.dx=(r0.left-L.o.left)/L.k;T.dy=(r0.top-L.o.top)/L.k}
  G.forEach(g=>{const key=(T.st?g.sg:0)+':'+g.n,[x,y]=L.pos(g.r),h=g.r.height/L.k;let q=old.get(key);if(!q||q.c!==g.c||!q.vis){q={c:g.c,el:span('fx-l',g.c)};at(L,q.el,x,y);L.lay.appendChild(q.el);flow(q.el,'p',[x,y],0,paintP(q.el))}
    else{shift(q.el,'p',T.dx,T.dy);L.lay.appendChild(q.el);at(L,q.el,x,y);flow(q.el,'p',[x,y],first?0:420,paintP(q.el),{ease:E.move})}q.sg=T.st?g.sg:j;q.n=g.n;q.w=g.r.width/L.k;q.h=h;T.it.set(key,q)});
  T.bars=bars.map((rs,i)=>rs.map(r=>{const b=copy(span('fx-bar')),[x,y]=L.pos(r),h=r.height/L.k,t=parseFloat(getComputedStyle(e).fontSize)*.07;Object.assign(b.style,{left:x+'px',top:y+(h-t)*.58+'px',width:r.width/L.k+'px',height:t+'px'});L.lay.appendChild(b);return{b,w:r.width}}));
  T.car=span('fx-caret');L.lay.appendChild(T.car);this.paint(e,T);return true},
paint(e,T){let last=null;T.it.forEach(q=>{const s=T.seg[q.sg];q.vis=q.n<s.n;q.el.style.visibility=q.vis?'visible':'hidden';q.el.style.opacity=1-.5*s.k;if(q.vis&&(!last||q.sg>last.sg||q.sg===last.sg&&q.n>last.n))last=q});
  T.bars.forEach((B,i)=>{const s=T.seg[i];let f=s.k*B.reduce((a,b)=>a+b.w,0);B.forEach(b=>{b.b.style.transform=`scaleX(${K.clamp(f/b.w).toFixed(4)})`;b.b.style.opacity=1-.5*s.k;f-=b.w})});
  const q=last||T.it.values().next().value;if(q){const[x,y]=q.el._flow.p.x;T.car.style.transform=`translate(${(x+(last?q.w:0)).toFixed(2)}px,${y.toFixed(2)}px)`;T.car.style.height=q.h*.86+'px'}
  /* Schreibmarke: steht beim Tippen, blinkt in Pausen weich */
  const b=(T.bt||0)%1060,k=b<530?1:b<650?1-(b-530)/120:b<940?0:(b-940)/120;T.car.style.opacity=(T.out*k).toFixed(3)},
step(e,T,dt){const S=T.seg,s=T.s,sp=+(e.dataset.speed||16);T.wait-=dt;T.bt=(T.bt||0)+dt;this.paint(e,T);if(T.wait>0)return;
  const del=g=>{T.bt=0;g.n--;T.wait+=1000/(sp*2.4)},add=g=>{T.bt=0;const ch=g.t[g.n++];T.wait+=1000/sp*(.55+T.rnd()*.9)*(/[.,:;!?–]/.test(ch)?5:ch===' '?1.6:1)};
  if(T.st){let hi=S.length-1;while(hi>0&&!S[hi].n)hi--;
    if(hi>s)return del(S[hi]);if(T.j!==s)return this.lay(e,T,s);
    for(let j=0;j<=s;j++){const g=S[j];if(j===s&&g.k>0){g.k=Math.max(0,g.k-dt/350);T.wait=0;return}if(g.n<g.t.length)return add(g);if(j<s&&g.k<1){g.k=Math.min(1,g.k+dt/600);T.wait=0;return}}}
  else{const a=S[T.j],b=S[s];if(T.j!==s){let p=0;while(p<a.t.length&&p<b.t.length&&a.t[p]===b.t[p])p++;if(a.n>p)return del(a);b.n=a.n;this.lay(e,T,s);a.n=0;T.wait=60;return}
    if(b.n<b.t.length)return add(b)}
  /* fertig: Schreibmarke bleibt kurz stehen und blendet dann aus */
  if(T.out===1&&!T.hold){T.hold=true;T.wait=700;return}T.out=Math.max(0,T.out-dt/200);T.wait=0;if(!T.out)this.rest(e,s)}};

/* ---------- flap: Fallblatt-Anzeige wie am Bahnhof. data-len = Zahl der Felder (sonst die längste Fassung) ----------
   Jedes Feld klappt durch eine Zeichenfolge seq, p = Lage darin (2.4 = das dritte Blatt fällt gerade) */
const ABC=' ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789';
R.flap={
mount(e){e.classList.add('fx-flap');this.rest(e,0)},
len(e){return+(e.dataset.len||Math.max(...vals(e).map(t=>t.length)))},
pad(e,t){const n=this.len(e);return(t+' '.repeat(n)).slice(0,n)},
ch:c=>c===' '?'&nbsp;':esc(c),
rest(e,s,txt){e._fl=null;e.innerHTML=[...(txt??this.pad(e,vals(e)[s]))].map(c=>`<span class="fx-cell"><b>${this.ch(c)}</b></span>`).join('')},
set(e,s,an){if(!an){this.rest(e,s);return}this.run(e,this.pad(e,vals(e)[s]),0)},
intro(e,dl){this.rest(e,0,' '.repeat(this.len(e)));this.run(e,this.pad(e,vals(e)[e._fx.s]),dl)},
run(e,to,dl){const r=K.rng(to.length*13+5),D=+(e.dataset.speed||90),run=e._fl;
  const F=e._fl||(e._fl=[...e.querySelectorAll('.fx-cell')].map(c=>({c,seq:[c.textContent.replace('\u00a0',' ')||' '],p:0,at:-1})));
  F.forEach((q,i)=>{const b=to[i]||' ',i0=Math.min(q.seq.length-1,Math.floor(q.p)),f=q.p-i0,a=q.seq.slice(i0,i0+(f>0?2:1)),mv=f>0;
    if(a[a.length-1]!==b){for(let j=2+Math.floor(r()*6);j>0;j--)a.push(ABC[1+Math.floor(r()*(ABC.length-1))]);a.push(b)}q.seq=a;q.p=f;q.at=-1;q.t0=mv?0:MO.now()+dl+i*45});
  if(!run)MO.add((now,dt)=>{if(e._fl!==F||!e.isConnected)return false;let on=false;F.forEach(q=>{const n=q.seq.length-1;if(q.p<n){on=true;if(now>=q.t0)q.p=Math.min(n,q.p+dt/D)}this.paint(q)});if(!on){e._fl=null;return false}})},
paint(q){const i=Math.floor(q.p),f=q.p-i,a=q.seq[i],b=q.seq[i+1];if(!f||b===undefined){if(q.at!=='r'+i){q.at='r'+i;q.c.innerHTML=`<b>${this.ch(a)}</b>`}return}
  if(q.at!==i){q.at=i;const h=(c,cls)=>`<i class="fx-h ${cls}"><b>${this.ch(c)}</b></i>`;q.c.innerHTML=h(b,'fx-u')+h(a,'fx-d')+h(a,'fx-u fx-leaf')+h(b,'fx-d fx-leaf');[...q.c.children].forEach(copy)}
  const[,,l1,l2]=q.c.children,t=f<.5?f*2:0,u=f<.5?0:f*2-1;l1.style.visibility=f<.5?'visible':'hidden';l2.style.visibility=f<.5?'hidden':'visible';
  l1.style.transform=`rotateX(${-90*t*t}deg)`;l2.style.transform=`rotateX(${90*(1-u)*(1-u)}deg)`;l1.style.setProperty('--sh',(.4*t).toFixed(3));l2.style.setProperty('--sh',(.3*(1-u)).toFixed(3))}};

/* ---------- roll: Zählwerk, Ziffern rollen (data-v="1.200|86.400", Text drumherum bleibt stehen) ----------
   Stellen zählen von rechts (Einer zu Einern). Jede Stelle ist eine Spalte mit Lage p (3.4 = zwischen 3 und 4): zwei ganze Ziffern, die beim Weiterrollen
   aus- und einblenden, nichts wird abgeschnitten. Ändert sich die Länge der Zahl, gleiten alle Zeichen an ihren neuen Platz. Zurück rollt es rückwärts. */
R.roll={
mount(e){e.classList.add('fx-roll');e.textContent=vals(e)[0]},
set(e,s,an,was){const v=vals(e);if(!an){clear(e);e.textContent=v[s];return}this.run(e,v[was]||'',v[s],0,s>was?1:-1)},
intro(e,dl){const t=vals(e)[e._fx.s];this.run(e,t.replace(/\d/g,'0'),t,dl,1)},
/* Schlüssel je Zeichen: Ziffern nach Stelle, Trennzeichen nach Stelle, Vorsatz von links gezählt */
keys(G){const n=G.filter(g=>/\d/.test(g.c)).length;let d=0,h=0;const out=[];for(let i=G.length-1;i>=0;i--){const g=G[i],num=/\d/.test(g.c);if(num){g.key='d'+d;g.pos=d++;h=0}else g.key=d===n&&n?'v'+i+g.c:'t'+d+'.'+h+++g.c;if(g.r&&g.c.trim())out.push(g)}return out},
run(e,from,to,dl,dir){const S0=e._sc,r0=S0&&S0.L.lay.getBoundingClientRect(),A0=S0?null:this.keys(glyphs(e,from)),B0=this.keys(glyphs(e,to));if(!shown(B0)){clear(e);e.textContent=to;return}
  const S=open(e,r0,S0&&S0.it),L=S.L,H=parseFloat(getComputedStyle(e).fontSize)*1.06,mid=g=>{const[x,y]=L.pos(g.r);return[x+g.r.width/L.k/2,y]};
  /* Jede Spalte sitzt im Layout schon an ihrem Ziel, die Verschiebung ist nur der Abstand dorthin (wie at) */
  const put=(el,x,y)=>{el._at=[x,y];whole(el,x,y-L.dy,L.o0,(a,b)=>{el.style.setProperty('--fx',a);el.style.setProperty('--fy',b)})};
  const mk=(g,x,y,p,o)=>{const el=span('fx-rc');put(el,x,y);el.append(span('fx-rd1',g.pos===undefined?g.c:''),...(g.pos===undefined?[]:[span('fx-rd1','')]));L.lay.appendChild(el);const q={el,key:g.key,num:g.pos!==undefined};flow(el,'p',[x,y,p,o],0,this.pt(el,q.num,H));return q};
  if(A0)S.it=A0.map(g=>mk(g,...mid(g),g.pos!==undefined?+g.c:0,1));
  const old=new Map(S.it.map(q=>[q.key,q])),was=S.it.filter(q=>!q.gone).length,out=[],at=q=>q.el._flow.p.x;let longest=0;
  /* Neue und wegfallende Stellen wandern mit ihrer Nachbarstelle mit */
  const sh=[];B0.forEach(g=>{const q=old.get(g.key);if(q)sh.push([mid(g)[0],at(q)[0]-mid(g)[0]])});const slide=x=>{let b=0,bd=1e9;sh.forEach(([p,d])=>{const a=Math.abs(p-x);if(a<bd){bd=a;b=d}});return b};
  B0.forEach(g=>{const[x,y]=mid(g);let q=old.get(g.key);old.delete(g.key);if(!q)q=mk(g,x+slide(x),y,0,0);const F=q.el._flow.p,p=F.x[2],mv=F.on;let tp=0,n=0;
    if(q.num){const b=dir>0?Math.ceil(p-.001):Math.floor(p+.001),t=+g.c;n=(dir>0?mod(t-b,10):mod(b-t,10))+(mv?0:g.pos===0?20:g.pos===1?10:0);tp=b+dir*n}
    const du=q.num?1050+n*40:1050,d0=dl+(q.num?g.pos*60:0);longest=Math.max(longest,d0+du);q.gone=false;out.push(q);put(q.el,x,y);flow(q.el,'p',[x,y,tp,1],du,this.pt(q.el,q.num,H),{dl:d0,ease:E.roll})});
  old.forEach(q=>{q.gone=true;out.push(q);const a=at(q);flow(q.el,'p',[a[0]-slide(a[0]),a[1],a[2],0],420,this.pt(q.el,q.num,H),{ease:E.out})});
  S.it=out;close(e,S,longest+60)},
pt:(el,num,H)=>x=>{el.style.transform=`translate(${(x[0]-el._at[0]).toFixed(2)}px,${(x[1]-el._at[1]).toFixed(2)}px)`;const o=K.clamp(x[3]*1.4),[a,b]=el.children;if(!num){a.style.opacity=o.toFixed(3);return}
  const i=Math.floor(x[2]+1e-6),f=Math.max(0,x[2]-i),t=''+mod(i,10),u=''+mod(i+1,10),v=d=>(o*K.clamp(1-d*1.12)).toFixed(3);if(a.textContent!==t)a.textContent=t;if(b.textContent!==u)b.textContent=u;
  a.style.transform=`translate(-50%,${(-f*H).toFixed(2)}px)`;a.style.opacity=v(f);b.style.transform=`translate(-50%,${((1-f)*H).toFixed(2)}px)`;b.style.opacity=v(1-f)}};

/* ---------- blend: Der alte Wert blendet aus, der neue ein. Für ruhige Designs: Es steht nie eine falsche Zahl da ---------- */
R.blend={
mount(e){e.textContent=vals(e)[0]},
set(e,s,an){const t=vals(e)[s];if(!an){glide(e,'bl',{},{duration:0,flat:true});e.textContent=t;return}
  glide(e,'bl',{o:0},{duration:190,easing:E.out,flat:true,done(){e.textContent=t;glide(e,'bl',{},{duration:420,easing:EZ.in,flat:true})}})}};

/* ---------- letters: Buchstaben bauen sich zum nächsten Wort um (gleiche Buchstaben wandern, neue spalten sich ab) ---------- */
R.letters={
mount(e){e.classList.add('fx-letters');e.textContent=vals(e)[0]},
set(e,s,an,was){const v=vals(e);if(!an){clear(e);e.textContent=v[s];return}retext(e,v[was]||'',v[s],{dur:1150,gap:24,drop:18,small:.3,lift:(x,y)=>Math.min(30,Math.hypot(x,y)*.35)})}};

/* ---------- flip: Karte dreht sich um. Kinder = Seiten (erste vorne). data-dir="x" kippt nach oben, data-delay = ms Versatz ----------
   q = Lage in Seiten (0.5 = Karte steht hochkant zwischen Seite 0 und 1) */
R.flip={
count(e){return e._faces?e._faces.length:e.children.length},
mount(e){e.classList.add('fx-flip');const fs=[...e.children];const inner=document.createElement('div');inner.className='fx-fi';fs.forEach(f=>{f.classList.add('fx-face');inner.appendChild(f)});e.appendChild(inner);e._faces=fs;e._fin=inner;this.set(e,0,false)},
paint(e,q){const i=Math.floor(q),f=q-i,ax=e.dataset.dir==='x'?'X':'Y';e._faces.forEach((c,j)=>{c.style.visibility=j===i||f>0&&j===i+1?'visible':'hidden';c.style.transform=f?`rotate${ax}(${((j-q)*180).toFixed(2)}deg)`:''});e._fin.style.transform=f?`scale(${(1+.05*Math.sin(Math.PI*f)).toFixed(4)})`:''},
set(e,s,an){flow(e,'q',s,an?1200:0,x=>this.paint(e,x[0]),{dl:+(e.dataset.delay||0),ease:E.move})}};

/* ---------- spot: Spotlight über der ganzen Folie. data-v="x,y,r|x,y,r|off" (Bühnen-Pixel), data-dim = Abdunkelung (0.6) ----------
   Gezeichnet auf eine kleine Zeichenfläche (ein Viertel der Bühne), die der Browser weich vergrößert: Der Rand ist ohnehin weich, und bewegen kostet fast nichts */
R.spot={
mount(e){e.classList.add('fx-spot');e.setAttribute('data-fx-copy','');const c=e._cv=document.createElement('canvas');c.width=480;c.height=270;e.appendChild(c);this.set(e,0,false)},
pos(e,s){const t=vals(e)[s]||'off';if(t.trim()==='off')return[960,540,Math.log(2400)];const[x,y,r]=t.split(',').map(Number);return[x,y,Math.log(r||300)]},
paint(e,[x,y,l]){const r=Math.exp(l),d=+(e.dataset.dim||.62),c=e.dataset.color||'12,14,22',g=e._cv.getContext('2d'),G=g.createRadialGradient(x/4,y/4,r*.2,x/4,y/4,r*.28);
  for(let i=0;i<=8;i++){const t=i/8;G.addColorStop(t,`rgba(${c},${(d*t*t*(3-2*t)).toFixed(4)})`)}g.clearRect(0,0,480,270);g.fillStyle=G;g.fillRect(0,0,480,270)},
set(e,s,an){flow(e,'p',this.pos(e,s),an?1300:0,x=>this.paint(e,x),{ease:E.move})}};

/* Gemessen wird mit achsparallelen Rechtecken. Liegt der Text auf einem schiefen Blatt oder fährt die Kamera schräg, stimmten sie nicht, und die Buchstaben rutschten am Ende ein Stück.
   level stellt gedrehte Eltern für die Dauer der Messung gerade (im selben Augenblick wieder zurück, zu sehen ist davon nichts) */
const level=(e,f)=>{const L=[];for(let p=e;p&&p.nodeType===1&&!p.classList.contains('stage');p=p.parentElement){const c=getComputedStyle(p),m=/^matrix\(([^)]+)/.exec(c.transform),r=c.rotate&&c.rotate!=='none'&&c.rotate!=='0deg',b=m?Math.abs(+m[1].split(',')[1])>1e-5:c.transform.startsWith('matrix3d');
    if(r||b){L.push([p,p.style.rotate,p.style.transform]);if(r)p.style.rotate='none';if(b)p.style.transform='none'}}
  try{return f()}finally{L.forEach(([p,r,m])=>{p.style.rotate=r;p.style.transform=m})}};

return{
  mount(sec){all(sec).forEach(e=>{if(!e._fx){e._fx={s:0};level(e,()=>R[e.dataset.fx].mount(e))}})},
  set(sec,k,an,dir){all(sec).forEach(e=>{const s=stateOf(e,k);if(s===e._fx.s)return;const was=e._fx.s;e._fx.s=s;level(e,()=>R[e.dataset.fx].set(e,s,an&&!reduced,was,dir))})},
  /* Element wird sichtbar: Einleitung (fresh = vorwärts und auf Klick 0) oder einblenden */
  appear(root,base,fresh,skipSteps){const list=root.matches&&root.matches('[data-fx]')?[root]:[];list.push(...root.querySelectorAll('[data-fx]'));
    list.forEach(e=>{const T=R[e.dataset.fx];if(!T||reduced||e.dataset.fx==='spot')return;if(skipSteps&&e.closest('[data-step],[data-until]'))return;
      const host=e.closest('[data-in]');if(!host)return;const dl=base+(host!==root?+(host.dataset.in||0):0);
      if(fresh&&T.intro){glide(e,'fx',{},{from:{o:0},duration:450,delay:dl,easing:EZ.in});level(e,()=>T.intro(e,dl));return}
      glide(e,'fx',{},{from:{o:0},duration:700,delay:dl,easing:EZ.in,flat:true})})},
  types:R,fly,glyphs,widths,stagePos,whole,tally,at,paintP,ghost,shown,open,close,clear,retext,span,copy,esc,mod,E};
})();
