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
  g.position.copy(c);const q=K.grp(g);let r=o.r,hit=false;q.upd=dt=>{r+=o.v*dt;g.scale.set(r,r*.6,r);if(o.spin)g.rotation.y=o.spin*q.t;m.opacity=.9*clamp((o.max-r)/8,0,1);gm.opacity=m.opacity*.8;
   const dx=P.pos.x-c.x,dz=P.pos.z-c.z,d=Math.hypot(dx,dz);if(!hit&&!P.dead&&Math.abs(d-r)<1.1){const gh=P.pos.y-c.y;let a=Math.atan2(-dz,dx);let free=gh>o.h||gh<-3;for(const x of G)if(Math.abs(wrapA(a-x-g.rotation.y))<o.gw+.03)free=true;if(!free){hit=true;hurtPlayer(o.dmg,c);}}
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
//  rework v2 (atualização 35): AG-05 Esfera de Areia Temporal (reflete com o bloqueio), AG-06 Chuva de Ponteiros (fase 2),
//  giro de asa no fim da investida e engrenagens que rebobinam (fase 2); dano dos golpes em % da vida base do jogador.
const AG_CFG={phase2:.5,emergency:.2,dash:{tele:.8,rw1:.7,rw2:.5},hands:{track:1.1,lock:.4,fire:.3,p1:2,p2:3},gears:{n:4,tele:.8,half:42,hold:.4,back:1.2},tail:{tele:.7},
 sand:{tele:.9,fly:1.15,slow:3,r:5,stag:1,mul:.45},spears:{tele:1,n:6,gap:.14,sp:4.2},boost:1.15,death:2.8,
 // 22% · 28% · 18% · 16% · 15% · 20% de 1000 (vida base); rew = volta do rebobinamento, wing = giro de asa, emer = onda dos 20%
 dmg:{dash:220,rew:200,wing:150,hands:280,gears:180,tail:160,sand:150,spears:200,emer:200}};
// zonas de areia lenta (AG-05): o Faseamento Estelar do upd-34 (window.SHIM) dá imunidade
const AG_SAND=[];
{const sc=statsCalc;statsCalc=function(){sc.apply(this,arguments);if(!AG_SAND.length||P.dead||(window.SHIM&&SHIM.on))return;
 for(const z of AG_SAND)if(Math.hypot(P.pos.x-z.x,P.pos.z-z.z)<z.r&&P.pos.y-z.y<2.2){STATS.run*=AG_CFG.sand.mul;STATS.fly*=.6;return;}};}
const AG_SPG=new THREE.ConeGeometry(.38,7,6).rotateX(Math.PI),AG_SPR=new THREE.RingGeometry(2.1,2.5,32);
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
 // zona de areia lenta no chão (3 s)
 const sandZone=p=>{const S=AG_CFG.sand,g=new THREE.Group(),m=rbMat(RB_COL.go,.4),disk=new THREE.Mesh(new THREE.CircleGeometry(S.r,40),m),rim=new THREE.Mesh(new THREE.TorusGeometry(S.r,.08,5,48),rbMat(RB_COL.am,.9));disk.rotation.x=-Math.PI/2;rim.rotation.x=Math.PI/2;g.add(disk,rim);g.position.set(p.x,PLAT_Y+.08,p.z);
  const z={x:p.x,z:p.z,y:PLAT_Y,r:S.r};AG_SAND.push(z);const o=K.grp(g),k0=o.kill;o.kill=()=>{const i=AG_SAND.indexOf(z);if(i>=0)AG_SAND.splice(i,1);k0();};
  o.upd=()=>{m.opacity=.4*(1-clamp((o.t-S.slow+.5)/.5,0,1));rim.rotation.z+=.02;if(Math.random()<.5){const a=Math.random()*6.283,r=Math.random()*S.r;emit(p.x+Math.cos(a)*r,PLAT_Y+.2,p.z+Math.sin(a)*r,0,rnd(.5,2),0,RB_COL.go,.35,.6);}if(o.t>=S.slow)o.kill();};return o;};
 const hitBody=d=>{if(P.dead)return false;const c=pChest(tmpC);for(const s of B.sph)if(s.p.distanceTo(c)<s.r+.8){hurtPlayer(d,s.p);return true;}return false;};
 const p2=()=>B.phase>1;
 const ATK={
  dash(){const A={name:'INVESTIDA DE PÊNDULO',cd:1.3};let to=null,from=null,h=0,hb=0;const dur=p2()?.6:.8,wait=p2()?AG_CFG.dash.rw2:AG_CFG.dash.rw1;
   A.upd=(dt,t)=>{if(t<AG_CFG.dash.tele){A.ev(0,'a',()=>{anchor();sfx('tick');});A.ev(.35,'b',()=>sfx('whoosh',.6));pose='wind';const tg=tmpD.copy(head.p);tg.y=Math.max(PLAT_Y+3.2,P.pos.y+2);head.p.y=lerp(head.p.y,tg.y,Math.min(1,dt*3));return;}
    const q=t-AG_CFG.dash.tele;if(!to){from=head.p.clone();const v=rbFlat(from),D=Math.hypot(P.pos.x-from.x,P.pos.z-from.z)+20;to=rbIn(v3(from.x+v.x*D,Math.max(PLAT_Y+2.6,Math.min(P.pos.y+1.6,PLAT_Y+16)),from.z+v.z*D),64);sfx('roar',1.2);sfx('whoosh',1);}
    if(q<dur){pose='dash';const k=easeI(q/dur);const o=head.p.clone();head.p.lerpVectors(from,to,k);B.hv.subVectors(head.p,o).divideScalar(Math.max(dt,1e-3));if(!h&&hitBody(AG_CFG.dmg.dash))h=1;return;}
    if(q<dur+wait){pose=p2()&&q<dur+.3?'wings':'rest';if(p2())A.ev(AG_CFG.dash.tele+dur,'w',()=>{K.ring(v3(head.p.x,PLAT_Y,head.p.z),{r:1.5,v:30,max:13,dmg:AG_CFG.dmg.wing,col:RB_COL.am,h:1.4});sfx('whoosh',1);burst(head.p,COL.gold,30,10,.5,.8);});B.hv.set(0,0,0);K.vw=.2;A.ev(AG_CFG.dash.tele+dur+wait-.25,'c',()=>{for(let k=0;k<4;k++)tone('square',2200-k*260,2200-k*260,.03,.05,0,AU.ctx?AU.ctx.currentTime+k*.06:0);});hs=-9;return;}
    const u=(q-dur-wait)/.45;pose='rewind';hs=-16;const b=anc?anc.p:from,o=head.p.clone();head.p.lerpVectors(to,b,easeO(clamp(u,0,1)));B.hv.subVectors(o,head.p).divideScalar(Math.max(dt,1e-3));
    for(let k=0;k<5;k++){const c=pt('chest');emit(c.x+rnd(-4,4),c.y+rnd(-3,3),c.z+rnd(-4,4),B.hv.x*.2,rnd(-1,1),B.hv.z*.2,k%2?RB_COL.go:RB_COL.wh,.6,.5);}
    if(!hb&&hitBody(AG_CFG.dmg.rew))hb=1;if(u>=1){if(anc)anc.kill();B.hv.set(0,0,0);hs=1;rbClang();const L=K.beam(RB_COL.go,.15);L.set(to,head.p);L.upd=()=>{if(L.t>.25)L.kill();};shake=Math.max(shake,.4);return true;}};return A;},
  hands(){const A={name:'PONTEIROS DA HORA',cd:1.4},n=p2()?AG_CFG.hands.p2:AG_CFG.hands.p1,S=AG_CFG.hands,bs=[];for(let k=0;k<n;k++)bs.push(K.beam(k===2?RB_COL.am:RB_COL.go,.85));const tg=P.pos.clone();let a0=null,cp=null;
   A.kill=()=>bs.splice(0).forEach(b=>b.kill());
   A.upd=(dt,t)=>{pose='face';hs=t<S.track?6:0;const c=pt('chest');if(t<S.track){tg.lerp(pChest(tmpB),Math.min(1,dt*7));}else if(!cp){cp=c.clone();rbClang();}
    const o=cp||c,v=tmpA.subVectors(tg,o).normalize(),base=v.clone(),sp=(t<S.track?.75-(t/S.track)*.5:.25);const D=110;
    bs.forEach((b,i)=>{const off=n===2?(i?1:0)*(A.sd||(A.sd=Math.random()<.5?1:-1))*(t<S.track?sp+.25:.5):(i-1)*(t<S.track?sp:.32);const d=base.clone().applyAxisAngle(UP,off+(t<S.track?Math.sin(t*3+i)*.08:0));b.dir=t<S.track||!b.dir?d:b.lk||(b.lk=d);b.set(o,o.clone().addScaledVector(b.dir,D),t<S.track+S.lock);});
    const q=t-S.track-S.lock;if(q>=0){A.ev(S.track+S.lock,'f',()=>{sfx('zap');sfx('boom',.5);shake=Math.max(shake,.5);});bs.forEach(b=>b.hit(AG_CFG.dmg.hands));}
    if(q>S.fire){A.kill();hs=1;return true;}};return A;},
  gears(){const A={name:'BARREIRA DE ENGRENAGENS',cd:1.3};const L=[];let c=null;A.kill=()=>L.splice(0).forEach(o=>o.kill());
   A.upd=(dt,t)=>{pose='wings';if(!L.length)for(let k=0;k<AG_CFG.gears.n;k++){const g=spawnGear(pt(k%2?'wL':'wR'),1.9);const o=K.grp(g);o.hit=0;L.push(o);}const ct=c||(c=v3(head.p.x,0,head.p.z));const GC=AG_CFG.gears,qh=(GC.half-8)/9.5,q=Math.max(0,t-GC.tele),r=t<GC.tele?lerp(2,8,easeO(t/GC.tele)):!p2()||q<qh?8+q*9.5:q<qh+GC.hold?GC.half:lerp(GC.half,2,easeI(clamp((q-qh-GC.hold)/GC.back,0,1))),y=Math.max(PLAT_Y+2,P.pos.y*.0+PLAT_Y+2);
    A.ev(.1,'a',()=>{sfx('servo');rbClang();});if(p2())A.ev(GC.tele+qh+GC.hold,'rw',()=>{rbClang();for(let k=0;k<4;k++)tone('square',1300+k*260,1300+k*260,.03,.05,0,AU.ctx?AU.ctx.currentTime+k*.06:0);});A.y=A.y===undefined?pt('chest').y:lerp(A.y,q>0?clamp(P.pos.y+1.2,PLAT_Y+1.8,PLAT_Y+22):pt('chest').y,Math.min(1,dt*1.6));
    L.forEach((o,k)=>{if(!o.g)return;const a=k*1.571+t*1.15;o.g.position.set(ct.x+Math.sin(a)*r,A.y,ct.z+Math.cos(a)*r);o.g.rotation.set(Math.PI/2,0,t*6);const s=Math.min(1,t*2);o.g.scale.setScalar(s);o.hit-=dt;if(q>0&&o.hit<=0&&!P.dead&&pChest(tmpC).distanceTo(o.g.position)<2.6){o.hit=.8;hurtPlayer(AG_CFG.dmg.gears,o.g.position);}});
    if(q>(p2()?qh+GC.hold+GC.back:3.8)){L.forEach(o=>o.g&&burst(o.g.position,COL.gold,14,8,.4,.7));A.kill();return true;}};return A;},
  // AG-05 · esfera de areia: arco lento até onde o jogador vai estar; bloquear (botão direito) devolve a esfera e atordoa
  sand(){const A={name:'ESFERA DE AREIA TEMPORAL',cd:1.5},S=AG_CFG.sand;let orb=null,from=null,to=null,back=0,hit=0;
   A.kill=()=>{if(orb){orb.kill();orb=null;}};
   A.upd=(dt,t)=>{pose='face';hs=t<S.tele?8:1;const c=pt('chest');
    if(t<S.tele){for(let k=0;k<3;k++){const a=Math.random()*6.283,r=rnd(3,6);emit(c.x+Math.cos(a)*r,c.y+rnd(-2,2),c.z+Math.sin(a)*r,-Math.cos(a)*r*2.2,0,-Math.sin(a)*r*2.2,RB_COL.go,.5,.45);}A.ev(0,'a',()=>{sfx('servo');tone('sine',300,900,.8,.08);});return;}
    if(!orb){from=c.clone();to=rbIn(v3(P.pos.x+P.vel.x*.45,PLAT_Y,P.pos.z+P.vel.z*.45),74);orb=K.mesh(new THREE.SphereGeometry(.95,16,12),RB_COL.go,.95);orb.m.add(glowSprite(C(2.4,1.7,.4),5));orb.m.position.copy(from);sfx('whoosh',.6);}
    const m=orb.m;
    if(back){back+=dt;const k=clamp(back/.45,0,1);m.position.lerpVectors(A.rp,pt('chest'),easeI(k));emit(m.position.x,m.position.y,m.position.z,0,0,0,RB_COL.go,.6,.3);
     if(k>=1){burst(m.position,COL.gold,50,14,.6,1);hitBoss(B,B.maxHp*.012,m.position.clone(),{adp:1,w:P.weapon});B.stunT=Math.max(B.stunT||0,S.stag);K.vw=S.stag;rbClang();sfx('boom',.6);toast('AREIA REFLETIDA<small>Aethelgard atordoado</small>',1.2);A.kill();return true;}return;}
    const u=clamp((t-S.tele)/S.fly,0,1);m.position.lerpVectors(from,to,u);m.position.y+=Math.sin(u*Math.PI)*9;m.rotation.y+=dt*6;
    if(Math.random()<.8)emit(m.position.x,m.position.y,m.position.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),RB_COL.go,.5,.5,4);
    const d=m.position.distanceTo(pChest(tmpC));
    if(P.blocking&&!P.dead&&d<2.8){back=1e-4;A.rp=m.position.clone();P.blockFlash=.35;sfx('parry');dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.6),'REFLETIU!','info');return;}
    if(!hit&&d<1.5){hit=1;hurtPlayer(AG_CFG.dmg.sand,m.position);}
    if(u>=1){const p=v3(to.x,PLAT_Y,to.z);if(!hit&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<2.6&&P.pos.y-PLAT_Y<2)hurtPlayer(AG_CFG.dmg.sand,p);sandZone(p);burst(p,COL.gold,40,9,.6,.9);sfx('heavy');A.kill();return true;}};return A;},
  // AG-06 · chuva de ponteiros (fase 2): 6 lanças em linha sobre o jogador, caem da esquerda para a direita
  spears(){const A={name:'CHUVA DE PONTEIROS',cd:1.4},S=AG_CFG.spears,L=[];
   A.kill=()=>L.splice(0).forEach(o=>{o.s.kill();o.b.kill();o.r.kill();});
   A.upd=(dt,t)=>{pose='wings';
    if(!L.length){const f=rbFlat(head.p),lat=v3(-f.z,0,f.x),c0=v3(P.pos.x,PLAT_Y,P.pos.z);
     for(let k=0;k<S.n;k++){const p=rbIn(c0.clone().addScaledVector(lat,(k-(S.n-1)/2)*S.sp),78);p.y=PLAT_Y;const src=pt(k%2?'wL':'wR');
      const s=K.mesh(AG_SPG,RB_COL.go,.95),b=K.beam(C(3,.35,.3),.2),r=K.mesh(AG_SPR,C(3,.35,.3),.6);s.m.position.copy(src);r.m.position.set(p.x,PLAT_Y+.1,p.z);r.m.rotation.x=-Math.PI/2;
      L.push({p,top:p.clone().setY(PLAT_Y+16),src,s,b,r,done:0});}
     sfx('whoosh',.8);rbClang();}
    L.forEach((o,k)=>{const ft=S.tele+k*S.gap;
     if(t<S.tele){o.s.m.position.lerpVectors(o.src,o.top,easeO(clamp(t/.45,0,1)));o.b.set(o.s.m.position,o.p,true);o.r.m.material.opacity=.35+.3*Math.sin(t*20);return;}
     if(o.done)return;if(t<ft){o.b.set(o.top,o.p,true);return;}
     const u=clamp((t-ft)/.16,0,1);o.s.m.position.lerpVectors(o.top,v3(o.p.x,PLAT_Y+3.4,o.p.z),u);
     if(u>=1){o.done=1;o.b.kill();o.r.kill();burst(o.p,COL.gold,26,10,.5,.7);sfx('boom',.35);shake=Math.max(shake,.35);
      if(!P.dead&&Math.hypot(P.pos.x-o.p.x,P.pos.z-o.p.z)<2.5&&P.pos.y-PLAT_Y<4)hurtPlayer(AG_CFG.dmg.spears,o.p);}});
    if(t>S.tele+S.n*S.gap+.7){L.forEach(o=>burst(o.s.m.position,COL.gold,10,5,.3,.5));A.kill();return true;}};return A;},
  tail(){const A={name:'GOLPE DE CAUDA ESTELAR',cd:1.1};A.upd=(dt,t)=>{pose='tail';tw=t<AG_CFG.tail.tele?-easeO(t/AG_CFG.tail.tele):1;const c=pt('tip');if(t<AG_CFG.tail.tele)emit(c.x,c.y,c.z,rnd(-2,2),rnd(1,3),rnd(-2,2),RB_COL.go,.8,.4);
    A.ev(AG_CFG.tail.tele,'h',()=>{const y=PLAT_Y,f=v3(c.x-head.p.x,0,c.z-head.p.z).normalize(),p=v3(c.x,y,c.z);K.ring(p,{r:1,v:20,max:16,dmg:AG_CFG.dmg.tail,col:RB_COL.go,h:1.4});sfx('heavy');sfx('boom',.6);shake=Math.max(shake,.7);burst(p,COL.gold,40,12,.6,1);});if(t>1.3){tw=0;return true;}};return A;}};
 // transição e contingência
 function trans(){K.cancel();clearBullets();K.tr=.001;B.stunT=0;setState(B,'idle',2);}
 function emergency(){if(K.emer)return;K.emer=true;K.cancel();setState(B,'idle',1);rbBell(520,.25);setTimeout(()=>rbBell(520,.25),260);const f=head.p.clone();const L=K.beam(RB_COL.go,.5);head.p.set(0,floorM(),-4);B.hv.set(0,0,0);L.set(f,head.p);L.upd=()=>{L.set(f,head.p);if(L.t>.6)L.kill();};flash(.3,.4);
  K.ring(v3(0,PLAT_Y,-4),{r:2,v:26,max:60,dmg:AG_CFG.dmg.emer,col:RB_COL.go,h:1.5});sfx('boom',1);shake=1.2;B.speedMul=AG_CFG.boost;toast('CONTINGÊNCIA DE EMERGÊNCIA<small>pule a onda · ritmo +15%</small>',2);}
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
  if(B.cd<=0){const D=B.dragon,dx=P.pos.x-B.sph[1].p.x,dz=P.pos.z-B.sph[1].p.z,d=Math.hypot(dx,dz),back=D&&Math.cos(Math.atan2(dx,dz)-D.yaw)<-.2&&d<12;K.start(ATK[back?'tail':K.pick(p2()?['dash','hands','gears','sand','spears']:['dash','hands','gears','sand'])]());}};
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
const AE_CFG={move:36,phase2:.5,ult:.35,crit:.15,term:.05,stun:1.4,mult:1.25,punish:.7,tr:2,death:5.2,pil:{hits:4,cd:16,bonus:.05},spd:{p1:1.15,p2:1.25,crit:1.35},cd:{crit:.3},rings:{n:4,iv:.45,spin:.9},canon:{wind:1.5,beam:4,w:5.75,wave:.6,waveN:12,chase:.82,chaseT:.95,minChase:8,dmg:130,termMul:1.3},passive:{iv:1.6,n:6},termCrit:1.5};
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
MAKERS[3]=(mk=>function(){const B=mk(),K=rbKit(B);let ready=false,pose='',gemOn=[],sg=0,kd=0,fold=0,spread=0,lay=0;B.rework='ae';B.title='Regente da Ressonância Áurica';const FL=3.6;B.phase=1;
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
 // setGem guarda as últimas gemas acesas: elas continuam vulneráveis por AE_CFG.punish s depois do golpe
 const setGem=(...L)=>{gemOn=L;if(L.length)K.lg=L;};const WG=['wing_gem_R1','wing_gem_R2','wing_gem_L1','wing_gem_L2'];
 const live=()=>gemOn.length?gemOn:(K.pw>0&&K.lg&&!K.cur?K.lg:[]);
 function adrOrbs(p){for(let k=0;k<5;k++){const o=glowSprite(k%2?RB_COL.go:RB_COL.cy,1.5);o.position.copy(p).add(v3(rnd(-2,2),rnd(-1,2),rnd(-2,2)));scene.add(o);let t=0;const v=v3(rnd(-8,8),rnd(4,10),rnd(-8,8)),c=new V3();
  addFx({update(dt){t+=dt;pChest(c);const to=c.sub(o.position);v.lerp(to.normalize().multiplyScalar(40),Math.min(1,dt*(t<.3?1:6)));o.position.addScaledVector(v,dt);if(o.position.distanceTo(pChest(new V3()))<1.4||t>2.5){scene.remove(o);o.material.dispose();if(k===0){P.adr=Math.min(100,(P.adr||0)+25);sfx('tick');}return false;}return true;}});}}
 function dissonance(p){if(B.stunT>0||K.dead||K.tr)return;K.cancel();gemOn=[];K.pw=0;pose='';sg=0;B.lookA=undefined;B.stunT=AE_CFG.stun;K.dz=AE_CFG.stun;setState(B,'idle',1.2);burst(p,RB_COL.cy,50,16,.6,1);burst(p,COL.gold,30,12,.6,.9);ringFx(p.clone(),RB_COL.cy,14,.5,true);tone('sawtooth',880,622,.5,.12,AU.rev);tone('sawtooth',932,640,.5,.12,AU.rev);sfx('parry');adrOrbs(p);toast('DISSONÂNCIA<small>acorde quebrado · atordoado · +25% de dano</small>',1.4);}
 B.dissonate=dissonance;
 const hk=()=>B.hp/B.maxHp;
 B.dmgMod=(d,o,p)=>{if(K.dz>0)d*=AE_CFG.mult;if(B.phase>1&&hk()<=AE_CFG.term&&p&&at('chest_gem').distanceTo(p)<3.4)d*=AE_CFG.termCrit;return d;};
 B.onHit=(d,o,p)=>{if(o.dot)return;if(p&&!(B.stunT>0)){const rr=o.reson?3.2:2.35;for(const k of live())if(at(k).distanceTo(p)<rr+(o.melee?1.6:0)||o.beam)return dissonance(at(k));}
  if(p){for(const q of K.pil||[])if(q.hp>0&&q.p.distanceTo(p)<3)hitPil(q);}};
 // melhor gema à vista do golpe: hitBoss acerta a esfera, então a gema ganha esfera própria enquanto brilha
 const gemSph=GM.map(k=>({p:new V3(0,-900,0),r:.01,k}));
 // ---- pilares de eco: esquerda, direita e topo-centro ----
 const PP=[[-40,8],[40,8],[0,-42]];
 K.pil=[];K.pilT=0;
 function pillars(){K.pil.forEach(q=>uKill(q.g));K.pil=PP.map(([x,z],i)=>{const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:0xfde047,emissive:0xeab308,emissiveIntensity:1,metalness:.5,roughness:.15,flatShading:true,transparent:true,opacity:.92});g.add(mesh(new THREE.CylinderGeometry(.5,1.5,8,6),m,0,4,0),mesh(new THREE.OctahedronGeometry(1.3,0),m,0,9,0));for(let k=0;k<3;k++)g.add(meshR(new THREE.ConeGeometry(.5,3,5),m,Math.cos(k*2.1)*1.3,1.3,Math.sin(k*2.1)*1.3,Math.sin(k*2.1)*.4,0,-Math.cos(k*2.1)*.4));g.position.set(x,PLAT_Y-10,z);scene.add(g);return {g,m,hp:AE_CFG.pil.hits,p:v3(x,PLAT_Y+4,z),i,cd:0,t:0};});sfx('heavy');sfx('chime');}
 function hitPil(q){if(q.cd>0||q.hp<=0)return;q.cd=.16;q.hp--;q.m.emissiveIntensity=4;burst(q.p,COL.gold,20,9,.4,.7);sfx('hit');if(q.hp<=0){dfDebris(q.p.clone(),20,RB_COL.go,{geo:'oct',speed:14,grav:14,s0:.3,s1:.9});sfx('parry');sfx('boom',.5);q.g.visible=false;
   // Colapso de Pilar: quebrar um pilar enquanto ele conjura → Onda de Dissonância
   if(K.cur&&!K.tr&&!K.dead){const p=q.p.clone();K.cancel();gemOn=[];sg=0;B.lookA=undefined;pose='';B.hp=Math.max(1,B.hp-B.maxHp*AE_CFG.pil.bonus);ringFx(p,RB_COL.go,60,.8,false);shockRing(v3(p.x,PLAT_Y,p.z),40,40,0,RB_COL.cy);B.stunT=Math.max(B.stunT,.6);setState(B,'idle',.9);shake=.8;tone('sawtooth',660,330,.6,.12,AU.rev);dmgText(B.focus(new V3()).add(v3(0,3,0)),'ONDA DE DISSONÂNCIA −5%','weak');toast('ONDA DE DISSONÂNCIA<small>conjuração interrompida · −5% de vida</small>',1.6);}
   if(K.pil.every(z=>z.hp<=0)){K.pilT=AE_CFG.pil.cd;toast('PILARES DE ECO DESTRUÍDOS',1.2);}}}
 B.hitPillars=(p,r)=>{for(const q of K.pil)if(q.hp>0&&Math.hypot(q.p.x-p.x,q.p.z-p.z)<r+1.6&&p.y<PLAT_Y+12+r)hitPil(q);};
 function pilTick(dt){for(const q of K.pil){q.t+=dt;q.cd-=dt;q.g.position.y=lerp(q.g.position.y,PLAT_Y,Math.min(1,dt*6));q.m.emissiveIntensity=lerp(q.m.emissiveIntensity,1,Math.min(1,dt*8));if(q.hp>0){for(const o of pshots)if(Math.hypot(o.pos.x-q.p.x,o.pos.z-q.p.z)<2.3&&o.pos.y<PLAT_Y+11)hitPil(q);for(const o of AW.pr)if(Math.hypot(o.pos.x-q.p.x,o.pos.z-q.p.z)<2.6&&o.pos.y<PLAT_Y+11)hitPil(q);if(P.atkT<.12&&Math.hypot(P.pos.x-q.p.x,P.pos.z-q.p.z)<6.5)hitPil(q);if(TES.alive>0&&P.weapon===4&&pointSegDist(q.p,TES.tip,TES.end)<2.4){q.cd=Math.max(q.cd,0);hitPil(q);}}}
  if(B.phase>1&&K.pilT>0&&(K.pilT-=dt)<=0)pillars();}
 const clearPil=()=>{K.pil.forEach(q=>uKill(q.g));K.pil=[];K.pilT=0;};
 const gapsFor=c=>{const a=Math.atan2(-(P.pos.z-c.z),P.pos.x-c.x);return [a+rnd(-.9,.9),a+Math.PI+rnd(-.9,.9)];};
 // eco dos pilares (AE-01 e AE-06): anel menor + laser fino até o próximo pilar 0,6 s depois
 function echo(){K.pil.forEach((q,i)=>{if(q.hp<=0)return;K.ring(v3(q.p.x,PLAT_Y,q.p.z),{v:16,max:24,dmg:70,col:RB_COL.go,gaps:gapsFor(q.p),gw:.5});
  const o=K.pil[(i+1)%K.pil.length];let bm=null;const L=K.add({t:0});
  L.kill=()=>{const b=bm;bm=null;if(b&&K.fx.includes(b))b.kill();K.rm(L);};
  L.upd=dt=>{if(q.hp<=0||o.hp<=0){L.kill();return;}const a=v3(q.p.x,PLAT_Y+2.4,q.p.z),b=v3(o.p.x,PLAT_Y+2.4,o.p.z);if(!bm)bm=K.beam(RB_COL.go,.3);
   if(L.t<.6)bm.set(a,b,true);else{bm.set(a,b,false);if((L.tk=(L.tk||0)-dt)<=0){L.tk=.3;bm.hit(75);}}if(L.t>1.3)L.kill();};});}
 const go=(x,y,z,sp,dt,tn)=>steer(B.pos,B.vel,tmpB.set(x,y,z),sp,tn||2.6,dt);
 const body=(d,r)=>{if(!P.dead&&pChest(tmpC).distanceTo(B.sph[0].p)<(r||4.4)){hurtPlayer(d,B.pos);return true;}return false;};
 const ATK={
  // AE-01
  diap(){const A={name:'RESSONÂNCIA DE DIAPASÃO DUPLA',cd:.9,n:0};const R=AE_CFG.rings;A.upd=(dt,t)=>{pose='plant';if(t<.7){setGem('chest_gem');const v=rbFlat(B.pos);go(P.pos.x-v.x*14,PLAT_Y+FL,P.pos.z-v.z*14,AE_CFG.move,dt,6);A.ev(.05,'a',()=>tone('sine',220,440,.8,.12,AU.rev));return;}setGem();
    if(A.n<R.n&&t>.7+A.n*R.iv){A.n++;const c=v3(B.pos.x,PLAT_Y,B.pos.z);K.ring(c,{v:22,max:60,dmg:95,col:RB_COL.cy,gaps:gapsFor(c),gw:.38,spin:(A.n%2?1:-1)*R.spin});rbBell(330+A.n*110,.14);sfx('whoosh',.3);
     for(const w of ['wing_tip_L','wing_tip_R'])aimedFan(at(w),B.phase>1?5:3,.2,32,{col:RB_COL.cy,dmg:60,r:.4},true);
     if(A.n===1)echo();}
    return t>.7+R.n*R.iv+.3;};return A;},
  // AE-02
  swoop(){const A={name:'RASANTE CRUZADO & GRADE DE PENAS',cd:.85};let pass=-1,f=null,e=null,ax=null,t0=0,h=0,acc=0;const fe=[],D=.62;
   function feather(p,a){const g=new THREE.Group(),m=mesh(new THREE.OctahedronGeometry(.45,0),rbMat(RB_COL.go,.9));m.scale.set(.5,2.4,.5);g.add(m);g.position.set(p.x,PLAT_Y+2.2,p.z);const q=K.grp(g);q.ax=a.clone();q.upd=d=>{g.rotation.y+=d*3;m.material.opacity=.6+.3*Math.sin(q.t*20);};fe.push(q);}
   function detonate(){sfx('boom',.6);rbBell(880,.12);for(const q of fe){if(!q.g)continue;const p=q.g.position.clone(),n=v3(-q.ax.z,0,q.ax.x);dfColumn(v3(p.x,PLAT_Y,p.z),RB_COL.cy,1.2,10,.4);for(const s of [-1,1])bullet(p.x,PLAT_Y+1.6,p.z,n.x*s*17,0,n.z*s*17,{col:s>0?RB_COL.cy:RB_COL.go,dmg:75,r:.5,life:3});if(!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<2&&P.pos.y<PLAT_Y+10)hurtPlayer(90,p);q.kill();}fe.length=0;}
   A.upd=(dt,t)=>{if(t<.65){pose='wind';setGem(...WG);go(B.pos.x,PLAT_Y+5,B.pos.z,12,dt);return;}setGem();
    if(pass<0||(pass<1&&t-t0>D)){pass++;t0=t;h=0;acc=0;const c=v3(P.pos.x,0,P.pos.z);ax=pass===0?rbFlat(B.pos):v3(-ax.z,0,ax.x);// a 2ª passada é perpendicular: um X sobre o jogador
     e=rbIn(v3(c.x+ax.x*40,PLAT_Y+3,c.z+ax.z*40),66);if(pass===0){f=B.pos.clone();f.y=PLAT_Y+3;}else{f=rbIn(v3(c.x-ax.x*40,PLAT_Y+3,c.z-ax.z*40),66);burst(B.pos,RB_COL.cy,30,12,.5,.6);B.pos.copy(f);burst(f,RB_COL.go,30,12,.5,.6);}sfx('whoosh',1.2);sfx('roar',1.5);}
    const q=(t-t0)/D;
    if(q<1){pose='glide';const o=B.pos.clone();B.pos.lerpVectors(f,e,easeIO(q));B.vel.subVectors(B.pos,o).divideScalar(Math.max(dt,1e-3));if(!h&&body(115,4.6))h=1;
     acc+=B.pos.distanceTo(o);if(acc>3.6){acc=0;feather(B.pos,ax);}return;}
    B.vel.multiplyScalar(.9);pose='';if(pass<1)return;
    if(!A.det){if(t-t0-D>=.65){A.det=1;detonate();}return;}
    return t-t0-D>1.1;};return A;},
  // AE-03
  shards(){const A={name:'CONSTELAÇÃO DE ESTILHAÇOS',cd:.85};let c=null,nv=0;const p2=B.phase>1;A.upd=(dt,t)=>{const v=rbFlat(B.pos);go(P.pos.x-v.x*20,PLAT_Y+8,P.pos.z-v.z*20,AE_CFG.move*.6,dt);if(t<.65){pose='fwd';setGem(...WG);return;}setGem();
    if(nv<(p2?2:1)&&t>=.65+nv*.95){nv++;const c=pChest(new V3());const N=9,R=9,a0=Math.random()*6.283;sfx('slash');sfx('chime');
     for(let k=0;k<N;k++){const src=at(k%2?'wing_tip_L':'wing_tip_R'),g=new THREE.Group(),m=mesh(new THREE.OctahedronGeometry(.7,0),rbMat(RB_COL.cy,.95));m.scale.set(.6,.6,2.2);g.add(m);g.position.copy(src);
      const q=K.grp(g),a=a0+k/N*6.283,from=src.clone(),bow=k%2?v3(0,7,0):v3(0,2,0);let ang=a,z=0;
      q.upd=dd=>{const T=q.t;
       if(T<.55){const u=easeO(T/.55);g.position.lerpVectors(from,tmpA.set(c.x+Math.cos(a)*R,c.y,c.z+Math.sin(a)*R),u).addScaledVector(bow,Math.sin(u*Math.PI));} // dois arcos sobrepostos
       else if(T<1){ang=a+(T-.55)*2.6;g.position.set(c.x+Math.cos(ang)*R,c.y,c.z+Math.sin(ang)*R);g.lookAt(c);} // param no ar ao redor e giram em bloco
       else{if(!z){z=1;if(k===0)sfx('zap');}const rr=R-(T-1)*15;ang+=dd*(2.6+(R-rr)*.35);g.position.set(c.x+Math.cos(ang)*rr,c.y,c.z+Math.sin(ang)*rr);g.lookAt(c);if(rr<=.3){burst(g.position,RB_COL.cy,8,6,.3,.4);q.kill();return;}} // espiral fechada
       emit(g.position.x,g.position.y,g.position.z,0,0,0,RB_COL.cy,.5,.3);
       if(!P.dead&&g.position.distanceTo(pChest(tmpC))<1.35){const r=hurtPlayer(85,g.position);if(r!=='dodge'){q.kill();return;}}};}}
    return t>(p2?3.45:2.5);};return A;},
  // AE-04
  breath(){const A={name:'SOPRO DE FREQUÊNCIA & ONDAS DE CHOQUE',cd:.95};let a0=0,s=1,tk=0,cone=null;A.kill=()=>{if(cone)cone.kill();cone=null;};
   A.upd=(dt,t)=>{pose='breath';if(t<.8){setGem('head_gem');go(B.pos.x,PLAT_Y+FL+1.5,B.pos.z,18,dt);const m=at('mouth'),h=at('head_gem');emit(lerp(h.x,m.x,Math.random()),lerp(h.y,m.y,Math.random()),lerp(h.z,m.z,Math.random()),0,0,0,RB_COL.go,.7,.2);const v=rbFlat(B.pos);a0=Math.atan2(v.x,v.z);return;}setGem();B.vel.multiplyScalar(.9);
    if(!cone){s=Math.random()<.5?1:-1;const g=new THREE.ConeGeometry(1,1,24,1,true);g.translate(0,-.5,0);g.rotateX(-Math.PI/2);cone=K.mesh(g,RB_COL.go,.28);sfx('roar',1.4);}
    // 3 ondas de choque crescentes pelo chão, uma a cada batida de asa
    for(let i=0;i<(B.phase>1?6:3);i++)A.ev(.85+i*.5,'w'+i,()=>{shockRing(v3(B.pos.x,PLAT_Y,B.pos.z),40+i*10,20+i*5,90,i%2?RB_COL.cy:RB_COL.go);sfx('whoosh',.7+i*.2);});
    const u=(t-.8)/1.6,a=a0+s*lerp(-1.05,1.05,u<=1?u:2-u),m=at('mouth'),D=34,e=v3(m.x+Math.sin(a)*D,PLAT_Y,m.z+Math.cos(a)*D);B.lookA=a;
    if(cone.m){cone.m.position.copy(m);cone.m.lookAt(e);const L=m.distanceTo(e);cone.m.scale.set(7,7,L);cone.m.material.opacity=.2+.1*Math.random();}
    for(let k=0;k<5;k++){const r=Math.random();emit(lerp(m.x,e.x,r)+rnd(-5,5)*r,lerp(m.y,e.y,r)+rnd(-1,2)*r,lerp(m.z,e.z,r)+rnd(-5,5)*r,Math.sin(a)*14,rnd(0,3),Math.cos(a)*14,k%2?RB_COL.go:RB_COL.cy,.7,.4);}
    tk-=dt;const dx=P.pos.x-m.x,dz=P.pos.z-m.z,d=Math.hypot(dx,dz);if(tk<=0&&!P.dead&&d<D&&d>1.5&&P.pos.y<PLAT_Y+4+(1-d/D)*4&&Math.abs(wrapA(Math.atan2(dx,dz)-a))<.21){tk=.45;hurtPlayer(85,m);}
    if(u>=(B.phase>1?2:1)){A.kill();B.lookA=undefined;return true;}};return A;},
  // AE-05
  waltz(){const A={name:'VALSA DAS GARRAS CELESTIAIS',cd:.85};const side=Math.random()<.5?1:-1;
   const tp=s=>{const v=rbFlat(B.pos),n=v3(-v.z,0,v.x).multiplyScalar(s*7.5);burst(B.pos,RB_COL.cy,26,10,.4,.6);B.pos.copy(rbIn(v3(P.pos.x+n.x,PLAT_Y+FL,P.pos.z+n.z),64));B.vel.set(0,0,0);burst(B.pos,RB_COL.go,26,10,.4,.6);B.lookA=Math.atan2(P.pos.x-B.pos.x,P.pos.z-B.pos.z);sfx('whoosh',1.6);};
   const slash=()=>{const p=B.pos.clone(),v=rbFlat(p),a=Math.atan2(v.x,v.z);B.lookA=a;const g=new THREE.Group(),m=new THREE.Mesh(awArc,rbMat(RB_COL.cy,.9));m.scale.setScalar(2.4);g.add(m);g.position.set(p.x,PLAT_Y+1.6,p.z);g.rotation.y=a;const q=K.grp(g);q.upd=()=>{m.material.opacity=.9*Math.max(0,1-q.t/.3);if(q.t>.3)q.kill();};sfx('slash');
    if(!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<9.5&&Math.abs(P.pos.y-PLAT_Y)<5)hurtPlayer(110,p);};
   A.kill=()=>{sg=0;B.lookA=undefined;};
   A.upd=(dt,t)=>{if(t<.6){pose='wind';setGem(...WG);go(B.pos.x,PLAT_Y+FL+1,B.pos.z,10,dt);return;}setGem();
    A.ev(.6,'t1',()=>tp(side));A.ev(.88,'s1',slash);A.ev(1.1,'t2',()=>tp(-side));A.ev(1.38,'s2',slash);
    A.ev(1.5,'l',()=>{A.lv=rbFlat(B.pos).multiplyScalar(40);sfx('whoosh',1.3);});if(A.lv&&t<1.7){B.pos.addScaledVector(A.lv,dt);rbIn(B.pos,64);B.vel.copy(A.lv);pose='glide';}A.ev(1.7,'s3',slash);
    if(t>1.85&&t<2.3){pose='spin';sg+=dt*16;A.ev(2.05,'w',()=>{aimedFan(B.focus(new V3()),7,.2,30,{col:RB_COL.wh,dmg:85,r:.65},true);sfx('whoosh',1);});}
    if(t>2.45){A.kill();return true;}};return A;},
  // AE-06
  dive(){const A={name:'MERGULHO SÔNICO EM CRUZ',cd:.9};let f=null,to=null;A.upd=(dt,t)=>{if(t<.7){pose='wind';setGem('chest_gem','head_gem');go(B.pos.x,PLAT_Y+13+FL,B.pos.z,36,dt,5);const c=pChest(new V3());if(Math.random()<.5)emit(c.x+rnd(-2,2),c.y,c.z+rnd(-2,2),0,2,0,RB_COL.go,.6,.4);return;}setGem();
    if(!f){f=B.pos.clone();to=rbIn(v3(P.pos.x,PLAT_Y+3,P.pos.z),64);sfx('whoosh',1);}const u=(t-.7)/.32;if(u<1){pose='glide';const o=B.pos.clone();B.pos.lerpVectors(f,to,easeI(u));B.vel.subVectors(B.pos,o).divideScalar(Math.max(dt,1e-3));if(!A.h&&body(125,4.4))A.h=1;return;}
    A.ev(1.02,'i',()=>{B.vel.set(0,0,0);sfx('boom',.9);shake=1.1;breakTiles(v3(to.x,PLAT_Y,to.z),3,6);echo();const p=v3(to.x,PLAT_Y,to.z);ringFx(p.clone().add(v3(0,.4,0)),RB_COL.go,12,.4,false);for(let k=0;k<4;k++){const a=k*1.571+.785,d=v3(Math.sin(a),0,Math.cos(a)),g=new THREE.Group(),m=new THREE.Mesh(awArc,rbMat(k%2?RB_COL.cy:RB_COL.go,.85));m.scale.set(1.6,1,1.6);g.add(m);g.position.copy(p);g.rotation.y=a;const q=K.grp(g);let h=0;q.upd=dd=>{g.position.addScaledVector(d,30*dd);m.material.opacity=.85*clamp((1.6-q.t)*2,0,1);const r=tmpA.subVectors(P.pos,g.position),al=r.dot(d),sd=r.x*d.z-r.z*d.x;if(!h&&!P.dead&&Math.abs(al)<1.1&&Math.abs(sd)<3.6&&P.pos.y<PLAT_Y+2.2){h=1;hurtPlayer(100,g.position);}if(q.t>1.6)q.kill();};}});
    A.ev(1.2,'s',()=>{if(Math.hypot(P.pos.x-B.pos.x,P.pos.z-B.pos.z)<9&&P.pos.y<PLAT_Y+6){A.spin=1;sfx('slash');}});if(A.spin&&t<1.65){pose='spin';sg+=dt*14;A.ev(1.38,'sp',()=>{K.ring(v3(B.pos.x,PLAT_Y,B.pos.z),{r:2,v:26,max:10,dmg:90,col:RB_COL.cy,h:3});});}
    if(t>1.9){sg=0;if(B.phase>1&&!A.second){const n=ATK.dive();n.name='';n.second=1;K.start(n);}return true;}};return A;},
  // AE-07
  prison(){const A={name:'PRISÃO ACÚSTICA TRIANGULAR',cd:.9};const E=[];let c=null,a0=0,links=[];
   A.kill=()=>{links.forEach(l=>{if(K.fx.includes(l))l.kill();});E.forEach(b=>{if(K.fx.includes(b))b.kill();});links=[];E.length=0;};
   A.upd=(dt,t)=>{go(B.pos.x,PLAT_Y+9,B.pos.z,10,dt);
    if(t<.75){pose='spread';setGem(...WG);if(!links.length)for(const q of K.pil)if(q.hp>0)links.push(Object.assign(K.beam(RB_COL.go,.12),{q,w:WG[links.length%4]}));for(const l of links)l.set(at(l.w),v3(l.q.p.x,PLAT_Y+9,l.q.p.z),true);return;}
    if(links.length){links.forEach(l=>l.kill());links=[];}setGem();
    if(!c){c=v3(P.pos.x,PLAT_Y+1.5,P.pos.z);a0=Math.random()*6.283;for(let k=0;k<3;k++)E.push(K.beam(RB_COL.go,.35));sfx('zap');rbBell(440,.14);}
    const u=clamp((t-.75)/2.2,0,1),r=lerp(30,4,u),ang=a0+u*1.6,V=[0,1,2].map(k=>v3(c.x+Math.cos(ang+k*2.094)*r,c.y,c.z+Math.sin(ang+k*2.094)*r));
    E.forEach((b,k)=>b.set(V[k],V[(k+1)%3],false));A.tk=(A.tk||0)-dt;if(A.tk<=0){A.tk=.25;E.forEach(b=>b.hit(90));}
    A.ft=(A.ft||0)-dt;if(A.ft<=0&&u<1){A.ft=.42;aimedFan(at('mouth'),3,.12,34,{col:RB_COL.cy,dmg:70,r:.45},true);sfx('zap',.4);}
    if(u>=1){A.kill();return true;}};return A;},
  // AE-08
  vortex(){const A={name:'TURBILHÃO DE PENAS & VÓRTICE ÁURICO',cd:.85,n:0};let c=null,g=null;
   A.upd=(dt,t)=>{go(c?c.x:B.pos.x,PLAT_Y+10,c?c.z:B.pos.z,14,dt);
    if(t<.7){pose='wind';setGem('wing_gem_R1','wing_gem_L1');A.ev(.1,'w',()=>sfx('whoosh',.8));A.ev(.45,'w2',()=>sfx('whoosh',1.1));return;}setGem();pose='spread';
    if(!c){c=v3(B.pos.x,PLAT_Y+3,B.pos.z);const gr=new THREE.Group();for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.TorusGeometry(3+k*2.2,.09,5,48),rbMat(k%2?RB_COL.cy:RB_COL.go,.7));m.rotation.x=Math.PI/2;gr.add(m);}gr.position.set(c.x,PLAT_Y+.5,c.z);g=K.grp(gr);g.upd=d=>{gr.children.forEach((m,k)=>m.rotation.z+=d*(k%2?-2:2.5));};sfx('portal');}
    const q=t-.7;
    if(q<3){const v=tmpA.set(c.x-P.pos.x,0,c.z-P.pos.z),d=v.length();if(d>2&&d<60)P.vel.addScaledVector(v.normalize(),20*dt);if(P.pos.y>PLAT_Y+.6)P.vel.y+=Math.sin(B.t*5)*14*dt;}// corrente instável
    A.rt=(A.rt||0)-dt;if(q<2.6&&A.rt<=0){A.rt=.12;A.n++;for(let s=0;s<3;s++){const a=A.n*.32+s*2.094;bullet(c.x+Math.cos(a)*2,PLAT_Y+1.6,c.z+Math.sin(a)*2,Math.cos(a)*7,0,Math.sin(a)*7,{col:A.n%2?RB_COL.go:RB_COL.cy,dmg:65,r:.5,acc:.9,spin:.5,life:5});}}
    A.fr=(A.fr||0)-dt;if(q<2.8&&A.fr<=0){A.fr=.22;const x=P.pos.x+rnd(-7,7),z=P.pos.z+rnd(-7,7);bullet(x,P.pos.y+16,z,0,-36,0,{col:RB_COL.go,dmg:60,r:.5,delay:.4,life:2});}
    if(q>3.2){if(g&&g.g)g.kill();return true;}};return A;},
  // SUPREMO: Cânone do Zênite
  canon(mul){mul=mul||1;const U=AE_CFG.canon,A={name:mul>1?'ÚLTIMO ACORDE — CÂNONE DO ZÊNITE':'RÉQUIEM DA SINFONIA ÁURICA — CÂNONE DO ZÊNITE',cd:mul>1?.2:1.1};let core=null,hal=null,orb=null,links=[],tp=null,wv=0,tk=0,rf=0;
   const kill=()=>{for(const o of [core,hal,orb,...links])if(o&&K.fx.includes(o))o.kill();core=hal=orb=null;links=[];B.lookA=undefined;};A.kill=kill;
   A.upd=(dt,t)=>{const m=at('mouth');
    if(t<U.wind){pose='spread';setGem(...GM);go(0,PLAT_Y+14,-34,30,dt,4);B.lookA=Math.atan2(P.pos.x-B.pos.x,P.pos.z-B.pos.z);const k=t/U.wind,oc=at('chest_gem').lerp(m,.5);
     if(!orb){orb=K.mesh(ballGeo,RB_COL.wh,.85);tone('sawtooth',55,55,2,.14,AU.rev);tone('sine',110,110,2,.12,AU.rev);tone('sine',165,165,2,.08,AU.rev);
      for(const q of K.pil)if(q.hp>0)links.push(Object.assign(K.beam(RB_COL.go,.15),{src:v3(q.p.x,PLAT_Y+9,q.p.z)}));for(const g of GM)if(g!=='chest_gem')links.push(Object.assign(K.beam(RB_COL.cy,.08),{gem:g}));}
     if(orb.m){orb.m.position.copy(oc);orb.m.scale.setScalar(.5+k*3.2+Math.sin(t*30)*.15);}
     for(const l of links)l.set(l.src||at(l.gem),oc,true);
     rf-=dt;if(rf<=0){rf=.15;ringFx(oc.clone(),k>.5?RB_COL.go:RB_COL.cy,6+k*8,.3,true);}
     return;}
    if(orb){for(const o of [orb,...links])if(K.fx.includes(o))o.kill();orb=null;links=[];setGem();}
    const q=t-U.wind;
    if(!core){hal=K.beam(RB_COL.cy,U.w);core=K.beam(RB_COL.wh,U.w*.5);const pc=pChest(new V3()),sd=v3(-(pc.z-m.z),0,pc.x-m.x).normalize().multiplyScalar(22*(Math.random()<.5?1:-1));tp=pc.add(sd);shake=1.2;flash(.35,.4);sfx('boom',.7);sfx('roar',1);}
    // o ponto de mira persegue o jogador mais devagar que ele (correndo/voando dá para fugir; parado, ele alcança)
    const pc=pChest(new V3()),tv=pc.clone().sub(tp),tl=tv.length(),vs=Math.max(U.minChase*mul,P.vel.length()*(mul>1?U.chaseT:U.chase));if(tl>1e-3)tp.addScaledVector(tv,Math.min(1,vs*dt/tl));
    const d=tp.clone().sub(m).normalize(),e=m.clone().addScaledVector(d,150);B.lookA=Math.atan2(d.x,d.z);hal.set(m,e,false);core.set(m,e,false);
    tk-=dt;if(tk<=0&&!P.dead&&pointSegDist(pChest(tmpC),m,e)<U.w*.65+.55){tk=.3;hurtPlayer(U.dmg,m);}
    const n1=v3(-d.z,0,d.x).normalize(),n2=n1.clone().cross(d);for(let k=0;k<6;k++){const s=Math.random()*90,ph=s*.35-t*14+(k%2)*Math.PI,p=m.clone().addScaledVector(d,s).addScaledVector(n1,Math.cos(ph)*U.w*.9).addScaledVector(n2,Math.sin(ph)*U.w*.9);emit(p.x,p.y,p.z,0,0,0,k%2?RB_COL.cy:RB_COL.go,.8,.25);}// dupla hélice
    wv-=dt;if(wv<=0){wv=U.wave/mul;A.wn=(A.wn||0)+1;const o=at(A.wn%2?'wing_tip_R':'wing_tip_L');ringShot(o,U.waveN,22,{col:A.wn%2?RB_COL.cy:RB_COL.go,dmg:70,r:.55},A.wn*.13,(P.pos.y+1.2-o.y)/1.5);rbBell(523*(1+(A.wn%4)*.25),.08);}
    if(q>U.beam){kill();return true;}};return A;}};
 function crack(){toast('RESSONÂNCIA CRÍTICA — CRESCENDO FINAL',2.2);shake=1;sfx('boom',.6);tone('sawtooth',1760,880,.6,.1,AU.rev);GM.forEach(g=>{const p=at(g);burst(p,RB_COL.cy,20,10,.4,.6);burst(p,COL.gold,14,8,.4,.6);});}
 function trans(){K.cancel();clearBullets();gemOn=[];K.tr=.001;B.stunT=0;K.dz=0;sg=0;B.lookA=undefined;setState(B,'idle',2);}
 B.phases=[{at:AE_CFG.phase2,fn:trans}];B.absorb=()=>!!K.tr;
 B.chips=()=>{const c=[rbPh(B)],h=hk();if(K.tr)c.push(['SINFONIA SOBERANA','#fde047']);if(B.phase>1&&h<=AE_CFG.term)c.push(['ÚLTIMO ACORDE · GEMA DO PEITO +50%','#f87171']);else if(B.phase>1&&h<=AE_CFG.crit)c.push(['CRESCENDO FINAL','#f87171']);if(K.dz>0)c.push(['DISSONÂNCIA +25%','#2dd4bf']);if(live().length)c.push(['GEMA EXPOSTA','#22d3ee']);const n=K.pil.filter(q=>q.hp>0).length;if(B.phase>1&&!K.tr)c.push([n?'PILARES DE ECO '+n+'/3':'PILARES EM '+Math.ceil(K.pilT)+' s','#fbbf24']);return c;};
 B.reset=()=>{K.cancel();K.alive=1;K.tr=0;K.t1=0;K.ult=0;K.crit=0;K.cc=0;K.ci=0;K.pr=0;K.pw=0;K.lg=null;gemOn=[];sg=0;K.dz=0;clearPil();B.shieldOn=false;B.lookA=undefined;pose='';B.pos.set(0,PLAT_Y+9,-30);B.vel.set(0,0,0);setState(B,'idle',2);if(B.hp<=B.maxHp*.5+1&&B.phase>1)pillars();};
 B.cleanup=()=>{K.cancel();K.alive=0;gemOn=[];clearPil();K.tr=0;B.lookA=undefined;};
 B.ai=dt=>{const h=hk(),p2=B.phase>1,crit=p2&&h<=AE_CFG.crit;dt*=crit?AE_CFG.spd.crit:p2?AE_CFG.spd.p2:AE_CFG.spd.p1;
  B.st+=dt;K.vw-=dt;K.pw=Math.max(0,(K.pw||0)-dt);K.dz=Math.max(0,(K.dz||0)-dt);K.alive=1;K.tick(dt);pilTick(dt);pose='';
  if(K.tr){const t=K.tr+=dt;pose='spread';go(0,PLAT_Y+8,-2,44,dt,5);if(t>.35&&!K.t1){K.t1=1;gemOn=GM.slice();rbPush(B.pos,24);for(const k of ['wing_tip_R','wing_tip_L'])ringFx(at(k),RB_COL.wh,24,.6,true);sfx('whoosh',1.2);sfx('roar',1.1);shake=1;}if(t>1.1&&K.t1===1){K.t1=2;pillars();}if(t>=AE_CFG.tr){K.tr=0;K.t1=0;gemOn=[];setState(B,'idle',.7);toast('SINFONIA SOBERANA<small>FASE 2 · destrua os 3 Pilares de Eco (4 golpes cada)</small>',2.2);}return;}
  // Crescendo Final: anel passivo de 6 notas pela gema do peito
  if(crit){if(!K.crit){K.crit=1;crack();}K.pr-=dt;if(K.pr<=0){K.pr=AE_CFG.passive.iv;const o=at('chest_gem');ringShot(o,AE_CFG.passive.n,18,{col:RB_COL.cy,dmg:60,r:.5},Math.random()*6.283,(P.pos.y+1.2-o.y)/1.5);rbBell(1047,.06);}
   if(Math.random()<dt*6){const p=at(GM[Math.random()*6|0]);emit(p.x,p.y,p.z,rnd(-6,6),rnd(-2,6),rnd(-6,6),Math.random()<.5?RB_COL.cy:RB_COL.go,.6,.3);}}
  if(K.cur){const A=K.cur;A.t+=dt;if(A.upd(dt,A.t)&&K.cur===A){K.end(crit?AE_CFG.cd.crit:A.cd);K.pw=AE_CFG.punish;}return;}
  B.cd-=dt;B.ang+=dt*(p2?.95:.75);const R=16+Math.sin(B.t*.7)*4;rbIn(tmpD.set(P.pos.x+Math.sin(B.ang)*R,0,P.pos.z+Math.cos(B.ang)*R),60);go(tmpD.x,PLAT_Y+7+Math.sin(B.t*.6)*1.8,tmpD.z,AE_CFG.move,dt,5);
  if(B.cd<=0){
   if(p2&&h<=AE_CFG.term){K.start(ATK.canon(AE_CFG.canon.termMul));return;}           // Último Acorde: cânone em loop, 30% mais rápido
   if(p2&&!K.ult&&h<=AE_CFG.ult){K.ult=1;K.start(ATK.canon(1));return;}               // garantido aos 35%
   if(crit&&!K.cc){K.cc=1;K.start(ATK.canon(1));return;}                               // e de novo ao entrar nos 15%
   if(crit){const C=['waltz','swoop','dive'];K.start(ATK[C[(K.ci++)%3]]());return;}     // AE-05 → AE-02 → AE-06 sem pausa
   const L=p2?['diap','swoop','shards','breath','waltz','dive','prison','vortex']:['diap','swoop','shards','breath','waltz'];if(p2&&K.ult)L.push('canon');K.start(ATK[K.pick(L)]());}};
 const wrapAnim=a=>(dt,b)=>{const s=B.state,st=B.st,sh=B.shieldOn;if(pose==='glide'){B.state='sweep';B.st=.5;}else if(pose==='breath'){B.state='breath';}B.shieldOn=false;try{a(dt,b);}finally{B.state=s;B.st=st;}
   B.shield.visible=false;if(B.lookA!==undefined){B.yaw+=wrapA(B.lookA-B.yaw)*Math.min(1,dt*6);B.root.rotation.y=B.yaw;}if(sg)B.root.rotation.y=B.yaw+sg;
   const M=B.aeM;if(!M)return;const k=Math.min(1,dt*6);spread=lerp(spread,pose==='plant'||pose==='spread'?1:0,k);kd=lerp(kd,pose==='wind'?1:pose==='fwd'?-1:0,k);
   const wl=M.G.wingL.rotation,wr=M.G.wingR.rotation;if(spread>.02){wl.x=lerp(wl.x,-.35,spread);wr.x=lerp(wr.x,.35,spread);}if(Math.abs(kd)>.02){const z=M.G.wingL.position.z>=0?1:-1;wl.y+=-z*kd*.55;wr.y+=z*kd*.55;}
   if(pose==='plant')M.G.torso.rotation.z=lerp(M.G.torso.rotation.z,.28,.8);if(fold>0){const z=M.G.wingL.position.z>=0?1:-1;wl.x=lerp(wl.x,z*.95,fold);wr.x=lerp(wr.x,-z*.95,fold);wl.y=lerp(wl.y,z*.5,fold);wr.y=lerp(wr.y,-z*.5,fold);}if(lay>0)M.G.head.rotation.z=lerp(M.G.head.rotation.z,.75,lay);else if(lay<0)M.G.head.rotation.z-=.5;
   B.root.updateMatrixWorld(true);M.hm.getWorldPosition(B.sph[1].p);M.tm.getWorldPosition(B.sph[2].p);
   if(B.sph.length<9)B.sph.push(...gemSph);
   gemSph.forEach(q=>{const on=live().includes(q.k)&&!K.tr;if(on){q.p.copy(at(q.k));q.r=1.5;}else{q.p.set(0,-900,0);q.r=.01;}});
   GM.forEach((g,i)=>{const s=glow[g];if(!s)return;const on=live().includes(g)||lit[g];s.visible=!!on&&!shat&&B.g.visible;if(on){s.position.copy(at(g));s.scale.setScalar(2.6+Math.sin(B.t*14+i)*.7);s.material.color.copy(i%2&&K.tr?RB_COL.go:Math.sin(B.t*10)>.2?RB_COL.go:RB_COL.cy);}if(B.aep){const gm=B.aep.gems.find(z=>z.name===g);gm.visible=!shat;gm.material.emissiveIntensity=on?4:1.5;}});};
 // a animação do .glb é encaixada em B.anim de forma assíncrona: a propriedade entrega a base crua durante o quadro (sem recursão)
 {const base=B.anim;let cur=base,depth=0;const top=(dt,b)=>{if(depth){base(dt,b);return;}depth=1;try{build();wrapAnim(cur)(dt,b);}finally{depth=0;}};
  Object.defineProperty(B,'anim',{configurable:true,enumerable:true,get(){return depth?base:top;},set(f){cur=f;}});}
 B.detail=(k,t,O,L)=>{L.copy(at('chest_gem'));O.copy(L).add(tmpA.set(Math.sin(B.yaw)*(8-k*2)+1.5,1.2,Math.cos(B.yaw)*(8-k*2)));};
 B.dieAnim=()=>{};
 // entrada "Abertura da Sinfonia Celestial" (6 s)
 B.arrival=()=>{B.phase=1;B.reset();shat=false;fold=0;lay=0;K.dead=0;GM.forEach(g=>lit[g]=0);const p1=v3(0,PLAT_Y+FL,-16),o=new V3(),SC=[523,587,659,784,880,1047];let fx=0;
  const path=t=>{if(t<1.5){const k=t/1.5;return v3(lerp(-150,150,k),PLAT_Y+70,lerp(-170,-130,k));}// passagem alta no horizonte
   const k=clamp((t-1.5)/1.5,0,1),e=easeO(k),a=(1-e)*7.5,R=lerp(55,0,e);return v3(p1.x+Math.sin(a)*R,lerp(PLAT_Y+42,p1.y,e),p1.z+Math.cos(a)*R*.8);};// mergulho em espiral
  return {blendIn:0,blendOut:.6,upd(dt,t){o.copy(B.pos);B.pos.copy(path(t));B.vel.subVectors(B.pos,o).divideScalar(Math.max(dt,1e-3));if(t>3||t<.02)B.vel.set(0,0,0);
    if(t<1.5){fx-=dt;while(fx<=0){fx+=.02;emit(B.pos.x+rnd(-4,4),B.pos.y+rnd(-1,1),B.pos.z+rnd(-4,4),rnd(-1,1),rnd(-2,0),rnd(-1,1),Math.random()<.5?RB_COL.go:RB_COL.cy,1.6,2.5);}}// trilha de penas cristalinas
    pose=t<2.85?'glide':t<3.2?'spread':t<4.8?'plant':'spread';B.lookA=t>3?Math.atan2(P.pos.x-B.pos.x,P.pos.z-B.pos.z):undefined;lay=t>4.8?-1:0;},
   onEnd(){GM.forEach(g=>lit[g]=0);pose='';lay=0;B.lookA=undefined;},shots:[
   {d:1.5,fov:50,on(){fadeTo(0,.4);for(let i=0;i<4;i++)setTimeout(()=>{ringFx(v3(0,PLAT_Y+60,-150),i%2?RB_COL.cy:RB_COL.go,120+i*45,1.4,true);tone('sine',262*(1+i*.25),262*(1+i*.25),1.4,.08,AU.rev);},i*320);},cam:(k,t,O,L)=>{O.set(0,PLAT_Y+3,30);L.copy(B.pos);}},
   {d:1.7,fov:46,on(){sfx('whoosh',1.4);},ev:[[1.45,()=>sfx('whoosh',1)],[1.62,()=>{sfx('heavy');shake=.6;shockRing(v3(0,PLAT_Y,-16),40,30,0,RB_COL.go);for(let i=0;i<48;i++){const a=i/48*6.283;emit(Math.sin(a)*4,PLAT_Y+.5,-16+Math.cos(a)*4,Math.sin(a)*32,1,Math.cos(a)*32,RB_COL.wh,.6,.8);}}]],cam:(k,t,O,L)=>{O.set(-24,PLAT_Y+6,16);L.copy(B.pos);}},
   {d:1.6,fov:38,ev:GM.map((g,i)=>[.08+i*.22,()=>{lit[g]=1;burst(at(g),RB_COL.cy,18,5,.5,.7);tone('sine',SC[i],SC[i],1.4,.12,AU.rev);tone('sine',SC[i]*3,SC[i]*3,.7,.03,AU.rev);}]),cam:(k,t,O,L)=>{B.focus(L);L.y+=1;O.set(L.x+5-k*3,L.y+1.5,L.z+13-k*2);}},
   {d:1.2,fov:54,on(){sfx('roar',1.2);shake=.8;const f=B.focus(new V3());dfNova(f,RB_COL.go,1,34,.8,.4,ballGeo);ringFx(f,RB_COL.go,40,.8,false);ringFx(f.clone(),RB_COL.cy,60,1,true);cineCard(B.no,B.name,B.title);},off(){cineCard(null);},cam:(k,t,O,L)=>{B.focus(L);O.set(-4,PLAT_Y+3,9+k*4);}}]};};
 // morte "Silêncio Áurico" (5,2 s)
 B.aeDeath=()=>{let T=0,c0=null,a0=0,R0=0;const once={},ev=(t,f)=>{if(T>=t&&!once[t]){once[t]=1;f();}};const cut=rbCut(B,[RB_COL.go,RB_COL.cy],'oct',{h:13,w:4,n:3});K.dead=1;B.lookA=0;
  const ORD=['head_gem','wing_gem_R1','wing_gem_L1','wing_gem_R2','wing_gem_L2','chest_gem'],SCD=[1568,1319,1175,988,880,659],o=new V3();
  const tick=dt=>{T+=dt;if(!c0){c0=B.pos.clone();a0=Math.atan2(c0.x,c0.z+6);R0=Math.hypot(c0.x,c0.z+6);}o.copy(B.pos);pose='';
   ev(.01,()=>{K.cancel();clearBullets();clearPil();hitStop=Math.max(hitStop,.18);if(typeof uImpact==='function')uImpact(.18,'#2dd4bf');else flash(.9,.4);tone('sine',1568,1568,1.6,.16,AU.rev);tone('sawtooth',2093,1046,.5,.1,AU.rev);lay=-1;});
   ORD.forEach((g,i)=>ev(.15+i*.12,()=>{const p=at(g);dfDebris(p,10,i%2?RB_COL.go:RB_COL.cy,{geo:'oct',speed:12,grav:8,s0:.06,s1:.25,life:2});burst(p,RB_COL.cy,26,10,.6,.8);burst(p,COL.gold,14,8,.5,.7);tone('sine',SCD[i],SCD[i],1.2,.12,AU.rev);sfx('parry');}));ev(.88,()=>{shat=true;});
   if(T>.9){const k=easeIO(clamp((T-.9)/1.6,0,1)),a=a0+k*4.5,R=R0*(1-k);B.pos.set(Math.sin(a)*R,lerp(c0.y,PLAT_Y+2.8,k),-6+Math.cos(a)*R);B.vel.subVectors(B.pos,o).divideScalar(Math.max(dt,1e-3));if(k<.9)pose='glide';else B.vel.set(0,0,0);
    if(T>2.2){const f=clamp((T-2.2)/.35,0,1);fold=.6*f;lay=f;}}else B.vel.set(0,0,0);
   ev(2.5,()=>{ringFx(v3(0,PLAT_Y+.3,-6),RB_COL.go,50,1,false);shockRing(v3(0,PLAT_Y,-6),45,18,0,RB_COL.cy);tone('sine',262,262,2.5,.1,AU.rev);});
   if(T>2.5&&T<3.6&&Math.random()<.5)emit(rnd(-14,14),PLAT_Y+.4,-6+rnd(-14,14),rnd(-.3,.3),rnd(.6,1.4),rnd(-.3,.3),Math.random()<.5?RB_COL.go:RB_COL.cy,.8,2.2,-.2);
   if(T>=3.5)cut.set(clamp((T-3.5)/1.6,0,1));ev(AE_CFG.death-.08,()=>{B.g.visible=false;rbSpoils(0,-6);toast('RELÍQUIA DA SINFONIA ÁURICA',2);});};
  return {col:C(2.6,1.9,.5),shots:[{d:.9,fov:40,upd:tick,cam:(k,t,O,L)=>{B.focus(L);O.set(L.x+6,L.y+1,L.z+14);}},{d:1.6,fov:50,upd:tick,cam:(k,t,O,L)=>{B.focus(L);O.set(L.x-12,PLAT_Y+7,L.z+18);}},{d:1,fov:46,upd:tick,cam:(k,t,O,L)=>{L.set(0,PLAT_Y+2,-6);O.set(10,PLAT_Y+3,10);}},{d:1.7,fov:42,upd:tick,cam:(k,t,O,L)=>{L.set(0,PLAT_Y+4+k*3,-6);O.set(5-k*2,PLAT_Y+4,12-k);},off(){tick(.2);}}],end(){cut.end();shat=false;fold=0;lay=0;K.dead=0;B.lookA=undefined;}};};
 return B;})(MAKERS[3]);
DEATH.aethelis=B=>B.aeDeath();
