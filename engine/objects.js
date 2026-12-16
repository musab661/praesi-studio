/* ===== Leitobjekte: ein Gegenstand zum Thema, der durch die ganze Präsentation bleibt und sich verwandelt =====
   Ebene {type:'object', obj:'helix'} im DECK; pro Folie ein Zustand (Wert oder k => {...}), z. B. {x, y, open, page}.
   Die Engine (coreP.js) gleitet mit Federn von Zustand zu Zustand: Zahlen, Zahlenlisten und Farben ('#hex') weich,
   alles andere springt in der Mitte der Bewegung um. Zusätzlich bekommt draw die laufende Zeit T für ruhige Dauerbewegung.
   Eigene Objekte: {type:'object', state:{…Startwerte}, draw(g, s, T, o){…}} mit denselben Regeln (siehe docs/ENGINE.md).
   Koordinaten: Bühne 1920 × 1080. Farben kommen in draw als [r,g,b] an (K.css(c, alpha) macht daraus CSS). */
const OBJ={};
/* ---- 3D-Hilfen ---- */
const O3=(()=>{const rad=d=>d*Math.PI/180;
  /* Kamera: kippt um die x-Achse (pitch, Grad: 0 = Fläche schaut nach vorn, 90 = liegt flach), dreht um die Hochachse (yaw)
     und in der Bildebene (roll). Liefert p(x, y, z) → [sx, sy, z, s] relativ zur Objektmitte; z zeigt zum Betrachter, s = Perspektive. */
  function cam(pitch,yaw,roll,f){const cp=Math.cos(rad(pitch)),sp=Math.sin(rad(pitch)),cy=Math.cos(rad(yaw||0)),sy=Math.sin(rad(yaw||0)),cr=Math.cos(rad(roll||0)),sr=Math.sin(rad(roll||0));f=f||2000;
    const rot=(x,y,z)=>{const y1=y*cp-z*sp,z1=y*sp+z*cp,x2=x*cy+z1*sy,z2=-x*sy+z1*cy;return[x2*cr-y1*sr,x2*sr+y1*cr,z2]};
    const p=(x,y,z)=>{const r=rot(x,y,z),s=f/(f-r[2]);return[r[0]*s,r[1]*s,r[2],s]};
    /* Zeigt eine Fläche (Normale n, Mittelpunkt c) zum Betrachter? */
    p.faces=(nx,ny,nz,cx,cy,cz)=>{const n=rot(nx,ny,nz),c=rot(cx,cy,cz);return n[0]*-c[0]+n[1]*-c[1]+n[2]*(f-c[2])>0};p.rot=rot;return p}
  /* Bild verzerrt auf eine Fläche legen: pt(u, v) gibt für u, v ∈ [0, 1] den Punkt auf der Bühne; nu × nv Zellen mit je eigener
     affiner Abbildung pro Dreieck (so entsteht Perspektive und Krümmung). ua..ub: welcher Streifen des Bildes (ub < ua = gespiegelt). */
  function warp(g,img,pt,nu,nv,ua=0,ub=1){const W=img.width,H=img.height,E=.7;
    /* je Zelle zwei Dreiecke: Ecken exakt (keine Zacken am Rand), Ausschnitt leicht vergrößert gegen feine Nähte */
    const tri=(P0,P1,P2,s0,s1,s2)=>{const d=(s1[0]-s0[0])*(s2[1]-s0[1])-(s2[0]-s0[0])*(s1[1]-s0[1]);if(Math.abs(d)<1e-9)return;
      const a=((P1[0]-P0[0])*(s2[1]-s0[1])-(P2[0]-P0[0])*(s1[1]-s0[1]))/d,c=((P2[0]-P0[0])*(s1[0]-s0[0])-(P1[0]-P0[0])*(s2[0]-s0[0]))/d,
        b=((P1[1]-P0[1])*(s2[1]-s0[1])-(P2[1]-P0[1])*(s1[1]-s0[1]))/d,dd=((P2[1]-P0[1])*(s1[0]-s0[0])-(P1[1]-P0[1])*(s2[0]-s0[0]))/d;
      if(!isFinite(a+b+c+dd))return;const cx=(P0[0]+P1[0]+P2[0])/3,cy=(P0[1]+P1[1]+P2[1])/3;
      g.save();g.beginPath();[P0,P1,P2].forEach((p,i)=>{const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1,x=p[0]+dx/l*E,y=p[1]+dy/l*E;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.clip();
      g.transform(a,b,c,dd,P0[0]-a*s0[0]-c*s0[1],P0[1]-b*s0[0]-dd*s0[1]);
      const xs=[s0[0],s1[0],s2[0]],ys=[s0[1],s1[1],s2[1]],x0=Math.max(0,Math.min(...xs)-2),y0=Math.max(0,Math.min(...ys)-2),x1=Math.min(W,Math.max(...xs)+2),y1=Math.min(H,Math.max(...ys)+2);
      if(x1>x0&&y1>y0)g.drawImage(img,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);g.restore()};
    for(let j=0;j<nu;j++)for(let i=0;i<nv;i++){const u0=j/nu,u1=(j+1)/nu,v0=i/nv,v1=(i+1)/nv,A=pt(u0,v0),B=pt(u1,v0),C=pt(u0,v1),D=pt(u1,v1);
      const t0=(ua+(ub-ua)*u0)*W,t1=(ua+(ub-ua)*u1)*W,r0=v0*H,r1=v1*H;tri(A,B,C,[t0,r0],[t1,r0],[t0,r1]);tri(B,D,C,[t1,r0],[t1,r1],[t0,r1])}}
  const poly=(g,P)=>{g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let n=1;n<P.length;n++)g.lineTo(P[n][0],P[n][1]);g.closePath()};
  const area=P=>{let A=0;for(let n=0;n<P.length;n++){const a=P[n],b=P[(n+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]}return A/2};
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(2,Math.round(w));c.height=Math.max(2,Math.round(h));return c};
  const smooth=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
  return{rad,cam,warp,poly,area,canvas,smooth}})();

/* ---- Weltkarte (nur in Präsentationen, die sie benutzen: Daten aus engine/assets/world.js) ----
   K.world('DEU') oder K.world('Deutschland') → {code, de, en, rings: [[lon, lat], …][], main: größter Ring}
   main passt direkt in K.geo(...) und in shapes (Länder-Umrisse aus echten Daten statt erfunden). */
let WD=null;
function worldData(){if(WD)return WD;WD={};if(typeof WORLD==='undefined')return WD;
  for(const k in WORLD){const[de,en,rs]=WORLD[k];const rings=rs.split(';').map(r=>{const v=r.split(',').map(Number),o=[];let x=v[0],y=v[1];o.push([x/10,y/10]);for(let i=2;i<v.length;i+=2){x+=v[i];y+=v[i+1];o.push([x/10,y/10])}return o});
    const pre=rings.map(R=>({lon:Float32Array.from(R,p=>p[0]*Math.PI/180),cl:Float32Array.from(R,p=>Math.cos(p[1]*Math.PI/180)),sl:Float32Array.from(R,p=>Math.sin(p[1]*Math.PI/180))}));
    let main=rings[0],best=0;rings.forEach(R=>{const A=Math.abs(O3.area(R));if(A>best){best=A;main=R}});WD[k]={code:k,de,en,rings,main,pre}}
  return WD}
K.world=name=>{const W=worldData(),q=String(name||'').toLowerCase();if(W[String(name).toUpperCase()])return W[String(name).toUpperCase()];
  for(const k in W)if(W[k].de.toLowerCase()===q||W[k].en.toLowerCase()===q)return W[k];
  throw new Error('K.world: Land nicht gefunden: '+name+(typeof WORLD==='undefined'?' (Weltkarte nicht eingebunden: in der Präsentation K.world oder obj:\'globe\' verwenden)':''))};

/* =============================== DNA-Doppelhelix =============================== */
/* Zwei Stränge, Basenpaare in vier Farben (A–T, G–C), dreht sich langsam. Kann sich öffnen (unzip, wie ein Reißverschluss von
   links), sich verdoppeln (rep: neue Stränge legen sich an, zwei Helices entstehen), einzelne Paare hervorheben (hl) und eine
   Mutation zeigen (mut). Mit der Kamera kann man bis an ein einzelnes Basenpaar heranfahren (labels zeigt dann die Buchstaben). */
OBJ.helix={dur:1.8,
state:{x:960,y:540,len:1400,r:110,ang:0,pitch:380,turn:0,spin:.4,w:13,unzip:0,rep:0,gap:1.6,hl:[0,1],mut:-1,bend:0,a:1,dim:.45,fade:.14,labels:0,seq:'',seed:3,
  c1:'#33467A',c2:'#4A64A8',cA:'#E07A5F',cT:'#E9B949',cG:'#5FA883',cC:'#6E9CD6',mutc:'#D6456A',bg:'#ffffff'},
ease:{turn:'eio',hl:'eio',unzip:'eio',rep:'eio'},
draw(g,s,T,o){const al=K.clamp(s.a);if(al<.01)return;
  const L=s.len,R=s.r,P=s.pitch,ph=2*Math.PI*s.turn+T*s.spin,GR=Math.PI*.78,ca=Math.cos(O3.rad(s.ang)),sa=Math.sin(O3.rad(s.ang)),F=1600;
  const ramp=P*.55,uf=-L/2+K.clamp(s.unzip)*(L+ramp),D=u=>s.gap*R*O3.smooth((uf-u)/ramp);
  const yb=u=>s.bend?s.bend*Math.sin(u/L*Math.PI*1.3+T*.3):0;
  const pr=(u,yy,z)=>{const sc=F/(F-z);return[s.x+(u*ca-yy*sa)*sc,s.y+(u*sa+yy*ca)*sc,z,sc]};
  const fe=u=>O3.smooth(Math.min(u+L/2,L/2-u)/(s.fade*L+1e-6)),[h0,h1]=s.hl,fh=u=>{const f=(u+L/2)/L;return .16+.84*O3.smooth((f-h0)/.03+1)*O3.smooth((h1-f)/.03+1)};
  const shade=(c,z)=>K.mix(c,s.bg,(1-(z/R+1)/2)*s.dim);
  const prim=[],step=7,n=Math.ceil(L/step);
  /* Stränge: alter Strang s (0/1) liegt auf der Achse ±D(u); neuer Partnerstrang nur, wo geöffnet und rep > 0 */
  const strand=(which,isNew)=>{let last=null;for(let i=0;i<=n;i++){const u=-L/2+i*step,sg=which?1:-1,d=D(u),th=2*Math.PI*u/P+ph+(isNew?(1-which):which)*GR;
      const p=pr(u,yb(u)+sg*d+R*Math.cos(th),R*Math.sin(th)),A=al*fe(u)*fh(u)*(isNew?s.rep*K.clamp(d/(s.gap*R)*1.6):1);
      if(last&&A>.01)prim.push({z:(p[2]+last[2])/2,k:0,a:last,b:p,c:shade(isNew?K.mix(which?s.c2:s.c1,[255,255,255],.35):which?s.c2:s.c1,(p[2]+last[2])/2),w:s.w*(p[3]+last[3])/2,al:A});last=p}};
  strand(0,false);strand(1,false);if(s.rep>.01&&s.unzip>.01){strand(0,true);strand(1,true)}
  /* Basenpaare: 10 pro Windung */
  const NP=Math.floor(L/(P/10)),comp={A:'T',T:'A',G:'C',C:'G'},rnd=K.rng(s.seed),seq=s.seq||'',cols={A:s.cA,T:s.cT,G:s.cG,C:s.cC};
  const mi=s.mut>=0?Math.round(s.mut*(NP-1)):-1;
  for(let m=0;m<NP;m++){const rr=rnd(),b=seq?seq[m%seq.length].toUpperCase():'ATGC'[Math.floor(rr*4)],u=-L/2+(m+.5)*P/10,d=D(u),th=2*Math.PI*u/P+ph,A=al*fe(u)*fh(u);if(A<.01)continue;
    const mut=m===mi,cb=mut?s.mutc:cols[b]||s.cA,cc=mut?s.mutc:cols[comp[b]]||s.cT,y0=yb(u);
    const P0=pr(u,y0-d+R*Math.cos(th),R*Math.sin(th)),P1=pr(u,y0+d+R*Math.cos(th+GR),R*Math.sin(th+GR));
    if(d<R*.12){const M=[(P0[0]+P1[0])/2,(P0[1]+P1[1])/2],z=(P0[2]+P1[2])/2;prim.push({z,k:1,a:P0,b:M,c:shade(cb,z),w:s.w*.62*P0[3],al:A,t:b});prim.push({z,k:1,a:M,b:P1,c:shade(cc,z),w:s.w*.62*P1[3],al:A,t:comp[b]})}
    else for(const wh of[0,1]){const sg=wh?1:-1,Pold=wh?P1:P0,thN=th+(wh?0:GR),Pn=pr(u,y0+sg*d+R*Math.cos(thN),R*Math.sin(thN)),M=[(Pold[0]+Pn[0])/2,(Pold[1]+Pn[1])/2],z=(Pold[2]+Pn[2])/2;
      const cO=wh?cc:cb,cN=cols[comp[wh?comp[b]:b]],grow=K.clamp(d/(s.gap*R)*1.6);
      prim.push({z,k:1,a:Pold,b:s.rep>.01?M:[Pold[0]+(M[0]-Pold[0])*.85,Pold[1]+(M[1]-Pold[1])*.85],c:shade(cO,z),w:s.w*.62*Pold[3],al:A,t:wh?comp[b]:b});
      if(s.rep>.01)prim.push({z,k:1,a:M,b:Pn,c:shade(K.mix(cN,[255,255,255],.3),z),w:s.w*.62*Pn[3],al:A*s.rep*grow,t:comp[wh?comp[b]:b]})}
    if(mut){const M=[(P0[0]+P1[0])/2,(P0[1]+P1[1])/2];prim.push({z:R*2,k:2,a:M,c:s.mutc,al:A,r:R*.9})}}
  prim.sort((p,q)=>p.z-q.z);g.lineCap='round';
  for(const p of prim){g.globalAlpha=p.al;
    if(p.k===2){const pu=o.stat?.5:(T*.8)%1;g.strokeStyle=K.css(p.c);g.lineWidth=4;g.globalAlpha=p.al*(1-pu)*.9;g.beginPath();g.arc(p.a[0],p.a[1],p.r*(.7+pu*.8),0,K.TAU);g.stroke();continue}
    g.strokeStyle=K.css(p.c);g.lineWidth=p.w;g.beginPath();g.moveTo(p.a[0],p.a[1]);g.lineTo(p.b[0],p.b[1]);g.stroke();
    if(p.k===0&&p.z>-R*.2){g.globalAlpha=p.al*.32*K.clamp(p.z/R+.4);g.strokeStyle='#fff';g.lineWidth=p.w*.32;g.beginPath();g.moveTo(p.a[0],p.a[1]-p.w*.22);g.lineTo(p.b[0],p.b[1]-p.w*.22);g.stroke()}
    if(p.k===1&&s.labels>.01&&p.z>R*.2&&p.t){g.globalAlpha=p.al*K.clamp(s.labels);g.fillStyle='#fff';g.font=`700 ${Math.round(s.w*1.1)}px ${s.font||'system-ui, sans-serif'}`;g.textAlign='center';g.textBaseline='middle';
      const mx=(p.a[0]+p.b[0])/2,my=(p.a[1]+p.b[1])/2;g.lineWidth=s.w*.9;g.strokeStyle=K.css(p.c);g.stroke();g.fillText(p.t,mx,my)}}
  g.globalAlpha=1}};

/* =============================== Buch =============================== */
/* Ein Buch mit festem Einband, das liegt, sich öffnet (open 0 → 1), Seiten umblättert (page: wie viele Blätter umgeschlagen sind;
   Zwischenwerte = das Blatt ist gerade in der Luft und biegt sich) und sich im Raum dreht (pitch, yaw, roll).
   glow: Lichtschein mit Strahlen dahinter, motes: schwebende Lichtpunkte (z. B. für heilige Bücher, Weisheit, Entdeckung).
   Seiteninhalt: Standard sind angedeutete Textzeilen (style 'text', 'verse' zweispaltig mit Versnummern, 'none').
   Eigener Inhalt: in der Ebene pageDraw(g, n, w, h) (Seite n, 0 = Innenseite des Deckels) und coverDraw(g, w, h, s) (Vorderseite). */
OBJ.book={dur:1.7,
state:{x:960,y:560,w:400,h:540,scale:1,open:1,page:0,leaves:8,pitch:34,yaw:0,roll:0,a:1,thick:38,glow:0,motes:0,shadow:.28,
  cover:'#6E2F2A',paper:'#F6EFDF',edge:'#E2D3B4',ink:'#5E5140',gold:'#C9A44C',title:'',style:'text',bg:'#ffffff'},
ease:{page:'eio',open:'eio'},
init(L){return{tex:{},L}},
/* angedeutete Textzeilen (auch für eigene pageDraw nutzbar: OBJ.book.text(g, n, w, h, '#5E5140', 'text')) */
text(g,n,w,h,ink,style){if(style==='none')return;const r=K.rng(n*7919+11),mx=w*.12,my=h*.1,lh=h*.044,col=K.css(ink,.5);g.fillStyle=col;
  const line=(x0,x1,y,end)=>{let x=x0;const stop=end?x0+(x1-x0)*(.3+r()*.5):x1;while(x<stop){const wl=Math.min(stop-x,(.035+r()*.1)*w);if(wl>w*.012)g.fillRect(x,y,wl,lh*.32);x+=wl+w*.017}};
  const cols=style==='verse'?[[mx,w/2-w*.03],[w/2+w*.03,w-mx]]:[[mx,w-mx]];let y0=my;
  if(n%7===1){g.fillStyle=K.css(ink,.75);g.fillRect(w*.3,my,w*.4,lh*.5);g.fillRect(w*.38,my+lh*.9,w*.24,lh*.28);y0=my+lh*2.6;g.fillStyle=col}
  for(const[a,b]of cols){let y=y0,par=0;while(y<h-my-lh){const end=++par>3+r()*5;if(style==='verse'&&par===1){g.fillStyle=K.css(ink,.8);g.fillRect(a,y,w*.018,lh*.32);g.fillStyle=col;line(a+w*.03,b,y,end)}else line(a,b,y,end);y+=lh;if(end){par=0;if(style!=='verse')y+=lh*.4}}}
  g.fillStyle=K.css(ink,.45);g.fillRect(w/2-w*.012,h-my*.55,w*.024,lh*.3)},
draw(g,s,T,o){const al=K.clamp(s.a);if(al<.01)return;const M=o.mem,L=M.L||{},w=s.w,h=s.h,sc=s.scale,N=Math.max(1,Math.round(s.leaves)),op=K.clamp(s.open);
  const cam=O3.cam(s.pitch,s.yaw,s.roll,2200),dx=-(w/2)*(1-op),Y0=s.y,X0=s.x;
  const P=(x,y,z)=>{const p=cam(x+dx,y,z);return[X0+p[0]*sc,Y0+p[1]*sc,p[2]]};
  const p=K.clamp(s.page,0,N),Lt=Math.floor(p+1e-6),q=p-Lt>.002&&Lt<N?p-Lt:0,tp=s.thick/N,m=h*.03,bd=Math.max(3,s.thick*.12);
  const Hr=Math.max(.5,(N-Lt-(q?1:0))*tp),Hl=Math.max(.5,Lt*tp),thc=op*Math.PI;
  /* Texturen: Seite n (0 = Innenseite Deckel), 'c' = Vorderseite des Einbands */
  const res=1.6,key=n=>n+'|'+w+'|'+h+'|'+s.style+'|'+s.paper+'|'+s.ink+'|'+(n==='c'?s.cover+s.title+s.gold:'');
  const tex=n=>{const k=key(n);if(M.tex[n]&&M.tex[n].k===k)return M.tex[n].c;const c=O3.canvas(w*res,h*res),x=c.getContext('2d');x.scale(res,res);
    if(n==='c'){const W2=w+m*2,c2=O3.canvas(W2*res,(h+m*2)*res),y=c2.getContext('2d');y.scale(res,res);y.fillStyle=K.css(s.cover);y.fillRect(0,0,W2,h+m*2);
        const gr=y.createLinearGradient(0,0,W2,h);gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(1,'rgba(0,0,0,.18)');y.fillStyle=gr;y.fillRect(0,0,W2,h+m*2);
        if(L.coverDraw)L.coverDraw(y,W2,h+m*2,s);else OBJ.book.cover(y,W2,h+m*2,s);M.tex[n]={k,c:c2};return c2}
    x.fillStyle=K.css(n===0?K.mix(s.paper,s.cover,.18):s.paper);x.fillRect(0,0,w,h);
    const gr=x.createRadialGradient(w*.5,h*.45,h*.1,w*.5,h*.5,h*.8);gr.addColorStop(0,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(120,90,40,.10)');x.fillStyle=gr;x.fillRect(0,0,w,h);
    if(n>0){if(L.pageDraw)L.pageDraw(x,n,w,h,s);else OBJ.book.text(x,n,w,h,s.ink,s.style)}
    M.tex[n]={k,c};return c};
  g.globalAlpha=al;
  /* Licht hinter dem Buch */
  const C=P(0,0,s.thick/2),Rg=Math.max(w,h)*1.25*sc;
  if(s.glow>.01){const gl=K.clamp(s.glow),gd=g.createRadialGradient(C[0],C[1],0,C[0],C[1],Rg*1.3);gd.addColorStop(0,K.css(s.gold,.55*gl));gd.addColorStop(.45,K.css(s.gold,.18*gl));gd.addColorStop(1,K.css(s.gold,0));
    g.fillStyle=gd;g.beginPath();g.arc(C[0],C[1],Rg*1.3,0,K.TAU);g.fill();
    const rot=T*.04;for(let i=0;i<16;i++){const an=rot+i*K.TAU/16,wd=.05+.03*Math.sin(i*2.3),ln=Rg*(1.5+.35*Math.sin(i*1.7+T*.5));
      const gr=g.createRadialGradient(C[0],C[1],Rg*.2,C[0],C[1],ln);gr.addColorStop(0,K.css(s.gold,.16*gl*(.6+.4*Math.sin(T*.7+i))));gr.addColorStop(1,K.css(s.gold,0));g.fillStyle=gr;
      g.beginPath();g.moveTo(C[0],C[1]);g.arc(C[0],C[1],ln,an-wd,an+wd);g.closePath();g.fill()}}
  const F=(nx,ny,nz,x,y,z)=>cam.faces(nx,ny,nz,x+dx,y,z),dep=(x,y,z)=>cam.rot(x+dx,y,z)[2];
  /* Quader (Buchblock, hinterer Deckel): sichtbare Seitenflächen, dann Oberseite */
  const NRM=[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]];
  const slab=(x0,x1,y0,y1,z0,z1,side,top,stripes)=>{const c=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],B=c.map(([x,y])=>P(x,y,z0)),U=c.map(([x,y])=>P(x,y,z1));
    for(let i=0;i<4;i++){const j=(i+1)%4,n=NRM[i];if(!F(n[0],n[1],n[2],(c[i][0]+c[j][0])/2,(c[i][1]+c[j][1])/2,(z0+z1)/2))continue;
      g.fillStyle=K.css(K.mix(side,[0,0,0],i%2?.14:.05));O3.poly(g,[B[i],B[j],U[j],U[i]]);g.fill();
      if(stripes&&z1-z0>3){g.strokeStyle=K.css(K.mix(side,[90,70,40],.4),.32);g.lineWidth=.8*sc;g.beginPath();for(let z=z0+2.2;z<z1-1;z+=2.4){const a=P(c[i][0],c[i][1],z),b=P(c[j][0],c[j][1],z);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke()}}
    if(top){g.fillStyle=K.css(top);O3.poly(g,U);g.fill()}};
  /* flache Seite mit Textur und Falz-Schatten */
  const flatPage=(n,left,z)=>{if(!F(0,0,1,left?-w/2:w/2,0,z))return;const pt=(u,v)=>P(left?-w+u*w:u*w,-h/2+v*h,z),Q=[pt(0,0),pt(1,0),pt(1,1),pt(0,1)];
    O3.warp(g,tex(n),pt,1,8);const a=left?pt(1,.5):pt(0,.5),b=left?pt(.84,.5):pt(.16,.5),gr=g.createLinearGradient(a[0],a[1],b[0],b[1]);
    gr.addColorStop(0,'rgba(60,40,10,.22)');gr.addColorStop(1,'rgba(60,40,10,0)');g.fillStyle=gr;O3.poly(g,Q);g.fill()};
  /* vorderer Deckel: starre Platte, dreht sich um den Rücken. Außen: Einband, innen: Vorsatzpapier */
  const coverLeaf=th=>{const zc=(s.thick+bd)+(-bd-s.thick-bd)*(th/Math.PI),W2=w+m,ct=Math.cos(th),st=Math.sin(th),nx=-st,nz=ct;
    const at=(d,y,o2)=>P(d*ct+nx*o2,y,zc+d*st+nz*o2),out=(u,v)=>at(u*W2,-h/2-m+v*(h+2*m),0),inn=(u,v)=>at(u*W2,-h/2-m+v*(h+2*m),-bd);
    const showOut=F(nx,0,nz,W2/2*ct,0,zc+W2/2*st),O=[out(0,0),out(1,0),out(1,1),out(0,1)],I=[inn(0,0),inn(1,0),inn(1,1),inn(0,1)];
    g.fillStyle=K.css(K.mix(s.cover,[0,0,0],.35));for(const[i,j,n]of[[0,1,[0,-1,0]],[1,2,[ct,0,st]],[2,3,[0,1,0]]]){const mx=(i+j)/2;if(F(n[0],n[1],n[2],(mx>1?W2:W2/2)*ct,0,zc)){O3.poly(g,[O[i],O[j],I[j],I[i]]);g.fill()}}
    if(showOut){g.fillStyle=K.css(s.cover);O3.poly(g,O);g.fill();O3.warp(g,tex('c'),out,1,8)}
    else{g.fillStyle=K.css(K.mix(s.cover,[0,0,0],.12));O3.poly(g,I);g.fill();const pi=(u,v)=>at(m*.5+(1-u)*(w-m*.5),-h/2+v*h,-bd-.4);O3.warp(g,tex(0),pi,1,6)}};
  /* Schatten und hinterer Deckel */
  const W2=w+m,bx0=op>.999?-W2:0;g.save();g.shadowColor=`rgba(0,0,0,${s.shadow})`;g.shadowBlur=40*sc;g.shadowOffsetY=22*sc;
  g.fillStyle=K.css(K.mix(s.cover,[0,0,0],.3));O3.poly(g,[P(bx0,-h/2-m,-bd),P(W2,-h/2-m,-bd),P(W2,h/2+m,-bd),P(bx0,h/2+m,-bd)]);g.fill();g.restore();
  slab(0,W2,-h/2-m,h/2+m,-bd,0,K.mix(s.cover,[0,0,0],.25),s.cover);
  if(thc>Math.PI-.001)coverLeaf(Math.PI);
  /* linker Stapel (umgeschlagene Blätter) und rechter Stapel */
  if(Lt>0&&op>.5){slab(-w,0,-h/2,h/2,0,Hl,s.edge,null,true);flatPage(2*Lt,true,Hl)}
  if(Lt<N){slab(0,w,-h/2,h/2,0,Hr,s.edge,null,true);if(op>.001)flatPage(2*Lt+1,false,Hr)}
  /* Blatt in der Luft: biegt sich (Rand eilt erst voraus, dann hinterher) und wirft Schatten */
  if(q){const NS=14,th0=q*Math.PI,bend=1.05*Math.sin(2*Math.PI*q)*(1-.3*Math.abs(Math.cos(Math.PI*q))),zh=Hr+(Hl-Hr)*q,xs=[0],zs=[zh],ph=[];
    for(let j=0;j<NS;j++){const u=(j+.5)/NS,a=K.clamp(th0+bend*Math.pow(u,1.4),0,Math.PI);ph.push(a);xs.push(xs[j]+w/NS*Math.cos(a));zs.push(zs[j]+w/NS*Math.sin(a))}
    const sh=Math.sin(q*Math.PI),ex=xs[NS],zS=ex>0?Hr:Hl;g.fillStyle=`rgba(40,25,5,${.16*sh})`;O3.poly(g,[P(0,-h/2,zS),P(ex*.9,-h/2,zS),P(ex*.9,h/2,zS),P(0,h/2,zS)]);g.fill();
    const fT=tex(2*Lt+1),bT=tex(2*Lt+2),ord=[...Array(NS).keys()].sort((a,b)=>dep((xs[a]+xs[a+1])/2,0,(zs[a]+zs[a+1])/2)-dep((xs[b]+xs[b+1])/2,0,(zs[b]+zs[b+1])/2));
    const FR=[];for(let j=0;j<NS;j++)FR.push(F(-Math.sin(ph[j]),0,Math.cos(ph[j]),(xs[j]+xs[j+1])/2,0,(zs[j]+zs[j+1])/2));
    for(const j of ord){const pt=(u,v)=>P(xs[j]+(xs[j+1]-xs[j])*u,-h/2+v*h,zs[j]+(zs[j+1]-zs[j])*u+.5),j0=j/NS,j1=(j+1)/NS;
      if(FR[j])O3.warp(g,fT,pt,1,5,j0,j1);else O3.warp(g,bT,pt,1,5,1-j0,1-j1)}
    /* Licht und Schatten: zusammenhängende Abschnitte mit derselben sichtbaren Seite, je ein Verlauf entlang des Blatts */
    for(let j=0;j<NS;){let e=j;while(e+1<NS&&FR[e+1]===FR[j])e++;
      const top=[],bot=[];for(let i=j;i<=e+1;i++){top.push(P(xs[i],-h/2,zs[i]+.6));bot.push(P(xs[i],h/2,zs[i]+.6))}
      const A=P(xs[j],0,zs[j]),B=P(xs[e+1],0,zs[e+1]),dx=B[0]-A[0],dy=B[1]-A[1],L2=dx*dx+dy*dy||1,gr=g.createLinearGradient(A[0],A[1],B[0],B[1]);let lastT=-1;
      for(let i=j;i<=e;i++){const M=P((xs[i]+xs[i+1])/2,0,(zs[i]+zs[i+1])/2),t=K.clamp(((M[0]-A[0])*dx+(M[1]-A[1])*dy)/L2);if(t<=lastT)continue;lastT=t;
        gr.addColorStop(t,`rgba(50,35,10,${(.3*Math.pow(Math.sin(ph[i]),1.6)*(FR[j]?1:.8)).toFixed(3)})`)}
      g.fillStyle=gr;O3.poly(g,top.concat(bot.reverse()));g.fill();j=e+1}}
  /* Rücken, solange das Buch (fast) zu ist */
  if(op<.5&&F(-1,0,0,0,0,s.thick/2)){g.globalAlpha=al*K.clamp(1-op*2);g.fillStyle=K.css(K.mix(s.cover,[0,0,0],.18));O3.poly(g,[P(0,-h/2-m,-bd),P(0,h/2+m,-bd),P(0,h/2+m,s.thick+bd),P(0,-h/2-m,s.thick+bd)]);g.fill();g.globalAlpha=al}
  /* vorderer Deckel: in Bewegung oder geschlossen obendrauf */
  if(thc<=Math.PI-.001)coverLeaf(thc);
  /* schwebende Lichtpunkte */
  if(s.motes>.01&&!o.stat){const n=Math.round(40*K.clamp(s.motes,0,2)),rr=K.rng(77);g.fillStyle=K.css(K.mix(s.gold,[255,255,255],.45));
    for(let i=0;i<n;i++){const r1=rr(),r2=rr(),r3=rr(),ph2=(T*(.035+r3*.03)+r1)%1,x=C[0]+(r2-.5)*Rg*2.2+Math.sin(T*.6+i)*16*sc,y=C[1]+Rg*(.75-1.6*ph2);
      g.globalAlpha=al*Math.sin(ph2*Math.PI)*.85*Math.min(1,s.motes);g.beginPath();g.arc(x,y,(1.5+r3*2.5)*sc,0,K.TAU);g.fill()}}
  g.globalAlpha=1},
/* Standard-Einband: Goldrahmen, Titel, Ornament */
cover(g,w,h,s){const gc=K.css(s.gold),ins=w*.07;g.strokeStyle=gc;g.lineWidth=w*.008;g.strokeRect(ins,ins,w-2*ins,h-2*ins);g.lineWidth=w*.004;g.strokeRect(ins*1.35,ins*1.35,w-2.7*ins,h-2.7*ins);
  const cx=w/2,cy=h*.62;g.fillStyle=gc;g.beginPath();g.moveTo(cx,cy-w*.06);g.lineTo(cx+w*.04,cy);g.lineTo(cx,cy+w*.06);g.lineTo(cx-w*.04,cy);g.closePath();g.fill();
  g.fillRect(cx-w*.2,cy-w*.003,w*.13,w*.006);g.fillRect(cx+w*.07,cy-w*.003,w*.13,w*.006);
  if(s.title){g.fillStyle=gc;g.textAlign='center';g.textBaseline='middle';let fs=w*.11;const font=s.font||'Garamond, Playfair, Georgia, serif';g.font=`600 ${fs}px ${font}`;
    const words=String(s.title).split(' '),lines=[];let cur='';for(const wd of words){const t=cur?cur+' '+wd:wd;if(g.measureText(t).width>w*.72&&cur){lines.push(cur);cur=wd}else cur=t}if(cur)lines.push(cur);
    lines.forEach((t,i)=>g.fillText(t,cx,h*.36+(i-(lines.length-1)/2)*fs*1.15))}}};

/* =============================== Globus =============================== */
/* Erdkugel mit echten Ländergrenzen (Natural Earth). lon/lat = Blickmitte, spin = Drehung in Grad pro Sekunde.
   hl: Länder hervorheben (['DEU', 'Frankreich', …]), pts: Orte [[lon, lat], …], arcs: Bögen [[lon1, lat1, lon2, lat2], …],
   arcp: wie weit die Bögen gezeichnet sind (0 → 1, z. B. pro Klick). Heranzoomen: r größer machen und lon/lat aufs Land setzen. */
OBJ.globe={dur:2,
state:{x:960,y:540,r:380,lon:10,lat:25,spin:2,a:1,sea:'#DCE7F1',land:'#B9C9B4',line:'#ffffff',hl:[],hlc:'#E07A5F',pts:[],ptc:'#2E48C9',ptr:8,arcs:[],arcp:1,arcc:'#2E48C9',grid:.25,glow:.5,shade:.32},
ease:{lon:'eio',lat:'eio',r:'eio',arcp:'eio'},
init(){return{hlA:{}}},
draw(g,s,T,o){const al=K.clamp(s.a);if(al<.01)return;const W=worldData(),R=s.r,cx=s.x,cy=s.y,l0=O3.rad(s.lon+T*s.spin),p0=O3.rad(s.lat),sp0=Math.sin(p0),cp0=Math.cos(p0);
  const pj=(lon,cl,sl,out)=>{const l=lon-l0,cosl=Math.cos(l);let x=cl*Math.sin(l),y=-(cp0*sl-sp0*cl*cosl);const c=sp0*sl+cp0*cl*cosl;if(c<0){const d=Math.hypot(x,y)||1;x/=d;y/=d}out[0]=cx+x*R;out[1]=cy+y*R;return c};
  const ll=(lo,la,out)=>pj(O3.rad(lo),Math.cos(O3.rad(la)),Math.sin(O3.rad(la)),out);
  g.globalAlpha=al;
  if(s.glow>.01){const gd=g.createRadialGradient(cx,cy,R*.95,cx,cy,R*1.25);gd.addColorStop(0,K.css(s.sea,.9*s.glow));gd.addColorStop(1,K.css(s.sea,0));g.fillStyle=gd;g.beginPath();g.arc(cx,cy,R*1.25,0,K.TAU);g.fill()}
  const sg=g.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);sg.addColorStop(0,K.css(K.mix(s.sea,[255,255,255],.35)));sg.addColorStop(1,K.css(s.sea));g.fillStyle=sg;g.beginPath();g.arc(cx,cy,R,0,K.TAU);g.fill();
  g.save();g.beginPath();g.arc(cx,cy,R,0,K.TAU);g.clip();const tmp=[0,0];
  if(s.grid>.01){g.strokeStyle=K.css(s.line,s.grid);g.lineWidth=1;g.beginPath();
    const seg=(f)=>{let on=false;for(let t=0;t<=90;t++){const[lo,la]=f(t/90);const c=ll(lo,la,tmp);if(c>0){on?g.lineTo(tmp[0],tmp[1]):g.moveTo(tmp[0],tmp[1]);on=true}else on=false}};
    for(let lo=-180;lo<180;lo+=30)seg(t=>[lo,-85+170*t]);for(let la=-60;la<=60;la+=30)seg(t=>[-180+360*t,la]);g.stroke()}
  /* Hervorhebung blendet weich ein und aus */
  const want={};for(const n of(s.hl||[]))try{want[K.world(n).code]=1}catch(_){}
  const dt=o.stat?1:Math.min(1,(o.dt||0)*3.2);for(const k in W){const cur=o.mem.hlA[k]||0,tg=want[k]?1:0;if(cur!==tg)o.mem.hlA[k]=o.stat?tg:cur+(tg-cur)*dt;if(Math.abs(o.mem.hlA[k]-tg)<.004)o.mem.hlA[k]=tg}
  for(const k in W){const C=W[k],ha=o.mem.hlA[k]||0;g.beginPath();let any=false;
    for(const r of C.pre){let vis=false;const n=r.lon.length;for(let i=0;i<n;i++){const c=pj(r.lon[i],r.cl[i],r.sl[i],tmp);if(c>0)vis=true;i?g.lineTo(tmp[0],tmp[1]):g.moveTo(tmp[0],tmp[1])}g.closePath();if(vis)any=true}
    if(!any)continue;g.fillStyle=K.css(ha>0?K.mix(s.land,s.hlc,ha):s.land);g.fill();g.strokeStyle=K.css(s.line,.75);g.lineWidth=.8;g.stroke()}
  /* Bögen (Großkreis, leicht über der Oberfläche) */
  const ap=K.clamp(s.arcp);if(ap>.01)for(const A of(s.arcs||[])){const[a1,b1,a2,b2]=A,v=(lo,la)=>{const l=O3.rad(lo),p=O3.rad(la);return[Math.cos(p)*Math.cos(l),Math.cos(p)*Math.sin(l),Math.sin(p)]},V1=v(a1,b1),V2=v(a2,b2);
    const om=Math.acos(K.clamp(V1[0]*V2[0]+V1[1]*V2[1]+V1[2]*V2[2],-1,1))||1e-6;g.strokeStyle=K.css(A[4]||s.arcc);g.lineWidth=3.5;g.lineCap='round';g.beginPath();let on=false,last=null;
    for(let t=0;t<=ap+1e-9;t+=.02){const tt=Math.min(t,ap),f1=Math.sin((1-tt)*om)/Math.sin(om),f2=Math.sin(tt*om)/Math.sin(om),X=V1.map((q,i)=>q*f1+V2[i]*f2),hgt=1+.18*Math.sin(Math.PI*tt)*Math.min(1,om);
      const la=Math.asin(K.clamp(X[2],-1,1)),lo=Math.atan2(X[1],X[0]),l=lo-l0,cl=Math.cos(la),xx=cl*Math.sin(l)*hgt,yy=-(cp0*Math.sin(la)-sp0*cl*Math.cos(l))*hgt,c=sp0*Math.sin(la)+cp0*cl*Math.cos(l);
      const vis=c>-.15*(hgt-1)*5;if(vis){on?g.lineTo(cx+xx*R,cy+yy*R):g.moveTo(cx+xx*R,cy+yy*R);on=true;last=[cx+xx*R,cy+yy*R]}else on=false}
    g.stroke();if(last&&ap<.999){g.fillStyle=K.css(A[4]||s.arcc);g.beginPath();g.arc(last[0],last[1],6,0,K.TAU);g.fill()}}
  for(const pt of(s.pts||[])){const c=ll(pt[0],pt[1],tmp);if(c<=0)continue;const pc=K.css(pt[2]||s.ptc),pu=o.stat?.4:(T*.7+pt[0]*.01)%1;
    g.globalAlpha=al*(1-pu)*.7;g.strokeStyle=pc;g.lineWidth=2.5;g.beginPath();g.arc(tmp[0],tmp[1],(s.ptr||8)*(1+pu*2.75),0,K.TAU);g.stroke();g.globalAlpha=al;g.fillStyle=pc;g.beginPath();g.arc(tmp[0],tmp[1],s.ptr||8,0,K.TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke()}
  g.restore();
  if(s.shade>.01){const sh=g.createRadialGradient(cx-R*.3,cy-R*.35,R*.2,cx,cy,R*1.02);sh.addColorStop(0,'rgba(255,255,255,.12)');sh.addColorStop(.6,'rgba(0,0,0,0)');sh.addColorStop(1,`rgba(10,20,40,${s.shade})`);g.fillStyle=sh;g.beginPath();g.arc(cx,cy,R,0,K.TAU);g.fill()}
  g.globalAlpha=1}};

/* =============================== Waage =============================== */
/* Balkenwaage für Abwägungen (Pro und Contra, Gerechtigkeit). tilt in Grad (negativ = links schwerer), l/r = Gewichte in den
   Schalen (neue fallen von oben hinein), sway = leises Pendeln. Der Balken schwingt beim Kippen nach wie eine echte Waage. */
OBJ.scale={dur:2.2,
state:{x:960,y:330,w:760,h:520,tilt:0,l:0,r:0,a:1,c:'#56637A',pan:'#8C98AE',lw:'#E07A5F',rw:'#4A72C9',sway:1,scale:1},
ease:{tilt:'bouncy',l:'out',r:'out'},
draw(g,s,T,o){const al=K.clamp(s.a);if(al<.01)return;const k=s.scale,X=s.x,Y=s.y,W=s.w*k,H=s.h*k,an=O3.rad(s.tilt+(o.stat?0:Math.sin(T*1.1)*.6*s.sway)),ca=Math.cos(an),sa=Math.sin(an);
  const mc=K.css(s.c),lc=K.css(K.mix(s.c,[255,255,255],.25));g.globalAlpha=al;g.lineCap='round';g.lineJoin='round';
  /* Fuß und Säule */
  g.fillStyle=mc;g.beginPath();g.moveTo(X-W*.2,Y+H);g.quadraticCurveTo(X,Y+H-H*.12,X+W*.2,Y+H);g.closePath();g.fill();g.fillRect(X-W*.26,Y+H-4*k,W*.52,10*k);
  g.fillRect(X-7*k,Y,14*k,H-H*.06);g.beginPath();g.arc(X,Y-14*k,10*k,0,K.TAU);g.fill();
  /* Balken */
  const E=sg=>[X+sg*W/2*ca,Y+sg*W/2*sa];g.strokeStyle=mc;g.lineWidth=12*k;g.beginPath();g.moveTo(...E(-1));g.lineTo(...E(1));g.stroke();
  g.fillStyle=lc;g.beginPath();g.arc(X,Y,16*k,0,K.TAU);g.fill();g.fillStyle=mc;g.beginPath();g.arc(X,Y,7*k,0,K.TAU);g.fill();
  /* Schalen hängen immer senkrecht */
  const pw=W*.34,ch=H*.42;
  for(const sg of[-1,1]){const[ex,ey]=E(sg),py=ey+ch,n=Math.max(0,sg<0?s.l:s.r),col=sg<0?s.lw:s.rw;g.fillStyle=mc;g.beginPath();g.arc(ex,ey,8*k,0,K.TAU);g.fill();
    g.strokeStyle=K.css(s.c,.8);g.lineWidth=2.5*k;g.beginPath();g.moveTo(ex,ey);g.lineTo(ex-pw/2,py);g.moveTo(ex,ey);g.lineTo(ex+pw/2,py);g.moveTo(ex,ey);g.lineTo(ex,py);g.stroke();
    /* Gewichte: gestapelt, das oberste fällt herein (Bruchteil = unterwegs) */
    const full=Math.floor(n+1e-6),fr=n-full,bw=pw*.36,bh=40*k;
    for(let i=0;i<Math.ceil(n-1e-6);i++){const row=Math.floor(i/2),colI=i%2,cnt=Math.min(2,Math.ceil(n-1e-6)-row*2),bx=ex+(colI-(cnt-1)/2)*(bw+6*k),by=py-bh*(row+1)-2*k;
      const last=i===full&&fr>0,off=last?-(1-fr)*160*k:0;g.globalAlpha=al*(last?K.clamp(fr*1.6):1);g.fillStyle=K.css(col);g.beginPath();g.roundRect?g.roundRect(bx-bw/2,by+off,bw,bh-3*k,5*k):g.rect(bx-bw/2,by+off,bw,bh-3*k);g.fill()}
    g.globalAlpha=al;g.fillStyle=K.css(s.pan);g.beginPath();g.moveTo(ex-pw/2-8*k,py);g.quadraticCurveTo(ex,py+pw*.36,ex+pw/2+8*k,py);g.closePath();g.fill();g.fillStyle=mc;g.fillRect(ex-pw/2-10*k,py-3*k,pw+20*k,6*k)}
  g.globalAlpha=1}};

/* =============================== Baum =============================== */
/* Wächst aus dem Boden (grow 0 → 1), bekommt Blätter (leaf), verfärbt sich (lc/lc2 ändern), verliert Blätter (fall 0 → 1,
   sie segeln zu Boden), zeigt Wurzeln (roots) und Früchte (fruit). wind = Wiegen im Wind. Immer gleich gebaut (seed). */
OBJ.tree={dur:2.4,
state:{x:960,y:920,h:300,grow:1,leaf:1,fall:0,wind:.5,roots:0,fruit:0,a:1,seed:5,depth:7,c:'#5B4636',lc:'#6E9E57',lc2:'#A6C77A',fc:'#D9644A',ground:0,gc:'#BBAE93'},
ease:{grow:'eio',leaf:'eio',fall:'linear',roots:'eio'},
init(){return{T:{}}},
build(seed,depth,root){const r=K.rng(seed+(root?101:0)),B=[];let tot=0;
  const br=(par,ang,len,wid,d,t0)=>{const b={par,ang,len,wid,d,t0,ph:r()*6.28,lv:[]};B.push(b);tot=Math.max(tot,t0+len);
    if(d<depth){const n=d<1?2:r()<.68?2:3;for(let i=0;i<n;i++){const sp=n===2?(i?1:-1)*(.28+r()*.24):(i-1)*.46+(r()-.5)*.16;br(b,sp*(root?1.25:1)+(r()-.5)*.12,len*(.7+r()*.12),wid*.68,d+1,t0+len*.92)}}
    if(!root&&d>=depth-2)for(let i=0;i<5+Math.floor(r()*4);i++)b.lv.push({t:.35+r()*.65,off:(r()-.5)*1.6,sz:.7+r()*.6,m:r(),thr:.03+r()*.94,ph:r()*6.28,fr:r(),dx:(r()-.5)*2});
    return b};
  br(null,0,root?.55:1,root?.06:.085,0,0);return{B,tot}},
draw(g,s,T,o){const al=K.clamp(s.a);if(al<.01)return;const dep=Math.round(s.depth),key=s.seed+'|'+dep,M=o.mem;M.T[key]=M.T[key]||OBJ.tree.build(s.seed,dep,false);M.T[key+'r']=M.T[key+'r']||OBJ.tree.build(s.seed,Math.max(3,dep-3),true);
  const H=s.h,X=s.x,Y=s.y,wind=o.stat?0:s.wind;g.globalAlpha=al;g.lineCap='round';
  if(s.ground>.01){g.strokeStyle=K.css(s.gc,s.ground);g.lineWidth=3;g.beginPath();g.moveTo(X-H*1.6,Y);g.lineTo(X+H*1.6,Y);g.stroke()}
  const walk=(tr,dir0,grow,root,fn)=>{const pos=new Map(),tg=grow*tr.tot;for(const b of tr.B){const p=b.par?pos.get(b.par):{x:X,y:Y,a:dir0,done:1};if(!p||p.done<1&&b.par){pos.set(b,{x:0,y:0,a:0,done:0});continue}
      const sw=wind*.035*(b.d+1)*Math.sin(T*1.3+b.ph+b.d*.7),a=p.a+(root?-1:1)*b.ang+sw,vis=K.clamp((tg-b.t0)/(b.len)),L=b.len*H*vis;
      const sx=b.par?p.ex:X,sy=b.par?p.ey:Y,ex=sx+Math.cos(a)*L,ey=sy+Math.sin(a)*L;pos.set(b,{x:sx,y:sy,a,ex,ey,done:vis,L,vis});if(vis>0)fn(b,sx,sy,ex,ey,a,vis)}return pos};
  if(s.roots>.01){g.strokeStyle=K.css(K.mix(s.c,[255,255,255],.25),.85);walk(M.T[key+'r'],Math.PI/2,K.clamp(s.roots),true,(b,sx,sy,ex,ey)=>{g.globalAlpha=al*K.clamp(s.roots*1.5);g.lineWidth=Math.max(1,b.wid*H*.55);g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke()});g.globalAlpha=al}
  g.strokeStyle=K.css(s.c);const pos=walk(M.T[key],-Math.PI/2,K.clamp(s.grow),false,(b,sx,sy,ex,ey)=>{g.lineWidth=Math.max(1.2,b.wid*H*(.55+.45*(1-b.d/dep)));g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke()});
  /* Blätter (und Früchte); fallende segeln mit Schaukeln zu Boden */
  const lf=K.clamp(s.leaf),ls=H*.045,fl=s.fall;if(lf>.01)for(const b of M.T[key].B){if(!b.lv.length)continue;const p=pos.get(b);if(!p||!p.vis||p.vis<.6)continue;
    for(const v of b.lv){let x=p.x+(p.ex-p.x)*v.t+Math.cos(p.a+Math.PI/2)*v.off*ls*.9,y=p.y+(p.ey-p.y)*v.t+Math.sin(p.a+Math.PI/2)*v.off*ls*.9,rot=p.a+v.off,A=lf*K.clamp((p.vis-.6)/.4);
      const f=K.clamp((fl-v.thr)/.22);if(f>0){const gy=Y-ls*.25-(v.ph%1)*4;x+=Math.sin(f*7+v.ph)*ls*1.8*f+v.dx*ls*3*f;y=y+(gy-y)*K.eio(f);rot+=f*5*(v.dx>0?1:-1)}
      g.globalAlpha=al*A;g.fillStyle=K.css(K.mix(s.lc,s.lc2,v.m));g.beginPath();g.ellipse(x,y,ls*v.sz,ls*v.sz*.5,rot,0,K.TAU);g.fill();
      if(s.fruit>.01&&v.fr<s.fruit*.35&&f===0){g.fillStyle=K.css(s.fc);g.beginPath();g.arc(x,y+ls*.6,ls*.55,0,K.TAU);g.fill()}}}
  g.globalAlpha=1}};

/* =============================== Sanduhr =============================== */
/* down = Anteil des Sands in der (anfangs) unteren Hälfte, flip = wie oft umgedreht (0, 1, 2 …, dreht mit Schwung).
   Läuft down zwischen zwei Zuständen, rinnt sichtbar Sand. run: true = es rinnt auch im Stillstand (Zeit läuft). */
OBJ.hourglass={dur:2.2,
state:{x:960,y:540,h:440,w:250,down:0,flip:0,a:1,glass:'#8FA6BF',frame:'#6B5440',sand:'#D8AE62',run:false},
ease:{flip:'bouncy',down:'linear'},
init(){return{prev:null}},
draw(g,s,T,o){const al=K.clamp(s.a);if(al<.01)return;const H=s.h/2,W=s.w/2,cap=s.h*.06,nk=W*.09,rot=s.flip*Math.PI,cr=Math.cos(rot);
  const moving=o.mem.prev!==null&&Math.abs(s.down-o.mem.prev)>1e-5;o.mem.prev=s.down;
  const bulb=(sg)=>{const p=new Path2D(),hh=(H-cap)*sg;p.moveTo(-nk,0);p.bezierCurveTo(-nk,hh*.18,-W,hh*.35,-W*.98,hh*.82);p.quadraticCurveTo(-W*.96,hh,-W*.8,hh);p.lineTo(W*.8,hh);p.quadraticCurveTo(W*.96,hh,W*.98,hh*.82);p.bezierCurveTo(W,hh*.35,nk,hh*.18,nk,0);p.closePath();return p};
  g.save();g.translate(s.x,s.y);g.rotate(rot);g.globalAlpha=al;
  const A=bulb(-1),B=bulb(1),amt=[1-K.clamp(s.down),K.clamp(s.down)];
  /* Sand liegt in jeder Hälfte unten (in Weltrichtung), Höhe grob nach Menge */
  [A,B].forEach((pth,i)=>{const m=amt[i];if(m<.004)return;const sg=i?1:-1,yLow=cr*sg>0?(H-cap)*sg:0,yHigh=cr*sg>0?0:(H-cap)*sg,Wl=yLow*cr,Wh=yHigh*cr;
    const lev=Wl+(Wh-Wl)*Math.pow(m,.75)*.92;g.save();g.clip(pth);g.rotate(-rot);g.fillStyle=K.css(s.sand);g.beginPath();
    const yl=Math.max(Wl,Wh)+2,yt=lev;g.rect(-W*1.5,Math.min(yt,yl),W*3,Math.abs(yl-yt));g.fill();
    if((moving||s.run)&&Wl>Wh&&m<.995){g.beginPath();g.moveTo(-W*.5,yt+1);g.lineTo(0,yt-H*.07);g.lineTo(W*.5,yt+1);g.closePath();g.fill()}g.restore()});
  /* rinnender Sand */
  if((moving||s.run)&&Math.abs(cr)>.6&&amt[cr>0?0:1]>.004&&amt[cr>0?1:0]<.995){g.save();g.rotate(-rot);const lowAmt=amt[cr>0?1:0],end=(H-cap)*(1-Math.pow(lowAmt,.75)*.92);
    g.strokeStyle=K.css(s.sand);g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,end);g.stroke();g.fillStyle=K.css(s.sand);
    for(let i=0;i<8;i++){const t=((o.stat?0:T)*1.6+i/8)%1;g.beginPath();g.arc(Math.sin(i*3.1)*2,t*end,1.8,0,K.TAU);g.fill()}g.restore()}
  /* Glas mit Glanz */
  g.strokeStyle=K.css(s.glass);g.lineWidth=4;g.stroke(A);g.stroke(B);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;
  g.beginPath();g.moveTo(-W*.72,-(H-cap)*.72);g.quadraticCurveTo(-W*.82,-(H-cap)*.45,-W*.55,-(H-cap)*.25);g.stroke();
  /* Rahmen */
  g.fillStyle=K.css(s.frame);const plate=y=>{g.beginPath();g.roundRect?g.roundRect(-W*1.12,y,W*2.24,cap,cap*.35):g.rect(-W*1.12,y,W*2.24,cap);g.fill()};plate(-H);plate(H-cap);
  for(const sx of[-1,1]){g.beginPath();g.roundRect?g.roundRect(sx*W*1.02-5,-H+cap,10,2*(H-cap),5):g.rect(sx*W*1.02-5,-H+cap,10,2*(H-cap));g.fill()}
  g.restore();g.globalAlpha=1}};
