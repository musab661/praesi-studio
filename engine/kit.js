/* ===== Baukasten K: Farben, Formen, Diagramm-Bausteine und Bewegung für jede Präsentation =====
   Alles hier ist themenunabhängig. Eine Präsentation (engine/decks/NAME.js) kombiniert nur diese Bausteine.
   Koordinaten: Bühne 1920 × 1080, x nach rechts, y nach unten.
   Zwei Arten von Formen:
   - Einheiten (für Ebenen vom Typ "dots"): Listen von {x, y, r oder r0, c, a, wt, ...}
       r  = fester Radius, r0 = Radius eines Teilchens (Einheit wächst mit der Zahl ihrer Teilchen),
       c  = Farbe ('#hex' oder [r,g,b]), a = Deckkraft 0..1, wt = Gewicht (wie viele Teilchen sie bekommt),
       eigene Felder (z. B. rk, i) sind erlaubt und landen in dyn().
   - Pfade (für Ebenen vom Typ "thread"): Listen von [x, y]; eine Folie liefert Stücke [Pfad, Farbe].
   - Flächen (für Ebenen vom Typ "shapes"): Listen von {key, pts, c, a, stroke, sc, open, from}
       pts = Umriss als Liste von [x, y] (z. B. K.rect, K.pie, K.ngon, K.blob, K.geo(...).pg),
       key = Name: gleicher key auf der nächsten Folie = dieselbe Fläche verwandelt sich,
       from = key der Fläche, aus der eine neue Fläche herauswächst (sonst die nächstgelegene),
       open = true: offene Linie statt Fläche (z. B. Kurve eines Diagramms), stroke = Linienbreite. */
const K=(()=>{
const TAU=Math.PI*2;
/* ---- Farben ---- */
const rgb=h=>{if(Array.isArray(h))return h;h=String(h).replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const css=(c,a)=>{c=rgb(c);return a===undefined||a>=1?`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`:`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`};
/* ---- Zahlen und Zufall (immer mit festem Startwert, damit jede Vorführung gleich aussieht) ---- */
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
/* Bézier-Zeitkurve wie in CSS (cubic-bezier), für Bewegungen, die Bild für Bild gerechnet werden */
const bez=(a,b,c,d)=>{const X=t=>3*a*t*(1-t)*(1-t)+3*c*t*t*(1-t)+t*t*t,Y=t=>3*b*t*(1-t)*(1-t)+3*d*t*t*(1-t)+t*t*t;return x=>{if(x<=0)return 0;if(x>=1)return 1;let l=0,h=1,t=x;for(let i=0;i<22;i++){const q=X(t);if(Math.abs(q-x)<2e-5)break;if(q<x)l=t;else h=t;t=(l+h)/2}return Y(t)}};
const eio=x=>x<=0?0:x>=1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eout=x=>1-Math.pow(1-clamp(x),3);
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* zufällige, aber feste Reihenfolge 0..n-1 (z. B. welche Punkte nacheinander aufleuchten) */
function rank(n,seed){const r=rng(seed),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}const o=new Array(n);a.forEach((v,i)=>o[v]=i);return o}
/* kurzer Ausschlag (z. B. Punkt pulsiert einmal, wenn er die Farbe wechselt) */
const pulse=(t,len,amt)=>t>0&&t<len?amt*Math.sin(Math.PI*t/len):0;
/* nach Zeit t umschalten, weich über d Sekunden: 0 → 1 */
const after=(t,at,d=.6)=>eio(clamp((t-at)/d));

/* ---- Geometrie ---- */
function inPoly(x,y,pg){let c=false;for(let i=0,j=pg.length-1;i<pg.length;j=i++){const[xi,yi]=pg[i],[xj,yj]=pg[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
/* Umriss aus [Längengrad, Breitengrad] in eine Box einpassen (z. B. Land, Bundesland). align: 'center' | 'left' | 'right'
   liefert {pg: Umriss, at(lon,lat): Punkt auf der Bühne, x, y, w, h} */
function geo(lonlat,bx,by,bw,bh,align='center'){const lat0=lonlat.reduce((s,p)=>s+p[1],0)/lonlat.length,k=Math.cos(lat0*Math.PI/180),raw=lonlat.map(([lo,la])=>[lo*k,-la]);
  const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,s=Math.min(bw/w,bh/h);
  const ox=align==='right'?bx+bw-w*s:align==='left'?bx:bx+(bw-w*s)/2,oy=by+(bh-h*s)/2,at=(lo,la)=>[ox+(lo*k-x0)*s,oy+(-la-y0)*s];
  return{pg:raw.map(([x,y])=>[ox+(x-x0)*s,oy+(y-y0)*s]),at,x:ox,y:oy,w:w*s,h:h*s}}
/* genau n Punkte gleichmäßig (Wabenraster) in einem Umriss verteilen */
function fill(pg,n){const xs=pg.map(p=>p[0]),ys=pg.map(p=>p[1]),X=Math.min(...xs),Y=Math.min(...ys),W=Math.max(...xs)-X,H=Math.max(...ys)-Y;let sp=Math.sqrt(W*H/n)*1.3,pts=[];
  while(sp>2){pts=[];for(let y=Y+sp/2;y<Y+H;y+=sp*.87)for(let x=X+(((y-Y)/(sp*.87)|0)%2?sp/2:0)+sp/4;x<X+W;x+=sp)if(inPoly(x,y,pg))pts.push([x,y]);if(pts.length>=n)break;sp*=.97}return pts.slice(0,n)}
/* Punkte, die einen Text bilden (Text als Punktwolke) */
function textPts(txt,size,cx,cy,max,font){const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');g.fillStyle='#000';g.font=`${font||'400'} ${size}px Display`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,cx,cy);
  const d=g.getImageData(0,0,1920,1080).data;let sp=6,pts;do{pts=[];for(let y=0;y<1080;y+=sp)for(let x=(y/sp|0)%2?sp/2:0;x<1920;x+=sp)if(d[(y*1920+(x|0))*4+3]>140)pts.push([x,y]);sp++}while(pts.length>max);return pts}
/* Pfad gleichmäßig auf n Punkte verteilen */
function resample(P,n){const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const tot=L[L.length-1]||1,out=[];let j=0;
  for(let i=0;i<n;i++){const s=i/(n-1)*tot;while(j<P.length-2&&L[j+1]<s)j++;const seg=L[j+1]-L[j]||1,t=clamp((s-L[j])/seg);out.push([P[j][0]+(P[j+1][0]-P[j][0])*t,P[j][1]+(P[j+1][1]-P[j][1])*t])}return out}

/* ---- Einheiten (für "dots"-Ebenen) ---- */
/* Raster: n Einheiten, cols Spalten, Abstand sp, links oben x,y. f(u) darf jede Einheit anpassen (Farbe, Felder) */
const grid=(n,x,y,cols,sp,r,f)=>Array.from({length:n},(_,i)=>{const u={x:x+(i%cols)*sp,y:y+Math.floor(i/cols)*sp,r,i};return f?f(u)||u:u});
/* Säule von unten nach oben gestapelt (Balkendiagramm aus Einheiten), Mitte cx, Grundlinie base */
const stack=(n,cx,base,cols,sp,r,c)=>Array.from({length:n},(_,k)=>({x:cx-(cols-1)*sp/2+(k%cols)*sp,y:base-Math.floor(k/cols)*sp,r,c,row:Math.floor(k/cols),i:k}));
/* Kreis aus n Einheiten (z. B. Anteil als Ring), Start oben, im Uhrzeigersinn */
const ringOf=(n,cx,cy,R,r,f)=>Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i/n*TAU,u={x:cx+R*Math.cos(a),y:cy+R*Math.sin(a),r,i};return f?f(u)||u:u});
/* Einheiten entlang eines Pfads */
const along=(P,n,r,c)=>resample(P,n).map(([x,y],i)=>({x,y,r,c,i}));
/* Einheiten auf einen Umriss verteilt (Karte aus Punkten) */
const inside=(pg,n,r,c)=>fill(pg,n).map(([x,y],i)=>({x,y,r,c,i}));
/* Balkendiagramm aus Einheiten: values in gleichen Einheiten, je Einheit eine Zahl unit (z. B. 1 Punkt = 1 Mio.) */
function bars(values,unit,x0,base,gap,cols,sp,r,colors){let x=x0;const out=[];values.forEach((v,j)=>{const n=Math.max(1,Math.round(v/unit)),w=(cols-1)*sp;out.push(...stack(n,x+w/2,base,cols,sp,r,colors[j%colors.length]).map(u=>({...u,bar:j})));x+=w+gap});return out}

/* ---- Pfade (für "thread"-Ebenen) ---- */
const arc=(cx,cy,rx,ry,a0,a1,n=40)=>Array.from({length:n+1},(_,k)=>{const a=a0+(a1-a0)*k/n;return[cx+rx*Math.cos(a),cy+ry*Math.sin(a)]});
const circle=(cx,cy,r)=>arc(cx,cy,r,r,Math.PI,3*Math.PI,48);
const wave=(x0,x1,y,amp=20,len=1400,ph=0)=>{const P=[];for(let x=x0;x<=x1;x+=16)P.push([x,y+amp*Math.sin(x/len*TAU+ph)]);return P};
/* Kritzel-Füllung Zeile für Zeile, wie von Hand; width(y) darf [links, rechts] je Zeile liefern */
function scribble(x0,x1,yb,yt,sp=11,seed=1,width){const r=rng(seed),p=[];let left=true;for(let y=yb;y>=yt;y-=sp){const[a,b]=width?width(y):[x0,x1];p.push([left?a+r()*6:b-r()*6,y+(r()-.5)*3]);left=!left}return p}
const circleFill=(cx,cy,r,sp,seed)=>scribble(0,0,cy+r-sp*.6,cy-r+sp*.6,sp,seed,y=>{const h=Math.sqrt(Math.max(0,r*r-(y-cy)*(y-cy)))*.9;return[cx-h,cx+h]});
/* Kreis aus dem Faden: links hinein, einmal herum, optional ausgekritzelt, rechts hinaus (läuft nie quer durch) */
const disc=(cx,cy,r,filled,sp=11,seed=1)=>filled?[...circle(cx,cy,r),...circleFill(cx,cy,r,sp,seed),...arc(cx,cy,r,r,Math.PI*1.5,TAU,12)]:[...circle(cx,cy,r),...arc(cx,cy,r,r,Math.PI,TAU,24)];
/* Rechteck aus dem Faden, optional ausgekritzelt (Balken) */
const box=(x0,y0,x1,y1,filled,sp=11,seed=1)=>filled?[[x0,y1],...scribble(x0,x1,y1,y0,sp,seed),[x1,y0],[x1,y1]]:[[x0,y1],[x0,y0],[x1,y0],[x1,y1]];
/* Schlaufe im Faden (wie ein Knoten) */
const curl=(cx,cy,a=24,b=85)=>Array.from({length:61},(_,k)=>{const t=k/60*TAU;return[cx+a*(t-Math.PI)+b*Math.sin(t),cy-b*(1-Math.cos(t))]});
/* Liniendiagramm: Werte in eine Box (x, y, w, h); lo/hi optional */
function chart(values,x,y,w,h,lo,hi){lo=lo??Math.min(...values);hi=hi??Math.max(...values);return values.map((v,i)=>[x+i/(values.length-1)*w,y+h-(v-lo)/((hi-lo)||1)*h])}
/* Ziffern und Zeichen in einem Zug (Raster 100 × 160, Grundlinie bei 155) */
const G={
  '0':()=>arc(50,80,42,76,Math.PI/2,Math.PI*2.5,40),
  '1':()=>[[28,42],[60,6],[60,155]],
  '2':()=>[...arc(50,50,40,40,Math.PI*1.05,Math.PI*2.18,26),[12,155],[94,155]],
  '3':()=>[...arc(48,42,36,36,Math.PI*1.15,Math.PI*2.5,22),...arc(48,116,40,40,-Math.PI/2,Math.PI*.85,22)],
  '4':()=>[[72,155],[72,6],[8,112],[96,112]],
  '5':()=>[[88,8],[24,8],[18,74],...arc(50,108,42,46,-Math.PI*.75,Math.PI*.8,24)],
  '6':()=>[...arc(62,100,50,92,-1.25,-Math.PI,14),...arc(52,115,40,40,Math.PI,3*Math.PI,30)],
  '7':()=>[[10,8],[92,8],[38,155]],
  '8':()=>[...arc(50,116,41,40,Math.PI/2,Math.PI*1.5,18),...arc(50,42,33,34,Math.PI/2,Math.PI/2-TAU,30),...arc(50,116,41,40,Math.PI*1.5,Math.PI*2.5,18)],
  '9':()=>[...arc(48,46,38,40,0,TAU,30),[86,90],[78,128],[60,150],[38,155]],
  '?':()=>[...arc(50,48,38,38,Math.PI*1.1,Math.PI*2.25,24),[52,92],[50,118],...arc(50,148,7,7,-Math.PI/2,Math.PI*1.5,12)],
  '%':()=>[...arc(26,32,18,24,Math.PI/2,Math.PI*2.5,20),[88,6],[12,155],...arc(74,128,18,24,-Math.PI/2,Math.PI*1.5,20)],
  '.':()=>arc(50,148,7,7,Math.PI/2,Math.PI*2.5,12),
  ',':()=>[...arc(50,146,7,7,Math.PI/2,Math.PI*2.5,12),[58,156],[46,184]],
  '-':()=>[[14,90],[86,90]],
  '+':()=>[[10,90],[90,90],[50,90],[50,50],[50,130]]};
const ADV={'1':86,'.':60,',':60,'-':104};
/* Zeichenkette in einem Zug: liefert eine Liste von Pfaden (ein Pfad je Zeichen), links oben x,y, Maßstab s */
function glyphs(txt,x,y,s=1){const out=[];let gx=x;[...txt].forEach(ch=>{if(ch===' '){gx+=70*s;return}const f=G[ch];if(f)out.push(f().map(([a,b])=>[gx+a*s,y+b*s]));gx+=(ADV[ch]||118)*s});return out}
const glyphWidth=(txt,s=1)=>[...txt].reduce((w,ch)=>w+(ch===' '?70:ADV[ch]||118)*s,0)-18*s;

/* ---- Bewegung ---- */
/* leises, gemeinsames Treiben (wie auf Wasser), benachbarte Punkte bewegen sich ähnlich */
/* ---- Umrisse für Flächen (Ebenen vom Typ "shapes") ---- */
const rect=(x,y,w,h,r=0)=>{if(!r)return[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];r=Math.min(r,w/2,h/2);
  return[...arc(x+w-r,y+r,r,r,-Math.PI/2,0,8),...arc(x+w-r,y+h-r,r,r,0,Math.PI/2,8),...arc(x+r,y+h-r,r,r,Math.PI/2,Math.PI,8),...arc(x+r,y+r,r,r,Math.PI,Math.PI*1.5,8)]};
const pie=(cx,cy,r,a0,a1,r0=0)=>{const n=Math.max(6,Math.ceil(Math.abs(a1-a0)*24)),A=arc(cx,cy,r,r,a0,a1,n);return r0>0?[...A,...arc(cx,cy,r0,r0,a1,a0,n)]:[[cx,cy],...A]};
const ngon=(n,cx,cy,r,rot=-Math.PI/2)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(rot+i/n*TAU),cy+r*Math.sin(rot+i/n*TAU)]);
const star=(cx,cy,r1,r2,n=5)=>Array.from({length:2*n},(_,i)=>{const a=-Math.PI/2+i/(2*n)*TAU,r=i%2?r2:r1;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
const blob=(cx,cy,r,seed=1,amp=.16)=>{const q=rng(seed),p1=q()*TAU,p2=q()*TAU,p3=q()*TAU;return Array.from({length:90},(_,i)=>{const a=i/90*TAU,k=1+amp*(.55*Math.sin(2*a+p1)+.3*Math.sin(3*a+p2)+.15*Math.sin(5*a+p3));return[cx+r*k*Math.cos(a),cy+r*k*Math.sin(a)]})};
const move=(pts,dx,dy,s=1,cx=0,cy=0)=>pts.map(([x,y])=>[cx+(x-cx)*s+dx,cy+(y-cy)*s+dy]);
/* Diagramme als Flächen: gleiche keys in pieShapes und barShapes, dann verwandelt sich die Torte in Balken */
function pieShapes(values,cx,cy,r,colors,o={}){const tot=values.reduce((a,b)=>a+b,0)||1;let a=o.start??-Math.PI/2;
  return values.map((v,i)=>{const a1=a+v/tot*TAU,s={key:o.keys?o.keys[i]:'s'+i,pts:pie(cx,cy,r,a,a1,o.inner||0),c:colors[i%colors.length]};a=a1;return s})}
function barShapes(values,x,base,w,gap,maxH,colors,o={}){const mx=o.max??Math.max(...values);
  return values.map((v,i)=>{const h=Math.max(2,v/mx*maxH);return o.horizontal?{key:o.keys?o.keys[i]:'s'+i,pts:rect(x,base+i*(w+gap),h,w,o.radius||0),c:colors[i%colors.length]}
    :{key:o.keys?o.keys[i]:'s'+i,pts:rect(x+i*(w+gap),base-h,w,h,o.radius||0),c:colors[i%colors.length]}})}
/* Listen, die sich zwischen zwei Folien ändern (Orte, Bögen): Neues blendet ein, Wegfallendes aus. mem = Gedächtnis des Objekts, liefert [[Eintrag, Sichtbarkeit], …] */
const fadeList=(mem,name,list,dt,now)=>{const M=mem['_'+name]||(mem['_'+name]=new Map()),keys=new Set();(list||[]).forEach(v=>{if(!v)return;const k=JSON.stringify(v);keys.add(k);if(!M.has(k))M.set(k,{v,a:now?1:0})});
  for(const[k,q]of[...M]){const on=keys.has(k);q.a=now?+on:clamp(q.a+(on?1:-1)*(dt||0)/.45);if(!on&&q.a<=0)M.delete(k)}return[...M.values()].map(q=>[q.v,q.a*q.a*(3-2*q.a)])};
/* Verlauf füllen, der weich von Deckkraft a (bei p0) auf b (bei p1) läuft, ohne Knick am Anfang und Ende */
const soft=(gr,c,a,b=0,p0=0,p1=1)=>{for(let i=0;i<=10;i++){const t=i/10;gr.addColorStop(p0+(p1-p0)*t,css(c,a+(b-a)*t*t*(3-2*t)))}return gr};
/* Weicher Lichtschein oder Schatten ohne Ringe: glatte Kurve, die am Rand mit Steigung 0 ausläuft, dazu ein kaum sichtbares Korn gegen Stufen.
   Bildschirme kennen je Farbe nur 256 Stufen: Ein zarter Verlauf über 1000 Pixel zeigt sonst breite Ringe. Das Korn (etwa 1 Stufe) löst ihre Kanten auf.
   c = Farbe, a = Deckkraft in der Mitte, p = Form (1 breit, größer = enger). Einmal gerechnet, danach nur noch skaliert gezeichnet */
const GLOW=new Map();let gseed=1;const grain=()=>{gseed=(gseed*16807)%2147483647;const a=gseed/2147483647;gseed=(gseed*16807)%2147483647;return a+gseed/2147483647-1};
const glow=(g,x,y,r,c,a,p=1)=>{if(!(a>.002)||!(r>0))return;c=rgb(c).map(v=>v|0);const m=g.getTransform(),px=2*r*Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d)),N=px>700?1024:px>260?512:px>90?256:128,ab=[.06,.12,.25,.5,1].find(v=>a<=v)||1,key=N+'|'+c+'|'+ab+'|'+p.toFixed(2);let S=GLOW.get(key);
  if(!S){if(GLOW.size>24)GLOW.clear();S=document.createElement('canvas');S.width=S.height=N;const q=S.getContext('2d'),I=q.createImageData(N,N),D=I.data,n=1.4/ab;
    for(let j=0,i=0;j<N;j++)for(let k=0;k<N;k++,i+=4){const u=(k+.5)/N*2-1,v=(j+.5)/N*2-1,t=1-u*u-v*v;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];if(t<=0)continue;const f=255*Math.pow(t,2*p);D[i+3]=Math.max(0,f+grain()*n*Math.min(1,f/(2*n)))}
    q.putImageData(I,0,0);GLOW.set(key,S)}
  const o=g.globalAlpha;g.globalAlpha=o*a;g.drawImage(S,x-r,y-r,2*r,2*r);g.globalAlpha=o};
const drift=(T,x,y,a)=>{const q=x*.009+y*.012;return[Math.sin(T*.62+q)*a,Math.cos(T*.49+q*1.3)*a]};

return{TAU,rgb,mix,css,clamp,eio,eout,bez,fadeList,soft,glow,grain,rng,rank,pulse,after,inPoly,geo,fill,textPts,resample,rect,pie,ngon,star,blob,move,pieShapes,barShapes,
  grid,stack,ringOf,along,inside,bars,arc,circle,wave,scribble,circleFill,disc,box,curl,chart,glyphs,glyphWidth,drift};
})();
