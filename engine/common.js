/* ===== Gemeinsamer Teil: Bühne, Referentenansicht, Synchronisation ===== */
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let poll={h:0,c:24},state={idx:0,step:0},mode=null;
const stepsOf=i=>Core.slides[i].steps||0;
const notesOf=(i,k)=>{const n=Core.slides[i].notes;return Array.isArray(n)?(n[k]||n[n.length-1]):n};
/* Startposition von außen (App lädt eine Ansicht mitten im Vortrag neu): window.__praesiStart={idx,step,h,c} */
{const s0=window.__praesiStart;if(s0&&Number.isInteger(s0.idx)&&s0.idx>=0&&s0.idx<Core.slides.length){state={idx:s0.idx,step:Math.min(Math.max(0,s0.step|0),stepsOf(s0.idx))};if(typeof s0.c==='number')poll={c:s0.c,h:Math.max(0,Math.min(s0.c,s0.h|0))}}}
const stages=new Set();
const ro=new ResizeObserver(()=>stages.forEach(fit));
function fit(st){const b=st.parentElement;if(!b)return;const s=Math.min(b.clientWidth/1920,b.clientHeight/1080)||.01;st.style.transform=`translate(-50%,-50%) scale(${s})`;if(st._redraw)st._redraw()}
function makeStage(box,live){const st=document.createElement('div');st.className='stage';box.appendChild(st);stages.add(st);ro.observe(box);Core.init(st,live);fit(st);return st}
function fmt(e,v){const d=+(e.dataset.dec||0);return(e.dataset.pre||'')+v.toFixed(d)+(e.dataset.suf||'')}
function countUp(e,delay,dur){const to=+e.dataset.count;e.textContent=fmt(e,0);setTimeout(()=>{const t0=performance.now();(function g(t){const p=Math.min(1,(t-t0)/(dur||1800));e.textContent=fmt(e,to*(1-Math.pow(1-p,4)));if(p<1)requestAnimationFrame(g)})(t0)},delay)}
function reveal(el,base,dy){if(reduced)return;el.querySelectorAll('[data-in]').forEach(e=>e.animate([{opacity:0,transform:`translateY(${dy??20}px)`},{opacity:1,transform:'none'}],{duration:1100,delay:(base||0)+(+e.dataset.in),easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))}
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

/* Referent */
let cStage,nStage,tRun=false,tAcc=0,tStart=0,nfs=24;
try{nfs=+localStorage.getItem('praesi-nfs')||24}catch(_){}
function renderPres(){
  const i=state.idx,k=state.step,n=nextOf(state);Core.renderStatic(cStage,i,k);
  nStage.querySelectorAll('.endmask').forEach(x=>x.remove());
  if(n)Core.renderStatic(nStage,n.idx,n.step);else{Core.renderStatic(nStage,i,k);const m=document.createElement('div');m.className='endmask';m.textContent='Ende';nStage.appendChild(m)}
  $('#count').textContent=`Folie ${i+1} von ${Core.slides.length}`+(stepsOf(i)?`, Klick ${k} von ${stepsOf(i)}`:'');$('#notes').textContent=notesOf(i,k);
  $('#pollCtl').style.display=Core.slides[i].poll?'flex':'none';$('#pollH').textContent=poll.h;$('#pollC').textContent=poll.c;
  $('#vidBtn').style.display=Core.video?'':'none';
  document.documentElement.style.setProperty('--nfs',nfs+'px');
}
function tick(){const ms=tAcc+(tRun?Date.now()-tStart:0),m=Math.floor(ms/60000),sec=Math.floor(ms/1000)%60;const t=$('#timer');t.textContent=String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0');t.classList.toggle('run',tRun)}
function toggleTimer(force){const on=force===undefined?!tRun:force;if(on===tRun)return;if(on)tStart=Date.now();else tAcc+=Date.now()-tStart;tRun=on;tick()}
function setPoll(h,c){c=Math.max(4,Math.min(40,c));poll={c,h:Math.max(0,Math.min(c,h))};renderPres();send({type:'poll',h:poll.h,c:poll.c})}
function startPresenter(){
  mode='presenter';$('#start').style.display='none';const p=$('#pres');p.style.display='grid';
  cStage=makeStage($('#cur'),false);nStage=makeStage($('#nxt'),false);
  renderPres();wake();setInterval(tick,500);setInterval(status,1000);
  $('#next').onclick=()=>{toggleTimer(true);go(nextOf(state))};$('#prev').onclick=()=>go(prevOf(state));
  $('#timer').onclick=()=>toggleTimer();$('#tReset').onclick=()=>{tAcc=0;tStart=Date.now();tick()};
  $('#fMinus').onclick=()=>{nfs=Math.max(14,nfs-2);saveF()};$('#fPlus').onclick=()=>{nfs=Math.min(60,nfs+2);saveF()};
  $('#vidBtn').onclick=()=>send({type:'video'});
  $('#hMinus').onclick=()=>setPoll(poll.h-1,poll.c);$('#hPlus').onclick=()=>setPoll(poll.h+1,poll.c);
  $('#cMinus').onclick=()=>setPoll(poll.h,poll.c-1);$('#cPlus').onclick=()=>setPoll(poll.h,poll.c+1);
  $('#ovBtn').onclick=openOverview;$('#over').onclick=e=>{if(e.target.id==='over')$('#over').style.display='none'};
  let sx=null;p.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  p.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(e.target.closest('#notes,button'))return;if(dx<-60){toggleTimer(true);go(nextOf(state))}else if(dx>60)go(prevOf(state))});
  sendState();
}
function saveF(){try{localStorage.setItem('praesi-nfs',nfs)}catch(_){}renderPres()}
function openOverview(){const g=$('#ovGrid');g.innerHTML='';Core.slides.forEach((s,i)=>{const b=document.createElement('button'),m=document.createElement('div');m.className='mini';b.appendChild(m);const l=document.createElement('div');l.textContent='Folie '+(i+1);b.appendChild(l);g.appendChild(b);b.onclick=()=>{$('#over').style.display='none';go({idx:i,step:0})};$('#over').style.display='block';const st=makeStage(m,false);Core.renderStatic(st,i,stepsOf(i))});$('#over').style.display='block';requestAnimationFrame(()=>stages.forEach(fit))}

/* Synchronisation */
const ID=Math.random().toString(36).slice(2);
let bc=null,server=false,sseOk=false;const peers={};
const NATIVE=!!(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.praesi);window.__praesiRecv=m=>handle(m);if(NATIVE)document.documentElement.classList.add('native');
/* In der App läuft alles über die App-Brücke; ein zusätzlicher BroadcastChannel würde Nachrichten doppelt zustellen */
if(!NATIVE)try{bc=new BroadcastChannel('praesi-'+Core.id);bc.onmessage=e=>handle(e.data)}catch(_){}
fetch('sync/ping',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{if(t.trim()==='ok'){server=true;const es=new EventSource('sync/events');es.onopen=()=>{sseOk=true};es.onerror=()=>{sseOk=false};es.onmessage=e=>{try{handle(JSON.parse(e.data))}catch(_){}}}}).catch(()=>{});
function send(m){m.from=ID;m.deck=Core.id;try{bc&&bc.postMessage(m)}catch(_){}try{if(NATIVE)window.webkit.messageHandlers.praesi.postMessage(JSON.stringify(m))}catch(_){}if(server)fetch('sync/msg',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)}).catch(()=>{})}
function sendState(){send({type:'state',idx:state.idx,step:state.step,h:poll.h,c:poll.c})}
function handle(m){if(!m||m.from===ID||(m.deck&&m.deck!==Core.id))return;
  if((m.type==='state'||m.type==='poll')&&typeof m.c==='number'){const ch=m.h!==poll.h||m.c!==poll.c;poll={h:m.h,c:m.c};if(ch&&mode==='audience'&&Core.pollChanged)Core.pollChanged(aStage);if(ch&&mode==='presenter'&&m.type==='poll')renderPres()}
  if(m.type==='state'){if(m.idx!==state.idx||(m.step||0)!==state.step)apply({idx:m.idx,step:m.step||0})}
  else if(m.type==='hello')peers[m.role]=Date.now();
  else if(m.type==='ask'){if(mode==='presenter')sendState()}
  else if(m.type==='video'&&mode==='audience'&&video&&video.isConnected){video.paused?video.play().catch(()=>{}):video.pause()}}
function apply(s){if(!s||s.idx<0||s.idx>=Core.slides.length)return;state={idx:s.idx,step:Math.min(s.step||0,stepsOf(s.idx))};if(mode==='audience')audShow(state.idx,state.step);if(mode==='presenter')renderPres()}
function go(s){if(!s)return;apply(s);sendState()}
setInterval(()=>{if(mode)send({type:'hello',role:mode})},2000);
function status(){const ok=Date.now()-(peers.audience||0)<5000,a=$('#stAud');a.textContent='Publikum: '+(ok?'verbunden':'nicht verbunden');a.className='chip '+(ok?'ok':'bad');$('#stWay').textContent='Weg: '+([NATIVE?'App':null,bc&&!NATIVE?'gleiches Safari':null,server?(sseOk?'Server':'Server getrennt'):null].filter(Boolean).join(' + ')||'keine Verbindung')}
let wl=null;async function wake(){try{wl=await navigator.wakeLock.request('screen')}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&mode)wake()});
document.addEventListener('keydown',e=>{if(!mode)return;if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();if(mode==='presenter')toggleTimer(true);go(nextOf(state))}else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();go(prevOf(state))}});
const ready=(document.fonts&&document.fonts.load?Promise.all((Core.fonts||[]).map(f=>document.fonts.load(f))):Promise.resolve()).catch(()=>{});
$('#goAud').onclick=()=>ready.then(startAudience);$('#goPres').onclick=()=>ready.then(startPresenter);
$('#startHint').textContent=bc?'Zwei Fenster im selben Safari verbinden sich direkt. Andere Geräte brauchen den Server auf deinem PC.':'Dieser Browser kann keine zwei Fenster direkt verbinden.';
if(location.hash==='#publikum')ready.then(startAudience);else if(location.hash==='#referent')ready.then(startPresenter);
