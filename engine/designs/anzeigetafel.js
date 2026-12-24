/* ===== Design "anzeigetafel": Klapptafel wie am Bahnhof =====
   Alles, was man liest, steht auf kleinen Klappen. Sie blättern durch ein paar Buchstaben und bleiben beim richtigen stehen. Oben ein gelbes Schild mit der Überschrift, rechts darauf zählt eine Klappe die Folien mit.
   Beim Folienwechsel klappen alle Felder leer, dann blättert die neue Seite von links nach rechts herein.
   Feld (Modul) = {x, y, cw, ch: Größe einer Klappe, n: Klappen pro Reihe, T: [Zeichen], S: [Art je Zeichen]}. Arten: w weiß, y gelb, g grau, b schwarz auf Gelb, F volle gelbe Klappe, W volle helle Klappe, D dunkle Klappe, p Teil eines Fotos (Zeichen = Nummer).
   Ein Klick ändert nur Zeichen oder Art, die Klappen bleiben, wo sie sind. */
DESIGN.add('anzeigetafel',(()=>{
const {box,list,shares,value,stepsIn,plain}=DESIGN,KO=132/* Höhe des Schildes */,X0=60,BW=1800,GAP=5;let X_={};
const gr=v=>(plain(v)||'').replace(/\s+/g,' ').trim().toLocaleUpperCase(X_.lang||'de');
/* ---------- Text auf Klappen verteilen ---------- */
const brich=(t,n)=>{const L=[];let c='';for(let w of t.split(' ')){if(!w)continue;if(w.length>n)return null;if(c&&(c+' '+w).length>n){L.push(c);c=w}else c=c?c+' '+w:w}if(c)L.push(c);return L};
/* größte Klappe, mit der alle Texte in w × h passen. Bei langen Wörtern wird notfalls getrennt */
const passt=(Q,w,h,max,min=34,z=9)=>{for(let ch=Math.min(max,h);ch>=min;ch-=2){const cw=Math.round(ch*.64),n=Math.floor(w/cw),m=Math.min(z,Math.floor(h/ch));if(m<1)continue;const L=Q.map(t=>brich(t,n));if(L.every(l=>l&&l.length<=m))return{ch,cw,n,m,L}}
  const ch=min,cw=Math.round(ch*.64),n=Math.floor(w/cw),m=Math.max(1,Math.floor(h/ch));return{ch,cw,n,m,L:Q.map(t=>brich(t.replace(new RegExp(`\\S{${n}}(?=\\S)`,'g'),q=>q.slice(0,-1)+'- '+q.slice(-1)),n)||[t.slice(0,n)])}};
/* Modul aus Zeilen, immer rows Reihen hoch und n breit, damit die Tafel voll aussieht */
const modul=(p,x,y,L,rows,art,o={})=>{const T=[],S=[];for(let r=0;r<rows;r++){const q=L[r-(o.ab||0)]||'';for(let c=0;c<p.n;c++){T.push(q[c]===undefined?' ':q[c]);S.push(art)}}return{x:x??X0,y,cw:p.cw,ch:p.ch,n:p.n,T,S}};
const leer=M=>({...M,T:M.T.map(()=>' ')}),art=(M,a)=>({...M,S:M.S.map(()=>a)});
/* ein Text allein auf der Tafel: Reihen füllen die ganze Höhe, der Text steht in der Mitte */
const voll=(t,y,h,max,a='w',o={})=>{const p=passt([t],o.w||BW,h,max,o.min),m=Math.max(p.L[0].length,Math.floor(h/p.ch)),d=(h-m*p.ch)/2;return modul(p,(o.x??X0)+((o.w||BW)-p.n*p.cw)/2,Math.round(y+d),p.L[0],m,a,{ab:o.oben?0:Math.floor((m-p.L[0].length)/2)})};
const zeile=(t,y,h,a,o={})=>{const p=passt([t],o.w||BW,h,o.max||h,o.min,o.z||1);return modul(p,(o.x??X0)+(o.al==='r'?(o.w||BW)-p.n*p.cw:0),Math.round(y+(h-p.ch*p.L[0].length)/2),p.L[0],p.L[0].length,a)};
const lesen=(...v)=>{const t=v.flat().map(q=>plain(q&&q.v?q.v[q.v.length-1]:q)).filter(Boolean).join('. ');return t?`<p class="nur-text" data-in="0">${t}</p>`:''};
const kopf=v=>`<div class="ks">${box({v,x:X0+10,w:1560,y:14,h:KO-28,va:'m',max:80,min:34,tag:'h2',k:'kt',dl:0})}</div>`,oben=s=>kopf(s.title||X_.title);
const Y0=KO+24,HH=1010-Y0;
/* Balken aus schmalen Klappen, links nach rechts (Spalte für Spalte) */
const leiste=(x,y,w,h,n,r,p,a)=>{const cw=Math.floor(w/n),ch=Math.floor(h/r),T=[],S=[],an=Math.round(p*n*r);for(let q=0;q<r;q++)for(let c=0;c<n;c++){T.push(' ');S.push(c*r+q<an?a:'D')}return{x,y,cw,ch,n,T,S,fein:1}};
const SL={
title(s,n){const u=s.sub?150:0,M=[voll(gr(s.title),Y0,HH-u,n?250:270)];if(u)M.push(zeile(gr(s.sub),1010-u+14,u-14,'y',{max:92}));return{h:kopf(s.tag||(n?X_.title:' '))+lesen(s.title,s.sub),k:0,d:[{M}],tag:1}},
text(s){const P=list(s.points),rev=s.build!=='none',m=P.length;if(!m){if(!s.title||!s.text)return SL.big({...s,title:null,text:s.text||s.title});return{h:oben(s)+lesen(s.text),d:[{M:[voll(gr(s.text),Y0,HH,150)]}]}}
  const th=s.text?230:0,H=(HH-th)/m,G=Math.min(H-14,190),p=passt(P.map(gr),BW-210,G,150,34,2),R=Math.max(...p.L.map(l=>l.length)),pn={...p,n:1,cw:Math.round(p.ch*.72)},M0=s.text?[voll(gr(s.text),Y0,th-26,80,'w',{oben:1})]:[];
  const Z=P.map((_,j)=>{const y=Math.round(Y0+th+j*H+(H-R*p.ch)/2);return[modul(pn,X0,y,[String(j+1)],1,'b'),modul(p,X0+BW-p.n*p.cw,y,p.L[j],R,'w')]});
  return{h:oben(s)+lesen(s.text,P),k:rev?m-1:0,d:Array.from({length:rev?m:1},(_,k)=>({M:[...M0,...Z.flatMap(([a,b],j)=>!rev?[a,b]:j>k?[art(leer(a),'w'),leer(b)]:[j===k?a:art(a,'y'),j===k?art(b,'y'):b])]}))}},
number(s){const q=shares(s),v=value(s),V=v&&v.v?v.v:[v],Q=V.map(gr),L=s.label||(s.title?null:' '),lh=L?q?150:210:0,vh=q?430:HH-lh-20,l=Math.max(...Q.map(t=>t.length)),ch=Math.min(vh,q?400:640,Math.floor(BW/l/.64)),cw=Math.round(ch*.64),n=q?l:Math.max(l,Math.floor(BW/cw)),x=X0+(q?0:Math.floor((BW-n*cw)/2)),y=Y0+Math.round((vh-ch)/2);
  const lab=L?(q?zeile(gr(L),Y0+vh/2-110,220,'y',{x:X0+l*cw+70,w:BW-l*cw-70,max:110,z:2}):zeile(gr(L),1010-lh,lh,'y',{max:130,z:2})):null;
  return{h:oben(s)+lesen(V[V.length-1],L),k:Math.max(V.length,q?q.length:1)-1,d:Array.from({length:Math.max(V.length,q?q.length:1)},(_,k)=>({M:[modul({cw,ch,n},x,y,[Q[Math.min(k,Q.length-1)].padStart(l)],1,'w'),...(lab?[lab]:[]),...(q?[leiste(X0,Y0+vh+40,BW,HH-vh-60,50,2,q[k]/100,'F')]:[])]}))}},
big:s=>({h:oben({title:s.text?s.title:null})+lesen(s.text||s.title),d:[{M:[voll(gr(s.text||s.title),Y0,HH,270,'y')]}]}),
quote(s){const t=DESIGN.quoteHTML(s,X_.lang),d=document.createElement('i');d.innerHTML=t.html;const u=s.author?130:0;return{h:oben({})+lesen(d.textContent,s.author),d:[{M:[voll(gr(d.textContent),Y0,HH-u,190),...(u?[zeile(gr(s.author),1010-u+16,u-16,'y',{max:88})]:[])]}]}},
question(s){const Q=s.question||s.title,A=s.answer,h=A?HH*.46:HH,q=voll(gr(Q),Y0,h,A?170:240);if(!A)return{h:oben({title:s.question?s.title:null})+lesen(Q),d:[{M:[q]}]};const a=voll(gr(A),Y0+h+24,HH-h-24,190,'b');return{h:oben({title:s.question?s.title:null})+lesen(Q,A),k:1,d:[{M:[q,art(leer(a),'w')]},{M:[q,a]}]}},
compare(s){const foc=s.build!=='none',C=[s.left||{},s.right||{}],w=870,K1=passt(C.map(c=>gr(c.head)),w,150,150,40,1),Z=C.map(c=>[...(c.text?[c.text]:[]),...list(c.points)].map(gr)),m=Math.max(1,...Z.map(z=>z.length)),H=(HH-190)/m,p=passt(Z.flat().length?Z.flat():[' '],w,Math.min(H-10,m>1?200:560),m>1?120:110,34,m>1?2:9);let i=0;const R=Math.max(1,...p.L.map(l=>l.length));
  const S=C.map((c,j)=>{const x=X0+j*(BW-w),M=[modul(K1,x+(j?w-K1.n*K1.cw:0),Y0,[gr(c.head)],1,'b')];for(let r=0;r<m;r++)M.push(modul(p,x+(j?w-p.n*p.cw:0),Math.round(Y0+190+r*H+(m>1?(H-R*p.ch)/2:0)),r<Z[j].length?p.L[i++]:[],R,'w'));return M});
  return{h:oben(s)+lesen(C.flatMap(c=>[c.head,c.text,...list(c.points)])),k:foc?2:0,d:(foc?[0,1,2]:[0]).map(k=>({M:S.flatMap((M,j)=>k&&k!==j+1?M.map((q,z)=>art(q,z?'g':'G')):M)}))}},
/* Karten stehen wie Abfahrten untereinander: links das Stichwort, rechts der Text */
cards(s){const C=list(s.cards).slice(0,8).map(c=>typeof c==='string'?{head:c}:c),n=C.length,all=s.build==='all',H=HH/n,g=Math.min(H-14,200),hat=C.some(c=>c.text),w=hat?640:BW,a=passt(C.map(c=>gr(c.head)),w,g,150,34,hat?2:1),b=hat?passt(C.map(c=>gr(c.text)),BW-w-50,g,96,34,3):null;
  const Z=C.map((c,j)=>{const y=Y0+j*H,ra=a.L[j].length,R=b?Math.max(...b.L.map(l=>l.length)):0;return[modul(a,X0,Math.round(y+(H-ra*a.ch)/2),a.L[j],ra,'w'),...(b?[modul(b,X0+BW-b.n*b.cw,Math.round(y+(H-R*b.ch)/2),b.L[j],R,'w')]:[])]});
  return{h:oben(s)+lesen(C.flatMap(c=>[c.head,c.text])),k:all?0:n-1,d:Array.from({length:all?1:n},(_,k)=>({M:Z.flatMap((M,j)=>all||j<=k?[art(M[0],!all&&j===k?'b':'y'),...M.slice(1)]:M.map(leer))}))}},
chart(s){if(['ring','waffle','meter'].includes(s.kind)&&shares(s))return SL.number(s);const Q=DESIGN.bars(s,8),m=Q.n,H=HH/m,g=Math.min(H-18,150),W=Q.B.map((_,j)=>{const t=Q.text(j);return(t.v||[t]).map(gr)}),lv=Math.max(...W.flat().map(t=>t.length)),a=passt(Q.B.map(b=>gr(b.label)),440,g,110,30,2),chv=Math.min(g,110,Math.floor(360/lv/.64)),pv={ch:chv,cw:Math.round(chv*.64),n:lv},xv=X0+BW-lv*pv.cw,x=X0+470,w=xv-x-30,hl=Q.B.some(q=>q.hl),n=40;
  return{h:oben(s)+lesen(Q.B.flatMap((b,j)=>[b.label,W[j][W[j].length-1]])),k:Q.K-1,d:Array.from({length:Q.K},(_,k)=>({M:Q.B.flatMap((b,j)=>{const y=Y0+j*H,ra=a.L[j].length,h=Math.min(g,130);return[modul(a,X0,Math.round(y+(H-ra*a.ch)/2),a.L[j],ra,'w'),leiste(x,Math.round(y+(H-h)/2),w,h,n,1,Math.max(0,Q.at(j,k))/Q.max,hl&&!b.hl?'W':'F'),modul(pv,xv,Math.round(y+(H-pv.ch)/2),[W[j][Math.min(k,W[j].length-1)].padStart(lv)],1,hl&&b.hl?'y':'w')]})}))}},
/* Fotos: jede Klappe trägt ein Stück davon */
image(s){const src=PJ._.imgSrc(s.img,X_),t=s.title||s.text,full=s.fit==='full'||!t;DESIGN.photo(src);const tafel=(x,y,w,h,n,m)=>({x,y,cw:w/n,ch:h/m,n,T:Array.from({length:n*m},(_,i)=>i),S:Array(n*m).fill('p'),src,m});
  if(full)return{h:oben(s)+lesen(s.title&&s.text?s.text:null),d:[{M:[tafel(X0,Y0,BW,HH-(s.title&&s.text?110:0),15,7),...(s.title&&s.text?[zeile(gr(s.text),1010-96,96,'y',{max:80})]:[])]}]};
  return{h:oben(s)+lesen(s.text),d:[{M:[tafel(X0+BW-1080,Y0,1080,HH,9,7),voll(gr(s.text||' '),Y0,HH,110,'w',{w:680})]}]}}};
/* ---------- Klappen zeichnen: ein Bogen pro Größe, jedes Zeichen einmal ---------- */
const BO=new Map(),FARBE={w:['#23252A','#F4F2EA'],y:['#23252A','#FFC814'],g:['#1C1D21','#5E6168'],b:['#FFC814','#16171A'],G:['#4A411F','#16171A'],F:['#FFC814'],W:['#D9D7CE'],D:['#1C1D21']};
const bogen=(cw,ch,f)=>{const W=Math.ceil((cw-GAP)*f),H=Math.ceil((ch-GAP)*f),key=W+'x'+H;let b=BO.get(key);if(!b){const n=Math.max(1,Math.min(24,Math.floor(4000/(W+2))));if(BO.size>40)BO.clear();const c=document.createElement('canvas');c.width=n*(W+2);c.height=(H+2)*Math.max(1,Math.min(Math.floor(4000/(H+2)),Math.ceil(96/n)));b={c,g:c.getContext('2d'),W,H,n,m:new Map(),max:n*Math.round(c.height/(H+2))};BO.set(key,b)}return b};
const malZ=(b,z,a)=>{const key=a+z;let i=b.m.get(key);if(i!==undefined)return i;if(b.m.size>=b.max)b.m.clear();i=b.m.size;b.m.set(key,i);const{g,W,H}=b,x=i%b.n*(W+2),y=Math.floor(i/b.n)*(H+2),[bg,fg]=FARBE[a]||FARBE.w;g.save();g.clearRect(x,y,W,H);g.beginPath();g.roundRect(x,y,W,H,Math.min(10,W*.08));g.clip();g.fillStyle=bg;g.fillRect(x,y,W,H);
  /* oben etwas heller als unten, wie zwei Klappen */g.fillStyle='rgba(255,255,255,.045)';g.fillRect(x,y,W,H/2);
  if(fg&&z!==' '){g.fillStyle=fg;g.font=`650 ${H*.84}px Archivo`;g.textAlign='center';g.textBaseline='alphabetic';const w=g.measureText(z).width,s=Math.min(1,W*.9/w);g.translate(x+W/2,y+H*.5+H*.84*(/[ÄÖÜÉÈÀÁÂÊÅ]/.test(z)?.37:.345));g.scale(s,/[ÄÖÜÉÈÀÁÂÊÅ]/.test(z)?.9:1);g.fillText(z,0,0)}g.restore();return i};
/* ---------- Eine Seite der Tafel ---------- */
const AZ='ABCDEFGHIKLMNOPRSTUVWZ',NUM='0123456789',zufall=(z,r)=>{const L=/[0-9]/.test(z)?NUM:AZ;return L[Math.floor(r()*L.length)]};
const seite=(i,k,da)=>{const M=DESIGN.stOf(i,k).M||[],Z=[];for(const m of M)m.T.forEach((z,j)=>Z.push({m,x:m.x+j%m.n*m.cw,y:m.y+Math.floor(j/m.n)*m.ch,a:da?z:' ',as:da?m.S[j]:m.fein?'D':'w',z,zs:m.S[j],u:0,dl:0,q:null}));return{i,Z,al:da?1:0,ziel:1,weg:0,r:K.rng(i*31+7)}};
/* Klappe c soll z in Art s zeigen, vorher blättert sie durch m Zeichen */
const stelle=(c,z,s,m,dl,r)=>{c.z=z;c.zs=s;if(!c.q&&c.a===z&&c.as===s)return;const Q=[];if(typeof z==='string'&&/[\p{L}\p{N}]/u.test(z))for(let i=0;i<m;i++)Q.push([zufall(z,r),s]);Q.push([z,s]);if(c.q&&c.u>0){c.q=[c.q[0],...Q]}else{c.q=Q;c.u=0;c.dl=dl}};
const D1=.1;const laeuft=c=>{if(c.q&&c.dl<=0)return true;return false};
const weiter=(P,dt)=>{for(const c of P.Z){if(!c.q)continue;if(!dt){[c.a,c.as]=c.q[c.q.length-1];c.q=null;c.u=0;continue}let t=dt;if(c.dl>0){c.dl-=t;if(c.dl>0)continue;t=-c.dl;c.dl=0}c.u+=t/(c.q.length===1?D1*1.5:D1);while(c.q&&c.u>=1){[c.a,c.as]=c.q.shift();if(!c.q.length){c.q=null;c.u=0}else c.u-=1}}
  P.al=dt?K.clamp(P.al+(P.ziel?1:-1)*dt/.22):P.ziel};
const male=(g,P,f)=>{for(const c of P.Z){const m=c.m,w=m.cw-GAP,h=m.ch-GAP,foto=m.src,b=foto?null:bogen(m.cw,m.ch,f),x=c.x,y=c.y;
  const teil=(z,s,ob,k,dun)=>{/* halbe Klappe: ob = obere Hälfte, k = Höhe (1 = offen) */if(k<=.004)return;const Y=ob?y+h/2-h/2*k:y+h/2,H2=h/2*k;if(foto){if(s==='p'){const p=DESIGN.photo(m.src);if(p.ok){const[sx,sy,sw,sh]=DESIGN.crop(p,m.n*m.cw,m.m*m.ch),i=z%m.n,j=Math.floor(z/m.n),kx=sw/(m.n*m.cw),ky=sh/(m.m*m.ch);g.drawImage(p.im,sx+i*m.cw*kx,sy+(j*m.ch+(ob?0:h/2))*ky,w*kx,h/2*ky,x,Y,w,H2)}else{g.fillStyle='#23252A';g.fillRect(x,Y,w,H2)}}else{g.fillStyle='#23252A';g.fillRect(x,Y,w,H2)}}
    else{const i=malZ(b,z,s),sx=i%b.n*(b.W+2),sy=Math.floor(i/b.n)*(b.H+2);g.drawImage(b.c,sx,sy+(ob?0:b.H/2),b.W,b.H/2,x,Y,w,H2)}
    if(dun>.01){g.fillStyle=`rgba(0,0,0,${dun.toFixed(3)})`;g.fillRect(x,Y,w,H2)}};
  if(laeuft(c)&&c.u>0){const[z,s]=c.q[0],q=c.q.length===1?EZ.io?c.u:c.u:c.u,k=Math.cos(Math.PI*q);teil(z,s,true,1,Math.max(0,.45*k));teil(c.a,c.as,false,1,q>.5?.35*(q-.5)*2:0);if(k>0)teil(c.a,c.as,true,k,.5*(1-k));else teil(z,s,false,-k,.4*(1+k))}
  else if(foto||c.as==='p'){teil(c.a,c.as,true,1,0);teil(c.a,c.as,false,1,0)}else{const i=malZ(b,c.a,c.as);g.drawImage(b.c,i%b.n*(b.W+2),Math.floor(i/b.n)*(b.H+2),b.W,b.H,x,y,w,h)}
  /* Spalt in der Mitte */g.fillStyle='rgba(8,8,10,.8)';g.fillRect(x,y+h/2-Math.max(1,h*.008),w,Math.max(2,h*.016))}};
const NRW=62,NRH=104,nr=i=>({m:{cw:NRW,ch:NRH,n:1},x:0,y:0,a:' ',as:'w',z:' ',zs:'w',u:0,dl:0,q:null});
const zeig=(S,i,m,r)=>{const t=S.ende(i)?'  ':String(i+1).padStart(2);S.nr.Z.forEach((c,j)=>{if(c.z!==t[j])stelle(c,t[j],'w',m,j?0:.06,r)})};
const eintritt=(P,dl)=>{for(const c of P.Z)stelle(c,c.z,c.zs,c.m.fein?0:c.m.src?0:2+Math.floor(P.r()*2),dl+c.x/1920*.42+P.r()*.12,P.r)};
return{zahl:'blend',
setup(spec){X_={...spec};return{}},
slide:DESIGN.bau(SL,{src:{x:X0+10,y:1026,w:1300}}),
end:()=>({st:[{M:[],aus:1}]}),
layer:()=>({screen:true,
warm(j,f){const M=DESIGN.stOf(j,0).M||[];let ok=true;for(const m of M){if(m.src){ok=DESIGN.photo(m.src,f).ok&&ok;continue}const b=bogen(m.cw,m.ch,f);m.T.forEach((z,i)=>malZ(b,z,m.S[i]))}return ok},
init(){const Z=[nr(),nr()];Z.forEach((c,j)=>{c.x=1920-X0-(2-j)*NRW;c.y=14});return{P:[],f:DESIGN.feder(1,9),nr:{Z,al:1,ziel:1},ende:i=>!!DESIGN.stOf(i,0).aus}},
show(st,S,id,L,i,k,dir,first,same){const A=S.P[S.P.length-1],r=K.rng(i*7+k+3);if(same&&A&&A.i===i){const M=DESIGN.stOf(i,k).M||[];let n=0;for(let j=0;j<M.length;j++)for(let q=0;q<M[j].T.length;q++){const c=A.Z[n++];if(c&&(c.z!==M[j].T[q]||c.zs!==M[j].S[q])){const neu=c.z===' '||c.z!==M[j].T[q];stelle(c,M[j].T[q],M[j].S[q],neu&&!c.m.fein?2:0,(c.x-M[j].x)/1920*.4+r()*.05,r)}}if(reduced)weiter(A,0);return 1.8}
  for(const P of S.P){P.weg=.001;for(const c of P.Z)stelle(c,' ',c.m.fein?'D':'w',0,c.x/1920*.2+r()*.06,r)}
  const da=S.P.length>0,N=seite(i,k,false);S.P.push(N);N.ziel=da?0:1;N.warte=da?.36:0;eintritt(N,da?.42:.25);S.f.to(0,S.ende(i)?0:1);if(first)S.f.set(0,S.ende(i)?0:1);zeig(S,i,2,r);if(reduced){S.P=[N];N.al=N.ziel=1;weiter(N,0);weiter(S.nr,0)}return 2.6},
update(st,S,id,L,s,t,T,dt){S.f.step(dt);for(const P of S.P){if(P.weg){P.weg+=dt;if(P.weg>.36)P.ziel=0}else if(!P.ziel){P.warte-=dt;if(P.warte<=0||!dt)P.ziel=1}weiter(P,dt)}weiter(S.nr,dt);S.P=S.P.filter((P,j)=>j===S.P.length-1||(dt&&(P.al>0)))},
paint(g,S){const f=g.getTransform().a||1;g.fillStyle='#0B0B0D';g.fillRect(0,0,1920,1080);for(const P of S.P){if(P.al<=0)continue;g.globalAlpha=P.al;male(g,P,f)}g.globalAlpha=1;const y=-(KO+4)*(1-S.f.x[0]);if(y>-KO){g.save();g.translate(0,y);g.fillStyle='#FFC814';g.fillRect(0,0,1920,KO);male(g,S.nr,f);g.restore()}},
stat(S,id,L,i,k){S.P=[seite(i,k,true)];S.f.set(0,S.ende(i)?0:1);zeig(S,i,0,()=>0);weiter(S.nr,0)}}),
way(){const ist=e=>e.closest('.ks');return{base:0,
in(e,dl,dir,first){if(ist(e)){glide(e,'in',{},{from:{y:first===true?0:dir<0?-KO:KO,o:first===true?0:1},duration:520,delay:first===true?100:120,easing:EZ.in});return}glide(e,'in',{},{from:{o:0},duration:320,delay:first===undefined?0:900,easing:EZ.in,flat:true})},
out(e){fade(e,false,0,260)},
leave(st,el,dir){const R=[...el.querySelectorAll('.d-b,.nur-text')].filter(e=>!ist(e)),k=el.querySelector('.ks .d-b'),q=!el.querySelector('.ks');if(q){glide(el,'sec',{o:0},{duration:260,easing:EZ.out,flat:true,done(){if(el._out)el.remove()}});return}R.forEach(e=>glide(e,'sec',{o:0},{duration:200,easing:EZ.out,flat:true}));if(k)glide(k,'sec',{y:dir<0?KO:-KO},{duration:460,easing:EZ.in});flow(el,'weg',1,480,()=>{},{from:0,done(){if(el._out)el.remove()}})},
back(st,old,el){flow(el,'weg',0,0,()=>{});[el,...el.querySelectorAll('.d-b,.nur-text')].forEach(e=>{if(e._ch&&e._ch.sec)glide(e,'sec',{},{duration:420,easing:EZ.in})})},
still(){},step(){}}}
}})());
