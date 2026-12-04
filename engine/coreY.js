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
const lane=(n,hl,w,h,gap)=>Array.from({length:n},(_,k)=>`<rect class="y-gx" style="transition-delay:calc(var(--d) + ${k*60}ms)" x="0" y="${-260-(n-1-k)*(h+gap)-h}" width="${w}" height="${h}" rx="${h/2}" fill="${hl.includes(k)?COR:LIGHT}"/>`).join('');
const CONTENT=[
`<text class="y-big" x="-40" y="-560" font-size="150">The road</text><text class="y-big" x="-40" y="-410" font-size="150">to 2028?</text>`,
`<line x1="0" y1="-40" x2="0" y2="-250" stroke="${SAGE}" stroke-width="10"/><rect x="-30" y="-430" width="560" height="190" rx="18" fill="#fff" stroke="${SAGE}" stroke-width="4"/>
<text class="y-sign" x="0" y="-350" font-size="58">Texas House</text><text class="y-big" x="0" y="-275" font-size="56" fill="${COR}">2018</text>
<text class="y-small" x="-30" y="-470" font-size="32">after teaching middle school in San Antonio</text>`,
`<text class="y-big" x="0" y="-640" font-size="210" fill="${COR}"><tspan data-count="32">32</tspan> years</text>
<text class="y-small" x="0" y="-540" font-size="48">without a Democratic statewide win in Texas</text>
${Array.from({length:33},(_,k)=>{const end=k===0||k===32,x=k*1700/32;return`<line class="y-gy" style="transition-delay:calc(var(--d) + ${k*35}ms)" x1="${x}" y1="-260" x2="${x}" y2="${end?-400:-310}" stroke="${end?COR:SAGE}" stroke-width="${end?10:5}" stroke-linecap="round"/>`}).join('')}
<text class="y-small" x="-40" y="-430" font-size="40">1994</text><text class="y-small" x="1640" y="-430" font-size="40" fill="${COR}">2026</text>
<text class="y-src" x="0" y="140">Source: Fox 5 DC, Nov. 3, 2026</text>`,
`<path d="${T3.d}" fill="#E3EAE4" stroke="${SAGE}" stroke-width="5" stroke-linejoin="round"/><circle cx="${T3.aus[0].toFixed(1)}" cy="${T3.aus[1].toFixed(1)}" r="16" fill="${COR}"/>
<text class="y-big" x="480" y="-520" font-size="96">U.S. Senate, 2026</text><text class="y-small" x="480" y="-450" font-size="44">First Democrat to win statewide since 1994</text>
<text class="y-src" x="480" y="140">Source: Fox 5 DC, Nov. 3, 2026</text>`,
`<text class="y-small" x="-40" y="-760" font-size="44">Raised for the 2026 Senate race</text>
<rect class="y-gy" x="0" y="-620" width="240" height="560" rx="8" fill="${COR}"/><rect class="y-gy" style="transition-delay:calc(var(--d) + 200ms)" x="340" y="${-60-86}" width="240" height="86" rx="8" fill="${SAGE}"/>
<text class="y-big" x="120" y="-650" font-size="90" text-anchor="middle" fill="${COR}" data-count="146" data-pre="$" data-suf="M">$146M</text>
<text class="y-big" x="460" y="-170" font-size="64" text-anchor="middle" fill="${SAGE}" data-count="22.3" data-dec="1" data-pre="$" data-suf="M">$22.3M</text>
<text class="y-small" x="120" y="110" font-size="38" text-anchor="middle">Talarico</text><text class="y-small" x="460" y="110" font-size="38" text-anchor="middle">Paxton</text>
<text class="y-src" x="700" y="140">Source: Ballotpedia, Nov. 2026</text>`,
`${lane(3,[0,1],760,54,22)}<text class="y-big" x="840" y="-330" font-size="150" fill="${COR}">2 in 3</text><text class="y-small" x="845" y="-260" font-size="44">moderates voted for him</text>
<text class="y-src" x="0" y="140">Source: AP voter poll, reported by WSET, Nov. 2026</text>`,
`${lane(10,[3],760,22,12)}<text class="y-big" x="840" y="-400" font-size="150" fill="${COR}">1 in 10</text><text class="y-small" x="845" y="-330" font-size="44">Republican voters chose him, roughly</text>
<text class="y-src" x="0" y="140">Source: AP voter poll, reported by WSET, Nov. 2026</text>`,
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
const Core={id:'Y',fonts:['400 100px Display','600 40px Body'],slides:SY,
init(st,live){st.classList.add('y-stage');if(!live)st.classList.add('instant');
  st.innerHTML=`<div class="y-cam"><svg width="13000" height="2600" style="overflow:visible">
  <path class="y-base" d="${RP.d}"/><path class="y-road" d="${RP.d}"/><path class="y-mid" d="${RP.d}"/>
  ${CONTENT.map((c,i)=>`<g class="y-stop" transform="translate(${STOPS[i][0]},${STOPS[i][1]})">${c}</g>`).join('')}
  <g class="y-car"><circle class="y-ring" r="22" fill="none" stroke="${COR}" stroke-width="4"/><circle r="22" fill="${COR}" stroke="#fff" stroke-width="7"/></g></svg></div>`;
  st._cam=st.querySelector('.y-cam');st._road=st.querySelector('.y-road');st._car=st.querySelector('.y-car');st._stops=[...st.querySelectorAll('.y-stop')];
  const tmp=document.createElementNS('http://www.w3.org/2000/svg','path');st.querySelector('svg').appendChild(tmp);let acc=0;st._len=[0];RP.seg.forEach(d=>{tmp.setAttribute('d',d);acc+=tmp.getTotalLength();st._len.push(acc)});tmp.remove();
  st._tot=st._road.getTotalLength();st._road.style.strokeDasharray=`${st._tot} ${st._tot}`;st._L=0;st._z=1;this.place(st,0,1,VIEW[0])},
place(st,L,z,off){const r=st._road,p=r.getPointAtLength(Math.max(0,Math.min(st._tot,L)));off=off||st._off||VIEW[0];
  st._road.style.strokeDashoffset=st._tot-L;st._car.setAttribute('transform',`translate(${p.x},${p.y})`);
  st._cam.style.transform=`translate(960px,540px) scale(${z}) translate(${-(p.x+off[0])}px,${-(p.y+off[1])}px)`;st._L=L;st._z=z;st._off=off},
mark(st,i,delay){st._stops.forEach((g,k)=>{g.style.setProperty('--d',delay+'ms');g.classList.toggle('on',k===i);g.classList.toggle('past',k<i)})},
renderStatic(st,i){this.mark(st,i,0);this.place(st,st._len[i],ZOOM[i],VIEW[i]);st._stops[i].querySelectorAll('[data-count]').forEach(e=>e.textContent=fmt(e,+e.dataset.count))},
show(st,i,dir){cancelAnimationFrame(st._raf);const L0=st._L,L1=st._len[i],z0=st._z,z1=ZOOM[i],dur=reduced?0:Math.min(3600,1500+Math.abs(L1-L0)*.9),t0=performance.now();
  this.mark(st,i,Math.round(dur*.62));
  if(dir>=0&&!reduced)st._stops[i].querySelectorAll('[data-count]').forEach(e=>countUp(e,dur*.62+300));else st._stops[i].querySelectorAll('[data-count]').forEach(e=>e.textContent=fmt(e,+e.dataset.count));
  const o0=(st._off||VIEW[0]).slice(),o1=VIEW[i];const f=now=>{const p=dur?cl((now-t0)/dur):1,e=eio(p);this.place(st,L0+(L1-L0)*e,Math.exp(Math.log(z0)+(Math.log(z1)-Math.log(z0))*e),[o0[0]+(o1[0]-o0[0])*e,o0[1]+(o1[1]-o0[1])*e]);if(p<1)st._raf=requestAnimationFrame(f)};st._raf=requestAnimationFrame(f);return null}
};
