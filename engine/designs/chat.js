/* ===== Design "chat": der Vortrag als Chatverlauf =====
   Durchgehendes Element ist der Verlauf selbst: Jede Aussage ist eine Nachricht, kommt mit den drei Tipp-Punkten und schiebt alles nach oben. Beim Folienwechsel läuft derselbe Verlauf weiter.
   Links schreibt die Gruppe (Überschriften, Fragen, Gegenseite), rechts antwortet, wer vorträgt. Zahlen mit Anteil und Diagramme sind Umfragen, Zitate Sprachnachrichten, cards Nachrichten verschiedener Leute. */
DESIGN.add('chat',(()=>{
const {list,shares,value,stepsIn,plain,el}=DESIGN,OBEN=160,UNTEN=984,DUR=780,LAUF=K.bez(.4,0,.12,1),NAMEN=['#C2255C','#0B7A5B','#A85B00','#6B3FD4','#0F6F96','#8A3B12'];let X_={};
/* Nachricht: li = links, k = Art, s = Klick, name = Absender */
const N_=(html,o)=>{o=o||{};return html?`<div class="m ${o.li?'li':'re'}${o.k?' m-'+o.k:''}" data-in="${o.dl??0}"${o.s!=null?` data-step="${o.s}"`:''}>${o.name?`<b class="av" style="background:${o.f}">${PJ._.esc((plain(o.name)||'?').trim().charAt(0).toUpperCase())}</b>`:''}<div class="bl"><i class="hg"></i>${o.name?`<b class="nm" style="color:${o.f}">${PJ._.md(plain(o.name))}</b>`:''}${html}</div><div class="tip"><i></i><i></i><i></i></div></div>`:''};
/* Umfrage: Antworten mit Balken, die ausgewählte hat einen Haken */
const umfrage=(t,Z)=>el('h3',t,'ut')+Z.map(z=>`<div class="uz${z.hl?' hl':''}"><b class="ha"></b>${el('span',z.l,'ul')}${el('span',z.v,'uv')}<div class="ub"><i data-bx="${z.w.map(v=>Math.max(.004,v).toFixed(4)).join(',')}" data-bd="${z.bd||760}"></i></div></div>`).join('');
const welle=(()=>{let a=9;const r=()=>(a=a*16807%2147483647)/2147483647;return Array.from({length:52},(_,i)=>Math.round(16+78*Math.abs(Math.sin(i*.5)*.55+Math.sin(i*.21+1)*.45)*(.5+r()*.5)))})();
const SL={
title:(s,n)=>({h:N_(el(n?'h2':'h1',s.title),{k:'L',li:n%2})+N_(el('p',s.sub),{li:n%2,dl:n?300:420}),k:stepsIn(s.title,s.sub)}),
text(s){const P=list(s.points),rev=s.build!=='none',v=s.text&&P.length;return{h:N_(el('h2',s.title),{li:1,k:'T'})+N_(el('p',s.text),{li:v?1:0,dl:200})+P.map((p,i)=>N_(el('p',p),rev?{s:i,dl:i?0:s.text?460:260}:{dl:260+i*160})).join(''),k:Math.max(rev?P.length-1:0,stepsIn(s.title,s.text,P))}},
number(s){const q=shares(s),v=value(s),L=s.label||s.title;
  if(q){const de=!String(X_.lang||'de').startsWith('en');return{h:(s.title&&s.title!==L?N_(el('h2',s.title),{li:1,k:'T'}):'')+N_(`<div class="gz">${el('span',v)}</div>`+umfrage(null,[{l:L,v:'',w:q.map(p=>p/100),hl:1}]),{k:'U',dl:s.title&&s.title!==L?260:0}),k:Math.max(q.length-1,stepsIn(v,L))}}
  return{h:(s.title&&s.title!==L?N_(el('h2',s.title),{li:1,k:'T'}):'')+N_(el('div',v),{k:'Z',dl:160})+N_(el('p',L),{dl:460}),k:stepsIn(v,L)}},
big:(s,n)=>({h:N_(el('p',s.text||s.title),{k:'L',li:n%2}),k:stepsIn(s.text||s.title)}),
quote(s,n){const t=DESIGN.quoteHTML(s,X_.lang);return{h:N_(`<div class="sn"><b class="pl"></b><div class="we">${welle.map((h,i)=>`<i style="height:${h}%"></i>`).join('')}<div class="we an">${welle.map(h=>`<i style="height:${h}%"></i>`).join('')}</div></div></div><p${t.attrs}>${t.html}</p>`,{li:1,k:'S',name:s.author,f:NAMEN[n%6]}),k:t.steps}},
question:s=>({h:N_(el('h2',s.question||s.title),{li:1,k:'L'})+(s.answer?N_(el('p',s.answer),{s:1}):''),k:s.answer?1:0}),
compare(s){const foc=s.build!=='none',side=(c,i)=>{c=c||{};return`<div class="bl ${i===1?'li':'re'}" data-foc="${i}" data-foc-o=".32"><i class="hg"></i>${el('h3',c.head,'vk')}${el('p',c.text,list(c.points).length||plain(c.text).length>14?'':'gross')}${list(c.points).map(p=>el('p',p)).join('')}</div>`};return{h:N_(el('h2',s.title),{li:1,k:'T'})+`<div class="m m-V" data-in="260">${side(s.left,1)}${side(s.right,2)}</div>`,k:foc?2:0}},
cards(s){const all=s.build==='all',C=list(s.cards).slice(0,8).map(c=>typeof c==='string'?{head:c}:c);return{h:N_(el('h2',s.title),{li:1,k:'T'})+C.map((c,i)=>N_(c.text?el('p',c.text):el('p',c.head),{li:i%2===0,...(c.text?{name:c.head,f:NAMEN[i%6]}:{}),...(all?{dl:240+i*150}:{s:i,dl:i?0:260})})).join(''),k:all?0:C.length-1}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,8);return{h:N_(umfrage(s.title,Q.B.map((b,i)=>({l:b.label,v:Q.text(i),w:Q.V[i].map(v=>v/Q.max),hl:b.hl,bd:620+i*70}))),{li:1,k:'U'}),k:Q.K-1}},
image(s,n){const im=PJ._.imgSrc(s.img,X_),full=s.fit==='full',ar=DESIGN.aspect(im)||1.5,H=s.title&&s.text?620:s.title||s.text?690:800,w=Math.min(full?1500:1120,H*ar),h=Math.min(H,w/ar);return{h:N_(`<img src="${im}" alt="" style="width:${Math.round(w)}px;height:${Math.round(h)}px">`+(s.title?el('h2',s.title,'bu'):''),{k:'P',li:n%2})+N_(el('p',s.text),{li:n%2,dl:340}),k:stepsIn(s.title,s.text)}},
custom:s=>({h:N_(s.html||'',{}),k:s.steps||0})};
SL.figure=SL.stage=(s,n)=>s.text&&!s.title?SL.big(s,n):SL.text(s);
/* ---------- Lage ---------- */
/* Solange alles auf den Bildschirm passt, steht der Verlauf in der Mitte. Danach zählt das Neueste: unten bündig, Älteres läuft unter die Kopfzeile */
function messen(sec){const b=sec.querySelector('.verlauf');if(!b)return;const V=[...b.children].map(m=>({t:m.offsetTop,h:m.offsetHeight,s:m.dataset.step===undefined?-1:+m.dataset.step})),K_=Math.max(0,...V.map(v=>v.s));sec._y=[];for(let k=0;k<=K_;k++){const F=V.filter(v=>v.s<=k),a=Math.min(...F.map(v=>v.t)),e=Math.max(...F.map(v=>v.t+v.h));sec._y.push(Math.round(e-a<=UNTEN-OBEN?(OBEN+UNTEN)/2-(a+e)/2:UNTEN-e))}}
const yOf=(sec,k)=>sec._y?sec._y[Math.min(k,sec._y.length-1)]:0,setz=(sec,y)=>{sec._yy=y;const b=sec.querySelector('.verlauf');if(b)b.style.transform=`translateY(${y.toFixed(2)}px)`},lauf=(sec,y,d,o)=>{const b=sec.querySelector('.verlauf');if(b)mvOn(b);return flow(sec,'verlauf',y,d,x=>setz(sec,x[0]),{ease:LAUF,...o})};
/* Nachricht kommt: erst tippen drei Punkte, dann springt die Blase aus ihrer Ecke auf. Nur die Fläche wächst, der Text blendet ein (skalierter Text ruckt am Ende um einen Bruchteil) */
const TIPP=520;function kommt(e,dl,fix){const b=e.querySelector(':scope>.bl'),t=e.querySelector(':scope>.tip'),av=e.querySelector(':scope>.av');if(!b||!t)return;const D=TIPP+430;flow(e,'kommt',D,fix?0:D,x=>{const q=x[0],p=K.clamp((q-TIPP)/430),u=EZ.soft(p),o=K.clamp((q-TIPP)/110),T=K.clamp((q-TIPP-90)/250),w=K.clamp(q/110)*(1-K.clamp((q-TIPP+40)/90));
  for(const c of b.children)if(c.className==='hg'){c.style.opacity=o>.999?'':o.toFixed(3);c.style.transform=p>=1?'':`scale(${(.4+.6*u).toFixed(4)})`}else c.style.opacity=T>.999?'':T.toFixed(3);if(av)av.style.opacity=K.clamp(q/160).toFixed(3);t.style.opacity=w.toFixed(3);if(w>0)for(let j=0;j<3;j++)t.children[j].style.transform=`translateY(${(-9*Math.max(0,Math.sin(q/95-j*.9))).toFixed(1)}px)`},{from:0,dl,ease:x=>x})}
const spielt=(sec,now)=>{for(const w of sec.querySelectorAll('.we.an'))flow(w,'spiel',1,now?0:5200,x=>{w.style.clipPath=x[0]>.9995?'':`inset(0 ${(100-x[0]*100).toFixed(2)}% 0 0)`},{from:now?1:0,dl:900,ease:x=>x})};
return{zahl:'blend',
setup(spec){X_=spec;return{}},
slide(s,i,X){const lay=s.layout||(s.html?'custom':'text');if(!SL[lay])throw new Error(`Folie ${i+1}: unbekannte Vorlage "${lay}"`);X.n=X.n||{};const n=X.n[lay]=(X.n[lay]??-1)+1,r=SL[lay](s,n),q=s.src||s.credit;
  return{html:`<div class="verlauf">${r.h}</div>`+(q?DESIGN.box({k:'d-src',x:120,y:1006,w:1680,h:34,al:'c',max:24,min:17,v:q,dl:500}):''),steps:r.k,st:[{}]}},
end:()=>({st:[{}]}),
mount(sec){const b=sec.querySelector('.verlauf');if(!b)return;/* so groß wie möglich: keine Nachricht über drei Zeilen, und was ohne Klick da ist, passt ganz ins Bild */
  for(const f of[78,72,66,60,54,48,42,37]){b.style.fontSize=f+'px';const M=[...b.children],fest=M.filter(m=>m.dataset.step===undefined);if(M.every(m=>m.scrollWidth<=b.clientWidth+1&&(!/^m (li|re)$/.test(m.className)||m.offsetHeight<=f*4.9))&&(fest.length?fest[fest.length-1].offsetTop+fest[fest.length-1].offsetHeight:0)<=UNTEN-OBEN+4)break}messen(sec)},
layer:()=>({screen:true,
init(st){const k=document.createElement('div'),t=plain(X_.title)||'Chat';k.className='kopf';k.innerHTML=`<b class="av">${PJ._.esc(t.trim().charAt(0).toUpperCase())}</b><div><b>${PJ._.esc(t)}</b><span></span></div><i class="fort"></i>`;st.appendChild(k);return{el:k,f:DESIGN.feder(1,6)}},
show(st,S,id,L,i,k,dir,first){st._dir=first?0:dir;S.i=i;S.k=k;const n=Core.slides.length;S.f.to(0,i/Math.max(1,n-1));S.t=dir<0?0:1;return dir<0?1:6.4},
update(st,S,id,L,s,t,T,dt){S.f.step(dt);S.t=Math.max(0,S.t-dt);this.kopf(S,dt)},
kopf(S,dt){const N=Core.slides.length,en=String(X_.lang||'de').startsWith('en'),q=S.t>0?(en?'typing …':'schreibt …'):`${S.i+1} ${en?'of':'von'} ${N}`,e=S.el.querySelector('span');/* „schreibt …“ wechselt weich zur Folienzahl */if(e.textContent!==q){S.o=dt?Math.max(0,(S.o??1)-dt/.12):1;if(!S.o||!dt)e.textContent=q}else S.o=dt?Math.min(1,(S.o??1)+dt/.16):1;e.style.opacity=S.o.toFixed(2);S.el.querySelector('.fort').style.transform=`scaleX(${S.f.x[0].toFixed(4)})`},
paint(){},
stat(S,id,L,i,k){S.i=i;S.k=k;S.t=0;S.f.set(0,i/Math.max(1,Core.slides.length-1));this.kopf(S)}}),
way(){return{base:140,
in(e,dl,dir,first){if(e.classList.contains('m')&&!e.classList.contains('m-V')&&!(dir<0)){glide(e,'in',{},{duration:0,flat:true});kommt(e,Math.max(0,dl));return}if(e.classList.contains('m'))kommt(e,0,true);glide(e,'in',{},{from:{o:0},duration:460,delay:dl,easing:EZ.in,flat:true})},
out(e){fade(e,false,0,220)},
/* Derselbe Verlauf läuft weiter: Das Alte fährt nach oben hinaus */
leave(st,el,dir){lauf(el,(el._yy??0)-(dir<0?-1:1)*900,DUR);glide(el,'sec',{o:0},{duration:520,easing:EZ.out,flat:true,done(){if(el._out)el.remove()}})},
back(st,old,el){glide(el,'sec',{},{duration:480,easing:EZ.in,flat:true})},
still(st,el,i,k){if(el._y)setz(el,yOf(el,k));DESIGN.act(el,k,true)},
step(st,el,k){if(el._y){const y=yOf(el,k),neu=!el._act;if(neu&&!reduced)lauf(el,y,DUR,{from:y+(st._dir?(st._dir<0?-900:500):40)});else lauf(el,y,reduced?0:640);if(neu)spielt(el,reduced)}el._act=true;DESIGN.act(el,k,reduced)}}}
}})());
