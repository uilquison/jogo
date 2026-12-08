'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 7 — REWORK: Chrono Sever, Acicane de Möbius, Cicatriz Multiversal, Exo-Lança, Lâmina da Ressonância
//  (20 px do roteiro = 1 unidade do mundo)
// =====================================================================
WEAP[0].name='Chrono Sever';WEAP[2].name='Acicane de Möbius';WEAP[5].name='Cicatriz Multiversal';
[0,2,5].forEach(i=>{$('w'+i).querySelector('.n').textContent=WEAP[i].name;});
const AWC={flux:{max:5,per:.08,hold:3.5,dec:2.5},dil:{k:.7,t:2.5},tor:{per:.15,max:2,t:4,win:2},mark:{max:3,t:4,r:6.75,k:1.4},anch:{t:2.2,k:.45},vib:{max:3,t:4.5,k:1.1,r:7,stun:.6,stunCd:4},
 base:{0:12500,2:18000,3:42000,4:7500,5:14000},cd:{0:.4,2:.45,3:.6,4:.1,5:.5},sec:{0:12,2:10,3:10,4:10,5:11}};
const AW={flux:0,fluxT:0,torT:0,tor:0,torWin:0,mark:0,markT:0,anch:0,vib:0,vibT:0,stunCd:0,sec:{0:0,2:0,3:0,4:0,5:0},ech:[],pr:[],sc:[],rw:[],ob:null,node:null,cap:null,dive:null,exo:0,exoT:0,exoTk:0,ndl:0,pul:0,depth:0};
[0,2,3,4,5].forEach(w=>{WEAP[w].cd=AWC.cd[w];WEAP[w].dmg=AWC.base[w];});

// ---------- medidor e recarga do secundário ----------
{const s=document.createElement('style');s.textContent='#awG{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;font:600 11px/1 system-ui,sans-serif;letter-spacing:.12em;color:#e9e4ff;text-shadow:0 0 6px #000;pointer-events:none;z-index:6}#awG i{width:16px;height:6px;border:1px solid var(--c);transform:skewX(-20deg);display:block}#awG i.on{background:var(--c);box-shadow:0 0 8px var(--c)}#awG u{text-decoration:none;opacity:.75}';document.head.appendChild(s);}
const awG=document.createElement('div');awG.id='awG';$('hud').appendChild(awG);let awKey='';
function awHud(){const w=P.weapon;let n=0,m=0,l='';if(w===0){n=AW.flux;m=5;l='FLUXO CRONO';}else if(w===2){n=AW.tor;m=2;l='TORSÃO';}else if(w===3){n=AW.vib;m=3;l='VIBRAÇÃO';}else if(w===5){n=AW.mark;m=3;l='COLAPSO';}else if(w===4){n=AW.exo>=1.6?3:AW.exo>=.8?2:AW.exo>.02?1:0;m=3;l='EXO';}
 const cd=AW.sec[w],k=m?[w,n,cd>0?Math.ceil(cd):0].join():'';if(k===awKey)return;awKey=k;awG.hidden=!m;if(!m)return;awG.style.setProperty('--c',w===4?['#06b6d4','#06b6d4','#22c55e','#f97316'][n]:WEAP[w].hex);
 let h='<u>'+l+'</u>';for(let i=0;i<m;i++)h+='<i class="'+(i<n?'on':'')+'"></i>';h+='<u>'+(cd>0?'['+'X] '+Math.ceil(cd)+'s':'[X] PRONTO')+'</u>';awG.innerHTML=h;}

// ---------- passivas: tudo passa por hitBoss ----------
function awAt(B,at){let b=B.sph[0],d=1e9;for(const s of B.sph){const q=s.p.distanceTo(at);if(q<d){d=q;b=s;}}return b.p;}
{const hb=hitBoss;hitBoss=function(B,base,at,o){if(!B||!B.active||B.dying)return hb.call(this,B,base,at,o);o=o||{};const w=o.w,sl=B.slowT,vu=B.vulnT;
  if(AW.torT>0)base*=1+AWC.tor.per*AW.tor;
  let r;const pc=o.pierce||0;
  if(pc){const a=B.armor,dm=B.dmgMod;B.armor=a*(1-pc);if(dm)B.dmgMod=(d,oo,p,W)=>{const q=dm(d,oo,p,W);return q<=0?0:q<d?lerp(q,d,pc):q;};try{r=hb.call(this,B,base,at,o);}finally{B.armor=a;B.dmgMod=dm;}}
  else r=hb.call(this,B,base,at,o);
  if(!(r>0))return r;
  if(w===0){B.slowT=sl;B.dilT=AWC.dil.t;if(!o.eco){AW.flux=Math.min(AWC.flux.max,AW.flux+1);AW.fluxT=AWC.flux.hold;}}
  else if(w===2){B.vulnT=vu;AW.tor=AW.torT>0?Math.min(AWC.tor.max,AW.tor+1):1;AW.torT=AWC.tor.t;}
  else if(w===5&&!o.nm){AW.markT=AWC.mark.t;if(++AW.mark>=AWC.mark.max){AW.mark=0;awImplode(at.clone());}}
  else if(w===3&&!o.nv){AW.vibT=AWC.vib.t;if(++AW.vib>=AWC.vib.max){AW.vib=0;awRupture(B,at.clone());}}
  return r;};}
// Cicatriz × Devorador: corpo 100%, cabeça 125% (na Ultimate a cabeça mantém o bônus dela)
MAKERS[5]=(mk=>function(){const B=mk(),dm=B.dmgMod,head=B.segs[0];B.dmgMod=(d,o,at,W)=>o&&o.w===5?d*(at.distanceTo(head.p)<7?(B.mode==='ult'?1.5:1.25):1):dm(d,o,at,W);return B;})(MAKERS[5]);
if(G.bosses&&G.bosses[5])console.warn('upd-7: chefes já criados');
{const ub=updateBoss;updateBoss=function(B,dt){B.dilT=(B.dilT||0)-dt;const sm=B.speedMul,vx=P.vel.x,vy=P.vel.y,vz=P.vel.z,hp=P.hp;if(B.dilT>0&&!(B.slowT>0))B.speedMul=sm*AWC.dil.k;const set=B.speedMul;
  ub(B,dt);if(B.speedMul===set)B.speedMul=sm;
  if(AW.anch>0&&P.hp===hp&&(B.id==='devorador'||B.id==='null')){const k=1-AWC.anch.k;P.vel.set(vx+(P.vel.x-vx)*k,vy+(P.vel.y-vy)*k,vz+(P.vel.z-vz)*k);}};}
// gravidade pesada (arenas, aura do Apeiron) pela metade enquanto a Acicane ataca
{const up=updatePlayer;updatePlayer=function(dt){const g0=U_PHYS.g,D=DIM.on?DIM.on.g:1,tot=g0*D,on=AW.torWin>0;if(on&&tot>1)U_PHYS.g=(1+(tot-1)*.5)/D;const inv=on&&VIEW.mode==='quad'&&VIEW.act===0&&!P.flying&&P.dashT<=0;up(dt);U_PHYS.g=g0;if(inv)P.vel.y-=13*dt;};}
const awBoss=()=>{const B=G.boss;return B&&B.active&&!B.dying?B:null;};
function awImplode(p){dfImplode(p,COL.purple,8,.3,10);setTimeout(()=>{if(CN.on)return;uHit(p,AWC.mark.r,AWC.base[5]*AWC.mark.k,5,{rift:true,pierce:1,nm:true,quiet:false,heavy:true});dfNova(p,C(1.2,.4,2.6),.5,AWC.mark.r,.4,.7);ringFx(p.clone(),C(.6,2,3),AWC.mark.r,.4,true);sfx('rift');},260);}
function awRupture(B,p){if(B){uHit(p,3,AWC.base[3]*AWC.vib.k,3,{pierce:1,nv:true,heavy:true,quiet:false});if(AW.stunCd<=0){AW.stunCd=AWC.vib.stunCd;B.stunT=Math.max(B.stunT,AWC.vib.stun);}}
 AW.vib=Math.max(AW.vib,uHit(p,AWC.vib.r,1,3,{nv:true,quiet:true})>1?1:0);for(let k=0;k<3;k++)ringFx(p.clone(),k%2?C(2.8,2,.5):C(.4,2.4,3),5+k*2.5,.35+k*.12,k!==1);dmgText(p.clone().add(v3(0,2,0)),'RUPTURA SÔNICA','info');sfx('parry');shake=Math.max(shake,.4);}

// ---------- projéteis próprios (perfurantes, com curva opcional) ----------
const awNeedle=(()=>{const g=new THREE.ConeGeometry(.16,2.2,4);g.rotateX(Math.PI/2);return g;})(),awCres=(()=>{const g=new THREE.TorusGeometry(1.7,.16,5,26,2.4);g.rotateZ(Math.PI/2-1.2);g.rotateX(Math.PI/2);g.rotateY(-Math.PI/2);return g;})();
const awMob=(()=>{const N=72,ps=[],ix=[];for(let i=0;i<=N;i++){const u=i/N*6.283185;for(const s of [-.34,.34]){const c=1+s*Math.cos(u/2);ps.push(c*Math.cos(u),s*Math.sin(u/2),c*Math.sin(u));}if(i<N){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setIndex(ix);g.computeVertexNormals();return g;})();
const awM={};const awMat=(k,c,o)=>awM[k]||(awM[k]=addMat(c,o||.95));
function awShot(o){const m=new THREE.Mesh(o.geo,o.mat);m.position.copy(o.pos);m.lookAt(tmpA.copy(o.pos).add(o.vel));scene.add(m);AW.pr.push(Object.assign({m,prev:o.pos.clone(),pos:m.position,t:0,life:1.1,r:.8,pierce:1,seen:new Set(),col:COL.white},o,{m,pos:m.position}));return m;}
function awPrTick(dt){const B=awBoss();for(let i=AW.pr.length-1;i>=0;i--){const o=AW.pr[i];o.t+=dt;o.life-=dt;o.prev.copy(o.pos);let dead=o.life<=0;
  if(o.path)dead=o.path(o,dt)||dead;else o.pos.addScaledVector(o.vel,dt);
  if(o.spin)o.m.rotation.z+=dt*o.spin;emit(o.pos.x,o.pos.y,o.pos.z,rnd(-.6,.6),rnd(-.6,.6),rnd(-.6,.6),o.col,.4,.28);
  if(windows.length&&windowBlock(o)&&--o.pierce<=0)dead=true;
  if(o.refr&&XMZ_REFR)XMZ_REFR(o);
  if(B)for(let k=0;k<B.sph.length&&!dead;k++){const s=B.sph[k],key=o.leg?k+1000:k;if(o.seen.has(key)||pointSegDist(s.p,o.prev,o.pos)>s.r+o.r)continue;o.seen.add(key);o.hit=o.pos.clone();hitBoss(B,o.dmg,o.pos.clone(),Object.assign({w:o.w,ranged:true,quiet:true},o.o,o.leg?{pierce:1}:null));if(--o.pierce<=0)dead=true;}
  if(AMB.list.length&&!CN.on)for(const E of AMB.list.slice()){const key=E;if(o.seen.has(key)&&!o.leg||o.seen2&&o.seen2.has(key))continue;if(ambCenter(E,tmpD).distanceTo(o.pos)<E.def.r+o.r){(o.leg?(o.seen2=o.seen2||new Set()):o.seen).add(key);o.hit=o.pos.clone();ambDamage(E,o.dmg*STATS.dmg,WEAP[o.w]);if(--o.pierce<=0)dead=true;}}
  if(!o.path&&o.pos.y<cheapGround(o.pos.x,o.pos.z)-.2)dead=true;
  if(dead){if(o.end)o.end(o);scene.remove(o.m);AW.pr.splice(i,1);}}}
let XMZ_REFR=null;

// ---------- 1 · CHRONO SEVER ----------
function awPointers(from,dir,mul,eco){const b=AWC.base[0]*mul;const go=(a,sp,k,pr,gold)=>awShot({geo:awNeedle,mat:gold?awMat('gold',C(2.8,2,.5)):awMat('cy',C(.4,2.4,2.8)),pos:from.clone(),vel:dir.clone().applyAxisAngle(UP,a).multiplyScalar(sp),dmg:b*k,w:0,pierce:pr,r:.75,life:1.4,col:gold?COL.gold:COL.cyan,o:eco?{eco:true}:null,refr:true});
 go(0,43,.75,3,true);go(.16,38,.55,2);go(-.16,38,.55,2);}
function awEcho(p,ya){const g=new THREE.Group(),m=addMat(C(.4,2.2,2.8),.5),h=WEAP[0].mesh.clone();h.visible=true;h.traverse(o=>{if(o.isMesh)o.material=m;});h.rotation.set(1.1,0,0);h.position.set(.3,-.2,.6);g.add(h);const r=new THREE.Mesh(new THREE.TorusGeometry(.8,.02,4,36),m);g.add(r);g.position.copy(p);g.rotation.y=ya;scene.add(g);return {g,m,kill(){scene.remove(g);m.dispose();r.geometry.dispose();},p,ya,t:0,r};}
function awMelee0(p,ya,mul,eco){const f=v3(Math.sin(ya),0,Math.cos(ya));const c=p.clone().addScaledVector(f,2.6);uHit(c,3.6,AWC.base[0]*mul,0,{melee:true,quiet:eco,eco});hitWindowsR(c,4,0);
 const g=new THREE.RingGeometry(3.2,5.75,32,1,-1.3,2.6),m=addMat(C(.4,2.4,2.8),eco?.45:.8),ms=new THREE.Mesh(g,m);ms.rotation.x=-Math.PI/2;ms.rotation.z=-Math.PI/2+ya;ms.position.copy(p);scene.add(ms);let t=0;addFx({update(dt){t+=dt;m.opacity=(eco?.45:.8)*(1-t/.24);if(t>.24){scene.remove(ms);g.dispose();m.dispose();return false;}return true;}});}
function awChrono(){const p=uChest(),{dir}=uAim(),ya=P.facing;P.atkDur=.26;P.atkCd=AWC.cd[0]/(1+AWC.flux.per*AW.flux);uSlash(5.75,AWC.base[0],0,WEAP[0].col,P.combo%2?-.45:.45);awPointers(p.clone().addScaledVector(dir,1),dir,1,false);cutTrails(p,fwdFlat());sfx('slash');
 const E=awEcho(p,ya);E.dir=dir.clone();E.at=.5;E.go=()=>{awMelee0(E.p,E.ya,.6,true);awPointers(E.p,E.dir,.6,true);sfx('tick');};AW.ech.push(E);}
function awParadox(){const {dir}=uAim();const from=P.pos.clone(),d=dir.clone();if(!P.flying)d.y=Math.max(0,d.y);d.normalize();let t=0,k=0;P.iframe=Math.max(P.iframe,.3);sfx('whoosh',.6);sfx('tick');spawnGhost();
 addFx({update(dt){if(P.dead||CN.on)return false;const q0=Math.min(1,t/.18);t+=dt;const q=Math.min(1,t/.18);P.pos.addScaledVector(d,(q-q0)*10.5);const gy=getGround(P.pos.x,P.pos.z,P.pos.y+1);if(P.pos.y<gy)P.pos.y=gy;
  while(k<3&&q>=(k+1)/3-.01){k++;const E=awEcho(uChest(),P.facing);E.at=1+(1-q)*.18;E.go=()=>{const a=aimPoint(120).p.clone().sub(E.p).normalize();awPointers(E.p,a,.85/.75,true);ringFx(E.p.clone(),C(2.8,2,.5),3,.3,true);sfx('slash');};AW.ech.push(E);}
  P.vel.copy(d).multiplyScalar(12);return q<1;}});}

// ---------- 2 · ACICANE DE MÖBIUS ----------
function awMobius(){const W=WEAP[2],b=AWC.base[2];P.atkDur=.3;P.atkCd=AWC.cd[2];AW.torWin=AWC.tor.win;uSlash(6.25,b*.7,2,W.col,P.combo%2?-.35:.35);setTimeout(()=>{if(!P.dead&&!CN.on&&P.weapon===2)uSlash(6.25,b*.7,2,C(.6,1.8,3),P.combo%2?.35:-.35);},120);
 const {a,dir}=uAim(55),o=uChest(),D=Math.max(8,Math.min(45,a.p.distanceTo(o))),T=o.clone().addScaledVector(dir,D),sd=v3(dir.z,0,-dir.x);if(sd.lengthSq()<.01)sd.set(1,0,0);sd.normalize().multiplyScalar((AW.side=-(AW.side||1))*Math.min(9,D*.4));
 const bk=T.clone().addScaledVector(dir,5),dur=.45+D/60,m=awShot({geo:awMob,mat:awMat('mob',C(1.5,.6,3),.85),pos:o.clone(),vel:dir.clone(),dmg:b*.8,w:2,pierce:99,r:1.5,life:9,col:COL.purple,refr:false,
  path(s,dt){const B=awBoss();if(B&&a.e){const f=B.focus(tmpC);if(f.distanceTo(T)<16){T.lerp(f,Math.min(1,dt*4));bk.copy(T).addScaledVector(dir,5);}}
   const u=s.t/dur;if(u<1){const c=tmpA.copy(o).lerp(T,.5).add(sd);const i=1-u;s.pos.set(0,0,0).addScaledVector(o,i*i).addScaledVector(c,2*i*u).addScaledVector(bk,u*u);}
   else{if(!s.leg){s.leg=true;s.seen.clear();s.ret=bk.clone();}const v=u-1,c=tmpA.copy(s.ret).lerp(uChest(),.5).sub(sd),i=1-v,e=uChest();if(v>=1)return true;s.pos.set(0,0,0).addScaledVector(s.ret,i*i).addScaledVector(c,2*i*v).addScaledVector(e,v*v);}
   s.m.rotation.x+=dt*5;s.m.rotation.y+=dt*9;return false;}});m.scale.setScalar(1.25);sfx('slash');}
function awNode(){const a=aimPoint(60),p=a.p.clone();p.y=Math.max(p.y,getGround(p.x,p.z,p.y+1)+2);if(AW.node)uKill2(AW.node.m);const m=new THREE.Mesh(awMob,addMat(C(1.6,.6,3.2),.85));m.position.copy(p);scene.add(m);AW.node={m,p,t:0,tk:0};P.fly=FLY_MAX;P.flyLock=0;if(!P.flying)P.vel.y=Math.max(P.vel.y,12.5);else P.vel.y+=8;ringFx(uChest(),C(1.6,.6,3.2),5,.4,false);burst(p,COL.purple,40,10,.6,.8);sfx('portal');toast('SINGULARIDADE INVERTIDA<small>Voo restaurado</small>',1);}
function awNodeTick(dt){const N=AW.node;if(!N)return;N.t+=dt;N.tk-=dt;AW.torWin=Math.max(AW.torWin,.2);N.m.scale.setScalar(Math.min(1,N.t*4)*(2.4+.2*Math.sin(N.t*8))*clamp((3.5-N.t)*4,.01,1));N.m.rotation.x+=dt*2.4;N.m.rotation.y+=dt*3.6;uPull(N.p,9.25,80,dt);
 const a=rnd(0,6.283),r=rnd(4,9);emit(N.p.x+Math.cos(a)*r,N.p.y+rnd(-3,3),N.p.z+Math.sin(a)*r,-Math.cos(a)*r*2,0,-Math.sin(a)*r*2,COL.purple,.5,.5);
 if(N.tk<=0){N.tk=.3;if(uHit(N.p,9.25,AWC.base[2]*.45,2)&&AW.tor)AW.torT=AWC.tor.t;}if(N.t>=3.5){uKill2(N.m);AW.node=null;}}

// ---------- 3 · CICATRIZ MULTIVERSAL ----------
function awScar(p,n,o){while(AW.sc.length>=8)awScarKill(AW.sc[0]);const m=riftMatBase.clone();m.uniforms.uSeed.value=Math.random()*50;const ms=new THREE.Mesh(riftGeo,m);ms.position.copy(p);ms.scale.setScalar(.75);scene.add(ms);ms.lookAt(camera.position);ms.rotateZ(o&&o.roll!==undefined?o.roll:rnd(-.7,.7));
 const ax=v3(0,1,0).applyQuaternion(ms.quaternion),S={ms,m,p:p.clone(),a:p.clone().addScaledVector(ax,-4),b:p.clone().addScaledVector(ax,4),t:0,life:1.2,n:0,max:n,mesh:ms,auto:o&&o.auto};AW.sc.push(S);burst(p,COL.purple,22,8,.5,.8);sfx('rift');return S;}
function awScarKill(S){const i=AW.sc.indexOf(S);if(i>=0)AW.sc.splice(i,1);scene.remove(S.ms);S.m.dispose();}
function awScarBoom(S,k,r){awScarKill(S);const B=awBoss();if(B&&B.riftCheck)B.riftCheck(S);uHit(S.p,r,AWC.base[5]*k,5,{rift:true,pierce:1,heavy:true,quiet:false});dfNova(S.p,C(1.4,.5,3),1,r,.45,.7);ringFx(S.p.clone(),C(.5,2,3),r,.45,true);burst(S.p,COL.white,30,14,.5,.8);sfx('boom',.5);shake=Math.max(shake,.4);}
function awScarTick(dt){for(const S of AW.sc.slice()){S.t+=dt;S.m.uniforms.uTime.value=clock.elapsedTime;S.m.uniforms.uOpen.value=Math.min(1,S.t/.12)*clamp((S.life-S.t)/.2,0,1);uPull(S.p,6,60,dt);
  if(S.auto){if(S.t>=S.auto)awScarBoom(S,1.15,7.5);continue;}
  if(S.n<S.max&&S.t>=(S.n+.5)*.4){S.n++;const B=awBoss();if(!(B&&B.riftCheck&&B.riftCheck(S)))uHit(S.p,5.25,AWC.base[5]*.45,5,{rift:true,pierce:1});dfNova(S.p,C(.8,.5,2.4),.5,5.25,.3,.35);}
  if(S.t>=S.life)awScarKill(S);}}
function awMulti(){const W=WEAP[5],c=uChest(),{dir}=uAim(),b=AWC.base[5];P.atkDur=.3;P.atkCd=AWC.cd[5];AW.anch=AWC.anch.t;{const f=fwdFlat();uHit(c.clone().addScaledVector(f,3),3.6,b,5,{melee:true,rift:true,pierce:1,quiet:false});hitWindowsR(c.clone().addScaledVector(f,3),4.5,5);swingTrail(C(1.6,.8,3.2),P.facing,P.combo%2?-.6:.6,6,1.4);}
 const p=c.clone().addScaledVector(dir,4.25),gy=getGround(p.x,p.z,p.y+1);if(p.y<gy+2)p.y=gy+2;awScar(p,3);
 awShot({geo:awCres,mat:awMat('cres',C(1.3,.9,3)),pos:c.clone().addScaledVector(dir,1),vel:dir.clone().multiplyScalar(49),dmg:b*.85,w:5,pierce:99,r:1.6,life:1.5,col:C(1.4,.9,3),o:{rift:true,pierce:1},refr:true,end(o){if(o.hit&&!CN.on)awScar(o.hit,3);}});sfx('slash');}
function awBlink(){AW.anch=AWC.anch.t;const a=aimPoint(60);if(AW.sc.length){let S0=AW.sc[0],d=1e9;for(const S of AW.sc){const q=S.p.distanceTo(a.p);if(q<d){d=q;S0=S;}}burst(uChest(),COL.purple,40,10,.5,.8);const gy=getGround(S0.p.x,S0.p.z,S0.p.y+1);P.pos.set(S0.p.x,Math.max(S0.p.y-1.3,gy),S0.p.z);P.vel.set(0,2,0);if(gy<-50&&P.flyLock<=0)P.flying=true;player.position.copy(P.pos);P.iframe=Math.max(P.iframe,.4);P.inv=Math.max(P.inv,.4);for(const S of AW.sc.slice())awScarBoom(S,1.25,8);flash(.2,.25);}
 else{const p=a.p.clone();p.y=Math.max(p.y,getGround(p.x,p.z,p.y+1)+2);for(let k=0;k<3;k++)awScar(p.clone().add(v3(rnd(-.4,.4),rnd(-.4,.4),rnd(-.4,.4))),0,{roll:k*1.047,auto:.5+k*.03});}}

// ---------- 5 · LÂMINA DA RESSONÂNCIA ----------
const awArc=(()=>{const g=new THREE.TorusGeometry(2.2,.35,5,20,Math.PI);return g;})();
function awWave(p,d,mul,dbl){const m=new THREE.Mesh(awArc,addMat(C(2.8,1.9,.5),.9));m.position.copy(p);m.rotation.y=Math.atan2(d.x,d.z);scene.add(m);AW.rw.push({k:'w',m,p:m.position,d:d.clone(),s:0,max:34,v:30,r:2.4,dmg:AWC.base[3]*mul,seen:new Set(),dbl:!!dbl,t:0});}
function awSphere(p){const m=new THREE.Mesh(ballGeo,addMat(C(2.6,1.7,.4),.3));m.position.copy(p);scene.add(m);AW.rw.push({k:'s',m,p:m.position,r:5.75,dmg:AWC.base[3]*.85,seen:new Set(),t:0,max:.9});ringFx(p.clone(),C(2.8,2,.5),6,.5,true);}
function awWaveTick(dt){const B=awBoss(),L=AW.rw;for(let i=L.length-1;i>=0;i--){const o=L[i];o.t+=dt;let dead=false;
  if(o.k==='w'){o.s+=o.v*dt;o.p.addScaledVector(o.d,o.v*dt);const gy=getGround(o.p.x,o.p.z,o.p.y+3);if(gy<-50)dead=true;else o.p.y=gy;o.m.scale.setScalar(o.r/2.4);o.m.material.opacity=.9*clamp((o.max-o.s)/8,0,1);if(Math.random()<.8)emit(o.p.x+rnd(-1,1),o.p.y+.3,o.p.z+rnd(-1,1),0,rnd(3,8),0,COL.gold,.7,.5,9);if(o.s>=o.max)dead=true;}
  else{const k=o.t/o.max;o.m.scale.setScalar(o.r*easeO(Math.min(1,k*2.2)));o.m.material.opacity=.3*(1-k);if(k>=1)dead=true;}
  const R=o.k==='s'?o.r*easeO(Math.min(1,o.t/o.max*2.2)):o.r;
  for(const q of L)if(q!==o&&!q.dbl&&!o.dbl&&q.p.distanceTo(o.p)<q.r+R&&(q.k!=='w'||o.k!=='w'||q.d.dot(o.d)<.7)){for(const z of [o,q]){z.dbl=true;z.r*=2;z.dmg*=1.35;z.seen.clear();}dmgText(o.p.clone().add(v3(0,3,0)),'INTERFERÊNCIA CONSTRUTIVA','info');ringFx(o.p.clone(),C(.4,2.4,3),R*2,.5,true);sfx('chime');}
  if(B&&!o.seen.has(B))for(const s of B.sph){const hit=o.k==='w'?Math.hypot(s.p.x-o.p.x,s.p.z-o.p.z)<s.r+R&&Math.abs(s.p.y-o.p.y)<s.r+R+3:s.p.distanceTo(o.p)<s.r+R;if(hit){o.seen.add(B);hitBoss(B,o.dmg,s.p.clone(),{w:3,ranged:true,quiet:true});break;}}
  if(AMB.list.length&&!CN.on)for(const E of AMB.list.slice())if(!o.seen.has(E)&&ambCenter(E,tmpD).distanceTo(o.p)<E.def.r+R){o.seen.add(E);ambDamage(E,o.dmg*STATS.dmg,WEAP[3]);}
  if(dead){uKill2(o.m);L.splice(i,1);}}}
function awRes(){const W=WEAP[3],c=uChest(),f=fwdFlat(),beat=!!AU.track&&beatInfo().dist<.12;P.atkDur=.36;P.atkCd=AWC.cd[3];uSlash(6.5,AWC.base[3]*(beat?1.35:1),3,W.col,P.combo===2?1.3:(P.combo?-.5:.5),true);clearBulletsNear(c.clone().addScaledVector(f,2),8);
 soundRings(c.clone().addScaledVector(f,1.4),f,beat?C(.4,2.4,3):C(2.6,2,.5),beat?4:3,beat);if(beat){dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.8),'NO TEMPO!','info');const B=G.boss;if(B&&B.id==='aethelis'&&B.active)B.breakShield();}
 if(P.onGround&&!P.flying)awWave(P.pos.clone().addScaledVector(f,2),f,.9);else awSphere(aimPoint(34).p.clone());shake=Math.max(shake,.25);sfx('heavy');}
function awDiap(){if(P.onGround&&!P.flying){if(AW.ob)uKill(AW.ob.g);const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xf2b84b,metalness:.95,roughness:.2,emissive:0x6b3a00,emissiveIntensity:.9});for(const s of [-1,1]){const b=mesh(new THREE.BoxGeometry(.5,4.6,.5),m,s*.8,3.6,0);g.add(b);}g.add(mesh(new THREE.BoxGeometry(2.1,.6,.6),m,0,1.2,0),mesh(new THREE.CylinderGeometry(.22,.4,1.4,6),m,0,.5,0),mesh(new THREE.OctahedronGeometry(.35),new THREE.MeshBasicMaterial({color:C(2.8,1.6,.3)}),0,2,0));g.position.copy(P.pos).addScaledVector(fwdFlat(),2.5);g.position.y=getGround(g.position.x,g.position.z,P.pos.y+2);scene.add(g);AW.ob={g,t:0,tk:.1};sfx('heavy');sfx('boom',.5);shake=Math.max(shake,.5);groundDecal(g.position,C(2.8,1.9,.5),5,4);return;}
 const a=aimPoint(60),to=a.p.clone();AW.dive={to,t:0};P.iframe=Math.max(P.iframe,.8);P.inv=Math.max(P.inv,.8);P.flying=false;sfx('whoosh',.8);}
function awDiapTick(dt){const O=AW.ob;if(O){O.t+=dt;O.tk-=dt;O.g.rotation.y+=dt*.6;if(O.tk<=0){O.tk=.6;const c=O.g.position.clone().add(v3(0,2.5,0));uHit(c,10.5,AWC.base[3]*.65,3);ringFx(c,C(2.8,2,.5),10.5,.5,false);ringFx(O.g.position.clone().add(v3(0,.4,0)),C(.4,2.4,3),10.5,.6,false);sfx('chime');}if(O.t>=4){burst(O.g.position,COL.gold,40,9,.6,.8);uKill(O.g);AW.ob=null;}}
 const D=AW.dive;if(D){D.t+=dt;const v=tmpA.subVectors(D.to,uChest()),L=v.length(),st=72*dt;v.normalize();P.vel.copy(v).multiplyScalar(6);P.pos.addScaledVector(v,Math.min(L,st));const gy=getGround(P.pos.x,P.pos.z,P.pos.y+1);if(P.pos.y<gy)P.pos.y=gy;spawnGhost();
  if(L<=st+1.5||P.pos.y<=gy+.05||D.t>.8||P.dead){AW.dive=null;if(P.dead)return;const c=uChest();uHit(c,11,AWC.base[3]*1.5,3,{heavy:true,quiet:false});shockRing(P.pos.clone(),11,34,0,C(2.8,1.9,.5));dfNova(c,C(2.8,1.8,.4),1,11,.45,.5);shake=Math.max(shake,1);sfx('boom',.9);P.vel.set(0,7,0);const f=fwdFlat();if(P.pos.y-gy<8)for(const s of [-1,1])awWave(v3(P.pos.x,gy,P.pos.z),v3(f.z*s,0,-f.x*s),.9);}}}

// ---------- 4 · EXO-LANÇA PRISMÁTICA ----------
const EXC=[C(.3,2.2,2.8),C(.3,2.8,.9),C(3,1.3,.3)],EXG=[C(.1,.7,1.1),C(.1,.9,.3),C(1.1,.4,.1)],EXW=[.12,.18,.26],EXM=[1,1.2,1.45];
const exRing=(()=>{const g=new THREE.Group();const mk=(r,c)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,.025,6,32),new THREE.MeshBasicMaterial({color:c}));m.userData.keepGeo=1;g.add(m);return m;};mk(.2,C(2.6,1.8,.5));mk(.3,EXC[0].clone());mk(.37,C(2.6,1.8,.5));g.children.forEach(c=>{c.rotation.x=Math.PI/2;});return g;})();
const exBeams=[EXC[0],EXC[1],EXC[2],C(2.8,2.2,.5)].map(c=>{const m=new THREE.Mesh(beamGeo,addMat(c,.9));m.visible=false;m.frustumCulled=false;scene.add(m);return m;});
teslaFire=function(){P.atkCd=.09;P.combatT=5;if(!(TES.alive>0)){TES.dmgT=0;TES.ambT=0;TES.rayT=0;flashLight(wMarkers(WEAP[4].mesh).tipM.getWorldPosition(new V3()),EXC[0],.8);sfx('zap',.6);}TES.alive=.16;};
function exTargets(p,n){const L=[],B=awBoss();if(B)for(const s of B.sph)L.push({p:s.p,B,d:s.p.distanceTo(p)});if(!CN.on)for(const E of AMB.list){const c=ambCenter(E,new V3());L.push({p:c,E,d:c.distanceTo(p)});}L.sort((a,b)=>a.d-b.d);const o=L.filter(x=>x.d<60).slice(0,n);while(o.length&&o.length<n)o.push(o[o.length%Math.max(1,L.length)]);return o;}
function awCap(){if(AW.cap)uKill(AW.cap.g);const a=aimPoint(40),p=a.p.clone();if(a.e)p.addScaledVector(a.dir,-5);p.y=Math.max(p.y,getGround(p.x,p.z,p.y+1)+2.2);const g=new THREE.Group();g.add(mesh(new THREE.SphereGeometry(.7,20,14),new THREE.MeshStandardMaterial({color:0x14161f,metalness:.9,roughness:.2,emissive:0x0aa5c9,emissiveIntensity:.6})));[0,1,2].forEach(k=>{const t=mesh(new THREE.TorusGeometry(1+k*.16,.04,6,40),new THREE.MeshBasicMaterial({color:EXC[k].clone()}));t.rotation.set(k,k*1.3,0);g.add(t);});g.position.copy(p);scene.add(g);AW.cap={g,p,t:0,tk:0,on:0};sfx('servo');burst(p,COL.cyan,30,8,.5,.7);}
teslaTick=function(dt,t){const W=WEAP[4];TES.alive-=dt;const on=TES.alive>0&&P.weapon===4&&!P.dead&&!CN.on&&!P.blocking;TES.k=lerp(TES.k,on?1:0,Math.min(1,dt*(on?18:12)));
 AW.exo=on?Math.min(2.4,AW.exo+dt):Math.max(0,AW.exo-dt*1.6);const st=AW.exo>=1.6?2:AW.exo>=.8?1:0,u=clamp((AW.exo-st*.8)/.8,0,1),wd=lerp(EXW[st],EXW[Math.min(2,st+1)],st<2?u*.5:0),col=EXC[st];
 const vis=TES.k>.02&&W.mesh.visible;for(const m of [TES.glow,TES.core,...TES.arcs,TES.endG,TES.endG2,TES.tipG])m.visible=vis;TES.light.intensity=vis?2.2*TES.k:0;
 {const tm=wMarkers(W.mesh).tipM;if(exRing.parent!==W.mesh)W.mesh.add(exRing);exRing.position.copy(tm.position).multiplyScalar(.93);exRing.children[1].material.color.copy(col).multiplyScalar(.6+TES.k);exRing.children.forEach((c,i)=>{c.rotation.z+=dt*(i%2?-1:1)*(1+AW.exo*5);});}
 const cp=AW.cap;exBeams.forEach(m=>m.visible=false);if(cp){cp.t+=dt;cp.on-=dt;cp.tk-=dt;cp.g.rotation.y+=dt*2;cp.g.children.forEach((c,i)=>{if(i)c.rotation.x+=dt*(1+i);});cp.g.scale.setScalar((cp.on>0?1.25:1)*Math.min(1,cp.t*5)*clamp((3.5-cp.t)*4,.01,1));if(cp.t>=3.5||CN.on){uKill(cp.g);AW.cap=null;}}
 if(!vis)return;
 const tip=wMarkers(W.mesh).tipM.getWorldPosition(TES.tip),a=aimPoint(58);if(TES.end.distanceTo(a.p)>70)TES.end.copy(a.p);TES.end.lerp(a.p,Math.min(1,dt*14));
 TES.seedT-=dt;const rs=TES.seedT<=0;if(rs)TES.seedT=.045;TES.glow.userData.o.col.copy(EXG[st]);
 for(const m of [TES.glow,TES.core,...TES.arcs]){const U=m.material.uniforms,o=m.userData.o;U.uA.value.copy(tip);U.uB.value.copy(TES.end);U.uTime.value=t;U.uI.value=o.I*TES.k*(m===TES.glow?1:.85+.3*Math.random());U.uCol.value.copy(m===TES.glow?EXG[st]:col);if(TES.arcs.includes(m)&&rs){U.uSeed.value=Math.random()*100;m.visible=Math.random()<.7;U.uAmp.value=o.amp*rnd(.4,.9);}}
 TES.core.material.uniforms.uW.value=wd*1.5*(1+.1*Math.sin(t*80));TES.glow.material.uniforms.uW.value=wd*5;
 const pul=.85+.3*Math.random();for(const s of [TES.endG,TES.tipG])s.material.color.copy(col);TES.endG.position.copy(TES.end);TES.endG.scale.setScalar((1.6+wd*6)*pul*TES.k);TES.endG2.position.copy(TES.end);TES.endG2.scale.setScalar(1.1*pul*TES.k);TES.tipG.position.copy(tip);TES.tipG.scale.setScalar((.4+wd)*pul*TES.k);TES.light.position.copy(TES.end);TES.light.color.setRGB(col.r/3,col.g/3,col.b/3);
 if(TES.k<.5||!on)return;shake=Math.max(shake,.02+st*.015);
 const n=tmpD.subVectors(tip,TES.end).normalize().clone();sparks(TES.end,col,2+st,13,n);for(let k=0;k<2+st;k++)emit(TES.end.x,TES.end.y,TES.end.z,n.x*4+rnd(-4,4),n.y*4+rnd(1,5),n.z*4+rnd(-4,4),k%2?col:COL.white,rnd(.1,.2),rnd(.2,.4),9,1.5);
 TES.sndT-=dt;if(TES.sndT<=0){TES.sndT=.13;sfx('zap',.2);}TES.decT-=dt;if(TES.decT<=0&&!a.e){TES.decT=.35;groundDecal(TES.end,col,1.4+st*.4,1.4);}
 const B=awBoss(),b=AWC.base[4]*EXM[st];
 // o feixe atravessa tudo: chefe e criaturas na linha
 const far=tip.clone().addScaledVector(n,-58);if(!a.e&&a.p.distanceTo(tip)<57)far.copy(TES.end);
 TES.dmgT-=dt;if(TES.dmgT<=0){TES.dmgT=.1;let hit=null;if(a.win)damageWindow(a.win,4);
  if(B){let bd=1e9;for(const s of B.sph){if(pointSegDist(s.p,tip,far)<s.r+wd){const d=s.p.distanceTo(tip);if(d<bd){bd=d;hit=s;}}}
   if(hit){const near=hit.p.distanceTo(tip)<hit.r+2.4;hitBoss(B,b*(near?1.85:1),hit.p.clone().addScaledVector(n,hit.r*.8),{w:4,ranged:true,quiet:true,pierce:.25});if(st===2)AW.exoT=3;}}
  TES.amb2=(TES.amb2||0)+1;if(TES.amb2%3===0&&!CN.on)for(const E of AMB.list.slice())if(pointSegDist(ambCenter(E,tmpA),tip,far)<E.def.r+wd+.2)ambDamage(E,b*3*STATS.dmg,WEAP[4]);
  if(cp&&pointSegDist(cp.p,tip,far)<1.5){cp.on=.15;}}
 if(cp&&cp.on>0){const L=exTargets(cp.p,4);L.forEach((q,i)=>{const m=exBeams[i];m.visible=true;m.position.copy(cp.p);m.lookAt(q.p);const s=.1+.03*Math.sin(t*50+i*2);m.scale.set(s,s,cp.p.distanceTo(q.p));});if(cp.tk<=0){cp.tk=.2;L.forEach((q,i)=>{if(q.B)hitBoss(q.B,AWC.base[4]*.7,q.p.clone(),{w:4,ranged:true,quiet:true,pierce:.25});else ambDamage(q.E,AWC.base[4]*.7*STATS.dmg,WEAP[4]);});}}
 if(st>=1){AW.ndl-=dt;if(AW.ndl<=0){AW.ndl=.35;for(const s of [-1,1])uShot(tip,n.clone().negate().add(v3(rnd(-.4,.4)+s*.3,rnd(.1,.6),rnd(-.4,.4))).normalize(),55,AWC.base[4]*.4,4,EXC[1],dartGeo,9);}}
 if(st===2){AW.pul-=dt;if(AW.pul<=0){AW.pul=.5;const p=TES.end.clone();dfNova(p,EXC[2],.4,3.2,.3,.7);uHit(p,3.2,AWC.base[4]*1.2,4);sfx('boom',.25);}}
 TES.rayT-=dt;if(TES.rayT<=0){TES.rayT=.25;if(B&&B.teslaRay)B.teslaRay(tip,a.p);}
 TES.ambT-=dt;if(TES.ambT<=0){TES.ambT=.25;heraldStrike();}};

// ---------- ataque primário, secundário e relógio ----------
const AW_ATK={0:awChrono,2:awMobius,3:awRes,5:awMulti},AW_SEC={0:awParadox,2:awNode,3:awDiap,4:awCap,5:awBlink};
{const at=attack;attack=function(){const w=P.weapon;if(!AW_ATK[w]||LEG.active||END.phase==='XEROC_STILL'||END.phase==='XEROC_ERROR_BAR')return at.apply(this,arguments);
 const f=fwdFlat();P.facing=Math.atan2(f.x,f.z);P.atkT=0;P.combo=(P.combo+1)%3;AW_ATK[w]();const q=uPre(w);if(q)P.atkCd/=q.s;ambStrike();heraldStrike();};}
function awSecondary(){const w=P.weapon;if(!AW_SEC[w]||CN.on||P.dead||paused||MEM.inside||LEG.active||AW.sec[w]>0)return false;AW.sec[w]=AWC.sec[w];const f=fwdFlat();P.facing=Math.atan2(f.x,f.z);P.atkT=0;P.atkDur=.3;AW_SEC[w]();return true;}
{const us=uSecondary;uSecondary=function(){if(AW_SEC[P.weapon])awSecondary();else us();};}
// botão direito: toque curto = secundário; segurar = bloqueio / parry como sempre
let awRb=-1;addEventListener('mousedown',e=>{if(e.button===2&&started&&!paused&&!CN.on)awRb=performance.now();});
addEventListener('mouseup',e=>{if(e.button===2&&awRb>0){const d=performance.now()-awRb;awRb=-1;if(d<230&&!(P.blockFlash>0)&&!DLG.on&&!SHOP.open&&!UF.open)awSecondary();}});
function awClear(){for(const o of AW.pr)scene.remove(o.m);AW.pr.length=0;for(const S of AW.sc.slice())awScarKill(S);AW.ech.forEach(E=>E.kill());AW.ech.length=0;AW.rw.forEach(o=>uKill2(o.m));AW.rw.length=0;if(AW.node){uKill2(AW.node.m);AW.node=null;}if(AW.ob){uKill(AW.ob.g);AW.ob=null;}if(AW.cap){uKill(AW.cap.g);AW.cap=null;}AW.dive=null;exBeams.forEach(m=>m.visible=false);}
{const cc=clearCombatFx;clearCombatFx=function(){cc();awClear();};}
U_TICKS.push(dt=>{for(const w in AW.sec)AW.sec[w]=Math.max(0,AW.sec[w]-dt);awHud();if(CN.on)return;
 AW.torWin-=dt;AW.anch-=dt;AW.stunCd-=dt;if(AW.flux>0){AW.fluxT-=dt;if(AW.fluxT<=0){AW.flux--;AW.fluxT=AWC.flux.dec;}}
 if(AW.torT>0&&(AW.torT-=dt)<=0)AW.tor=0;if(AW.markT>0&&(AW.markT-=dt)<=0)AW.mark=0;if(AW.vibT>0&&(AW.vibT-=dt)<=0)AW.vib=0;
 if(AW.exoT>0){AW.exoT-=dt;AW.exoTk-=dt;const B=awBoss();if(B&&AW.exoTk<=0){AW.exoTk=.5;hitBoss(B,9000,B.focus(new V3()),{w:4,dot:true,quiet:true});}}
 for(let i=AW.ech.length-1;i>=0;i--){const E=AW.ech[i];E.t+=dt;E.r.rotation.z-=dt*8;E.m.opacity=.5*Math.min(1,E.t*6);if(E.t>=E.at){AW.ech.splice(i,1);E.kill();E.go();}}
 awPrTick(dt);awNodeTick(dt);awScarTick(dt);awWaveTick(dt);awDiapTick(dt);});
