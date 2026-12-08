'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 33 — SINGULARIDADE_ÔMEGA · Entidade Cósmica do Vazio Encarnado (superchefe secreto)
//  v2 (roteiro completo): titã colossal (escala ~6,5× a anterior) flutuando no abismo norte; só as garras
//  e a Âncora Gravitacional (vórtice ligado ao núcleo do peito) alcançam a arena.
//  · Fase 1 "Horizonte Esmagador": 4 combinações simultâneas (cabeça/tórax/garras).
//  · 50% "Inclinação do Abismo" → Fase 2 "Colapso do Espaço-Tempo": gravidade invertida/diagonal a cada 14 s,
//    Miragem de Singularidade (+ e X), Wipe Check "Singularidade Faminta" a cada 45 s.
//  · Supremo "Fim do Universo Observável" (30% e 10%, 8,5 s de breu) · 15% Maré de Chamas (chão 20%/s,
//    anéis dourados dão voo extra no ar) · 5% Frenesi (núcleo +75%, recargas pela metade).
//  · Regras da arena: sucção ao norte, arrasto se parado 1,5 s, Fenda de Espaguetificação (anti-camp 2,5 s),
//    escudo quebra no 2º impacto pesado (4,5 s), voo alto gasta 2,5×.
//  · Barra de vida própria (#omBar) e música em arquivo musicas/omega-tema.m4a com filtros dinâmicos.
//  Desbloqueio: Protocolo do Horizonte Zero (Fragmentos Áuricos = "Fusões"). Modelo: omega-model.js.
// =====================================================================
const OM_CFG={hp:1e9,def:.30,dmgMul:1.15,wallCut:30e6,quasarCut:40e6,mirCut:8e6,
 S:1100,SA:.8,base:[0,PLAT_Y-245,-560],lean:.16,leanZ:120,anchor:[0,PLAT_Y+8,-PLAT_R+3],anchorR:7.5,handR:24,fogK:.3,reach:600,
 claw:140e6,clawCut:50e6,clawDown:12,clawSpd:1.35,
 p2:.5,ults:[.3,.1],semi:.15,core:.05,coreMul:1.75,parry:80e6,parryStun:4,implo:25e6,punMul:1.2,
 pull:2.2,idleT:1.5,idleDrag:11,camp:2.5,campR:7,campDmg:.65,rupT:6,rupMul:1.5,
 shieldHits:2,shieldLock:4.5,upper:PLAT_Y+36,flyDrain:2.5,ceil:30,
 gravEvery:14,gravDur:6,wipeFirst:45,wipeEvery:45,wipeDur:6,wipeDmg:18e6,
 flame:.20,ringFly:2.2,frenzyCd:.5,laserH:7.2,
 need:5000,cost:3000,holdT:10,orbT:45,reward:4000,death:5.5,trans:4,
 mus:{path:'musicas/omega-tema.m4a',vol:.8,f1:[0,.5],f2:[.5,1],semi:[.7,1],lp:280,pitch:1.04}};
RBAL.boss.omega=[OM_CFG.hp,OM_CFG.def,'Horizonte Encarnado'];
TRACKS.omega={bpm:84,root:31,kick:1,hat:1,bass:2,pad:1,arp:1,prog:[0,1,-2,-1]};// reserva procedural (sem o arquivo)
const OM_V=C(2,.45,3),OM_G=C(3,2.2,.6),OM_W=C(3,3,3.2),OM_P=C(2.8,.9,2.4);
const OM={B:null,save:null,sil:0,pull:0,pullTo:null,flame:false,pun:0,frz:0,rup:0,shHits:0,shT:0,idle:0,campT:0,campP:new V3(),look:null,aura:null,rings:[]};
const omTmp=new V3(),omTmp2=new V3();const omPct=k=>(P.maxHp||1000)*k;
const omOn=()=>!!(OM.B&&G.boss===OM.B&&OM.B.active&&!OM.B.dying);
function omB64(s){const b=atob(s),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return u;}
function omGeo(pt,S){const q=new Int16Array(omB64(pt.p).buffer),n=pt.n,pv=pt.pv,pos=new Float32Array(n*3);
 for(let k=0;k<n;k++){pos[k*3]=(q[k*3]/20000-pv[0])*S;pos[k*3+1]=(q[k*3+1]/20000-pv[1])*S;pos[k*3+2]=(q[k*3+2]/20000-pv[2])*S;}
 const ib=omB64(pt.i),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(omB64(pt.c),3,true));
 g.setIndex(new THREE.BufferAttribute(pt.big?new Uint32Array(ib.buffer):new Uint16Array(ib.buffer),1));g.computeVertexNormals();g.computeBoundingSphere();return g;}

// ---------- golpe pesado: o Escudo Dourado aguenta 2 antes de estilhaçar (4,5 s sem defesa) ----------
function omHit(k,from,o){o=o||{};if(P.dead)return 'none';
 if(o.col&&P.blocking&&OM.sil<=0&&P.dashT<=0&&!(P.inv>0)&&!(P.iframe>0)){OM.shHits++;OM.shT=6;
  if(OM.shHits>=OM_CFG.shieldHits){OM.shHits=0;OM.sil=OM_CFG.shieldLock;P.blockFlash=.4;sfx('parry');noise(.3,.4,'highpass',2600);
   dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.8),'ESCUDO ESTILHAÇADO','weak');burst(pChest(new V3()),OM_G,30,10,.4,.7);toast('ESCUDO ESTILHAÇADO<small>defesa bloqueada por 4,5 s</small>',1.4);}
  else dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.8),'ESCUDO '+OM.shHits+'/'+OM_CFG.shieldHits,'info');}
 return hurtPlayer(omPct(k),from,o.ub?{unblockable:true}:undefined);}
// Ruptura de Armadura (−50% de defesa ≈ +50% de dano recebido)
{const hp=hurtPlayer;hurtPlayer=function(a,f,o){if(omOn()){a*=OM_CFG.dmgMul;if(OM.rup>0)a*=OM_CFG.rupMul;}return hp.call(this,a,f,o);};}
// contra-dash nas paredes: o chefe perde vida, a parede estilhaça e abre uma janela de punição curta
function omWallCounter(B,at,cut,label){B.hp=Math.max(1,B.hp-cut);const p=pChest(new V3());dmgText(p.clone().add(v3(0,3,0)),'-'+fmt(cut),'crit');
 burst(p,OM_G,60,16,.6,1);burst(p,OM_V,40,12,.5,.9);ringFx(p.clone(),OM_G,18,.5,true);sfx('parry');shake=Math.max(shake,.9);flash(.25,.3);P.iframe=Math.max(P.iframe||0,.35);
 const bm=B.K.beam(OM_G,2);bm.set(p,B.K.ap,false);setTimeout(()=>bm.kill(),400);toast(label+'<small>−'+fmt(cut)+' · a parede se volta contra o núcleo</small>',1.6);}

// ---------- leis da arena ----------
{const up=updatePlayer;updatePlayer=function(dt){const x=P.pos.x,z=P.pos.z,fly0=P.fly;up(dt);
 OM.sil-=dt;OM.frz-=dt;OM.rup-=dt;OM.shT-=dt;if(OM.shT<=0)OM.shHits=0;if(!omOn()||CN.on)return;const K=OM.B.K;
 if(OM.sil>0)P.blocking=false;
 if(OM.frz>0&&!P.dead){P.pos.x=x;P.pos.z=z;P.vel.x=P.vel.z=0;if(P.dashT>0)P.dashT=0;}
 if(!P.dead&&!(K.tr>0)){
  // sucção contínua rumo à borda norte (ou ao ponto de um ataque); parado 1,5 s = arrastado para fora
  const mv=Math.hypot(P.vel.x,P.vel.z)>3||P.dashT>0;OM.idle=mv?0:OM.idle+dt;
  if(OM.pullTo){const c=OM.pullTo,dx=c.x-P.pos.x,dz=c.z-P.pos.z,d=Math.hypot(dx,dz);if(d>1.5){const s=OM.pull*dt;P.pos.x+=dx/d*s;P.pos.z+=dz/d*s;}}
  else P.pos.z-=(OM.idle>OM_CFG.idleT?OM_CFG.idleDrag:OM_CFG.pull)*dt;
  if(OM.idle>OM_CFG.idleT&&Math.random()<.5)emit(P.pos.x+rnd(-1,1),P.pos.y+rnd(0,2),P.pos.z+rnd(-1,1),0,0,-14,OM_V,.6,.5);}
 // fadiga aérea
 if(P.flying&&P.pos.y>OM_CFG.upper)P.fly=Math.max(0,P.fly-dt*(OM_CFG.flyDrain-1));
 // gravidade da Fase 2: invertida (cai para o "teto") ou puxão diagonal
 if(K.gm==='inv'&&!P.dead){const top=PLAT_Y+OM_CFG.ceil;if(!P.flying){P.vel.y+=88*dt;if(P.onGround){P.onGround=false;P.pos.y+=.15;P.vel.y=Math.max(P.vel.y,6);}}else P.vel.y+=10*dt;
  if(P.pos.y>top){P.pos.y=top;if(P.vel.y>0)P.vel.y=0;}}
 else if(K.gm==='diag'&&!P.dead&&P.dashT<=0){P.pos.x+=K.gd.x*7*dt;P.pos.z+=K.gd.z*7*dt;}
 // Maré de Chamas: atravessar anéis dourados com dash dá voo extra no ar
 // (a recarga normal ao tocar o chão continua valendo; os anéis dão voo extra no ar)
 if(OM.flame){
  for(const R of OM.rings)if(R.alive&&P.dashT>0&&P.pos.distanceTo(R.c)<5.5){R.alive=false;P.fly=Math.min(FLY_MAX,P.fly+OM_CFG.ringFly);burst(R.c,OM_G,40,12,.5,.8);sfx('chime');dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'+VOO','info');}}
 player.position.copy(P.pos);};}

// ---------- música em arquivo com filtros (lowpass, distorção, pitch, reverb) ----------
const OMM={el:null,file:false,on:false,g:null,lp:null,wet:null,rv:null,seg:OM_CFG.mus.f1,want:0};
(function(){if(location.protocol==='file:')return;fetch(OM_CFG.mus.path).then(r=>r.ok?r.blob():Promise.reject(r.status)).then(b=>{if(b.size<1e4)return;const a=new Audio();a.preload='auto';
 a.src=URL.createObjectURL(new Blob([b],{type:'audio/mp4'}));a.preservesPitch=false;a.webkitPreservesPitch=false;a.addEventListener('canplay',()=>{OMM.el=a;OMM.file=true;},{once:true});a.load();}).catch(()=>{});})();
function ommGraph(){if(OMM.g)return true;if(!AU.ctx||!OMM.el)return false;const c=AU.ctx;
 try{const s=c.createMediaElementSource(OMM.el),lp=c.createBiquadFilter(),ws=c.createWaveShaper(),dry=c.createGain(),wet=c.createGain(),g=c.createGain(),rv=c.createGain();
  lp.type='lowpass';lp.frequency.value=22000;lp.Q.value=.9;const cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cv[i]=Math.tanh(x*6)*.8;}ws.curve=cv;
  wet.gain.value=0;g.gain.value=0;rv.gain.value=0;s.connect(lp);lp.connect(dry);lp.connect(ws);ws.connect(wet);dry.connect(g);wet.connect(g);g.connect(c.destination);g.connect(rv);rv.connect(AU.rev||c.destination);
  Object.assign(OMM,{g,lp,wet,rv});return true;}catch(e){console.warn('omega música:',e);return false;}}
function ommFx(o,tau){if(!OMM.g)return;const c=AU.ctx,t=c.currentTime;tau=tau||.25;
 if(o.lp!==undefined)OMM.lp.frequency.setTargetAtTime(o.lp,t,tau);if(o.dist!==undefined)OMM.wet.gain.setTargetAtTime(o.dist,t,tau);if(o.rev!==undefined)OMM.rv.gain.setTargetAtTime(o.rev,t,tau);
 if(o.rate!==undefined&&OMM.el)OMM.el.playbackRate=o.rate;}
function ommSeg(k){const s=OM_CFG.mus[k];if(!s||!OMM.el)return;OMM.seg=s;const d=OMM.el.duration;if(d&&isFinite(d)){const a=OMM.el.currentTime;if(a<s[0]*d||a>s[1]*d-.2)OMM.el.currentTime=s[0]*d;}}
function ommPlay(){if(!OMM.file||!ommGraph())return false;const a=OMM.el;if(!OMM.on){OMM.on=true;if(OMM.boss!==G.boss||OMM.fresh){OMM.boss=G.boss;OMM.fresh=0;a.currentTime=0;OMM.seg=OM_CFG.mus.f1;}a.play().catch(()=>{OMM.on=false;});}
 OMM.g.gain.setTargetAtTime(OM_CFG.mus.vol,AU.ctx.currentTime,.4);return true;}
function ommStop(hard){if(!OMM.on)return;OMM.on=false;if(!OMM.g)return;const t=AU.ctx.currentTime;OMM.g.gain.cancelScheduledValues(t);
 if(hard){OMM.g.gain.setValueAtTime(0,t);OMM.el.pause();}else{OMM.g.gain.setTargetAtTime(0,t,.25);setTimeout(()=>{if(!OMM.on)OMM.el.pause();},1400);}}
function ommReset(){ommFx({lp:22000,dist:0,rev:0,rate:1},.05);}
{const sm=setMusic;setMusic=function(n){if(n==='omega'&&OMM.file&&AU.ctx){sm(null);if(ommPlay())return;}
 if(OMM.on)ommStop(n===null&&OM.B&&OM.B.dying);return sm(n);};}
{const sp=setPaused;setPaused=function(v){sp(v);if(OMM.on&&OMM.el){if(v)OMM.el.pause();else OMM.el.play().catch(()=>{});}};}
{const pd=playerDie;playerDie=function(){if(G.boss===OM.B)OMM.fresh=0;return pd.apply(this,arguments);};}
setInterval(()=>{const a=OMM.el;if(!OMM.on||!a)return;const d=a.duration;if(!d||!isFinite(d))return;const s=OMM.seg;if(a.currentTime>=s[1]*d-.15||a.ended){a.currentTime=s[0]*d;if(a.paused&&!paused)a.play().catch(()=>{});}},100);

// ---------- visual da arena: neblina −70%, céu de vácuo (Fase 2), breu do supremo ----------
function omLookSave(){if(OM.look)return;OM.look={fogD:scene.fog.density,fogC:scene.fog.color.getHex(),uv:skyMat.uniforms.uVoid.value,ubh:skyMat.uniforms.uBH.value,
 L:scene.children.filter(o=>o.isLight).map(l=>[l,l.intensity])};}
function omLookApply(){const L=OM.look,B=OM.B;if(!L||!B)return;const K=B.K,dark=!!K.ultOn,p2=!!K.p2;
 scene.fog.density=L.fogD*OM_CFG.fogK;scene.fog.color.setHex(dark?0x000000:p2?0x05020c:L.fogC);skyMat.uniforms.uVoid.value=dark||p2?1:L.uv;skyMat.uniforms.uBH.value=p2?1.9:L.ubh;
 L.L.forEach(([l,i])=>l.intensity=i*(dark?.06:p2?.6:1));
 if(dark&&!OM.aura){const pet=TPS.act===8&&TPS.pet(8);OM.aura=glowSprite(pet?C(2,1.4,.8):C(1.4,1,2.4),pet?16:9);OM.aura.position.y=1.2;player.add(OM.aura);}
 else if(!dark&&OM.aura){player.remove(OM.aura);OM.aura=null;}}
function omLookRestore(){const L=OM.look;if(!L)return;scene.fog.density=L.fogD;scene.fog.color.setHex(L.fogC);skyMat.uniforms.uVoid.value=L.uv;skyMat.uniforms.uBH.value=L.ubh;L.L.forEach(([l,i])=>l.intensity=i);
 if(OM.aura){player.remove(OM.aura);OM.aura=null;}OM.look=null;}

const omHud=document.createElement('div');omHud.style.cssText='position:fixed;left:50%;top:12%;transform:translateX(-50%);pointer-events:none;z-index:8;font:700 14px/1.4 monospace;letter-spacing:.12em;color:#f5d0fe;text-shadow:0 0 12px #a855f7;text-align:center;opacity:0;transition:opacity .4s';document.body.appendChild(omHud);
// aviso da cutscene: apertar [H] para ascender
const omPr=document.createElement('div');omPr.style.cssText='position:fixed;left:50%;bottom:16%;transform:translateX(-50%);pointer-events:none;z-index:60;text-align:center;font:800 22px/1.3 var(--serif,Georgia,serif);letter-spacing:.2em;color:#fde68a;text-shadow:0 0 14px #f59e0b,0 0 30px #a855f7;opacity:0;transition:opacity .5s';
omPr.innerHTML='ASCENDA<br><span style="font:700 13px/2 ui-monospace,monospace;letter-spacing:.3em;color:#e9d5ff">PRESSIONE [H] · A ETERNIDADE DESPERTA O SOBERANO DO VAZIO</span>';document.body.appendChild(omPr);
function omPrompt(on){omPr.style.opacity=on?1:0;if(on)omPr.animate([{filter:'brightness(1)'},{filter:'brightness(1.6)'},{filter:'brightness(1)'}],{duration:1400,iterations:Infinity});else omPr.getAnimations().forEach(a=>a.cancel());}
addEventListener('keydown',e=>{if(OM.waitH&&CN.on&&e.code==='KeyH'&&!e.repeat){OM.waitH=0;omPrompt(false);sfx('stinger');cineNext();}});
// requisitos para desafiar a Singularidade (último passo do protocolo)
function omReq(){const m=[];if(END.cycle<2)m.push('o 2º ciclo');if(P.weapon!==11)m.push('a Eternidade empunhada');
 const rf=typeof U_RF!=='undefined'&&U_RF[11];if(!rf||rf.p!==U_BEST)m.push('a Eternidade reforjada como Primordial');
 if(Object.keys(UPG_DEF).some(k=>UPG[k]<UPG_DEF[k].max))m.push('todas as melhorias permanentes no máximo');
 if(Object.keys(POT).some(k=>!(POT[k]>0)))m.push('as 3 poções da Aurelia ativas');return m;}

// =====================================================================
//  O CHEFE
// =====================================================================
function omMake(){if(OM.B)return OM.B;const M=window.OMEGA_MODEL,S=OM_CFG.S,SS=S*OM_CFG.SA,f=S/46;
 const B=bossBase({id:'omega',no:'Ω',name:'SINGULARIDADE_ÔMEGA',title:'Entidade Cósmica do Vazio Encarnado',maxHp:OM_CFG.hp,music:'omega',contact:40,roarP:.22,knockImmune:true,
  deathLine:'O horizonte... finalmente... se fecha.'});
 OM.B=B;const K=rbKit(B);B.pos=v3(...OM_CFG.base);
 const body=new THREE.Group();body.position.copy(B.pos);B.g.add(body);
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.5,flatShading:true,emissive:0x2a0a4a,emissiveIntensity:.8,side:THREE.DoubleSide});B.mats.push(mat);
 const part=n=>M&&M.parts.find(p=>p.name===n);
 const mk=(n,fb)=>{const pt=part(n),g=new THREE.Group();if(pt){g.position.set(pt.pv[0]*S,pt.pv[1]*S,pt.pv[2]*S);const m=new THREE.Mesh(omGeo(pt,S),mat);g.add(m);}else if(fb)g.add(fb());return g;};
 const pm=new THREE.MeshStandardMaterial({color:0x1a0b2e,emissive:0x581c87,emissiveIntensity:.8,metalness:.6,roughness:.3,flatShading:true});
 const torso=mk('torso',()=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.2*S,1),pm);m.position.y=.25*S;return m;}),head=mk('head',()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.3*S,.3*S,.03*S,32),pm);m.position.y=.5*S;return m;});
 body.add(torso,head);
 const anc=(x,y,z)=>{const o=new THREE.Object3D();o.position.set(x*S,y*S,z*S);body.add(o);return o;};
 // buraco negro da cabeça (preto absoluto, sem neblina) + disco de acreção dourado/violeta
 const bhMat=new THREE.MeshBasicMaterial({color:0x000000,fog:false});
 const mkDisk=()=>{const g=new THREE.Group(),bh=new THREE.Mesh(new THREE.SphereGeometry(4.6,28,20),bhMat);g.add(bh);const disk=new THREE.Group();disk.rotation.x=1.25;g.add(disk);
  const d1=new THREE.Mesh(new THREE.TorusGeometry(8.5,1.1,8,64),rbMat(OM_G,.85)),d2=new THREE.Mesh(new THREE.TorusGeometry(12,.5,6,64),rbMat(OM_V,.7)),d3=new THREE.Mesh(new THREE.RingGeometry(5,15,64),rbMat(C(1.6,.6,2.4),.25));
  d3.material.side=THREE.DoubleSide;disk.add(d1,d2,d3);const gl=glowSprite(C(1.6,.6,2.6),40);g.add(gl);g.scale.setScalar(f);return {g,bh,disk,d2,gl};};
 const hA=anc(.03,.82,-.14),cA=anc(0,.43,.06);const HD=mkDisk();hA.add(HD.g);const bh=HD.bh,disk=HD.disk,d2=HD.d2,hGl=HD.gl;
 const cG=new THREE.Group();cG.scale.setScalar(f);cA.add(cG);
 const cbh=new THREE.Mesh(new THREE.SphereGeometry(2.6,24,16),bhMat);cG.add(cbh);
 const cr=new THREE.Mesh(new THREE.TorusGeometry(3.8,.35,6,40),rbMat(OM_V,.9));cG.add(cr);const cGl=glowSprite(C(2,.5,3),16);cG.add(cGl);
 const headP=o=>hA.getWorldPosition(o||new V3()),chestP=o=>cA.getWorldPosition(o||new V3());
 // ---------- Âncora Gravitacional Projetada (hitbox do núcleo na borda norte) ----------
 const AH=v3(...OM_CFG.anchor);K.ap=AH.clone();K.apGoal=AH.clone();
 const aG=new THREE.Group();aG.add(new THREE.Mesh(new THREE.SphereGeometry(3,24,16),bhMat));
 const ar1=new THREE.Mesh(new THREE.TorusGeometry(5.2,.4,6,40),rbMat(OM_V,.9)),ar2=new THREE.Mesh(new THREE.TorusGeometry(7,.18,6,40),rbMat(OM_G,.8));aG.add(ar1,ar2,glowSprite(C(2,.6,3),22));B.g.add(aG);
 const teth=new THREE.Mesh(beamGeo,rbMat(OM_V,.45)),tethC=new THREE.Mesh(beamGeo,rbMat(OM_W,.6));B.g.add(teth,tethC);
 // ---------- garras: braço mirado do ombro até a mão (estica como vazio), sub-hitboxes ----------
 const qT=new THREE.Quaternion(),UP=v3(0,1,0);
 const claws=['armL','armR'].map((n,i)=>{const s=i?1:-1,pt=part(n);
  const A=new THREE.Group(),Bq=new THREE.Group(),Cs=new THREE.Group(),D=new THREE.Group();A.add(Bq);Bq.add(Cs);Cs.add(D);B.g.add(A);
  const hand=new V3(s*.12*SS,-.42*SS,.12*SS);
  if(pt){const m=new THREE.Mesh(omGeo(pt,SS),mat);D.add(m);const a=m.geometry.attributes.position.array;let mn=1e9;for(let k=1;k<a.length;k+=3)mn=Math.min(mn,a[k]);let c=0;hand.set(0,0,0);
   for(let k=0;k<a.length;k+=3)if(a[k+1]<mn+SS*.06){hand.x+=a[k];hand.y+=a[k+1];hand.z+=a[k+2];c++;}hand.divideScalar(Math.max(1,c));}
  else{for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.ConeGeometry(.012*SS,.1*SS,5),pm);m.position.copy(hand).add(v3(s*(-.03+k*.015)*SS,0,k*.01*SS));m.rotation.x=Math.PI;D.add(m);}
   const arm=new THREE.Mesh(new THREE.CylinderGeometry(.02*SS,.03*SS,hand.length(),6),pm);arm.position.copy(hand).multiplyScalar(.5);arm.quaternion.setFromUnitVectors(UP,hand.clone().normalize());D.add(arm);}
  const len=Math.max(1,hand.length()),d0=hand.clone().normalize(),r0=new THREE.Quaternion().setFromUnitVectors(d0,UP);Bq.quaternion.copy(r0);D.quaternion.copy(r0.clone().invert());
  const sh=anc(...(pt?pt.pv:[s*.15,.59,.09]));
  // lâminas duplas de fogo violeta (Fase 2)
  const bl=new THREE.Group();[-1,1].forEach(q=>{const c=new THREE.Mesh(new THREE.ConeGeometry(2.4,38,6),rbMat(q<0?OM_V:OM_P,.75));c.position.set(q*4,19,0);bl.add(c);});bl.visible=false;B.g.add(bl);
  return {i,s,A,Cs,sh,d0,len,bl,p:new V3(),tgt:new V3(s*(PLAT_R+40),PLAT_Y+48,-60),hp:OM_CFG.claw,down:0,ctrl:false};});
 K.claws=claws;
 const sphA={p:K.ap,r:OM_CFG.anchorR},sphC={p:new V3(),r:9*f},sphH={p:new V3(),r:6*f};B.sph=[sphA,sphC,sphH,{p:new V3(),r:OM_CFG.handR,claw:0},{p:new V3(),r:OM_CFG.handR,claw:1}];
 B.focus=o=>(o||new V3()).copy(K.ap);B.detail=(k,t,O,L)=>{chestP(L);O.copy(L).add(tmpB.set(Math.sin(t*.3)*300,-120,700));};
 const alive=()=>claws.filter(c=>c.down<=0),hk=()=>B.hp/B.maxHp,TK=()=>K.tk||1;
 K.tk=1;K.yOff=0;K.lean=0;
 B.chips=()=>{const c=[['HORIZONTE ENCARNADO '+Math.round(rbDef(B)*100)+'%','#c4b5fd']];
  claws.forEach(q=>c.push(q.down>0?['GARRA '+(q.s<0?'ESQ.':'DIR.')+' ROMPIDA '+Math.ceil(q.down)+'s','#fca5a5']:['GARRA '+(q.s<0?'ESQ.':'DIR.')+' '+Math.ceil(q.hp/1e6)+'M','#e9d5ff']));
  if(K.tr>0)c.push(['INCLINAÇÃO DO ABISMO · INVULNERÁVEL','#f0abfc']);if(K.gm)c.push([K.gm==='inv'?'GRAVIDADE INVERTIDA '+Math.ceil(K.gmT)+'s':'GRAVIDADE DIAGONAL '+Math.ceil(K.gmT)+'s','#93c5fd']);
  if(K.wipeOn)c.push(['SINGULARIDADE FAMINTA · '+(K.wdmg/1e6).toFixed(1)+'M / '+(OM_CFG.wipeDmg/1e6)+'M','#f87171']);
  if(OM.flame)c.push(['MARÉ DE CHAMAS · 20%/s NO CHÃO','#fb923c']);if(K.core)c.push(['NÚCLEO EXPOSTO · +75% CRÍTICO','#fde047']);if(OM.pun>0)c.push(['JANELA DE PUNIÇÃO','#86efac']);
  if(OM.sil>0)c.push(['ESCUDO ESTILHAÇADO '+OM.sil.toFixed(1)+'s','#f87171']);else if(OM.shHits)c.push(['ESCUDO '+OM.shHits+'/'+OM_CFG.shieldHits,'#fde68a']);
  if(OM.rup>0)c.push(['RUPTURA DE ARMADURA −50% '+OM.rup.toFixed(1)+'s','#f87171']);if(OM.idle>OM_CFG.idleT)c.push(['SENDO ARRASTADO · MEXA-SE','#f472b6']);
  else if(OM.campT>1.4)c.push(['FENDA SE FORMANDO · SAIA DAÍ','#f472b6']);return c;};
 // ---------- dano: garras, orbes do supremo, âncora, núcleo exposto, Wipe Check ----------
 B.dmgMod=(d,o,at,W)=>{if(K.tr>0){if(Math.random()<.2&&at)dmgText(at.clone().add(v3(0,1.5,0)),'INVULNERÁVEL','weak');return 0;}if(!at)return d;
  if(K.orbs){for(const q of K.orbs)if(q.alive&&q.p.distanceTo(at)<5){q.alive=false;q.m.visible=false;burst(q.p,OM_G,50,14,.6,1);sfx('chime');dmgText(q.p,'ORBE DOURADO','crit');if(K.orbs.every(z=>!z.alive))omParry(B,'orbs');return 0;}}
  let m=OM.pun>0?OM_CFG.punMul:1;
  for(const c of claws)if(c.down<=0&&c.p.distanceTo(at)<OM_CFG.handR+3){const dd=d*m;c.hp-=dd;if(c.hp<=0)omClawBreak(B,c);return dd;}
  const nearA=at.distanceTo(K.ap)<OM_CFG.anchorR+4;
  if(K.core&&(nearA||at.distanceTo(sphC.p)<sphC.r+4)){m*=OM_CFG.coreMul;if(Math.random()<.25)dmgText(at.clone().add(v3(0,2,0)),'NÚCLEO','crit');}
  const r=d*m;if(K.wipeOn&&nearA)K.wdmg+=r;return r;};
 B.vwin=()=>B.stunT>0||OM.pun>0;
 // ---------- animação ----------
 const hover=new V3(),dirT=new V3();
 const clawPose=(c,dt)=>{const shW=c.sh.getWorldPosition(omTmp2);
  if(!c.ctrl){hover.set(c.s*(PLAT_R+70)+Math.sin(B.t*.6+c.i)*10,PLAT_Y+80+Math.sin(B.t*.8+c.i*2)*8+K.yOff*.5,-90+Math.cos(B.t*.5+c.i)*12+K.lean*30);c.tgt.lerp(hover,Math.min(1,dt*2));}
  dirT.subVectors(c.tgt,shW);const dist=dirT.length()||1;dirT.divideScalar(dist);const sc=clamp(dist/c.len,.45,2.6);
  qT.setFromUnitVectors(c.d0,dirT);c.A.position.copy(shW);c.A.quaternion.copy(qT);c.Cs.scale.set(1,sc,1);c.p.copy(shW).addScaledVector(dirT,c.len*sc);
  c.A.visible=c.down<=0&&!K.hideC;c.bl.visible=c.A.visible&&!!K.p2;if(c.bl.visible){c.bl.position.copy(c.p);c.bl.quaternion.setFromUnitVectors(UP,dirT);c.bl.children.forEach((q,k)=>q.material.opacity=.55+.3*Math.sin(B.t*14+k*2));}
  B.sph[3+c.i].p.copy(c.down>0||!c.A.visible?tmpA.set(0,-999,0):c.p);
  if(c.down<=0&&c.A.visible&&Math.random()<dt*18)emit(c.p.x+rnd(-14,14),c.p.y+rnd(0,16),c.p.z+rnd(-14,14),0,rnd(6,16),0,Math.random()<.5?OM_V:C(.2,0,.4),rnd(6,11),1.3);};
 B.anim=(dt,bdt)=>{const t=B.t,dn=claws.some(c=>c.down>0);
  B.speedMul=(dn?OM_CFG.clawSpd:1);
  K.lean=lerp(K.lean,K.p2?1:0,Math.min(1,dt*.8));
  body.position.set(B.pos.x+Math.sin(t*.23)*4,B.pos.y+Math.sin(t*.4)*3+K.yOff,B.pos.z+K.lean*OM_CFG.leanZ);body.rotation.set(K.lean*OM_CFG.lean,Math.sin(t*.17)*.05,0);
  head.rotation.z=Math.sin(t*.31)*.04;disk.rotation.z+=dt*(K.ultOn?2.4:K.p2?1:.6);d2.rotation.z-=dt*.9;cr.rotation.z+=dt*1.4;hGl.material.opacity=.55+.15*Math.sin(t*2);
  const core=K.core?1:0;cGl.material.opacity=.5+.3*Math.sin(t*(core?9:3));cbh.scale.setScalar(core?.75+.1*Math.sin(t*9):1);
  // âncora + cordão até o peito
  K.ap.lerp(K.apGoal,Math.min(1,dt*2.2));aG.position.copy(K.ap);ar1.rotation.x+=dt*2;ar1.rotation.y+=dt*1.3;ar2.rotation.y-=dt*2.4;aG.scale.setScalar(K.wipeOn?1.6+.2*Math.sin(t*12):core?1.3:1);
  const cp=chestP(omTmp);for(const m of [teth,tethC]){m.position.copy(K.ap);m.lookAt(cp);}const tl=K.ap.distanceTo(cp);teth.scale.set(2.2+.6*Math.sin(t*5),2.2+.6*Math.sin(t*5),tl);tethC.scale.set(.5,.5,tl);
  teth.visible=tethC.visible=!K.dead;aG.visible=!K.dead;
  if(Math.random()<.5){const q=omTmp2.copy(cp).lerp(K.ap,Math.random());emit(q.x+rnd(-2,2),q.y+rnd(-2,2),q.z+rnd(-2,2),0,0,0,Math.random()<.5?OM_V:OM_G,1.2,.5);}
  for(const c of claws)clawPose(c,dt);
  chestP(sphC.p);headP(sphH.p);
  // corpo inferior: dissolve em chamas roxas do vazio
  if(B.g.visible&&!K.dead)for(let k=0;k<5;k++){const a=rnd(0,6.283),r=rnd(2,11)*f;emit(body.position.x+Math.cos(a)*r,B.pos.y+K.yOff+rnd(-30,90),body.position.z+Math.sin(a)*r*.7,rnd(-8,8),rnd(45,100),rnd(-8,8),Math.random()<.35?C(.08,0,.15):Math.random()<.5?OM_V:OM_P,rnd(24,44),rnd(1.2,2),-8);}
  if(B.g.visible&&Math.random()<.7){const h=sphH.p,a=rnd(0,6.283);emit(h.x+Math.cos(a)*14*f,h.y+rnd(-18,18),h.z+Math.sin(a)*14*f*.35,-Math.cos(a)*90,0,-Math.sin(a)*30,Math.random()<.5?OM_G:OM_V,14,1.2);}
  if(OM.flame&&B.g.visible){flm.visible=true;flm.material.opacity=.22+.08*Math.sin(t*7);for(let k=0;k<4;k++){const a=rnd(0,6.283),r=Math.sqrt(Math.random())*PLAT_R;emit(Math.cos(a)*r,PLAT_Y+.3,Math.sin(a)*r,0,rnd(3,7),0,Math.random()<.5?OM_V:C(2.8,.6,2),1.1,.8);}}else flm.visible=false;};
 const flmG=new THREE.CircleGeometry(PLAT_R+2,64);flmG.rotateX(-Math.PI/2);const flm=new THREE.Mesh(flmG,rbMat(C(1.6,.3,2.2),.25));flm.position.y=PLAT_Y+.25;flm.visible=false;B.g.add(flm);
 // =====================================================================
 //  ATAQUES (cabeça, tórax e garras atacam juntos)
 // =====================================================================
 const ATK={};const R6=OM_CFG.reach;
 // tudo nasce em volta do jogador, onde ele estiver (plataforma, ilhas ou céu aberto)
 const pY=()=>P.onGround?P.pos.y:P.pos.y-.2;
 const disc=(c,r,col)=>{const g=new THREE.CircleGeometry(r,48);g.rotateX(-Math.PI/2);const q=K.mesh(g,col||OM_V,.12);q.m.position.set(c.x,c.y+.3,c.z);return q;};
 const slamFx=(p,big)=>{shake=Math.max(shake,big?1.6:.9);sfx('boom',big?1.2:.8);if(big){sfx('heavy');flash(.25,.5);}dfDebris(p.clone(),big?30:14,OM_V,{solid:0x1a0b2e,geo:'tet',speed:14,grav:18,s0:.5,s1:1.6,life:2});ringFx(p.clone().setY(p.y+.5),OM_V,big?60:24,1,false);};
 const pred=k=>{const q=P.pos.clone().addScaledVector(P.vel,k);q.y=pY();return q;};
 const near=(p,r,h)=>!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<r&&Math.abs(P.pos.y-p.y)<(h||6);
 // A · Cabeça + Garra Esq. — Varredura de Quasar (3 lasers giratórios) + Guilhotina (esmaga 45 u + 3 ondas rasteiras)
 ATK.cA=()=>{const c=claws[0].down>0?null:claws[0],tk=TK(),imp=pred(.9),hm=disc(imp,45),st=c?c.tgt.clone():null,hi=imp.clone().add(v3(0,90,-30)),T1=1.7*tk,T2=T1+.55;
  const L=[0,1,2].map(()=>K.beam(OM_G,1.5)),link=K.beam(OM_V,1),hub=v3(P.pos.x,P.onGround?P.pos.y+OM_CFG.laserH:P.pos.y+1.2,P.pos.z),LT=1.4*tk,a0=rnd(0,6.283),dir=Math.random()<.5?1:-1;let hc=0,done=0,wv=0;if(c)c.ctrl=true;
  return {name:'VARREDURA DE QUASAR + GUILHOTINA',cd:3,upd(dt,t){hc-=dt;const on=t>=LT&&t<LT+5.2,ang=a0+dir*clamp((t-LT)/5.2,0,1)*4.2;
    L.forEach((b,k)=>{const q=ang+k*2.0944,e=omTmp.set(Math.cos(q)*R6,0,Math.sin(q)*R6).add(hub);if(t>=LT+5.2){b.set(hub,hub,true);return;}b.set(hub,e,!on);
     if(on&&hc<=0&&!P.dead&&pointSegDist(pChest(tmpC),hub,e)<2.3){if(omHit(.8,hub)==='hit')hc=1.1;}});
    if(t<LT+5.2)link.set(headP(),hub,!on);else link.set(hub,hub,true);if(on)shake=Math.max(shake,.15);
    hm.m.material.opacity=t<T2?.1+.12*Math.abs(Math.sin(t*(t>T1?14:6))):Math.max(0,.3-(t-T2));
    if(c&&c.down<=0){if(t<T1)c.tgt.lerpVectors(st,hi,easeO(clamp(t/(T1*.8),0,1)));else if(t<T2)c.tgt.lerpVectors(hi,imp,easeI((t-T1)/(T2-T1)));else if(t<T2+3)c.tgt.copy(imp);else c.ctrl=false;}
    if(t>=T2&&!done){done=1;slamFx(imp,true);if(near(imp,45,7))omHit(.7,imp,{col:true});if(c){OM.pun=3;K.vw=3;}}
    if(done&&wv<3&&t>=T2+.1+wv*.65){wv++;K.ring(imp.clone(),{r:4,v:34,max:260,dmg:omPct(.45),col:OM_V,h:1.6});sfx('heavy');shake=Math.max(shake,.5);}
    return t>=Math.max(LT+5.4,T2+3.2);},kill(){L.forEach(b=>b.kill());link.kill();hm.kill();if(c)c.ctrl=false;}};};
 // B · Tórax + Garra Dir. — Bullet-Hell Espiral (72 estilhaços teleguiados) + Prisão de Vazio (4 poças que congelam 1,5 s)
 ATK.cB=()=>{const c=claws[1].down>0?null:claws[1],tk=TK(),st=c?c.tgt.clone():null,ts=[1,1.75,2.5,3.25].map(x=>x*tk),pp=[],sl=[];let sh=0;if(c)c.ctrl=true;
  // longe do núcleo, os estilhaços saem de uma fenda aberta perto do jogador
  const src=P.pos.distanceTo(K.ap)<110?null:P.pos.clone().add(omTmp.copy(K.ap).sub(P.pos).setY(0).normalize().multiplyScalar(40)).add(v3(0,12,0));
  let rift=null;if(src){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TorusGeometry(4,.4,6,32),rbMat(OM_P,.95)),new THREE.Mesh(new THREE.SphereGeometry(2,16,12),bhMat));g.position.copy(src);g.lookAt(P.pos);rift=K.grp(g);}
  return {name:'BULLET-HELL ESPIRAL + PRISÃO DE VAZIO',cd:3.2,upd(dt,t){
    if(t>.8&&sh<72){const want=Math.min(72,Math.floor((t-.8)*30)+1),o=src||K.ap;while(sh<want){const a=sh*.55+(sh%3)*2.0944;bullet(o.x,o.y,o.z,Math.cos(a)*15,rnd(-1,3),Math.sin(a)*15+(src?0:7),{r:.75,life:8,dmg:omPct(.25),home:.55,col:OM_P});sh++;}if(Math.random()<.4)sfx('glitch');}
    for(let i=0;i<4;i++){if(!pp[i]&&t>=ts[i]-.65*tk){pp[i]=pred(.6);telegraph(pp[i],7,.65*tk,C(.8,.2,1.6));}
     if(pp[i]&&!sl[i]&&t>=ts[i]){sl[i]=1;slamFx(pp[i],false);omPool(pp[i],7,7);if(near(pp[i],7,5))omHit(.35,pp[i],{col:true});}}
    if(c&&c.down<=0){const i=sl.length<4?sl.length:-1,tp=i>=0?pp[i]:null;if(tp){const lt=ts[i]-t;c.tgt.lerp(lt>.16?omTmp.copy(tp).add(v3(0,40,-10)):tp,Math.min(1,dt*(lt>.16?6:30)));}else if(t>3.6)c.tgt.lerp(st,Math.min(1,dt*2));}
    return t>4.6&&sh>=72;},kill(){if(c)c.ctrl=false;if(rift)rift.kill();}};};
 function omPool(p,r,life){const g=new THREE.CircleGeometry(1,32);g.rotateX(-Math.PI/2);const q=K.mesh(g,C(.6,.1,1),.55);q.m.position.set(p.x,p.y+.15,p.z);q.m.scale.setScalar(r);
  q.upd=dt=>{if(q.t>life||!q.m){q.kill();return;}q.m.material.opacity=.55*Math.min(1,(life-q.t)*2);if(Math.random()<.3)emit(p.x+rnd(-r,r)*.7,p.y+.3,p.z+rnd(-r,r)*.7,0,rnd(.5,2),0,C(.3,0,.6),1,.8);
   if(!P.dead&&P.dashT<=0&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<r&&Math.abs(P.pos.y-p.y)<1.5){OM.frz=1.5;burst(P.pos,OM_V,30,8,.5,.8);sfx('heavy');toast('PRISÃO DE VAZIO<small>imóvel por 1,5 s</small>',1);q.kill();}};return q;}
 // C · Ambas as Garras + Cabeça — Placas Tectônicas (corredor estreito em volta do jogador) + Chuva de Meteoros (14)
 ATK.cC=()=>{const tk=TK(),T1=1.2*tk,H=120,corr=6.5,W0=110,c0=P.pos.clone(),y0=pY(),ws=[-1,1].map(s=>{const q=K.mesh(new THREE.BoxGeometry(4,H,R6*2),OM_V,.5);q.m.position.set(c0.x+s*W0,y0-H*.35+H/2,c0.z);q.s=s;return q;});
  const cs=alive();cs.forEach(c=>c.ctrl=true);let hit=0,n=0;const ms=[];
  return {name:'PLACAS TECTÔNICAS + CHUVA DE METEOROS · DASH NA PLACA = CONTRA-ATAQUE',cd:3.4,upd(dt,t){const k=clamp((t-T1)/2,0,1),op=t>7.4?clamp((t-7.4)/.8,0,1):0,wx=lerp(lerp(W0,corr,easeIO(k)),W0,op);
    ws.forEach(q=>{if(q.br){if(q.m)q.m.visible=false;return;}q.m.position.x=c0.x+q.s*wx;q.m.material.opacity=t<T1?.15+.15*Math.sin(t*16):.55*(1-op);if(t>=T1&&Math.random()<.5)emit(c0.x+q.s*wx,y0+rnd(-20,60),c0.z+rnd(-120,120),-q.s*3,rnd(0,3),0,OM_V,1.6,.6);});
    cs.forEach(c=>{if(c.down<=0)c.tgt.lerp(omTmp.set(c0.x+c.s*(wx+10),y0+30,P.pos.z),Math.min(1,dt*5));});
    const dx=P.pos.x-c0.x;
    if(t>=T1&&op<1){shake=Math.max(shake,.25);if(!P.dead&&Math.abs(dx)>wx-1.6&&Math.abs(dx)<wx+30){const sd=dx<0?-1:1,W=ws[sd<0?0:1];
      // CONTRA-DASH TECTÔNICO: dash encostado na placa estilhaça a parede (passa livre) e fere o chefe
      if(W.br){}
      else if(P.dashT>0){W.br=1;const wp=v3(c0.x+sd*wx,P.pos.y+2,P.pos.z);dfDebris(wp,40,OM_V,{solid:0x1a0b2e,geo:'tet',speed:22,grav:10,s0:.6,s1:2.4,spread:8,life:2.4});
       for(let z=-40;z<=40;z+=10)burst(v3(wp.x,wp.y+rnd(-4,20),wp.z+z),OM_V,14,10,.5,.8);sfx('boom',1);omWallCounter(B,wp,OM_CFG.wallCut,'CONTRA-DASH TECTÔNICO');}
      else{if(!hit&&omHit(.85,v3(c0.x+sd*wx,P.pos.y,P.pos.z),{col:true})==='hit')hit=1;P.pos.x=c0.x+sd*(wx-1.7);}}}
    if(t>3.3*tk&&n<14&&t>3.3*tk+n*.25){n++;const tg=v3(c0.x+rnd(-corr+1.5,corr-1.5),pY(),P.pos.z+P.vel.z*.6+rnd(-6,6));telegraph(tg,5.5,1*tk,OM_G);
     const m=K.mesh(new THREE.IcosahedronGeometry(2.4,1),OM_G,.95);const s0=headP();m.m.position.copy(s0);ms.push({m,tg,t:0,s:s0});}
    for(const q of ms){if(q.done)continue;q.t+=dt;const kk=clamp(q.t/(1*tk),0,1);if(q.m.m){q.m.m.position.lerpVectors(q.s,q.tg,kk*kk);if(Math.random()<.7)emit(q.m.m.position.x,q.m.m.position.y,q.m.m.position.z,0,12,0,OM_G,2,.4);}
     if(kk>=1){q.done=1;q.m.kill();burst(q.tg,OM_G,30,12,.5,.9);sfx('boom',.6);shake=Math.max(shake,.5);if(near(q.tg,5.5,6))omHit(.45,q.tg);}}
    if(t>7.6)cs.forEach(c=>c.ctrl=false);
    return t>8.3&&n>=14&&ms.every(q=>q.done);},kill(){ws.forEach(q=>q.kill());cs.forEach(c=>c.ctrl=false);ms.forEach(q=>{if(q.m.m)q.m.kill();});}};};
 // D · Tórax (contra-janela) — Maré Gravitacional: puxa a um ponto 4 s, implode; dash no instante = Contra-Dash de Acreção (−25M)
 ATK.cD=()=>{const tk=TK(),cp=P.pos.clone().add(omTmp.copy(K.ap).sub(P.pos).setY(0).normalize().multiplyScalar(18));cp.y=pY();let n=0,cnt=0,res=0;
  return {name:'MARÉ GRAVITACIONAL',cd:3.5,upd(dt,t){OM.pull=t<4?10:0;OM.pullTo=t<4?cp:null;
    if(t<4){if(Math.random()<.8){const a=rnd(0,6.283),r=rnd(20,70);emit(cp.x+Math.cos(a)*r,cp.y+rnd(1,25),cp.z+Math.sin(a)*r,-Math.cos(a)*r*.8,0,-Math.sin(a)*r*.8,Math.random()<.5?OM_V:OM_G,1,1);}
     if(t>n*1.1*tk&&n<3){n++;const g0=rnd(0,6.283);K.ring(cp,{r:8,v:9,max:100,dmg:omPct(.18),col:OM_P,gaps:[g0,g0+Math.PI*.9],gw:.32,h:2});sfx('glitch');}
     if(t>3.3){shake=Math.max(shake,(t-3.3)*1.2);if(!this.cue){this.cue=1;ringFx(cp.clone().setY(cp.y+2),OM_G,30,.7,false);tone('sine',220,880,.7,.15,AU.rev);}}}
    if(t>3.72&&t<4.32&&P.dashT>0&&!cnt){cnt=1;B.hp=Math.max(1,B.hp-OM_CFG.implo);dmgText(K.ap.clone().add(v3(0,6,0)),'-'+fmt(OM_CFG.implo),'crit');burst(pChest(new V3()),OM_G,40,12,.5,.8);sfx('parry');
     const bm=K.beam(OM_G,2.4);bm.set(pChest(new V3()),K.ap,false);setTimeout(()=>bm.kill(),450);toast('CONTRA-DASH DE ACREÇÃO<small>a onda volta contra o núcleo · −25M</small>',1.6);}
    if(t>=4.05&&!res){res=1;OM.pull=0;OM.pullTo=null;dfNova(cp.clone().setY(cp.y+3),OM_V,30,2,.5,.8);flash(.4,.5);shake=1.4;sfx('boom',1);tone('sine',60,30,1,.3);
     if(!cnt&&near(cp,48,25))omHit(.6,cp,{col:true});}
    return t>4.6;},kill(){OM.pull=0;OM.pullTo=null;}};};
 // ---------- FASE 2 ----------
 // Miragem de Singularidade: 2 discos falsos + o real projetam cruzes (+ e X) de cortinas de quasar em volta do jogador
 ATK.mir=()=>{const tk=TK(),T1=1.5*tk,T2=T1+2.6,a0=rnd(0,.78),c0=P.pos.clone(),y0=pY(),HC=240,cen=[c0.clone(),c0.clone().add(v3(-rnd(26,40),0,rnd(-24,24))),c0.clone().add(v3(rnd(26,40),0,rnd(-24,24)))];let hc=0;
  const fk=[-1,1].map(s=>{const D=mkDisk();D.g.position.set(s*560,430,-480);D.g.scale.setScalar(.01);return Object.assign(K.grp(D.g),{D,s});});
  const src=()=>[headP(),fk[0].D.g.position,fk[1].D.g.position];const links=cen.map((c,i)=>K.beam(i?OM_V:OM_G,1.2));
  const lines=[];cen.forEach((c,i)=>{for(let j=0;j<4;j++){const a=a0+i*.35+j*Math.PI/4,pl=K.mesh(new THREE.PlaneGeometry(R6*2,HC),i?OM_V:OM_G,.06);pl.m.material.side=THREE.DoubleSide;pl.m.position.set(c.x,y0+HC*.35,c.z);pl.m.rotation.y=-a;
   const bm=K.beam(OM_W,.5);lines.push({c,dx:Math.cos(a),dz:Math.sin(a),pl,bm});}});
  return {name:'MIRAGEM DE SINGULARIDADE',cd:3,upd(dt,t){hc-=dt;const on=t>=T1&&t<T2,fade=t>=T2?Math.max(0,1-(t-T2)*3):1;
    fk.forEach(q=>{if(!q.g)return;q.g.scale.setScalar(f*.55*clamp(t/.8,0,1)*fade+.01);q.D.disk.rotation.z+=dt*2;});
    const S3=src();links.forEach((b,i)=>{const c=cen[i];b.set(S3[i],omTmp.set(c.x,y0+20,c.z),!on);if(t>=T2)b.set(S3[i],S3[i],true);});
    for(const L of lines){L.pl.m.material.opacity=(t<T1?.05+.08*Math.abs(Math.sin(t*14)):on?.42:.42*fade);const e=omTmp.set(L.dx*R6,0,L.dz*R6);
     L.bm.set(omTmp2.set(L.c.x-e.x,y0+1,L.c.z-e.z),v3(L.c.x+e.x,y0+1,L.c.z+e.z),!on);if(t>=T2)L.bm.set(L.c,L.c,true);
     if(on&&hc<=0&&!P.dead&&Math.abs(P.pos.y-(y0+HC*.35))<HC/2&&Math.abs((P.pos.x-L.c.x)*L.dz-(P.pos.z-L.c.z)*L.dx)<1.8){
      // atravessar uma cortina com o dash: contra-dash (uma vez por cortina)
      if(P.dashT>0){if(!L.cn){L.cn=1;L.pl.m.material.opacity=.1;omWallCounter(B,P.pos,OM_CFG.mirCut,'CONTRA-DASH DA MIRAGEM');}hc=Math.max(hc,.4);}
      else if(omHit(.8,v3(P.pos.x,P.pos.y,P.pos.z),{col:true})==='hit')hc=1.2;}}
    if(on)shake=Math.max(shake,.2);if(t>=T1&&!this.go){this.go=1;sfx('roar',.3);flash(.2,.3);}
    return t>=T2+.4;},kill(){fk.forEach(q=>q.kill&&q.kill());links.forEach(b=>b.kill());lines.forEach(L=>{L.pl.kill();L.bm.kill();});}};};
 // Wipe Check · Singularidade Faminta: 6 s de sucção; 18M no núcleo ou parry no pulso final, senão morte (em qualquer lugar)
 ATK.wipe=()=>{const PT=5.5;K.wipeOn=1;K.wdmg=0;K.wipeOk=0;K.apGoal.set(0,PLAT_Y+7,0);const cp=v3(0,PLAT_Y,0);ommFx({lp:OM_CFG.mus.lp},.3);clearBullets();
  toast('SINGULARIDADE FAMINTA<small>cause '+fmt(OM_CFG.wipeDmg)+' de dano no núcleo ou bloqueie o pulso final</small>',3);sfx('roar',.4);
  const win=how=>{K.wipeOk=1;K.wipeOn=0;dfNova(K.ap.clone(),OM_G,2,40,.6,.9);flash(.6,.6);sfx('parry');sfx('stinger');toast((how==='dmg'?'O VÓRTICE SE DESFAZ':'PARRY PERFEITO')+'<small>a Singularidade recua · janela de punição</small>',2);OM.pun=3;K.vw=3;};
  return {name:'',cd:2.5,upd(dt,t){K.wipeT=t;if(!K.wipeOn)return t>.3;OM.pullTo=cp;OM.pull=5+t+Math.hypot(P.pos.x,P.pos.z)*.25;shake=Math.max(shake,.2+t*.06);
    if(Math.random()<.9){const a=rnd(0,6.283),r=rnd(25,90);emit(Math.cos(a)*r,PLAT_Y+rnd(1,30),Math.sin(a)*r,-Math.cos(a)*r*1.2+Math.sin(a)*10,-2,-Math.sin(a)*r*1.2-Math.cos(a)*10,Math.random()<.5?OM_V:C(.1,0,.2),1.4,.8);}
    if(K.wdmg>=OM_CFG.wipeDmg){win('dmg');return false;}
    if(t>=PT-.7&&!this.cue){this.cue=1;ringFx(K.ap.clone(),OM_G,26,.7,true);tone('sine',880,1760,.3,.15,AU.rev);}
    if(P.blocking&&OM.sil<=0&&Math.abs(t-PT)<.4&&!P.dead){win('parry');return false;}
    if(t>=OM_CFG.wipeDur){K.wipeOn=0;dfNova(K.ap.clone(),OM_V,4,90,.8,.9);flash(1,1);shake=2;sfx('boom',1.4);if(!P.dead){P.hp=0;dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.6),'DEVORADO','weak');playerDie();}return true;}
    return false;},kill(){K.wipeOn=0;OM.pull=0;OM.pullTo=null;K.apGoal.set(...OM_CFG.anchor);K.wt=OM_CFG.wipeEvery;ommFx({lp:22000},.3);}};};
 // ---------- SUPREMO · Fim do Universo Observável (8,5 s de breu, centrado no jogador) ----------
 const cring=(c,r0,dur)=>{const tg=new THREE.TorusGeometry(1,.03,5,96);tg.rotateX(-Math.PI/2);const g=new THREE.Group();g.add(new THREE.Mesh(tg,rbMat(OM_P,.95)));
  const w=new THREE.Mesh(new THREE.CylinderGeometry(1,1,2.2,96,1,true),rbMat(OM_P,.28));w.material.side=THREE.DoubleSide;w.position.y=1.1;g.add(w);g.position.copy(c).setY(c.y+.2);const q=K.grp(g);let hit=0;
  q.upd=dt=>{const r=r0*(1-q.t/dur);if(r<=1){q.kill();return;}g.scale.set(r,1,r);if(!hit&&!P.dead){const d=Math.hypot(P.pos.x-c.x,P.pos.z-c.z),gh=P.pos.y-c.y;if(Math.abs(d-r)<1.2&&gh<2.2&&gh>-3){hit=1;omHit(.45,c);}}};return q;};
 ATK.ult=()=>{const H=320,WT0=2.2,WT=4.4,PT=7.9,c0=P.pos.clone(),y0=pY(),W0=150;let wq=null,wHit=0,wMsg=0,ri=0,qi=0;const rings=[1.5,3,4.5],quakes=[2,3,4,5,6,7];K.ultOn=1;
  return {name:'',cd:2.5,upd(dt,t){
    if(!this.f0){this.f0=1;clearBullets();cineNarr('FIM DO UNIVERSO OBSERVÁVEL');tone('sine',40,28,3.5,.4);omLookApply();ommFx({rate:OM_CFG.mus.pitch,rev:1.2},.4);
     K.orbs=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6,1),rbMat(OM_G,1));m.add(glowSprite(OM_G,8));const q=K.grp(m);return {m,q,alive:true,p:new V3(),i};});
     toast('FIM DO UNIVERSO OBSERVÁVEL<small>ESPAÇO no anel · SHIFT pela parede · BLOQUEIO no pulso dourado (ou quebre os 3 orbes)</small>',3.4);}
    if(t>1.4&&!this.n0){this.n0=1;cineNarr(null);}
    // os orbes orbitam o jogador (alcançáveis em qualquer lugar)
    if(K.orbs)K.orbs.forEach(o=>{if(!o.alive)return;const a=B.t*1.1+o.i*2.094;o.p.set(P.pos.x+Math.cos(a)*14,P.pos.y+3+Math.sin(a*1.3)*2,P.pos.z+Math.sin(a)*14);o.m.position.copy(o.p);o.m.rotation.y+=dt*3;});
    shake=Math.max(shake,.15);
    if(ri<rings.length&&t>=rings[ri]){ri++;cring(v3(P.pos.x,pY(),P.pos.z),120,3.2);sfx('glitch');}
    if(qi<quakes.length&&t>=quakes[qi]-.6){const i=qi++,cl=claws[i%2].down<=0?claws[i%2]:claws[(i+1)%2];const tp=pred(.4);telegraph(tp,9,.6,OM_V);
     K.add({t:0,upd(dt){if(cl.down<=0){cl.ctrl=true;cl.tgt.lerp(this.t<.45?omTmp.copy(tp).add(v3(0,40,-10)):tp,Math.min(1,dt*(this.t<.45?6:30)));}
      if(this.t>=.6&&!this.d){this.d=1;slamFx(tp,false);K.ring(tp.clone(),{r:3,v:32,max:160,dmg:omPct(.3),col:OM_V,h:1.6});if(near(tp,9,5))omHit(.45,tp,{col:true});}
      if(this.t>1.1){cl.ctrl=false;K.rm(this);}},kill(){cl.ctrl=false;}});}
    // parede colossal de quasar: atravessa o céu inteiro; só passa com os i-frames do dash
    if(t>=WT0-1&&!wq){const g=new THREE.Group(),pl=new THREE.Mesh(new THREE.PlaneGeometry(R6*2,H),rbMat(OM_G,.5));pl.rotation.y=Math.PI/2;pl.position.y=H*.3;pl.material.side=THREE.DoubleSide;g.add(pl);
     const p2=new THREE.Mesh(new THREE.PlaneGeometry(R6*2,H),rbMat(OM_V,.35));p2.rotation.y=Math.PI/2;p2.position.set(-2,H*.3,0);p2.material.side=THREE.DoubleSide;g.add(p2);g.position.set(c0.x-W0,y0,c0.z);wq=K.grp(g);sfx('roar',.3);}
    if(wq&&wq.g){const k=clamp((t-WT0)/WT,0,1),wx=lerp(c0.x-W0,c0.x+W0,k);wq.g.position.x=wx;wq.g.children[0].material.opacity=t<WT0?.12+.1*Math.sin(t*20):.5;
     if(Math.random()<.9)emit(wx,y0+rnd(-40,120),P.pos.z+rnd(-90,90),rnd(2,6),rnd(-1,1),0,Math.random()<.5?OM_G:OM_V,1.6,.5);
     if(t>=WT0&&k<1&&!wHit&&!P.dead&&Math.abs(P.pos.x-wx)<1.7&&Math.abs(P.pos.y-(y0+H*.3))<H/2){const r=hurtPlayer(omPct(.95),v3(wx,P.pos.y,P.pos.z),{unblockable:true});
      if(r==='hit')wHit=1;else if(r==='dodge'&&!wMsg){wMsg=1;dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.6),'ATRAVESSOU!','crit');sfx('chime');omWallCounter(B,P.pos,OM_CFG.quasarCut,'CONTRA-DASH DO QUASAR');}}}
    if(t>=PT-.8&&!this.pc){this.pc=1;ringFx(pChest(new V3()),OM_G,30,.8,true);dfNova(pChest(new V3()),OM_G,24,2,.6,.8);tone('sine',880,1760,.3,.15,AU.rev);toast('PULSO DOURADO<small>BLOQUEIE!</small>',.8);}
    if(P.blocking&&OM.sil<=0&&Math.abs(t-PT)<.38&&!P.dead){omParry(B,'parry');return true;}
    if(t>PT+.38&&!this.miss){this.miss=1;dfNova(pChest(new V3()),OM_W,2,110,.7,.9);flash(.7,.7);shake=1.6;sfx('boom',1.3);if(!P.dead)omHit(.7,K.ap,{ub:true});}
    return t>=8.5;},
   kill(){K.ultOn=0;if(wq)wq.kill();if(K.orbs)K.orbs.forEach(o=>o.q.kill());K.orbs=null;cineNarr(null);omLookApply();ommFx({rate:1,rev:0},.6);claws.forEach(c=>c.ctrl=false);}};};
 B.ATK=ATK;
 // ---------- linhas passivas: anti-camp, gravidade, wipe, chamas ----------
 const camp=dt=>{if(OM.pullTo||K.ultOn||K.wipeOn||P.dead){OM.campT=0;OM.campP.copy(P.pos);return;}
  if(P.pos.distanceTo(OM.campP)<OM_CFG.campR)OM.campT+=dt;else{OM.campT=0;OM.campP.copy(P.pos);}
  if(OM.campT>=OM_CFG.camp){OM.campT=0;OM.campP.copy(P.pos);const p=P.pos.clone().addScaledVector(fwdFlat(),-3);
   const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TorusGeometry(2.6,.35,6,32),rbMat(OM_V,.95)),new THREE.Mesh(new THREE.SphereGeometry(1.4,16,12),bhMat));g.position.copy(p).setY(P.pos.y+1.3);g.lookAt(P.pos.x,P.pos.y+1.3,P.pos.z);
   const q=K.grp(g);sfx('portal');tone('sawtooth',90,40,.4,.2);
   q.upd=dt=>{g.scale.setScalar(.4+q.t*2.5);if(q.t>=.4&&!q.d){q.d=1;dfNova(g.position.clone(),OM_V,6,1,.3,.8);if(!P.dead&&P.pos.distanceTo(p)<6.5){const r=hurtPlayer(omPct(OM_CFG.campDmg),p,{unblockable:true});
     if(r==='hit'){OM.rup=OM_CFG.rupT;toast('FENDA DE ESPAGUETIFICAÇÃO<small>ruptura de armadura −50% por 6 s · não fique parado</small>',2);}}}if(q.t>.8)q.kill();};}};
 const gravStart=()=>{K.gm=K.gmNext==='diag'?'diag':'inv';K.gmNext=K.gm==='inv'?'diag':'inv';K.gmT=OM_CFG.gravDur;const a=rnd(0,6.283);K.gd=v3(Math.cos(a),0,Math.sin(a));K.gb=.4;
  flash(.25,.4);tone('sine',K.gm==='inv'?70:420,K.gm==='inv'?40:840,.8,.18,AU.rev);toast(K.gm==='inv'?'GRAVIDADE INVERTIDA<small>6 s · o céu vira chão</small>':'GRAVIDADE DIAGONAL<small>6 s · o abismo puxa de lado</small>',1.6);
  if(K.gm==='inv'&&!P.flying){P.vel.y=Math.max(P.vel.y,10);P.onGround=false;}};
 const gravEnd=()=>{K.gm=null;K.gt=OM_CFG.gravEvery;};
 const gravTick=dt=>{if(!K.p2||OM.flame||K.ultOn||K.wipeOn){if(K.gm)gravEnd();return;}
  if(K.gm){K.gmT-=dt;K.gb-=dt;if(K.gb<=0){K.gb=.8;const h=headP(),tg=pChest(new V3()),v=tg.sub(h).normalize().multiplyScalar(180);bullet(h.x,h.y,h.z,v.x,v.y,v.z,{r:1.4,life:9,dmg:omPct(.2),col:OM_G});}
   if(K.gmT<=0)gravEnd();}else{K.gt-=dt;if(K.gt<=0)gravStart();}};
 const ringTick=dt=>{OM.rings=OM.rings.filter(R=>R.q.g&&R.alive);if(!OM.flame)return;K.rgT=(K.rgT||0)-dt;
  if(K.rgT<=0&&OM.rings.length<4){K.rgT=1.6;const c=P.pos.clone().add(v3(rnd(-22,22),0,rnd(-22,22)));c.y=Math.max(P.pos.y,PLAT_Y)+rnd(4,22);
   const g=new THREE.Group(),t1=new THREE.Mesh(new THREE.TorusGeometry(3.6,.35,8,40),rbMat(OM_G,1));g.add(t1,glowSprite(OM_G,10));g.position.copy(c);const q=K.grp(g);const R={q,c,alive:true};
   q.upd=dt=>{g.rotation.y+=dt*1.5;g.lookAt(P.pos.x,c.y,P.pos.z);if(q.t>7||!R.alive){R.alive=false;q.kill();}};OM.rings.push(R);}};
 // ---------- IA ----------
 B.ai=dt=>{K.tick(dt);B.st+=dt;K.vw-=dt;OM.pun-=dt;
  for(const c of claws)if(c.down>0){c.down-=dt;if(c.down<=0){c.hp=OM_CFG.claw;c.tgt.set(c.s*(PLAT_R+40),PLAT_Y-40,-80);burst(c.p,OM_V,60,16,.6,1.2);sfx('portal');toast('A GARRA SE REMATERIALIZA',1);}}
  if(K.tr>0){K.tr-=dt;shake=Math.max(shake,.3);if(Math.random()<.9){const a=rnd(0,6.283);emit(Math.cos(a)*90,PLAT_Y+rnd(20,70),Math.sin(a)*90,-Math.cos(a)*20,-5,-Math.sin(a)*20,OM_V,2,2);}
   if(K.tr<=0){ommSeg('f2');ommFx({rate:1,dist:0},.4);setState(B,'idle',1);}return;}
  camp(dt);gravTick(dt);ringTick(dt);
  if(K.p2&&!OM.flame&&!K.wipeOn&&!K.wipeQ){K.wt-=dt;if(K.wt<=0)K.wipeQ=1;}
  if(OM.flame&&!P.dead&&P.onGround&&P.dashT<=0){P.hp-=omPct(OM_CFG.flame)*OM_CFG.dmgMul*dt;hurtFlash=Math.max(hurtFlash,.25);if(Math.random()<dt*4)dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'CHAMAS DO VAZIO','p');if(P.hp<=0){P.hp=0;playerDie();}}
  if(K.cur){const A=K.cur;A.t+=dt;if(A.upd.call(A,dt,A.t)&&K.cur===A){K.cur=null;if(A.kill)A.kill();K.end(A.cd*(K.core?OM_CFG.frenzyCd:1));}return;}
  K.yOff=lerp(K.yOff,0,Math.min(1,dt*1.5));B.cd-=dt;if(B.cd>0)return;
  if(K.ultQ>0){K.ultQ--;K.start(ATK.ult());return;}
  if(K.wipeQ){K.wipeQ=0;K.start(ATK.wipe());return;}
  const L=K.p2?['cA','cB','cC','cD','mir','mir']:['cA','cB','cC','cD'];K.start(ATK[K.pick(L)]());};
 // ---------- fases ----------
 B.phases=[
  {at:OM_CFG.p2,fn(){K.cancel();clearBullets();OM.pull=0;OM.pullTo=null;K.p2=1;K.tr=OM_CFG.trans;K.gt=OM_CFG.gravEvery;K.gm=null;K.gmNext='inv';K.wt=OM_CFG.wipeFirst;roar(B,true);flash(.7,1);
   omLookApply();ommFx({rate:.72,dist:.55},1.2);dfNova(K.ap.clone(),OM_V,4,140,1.2,.8);
   toast('INCLINAÇÃO DO ABISMO<small>Fase 2 · Colapso do Espaço-Tempo · 4 s de invulnerabilidade</small>',3.2);}},
  {at:OM_CFG.ults[0],fn(){K.ultQ=(K.ultQ||0)+1;}},
  {at:OM_CFG.semi,fn(){OM.flame=true;P.fly=FLY_MAX;if(K.gm)gravEnd();ommSeg('semi');toast('MARÉ DE CHAMAS DO VAZIO<small>o chão queima 20%/s · dash nos anéis dourados recarrega o voo no ar</small>',3.4);sfx('roar',.3);}},
  {at:OM_CFG.ults[1],fn(){K.ultQ=(K.ultQ||0)+1;}},
  {at:OM_CFG.core,fn(){K.core=1;K.tk=.85;flash(.6,.8);dfNova(chestP(),OM_W,2,20*f,.6,.8);toast('FRENESI DE NÚCLEO EXPOSTO<small>+75% de dano crítico no núcleo · recargas pela metade</small>',3);}}];
 B.reset=()=>{K.cancel();OM.pull=0;OM.pullTo=null;OM.pun=0;OM.frz=0;OM.rup=0;OM.idle=0;OM.campT=0;OM.campP.copy(P.pos);K.orbs=null;K.ultOn=0;K.wipeOn=0;K.wipeQ=0;K.yOff=0;K.apGoal.set(...OM_CFG.anchor);
  claws.forEach(c=>{c.ctrl=false;});if(K.gm)gravEnd();if(K.p2)K.wt=OM_CFG.wipeEvery;omLookApply();ommReset();if(OMM.on)ommSeg(OM.flame?'semi':K.p2?'f2':'f1');setState(B,'idle',2.5);
  // ao renascer na luta, a Ascensão volta (a Eternidade ainda empunhada)
  if(typeof ASC!=='undefined'&&!ASC.on&&P.weapon===11)ascSet(true,false);};
 B.cleanup=()=>{K.cancel();OM.pull=0;OM.pullTo=null;OM.flame=false;OM.frz=0;OM.rup=0;K.gm=null;U_PHYS.g=1;K.orbs=null;K.ultOn=0;K.wipeOn=0;};
 B.dieAnim=()=>{};
 // ---------- entrada (6 s): o titã sobe do abismo norte ----------
 // ---------- entrada (6,5 s · Abertura do Horizonte de Eventos) ----------
 //  0–1,5 vácuo e lente (selo sugado, FOV +10) · 1,5–3,2 as garras rasgam o véu · 3,2–5 tórax sobe e os discos acendem ·
 //  5–6,5 pulso de gravidade (empurra para o centro, sem dano) + drop da música · depois: o jogador ascende [H]
 B.arrival=()=>{K.yOff=-950;K.hideC=0;let rifts=null,lit=0;
  const ign=k=>{k=Math.max(.01,k);cG.scale.setScalar(f*k);disk.scale.setScalar(k);d2.scale.setScalar(k);hGl.scale.setScalar(40*k);};
  claws.forEach(c=>{c.ctrl=true;c.tgt.set(c.s*(PLAT_R+50),PLAT_Y-320,-60);});ign(0);
  const mkRifts=()=>{rifts=[-1,1].map(s=>{const g=new THREE.Group(),a=new THREE.Mesh(new THREE.PlaneGeometry(14,170),rbMat(OM_V,.85)),b=new THREE.Mesh(new THREE.PlaneGeometry(4,180),rbMat(OM_W,.9));
    a.material.side=b.material.side=THREE.DoubleSide;g.add(a,b,glowSprite(OM_P,60));g.position.set(s*(PLAT_R+46),PLAT_Y+20,-60);g.rotation.y=s*.5;g.scale.set(.01,1,1);scene.add(g);return g;});};
  const killRifts=()=>{if(!rifts)return;rifts.forEach(g=>{scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});});rifts=null;};
  return {blendIn:0,blendOut:.6,upd(dt,t){
    // 1) o Selo Ômega se estilhaça e é sugado rumo ao buraco negro do céu
    if(t<1.5){const c=pChest(new V3());for(let k=0;k<3;k++){const s=rnd(30,70);emit(c.x+rnd(-.6,.6),c.y+rnd(-.4,.6),c.z+rnd(-.6,.6),BH_DIR.x*s+rnd(-3,3),BH_DIR.y*s+rnd(2,8),BH_DIR.z*s+rnd(-3,3),Math.random()<.6?OM_G:COL.gold,.55,1.4);}
     if(Math.random()<.9){const a=rnd(0,6.283),r=rnd(120,320),h=v3(0,PLAT_Y+240,-560);emit(h.x+Math.cos(a)*r,h.y+Math.sin(a)*r*.6,h.z,-Math.cos(a)*r*.9-Math.sin(a)*60,-Math.sin(a)*r*.5+Math.cos(a)*40,0,Math.random()<.5?OM_V:OM_W,6,1.1);}}
    // 2) as garras emergem das fendas e cravam na borda
    if(t>=1.5&&!rifts)mkRifts();
    if(rifts){const ok=clamp((t-1.5)/.5,0,1),fade=t>5.4?clamp(1-(t-5.4)/.8,0,1):1;rifts.forEach(g=>{g.scale.x=Math.max(.01,ok*fade*(1+.15*Math.sin(t*20)));});if(fade<=0)killRifts();}
    const ce=easeO(clamp((t-1.6)/1.6,0,1));if(t<5)claws.forEach(c=>{c.ctrl=true;c.tgt.set(c.s*lerp(PLAT_R+50,PLAT_R+8,ce),lerp(PLAT_Y-320,PLAT_Y+4,ce),lerp(-60,-30,ce));});
    if(t>1.5&&t<5){shake=Math.max(shake,.65);if(Math.random()<.8)burst(v3(rnd(-200,200),PLAT_Y-30,-PLAT_R-rnd(40,220)),OM_V,6,40,2,1.6);}
    // 3) o tórax sobe do abismo norte; os dois buracos negros acendem
    K.yOff=t<3.2?-950:t<5?lerp(-950,0,easeO((t-3.2)/1.8)):0;if(t>=3.2)ign(easeI(clamp((t-3.6)/1.4,0,1)));
    if(t>=3.2&&!lit){lit=1;tone('sawtooth',90,720,1.8,.12);tone('sine',45,360,1.8,.2,AU.rev);}},
   onEnd(){K.yOff=0;ign(1);claws.forEach(c=>c.ctrl=false);killRifts();},shots:[
   {d:1.5,fov:k=>58+10*easeO(k),on(){fadeTo(0,.4);rampExposure(.75,1.2);setMusic(null);tone('sine',30,24,1.6,.45);noise(1.6,.25,'lowpass',120);cineNarr('O HORIZONTE ZERO SE ABRE');
     const c=pChest(new V3());burst(c,OM_G,70,10,.5,.9);ringFx(c,COL.gold,6,.5,true);sfx('glitch');},cam:camDolly(v3(30,PLAT_Y+8,60),v3(20,PLAT_Y+12,48),v3(0,PLAT_Y+240,-560))},
   {d:1.7,fov:68,on(){cineNarr(null);sfx('rumble',3);sfx('boom',.8);tone('sawtooth',48,32,1.7,.22);noise(1.7,.3,'bandpass',300,90);},
    cam:(k,t,O,L)=>{O.set(lerp(-30,30,easeIO(k)),PLAT_Y+18,PLAT_R+50);L.set(0,PLAT_Y+10,-PLAT_R*.4);}},
   {d:1.8,fov:66,on(){sfx('boom',1);},cam:(k,t,O,L)=>{chestP(L);L.y=Math.max(L.y,PLAT_Y+20);O.set(-60+k*30,PLAT_Y+10+k*10,70);}},
   {d:1.5,fov:k=>74-6*easeO(k),on(){claws.forEach(c=>c.ctrl=false);const h=headP();dfNova(h,OM_W,6*f,90*f,1.2,.5);dfNova(chestP(),OM_V,4*f,60*f,1,.5);
     ringFx(v3(0,PLAT_Y+1,0),OM_V,PLAT_R*1.4,1.1,false);flash(.5,.6);shake=1.4;sfx('boom',1.4);sfx('stinger');roar(B,true);rampExposure(1.18,1);
     // pulso sem dano: empurra de leve para o centro (não cai no abismo)
     const d=v3(-P.pos.x,0,-P.pos.z);if(d.length()>1){d.normalize();P.vel.x+=d.x*14;P.vel.z+=d.z*14;}
     setMusic(B.music);OB.fill=0;cineCard(B.no,B.name,B.title);},off(){cineCard(null);},cam:(k,t,O,L)=>{headP(L);O.set(20-k*14,PLAT_Y+16,60);}},
   // só a Eternidade em Ascensão pode encarar o Horizonte: a cena espera o jogador apertar [H]
   {d:Infinity,hold:true,fov:60,on(){OM.waitH=1;omPrompt(true);tone('sine',55,55,2,.2,AU.rev);},upd(dt,t){shake=Math.max(shake,.12);if(Math.random()<.5)emit(P.pos.x+rnd(-1,1),P.pos.y+rnd(0,2),P.pos.z+rnd(-1,1),0,rnd(1,3),0,Math.random()<.5?COL.gold:COL.purple,.5,.7);},
    cam:(k,t,O,L)=>{L.set(P.pos.x,P.pos.y+60+Math.sin(t*.4)*6,P.pos.z-260);O.set(P.pos.x+5+Math.sin(t*.3)*1.5,P.pos.y+2.6,P.pos.z+9);},off(){OM.waitH=0;omPrompt(false);}},
   (()=>{const s=ascShot(),o=s.on;s.on=function(){ASC.next=false;ASC.cd=0;o.apply(this,arguments);};return s;})()]};};
 // ---------- morte (6,8 s · Colapso Gravitacional & Evaporação de Hawking) ----------
 //  0–1 Silêncio de Horizonte (hit-stop, paleta invertida, música cortada) · 1–2,6 fratura dourada das garras e das costelas ·
 //  2,6–4,4 o núcleo do peito é engolido pela cabeça (FOV −8) · 4,4–5,6 compressão a um ponto (silêncio no fim) ·
 //  5,6–6,8 supernova de Hawking: limpa a arena, aurora, espólios (FOV +12)
 B.omDeath=()=>{let T=0,tint=null,veil=null;const once={},ev=(t,fn)=>{if(T>=t&&!once[t]){once[t]=1;fn();}};K.dead=1;const c0=cA.position.clone();
  const tick=dt=>{T+=dt;
   ev(.01,()=>{K.cancel();clearBullets();hitStop=Math.max(hitStop,.35);ommStop(true);tone('sine',200,30,1.2,.4);noise(.35,.35,'highpass',2600);cineNarr('0 / 1.000.000.000 HP (0.0%)',true);});
   if(T<1)$('game').style.filter=(Math.sin(T*40)>0?'invert(1) hue-rotate(60deg) saturate(1.6)':'invert(1) hue-rotate(250deg) saturate(1.6)');else if(!once.f0){once.f0=1;$('game').style.filter='none';cineNarr(null);}
   // 2) veios de ouro → as garras se partem em cristais flutuantes e as costelas desabam
   ev(1,()=>{tint=dfTint(B,0xfbbf24,2.6);sfx('rumble',2);});
   if(T>1&&T<2.6&&tint)tint.set(clamp((T-1)/.6,0,1));
   ev(1.6,()=>{claws.forEach(c=>{for(let k=0;k<4;k++)dfDebris(c.p.clone().add(v3(rnd(-10,10),rnd(-10,10),rnd(-10,10))),26,OM_G,{solid:0x2a1640,ei:1.4,geo:'tet',speed:5,grav:0,s0:.6,s1:2.4,spread:6,life:5});c.A.visible=false;});
    K.hideC=1;sfx('boom',1.1);noise(.6,.4,'highpass',1800,600);tone('triangle',1400,300,.5,.12);shake=1.2;});
   if(T>1.6&&T<2.6){if(Math.random()<.6)dfDebris(chestP().add(v3(rnd(-30,30),rnd(-30,30),rnd(-10,10))),3,OM_V,{solid:0x2a1640,geo:'oct',speed:6,grav:4,s0:.8,s1:2.4,life:2.4});torso.scale.y=Math.max(.25,1-(T-1.6)*.75);
    if(Math.random()<.25)tone('triangle',rnd(600,1400),rnd(200,400),.2,.05);}
   // 3) canibalismo cósmico: o buraco negro do peito sobe e é engolido pela cabeça
   ev(2.6,()=>{tone('sine',40,320,1.8,.32,AU.rev);noise(1.8,.3,'lowpass',200,2400);
    veil=new THREE.Mesh(beamGeo,rbMat(OM_P,.5));B.g.add(veil);});
   if(T>2.6&&T<4.4){const k=easeI((T-2.6)/1.8);cA.position.lerpVectors(c0,hA.position,k);cG.scale.setScalar(f*(1-k*.7));shake=Math.max(shake,.3+k*.6);
    if(veil){const a=chestP(),b=headP();veil.position.copy(a);veil.lookAt(b);const w=(1-k)*8+1;veil.scale.set(w,w,a.distanceTo(b));}
    if(Math.random()<.8){const a=chestP(),b=headP(),q=a.lerp(b,Math.random());emit(q.x+rnd(-8,8),q.y+rnd(-8,8),q.z+rnd(-8,8),0,30,0,Math.random()<.5?OM_V:OM_G,6,.8);}}
   ev(4.4,()=>{cA.visible=false;if(veil){B.g.remove(veil);veil.material.dispose();veil=null;}dfNova(headP(),OM_V,4,18*f,.5,.8);sfx('stinger');});
   // 4) compressão de ponto zero (silêncio absoluto em 5,1–5,6)
   if(T>4.4){const k=clamp((T-4.4)/1.2,0,1);disk.rotation.z+=dt*(6+k*40);head.scale.setScalar(Math.max(.02,1-k));torso.visible=k<.5;disk.scale.setScalar(Math.max(.02,1-k));bh.scale.setScalar(Math.max(.05,1-k*.95));
    hGl.material.color.copy(OM_W);hGl.scale.setScalar(40*(1-k)+3);if(T<5.1&&Math.random()<.9){const h=headP(),a=rnd(0,6.283),r=rnd(30,90);emit(h.x+Math.cos(a)*r,h.y+rnd(-20,20),h.z+Math.sin(a)*r,-Math.cos(a)*r*2,0,-Math.sin(a)*r*2,Math.random()<.5?OM_G:OM_W,4,.5);}}
   // 5) Evaporação de Hawking
   ev(5.6,()=>{const h=headP();clearBullets();K.cancel();dfNova(h,OM_W,1,180,1.6,.9);dfNova(h,OM_G,1,120,1.2,.7);ringFx(h.clone(),OM_G,220,1.4,true);ringFx(v3(0,PLAT_Y+2,0),OM_V,PLAT_R*1.6,1.2,false);
    for(let k=0;k<4;k++)ringFx(h.clone().add(v3(0,k*25-40,0)),k%2?OM_V:OM_G,160+k*40,1.6+k*.3,false);
    flash(1,2);shake=2;sfx('boom',1.4);tone('sine',30,28,3,.5,AU.rev);rampExposure(2.4,.3);B.g.visible=false;setTimeout(()=>rampExposure(1.18,1.4),400);rbSpoils(0,0);});
   if(T>5.6&&Math.random()<.9){const a=rnd(0,6.283),r=rnd(60,260);emit(Math.cos(a)*r,PLAT_Y+rnd(80,200),Math.sin(a)*r-120,0,rnd(-2,2),0,Math.random()<.5?OM_G:OM_V,rnd(8,16),2.2);}};
  return {col:C(2.6,1.6,3),shots:[{d:1,fov:50,upd:tick,cam:(k,t,O,L)=>{chestP(L);O.set(40,PLAT_Y+10,40);}},{d:1.6,fov:60,upd:tick,cam:(k,t,O,L)=>{chestP(L);O.set(-70+k*30,PLAT_Y+6,50);}},
   {d:1.8,fov:k=>62-8*easeIO(k),upd:tick,cam:(k,t,O,L)=>{chestP(L).lerp(headP(tmpB),.5);O.set(30,PLAT_Y+20,60-k*14);}},{d:1.2,fov:54,upd:tick,cam:(k,t,O,L)=>{headP(L);O.set(0,PLAT_Y+12,70);}},
   {d:1.2,fov:k=>62+12*(1-easeO(k)),upd:tick,cam:(k,t,O,L)=>{headP(L);O.set(0,PLAT_Y+12,80+k*10);},off(){tick(.3);}}],
   end(){$('game').style.filter='none';cineNarr(null);if(tint)tint.restore();if(veil){B.g.remove(veil);veil=null;}omRestoreLook();}};};
 function omRestoreLook(){K.dead=0;K.hideC=0;torso.scale.set(1,1,1);torso.visible=true;head.scale.setScalar(1);disk.scale.setScalar(1);bh.scale.setScalar(1);cG.scale.setScalar(f);cA.visible=true;hGl.scale.setScalar(40);hGl.material.color.copy(C(1.6,.6,2.6));
  cA.position.set(0,.43*S,.06*S);K.lean=0;K.p2=0;K.ap.set(...OM_CFG.anchor);K.apGoal.set(...OM_CFG.anchor);claws.forEach(c=>{c.down=0;c.hp=OM_CFG.claw;c.ctrl=false;c.A.visible=true;});}
 B.restoreLook=omRestoreLook;
 return B;}
DEATH.omega=B=>B.omDeath();
function omClawBreak(B,c){c.down=OM_CFG.clawDown;c.hp=0;c.ctrl=false;B.hp=Math.max(1,B.hp-OM_CFG.clawCut);
 for(let k=0;k<3;k++)dfDebris(c.p.clone().add(v3(rnd(-8,8),rnd(-8,8),rnd(-8,8))),30,OM_V,{solid:0x1a0b2e,geo:'tet',speed:18,grav:16,s0:.6,s1:2.2,life:2.4});burst(c.p,OM_G,80,20,.8,1.2);dmgText(c.p.clone().add(v3(0,4,0)),'-'+fmt(OM_CFG.clawCut),'crit');
 sfx('boom',1.1);sfx('parry');shake=1.3;flash(.4,.5);toast('GARRA ROMPIDA · −50M<small>desativada por 12 s · a cabeça acelera +35%</small>',2.2);}
function omParry(B,how){const K=B.K;if(!K.ultOn)return;K.cancel();K.ultOn=0;B.hp=Math.max(1,B.hp-OM_CFG.parry);B.stunT=OM_CFG.parryStun;OM.pun=OM_CFG.parryStun;K.vw=OM_CFG.parryStun;
 const c=B.focus(new V3());dfNova(c,OM_G,2,40,.6,.9);ringFx(c,OM_G,60,1,true);flash(.8,.8);shake=1.6;sfx('parry');sfx('stinger');dmgText(c.clone().add(v3(0,6,0)),'-'+fmt(OM_CFG.parry),'crit');
 omLookApply();ommFx({rate:1,rev:0},.4);toast((how==='orbs'?'ORBES DO HORIZONTE ROMPIDOS':'PARRY DO HORIZONTE')+'<small>o Quasar se apaga · −80M · Singularidade atordoada por 4 s</small>',2.6);setState(B,'idle',OM_CFG.parryStun+.6);}

// =====================================================================
//  BARRA DE VIDA · moldura de obsidiana, garras, disco central, nebulosa
// =====================================================================
uDoc(`
#omBar{display:none;position:relative;width:100%;margin:0 auto;pointer-events:none}
#boss.om #omBar{display:block}
#boss.om>#bossName,#boss.om>#bossTitle,#boss.om .hbWrap,#boss.om>.bbar,#boss.om>#bossHp,#boss.om>#bossPhase{display:none!important}
#boss.om{width:min(860px,94vw);background:radial-gradient(ellipse 70% 90% at 50% 60%,rgba(6,0,14,.78),rgba(6,0,14,.3) 65%,transparent);border-color:transparent;box-shadow:none;padding:6px 10px 6px}
#boss.om::before,#boss.om::after{display:none}
.obName{font:800 21px/1 var(--serif,Georgia,serif);letter-spacing:.24em;color:#fde68a;text-shadow:0 0 10px rgba(251,191,36,.75),0 0 26px rgba(168,85,247,.7),2px 2px 0 #1a0628}
.obSub{font:700 10px/1.5 ui-monospace,Consolas,monospace;letter-spacing:.36em;color:#c4b5fd;text-shadow:0 0 8px #7c3aed;margin-top:3px}
.obRow{position:relative;height:66px;margin-top:4px;display:flex;align-items:center}
.obClaw{position:relative;width:84px;height:66px;flex:none;z-index:3;filter:drop-shadow(0 0 6px #a855f7) drop-shadow(0 0 2px #000)}
.obClaw svg{width:100%;height:100%;overflow:visible;display:block}
.obClaw.r{transform:scaleX(-1)}
.obClaw .obFl{position:absolute;left:4px;top:6px;width:50px;height:56px;border-radius:50%;background:radial-gradient(circle at 50% 70%,rgba(192,38,211,.55),rgba(88,28,135,.25) 45%,transparent 70%);filter:blur(4px);animation:obFlk .5s ease-in-out infinite alternate}
@keyframes obFlk{to{transform:translateY(-4px) scale(1.08);opacity:.7}}
.obGem{position:absolute;left:23px;top:25px;width:16px;height:16px;transform:rotate(45deg);border:1.5px solid #fde68a;background:conic-gradient(#f0abfc calc(var(--c,1)*360deg),#12051f 0);box-shadow:0 0 9px #e879f9,inset 0 0 4px #fff;transition:transform .3s,box-shadow .3s}
.obGem.br{background:#12051f;border-color:#57534e;box-shadow:none;filter:brightness(.6)}
.obGem.br::after{content:"";position:absolute;inset:-2px;background:linear-gradient(35deg,transparent 46%,#f87171 47% 53%,transparent 54%),linear-gradient(-60deg,transparent 47%,#f87171 48% 52%,transparent 53%)}
.obGem b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-45deg);font:800 9px/1 ui-monospace,monospace;color:#fca5a5}
.obClaw.r .obGem b{transform:translate(-50%,-50%) rotate(-45deg) scaleX(-1)}
.ob-core .obGem{transform:rotate(45deg) scale(1.5);box-shadow:0 0 16px 4px #fde047,inset 0 0 6px #fff;border-color:#fff}
.obFrame{position:relative;flex:1;height:30px;margin:0 -30px;z-index:2}
.obRibs{position:absolute;left:-6px;right:-6px;top:-15px;bottom:-15px;width:calc(100% + 12px);height:calc(100% + 30px);overflow:visible}
.obRibs .rib{fill:none;stroke:#2b1145;stroke-width:3.2;stroke-linecap:round}
.obRibs .ribh{fill:none;stroke:#7e22ce;stroke-width:1;stroke-linecap:round;opacity:.8}
.obRibs .crk{fill:none;stroke:#3b0764;stroke-width:1.2;opacity:.6;transition:stroke .4s}
.ob-p2 .obRibs .crk{stroke:#ff2bd6;opacity:1;filter:drop-shadow(0 0 3px #ff2bd6);animation:obCrk 1.4s ease-in-out infinite alternate}
@keyframes obCrk{to{opacity:.55}}
.obTrack{position:absolute;inset:3px 8px;background:#05010b;overflow:hidden;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%);box-shadow:inset 0 0 0 1px #4c1d95}
.obChip{position:absolute;top:0;bottom:0;left:0;width:calc(var(--chip,1)*100%);background:linear-gradient(90deg,#f5d0fe,#fff);opacity:.5}
.obGhost{position:absolute;top:0;bottom:0;left:calc(var(--hp,1)*100%);width:calc((var(--gh,1) - var(--hp,1))*100%);background:repeating-linear-gradient(90deg,#000 0 3px,#0b0014 3px 5px);box-shadow:inset -2px 0 0 #a855f7,0 0 10px #000;opacity:var(--go,0)}
.obFill{position:absolute;inset:0;clip-path:inset(0 calc((1 - var(--hp,1))*100%) 0 0)}
.obFill canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.obCoreFx{position:absolute;inset:0;display:none;mix-blend-mode:screen}
.ob-core .obCoreFx{display:block;animation:obCore .32s steps(1) infinite}
@keyframes obCore{0%{background:rgba(253,224,71,.85)}50%{background:rgba(255,255,255,.95)}}
.obEdge{position:absolute;top:-3px;bottom:-3px;left:calc(var(--hp,1)*100% - 2px);width:4px;background:#fff;box-shadow:0 0 6px 2px #f0abfc,0 0 16px 6px #a855f7,0 0 26px 8px rgba(251,191,36,.4)}
.obWipe{display:none;position:absolute;top:0;bottom:0;right:calc((1 - var(--hp,1))*100%);width:calc(var(--hp,1)*var(--wp,0)*100%);background:repeating-linear-gradient(115deg,#000 0 6px,#0d0018 6px 9px,#000 9px 14px);box-shadow:-6px 0 14px 4px #000}
.ob-wipe .obWipe{display:block}
.obWlab{display:none;position:absolute;left:50%;top:100%;transform:translate(-50%,6px);white-space:nowrap;font:800 10px/1 ui-monospace,monospace;letter-spacing:.2em;color:#fca5a5;text-shadow:0 0 6px #000,0 0 10px #ef4444;z-index:5}
.ob-wipe .obWlab{display:block;animation:hbBlk .5s steps(2) infinite}
.ob-shat .obTrack{animation:obShat .8s ease-out}
@keyframes obShat{0%{box-shadow:inset 0 0 0 40px rgba(253,224,71,.95)}100%{box-shadow:inset 0 0 0 1px #4c1d95}}
.obFlames{display:none;position:absolute;left:4px;right:4px;bottom:-16px;height:22px;z-index:3;background:radial-gradient(ellipse 9px 16px at 10% 100%,#c026d3,transparent 70%) 0 0/34px 100% repeat-x,radial-gradient(ellipse 7px 13px at 60% 100%,#7c3aed,transparent 70%) 0 0/26px 100% repeat-x,linear-gradient(0deg,rgba(168,85,247,.6),transparent);filter:blur(1px);animation:obFlm .6s linear infinite}
@keyframes obFlm{to{background-position:34px -3px,-26px 2px,0 0}}
.ob-flame .obFlames{display:block}
.ob-flame .obNums{animation:obShk .09s steps(2) infinite}
@keyframes obShk{0%{transform:translate(1px,0)}50%{transform:translate(-1px,1px)}}
.obDisk{position:absolute;left:50%;top:-34px;width:64px;height:64px;margin-left:-32px;z-index:4}
.obAccW{position:absolute;inset:-6px;transform:scaleY(.42)}
.obAcc{position:absolute;inset:0;border-radius:50%;background:conic-gradient(#fbbf24,#a855f7,#f0abfc,#fde68a,#7c3aed,#f59e0b,#fbbf24);-webkit-mask:radial-gradient(circle,transparent 34%,#000 37%,#000 60%,transparent 70%);mask:radial-gradient(circle,transparent 34%,#000 37%,#000 60%,transparent 70%);animation:obSpin 3.2s linear infinite;filter:drop-shadow(0 0 5px #fbbf24)}
.ob-p2 .obAcc{animation-duration:1.6s}
.ob-ult .obAcc{animation-duration:.7s}
@keyframes obSpin{to{transform:rotate(360deg)}}
.obHole{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;border-radius:50%;background:#000;box-shadow:0 0 0 2px #2e1065,0 0 10px 3px #a855f7}
.obCor{position:absolute;inset:6px;border-radius:50%;opacity:0;box-shadow:0 0 18px 8px #fff7d6,0 0 34px 14px rgba(251,191,36,.6);transition:opacity .6s}
.ob-p2 .obCor{opacity:.75;animation:obCorP 1.8s ease-in-out infinite alternate}
@keyframes obCorP{to{opacity:.45}}
.obShock{position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px;border-radius:50%;border:3px solid #000;box-shadow:0 0 12px #ff2bd6,inset 0 0 12px #ff2bd6;opacity:0;pointer-events:none}
.ob-shock .obShock{animation:obShock 1.2s ease-out}
@keyframes obShock{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(48,6)}}
.obNums{display:flex;justify-content:space-between;margin:1px 78px 0;font:700 12px/1.2 ui-monospace,Consolas,monospace;color:#e9d5ff;text-shadow:0 0 6px #7c3aed,1px 1px 0 #000;letter-spacing:.04em}
.obPct{color:#fde68a}
.ob-ult .obTrack{box-shadow:inset 0 0 0 1px #fbbf24,0 0 14px #fbbf24}
`);
const OB_CLAW=`<svg viewBox="0 0 84 66"><defs><linearGradient id="obOb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4c1d95"/><stop offset=".55" stop-color="#170828"/><stop offset="1" stop-color="#030008"/></linearGradient></defs>
<path d="M2 26 Q8 8 30 10 Q44 12 50 20 Q54 33 50 46 Q44 56 28 56 Q8 54 2 40 Z" fill="url(#obOb)" stroke="#7e22ce" stroke-width="1.5"/>
<path d="M44 14 Q66 4 82 20 Q72 16 62 20 Q56 22 50 24Z" fill="url(#obOb)" stroke="#a855f7" stroke-width="1.2"/>
<path d="M50 28 Q72 22 86 34 Q74 32 64 34 Q57 35 51 36Z" fill="url(#obOb)" stroke="#a855f7" stroke-width="1.2"/>
<path d="M48 42 Q70 44 82 58 Q70 52 60 50 Q54 49 46 48Z" fill="url(#obOb)" stroke="#a855f7" stroke-width="1.2"/>
<path d="M18 52 Q26 64 40 66 Q30 58 28 52Z" fill="url(#obOb)" stroke="#7e22ce" stroke-width="1"/>
<path d="M10 22 L20 30 L14 38 M34 16 L30 28 L38 36" fill="none" stroke="#ff2bd6" stroke-width=".8" opacity=".7"/></svg>`;
function obRibs(){let s='<svg class="obRibs" viewBox="0 0 1000 60" preserveAspectRatio="none">';const n=22;
 for(let i=0;i<n;i++){const x=40+i*(920/(n-1)),c=500,d=(x-c)/500,lean=d*14;
  s+=`<path class="rib" d="M${x} 16 Q${x+lean} 0 ${x+lean*2+6} 4"/><path class="rib" d="M${x} 44 Q${x+lean} 60 ${x+lean*2+6} 56"/>`;
  s+=`<path class="ribh" d="M${x} 16 Q${x+lean} 2 ${x+lean*2+6} 5"/><path class="ribh" d="M${x} 44 Q${x+lean} 58 ${x+lean*2+6} 55"/>`;}
 s+='<path class="rib" d="M20 15 L980 15 M20 45 L980 45" style="stroke-width:2.4"/>';
 for(let k=0;k<9;k++){const x=rnd(60,940)|0,y=Math.random()<.5?15:45,dir=y<30?-1:1;s+=`<polyline class="crk" points="${x},${y} ${x+rnd(-8,8)|0},${y+dir*5} ${x+rnd(-12,12)|0},${y+dir*9} ${x+rnd(-6,6)|0},${y+dir*14}"/>`;}
 return s+'</svg>';}
const omBar=document.createElement('div');omBar.id='omBar';
omBar.innerHTML=`<div class="obName">SINGULARIDADE_ÔMEGA</div><div class="obSub">ENTIDADE CÓSMICA DO VAZIO ENCARNADO</div>
<div class="obRow"><div class="obClaw l"><i class="obFl"></i>${OB_CLAW}<i class="obGem"><b></b></i></div>
<div class="obFrame">${obRibs()}<div class="obTrack"><div class="obChip"></div><div class="obGhost"></div><div class="obFill"><canvas width="700" height="22"></canvas><div class="obCoreFx"></div></div><div class="obWipe"></div><div class="obEdge"></div></div>
<div class="obFlames"></div><div class="obWlab"></div>
<div class="obDisk"><i class="obShock"></i><div class="obAccW"><i class="obAcc"></i></div><i class="obCor"></i><i class="obHole"></i></div></div>
<div class="obClaw r"><i class="obFl"></i>${OB_CLAW}<i class="obGem"><b></b></i></div></div>
<div class="obNums"><span class="obCnt"></span><span class="obPct"></span></div>`;
$('boss').insertBefore(omBar,$('chips'));
const OB={on:false,cv:omBar.querySelector('canvas'),gems:[...omBar.querySelectorAll('.obGem')],cnt:omBar.querySelector('.obCnt'),pct:omBar.querySelector('.obPct'),wl:omBar.querySelector('.obWlab'),
 chip:1,hold:0,gh:1,go:0,last:1,t:0,fl:{},txT:0};
OB.cx=OB.cv.getContext('2d');
function obFlash(c,d){OB.fl[c]=d;omBar.classList.add(c);}
function obDraw(fr,K){const c=OB.cx,w=OB.cv.width,h=OB.cv.height,t=OB.t,p2=K.p2;
 const g=c.createLinearGradient(0,0,w,0);if(OM.flame){g.addColorStop(0,'#3b0764');g.addColorStop(.5,'#c026d3');g.addColorStop(1,'#fb923c');}
 else if(p2){g.addColorStop(0,'#2e0854');g.addColorStop(.45,'#a21caf');g.addColorStop(.8,'#ff2bd6');g.addColorStop(1,'#fde68a');}
 else{g.addColorStop(0,'#1e0538');g.addColorStop(.4,'#6d28d9');g.addColorStop(.75,'#c026d3');g.addColorStop(1,'#f59e0b');}
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<12;i++){const x=((i*97+t*(14+i%4*9))%(w+120))-60,y=h*(.5+.35*Math.sin(i*1.7+t*.9)),r=18+i%3*10,rg=c.createRadialGradient(x,y,0,x,y,r);
  rg.addColorStop(0,i%3?'rgba(244,114,182,.35)':'rgba(30,0,50,.55)');rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.fillRect(x-r,0,r*2,h);}
 // veios dourados fluindo para o centro
 c.lineWidth=1.1;c.setLineDash([14,10]);for(let k=0;k<3;k++){const y=h*(k+1)/4;for(const side of [0,1]){c.beginPath();const x0=side?w/2:0,x1=side?w:w/2;
  for(let x=x0;x<=x1;x+=6){const yy=y+Math.sin(x*.045+t*3+k*2)*2.2;x===x0?c.moveTo(x,yy):c.lineTo(x,yy);}c.lineDashOffset=(side?1:-1)*t*40;c.strokeStyle=`rgba(253,224,71,${.35+.2*Math.sin(t*2+k)})`;c.stroke();}}
 c.setLineDash([]);
 for(let i=0;i<22;i++){c.fillStyle=Math.random()<.5?'rgba(255,255,255,.8)':'rgba(253,224,71,.7)';c.fillRect(Math.random()*w|0,Math.random()*h|0,1.4,1.4);}
 c.fillStyle='rgba(255,255,255,.14)';c.fillRect(0,0,w,h*.32);}
function obTick(dt){const B=OM.B,bs=$('boss');const on=!!(B&&G.boss===B&&!bs.hidden);
 if(on!==OB.on){OB.on=on;bs.classList.toggle('om',on);if(on){OB.fill=0;OB.last=OB.chip=OB.gh=0;OB.go=0;}}
 if(!on)return;const K=B.K;OB.t+=dt;for(const c in OB.fl){OB.fl[c]-=dt;if(OB.fl[c]<=0){delete OB.fl[c];omBar.classList.remove(c);}}
 // a barra surge enchendo de 0 até a vida atual (1,5 s)
 let fr=clamp(B.hp/B.maxHp,0,1);if(OB.fill<1){OB.fill=Math.min(1,(OB.fill||0)+dt/1.5);fr=Math.min(fr,easeO(OB.fill));OB.last=OB.chip=OB.gh=fr;OB.go=0;}
 const drop=OB.last-fr;
 if(drop>=.02){OB.gh=Math.max(OB.go>0?OB.gh:OB.last,OB.last);OB.go=1;}OB.last=fr;
 OB.go=Math.max(0,OB.go-dt*.75);if(OB.go<=0)OB.gh=fr;
 if(drop>0)OB.hold=.5;OB.hold-=dt;if(OB.chip<fr)OB.chip=fr;else if(OB.hold<=0)OB.chip=lerp(OB.chip,fr,Math.min(1,dt*2.5));
 const st=omBar.style;st.setProperty('--hp',fr.toFixed(5));st.setProperty('--chip',OB.chip.toFixed(5));st.setProperty('--gh',OB.gh.toFixed(5));st.setProperty('--go',(OB.go>0?Math.min(1,OB.go*1.6):0).toFixed(3));
 // estados
 const p2=!!K.p2;if(p2&&!omBar.classList.contains('ob-p2')){omBar.classList.add('ob-p2');obFlash('ob-shock',1.25);}else if(!p2)omBar.classList.remove('ob-p2');
 omBar.classList.toggle('ob-wipe',!!K.wipeOn);omBar.classList.toggle('ob-flame',!!OM.flame);omBar.classList.toggle('ob-core',!!K.core);omBar.classList.toggle('ob-ult',!!K.ultOn);
 if(K.wipeOn){st.setProperty('--wp',clamp((K.wipeT||0)/OM_CFG.wipeDur,0,1).toFixed(3));OB.wl.textContent='SINGULARIDADE FAMINTA · '+(K.wdmg/1e6).toFixed(1)+'M / '+(OM_CFG.wipeDmg/1e6)+'M';}
 if(K.wipeOk){K.wipeOk=0;obFlash('ob-shat',.85);}
 // gemas das garras
 K.claws.forEach((c,i)=>{const e=OB.gems[i],br=c.down>0;e.classList.toggle('br',br);e.style.setProperty('--c',clamp(c.hp/OM_CFG.claw,0,1).toFixed(3));const b=e.firstChild,tx=br?String(Math.ceil(c.down)):'';if(b.textContent!==tx)b.textContent=tx;});
 OB.txT-=dt;if(OB.txT<=0){OB.txT=.08;OB.cnt.textContent=Math.max(0,Math.round(Math.min(B.hp,fr*B.maxHp))).toLocaleString('pt-BR')+' / '+B.maxHp.toLocaleString('pt-BR')+' HP';OB.pct.textContent=(fr*100).toFixed(1)+'%';}
 obDraw(fr,K);}
{const uh=updateHUD;updateHUD=function(dt){const r=uh.apply(this,arguments);try{obTick(dt);}catch(e){console.warn('barra Ω:',e);}return r;};}

// =====================================================================
//  INÍCIO / FIM DA LUTA
// =====================================================================
function omBegin(){if(G.boss||CN.on)return;const B=omMake();OM.save={idx:G.idx};G.idx=8;G.boss=B;
 Object.assign(B,{hp:B.maxHp,ck:B.maxHp,phase:1,active:false,dying:false,t:0,state:'idle',st:0,cd:3,bleed:0,bleedT:0,slowT:0,vulnT:0,stunT:0,speedMul:1});
 B.phases.forEach(p=>p.done=false);B.restoreLook();const K=B.K;Object.assign(K,{tk:1,core:0,ultQ:0,ultOn:0,p2:0,gm:null,wipeOn:0,wipeQ:0,wdmg:0,tr:0});
 Object.assign(OM,{flame:false,sil:0,frz:0,rup:0,shHits:0,idle:0,campT:0,pun:0,pull:0,pullTo:null});OM.rings.length=0;U_PHYS.g=1;B.g.visible=true;
 omLookSave();omLookApply();OMM.fresh=1;ommReset();
 placePlayer();restorePlayer();OM.campP.copy(P.pos);lockOn=false;setMusic(null);OMU.reset();
 const seq=B.arrival(),oe=seq.onEnd;seq.onEnd=()=>{if(oe)oe();B.active=true;setMusic(B.music);toast(B.name+'<small>'+B.title+'</small>',2.8);};playCine(seq);}
window.omegaBegin=omBegin;
function omFinish(){G.idx=OM.save?OM.save.idx:G.idx;OM.save=null;updateGList();OM.flame=false;U_PHYS.g=1;omLookRestore();ommReset();arenaRestore();placePlayer();restorePlayer();fadeTo(0,1.4);setMusic('calm');
 const first=LS.get('vitoria_8')!=='1';LS.set('vitoria_8','1');const tro=!TPS.tro(8),pet=!TPS.pet(8);if(tro||pet)TPQ.push({i:8,tro,pet,w:0});shardsAdd(OM_CFG.reward);
 toast('SINGULARIDADE_ÔMEGA ANIQUILADA<small>'+(first?'Troféu: Horizonte Encarnado · Pet: Mini-Singularidade Ômega':'o horizonte se fecha mais uma vez')+'</small>',4);}
{const hb=heraldBossDown;heraldBossDown=function(i){if(i===8&&OM.save)return omFinish();return hb.apply(this,arguments);};}

// =====================================================================
//  PROTOCOLO DO HORIZONTE ZERO (desbloqueio)
// =====================================================================
const OMU={hold:0,pulses:0,orbs:null,orbT:0,ring:null,call:0,armed:0,idle:0,hint:0,msg:'',
 reset(){this.call=0;this.armed=0;this.idle=0;this.hold=0;this.pulses=0;}};
const omHas=k=>LS.get('omega_'+k)==='1';
const omIsl=[5,2,6];
function omOrbsBuild(){if(OMU.orbs)return;OMU.orbs=omIsl.map(i=>{const I=ISLANDS[i],y=Math.max(I.y-I.depth-4,groundH(I.x,I.z)+5),g=new THREE.Group();
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.6,1),rbMat(OM_V,1)),glowSprite(C(1.8,.5,3),12));g.position.set(I.x,y,I.z);scene.add(g);return {g,p:g.position,got:false};});}
function omOrbsKill(){if(!OMU.orbs)return;OMU.orbs.forEach(o=>uKill(o.g));OMU.orbs=null;}
function omRingBuild(){if(OMU.ring)return;const f=v3(BH_DIR.x,0,BH_DIR.z).normalize(),r=v3(f.z,0,-f.x),c=r.multiplyScalar(110).addScaledVector(f,50);c.y=PLAT_Y+70;
 const g=new THREE.Group(),t1=new THREE.Mesh(new THREE.TorusGeometry(6,.55,8,48),rbMat(C(3,1,2),1)),t2=new THREE.Mesh(new THREE.TorusGeometry(7,.25,6,48),rbMat(OM_G,.9));g.add(t1,t2,glowSprite(C(2.6,1.2,1.8),20));g.position.copy(c);g.lookAt(0,c.y,0);scene.add(g);OMU.ring={g,c,n:new V3(0,0,1).applyQuaternion(g.quaternion)};}
function omRingKill(){if(OMU.ring){uKill(OMU.ring.g);OMU.ring=null;}}
function omSay(s){if(OMU.msg===s)return;OMU.msg=s;omHud.innerHTML=s;omHud.style.opacity=s?1:0;}
function omAnyInput(){if(mouseL||mouseR)return true;for(const k in keys)if(keys[k])return true;return false;}
const omCamDir=new V3();
U_TICKS.push(function omProto(dt){
 const free=started&&!CN.on&&!P.dead&&!isBossFightActive()&&!(typeof MEM!=='undefined'&&MEM.inside);
 if(!free){omSay('');if(OMU.armed&&!G.boss){OMU.reset();}return;}
 const sh=ECO.shards,t=clock.elapsedTime;
 // 0) o Horizonte só observa quem já está no 2º ciclo
 if(END.cycle<2){omSay('');omOrbsKill();omRingKill();return;}
 // 1) 5000 Fusões (Fragmentos Áuricos)
 if(!omHas('nucleo')){omOrbsKill();omRingKill();if(sh<OM_CFG.need){omSay('');return;}
  if(!OMU.hint){OMU.hint=1;toast('O HORIZONTE OBSERVA…<small>5000 Fusões. Na borda voltada ao buraco negro do céu, defenda-se imóvel diante dele.</small>',5);}
  // 2) bloquear 10 s parado na borda, encarando o buraco negro: o domo absorve 3 pulsos violetas
  const f=v3(BH_DIR.x,0,BH_DIR.z).normalize(),r=Math.hypot(P.pos.x,P.pos.z);camera.getWorldDirection(omCamDir);
  const ok=r>PLAT_R-14&&(P.pos.x*f.x+P.pos.z*f.z)/Math.max(r,1)>.85&&omCamDir.dot(BH_DIR)>.7&&mouseR&&Math.hypot(P.vel.x,P.vel.z)<1.5&&P.onGround;
  OMU.hold=ok?OMU.hold+dt:Math.max(0,OMU.hold-dt*2);if(OMU.hold<=0)OMU.pulses=0;
  const pc=Math.min(3,Math.floor(OMU.hold/(OM_CFG.holdT/3)));if(pc>OMU.pulses){OMU.pulses=pc;const q=pChest(new V3());ringFx(q,OM_V,10,.6,true);dfNova(q,OM_V,12,1,.4,.8);tone('sine',140,70,.5,.2,AU.rev);dmgText(tmpA.copy(P.pos).setY(P.pos.y+3),'PULSO ABSORVIDO '+pc+'/3','info');}
  if(OMU.hold>0){omSay('PROTOCOLO DO HORIZONTE ZERO<br>sincronizando com o horizonte… '+Math.floor(OMU.hold/OM_CFG.holdT*100)+'%');shake=Math.max(shake,OMU.hold*.03);if(Math.random()<.6){const a=rnd(0,6.283);emit(P.pos.x+Math.cos(a)*3,P.pos.y+rnd(0,3),P.pos.z+Math.sin(a)*3,-Math.cos(a)*2,1,-Math.sin(a)*2,OM_V,.5,.8);}}else omSay('');
  if(OMU.hold>=OM_CFG.holdT){LS.set('omega_nucleo','1');OMU.hold=0;OMU.pulses=0;burst(pChest(new V3()),OM_V,80,14,.8,1);flash(.5,.8);sfx('stinger');omSay('');
   toast('NÚCLEO DE HORIZONTE INSTÁVEL<small>três luzes violetas despertaram sob as ilhas flutuantes · 45 s depois de tocar a primeira</small>',5);}
  return;}
 // 3) três orbes sob as ilhas em 45 s
 if(!omHas('chave')){omRingKill();omOrbsBuild();OMU.orbs.forEach((o,i)=>{o.g.visible=!o.got;o.g.rotation.y+=dt;o.g.children[0].scale.setScalar(1+.15*Math.sin(t*4+i));});
  const n=OMU.orbs.filter(o=>o.got).length;if(n){OMU.orbT-=dt;omSay('CHAVE DE DISTORÇÃO · '+n+'/3 · '+Math.max(0,Math.ceil(OMU.orbT))+' s');if(OMU.orbT<=0){OMU.orbs.forEach(o=>o.got=false);omSay('');toast('A DISTORÇÃO SE DESFEZ<small>toque as 3 luzes em menos de 45 s</small>',2.5);}}
  for(const o of OMU.orbs)if(!o.got&&P.pos.distanceTo(o.p)<5){if(!n)OMU.orbT=OM_CFG.orbT;o.got=true;burst(o.p,OM_V,50,12,.6,1);sfx('chime');
   if(OMU.orbs.every(q=>q.got)){LS.set('omega_chave','1');omOrbsKill();omSay('');flash(.5,.8);sfx('stinger');toast('CHAVE DE DISTORÇÃO GRAVITACIONAL<small>um anel rosa-dourado surgiu à direita do céu · atravesse o centro com um dash aéreo</small>',5);}}
  return;}
 // 4) dash aéreo pelo centro do anel (consome 3000)
 if(!omHas('selo')){omRingBuild();const R=OMU.ring;R.g.rotation.z+=dt*.6;const d=P.pos.distanceTo(R.c);if(d<40)omSay('ANEL DO HORIZONTE<br>dash aéreo pelo centro · consome '+OM_CFG.cost+' Fusões');else omSay('');
  if(d<5&&P.dashT>0&&!P.onGround){if(ECO.shards>=OM_CFG.cost){ECO.shards-=OM_CFG.cost;shardsSave();LS.set('omega_selo','1');omRingKill();omSay('');burst(R.c,C(3,1,2),90,18,.8,1.2);flash(.7,1);sfx('stinger');
    toast('SELO ÔMEGA: HORIZONTE ENCARNADO (0xOMEGA)<small>empunhe a Eternidade Primordial, com todas as melhorias e as 3 poções ativas · voe rumo ao buraco negro do céu… e então solte tudo · na chegada, ascenda [H]</small>',5);}else if(!OMU.warn||t-OMU.warn>3){OMU.warn=t;toast('FUSÕES INSUFICIENTES<small>o anel exige '+OM_CFG.cost+'</small>',2);}}
  return;}
 omRingKill();
 // 5) voar rumo ao buraco negro até a tela tremer e a música parar; então soltar todos os controles por 3 s
 camera.getWorldDirection(omCamDir);
 const miss=omReq();
 if(miss.length){if(OMU.armed){OMU.reset();setMusic("calm");}OMU.call=0;const nearBH=P.pos.y>PLAT_Y+30&&!P.onGround&&omCamDir.dot(BH_DIR)>.85;omSay(nearBH?"O HORIZONTE NÃO TE RECONHECE<br><small>falta: "+miss.join(' · ')+"</small>":"");return;}
 if(!OMU.armed){const toward=P.pos.y>PLAT_Y+30&&!P.onGround&&(P.vel.dot(BH_DIR)>4||omCamDir.dot(BH_DIR)>.85&&P.flying);OMU.call=toward?OMU.call+dt:Math.max(0,OMU.call-dt*.5);
  if(OMU.call>0){shake=Math.max(shake,OMU.call*.35);if(Math.random()<OMU.call*.2)glitchScreen(.08);}
  if(OMU.call>=4){OMU.armed=12;OMU.idle=0;setMusic(null);tone('sine',50,30,2,.3);flash(.3,1);omSay('. . .');}}
 else{OMU.armed-=dt;shake=Math.max(shake,.25);OMU.idle=omAnyInput()?0:OMU.idle+dt;if(OMU.idle>.4)omSay('. . . '+Math.min(3,OMU.idle).toFixed(1));
  if(OMU.idle>=3){omSay('');OMU.reset();omBegin();return;}if(OMU.armed<=0){OMU.reset();omSay('');setMusic('calm');}}});
// ?omega=1 · libera o protocolo e invoca direto (teste)
if(new URLSearchParams(location.search).has('omega')){LS.set('omega_nucleo','1');LS.set('omega_chave','1');LS.set('omega_selo','1');if(ECO.shards<OM_CFG.need){ECO.shards=OM_CFG.need;shardsSave();}
 let n=0;const iv=setInterval(()=>{n++;const intro=typeof U17!=='undefined'&&(U17.pro||U17.ini);if(started&&!CN.on&&!intro&&!G.boss&&n>20){clearInterval(iv);omBegin();}if(n>2400)clearInterval(iv);},100);}
// a Ascensão não se esgota durante a luta contra a Singularidade (só cai se trocar de arma)
U_TICKS.push(function omAsc(){if(G.boss===OM.B&&OM.B&&!OM.B.dying&&typeof ASC!=="undefined"&&ASC.on)ASC.t=Math.max(ASC.t,30);});
window.U33=true;
