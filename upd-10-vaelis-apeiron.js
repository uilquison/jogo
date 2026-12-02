'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 10 — VAELIS-00 (firewall + adaptação) e APEIRON (tanque + 4 quadrantes)
// =====================================================================
const VL_CFG={phase2:.5,firewall:.4,segfault:2.5,segMul:1.5,nodeHp:.03,lockSec:3.5,lockRed:.55,swapBonus:1.25,swapT:3,grav:2,death:3.2};
const VL_HEX='#D946EF',VL_C=C(2.6,.5,3);
const vlTex=(t,c)=>canvasTex(256,96,(g,w,h)=>{g.fillStyle='rgba(20,4,30,.85)';g.fillRect(0,0,w,h);g.strokeStyle=c||VL_HEX;g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);g.fillStyle='#fbcfe8';g.font='bold 22px monospace';g.fillText(t,14,56);});
let vlFatal=null;const vlHit={t:0,w:-1,last:0};
let vlGrav=0,vlBonus=0;
{const up=updatePlayer;updatePlayer=function(dt){vlGrav-=dt;vlBonus-=dt;const g=U_PHYS.g;if(vlGrav>0)U_PHYS.g=g*1.75;up(dt);U_PHYS.g=g;};}
MAKERS[1]=(mk=>function(){const B=mk(),K=rbKit(B),root=B.root;let pose='',ready=false,phaseN=0,kneel=0;B.rework='vl';B.phase=1;B.armor=0;
 const visor=B.visor,vDummy={material:{color:C(1,1,1)},scale:new V3(1,1,1)};
 // nódulos orbitais: no .glb são as 3 peças do próprio modelo; na reserva, malhas simples
 K.nodes=[0,1,2].map(i=>({i,hp:1,p:new V3(),o:null,ln:null}));
 const nAlive=()=>K.nodes.filter(n=>n.hp>0).length;
 function build(){if(ready)return;const glb=!!window.VAELIS_MODEL;if(glb&&!B.orbs)return;ready=true;
  if(B.orbs&&B.orbs.length){// isolamento: nada do corpo/visor procedural fica na cena
   if(visor.parent)visor.parent.remove(visor);visor.geometry.dispose();B.visor=vDummy;rbPurge(B.cubes.map(q=>q.l));const del=[];B.torso.traverse(c=>{if(c.isMesh&&!c.isSkinnedMesh&&!c.visible)del.push(c);});rbPurge(del);
   B.orbs.forEach((o,i)=>{B.g.add(o);K.nodes[i].o=o;});B.orbs=[];}
  else{const m=new THREE.MeshStandardMaterial({color:0x1e1030,metalness:.9,roughness:.25,emissive:0xd946ef,emissiveIntensity:.35});K.nodes.forEach(n=>{const g=new THREE.Group();g.add(mesh(new THREE.IcosahedronGeometry(.75,0),m),meshR(new THREE.TorusGeometry(1.15,.12,6,28),new THREE.MeshBasicMaterial({color:VL_C}),0,0,0,Math.PI/2,0,0));B.g.add(g);n.o=g;});}
  K.nodes.forEach(n=>{n.gl=glowSprite(VL_C,2.6);B.g.add(n.gl);n.ln=new THREE.Mesh(beamGeo,rbMat(VL_C,.35));B.g.add(n.ln);});
  K.sph=[0,1,2].map(()=>({p:new V3(0,-900,0),r:1.5,node:true}));B.sph.push(...K.sph);
  const A=(par,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);par.add(o);return o;};K.eye=A(B.head,0,0,1.15);K.core=A(B.torso,0,.25,1.3);}
 const eye=()=>K.eye?K.eye.getWorldPosition(new V3()):B.sph[1].p.clone(),core=()=>K.core?K.core.getWorldPosition(new V3()):B.sph[0].p.clone();
 const restore=()=>K.nodes.forEach(n=>{n.hp=1;n.boom=0;if(n.o)n.o.visible=true;});
 function segfault(){K.cancel();K.seg=VL_CFG.segfault;B.stunT=Math.max(B.stunT,VL_CFG.segfault);setState(B,'idle',1);glitchScreen(.5);sfx('glitch');sfx('boom',.6);toast('SEGFAULT<small>núcleo exposto · dano ×1,5</small>',2);}
 function nodeHit(n,d){if(n.hp<=0)return;n.hp-=d/(B.maxHp*VL_CFG.nodeHp);n.o&&burst(n.p,COL.pink,6,7,.3,.5);if(n.hp<=0){n.hp=0;if(n.o)n.o.visible=false;burst(n.p,COL.pink,50,16,.7,1);dfDebris(n.p.clone(),8,VL_C,{geo:'box',speed:12,grav:10,s0:.12,s1:.35});sfx('boom',.4);sfx('zap');toast('FIREWALL ['+nAlive()+'/3]',1);if(!nAlive())segfault();}}
 B.sphAt=at=>{for(const n of K.nodes)if(n.hp>0&&n.p.distanceTo(at)<2.6)return n;return null;};
 B.dmgMod=(d,o,at,W)=>{if(K.tr>0)return 0;const n=at&&B.sphAt(at);if(n&&!o.dot){nodeHit(n,d*(W.id==='scythe'?1.3:1));}
  if(nAlive()>0)d*=1-VL_CFG.firewall;if(K.seg>0)d*=VL_CFG.segMul;
  if(K.lock===o.w&&!o.dot){d*=1-VL_CFG.lockRed;if(Math.random()<.2)dmgText(at.clone().add(v3(0,1.4,0)),'ADAPTADO','weak');}
  if(vlBonus>0)d*=VL_CFG.swapBonus;return d;};
 B.onHit=(d,o)=>{if(o.dot||o.w===undefined)return;const t=B.t;if(o.w!==vlHit.w||t-vlHit.last>1.2||t<vlHit.last){vlHit.w=o.w;vlHit.t0=t;}vlHit.last=t;
   if(K.lock!==o.w&&t-vlHit.t0>VL_CFG.lockSec){K.lock=o.w;K.lockT=0;sfx('glitch');toast('ADAPTATION_LOCK<small>'+WEAP[o.w].name.split(' — ')[0]+' −55% · troque de arma</small>',1.8);}
   if(o.melee){K.bur=(K.bur||0)+d;}};
 K.lock=-1;const unlock=()=>{if(K.lock>=0){K.lock=-1;}vlHit.t0=B.t;};
 // ---- pop-ups 3D interativos ----
 const PW=[];
 function popup(pos,face,wait){const W=spawnWindow(pos,face);W.hp=3;W.life=99;W.cd=99;W.vl={t:0,wait};PW.push(W);const ring=new THREE.Mesh(new THREE.PlaneGeometry(6.4,4.4),rbMat(VL_C,.25));W.m.add(ring);ring.position.z=-.02;W.rg=ring;tone('square',988,988,.09,.07);setTimeout(()=>tone('square',784,784,.12,.07),110);return W;}
 function popTick(dt){for(let i=PW.length-1;i>=0;i--){const W=PW[i];
   if(!windows.includes(W)){PW.splice(i,1);W.rg.material.dispose();if(!W.done){const c=core();bolt(W.m.position.clone(),c,1.1,VL_C);K.back=(K.back||0)+1;hitBoss(B,B.maxHp*.004,c,{w:P.weapon,ranged:true,quiet:true,adp:true});burst(c,COL.pink,20,9,.4,.7);dmgText(W.m.position.clone().add(v3(0,2,0)),'[ CANCELADO ]','info');}continue;}
   W.vl.t+=dt;W.cd=9;const k=W.vl.t/W.vl.wait;W.rg.material.opacity=.15+.35*(Math.sin(W.vl.t*(8+k*26))>0?1:0);W.m.material.color.setRGB(1.2+k*1.4,1.2,1.4+k);
   if(P.dashT>0){const q=winLocal(W,pChest(tmpC),tmpD);if(q.x>-.4&&Math.abs(q.x)<3.8&&Math.abs(q.y)<2.8&&Math.abs(q.z)<1.6){killWindow(W,false);continue;}}
   if(k>=1){W.done=true;const p=W.m.position.clone();const i2=windows.indexOf(W);if(i2>=0)windows.splice(i2,1);scene.remove(W.m);PW.splice(i,1);W.rg.material.dispose();dfNova(p,VL_C,.6,5.5,.35,.7);ringFx(p.clone(),VL_C,8,.4,true);sfx('boom',.35);if(!P.dead&&pChest(tmpC).distanceTo(p)<5.6){const r=hurtPlayer(90,p);if(r==='hit'&&B.phase>1){vlGrav=VL_CFG.grav;toast('INVENTORY.GRAVITY = TRUE<small>pulo pesado · 2 s</small>',1.4);}}}}}
 const popClear=()=>{for(const W of PW)W.done=true;PW.length=0;};
 const go=(x,y,z,sp,dt)=>{B.pos.lerp(tmpD.set(x,y,z),Math.min(1,dt*(sp||.9)));};
 const ATK={
  pop(){const A={name:'SEGFAULT',cd:1.3,st:'windows'};A.upd=(dt,t)=>{A.ev(.35,'a',()=>{const f=fwdFlat(),vf=v3(P.vel.x,0,P.vel.z),d=vf.lengthSq()>9?vf.normalize().clone():rbFlat(B.pos).negate(),sd=v3(d.z,0,-d.x),c=pChest(new V3()),n=B.phase>1?5:3;const ps=n===3?[[5,0],[8,-4.5],[8,4.5]]:[[6,0],[0,6],[0,-6],[-6,0],[10,3]];ps.forEach(([a,b],i)=>setTimeout(()=>{if(!B.active||CN.on)return;popup(c.clone().addScaledVector(d,a).addScaledVector(sd,b).add(v3(0,.6,0)),pChest(new V3()),1.5+i*.12);},i*70));sfx('glitch');});return t>1.5;};return A;},
  beam(){const A={name:'FEIXE TRIPLO',cd:1.4,st:'laser'};const bs=[K.beam(VL_C,.8),K.beam(RB_COL.ma,.4),K.beam(RB_COL.ma,.4)];let a0=0,tk=0;A.kill=()=>{bs.splice(0).forEach(b=>b.kill());K.lens=0;B.lAng=undefined;};
   A.upd=(dt,t)=>{K.lens=1;const o=eye(),f=rbFlat(o);const at0=Math.atan2(f.x,f.z);if(t<.65)a0=at0;else if(B.phase>1&&t>.8)a0+=clamp(wrapA(at0-a0),-.5*dt,.5*dt);B.lAng=a0;const q=t-.8,D=90,pit=Math.atan2(P.pos.y+1.2-o.y,Math.max(6,Math.hypot(P.pos.x-o.x,P.pos.z-o.z)));if(t<.65||B.phase>1)A.p=lerp(A.p===undefined?pit:A.p,pit,Math.min(1,dt*3));
    const E=(s,a)=>v3(s.x+Math.sin(a)*Math.cos(A.p)*D,s.y+Math.sin(A.p)*D,s.z+Math.cos(a)*Math.cos(A.p)*D);bs[0].set(o,E(o,a0),q<0);const sw=q<0?.5:B.phase>1?.75-q*.9:.6-.45*Math.min(1,q/1.5);
    [1,2].forEach(i=>{const s=i===1?1:-1,n=K.nodes[i===1?1:2],src=n.hp>0?n.p:o;if(n.hp<=0&&K.nodes[0].hp<=0&&nAlive()===0){bs[i].set(o,o,true);return;}bs[i].set(src,E(src,a0+s*(B.phase>1?sw:sw)),q<0);});
    if(q>0){A.ev(.8,'z',()=>{sfx('zap');shake=Math.max(shake,.4);});bs[0].hit(95);bs[1].hit(70);bs[2].hit(70);}
    if(q>1.6){A.kill();return true;}};return A;},
  swap(){const A={name:'SWAP_WEAPON_OVERRIDE',cd:1.5,st:'teleport'};const b=K.beam(VL_C,.12);A.upd=(dt,t)=>{b.set(core(),pChest(new V3()),t<.6);if(Math.random()<.6){const c=pChest(tmpC);emit(c.x+rnd(-1,1),c.y+rnd(-1,1),c.z+rnd(-1,1),0,1,0,VL_C,.5,.4);}
    if(t>=.65){b.kill();glitchScreen(.4);sfx('glitch');const L=[0,1,2,3,4,5].filter(i=>i!==P.weapon);if(!LEG.active&&P.weapon!==7&&!CN.on){setWeapon(L[Math.random()*L.length|0],true);vlBonus=VL_CFG.swapT;unlock();toast('INVENTÁRIO SEQUESTRADO → '+WEAP[P.weapon].name.toUpperCase()+'<small>+25% de dano por 3 s</small>',1.8);}return true;}};A.kill=()=>{if(b)b.kill();};return A;},
  desync(){const A={name:'DESYNC',cd:1.2,st:'teleport'};A.upd=(dt,t)=>{root.visible=Math.random()<.6;if(t<.45)return;if(!A.g){A.g=1;root.visible=true;const p=B.pos.clone();const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:VL_C,wireframe:true,transparent:true,opacity:.6});g.add(mesh(new THREE.BoxGeometry(4,4.4,2.6),m,0,6,0),mesh(new THREE.BoxGeometry(2,1.5,1.8),m,0,9.4,0),mesh(new THREE.BoxGeometry(1.2,4,1.2),m,-1.2,2,0),mesh(new THREE.BoxGeometry(1.2,4,1.2),m,1.2,2,0));g.position.copy(p);g.rotation.y=B.yaw;const o=K.grp(g);o.upd=()=>{m.opacity=.6*(1-o.t/1.2);if(o.t>1.2)o.kill();};
      const v=rbFlat(P.pos.clone().add(v3(0,0,0)));const d=v3(P.pos.x-p.x,0,P.pos.z-p.z).normalize();B.pos.copy(rbIn(v3(P.pos.x+d.x*22,PLAT_Y+3,P.pos.z+d.z*22),60));burst(B.pos.clone().add(v3(0,6,0)),COL.pink,50,14,.6,1);sfx('glitch');B.jit=.1;A.n=0;}
    if(A.n<3&&t>.6+A.n*.16){A.n++;for(const n of K.nodes)if(n.hp>0){const d=aimDir(n.p,true,34).clone().multiplyScalar(34);bullet(n.p.x,n.p.y,n.p.z,d.x,d.y,d.z,{col:VL_C,dmg:60,r:.5,life:4});}sfx('zap',.5);}return t>1.2;};A.kill=()=>{root.visible=true;};return A;}};
 B.absorb=()=>false;
 B.phases=[{at:VL_CFG.phase2,fn(){K.cancel();popClear();clearWindows();clearBullets();K.tr=.001;K.seg=0;B.stunT=0;setState(B,'idle',2);}}];
 B.chips=()=>{const c=[rbPh(B),['ARMADURA 50% · A FOICE IGNORA','#94a3b8'],['FIREWALL ['+nAlive()+'/3]'+(nAlive()?' −40%':''),nAlive()?'#e879f9':'#4ade80']];if(K.seg>0)c.push(['SEGFAULT ×1,5','#4ade80']);if(K.lock>=0)c.push(['ADAPTATION_LOCK · '+WEAP[K.lock].name.split(' — ')[0].toUpperCase()+' −55%','#f0abfc']);if(vlBonus>0)c.push(['OVERRIDE +25%','#fbbf24']);if(vlGrav>0)c.push(['INVENTORY.GRAVITY','#f87171']);return c;};
 B.reset=()=>{K.cancel();popClear();clearWindows();hideInventory();K.tr=0;K.seg=0;K.bur=0;K.sw=-99;unlock();vlGrav=vlBonus=0;root.visible=true;restore();setState(B,'idle',2.2);B.pos.set(0,PLAT_Y+3,-26);};
 B.cleanup=()=>{K.cancel();popClear();clearWindows();hideInventory();unlock();vlGrav=vlBonus=0;root.visible=true;K.lens=0;};
 B.ai=dt=>{B.st+=dt;K.vw-=dt;K.tick(dt);popTick(dt);pose='';if(K.lastW!==P.weapon){K.lastW=P.weapon;if(K.lock>=0&&K.lock!==P.weapon)toast('ADAPTAÇÃO LIMPA',.9);unlock();}
  K.bur=Math.max(0,(K.bur||0)-B.maxHp*.012*dt);
  if(K.tr>0){const t=K.tr+=dt;go(0,PLAT_Y+3,-6,3,dt);if(t>.4&&!K.t1){K.t1=1;restore();const c=core();toast('CRITICAL_EXCEPTION: 0x00VAELIS<small>OVERCLOCK CORROMPIDO · FASE 2</small>',2.2);glitchScreen(.6);for(let k=0;k<5;k++)bolt(c,c.clone().add(v3(rnd(-9,9),rnd(-6,6),rnd(-9,9))),.8,VL_C);roar(B);}if(t>=1.5){K.tr=0;K.t1=0;setState(B,'idle',.7);}return;}
  if(K.cur){const A=K.cur;A.t+=dt;if(A.upd(dt,A.t)&&K.cur===A)K.end();return;}
  B.orb+=dt*(B.phase>1?.5:.35);go(clamp(P.pos.x+Math.sin(B.orb)*17,-62,62),PLAT_Y+3+Math.sin(B.t*.7),clamp(P.pos.z+Math.cos(B.orb)*17,-62,62),1,dt);B.cd-=dt;
  if(K.bur>B.maxHp*.03&&B.cd<1){K.bur=0;K.start(ATK.desync());return;}
  if(B.cd<=0){const L=['pop','beam','pop','beam'];if(B.t-(K.sw||-99)>14)L.push('swap');const k=K.pick(L);if(k==='swap')K.sw=B.t;K.start(ATK[k]());}};
 const anim0=B.anim;B.anim=(dt,b)=>{build();K.seg=Math.max(0,(K.seg||0)-dt);if(K.segOn&&K.seg<=0&&B.active)restore();K.segOn=K.seg>0;
  const s=B.state,st=B.st,n0=B.n;if(K.cur&&K.cur.st){B.state=K.cur.st;B.st=K.cur.t;B.n=0;}try{anim0(dt,b);}finally{B.state=s;B.st=st;B.n=n0;}
  if(kneel>0&&B.mech){B.mech.thighR.rotation.x=lerp(B.mech.thighR.rotation.x,-1.2,kneel);B.mech.thighL.rotation.x=lerp(B.mech.thighL.rotation.x,-.2,kneel);B.mech.shinR.rotation.x=lerp(B.mech.shinR.rotation.x,1.5,kneel);B.mech.shinL.rotation.x=lerp(B.mech.shinL.rotation.x,1.6,kneel);B.torso.rotation.set(.3*kneel,0,0);B.head.rotation.set(.5*kneel,0,0);}
  if(!ready)return;const c=B.sph[0].p,sp=B.phase>1?2:1;phaseN+=dt*1.1*sp;const fw=v3(Math.sin(B.yaw),0,Math.cos(B.yaw)),rt=v3(fw.z,0,-fw.x),vis=B.g.visible;
  K.nodes.forEach((n,i)=>{const a=phaseN+i*2.094,tg=tmpA;if(K.lens)tg.copy(c).addScaledVector(fw,5.2).addScaledVector(rt,(i===1?3.2:i===2?-3.2:0)).add(tmpB.set(0,i?1:3.2,0));else tg.set(c.x+Math.cos(a)*5.6,c.y+Math.sin(a*1.3+i)*1.7-(i===2?2:0),c.z+Math.sin(a)*5.6);if(n.p.lengthSq()<1||n.p.distanceTo(tg)>30)n.p.copy(tg);n.p.lerp(tg,Math.min(1,dt*7));const al=n.hp>0&&!n.boom;
   if(n.o){if(n.o.parent===B.g){n.o.position.copy(n.p);const k=B.mech?root.scale.x:1;n.o.scale.setScalar(k*(n.born===undefined?1:n.born));}n.o.rotation.z+=dt*2;n.o.rotation.y+=dt;n.o.visible=al&&root.visible;}
   n.gl.visible=al&&root.visible;n.gl.position.copy(n.p);n.gl.scale.setScalar(2+Math.sin(B.t*6+i)*.3);n.ln.visible=al&&root.visible;n.ln.position.copy(c);n.ln.lookAt(n.p);n.ln.scale.set(.05,.05,c.distanceTo(n.p));K.sph[i].p.copy(al&&vis?n.p:tmpB.set(0,-900,0));K.sph[i].r=al?1.5:.01;});};
 B.dieAnim=()=>{B.jit=0;};
 B.arrival=()=>{B.phase=1;B.reset();kneel=0;B.pos.set(0,PLAT_Y+3,-18);K.nodes.forEach(n=>{n.born=0;n.p.set(0,0,0);});const cut=new THREE.Plane(v3(0,-1,0),PLAT_Y-2),mats=new Set();B.g.traverse(q=>{if(q.isMesh&&q.material)mats.add(q.material);});const lc=renderer.localClippingEnabled;renderer.localClippingEnabled=true;mats.forEach(m=>{m.clippingPlanes=[cut];m.needsUpdate=true;});let done=false;const un=()=>{if(done)return;done=true;mats.forEach(m=>{m.clippingPlanes=null;m.needsUpdate=true;});renderer.localClippingEnabled=lc;};
  return {blendIn:0,blendOut:.6,upd(dt,t){const k=clamp(t/1.15,0,1);cut.constant=PLAT_Y-2+Math.floor(k*9)/9*26;if(t<1.2)for(let q=0;q<4;q++)emit(rnd(-4,4),cut.constant-rnd(0,.5),-18+rnd(-2,2),rnd(-6,6),0,0,Math.random()<.5?VL_C:RB_COL.cy,.6,.3);else un();const b=easeO(clamp((t-1.3)/.6,0,1));K.nodes.forEach(n=>{n.born=b;});B.jit=t<1.2&&Math.random()<.3?.03:0;},onEnd(){un();K.nodes.forEach(n=>{n.born=1;});},shots:[
   {d:1.2,fov:48,on(){fadeTo(0,.2);sfx('glitch');glitchScreen(.8);cineNarr('BOOTING ANOMALY_00',true);},off(){cineNarr(null);},cam:camDolly(v3(8,PLAT_Y+4,2),v3(6,PLAT_Y+5,0),v3(0,PLAT_Y+7,-18),v3(0,PLAT_Y+9,-18))},
   {d:1,fov:40,on(){dfNova(core(),VL_C,.5,9,.5,.6);sfx('zap');},ev:[[.2,()=>sfx('servo')],[.5,()=>K.nodes.forEach(n=>burst(n.p,COL.pink,20,6,.4,.7))]],cam:(k,t,O,L)=>{L.copy(B.sph[0].p);O.copy(L).add(tmpA.set(6-k*2,1,12));}},
   {d:.8,fov:46,on(){roar(B);cineCard(B.no,B.name,B.title);},off(){cineCard(null);},cam:(k,t,O,L)=>{L.copy(B.sph[0].p);O.set(-5,PLAT_Y+3,-3+k*2);}}]};};
 B.vlDeath=()=>{let T=0,c0=null,W=[];const once={},ev=(t,f)=>{if(T>=t&&!once[t]){once[t]=1;f();}};const cut=rbCut(B,[VL_C,RB_COL.ma],'box',{h:18,w:3.6,n:3});if(!vlFatal)vlFatal=vlTex('FATAL_ERROR');
  const tick=dt=>{T+=dt;if(!c0)c0=B.pos.clone();B.yaw=lerp(B.yaw,0,Math.min(1,dt*4));ev(.01,()=>{K.cancel();popClear();clearWindows();clearBullets();glitchScreen(.4);});
   K.nodes.forEach((n,i)=>ev(.2+i*.26,()=>{if(n.o)n.o.visible=true;n.hp=1;n.boom=1;burst(n.p,COL.pink,60,18,.7,1.1);dfNova(n.p.clone(),VL_C,.5,6,.4,.7);sfx('boom',.5);shake=Math.max(shake,.6);}));
   const k=easeI(clamp((T-1)/.5,0,1));if(T>1){kneel=k;B.pos.set(lerp(c0.x,0,k),lerp(c0.y,PLAT_Y-1.2,k),lerp(c0.z,-8,k));}ev(1.5,()=>{sfx('heavy');shake=.9;ringFx(v3(0,PLAT_Y+.3,-8),VL_C,14,.5,false);});
   if(T>1&&T<2.2&&W.length<26&&Math.random()<.5){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.9),new THREE.MeshBasicMaterial({map:vlFatal,transparent:true,side:THREE.DoubleSide,depthWrite:false}));const c=B.sph[0].p;m.position.set(c.x+rnd(-6,6),c.y+rnd(-4,5),c.z+rnd(1,5));scene.add(m);W.push(m);tone('square',rnd(300,900),200,.05,.04);}
   W.forEach(m=>{m.lookAt(camera.position);m.material.opacity=Math.random()<.15?.1:.95;});ev(2.15,()=>{W.forEach(m=>uKill2(m));W=[];tone('sawtooth',440,40,.9,.15);});
   if(T>=2.2)cut.set(clamp((T-2.2)/.95,0,1));ev(VL_CFG.death-.05,()=>{B.g.visible=false;rbSpoils(0,-5);});};
  return {col:C(2.6,.4,1.8),shots:[{d:1,fov:44,upd:tick,cam:(k,t,O,L)=>{L.copy(B.sph[0].p);O.copy(L).add(tmpA.set(9,2,15));}},{d:1.2,fov:42,upd:tick,cam:(k,t,O,L)=>{L.copy(B.sph[0].p);O.set(L.x-6+k*3,PLAT_Y+4,L.z+14);}},{d:1,fov:44,upd:tick,cam:(k,t,O,L)=>{L.set(0,PLAT_Y+4+k*3,-8);O.set(4,PLAT_Y+3,8);},off(){tick(.2);}}],end(){cut.end();kneel=0;W.forEach(m=>uKill2(m));K.nodes.forEach(n=>{n.boom=0;});}};};
 return B;})(MAKERS[1]);
DEATH.vaelis=B=>B.vlDeath();

// =====================================================================
//  III · APEIRON
// =====================================================================
const AP_CFG={phase2:.5,armor:.5,breakT:4.5,breakMul:1.2,flyAlt:24,flyDrain:3,pull:20,pill:6,quad:3.5,bast:{trig:.2,t:1.6},death:3.5};
const AP_C=C(1.6,.5,3),AP_A=C(2.2,.9,3);
MAKERS[2]=(mk=>function(){const B=mk(),K=rbKit(B),mono=B.mono,anim0=B.anim;B.rework='ap';B.phase=1;let sink=0,tipOff=false,veins=1,fall=null,fastO=0;const HY=22;
 const tip=mono.children[2],obs=tip.material;K.brk=0;const BY=18.2; // altura do centro até a ponta
 const tipP=()=>v3(mono.position.x,mono.position.y-17.5,mono.position.z);
 // cratera rúnica permanente
 const crater=new THREE.Group();crater.visible=false;scene.add(crater);{const m=rbMat(AP_C,.5);for(const r of [6,7.4])crater.add(meshR(new THREE.RingGeometry(r-.16,r,6+(r|0)*4),m,0,0,0,-Math.PI/2,0,0));for(let k=0;k<9;k++){const a=k*.698;crater.add(meshR(new THREE.PlaneGeometry(.35,rnd(4,9)),m,Math.sin(a)*9.5,0,Math.cos(a)*9.5,-Math.PI/2,0,-a));}const bl=new THREE.Mesh(discGeo,new THREE.MeshBasicMaterial({color:0x06030c,transparent:true,opacity:.75,depthWrite:false}));bl.scale.setScalar(6);crater.add(bl);crater.position.set(0,PLAT_Y+.55,0);}
 const go=(x,y,z,sp,dt)=>{B.pos.lerp(tmpD.set(x,y,z),Math.min(1,dt*sp));};
 const p2=()=>B.phase>1;
 // ---- ruptura de armadura ----
 B.defNow=()=>K.brk>0?0:AP_CFG.armor;B.knockImmune=true;
 B.dmgMod=(d,o,at)=>{if(K.tr>0)return d*.2;if(K.brk>0)d*=AP_CFG.breakMul;if(K.sh>0&&at&&!o.dot){const y=at.y-mono.position.y;if(y>-11&&o.ranged){if(Math.random()<.3)dmgText(at.clone().add(v3(0,1.5,0)),'BLOQUEADO','weak');return 0;}if(y>-11)d*=.35;}return d;};
 B.onHit=d=>{K.bur=(K.bur||0)+d;if(K.bur>=B.maxHp*AP_CFG.bast.trig){K.bur=0;if(!(K.sh>0)&&!K.tr)K.bastQ=true;}};
 function rupture(){K.brk=AP_CFG.breakT;const p=tipP();dfNova(p,AP_A,1,14,.5,.7);burst(p,COL.purple,80,18,.9,1.2);for(let k=0;k<4;k++)bolt(pChest(new V3()),p,1,AP_C);sfx('boom',.8);sfx('parry');toast('RUPTURA DE ARMADURA<small>veios apagados por 4,5 s · +20% de dano</small>',2);}
 // ---- 4 quadrantes ----
 const qh=document.createElement('div');qh.hidden=true;qh.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:7';qh.innerHTML='<style>.apq{position:absolute;display:grid;place-items:center;font:900 13vmin/1 system-ui;color:#d8b4fe;text-shadow:0 0 24px #9333ea,0 0 4px #000;border:2px solid rgba(168,85,247,.5);box-sizing:border-box;opacity:.42}.apq.on{opacity:1;background:radial-gradient(rgba(147,51,234,.3),transparent 70%)}</style>'+[[0,0],[50,0],[0,50],[50,50]].map(([x,y])=>`<div class="apq" style="left:${x}%;top:${y}%;width:50%;height:50%"><span></span></div>`).join('');document.body.appendChild(qh);const qe=[...qh.querySelectorAll('.apq')],AR={L:'←',R:'→',U:'↑',D:'↓'},OP={L:'R',R:'L',U:'D',D:'U'};
 const ATK={
  pill(){const A={name:'ERUPÇÃO DE PILARES RÚNICOS',cd:1.3};const n=AP_CFG.pill,L=[];A.upd=(dt,t)=>{K.low=1;if(!L.length){const v=rbFlat(B.pos),sd=v3(v.z,0,-v.x),c=P.pos.clone();for(let k=0;k<n;k++){const p=p2()?rbIn(v3(c.x+sd.x*(k-2.5)*7,PLAT_Y,c.z+sd.z*(k-2.5)*7),70):rbIn(v3(c.x+(k?rnd(-11,11):0),PLAT_Y,c.z+(k?rnd(-11,11):0)),70);const w=p2()?.8+Math.min(k,n-1-k)*.35:.8+k*.22;telegraph(p,3,w,AP_C);L.push({p,w,d:0});}sfx('rumble',1.5);}
    for(const q of L)if(!q.d&&t>q.w){q.d=1;const m=new THREE.MeshStandardMaterial({color:0x3a3f55,emissive:0x9333ea,emissiveIntensity:.7,flatShading:true,roughness:.6}),g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(1.5,2.4,14,6),m,0,7,0));g.position.copy(q.p);const o=K.grp(g);sfx('boom',.35);shake=Math.max(shake,.35);breakTiles(q.p,1.5,5);let h=0;o.upd=d=>{const k=o.t<.22?easeO(o.t/.22):1;g.position.y=PLAT_Y-14+14*k;if(o.t>.22&&!o.sh){o.sh=1;dfDebris(v3(q.p.x,PLAT_Y+13,q.p.z),10,AP_C,{solid:0x3a3f55,geo:'tet',speed:14,grav:12,s0:.3,s1:.8,life:2});for(let z=0;z<6;z++){const a=z*1.047;bullet(q.p.x,PLAT_Y+13,q.p.z,Math.cos(a)*11,15,Math.sin(a)*11,{col:AP_C,dmg:60,r:.55,grav:9,life:2.6});}}
       if(!h&&!P.dead&&Math.hypot(P.pos.x-q.p.x,P.pos.z-q.p.z)<2.9&&P.pos.y<g.position.y+14&&o.t<.5){h=1;hurtPlayer(110,q.p);P.vel.y=Math.max(P.vel.y,14);}if(o.t>.9){g.scale.y=Math.max(.01,1-(o.t-.9)*4);if(o.t>1.15)o.kill();}};}
    if(t>L[L.length-1].w+.9&&t>2.6){K.low=0;return true;}};A.kill=()=>{K.low=0;};return A;},
  quad(){const A={name:null,cd:1.5};let dirs=['L','R','U','D'],cur=0,ct=0,out=0,inv=0,base=null,hits=0,qd=null,pulse=0,cross=null;A.kill=()=>{qh.hidden=true;K.lev=0;if(cross)cross.kill();cross=null;};toast('DECRETO DOS 4 QUADRANTES<small>resista à seta acesa · não toque as bordas</small>',1.4);sfx('portal');
   A.upd=(dt,t)=>{if(!cross){const g=new THREE.Group(),m=rbMat(AP_C,.5);for(const r of [0,1.571]){const q=meshR(new THREE.PlaneGeometry(1,110),m,0,0,0,-Math.PI/2,0,r);g.add(q);}g.position.set(P.pos.x,PLAT_Y+.6,P.pos.z);cross=K.grp(g);}
    if(t<.9){cross.g.children.forEach(c=>c.material.opacity=.3+.3*Math.sin(t*20));return;}
    const q=t-.9;if(!base){base=v3(P.pos.x,PLAT_Y+7,P.pos.z);base.x=clamp(base.x,-40,40);base.z=clamp(base.z,-40,40);dirs.sort(()=>Math.random()-.5);qh.hidden=false;ct=0;}
    if(p2()&&!inv&&q>=AP_CFG.quad/2){inv=1;dirs=dirs.map(d=>OP[d]);tone('square',1200,300,.3,.1);flash(.2,.2);toast('INVERSÃO',.6);}
    const i=Math.min(3,Math.floor(q/(AP_CFG.quad/4)));cur=i;qe.forEach((e,k)=>{e.classList.toggle('on',k===i);e.firstChild.textContent=AR[dirs[k]];e.style.transform=k===i?`scale(${1+.02*Math.sin(t*22)})`:'none';});
    // levitação + arrasto na direção da seta
    K.lev=1;P.flying=false;const r=v3(Math.cos(yaw),0,-Math.sin(yaw)),d=dirs[i],pl=.55+.45*Math.sin(q*9);P.pos.y=lerp(P.pos.y,base.y+(K.ly||0),Math.min(1,dt*5));P.vel.y=0;const F=23*pl;if(d==='L')P.vel.addScaledVector(r,-F*dt*2.2);else if(d==='R')P.vel.addScaledVector(r,F*dt*2.2);K.ly=clamp((K.ly||0)+((d==='U'?1:d==='D'?-1:0)*4.2*pl+(keys.Space?5:0)-(keys.KeyC||keys.KeyS&&d==='U'?5:0)+(d==='D'&&keys.KeyW?5:0))*dt,-8,8);
    const off=v3(P.pos.x-base.x,0,P.pos.z-base.z);if(!out&&(off.length()>17||Math.abs(K.ly)>6.4)){out=1;hurtPlayer(120,null,{unblockable:true});toast('ARREMESSADO CONTRA A BORDA',1.2);shake=1;}
    pulse-=dt;if(pulse<=0){pulse=.34;const c=pChest(new V3()),o={L:r.clone(),R:r.clone().negate(),U:v3(0,-1,0),D:v3(0,1,0)}[d];for(let k=0;k<2;k++){const s=c.clone().addScaledVector(o,16).add(v3(rnd(-6,6),rnd(-4,4),rnd(-6,6)));const v=tmpA.copy(o).negate().multiplyScalar(20);bullet(s.x,s.y,s.z,v.x,v.y,v.z,{col:AP_C,dmg:50,r:.55,life:2});}sfx('tick');}
    const cc=pChest(tmpC);emit(cc.x+rnd(-2,2),cc.y+rnd(-2,2),cc.z+rnd(-2,2),0,3,0,AP_A,.6,.5);
    if(q>=AP_CFG.quad||P.dead){A.kill();K.ly=0;P.iframe=Math.max(P.iframe,.4);if(!out&&!P.dead)rupture();return true;}};return A;},
  press(){const A={name:'PRENSA MONOLÍTICA',cd:1.3};const gap=p2()&&(K.pg=!K.pg)?'bot':'top';const W=[];const c=P.pos.clone(),f=rbFlat(B.pos),sd=v3(f.z,0,-f.x);let ln=null;
   A.upd=(dt,t)=>{if(!W.length){const m=new THREE.MeshStandardMaterial({color:0x343a50,emissive:0x7c3aed,emissiveIntensity:.6,flatShading:true,roughness:.7});const H=9;for(const s of [-1,1]){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(2.2,H,11),m,0,H/2,0));for(let k=0;k<3;k++)g.add(mesh(new THREE.BoxGeometry(2.3,.3,11.1),new THREE.MeshBasicMaterial({color:AP_C}),0,1.6+k*2.6,0));g.rotation.y=Math.atan2(sd.x,sd.z)+Math.PI/2;scene.add(g);const o=K.add({g,s,kill(){uKill(g);K.rm(o);}});W.push(o);}ln=W.map(()=>K.beam(AP_C,.1));sfx('servo');toast(gap==='top'?'ABERTURA NO TOPO · PULE':'ABERTURA EMBAIXO · DASH RENTE AO CHÃO',.9);}
    if(t<.35)c.lerp(P.pos,Math.min(1,dt*5));const y=PLAT_Y+(gap==='top'?0:2.6),k=t<.9?0:easeI(clamp((t-.9)/.28,0,1)),D=lerp(14,1.15,k);W.forEach((o,i)=>{o.g.position.set(c.x+sd.x*o.s*D,y,c.z+sd.z*o.s*D);const a=o.g.position.clone();a.y=y+.4;if(ln[i])ln[i].set(a,v3(c.x,y+.4,c.z),true);});
    if(t>.9&&k>=.75&&!A.h){const rel=tmpA.subVectors(P.pos,c),al=Math.abs(rel.x*sd.x+rel.z*sd.z),fr=Math.abs(rel.x*f.x+rel.z*f.z),py=P.pos.y-y;const low=gap==='bot'&&P.dashT>0||gap==='bot'&&P.pos.y+1.1<y;if(!P.dead&&al<D+1.2&&fr<5.8&&py<9&&py>-2.2&&!low){A.h=1;hurtPlayer(140,c,{unblockable:true});}}
    A.ev(1.18,'b',()=>{sfx('boom',.9);sfx('heavy');shake=1.1;burst(v3(c.x,y+4,c.z),COL.purple,60,16,.8,1.2);ln.forEach(l=>l.kill());});
    if(t>1.55){W.forEach(o=>{dfDebris(o.g.position.clone().add(v3(0,4,0)),8,AP_C,{solid:0x343a50,geo:'box',speed:9,grav:18,s0:.4,s1:1.2,life:2});o.kill();});return true;}};return A;},
  bast(){const A={name:'BASTIÃO DE ESTILHAÇOS',cd:1.2};A.upd=(dt,t)=>{fastO=1;if(t<.5)return;K.sh=.1;A.ev(.5,'a',()=>{sfx('servo');sfx('whoosh',1);});if(t>.5+AP_CFG.bast.t){K.sh=0;fastO=0;const p=v3(mono.position.x,PLAT_Y,mono.position.z);K.ring(p,{v:24,max:46,dmg:95,col:AP_C,h:1.5});sfx('boom',.8);shake=.9;return true;}};A.kill=()=>{K.sh=0;fastO=0;};return A;}};
 B.phases=[{at:AP_CFG.phase2,fn(){K.cancel();clearBullets();K.tr=.001;K.brk=0;setState(B,'idle',2);}}];
 B.chips=()=>{const c=[rbPh(B)];c.push(K.brk>0?['RUPTURA DE ARMADURA '+K.brk.toFixed(1)+' s · +20%','#4ade80']:['ARMADURA RÚNICA 50%','#a78bfa']);if(K.sh>0)c.push(['BASTIÃO · A PONTA ESTÁ VULNERÁVEL','#fbbf24']);c.push(['SUPRESSÃO DE VOO ×3','#c084fc']);if(K.lev)c.push(['LEVITAÇÃO','#f0abfc']);return c;};
 B.reset=()=>{K.cancel();qh.hidden=true;K.lev=K.sh=K.brk=K.tr=K.low=0;K.ly=0;K.bur=0;K.qt=-99;K.bastQ=false;fastO=0;setView('single');B.yOff=0;B.align=0;mono.rotation.x=mono.rotation.z=0;tip.visible=true;setState(B,'idle',2.2);};
 B.cleanup=()=>{K.cancel();qh.hidden=true;K.lev=K.sh=K.brk=K.low=0;fastO=0;setView('single');};
 B.ai=dt=>{B.st+=dt;K.vw-=dt;K.brk=Math.max(0,K.brk-dt);K.sh=Math.max(0,(K.sh||0)-dt);K.bur=Math.max(0,(K.bur||0)-B.maxHp*.012*dt);K.tick(dt);
  // supressão gravitacional: metade de cima da arena
  if(!K.lev&&P.pos.y>PLAT_Y+AP_CFG.flyAlt*.5){P.vel.y-=(p2()?AP_CFG.pull*1.35:AP_CFG.pull)*dt*(P.flying?2.2:1);if(P.flying)P.fly=Math.max(0,P.fly-dt*(AP_CFG.flyDrain-1));if(Math.random()<.5)emit(P.pos.x+rnd(-3,3),P.pos.y+rnd(0,5),P.pos.z+rnd(-3,3),0,-14,0,AP_C,.4,.5);}
  B.cspd=lerp(B.cspd,fastO?6:p2()?1.4:.6,dt*3);B.align=lerp(B.align,fastO?.0:0,dt*2);
  if(K.tr){const t=K.tr+=dt;go(0,PLAT_Y+HY,0,3,dt);const c=mono.position;for(let k=0;k<3;k++){const a=rnd(0,6.283),r=rnd(6,18);emit(Math.cos(a)*r,PLAT_Y+rnd(0,3),Math.sin(a)*r,-Math.cos(a)*8,16,-Math.sin(a)*8,AP_A,.9,.9);}
   if(t>.5&&!K.t1){K.t1=1;dfDebris(v3(0,PLAT_Y+1,0),20,AP_C,{solid:0x3a3f55,geo:'tet',speed:5,grav:-9,s0:.3,s1:1.1,spread:5,life:2.4});dfNova(c.clone(),AP_C,3,40,.9,.4,ballGeo);sfx('boom',.9);roar(B);toast('NÚCLEO DE TERMINUS DESPERTO<small>FASE 2 · as setas se invertem no meio do decreto</small>',2.2);}if(t>=1.6){K.tr=0;K.t1=0;setState(B,'idle',.7);}return;}
  if(K.cur){const A=K.cur;A.t+=dt;if(A!==null)go(B.pos.x,PLAT_Y+(K.low?17.2:HY-2),B.pos.z,3,dt);if(A.upd(dt,A.t)&&K.cur===A)K.end();return;}
  go(Math.sin(B.t*.17)*14,PLAT_Y+HY-2+Math.sin(B.t*.5),Math.cos(B.t*.13)*14,.5,dt);B.cd-=dt;
  if(K.bastQ){K.bastQ=false;K.start(ATK.bast());return;}
  if(B.cd<=0){const L=['pill','press'];if(B.t-(K.qt||-99)>11)L.push('quad','quad');const k=K.pick(L);if(k==='quad')K.qt=B.t;K.start(ATK[k]());}};
 U_TICKS.push(()=>{if(G.boss!==B)crater.visible=false;});
 B.anim=(dt,b)=>{anim0(dt,b);crater.visible=B.g.visible&&(B.active||CN.on)&&!K.noCr;veins=lerp(veins,K.brk>0||K.deadV?.04:K.tr||p2()?1.35:1,Math.min(1,dt*5));obs.emissiveIntensity*=veins;if(K.dieV!==undefined)obs.emissiveIntensity=2.2*K.dieV;
  if(fall)B.crys.forEach((c,i)=>{const f=fall[i];f.v-=34*dt;f.p.y+=f.v*dt;if(f.p.y<PLAT_Y+1){if(f.v<-6&&!f.h){f.h=1;sfx('heavy');shake=Math.max(shake,.25);burst(f.p,COL.purple,6,6,.4,.6);}f.p.y=PLAT_Y+1;f.v=Math.abs(f.v)>6?-f.v*.2:0;}c.m.position.copy(f.p);});
  else if(K.sh>0)B.crys.forEach((c,i)=>{const a=i/16*6.283+B.t*7;c.m.position.copy(mono.position).add(tmpA.set(Math.cos(a)*6,((i%4)-1.2)*3.6,Math.sin(a)*6));});
  if(B.sph.length<4)B.sph.push({p:new V3(),r:2.4});B.sph[3].p.copy(mono.position).add(tmpA.set(0,-15,0));};
 B.detail=(k,t,O,L)=>{L.copy(mono.position).add(tmpA.set(0,-6,0));O.copy(L).add(tmpB.set(Math.sin(t*.4)*11,k*2,Math.cos(t*.4)*11));};
 B.dieAnim=()=>{};
 B.arrival=()=>{B.phase=1;B.reset();K.deadV=1;K.dieV=0;K.noCr=1;fall=null;tipOff=false;B.pos.set(0,PLAT_Y+HY-2,0);B.yOff=-62;B.cspd=0;B.align=0;const fin=()=>{K.deadV=0;K.dieV=undefined;K.noCr=0;B.yOff=0;};
  return {blendIn:0,blendOut:.6,upd(dt,t){if(t<1.2){shake=Math.max(shake,.4);const a=rnd(0,6.283),r=rnd(0,9);emit(Math.cos(a)*r,PLAT_Y+.4,Math.sin(a)*r,0,rnd(4,12),0,AP_C,.8,.7);}else K.noCr=0;B.yOff=lerp(-62,0,easeO(clamp((t-1.2)/1.3,0,1)));B.crys.forEach(c=>c.m.visible=t>2.4);if(t>1.2&&t<2.4){shake=Math.max(shake,.6);burst(v3(rnd(-7,7),PLAT_Y,rnd(-7,7)),COL.purple,4,12,.8,1,10);}K.dieV=clamp((t-2.5)/.7,0,1);},onEnd(){B.crys.forEach(c=>c.m.visible=true);fin();},shots:[
   {d:1.2,fov:52,on(){fadeTo(0,.3);sfx('rumble',3);},ev:[[.9,()=>{breakTiles(v3(0,PLAT_Y,0),6,9);sfx('boom',.9);shake=1.2;}]],cam:camDolly(v3(26,14,30),v3(20,10,24),v3(0,PLAT_Y,0))},
   {d:1.3,fov:60,on(){sfx('rumble',3);},cam:camDolly(v3(11,PLAT_Y+1.5,16),v3(9,PLAT_Y+2,14),v3(0,PLAT_Y+4,0),v3(0,PLAT_Y+26,0))},
   {d:1,fov:50,on(){sfx('boom',1);roar(B,true);cineCard(B.no,B.name,B.title);},off(){cineCard(null);},cam:(k,t,O,L)=>{L.set(0,PLAT_Y+18,0);O.set(-14,PLAT_Y+5,34-k*3);}}]};};
 B.apDeath=()=>{let T=0,c0=null;const once={},ev=(t,f)=>{if(T>=t&&!once[t]){once[t]=1;f();}};
  const tick=dt=>{T+=dt;if(!c0){c0=B.pos.clone();B.yOff=0;K.dieV=1;}
   ev(.01,()=>{K.cancel();clearBullets();tone('sine',180,60,1.2,.3);});if(T<1)mono.rotation.z=Math.sin(T*50)*.012;ev(.75,()=>{const p=tipP().add(v3(0,3,0));tip.visible=false;dfDebris(p,34,AP_A,{geo:'oct',speed:16,grav:10,s0:.2,s1:.9});dfNova(p,AP_A,1,18,.5,.7);burst(p,COL.purple,80,18,.9,1.2);sfx('parry');sfx('boom',.8);shake=1.2;flash(.4,.5);});
   if(T>1)K.dieV=clamp(1-(T-1)/1,0,1);ev(1.15,()=>{fall=B.crys.map((c,i)=>({p:c.m.position.clone(),v:-rnd(0,6)}));});
   const k=easeIO(clamp((T-1)/1.2,0,1));B.pos.set(lerp(c0.x,0,k),lerp(c0.y,PLAT_Y+12,k),lerp(c0.z,0,k));
   if(T>2.2){const q=easeI(clamp((T-2.2)/1.2,0,1));mono.rotation.z=.12*Math.min(1,q*2);B.yOff=-40*q;shake=Math.max(shake,.4);for(let z=0;z<3;z++){const a=rnd(0,6.283);emit(Math.cos(a)*rnd(3,8),PLAT_Y+.5,Math.sin(a)*rnd(3,8),Math.cos(a)*5,rnd(2,7),Math.sin(a)*5,AP_C,1.1,.9);}}
   ev(2.3,()=>{dfDebris(v3(0,PLAT_Y+12,0),22,AP_C,{solid:0x2b3044,geo:'box',speed:8,grav:18,s0:.5,s1:1.6,spread:3,life:2.5});sfx('rumble',2);sfx('boom',.6);});
   ev(AP_CFG.death-.08,()=>{B.g.visible=false;K.noCr=1;dfNova(v3(0,PLAT_Y+1,0),AP_C,2,16,.7,.5);rbSpoils(0,0);});};
  return {col:C(1.6,.7,3),shots:[{d:1,fov:46,upd:tick,cam:(k,t,O,L)=>{L.copy(mono.position).add(tmpA.set(0,-8,0));O.copy(L).add(tmpB.set(12,-3,24));}},{d:1.2,fov:52,upd:tick,cam:(k,t,O,L)=>{L.copy(mono.position).add(tmpA.set(0,-4,0));O.set(-18,PLAT_Y+4,28);}},{d:1.3,fov:54,upd:tick,cam:(k,t,O,L)=>{L.set(0,PLAT_Y+10-k*6,0);O.set(14,PLAT_Y+5,30-k*3);},off(){tick(.2);}}],end(){tip.visible=true;mono.rotation.z=0;fall=null;K.dieV=undefined;K.deadV=0;K.noCr=0;B.yOff=0;}};};
 return B;})(MAKERS[2]);
DEATH.apeiron=B=>B.apDeath();
