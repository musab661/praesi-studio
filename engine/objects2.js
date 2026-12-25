/* ===== Mehr Leitobjekte (Teil 2) =====
   Gleiche Regeln wie engine/objects.js: Ebene {type:'object', obj:'NAME', state:{…}}, pro Folie ein Zustand.
   Zahlen, Zahlenlisten und Farben gleiten, Listen müssen auf allen Folien gleich lang sein (z. B. stacks:[3,0,0]).
   Alle Objekte: x, y (Mitte bzw. Fußpunkt), a (Deckkraft), meist size oder scale. Farben als '#hex'.
   Text gehört nie auf die Zeichenfläche (HTML daneben), darum zeichnen die Objekte keine Beschriftungen. */
(()=>{const TAU=Math.PI*2,C=K.css,cl=K.clamp,mix=K.mix,sm=O3.smooth;
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const glow=(g,x,y,r,c,a)=>K.glow(g,x,y,r,c,.55*a,1);
const begin=(g,s)=>{const a=cl(s.a);if(a<.01)return false;g.globalAlpha=a;return true};

/* ---------------- Zahnräder: Technik, Wirtschaft, System, Zusammenarbeit ----------------
   n = sichtbare Räder (1–4, ein neues wächst aus dem Eingriffspunkt), turn = Umdrehungen (Klick-Fortschritt),
   spin = Dauerdrehung pro Sekunde, jam 0 → 1 = blockiert (Stillstand, ruckelt) */
OBJ.gears={dur:1.8,rate:s=>s.spin*(1-s.jam),state:{x:960,y:540,size:170,n:3,turn:0,spin:.08,jam:0,c1:'#3E4A5C',c2:'#C77D3A',c3:'#7C8B9C',c4:'#5C7A6B',hub:'#F4F1EA',a:1},ease:{turn:'eio'},
draw(g,s,T,o){if(!begin(g,s))return;const R=[1,.62,.46,.72].map(k=>k*s.size),ang=[0,-.5,.75,2.2];const P=[[0,0]];
  for(let i=1;i<4;i++){const d=R[i-1]+R[i]+s.size*.06;P.push([P[i-1][0]+Math.cos(ang[i])*d,P[i-1][1]+Math.sin(ang[i])*d])}
  const base=s.turn*TAU+o.spin*TAU,sh=s.jam*Math.sin(T*38)*.035,cols=[s.c1,s.c2,s.c3,s.c4];
  const ni=Math.max(0,Math.min(3,s.n-1)),n0=Math.floor(ni),n1=Math.min(3,n0+1),mid=q=>P[n0][q]+(P[n1][q]-P[n0][q])*(ni-n0),cx=s.x-mid(0)*.35,cy=s.y-mid(1)*.35;
  for(let i=0;i<4;i++){const v=sm(cl(s.n-i));if(v<.01)continue;const r=R[i]*v,teeth=Math.max(8,Math.round(R[i]/11)),rot=(i%2?-1:1)*(base+sh)*(R[0]/R[i])+(i%2?Math.PI/teeth:0);
    const px=cx+P[i][0],py=cy+P[i][1];g.save();g.translate(px,py);g.rotate(rot);g.fillStyle=C(cols[i]);g.beginPath();
    for(let k=0;k<teeth;k++){const a0=k/teeth*TAU,w=TAU/teeth;[[a0,.84],[a0+w*.12,1],[a0+w*.45,1],[a0+w*.57,.84]].forEach(([a,f],j)=>{const x=Math.cos(a)*r*f,y=Math.sin(a)*r*f;k||j?g.lineTo(x,y):g.moveTo(x,y)})}
    g.closePath();g.fill();g.fillStyle=C(mix(cols[i],[255,255,255],.12));g.beginPath();g.arc(0,0,r*.66,0,TAU);g.fill();
    g.fillStyle=C(cols[i]);for(let k=0;k<5;k++){g.beginPath();g.arc(Math.cos(k/5*TAU)*r*.4,Math.sin(k/5*TAU)*r*.4,r*.12,0,TAU);g.fill()}
    g.fillStyle=C(s.hub);g.beginPath();g.arc(0,0,r*.14,0,TAU);g.fill();g.restore()}
  g.globalAlpha=1}};

/* ---------------- Rakete: Raumfahrt, Start-up, Wachstum, Fortschritt ----------------
   thrust 0 → 1 = Flamme, lift = Höhe in px (steigt), rot = Neigung (Grad), trail 0 → 1 = Rauchspur */
OBJ.rocket={dur:2,state:{x:1350,y:640,size:110,rot:0,thrust:0,lift:0,trail:0,c:'#ECE8DE',c2:'#C0584A',win:'#3E6FA8',flame:'#F2B544',smoke:'#C9C6BE',a:1},ease:{lift:'eio'},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size,y0=s.y-s.lift,shake=s.thrust>.5&&!o.stat?Math.sin(T*55)*(s.thrust-.5)*3:0;
  if(s.trail>.01){const r=K.rng(5);for(let i=0;i<26;i++){const ph=(T*.5+r())%1,yy=y0+z*1.4+ph*(s.lift+z*2.5),xx=s.x+(r()-.5)*z*.5*(1+ph*2)+Math.sin(T+i)*6;g.globalAlpha=cl(s.a)*s.trail*(1-ph)*.55;g.fillStyle=C(s.smoke);g.beginPath();g.arc(xx,yy,z*(.2+ph*.5),0,TAU);g.fill()}g.globalAlpha=cl(s.a)}
  g.save();g.translate(s.x+shake,y0);g.rotate(s.rot*Math.PI/180);
  if(s.thrust>.01){const L=z*(.8+.9*s.thrust)*(o.stat?1:1+.12*Math.sin(T*31)+.06*Math.sin(T*47));glow(g,0,z*1.35,z*1.4*s.thrust,s.flame,s.thrust);
    const gr=g.createLinearGradient(0,z*1.15,0,z*1.15+L);gr.addColorStop(0,C([255,250,230],.95));gr.addColorStop(.35,C(s.flame,.9));gr.addColorStop(1,C(s.c2,0));g.fillStyle=gr;
    g.beginPath();g.moveTo(-z*.22,z*1.15);g.quadraticCurveTo(-z*.2,z*1.15+L*.5,0,z*1.15+L);g.quadraticCurveTo(z*.2,z*1.15+L*.5,z*.22,z*1.15);g.fill()}
  g.fillStyle=C(s.c2);[-1,1].forEach(d=>{g.beginPath();g.moveTo(d*z*.32,z*.35);g.lineTo(d*z*.72,z*1.05);g.lineTo(d*z*.66,z*1.25);g.lineTo(d*z*.3,z*1.02);g.fill()});
  g.fillStyle=C(s.c);g.beginPath();g.moveTo(0,-z*1.55);g.bezierCurveTo(z*.55,-z*1.05,z*.42,z*.6,z*.3,z*1.15);g.lineTo(-z*.3,z*1.15);g.bezierCurveTo(-z*.42,z*.6,-z*.55,-z*1.05,0,-z*1.55);g.fill();
  g.fillStyle=C(mix(s.c,[0,0,0],.12));g.beginPath();g.moveTo(z*.1,-z*1.4);g.bezierCurveTo(z*.52,-z*.9,z*.4,z*.6,z*.3,z*1.15);g.lineTo(z*.12,z*1.15);g.bezierCurveTo(z*.22,z*.5,z*.3,-z*.8,z*.1,-z*1.4);g.fill();
  g.fillStyle=C(s.c2);g.beginPath();g.moveTo(0,-z*1.55);g.bezierCurveTo(z*.3,-z*1.3,z*.42,-z*1.05,z*.45,-z*.85);g.lineTo(-z*.45,-z*.85);g.bezierCurveTo(-z*.42,-z*1.05,-z*.3,-z*1.3,0,-z*1.55);g.fill();
  g.fillStyle=C(mix(s.c,[0,0,0],.3));g.beginPath();g.arc(0,-z*.3,z*.24,0,TAU);g.fill();g.fillStyle=C(s.win);g.beginPath();g.arc(0,-z*.3,z*.18,0,TAU);g.fill();
  g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.arc(-z*.06,-z*.36,z*.06,0,TAU);g.fill();g.fillStyle=C(s.c2);g.fillRect(-z*.3,z*1.08,z*.6,z*.1);g.restore();g.globalAlpha=1}};

/* ---------------- Glühbirne: Idee, Erfindung, Energie, Aufklärung ----------------
   glow 0 → 1 = leuchtet, rays 0 → 1 = Strahlen, flick = Flackern (unsicher, Stromausfall) */
OBJ.bulb={dur:1.4,state:{x:1350,y:500,size:150,glow:0,rays:0,flick:0,c:'#F2C14E',glass:'#E4E1DA',base:'#8A8F99',wire:'#5A5F6A',a:1},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size,fl=o.stat?1:1-s.flick*(Math.sin(T*23)>.6||Math.sin(T*7.1)>.85?.8:0),G=cl(s.glow)*fl;g.save();g.translate(s.x,s.y);
  glow(g,0,-z*.15,z*3.2,s.c,G*.85);
  if(s.rays>.01){g.strokeStyle=C(s.c,.7*s.rays*fl);g.lineWidth=z*.05;g.lineCap='round';const r0=z*1.3,r1=z*(1.3+.55*s.rays);for(let i=0;i<12;i++){const a=i/12*TAU+T*.08;g.beginPath();g.moveTo(Math.cos(a)*r0,-z*.15+Math.sin(a)*r0);g.lineTo(Math.cos(a)*r1,-z*.15+Math.sin(a)*r1);g.stroke()}}
  g.fillStyle=C(mix(s.glass,s.c,G*.75),.92);g.beginPath();g.arc(0,-z*.15,z,Math.PI*.78,Math.PI*2.22);g.bezierCurveTo(z*.62,z*.6,z*.38,z*.75,z*.36,z*1.05);g.lineTo(-z*.36,z*1.05);g.bezierCurveTo(-z*.38,z*.75,-z*.62,z*.6,Math.cos(Math.PI*.78)*z,-z*.15+Math.sin(Math.PI*.78)*z);g.fill();
  g.strokeStyle=C(mix(s.wire,[255,240,200],G));g.lineWidth=z*.035;g.beginPath();g.moveTo(-z*.14,z*1.0);g.lineTo(-z*.2,-z*.05);for(let i=0;i<=8;i++)g.lineTo(-z*.2+i*z*.05,-z*.05+(i%2?-z*.1:0));g.lineTo(z*.14,z*1.0);g.stroke();
  if(G>.05){g.shadowColor=C(s.c);g.shadowBlur=z*.3*G;g.stroke();g.shadowBlur=0}
  g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(-z*.45,-z*.55,z*.12,z*.28,.5,0,TAU);g.fill();
  for(let i=0;i<4;i++){g.fillStyle=C(i%2?mix(s.base,[255,255,255],.25):s.base);rr(g,-z*.4+i*z*.02,z*1.05+i*z*.14,z*.8-i*z*.04,z*.14,z*.05);g.fill()}
  g.fillStyle=C(mix(s.base,[0,0,0],.3));g.beginPath();g.arc(0,z*1.62,z*.12,0,Math.PI);g.fill();g.restore();g.globalAlpha=1}};

/* ---------------- Atom: Chemie, Physik, Kernkraft, Wissenschaft ----------------
   shells = Elektronen je Schale (Liste, z. B. [2,8,1]), p = Protonen (Kern), excite 0 → 1 = ein Elektron springt nach außen,
   split 0 → 1 = Kernspaltung, hl = hervorgehobene Schale (−1 keine) */
OBJ.atom={dur:1.8,state:{x:1350,y:540,size:330,shells:[2,8,1],p:11,spin:.35,excite:0,split:0,hl:-1,cp:'#C0584A',cn:'#8C93A8',ce:'#2F6F8F',orb:'#9AA2B5',bg:'#ffffff',a:1},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size,ns=s.shells.length,al=cl(s.a);g.save();g.translate(s.x,s.y);
  const Rs=i=>z*(.32+.68*(i+1)/ns);
  for(let i=0;i<ns;i++){const on=s.shells[i]>.05;if(!on)continue;g.strokeStyle=C(s.hl===i?s.ce:s.orb,s.hl>=0&&s.hl!==i?.25:.55);g.lineWidth=s.hl===i?4:2;g.beginPath();g.arc(0,0,Rs(i),0,TAU);g.stroke();
    const n=Math.round(s.shells[i]),last=i===ns-1;for(let k=0;k<n;k++){let r=Rs(i);const ex=last&&k===0?sm(cl(s.excite)):0;r+=ex*z*.32;
      const a=k/n*TAU+o.spin/(i+1)+i;const ex2=ex>0?ex:0;g.globalAlpha=al*(s.hl>=0&&s.hl!==i?.35:1);if(ex2)glow(g,Math.cos(a)*r,Math.sin(a)*r,z*.12,s.ce,ex2);
      g.fillStyle=C(s.ce);g.beginPath();g.arc(Math.cos(a)*r,Math.sin(a)*r,z*.035,0,TAU);g.fill();g.globalAlpha=al}
    if(last&&s.excite>.01){g.setLineDash([6,8]);g.strokeStyle=C(s.ce,.4*s.excite);g.beginPath();g.arc(0,0,Rs(i)+z*.32,0,TAU);g.stroke();g.setLineDash([])}}
  const N=Math.max(1,Math.round(s.p))*2,br=z*.042,sp=sm(cl(s.split));if(sp>.01)glow(g,0,0,z*.6*Math.sin(sp*Math.PI),[255,230,170],1);
  for(let i=0;i<N;i++){const r=br*1.05*Math.sqrt(i),a=i*2.39996,x=Math.cos(a)*r,y=Math.sin(a)*r,side=x<0?-1:1;g.fillStyle=C(i%2?s.cn:s.cp);g.beginPath();g.arc(x+side*sp*z*.3,y,br,0,TAU);g.fill();
    g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(x+side*sp*z*.3-br*.3,y-br*.3,br*.35,0,TAU);g.fill()}
  if(sp>.01)for(let k=0;k<3;k++){const a=-1.2+k*1.2,d=sp*z*.9;g.fillStyle=C(s.cn);g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d*.8,br,0,TAU);g.fill()}
  g.restore();g.globalAlpha=1}};

/* ---------------- Münzen: Geld, Wirtschaft, Ungleichheit, Steuern ----------------
   stacks = Münzen je Stapel (Liste, gleiche Länge auf allen Folien), flip 0 → 1 = eine Münze dreht sich darüber (Zufall, Wette) */
OBJ.coins={dur:1.6,state:{x:1300,y:820,size:90,stacks:[6],gap:1.6,flip:0,c:'#D4A84A',edge:'#A9802F',a:1},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size,n=s.stacks.length,h=z*.17,coin=(x,y,sx=1)=>{const w=z/2*Math.abs(sx);g.fillStyle=C(s.edge);g.beginPath();g.ellipse(x,y+h*.5,w,z*.17,0,0,TAU);g.fill();g.fillRect(x-w,y,2*w,h*.5);
    g.fillStyle=C(sx<0?mix(s.c,[0,0,0],.15):s.c);g.beginPath();g.ellipse(x,y,w,z*.17,0,0,TAU);g.fill();g.strokeStyle=C(s.edge,.6);g.lineWidth=2;g.beginPath();g.ellipse(x,y,w*.72,z*.12,0,0,TAU);g.stroke()};
  for(let j=0;j<n;j++){const v=Math.max(0,s.stacks[j]),full=Math.floor(v+1e-6),fr=v-full,x=s.x+(j-(n-1)/2)*z*s.gap;
    for(let k=0;k<full;k++)coin(x+Math.sin(k*1.7+j)*z*.03,s.y-k*h);if(fr>.02){const drop=(1-fr)*z*2.2;g.globalAlpha=cl(s.a)*sm(fr*1.4);coin(x,s.y-full*h-drop);g.globalAlpha=cl(s.a)}}
  if(s.flip>.01){const tot=Math.max(...s.stacks),y=s.y-tot*h-z*1.2-Math.abs(Math.sin(T*2))*z*.4*(o.stat?0:1);g.globalAlpha=cl(s.a)*s.flip;coin(s.x,y,o.stat?1:Math.cos(T*6));g.globalAlpha=cl(s.a)}
  g.globalAlpha=1}};

/* ---------------- Kompass: Orientierung, Entdeckung, Richtung, Werte ----------------
   dir = Richtung der Nadel in Grad (0 = Norden), wobble = Zittern, letters = Himmelsrichtungen ('N,O,S,W' oder 'N,E,S,W') */
OBJ.compass={dur:2.2,state:{x:1350,y:540,size:230,dir:0,wobble:1,letters:'N,O,S,W',c:'#C0584A',ink:'#2B3140',face:'#F6F2E9',ring:'#B08D57',a:1},ease:{dir:'bouncy'},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size;g.save();g.translate(s.x,s.y);
  g.fillStyle=C(s.ring);g.beginPath();g.arc(0,0,z*1.08,0,TAU);g.fill();g.fillStyle=C(s.face);g.beginPath();g.arc(0,0,z,0,TAU);g.fill();
  g.strokeStyle=C(s.ink,.6);for(let i=0;i<72;i++){const a=i/72*TAU,L=i%18===0?.14:i%9===0?.09:.05;g.lineWidth=i%9===0?2.5:1.2;g.beginPath();g.moveTo(Math.sin(a)*z*.93,-Math.cos(a)*z*.93);g.lineTo(Math.sin(a)*z*(.93-L),-Math.cos(a)*z*(.93-L));g.stroke()}
  g.fillStyle=C(s.ink,.08);for(let i=0;i<8;i++){const a=i/8*TAU,L=i%2?.45:.7;g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(a-.12)*z*.14,-Math.cos(a-.12)*z*.14);g.lineTo(Math.sin(a)*z*L,-Math.cos(a)*z*L);g.lineTo(Math.sin(a+.12)*z*.14,-Math.cos(a+.12)*z*.14);g.fill()}
  const L=String(s.letters).split(',');g.fillStyle=C(s.ink);g.font=`700 ${Math.round(z*.15)}px ${getComputedStyle(document.documentElement).getPropertyValue('--fd')||'serif'}, serif`;g.textAlign='center';g.textBaseline='middle';
  L.forEach((t,i)=>{const a=i/4*TAU;g.fillStyle=i?C(s.ink):C(s.c);g.fillText(t,Math.sin(a)*z*.66,-Math.cos(a)*z*.66)});
  const d=(s.dir+(o.stat?0:s.wobble*(Math.sin(T*1.7)*2.2+Math.sin(T*3.1)*.8)))*Math.PI/180;g.rotate(d);
  g.fillStyle=C(s.c);g.beginPath();g.moveTo(0,-z*.78);g.lineTo(z*.09,0);g.lineTo(-z*.09,0);g.fill();g.fillStyle=C(s.ink);g.beginPath();g.moveTo(0,z*.78);g.lineTo(z*.09,0);g.lineTo(-z*.09,0);g.fill();
  g.fillStyle=C(s.ring);g.beginPath();g.arc(0,0,z*.06,0,TAU);g.fill();g.restore();
  g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(s.x-z*.35,s.y-z*.45,z*.35,z*.16,-.6,0,TAU);g.fill();g.globalAlpha=1}};

/* ---------------- Kerze: Erinnerung, Zeit, Religion, Hoffnung ----------------
   burn 0 → 1 = brennt herunter, lit 1/0 = Flamme an/aus (aus: Rauch steigt), wind = Flackern */
OBJ.candle={dur:1.8,state:{x:1350,y:860,size:80,burn:0,lit:1,wind:.3,c:'#F1EBDD',flame:'#F2B544',smoke:'#9A9890',a:1},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size,H=z*4.6*(1-cl(s.burn)*.82),top=s.y-H,al=cl(s.a);
  g.fillStyle=C(mix(s.c,[0,0,0],.08));g.beginPath();g.ellipse(s.x,s.y,z*1.2,z*.25,0,0,TAU);g.fill();
  const gr=g.createLinearGradient(s.x-z/2,0,s.x+z/2,0);gr.addColorStop(0,C(mix(s.c,[0,0,0],.12)));gr.addColorStop(.4,C(s.c));gr.addColorStop(1,C(mix(s.c,[0,0,0],.18)));g.fillStyle=gr;
  g.beginPath();g.moveTo(s.x-z/2,s.y);g.lineTo(s.x-z/2,top+z*.1);g.quadraticCurveTo(s.x,top-z*.08,s.x+z/2,top+z*.1);g.lineTo(s.x+z/2,s.y);g.fill();
  g.fillStyle=C(s.c);g.beginPath();g.moveTo(s.x+z*.18,top+z*.05);g.quadraticCurveTo(s.x+z*.26,top+z*.6,s.x+z*.2,top+z*.75);g.arc(s.x+z*.2,top+z*.75,z*.06,0,Math.PI);g.fill();
  g.strokeStyle='#3a332b';g.lineWidth=3;g.beginPath();g.moveTo(s.x,top);g.lineTo(s.x+Math.sin(T)*1,top-z*.25);g.stroke();
  const L=cl(s.lit);if(L>.01){const sw=o.stat?0:(Math.sin(T*3.3)*.6+Math.sin(T*7.7)*.4)*(.15+s.wind),fh=z*1.1*L*(o.stat?1:1+.06*Math.sin(T*9));glow(g,s.x,top-z*.6,z*3,s.flame,L*.9);
    g.save();g.translate(s.x,top-z*.2);g.rotate(sw*.12);const fg=g.createLinearGradient(0,0,0,-fh);fg.addColorStop(0,C([90,120,200],.7*L));fg.addColorStop(.25,C(s.flame,L));fg.addColorStop(1,C([255,245,220],.2*L));
    g.fillStyle=fg;g.beginPath();g.moveTo(0,z*.05);g.bezierCurveTo(z*.32,-fh*.2,z*.18+sw*z*.3,-fh*.7,sw*z*.4,-fh);g.bezierCurveTo(-z*.18+sw*z*.3,-fh*.7,-z*.32,-fh*.2,0,z*.05);g.fill();g.restore()}
  if(L<.6&&!o.stat){g.strokeStyle=C(s.smoke,.45*(1-L/.6)*al);g.lineWidth=3;g.beginPath();for(let i=0;i<40;i++){const yy=top-z*.25-i*z*.09,xx=s.x+Math.sin(i*.35-T*2)*i*.7;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke()}
  g.globalAlpha=1}};

/* ---------------- Sonnensystem: Raumfahrt, Physik, Weltbild, Größenordnungen ----------------
   n = sichtbare Planeten (0–8, von innen), focus = Planet im Fokus (0 = Merkur … 7 = Neptun, −1 keiner), scale = Zoom,
   tilt = Neigung der Bahnen (0.2 flach … 1 von oben), spin = Tempo. Abstände und Größen sind nicht maßstabsgetreu (so sagen!) */
OBJ.orbit={dur:2,state:{x:960,y:560,scale:1,n:8,focus:-1,tilt:.35,spin:.25,sun:'#F2B544',orb:'#9AA2B5',a:1},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.scale,al=cl(s.a),cols=['#A9A49B','#D9B77E','#4F8FB8','#C0684A','#C9A27C','#D8C08E','#8FC1C9','#5470B8'],rad=[7,11,12,9,30,25,18,17];
  const P=[];for(let i=0;i<8;i++){const R=(110+i*62)*z,v=sm(cl(s.n-i)),a=i*1.9+o.spin*1.6/Math.pow(1+i*.6,1.5);if(v<.01)continue;
    g.strokeStyle=C(s.orb,(s.focus>=0&&s.focus!==i?.18:.4)*v);g.lineWidth=s.focus===i?3:1.5;g.beginPath();g.ellipse(s.x,s.y,R,R*s.tilt,0,0,TAU);g.stroke();P.push({i,x:s.x+Math.cos(a)*R,y:s.y+Math.sin(a)*R*s.tilt,r:rad[i]*z*v*(s.focus===i?1.6:1),d:Math.sin(a)})}
  const sun=()=>{glow(g,s.x,s.y,70*z*2.4,s.sun,1);g.fillStyle=C(s.sun);g.beginPath();g.arc(s.x,s.y,52*z,0,TAU);g.fill()};
  P.sort((a,b)=>a.d-b.d);let drawn=false;P.forEach(p=>{if(p.d>0&&!drawn){sun();drawn=true}g.globalAlpha=al*(s.focus>=0&&s.focus!==p.i?.35:1);if(s.focus===p.i)glow(g,p.x,p.y,p.r*3,cols[p.i],.8);
    g.fillStyle=cols[p.i];g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill();if(p.i===5){g.strokeStyle=C(cols[5],.8);g.lineWidth=3*z;g.beginPath();g.ellipse(p.x,p.y,p.r*2,p.r*.6,-.3,0,TAU);g.stroke()}
    g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(p.x+p.r*.3,p.y+p.r*.2,p.r*.85,-.8,2.4);g.fill();g.globalAlpha=al});if(!drawn)sun();g.globalAlpha=1}};

/* ---------------- Skyline: Stadt, Urbanisierung, Industrie, Wohnen ----------------
   y = Boden, w = Breite, grow 0 → 1 = Häuser wachsen (von links), lights 0 → 1 = Fenster leuchten, n = Zahl der Häuser */
OBJ.skyline={dur:2.2,state:{x:1300,y:900,w:900,n:14,grow:1,lights:0,seed:5,c:'#3A4254',c2:'#6A7388',win:'#F2C14E',a:1},ease:{grow:'eio'},
draw(g,s,T,o){if(!begin(g,s))return;const r=K.rng(s.seed),n=Math.round(s.n),B=[];let x=s.x-s.w/2;const bw=s.w/n;
  for(let i=0;i<n;i++){const w=bw*(.7+r()*.5),h=(.25+r()*.75)*s.w*.45*(i%5===2?1.3:1),back=r()<.35;B.push({x:x+(bw-w)/2+(back?bw*.3:0),w,h:back?h*1.2:h,back,i,rk:r()});x+=bw}
  [true,false].forEach(bk=>B.filter(b=>b.back===bk).forEach(b=>{const gv=sm(cl(s.grow*1.6-b.i/n*.6)),h=b.h*gv;if(h<1)return;g.fillStyle=C(bk?s.c2:s.c);g.fillRect(b.x,s.y-h,b.w,h);
    if(!bk&&b.h>s.w*.38){g.fillRect(b.x+b.w/2-2,s.y-h-30*gv,4,30*gv)}
    if(s.lights>.01&&!bk){const cw=b.w/4;for(let yy=s.y-h+14;yy<s.y-20;yy+=26)for(let k=0;k<3;k++){const q=((b.i*31+k*7+Math.round(yy)*3)%97)/97;if(q<s.lights){g.fillStyle=C(s.win,.85);g.fillRect(b.x+cw*(k+.6),yy,cw*.55,12)}}}}));
  g.globalAlpha=1}};

/* ---------------- Gefäß mit Pegel: Ressourcen, Klima, Chemie, Anteil ----------------
   level 0 → 1 = Füllstand (schwappt beim Ändern), marks = Skala, bubbles 0 → 1 = Bläschen (Reaktion, Kochen) */
OBJ.vessel={dur:2,state:{x:1350,y:560,size:200,level:.5,wave:1,marks:1,bubbles:0,c:'#4F8FB8',glass:'#9AA2B5',a:1},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size,W=z,H=z*1.7,x0=s.x-W/2,y0=s.y-H/2,lv=cl(s.level),slosh=o.stat?0:Math.min(1,Math.abs((o.to&&o.to.level||lv)-lv)*4+.15)*s.wave;
  const ly=y0+H-(H-12)*lv-6;g.save();g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+W*.04,y0+H-14);g.quadraticCurveTo(x0+W*.05,y0+H,x0+W*.16,y0+H);g.lineTo(x0+W*.84,y0+H);g.quadraticCurveTo(x0+W*.95,y0+H,x0+W*.96,y0+H-14);g.lineTo(x0+W,y0);g.closePath();g.clip();
  if(lv>.005){g.fillStyle=C(s.c,.82);g.beginPath();g.moveTo(x0-5,y0+H+5);for(let x=x0-5;x<=x0+W+5;x+=6){g.lineTo(x,ly+Math.sin((x-x0)/W*TAU*1.2+T*2.2)*7*slosh+Math.sin((x-x0)/W*TAU*2.7-T*3.1)*3*slosh)}g.lineTo(x0+W+5,y0+H+5);g.fill();
    g.fillStyle=C(mix(s.c,[255,255,255],.35),.5);g.fillRect(x0,ly+4,W,5);
    if(s.bubbles>.01&&!o.stat){const r=K.rng(3);for(let i=0;i<22;i++){const ph=(T*(.3+r()*.4)+r())%1,bx=x0+W*(.12+r()*.76)+Math.sin(T*3+i)*4,by=y0+H-ph*(y0+H-ly);g.strokeStyle=C([255,255,255],.6*s.bubbles);g.lineWidth=2;g.beginPath();g.arc(bx,by,3+r()*6,0,TAU);g.stroke()}}}
  g.restore();g.strokeStyle=C(s.glass);g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(x0-12,y0-8);g.lineTo(x0,y0);g.lineTo(x0+W*.04,y0+H-14);g.quadraticCurveTo(x0+W*.05,y0+H,x0+W*.16,y0+H);g.lineTo(x0+W*.84,y0+H);g.quadraticCurveTo(x0+W*.95,y0+H,x0+W*.96,y0+H-14);g.lineTo(x0+W,y0);g.stroke();
  if(s.marks>.01){g.strokeStyle=C(s.glass,s.marks);g.lineWidth=2.5;for(let i=1;i<10;i++){const yy=y0+H-6-(H-12)*i/10;g.beginPath();g.moveTo(x0+W*.06,yy);g.lineTo(x0+W*(i%5?.14:.24),yy);g.stroke()}}
  g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x0+W*.8,y0+H*.12,W*.05,H*.6);g.globalAlpha=1}};

/* ---------------- Batterie: Energie, Kraft, Erschöpfung, E-Mobilität ----------------
   charge 0 → 1 (Farbe wechselt von rot nach grün, unter 15 % blinkt sie), bolt 0 → 1 = Blitz (lädt) */
OBJ.battery={dur:1.6,state:{x:1350,y:540,size:140,charge:1,seg:5,bolt:0,c:'#2B3140',full:'#5FA883',low:'#C0584A',a:1},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size,W=z*2.5,H=z,x0=s.x-W/2,y0=s.y-H/2,ch=cl(s.charge),n=Math.round(s.seg),col=mix(s.low,s.full,sm(cl((ch-.1)/.6)));
  const blink=ch<.16&&!o.stat?(Math.sin(T*6)>0?1:.35):1;g.strokeStyle=C(s.c);g.lineWidth=z*.08;rr(g,x0,y0,W,H,z*.16);g.stroke();g.fillStyle=C(s.c);rr(g,x0+W+z*.04,s.y-H*.22,z*.16,H*.44,z*.05);g.fill();
  const pad=z*.12,iw=W-pad*2,sw=(iw-(n-1)*z*.06)/n;g.globalAlpha=cl(s.a)*blink;for(let i=0;i<n;i++){const f=cl(ch*n-i);if(f<=0)continue;g.fillStyle=C(col);rr(g,x0+pad+i*(sw+z*.06),y0+pad,sw*f,H-pad*2,z*.05);g.fill()}
  g.globalAlpha=cl(s.a);if(s.bolt>.01){const b=s.bolt;g.save();g.translate(s.x,s.y);g.scale(b,b);glow(g,0,0,z*.9,[255,240,180],.6);g.fillStyle='#fff';g.strokeStyle=C(s.c);g.lineWidth=z*.05;
    g.beginPath();g.moveTo(z*.1,-z*.52);g.lineTo(-z*.28,z*.06);g.lineTo(-z*.02,z*.06);g.lineTo(-z*.12,z*.52);g.lineTo(z*.28,-z*.08);g.lineTo(z*.02,-z*.08);g.closePath();g.fill();g.stroke();g.restore()}g.globalAlpha=1}};

/* ---------------- Schloss: Sicherheit, Datenschutz, Freiheit, Geheimnis ----------------
   open 0 → 1 = Bügel springt auf, key 0 → 1 = Schlüssel kommt und dreht sich, glow = Lichtschein */
OBJ.lock={dur:1.6,state:{x:1350,y:560,size:150,open:0,key:0,glow:0,c:'#C9A44C',dark:'#2B3140',a:1},ease:{open:'bouncy'},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size,op=s.open;g.save();g.translate(s.x,s.y);glow(g,0,0,z*2.2,s.c,s.glow);
  g.save();g.translate(z*.42,-z*.35-op*z*.45);g.rotate(-op*.5);g.strokeStyle=C(mix(s.c,[0,0,0],.25));g.lineWidth=z*.2;g.lineCap='butt';g.beginPath();g.moveTo(-z*.84,z*.1+op*z*.0);g.lineTo(-z*.84,-z*.25);g.arc(-z*.42,-z*.25,z*.42,Math.PI,0);g.lineTo(0,z*.1);g.stroke();g.restore();
  const gr=g.createLinearGradient(0,-z*.4,0,z*.8);gr.addColorStop(0,C(mix(s.c,[255,255,255],.2)));gr.addColorStop(1,C(mix(s.c,[0,0,0],.15)));g.fillStyle=gr;rr(g,-z*.7,-z*.4,z*1.4,z*1.2,z*.18);g.fill();
  g.fillStyle=C(s.dark);g.beginPath();g.arc(0,z*.08,z*.13,0,TAU);g.fill();g.beginPath();g.moveTo(-z*.06,z*.12);g.lineTo(z*.06,z*.12);g.lineTo(z*.09,z*.42);g.lineTo(-z*.09,z*.42);g.fill();
  if(s.key>.01){const k=cl(s.key),slide=sm(cl(k*1.6)),turn=sm(cl((k-.6)/.4)),dx=(1-slide)*z*1.8;g.save();g.translate(dx,z*.2);g.scale(Math.cos(turn*Math.PI*.38),1);g.globalAlpha=cl(s.a)*sm(cl(k*3));
    g.fillStyle=C(mix(s.c,[255,255,255],.4));g.strokeStyle=C(s.dark);g.lineWidth=3;g.beginPath();g.arc(z*.55,0,z*.18,0,TAU);g.fill();g.stroke();g.fillRect(0,-z*.04,z*.4,z*.08);g.fillRect(z*.06,z*.04,z*.06,z*.08);g.fillRect(z*.18,z*.04,z*.05,z*.12);g.restore()}
  g.restore();g.globalAlpha=1}};

/* ---------------- Dominosteine: Ursache und Wirkung, Kettenreaktion, Kipppunkt ----------------
   fall 0 → 1 = Steine fallen nacheinander (Zwischenwerte: nur die ersten), n = Zahl, w = Breite der Reihe, y = Boden */
OBJ.domino={dur:2.6,state:{x:1250,y:820,w:1000,n:10,size:150,fall:0,c:'#2B3140',dot:'#F4F1EA',hl:-1,hc:'#C0584A',a:1},ease:{fall:'linear'},
draw(g,s,T,o){if(!begin(g,s))return;const n=Math.round(s.n),H=s.size,Wd=H*.36,sp=s.w/(n-.4),x0=s.x-s.w/2,lean=Math.atan2(sp-Wd,H)*0,maxA=Math.acos(Math.min(1,(sp-Wd)/H));
  for(let i=0;i<n;i++){const p=cl(s.fall*(n+1)-i),last=i===n-1,A=(last?Math.PI/2:Math.PI/2-maxA)*sm(p);g.save();g.translate(x0+i*sp+Wd,s.y);g.rotate(A);g.fillStyle=C(i===s.hl?s.hc:s.c);rr(g,-Wd,-H,Wd,H,6);g.fill();
    g.fillStyle=C(s.dot);g.fillRect(-Wd*.85,-H/2-1,Wd*.7,2);const pip=(px,py)=>{g.beginPath();g.arc(-Wd/2+px*Wd*.25,py,Wd*.09,0,TAU);g.fill()};pip(0,-H*.75);pip(-1,-H*.3);pip(1,-H*.2);g.restore()}
  g.globalAlpha=1}};

/* ---------------- Berg mit Weg: Ziel, Fortschritt, Herausforderung, Lebensweg ----------------
   prog 0 → 1 = Kletterer auf dem Weg nach oben, flag 0 → 1 = Fahne auf dem Gipfel, snow = Schneekappe */
OBJ.mountain={dur:2.4,state:{x:1300,y:900,w:900,h:560,prog:0,flag:0,snow:1,c:'#5E6E73',c2:'#8C9AA0',path:'#C0584A',snowc:'#F4F1EA',a:1},ease:{prog:'eio'},
draw(g,s,T,o){if(!begin(g,s))return;const W=s.w,H=s.h,x0=s.x-W/2,pk=[s.x+W*.08,s.y-H];
  const prof=[[x0,s.y],[x0+W*.18,s.y-H*.35],[x0+W*.3,s.y-H*.3],[x0+W*.45,s.y-H*.72],[pk[0],pk[1]],[x0+W*.72,s.y-H*.62],[x0+W*.82,s.y-H*.45],[x0+W,s.y]];
  g.fillStyle=C(s.c2);g.beginPath();g.moveTo(x0+W*.55,s.y);g.lineTo(x0+W*.85,s.y-H*.55);g.lineTo(x0+W*1.08,s.y);g.fill();
  g.fillStyle=C(s.c);g.beginPath();prof.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill();
  if(s.snow>.01){g.fillStyle=C(s.snowc,s.snow);g.beginPath();g.moveTo(pk[0],pk[1]);g.lineTo(pk[0]+W*.09,pk[1]+H*.2);g.lineTo(pk[0]+W*.04,pk[1]+H*.16);g.lineTo(pk[0]-W*.01,pk[1]+H*.23);g.lineTo(pk[0]-W*.05,pk[1]+H*.15);g.lineTo(pk[0]-W*.1,pk[1]+H*.2);g.closePath();g.fill()}
  const path=K.resample([[x0+W*.12,s.y-6],[x0+W*.35,s.y-H*.2],[x0+W*.25,s.y-H*.32],[x0+W*.44,s.y-H*.5],[x0+W*.38,s.y-H*.62],[x0+W*.5,s.y-H*.8],[pk[0]-6,pk[1]+10]],120);
  g.setLineDash([4,10]);g.strokeStyle=C(s.snowc,.55);g.lineWidth=3;g.beginPath();path.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.setLineDash([]);
  const m=Math.round(cl(s.prog)*(path.length-1));if(m>0){g.strokeStyle=C(s.path);g.lineWidth=5;g.lineCap='round';g.beginPath();for(let i=0;i<=m;i++)i?g.lineTo(path[i][0],path[i][1]):g.moveTo(path[i][0],path[i][1]);g.stroke()}
  if(s.prog>.005){const p=path[m];glow(g,p[0],p[1],30,s.path,.8);g.fillStyle=C(s.path);g.beginPath();g.arc(p[0],p[1],9,0,TAU);g.fill()}
  if(s.flag>.01){const f=sm(cl(s.flag)),ph=80*f,fx=pk[0],fy=pk[1];g.strokeStyle=C(mix(s.c,[0,0,0],.4));g.lineWidth=4;g.beginPath();g.moveTo(fx,fy);g.lineTo(fx,fy-ph);g.stroke();
    g.fillStyle=C(s.path);g.beginPath();g.moveTo(fx,fy-ph);for(let i=0;i<=10;i++)g.lineTo(fx+i*5*f,fy-ph+Math.sin(i*.6-T*4)*3*f+i*.2);for(let i=10;i>=0;i--)g.lineTo(fx+i*5*f,fy-ph+28*f+Math.sin(i*.6-T*4)*3*f-i*.6);g.fill()}
  g.globalAlpha=1}};

/* ---------------- Feder schreibt: Literatur, Geschichte, Verträge, Verfassung ----------------
   write 0 → 1 = Zeilen schreiben sich (Schnörkel, kein lesbarer Text), lines = Zahl der Zeilen, w = Breite, pot = Tintenfass */
OBJ.quill={dur:2.6,state:{x:1300,y:440,w:520,lines:4,write:0,pot:1,ink:'#2B3140',feather:'#EDE6D6',vane:'#C9BFA8',a:1},ease:{write:'linear'},
draw(g,s,T,o){if(!begin(g,s))return;const n=Math.max(1,Math.round(s.lines)),lh=70,x0=s.x-s.w/2,y0=s.y-(n-1)*lh/2,wr=cl(s.write)*n;let tip=[x0,y0];
  g.strokeStyle=C(s.ink);g.lineWidth=3;g.lineCap='round';g.lineJoin='round';
  for(let l=0;l<n;l++){const f=cl(wr-l);if(f<=0)continue;const r=K.rng(l*13+5),len=s.w*(l===n-1?.62:1),N=Math.round(160*f);g.beginPath();let px,py;const fr=[r()*3,r()*3,r()*3];
    for(let i=0;i<=N;i++){const t=i/160,x=x0+t*len,u=t*len/22;const y=y0+l*lh-Math.abs(Math.sin(u*1.1+fr[0]))*14*(.6+.4*Math.sin(u*.37+fr[1]))+Math.sin(u*2.3+fr[2])*4;px=x+Math.cos(u*3.1)*5;py=y;i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke();if(f<1||l===Math.floor(wr))tip=[px,py]}
  if(s.write<.002)tip=[x0,y0];const bob=o.stat?0:Math.sin(T*9)*3*(s.write>0&&s.write<1?1:0);g.save();g.translate(tip[0],tip[1]+bob);g.rotate(-.55);
  g.fillStyle=C(s.feather);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(30,-60,60,-200,20,-330);g.bezierCurveTo(-10,-220,-6,-90,0,0);g.fill();
  g.fillStyle=C(s.vane,.7);g.beginPath();g.moveTo(4,-40);g.bezierCurveTo(40,-120,46,-230,20,-330);g.lineTo(16,-300);g.bezierCurveTo(30,-200,26,-110,4,-40);g.fill();
  g.strokeStyle=C(mix(s.feather,[0,0,0],.35));g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(18,-160,20,-330);g.stroke();g.fillStyle=C(s.ink);g.beginPath();g.moveTo(0,0);g.lineTo(-3,-18);g.lineTo(4,-18);g.fill();g.restore();
  if(s.pot>.01){const px=x0-110,py=y0+(n-1)*lh+60;g.globalAlpha=cl(s.a)*s.pot;g.fillStyle=C(s.ink);rr(g,px-40,py-50,80,60,12);g.fill();g.fillStyle=C(mix(s.ink,[255,255,255],.2));g.fillRect(px-22,py-62,44,14);g.globalAlpha=cl(s.a)}
  g.globalAlpha=1}};

/* ---------------- Thermometer: Klima, Fieber, Stimmung, Konflikt ----------------
   temp = Wert zwischen lo und hi, Farbe wechselt von kalt nach heiß. Skala ohne Zahlen (Zahlen als HTML daneben) */
OBJ.thermo={dur:2,state:{x:1400,y:540,h:560,temp:15,lo:-10,hi:40,cold:'#4F8FB8',hot:'#C0584A',glass:'#9AA2B5',a:1},ease:{temp:'eio'},
draw(g,s,T,o){if(!begin(g,s))return;const H=s.h,w=H*.08,f=cl((s.temp-s.lo)/(s.hi-s.lo)),col=mix(s.cold,s.hot,f),top=s.y-H/2,bot=s.y+H/2-w*1.4;
  g.fillStyle='rgba(255,255,255,.75)';rr(g,s.x-w/2,top,w,H-w,w/2);g.fill();g.beginPath();g.arc(s.x,bot,w*1.25,0,TAU);g.fill();
  const lvl=bot-(bot-top-w*.6)*f;g.fillStyle=C(col);rr(g,s.x-w*.26,lvl,w*.52,bot-lvl,w*.26);g.fill();g.beginPath();g.arc(s.x,bot,w*.95,0,TAU);g.fill();
  g.strokeStyle=C(s.glass);g.lineWidth=4;rr(g,s.x-w/2,top,w,H-w,w/2);g.stroke();g.beginPath();g.arc(s.x,bot,w*1.25,0,TAU);g.stroke();
  g.strokeStyle=C(s.glass);g.lineWidth=2.5;for(let i=0;i<=10;i++){const yy=bot-(bot-top-w*.6)*i/10;g.beginPath();g.moveTo(s.x+w*.7,yy);g.lineTo(s.x+w*(i%5?1.1:1.5),yy);g.stroke()}
  g.fillStyle='rgba(255,255,255,.55)';g.fillRect(s.x-w*.32,top+w*.6,w*.12,H*.6);g.globalAlpha=1}};

/* ---------------- Herz: Gesundheit, Gefühle, Medizin, Leben ----------------
   bpm = Schläge pro Minute, ecg 0/1 = EKG-Linie darunter, crack 0 → 1 = Herz bricht in zwei Hälften */
OBJ.heart={dur:1.6,state:{x:1350,y:480,size:200,bpm:62,ecg:1,crack:0,c:'#C0584A',a:1},
draw(g,s,T,o){if(!begin(g,s))return;const beat=t=>{const p=(t*s.bpm/60)%1;return Math.exp(-(((p-.1)/.05)**2))+.5*Math.exp(-(((p-.3)/.06)**2))};
  const b=o.stat||s.bpm<=0?0:beat(T)*(1-s.crack),k=s.size*(1+.07*b),cr=sm(cl(s.crack));
  const half=side=>{g.save();g.translate(s.x+side*cr*s.size*.18,s.y+cr*s.size*.06);g.rotate(side*cr*.18);g.scale(k/100,k/100);g.fillStyle=C(s.c);g.beginPath();g.moveTo(0,30);
    if(side<0){g.bezierCurveTo(-10,18,-55,-5,-55,-38);g.bezierCurveTo(-55,-62,-28,-75,0,-48)}else{g.bezierCurveTo(10,18,55,-5,55,-38);g.bezierCurveTo(55,-62,28,-75,0,-48)}
    if(cr>.01){g.lineTo(-side*6,-30);g.lineTo(side*5,-12);g.lineTo(-side*4,6)}g.closePath();g.fill();if(side<0){g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.ellipse(-28,-45,12,7,-.6,0,TAU);g.fill()}g.restore()};
  half(-1);half(1);
  if(s.ecg>.01){const x0=s.x-420,x1=s.x+420,y=s.y+s.size*1.1;g.strokeStyle=C(s.c,.85*s.ecg);g.lineWidth=4;g.lineJoin='round';g.beginPath();
    for(let x=x0;x<=x1;x+=3){const tt=T-(x1-x)/420,ph=(tt*s.bpm/60)%1,fade=cl((x-x0)/120)*cl((x1-x)/120),on=o.stat||s.bpm<=0?0:1;const yy=y-70*(Math.exp(-(((ph-.1)/.015)**2))-.3*Math.exp(-(((ph-.13)/.015)**2)))*fade*on;x===x0?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke()}
  g.globalAlpha=1}};

/* ---------------- Kette: Freiheit, Abhängigkeit, Lieferkette, Zusammenhalt ----------------
   brk 0 → 1 = ein Glied bricht (at = welches), die Enden fallen auseinander, n = Zahl der Glieder, w = Länge */
OBJ.chain={dur:2,state:{x:960,y:540,w:1100,n:11,at:5,brk:0,sway:1,c:'#8C93A8',hc:'#C0584A',a:1},ease:{brk:'bouncy'},
draw(g,s,T,o){if(!begin(g,s))return;const n=Math.round(s.n),L=s.w/n,x0=s.x-s.w/2+L/2,b=cl(s.brk),at=Math.round(s.at);
  for(let i=0;i<n;i++){const side=i<at?-1:i>at?1:0,dist=Math.abs(i-at),off=side*b*60,drop=side?b*dist*dist*1.6:0,sw=o.stat?0:Math.sin(T*1.2+i*.5)*3*s.sway;const cx=x0+i*L+off,cy=s.y+drop+sw;
    g.save();g.translate(cx,cy);g.rotate(side*b*.05*dist);g.strokeStyle=C(i===at&&b>0?s.hc:s.c);g.lineWidth=L*.13;
    if(i%2===0){if(i===at&&b>.01){[-1,1].forEach(d=>{g.save();g.translate(d*b*30,b*20);g.rotate(d*b*.6);g.beginPath();g.ellipse(0,0,L*.62,L*.32,0,d<0?Math.PI*.6:-Math.PI*.4,d<0?Math.PI*1.4:Math.PI*.4);g.stroke();g.restore()})}
      else{g.beginPath();g.ellipse(0,0,L*.62,L*.32,0,0,TAU);g.stroke()}}
    else{if(i===at&&b>.01){[-1,1].forEach(d=>{g.beginPath();g.moveTo(d*(L*.15+b*30),-L*.08);g.lineTo(d*(L*.6+b*30),-L*.08);g.stroke()})}else{g.beginPath();g.moveTo(-L*.6,0);g.lineTo(L*.6,0);g.stroke()}}
    g.restore()}
  g.globalAlpha=1}};

/* ---------------- Wolke: Wetter, Klima, Stimmung, Krise ----------------
   rain 0 → 1 = Regen, storm 0 → 1 = dunkel mit Blitzen, sun 0 → 1 = Sonne kommt dahinter hervor */
OBJ.cloud={dur:1.8,state:{x:1350,y:420,size:1,rain:0,storm:0,sun:0,c:'#E3E6EC',dark:'#6E7686',sunc:'#F2B544',drop:'#6E9CD6',a:1},
draw(g,s,T,o){if(!begin(g,s))return;const z=s.size,al=cl(s.a),st=cl(s.storm);g.save();g.translate(s.x,s.y);g.scale(z,z);
  if(s.sun>.01){const sx=130,sy=-70-60*s.sun;glow(g,sx,sy,260,s.sunc,s.sun);g.fillStyle=C(s.sunc,s.sun);g.beginPath();g.arc(sx,sy,90,0,TAU);g.fill();
    g.strokeStyle=C(s.sunc,s.sun*.8);g.lineWidth=8;g.lineCap='round';for(let i=0;i<10;i++){const a=i/10*TAU+T*.1;g.beginPath();g.moveTo(sx+Math.cos(a)*115,sy+Math.sin(a)*115);g.lineTo(sx+Math.cos(a)*150,sy+Math.sin(a)*150);g.stroke()}}
  if(s.rain>.01&&!o.stat){const r=K.rng(7);g.strokeStyle=C(s.drop,.75*s.rain);g.lineWidth=4;g.lineCap='round';for(let i=0;i<Math.round(46*s.rain);i++){const x=-200+r()*400,ph=(T*(1.3+r()*.5)+r())%1,y=40+ph*420;g.beginPath();g.moveTo(x-ph*20,y);g.lineTo(x-ph*20-8,y+28);g.stroke()}}
  const fl=!o.stat&&st>.5&&(T*1.3%3.1)<.12;if(fl){g.fillStyle=C([255,255,240],.9);g.beginPath();g.moveTo(10,40);g.lineTo(-40,170);g.lineTo(0,170);g.lineTo(-30,300);g.lineTo(60,140);g.lineTo(20,140);g.lineTo(50,40);g.fill()}
  const col=mix(s.c,s.dark,st),dr=o.stat?0:Math.sin(T*.4)*6;g.fillStyle=C(col);[[-130,10,90],[-50,-50,120],[70,-30,105],[150,20,80],[0,30,110]].forEach(([x,y,r])=>{g.beginPath();g.arc(x+dr,y,r,0,TAU);g.fill()});
  g.fillStyle=C(mix(col,[0,0,0],.08));g.fillRect(-220+dr,30,440,70);g.beginPath();g.arc(-220+dr,65,35,0,TAU);g.arc(220+dr,65,35,0,TAU);g.fill();g.restore();g.globalAlpha=al;g.globalAlpha=1}};

/* ---------------- Clip: ein fertiges Video (Stock-Clip, Rendering) als Leitobjekt ----------------
   Statt selbst gezeichneter Formen läuft ein echtes Video in einer Form, die sich per Klick verwandelt.
   src = Schlüssel aus "media" (oder data:/https-Adresse). Das Video läuft stumm in Schleife.
   w, h = Größe; round 0 → 1 = Rechteck mit runden Ecken → Kreis/Oval; blob 0 → 1 = flüssiger, wabernder Rand;
   zoom ≥ 1 und px, py (−1 … 1) = Ausschnitt im Video; t0, t1 = Abschnitt in Sekunden, der in Schleife läuft
   (t1 = 0: ganzes Video). Neuer Abschnitt = Überblendung. rate = Tempo; tint + tintA = in Deck-Farbe einfärben;
   shade = Vignette innen; glow = weicher Schein außen (Farbe glowc). */
const CLIPS={};
function clipVideo(src){if(CLIPS[src])return CLIPS[src];const M=OBJ.clip.media||{};let url=M[src]||src;const C0={v:null,ok:false};CLIPS[src]=C0;
  if(!url||!/^(data:|https?:|blob:)/.test(url)&&!/\.(mp4|m4v|mov|webm)$/i.test(url))return C0;
  try{if(url.startsWith('data:')){const i=url.indexOf(','),mime=url.slice(5,i).split(';')[0]||'video/mp4',bin=atob(url.slice(i+1)),u=new Uint8Array(bin.length);for(let n=0;n<bin.length;n++)u[n]=bin.charCodeAt(n);url=URL.createObjectURL(new Blob([u],{type:mime}))}}catch(e){}
  const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.crossOrigin='anonymous';v.src=url;
  v.addEventListener('loadeddata',()=>{C0.ok=true});C0.v=v;C0.want=true;C0.seg=null;v.play().catch(()=>{});return C0}
function blobPath(g,w,h,round,blob,T){const N=120,n=2+Math.pow(1-cl(round),2)*14,a=w/2,b=h/2,amp=blob*Math.min(a,b)*.11;g.beginPath();
  for(let i=0;i<=N;i++){const t=i/N*TAU,c=Math.cos(t),s=Math.sin(t);let x=a*Math.sign(c)*Math.pow(Math.abs(c),2/n),y=b*Math.sign(s)*Math.pow(Math.abs(s),2/n);
    if(amp>0){const r=Math.hypot(x,y)||1,d=amp*(Math.sin(3*t+T*.9)*.55+Math.sin(5*t-T*1.3+1.7)*.3+Math.sin(2*t+T*.5+4)*.35);x+=x/r*d;y+=y/r*d}
    i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}
OBJ.clip={dur:1.6,state:{x:960,y:540,w:820,h:820,round:0,blob:0,zoom:1,px:0,py:0,t0:0,t1:0,rate:1,tint:'#000000',tintA:0,shade:0,glow:0,glowc:'#7a6cff',src:'',a:1},
ease:{round:'eio',blob:'eio',zoom:'soft'},
init(){return{snap:null,snapT:-9,last:null}},
draw(g,s,T,o){if(!begin(g,s))return;const al=cl(s.a),w=s.w,h=s.h,M=o.mem||{},C0=s.src?clipVideo(s.src):{v:null,ok:false},v=C0.v;
  /* Steuerung nur in der echten Vorführung (nicht in Vorschaubildern) */
  if(v&&!o.stat){const to=o.to||s,t0=+to.t0||0,t1=+to.t1||0,key=t0+'|'+t1;
    if(C0.seg!==key){const prev=C0.seg;if(prev!==null&&C0.ok){const sc=M.snap||(M.snap=O3.canvas(480,480*(v.videoHeight/v.videoWidth||1)));try{sc.getContext('2d').drawImage(v,0,0,sc.width,sc.height);M.snapT=o.t}catch(e){}}
      C0.seg=key;v.loop=!t1;try{if(prev!==null||t0)v.currentTime=t0}catch(e){}}
    if(t1&&v.currentTime>=t1-.04)try{v.currentTime=t0}catch(e){}
    const r=Math.max(.25,Math.min(3,Math.round(s.rate*8)/8));if(v.playbackRate!==r)v.playbackRate=r;
    if(al<.02){if(!v.paused)v.pause()}else if(v.paused&&C0.want)v.play().catch(()=>{})}
  g.translate(s.x,s.y);
  if(s.glow>.01){g.save();g.shadowColor=C(s.glowc,.75*s.glow);g.shadowBlur=140*s.glow;g.fillStyle=C(s.glowc,.9*s.glow);blobPath(g,w*.96,h*.96,s.round,s.blob,T);g.fill();g.restore()}
  g.save();blobPath(g,w,h,s.round,s.blob,T);g.clip();
  const ready=v&&C0.ok&&v.videoWidth>0;
  const cover=(img,iw,ih)=>{const z=Math.max(1,s.zoom),k=Math.max(w/iw,h/ih)*z,dw=iw*k,dh=ih*k,ox=(dw-w)/2*cl(s.px,-1,1),oy=(dh-h)/2*cl(s.py,-1,1);g.drawImage(img,-dw/2-ox,-dh/2-oy,dw,dh)};
  if(ready){try{cover(v,v.videoWidth,v.videoHeight)}catch(e){}}
  else{const gr=g.createLinearGradient(-w/2,-h/2,w/2,h/2);gr.addColorStop(0,C(s.glowc,.9));gr.addColorStop(1,C(mix(s.glowc,[0,0,0],.6),.95));g.fillStyle=gr;g.fillRect(-w/2,-h/2,w,h)}
  /* Überblendung vom alten Abschnitt */
  if(M.snap&&!o.stat){const f=1-cl((o.t-M.snapT)/.7);if(f>0){g.globalAlpha=al*f*f;cover(M.snap,M.snap.width,M.snap.height);g.globalAlpha=al}}
  if(s.tintA>.01){g.globalCompositeOperation='color';g.globalAlpha=al*cl(s.tintA);g.fillStyle=C(s.tint);g.fillRect(-w/2,-h/2,w,h);g.globalCompositeOperation='source-over';g.globalAlpha=al}
  if(s.shade>.01){const R=Math.hypot(w,h)/2,gr=g.createRadialGradient(0,0,R*.3,0,0,R);g.fillStyle=K.soft(gr,[0,0,0],0,.75*cl(s.shade));g.fillRect(-w/2,-h/2,w,h)}
  g.restore();g.globalAlpha=1}};

/* ---------------- Modell: echtes 3D-Modell (glTF/GLB) als Leitobjekt ----------------
   Bibliothek in engine/library/ (Poly Haven, CC0): src "lib:bust", "lib:microscope" … (Liste: python engine/lib.py oder docs/KATALOG.md).
   Eigenes Modell: .glb in "media", src = dessen Schlüssel. Gerendert mit three.js (echtes Licht, Materialien, Spiegelungen), dann auf die Bühne gelegt.
   w, h = Bildausschnitt; rotY, rotX = Drehung in Grad (gleitet); spin = Dauerdrehung in Grad pro Sekunde; zoom ≥ 1 = näher heran;
   fx, fy (−0.5 … 0.5) = Punkt am Modell, auf den die Kamera schaut (fy 0.3 = oberer Teil); light = Lichtrichtung in Grad;
   rim = Gegenlicht von hinten (0 → 1, lässt die Kanten leuchten); exp = Helligkeit (1 = normal);
   emit = Leuchten der leuchtenden Teile (Glühfaden, Flamme; 0 = aus, 1 = normal, 3 = hell), bloom = Lichtschein darum (0 → 1), bloomc = dessen Farbe;
   tint + tintA = einfärben; wire 0 → 1 = Drahtgitter (Röntgen-Blick), wirec = Farbe des Gitters; shadow = weicher Schatten darunter;
   fade = weicher Rand; halo = Studiolicht auf der Wand dahinter (0 → 1, Farbe haloc; Standard kommt vom Style). Ein anderes src auf einer späteren Folie blendet zum neuen Modell über (das Objekt verwandelt sich). */
const M3={r:null,m:{}};
function m3R(){if(M3.r!==null)return M3.r;if(typeof THREE==='undefined'){M3.r=false;return false}
  try{const c=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,stencil:true});r.localClippingEnabled=true;r.setPixelRatio(1);r.setClearColor(0,0);
    r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
    const pm=new THREE.PMREMGenerator(r),env=pm.fromScene(new RoomEnvironment(),.04).texture;M3.r={r,c,env,W:0,H:0}}catch(e){M3.r=false}return M3.r}
const m3Buf=url=>{try{if(url.startsWith('data:')){const bin=atob(url.slice(url.indexOf(',')+1)),u=new Uint8Array(bin.length);for(let n=0;n<bin.length;n++)u[n]=bin.charCodeAt(n);return u.buffer}}catch(e){}return null};
/* Modell in Einzelteile zerlegen (Design "einzelteile", OBJ.model.split = höchstens so viele). Hat das Modell mindestens fünf benannte Teile, gelten die.
   Sonst wird es dort getrennt, wo sich seine Flächen nicht berühren (Schraube, Linse, Gehäuse …). Kleinkram kommt zum nächsten großen Teil.
   Ergebnis: ein Group je Teil unter piv, Maße in der Einheit des Modells (größtes Maß 1) */
function m3Split(piv,hold,max){piv.updateMatrixWorld(true);const inv=piv.matrixWorld.clone().invert(),R=[],B3=THREE.Box3,V3=THREE.Vector3,v=new V3();
  hold.traverse(o=>{if(o.isMesh)R.push({o,n:o.parent&&o.parent.type==='Group'&&o.parent.children.length>1&&o.parent.children.every(q=>q.isMesh)&&/_\d+$/.test(o.name)?o.parent.name:o.name,M:inv.clone().multiply(o.matrixWorld)})});
  const N=[...new Set(R.map(q=>q.n))],unit=(n,q,ix)=>{const P=q.o.geometry.attributes.position,bb=new B3(),seen=ix||Uint32Array.from({length:P.count},(_,i)=>i);for(let i=0;i<seen.length;i++)bb.expandByPoint(v.fromBufferAttribute(P,seen[i]).applyMatrix4(q.M));return{n,bb,L:[{q,ix}]}};let U=[];
  if(N.length>4)U=N.map(n=>R.filter(q=>q.n===n).map(q=>unit(n,q,null)).reduce((a,b)=>{a.bb.union(b.bb);a.L.push(...b.L);return a}));
  else for(const q of R){const G=q.o.geometry,P=G.attributes.position,I=G.index?G.index.array:Uint32Array.from({length:P.count},(_,i)=>i),id=new Map(),w=new Int32Array(P.count);G.computeBoundingBox();const b=G.boundingBox,z=90000/Math.max(1e-9,b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z);
    for(let i=0;i<P.count;i++){const k=Math.round((P.getX(i)-b.min.x)*z)+131072*(Math.round((P.getY(i)-b.min.y)*z)+131072*Math.round((P.getZ(i)-b.min.z)*z));let j=id.get(k);if(j===undefined)id.set(k,j=id.size);w[i]=j}
    const pa=Int32Array.from({length:id.size},(_,i)=>i),f=x=>{while(pa[x]!==x)x=pa[x]=pa[pa[x]];return x};for(let i=0;i<I.length;i+=3){const a=f(w[I[i]]);pa[f(w[I[i+1]])]=a;pa[f(w[I[i+2]])]=f(a)}
    const T=new Map();for(let i=0;i<I.length;i+=3){const k=f(w[I[i]]);let l=T.get(k);if(!l)T.set(k,l=[]);l.push(I[i],I[i+1],I[i+2])}for(const l of T.values())U.push(unit(q.n,q,Uint32Array.from(l)))}
  /* Kleinstes Teil zum nächsten legen, bis höchstens max übrig sind und keins mehr winzig ist */
  const di=q=>q.bb.getSize(v).length(),gap=(a,b)=>{let s=0;for(const k of['x','y','z']){const d=Math.max(0,a.bb.min[k]-b.bb.max[k],b.bb.min[k]-a.bb.max[k]);s+=d*d}return Math.sqrt(s)};
  while(U.length>1){U.sort((a,b)=>di(a)-di(b));const a=U[0];if(U.length<=max&&(N.length>4||di(a)>.1))break;let best=null,bs=1e9;for(let j=1;j<U.length;j++){const s=gap(a,U[j])+.12*di(U[j])+(U[j].n===a.n?0:.05);if(s<bs){bs=s;best=U[j]}}best.bb.union(a.bb);best.L.push(...a.L);U.shift()}
  U.sort((a,b)=>di(b)-di(a));piv.remove(hold);
  return U.map(u=>{const G=new THREE.Group(),c=u.bb.getCenter(new V3()),h=u.bb.getSize(new V3()).multiplyScalar(.5),by=new Map(),pt=[];G.matrixAutoUpdate=false;
    /* Inseln desselben Netzes wieder zu einem Netz zusammenfassen */for(const l of u.L){if(!by.has(l.q))by.set(l.q,[]);by.get(l.q).push(l.ix)}
    let n=0;for(const[q,L]of by){let g=q.o.geometry;if(L[0]){const A=new Uint32Array(L.reduce((s,a)=>s+a.length,0));let o=0;L.forEach(a=>{A.set(a,o);o+=a.length});const g2=new THREE.BufferGeometry();for(const k in g.attributes)g2.setAttribute(k,g.attributes[k]);g2.setIndex(new THREE.BufferAttribute(A,1));g=g2}
      const m=new THREE.Mesh(g,q.o.material);m.frustumCulled=false;m.applyMatrix4(q.M);G.add(m);const P=g.attributes.position,I=g.index?g.index.array:null,t=I?I.length:P.count;for(let i=0,s=Math.max(1,Math.floor(t/260));i<t;i+=s){v.fromBufferAttribute(P,I?I[i]:i).applyMatrix4(q.M);pt.push(v.x-c.x,v.y-c.y,v.z-c.z)}n+=t/3}
    piv.add(G);return{n:u.n,g:G,c:[c.x,c.y,c.z],h:[h.x,h.y,h.z],pt,tris:n}})}
function m3Model(src){if(M3.m[src])return M3.m[src];const R=m3R(),E={ok:false};M3.m[src]=E;if(!R)return E;
  /* "bau:NAME": Modell aus dem Baukasten (bau.js), entweder dort gebaut oder eine Datei mit benannten Teilen */
  const sp=src.startsWith('bau:')?(OBJ.model.bau||{})[src.slice(4)]:null;if(src.startsWith('bau:')&&!sp)throw new Error(`3D-Modell "${src}" steht nicht unter "models"`);const ref=sp&&sp.file||src;
  const url=(OBJ.model.media||{})[ref]||ref,V0=(OBJ.model.views||{})[ref]||{},info=sp?sp.file?Object.assign({},V0.parts,sp.parts):null:V0.parts;
  const done=g=>{const sc=new THREE.Scene();sc.environment=R.env;sc.environmentIntensity=.85;const root=g.scene,box=new THREE.Box3().setFromObject(root),sz=box.getSize(new THREE.Vector3()),ct=box.getCenter(new THREE.Vector3()),k=1/Math.max(sz.x,sz.y,sz.z);
    root.position.sub(ct);const piv=new THREE.Group(),hold=new THREE.Group();hold.scale.setScalar(k);hold.add(root);piv.add(hold);sc.add(piv);
    /* Licht wie im Fotostudio: Hauptlicht schräg vorne, Gegenlicht von hinten für leuchtende Kanten, wenig Grundlicht */
    const key=new THREE.DirectionalLight(0xfff4e8,2.3),rim=new THREE.DirectionalLight(0xdfe8ff,0);sc.add(key,rim);sc.add(new THREE.AmbientLight(0xffffff,.12));
    const dyn=root.userData.dyn,teile=OBJ.model.split&&!sp?m3Split(piv,hold,OBJ.model.split):null,stk=!teile&&(sp||OBJ.model.stk)?BAU.teile(piv,hold,info,{explode:sp&&sp.explode||V0.explode,ein:sp&&!sp.file?k:1}):null;/* Einfarbige Körper brauchen weniger Licht als Scans mit Fototexturen, sonst werden ihre Farben blass */if(sp||info){let bunt=true;root.traverse(o=>{if([].concat(o.material||[]).some(m=>m.map))bunt=false});if(bunt){sc.environmentIntensity=.5;key.intensity=1.75}}
    const mats=[],wires=[],meshes=[],eb=new THREE.Box3();piv.traverse(o=>{if(o.isMesh)meshes.push(o)});
    meshes.forEach(o=>{const ms=[].concat(o.material);ms.forEach(m=>{if(mats.find(x=>x.m===m))return;
        /* Glas mit "transmission" sähe ohne Szene dahinter schwarz aus: als klares, spiegelndes Glas darstellen */
        if(m.transmission>0){m.transmission=0;m.transparent=true;m.opacity=.2;m.depthWrite=false;m.roughness=Math.min(m.roughness??.1,.08);m.metalness=0;m.envMapIntensity=1.8;m.needsUpdate=true}
        const em=!!(m.emissiveMap||m.emissive&&m.emissive.getHex()>0&&m.emissiveIntensity>0);
        mats.push({m,c:m.color?m.color.clone():null,op:m.opacity,tr:m.transparent,dw:m.depthWrite,em,ei:m.emissiveIntensity||0})});
      if([].concat(o.material).some(m=>mats.find(x=>x.m===m&&x.em)))eb.expandByObject(o);
      if(o.userData.nowire)return;const wm=new THREE.MeshBasicMaterial({wireframe:true,transparent:true,opacity:0,depthWrite:false,color:0xffffff}),w=new THREE.Mesh(o.geometry,wm);w.visible=false;o.add(w);wires.push(w)});
    /* Mitte der leuchtenden Teile (Glühfaden, Flamme) für den Lichtschein */
    const glowAt=eb.isEmpty()?null:eb.getCenter(new THREE.Vector3()).sub(ct).multiplyScalar(k),amb=sc.children.find(x=>x.isAmbientLight);
    Object.assign(E,{ok:true,teile,sc,piv,key,rim,amb,mats,wires,glowAt,meshes,orig:meshes.map(o=>o.material),lk:{},extras:[],dims:[sz.x*k,sz.y*k,sz.z*k],stk,dyn,cam:new THREE.PerspectiveCamera(28,1,.01,50)});
    /* Maße des zerlegten Modells: So weit geht die Kamera beim Zerlegen zurück. rad = halbe Größe des ganzen Modells */if(stk){const b=new THREE.Box3(),q=new THREE.Vector3();for(const t of stk){b.expandByPoint(q.copy(t.c).add(t.out).add(t.h));b.expandByPoint(q.copy(t.c).add(t.out).sub(t.h))}E.ex=['x','y','z'].map(a=>Math.max(Math.abs(b.min[a]),Math.abs(b.max[a]))*2);E.rad=Math.hypot(...E.dims)/2}dispatchEvent(new Event('praesi-asset'))};
  if(sp&&!sp.file){Promise.resolve().then(()=>done({scene:BAU.make(sp,src.slice(4))})).catch(e=>console.error(e));return E}
  /* Eingebettete Modelle (data:) liest der Browser im Hintergrund, nur wenn er das nicht kann, Zeichen für Zeichen hier */
  try{const L=new GLTFLoader(),parse=b=>L.parse(b,'',done,e=>console.warn('Modell nicht lesbar',e));
    if(url.startsWith('data:'))fetch(url).then(r=>r.arrayBuffer()).catch(()=>m3Buf(url)).then(b=>b&&parse(b)).catch(e=>console.warn('Modell',e));else L.load(url,done,undefined,e=>console.warn('Modell nicht ladbar',e))}catch(e){console.warn('Modell',e)}return E}
/* Aufwärmen: Texturen auf die Grafikkarte laden, Shader übersetzen und einmal klein zeichnen, alles in Häppchen (eins pro Bild).
   Passiert das erst beim ersten Zeichnen, steht das Bild so lange still (gemessen 100 bis 400 ms) */
const m3Wait=ms=>new Promise(r=>setTimeout(r,ms));
async function m3Heat(sc,cam,mats,use){const R=m3R(),tx=new Set();for(const m of mats)for(const k in m){const v=m[k];if(v&&v.isTexture&&v.image)tx.add(v)}
  for(const t of tx){await m3Wait(20);try{R.r.initTexture(t)}catch(e){}}
  await m3Wait(20);use();try{await Promise.race([R.r.compileAsync(sc,cam),m3Wait(4000)])}catch(e){}
  await m3Wait(20);use();try{cam.aspect=1;cam.updateProjectionMatrix();cam.position.set(0,0,3);cam.lookAt(0,0,0);R.r.setViewport(0,0,32,32);R.r.setScissor(0,0,32,32);R.r.setScissorTest(true);R.r.render(sc,cam)}catch(e){}}
/* Kann das Modell mit diesem Look ohne Stocken gezeigt werden? Wenn nicht, wird es ab jetzt vorbereitet. now = sofort (Standbild) */
function m3Ready(key,s,now){const[src,look]=key.split('\n'),E=m3Model(src);if(!E.ok)return false;if(now)return true;const H=E.hot||(E.hot={});
  if(!H[look]){H[look]=1;const L=l3Mats(E,look);m3Heat(E.sc,E.cam,L.mats.flat(),()=>l3Use(E,look,s,0)).then(()=>{/* auch die Shader für Schatten und blasse Teile */if(E.teile&&look==='real')try{m3TeileEins(M3.r,E,{w:1920,h:1080,bg:[0,0,0],sil:{x:0,y:0,a:.1}},E.cam,new Map([[.5,E.teile]]));E.teile.forEach(t=>{t.g.visible=true})}catch(e){}H[look]=2})}return H[look]===2}
/* Bild des Renderers mit weichem Rand auf die Bühne legen */
function m3Put(g,R,W,H,x,y,w,h,f,round,left){f=cl(f,0,.45);
  /* nur der linke Rand läuft weich aus (nah herangezoomt neben einem Text) */if(left>.004){const[t,q]=m3Tmp(R,W,H),b=W*Math.min(.4,left),gr=q.createLinearGradient(0,0,b,0);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');q.globalCompositeOperation='destination-out';q.fillStyle=gr;q.fillRect(0,0,b,H);g.drawImage(t,0,0,W,H,x-w/2,y-h/2,w,h);return}
  /* runder, weicher Ausschnitt (Erde nah herangezoomt: wie durch eine Linse, statt hart abgeschnitten) */
  if(round>.005){const[t,q]=m3Tmp(R,W,H);
    /* klare Kante (nur 1,5 % weich gegen Treppchen) und innen zum Rand hin etwas dunkler: wirkt wie eine gewölbte Linse, nicht wie ein verschwommener Fleck */
    const r=Math.min(W,H)/2,gr=q.createRadialGradient(W/2,H/2,r*(1-.015*round),W/2,H/2,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');q.globalCompositeOperation='destination-in';q.fillStyle=gr;q.fillRect(0,0,W,H);
    const sh=q.createRadialGradient(W/2,H/2,r*.72,W/2,H/2,r);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,`rgba(0,0,0,${(.28*round).toFixed(3)})`);q.globalCompositeOperation='source-atop';q.fillStyle=sh;q.fillRect(0,0,W,H);
    g.drawImage(t,0,0,W,H,x-w/2,y-h/2,w,h);return}
  if(f>.005){const[t,q]=m3Tmp(R,W,H);
    q.globalCompositeOperation='destination-out';const ed=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const gr=q.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(rx,ry,rw,rh)};
    const fx=W*f,fy=H*f;ed(0,0,fx,0,0,0,fx,H);ed(W,0,W-fx,0,W-fx,0,fx,H);ed(0,0,0,fy,0,0,W,fy);ed(0,H,0,H-fy,0,H-fy,W,fy);g.drawImage(t,0,0,W,H,x-w/2,y-h/2,w,h);return}
  g.drawImage(R.c,0,R.H-H,W,H,x-w/2,y-h/2,w,h)}
/* Licht, das hinter dem Objekt auf die Wand fällt (Studiolicht), wandert mit dem Objekt */
function m3Halo(g,s,r,k){if(!(s.halo>.01))return;K.glow(g,s.x,s.y,r,s.haloc,.62*cl(s.halo)*(k??1),1.35)}
/* Auflösung passend zur Größe auf dem Bildschirm. Die Zeichenfläche wächst nur (in großen Stufen), gerendert wird in einen Ausschnitt oben links.
   Früher wurde sie bei jeder Größenänderung neu angelegt, das stockte mitten in der Bewegung */
function m3Size(g,R,w,h){const tm=g.getTransform(),px=w*Math.hypot(tm.a,tm.b),W=Math.max(256,Math.min(1280,Math.ceil(px))),H=Math.max(64,Math.round(W*h/w));R.k=W/Math.max(1,px);m3Grow(R,W,H);
  R.r.setViewport(0,0,W,H);R.r.setScissor(0,0,W,H);R.r.setScissorTest(true);return[W,H]}
function m3Grow(R,W,H){if(R.W>=W&&R.H>=H)return;R.W=Math.max(R.W,Math.min(1280,Math.ceil(W/256)*256));R.H=Math.max(R.H,Math.ceil(H/256)*256);R.r.setSize(R.W,R.H,false)}
const m3Tmp=(R,W,H)=>{const t=R.t||(R.t=document.createElement('canvas'));if(t.width<W||t.height<H){t.width=Math.max(t.width,W);t.height=Math.max(t.height,H)}const q=t.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,W+2,H+2);q.drawImage(R.c,0,R.H-H,W,H,0,0,W,H);return[t,q]};
/* ---------------- Looks: jedes Modell (und die Erde) in verschiedenen Bildsprachen ----------------
   look = "real" (Foto: echte Materialien, echtes Licht), "holo" (Hologramm wie Jarvis/Iron Man: leuchtende Kanten, Scanlinien, HUD-Ringe),
   "toon" (Comic/Illustration: flache Farbstufen, Kontur), "clay" (Knetmodell/Skulptur: eine matte Farbe), "ink" (Strichzeichnung auf Papier).
   Leer = der Style entscheidet (CSS --look, sonst "real"). lc = Farbe des Looks (Leuchten, Linien, Ton), leer = passend zum Style
   (holo: --look-c oder Akzentfarbe, ink/toon: Schriftfarbe, clay: --look-c oder heller Ton). Ein anderer Look auf einer Folie blendet weich über. */
const LOOKS={real:1,holo:1,toon:1,clay:1,ink:1,flat:1},LKC={};
const lookOf=s=>{const v=String(s.look||'').trim();if(LOOKS[v])return v;/* Modelle aus dem Baukasten haben eigene Farben, ein Style färbt sie nicht um */if(String(s.src||'').startsWith('bau:'))return'real';if(LKC.look===undefined){const x=getComputedStyle(document.documentElement).getPropertyValue('--look').trim();LKC.look=LOOKS[x]?x:'real'}return LKC.look};
const lookCol=(s,look)=>{if(Array.isArray(s.lc)&&s.lc.length>2)return s.lc;if(LKC[look])return LKC[look];const cs=getComputedStyle(document.documentElement),g=n=>cs.getPropertyValue(n).trim(),ok=v=>/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)?v:'';
  const v=look==='holo'?ok(g('--look-c'))||ok(g('--accent'))||'#5FE1FF':look==='clay'?ok(g('--look-c'))||'#D9CCBA':ok(g('--ink'))||'#1d1d1f';return LKC[look]=K.rgb(v)};
const bgLum=s=>{const b=Array.isArray(s.bg)&&s.bg.length>2?s.bg:null;return b?(.2126*b[0]+.7152*b[1]+.0722*b[2])/255:0};
const L3={};
function l3Shared(){if(L3.ok)return L3;const T3=THREE,U={c:{value:new T3.Color(0x5fe1ff)},k:{value:1},t:{value:0}};
  const vs='varying vec3 vN;varying vec3 vV;varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=w.y;vec4 mv=viewMatrix*w;vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
  /* Hologramm: Rand leuchtet (Fresnel), dünne Füllung, Scanlinien, ein Lichtband wandert langsam von unten nach oben */
  const fs='uniform vec3 c;uniform float k;uniform float t;varying vec3 vN;varying vec3 vV;varying float vY;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));float rim=pow(f,1.7);'+
    'float scan=.74+.26*sin(gl_FragCoord.y*1.7);float sw=exp(-pow((fract(vY*.7-t*.16)-.5)*12.,2.));float a=clamp((.06+rim*.8+sw*.22)*scan,0.,1.)*k;gl_FragColor=vec4(c*(.75+.5*rim+.6*sw),a);}';
  L3.holo=new T3.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:T3.DoubleSide});L3.U=U;
  /* Kontur (Comic, Strich): Rückseiten etwas nach außen geschoben, gleich dick auf dem Bildschirm, egal wie weit weg */
  L3.HU={c:{value:new T3.Color(0)},w:{value:.006},a:{value:1}};
  L3.hull=new T3.ShaderMaterial({uniforms:L3.HU,vertexShader:'uniform float w;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);mv.xyz+=n*w*max(.2,-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 c;uniform float a;void main(){gl_FragColor=vec4(c,a);}',side:T3.BackSide,transparent:true});
  L3.line=new T3.LineBasicMaterial({color:0xffffff,transparent:true,opacity:1,depthWrite:false,toneMapped:false});
  /* Papier (Strich): Fläche in Hintergrundfarbe, Schattenseite schraffiert wie mit Feder gezeichnet (je dunkler, desto dicker die Striche, ganz dunkel kreuzschraffiert).
     So wirken auch runde Objekte ohne Kanten (Apfel, Kanister) räumlich statt wie ein leerer Umriss. Abstand der Striche bleibt auf dem Bildschirm gleich. */
  L3.PU={p:{value:new T3.Color(1,1,1)},i:{value:new T3.Color(0,0,0)},q:{value:6},h:{value:.8}};
  L3.paper=new T3.ShaderMaterial({uniforms:L3.PU,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:1.5,
    vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 p;uniform vec3 i;uniform float q;uniform float h;varying vec3 vN;'+
      'float hat(float v,float w){float d=abs(fract(v)-.5);return smoothstep(.5-w-.12,.5-w+.04,d)*step(.001,w);}'+
      'void main(){float ok=step(1e-4,dot(vN,vN));vec3 n=vN*inversesqrt(max(dot(vN,vN),1e-4));if(!gl_FrontFacing)n=-n;float l=dot(n,normalize(vec3(-.45,.6,.65)));float dk=clamp((.32-l)/.95,0.,1.);'+
      'vec2 f=gl_FragCoord.xy/q;float m=hat((f.x+f.y)*.7071,.07+.2*dk)*smoothstep(.02,.12,dk);m=max(m,hat((f.x-f.y)*.7071,.06+.18*(dk-.5))*smoothstep(.5,.62,dk));'+
      'gl_FragColor=vec4(mix(p,i,m*h*ok),1.);\n#include <colorspace_fragment>\n}'});
  const gm=new T3.DataTexture(new Uint8Array([70,70,70,255,165,165,165,255,255,255,255,255]),3,1,T3.RGBAFormat);gm.minFilter=gm.magFilter=T3.NearestFilter;gm.needsUpdate=true;L3.grad=gm;
  const g2=new T3.DataTexture(new Uint8Array([105,105,105,255,255,255,255,255]),2,1,T3.RGBAFormat);g2.minFilter=g2.magFilter=T3.NearestFilter;g2.needsUpdate=true;L3.grad2=g2;
  L3.ok=true;return L3}
/* Mittlere Farbe eines Materials (Grundfarbe mal Durchschnitt der Textur): für den flachen Look, eine Fläche pro Material */
function l3Avg(q){const c=q.color?q.color.clone():new THREE.Color(1,1,1),im=q.map&&q.map.image;if(im&&(im.width||im.videoWidth)){try{const t=document.createElement('canvas');t.width=t.height=32;const x=t.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,32,32);
    const d=x.getImageData(0,0,32,32).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;r+=d[i];g+=d[i+1];b+=d[i+2];n++}if(n)c.multiply(new THREE.Color().setRGB(r/n/255,g/n/255,b/n/255).convertSRGBToLinear())}catch(e){}}return c}
/* Zusätze am Modell (erst, wenn ein Look sie braucht): Kanten als Linien, Kontur */
function l3Extra(E,kind){const key='x_'+kind;if(E[key])return E[key];const S=l3Shared();E[key]=E.meshes.map(o=>{let x;
    if(kind==='edges')x=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,28),S.line);else x=new THREE.Mesh(o.geometry,S.hull);
    x.visible=false;x.renderOrder=kind==='edges'?2:1;o.add(x);E.extras.push(x);return x});return E[key]}
function l3Mats(E,look){if(E.lk[look])return E.lk[look];const S=l3Shared(),cache=new Map(),per=f=>E.orig.map(m=>[].concat(m).map(q=>{if(!cache.has(q))cache.set(q,f(q));return cache.get(q)})).map(a=>a.length>1?a:a[0]);
  const L0=E.stk&&new Map(E.stk.flatMap(t=>t.M.map(m=>[m,t]))),L=E.lk[look]=look==='holo'?{mats:E.orig.map(()=>S.holo),show:['edges']}:
    look==='toon'?{mats:per(q=>new THREE.MeshToonMaterial({color:q.color?q.color.clone():0xffffff,map:q.map||null,gradientMap:S.grad,transparent:!!q.transparent,opacity:q.opacity??1,alphaTest:q.alphaTest||0})),show:['hull']}:
    look==='clay'?{mats:per(q=>{const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0,normalMap:q.normalMap||null,envMapIntensity:.45});E.clay=E.clay||[];E.clay.push(m);return m}),show:[]}:
    look==='ink'?{mats:E.orig.map(()=>S.paper),show:['edges','hull']}:
    look==='flat'?{mats:per(q=>{const c0=l3Avg(q),lv=.2126*c0.r+.7152*c0.g+.0722*c0.b;if(lv<.07)c0.addScalar(.07-lv);/* sehr dunkle Flächen etwas anheben, sonst wird das Objekt zur Silhouette */
      const m=new THREE.MeshToonMaterial({color:c0,gradientMap:S.grad2,transparent:!!q.transparent,opacity:q.opacity??1,alphaTest:q.alphaTest||0});m.userData.c0=m.color.clone();E.flat=E.flat||[];E.flat.push(m);return m}),show:[]}:{mats:E.orig,show:[]};
  if(L0&&look!=='real'&&look!=='holo'&&look!=='ink')for(const[q,m]of cache){const t=L0.get(q);if(t&&m!==q){m.transparent=true;m.clippingPlanes=[t.ebene];m.userData=Object.assign({},m.userData,{op:m.opacity,glas:q.userData.glas});BAU.farbig(m,t.U);t.M.push(m)}}
  L.show=L.show.flatMap(k=>l3Extra(E,k==='edges'?'edges':'hull'));return L}
/* Look für einen Render-Durchgang einstellen (Materialien tauschen, Farben setzen) */
function l3Use(E,look,s,T){const L=l3Mats(E,look);E.meshes.forEach((o,i)=>{o.material=L.mats[i]});E.extras.forEach(x=>{x.visible=false});L.show.forEach(x=>{x.visible=true});
  const col=lookCol(s,look),c=new THREE.Color(col[0]/255,col[1]/255,col[2]/255);
  if(look==='real'){E.amb.intensity=.12;return}
  const S=l3Shared();E.amb.intensity=look==='toon'?.9:look==='flat'?.6:look==='clay'?.2:.12;
  if(look==='holo'){S.U.c.value.copy(c);S.U.t.value=T;S.U.k.value=1-(Math.sin(T*31)>.985?.35:0);S.line.color.copy(c).convertSRGBToLinear();S.line.opacity=.55}
  if(look==='ink'){S.line.color.copy(c).convertSRGBToLinear();S.line.opacity=.9;S.HU.c.value.copy(c);S.HU.w.value=.0045;S.HU.a.value=1;const b=Array.isArray(s.bg)&&s.bg.length>2?s.bg:[255,255,255];S.PU.p.value.setRGB(b[0]/255,b[1]/255,b[2]/255).convertSRGBToLinear();S.PU.i.value.copy(c).convertSRGBToLinear();S.PU.q.value=Math.max(3.5,6*((M3.r&&M3.r.k)||1))}
  if(look==='toon'){S.HU.c.value.copy(c);S.HU.w.value=.0065;S.HU.a.value=1}
  /* Flach: jede Fläche in ihrer eigenen Farbe, mit lc alles in einer Farbe */
  if(look==='flat'){const one=Array.isArray(s.lc)&&s.lc.length>2;(E.flat||[]).forEach(m=>{if(one)m.color.copy(c).convertSRGBToLinear();else m.color.copy(m.userData.c0)})}
  /* Ton auf hellem Grund: Farbe so weit abdunkeln, dass das Objekt sich klar abhebt (weiß auf weiß wäre unsichtbar) */
  if(look==='clay'){const bl=bgLum(s),cv=(.2126*col[0]+.7152*col[1]+.0722*col[2])/255,f=bl>.55&&cv>bl-.36?Math.max(.4,(bl-.36)/Math.max(cv,.05)):1;(E.clay||[]).forEach(m=>m.color.copy(c).multiplyScalar(f).convertSRGBToLinear())}}
/* Hologramm-Zubehör in 2D: Projektor-Ring unten, Lichtkegel, kreisende Skalen um das Objekt (wie ein HUD) */
function l3Hud(g,s,w,h,T,a,col,back){if(a<.01)return;const cx=s.x,cy=s.y,r=Math.min(w,h)*.47,by=cy+h*.43,rx=w*.33,ry=h*.045,dark=bgLum(s)<.5;g.save();g.globalAlpha=a;
  if(dark)g.globalCompositeOperation='lighter';if(!back){l3Rings(g,cx,cy,r,T,col);g.restore();return}
  const cone=g.createLinearGradient(0,by,0,by-h*.7);cone.addColorStop(0,C(col,.16));cone.addColorStop(1,C(col,0));g.fillStyle=cone;g.beginPath();g.moveTo(cx-rx,by);g.lineTo(cx-rx*.55,by-h*.7);g.lineTo(cx+rx*.55,by-h*.7);g.lineTo(cx+rx,by);g.closePath();g.fill();
  g.lineWidth=2.2;g.strokeStyle=C(col,.75);g.beginPath();g.ellipse(cx,by,rx,ry,0,0,TAU);g.stroke();
  g.setLineDash([14,10]);g.lineDashOffset=-T*30;g.lineWidth=1.6;g.strokeStyle=C(col,.45);g.beginPath();g.ellipse(cx,by,rx*1.18,ry*1.25,0,0,TAU);g.stroke();g.setLineDash([]);
  g.restore()}
function l3Rings(g,cx,cy,r,T,col){
  [[1,.32,1.1,3],[1.07,-.22,.7,1.6],[1.14,.14,1.6,1.2]].forEach(([k,sp,len,lw],i)=>{const a0=T*sp+i*2.1;g.lineWidth=lw;g.strokeStyle=C(col,.5-.1*i);g.beginPath();g.arc(cx,cy,r*k,a0,a0+len);g.stroke();g.beginPath();g.arc(cx,cy,r*k,a0+Math.PI,a0+Math.PI+len*.4);g.stroke()});
  g.strokeStyle=C(col,.32);g.lineWidth=1.4;g.beginPath();for(let i=0;i<72;i++){const t=i/72*TAU+T*.05,l=i%6?7:16,r1=r*1.21;g.moveTo(cx+Math.cos(t)*r1,cy+Math.sin(t)*r1);g.lineTo(cx+Math.cos(t)*(r1+l),cy+Math.sin(t)*(r1+l))}g.stroke()}
/* Einzelteile zeichnen. s.parts[j] = {x, y, z: Mitte des Teils (Bildhöhen, 0 = Bildmitte, y nach oben), k: Größe, rx, ry, rz: Drehung in Grad, a: Deckkraft}.
   Teile mit gleicher Deckkraft kommen in einem Durchgang aufs Bild, die blassen zuerst: So scheint kein Teil durch sich selbst hindurch. s.sil = Schlagschatten auf dem Grund {x, y, a} */
/* Schneller Weg für echte Materialien: alles in einem Bild auf der Grafikkarte, nur einmal auf die Bühne kopiert. Früher war jede Deckkraft ein eigenes Vollbild samt Schatten
   (beim Klick bis zu neun, also 18 Kopien pro Bild), das ruckelte auf dem iPad. Jedes Netz bekommt dafür zwei Zwillinge: "blass" übermalt es mit der Hintergrundfarbe s.bg
   (blasses Teil), "um" ist sein Umriss für den Schatten (Ebene 1). Der Schatten entsteht klein in einer Textur und wird dort weich gezeichnet */
function m3Eins(E){if(E.eins)return E.eins;const B=o=>new THREE.MeshBasicMaterial({toneMapped:false,side:THREE.DoubleSide,transparent:true,depthWrite:false,...o}),zg=(o,f)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;'+f,...o}),
    rt=n=>new THREE.WebGLRenderTarget(160,90,{samples:n,depthBuffer:false}),a=rt(4),b=rt(0),sc=new THREE.Scene(),cam=new THREE.Camera(),
    weich=zg({blending:THREE.NoBlending,uniforms:{t:{value:a.texture},p:{value:new THREE.Vector2(1/160,1/90)}}},'uniform vec2 p;void main(){float s=0.,n=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){float w=exp(-float(i*i+j*j)/5.);s+=w*texture2D(t,u+vec2(i,j)*p).a;n+=w;}gl_FragColor=vec4(0.,0.,0.,s/n);}'),
    drauf=zg({uniforms:{t:{value:b.texture},c:{value:new THREE.Vector3()},k:{value:0},o:{value:new THREE.Vector2()}}},'uniform vec3 c;uniform float k;uniform vec2 o;void main(){vec2 q=u-o;float a=q.x<0.||q.y<0.||q.x>1.||q.y>1.?0.:texture2D(t,q).a;gl_FragColor=vec4(c,a*k);}'),
    quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),weich);quad.frustumCulled=false;sc.add(quad);
  const T=new Map(E.teile.map(t=>{const blass=B({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),um=B({depthTest:false,blending:THREE.NoBlending}),Z=[],U=[];
    for(const m of t.g.children.slice()){if(!m.isMesh)continue;for(const[mat,L]of[[blass,Z],[um,U]]){const z=new THREE.Mesh(m.geometry,mat);z.frustumCulled=false;z.matrixAutoUpdate=false;if(L===U)z.layers.set(1);else z.renderOrder=5;m.add(z);L.push(z)}}
    return[t,{blass,um,Z,U}]}));
  return E.eins={a,b,sc,cam,quad,weich,drauf,T}}
function m3TeileEins(R,E,s,cam,L){const r=R.r,F=m3Eins(E),alt=r.autoClear,sil=s.sil&&s.sil.a>0,voll=[],matt=[];
  for(const[a,T]of L)for(const t of T){const q=F.T.get(t);(a<1?matt:voll).push(t);q.um.opacity=a;q.U.forEach(z=>{z.renderOrder=a});q.Z.forEach(z=>{z.visible=a<1});if(a<1){q.blass.color.setRGB(s.bg[0]/255,s.bg[1]/255,s.bg[2]/255,THREE.SRGBColorSpace);q.blass.opacity=1-a}}
  const nur=(T,v)=>T.forEach(t=>{t.g.visible=v});r.autoClear=false;
  try{if(sil){nur(voll,true);nur(matt,true);cam.layers.set(1);r.setRenderTarget(F.a);r.clear();r.render(E.sc,cam);cam.layers.set(0);nur(voll,false);nur(matt,false);
      F.quad.material=F.weich;r.setRenderTarget(F.b);r.clear();r.render(F.sc,F.cam);r.setRenderTarget(null)}
    r.clear();if(sil){const c=K.rgb(s.sil.c||'#000000'),q=F.drauf.uniforms;q.c.value.set(c[0]/255,c[1]/255,c[2]/255);q.k.value=s.sil.a;q.o.value.set(s.sil.x/s.w,-s.sil.y/s.h);F.quad.material=F.drauf;r.render(F.sc,F.cam)}
    /* Blasse zuerst, dann die vollen darüber */for(const T of[matt,voll]){if(!T.length)continue;nur(T,true);r.clearDepth();r.render(E.sc,cam);nur(T,false)}
  }finally{cam.layers.set(0);r.setRenderTarget(null);r.autoClear=alt}}
function m3Teile(g,R,E,s,cam,W,H,al,look){const D=Math.PI/180,q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),k=new THREE.Vector3(),L=new Map();
  E.teile.forEach((t,j)=>{const o=s.parts[j],a=o?Math.round(cl(o.a)*64)/64:0;t.g.visible=false;if(a<=0||!(o.k>0))return;e.set((o.rx||0)*D,(o.ry||0)*D,(o.rz||0)*D);q.setFromEuler(e);p.set(-t.c[0],-t.c[1],-t.c[2]).multiplyScalar(o.k).applyQuaternion(q);p.x+=o.x;p.y+=o.y;p.z+=o.z||0;t.g.matrix.compose(p,q,k.setScalar(o.k));t.g.matrixWorldNeedsUpdate=true;if(!L.has(a))L.set(a,[]);L.get(a).push(t)});
  if(!L.size){E.teile.forEach(t=>{t.g.visible=true});return}
  if(look==='real'){try{m3TeileEins(R,E,s,cam,L);g.globalAlpha=al;m3Put(g,R,W,H,s.x,s.y,s.w,s.h,0)}catch(err){console.warn('Einzelteile',err)}E.teile.forEach(t=>{t.g.visible=true});return}
  /* Jeder Durchgang braucht seine eigene kleine Leinwand: Safari zeichnet verzögert, bei einer gemeinsamen bekämen alle den Schatten des letzten */let nr=-1;for(const a of[...L.keys()].sort((x,y)=>x-y)){const T=L.get(a);nr++;T.forEach(t=>{t.g.visible=true});try{R.r.render(E.sc,cam);
      if(s.sil&&s.sil.a>0){/* Schatten: Umriss klein gerechnet, beim Vergrößern wird er weich */const z=14,w2=Math.ceil(W/z),h2=Math.ceil(H/z),SH=E.sh||(E.sh=[]),c=SH[nr]||(SH[nr]=document.createElement('canvas'));c.width=w2;c.height=h2;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(R.c,0,R.H-H,W,H,0,0,w2,h2);x.globalCompositeOperation='source-in';x.fillStyle=s.sil.c||'#000';x.fillRect(0,0,w2,h2);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalAlpha=al*a*s.sil.a;g.drawImage(c,s.x-s.w/2+s.sil.x,s.y-s.h/2+s.sil.y,s.w,s.h);g.restore()}
      g.globalAlpha=al*a;m3Put(g,R,W,H,s.x,s.y,s.w,s.h,0)}catch(err){}T.forEach(t=>{t.g.visible=false})}
  E.teile.forEach(t=>{t.g.visible=true})}
/* Blick auf das Modell einstellen (Drehung des Modells und Kamera). Gibt die Kamera zurück */
function m3View(E,s,src,w,h,spin,k){const cam=E.cam,V=(OBJ.model.views||{})[src]||{},rad=Math.PI/180,box=s.fitw>0;cam.aspect=w/h;
    /* Einzelteile: Die Kamera steht fest, eine Bildhöhe ist genau eine Einheit. Wo jedes Teil liegt, steht in s.parts */
    if(s.parts&&E.teile){E.piv.rotation.set(0,0,0);cam.position.set(0,0,.5/Math.tan(cam.fov*rad/2));cam.lookAt(0,0,0);if(cam.view)cam.view.enabled=false;cam.updateProjectionMatrix();return cam}
    cam.zoom=s._z||1;/* Bibliotheksmodelle haben eine gute Grundansicht (views); rotX, rotY, zoom, fx, fy im Deck gelten zusätzlich dazu */
    E.piv.rotation.set((s.rotX+(V.rotX||0))*rad,(s.rotY+(V.rotY||0)+(spin||0))*rad,0);
    /* fitw, fith: Das ganze Modell passt bei zoom 1 in einen Kasten dieser Größe (px), egal wie es gedreht ist. Sonst füllt es das Bild */
    const halb=D=>box?Math.max(D[1]*h/(s.fith||h*.8),Math.max(D[0],D[2])*h/s.fitw)*.5/(V.focus?V.zoom||1:1):Math.max(D[1],D[0]*h/w)*.5*1.12/(V.zoom||1),ex=E.ex&&s.explode>0?Math.min(1,s.explode):0,/* Zerlegbare Modelle: Neigung und Tiefe mitrechnen, sonst ragt ein breites, flaches Modell (Vulkan, Landschaft) unten aus seinem Kasten */
      Dk=D=>{if(!E.stk)return D;const r=Math.abs((s.rotX+(V.rotX||0))*rad),y=(s.rotY+(V.rotY||0))*rad,dreht=Math.min(1,Math.abs(s.spin||0)),m=Math.max(D[0],D[2]),i=Math.hypot(Math.sin(y),.05),k=Math.hypot(Math.cos(y),.05),mix=v=>v*(1-dreht)+m*dreht,b=mix(D[0]*k+D[2]*i),z=mix(D[0]*i+D[2]*k),t=(z*Math.cos(r)+D[1]*Math.sin(r))*.08;return[b+t,D[1]*Math.cos(r)+z*Math.sin(r)*.9+t,0]},d0=Dk(E.dims),half=ex?halb(d0)*(1-ex)+Math.max(halb(d0),halb(Dk(E.ex)))*ex:halb(d0);
    const fit=half/Math.tan(cam.fov*rad/2)/Math.max(.2,s.zoom*k),tx=s.fx+(box?0:V.fx||0),ty=s.fy+(box?0:V.fy||0);
    /* fx/fy zeigen auf einen Teil des Modells (so, wie er in der Grundansicht zu sehen ist), in Anteilen der größten Abmessung des Modells. Dreht sich das Modell, bleibt dieser Teil in der Mitte:
       Die Kamera folgt dem Punkt, statt auf eine leere Stelle zu schauen (z. B. Gamepad mit langem Kabel). */
    const fp=E.fp||(E.fp=new THREE.Vector3()),qr=E.qr||(E.qr=new THREE.Quaternion()),er=E.er||(E.er=new THREE.Euler());fp.set(tx,ty,0);
    /* view.focus = [x, y, z]: genauer Punkt im Modell (z. B. das Gamepad am Ende seines Kabels), um den sich alles dreht */
    if(V.focus){fp.set(V.focus[0]||0,V.focus[1]||0,V.focus[2]||0).applyQuaternion(E.piv.quaternion);fp.x+=s.fx;fp.y+=s.fy}
    else if(tx||ty){er.set((V.rotX||0)*rad,(V.rotY||0)*rad,0);qr.setFromEuler(er).invert();fp.applyQuaternion(qr).applyQuaternion(E.piv.quaternion)}
    /* Blick auf ein Teil (focus) */if(s._f){er.set(0,0,0);qr.identity();fp.add((E.f2||(E.f2=new THREE.Vector3())).set(s._f[0],s._f[1],s._f[2]).applyQuaternion(E.piv.quaternion))}cam.position.set(fp.x,fp.y,fp.z+fit+(box?0:E.dims[2]/2));cam.lookAt(fp.x,fp.y,fp.z);
    /* ox, oy: Lage im Bild verschieben (Anteile von Breite und Höhe), ohne die Perspektive zu ändern */
    if(s.ox||s.oy)cam.setViewOffset(w,h,-s.ox*w,-s.oy*h,w,h);else{if(cam.view)cam.view.enabled=false;cam.updateProjectionMatrix()}return cam}
OBJ.model={dur:1.8,turn:360,state:{x:960,y:540,w:800,h:900,rotY:0,rotX:0,spin:6,zoom:1,fx:0,fy:0,ox:0,oy:0,fitw:0,fith:0,light:-35,rim:.5,exp:1,emit:1,bloom:0,bloomc:'#FFC46B',halo:0,haloc:'#ffffff',tint:'#ffffff',tintA:0,wire:0,wirec:'#8FB8F2',shadow:.5,fade:.12,look:'',lc:'',hud:1,bg:'#ffffff',explode:0,cut:0,cutdir:[0,0,1],hl:[],dim:.8,show:[],focus:'',fz:1,labels:[],labs:34,labside:'',labbox:[],flow:0,words:[],live:1,list:[],pendel:0,fadel:0,src:'',a:1},
ease:{rotY:'eio',rotX:'eio',explode:'eio',cut:'eio',flow:'eio',zoom:'soft',wire:'eio',emit:'eio',bloom:'eio',halo:'eio'},
init(){return{}},
/* Für Beschriftungen am Modell. p = Punkt im Modell [x, y, z] → Lage auf der Bühne [x, y, Abstand zur Kamera]; hit = welcher Punkt des Modells liegt an dieser Stelle der Bühne (null: keiner).
   dims = Maße des Modells (größtes Maß 1), null solange es lädt */
teile(src){const E=m3R()&&src?m3Model(src):null;return E&&E.ok?E.teile:null},
dims(src){const R=m3R(),E=R&&src?m3Model(src):null;return E&&E.ok?E.dims:null},
points(s,spin,P){const E=m3Model(s.src);if(!E.ok)return null;const cam=m3View(E,s,s.src,s.w,s.h,spin,1),v=new THREE.Vector3();E.piv.updateMatrixWorld(true);cam.updateMatrixWorld(true);return P.map(p=>{v.set(p[0],p[1],p[2]).applyMatrix4(E.piv.matrixWorld);const d=v.distanceTo(cam.position);v.project(cam);return[s.x+v.x*s.w/2,s.y-v.y*s.h/2,d]})},
hit(s,spin,x,y){const E=m3Model(s.src);if(!E.ok)return null;const cam=m3View(E,s,s.src,s.w,s.h,spin,1);E.sc.updateMatrixWorld(true);cam.updateMatrixWorld(true);const r=M3.ray||(M3.ray=new THREE.Raycaster());r.setFromCamera(new THREE.Vector2((x-s.x)/s.w*2,(s.y-y)/s.h*2),cam);const q=r.intersectObjects(E.meshes,false)[0];if(!q)return null;const p=E.piv.worldToLocal(q.point.clone());return[p.x,p.y,p.z]},
/* Von der Bühne aufgerufen, solange sich nichts bewegt: Zustände der nächsten Folien. true = fertig vorbereitet */
warm(s,f){const R=m3R();if(!R||!s.src||!(s.a>0))return true;const W=Math.max(256,Math.min(1280,Math.ceil(s.w*f)));m3Grow(R,W,Math.max(64,Math.round(W*s.h/s.w)));if(!m3Ready(s.src+'\n'+lookOf(s),s))return false;const E=m3Model(s.src);if(E.dyn&&!E.dyn.bereit())return false;/* Linien der Beschriftung suchen, bevor geklickt wird */if(E.stk&&(s.labels===true||s.labels&&s.labels.length)){BAU.planOf(E,s,M3.g||(M3.g=document.createElement('canvas').getContext('2d')),q=>m3View(E,q,q.src,q.w,q.h,0,1),R)}return true},
draw(g,s,T,o){if(!begin(g,s))return;const w=s.w,h=s.h,al=cl(s.a);
  if(o.measure){g.fillStyle='#000';g.fillRect(s.x-w/2,s.y-h/2,w,h);return}
  const R=m3R(),M=o.mem||{},wsrc=(!o.stat&&o.to&&o.to.src)||s.src,want=wsrc?wsrc+'\n'+lookOf({src:wsrc,look:(!o.stat&&o.to&&o.to.look)||s.look}):'';
  /* Modellwechsel: jedes Modell hat seine eigene Sichtbarkeit a. Ein neues blendet erst ein, wenn es geladen ist, solange bleibt das alte ganz stehen. Wird mittendrin weitergeklickt, geht es von den sichtbaren Werten aus weiter */
  const inst=o.stat||o.t>=60,LS=M.ls||(M.ls=[]),rdy=k=>m3Ready(k,s,inst);let me=LS.find(q=>q.k===want);if(want&&!me)LS.push(me={k:want,a:0});
  if(inst)M.ls=me&&rdy(want)?[Object.assign(me,{a:1})]:me?[me]:[];
  else if(R){const go=!want||rdy(want),d=(o.dt||0)/.9;for(const q of LS)q.a=cl(q.a+(q===me?(go?d:0):(go?-d:0)));M.ls=LS.filter(q=>q===me||q.a>0)}
  const E1=x=>x*x*(3-2*x),ha=M.ls.reduce((m,q)=>q.k.endsWith('\nholo')?Math.max(m,E1(q.a)):m,0),ra=M.ls.reduce((m,q)=>q.k.endsWith('\nholo')?m:Math.max(m,E1(q.a)),R?0:1),any=Math.max(ha,ra);
  m3Halo(g,s,Math.max(w,h)*.78,inst||!R?1:any);
  /* Hologramm: farbiger Schein statt Schatten */
  if(ha>.004)K.glow(g,s.x,s.y,Math.max(w,h)*.6,lookCol(s,'holo'),.2*ha,1);
  if(s.shadow>.01&&ra>.004){g.save();g.translate(s.x,s.y+h*.47);g.scale(w*.42,h*.05);K.glow(g,0,0,1,[0,0,0],.45*s.shadow*ra,1);g.restore()}
  if(!R||!M.ls.length)return;
  const[W,H]=m3Size(g,R,w,h),rad=Math.PI/180;R.r.toneMappingExposure=1.05*Math.max(.2,s.exp);
  /* leises Pendeln: einmal für alle Modelle, sonst springt das neue, sobald das alte weg ist */if(s.pendel&&!o.stat)o={...o,spin:(o.spin||0)+s.pendel*Math.sin(T*.32)};
  const one=(key,alpha,k)=>{const[src,lk0]=key.split('\n'),look=lk0,E=m3Model(src);if(!E.ok||alpha<.01)return;const cam=m3View(E,s,src,w,h,o.spin,k);
    E.key.position.set(Math.sin(s.light*rad)*3,2.5,Math.cos(s.light*rad)*3);E.rim.position.set(-Math.sin(s.light*rad)*3,1.6,-3);E.rim.intensity=2.4*cl(s.rim,0,2);
    const tc=new THREE.Color(...s.tint.map(v=>v/255)),wa=cl(s.wire),em=Math.max(0,s.emit);
    E.mats.forEach(q=>{const m=q.m;if(q.c){m.color.copy(q.c).lerp(tc,cl(s.tintA))}m.transparent=q.tr||wa>.01;m.opacity=q.op*(1-.85*wa);m.depthWrite=q.dw&&wa<.5;if(q.em)m.emissiveIntensity=q.ei*em});
    E.wires.forEach(x=>{x.visible=wa>.01;x.material.opacity=.55*wa;x.material.color.setRGB(s.wirec[0]/255,s.wirec[1]/255,s.wirec[2]/255)});
    l3Use(E,look,s,o.stat?0:T);if(look==='holo'&&s.hud>.01)l3Hud(g,s,w,h,o.stat?0:T,al*alpha*cl(s.hud),lookCol(s,'holo'),true);
    if(s.parts&&E.teile){m3Teile(g,R,E,s,cam,W,H,al*alpha,look);return}
    let B=null;if(E.stk){const to=o.to||s;/* Beschriftungen zuerst planen: Das stellt das Modell kurz um */const view=q=>m3View(E,q,src,w,h,o.spin,k);if(to.labels&&(to.labels===true||to.labels.length)&&key===want){BAU.planOf(E,{...to,src},g,q=>m3View(E,q,src,w,h,0,1),R);R.r.setViewport(0,0,W,H);R.r.setScissor(0,0,W,H);R.r.setScissorTest(true);l3Use(E,look,s,o.stat?0:T)}
      B=BAU.vor(E,s,to,M,o.stat||reduced||o.t>=60&&!o.dt?-1:o.dt||0,T,key===want);if(E.dyn)E.dyn.vor(E,s,B.to,B,B.dt,o);view(B.s);BAU.stellen(E,B.s,B.p,s.bg);BAU.fluss(E,s);if(E.dyn)E.dyn.stellen(E,B);if(look==='holo'||look==='ink')E.stk.forEach(t=>{if(t.v<.5)t.g.visible=false})}
    try{R.r.render(E.sc,cam);g.globalAlpha=al*alpha;m3Put(g,R,W,H,s.x,s.y,w,h,s.fade,0,B?s.fadel*cl((B.s._z-1)*4):0)}catch(e){}
    if(look==='holo'&&s.hud>.01)l3Hud(g,s,w,h,o.stat?0:T,al*alpha*cl(s.hud),lookCol(s,'holo'));
    if(B){const to=B.to;BAU.schilder(g,E,B,s,{...to,src},cam,al*alpha,o,q=>m3View(E,q,src,w,h,0,1),R);if(E.dyn)E.dyn.ueber(g,E,B,B.s,to,cam,al*alpha,o)}
    /* Lichtschein um leuchtende Teile (Glühbirne an, Flamme), wie ein Blendenfleck in der Kamera */
    if(s.bloom>.01&&E.glowAt){const p=E.glowAt.clone().applyMatrix4(E.piv.matrixWorld).project(cam),gx=s.x-w/2+(p.x*.5+.5)*w,gy=s.y-h/2+(-p.y*.5+.5)*h;
      g.save();g.globalCompositeOperation='lighter';g.globalAlpha=al*alpha*cl(s.bloom);glow(g,gx,gy,Math.min(w,h)*.55,s.bloomc,1);glow(g,gx,gy,Math.min(w,h)*.16,s.bloomc,1);g.restore()}};
  /* Überblendung: altes Modell geht etwas zurück und blendet aus, das neue kommt nach vorn */
  M.ls.slice().sort((a,b)=>(a.k===want)-(b.k===want)).forEach(q=>{const e=E1(q.a);one(q.k,e,.92+.08*e)});g.globalAlpha=1}};

/* ---------------- Erde: echte Satellitenbilder auf einer 3D-Kugel (statt gezeichnetem Globus) ----------------
   Texturen in engine/library/earth-*.jpg: Solar System Scope (CC BY 4.0), nach NASA-Daten. Ländergrenzen: Natural Earth (gemeinfrei).
   lon, lat = Blickmitte in Grad (gleitet); zoom ≥ 1 = näher heran (3 ≈ ein großes Land); spin = Drehung in Grad pro Sekunde;
   hl = Länder hervorheben (['LBY', 'Deutschland', …]), hlc = Farbe; pts = Orte [[lon, lat], …], ptc = Farbe;
   arcs = Bögen [[lon1, lat1, lon2, lat2], …], arcp = wie weit gezeichnet (0 → 1), arcc = Farbe;
   clouds = Wolken (0 → 1); night = Nacht mit Stadtlichtern (0 → 1); light = Sonnenrichtung in Grad (−90 links … 90 rechts);
   atmo = Lufthülle (0 → 1). */
const E3={s:null,n:0};
function e3Tex(key,srgb){const url=(OBJ.earth.media||{})[key];if(!url)return null;E3.n++;const ok=()=>{E3.n--;if(!E3.n)dispatchEvent(new Event('praesi-asset'))},t=new THREE.TextureLoader().load(url,ok,undefined,ok);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function e3Scene(){if(E3.s!==null)return E3.s;const R=m3R();if(!R){E3.s=false;return false}
  const sc=new THREE.Scene(),piv=new THREE.Group();sc.add(piv);
  const day=e3Tex('lib:earth-day',true),data=e3Tex('lib:earth-data'),night=e3Tex('lib:earth-night',true),cl0=e3Tex('lib:earth-clouds');
  const mat=new THREE.MeshStandardMaterial({map:day,roughnessMap:data,roughness:1,metalness:0,bumpMap:data,bumpScale:1.5,emissiveMap:night,emissive:0xffcf8a,emissiveIntensity:0});
  piv.add(new THREE.Mesh(new THREE.SphereGeometry(1,128,80),mat));
  const cm=new THREE.MeshStandardMaterial({color:0xffffff,alphaMap:cl0,transparent:true,depthWrite:false,roughness:1,metalness:0,opacity:.6}),clouds=new THREE.Mesh(new THREE.SphereGeometry(1.006,128,80),cm);piv.add(clouds);
  const vs='varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
  const glowM=(fs,side)=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(0x7fb2ff)},k:{value:1}},vertexShader:vs,fragmentShader:fs,transparent:true,blending:THREE.AdditiveBlending,side,depthWrite:false});
  /* Lufthülle: blauer Saum am Rand der Kugel und ein weicher Schein außen */
  const haze=glowM('uniform vec3 c;uniform float k;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-max(dot(vN,vV),0.),3.)*k*.9;gl_FragColor=vec4(c*f,f);}',THREE.FrontSide),
    halo=glowM('uniform vec3 c;uniform float k;varying vec3 vN;varying vec3 vV;void main(){float t=clamp(-dot(vN,vV)/.5,0.,1.);float f=t*t*t*k*.5;gl_FragColor=vec4(c*f,f);}',THREE.BackSide);
  /* Lufthülle: haze = heller Rand auf der Kugel, halo = Schein darum, am Kugelrand am stärksten und nach außen weich auf 0 (keine sichtbare Kante, auch auf hellem Hintergrund) */
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(1.012,96,64),haze));sc.add(new THREE.Mesh(new THREE.SphereGeometry(1.16,96,64),halo));
  const sun=new THREE.DirectionalLight(0xfff6ea,2.6),amb=new THREE.AmbientLight(0xb8c8ff,.07);sc.add(sun,amb);
  /* Looks der Erde: holo = Kugel aus Lichtpunkten (Land) mit Gradnetz und leuchtendem Rand, flat = flache Illustration (Land, Meer, Kontur) */
  const globe=piv.children[0],vsU='varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
  const gU={m:{value:data},c:{value:new THREE.Color(0x5fe1ff)},k:{value:1},sea:{value:new THREE.Color(0xbfd9e6)},lnd:{value:new THREE.Color(0xf3e9d2)},ink:{value:new THREE.Color(0x1d1d1f)},L:{value:new THREE.Vector3(0,0,1)}};
  const holoM=new THREE.ShaderMaterial({uniforms:gU,vertexShader:vsU,transparent:true,depthWrite:false,fragmentShader:'uniform sampler2D m;uniform vec3 c;uniform float k;varying vec2 vU;varying vec3 vN;varying vec3 vV;float ln(float x){float f=fract(x);return 1.-smoothstep(0.,.035,min(f,1.-f));}void main(){float land=step(.06,texture2D(m,vU).g);vec2 q=fract(vec2(vU.x*220.,vU.y*110.))-.5;float d=smoothstep(.36,.2,length(q));float f=1.-max(dot(normalize(vN),normalize(vV)),0.);float rim=pow(f,2.2);float grid=max(ln(vU.x*24.),ln(vU.y*12.));float a=clamp(land*d*.9+.07+rim*.75+grid*.16,0.,1.)*k;gl_FragColor=vec4(c*(.55+.55*land*d+.6*rim),a);}'});
  const flatM=new THREE.ShaderMaterial({uniforms:gU,vertexShader:vsU,fragmentShader:'uniform sampler2D m;uniform vec3 sea;uniform vec3 lnd;uniform vec3 ink;uniform vec3 L;varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){float land=smoothstep(.04,.1,texture2D(m,vU).g);vec3 col=mix(sea,lnd,land);float sh=dot(normalize(vN),normalize(L));col*=sh<-.15?.84:1.;float f=1.-max(dot(normalize(vN),normalize(vV)),0.);col=mix(col,ink,smoothstep(.9,.93,f));gl_FragColor=vec4(col,1.);}'});
  E3.s={sc,piv,mat,cm,clouds,haze,halo,sun,amb,globe,holoM,flatM,gU,cam:new THREE.PerspectiveCamera(26,1,.01,60),v:new THREE.Vector3(),hc0:new THREE.Color(0x7fb2ff),hc1:new THREE.Color(0xe2eeff)};return E3.s}
const e3Look=s=>{const l=lookOf(s);return l==='holo'||l==='real'?l:'flat'},e3Mat=(E,l)=>l==='holo'?E.holoM:l==='flat'?E.flatM:E.mat;
function e3Ready(s){const E=e3Scene();if(!E||E3.n)return false;const k=e3Look(s),H=E.hot||(E.hot={});
  if(!H[k]){H[k]=1;const m=e3Mat(E,k);m3Heat(E.sc,E.cam,k==='real'?[m,E.cm]:[m,E.mat],()=>{E.globe.material=m;E.clouds.visible=k==='real'}).then(()=>{H[k]=2})}return H[k]===2}
OBJ.earth={dur:2.2,turn:360,state:{x:960,y:540,w:900,h:900,lon:10,lat:20,zoom:1,spin:0,hl:[],hlc:'#F2C14E',pts:[],ptc:'#ffffff',arcs:[],arcp:1,arcc:'#F2C14E',clouds:.55,night:0,light:-45,atmo:1,look:'',lc:'',sea:'',halo:0,haloc:'#7fb2ff',bg:'#0b1020',a:1},
ease:{lon:'eio',lat:'eio',zoom:'eio',arcp:'eio',night:'eio',clouds:'eio'},
init(){return{hlA:{}}},
warm(s,f){const R=m3R();if(!R||!(s.a>0))return true;const W=Math.max(256,Math.min(1280,Math.ceil(s.w*f)));m3Grow(R,W,Math.max(64,Math.round(W*s.h/s.w)));return e3Ready(s)},
draw(g,s,T,o){if(!begin(g,s))return;const w=s.w,h=s.h,M=o.mem||{hlA:{}},inst=o.stat||o.t>=60;let al=cl(s.a);
  if(o.measure){g.beginPath();g.arc(s.x,s.y,Math.min(w,h)/2,0,TAU);g.fillStyle='#000';g.fill();return}
  const R=m3R(),E=R?e3Scene():null;
  /* Erst zeigen, wenn alle Satellitenbilder da sind, dann einblenden (sonst wäre die Kugel kurz schwarz) */
  M.a=!E||inst?+!E3.n:cl((M.a||0)+(e3Ready(s)||M.a>0?(o.dt||0)/.9:0));const sh=M.a*M.a*(3-2*M.a);m3Halo(g,s,Math.min(w,h)*.8,E?sh:1);if(!E||!sh)return;al*=sh;g.globalAlpha=al;
  const[W,H]=m3Size(g,R,w,h),rad=Math.PI/180,cam=E.cam;R.r.toneMappingExposure=1.05;
  cam.aspect=w/h;cam.updateProjectionMatrix();
  /* Kamera: bei zoom 1 passt die Kugel mit Lufthülle in den Ausschnitt, mit mehr zoom geht sie auf die Oberfläche zu */
  const th=Math.tan(cam.fov*rad/2),d1=1.22/Math.min(th,th*w/h)/Math.cos(cam.fov*rad/2)+.02,d=1+(d1-1)/Math.max(1,s.zoom);cam.position.set(0,0,d);cam.lookAt(0,0,0);
  const lon=s.lon+o.spin;E.piv.rotation.set(s.lat*rad,-Math.PI/2-lon*rad,0,'XYZ');E.clouds.rotation.y=o.stat?0:T*.004;
  const nt=cl(s.night),ld=s.light*rad;E.sun.position.set(Math.sin(ld)*4,1.2,Math.cos(ld)*4);E.sun.intensity=2.6*(1-.94*nt);E.amb.intensity=.07*(1-.5*nt);E.mat.emissiveIntensity=1.7*nt;
  E.cm.opacity=.85*cl(s.clouds);E.clouds.visible=s.clouds>.01;E.haze.uniforms.k.value=cl(s.atmo)*(1-.6*nt);/* Auf hellem Hintergrund wird der Schein heller und schwächer, sonst wirkt er wie ein grauer Schatten */
  const bl=s.bg&&s.bg.length>2?(.2126*s.bg[0]+.7152*s.bg[1]+.0722*s.bg[2])/255:0,lite=cl((bl-.45)/.3);E.halo.uniforms.c.value.copy(E.hc0).lerp(E.hc1,lite);E.halo.uniforms.k.value=cl(s.atmo)*(1-.5*nt)*(1-.55*lite);
  /* Look: real = Satellitenbild, holo = Lichtpunkte-Kugel, alles andere (flat, toon, clay, ink) = flache Illustration */
  const lk=e3Look(s),rgb3=(v,c)=>v.setRGB(c[0]/255,c[1]/255,c[2]/255);E.globe.material=e3Mat(E,lk);
  if(lk==='holo'){const lc=lookCol(s,'holo');rgb3(E.gU.c.value,lc);E.clouds.visible=false;rgb3(E.haze.uniforms.c.value,lc);rgb3(E.halo.uniforms.c.value,lc);E.haze.uniforms.k.value=.8*cl(s.atmo);E.halo.uniforms.k.value=.6*cl(s.atmo)}
  if(lk==='flat'){/* Farben aus dem Style: Meer und Land als zwei Töne zwischen Hintergrund und Schrift, Kontur in Schriftfarbe (eigene Farben: lc = Land, sea = Meer) */
    const ik=lookCol({},'ink'),bg=Array.isArray(s.bg)&&s.bg.length>2?s.bg:[255,255,255],mx=(t)=>bg.map((v,i)=>v+(ik[i]-v)*t);rgb3(E.gU.lnd.value,Array.isArray(s.lc)&&s.lc.length>2?s.lc:mx(.3));rgb3(E.gU.sea.value,Array.isArray(s.sea)&&s.sea.length>2?s.sea:mx(.09));rgb3(E.gU.ink.value,ik);
    E.gU.L.value.set(Math.sin(ld)*4,1.2,Math.cos(ld)*4).normalize();E.clouds.visible=false;E.haze.uniforms.k.value=0;E.halo.uniforms.k.value=0}
  try{R.r.render(E.sc,cam);g.globalAlpha=al;m3Put(g,R,W,H,s.x,s.y,w,h,0,cl((s.zoom-1.02)*3))}catch(e){return}
  /* nah herangezoomt (Linse): Länder, Orte und Bögen enden an der Linsenkante */
  const lens=cl((s.zoom-1.02)*3)>.005;if(lens){g.save();g.beginPath();g.arc(s.x,s.y,Math.min(w,h)/2,0,TAU);g.clip()}
  /* Länder, Orte und Bögen: scharf in 2D über das Bild gezeichnet (folgen der Drehung der Kugel) */
  E.piv.updateMatrixWorld(true);const mw=E.piv.matrixWorld,v=E.v,ox=s.x-w/2,oy=s.y-h/2;
  const rL=Math.tan(Math.asin(Math.min(.999,1/d)))/th,lim=[0,0];
  /* sichtbar, wenn der Strahl von der Kamera zum Punkt die Kugel nicht vorher trifft */
  const pj=(lo,la,alt,out)=>{const a=lo*rad,b=la*rad,r=1+(alt||0);v.set(Math.cos(b)*Math.cos(a)*r,Math.sin(b)*r,-Math.cos(b)*Math.sin(a)*r).applyMatrix4(mw);
    const Dx=v.x,Dy=v.y,Dz=v.z-d,A2=Dx*Dx+Dy*Dy+Dz*Dz,B2=2*d*Dz,C2=d*d-1,disc=B2*B2-4*A2*C2,vis=disc<0||(-B2-Math.sqrt(disc))/(2*A2)>.9995;
    v.project(cam);let nx=v.x,ny=v.y;if(!vis){const k=Math.hypot(nx*w/h,ny)||1;nx=nx/k*rL;ny=ny/k*rL}out[0]=ox+(nx*.5+.5)*w;out[1]=oy+(-ny*.5+.5)*h;return vis};
  const want={};for(const n of(s.hl||[]))try{want[K.world(n).code]=n}catch(_){}
  const dt=inst?1:Math.min(1,(o.dt||0)*3);for(const k of new Set([...Object.keys(want),...Object.keys(M.hlA)])){const cur=M.hlA[k]||0,tg=want[k]?1:0;M.hlA[k]=inst?tg:cur+(tg-cur)*dt;if(Math.abs(M.hlA[k]-tg)<.004)M.hlA[k]=tg;if(!M.hlA[k]&&!tg)delete M.hlA[k]}
  const sc2=Math.min(w,h)/900;g.lineJoin='round';g.lineCap='round';
  for(const k in M.hlA){const ha=M.hlA[k];if(ha<.01)continue;let C0;try{C0=K.world(k)}catch(_){continue}g.beginPath();let any=false;
    for(const ring of C0.rings){ring.forEach((p,i)=>{if(pj(p[0],p[1],0,lim))any=true;i?g.lineTo(lim[0],lim[1]):g.moveTo(lim[0],lim[1])});g.closePath()}
    if(!any)continue;g.globalAlpha=al*ha*.42;g.fillStyle=C(s.hlc);g.fill();g.globalAlpha=al*ha;g.strokeStyle=C(s.hlc);g.lineWidth=2.6*sc2;g.stroke()}
  const ap=cl(s.arcp);
  for(const[A,av]of K.fadeList(M,'arcs',o.to&&!o.stat?o.to.arcs:s.arcs,o.dt,inst)){if(!A||A.length<4)continue;g.globalAlpha=al*av;const[a1,b1,a2,b2]=A,N=56,P=[];
    const p1=[Math.cos(b1*rad)*Math.cos(a1*rad),Math.sin(b1*rad),Math.cos(b1*rad)*Math.sin(a1*rad)],p2=[Math.cos(b2*rad)*Math.cos(a2*rad),Math.sin(b2*rad),Math.cos(b2*rad)*Math.sin(a2*rad)];
    const om=Math.acos(cl(p1[0]*p2[0]+p1[1]*p2[1]+p1[2]*p2[2],-1,1))||1e-6,so=Math.sin(om),n=Math.max(1,Math.round(N*ap));
    for(let i=0;i<=n;i++){const t=i/N,k1=Math.sin((1-t)*om)/so,k2=Math.sin(t*om)/so,x=k1*p1[0]+k2*p2[0],y=k1*p1[1]+k2*p2[1],z=k1*p1[2]+k2*p2[2],o2=[0,0];
      const vis=pj(Math.atan2(z,x)/rad,Math.asin(cl(y,-1,1))/rad,Math.sin(Math.PI*t)*om*.16,o2);P.push([o2[0],o2[1],vis])}
    g.strokeStyle=C(s.arcc);g.lineWidth=Math.max(2.5,4*sc2);g.beginPath();let pen=false;for(const q of P){if(q[2]){pen?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);pen=true}else pen=false}g.stroke();
    const hd=P[P.length-1];if(ap>.02&&ap<.995&&hd[2]){g.fillStyle=C(s.arcc);g.beginPath();g.arc(hd[0],hd[1],5*sc2,0,TAU);g.fill()}}
  for(const[p,pv]of K.fadeList(M,'pts',o.to&&!o.stat?o.to.pts:s.pts,o.dt,inst)){if(!p||p.length<2)continue;const q=[0,0];if(!pj(p[0],p[1],0,q))continue;g.globalAlpha=al*pv;glow(g,q[0],q[1],30*sc2,s.ptc,1);g.fillStyle=C(s.ptc);g.beginPath();g.arc(q[0],q[1],Math.max(5,7*sc2),0,TAU);g.fill();
    g.strokeStyle=C(s.ptc,.9);g.lineWidth=Math.max(2,2.5*sc2);g.beginPath();g.arc(q[0],q[1],Math.max(11,16*sc2),0,TAU);g.stroke()}
  if(lens)g.restore();g.globalAlpha=1}};
})();
