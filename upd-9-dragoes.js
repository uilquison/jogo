'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 9 — base comum dos chefes + AETHELGARD e AETHELIS (20 px do roteiro = 1 unidade)
// =====================================================================
const RB_COL={go:C(2.8,2,.4),am:C(2.9,1.1,.25),cy:C(.3,2.4,2.6),wh:C(3,2.8,2.2),vi:C(1.7,.5,3),ma:C(2.8,.35,1.8)};
// cores fixas (os efeitos novos não passam pela paleta por matiz)
function rbMat(c,o){const p=BPAL.on;BPAL.on=null;const m=addMat(c,o);BPAL.on=p;return m;}
// ---- ferramentas por chefe: lista de efeitos que some com cancel() ----
function rbKit(B){const K={fx:[],cur:null,last:'',vw:0};B.K=K;
 K.add=o=>{K.fx.push(o);return o;};K.rm=o=>{const i=K.fx.indexOf(o);if(i>=0)K.fx.splice(i,1);};
 K.mesh=(geo,c,op,o)=>{const m=new THREE.Mesh(geo,rbMat(c,op));scene.add(m);const q=K.add(Object.assign({m,t:0},o));const k0=q.kill;q.kill=()=>{if(!q.m)return;uKill2(m);q.m=null;K.rm(q);if(k0)k0();};return q;};
 K.grp=(g,o)=>{scene.add(g);const q=K.add(Object.assign({g,t:0},o));q.kill=()=>{if(!q.g)return;uKill(g);q.g=null;K.rm(q);};return q;};
 K.beam=(c,w)=>{const L=new THREE.Mesh(beamGeo,rbMat(c,.7)),co=new THREE.Mesh(beamGeo,rbMat(RB_COL.wh,1));scene.add(L,co);const q=K.add({a:new V3(),b:new V3(),w});
  q.set=(a,b,tele)=>{q.a.copy(a);q.b.copy(b);const len=a.distanceTo(b),s=tele?.07:w*(.92+.16*Math.random());for(const m of [L,co]){m.position.copy(a);m.lookAt(b);}L.scale.set(s,s,len);L.material.opacity=tele?.3+.25*Math.sin(clock.elapsedTime*30):.75;co.visible=!tele;co.scale.set(w*.2,w*.2,len);};
  q.hit=d=>{if(!P.dead&&pointSegDist(pChest(tmpC),q.a,q.b)<w+.55)hurtPlayer(d,q.a);};q.kill=()=>{uKill2(L);uKill2(co);K.rm(q);};return q;};
 // anel no chão; gaps = [ângulos], com brechas douradas visíveis
 K.ring=(c,o)=>{o=Object.assign({r:2,v:22,max:44,dmg:80,col:RB_COL.cy,gaps:[],gw:.42,h:1.6},o);const g=new THREE.Group(),m=rbMat(o.col,.9),gm=rbMat(RB_COL.go,.8);const G=o.gaps.slice().sort((a,b)=>a-b),N=G.length;
  const arc=(a,L,mat,rr)=>{const t=new THREE.TorusGeometry(1,rr,5,Math.max(6,Math.round(L*14)),L);t.rotateX(-Math.PI/2);const q=new THREE.Mesh(t,mat);q.rotation.y=a;g.add(q);};
  if(!N)arc(0,6.2832,m,.02);else for(let i=0;i<N;i++){const a=G[i]+o.gw,b=G[(i+1)%N]-o.gw+(i===N-1?6.2832:0);arc(a,b-a,m,.02);arc(G[i]-o.gw,o.gw*2,gm,.006);}
  g.position.copy(c);const q=K.grp(g);let r=o.r,hit=false;q.upd=dt=>{r+=o.v*dt;g.scale.set(r,r*.6,r);m.opacity=.9*clamp((o.max-r)/8,0,1);gm.opacity=m.opacity*.8;
   const dx=P.pos.x-c.x,dz=P.pos.z-c.z,d=Math.hypot(dx,dz);if(!hit&&!P.dead&&Math.abs(d-r)<1.1){const gh=P.pos.y-c.y;let a=Math.atan2(-dz,dx);let free=gh>o.h||gh<-3;for(const x of G)if(Math.abs(wrapA(a-x))<o.gw+.03)free=true;if(!free){hit=true;hurtPlayer(o.dmg,c);}}
   if(r>=o.max)q.kill();};return q;};
 K.tick=dt=>{for(const o of K.fx.slice())if(o.upd){o.t=(o.t||0)+dt;o.upd(dt);}};
 K.cancel=()=>{if(K.cur&&K.cur.kill)K.cur.kill();K.cur=null;for(const o of K.fx.slice())o.kill();K.fx.length=0;};
 K.start=A=>{K.cur=A;A.t=0;A.f={};A.ev=(t,k,f)=>{if(A.t>=t&&!A.f[k]){A.f[k]=1;f();}};if(A.name)toast(A.name,.9);};
 K.end=cd=>{const A=K.cur;K.cur=null;K.vw=.9;setState(B,'idle',cd===undefined?A.cd:cd);};
 K.pick=L=>{let k,n=0;do k=L[Math.random()*L.length|0];while(k===K.last&&L.length>1&&n++<8);K.last=k;return k;};
 const pw=B.onHit;B.vwin=()=>B.stunT>0||K.vw>0;return K;}
const rbGY=p=>PLAT_Y;
const rbIn=(p,r)=>{const d=Math.hypot(p.x,p.z);if(d>r){p.x*=r/d;p.z*=r/d;}return p;};
const rbFlat=(from)=>{const v=v3(P.pos.x-from.x,0,P.pos.z-from.z);if(v.lengthSq()<.01)v.set(0,0,1);return v.normalize();};
const rbBell=(f,v)=>{tone('sine',f,f*.99,1.6,v||.16,AU.rev);tone('sine',f*2.76,f*2.7,.9,(v||.16)*.4,AU.rev);};
const rbClang=()=>{tone('square',740,180,.18,.1);tone('triangle',1480,900,.5,.12,AU.rev);noise(.12,.3,'highpass',3200);};
// dissolução de baixo para cima por plano de corte
function rbCut(B,col,geo,o){o=o||{};const cut=new THREE.Plane(v3(0,1,0),0),mats=new Set(),lc=renderer.localClippingEnabled;let on=false;
 return {set(k){if(!on){on=true;renderer.localClippingEnabled=true;B.g.traverse(q=>{if(q.isMesh&&q.material)mats.add(q.material);});mats.forEach(m=>{m.clippingPlanes=[cut];m.needsUpdate=true;});}
   const y0=o.y0===undefined?PLAT_Y-1:o.y0,h=y0+k*(o.h||16);cut.constant=-h;const c=B.focus(new V3());for(let q=0;q<(o.n||2);q++)dfDebris(v3(c.x+rnd(-1,1)*(o.w||5),h,c.z+rnd(-1,1)*(o.w||5)),2,col[Math.random()*col.length|0],{geo,speed:2.5,grav:-4,s0:.07,s1:.24,life:1.6});
   for(let q=0;q<3;q++)emit(c.x+rnd(-1,1)*(o.w||5),h,c.z+rnd(-1,1)*(o.w||5),rnd(-.6,.6),rnd(2,5),rnd(-.6,.6),col[q%col.length],.45,1.6,-1);},
  end(){mats.forEach(m=>{m.clippingPlanes=null;m.needsUpdate=true;});renderer.localClippingEnabled=lc;}};}
// remove de verdade as malhas procedurais (modelo .glb ativo)
function rbPurge(list){for(const o of list){if(!o)continue;if(o.parent)o.parent.remove(o);o.traverse(q=>{if(q.isMesh&&q.geometry&&!q.isSkinnedMesh)q.geometry.dispose();});}}
const rbSpoils=(x,z)=>{const p=v3(x,PLAT_Y+.4,z);dfColumn(p,C(2.8,2.2,.6),1.2,30,3);burst(p.clone().add(v3(0,1,0)),COL.gold,60,9,.8,1.2);sfx('chime');};
// chip "FASE 1" (a barra só mostra a fase a partir da 2)
const rbPh=B=>[B.phase>1?'FASE 2':'FASE 1','#e2e8f0'];
// empurrão sem dano
function rbPush(from,f){const v=v3(P.pos.x-from.x,0,P.pos.z-from.z);if(v.lengthSq()<.1)v.set(0,0,1);v.normalize();P.vel.addScaledVector(v,f);P.vel.y=Math.max(P.vel.y,5);}

// =====================================================================
//  I · AETHELGARD
// =====================================================================
const AG_CFG={phase2:.5,emergency:.2,dash:{tele:.8,rw1:.7,rw2:.5},hands:{track:1.1,lock:.4,fire:.3,p1:2,p2:3},gears:{n:4,tele:.8},tail:{tele:.7},boost:1.15,death:2.8};
DFG.sand=new THREE.TetrahedronGeometry(.6,0);
function agProc(B){ // dragão mecânico de reserva: mesmos ossos do .glb, então anda/voa com a mesma animação
 const go=new THREE.MeshStandardMaterial({color:0xd97706,metalness:.92,roughness:.34,emissive:0x2a1500,emissiveIntensity:1,flatShading:true}),go2=new THREE.MeshStandardMaterial({color:0xfbbf24,metalness:.9,roughness:.26,emissive:0x3a2600,emissiveIntensity:1,flatShading:true}),br=new THREE.MeshStandardMaterial({color:0x451a03,metalness:.8,roughness:.5,emissive:0x120600,emissiveIntensity:1}),face=new THREE.MeshStandardMaterial({color:0xfbbf24,emissive:0xf59e0b,emissiveIntensity:1.5,side:THREE.DoubleSide,roughness:.4}),mb=new THREE.MeshStandardMaterial({color:0x92400e,metalness:.5,roughness:.5,transparent:true,opacity:.8,side:THREE.DoubleSide,emissive:0x451a03,emissiveIntensity:.8});
 B.mats=[go,go2,br,face];const G={};['torso','head','wingL','wingR','tail','armL','armR','legL','legR'].forEach(n=>G[n]=new THREE.Group());const root=new THREE.Group(),tilt=new THREE.Group();root.add(tilt);tilt.add(G.torso);B.g.add(root);['head','wingL','wingR','tail','armL','armR','legL','legR'].forEach(n=>G.torso.add(G[n]));G.wingL.rotation.order=G.wingR.rotation.order='YXZ';
 const bx=(g,w,h,d,m,x,y,z,rx,ry,rz)=>{const q=meshR(new THREE.BoxGeometry(w,h,d),m,x||0,y||0,z||0,rx||0,ry||0,rz||0);g.add(q);return q;};
 const dial=(r)=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.CircleGeometry(r,32),face),new THREE.Mesh(new THREE.TorusGeometry(r,r*.11,6,32),br));for(let k=0;k<12;k++){const a=k*.5236;g.add(meshR(new THREE.BoxGeometry(r*.06,r*.2,.06),br,Math.cos(a)*r*.8,Math.sin(a)*r*.8,.04,0,0,a-1.571));}const hs=[[.1,.55],[.07,.85]].map(([w,l])=>{const h=new THREE.Group();h.position.z=.08;h.add(mesh(new THREE.BoxGeometry(r*w,r*l,.06),br,0,r*l/2,0));g.add(h);return h;});return {g,hs};};
 const T=G.torso;for(let k=0;k<5;k++){const r=2.6-Math.abs(k-2.6)*.45;T.add(meshR(new THREE.CylinderGeometry(r,r*.92,2.1,8),k%2?go:go2,0,2.6-k*1.9,-.1*k,.12,0,0));T.add(meshR(new THREE.TorusGeometry(r*.94,.2,5,16),br,0,1.6-k*1.9,-.1*k,Math.PI/2,0,0));}
 for(const s of [-1,1])for(let k=0;k<3;k++)bx(T,1.7,2.1,.5,k%2?go:go2,s*1.2,1.6-k*2.1,2.1-k*.25,.15,s*.5,s*.2);
 const cd=dial(1.6);cd.g.name='chest_clock';cd.g.position.set(0,0,2.75);T.add(cd.g);
 const H=G.head;H.position.set(0,4,.6);H.add(mesh(new THREE.SphereGeometry(.9,8,6),br,0,0,0));for(let k=0;k<3;k++)H.add(mesh(new THREE.CylinderGeometry(1-k*.1,1.15-k*.1,1.2,7),k%2?go:go2,0,.7+k*1.05,k*.25));
 bx(H,1.9,1.5,2.2,go2,0,3.9,1.3);bx(H,1.3,.8,2.4,go,0,3.75,3.1);B.jaw2=bx(H,1.1,.45,2.2,br,0,3.15,2.9);for(const s of [-1,1]){H.add(meshR(new THREE.ConeGeometry(.28,2.8,5),go,s*.75,5,.2,-.9,0,s*.35));bx(H,.2,.22,.4,new THREE.MeshBasicMaterial({color:C(3,1.8,.4)}),s*.86,4.15,2.1);}
 for(const s of [1,-1]){const W=s>0?G.wingL:G.wingR;W.position.set(s*2.4,1.4,-.6);W.name=s>0?'wing_clock_L':'wing_clock_R';const A=[v3(0,0,0),v3(s*5,3.4,-.6),v3(s*11.5,2.2,-1)];W.add(new THREE.Mesh(limb(A[0],A[1],.45,.32,7),go2),new THREE.Mesh(limb(A[1],A[2],.32,.1,7),go),mesh(new THREE.SphereGeometry(.5,8,6),br,A[1].x,A[1].y,A[1].z));
  const tips=[v3(s*11.5,2.2,-1),v3(s*10,-2.2,-1.2),v3(s*7,-4,-1.2),v3(s*3.4,-4.2,-1),v3(0,-2.4,-.6)],pa=[];for(let k=0;k<4;k++){pa.push(...A[1].toArray(),...tips[k].toArray(),...tips[k+1].toArray());W.add(new THREE.Mesh(limb(A[1],tips[k+1],.16,.06,5),br));}pa.push(...A[0].toArray(),...A[1].toArray(),...tips[4].toArray());const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.Float32BufferAttribute(pa,3));mg.computeVertexNormals();W.add(new THREE.Mesh(mg,mb));
  const d=dial(1.25);d.g.position.set(s*5.2,.1,-.7);W.add(d.g);(B.wdial=B.wdial||[]).push(d);}
 const TL=G.tail;TL.position.set(0,-6,-1);TL.name='tail_segments';let n=TL;for(let k=0;k<6;k++){const r=1.15-k*.15;n.add(meshR(new THREE.CylinderGeometry(r*.8,r,1.7,7),k%2?go:go2,0,-.6,-.6,.8,0,0),mesh(new THREE.SphereGeometry(r*.75,8,6),br,0,0,0));const q=new THREE.Group();q.position.set(0,-1.1,-1.15);q.rotation.x=.16;n.add(q);n=q;}
 const cps=new THREE.Group();n.add(cps);cps.add(new THREE.Mesh(new THREE.TorusGeometry(1,.14,6,28),go2));for(let k=0;k<4;k++)cps.add(meshR(new THREE.ConeGeometry(.2,1.5,4),face,Math.sin(k*1.571)*1.1,Math.cos(k*1.571)*1.1,0,0,0,-k*1.571));B.compass=cps;
 for(const [k,s,y,z] of [['armL',1,-.4,1.4],['armR',-1,-.4,1.4],['legL',1,-5.4,0],['legR',-1,-5.4,0]]){const g=G[k];const leg=y<-2;g.position.set(s*(leg?1.9:2),y,z);const L=leg?2.6:1.9;g.add(mesh(new THREE.SphereGeometry(.65,8,6),br,0,0,0),meshR(new THREE.CylinderGeometry(.75,.5,L,7),go2,0,-L/2,leg?.3:.6,leg?-.25:-.5,0,0),meshR(new THREE.CylinderGeometry(.5,.36,L,7),go,0,-L*1.35,leg?.2:1.2,leg?.25:-.2,0,0));for(let q=-1;q<=1;q++)g.add(meshR(new THREE.ConeGeometry(.15,1,4),br,q*.3,-L*1.9,leg?.7:1.7,2.2,0,0));}
 const A=(par,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);par.add(o);return o;};const mouth=A(H,0,3.5,4.2),chest=A(T,0,0,1),belly=A(T,0,-4.5,0),tm=A(TL,0,-2,-2.2),tip=A(n,0,0,0);
 B.segs.forEach(s=>{s.m.visible=false;});B.sph.length=0;[[mouth,2.6],[chest,4.2],[belly,3.4],[tm,2.2],[tip,1.8]].forEach(([o,r])=>B.sph.push({p:new V3(),r,o}));B.focus=o=>o.copy(B.sph[0].p).lerp(B.sph[1].p,.5);
 B.dragon={root,tilt,G,mouth,yaw:0,tl:.7,bank:0,ph:0};B.agp={hs:cd.hs,clock:cd.g,tip};}
MAKERS[0]=(mk=>function(){const B=mk(),K=rbKit(B),anim0=B.anim,head=B.segs[0],F0=12.2;let anc=null,ready=false,pose='',ap=0,tw=0,hs=1,crack=0,wOpen=0,fold=0;const oldWing=B.wings;
 B.rework='ag';Object.assign(K,{emer:false});B.phase=1;
 // pontos dinâmicos de ataque
 const pt=k=>{const D=B.dragon;if(!D)return head.p.clone();const o=D.pts||(D.pts=mkPts(D));return o[k].getWorldPosition(new V3());};
 function mkPts(D){const A=(par,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);par.add(o);return o;};return B.agp?{chest:B.agp.clock,wR:A(D.G.wingR,-6,0,-.5),wL:A(D.G.wingL,6,0,-.5),tip:B.agp.tip}:{chest:B.sph[1].o,wR:A(D.G.wingR,-6,0,0),wL:A(D.G.wingL,6,0,0),tip:B.sph[4].o};}
 // relógio de combate projetado no peito (só VFX, nasce de chest_clock_origin)
 const ck=new THREE.Group();ck.visible=false;scene.add(ck);const ckM=rbMat(RB_COL.go,.6);ck.add(new THREE.Mesh(new THREE.RingGeometry(1.35,1.5,40),ckM));for(let k=0;k<12;k++){const a=k*.5236;ck.add(meshR(new THREE.PlaneGeometry(.08,.3),ckM,Math.cos(a)*1.15,Math.sin(a)*1.15,0,0,0,a-1.571));}const hnd=[.75,1.15].map(l=>{const h=new THREE.Group();h.add(mesh(new THREE.PlaneGeometry(.11,l),ckM,0,l/2,.02));ck.add(h);return h;});
 function build(){if(ready)return;if(!B.dragon&&!window.DRAGON_MODEL)agProc(B);if(!B.dragon)return;ready=true;if(!B.agp)rbPurge(B.segs.map(s=>s.m));else{rbPurge(B.segs.map(s=>s.m));}B.clockG=B.agp?B.agp.clock:B.sph[1].o;}
 const spawnGear=(p,s)=>{const g=uGear(s||1.2,12,UM.gold);g.traverse(o=>{o.userData.keepMat=1;});g.position.copy(p);return g;};
 const floorM=()=>PLAT_Y+F0;
 const anchor=()=>{if(anc)anc.kill();const g=new THREE.Group(),m=rbMat(RB_COL.go,.28);g.add(mesh(new THREE.ConeGeometry(2.4,9,6),m,0,-6,0),mesh(new THREE.SphereGeometry(1.5,12,8),m,0,0,0),meshR(new THREE.PlaneGeometry(16,5),m,0,-4,-.5,0,0,0));const r=new THREE.Mesh(new THREE.TorusGeometry(2.6,.08,5,40),rbMat(RB_COL.go,.9));r.position.y=-5;g.add(r);g.position.copy(head.p);g.rotation.y=B.dragon?B.dragon.yaw:0;anc=K.grp(g);anc.p=head.p.clone();const a=anc;anc.upd=()=>{m.opacity=.22+.12*Math.sin(a.t*8);r.rotation.z-=.03;};const k0=anc.kill;anc.kill=()=>{k0();if(anc===a)anc=null;};tone('square',1800,1800,.04,.07);setTimeout(()=>tone('square',1300,1300,.04,.07),180);return anc;};
 const hitBody=d=>{if(P.dead)return false;const c=pChest(tmpC);for(const s of B.sph)if(s.p.distanceTo(c)<s.r+.8){hurtPlayer(d,s.p);return true;}return false;};
 const p2=()=>B.phase>1;
 const ATK={
  dash(){const A={name:'INVESTIDA DE PÊNDULO',cd:1.3};let to=null,from=null,h=0,hb=0;const dur=p2()?.6:.8,wait=p2()?AG_CFG.dash.rw2:AG_CFG.dash.rw1;
   A.upd=(dt,t)=>{if(t<AG_CFG.dash.tele){A.ev(0,'a',()=>{anchor();sfx('tick');});A.ev(.35,'b',()=>sfx('whoosh',.6));pose='wind';const tg=tmpD.copy(head.p);tg.y=Math.max(PLAT_Y+3.2,P.pos.y+2);head.p.y=lerp(head.p.y,tg.y,Math.min(1,dt*3));return;}
    const q=t-AG_CFG.dash.tele;if(!to){from=head.p.clone();const v=rbFlat(from),D=Math.hypot(P.pos.x-from.x,P.pos.z-from.z)+20;to=rbIn(v3(from.x+v.x*D,Math.max(PLAT_Y+2.6,Math.min(P.pos.y+1.6,PLAT_Y+16)),from.z+v.z*D),64);sfx('roar',1.2);sfx('whoosh',1);}
    if(q<dur){pose='dash';const k=easeI(q/dur);const o=head.p.clone();head.p.lerpVectors(from,to,k);B.hv.subVectors(head.p,o).divideScalar(Math.max(dt,1e-3));if(!h&&hitBody(120))h=1;return;}
    if(q<dur+wait){pose='rest';B.hv.set(0,0,0);K.vw=.2;A.ev(AG_CFG.dash.tele+dur+wait-.25,'c',()=>{for(let k=0;k<4;k++)tone('square',2200-k*260,2200-k*260,.03,.05,0,AU.ctx?AU.ctx.currentTime+k*.06:0);});hs=-9;return;}
    const u=(q-dur-wait)/.45;pose='rewind';hs=-16;const b=anc?anc.p:from,o=head.p.clone();head.p.lerpVectors(to,b,easeO(clamp(u,0,1)));B.hv.subVectors(o,head.p).divideScalar(Math.max(dt,1e-3));
    for(let k=0;k<5;k++){const c=pt('chest');emit(c.x+rnd(-4,4),c.y+rnd(-3,3),c.z+rnd(-4,4),B.hv.x*.2,rnd(-1,1),B.hv.z*.2,k%2?RB_COL.go:RB_COL.wh,.6,.5);}
    if(!hb&&hitBody(110))hb=1;if(u>=1){if(anc)anc.kill();B.hv.set(0,0,0);hs=1;rbClang();const L=K.beam(RB_COL.go,.15);L.set(to,head.p);L.upd=()=>{if(L.t>.25)L.kill();};shake=Math.max(shake,.4);return true;}};return A;},
  hands(){const A={name:'PONTEIROS DA HORA',cd:1.4},n=p2()?AG_CFG.hands.p2:AG_CFG.hands.p1,S=AG_CFG.hands,bs=[];for(let k=0;k<n;k++)bs.push(K.beam(k===2?RB_COL.am:RB_COL.go,.85));const tg=P.pos.clone();let a0=null,cp=null;
   A.kill=()=>bs.splice(0).forEach(b=>b.kill());
   A.upd=(dt,t)=>{pose='face';hs=t<S.track?6:0;const c=pt('chest');if(t<S.track){tg.lerp(pChest(tmpB),Math.min(1,dt*7));}else if(!cp){cp=c.clone();rbClang();}
    const o=cp||c,v=tmpA.subVectors(tg,o).normalize(),base=v.clone(),sp=(t<S.track?.75-(t/S.track)*.5:.25);const D=110;
    bs.forEach((b,i)=>{const off=n===2?(i?1:0)*(A.sd||(A.sd=Math.random()<.5?1:-1))*(t<S.track?sp+.25:.5):(i-1)*(t<S.track?sp:.32);const d=base.clone().applyAxisAngle(UP,off+(t<S.track?Math.sin(t*3+i)*.08:0));b.dir=t<S.track||!b.dir?d:b.lk||(b.lk=d);b.set(o,o.clone().addScaledVector(b.dir,D),t<S.track+S.lock);});
    const q=t-S.track-S.lock;if(q>=0){A.ev(S.track+S.lock,'f',()=>{sfx('zap');sfx('boom',.5);shake=Math.max(shake,.5);});bs.forEach(b=>b.hit(130));}
    if(q>S.fire){A.kill();hs=1;return true;}};return A;},
  gears(){const A={name:'BARREIRA DE ENGRENAGENS',cd:1.3};const L=[];let c=null;A.kill=()=>L.splice(0).forEach(o=>o.kill());
   A.upd=(dt,t)=>{pose='wings';if(!L.length)for(let k=0;k<AG_CFG.gears.n;k++){const g=spawnGear(pt(k%2?'wL':'wR'),1.9);const o=K.grp(g);o.hit=0;L.push(o);}const ct=c||(c=v3(head.p.x,0,head.p.z));const q=Math.max(0,t-AG_CFG.gears.tele),r=t<AG_CFG.gears.tele?lerp(2,8,easeO(t/AG_CFG.gears.tele)):8+q*9.5,y=Math.max(PLAT_Y+2,P.pos.y*.0+PLAT_Y+2);
    A.ev(.1,'a',()=>{sfx('servo');rbClang();});A.y=A.y===undefined?pt('chest').y:lerp(A.y,q>0?clamp(P.pos.y+1.2,PLAT_Y+1.8,PLAT_Y+22):pt('chest').y,Math.min(1,dt*1.6));
    L.forEach((o,k)=>{if(!o.g)return;const a=k*1.571+t*1.15;o.g.position.set(ct.x+Math.sin(a)*r,A.y,ct.z+Math.cos(a)*r);o.g.rotation.set(Math.PI/2,0,t*6);const s=Math.min(1,t*2);o.g.scale.setScalar(s);o.hit-=dt;if(q>0&&o.hit<=0&&!P.dead&&pChest(tmpC).distanceTo(o.g.position)<2.6){o.hit=.8;hurtPlayer(95,o.g.position);}});
    if(q>3.8){L.forEach(o=>o.g&&burst(o.g.position,COL.gold,14,8,.4,.7));A.kill();return true;}};return A;},
  tail(){const A={name:'GOLPE DE CAUDA ESTELAR',cd:1.1};A.upd=(dt,t)=>{pose='tail';tw=t<AG_CFG.tail.tele?-easeO(t/AG_CFG.tail.tele):1;const c=pt('tip');if(t<AG_CFG.tail.tele)emit(c.x,c.y,c.z,rnd(-2,2),rnd(1,3),rnd(-2,2),RB_COL.go,.8,.4);
    A.ev(AG_CFG.tail.tele,'h',()=>{const y=PLAT_Y,f=v3(c.x-head.p.x,0,c.z-head.p.z).normalize(),p=v3(c.x,y,c.z);K.ring(p,{r:1,v:20,max:16,dmg:110,col:RB_COL.go,h:1.4});sfx('heavy');sfx('boom',.6);shake=Math.max(shake,.7);burst(p,COL.gold,40,12,.6,1);});if(t>1.3){tw=0;return true;}};return A;}};
 // transição e contingência
 function trans(){K.cancel();clearBullets();K.tr=.001;B.stunT=0;setState(B,'idle',2);}
 function emergency(){if(K.emer)return;K.emer=true;K.cancel();setState(B,'idle',1);rbBell(520,.25);setTimeout(()=>rbBell(520,.25),260);const f=head.p.clone();const L=K.beam(RB_COL.go,.5);head.p.set(0,floorM(),-4);B.hv.set(0,0,0);L.set(f,head.p);L.upd=()=>{L.set(f,head.p);if(L.t>.6)L.kill();};flash(.3,.4);
  K.ring(v3(0,PLAT_Y,-4),{r:2,v:26,max:60,dmg:120,col:RB_COL.go,h:1.5});sfx('boom',1);shake=1.2;B.speedMul=AG_CFG.boost;toast('CONTINGÊNCIA DE EMERGÊNCIA<small>pule a onda · ritmo +15%</small>',2);}
 B.phases=[{at:AG_CFG.phase2,fn:trans},{at:AG_CFG.emergency,fn(){B.phase=2;if(K.tr)K.emQ=1;else emergency();}}];
 B.absorb=()=>!!K.tr;
 const chip0=B.chips;B.chips=()=>{const c=[[B.phase>1?'FASE 2':'FASE 1','#e2e8f0']];if(K.tr)c.push(['PROTOCOLO DE CONTINGÊNCIA','#fbbf24']);if(K.emer)c.push(['EMERGÊNCIA · +15%','#f97316']);return c;};
 B.reset=()=>{K.cancel();K.tr=0;K.emQ=0;anc=null;clearTrails();B.speedMul=B.hp<=B.maxHp*AG_CFG.emergency+1?AG_CFG.boost:1;K.emer=B.hp<=B.maxHp*AG_CFG.emergency+1;crack=B.hp<=B.maxHp*.5+1?1:0;tw=0;hs=1;pose='';head.p.set(0,floorM()+2,-34);B.hv.set(0,0,0);setState(B,'idle',2.2);};
 B.cleanup=()=>{K.cancel();K.tr=0;anc=null;clearTrails();B.speedMul=1;ck.visible=false;};
 B.ai=dt=>{B.st+=dt;K.vw-=dt;K.tick(dt);pose='';
  if(K.tr){const t=K.tr+=dt;pose='wings';steer(head.p,B.hv,tmpD.set(0,floorM(),-6),40,4,dt);hs=12;if(t>.6&&!crack){crack=1;noise(.25,.4,'highpass',4200);burst(pt('chest'),RB_COL.am,40,10,.5,.8);}
   if(t>1&&!K.t1){K.t1=1;rbBell(330,.3);const c=pt('chest');ringFx(c,RB_COL.am,40,.8,false);ringFx(c,RB_COL.go,30,.6,true);rbPush(head.p,16);toast('PROTOCOLO DE CONTINGÊNCIA ATIVADO<small>FASE 2</small>',2);}
   if(t>=1.4){K.tr=0;K.t1=0;hs=1;setState(B,'idle',.8);if(K.emQ){K.emQ=0;emergency();}}return;}
  if(K.cur){const A=K.cur;A.t+=dt;if(A.upd(dt,A.t)&&K.cur===A)K.end();return;}
  hs=lerp(hs,p2()?3:1,Math.min(1,dt*3));B.cd-=dt;B.ang+=dt*(p2()?.4:.3);const R=26+Math.sin(B.t*.5)*5;steer(head.p,B.hv,tmpD.set(Math.sin(B.ang)*R,floorM()+1+Math.sin(B.t*.9)*1.6,Math.cos(B.ang)*R),p2()?22:18,2,dt);
  if(B.cd<=0){const D=B.dragon,dx=P.pos.x-B.sph[1].p.x,dz=P.pos.z-B.sph[1].p.z,d=Math.hypot(dx,dz),back=D&&Math.cos(Math.atan2(dx,dz)-D.yaw)<-.2&&d<12;K.start(ATK[back?'tail':K.pick(['dash','hands','gears'])]());}};
 B.anim=(dt,bdt)=>{build();const s=B.state,st=B.st;
  if(pose==='dash'||pose==='rewind'){B.state='dive';B.st=2;}else if(pose){B.state='timestop';}
  try{anim0(dt,bdt);}finally{B.state=s;B.st=st;}
  const D=B.dragon;if(!D)return;const G=D.G,k=Math.min(1,dt*6);ap=lerp(ap,pose==='wings'||pose==='wind'?1:0,k);wOpen=ap;
  if(pose==='wind'){G.wingL.rotation.y+=.55*ap;G.wingR.rotation.y-=.55*ap;D.tilt.rotation.x+=.25*ap;}else if(ap>.02){G.wingL.rotation.y=lerp(G.wingL.rotation.y,.18,ap);G.wingR.rotation.y=lerp(G.wingR.rotation.y,-.18,ap);}
  if(tw)G.tail.rotation.x+=tw<0?tw*1.1:.55;if(fold>0){G.wingL.rotation.y=lerp(G.wingL.rotation.y,-1.25,fold);G.wingR.rotation.y=lerp(G.wingR.rotation.y,1.25,fold);G.head.rotation.x=lerp(G.head.rotation.x,.75,fold);}
  if(ap>.02||fold>0||tw||pose==='wind'){D.root.updateMatrixWorld(true);for(const q of B.sph)q.o.getWorldPosition(q.p);}
  // relógio
  const vis=B.g.visible&&!K.dead;ck.visible=vis&&!!ready;if(vis){const c=pt('chest');const f=tmpA.subVectors(camera.position,c).normalize();ck.position.copy(c).addScaledVector(f,B.agp?1.4:3.4);ck.lookAt(camera.position);ckM.color.copy(crack?RB_COL.am:RB_COL.go);ckM.opacity=(B.agp?.3:.5)*(K.cur||K.tr?1.4:.75);ck.scale.setScalar(B.agp?1:1.15);}
  hnd[0].rotation.z-=dt*hs*.5;hnd[1].rotation.z-=dt*hs*2.2;if(B.agp){B.agp.hs[0].rotation.z-=dt*hs*.5;B.agp.hs[1].rotation.z-=dt*hs*2.2;B.wdial.forEach(d=>{d.hs[0].rotation.z-=dt*hs*.5*(crack?2:1);d.hs[1].rotation.z-=dt*hs*1.8*(crack?2:1);});B.compass.rotation.z+=dt*.6;if(crack)B.mats[3].color.setHex(0xea580c);else B.mats[3].color.setHex(0xfbbf24);}
 };
 B.detail=(k,t,O,L)=>{L.copy(pt('chest'));const y=B.dragon?B.dragon.yaw:0;O.copy(L).add(tmpA.set(Math.sin(y)*(9-k*2),1,Math.cos(y)*(9-k*2)));};
 B.dieAnim=()=>{};
 B.arrival=()=>{B.reset();B.phase=1;crack=0;fold=0;K.dead=0;K.emer=false;B.speedMul=1;const p0=v3(0,PLAT_Y+80,-70),p1=v3(0,floorM(),-18);head.p.copy(p0);const o=new V3();
  return {blendIn:0,blendOut:.6,upd(dt,t){o.copy(head.p);head.p.lerpVectors(p0,p1,easeO(clamp(t/1.2,0,1)));B.hv.subVectors(head.p,o).divideScalar(Math.max(dt,1e-3));if(t>=1.2)B.hv.set(0,0,0);hs=t<1.2?.5:t<2.15?22:0;pose=t>2.2?'wings':'';},onEnd(){pose='';hs=1;},shots:[
   {d:1.2,fov:54,on(){fadeTo(0,.3);sfx('whoosh',1.2);for(let k=0;k<6;k++)setTimeout(()=>sfx('servo'),k*170);},cam:camDolly(v3(24,PLAT_Y+3,18),v3(19,PLAT_Y+4,12),v3(0,PLAT_Y+36,-34),v3(0,PLAT_Y+7,-18))},
   {d:1,fov:34,on(){sfx('heavy');sfx('boom',.7);shake=1;shockRing(v3(0,PLAT_Y,-18),30,32,0,RB_COL.go);},ev:[[.3,()=>burst(pt('wR'),COL.gold,24,6,.5,.8)],[.5,()=>burst(pt('wL'),COL.gold,24,6,.5,.8)],[.95,()=>{rbClang();flash(.15,.3);}]],cam:(k,t,O,L)=>B.detail(k,t,O,L)},
   {d:.8,fov:56,on(){sfx('roar',.7);shake=.8;cineCard(B.no,B.name,B.title);const c=pt('chest');ringFx(c,RB_COL.go,30,.8,true);},off(){cineCard(null);},cam:(k,t,O,L)=>{B.focus(L);O.set(-6,PLAT_Y+3,14+k*3);}}]};};
 B.agDeath=()=>{let T=0,c0=null;const once={},at=(t,f)=>{if(T>=t&&!once[t]){once[t]=1;f();}};const cut=rbCut(B,[RB_COL.go,RB_COL.am],'gear',{h:26,w:6,n:2});K.dead=1;ck.visible=false;
  const tick=dt=>{T+=dt;if(!c0){c0=head.p.clone();B.hv.set(0,0,0);}B.hv.set(0,0,0);pose='';hs=T<.8?-60:0;
   at(.01,()=>{K.cancel();clearBullets();for(let k=0;k<10;k++)tone('square',1800-k*120,900-k*60,.06,.05,0,AU.ctx?AU.ctx.currentTime+k*.07:0);sfx('tick');});
   if(T<.8){const c=pt('chest');for(let k=0;k<3;k++)emit(c.x,c.y,c.z,rnd(-9,9),rnd(-3,9),rnd(-9,9),RB_COL.go,.6,.6,8);}
   at(.75,()=>{const c=pt('chest');if(B.agp)B.agp.hs.forEach(h=>h.visible=false);dfDebris(c,26,RB_COL.go,{geo:'gear',speed:20,grav:14,s0:.2,s1:.7});burst(c,COL.gold,70,18,.8,1.1);flash(.3,.4);tone('triangle',2600,200,.7,.2);});
   if(T>.8){const k=easeI(clamp((T-.8)/.75,0,1));fold=Math.min(1,(T-.8)/.8);head.p.set(lerp(c0.x,0,k),lerp(c0.y,floorM()-2.5,k),lerp(c0.z,-8,k));}
   at(1.55,()=>{sfx('heavy');sfx('boom',.8);shake=1.1;shockRing(v3(0,PLAT_Y,-8),24,28,0,RB_COL.go);});
   if(T>=1.8)cut.set(clamp((T-1.8)/.95,0,1));at(AG_CFG.death-.05,()=>{B.g.visible=false;rbSpoils(0,-4);});};
  const end=()=>{cut.end();fold=0;K.dead=0;if(B.agp)B.agp.hs.forEach(h=>h.visible=true);};const L=(o)=>B.focus(o);
  return {col:C(2.8,2.2,.9),shots:[{d:.8,fov:34,upd:tick,cam:(k,t,O,Lk)=>B.detail(k*.6,t,O,Lk)},{d:1,fov:50,upd:tick,cam:(k,t,O,Lk)=>{L(Lk);O.set(16,PLAT_Y+5,Lk.z+18);}},{d:1,fov:46,upd:tick,cam:(k,t,O,Lk)=>{Lk.set(0,PLAT_Y+7,-10);O.set(8-k*2,PLAT_Y+5,16-k*2);},off(){tick(.2);}}],end};};
 return B;})(MAKERS[0]);
DEATH.aethelgard=B=>B.agDeath();

// =====================================================================
//  IV · AETHELIS
// =====================================================================
const AE_CFG={phase2:.5,stun:1.4,mult:1.2,pil:{hits:3,cd:18},rings:{n:3,iv:.6,gaps:2},death:3};
function aeProc(B){ // dragão celestial ouro/turquesa; frente em -X dentro do host, como o .glb
 const go=new THREE.MeshStandardMaterial({color:0xeab308,metalness:.88,roughness:.26,emissive:0x2a1d00,emissiveIntensity:1,flatShading:true}),go2=new THREE.MeshStandardMaterial({color:0xfde047,metalness:.8,roughness:.24,emissive:0x332400,emissiveIntensity:1,flatShading:true}),tq=new THREE.MeshStandardMaterial({color:0x0d9488,metalness:.3,roughness:.35,emissive:0x0d9488,emissiveIntensity:.6}),mb=new THREE.MeshStandardMaterial({color:0x2dd4bf,transparent:true,opacity:.5,side:THREE.DoubleSide,emissive:0x0d9488,emissiveIntensity:.8,roughness:.3,depthWrite:false}),gem=()=>new THREE.MeshStandardMaterial({color:0x2dd4bf,emissive:0x2dd4bf,emissiveIntensity:1.6,roughness:.1,metalness:.1});
 const root=B.root;root.children.slice().forEach(c=>{c.visible=false;});const host=new THREE.Group();host.rotation.y=Math.PI/2;root.add(host);const G={};['torso','head','wingL','wingR','tail'].forEach(n=>G[n]=new THREE.Group());host.add(G.torso);['head','wingL','wingR','tail'].forEach(n=>G.torso.add(G[n]));
 const X=(g,geo,m,x,y,z,rx,ry,rz)=>{const q=meshR(geo,m,x,y,z,rx||0,ry||0,rz||0);g.add(q);return q;};const gems=[],mk=(g,x,y,z,s,n)=>{const q=X(g,new THREE.OctahedronGeometry(s,0),gem(),x,y,z);q.scale.y=1.6;q.name=n;gems.push(q);return q;};
 const T=G.torso;T.position.y=.2;[[-1.9,.9,1],[-.8,.35,1.35],[.4,-.2,1.3],[1.4,-.8,1],[2.1,-1.5,.75]].forEach(([x,y,r],i)=>{const q=X(T,new THREE.SphereGeometry(r,9,7),i%2?tq:go,x,y,0,0,0,-.5);q.scale.set(1.15,.95,.85);X(T,new THREE.ConeGeometry(r*.3,r*1.1,4),go2,x+.2,y+r*.9,0,0,0,-.6);});
 for(const s of [-1,1]){X(T,new THREE.BoxGeometry(.35,2.3,.75),go2,-1.75,-.1,s*.55,s*.5,0,.35);X(T,new THREE.BoxGeometry(.3,1.6,.7),go,-.9,-.75,s*.6,s*.4,0,.5);}
 mk(T,-2.35,.1,0,.42,'chest_gem');
 const H=G.head;H.position.set(-2.3,1.1,0);for(let k=0;k<4;k++)X(H,new THREE.SphereGeometry(.7-k*.07,8,6),k%2?tq:go,-.15-k*.35,.25+k*.5,0);const hd=new THREE.Group();hd.position.set(-1.6,2.1,0);H.add(hd);X(hd,new THREE.BoxGeometry(1.1,.8,.85),go,0,0,0);X(hd,new THREE.ConeGeometry(.38,1.9,5),go2,-1.2,-.12,0,0,0,Math.PI/2);B.jaw2=X(hd,new THREE.ConeGeometry(.26,1.5,4),go,-1,-.42,0,0,0,Math.PI/2);
 for(const [y,z,l] of [[.35,.32,2],[.35,-.32,2],[-.02,.5,1.6],[-.02,-.5,1.6]]){const q=X(hd,new THREE.ConeGeometry(.2,l,4),mb.clone(),.5+l*.38,y+l*.16,z,0,0,-1.2);q.material.opacity=.8;}for(const s of [-1,1])X(hd,new THREE.BoxGeometry(.2,.1,.1),new THREE.MeshBasicMaterial({color:C(.5,3,2.8)}),-.45,.18,s*.43);mk(hd,-.45,.5,0,.2,'head_gem');
 for(const s of [1,-1]){const W=s>0?G.wingL:G.wingR;W.position.set(-.6,1,s*.8);W.name=s>0?'wing_L':'wing_R';const a=v3(.1,1.5,s*2.6),b=v3(.9,1.2,s*6.6);W.add(new THREE.Mesh(limb(v3(0,0,0),a,.3,.22,6),go),new THREE.Mesh(limb(a,b,.22,.08,6),go2));const ends=[b,v3(2.2,-.1,s*5.6),v3(2.9,-.8,s*4),v3(2.9,-1,s*2.2),v3(2,-.8,s*.5)],pa=[];for(let k=0;k<4;k++){pa.push(...a.toArray(),...ends[k].toArray(),...ends[k+1].toArray());W.add(new THREE.Mesh(limb(a,ends[k+1],.1,.04,5),go));X(W,new THREE.ConeGeometry(.12,.7,4),go2,ends[k].x+.15,ends[k].y-.1,ends[k].z,0,0,-1.8);}pa.push(0,0,0,...a.toArray(),...ends[4].toArray());const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.Float32BufferAttribute(pa,3));mg.computeVertexNormals();W.add(new THREE.Mesh(mg,mb));
  mk(W,0,1.65,s*2.5,.27,'wing_gem_'+(s>0?'L':'R')+'1');mk(W,.45,1.5,s*4.5,.24,'wing_gem_'+(s>0?'L':'R')+'2');}
 const TL=G.tail;TL.position.set(2.3,-1.7,0);TL.name='tail_segments';let n=TL;const segs=[];for(let k=0;k<5;k++){const r=.62-k*.1;X(n,new THREE.ConeGeometry(r,1.5,6),k%2?tq:go,.5,-.3,0,0,0,-2.0);const q=new THREE.Group();q.position.set(1,-.5,0);n.add(q);n=q;segs.push(q);}
 for(let k=-2;k<=2;k++){const q=X(n,new THREE.ConeGeometry(.24,2.4,4),k%2?mb:go2,1,-.4+k*.05,k*.45,0,k*.28,-1.9);q.scale.z=.3;}
 for(const s of [-1,1]){X(T,new THREE.CylinderGeometry(.32,.2,1.7,6),go,-1.1,-1.3,s*.8,0,0,-.35);X(T,new THREE.CylinderGeometry(.4,.22,1.9,6),go,1.5,-2.2,s*.8,0,0,.25);for(let q=-1;q<=1;q++)X(T,new THREE.ConeGeometry(.08,.5,4),go2,-1.55,-2.2,s*.8+q*.15,0,0,2.6);}
 const A=(par,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);par.add(o);return o;};B.mats=[go,go2,tq];
 const mat={userData:{}};B.aeM={G,ring:null,hm:A(H,-1.6,2.1,0),tm:A(n,1,-.4,0),mat,ph:0,hy:0,hz:0};B.aep={gems,segs,hd};const a0=B.anim;B.anim=(dt,b)=>{a0(dt,b);animAethelisModel(B,dt);segs.forEach((q,i)=>{q.rotation.y=Math.sin(B.t*1.9-i*.7)*.16;q.rotation.z=Math.sin(B.t*1.5-i*.6)*.1;});};}
MAKERS[3]=(mk=>function(){const B=mk(),K=rbKit(B);let ready=false,pose='',gemOn=[],sg=0,kd=0,fold=0,spread=0,lay=0;B.rework='ae';const FL=3.6;B.phase=1;
 // sem escudo, sem coroa de anéis, sem emissor de ondas do corpo
 B.shieldOn=false;B.shield.visible=false;B.onBeat=()=>{};B.breakShield=()=>{if(gemOn.length)dissonance(B.focus(new V3()));};
 const anchors={};
 function build(){if(ready)return;if(!B.aeM&&!window.AETHELIS_MODEL){aeProc(B);}if(!B.aeM)return;ready=true;B.crown.forEach(c=>{if(c.parent)c.parent.remove(c);});scene.remove(B.shield);B.g.remove(B.shield);
  const G=B.aeM.G,A=(par,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);par.add(o);return o;};
  if(B.aep){const n=Object.fromEntries(B.aep.gems.map(g=>[g.name,g]));Object.assign(anchors,n);anchors.wing_tip_R=A(G.wingR,.9,1.2,-6.6);anchors.wing_tip_L=A(G.wingL,.9,1.2,6.6);anchors.mouth=A(B.aep.hd,-2,-.2,0);}
  else{const hl=B.aeM.hm;if(B.aeM.an)Object.assign(anchors,B.aeM.an);else{anchors.mouth=A(hl,-1.1,-.1,0);anchors.head_gem=A(hl,-.35,.6,0);anchors.chest_gem=A(G.torso,-2,-.3,0);const zL=G.wingL.position.z>=0?1:-1;for(const [w,g,s] of [['L',G.wingL,zL],['R',G.wingR,-zL]]){anchors['wing_gem_'+w+'1']=A(g,.2,1.1,s*1.5);anchors['wing_gem_'+w+'2']=A(g,.4,1.4,s*2.6);anchors['wing_tip_'+w]=A(g,.6,1.4,s*3.6);}}
   rbPurge(B.root.children.filter(c=>!c.visible&&c!==B.aeM.G.torso.parent&&!holds(c)));}
  GM.forEach(k=>{const s=glowSprite(RB_COL.cy,1.2);s.visible=false;B.g.add(s);glow[k]=s;});}
 const holds=c=>{let h=false;c.traverse(o=>{if(o===B.head||B.neck.includes(o)||o===B.tail[0]||o===B.tailTip)h=true;});return h;};
 const GM=['head_gem','chest_gem','wing_gem_R1','wing_gem_R2','wing_gem_L1','wing_gem_L2'],glow={},lit={};let shat=false;
 const at=k=>anchors[k]?anchors[k].getWorldPosition(new V3()):B.pos.clone();
 const setGem=(...L)=>{gemOn=L;};const WG=['wing_gem_R1','wing_gem_R2','wing_gem_L1','wing_gem_L2'];
 function dissonance(p){if(B.stunT>0||K.dead||K.tr)return;K.cancel();gemOn=[];pose='';B.stunT=AE_CFG.stun;K.dz=AE_CFG.stun;setState(B,'idle',1.2);burst(p,RB_COL.cy,50,16,.6,1);burst(p,COL.gold,30,12,.6,.9);ringFx(p.clone(),RB_COL.cy,14,.5,true);tone('sawtooth',880,622,.5,.12,AU.rev);tone('sawtooth',932,640,.5,.12,AU.rev);sfx('parry');toast('DISSONÂNCIA<small>harmonia quebrada · +20% de dano</small>',1.4);}
 B.dissonate=dissonance;
 B.dmgMod=d=>K.dz>0?d*AE_CFG.mult:d;
 B.onHit=(d,o,p)=>{if(o.dot)return;if(p&&!(B.stunT>0)){const rr=o.reson?3.2:2.35;for(const k of gemOn)if(at(k).distanceTo(p)<rr+(o.melee?1.6:0)||o.beam)return dissonance(at(k));}
  if(p){for(const q of K.pil||[])if(q.hp>0&&q.p.distanceTo(p)<3)hitPil(q);}};
 // melhor gema à vista do golpe: hitBoss acerta a esfera, então a gema ganha esfera própria enquanto brilha
 const gemSph=GM.map(k=>({p:new V3(0,-900,0),r:.01,k}));
 // ---- pilares de eco ----
 K.pil=[];K.pilT=0;
 function pillars(){K.pil.forEach(q=>uKill(q.g));K.pil=[-1,1].map(s=>{const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:0xfde047,emissive:0xeab308,emissiveIntensity:1,metalness:.5,roughness:.15,flatShading:true,transparent:true,opacity:.92});g.add(mesh(new THREE.CylinderGeometry(.5,1.5,8,6),m,0,4,0),mesh(new THREE.OctahedronGeometry(1.3,0),m,0,9,0));for(let k=0;k<3;k++)g.add(meshR(new THREE.ConeGeometry(.5,3,5),m,Math.cos(k*2.1)*1.3,1.3,Math.sin(k*2.1)*1.3,Math.sin(k*2.1)*.4,0,-Math.cos(k*2.1)*.4));g.position.set(s*44,PLAT_Y-10,0);scene.add(g);return {g,m,hp:AE_CFG.pil.hits,p:v3(s*44,PLAT_Y+4,0),s,cd:0,t:0};});sfx('heavy');sfx('chime');}
 function hitPil(q){if(q.cd>0||q.hp<=0)return;q.cd=.16;q.hp--;q.m.emissiveIntensity=4;burst(q.p,COL.gold,20,9,.4,.7);sfx('hit');if(q.hp<=0){dfDebris(q.p.clone(),20,RB_COL.go,{geo:'oct',speed:14,grav:14,s0:.3,s1:.9});sfx('parry');sfx('boom',.5);q.g.visible=false;if(K.pil.every(z=>z.hp<=0)){K.pilT=AE_CFG.pil.cd;toast('PILARES DE ECO DESTRUÍDOS',1.2);}}}
 B.hitPillars=(p,r)=>{for(const q of K.pil)if(q.hp>0&&Math.hypot(q.p.x-p.x,q.p.z-p.z)<r+1.6&&p.y<PLAT_Y+12+r)hitPil(q);};
 function pilTick(dt){for(const q of K.pil){q.t+=dt;q.cd-=dt;q.g.position.y=lerp(q.g.position.y,PLAT_Y,Math.min(1,dt*6));q.m.emissiveIntensity=lerp(q.m.emissiveIntensity,1,Math.min(1,dt*8));if(q.hp>0){for(const o of pshots)if(Math.hypot(o.pos.x-q.p.x,o.pos.z-q.p.z)<2.3&&o.pos.y<PLAT_Y+11)hitPil(q);for(const o of AW.pr)if(Math.hypot(o.pos.x-q.p.x,o.pos.z-q.p.z)<2.6&&o.pos.y<PLAT_Y+11)hitPil(q);if(P.atkT<.12&&Math.hypot(P.pos.x-q.p.x,P.pos.z-q.p.z)<6.5)hitPil(q);if(TES.alive>0&&P.weapon===4&&pointSegDist(q.p,TES.tip,TES.end)<2.4){q.cd=Math.max(q.cd,0);hitPil(q);}}}
  if(B.phase>1&&K.pilT>0&&(K.pilT-=dt)<=0)pillars();}
 const clearPil=()=>{K.pil.forEach(q=>uKill(q.g));K.pil=[];K.pilT=0;};
 const go=(x,y,z,sp,dt,tn)=>steer(B.pos,B.vel,tmpB.set(x,y,z),sp,tn||2.6,dt);
 const body=(d,r)=>{if(!P.dead&&pChest(tmpC).distanceTo(B.sph[0].p)<(r||4.4)){hurtPlayer(d,B.pos);return true;}return false;};
 const gapsFor=c=>{const a=Math.atan2(-(P.pos.z-c.z),P.pos.x-c.x);return [a+rnd(-.9,.9),a+Math.PI+rnd(-.9,.9)];};
 const ATK={
  diap(){const A={name:'RESSONÂNCIA DE DIAPASÃO',cd:1.2,n:0};A.upd=(dt,t)=>{if(t<.8){pose='plant';setGem('chest_gem');go(B.pos.x,PLAT_Y+FL,B.pos.z,26,dt,4);A.ev(.05,'a',()=>tone('sine',220,440,.8,.12,AU.rev));return;}setGem();pose='plant';
    if(A.n<AE_CFG.rings.n&&t>.8+A.n*AE_CFG.rings.iv){A.n++;const c=v3(B.pos.x,PLAT_Y,B.pos.z);K.ring(c,{v:20,max:58,dmg:95,col:RB_COL.cy,gaps:gapsFor(c),gw:.45});rbBell(330+A.n*110,.14);sfx('whoosh',.3);
     for(const q of K.pil)if(q.hp>0)setTimeout(()=>{if(B.active&&!CN.on&&q.hp>0&&K.alive)K.ring(v3(q.p.x,PLAT_Y,q.p.z),{v:16,max:26,dmg:70,col:RB_COL.go,gaps:gapsFor(q.p),gw:.5});},700);}
    return t>.8+AE_CFG.rings.n*AE_CFG.rings.iv+.3;};return A;},
  swoop(){const A={name:'VOO RASANTE',cd:1.1};let f=null,c=null,e=null,h=0,acc=0;const fe=[];
   A.upd=(dt,t)=>{if(t<.7){pose='wind';setGem(...WG);go(B.pos.x,PLAT_Y+5,B.pos.z,12,dt);return;}setGem();const q=(t-.7)/1.15;
    if(!f){f=B.pos.clone();const v=rbFlat(f),sd=v3(v.z,0,-v.x).multiplyScalar(Math.random()<.5?14:-14),D=Math.hypot(P.pos.x-f.x,P.pos.z-f.z);c=v3(P.pos.x+sd.x,PLAT_Y+3.4,P.pos.z+sd.z);e=rbIn(v3(f.x+v.x*(D+26),PLAT_Y+5,f.z+v.z*(D+26)),64);const i=.5;c.set((v3(P.pos.x,0,P.pos.z).x*2-f.x*.5-e.x*.5),PLAT_Y+2.6,(P.pos.z*2-f.z*.5-e.z*.5));sfx('whoosh',1.2);sfx('roar',1.5);}
    if(q<1){pose='glide';const i=1-q,o=B.pos.clone();B.pos.set(0,0,0).addScaledVector(f,i*i).addScaledVector(c,2*i*q).addScaledVector(e,q*q);B.pos.y=Math.max(B.pos.y,PLAT_Y+2.6);B.vel.subVectors(B.pos,o).divideScalar(Math.max(dt,1e-3));if(!h&&body(115,4.6))h=1;
     acc+=B.pos.distanceTo(o);if(acc>3){acc=0;const w=Math.random()<.5?'wing_tip_L':'wing_tip_R',p=at(w).lerp(B.pos,.75);p.y=PLAT_Y+2.2;const g=mesh(new THREE.OctahedronGeometry(.45,0),rbMat(RB_COL.go,.9));g.scale.set(.5,2.4,.5);const G2=new THREE.Group();G2.add(g);G2.position.copy(p);const o2=K.grp(G2);o2.hit=0;o2.upd=d=>{G2.rotation.y+=d*3;if(o2.t>.8&&!o2.col){o2.col=1;dfColumn(v3(p.x,PLAT_Y,p.z),RB_COL.cy,1.5,12,.45);if(Math.random()<.4)rbBell(660,.06);if(!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<2.1&&P.pos.y<PLAT_Y+12)hurtPlayer(90,p);o2.kill();}};}
     return;}
    B.vel.multiplyScalar(.9);pose='';return q>1.25;};return A;},
  shards(){const A={name:'ESTILHAÇOS HARMÔNICOS',cd:1};const L=[];A.upd=(dt,t)=>{go(B.pos.x,PLAT_Y+8,B.pos.z,10,dt);if(t<.7){pose='fwd';setGem(...WG);return;}setGem();
    if(!L.length){const o=at('mouth').lerp(at('chest_gem'),.5),v=rbFlat(B.pos);for(let k=0;k<5;k++){const g=new THREE.Group(),m=mesh(new THREE.OctahedronGeometry(.7,0),rbMat(RB_COL.cy,.95));m.scale.set(.6,.6,2.2);g.add(m);g.position.copy(k<2?at('wing_tip_R'):k>2?at('wing_tip_L'):o);const d=v.clone().applyAxisAngle(UP,(k-2)*.34);const q=K.grp(g);q.v=d.clone().multiplyScalar(26);q.upd=dd=>{const T=q.t;if(T<.75){g.position.addScaledVector(q.v,dd);g.position.y=lerp(g.position.y,PLAT_Y+2,Math.min(1,dd*3));}else if(T<1.25){g.position.x+=rnd(-.05,.05);g.position.z+=rnd(-.05,.05);g.lookAt(pChest(tmpC));}else{if(!q.re){q.re=1;q.v.subVectors(pChest(tmpC),g.position).normalize().multiplyScalar(44);sfx('zap');}g.position.addScaledVector(q.v,dd);}
       if(q.v.lengthSq()>0&&(T<.75||T>1.25))g.lookAt(tmpA.copy(g.position).add(q.v));emit(g.position.x,g.position.y,g.position.z,0,0,0,RB_COL.cy,.5,.3);if(!P.dead&&g.position.distanceTo(pChest(tmpC))<1.3){const r=hurtPlayer(85,g.position);if(r!=='dodge'){q.kill();return;}}if(T>3||g.position.y<PLAT_Y-.5)q.kill();};L.push(q);}sfx('slash');sfx('chime');}
    return t>2.4;};return A;},
  breath(){const A={name:'SOPRO DE FREQUÊNCIA ÁURICA',cd:1.3};let a0=0,s=1,tk=0,cone=null;A.kill=()=>{if(cone)cone.kill();cone=null;};
   A.upd=(dt,t)=>{pose='breath';if(t<.9){setGem('head_gem');go(B.pos.x,PLAT_Y+FL+1.5,B.pos.z,18,dt);const m=at('mouth'),h=at('head_gem');emit(lerp(h.x,m.x,Math.random()),lerp(h.y,m.y,Math.random()),lerp(h.z,m.z,Math.random()),0,0,0,RB_COL.go,.7,.2);const v=rbFlat(B.pos);a0=Math.atan2(v.x,v.z);return;}setGem();B.vel.multiplyScalar(.9);
    if(!cone){s=Math.random()<.5?1:-1;const g=new THREE.ConeGeometry(1,1,24,1,true);g.translate(0,-.5,0);g.rotateX(-Math.PI/2);cone=K.mesh(g,RB_COL.go,.28);sfx('roar',1.4);}
    const u=(t-.9)/1.5,a=a0+s*lerp(-1.05,1.05,u),m=at('mouth'),D=34,e=v3(m.x+Math.sin(a)*D,PLAT_Y,m.z+Math.cos(a)*D);B.lookA=a;
    if(cone.m){cone.m.position.copy(m);cone.m.lookAt(e);const L=m.distanceTo(e);cone.m.scale.set(7,7,L);cone.m.material.opacity=.2+.1*Math.random();}
    for(let k=0;k<5;k++){const r=Math.random();emit(lerp(m.x,e.x,r)+rnd(-5,5)*r,lerp(m.y,e.y,r)+rnd(-1,2)*r,lerp(m.z,e.z,r)+rnd(-5,5)*r,Math.sin(a)*14,rnd(0,3),Math.cos(a)*14,k%2?RB_COL.go:RB_COL.cy,.7,.4);}
    tk-=dt;const dx=P.pos.x-m.x,dz=P.pos.z-m.z,d=Math.hypot(dx,dz);if(tk<=0&&!P.dead&&d<D&&d>1.5&&P.pos.y<PLAT_Y+4+(1-d/D)*4&&Math.abs(wrapA(Math.atan2(dx,dz)-a))<.21){tk=.45;hurtPlayer(80,m);}
    if(u>=1){A.kill();B.lookA=undefined;return true;}};return A;},
  dive(){const A={name:'MERGULHO SÔNICO EM CRUZ',cd:1.2};let f=null,to=null;A.upd=(dt,t)=>{if(t<.8){pose='wind';setGem('chest_gem','head_gem');go(B.pos.x,PLAT_Y+15,B.pos.z,36,dt,5);const c=pChest(new V3());if(Math.random()<.5)emit(c.x+rnd(-2,2),c.y,c.z+rnd(-2,2),0,2,0,RB_COL.go,.6,.4);return;}setGem();
    if(!f){f=B.pos.clone();to=rbIn(v3(P.pos.x,PLAT_Y+3,P.pos.z),64);sfx('whoosh',1);}const u=(t-.8)/.32;if(u<1){pose='glide';const o=B.pos.clone();B.pos.lerpVectors(f,to,easeI(u));B.vel.subVectors(B.pos,o).divideScalar(Math.max(dt,1e-3));if(!A.h&&body(125,4.4))A.h=1;return;}
    A.ev(1.12,'i',()=>{B.vel.set(0,0,0);sfx('boom',.9);shake=1.1;breakTiles(v3(to.x,PLAT_Y,to.z),3,6);const p=v3(to.x,PLAT_Y,to.z);ringFx(p.clone().add(v3(0,.4,0)),RB_COL.go,12,.4,false);for(let k=0;k<4;k++){const a=k*1.571+.785,d=v3(Math.sin(a),0,Math.cos(a)),g=new THREE.Group(),m=new THREE.Mesh(awArc,rbMat(k%2?RB_COL.cy:RB_COL.go,.85));g.add(m);g.position.copy(p);g.rotation.y=a;const q=K.grp(g);let h=0;q.upd=dd=>{g.position.addScaledVector(d,30*dd);m.material.opacity=.85*clamp((1.5-q.t)*2,0,1);const r=tmpA.subVectors(P.pos,g.position),al=r.dot(d),sd=r.x*d.z-r.z*d.x;if(!h&&!P.dead&&Math.abs(al)<1.1&&Math.abs(sd)<2.3&&P.pos.y<PLAT_Y+2.2){h=1;hurtPlayer(100,g.position);}if(q.t>1.5)q.kill();};}});
    A.ev(1.3,'s',()=>{if(Math.hypot(P.pos.x-B.pos.x,P.pos.z-B.pos.z)<7.5&&P.pos.y<PLAT_Y+6){A.spin=1;sfx('slash');}});if(A.spin&&t<1.75){pose='spin';sg+=dt*14;const r=at('chest_gem');A.ev(1.48,'sp',()=>{K.ring(v3(B.pos.x,PLAT_Y,B.pos.z),{r:2,v:26,max:8.5,dmg:90,col:RB_COL.cy,h:3});});}
    if(t>2){sg=0;return true;}};return A;}};
 function trans(){K.cancel();clearBullets();gemOn=[];K.tr=.001;B.stunT=0;K.dz=0;setState(B,'idle',2);}
 B.phases=[{at:AE_CFG.phase2,fn:trans}];B.absorb=()=>!!K.tr;
 B.chips=()=>{const c=[rbPh(B)];if(K.tr)c.push(['SINFONIA SOBERANA','#fde047']);if(K.dz>0)c.push(['DISSONÂNCIA +20%','#2dd4bf']);if(gemOn.length)c.push(['GEMA EXPOSTA','#22d3ee']);const n=K.pil.filter(q=>q.hp>0).length;if(B.phase>1&&!K.tr)c.push([n?'PILARES DE ECO '+n+'/2':'PILARES EM '+Math.ceil(K.pilT)+' s','#fbbf24']);return c;};
 B.reset=()=>{K.cancel();K.alive=1;K.tr=0;K.t1=0;gemOn=[];sg=0;K.dz=0;clearPil();B.shieldOn=false;B.lookA=undefined;pose='';B.pos.set(0,PLAT_Y+9,-30);B.vel.set(0,0,0);setState(B,'idle',2);if(B.hp<=B.maxHp*.5+1&&B.phase>1)pillars();};
 B.cleanup=()=>{K.cancel();K.alive=0;gemOn=[];clearPil();K.tr=0;B.lookA=undefined;};
 B.ai=dt=>{B.st+=dt;K.vw-=dt;K.dz=Math.max(0,(K.dz||0)-dt);K.alive=1;K.tick(dt);pilTick(dt);pose='';
  if(K.tr){const t=K.tr+=dt;pose='spread';go(0,PLAT_Y+8,-2,44,dt,5);if(t>.35&&!K.t1){K.t1=1;gemOn=GM.slice();rbPush(B.pos,24);for(const k of ['wing_tip_R','wing_tip_L'])ringFx(at(k),RB_COL.wh,24,.6,true);sfx('whoosh',1.2);sfx('roar',1.1);shake=1;}if(t>.9&&K.t1===1){K.t1=2;pillars();}if(t>=1.5){K.tr=0;K.t1=0;gemOn=[];setState(B,'idle',.7);toast('SINFONIA SOBERANA<small>FASE 2 · destrua os Pilares de Eco (3 golpes cada)</small>',2.2);}return;}
  if(K.cur){const A=K.cur;A.t+=dt;if(A.upd(dt,A.t)&&K.cur===A)K.end();return;}
  B.cd-=dt;B.ang+=dt*(B.phase>1?.36:.27);const R=24+Math.sin(B.t*.4)*5;go(Math.sin(B.ang)*R,PLAT_Y+7+Math.sin(B.t*.6)*1.8,Math.cos(B.ang)*R,18,dt,2);
  if(B.cd<=0){const L=['diap','swoop','shards','breath'];if(B.phase>1)L.push('dive');K.start(ATK[K.pick(L)]());}};
 const wrapAnim=a=>(dt,b)=>{const s=B.state,st=B.st,sh=B.shieldOn;if(pose==='glide'){B.state='sweep';B.st=.5;}else if(pose==='breath'){B.state='breath';}B.shieldOn=false;try{a(dt,b);}finally{B.state=s;B.st=st;}
   B.shield.visible=false;if(B.lookA!==undefined){B.yaw+=wrapA(B.lookA-B.yaw)*Math.min(1,dt*6);B.root.rotation.y=B.yaw;}if(sg)B.root.rotation.y=B.yaw+sg;
   const M=B.aeM;if(!M)return;const k=Math.min(1,dt*6);spread=lerp(spread,pose==='plant'||pose==='spread'?1:0,k);kd=lerp(kd,pose==='wind'?1:pose==='fwd'?-1:0,k);
   const wl=M.G.wingL.rotation,wr=M.G.wingR.rotation;if(spread>.02){wl.x=lerp(wl.x,-.35,spread);wr.x=lerp(wr.x,.35,spread);}if(Math.abs(kd)>.02){const z=M.G.wingL.position.z>=0?1:-1;wl.y+=-z*kd*.55;wr.y+=z*kd*.55;}
   if(pose==='plant')M.G.torso.rotation.z=lerp(M.G.torso.rotation.z,.28,.8);if(fold>0){const z=M.G.wingL.position.z>=0?1:-1;wl.x=lerp(wl.x,z*.95,fold);wr.x=lerp(wr.x,-z*.95,fold);wl.y=lerp(wl.y,z*.5,fold);wr.y=lerp(wr.y,-z*.5,fold);}if(lay>0)M.G.head.rotation.z=lerp(M.G.head.rotation.z,.75,lay);else if(lay<0)M.G.head.rotation.z-=.5;
   B.root.updateMatrixWorld(true);M.hm.getWorldPosition(B.sph[1].p);M.tm.getWorldPosition(B.sph[2].p);
   if(B.sph.length<9)B.sph.push(...gemSph);
   gemSph.forEach(q=>{const on=gemOn.includes(q.k)&&!K.tr;if(on){q.p.copy(at(q.k));q.r=1.5;}else{q.p.set(0,-900,0);q.r=.01;}});
   GM.forEach((g,i)=>{const s=glow[g];if(!s)return;const on=gemOn.includes(g)||lit[g];s.visible=!!on&&!shat&&B.g.visible;if(on){s.position.copy(at(g));s.scale.setScalar(2.6+Math.sin(B.t*14+i)*.7);s.material.color.copy(i%2&&K.tr?RB_COL.go:Math.sin(B.t*10)>.2?RB_COL.go:RB_COL.cy);}if(B.aep){const gm=B.aep.gems.find(z=>z.name===g);gm.visible=!shat;gm.material.emissiveIntensity=on?4:1.5;}});};
 // a animação do .glb é encaixada em B.anim de forma assíncrona: a propriedade entrega a base crua durante o quadro (sem recursão)
 {const base=B.anim;let cur=base,depth=0;const top=(dt,b)=>{if(depth){base(dt,b);return;}depth=1;try{build();wrapAnim(cur)(dt,b);}finally{depth=0;}};
  Object.defineProperty(B,'anim',{configurable:true,enumerable:true,get(){return depth?base:top;},set(f){cur=f;}});}
 B.detail=(k,t,O,L)=>{L.copy(at('chest_gem'));O.copy(L).add(tmpA.set(Math.sin(B.yaw)*(8-k*2)+1.5,1.2,Math.cos(B.yaw)*(8-k*2)));};
 B.dieAnim=()=>{};
 B.arrival=()=>{B.phase=1;B.reset();shat=false;fold=0;lay=0;K.dead=0;GM.forEach(g=>lit[g]=0);const p0=v3(46,PLAT_Y+50,-60),p1=v3(0,PLAT_Y+FL,-16);B.pos.copy(p0);B.yaw=0;const o=new V3(),SC=[523,587,659,784,880,1047];
  return {blendIn:0,blendOut:.6,upd(dt,t){o.copy(B.pos);const k=easeO(clamp(t/1.2,0,1));B.pos.lerpVectors(p0,p1,k);B.pos.y-=Math.sin(k*Math.PI)*8;B.vel.subVectors(B.pos,o).divideScalar(Math.max(dt,1e-3));if(t>1.2)B.vel.set(0,0,0);pose=t<1.2?'glide':t>2.2?'spread':'plant';},onEnd(){GM.forEach(g=>lit[g]=0);pose='';},shots:[
   {d:1.2,fov:54,on(){fadeTo(0,.3);sfx('whoosh',1.4);},cam:(k,t,O,L)=>{O.set(-14,PLAT_Y+4,10);L.copy(B.pos);}},
   {d:1,fov:38,on(){sfx('heavy');shockRing(v3(0,PLAT_Y,-16),18,24,0,RB_COL.go);},ev:GM.map((g,i)=>[.05+i*.155,()=>{lit[g]=1;burst(at(g),RB_COL.cy,18,5,.5,.7);tone('sine',SC[i],SC[i],1.4,.12,AU.rev);tone('sine',SC[i]*3,SC[i]*3,.7,.03,AU.rev);}]),cam:(k,t,O,L)=>{B.focus(L);L.y+=1;O.set(L.x+5-k*3,L.y+1.5,L.z+13-k*2);}},
   {d:.8,fov:54,on(){sfx('roar',1.2);shake=.8;const f=B.focus(new V3());dfNova(f,RB_COL.go,1,34,.8,.4,ballGeo);ringFx(f,RB_COL.go,40,.8,false);cineCard(B.no,B.name,B.title);},off(){cineCard(null);},cam:(k,t,O,L)=>{B.focus(L);O.set(-4,PLAT_Y+3,9+k*4);}}]};};
 B.aeDeath=()=>{let T=0,c0=null;const once={},ev=(t,f)=>{if(T>=t&&!once[t]){once[t]=1;f();}};const cut=rbCut(B,[RB_COL.go,RB_COL.cy],'oct',{h:13,w:4,n:2});K.dead=1;B.lookA=0;
  const tick=dt=>{T+=dt;if(!c0)c0=B.pos.clone();B.vel.set(0,0,0);pose='';
   ev(.01,()=>{K.cancel();clearBullets();tone('sine',1568,1568,1.6,.16,AU.rev);tone('sine',2093,2080,1.4,.12,AU.rev);lay=-1;});GM.forEach((g,i)=>ev(.15+i*.1,()=>{const p=at(g);dfDebris(p,10,i%2?RB_COL.go:RB_COL.cy,{geo:'oct',speed:12,grav:8,s0:.06,s1:.25,life:2});burst(p,RB_COL.cy,26,10,.6,.8);sfx('parry');}));ev(.78,()=>{shat=true;});
   if(T>.8){const k=easeIO(clamp((T-.8)/1,0,1));lay=T>1.8?clamp((T-1.8)/.4,0,1):0;fold=.6*k;B.pos.set(lerp(c0.x,0,k),lerp(c0.y,PLAT_Y+2.8,k),lerp(c0.z,-6,k));}
   if(T>=1.9)cut.set(clamp((T-1.9)/1.05,0,1));ev(AE_CFG.death-.05,()=>{B.g.visible=false;rbSpoils(0,-4);});};
  return {col:C(2.6,1.9,.5),shots:[{d:.8,fov:40,upd:tick,cam:(k,t,O,L)=>{B.focus(L);O.set(L.x+6,L.y+1,L.z+14);}},{d:1,fov:48,upd:tick,cam:(k,t,O,L)=>{B.focus(L);O.set(L.x-9,PLAT_Y+5,L.z+16);}},{d:1.2,fov:42,upd:tick,cam:(k,t,O,L)=>{L.set(0,PLAT_Y+4+k*2,-6);O.set(5-k*2,PLAT_Y+4,12-k);},off(){tick(.2);}}],end(){cut.end();shat=false;fold=0;lay=0;K.dead=0;B.lookA=undefined;}};};
 return B;})(MAKERS[3]);
DEATH.aethelis=B=>B.aeDeath();
