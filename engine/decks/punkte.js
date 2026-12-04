/* @deck {"title": "Punkte", "lang": "en", "fonts": ["display", "body"]} */
/* Konzept: 400 Punkte, die nie verschwinden. Sie verschmelzen und teilen sich zu Karte, Zeitstrahl, Säulen und Anteilen. */
const ACC=[46,72,201],GREY=[196,202,214],DARK=[112,121,143],PALE=[214,219,228];
const TEXAS=[[-103.04,36.5],[-100,36.5],[-100,34.56],[-99.2,34.4],[-98.1,34.1],[-97,33.8],[-96,33.85],[-95,33.88],[-94.04,33.55],[-94.04,32],[-93.84,31],[-93.6,30.1],[-93.84,29.7],[-94.7,29.35],[-95.3,28.9],[-96.4,28.4],[-97.2,27.7],[-97.4,27],[-97.2,26],[-97.4,25.85],[-98.3,26.1],[-99.1,26.5],[-99.5,27.5],[-100.3,28.3],[-100.7,29.1],[-101.4,29.77],[-102.4,29.8],[-103,29],[-103.3,29],[-104,29.3],[-104.5,29.7],[-104.7,30.2],[-105,30.7],[-105.6,31.1],[-106.2,31.5],[-106.6,32],[-103.06,32]];
/* Texas aus genau 400 Punkten, d = Abstand von Austin (0..1) für die Welle */
function texasDots(){const G=K.geo(TEXAS,860,110,900,860,"right"),A=G.at(-97.74,30.27),P=K.fill(G.pg,400),md=Math.max(...P.map(p=>Math.hypot(p[0]-A[0],p[1]-A[1])));return P.map(([x,y])=>({x,y,d:Math.hypot(x-A[0],y-A[1])/md}))}
const SRC_FOX='Sources: Fox 5 DC; KUT, Nov. 2026',SRC_BP='Source: Ballotpedia, Nov. 2026',SRC_AP='Source: AP Voter Poll, Nov. 2026';
const DECK={id:'D',fonts:['400 100px Display','500 40px Body'],
sourceLevel:'web',
sources:[
  {short:'Fox 5 DC',site:'FOX 5 DC',author:'Steven Ardary',title:'Who is James Talarico? What to know about the lawmaker who turned Texas blue',date:'2026-11-04',url:'https://www.fox5dc.com/news/who-is-james-talarico-texas-us-senate',accessed:'2026-12-04'},
  {site:'KUT News',title:'Talarico takes early lead over Paxton in Texas Senate race as results roll in',date:'2026-11-03',url:'https://www.kut.org/politics/2026-11-03/talarico-takes-early-lead-over-paxton-in-texas-senate-race-as-results-roll-in',accessed:'2026-12-04'},
  {site:'Ballotpedia',title:'U.S. Senate, Texas election, 2026',url:'https://ballotpedia.org/U.S._Senate,_Texas_election,_2026',accessed:'2026-12-04'},
  {short:'AP Voter Poll',site:'ABC7',author:'The Associated Press',title:'Democrat James Talarico flips a US Senate seat in Texas and sends a shock through the GOP',date:'2026-11-04',url:'https://abc7.com/story/democrat-james-talarico-flips-us-senate-seat-texas-sends-shock-gop/20014189/',accessed:'2026-12-04'}
],
layers:{dots:{type:'dots',n:400,origin:{x:960,y:540,r:110,c:ACC}}},
slides:[
{notes:'FOLIE 1: Titel\nAm Anfang ist alles EIN großer Punkt in der Mitte. Er teilt sich in 400 kleine Punkte, die eine sanft wellende Linie bilden. Diese 400 Punkte sind die ganze Präsentation über da: Sie verschwinden nie, sie verschmelzen nur oder teilen sich.',
 html:`<h1 class="disp" data-in="700" style="left:200px;top:330px;width:1500px;font-size:180px">The road<br>to 2028?</h1>`,
 dots:()=>Array.from({length:400},(_,i)=>({x:200+i*1520/399,y:772,r0:3.3,c:ACC})),
 dyn(u,o,st,T){o.y+=Math.sin(T*1.1-u.x*.006)*7}},
{notes:'FOLIE 2: Texas\nDie Linie faltet sich zu Texas. Alle Punkte sind erst grau, dann läuft von Austin aus eine blaue Welle über das Land.\n\nFokus: die Welle.',
 html:`<h2 class="disp" data-in="300" style="left:160px;top:330px;font-size:150px">Texas</h2>
<p class="lab" data-in="1700" style="left:165px;top:500px;width:620px;font-size:44px;line-height:1.25">First Democrat to win statewide since 1994</p>
<p class="src" data-in="1900" style="left:165px">${SRC_FOX}</p>`,
 dots:()=>texasDots().map(p=>({x:p.x,y:p.y,d:p.d,r0:4.4,c:GREY})),
 dyn(u,o,st){const sw=1.9+u.d*1.7;if(st>sw){o.c=ACC;o.w=o.w+K.pulse(st-sw,.6,6)}}},
{notes:'FOLIE 3: 32 Jahre\nTexas verschmilzt zu 33 Punkten, einer pro Jahr. Jeder große Punkt besteht aus etwa 12 kleinen. Nur 1994 und 2026 sind blau.',
 html:`<div class="disp" data-in="500" data-count="32" style="left:200px;top:250px;font-size:260px;line-height:1;color:rgb(46,72,201)">32</div>
<div class="disp" data-in="700" style="left:620px;top:390px;font-size:100px">years</div>
<p class="lab" data-in="900" style="left:150px;top:670px;width:100px;text-align:center;font-size:32px">1994</p>
<p class="lab" data-in="2300" style="left:1670px;top:670px;width:100px;text-align:center;font-size:32px;color:rgb(46,72,201)">2026</p>
<p class="lab" data-in="1100" style="left:200px;top:750px;font-size:36px">One dot per year without a Democratic statewide win</p>
<p class="src" data-in="1300">${SRC_FOX}</p>`,
 dots:()=>Array.from({length:33},(_,i)=>({x:200+i*47.5,y:620,r0:2.7,c:i===0?ACC:GREY,i})),
 dyn(u,o,st){if(u.i===32&&st>2.3){o.c=ACC;o.w=o.w+K.pulse(st-2.3,.7,14)}}},
{notes:'FOLIE 4: Geld\nDie 33 Punkte teilen sich in 168 Punkte. Jeder ist eine Million Dollar. Sie sammeln sich über den Säulen und rieseln Reihe für Reihe hinein.\n\nFokus: die blaue Säule.',
 html:`<p class="lab" data-in="200" style="left:200px;top:90px;font-size:40px;color:#1B2233">Raised for the 2026 Senate race</p>
<p class="lab" data-in="400" style="left:200px;top:145px;font-size:30px">1 dot = $1 million</p>
<div class="disp" data-in="2500" data-count="146" data-pre="$" data-suf="M" style="left:560px;top:420px;width:400px;text-align:center;font-size:96px;color:rgb(46,72,201)">$146M</div>
<div class="disp" data-in="2500" data-count="22.3" data-dec="1" data-pre="$" data-suf="M" style="left:1060px;top:700px;width:400px;text-align:center;font-size:72px;color:rgb(112,121,143)">$22.3M</div>
<p class="lab" data-in="900" style="left:560px;top:930px;width:400px;text-align:center;font-size:36px">Talarico</p>
<p class="lab" data-in="900" style="left:1060px;top:930px;width:400px;text-align:center;font-size:36px">Paxton</p>
<p class="src" data-in="1200">${SRC_BP}</p>`,
 dots:()=>{const a=[],C=10,SP=24;[[146,760,ACC],[22,1260,DARK]].forEach(([n,cx,c])=>{for(let k=0;k<n;k++){const row=Math.floor(k/C),col=k%C;a.push({x:cx-(C-1)*SP/2+col*SP,y:900-row*SP,r0:5.6,c,cx,row,j:k%7})}});return a},
 dyn(u,o,st,T){if(st<1.4+u.row*.08){o.x=u.cx+(u.x-u.cx)*.45;o.y=170+u.j*7+Math.sin(T*2+u.x)*3}}},
{notes:'FOLIE 5: Moderate\nDie Punkte ordnen sich zu 100 Punkten, einer pro 100 Moderaten. In zufälliger Reihenfolge werden zwei Drittel blau.',
 html:`<div class="disp" data-in="400" style="left:160px;top:330px;font-size:200px;color:rgb(46,72,201)">2 in 3</div>
<p class="lab" data-in="700" style="left:165px;top:560px;width:640px;font-size:44px;color:#1B2233">moderates voted for him</p>
<p class="src" data-in="1000" style="left:165px">${SRC_AP}</p>`,
 dots:()=>{const rk=K.rank(100,11);return Array.from({length:100},(_,i)=>({x:1010+(i%10)*70,y:230+Math.floor(i/10)*70,r0:7.4,c:GREY,rk:rk[i]}))},
 dyn(u,o,st){const sw=1.9+u.rk*.024;if(u.rk<67&&st>sw){o.c=ACC;o.w=o.w+K.pulse(st-sw,.5,8)}}},
{notes:'FOLIE 6: Republikaner\nDieselben 100 Punkte werden dunkelgrau. Dann leuchten 10 zufällige blau auf, der Rest wird ganz hell.\n\nFokus: die 10 blauen.',
 html:`<div class="disp" data-in="400" style="left:160px;top:330px;font-size:200px;color:rgb(46,72,201)">1 in 10</div>
<p class="lab" data-in="700" style="left:165px;top:560px;width:640px;font-size:44px;color:#1B2233">Republican voters chose him, roughly</p>
<p class="src" data-in="1000" style="left:165px">${SRC_AP}</p>`,
 dots:()=>{const rk=K.rank(100,29);return Array.from({length:100},(_,i)=>({x:1010+(i%10)*70,y:230+Math.floor(i/10)*70,r0:7.4,c:DARK,rk:rk[i]}))},
 dyn(u,o,st){const pick=u.rk<10,sw=2.3+u.rk*.14;if(pick){if(st>sw){o.c=ACC;o.w=o.w+4+K.pulse(st-sw,.6,10)}}else if(st>2.2)o.c=K.mix(DARK,PALE,K.clamp((st-2.2)/.8))}},
{notes:'FOLIE 7: 2028?\nDie 100 Punkte teilen sich wieder in viele kleine und bilden die Jahreszahl.',
 html:`<p class="lab" data-in="2100" style="left:200px;top:110px;font-size:48px;color:#1B2233">Is 2028 too soon?</p>`,
 dots:()=>K.textPts('2028?',470,960,580,400).map(p=>({x:p[0],y:p[1],r0:4.6,c:ACC})),
 dyn(u,o,st,T){o.x+=Math.sin(T*1.7+u.y)*1.4;o.y+=Math.cos(T*1.3+u.x)*1.4}},
{notes:'FOLIE 8: Die Frage für die Diskussion\nAlle 400 Punkte verschmelzen zu EINEM großen Punkt, so wie am Anfang. Er atmet ganz leicht.\n\nFokus: die Frage und der eine Punkt.',
 html:`<h2 class="disp" data-in="1300" style="left:160px;top:300px;width:1000px;font-size:120px">Could a first-term senator become president?</h2>`,
 dots:()=>[{x:1480,y:560,r0:9.5,c:ACC}],
 dyn(u,o,st,T){o.w=o.w*(1+.018*Math.sin(T*1.6))}},
{quellen:true,notes:{short:'• Show the sources\n• Thank you\n• Questions?',long:'FOLIE 9: Quellen\nDer eine Punkt teilt sich wieder in viele kleine. Sie legen sich als ruhige Linie unter die Überschrift. Die Liste erzeugt die Engine aus sources.\n\nDanach: Danke sagen und Fragen beantworten.'},
 dots:()=>Array.from({length:80},(_,i)=>({x:200+i*19.24,y:262,r:3,c:GREY}))}
]};
