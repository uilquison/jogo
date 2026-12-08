'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 11 — BALANCEAMENTO GERAL (vida, defesa, DoT, armas) e GLAIVE DO FIRMAMENTO
// =====================================================================
const RBAL={
 boss:{aethelgard:[18e6,.30,'Blindagem de Engrenagens'],vaelis:[52e6,.50,'Armadura'],apeiron:[60e6,.50,'Armadura Rúnica'],aethelis:[52e6,.40,'Barreira Harmônica'],xm99:[65e6,.45,'Blindagem de Terminus'],devorador:[82e6,.58,'Carapaça Cósmica'],null:[100e6,.65,'Vazio Anulado'],xeroc:[200e6,.75,'Utopia Primordial']},
 xmCrit:.25,dotCap:.004,dotFloor:.01,shred:.15,utopiaPen:.35,
 // multiplicador por arma, calibrado em teste para o DPS-alvo (antes da defesa, sem bônus de arma recomendada)
 mul:{0:.525,1:.495,2:1.63,3:1.62,4:2.83,5:5.13,6:1.18,8:5.98,9:3.85,10:5.6,11:3.4},relic:{PRISMA:1.34,CINZAS:1.67,COROA:2.24},
 chrono:1.25,node:1.3,mob:{per:.05,max:.4},reson:1.35,exoCrit:.2};
WEAP[3].name='Lâmina da Ressonância Áurica';{const e=$('w3').querySelector('.n');if(e)e.textContent=WEAP[3].name;}
[0,1,2,3,4,5,6].forEach(i=>{MAKERS[i]=(mk=>function(){const B=mk(),R=RBAL.boss[B.id];if(R){B.maxHp=B.hp=B.ck=R[0];B.armor=0;const ch=B.chips;if(B.id!=='vaelis'&&B.id!=='apeiron')B.chips=()=>{const c=ch?ch():[];const d=rbDef(B);c.push([R[2].toUpperCase()+' '+Math.round(d*100)+'%','#94a3b8']);return c;};}return B;})(MAKERS[i]);});
const RBS={mobT:-9,mobS:0,res:0,cons:0};
function rbVuln(B){return B.stunT>0||B.vulWin||B.tired>0||!!(B.K&&(B.K.vw>0||B.K.seg>0||B.K.brk>0||B.K.dz>0));}
function rbShred(B){return Math.min(RBAL.shred,(B.vulnT>0?RBAL.shred:0)+(AW.torT>0?.075*AW.tor:0)+(RBS.cons>0?.15:0));}
function rbDef(B){const R=RBAL.boss[B.id];if(!R)return B.armor||0;let d=B.defNow?B.defNow():B.critMode?RBAL.xmCrit:R[1];return Math.max(0,d-rbShred(B));}
AWC.tor.per=0; // a torsão agora é redução de defesa dentro do limite global de 15%
// ---- limite global de dano contínuo ----
function rbDot(B,d){const cap=B.maxHp*RBAL.dotCap;if(B.dotBud===undefined)B.dotBud=0;d=Math.min(d,B.dotBud,Math.max(0,B.hp-B.maxHp*RBAL.dotFloor));if(d<=0)return 0;B.dotBud-=d;return d;}
{const dh=dotHit;dotHit=function(B,d,cls){const k=B.id==='null'?.1:1;d=rbDot(B,d*k);if(d>0)dh(B,d/k,cls);};}
{const ub=updateBoss;updateBoss=function(B,dt){const cap=B.maxHp*RBAL.dotCap;B.dotBud=Math.min(cap*.5,(B.dotBud||0)+cap*dt);
 // sangramento passa pelo mesmo limite
 const bl=B.bleedT;if(bl>0&&B.active&&!B.dying){const s=B.bleed;B.bleedT=0;B.rbTk=(B.rbTk||0)-dt;if(B.rbTk<=0){B.rbTk=.25;dotHit(B,15000*s*.25,'weak');burst(B.focus(tmpA),COL.purple,4,5,.4,.6);}ub(B,dt);if(B.dying)return;if(!(B.bleedT>0)){B.bleedT=bl-dt;B.bleed=s;}if(B.bleedT<=0){B.bleed=0;B.bleedT=0;}}
 else ub(B,dt);};}
// ---- pipeline: multiplicador da arma → passivas → defesa ----
{const hb=hitBoss;hitBoss=function(B,base,at,o){if(!B||!B.active||B.dying||!at)return hb.call(this,B,base,at,o);o=Object.assign({},o);const w=o.w,id=w===undefined?'':WEAP[w].id;
 if(o.adp)return hb.call(this,B,base,at,o);
 if(o.dot){base=rbDot(B,base);if(base<=0)return 0;const dm=B.dmgMod;B.dmgMod=null;try{return hb.call(this,B,base,at,o);}finally{B.dmgMod=dm;}}
 base*=w===7?(LEG.relic?RBAL.relic[LEG.relic.key]:1):(RBAL.mul[w]||1);
 const t=clock.elapsedTime;let crit=false;
 if(w===0&&rbVuln(B))base*=RBAL.chrono;
 else if(w===2){if(B.t-RBS.mobT>1.2||B.t<RBS.mobT)RBS.mobS=B.t;RBS.mobT=B.t;base*=1+Math.min(RBAL.mob.max,(B.t-RBS.mobS)*RBAL.mob.per);}
 else if(w===3&&!o.nv){if(++RBS.res>=4){RBS.res=0;o.reson=true;base*=RBAL.reson;ringFx(at.clone(),C(2.8,2,.5),4,.3,true);}}
 else if(w===6&&B.id==='null')base*=.5; // a Glaive só desperta contra o Null: o DPS-alvo já inclui o ×2 de arma recomendada
 let df=rbDef(B);if(w===4&&df>0&&Math.random()<RBAL.exoCrit){base*=1.5;crit=true;}
 if(id==='eternidade')df*=1-RBAL.utopiaPen;
 if(id==='scythe'&&B.id!=='vaelis')base*=1-df*.5; // a Foice ignora metade da armadura (em Vaelis, toda)
 const a=B.armor,vu=B.vulnT;if(w===5){base*=1-df;B.armor=0;}else B.armor=df;B.vulnT=0; // a Cicatriz atravessa a blindagem de segmentos, não a defesa global

 let r;try{r=hb.call(this,B,base,at,o);}finally{B.armor=a;B.vulnT=Math.max(vu||0,B.vulnT||0);}
 if(r>0&&crit&&Math.random()<.4)dmgText(at.clone().add(v3(0,1.3,0)),'CRÍTICO','crit');return r;};}
{const ad=ambDamage;ambDamage=function(E,d,W,...r){const i=WEAP.indexOf(W);return ad.call(this,E,d*Math.min(2,RBAL.mul[i]||1),W,...r);};}
// fendas contínuas da Cicatriz: 1,5 s
{const as=awScar;awScar=function(p,n,o){const S=as(p,n?4:n,o);if(n)S.life=1.6;return S;};}
// a Ressonância do Legado carrega no mesmo ritmo de antes do novo patamar de dano
{const hb=hitBoss;hitBoss=function(B,base,at,o){const c=LEG.charge,r=hb.call(this,B,base,at,o);if(r>0&&!LEG.active&&!LEG.cine&&LEG.charge>c&&LEG.charge<100)LEG.charge=c+(LEG.charge-c)*.2;return r;};}
for(const k in RELICS){const R=RELICS[k],q=450000/R.dmg;R.pd*=q;R.dmg=450000;}

// =====================================================================
//  GLAIVE DO FIRMAMENTO
// =====================================================================
const GLV={n:0,h:0,rune:0,sh:[],wave:null,shake:.15,range:2.4,cd:4};
Object.assign(WEAP[6],{name:'Glaive do Firmamento',dmg:275000,cd:.42});
{const e=$('w6');e.title='Glaive do Firmamento';e.querySelector('.n').textContent='Glaive do Firmamento';}
// modelo de reserva: selo estelar de quatro pontas e ponteira em flecha
{const st=new THREE.Shape();for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?.045:.17;st[k?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);}st.closePath();const sg=new THREE.ExtrudeGeometry(st,{depth:.02,bevelEnabled:false});for(const z of [.035,-.055])spearMesh.add(mesh(sg,spearGold,0,2.12,z));
 const ar=new THREE.Shape();ar.moveTo(0,-.34);ar.lineTo(.13,-.06);ar.lineTo(.04,-.1);ar.lineTo(.04,.12);ar.lineTo(-.04,.12);ar.lineTo(-.04,-.1);ar.lineTo(-.13,-.06);ar.closePath();const ag=new THREE.ExtrudeGeometry(ar,{depth:.03,bevelEnabled:false});spearMesh.add(mesh(ag,spearGold,0,-1.5,-.015));}
const glvGeo=(()=>{const g=new THREE.OctahedronGeometry(1,0);g.scale(.14,.14,1.15);return g;})(),glvSky=addMat(C(.6,1.9,3.2),.95),glvVio=addMat(C(1.8,.6,3.2),.9),glvOrb=new THREE.IcosahedronGeometry(.42,0);
function glvShot(p,d,o){const m=new THREE.Mesh(o.orb?glvOrb:glvGeo,o.orb?glvVio:glvSky);m.position.copy(p);scene.add(m);GLV.sh.push(Object.assign({m,v:d.clone().multiplyScalar(o.sp),t:0,seen:new Set()},o));}
function glvClear(){GLV.sh.forEach(o=>scene.remove(o.m));GLV.sh.length=0;if(GLV.wave){uKill(GLV.wave.g);GLV.wave=null;}RBS.cons=0;}
{const cc=clearCombatFx;clearCombatFx=function(){cc();glvClear();};}
spearAttack=function(W,ff,chest){const s0=shake;GLV.n=(GLV.n+1)%3;const third=GLV.n===0,a=aimPoint(90),dir=a.p.clone().sub(chest).normalize(),B=G.boss;P.atkDur=third?.36:.28;P.atkCd=W.cd*(third?1.15:.95);P.vel.addScaledVector(ff,P.onGround?9:5);GLV.rune=1;
 melee(third?9.5:8.6,third?.7:1.25,W.dmg*(third?1.5:1),W.col,6,true);
 if(third){const end=chest.clone().addScaledVector(dir,28*GLV.range);if(B&&B.active&&B.sph[0]&&pointSegDist(B.sph[0].p,chest,end)<2.8)hitBoss(B,W.dmg*.7,B.sph[0].p.clone(),{w:6,core:true,heavy:true,ranged:true});
  for(let k=0;k<3;k++)swingTrail(k%2?C(.6,1.9,3.2):C(2.8,2.2,.8),P.facing+k*2.094,1.3-k*.5,6.4,1.4);const m=new THREE.Mesh(spearBeamGeo,addMat(C(1.4,2,3),.9));m.position.copy(chest);m.quaternion.setFromUnitVectors(UP,dir);m.scale.set(.2,1,.2);scene.add(m);let t=0;addFx({update(dt){t+=dt;m.scale.set(.2*(1-t/.25)+.01,28*GLV.range,.2*(1-t/.25)+.01);m.material.opacity=.9*(1-t/.25);if(t>.25){scene.remove(m);m.material.dispose();return false;}return true;}});sfx('zap');}
 else{swingTrail(C(2.8,2.2,.8),P.facing,GLV.n===1?-.25:.25,6.8,1.6);swingTrail(C(.6,1.9,3.2),P.facing,GLV.n===1?-.4:.4,6,1.3);}
 for(let k=-1;k<=1;k++){const d=dir.clone().applyAxisAngle(UP,k*.09);glvShot(chest.clone().addScaledVector(d,1.6),d,{sp:105,life:1,dmg:W.dmg*.24,home:RBS.cons>0});}
 {const p=chest.clone().addScaledVector(dir,2.6);burst(p,COL.gold,10,5,.35,.5);ringFx(p,C(1,2,3),2.2,.22,true);}
 if(++GLV.h>=3){GLV.h=0;glvShot(chest.clone().add(v3(0,1.4,0)),dir,{sp:38,life:4,dmg:W.dmg*.9,home:true,orb:true});tone('sine',880,1320,.3,.08,AU.rev);}
 shake=third?Math.max(s0,.22*GLV.shake):s0;sfx('heavy');};
// Consagração do Céu: onda rúnica em linha reta; no alvo, nuvem que reduz a defesa em 15%
function glvConsecrate(){const c=uChest(),{dir}=uAim();const g=new THREE.Group(),m=rbMat(C(1.1,1.8,3.2),.8),m2=rbMat(C(2.8,2.2,.8),.7);g.add(new THREE.Mesh(new THREE.TorusGeometry(3.2,.14,5,48),m),new THREE.Mesh(new THREE.TorusGeometry(2.5,.07,5,6),m2));for(let k=0;k<4;k++)g.add(meshR(new THREE.ConeGeometry(.3,2.4,4),m2,Math.sin(k*1.571)*2,Math.cos(k*1.571)*2,0,0,0,-k*1.571));g.position.copy(c);g.lookAt(c.clone().add(dir));scene.add(g);if(GLV.wave)uKill(GLV.wave.g);GLV.wave={g,v:dir.clone().multiplyScalar(52),t:0,hit:false};GLV.rune=1.5;sfx('portal');rbBell(660,.12);}
AW_SEC[6]=glvConsecrate;AWC.sec[6]=GLV.cd;AW.sec[6]=0;
const glvA=new V3(),glvB=new V3();
U_TICKS.push(dt=>{if(CN.on)return;const B=awBoss();RBS.cons=Math.max(0,RBS.cons-dt);GLV.rune=Math.max(0,GLV.rune-dt*2.2);runeMat.color.setRGB(.5+GLV.rune*2,2.2+GLV.rune*2,3.2+GLV.rune*2);
 if(P.weapon===6&&!P.dead&&Math.random()<.5){const c=pChest(glvA);emit(c.x+rnd(-1.2,1.2),c.y+rnd(-1,.4),c.z+rnd(-1.2,1.2),rnd(-.3,.3),rnd(.1,.5),rnd(-.3,.3),C(.5,.12,.9),.8,1.1);}
 for(let i=GLV.sh.length-1;i>=0;i--){const o=GLV.sh[i];o.t+=dt;if(o.home&&B&&!o.seen.has(B)){const f=B.focus(glvB).sub(o.m.position).normalize();o.v.normalize().lerp(f,Math.min(1,dt*(o.orb?6:9))).normalize().multiplyScalar(o.sp);}
  const a=glvA.copy(o.m.position);o.m.position.addScaledVector(o.v,dt);if(o.orb)o.m.rotation.y+=dt*8;else o.m.lookAt(glvB.copy(o.m.position).add(o.v));if(Math.random()<.5)emit(o.m.position.x,o.m.position.y,o.m.position.z,0,0,0,o.orb?C(1.6,.5,3):C(.5,1.6,3),o.orb?.7:.4,.25);let dead=o.t>=o.life;
  if(B&&!o.seen.has(B))for(const s of B.sph)if(s.r>.05&&pointSegDist(s.p,a,o.m.position)<s.r+.7){o.seen.add(B);let d=o.dmg,cr=o.orb&&Math.random()<.25;if(cr)d*=2;const p=o.m.position.clone();hitBoss(B,d,p,{w:6,ranged:true,quiet:!o.orb});if(cr)dmgText(p.clone().add(v3(0,1.4,0)),'CRÍTICO CÓSMICO','crit');if(o.orb){burst(p,COL.purple,30,10,.5,.8);dead=true;}break;}
  if(AMB.list.length)for(const E of AMB.list.slice())if(!o.seen.has(E)&&ambCenter(E,tmpD).distanceTo(o.m.position)<E.def.r+1){o.seen.add(E);ambDamage(E,o.dmg*STATS.dmg,WEAP[6]);}
  if(dead){scene.remove(o.m);const j=GLV.sh.indexOf(o);if(j>=0)GLV.sh.splice(j,1);}}
 const W=GLV.wave;if(W){W.t+=dt;W.g.position.addScaledVector(W.v,dt);W.g.rotateZ(dt*5);const p=W.g.position;for(let k=0;k<3;k++)emit(p.x+rnd(-3,3),p.y+rnd(-3,3),p.z+rnd(-3,3),0,0,0,k%2?C(.5,1.6,3):C(1.5,.4,2.6),.7,.6);if(!W.hit&&B)for(const s of B.sph)if(s.p.distanceTo(p)<s.r+3.4){W.hit=true;RBS.cons=3;hitBoss(B,WEAP[6].dmg*2,s.p.clone(),{w:6,ranged:true,heavy:true});ringFx(s.p.clone(),C(.8,1.8,3.2),14,.5,true);toast('CONSAGRAÇÃO DO CÉU<small>defesa −15% · 3 s</small>',1.3);break;}if(W.t>1.35||W.hit){uKill(W.g);if(GLV.wave===W)GLV.wave=null;}}
 if(RBS.cons>0&&B){const f=B.focus(glvA);for(let k=0;k<4;k++)emit(f.x+rnd(-5,5),f.y+rnd(-4,4),f.z+rnd(-5,5),0,rnd(.3,1),0,k%2?C(.4,1.1,2):C(.9,.2,1.6),1.4,.9);}});
