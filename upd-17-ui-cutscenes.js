'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 17 — animações de UI (título → cutscene, pausa, HUD, barras de chefe),
//  PRÓLOGO "A Sinfonia Interrompida" (105 s) e CUTSCENE INICIAL "O Despertar no Firmamento" (55 s).
//  Curva padrão: cubic-bezier(.16,1,.3,1) · saídas em 60% do tempo de entrada.
//  Sem luzes novas na cena (mudar o nº de luzes recompila todos os materiais): o brilho vem de emissivos e aditivos.
// =====================================================================
{
const U17={pro:false,ini:false,hold:0,pKey:false,fromTitle:false,going:false,kneel:0,hidePlayer:false,her:null,goldNext:false,root:null,stage:null,dbgT:null,flyIdle:0,bossOn:false};
const E17='cubic-bezier(.16,1,.3,1)';

// ---------- CSS ----------
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#hud{--lb:max(6vh,calc((100vh - 41.84vw)/2))}
.hud.u17wide #cine .lb{height:var(--lb);transition:transform .6s ${E17}}
.hud.u17snap #cine .lb{transition:none!important}
/* título */
#goBtn.u17go{animation:u17pulse .25s ${E17}}
#goBtn .u17sw{position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 25%,rgba(255,246,214,.95) 50%,transparent 75%);mix-blend-mode:screen;translate:-120% 0;animation:u17sweep .28s ease-out forwards}
#goBtn .u17sp{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff6d6;box-shadow:0 0 8px 2px #fbbf24;pointer-events:none;animation:u17spark .5s ease-out forwards}
#start.u17leave .card>*:not(#goBtn){transition:translate .3s ${E17},opacity .3s ease;translate:0 -12px;opacity:0}
#start.u17leave .card{transition:background .5s,border-color .5s}
#u17veil{position:fixed;inset:0;z-index:99990;pointer-events:none}
#u17veil i{position:absolute;left:0;right:0;height:max(6vh,calc((100vh - 41.84vw)/2));background:#000;transition:scale .6s ${E17}}
#u17veil i.t{top:0;transform-origin:top;scale:1 0}#u17veil i.b{bottom:0;transform-origin:bottom;scale:1 0}
#u17veil.close i{scale:1 1}
#u17veil b{position:absolute;inset:0}
@keyframes u17pulse{0%{scale:1}45%{scale:1.06}100%{scale:1}}
@keyframes u17sweep{to{translate:120% 0}}
@keyframes u17spark{to{translate:var(--dx) var(--dy);opacity:0;scale:.2}}
/* pausa */
#pause{background:rgba(0,0,0,.65)!important;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);animation:u17fade .22s ${E17} both}
#pause .card{animation:u17pop .22s ${E17} both}
#pause .card>*{animation:u17slideX .22s ${E17} both}
#pause .card>*:nth-child(2){animation-delay:.04s}#pause .card>*:nth-child(3){animation-delay:.08s}#pause .card>*:nth-child(4){animation-delay:.12s}#pause .card>*:nth-child(5){animation-delay:.16s}
#pause .u17orn{display:block;height:2px;width:72%;margin:4px auto 12px;background:linear-gradient(90deg,transparent,#b45309,#fbbf24,#fff4c2,#fbbf24,#b45309,transparent);scale:0 1;animation:u17orn .32s .06s ${E17} forwards!important}
#pause.u17out{backdrop-filter:none;-webkit-backdrop-filter:none;pointer-events:none;animation:u17fadeOut .14s ease-in forwards}
#pause.u17out .card{animation:u17popOut .14s ease-in forwards}
@keyframes u17fade{from{opacity:0}}@keyframes u17fadeOut{to{opacity:0}}
@keyframes u17pop{from{scale:.92;opacity:0}}@keyframes u17popOut{to{scale:.95;opacity:0}}
@keyframes u17slideX{from{translate:-14px 0;opacity:0}}@keyframes u17orn{to{scale:1 1}}
/* HUD de combate */
.hud.u17in #stats .row{animation:u17inL .35s ${E17} both}
.hud.u17in #stats .row:nth-child(2){animation:u17inY .35s .05s ${E17} both}
.hud.u17in #stats .row:nth-child(3){animation-delay:.1s}.hud.u17in #stats .row:nth-child(4){animation-delay:.15s}
.hud.u17in #stats .bar.rage{animation:u17sweepR .7s .35s ease-out}
.hud.u17in #stats .bar.adr{animation:u17sweepC .7s .45s ease-out}
.hud.u17in #weapons>*{animation:u17snap .3s ${E17} both}
.hud.u17in.u17gold #stats,.hud.u17in.u17gold #weapons{animation:u17goldGlow 1.4s ease-out}
#stats .row.u17fly{transition:opacity .4s ease,scale .3s ${E17};transform-origin:center}
#stats .row.u17fly.off{opacity:0;scale:1 0}
@keyframes u17inL{from{translate:-40px 0;opacity:0}}
@keyframes u17inY{from{scale:1 0;opacity:0}}
@keyframes u17snap{from{scale:1.3;opacity:0}}
@keyframes u17sweepR{0%{box-shadow:0 0 0 0 rgba(255,40,60,0)}35%{box-shadow:0 0 16px 3px rgba(255,60,80,.95)}100%{box-shadow:0 0 0 0 rgba(255,40,60,0)}}
@keyframes u17sweepC{0%{box-shadow:0 0 0 0 rgba(0,229,255,0)}35%{box-shadow:0 0 16px 3px rgba(80,240,255,.95)}100%{box-shadow:0 0 0 0 rgba(0,229,255,0)}}
@keyframes u17goldGlow{0%{filter:drop-shadow(0 0 0 rgba(251,191,36,0))}30%{filter:drop-shadow(0 0 14px rgba(251,191,36,.95))}100%{filter:drop-shadow(0 0 0 rgba(251,191,36,0))}}
/* barra do chefe */
#boss.u17bo{animation:u17bossOpen .45s ${E17} both}
#boss.u17bo #bossName,#boss.u17bo #bossTitle{animation:u17titleIn .3s .15s ${E17} both}
#boss.u17bnull{animation:u17glitch .2s steps(1) both}
#boss.u17bxer{animation:u17xer .5s ${E17} both}
@keyframes u17bossOpen{from{scale:.15 1;opacity:0}}
@keyframes u17titleIn{from{translate:0 8px;opacity:0}}
@keyframes u17glitch{0%{translate:-26px 0;filter:hue-rotate(90deg) contrast(2);clip-path:inset(0 0 55% 0)}33%{translate:18px 2px;filter:invert(1);clip-path:inset(40% 0 0 0)}66%{translate:-8px -2px;filter:hue-rotate(250deg) saturate(3);clip-path:inset(20% 0 30% 0)}100%{translate:0 0;filter:none;clip-path:none}}
@keyframes u17xer{0%{scale:1.12 1;opacity:0;filter:drop-shadow(0 0 22px rgba(255,30,40,1))}25%{scale:1;opacity:1}100%{filter:drop-shadow(0 0 0 rgba(255,30,40,0))}}
/* cutscenes */
#u17cap{position:absolute;left:50%;translate:-50% 0;width:min(920px,86vw);text-align:center;font:italic 400 clamp(15px,1.6vw,22px) Georgia,'Times New Roman',serif;color:#e9e4ff;letter-spacing:.04em;opacity:0;transition:opacity 1.1s ease;text-shadow:0 0 14px #000,0 0 2px #000;pointer-events:none;z-index:7}
#u17cap.top{top:calc(var(--lb) + 3.5vh)}#u17cap.mid{top:50%;translate:-50% -50%}#u17cap.bot{bottom:calc(var(--lb) + 4.5vh)}
#u17cap.gold{font:600 clamp(18px,2.3vw,31px) Georgia,serif;font-style:normal;color:#ffe7a3;letter-spacing:.07em;text-shadow:0 0 20px rgba(251,191,36,.75),0 0 3px #000}
#u17cap.on{opacity:1}
#u17term{position:absolute;left:50%;top:calc(var(--lb) + 2.5vh);translate:-50% 0;font:700 clamp(14px,1.5vw,20px) ui-monospace,Consolas,monospace;letter-spacing:.18em;color:#f5f3ff;text-shadow:0 0 10px #a855f7;pointer-events:none;z-index:7;display:none;animation:u17blink .5s steps(2) infinite}
#u17term.tr{color:#c4b5fd;animation:none}
@keyframes u17blink{50%{color:#a855f7;opacity:.55}}
#u17flash{position:absolute;inset:0;pointer-events:none;z-index:6;opacity:0;background:radial-gradient(circle,#fffdf2 0%,#ffe9a8 45%,#f6c35b 100%)}
#u17skip{position:absolute;right:28px;bottom:calc(var(--lb) + 16px);display:flex;align-items:center;gap:10px;font:600 11px ui-monospace,monospace;letter-spacing:.2em;color:rgba(233,228,255,.55);pointer-events:none;z-index:7;opacity:0;transition:opacity .4s}
#u17skip.on{opacity:1}#u17skip svg{width:22px;height:22px;rotate:-90deg}#u17skip circle{fill:none;stroke-width:3}
#u17obj{position:absolute;left:50%;top:84px;translate:-50% 0;padding:9px 18px;font:600 12px ui-monospace,monospace;letter-spacing:.14em;color:#fde68a;background:rgba(10,6,22,.72);border:1px solid rgba(251,191,36,.45);pointer-events:none;opacity:0;transition:opacity .8s,translate .8s ${E17};z-index:5;white-space:nowrap}
#u17obj.on{opacity:1;translate:-50% 6px}
`}));
const hud=$('hud');
hud.insertAdjacentHTML('beforeend','<div id="u17flash"></div><div id="u17cap"></div><div id="u17term"></div><div id="u17obj"></div><div id="u17skip"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,.18)"/><circle id="u17ring" cx="12" cy="12" r="9" stroke="#fbbf24" stroke-dasharray="56.5" stroke-dashoffset="56.5"/></svg><span id="u17skTx">SEGURE ESPAÇO · PULAR</span></div>');
function cap(txt,pos,gold){const c=$('u17cap');if(!txt){c.classList.remove('on');return;}c.className=pos||'mid';if(gold)c.classList.add('gold');c.textContent=txt;void c.offsetWidth;c.classList.add('on');}
function term(txt,tr){const t=$('u17term');if(!txt){t.style.display='none';return;}t.textContent=txt;t.classList.toggle('tr',!!tr);t.style.display='block';}
function gflash(op,dur,hold){const f=$('u17flash');f.style.transition='none';f.style.opacity=op;void f.offsetWidth;if(!hold){f.style.transition=`opacity ${dur}s ease-out`;f.style.opacity=0;}}
function gflashOut(dur){const f=$('u17flash');f.style.transition=`opacity ${dur}s ease-out`;f.style.opacity=0;}
function setGray(v,dur){const g=$('game');g.style.transition=`filter ${dur||0}s ease`;g.style.filter=v>0?`grayscale(${v}) brightness(${1-.18*v})`:'none';if(!v)setTimeout(()=>{if(!U17.pro)g.style.transition='';},(dur||0)*1000+50);}

// ---------- BLOCO 1: Título → cutscene ----------
const go0=$('goBtn').onclick;
$('goBtn').onclick=function(e){if(U17.going||this.disabled)return;U17.going=true;const b=this;
 // a trava do mouse precisa do gesto do clique (o resto acontece 1 s depois)
 if(typeof lockSupported!=='undefined'&&lockSupported){try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(_){}}
 b.style.position='relative';b.style.overflow='visible';const sw=document.createElement('i');sw.className='u17sw';const clip=document.createElement('span');clip.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';clip.appendChild(sw);b.appendChild(clip);b.classList.add('u17go');
 for(let i=0;i<14;i++){const s=document.createElement('i');s.className='u17sp';const a=Math.random()*Math.PI*2,d=30+Math.random()*60;s.style.cssText=`left:${50+Math.cos(a)*30}%;top:50%;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d*.6}px;animation-delay:${Math.random()*.08}s`;b.appendChild(s);}
 $('start').classList.add('u17leave');
 const v=document.createElement('div');v.id='u17veil';v.innerHTML='<b></b><i class="t"></i><i class="b"></i>';document.body.appendChild(v);const vg=v.querySelector('b');
 const t0=performance.now();(function vig(){const t=(performance.now()-t0)/1000;const k=clamp((t-.25)/.6,0,1),e=k*k*(3-2*k),r=lerp(130,-30,e);vg.style.background=`radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) ${r}%,#000 ${r+38}%)`;if(t<.86)requestAnimationFrame(vig);else vg.style.background='#000';})();
 setTimeout(()=>v.classList.add('close'),250);
 setTimeout(()=>{U17.fromTitle=true;$('start').classList.remove('u17leave');b.classList.remove('u17go');b.querySelectorAll('.u17sp').forEach(x=>x.remove());clip.remove();
  try{go0.call(b,e);}finally{U17.going=false;}
  vg.style.transition='opacity .5s ease';v.querySelectorAll('i').forEach(x=>x.style.transition='opacity .5s');requestAnimationFrame(()=>{vg.style.opacity=0;v.querySelectorAll('i').forEach(x=>x.style.opacity=0);});setTimeout(()=>v.remove(),560);},1050);};

// ---------- BLOCO 2: Pausa ----------
{const pc=$('pause').querySelector('.card'),h1=pc.querySelector('h1');if(h1){h1.textContent='PAUSADO';const o=document.createElement('i');o.className='u17orn';h1.after(o);}}
addEventListener('keydown',e=>{if(e.code==='KeyP')U17.pKey=true;},true);
{const sp=setPaused;setPaused=function(v){const byKey=U17.pKey;U17.pKey=false;
  if(v&&(U17.pro||U17.ini)&&!byKey)return;   // perder a trava do mouse (ESC de "pular") não pausa a cutscene
  const el=$('pause');
  if(!v&&paused&&!el.hidden){sp(false);if(paused)return;el.hidden=false;el.classList.add('u17out');setTimeout(()=>{el.classList.remove('u17out');if(!paused)el.hidden=true;},140);return;}
  el.classList.remove('u17out');sp(v);};}

// ---------- BLOCO 3: HUD e barras de chefe ----------
function hudIn(gold){hud.classList.remove('u17in','u17gold');$('weapons').querySelectorAll(':scope>*').forEach((w,i)=>w.style.animationDelay=(.06*i)+'s');void hud.offsetWidth;hud.classList.add('u17in');if(gold)hud.classList.add('u17gold');clearTimeout(U17.hudT);U17.hudT=setTimeout(()=>hud.classList.remove('u17in','u17gold'),1500);}
{const cu=cineUI;cineUI=function(on){const was=hud.classList.contains('cine');cu(on);if(was&&!on){hudIn(U17.goldNext);U17.goldNext=false;}};}
U_TICKS.push(dt=>{const r=$('flyFill')&&$('flyFill').closest('.row');if(!r)return;r.classList.add('u17fly');
 const idle=P.fly>=FLY_MAX-1e-3&&!P.flying&&P.onGround&&Math.hypot(P.vel.x,P.vel.z)<.5;U17.flyIdle=idle?U17.flyIdle+dt:0;r.classList.toggle('off',U17.flyIdle>1.2);});
new MutationObserver(()=>{const b=$('boss');if(b.hidden){U17.bossOn=false;return;}if(U17.bossOn)return;U17.bossOn=true;const id=G.boss&&G.boss.id||'';
 b.classList.remove('u17bo','u17bnull','u17bxer');void b.offsetWidth;b.classList.add(id==='null'?'u17bnull':id==='xeroc'?'u17bxer':'u17bo');setTimeout(()=>b.classList.remove('u17bo','u17bnull','u17bxer'),900);}).observe($('boss'),{attributes:true,attributeFilter:['hidden']});

// ---------- utilidades 3D ----------
const GT=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const bM=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,fog:false},o||{}));
const aM=(c,op)=>bM(c,{transparent:true,opacity:op===undefined?1:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const sM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.1,fog:false},o||{}));
const spr=(c,s,op)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color:c,transparent:true,opacity:op===undefined?1:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.scale.setScalar(s);return m;};
function pts(n,col,size,vc){const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));let c=null;if(vc){c=new Float32Array(n*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));}
 const m=new THREE.PointsMaterial({color:col,size,map:GT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,vertexColors:!!vc});const o=new THREE.Points(g,m);o.frustumCulled=false;
 return {o,p,c,v:new Float32Array(n*3),n,m,up(){g.attributes.position.needsUpdate=true;if(c)g.attributes.color.needsUpdate=true;}};}
function texGlyphs(w,h,col,rows,bg){return canvasTex(w,h,(x)=>{x.clearRect(0,0,w,h);if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h);}x.strokeStyle=col;x.lineWidth=2;for(let y=14;y<h;y+=rows){let px=10;x.beginPath();x.moveTo(px,y);while(px<w-12){const s=rnd(4,14);x.quadraticCurveTo(px+s/2,y+rnd(-5,5),px+s,y+rnd(-2,2));px+=s;if(Math.random()<.12)px+=rnd(6,14),x.moveTo(px,y);}x.stroke();}});}
function camKeys(K){return (k,t,O,L)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1]||a,f=x=>typeof x==='function'?x(t):x;
 const u=b===a?0:(b[3]||easeIO)(clamp((t-a[0])/Math.max(1e-3,b[0]-a[0]),0,1));O.lerpVectors(f(a[1]),f(b[1]),u);L.lerpVectors(f(a[2]),f(b[2]),u);};}
function disposeTree(o){o.traverse(c=>{if(c.geometry)c.geometry.dispose();const m=c.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>{if(x.map&&x.map!==GT)x.map.dispose();x.dispose();});});if(o.parent)o.parent.remove(o);}
// figura encapuzada (silhuetas: Vael-Nihil, a Divindade Sem Nome, o Arauto)
function hooded(o){o=o||{};const g=new THREE.Group(),m=sM(o.col||0x14111e,{roughness:.9,flatShading:true,emissive:new THREE.Color(o.em||0)}),dark=bM(0x000000);
 const h=o.seated?.55:1;const robe=new THREE.Mesh(new THREE.ConeGeometry(.46,1.5*h,12),m);robe.position.y=.75*h;g.add(robe);
 const sh=new THREE.Mesh(new THREE.SphereGeometry(.27,12,8),m);sh.scale.set(1.35,.7,.9);sh.position.y=1.42*h+(o.seated?.1:0);g.add(sh);
 const hd=new THREE.Group();hd.position.y=sh.position.y+.17;g.add(hd);const hood=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),m);hood.scale.set(1,1.2,1.05);hood.position.y=.1;hd.add(hood);
 const face=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),dark);face.position.set(0,.08,.1);face.scale.set(1,1.15,.6);hd.add(face);
 if(o.seated){const lap=new THREE.Mesh(new THREE.BoxGeometry(.7,.22,.75),m);lap.position.set(0,.2,.3);g.add(lap);}
 const arm=new THREE.Group();arm.position.set(-.34,sh.position.y,0);g.add(arm);const sl=new THREE.Mesh(new THREE.CylinderGeometry(.07,.12,.78,8),m);sl.position.y=-.38;arm.add(sl);
 const hand=new THREE.Object3D();hand.position.y=-.8;arm.add(hand);
 const arm2=arm.clone();arm2.position.x=.34;g.add(arm2);
 return {g,m,arm,arm2,hand,hd};}
function nullFig(){const g=new THREE.Group(),m=sM(0xdfe0e6,{roughness:.1,metalness:.55,emissive:new THREE.Color(.04,.04,.06)});
 const prof=[[0,0],[.16,.02],[.2,.5],[.24,.95],[.32,1.25],[.44,1.62],[.4,1.78],[.18,1.9],[.09,2],[0,2.02]].map(a=>new THREE.Vector2(a[0],a[1]));
 g.add(new THREE.Mesh(new THREE.LatheGeometry(prof,28),m));const nk=new THREE.Group();nk.position.y=2.0;g.add(nk);const hd=new THREE.Mesh(new THREE.SphereGeometry(.21,28,20),m);hd.scale.set(.85,1.15,.92);hd.position.y=.24;nk.add(hd);
 for(const s of [-1,1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.05,.08,1.25,12),m);a.position.set(s*.5,1.12,0);a.rotation.z=s*.12;g.add(a);}
 g.scale.setScalar(1.45);return {g,m,nk};}
function tree(){const g=new THREE.Group(),bark=sM(0x3b2b45,{roughness:.95,flatShading:true,emissive:new THREE.Color(.1,.03,.16)}),tips=[];
 const br=(p,dir,len,r,d)=>{const e=p.clone().addScaledVector(dir,len),c=new THREE.Mesh(new THREE.CylinderGeometry(r*.68,r,len,7),bark);c.position.copy(p).add(e).multiplyScalar(.5);c.quaternion.setFromUnitVectors(UP,dir);g.add(c);
  if(d===0){tips.push(e);return;}const n=d>2?2:3;for(let i=0;i<n;i++){const nd=dir.clone().add(new V3(rnd(-.85,.85),rnd(.15,.65),rnd(-.85,.85))).normalize();br(e,nd,len*rnd(.6,.76),r*.66,d-1);}};
 br(new V3(),UP.clone(),13,2.6,5);
 const L=pts(1800,0xffffff,.9,true),home=new Float32Array(1800*3),base=new Float32Array(1800*3);
 for(let i=0;i<1800;i++){const t=tips[i%tips.length];home[i*3]=t.x+rnd(-3,3);home[i*3+1]=t.y+rnd(-2,2.5);home[i*3+2]=t.z+rnd(-3,3);const c=new THREE.Color().setHSL(rnd(.74,.9),.75,rnd(.55,.75));base.set([c.r*1.4,c.g*1.4,c.b*1.4],i*3);}
 L.p.set(home);L.c.set(base);L.up();g.add(L.o);return {g,bark,L,home,base};}
function sealRings(n,r0,dr,col){const g=new THREE.Group(),R=[];for(let i=0;i<n;i++){const ring=new THREE.Group(),m=aM(col,.9);const t=new THREE.Mesh(new THREE.TorusGeometry(r0+i*dr,.18+i*.02,6,96),m);t.rotation.x=Math.PI/2;ring.add(t);
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2,tk=new THREE.Mesh(new THREE.BoxGeometry(.9,.12,.12),m);tk.position.set(Math.cos(a)*(r0+i*dr),0,Math.sin(a)*(r0+i*dr));tk.rotation.y=-a;ring.add(tk);}
  ring.userData.sp=(i%2?1:-1)*(.12+.03*i);g.add(ring);R.push(ring);}return {g,R};}
const crackTex=()=>canvasTex(256,256,(x)=>{x.clearRect(0,0,256,256);for(let k=0;k<7;k++){x.strokeStyle=k%2?'rgba(216,180,254,.95)':'rgba(255,255,255,.9)';x.lineWidth=k<2?5:2;x.beginPath();let px=128,py=128;x.moveTo(px,py);const a=k/7*Math.PI*2+rnd(-.3,.3);
  for(let s=0;s<9;s++){px+=Math.cos(a+rnd(-.7,.7))*rnd(8,18);py+=Math.sin(a+rnd(-.7,.7))*rnd(8,18);x.lineTo(px,py);}x.stroke();}
 for(let i=0;i<180;i++){const g=Math.random()*255|0;x.fillStyle=`rgba(${g},${g*.8|0},${g},${rnd(.2,.7)})`;const r=rnd(6,52),a=rnd(0,6.3);x.fillRect(128+Math.cos(a)*r,128+Math.sin(a)*r,rnd(2,6),rnd(2,6));}});
// áudio
const CH=(ns,dur,vol,type,att)=>{for(const n of ns){const f=mtof(n);tone(type||'triangle',f,f,dur,vol,null,null,att||.5);tone('sine',f*2.003,f*2.003,dur,vol*.4,null,null,att||.5);}};
const BELL=(f,vol)=>{[1,2.76,5.4,8.93].forEach((m,i)=>tone('sine',f*m,f*m,3.2/(i+1),vol/(i+1.3),null,null,.004));};
function morse(code,vol){const c=AU.ctx;if(!c)return;let t=c.currentTime+.05;for(const ch of code){if(ch==='.'){tone('sine',880,880,.08,vol,null,t);t+=.15;}else if(ch==='-'){tone('sine',880,880,.24,vol,null,t);t+=.31;}else if(ch===' ')t+=.18;else if(ch==='/')t+=.4;}}
const MORSE='-. .- -.. .- / .-. . ... - .-';

// ---------- palco do prólogo (longe da arena, dentro de uma cúpula própria) ----------
const STG=new V3(0,-2600,0),S=(x,y,z)=>STG.clone().add(new V3(x,y,z));
function buildStage(){const st={sets:{}},root=new THREE.Group();root.position.copy(STG);scene.add(root);st.root=root;
 st.enc=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{cT:{value:new THREE.Color(0,0,0)},cB:{value:new THREE.Color(0,0,0)},uS:{value:0},uM:{value:0},uT:{value:0}},
  vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 cT,cB;uniform float uS,uM,uT;varying vec3 vD;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=mix(cB,cT,smoothstep(-.35,.65,vD.y));vec2 q=floor(vec2(atan(vD.z,vD.x)*55.,vD.y*55.));float n=h(q+floor(uT*12.));float band=step(.45,h(vec2(q.y,floor(uT*7.))));c=mix(c,vec3(n*.9),uS*smoothstep(-.05,.45,vD.y)*(.3+.7*band));c=mix(c,vec3(dot(c,vec3(.299,.587,.114))),uM);gl_FragColor=vec4(c,1.);}'});
 const enc=new THREE.Mesh(new THREE.SphereGeometry(520,48,32),st.enc);enc.renderOrder=-10;enc.frustumCulled=false;root.add(enc);
 st.stars=pts(1600,0xffffff,2.2);for(let i=0;i<1600;i++){const v=new V3(rnd(-1,1),rnd(-.6,1),rnd(-1,1)).normalize().multiplyScalar(rnd(380,480));st.stars.p.set([v.x,v.y,v.z],i*3);}st.stars.m.sizeAttenuation=false;st.stars.m.opacity=0;st.stars.up();root.add(st.stars.o);
 const set=n=>{const g=new THREE.Group();g.visible=false;root.add(g);st.sets[n]=g;return g;};
 // cena 0: Vael-Nihil na borda da existência
 {const g=set(0);const cliff=new THREE.Mesh(new THREE.BoxGeometry(40,4,26),bM(0x050409));cliff.position.set(0,-2,-9);g.add(cliff);
  const V=hooded({seated:true,col:0x020203});V.m.color.setRGB(0,0,0);V.m.roughness=1;V.m.metalness=0;V.g.position.set(0,0,1.6);g.add(V.g);V.arm2.rotation.set(-1.1,0,-.25);st.vael=V;
  const quill=new THREE.Group();quill.position.set(0,-.86,.05);V.arm2.add(quill);const qm=new THREE.Mesh(new THREE.ConeGeometry(.025,.5,6),aM(C(2.4,2,1.2)));qm.rotation.x=Math.PI;qm.position.y=.2;quill.add(qm);const qs=spr(C(2,1.6,.8),.32);quill.add(qs);st.quill=quill;
  const tex=texGlyphs(128,1024,'rgba(90,55,20,.8)',16,'#e8d6a8');tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(1,6);
  const pg=new THREE.PlaneGeometry(1.1,44,1,80),pa=pg.attributes.position;for(let i=0;i<pa.count;i++){const s=(pa.getY(i)+22);const L=44-s;let y,z;if(L<2.6){z=1.9+L;y=.36;}else{const u=L-2.6;z=4.5+Math.sin(Math.min(u,3)/3*1.2)*.9+u*.04;y=.36-u;}pa.setXYZ(i,pa.getX(i),y,z);}pg.computeVertexNormals();
  const parch=new THREE.Mesh(pg,bM(C(.78,.64,.44),{map:tex,side:THREE.DoubleSide}));g.add(parch);st.parchTex=tex;
  st.star=spr(C(3,3,3.4),3.2);st.star.position.set(-26,-14,-60);g.add(st.star);
  st.falls=[-7,-11,8,12.5].map((x,i)=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(2.6,40),aM(C(.55,.5,1.3),.55));c.material.map=canvasTex(32,256,(q)=>{const g=q.createLinearGradient(0,0,32,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,32,256);});c.position.set(x,6,-9-i);g.add(c);return c;});
  const drop=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),aM(C(2.6,2.2,1.4)));drop.visible=false;g.add(drop);st.drop=drop;}
 // cena 1: água parada, os quatro reflexos e o astrolábio
 {const g=set(1);const w=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),bM(0x020308));w.rotation.x=-Math.PI/2;g.add(w);
  st.refl=[[C(3,2,.6),-7,-14],[C(1.1,1,1),5,-26],[C(.5,2.6,3.2),-2,-38],[C(2.8,2.8,3.2),9,-52]].map(([c,x,z])=>{const s=spr(c,5,.0);s.scale.set(3.2,9,1);s.position.set(x,-.2,z);g.add(s);return s;});
  const A=new THREE.Group();A.position.set(0,24,-46);g.add(A);st.astro=A;const gm=sM(0xd6a640,{metalness:.95,roughness:.25,emissive:new THREE.Color(.55,.38,.08)});
  st.astroR=[0,1,2,3].map(i=>{const r=new THREE.Mesh(new THREE.TorusGeometry(6+i*1.6,.16,8,90),gm);r.rotation.set(rnd(0,3),rnd(0,3),0);A.add(r);return r;});A.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.6,1),sM(0xfff1c8,{emissive:new THREE.Color(1.6,1.2,.5)})));
  const pt=texGlyphs(128,170,'rgba(255,236,190,.9)',13);st.pages=[];for(let i=0;i<12;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.9),aM(C(1.6,1.4,1),.85));p.material.map=pt;const a=i/12*Math.PI*2;p.position.set(Math.cos(a)*15,24+rnd(-5,5),-46+Math.sin(a)*9);p.rotation.y=-a+Math.PI/2;g.add(p);st.pages.push(p);}
  st.sparks=pts(500,C(2.6,1.8,.7),.5);for(let i=0;i<500;i++){st.sparks.p.set([rnd(-22,22),rnd(4,40),-46+rnd(-14,14)],i*3);st.sparks.v.set([rnd(-.4,.4),rnd(1.5,4),rnd(-.4,.4)],i*3);}st.sparks.up();g.add(st.sparks.o);
  st.mist=[];for(let i=0;i<10;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color:0x9aa0aa,transparent:true,opacity:0,depthWrite:false,fog:false}));m.scale.set(60,14,1);m.position.set(rnd(-50,50),rnd(1,8),-rnd(5,70));g.add(m);st.mist.push(m);}}
 // cena 2: Jardim Eterno, a árvore, a Divindade e o nascimento do Null Avatar
 {const g=set(2);st.groundM=sM(0x0f0c17,{roughness:1,metalness:0});const gr=new THREE.Mesh(new THREE.CircleGeometry(90,48),st.groundM);gr.rotation.x=-Math.PI/2;g.add(gr);
  st.tree=tree();st.tree.g.position.set(-4,0,-34);g.add(st.tree.g);
  st.pillar=new THREE.Mesh(new THREE.CylinderGeometry(4,4,120,24,1,true),aM(C(1.4,.8,2.2),.55));st.pillar.position.set(0,40,30);g.add(st.pillar);
  const D=hooded({col:0x07060c});D.g.scale.setScalar(3.4);D.g.position.set(0,0,-12);D.g.rotation.y=Math.PI;g.add(D.g);st.deity=D;
  st.nul=nullFig();st.nul.g.position.set(12,0,6);st.nul.g.rotation.y=-2.4;st.nul.g.visible=false;g.add(st.nul.g);
  st.shadow=new THREE.Mesh(new THREE.CircleGeometry(1,64),bM(0x050507,{transparent:true,opacity:.82,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));st.shadow.rotation.x=-Math.PI/2;st.shadow.position.set(12,.05,6);st.shadow.scale.setScalar(.01);g.add(st.shadow);
  st.conv=pts(700,C(1.6,1.6,1.8),.6);g.add(st.conv.o);st.conv.o.visible=false;
  st.wave=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),bM(0x8c8c92,{transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}));st.wave.position.copy(st.nul.g.position);st.wave.visible=false;g.add(st.wave);
  st.rift=new THREE.Mesh(new THREE.PlaneGeometry(3.4,9),aM(C(2.6,2.3,1.6)));st.rift.material.map=canvasTex(64,256,(x)=>{const gr=x.createLinearGradient(0,0,64,0);gr.addColorStop(0,'rgba(255,200,90,0)');gr.addColorStop(.42,'rgba(255,230,160,.9)');gr.addColorStop(.5,'#fff');gr.addColorStop(.58,'rgba(255,230,160,.9)');gr.addColorStop(1,'rgba(255,200,90,0)');x.fillStyle=gr;x.beginPath();x.moveTo(32,0);for(let y=0;y<=256;y+=16)x.lineTo(32+Math.sin(y/256*Math.PI)*28+rnd(-4,4),y);for(let y=256;y>=0;y-=16)x.lineTo(32-Math.sin(y/256*Math.PI)*28+rnd(-4,4),y);x.fill();});
  st.rift.position.set(0,4.6,-17);st.rift.scale.set(.02,.02,1);st.rift.rotation.y=0;g.add(st.rift);}
 // cenas 3-4: o vazio branco vira o Firmamento (pilares, altar, selos, guardiões, Arauto, forjas)
 {const g=set(3);const fl=new THREE.Mesh(new THREE.CircleGeometry(140,64),sM(0xf4efe6,{roughness:.25,metalness:.2}));fl.rotation.x=-Math.PI/2;g.add(fl);
  const marble=sM(0xf3eee4,{roughness:.35,metalness:.08}),gold=sM(0xd8a945,{metalness:.95,roughness:.25,emissive:new THREE.Color(.5,.34,.06)});st.pillars=[];
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=i%2?34:22,p=new THREE.Group();p.position.set(Math.cos(a)*r,-40,Math.sin(a)*r-8);const h=rnd(16,30);const c=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.5,h,14),marble);c.position.y=h/2;p.add(c);
   const cap=new THREE.Mesh(new THREE.TorusGeometry(1.6,.28,8,24),gold);cap.rotation.x=Math.PI/2;cap.position.y=h;p.add(cap);const base=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.3,1,14),gold);base.position.y=.5;p.add(base);p.userData={h,d:i*.32};g.add(p);st.pillars.push(p);}
  const alt=new THREE.Group();alt.position.set(0,-6,-6);const ab=new THREE.Mesh(new THREE.BoxGeometry(4,1.8,4),marble);ab.position.y=.9;alt.add(ab);const at=new THREE.Mesh(new THREE.BoxGeometry(4.4,.3,4.4),gold);at.position.y=1.9;alt.add(at);g.add(alt);st.altar=alt;
  const lance=new THREE.Group();const sh=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,5,8),gold);lance.add(sh);const tip=new THREE.Mesh(new THREE.ConeGeometry(.22,1.1,8),sM(0xfff3c4,{emissive:new THREE.Color(2.2,1.8,.9),metalness:.6,roughness:.2}));tip.position.y=3;lance.add(tip);lance.add(spr(C(2.6,2,.9),2.4));lance.children[2].position.y=3;
  lance.scale.setScalar(.001);g.add(lance);st.lance=lance;
  st.crack=new THREE.Mesh(new THREE.PlaneGeometry(60,60),aM(C(2,.9,2.8),0));st.crack.material.map=crackTex();st.crack.position.set(0,70,-70);g.add(st.crack);
  const SR=sealRings(7,8,4.2,C(2.4,1.7,.5));SR.g.position.set(0,58,-6);SR.g.scale.setScalar(.001);g.add(SR.g);st.seals=SR;
  st.guards=[];for(let i=0;i<7;i++){const a=i/7*Math.PI*2,c=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,1,12,1,true),aM(C(2.4,1.8,.6),.0));c.position.set(Math.cos(a)*28,0,Math.sin(a)*28-6);g.add(c);st.guards.push(c);}
  const H=hooded({col:0x1c2250,em:0x0b0f30});H.g.scale.setScalar(1.8);H.g.position.set(7,0,3);H.g.visible=false;g.add(H.g);st.herald=H;st.hRings=[0,1,2].map(i=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1.4+i*.35,.05,6,64,Math.PI*1.55),aM(C(1.2,1.8,2.8)));r.position.y=2.2;H.g.add(r);return r;});
  st.soul=spr(C(3,2.6,1.6),1.6);st.soul.visible=false;root.add(st.soul);
  st.forges=[[-70,C(2.8,1.6,.4)],[70,C(.5,2.4,3)]].map(([x,c])=>{const s=spr(c,0);s.position.set(x,2,-95);g.add(s);return {s,c,x};});}
 return st;}
function showSet(st,n){for(const k in st.sets)st.sets[k].visible=+k===n;}

// ---------- PRÓLOGO: A SINFONIA INTERROMPIDA ----------
function prologue(){if(!U17.root){U17.root=new THREE.Group();scene.add(U17.root);}const st=U17.stage=buildStage();try{window.U26&&U26.stage(st);}catch(e){console.warn('u26 stage',e);}U17.pro=true;U17.hidePlayer=true;U17.hold=0;placePlayer();setMusic(null);
 hud.classList.add('u17wide','u17snap');requestAnimationFrame(()=>requestAnimationFrame(()=>hud.classList.remove('u17snap')));$('u17skTx').textContent='SEGURE ESPAÇO · PULAR';$('u17skip').classList.add('on');
 const E=st.enc.uniforms,X=XEROC,xs={p:X.g.position.clone(),r:X.g.rotation.y,s:X.g.scale.x,by:X.baseY,op:X.op,pose:X.pose};U17.xs=xs;
 let scratch=0,ink=null,freeze=false,ticks=0,morseT=-1,leafFall=0,xer=false,nulT=-1;
 const vael=st.vael,D=st.deity,N=st.nul;
 const seq={blendIn:0,skip:false,clear:true,
  upd(dt,t){E.uT.value+=dt;if(xer)updateXeroc(dt);if(window.U26)try{U26.pupd(dt,t,st,xer);}catch(e){console.warn('u26 pupd',e);}
   st.seals.R.forEach(r=>r.rotation.y+=dt*r.userData.sp);st.hRings.forEach((r,i)=>{r.rotation.x+=dt*(.4+i*.2);r.rotation.y+=dt*(.3-i*.15);});},
  shots:[
  // CENA 0 — as margens do cosmos (0:00–0:12)
  {d:12,fov:38,on(){showSet(st,0);E.cT.value.setRGB(.004,.003,.012);E.cB.value.setRGB(0,0,0);noise(12,.035,'lowpass',260,180);},
   ev:[[1,()=>{fadeTo(0,1.6);}],[2.6,()=>cap('"Antes do princípio, ele já anotava o fim dos mundos..."','top')],[8.6,()=>{scratch=-1;}],
       [9.1,()=>{ink={t:0};st.drop.visible=true;st.drop.position.copy(st.quill.getWorldPosition(tmpA)).sub(STG);}],
       [10.2,()=>{tone('triangle',3300,2900,.6,.06);tone('sine',4200,3900,.5,.045);noise(.35,.06,'highpass',5000,9000);sfx('stinger');}],[11.2,()=>cap(null)]],
   upd(dt,t){st.stars.m.opacity=clamp((t-3)/5,0,1)*.85;st.star.material.opacity=.4+.6*Math.abs(Math.sin(t*2.1))*clamp(t-1,0,1);
    if(scratch>=0&&t>3){vael.arm2.rotation.x=-1.1+Math.sin(t*9)*.05;vael.arm2.rotation.z=-.25+Math.sin(t*5.3)*.06;st.parchTex.offset.y-=dt*.02;scratch-=dt;if(scratch<0&&scratch>-1){scratch=rnd(.06,.16);noise(.07,.03,'bandpass',rnd(3000,5200));}}
    if(ink){ink.t+=dt;st.drop.position.y-=dt*(1+ink.t*7);if(ink.t>1.1){st.drop.visible=false;ink=null;}}
    for(const x of [-7,-11,8,12.5])for(let q=0;q<2;q++)emit(STG.x+x+rnd(-1,1),STG.y+24,STG.z-10+rnd(-1.5,1.5),rnd(-.2,.2),rnd(-9,-6),0,C(1.4,1.2,2.4),rnd(.2,.45),4.5,-1,0);},
   cam:camKeys([[0,S(-2,1.4,9),S(-8,-1,-40)],[3,S(-2,1.4,9),S(-8,-1,-40)],[8,S(4.2,2.1,7.6),S(0,.7,0)],[12,S(2.4,1.5,4.6),S(0,.7,1.4)]])},
  // CENA 1 — o eco interrompido (0:12–0:35)
  {d:23,fov:44,on(){cap(null);showSet(st,1);E.cT.value.setRGB(.01,.012,.03);E.cB.value.setRGB(.002,.002,.006);st.stars.m.opacity=.7;
    [[50,57,62,65],[48,55,60,64],[46,53,58,62],[45,52,57,61]].forEach((c,i)=>setTimeout(()=>{if(U17.pro&&!freeze)CH(c,2.9,.018+i*.011,'sawtooth',.9);},4000+i*2600));
    for(let i=0;i<8;i++)setTimeout(()=>{if(U17.pro&&!freeze)tone('sine',72,58,.5,.05+i*.008);},9000+i*800);},
   ev:[[15.6,()=>{freeze=true;tone('sawtooth',2200,90,.16,.14);tone('square',3100,2500,.04,.08);noise(.12,.12,'highpass',3000,6000);
       st.refl.forEach(s=>s.material.opacity=0);setGray(1,1.4);st.mist.forEach(m=>m.material.opacity=0);}],
       [17.2,()=>{for(let i=0;i<6;i++)setTimeout(()=>{if(U17.pro)tone('sine',1500-i*60,900,.09,.03);},i*1100+rnd(0,300));}],
       [18.4,()=>cap('"O último acorde jamais foi tocado."','mid')],[22.2,()=>cap(null)]],
   upd(dt,t){if(!freeze){st.refl.forEach((s,i)=>s.material.opacity=clamp((t-1-i*.6)/1.5,0,1)*(.55+.45*Math.sin(t*(2+i)+i*2)));st.astroR.forEach((r,i)=>{r.rotation.x+=dt*(.2+i*.08);r.rotation.y+=dt*(.15-i*.05);});
     st.pages.forEach((p,i)=>p.position.y+=Math.sin(t*.8+i)*dt*.4);const sp=st.sparks;for(let i=0;i<sp.n;i++){sp.p[i*3+1]+=sp.v[i*3+1]*dt;sp.p[i*3]+=sp.v[i*3]*dt;if(sp.p[i*3+1]>44)sp.p[i*3+1]=4;}sp.up();}
    else st.mist.forEach((m,i)=>m.material.opacity=Math.min(.45,m.material.opacity+dt*.12));},
   cam:camKeys([[0,S(0,1.3,64),S(0,1,-60)],[8,S(0,1.1,22),S(0,2,-60)],[15.6,S(0,15,-6),S(0,24,-46)],[23,S(1.5,16,-8),S(0,23,-46)]])},
  // CENA 2 — o colapso e a mutação do Nulo (0:35–0:58)
  {d:23,fov:48,on(){showSet(st,2);setGray(0,.01);E.cT.value.setRGB(.16,.09,.26);E.cB.value.setRGB(.05,.03,.08);E.uS.value=0;E.uM.value=0;st.stars.m.opacity=.5;gflash(.7,1.8);sfx('whoosh',2);},
   ev:[[3,()=>{noise(14,.03,'bandpass',900,300);}],[9,()=>{N.g.visible=false;st.conv.o.visible=true;const c=st.conv;for(let i=0;i<c.n;i++){const v=new V3(rnd(-1,1),rnd(.2,1),rnd(-1,1)).normalize().multiplyScalar(rnd(60,140));c.p.set([v.x+12,v.y,v.z+6],i*3);}c.up();}],
       [13,()=>{N.g.visible=true;N.g.scale.setScalar(.01);st.conv.o.visible=false;sfx('rumble',1.4);tone('sine',90,40,1.2,.08);}],
       [15.5,()=>{N.nk.rotation.z=-.42;tone('square',1400,1400,.025,.06);tone('square',260,240,.04,.07);}],
       [16,()=>{morseT=0;term(MORSE);morse(MORSE,.05);}],[19.6,()=>{term('[NADA RESTA]',true);setTimeout(()=>{if(U17.pro&&U17.stage===st)term(MORSE);},400);}],[22.6,()=>term(null)]],
   upd(dt,t){st.pillar.material.opacity=Math.max(0,.55-t*.2);st.pillar.scale.x=st.pillar.scale.z=1+t*.4;
    E.uS.value=clamp((t-3)/9,0,1);E.uM.value=clamp((t-16)/6,0,1)*.9;st.stars.m.opacity=.5*(1-E.uS.value);
    if(t>9){ticks+=dt;if(ticks>1/12){ticks=0;if(Math.random()<.7)tone('square',rnd(80,2600),rnd(80,2600),.05,.012);}}
    if(t>9&&t<13){const c=st.conv,k=clamp((t-9)/4,0,1);for(let i=0;i<c.n;i++){c.p[i*3]=lerp(c.p[i*3],12,dt*(1+k*4));c.p[i*3+1]=lerp(c.p[i*3+1],2.2,dt*(1+k*4));c.p[i*3+2]=lerp(c.p[i*3+2],6,dt*(1+k*4));}c.up();}
    if(t>13&&t<14.5)N.g.scale.setScalar(1.45*easeO(clamp((t-13)/1.2,0,1)));
    if(t>16){const R=lerp(.01,48,easeIO(clamp((t-16)/7,0,1)));st.shadow.scale.setScalar(R);const L=st.tree.L,tp=st.tree.g.position;
     for(let i=0;i<1800;i++){const x=L.p[i*3]+tp.x,z=L.p[i*3+2]+tp.z;const d=Math.hypot(x-12,z-6);if(d<R){const g=(L.c[i*3]+L.c[i*3+1]+L.c[i*3+2])/3;L.c[i*3]=lerp(L.c[i*3],g*.6,dt*2);L.c[i*3+1]=lerp(L.c[i*3+1],g*.6,dt*2);L.c[i*3+2]=lerp(L.c[i*3+2],g*.6,dt*2);if(Math.random()<.004)L.v[i*3+1]=-rnd(1,3);}
      if(L.v[i*3+1]<0&&L.p[i*3+1]>.2)L.p[i*3+1]+=L.v[i*3+1]*dt;}L.up();st.groundM.color.lerp(new THREE.Color(0x141416),dt*.25);st.tree.bark.emissive.multiplyScalar(1-dt*.3);}},
   cam:camKeys([[0,S(0,6,44),S(0,6,-20)],[2.6,S(0,6,21),S(0,8,-20)],[3.2,S(-22,8,22),S(0,10,-18)],[8.5,S(-18,7,18),S(0,12,-18)],[9.5,S(28,5,24),S(12,3,6)],[14.6,S(24,4.5,18),S(12,2.6,6)],[15,S(15,3.9,11.5),S(12,3.2,6)],[17.4,S(15,3.9,11.6),S(12,3.2,6)],[23,S(0,28,40),S(6,0,-4)]])},
  // CENA 3 — a fuga e a criação do Firmamento (0:58–1:22)
  {d:24,fov:46,on(){st.wave.visible=true;st.wave.scale.setScalar(8);X.g.visible=false;},
   ev:[       [3,()=>{const hp=D.hd.getWorldPosition(new V3());gflash(.85,.9);D.g.visible=false;
        X.g.position.copy(D.g.getWorldPosition(new V3()));X.g.rotation.y=0;X.g.scale.setScalar(1.6);X.baseY=X.g.position.y;X.pose='idle';X.frozen=false;setXOp(X,1);xer=true;
        dfDebris(hp,26,C(2.8,2.2,.8),{geo:'oct',speed:12,grav:6,s0:.1,s1:.35,life:1.6,op:.95});ringFx(hp,C(2.8,2.2,.8),9,.7,true);
        [2600,3100,3900].forEach((f,i)=>tone('sine',f,f*1.002,1.4,.05/(i+1),null,null,.003));BELL(880,.05);}],
       [4.2,()=>{st.soul.visible=true;st.soul.position.set(-4,9,-34);}],
       [5.8,()=>{X.g.rotation.y=Math.PI;sfx('rift');tone('sawtooth',90,180,1,.05);}],
       [9.2,()=>{gflash(1,0,true);sfx('whoosh',2.4);}],
       [9.6,()=>{showSet(st,3);st.wave.visible=false;xer=true;X.g.position.copy(S(0,0,2));X.baseY=X.g.position.y;X.g.rotation.y=0;setXOp(X,1);E.cT.value.setRGB(1.25,1.18,1.05);E.cB.value.setRGB(1.6,1.5,1.3);E.uS.value=0;E.uM.value=0;st.stars.m.opacity=0;setGray(0,.01);gflashOut(1.1);}],
       [10.6,()=>{CH([62,66,69,74],4.2,.03,'sine',1.4);}],[11,()=>{sfx('portal');ringFx(S(0,4,2),C(2.8,2.4,1.4),26,1.6,false);}],[13.6,()=>CH([59,66,71,74],4.2,.034,'sine',1.4)],
       [12.6,()=>cap('"Se aquele mundo foi silenciado... o que restou de sua luz viverá para sempre."','bot',true)],[16.6,()=>CH([64,67,71,76],4.2,.038,'sine',1.4)],
       [17.2,()=>{st.lance.scale.setScalar(.001);st.lanceOn=true;tone('sine',1760,1760,1.6,.04,null,null,.2);}],[19.6,()=>CH([62,66,69,74,78],5,.042,'sine',1.2)],[21.6,()=>cap(null)]],
   upd(dt,t){if(t<9.3){st.wave.scale.setScalar(lerp(8,23,clamp(t/9.3,0,1)));E.uS.value=1;}
    if(t>1&&t<3){D.arm.rotation.x=-2.2*easeO(clamp((t-1)/1.2,0,1));}
    if(st.soul.visible&&t<6){const k=clamp((t-4.2)/1.4,0,1);const hp=X.g.position.clone().sub(STG).add(new V3(-.9,2.7,1.2));st.soul.position.lerpVectors(new V3(-4,9,-34),hp,easeIO(k));if(k>=1&&t>5.7)st.soul.visible=false;}
    if(t>5.8&&t<9.2){const k=easeO(clamp((t-5.8)/1.2,0,1));st.rift.scale.set(k,k,1);st.rift.material.opacity=.8+.2*Math.sin(t*30);if(t>7.3){X.g.position.z-=dt*2.4;setXOp(X,Math.max(.05,1-(t-7.3)/1.8));}}
    if(t>11){st.pillars.forEach(p=>{const k=easeO(clamp((t-11-p.userData.d)/3,0,1));p.position.y=lerp(-40,0,k);});st.altar.position.y=lerp(-6,0,easeO(clamp((t-12)/3,0,1)));if(Math.random()<.6)emit(STG.x+rnd(-30,30),STG.y+rnd(0,3),STG.z+rnd(-30,20),0,rnd(2,6),0,C(2.8,2.2,1),.5,2.4,-1,0);}
    if(st.lanceOn){const fr=X.model&&X.model.fR?X.model.fR.getWorldPosition(new V3()):X.g.position.clone().add(new V3(-1.4,3,0));st.lance.position.copy(fr).sub(STG).add(new V3(0,-1.1,.2));st.lance.scale.setScalar(Math.min(1,st.lance.scale.x+dt*.7));}},
   cam:camKeys([[0,S(5,4.2,-3),S(0,4,-12)],[3,S(2.2,5.6,-7),S(0,5.4,-12)],[5.5,S(7,4.5,0),S(0,4,-16)],[9.3,S(4,4.5,-6),S(0,4.4,-17)],[9.6,S(0,5,18),S(0,5,2)],[17,S(0,15,44),S(0,6,0)],[24,S(5,6,12),S(0,5,1)]])},
  // CENA 4 — os sete selos, o Arauto e as forjas (1:22–1:40)
  {d:18,fov:48,on(){st.crack.material.opacity=0;},
   ev:[[.4,()=>{sfx('rumble',1.2);noise(3,.05,'bandpass',600,200);shake=.6;}],
       [3,()=>{st.lanceOn=false;st.drive={t:0,from:st.lance.position.clone()};}],
       [4,()=>{sfx('boom',1.3);tone('sine',220,218,3.2,.09,null,null,.003);tone('triangle',440,436,2.4,.05,null,null,.003);shake=1.2;ringFx(S(0,2.2,-6),C(2.8,2.2,.8),30,1.2,false);burst(S(0,2.4,-6),COL.gold,80,16,.8,1);}],
       ...[0,1,2,3,4,5,6].map(i=>[4.6+i*.7,()=>{BELL(330*Math.pow(2,-i/7),.06);ringFx(S(0,2,-6),C(2.6,2,.6),14+i*4,1.4,false);st.guards[i].userData.on=1;}]),
       [8,()=>cap('"Vigiem as fendas até que surja um guerreiro capaz de encerrar o que foi interrompido."','bot',true)],
       [10.2,()=>{st.soul.visible=true;st.soul.position.set(0,40,2);}],[12,()=>{st.herald.g.visible=true;st.herald.g.scale.setScalar(.01);tone('sine',660,990,1.2,.04,null,null,.3);}],
       [12.6,()=>{st.forgeOn=true;tone('triangle',1200,1150,.2,.04);setTimeout(()=>{if(U17.pro)tone('triangle',1500,1420,.2,.04);},500);}],[16.6,()=>cap(null)]],
   upd(dt,t){st.crack.material.opacity=Math.min(1,t*.6)*(.6+.4*Math.random());st.crack.scale.setScalar(1+Math.min(t,6)*.06);
    if(st.drive){st.drive.t+=dt;const k=easeI(clamp(st.drive.t/1,0,1));st.lance.position.lerpVectors(st.drive.from,new V3(0,4.4,-6),k);}
    if(t>4.6){st.seals.g.scale.setScalar(Math.min(1,st.seals.g.scale.x+dt*.22));st.seals.g.position.y=lerp(20,58,easeO(clamp((t-4.6)/5,0,1)));}
    st.guards.forEach(g=>{if(g.userData.on){g.material.opacity=Math.min(.75,g.material.opacity+dt*1.5);g.scale.y=Math.min(60,g.scale.y+dt*90);g.position.y=g.scale.y/2;}});
    if(st.soul.visible&&t<12.2){const k=clamp((t-10.2)/1.6,0,1);st.soul.position.lerpVectors(new V3(0,40,2),new V3(7,2.4,3),easeIO(k));if(k>=1)st.soul.visible=false;}
    if(st.herald.g.visible)st.herald.g.scale.setScalar(Math.min(1.8,st.herald.g.scale.x+dt*1.2));
    if(st.forgeOn)st.forges.forEach(f=>{f.s.scale.setScalar(Math.min(9,f.s.scale.x+dt*6));if(Math.random()<.8)emit(STG.x+f.x+rnd(-1,1),STG.y+2,STG.z-95,rnd(-3,3),rnd(4,9),rnd(-3,3),f.c,.4,1.2,6,0);});},
   cam:camKeys([[0,S(5,2,16),S(0,14,-16)],[2.8,S(4,2.4,12),S(0,12,-14)],[3,S(3.4,3.4,2),S(0,2.6,-6)],[5,S(3.4,3.4,2),S(0,2.6,-6)],[5.2,S(0,8,32)],[9.8,S(0,30,48),S(0,48,-6)],[10,S(13,4,15),S(7,2.6,3)],[14,S(12,3.6,13),S(7,2.8,3)],[14.2,S(0,12,40),S(0,4,-40)],[18,S(0,10,30),S(0,6,-60)]].map(k=>k.length===3?k:[k[0],k[1],S(0,8,-6)]))},
  // CENA 5 — mergulho até a plataforma (1:40–1:45)
  {d:5,fov:62,on(){gflash(.9,.6);showSet(st,-1);st.root.visible=false;xer=false;setXOp(X,0);X.g.scale.setScalar(1);U17.arena=arenaSeals();
    const b=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1,10,1,true),aM(C(3,2.6,1.6),.95));b.frustumCulled=false;U17.root.add(b);U17.beam=b;
    for(let i=0;i<9;i++){const c=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color:C(1.5,1.2,.6),transparent:true,opacity:.55,depthWrite:false,fog:false}));c.scale.set(rnd(60,110),rnd(24,40),1);c.position.set(rnd(-40,40),PLAT_Y+rnd(110,230),38+rnd(-40,40));U17.root.add(c);}
    CH([62,66,69,74],1.2,.03,'sine',.05);sfx('whoosh',2.2);},
   ev:[[4.45,()=>{gflash(1,0,true);}],[4.62,()=>{proEnd(false);}]],
   upd(dt,t){if(!U17.beam)return;const top=PLAT_Y+300,y=lerp(top,PLAT_Y,easeI(clamp(t/4.4,0,1)));U17.beam.position.set(0,(top+y)/2,38);U17.beam.scale.set(1,Math.max(.1,top-y),1);},
   cam(k,t,O,L){const y=lerp(PLAT_Y+300,PLAT_Y,easeI(clamp(t/4.4,0,1)));O.set(0,y+8+18*(1-k),38+14+16*(1-k));L.set(0,y-6,38);}}],
  onEnd(){proEnd(false);}};
 playCine(seq);}
function arenaSeals(){const o={};const SR=sealRings(7,14,8,C(2.4,1.7,.5));SR.g.position.set(0,PLAT_Y+260,0);U17.root.add(SR.g);o.seals=SR;
 const f=new THREE.Mesh(new THREE.PlaneGeometry(34,34),aM(C(2,.9,2.8),.9));f.material.map=crackTex();f.position.set(0,PLAT_Y+259,0);f.rotation.x=Math.PI/2;U17.root.add(f);o.fis=f;return o;}
function proEnd(skip){if(!U17.pro)return;U17.pro=false;const st=U17.stage,X=XEROC,xs=U17.xs;cap(null);term(null);setGray(0,.01);
 if(st){disposeTree(st.root);U17.stage=null;}
 X.g.scale.setScalar(xs.s);X.g.position.copy(xs.p);X.g.rotation.y=xs.r;X.baseY=xs.by;X.pose=xs.pose;setXOp(X,xs.op);
 if(U17.beam){disposeTree(U17.beam);U17.beam=null;}
 initial(true,skip);}

// ---------- CUTSCENE INICIAL: O DESPERTAR NO FIRMAMENTO ----------
function initial(fromPro,skipped){U17.ini=true;U17.iniDone=false;U17.hold=0;U17.hidePlayer=true;placePlayer();restorePlayer();arenaRestore&&arenaRestore();setMusic('calm');
 hud.classList.add('u17wide');if(!fromPro){hud.classList.add('u17snap');requestAnimationFrame(()=>requestAnimationFrame(()=>hud.classList.remove('u17snap')));}
 $('u17skTx').textContent='SEGURE ESPAÇO · PULAR';$('u17skip').classList.add('on');
 if(!U17.root){U17.root=new THREE.Group();scene.add(U17.root);}if(!U17.arena)U17.arena=arenaSeals();const A=U17.arena;
 const SP=v3(0,PLAT_Y,38),her0=HER.base.clone(),herStop=v3(0,PLAT_Y+1.5,31.4),hp=new V3().copy(her0);U17.her=hp;
 const deco=[];const decal=new THREE.Mesh(new THREE.PlaneGeometry(9,9),aM(C(2.2,1.7,.6),0));decal.material.map=canvasTex(512,512,(x)=>{x.translate(256,256);x.strokeStyle='#ffe3a0';x.lineWidth=5;
  for(const r of [240,200,120])x.beginPath(),x.arc(0,0,r,0,Math.PI*2),x.stroke();x.lineWidth=3;x.beginPath();for(let i=0;i<=7;i++){const a=i*Math.PI*6/7-Math.PI/2;x[i?'lineTo':'moveTo'](Math.cos(a)*200,Math.sin(a)*200);}x.stroke();
  for(let i=0;i<28;i++){x.save();x.rotate(i/28*Math.PI*2);x.fillStyle='#ffe3a0';x.fillRect(-3,-232,6,i%4?14:26);x.restore();}});
 decal.rotation.x=-Math.PI/2;decal.position.set(SP.x,PLAT_Y+.08,SP.z);U17.root.add(decal);deco.push(decal);
 const diag=[new THREE.IcosahedronGeometry(1.1,0),new THREE.OctahedronGeometry(.9,0),new THREE.TorusGeometry(1,.02,4,6),new THREE.TetrahedronGeometry(.8,0)].map((g,i)=>{const m=new THREE.Mesh(g,bM(C(.5,2.4,3),{wireframe:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));const a=i/4*Math.PI*2;m.position.set(VEX.pos.x+Math.cos(a)*2.4,VEX.pos.y+3+i*.3,VEX.pos.z+Math.sin(a)*2.4);U17.root.add(m);deco.push(m);return m;});
 const ray=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1,8,1,true),aM(C(2.6,2.3,1.4),0));U17.root.add(ray);deco.push(ray);U17.ideco=deco;
 const chest=()=>typeof uChest==='function'?uChest().clone():P.pos.clone().add(v3(0,1.3,0));
 const behind=(t)=>{const a=-.35;return v3(SP.x+Math.sin(a)*4.2,PLAT_Y+2.6,SP.z+Math.cos(a)*4.2);};
 const seq={blendIn:0,blendOut:.8,skip:false,clear:true,
  upd(dt,t){A.seals.R.forEach(r=>r.rotation.y+=dt*r.userData.sp);if(window.U26)try{U26.iupd(dt,t,SP);}catch(e){console.warn('u26 iupd',e);}A.fis.material.opacity=.55+.45*Math.random()*Math.min(1,.4+Math.abs(Math.sin(t*1.3)));diag.forEach((m,i)=>{m.rotation.x+=dt*(.4+i*.1);m.rotation.y+=dt*.6;});},
  shots:[
  // CENA 1 — a centelha toca o mármore (0:00–0:12)
  {d:12,fov:44,on(){if(fromPro){gflashOut(skipped?.25:.5);fadeTo(0,.01);}else fadeTo(0,skipped?.25:1.4);U17.kneel=1;
    for(let i=0;i<7;i++)setTimeout(()=>{if(U17.ini)[74,78,81,86].forEach((n,j)=>tone('triangle',mtof(n-(i%3)*2),mtof(n-(i%3)*2),1.6,.025,null,(AU.ctx?AU.ctx.currentTime:0)+j*.11,.004));},600+i*1600);noise(12,.025,'lowpass',500,300);},
   ev:[[1.1,()=>{U17.hidePlayer=false;burst(SP.clone().add(v3(0,1,0)),COL.gold,90,9,.9,1);ringFx(SP.clone().add(v3(0,.2,0)),C(2.6,2,.8),6,.9,false);sfx('portal');}]],
   upd(dt,t){decal.material.opacity=Math.min(.85,t*.5);decal.rotation.z+=dt*.05;
    for(let i=0;i<3;i++)emit(SP.x+rnd(-7,7),PLAT_Y+rnd(4,10),SP.z+rnd(-7,7),rnd(-.4,.4),rnd(-1.4,-.6),rnd(-.4,.4),Math.random()<.5?C(2.6,2,.9):C(2.4,1.3,1.8),rnd(.15,.35),3.2,-.2,.3);},
   cam:camKeys([[0,v3(-6,PLAT_Y+.55,46),v3(0,PLAT_Y+.9,38)],[12,v3(-4.2,PLAT_Y+.7,43.6),v3(0,PLAT_Y+1,38)]])},
  // CENA 2 — o santuário e a cicatriz no céu (0:12–0:26)
  {d:14,fov:50,ev:[[10.5,()=>{BELL(55,.12);noise(1.6,.05,'bandpass',800,200);shake=.8;}],[12.5,()=>{BELL(49,.12);noise(1.6,.05,'bandpass',800,200);shake=.9;}]],
   upd(dt,t){U17.kneel=Math.max(0,1-easeIO(clamp(t/2.6,0,1)));if(t>10.4&&t<13.8&&Math.random()<.7)PYLONS.forEach(p=>emit(p.position.x+rnd(-1.5,1.5),p.position.y+rnd(-2,2),p.position.z+rnd(-1.5,1.5),0,-2,0,C(2,1.7,1.1),.25,2.4,-4,0));},
   cam(k,t,O,L){const u=easeIO(clamp(t/9,0,1)),a=lerp(-.6,-.6+Math.PI,u),R=lerp(6,12,u);O.set(SP.x+Math.sin(a)*R,PLAT_Y+lerp(1.6,4.6,u),SP.z+Math.cos(a)*R);
    const z=easeIO(clamp((t-9)/2.6,0,1));L.set(SP.x,PLAT_Y+1.5,SP.z).lerp(tmpA.set(0,PLAT_Y+260,0),z);}},
  // CENA 3 — os três guias (0:26–0:44)
  {d:18,fov:42,ev:[[3.6,()=>{tone('triangle',1250,1180,.3,.05);burst(KAE.pos.clone().add(v3(0,1.2,0)),COL.gold,40,8,.6,.6);}],[5.2,()=>{tone('triangle',1250,1180,.3,.05);burst(KAE.pos.clone().add(v3(0,1.2,0)),COL.gold,40,8,.6,.6);}],
       [8.6,()=>cineSub('ARAUTO DO VAZIO','A luz de Xeroc ainda sustenta estes pilares... mas os Selos não resistirão para sempre ao silêncio que pressiona o céu.')],
       [10.2,()=>{ray.userData.on=1;[1046,1318,1568].forEach((f,i)=>tone('sine',f,f,1.6,.03,null,(AU.ctx?AU.ctx.currentTime:0)+i*.12,.01));}],[11.6,()=>{const c=chest();burst(c,COL.gold,70,10,.7,.8);ringFx(c,C(2.8,2.2,1),3.5,.6,true);flash(.25,.5);}],
       [13.6,()=>cineSub('ARAUTO DO VAZIO','Tempere sua lâmina e sua alma, Viajante. Somente quem dominar os ecos deste Firmamento poderá encarar o Nulo.')]],
   upd(dt,t){if(t>7){const k=easeIO(clamp((t-7)/2.2,0,1));hp.lerpVectors(her0,herStop,k);}hp.y+=Math.sin(t*1.7)*.004;
    if(ray.userData.on){const a=hp.clone().add(v3(0,1.2,0)),b=chest(),d=b.clone().sub(a);ray.position.copy(a).addScaledVector(d,.5);ray.quaternion.setFromUnitVectors(UP,d.clone().normalize());ray.scale.set(1,d.length(),1);ray.material.opacity=t<12.6?.9:Math.max(0,ray.material.opacity-dt*1.5);}
    if(t>3.5&&t<7&&Math.random()<.5)emit(KAE.pos.x+rnd(-.6,.6),KAE.pos.y+1.2,KAE.pos.z+rnd(-.6,.6),rnd(-3,3),rnd(2,6),rnd(-3,3),C(2.8,1.8,.5),.2,.7,9,0);},
   cam:camKeys([[0,()=>VEX.pos.clone().add(v3(-5.2,2.4,-4)),()=>VEX.pos.clone().add(v3(0,2.4,0))],[3.4,()=>VEX.pos.clone().add(v3(-4.4,2.6,-3.4)),()=>VEX.pos.clone().add(v3(0,2.6,0))],
     [3.5,()=>KAE.pos.clone().add(v3(5.2,2.4,-4)),()=>KAE.pos.clone().add(v3(0,1.8,0))],[7,()=>KAE.pos.clone().add(v3(4.4,2.2,-3.4)),()=>KAE.pos.clone().add(v3(0,1.8,0))],
     [7.1,()=>v3(2.2,PLAT_Y+2.4,42.5),()=>hp.clone().add(v3(0,1.5,0))],[10.4,()=>v3(1.6,PLAT_Y+2.2,41.5),()=>hp.clone().add(v3(0,1.5,0))],[10.5,()=>hp.clone().add(v3(1.4,2,-3.6)),()=>v3(0,PLAT_Y+1.5,38)],[14,()=>hp.clone().add(v3(1.2,2.1,-3.2)),()=>v3(0,PLAT_Y+1.6,38)],[14.1,()=>v3(-3,PLAT_Y+2.2,43),()=>hp.clone().add(v3(0,1.6,0))],[18,()=>v3(-2.6,PLAT_Y+2.3,42.4),()=>hp.clone().add(v3(0,1.6,0))]])},
  // CENA 4 — transição para o gameplay (0:44–0:55)
  {d:11,fov:k=>lerp(44,75,clamp((k-.8)/.2,0,1)),on(){cineSub(null);U17.goldNext=true;},
   upd(dt,t){const k=easeIO(clamp(t/6,0,1));hp.lerpVectors(herStop,her0,k);if(t<7&&Math.random()<.9)emit(hp.x+rnd(-.4,.4),PLAT_Y+.12,hp.z+rnd(-.4,.4),0,.15,0,C(2.6,2,.7),.3,7,0,0);},
   cam:camKeys([[0,v3(-2,PLAT_Y+2.3,44),v3(0,PLAT_Y+1.2,24)],[11,behind,v3(0,PLAT_Y+2,20)]])}],
  onEnd(){iniEnd(false);}};
 playCine(seq);}
function iniEnd(skip){if(U17.iniDone)return;U17.iniDone=true;U17.ini=false;U17.kneel=0;U17.her=null;U17.hidePlayer=false;$('u17skip').classList.remove('on');cineSub(null);
 (U17.ideco||[]).forEach(disposeTree);U17.ideco=null;if(U17.arena){disposeTree(U17.arena.seals.g);disposeTree(U17.arena.fis);U17.arena=null;}
 if(U17.root){disposeTree(U17.root);U17.root=null;}
 if(CN.on){U17.goldNext=true;endCine();}   // pulo: endCine → onEnd → iniEnd (já encerrado, retorna)
 setTimeout(()=>{if(!U17.ini&&!U17.pro)hud.classList.remove('u17wide');},700);
 heraldOpen();if(skip)fadeTo(0,.25);
 const o=$('u17obj');o.textContent='[OBJETIVO: FALE COM O ARAUTO DO VAZIO PARA INICIAR SUA PRIMEIRA PROVAÇÃO]';setTimeout(()=>o.classList.add('on'),900);setTimeout(()=>o.classList.remove('on'),8500);}
// ---------- pular segurando ESPAÇO / ESC ----------
const HK=new Set();
addEventListener('keydown',e=>{if((U17.pro||U17.ini)&&(e.code==='Space'||e.code==='Escape')){HK.add(e.code);e.preventDefault();}},true);
addEventListener('keyup',e=>HK.delete(e.code),true);addEventListener('blur',()=>HK.clear());
let skipping=false;
U_TICKS.push(dt=>{const on=U17.pro||U17.ini,need=U17.pro?1.5:1;if(!on||skipping){U17.hold=0;}else U17.hold=HK.size?U17.hold+dt:Math.max(0,U17.hold-dt*3);
 $('u17ring').style.strokeDashoffset=56.5*(1-clamp(U17.hold/need,0,1));
 if(on&&!skipping&&U17.hold>=need){skipping=true;U17.hold=0;HK.clear();
  if(U17.pro){fadeTo(1,.3);setTimeout(()=>{skipping=false;if(U17.pro)proEnd(true);},320);}
  else{fadeTo(1,.25);setTimeout(()=>{skipping=false;if(U17.ini)iniEnd(true);},260);}}});

// ---------- pose de joelhos, jogador oculto e Arauto guiado (aplicados logo antes do render) ----------
{const rv=renderViews;renderViews=function(){const k=U17.kneel;let on=false;
 if(U17.hidePlayer&&(U17.pro||U17.ini))player.visible=false;
 let un=null;if(k>0&&player.visible){if(window.U26)un=U26.sit(k);else{on=true;player.position.y-=.62*k;player.rotation.x+=.2*k;head.rotation.x+=.5*k;}}
 if(U17.her&&HER.g){HER.g.visible=true;HER.g.position.copy(U17.her);}
 const r=rv.apply(this,arguments);
 if(on){player.position.y+=.62*k;player.rotation.x-=.2*k;head.rotation.x-=.5*k;}if(un)un();
 return r;};}

// ---------- entrada: o título passa pelo prólogo; recomeços de ciclo vão direto à cutscene inicial ----------
const oc0=openingCine;
openingCine=function(){try{if(U17.fromTitle){U17.fromTitle=false;prologue();}else initial(false,false);}catch(e){console.error('cutscene 17:',e);U17.pro=U17.ini=false;oc0();}};

// ---------- depuração (só com #u17t=p2:5 ou #u17t=i1:3 na URL): avança a cena sem renderizar e desenha um quadro ----------
{const m=/u17t=([pi])(\d+):([\d.]+)/.exec(location.hash);if(m){const want=m[1],sh=+m[2],at=+m[3];
 const iv=setInterval(()=>{if($('goBtn').disabled)return;clearInterval(iv);$('goBtn').onclick.call($('goBtn'),{});
  const j=setInterval(()=>{if(!CN.on)return;clearInterval(j);if(want==='i')proEnd(true);for(let i=0;i<sh;i++)nextShot();if(sh>0||want==='i')fade.style.opacity=0;
   CN.ff=true;let n=0;try{while(CN.on&&CN.st<at&&n<6000){cineFrame(1/30);for(let k=0;k<2;k++)updateParticles(1/60);n++;}}catch(e){document.title='ERR '+e.message;console.error(e);}CN.ff=false;
   $('fade').style.transition='none';$('u17flash').style.transition='none';$('u17cap').style.transition='none';
   const st=()=>{let e=document.getElementById('u17dbg');if(!e){e=document.createElement('pre');e.id='u17dbg';e.style.cssText='position:fixed;left:4px;top:4px;z-index:999999;color:#0f0;font:11px monospace;margin:0';document.body.appendChild(e);}e.textContent=`${want}${CN.i} t=${CN.st.toFixed(1)} n=${n} fade=${$('fade').style.opacity}`;};
   st();renderViews();[400,1200].forEach(ms=>setTimeout(()=>{st();renderViews();},ms));},50);},200);}}window.U17=U17;
}
