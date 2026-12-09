'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 32 — TROFÉUS, PETS, BARRA DE ADRENALINA NOVA e brilho das armas lendárias
//  · Eternidade: chamas roxas no quadro da arma (HUD) e na lâmina · Glaive do Firmamento: brilho divino dourado
//  · Barra de Adrenalina: fluxo ciano com linha de frente, "pronta" (moldura neon, pulsos, tremor), ignição
//    com clarão e pós-imagem do consumo, e quebra em estilhaços ao tomar dano enquanto carrega
//  · 8 troféus (10% por vitória, garantido na 1ª) e 8 pets (9%): Parede Rúnica (máx. 3 sintonizados, bônus no
//    fim do cálculo de status) e Pedestal de Invocação, ao lado de Kaelor. Pet ativo segue o jogador.
//  · Teste: ?trofeus=1 desbloqueia todos os troféus e pets
// =====================================================================
const TP_CFG={trophyChance:.10,petChance:.25,firstWinTrophy:true,maxAttuned:3,combatOpacity:.65,petScale:1.3,wall:v3(-18,PLAT_Y+.35,74),ped:v3(-6,PLAT_Y+.35,77)};
const TP=[
 {id:'aethelgard',tr:'Relógio Romano Dourado',bn:'+1,5% Vida Máxima',k:'hp',v:.015,it:'Mostrador Estilhaçado de Cronos',pet:'Filhote de Dragão-Relógio',hex:'#fbbf24'},
 {id:'vaelis',tr:'Visor Hexagonal Roxo Neon',bn:'−2% recarga do Dash',k:'dash',v:.02,it:'Núcleo de Telemetria Roxo',pet:'Mini-Mecha & Satélite V-00',hex:'#c084fc',ground:1},
 {id:'apeiron',tr:'Ponta Cristalina Violeta',bn:'+1,5% regeneração de Energia de voo',k:'energy',v:.015,it:'Lasca Gravitacional do Monólito',pet:'Mini-Obelisco Flutuante',hex:'#a78bfa'},
 {id:'aethelis',tr:'Gema Losangular Turquesa',bn:'+1,5% velocidade de ataque',k:'aspd',v:.015,it:'Escama de Ressonância Turquesa',pet:'Serpe Áurica em Miniatura',hex:'#2dd4bf'},
 {id:'xm99',tr:'Núcleo Prismático',bn:'+1,5% chance de crítico',k:'crit',v:.015,it:'Célula Exo-Prismática',pet:'Mini-Unidade Exo-99',hex:'#67e8f9'},
 {id:'devorador',tr:'Presa Dimensional Cristalina',bn:'+1,5% velocidade de movimento',k:'move',v:.015,it:'Fenda Engarrafada',pet:'Mini-Devorador',hex:'#e879f9'},
 {id:'null',tr:'Olho Único Violeta',bn:'+2% alcance de coleta',k:'pick',v:.02,it:'Estilhaço de Estática Nula',pet:'Espectro Nulo em Miniatura',hex:'#8b5cf6'},
 {id:'xeroc',tr:'Máscara Solar Dourada',bn:'+1% dano geral',k:'dmg',v:.01,it:'Máscara Solar em Miniatura',pet:'Querubim — Máscara de Xeroc',hex:'#fde047'},
 {id:'omega',tr:'Horizonte Encarnado',bn:'Troféu de exibição · superchefe secreto',k:'',v:0,it:'Selo Ômega: Horizonte Encarnado',pet:'Mini-Singularidade Ômega',hex:'#c084fc',secret:1}];
const TPS={tro:i=>LS.get('trofeu_'+i)==='1',pet:i=>LS.get('pet_'+i)==='1',att:(()=>{try{return JSON.parse(LS.get('trofeu_sint')||'[]').filter(i=>i>=0&&i<9);}catch(e){return [];}})(),act:(()=>{const v=parseInt(LS.get('pet_ativo'));return v>=0&&v<9?v:-1;})()};
if(new URLSearchParams(location.search).has('trofeus'))for(let i=0;i<9;i++){LS.set('trofeu_'+i,'1');LS.set('pet_'+i,'1');}
const tpSave=()=>{LS.set('trofeu_sint',JSON.stringify(TPS.att));LS.set('pet_ativo',String(TPS.act));};
const tpB=k=>{let s=0;for(const i of TPS.att)if(TPS.tro(i)&&TP[i].k===k)s+=TP[i].v;return s;};

// ---------- bônus dos troféus: última camada do cálculo de status ----------
{const sc=statsCalc;statsCalc=function(){sc.apply(this,arguments);const S=STATS;S.hp=Math.round(S.hp*(1+tpB('hp')));S.dashCd*=1-tpB('dash');S.run*=1+tpB('move');S.crit+=tpB('crit');S.dmg*=1+tpB('dmg');if(TPS.act===8&&TPS.pet(8))S.dashCd*=.9;};}
{const at=attack;attack=function(){const r=at.apply(this,arguments);const a=tpB('aspd');if(a&&P.atkCd>0)P.atkCd/=1+a;return r;};}
{const dt0=dropsTick;dropsTick=function(dt){const k=tpB('pick');if(k&&!P.dead&&!CN.on){const c=pChest(new V3()),R=9*(1+k);for(const d of DROPS.list)if(!d.mag&&d.age>.35&&d.p.distanceTo(c)<R)d.mag=true;}return dt0.apply(this,arguments);};}
let tpFly=0,tpFlyMax=FLY_MAX;
U_TICKS.push(function tpEnergy(){tpFlyMax=Math.max(tpFlyMax,P.fly);const k=tpB('energy')+(TPS.act===8&&TPS.pet(8)?.15:0);if(k&&P.fly>tpFly)P.fly=Math.min(tpFlyMax,P.fly+(P.fly-tpFly)*k);tpFly=P.fly;});

// =====================================================================
//  HUD: Eternidade (chamas roxas) e Glaive do Firmamento (brilho divino dourado)
// =====================================================================
uDoc(`
.u32fl{position:absolute;left:0;right:0;bottom:30%;height:150%;pointer-events:none;overflow:visible;z-index:-1}
.u32fl i{position:absolute;bottom:0;width:26%;height:70%;border-radius:50% 50% 35% 35%/70% 70% 30% 30%;background:radial-gradient(ellipse at 50% 85%,#f5d0fe 0,#c026d3 30%,#7c3aed 55%,rgba(76,29,149,0) 75%);filter:blur(2px);mix-blend-mode:screen;opacity:.9;transform-origin:50% 100%;animation:u32fl 1s ease-in infinite}
.u32fl i:nth-child(1){left:-4%;animation-delay:-.2s;animation-duration:.9s}.u32fl i:nth-child(2){left:16%;height:95%;animation-delay:-.55s}.u32fl i:nth-child(3){left:38%;height:110%;animation-delay:-.1s;animation-duration:1.15s}
.u32fl i:nth-child(4){left:60%;height:90%;animation-delay:-.75s}.u32fl i:nth-child(5){left:80%;animation-delay:-.4s;animation-duration:.85s}.u32fl i:nth-child(6){left:28%;width:14%;height:60%;animation-delay:-.65s;background:radial-gradient(ellipse at 50% 85%,#fff 0,#e879f9 35%,rgba(124,58,237,0) 70%)}
@keyframes u32fl{0%{transform:translateY(25%) scale(.55,.4);opacity:0}25%{opacity:.95}70%{transform:translateY(-18%) scale(.9,1) skewX(6deg);opacity:.75}100%{transform:translateY(-45%) scale(.35,.75) skewX(-8deg);opacity:0}}
#w11{box-shadow:0 0 14px -2px #a855f7,inset 0 0 14px rgba(168,85,247,.55)!important;border-color:#a855f7!important}#w11.on{box-shadow:0 0 26px 0 #c026d3,inset 0 0 18px rgba(232,121,249,.6)!important}
.u32gd{position:absolute;inset:-9px;pointer-events:none;z-index:-1;background:conic-gradient(from 0deg,transparent 0 8%,rgba(253,224,71,.55) 10%,transparent 13% 33%,rgba(253,224,71,.45) 35%,transparent 38% 58%,rgba(253,224,71,.55) 60%,transparent 63% 83%,rgba(253,224,71,.45) 85%,transparent 88%);filter:blur(3px);-webkit-mask:radial-gradient(closest-side,transparent 55%,#000 75%,transparent 100%);mask:radial-gradient(closest-side,transparent 55%,#000 75%,transparent 100%);animation:u32rot 6s linear infinite}
.u32gd b{position:absolute;width:3px;height:3px;border-radius:50%;background:#fffbeb;box-shadow:0 0 6px 2px #fde047;animation:u32sp 1.8s ease-out infinite}
.u32gd b:nth-child(1){left:20%;top:30%}.u32gd b:nth-child(2){left:75%;top:20%;animation-delay:-.6s}.u32gd b:nth-child(3){left:55%;top:80%;animation-delay:-1.2s}
@keyframes u32rot{to{transform:rotate(360deg)}}@keyframes u32sp{0%{transform:translateY(4px) scale(.3);opacity:0}30%{opacity:1}100%{transform:translateY(-14px) scale(1);opacity:0}}
#w6{border-color:#fde047!important;box-shadow:0 0 16px -2px #fbbf24,0 0 30px -8px #fff7d6,inset 0 0 14px rgba(253,224,71,.45)!important;animation:u32gl 2.4s ease-in-out infinite}
@keyframes u32gl{50%{box-shadow:0 0 26px 2px #fde047,0 0 44px -6px #fffbeb,inset 0 0 20px rgba(253,224,71,.6)}}
`);
{const e=$('w11');if(e){e.style.isolation='isolate';e.insertAdjacentHTML('afterbegin','<span class="u32fl"><i></i><i></i><i></i><i></i><i></i><i></i></span>');}}
{const e=$('w6');if(e){e.style.isolation='isolate';e.insertAdjacentHTML('afterbegin','<span class="u32gd"><b></b><b></b><b></b></span>');}}
// as mesmas auras na arma em mãos
U_TICKS.push(function u32WeaponFx(){const W=WEAP[P.weapon];if(!W||!W.mesh||!W.mesh.visible||CN.on)return;const p=W.mesh.getWorldPosition(tmpA);
 if(P.weapon===11&&Math.random()<.8){const a=rnd(0,6.283),r=rnd(.1,.6);emit(p.x+Math.cos(a)*r,p.y+rnd(-.4,.8),p.z+Math.sin(a)*r,rnd(-.3,.3),rnd(1.5,3.5),rnd(-.3,.3),Math.random()<.6?C(2.2,.4,3):C(2.8,.9,2.6),rnd(.3,.6),.55,-1.5);}
 if(P.weapon===6&&Math.random()<.55){const a=rnd(0,6.283),r=rnd(.2,.9);emit(p.x+Math.cos(a)*r,p.y+rnd(-.2,1.2),p.z+Math.sin(a)*r,0,rnd(.6,1.6),0,Math.random()<.7?C(3,2.4,.8):C(3,3,2.4),rnd(.25,.5),.8,-.8);}});

// =====================================================================
//  BARRA DE ADRENALINA
// =====================================================================
uDoc(`
#stats .bar.adr i#adrFill{background:linear-gradient(90deg,#0e7490 0%,#22d3ee 25%,#a5f3fc 45%,#22d3ee 65%,#0891b2 85%,#22d3ee 100%);background-size:60px 100%;animation:u32flow var(--u32s,1.2s) linear infinite}
@keyframes u32flow{to{background-position:60px 0}}
#stats .bar.adr .u32gh{position:absolute;inset:0;transform-origin:left;background:rgba(103,232,249,.35);transform:scaleX(0)}
#stats .bar.adr .u32ed{position:absolute;top:-2px;bottom:-2px;width:3px;margin-left:-2px;background:#f0fdff;box-shadow:0 0 6px 2px #67e8f9,0 0 12px 3px #22d3ee;left:0}
.u32x{position:absolute;pointer-events:none;z-index:5}
.u32x s{position:absolute;width:3px;height:3px;background:#cffafe;box-shadow:0 0 4px #22d3ee;animation:u32spk .35s ease-out forwards}
@keyframes u32spk{to{transform:translate(var(--dx),var(--dy));opacity:0}}
.u32x u{position:absolute;height:9px;background:#22d3ee;box-shadow:0 0 6px #67e8f9;animation:u32fall .7s ease-in forwards}
@keyframes u32fall{to{transform:translate(var(--dx),34px) rotate(var(--r));opacity:0}}
.u32rdy{filter:drop-shadow(0 0 3px #22d3ee) drop-shadow(0 0 7px rgba(34,211,238,.7));animation:u32pul 1s ease-out infinite}
.u32rdy .bar.adr{animation:u32jit .07s steps(2) infinite}.u32rdy .bar.adr i#adrFill{background:#67e8f9;filter:brightness(1.35)}
@keyframes u32pul{0%{filter:drop-shadow(0 0 3px #22d3ee) drop-shadow(0 0 14px #22d3ee)}100%{filter:drop-shadow(0 0 3px #22d3ee) drop-shadow(0 0 4px rgba(34,211,238,.2))}}
@keyframes u32jit{0%{transform:translate(1px,0)}50%{transform:translate(-1px,1px)}100%{transform:translate(2px,-1px)}}
.u32on .bar.adr i#adrFill{background:linear-gradient(90deg,#a5f3fc,#ecfeff,#a5f3fc);background-size:40px 100%;animation:u32flow .35s linear infinite;filter:brightness(1.3)}
.u32ign{animation:u32ig .5s ease-out}@keyframes u32ig{0%{filter:brightness(3) drop-shadow(0 0 16px #ecfeff)}100%{filter:none}}
.u32brk{animation:u32sh .32s linear}@keyframes u32sh{0%,100%{transform:translateX(0)}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}
`);
let ADB={bar:document.querySelector('#stats .bar.adr'),row:null,gh:null,ed:null,ov:null,last:0,on:false,ghv:0,rdy:false};
if(ADB.bar){ADB.row=ADB.bar.parentElement;ADB.bar.insertAdjacentHTML('afterbegin','<b class="u32gh"></b>');ADB.bar.insertAdjacentHTML('beforeend','<b class="u32ed"></b>');ADB.gh=ADB.bar.querySelector('.u32gh');ADB.ed=ADB.bar.querySelector('.u32ed');ADB.row.style.position=ADB.row.style.position||'relative';ADB.ov=document.createElement('div');ADB.ov.className='u32x';ADB.row.appendChild(ADB.ov);}
function adbSpark(n,x,kind){if(!ADB.ov)return;const b=ADB.bar,ox=b.offsetLeft,oy=b.offsetTop;ADB.ov.style.left=ox+'px';ADB.ov.style.top=oy+'px';let h='';for(let k=0;k<n;k++){const px=kind==='frag'?rnd(0,x):x+rnd(-2,2);
  if(kind==='frag')h+=`<u style="left:${px|0}px;top:${rnd(0,3)|0}px;width:${rnd(4,10)|0}px;--dx:${rnd(-14,14)|0}px;--r:${rnd(-90,90)|0}deg"></u>`;
  else h+=`<s style="left:${px|0}px;top:${rnd(0,10)|0}px;--dx:${rnd(kind==='ign'?-40:-6,kind==='ign'?40:12)|0}px;--dy:${rnd(-16,16)|0}px"></s>`;}
 ADB.ov.insertAdjacentHTML('beforeend',h);setTimeout(()=>{if(ADB.ov.childElementCount>40)ADB.ov.innerHTML='';},800);}
U_TICKS.push(function u32Adr(dt){if(!ADB.bar)return;const a=clamp(P.adr/100,0,1),on=P.adrT>0,w=ADB.bar.clientWidth,ready=a>=1&&!on&&P.eraseT<=0;
 ADB.ed.style.left=(a*100)+'%';ADB.ed.style.opacity=a>.005&&a<.999&&!on?1:0;ADB.bar.style.setProperty('--u32s',(1.3-a*1.05).toFixed(2)+'s');
 if(!on&&a>.02&&a<1&&Math.random()<dt*(6+a*18))adbSpark(1,a*w,'edge');
 if(ready!==ADB.rdy){ADB.rdy=ready;ADB.row.classList.toggle('u32rdy',ready);}
 if(on&&!ADB.on){ADB.ghv=1;ADB.row.classList.remove('u32ign');void ADB.row.offsetWidth;ADB.row.classList.add('u32ign');adbSpark(18,w*.5,'ign');sfx('zap',.8);}
 ADB.on=on;ADB.row.classList.toggle('u32on',on);
 ADB.ghv=on?Math.max(a,ADB.ghv-dt*.35):a;ADB.gh.style.transform=`scaleX(${ADB.ghv})`;ADB.gh.style.opacity=on?1:0;
 // quebra de carga: a barra zerou por dano enquanto carregava
 if(!on&&ADB.last>.04&&a<=.001&&P.hurtT>0){adbSpark(Math.round(6+ADB.last*14),ADB.last*w,'frag');ADB.bar.classList.remove('u32brk');void ADB.bar.offsetWidth;ADB.bar.classList.add('u32brk');tone('square',900,200,.15,.05);}
 ADB.last=a;});

// ---------- BARRA DE RAIVA: os mesmos efeitos, em vermelho/laranja de brasa ----------
uDoc(`
#stats .bar.rage i#rageFill{background:linear-gradient(90deg,#7f1d1d 0%,#ef4444 25%,#fdba74 45%,#ef4444 65%,#b91c1c 85%,#ef4444 100%);background-size:60px 100%;animation:u32flow var(--u32s,1.2s) linear infinite}
#stats .bar.rage .u32gh{position:absolute;inset:0;transform-origin:left;background:rgba(252,165,165,.35);transform:scaleX(0)}
#stats .bar.rage .u32ed{position:absolute;top:-2px;bottom:-2px;width:3px;margin-left:-2px;background:#fff7ed;box-shadow:0 0 6px 2px #fb923c,0 0 12px 3px #ef4444;left:0}
.u32x.r s{background:#fed7aa;box-shadow:0 0 4px #ef4444}.u32x.r u{background:#ef4444;box-shadow:0 0 6px #fb923c}
.u32rdyR{animation:u32pulR 1s ease-out infinite}
.u32rdyR .bar.rage{animation:u32jit .07s steps(2) infinite}.u32rdyR .bar.rage i#rageFill{background:#f87171;filter:brightness(1.35)}
@keyframes u32pulR{0%{filter:drop-shadow(0 0 3px #ef4444) drop-shadow(0 0 14px #ef4444)}100%{filter:drop-shadow(0 0 3px #ef4444) drop-shadow(0 0 4px rgba(239,68,68,.2))}}
.u32onR .bar.rage i#rageFill{background:linear-gradient(90deg,#fdba74,#fff7ed,#fdba74);background-size:40px 100%;animation:u32flow .35s linear infinite;filter:brightness(1.3)}
.u32ignR{animation:u32igR .5s ease-out}@keyframes u32igR{0%{filter:brightness(3) drop-shadow(0 0 16px #fff7ed)}100%{filter:none}}
`);
const RGB={bar:document.querySelector('#stats .bar.rage'),row:null,gh:null,ed:null,ov:null,last:0,on:false,ghv:0,rdy:false};
if(RGB.bar){RGB.row=RGB.bar.parentElement;RGB.bar.insertAdjacentHTML('afterbegin','<b class="u32gh"></b>');RGB.bar.insertAdjacentHTML('beforeend','<b class="u32ed"></b>');RGB.gh=RGB.bar.querySelector('.u32gh');RGB.ed=RGB.bar.querySelector('.u32ed');RGB.row.style.position=RGB.row.style.position||'relative';RGB.ov=document.createElement('div');RGB.ov.className='u32x r';RGB.row.appendChild(RGB.ov);}
function rgbSpark(n,x,kind){const o=ADB;ADB=RGB;try{adbSpark(n,x,kind);}finally{ADB=o;}}
U_TICKS.push(function u32Rage(dt){const R=RGB;if(!R.bar)return;const a=clamp(P.rage/100,0,1),on=P.rageT>0,w=R.bar.clientWidth,ready=a>=1&&!on;
 R.ed.style.left=(a*100)+'%';R.ed.style.opacity=a>.005&&a<.999&&!on?1:0;R.bar.style.setProperty('--u32s',(1.3-a*1.05).toFixed(2)+'s');
 if(!on&&a>.02&&a<1&&Math.random()<dt*(6+a*18))rgbSpark(1,a*w,'edge');
 if(ready!==R.rdy){R.rdy=ready;R.row.classList.toggle('u32rdyR',ready);}
 if(on&&!R.on){R.ghv=1;R.row.classList.remove('u32ignR');void R.row.offsetWidth;R.row.classList.add('u32ignR');rgbSpark(18,w*.5,'ign');}
 R.on=on;R.row.classList.toggle('u32onR',on);
 R.ghv=on?Math.max(a,R.ghv-dt*.35):a;R.gh.style.transform=`scaleX(${R.ghv})`;R.gh.style.opacity=on?1:0;
 // a raiva perdeu carga sem estar ativa (ex.: Fome Cósmica do Devorador): estilhaços + tranco
 if(!on&&R.last-a>.2){rgbSpark(Math.round(6+(R.last-a)*14),R.last*w,'frag');R.bar.classList.remove('u32brk');void R.bar.offsetWidth;R.bar.classList.add('u32brk');}
 R.last=a;});

// =====================================================================
//  PARÊDE RÚNICA DE TROFÉUS + PEDESTAL DE PETS
// =====================================================================
const TPW={g:null,plates:[],ped:null};
const tpM=(c,e,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,emissive:e||0,metalness:.5,roughness:.5,flatShading:true},o||{}));
function tpRelic(i){const g=new THREE.Group(),gold=tpM(0xd4a72c,0x4a3000,{metalness:.9,roughness:.3}),B=(c,ei)=>new THREE.MeshBasicMaterial({color:c});
 switch(i){
  case 0:{g.add(meshR(new THREE.CylinderGeometry(.62,.62,.1,24),gold,0,0,0,Math.PI/2));g.add(mesh(new THREE.CircleGeometry(.5,24),tpM(0xfef3c7,0x5a4000),0,0,.06));for(let k=0;k<12;k++){const a=k*.5236;g.add(meshR(new THREE.BoxGeometry(.04,.12,.02),tpM(0x3b2a0a),Math.sin(a)*.42,Math.cos(a)*.42,.08,0,0,-a));}const h1=mesh(new THREE.BoxGeometry(.04,.3,.02),tpM(0x111111),0,.13,.1),h2=mesh(new THREE.BoxGeometry(.03,.4,.02),tpM(0x111111),0,.18,.11);g.add(h1,h2);g.userData.hands=[h1,h2];break;}
  case 1:{g.add(meshR(new THREE.CylinderGeometry(.55,.55,.14,6),tpM(0x2e1065,0x6d28d9,{emissiveIntensity:1.4}),0,0,0,Math.PI/2,0,0));g.add(mesh(new THREE.BoxGeometry(.6,.1,.05),B(C(2.8,.4,2.2)),0,0,.1));break;}
  case 2:{const c=new THREE.Mesh(new THREE.ConeGeometry(.35,1.1,6),tpM(0xc084fc,0x9333ea,{emissiveIntensity:1.6,transparent:true,opacity:.9}));c.rotation.x=Math.PI;g.add(c);break;}
  case 3:{const o=new THREE.Mesh(new THREE.OctahedronGeometry(.42,0),tpM(0x2dd4bf,0x0d9488,{emissiveIntensity:1.6}));o.scale.set(.8,1.3,.4);g.add(o);g.add(meshR(new THREE.TorusGeometry(.55,.05,4,4),gold,0,0,0,0,0,Math.PI/4));break;}
  case 4:{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,0),tpM(0xffffff,0xffffff,{emissiveIntensity:1.2}));g.add(m);g.userData.prism=m;break;}
  case 5:{const f=new THREE.Mesh(new THREE.ConeGeometry(.22,1.1,5),tpM(0xe0f2fe,0x7c3aed,{emissiveIntensity:1,transparent:true,opacity:.9}));f.rotation.z=.4;g.add(f);break;}
  case 6:{g.add(mesh(new THREE.SphereGeometry(.4,14,10),tpM(0x020106)));g.add(mesh(new THREE.SphereGeometry(.17,12,8),B(C(2,.6,3.2)),0,0,.3));for(let k=0;k<8;k++){const a=k*.785;g.add(meshR(new THREE.ConeGeometry(.06,.35,4),tpM(0x09090b),Math.cos(a)*.48,Math.sin(a)*.48,0,0,0,a-Math.PI/2));}break;}
  case 7:{const m=new THREE.Mesh(new THREE.ConeGeometry(.5,1.1,4,1),gold);m.rotation.set(Math.PI,Math.PI/4,0);m.scale.z=.35;g.add(m);g.add(mesh(new THREE.OctahedronGeometry(.14,0),B(C(3,2.4,.6)),0,.15,.2));break;}
  case 8:{g.add(mesh(new THREE.SphereGeometry(.3,16,12),new THREE.MeshBasicMaterial({color:0x000000})));const d=meshR(new THREE.TorusGeometry(.5,.07,6,32),B(C(3,2.2,.6)),0,0,0,1.25,0,0);g.add(d);g.userData.disk=d;
   for(let k=0;k<6;k++)g.add(meshR(new THREE.TorusGeometry(.42,.025,4,12,2.2),tpM(0x2a1640,0x6d28d9,{emissiveIntensity:1.2}),0,-.25+k*.1,0,0,k*.5,0));break;}}
 return g;}
(function(){const g=new THREE.Group();TPW.g=g;scene.add(g);g.position.copy(TP_CFG.wall);g.rotation.y=Math.atan2(-g.position.x,-g.position.z);
 const stone=tpM(0x1e1b2e,0x0c0a18,{roughness:.85}),gold=tpM(0xc08a2a,0x3a2400,{metalness:.9,roughness:.35}),rune=new THREE.MeshBasicMaterial({color:C(1.6,1.1,.3)});
 g.add(mesh(new THREE.BoxGeometry(12.4,6.4,.7),stone,0,3.4,0));g.add(mesh(new THREE.BoxGeometry(12.8,.4,1),gold,0,6.7,0),mesh(new THREE.BoxGeometry(12.8,.4,1),gold,0,.2,0));
 for(let k=0;k<14;k++)g.add(mesh(new THREE.BoxGeometry(.08,.3,.02),rune,-6+k*.92,6.25,.37));
 for(let i=0;i<9;i++){const col=i%4,row=i<4?1:0,p=new THREE.Group();if(i<8)p.position.set(-4.5+col*3,1.85+row*3,.38);else p.position.set(0,8.4,.38);g.add(p);
  const plate=mesh(new THREE.BoxGeometry(2.5,2.5,.12),tpM(0x2a2540,0x110d22)),frame=new THREE.Mesh(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.6,2.6,.16)),new THREE.LineBasicMaterial({color:0x6b5b2a}));p.add(plate,frame);
  const relic=tpRelic(i);relic.position.z=.35;p.add(relic);const q=mesh(new THREE.BoxGeometry(.35,.55,.04),new THREE.MeshBasicMaterial({color:0x3f3a55}),0,0,.1);p.add(q);
  TPW.plates.push({p,relic,frame,lock:q});}
 const lb=new THREE.Sprite(new THREE.SpriteMaterial({map:uTextTex('TROFÉUS','#fde047'),transparent:true,depthWrite:false}));lb.scale.set(3,.75,1);lb.position.y=10.2;g.add(lb);
 // pedestal de invocação
 const pd=new THREE.Group();TPW.ped=pd;scene.add(pd);pd.position.copy(TP_CFG.ped);
 const cr=tpM(0x67e8f9,0x0891b2,{emissiveIntensity:.9,transparent:true,opacity:.85,roughness:.1});pd.add(mesh(new THREE.CylinderGeometry(1.1,1.4,.5,8),stone,0,.25,0),mesh(new THREE.CylinderGeometry(.5,.8,1.3,8),stone,0,1.15,0),mesh(new THREE.CylinderGeometry(.95,.6,.2,8),gold,0,1.9,0));
 const cs=new THREE.Mesh(new THREE.OctahedronGeometry(.45,0),cr);cs.position.y=2.6;pd.add(cs);pd.userData.cs=cs;const ring=new THREE.Mesh(new THREE.TorusGeometry(.75,.04,6,32),new THREE.MeshBasicMaterial({color:C(.6,2.2,2.8)}));ring.rotation.x=Math.PI/2;ring.position.y=2.6;pd.add(ring);pd.userData.ring=ring;
 const l2=new THREE.Sprite(new THREE.SpriteMaterial({map:uTextTex('PETS','#67e8f9'),transparent:true,depthWrite:false}));l2.scale.set(2,.5,1);l2.position.y=3.8;pd.add(l2);enableShadows(g);enableShadows(pd);})();
U_TICKS.push(function tpWall(dt){const show=!isBossFightActive()&&!voidMode&&!MEM.inside&&!END.phase&&!(window.XA&&XA.on);TPW.g.visible=TPW.ped.visible=show;if(!show){if(TPU.open)tpClose();return;}const t=clock.elapsedTime;
 TPW.plates.forEach((s,i)=>{const own=TPS.tro(i),att=own&&TPS.att.includes(i);s.relic.visible=own;s.lock.visible=!own;s.relic.rotation.y=Math.sin(t*.8+i)*.35;
  s.frame.material.color.setHex(att?0xfde047:own?0x8a7a3a:0x3b3550);if(att){s.frame.material.color.multiplyScalar(.7+.3*Math.sin(t*5));if(Math.random()<dt*10){const w=s.p.localToWorld(v3(rnd(-1.1,1.1),-1.2,.4));emit(w.x,w.y,w.z,0,rnd(1,2.2),0,C(3,2.3,.6),.35,1.1);}}
  const u=s.relic.userData;if(u.hands){u.hands[0].rotation.z-=dt*.4;u.hands[1].rotation.z-=dt*2;}if(u.prism)u.prism.material.emissive.setHSL((t*.25+i)%1,1,.5);});
 const cs=TPW.ped.userData.cs;cs.rotation.y+=dt*1.2;cs.position.y=2.6+Math.sin(t*2)*.12;TPW.ped.userData.ring.rotation.z+=dt*.8;
 if(TPU.open){P.inv=Math.max(P.inv,.2);for(const k in keys)keys[k]=false;const q=TPU.kind==='wall'?TP_CFG.wall:TPU.kind==='rem'?HER.base:TP_CFG.ped;if(CN.on||P.dead||P.pos.distanceTo(q)>10)tpClose();}});
{const hn=heraldNear;heraldNear=function(){const r=hn();if(r)return r;if(isBossFightActive()||voidMode||END.phase)return null;
 if(Math.hypot(P.pos.x-TP_CFG.wall.x,P.pos.z-TP_CFG.wall.z)<6&&Math.abs(P.pos.y-TP_CFG.wall.y)<3.5)return {tp:'wall',label:'Parede Rúnica · sintonizar troféus'};
 if(Math.hypot(P.pos.x-TP_CFG.ped.x,P.pos.z-TP_CFG.ped.z)<4&&Math.abs(P.pos.y-TP_CFG.ped.y)<3.5)return {tp:'ped',label:'Pedestal de Invocação · pets'};return null;};}
{const mi=memInteract;memInteract=function(){if(TPU.open){tpClose();return;}const n=MEM.near;if(!MEM.dlg&&!MEM.busy&&n&&n.tp)return tpOpen(n.tp);return mi();};}

// ---------- painel ----------
const TPU={open:false,kind:''};
document.body.insertAdjacentHTML('beforeend','<div id="tpPanel" hidden><div class="shBox"><div class="shHead"><div class="shWho"><b id="tpTitle"></b><span id="tpSub"></span></div></div><div id="tpList"></div><div class="shFoot"><span id="tpFoot"></span><span><kbd>E</kbd> / <kbd>Esc</kbd> fechar</span></div></div></div>');
uDoc('#tpPanel{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,2,14,.55);pointer-events:auto;user-select:none}#tpPanel[hidden]{display:none}#tpList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#tpPanel .shItem{grid-template-columns:38px 1fr auto}#tpPanel .tpIc{width:36px;height:36px;border:2px solid var(--ic);display:grid;place-items:center;font:900 16px/1 system-ui;color:var(--ic);background:radial-gradient(circle,rgba(255,255,255,.08),transparent)}#tpPanel .lk .tpIc{filter:grayscale(1) brightness(.4)}#tpPanel .on{outline:2px solid #fde047;box-shadow:0 0 16px -4px #fde047}#tpPanel .ap .tpIc{animation:tpBob 1.2s ease-in-out infinite}@keyframes tpBob{50%{transform:translateY(-3px) rotate(6deg)}}#tpPanel .dis{grid-column:1/-1;justify-self:center}');
const TPI=['⌚','⬢','▼','◆','✦','⟆','◉','☼','●'];
function tpRender(){if(!TPU.open)return;if(TPU.kind==='rem')return remRender();const W=TPU.kind==='wall';$('tpTitle').textContent=W?'PAREDE RÚNICA DE TROFÉUS':'PEDESTAL DE INVOCAÇÃO';$('tpSub').textContent=W?'Sintonize até '+TP_CFG.maxAttuned+' troféus · bônus aplicados no fim do cálculo de status':'Equipe um pet desbloqueado para acompanhar você';
 $('tpFoot').textContent=W?'Sintonizados: '+TPS.att.filter(i=>TPS.tro(i)).length+'/'+TP_CFG.maxAttuned:'Pet ativo: '+(TPS.act>=0?TP[TPS.act].pet:'nenhum');
 let h=TP.map((T,i)=>{const own=W?TPS.tro(i):TPS.pet(i),on=W?TPS.att.includes(i)&&own:TPS.act===i;
  const name=own?(W?T.tr:T.pet):'???',sub=own?(W?T.bn:T.it):(i===8?'Derrote a SINGULARIDADE_ÔMEGA · ela só aparece a quem viu os 3 finais, tem os 8 troféus e os 8 pets e empunha a Eternidade: vá à borda do mapa e encare o buraco negro':'Vença '+(i<7?GNAMES[i]:'Xeroc')+(W?' (10%, garantido na 1ª vitória)':' (25% por vitória)'));
  return `<div class="shItem ${own?'':'lk'} ${on?'on':''} ${own&&!W?'ap':''}" style="--ic:${T.hex}"><div class="tpIc">${own?TPI[i]:'?'}</div><div class="shTx"><b>${name}</b><small>${sub}</small></div><button data-tp="${i}" ${own?'':'disabled'}>${W?(on?'SINTONIZADO':'INATIVO'):(on?'ATIVO':'EQUIPAR')}</button></div>`;}).join('');
 if(!W)h+=`<button class="dis" data-tp="-1" ${TPS.act<0?'disabled':''}>DISPENSAR PET</button>`;$('tpList').innerHTML=h;}
function tpOpen(kind){TPU.open=true;TPU.kind=kind;memClose();mouseL=mouseR=false;for(const k in keys)keys[k]=false;$('tpPanel').hidden=false;tpRender();sfx('chime');if(locked)document.exitPointerLock();}
function tpClose(){if(!TPU.open)return;TPU.open=false;$('tpPanel').hidden=true;sfx('tick');if(started&&lockSupported&&!lockFailed&&!locked){SHOP.relockT=performance.now();try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(e){}}}
{const sp=setPaused;setPaused=function(v){if(v&&TPU.open)return;sp(v);};}
$('tpPanel').addEventListener('click',e=>{if(e.target.id==='tpPanel'){tpClose();return;}const b=e.target.closest('button');if(!b||b.disabled)return;if(TPU.kind==='rem')return remPick(b.dataset.rm);const i=+b.dataset.tp;
 if(TPU.kind==='wall'){const k=TPS.att.indexOf(i);if(k>=0){TPS.att.splice(k,1);sfx('tick');}else{if(TPS.att.filter(j=>TPS.tro(j)).length>=TP_CFG.maxAttuned){toast('MÁXIMO DE 3 TROFÉUS SINTONIZADOS',1.2);sfx('glitch');return;}TPS.att.push(i);sfx('chime');const s=TPW.plates[i];burst(s.p.getWorldPosition(new V3()),COL.gold,30,8,.5,.7);}}
 else{TPS.act=i;petSpawn(i);sfx(i<0?'tick':'portal');}tpSave();tpRender();});
addEventListener('keydown',e=>{if(!TPU.open)return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat&&(e.code==='KeyE'||e.code==='Escape'))tpClose();},true);

// =====================================================================
//  DROPS NA MORTE DOS CHEFES
// =====================================================================
const TPQ=[];const TP_IDX={aethelgard:0,vaelis:1,apeiron:2,aethelis:3,xm99:4,devorador:5,null:6,xeroc:7};
{const bd=bossDeath;bossDeath=function(B){const i=B?TP_IDX[B.id]:undefined,was=B&&B.dying;const r=bd.apply(this,arguments);
 if(i!==undefined&&!was){const first=LS.get('vitoria_'+i)!=='1';LS.set('vitoria_'+i,'1');const tro=!TPS.tro(i)&&(first&&TP_CFG.firstWinTrophy||Math.random()<TP_CFG.trophyChance),pet=!TPS.pet(i)&&Math.random()<TP_CFG.petChance;if(tro||pet)TPQ.push({i,tro,pet,w:0});}return r;};}
const TPD=[];
U_TICKS.push(function tpDrops(dt){if(TPQ.length&&!CN.on&&!isBossFightActive()){const q=TPQ[0];q.w+=dt;if(q.w>1.2){TPQ.shift();const f=fwdFlat(),base=P.pos.clone().addScaledVector(f,4);
   if(q.tro)tpDrop(q.i,'tro',base.clone().add(v3(-f.z*1.5,0,f.x*1.5)));if(q.pet)tpDrop(q.i,'pet',base.clone().add(v3(f.z*1.5,0,-f.x*1.5)));}}
 for(let k=TPD.length-1;k>=0;k--){const d=TPD[k];d.t+=dt;d.m.rotation.y+=dt*2;d.m.position.y=d.y+Math.sin(d.t*3)*.25;if(Math.random()<dt*20)emit(d.m.position.x+rnd(-.4,.4),PLAT_Y+.3,d.m.position.z+rnd(-.4,.4),0,rnd(4,9),0,d.col[Math.random()*d.col.length|0],.5,1.2);
  if((!P.dead&&P.pos.distanceTo(d.m.position)<2.6)||d.t>25){uKill(d.m);TPD.splice(k,1);const T=TP[d.i];burst(d.m.position,d.col[0],40,10,.6,.8);sfx('chime');
   if(d.k==='tro'){LS.set('trofeu_'+d.i,'1');toast('TROFÉU OBTIDO: '+T.tr.toUpperCase()+'<small>'+T.bn+' · sintonize na Parede Rúnica</small>',3);}
   else{LS.set('pet_'+d.i,'1');toast('Pet Desbloqueado: '+T.pet+'<small>'+T.it+' · equipe no Pedestal de Invocação</small>',3);}}}});
function tpDrop(i,k,p){p.y=getGround(p.x,p.z,p.y+2)+1.3;const tro=k==='tro',col=tro?[C(3,2.3,.6)]:[C(.4,2.4,3),C(2.8,.4,2.2)];
 const g=new THREE.Group();if(tro){const r=tpRelic(i);r.scale.setScalar(.8);g.add(r);}else{const c=new THREE.Mesh(new THREE.OctahedronGeometry(.35,0),new THREE.MeshBasicMaterial({color:col[i%2]}));c.scale.y=1.5;g.add(c);g.add(meshR(new THREE.TorusGeometry(.5,.04,6,24),new THREE.MeshBasicMaterial({color:col[(i+1)%2]}),0,0,0,Math.PI/2));}
 g.add(glowSprite(col[0],2.4));g.position.copy(p);scene.add(g);col.forEach((c,j)=>dfColumn(v3(p.x+j*.3,PLAT_Y,p.z),c,.9,40,3));sfx('stinger');TPD.push({i,k,m:g,y:p.y,t:0,col});}

// =====================================================================
//  PET ATIVO
// =====================================================================
const PETX={ok:false,ap:null,dv:null};if(window.MeshoptDecoder)MeshoptDecoder.ready.then(()=>{PETX.ok=true;if(PET.i===2||PET.i===5)PET.i=-99;}).catch(()=>{});
const PET={g:null,i:-1,mats:[],pos:new V3(),vel:new V3(),idleT:0,t:0,parts:{},seg:[],trail:0,dashW:0,atkW:0};
function petMat(c,e,ei,o){const m=new THREE.MeshStandardMaterial(Object.assign({color:c,emissive:e||0,emissiveIntensity:ei||1,metalness:.5,roughness:.4,flatShading:true,transparent:true},o||{}));if(o&&o.opacity)m.userData.o=o.opacity;PET.mats.push(m);return m;}
function petBasic(c){const m=new THREE.MeshBasicMaterial({color:c,transparent:true});PET.mats.push(m);return m;}
// modelos .glb convertidos (pet-vaelis-model.js / pet-xm99-model.js): partes separadas com pivô (ombro, quadril, base da cabeça)
const pb64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return u;};
function petGlb(M,h,y0,tint,ov){const root=new THREE.Group(),S={};root.scale.setScalar(h);root.position.y=y0;
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.45,roughness:.45,flatShading:true,transparent:true,emissive:tint,emissiveIntensity:.35});PET.mats.push(mat);
 for(const pt of M.parts){const pv=(ov&&ov[pt.name])||pt.pv,q=new Int16Array(pb64(pt.p).buffer),n=pt.n,pos=new Float32Array(n*3);
  for(let k=0;k<n;k++){pos[k*3]=q[k*3]/20000-pv[0];pos[k*3+1]=q[k*3+1]/20000-pv[1];pos[k*3+2]=q[k*3+2]/20000-pv[2];}
  const ib=pb64(pt.i),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(pb64(pt.c),3,true));
  geo.setIndex(new THREE.BufferAttribute(pt.big?new Uint32Array(ib.buffer):new Uint16Array(ib.buffer),1));geo.computeVertexNormals();
  const piv=new THREE.Group();piv.position.set(pv[0],pv[1],pv[2]);piv.userData.p0=piv.position.clone();piv.add(new THREE.Mesh(geo,mat));root.add(piv);S[pt.name]=piv;}
 return {root,S};}
function petBuild(i){const g=new THREE.Group(),Q=PET.parts={};PET.mats=[];PET.seg=[];
 if(i===1&&window.PET_VAELIS_MODEL){const m=petGlb(PET_VAELIS_MODEL,.95,0,0x3b0764);g.add(m.root);Q.S=m.S;Q.glb=1;
  Q.thr=mesh(new THREE.ConeGeometry(.08,.22,6),petBasic(C(1.6,.5,3)),0,.02,-.05);Q.thr.rotation.x=Math.PI;g.add(Q.thr);
  Q.orbs=[0,1,2].map(k=>{const o=mesh(new THREE.SphereGeometry(.045,8,6),petBasic(C(2.6,.6,3)));g.add(o);return o;});g.scale.setScalar(1);return g;}
 if(i===4&&window.PET_XM_MODEL){const m=petGlb(PET_XM_MODEL,.85,-.5,0x0b2530,{armL:[-.2,.7,0],armR:[.2,.7,0]});g.add(m.root);Q.S=m.S;Q.glb=1;
  Q.core=mesh(new THREE.OctahedronGeometry(.05,0),petMat(0xffffff,0xffffff,1.5),0,.05,.14);g.add(Q.core);g.scale.setScalar(1);return g;}
 if(i===0&&window.PET_AETHELGARD_MODEL){const m=petGlb(PET_AETHELGARD_MODEL,.85,-.45,0x4a3000);g.add(m.root);Q.S=m.S;Q.glb=1;return g;}
 if(i===3&&window.PET_AETHELIS_MODEL){const m=petGlb(PET_AETHELIS_MODEL,.85,-.45,0x0d4a44);g.add(m.root);Q.S=m.S;Q.glb=1;return g;}
 // Apeiron e Devorador: miniaturas dos próprios modelos dos chefes (malhas meshopt)
 if(i===2&&PETX.ok&&window.APEIRON_MODEL){const M=APEIRON_MODEL;if(!PETX.ap){PETX.ap=mpDecode(M,M.parts[0],1/(2*M.hs[1]));}const mt=mpMaterial(M,{emissiveIntensity:1.8,side:THREE.DoubleSide,transparent:true});PET.mats.push(mt);
  const ob=new THREE.Group();ob.add(new THREE.Mesh(PETX.ap,mt));ob.scale.setScalar(.62);g.add(ob);Q.rocks=[0,1,2,3,4].map(k=>{const r=mesh(new THREE.DodecahedronGeometry(.045+k*.007,0),petMat(0x4b4a5a,0x6d28d9,.8));g.add(r);return r;});Q.glb=1;return g;}
 if(i===5&&PETX.ok&&window.DEVORADOR_MODEL){const M=DEVORADOR_MODEL,pt=n=>M.parts.find(p=>p.name===n),mt=mpMaterial(M,{emissiveIntensity:1.2,color:C(1.9,1.9,1.9),side:THREE.DoubleSide,transparent:true});PET.mats.push(mt);
  if(!PETX.dv){const norm=(geos,L)=>{const b=new THREE.Box3();geos.forEach(q=>{q.computeBoundingBox();b.union(q.boundingBox);});const c=b.getCenter(new V3()),s=b.getSize(new V3()),k=L/Math.max(s.x,s.y,s.z);geos.forEach(q=>{q.translate(-c.x,-c.y,-c.z);q.scale(k,k,k);});return geos;};
   PETX.dv={hd:norm([mpDecode(M,pt('head'),1),mpDecode(M,pt('jaw'),1)],.5),seg:['b0','b2','b4','t3'].map((n,k)=>norm([mpDecode(M,pt(n),1)],.34-k*.04)[0])};}
  const h=new THREE.Group();h.add(new THREE.Mesh(PETX.dv.hd[0],mt));Q.jaw=new THREE.Mesh(PETX.dv.hd[1],mt);h.add(Q.jaw);g.add(h);PET.seg.push(h);
  PETX.dv.seg.forEach(q=>{const s=new THREE.Group();s.add(new THREE.Mesh(q,mt));g.add(s);PET.seg.push(s);});Q.chain=true;Q.dv=1;return g;}
 if(i===8){const bh=mesh(new THREE.SphereGeometry(.16,16,12),petBasic(0x000000));g.add(bh);Q.disk=new THREE.Group();g.add(Q.disk);Q.disk.rotation.x=1.2;
  Q.disk.add(new THREE.Mesh(new THREE.TorusGeometry(.3,.05,6,40),petBasic(C(3,2.1,.6))),new THREE.Mesh(new THREE.TorusGeometry(.4,.025,6,40),petBasic(C(2,.5,3))));const gl=glowSprite(C(1.6,.6,2.4),1.6);g.add(gl);Q.gl=gl;
  Q.halo=new THREE.Mesh(discGeo,addMat(C(1.2,.5,2),.25));Q.halo.rotation.x=-Math.PI/2;Q.halo.scale.setScalar(3);scene.add(Q.halo);return g;}
 if(i===6&&window.PET_NULL_MODEL){const m=petGlb(PET_NULL_MODEL,.95,-.5,0x1e0538);g.add(m.root);Q.S=m.S;Q.glb=1;m.root.children.forEach(c=>c.children[0].material.userData.o=.92);
  Q.eye=mesh(new THREE.SphereGeometry(.035,10,8),petBasic(C(2,.6,3.2)),0,.29,.1);g.add(Q.eye);return g;}
 if(i===7&&window.PET_XEROC_MODEL){const m=petGlb(PET_XEROC_MODEL,.9,-.45,0x4a3000);g.add(m.root);Q.S=m.S;Q.glb=1;
  Q.halo=new THREE.Mesh(discGeo,addMat(C(1.6,1.3,.5),.25));Q.halo.rotation.x=-Math.PI/2;Q.halo.scale.setScalar(2.6);scene.add(Q.halo);return g;}
 switch(i){
  case 0:{const go=petMat(0xd4a72c,0x4a3000),body=mesh(new THREE.SphereGeometry(.22,10,8),go);body.scale.set(1,.9,1.4);g.add(body);g.add(mesh(new THREE.SphereGeometry(.13,8,6),go,0,.12,.27));
   const cl=new THREE.Group();cl.position.set(0,0,.24);g.add(cl);cl.add(mesh(new THREE.CircleGeometry(.11,16),petMat(0xfef3c7,0x6b5000,1.4)));const h1=mesh(new THREE.BoxGeometry(.012,.08,.01),petBasic(0x111111),0,.035,.01),h2=mesh(new THREE.BoxGeometry(.01,.1,.01),petBasic(0x111111),0,.045,.012);cl.add(h1,h2);Q.hands=[h1,h2];
   Q.w=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.15,.08,0);g.add(w);const m=mesh(new THREE.ConeGeometry(.16,.42,3),petMat(0xb45309,0x2a1500));m.rotation.z=-s*1.3;m.position.x=s*.2;m.scale.z=.25;w.add(m);return w;});
   g.add(meshR(new THREE.ConeGeometry(.06,.35,5),go,0,-.02,-.33,-Math.PI/2));break;}
  case 1:{const pu=petMat(0x2e1065,0x3b0764,1),bd=mesh(new THREE.BoxGeometry(.4,.36,.3),pu,0,.38,0);g.add(bd);g.add(mesh(new THREE.BoxGeometry(.28,.07,.05),petBasic(C(2.8,.4,2.2)),0,.44,.16));
   for(const s of [-1,1])g.add(mesh(new THREE.BoxGeometry(.1,.2,.12),pu,s*.1,.1,0));Q.orbs=[0,1,2].map(k=>{const o=mesh(new THREE.SphereGeometry(.06,8,6),petBasic(C(2.6,.6,3)));g.add(o);return o;});Q.thr=mesh(new THREE.ConeGeometry(.08,.2,6),petBasic(C(1.6,.5,3)),0,-.02,0);Q.thr.rotation.x=Math.PI;g.add(Q.thr);break;}
  case 2:{const ob=new THREE.Group();g.add(ob);ob.rotation.x=Math.PI;ob.add(mesh(new THREE.CylinderGeometry(.11,.11,.5,6),petMat(0x1a1626,0x0c0716)),meshR(new THREE.ConeGeometry(.11,.22,6),petMat(0xc084fc,0x9333ea,1.8),0,.36,0));
   for(const y of [-.12,.08])ob.add(meshR(new THREE.TorusGeometry(.115,.012,4,6),petBasic(C(1.8,.5,3)),0,y,0,Math.PI/2));Q.rocks=[0,1,2,3,4].map(k=>{const r=mesh(new THREE.DodecahedronGeometry(.04+k*.006,0),petMat(0x4b4a5a,0x1a1030));g.add(r);return r;});break;}
  case 3:{const go=petMat(0xd4a72c,0x4a3000),tq=petMat(0x2dd4bf,0x0d9488,1.4);g.add(Object.assign(mesh(new THREE.SphereGeometry(.12,8,6),go),{}));let n=g;for(let k=0;k<4;k++){const s=new THREE.Group();s.position.z=-.14;n.add(s);s.add(mesh(new THREE.SphereGeometry(.09-k*.015,6,5),k%2?go:tq));PET.seg.push(s);n=s;}
   g.add(meshR(new THREE.ConeGeometry(.06,.22,4),go,0,.02,.18,Math.PI/2));Q.w=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.08,.06,0);g.add(w);const m=mesh(new THREE.ConeGeometry(.17,.5,3),petMat(0x5eead4,0x0d9488,1.2,{opacity:.75,side:THREE.DoubleSide}));m.rotation.z=-s*1.4;m.position.x=s*.24;m.scale.z=.15;w.add(m);return w;});break;}
  case 4:{const bk=petMat(0x0b0b12,0x050508),bd=mesh(new THREE.BoxGeometry(.32,.3,.26),bk);g.add(bd);g.add(mesh(new THREE.BoxGeometry(.18,.12,.14),bk,0,.22,.02));Q.core=mesh(new THREE.OctahedronGeometry(.07,0),petMat(0xffffff,0xffffff,1.5),0,0,.14);g.add(Q.core);
   g.add(meshR(new THREE.CylinderGeometry(.045,.05,.32,8),petMat(0x22d3ee,0x10b981,1.2),.24,0,.05,Math.PI/2),meshR(new THREE.CylinderGeometry(.06,.07,.26,8),petMat(0xf97316,0xea580c,1.2),-.24,0,.05,Math.PI/2));break;}
  case 5:{const pu=petMat(0x581c87,0x7e22ce,1),cy=petMat(0x22d3ee,0x0891b2,1.2);for(let k=0;k<5;k++){const s=mesh(new THREE.SphereGeometry(.13-k*.017,8,6),k%2?cy:pu);if(k){s.userData.k=k;}g.add(s);PET.seg.push(s);}PET.seg[0].add(mesh(new THREE.SphereGeometry(.03,6,5),petBasic(C(2.6,2.6,3)),0,.05,.1));Q.chain=true;break;}
  case 6:{const sh=petMat(0x020106,0x000000,1,{opacity:.95});g.add(mesh(new THREE.IcosahedronGeometry(.18,0),sh));for(let k=0;k<9;k++){const a=k*.7,s=mesh(new THREE.ConeGeometry(.04,.22,4),sh,Math.cos(a)*.18,Math.sin(k*1.7)*.12,Math.sin(a)*.18);s.lookAt(s.position.clone().multiplyScalar(3));s.rotateX(Math.PI/2);g.add(s);}Q.eye=mesh(new THREE.SphereGeometry(.06,10,8),petBasic(C(2,.6,3.2)),0,.02,.16);g.add(Q.eye);break;}
  case 7:{const go=petMat(0xe6c25a,0x6a4b00,1.1,{metalness:.9,roughness:.25}),wh=petMat(0xf8fafc,0x666666,.6);const m=mesh(new THREE.ConeGeometry(.2,.42,4),go);m.rotation.set(Math.PI,Math.PI/4,0);m.scale.z=.4;m.position.set(0,.05,.06);g.add(m);g.add(mesh(new THREE.OctahedronGeometry(.045,0),petBasic(C(3,2.4,.6)),0,.11,.13));
   const cl=new THREE.Mesh(new THREE.ConeGeometry(.22,.4,8,1,true),wh);cl.position.y=-.15;g.add(cl);Q.halo=new THREE.Mesh(discGeo,addMat(C(1.6,1.3,.5),.25));Q.halo.rotation.x=-Math.PI/2;Q.halo.scale.setScalar(2.2);scene.add(Q.halo);break;}}
 g.scale.setScalar(1.25);return g;}
function petSpawn(i){if(PET.g){if(PET.parts.halo)uKill(PET.parts.halo);uKill(PET.g);PET.g=null;}PET.i=i;if(i<0||!TPS.pet(i))return;PET.g=petBuild(i);PET.g.scale.multiplyScalar(TP_CFG.petScale);scene.add(PET.g);PET.pos.copy(P.pos).add(v3(0,2,0));PET.g.position.copy(PET.pos);burst(PET.pos,C(.6,2.2,2.8),24,6,.4,.6);}
const petCol=i=>[C(3,2.2,.6),C(2.2,.5,3),C(1.8,.5,3),C(.4,2.4,2.4),C(1,2.4,2.8),C(2.4,.5,2.6),C(.8,.2,1.4),C(3,2.6,1.2),C(2,.6,3)][i];
function petTick(dt){if(TPS.act!==PET.i||(PET.g===null&&TPS.act>=0&&TPS.pet(TPS.act)))petSpawn(TPS.act);const g=PET.g;if(!g)return;const i=PET.i,Q=PET.parts;PET.t+=dt;const t=PET.t;
 const show=!CN.on&&!P.dead&&!MEM.inside;g.visible=show;if(Q.halo)Q.halo.visible=show;if(!show)return;
 const combat=!!(G.boss&&G.boss.active),op=combat?TP_CFG.combatOpacity:1;PET.mats.forEach(m=>{m.opacity=op*(m.userData.o||1);});
 const moving=Math.hypot(P.vel.x,P.vel.z)>1.5,dash=P.dashT>0,atk=P.atkT<.15;PET.idleT=moving||atk?0:PET.idleT+dt;const idle=PET.idleT>1.2;
 if(dash)PET.dashW=.4;PET.dashW-=dt;if(atk)PET.atkW=Math.max(PET.atkW,0)+0;
 // alvo: atrás e acima do ombro (o pet terrestre fica no chão)
 const f=fwdFlat(),r=v3(f.z,0,-f.x),T=P.pos.clone().addScaledVector(f,-1.3).addScaledVector(r,.9);
 if(TP[i].ground){T.y=getGround(T.x,T.z,P.pos.y+1)+(P.onGround?0:Math.max(0,P.pos.y-getGround(P.pos.x,P.pos.z,P.pos.y+1))*.8);}else T.y=P.pos.y+2.1+Math.sin(t*2.2)*.15;
 if(i===5&&idle){const a=t*2.4;T.set(P.pos.x+Math.cos(a)*1.6,P.pos.y+1.4+Math.sin(a*2)*.3,P.pos.z+Math.sin(a)*1.6);}
 if(PET.pos.distanceTo(T)>22){burst(PET.pos,petCol(i),16,6,.3,.5);PET.pos.copy(T);burst(PET.pos,petCol(i),16,6,.3,.5);}// salto temático
 const o=PET.pos.clone();PET.pos.lerp(T,Math.min(1,dt*(dash?9:4.5)));PET.vel.subVectors(PET.pos,o).divideScalar(Math.max(dt,1e-3));g.position.copy(PET.pos);
 const fy=PET.vel.lengthSq()>1?Math.atan2(PET.vel.x,PET.vel.z):Math.atan2(f.x,f.z);g.rotation.y+=wrapA(fy-g.rotation.y)*Math.min(1,dt*6);
 const ps=combat?.55:1;PET.trail-=dt;const em=(c,s,l,vy)=>{emit(PET.pos.x+rnd(-.15,.15),PET.pos.y+rnd(-.1,.1),PET.pos.z+rnd(-.15,.15),rnd(-.3,.3),vy||rnd(-.3,.4),rnd(-.3,.3),c,s*ps,l||.5);};
 switch(i){
  case 0:if(Q.glb){petAnimD(Q,t,dt,dash,idle,atk);if(idle&&Math.random()<dt*6)em(C(3,2.3,.6),.25,.6);break;}Q.w.forEach((w,k)=>w.rotation.z=(k?-1:1)*Math.sin(t*(idle?-10:12))*.5);Q.hands[0].rotation.z+=dt*(idle?3:-.5);Q.hands[1].rotation.z+=dt*(idle?12:-4);if(idle&&Math.random()<dt*6)em(C(3,2.3,.6),.25,.6);break;
  case 1:if(Q.glb)petAnimV(Q,t,dt,dash,idle,atk);Q.orbs.forEach((o,k)=>{const a=t*3+k*2.094;if(PET.dashW>0){const d=(.4-PET.dashW)/.4;o.position.set(Math.cos(k*2.094)*.15,.45,.3+d*4);}else o.position.set(Math.cos(a)*.32,.5+Math.sin(a*2)*.05,Math.sin(a)*.32);});Q.thr.visible=!P.onGround||dash;if(Q.thr.visible&&Math.random()<.6)emit(g.position.x,g.position.y,g.position.z,0,-2,0,C(1.6,.5,3),.3*ps,.3);break;
  case 2:Q.rocks.forEach((r,k)=>{const a=t*(idle?2.2:1.2)+k*1.256,R=idle?.55:.38;r.position.set(Math.cos(a)*R,Math.sin(a*1.3+k)*.15,Math.sin(a)*R);});g.children[0].rotation.y+=dt;break;
  case 3:if(Q.glb){petAnimD(Q,t,dt,dash,idle,atk);if(atk&&(PET.ring=(PET.ring||0)-dt)<=0){PET.ring=.35;ringFx(PET.pos.clone(),Math.random()<.5?C(.4,2.4,2.4):C(3,2.3,.6),2.2*ps,.35,true);}break;}Q.w.forEach((w,k)=>w.rotation.z=(k?-1:1)*Math.sin(t*9)*.45);PET.seg.forEach((s,k)=>{s.rotation.y=Math.sin(t*4-k*.8)*.35;});if(atk&&(PET.ring=(PET.ring||0)-dt)<=0){PET.ring=.35;ringFx(PET.pos.clone(),Math.random()<.5?C(.4,2.4,2.4):C(3,2.3,.6),2.2*ps,.35,true);}break;
  case 4:if(Q.glb)petAnimX(Q,t,dt,dash,idle,atk,ps);Q.core.material.emissive.setHSL((t*.6)%1,1,.5);Q.core.rotation.y+=dt*4;if(dash||!P.onGround&&Math.random()<.3){const c=[C(.4,2.4,2.8),C(.6,2.6,.8),C(3,1.2,.3)];for(let k=0;k<3;k++)emit(g.position.x+rnd(-.2,.2),g.position.y-.2,g.position.z+rnd(-.2,.2),rnd(-.5,.5),-3,rnd(-.5,.5),c[k],.3*ps,.35);}break;
  case 5:{let prev=PET.pos;PET.seg.forEach((s,k)=>{if(!k){s.position.set(0,0,0);return;}const w=g.worldToLocal(prev.clone());s.position.lerp(w.add(v3(0,0,Q.dv?-.26:-.18)),Math.min(1,dt*10));const pw=prev.clone();prev=g.localToWorld(s.position.clone());if(Q.dv)s.lookAt(pw);});if(Q.dv&&Q.jaw)Q.jaw.rotation.x=.08+Math.max(0,Math.sin(t*3))*.25+(atk?.3:0);break;}
  case 8:Q.disk.rotation.z+=dt*3;Q.disk.rotation.x=1.2+Math.sin(t*.8)*.15;Q.gl.material.opacity=.6+.2*Math.sin(t*4);if(Q.halo){Q.halo.position.set(PET.pos.x,getGround(PET.pos.x,PET.pos.z,PET.pos.y)+.12,PET.pos.z);Q.halo.material.opacity=(.16+.06*Math.sin(t*2))*op;}
   if(Math.random()<dt*14){const a=rnd(0,6.283);emit(PET.pos.x+Math.cos(a)*.6,PET.pos.y+rnd(-.1,.1),PET.pos.z+Math.sin(a)*.6,-Math.cos(a)*1.2,0,-Math.sin(a)*1.2,Math.random()<.5?C(3,2.1,.6):C(2,.5,3),.2*ps,.5);}break;
  case 6:if(Q.glb)petAnimN(Q,t,dt,dash,idle,atk,ps);Q.eye.scale.setScalar(1+.25*Math.sin(t*5));if(Math.random()<.7*ps)emit(PET.pos.x,PET.pos.y,PET.pos.z,0,0,0,C(.05,0,.08),.45*ps,.45);if(Math.random()<.08)g.position.x+=rnd(-.05,.05);break;
  case 7:if(Q.glb)petAnimA(Q,t,dt,dash,idle,atk);g.rotation.z=Math.sin(t*1.4)*.08;if(Q.halo){Q.halo.position.set(PET.pos.x,getGround(PET.pos.x,PET.pos.z,PET.pos.y)+.12,PET.pos.z);Q.halo.material.opacity=(.18+.07*Math.sin(t*2))*op;}if(Math.random()<dt*8)em(C(3,2.6,1.2),.2,.9,rnd(.2,.6));break;}
 if(Math.random()<dt*(combat?3:8))em(petCol(i),.28,.6);}
// ---------- animação dos pets com modelo ----------
const petRot=(o,x,y,z,k)=>{o.rotation.x+=(x-o.rotation.x)*k;o.rotation.y+=(y-o.rotation.y)*k;o.rotation.z+=(z-o.rotation.z)*k;};
function petAnimV(Q,t,dt,dash,idle,atk){const S=Q.S,sp=Math.hypot(PET.vel.x,PET.vel.z),air=!P.onGround,k=Math.min(1,dt*10);PET.walk=(PET.walk||0)+dt*Math.min(sp,14)*1.1;
 const w=sp>1.2&&!air?Math.min(1,sp/8):0,ph=PET.walk,sw=Math.sin(ph)*.7*w;
 // pernas: passada no chão, encolhidas no ar
 petRot(S.legL,air?-.6:sw,0,0,k);petRot(S.legR,air?-.5:-sw,0,0,k);
 // braços: balanço oposto às pernas; no ataque do jogador, soco para frente; no dash, para trás
 const pun=atk?-1.5:0;petRot(S.armL,dash?.8:atk&&Math.sin(t*20)>0?pun:-sw*.8,0,idle?-.08-Math.sin(t*1.6)*.05:-.05,k);petRot(S.armR,dash?.8:atk&&Math.sin(t*20)<=0?pun:sw*.8,0,idle?.08+Math.sin(t*1.6)*.05:.05,k);
 // tronco: sobe e desce com os passos, inclina no dash
 S.torso.position.y=S.torso.userData.p0.y+Math.abs(Math.cos(ph))*.025*w+(idle?Math.sin(t*2)*.008:0);petRot(S.torso,dash?.35:w*.08,0,Math.sin(ph)*.04*w,k);
 // cabeça-disco: flutua, gira devagar e olha em volta quando parado
 S.head.position.y=S.head.userData.p0.y+Math.sin(t*2.4)*.03;petRot(S.head,0,idle?Math.sin(t*.7)*.8:0,Math.sin(t*1.3)*.06,k*.5);
 // orbes laterais: flutuam e orbitam o corpo; no dash disparam para frente
 ['orbL','orbR'].forEach((n,j)=>{const o=S[n],p0=o.userData.p0,s=j?1:-1;if(dash){o.position.set(p0.x*.6,p0.y-.05,.35);}else{const a=t*1.5+j*Math.PI;o.position.set(p0.x+Math.cos(a)*.04*s,p0.y+Math.sin(t*2.2+j*1.7)*.05,p0.z+Math.sin(a)*.08);}o.rotation.y+=dt*(idle?2.5:1);});}
function petAnimX(Q,t,dt,dash,idle,atk,ps){const S=Q.S,k=Math.min(1,dt*8);
 // voo pairado: pernas balançam soltas, inclina para frente ao se mover/dash
 const mv=Math.min(1,Math.hypot(PET.vel.x,PET.vel.z)/10);petRot(S.legL,.25*mv+Math.sin(t*2.2)*.12+(dash?.6:0),0,-.05,k);petRot(S.legR,.25*mv+Math.sin(t*2.2+1)*.12+(dash?.6:0),0,.05,k);
 petRot(S.torso,dash?.45:mv*.2,0,Math.sin(t*1.3)*.04,k);PET.g.children[0].rotation.x=0;
 // braços-canhão: abertos em guarda; mira para frente quando o jogador ataca, com disparo ciano/laranja
 PET.aim=Math.max(0,(PET.aim||0)-dt);if(atk)PET.aim=.6;const am=PET.aim>0;
 petRot(S.armL,am?-1.35:dash?.7:Math.sin(t*1.8)*.08,0,am?.15:-.12,k);petRot(S.armR,am?-1.35:dash?.7:-Math.sin(t*1.8)*.08,0,am?-.15:.12,k);
 petRot(S.head,0,idle?Math.sin(t*.9)*.6:0,0,k*.5);
 if(am&&(PET.shot=(PET.shot||0)-dt)<=0){PET.shot=.22;const f=new V3(Math.sin(PET.g.rotation.y),0,Math.cos(PET.g.rotation.y));[[-1,C(.4,2.4,2.8)],[1,C(3,1.2,.3)]].forEach(([s,c])=>{const p=S[s<0?'armL':'armR'].getWorldPosition(new V3()).addScaledVector(f,.5);for(let n=0;n<4;n++)emit(p.x,p.y,p.z,f.x*rnd(6,10),rnd(-.4,.4),f.z*rnd(6,10),c,.3*ps,.25);});}}
// dragões (Aethelgard / Aethelis): asas batendo, cabeça e pernas
function petAnimD(Q,t,dt,dash,idle,atk){const S=Q.S,k=Math.min(1,dt*9),f=Math.sin(t*(dash?11:idle?3:6))*(dash?.55:.38);
 petRot(S.armL,0,0,.15+f,k);petRot(S.armR,0,0,-.15-f,k);if(S.head)petRot(S.head,atk?-.35:Math.sin(t*1.5)*.08,idle?Math.sin(t*.7)*.4:0,0,k*.6);
 if(S.legL)petRot(S.legL,.3+Math.sin(t*2)*.1,0,0,k);if(S.legR)petRot(S.legR,.3+Math.sin(t*2+1)*.1,0,0,k);petRot(S.torso,dash?.4:Math.sin(t*1.2)*.05,0,0,k*.6);
 S.torso.position.y=S.torso.userData.p0.y-f*.02;}
// Querubim (Angel Emblem): asas batendo devagar, garras balançando; no ataque abre as asas num clarão dourado
function petAnimA(Q,t,dt,dash,idle,atk){const S=Q.S,k=Math.min(1,dt*8),fl=Math.sin(t*(dash?9:idle?2.2:3.6))*(dash?.55:.3);
 petRot(S.armL,0,-.15,fl,k);petRot(S.armR,0,.15,-fl,k);if(atk){S.armL.rotation.z=.5;S.armR.rotation.z=-.5;}
 petRot(S.legL,Math.sin(t*1.7)*.1,0,-Math.sin(t*1.7)*.06,k);petRot(S.legR,Math.sin(t*1.7+1)*.1,0,Math.sin(t*1.7+1)*.06,k);
 petRot(S.torso,dash?.35:Math.sin(t*1.1)*.05,idle?Math.sin(t*.5)*.25:0,0,k*.6);
 if(atk&&Math.random()<.5){const p=PET.pos;emit(p.x+rnd(-.6,.6),p.y+rnd(-.3,.4),p.z+rnd(-.6,.6),rnd(-1,1),rnd(.5,2),rnd(-1,1),C(3,2.4,.8),.3,.6);}}
// Espectro Nulo (Shadow Spirit): tentáculos se contorcendo, cauda arrastando, cabeça inclinando, tremor de glitch
function petAnimN(Q,t,dt,dash,idle,atk,ps){const S=Q.S,k=Math.min(1,dt*9);
 petRot(S.armL,Math.sin(t*2.6)*.35+(atk?-.9:0),0,-.15-Math.sin(t*3.1)*.2,k);petRot(S.armR,Math.sin(t*2.6+2)*.35+(atk?-.9:0),0,.15+Math.sin(t*3.1+1)*.2,k);
 petRot(S.legL,.3+Math.sin(t*3.5)*.25+(dash?.7:0),0,0,k);petRot(S.legR,.3+Math.sin(t*3.5+1.4)*.25+(dash?.7:0),0,0,k);
 petRot(S.head,Math.sin(t*1.3)*.12,idle?Math.sin(t*.8)*.6:0,Math.sin(t*1.9)*.1,k*.6);petRot(S.torso,dash?.5:0,0,Math.sin(t*2)*.05,k);
 if(Math.random()<.06){S.head.position.x=S.head.userData.p0.x+rnd(-.03,.03);}else S.head.position.x+=(S.head.userData.p0.x-S.head.position.x)*.3;
 if(Math.random()<(dash?1:.35)*ps){const p=PET.pos;emit(p.x+rnd(-.2,.2),p.y+rnd(-.6,.2),p.z+rnd(-.2,.2),0,rnd(-.2,.3),0,Math.random()<.7?C(.05,0,.08):C(1.4,.3,2.2),.4*ps,.6);}}
U_TICKS.push(petTick);
{const rv=renderViews;renderViews=function(){if(PET.g&&CN.on){PET.g.visible=false;if(PET.parts.halo)PET.parts.halo.visible=false;}return rv.apply(this,arguments);};}
$('hint').insertAdjacentHTML('beforeend','<br>Troféus e pets: <b>Parede Rúnica</b> e <b>Pedestal</b> ao lado do Kaelor');
// =====================================================================
//  ARAUTO: ENFRENTAR UM GUARDIÃO NOVAMENTE (revanche sem mexer na progressão dos selos)
// =====================================================================
const REM={on:false,save:null};
const remList=()=>[0,1,2,3,4,5].filter(i=>LS.get('vitoria_'+i)==='1'||i<HER.idx||HER.st==='ALL_CLEARED'||END.cycle>1);
const remOk=()=>HER.st!=='IN_PROGRESS'&&HER.st!=='BOSS_FIGHT'&&remList().length>0;
{const hi=heraldInteract;heraldInteract=function(n){if(n&&n.her==='herald'&&!REM.pass&&remOk()){memClose();tpOpen('rem');return;}REM.pass=false;return hi.apply(this,arguments);};}
function remRender(){$('tpTitle').textContent='ARAUTO DO VAZIO';$('tpSub').textContent='Enfrente novamente um guardião já vencido · a progressão dos selos não muda';$('tpFoot').textContent='Troféus e pets podem cair de novo';
 const M=HER_M[HER.idx];let h=`<div class="shItem" style="--ic:#c084fc"><div class="tpIc">✦</div><div class="shTx"><b>${HER.st==='READY_TO_SUMMON'&&M?'Invocar '+M.boss.split(',')[0]:'Consultar o Arauto'}</b><small>continuar a jornada dos selos</small></div><button data-rm="go">${HER.st==='READY_TO_SUMMON'?'INVOCAR':'FALAR'}</button></div>`;
 h+=remList().map(i=>`<div class="shItem" style="--ic:${TP[i].hex}"><div class="tpIc">${TPI[i]}</div><div class="shTx"><b>${GNAMES[i]}</b><small>Revanche · troféu ${TPS.tro(i)?'✔':'✖'} · pet ${TPS.pet(i)?'✔':'✖'}</small></div><button data-rm="${i}">ENFRENTAR</button></div>`).join('');$('tpList').innerHTML=h;}
function remPick(v){tpClose();if(v==='go'){REM.pass=true;heraldInteract({her:'herald'});return;}const i=+v;if(!(i>=0&&i<6)||G.boss)return;
 REM.on=true;REM.save={idx:HER.idx,st:HER.st,prog:HER.prog};herSay('Então você quer ouvir o eco de '+GNAMES[i]+' outra vez... que assim seja.');sfx('portal');flash(.5,.6);
 setTimeout(()=>{memClose();if(!G.boss&&REM.on)beginBoss(i);},1400);}
function remRestore(){const s=REM.save;REM.on=false;REM.save=null;if(!s)return;HER.idx=s.idx;HER.st=s.st;HER.prog=s.prog;HER.summonT=-1;herSave();G.idx=HER.idx;updateGList();}
{const hb=heraldBossDown;heraldBossDown=function(i){if(!REM.on)return hb.apply(this,arguments);LS.set('essencia_'+i,'1');remRestore();placePlayer();restorePlayer();arenaRestore();fadeTo(0,1.4);setMusic('calm');toast('REVANCHE VENCIDA<small>'+GNAMES[i]+' · a jornada dos selos continua de onde parou</small>',3);};}
// ?pular=1 · começa direto no santuário, sem prólogo nem abertura (só na primeira vez)
if(new URLSearchParams(location.search).has('pular')&&typeof U17!=='undefined'){let seen=false,n=0;const iv=setInterval(()=>{n++;const on=U17.pro||U17.ini;if(on){seen=true;U17.hold=99;}else if(seen&&n>40){clearInterval(iv);}if(n>600)clearInterval(iv);},50);}
window.U32=true;
