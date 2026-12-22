/* ===== Formen: Punkte, Linie und Flächen für JSON-Decks =====
   Ein Deck beschreibt nur, WAS zu sehen ist ({"form": "grid", "n": 100, "hl": 67}), hier entsteht daraus die Lage jedes Punktes, der Verlauf der Linie und die
   Beschriftung. Gezeichnet und verwandelt wird in coreP.js (Ebenen dots, thread, shapes): Nichts erscheint aus dem Nichts, jede Form entsteht aus der vorigen.
   FORM.dots | line | shapes (zustand, ctx) → {units|pieces|shapes, labels}. ctx = {n Teilchen, look, k Klick, prev voriger Zustand, def Standardplatz}.
   labels = [{key, t Text, num Zahl, x, y, w, al 'l'|'c'|'r', fs Schriftgröße, kind 'v' Wert | 'n' Name | 'm' klein, on hervorgehoben}].
   Doku mit allen Formen: docs/JSON.md, Abschnitt „Punkte, Linie, Flächen“. */
const FORM=(()=>{
const TAU=Math.PI*2;
/* ---------- Farben aus dem Style ---------- */
let PAL=null;
function pal(){if(PAL)return PAL;const cs=getComputedStyle(document.documentElement),g=document.createElement('canvas').getContext('2d');
  const read=(n,d)=>{const v=cs.getPropertyValue('--'+n).trim();if(!v)return d;g.fillStyle='#010203';g.fillStyle=v;return/^#/.test(g.fillStyle)&&g.fillStyle!=='#010203'?K.rgb(g.fillStyle):d};
  const bg=read('bg',[255,255,255]),ink=read('ink',[27,34,51]),soft=read('soft',[154,162,181]),accent=read('accent',[46,72,201]);
  return PAL={bg,ink,soft,accent,mute:read('mute',[112,123,146]),accent2:read('accent2',K.mix(accent,ink,.5)),
    /* off = unwichtig, aber gut zu sehen; pale = nur Verbindung */off:K.mix(bg,soft,.72),pale:K.mix(bg,soft,.42)}}
const col=(c,d)=>{const P=pal();return c==null?(typeof d==='string'?P[d]:d):P[c]||K.rgb(c)};
/* ---------- Plätze auf der Bühne [x, y, Breite, Höhe] ---------- */
const AREA={right:[1070,200,650,690],left:[200,200,650,690],full:[200,180,1520,690],center:[430,190,1060,680],low:[200,640,1520,250],top:[200,160,1520,470],a:[200,200,680,690],b:[1040,200,680,690]};
function area(p,def){p=p??def??'full';if(Array.isArray(p))return p.slice();if(p&&typeof p==='object')return[p.x??200,p.y??180,p.w??700,p.h??690];if(!AREA[p])throw new Error(`Unbekannter Platz "${p}". Vorhanden: ${Object.keys(AREA).join(', ')} oder [x, y, Breite, Höhe]`);return AREA[p].slice()}
/* ---------- Text ---------- */
const lang=()=>(document.documentElement.lang||'de').slice(0,2);
const num=(v,st)=>(st.pre||'')+Number(v).toLocaleString(lang(),{minimumFractionDigits:st.dec??0,maximumFractionDigits:st.dec??2})+(st.suf||'');
const fitT=(t,w,max,min,lines)=>{t=String(t??'');const word=Math.max(1,...t.split(/\s+/).map(x=>x.length));return Math.round(Math.max(min,Math.min(max,w*(lines||1)/(Math.max(1,t.length)*.56),w/(word*.58))))};
const lab=(key,t,x,y,w,o)=>Object.assign({key,t,x:Math.round(x),y:Math.round(y),w:Math.round(w),al:'c',fs:34,kind:'n'},o);
/* gemeinsame Schriftgröße für mehrere Namen nebeneinander */
const nameFs=(L,w,max=36)=>Math.min(...(L||['']).map(t=>fitT(typeof t==='object'?t.t:t,w,max,24,2)));

/* ---------- Hervorheben: hl = Anzahl (zufällig verteilt oder der Reihe nach) oder Liste der Nummern ----------
   Erst sind alle gleich, dann leuchten die wichtigen nacheinander auf, der Rest tritt zurück. id: Bleibt die Zahl der Einheiten gleich, behält jeder Punkt seine Rolle */
const t0=ctx=>ctx.k>0?1.25:1.8;
function light(us,st,ctx,o){o=o||{};const n=us.length,hl=st.hl,on=col(st.color,'accent'),off=col(st.off,'off');
  if(hl==null){us.forEach((u,i)=>{u.c=u.c??on;u.id=i});return us}
  const set=Array.isArray(hl)?new Set(hl.map(i=>i<0?n+i:i)):null,ord=st.order||o.order||(set?'row':'random'),rk=!set&&ord==='random'?K.rank(n,st.seed??11):null,m=set?set.size:Math.min(n,hl),gap=Math.min(.14,1.7/Math.max(1,m)),same=ctx.prev&&ctx.prev.hl!=null&&JSON.stringify([ctx.prev.n,ctx.prev.hl,ctx.prev.color])===JSON.stringify([st.n,st.hl,st.color])&&ctx.prev.form!=='map';
  let a=0,b=0;us.forEach((u,i)=>{const is=set?set.has(i):rk?rk[i]<m:i<m;u.lit=is;u.c=off;u.id=is?a:m+b;if(is){u.q=Object.assign(u.q||{},{c:on,t:t0(ctx)+(rk?rk[i]:a)*gap,p:o.pulse??8,still:same});a++}else b++});return us}
/* Bewegung der Punkte während der Folie. dir < 0 (zurück): Alles steht gleich im fertigen Zustand, ohne die Geschichte noch einmal zu erzählen */
function dyn(u,o,t,T,k,dir){const q=u.q;if(!q)return;const now=dir<0||t>=60;
  if(q.rain&&!now&&t<q.rain.t){o.x=q.rain.cx+(u.x-q.rain.cx)*.45;o.y=q.rain.y+q.rain.j*7+Math.sin(T*2+u.x)*3}
  if(q.c){if(now||q.still)o.c=q.c;else if(t>q.t){o.c=q.c;const p=K.pulse(t-q.t,.6,q.p);o.w+=p;o.h+=p}}
  if(q.grow&&(now||t>q.t))o.h+=(q.grow-o.h)*(now?1:K.after(t,q.t,.9)),o.y=u.y-(o.h-u.h)/2;
  if(q.voice)o.h=q.voice*(.22+.78*Math.abs(Math.sin(u.x*.011+T*.9)*.6+Math.sin(u.x*.031-T*1.7)*.4));
  if(!T)return;if(q.sway)o.y+=Math.sin(T*1.1-u.x*.006)*q.sway;if(q.jit){o.x+=Math.sin(T*1.7+u.y)*q.jit;o.y+=Math.cos(T*1.3+u.x)*q.jit}
  if(q.float){o.x+=Math.sin(T*.21+u.y*.013)*q.float;o.y+=Math.cos(T*.17+u.x*.011)*q.float}if(q.breathe){const s=1+q.breathe*Math.sin(T*1.6);o.w*=s;o.h*=s}}
/* Größe einer Einheit im Raster mit Abstand sp, passend zum Aussehen der Ebene */
const size=(u,sp,look,k)=>{k=k||1;if(look==='card'){u.bw=sp*.6*k;u.bh=sp*.8*k}else if(look==='bar'){u.bw=sp*.3*k;u.bh=sp*.72*k}else u.r=sp*(look==='star'?.13:look==='square'?.3:.24)*k;return u};

/* ---------- Umrisse: Land aus der Weltkarte ("country": "DE" oder Name), eigener Umriss ("outline": [[Länge, Breite], …]) ---------- */
const ISO={DE:'DEU',AT:'AUT',CH:'CHE',FR:'FRA',IT:'ITA',ES:'ESP',PT:'PRT',NL:'NLD',BE:'BEL',PL:'POL',CZ:'CZE',DK:'DNK',SE:'SWE',NO:'NOR',FI:'FIN',GB:'GBR',UK:'GBR',IE:'IRL',GR:'GRC',TR:'TUR',RU:'RUS',UA:'UKR',US:'USA',CA:'CAN',MX:'MEX',BR:'BRA',AR:'ARG',CN:'CHN',JP:'JPN',IN:'IND',AU:'AUS',ZA:'ZAF',EG:'EGY',LY:'LBY',MA:'MAR',TN:'TUN',DZ:'DZA',NG:'NGA',KE:'KEN',IR:'IRN',IQ:'IRQ',SY:'SYR',IL:'ISR',SA:'SAU',PK:'PAK',AF:'AFG',KR:'KOR',KP:'PRK',ID:'IDN'};
/* andere Kürzel (LU, VN …) über den Ländernamen, den der Browser kennt */
const byName=c=>{for(const l of['de','en'])try{const n=new Intl.DisplayNames([l],{type:'region'}).of(c);if(n&&n!==c)return K.world(n)}catch(_){}return K.world(c)};
const ringOf=c=>{const u=String(c).toUpperCase();return(ISO[u]?K.world(ISO[u]):u.length===2?byName(u):K.world(c)).main};
const outline=st=>{if(st.outline)return st.outline;if(st.country)return ringOf(st.country);throw new Error('Form "map" braucht "country" (z. B. "DE") oder "outline" ([[Länge, Breite], …])')};
/* Zeichnung aus einem SVG-Pfad: gleichmäßig abgetastet, in den Platz eingepasst. Neue Teilstücke (M) ergeben eigene Stücke */
function svgPieces(d,A,step){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);let L=0;try{L=p.getTotalLength()}catch(e){}if(!L)throw new Error('Form "path" braucht "d" (SVG-Pfad)');
  const n=Math.max(24,Math.min(1600,Math.round(L/(step||L/600)))),P=[];let last=null,cur=null;for(let i=0;i<=n;i++){const q=p.getPointAtLength(i/n*L);if(!last||Math.hypot(q.x-last.x,q.y-last.y)>L/n*1.6)P.push(cur=[]);cur.push([q.x,q.y]);last=q}
  const all=P.flat(),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0||1,h=Math.max(...ys)-y0||1,s=Math.min(A[2]/w,A[3]/h),ox=A[0]+(A[2]-w*s)/2,oy=A[1]+(A[3]-h*s)/2;
  return P.filter(q=>q.length>1).map(q=>q.map(([x,y])=>[ox+(x-x0)*s,oy+(y-y0)*s]))}
/* Punkte, die einen Text in der Schrift des Styles bilden */
function textUnits(t,A,max){const cs=getComputedStyle(document.documentElement),fam=cs.getPropertyValue('--fd').trim()||'sans-serif',wt=cs.getPropertyValue('--fdw').trim()||'400',c=document.createElement('canvas');c.width=960;c.height=540;const g=c.getContext('2d',{willReadFrequently:true});
  g.font=`${wt} 100px ${fam}`;const m=g.measureText(t),w=m.width||100,h=(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)||75,s=Math.min(A[2]/w,A[3]/h)*50;g.font=`${wt} ${s}px ${fam}`;g.textAlign='center';g.textBaseline='alphabetic';const q=g.measureText(t);
  g.fillText(t,(A[0]+A[2]/2)/2,(A[1]+A[3]/2)/2+(q.actualBoundingBoxAscent-q.actualBoundingBoxDescent)/2);const d=g.getImageData(0,0,960,540).data;let sp=6,P;do{P=[];for(let y=0,j=0;y<1080;y+=sp*.88,j++)for(let x=j%2?sp/2:0;x<1920;x+=sp)if(d[((y>>1)*960+(x>>1))*4+3]>140)P.push([x,y]);sp+=.5}while(P.length>max);return{P,sp}}
/* Netz ohne vorgegebene Lage: Knoten stoßen sich ab, Verbindungen ziehen zusammen (immer dasselbe Ergebnis) */
function relax(n,links,W,H){const r=K.rng(5+n),P=Array.from({length:n},(_,i)=>{const a=i/n*TAU+.4;return[W/2+W*.3*Math.cos(a)+(r()-.5)*20,H/2+H*.3*Math.sin(a)+(r()-.5)*20]}),k=Math.sqrt(W*H/n)*.75;
  for(let it=0;it<260;it++){const F=P.map(()=>[0,0]),c=.12*(1-it/260);for(let i=0;i<n;i++)for(let j=0;j<i;j++){const dx=(P[i][0]-P[j][0])*(H/W),dy=P[i][1]-P[j][1],d=Math.hypot(dx,dy)||1,f=k*k/d/d;F[i][0]+=dx*f;F[i][1]+=dy*f;F[j][0]-=dx*f;F[j][1]-=dy*f}
    links.forEach(([i,j])=>{const dx=P[i][0]-P[j][0],dy=P[i][1]-P[j][1],d=Math.hypot(dx,dy)||1,f=d/k;F[i][0]-=dx*f;F[i][1]-=dy*f;F[j][0]+=dx*f;F[j][1]+=dy*f});P.forEach((p,i)=>{p[0]+=F[i][0]*c;p[1]+=F[i][1]*c})}
  const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0||1,h=Math.max(...ys)-y0||1;return P.map(([x,y])=>[(x-x0)/w*100,(y-y0)/h*100])}
/* Säulen verteilen: Mitte und Breite jeder Säule, Schrift der Werte und Namen */
function cols(st,A,maxW){const V=st.values||[],m=V.length||1,[x,y,w,h]=A,slot=Math.min(w/m,(maxW||300)*1.35),x0=x+(w-slot*m)/2,vf=fitT(num(Math.max(...V),st),slot*.98,84,34),nf=nameFs(st.labels,slot*.94),top=y+vf*1.3,base=y+h-(st.labels?nf*2.5:10);
  return{V,m,slot,cw:slot*.74,cx:i=>x0+slot*(i+.5),vf,nf,top,base,H:base-top,mx:Math.max(...V,1e-9)}}
/* Welche Säulen sind wichtig? hl = Nummer(n), "all" = jede bekommt ihre eigene Farbe, Standard: die größte */
const pick=st=>{const V=st.values||[];if(st.hl==='all')return()=>true;const S=new Set(st.hl==null?[V.indexOf(Math.max(...V))]:[].concat(st.hl));return i=>S.has(i)};
const colors=st=>{const P=pal(),C=st.colors?[].concat(st.colors).map(c=>col(c)):[P.accent,P.accent2,P.mute,P.soft,K.mix(P.accent,P.bg,.45),K.mix(P.accent2,P.bg,.45)],on=pick(st);return i=>st.colors||st.hl==='all'?C[i%C.length]:on(i)?col(st.color,'accent'):col(st.off,'off')};
const valLabels=(st,C,topOf)=>{const on=pick(st),L=[];C.V.forEach((v,i)=>{const nm=(st.labels||[])[i],id=nm||i;if(st.show==null||i<st.show){L.push(lab('v'+id,num(v,st),C.cx(i),topOf(i)-C.vf*1.18,C.slot*1.1,{fs:C.vf,kind:'v',num:v,on:on(i)}));if(nm)L.push(lab('n'+id,nm,C.cx(i),C.base+18,C.slot*.96,{fs:C.nf}))}});
  if(st.unitLabel)L.push(lab('u'+st.unitLabel,st.unitLabel,C.unitX??200,C.unitY,900,{al:'l',fs:28,kind:'m'}));return L};

/* =============================== Punkte =============================== */
const ringAt=(cx,cy,R,n)=>i=>{const a=-Math.PI/2+i/n*TAU;return[cx+R*Math.cos(a),cy+R*Math.sin(a),a]};
const DOTS={
/* ruhig wellende Linie über die Folie. look bar: Balken, die sich wie eine Stimme bewegen */
wave(st,A,c){const bar=c.look==='bar',n=st.n||(bar?Math.min(c.n,110):Math.min(c.n,400)),y=st.y??A[1]+A[3]/2,H=Math.min(A[3],260);
  return{units:light(Array.from({length:n},(_,i)=>{const u={x:A[0]+i*A[2]/(n-1),y,q:{sway:bar?0:st.amp??7}};if(bar){u.bw=A[2]/n*.5;u.bh=H*.5;u.q={voice:H}}else if(c.look==='card')size(u,Math.max(26,A[2]/n*2.4),'card');else u.r=(c.look==='star'?2.4:3.4)*(st.size||1);return u}),st,c,{order:'row'})}},
/* Anteil zum Anschauen: 100 Punkte, 67 davon leuchten auf */
grid(st,A,c){const n=st.n||100,w=A[2],h=A[3];let cl=st.cols||(n===100?10:Math.max(1,Math.round(Math.sqrt(n*w/h))));const rows=Math.ceil(n/cl),sp=Math.min(w/cl,h/rows,150),x0=A[0]+(w-sp*(cl-1))/2,y0=A[1]+(h-sp*(rows-1))/2;
  return{units:light(K.grid(n,x0,y0,cl,sp,1,u=>{size(u,sp,c.look,st.size);if(c.look==='card')u.rot=((u.i*.618)%1-.5)*.08}),st,c)}},
ring(st,A,c){const n=st.n||100,m=Math.min(A[2],A[3]),R=m/2-30,cx=A[0]+A[2]/2,cy=A[1]+A[3]/2,P=ringAt(cx,cy,R,n),sp=TAU*R/n;
  const us=light(Array.from({length:n},(_,i)=>{const[x,y,a]=P(i),u=size({x,y},Math.min(56,sp*1.5),c.look,st.size);if(c.look==='bar'){u.bh=Math.min(90,R*.3);u.bw=sp*.5}if(u.bw)u.rot=a+Math.PI/2;return u}),st,c,{order:'row'});
  return{units:us,labels:st.label?[lab('r'+st.label,st.label,cx,cy-fitT(st.label,R*1.3,150,40)*.6,R*1.5,{fs:fitT(st.label,R*1.3,150,40),kind:'v'})]:[]}},
/* langer Balken aus Punkten, zwei Reihen */
bar(st,A,c){const n=st.n||100,rows=st.rows||2,cl=Math.ceil(n/rows),sp=Math.min(A[2]/cl,70),x0=A[0]+(A[2]-sp*(cl-1))/2,y0=A[1]+A[3]/2-sp*(rows-1)/2;
  return{units:light(Array.from({length:n},(_,i)=>size({x:x0+Math.floor(i/rows)*sp,y:y0+(i%rows)*sp},sp*1.35,c.look,st.size)),st,c,{order:'row'})}},
/* Säulen aus Punkten: jeder Punkt steht für "unit". Sie sammeln sich oben und rieseln Reihe für Reihe hinein. card: Stapel, bar: ein Balken je Wert */
stacks(st,A,c){const C=cols(st,A),cf=colors(st),show=st.show??C.m;let us=[];C.unitX=A[0];C.unitY=A[1]-46;const hOf=v=>v/C.mx*C.H;
  if(c.look==='bar'||c.look==='card'){const card=c.look==='card',tot=C.V.slice(0,show).reduce((a,b)=>a+b,0)||1,W=card?Math.min(C.cw,150):Math.min(C.cw,220),pH=card?C.H-W*.7:C.H,pile=card?pH/(C.mx/tot*c.n):0;
    C.V.slice(0,show).forEach((v,i)=>us.push(card?{x:C.cx(i),y:C.base-W*.35,bw:W,bh:W*.7,pile,wt:v,c:cf(i)}:{x:C.cx(i),y:C.base-Math.max(6,hOf(v))/2,bw:W,bh:Math.max(6,hOf(v)),round:Math.min(.5,12/Math.max(1,Math.min(W,hOf(v)))),wt:v,c:cf(i)}));return{units:us,labels:valLabels(st,C,i=>C.base-(card?C.V[i]/C.mx*pH+W*.7:hOf(C.V[i])))}}
  const un=unitOf(st,c.n),N=C.V.map(v=>Math.max(1,Math.round(v/un))),mx=Math.max(...N);let best=[1,0];for(let q=2;q<=16;q++){const sp=Math.min(C.cw/q,C.H/Math.ceil(mx/q),64);if(sp>best[1])best=[q,sp]}const[q,sp]=best,rain=st.rain!==false&&!c.k;
  N.slice(0,show).forEach((n,i)=>K.stack(n,C.cx(i),C.base-sp/2,q,sp,sp*.38*(st.size||1),cf(i)).forEach(u=>{if(c.look==='square')u.r=sp*.42;if(rain)u.q={rain:{cx:C.cx(i),y:A[1]-20,j:u.i%7,t:1.4+u.row*Math.min(.08,1.6/Math.ceil(mx/q))}};us.push(u)}));
  return{units:us,labels:valLabels(st,C,i=>C.base-Math.ceil(N[i]/q)*sp)}},
/* Haufen: Fläche entspricht dem Wert (Sternhaufen) */
groups(st,A,c){const C=cols(st,A,460),cf=colors(st),un=unitOf(st,c.n),N=C.V.map(v=>Math.max(1,Math.round(v/un))),mx=Math.max(...N),R=Math.min(C.slot*.44,C.H*.46),sp=R/Math.sqrt(mx),cy=(C.top+C.base)/2,us=[];C.unitX=A[0];C.unitY=A[1]-46;
  N.slice(0,st.show??C.m).forEach((n,i)=>{for(let j=0;j<n;j++){const a=j*2.39996,r=sp*Math.sqrt(j+.5);us.push({x:C.cx(i)+r*Math.cos(a),y:cy+r*Math.sin(a),r:Math.min(16,sp*(c.look==='star'?.42:.62)),c:cf(i)})}});
  return{units:us,labels:valLabels(st,C,i=>cy-sp*Math.sqrt(N[i])-14)}},
/* Zeitreihe: ein Punkt pro Jahr, wichtige größer und farbig */
row(st,A,c){const n=st.n||(st.labels||[]).length||10,y=st.y??A[1]+A[3]*.5,sp=A[2]/Math.max(1,n-1),r=Math.min(13,sp*.28)*(st.size||1),set=new Set([].concat(Array.isArray(st.hl)?st.hl:[]).map(i=>i<0?n+i:i)),bar=c.look==='bar';
  const us=light(Array.from({length:n},(_,i)=>{const b=set.has(i),u={x:A[0]+i*sp,y,r:b?Math.max(r*1.5,9):r};if(bar){u.bw=Math.min(14,sp*.32);u.bh=46;u.y=y-23}else if(c.look==='card')size(u,Math.min(90,sp*1.2),'card');return u}),st,c,{pulse:12});
  if(bar)us.forEach(u=>{if(u.lit)u.q.grow=Math.min(A[3]*.7,220)});const at=(i,t)=>lab('e'+t,t,A[0]+i*sp,y+(c.look==='card'?70:40),Math.max(140,sp*.95),{fs:st.labels?nameFs(st.labels,Math.max(140,sp*.9),34):32,on:set.has(i)});
  return{units:us,labels:(st.labels||[]).map((t,i)=>t&&at(i,t)).concat(st.ends&&!st.labels?[at(0,st.ends[0]),at(n-1,st.ends[1])]:[]).filter(Boolean)}},
/* Land oder eigener Umriss aus Punkten. marks: [{"at": [Länge, Breite], "label": "Berlin"}]. Ab der ersten Marke läuft eine Farbwelle über das Land. bar: senkrechte Streifen */
map(st,A,c){const G=K.geo(outline(st),A[0],A[1],A[2],A[3]),on=col(st.color,'accent'),off=col(st.off,'off'),M=(st.marks||[]).map(m=>({...m,p:G.at(m.at[0],m.at[1])})),o=M[0]?M[0].p:[G.x+G.w/2,G.y+G.h/2];let us;
  if(c.look==='bar'){const sp=Math.max(9,G.w/70);us=[];for(let x=G.x+sp/2;x<G.x+G.w;x+=sp){const Y=[];G.pg.forEach((p,i)=>{const q=G.pg[(i+1)%G.pg.length];if((p[0]>x)!==(q[0]>x))Y.push(p[1]+(x-p[0])/(q[0]-p[0])*(q[1]-p[1]))});Y.sort((a,b)=>a-b);for(let i=0;i+1<Y.length;i+=2)if(Y[i+1]-Y[i]>3)us.push({x,y:(Y[i]+Y[i+1])/2,bw:sp*.62,bh:Y[i+1]-Y[i]})}}
  else{const n=Math.min(c.n,st.n||400),P=K.fill(G.pg,n),sp=P.length>1?Math.min(...P.slice(1,60).map(p=>Math.hypot(p[0]-P[0][0],p[1]-P[0][1]))):20;us=P.map(([x,y])=>size({x,y},sp*1.25,c.look,st.size))}
  const md=Math.max(1,...us.map(u=>Math.hypot(u.x-o[0],u.y-o[1])));us.forEach(u=>{u.c=st.wave===false?(st.plain?on:off):off;if(st.wave!==false)u.q={c:on,t:t0(c)+.1+Math.hypot(u.x-o[0],u.y-o[1])/md*1.6,p:5}});
  M.forEach(m=>{let b=us[0],bd=1e9;us.forEach(u=>{const d=Math.hypot(u.x-m.p[0],u.y-m.p[1]);if(d<bd){bd=d;b=u}});b.q={c:st.wave===false?on:pal().ink,t:t0(c),p:14};if(c.look!=='bar'){if(b.r)b.r*=2;else if(b.bw){b.bw*=1.5;b.bh*=1.5}m.p=[b.x,b.y]}});
  return{units:us,labels:M.filter(m=>m.label).map(m=>lab('m'+m.label,m.label,m.p[0]+(m.p[0]>1500?-34:34),m.p[1]-21,420,{al:m.p[0]>1500?'r':'l',fs:34,kind:'n',on:true,chip:true}))}},
/* Zahl oder Wort aus Punkten */
text(st,A,c){return{units:()=>{const{P,sp}=textUnits(String(st.text),A,Math.min(c.n,st.n||900));return P.map(([x,y])=>{const u=size({x,y,c:col(st.color,'accent'),q:{jit:1.2}},sp*(c.look==='bar'?1.2:1.5),c.look,st.size);return u})}}},
/* alles verschmilzt zu einem Punkt, der leise atmet */
one(st,A,c){const r=(st.r??120)*(st.size||1),u={x:A[0]+A[2]/2,y:A[1]+A[3]/2,r,c:col(st.color,'accent'),q:{breathe:.018}};if(c.look==='card'){u.bw=r*1.5;u.bh=r*2}if(c.look==='bar'){u.bw=r*.7;u.bh=r*2.6}return{units:[u]}},
/* Hineinzoomen: Die hervorgehobenen treten groß nach vorn, je "per" andere verschmelzen zu einem grauen */
zoom(st,A,c){const n=st.n||100,m=Array.isArray(st.hl)?st.hl.length:st.hl||10,per=st.per||10,g=Math.ceil((n-m)/per),on=col(st.color,'accent'),off=col(st.off,'off'),wl=A[2]*.64,cl=m>5?Math.ceil(m/2):m,sp=Math.min(wl/cl,A[3]*.42,190),rows=Math.ceil(m/cl),us=[],cy=A[1]+A[3]/2;
  for(let i=0;i<m;i++)us.push(size({x:A[0]+sp/2+(i%cl)*sp,y:cy+(Math.floor(i/cl)-(rows-1)/2)*sp,c:on},sp*1.55,c.look,st.size));
  const gc=Math.ceil(Math.sqrt(g)),gs=Math.min(A[2]*.26/gc,110),gx=A[0]+A[2]-gs*(gc-.5);for(let j=0;j<g;j++)us.push(size({x:gx+(j%gc)*gs,y:cy+(Math.floor(j/gc)-(Math.ceil(g/gc)-1)/2)*gs,c:off,wt:per},gs*1.5,c.look,st.size));
  const L=st.labels||[];return{units:us,labels:[L[0]&&lab('z'+L[0],L[0],A[0]+sp*cl/2,cy+rows*sp/2+30,Math.max(360,sp*cl),{fs:36,on:true}),L[1]&&lab('z'+L[1],L[1],gx+gs*(gc-1)/2,cy+Math.ceil(g/gc)*gs/2+30,420,{fs:32})].filter(Boolean)}},
/* lose verstreut, treibt leise (Anfang, bevor sich etwas ordnet) */
cloud(st,A,c){const n=Math.min(c.n,st.n||170),B=st.place||Array.isArray(c.def)?A:[60,60,1800,960],r=K.rng(st.seed??4),cl=Math.ceil(Math.sqrt(n*B[2]/B[3])),rows=Math.ceil(n/cl),on=col(st.color,'accent'),off=col(st.off,'off');
  return{units:Array.from({length:n},(_,i)=>{const z=r(),u={x:B[0]+((i%cl)+.1+r()*.8)*B[2]/cl,y:B[1]+(Math.floor(i/cl)+.1+r()*.8)*B[3]/rows,c:K.mix(off,on,r()<.3?1:r()*.35),a:st.a??.35+.65*z,q:{float:14}};size(u,(10+z*22)*(c.look==='card'?2.2:1.2),c.look,st.size);if(u.bw)u.rot=(r()-.5)*1.2;return u})}},
/* Netz: Knoten und Verbindungen, die sich nacheinander zeichnen. nodes: ["A", {"t": "B", "x": 0…100, "y": 0…100}], links: ["A-B", [0, 2]], show = nur die ersten Knoten */
net(st,A,c){let N=st.nodes,un=!N;const m=N?N.length:st.n||26,r=K.rng(st.seed??7);
  N=N?N.map(q=>typeof q==='object'?q:{t:q}):Array.from({length:m},(_,i)=>{const cl=Math.ceil(Math.sqrt(m*A[2]/A[3])),rows=Math.ceil(m/cl);return{x:((i%cl)+.12+r()*.76)/cl*100,y:(Math.floor(i/cl)+.12+r()*.76)/rows*100}});
  const ix=v=>typeof v==='number'?v:N.findIndex(q=>q.t===String(v).trim());let E=(st.links||[]).map(e=>Array.isArray(e)?e.map(ix):String(e).split(/\s*[-–>]\s*/).map(ix)).filter(e=>e[0]>=0&&e[1]>=0);
  if(un&&!st.links){const S=new Set();N.forEach((a,i)=>N.map((b,j)=>[Math.hypot((a.x-b.x)*A[2]/A[3],a.y-b.y),j]).filter(q=>q[1]!==i).sort((x,y)=>x[0]-y[0]).slice(0,2).forEach(([,j])=>S.add(Math.min(i,j)+','+Math.max(i,j))));E=[...S].map(s=>s.split(',').map(Number))}
  if(!un&&N.some(q=>q.x==null)){const P=relax(m,E,A[2],A[3]);N=N.map((q,i)=>({...q,x:q.x??P[i][0],y:q.y??P[i][1]}))}
  const pad=un?0:60,show=st.show??m,on=col(st.color,'accent'),off=col(st.off,un?'off':'mute'),H=new Set([].concat(st.hl??[])),B=[A[0]+pad,A[1]+pad*.6,A[2]-2*pad,A[3]-2*pad],rr=(un?7:15)*(st.size||1)*(c.look==='star'?.6:1);
  const us=N.slice(0,show).map((q,i)=>{const is=H.has(i)||q.hl,u={x:B[0]+q.x/100*B[2],y:B[1]+q.y/100*B[3],r:rr*(is?1.7:1)*(q.size||1),c:is||st.hl==null&&!un?on:off,focus:is,q:{float:un?9:0}};if(c.look==='card'){u.bw=rr*2.6;u.bh=rr*3.4}else if(c.look==='bar'){u.bw=u.bh=rr*2}return u});
  return{units:us,lines:E.filter(e=>e[0]<show&&e[1]<show).map(([a,b])=>[a,b,us[a].focus&&us[b].focus?on:K.mix(pal().bg,pal().soft,.9)]),labels:N.slice(0,show).map((q,i)=>{if(!q.t)return null;const X=j=>B[0]+N[j].x/100*B[2],Y=j=>B[1]+N[j].y/100*B[3],u=us[i],fs=fitT(q.t,300,36,26,2),G=E.filter(e=>e.includes(i)).map(([a,b])=>Math.atan2(Y(a===i?b:a)-u.y,X(a===i?b:a)-u.x));
    /* Der Name steht dort, wo keine Verbindung läuft (alle zählen, auch die, die erst später kommen) */
    const S=[[Math.PI/2,.12],[-Math.PI/2,.08],[0,u.x>1500?-9:0],[Math.PI,u.x<430?-9:0]].map(([a,z])=>[a,z+Math.min(1.2,...G.map(g=>Math.abs(Math.atan2(Math.sin(g-a),Math.cos(g-a)))))]).sort((a,b)=>b[1]-a[1])[0][0],o={fs,on:H.has(i),halo:true},v=Math.abs(S)>1&&Math.abs(S)<2;
    return v?lab('k'+q.t,q.t,u.x,S>0?u.y+u.r+14:u.y-u.r-16-fs*1.18,320,o):lab('k'+q.t,q.t,u.x+(S===0?1:-1)*(u.r+18),u.y-fs*.6,320,{...o,al:S===0?'l':'r'})}).filter(Boolean)}},
/* Sternbild: Punkte in fester Lage (0…100), der Reihe nach verbunden (oder links) */
stars(st,A,c){const P=st.points||[];return DOTS.net({...st,nodes:P.map((p,i)=>({x:p[0],y:p[1],t:(st.labels||[])[i]})),links:st.links||P.slice(1).map((_,i)=>[i,i+1]),off:st.off||'ink'},A,c)},
/* Rahmen um ein Bild oder Video */
frame(st,A,c){const n=st.n||Math.min(c.n,240),[x,y,w,h]=A,P=K.resample([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],n+1).slice(0,n);return{units:P.map(([a,b])=>c.look==='card'||c.look==='bar'?size({x:a,y:b,c:col(st.color,'accent')},22,c.look):{x:a,y:b,r:4*(st.size||1),c:col(st.color,'accent')})}},
/* eigene Zeichnung: "d" = SVG-Pfad */
path(st,A,c){const n=st.n||Math.min(c.n,320),S=svgPieces(st.d,A),len=q=>q.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-q[i][0],p[1]-q[i][1]),0),T=S.reduce((a,q)=>a+len(q),0);
  return{units:S.flatMap(q=>K.resample(q,Math.max(2,Math.round(len(q)/T*n)))).slice(0,c.n).map(([x,y])=>c.look==='card'||c.look==='bar'?size({x,y,c:col(st.color,'accent')},Math.max(14,T/n*1.6),c.look):{x,y,r:Math.min(8,Math.max(2.6,T/n*.34))*(st.size||1),c:col(st.color,'accent')})}},
/* Ruhe: ein kleiner Punkt in der Ecke, aus dem auf der nächsten Folie wieder alles entsteht */
rest(st,A,c){const u={x:st.x??1786,y:st.y??92,r:12,c:col(st.color,'accent'),q:{breathe:.03}};if(c.look==='card'){u.bw=22;u.bh=30}if(c.look==='bar'){u.bw=10;u.bh=34}return{units:[u]}},
/* aus dem Bild: alle fallen nach unten hinaus */
off(st,A,c){return{units:Array.from({length:Math.min(c.n,60)},(_,i)=>({x:100+i*29,y:1160+(i*37%50),r:4,c:col(st.color,'off')}))}}};
const nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v)));return[1,2,5,10].map(q=>q*p).find(q=>q>=v)||10*p};
const unitOf=(st,n)=>{const s=(st.values||[]).reduce((a,b)=>a+Math.abs(b),0);return st.unit||(s<=n?1:nice(s/n*1.02))};
const countOf=st=>st.groups?st.groups.reduce((a,g)=>a+countOf({...st,groups:null,...g}),0):st.form==='stacks'||st.form==='groups'?(st.values||[]).reduce((a,b)=>a+Math.max(1,Math.round(Math.abs(b)/(st.unit||1))),0):['grid','ring','bar','row','zoom'].includes(st.form)?st.n||100:0;

/* =============================== Linie (ein Faden, der nie abreißt) =============================== */
const PALE='pale';
/* Stücke zu einem Faden verbinden: von links herein, zwischen den Stücken blass, rechts hinaus */
const chain=(S,yi,yo)=>{const a=[[[[-90,yi]],PALE]];S.forEach(([p,c])=>{if(!p.length)return;a.push([[p[0]],PALE],[p,c],[[p[p.length-1]],PALE])});a.push([[[2010,yo??yi]],PALE]);return a};
/* Steht die Figur rechts oder links neben Text, läuft der Faden unten am Text vorbei und schwingt sich dann zu ihr hoch */
const swing=(a,b,n=26)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t,h=Math.abs(b[0]-a[0])*.55*Math.sign(b[0]-a[0]);return[u*u*u*a[0]+3*u*u*t*(a[0]+h)+3*u*t*t*(b[0]-h)+t*t*t*b[0],(u*u*u+3*u*u*t)*a[1]+(3*u*t*t+t*t*t)*b[1]]});
function under(P,A){const y=1004,one=(q,x)=>q&&q[0].length===1&&q[0][0][0]===x,n=P.length-1;P=P.slice();
  if(A[0]>800&&one(P[0],-90)&&P[1]){const p=P[1][0][0],x=Math.min(A[0]-200,p[0]-260);P.splice(0,1,[[[-90,y],[x,y]],PALE],[swing([x,y],p),PALE])}
  else if(A[0]+A[2]<1120&&one(P[n],2010)){const q=P[n-1][0],p=q[q.length-1],x=Math.max(A[0]+A[2]+200,p[0]+260);P.splice(n,1,[swing(p,[x,y]),PALE],[[[2010,y]],PALE])}return P}
const LINE={
flat:(st,A)=>{const y=st.y??1046,x=st.x??-90,x1=st.x1??2010;return{pieces:x>-90||x1<2010?chain([[[[x,y],[x1,y]],col(st.color,'accent')]],y):[[[[-90,y],[2010,y]],st.color?col(st.color):PALE]]}},
wave:(st,A)=>{const y=st.y??A[1]+A[3]/2;return{pieces:[[K.wave(-90,2010,y,st.amp??24,st.len??1396,.6),col(st.color,'accent')]]}},
/* Kurve: values, labels unter der Achse, hl = Punkte, die einen Knoten und ihren Wert bekommen (Standard: letzter) */
chart(st,A){const V=st.values||[0,1],n=V.length,nf=nameFs(st.labels,A[2]/n*.95,32),x=A[0]+30,w=A[2]-60,y=A[1]+110,h=A[3]-110-(st.labels?nf*2.4:20),lo=st.min??Math.min(0,...V),hi=st.max??Math.max(...V),P=K.chart(V,x,y,w,h,lo,hi),c=col(st.color,'accent'),H=new Set([].concat(st.hl??n-1).map(i=>i<0?n+i:i)),S=[],show=st.show??n;let L=[];
  P.slice(0,show).forEach((p,i)=>{S.push(p);if(H.has(i)){S.push(...K.arc(p[0],p[1],7,7,Math.PI,Math.PI*7,60));S.push(p);const f=52,l=i&&V[i]<V[i-1]&&i<n-1&&V[i]<V[i+1];L.push(lab('v'+i,num(V[i],st),Math.min(p[0],1700),l?p[1]+26:p[1]-f*1.5,260,{fs:f,kind:'v',num:V[i],on:true}))}});
  (st.labels||[]).forEach((t,i)=>{if(t&&i<show)L.push(lab('n'+t,t,P[i][0],y+h+26,A[2]/n*1.05,{fs:nf,on:H.has(i)}))});return{pieces:chain([[S,c]],P[0][1],show<n?S[S.length-1][1]:P[n-1][1]),labels:L}},
/* Säulen, die der Faden Zeile für Zeile vollkritzelt */
bars(st,A){const C=cols(st,A),cf=colors(st),S=[];C.unitX=A[0];C.unitY=A[1]-46;C.V.slice(0,st.show??C.m).forEach((v,i)=>S.push([K.scribble(C.cx(i)-C.cw/2,C.cx(i)+C.cw/2,C.base-4,Math.min(C.base-10,C.base-v/C.mx*C.H),st.gap||11,3+i),cf(i)]));
  /* zwischen den Säulen läuft er unten entlang */const a=[[[[-90,C.base]],PALE]];S.forEach(([p,c])=>{const e=p[p.length-1],x=Math.max(...p.map(q=>q[0]))+10;a.push([[[p[0][0]-8,C.base]],PALE],[p,c],[[[x,e[1]],[x,C.base]],PALE])});a.push([[[2010,C.base]],PALE]);
  return{pieces:a,labels:valLabels(st,C,i=>C.base-C.V[i]/C.mx*C.H)}},
/* n Kreise, hl davon ausgekritzelt: „zwei von drei“ */
discs(st,A){const n=st.n||3,H=Array.isArray(st.hl)?new Set(st.hl):new Set(Array.from({length:st.hl||0},(_,i)=>i)),rows=n>5?2:1,cl=Math.ceil(n/rows),sp=Math.min(A[2]/cl,A[3]/rows),r=sp*.41,on=col(st.color,'accent'),off=col(st.off,'soft'),x0=A[0]+(A[2]-sp*(cl-1))/2,y0=A[1]+A[3]/2-(rows-1)*sp/2,a=[[[[-90,y0]],PALE]];
  for(let i=0;i<n;i++){const row=Math.floor(i/cl),back=row%2,j=i%cl,x=x0+(back?cl-1-j:j)*sp,y=y0+row*sp;if(back&&!j)a.push([[[x+r+30,y-sp],[x+r+30,y]],PALE]);let P=K.disc(x,y,r,H.has(i),Math.max(8,r*.1),7+i);if(back)P=P.map(([u,v])=>[2*x-u,v]);if(i&&!(back&&!j))a.push([[[x-(back?-1:1)*(r+12),y]],PALE]);a.push([P,H.has(i)?on:off])}
  const yl=y0+(rows-1)*sp;a.push([[[rows>1?x0-r-30:x0+(cl-1)*sp+r+20,yl]],PALE]);if(rows>1)a.push([[[x0-r-30,yl+r+40]],PALE],[[[2010,yl+r+40]],PALE]);else a.push([[[2010,yl]],PALE]);return{pieces:a}},
/* eine Zacke pro Jahr, wichtige hoch und farbig */
spikes(st,A){const n=st.n||20,H=new Set([].concat(st.hl??[]).map(i=>i<0?n+i:i)),sp=A[2]/Math.max(1,n-1),y=st.y??A[1]+A[3]*.72,on=col(st.color,'accent'),off=col(st.off,'soft'),b=Math.min(9,sp*.3),hi=Math.min(A[3]*.55,240),a=[[[[-90,y]],PALE],[[[A[0]-30,y]],PALE]];
  for(let i=0;i<n;i++){const x=A[0]+i*sp,z=H.has(i)?hi:hi*.24;a.push([[[x-b,y],[x,y-z],[x+b,y]],H.has(i)?on:off])}a.push([[[A[0]+A[2]+30,y]],PALE],[[[2010,y]],PALE]);const e=st.ends;
  return{pieces:a,labels:e?[lab('e'+e[0],e[0],A[0],y+24,200,{fs:34,on:H.has(0)}),lab('e'+e[1],e[1],A[0]+A[2],y+24,200,{fs:34,on:H.has(n-1)})]:[]}},
/* Zahl in einem Zug: 0–9 ? % . + - */
digits(st,A){const t=String(st.text),w=K.glyphWidth(t,1),s=Math.min(A[2]/w,A[3]/165),x=A[0]+(A[2]-w*s)/2,y=A[1]+(A[3]-160*s)/2,c=col(st.color,'accent');return{pieces:chain(K.glyphs(t,x,y,s).map(g=>[g,c]),y+150*s)}},
/* Umriss eines Landes mit Knoten an der ersten Marke */
map(st,A){const G=K.geo(outline(st),...A),c=col(st.color,'accent'),w=G.pg.reduce((m,p,n)=>p[1]>G.pg[m][1]?n:m,0),loop=[...G.pg.slice(w),...G.pg.slice(0,w+1)],M=(st.marks||[]).map(m=>({...m,p:G.at(m.at[0],m.at[1])})),S=[[loop,c]];M.forEach(({p})=>S.push([[[p[0]-18,p[1]],...K.arc(p[0],p[1],18,18,Math.PI,5*Math.PI,60)],c]));if(M.length)S.push([[loop[0]],c]);
  return{pieces:chain(S,loop[0][1]),labels:M.filter(m=>m.label).map(m=>lab('m'+m.label,m.label,m.p[0]+34,m.p[1]-22,420,{al:'l',fs:36,on:true,halo:true}))}},
/* Anteil als Ring, value in Prozent */
ring(st,A){const v=K.clamp((st.value??50)/(st.max||100)),R=Math.min(A[2],A[3])/2-20,cx=A[0]+A[2]/2,cy=A[1]+A[3]/2,a0=-Math.PI/2,a1=a0+v*TAU,on=col(st.color,'accent'),fs=fitT(num(st.value??50,{suf:' %',...st}),R*1.35,170,50);
  /* Der Faden kommt unten an, läuft links hoch, zeichnet ab oben den Wert und geht unten wieder hinaus */
  return{pieces:[[[[-90,cy+R]],PALE],[K.arc(cx,cy,R,R,Math.PI/2,Math.PI*1.5,60),PALE],[K.arc(cx,cy,R,R,a0,a1,90),on],[K.arc(cx,cy,R,R,a1,Math.PI/2,60),v<.5?PALE:on],[[[2010,cy+R]],PALE]],labels:st.label===false?[]:[lab('ring',num(st.value??50,{suf:' %',...st}),cx,cy-fs*.62,R*1.8,{fs,kind:'v',num:st.value??50})]}},
/* Waage aus einem Zug. tilt -1 (links schwerer) bis 1 (rechts schwerer), labels: [links, rechts] */
scale(st,A){const cx=A[0]+A[2]/2,W=Math.min(A[2]*.38,360),H=Math.min(A[3]*.82,560),top=A[1]+(A[3]-H)/2+30,bot=top+H-30,t=K.clamp(st.tilt??0,-1,1)*.24,dx=W*Math.cos(t),dy=W*Math.sin(t),pw=W*.42,ln=H*.36,c=col(st.color,'accent'),
  pan=(x,y)=>[[x,y],[x-pw,y+ln],...K.arc(x,y+ln,pw,pw*.42,Math.PI,0,24),[x,y]],l=[cx-dx,top-dy],r=[cx+dx,top+dy],L=st.labels||[],f=nameFs(L.length?L:[''],pw*2.3,40);
  return{pieces:chain([[[[cx-W*.3,bot],[cx,bot],[cx,top],...pan(...l),...pan(...r),[cx,top],[cx,bot],[cx+W*.3,bot]],c]],bot),labels:[L[0]&&lab('w'+L[0],L[0],l[0],l[1]+ln+pw*.42+22,pw*2.5,{fs:f,on:t<0}),L[1]&&lab('w'+L[1],L[1],r[0],r[1]+ln+pw*.42+22,pw*2.5,{fs:f,on:t>0})].filter(Boolean)}},
/* eine Schlaufe im sonst ruhigen Faden: die offene Frage */
knot(st,A){const y=st.y??A[1]+A[3]*.7,x=st.x??A[0]+A[2]*.75,b=st.r??85;return{pieces:chain([[K.curl(x,y,b*.28,b),col(st.color,'accent')]],y)}},
frame(st,A){const[x,y,w,h]=A;return{pieces:chain([[[[x,y+h],[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col(st.color,'accent')]],y+h)}},
/* Herzschlag: n Ausschläge */
pulse(st,A){const n=st.n||3,y=st.y??A[1]+A[3]*.6,h=Math.min(A[3]*.5,260),w=A[2]/n,P=[[A[0],y]];for(let i=0;i<n;i++){const x=A[0]+w*(i+.5),q=Math.min(w*.4,150);P.push([x-q,y],[x-q*.62,y-h*.13],[x-q*.4,y],[x-q*.22,y+h*.12],[x,y-h],[x+q*.2,y+h*.32],[x+q*.38,y],[x+q*.66,y-h*.2],[x+q,y])}P.push([A[0]+A[2],y]);return{pieces:chain([[P,col(st.color,'accent')]],y)}},
/* Treppe: values oder n Stufen, hl = Stufe, bis zu der er farbig ist */
steps(st,A){const L=st.labels||[],n=L.length||st.n||3,w=A[2]/n,on=col(st.color,'accent'),off=col(st.off,'soft'),H=st.hl??n-1,f=nameFs(L.length?L:[''],w*.86,40),y0=A[1]+A[3]*.86,dy=(A[3]*.86-f*2.6-10)/Math.max(1,n-1)||0,a=[[[[-90,y0]],PALE]],Y=i=>y0-i*dy;
  for(let i=0;i<n;i++)a.push([[...(i?[]:[[A[0],y0]]),[A[0]+i*w,Y(i)],[A[0]+(i+1)*w,Y(i)]],i<=H?on:off]);a.push([[[A[0]+A[2],Y(n-1)]],PALE],[[[2010,Y(n-1)]],PALE]);return{pieces:a,labels:L.map((t,i)=>lab('s'+t,t,A[0]+(i+.5)*w,Y(i)-f*(t.length*f*.56>w*.86?2.65:1.5),w*.9,{fs:f,on:i===H}))}},
/* Zeitstrahl: items [{"t": "1517", "text": "Thesen"}], hl = Station, an der man gerade steht. Bis dahin ist der Faden farbig */
timeline(st,A){const I=(st.items||[]).map(q=>typeof q==='object'?q:{t:q}),n=I.length||1,y=st.y??A[1]+A[3]*.5,h=st.hl??n-1,on=col(st.color,'accent'),off=col(st.off,'soft'),w=A[2]/n,a=[[[[-90,y]],h>=0?on:PALE]],f=nameFs(I.map(q=>q.t),w*.9,60),g=nameFs(I.map(q=>q.text||q.sub||''),w*.88,34);
  I.forEach((q,i)=>{const x=A[0]+(i+.5)*w,r=i===h?30:11,P=[[x-r,y],...K.arc(x,y,r,r,Math.PI,(i===h?5:7)*Math.PI,70),...K.arc(x,y,r,r,Math.PI,TAU,16)];a.push([P,i<=h?on:off]);if(i<n-1)a.push([[[x+w*.5,y]],i<h?on:off])});a.push([[[A[0]+(n-.5)*w+44,y]],PALE],[[[2010,y]],PALE]);
  return{pieces:a,labels:I.flatMap((q,i)=>[lab('t'+q.t,q.t,A[0]+(i+.5)*w,y-50-f*1.15,w*.96,{fs:f,kind:'v',on:i===h,o:i>h?.45:1}),(q.text||q.sub)&&lab('x'+q.t,q.text||q.sub,A[0]+(i+.5)*w,y+52,w*.9,{fs:g,o:i===h?1:i>h?0:.5})]).filter(Boolean)}},
path(st,A){const c=col(st.color,'accent'),S=svgPieces(st.d,A);return{pieces:chain(S.map(p=>[p,c]),S[0][0][1],S[S.length-1].slice(-1)[0][1])}}};

/* =============================== Flächen =============================== */
const sliceLabels=(st,cx,cy,R)=>{const V=st.values||[],tot=V.reduce((a,b)=>a+b,0)||1,on=pick(st);let a=-Math.PI/2;return V.flatMap((v,i)=>{const m=a+v/tot*Math.PI;a+=v/tot*TAU;const x=cx+(R+34)*Math.cos(m),y=cy+(R+34)*Math.sin(m)+(Math.abs(Math.cos(m))>.15?Math.sin(m)*Math.abs(Math.sin(m))*40:0),r=Math.cos(m)>.15,l=Math.cos(m)<-.15,al=r?'l':l?'r':'c',nm=(st.labels||[])[i],up=Math.sin(m)<-.5&&!r&&!l;
  return[lab('v'+(nm||i),num(v,st),x,y-(up?96:nm?48:30),260,{al,fs:50,kind:'v',num:v,on:on(i)}),nm&&lab('n'+nm,nm,x,y+(up?-36:12),260,{al,fs:30})].filter(Boolean)})};
const SHAPES={
pie(st,A,c,hole){const m=Math.min(A[2]-(st.labels?300:0),A[3]-(st.labels?70:0)),R=m/2*(st.size||1),cx=A[0]+A[2]/2,cy=A[1]+A[3]/2,cf=colors(st),V=st.values||[1],P=pal();
  return{shapes:K.pieShapes(V,cx,cy,R,V.map((_,i)=>cf(i)),{inner:hole?R*.62:0}).map(s=>({...s,stroke:5,sc:P.bg})),labels:sliceLabels(st,cx,cy,R).concat(hole&&st.label?[lab('mid'+st.label,st.label,cx,cy-fitT(st.label,R,90,30)*.6,R*1.1,{fs:fitT(st.label,R,90,30),kind:'v'})]:[])}},
donut:(st,A,c)=>SHAPES.pie(st,A,c,true),
columns(st,A){const C=cols(st,A),cf=colors(st);C.unitX=A[0];C.unitY=A[1]-46;return{shapes:C.V.slice(0,st.show??C.m).map((v,i)=>{const h=Math.max(6,v/C.mx*C.H),w=Math.min(C.cw,240);return{key:'s'+i,pts:K.rect(C.cx(i)-w/2,C.base-h,w,h,st.radius??6),c:cf(i),stroke:0}}),labels:valLabels(st,C,i=>C.base-C.V[i]/C.mx*C.H)}},
/* Spuren: values als waagerechte Balken, oder n Spuren, von denen hl leuchten */
lanes(st,A){const V=st.values,n=V?V.length:st.n||3,gap=Math.min(34,A[3]/n*.3),h=Math.min(120,(A[3]-gap*(n-1))/n),y0=A[1]+(A[3]-(h+gap)*n+gap)/2,L=st.labels||[],lf=L.length?Math.min(h*.62,nameFs(L,A[2]*.3,44)):0,lw=L.length?Math.max(...L.map(t=>String(t).length))*lf*.58+30:0,vw=V?170:0,mx=V?Math.max(...V):1,H=V?null:Array.isArray(st.hl)?new Set(st.hl):new Set(Array.from({length:st.hl??n},(_,i)=>i)),cf=V?colors(st):i=>H.has(i)?col(st.color,'accent'):pal().off,on=V?pick(st):i=>H.has(i);
  return{shapes:Array.from({length:n},(_,i)=>{const w=V?Math.max(h,V[i]/mx*(A[2]-lw-vw)):A[2]-lw;return{key:'s'+i,pts:K.rect(A[0]+lw,y0+i*(h+gap),w,h,h/2),c:cf(i),stroke:0}}),
    labels:Array.from({length:n},(_,i)=>[L[i]&&lab('n'+L[i],L[i],A[0]+lw-24,y0+i*(h+gap)+h/2-lf*.62,lw,{al:'r',fs:lf,on:on(i)}),V&&lab('v'+(L[i]||i),num(V[i],st),A[0]+lw+Math.max(h,V[i]/mx*(A[2]-lw-vw))+20,y0+i*(h+gap)+h/2-Math.min(h*.7,54)*.6,240,{al:'l',fs:Math.min(h*.7,54),kind:'v',num:V[i],on:on(i)})].filter(Boolean)).flat()}},
/* Kreise: Fläche entspricht dem Wert */
circles(st,A){const V=st.values||[1],n=V.length,L=st.labels||[],mx=Math.max(...V),nf=nameFs(L.length?L:[''],A[2]/n*.9),free=A[3]-(L.length?nf*2.6:0),sum=V.reduce((a,v)=>a+Math.sqrt(v/mx),0),R=Math.min(free/2,(A[2]-40*(n-1))/2/sum),W=2*R*sum+40*(n-1),cy=A[1]+free/2,cf=colors(st),on=pick(st),P=pal();let x=A[0]+(A[2]-W)/2;const S=[],T=[];
  V.forEach((v,i)=>{const r=R*Math.sqrt(v/mx),cx=x+r;x+=2*r+40;const t=num(v,st),f=fitT(t,r*1.5,120,20),inside=f>=34,lum=c=>(c[0]*.3+c[1]*.59+c[2]*.11);S.push({key:'s'+i,pts:K.circle(cx,cy,r),c:cf(i),stroke:0});const q=K.rgb(cf(i));
    T.push(lab('v'+(L[i]||i),t,cx,inside?cy-f*.6:cy-r-62,inside?r*1.8:260,{fs:inside?f:46,kind:'v',num:v,on:on(i),col:inside?(Math.abs(lum(q)-lum(P.bg))>Math.abs(lum(q)-lum(P.ink))?'var(--bg)':'var(--ink)'):null}));if(L[i])T.push(lab('n'+L[i],L[i],cx,cy+R+24,Math.max(2*r+30,A[2]/n*.8),{fs:nf}))});return{shapes:S,labels:T}},
/* Stufen: jede höher als die vorige, hl = die Stufe, um die es geht */
steps(st,A){const L=st.labels||[],n=L.length||st.n||3,w=A[2]/n,H=st.hl??n-1,f=nameFs(L.length?L:[''],w*.84,38),h0=A[3]*.16,dh=(A[3]-f*2.8-h0)/Math.max(1,n-1),base=A[1]+A[3],hi=i=>h0+i*dh;
  return{shapes:Array.from({length:n},(_,i)=>({key:'s'+i,pts:K.rect(A[0]+i*w+6,base-hi(i),w-12,hi(i),4),c:i===H?col(st.color,'accent'):pal().off,stroke:0})),labels:L.map((t,i)=>lab('s'+t,t,A[0]+(i+.5)*w,base-hi(i)-f*(t.length*f*.56>w*.84?2.6:1.5),w*.9,{fs:f,on:i===H}))}},
/* gefüllte Kurve */
area(st,A){const V=st.values||[0,1],n=V.length,nf=nameFs(st.labels,A[2]/n*.95,32),h=A[3]-90-(st.labels?nf*2.4:0),y=A[1]+90,P=K.chart(V,A[0],y,A[2],h,st.min??0,st.max??Math.max(...V)),H=new Set([].concat(st.hl??n-1).map(i=>i<0?n+i:i)),c=col(st.color,'accent');
  return{shapes:[{key:'s0',pts:[...P,[A[0]+A[2],y+h],[A[0],y+h]],c,a:.9,stroke:0}],labels:(st.labels||[]).map((t,i)=>t&&lab('n'+t,t,P[i][0],y+h+22,A[2]/n*1.05,{fs:nf,al:i?i===n-1?'r':'c':'l',on:H.has(i)})).concat([...H].map(i=>lab('v'+i,num(V[i],st),P[i][0],P[i][1]-74,260,{fs:52,al:i?i===n-1?'r':'c':'l',kind:'v',num:V[i],on:true}))).filter(Boolean)}},
/* Länder als Flächen: countries: ["DE", "FR"], hl = welche leuchten */
map(st,A){const C=[].concat(st.countries||st.country||[]),R=st.outline?[st.outline]:C.map(ringOf),G=K.geo(R.flat(),...A),H=st.hl==='all'||st.hl==null?null:new Set([].concat(st.hl).map(v=>typeof v==='number'?v:C.indexOf(v))),P=pal(),M=(st.marks||[]).map(m=>({...m,p:G.at(m.at[0],m.at[1])}));
  return{shapes:R.map((r,i)=>({key:'s'+i,pts:r.map(p=>G.at(p[0],p[1])),c:!H||H.has(i)?col(st.color,'accent'):P.off,stroke:3,sc:P.bg})).concat(M.map((m,i)=>({key:'m'+i,pts:K.circle(m.p[0],m.p[1],13),c:P.ink,stroke:4,sc:P.bg}))),labels:M.filter(m=>m.label).map(m=>lab('m'+m.label,m.label,m.p[0]+26,m.p[1]-22,420,{al:'l',fs:36,halo:true}))}},
blob(st,A){const r=Math.min(A[2],A[3])/2*(st.size||.9);return{shapes:[{key:'s0',pts:K.blob(A[0]+A[2]/2,A[1]+A[3]/2,r,st.seed??3,.14),c:col(st.color,'accent'),stroke:0}]}},
one(st,A){const r=(st.r??120)*(st.size||1);return{shapes:[{key:'s0',pts:K.circle(A[0]+A[2]/2,A[1]+A[3]/2,r),c:col(st.color,'accent'),stroke:0}]}},
rest:()=>({shapes:[]}),off:()=>({shapes:[]})};

/* ---------- Zustand bauen ----------
   groups: mehrere Formen nebeneinander (Klick-Technik „daneben aufbauen“), focus = welche davon im Licht steht, die anderen treten zurück */
/* Zustand des nächsten Klicks: Was der Eintrag nicht nennt, bleibt. Eine neue Form löst "groups" ab, und Angaben, die dort etwas anderes bedeuten, fallen weg */
const FAM={grid:1,ring:1,bar:1,zoom:1,row:1,stacks:2,groups:2,bars:2,chart:2,pie:2,donut:2,columns:2,circles:2};
const next=(c,q)=>{const o=Object.assign({},c);if(q.form&&q.form!==c.form){if(!q.groups)delete o.groups;['x','y','r','w','cols','rows','size','show'].forEach(k=>delete o[k]);if((FAM[q.form]||q.form)!==(FAM[c.form]||c.form))['n','hl','order'].forEach(k=>delete o[k])}return Object.assign(o,q)};
const KINDS={dots:DOTS,line:LINE,shapes:SHAPES};
function build(kind,st,ctx){const F=KINDS[kind];
  if(st.groups){const m=st.groups.length,B0=area(st.place,ctx.def),hT=st.groups.some(g=>g.title)?74:0,cw=B0[2]/Math.max(1,m),seats=st.groups.map((_,i)=>[B0[0]+i*cw+(m>1?24:0),B0[1]+hT,cw-(m>1?48:0),B0[3]-hT]),half=i=>[B0[0]+i*B0[2]/2+24,B0[1]+hT,B0[2]/2-48,B0[3]-hT],out={units:[],shapes:[],lines:[],labels:[]},P=pal();if(kind==='line')throw new Error('Die Linie ist ein einziger Faden: "groups" gibt es nur für dots und shapes');
    st.groups.forEach((g,i)=>{const pg=ctx.prev&&ctx.prev.groups&&ctx.prev.groups[i],q={...st,groups:undefined,focus:undefined,...g,place:undefined},A=g.place==='a'||g.place==='b'?half(g.place==='a'?0:1):g.place!=null?area(g.place):seats[i],r=build(kind,q,{...ctx,prev:pg?{...ctx.prev,groups:undefined,...pg}:null,def:A}),dim=st.focus!=null&&![].concat(st.focus).includes(i),us=typeof r.units==='function'?r.units():r.units||[],n0=out.units.length;
      /* Stand die Gruppe schon beim letzten Klick da, leuchtet sie nicht noch einmal auf */const still=!!pg&&JSON.stringify(pg)===JSON.stringify(g);
      us.forEach(u=>{u=Object.assign({},u,{id:undefined});if(u.q){u.q={...u.q};if(still){u.q.still=true;u.q.rain=null}}if(dim){u.c=K.mix(u.c,P.bg,.72);if(u.q&&u.q.c)u.q.c=K.mix(u.q.c,P.bg,.72)}out.units.push(u)});
      (r.lines||[]).forEach(([a,b,c])=>out.lines.push([a+n0,b+n0,c]));(r.shapes||[]).forEach(s=>out.shapes.push({...s,key:'g'+i+s.key,c:dim?K.mix(s.c,P.bg,.72):s.c}));
      (r.labels||[]).concat(g.title?[(fs=>lab('T'+g.title,g.title,A[0]+A[2]/2,A[1]-18-fs,A[2],{fs,kind:'v',on:true}))(fitT(g.title,A[2],56,32,1))]:[]).forEach(l=>out.labels.push({...l,key:i+l.key,o:dim?.3:l.o}))});return out}
  if(!F[st.form])throw new Error(`Unbekannte Form "${st.form}" für "${kind}". Vorhanden: ${Object.keys(F).join(', ')}`);
  const r=F[st.form](st,area(st.place,ctx.def),ctx);if(kind==='line'&&r.pieces)r.pieces=under(r.pieces,area(st.place,ctx.def));if(st.caption)(r.labels=r.labels||[]).push((A=>lab('C'+st.caption,st.caption,A[0]+A[2]/2,A[1]+A[3]+14,A[2],{fs:32}))(area(st.place,ctx.def)));return r}
return{build,next,dyn,col,pal,area,AREA,countOf,num,KINDS,rest:{dots:{form:'rest'},line:{form:'flat'},shapes:{form:'rest'}}}})();
