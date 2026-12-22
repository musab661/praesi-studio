/* ===== Version Sternbild: Sterne werden zu Sternbildern, Linien zeichnen sich ===== */
const MINT=[127,224,194],STAR=[232,236,245],DIM=[154,166,194];
const eio=x=>x<=0?0:x>=1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,cl=x=>x<0?0:x>1?1:x;
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TX=[[-103.04,36.5],[-100,36.5],[-100,34.56],[-98.1,34.1],[-96,33.85],[-94.04,33.55],[-94.04,32],[-93.6,30.1],[-94.7,29.35],[-96.4,28.4],[-97.4,27],[-97.4,25.85],[-99.1,26.5],[-100.3,28.3],[-101.4,29.77],[-102.4,29.8],[-103.3,29],[-104.5,29.7],[-105,30.7],[-106.6,32],[-103.06,32]];
function texasPts(bx,by,bw,bh){const k=Math.cos(31*Math.PI/180),raw=TX.map(([lo,la])=>[lo*k,-la]),xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,s=Math.min(bw/w,bh/h),ox=bx+(bw-w*s)/2,oy=by+(bh-h*s)/2;
  return{pts:raw.map(([x,y])=>[ox+(x-x0)*s,oy+(y-y0)*s]),aus:[ox+(-97.74*k-x0)*s,oy+(-30.27-y0)*s]}}
const N=240;
/* Figuren: Punkte (x,y,Größe,Fokus) und Linien (Paare von Punkt-Indizes) */
function fig(i){
  if(i===0){const p=[];for(let k=0;k<13;k++){const t=k/12;p.push([260+t*1300,880-Math.pow(t,1.6)*560+Math.sin(t*7)*28,k===12?9:3.2,k===12])}return{p,l:p.slice(1).map((_,k)=>[k,k+1]),cam:[0,0]}}
  if(i===1){const T=texasPts(900,120,820,820),p=T.pts.map(q=>[q[0],q[1],3.4,false]);p.push([T.aus[0],T.aus[1],9,true]);return{p,l:T.pts.map((_,k)=>[k,(k+1)%T.pts.length]),cam:[140,-40]}}
  if(i===2){const p=[];for(let k=0;k<33;k++){const t=k/32,ends=k===0||k===32;p.push([280+t*1360,640-Math.sin(Math.PI*t)*260,ends?8:2.4,k===32])}return{p,l:p.slice(1).map((_,k)=>[k,k+1]),cam:[-90,30]}}
  if(i===3){const p=[],g=2.39996;[[146,720,520,true],[22,1300,700,false]].forEach(([n,cx,cy,f])=>{for(let k=0;k<n;k++){const r=19*Math.sqrt(k+.5),a=k*g;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a),f?3.2:3,f])}});return{p,l:[],cam:[220,60]}}
  if(i===4){const p=[[1040,560,13,true],[1300,560,13,true],[1560,560,13,false]];return{p,l:[[0,1]],cam:[-160,-20]}}
  if(i===5){const p=[];for(let k=0;k<10;k++)p.push([980+k*76,560,k===6?13:7,k===6]);return{p,l:[],cam:[80,-60]}}
  const T=texasPts(220,600,300,300),p=T.pts.map(q=>[q[0],q[1],2.6,false]);p.push([T.aus[0],T.aus[1],5,false]);p.push([1600,260,12,true]);
  return{p,l:T.pts.map((_,k)=>[k,(k+1)%T.pts.length]).concat([[p.length-2,p.length-1]]),cam:[-220,40]}}
const SX=[
{notes:'FOLIE 1: Titel\nEin ruhiger Sternenhimmel. Einige Sterne lösen sich und bilden einen Weg, der sich Linie für Linie zu einem hellen Stern zeichnet: 2028?',
 html:`<h1 class="x-disp" data-in="300" style="left:180px;top:150px;width:1200px;font-size:150px">The road<br>to 2028?</h1>`},
{notes:'FOLIE 2: Texas\nDer Himmel zieht leicht weiter. Die Weg-Sterne werden zum Sternbild Texas, die Linien zeichnen sich nach. Austin leuchtet als heller Stern.',
 html:`<h2 class="x-disp" data-in="300" style="left:180px;top:330px;font-size:140px">Texas</h2>
<p class="x-txt" data-in="1500" style="left:185px;top:500px;width:620px;font-size:42px">First Democrat to win statewide since 1994</p><p class="x-src" data-in="1700">Sources: Fox 5 DC; KUT, Nov. 2026</p>`},
{notes:'FOLIE 3: 32 Jahre\nEin Bogen aus 33 Sternen, einer pro Jahr. Die Linie zieht sich langsam von 1994 bis 2026, wo ein heller Stern wartet.',
 html:`<div class="x-disp" data-in="400" data-count="32" style="left:180px;top:150px;font-size:200px;color:#7FE0C2">32</div><div class="x-disp" data-in="600" style="left:500px;top:250px;font-size:80px">years</div>
<p class="x-txt" data-in="900" style="left:230px;top:690px;font-size:34px;color:#9AA6C2">1994</p><p class="x-txt" data-in="2600" style="left:1590px;top:690px;font-size:34px;color:#7FE0C2">2026</p>
<p class="x-txt" data-in="1100" style="left:180px;top:800px;font-size:36px;color:#9AA6C2">without a Democratic statewide win in Texas</p><p class="x-src" data-in="1300">Sources: Fox 5 DC; KUT, Nov. 2026</p>`},
{notes:'FOLIE 4: Geld\nDie Sterne sammeln sich zu zwei Sternhaufen. Jeder Stern ist eine Million Dollar.',
 html:`<p class="x-txt" data-in="200" style="left:180px;top:90px;font-size:40px">Raised for the 2026 Senate race</p><p class="x-txt" data-in="400" style="left:180px;top:145px;font-size:30px;color:#9AA6C2">1 star = $1 million</p>
<div class="x-disp" data-in="1500" data-count="146" data-pre="$" data-suf="M" style="left:520px;top:800px;width:400px;text-align:center;font-size:90px;color:#7FE0C2">$146M</div>
<div class="x-disp" data-in="1500" data-count="22.3" data-dec="1" data-pre="$" data-suf="M" style="left:1100px;top:830px;width:400px;text-align:center;font-size:60px;color:#9AA6C2">$22.3M</div>
<p class="x-txt" data-in="1700" style="left:520px;top:910px;width:400px;text-align:center;font-size:32px;color:#9AA6C2">Talarico</p><p class="x-txt" data-in="1700" style="left:1100px;top:910px;width:400px;text-align:center;font-size:32px;color:#9AA6C2">Paxton</p>
<p class="x-src" data-in="1900">Source: Ballotpedia, Nov. 2026</p>`},
{notes:'FOLIE 5: Moderate\nDrei helle Sterne, zwei davon verbunden und farbig: zwei von drei.',
 html:`<div class="x-disp" data-in="400" style="left:180px;top:330px;font-size:170px;color:#7FE0C2">2 in 3</div><p class="x-txt" data-in="600" style="left:185px;top:540px;font-size:42px">moderates voted for him</p><p class="x-src" data-in="900">Source: AP Voter Poll, Nov. 2026</p>`},
{notes:'FOLIE 6: Republikaner\nZehn Sterne in einer Reihe, nur einer leuchtet.',
 html:`<div class="x-disp" data-in="400" style="left:180px;top:330px;font-size:170px;color:#7FE0C2">1 in 10</div><p class="x-txt" data-in="600" style="left:185px;top:540px;width:600px;font-size:42px">Republican voters chose him, roughly</p><p class="x-src" data-in="900">Source: AP Voter Poll, Nov. 2026</p>`},
{notes:'FOLIE 7: Die Frage\nTexas wird klein unten links. Eine lange Linie zieht sich von Texas zum hellsten Stern oben rechts.',
 html:`<h2 class="x-disp" data-in="400" style="left:180px;top:200px;width:1150px;font-size:110px">Could a first-term senator become president?</h2>`}
];
const Core={id:'X',fonts:['800 100px Mont','500 40px Mont'],slides:SX,
sourceLevel:'web',
sources:[
  {short:'Fox 5 DC',site:'FOX 5 DC',author:'Steven Ardary',title:'Who is James Talarico? What to know about the lawmaker who turned Texas blue',date:'2026-11-04',url:'https://www.fox5dc.com/news/who-is-james-talarico-texas-us-senate',accessed:'2026-12-04'},
  {site:'KUT News',title:'Talarico takes early lead over Paxton in Texas Senate race as results roll in',date:'2026-11-03',url:'https://www.kut.org/politics/2026-11-03/talarico-takes-early-lead-over-paxton-in-texas-senate-race-as-results-roll-in',accessed:'2026-12-04'},
  {site:'Ballotpedia',title:'U.S. Senate, Texas election, 2026',url:'https://ballotpedia.org/U.S._Senate,_Texas_election,_2026',accessed:'2026-12-04'},
  {short:'AP Voter Poll',site:'ABC7',author:'The Associated Press',title:'Democrat James Talarico flips a US Senate seat in Texas and sends a shock through the GOP',date:'2026-11-04',url:'https://abc7.com/story/democrat-james-talarico-flips-us-senate-seat-texas-sends-shock-gop/20014189/',accessed:'2026-12-04'}
],
init(st,live){st.classList.add('x-stage');const c=document.createElement('canvas');c.className='pcv';st.appendChild(c);st._cv=c;
  const r=rng(21);st._s=[];for(let k=0;k<N;k++){const z=.25+r()*.75;st._s.push({bx:-300+r()*2520,by:-200+r()*1480,z,ph:r()*6.28,tw:.6+r()*1.6,x:0,y:0,sz:1,c:DIM,a:.5,sx:0,sy:0,ssz:1,sc:DIM,dl:0,du:1.8,j:r(),fi:-1})}
  st._s.forEach((s,k)=>{s.vx=0;s.vy=0;s.om=6.5+((k*.618)%1)*5});st._cam=[0,0];st._camS=[0,0];st._i=-1;st._t0=MO.now();st._ln=[];st._ol=[];st._redraw=()=>{if(!live&&st._i>=0)this.paint(st,60,0,true)};
  if(live)MO.add(now=>{if(st._i>=0)this.paint(st,(now-st._t0)/1000,now/1000,false)},true)},
assign(st,i){const F=fig(i),M=F.p.length,ord=st._s.map((s,k)=>k).sort((a,b)=>st._s[a].x-st._s[b].x),fo=F.p.map((_,k)=>k).sort((a,b)=>F.p[a][0]-F.p[b][0]);
  st._s.forEach(s=>s.fi=-1);fo.forEach((fj,n)=>{st._s[ord[Math.floor((n+.5)*N/M)]].fi=fj});st._F=F},
target(st,s,T,camE){const F=st._F;if(s.fi>=0){const q=F.p[s.fi];return[q[0],q[1],q[2],q[3]?MINT:STAR,1]}
  const cx=st._camS[0]+(F.cam[0]-st._camS[0])*camE,cy=st._camS[1]+(F.cam[1]-st._camS[1])*camE;
  return[s.bx-cx*s.z*2+Math.sin(T*.05+s.ph)*18,s.by-cy*s.z*2+Math.cos(T*.04+s.ph)*14,.6+s.z*1.6,DIM,(.22+.5*s.z)*(.65+.35*Math.sin(T*s.tw+s.ph))]},
paint(st,t,T,stat){const c=st._cv,k=c.parentElement.getBoundingClientRect().width/1920||.2,f=Math.max(.35,Math.min(2,k*(devicePixelRatio||1))),W=Math.round(1920*f);if(c.width!==W){c.width=W;c.height=Math.round(1080*f)}
  const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(f,0,0,f,0,0);const camE=stat?1:eio(cl(t/2.4)),F=st._F;
  const dt=stat?0:Math.min(.05,Math.max(0,T-(st._lt||T)));st._lt=T;
  /* Sterne hängen an Federn: ein Führungspunkt fliegt den Bogen, der Stern folgt mit Schwung und zieht dabei einen Schweif */
  for(const s of st._s){const[tx,ty,tz,tc,ta]=this.target(st,s,T,camE);
    if(stat){s.x=tx;s.y=ty;s.sz=tz;s.c=tc;s.a=ta;s.vx=s.vy=0}else{const p=reduced?1:(t-s.dl)/s.du;let gx=tx,gy=ty;
      if(p<1){const e=eio(cl(p));gx=s.sx+(tx-s.sx)*e;gy=s.sy+(ty-s.sy)*e-Math.sin(Math.PI*e)*40*s.j;s.sz=s.ssz+(tz-s.ssz)*e;s.c=s.sc.map((v,q)=>v+(tc[q]-v)*e);s.a=s.sa+(ta-s.sa)*e}else{s.sz=tz;s.c=tc;s.a=ta}
      if(!dt||reduced){s.x=gx;s.y=gy;s.vx=s.vy=0}else{const w=s.om;s.vx+=(w*w*(gx-s.x)-1.1*w*s.vx)*dt;s.vy+=(w*w*(gy-s.y)-1.1*w*s.vy)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt}}}
  /* Linien zeichnen sich nacheinander, wenn die Sterne angekommen sind */
  const P=F.p.map(()=>null);st._s.forEach(s=>{if(s.fi>=0)P[s.fi]=s});const lp=stat?1:cl((t-1.7)/1.6),tot=F.l.length,oa=stat?0:1-cl(t/.55);
  g.lineCap='round';
  /* Linien der letzten Folie hängen noch an ihren Sternen und verblassen, während die losfliegen */
  if(oa>0)st._ol.forEach(([A,B,l,foc,a])=>{a*=oa;g.strokeStyle=foc?`rgba(127,224,194,${.7*a})`:`rgba(232,236,245,${.32*a})`;g.lineWidth=foc?3:2;g.beginPath();g.moveTo(A.x,A.y);g.lineTo(A.x+(B.x-A.x)*l,A.y+(B.y-A.y)*l);g.stroke()});
  st._ln=[];F.l.forEach(([a,b],n)=>{const A=P[a],B=P[b];if(!A||!B)return;const local=cl(lp*tot-n);if(local<=0)return;const foc=F.p[b][3]||F.p[a][3];st._ln.push([A,B,local,foc,1]);
    const sh=stat?1:.82+.18*Math.sin(T*1.4+n*.9);g.strokeStyle=foc?`rgba(127,224,194,${.75*sh})`:`rgba(232,236,245,${.35*sh})`;g.lineWidth=foc?3:2;g.beginPath();g.moveTo(A.x,A.y);
    if(F.arc&&n===0){g.setLineDash([4,10])}else g.setLineDash([]);
    if(F.arc&&n===0){const steps=40;for(let q=1;q<=steps*local;q++){const tt=q/steps;g.lineTo(280+tt*1360,640-Math.sin(Math.PI*tt)*260+30)}}else g.lineTo(A.x+(B.x-A.x)*local,A.y+(B.y-A.y)*local);g.stroke();
    /* leuchtende Stiftspitze, solange die Linie noch gezeichnet wird */
    if(local<1&&!(F.arc&&n===0)){const px=A.x+(B.x-A.x)*local,py=A.y+(B.y-A.y)*local;g.fillStyle=foc?'rgba(127,224,194,1)':'rgba(240,243,250,1)';g.globalAlpha=.9;g.beginPath();g.arc(px,py,3.2,0,6.283);g.fill();g.globalAlpha=.16;g.beginPath();g.arc(px,py,15,0,6.283);g.fill();g.globalAlpha=1}});g.setLineDash([]);
  for(const s of st._s){const[r,gg,b]=s.c,v=Math.hypot(s.vx||0,s.vy||0);
    if(v>70){const L=Math.min(.09,26/v+.03),x0=s.x-s.vx*L,y0=s.y-s.vy*L,gr=g.createLinearGradient(x0,y0,s.x,s.y);gr.addColorStop(0,`rgba(${r|0},${gg|0},${b|0},0)`);gr.addColorStop(1,`rgba(${r|0},${gg|0},${b|0},${Math.min(.7,s.a)})`);
      g.strokeStyle=gr;g.lineWidth=Math.max(1,s.sz*1.4);g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(s.x,s.y);g.stroke()}
    /* Fokus-Stern: feiner, langsam drehender Lichtstrahl */
    if(s.fi>=0&&F.p[s.fi]&&F.p[s.fi][3]&&s.sz>6){const L=s.sz*(5.5+.8*Math.sin(T*1.3+s.ph)),an=T*.12+s.ph;g.strokeStyle=`rgba(${r|0},${gg|0},${b|0},${.32*s.a})`;g.lineWidth=1.4;g.beginPath();
      for(let q=0;q<4;q++){const a=an+q*Math.PI/2,ll=q%2?L*.6:L;g.moveTo(s.x+Math.cos(a)*s.sz*1.6,s.y+Math.sin(a)*s.sz*1.6);g.lineTo(s.x+Math.cos(a)*ll,s.y+Math.sin(a)*ll)}g.stroke()}
    if(s.fi>=0&&s.sz>4){g.globalAlpha=.16*s.a;g.fillStyle=`rgb(${r|0},${gg|0},${b|0})`;g.beginPath();g.arc(s.x,s.y,s.sz*2.6+Math.sin(T*2+s.ph)*1.5,0,6.283);g.fill()}
    g.globalAlpha=s.a;g.fillStyle=`rgb(${r|0},${gg|0},${b|0})`;g.beginPath();g.arc(s.x,s.y,Math.max(.4,s.sz),0,6.283);g.fill()}g.globalAlpha=1},
renderStatic(st,i){st.querySelectorAll('.slide').forEach(x=>x.remove());const el=document.createElement('section');el.className='slide';el.innerHTML=SX[i].html;st.appendChild(el);finalText(el);
  st._i=i;st._camS=fig(i).cam;this.assign(st,i);this.paint(st,60,0,true)},
show(st,i,dir){const old=st._sec,el=document.createElement('section');el.className='slide';el.innerHTML=SX[i].html;st.appendChild(el);st._sec=el;
  /* alles startet beim gerade sichtbaren Stand: Kamera, Sterne und Linien, auch mitten im Flug */
  const now=MO.now(),first=st._i<0,t=(now-st._t0)/1000,ce=eio(cl(t/2.4)),oa=1-cl(t/.55);st._camS=st._F?st._camS.map((c,q)=>c+(st._F.cam[q]-c)*ce):[0,0];
  st._ol=st._ln.concat(st._ol.map(q=>[...q.slice(0,4),q[4]*oa]).filter(q=>q[4]>.02));
  if(first){st._F={p:[],l:[],cam:[0,0]};this.assign(st,i);st._s.forEach(s=>{const[tx,ty,tz,tc,ta]=this.target(st,{...s,fi:-1},now/1000,1);s.x=tx;s.y=ty;s.sz=tz;s.c=tc;s.a=ta})}
  st._s.forEach(s=>{s.sx=s.x;s.sy=s.y;s.ssz=s.sz;s.sc=s.c.slice();s.sa=s.a});this.assign(st,i);st._i=i;st._t0=now;
  st._s.forEach(s=>{s.dl=(first?.4:.1)+s.j*.6;s.du=1.6+s.j*.5});
  const base=first?700:500;reveal(el,base,dir);if(dir>=0&&!reduced)el.querySelectorAll('[data-count]').forEach(e=>countUp(e,base+(+e.dataset.in||0)));else finalText(el);
  if(old)textOut(old,dir);
  return el}
};
