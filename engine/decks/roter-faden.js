/* @deck {"title": "Roter Faden", "lang": "en", "fonts": ["display", "body"]} */
/* Konzept: Ein einziger Faden zieht sich durch die ganze Präsentation und reißt nie ab. Jede Folie gibt ihm eine neue Form.
   Rot ist er, wo es um etwas geht; blass ("pale"), wo er nur zum nächsten Bild weiterläuft. */
const R='#B5442E',I='#78726A',P='pale';
const TEXAS=[[-103.04,36.5],[-100,36.5],[-100,34.56],[-99.2,34.4],[-98.1,34.1],[-97,33.8],[-96,33.85],[-95,33.88],[-94.04,33.55],[-94.04,32],[-93.84,31],[-93.6,30.1],[-93.84,29.7],[-94.7,29.35],[-95.3,28.9],[-96.4,28.4],[-97.2,27.7],[-97.4,27],[-97.2,26],[-97.4,25.85],[-98.3,26.1],[-99.1,26.5],[-99.5,27.5],[-100.3,28.3],[-100.7,29.1],[-101.4,29.77],[-102.4,29.8],[-103,29],[-103.3,29],[-104,29.3],[-104.5,29.7],[-104.7,30.2],[-105,30.7],[-105.6,31.1],[-106.2,31.5],[-106.6,32],[-103.06,32]];
/* Ein- und Ausgang: der Faden kommt immer von links und läuft rechts aus dem Bild */
const ent=y=>[[[-90,y]],P],ex=y=>[[[2010,y]],P],pt=(x,y)=>[[[x,y]],P];
const F=[
  ()=>[[K.wave(-90,2010,800,22,1396,.6),R]],
  ()=>{const G=K.geo(TEXAS,860,110,900,860,'right'),A=G.at(-97.74,30.27),w=G.pg.reduce((m,p,n)=>p[0]<G.pg[m][0]?n:m,0),loop=[...G.pg.slice(w),...G.pg.slice(0,w+1)];
    return[ent(760),pt(760,760),[loop,R],pt((loop[0][0]+A[0])/2,(loop[0][1]+A[1])/2),[[[A[0]-20,A[1]],...K.arc(A[0],A[1],20,20,Math.PI,5*Math.PI,60)],R],ex(880)]},
  ()=>{const a=[ent(740),pt(170,740)];for(let n=0;n<33;n++){const x=200+n*47.5,end=n===0||n===32,h=end?200:46;a.push([[[x-7,740],[x,740-h],[x+7,740]],end?R:I])}a.push(pt(1760,740),ex(740));return a},
  k=>{const a=[ent(905),[K.scribble(560,800,900,900-146*3.6,11,3),R],[[[818,372],[818,905]],P]];if(k>=1)a.push(pt(1090,905),[K.scribble(1060,1300,900,900-22.3*3.6,11,5),I],pt(1340,905));a.push(ex(905));return a},
  ()=>{const a=[ent(760),pt(800,760)];[1000,1290,1580].forEach((cx,n)=>{if(n)a.push(pt(cx-145,560));a.push([K.disc(cx,560,118,n<2,12,7+n),n<2?R:I])});a.push(pt(1730,560),ex(560));return a},
  ()=>{const a=[ent(760),pt(880,760)];for(let n=0;n<10;n++){const cx=990+n*76,pick=n===3;if(n)a.push(pt(cx-38,560));a.push([K.disc(cx,560,32,pick,9,11),pick?R:I])}a.push(pt(1740,560),ex(560));return a},
  ()=>{const a=[ent(720)];K.glyphs('2028?',250,330,2.4).forEach(g=>a.push(pt(g[0][0]-30,720),[g,R]));a.push(ex(720));return a},
  ()=>[ent(800),pt(1300,800),[K.curl(1400,800,24,85),R],pt(1520,800),ex(800)],
  ()=>[ent(262),[[[200,262],[690,262]],R],ex(262)]
];
const SW=[
{notes:'FOLIE 1: Titel\nEin einziger roter Faden. Er zieht sich durch die ganze Präsentation: Jede Folie formt er neu, er reißt nie ab. Wo er rot ist, geht es um etwas.',
 html:`<h1 class="w-disp" data-in="500" style="left:200px;top:300px;width:1500px;font-size:180px">The road<br>to 2028?</h1>`},
{notes:'FOLIE 2: Texas\nDer Faden zieht sich zu Texas zusammen und macht bei Austin einen Knoten.\n\nFokus: der Knoten bei Austin.',
 html:`<h2 class="w-disp" data-in="300" style="left:160px;top:330px;font-size:150px">Texas</h2>
<p class="w-lab" data-in="1500" style="left:165px;top:500px;width:620px;font-size:44px">First Democrat to win statewide since 1994</p>
<p class="w-src" data-in="1700" style="left:165px">Sources: Fox 5 DC; KUT, Nov. 2026</p>`},
{notes:'FOLIE 3: 32 Jahre\nDer Faden wird zu einer Zackenlinie: eine Zacke pro Jahr. Nur 1994 und 2026 sind hoch und rot.',
 html:`<div class="w-disp w-red" data-in="500" data-count="32" style="left:200px;top:220px;font-size:260px;line-height:1">32</div>
<div class="w-disp" data-in="700" style="left:620px;top:360px;font-size:100px">years</div>
<p class="w-lab" data-in="900" style="left:150px;top:765px;width:100px;text-align:center;font-size:32px">1994</p>
<p class="w-lab w-red" data-in="1100" style="left:1670px;top:765px;width:100px;text-align:center;font-size:32px">2026</p>
<p class="w-lab" data-in="1200" style="left:200px;top:850px;font-size:36px">One spike per year without a Democratic statewide win</p>
<p class="w-src" data-in="1300">Sources: Fox 5 DC; KUT, Nov. 2026</p>`},
{steps:1,notes:['FOLIE 4: Geld\nDer Faden kritzelt eine Säule voll: Talaricos Geld. Die Höhe ist das Geld.','KLICK 1\nDer Faden läuft weiter und kritzelt Paxtons Säule. Sie ist winzig daneben: etwa ein Sechstel.'],
 html:`<p class="w-lab" data-in="200" style="left:200px;top:90px;font-size:40px;color:#2B2A28">Raised for the 2026 Senate race</p>
<div class="w-disp w-red" data-in="1400" data-count="146" data-pre="$" data-suf="M" style="left:480px;top:250px;width:400px;text-align:center;font-size:96px">$146M</div>
<p class="w-lab" data-in="900" style="left:480px;top:930px;width:400px;text-align:center;font-size:36px">Talarico</p>
<div data-step="1" data-in="900"><div class="w-disp" style="left:980px;top:720px;width:400px;text-align:center;font-size:72px;color:#78726A">$22.3M</div><p class="w-lab" style="left:980px;top:930px;width:400px;text-align:center;font-size:36px">Paxton</p>
 <p class="w-hand" style="left:1340px;top:520px;font-size:48px">about 6.5 times more</p></div>
<p class="w-src" data-in="1200">Source: Ballotpedia, Nov. 2026</p>`},
{notes:'FOLIE 5: Moderate\nDrei Kreise aus dem Faden. Zwei kritzelt er rot aus, einer bleibt leer: zwei von drei.',
 html:`<div class="w-disp w-red" data-in="400" style="left:160px;top:330px;font-size:200px">2 in 3</div>
<p class="w-lab" data-in="700" style="left:165px;top:560px;width:640px;font-size:44px;color:#2B2A28">moderates voted for him</p>
<p class="w-src" data-in="1000" style="left:165px">Source: AP Voter Poll, Nov. 2026</p>`},
{notes:'FOLIE 6: Republikaner\nDie Kreise werden kleiner und mehr: zehn Stück. Nur einer ist rot.\n\nFokus: der eine rote Kreis.',
 html:`<div class="w-disp w-red" data-in="400" style="left:160px;top:330px;font-size:200px">1 in 10</div>
<p class="w-lab" data-in="700" style="left:165px;top:560px;width:640px;font-size:44px;color:#2B2A28">Republican voters chose him, roughly</p>
<p class="w-src" data-in="1000" style="left:165px">Source: AP Voter Poll, Nov. 2026</p>`},
{notes:'FOLIE 7: 2028?\nDer Faden schreibt die Jahreszahl in einem Zug.',
 html:`<p class="w-lab" data-in="1800" style="left:200px;top:110px;font-size:48px;color:#2B2A28">Is 2028 too soon?</p>`},
{notes:'FOLIE 8: Die Frage für die Diskussion\nDer Faden wird wieder ruhig, nur ein einziger Knoten bleibt: die offene Frage.\n\nFokus: die Frage und der Knoten.',
 html:`<h2 class="w-disp" data-in="900" style="left:160px;top:230px;width:1400px;font-size:112px">Could a first-term senator become president?</h2>`},
{quellen:true,notes:{short:'• Show the sources\n• Thank you\n• Questions?',long:'FOLIE 9: Quellen\nDer Faden läuft unter der Überschrift entlang, rot unter dem Wort, und dann rechts aus dem Bild. Die Liste erzeugt die Engine aus sources.\n\nDanach: Danke sagen und Fragen beantworten.'}}
];
SW.forEach((s,i)=>s.thread=F[i]);
const DECK={id:'W',stageClass:'w-stage',fonts:['400 100px Display','500 40px Body'],
sourceLevel:'web',
sources:[
  {short:'Fox 5 DC',site:'FOX 5 DC',author:'Steven Ardary',title:'Who is James Talarico? What to know about the lawmaker who turned Texas blue',date:'2026-11-04',url:'https://www.fox5dc.com/news/who-is-james-talarico-texas-us-senate',accessed:'2026-12-04'},
  {site:'KUT News',title:'Talarico takes early lead over Paxton in Texas Senate race as results roll in',date:'2026-11-03',url:'https://www.kut.org/politics/2026-11-03/talarico-takes-early-lead-over-paxton-in-texas-senate-race-as-results-roll-in',accessed:'2026-12-04'},
  {site:'Ballotpedia',title:'U.S. Senate, Texas election, 2026',url:'https://ballotpedia.org/U.S._Senate,_Texas_election,_2026',accessed:'2026-12-04'},
  {short:'AP Voter Poll',site:'ABC7',author:'The Associated Press',title:'Democrat James Talarico flips a US Senate seat in Texas and sends a shock through the GOP',date:'2026-11-04',url:'https://abc7.com/story/democrat-james-talarico-flips-us-senate-seat-texas-sends-shock-gop/20014189/',accessed:'2026-12-04'}
],
  layers:{thread:{type:'thread',n:1800,width:6.5,start:[-90,800],color:R,pale:'#CDC6BB'}},
  slides:SW};
