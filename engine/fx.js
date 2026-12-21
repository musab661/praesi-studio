/* ===== Effekte auf der Folie (HTML): Schreibmaschine, Fallblatt-Anzeige, Zählwerk, Buchstaben-Umbau, Karte, Spotlight =====
   <p data-fx="type" data-in="300" data-v="Erst das|Dann das">: data-v = Zustände, getrennt mit |.
   Zustand 0 gilt, sobald das Element sichtbar ist, jeder weitere kommt mit einem Klick (ab dem Klick, an dem es erscheint).
   Eigene Klicks: data-at="1,3" (ab Klick 1 Zustand 1, ab Klick 3 Zustand 2). Mit data-in läuft beim Erscheinen eine Einleitung
   (Schreibmaschine tippt, Fallblätter klappern, Zählwerk rollt von 0). Im Ruhezustand ist alles schlichtes HTML
   (so sehen Vorschau, PDF und Prüfung den echten Text). */
const FX=(()=>{const R={};
const vals=e=>e._fxv||(e._fxv=e.dataset.v!==undefined?e.dataset.v.split('|'):[e.textContent.trim()]);
const count=e=>R[e.dataset.fx].count?R[e.dataset.fx].count(e):vals(e).length;
function stateOf(e,k){if(e.dataset.at)return e.dataset.at.split(/[\s,]+/).filter(Boolean).map(Number).filter(a=>k>=a).length;
  const host=e.parentElement&&e.parentElement.closest('[data-step]'),base=host?+host.dataset.step:0;return Math.max(0,Math.min(count(e)-1,k-base))}
const all=sec=>[...sec.querySelectorAll('[data-fx]')].filter(e=>R[e.dataset.fx]);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const stop=e=>{(e._fxStop||[]).forEach(f=>f());e._fxStop=[]};
const later=(e,ms,f)=>{const id=setTimeout(f,ms);(e._fxStop=e._fxStop||[]).push(()=>clearTimeout(id))};
const anim=(e,el,k,o)=>{const a=el.animate(k,o);(e._fxStop=e._fxStop||[]).push(()=>{try{a.cancel()}catch(_){}});return a};
const copy=el=>{el.setAttribute('data-fx-copy','');el.setAttribute('aria-hidden','true');return el};

/* ---------- type: Schreibmaschine. data-mode="strike": Altes wird durchgestrichen statt gelöscht ---------- */
R.type={
mount(e){e.classList.add('fx-type');this.rest(e,0)},
rest(e,s){const v=vals(e);e.innerHTML=e.dataset.mode==='strike'?v.slice(0,s).map(t=>`<s class="fx-struck">${esc(t)}</s> `).join('')+esc(v[s]):esc(v[s])},
set(e,s,an,was){stop(e);if(!an){this.rest(e,s);return}const v=vals(e);
  if(e.dataset.mode==='strike'&&s>was){this.rest(e,was);const st=document.createElement('s');st.className='fx-struck fx-striking';st.textContent=v[was];e.replaceChild(st,e.lastChild);
    e.append(' ');const t=document.createElement('span');e.appendChild(t);later(e,650,()=>this.typeTo(e,t,'',v[s],()=>this.rest(e,s)));return}
  if(e.dataset.mode==='strike'){this.rest(e,s);return}
  const t=document.createElement('span');e.textContent='';e.appendChild(t);this.typeTo(e,t,v[was]||'',v[s],()=>this.rest(e,s))},
intro(e,dl){stop(e);const v=vals(e),s=e._fx.s,target=e.dataset.mode==='strike'&&s>0?null:v[s];if(target===null){this.rest(e,s);return}
  const t=document.createElement('span');e.textContent='';e.appendChild(t);this.caret(e);later(e,dl,()=>this.typeTo(e,t,'',target,()=>this.rest(e,s)))},
caret(e){let c=e.querySelector('.fx-caret');if(!c){c=document.createElement('span');c.className='fx-caret';e.appendChild(c)}return c},
/* erst bis zum gemeinsamen Anfang löschen, dann tippen; Tempo leicht unregelmäßig, Pausen nach Satzzeichen */
typeTo(e,t,from,to,done){const c=this.caret(e);let p=0;while(p<from.length&&p<to.length&&from[p]===to[p])p++;let cur=from,del=true;const sp=+(e.dataset.speed||16),r=K.rng(to.length*31+7);
  const tick=()=>{if(del&&cur.length>p){cur=cur.slice(0,-1);t.textContent=cur;later(e,1000/(sp*2.2),tick);return}
    del=false;if(cur.length<to.length){const ch=to[cur.length];cur+=ch;t.textContent=cur;const pause=/[.,:;!?–]/.test(ch)?5:ch===' '?1.6:1;later(e,1000/sp*(.55+r()*.9)*pause,tick);return}
    later(e,900,()=>{c.remove();done&&done()})};tick()}};

/* ---------- flap: Fallblatt-Anzeige wie am Bahnhof. data-len = Zahl der Felder (sonst die längste Fassung) ---------- */
const ABC=' ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789';
R.flap={
mount(e){e.classList.add('fx-flap');this.rest(e,0)},
len(e){return+(e.dataset.len||Math.max(...vals(e).map(t=>t.length)))},
pad(e,t){const n=this.len(e);return(t+' '.repeat(n)).slice(0,n)},
rest(e,s,txt){e.innerHTML=[...(txt??this.pad(e,vals(e)[s]))].map(ch=>`<span class="fx-cell"><b>${ch===' '?'&nbsp;':esc(ch)}</b></span>`).join('')},
set(e,s,an,was){stop(e);if(!an){this.rest(e,s);return}this.run(e,this.pad(e,vals(e)[was]||''),this.pad(e,vals(e)[s]),0,()=>this.rest(e,s))},
intro(e,dl){stop(e);const s=e._fx.s,blank=' '.repeat(this.len(e));this.rest(e,s,blank);this.run(e,blank,this.pad(e,vals(e)[s]),dl,()=>this.rest(e,s))},
run(e,from,to,dl,done){const cells=[...e.querySelectorAll('.fx-cell')],r=K.rng(to.length*13+5),D=+(e.dataset.speed||90);let left=0;
  cells.forEach((cell,i)=>{const a=from[i]||' ',b=to[i]||' ';if(a===b&&dl===0){return}left++;
    const seq=[];const n=a===b?0:2+Math.floor(r()*6);for(let j=0;j<n;j++)seq.push(ABC[1+Math.floor(r()*(ABC.length-1))]);seq.push(b);
    let cur=a;const step=()=>{if(!seq.length){if(--left===0)later(e,60,done);return}const nx=seq.shift();this.flip(e,cell,cur,nx,D);cur=nx;later(e,D,step)};later(e,dl+i*45,step)});
  if(!left)done()},
flip(e,cell,a,b,D){const h=(ch,cls)=>`<i class="fx-h ${cls}"><b>${ch===' '?'&nbsp;':esc(ch)}</b></i>`;
  cell.innerHTML=h(b,'fx-u')+h(a,'fx-d')+h(a,'fx-u fx-leaf')+h(b,'fx-d fx-leaf2');cell.querySelectorAll('.fx-h').forEach(copy);
  const[,,l1,l2]=cell.children;anim(e,l1,[{transform:'rotateX(0deg)',filter:'brightness(1)'},{transform:'rotateX(-90deg)',filter:'brightness(.6)'}],{duration:D/2,easing:'ease-in',fill:'forwards'});
  anim(e,l2,[{transform:'rotateX(90deg)',filter:'brightness(.7)'},{transform:'rotateX(0deg)',filter:'brightness(1)'}],{duration:D/2,delay:D/2,easing:'ease-out',fill:'both'})}};

/* ---------- roll: Zählwerk, Ziffern rollen (data-v="1.200|86.400", Text drumherum bleibt stehen) ---------- */
R.roll={
mount(e){e.classList.add('fx-roll');e.textContent=vals(e)[0]},
set(e,s,an,was){stop(e);const v=vals(e);if(!an){e.textContent=v[s];return}this.run(e,v[was]||'',v[s],0)},
intro(e,dl){stop(e);const t=vals(e)[e._fx.s];this.run(e,t.replace(/\d/g,'0'),t,dl)},
run(e,from,to,dl){const cs=getComputedStyle(e),lh=cs.lineHeight==='normal'?parseFloat(cs.fontSize)*1.2:parseFloat(cs.lineHeight),fd=[...from].reverse().filter(c=>/\d/.test(c));
  /* Jede Ziffernspalte bekommt genau die Breite der Endziffer (sonst stehen die Ziffern beim Rollen weiter auseinander als danach),
     und Luft nach oben und unten, damit hohe Ziffern nicht abgeschnitten werden. */
  e.innerHTML=[...to].map(c=>`<span>${esc(c)}</span>`).join('');const k=e.getBoundingClientRect().width/(e.offsetWidth||1)||1,wd=[...e.children].map(sp=>sp.getBoundingClientRect().width/k).reverse(),tp=[...e.children].map(sp=>sp.getBoundingClientRect().top).reverse();
  const P=Math.round(lh*1.5),m=(P-lh)/2,sp=Math.round(parseFloat(cs.fontSize)*.25);  /* sp: seitlich Luft, damit breitere Ziffern beim Durchrollen nicht abgeschnitten werden */
  let di=0;const parts=[...to].reverse().map((ch,ci)=>{if(!/\d/.test(ch))return`<span class="fx-ch" data-ci="${ci}">${esc(ch)}</span>`;const old=+(fd[di]??0),pos=di++,turns=pos===0?2:pos===1?1:0,steps=(+ch-old+10)%10+10*turns,seq=[old];for(let i=1;i<=steps;i++)seq.push((old+i)%10);
      return`<span class="fx-col" data-fx-copy aria-hidden="true" data-ci="${ci}" style="${wd[ci]>0?`width:${(wd[ci]+2*sp).toFixed(2)}px;`:''}height:${P}px;margin:${-m}px ${wd[ci]>0?-sp:0}px"><span class="fx-strip" data-n="${seq.length-1}">${seq.map((d,j)=>`<span style="height:${P}px;line-height:${P}px">${j===seq.length-1?`<i class="fx-end">${d}</i>`:d}</span>`).join('')}</span></span>`}).reverse();
  e.innerHTML=parts.join('');let longest=0;
  /* Jede Ziffer und jedes Zeichen genau dorthin, wo es nach dem Rollen als normaler Text steht (Schriften liegen in Spalten sonst ein paar Pixel anders).
     Gemessen wird die Schrift selbst (Range), nicht der Kasten drumherum: In der Spalte ist der Kasten so hoch wie die Spalte, die Ziffer sitzt darin mittig. */
  const rg=document.createRange(),glyphTop=x=>{rg.selectNodeContents(x);return rg.getBoundingClientRect().top};
  e.querySelectorAll('[data-ci]').forEach(c=>{const ci=+c.dataset.ci,st=c.querySelector('.fx-strip'),r=(st?glyphTop(c.querySelector('.fx-end')):c.getBoundingClientRect().top)-(st?+st.dataset.n*P*k:0),d=(tp[ci]-r)/k;
    if(Math.abs(d)>.3){c.style.position='relative';c.style.top=d.toFixed(2)+'px'}});
  e.querySelectorAll('.fx-strip').forEach((st,i,arr)=>{const n=+st.dataset.n,du=1100+n*45;longest=Math.max(longest,dl+du+(arr.length-1-i)*60);
    anim(e,st,[{transform:'translateY(0)'},{transform:`translateY(${-n*P}px)`}],{duration:du,delay:dl+(arr.length-1-i)*60,easing:SPR.soft,fill:'both'})});
  later(e,longest+80,()=>{e.textContent=to})}};

/* ---------- letters: Buchstaben bauen sich zum nächsten Wort um (gleiche Buchstaben wandern, neue spalten sich ab) ---------- */
R.letters={
mount(e){e.classList.add('fx-letters');e.textContent=vals(e)[0]},
set(e,s,an,was){stop(e);const v=vals(e);if(!an){e.textContent=v[s];return}this.run(e,v[was]||'',v[s])},
spans(e,t){e.innerHTML=[...t].map(c=>`<span class="fx-m">${c===' '?'&nbsp;':esc(c)}</span>`).join('');const b=e.getBoundingClientRect(),k=b.width/e.offsetWidth||1;
  return[...e.children].map((sp,i)=>{const r=sp.getBoundingClientRect();return{c:t[i],x:(r.left-b.left)/k,y:(r.top-b.top)/k}})},
run(e,from,to){const A=this.spans(e,from),B=this.spans(e,to),used=new Set(),pairs=[];
  B.forEach((q,j)=>{if(q.c===' ')return;let best=-1,bd=1e9;A.forEach((p,i)=>{if(used.has(i)||p.c.toLowerCase()!==q.c.toLowerCase())return;const d=Math.abs(i/(A.length||1)-j/(B.length||1));if(d<bd){bd=d;best=i}});
    if(best>=0){used.add(best);pairs.push([A[best],q])}else pairs.push([null,q])});
  const k0=(()=>{const r=e.getBoundingClientRect();return r.width/(e.offsetWidth||1)||1})();
  e.textContent='';const lay=copy(document.createElement('span'));lay.className='fx-lay';e.appendChild(lay);
  /* Frei gesetzte Buchstaben sind so hoch wie die Zeile, die Schrift sitzt darin tiefer als im Fließtext: Versatz einmal messen und abziehen */
  let off=null;const rg=document.createRange();
  const mk=(c,x,y)=>{const sp=document.createElement('span');sp.className='fx-l';sp.textContent=c;lay.appendChild(sp);
    if(!off){sp.style.left='0px';sp.style.top='0px';rg.selectNodeContents(sp);const g=rg.getBoundingClientRect(),b=e.getBoundingClientRect();off={x:(g.left-b.left)/k0,y:(g.top-b.top)/k0}}
    sp.style.left=(x-off.x).toFixed(2)+'px';sp.style.top=(y-off.y).toFixed(2)+'px';return sp};
  const near=q=>{let b=null,bd=1e9;pairs.forEach(([p])=>{if(p){const d=Math.abs(p.x-q.x);if(d<bd){bd=d;b=p}}});return b||A[0]||q};
  pairs.forEach(([p,q],n)=>{const st=p||near(q),sp=mk(q.c,st.x,st.y),dx=q.x-st.x,dy=q.y-st.y,dl=n*28;
    if(p)anim(e,sp,[{transform:'translate(0,0)'},{transform:`translate(${dx*.5}px,${dy*.5-30}px) rotate(${dx>0?6:-6}deg)`,offset:.5},{transform:`translate(${dx}px,${dy}px)`}],{duration:1200,delay:dl,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'});
    else anim(e,sp,[{transform:'translate(0,0) scale(.2)',opacity:0,filter:'blur(8px)'},{transform:`translate(${dx}px,${dy}px) scale(1)`,opacity:1,filter:'blur(0px)'}],{duration:1100,delay:dl+250,easing:SPR.soft,fill:'both'})});
  A.forEach((p,i)=>{if(used.has(i)||p.c===' ')return;const sp=mk(p.c,p.x,p.y);anim(e,sp,[{opacity:1,transform:'none',filter:'blur(0px)'},{opacity:0,transform:'translateY(18px) scale(.6)',filter:'blur(10px)'}],{duration:700,easing:'ease-in',fill:'forwards'})});
  later(e,1250+pairs.length*28+300,()=>{e.textContent=to})}};

/* ---------- flip: Karte dreht sich um. Kinder = Seiten (erste vorne). data-dir="x" kippt nach oben, data-delay = ms Versatz ---------- */
R.flip={
count(e){return e._faces?e._faces.length:e.children.length},
mount(e){e.classList.add('fx-flip');const fs=[...e.children];const inner=document.createElement('div');inner.className='fx-fi';fs.forEach(f=>{f.classList.add('fx-face');inner.appendChild(f)});e.appendChild(inner);e._faces=fs;e._fin=inner;this.rest(e,0)},
rest(e,s){e._faces.forEach((f,i)=>{f.style.visibility=i===s?'visible':'hidden';f.style.transform=''})},
set(e,s,an,was){stop(e);if(!an){this.rest(e,s);return}const fw=s>was,ax=e.dataset.dir==='x'?'X':'Y',a=fw?-180:180,F=e._faces;
  F[was].style.visibility='visible';F[s].style.visibility='visible';F[s].style.transform=`rotate${ax}(180deg)`;
  const x=anim(e,e._fin,[{transform:`rotate${ax}(0deg) scale(1)`},{transform:`rotate${ax}(${a/2}deg) scale(1.06)`,offset:.45},{transform:`rotate${ax}(${a}deg) scale(1)`}],{duration:1300,delay:+(e.dataset.delay||0),easing:SPR.soft,fill:'both'});
  x.onfinish=()=>{this.rest(e,s);x.cancel()}}};

/* ---------- spot: Spotlight über der ganzen Folie. data-v="x,y,r|x,y,r|off" (Bühnen-Pixel), data-dim = Abdunkelung (0.6) ---------- */
R.spot={
mount(e){e.classList.add('fx-spot');e.setAttribute('data-fx-copy','');e._sp=this.pos(e,0);this.paint(e,e._sp)},
pos(e,s){const t=vals(e)[s]||'off';if(t.trim()==='off')return[960,540,2400];return t.split(',').map(Number)},
paint(e,[x,y,r]){const d=+(e.dataset.dim||.62),c=e.dataset.color||'12,14,22';e.style.background=`radial-gradient(circle at ${x}px ${y}px,rgba(${c},0) ${r*.82}px,rgba(${c},${d}) ${r*1.08}px)`},
set(e,s,an){stop(e);const to=this.pos(e,s);if(!an){e._sp=to;this.paint(e,to);return}const from=e._sp.slice(),t0=performance.now(),f=springF(.82);let live=true;(e._fxStop=e._fxStop||[]).push(()=>{live=false});
  const go=now=>{if(!live||!e.isConnected)return;const p=Math.min(1,(now-t0)/1400),k=f(p);e._sp=from.map((v,i)=>v+(to[i]-v)*k);this.paint(e,e._sp);if(p<1)requestAnimationFrame(go)};requestAnimationFrame(go)}};

return{
  mount(sec){all(sec).forEach(e=>{if(!e._fx){e._fx={s:0};R[e.dataset.fx].mount(e)}})},
  set(sec,k,an,dir){all(sec).forEach(e=>{const s=stateOf(e,k);if(s===e._fx.s)return;const was=e._fx.s;e._fx.s=s;R[e.dataset.fx].set(e,s,an&&!reduced,was,dir)})},
  /* Element wird sichtbar: Einleitung (fresh = vorwärts und auf Klick 0) oder weich scharf werden */
  appear(root,base,fresh,skipSteps){const list=root.matches&&root.matches('[data-fx]')?[root]:[];list.push(...root.querySelectorAll('[data-fx]'));
    list.forEach(e=>{const T=R[e.dataset.fx];if(!T||reduced||e.dataset.fx==='spot')return;if(skipSteps&&e.closest('[data-step],[data-until]'))return;
      const host=e.closest('[data-in]');if(!host)return;const dl=base+(host!==root?+(host.dataset.in||0):0);
      if(fresh&&T.intro){e.animate([{opacity:0},{opacity:1}],{duration:450,delay:dl,fill:'backwards'});T.intro(e,dl);return}e.animate([{opacity:0,filter:'blur(14px)'},{opacity:1,filter:'blur(0px)'}],{duration:1400,delay:dl,easing:SPR.soft,fill:'backwards'})})},
  types:R};
})();
