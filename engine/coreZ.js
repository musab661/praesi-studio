/* ===== Version Schrift: Buchstaben bauen sich von Wort zu Wort um ===== */
const VIO='#5B45D6',PEA='#E8896A',INKZ='#241F3A',MUTE='#7D7898';
/* Jede Folie: Hauptzeilen aus beweglichen Buchstaben, dazu kleine Begleittexte und ein wandernder Strich */
const SZ=[
{lines:[['Talarico',230,170,250,INKZ],['2028?',230,170,480,VIO]],bar:[175,740,620],notes:'FOLIE 1: Titel\nNur Schrift. Bei jedem Klick fliegen die Buchstaben zur nächsten Folie weiter: Gleiche Buchstaben werden wiederverwendet, die übrigen verschmelzen mit einem Nachbarn oder spalten sich von einem ab. Der lila Strich wandert immer unter das Wichtigste.',
 html:``},
{lines:[['Texas',260,170,300,INKZ]],bar:[175,600,700],notes:'FOLIE 2: Texas\nAus „Talarico 2028?“ wird „Texas“. Das T und das a fliegen weiter, der Rest verschmilzt.',
 html:`<p class="z-txt" data-in="900" style="left:175px;top:660px;width:900px;font-size:48px">First Democrat to win statewide since 1994</p><p class="z-src" data-in="1100">Sources: Fox 5 DC; KUT, Nov. 2026</p>`},
{lines:[['32',420,170,170,VIO],['years',150,820,420,INKZ]],bar:[175,640,560],notes:'FOLIE 3: 32 Jahre\nDie Zahl wächst riesig aus den Buchstaben heraus.',
 html:`<p class="z-txt" data-in="900" style="left:175px;top:700px;width:1100px;font-size:46px">without a Democratic statewide win in Texas, 1994 to 2026</p><p class="z-src" data-in="1100">Sources: Fox 5 DC; KUT, Nov. 2026</p>`},
{lines:[['$146M',300,170,260,VIO],['$22.3M',117,1180,445,MUTE]],bar:[175,620,780],notes:'FOLIE 4: Geld\nDie Größe der Zahlen entspricht dem Geld: Die große Zahl hat etwa sechsmal so viel Fläche wie die kleine.',
 html:`<p class="z-txt" data-in="700" style="left:175px;top:120px;font-size:44px">Raised for the 2026 Senate race</p>
<p class="z-txt" data-in="900" style="left:175px;top:660px;font-size:42px;color:${VIO}">Talarico</p><p class="z-txt" data-in="900" style="left:1185px;top:580px;font-size:36px">Paxton</p><p class="z-src" data-in="1100">Source: Ballotpedia, Nov. 2026</p>`},
{lines:[['2 in 3',330,170,260,VIO]],bar:[175,640,820],notes:'FOLIE 5: Moderate',
 html:`<p class="z-txt" data-in="900" style="left:175px;top:700px;font-size:52px">moderates voted for him</p><p class="z-src" data-in="1100">Source: AP Voter Poll, Nov. 2026</p>`},
{lines:[['1 in 10',330,170,260,VIO]],bar:[175,640,980],notes:'FOLIE 6: Republikaner\nAus „2 in 3“ wird „1 in 10“: Das „in“ bleibt stehen, nur die Zahlen tauschen.',
 html:`<p class="z-txt" data-in="900" style="left:175px;top:700px;font-size:52px">Republican voters chose him, roughly</p><p class="z-src" data-in="1100">Source: AP Voter Poll, Nov. 2026</p>`},
{lines:[['2028?',460,170,220,VIO]],bar:[175,800,1300],notes:'FOLIE 7: 2028?\nDie Jahreszahl füllt fast die ganze Folie.',
 html:`<p class="z-txt" data-in="900" style="left:175px;top:120px;font-size:46px">Is it too soon?</p>`},
{lines:[['Could a first-term',120,170,250,INKZ],['senator become',120,170,390,INKZ],['president?',120,170,530,VIO]],bar:[175,700,690],notes:'FOLIE 8: Die Frage\nAlle Buchstaben setzen sich zur Diskussionsfrage zusammen.',
 html:``}
];
function layout(st,i){const m=st._meas;m.innerHTML='';const out=[];SZ[i].lines.forEach(([t,size,x,y,col],li)=>{const line=document.createElement('div');line.className='z-line';line.style.cssText=`left:${x}px;top:${y}px;font-size:${size}px`;
  [...t].forEach(ch=>{const s=document.createElement('span');s.textContent=ch===' '?' ':ch;line.appendChild(s)});m.appendChild(line);
  [...line.children].forEach((s,k)=>{if(t[k]!==' ')out.push({ch:t[k],x:x+s.offsetLeft,y:y+s.offsetTop,size,col})})});return out}
function setL(el,t,k){el.textContent=t.ch;el.style.cssText=`left:${t.x}px;top:${t.y}px;font-size:${t.size}px;color:${t.col};--k:${k||0}`;el._t=t}
const Core={id:'Z',fonts:['800 100px Mont','500 40px Mont'],slides:SZ,
sourceLevel:'web',
sources:[
  {short:'Fox 5 DC',site:'FOX 5 DC',author:'Steven Ardary',title:'Who is James Talarico? What to know about the lawmaker who turned Texas blue',date:'2026-11-04',url:'https://www.fox5dc.com/news/who-is-james-talarico-texas-us-senate',accessed:'2026-12-04'},
  {site:'KUT News',title:'Talarico takes early lead over Paxton in Texas Senate race as results roll in',date:'2026-11-03',url:'https://www.kut.org/politics/2026-11-03/talarico-takes-early-lead-over-paxton-in-texas-senate-race-as-results-roll-in',accessed:'2026-12-04'},
  {site:'Ballotpedia',title:'U.S. Senate, Texas election, 2026',url:'https://ballotpedia.org/U.S._Senate,_Texas_election,_2026',accessed:'2026-12-04'},
  {short:'AP Voter Poll',site:'ABC7',author:'The Associated Press',title:'Democrat James Talarico flips a US Senate seat in Texas and sends a shock through the GOP',date:'2026-11-04',url:'https://abc7.com/story/democrat-james-talarico-flips-us-senate-seat-texas-sends-shock-gop/20014189/',accessed:'2026-12-04'}
],
init(st,live){st.classList.add('z-stage');if(!live)st.classList.add('instant');st.innerHTML='<div class="z-meas"></div><div class="z-bar"></div><div class="z-letters"></div>';st._meas=st.firstChild;st._bar=st.children[1];st._box=st.children[2];st._L=[];st._i=-1},
setBar(st,i){const[x,y,w]=SZ[i].bar;st._bar.style.transform=`translate(${x}px,${y}px) scaleX(${w/100})`},
renderStatic(st,i){st.querySelectorAll('.slide').forEach(x=>x.remove());st._box.innerHTML='';layout(st,i).forEach((t,n)=>{const e=document.createElement('span');e.className='z-l';setL(e,t,n);st._box.appendChild(e)});
  const el=document.createElement('section');el.className='slide';el.innerHTML=SZ[i].html;st.appendChild(el);this.setBar(st,i)},
show(st,i,dir){const tg=layout(st,i),old=st._L,used=new Set(),next=[],first=st._i<0;st._i=i;
  /* 1. gleiche Buchstaben wiederverwenden */
  const pairs=tg.map(t=>{let best=-1,bd=1e9;old.forEach((o,k)=>{if(used.has(k)||o._t.ch.toLowerCase()!==t.ch.toLowerCase())return;const d=Math.hypot(o._t.x-t.x,o._t.y-t.y);if(d<bd){bd=d;best=k}});if(best>=0)used.add(best);return best});
  const near=(t,list)=>{let b=null,bd=1e9;list.forEach(o=>{const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd){bd=d;b=o}});return b};
  const oldT=old.map(o=>o._t);
  tg.forEach((t,n)=>{let e,from;if(pairs[n]>=0){e=old[pairs[n]];from=e._t}else{e=document.createElement('span');e.className='z-l';st._box.appendChild(e);from=first?{x:SZ[i].bar[0]+(t.x-SZ[i].bar[0])*.35,y:SZ[i].bar[1]-t.size*.12,size:t.size*.12,col:VIO}:(near(t,oldT)||{x:960,y:540,size:10,col:t.col});e._split=!first}
    setL(e,t,n);next.push(e);if(reduced)return;
    /* FLIP: von der alten Stelle und Größe zur neuen fliegen, leicht im Bogen */
    /* Feder: über das Ziel hinaus und zurück; der Buchstabe neigt sich in die Flugrichtung */
    const k=from.size/t.size,dx=from.x-t.x,dy=from.y-t.y,delay=(first?300:120)+n*32,tilt=Math.max(-14,Math.min(14,-dx/55));
    e.animate([{transform:`translate(${dx}px,${dy}px) scale(${k})`,color:from.col,opacity:e._split?0:first?.4:1},{offset:.45,transform:`translate(${dx*.4}px,${dy*.4-40}px) scale(${(k+1)/2}) rotate(${tilt}deg)`,opacity:1},{transform:'none',color:t.col,opacity:1}],{duration:1900,delay,easing:SPR.bouncy,fill:'backwards'})});
  /* 2. übrige alte Buchstaben verschmelzen mit dem nächsten neuen Buchstaben */
  old.forEach((e,k)=>{if(used.has(k))return;const t=near(e._t,tg)||{x:960,y:540,size:10};if(reduced){e.remove();return}
    const dx=t.x-e._t.x,dy=t.y-e._t.y,a=e.animate([{transform:'none',opacity:1},{offset:.25,transform:`translate(${-dx*.04}px,${-dy*.04}px) scale(1.06)`,opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.15)`,opacity:0}],{duration:1050,delay:40+k*18,easing:'cubic-bezier(.55,0,.45,1)',fill:'forwards'});a.onfinish=()=>e.remove()});
  st._L=next;this.setBar(st,i);
  const oldS=st._sec,el=document.createElement('section');el.className='slide';el.innerHTML=SZ[i].html;st.appendChild(el);st._sec=el;reveal(el,first?900:600,dir);
  if(oldS)textOut(oldS,dir);
  return el}
};
