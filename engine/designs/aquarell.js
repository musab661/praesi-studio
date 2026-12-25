/* ===== Design "aquarell": Farbe läuft ins Papier =====
   Weißes Aquarellpapier. Zu jeder Folie gehört nasse Farbe, die beim Weiterklicken in das Papier läuft, am Rand trocknet und dort dunkler wird. Die Farbe der letzten Folie wird mit Wasser ausgewaschen.
   Fotos erscheinen in einem Farbfleck, Balken sind Pinselstriche, Anteile ein gemalter Bogen, Punkte ein Tupfer.
   Gerechnet wird die Farbe auf der Grafikkarte (ein einziges Bild, kleiner als der Bildschirm), und nur, solange sich etwas ändert. Farbe wirkt wie echte Lasur: Schichten nehmen dem Papier Licht weg, statt es zu überdecken. */
DESIGN.add('aquarell',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,NS=9,CW=14,/* je Fleck: x, y, halbe Breite, halbe Höhe, Rundung, gelaufen, Kraft, Foto, Farbe A (3), Farbe B (3) */BL=NS*CW,N=BL*2,GW=1200,GH=675,G_=(laut,ruhig)=>X_.wild?laut:ruhig;let X_={};const Z=new Map();
/* Pigmente: Licht, das eine volle Schicht durchlässt */
const PG={blau:[[.13,.40,.74],[.22,.62,.74]],gruen:[[.24,.60,.44],[.55,.74,.36]],tuerkis:[[.14,.58,.62],[.24,.44,.76]],tief:[[.045,.20,.44],[.05,.36,.50]],tiefg:[[.04,.30,.33],[.09,.24,.45]],ocker:[[.93,.62,.20],[.88,.44,.26]]};
const f=(x,y,w,h,p,o)=>({x,y,w:w/2,h:h/2,r:.7,s:.6,p,ph:0,...o});
/* Ruhig: ein Farbton für den ganzen Vortrag, ein blasser Fleck pro Folie, Text daneben auf dem Papier. Mit "wild": true satte Farben, mehrere Flecken, Titel in der Farbe */
const farb=n=>X_.wild?['blau','gruen','tuerkis'][n%3]:'blau',nur=L=>X_.wild?L:L.slice(0,1);
const kopf=(s,o)=>box({v:s.title,x:150,w:1620,y:96,h:150,va:'m',max:G_(92,60),min:38,tag:'h2',k:'gr',...o});
const SL={
title:(s,n)=>!X_.wild?{h:box({v:s.title,x:170,w:1080,y:190,h:s.sub?410:640,va:s.sub?'b':'m',max:138,min:56,tag:n?'h2':'h1',k:'gr'})+box({v:s.sub,x:174,w:1020,y:650,h:140,max:46,min:28,k:'nb',dl:200}),k:stepsIn(s.title,s.sub),d:[{c:[n?f(1700,560,560,760,'blau',{r:.9,s:.4}):f(1640,520,760,940,'blau',{r:.8,s:.52})]}]}:({h:'<div class="hell">'+box({v:s.title,al:n?'l':'c',x:n?230:300,w:n?1180:1320,y:210,h:s.sub?410:600,va:s.sub?'b':'m',max:200,min:64,tag:n?'h2':'h1',k:'gr'})+box({v:s.sub,al:n?'l':'c',x:n?236:380,w:n?1100:1160,y:664,h:150,max:58,min:32,k:'nb',dl:200})+'</div>',k:stepsIn(s.title,s.sub),d:[{c:n?[f(800,540,1560,860,'tiefg',{s:1.5,r:.5}),f(1640,180,420,300,'gruen',{s:.7,r:1})]:[f(960,530,1640,840,'tief',{s:1.5,r:.6}),f(1590,880,560,330,'gruen',{s:.7,r:1}),f(280,190,460,260,'tuerkis',{s:.6,r:1})]}]}),
text(s,n){const P=list(s.points),rev=s.build!=='none',l=n%2===1,x=l?700:170,w=1050,p=farb(n),st=[f(l?G_(250,180):G_(1660,1750),560,G_(640,500),1240,p,{r:.45,s:G_(.72,.42)}),f(l?470:1440,900,360,260,farb(n+1),{r:1,s:.5})];if(!P.length)return{h:kopf(s,{x,w,y:180,h:190,va:'b',max:G_(110,66)})+box({v:s.text,x,w,y:s.title?410:220,h:s.title?470:640,va:s.title?'t':'m',max:G_(88,s.title?54:72),min:36,k:'tx',dl:140}),k:stepsIn(s.title,s.text),d:[{c:nur(st)}]};
  const T=s.text?490:386,H=Math.min(180,(930-T)/P.length);
  return{h:kopf(s,{x,w,y:130,h:180,va:'b',max:G_(110,66)})+(s.text?box({v:s.text,x,w,y:336,h:130,max:46,min:28,k:'nb',dl:90}):'')+DESIGN.zeilen(P,{x:x+90,w:w-90,y:T,h:930-T,row:180,max:G_(76,54),rev,past:.76,dl:160}),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P)),
    d:Array.from({length:rev?P.length:1},(_,k)=>({c:[st[0],...P.slice(0,NS-1).map((q,j)=>rev&&j>k?null:f(x+34,T+H*.3,rev&&j<k?G_(46,40):G_(74,60),rev&&j<k?G_(42,36):G_(66,54),farb(n+1),{r:1,s:rev&&j<k?G_(.5,.42):G_(1.15,1),z:j}))]}))}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L;if(q)return{h:(T?kopf(s,{x:980,w:760,y:180,h:110,max:60}):'')+box({v,al:'c',x:320,w:480,y:400,h:280,va:'m',max:G_(190,168),min:70,k:'gr za',dl:220})+box({v:L,x:980,w:760,y:T?300:240,h:T?520:600,va:'m',max:G_(96,54),min:34,k:'gr',dl:320}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({c:[f(560,540,760,760,farb(n),{r:2,s:G_(1.05,.85),w2:Math.max(.02,p/100)}),f(560,540,760,760,farb(n),{r:2,s:.13,w2:1})]}))};
  const l=n%2===0,sm=G_(0,180);return{h:(T?kopf(s,{x:l?170:850,w:900,al:l?'l':'r',y:110,h:90,max:54}):'')+box({v,x:(l?170:470)+(l?0:sm),w:1280-sm,al:l?'l':'r',y:210,h:430,va:'b',max:G_(380,270),min:90,k:'gr za',dl:160})+box({v:L,x:l?180:470,w:l?1100:1270,al:l?'l':'r',y:680,h:210,max:G_(76,52),min:32,k:'tx',dl:300}),k:stepsIn(v,L),d:[{c:!X_.wild?[f(l?1690:230,520,560,820,'blau',{r:.9,s:.42})]:[f(l?1330:560,470,980,760,farb(n),{r:.95,s:.42}),f(l?1690:220,800,380,300,farb(n+1),{r:1,s:.6})]}]}},
big:(s,n)=>!X_.wild?{h:box({v:s.text||s.title,x:170,w:1160,y:170,h:740,va:'m',max:112,min:48,k:'gr'}),k:stepsIn(s.text||s.title),d:[{c:[f(1700,n%2?330:760,600,760,'blau',{r:.95,s:.45})]}]}:({h:'<div class="hell">'+box({v:s.text||s.title,al:'c',x:290,w:1340,y:180,h:720,va:'m',max:180,min:58,k:'gr'})+'</div>',k:stepsIn(s.text||s.title),d:[{c:[f(960,540,1680,900,n%2?'tief':'tiefg',{s:1.5,r:.55}),f(n%2?300:1640,n%2?890:200,480,300,farb(n),{r:1,s:.6})]}]}),
quote(s,n){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:340,w:1340,y:150,h:510,va:'m',max:G_(120,88),min:42,k:'ku'})+box({v:s.author,x:346,w:1300,y:700,h:90,max:50,min:30,k:'nb',dl:280}),k:t.steps,d:[{c:nur([f(1000,G_(1040,1090),2300,420,farb(n+1),{r:.4,s:G_(.7,.42)}),f(60,300,360,620,farb(n),{r:.9,s:.6})])}]}},
question:(s,n)=>({h:box({v:s.question||s.title,x:170,w:s.answer?1500:G_(1500,1200),y:s.answer?130:200,h:s.answer?330:680,va:'m',max:s.answer?G_(130,84):G_(180,112),min:46,tag:'h2',k:'gr'})+(s.answer?box({v:s.answer,al:'c',x:640,w:960,y:580,h:270,va:'m',max:G_(96,60),min:34,step:1,k:'gr',dl:380}):''),k:s.answer?1:0,d:!X_.wild?(s.answer?[{c:[f(1120,715,300,190,'blau',{r:1,s:.34})]},{c:[f(1120,715,1300,480,'blau',{r:.8,s:.26})]}]:[{c:[f(1720,760,620,760,'blau',{r:.95,s:.42})]}]):s.answer?[{c:[f(1760,140,460,420,farb(n+1),{r:1,s:.6})]},{c:[f(1760,140,460,420,farb(n+1),{r:1,s:.6}),f(1120,715,1300,520,farb(n+2),{r:.8,s:.44})]}]:[{c:[f(1500,860,1200,660,farb(n),{r:.9,s:.5})]}]}),
compare(s){const foc=s.build!=='none',p={y:440,w:620,ph:460,foc:G_(.6,.76),...G_({},{max:56,pmax:46,tmax:48})},c=(l,a)=>f(l?510:1410,620,860,790,l?'blau':G_('gruen','tuerkis'),{r:.7,s:a==null?G_(.42,.24):a?G_(.5,.3):G_(.16,.1)});return{h:kopf(s,{al:'c',y:66,h:120,max:G_(80,58)})+DESIGN.spalte(s.left,1,{...p,x:220})+DESIGN.spalte(s.right,2,{...p,x:1120}),k:foc?2:0,d:(foc?[0,1,2]:[0]).map(k=>({c:[c(1,k?k===1:null),c(0,k?k===2:null)]}))}},
cards(s){const A=list(s.cards).slice(0,6).map(c=>typeof c==='string'?{head:c}:c),n=A.length,all=s.build==='all',W=Math.min(520,1660/n),x0=960-W*n/2,cx=i=>Math.round(x0+W*(i+.5)),pal=X_.wild?['blau','gruen','tuerkis','ocker','blau','gruen']:Array(6).fill('blau');
  return{h:kopf(s,{al:'c',y:70,h:130,max:G_(88,60)})+A.map((c,i)=>{const o={step:all?null:i,past:!all&&i<n-1?.84:null},d=all?300+i*80:i?300:420,x=Math.round(cx(i)-W/2);return box({v:c.head,al:'c',x:x+16,y:590,w:Math.round(W-32),h:130,va:'b',max:G_(72,52),min:28,g:'kk',k:'gr',dl:d,...o})+box({v:c.text,al:'c',x:x+24,y:742,w:Math.round(W-48),h:210,max:G_(46,40),min:26,g:'kt',k:'nb',dl:d+70,...o})}).join(''),k:all?0:n-1,
    d:Array.from({length:all?1:n},(_,k)=>({c:A.map((c,i)=>!all&&i>k?null:f(cx(i),G_(390,430),G_(Math.min(340,W-50),Math.min(230,W-70)),G_(300,200),pal[i],{r:1,s:!all&&i<k?G_(.5,.36):G_(.95,.8)}))}))}},
chart(s,n){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n+1);const Q=DESIGN.bars(s,7),m=Q.n,H=Math.min(170,720/m),y0=270+(720-H*m)/2,b=Math.min(104,H*.66),hl=Q.B.some(q=>q.hl);
  return{h:kopf(s,{y:90,h:140})+Q.B.map((q,j)=>box({v:q.label,al:'r',x:150,w:400,y:Math.round(y0+j*H),h:Math.round(H),va:'m',max:G_(58,46),min:26,g:'cl',k:'tx',dl:200+j*60})+box({v:Q.text(j),x:1590,w:260,y:Math.round(y0+j*H),h:Math.round(H),va:'m',max:G_(68,54),min:30,g:'cw',k:'gr za',dl:320+j*60})).join(''),k:Q.K-1,
    d:Array.from({length:Q.K},(_,k)=>({c:Q.B.map((q,j)=>{const w=Math.max(26,930*Math.max(0,Q.at(j,k))/Q.max);return f(600+w/2,y0+(j+.5)*H,w,b,G_(q.hl||!hl?'gruen':'blau','blau'),{r:.5,s:q.hl||!hl?G_(1.15,.85):G_(.6,.34),x0:600})})}))}},
image(s,n){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text;DESIGN.photo(src);if(s.fit==='full'||!t)return{h:box({v:s.title,x:170,w:1580,y:s.text?856:876,h:s.text?90:120,va:'m',max:G_(80,62),min:34,k:'gr'})+box({v:s.text,x:172,w:1580,y:946,h:64,va:'m',max:44,min:26,k:'nb',dl:160}),k:stepsIn(s.title,s.text),d:[{ph:src,c:[t?f(960,350,2060,870,'blau',{r:.2,s:0,ph:1}):f(960,540,1800,980,'blau',{r:.35,s:0,ph:1})]}]};
  const l=n%2===0;return{h:box({v:s.title,x:l?1090:170,w:680,y:210,h:300,va:'b',max:G_(112,72),min:42,k:'gr'})+box({v:s.text,x:l?1090:170,w:660,y:s.title?544:330,h:300,max:G_(56,46),min:28,k:'nb',dl:180}),k:stepsIn(s.title,s.text),d:[{ph:src,c:nur([f(l?540:1380,540,1000,900,farb(n),{r:.75,s:0,ph:1}),f(l?970:950,850,340,260,farb(n),{r:1,s:.6})])}]}}};
/* ---------- Farbe auf der Grafikkarte ---------- */
const FS=`precision highp float;uniform vec4 R[18];uniform vec4 Q[18];uniform vec4 A[18];uniform vec3 B[18];uniform int n;uniform sampler2D P0;uniform sampler2D P1;uniform vec4 C0;uniform vec4 C1;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*v(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s/.97;}
void main(){vec2 p=vec2(gl_FragCoord.x/${GW}.*1920.,1080.-gl_FragCoord.y/${GH}.*1080.);
vec2 w=vec2(fb(p/330.),fb(p/330.+51.))-.5;float fein=fb(p/46.+9.)-.5,wolke=fb(p/300.+w*2.+77.),mi=fb(p/520.+w+23.),korn=v(p/2.6)*.6+v(p/5.7+4.)*.4;
vec3 L=vec3(0.),bild=vec3(0.);float ba=0.;
for(int i=0;i<18;i++){if(i>=n)break;vec4 r=R[i],q=Q[i];float m=min(r.z,r.w),amp=min(m*.55,150.);vec2 d=p+w*amp*1.5-r.xy;float t;
 if(q.x>1.5){float R0=r.z-52.,l=length(p+w*26.-r.xy);t=abs(l-R0)-52.-w.x*22.;float g=atan(d.x,-d.y)/6.28318;g=g<0.?g+1.:g;vec2 u=p-r.xy;g=atan(u.x,-u.y)/6.28318;g=g<0.?g+1.:g;float e=(g-q.y)*6.28318*R0;if(q.y>.998)e=-60.;t=max(t,max(e+fein*26.,-200.));t+=fein*10.;}
 else{float o=m*min(q.x,1.);vec2 k=abs(d)-r.zw+o;t=length(max(k,0.))+min(max(k.x,k.y),0.)-o;t+=fein*min(34.,m*.5);t+=(1.-q.y)*(m+90.)*(.55+1.1*wolke);}
 float nass=q.x>1.5?0.:1.-q.y,z=mix(1.7,46.,clamp(nass*1.5,0.,1.)),c=smoothstep(z,-z,t),in_=max(-t,0.);
 float rand=exp(-in_/7.)*.75+exp(-in_/42.)*.28,adr=smoothstep(.035,.0,abs(wolke-.52))*.16;
 float De=q.z*c*(.45+.8*wolke+rand*(1.-nass)+adr+(korn-.5)*.34);
 L+=-log(clamp(mix(A[i].rgb,B[i],smoothstep(.36,.64,mi)),.02,.99))*De*.62;
 if(q.w!=0.){float pa=abs(q.w)*c;vec4 cr=q.w>0.?C0:C1;vec2 uv=(p-cr.xy)/cr.zw;vec3 ph=q.w>0.?texture2D(P0,uv).rgb:texture2D(P1,uv).rgb;ph=mix(ph,vec3(1.),exp(-in_/30.)*.35);bild=mix(bild,ph,pa);ba=1.-(1.-ba)*(1.-pa);}}
vec3 pap=vec3(.992,.990,.980)-(korn-.5)*.028;vec3 col=pap*exp(-L);col=mix(col,(ba>0.?bild/max(ba,.001):bild)*(1.-(korn-.5)*.10),ba);gl_FragColor=vec4(col,1.);}`;
let GL=null;const TX=new Map();
function gl(){if(GL!==null)return GL;const c=document.createElement('canvas');c.width=GW;c.height=GH;const g=c.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});GL=false;if(!g)return GL;
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error('aquarell: '+g.getShaderInfoLog(o));return o},P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return GL;
  g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);g.viewport(0,0,GW,GH);
  const u={};for(const k of['R','Q','A','B','n','P0','P1','C0','C1'])u[k]=g.getUniformLocation(P,k);g.uniform1i(u.P0,0);g.uniform1i(u.P1,1);for(const k of[0,1]){g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,leer(g))}
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();GL=null;TX.clear()});return GL={c,g,u,R:new Float32Array(72),Q:new Float32Array(72),A:new Float32Array(72),B:new Float32Array(54)}}
const leer=g=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));return t};
/* Foto als Textur, höchstens 1600 px breit */
const tex=(G,src)=>{let t=TX.get(src);if(t)return t;const q=DESIGN.photo(src);if(!q.ok)return null;const g=G.g,k=Math.min(1,1600/q.im.naturalWidth),c=document.createElement('canvas');c.width=Math.round(q.im.naturalWidth*k);c.height=Math.round(q.im.naturalHeight*k);c.getContext('2d').drawImage(q.im,0,0,c.width,c.height);t=g.createTexture();g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);TX.set(src,t);return t};
function male(S){const G=gl(),x=S.f.x;if(!G)return null;const g=G.g,u=G.u;let n=0,key='';for(let j=0;j<NS*2;j++){const o=j*CW,s=x[o+6],ph=x[o+7];if(s<.004&&ph<.004||x[o+5]<.004)continue;const w=j<NS?0:1,sr=S.ph[w],fo=ph>.004&&sr&&tex(G,sr);
    G.R.set([x[o],x[o+1],Math.max(1,x[o+2]),Math.max(1,x[o+3])],n*4);G.Q.set([x[o+4],K.clamp(x[o+5]),Math.max(0,s),fo?(w?-1:1)*K.clamp(ph):0],n*4);G.A.set([x[o+8],x[o+9],x[o+10],0],n*4);G.B.set([x[o+11],x[o+12],x[o+13]],n*3);
    if(fo){const z=S.f.z,q=DESIGN.photo(sr),B=z[o+2]*2+80,H=z[o+3]*2+80,ar=q.ar,bw=Math.max(B,H*ar),bh=bw/ar;g.activeTexture(g.TEXTURE0+w);g.bindTexture(g.TEXTURE_2D,fo);const X0=z[o]-bw/2,Y0=z[o+1]-H/2-(bh-H)*.42;g.uniform4f(w?u.C1:u.C0,X0,Y0,bw,bh);key+=sr.length}n++}
  for(let i=0;i<n*4;i++)key+=G.R[i].toFixed(1)+','+G.Q[i].toFixed(3)+','+G.A[i].toFixed(3)+',';for(let i=0;i<n*3;i++)key+=G.B[i].toFixed(3)+',';
  if(S.key!==key||!S.cv){g.uniform4fv(u.R,G.R);g.uniform4fv(u.Q,G.Q);g.uniform4fv(u.A,G.A);g.uniform3fv(u.B,G.B);g.uniform1i(u.n,n);g.drawArrays(g.TRIANGLES,0,3);if(!S.cv){S.cv=document.createElement('canvas');S.cv.width=GW;S.cv.height=GH}S.cv.getContext('2d').drawImage(G.c,0,0);S.key=key}return S.cv}
/* ---------- Zustand ---------- */
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),F=S.f,put=(j,v,d)=>now?F.set(j,v):F.to(j,v,d),w=i%2,neu=S.wer[w]!==i,y=Z.get(i);S.i=i;S.k=k;S.wer[w]=i;if(q.ph||neu)S.ph[w]=q.ph||null;
  for(let j=0;j<NS;j++){const c=q.c&&q.c[j],o=(w*NS+j)*CW,o2=((1-w)*NS+j)*CW;
    /* Farbe der anderen Folie: Wasser drauf, sie wird blasser und läuft noch ein Stück weiter */if(F.z[o2+6]||F.z[o2+7]){put(o2+6,0);put(o2+7,0)}
    if(!c){put(o+6,0);put(o+7,0);if(now)F.set(o+5,0);continue}
    const Y=c.z!=null&&y?y[c.z]??c.y:c.y,sicht=!now&&(F.x[o+6]>.03||F.x[o+7]>.03)&&F.x[o+5]>.03,d=neu&&!now?.12+j*.09:0,ring=c.r>1.5,P=PG[c.p];
    if(!sicht&&!now){/* neuer Fleck: läuft von der Mitte aus, Striche vom Anfang */F.set(o,c.x0??c.x);F.set(o+1,Y);F.set(o+2,c.x0!=null?20:c.w);F.set(o+3,c.h);F.set(o+4,c.r);F.set(o+5,c.x0!=null?.7:0);F.set(o+6,0);F.set(o+7,0);P[0].forEach((v,m)=>F.set(o+8+m,v));P[1].forEach((v,m)=>F.set(o+11+m,v))}
    put(o,c.x,d);put(o+1,Y,d);put(o+2,c.w,d);put(o+3,c.h,d);put(o+4,c.r);put(o+5,ring?c.w2:1,d);put(o+6,c.s,sicht?0:d*.6);put(o+7,c.ph,d*.6);P[0].forEach((v,m)=>put(o+8+m,v));P[1].forEach((v,m)=>put(o+11+m,v))}}
return{zahl:'blend',
setup(spec){X_=spec;Z.clear();return{}},
slide:DESIGN.bau(SL,{src:(s,r)=>({x:170,w:1580,y:1006,al:'l'}),tag:{x:170,y:40,w:900}}),
end:()=>({st:[{c:X_.wild?[f(1880,120,620,520,'gruen',{r:1,s:.6}),f(1700,1060,900,300,'blau',{r:.8,s:.5})]:[f(1880,140,520,460,'blau',{r:1,s:.4})]}]}),
mount(sec){const E=[...sec.querySelectorAll('[data-z]')];if(!E.length)return;Z.set(sec._n,E.map(e=>{const n=e.firstElementChild,t=n.querySelector('.t')||n;return Math.round(e.offsetTop+n.offsetTop+(parseFloat(getComputedStyle(t).lineHeight)||60)*.5)}));const S=DESIGN.lay(sec);if(S&&S.i===sec._n)aim(S,S.i,S.k,!S.lebt)},
layer:()=>({screen:true,
init(){return{f:DESIGN.feder(N,4),wer:[-1,-1],ph:[null,null]}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;S.lebt=true;aim(S,i,k);return 2.6},
update(st,S,id,L,s,t,T,dt){S.f.step(dt)},
paint(g,S){const c=male(S);if(c){g.imageSmoothingQuality='high';g.drawImage(c,0,0,1920,1080);return}
  /* ohne Grafikkarte: blasse Flächen */g.fillStyle='#FDFCFA';g.fillRect(0,0,1920,1080);const x=S.f.x;for(let j=0;j<NS*2;j++){const o=j*CW,a=Math.min(1,x[o+6])*x[o+5];if(a<.01)continue;g.fillStyle=K.css([x[o+8]*255,x[o+9]*255,x[o+10]*255],a*.6);g.beginPath();g.ellipse(x[o],x[o+1],Math.max(1,x[o+2]),Math.max(1,x[o+3]),0,0,7);g.fill()}},
stat(S,id,L,i,k){aim(S,i,k,true)}}),
way(){return{...DESIGN.weg({in:{y:0,d:900},out:{d:420},leave:{d:420},base:560}),
still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
