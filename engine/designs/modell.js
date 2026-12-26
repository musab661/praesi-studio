/* ===== Design "modell": ein 3D-Modell, das man auseinandernehmen kann =====
   Durchgehendes Element ist das Modell der Präsentation. Es steht rechts neben dem Text, auf der Vorlage "stage" groß in der Mitte. Folienwechsel = das Modell dreht sich zu einer neuen Seite.
   Was es beim Klicken tut, steht im Deck: "obj": [{…}, {…}] je Folie, ein Eintrag pro Klick (explode, cut, hl, focus, labels, show, rotY, … siehe docs/JSON.md, „3D-Baukasten“).
   Auf jeder neuen Folie steht das Modell erst einmal ganz und unbeschriftet da, innerhalb einer Folie gilt jeder Eintrag zusätzlich zu den vorigen. */
DESIGN.add('modell',(()=>{
const X=130,W=680,SEITE=[-26,24,-12,34,12,-34],RUHE={explode:0,cut:0,hl:[],focus:'',fz:1,labels:[],show:[],flow:0,words:[],list:[]};
const SL=DESIGN.grund({x:X,w:W,title:{x:X,y:230,w:760,h:400,va:'b',max:118,sub:{x:X,y:664,w:760,h:120}},head:{x:X,y:120,w:W,h:130,va:'m',max:64},rows:{x:X,w:W,y:300,h:620,row:112,max:44},
  num:{x:X,y:250,w:W,h:300,max:210},lab:{x:X,y:600,w:W,h:220},big:{x:X,y:180,w:W,h:720,max:96},quote:{x:X,y:180,w:W,h:500,max:68},author:{x:X,y:722,w:W,h:120},ask:{x:X,y:170,w:W,h:350,max:80},answer:{x:X,y:580,w:W,h:320},
  vs:{y:740,ph:230,c:[{x:X,w:700,row:72},{x:1090,w:700,row:72}],head:{x:X,w:W}},cards:'zeilen',chart:{x:X,w:W,y:300,h:620,dir:'h'},img:{x:900,y:150,w:890,h:780},imgt:{x:X,w:W}});
/* "stage": Überschrift klein oben links, das Modell bekommt den ganzen Rest. "text" steht als eine Zeile darunter */
SL.stage=SL.figure=s=>({h:DESIGN.box({v:s.title,x:X,y:84,w:1660,h:100,va:'m',max:60,min:34,tag:'h2',k:'hd'})+DESIGN.box({v:s.text,x:X,y:930,w:1660,h:70,va:'m',max:38,min:26,k:'nb',dl:160}),k:DESIGN.stepsIn(s.title,s.text),d:[{a:'stage'}]});
/* Platz des Modells: Ausschnitt der Bühne (x, w), Kasten für das ganze Modell (fitw, fith), Feld für die Beschriftung */
const platz=(a,art,st)=>{const lab=st.labels===true||st.labels==='all'||(st.labels||[]).length;
  if(a==='stage'&&art==='vectors'){const L=st.live||[].concat(st.words||[]).length;return{x:L?1240:960,w:1360,y:540,h:1080,fitw:800,fith:800,oy:.02,labbox:[620,200,1240,760],list:L?[X,420,470]:[]}}
  if(a==='stage')return{x:960,w:1920,y:540,h:1080,fitw:lab?940:1300,fith:lab?660:720,oy:.03,labbox:[110,220,1700,690]};
  if(a==='vs')return{x:960,w:1920,y:540,h:1080,fitw:760,fith:440,oy:-.13,labbox:[860,130,950,480]};
  if(a==='bild'||a==='voll')return{x:1370,w:1100,y:540,h:1080,fitw:700,fith:700,oy:0,a:0};
  /* Quellen: klein neben der Überschrift, die Spalten darunter gehören den Quellen */if(a==='ende')return{x:1600,w:520,y:165,h:330,fitw:330,fith:220,oy:0};
  return{x:1370,w:1100,y:540,h:1080,fitw:art==='vectors'?700:lab?600:a==='title'?940:860,fith:a==='title'?860:lab?720:780,oy:0,labbox:[870,110,1000,860]}};
/* Balken der Diagramme und die Linie für einen Anteil (unter der großen Zahl), flach unter dem Modell gezeichnet */
const BN=8,AN={y:576},F={p:0,da:1,b:2},BK=DESIGN.balken(F.b,BN,.3),NF=F.b+BK.z;
function aim(S,i,k,now){const q=DESIGN.stOf(i,k),f=S.f,neu=S.i!==i,an=q.a==='anteil';S.i=i;if(now){f.set(F.da,an?1:0);f.set(F.p,an?q.p:0)}else{if(an&&f.x[F.da]<.03)f.set(F.p,0);f.to(F.da,an?1:0,an&&neu?.3:0);if(an)f.to(F.p,q.p,neu?.35:0)}BK.ziel(f,q,now,neu)}
function malen(g,S){const x=S.f.x,C=S.C||(S.C={s:DESIGN.col('--soft'),a:DESIGN.col('--accent')}),da=K.clamp(x[F.da]);g.lineCap='butt';
  if(da>.004){g.lineWidth=8;g.strokeStyle=K.css(C.s,.32*da);g.beginPath();g.moveTo(X,AN.y);g.lineTo(X+W,AN.y);g.stroke();g.strokeStyle=K.css(C.a,da);g.beginPath();g.moveTo(X,AN.y);g.lineTo(X+W*K.clamp(x[F.p]),AN.y);g.stroke()}
  BK.jeder(S.f,(bx,by,l,h)=>{g.strokeStyle=K.css(K.mix(C.s,C.a,h),K.clamp(l/6));g.lineWidth=20;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+l,by);g.stroke()},.3)}
return{grund:true,
layer:()=>({screen:true,init:()=>({f:DESIGN.feder(NF,5)}),show(st,S,id,L,i,k){aim(S,i,k,false);return 2.2},update(st,S,id,L,s,t,T,dt){S.f.step(dt)},paint:malen,stat(S,id,L,i,k){aim(S,i,k,true)}}),
setup(spec){const o=spec.object=spec.object||{obj:'model',state:{}},M=spec.models||{};o.state=o.state||{};if(!o.state.src&&Object.keys(M).length)o.state.src='bau:'+Object.keys(M)[0];
  if(o.obj!=='model'||!o.state.src)throw new Error('Das Design "modell" braucht ein 3D-Modell: "models": {"NAME": {…}} und "object": {"obj": "model", "state": {"src": "bau:NAME"}} (oder "lib:NAME")');
  const bv=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),bg=/^#[0-9a-f]{6}$/i.test(bv)?K.rgb(bv):[32,38,44],hell=DESIGN.lum(bg)>.4,basis={...OBJ.model.state,...RUHE,rotX:14,spin:0,pendel:2.2,shadow:0,halo:0,fade:0,fadel:.3,light:-40,rim:hell?.7:1.3,exp:hell?1.05:1.12,labs:32,bg,...o.state};
  return{basis,cur:{src:basis.src},over:{obj:{type:'object',obj:'model',state:basis,dur:1.7}}}},
slide:(()=>{const bau=DESIGN.bau(SL,{src:s=>s.layout==='compare'||s.layout==='image'&&s.fit==='full'?{x:X,y:1010,w:900}:{x:X,y:1010,w:W},tag:{x:X,y:52,w:W}});
  return(s,i,D)=>{const r=bau(s,i,D),L=[].concat(s.obj||[{}]),n=Math.max(L.length,1),art0=src=>{const m=String(src).startsWith('bau:')&&(D.spec.models||{})[src.slice(4)];return m&&m.kind||''};let st={...D.basis,...RUHE,...D.cur};const Z=[];
    L.forEach((q,k)=>{const art=art0(q.src||st.src);if(!k){/* neue Folie: andere Seite. Ein Vektorraum schaut immer nach vorn, dort liegen seine Wörter */st.rotY=art==='vectors'?0:D.basis.rotY+SEITE[i%SEITE.length]*(art==='network'?.8:1);st.rotX=art==='vectors'?0:art==='network'||art==='molecule'?8:D.basis.rotX}st={...st,...q};for(const f of['src','look','lc','light','exp','tint','tintA'])if(q[f]!==undefined)D.cur[f]=q[f];Z.push(st)});
    const zu=k=>{const z=Z[Math.min(k,n-1)],a=(r.st[Math.min(k,r.st.length-1)]||{}).a,p=platz(a,art0(z.src),z);return{...z,...p,fitw:p.fitw*(z.fitz||1),fith:p.fith*(z.fitz||1),a:p.a??z.a??1,list:z.list&&z.list.length?z.list:p.list||[]}};
    return{html:r.html,steps:Math.max(r.steps,n-1),st:r.st,extra:{obj:k=>zu(k)}}}})(),
end(D){return{st:[{a:'ende'}],extra:{obj:{...D.basis,...RUHE,...D.cur,...platz('ende','',{labels:[],words:[]}),rotY:-20,live:0}}}},
way(){return{...DESIGN.weg({in:{y:0,d:700},out:{d:240},leave:{d:280},base:300}),still(st,el,i,k){DESIGN.act(el,k,true)},step(st,el,k){DESIGN.act(el,k,reduced)}}}
}})());
