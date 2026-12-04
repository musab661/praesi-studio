/* ===== Gemeinsamer Motor: Einheiten, die nie verschwinden, nur verschmelzen und sich teilen ===== */
const ACC=[46,72,201],GREY=[196,202,214],DARK=[112,121,143],PALE=[214,219,228],INKC=[27,34,51];
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rankOf(n,seed){const r=rng(seed),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}const o=new Array(n);a.forEach((v,i)=>o[v]=i);return o}
const eio=x=>x<=0?0:x>=1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const clamp01=x=>x<0?0:x>1?1:x;
const pulse=(t,len,amt)=>t>0&&t<len?amt*Math.sin(Math.PI*t/len):0;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function inPoly(x,y,pg){let c=false;for(let i=0,j=pg.length-1;i<pg.length;j=i++){const[xi,yi]=pg[i],[xj,yj]=pg[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
const TX=[[-103.04,36.5],[-100,36.5],[-100,34.56],[-99.2,34.4],[-98.1,34.1],[-97,33.8],[-96,33.85],[-95,33.88],[-94.04,33.55],[-94.04,32],[-93.84,31],[-93.6,30.1],[-93.84,29.7],[-94.7,29.35],[-95.3,28.9],[-96.4,28.4],[-97.2,27.7],[-97.4,27],[-97.2,26],[-97.4,25.85],[-98.3,26.1],[-99.1,26.5],[-99.5,27.5],[-100.3,28.3],[-100.7,29.1],[-101.4,29.77],[-102.4,29.8],[-103,29],[-103.3,29],[-104,29.3],[-104.5,29.7],[-104.7,30.2],[-105,30.7],[-105.6,31.1],[-106.2,31.5],[-106.6,32],[-103.06,32]];
/* Texas als Polygon in einer Box; liefert Polygon, Austin-Position, Box */
function texasPoly(bx,by,bw,bh){const k=Math.cos(31*Math.PI/180),raw=TX.map(([lo,la])=>[lo*k,-la]);
  const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,sc=Math.min(bw/w,bh/h),ox=bx+bw-w*sc,oy=by+(bh-h*sc)/2;
  return{pg:raw.map(([x,y])=>[ox+(x-x0)*sc,oy+(y-y0)*sc]),aus:[ox+(-97.74*k-x0)*sc,oy+(-30.27-y0)*sc],x:ox,y:oy,w:w*sc,h:h*sc}}
function texasGrid(n,bx,by,bw,bh){const T=texasPoly(bx,by,bw,bh);let sp=60,pts=[];while(sp>6){pts=[];for(let y=T.y+sp/2;y<T.y+T.h;y+=sp*.87)for(let x=T.x+(((y-T.y)/(sp*.87)|0)%2?sp/2:0);x<T.x+T.w;x+=sp)if(inPoly(x,y,T.pg))pts.push([x,y]);if(pts.length>=n)break;sp-=1}
  const md=Math.max(...pts.map(p=>Math.hypot(p[0]-T.aus[0],p[1]-T.aus[1])));return pts.slice(0,n).map(p=>({x:p[0],y:p[1],d:Math.hypot(p[0]-T.aus[0],p[1]-T.aus[1])/md}))}
function textPts(txt,size,cx,cy,max,font){const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');g.fillStyle='#000';g.font=`${font||'400'} ${size}px Display`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,cx,cy);
  const d=g.getImageData(0,0,1920,1080).data;let sp=6,pts;do{pts=[];for(let y=0;y<1080;y+=sp)for(let x=(y/sp|0)%2?sp/2:0;x<1920;x+=sp)if(d[(y*1920+(x|0))*4+3]>140)pts.push([x,y]);sp++}while(pts.length>max);return pts}

/* Teilchen auf Einheiten verteilen: jede Einheit bekommt mindestens eins, Gewichte bestimmen den Rest */
function alloc(units,N){const W=units.reduce((a,u)=>a+(u.wt||1),0),raw=units.map(u=>(u.wt||1)/W*N),cnt=raw.map(v=>Math.max(1,Math.floor(v)));let s=cnt.reduce((a,b)=>a+b,0);
  const ord=raw.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]);let k=0;while(s<N){cnt[ord[k%ord.length][1]]++;s++;k++}
  const big=raw.map((v,i)=>[cnt[i],i]).sort((a,b)=>b[0]-a[0]);k=0;while(s>N){const i=big[k%big.length][1];if(cnt[i]>1){cnt[i]--;s--}k++}
  units.forEach((u,i)=>{u.n=cnt[i];if(CFG.size)CFG.size(u)});return units}
const prepared=new Map();
function sceneUnits(i,k){k=k||0;const key=i+':'+k;if(!prepared.has(key)){const u=alloc(CFG.scenes[i].build(k),CFG.N);u.forEach(x=>{x.key=x.key??(x.x+x.y*.0001)});prepared.set(key,u)}return prepared.get(key)}
function cur(u,i,st,T,k){const d=CFG.scenes[i].dyn;const o={x:u.x,y:u.y,w:u.w,h:u.h,rot:u.rot||0,c:u.c};if(d)d(u,o,st,T,k||0);return o}
/* Elemente mit data-step="n" erscheinen ab Klick n, mit data-until="n" verschwinden sie bei Klick n */
function stepVis(el,k,anim){el.querySelectorAll('[data-step],[data-until]').forEach(e=>{const a=+(e.dataset.step||0),u=e.dataset.until!==undefined?+e.dataset.until:99,on=k>=a&&k<u,was=e._on;e._on=on;
  if(!anim||reduced){e.style.opacity=on?1:0;e.querySelectorAll('.draw').forEach(d=>d.style.strokeDashoffset=0);if(on)[e,...e.querySelectorAll('[data-count]')].forEach(c=>{if(c.dataset&&c.dataset.count!==undefined)c.textContent=fmt(c,+c.dataset.count)});return}
  if(on===was)return;const dl=+(e.dataset.in||250);
  if(on){e.style.opacity=1;e.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:900,delay:dl,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
    e.querySelectorAll('.draw').forEach(d=>d.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1100,delay:dl+200,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'}));
    [e,...e.querySelectorAll('[data-count]')].forEach(c=>{if(c.dataset&&c.dataset.count!==undefined)countUp(c,dl)})}
  else{const x=e.animate([{opacity:1},{opacity:0}],{duration:450,fill:'forwards'});x.onfinish=()=>{x.cancel();e.style.opacity=e._on?1:0}}})}

function sizeCanvas(c){const k=c.parentElement.getBoundingClientRect().width/1920||.2,f=Math.max(.35,Math.min(2,k*(devicePixelRatio||1)));const W=Math.round(1920*f);if(c.width!==W){c.width=W;c.height=Math.round(1080*f)}return f}
function paintAll(c,ps){const g=c.getContext('2d'),f=sizeCanvas(c);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(f,0,0,f,0,0);CFG.paint(g,ps)}
function buildSec(i){const el=document.createElement('section');el.className='slide';el.innerHTML=CFG.scenes[i].html;return el}

const Core={id:CFG.id,fonts:CFG.fonts,slides:CFG.scenes,video:CFG.video,
init(st,live){const c=document.createElement('canvas');c.className='pcv';st.appendChild(c);st._cv=c;st._redraw=()=>{if(st._static)st._static()};
  if(!live)return;
  const o=CFG.origin(),r=rng(9);st._ps=[];for(let i=0;i<CFG.N;i++)st._ps.push({x:o.x,y:o.y,w:o.w,h:o.h,rot:0,c:o.c.slice(),u:null,slot:i,ex:CFG.originEx?CFG.originEx(i):{oy:0,rr:0,dx:0},sex:null,sx:0,sy:0,sw:0,sh:0,sr:0,sc:null,dl:0,du:1.6,cv:(r()-.5)*70,jit:r(),j2:r()});
  st._scene=-1;st._t0=performance.now();let last=0;
  const loop=now=>{const dt=Math.min(.05,(now-(last||now))/1000);last=now;const f=dt*60,T=now/1000,s=(now-st._t0)/1000,i=st._scene;
    if(i>=0){const units=sceneUnits(i,st._step);units.forEach(u=>u.cur=cur(u,i,s,T,st._step));const fr=Math.min(1,.18*f);
      for(const p of st._ps){const t=p.u.cur,pr=reduced?1:(s-p.dl)/p.du;p.done=pr>=1;
        if(pr<1){const e=eio(clamp01(pr)),dx=t.x-p.sx,dy=t.y-p.sy,L=Math.hypot(dx,dy)||1,bow=Math.sin(Math.PI*e)*p.cv*Math.min(1,L/500);
          const eg=e*e*e,es=1-Math.pow(1-e,3);p.x=p.sx+dx*e-dy/L*bow;p.y=p.sy+dy*e+dx/L*bow;p.w=p.sw+(t.w-p.sw)*(t.w>p.sw?eg:es);p.h=p.sh+(t.h-p.sh)*(t.h>p.sh?eg:es);p.rot=p.sr+(t.rot-p.sr)*e;p.c=mix(p.sc,t.c,e);
          if(CFG.extra){const x=CFG.extra(p.u,p.slot,p),a=p.sex;p.ex={oy:a.oy+(x.oy-a.oy)*e,rr:a.rr+(x.rr-a.rr)*e,dx:a.dx+(x.dx-a.dx)*e}}}
        else{p.x+=(t.x-p.x)*fr;p.y+=(t.y-p.y)*fr;p.w=t.w;p.h=t.h;p.rot=t.rot;p.c=t.c;if(CFG.extra)p.ex=CFG.extra(p.u,p.slot,p)}}}
    paintAll(c,st._ps);requestAnimationFrame(loop)};
  requestAnimationFrame(loop)},
renderStatic(st,i,k){k=k||0;st.querySelectorAll('.slide').forEach(x=>x.remove());const el=buildSec(i);el.querySelectorAll('.video-slot').forEach(v=>{v.classList.add('video-ph');v.textContent='Video'});st.appendChild(el);finalText(el);stepVis(el,k,false);
  const ps=[];sceneUnits(i,k).forEach(u=>{const t=cur(u,i,60,0,k);for(let k=0;k<u.n;k++){const q={x:t.x,y:t.y,w:t.w,h:t.h,rot:t.rot,c:t.c,u,slot:k,jit:(k*.618)%1,j2:(k*.377)%1};q.ex=CFG.extra?CFG.extra(u,k,q):{oy:0,rr:0,dx:0};q.done=true;ps.push(q)}});
  st._static=()=>paintAll(st._cv,ps);st._static()},
show(st,i,dir,k){k=k||0;const same=st._scene===i,old=st._sec;let el=old;
  if(!same){el=buildSec(i);st.appendChild(el);st._sec=el}
  const now=performance.now(),T=now/1000,units=sceneUnits(i,k),first=dir===0;st._scene=i;st._step=k;st._t0=now;
  /* Reihenfolge erhalten: Teilchen und Ziele nach Lage sortieren und der Reihe nach zuordnen */
  const ps=st._ps.slice().sort((a,b)=>(a.x+a.y*.0001)-(b.x+b.y*.0001)),us=units.slice().sort((a,b)=>a.key-b.key);let n=0;
  us.forEach(u=>{u.cur=cur(u,i,0,T,k);for(let s=0;s<u.n;s++){const p=ps[n++];p.u=u;p.slot=s}});
  st._ps.forEach(p=>{p.sx=p.x;p.sy=p.y;p.sw=p.w;p.sh=p.h;p.sr=p.rot;p.sc=p.c.slice();p.sex={...p.ex};const t=p.u.cur,ord=dir<0?1-t.x/1920:t.x/1920;p.dl=(first?.4:same?.02:.05)+ord*(same?.3:.5)+p.jit*.2;p.du=(same?1.2:1.5)+p.jit*.4});
  if(same){stepVis(el,k,true);return el}
  const base=first?900:550;
  if(!reduced)el.querySelectorAll('[data-in]:not([data-step]):not([data-until])').forEach(e=>e.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:1100,delay:base+(+e.dataset.in),easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}));
  stepVis(el,0,false);if(k>0)stepVis(el,k,false);else el.querySelectorAll('[data-step="0"]').forEach(()=>{});
  if(dir>=0&&!reduced)el.querySelectorAll('[data-count]').forEach(e=>{if(!e.closest('[data-step],[data-until]'))countUp(e,base+(+e.dataset.in||0))});else finalText(el);
  if(old){if(reduced)old.remove();else{const a=old.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-12px)'}],{duration:700,easing:'cubic-bezier(.45,0,.55,1)',fill:'forwards'});a.onfinish=()=>old.remove()}}
  return el}
};
