/* ===== Design "klartext": nur Schrift, eine Lesestelle =====
   Alles steht in einer einzigen Spalte. Neben der Zeile, um die es gerade geht, steht ein kurzer Strich in Akzentfarbe: das durchgehende Element.
   Die Zeile kommt auf die Lesestelle in der Mitte, solange die Überschrift dabei im Bild bleibt.
   Jeder Klick schiebt die Spalte weiter, Gesagtes tritt zurück. Beim Folienwechsel läuft dieselbe Spalte weiter, als wäre der Vortrag ein langer Text.
   Es gibt nur wenige Größen: Inhalt, dazu groß die eine Zahl oder der Titel. */
DESIGN.add('klartext',(()=>{
const {box,list,shares,value,stepsIn,plain,el}=DESIGN,MID=545,DUR=950,RIDE=K.bez(.5,0,.12,1);let X_={};
/* Zeile: k = Art, s = Klick, bei dem sie kommt (und ab dem Nächsten zurücktritt), stay = tritt nie zurück */
const MEAS=new Map(),dash=(i,k)=>{const d=MEAS.get(i);return d?d[Math.min(k,d.length-1)]:MID};
const Z=(html,o)=>{o=o||{};return html?`<div class="z${o.k?' z-'+o.k:''}${o.hl?' hl':''}" data-in="${o.dl??0}"${o.s!=null?` data-step="${o.s}"`:''}${o.style?` style="${o.style}"`:''}><div${o.s!=null&&!o.stay?' data-past=".66"':''}>${html}</div></div>`:''};
const flat=e=>e?`<div class="bal"><i data-w="${e.map(v=>(v/100).toFixed(4)).join(',')}"></i></div>`:'';
const SL={
title:(s,n)=>({h:Z(el(n?'h2':'h1',s.title),{k:'L'})+Z(el('p',s.sub),{k:'S',dl:180}),k:stepsIn(s.title,s.sub)}),
text(s){const P=list(s.points),rev=s.build!=='none',t=s.text&&P.length&&rev;let i=0;/* Ein Absatz über den Punkten tritt mit dem zweiten Punkt zurück */
  return{h:Z(el('h2',s.title,'h2'))+Z(el('p',s.text),t?{s:0,dl:80}:{dl:80})+P.map((p,j)=>Z(el('p',p),rev?{s:i++,dl:j?0:160}:{dl:120+j*90})).join(''),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P))}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title;return{h:(s.kind&&s.title?Z(el('h2',s.title,'h2')):'')+Z(el('div',v),{k:'N'})+Z(flat(q),{dl:120})+Z(el('p',L),{k:'S',dl:200}),k:Math.max(q?q.length-1:0,stepsIn(v,L))}},
big:s=>({h:Z(el('p',s.text||s.title),{k:'L'}),k:stepsIn(s.text||s.title)}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:Z(`<p${t.attrs}>${t.html}</p>`)+Z(el('p',s.author),{k:'S',dl:220}),k:t.steps}},
question:s=>({h:Z(el('h2',s.question||s.title),s.answer?{s:0}:{})+Z(el('p',s.answer,'h2'),{s:1}),k:s.answer?1:0}),
compare(s){const foc=s.build!=='none',side=(c,i)=>{c=c||{};return`<div class="sp" data-foc="${i}">${el('h3',c.head)}${el('p',c.text)}${list(c.points).map(p=>el('p',p)).join('')}</div>`};return{h:Z(el('h2',s.title))+Z(side(s.left,1)+side(s.right,2),{k:'2',dl:120}),k:foc?2:0}},
cards(s){const all=s.build==='all',C=list(s.cards).slice(0,5).map(c=>typeof c==='string'?{head:c}:c);return{h:Z(el('h2',s.title,'h2'))+C.map((c,i)=>Z(`<p>${plain(c.head)?PJ._.md(PJ._.tx(c.head).text):''}${c.text?` <span class="sub">${PJ._.md(PJ._.tx(c.text).text)}</span>`:''}</p>`,all?{dl:100+i*80}:{s:i,dl:i?0:140})).join(''),k:all?0:C.length-1}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s);return{h:Z(el('h2',s.title,'h2'))+Q.B.map((b,i)=>Z(el('span',b.label)+`<span class="bk"><i data-w="${Q.V[i].map(v=>Math.max(.004,v/Q.max).toFixed(4)).join(',')}" data-bar></i>${el('span',Q.text(i),'v')}</span>`,{k:'B',hl:b.hl,dl:100+i*70})).join(''),k:Q.K-1}},
image(s){const src=PJ._.imgSrc(s.img,X_),full=s.fit==='full';return{h:Z(`<img src="${src}" alt="">`,{k:'P',style:`height:${full?640:560}px;margin-bottom:38px`})+Z(el('h2',s.title),{dl:140})+Z(el('p',s.text),{k:'S',dl:220}),k:stepsIn(s.title,s.text)}},
custom:s=>({h:Z(s.html||''),k:s.steps||0})};
SL.figure=SL.stage=s=>s.text&&!s.title?SL.big(s):SL.text(s);
/* ---------- Lage ---------- */
/* Verschiebung der Spalte bei jedem Klick: Die neueste Zeile steht auf der Lesestelle. Kommt mit einem Klick keine neue, bleibt alles stehen */
function measure(sec){const b=sec.querySelector('.band');if(!b)return;const Z_=[...b.children],V=Z_.map(z=>({z,t:z.offsetTop,h:z.offsetHeight,s:z.dataset.step===undefined?-1:+z.dataset.step})),K_=Math.max(0,...V.map(v=>v.s));sec._V=V;sec._y=[];sec._d=[];
  for(let k=0;k<=K_;k++){let F=V.filter(v=>v.s===k);if(!F.length&&k){sec._y.push(sec._y[k-1]);sec._d.push(sec._d[k-1]);continue}if(!K_||!F.length)F=V;const a=Math.min(...F.map(v=>v.t)),e=Math.max(...F.map(v=>v.t+v.h));
    /* ganze Folie auf einmal: in der Mitte. Beim ersten Klick bleibt die Überschrift darüber im Bild */let y=MID-(a+e)/2;const top=V[0].t+y,end=e+y;if(end>985)y-=end-985;/* Passt die ganze Spalte auf die Folie, bleibt die Überschrift immer im Bild */if(V[0].t+y<84&&(!k||V[V.length-1].t+V[V.length-1].h-V[0].t<=901))y=84-V[0].t;y=Math.round(y);sec._y.push(y);
    /* Der Strich zeigt auf die erste Zeile von dem, worum es geht: neue Zeile, hervorgehobener Balken, Bildtext, sonst die Hauptzeile */
    const m=K_&&F!==V?F[0].z:Z_.find(z=>/hl/.test(z.className))||Z_.find(z=>/z-(L|N)/.test(z.className))||(/z-P/.test(Z_[0].className)&&Z_[1])||(Z_.length>1&&Z_[0].querySelector('.h2')&&!b.querySelector('.z-2,.z-B')?Z_[1]:Z_[0]),lh=parseFloat(getComputedStyle(m).lineHeight)||m.offsetHeight;
    sec._d.push(m.offsetTop+y+Math.min(m.offsetHeight,lh)/2)}
  MEAS.set(sec._n,sec._d)}
const yOf=(sec,k)=>sec._y?sec._y[Math.min(k,sec._y.length-1)]:0,put=(sec,y)=>{sec._yy=y;const b=sec.querySelector('.band');if(b)b.style.transform=`translateY(${y.toFixed(2)}px)`;/* Was oben aus dem Bild rückt, blendet weg, statt angeschnitten zu werden */if(sec._V&&sec._V.some(v=>v.s>=0))for(const v of sec._V){const e=v.z.firstElementChild,o=K.clamp((v.t+y-2)/62);if(e&&e._o!==o){e._o=o;for(const c of e.children)c.style.opacity=o>.995?'':o.toFixed(3)}}};
const run=(sec,y,dur,o)=>{const b=sec.querySelector('.band');if(b)mvOn(b);return flow(sec,'spalte',y,dur,x=>put(sec,x[0]),{ease:RIDE,...o})};
/* Balken und Vergleich */
function act(el,k,now){for(const e of el.querySelectorAll('[data-w]')){const w=e.dataset.w.split(',').map(Number),W=e.offsetWidth||1,v=e.nextElementSibling,/* auf ganze Pixel, sonst rückt der Wert am Ende seines Zählwerks um einen Bruchteil */to=Math.round(w[Math.min(k,w.length-1)]*W)/W;if(e._to===to&&!now)continue;const fresh=e._to==null;e._to=to;
    flow(e,'breit',to,now?0:1100,x=>{e.style.transform=`scaleX(${Math.max(0,x[0]).toFixed(5)})`;if(v)v.style.transform=`translateX(${(e.offsetWidth*x[0]+20).toFixed(2)}px)`},{from:fresh&&!now?0:undefined,dl:fresh?520:0,ease:EZ.firm})}
  for(const e of el.querySelectorAll('[data-foc]')){const o=k&&k!==+e.dataset.foc?.74:1;if(e._fo===o&&!now)continue;e._fo=o;glide(e,'fokus',{o},{duration:now?0:600,easing:EZ.in,flat:true})}}
return{zahl:'blend',
setup(spec){X_=spec;return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n);
  return{html:`<div class="band">${r.h}</div>`+(s.src?box({k:'d-src',x:210,y:1004,w:1500,h:36,max:25,min:18,v:s.src,dl:300}):'')+(s.credit&&!s.src?box({k:'d-src',x:210,y:1004,w:1500,h:36,max:25,min:18,v:s.credit,dl:300}):'')+(s.tag?box({k:'d-tag',x:210,y:44,w:1500,h:36,max:25,min:18,v:s.tag,dl:0}):''),steps:r.k,st:[{dash:1}]}},
end(){return{st:[{dash:0}]}},
mount(sec){const b=sec.querySelector('.band');if(!b)return;/* so groß wie möglich: höchstens drei Zeilen je Gedanke und nichts breiter als die Spalte */const L=[...b.querySelectorAll('.z-B>div>span:first-child')];
  for(const f of[92,84,76,68,60,52,46]){b.style.fontSize=f+'px';if(L.length){b.style.setProperty('--lw','max-content');const w=Math.max(...L.map(e=>e.offsetWidth));b.style.setProperty('--lw',Math.min(620,w)+'px')}
    const Z_=[...b.children];if(Z_.every(z=>z.scrollWidth<=b.clientWidth+1&&(z.className.includes('z-P')||z.offsetHeight<=(z.dataset.step!==undefined?f*3.9:z.className.includes('z-2')?620:z.className.includes('z-L')?640:f*4.9)))&&b.offsetHeight<=900)break}
  /* Platz für den Wert hinter dem längsten Balken */const V=[...b.querySelectorAll('.z-B .v')];if(V.length){const w=Math.max(...V.map(e=>e.offsetWidth))+30;b.querySelectorAll('.z-B i').forEach(i=>{i.style.width=`calc(100% - ${w}px)`})}
  measure(sec);const S=DESIGN.lay(sec);if(S&&S.i===sec._n)S.f.to(1,dash(S.i,S.k))},
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(2,8)}},
show(st,S,id,L,i,k,dir,first){const q=DESIGN.stOf(i,k);st._dir=first?0:dir;S.i=i;S.k=k;if(first){S.f.set(0,0);S.f.set(1,MID)}S.f.to(0,q.dash);S.f.to(1,dash(i,k));return 1.3},
update(st,S,id,L,s,t,T,dt){S.f.step(dt)},
paint(g,S){const a=K.clamp(S.f.x[0]);if(a<.002)return;const c=S.C||(S.C=DESIGN.col('--accent')),w=78*a;g.fillStyle=K.css(c);g.fillRect(96,S.f.x[1]-5,w,10)},
stat(S,id,L,i,k){S.f.set(0,DESIGN.stOf(i,k).dash);S.f.set(1,dash(i,k))}}),
way(){return{base:260,
in(e,dl,dir,first){glide(e,'in',{},{from:{o:0},duration:first?700:560,delay:dl,easing:EZ.in,flat:true})},
out(e){fade(e,false,0,320)},
/* Dieselbe Spalte läuft weiter: Altes und Neues fahren gleich weit und gleich schnell */
leave(st,el,dir){run(el,(el._yy??0)-(dir<0?-1:1)*760,DUR);glide(el,'sec',{o:0},{duration:560,easing:EZ.out,flat:true,done(){if(el._out)el.remove()}})},
back(st,old,el){glide(el,'sec',{},{duration:560,easing:EZ.in,flat:true})},
still(st,el,i,k){if(el._y)put(el,yOf(el,k));act(el,k,true)},
step(st,el,k){if(!el._y)return;const y=yOf(el,k),fresh=!el._act,now=reduced;el._act=true;if(fresh&&!now)run(el,y,DUR,{from:y+(st._dir?(st._dir<0?-760:760):60)});else run(el,y,now?0:DUR*.86);act(el,k,now)}}}
}})());
