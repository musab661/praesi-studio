/* ===== Gemeinsamer Teil: Bühne, Referentenansicht, Synchronisation ===== */
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let poll={h:0,c:24},state={idx:0,step:0},mode=null;
const stepsOf=i=>Core.slides[i].steps||0;
/* Sprechtext pro Folie: Text, Liste pro Klick, oder Objekt {short:'Stichpunkte', long:'ausformuliert', speaker:'Name'} (auch als Listeneintrag) */
const noteOf=(i,k)=>{const s=Core.slides[i],n=s.notes;let e=Array.isArray(n)?(n[k]??n[n.length-1]):n;if(e==null)e='';if(typeof e==='string')e={long:e};return{short:e.short||'',long:e.long||e.short||'',speaker:e.speaker||s.speaker||''}};
/* ---- Quellenverzeichnis: immer die letzte Folie ----
   Core.sources: Text oder {title, site, author, date, url, accessed, type ('web'|'book'|'paper'|'video'|'other'), year, publisher, journal, doi, isbn, short, given}.
   Hat keine Folie quellen:true, hängt die Engine eine an (bei vielen Quellen mehrere). Eine eigene Folie {quellen:true, …} bekommt die Liste dazu.
   Beschriftung in der Sprache der Präsentation (<html lang>, im @deck-Kopf "lang"), Farben und Schriften aus den Variablen der Präsentation. */
const LANG=(document.documentElement.lang||'de').slice(0,2).toLowerCase();
const QL=(Q=>Q[LANG]||Q.en)({
  de:{h:'Quellen',acc:'abgerufen am',all:'Alle Links abgerufen am',loc:'de-DE',short:'• Quellen zeigen\n• Danke fürs Zuhören\n• Fragen?',long:'Das sind meine Quellen. Vielen Dank fürs Zuhören! Gibt es noch Fragen?'},
  en:{h:'Sources',acc:'accessed',all:'All links accessed',loc:'en-GB',short:'• Show the sources\n• Thank you\n• Questions?',long:'These are my sources. Thank you for listening! Do you have any questions?'},
  fr:{h:'Sources',acc:'consulté le',all:'Liens consultés le',loc:'fr-FR',short:'• Sources\n• Merci\n• Questions ?',long:'Voici mes sources. Merci de votre attention ! Avez-vous des questions ?'},
  es:{h:'Fuentes',acc:'consultado el',all:'Enlaces consultados el',loc:'es-ES',short:'• Fuentes\n• Gracias\n• ¿Preguntas?',long:'Estas son mis fuentes. ¡Gracias por su atención! ¿Tienen preguntas?'}});
function qDate(d){const m=String(d||'').match(/^(\d{4})(?:-(\d\d))?(?:-(\d\d))?$/);if(!m)return String(d||'');if(!m[2])return m[1];
  const o=m[3]?(LANG==='de'?{day:'2-digit',month:'2-digit',year:'numeric'}:{day:'numeric',month:'short',year:'numeric'}):{month:'long',year:'numeric'};
  try{return new Intl.DateTimeFormat(QL.loc,{...o,timeZone:'UTC'}).format(new Date(Date.UTC(+m[1],+m[2]-1,+(m[3]||1))))}catch(_){return String(d)}}
/* Link zum Anzeigen: ohne https://, www. und Werbe-Anhänge (utm_ …) */
function qUrl(u){let s=String(u||'').replace(/^https?:\/\/(www\.)?/i,'');const q=s.indexOf('?');
  if(q>=0){const keep=s.slice(q+1).split('&').filter(p=>p&&!/^(utm_|fbclid|gclid|mc_)/i.test(p));s=s.slice(0,q)+(keep.length?'?'+keep.join('&'):'')}return s.replace(/\/$/,'')}
function qEntry(s){if(typeof s==='string')return{main:s,sub:'',meta:'',url:'',acc:''};s=s||{};
  const type=s.type||(s.url?'web':s.doi||s.journal?'paper':s.publisher||s.isbn?'book':'other'),au=s.author||'',yr=s.year||(s.date?String(s.date).slice(0,4):'');let main,sub;
  if(s.text){main=s.text;sub=''}
  else if(type==='book'||type==='paper'){main=(au?au+(yr?' ('+yr+')':'')+': ':'')+(s.title||'');sub=[type==='paper'?s.journal:s.publisher,s.place].filter(Boolean).join(', ')}
  else{main=s.title||s.site||'';sub=[au&&au!==s.site?au:'',s.site&&s.site!==main?s.site:'',qDate(s.date)].filter(Boolean).join(', ')}
  const url=s.url||(s.doi?'https://doi.org/'+String(s.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//i,''):'');
  return{main,sub,meta:url?qUrl(url):s.isbn?'ISBN '+s.isbn:'',url,acc:s.accessed?qDate(s.accessed):''}}
const qText=e=>[e.main,e.sub,e.url||e.meta].filter(Boolean).join('. ')+(e.url&&e.acc?` (${QL.acc} ${e.acc})`:'');
/* Aufteilen auf Spalten und Folien. Geschätzt aus der Textlänge (nicht gemessen), damit jedes Gerät dieselbe Folienzahl hat. */
function qPages(E,per){per=per||99;const H=650,ln=(t,c)=>Math.max(1,Math.ceil(t.length/c)),h=(e,wide)=>ln(e.main,wide?92:42)*37+(e.sub?ln(e.sub,wide?104:47)*31+2:0)+(e.metaT?ln(e.metaT,wide?112:50)*29+4:0)+26;
  if(E.length<=per&&E.reduce((a,e)=>a+h(e,true),0)<=H)return[{wide:true,cols:[E]}];
  const pages=[];let cols=[[]],y=0,n=0;
  for(const e of E){const eh=h(e,false);if(n>=per||(y+eh>H&&cols[cols.length-1].length)){if(n<per&&cols.length<2){cols.push([]);y=0}else{pages.push({wide:false,cols});cols=[[]];y=0;n=0}}cols[cols.length-1].push(e);y+=eh;n++}
  pages.push({wide:false,cols});
  /* Seiten mit nur einer Spalte (meist die letzte): breit setzen, wenn es passt */
  pages.forEach(p=>{if(p.cols.length===1&&p.cols[0].reduce((a,e)=>a+h(e,true),0)<=H)p.wide=true});return pages}
function quellenHTML(pg,k,n,acc1){const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);let i=0;
  const ent=e=>`<div class="q-e" data-in="${300+(i++)*90}" data-whole><b class="q-n">${String(e.no).padStart(2,'0')}</b><p class="q-m">${esc(e.main)}</p>${e.sub?`<p class="q-s">${esc(e.sub)}</p>`:''}${e.metaT?`<p class="q-u">${esc(e.metaT)}</p>`:''}</div>`;
  const cols=pg.cols.map((c,ci)=>`<div class="q-col${pg.wide?' q-wide':''}" style="left:${ci?1000:200}px">${c.map(ent).join('')}</div>`).join('');
  return`<h2 class="h q-h" data-in="0">${esc(Core.sourcesTitle||QL.h)}${n>1?` <span class="q-p">${k+1}/${n}</span>`:''}</h2>${cols}${acc1?`<p class="q-f" data-in="${300+i*90}">${esc(QL.all+' '+acc1)}</p>`:''}`}
const QS=(()=>{const L=Core.sources||[];if(!L.length)return[];
  const E=L.map((s,i)=>Object.assign(qEntry(s),{no:i+1})),accs=[...new Set(E.filter(e=>e.url).map(e=>e.acc))],acc1=accs.length===1&&accs[0]?accs[0]:'';
  E.forEach(e=>{e.metaT=e.meta+(e.url&&e.acc&&!acc1?` · ${QL.acc} ${e.acc}`:'')});
  const at=Core.slides.findIndex(s=>s.quellen),li=Math.max(0,(at>=0?at:Core.slides.length)-1),pages=qPages(E,Core.sourcesPerSlide);
  const sn=Core.sourcesNotes,note=typeof sn==='string'?{long:sn}:sn||{short:QL.short,long:QL.long},sp=Core.slides.length?noteOf(li,stepsOf(li)).speaker:'';
  /* Schriften für Kerne ohne die Variablen --fd/--fb: aus Core.fonts ("800 100px Mont") */
  const fam=f=>{const m=String(f||'').match(/(\d{3})?\s*[\d.]+px(?:\/\S+)?\s+(.+)$/);return m?[m[2].replace(/"/g,"'"),m[1]||'']:['','']},[fh,fw]=fam((Core.fonts||[])[0]),[fb]=fam((Core.fonts||[])[1]||(Core.fonts||[])[0]);
  const fv=(fh?`--q-fh:${fh};`:'')+(fw?`--q-fhw:${fw};`:'')+(fb?`--q-fb:${fb};`:''),idx=[];
  pages.forEach((pg,k)=>{let s,i;if(!k&&at>=0){s=Core.slides[at];i=at}else{s={quellen:true,auto:true};i=k?idx[k-1]+1:Core.slides.length;Core.slides.splice(i,0,s)}
    idx.push(i);s.steps=0;s.html=(s.html||'')+`<div class="quellen" style="${fv}">${quellenHTML(pg,k,pages.length,acc1)}</div>`;if(s.notes==null)s.notes={...note,speaker:note.speaker||sp}});
  return idx})();
/* Kerne, die keine reinen HTML-Folien zeigen können (eigene Kerne): Quellen-Folie als deckende Ebene über dem Kern */
if(QS.length&&!Core.htmlSlides){const show0=Core.show.bind(Core),stat0=Core.renderStatic.bind(Core),isQ=i=>!!(Core.slides[i]&&Core.slides[i].quellen),base=Math.max(0,QS[0]-1);
  const over=(st,i,anim,dir)=>{const old=st.querySelector(':scope>.q-over');if(old&&old._i===i)return;const q=document.createElement('section');q.className='slide q-over';q._i=i;q.innerHTML=Core.slides[i].html||'';st.appendChild(q);
    if(old){old._gone=true;if(anim&&!reduced)textOut(old,dir);else old.remove()}
    /* Kern darunter ausblenden, sobald die Ebene deckt (sonst läge sein Text unsichtbar unter der Liste) */
    const hide=()=>{if(q.isConnected&&!q._gone)st.classList.add('q-on')};
    if(anim&&!reduced){if(!old)q.animate([{opacity:0},{opacity:1}],{duration:800,easing:'ease-out'}).onfinish=hide;else hide();reveal(q,old?350:450,dir)}else hide()};
  const off=(st,anim)=>{st.classList.remove('q-on');st.querySelectorAll(':scope>.q-over').forEach(q=>{q._gone=true;if(!anim||reduced){q.remove();return}const a=q.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-in',fill:'forwards'});a.onfinish=()=>q.remove()})};
  Core.show=(st,i,dir,k)=>{if(isQ(i)){over(st,i,true,dir);return null}const was=!!st.querySelector(':scope>.q-over'),key=i+':'+(k||0);off(st,true);if(was&&st._qb===key)return null;st._qb=key;return show0(st,i,dir,k)};
  Core.renderStatic=(st,i,k)=>{off(st,false);if(isQ(i)){stat0(st,base,stepsOf(base));over(st,i,false);return}stat0(st,i,k)}}
/* Startposition von außen (App lädt eine Ansicht mitten im Vortrag neu): window.__praesiStart={idx,step,h,c} */
{const s0=window.__praesiStart;if(s0&&Number.isInteger(s0.idx)&&s0.idx>=0&&s0.idx<Core.slides.length){state={idx:s0.idx,step:Math.min(Math.max(0,s0.step|0),stepsOf(s0.idx))};if(typeof s0.c==='number')poll={c:s0.c,h:Math.max(0,Math.min(s0.c,s0.h|0))}}}
const stages=new Set();
const ro=new ResizeObserver(()=>stages.forEach(fit));
function fit(st){const b=st.parentElement;if(!b)return;const s=Math.min(b.clientWidth/1920,b.clientHeight/1080)||.01;st.style.transform=`translate(-50%,-50%) scale(${s})`;if(st._redraw)st._redraw()}
function makeStage(box,live){const st=document.createElement('div');st.className='stage';box.appendChild(st);stages.add(st);ro.observe(box);Core.init(st,live);fit(st);return st}
function fmt(e,v){const d=+(e.dataset.dec||0);return(e.dataset.pre||'')+v.toFixed(d)+(e.dataset.suf||'')}
function countUp(e,delay,dur){const to=+e.dataset.count;e.textContent=fmt(e,0);setTimeout(()=>{const t0=performance.now();(function g(t){const p=Math.min(1,(t-t0)/(dur||1800));e.textContent=fmt(e,to*(1-Math.pow(1-p,4)));if(p<1)requestAnimationFrame(g)})(t0)},delay)}
/* ---- Bewegung für alle Kerne ----
   Federn statt fester Kurven: springF(z) läuft von 0 nach 1, schwingt leicht über und pendelt sich ein (z = Dämpfung, kleiner = mehr Schwung).
   SPR.* sind dieselben Federn als CSS-Kurven (für Web Animations und CSS-Transitions über var(--spr-soft) usw.). */
const springF=z=>{const w=6.6/z,wd=w*Math.sqrt(1-z*z);return t=>t>=1?1:t<=0?0:1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t))};
const SPR=(()=>{let ok=false;try{document.createElement('div').animate([{opacity:0},{opacity:1}],{duration:1,easing:'linear(0,1)'}).cancel();ok=true}catch(_){}
  const css=z=>{if(!ok)return'cubic-bezier(.22,1,.36,1)';const f=springF(z);return'linear('+Array.from({length:61},(_,i)=>+f(i/60).toFixed(4)).join(',')+')'};
  const o={soft:css(.8),bouncy:css(.55),firm:css(.92)};for(const k in o)document.documentElement.style.setProperty('--spr-'+k,o[k]);return o})();
/* Text fliegt nicht herein, er wird scharf: Wort für Wort, leicht in Richtung der Kamerafahrt (dir 1 vor, -1 zurück, 0 ohne) */
function words(e){if(e._w)return e._w;const out=[];if(e.dataset.fx!==undefined){e._w=[];return e._w}/* Effekte (fx.js) erscheinen selbst */
  if(e.dataset.whole!==undefined||e.dataset.count!==undefined||e.querySelector('[data-count],video')){e._w=[e];return e._w}/* data-whole: als Ganzes scharf werden */
  const walk=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===3){if(!c.textContent.trim())return;const fr=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p))fr.appendChild(document.createTextNode(p));else{const s=document.createElement('span');s.className='w';s.textContent=p;fr.appendChild(s);out.push(s)}});c.replaceWith(fr)}
    else if(c.nodeType===1&&c.namespaceURI==='http://www.w3.org/1999/xhtml'&&c.tagName!=='BR'&&c.dataset.fx===undefined)walk(c)});
  walk(e);e._w=out.length?out:[e];return e._w}
function wordsIn(e,delay,dir){if(reduced)return;const ws=words(e),big=ws.length<4;
  /* translate/scale statt transform: Eigene Drehung des Elements (z. B. schräges Polaroid) bleibt erhalten und springt am Ende nicht hinein */
  ws.forEach((w,k)=>w.animate([{opacity:0,filter:'blur(10px)',translate:`${(dir||0)*30}px 0px`,scale:`${big?1.06:1.03}`},{opacity:1,filter:'blur(0px)',translate:'0px 0px',scale:'1'}],{duration:1050,delay:delay+k*45,easing:SPR.soft,fill:'backwards'}))}
function reveal(el,base,dir){el.querySelectorAll('[data-in]').forEach(e=>{if(!e.parentElement.closest('[data-in]'))wordsIn(e,(base||0)+(+e.dataset.in),dir)})}
/* Alte Folie: verschwimmt und gleitet gegen die Fahrtrichtung weg */
function textOut(el,dir,done){if(reduced){el.remove();done&&done();return}
  const a=el.animate([{opacity:1,filter:'blur(0px)',translate:'0px 0px',scale:'1'},{opacity:0,filter:'blur(12px)',translate:`${-(dir||0)*70}px 0px`,scale:'.985'}],{duration:480,easing:'cubic-bezier(.3,0,.7,1)',fill:'forwards'});a.onfinish=()=>{el.remove();done&&done()}}
/* Gleiche data-id auf alter und neuer Folie: das Element wandert an seinen neuen Platz und verwandelt sich (Größe, Farbe), statt zu verschwinden.
   Gibt die neuen Elemente zurück, die so übernommen wurden (sie werden nicht noch einmal eingeblendet). */
function morph(oldSec,newSec){const kept=new Set();if(!oldSec||!newSec||reduced)return kept;const sc=newSec.parentElement.getBoundingClientRect().width/1920||1;
  newSec.querySelectorAll('[data-id]').forEach(n=>{if(n.closest('[data-step],[data-until]'))return;const o=oldSec.querySelector(`[data-id="${CSS.escape(n.dataset.id)}"]`);if(!o)return;
    const hid=o.closest('[data-step],[data-until]');if(hid&&+getComputedStyle(hid).opacity<.05)return;
    const a=o.getBoundingClientRect(),b=n.getBoundingClientRect();if(!a.width||!b.width)return;const co=getComputedStyle(o),cn=getComputedStyle(n);
    const s=o.textContent.trim()&&parseFloat(cn.fontSize)?parseFloat(co.fontSize)/parseFloat(cn.fontSize):a.width/b.width;
    /* translate/scale statt transform, damit eine eigene Drehung bleibt; bei eigener Drehung ohne Größenwechsel und mit eigenem Drehpunkt (sonst springt sie am Ende) */
    const own=cn.transform&&cn.transform!=='none',k0={translate:`${(a.left-b.left)/sc}px ${(a.top-b.top)/sc}px`,scale:`${own?1:s}`,color:co.color,opacity:+co.opacity||1},k1={translate:'0px 0px',scale:'1',color:cn.color,opacity:+cn.opacity};
    if(!own){k0.transformOrigin=k1.transformOrigin='0 0'}
    n.animate([k0,k1],{duration:1300,easing:SPR.soft});
    o.style.visibility='hidden';kept.add(n)});
  return kept}
function finalText(el){el.querySelectorAll('[data-count]').forEach(e=>e.textContent=fmt(e,+e.dataset.count))}
const nextOf=s=>s.step<stepsOf(s.idx)?{idx:s.idx,step:s.step+1}:s.idx<Core.slides.length-1?{idx:s.idx+1,step:0}:null;
const prevOf=s=>s.step>0?{idx:s.idx,step:s.step-1}:s.idx>0?{idx:s.idx-1,step:stepsOf(s.idx-1)}:null;

/* Publikum */
let aStage=null,video=null,aIdx=-1,aStep=0;
function audShow(i,step){step=step||0;const dir=aIdx<0?0:(i>aIdx||(i===aIdx&&step>aStep)?1:-1);aIdx=i;aStep=step;const sec=Core.show(aStage,i,dir,step);
  if(video&&sec){const slot=sec.querySelector('.video-slot');if(slot){video.pause();video.currentTime=0;slot.appendChild(video)}}}
function startAudience(){
  mode='audience';$('#start').style.display='none';const a=$('#aud');a.style.display='block';
  aStage=makeStage(a,true);
  if(Core.video){video=document.createElement('video');video.src=Core.video;video.playsInline=true;video.setAttribute('playsinline','');video.controls=true;video.preload='auto';if(!NATIVE)video.play().then(()=>{video.pause();video.currentTime=0}).catch(()=>{})/* Safari-Trick zum Freischalten; die App erlaubt Abspielen ohnehin, dort würde er kurz Ton abspielen */}
  audShow(state.idx,state.step);wake();
  a.addEventListener('click',e=>{if(e.target.closest('video,#fs'))return;e.clientX<innerWidth/3?go(prevOf(state)):go(nextOf(state))});
  let ht;const fsb=$('#fs');const showFs=()=>{fsb.classList.remove('hide');clearTimeout(ht);ht=setTimeout(()=>fsb.classList.add('hide'),3000)};
  a.addEventListener('pointermove',showFs);showFs();
  fsb.addEventListener('click',()=>{const d=document.documentElement;try{(d.requestFullscreen||d.webkitRequestFullscreen).call(d)}catch(_){}});
  send({type:'ask'});
}

/* Referent: Skript groß ("Jetzt" und "Mit dem nächsten Klick"), Uhr mit Plan und Abweichung, Übergabe zwischen Vortragenden, Üben.
   Zeilen im Sprechtext: "~ " kürzbar (fällt weg, wenn du hinter dem Plan bist), "+ " Zusatz (nur wenn Zeit übrig ist), "! " Regie, "!! " wichtige Regie, "@3" 3 s Pause. */
let cStage,nStage,tRun=false,tAcc=0,tStart=0,stepE=0,lastKey='',pMode='normal',learn=0,peek=false,qZoom=-1,PLAN=null,run={s:{},saved:false},nfs=0;
try{nfs=+localStorage.getItem('praesi-nfs2')||0;learn=+localStorage.getItem('praesi-learn')||0}catch(_){}
if(!(learn>=0&&learn<=2))learn=0;
const LATE=20,EARLY=-20,LEARN=['Üben','Üben: Anfangsbuchstaben','Üben: nur Folie'];
const secs=()=>(tAcc+(tRun?Date.now()-tStart:0))/1000;
const clk=s=>{s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const mmss=s=>{s=Math.round(Math.abs(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const keyOf=s=>s.idx+':'+s.step;
const wc=t=>String(t||'').split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length;
const initials=t=>t.replace(/(\p{L})[\p{L}\p{M}'’-]*/gu,'$1');
function lns(t){return String(t||'').split('\n').map(l=>{l=l.trim();let m;if(!l)return null;
  if((m=l.match(/^!!\s+(.+)/)))return{k:'regie',hl:true,t:m[1]};
  if((m=l.match(/^([~+!])\s+(.+)/)))return{k:{'~':'opt','+':'bonus','!':'regie'}[m[1]],t:m[2],hl:m[1]==='!'&&/^HIGHLIGHT\b/.test(m[2])};
  if((m=l.match(/^@(\d+(?:[.,]\d+)?)$/)))return{k:'pause',s:parseFloat(m[1].replace(',','.'))};
  return{k:'core',t:l}}).filter(Boolean)}
const TT=[];function slideTitle(i){if(TT[i]!=null)return TT[i];const s=Core.slides[i]||{};let t=s.title||'';
  if(!t&&s.quellen)t=Core.sourcesTitle||QL.h;
  if(!t&&s.html)try{const h=new DOMParser().parseFromString(s.html,'text/html').querySelector('h1,h2,.h,h3');if(h)t=h.textContent}catch(_){}
  return TT[i]=String(t).replace(/\s+/g,' ').trim()}
/* Plan: Sekunden pro Klick-Zustand. Geschätzt aus dem Sprechtext (2,3 Wörter pro Sekunde, Pausen, 1,5 s pro Klick), nach Probeläufen gemessen. Mit "duration" auf die Zielzeit gestreckt. */
function buildPlan(){const st=[];Core.slides.forEach((s,i)=>{for(let k=0;k<=stepsOf(i);k++)st.push({key:i+':'+k,i,k})});
  let runs=[];try{runs=JSON.parse(localStorage.getItem('praesi-runs-'+Core.id)||'[]')}catch(_){}
  const ms={};runs.forEach(r=>Object.entries(r.s||{}).forEach(([k,v])=>{(ms[k]=ms[k]||[]).push(v)}));
  let words=0;const raw=st.map((x,j)=>{const t=noteOf(x.i,x.k).long,same=j&&st[j-1].i===x.i&&noteOf(x.i,x.k-1).long===t;
    const L=same?[]:lns(t),w=L.filter(l=>l.k==='core'||l.k==='opt').reduce((a,l)=>a+wc(l.t),0),p=L.filter(l=>l.k==='pause').reduce((a,l)=>a+l.s,0);words+=w;
    const m=ms[x.key];return m?m.reduce((a,b)=>a+b,0)/m.length:w/2.3+p+1.5});
  const sum=raw.reduce((a,b)=>a+b,0)||1,fixed=Core.duration>0,T=fixed?Core.duration*60:sum,f=T/sum,d=new Map(),at=new Map();let acc=0;
  st.forEach((x,j)=>{d.set(x.key,raw[j]*f);at.set(x.key,acc);acc+=raw[j]*f});
  PLAN={T,fixed,ok:words>=20||runs.length>0,runs:runs.length,d,at,last:st[st.length-1].key,
    opt:Core.slides.some((s,i)=>{for(let k=0;k<=stepsOf(i);k++)if(lns(noteOf(i,k).long).some(l=>l.k==='opt'||l.k==='bonus'))return true;return false})}}
/* Probelauf: Zeit pro Zustand mitschreiben; ein ganzer Durchlauf (mindestens 3/4 der Zielzeit) verbessert den Plan beim nächsten Mal */
function account(){if(!lastKey)return;const e=secs(),dt=e-stepE;if(dt>0)run.s[lastKey]=(run.s[lastKey]||0)+dt}
function saveRun(){if(run.saved||!PLAN)return;const e=secs();if(e<PLAN.T*.75)return;run.saved=true;
  try{const k='praesi-runs-'+Core.id,L=JSON.parse(localStorage.getItem(k)||'[]');L.push({t:Math.round(e),s:run.s});localStorage.setItem(k,JSON.stringify(L.slice(-5)))}catch(_){}}
function renderPres(){
  const i=state.idx,k=state.step,n=nextOf(state),key=keyOf(state);
  if(key!==lastKey){account();stepE=secs();lastKey=key;peek=false;qZoom=-1;if(PLAN&&key===PLAN.last&&tRun)saveRun()}
  Core.renderStatic(cStage,i,k);
  nStage.querySelectorAll('.endmask').forEach(x=>x.remove());
  if(n)Core.renderStatic(nStage,n.idx,n.step);else{Core.renderStatic(nStage,i,k);const m=document.createElement('div');m.className='endmask';m.textContent='Ende';nStage.appendChild(m)}
  $('#count').textContent=`Folie ${i+1} von ${Core.slides.length}`+(stepsOf(i)?`, Klick ${k} von ${stepsOf(i)}`:'');
  $('#stitle').textContent=slideTitle(i);
  $('#pollCtl').style.display=Core.slides[i].poll?'flex':'none';$('#pollH').textContent=poll.h;$('#pollC').textContent=poll.c;
  $('#vidBtn').style.display=Core.video?'':'none';
  document.documentElement.style.setProperty('--nfs',Math.round(nfsNow()*.62)+'px');
  showNotes();showFaq();tick();
}
/* Skript: Stichpunkte oder ausformuliert; bei mehreren Vortragenden sieht jeder auf seinem Gerät, wann er dran ist */
let nShort=false,who='';try{nShort=localStorage.getItem('praesi-nmode2')==='short';who=localStorage.getItem('praesi-who-'+Core.id)||''}catch(_){}
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const nfsNow=()=>nfs||Math.round(Math.max(22,Math.min(58,Math.min(innerWidth,innerHeight*1.45)*.034)));
function textOf(N){return learn?N.long:(N.short&&N.long&&N.short!==N.long&&nShort?N.short:N.long)}
function lines(box,text,dim){box.innerHTML='';
  if(learn===2&&!peek){if(text.trim())box.appendChild(el('p','s-free','Frei sprechen, die Folie ist dein Hinweis. Antippen zeigt den Text.'));return}
  lns(text).forEach(l=>{if(l.k==='pause'||(l.k==='opt'&&pMode==='late')||(l.k==='bonus'&&pMode!=='early'))return;
    const p=el('p','s-'+l.k+(l.hl?' s-hl':'')+(dim?' s-dim':''));
    if(l.k==='opt'||l.k==='bonus')p.appendChild(el('span','s-tag',l.k==='opt'?'kürzbar':'Zeit übrig'));
    p.append(learn===1&&l.k!=='regie'?initials(l.t):l.t);box.appendChild(p)})}
function fitText(box,max,min){let px=max;box.style.fontSize=px+'px';while(px>min&&box.scrollHeight>box.clientHeight+1){px-=2;box.style.fontSize=px+'px'}}
function showNotes(){const i=state.idx,k=state.step,n=nextOf(state),s=Core.slides[i],N=noteOf(i,k),mine=!who||!N.speaker||who===N.speaker;
  const both=!!(N.short&&N.long&&N.short!==N.long),mb=$('#nMode');mb.style.display=both&&!learn?'':'none';mb.textContent=nShort?'Ausformuliert zeigen':'Stichpunkte zeigen';
  const lb=$('#learnBtn');lb.textContent=LEARN[learn];lb.classList.toggle('on',learn>0);
  const nl=$('#nowLbl');nl.textContent='Jetzt';
  if(N.speaker)nl.appendChild(el('span','p-who'+(mine?'':' other'),!who?N.speaker:mine?'Du bist dran':N.speaker+' spricht'));
  const txt=textOf(N);lines($('#notes'),txt,!mine);
  /* Was nach dem nächsten Klick kommt */
  const xl=$('#nextLbl'),nb=$('#nnote');xl.textContent='';nb.innerHTML='';
  if(!n){xl.textContent='Ende der Präsentation';nb.appendChild(el('p','s-free','Das war der letzte Klick.'))}
  else{const NN=noteOf(n.idx,n.step),ns=n.idx!==i,ttl=slideTitle(n.idx),nmine=!who||!NN.speaker||who===NN.speaker;let t;
    if(NN.speaker&&NN.speaker!==N.speaker)t=(who&&NN.speaker===who?'Gleich bist du dran':'Übergabe an '+NN.speaker)+(ns&&ttl?': '+ttl:'');
    else t=ns?'Nächste Folie'+(ttl?': '+ttl:''):'Mit dem nächsten Klick';
    xl.append(t);if(!ns)xl.appendChild(el('small','',`Klick ${n.step} von ${stepsOf(n.idx)}`));
    const nt=textOf(NN);if(!ns&&NN.long===N.long)nb.appendChild(el('p','s-free','Gleicher Sprechtext, die Folie baut nur weiter auf.'));else lines(nb,nt,!nmine)}
  /* Quellen-Folie: die Rückfragen groß statt des nächsten Schritts */
  const qs=s.quellen?(Core.questions||[]):[],say=$('#say'),qc=$('#qcards');say.classList.toggle('qmode',qs.length>0);qc.innerHTML='';qc.classList.toggle('zoom',qZoom>=0);
  qs.forEach((x,j)=>{const b=el('button','qc'+(j===qZoom?' big':'')),h=el('b');h.append(el('i','',String(j+1)),x.q);b.append(h,el('span','',x.a||''));b.onclick=()=>{qZoom=qZoom===j?-1:j;showNotes()};qc.appendChild(b)});
  const base=nfsNow();fitText($('#notes'),base,Math.min(base,18));fitText(nb,Math.round(base*.8),Math.min(base,16));
  if(qs.length){const cards=[...qc.children].filter(c=>qZoom<0||c.classList.contains('big'));let px=qZoom>=0?Math.round(base*1.7):Math.round(base*.8);
    const ap=()=>cards.forEach(c=>{c.style.fontSize=px+'px'});ap();while(px>12&&cards.some(c=>c.scrollHeight>c.clientHeight+1)){px-=1;ap()}}}
/* Rechts unten: Rückfragen zu dieser Folie, sonst der Ablauf ab hier (mit geplanter Startzeit) */
function showFaq(){const i=state.idx,q=Core.slides[i].questions||[],f=$('#faq');f.innerHTML='';f.hidden=false;
  if(q.length){f.appendChild(el('h4','','Falls gefragt'));const dl=el('dl');q.forEach(x=>{dl.append(el('dt','',x.q),el('dd','',x.a||''))});f.appendChild(dl);return}
  const ol=el('ol','p-flow');for(let j=i;j<Math.min(Core.slides.length,i+8);j++){const li=el('li',j===i?'now':'');li.append(el('b','',String(j+1)),el('span','',slideTitle(j)||'Folie '+(j+1)));
    if(PLAN&&PLAN.ok)li.appendChild(el('time','',mmss(PLAN.at.get(j+':0')||0)));ol.appendChild(li)}
  f.append(el('h4','','Ablauf'),ol);while(ol.children.length>2&&f.scrollHeight>f.clientHeight+1)ol.lastChild.remove()}
function openQA(){const box=$('#qaBox');box.innerHTML='';
  const part=(title,list)=>{if(!list||!list.length)return;box.appendChild(el('h3','',title));list.forEach(x=>{const d=el('div','qa');d.append(el('b','',x.q),el('p','',x.a));box.appendChild(d)})};
  part('Zu dieser Folie',Core.slides[state.idx].questions);part('Allgemein',Core.questions);$('#qa').style.display='block'}
function tick(){const e=secs(),t=$('#timer');t.textContent=clk(e);t.classList.toggle('run',tRun);if(!PLAN)return;
  const pl=$('#plan'),pr=$('#prog'),D=$('#delta'),M=$('#pMode');
  if(!PLAN.ok&&!PLAN.fixed){pl.hidden=true;pr.hidden=true;M.hidden=true;return}
  const k=keyOf(state),p0=PLAN.at.get(k)||0,pd=PLAN.d.get(k)||0,exp=PLAN.ok?p0+Math.min(Math.max(0,e-stepE),pd):e,d=e-exp,goal=(PLAN.fixed?'Ziel ':'Ziel ≈ ')+mmss(PLAN.T);
  $('#planTxt').textContent=!tRun&&e<1?'Uhr startet mit dem ersten Weiter · '+goal:PLAN.ok?'Plan hier '+mmss(exp)+' · '+goal:goal;
  const show=PLAN.ok&&(tRun||e>=1);D.hidden=!show;D.textContent=Math.abs(d)<5?'Im Plan':(d>0?'+':'−')+mmss(d)+(d>0?' hinter Plan':' vor Plan');D.className=d>LATE?'late':d<EARLY?'early':'';
  pr.querySelector('i').style.width=Math.min(100,e/PLAN.T*100)+'%';const u=pr.querySelector('u');u.hidden=!PLAN.ok;u.style.left=Math.min(100,exp/PLAN.T*100)+'%';
  const m=!show?'normal':!tRun?pMode:d>LATE?'late':d<EARLY?'early':'normal';
  M.hidden=!PLAN.opt||m==='normal';M.className='p-mode '+m;M.textContent=m==='late'?'Kürzbare Sätze ausgeblendet':m==='early'?'Zusätze eingeblendet':'';
  if(m!==pMode){pMode=m;if(PLAN.opt)showNotes()}}
function toggleTimer(force){const on=force===undefined?!tRun:force;if(on===tRun)return;if(on)tStart=Date.now();else tAcc+=Date.now()-tStart;tRun=on;tick()}
function setPoll(h,c){c=Math.max(4,Math.min(40,c));poll={c,h:Math.max(0,Math.min(c,h))};renderPres();send({type:'poll',h:poll.h,c:poll.c})}
/* Farben der Präsentation für die Bedienung: Schrift auf dem Akzent (Weiter-Knopf) schwarz oder weiß, Akzent als Schrift nur mit genug Kontrast */
function themeUI(){const cv=document.createElement('canvas').getContext('2d'),cs=getComputedStyle(document.documentElement);
  const rgb=v=>{cv.fillStyle='#000';cv.fillStyle=v.trim()||'#000';const h=cv.fillStyle;if(h[0]==='#')return[1,3,5].map(j=>parseInt(h.slice(j,j+2),16));const m=h.match(/[\d.]+/g)||[0,0,0];return m.slice(0,3).map(Number)};
  const lum=c=>{const f=x=>(x/=255)<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const bg=rgb(cs.getPropertyValue('--p-bg')),ink=rgb(cs.getPropertyValue('--p-ink')),acc=rgb(cs.getPropertyValue('--p-acc')),dark=lum(bg)<.25,r=document.documentElement.style;
  r.setProperty('--p-on',con(acc,[0,0,0])>=con(acc,[255,255,255])?'#000':'#fff');
  r.setProperty('--p-acct',con(acc,bg)>=3?'var(--p-acc)':'var(--p-ink)');
  if(dark){r.setProperty('--p-late','#FF7B72');r.setProperty('--p-early','#5BD08F')}
  if(NATIVE)try{window.webkit.messageHandlers.praesi.postMessage(JSON.stringify({type:'theme',bg:'#'+bg.map(x=>(+x).toString(16).padStart(2,'0')).join(''),dark}))}catch(_){}}
function startPresenter(){
  mode='presenter';$('#start').style.display='none';const p=$('#pres');p.style.display='grid';
  themeUI();buildPlan();
  cStage=makeStage($('#cur'),false);nStage=makeStage($('#nxt'),false);
  wake();setInterval(tick,500);setInterval(status,1000);
  $('#next').onclick=()=>{toggleTimer(true);go(nextOf(state))};$('#prev').onclick=()=>go(prevOf(state));
  $('#timer').onclick=()=>toggleTimer();$('#tReset').onclick=()=>{tAcc=0;tStart=Date.now();stepE=0;run={s:{},saved:false};pMode='normal';showNotes();tick()};
  $('#fMinus').onclick=()=>{nfs=Math.max(16,nfsNow()-2);saveF()};$('#fPlus').onclick=()=>{nfs=Math.min(72,nfsNow()+2);saveF()};
  $('#vidBtn').onclick=()=>send({type:'video'});
  $('#hMinus').onclick=()=>setPoll(poll.h-1,poll.c);$('#hPlus').onclick=()=>setPoll(poll.h+1,poll.c);
  $('#cMinus').onclick=()=>setPoll(poll.h,poll.c-1);$('#cPlus').onclick=()=>setPoll(poll.h,poll.c+1);
  $('#ovBtn').onclick=openOverview;$('#over').onclick=e=>{if(e.target.id==='over')$('#over').style.display='none'};
  $('#nMode').onclick=()=>{nShort=!nShort;try{localStorage.setItem('praesi-nmode2',nShort?'short':'long')}catch(_){}showNotes()};
  $('#learnBtn').onclick=()=>{learn=(learn+1)%3;peek=false;try{localStorage.setItem('praesi-learn',learn)}catch(_){}showNotes()};
  $('#notes').onclick=()=>{if(learn===2){peek=!peek;showNotes()}};
  if((Core.questions||[]).length||Core.slides.some(s=>(s.questions||[]).length)){$('#qBtn').style.display='';$('#qBtn').onclick=openQA}
  $('#qa').onclick=e=>{if(e.target.id==='qa'||e.target.id==='qaClose')$('#qa').style.display='none'};
  const sp=Core.speakers||[],ws=$('#who');if(sp.length){ws.style.display='';ws.append(new Option('Skript: alle',''),...sp.map(s=>new Option('Skript: '+s,s)));ws.value=sp.includes(who)?who:'';who=ws.value;
    ws.onchange=()=>{who=ws.value;try{localStorage.setItem('praesi-who-'+Core.id,who)}catch(_){}showNotes()}}else who='';
  renderPres();
  let rz=0;const RO=new ResizeObserver(()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{showNotes();showFaq()})});RO.observe($('#say'));RO.observe($('#faq'));
  let sx=null;p.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  p.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(e.target.closest('#notes,#nnote,#qcards,#faq,.p-tools,button'))return;if(dx<-60){toggleTimer(true);go(nextOf(state))}else if(dx>60)go(prevOf(state))});
  /* Erst fragen, ob schon jemand vorträgt (z. B. Partner kommt mitten im Vortrag dazu). Nur wenn niemand antwortet, gilt der eigene Stand. */
  send({type:'ask'});setTimeout(()=>{if(!synced)sendState()},700);
}
/* Nur die Folien (#pdf): jede Folie fertig aufgebaut auf einer Seite, ohne Sprechtext. Zum Drucken bzw. als PDF für die Lehrkraft (Druckfenster oder engine/check.py --pdf). */
function startPDF(){
  mode='pdf';$('#start').style.display='none';const v=$('#pdfv');v.style.display='block';$('#pdfT').textContent=document.title;
  const pages=Core.slides.map((s,i)=>{const w=el('div','pw'),p=el('div','pg');w.appendChild(p);v.appendChild(w);Core.renderStatic(makeStage(p,false),i,stepsOf(i));return[w,p]});
  const sc=()=>{const s=Math.min(1,(v.clientWidth-32)/1280);pages.forEach(([w,p])=>{w.style.width=1280*s+'px';w.style.height=720*s+'px';p.style.transform=s<1?`scale(${s})`:''})};
  sc();addEventListener('resize',sc);$('#pdfPrint').onclick=()=>print()}
function saveF(){try{localStorage.setItem('praesi-nfs2',nfs)}catch(_){}document.documentElement.style.setProperty('--nfs',Math.round(nfsNow()*.62)+'px');showNotes()}
/* Übersicht: einmal aufbauen (jede Vorschau ist eine eigene Bühne), danach nur die aktuelle Folie markieren */
let ovBuilt=false;
function openOverview(){const g=$('#ovGrid'),o=$('#over');o.style.display='block';
  if(!ovBuilt){ovBuilt=true;Core.slides.forEach((s,i)=>{const b=el('button'),m=el('div','mini'),l=el('div');b.appendChild(m);l.append(el('b','',String(i+1)),slideTitle(i)||'Folie '+(i+1));b.appendChild(l);g.appendChild(b);
    b.onclick=()=>{o.style.display='none';go({idx:i,step:0})};Core.renderStatic(makeStage(m,false),i,stepsOf(i))})}
  [...g.children].forEach((b,i)=>b.classList.toggle('now',i===state.idx));requestAnimationFrame(()=>stages.forEach(fit))}
/* Synchronisation */
const ID=Math.random().toString(36).slice(2);
let bc=null,server=false,sseOk=false,synced=false;const peers={};
const NATIVE=!!(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.praesi);window.__praesiRecv=m=>handle(m);if(NATIVE)document.documentElement.classList.add('native');
/* In der App läuft alles über die App-Brücke; ein zusätzlicher BroadcastChannel würde Nachrichten doppelt zustellen */
if(!NATIVE)try{bc=new BroadcastChannel('praesi-'+Core.id);bc.onmessage=e=>handle(e.data)}catch(_){}
fetch('sync/ping',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{if(t.trim()==='ok'){server=true;const es=new EventSource('sync/events');es.onopen=()=>{sseOk=true};es.onerror=()=>{sseOk=false};es.onmessage=e=>{try{handle(JSON.parse(e.data))}catch(_){}}}}).catch(()=>{});
function send(m){m.from=ID;m.deck=Core.id;try{bc&&bc.postMessage(m)}catch(_){}try{if(NATIVE)window.webkit.messageHandlers.praesi.postMessage(JSON.stringify(m))}catch(_){}if(server)fetch('sync/msg',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)}).catch(()=>{})}
function sendState(){send({type:'state',idx:state.idx,step:state.step,h:poll.h,c:poll.c})}
function handle(m){if(!m||m.from===ID||(m.deck&&m.deck!==Core.id))return;
  if((m.type==='state'||m.type==='poll')&&typeof m.c==='number'){const ch=m.h!==poll.h||m.c!==poll.c;poll={h:m.h,c:m.c};if(ch&&mode==='audience'&&Core.pollChanged)Core.pollChanged(aStage);if(ch&&mode==='presenter'&&m.type==='poll')renderPres()}
  if(m.type==='state'){synced=true;if(m.idx!==state.idx||(m.step||0)!==state.step)apply({idx:m.idx,step:m.step||0})}
  else if(m.type==='hello')peers[m.role]=Date.now();
  else if(m.type==='ask'){if(mode==='presenter')sendState()}
  else if(m.type==='video'&&mode==='audience'&&video&&video.isConnected){video.paused?video.play().catch(()=>{}):video.pause()}}
function apply(s){if(!s||s.idx<0||s.idx>=Core.slides.length)return;state={idx:s.idx,step:Math.min(s.step||0,stepsOf(s.idx))};if(mode==='audience')audShow(state.idx,state.step);if(mode==='presenter')renderPres()}
function go(s){if(!s)return;apply(s);sendState()}
setInterval(()=>{if(mode&&mode!=='pdf')send({type:'hello',role:mode})},2000);
function status(){const ok=Date.now()-(peers.audience||0)<5000,a=$('#stAud'),way=[NATIVE?'App':null,bc&&!NATIVE?'gleiches Safari':null,server?(sseOk?'Server':'Server getrennt'):null].filter(Boolean).join(' + ')||'keine Verbindung';
  a.textContent=ok?'Publikum verbunden':'Publikum nicht verbunden';a.className='chip '+(ok?'ok':'bad');a.title='Weg: '+way;$('#stWay').textContent='Weg: '+way}
let wl=null;async function wake(){try{wl=await navigator.wakeLock.request('screen')}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&mode)wake()});
document.addEventListener('keydown',e=>{if(!mode||mode==='pdf')return;if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();if(mode==='presenter')toggleTimer(true);go(nextOf(state))}else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();go(prevOf(state))}});
const ready=(document.fonts&&document.fonts.load?Promise.all((Core.fonts||[]).map(f=>document.fonts.load(f))):Promise.resolve()).catch(()=>{});
$('#goAud').onclick=()=>ready.then(startAudience);$('#goPres').onclick=()=>ready.then(startPresenter);$('#goPdf').onclick=()=>{history.replaceState(null,'','#pdf');ready.then(startPDF)};
$('#startHint').textContent=bc?'Zwei Fenster im selben Safari verbinden sich direkt. Andere Geräte brauchen den Server auf deinem PC.':'Dieser Browser kann keine zwei Fenster direkt verbinden.';
if(location.hash==='#publikum')ready.then(startAudience);else if(location.hash==='#referent')ready.then(startPresenter);else if(location.hash==='#pdf')ready.then(startPDF);
/* Lesezugang für die automatische Prüfung (engine/check.py) */
window.__praesi={core:Core,get state(){return{idx:state.idx,step:state.step}},get mode(){return mode},lang:LANG,quellen:QS,sourcesTitle:Core.sourcesTitle||QL.h,
  sources:()=>(Core.sources||[]).map(s=>{const e=qEntry(s);return{...e,text:qText(e)}})};
