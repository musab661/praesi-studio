/* ===== Design "siebdruck": zwei Farben, nacheinander gedruckt =====
   Jede Folie ist ein leerer Bogen Papier, der hereinfährt. Dann zieht der Rakel erst die eine, dann die andere Farbe darüber, und wo beide aufeinanderliegen, entsteht die dritte. Die Farben sitzen nie ganz genau übereinander.
   Fotos werden zu groben Rasterpunkten in beiden Farben. Zurück fährt der alte, schon gedruckte Bogen wieder herein.
   Form = {l: Farbe 0|1, t: 'r' Rechteck, 'k' Kreis, 'p' Kreisstück, x, y: Mitte, w, h, q: Anteil, ra: gerastert}. Gedruckt wird mit "multiply", wie echte Farbe auf Papier. */
DESIGN.add('siebdruck',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,NB=10,NF=6,SATZ=NB*NF,WEITE=2020,VER=[7,-6]/* Versatz der zweiten Farbe */,PI2=Math.PI*2;let X_={};
/* Was bis an den Rand geht, läuft darüber hinaus, sonst blitzt durch den Versatz Papier auf */const re=(l,x,y,w,h,o)=>{const a=x<=0?x-20:x,b=y<=0?y-20:y,c=x+w>=1920?x+w+20:x+w,d=y+h>=1080?y+h+20:y+h;return{l,t:'r',x:(a+c)/2,y:(b+d)/2,w:c-a,h:d-b,...o}},kr=(l,x,y,r,o)=>({l,t:'k',x,y,w:2*r,h:2*r,...o});
const kopf=(s,o)=>box({v:s.title,x:120,w:1680,y:84,h:150,va:'m',max:130,min:40,tag:'h2',k:'gr',...o});
const SL={
title:(s,n)=>n%2?{h:box({v:s.title,x:120,w:1180,y:150,h:s.sub?560:780,va:s.sub?'b':'m',max:330,min:80,tag:'h2',k:'gr'})+box({v:s.sub,x:126,w:1100,y:750,h:170,max:64,min:30,k:'nb'}),k:stepsIn(s.title,s.sub),d:[{F:[re(1,1340,0,580,1080),re(0,1340,0,580,1080,{ra:1}),kr(0,1340,560,150)]}]}
  :{h:box({v:s.title,x:120,w:1500,y:120,h:s.sub?610:820,va:s.sub?'b':'m',max:400,min:90,tag:n?'h2':'h1',k:'gr'})+box({v:s.sub,x:126,w:1000,y:770,h:170,max:68,min:30,k:'nb'}),k:stepsIn(s.title,s.sub),d:[{F:[kr(1,1450,420,470),kr(0,1690,800,330,{ra:1})]}]},
text(s,n){const P=list(s.points),rev=s.build!=='none',m=P.length;if(!m){const nur=!s.title||!s.text;if(nur)return SL.big({...s,text:s.text||s.title},n);return{h:box({v:s.title,x:120,w:1200,y:120,h:270,va:'b',max:230,min:56,tag:'h2',k:'gr'})+box({v:s.text,x:126,w:1130,y:440,h:480,max:82,min:32,k:'nb'}),k:stepsIn(s.title,s.text),d:[{F:[re(0,1400,0,520,1080,{ra:1}),kr(1,1400,790,190)]}]}}
  const y0=s.text?430:290,H=Math.min(196,(960-y0)/m);return{h:kopf(s)+box({v:s.text,x:124,w:1500,y:250,h:150,max:50,min:27,k:'nb'})+P.map((p,j)=>box({v:p,x:290,w:1400,y:Math.round(y0+j*H),h:Math.round(H-20),va:'m',max:130,min:32,g:'zeile',k:'zl',step:rev?j:null,past:rev&&j<m-1?.42:null,dl:rev&&j?160:0})).join(''),k:Math.max(rev?m-1:0,stepsIn(s.title,s.text,P)),
    d:Array.from({length:rev?m:1},(_,k)=>({F:[re(0,1800,0,120,1080,{ra:1}),...P.slice(0,NB-1).map((_,j)=>rev&&j>k?null:kr(!rev||j===k?1:0,190,Math.round(y0+j*H+(H-20)/2),Math.min(62,H*.36)))]}))}},
number(s,n){const q=shares(s),v=value(s),L=s.label||s.title,T=s.title&&s.title!==L?s.title:null;
  if(q)return{h:(T?box({v:T,x:120,w:900,y:90,h:90,max:56,min:28,k:'nb'}):'')+box({v,x:114,w:920,y:200,h:400,va:'b',max:460,min:110,k:'gr za'})+box({v:L,x:126,w:840,y:640,h:300,max:92,min:34,k:'zl'}),k:Math.max(q.length-1,stepsIn(v,L)),d:q.map(p=>({F:[kr(1,1450,540,400,{t:'p',q:p/100}),kr(0,1450,540,400,{ra:1})]}))};
  const r=n%2;return{h:(T?box({v:T,x:120,w:1300,y:80,h:90,max:56,min:28,k:'nb'}):'')+box({v,x:114,w:1700,y:180,h:520,va:'m',max:720,min:140,k:'gr za'})+box({v:L,x:126,w:1200,y:750,h:200,max:92,min:34,k:'zl'}),k:stepsIn(v,L),d:[{F:r?[re(1,960,0,960,1080),re(0,1380,700,540,380,{ra:1})]:[kr(1,1360,500,440),kr(0,1720,900,230,{ra:1})]}]}},
big(s,n){const r=n%2;return{h:box({v:s.text||s.title,x:120,w:1560,y:130,h:790,va:'m',max:340,min:76,k:r?'gr hell':'gr dkl'}),k:stepsIn(s.text||s.title),d:[{F:[re(r?0:1,0,0,1920,1080),kr(r?1:0,1690,930,300,r?{}:{ra:1})]}]}},
quote(s){const t=DESIGN.quoteHTML(s,X_.lang);return{h:box({html:`<p class="t"${t.attrs}>${t.html}</p>`,x:120,w:1420,y:110,h:640,va:'m',max:230,min:54,k:'gr'})+box({v:s.author,x:126,w:1200,y:800,h:120,max:64,min:30,k:'nb'}),k:t.steps,d:[{F:[kr(1,1560,250,420),re(0,1640,0,280,1080,{ra:1})]}]}},
question(s){const Q=s.question||s.title,A=s.answer,f=A?1010:1920;return{h:box({v:Q,x:120,w:f-(A?200:320),y:130,h:800,va:'m',max:A?230:330,min:58,tag:'h2',k:'gr hell'})+(A?box({v:A,x:f+90,w:1920-f-190,y:130,h:800,va:'m',max:190,min:44,step:1,k:'gr dkl flach',dl:260}):''),k:A?1:0,d:A?[{F:[re(0,0,0,f,1080)]},{F:[re(0,0,0,f,1080),re(1,f-60,0,1920-f+60,1080)]}]:[{F:[re(0,0,0,1920,1080),kr(1,1690,220,260)]}]}},
/* zwei Kreise, jede Seite hat ihre Farbe, in der Mitte liegen beide übereinander */
compare(s){const foc=s.build!=='none',cy=s.title?610:540,R=s.title?430:480,X=[565,1355],seite=(c,i)=>{c=c||{};const P=list(c.points),x=X[i-1]-(i===1?330:270),w=600,y=cy-(P.length||c.text?R*.5:70),th=c.text?P.length?120:260:0,H=P.length?Math.min(92,(R*1.12-th)/P.length):0;return`<div class="foc" data-foc="${i}" data-foc-o=".45">`+box({v:c.head,al:'c',x,w,y:Math.round(y-20),h:150,va:'m',max:150,min:44,g:'vk',k:'gr flach '+(i===1?'hell':'dkl')})+box({v:c.text,al:'c',x,w,y:Math.round(y+150),h:Math.max(1,th),max:56,min:26,g:'vt',k:'zl '+(i===1?'hell':'dkl')})+P.map((p,j)=>box({v:p,al:'c',x,w,y:Math.round(y+150+th+j*H),h:Math.round(H-8),va:'m',max:62,min:26,g:'vp',k:'zl '+(i===1?'hell':'dkl')})).join('')+'</div>'};
  return{h:kopf(s,{y:44,h:116,max:100})+seite(s.left,1)+seite(s.right,2),k:foc?2:0,d:(foc?[0,1,2]:[0]).map(k=>({F:[0,1].map(j=>kr(j,X[j],cy,k===j+1?R+24:k?R-22:R))}))}},
cards(s){const C=list(s.cards).slice(0,8).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',Z=n>4?2:1,m=Math.ceil(n/Z),W=1920/m,y0=s.title?260:0,HH=(1080-y0)/Z,P=j=>[Math.round((j%m)*W),Math.round(y0+Math.floor(j/m)*HH)],fa=j=>(j+Math.floor(j/m)*(m%2?0:1))%2;
  return{h:kopf(s)+C.map((c,j)=>{const[x,y]=P(j),p=m>3?48:80,k=fa(j)?'hell':'dkl',o={step:all?null:j,dl:all?0:j?180:0};return box({v:c.head,x:x+p,w:Math.round(W-2*p),y:y+(Z>1?36:90),h:Math.round(HH*(Z>1?.36:.3)),va:'b',max:Z>1?110:170,min:34,g:'kk',k:'gr flach '+k,...o})+box({v:c.text,x:x+p+4,w:Math.round(W-2*p-8),y:Math.round(y+(Z>1?46+HH*.36:120+HH*.3)),h:Math.round(HH*(Z>1?.36:.38)),max:56,min:25,g:'kt',k:'zl '+k,...o})}).join(''),k:all?0:n-1,
    d:Array.from({length:all?1:n},(_,k)=>({F:C.map((_,j)=>{if(!all&&j>k)return null;const[x,y]=P(j);return re(fa(j)?0:1,x-8,y,W+16,HH+4)})})),src:{x:120,k:'d-src an'}}},
chart(s,n){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s,n);const Q=DESIGN.bars(s,8),m=Q.n,W=1680/m,w=Math.round(Math.min(330,W*.84)),b=900,top=s.title?400:230,hl=Q.B.some(q=>q.hl),hy=(j,k)=>Math.round(Math.max(8,(b-top)*Math.max(0,Q.at(j,k))/Q.max)),cx=j=>Math.round(120+W*(j+.5));
  return{h:kopf(s)+Q.B.map((q,j)=>box({v:Q.text(j),al:'c',x:Math.round(cx(j)-W/2),w:Math.round(W),y:b-128,h:116,va:'b',max:120,min:34,g:'cw',k:'gr za flach',attrs:` data-ty="${Array.from({length:Q.K},(_,k)=>-hy(j,k)).join(',')}"`})+box({v:q.label,al:'c',x:Math.round(cx(j)-W/2+6),w:Math.round(W-12),y:b+14,h:80,va:'m',max:50,min:24,g:'cl',k:'zl'})).join(''),k:Q.K-1,d:Array.from({length:Q.K},(_,k)=>({F:Q.B.map((q,j)=>re(hl&&!q.hl?0:1,cx(j)-w/2,b-hy(j,k),w,hy(j,k)))}))}},
image(s,n){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full'||!t,li=n%2;DESIGN.photo(src);const f=full?[0,0,1920,1080]:li?[0,0,1060,1080]:[860,0,1060,1080],x=li?1140:120;
  if(full)return{h:t?box({html:`<h2 class="t"><span class="kb">${DESIGN.md(plain(s.title||s.text))}</span></h2>`,x:120,w:1600,y:600,h:s.title&&s.text?240:330,va:'b',max:240,min:60,k:'gr flach hell'})+(s.title&&s.text?box({html:`<p class="t"><span class="kb zw">${DESIGN.md(plain(s.text))}</span></p>`,x:120,w:1500,y:862,h:100,va:'m',max:60,min:28,k:'zl dkl'}):''):'',k:0,d:[{F:[],ph:src,r:f}],src:{x:1200,w:620,al:'r',k:'d-src an'}};
  return{h:box({v:s.title,x,w:680,y:130,h:s.text?440:790,va:s.text?'b':'m',max:220,min:56,tag:'h2',k:'gr'})+box({v:s.text,x:x+6,w:650,y:s.title?620:200,h:s.title?320:700,max:62,min:28,k:'nb'}),k:stepsIn(s.title,s.text),d:[{F:[],ph:src,r:f}],src:{x:x+6,w:660}}}};
/* ---------- Raster ----------
   Verlauf aus Punkten, die nach unten größer werden: einmal je Farbe gezeichnet */
const leinw=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const VL=new Map(),verlauf=(col)=>{const key=col.join();let c=VL.get(key);if(!c){const[q,g]=leinw(1920,1080),P=22;g.fillStyle=K.css(col);g.beginPath();for(let v=-90;v<140;v++)for(let u=-90;u<140;u++){const x=(u+v)*P*.7071+300,y=(v-u)*P*.7071+540,r=P*.74*Math.pow(K.clamp((y+60)/1150),.75);if(x<-20||x>1940||y<-20||y>1100||r<1)continue;g.moveTo(x+r,y);g.arc(x,y,r,0,PI2)}g.fill();VL.set(key,c=q)}return c};
/* Foto als Punkte: Farbe 1 trägt die dunklen Stellen, Farbe 2 die mittleren. Jede Farbe hat ihren eigenen Rasterwinkel */
const PR=new Map(),druck=(src,w,h,C)=>{const p=DESIGN.photo(src);if(!p.ok)return null;const key=src.length+src.slice(-60)+w+'x'+h;let r=PR.get(key);if(r)return r;const G=4,gw=Math.round(w/G),gh=Math.round(h/G),[c,g]=leinw(gw,gh);g.drawImage(p.im,...DESIGN.crop(p,w,h),0,0,gw,gh);const d=g.getImageData(0,0,gw,gh).data,L=new Float32Array(gw*gh);for(let i=0;i<L.length;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
  const so=Float32Array.from(L).sort(),lo=so[so.length*.02|0],hi=Math.max(lo+.08,so[so.length*.98|0]);
  r=[[45,x=>Math.pow(K.clamp(1.02-x*1.45),.62)],[15,x=>Math.pow(K.clamp(1.04-x),.6)*.92]].map(([win,f],l)=>{const[q,k]=leinw(w,h),P=11,a=win*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),N=Math.ceil(Math.hypot(w,h)/P/2)+2;k.fillStyle=K.css(C[l]);k.beginPath();for(let v=-N;v<=N;v++)for(let u=-N;u<=N;u++){const x=w/2+(u*ca-v*sa)*P,y=h/2+(u*sa+v*ca)*P;if(x<-8||y<-8||x>w+8||y>h+8)continue;const t=L[Math.min(gh-1,Math.max(0,y/G|0))*gw+Math.min(gw-1,Math.max(0,x/G|0))],R=P*.76*f(K.clamp((t-lo)/(hi-lo)));if(R<.7)continue;k.moveTo(x+R,y);k.arc(x,y,R,0,PI2)}k.fill();return q});if(PR.size>8)PR.clear();PR.set(key,r);return r};
/* ---------- Bögen ----------
   Sie liegen nebeneinander auf Plätzen (sl: Platz → Bogen), S.f.x[0] ist der Platz, der gerade im Bild ist. Jeder Bogen hat seinen Satz Federn für die Formen */
const bogen=(i,k,fertig)=>{const b={i,t:fertig?99:0,f:DESIGN.feder(SATZ,8),art:Array(NB).fill(null)};setz(b,k,true);return b};
function setz(b,k,now){const q=DESIGN.stOf(b.i,k),F=q.F||[],f=b.f;b.q=q;for(let j=0;j<NB;j++){const z=F[j],o=j*NF;if(z){const V=[z.x,z.y,z.w,z.h,1,z.q??1];/* neue Form: wird an ihrem Platz gedruckt, nicht hingeschoben */if(now||f.x[o+4]<.02){V.forEach((v,m)=>f.set(o+m,m===4&&!now?0:v))}V.forEach((v,m)=>now?f.set(o+m,v):f.to(o+m,v));/* wechselt die Farbe: die alte bleibt liegen, bis die neue darüber ist */if(b.art[j]&&b.art[j].l!==z.l&&!now){b.fw=b.fw||Array(NB).fill(null);b.fw[j]={u:0,l:b.art[j].l}}b.art[j]=z}else now?f.set(o+4,0):f.to(o+4,0)}}
const ZUG=(b,l)=>{const t=(b.t-.36-l*.3)/.62;return t<=0?0:t>=1?1:EZ.in(t)};
const form=(g,z,x,o)=>{const X=x[o],Y=x[o+1],w=Math.max(0,x[o+2]),h=Math.max(0,x[o+3]);g.beginPath();if(z.t==='r')g.rect(X-w/2,Y-h/2,w,h);else if(z.t==='k')g.arc(X,Y,w/2,0,PI2);else{const a=-Math.PI/2;g.moveTo(X,Y);g.arc(X,Y,w/2,a,a+PI2*K.clamp(x[o+5],0,.99999));g.closePath()}return[X-w/2,w]};
function malen(g,S){const C=S.C||(S.C={p:DESIGN.col('--bg'),t:DESIGN.col('--tisch'),f:[DESIGN.col('--f0'),DESIGN.col('--f1')]});g.fillStyle=K.css(C.t);g.fillRect(0,0,1920,1080);const p=S.f.x[0];
  for(const[pl,b]of S.sl){const dx=(pl-p)*WEITE;if(Math.abs(dx)>=1925)continue;g.save();g.translate(dx,0);g.beginPath();g.rect(0,0,1920,1080);g.clip();g.fillStyle=K.css(C.p);g.fillRect(0,0,1920,1080);const x=b.f.x;
    for(const l of[0,1]){const e=ZUG(b,l);if(e<=0)continue;g.save();if(e<1){g.beginPath();g.rect(-20,0,20+e*1990,1080);g.clip()}if(l)g.translate(...VER);g.globalCompositeOperation='multiply';g.fillStyle=K.css(C.f[l]);
      if(b.q.ph){const[X,Y,w,h]=b.q.r,d=druck(b.q.ph,w,h,C.f);if(d)g.drawImage(d[l],X,Y)}
      for(let j=0;j<NB;j++){const z=b.art[j],o=j*NF,a=K.clamp(x[o+4]*1.02);if(!z||a<.004)continue;const w=b.fw&&b.fw[j],deck=w?z.l===l?w.u:w.l===l?1-w.u:0:z.l===l?1:0;if(deck<.004)continue;g.save();if(a<1){g.beginPath();g.rect(x[o]-x[o+2]/2-4,0,(x[o+2]+8)*a,1080);g.clip()}g.globalAlpha=deck;form(g,z,x,o);if(z.ra){g.clip();g.drawImage(verlauf(C.f[l]),0,0)}else g.fill();g.restore()}
      g.restore()}
    /* Rakel: ein Holzgriff mit Gummilippe, davor die Farbe */for(const l of[0,1]){const e=ZUG(b,l);if(e<=0||e>=1)continue;const X=-20+e*1990;g.fillStyle=K.css(C.f[l]);g.fillRect(X-6,0,26,1080);g.fillStyle='#1B2A2B';g.fillRect(X+14,0,16,1080);g.fillStyle='#D9B88C';g.fillRect(X+30,0,54,1080);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(X+66,0,18,1080)}
    g.restore()}}
const sitz=(st,S)=>{for(const el of st.querySelectorAll(':scope>.slide')){if(el._i===undefined)continue;let pl=null;for(const[n,b]of S.sl)if(b.i===el._i)pl=n;const dx=pl==null?1e4:(pl-S.f.x[0])*WEITE;if(el._out&&Math.abs(dx)>1930){el.remove();continue}const t=Math.abs(dx)<.02?'':`translateX(${dx.toFixed(2)}px)`;if(el._tt!==t){el._tt=t;el.style.transform=t}}};
return{zahl:'blend',
setup(spec){X_={...spec};return{}},
slide:DESIGN.bau(SL,{src:{x:126,y:1000,w:900},tag:{x:126,y:52,w:900}}),
end:()=>({st:[{F:[re(1,0,0,70,1080),re(0,34,0,70,1080,{ra:1})]}]}),
layer:()=>({screen:true,
warm(j,f){const q=DESIGN.stOf(j,0);if(!q||!q.ph)return true;return DESIGN.photo(q.ph,f).ok},
init(){return{f:DESIGN.feder(1,7.5),sl:new Map(),T:0}},
show(st,S,id,L,i,k,dir,first,same){const da=S.sl.get(S.T);if(same&&da){setz(da,k,reduced);return 1.6}
  if(first||!S.sl.size){S.sl=new Map([[0,bogen(i,k,reduced)]]);S.T=0;S.f.set(0,reduced?0:-1);S.f.to(0,0);return 2.2}
  const t=S.T+(dir<0?-1:1),was=S.sl.get(t);if(was&&was.i===i)setz(was,k,false);else S.sl.set(t,bogen(i,k,dir<0||reduced));S.T=t;S.f.to(0,t);return 2.2},
update(st,S,id,L,s,t,T,dt){S.f.step(dt);if(Math.abs(S.f.x[0]-S.T)<2e-6){S.f.set(0,S.T);if(S.sl.size>1)S.sl=new Map([[S.T,S.sl.get(S.T)]])}for(const b of S.sl.values()){b.t+=dt;b.f.step(dt);if(b.fw)for(let j=0;j<NB;j++)if(b.fw[j]&&((b.fw[j].u+=dt/.4)>=1||!dt))b.fw[j]=null}sitz(st,S)},
paint(g,S){malen(g,S)},
stat(S,id,L,i,k){S.sl=new Map([[0,bogen(i,k,true)]]);S.T=0;S.f.set(0,0)}}),
way(){const druckT=(e,dl,d)=>flow(e,'druck',0,d,x=>{const u=x[0];e.style.clipPath=u>.0005?`inset(-20% ${(u*108-8).toFixed(2)}% -20% -8%)`:''},{from:1,dl,ease:EZ.in});return{base:0,
in(e,dl,dir,first){if(!e.classList.contains('d-b')){glide(e,'in',{},{from:{o:0},duration:360,delay:dl+(dir>=0?500:0),easing:EZ.in,flat:true});return}if(dir<0)return;/* Der Text wird mit der zweiten Farbe gedruckt: von links nach rechts, wo der Rakel gerade ist */
  if(first===undefined)druckT(e,dl,520);else{const w=e.offsetWidth;druckT(e,700+e.offsetLeft/1920*440,Math.max(220,w/1920*640))}},
out(e){fade(e,false,0,260)},
leave(){},back(){},
still(st,el,i,k){el.style.transform='';DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
