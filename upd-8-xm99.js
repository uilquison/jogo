'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 8 — XM-99 ZENITH: modelo reserva, leis da arena, braços-drone, colapso e desligamento
//  (o modelo .glb / xm99-model.js continua igual: este módulo só muda efeitos, ataques e o robô de reserva)
// =====================================================================
const XM_CFG={phase_2_threshold:.5,critical_threshold:.15,terminal_threshold:.03,phase_1:{speed:1,cooldown:1.15},phase_2:{speed:1.15,cooldown:1.05},critical:{speed_mult:1.3,interval:.35},
 spectrum_cycle_attacks:2,core_pulse_seconds:.6,refraction_player_bonus:1.35,thermal_window:.8,thermal_overload_stun:1.8,thermal_overload_vuln:1.25,detached_arm_hp_ratio:.2,arm_disable_seconds:5,
 passive_ring_interval:2,passive_ring_count:6,terminal_laser_speed_mult:1.4,transition_seconds:2.5,
 death_sequence:{total:4.2,hit_stop:.12,lift:6,orange_off:.15,cyan_off:.45,arms_drop:1.2,wave_at:2.2,wave_sweep:.4,kneel_at:3,dissolve_at:3.6}};
const XMC={cy:C(.1,2.2,2.8),gr:C(.3,2.6,.8),or:C(3,1.3,.25),re:C(3,.5,.3),wh:C(3,3,3.2),go:C(2.8,2.2,.6)},XM_RB=[XMC.cy,XMC.gr,XMC.or,XMC.re,XMC.go,C(1.8,.7,3)];
DFG.hex=new THREE.CylinderGeometry(1,1,.3,6);
// projéteis do chefe que cruzam os prismas se dividem só uma vez
BU.rf=new Float32Array(BMAX);BKEYS.push('rf');{const bl=bullet;bullet=function(x,y,z,vx,vy,vz,o){const i=bl(x,y,z,vx,vy,vz,o);if(i>=0)BU.rf[i]=o&&o.rf?1:0;return i;};}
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

MAKERS[4]=(mk=>function(){const B=mk(),anim0=B.anim,HOV=7,X=B.X={mode:'f1',law:null,nAtk:0,cur:null,fx:[],prisms:[],cols:[],heat:0,win:0,vul:0,inv:0,pulse:0,armHp:{R:1,L:1},armOff:{R:0,L:0},det:false,dr:{},seq:0,ringT:2,tr:0,dead:0,pose:null,critQ:false,off:{R:false,L:false}};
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
 const muz=k=>dMuz(k,new V3()),armOn=k=>!X.det||X.armOff[k]<=0;
 // ---- utilidades de ataque ----
 function beam(col,w){const L=lineFx(col),co=lineFx(XMC.wh);const o={w,a:new V3(),b:new V3(),on:false,kill(){L.kill();co.kill();const i=X.fx.indexOf(o);if(i>=0)X.fx.splice(i,1);},
  set(a,b,tele){o.a.copy(a);o.b.copy(b);const f=tele?.07:w*(.92+.16*Math.random());L.set(a,b,f);L.m.material.opacity=tele?.3+.25*Math.sin(clock.elapsedTime*30):.75;co.m.visible=!tele;if(!tele)co.set(a,b,w*.4);},
  hit(dmg){if(!P.dead&&pointSegDist(pChest(tmpC),o.a,o.b)<w+.55)hurtPlayer(dmg,o.a,{unblockable:true});}};X.fx.push(o);return o;}
 const add=o=>{X.fx.push(o);return o;},rm=o=>{const i=X.fx.indexOf(o);if(i>=0)X.fx.splice(i,1);};
 const ev=(A,t,k,f)=>{if(t>=k[0]&&!A['e'+k[1]]){A['e'+k[1]]=1;f();}};
 const go=(x,y,z,sp,dt,tn)=>steer(B.pos,B.vel,tmpB.set(x,y,z),sp,tn||2.4,dt);
 const boom=(p,r,dmg,col)=>{dfNova(p,col,1,r,.4,.7);ringFx(p.clone(),col,r*1.4,.45,false);burst(p,COL.white,30,18,.5,1);sfx('boom',.6);shake=Math.max(shake,.7);if(!P.dead&&pChest(tmpC).distanceTo(p)<r+.5)hurtPlayer(dmg,p,{unblockable:true});X.win=XM_CFG.thermal_window;};
 const bAdd=(p,v,o)=>bullet(p.x,p.y,p.z,v.x,v.y,v.z,o);
 function rift(a,b,col,wait,dmg){const bm=beam(col,.5);let t=0;bm.upd=dt=>{t+=dt;if(t<wait)bm.set(a,b,true);else{bm.set(a,b);bm.hit(dmg);if(!bm.z){bm.z=1;sfx('zap',.5);burst(a.clone().lerp(b,.5),COL.white,24,12,.4,.7);}if(t>wait+.28)bm.kill();}};}
 function fire(p,r,life){const m=new THREE.Mesh(discGeo,addMat(XMC.or,.35));m.position.copy(p);m.position.y=PLAT_Y+.15;m.scale.setScalar(r);scene.add(m);let t=0,tk=0;const o=add({kill(){uKill2(m);rm(o);},upd(dt){t+=dt;tk-=dt;m.material.opacity=.35*clamp((life-t)*2,0,1)*(.8+.2*Math.sin(t*14));if(Math.random()<.7){const a=rnd(0,6.283),q=rnd(0,r);emit(p.x+Math.cos(a)*q,PLAT_Y+.3,p.z+Math.sin(a)*q,0,rnd(2,7),0,Math.random()<.5?XMC.or:XMC.re,rnd(.4,.8),.6);}if(tk<=0&&!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<r&&P.pos.y<PLAT_Y+3){tk=.5;hurtPlayer(55,p,{unblockable:true});}if(t>life)o.kill();}});}
 // anel térmico que fecha de fora para dentro
 function closing(c,R0,sp,dmg){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.02,6,80),addMat(XMC.or,.9));m.rotation.x=Math.PI/2;m.position.copy(c);scene.add(m);let r=R0,hit=false;const o=add({kill(){uKill(m);rm(o);},upd(dt){r-=sp*dt;m.scale.set(r,r,r*1.2);m.material.opacity=clamp((R0-r)/4,0,.9);const d=Math.hypot(P.pos.x-c.x,P.pos.z-c.z);if(!hit&&!P.dead&&Math.abs(d-r)<1&&Math.abs(P.pos.y+1.3-c.y)<4.5){hit=true;if(hurtPlayer(dmg,c,{unblockable:true})==='dodge')hit=true;}if(r<=1)o.kill();}});}
 // eco holográfico
 function holo(p){const g=new THREE.Group(),m=addMat(XMC.cy,.4);g.add(mesh(new THREE.BoxGeometry(3.2,3,1.8),m,0,6.6,0),mesh(new THREE.CylinderGeometry(.4,.7,1.2,6),m,0,8.8,0),mesh(new THREE.BoxGeometry(.9,4,1),m,-1,2.2,0),mesh(new THREE.BoxGeometry(.9,4,1),m,1,2.2,0),mesh(new THREE.BoxGeometry(.8,3,3),m,-2.6,5.4,.6),mesh(new THREE.BoxGeometry(.8,3,3),m,2.6,5.4,.6));g.position.copy(p);g.rotation.y=B.yaw;scene.add(g);let t=0;const o=add({kill(){uKill(g);rm(o);},upd(dt){t+=dt;m.opacity=.4+.2*Math.sin(t*40);if(t>=.7){const c=p.clone().add(v3(0,6,0));aimedFan(c,5,.16,34,{col:XMC.cy,dmg:60,r:.48});burst(c,COL.cyan,30,12,.4,.7);sfx('zap',.5);o.kill();}}});}
 const toArena=(p,r)=>{const d=Math.hypot(p.x,p.z);if(d>r){p.x*=r/d;p.z*=r/d;}return p;};
 const flatTo=()=>{const v=v3(P.pos.x-B.pos.x,0,P.pos.z-B.pos.z);if(v.lengthSq()<.01)v.set(0,0,1);return v.normalize();};
 // ---- ataques: cada um devolve {upd(dt,t) → true quando acaba} ----
 const ATK={
  // F1-01 · Julgamento de Feixe Binário
  bin(){const A={cd:1.2,pose:'plasma'},d0=flatTo(),tp=P.pos.clone();let bs=null;toast('JULGAMENTO DE FEIXE BINÁRIO',.8);sfx('servo');
   A.upd=(dt,t)=>{go(B.pos.x,PLAT_Y+12,B.pos.z,16,dt);if(!bs)bs=[beam(XMC.cy,1.1),beam(XMC.or,1.1)];if(t<.5){d0.copy(flatTo());tp.copy(P.pos);}
    const D=Math.max(14,Math.hypot(tp.x-B.pos.x,tp.z-B.pos.z)),k=t<.9?0:clamp((t-.9)/1.6,0,1),an=1.15*(1-easeI(k)*1);
    bs.forEach((b,i)=>{const s=i?1:-1,m=muz(i?'L':'R'),v=d0.clone().applyAxisAngle(UP,s*an),e=v3(B.pos.x+v.x*D,tp.y+1.1,B.pos.z+v.z*D);e.sub(m).multiplyScalar(1.5).add(m);b.set(m,e,t<.9);if(t>=.9)b.hit(120);});
    ev(A,t,[.9,1],()=>{sfx('zap',1);shake=Math.max(shake,.4);});if(t>=2.5){bs.forEach(b=>b.kill());boom(tp.clone().setY(tp.y+1.2),9,140,XMC.wh);return true;}};return A;},
  // F1-02 · Estrela de Refração
  rail(){const A={cd:1,pose:'plasma'};if(X.law!=='A'||X.prisms.length<4)return ATK.bin();const bs=[];for(let k=0;k<5;k++)bs.push(beam(XMC.gr,.75));toast('ESTRELA DE REFRAÇÃO<small>fique nos triângulos vazios</small>',1.1);sfx('servo');
   A.upd=(dt,t)=>{go(B.pos.x,PLAT_Y+HOV+2,B.pos.z,6,dt);const q=X.prisms.map(p=>p.p),pt=[muz('R'),q[0],q[2],q[1],q[3],q[0]];for(let k=0;k<5;k++){bs[k].set(pt[k],pt[k+1],t<1.1);if(t>=1.1)bs[k].hit(150);}
    ev(A,t,[1.1,1],()=>{flash(.3,.3);sfx('zap',1.2);sfx('boom',.5);shake=1;X.win=XM_CFG.thermal_window;});if(t>=1.35){bs.forEach(b=>b.kill());return true;}};return A;},
  // F1-03 · Dashes de Pós-Imagem
  dash(){const A={cd:1.1,n:0,pose:'dive0'};let from=null,to=null;sfx('servo');
   A.upd=(dt,t)=>{if(t<.5){go(B.pos.x,PLAT_Y+HOV,B.pos.z,4,dt);return;}const i=Math.floor((t-.5)/.3);if(i>=3){X.win=XM_CFG.thermal_window;return true;}
    if(A.n===i){A.n++;from=B.pos.clone();holo(from.clone());const s=i%2?-1:1,v=flatTo(),sd=v3(v.z*s,0,-v.x*s),D=Math.hypot(P.pos.x-B.pos.x,P.pos.z-B.pos.z);to=toArena(v3(B.pos.x+v.x*D*.75+sd.x*13,clamp(P.pos.y-2,PLAT_Y+1,PLAT_Y+26),B.pos.z+v.z*D*.75+sd.z*13),66);sfx('whoosh',1);B.vel.subVectors(to,from).multiplyScalar(3.3);}
    B.pos.lerpVectors(from,to,easeO(clamp(((t-.5)-i*.3)/.3,0,1)));};return A;},
  // F1-04 · Execução Orbital
  orb(){const A={cd:1.4,pose:'dive1'},tg=P.pos.clone();let ring=null,d0=null;toast('EXECUÇÃO ORBITAL',.8);sfx('whoosh',1.2);const clr=()=>{if(ring){uKill(ring);ring=null;}};A.kill=clr;
   A.upd=(dt,t)=>{if(!d0)d0=B.pos.clone();if(t<.8){B.pos.y=lerp(d0.y,PLAT_Y+70,easeI(t/.8));B.vel.set(0,40,0);return;}
    if(!ring){ring=new THREE.Group();for(const [r,w] of [[7,.16],[5,.08],[1.2,.12]]){const m=new THREE.Mesh(new THREE.TorusGeometry(r,w,5,56),addMat(XMC.or,.9));m.rotation.x=Math.PI/2;ring.add(m);}for(let k=0;k<4;k++){const b=mesh(new THREE.BoxGeometry(.2,.1,3),addMat(XMC.or,.9));b.position.set(Math.sin(k*1.57)*6,0,Math.cos(k*1.57)*6);b.rotation.y=k*1.57;ring.add(b);}scene.add(ring);}
    if(t<1.7){tg.x=lerp(tg.x,P.pos.x,Math.min(1,dt*9));tg.z=lerp(tg.z,P.pos.z,Math.min(1,dt*9));toArena(tg,68);}ev(A,t,[1.7,1],()=>{sfx('tick');});ring.position.set(tg.x,PLAT_Y+.4,tg.z);ring.rotation.y+=dt*(t<1.7?2:9);ring.scale.setScalar(t<1.7?1:.9+.1*Math.sin(t*50));
    if(t<2.1){B.pos.set(tg.x,PLAT_Y+70,tg.z);return;}const k=clamp((t-2.1)/.22,0,1);B.pos.set(tg.x,lerp(PLAT_Y+70,PLAT_Y+.1,k),tg.z);B.vel.set(0,-90,0);for(let q=0;q<4;q++)emit(tg.x+rnd(-2,2),B.pos.y+rnd(2,10),tg.z+rnd(-2,2),rnd(-3,3),20,rnd(-3,3),q%2?XMC.or:XMC.re,1.6,.6);
    if(k>=1&&!A.hit){A.hit=1;clr();B.vel.set(0,0,0);B.land=1.2;boom(v3(tg.x,PLAT_Y+1.5,tg.z),8,160,XMC.or);breakTiles(v3(tg.x,PLAT_Y,tg.z),6,7);shake=1.4;fire(tg.clone(),4.5,3);const v=flatTo(),sd=v3(v.z,0,-v.x);for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.5,9,5),addMat(XMC.or,.6)),d=sd.clone().multiplyScalar(s);m.position.set(tg.x,PLAT_Y+4,tg.z);m.rotation.y=Math.atan2(d.x,d.z)+Math.PI/2;scene.add(m);let u=0,h=false;const o=add({kill(){uKill(m);rm(o);},upd(q){u+=q;m.position.addScaledVector(d,30*q);m.material.opacity=.6*clamp(1.8-u,0,1);const rel=tmpA.subVectors(pChest(tmpC),m.position);if(!h&&!P.dead&&Math.abs(rel.dot(d))<1&&Math.abs(rel.x*d.z-rel.z*d.x)<3&&Math.abs(rel.y)<5){h=true;hurtPlayer(110,m.position);}if(u>1.8)o.kill();}});}}
    return t>3.2;};return A;},
  // F2-01 · Fogo Cruzado Orbital
  cross(){const A={cd:1.1,pose:'plasma',n:0};const bs=[];toast('FOGO CRUZADO ORBITAL',.8);A.upd=(dt,t)=>{if(t<.8){go(P.pos.x-flatTo().x*20,PLAT_Y+HOV,P.pos.z-flatTo().z*20,16,dt);return;}const q=t-.8;
    if(armOn('L')&&A.n<6&&q>A.n*.12){A.n++;const m=muz('L');bAdd(m,v3(rnd(-14,14),rnd(8,18),rnd(-14,14)),{home:1.3,col:XMC.or,dmg:60,r:.45,life:5});sfx('zap',.4);}
    if(armOn('R')){if(!bs.length)bs.push(beam(XMC.cy,.45),beam(XMC.gr,.45));if(q<1.6){const m=muz('R'),b0=Math.atan2(P.pos.x-m.x,P.pos.z-m.z);if(A.s0===undefined){A.s0=b0-.75;A.D=Math.max(16,m.distanceTo(P.pos));A.y=P.pos.y+1.1;}const a=A.s0+1.5*(q/1.6),c=Math.cos(a),s=Math.sin(a);bs.forEach((b,i)=>{const o=(i?1:-1)*1.3,e=v3(m.x+s*A.D+c*o,A.y,m.z+c*A.D-s*o),f=m.clone().add(v3(c*o,0,-s*o));e.sub(f).multiplyScalar(1.6).add(f);b.set(f,e);b.hit(90);});}else while(bs.length)bs.pop().kill();}
    const i=Math.floor((q-.1)/.5);if(q>.1&&i<3){if((A.c||0)===i){A.c=i+1;A.f=B.pos.clone();const v=flatTo();A.to=toArena(v3(P.pos.x+v.x*13,clamp(P.pos.y,PLAT_Y+1,PLAT_Y+26),P.pos.z+v.z*13),66);const up=v3(0,3,0);rift(A.f.clone().add(up),A.to.clone().add(up).setY(P.pos.y+1.4),XMC.wh,.75,120);sfx('slash');sfx('whoosh',.8);}B.pos.lerpVectors(A.f,A.to,easeO(clamp((q-.1-i*.5)/.16,0,1)));}
    if(q>2){while(bs.length)bs.pop().kill();X.win=XM_CFG.thermal_window;return true;}};A.kill=()=>{while(bs.length)bs.pop().kill();};return A;},
  // F2-02 · Prisão de Singularidade
  sing(){const A={cd:1,pose:'missiles',n:0};let g=null,c=null;toast('PRISÃO DE SINGULARIDADE<small>atravesse os anéis com o dash</small>',1);A.kill=()=>{if(g){uKill(g);g=null;}};
   A.upd=(dt,t)=>{go(P.pos.x-flatTo().x*26,PLAT_Y+HOV+3,P.pos.z-flatTo().z*26,12,dt);if(t<1)return;const q=t-1;if(!c){c=toArena(P.pos.clone(),60);c.y+=1.4;if(armOn('R')){g=new THREE.Group();for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.TorusGeometry(1+k*.5,.07,5,40),addMat(k%2?XMC.gr:XMC.cy,.8));m.rotation.set(k,k*.7,0);g.add(m);}g.position.copy(c);scene.add(g);sfx('portal');}}
    if(g){g.children.forEach((m,k)=>{m.rotation.x+=dt*(2+k);m.rotation.y+=dt*3;});const v=tmpA.subVectors(c,pChest(tmpC)),d=v.length();if(d<34&&d>1)P.vel.addScaledVector(v.normalize(),16*dt);}
    if(armOn('L')&&A.n<3&&q>.3+A.n*.75){A.n++;closing(c.clone(),28,20,95);sfx('zap',.5);}
    if(q>2.5){A.kill();X.win=XM_CFG.thermal_window;return true;}};return A;},
  // F2-03 · Julgamento Prismático Triplo
  tri(){const A={cd:1.1,pose:'plasma'};const c=P.pos.clone(),bs=[0,1,2].map(i=>beam(XM_RB[i],.3)),vb=[];let f=null,to=null;toast('JULGAMENTO PRISMÁTICO TRIPLO',.8);A.kill=()=>{bs.splice(0).forEach(b=>b.kill());vb.splice(0).forEach(b=>b.kill());};
   A.upd=(dt,t)=>{if(t<.9){if(t<.6)c.copy(P.pos);const r=9*(1-t*.35),p=[0,1,2].map(k=>v3(c.x+Math.sin(k*2.094+t)*r,c.y+1.2,c.z+Math.cos(k*2.094+t)*r));bs.forEach((b,i)=>b.set(p[i],p[(i+1)%3],true));go(c.x-flatTo().x*22,clamp(c.y,PLAT_Y+1,PLAT_Y+26),c.z-flatTo().z*22,18,dt);return;}
    const q=t-.9;if(!f){bs.splice(0).forEach(b=>b.kill());f=B.pos.clone();const v=v3(c.x-f.x,c.y-f.y,c.z-f.z).normalize();to=f.clone().addScaledVector(v,f.distanceTo(c)+16);toArena(to,68);to.y=Math.max(to.y,PLAT_Y);sfx('slash');sfx('whoosh',1);for(const k of ['R','L'])if(armOn(k))vb.push(Object.assign(beam(k==='R'?XMC.cy:XMC.or,.6),{key:k,at:c.clone().setY(c.y+1.2)}));}
    B.pos.lerpVectors(f,to,easeO(clamp(q/.35,0,1)));if(q<.35&&!A.h&&!P.dead&&pointSegDist(pChest(tmpC),f.clone().setY(f.y+4),B.pos.clone().setY(B.pos.y+4))<3){A.h=1;hurtPlayer(130,f);}
    for(const b of vb){const m=muz(b.key),e=b.at.clone().sub(m).multiplyScalar(1.6).add(m);b.set(m,e,q<.2);if(q>=.2&&q<.75)b.hit(110);}
    if(q>.8){A.kill();X.win=XM_CFG.thermal_window;return true;}};return A;},
  // F2-04 · Horizonte de Eventos Zenith
  horizon(mul){mul=mul||1;const A={cd:1.3,pose:'tesla',n:0};const bs=[XMC.cy,XMC.gr,XMC.or,XMC.re].map(c=>beam(c,1.1));let a0=null;X.dock=true;toast('HORIZONTE DE EVENTOS ZENITH',1);A.kill=()=>{bs.splice(0).forEach(b=>b.kill());X.dock=false;};
   A.upd=(dt,t)=>{go(0,PLAT_Y+.4,0,28,dt,4);if(t>.5){B.pos.x=lerp(B.pos.x,0,Math.min(1,dt*5));B.pos.z=lerp(B.pos.z,0,Math.min(1,dt*5));}if(a0===null)a0=Math.atan2(P.pos.x,P.pos.z)+.78;const on=t>=1.2,q=on?t-1.2:0,a=a0+q/(3.2/mul)*4.712;const o=v3(B.pos.x,PLAT_Y+2.2,B.pos.z);bs.forEach((b,i)=>{const z=a+i*1.5708;b.set(o,v3(o.x+Math.sin(z)*80,PLAT_Y+2,o.z+Math.cos(z)*80),!on);if(on)b.hit(120);});
    if(on&&A.n<4*1&&q>A.n*.8){A.n++;const p=B.focus(new V3());ringShot(p.setY(PLAT_Y+7),14,15,{col:XM_RB[A.n%6],dmg:55,r:.5},A.n*.22,-1.5);}shake=on?Math.max(shake,.15):shake;ev(A,t,[1.2,1],()=>sfx('zap',1.2));
    if(q>3.2/mul){A.kill();X.win=XM_CFG.thermal_window;return true;}};return A;}};
 // ---- leis da arena ----
 const edge=new THREE.Mesh(new THREE.RingGeometry(38,PLAT_R-1,72,1),addMat(XMC.or,0));edge.rotation.x=-Math.PI/2;edge.position.y=PLAT_Y+.25;edge.visible=false;scene.add(edge);let edgeTk=0;
 function lawClear(){X.prisms.splice(0).forEach(p=>uKill(p.g));X.cols.splice(0).forEach(c=>uKill(c.m));X.law=null;edge.visible=false;}
 function setLaw(l){lawClear();X.law=l;if(l==='A'){for(let k=0;k<4;k++){const a=k*1.5708+.785,g=new THREE.Group();g.add(mesh(new THREE.OctahedronGeometry(1.5,0),addMat(k%2?XMC.gr:XMC.cy,.55)));g.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.6,0)),new THREE.LineBasicMaterial({color:XMC.wh})));g.position.set(Math.sin(a)*24,PLAT_Y+2.4,Math.cos(a)*24);scene.add(g);X.prisms.push({g,p:g.position});}
   for(const s of [-1,1]){const m=new THREE.Mesh(dfColGeo,addMat(XMC.gr,.14));m.position.set(s*44,PLAT_Y,0);m.scale.set(7,60,7);scene.add(m);X.cols.push({m,p:m.position});}toast('LEI ESPECTRAL · CIANO / VERDE<small>projéteis que cruzam os prismas se dividem (+35% para você) · colunas de baixa gravidade</small>',2.4);}
  else{edge.visible=true;toast('LEI ESPECTRAL · LARANJA / VERMELHO<small>as bordas superaquecem · revide logo após os golpes pesados para sobrecarregar o braço</small>',2.4);}}
 function pulse(){X.pulse=XM_CFG.core_pulse_seconds;const f=B.focus(new V3()),nx=X.law==='A'?'B':'A';dfNova(f,nx==='A'?XMC.cy:XMC.or,1,40,.6,.4,ballGeo);sfx('chime');X.lawN=nx;}
 XMZ_REFR=o=>{if(!X.prisms.length||o.rf||B!==G.boss)return;for(const p of X.prisms)if(pointSegDist(p.p,o.prev,o.pos)<2.1){o.rf=1;o.dmg*=XM_CFG.refraction_player_bonus;for(const s of [-.22,.22])awShot({geo:o.geo,mat:o.mat,pos:o.pos.clone(),vel:o.vel.clone().applyAxisAngle(UP,s),dmg:o.dmg,w:o.w,r:o.r,pierce:o.pierce,life:o.life,col:o.col,o:o.o,rf:1});burst(o.pos,COL.white,10,8,.3,.5);break;}};
 function lawTick(dt){const t=clock.elapsedTime;X.prisms.forEach((p,i)=>{p.g.rotation.y+=dt*1.2;p.g.position.y=PLAT_Y+2.4+Math.sin(t*1.4+i)*.35;});
  if(X.prisms.length){for(let i=pshots.length-1;i>=0;i--){const o=pshots[i];if(o.rf||o.kind==='helix')continue;for(const p of X.prisms)if(pointSegDist(p.p,o.prev,o.pos)<2.1){o.rf=1;o.dmg*=XM_CFG.refraction_player_bonus;for(const s of [-.22,.22]){const m=o.mesh.clone();const q=pshot({mesh:m,pos:o.pos.clone(),vel:o.vel.clone().applyAxisAngle(UP,s),dmg:o.dmg,w:o.w,kind:o.kind,col:o.col,homing:o.homing,life:o.life,r:o.r});q.rf=1;}burst(o.pos,COL.white,8,8,.3,.5);break;}}
   for(let i=0,n=BU.n;i<n;i++){if(BU.rf[i]||BU.home[i]>0)continue;for(const p of X.prisms){const dx=BU.px[i]-p.p.x,dy=BU.py[i]-p.p.y,dz=BU.pz[i]-p.p.z;if(dx*dx+dy*dy+dz*dz<4.4){BU.rf[i]=1;for(const s of [-.3,.3]){const c=Math.cos(s),q=Math.sin(s);bullet(BU.px[i],BU.py[i],BU.pz[i],BU.vx[i]*c-BU.vz[i]*q,BU.vy[i],BU.vx[i]*q+BU.vz[i]*c,{col:XMC.gr,dmg:BU.dmg[i],r:BU.r[i],life:BU.life[i],rf:1});}break;}}}
   for(const c of X.cols)if(!P.flying&&!P.onGround&&Math.hypot(P.pos.x-c.p.x,P.pos.z-c.p.z)<7){P.vel.y+=32*dt;if(P.vel.y<-8)P.vel.y=-8;}}
  if(X.law==='B'){edge.material.opacity=lerp(edge.material.opacity,.3+.06*Math.sin(t*5),dt*2);edgeTk-=dt;const d=Math.hypot(P.pos.x,P.pos.z);if(d>38&&edgeTk<=0&&!P.dead){edgeTk=.6;hurtPlayer(40,null,{unblockable:true,silent:true});dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'SUPERAQUECIMENTO','p');}for(let k=0;k<2;k++){const a=rnd(0,6.283),r=rnd(39,PLAT_R-3);emit(Math.cos(a)*r,PLAT_Y+.4,Math.sin(a)*r,0,rnd(2,6),0,Math.random()<.5?XMC.or:XMC.re,.7,.9);}}}
 // ---- dano: sub-integridade dos braços, barra térmica, vulnerabilidade ----
 B.useW=B.immW=-1;B.absorb=()=>X.inv>0;
 B.dmgMod=d=>X.vul>0?d*XM_CFG.thermal_overload_vuln:d;
 B.teslaRay=()=>false;
 B.onHit=(d,o,at)=>{if(X.win>0&&X.law==='B'&&X.mode==='f1'&&!o.dot){X.heat=Math.min(1,X.heat+(o.melee?.16:.06));if(X.heat>=1){X.heat=0;X.win=0;B.stunT=Math.max(B.stunT,XM_CFG.thermal_overload_stun);X.vul=XM_CFG.thermal_overload_stun;cancel();setState(B,'idle',.6);const p=muz('L');burst(p,COL.gold,60,16,.7,1);bolt(p,B.focus(new V3()),1.4);sfx('boom',.7);flash(.3,.4);toast('SOBRECARGA TÉRMICA<small>Braço esquerdo em curto · +25% de dano</small>',1.8);}}
  if(X.det&&!X.crit)for(const k of ['R','L']){const D=X.dr[k];if(D&&X.armOff[k]<=0&&at&&at.distanceTo(D.g.position)<4.2){X.armHp[k]-=d/(B.maxHp*XM_CFG.detached_arm_hp_ratio);if(X.armHp[k]<=0){X.armHp[k]=0;X.armOff[k]=XM_CFG.arm_disable_seconds;burst(D.g.position,COL.gold,60,16,.8,1.1);sfx('boom',.6);toast('BRAÇO '+(k==='R'?'DIREITO':'ESQUERDO')+' DESATIVADO<small>'+XM_CFG.arm_disable_seconds+' s</small>',1.6);}break;}}};
 B.chips=()=>{const c=[[X.mode==='f1'?'FASE 1':'FASE 2','#e2e8f0']];if(X.inv>0)c.push(['RUPTURA DE CONTENÇÃO','#f8fafc']);if(X.mode==='f1'&&X.law)c.push([X.law==='A'?'LEI CIANO/VERDE':'LEI LARANJA/VERMELHO',X.law==='A'?'#22d3ee':'#fb923c']);if(X.mode==='f1'&&X.heat>0)c.push(['CALOR '+Math.round(X.heat*100)+'%','#f97316']);if(X.vul>0)c.push(['CURTO +25%','#fbbf24']);
  if(X.mode==='f2'&&X.det)for(const k of ['R','L'])c.push([(k==='R'?'BRAÇO DIR ':'BRAÇO ESQ ')+(X.armOff[k]>0?'OFF '+X.armOff[k].toFixed(1)+'s':Math.round(X.armHp[k]*100)+'%'),k==='R'?'#06b6d4':'#f97316']);if(X.crit)c.push(['INTEGRIDADE CRÍTICA','#ef4444']);return c;};
 function cancel(){if(X.cur&&X.cur.kill)X.cur.kill();X.cur=null;X.dock=false;X.fx.slice().forEach(o=>o.kill());X.fx.length=0;X.pose=null;}
 const hudFx=s=>{const e=$('boss');if(e)e.style.filter=s;};
 function detach(on){X.det=on;if(on){X.armHp={R:1,L:1};X.armOff={R:0,L:0};xMakeDrones();}else xKillDrones();}
 function wingsOn(on){wings.visible=on;blades.forEach(b=>b.visible=on);coreG.visible=on;}
 function trans(){cancel();clearBullets();lawClear();X.mode='f2';X.inv=XM_CFG.transition_seconds;X.tr=.0001;B.stunT=0;X.heat=X.win=X.vul=0;sfx('servo');toast('RUPTURA DE CONTENÇÃO',1.6);setState(B,'idle',3);}
 function crit(){cancel();detach(false);lawClear();X.mode='f2';X.crit=true;X.seq=0;X.ringT=XM_CFG.passive_ring_interval;wingsOn(true);roar(B,true);sfx('stinger');toast('INTEGRIDADE CRÍTICA<small>LIMITADORES DESATIVADOS</small>',2.6);setState(B,'idle',.5);}
 B.phases=[{at:XM_CFG.phase_2_threshold,fn:trans},{at:XM_CFG.critical_threshold,fn(){if(X.inv>0)X.critQ=true;else crit();}},{at:XM_CFG.terminal_threshold,fn(){cancel();X.term=true;X.seq=0;setState(B,'idle',.3);toast('IGNIÇÃO TERMINAL',1.6);sfx('stinger');}}];
 const wipe=()=>{cancel();lawClear();detach(false);wingsOn(false);jets.forEach(j=>j.g.visible=false);trailL.forEach(l=>l.m.visible=false);fil.forEach(f=>f.m.visible=false);hudFx('');Object.assign(X,{crit:false,term:false,critQ:false,inv:0,tr:0,heat:0,win:0,vul:0,pulse:0,nAtk:0,seq:0,pose:null,mode:'f1'});};
 B.reset=()=>{const f=B.hp/B.maxHp;wipe();setState(B,'idle',2.2);B.hop=0;B.vel.set(0,0,0);B.xPitch=0;B.orb=null;B.pos.set(0,PLAT_Y+HOV,-24);if(f<=XM_CFG.phase_2_threshold+1e-6){X.mode='f2';wingsOn(true);if(f<=XM_CFG.critical_threshold+1e-6){X.crit=true;X.term=f<=XM_CFG.terminal_threshold+1e-6;}else detach(true);}};
 B.cleanup=()=>{const w=wings.visible;cancel();lawClear();X.inv=0;X.pose=null;hudFx('');jets.forEach(j=>j.g.visible=false);trailL.forEach(l=>l.m.visible=false);fil.forEach(f=>f.m.visible=false);X.wasW=w;};
 // ---- IA ----
 const start=k=>{X.cur=typeof k==='string'?ATK[k]():k;X.cur.t=0;X.pose=X.cur.pose;B.st=0;};
 B.ai=dt=>{B.vulWin=X.vul>0;B.critMode=X.crit;B.st+=dt;const hpk=B.hp/B.maxHp;X.win-=dt;X.vul-=dt;for(const k of ['R','L'])if(X.armOff[k]>0&&(X.armOff[k]-=dt)<=0)X.armHp[k]=1;
  for(const o of X.fx.slice())if(o.upd)o.upd(dt);lawTick(dt);
  if(X.pulse>0){X.pulse-=dt;if(X.pulse<=0&&X.mode==='f1')setLaw(X.lawN);}
  if(X.tr>0){const t=X.tr+=dt;X.inv=Math.max(0,XM_CFG.transition_seconds-t);X.pose=t<.8?null:'missiles';go(0,PLAT_Y+14,-6,30,dt,3);if(B.xp)B.xp.plates.forEach((p,i)=>{const k=easeO(clamp((t-.8)/.8,0,1));p.position.x=(i?1:-1)*(1.9+k*.7);p.rotation.y=(i?1:-1)*k*.8;});
   if(t>.8&&!X.t1){X.t1=1;wingsOn(true);blades.forEach(b=>b.visible=false);dfNova(B.focus(new V3()),XMC.wh,1,30,.7,.5,ballGeo);sfx('chime');sfx('boom',.5);}
   if(t>1.6&&!X.t2){X.t2=1;detach(true);blades.forEach(b=>b.visible=true);sfx('slash');sfx('servo');}
   if(t>=XM_CFG.transition_seconds){X.tr=0;X.t1=X.t2=0;X.inv=0;X.pose=null;setState(B,'idle',.8);toast('XM-99 ZENITH<small>FASE 2 · TRINDADE SINCRONIZADA</small>',2);if(X.critQ){X.critQ=false;crit();}}return;}
  const sp=X.crit?XM_CFG.critical.speed_mult:X.mode==='f2'?XM_CFG.phase_2.speed:XM_CFG.phase_1.speed,d=dt*sp;
  if(X.crit){hudFx('brightness('+(1+.7*Math.abs(Math.sin(B.t*9))).toFixed(2)+') saturate('+(1-.8*Math.abs(Math.sin(B.t*9))).toFixed(2)+')');if(Math.floor(B.t/1.1)!==X.alm){X.alm=Math.floor(B.t/1.1);tone('square',880,660,.22,.05);}X.ringT-=dt;if(X.ringT<=0){X.ringT=XM_CFG.passive_ring_interval;const f=B.focus(new V3()),a0=rnd(0,6);for(let k=0;k<XM_CFG.passive_ring_count;k++){const a=a0+k/XM_CFG.passive_ring_count*6.283,v=v3(Math.cos(a)*18,(P.pos.y+1.2-f.y)*.5,Math.sin(a)*18);bAdd(f,v,{col:XM_RB[k%6],dmg:60,r:.6});}}}
  if(X.term){const v=tmpA.set(-P.pos.x,0,-P.pos.z),L=v.length();if(L>8)P.vel.addScaledVector(v.normalize(),9*dt);}
  if(X.cur){X.cur.t+=d;const A=X.cur;if(A.upd(d,A.t)){if(X.cur===A)X.cur=null;X.pose=null;const cd=X.crit?XM_CFG.critical.interval:A.cd*(X.mode==='f2'?XM_CFG.phase_2.cooldown:XM_CFG.phase_1.cooldown)*.8;setState(B,'idle',cd);if(!X.crit&&X.mode==='f1'&&++X.nAtk%XM_CFG.spectrum_cycle_attacks===0)pulse();}
   const r=Math.hypot(B.pos.x,B.pos.z);if(r>70){B.pos.x*=70/r;B.pos.z*=70/r;}return;}
  B.cd-=d;
  if(B.orb===null)B.orb=Math.atan2(B.pos.x-P.pos.x,B.pos.z-P.pos.z);B.orb+=d*B.orbDir*.26;if(Math.random()<dt*.1)B.orbDir*=-1;const R=X.mode==='f2'?21:23;
  go(clamp(P.pos.x+Math.sin(B.orb)*R,-66,66),Math.min(PLAT_Y+30,Math.max(PLAT_Y+HOV,P.pos.y-2)),clamp(P.pos.z+Math.cos(B.orb)*R,-66,66),16*sp,dt,1.6);
  if(B.cd<=0&&X.pulse<=0){if(X.term){start(ATK.horizon(XM_CFG.terminal_laser_speed_mult));return;}if(X.crit){start(['bin','dash','orb'][X.seq++%3]);return;}
   if(X.mode==='f1'){const L=['bin','dash','orb'];if(X.law==='A')L.push('rail','rail');let k;do k=L[Math.random()*L.length|0];while(k===X.last);X.last=k;start(k);}
   else{const L=['cross','sing','tri','horizon'];let k;do k=L[Math.random()*L.length|0];while(k===X.last);X.last=k;start(k);}}};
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
  for(const key in X.dr){const D=X.dr[key],off=X.armOff[key]>0;if(!X.dead){const k=D.s;D.tgt.copy(f).addScaledVector(rt,k*(X.dock?3.2:9)).add(v3(0,X.dock?.6:off?-1:5.5+Math.sin(t*1.7+k)*.8,0));if(off)D.tgt.y-=3;D.g.position.lerp(D.tgt,Math.min(1,dt*5));const c=pChest(new V3());const q0=D.g.quaternion.clone();D.g.lookAt(c);if(off)D.g.rotateX(.7);D.g.quaternion.slerp(q0,.8);if(off&&Math.random()<.4)burst(D.g.position,COL.gold,2,6,.3,.5);}D.gl.material.opacity=off||X.off[key]?.05:.6+.3*Math.random();}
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
