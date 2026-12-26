/* ===== JSON-Decks: eine Präsentation als reine Daten (kein Code) =====
   PJ.fromJSON(spec) baut aus einer JSON-Beschreibung (Format "stagelo-deck/1", siehe docs/JSON.md) ein DECK für coreP.js.
   Die KI schreibt nur noch Inhalt (Folienvorlage, Text, Sprechtext, Quellen, Zustände des Leitobjekts),
   Positionen, Schriftgrößen, Klick-Zahl und der Platz des Leitobjekts werden hier berechnet.
   Läuft im Browser und später in der App, ohne Python. */
const PJ=(()=>{
const LAYOUTS=['title','number','text','big','quote','question','compare','cards','chart','image','stage','figure','custom'];
/* ---------- Text ---------- */
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
/* kleine Auszeichnung: **Akzent**, ==Markierung== (für fx "mark"), Zeilenumbruch \n */
/* Zahl und Einheit bleiben in einer Zeile (75 %, 326 °C) */
const EINH=/(\d) (?=(?:%|‰|€|\$|°C?|km²?|m[²³]?|cm|mm|kg|g|t|l|s|h|bar|[kMGT]?Wh?|Uhr|Mio\.|Mrd\.)(?![\wäöüß]))/g;
const md=t=>esc(t).replace(EINH,'$1\u00a0').replace(/\*\*(.+?)\*\*/g,'<span class="acc">$1</span>').replace(/==(.+?)==/g,'<mark>$1</mark>').replace(/\[\[(.+?)\]\]/g,(m,a)=>`<span data-fx="slot" data-v="${a}">${a.split('|')[0]}</span>`).replace(/\n/g,'<br>');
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
const DEFAULT_PLACE={title:'right',number:'right',text:'right',big:'center',quote:'corner',question:'corner',compare:'corner',cards:'corner',chart:'corner',image:'corner',stage:'center',figure:'corner',custom:null};
/* Standardplatz für Punkte, Linie und Flächen je Vorlage (Plätze in formen.js) */
const FIG_PLACE={title:'low',number:'right',text:'right',big:'top',question:'low',stage:'full',custom:'full',figure:[200,350,1520,570],quote:[200,790,1520,130],compare:[200,790,1520,130],cards:[200,800,1520,130],chart:[200,900,1520,60],image:[60,60,800,960]};
/* Verschiebung der Vorlagen: MID = Mitte von Titel und Frage (Figur darunter), LOW = Platz unten, wenn dort die Straße läuft */
let MID=0,LOW=0;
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
function title(s,o){const w=o?820:1400,fs=fit(s.title,w,200,90,3),th=hgt(s.title,w,fs,.5,.95),ss=fit(s.sub,w-60,56,36,2,.5),sh=s.sub?hgt(s.sub,w-60,ss,.5,1.25)+40:0,top=Math.round(520+MID-(th+sh)/2);
  return{html:el('h1','h',s.title,box(X,top,w,`font-size:${fs}px`),{attrs:` data-mid="${520+MID}"`})+el('p','t',s.sub,box(X,Math.round(top+th+40),w-60,`font-size:${ss}px`),{attrs:` data-mid="${520+MID}"`})}}
/* Große Zahl: die Einheit (km², %, Mio. …) steht kleiner daneben, wie in einer guten Infografik. Mit Effekt (roll, count …) bleibt der Text ganz. */
const unitSplit=t=>{const m=!/\*\*|==|\[\[/.test(t)&&String(t).match(/^([+\-−–~≈]?[\d.,\s ]*\d)\s*(\S.{0,14})$/);return m&&/[^\d.,\s]/.test(m[2])?[m[1],m[2]]:null};
function number(s,o){const v=tx(s.value);const w=o?860:1500,us=v.attrs?null:unitSplit(v.text),n=us?plain(us[0]).length+plain(us[1]).length*.42:plain(v.text).length,fs=Math.max(150,Math.min(300,Math.round(w/(n*.6)))),ls=fit(s.label,w-80,56,36,3,.5),top=Math.round(510-(LOW?80:0)-(fs*.86+44+hgt(s.label||'',w-80,ls,.5,1.25))/2);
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
function big(s){const t=s.text||s.title,fs=fit(t,1400,100,56,2);return{html:el('p','h j-big',t,box(X,Math.round(930-LOW-hgt(t,1400,fs,.55,1.05)),1400,`font-size:${fs}px`),{attrs:` data-bot="${930-LOW}"`})}}
const QM={de:['„','“'],en:['“','”'],fr:['« ',' »'],es:['«','»'],it:['«','»'],nl:['“','”'],tr:['“','”']};
function quote(s,o,spec){const q=s.quote||s.text,fs=fit(q,1280,84,48,4,.48),qh=hgt(q,1280,fs,.48,1.22),top=Math.round(500-qh/2);const t=tx(q),L=String(spec&&spec.lang||'de').slice(0,2),Q=QM[L]||QM.en,has=/^\s*[„“"«]/.test(plain(t.text));
  return{html:`<p class="j-quote"${at()}${t.attrs} style="${box(260,top,1280,`font-size:${fs}px`)}">${has?'':`<span class="j-hq">${Q[0]}</span>`}${md(t.text)}${has?'':Q[1]}</p>`+el('p','t j-by',s.author?plain(s.author):'',box(260,Math.round(top+qh+56),1100,`font-size:34px`))}}
function question(s){const q=s.question||s.title,fs=fit(q,1520,130,64,2),qh=hgt(q,1520,fs,.55,1),top=Math.round(470+MID-qh/2-(s.answer?60:0));let h=el('h2','h',q,box(X,top,1520,`text-align:center;font-size:${fs}px`),{attrs:s.answer?'':` data-mid="${470+MID}"`});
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
function stage(s){const t=s.text||s.title;return t?{html:el('p','t ink',t,box(X,900-LOW,1100,`font-size:${fit(t,1100,52,34,1,.5)}px`))}:{html:''}}
/* Figur mit Überschrift: Punkte, Linie oder Flächen über die ganze Breite */
function figure(s){return{html:head(s)+(s.text?el('p','t',s.text,box(X,262,1340,`font-size:${fit(s.text,1340,40,30,1,.5)}px`)):'')}}
function custom(s){return{html:s.html||'',steps:s.steps||0}}
const BUILD={title,number,text,big,quote,question,compare,cards,chart,image,stage,figure,custom};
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
/* ---------- Punkte, Linie, Flächen (formen.js) ----------
   Pro Folie ein Zustand oder eine Liste (einer pro Klick). Jeder Eintrag ergänzt den vorigen, eine neue "form" löst "groups" ab.
   Fehlt die Figur auf einer Folie, ruht sie: als kleiner Punkt in der Ecke oder blasse Linie am unteren Rand, wenn sie das durchgehende Element ist, sonst außerhalb des Bildes */
const FIG={dots:'dots',line:'thread',shapes:'shapes'};
const figStates=v=>{let c={};return[].concat(v).map(q=>{return c=FORM.next(c,typeof q==='string'?{form:q}:q)})};
function figures(spec){const out={layers:{},slides:spec.slides.map(()=>({steps:0,html:'',set:{},side:null,low:false}))},P=()=>FORM.pal(),road=!!spec.road;
  for(const id in FIG){const S=spec.slides.map(s=>s[id]?figStates(s[id]):null),used=S.filter(Boolean).length;if(!used)continue;
    const D=spec[id]&&typeof spec[id]==='object'?spec[id]:{},lead=D.rest?D.rest!=='off':used>=spec.slides.length/2&&!(road&&id==='line'),rest=id==='line'?{form:'flat',y:lead?1046:1150}:{form:lead?'rest':'off'},color=FORM.col(D.color,'accent'),look=D.look||'dot';
    const n=id==='line'?D.n||1400:id==='shapes'?120:D.n||Math.min(900,Math.max(look==='bar'?160:look==='card'?200:400,...S.flatMap(q=>(q||[]).map(FORM.countOf))));let prev=null;
    const first=S[0]&&S[0][0],L=Object.assign({type:FIG[id],n,color},id==='dots'?{look,lineColor:FORM.col(D.lineColor,'soft'),lineAlpha:.9,_edge:P().ink,origin:first?{x:960,y:540,r:110,c:color,...(look==='card'?{w:150,h:200,rd:.07,ca:1}:look==='bar'?{w:120,h:320,rd:.32}:{})}:lead?{x:1786,y:92,r:12,c:color}:{x:960,y:1160,r:8,c:color}}:id==='line'?{width:D.width||7,pale:P().pale,start:[-90,first?.y??1046]}:{});
    for(const f of['width','lineWidth','lineAlpha','drift','tremble','round','origin'])if(D[f]!=null)L[f]=D[f];out.layers[id]=L;
    spec.slides.concat({quellen:true}).forEach((s,i)=>{const own=S[i],sts=own||[rest],lay=s.layout||(s.html?'custom':'text'),def=FIG_PLACE[lay]||'full',o=out.slides[i]||(out.end=out.end||{set:{}});
      const R=sts.map((st,k)=>{const q=Object.assign(own&&D.color&&!st.color?{color:D.color}:{},st);let r;try{r=FORM.build(id,q,{n,look:st.look||look,k,prev,def,road})}catch(e){throw new Error(`Folie ${i+1}, "${id}": ${e.message}`)}prev=q;return r}),at=k=>R[Math.min(k,R.length-1)];
      o.set[id]=id==='dots'?k=>{const r=at(k),u=(typeof r.units==='function'?r.units():r.units).map(q=>({lk:(own?sts[Math.min(k,sts.length-1)].look:0)||look,...q}));if(u.length>n)throw new Error(`Folie ${i+1}: ${u.length} Punkte, die Ebene hat nur ${n}. "dots": {"n": ${u.length}} im Deck setzen`);return{units:u,lines:r.lines||[]}}:id==='line'?k=>at(k).pieces:k=>at(k).shapes;
      if(!own)return;o.steps=Math.max(o.steps,R.length-1);const pl=sts[0].place??def;if(pl==='right'||pl==='left')o.side=pl;if(pl==='low'||sts[0].form==='wave'&&!sts[0].place&&def==='low')o.low=true;o.html+=figLabels(R)});}
  return out}
/* Beschriftung der Figuren: ein Element je Text, das seinen Platz pro Klick kennt (data-pos) und dorthin gleitet */
function figLabels(R){const M=new Map();R.forEach((r,k)=>(r.labels||[]).forEach(l=>{const key=[l.key,l.al,l.kind,l.t,l.col].join('|');if(!M.has(key))M.set(key,{l,pos:R.map(()=>0)});M.get(key).pos[k]=[l.x,l.y,l.w,l.fs,l.o??1,l.on?1:0]}));
  return[...M.values()].map(({l,pos})=>`<div class="j-fl j-fl-${l.kind}${l.halo?' j-halo':''}${l.chip?' j-chip':''}" data-fx="jlab" data-in="1150" data-al="${l.al}" data-pos="${esc(JSON.stringify(pos))}"${l.num!=null?` data-num="${l.num}"`:''}${l.col?` style="color:${l.col}" data-fix`:''}>${l.chip?`<span>${esc(l.t)}</span>`:esc(l.t)}</div>`).join('')}
/* ---------- Stift: Kringel, Pfeil, Unterstreichung wie von Hand ----------
   "pen": [{"on": "146 Mio.", "kind": "circle", "text": "6-mal so viel", "side": "right", "step": 1}]. on = Text auf der Folie (auch Beschriftungen einer Figur) oder [x, y, Breite, Höhe] */
const PENS=['circle','underline','box','strike','cross','check','arrow'];
function pens(s,from){let k=from;const h=[].concat(s.pen||[]).map((p,i)=>{if(!PENS.includes(p.kind||'circle'))throw new Error(`"pen": unbekannte Art "${p.kind}". Vorhanden: ${PENS.join(', ')}`);const st=p.step??k+1;k=Math.max(k,st);return`<div class="j-pen" data-step="${st}"${p.until!=null?` data-until="${p.until}"`:''} data-in="120" data-pen="${esc(JSON.stringify(p))}" data-seed="${i+1}"${p.color?` style="--pen:${/^#/.test(p.color)?esc(p.color):`var(--${esc(p.color)})`}"`:''}></div>`}).join('');return{html:h,steps:k}}
function penBox(sec,on,step){const S=sec.getBoundingClientRect(),k=S.width/1920;if(Array.isArray(on))return{x:on[0],y:on[1],w:on[2]||0,h:on[3]||0};const q=String(on??'title').trim(),N=x=>x.replace(/[\u00a0\u202f]/g,' ').toLowerCase(),out=(l,t,r,b)=>({x:(l-S.left)/k,y:(t-S.top)/k,w:(r-l)/k,h:(b-t)/k});
  const fl=[...sec.querySelectorAll('.j-fl')],f=fl.find(e=>N(e.textContent)===N(q))||fl.find(e=>N(e.textContent).includes(N(q)));
  if(f){const p=(f._P||[])[Math.min(step,(f._P||[]).length-1)]||(f._P||[]).find(Boolean),g=document.createRange();g.selectNodeContents(f);const r=g.getBoundingClientRect(),z=p[3]/parseFloat(getComputedStyle(f).fontSize)/k,w=r.width*z,h=r.height*z,al=f.dataset.al;return{x:al==='c'?p[0]-w/2:al==='r'?p[0]-w:p[0],y:p[1],w,h}}
  const key={title:'.h',number:'.j-num',label:'.j-lab',quote:'.j-quote'}[q],e=key&&sec.querySelector(key),g=document.createRange();if(e){g.selectNodeContents(e);const r=g.getBoundingClientRect();return out(r.left,r.top,r.right,r.bottom)}
  /* Text suchen, auch über mehrere Textstücke hinweg */
  const T=[],w=document.createTreeWalker(sec,4);let all='';while(w.nextNode()){const n=w.currentNode;if(n.parentElement.closest('.j-pen,.j-fl,[data-fx-copy]'))continue;T.push([n,all.length]);all+=N(n.data)}const i=all.indexOf(N(q));if(i<0)return null;
  const at=(p,end)=>{for(let j=T.length-1;j>=0;j--)if(end?p>T[j][1]:p>=T[j][1])return[T[j][0],Math.min(p-T[j][1],T[j][0].data.length)]};g.setStart(...at(i));g.setEnd(...at(i+q.length,true));const r=g.getBoundingClientRect();return out(r.left,r.top,r.right,r.bottom)}
/* Wo steht schon Text? Jede Zeile als Rechteck */
function penTexts(sec){const S=sec.getBoundingClientRect(),k=S.width/1920,w=document.createTreeWalker(sec,4),g=document.createRange(),L=[];while(w.nextNode()){const n=w.currentNode;if(!n.data.trim()||n.parentElement.closest('.j-pen'))continue;g.selectNodeContents(n);for(const r of g.getClientRects())if(r.width>1)L.push({x:(r.left-S.left)/k,y:(r.top-S.top)/k,w:r.width/k,h:r.height/k})}return L}
function penPath(kind,b,r){const j=a=>(r()-.5)*a,{x,y,w,h}=b,f=n=>n.toFixed(1);
  if(kind==='underline'){const u=y+h*(h>120?.9:1);return[`M${f(x-6+j(4))} ${f(u+4+j(4))} C${f(x+w*.3)} ${f(u+10+j(6))} ${f(x+w*.7)} ${f(u-1+j(6))} ${f(x+w+8+j(4))} ${f(u+5+j(4))}`]}
  if(kind==='strike')return[`M${f(x-10)} ${f(y+h*.58+j(4))} C${f(x+w*.35)} ${f(y+h*.5+j(6))} ${f(x+w*.65)} ${f(y+h*.62+j(6))} ${f(x+w+10)} ${f(y+h*.52+j(4))}`];
  if(kind==='box'){const p=16;return[`M${f(x-p+j(6))} ${f(y-p*.6+j(6))} L${f(x+w+p+j(6))} ${f(y-p*.6+j(6))} L${f(x+w+p+j(6))} ${f(y+h+p*.6+j(6))} L${f(x-p+j(6))} ${f(y+h+p*.6+j(6))} L${f(x-p+j(5))} ${f(y-p*.6-4)}`]}
  if(kind==='cross'){const p=8;return[`M${f(x-p)} ${f(y-p)} Q${f(x+w*.5+j(20))} ${f(y+h*.45)} ${f(x+w+p)} ${f(y+h+p)}`,`M${f(x+w+p)} ${f(y-p)} Q${f(x+w*.5+j(20))} ${f(y+h*.55)} ${f(x-p)} ${f(y+h+p)}`]}
  if(kind==='check'){const s=Math.min(90,Math.max(46,h*.8)),cx=x+w+30,cy=y+h*.5;return[`M${f(cx)} ${f(cy+s*.05)} L${f(cx+s*.32)} ${f(cy+s*.42)} Q${f(cx+s*.5)} ${f(cy-s*.1)} ${f(cx+s)} ${f(cy-s*.55)}`]}
  if(kind==='arrow')return[];
  const cx=x+w/2,cy=y+h/2,rx=w/2+Math.max(26,w*.09),ry=h/2+Math.max(16,h*.12);let d='';for(let i=0;i<=56;i++){const a=-2.2+i/56*(Math.PI*2+.5),q=1+j(.03)+.05*(i/56-.5);d+=(i?'L':'M')+f(cx+rx*q*Math.cos(a))+' '+f(cy+ry*q*Math.sin(a))}return[d]}
function buildPens(sec,n){const L=[...sec.querySelectorAll('.j-pen')].filter(e=>!e._pb);if(!L.length)return;if(!sec.getBoundingClientRect().width){if((n||0)<40)requestAnimationFrame(()=>sec.isConnected&&buildPens(sec,(n||0)+1));return}
  L.forEach(e=>{e._pb=1;const p=JSON.parse(e.dataset.pen),kind=p.kind||'circle',step=+e.dataset.step,b=penBox(sec,p.on,step),r=K.rng(+e.dataset.seed*7+3);if(!b){console.error('pen: "'+p.on+'" steht nicht auf der Folie');return}
    const D=penPath(kind,b,r),pad=kind==='circle'?Math.max(26,b.w*.09)+6:kind==='box'?20:12,padY=kind==='circle'?Math.max(16,b.h*.12)+6:12;let txt=null;
    if(p.text){txt=document.createElement('p');txt.className='j-ht';txt.textContent=p.text;txt.style.fontSize=(p.fs||52)+'px';e.appendChild(txt);const w=txt.offsetWidth,h=txt.offsetHeight,cx=b.x+b.w/2,cy=b.y+b.h/2,room={right:1880-(b.x+b.w+pad),left:b.x-pad-40},side=p.side||(room.right>w+150?'right':room.left>w+150?'left':b.y>300?'above':'below');
      /* Plätze der Reihe nach, der erste ohne Text darunter gewinnt. at und lift legen ihn fest */
      const seat=(s,l,d)=>s==='right'?[b.x+b.w+pad+d,cy-h/2-l]:s==='left'?[b.x-pad-d-w,cy-h/2-l]:[cx+60,s==='above'?b.y-padY-100-h:b.y+b.h+padY+90],T=penTexts(sec),lifts=p.lift!=null?[p.lift]:[90,0,-90,150,-150],all=p.at?[p.at]:[side,...(p.side?[]:['right','left','above','below'])].flatMap(s=>[120,260,420].flatMap(d=>lifts.map(l=>seat(s,l,d)))),
        free=([x,y])=>x>=60&&x<=1880-w&&y>=40&&y<=1040-h&&!T.some(q=>x<q.x+q.w+16&&x+w+16>q.x&&y<q.y+q.h+4&&y+h+4>q.y);let[x,y]=all.find(free)||all[0];x=K.clamp(x,60,1880-w);y=K.clamp(y,40,1040-h);txt.style.left=x+'px';txt.style.top=y+'px';
      /* Pfeil vom Text zum Ziel: vom nächsten Rand des Textes zum Rand des Kringels, leicht gebogen */
      if(p.arrow!==false){const tx=x>cx?x-14:x+w<cx?x+w+14:x+w/2,ty=x>cx||x+w<cx?y+h*.55:y+h/2<cy?y+h+8:y-8,dx=tx-cx,dy=ty-cy,z=Math.min((b.w/2+pad+8)/Math.max(1,Math.abs(dx)),(b.h/2+padY+8)/Math.max(1,Math.abs(dy))),ex=cx+dx*z,ey=cy+dy*z,ln=Math.hypot(tx-ex,ty-ey);
        if(ln>30){const nx=-(ty-ey)/ln,ny=(tx-ex)/ln,bw=ln*.2*(dx>0?-1:1),mx=(tx+ex)/2+nx*bw,my=(ty+ey)/2+ny*bw,a=Math.atan2(ey-my,ex-mx),s=Math.min(26,ln*.3);D.push(`M${tx.toFixed(1)} ${ty.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,`M${(ex-s*Math.cos(a-.5)).toFixed(1)} ${(ey-s*Math.sin(a-.5)).toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${(ex-s*Math.cos(a+.5)).toFixed(1)} ${(ey-s*Math.sin(a+.5)).toFixed(1)}`)}}}
    const NS='http://www.w3.org/2000/svg',g=document.createElementNS(NS,'svg');g.setAttribute('viewBox','0 0 1920 1080');g.setAttribute('class','j-ps');D.forEach((d,i)=>{const q=document.createElementNS(NS,'path');q.setAttribute('d',d);q.setAttribute('pathLength','1');q.setAttribute('class','draw');q.dataset.dl=i*420;g.appendChild(q)});e.insertBefore(g,e.firstChild)})}
/* ---------- Fliegende Überschrift ("letters": true): Die Buchstaben der Überschrift bauen die nächste, ein Strich wandert mit ---------- */
let FLY=null;
function flyHead(sec){if(!FLY)return;const h=sec.querySelector('.j-num:not([data-fx]),h1.h:not([data-fx]),h2.h:not([data-fx]),.j-big:not([data-fx])');if(!h||h.dataset.id)return;h.dataset.id='kopf';h.dataset.fly='';if(FLY.bar===false||h.classList.contains('q-h'))return;
  const S=sec.getBoundingClientRect(),k=S.width/1920;if(!k)return;const g=document.createRange();g.selectNodeContents(h);const R=[...g.getClientRects()].filter(q=>q.width>.1);if(!R.length)return;const b=Math.max(...R.map(q=>q.bottom)),last=R.filter(q=>Math.abs(q.bottom-b)<q.height*.5),x0=Math.min(...last.map(q=>q.left)),x1=Math.max(...last.map(q=>q.right)),fs=parseFloat(getComputedStyle(h).fontSize);
  const e=document.createElement('div');e.className='j-bar';e.dataset.id='strich';e.dataset.in='500';e.dataset.whole='';e.style.cssText=`left:${Math.round((x0-S.left)/k)}px;top:${Math.round(h.offsetTop+h.offsetHeight+Math.max(10,fs*.09))}px;width:${Math.round((x1-x0)/k)}px`;sec.appendChild(e);
  /* Text darunter rückt um den Strich nach unten */[...sec.querySelectorAll('.t,.j-lab')].forEach(q=>{if(q.style.top&&q.offsetTop>h.offsetTop&&q.offsetTop<e.offsetTop+44&&!q.closest('.j-col,.j-card'))q.style.top=e.offsetTop+46+'px'})}
/* ---------- Deck ---------- */
/* Folientitel für die Referentenansicht und die Übersicht (ohne Auszeichnung, bei [[a|b]] der erste Wert) */
function titleOf(s){const v=x=>x&&typeof x==='object'?(Array.isArray(x)?x[0]:x.text):x;const val=v(s.value),num=typeof val==='string'&&typeof s.label==='string'?val+' '+s.label:'',t=[s.title,s.question,s.tag,num,s.label,s.text,s.quote].map(v).find(x=>typeof x==='string'&&x.trim());
  return t?t.replace(/\[\[(.+?)\]\]/g,(m,a)=>a.split('|')[0]).replace(/\*\*|==/g,'').replace(/\s+/g,' ').trim().slice(0,120):''}
function fromJSON(spec){if(typeof spec==='string')spec=JSON.parse(spec);
  if(!spec||!Array.isArray(spec.slides))throw new Error('JSON-Deck braucht "slides" (Liste)');
  if(spec.design)return DESIGN.deck(spec);
  if(OBJ.clip)OBJ.clip.media=spec.media||{};BAU.deck(spec);if(OBJ.earth)OBJ.earth.media=spec.media||{};
  FLY=spec.letters?Object.assign({},spec.letters):null;LOW=spec.road?80:0;const fig=figures(spec);
  const ol=objLayer(spec),B=ol&&ol._B,slides=[];let cur=ol?Object.assign({},ol.state,{a:1}):null,lastPlace=null,prevWhere=null;
  spec.slides.forEach((s,i)=>{const lay=s.layout||(s.html?'custom':'text');if(!BUILD[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}". Vorhanden: ${LAYOUTS.join(', ')}`);
    D=0;const pl=s.place!==undefined?s.place:DEFAULT_PLACE[lay],withObj=!!(ol&&pl&&(PLACES[pl]||typeof pl==='object')&&['right','left'].includes(typeof pl==='object'?pl.at||'right':pl)&&!(PLACES[pl]&&PLACES[pl].a===0));
    const F=fig.slides[i];MID=F.low?-120:LOW?-50:0;
    const r=BUILD[lay](s,withObj||!!F.side,spec)||{};let html=(r.html||'')+common(s);
    /* Leitobjekt links: der ganze Inhalt rückt nach rechts, statt auf dem Objekt zu liegen */
    if(withObj&&(pl==='left'||pl.at==='left')||F.side==='left')html=`<div class="j-shift">${html}</div>`;
    let steps=Math.max(r.steps||0,s.steps||0,F.steps);const pn=pens(s,steps);steps=pn.steps;html+=F.html+pn.html;
    const out={...F.set,dyn:{dots:FORM.dyn},road:s.road,html,notes:s.notes,questions:s.questions,speaker:s.speaker,title:titleOf(s),live:s._live};
    if(ol){const ps=[].concat(s.obj||[]);steps=Math.max(steps,ps.length-1);const where=pl||lastPlace||'right';lastPlace=where;
      const states=[];const moved=JSON.stringify(where)!==JSON.stringify(prevWhere);prevWhere=where;for(let k=0;k<=Math.max(0,ps.length-1);k++){cur=Object.assign({},cur,placeState(where,B),ps[k]||{});delete cur._d;delete cur._dur;if(k===0&&moved&&i>0){cur._d=.3;cur._dur=1.2}if(!(ps[k]&&'a' in ps[k])&&!(PLACES[where]&&PLACES[where].a===0)&&!(typeof where==='object'&&where.a!=null))cur.a=ps[k]&&ps[k].a!=null?ps[k].a:(cur.a===0?1:cur.a);states.push(Object.assign({},cur))}
      out.obj=states.length>1?(k=>states[Math.min(k,states.length-1)]):states[0];if(s.camera)out.camera=s.camera}
    out.steps=steps;slides.push(out)});
  /* Quellen-Folie: Leitobjekt klein in die Ecke */
  const q={quellen:true,notes:spec.sourcesNotes};if(ol)q.obj=Object.assign({},cur,placeState('corner',B));if(fig.end)Object.assign(q,fig.end.set,{dyn:{dots:FORM.dyn}});slides.push(q);
  const layers={};if(spec.field)layers.field=Object.assign({type:'field'},spec.field);
  if(spec.road){const P=FORM.pal(),R=typeof spec.road==='object'?spec.road:{},v=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim(),c=x=>K.css(x),tone=FORM.col(R.hillColor,P.accent2);
    layers.road=Object.assign({type:'road',look:'road'},R,{pal:{bg:c(P.bg),ink:c(P.ink),soft:c(P.soft),base:c(P.pale),done:c(K.mix(P.ink,P.bg,.1)),mid:K.css(P.bg,.75),car:c(FORM.col(R.color,'accent')),carText:c(FORM.col(R.color,'accent')),h1:c(K.mix(P.bg,tone,.07)),h2:c(K.mix(P.bg,tone,.13)),fd:v('--fd')||'sans-serif',fb:v('--fb')||'sans-serif',fw:v('--fdw')||'400'}})}
  if(ol)layers.obj=ol;for(const id of['shapes','line','dots'])if(fig.layers[id])layers[id]=fig.layers[id];
  /* Die Erd-Texturen (Solar System Scope) stehen unter CC BY 4.0: Sie müssen im Quellenverzeichnis stehen. Fehlt der Eintrag, hängt die Engine ihn selbst an. */
  const sources=BAU.quellen(spec),en=!/^de/i.test(spec.lang||'de');
  if(spec.object&&spec.object.obj==='earth'&&!sources.some(q=>/solar\s*system\s*scope/i.test(JSON.stringify(q))))
    sources.push({title:en?'Earth textures (day, night, clouds), licence CC BY 4.0':'Texturen der Erde (Tag, Nacht, Wolken), Lizenz CC BY 4.0',site:'Solar System Scope',url:'https://www.solarsystemscope.com/textures/',accessed:'2026-12-20'});
  return{id:spec.id||String(spec.title||'J').replace(/[^A-Za-z0-9]/g,'').slice(0,8)||'J',fonts:(spec.preload||[]).concat(spec.slides.some(s=>s.pen)?['600 52px Hand']:[]),stageClass:[spec.stageClass,spec.road&&'r-stage'].filter(Boolean).join(' '),layers,slides,
    duration:spec.duration||0,speakers:spec.speakers,questions:spec.questions,sourceLevel:spec.sourceLevel,sources,
    sourcesTitle:spec.sourcesTitle,sourcesNotes:spec.sourcesNotes,sourcesPerSlide:spec.sourcesPerSlide}}
/* Nach dem Einhängen: Text, der breiter ist als sein Kasten (ein langes Wort in einer breiten Schrift), wird kleiner gesetzt.
   Die Schätzung in fit() kennt die echte Schrift nicht, das hier misst. */
function fitText(sec){if(typeof DESIGN!=='undefined'&&DESIGN.on){DESIGN.fit(sec);buildPens(sec);return}
  sec.querySelectorAll('.h,.t,.j-num,.j-quote').forEach(e=>{if(!e.style.width)return;for(let n=0;n<3;n++){const w=e.clientWidth,sw=e.scrollWidth;if(!w||sw<=w+2)break;
  const fs=parseFloat(getComputedStyle(e).fontSize);e.style.fontSize=Math.floor(fs*w/sw*.98)+'px'}});
  sec.querySelectorAll('[data-bot]').forEach(e=>{if(e.offsetHeight)e.style.top=Math.round(+e.dataset.bot-e.offsetHeight)+'px'});/* Titel und Frage: Der Block sitzt in der Höhe mittig, gemessen in der echten Schrift */
  const mid=[...sec.querySelectorAll('[data-mid]')].filter(e=>e.offsetHeight);if(mid.length){const gap=40;let y=Math.max(150,Math.round(+mid[0].dataset.mid-(mid.reduce((a,e)=>a+e.offsetHeight+gap,0)-gap)/2));mid.forEach(e=>{e.style.top=y+'px';y+=e.offsetHeight+gap})}
  flowText(sec);flyHead(sec);buildPens(sec)}
/* Untereinander stehende Texte: Bricht ein Text in der echten Schrift in mehr Zeilen um als geschätzt, rutscht alles darunter nach unten (nie nach oben) */
function flowText(sec){const els=[...sec.querySelectorAll('.h,.t,.j-num,.j-quote')].filter(e=>e.style.top&&!e.classList.contains('j-qm')&&!e.closest('.j-col,.j-card'));
  const R=e=>({t:e.offsetTop,b:e.offsetTop+e.offsetHeight,l:e.offsetLeft,r:e.offsetLeft+e.offsetWidth});els.sort((a,b)=>a.offsetTop-b.offsetTop);
  for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=R(els[i]),b=R(els[j]);if(a.r<=b.l||b.r<=a.l||b.t<a.t)continue;
    const need=a.b+Math.round(parseFloat(getComputedStyle(els[j]).fontSize)*.3)-b.t;if(need>0)els[j].style.top=(parseFloat(els[j].style.top)+need)+'px'}}
return{fromJSON,LAYOUTS,PLACES,fit,fitText,_:{esc,md,plain,tx,titleOf,imgSrc,unitSplit,QM,pens,buildPens,figures,objLayer,placeState}}})();
/* jlab: Beschriftung einer Figur. data-pos = je Klick [x, y, Breite, Schriftgröße, Deckkraft, hervorgehoben] oder 0 (nicht zu sehen). Steht im Layout am Ziel, bewegt wird nur der Abstand dorthin */
if(typeof FX!=='undefined'&&FX.types)FX.types.jlab={
count:e=>(e._P||(e._P=JSON.parse(e.dataset.pos))).length,
mount(e){this.count(e);const q=e._P.find(Boolean);e.style.transformOrigin={l:'0 0',c:'50% 0',r:'100% 0'}[e.dataset.al];this.seat(e,q);flow(e,'lp',q.slice(0,2).concat(q[3]),0,()=>{});this.tone(e,e._P[0]||q,0);glide(e,'lab',{o:e._P[0]?q[4]:0},{duration:0,flat:true})},
seat(e,q){e._q=q;const a=e.dataset.al,S=e.style;S.left=(a==='c'?q[0]-q[2]/2:a==='r'?q[0]-q[2]:q[0])+'px';S.top=q[1]+'px';S.width=q[2]+'px';S.fontSize=q[3]+'px'},
tone(e,q,du){if(e.dataset.fix===undefined&&e._on!==q[5]){e._on=q[5];tint(e,q[5],du,e.classList.contains('j-fl-v')?'var(--accent)':'var(--ink)')}},
/* Werte zählen hoch, wenn sie erscheinen */
tally(e,dl){const v=+e.dataset.num,t=e.textContent;if(e.dataset.num===undefined||reduced)return;const m=t.match(/^(.*?)([−-]?\d[\d.,\s\u00a0\u202f]*)(.*)$/s);if(!m)return;const dec=(String(v).split('.')[1]||'').length,num=m[2].replace(/\s+$/,''),post=m[2].slice(num.length)+m[3],f=x=>m[1]+FORM.num(x,{dec})+post;if(f(v)!==t)return;
  const T=FX.tally(e,f,v,m[1]);if(T)flow(e,'n',v,1500,x=>T.show(x[0]),{from:0,dl,ease:K.eout,done(){T.done()}})},
intro(e,dl){if(e._P[e._fx.s])this.tally(e,dl)},
set(e,s,an){const q=e._P[s],o=e._ch&&e._ch.lab?e._ch.lab[0]:1,go=(q,d)=>{const x0=e._flow.lp.x.slice();this.seat(e,q);const g=q.slice(0,2).concat(q[3]);flow(e,'lp',g,d,(x,p)=>{e.style.transform=p>=1?'':`translate(${(x[0]-g[0]).toFixed(2)}px,${(x[1]-g[1]).toFixed(2)}px) scale(${(x[2]/g[2]).toFixed(4)})`},{ease:K.bez(.45,0,.15,1)});return x0};
  if(!an){if(q){go(q,0);this.tone(e,q,0)}FX.clear(e);glide(e,'lab',{o:q?q[4]:0},{duration:0,flat:true});return}
  if(!q){glide(e,'lab',{o:0},{duration:380,easing:EZ.out,flat:true});return}
  if(o<.03){go(q,0);this.tone(e,q,0);glide(e,'lab',{o:q[4]},{duration:600,delay:1000,easing:EZ.in,flat:true});this.tally(e,1000);return}
  if(q.slice(0,4).join()!==e._q.slice(0,4).join()){mvOn(e);go(q,1150)}this.tone(e,q,600);glide(e,'lab',{o:q[4]},{duration:600,easing:EZ.in,flat:true})}};
/* Vergleich: zwei Spalten, Klick 1 Fokus links, Klick 2 Fokus rechts (eigener kleiner Effekt, nutzt das fx-System) */
/* jin: nur weich einblenden (für Grafik ohne Text, damit sie nicht vor dem Wechsel da ist) */
if(typeof FX!=='undefined'&&FX.types)FX.types.jin={count:()=>1,mount(){},set(){}};
if(typeof FX!=='undefined'&&FX.types)FX.types.jcmp={count:()=>3,mount(){},set(e,s,an){const sl=e.closest('.slide');if(sl)[0,1].forEach(i=>{const c=sl.querySelector('.j-f'+i),h=c&&c.querySelector('.h'),f=s===i+1;if(!c)return;
  glide(c,'dim',{o:s&&!f?.3:1},{duration:an?700:0,easing:EZ.in,flat:true});if(h)tint(h,f,an?700:0)})}};
