/* ===== Gemeinsamer Teil: Bühne, Referentenansicht, Synchronisation ===== */
const $=s=>document.querySelector(s);
/* Sprache der Oberfläche (Startseite, Referentenansicht): die des Geräts, nicht die der Präsentation. Deutsch bei deutschem Gerät, sonst Englisch.
   Die App gibt ihre eingestellte Sprache mit window.__praesiUI vor. U(text, …) übersetzt, {0} {1} sind Platzhalter. Neuer Text: hier die englische Fassung ergänzen */
const UIL=/^de/i.test(window.__praesiUI||navigator.language||'de')?'de':'en',UI_EN={
  'Was soll dieses Fenster oder Gerät zeigen?':'What should this window or device show?',
  'Publikum':'Audience',
  'Nur die Folien. Für Fernseher, Beamer oder gespiegeltes iPad.':'Slides only. For a TV, projector or mirrored iPad.',
  'Referent':'Presenter',
  'Folie, nächste Folie, Skript und Timer. Nur für dich.':'Slide, next slide, script and timer. Only for you.',
  'Nur die Folien als PDF, z. B. für die Lehrkraft':'Slides only as a PDF, e.g. for your teacher',
  'Vollbild':'Full screen',
  'Ohne Sprechtext. Im Druckfenster „Als PDF speichern“ wählen.':'Without speaking notes. Choose “Save as PDF” in the print dialog.',
  'Drucken oder als PDF speichern':'Print or save as PDF',
  'Uhr starten oder anhalten':'Start or stop the clock',
  'Wessen Skript?':'Whose script?',
  'Publikum nicht verbunden':'Audience not connected',
  'Publikum verbunden':'Audience connected',
  'Jetzt':'Now',
  'Mit dem nächsten Klick':'On the next click',
  'Als Nächstes':'Up next',
  'Ausformuliert zeigen':'Show full text',
  'Stichpunkte zeigen':'Show key points',
  'Üben: erst Anfangsbuchstaben, dann nur die Folie':'Practise: first initials only, then just the slide',
  'Üben':'Practise',
  'Üben: Anfangsbuchstaben':'Practise: initials',
  'Üben: nur Folie':'Practise: slide only',
  'Rückfragen':'Questions',
  'Übersicht':'Overview',
  'Video starten oder anhalten':'Play or pause video',
  'Text kleiner':'Smaller text',
  'Text größer':'Larger text',
  'Uhr auf 0':'Reset clock',
  'Ja-Stimmen':'Yes votes',
  'Wörter eingeben':'Enter words','Wort eingeben':'Enter a word','Zeigen':'Show','Wörter der Folie':'Words of the slide','Leeren':'Clear','Fertig':'Done','Entfernen':'Remove','„{0}“ steht nicht in der Wortliste.':'“{0}” is not in the word list.','Meinst du':'Did you mean','Höchstens 8 Wörter. Tippe auf ×, um eins zu entfernen.':'8 words at most. Tap × to remove one.','Das erste Wort ist der Vergleich. Tippe auf ein anderes, um damit zu vergleichen.':'The first word is the reference. Tap another one to compare with it.','Die Wortliste lädt noch.':'The word list is still loading.',
  'Klasse':'Class',
  'Zurück':'Back',
  'Weiter':'Next',
  'Schließen':'Close',
  'Ende':'End',
  'Folie {0} von {1}':'Slide {0} of {1}',
  ', Klick {0} von {1}':', click {0} of {1}',
  'Klick {0} von {1}':'Click {0} of {1}',
  'Folie {0}':'Slide {0}',
  'Frei sprechen, die Folie ist dein Hinweis. Antippen zeigt den Text.':'Speak freely, the slide is your cue. Tap to show the text.',
  'kürzbar':'can be cut',
  'Zeit übrig':'if time allows',
  'Du bist dran':'Your turn',
  '{0} spricht':'{0} is speaking',
  'Ende der Präsentation':'End of presentation',
  'Das war der letzte Klick.':'That was the last click.',
  'Gleich bist du dran':'You’re up next',
  'Übergabe an {0}':'Hand over to {0}',
  'Nächste Folie':'Next slide',
  'Gleicher Sprechtext, die Folie baut nur weiter auf.':'Same text, the slide just keeps building.',
  'Falls gefragt':'If asked',
  'Ablauf':'Agenda',
  'Zu dieser Folie':'About this slide',
  'Allgemein':'General',
  'Ziel {0}':'Target {0}',
  'Ziel ≈ {0}':'Target ≈ {0}',
  'Uhr startet mit dem ersten Weiter':'Clock starts with the first Next',
  'Plan hier {0}':'Plan here {0}',
  'Im Plan':'On schedule',
  '{0} hinter Plan':'{0} behind',
  '{0} vor Plan':'{0} ahead',
  'Kürzbare Sätze ausgeblendet':'Optional sentences hidden',
  'Zusätze eingeblendet':'Extras shown',
  'Skript: alle':'Script: everyone',
  'Skript: {0}':'Script: {0}',
  'gleiches Safari':'same browser',
  'Server getrennt':'server disconnected',
  'keine Verbindung':'no connection',
  'Weg: {0}':'Via: {0}',
  'Zwei Fenster im selben Safari verbinden sich direkt. Andere Geräte brauchen den Server auf deinem PC.':'Two windows in the same browser connect directly. Other devices need the server on your PC.',
  'Dieser Browser kann keine zwei Fenster direkt verbinden.':'This browser cannot connect two windows directly.'};
const U=(t,...v)=>(UIL==='de'?t:UI_EN[t]??t).replace(/\{(\d)\}/g,(_,i)=>v[i]);
if(UIL!=='de')for(const id of['start','aud','pdfv','pres','over','qa']){const e=document.getElementById(id);if(!e)continue;e.lang=UIL;const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n;(n=w.nextNode());){const t=n.data.trim();if(UI_EN[t])n.data=n.data.replace(t,UI_EN[t])}
  for(const q of e.querySelectorAll('[title],[aria-label]'))for(const a of['title','aria-label']){const t=q.getAttribute(a);if(t&&UI_EN[t])q.setAttribute(a,UI_EN[t])}}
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
  pages.forEach((pg,k)=>{let s,i;if(!k&&at>=0){s=Core.slides[at];i=at}else{s={quellen:true,auto:true};/* weitere Quellen-Seiten sehen aus wie die erste */const q=idx.length&&Core.slides[idx[0]];if(q&&q.st)s.st=q.st;i=k?idx[k-1]+1:Core.slides.length;Core.slides.splice(i,0,s)}
    idx.push(i);s.steps=0;s.html=(s.html||'')+`<div class="quellen" style="${fv}">${quellenHTML(pg,k,pages.length,acc1)}</div>`;if(s.notes==null)s.notes={...note,speaker:note.speaker||sp}});
  return idx})();
/* Kerne, die keine reinen HTML-Folien zeigen können (eigene Kerne): Quellen-Folie als deckende Ebene über dem Kern */
if(QS.length&&!Core.htmlSlides){const show0=Core.show.bind(Core),stat0=Core.renderStatic.bind(Core),isQ=i=>!!(Core.slides[i]&&Core.slides[i].quellen),base=Math.max(0,QS[0]-1);
  const over=(st,i,anim,dir)=>{const old=st.querySelector(':scope>.q-over');if(old&&old._i===i)return;const q=document.createElement('section');q.className='slide q-over';q._i=i;q.innerHTML=Core.slides[i].html||'';st.appendChild(q);
    if(old){old._gone=true;if(anim&&!reduced)textOut(old,dir);else old.remove()}
    /* Kern darunter ausblenden, sobald die Ebene deckt (sonst läge sein Text unsichtbar unter der Liste) */
    const hide=()=>{if(q.isConnected&&!q._gone)st.classList.add('q-on')};
    if(anim&&!reduced){if(!old)glide(q,'q',{},{from:{o:0},duration:800,easing:EZ.in,done:hide});else hide();reveal(q,old?350:450,dir)}else hide()};
  const off=(st,anim)=>{st.classList.remove('q-on');st.querySelectorAll(':scope>.q-over').forEach(q=>{q._gone=true;if(!anim||reduced){q.remove();return}glide(q,'q',{o:0},{duration:600,easing:EZ.out,done:()=>q.remove()})})};
  Core.show=(st,i,dir,k,now)=>{if(isQ(i)){over(st,i,!now,dir);return null}const was=!!st.querySelector(':scope>.q-over'),key=i+':'+(k||0);off(st,!now);if(was&&st._qb===key)return null;st._qb=key;return show0(st,i,dir,k,now)};
  Core.renderStatic=(st,i,k)=>{off(st,false);if(isQ(i)){stat0(st,base,stepsOf(base));over(st,i,false);return}stat0(st,i,k)}}
/* Startposition von außen (App lädt eine Ansicht mitten im Vortrag neu): window.__praesiStart={idx,step,h,c,live} */
{const s0=window.__praesiStart;if(s0&&Number.isInteger(s0.idx)&&s0.idx>=0&&s0.idx<Core.slides.length){state={idx:s0.idx,step:Math.min(Math.max(0,s0.step|0),stepsOf(s0.idx))};if(typeof s0.c==='number')poll={c:s0.c,h:Math.max(0,Math.min(s0.c,s0.h|0))};if(s0.live&&typeof BAU!=='undefined')BAU.LIVE.w=s0.live}}
const stages=new Set();
const ro=new ResizeObserver(()=>stages.forEach(fit));
function fit(st){const b=st.parentElement;if(!b)return;const s=Math.min(b.clientWidth/1920,b.clientHeight/1080)||.01;st.style.transform=`translate(-50%,-50%) scale(${s})`;if(st._redraw)st._redraw()}
function makeStage(box,live){const st=document.createElement('div');st.className='stage';box.appendChild(st);stages.add(st);ro.observe(box);Core.init(st,live);softBg(st);fit(st);return st}
/* Hintergrund ohne Kanten: Ein Bildschirm kennt je Farbe nur 256 Stufen. Ein zarter Verlauf über den ganzen Fernseher zeigt dann breite Ringe, dazu einen Knick, wo der Verlauf endet.
   Deshalb rechnet softBg die weichen Verläufe der Bühne einmal genau aus: Sie laufen weich aus statt mit Knick, und beim Runden kommt feines Korn (höchstens 1 Stufe) dazu, das die
   Kanten auflöst. Muster (Raster, Punkte, Hügel) und Papier darüber bleiben, wie sie im CSS stehen. Klappt etwas nicht, bleibt einfach der CSS-Verlauf */
const BGS=new Map(),BW=1920,BH=1080;
const cssList=s=>{const o=[];let d=0,a='';for(const c of s){if(c==='(')d++;else if(c===')')d--;if(c===','&&!d){o.push(a.trim());a=''}else a+=c}if(a.trim())o.push(a.trim());return o};
const cssCol=v=>{const n=(v.match(/-?[\d.]+(?:e-?\d+)?/g)||[]).map(Number),k=/^rgba?\(/.test(v)?1:/^color\(srgb /.test(v)?255:0;return k&&n.length>2?[n[0]*k,n[1]*k,n[2]*k,n.length>3?n[3]:1]:null};
/* Eine Ebene lesen: t(x, y) = Lage im Verlauf, lut = 4096 Farben (mit Deckkraft malgenommen). null = kein weicher Verlauf */
function softGrad(layer){const m=/^(linear|radial)-gradient\((.*)\)$/s.exec(layer);if(!m)return null;const P=cssList(m[2]),lin=m[1]==='linear';let hd='';if(!cssCol(P[0].split(/\)\s/)[0]+')'))hd=P.shift();
  const num=(v,full)=>/%$/.test(v)?parseFloat(v)/100*full:parseFloat(v);let t,len;
  if(lin){const to=/^to (.+)$/.exec(hd),dg=parseFloat(hd),a=(to?{top:0,right:90,bottom:180,left:270}[to[1]]:/deg$/.test(hd)?dg:hd?NaN:180)*Math.PI/180;if(!isFinite(a))return null;const sx=Math.sin(a),sy=-Math.cos(a);len=Math.abs(BW*sx)+Math.abs(BH*sy);t=(x,y)=>((x-BW/2)*sx+(y-BH/2)*sy)/len+.5}
  else{const[sz,at]=hd.split(/\s*\bat\s+/),pos=(at||'50% 50%').split(/\s+/),kw={left:'0%',top:'0%',center:'50%',right:'100%',bottom:'100%'},cx=num(kw[pos[0]]||pos[0],BW),cy=num(kw[pos[1]]||pos[1]||'50%',BH),w=sz.split(/\s+/).filter(Boolean),ci=w.includes('circle'),d=w.filter(q=>/^[\d.]/.test(q));let rx,ry;
    if(d.length){rx=num(d[0],BW);ry=d[1]?num(d[1],BH):rx}else if(w.some(q=>/closest|side/.test(q)))return null;else{const fx=Math.max(cx,BW-cx),fy=Math.max(cy,BH-cy);if(ci)rx=ry=Math.hypot(fx,fy);else{rx=fx*Math.SQRT2;ry=fy*Math.SQRT2}}
    if(!(rx>0&&ry>0))return null;len=rx;t=(x,y)=>Math.hypot((x-cx)/rx,(y-cy)/ry)}
  const S=[];for(const q of P){const c=/^[a-z]+\([^)]*\)/.exec(q),k=c&&cssCol(c[0]);if(!k)return null;const p=q.slice(c[0].length).trim().split(/\s+/).filter(Boolean);(p.length?p:[null]).forEach(v=>S.push([k,v===null?null:num(v,len)/(/%$/.test(v)?len:len)]))}
  if(S.length<2)return null;S[0][1]??=0;S[S.length-1][1]??=1;for(let i=1;i<S.length;i++)if(S[i][1]===null){let j=i;while(S[j][1]===null)j++;S[i][1]=S[i-1][1]+(S[j][1]-S[i-1][1])/(j-i+1)}else S[i][1]=Math.max(S[i][1],S[i-1][1]);
  /* Harte Kante im Verlauf = Muster, kein weicher Verlauf */
  for(let i=1;i<S.length;i++)if(S[i][1]-S[i-1][1]<.08&&S[i][0].some((v,j)=>Math.abs(v-S[i-1][0][j])>(j<3?0:.001))&&(S[i][0][3]||S[i-1][0][3]))return null;
  const N=4096,lut=new Float32Array(N*4),pm=c=>[c[0]*c[3],c[1]*c[3],c[2]*c[3],c[3]];let i=1;const all=lin&&S.length===2&&S[0][1]<=0&&S[1][1]>=1;
  for(let n=0;n<N;n++){const u=n/(N-1);while(i<S.length-1&&u>S[i][1])i++;const a=S[i-1],b=S[i];let e=K.clamp((u-a[1])/Math.max(1e-6,b[1]-a[1]));if(!all)e=e*e*(3-2*e);const A=pm(a[0]),B=pm(b[0]);for(let j=0;j<4;j++)lut[n*4+j]=A[j]+(B[j]-A[j])*e}
  return{t,lut,full:S.every(q=>q[0][3]===1)}}
function softPic(G,bg){const W=BW/2,H=BH/2,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),I=g.createImageData(W,H),D=I.data,R=new Float32Array(9973);for(let i=0;i<R.length;i++)R[i]=Math.random()+Math.random()-1;
  for(let y=0,o=0,r=0;y<H;y++){r=(r+Math.random()*9973|0)%9973;for(let x=0;x<W;x++,o+=4){let a=bg[0],b=bg[1],d=bg[2];for(const q of G){const k=Math.max(0,Math.min(4095,q.t(x*2+1,y*2+1)*4095+.5|0))*4,L=q.lut,m=1-L[k+3];a=L[k]+a*m;b=L[k+1]+b*m;d=L[k+2]+d*m}
    if(r>9969)r=0;D[o]=a+R[r++];D[o+1]=b+R[r++];D[o+2]=d+R[r++];D[o+3]=255}}
  g.putImageData(I,0,0);return new Promise(f=>c.toBlob(b=>f(b&&URL.createObjectURL(b)),'image/png'))}
function softBg(st){try{const cs=getComputedStyle(st),im=cssList(cs.backgroundImage),bg=cssCol(cs.backgroundColor),of=(p,i)=>{const l=cssList(cs[p]);return l[i%l.length]};
  let n=im.length;const G=[];while(n>0&&im[n-1]==='none')n--;while(n>0&&/^(auto|auto auto|100% 100%)$/.test(of('backgroundSize',n-1))&&of('backgroundBlendMode',n-1)==='normal'){const q=softGrad(im[n-1]);if(!q)break;G.push(q);n--}
  /* Unter allem muss etwas Deckendes liegen: die Hintergrundfarbe oder ein Verlauf ohne Durchsicht */
  const solid=bg&&bg[3]===1;if(!G.length||!solid&&!G[0].full)return;const key=im.slice(n).join('|')+cs.backgroundColor;if(!BGS.has(key))BGS.set(key,softPic(G,solid?bg:[0,0,0]));
  BGS.get(key).then(url=>{if(!url)return;const put=(p,v)=>st.style.setProperty(p.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),[...im.slice(0,n).map((q,i)=>p==='backgroundImage'?q:of(p,i)),v].join(', '),'important');
    put('backgroundImage',`url("${url}")`);put('backgroundSize','100% 100%');put('backgroundPosition','0% 0%');put('backgroundRepeat','no-repeat');put('backgroundBlendMode','normal')})}catch(e){}}
function fmt(e,v){const d=+(e.dataset.dec||0);return(e.dataset.pre||'')+v.toFixed(d)+(e.dataset.suf||'')}
/* ---- Bewegung für alle Kerne ----
   Grundregel: Nichts springt. Jede Bewegung startet beim gerade sichtbaren Stand (auch mitten in einer anderen), kommt genau am Ziel an und läuft
   vorwärts wie rückwärts. Werkzeuge dafür:
   MO    eine Uhr für alles, was Bild für Bild gerechnet wird (Leitobjekt, Punkte, Zahlen, Effekte). Hängt der Browser kurz (neues 3D-Modell, großes Bild),
         bleibt sie stehen und läuft danach weiter. Mit der normalen Uhrzeit wäre die verpasste Zeit weg: Die Bewegung liefe an und spränge ans Ende.
   flow  lässt Zahlen gleiten (Lage, Winkel, Füllstand): immer vom aktuellen Wert und mit dem aktuellen Schwung weiter.
   glide bewegt HTML-Elemente (Deckkraft, Versatz, Größe, Unschärfe), fade blendet sie ein und aus, tint färbt Text um. Alle drei laufen über flow.
   Bewusst keine CSS-Übergänge und keine Web Animations: Die rechnet Safari in einem eigenen Prozess. In dessen Engine (WebKitGTK 2.52) bleiben Überblendungen unter
   Kästen mit Hintergrund oder Rahmen einfach stehen und springen am Ende hart um, und beim Umlenken fehlt der Schwung. Dauerbewegungen ohne Ende (pulsierender Punkt) dürfen CSS sein. */
const MO=(()=>{const run=new Set(),idle=new Set();/* idle = Dauerbewegungen, die nie fertig werden */let now=0,last=0,on=false,calm=true,pre=null;const rests=[];
  const loop=t=>{const dt=last?Math.min(50,Math.max(0,t-last)):16;last=t;now+=dt;if(pre)pre();
    for(const f of[...run]){if(!run.has(f))continue;let r;try{r=f(now,dt)}catch(e){console.error(e);r=false}if(r===false){run.delete(f);idle.delete(f)}}
    if(!calm&&run.size<=idle.size){calm=true;rests.forEach(f=>f())}
    if(run.size)requestAnimationFrame(loop);else{on=false;last=0}};
  const add=(f,ever)=>{run.add(f);if(ever)idle.add(f);else calm=false;if(!on){on=true;requestAnimationFrame(loop)}return()=>run.delete(f)};
  return{add,now:()=>now,busy:()=>run.size>idle.size,rest:f=>rests.push(f)/* f läuft jedes Mal, wenn alles zur Ruhe gekommen ist */,before(f){pre=f}/* f läuft vor jedem Bild */,after(ms,f){const t=now+ms;return add(n=>{if(n<t)return;f();return false})}}})();
/* Feder als Zeitkurve 0 → 1 (z = Dämpfung, kleiner = mehr Schwung). Der Rest, den die Feder am Ende noch hätte, wird über die ganze Zeit verteilt,
   sonst rutschte alles im letzten Bild noch ein Stück (bei einer Ziffernspalte etwa 16 px). */
const springF=z=>{const w=6.6/z,wd=w*Math.sqrt(1-z*z),f=t=>1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t)),r=1-f(1);return t=>t>=1?1:t<=0?0:f(t)+r*t*t};
/* Dieselben Federn als Bézier-Kurven, angepasst an springF(.8 | .55 | .92) */
const SPR={soft:'cubic-bezier(.45,1.08,.15,1)',bouncy:'cubic-bezier(.34,1.56,.36,1)',firm:'cubic-bezier(.34,.52,.14,1)'};
for(const k in SPR)document.documentElement.style.setProperty('--spr-'+k,SPR[k]);
const EZ={soft:K.bez(.45,1.08,.15,1),bouncy:K.bez(.34,1.56,.36,1),firm:K.bez(.34,.52,.14,1),in:K.bez(.2,0,.3,1),out:K.bez(.4,0,.6,1),pen:K.bez(.65,0,.35,1)};
/* flow(e,'name',ziel,dauer,paint,{from,dl,ease,add,done}): Zahl oder Zahlenliste zum Ziel gleiten lassen, paint(werte,anteil) zeichnet.
   from = Startwert (nur, wenn es bewusst neu losgehen soll), dl = Wartezeit in ms (entfällt, wenn schon etwas in Bewegung ist), add(p) = Bogen obendrauf (0 an beiden Enden). dauer 0 = sofort */
/* kehrt(e, fn): Alles, was fn an e startet, geht vom sichtbaren Stand weiter. from zählt dann nicht (Klick zurück und wieder vor, während e noch verschwindet) */
let UM=null;const kehrt=(e,fn)=>{UM=e;try{fn()}finally{UM=null}};
const flow=(e,key,to,dur,paint,o)=>{o=o||{};if(UM&&o.from!==undefined&&UM.contains(e))o={...o,from:undefined};to=[].concat(to);const F=e._flow||(e._flow={});let s=F[key];
  if(!s||s.x.length!==to.length)s=F[key]={x:[].concat(o.from??to).slice(),v:to.map(()=>0),n:0};else if(o.from!==undefined){s.x=[].concat(o.from).slice();s.v.fill(0)}
  const n=++s.n;if(!dur||reduced){s.x=to.slice();s.v.fill(0);s.on=false;paint(s.x,1);o.done&&o.done();return s}
  const a=s.x.slice(),v=s.v.slice(),mv=v.some(q=>Math.abs(q)>1e-6),t0=MO.now()+(mv?0:o.dl||0),E=o.ease||K.eio;s.on=true;paint(s.x,0);
  MO.add((now,dt)=>{if(s.n!==n)return false;if(!e.isConnected){s.on=false;return false}const p=K.clamp((now-t0)/dur);if(!p)return;
    /* h: der vorhandene Schwung läuft weich aus, statt dass die Bewegung beim Umlenken kurz stehen bleibt */
    const k=p>=1?1:E(p),h=mv?dur*p*(1-p)*(1-p):0,x=a.map((q,i)=>q+(to[i]-q)*k+v[i]*h);if(o.add)o.add(p).forEach((q,i)=>{x[i]+=q});
    if(dt>0)s.v=x.map((q,i)=>(q-s.x[i])/dt);s.x=x;paint(x,p);if(p>=1){s.on=false;s.v.fill(0);o.done&&o.done();return false}});return s};
/* Bewegungen des Inhalts anhalten (Einblenden, Wandern und Umfärben des Elements selbst laufen weiter) */
const flowStop=e=>{const F=e._flow;if(F)for(const k in F)if(!/^(ch:|tint|moc)/.test(k)){F[k].n++;F[k].on=false;F[k].v.fill(0)}};
const opNow=e=>{const o=parseFloat(getComputedStyle(e).opacity);return isNaN(o)?1:o};
/* glide(e,'kanal',{o,x,y,s,b,r},{from,duration,delay,easing,flat,done}): o Deckkraft, x/y Versatz in px, s Größe, b Unschärfe in px, r Streckung (Höhe gegen Breite).
   Was fehlt, ist in Ruhe (1, 0, 0, 1, 0, 1).
   Jeder Anlass hat seinen eigenen Kanal: step = Klick-Element an oder aus, w = Wort wird scharf, sec = ganze Folie, mo = wandert von der alten Folie herüber, dim = tritt zurück …
   Alle Kanäle eines Elements werden verrechnet. So können mehrere zugleich laufen, ohne sich zu überschreiben, und die eigene Deckkraft aus dem CSS bleibt erhalten.
   Läuft der Kanal noch, geht es von seinem sichtbaren Stand aus weiter (from zählt dann nicht). translate/scale statt transform: eine eigene Drehung des Elements bleibt */
const CH0=[1,0,0,1,0,1],chv=q=>[q.o??1,q.x||0,q.y||0,q.s??1,q.b||0,q.r??1];
const chPut=e=>{const C=e._ch,S=e.style,P=e._cs;let o=1,x=0,y=0,s=1,b=0,r=1;for(const k in C){const v=C[k];o*=v[0];x+=v[1];y+=v[2];s*=v[3];b+=v[4];r*=v[5]}const flat=Math.abs(r-1)<1e-4;
  if(e._o0===undefined&&e.isConnected){if(P[0]!==undefined)S.opacity=e._oi;e._o0=e.classList.contains('w')?1:opNow(e);if(P[0]!==undefined)S.opacity=P[0]}
  const put=(i,p,v)=>{if(P[i]!==v){P[i]=v;S[p]=v}},lu=o<.9999||b>=.01;if(e._lu!==lu){e._lu=lu;e.classList.toggle('lu',lu)}
  put(0,'opacity',o>.9999?e._oi:(K.clamp(o)*(e._o0??1)).toFixed(4));if(P[1]!==undefined||x||y)put(1,'translate',Math.abs(x)+Math.abs(y)<.002?'':`${x.toFixed(3)}px ${y.toFixed(3)}px`);
  if(P[2]!==undefined||s!==1||!flat)put(2,'scale',!flat?`${s.toFixed(5)} ${(s*r).toFixed(5)}`:Math.abs(s-1)<1e-5?'':s.toFixed(5));if(P[3]!==undefined||b)put(3,'filter',b<.01?'':`blur(${b.toFixed(2)}px)`)};
/* Chrome und Edge setzen ein Element mit eigener Ebene auf ganze Pixel und verlieren den Bruchteil seiner Lage: Text in einem Kasten bei x = 120,4 fuhr 0,4 Pixel daneben und rutschte am Ende
   mit einem Ruck hinein, senkrecht bis zu 1 Pixel (Safari rechnet hier richtig). Deshalb rückt alles, was sich bewegt, vor dem ersten Bild auf einen ganzen Bühnen-Pixel und bleibt dort:
   höchstens ½ Pixel, im Stand nicht zu sehen */
const BLINK=/Chrom(e|ium)\//.test(navigator.userAgent),GR=new Set();
MO.before(()=>{if(!GR.size)return;const L=[...GR].filter(e=>e.isConnected).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1),M=new Map();GR.clear();
  const R=L.map(e=>{const cs=getComputedStyle(e),st=e.closest('.stage');if(!st||cs.display==='inline'||cs.display==='none'||cs.transform!=='none'||e.style.scale)return null;const r=e.getBoundingClientRect(),q=st.getBoundingClientRect(),k=q.width/1920;if(!r.width||!k)return null;
    let x=(r.left-q.left)/k,y=(r.top-q.top)/k;for(let p=e;p&&p!==st;p=p.parentElement){const t=p.style.translate;if(t){const[a,b]=t.split(' ');x-=parseFloat(a)||0;y-=parseFloat(b)||0}}
    return{x,y,abs:/absolute|fixed/.test(cs.position),m:[cs.marginTop,cs.marginRight,cs.marginBottom,cs.marginLeft].map(v=>parseFloat(v)||0),l:parseFloat(cs.left)||0,t:parseFloat(cs.top)||0,pos:cs.position}});
  L.forEach((e,i)=>{const c=R[i];let p=e.parentElement,sx=0,sy=0;while(p&&!M.has(p))p=p.parentElement;if(p)[sx,sy]=M.get(p);if(!c){M.set(e,[sx,sy]);return}
    const dx=Math.round(c.x+sx)-c.x-sx,dy=Math.round(c.y+sy)-c.y-sy,S=e.style,px=v=>v.toFixed(3)+'px';M.set(e,[sx+dx,sy+dy]);if(Math.abs(dx)<.01&&Math.abs(dy)<.01)return;
    if(c.abs)S.margin=[c.m[0]+dy,c.m[1]-dx,c.m[2]-dy,c.m[3]+dx].map(px).join(' ');else{if(c.pos==='static'){S.position='relative';e._al=1}S.left=px((c.pos==='static'?0:c.l)+dx);S.top=px((c.pos==='static'?0:c.t)+dy)}})});
/* Zwei Klassen (shell.html): lu = Luft um die Buchstaben, solange etwas durchscheinend oder unscharf ist, auch im Stand (sonst schneidet Safari Umlautpunkte und Unterlängen ab).
   mv = dazu eine eigene Ebene, solange es sich bewegt: Es gleitet auch ganz langsam ohne Pixelstufen, und der Rest der Folie muss nicht jedes Mal neu gezeichnet werden.
   flat = ohne eigene Ebene: für reines Überblenden und für alles, was am Ende größer stehen bleibt (eine Ebene würde nur vergrößert und erst am Ende scharf) */
const MV=new Set(),mvOn=e=>{if(BLINK&&!MV.has(e)&&e instanceof HTMLElement)GR.add(e);MV.add(e);e.classList.add('mv')};MO.rest(()=>{MV.forEach(e=>e.classList.remove('mv'));MV.clear()});
const glide=(e,key,to,o)=>{o=o||{};if(!e._ch){e._ch={};e._cs=[];e._oi=e.style.opacity}const C=e._ch,F=e._flow&&e._flow['ch:'+key],t=chv(to),d=reduced?0:o.duration||0;if(d&&!o.flat)mvOn(e);
  const rest=t.every((q,i)=>q===CH0[i]);return flow(e,'ch:'+key,t,d,(v,p)=>{if(p>=1&&rest)delete C[key];else C[key]=v;chPut(e)},{from:F&&F.on?undefined:o.from?chv(o.from):C[key]||CH0,dl:o.delay,ease:o.easing||EZ.soft,done:o.done})};
const gliding=(e,key)=>{const F=e._flow&&e._flow['ch:'+key];return!!(F&&F.on)};
const fade=(e,on,dl,dur)=>glide(e,'step',{o:on?1:0},{duration:dur??450,delay:dl,easing:on?EZ.in:EZ.out,flat:true});
/* Text umfärben und zurück: k 1 = Zielfarbe (CSS), 0 = eigene Farbe */
const tint=(e,on,dur,col)=>{const c=col||'var(--accent)',F=e._flow&&e._flow.tint;if(on&&!(F&&F.x[0]>0))e._c0=getComputedStyle(e).color;
  /* War das Element beim ersten Färben noch nicht eingehängt, ist seine eigene Farbe unbekannt: jetzt messen */if(!e._c0&&e.isConnected){const s=e.style.color;e.style.color='';e._c0=getComputedStyle(e).color;e.style.color=s}
  flow(e,'tint',on?1:0,dur,x=>{const k=K.clamp(x[0]);e.style.color=k<=0?'':k>=1?c:`color-mix(in srgb,${c} ${(k*100).toFixed(1)}%,${e._c0||'currentColor'})`},{from:F?undefined:0/* beim ersten Mal von der eigenen Farbe aus */})};
/* Zahl zählt hoch (data-count). Zählt sie gerade schon, geht es vom aktuellen Wert aus weiter */
function countUp(e,delay,dur){const F=e._flow&&e._flow.count,on=F&&F.on,end=+e.dataset.count,T=reduced?null:on?e._ta:typeof FX!=='undefined'&&FX.tally?FX.tally(e,v=>fmt(e,v),end,e.dataset.pre||''):null;e._ta=T;
  flow(e,'count',end,dur||1700,x=>{if(T)T.show(x[0]);else e.textContent=fmt(e,x[0])},{from:on?undefined:0,dl:delay,ease:K.eout,done(){e._ta=null;if(T)T.done()}})}
const countSet=e=>{if(e._ta){e._ta.done();e._ta=null}flow(e,'count',+e.dataset.count,0,x=>{e.textContent=fmt(e,x[0])})};
/* Text fliegt nicht herein, er wird scharf: Wort für Wort, leicht in Richtung der Kamerafahrt (dir 1 vor, -1 zurück, 0 ohne) */
const boxy=e=>{const s=getComputedStyle(e);return s.backgroundImage!=='none'||s.boxShadow!=='none'||!/^(transparent|rgba\(.*, 0\))$/.test(s.backgroundColor)||['Top','Right','Bottom','Left'].some(k=>s['border'+k+'Style']!=='none'&&parseFloat(s['border'+k+'Width'])>0)};
function words(e){if(e._w)return e._w;const out=[];if(e.dataset.fx!==undefined){e._w=[];return e._w}/* Effekte (fx.js) erscheinen selbst */
  /* data-whole: als Ganzes einblenden. Ebenso alles mit Kasten (Hintergrund, Rahmen, Schatten), sonst stünde der Kasten mit einem Schlag da und nur sein Text käme weich */
  if(e.dataset.whole!==undefined||e.dataset.count!==undefined||e.querySelector('[data-count],video')||[e,...e.querySelectorAll('*')].some(q=>{const f=q.closest('[data-fx]');return!(f&&e.contains(f))&&boxy(q)})){e._w=[e];return e._w}
  const walk=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===3){if(!c.textContent.trim())return;const fr=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p))fr.appendChild(document.createTextNode(p));else{const s=document.createElement('span');s.className='w';s.textContent=p;fr.appendChild(s);out.push(s)}});c.replaceWith(fr)}
    else if(c.nodeType===1&&c.namespaceURI==='http://www.w3.org/1999/xhtml'&&c.tagName!=='BR'&&c.dataset.fx===undefined)walk(c)});
  walk(e);e._w=out.length?out:[e];return e._w}
/* Jedes Wort wird scharf. Unschärfe nur für einzelne Wörter: Safari schneidet bei einer Unschärfe alles ab, was über den Kasten des Elements ragt (Umlautpunkte, Unterlängen,
   enge Zeilen), und große Flächen kosten viel. Die Klasse mv gibt den Wörtern Luft dafür. Bewusst ohne Größenänderung: Der Browser malt das Wort sonst in der falschen Größe
   in seine Ebene und zeichnet es erst am Ende scharf nach (ein kleiner Ruck) */
const WZ=(w,e,dir)=>({o:0,x:(dir||0)*30,b:w!==e?10:0});
function wordsIn(e,delay,dir){if(reduced)return;const ws=words(e);if(e._win&&ws.some(w=>gliding(w,'w')))return;/* erscheint gerade schon: weiterlaufen lassen */
  e._win=true;ws.forEach((w,k)=>glide(w,'w',{},{from:WZ(w,e,dir),duration:1050,delay:delay+k*45}))}
/* Rückwärts: alle Wörter zugleich wieder unscharf, vom sichtbaren Stand aus */
function wordsOut(e){if(reduced)return;e._win=false;words(e).forEach(w=>glide(w,'w',WZ(w,e,0),{duration:420,easing:EZ.out}))}
function reveal(el,base,dir){el.querySelectorAll('[data-in]').forEach(e=>{if(!e.parentElement.closest('[data-in]'))wordsIn(e,(base||0)+(+e.dataset.in),dir)})}
/* Alte Folie: verschwimmt und gleitet gegen die Fahrtrichtung weg. secIn holt sie zurück, solange sie noch zu sehen ist (schnelles Zurückgehen) */
function textOut(el,dir,done){if(reduced){el.remove();done&&done();return}
  el._out=true;glide(el,'sec',{o:0,x:-(dir||0)*70,b:12},{duration:480,easing:K.bez(.3,0,.7,1),done(){if(el._out){el.remove();done&&done()}}})}
function secIn(el){el._out=false;glide(el,'sec',{},{duration:560,easing:K.bez(.2,.6,.2,1)})}
/* Gleiche data-id auf alter und neuer Folie: das Element wandert an seinen neuen Platz und verwandelt sich, statt zu verschwinden.
   Gleicher Text ändert Größe und Farbe. Alles andere (Kasten, Bild, anderer Text, andere Schrift) geht ineinander über: Altes und Neues fahren auf demselben Weg genau übereinander,
   während das eine das andere ablöst. Startet genau da, wo das alte gerade zu sehen ist, auch wenn es selbst noch unterwegs ist, und aus der Ruhe heraus mit weichem Anfang.
   Gibt die neuen Elemente zurück, die so übernommen wurden (sie werden nicht noch einmal eingeblendet). */
const opAll=(e,top)=>{let o=1;for(;e&&e!==top;e=e.parentElement)o*=opNow(e);return o};
/* Was ein Element ausmacht: Bildadresse oder Text; '' = Kasten, Zeichnung */
const motif=e=>e.tagName==='IMG'?e.src:e.tagName==='svg'||e.querySelector('img,svg')||boxy(e)?'':e.textContent.trim();
/* Rahmen, der auf den anderen gelegt wird: bei reinem Text der Text selbst (n = Zeilen), sonst das ganze Element */
const frame=e=>{if(e.tagName!=='IMG'&&motif(e)){const g=document.createRange();g.selectNodeContents(e);const R=[...g.getClientRects()].filter(q=>q.width>.1);if(R.length){const l=Math.min(...R.map(q=>q.left)),t=Math.min(...R.map(q=>q.top)),h=Math.max(...R.map(q=>q.bottom))-t;return{left:l,top:t,width:Math.max(...R.map(q=>q.right))-l,height:h,n:Math.max(1,Math.round(h/R[0].height))}}}
  const r=e.getBoundingClientRect();return{left:r.left,top:r.top,width:r.width,height:r.height,n:0}};
/* Verschiebung und Größe, mit denen Rahmen f (im Element mit Kasten b) auf Rahmen t liegt. Gleiche Zeilenzahl: genau passend, sonst nur gleich große Schrift */
const onto=(b,f,t,sc)=>{const h=t.height/(t.n||1)/(f.height/(f.n||1)),w=t.n===f.n&&t.fit!==false&&f.fit!==false?t.width/f.width:h;return{x:(t.left-(f.left-b.left)*w-b.left)/sc,y:(t.top-(f.top-b.top)*h-b.top)/sc,s:w,r:h/w}};
/* Kopie eines Elements in seiner Ruhelage, zum Überblenden */
function twin(q,at){const c=q.cloneNode(true),cs=getComputedStyle(q);['data-id','data-in','data-step','data-until','data-fx','id'].forEach(a=>c.removeAttribute(a));c.classList.remove('mv','lu');
  Object.assign(c.style,{position:'absolute',left:'0',top:'0',right:'auto',bottom:'auto',margin:'0',boxSizing:'border-box',width:q.offsetWidth?Math.ceil(q.offsetWidth+1)+'px':cs.width,height:q.offsetHeight?q.offsetHeight+'px':cs.height,font:cs.font,letterSpacing:cs.letterSpacing,color:cs.color,textAlign:cs.textAlign,zIndex:getComputedStyle(at).zIndex,translate:'none',scale:'none',transform:'none',filter:'none',opacity:'1',visibility:'visible',transformOrigin:'0 0'});
  at.before(c);return c}
function morph(oldSec,newSec){const kept=new Set();if(!oldSec||!newSec||reduced)return kept;const L=[],ease=K.bez(.45,0,.15,1),T=1150;
  newSec.querySelectorAll('[data-id]').forEach(n=>{const h=n.closest('[data-step],[data-until]');if(h&&!h._on)return;const o=oldSec.querySelector(`[data-id="${CSS.escape(n.dataset.id)}"]`);if(!o||o.style.visibility==='hidden')return;const op=opAll(o,oldSec);if(op>=.05)L.push([n,o,op])});
  L.forEach(([n])=>{(n._mc||[]).forEach(c=>c.remove());n._mc=null;for(const k of['mo','neu'])if(n._ch&&n._ch[k])glide(n,k,{});flow(n,'moc',1,0,()=>{n.style.color=''})});const sc=newSec.getBoundingClientRect().width/1920||1;
  const M=L.map(([n,o,op])=>{const b=n.getBoundingClientRect(),A=frame(o),B=frame(n),co=getComputedStyle(o),cn=getComputedStyle(n),own=cn.transform&&cn.transform!=='none',t=motif(n),eq=!!t&&t===motif(o),live='canvas,video';
    /* anderer Text: gleich große Schrift statt gleicher Breite */if(!eq&&A.n&&B.n)B.fit=false;
    const g=own?{x:(A.left-B.left)/sc,y:(A.top-B.top)/sc}:onto(b,B,A,sc),near=!g.r||Math.abs(g.r-1)<.004;
    return{n,A,B,g,own,o,ok:A.width&&A.height&&B.width&&B.height,c0:co.color,c1:cn.color,op:op/(+cn.opacity||1),same:own||eq&&near&&A.n===B.n&&co.fontFamily===cn.fontFamily&&co.fontWeight===cn.fontWeight&&!o._mc||o.matches(live)||!!o.querySelector(live),
      /* deckt das Neue (Bild, Kasten, derselbe Text), bleibt das Alte darunter stehen, bis es verdeckt ist. Sonst schiene der Hintergrund durch */solid:eq&&A.n===B.n||n.tagName==='IMG'||boxy(n)}});
  M.forEach(m=>{m.was=m.ok&&!m.same?[...(m.o._mc||[]),m.o].map(q=>[q,opAll(q,oldSec)]):[]});
  M.forEach(m=>{if(!m.ok)return;const n=m.n;
    /* data-fly: Die Buchstaben der alten Überschrift bauen die neue (FX.fly) */
    if(!m.same&&n.dataset.fly!==undefined&&m.o.dataset.fly!==undefined&&FX.fly(m.o,n,m.op*opNow(oldSec))){m.o.style.visibility='hidden';kept.add(n);return}
    /* Eigene Drehung: ohne Größenwechsel und mit eigenem Drehpunkt (sonst springt sie am Ende) */
    if(!m.own)n.style.transformOrigin='0 0';glide(n,'mo',{},{from:{o:m.same?Math.min(1,m.op):1,...m.g},duration:T,easing:ease,done(){n.style.transformOrigin=''}});
    if(m.same){const a=cssCol(m.c0),b=cssCol(m.c1);if(a&&b&&m.c0!==m.c1)flow(n,'moc',1,T,x=>{const k=K.clamp(x[0]);n.style.color=k>=1?'':`rgba(${[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*k)).join()},${(a[3]+(b[3]-a[3])*k).toFixed(3)})`},{from:0,ease})}
    else{glide(n,'neu',{},{from:{o:0},duration:m.solid?450:500,delay:m.solid?40:220,easing:EZ.in,flat:true});
      n._mc=m.was.map(([q,op])=>{const c=twin(q,n),r=c.getBoundingClientRect(),f=frame(c);f.fit=m.B.fit;
        glide(c,'mo',onto(r,f,m.B,sc),{from:onto(r,f,{...m.A,fit:true},sc),duration:T,easing:ease,done(){c.remove()}});glide(c,'alt',{o:0},{from:{o:op},duration:m.solid?350:400,delay:m.solid?450:0,easing:EZ.out,flat:true});return c})}
    m.o.style.visibility='hidden';(m.o._mc||[]).forEach(c=>c.remove());m.o._mc=null;kept.add(n)});
  return kept}
function finalText(el){el.querySelectorAll('[data-count]').forEach(countSet)}
const nextOf=s=>s.step<stepsOf(s.idx)?{idx:s.idx,step:s.step+1}:s.idx<Core.slides.length-1?{idx:s.idx+1,step:0}:null;
const prevOf=s=>s.step>0?{idx:s.idx,step:s.step-1}:s.idx>0?{idx:s.idx-1,step:stepsOf(s.idx-1)}:null;

/* Publikum */
let aStage=null,video=null,aIdx=-1,aStep=0;
function audShow(i,step,now){step=step||0;const dir=aIdx<0?0:(i>aIdx||(i===aIdx&&step>aStep)?1:-1);aIdx=i;aStep=step;const sec=Core.show(aStage,i,dir,step,now);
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
let cStage,cBox,nBox,tRun=false,tAcc=0,tStart=0,stepE=0,lastKey='',pMode='normal',learn=0,peek=false,qZoom=-1,PLAN=null,run={s:{},saved:false},nfs=0;
try{nfs=+localStorage.getItem('praesi-nfs2')||0;learn=+localStorage.getItem('praesi-learn')||0}catch(_){}
if(!(learn>=0&&learn<=2))learn=0;
const LATE=20,EARLY=-20,LEARN=['Üben','Üben: Anfangsbuchstaben','Üben: nur Folie'].map(t=>U(t));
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
/* Links läuft die aktuelle Folie live mit, mit denselben Übergängen wie beim Publikum. now = sofort im Endzustand (erstes Bild, PDF und Vorschaubild aus der App).
   Alte Decks mit eigenem Kern können das nicht, dort blendet Standbild auf Standbild über */
let cAt=null;
function showCur(now){const i=state.idx,k=state.step,same=cAt&&cAt.idx===i&&cAt.step===k;now=now||!cAt;
  if(!Core.live)cBox.show(st=>Core.renderStatic(st,i,k),now||same);
  else if(!same||now){const sec=Core.show(cStage,i,!cAt?0:i>cAt.idx||(i===cAt.idx&&k>cAt.step)?1:-1,k,now);if(sec)sec.querySelectorAll('.video-slot').forEach(v=>{v.classList.add('video-ph');v.textContent='Video'})}
  cAt={idx:i,step:k}}
/* Rechts die Vorschau auf den nächsten Klick. Sie wird erst kurz nach dem Klick gezeichnet, damit sie die Bewegung links nicht ausbremst, und blendet über */
let nT=0,nKey='';
function showNext(now){const n=nextOf(state),i=state.idx,k=state.step,key=keyOf(state);if(key===nKey&&!now&&Core.live)return;const first=!nKey;nKey=key;clearTimeout(nT);
  const draw=st=>{st.querySelectorAll('.endmask').forEach(x=>x.remove());if(n)Core.renderStatic(st,n.idx,n.step);else{Core.renderStatic(st,i,k);st.appendChild(el('div','endmask',U('Ende')))}};
  if(now||first)nBox.show(draw,true);else nT=setTimeout(()=>nBox.show(draw),220)}
/* Zwei Standbilder übereinander: Das neue blendet über dem alten ein. Kommt währenddessen ein weiteres, wartet es, bis die Blende fertig ist (sonst blitzte der Hintergrund auf) */
function stillBox(box){const S=[makeStage(box,false)];let on=0,busy=false,next=null;
  const show=(draw,now)=>{if(now){next=null;busy=false;flowStop(box);draw(S[on]);S.forEach((s,j)=>{s.style.opacity=1;s.style.display=j===on?'':'none'});return}
    if(busy){next=draw;return}if(!S[1])S[1]=makeStage(box,false);
    const a=S[on],b=S[on=1-on];busy=true;b.style.display='';b.style.opacity=0;b.style.zIndex=2;a.style.zIndex=1;draw(b);
    flow(box,'x',0,0,()=>{});flow(box,'x',1,320,x=>{b.style.opacity=x[0].toFixed(3)},{done(){a.style.display='none';busy=false;const d=next;next=null;if(d)show(d)}})};
  return{show,get stage(){return S[on]}}}
function renderPres(now){
  const i=state.idx,k=state.step,n=nextOf(state),key=keyOf(state);
  if(key!==lastKey){account();stepE=secs();lastKey=key;peek=false;qZoom=-1;if(PLAN&&key===PLAN.last&&tRun)saveRun()}
  showCur(now);showNext(now);
  $('#count').textContent=U('Folie {0} von {1}',i+1,Core.slides.length)+(stepsOf(i)?U(', Klick {0} von {1}',k,stepsOf(i)):'');
  $('#stitle').textContent=slideTitle(i);
  $('#pollCtl').style.display=Core.slides[i].poll?'flex':'none';$('#pollH').textContent=poll.h;$('#pollC').textContent=poll.c;
  liveCtl();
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
  if(learn===2&&!peek){if(text.trim())box.appendChild(el('p','s-free',U('Frei sprechen, die Folie ist dein Hinweis. Antippen zeigt den Text.')));return}
  lns(text).forEach(l=>{if(l.k==='pause'||(l.k==='opt'&&pMode==='late')||(l.k==='bonus'&&pMode!=='early'))return;
    const p=el('p','s-'+l.k+(l.hl?' s-hl':'')+(dim?' s-dim':''));
    if(l.k==='opt'||l.k==='bonus')p.appendChild(el('span','s-tag',U(l.k==='opt'?'kürzbar':'Zeit übrig')));
    p.append(learn===1&&l.k!=='regie'?initials(l.t):l.t);box.appendChild(p)})}
function fitText(box,max,min){let px=max;box.style.fontSize=px+'px';while(px>min&&box.scrollHeight>box.clientHeight+1){px-=2;box.style.fontSize=px+'px'}}
function showNotes(){const i=state.idx,k=state.step,n=nextOf(state),s=Core.slides[i],N=noteOf(i,k),mine=!who||!N.speaker||who===N.speaker;
  const both=!!(N.short&&N.long&&N.short!==N.long),mb=$('#nMode');mb.style.display=both&&!learn?'':'none';mb.textContent=U(nShort?'Ausformuliert zeigen':'Stichpunkte zeigen');
  const lb=$('#learnBtn');lb.textContent=LEARN[learn];lb.classList.toggle('on',learn>0);
  const nl=$('#nowLbl');nl.textContent=U('Jetzt');
  if(N.speaker)nl.appendChild(el('span','p-who'+(mine?'':' other'),!who?N.speaker:mine?U('Du bist dran'):U('{0} spricht',N.speaker)));
  const txt=textOf(N);lines($('#notes'),txt,!mine);
  /* Was nach dem nächsten Klick kommt */
  const xl=$('#nextLbl'),nb=$('#nnote');xl.textContent='';nb.innerHTML='';
  if(!n){xl.textContent=U('Ende der Präsentation');nb.appendChild(el('p','s-free',U('Das war der letzte Klick.')))}
  else{const NN=noteOf(n.idx,n.step),ns=n.idx!==i,ttl=slideTitle(n.idx),nmine=!who||!NN.speaker||who===NN.speaker;let t;
    if(NN.speaker&&NN.speaker!==N.speaker)t=(who&&NN.speaker===who?U('Gleich bist du dran'):U('Übergabe an {0}',NN.speaker))+(ns&&ttl?': '+ttl:'');
    else t=ns?U('Nächste Folie')+(ttl?': '+ttl:''):U('Mit dem nächsten Klick');
    xl.append(t);if(!ns)xl.appendChild(el('small','',U('Klick {0} von {1}',n.step,stepsOf(n.idx))));
    const nt=textOf(NN);if(!ns&&NN.long===N.long)nb.appendChild(el('p','s-free',U('Gleicher Sprechtext, die Folie baut nur weiter auf.')));else lines(nb,nt,!nmine)}
  /* Quellen-Folie: die Rückfragen groß statt des nächsten Schritts */
  const qs=s.quellen?(Core.questions||[]):[],say=$('#say'),qc=$('#qcards');say.classList.toggle('qmode',qs.length>0);qc.innerHTML='';qc.classList.toggle('zoom',qZoom>=0);
  qs.forEach((x,j)=>{const b=el('button','qc'+(j===qZoom?' big':'')),h=el('b');h.append(el('i','',String(j+1)),x.q);b.append(h,el('span','',x.a||''));b.onclick=()=>{qZoom=qZoom===j?-1:j;showNotes()};qc.appendChild(b)});
  const base=nfsNow();fitText($('#notes'),base,Math.min(base,18));fitText(nb,Math.round(base*.8),Math.min(base,16));
  if(qs.length){const cards=[...qc.children].filter(c=>qZoom<0||c.classList.contains('big'));let px=qZoom>=0?Math.round(base*1.7):Math.round(base*.8);
    const ap=()=>cards.forEach(c=>{c.style.fontSize=px+'px'});ap();while(px>12&&cards.some(c=>c.scrollHeight>c.clientHeight+1)){px-=1;ap()}}}
/* Rechts unten: Rückfragen zu dieser Folie, sonst der Ablauf ab hier (mit geplanter Startzeit) */
function showFaq(){const i=state.idx,q=Core.slides[i].questions||[],f=$('#faq');f.innerHTML='';f.hidden=false;
  if(q.length){f.appendChild(el('h4','',U('Falls gefragt')));const dl=el('dl');q.forEach(x=>{dl.append(el('dt','',x.q),el('dd','',x.a||''))});f.appendChild(dl);return}
  const ol=el('ol','p-flow');for(let j=i;j<Math.min(Core.slides.length,i+8);j++){const li=el('li',j===i?'now':'');li.append(el('b','',String(j+1)),el('span','',slideTitle(j)||U('Folie {0}',j+1)));
    if(PLAN&&PLAN.ok)li.appendChild(el('time','',mmss(PLAN.at.get(j+':0')||0)));ol.appendChild(li)}
  f.append(el('h4','',U('Ablauf')),ol);while(ol.children.length>2&&f.scrollHeight>f.clientHeight+1)ol.lastChild.remove()}
function openQA(){const box=$('#qaBox');box.innerHTML='';
  const part=(title,list)=>{if(!list||!list.length)return;box.appendChild(el('h3','',title));list.forEach(x=>{const d=el('div','qa');d.append(el('b','',x.q),el('p','',x.a));box.appendChild(d)})};
  part(U('Zu dieser Folie'),Core.slides[state.idx].questions);part(U('Allgemein'),Core.questions);$('#qa').style.display='block'}
function tick(){const e=secs(),t=$('#timer');t.textContent=clk(e);t.classList.toggle('run',tRun);if(!PLAN)return;
  const pl=$('#plan'),pr=$('#prog'),D=$('#delta'),M=$('#pMode');
  if(!PLAN.ok&&!PLAN.fixed){pl.hidden=true;pr.hidden=true;M.hidden=true;return}
  const k=keyOf(state),p0=PLAN.at.get(k)||0,pd=PLAN.d.get(k)||0,exp=PLAN.ok?p0+Math.min(Math.max(0,e-stepE),pd):e,d=e-exp,goal=U(PLAN.fixed?'Ziel {0}':'Ziel ≈ {0}',mmss(PLAN.T));
  $('#planTxt').textContent=!tRun&&e<1?U('Uhr startet mit dem ersten Weiter')+' · '+goal:PLAN.ok?U('Plan hier {0}',mmss(exp))+' · '+goal:goal;
  const show=PLAN.ok&&(tRun||e>=1);D.hidden=!show;D.textContent=Math.abs(d)<5?U('Im Plan'):U(d>0?'{0} hinter Plan':'{0} vor Plan',(d>0?'+':'−')+mmss(d));D.className=d>LATE?'late':d<EARLY?'early':'';
  pr.querySelector('i').style.width=Math.min(100,e/PLAN.T*100)+'%';const u=pr.querySelector('u');u.hidden=!PLAN.ok;u.style.left=Math.min(100,exp/PLAN.T*100)+'%';
  const m=!show?'normal':!tRun?pMode:d>LATE?'late':d<EARLY?'early':'normal';
  M.hidden=!PLAN.opt||m==='normal';M.className='p-mode '+m;M.textContent=m==='late'?U('Kürzbare Sätze ausgeblendet'):m==='early'?U('Zusätze eingeblendet'):'';
  if(m!==pMode){pMode=m;if(PLAN.opt)showNotes()}}
function toggleTimer(force){const on=force===undefined?!tRun:force;if(on===tRun)return;if(on)tStart=Date.now();else tAcc+=Date.now()-tStart;tRun=on;tick()}
function setPoll(h,c){c=Math.max(4,Math.min(40,c));poll={c,h:Math.max(0,Math.min(c,h))};renderPres();send({type:'poll',h:poll.h,c:poll.c})}
/* ---------- Wörter live eingeben (3D-Vektorraum, bau.js) ----------
   Nur auf Folien, auf denen ein Vektorraum steht. Die Wörter gehen wie die Umfrage an alle Ansichten: {type:'live', i: Folie, w: [Wörter] | null (wieder die Wörter der Folie)} */
const liveOn=()=>typeof BAU!=='undefined'&&Core.slides[state.idx]&&Core.slides[state.idx].live;
/* Was steht gerade da? Live eingegebene Wörter, sonst die der Folie bei diesem Klick */
const liveNow=()=>{const i=state.idx;if(BAU.LIVE.w[i])return BAU.LIVE.w[i].slice();const o=Core.slides[i].obj,s=typeof o==='function'?o(state.step):o;return BAU.woerter(BAU.worte(liveOn()),{words:s&&s.words},i)};
function setLive(w){BAU.LIVE.set(state.idx,w);send({type:'live',i:state.idx,w});liveCtl()}
function liveCtl(){const on=!!liveOn(),P=$('#live');$('#liveBtn').style.display=on?'':'none';if(!on){if(!P.hidden)liveShut();return}if(P.hidden)return;
  const L=liveNow(),W=$('#liveW');W.replaceChildren(...L.map((w,j)=>{const s=el('span',j?'':'ref'),b=el('button','',w),x=el('button','x','×');b.type=x.type='button';x.setAttribute('aria-label',U('Entfernen')+' '+w);b.onclick=()=>setLive([w,...liveNow().filter(q=>q!==w)]);x.onclick=()=>setLive(liveNow().filter(q=>q!==w));s.append(b,x);return s}));
  $('#liveBack').style.visibility=BAU.LIVE.w[state.idx]?'':'hidden'}
const liveTip=(t,L=[])=>{const e=$('#liveTip');e.replaceChildren(...(t?[el('span','',t)]:[]),...L.map(w=>{const b=el('button','tbtn',w);b.type='button';b.onclick=()=>liveAdd(w);return b}))};
function liveAdd(t){const q=BAU.worte(liveOn()),f=$('#liveIn');if(!q.ok){liveTip(U('Die Wortliste lädt noch.'));return}const w=BAU.wort(q,t),L=liveNow();
  if(!w){const r=BAU.rat(q,t);liveTip(U('„{0}“ steht nicht in der Wortliste.',t.trim())+(r.length?' '+U('Meinst du'):''),r);return}
  if(!L.includes(w)&&L.length>=8){liveTip(U('Höchstens 8 Wörter. Tippe auf ×, um eins zu entfernen.'));return}
  f.value='';liveTip(L.length?U('Das erste Wort ist der Vergleich. Tippe auf ein anderes, um damit zu vergleichen.'):'');if(!L.includes(w))setLive([...L,w])}
function liveShut(){$('#live').hidden=true;$('#liveBtn').classList.remove('on');$('#liveIn').blur();/* Safari schiebt die Seite für die Tastatur hoch */scrollTo(0,0)}
function liveInit(){const f=$('#liveIn');f.placeholder=U('Wort eingeben');f.setAttribute('aria-label',U('Wort eingeben'));
  $('#liveBtn').onclick=()=>{if(!$('#live').hidden){liveShut();return}$('#live').hidden=false;$('#liveBtn').classList.add('on');BAU.worte(liveOn());liveTip('');liveCtl();f.focus()};
  $('#liveF').onsubmit=e=>{e.preventDefault();if(f.value.trim())liveAdd(f.value)};f.onblur=()=>scrollTo(0,0);
  f.oninput=()=>{const q=liveOn()&&BAU.worte(liveOn()),t=f.value.trim();if(!q||!q.ok||t.length<2){liveTip('');return}const w=BAU.wort(q,t);liveTip('',w&&w.toLowerCase()===t.toLowerCase()?[]:BAU.rat(q,t))};
  $('#liveBack').onclick=()=>{liveTip('');setLive(null)};$('#liveClear').onclick=()=>{liveTip('');setLive([])};$('#liveClose').onclick=liveShut;addEventListener('praesi-worte',()=>{if(mode==='presenter')liveCtl()})}
/* Farben der Präsentation für die Bedienung: Schrift auf dem Akzent (Weiter-Knopf) schwarz oder weiß, Akzent als Schrift nur mit genug Kontrast */
function themeUI(){const cv=document.createElement('canvas').getContext('2d'),cs=getComputedStyle(document.documentElement);
  const rgb=v=>{cv.fillStyle='#000';cv.fillStyle=v.trim()||'#000';const h=cv.fillStyle;if(h[0]==='#')return[1,3,5].map(j=>parseInt(h.slice(j,j+2),16));const m=h.match(/[\d.]+/g)||[0,0,0];return m.slice(0,3).map(Number)};
  const lum=c=>{const f=x=>(x/=255)<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const bg=rgb(cs.getPropertyValue('--p-bg')),ink=rgb(cs.getPropertyValue('--p-ink')),acc=rgb(cs.getPropertyValue('--p-acc')),dark=lum(bg)<.25,r=document.documentElement.style;
  /* Designs, deren Schrift auf Papier liegt und nicht auf dem Grund (Buch): Schrift für die Bedienung passend zum Grund */
  if(con(bg,ink)<4.5)r.setProperty('--p-ink',con(bg,[244,241,234])>con(bg,[20,22,28])?'#F4F1EA':'#14161C');
  r.setProperty('--p-on',con(acc,[0,0,0])>=con(acc,[255,255,255])?'#000':'#fff');
  r.setProperty('--p-acct',con(acc,bg)>=3?'var(--p-acc)':'var(--p-ink)');
  if(dark){r.setProperty('--p-late','#FF7B72');r.setProperty('--p-early','#5BD08F')}
  if(NATIVE)try{window.webkit.messageHandlers.praesi.postMessage(JSON.stringify({type:'theme',bg:'#'+bg.map(x=>(+x).toString(16).padStart(2,'0')).join(''),dark}))}catch(_){}}
function startPresenter(){
  mode='presenter';$('#start').style.display='none';const p=$('#pres');p.style.display='grid';
  themeUI();buildPlan();
  if(Core.live){cStage=makeStage($('#cur'),true);cStage._eco=true}else cBox=stillBox($('#cur'));nBox=stillBox($('#nxt'));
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
  const sp=Core.speakers||[],ws=$('#who');if(sp.length){ws.style.display='';ws.append(new Option(U('Skript: alle'),''),...sp.map(s=>new Option(U('Skript: {0}',s),s)));ws.value=sp.includes(who)?who:'';who=ws.value;
    ws.onchange=()=>{who=ws.value;try{localStorage.setItem('praesi-who-'+Core.id,who)}catch(_){}showNotes()}}else who='';
  liveInit();renderPres();
  let rz=0;const RO=new ResizeObserver(()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{showNotes();showFaq()})});RO.observe($('#say'));RO.observe($('#faq'));
  let sx=null;p.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  p.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(e.target.closest('#notes,#nnote,#qcards,#faq,.p-tools,#live,button'))return;if(dx<-60){toggleTimer(true);go(nextOf(state))}else if(dx>60)go(prevOf(state))});
  /* Erst fragen, ob schon jemand vorträgt (z. B. Partner kommt mitten im Vortrag dazu). Nur wenn niemand antwortet, gilt der eigene Stand. */
  send({type:'ask'});setTimeout(()=>{if(!synced)sendState()},700);
}
/* Nur die Folien (#pdf): jede Folie fertig aufgebaut auf einer Seite, ohne Sprechtext. Zum Drucken bzw. als PDF für die Lehrkraft (Druckfenster oder engine/check.py --pdf). */
function startPDF(){
  mode='pdf';$('#start').style.display='none';const v=$('#pdfv');v.style.display='block';$('#pdfT').textContent=document.title;
  const pages=Core.slides.map((s,i)=>{const w=el('div','pw'),p=el('div','pg');w.appendChild(p);v.appendChild(w);Core.renderStatic(makeStage(p,false),i,stepsOf(i));return[w,p]});
  const sc=()=>{const s=Math.min(1,(v.clientWidth-32)/1280);pages.forEach(([w,p])=>{w.style.width=1280*s+'px';w.style.height=720*s+'px';p.style.transform=s<1?`scale(${s})`:''})};
  /* Chrome druckt manche Zeichenflächen als Vektoren und löscht dabei den Hintergrund der Folie (weiß, meist bei den hinteren Folien). Darum steht beim Drucken an jeder Stelle ein fertiges Bild davon, danach wieder das Original */
  let kopien=[];const fest=()=>{los();if(typeof OffscreenCanvas==='undefined')return;v.querySelectorAll('canvas').forEach(c=>{if(!c.width||!c.height)return;try{const o=new OffscreenCanvas(c.width,c.height);o.getContext('2d').drawImage(c,0,0);const k=c.cloneNode(false);k.getContext('bitmaprenderer').transferFromImageBitmap(o.transferToImageBitmap());c.replaceWith(k);kopien.push([k,c])}catch(_){}})},los=()=>{kopien.forEach(([k,c])=>k.replaceWith(c));kopien=[]};
  sc();addEventListener('resize',sc);addEventListener('beforeprint',fest);addEventListener('afterprint',los);$('#pdfPrint').onclick=()=>print()}
function saveF(){try{localStorage.setItem('praesi-nfs2',nfs)}catch(_){}document.documentElement.style.setProperty('--nfs',Math.round(nfsNow()*.62)+'px');showNotes()}
/* Übersicht: einmal aufbauen (jede Vorschau ist eine eigene Bühne), danach nur die aktuelle Folie markieren */
let ovBuilt=false;
function openOverview(){const g=$('#ovGrid'),o=$('#over');o.style.display='block';
  if(!ovBuilt){ovBuilt=true;Core.slides.forEach((s,i)=>{const b=el('button'),m=el('div','mini'),l=el('div');b.appendChild(m);l.append(el('b','',String(i+1)),slideTitle(i)||U('Folie {0}',i+1));b.appendChild(l);g.appendChild(b);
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
const liveAll=()=>typeof BAU!=='undefined'&&Object.keys(BAU.LIVE.w).length?{live:BAU.LIVE.w}:{};
function sendState(){send({type:'state',idx:state.idx,step:state.step,h:poll.h,c:poll.c,...liveAll()})}
function handle(m){if(!m||m.from===ID||(m.deck&&m.deck!==Core.id))return;
  if((m.type==='state'||m.type==='poll')&&typeof m.c==='number'){const ch=m.h!==poll.h||m.c!==poll.c;poll={h:m.h,c:m.c};if(ch&&mode==='audience'&&Core.pollChanged)Core.pollChanged(aStage);if(ch&&mode==='presenter'&&m.type==='poll')renderPres()}
  /* Live-Wörter: einzeln beim Eintippen, komplett mit jedem Stand (für Geräte, die später dazukommen) */
  if(typeof BAU!=='undefined'){if(m.type==='live'&&Number.isInteger(m.i)){BAU.LIVE.set(m.i,Array.isArray(m.w)?m.w.map(String).slice(0,8):null);if(mode==='presenter')liveCtl()}else if(m.type==='state'&&m.live&&typeof m.live==='object'&&BAU.LIVE.alle(m.live)&&mode==='presenter')liveCtl()}
  if(m.type==='state'){synced=true;if(m.idx!==state.idx||(m.step||0)!==state.step)apply({idx:m.idx,step:m.step||0})}
  else if(m.type==='hello')peers[m.role]=Date.now();
  else if(m.type==='ask'){if(mode==='presenter')sendState()}
  else if(m.type==='video'&&mode==='audience'&&video&&video.isConnected){video.paused?video.play().catch(()=>{}):video.pause()}}
/* step größer als die Zahl der Klicks (PDF aus der App: step 9999) heißt: letzter Klick, sofort fertig aufgebaut */
function apply(s){if(!s||s.idx<0||s.idx>=Core.slides.length)return;const max=stepsOf(s.idx),now=s.step>max;state={idx:s.idx,step:Math.min(s.step||0,max)};if(mode==='audience')audShow(state.idx,state.step,now);if(mode==='presenter')renderPres(now)}
function go(s){if(!s)return;apply(s);sendState()}
setInterval(()=>{if(mode&&mode!=='pdf')send({type:'hello',role:mode})},2000);
function status(){const ok=Date.now()-(peers.audience||0)<5000,a=$('#stAud'),way=[NATIVE?'App':null,bc&&!NATIVE?U('gleiches Safari'):null,server?(sseOk?'Server':U('Server getrennt')):null].filter(Boolean).join(' + ')||U('keine Verbindung');
  a.textContent=U(ok?'Publikum verbunden':'Publikum nicht verbunden');a.className='chip '+(ok?'ok':'bad');a.title=U('Weg: {0}',way);$('#stWay').textContent=U('Weg: {0}',way)}
let wl=null;async function wake(){try{wl=await navigator.wakeLock.request('screen')}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&mode)wake()});
document.addEventListener('keydown',e=>{if(!mode||mode==='pdf')return;/* Beim Tippen schaltet keine Taste weiter */if(e.target&&e.target.closest&&e.target.closest('#live')){if(e.key==='Escape')liveShut();return}if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();if(mode==='presenter')toggleTimer(true);go(nextOf(state))}else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();go(prevOf(state))}});
const ready=(document.fonts&&document.fonts.load?Promise.all((Core.fonts||[]).map(f=>document.fonts.load(f))):Promise.resolve()).catch(()=>{});
$('#goAud').onclick=()=>ready.then(startAudience);$('#goPres').onclick=()=>ready.then(startPresenter);$('#goPdf').onclick=()=>{history.replaceState(null,'','#pdf');ready.then(startPDF)};
$('#startHint').textContent=U(bc?'Zwei Fenster im selben Safari verbinden sich direkt. Andere Geräte brauchen den Server auf deinem PC.':'Dieser Browser kann keine zwei Fenster direkt verbinden.');
if(location.hash==='#publikum')ready.then(startAudience);else if(location.hash==='#referent')ready.then(startPresenter);else if(location.hash==='#pdf')ready.then(startPDF);
/* Lesezugang für die automatische Prüfung (engine/check.py) */
window.__praesi={core:Core,fx:typeof FX==='undefined'?null:FX,busy:()=>{const st=aStage||cStage;return Core.busy&&st?Core.busy(st):MO.busy()},get state(){return{idx:state.idx,step:state.step}},get mode(){return mode},get live(){return typeof BAU==='undefined'?null:{w:BAU.LIVE.w,ok:!!liveOn()&&BAU.worte(liveOn()).ok}},lang:LANG,quellen:QS,sourcesTitle:Core.sourcesTitle||QL.h,
  sources:()=>(Core.sources||[]).map(s=>{const e=qEntry(s);return{...e,text:qText(e)}})};
