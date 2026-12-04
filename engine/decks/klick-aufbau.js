/* @deck {"title": "Klick-Aufbau und Technik-Test", "lang": "en", "fonts": ["display", "body"], "media": {"VID": "video.mp4"}} */
/* Die sechs Aufbau-Techniken aus docs/DESIGN.md als Beispiele, dazu der Test für Video und Ton. */
const ACC=[46,72,201],GREY=[196,202,214],DARK=[112,121,143],PALE=[214,219,228];
const TEAL=[64,160,150],SOFTB=[178,190,236];
const grid=(x0,y0,sp,r,f)=>Array.from({length:100},(_,i)=>f({x:x0+(i%10)*sp,y:y0+Math.floor(i/10)*sp,r,i}));
const RKm=K.rank(100,11),RKr=K.rank(100,29);
const col=(n,cx,base,sp,r,c,cols)=>Array.from({length:n},(_,k)=>({x:cx-((cols||10)-1)*sp/2+(k%(cols||10))*sp,y:base-Math.floor(k/(cols||10))*sp,r,c}));
const tag=t=>`<p class="tag" data-in="0">${t}</p>`;
const SRC_BP='Source: Ballotpedia, Nov. 2026',SRC_AP='Source: AP Voter Poll, Nov. 2026';
const DECK={id:'K',video:'data:video/mp4;base64,__VID__',fonts:['400 100px Display','500 40px Body'],
sourceLevel:'web',
sources:[
  {short:'Fox 5 DC',site:'FOX 5 DC',author:'Steven Ardary',title:'Who is James Talarico? What to know about the lawmaker who turned Texas blue',date:'2026-11-04',url:'https://www.fox5dc.com/news/who-is-james-talarico-texas-us-senate',accessed:'2026-12-04'},
  {site:'KUT News',title:'Talarico takes early lead over Paxton in Texas Senate race as results roll in',date:'2026-11-03',url:'https://www.kut.org/politics/2026-11-03/talarico-takes-early-lead-over-paxton-in-texas-senate-race-as-results-roll-in',accessed:'2026-12-04'},
  {site:'Ballotpedia',title:'U.S. Senate, Texas election, 2026',url:'https://ballotpedia.org/U.S._Senate,_Texas_election,_2026',accessed:'2026-12-04'},
  {short:'AP Voter Poll',site:'ABC7',author:'The Associated Press',title:'Democrat James Talarico flips a US Senate seat in Texas and sends a shock through the GOP',date:'2026-11-04',url:'https://abc7.com/story/democrat-james-talarico-flips-us-senate-seat-texas-sends-shock-gop/20014189/',accessed:'2026-12-04'}
],
layers:{dots:{type:'dots',n:240,origin:{x:960,y:540,r:100,c:ACC}}},
slides:[
{steps:1,notes:['TECHNIK 1: Daneben aufbauen\nErst nur der linke Graph: zwei Drittel der Moderaten werden blau.\n\nKlick: Ein Teil der Punkte löst sich vom linken Graphen und baut rechts daneben den zweiten Graphen auf. Der linke bleibt stehen.','KLICK 1\nRechts entsteht der Vergleich: Bei den Republikanern ist es nur etwa jeder zehnte.'],
 html:`${tag('Technik 1: Daneben aufbauen')}
<div class="disp" data-in="300" style="left:230px;top:150px;font-size:110px;color:rgb(46,72,201)">2 in 3</div><p class="lab" data-in="500" style="left:232px;top:265px;font-size:36px">moderates</p>
<div data-step="1" data-in="900"><div class="disp" style="left:1090px;top:150px;font-size:110px;color:rgb(46,72,201)">1 in 10</div><p class="lab" style="left:1092px;top:265px;font-size:36px">Republicans, roughly</p></div>
<p class="src">${SRC_AP}</p>`,
 dots:k=>{const L=grid(250,360,56,13,u=>({...u,c:RKm[u.i]<67?ACC:GREY,blue:RKm[u.i]<67,anim:k===0,rk:RKm[u.i]}));if(k===0)return L;
   return L.concat(grid(1110,360,56,13,u=>({...u,c:DARK,pick:RKr[u.i]<10,rk:RKr[u.i],right:1})))},
 dyn(u,o,st){if(u.anim&&u.blue&&st<1.6+u.rk*.022)o.c=GREY;if(u.right&&u.pick&&st>1.4+u.rk*.12)o.c=ACC}},
{steps:2,notes:['TECHNIK 2: Platz machen und neu skalieren\nErst nur Talaricos Geld als eine Säule in der Mitte. Jeder Punkt ist eine Million Dollar.','KLICK 1\nDie Säule rutscht nach links und macht Platz. Ein paar Punkte lösen sich ab und bilden rechts Paxtons Säule.','KLICK 2\nDer Maßstab ändert sich: Jetzt ist ein Punkt fünf Millionen Dollar. Die Punkte verschmelzen zu größeren, und rechts erscheint das Geld der Gruppen von außen. Daneben wirken beide Kandidaten klein.'],
 html:`${tag('Technik 2: Platz machen und neu skalieren')}
<p class="lab" data-until="2" style="left:200px;top:150px;font-size:30px">1 dot = $1 million</p><p class="lab" data-step="2" data-in="900" style="left:200px;top:150px;font-size:30px">1 dot = $5 million</p>
<div data-until="1"><div class="disp" style="left:760px;top:380px;width:400px;text-align:center;font-size:96px;color:rgb(46,72,201)">$146M</div><p class="lab" style="left:760px;top:930px;width:400px;text-align:center;font-size:34px">Talarico</p></div>
<div data-step="1" data-until="2" data-in="700"><div class="disp" style="left:440px;top:380px;width:400px;text-align:center;font-size:96px;color:rgb(46,72,201)">$146M</div><p class="lab" style="left:440px;top:930px;width:400px;text-align:center;font-size:34px">Talarico</p>
 <div class="disp" data-count="22.3" data-dec="1" data-pre="$" data-suf="M" style="left:1000px;top:720px;width:400px;text-align:center;font-size:72px;color:rgb(112,121,143)">$22.3M</div><p class="lab" style="left:1000px;top:930px;width:400px;text-align:center;font-size:34px">Paxton</p></div>
<div data-step="2" data-in="1200"><div class="disp" style="left:270px;top:600px;width:300px;text-align:center;font-size:56px;color:rgb(46,72,201)">$146M</div><p class="lab" style="left:270px;top:930px;width:300px;text-align:center;font-size:32px">Talarico</p>
 <div class="disp" style="left:610px;top:780px;width:300px;text-align:center;font-size:44px;color:rgb(112,121,143)">$22.3M</div><p class="lab" style="left:610px;top:930px;width:300px;text-align:center;font-size:32px">Paxton</p>
 <div class="disp" data-count="467" data-pre="$" data-suf="M" style="left:1100px;top:200px;width:500px;text-align:center;font-size:96px;color:rgb(64,160,150)">$467M</div><p class="lab" style="left:1050px;top:930px;width:600px;text-align:center;font-size:32px">Outside groups, for and against both</p></div>
<p class="src">${SRC_BP}</p>`,
 dots:k=>k===0?col(146,960,880,24,9,ACC):k===1?col(146,640,880,24,9,ACC).concat(col(22,1200,880,24,9,DARK)):col(29,420,880,32,12,ACC,5).concat(col(5,760,880,32,12,DARK,5),col(93,1350,880,32,12,TEAL,10))},
{steps:2,notes:['TECHNIK 3: Verwandeln\nDieselben 100 Punkte zeigen dieselbe Zahl auf drei Arten. Erst als Raster.','KLICK 1\nDie Punkte laufen zu einem Ring: Zwei Drittel des Kreises sind blau.','KLICK 2\nDer Ring rollt sich zu einem langen Balken aus.'],
 html:`${tag('Technik 3: Verwandeln')}
<div class="disp" data-in="300" style="left:200px;top:360px;font-size:180px;color:rgb(46,72,201)">2 in 3</div><p class="lab" data-in="500" style="left:205px;top:560px;font-size:42px">moderates voted for him</p><p class="src">${SRC_AP}</p>`,
 dots:k=>Array.from({length:100},(_,i)=>{const blue=k===0?RKm[i]<67:i<67;let x,y;
   if(k===0){x=1010+(i%10)*70;y=230+Math.floor(i/10)*70}else if(k===1){const a=-Math.PI/2+i/100*2*Math.PI;x=1300+300*Math.cos(a);y=540+300*Math.sin(a)}else{x=980+(i%50)*15.5;y=500+Math.floor(i/50)*40}
   return{x,y,r:k===2?7.5:13,c:blue?ACC:GREY,anim:k===0&&blue,rk:RKm[i],key:k===1?i:undefined}}),
 dyn(u,o,st){if(u.anim&&st<1.6+u.rk*.022)o.c=GREY}},
{steps:1,notes:['TECHNIK 4: Hineinzoomen\nDas ganze Bild: 100 Republikaner, 10 davon blau.','KLICK 1\nDie 10 blauen treten groß nach vorne. Die anderen 90 verschmelzen zu 9 großen grauen Punkten, je einer für 10 Leute.'],
 html:`${tag('Technik 4: Hineinzoomen')}
<div data-until="1"><div class="disp" style="left:160px;top:330px;font-size:200px;color:rgb(46,72,201)">1 in 10</div><p class="lab" style="left:165px;top:560px;font-size:42px">Republican voters, roughly</p></div>
<div data-step="1" data-in="800"><p class="lab" style="left:300px;top:420px;font-size:42px;color:#1B2233">about 1 in 10 Republican voters chose him</p><p class="lab" style="left:1380px;top:250px;width:400px;font-size:34px">the other 9 in 10</p></div>
<p class="src">${SRC_AP}</p>`,
 dots:k=>{if(k===0)return grid(1010,230,70,15,u=>({...u,c:RKr[u.i]<10?ACC:DARK,pick:RKr[u.i]<10,rk:RKr[u.i],anim:1}));
   const a=[];for(let j=0;j<10;j++)a.push({x:330+j*84,y:560,r:30,c:ACC});for(let j=0;j<9;j++)a.push({x:1440+(j%3)*110,y:380+Math.floor(j/3)*110,r:44,c:DARK,wt:10});return a},
 dyn(u,o,st){if(u.anim&&u.pick&&st<1.4+u.rk*.12)o.c=DARK}},
{steps:1,notes:['TECHNIK 5: Anmerkung einzeichnen\nDie zwei Säulen stehen schon.','KLICK 1\nWie mit einem Stift wird eingekreist und ein Pfeil gezogen. Die Punkte bleiben ruhig, nur die Anmerkung kommt dazu.'],
 html:`${tag('Technik 5: Anmerkung einzeichnen')}<p class="lab" data-in="200" style="left:200px;top:150px;font-size:30px">1 dot = $1 million</p>
<div class="disp" data-in="900" style="left:500px;top:400px;width:400px;text-align:center;font-size:96px;color:rgb(46,72,201)">$146M</div><p class="lab" data-in="900" style="left:500px;top:930px;width:400px;text-align:center;font-size:34px">Talarico</p>
<div class="disp" data-in="900" style="left:1060px;top:720px;width:400px;text-align:center;font-size:72px;color:rgb(112,121,143)">$22.3M</div><p class="lab" data-in="900" style="left:1060px;top:930px;width:400px;text-align:center;font-size:34px">Paxton</p>
<div data-step="1" data-in="100"><svg style="left:0;top:0;width:1920px;height:1080px;overflow:visible" viewBox="0 0 1920 1080"><path class="draw" pathLength="1" d="M478,452 C470,380 600,350 720,352 C850,355 930,390 925,450 C920,520 790,548 690,545 C560,541 470,515 478,440 C482,410 520,388 560,380" fill="none" stroke="rgb(214,96,72)" stroke-width="7" stroke-linecap="round"/>
 <path class="draw" pathLength="1" d="M1300,330 C1180,300 1050,330 950,400" fill="none" stroke="rgb(214,96,72)" stroke-width="6" stroke-linecap="round"/><path class="draw" pathLength="1" d="M975,370 L948,402 L990,405" fill="none" stroke="rgb(214,96,72)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
 <p class="hand" style="left:1310px;top:290px;font-size:48px">about 6.5 times more</p></div>
<p class="src">${SRC_BP}</p>`,
 dots:()=>col(146,700,880,24,9,ACC).concat(col(22,1260,880,24,9,DARK))},
{steps:1,notes:['TECHNIK 6: Fokus wechseln\nBeide Graphen sind von Anfang an da. Erst steht der linke im Licht, der rechte ist blass.','KLICK 1\nDas Licht wechselt: Links wird blass, rechts leuchtet auf. Gut für „auf der einen Seite … auf der anderen Seite“.'],
 html:`${tag('Technik 6: Fokus wechseln')}
<div data-until="1"><div class="disp" style="left:230px;top:150px;font-size:110px;color:rgb(46,72,201)">2 in 3</div><p class="lab" style="left:232px;top:265px;font-size:36px;color:#1B2233">On one hand: moderates</p><div class="disp" style="left:1090px;top:150px;font-size:110px;color:#D6DAE3">1 in 10</div><p class="lab" style="left:1092px;top:265px;font-size:36px;color:#C4CAD6">Republicans</p></div>
<div data-step="1" data-in="200"><div class="disp" style="left:230px;top:150px;font-size:110px;color:#D6DAE3">2 in 3</div><p class="lab" style="left:232px;top:265px;font-size:36px;color:#C4CAD6">moderates</p><div class="disp" style="left:1090px;top:150px;font-size:110px;color:rgb(46,72,201)">1 in 10</div><p class="lab" style="left:1092px;top:265px;font-size:36px;color:#1B2233">On the other: Republicans</p></div>
<p class="src">${SRC_AP}</p>`,
 dots:k=>grid(250,360,56,13,u=>{const b=RKm[u.i]<67;return{...u,c:k===0?(b?ACC:GREY):(b?SOFTB:PALE)}}).concat(grid(1110,360,56,13,u=>{const p=RKr[u.i]<10;return{...u,c:k===1?(p?ACC:DARK):(p?SOFTB:PALE),pick:p,rk:RKr[u.i],lit:k===1}})),
 dyn(u,o,st){if(u.lit&&u.pick){const t=st-.6-u.rk*.08;if(t>0&&t<.6)o.w=o.w+10*Math.sin(Math.PI*t/.6)}}}
,
{notes:'TECHNIK-TEST: Video mit Ton\nKnopf „Video abspielen/pausieren“ unten drücken. Kommen Bild UND Ton am Fernseher an? Wenn nicht: direkt in der Publikumsansicht aufs Video tippen.',
 html:`${tag('Technik-Test: Video mit Ton')}<div class="video-slot" data-in="400" style="left:375px;top:245px;width:1170px;height:645px"></div>`,
 dots:()=>{const a=[],L=357,T=227,W=1206,H=681,n=240;for(let i=0;i<n;i++){let s=i/n*2*(W+H),x,y;if(s<W){x=L+s;y=T}else if((s-=W)<H){x=L+W;y=T+s}else if((s-=H)<W){x=L+W-s;y=T+H}else{x=L;y=T+H-(s-W)}a.push({x,y,r:4,c:ACC})}return a}},
{quellen:true,notes:{short:'• Quellen-Folie\n• automatisch aus sources',long:'QUELLEN\nDie Engine hängt diese Folie automatisch an, im Design der Präsentation. Hier legen sich die Punkte als Linie unter die Überschrift, statt zu verschwinden.'},
 dots:()=>Array.from({length:80},(_,i)=>({x:200+i*19.24,y:262,r:3,c:GREY}))}
]};
