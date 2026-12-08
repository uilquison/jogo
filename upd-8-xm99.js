'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 8 — XM-99 ZENITH: modelo reserva, leis da arena, braços-drone, colapso e desligamento
//  (o modelo .glb / xm99-model.js continua igual: este módulo só muda efeitos, ataques e o robô de reserva)
// =====================================================================
// (rework hardcore) ritmo mais alto, intervalos menores; o tempo de recarga de cada ataque fica no próprio ataque (A.cd)
const XM_CFG={phase_2_threshold:.5,critical_threshold:.15,terminal_threshold:.05,phase_1:{speed:1.15,cooldown:1},phase_2:{speed:1.25,cooldown:1},critical:{speed_mult:1.35,interval:.25},
 ultimate:{at:.35,windup:1.5,beam:4,feather:.65,sweep:1.35,w:4.5,chase:13,chaseT:15.5,offset:20,hitK:.55},defense:.3,
 spectrum_cycle_attacks:2,core_pulse_seconds:.6,refraction_player_bonus:1.35,thermal_window:.8,thermal_overload_stun:1.5,thermal_overload_vuln:1.25,detached_arm_hp_ratio:.2,arm_disable_seconds:4.5,
 passive_ring_interval:1.5,passive_ring_count:8,terminal_laser_speed_mult:1.3,transition_seconds:2.5,
 dual_arm_sync_window:3,dual_arm_sync_stun:2.5,dual_arm_sync_bonus_hp_loss:.08,terminal_core_mult:1.5,
 death_sequence:{total:4.2,hit_stop:.12,lift:6,orange_off:.15,cyan_off:.45,arms_drop:1.2,wave_at:2.2,wave_sweep:.4,kneel_at:3,dissolve_at:3.6}};
const XMC={cy:C(.1,2.2,2.8),gr:C(.3,2.6,.8),or:C(3,1.3,.25),re:C(3,.5,.3),wh:C(3,3,3.2),go:C(2.8,2.2,.6)},XM_RB=[XMC.cy,XMC.gr,XMC.or,XMC.re,XMC.go,C(1.8,.7,3)];
DFG.hex=new THREE.CylinderGeometry(1,1,.3,6);
// projéteis do chefe que cruzam os prismas se dividem só uma vez
// (ox = tiro laranja do chefe: se cruzar um prisma ciano/verde, gera o Choque de Espectros)
BU.rf=new Float32Array(BMAX);BKEYS.push('rf');BU.ox=new Float32Array(BMAX);BKEYS.push('ox');{const bl=bullet;bullet=function(x,y,z,vx,vy,vz,o){const i=bl(x,y,z,vx,vy,vz,o);if(i>=0){BU.rf[i]=o&&o.rf?1:0;BU.ox[i]=o&&o.ox?1:0;}return i;};}
// golpe corpo a corpo: avisa o XM-99 (Estilhaço Harmônico nos prismas)
let XMZ_MELEE=null;{const ml=melee;melee=function(range,arc,dmg,color,w,heavy){const r=ml.apply(this,arguments);if(XMZ_MELEE)try{XMZ_MELEE(range,arc,heavy);}catch(e){console.error('xm melee:',e);}return r;};}
// ---------- robô procedural de reserva ----------
function xmBuild(B,rig){const arm=new THREE.MeshStandardMaterial({color:0x111318,metalness:.95,roughness:.22,emissive:0x05070c}),arm2=new THREE.MeshStandardMaterial({color:0x353c4a,metalness:.88,roughness:.3,emissive:0x0a0e16}),jnt=new THREE.MeshStandardMaterial({color:0x3a3f4b,metalness:1,roughness:.35});
 const em=h=>new THREE.MeshStandardMaterial({color:h,emissive:h,emissiveIntensity:2.2,roughness:.3});const cy=em(0x06b6d4),gr=em(0x22c55e),or=em(0xf97316),re=em(0xef4444),wh=em(0xe8f6ff);
 const box=(w,h,d,m,x,y,z,rx,ry,rz)=>meshR(new THREE.BoxGeometry(w,h,d),m,x||0,y||0,z||0,rx||0,ry||0,rz||0),wedge=(p,d,m,x,y,z)=>mesh(uExt(p,d),m,x||0,y||0,z||0);
 rig.traverse(o=>{if(o.isMesh)o.visible=false;});
 rig.add(box(2.2,.9,1.5,arm,0,4.6,0),box(1.2,1,1.2,jnt,0,5.2,0));
 for(const s of [-1,1])rig.add(box(.9,1.3,1.8,arm2,s*1.3,4.4,0,0,0,s*.25));
 const T=new THREE.Group();T.position.y=6.7;rig.add(T);T.add(wedge([[-2.3,1.35],[2.3,1.35],[1.7,-.2],[1.05,-1.5],[-1.05,-1.5],[-1.7,-.2]],1.9,arm,0,0,-.3),box(1.9,1.5,1.7,arm2,0,-1.6,0));
 // peitoral em V: duas placas móveis
 const plates=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*1.9,.3,.75);T.add(g);g.add(wedge([[0,1.3],[-s*1.85,.75],[-s*1.75,-.2],[-s*.5,-1.7],[0,-1.2]],.5,arm2));g.add(box(.08,2,.1,s>0?or:cy,-s*.55,-.1,.36,0,0,s*.45));return g;});
 const prism=mesh(new THREE.OctahedronGeometry(.75,0),wh,0,-.1,.75);prism.name='chest_prism_core';T.add(prism);
 // elmo
 const H=new THREE.Group();H.position.y=2;T.add(H);H.add(mesh(new THREE.CylinderGeometry(.45,.75,1.2,6),arm));H.add(box(.9,.5,.5,arm2,0,-.35,.45,.35));H.add(box(1.05,.1,.12,cy,0,.1,.6,-.2,0,.05));
 H.add(mesh(new THREE.OctahedronGeometry(.17,0),cy,0,.45,.55));for(const [x,h,rz] of [[0,1.5,0],[-.42,1.25,.4],[.42,1.25,-.4]])H.add(meshR(new THREE.ConeGeometry(.1,h,4),arm2,x,.8+h*.3,-.05,-.12,0,rz));
 B.cannons.length=0;B.legs.length=0;B.coilTops.length=0;
 for(const s of [-1,1]){const R=s<0; // direita do chefe: ciano/verde · esquerda: laranja/vermelho
  const sh=new THREE.Group();sh.position.set(s*2.5,.7,0);T.add(sh);const pad=new THREE.Group();T.add(pad);pad.position.set(s*2.5,1.3,0);pad.add(wedge([[-s*.8,-.5],[-s*.6,.6],[s*.7,R?.9:.5],[s*(R?1.7:2.1),R?1.3:.1],[s*1.2,-.6]],1.8,arm));
  for(let k=0;k<3;k++)pad.add(mesh(new THREE.SphereGeometry(.17,12,8),R?(k%2?gr:cy):(k%2?re:or),s*(.1+k*.5),.35+(R?k*.16:-k*.08),.95));
  const A=new THREE.Group();A.name=R?'arm_right_cannon':'arm_left_cannon';sh.add(A);A.add(mesh(new THREE.SphereGeometry(.5,12,10),jnt),box(.7,1.7,.8,arm2,0,-1,0),mesh(new THREE.SphereGeometry(.42,12,10),jnt,0,-2,0));
  const fa=new THREE.Group();fa.position.y=-2.2;A.add(fa);const muz=new THREE.Object3D();fa.add(muz);let drum=null;
  if(R){fa.add(box(1.5,.9,1.6,arm,0,0,.2));for(const x of [-.4,.4]){const c=new THREE.CylinderGeometry(.27,.32,2.8,10);c.rotateX(Math.PI/2);fa.add(mesh(c,arm2,x,0,1.6));fa.add(meshR(new THREE.TorusGeometry(.29,.07,6,18),x<0?cy:gr,x,0,3));fa.add(box(.1,.1,2.2,x<0?cy:gr,x,.3,1.5));}muz.position.set(0,0,3.2);}
  else{const c=new THREE.CylinderGeometry(.75,.85,1.4,10);c.rotateX(Math.PI/2);fa.add(mesh(c,arm,0,0,.5));drum=new THREE.Group();drum.position.z=1.2;fa.add(drum);for(let k=0;k<6;k++){const a=k*1.047,g=new THREE.CylinderGeometry(.16,.16,2,8);g.rotateX(Math.PI/2);drum.add(mesh(g,arm2,Math.cos(a)*.45,Math.sin(a)*.45,.8),meshR(new THREE.TorusGeometry(.17,.05,5,12),k%2?or:re,Math.cos(a)*.45,Math.sin(a)*.45,1.8));}fa.add(meshR(new THREE.TorusGeometry(.8,.08,6,24),or,0,0,1));muz.position.set(0,0,3.1);}
  B.cannons[s<0?0:1]={sh,fa,muz,kick:0,s,arm:A,drum,z0:0};
  const tip=new THREE.Object3D();tip.position.set(s*2.8,2,-.6);T.add(tip);B.coilTops.push(tip);
  const hip=new THREE.Group();hip.position.set(s*1.15,4.3,0);hip.scale.set(1.35,1,1.2);rig.add(hip);hip.add(mesh(new THREE.SphereGeometry(.5,10,8),jnt),box(.95,2,1.1,arm,0,-1.1,0),box(.25,1.6,1.3,arm2,s*.55,-1,0));
  const kn=new THREE.Group();kn.position.y=-2.2;hip.add(kn);kn.add(mesh(new THREE.SphereGeometry(.42,10,8),jnt),wedge([[-.5,.2],[.5,.2],[.62,-1.7],[-.62,-1.7]],1.1,arm2),box(.95,.4,2,arm,0,-1.95,.3),wedge([[0,0],[s*.7,-.5],[s*.25,-1.5],[0,-1.4]],.1,arm,s*.5,0,-.2));
  for(let k=0;k<4;k++)kn.add(box(.55,.07,.1,R?(k%2?cy:gr):(k%2?re:or),0,-.35-k*.32,.6));
  const ft=new THREE.Object3D();ft.position.set(0,-1.9,-.3);kn.add(ft);B.legs.push({hip,kn,s,ft});}
 B.core=prism;B.head=H;B.torso=T;B.xp={plates,prism,T,H,ems:[cy,gr,or,re,wh]};B.mats.push(arm,cy,gr,or,re);B.lower.position.set(0,4,0);}

MAKERS[4]=(mk=>function(){const B=mk(),anim0=B.anim,HOV=7,X=B.X={mode:'f1',law:null,nAtk:0,cur:null,fx:[],prisms:[],cols:[],heat:0,win:0,vul:0,inv:0,pulse:0,armHp:{R:1,L:1},armOff:{R:0,L:0},det:false,dr:{},seq:0,ringT:2,tr:0,dead:0,pose:null,critQ:false,off:{R:false,L:false},rupT:0,rupQ:null,silL:false,armDT:{}};
 // ---- limpeza de efeitos: sem aura azul nos pés, sem raio aleatório nas costas ----
 const Fl=B.flames;Fl.forEach(f=>{f.visible=false;});B.flames=[];B.g.remove(B.arc);const feet=()=>Fl.filter(f=>f.userData.feet);
 const rig=B.body.children[0];
 if(!B.glb)xmBuild(B,rig);
 const back=()=>{if(B.xp){/* o modelo articulado assume: devolve as âncoras que ele espera */}};
 for(const k of ['useParts','useModel']){const u=B[k];B[k]=function(a){if(B.glb)return;B.flames=Fl;back();try{u(a);}finally{B.flames=[];}B.xp=null;X.drones&&xKillDrones();};}
 // jatos direcionais das grades das pernas (só no ar, em velocidade)
 const jetG=(()=>{const g=new THREE.ConeGeometry(.42,3.4,8,1,true);g.translate(0,-1.7,0);g.rotateX(Math.PI);g.translate(0,0,0);return g;})();
 const jets=[-1,1].map(s=>{const g=new THREE.Group();const a=new THREE.Mesh(jetG,addMat(s<0?XMC.cy:XMC.or,.6)),b=new THREE.Mesh(jetG,addMat(s<0?XMC.gr:XMC.re,.4));b.scale.set(1.6,.6,1.6);g.add(a,b);g.visible=false;scene.add(g);return {g,s,prev:new V3()};});
 const trailL=jets.map(j=>{const L=lineFx(j.s<0?XMC.cy:XMC.or);L.m.visible=false;return L;});
 // asas prismáticas, filamentos e lâminas
 const wg=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,.18,0,.85,.36,0,.1,.2,0,1.25,.42,0],3));g.setIndex([0,1,2,0,2,3,1,4,2]);return g;})();
 const wings=new THREE.Group();scene.add(wings);wings.visible=false;for(const s of [-1,1])for(let k=0;k<3;k++){const m=new THREE.Mesh(wg,addMat(XM_RB[(s<0?0:2)+(k%2)+(k===2?0:0)],.34));m.scale.set(s*(8-k*1.4),5-k*.6,1);m.rotation.z=s*(.75-k*.55);m.userData={s,k};wings.add(m);}
 const fil=[lineFx(XMC.cy),lineFx(XMC.or)];fil.forEach(f=>{f.m.visible=false;});
 const blades=[-1,1].map(s=>{const g=new THREE.Group();g.name=s<0?'prism_blade_R':'prism_blade_L';g.add(mesh(new THREE.ConeGeometry(.42,6,4),addMat(s<0?XMC.cy:XMC.or,.75),0,3.4,0),mesh(new THREE.CylinderGeometry(.12,.16,1,6),new THREE.MeshStandardMaterial({color:0x111318,metalness:.95,roughness:.22}),0,0,0));g.children[0].scale.z=.35;g.visible=false;scene.add(g);return g;});
 const coreG=glowSprite(XMC.wh,3);coreG.visible=false;scene.add(coreG);const tint=k=>{const a=k*6.283;return C(1.6+1.4*Math.sin(a),1.6+1.4*Math.sin(a+2.09),1.6+1.4*Math.sin(a+4.18));};
 // ---- braços-drone ----
 function xKillDrones(){for(const k in X.dr){scene.remove(X.dr[k].g);}X.dr={};X.drones=false;B.cannons.forEach(c=>{if(c.arm)c.arm.visible=true;});}
 function xMakeDrones(){if(X.drones)return;X.drones=true;B.g.updateMatrixWorld(true);for(const c of B.cannons){const key=c.s<0?'R':'L',g=new THREE.Group(),src=c.arm;let muzL=v3(0,0,2);
   if(src){const cl=src.clone(true);const inv=new THREE.Matrix4();src.updateMatrixWorld(true);const p=src.getWorldPosition(new V3()),q=src.getWorldQuaternion(new THREE.Quaternion()),s=src.getWorldScale(new V3());inv.compose(p,q,s).invert();muzL=c.muz.getWorldPosition(new V3()).applyMatrix4(inv);cl.position.set(0,0,0);cl.quaternion.identity();cl.scale.copy(s);const pv=new THREE.Group();pv.add(cl);const md=muzL.clone().multiply(s);pv.quaternion.setFromUnitVectors(md.clone().normalize(),v3(0,0,1));muzL=v3(0,0,md.length());cl.position.set(0,0,0);pv.position.z=-md.length()*.45;muzL.z*=.55;g.add(pv);}
   else g.add(mesh(new THREE.OctahedronGeometry(1.2,0),addMat(c.s<0?XMC.cy:XMC.or,.8)));
   const gl=glowSprite(c.s<0?XMC.cy:XMC.or,3);g.add(gl);const p0=c.muz.getWorldPosition(new V3());g.position.copy(p0);scene.add(g);X.dr[key]={g,gl,s:c.s,muzL,tgt:new V3(),off:new V3(),look:null,dock:0,c,vy:0};if(src)src.visible=false;}}
 const dMuz=(k,o)=>{const d=X.dr[k];return d?d.g.localToWorld(o.copy(d.muzL)):B.cannons[k==='R'?0:1].muz.getWorldPosition(o);};
 // braço ativo: não desativado na fase 2 e, para o esquerdo, não silenciado pela Sobrecarga Térmica
 const muz=k=>dMuz(k,new V3()),armOn=k=>(!X.det||X.armOff[k]<=0)&&!(k==='L'&&X.silL);
 // ---- utilidades de ataque ----
 function beam(col,w){const L=lineFx(col),co=lineFx(XMC.wh);const o={w,col,live:false,a:new V3(),b:new V3(),on:false,kill(){L.kill();co.kill();const i=X.fx.indexOf(o);if(i>=0)X.fx.splice(i,1);},
  set(a,b,tele){o.a.copy(a);o.b.copy(b);o.live=!tele;const f=tele?.07:w*(.92+.16*Math.random());L.set(a,b,f);L.m.material.opacity=tele?.3+.25*Math.sin(clock.elapsedTime*30):.75;co.m.visible=!tele;if(!tele)co.set(a,b,w*.4);},
  hit(dmg){if(!P.dead&&pointSegDist(pChest(tmpC),o.a,o.b)<w+.55)hurtPlayer(dmg,o.a,{unblockable:true});}};X.fx.push(o);return o;}
 const add=o=>{X.fx.push(o);return o;},rm=o=>{const i=X.fx.indexOf(o);if(i>=0)X.fx.splice(i,1);};
 const ev=(A,t,k,f)=>{if(t>=k[0]&&!A['e'+k[1]]){A['e'+k[1]]=1;f();}};
 const go=(x,y,z,sp,dt,tn)=>steer(B.pos,B.vel,tmpB.set(x,y,z),sp,tn||2.4,dt);
 const boom=(p,r,dmg,col)=>{dfNova(p,col,1,r,.4,.7);ringFx(p.clone(),col,r*1.4,.45,false);burst(p,COL.white,30,18,.5,1);sfx('boom',.6);shake=Math.max(shake,.7);if(!P.dead&&pChest(tmpC).distanceTo(p)<r+.5)hurtPlayer(dmg,p,{unblockable:true});X.win=XM_CFG.thermal_window;};
 const bAdd=(p,v,o)=>bullet(p.x,p.y,p.z,v.x,v.y,v.z,o);
 function rift(a,b,col,wait,dmg){const bm=beam(col,.5);let t=0;bm.upd=dt=>{t+=dt;if(t<wait)bm.set(a,b,true);else{bm.set(a,b);bm.hit(dmg);if(!bm.z){bm.z=1;sfx('zap',.5);burst(a.clone().lerp(b,.5),COL.white,24,12,.4,.7);}if(t>wait+.28)bm.kill();}};}
 function fire(p,r,life){const m=new THREE.Mesh(discGeo,addMat(XMC.or,.35));m.position.copy(p);m.position.y=PLAT_Y+.15;m.scale.setScalar(r);scene.add(m);let t=0,tk=0;const o=add({kill(){uKill2(m);rm(o);},upd(dt){t+=dt;tk-=dt;m.material.opacity=.35*clamp((life-t)*2,0,1)*(.8+.2*Math.sin(t*14));if(Math.random()<.7){const a=rnd(0,6.283),q=rnd(0,r);emit(p.x+Math.cos(a)*q,PLAT_Y+.3,p.z+Math.sin(a)*q,0,rnd(2,7),0,Math.random()<.5?XMC.or:XMC.re,rnd(.4,.8),.6);}if(tk<=0&&!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<r&&P.pos.y<PLAT_Y+3){tk=.5;hurtPlayer(55,p,{unblockable:true});}if(t>life)o.kill();}});}
 // anel térmico que fecha de fora para dentro
 function closing(c,R0,sp,dmg,acc){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.02,6,80),addMat(XMC.or,.9));m.rotation.x=Math.PI/2;m.position.copy(c);scene.add(m);let r=R0,hit=false;const o=add({kill(){uKill(m);rm(o);},upd(dt){sp+=(acc||0)*dt;r-=sp*dt;m.scale.set(r,r,r*1.2);m.material.opacity=clamp((R0-r)/4,0,.9);const d=Math.hypot(P.pos.x-c.x,P.pos.z-c.z);if(!hit&&!P.dead&&Math.abs(d-r)<1&&Math.abs(P.pos.y+1.3-c.y)<4.5){hit=true;if(hurtPlayer(dmg,c,{unblockable:true})==='dodge')hit=true;}if(r<=1)o.kill();}});}
 // eco holográfico
 function holo(p){const g=new THREE.Group(),m=addMat(XMC.cy,.4);g.add(mesh(new THREE.BoxGeometry(3.2,3,1.8),m,0,6.6,0),mesh(new THREE.CylinderGeometry(.4,.7,1.2,6),m,0,8.8,0),mesh(new THREE.BoxGeometry(.9,4,1),m,-1,2.2,0),mesh(new THREE.BoxGeometry(.9,4,1),m,1,2.2,0),mesh(new THREE.BoxGeometry(.8,3,3),m,-2.6,5.4,.6),mesh(new THREE.BoxGeometry(.8,3,3),m,2.6,5.4,.6));g.position.copy(p);g.rotation.y=B.yaw;scene.add(g);let t=0;const o=add({kill(){uKill(g);rm(o);},upd(dt){t+=dt;m.opacity=.4+.2*Math.sin(t*40);if(t>=.7){const c=p.clone().add(v3(0,6,0));aimedFan(c,5,.16,34,{col:XMC.cy,dmg:60,r:.48});burst(c,COL.cyan,30,12,.4,.7);sfx('zap',.5);o.kill();}}});}
 const toArena=(p,r)=>{const d=Math.hypot(p.x,p.z);if(d>r){p.x*=r/d;p.z*=r/d;}return p;};
 const flatTo=()=>{const v=v3(P.pos.x-B.pos.x,0,P.pos.z-B.pos.z);if(v.lengthSq()<.01)v.set(0,0,1);return v.normalize();};
 // eco holográfico parado (o Blitzkrieg dispara todos juntos no fim)
 function echo(p,col){const g=new THREE.Group(),m=addMat(col,.4);g.add(mesh(new THREE.BoxGeometry(3.2,3,1.8),m,0,6.6,0),mesh(new THREE.CylinderGeometry(.4,.7,1.2,6),m,0,8.8,0),mesh(new THREE.BoxGeometry(.9,4,1),m,-1,2.2,0),mesh(new THREE.BoxGeometry(.9,4,1),m,1,2.2,0),mesh(new THREE.BoxGeometry(.8,3,3),m,-2.6,5.4,.6),mesh(new THREE.BoxGeometry(.8,3,3),m,2.6,5.4,.6));g.position.copy(p);g.rotation.y=B.yaw;scene.add(g);let t=0;
  const o=add({p,kill(){uKill(g);rm(o);},upd(dt){t+=dt;m.opacity=.35+.2*Math.sin(t*40);}});return o;}
 // onda de choque no chão que se expande (pule ou voe por cima)
 function shock(c,delay,sp,dmg){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.22,5,64),addMat(XMC.or,.9));m.rotation.x=Math.PI/2;m.position.copy(c);m.visible=false;scene.add(m);let t=-delay,r=1,hit=false;
  const o=add({kill(){uKill(m);rm(o);},upd(dt){t+=dt;if(t<0)return;m.visible=true;r+=sp*dt;m.scale.set(r,r,1);m.material.opacity=.9*clamp(1-r/80,0,1);const d=Math.hypot(P.pos.x-c.x,P.pos.z-c.z);
   if(!hit&&!P.dead&&Math.abs(d-r)<1.2&&P.pos.y<c.y+2.2){hit=true;hurtPlayer(dmg,c,{unblockable:true});}if(r>80)o.kill();}});}
 // ---- ataques (versão hardcore): cada um devolve {upd(dt,t) → true quando acaba} ----
 const ATK={
  // F1-01 · Guilhotina Quádrupla & Chuva de Plasma: 4 lasers em tesoura dupla + 3 rajadas preditivas nas rotas de fuga
  bin(){const A={cd:.85,pose:'plasma',n:0},d0=flatTo(),tp=P.pos.clone();let bs=null;toast('GUILHOTINA QUÁDRUPLA',.8);sfx('servo');
   A.upd=(dt,t)=>{go(B.pos.x,PLAT_Y+13,B.pos.z,18,dt);
    if(!bs){bs=[];for(const k of ['R','L'])if(armOn(k))for(const f of [1,.45])bs.push(Object.assign(beam(k==='R'?(f<1?XMC.gr:XMC.cy):(f<1?XMC.re:XMC.or),1),{k,f}));}
    if(t<.45){d0.copy(flatTo());tp.copy(P.pos);}
    const D=Math.max(14,Math.hypot(tp.x-B.pos.x,tp.z-B.pos.z)),on=t>=.75,k=on?clamp((t-.75)/1.6,0,1):0,an=1.25*(1-easeI(k));
    for(const b of bs){const s=b.k==='R'?-1:1,m=muz(b.k),v=d0.clone().applyAxisAngle(UP,s*an*b.f),e=v3(B.pos.x+v.x*D,tp.y+1.1,B.pos.z+v.z*D);e.sub(m).multiplyScalar(1.6).add(m);b.set(m,e,!on);if(on)b.hit(110);}
    ev(A,t,[.75,1],()=>{sfx('zap',1);shake=Math.max(shake,.4);});
    if(on&&A.n<3&&t>=.95+A.n*.45){A.n++;aimedFan(muz(A.n%2?'R':'L'),7,.11,46,{col:XMC.wh,dmg:55,r:.38,life:3},true);sfx('zap',.5);}
    if(t>=2.35){bs.forEach(b=>b.kill());boom(tp.clone().setY(tp.y+1.2),9,140,XMC.wh);return true;}};return A;},
  // F1-02 · Rede de Refração Mortal: railgun no perímetro dos prismas, depois na estrela interna; os prismas revidam com 5 teleguiados cada
  rail(){if(X.law!=='A'||X.prisms.length<4)return ATK.bin();const A={cd:.8,pose:'plasma'},per=[],star=[];for(let k=0;k<4;k++)per.push(beam(XMC.gr,.7));for(let k=0;k<3;k++)star.push(beam(XMC.cy,.7));
   toast('REDE DE REFRAÇÃO MORTAL<small>perímetro → estrela · os prismas revidam</small>',1.1);sfx('servo');const all=()=>per.concat(star);
   A.kill=()=>{all().forEach(b=>b.kill());per.length=star.length=0;};
   A.upd=(dt,t)=>{go(B.pos.x,PLAT_Y+HOV+2,B.pos.z,6,dt);const q=X.prisms.map(p=>p.p);if(q.length<4){A.kill();return true;}
    const p1=t>=.9&&t<=1.15,p2=t>=1.35&&t<=1.6;
    for(let k=0;k<4;k++){per[k].set(q[k],q[(k+1)%4],!p1);if(p1)per[k].hit(140);}
    const sp=[[muz('R'),q[0]],[q[0],q[2]],[q[1],q[3]]];star.forEach((b,k)=>{b.set(sp[k][0],sp[k][1],!p2);if(p2)b.hit(150);});
    ev(A,t,[.9,1],()=>{flash(.2,.25);sfx('zap',1.2);shake=.7;});
    ev(A,t,[1.35,2],()=>{flash(.3,.3);sfx('zap',1.3);sfx('boom',.5);shake=1;X.win=XM_CFG.thermal_window;
     for(const p of q){for(let k=0;k<5;k++){const a=k/5*6.283;bAdd(p,v3(Math.cos(a)*14,6,Math.sin(a)*14),{col:k%2?XMC.gr:XMC.cy,dmg:50,r:.42,home:1.6,life:3.2});}burst(p,COL.cyan,16,10,.4,.6);}});
    if(t>=1.75){A.kill();return true;}};return A;},
  // F1-03 · Blitzkrieg de Pós-Imagem: 5 dashes supersônicos; os 5 ecos disparam juntos uma cortina senoidal cruzada
  dash(){const A={cd:.85,n:0,pose:'dive0'},ecs=[];let from=null,to=null;sfx('servo');toast('BLITZKRIEG DE PÓS-IMAGEM',.7);A.kill=()=>{ecs.splice(0).forEach(e=>e.kill());};
   A.upd=(dt,t)=>{if(t<.4){go(B.pos.x,PLAT_Y+HOV,B.pos.z,4,dt);return;}const i=Math.floor((t-.4)/.22);
    if(i<5){if(A.n===i){A.n++;from=B.pos.clone();ecs.push(echo(from.clone(),i%2?XMC.or:XMC.cy));const s=i%2?-1:1,v=flatTo(),sd=v3(v.z*s,0,-v.x*s),D=Math.hypot(P.pos.x-B.pos.x,P.pos.z-B.pos.z);
      to=toArena(v3(B.pos.x+v.x*D*.7+sd.x*14,clamp(P.pos.y-1,PLAT_Y+1,PLAT_Y+26),B.pos.z+v.z*D*.7+sd.z*14),66);sfx('whoosh',1);B.vel.subVectors(to,from).multiplyScalar(4.5);}
     B.pos.lerpVectors(from,to,easeO(clamp(((t-.4)-i*.22)/.22,0,1)));return;}
    if(!A.f){A.f=1;ecs.forEach((e,k)=>{const c=e.p.clone().add(v3(0,6,0)),s=k%2?1:-1,vy=clamp((P.pos.y+1.2-c.y)*.12,-3,3);ringShot(c,14,15,{col:k%2?XMC.or:XMC.cy,dmg:55,r:.5,spin:s*.9,life:6},k*.2,vy);burst(c,k%2?COL.gold:COL.cyan,20,10,.4,.6);});A.kill();sfx('zap',1);sfx('boom',.5);flash(.2,.2);}
    if(t>2.1){X.win=XM_CFG.thermal_window;return true;}};return A;},
  // F1-04 · Bombardeio Orbital em Cadeia: 3 raios orbitais travados em sequência e, na 4ª batida, o meteoro com 3 ondas + 16 brasas
  orb(){const A={cd:.95,pose:'dive1'},marks=[];let d0=null,tg=null,ring=null;toast('BOMBARDEIO ORBITAL EM CADEIA',.8);sfx('whoosh',1.2);
   const mk=r=>{const g=new THREE.Group();for(const [rr,w] of [[r,.14],[r*.6,.08],[1,.1]]){const m=new THREE.Mesh(new THREE.TorusGeometry(rr,w,5,48),addMat(XMC.or,.9));m.rotation.x=Math.PI/2;g.add(m);}scene.add(g);return g;};
   A.kill=()=>{marks.splice(0).forEach(o=>{uKill(o.g);if(o.b)o.b.kill();});if(ring){uKill(ring);ring=null;}};
   A.upd=(dt,t)=>{if(!d0)d0=B.pos.clone();if(t<.65){B.pos.y=lerp(d0.y,PLAT_Y+70,easeI(t/.65));B.vel.set(0,40,0);return;}
    for(let k=0;k<3;k++)ev(A,t,[.65+k*.3,10+k],()=>{const p=toArena(P.pos.clone().addScaledVector(P.vel,.25),70);const g=mk(4);g.position.set(p.x,PLAT_Y+.4,p.z);marks.push({g,p,t:0,b:null});sfx('tick');});
    for(const o of marks.slice()){o.t+=dt;o.g.rotation.y+=dt*6;if(o.t>=.45&&!o.b){o.b=beam(XMC.or,2.2);sfx('zap',1);boom(v3(o.p.x,PLAT_Y+1.2,o.p.z),4,90,XMC.or);}
     if(o.b){o.b.set(v3(o.p.x,PLAT_Y+90,o.p.z),v3(o.p.x,PLAT_Y,o.p.z));o.b.hit(120);}if(o.t>=.75){if(o.b)o.b.kill();uKill(o.g);marks.splice(marks.indexOf(o),1);}}
    if(t>=1.6&&!tg){tg=P.pos.clone();ring=mk(7);sfx('tick');}
    if(!tg){B.pos.set(P.pos.x,PLAT_Y+70,P.pos.z);return;}
    if(t<2.15){tg.x=lerp(tg.x,P.pos.x,Math.min(1,dt*8));tg.z=lerp(tg.z,P.pos.z,Math.min(1,dt*8));toArena(tg,68);}
    if(ring){ring.position.set(tg.x,PLAT_Y+.4,tg.z);ring.rotation.y+=dt*(t<2.15?2:9);}
    if(t<2.3){B.pos.set(tg.x,PLAT_Y+70,tg.z);return;}
    const k=clamp((t-2.3)/.2,0,1);B.pos.set(tg.x,lerp(PLAT_Y+70,PLAT_Y+.1,k),tg.z);B.vel.set(0,-90,0);for(let q=0;q<4;q++)emit(tg.x+rnd(-2,2),B.pos.y+rnd(2,10),tg.z+rnd(-2,2),rnd(-3,3),20,rnd(-3,3),q%2?XMC.or:XMC.re,1.6,.6);
    if(k>=1&&!A.hit){A.hit=1;if(ring){uKill(ring);ring=null;}B.vel.set(0,0,0);B.land=1.2;const c=v3(tg.x,PLAT_Y+1.5,tg.z);boom(c,8,160,XMC.or);breakTiles(v3(tg.x,PLAT_Y,tg.z),6,7);shake=1.5;fire(tg.clone(),4.5,3);
     for(let w=0;w<3;w++)shock(v3(tg.x,PLAT_Y+.3,tg.z),w*.28,22+w*7,110);ringShot(c.clone().setY(PLAT_Y+2),16,15,{col:XMC.or,dmg:55,r:.55,grav:16,life:4},0,13);}
    return t>3.4;};return A;},
  // F1-05 · Tempestade Bicromática: espiral dupla densa de esferas térmicas + agulhas ciano mirando a trajetória futura
  spiral(){const A={cd:.8,pose:'plasma',a:rnd(0,6.28),tL:0,tR:.2,n:0};toast('TEMPESTADE BICROMÁTICA',.9);sfx('servo');
   A.upd=(dt,t)=>{go(0,PLAT_Y+HOV+2,0,18,dt,3);if(t<.7)return;A.tL-=dt;A.tR-=dt;
    if(A.tL<=0&&armOn('L')){A.tL=.075;A.a+=6.283/18;const m=muz('L'),vy=clamp((P.pos.y+1.2-m.y)*.16,-4,4);for(const s of [0,Math.PI]){const a=A.a+s;bAdd(m,v3(Math.cos(a)*11,vy,Math.sin(a)*11),{col:A.n++%2?XMC.or:XMC.re,dmg:55,r:.6,life:6,ox:1,acc:.12});}if(A.n%8===0)sfx('zap',.25);}
    if(A.tR<=0&&armOn('R')){A.tR=.13;aimedFan(muz('R'),1,0,58,{col:A.n%2?XMC.gr:XMC.cy,dmg:40,r:.32,life:2.5},true);if(A.n%4===0)sfx('zap',.35);}
    if(t>3.9){X.win=XM_CFG.thermal_window;return true;}};return A;},
  // F2-01 · Jaula Orbital & Massacre de Lâminas: 4 paredes de laser encolhem em volta do jogador; o tronco teleporta e corta em X
  cross(){const A={cd:.85,pose:'plasma',n:0},c=P.pos.clone(),walls=[];toast('JAULA ORBITAL & MASSACRE DE LÂMINAS<small>saia pelo alto ou com o dash</small>',1);sfx('servo');
   for(let w=0;w<4;w++){const k=w%2?'L':'R';if(!armOn(k))continue;for(const h of [-.6,1.4,3.4])walls.push(Object.assign(beam(k==='R'?(w<2?XMC.cy:XMC.gr):(w<2?XMC.or:XMC.re),.45),{w,h}));}
   A.kill=()=>{walls.splice(0).forEach(b=>b.kill());};
   A.upd=(dt,t)=>{if(t<.35)c.copy(P.pos);const on=t>=.7,q=on?t-.7:0,hs=lerp(15,3.5,easeI(clamp(q/2.4,0,1)));
    for(const b of walls){const sg=b.w<2?1:-1,y=c.y+b.h;let a,e;if(b.w%2===0){const x=c.x+sg*hs;a=v3(x,y,c.z-hs-1);e=v3(x,y,c.z+hs+1);}else{const z=c.z+sg*hs;a=v3(c.x-hs-1,y,z);e=v3(c.x+hs+1,y,z);}b.set(a,e,!on);if(on)b.hit(95);}
    if(on&&A.n<4&&q>=.2+A.n*.5){A.n++;const p=P.pos.clone(),a0=rnd(0,3.14),r=7;B.pos.copy(toArena(v3(p.x+Math.cos(a0)*5,clamp(p.y+2,PLAT_Y+1,PLAT_Y+30),p.z+Math.sin(a0)*5),70));B.vel.set(0,0,0);burst(B.focus(new V3()),COL.white,20,10,.4,.6);sfx('slash');
     for(const s of [-1,1]){const dx=Math.cos(a0+s*.785)*r,dz=Math.sin(a0+s*.785)*r;rift(v3(p.x-dx,p.y+1.2,p.z-dz),v3(p.x+dx,p.y+1.2,p.z+dz),s<0?XMC.cy:XMC.or,.5,120);}}
    if(q>2.7){A.kill();X.win=XM_CFG.thermal_window;return true;}};return A;},
  // F2-02 · Singularidade & Chuva Meteórica: vórtice forte + 4 anéis térmicos que aceleram + lanças prismáticas caindo do alto
  sing(){const A={cd:.8,pose:'missiles',n:0,rt:0};let g=null,c=null;toast('SINGULARIDADE & CHUVA METEÓRICA',1);A.kill=()=>{if(g){uKill(g);g=null;}};
   A.upd=(dt,t)=>{go(P.pos.x-flatTo().x*26,PLAT_Y+HOV+5,P.pos.z-flatTo().z*26,12,dt);if(t<.85)return;const q=t-.85;
    if(!c){c=toArena(P.pos.clone(),60);c.y+=1.4;if(armOn('R')){g=new THREE.Group();for(let k=0;k<5;k++){const m=new THREE.Mesh(new THREE.TorusGeometry(1+k*.6,.08,5,40),addMat(k%2?XMC.gr:XMC.cy,.85));m.rotation.set(k,k*.7,0);g.add(m);}g.position.copy(c);scene.add(g);sfx('portal');}}
    if(g){g.children.forEach((m,k)=>{m.rotation.x+=dt*(2+k);m.rotation.y+=dt*3;});const v=tmpA.subVectors(c,pChest(tmpC)),d=v.length();if(d<40&&d>1)P.vel.addScaledVector(v.normalize(),26*dt);}
    if(armOn('L')&&A.n<4&&q>.2+A.n*.6){A.n++;closing(c.clone(),30,12,95,14);sfx('zap',.5);}
    A.rt-=dt;if(A.rt<=0&&q<3){A.rt=.16;for(let k=0;k<2;k++){const x=P.pos.x+rnd(-9,9),z=P.pos.z+rnd(-9,9);bAdd(v3(x,P.pos.y+20,z),v3(0,-46,0),{col:XM_RB[Math.random()*6|0],dmg:60,r:.5,delay:.4,life:3});}}
    if(q>3.2){A.kill();X.win=XM_CFG.thermal_window;return true;}};return A;},
  // F2-03 · Triangulação da Morte: tronco + 2 braços disparam railguns que convergem no ponto previsto → esfera de plasma + 12 estilhaços
  tri(){const A={cd:.85,pose:'plasma'};const c=P.pos.clone(),bs=[];toast('TRIANGULAÇÃO DA MORTE<small>dash no momento exato</small>',.9);A.kill=()=>{bs.splice(0).forEach(b=>b.kill());};
   A.upd=(dt,t)=>{const a0=Math.atan2(B.pos.x-P.pos.x,B.pos.z-P.pos.z);go(P.pos.x+Math.sin(a0)*18,clamp(P.pos.y+3,PLAT_Y+2,PLAT_Y+28),P.pos.z+Math.cos(a0)*18,24,dt,4);
    if(t<.55)c.copy(P.pos).add(v3(0,1.2,0)).addScaledVector(P.vel,.18);
    if(!A.mk){A.mk=1;bs.push(Object.assign(beam(XMC.wh,.55),{k:'T'}));for(const k of ['R','L'])if(armOn(k))bs.push(Object.assign(beam(k==='R'?XMC.cy:XMC.or,.55),{k}));}
    const live=t>=.75&&t<.95;bs.forEach(b=>{const m=b.k==='T'?B.focus(new V3()):muz(b.k),e=c.clone().sub(m).multiplyScalar(1.05).add(m);b.set(m,e,!live);if(live)b.hit(120);});
    ev(A,t,[.75,1],()=>{sfx('zap',1.3);flash(.2,.2);});
    ev(A,t,[.95,2],()=>{A.kill();boom(c.clone(),5.5,150,XMC.wh);ringShot(c.clone(),12,20,{col:XMC.wh,dmg:55,r:.45,life:3},rnd(0,1),0);});
    if(t>1.4){X.win=XM_CFG.thermal_window;return true;}};return A;},
  // F2-04 · Horizonte de Eventos Acelerado: cruz de 4 feixes girando 360° cada vez mais rápido + espirais que invertem o sentido no meio
  horizon(mul){mul=mul||1;const A={cd:.95,pose:'tesla',n:0},D=3.4/mul;const bs=[XMC.cy,XMC.gr,XMC.or,XMC.re].map(c=>beam(c,1.1));let a0=null;X.dock=true;toast('HORIZONTE DE EVENTOS ACELERADO',1);A.kill=()=>{bs.splice(0).forEach(b=>b.kill());X.dock=false;};
   A.upd=(dt,t)=>{go(0,PLAT_Y+.4,0,28,dt,4);if(t>.5){B.pos.x=lerp(B.pos.x,0,Math.min(1,dt*5));B.pos.z=lerp(B.pos.z,0,Math.min(1,dt*5));}if(a0===null)a0=Math.atan2(P.pos.x,P.pos.z)+.78;
    const on=t>=.95,q=on?t-.95:0,a=a0+6.283*Math.pow(clamp(q/D,0,1),1.7),o=v3(B.pos.x,PLAT_Y+2.2,B.pos.z);bs.forEach((b,i)=>{const z=a+i*1.5708;b.set(o,v3(o.x+Math.sin(z)*80,PLAT_Y+2,o.z+Math.cos(z)*80),!on);if(on)b.hit(120);});
    if(on&&q<D&&q>A.n*.3){A.n++;const p=B.focus(new V3()).setY(PLAT_Y+3),s=q<D/2?1:-1;ringShot(p,16,13,{col:XM_RB[A.n%6],dmg:55,r:.5,spin:s*1.1,life:6},A.n*.2,0);}
    shake=on?Math.max(shake,.15):shake;ev(A,t,[.95,1],()=>sfx('zap',1.2));
    if(q>D){A.kill();X.win=XM_CFG.thermal_window;return true;}};return A;},
  // ★ ATAQUE SUPREMO · Convergência Ômega: os braços giram como um acelerador e disparam um SUPERLASER que persegue o jogador; as asas soltam penas
  omega(mul){mul=mul||1;const U=XM_CFG.ultimate,A={cd:1.2,pose:'tesla',fe:.3},wind=U.windup/mul,dur=U.beam/mul;let dir=null,orbG=null,bs=null,aim=null;X.spin=true;
   toast('CONVERGÊNCIA ÔMEGA<small>SUPERLASER DO ZENITH · não pare de se mover</small>',1.8);sfx('stinger');sfx('servo');
   A.kill=()=>{X.spin=false;X.dock=false;if(orbG){scene.remove(orbG);orbG.material.dispose();orbG=null;}if(bs)bs.splice(0).forEach(b=>b.kill());if(aim){aim.kill();aim=null;}};
   A.upd=(dt,t)=>{go(0,PLAT_Y+22,0,30,dt,3);const f=B.focus(new V3()),fw=v3(Math.sin(B.yaw),0,Math.cos(B.yaw)),src=f.clone().addScaledVector(fw,2.2);
    if(!orbG){orbG=glowSprite(XMC.wh,2);scene.add(orbG);aim=beam(XMC.wh,.05);}
    if(t<wind){const k=t/wind;orbG.position.copy(src);orbG.scale.setScalar(2+k*9);orbG.material.color.copy(tint(t*2%1));
     for(let q=0;q<4;q++){const d=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),r=rnd(8,20);emit(src.x+d.x*r,src.y+d.y*r,src.z+d.z*r,-d.x*r*2,-d.y*r*2,-d.z*r*2,XM_RB[q%6],.8,.5);}
     dir=pChest(new V3()).sub(src).normalize();aim.set(src,src.clone().addScaledVector(dir,160),true);shake=Math.max(shake,.15+k*.35);if(Math.random()<dt*8)bolt(src,src.clone().add(v3(rnd(-6,6),rnd(-6,6),rnd(-6,6))),.4,XM_RB[Math.random()*6|0]);return;}
    if(!bs){if(aim){aim.kill();aim=null;}X.spin=false;X.dock=true;bs=[beam(XMC.cy,U.w),beam(XMC.or,U.w*.7)];flash(.5,.4);sfx('boom',1.2);sfx('zap',1.4);shake=1.4;}
    // perseguição: o ponto de mira anda a uma velocidade FIXA, menor que a corrida do jogador (18) — o dash não acelera o laser; correndo de lado você escapa, parado ele alcança
    const q=t-wind,pc=pChest(new V3());if(!A.tp){const sd=v3(-(pc.z-src.z),0,pc.x-src.x).normalize().multiplyScalar(U.offset*(Math.random()<.5?1:-1));A.tp=pc.clone().add(sd);}const tv=pc.clone().sub(A.tp),tl=tv.length(),vs=mul>1?U.chaseT:U.chase;if(tl>1e-3)A.tp.addScaledVector(tv,Math.min(1,vs*dt/tl));dir.copy(A.tp).sub(src).normalize();
    const e=src.clone().addScaledVector(dir,180);bs.forEach(b=>b.set(src,e));if(!P.dead&&pointSegDist(pChest(tmpC),src,e)<U.w*U.hitK+.55)hurtPlayer(160,src,{unblockable:true});orbG.position.copy(src);orbG.scale.setScalar(10+Math.sin(t*40));shake=Math.max(shake,.35);
    for(let k=0;k<3;k++){const u=rnd(0,1);emit(src.x+dir.x*u*120,src.y+dir.y*u*120,src.z+dir.z*u*120,rnd(-3,3),rnd(-3,3),rnd(-3,3),XM_RB[k*2],1.2,.4);}
    A.fe-=dt;if(A.fe<=0){A.fe=U.feather/mul;aimedFan(f.clone().addScaledVector(fw,-1.5).add(v3(0,1,0)),9,.2,30,{col:XM_RB[Math.random()*6|0],dmg:50,r:.4,life:5},true);sfx('zap',.4);}
    if(q>dur){A.kill();X.win=XM_CFG.thermal_window;return true;}};return A;}};
 // ---- leis da arena ----
 const edge=new THREE.Mesh(new THREE.RingGeometry(38,PLAT_R-1,72,1),addMat(XMC.or,0));edge.rotation.x=-Math.PI/2;edge.position.y=PLAT_Y+.25;edge.visible=false;scene.add(edge);let edgeTk=0;
 function lawClear(){X.prisms.splice(0).forEach(p=>uKill(p.g));X.cols.splice(0).forEach(c=>uKill(c.m));X.law=null;edge.visible=false;}
 function setLaw(l){lawClear();X.law=l;if(l==='A'){for(let k=0;k<4;k++){const a=k*1.5708+.785,g=new THREE.Group();g.add(mesh(new THREE.OctahedronGeometry(1.5,0),addMat(k%2?XMC.gr:XMC.cy,.55)));g.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.6,0)),new THREE.LineBasicMaterial({color:XMC.wh})));g.position.set(Math.sin(a)*24,PLAT_Y+2.4,Math.cos(a)*24);scene.add(g);X.prisms.push({g,p:g.position});}
   for(const s of [-1,1]){const m=new THREE.Mesh(dfColGeo,addMat(XMC.gr,.14));m.position.set(s*44,PLAT_Y,0);m.scale.set(7,60,7);scene.add(m);X.cols.push({m,p:m.position});}toast('LEI ESPECTRAL · CIANO / VERDE<small>projéteis que cruzam os prismas se dividem (+35% para você) · colunas de baixa gravidade</small>',2.4);}
  else{edge.visible=true;toast('LEI ESPECTRAL · LARANJA / VERMELHO<small>as bordas superaquecem · revide logo após os golpes pesados para sobrecarregar o braço</small>',2.4);}}
 function pulse(){X.pulse=XM_CFG.core_pulse_seconds;const f=B.focus(new V3()),nx=X.law==='A'?'B':'A';dfNova(f,nx==='A'?XMC.cy:XMC.or,1,40,.6,.4,ballGeo);sfx('chime');X.lawN=nx;}
 XMZ_REFR=o=>{if(!X.prisms.length||o.rf||B!==G.boss)return;for(const p of X.prisms)if(pointSegDist(p.p,o.prev,o.pos)<2.1){o.rf=1;o.dmg*=XM_CFG.refraction_player_bonus;for(const s of [-.22,.22])awShot({geo:o.geo,mat:o.mat,pos:o.pos.clone(),vel:o.vel.clone().applyAxisAngle(UP,s),dmg:o.dmg,w:o.w,r:o.r,pierce:o.pierce,life:o.life,col:o.col,o:o.o,rf:1});burst(o.pos,COL.white,10,8,.3,.5);break;}};
 // ---- Estilhaço Harmônico: golpe corpo a corpo num prisma → ele e os vizinhos detonam em cadeia, estilhaços teleguiados voltam no Zenith ----
 function shards(p,n){const dmg=(WEAP[P.weapon]||WEAP[0]).dmg*.45;for(let k=0;k<n;k++){const m=mesh(new THREE.OctahedronGeometry(.4,0),addMat(k%2?XMC.gr:XMC.cy,.95));m.position.copy(p);scene.add(m);
   const v=v3(rnd(-1,1),rnd(.4,1.3),rnd(-1,1)).normalize().multiplyScalar(rnd(14,22)),f=new V3(),to=new V3();let t=0;
   addFx({update(dt){t+=dt;if(!B.active||B.dying||G.boss!==B){uKill(m);return false;}B.focus(f);to.subVectors(f,m.position);const d=to.length();
    v.lerp(to.normalize().multiplyScalar(52),Math.min(1,dt*(t<.25?1.5:5)));m.position.addScaledVector(v,dt);m.rotation.x+=dt*12;m.rotation.y+=dt*9;if(Math.random()<.6)emit(m.position.x,m.position.y,m.position.z,0,0,0,k%2?XMC.gr:XMC.cy,.5,.3);
    if(d<3||t>2.4){if(d<6)hitBoss(B,dmg,m.position.clone(),{w:P.weapon,quiet:true});burst(m.position,COL.cyan,10,8,.3,.5);uKill(m);return false;}return true;}});}}
 function shatter(q0){const L=[q0].concat(X.prisms.filter(q=>q!==q0&&q.p.distanceTo(q0.p)<38));
  L.forEach((q,k)=>{const i=X.prisms.indexOf(q);if(i>=0)X.prisms.splice(i,1);const p=q.p.clone();let t=-k*.2;
   addFx({update(dt){t+=dt;if(t<0)return true;uKill(q.g);dfNova(p,XMC.cy,1,8,.35,.6,ballGeo);ringFx(p.clone(),XMC.gr,10,.4,false);burst(p,COL.cyan,40,14,.5,.8);sfx('chime');sfx('boom',.4);shards(p,5);return false;}});});
  B.slowT=Math.max(B.slowT,2);shake=Math.max(shake,.5);toast('ESTILHAÇO HARMÔNICO<small>estilhaços teleguiados · Zenith mais lento por 2 s</small>',1.4);}
 XMZ_MELEE=(range,arc)=>{if(G.boss!==B||!B.active||B.dying||!X.prisms.length)return;const ch=P.pos.clone();ch.y+=1.2;const ff=fwdFlat(),ca=Math.cos(arc);
  for(const q of X.prisms){const v=new V3().subVectors(q.p,ch);if(v.length()>range+1.8)continue;v.y=0;const L=v.length();if(L<1.5||v.dot(ff)/L>=ca){shatter(q);break;}}};
 // ---- Choque de Espectros: tiro ou laser LARANJA do chefe atravessando um prisma ciano/verde → Ruptura Cromática ----
 function rupture(p){X.rupT=6;cancel();clearBulletsNear(p,22);dfNova(p,XMC.wh,2,20,.5,.6,ballGeo);ringFx(p.clone(),XMC.gr,24,.5,true);ringFx(p.clone(),XMC.or,30,.6,false);flash(.35,.35);sfx('boom',.9);sfx('chime');shake=Math.max(shake,1);
  for(const q of X.prisms)if(q.p.distanceTo(p)<.1){bolt(p,B.focus(new V3()),1.4,XMC.wh);break;}
  B.stunT=Math.max(B.stunT,2.2);X.vul=Math.max(X.vul,2.2);setState(B,'idle',1.2);
  // orbes de Adrenalina voando para o jogador (+35)
  for(let k=0;k<6;k++){const o=glowSprite(k%2?XMC.or:XMC.cy,1.6);o.position.copy(p).add(v3(rnd(-2,2),rnd(-1,2),rnd(-2,2)));scene.add(o);let t=0;const v=v3(rnd(-8,8),rnd(4,10),rnd(-8,8)),c=new V3();
   addFx({update(dt){t+=dt;pChest(c);const to=c.sub(o.position);v.lerp(to.normalize().multiplyScalar(40),Math.min(1,dt*(t<.3?1:6)));o.position.addScaledVector(v,dt);if(o.position.distanceTo(pChest(new V3()))<1.4||t>2.5){scene.remove(o);o.material.dispose();if(k===0){P.adr=Math.min(100,P.adr+35);sfx('tick');}return false;}return true;}});}
  toast('RUPTURA CROMÁTICA<small>Zenith atordoado · +25% de dano · +Adrenalina</small>',1.8);}
 function lawTick(dt){const t=clock.elapsedTime;
  // o choque é só registrado aqui e resolvido no começo do próximo quadro da IA (não dá para cancelar o ataque no meio da própria atualização)
  if(X.prisms.length&&X.rupT<=0&&!X.rupQ){for(const o of X.fx)if(o.col===XMC.or&&o.live){for(const q of X.prisms)if(pointSegDist(q.p,o.a,o.b)<1.9){X.rupQ=q.p.clone();break;}if(X.rupQ)break;}
   if(!X.rupQ)for(let i=0,n=BU.n;i<n&&!X.rupQ;i++){if(!BU.ox[i])continue;for(const q of X.prisms){const dx=BU.px[i]-q.p.x,dy=BU.py[i]-q.p.y,dz=BU.pz[i]-q.p.z;if(dx*dx+dy*dy+dz*dz<4.4){BU.ox[i]=0;BU.rf[i]=1;X.rupQ=q.p.clone();break;}}}}X.prisms.forEach((p,i)=>{p.g.rotation.y+=dt*1.2;p.g.position.y=PLAT_Y+2.4+Math.sin(t*1.4+i)*.35;});
  if(X.prisms.length){for(let i=pshots.length-1;i>=0;i--){const o=pshots[i];if(o.rf||o.kind==='helix')continue;for(const p of X.prisms)if(pointSegDist(p.p,o.prev,o.pos)<2.1){o.rf=1;o.dmg*=XM_CFG.refraction_player_bonus;for(const s of [-.22,.22]){const m=o.mesh.clone();const q=pshot({mesh:m,pos:o.pos.clone(),vel:o.vel.clone().applyAxisAngle(UP,s),dmg:o.dmg,w:o.w,kind:o.kind,col:o.col,homing:o.homing,life:o.life,r:o.r});q.rf=1;}burst(o.pos,COL.white,8,8,.3,.5);break;}}
   for(let i=0,n=BU.n;i<n;i++){if(BU.rf[i]||BU.home[i]>0)continue;for(const p of X.prisms){const dx=BU.px[i]-p.p.x,dy=BU.py[i]-p.p.y,dz=BU.pz[i]-p.p.z;if(dx*dx+dy*dy+dz*dz<4.4){BU.rf[i]=1;for(const s of [-.3,.3]){const c=Math.cos(s),q=Math.sin(s);bullet(BU.px[i],BU.py[i],BU.pz[i],BU.vx[i]*c-BU.vz[i]*q,BU.vy[i],BU.vx[i]*q+BU.vz[i]*c,{col:XMC.gr,dmg:BU.dmg[i],r:BU.r[i],life:BU.life[i],rf:1});}break;}}}
   for(const c of X.cols)if(!P.flying&&!P.onGround&&Math.hypot(P.pos.x-c.p.x,P.pos.z-c.p.z)<7){P.vel.y+=32*dt;if(P.vel.y<-8)P.vel.y=-8;}}
  if(X.law==='B'){edge.material.opacity=lerp(edge.material.opacity,.3+.06*Math.sin(t*5),dt*2);edgeTk-=dt;const d=Math.hypot(P.pos.x,P.pos.z);if(d>38&&edgeTk<=0&&!P.dead){edgeTk=.6;hurtPlayer(40,null,{unblockable:true,silent:true});dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'SUPERAQUECIMENTO','p');}for(let k=0;k<2;k++){const a=rnd(0,6.283),r=rnd(39,PLAT_R-3);emit(Math.cos(a)*r,PLAT_Y+.4,Math.sin(a)*r,0,rnd(2,6),0,Math.random()<.5?XMC.or:XMC.re,.7,.9);}}}
 // ---- dano: sub-integridade dos braços, barra térmica, vulnerabilidade ----
 B.useW=B.immW=-1;B.absorb=()=>X.inv>0;
 // curto/ruptura: +25% · Ignição Terminal: núcleo exposto, +50%
 B.dmgMod=(d,o,at)=>{d*=1-XM_CFG.defense;/* +30% de defesa */if(X.vul>0)d*=XM_CFG.thermal_overload_vuln;if(X.term){d*=XM_CFG.terminal_core_mult;if(at&&Math.random()<.3)dmgText(at,'NÚCLEO','crit');}return d;};
 B.teslaRay=()=>false;
 B.onHit=(d,o,at)=>{if(X.win>0&&X.law==='B'&&X.mode==='f1'&&!o.dot){X.heat=Math.min(1,X.heat+(o.melee?.16:.06));if(X.heat>=1){X.heat=0;X.win=0;B.stunT=Math.max(B.stunT,XM_CFG.thermal_overload_stun);X.vul=XM_CFG.thermal_overload_stun;X.silL=true;cancel();setState(B,'idle',.6);const p=muz('L');burst(p,COL.gold,60,16,.7,1);bolt(p,B.focus(new V3()),1.4);sfx('boom',.7);flash(.3,.4);toast('SOBRECARGA TÉRMICA<small>Braço esquerdo em curto · +25% de dano · sem tiros laranja no próximo ataque</small>',1.8);}}
  if(X.det&&!X.crit)for(const k of ['R','L']){const D=X.dr[k];if(D&&X.armOff[k]<=0&&at&&at.distanceTo(D.g.position)<4.2){X.armHp[k]-=d/(B.maxHp*XM_CFG.detached_arm_hp_ratio);if(X.armHp[k]<=0){X.armHp[k]=0;X.armOff[k]=XM_CFG.arm_disable_seconds;const now=clock.elapsedTime,o2=k==='R'?'L':'R';if(X.armDT[o2]&&now-X.armDT[o2]<=XM_CFG.dual_arm_sync_window){X.armDT={};syncBreak();}else X.armDT[k]=now;burst(D.g.position,COL.gold,60,16,.8,1.1);sfx('boom',.6);toast('BRAÇO '+(k==='R'?'DIREITO':'ESQUERDO')+' DESATIVADO<small>'+XM_CFG.arm_disable_seconds+' s</small>',1.6);}break;}}};
 B.chips=()=>{const c=[[X.mode==='f1'?'FASE 1':'FASE 2','#e2e8f0']];if(X.inv>0)c.push(['RUPTURA DE CONTENÇÃO','#f8fafc']);if(X.mode==='f1'&&X.law)c.push([X.law==='A'?'LEI CIANO/VERDE':'LEI LARANJA/VERMELHO',X.law==='A'?'#22d3ee':'#fb923c']);if(X.mode==='f1'&&X.heat>0)c.push(['CALOR '+Math.round(X.heat*100)+'%','#f97316']);if(X.vul>0)c.push(['CURTO +25%','#fbbf24']);
  if(X.mode==='f2'&&X.det)for(const k of ['R','L'])c.push([(k==='R'?'BRAÇO DIR ':'BRAÇO ESQ ')+(X.armOff[k]>0?'OFF '+X.armOff[k].toFixed(1)+'s':Math.round(X.armHp[k]*100)+'%'),k==='R'?'#06b6d4':'#f97316']);if(X.crit)c.push(['INTEGRIDADE CRÍTICA','#ef4444']);return c;};
 function cancel(){if(X.cur&&X.cur.kill)X.cur.kill();X.cur=null;X.dock=false;X.fx.slice().forEach(o=>o.kill());X.fx.length=0;X.pose=null;}
 const hudFx=s=>{const e=$('boss');if(e)e.style.filter=s;};
 // Sincronia Quebrada: os 2 braços destruídos em até 3 s → choque nos filamentos derruba o tronco
 function syncBreak(){B.stunT=Math.max(B.stunT,XM_CFG.dual_arm_sync_stun);X.vul=Math.max(X.vul,XM_CFG.dual_arm_sync_stun);B.hp=Math.max(1,B.hp-B.maxHp*XM_CFG.dual_arm_sync_bonus_hp_loss);cancel();setState(B,'idle',1.5);
  const f=B.focus(new V3());for(const k in X.dr)bolt(X.dr[k].g.position,f,1.6,k==='R'?XMC.cy:XMC.or);dfNova(f,XMC.wh,1,26,.5,.6,ballGeo);flash(.4,.4);shake=1.3;sfx('boom',1);sfx('stinger');dmgText(f.clone().setY(f.y+3),'-'+Math.round(XM_CFG.dual_arm_sync_bonus_hp_loss*100)+'% HP','crit');toast('SINCRONIA QUEBRADA<small>Colapso de escudo · tronco atordoado por 3 s</small>',2);}
 function detach(on){X.det=on;X.armDT={};if(on){X.armHp={R:1,L:1};X.armOff={R:0,L:0};xMakeDrones();}else xKillDrones();}
 function wingsOn(on){wings.visible=on;blades.forEach(b=>b.visible=on);coreG.visible=on;}
 function trans(){cancel();clearBullets();lawClear();X.mode='f2';X.inv=XM_CFG.transition_seconds;X.tr=.0001;B.stunT=0;X.heat=X.win=X.vul=0;sfx('servo');toast('RUPTURA DE CONTENÇÃO',1.6);setState(B,'idle',3);}
 function crit(){cancel();detach(false);lawClear();X.mode='f2';X.crit=true;X.seq=0;X.ringT=XM_CFG.passive_ring_interval;wingsOn(true);roar(B,true);sfx('stinger');toast('INTEGRIDADE CRÍTICA<small>LIMITADORES DESATIVADOS</small>',2.6);setState(B,'idle',.5);}
 B.phases=[{at:XM_CFG.phase_2_threshold,fn:trans},{at:XM_CFG.critical_threshold,fn(){if(X.inv>0)X.critQ=true;else crit();}},{at:XM_CFG.terminal_threshold,fn(){cancel();X.term=true;X.seq=0;setState(B,'idle',.3);toast('IGNIÇÃO TERMINAL',1.6);sfx('stinger');}}];
 const wipe=()=>{cancel();lawClear();detach(false);wingsOn(false);jets.forEach(j=>j.g.visible=false);trailL.forEach(l=>l.m.visible=false);fil.forEach(f=>f.m.visible=false);hudFx('');Object.assign(X,{ultDone:false,spin:false,dock:false,rupT:0,rupQ:null,silL:false,armDT:{},crit:false,term:false,critQ:false,inv:0,tr:0,heat:0,win:0,vul:0,pulse:0,nAtk:0,seq:0,pose:null,mode:'f1'});};
 B.reset=()=>{const f=B.hp/B.maxHp;wipe();setState(B,'idle',2.2);B.hop=0;B.vel.set(0,0,0);B.xPitch=0;B.orb=null;B.pos.set(0,PLAT_Y+HOV,-24);if(f<=XM_CFG.phase_2_threshold+1e-6){X.mode='f2';wingsOn(true);if(f<=XM_CFG.critical_threshold+1e-6){X.crit=true;X.term=f<=XM_CFG.terminal_threshold+1e-6;}else detach(true);}};
 B.cleanup=()=>{const w=wings.visible;cancel();lawClear();X.inv=0;X.pose=null;hudFx('');jets.forEach(j=>j.g.visible=false);trailL.forEach(l=>l.m.visible=false);fil.forEach(f=>f.m.visible=false);X.wasW=w;};
 // ---- IA ----
 B.xDbg={X,setLaw:l=>setLaw(l),start:k=>start(k),shatter:q=>shatter(q),rupture:p=>rupture(p),syncBreak:()=>syncBreak(),trans:()=>trans()};// acesso de teste pelo console
 const start=k=>{X.cur=typeof k==='string'?ATK[k]():k;X.cur.t=0;X.pose=X.cur.pose;B.st=0;};
 B.ai=dt=>{B.vulWin=X.vul>0;B.critMode=X.crit;B.st+=dt;const hpk=B.hp/B.maxHp;X.win-=dt;X.vul-=dt;X.rupT-=dt;if(X.rupQ){const p=X.rupQ;X.rupQ=null;rupture(p);}for(const k of ['R','L'])if(X.armOff[k]>0&&(X.armOff[k]-=dt)<=0)X.armHp[k]=1;
  for(const o of X.fx.slice())if(o.upd)o.upd(dt);lawTick(dt);
  if(X.pulse>0){X.pulse-=dt;if(X.pulse<=0&&X.mode==='f1')setLaw(X.lawN);}
  if(X.tr>0){const t=X.tr+=dt;X.inv=Math.max(0,XM_CFG.transition_seconds-t);X.pose=t<.8?null:'missiles';go(0,PLAT_Y+14,-6,30,dt,3);if(B.xp)B.xp.plates.forEach((p,i)=>{const k=easeO(clamp((t-.8)/.8,0,1));p.position.x=(i?1:-1)*(1.9+k*.7);p.rotation.y=(i?1:-1)*k*.8;});
   if(t>.8&&!X.t1){X.t1=1;wingsOn(true);blades.forEach(b=>b.visible=false);dfNova(B.focus(new V3()),XMC.wh,1,30,.7,.5,ballGeo);sfx('chime');sfx('boom',.5);}
   if(t>1.6&&!X.t2){X.t2=1;detach(true);blades.forEach(b=>b.visible=true);sfx('slash');sfx('servo');}
   if(t>=XM_CFG.transition_seconds){X.tr=0;X.t1=X.t2=0;X.inv=0;X.pose=null;setState(B,'idle',.8);toast('XM-99 ZENITH<small>FASE 2 · TRINDADE SINCRONIZADA</small>',2);if(X.critQ){X.critQ=false;crit();}}return;}
  const sp=X.crit?XM_CFG.critical.speed_mult:X.mode==='f2'?XM_CFG.phase_2.speed:XM_CFG.phase_1.speed,d=dt*sp;
  if(X.crit){hudFx('brightness('+(1+.7*Math.abs(Math.sin(B.t*9))).toFixed(2)+') saturate('+(1-.8*Math.abs(Math.sin(B.t*9))).toFixed(2)+')');if(Math.floor(B.t/1.1)!==X.alm){X.alm=Math.floor(B.t/1.1);tone('square',880,660,.22,.05);}X.ringT-=dt;if(X.ringT<=0){X.ringT=XM_CFG.passive_ring_interval;const f=B.focus(new V3()),a0=rnd(0,6);for(let k=0;k<XM_CFG.passive_ring_count;k++){const a=a0+k/XM_CFG.passive_ring_count*6.283,v=v3(Math.cos(a)*18,(P.pos.y+1.2-f.y)*.5,Math.sin(a)*18);bAdd(f,v,{col:XM_RB[k%6],dmg:60,r:.6});}}}
  if(X.term){const v=tmpA.set(-P.pos.x,0,-P.pos.z),L=v.length();if(L>8)P.vel.addScaledVector(v.normalize(),9*dt);}
  if(X.cur){X.cur.t+=d;const A=X.cur;if(A.upd(d,A.t)){if(X.cur===A)X.cur=null;X.pose=null;X.silL=false;/* o silêncio da sobrecarga vale por um ataque */const cd=X.crit?XM_CFG.critical.interval:A.cd*(X.mode==='f2'?XM_CFG.phase_2.cooldown:XM_CFG.phase_1.cooldown)*.8;setState(B,'idle',cd);if(!X.crit&&X.mode==='f1'&&++X.nAtk%XM_CFG.spectrum_cycle_attacks===0)pulse();}
   const r=Math.hypot(B.pos.x,B.pos.z);if(r>70){B.pos.x*=70/r;B.pos.z*=70/r;}return;}
  B.cd-=d;
  if(B.orb===null)B.orb=Math.atan2(B.pos.x-P.pos.x,B.pos.z-P.pos.z);B.orb+=d*B.orbDir*.26;if(Math.random()<dt*.1)B.orbDir*=-1;const R=X.mode==='f2'?21:23;
  go(clamp(P.pos.x+Math.sin(B.orb)*R,-66,66),Math.min(PLAT_Y+30,Math.max(PLAT_Y+HOV,P.pos.y-2)),clamp(P.pos.z+Math.cos(B.orb)*R,-66,66),16*sp,dt,1.6);
  if(B.cd<=0&&X.pulse<=0){if(X.term){start(ATK.omega(XM_CFG.terminal_laser_speed_mult));return;}if(X.crit){const k=['bin','dash','orb','omega'][X.seq++%4];start(k==='omega'?ATK.omega(1.15):k);return;}
   // Convergência Ômega: garantido na 1ª vez que a vida cai a 35% na fase 2; depois entra na rotação
   if(X.mode==='f2'&&!X.ultDone&&hpk<=XM_CFG.ultimate.at){X.ultDone=true;start('omega');return;}
   if(X.mode==='f1'){const L=['bin','dash','orb','spiral'];if(X.law==='A')L.push('rail','rail');let k;do k=L[Math.random()*L.length|0];while(k===X.last);X.last=k;start(k);}
   else{const L=['cross','sing','tri','horizon'];if(X.ultDone)L.push('omega');let k;do k=L[Math.random()*L.length|0];while(k===X.last);X.last=k;start(k);}}};
 // ---- animação ----
 let lastX=0;B.anim=(dt,bdt)=>{const s=B.state,n=B.n,e0=emit,st=B.st;if(X.pose){B.state=X.pose.startsWith('dive')?'idle':X.pose;}B.n=0;emit=()=>{};try{anim0(dt,bdt);}finally{emit=e0;B.state=s;B.n=n;B.st=st;}
  if(B.xp){const ch=pChest(new V3()),q=new V3();B.cannons.forEach(c=>{c.muz.getWorldPosition(q);c.aim=lerp(c.aim||0,B.dying||X.off[c.s<0?'R':'L']?.35:clamp(-Math.atan2(ch.y-q.y,Math.hypot(ch.x-q.x,ch.z-q.z)),-.8,.7),Math.min(1,dt*5));c.sh.rotation.x=c.aim-c.kick*.25;});if(X.kn>0)B.legs.forEach(l=>{l.hip.rotation.x=-.15*X.kn;l.kn.rotation.x=1.75*X.kn;});}
  if(X.dim<1)for(const m of B.mats)if(m.emissiveIntensity!==undefined)m.emissiveIntensity*=X.dim;
  const t=B.t,vis=B.g.visible,gy=Math.max(PLAT_Y,cheapGround(B.pos.x,B.pos.z)),alt=B.pos.y+B.hop-gy,f=B.focus(new V3()),rt=v3(Math.cos(B.yaw),0,-Math.sin(B.yaw)),fw=v3(Math.sin(B.yaw),0,Math.cos(B.yaw));
  // fagulha interna discreta nas canaletas; jatos só no ar em velocidade
  const sp=B.vel.length(),jet=vis&&!B.dying&&alt>1&&X.cur&&(X.cur.pose==='dive0'&&X.cur.t>.5||X.cur.pose==='dive1');const anc=feet();
  jets.forEach((j,i)=>{j.g.visible=!!jet;trailL[i].m.visible=!!jet;if(!jet)return;const L=B.legs[i],o=j.g.position;if(B.xp&&L&&L.ft)L.ft.getWorldPosition(o);else if(anc[i])anc[i].getWorldPosition(o);const d=tmpA.copy(B.vel);if(d.lengthSq()<1)d.set(0,1,0);d.normalize();j.g.quaternion.setFromUnitVectors(UP,d.clone().negate());j.g.scale.setScalar(.8+Math.random()*.3+sp*.004);trailL[i].set(o,tmpB.copy(o).addScaledVector(d,-Math.min(14,sp*.12)),.05);});
  if(B.xp){B.xp.prism.rotation.y+=dt*2;B.cannons.forEach(c=>{if(c.drum)c.drum.rotation.z+=dt*(X.cur?9:1.2);});if(X.mode==='f1'&&!X.tr&&!B.dying)B.xp.plates.forEach((p,i)=>{p.position.x=(i?1:-1)*1.9;p.rotation.y=0;});}
  coreG.position.copy(f).addScaledVector(fw,1);coreG.material.color.copy(tint(t*.5%1));coreG.scale.setScalar(X.mode==='f2'?3+Math.sin(t*5)*.5:2);
  if(wings.visible){wings.position.copy(f).addScaledVector(fw,-1.6).add(v3(0,.8,0));wings.rotation.y=B.yaw;wings.children.forEach(w=>{const u=w.userData,fl=X.crit&&Math.random()<.3?rnd(-.12,.12):0;w.rotation.z=u.s*(.75-u.k*.55+Math.sin(t*1.6+u.k)*.07)+fl;w.rotation.y=u.s*.25;w.material.opacity=(X.crit?rnd(.15,.5):.34)*(B.dying?X.wk===undefined?1:X.wk:1);});}
  blades.forEach((b,i)=>{if(!b.visible)return;const k=i?1:-1;b.position.copy(f).addScaledVector(rt,k*4.2).addScaledVector(fw,.8).add(v3(0,-2,0));b.rotation.set(.9+(X.cur?Math.sin(t*7+i)*.3:Math.sin(t*1.4+i)*.08),B.yaw,0,'YXZ');});
  for(const key in X.dr){const D=X.dr[key],off=X.armOff[key]>0;if(!X.dead){const k=D.s;D.tgt.copy(f).addScaledVector(rt,k*(X.dock?3.2:9)).add(v3(0,X.dock?.6:off?-1:5.5+Math.sin(t*1.7+k)*.8,0));if(off)D.tgt.y-=3;/* Convergência Ômega: os braços giram em círculos opostos na frente do peito */if(X.spin&&!off){const a=t*14*k;D.tgt.copy(f).addScaledVector(rt,Math.cos(a)*5).addScaledVector(fw,2).add(v3(0,Math.sin(a)*5+1,0));}D.g.position.lerp(D.tgt,Math.min(1,dt*(X.spin?20:5)));const c=pChest(new V3());const q0=D.g.quaternion.clone();D.g.lookAt(c);if(off)D.g.rotateX(.7);D.g.quaternion.slerp(q0,.8);if(off&&Math.random()<.4)burst(D.g.position,COL.gold,2,6,.3,.5);}D.gl.material.opacity=off||X.off[key]?.05:.6+.3*Math.random();}
  fil.forEach((L,i)=>{const D=X.dr[i?'L':'R'];L.m.visible=!!D&&!X.dead&&vis;if(D)L.set(f.clone().addScaledVector(rt,D.s*2.4).add(v3(0,1.6,0)).addScaledVector(fw,-1),D.g.position,.06+.02*Math.sin(t*20+i));});
  // esferas de acerto dos braços
  if(B.sph.length<5)B.sph.push({p:new V3(),r:2.2},{p:new V3(),r:2.2});if(X.drones&&!X.dead){B.sph[3].p.copy(X.dr.R.g.position);B.sph[4].p.copy(X.dr.L.g.position);}else if(!B.parts){B.cannons.forEach((c,i)=>{if(c.fa)c.fa.getWorldPosition(B.sph[3+i].p);});}
  if(X.crit&&vis&&!B.dying){if(Math.random()<.5)smoke(f.x+rnd(-2,2),f.y+rnd(-1,2),f.z+rnd(-2,2),rnd(-1,1),rnd(2,4),rnd(-1,1),C(.03,.03,.05),rnd(1.2,2.2),rnd(.8,1.5));if(Math.random()<.3){const a=f.clone().add(v3(rnd(-3,3),rnd(-3,3),rnd(-3,3)));bolt(a,a.clone().add(v3(rnd(-3,3),rnd(-3,3),rnd(-3,3))),.4,XM_RB[Math.random()*6|0]);}}
  if(lastX&&!vis&&!B.dying)wipe();lastX=vis;};
 B.detail=(k,t,O,L)=>{B.focus(L);O.copy(L).add(tmpA.set(Math.sin(B.yaw)*(10-k*2)+2,1.4,Math.cos(B.yaw)*(10-k*2)));};
 // ---- entrada (4 s) ----
 B.arrival=()=>{wipe();X.dead=0;X.kn=0;X.dim=1;X.wk=1;X.off={R:false,L:false};B.g.traverse(o=>{if(o.isMesh&&o.material&&o.material.clippingPlanes)o.material.clippingPlanes=null;});B.pos.set(0,PLAT_Y,-18);B.vel.set(0,0,0);B.hop=90;B.orb=null;B.yaw=0;B.land=0;B.dieSpin=0;B.fallV=0;B.xPitch=0;B.dieJ=0;if(B.sv)for(const k in B.sv)B.sv[k].spd=B.sv[k].spd0;
  const hex=new THREE.Group(),hm=new THREE.LineBasicMaterial({color:XMC.cy,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});const hg=new THREE.EdgesGeometry(new THREE.CircleGeometry(2.2,6));for(let q=-5;q<=5;q++)for(let r=-5;r<=5;r++){if(Math.abs(q+r)>5)continue;const l=new THREE.LineSegments(hg,hm);l.rotation.x=-Math.PI/2;l.position.set((q+r/2)*3.9,0,r*3.35);hex.add(l);}hex.position.set(0,PLAT_Y+.4,-18);scene.add(hex);
  const spot=(p,c,n)=>{burst(p,c,n||26,6,.5,.7);const g=glowSprite(c,6);g.position.copy(p);scene.add(g);let t=0;addFx({update(dt){t+=dt;g.material.opacity=1-t/.8;if(t>.8){scene.remove(g);g.material.dispose();return false;}return true;}});};
  return {blendIn:0,blendOut:.6,upd(dt,t){hm.opacity=.9*clamp(t*2,0,1)*clamp((3.6-t)/.8,0,1);hm.color.copy(tint(t*.4%1)).multiplyScalar(.8);hex.rotation.y+=dt*.1;B.hop=t<1.3?lerp(90,0,easeI(clamp((t-.2)/1.1,0,1))):0;B.xPitch=t<3?.3*(1-smooth(1.6,3,t)):0;},onEnd(){hg.dispose();scene.remove(hex);hm.dispose();B.hop=0;B.xPitch=0;B.pos.y=PLAT_Y+.4;},shots:[
   {d:1.5,fov:54,on(){fadeTo(0,.3);sfx('whoosh',1.2);},ev:[[1.3,()=>{B.land=1.2;shockRing(v3(0,PLAT_Y,-18),44,40,0,XMC.cy);ringFx(v3(0,PLAT_Y+.4,-18),XMC.or,34,.7,false);shake=1.4;sfx('boom',1.2);sfx('heavy');}]],cam:camDolly(v3(20,PLAT_Y+2,14),v3(16,PLAT_Y+2.5,10),v3(0,PLAT_Y+26,-18),v3(0,PLAT_Y+5,-18))},
   {d:1.5,fov:38,ev:[[.1,()=>{feet().forEach((f,i)=>spot(f.getWorldPosition(new V3()).add(v3(0,1,0)),i?XMC.or:XMC.gr));sfx('servo');}],[.5,()=>{spot(muz('R'),XMC.cy,36);sfx('zap',.5);}],[.85,()=>{spot(muz('L'),XMC.or,36);sfx('servo');}],[1.2,()=>{dfNova(B.focus(new V3()),XMC.wh,1,60,.8,.35,ballGeo);flash(.25,.5);}]],cam:(k,t,O,L)=>{L.set(0,PLAT_Y+2+k*5,-18);O.set(9-k*3,PLAT_Y+2+k*3,-4);}},
   {d:1,fov:44,on(){X.pose='plasma';cineNarr('PROTOCOLO GUARDIÃO: INICIADO',true);cineCard(B.no,B.name,B.title);sfx('stinger');},off(){cineNarr(null);cineCard(null);X.pose=null;},cam:(k,t,O,L)=>{L.set(0,PLAT_Y+6,-18);O.set(-5,PLAT_Y+2.5,-2-k);}}]};};
 // ---- morte: Desligamento do Protocolo Zenith (4,2 s) ----
 B.dieAnim=()=>{};
 B.xDeath=()=>{const K=XM_CFG.death_sequence,cut=new THREE.Plane(v3(0,1,0),0),mats=new Set(),y0={v:0};let T=0,c0=null,drop={},lc=renderer.localClippingEnabled;const once={},at=(t,f)=>{if(T>=t&&!once[t]){once[t]=1;f();}};
  const sm=(p,n)=>{for(let k=0;k<n;k++)smoke(p.x+rnd(-.6,.6),p.y+rnd(-.4,.6),p.z+rnd(-.6,.6),rnd(-1,1),rnd(2,4),rnd(-1,1),C(.02,.02,.03),rnd(1.2,2),rnd(1,1.8));};
  const tick=dt=>{T+=dt;if(!c0){c0=B.pos.clone();X.dead=1;xMakeDrones();}const cx=f=>B.focus(f||new V3());
   at(.01,()=>{hitStop=Math.max(hitStop,K.hit_stop);tone('square',150,38,.5,.2);noise(.4,.25,'lowpass',900,90);sfx('heavy');clearBullets();cancel();shake=1.2;});
   // 0–0,8: puxado para cima, braços abertos, canhões apagam
   const up=easeO(clamp(T/.8,0,1));B.yaw=lerp(B.yaw,0,Math.min(1,dt*4));if(T<3){B.pos.set(lerp(c0.x,0,clamp(T/2.2,0,1)),c0.y+K.lift*up,lerp(c0.z,-6,clamp(T/2.2,0,1)));B.xPitch=-.42*up;}
   if(B.sv){const V=B.sv;V.neckX.set(-.5*up);V.shLZ.set(.8*up);V.shRZ.set(-.8*up);V.waistX.set(-.25*up);for(const k in V)V[k].spd=4;}else{B.cannons.forEach(c=>{c.sh.rotation.z=c.s*1.1*up;});if(B.head)B.head.rotation.x=-.4*up;}
   at(K.orange_off,()=>{X.off.L=true;const D=X.dr.L;if(D){sm(D.g.position,8);sfx('servo');}});at(K.cyan_off,()=>{X.off.R=true;const D=X.dr.R;if(D){burst(D.g.position,COL.cyan,50,14,.6,.9);bolt(D.g.position,cx(),1.2,XMC.cy);sfx('zap',.8);}});
   if(X.off.L&&X.dr.L&&T<2.4&&Math.random()<.5)sm(X.dr.L.g.position,1);
   // 0,8–2,2: placas abrem, luz sugada, antebraços caem
   if(T>.8&&T<2.2){const k=clamp((T-.8)/1.2,0,1);if(B.xp){B.xp.plates.forEach((p,i)=>{p.position.x=(i?1:-1)*(1.9+k*2.2);p.position.z=.75+k*1.4;p.rotation.y=(i?1:-1)*k*1.2;});}const f=cx();coreG.visible=true;coreG.material.color.copy(XMC.wh);coreG.scale.setScalar(3+k*5);for(let q=0;q<5;q++){const d=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),r=rnd(6,16);emit(f.x+d.x*r,f.y+d.y*r,f.z+d.z*r,-d.x*r*1.8,-d.y*r*1.8,-d.z*r*1.8,XM_RB[q%6],.8,.5);}if(Math.random()<.35){const d=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();bolt(f,f.clone().addScaledVector(d,12),.5,XM_RB[Math.random()*6|0]);}}
   at(.8,()=>{tone('sawtooth',420,40,1.6,.12);noise(1.5,.1,'bandpass',1400,120);});
   for(const key in X.dr){const D=X.dr[key],t1=K.arms_drop+(key==='L'?0:.25);const g=D.g;if(T<t1&&!drop[key]){g.position.lerp(tmpA.copy(cx()).add(v3(D.s*(4+up*2),1,0)),Math.min(1,dt*6));}else if(!drop[key]||!drop[key].g){const o=drop[key]||(drop[key]={v:2,w:rnd(2,4)});o.v-=26*dt;g.position.y+=o.v*dt;g.rotation.x+=o.w*dt;if(g.position.y<PLAT_Y+.8){g.position.y=PLAT_Y+.8;o.g=1;sfx('heavy');tone('square',90,36,.4,.16);shake=Math.max(shake,.6);burst(g.position,COL.white,30,9,.6,.8);}}}
   // 2,2–3,0: onda prismática
   at(K.wave_at,()=>{const f=cx();[XMC.cy,XMC.gr,XMC.or,XMC.wh].forEach((c,i)=>{dfNova(f,c,2,90+i*8,K.wave_sweep+i*.06,.5,ballGeo);ringFx(f.clone(),c,70+i*10,K.wave_sweep+.2+i*.08,i%2===0);});flash(.75,.9);rampExposure(1.5,.2);sfx('boom',1.2);tone('sine',2400,600,1.4,.05);for(let k=0;k<6;k++)setTimeout(()=>tone('triangle',3200-k*300,1800-k*150,.3,.03),k*130);coreG.visible=false;blades.forEach(b=>b.visible=false);});
   if(T>K.wave_at&&T<3){rampExposure(1.18,.6);X.wk=clamp(1-(T-K.wave_at)/.8,0,1);const f=cx();for(let q=0;q<4;q++)emit(f.x+rnd(-8,8),f.y+rnd(-2,5),f.z+rnd(-2,0),0,rnd(1,4),0,XM_RB[q%6],.35,1.4);}
   // 3,0–4,2: cai de joelhos, visor apaga, dissolve de baixo para cima
   at(K.kneel_at,()=>{wings.visible=false;c0=B.pos.clone();sfx('servo');});
   if(T>=K.kneel_at){const k=easeI(clamp((T-K.kneel_at)/.35,0,1));B.pos.set(0,lerp(c0.y,PLAT_Y-(B.xp?2:1.4),k),-6);B.xPitch=lerp(-.42,.42,k);if(B.sv){const V=B.sv;V.hipLX.set(.9);V.hipRX.set(1.1);V.neckX.set(.6);V.waistX.set(.35);V.shLZ.set(.05);V.shRZ.set(-.05);for(const n in V)V[n].spd=6;}else if(B.head)B.head.rotation.x=.5*k;X.kn=k;
    at(K.kneel_at+.35,()=>{shake=.9;sfx('heavy');ringFx(v3(0,PLAT_Y+.3,-6),XMC.wh,16,.6,false);});X.dim=clamp(1-(T-K.kneel_at)/.6,0,1);}
   if(T>=K.dissolve_at){if(!mats.size){renderer.localClippingEnabled=true;B.g.traverse(o=>{if(o.isMesh&&o.material&&o.visible)mats.add(o.material);});for(const k in X.dr)X.dr[k].g.traverse(o=>{if(o.isMesh)mats.add(o.material);});mats.forEach(m=>{m.clippingPlanes=[cut];m.needsUpdate=true;});}
    const k=clamp((T-K.dissolve_at)/(K.total-K.dissolve_at-.05),0,1),h=PLAT_Y-2+k*14;cut.constant=-h;for(let q=0;q<2;q++){const x=rnd(-4,4);dfDebris(v3(x,h,-6+rnd(-2,2)),2,x<0?(Math.random()<.5?XMC.gr:XMC.cy):(Math.random()<.5?XMC.or:XMC.re),{geo:'hex',speed:3,grav:-4,s0:.08,s1:.24,life:1.6});}}
   at(K.total-.1,()=>{const p=v3(0,PLAT_Y+.5,-6);dfColumn(p,XMC.go,1.2,30,3);burst(p.clone().add(v3(0,1,0)),COL.gold,60,9,.8,1.2);sfx('chime');B.g.visible=false;});};
  const end=()=>{mats.forEach(m=>{m.clippingPlanes=null;m.needsUpdate=true;});renderer.localClippingEnabled=lc;X.dead=0;X.kn=0;X.dim=1;B.xPitch=0;if(B.head)B.head.rotation.x=0;B.cannons.forEach(c=>{if(c.sh)c.sh.rotation.z=0;});wipe();};
  const L=o=>B.focus(o);return {col:C(2.6,2.6,3),shots:[
   {d:.8,fov:44,upd:tick,cam:(k,t,O,Lk)=>{L(Lk);O.set(Lk.x+9,PLAT_Y+3,Lk.z+17);}},
   {d:1.4,fov:38,upd:tick,cam:(k,t,O,Lk)=>{L(Lk);O.set(Lk.x-7+k*4,Lk.y-1,Lk.z+15-k*3);}},
   {d:.8,fov:60,upd:tick,cam:(k,t,O,Lk)=>{L(Lk);O.set(Lk.x+4,PLAT_Y+8,Lk.z+30+k*6);}},
   {d:1.2,fov:42,upd:tick,cam:(k,t,O,Lk)=>{Lk.set(0,PLAT_Y+3,-6);O.set(5-k*2,PLAT_Y+3.4,11-k*2);},off(){tick(.3);}}],end};};
 return B;})(MAKERS[4]);
DEATH.xm99=B=>B.xDeath();
