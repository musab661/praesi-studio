/* ===== JSON-Decks: eine Präsentation als reine Daten (kein Code) =====
   PJ.fromJSON(spec) baut aus einer JSON-Beschreibung (Format "stagelo-deck/1", siehe docs/JSON.md) ein DECK für coreP.js.
   Die KI schreibt nur noch Inhalt (Folienvorlage, Text, Sprechtext, Quellen, Zustände des Leitobjekts),
   Positionen, Schriftgrößen, Klick-Zahl und der Platz des Leitobjekts werden hier berechnet.
   Läuft im Browser und später in der App, ohne Python. */
const PJ=(()=>{
const LAYOUTS=['title','number','text','big','quote','question','compare','cards','chart','image','stage','custom'];
/* ---------- Text ---------- */
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
/* kleine Auszeichnung: **Akzent**, ==Markierung== (für fx "mark"), Zeilenumbruch \n */
const md=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<span class="acc">$1</span>').replace(/==(.+?)==/g,'<mark>$1</mark>').replace(/\[\[(.+?)\]\]/g,(m,a)=>`<span data-fx="slot" data-v="${a}">${a.split('|')[0]}</span>`).replace(/\n/g,'<br>');
const plain=t=>String(t??'').replace(/\[\[(.+?)\]\]/g,(m,a)=>a.split('|').reduce((x,y)=>y.length>x.length?y:x,'')).replace(/\*\*|==/g,'');
/* Schriftgröße schätzen, damit Text in w Pixel Breite auf höchstens `lines` Zeilen passt (cw = mittlere Zeichenbreite in em) */
function fit(t,w,max,min,lines,cw){cw=cw||.55;const s=plain(t),parts=s.split('\n'),n=Math.max(1,...parts.map(p=>p.length)),word=Math.max(1,...s.split(/\s+/).map(x=>x.length));
  const L=Math.max(1,lines-(parts.length-1));return Math.round(Math.max(min,Math.min(max,w*L/(n*cw)*.92,w/(word*cw)*.95)))}
/* Ein Textfeld ist ein String oder {text, fx, v: [...], mode, speed, …}. Liefert Attribute und die Zahl zusätzlicher Klicks */
function tx(v){if(v==null||v==='')return null;if(typeof v!=='object'||Array.isArray(v))v={text:Array.isArray(v)?v[0]:v};
  const o={text:v.text??(v.v?v.v[0]:''),attrs:'',steps:0};
  if(v.fx){const vs=v.v||[o.text];o.attrs+=` data-fx="${esc(v.fx)}"`;if(v.v)o.attrs+=` data-v="${esc(vs.map(plain).join('|'))}"`;
    for(const k of['mode','speed','len','dir','shape','chars','dim','suf','pre','dec','min','max','n','cols','rot','kind','num','grid'])if(v[k]!=null)o.attrs+=` data-${k}="${esc(v[k])}"`;
    if(v.at)o.attrs+=` data-at="${esc([].concat(v.at).join(','))}"`;
    o.steps=v.at?[].concat(v.at).length:Math.max(0,vs.length-1);if(v.fx==='mark'||v.fx==='redact')o.steps=Math.max(o.steps,(String(o.text).match(/==/g)||[]).length/2)}
  const sl=!v.fx&&String(o.text).match(/\[\[(.+?)\]\]/g);if(sl)o.steps=Math.max(...sl.map(x=>x.split('|').length-1));
  return o}
let D=0;const at=()=>` data-in="${(D+=180)-180}"`;
const box=(x,y,w,extra)=>`left:${x}px;top:${y}px`+(w?`;width:${w}px`:'')+(extra?';'+extra:'');
function el(tag,cls,v,st,o){const t=tx(v);if(!t)return'';
  return `<${tag} class="${cls}"${at()}${t.attrs}${o&&o.attrs||''} style="${st}">${md(t.text)}</${tag}>`}
/* ---------- Platz des Leitobjekts ----------
   Die Engine misst das Objekt einmal (Umriss im Startzustand) und schiebt und skaliert es dann in den Platz der Vorlage. */
const PLACES={right:{x:1390,y:545,w:620,h:720},left:{x:540,y:545,w:620,h:720},center:{x:960,y:440,w:1100,h:600},
  corner:{x:1740,y:190,w:170,h:170},low:{x:1640,y:850,w:330,h:300},off:{x:1640,y:850,w:330,h:300,a:0}};
const DEFAULT_PLACE={title:'right',number:'right',text:'right',big:'center',quote:'corner',question:'corner',compare:'corner',cards:'corner',chart:'corner',image:'corner',stage:'center',custom:null};
function measure(name,state,L){const lib=OBJ[name],c=document.createElement('canvas'),W=2400,H=1600,ox=240,oy=260;c.width=W/4;c.height=H/4;const g=c.getContext('2d');
  const s={};for(const f in state)s[f]=typeof state[f]==='string'&&/^#[0-9a-f]{3,6}$/i.test(state[f])?K.rgb(state[f]):state[f];s.a=1;
  try{g.scale(.25,.25);g.translate(ox,oy);lib.draw(g,s,0,{t:60,dt:0,k:0,i:0,spin:0,stat:true,measure:true,mem:lib.init?lib.init(L):{},cam:{x:960,y:540,z:1},L,to:s})}catch(e){return{cx:s.x||960,cy:s.y||540,w:400,h:400}}
  const d=g.getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return{cx:s.x||960,cy:s.y||540,w:400,h:400};
  return{cx:(x0+x1+1)*2-ox,cy:(y0+y1+1)*2-oy,w:(x1-x0+1)*4,h:(y1-y0+1)*4}}
/* ---------- Vorlagen ----------
   Jede liefert html und zusätzliche Klicks. Raster: Textkante x 200, rechte Kante 1720, Etikett oben (y 70), Quelle unten (y 1000). */
const X=200;
/* geschätzte Höhe eines Textblocks (Zeilen × Zeilenhöhe) */
const hgt=(t,w,fs,cw,lh)=>plain(t).split('\n').reduce((a,p)=>a+Math.max(1,Math.ceil(p.length*(cw||.55)*fs/w)),0)*fs*(lh||1.1);
function common(s){return(s.tag?el('p','tag',s.tag,box(X,70)):'')+(s.src?el('p','src',s.src,box(X,1000)):'')+(s.html&&s.layout!=='custom'?s.html:'')}
function title(s,o){const w=o?820:1400,fs=fit(s.title,w,200,90,3),th=hgt(s.title,w,fs,.5,.95),ss=fit(s.sub,w-60,56,36,2,.5),sh=s.sub?hgt(s.sub,w-60,ss,.5,1.25)+40:0,top=Math.round(520-(th+sh)/2);
  return{html:el('h1','h',s.title,box(X,top,w,`font-size:${fs}px`))+el('p','t',s.sub,box(X,Math.round(top+th+40),w-60,`font-size:${ss}px`))}}
/* Große Zahl: die Einheit (km², %, Mio. …) steht kleiner daneben, wie in einer guten Infografik. Mit Effekt (roll, count …) bleibt der Text ganz. */
const unitSplit=t=>{const m=!/\*\*|==|\[\[/.test(t)&&String(t).match(/^([+\-−–~≈]?[\d.,\s ]*\d)\s*(\S.{0,14})$/);return m&&/[^\d.,\s]/.test(m[2])?[m[1],m[2]]:null};
function number(s,o){const v=tx(s.value);const w=o?860:1500,us=v.attrs?null:unitSplit(v.text),n=us?plain(us[0]).length+plain(us[1]).length*.42:plain(v.text).length,fs=Math.max(150,Math.min(300,Math.round(w/(n*.6)))),ls=fit(s.label,w-80,56,36,3,.5),top=Math.round(510-(fs*.86+44+hgt(s.label||'',w-80,ls,.5,1.25))/2);
  const inner=us?`${md(us[0])}<span class="j-u">${md(us[1])}</span>`:md(v.text);
  return{html:`<div class="h j-num"${at()}${v.attrs} style="${box(X,top,w,`font-size:${fs}px`)}">${inner}</div>`+
    el('p','t j-lab',s.label,box(X,Math.round(top+fs*.86+44),w-80,`font-size:${ls}px`)),steps:v.steps}}
function list(items,build,x,y,w,fs){items=items||[];const pts=items.map(t=>tx(t));
  if(build==='reveal'){let top=y;return{html:pts.map((p,i)=>{const h=`<div data-step="${i}" data-in="${i?150:400}" class="j-stp"><p class="t ink j-li" data-past=".36"${p.attrs} style="${box(x,top,w,`font-size:${fs}px`)}">${md(p.text)}</p></div>`;top+=hgt(p.text,w,fs,.5,1.2)+fs*.55;return h}).join(''),steps:Math.max(0,pts.length-1)}}
  const fx=build==='focus'||build==='check'?` data-fx="${build}"`:'';
  return{html:`<div class="t ink j-list"${at()}${fx} style="${box(x,y,w,`font-size:${fs}px`)}">${pts.map(p=>`<p${p.attrs}>${md(p.text)}</p>`).join('')}</div>`,steps:fx?pts.length:0}}
function text(s,o){const w=o?840:1400,fs=fit(s.title,w,120,68,2);let h=el('h2','h',s.title,box(X,170,w,`font-size:${fs}px`)),st=0,y=s.title?Math.round(170+hgt(s.title,w,fs,.55,.95)+70):200;
  if(s.text){const t=tx(s.text),ts=fit(t.text,w-40,52,34,5,.5);h+=`<p class="t"${at()}${t.attrs} style="${box(X,y,w-40,`font-size:${ts}px`)}">${md(t.text)}</p>`;st=Math.max(st,t.steps);y+=Math.round(hgt(t.text,w-40,ts,.5,1.25)+50)}
  if(s.points){const n=s.points.length,ps=Math.min(58,Math.max(40,Math.round(300/n+(o?0:8)))),l=list(s.points,s.build||(n>1?'reveal':null),X,y,w-40,ps);h+=l.html;st=Math.max(st,l.steps)}
  return{html:h,steps:st}}
/* Großer Satz: steht unten (Unterkante y 930, egal wie viele Zeilen er in der echten Schrift hat), das Objekt hat darüber Platz */
function big(s){const t=s.text||s.title,fs=fit(t,1400,100,56,2);return{html:el('p','h j-big',t,box(X,Math.round(930-hgt(t,1400,fs,.55,1.05)),1400,`font-size:${fs}px`),{attrs:' data-bot="930"'})}}
const QM={de:['„','“'],en:['“','”'],fr:['« ',' »'],es:['«','»'],it:['«','»'],nl:['“','”'],tr:['“','”']};
function quote(s,o,spec){const q=s.quote||s.text,fs=fit(q,1280,84,48,4,.48),qh=hgt(q,1280,fs,.48,1.22),top=Math.round(500-qh/2);const t=tx(q),L=String(spec&&spec.lang||'de').slice(0,2),Q=QM[L]||QM.en,has=/^\s*[„“"«]/.test(plain(t.text));
  return{html:`<p class="j-quote"${at()}${t.attrs} style="${box(260,top,1280,`font-size:${fs}px`)}">${has?'':`<span class="j-hq">${Q[0]}</span>`}${md(t.text)}${has?'':Q[1]}</p>`+el('p','t j-by',s.author?plain(s.author):'',box(260,Math.round(top+qh+56),1100,`font-size:34px`))}}
function question(s){const q=s.question||s.title,fs=fit(q,1520,130,64,2),qh=hgt(q,1520,fs,.55,1),top=Math.round(470-qh/2-(s.answer?60:0));let h=el('h2','h',q,box(X,top,1520,`text-align:center;font-size:${fs}px`));
  if(s.answer){const as=fit(s.answer,1520,64,38,2,.5);h+=`<div data-step="1" data-in="200">${el('p','t ink',s.answer,box(X,Math.round(top+qh+60),1520,`text-align:center;font-size:${as}px`))}</div>`}return{html:h,steps:s.answer?1:0}}
function head(s){return el('h2','h',s.title,box(X,150,1340,`font-size:${fit(s.title,1340,100,60,1)}px`))}
function compare(s){const cols=[s.left||{},s.right||{}],w=680,foc=s.build!=='none';let h=head(s)+`<div class="j-rule" data-fx="jin" data-in="300" style="left:959px;top:330px;width:2px;height:580px"></div>`;
  cols.forEach((c,i)=>{const x=i?1040:X,hs=fit(c.head,w,80,48,2),ts=fit(c.text,w,50,34,6,.5);let inner=el('h3','h j-colh',c.head,`font-size:${hs}px`)+el('p','t',c.text,`font-size:${ts}px`);
    if(c.points)inner+=`<div class="t ink j-list" style="font-size:44px">${c.points.map(p=>`<p>${md(tx(p).text)}</p>`).join('')}</div>`;
    h+=`<div class="j-col${foc?' j-f'+i:''}" data-in="${300+i*200}" style="${box(x,350,w)}">${inner}</div>`});
  return{html:h+(foc?'<i class="j-focus" data-fx="jcmp"></i>':''),steps:foc?2:0}}
function cards(s){const cs=(s.cards||[]).slice(0,4),n=cs.length||1,gap=40,w=Math.floor((1520-gap*(n-1))/n),all=s.build==='all';let h=head(s);
  cs.forEach((c,i)=>{c=typeof c==='string'?{head:c}:c;const fs=Math.min(76,Math.round(w/7)),inner=(c.head?`<h3 class="h" style="font-size:${fs}px">${md(c.head)}</h3>`:'')+(c.text?`<p class="t" style="font-size:${Math.max(36,Math.round(fs*.6))}px">${md(c.text)}</p>`:'');
    h+=`<div data-step="${all?0:i}" data-in="${all?300+i*150:250}"${all?'':' class="j-stp"'}><div class="j-card"${all?'':' data-past=".4" data-now'} style="${box(X+i*(w+gap),380,w,'min-height:300px')}">${inner}</div></div>`});
  return{html:h,steps:all?0:Math.max(0,cs.length-1)}}
function chart(s){const bars=s.bars||[],kind=s.kind||'bars';let h=head(s),st=0;
  if(kind==='ring'||kind==='waffle'||kind==='meter'){const v=[].concat(s.value);st=v.length-1;
    const sz=kind==='waffle'?'width:560px':kind==='ring'?'width:560px;height:560px;font-size:140px':'width:640px;height:480px;font-size:120px';
    h+=`<div data-fx="jin" data-in="500" style="${box(1080,330,0,sz)}"><div data-fx="${kind}" data-v="${esc(v.join('|'))}"${s.suf!=null?` data-suf="${esc(s.suf)}"`:''}${s.max!=null?` data-max="${esc(s.max)}"`:''} style="position:relative;${sz}"></div></div>`;
    h+=el('p','t ink',s.label,box(X,420,780,`font-size:${fit(s.label,780,60,38,4,.5)}px`));return{html:h,steps:st}}
  const max=s.max||Math.max(1,...bars.flatMap(b=>[].concat(b.value)));st=Math.max(0,...bars.map(b=>[].concat(b.value).length-1));
  const row=Math.min(120,Math.floor(600/Math.max(1,bars.length))),fs=Math.round(row*.95),lw=Math.round(Math.max(...bars.map(b=>plain(b.label).length))*.55*.42*fs+20);
  h+=`<div data-fx="jin" data-in="500" style="${box(X,340,1520)}"><div class="j-race" data-fx="race" data-row="${row}" data-max="${max}"${s.suf!=null?` data-suf="${esc(s.suf)}"`:''}${s.dec!=null?` data-dec="${esc(s.dec)}"`:''} style="position:relative;width:1520px;font-size:${fs}px;--rc-l:${lw}px">`+
    bars.map((b,i)=>`<div data-v="${esc([].concat(b.value).join('|'))}"${b.color?` data-c="${esc(b.color)}"`:(b.hl?'':' data-c="var(--soft)"')}>${esc(plain(b.label))}</div>`).join('')+'</div></div>';
  return{html:h,steps:st}}
function image(s,o,spec){const src=imgSrc(s.img,spec),look=s.look||spec.imageLook||'img-round',full=s.fit==='full';let h='';
  if(full){const fs=fit(s.title,1300,110,60,2);h+=`<div class="${esc(look)}" data-fx="jin" data-in="100" style="${box(0,0,1920,'height:1080px')}"><img src="${src}" alt=""></div><div class="j-shade" data-fx="jin" data-in="100"></div>`;
    h+=el('h2','h j-onimg',s.title,box(X,Math.round((s.text?800:900)-hgt(s.title||'',1300,fs,.55,.95)),1300,`font-size:${fs}px`))+el('p','t j-onimg',s.text,box(X,840,1100,`font-size:40px`))}
  else{const fs=fit(s.title,700,110,56,3);h+=`<div class="${esc(look)}" data-fx="jin" data-in="300" style="${box(0,0,900,'height:1080px')}"><img src="${src}" alt=""></div>`;
    h+=el('h2','h',s.title,box(1020,220,700,`font-size:${fs}px`))+el('p','t',s.text,box(1020,Math.round(220+hgt(s.title||'',700,fs,.55,.95)+60),700,`font-size:${fit(s.text,700,48,32,6,.5)}px`))}
  if(s.credit)h+=el('p','src',s.credit,box(full?X:1020,1000));return{html:h}}
function stage(s){const t=s.text||s.title;return t?{html:el('p','t ink',t,box(X,900,1100,`font-size:${fit(t,1100,52,34,1,.5)}px`))}:{html:''}}
function custom(s){return{html:s.html||'',steps:s.steps||0}}
const BUILD={title,number,text,big,quote,question,compare,cards,chart,image,stage,custom};
function imgSrc(k,spec){if(!k)return'';const f0=(spec.media||{})[k];if(f0&&/^data:/.test(f0))return f0;/* Adresse aus dem Netz, beim Bauen eingebettet */if(/^data:|^https?:/.test(k))return k;const f=(spec.media||{})[k]||'';if(/^data:|^https?:/.test(f))return f;const ext=(f.split('.').pop()||'jpg').toLowerCase();
  const mime={png:'image/png',webp:'image/webp',gif:'image/gif',svg:'image/svg+xml'}[ext]||'image/jpeg';return `data:${mime};base64,__${k}__`}
/* ---------- Leitobjekt ---------- */
function objLayer(spec){const o=spec.object;if(!o)return null;const name=o.obj;if(!OBJ[name])throw new Error('Unbekanntes Leitobjekt "'+name+'". Vorhanden: '+Object.keys(OBJ).join(', '));
  const lib=OBJ[name],base=Object.assign({},lib.state,o.state);
  const cs=getComputedStyle(document.documentElement);
  if('bg' in lib.state&&!(o.state&&o.state.bg)){const bg=cs.getPropertyValue('--bg').trim();if(/^#[0-9a-f]{6}$/i.test(bg))base.bg=bg}
  /* Studiolicht: der Style legt fest, wie das Licht hinter dem Objekt auf die Wand fällt (--halo Farbe, --halo-a Stärke) */
  if('halo' in lib.state){const hc=cs.getPropertyValue('--halo').trim(),ha=parseFloat(cs.getPropertyValue('--halo-a'));if(/^#[0-9a-f]{6}$/i.test(hc)&&!(o.state&&o.state.haloc))base.haloc=hc;if(!isNaN(ha)&&!(o.state&&o.state.halo!=null))base.halo=ha}
  const B=measure(name,base,o);
  return{type:'object',state:Object.assign({},base,{_px:B.cx,_py:B.cy,_ps:1}),ease:Object.assign({_px:'soft',_py:'soft',_ps:'soft'},o.ease),dur:o.dur,park:{a:0},
    draw(g,s,T,oo){g.translate(s._px,s._py);g.scale(s._ps,s._ps);g.translate(-B.cx,-B.cy);lib.draw(g,s,T,oo)},init:lib.init,_B:B}}
function placeState(p,B){if(p&&typeof p==='object'){const q=Object.assign({},PLACES[p.at||'right'],p);return place(q,B)}return place(PLACES[p]||PLACES.right,B)}
function place(q,B){const sc=Math.min(q.w/B.w,q.h/B.h);const r={_px:q.x,_py:q.y,_ps:+sc.toFixed(4)};if(q.a!=null)r.a=q.a;return r}
/* ---------- Deck ---------- */
/* Folientitel für die Referentenansicht und die Übersicht (ohne Auszeichnung, bei [[a|b]] der erste Wert) */
function titleOf(s){const v=x=>x&&typeof x==='object'?(Array.isArray(x)?x[0]:x.text):x;const val=v(s.value),num=typeof val==='string'&&typeof s.label==='string'?val+' '+s.label:'',t=[s.title,s.question,s.tag,num,s.label,s.text,s.quote].map(v).find(x=>typeof x==='string'&&x.trim());
  return t?t.replace(/\[\[(.+?)\]\]/g,(m,a)=>a.split('|')[0]).replace(/\*\*|==/g,'').replace(/\s+/g,' ').trim().slice(0,120):''}
function fromJSON(spec){if(typeof spec==='string')spec=JSON.parse(spec);
  if(!spec||!Array.isArray(spec.slides))throw new Error('JSON-Deck braucht "slides" (Liste)');
  if(OBJ.clip)OBJ.clip.media=spec.media||{};if(OBJ.model){OBJ.model.media=spec.media||{};OBJ.model.views=spec.views||{}}if(OBJ.earth)OBJ.earth.media=spec.media||{};
  const ol=objLayer(spec),B=ol&&ol._B,slides=[];let cur=ol?Object.assign({},ol.state,{a:1}):null,lastPlace=null,prevWhere=null;
  spec.slides.forEach((s,i)=>{const lay=s.layout||(s.html?'custom':'text');if(!BUILD[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}". Vorhanden: ${LAYOUTS.join(', ')}`);
    D=0;const pl=s.place!==undefined?s.place:DEFAULT_PLACE[lay],withObj=!!(ol&&pl&&(PLACES[pl]||typeof pl==='object')&&['right','left'].includes(typeof pl==='object'?pl.at||'right':pl)&&!(PLACES[pl]&&PLACES[pl].a===0));
    const r=BUILD[lay](s,withObj,spec)||{};let html=(r.html||'')+common(s);
    /* Leitobjekt links: der ganze Inhalt rückt nach rechts, statt auf dem Objekt zu liegen */
    if(withObj&&(pl==='left'||pl.at==='left'))html=`<div class="j-shift">${html}</div>`;
    let steps=Math.max(r.steps||0,s.steps||0);
    const out={html,notes:s.notes,questions:s.questions,speaker:s.speaker,title:titleOf(s)};
    if(ol){const ps=[].concat(s.obj||[]);steps=Math.max(steps,ps.length-1);const where=pl||lastPlace||'right';lastPlace=where;
      const states=[];const moved=JSON.stringify(where)!==JSON.stringify(prevWhere);prevWhere=where;for(let k=0;k<=Math.max(0,ps.length-1);k++){cur=Object.assign({},cur,placeState(where,B),ps[k]||{});delete cur._d;delete cur._dur;if(k===0&&moved&&i>0){cur._d=.3;cur._dur=1.2}if(!(ps[k]&&'a' in ps[k])&&!(PLACES[where]&&PLACES[where].a===0)&&!(typeof where==='object'&&where.a!=null))cur.a=ps[k]&&ps[k].a!=null?ps[k].a:(cur.a===0?1:cur.a);states.push(Object.assign({},cur))}
      out.obj=states.length>1?(k=>states[Math.min(k,states.length-1)]):states[0];if(s.camera)out.camera=s.camera}
    out.steps=steps;slides.push(out)});
  /* Quellen-Folie: Leitobjekt klein in die Ecke */
  const q={quellen:true,notes:spec.sourcesNotes};if(ol)q.obj=Object.assign({},cur,placeState('corner',B));slides.push(q);
  const layers={};if(spec.field)layers.field=Object.assign({type:'field'},spec.field);if(ol)layers.obj=ol;
  /* Die Erd-Texturen (Solar System Scope) stehen unter CC BY 4.0: Sie müssen im Quellenverzeichnis stehen. Fehlt der Eintrag, hängt die Engine ihn selbst an. */
  const sources=(spec.sources||[]).slice(),en=!/^de/i.test(spec.lang||'de');
  if(spec.object&&spec.object.obj==='earth'&&!sources.some(q=>/solar\s*system\s*scope/i.test(JSON.stringify(q))))
    sources.push({title:en?'Earth textures (day, night, clouds), licence CC BY 4.0':'Texturen der Erde (Tag, Nacht, Wolken), Lizenz CC BY 4.0',site:'Solar System Scope',url:'https://www.solarsystemscope.com/textures/',accessed:'2026-12-20'});
  return{id:spec.id||String(spec.title||'J').replace(/[^A-Za-z0-9]/g,'').slice(0,8)||'J',fonts:spec.preload||[],stageClass:spec.stageClass||'',layers,slides,
    duration:spec.duration||0,speakers:spec.speakers,questions:spec.questions,sourceLevel:spec.sourceLevel,sources,
    sourcesTitle:spec.sourcesTitle,sourcesNotes:spec.sourcesNotes,sourcesPerSlide:spec.sourcesPerSlide}}
/* Nach dem Einhängen: Text, der breiter ist als sein Kasten (ein langes Wort in einer breiten Schrift), wird kleiner gesetzt.
   Die Schätzung in fit() kennt die echte Schrift nicht, das hier misst. */
function fitText(sec){sec.querySelectorAll('.h,.t,.j-num,.j-quote').forEach(e=>{if(!e.style.width)return;for(let n=0;n<3;n++){const w=e.clientWidth,sw=e.scrollWidth;if(!w||sw<=w+2)break;
  const fs=parseFloat(getComputedStyle(e).fontSize);e.style.fontSize=Math.floor(fs*w/sw*.98)+'px'}});
  sec.querySelectorAll('[data-bot]').forEach(e=>{if(e.offsetHeight)e.style.top=Math.round(+e.dataset.bot-e.offsetHeight)+'px'});flowText(sec)}
/* Untereinander stehende Texte: Bricht ein Text in der echten Schrift in mehr Zeilen um als geschätzt, rutscht alles darunter nach unten (nie nach oben) */
function flowText(sec){const els=[...sec.querySelectorAll('.h,.t,.j-num,.j-quote')].filter(e=>e.style.top&&!e.classList.contains('j-qm')&&!e.closest('.j-col,.j-card'));
  const R=e=>({t:e.offsetTop,b:e.offsetTop+e.offsetHeight,l:e.offsetLeft,r:e.offsetLeft+e.offsetWidth});els.sort((a,b)=>a.offsetTop-b.offsetTop);
  for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=R(els[i]),b=R(els[j]);if(a.r<=b.l||b.r<=a.l||b.t<a.t)continue;
    const need=a.b+Math.round(parseFloat(getComputedStyle(els[j]).fontSize)*.3)-b.t;if(need>0)els[j].style.top=(parseFloat(els[j].style.top)+need)+'px'}}
return{fromJSON,LAYOUTS,PLACES,fit,fitText}})();
/* Vergleich: zwei Spalten, Klick 1 Fokus links, Klick 2 Fokus rechts (eigener kleiner Effekt, nutzt das fx-System) */
/* jin: nur weich einblenden (für Grafik ohne Text, damit sie nicht vor dem Wechsel da ist) */
if(typeof FX!=='undefined'&&FX.types)FX.types.jin={count:()=>1,mount(){},set(){}};
if(typeof FX!=='undefined'&&FX.types)FX.types.jcmp={count:()=>3,mount(){},set(e,s,an){const sl=e.closest('.slide');if(sl)[0,1].forEach(i=>{const c=sl.querySelector('.j-f'+i),h=c&&c.querySelector('.h'),f=s===i+1;if(!c)return;
  glide(c,'dim',{o:s&&!f?.3:1},{duration:an?700:0,easing:EZ.in,flat:true});if(h)tint(h,f,an?700:0)})}};
