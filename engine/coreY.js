/* ===== Version Roadtrip: eine Straße, ein Punkt fährt die Geschichte ab ===== */
const eio=x=>x<=0?0:x>=1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,cl=x=>x<0?0:x>1?1:x;
const COR='#E07A5F',SAGE='#6F8F87',INK='#22302C',LIGHT='#D9E1DA';
const STOPS=[[600,1500],[2300,1330],[3900,1560],[5700,1440],[7300,1600],[9000,1440],[10600,1560],[12200,1400]];
const ZOOM=[1,1,.6,.85,.95,1,1,.9];
const VIEW=[[300,-300],[250,-200],[800,-260],[420,-260],[320,-270],[560,-220],[660,-230],[380,-300]];
const TXp=[[-103.04,36.5],[-100,36.5],[-100,34.56],[-98.1,34.1],[-96,33.85],[-94.04,33.55],[-94.04,32],[-93.6,30.1],[-94.7,29.35],[-96.4,28.4],[-97.4,27],[-97.4,25.85],[-99.1,26.5],[-100.3,28.3],[-101.4,29.77],[-102.4,29.8],[-103.3,29],[-104.5,29.7],[-105,30.7],[-106.6,32],[-103.06,32]];
function texas(ox,oy,size){const k=Math.cos(31*Math.PI/180),raw=TXp.map(([lo,la])=>[lo*k,-la]),xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),s=size/Math.max(Math.max(...xs)-x0,Math.max(...ys)-y0);
  return{d:'M'+raw.map(([x,y])=>`${(ox+(x-x0)*s).toFixed(1)},${(oy+(y-y0)*s).toFixed(1)}`).join('L')+'Z',aus:[ox+(-97.74*k-x0)*s,oy+(-30.27-y0)*s]}}
const T3=texas(-120,-760,520);
const lane=(n,hl,w,h,gap)=>Array.from({length:n},(_,k)=>`<rect class="y-gx" data-dl="${k*60}" x="0" y="${-260-(n-1-k)*(h+gap)-h}" width="${w}" height="${h}" rx="${h/2}" fill="${hl.includes(k)?COR:LIGHT}"/>`).join('');
const CONTENT=[
`<text class="y-big" x="-40" y="-560" font-size="150">The road</text><text class="y-big" x="-40" y="-410" font-size="150">to 2028?</text>`,
`<line x1="0" y1="-40" x2="0" y2="-250" stroke="${SAGE}" stroke-width="10"/><rect x="-30" y="-430" width="560" height="190" rx="18" fill="#fff" stroke="${SAGE}" stroke-width="4"/>
<text class="y-sign" x="0" y="-350" font-size="58">Texas House</text><text class="y-big" x="0" y="-275" font-size="56" fill="${COR}">2018</text>
<text class="y-small" x="-30" y="-470" font-size="32">after teaching middle school in San Antonio</text>`,
`<text class="y-big" x="0" y="-640" font-size="210" fill="${COR}"><tspan data-count="32">32</tspan> years</text>
<text class="y-small" x="0" y="-540" font-size="48">without a Democratic statewide win in Texas</text>
${Array.from({length:33},(_,k)=>{const end=k===0||k===32,x=k*1700/32;return`<line class="y-gy" data-dl="${k*35}" x1="${x}" y1="-260" x2="${x}" y2="${end?-400:-310}" stroke="${end?COR:SAGE}" stroke-width="${end?10:5}" stroke-linecap="round"/>`}).join('')}
<text class="y-small" x="-40" y="-430" font-size="40">1994</text><text class="y-small" x="1640" y="-430" font-size="40" fill="${COR}">2026</text>
<text class="y-src" x="0" y="140">Sources: Fox 5 DC; KUT, Nov. 2026</text>`,
`<path d="${T3.d}" fill="#E3EAE4" stroke="${SAGE}" stroke-width="5" stroke-linejoin="round"/><circle cx="${T3.aus[0].toFixed(1)}" cy="${T3.aus[1].toFixed(1)}" r="16" fill="${COR}"/>
<text class="y-big" x="480" y="-520" font-size="96">U.S. Senate, 2026</text><text class="y-small" x="480" y="-450" font-size="44">First Democrat to win statewide since 1994</text>
<text class="y-src" x="480" y="140">Sources: Fox 5 DC; KUT, Nov. 2026</text>`,
`<text class="y-small" x="-40" y="-760" font-size="44">Raised for the 2026 Senate race</text>
<rect class="y-gy" x="0" y="-620" width="240" height="560" rx="8" fill="${COR}"/><rect class="y-gy" data-dl="200" x="340" y="${-60-86}" width="240" height="86" rx="8" fill="${SAGE}"/>
<text class="y-big" x="120" y="-650" font-size="90" text-anchor="middle" fill="${COR}" data-count="146" data-pre="$" data-suf="M">$146M</text>
<text class="y-big" x="460" y="-170" font-size="64" text-anchor="middle" fill="${SAGE}" data-count="22.3" data-dec="1" data-pre="$" data-suf="M">$22.3M</text>
<text class="y-small" x="120" y="110" font-size="38" text-anchor="middle">Talarico</text><text class="y-small" x="460" y="110" font-size="38" text-anchor="middle">Paxton</text>
<text class="y-src" x="700" y="140">Source: Ballotpedia, Nov. 2026</text>`,
`${lane(3,[0,1],760,54,22)}<text class="y-big" x="840" y="-330" font-size="150" fill="${COR}">2 in 3</text><text class="y-small" x="845" y="-260" font-size="44">moderates voted for him</text>
<text class="y-src" x="0" y="140">Source: AP Voter Poll, Nov. 2026</text>`,
`${lane(10,[3],760,22,12)}<text class="y-big" x="840" y="-400" font-size="150" fill="${COR}">1 in 10</text><text class="y-small" x="845" y="-330" font-size="44">Republican voters chose him, roughly</text>
<text class="y-src" x="0" y="140">Source: AP Voter Poll, Nov. 2026</text>`,
`<path d="M0,0 C300,-40 600,-160 900,-260" fill="none" stroke="${INK}" stroke-width="12" stroke-dasharray="2 26" stroke-linecap="round"/>
<line x1="900" y1="-260" x2="900" y2="-560" stroke="${INK}" stroke-width="8"/><path class="y-flag" d="M904,-560 L1100,-520 L904,-480Z" fill="${COR}"/><text class="y-big" x="930" y="-600" font-size="64" fill="${COR}">2028?</text>
<text class="y-big" x="-300" y="-700" font-size="100">Could a first-term</text><text class="y-big" x="-300" y="-590" font-size="100">senator become</text><text class="y-big" x="-300" y="-480" font-size="100">president?</text>`
];
const SY=[
'FOLIE 1: Start\nEine Straße durch eine ruhige Landschaft. Der rote Punkt ist Talaricos Weg. Mit jedem Klick fährt er zur nächsten Station, die Kamera fährt mit, die Straße hinter ihm wird dunkel.',
'FOLIE 2: 2018\nErste Station: ein Straßenschild. Texas House, 2018.',
'FOLIE 3: 32 Jahre\nDie Kamera zoomt heraus: Über der langen Strecke stehen 33 Markierungen, eine pro Jahr. Nur 1994 und 2026 sind rot.',
'FOLIE 4: 2026\nTexas neben der Straße, Austin rot markiert. Station U.S. Senate.',
'FOLIE 5: Geld\nZwei Türme wachsen neben der Straße aus dem Boden, ihre Höhe ist das Geld.',
'FOLIE 6: Moderate\nDrei Spuren, zwei leuchten rot.',
'FOLIE 7: Republikaner\nZehn Spuren, nur eine leuchtet.',
'FOLIE 8: Die Frage\nDie Straße endet. Ein gepunkteter Weg führt weiter zu einer Fahne: 2028? Hier beginnt die Diskussion.'
].map(n=>({notes:n}));
function smoothPath(P){let d=`M${P[0][0]},${P[0][1]}`;const seg=[];for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||P[i+1];
  const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6],s=` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;d+=s;seg.push(`M${p1[0]},${p1[1]}`+s)}return{d,seg}}
const RP=smoothPath(STOPS);
/* Hintergrund: zwei Hügelketten und Wolken, die sich langsamer bewegen als die Straße (Tiefe bei Kamerafahrten) */
const HP=1600;
function hills(base,amp,ph){let d=`M${-HP},1500`;for(let x=-HP;x<=1920+HP;x+=40){const a=2*Math.PI*x/HP;d+=`L${x},${(base+amp*(.55*Math.sin(a+ph)+.3*Math.sin(2*a+ph*2.3)+.15*Math.sin(3*a+ph*.7))).toFixed(1)}`}return d+`L${1920+HP},1500Z`}
const CLOUDS=[[180,170,1],[900,110,.8],[1500,230,1.15],[2150,150,.9]].map(([x,y,k])=>`<g transform="translate(${x},${y}) scale(${k})"><ellipse cx="0" cy="0" rx="110" ry="34"/><ellipse cx="-45" cy="-18" rx="60" ry="38"/><ellipse cx="40" cy="-26" rx="70" ry="46"/></g>`).join('');
const Core={id:'Y',fonts:['400 100px Display','600 40px Body'],slides:SY,
sourceLevel:'web',
sources:[
  {short:'Fox 5 DC',site:'FOX 5 DC',author:'Steven Ardary',title:'Who is James Talarico? What to know about the lawmaker who turned Texas blue',date:'2026-11-04',url:'https://www.fox5dc.com/news/who-is-james-talarico-texas-us-senate',accessed:'2026-12-04'},
  {site:'KUT News',title:'Talarico takes early lead over Paxton in Texas Senate race as results roll in',date:'2026-11-03',url:'https://www.kut.org/politics/2026-11-03/talarico-takes-early-lead-over-paxton-in-texas-senate-race-as-results-roll-in',accessed:'2026-12-04'},
  {site:'Ballotpedia',title:'U.S. Senate, Texas election, 2026',url:'https://ballotpedia.org/U.S._Senate,_Texas_election,_2026',accessed:'2026-12-04'},
  {short:'AP Voter Poll',site:'ABC7',author:'The Associated Press',title:'Democrat James Talarico flips a US Senate seat in Texas and sends a shock through the GOP',date:'2026-11-04',url:'https://abc7.com/story/democrat-james-talarico-flips-us-senate-seat-texas-sends-shock-gop/20014189/',accessed:'2026-12-04'}
],
init(st,live){st.classList.add('y-stage');
  st.innerHTML=`<svg class="y-bg" width="1920" height="1080" style="position:absolute;left:0;top:0;overflow:visible">
  <g class="y-cl" fill="#F8FAF7">${CLOUDS}<g transform="translate(2400,0)">${CLOUDS}</g></g>
  <path class="y-h1" d="${hills(690,46,0)}" fill="#E5EBE4"/><path class="y-h2" d="${hills(820,38,2.1)}" fill="#DEE5DD"/></svg>
  <div class="y-cam"><svg width="13000" height="2600" style="overflow:visible">
  <path class="y-base" d="${RP.d}"/><path class="y-road" d="${RP.d}"/><path class="y-mid" d="${RP.d}"/>
  ${CONTENT.map((c,i)=>`<g class="y-stop" style="--z:${ZOOM[i]}" transform="translate(${STOPS[i][0]},${STOPS[i][1]})"><g class="y-in">${c}</g></g>`).join('')}
  <g class="y-car"><circle class="y-ring" r="22" fill="none" stroke="${COR}" stroke-width="4"/><circle r="22" fill="${COR}" stroke="#fff" stroke-width="7"/></g></svg></div>`;
  st._cam=st.querySelector('.y-cam');st._road=st.querySelector('.y-road');st._car=st.querySelector('.y-car');st._stops=[...st.querySelectorAll('.y-stop')];
  st._h1=st.querySelector('.y-h1');st._h2=st.querySelector('.y-h2');st._cl=st.querySelector('.y-cl');
  const tmp=document.createElementNS('http://www.w3.org/2000/svg','path');st.querySelector('.y-cam svg').appendChild(tmp);let acc=0;st._len=[0];RP.seg.forEach(d=>{tmp.setAttribute('d',d);acc+=tmp.getTotalLength();st._len.push(acc)});tmp.remove();
  st._tot=st._road.getTotalLength();st._road.style.strokeDasharray=`${st._tot} ${st._tot}`;st._L=0;st._z=1;st._live=live;st._cv=[0,0];this.mark(st,-1,0);this.drive(st,[0,0,...VIEW[0]],0);this.snap(st);
  if(live){let lastL=0;MO.add((now,dt)=>{this.follow(st,dt/1000,now/1000,lastL);lastL=st._L},true)}},
/* Fahrt: Strecke, Zoom (als Logarithmus) und Bildausschnitt gleiten zusammen, beim Weiterklicken mitten in der Fahrt mit dem Schwung, den das Auto gerade hat */
drive(st,to,dur){flow(st,'fahrt',to,dur,([L,z,x,y])=>this.place(st,L,Math.exp(z),[x,y]),{ease:eio})},
/* Auto und Ziel der Kamera setzen; die Kamera selbst folgt in follow() mit etwas Verzögerung */
place(st,L,z,off){const r=st._road,p=r.getPointAtLength(Math.max(0,Math.min(st._tot,L)));off=off||st._off||VIEW[0];
  st._road.style.strokeDashoffset=st._tot-L;st._p=[p.x,p.y];st._ct=[p.x+off[0],p.y+off[1]];st._L=L;st._z=z;st._off=off;
  if(!st._live){st._car.setAttribute('transform',`translate(${p.x},${p.y})`);this.snap(st)}},
snap(st){st._c=st._ct.slice();st._cv=[0,0];this.apply(st,0)},
apply(st,T){const z=st._z,[cx,cy]=st._c;st._cam.style.transform=`translate(960px,540px) scale(${z}) translate(${-cx}px,${-cy}px)`;
  const sx=cx*z,sy=(cy-1450)*z,m=v=>((v%HP)+HP)%HP;
  st._h1.setAttribute('transform',`translate(${-m(sx*.12)},${(-sy*.05).toFixed(1)})`);st._h2.setAttribute('transform',`translate(${-m(sx*.26)},${(-sy*.1).toFixed(1)})`);
  st._cl.setAttribute('transform',`translate(${-(((sx*.05+T*7)%2400)+2400)%2400},0)`)},
follow(st,dt,T,lastL){if(!st._ct)return;const v=dt?(st._L-lastL)/dt:0;
  if(reduced||!dt){st._c=st._ct.slice()}else{/* Feder mit leichtem Vorhalt: die Kamera hat Gewicht, bleibt aber nah am Auto */
    const w=8,tx=st._ct[0]+(st._p[0]-(st._pp||st._p)[0])/dt*.12,ty=st._ct[1]+(st._p[1]-(st._pp||st._p)[1])/dt*.12;
    st._cv[0]+=(w*w*(tx-st._c[0])-1.4*w*st._cv[0])*dt;st._cv[1]+=(w*w*(ty-st._c[1])-1.4*w*st._cv[1])*dt;st._c[0]+=st._cv[0]*dt;st._c[1]+=st._cv[1]*dt}
  st._pp=st._p.slice();
  /* Auto: in Fahrtrichtung gestreckt, je schneller, desto mehr */
  const q=st._road.getPointAtLength(Math.min(st._tot,st._L+2)),a=Math.atan2(q.y-st._p[1],q.x-st._p[0])*180/Math.PI,k=reduced?0:Math.min(.4,Math.abs(v)/3800);
  st._car.setAttribute('transform',`translate(${st._p[0]},${st._p[1]}) rotate(${a.toFixed(2)}) scale(${(1+k).toFixed(3)},${(1-k*.45).toFixed(3)})`);
  this.apply(st,reduced?0:T)},
/* Stationen: die aktuelle steht da, frühere blass, spätere sind noch unsichtbar und klein. dl = Wartezeit, bis das Auto fast da ist */
mark(st,i,dl,anim){st._stops.forEach((g,k)=>{const on=k===i,up=k<=i,d=on?dl:0,T=t=>anim?t:0,sc=(e,ax)=>flow(e,'auf',up?1:0,T(on?1650:600),x=>{e.style.transform=x[0]===1?'none':`scale${ax}(${x[0].toFixed(4)})`},{dl:d+(on?+(e.dataset.dl||0):0),ease:on?EZ.bouncy:EZ.out});
    flow(g,'da',on?1:up?.28:0,T(on?1000:600),x=>{g.style.opacity=x[0].toFixed(4)},{dl:d,ease:on?EZ.in:EZ.out});
    const n=g.firstElementChild;flow(n,'gr',up?1:.5,T(on?1700:600),x=>{n.setAttribute('transform',`scale(${x[0].toFixed(4)})`)},{dl:d,ease:on?EZ.bouncy:EZ.out});
    g.querySelectorAll('.y-gx').forEach(e=>sc(e,'X'));g.querySelectorAll('.y-gy').forEach(e=>sc(e,'Y'))})},
renderStatic(st,i){this.mark(st,i,0);this.drive(st,[st._len[i],Math.log(ZOOM[i]),...VIEW[i]],0);this.snap(st);st._stops[i].querySelectorAll('[data-count]').forEach(countSet)},
show(st,i,dir){const L1=st._len[i],dur=reduced?0:Math.min(3600,1500+Math.abs(L1-st._L)*.9);this.mark(st,i,Math.round(dur*.62),true);
  st._stops[i].querySelectorAll('[data-count]').forEach(e=>{if(dir>=0)countUp(e,dur*.62+300);else countSet(e)});
  this.drive(st,[L1,Math.log(ZOOM[i]),...VIEW[i]],dur);return null}
};