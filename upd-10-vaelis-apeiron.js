'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 10 — VAELIS-00 (firewall + adaptação) e APEIRON (tanque + 4 quadrantes)
// =====================================================================
// ---------------------------------------------------------------------
//  II · VAELIS-00 — A Anomalia Logística de Draedon (rework hardcore)
//  Armadura 50% (a Foice ignora) · Firewall dos 3 nódulos (−40%, −13% por nódulo) · SEGFAULT (3 nódulos em 4,5 s)
//  ADAPTATION_LOCK (mesma arma por 3,5 s → −55%) e Quebra de Cache (trocar de arma no instante certo)
// ---------------------------------------------------------------------
const VL_CFG={phase2:.5,ult:.35,crit:.15,term:.05,armor:.5,firewall:.4,segfault:3,segMul:1.6,nodeHp:.03,nodeBack:.02,sync:4.5,nodeRe:12,
 lockSec:3.5,lockRed:.55,swapBonus:1.3,swapT:3.5,cacheWin:.8,cacheT:3.5,cacheSpd:1.3,grav:2,gravP1:1.8,tr:2,
 spd:{p1:1.15,p2:1.25,crit:1.35},cd:{p1:1.05,p2:.95,crit:.25},kp:{wind:1.5,beam:4,fq:3,stun:2.5,bonus:.09,termMul:1.3,w:4.5,chase:14},passive:{iv:1.6,n:6},termCrit:1.5,death:5.2};
const VL_HEX='#D946EF',VL_C=C(2.6,.5,3),VL_CY=C(.1,2,2.4),VL_G=C(.4,2.8,1.2);
const vlTex=(t,c)=>canvasTex(256,96,(g,w,h)=>{g.fillStyle='rgba(20,4,30,.85)';g.fillRect(0,0,w,h);g.strokeStyle=c||VL_HEX;g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);g.fillStyle='#fbcfe8';g.font='bold 22px monospace';g.fillText(t,14,56);});
// janelas verdes: PATCH_OK (restaura voo e dash) e FORCE_QUIT (contra-ataque do supremo)
const vlWinTex=(head,l1,l2,btn)=>canvasTex(256,170,(g,w,h)=>{g.fillStyle='rgba(2,24,18,.92)';g.fillRect(0,0,w,h);g.strokeStyle='#4ade80';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);g.fillStyle='#14532d';g.fillRect(4,4,w-8,26);g.fillStyle='#bbf7d0';g.font='bold 13px monospace';g.fillText(head,12,22);
 g.fillStyle='#22c55e';g.beginPath();g.arc(36,72,18,0,6.283);g.fill();g.fillStyle='#fff';g.font='bold 22px monospace';g.fillText('✓',27,80);g.fillStyle='#dcfce7';g.font='bold 14px monospace';g.fillText(l1,66,64);g.font='12px monospace';g.fillText(l2,66,86);
 g.strokeStyle='#bbf7d0';g.lineWidth=2;g.strokeRect(70,124,116,28);g.font='bold 13px monospace';g.fillText(btn,84,143);});
let vlFatal=null,vlPatch=null,vlFq=null;const vlHit={t:0,w:-1,last:0};
let vlGrav=0,vlBonus=0,vlCache=0,vlSlow=0;
{const up=updatePlayer;updatePlayer=function(dt){vlGrav-=dt;vlBonus-=dt;vlCache-=dt;vlSlow-=dt;const g=U_PHYS.g,x=P.pos.x,z=P.pos.z;if(vlGrav>0)U_PHYS.g=g*1.75;up(dt);U_PHYS.g=g;
 if(vlSlow>0&&!P.dead&&P.dashT<=0){P.pos.x=lerp(P.pos.x,x,.4);P.pos.z=lerp(P.pos.z,z,.4);}};}
// Buffer Overflow: +30% de velocidade de ataque
{const at=attack;attack=function(){const r=at.apply(this,arguments);if(vlCache>0&&P.atkCd>0)P.atkCd/=VL_CFG.cacheSpd;return r;};}
// faixas de alerta do supremo
const vlHalt=document.createElement('div');vlHalt.hidden=true;vlHalt.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:7';
vlHalt.innerHTML='<style>.vlh{position:absolute;left:0;right:0;height:9vh;display:flex;align-items:center;justify-content:center;font:900 5.5vh/1 monospace;letter-spacing:.3em;color:#fdf4ff;background:repeating-linear-gradient(45deg,rgba(217,70,239,.55) 0 22px,rgba(40,0,50,.75) 22px 44px);text-shadow:0 0 18px #d946ef;animation:vlhb .28s steps(2) infinite}@keyframes vlhb{50%{opacity:.35}}</style><div class="vlh" style="top:0">SYSTEM_HALT // 0x00DEAD</div><div class="vlh" style="bottom:0">KERNEL_PANIC // 0x00DEAD</div>';
document.body.appendChild(vlHalt);
MAKERS[1]=(mk=>function(){const B=mk(),K=rbKit(B),root=B.root;let pose='',ready=false,phaseN=0,kneel=0;B.rework='vl';B.phase=1;B.armor=0;B.title='A Anomalia Logística de Draedon';
 const visor=B.visor,vDummy={material:{color:C(1,1,1)},scale:new V3(1,1,1)};
 const p2=()=>B.phase>1,hk=()=>B.hp/B.maxHp,crit=()=>p2()&&hk()<=VL_CFG.crit,term=()=>p2()&&hk()<=VL_CFG.term;
 // nódulos orbitais: no .glb são as 3 peças do próprio modelo; na reserva, malhas simples
 K.nodes=[0,1,2].map(i=>({i,hp:1,p:new V3(),o:null,ln:null}));K.npos=null;K.bt=[];
 const nAlive=()=>K.nodes.filter(n=>n.hp>0).length,fw=()=>K.crit?0:VL_CFG.firewall*nAlive()/3;
 function build(){if(ready)return;const glb=!!window.VAELIS_MODEL;if(glb&&!B.orbs)return;ready=true;
  if(B.orbs&&B.orbs.length){// isolamento estrito: nada do corpo/visor procedural fica na cena
   if(visor.parent)visor.parent.remove(visor);visor.geometry.dispose();B.visor=vDummy;rbPurge(B.cubes.map(q=>q.l));const del=[];B.torso.traverse(c=>{if(c.isMesh&&!c.isSkinnedMesh&&!c.visible)del.push(c);});rbPurge(del);
   B.orbs.forEach((o,i)=>{B.g.add(o);K.nodes[i].o=o;});B.orbs=[];}
  else{const m=new THREE.MeshStandardMaterial({color:0x1e1030,metalness:.9,roughness:.25,emissive:0xd946ef,emissiveIntensity:.35});K.nodes.forEach(n=>{const g=new THREE.Group();g.add(mesh(new THREE.IcosahedronGeometry(.75,0),m),meshR(new THREE.TorusGeometry(1.15,.12,6,28),new THREE.MeshBasicMaterial({color:VL_C}),0,0,0,Math.PI/2,0,0));B.g.add(g);n.o=g;});}
  K.nodes.forEach(n=>{n.gl=glowSprite(VL_C,2.6);B.g.add(n.gl);n.ln=new THREE.Mesh(beamGeo,rbMat(VL_C,.35));B.g.add(n.ln);});
  K.sph=[0,1,2].map(()=>({p:new V3(0,-900,0),r:1.5,node:true}));B.sph.push(...K.sph);
  const A=(par,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);par.add(o);return o;};K.eye=A(B.head,0,0,1.15);K.core=A(B.torso,0,.25,1.3);}
 // visor_beam_origin: ponto preso à cabeça do modelo (sem malha nenhuma)
 const eye=()=>K.eye?K.eye.getWorldPosition(new V3()):B.sph[1].p.clone(),core=()=>K.core?K.core.getWorldPosition(new V3()):B.sph[0].p.clone();
 const restore=()=>{K.nodes.forEach(n=>{n.hp=1;n.boom=0;if(n.o)n.o.visible=true;});K.nre=0;};
 function segfault(stun){stun=stun||VL_CFG.segfault;K.cancel();popClear();vlHalt.hidden=true;K.seg=stun;B.stunT=Math.max(B.stunT,stun);setState(B,'idle',stun);unlock();glitchScreen(.5);sfx('glitch');sfx('boom',.6);
  toast('SEGFAULT<small>atordoado · resistência adaptativa limpa · núcleo ×1,6</small>',2);}
 function nodeHit(n,d){if(n.hp<=0||K.crit)return;n.hp-=d/(B.maxHp*VL_CFG.nodeHp);n.o&&burst(n.p,COL.pink,6,7,.3,.5);
  if(n.hp<=0){n.hp=0;if(n.o)n.o.visible=false;burst(n.p,COL.pink,50,16,.7,1);dfDebris(n.p.clone(),8,VL_C,{geo:'box',speed:12,grav:10,s0:.12,s1:.35});sfx('boom',.4);sfx('zap');
   // choque de retorno no chassi
   const c=core();bolt(n.p,c,1,VL_C);B.hp=Math.max(1,B.hp-B.maxHp*VL_CFG.nodeBack);dmgText(c.clone().add(v3(0,2,0)),'RETORNO −2%','weak');K.bt.push(B.t);
   toast('FIREWALL ['+nAlive()+'/3]'+(nAlive()?'<small>firewall −'+Math.round(fw()*100)+'%</small>':''),1);
   if(!nAlive()){const L=K.bt.slice(-3);if(L.length===3&&B.t-L[0]<=VL_CFG.sync)segfault();else{K.nre=VL_CFG.nodeRe;toast('FIREWALL [0/3]<small>nódulos reiniciando em '+VL_CFG.nodeRe+' s · derrube os 3 em 4,5 s para o SEGFAULT</small>',1.6);}}}}
 B.sphAt=at=>{for(const n of K.nodes)if(n.hp>0&&n.p.distanceTo(at)<2.6)return n;return null;};
 B.defNow=()=>vlCache>0||WEAP[P.weapon]&&WEAP[P.weapon].id==='scythe'?0:VL_CFG.armor;
 B.dmgMod=(d,o,at,W)=>{if(K.tr>0)return 0;const n=at&&B.sphAt(at);if(n&&!o.dot){nodeHit(n,d*(W.id==='scythe'?1.3:1));}
  d*=1-fw();if(K.seg>0)d*=VL_CFG.segMul;if(term()&&!o.dot){d*=VL_CFG.termCrit;if(Math.random()<.12&&at)dmgText(at.clone().add(v3(0,1.4,0)),'NÚCLEO EXPOSTO','info');}
  if(K.lock===o.w&&!o.dot){d*=1-VL_CFG.lockRed;if(Math.random()<.2&&at)dmgText(at.clone().add(v3(0,1.4,0)),'ADAPTADO','weak');}
  if(vlBonus>0)d*=VL_CFG.swapBonus;return d;};
 B.onHit=(d,o)=>{if(o.dot||o.w===undefined)return;const t=B.t;if(o.w!==vlHit.w||t-vlHit.last>1.2||t<vlHit.last){vlHit.w=o.w;vlHit.t0=t;}vlHit.last=t;
   if(K.lock!==o.w&&t-vlHit.t0>VL_CFG.lockSec){K.lock=o.w;K.lockAt=t;sfx('glitch');toast('ADAPTATION_LOCK<small>'+WEAP[o.w].name.split(' — ')[0]+' −55% · troque de arma agora para quebrar o cache</small>',1.8);}
   K.bur=(K.bur||0)+d;};
 K.lock=-1;const unlock=()=>{K.lock=-1;vlHit.t0=B.t;};
 // troca manual de arma: limpa a adaptação; no instante certo, Buffer Overflow
 function weaponChanged(){if(K.swapping)return;const t=B.t;if((K.lock>=0&&t-(K.lockAt||-99)<=VL_CFG.cacheWin)||t-(K.swAt||-99)<=VL_CFG.cacheWin){vlCache=VL_CFG.cacheT;K.lock=-1;const c=core();burst(c,VL_G,40,12,.6,.8);sfx('parry');glitchScreen(.25);toast('BUFFER OVERFLOW<small>cache quebrado · +30% de velocidade de ataque e perfuração de armadura · 3,5 s</small>',1.8);}
  else if(K.lock>=0)toast('ADAPTAÇÃO LIMPA',.9);unlock();}
 // ---- pop-ups 3D interativos ----
 const PW=[];
 function popup(pos,face,wait,kind){const W=spawnWindow(pos,face);W.hp=3;W.life=99;W.cd=99;W.vl={t:0,wait,kind:kind||'err'};PW.push(W);
  if(kind==='patch'){vlPatch=vlPatch||vlWinTex('PATCH_OK.EXE','PATCH_OK','FLUXO CRONO // OK','[ APLICAR ]');W.m.material.map=vlPatch;}
  else if(kind==='fq'){vlFq=vlFq||vlWinTex('ADMIN // OVERRIDE','FORCE_QUIT','KERNEL_PANIC.EXE','[ FORCE_QUIT ]');W.m.material.map=vlFq;W.hp=2;}
  const ring=new THREE.Mesh(new THREE.PlaneGeometry(6.4,4.4),rbMat(kind?VL_G:VL_C,.25));W.m.add(ring);ring.position.z=-.02;W.rg=ring;tone('square',988,988,.09,.07);setTimeout(()=>tone('square',784,784,.12,.07),110);return W;}
 function popKill(W){W.done=true;const i=PW.indexOf(W);if(i>=0)PW.splice(i,1);if(W.rg)W.rg.material.dispose();if(windows.includes(W))killWindow(W,false);}
 function popTick(dt){for(let i=PW.length-1;i>=0;i--){const W=PW[i],kd=W.vl.kind;
   if(!windows.includes(W)){PW.splice(i,1);W.rg.material.dispose();if(W.done)continue;const c=core(),p=W.m.position.clone();
    if(kd==='patch'){P.fly=FLY_MAX;P.dashCd=0;burst(p,VL_G,40,10,.6,.8);sfx('heal');dmgText(p.add(v3(0,2,0)),'[ PATCH_OK ]','heal');toast('PATCH_OK<small>voo restaurado · dash recarregado</small>',1.1);continue;}
    if(kd==='fq'){K.fqN=(K.fqN||0)+1;burst(p,VL_G,40,12,.6,.8);sfx('parry');dmgText(p.add(v3(0,2,0)),'[ FORCE_QUIT '+K.fqN+'/3 ]','heal');continue;}
    // [ CANCELAR ]: pacote EMP no chefe e nos nódulos do Firewall
    bolt(p,c,1.1,VL_C);hitBoss(B,B.maxHp*.004,c,{w:P.weapon,ranged:true,quiet:true,adp:true});const al=K.nodes.filter(n=>n.hp>0);if(al.length){const n=al[Math.random()*al.length|0];bolt(p,n.p,.8,VL_C);nodeHit(n,B.maxHp*VL_CFG.nodeHp*.34);}
    burst(c,COL.pink,20,9,.4,.7);dmgText(p.add(v3(0,2,0)),'[ CANCELADO ] EMP','info');continue;}
   W.vl.t+=dt;W.cd=9;const k=W.vl.t/W.vl.wait;W.rg.material.opacity=.15+.35*(Math.sin(W.vl.t*(8+k*26))>0?1:0);
   if(kd)W.m.material.color.setRGB(1,1.3+.3*Math.sin(W.vl.t*10),1);else W.m.material.color.setRGB(1.2+k*1.4,1.2,1.4+k);
   if(W.vl.c){const r=lerp(W.vl.r0,W.vl.r1,clamp(k,0,1)),a=W.vl.a;W.m.position.set(W.vl.c.x+Math.cos(a)*r,W.vl.c.y,W.vl.c.z+Math.sin(a)*r);W.m.lookAt(W.vl.c);}
   if(P.dashT>0){const q=winLocal(W,pChest(tmpC),tmpD);if(Math.abs(q.x)<3.8&&Math.abs(q.y)<2.8&&Math.abs(q.z)<1.6){killWindow(W,false);continue;}}
   if(k>=1){if(kd){popKill(W);continue;}W.done=true;const p=W.m.position.clone();const i2=windows.indexOf(W);if(i2>=0)windows.splice(i2,1);scene.remove(W.m);PW.splice(i,1);W.rg.material.dispose();dfNova(p,VL_C,.6,5.5,.35,.7);ringFx(p.clone(),VL_C,8,.4,true);sfx('boom',.35);
    if(!P.dead&&pChest(tmpC).distanceTo(p)<5.6){const r=hurtPlayer(90,p);if(r==='hit'&&p2()){vlGrav=VL_CFG.grav;toast('INVENTORY.GRAVITY = TRUE<small>pulo pesado · 2 s</small>',1.4);}}}}}
 const popClear=()=>{for(const W of PW.slice()){if(W.vl.kind)popKill(W);else W.done=true;}PW.length=0;};
 const go=(x,y,z,sp,dt)=>{B.pos.lerp(tmpD.set(x,y,z),Math.min(1,dt*(sp||.9)));};
 const fwd=()=>v3(Math.sin(B.yaw),0,Math.cos(B.yaw));
 // corte de plasma horizontal: anel que se expande à altura do peito (pule ou dê dash)
 const slash=()=>{const c=v3(B.pos.x,P.pos.y-.4,B.pos.z);K.ring(c,{r:2,v:46,max:15,dmg:85,col:VL_C,h:2.2});sfx('whoosh',1.4);sfx('zap',.6);};
 const ATK={
  // VL-01: cascata de pop-ups SEGFAULT (4); fase 2 → VL-01+ (anel de 6 que encolhe)
  pop(){const A={name:'CASCATA DE POP-UPS SEGFAULT',cd:1.1,st:'windows'};A.upd=(dt,t)=>{A.ev(.05,'a',()=>{const vf=v3(P.vel.x,0,P.vel.z),d=vf.lengthSq()>9?vf.normalize().clone():rbFlat(B.pos).negate(),sd=v3(d.z,0,-d.x),c=pChest(new V3());
     [[6,0],[9,-5],[9,5],[2,-7]].forEach(([a,b],i)=>setTimeout(()=>{if(!B.active||CN.on||K.tr)return;popup(c.clone().addScaledVector(d,a).addScaledVector(sd,b).add(v3(0,.6,0)),pChest(new V3()),1.5+i*.12,Math.random()<.14?'patch':'');},i*70));sfx('glitch');});return t>1.5;};return A;},
  ring(){const A={name:'LABIRINTO FATAL_ERROR',cd:1,st:'windows'};A.upd=(dt,t)=>{A.ev(.05,'a',()=>{const c=pChest(new V3()).add(v3(0,.4,0)),a0=rnd(0,6.283);for(let i=0;i<6;i++){const a=a0+i*1.047,W=popup(c.clone().add(v3(Math.cos(a)*10,0,Math.sin(a)*10)),c,1.9,Math.random()<.1?'patch':'');Object.assign(W.vl,{c,a,r0:10,r1:4.6});}sfx('glitch');toast('FATAL_ERROR<small>quebre um [ CANCELAR ] para abrir a rota de fuga</small>',1.2);});return t>2.1;};return A;},
  // VL-02: feixe triplo do visor + lentes orbitais
  beam(){const A={name:'FEIXE TRIPLO DO VISOR',cd:1.1,st:'laser'};const bs=[K.beam(VL_C,.8),K.beam(RB_COL.ma,.4),K.beam(RB_COL.ma,.4)];let a0=0;A.kill=()=>{bs.splice(0).forEach(b=>b.kill());K.lens=0;B.lAng=undefined;};
   A.upd=(dt,t)=>{K.lens=1;const o=eye(),f=rbFlat(o);const at0=Math.atan2(f.x,f.z);if(t<.8)a0=at0;B.lAng=a0;const q=t-.8,D=90,pit=Math.atan2(P.pos.y+1.2-o.y,Math.max(6,Math.hypot(P.pos.x-o.x,P.pos.z-o.z)));if(t<.8)A.p=lerp(A.p===undefined?pit:A.p,pit,Math.min(1,dt*3));
    const E=(s,a)=>v3(s.x+Math.sin(a)*Math.cos(A.p)*D,s.y+Math.sin(A.p)*D,s.z+Math.cos(a)*Math.cos(A.p)*D);bs[0].set(o,E(o,a0),q<0);const sw=q<0?.5:.6-.45*Math.min(1,q/1.5)+Math.sin(q*3)*.25;
    [1,2].forEach(i=>{const s=i===1?1:-1,n=K.nodes[i],src=n.hp>0?n.p:o;bs[i].set(src,E(src,a0+s*sw),q<0);});
    if(q>0){A.ev(.8,'z',()=>{sfx('zap');shake=Math.max(shake,.4);});bs[0].hit(95);bs[1].hit(70);bs[2].hit(70);
     A.rt=(A.rt||0)-dt;if(A.rt<=0){A.rt=.35;for(const n of K.nodes)if(n.hp>0){const d=aimDir(n.p,true,36).clone().multiplyScalar(36);bullet(n.p.x,n.p.y,n.p.z,d.x,d.y,d.z,{col:VL_C,dmg:55,r:.45,life:3});}}}
    if(q>1.6){A.kill();return true;}};return A;},
  // VL-02+: triangulação — visor persegue, nódulos giram cruzando feixes
  tri(){const A={name:'TRIANGULAÇÃO DE LASERS',cd:1,st:'laser'};const main=K.beam(VL_C,.9),nb=[0,1,2].map(()=>K.beam(RB_COL.ma,.4));let c=null,tp=null,sp=0;A.kill=()=>{main.kill();nb.forEach(b=>b.kill());K.npos=null;};
   A.upd=(dt,t)=>{if(!c){c=v3(P.pos.x,PLAT_Y+2.2,P.pos.z);tp=v3(P.pos.x,PLAT_Y,P.pos.z);K.npos=[new V3(),new V3(),new V3()];sfx('servo');}c.lerp(v3(P.pos.x,PLAT_Y+2.2,P.pos.z),Math.min(1,dt*.8));
    sp+=dt*(t<.75?.3:1.1);K.npos.forEach((p,i)=>{const a=sp+i*2.094;p.set(c.x+Math.cos(a)*15,c.y+1,c.z+Math.sin(a)*15);});const o=eye(),live=t>=.75;
    const pg=v3(P.pos.x,P.pos.y,P.pos.z),v=pg.sub(tp);const L=v.length();if(L>.01)tp.addScaledVector(v,Math.min(1,dt*13/L));main.set(o,o.clone().add(tp.clone().sub(o).normalize().multiplyScalar(110)),!live);
    nb.forEach((b,i)=>{const n=K.nodes[i],s=n.hp>0?n.p:K.npos[i],a=Math.atan2(c.z-s.z,c.x-s.x)+(i%2?1:-1)*Math.sin(t*1.6)*.45;b.set(s,v3(s.x+Math.cos(a)*40,s.y,s.z+Math.sin(a)*40),!live);});
    if(live){A.tk=(A.tk||0)-dt;if(A.tk<=0){A.tk=.25;main.hit(95);nb.forEach(b=>b.hit(70));}}if(t>.75+2.5){A.kill();return true;}};return A;},
  // VL-03: sequestro de arsenal
  swap(){const A={name:'SWAP_WEAPON_OVERRIDE',cd:1.2,st:'teleport'};const b=K.beam(VL_C,.12);A.upd=(dt,t)=>{b.set(core(),pChest(new V3()),t<.6);if(Math.random()<.6){const c=pChest(tmpC);emit(c.x+rnd(-1,1),c.y+rnd(-1,1),c.z+rnd(-1,1),0,1,0,VL_C,.5,.4);}
    if(t>=.65){b.kill();glitchScreen(.4);sfx('glitch');const L=[0,1,2,3,4,5].filter(i=>i!==P.weapon&&!(window.uGone&&uGone(i)));if(!LEG.active&&P.weapon!==7&&!CN.on&&L.length){K.swapping=1;setWeapon(L[Math.random()*L.length|0],true);K.swapping=0;K.lastW=P.weapon;K.swAt=B.t;vlBonus=VL_CFG.swapT;unlock();
      toast('INVENTÁRIO SEQUESTRADO → '+WEAP[P.weapon].name.toUpperCase()+'<small>Overclock de Arsenal +30% · troque de arma em 0,8 s para o Buffer Overflow</small>',1.8);}return true;}};A.kill=()=>{if(b)b.kill();};return A;},
  // VL-04: desync — 2 ecos holográficos + reaparece atrás do jogador com 2 cortes
  desync(){const A={name:'TELEPORTE DE DESYNC',cd:1,st:'teleport'};const E=[];A.upd=(dt,t)=>{root.visible=Math.random()<.6;if(t<.45)return;
    if(!A.g){A.g=1;root.visible=true;const p=B.pos.clone(),sd=v3(Math.cos(B.yaw),0,-Math.sin(B.yaw));const m=new THREE.MeshBasicMaterial({color:VL_C,wireframe:true,transparent:true,opacity:.6});
     for(const s of [-1,1]){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(4,4.4,2.6),m,0,6,0),mesh(new THREE.BoxGeometry(2,1.5,1.8),m,0,9.4,0),mesh(new THREE.BoxGeometry(1.2,4,1.2),m,-1.2,2,0),mesh(new THREE.BoxGeometry(1.2,4,1.2),m,1.2,2,0));g.position.copy(p).addScaledVector(sd,s*4);g.rotation.y=B.yaw;const o=K.grp(g);o.upd=()=>{m.opacity=.6*(1-o.t/1.4);if(o.t>1.4)o.kill();};E.push(g.position.clone().add(v3(0,7,0)));}
     const f=fwdFlat();B.pos.copy(rbIn(v3(P.pos.x-f.x*8,PLAT_Y+3,P.pos.z-f.z*8),64));B.yaw=Math.atan2(P.pos.x-B.pos.x,P.pos.z-B.pos.z);burst(B.pos.clone().add(v3(0,6,0)),COL.pink,50,14,.6,1);sfx('glitch');B.jit=.1;A.n=0;}
    if(A.n<3&&t>.55+A.n*.2){A.n++;for(const s of E){const d=aimDir(s,true,34).clone().multiplyScalar(34);bullet(s.x,s.y,s.z,d.x,d.y,d.z,{col:VL_C,dmg:55,r:.5,life:3});}sfx('zap',.5);}
    A.ev(.75,'s1',slash);A.ev(1.05,'s2',slash);return t>1.35;};A.kill=()=>{root.visible=true;};return A;},
  // VL-05: matriz NULL_PTR — teia de lasers giratória + 3 dashes diagonais
  web(){const A={name:'MATRIZ DE VARREDURA NULL_PTR',cd:1.1,st:'teleport'};const L=[0,1,2,3,4,5].map(()=>K.beam(VL_C,.35));let c=null,a0=0,d0=null,d1=null;A.kill=()=>{L.forEach(b=>b.kill());K.npos=null;};
   A.upd=(dt,t)=>{if(!c){c=v3(P.pos.x,PLAT_Y+1.6,P.pos.z);a0=rnd(0,6.283);K.npos=[new V3(),new V3(),new V3()];sfx('servo');tone('square',1400,900,.25,.06);}
    const live=t>=.8,R=26;if(live)a0+=dt*.38;const N=K.npos.map((p,i)=>{const a=a0+i*2.094;return p.set(c.x+Math.cos(a)*R,c.y,c.z+Math.sin(a)*R);});
    for(let i=0;i<3;i++){const n=K.nodes[i],s=n.hp>0&&!K.crit?n.p:N[i];L[i].set(s,N[(i+1)%3],!live);const m=N[(i+1)%3].clone().add(N[(i+2)%3]).multiplyScalar(.5);L[i+3].set(s,s.clone().add(m.sub(s).multiplyScalar(1.05)),!live);}
    if(live){A.tk=(A.tk||0)-dt;if(A.tk<=0){A.tk=.25;L.forEach(b=>b.hit(80));}
     const q=t-.8,i=Math.floor(q/.7),u=(q-i*.7)/.35;if(i<3&&u<=1){if(A.di!==i){A.di=i;d0=B.pos.clone();const v=v3(P.pos.x-d0.x,0,P.pos.z-d0.z);d1=rbIn(v3(P.pos.x+v.x*.9+rnd(-4,4),PLAT_Y+3,P.pos.z+v.z*.9+rnd(-4,4)),64);B.yaw=Math.atan2(v.x,v.z);sfx('whoosh',1.6);B.jit=.05;}
      B.pos.lerpVectors(d0,d1,easeIO(u));if(Math.random()<.8)emit(B.pos.x+rnd(-2,2),B.pos.y+rnd(2,8),B.pos.z+rnd(-2,2),0,0,0,VL_C,.8,.4);if(!A['h'+i]&&!P.dead&&B.sph[0].p.distanceTo(pChest(tmpC))<4.6){A['h'+i]=1;hurtPlayer(110,B.sph[0].p);}}}
    if(t>.8+2.2){A.kill();return true;}};return A;},
  // VL-06: injeção de gravidade + chuva hexadecimal
  grav(){const A={name:'INJEÇÃO DE GRAVIDADE & CHUVA HEXADECIMAL',cd:1.1,st:'windows'};const Q=[];A.upd=(dt,t)=>{
    A.ev(0,'p',()=>{dfNova(core(),VL_C,.5,10,.6,.6);sfx('portal');tone('sine',70,50,.8,.2);toast('0x07A25884 :: INVENTORY.GRAVITY = TRUE',1.2);});
    A.ev(.75,'g',()=>{vlGrav=VL_CFG.gravP1;for(let k=0;k<6;k++){const p=rbIn(v3(P.pos.x+(k?rnd(-12,12):0),PLAT_Y,P.pos.z+(k?rnd(-12,12):0)),66),d=.55+k*.17;telegraph(p,2.8,d,VL_C);Q.push({p,d});}});
    for(const q of Q){if(!q.g&&t>.75+q.d-.3){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(2.2,2.2,2.2),rbMat(VL_C,.85)));g.add(mesh(new THREE.BoxGeometry(2.4,.25,2.4),rbMat(RB_COL.wh,.9),0,1.2,0));g.position.set(q.p.x,PLAT_Y+30,q.p.z);q.g=K.grp(g);}
     if(q.g&&q.g.g&&!q.hit){const k=clamp((t-(.75+q.d-.3))/.3,0,1);q.g.g.position.y=lerp(PLAT_Y+30,PLAT_Y+1.1,easeI(k));q.g.g.rotation.y+=dt*6;if(k>=1){q.hit=1;sfx('boom',.4);shake=Math.max(shake,.45);dfDebris(v3(q.p.x,PLAT_Y+1,q.p.z),8,VL_C,{geo:'box',speed:10,grav:14,s0:.15,s1:.45});
       if(!P.dead&&Math.hypot(P.pos.x-q.p.x,P.pos.z-q.p.z)<2.8&&P.pos.y<PLAT_Y+5)hurtPlayer(105,q.p);for(let z=0;z<6;z++){const a=z*1.047+rnd(0,.5);bullet(q.p.x,PLAT_Y+.7,q.p.z,Math.cos(a)*14,0,Math.sin(a)*14,{col:VL_C,dmg:50,r:.45,life:1.8});}const G=q.g;setTimeout(()=>{if(G.g)G.kill();},250);}}}
    return t>.75+.55+5*.17+.6;};return A;},
  // VL-07: MEM_LEAK — 8 cubos perseguidores viram zonas corrompidas
  leak(){const A={name:'MEM_LEAK — PARASITAS DE DADOS',cd:.95,st:'windows'};A.upd=(dt,t)=>{
    A.ev(.7,'s',()=>{const c=core(),rt=v3(Math.cos(B.yaw),0,-Math.sin(B.yaw));sfx('servo');for(let k=0;k<8;k++){const s=k%2?1:-1,g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(.8,.8,.8),rbMat(VL_C,.9)));g.position.copy(c).addScaledVector(rt,s*3).add(v3(0,2,0));const o=K.grp(g);o.v=v3(rt.x*s*rnd(6,12),rnd(6,12),rt.z*s*rnd(6,12));o.z=0;
      o.upd=d=>{if(!o.z){const tg=pChest(tmpC);if(o.t<1.5){o.v.lerp(tg.clone().sub(g.position).normalize().multiplyScalar(17),Math.min(1,d*2.2));}else o.v.set(0,-40,0);g.position.addScaledVector(o.v,d);g.rotation.x+=d*5;g.rotation.y+=d*4;g.scale.setScalar(1+.15*Math.sin(o.t*14));
        if(!P.dead&&g.position.distanceTo(tg)<1.4){hurtPlayer(55,g.position);o.z=1;}if(g.position.y<=PLAT_Y+.5)o.z=1;if(o.z){o.z=1;o.zt=o.t;g.position.y=PLAT_Y+.15;g.children[0].scale.set(3.6,.06,3.6);g.children[0].material.opacity=.45;sfx('hit');}return;}
       const zt=o.t-o.zt;g.children[0].material.opacity=.3+.2*Math.sin(o.t*10);if(Math.random()<.4)emit(g.position.x+rnd(-1.4,1.4),PLAT_Y+.3,g.position.z+rnd(-1.4,1.4),0,rnd(1,3),0,VL_C,.4,.5);
       if(!P.dead&&Math.hypot(P.pos.x-g.position.x,P.pos.z-g.position.z)<2.8&&P.pos.y<PLAT_Y+1.6){if(P.dashT>0){burst(g.position,VL_G,20,8,.4,.6);sfx('tick');o.kill();return;}P.fly=Math.max(0,P.fly-d*1.2);vlSlow=.1;}
       if(zt>3)o.kill();};}});return t>2.4;};return A;},
  // VL-08: DDOS_BARRAGE — 4 espirais de agulhas + investidas dos nódulos
  ddos(){const A={name:'DDOS_BARRAGE — ENXAME SUPERSÔNICO',cd:1,st:'laser',own:1};let a=0;A.kill=()=>{K.npos=null;};
   A.upd=(dt,t)=>{go(0,PLAT_Y+7,-4,3,dt);if(t<.8){A.ev(0,'al',()=>{tone('square',880,880,.15,.08);setTimeout(()=>tone('square',880,880,.15,.08),200);sfx('servo');});return;}
    const q=t-.8,w=Math.floor(q/.55);if(w<4){A.st2=(A.st2||0)-dt;if(A.st2<=0){A.st2=.06;a+=(w%2?-1:1)*.21;ringShot(core(),5,21,{col:VL_C,dmg:45,r:.42,life:3.2},a);}}
    if(!K.npos)K.npos=K.nodes.map(n=>n.p.clone());const dv=Math.floor(q/.7);if(A.dv!==dv){A.dv=dv;A.from=K.npos.map(p=>p.clone());const pc=v3(P.pos.x,P.pos.y+1.2,P.pos.z);A.to=A.from.map((p,i)=>{const d=pc.clone().sub(p).setY(0).normalize();return rbIn(pc.clone().addScaledVector(d,22).add(v3(rnd(-4,4),0,rnd(-4,4))),64);});sfx('whoosh',1.3);}
    const u=easeIO(clamp((q-dv*.7)/.5,0,1));K.npos.forEach((p,i)=>{p.lerpVectors(A.from[i],A.to[i],u);if(!P.dead&&(A['c'+i]=(A['c'+i]||0)-dt)<=0&&p.distanceTo(pChest(tmpC))<2.6){A['c'+i]=.6;hurtPlayer(80,p);}});
    if(q>4*.55+.3){A.kill();return true;}};return A;},
  // SUPREMO: KERNEL_PANIC — Apagão Logístico de Draedon
  kp(mul){mul=mul||1;const U=VL_CFG.kp,A={name:mul>1?'BLUE_SCREEN_PROTOCOL — KERNEL_PANIC':'KERNEL_PANIC — APAGÃO LOGÍSTICO DE DRAEDON',cd:mul>1?.2:1.2,big:1,own:1,st:'laser'};const wind=U.wind/mul;let bm=null,rg=[],tp=null,fq=[],wn=0,done=0;
   A.kill=()=>{vlHalt.hidden=true;K.lens=0;if(bm&&K.fx.includes(bm))bm.kill();rg.forEach(r=>r.kill());rg=[];fq.forEach(W=>{if(!W.done)popKill(W);});fq=[];bm=null;};
   A.upd=(dt,t)=>{go(0,PLAT_Y+15,-34,4,dt);K.lens=1;vlHalt.hidden=false;const o=eye();B.yaw=Math.atan2(P.pos.x-B.pos.x,P.pos.z-B.pos.z);
    if(t<wind){A.ev(0,'w',()=>{toast('SYSTEM_HALT // 0x00DEAD',1.4);glitchScreen(.5);tone('sawtooth',45,40,2,.16,AU.rev);sfx('portal');K.fqN=0;});if(Math.random()<.8){const a=rnd(0,6.283);emit(o.x+Math.cos(a)*4,o.y+rnd(-2,2),o.z+Math.sin(a)*4,-Math.cos(a)*6,0,-Math.sin(a)*6,VL_C,.6,.5);}shake=Math.max(shake,.25);return;}
    const q=t-wind;
    if(!bm){bm=K.beam(VL_C,U.w);flash(.4,.5);sfx('boom',1.2);shake=1.3;tp=v3(P.pos.x,PLAT_Y,P.pos.z).add(rbFlat(B.pos).multiplyScalar(-12));for(let k=0;k<3;k++){const m=new THREE.Mesh(new THREE.TorusGeometry(U.w*.9,.18,6,32),rbMat(VL_CY,.8));scene.add(m);rg.push({m,kill(){uKill2(m);}});}
     // 3 janelas FORCE_QUIT nas bordas do feixe
     const sd=v3(B.pos.z-P.pos.z,0,P.pos.x-B.pos.x).normalize();[[1,0],[-1,0],[0,1]].forEach(([s,f],k)=>{const c=pChest(new V3()),pp=rbIn(c.clone().addScaledVector(sd,s*9).add(v3(0,1,0)).addScaledVector(rbFlat(B.pos),f*9),62);fq.push(popup(pp,c,99,'fq'));});
     toast('OVERRIDE DE ADMIN<small>destrua as 3 janelas [ FORCE_QUIT ] antes do fim do feixe</small>',1.8);}
    const pg=v3(P.pos.x,P.pos.y,P.pos.z),v=pg.sub(tp),L=v.length(),vs=U.chase*mul;if(L>.01)tp.addScaledVector(v,Math.min(1,dt*vs/L));const e=o.clone().add(tp.clone().sub(o).normalize().multiplyScalar(130));bm.set(o,e,false);
    rg.forEach((r,k)=>{const u=((q*.8+k/3)%1)*.6+.05;r.m.position.lerpVectors(o,tp,u);r.m.lookAt(tp);r.m.rotation.z+=dt*4;});
    if(!P.dead&&pointSegDist(pChest(tmpC),o,e)<U.w*.55+.55&&(A.bt=(A.bt||0)-dt)<=0){A.bt=.3;hurtPlayer(150,o,{unblockable:true});}
    wn-=dt;if(wn<=0){wn=.75/mul;const c=pChest(new V3()),a=rnd(0,6.283),r=rnd(6,10);popup(rbIn(c.clone().add(v3(Math.cos(a)*r,.6,Math.sin(a)*r)),62),c,1.1);}
    if(!done&&(K.fqN||0)>=U.fq){done=1;const c=core();bm.set(tp.clone().setY(PLAT_Y+2),c,false);A.kill();K.cur=null;for(let k=0;k<6;k++)bolt(c.clone().add(v3(rnd(-6,6),rnd(-6,6),rnd(-6,6))),c,.9,VL_G);
     B.hp=Math.max(1,B.hp-B.maxHp*U.bonus);flash(.6,.6);shake=1.6;dmgText(c.clone().add(v3(0,4,0)),'FEIXE REFLETIDO −9%','weak');segfault(U.stun);setState(B,'idle',U.stun+.5);return;}
    if(q>U.beam){A.kill();return true;}};return A;}};
 B.vlDbg={ATK,K,segfault,nodeHit};
 B.absorb=()=>false;
 B.phases=[{at:VL_CFG.phase2,fn(){K.cancel();popClear();clearWindows();clearBullets();vlHalt.hidden=true;K.tr=.001;K.seg=0;B.stunT=0;setState(B,'idle',VL_CFG.tr);}}];
 B.chips=()=>{const a=nAlive(),c=[rbPh(B),[B.defNow()>0?'ARMADURA 50% · A FOICE IGNORA':'ARMADURA PERFURADA','#94a3b8'],K.crit?['NÓDULOS FUNDIDOS · FIREWALL OFF','#f87171']:['FIREWALL ['+a+'/3]'+(a?' −'+Math.round(fw()*100)+'%':''),a?'#e879f9':'#4ade80']];
  if(K.seg>0)c.push(['SEGFAULT ×1,6','#4ade80']);if(K.lock>=0)c.push(['ADAPTATION_LOCK · '+WEAP[K.lock].name.split(' — ')[0].toUpperCase()+' −55%','#f0abfc']);if(vlCache>0)c.push(['BUFFER OVERFLOW · +30%','#4ade80']);
  if(vlBonus>0)c.push(['OVERCLOCK DE ARSENAL +30%','#fbbf24']);if(vlGrav>0)c.push(['INVENTORY.GRAVITY','#f87171']);if(term())c.push(['BLUE_SCREEN · NÚCLEO +50%','#f87171']);else if(crit())c.push(['STACK_OVERFLOW','#f87171']);return c;};
 B.reset=()=>{K.cancel();popClear();clearWindows();hideInventory();vlHalt.hidden=true;K.tr=0;K.seg=0;K.bur=0;K.sw=-99;K.swAt=-99;K.lockAt=-99;unlock();vlGrav=vlBonus=vlCache=vlSlow=0;root.visible=true;restore();K.bt=[];K.npos=null;K.lens=0;K.ult=K.cc=K.crit=0;K.ch=0;K.pr=VL_CFG.passive.iv;setState(B,'idle',2.2);B.pos.set(0,PLAT_Y+3,-26);};
 B.cleanup=()=>{K.cancel();popClear();clearWindows();hideInventory();vlHalt.hidden=true;unlock();vlGrav=vlBonus=vlCache=vlSlow=0;root.visible=true;K.lens=0;K.npos=null;};
 B.ai=dt=>{const cr=crit();dt*=cr?VL_CFG.spd.crit:p2()?VL_CFG.spd.p2:VL_CFG.spd.p1;
  B.st+=dt;K.vw-=dt;K.tick(dt);popTick(dt);pose='';if(K.lastW!==P.weapon){const first=K.lastW===undefined;K.lastW=P.weapon;if(!first)weaponChanged();}
  K.bur=Math.max(0,(K.bur||0)-B.maxHp*.012*dt);if(K.nre>0&&(K.nre-=dt)<=0){restore();toast('FIREWALL REINICIADO [3/3]',1);}
  if(K.tr>0){const t=K.tr+=dt;go(0,PLAT_Y+3,-6,3,dt);if(t>.5&&!K.t1){K.t1=1;restore();const c=core();toast('CRITICAL_EXCEPTION: 0x00VAELIS<small>OVERCLOCK CORROMPIDO · FASE 2 · nódulos 2× mais rápidos</small>',2.2);glitchScreen(.6);for(let k=0;k<8;k++)bolt(c,c.clone().add(v3(rnd(-9,9),rnd(-6,6),rnd(-9,9))),.8,VL_C);dfNova(c,VL_C,.5,8,.5,.7);roar(B);}if(t>=VL_CFG.tr){K.tr=0;K.t1=0;setState(B,'idle',.7);}return;}
  // STACK_OVERFLOW: nódulos fundidos nos ombros, anel passivo de cubos
  if(cr){if(!K.crit){K.crit=1;restore();shake=1;sfx('boom',.7);glitchScreen(.5);tone('square',1600,200,.6,.1);toast('ERRO FATAL — LIMITADORES DE SEGURANÇA CORROMPIDOS<small>STACK_OVERFLOW · firewall desligado · chefe +35% mais rápido</small>',2.4);}
   K.pr-=dt;if(K.pr<=0){K.pr=VL_CFG.passive.iv;ringShot(core(),VL_CFG.passive.n,15,{col:VL_C,dmg:50,r:.6,life:3},rnd(0,6.283));sfx('glitch');}if(Math.random()<.4){const c=core();emit(c.x+rnd(-2,2),c.y+rnd(-2,2),c.z+rnd(-2,2),rnd(-3,3),rnd(1,4),rnd(-3,3),Math.random()<.5?VL_C:VL_CY,.5,.5);}}
  if(K.cur){const A=K.cur;A.t+=dt;if(A.upd(dt,A.t)&&K.cur===A)K.end(cr?VL_CFG.cd.crit:A.cd*(p2()?VL_CFG.cd.p2:VL_CFG.cd.p1));return;}
  B.orb+=dt*(p2()?.5:.35);go(clamp(P.pos.x+Math.sin(B.orb)*17,-62,62),PLAT_Y+3+Math.sin(B.t*.7),clamp(P.pos.z+Math.cos(B.orb)*17,-62,62),1,dt);B.cd-=dt;
  if(K.bur>B.maxHp*.03&&B.cd<1&&!cr){K.bur=0;K.start(ATK.desync());return;}
  if(B.cd<=0){const h=hk();
   if(p2()&&h<=VL_CFG.term){K.start(ATK.kp(VL_CFG.kp.termMul));return;}
   if(p2()&&!K.ult&&h<=VL_CFG.ult){K.ult=1;K.start(ATK.kp(1));return;}
   if(cr&&!K.cc){K.cc=1;K.start(ATK.kp(1));return;}
   if(cr){const ch=['desync','web','ddos'][K.ch++%3];K.start(ATK[ch]());return;}
   const L=p2()?['ring','tri','leak','ddos','web','pop','desync']:['pop','beam','web','grav','desync'];if(p2()&&K.ult&&Math.random()<.12)L.push('kp');if(B.t-(K.sw||-99)>14)L.push('swap');
   const k=K.pick(L);if(k==='swap')K.sw=B.t;K.start(k==='kp'?ATK.kp(1):ATK[k]());}};
 const anim0=B.anim;B.anim=(dt,b)=>{build();K.seg=Math.max(0,(K.seg||0)-dt);if(K.segOn&&K.seg<=0&&B.active)restore();K.segOn=K.seg>0;
  const s=B.state,st=B.st,n0=B.n;if(K.cur&&K.cur.st){B.state=K.cur.st;B.st=K.cur.t;B.n=0;}try{anim0(dt,b);}finally{B.state=s;B.st=st;B.n=n0;}
  if(kneel>0&&B.mech){B.mech.thighR.rotation.x=lerp(B.mech.thighR.rotation.x,-1.2,kneel);B.mech.thighL.rotation.x=lerp(B.mech.thighL.rotation.x,-.2,kneel);B.mech.shinR.rotation.x=lerp(B.mech.shinR.rotation.x,1.5,kneel);B.mech.shinL.rotation.x=lerp(B.mech.shinL.rotation.x,1.6,kneel);B.torso.rotation.set(.3*kneel,0,0);B.head.rotation.set(.5*kneel,0,0);}
  if(!ready)return;const c=B.sph[0].p,sp=p2()?2:1;phaseN+=dt*1.1*sp;const fw0=fwd(),rt=v3(fw0.z,0,-fw0.x),vis=B.g.visible;
  K.nodes.forEach((n,i)=>{const a=phaseN+i*2.094,tg=tmpA;
   if(K.npos)tg.copy(K.npos[i]);
   else if(K.crit)tg.copy(c).addScaledVector(rt,i===0?3.4:i===1?-3.4:0).addScaledVector(fw0,i===2?-2.4:0).add(tmpB.set(0,i===2?3.4:2.2,0));
   else if(K.lens)tg.copy(c).addScaledVector(fw0,5.2).addScaledVector(rt,(i===1?3.2:i===2?-3.2:0)).add(tmpB.set(0,i?1:3.2,0));
   else tg.set(c.x+Math.cos(a)*5.6,c.y+Math.sin(a*1.3+i)*1.7-(i===2?2:0),c.z+Math.sin(a)*5.6);
   if(n.p.lengthSq()<1||n.p.distanceTo(tg)>40)n.p.copy(tg);n.p.lerp(tg,Math.min(1,dt*(K.npos?14:7)));const al=n.hp>0&&!n.boom;
   if(n.o){if(n.o.parent===B.g){n.o.position.copy(n.p);const k=B.mech?root.scale.x:1;n.o.scale.setScalar(k*(n.born===undefined?1:n.born));}n.o.rotation.z+=dt*2;n.o.rotation.y+=dt;n.o.visible=al&&root.visible;}
   if(K.crit&&al&&Math.random()<.15)emit(n.p.x,n.p.y+.6,n.p.z,rnd(-.5,.5),rnd(1.5,3),rnd(-.5,.5),C(.4,.35,.45),.9,.9);
   n.gl.visible=al&&root.visible;n.gl.position.copy(n.p);n.gl.scale.setScalar(2+Math.sin(B.t*6+i)*.3);n.ln.visible=al&&root.visible&&!K.npos;n.ln.position.copy(c);n.ln.lookAt(n.p);n.ln.scale.set(.05,.05,c.distanceTo(n.p));K.sph[i].p.copy(al&&vis&&!K.crit?n.p:tmpB.set(0,-900,0));K.sph[i].r=al&&!K.crit?1.5:.01;});};
 B.dieAnim=()=>{B.jit=0;};
 // ---- entrada: "Inicialização Anômala: Protocolo 0x00" (6 s) ----
 B.arrival=()=>{B.phase=1;B.reset();kneel=0;B.pos.set(0,PLAT_Y+3,-18);K.nodes.forEach(n=>{n.born=0;n.p.set(0,0,0);});const cut=new THREE.Plane(v3(0,-1,0),PLAT_Y-2),mats=new Set();B.g.traverse(q=>{if(q.isMesh&&q.material)mats.add(q.material);});const lc=renderer.localClippingEnabled;renderer.localClippingEnabled=true;mats.forEach(m=>{m.clippingPlanes=[cut];m.needsUpdate=true;});let done=false;const un=()=>{if(done)return;done=true;mats.forEach(m=>{m.clippingPlanes=null;m.needsUpdate=true;});renderer.localClippingEnabled=lc;};
  let pops=[],scan=null;const popsKill=()=>{pops.forEach(m=>uKill2(m));pops=[];if(scan){scan.kill();scan=null;}};const sysTex=vlTex('WARNING // SYSTEM_OVERRIDE');
  return {blendIn:0,blendOut:.6,upd(dt,t){const k=clamp(t/1.45,0,1);cut.constant=PLAT_Y-2+Math.floor(k*9)/9*26;
    if(t<1.5){for(let q=0;q<4;q++)emit(rnd(-4,4),cut.constant-rnd(0,.5),-18+rnd(-2,2),rnd(-6,6),0,0,Math.random()<.5?VL_C:RB_COL.cy,.6,.3);if(Math.random()<.3){const y=PLAT_Y+rnd(1,14);bolt(v3(-14,y,-18+rnd(-3,3)),v3(14,y,-18+rnd(-3,3)),.15,VL_CY);}}else un();
    const b=easeO(clamp((t-1.8)/1.2,0,1));K.nodes.forEach(n=>{n.born=b;});B.jit=t<1.5&&Math.random()<.3?.03:0;
    if(t>3.2&&t<4.8){if(!pops.length){const c=core();for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.65),new THREE.MeshBasicMaterial({map:sysTex,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.position.copy(c).add(v3((i-1)*6,rnd(-1,3),3+Math.abs(i-1)*-1.5));m.rotation.set(0,(i-1)*-.35,(i-1)*.12);scene.add(m);pops.push(m);}scan=K.beam(VL_C,.25);sfx('glitch');}
     pops.forEach((m,i)=>{const u=(t-3.2-i*.15);m.scale.set(1,u<0?.01:Math.min(1,u*6)*(Math.random()<.1?.2:1),1);});const o=eye(),u=(t-3.2)/1.6;scan.set(o,v3(lerp(-14,14,u),PLAT_Y,lerp(-2,8,u)),false);}else if(t>=4.8)popsKill();},onEnd(){un();popsKill();K.nodes.forEach(n=>{n.born=1;});},shots:[
   {d:1.5,fov:48,on(){fadeTo(0,.2);sfx('glitch');glitchScreen(.9);cineNarr('BOOTING ANOMALY_00',true);noise(.4,.12,'highpass',4000);},off(){cineNarr(null);},cam:camDolly(v3(8,PLAT_Y+4,2),v3(6,PLAT_Y+5,0),v3(0,PLAT_Y+7,-18),v3(0,PLAT_Y+9,-18))},
   {d:1.7,fov:40,on(){dfNova(core(),VL_C,.5,9,.5,.6);sfx('zap');tone('sine',55,48,1.4,.2);},ev:[[.3,()=>sfx('servo')],[.6,()=>K.nodes.forEach(n=>{burst(n.p,COL.pink,20,6,.4,.7);bolt(n.p,core(),.6,VL_C);})]],cam:(k,t,O,L)=>{L.copy(B.sph[0].p);O.copy(L).add(tmpA.set(6-k*2,1,12));}},
   {d:1.6,fov:46,on(){tone('square',988,988,.09,.07);cineNarr('WARNING // SYSTEM_OVERRIDE',true);},off(){cineNarr(null);},cam:(k,t,O,L)=>{L.copy(B.sph[0].p);O.copy(L).add(tmpA.set(-8+k*4,3,14));}},
   {d:1.2,fov:46,on(){roar(B);cineCard(B.no,'VAELIS-00',B.title);},off(){cineCard(null);},cam:(k,t,O,L)=>{L.copy(B.sph[0].p);O.set(-5,PLAT_Y+3,-3+k*2);}}]};};
 // ---- morte: "BSOD / Desfragmentação Total" (5,2 s) ----
 B.vlDeath=()=>{let T=0,c0=null,W=[];const once={},ev=(t,f)=>{if(T>=t&&!once[t]){once[t]=1;f();}};const cut=rbCut(B,[VL_C,VL_CY],'box',{h:18,w:3.6,n:4});if(!vlFatal)vlFatal=vlTex('FATAL_ERROR // 0x00000000');
  const tick=dt=>{T+=dt;if(!c0)c0=B.pos.clone();B.yaw=lerp(B.yaw,0,Math.min(1,dt*4));
   ev(.01,()=>{K.cancel();popClear();clearWindows();clearBullets();vlHalt.hidden=true;$('game').style.filter='invert(1) hue-rotate(180deg)';setTimeout(()=>{$('game').style.filter='none';},180);flash(.7,.4);tone('square',2400,1800,.08,.12);noise(.15,.3,'highpass',5000);});
   K.nodes.forEach((n,i)=>ev(.9+i*.4,()=>{if(n.o)n.o.visible=true;n.hp=1;n.boom=1;tone('sawtooth',900,120,.4,.1);burst(n.p,COL.pink,60,18,.7,1.1);dfNova(n.p.clone(),VL_C,.5,6,.4,.7);sfx('boom',.5);shake=Math.max(shake,.6);}));
   const k=easeI(clamp((T-2.2)/.5,0,1));if(T>2.2){kneel=k;B.pos.set(lerp(c0.x,0,k),lerp(c0.y,PLAT_Y-1.2,k),lerp(c0.z,-8,k));}ev(2.7,()=>{sfx('heavy');shake=.9;ringFx(v3(0,PLAT_Y+.3,-8),VL_C,14,.5,false);});
   if(T>2.2&&T<3.6&&W.length<30&&Math.random()<.5){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1),new THREE.MeshBasicMaterial({map:vlFatal,transparent:true,side:THREE.DoubleSide,depthWrite:false}));const c=B.sph[0].p;m.position.set(c.x+rnd(-6,6),c.y+rnd(-4,5),c.z+rnd(1,5));scene.add(m);W.push(m);tone('square',rnd(300,900),200,.05,.04);}
   if(T>2.6&&T<3.6&&Math.random()<.5){const e=eye();emit(e.x+rnd(-.4,.4),e.y,e.z+rnd(-.4,.4),0,0,0,Math.random()<.5?C(.2,.5,2.6):C(.02,.02,.05),.7,.3);}
   W.forEach(m=>{m.lookAt(camera.position);m.material.opacity=Math.random()<.15?.1:.95;});ev(3.55,()=>{W.forEach(m=>uKill2(m));W=[];tone('sawtooth',440,40,.9,.15);tone('sine',110,30,1.4,.15);});
   if(T>=3.6)cut.set(clamp((T-3.6)/1.45,0,1));ev(VL_CFG.death-.05,()=>{B.g.visible=false;rbSpoils(0,-8);});};
  return {col:C(2.6,.4,1.8),shots:[{d:1.6,fov:44,upd:tick,cam:(k,t,O,L)=>{L.copy(B.sph[0].p);O.copy(L).add(tmpA.set(9,2,15));}},{d:1.8,fov:42,upd:tick,cam:(k,t,O,L)=>{L.copy(B.sph[0].p);O.set(L.x-6+k*3,PLAT_Y+4,L.z+14);}},{d:1.8,fov:44,upd:tick,cam:(k,t,O,L)=>{L.set(0,PLAT_Y+4+k*4,-8);O.set(4,PLAT_Y+3,8);},off(){tick(.2);}}],end(){cut.end();kneel=0;W.forEach(m=>uKill2(m));K.nodes.forEach(n=>{n.boom=0;});}};};
 return B;})(MAKERS[1]);
DEATH.vaelis=B=>B.vlDeath();

// =====================================================================
//  III · APEIRON — O Monólito de Terminus (rework hardcore)
//  Armadura Rúnica 50% (−10% por satélite quebrado, 0 na Ruptura, 15% fixa no colapso), ponta de ametista = ponto fraco,
//  satélites com vida própria, supressão de voo, Fendas Violetas (pulso antigravidade), Contra-Pulso (tiros magenta + dash)
// =====================================================================
const AP_CFG={phase2:.5,ult:.35,crit:.15,term:.05,armor:.5,critArmor:.15,breakT:5,breakMul:1.25,tipMul:1.5,termTip:1.6,flyAlt:24,flyFrac:{p1:.5,p2:.45},flyDrain:3,pull:20,
 spd:{p1:1.1,p2:1.2,crit:1.3},cd:{crit:.3},quad:3.5,bast:{trig:.15,t:2,stun:1.5},sat:{hits:3,re:16,fast:4},rift:3.5,anti:1.5,
 cata:{wind:1.5,beam:4,anchors:3,stun:3,bonus:.08,termMul:1.3},passive:2,tr:2,death:5.2};
const AP_C=C(1.6,.5,3),AP_A=C(2.2,.9,3),AP_M=C(2.8,.35,1.8),AP_MR=.56;// AP_M/AP_MR: núcleo magenta (dá para atravessar com dash)
MAKERS[2]=(mk=>function(){const B=mk(),K=rbKit(B),mono=B.mono,anim0=B.anim;B.rework='ap';B.phase=1;let veins=1,fall=null;const HY=22;
 const tip=mono.children[2],obs=tip.material;K.brk=0;mono.rotation.order='ZXY';// inclinação no mundo, giro no próprio eixo
 const tipP=()=>B.sph[3]?B.sph[3].p.clone():v3(mono.position.x,mono.position.y-15,mono.position.z);
 // cratera rúnica permanente
 const crater=new THREE.Group();crater.visible=false;scene.add(crater);{const m=rbMat(AP_C,.5);for(const r of [6,7.4])crater.add(meshR(new THREE.RingGeometry(r-.16,r,6+(r|0)*4),m,0,0,0,-Math.PI/2,0,0));for(let k=0;k<9;k++){const a=k*.698;crater.add(meshR(new THREE.PlaneGeometry(.35,rnd(4,9)),m,Math.sin(a)*9.5,0,Math.cos(a)*9.5,-Math.PI/2,0,-a));}const bl=new THREE.Mesh(discGeo,new THREE.MeshBasicMaterial({color:0x06030c,transparent:true,opacity:.75,depthWrite:false}));bl.scale.setScalar(6);crater.add(bl);crater.position.set(0,PLAT_Y+.55,0);}
 const go=(x,y,z,sp,dt)=>{B.pos.lerp(tmpD.set(x,y,z),Math.min(1,dt*sp));};
 const p2=()=>B.phase>1,hk=()=>B.hp/B.maxHp,crit=()=>p2()&&hk()<=AP_CFG.crit,term=()=>p2()&&hk()<=AP_CFG.term;
 // ---- satélites (orbiting_shards): os cristais B.crys agrupados em 4 / 6 blocos ----
 K.sats=[];K.om='';K.bt=[];
 function sats(n){K.sats=[];for(let i=0;i<n;i++)K.sats.push({i,hp:AP_CFG.sat.hits,alive:true,rt:0,cd:0,hc:0,p:new V3(mono.position.x,PLAT_Y+8,mono.position.z)});}
 const broken=()=>Math.min(4,K.sats.filter(q=>!q.alive).length);
 function flyOrb(p){const o=glowSprite(AP_A,1.6);o.position.copy(p);scene.add(o);let t=0;const v=v3(rnd(-6,6),rnd(4,9),rnd(-6,6)),c=new V3();
  addFx({update(dt){t+=dt;pChest(c);v.lerp(c.sub(o.position).normalize().multiplyScalar(36),Math.min(1,dt*(t<.3?1:6)));o.position.addScaledVector(v,dt);if(o.position.distanceTo(pChest(new V3()))<1.4||t>2.5){scene.remove(o);o.material.dispose();P.fly=Math.min(FLY_MAX,P.fly+1.5);sfx('tick');return false;}return true;}});}
 function hitSat(q){if(q.cd>0||!q.alive)return;q.cd=.16;q.hp--;burst(q.p,COL.purple,14,8,.4,.6);sfx('hit');
  if(q.hp<=0){q.alive=false;q.rt=AP_CFG.sat.re;dfDebris(q.p.clone(),14,AP_C,{solid:0x3a3f55,geo:'tet',speed:12,grav:14,s0:.25,s1:.8});bolt(q.p,mono.position.clone().add(v3(0,-6,0)),.8,AP_C);sfx('boom',.5);flyOrb(q.p);K.bt.push(B.t);
   toast('SATÉLITE ESTILHAÇADO<small>Armadura Rúnica −10% · '+Math.round(B.defNow()*100)+'% agora</small>',1.1);
   const all=K.sats.every(z=>!z.alive),fast=K.bt.slice(-K.sats.length);if(all&&fast.length===K.sats.length&&B.t-fast[0]<=AP_CFG.sat.fast)rupture('satélites estilhaçados');}}
 // golpes do jogador por posição (tiros, projéteis de arma, corpo a corpo, lança Tesla)
 function struck(p,r){for(const o of pshots)if(o.pos.distanceTo(p)<r)return true;for(const o of AW.pr)if(o.pos.distanceTo(p)<r+.2)return true;if(P.atkT<.12&&pChest(tmpC).distanceTo(p)<r+3.2)return true;if(TES.alive>0&&P.weapon===4&&pointSegDist(p,TES.tip,TES.end)<r)return true;return false;}
 function satTick(dt){for(const q of K.sats){q.cd-=dt;q.hc-=dt;if(!q.alive){if((q.rt-=dt)<=0){q.alive=true;q.hp=AP_CFG.sat.hits;burst(q.p,AP_A,16,8,.4,.6);}continue;}if(struck(q.p,2.4))hitSat(q);}}
 // ---- armadura ----
 B.defNow=()=>K.brk>0?0:crit()?AP_CFG.critArmor:Math.max(.1,AP_CFG.armor-.1*broken());B.knockImmune=true;
 const nearTip=at=>at&&at.distanceTo(tipP())<3.6;
 B.dmgMod=(d,o,at)=>{if(K.tr>0)return d*.2;if(K.brk>0)d*=AP_CFG.breakMul;
  if(K.sh>0&&at&&!o.dot){if(at.y<mono.position.y-11&&!o.ranged){breakBast();return d;}if(o.ranged){reflect(at);if(Math.random()<.3)dmgText(at.clone().add(v3(0,1.5,0)),'REFLETIDO','weak');return 0;}d*=.35;}
  if(nearTip(at)&&!o.dot){d*=AP_CFG.tipMul;if(term())d*=AP_CFG.termTip;K.frac=(K.frac||0)+1;if(Math.random()<.25)dmgText(at.clone().add(v3(0,1.5,0)),term()?'PONTA EXPOSTA!':'PERFURAÇÃO','info');}
  if(K.cp&&!o.dot){K.cp=0;d*=2;dmgText(at?at.clone().add(v3(0,2,0)):B.focus(new V3()),'CONTRA-PULSO ×2','info');}return d;};
 B.onHit=d=>{K.bur=(K.bur||0)+d;if(K.bur>=B.maxHp*AP_CFG.bast.trig){K.bur=0;if(!(K.sh>0)&&!K.tr&&!(K.cur&&K.cur.big))K.bastQ=true;}};
 function rupture(why){K.brk=AP_CFG.breakT;const p=tipP();dfNova(p,AP_A,1,14,.5,.7);burst(p,COL.purple,80,18,.9,1.2);for(let k=0;k<4;k++)bolt(pChest(new V3()),p,1,AP_C);sfx('boom',.8);sfx('parry');toast('RUPTURA DE ARMADURA<small>'+(why||'')+' · veios apagados por 5 s · +25% de dano</small>',2);}
 function reflect(at){const v=pChest(new V3()).sub(at).normalize().multiplyScalar(30);bullet(at.x,at.y,at.z,v.x,v.y,v.z,{col:AP_M,dmg:60,r:AP_MR,life:2.5});}
 function breakBast(){if(!(K.sh>0))return;K.sh=0;K.om='';if(K.cur&&K.cur.bast){K.cur=null;}B.stunT=Math.max(B.stunT,AP_CFG.bast.stun);setState(B,'idle',AP_CFG.bast.stun+.4);burst(tipP(),COL.purple,60,16,.6,1);sfx('parry');sfx('boom',.6);toast('BASTIÃO QUEBRADO<small>golpe na ponta · atordoado</small>',1.3);}
 // ---- Fendas Violetas: pisar = pulso antigravidade ----
 function rift(p){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.4,6),rbMat(AP_A,.8));m.rotation.set(-Math.PI/2,0,rnd(0,3.14));m.position.set(p.x,PLAT_Y+.14,p.z);const o=K.grp(m);const c=v3(p.x,PLAT_Y,p.z);
  o.upd=()=>{m.material.opacity=.45+.35*Math.sin(o.t*12);if(o.t>AP_CFG.rift){o.kill();return;}if(!P.dead&&P.pos.y<PLAT_Y+1.2&&Math.hypot(P.pos.x-c.x,P.pos.z-c.z)<2.4&&!(K.anti>0)){K.anti=AP_CFG.anti;P.vel.y=30;burst(c,COL.purple,24,10,.5,.6);sfx('whoosh',1.4);toast('PULSO ANTIGRAVIDADE<small>sem supressão por 1,5 s · ataque a coroa</small>',.9);}};}
 // ---- ferramentas ----
 function spikes(c,dir,sp,life,dmg){const g=new THREE.Group(),n=v3(-dir.z,0,dir.x),m=rbMat(AP_A,.9);for(let k=-14;k<=14;k++)g.add(mesh(new THREE.ConeGeometry(.55,2.6,4),m,n.x*k*2.2,1.3,n.z*k*2.2));g.position.set(c.x,PLAT_Y,c.z);const o=K.grp(g);let h=0;
  o.upd=dt=>{g.position.addScaledVector(dir,sp*dt);const k=o.t<.15?o.t/.15:o.t>life-.2?(life-o.t)/.2:1;g.scale.y=Math.max(.01,k);const r=tmpA.subVectors(P.pos,g.position),al=r.x*dir.x+r.z*dir.z,sd=r.x*n.x+r.z*n.z;if(!h&&!P.dead&&Math.abs(al)<1.2&&Math.abs(sd)<31&&P.pos.y<PLAT_Y+2.4){h=1;hurtPlayer(dmg||90,g.position);}if(o.t>life)o.kill();};return o;}
 function laser(a,b,tele,live,dmg,w){const L=K.beam(AP_A,w||.3),o=K.add({t:0});o.kill=()=>{if(K.fx.includes(L))L.kill();K.rm(o);};let h=0;
  o.upd=()=>{L.set(a,b,o.t<tele);if(o.t>=tele&&!h&&!P.dead&&pointSegDist(pChest(tmpC),a,b)<(w||.3)+.55){h=1;hurtPlayer(dmg||85,a);}if(o.t>tele+live)o.kill();};if(tele<.05)sfx('zap',.4);return o;}
 function column(p,delay){const m=new THREE.MeshStandardMaterial({color:0x3a3f55,emissive:0x9333ea,emissiveIntensity:.7,flatShading:true,roughness:.6}),g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(1.5,2.4,14,6),m,0,7,0));g.position.set(p.x,PLAT_Y-14,p.z);g.visible=false;const o=K.grp(g);let h=0,on=0;
  o.upd=()=>{const t=o.t-delay;if(t<0)return;if(!on){on=1;g.visible=true;sfx('boom',.35);shake=Math.max(shake,.35);breakTiles(p,1.5,5);}const k=t<.22?easeO(t/.22):1;g.position.y=PLAT_Y-14+14*k;
   if(t>.22&&!o.sh){o.sh=1;dfDebris(v3(p.x,PLAT_Y+13,p.z),10,AP_C,{solid:0x3a3f55,geo:'tet',speed:14,grav:12,s0:.3,s1:.8,life:2});for(let z=0;z<6;z++){const a=z*1.047+rnd(0,.5),mg=z%3===0;bullet(p.x,PLAT_Y+13,p.z,Math.cos(a)*12,15,Math.sin(a)*12,{col:mg?AP_M:AP_C,dmg:60,r:mg?AP_MR:.55,grav:9,life:2.6});}}
   if(!h&&!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<2.9&&P.pos.y<g.position.y+14&&t<.5){h=1;hurtPlayer(110,p);P.vel.y=Math.max(P.vel.y,14);}if(t>.9){g.scale.y=Math.max(.01,1-(t-.9)*4);if(t>1.15)o.kill();}};}
 // ---- 4 quadrantes (HUD) ----
 const qh=document.createElement('div');qh.hidden=true;qh.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:7';qh.innerHTML='<style>.apq{position:absolute;display:grid;place-items:center;font:900 13vmin/1 system-ui;color:#d8b4fe;text-shadow:0 0 24px #9333ea,0 0 4px #000;border:2px solid rgba(168,85,247,.5);box-sizing:border-box;opacity:.42}.apq.on{opacity:1;background:radial-gradient(rgba(147,51,234,.3),transparent 70%)}</style>'+[[0,0],[50,0],[0,50],[50,50]].map(([x,y])=>`<div class="apq" style="left:${x}%;top:${y}%;width:50%;height:50%"><span></span></div>`).join('');document.body.appendChild(qh);const qe=[...qh.querySelectorAll('.apq')],AR={L:'←',R:'→',U:'↑',D:'↓'},OP={L:'R',R:'L',U:'D',D:'U'};
 const camR=()=>v3(Math.cos(yaw),0,-Math.sin(yaw)),camF=()=>{const r=camR();return v3(-r.z,0,r.x).multiplyScalar(-1);};
 const ATK={
  // AP-01
  pill(){const A={name:'ERUPÇÃO DE PILARES & CHUVA DE AMETISTA',cd:1.1};let n=0;A.upd=(dt,t)=>{K.low=1;
    if(!n){n=8;const c=P.pos.clone(),a0=rnd(0,6.283),rev=Math.random()<.5;for(let k=0;k<n;k++){const j=rev?n-1-k:k,R=Math.max(1.5,22-j*2.8),p=rbIn(v3(c.x+Math.cos(a0+j*.8)*R,PLAT_Y,c.z+Math.sin(a0+j*.8)*R),70),d=.8+k*.14;telegraph(p,3,d,AP_C);column(p,d);}sfx('rumble',1.5);tone('sine',60,40,.8,.2);}
    if(t>.8+8*.14+1.2){K.low=0;return true;}};A.kill=()=>{K.low=0;};return A;},
  // AP-02 / AP-02+
  quad(){const A={name:null,cd:p2()?1.2:1.3,big:1};const T0=p2()?.85:.9;let dirs=['L','R','U','D'],inv=0,base=null,out=0,pulse=0,cross=null,ax=[];
   A.kill=()=>{qh.hidden=true;K.lev=0;if(cross)cross.kill();cross=null;ax.forEach(l=>{if(K.fx.includes(l))l.kill();});ax=[];};toast(p2()?'INVERSÃO DOS 4 QUADRANTES<small>as setas se invertem no meio · lasers giram</small>':'DECRETO DOS 4 QUADRANTES<small>resista à seta acesa · não toque as bordas</small>',1.4);sfx('portal');
   A.upd=(dt,t)=>{if(!cross){const g=new THREE.Group(),m=rbMat(AP_C,.5);for(const r of [0,1.571])g.add(meshR(new THREE.PlaneGeometry(1,110),m,0,0,0,-Math.PI/2,0,r));g.position.set(P.pos.x,PLAT_Y+.6,P.pos.z);cross=K.grp(g);if(p2())ax=[K.beam(AP_A,.35),K.beam(AP_A,.35)];}
    if(t<T0){cross.g.children.forEach(c=>c.material.opacity=.3+.3*Math.sin(t*20));return;}
    const q=t-T0;if(!base){base=v3(P.pos.x,PLAT_Y+7,P.pos.z);base.x=clamp(base.x,-40,40);base.z=clamp(base.z,-40,40);dirs.sort(()=>Math.random()-.5);qh.hidden=false;}
    if(p2()&&!inv&&q>=AP_CFG.quad/2){inv=1;dirs=dirs.map(d=>OP[d]);tone('square',1200,300,.3,.1);tone('sine',55,40,.8,.2);flash(.2,.2);toast('INVERSÃO',.6);}
    if(ax.length){const r=cross.g.position,ang=clamp(q/AP_CFG.quad,0,1)*.785;cross.g.rotation.y=ang;ax.forEach((l,k)=>{const a=ang+k*1.571,d=v3(Math.cos(a),0,Math.sin(a));l.set(v3(r.x-d.x*55,PLAT_Y+1,r.z-d.z*55),v3(r.x+d.x*55,PLAT_Y+1,r.z+d.z*55),false);});A.lt=(A.lt||0)-dt;if(A.lt<=0){A.lt=.3;ax.forEach(l=>l.hit(80));}}
    const i=Math.min(3,Math.floor(q/(AP_CFG.quad/4)));qe.forEach((e,k)=>{e.classList.toggle('on',k===i);e.firstChild.textContent=AR[dirs[k]];e.style.transform=k===i?`scale(${1+.02*Math.sin(t*22)})`:'none';});
    K.lev=1;P.flying=false;const r=camR(),d=dirs[i],pl=.55+.45*Math.sin(q*9);P.pos.y=lerp(P.pos.y,base.y+(K.ly||0),Math.min(1,dt*5));P.vel.y=0;const F=23*pl;if(d==='L')P.vel.addScaledVector(r,-F*dt*2.2);else if(d==='R')P.vel.addScaledVector(r,F*dt*2.2);K.ly=clamp((K.ly||0)+((d==='U'?1:d==='D'?-1:0)*4.2*pl+(keys.Space?5:0)-(keys.KeyC||keys.KeyS&&d==='U'?5:0)+(d==='D'&&keys.KeyW?5:0))*dt,-8,8);
    const off=v3(P.pos.x-base.x,0,P.pos.z-base.z);if(!out&&(off.length()>17||Math.abs(K.ly)>6.4)){out=1;hurtPlayer(120,null,{unblockable:true});toast('ARREMESSADO CONTRA A BORDA',1.2);shake=1;}
    pulse-=dt;if(pulse<=0){pulse=.34;const c=pChest(new V3()),o={L:r.clone(),R:r.clone().negate(),U:v3(0,-1,0),D:v3(0,1,0)}[d];for(let k=0;k<2;k++){const s=c.clone().addScaledVector(o,16).add(v3(rnd(-6,6),rnd(-4,4),rnd(-6,6))),mg=Math.random()<.3,v=tmpA.copy(o).negate().multiplyScalar(20);bullet(s.x,s.y,s.z,v.x,v.y,v.z,{col:mg?AP_M:AP_C,dmg:50,r:mg?AP_MR:.55,life:2});}sfx('tick');}
    const cc=pChest(tmpC);emit(cc.x+rnd(-2,2),cc.y+rnd(-2,2),cc.z+rnd(-2,2),0,3,0,AP_A,.6,.5);
    if(q>=AP_CFG.quad||P.dead){A.kill();K.ly=0;P.iframe=Math.max(P.iframe,.4);if(!out&&!P.dead)rupture('decreto resistido');return true;}};return A;},
  // AP-03: duas prensas (fresta no topo, depois rente ao chão)
  press(gap,second){gap=gap||'top';const A={name:second?null:'PRENSA MONOLÍTICA DUPLA',cd:1.1};const T0=second?.6:.9,W=[];const c=P.pos.clone(),f=rbFlat(B.pos),sd=v3(f.z,0,-f.x);let ln=null;
   A.upd=(dt,t)=>{if(!W.length){const m=new THREE.MeshStandardMaterial({color:0x343a50,emissive:0x7c3aed,emissiveIntensity:.6,flatShading:true,roughness:.7});const H=9;for(const s of [-1,1]){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(2.2,H,11),m,0,H/2,0));for(let k=0;k<3;k++)g.add(mesh(new THREE.BoxGeometry(2.3,.3,11.1),new THREE.MeshBasicMaterial({color:AP_C}),0,1.6+k*2.6,0));g.rotation.y=Math.atan2(sd.x,sd.z)+Math.PI/2;scene.add(g);const o=K.add({g,s,kill(){uKill(g);K.rm(o);}});W.push(o);}ln=W.map(()=>K.beam(AP_C,.1));sfx('servo');toast(gap==='top'?'ABERTURA NO TOPO · PULE':'ABERTURA EMBAIXO · DASH RENTE AO CHÃO',.9);}
    if(t<.35)c.lerp(P.pos,Math.min(1,dt*5));const y=PLAT_Y+(gap==='top'?0:2.6),k=t<T0?0:easeI(clamp((t-T0)/.28,0,1)),D=lerp(14,1.15,k);W.forEach((o,i)=>{o.g.position.set(c.x+sd.x*o.s*D,y,c.z+sd.z*o.s*D);const a=o.g.position.clone();a.y=y+.4;if(ln[i])ln[i].set(a,v3(c.x,y+.4,c.z),true);});
    if(t>T0&&k>=.75&&!A.h){const rel=tmpA.subVectors(P.pos,c),al=Math.abs(rel.x*sd.x+rel.z*sd.z),fr=Math.abs(rel.x*f.x+rel.z*f.z),py=P.pos.y-y;const low=gap==='bot'&&P.dashT>0||gap==='bot'&&P.pos.y+1.1<y;if(!P.dead&&al<D+1.2&&fr<5.8&&py<9&&py>-2.2&&!low){A.h=1;hurtPlayer(140,c,{unblockable:true});}}
    A.ev(T0+.28,'b',()=>{sfx('boom',.9);sfx('heavy');shake=1.1;burst(v3(c.x,y+4,c.z),COL.purple,60,16,.8,1.2);ln.forEach(l=>l.kill());rift(c);});
    if(t>T0+.65){W.forEach(o=>{dfDebris(o.g.position.clone().add(v3(0,4,0)),8,AP_C,{solid:0x343a50,geo:'box',speed:9,grav:18,s0:.4,s1:1.2,life:2});o.kill();});if(!second){K.start(ATK.press(gap==='top'?'bot':'top',1));}return true;}};return A;},
  // AP-04: escudo de satélites (reflete tiros) + 3 ondas sísmicas
  bast(){const A={name:'BASTIÃO ORBITAL & CONTRA-ONDA SÍSMICA',cd:1,bast:1};A.upd=(dt,t)=>{K.om='fast';if(t<.5)return;K.sh=.1;A.ev(.5,'a',()=>{sfx('servo');sfx('whoosh',1);});
    if(t>.5+AP_CFG.bast.t){K.sh=0;const p=v3(mono.position.x,PLAT_Y,mono.position.z);for(let i=0;i<3;i++)A.ev(.5+AP_CFG.bast.t+i*.3,'w'+i,()=>{shockRing(p,46,24+i*4,95,i%2?AP_M:AP_C);sfx('boom',.6);shake=.7;});if(t>.5+AP_CFG.bast.t+.7){K.om='';return true;}}};A.kill=()=>{K.sh=0;K.om='';};return A;},
  // AP-05: pêndulo + mangual
  pend(){const A={name:'PÊNDULO GRAVITACIONAL & MANGUAL',cd:1.1,own:1};let f=null,e=null,v=null,ln=[],tl=0;
   const tilt=()=>{const k=v3(v.z,0,-v.x);mono.rotation.x=tl*k.x;mono.rotation.z=tl*k.z;};
   A.kill=()=>{K.om='';mono.rotation.x=mono.rotation.z=0;ln.forEach(l=>{if(K.fx.includes(l))l.kill();});ln=[];};
   A.upd=(dt,t)=>{K.om='flail';if(!f){v=rbFlat(B.pos);const c=v3(P.pos.x,0,P.pos.z);f=rbIn(v3(c.x-v.x*38,PLAT_Y+16,c.z-v.z*38),60);f.y=PLAT_Y+16;e=rbIn(v3(c.x+v.x*38,PLAT_Y+16,c.z+v.z*38),60);e.y=PLAT_Y+16;ln=K.sats.filter(q=>q.alive).map(q=>Object.assign(K.beam(AP_C,.08),{q}));sfx('servo');}
    if(t<.75){go(f.x,f.y,f.z,6,dt);tl=lerp(tl,.785,Math.min(1,dt*6));tilt();for(const l of ln)l.set(mono.position,l.q.p,true);return;}
    if(!A.s){ln.forEach(l=>l.kill());ln=[];sfx('whoosh',1.2);sfx('roar',.8);A.s=B.pos.clone();}
    const u=clamp((t-.75)/1.1,0,1);B.pos.lerpVectors(A.s,e,easeIO(u));tilt();
    const ax=v3(0,-1,0).applyQuaternion(mono.quaternion),top=mono.position.clone().addScaledVector(ax,-8),bot=mono.position.clone().addScaledVector(ax,17);if(!A.h&&!P.dead&&pointSegDist(pChest(tmpC),top,bot)<3.6){A.h=1;hurtPlayer(130,bot);}
    for(const q of K.sats)if(q.alive&&q.hc<=0&&!P.dead&&q.p.distanceTo(pChest(tmpC))<2.6){q.hc=.6;hurtPlayer(95,q.p);}
    if(Math.random()<.6){const p=bot;emit(p.x,PLAT_Y+.4,p.z,rnd(-3,3),rnd(2,6),rnd(-3,3),AP_C,.8,.6);}
    if(u>=1){tl=lerp(tl,0,Math.min(1,dt*6));tilt();if(t>2.3){A.kill();return true;}}};return A;},
  // AP-06: estalactites + terremoto
  stal(){const A={name:'ESTALACTITES DE AMETISTA & TERREMOTO',cd:1.1};const L=[];A.kill=()=>{B.yOff=0;};
   A.upd=(dt,t)=>{if(!L.length){for(let k=0;k<6;k++){const p=rbIn(v3(P.pos.x+(k?rnd(-13,13):0),PLAT_Y,P.pos.z+(k?rnd(-13,13):0)),66);L.push({p,ln:K.beam(AP_C,.1),d:.8+k*.22});}tone('sine',80,40,1,.2);A.ev(0,'u',()=>{const p=tipP();ringFx(p,AP_A,12,.4,true);});}
    for(const q of L){if(q.ln)q.ln.set(v3(q.p.x,PLAT_Y+34,q.p.z),q.p,true);
     if(!q.g&&t>q.d-.3){const g=new THREE.Group(),m=mesh(new THREE.ConeGeometry(.9,6,5),rbMat(AP_A,.95));m.rotation.x=Math.PI;g.add(m);g.position.set(q.p.x,PLAT_Y+34,q.p.z);q.g=K.grp(g);}
     if(q.g&&q.g.g&&!q.hit){const k=clamp((t-(q.d-.3))/.3,0,1);q.g.g.position.y=lerp(PLAT_Y+34,PLAT_Y+3,easeI(k));if(k>=1){q.hit=1;if(q.ln){q.ln.kill();q.ln=null;}sfx('boom',.4);shake=Math.max(shake,.5);dfDebris(v3(q.p.x,PLAT_Y+1,q.p.z),8,AP_A,{geo:'oct',speed:10,grav:14,s0:.2,s1:.6});rift(q.p);
       if(!P.dead&&Math.hypot(P.pos.x-q.p.x,P.pos.z-q.p.z)<2.6&&P.pos.y<PLAT_Y+6)hurtPlayer(110,q.p);for(let z=0;z<4;z++){const a=z*1.571+rnd(0,.6);bullet(q.p.x,PLAT_Y+1.4,q.p.z,Math.cos(a)*14,0,Math.sin(a)*14,{col:AP_M,dmg:55,r:AP_MR,life:2});}
       const G=q.g;setTimeout(()=>{if(G.g)G.kill();},600);}}}
    if(t>.8&&t<1.2)B.yOff=-Math.sin((t-.8)/.4*Math.PI)*4;else B.yOff=0;
    for(let i=0;i<2;i++)A.ev(1+i*.45,'q'+i,()=>{const p=v3(mono.position.x,PLAT_Y,mono.position.z);shockRing(p,52,26,95,AP_C);breakTiles(p,4,6);sfx('boom',.8);shake=1;for(let z=0;z<3;z++){const a=rnd(0,6.283);rift(v3(p.x+Math.cos(a)*rnd(6,14),0,p.z+Math.sin(a)*rnd(6,14)));}});
    if(t>2.4){A.kill();return true;}};return A;},
  // AP-07: singularidade
  sing(){const A={name:'SINGULARIDADE DE AMETISTA',cd:1.1};let c=null,core=null,M=[];A.upd=(dt,t)=>{K.low=1;
    if(t<.85){if(!c){c=v3(0,PLAT_Y+1,0);core=K.mesh(ballGeo,C(.3,.05,.6),.9);telegraph(v3(0,PLAT_Y,0),6,.85,AP_C);sfx('portal');}core.m.position.copy(c);core.m.scale.setScalar(.5+t*3);return;}
    if(!M.length){const a0=rnd(0,6.283);for(let k=0;k<6;k++){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(2.6,9,2.6),new THREE.MeshStandardMaterial({color:0x3a3f55,emissive:0x7c3aed,emissiveIntensity:.6,flatShading:true}),0,4.5,0));const o=K.grp(g);o.a=a0+k*1.047;M.push(o);}sfx('rumble',2);}
    const q=t-.85,R=Math.max(2,34-q*10.5);core.m.scale.setScalar(3+Math.sin(t*20)*.3);
    M.forEach(o=>{if(!o.g)return;o.a+=dt*(.55+q*.25);o.g.position.set(c.x+Math.cos(o.a)*R,PLAT_Y,c.z+Math.sin(o.a)*R);o.g.rotation.y=-o.a;if(!P.dead&&(o.hc=(o.hc||0)-dt)<=0&&Math.hypot(P.pos.x-o.g.position.x,P.pos.z-o.g.position.z)<2.6&&P.pos.y<PLAT_Y+9){o.hc=.7;hurtPlayer(100,o.g.position);}});
    const v=tmpA.set(c.x-P.pos.x,0,c.z-P.pos.z),d=v.length();if(d>1.5&&d<70)P.vel.addScaledVector(v.normalize(),24*dt);
    if(d<3.4&&(A.ct=(A.ct||0)-dt)<=0&&!P.dead){A.ct=.5;hurtPlayer(80,c);}if(Math.random()<.7){const a=rnd(0,6.283),r=rnd(8,30);emit(c.x+Math.cos(a)*r,PLAT_Y+.5,c.z+Math.sin(a)*r,-Math.cos(a)*r,1,-Math.sin(a)*r,AP_A,.6,.9);}
    if(q>3.1){M.forEach(o=>{if(o.g){dfDebris(o.g.position.clone().add(v3(0,4,0)),6,AP_C,{solid:0x3a3f55,geo:'box',speed:8,grav:18,s0:.4,s1:1,life:1.6});o.kill();}});core.kill();K.low=0;return true;}};A.kill=()=>{K.low=0;};return A;},
  // AP-08: jaula que encolhe + feixes preditivos
  cage(){const A={name:'JAULA TECTÔNICA & FEIXES SATÉLITES',cd:1};let c=null,W=[];A.kill=()=>{W.forEach(w=>{if(K.fx.includes(w))w.kill();});W=[];};
   A.upd=(dt,t)=>{if(!c){c=v3(P.pos.x,PLAT_Y,P.pos.z);for(let k=0;k<8;k++)W.push(K.beam(AP_C,.45));sfx('rumble',1.5);}
    const u=t<.8?0:clamp((t-.8)/2.4,0,1),h=lerp(16,4.5,u),V=[[-1,-1],[1,-1],[1,1],[-1,1]];
    W.forEach((w,k)=>{const j=k%4,y=PLAT_Y+(k<4?1.4:4.6),a=V[j],b=V[(j+1)%4];w.set(v3(c.x+a[0]*h,y,c.z+a[1]*h),v3(c.x+b[0]*h,y,c.z+b[1]*h),t<.8);});
    if(t>=.8){A.tk=(A.tk||0)-dt;if(A.tk<=0){A.tk=.25;W.forEach(w=>w.hit(90));}
     A.ft=(A.ft||0)-dt;if(A.ft<=0&&u<1){A.ft=.36;const al=K.sats.filter(q=>q.alive);if(al.length){const q=al[(A.n=(A.n||0)+1)%al.length],from=q.p.clone(),tg=pChest(new V3()).addScaledVector(P.vel,.35),e=from.clone().addScaledVector(tg.sub(from).normalize(),90);laser(from,e,.35,.25,85,.3);}}}
    if(u>=1){A.kill();return true;}};return A;},
  // AP-09: 3 batidas inclinando a gravidade
  tilt(){const A={name:'CATAPULTA SÍSMICA & VETOR INCLINADO',cd:1.1};const D=[];A.kill=()=>{B.yOff=0;};
   A.upd=(dt,t)=>{if(!D.length){const r=camR();D.push(r.clone().negate(),r.clone(),camF().negate());sfx('servo');}
    if(t<.8){veins=.4+.6*(Math.sin(t*30)>0?1:0);return;}
    const i=Math.min(2,Math.floor((t-.8)/1)),q=(t-.8)-i;
    A.ev(.8+i,'s'+i,()=>{const p=v3(mono.position.x,PLAT_Y,mono.position.z);breakTiles(p,4,6);shockRing(p,24,26,80,AP_C);sfx('boom',.9);shake=1;rift(v3(p.x+rnd(-8,8),0,p.z+rnd(-8,8)));const d=D[i],s=pChest(new V3()).addScaledVector(d,30);spikes(s,d.clone().negate(),26,2.6,95);toast(['GRAVIDADE ← ','GRAVIDADE →','GRAVIDADE ↓'][i],.6);});
    B.yOff=q<.3?-Math.sin(q/.3*Math.PI)*4:0;if(q<1&&t<3.8){P.vel.addScaledVector(D[i],26*dt);}
    if(t>4.1){A.kill();return true;}};return A;},
  // SUPREMO: Colapso do Horizonte Zero
  cata(mul){mul=mul||1;const U=AP_CFG.cata,A={name:mul>1?'COLAPSO FINAL — HORIZONTE ZERO':'CATACLISMO DE TERMINUS — COLAPSO DO HORIZONTE ZERO',cd:mul>1?.2:1.2,big:1,own:1};const wind=U.wind/mul,dur=U.beam;let orb=null,bm=null,an=[],wv=0,lz=0,done=0;
   A.kill=()=>{K.om='';for(const o of [orb,bm])if(o&&K.fx.includes(o))o.kill();an.forEach(a=>{if(a.g)a.kill();});an=[];orb=bm=null;};
   A.upd=(dt,t)=>{go(0,PLAT_Y+HY+2,0,4,dt);K.om='gyro';const tp=tipP();
    if(t<wind){if(!orb){orb=K.mesh(ballGeo,C(.6,.1,1.2),.9);tone('sawtooth',45,40,2,.16,AU.rev);tone('sine',90,80,2,.12,AU.rev);sfx('portal');}const k=t/wind;orb.m.position.copy(tp);orb.m.scale.setScalar(.6+k*3.4+Math.sin(t*30)*.2);
     if(!(K.anti>0))P.vel.y-=20*dt;for(let z=0;z<3;z++){const a=rnd(0,6.283),r=rnd(6,26);emit(Math.cos(a)*r,PLAT_Y+.5,Math.sin(a)*r,(tp.x-Math.cos(a)*r)*1.5,(tp.y-PLAT_Y)*1.5,(tp.z-Math.sin(a)*r)*1.5,AP_A,.6,.6);}shake=Math.max(shake,.2+k*.4);return;}
    const q=t-wind;
    if(!bm){bm=K.beam(AP_A,4);flash(.4,.5);sfx('boom',1.2);shake=1.4;for(let k=0;k<U.anchors;k++){const a=k*2.094+rnd(0,.5),p=v3(Math.cos(a)*11,PLAT_Y+2.2,Math.sin(a)*11),g=new THREE.Group();g.add(mesh(new THREE.OctahedronGeometry(1.2,0),rbMat(AP_M,.95)));g.position.copy(p);const o=K.grp(g);o.p=p;o.hp=3;o.cd=0;o.upd=d=>{g.rotation.y+=d*3;g.scale.setScalar(1+.12*Math.sin(o.t*12));o.cd-=d;if(o.cd<=0&&struck(o.p,2.2)){o.cd=.16;o.hp--;burst(o.p,AP_M,16,8,.4,.6);sfx('hit');if(o.hp<=0){dfDebris(o.p.clone(),10,AP_M,{geo:'oct',speed:10,grav:10,s0:.2,s1:.6});sfx('parry');o.kill();}}};an.push(o);}toast('ÂNCORAS RÚNICAS<small>destrua as 3 antes do fim do feixe</small>',1.6);}
    if(orb&&orb.m)orb.m.position.copy(tp);bm.set(tp,v3(0,PLAT_Y,0),false);
    if(!P.dead&&Math.hypot(P.pos.x,P.pos.z)<4.6&&(A.bt=(A.bt||0)-dt)<=0){A.bt=.3;hurtPlayer(130,v3(0,PLAT_Y,0));}
    wv-=dt;if(wv<=0){wv=.75/mul;A.wn=(A.wn||0)+1;const d=A.wn%2?v3(1,0,0):v3(0,0,1);for(const s of [-1,1])spikes(v3(0,0,0),d.clone().multiplyScalar(s),22,3,95);sfx('rumble',.8);}
    lz-=dt;if(lz<=0){lz=.55/mul;const al=K.sats.filter(z=>z.alive);const a=rnd(0,3.14),dd=v3(Math.cos(a),Math.random()<.5?0:rnd(-.25,.25),Math.sin(a)).normalize(),c=v3(P.pos.x,PLAT_Y+3.4,P.pos.z);laser(c.clone().addScaledVector(dd,-70),c.clone().addScaledVector(dd,70),.4,.35,85,.35);if(al.length)bolt(al[(A.wn||0)%al.length].p,c,.5,AP_A);}
    if(!done&&an.length&&an.every(o=>!o.g)){done=1;A.kill();K.cur=null;B.hp=Math.max(1,B.hp-B.maxHp*U.bonus);rupture('sobrecarga de âncoras');B.stunT=Math.max(B.stunT,U.stun);setState(B,'idle',U.stun+.5);flash(.6,.6);shake=1.6;dfNova(tp,AP_A,2,30,.7,.6,ballGeo);dmgText(B.focus(new V3()).add(v3(0,4,0)),'IMPLOSÃO −8%','weak');toast('SOBRECARGA DE ÂNCORAS<small>a singularidade implodiu · atordoado · −8% de vida</small>',2);return;}
    if(q>dur){A.kill();return true;}};return A;}};
 function crack(){toast('ESTRUTURA CRÍTICA — CONTENÇÃO ROMPIDA<small>Armadura Rúnica fixa em 15%</small>',2.2);shake=1.2;sfx('boom',.8);tone('sawtooth',220,55,.8,.14);const p=mono.position;for(let k=0;k<6;k++)bolt(p.clone().add(v3(rnd(-3,3),rnd(-12,12),rnd(-3,3))),p.clone().add(v3(rnd(-3,3),rnd(-12,12),rnd(-3,3))),.6,AP_A);}
 B.phases=[{at:AP_CFG.phase2,fn(){K.cancel();clearBullets();qh.hidden=true;K.lev=0;K.tr=.001;K.brk=0;B.stunT=0;setState(B,'idle',2);}}];
 B.chips=()=>{const c=[rbPh(B)];c.push(K.brk>0?['RUPTURA DE ARMADURA '+K.brk.toFixed(1)+' s · +25%','#4ade80']:['ARMADURA RÚNICA '+Math.round(B.defNow()*100)+'%','#a78bfa']);const n=K.sats.filter(q=>q.alive).length;c.push(['SATÉLITES '+n+'/'+K.sats.length,'#c4b5fd']);
  if(K.sh>0)c.push(['BASTIÃO · ACERTE A PONTA POR BAIXO','#fbbf24']);if(term())c.push(['COLAPSO FINAL · PONTA +60%','#f87171']);else if(crit())c.push(['FISSURA CRÍTICA','#f87171']);if(K.cp)c.push(['CONTRA-PULSO PRONTO ×2','#f0abfc']);if(K.anti>0)c.push(['ANTIGRAVIDADE','#f0abfc']);else c.push(['SUPRESSÃO DE VOO ×3','#c084fc']);if(K.lev)c.push(['LEVITAÇÃO','#f0abfc']);return c;};
 B.reset=()=>{K.cancel();qh.hidden=true;K.lev=K.sh=K.brk=K.tr=K.low=0;K.ly=0;K.bur=0;K.bastQ=false;K.om='';K.ult=K.cc=K.ci=K.crit=0;K.pr=AP_CFG.passive;K.cp=0;K.anti=0;K.bt=[];K.frac=0;sats(p2()?6:4);setView('single');B.yOff=0;B.align=0;mono.rotation.x=mono.rotation.z=0;tip.visible=true;setState(B,'idle',2.2);};
 B.cleanup=()=>{K.cancel();qh.hidden=true;K.lev=K.sh=K.brk=K.low=0;K.om='';setView('single');};
 B.ai=dt=>{const h=hk(),P2=p2(),cr=crit();dt*=cr?AP_CFG.spd.crit:P2?AP_CFG.spd.p2:AP_CFG.spd.p1;
  B.st+=dt;K.vw-=dt;K.brk=Math.max(0,K.brk-dt);K.sh=Math.max(0,(K.sh||0)-dt);K.anti=Math.max(0,(K.anti||0)-dt);K.bur=Math.max(0,(K.bur||0)-B.maxHp*.012*dt);K.tick(dt);satTick(dt);
  // Contra-Pulso: atravessar um tiro magenta com o dash
  if(P.dashT>0)for(let i=0;i<BU.n;i++)if(Math.abs(BU.r[i]-AP_MR)<.002&&Math.hypot(BU.px[i]-P.pos.x,BU.py[i]-P.pos.y-1.2,BU.pz[i]-P.pos.z)<2.6){bKill(i);i--;if(!K.cp){K.cp=1;P.dashCd=0;burst(pChest(new V3()),AP_M,20,8,.4,.6);sfx('parry');toast('CONTRA-PULSO RÚNICO<small>dash recarregado · próximo golpe ×2</small>',1);}}
  // supressão gravitacional
  const lim=PLAT_Y+AP_CFG.flyAlt*(P2?AP_CFG.flyFrac.p2:AP_CFG.flyFrac.p1);if(!K.lev&&!(K.anti>0)&&P.pos.y>lim){P.vel.y-=(P2?AP_CFG.pull*1.35:AP_CFG.pull)*dt*(P.flying?2.2:1);if(P.flying)P.fly=Math.max(0,P.fly-dt*(AP_CFG.flyDrain-1));if(Math.random()<.5)emit(P.pos.x+rnd(-3,3),P.pos.y+rnd(0,5),P.pos.z+rnd(-3,3),0,-14,0,AP_C,.4,.5);}
  B.cspd=lerp(B.cspd,K.om?6:P2?1.4:.6,dt*3);B.align=0;
  if(K.tr){const t=K.tr+=dt;go(0,PLAT_Y+HY,0,3,dt);for(let k=0;k<3;k++){const a=rnd(0,6.283),r=rnd(6,18);emit(Math.cos(a)*r,PLAT_Y+rnd(0,3),Math.sin(a)*r,-Math.cos(a)*8,16,-Math.sin(a)*8,AP_A,.9,.9);}
   if(t>.5&&!K.t1){K.t1=1;dfDebris(v3(0,PLAT_Y+1,0),20,AP_C,{solid:0x3a3f55,geo:'tet',speed:5,grav:-9,s0:.3,s1:1.1,spread:5,life:2.4});dfNova(mono.position.clone(),AP_C,3,40,.9,.4,ballGeo);sats(6);sfx('boom',.9);roar(B);toast('NÚCLEO DE TERMINUS DESPERTO<small>FASE 2 · 6 satélites · supressão de voo a 45%</small>',2.2);}if(t>=AP_CFG.tr){K.tr=0;K.t1=0;setState(B,'idle',.7);}return;}
  // Fissura Crítica: onda sísmica passiva pela ponta
  if(cr){if(!K.crit){K.crit=1;crack();}K.pr-=dt;if(K.pr<=0){K.pr=AP_CFG.passive;const p=v3(mono.position.x,PLAT_Y,mono.position.z);shockRing(p,40,22,80,AP_A);sfx('boom',.4);}}
  if(K.cur){const A=K.cur;A.t+=dt;if(!A.own)go(B.pos.x,PLAT_Y+(K.low?17.2:HY-2),B.pos.z,3,dt);if(A.upd(dt,A.t)&&K.cur===A)K.end(cr?AP_CFG.cd.crit:A.cd);return;}
  go(Math.sin(B.t*.17)*14,PLAT_Y+HY-2+Math.sin(B.t*.5),Math.cos(B.t*.13)*14,.5,dt);B.cd-=dt;
  if(K.bastQ&&!cr){K.bastQ=false;K.start(ATK.bast());return;}
  if(B.cd<=0){
   if(P2&&h<=AP_CFG.term){K.start(ATK.cata(AP_CFG.cata.termMul));return;}
   if(P2&&!K.ult&&h<=AP_CFG.ult){K.ult=1;K.start(ATK.cata(1));return;}
   if(cr&&!K.cc){K.cc=1;K.start(ATK.cata(1));return;}
   if(cr){const C3=['press','pill','pend'];K.start(ATK[C3[(K.ci++)%3]]());return;}
   const L=['pill','press','bast','pend','stal'];if(B.t-(K.qt||-99)>11)L.push('quad','quad');if(P2)L.push('sing','cage','tilt');if(P2&&K.ult)L.push('cata');const k=K.pick(L);if(k==='quad')K.qt=B.t;K.start(ATK[k]());}};
 U_TICKS.push(()=>{if(G.boss!==B)crater.visible=false;});
 // satélites: posição por modo (órbita, bastião, mangual, giroscópio)
 const sc=new V3();
 function satPos(q,i,N,t){const m=mono.position;let a=i/N*6.283+t*.5,R=9,y=m.y-12;
  if(K.om==='fast'){a=i/N*6.283+t*5;R=6;y=m.y-8+((i%2)*2-1)*3;}
  else if(K.om==='flail'){a=i/N*6.283+t*7;R=12;y=m.y-14;}
  else if(K.om==='gyro'){a=i/N*6.283+t*9;R=7;const tp=m.y-15;const b=t*2+i;return sc.set(m.x+Math.cos(a)*R,tp+Math.sin(a)*R*Math.sin(b*.3),m.z+Math.sin(a)*R*Math.cos(b*.3));}
  return sc.set(m.x+Math.cos(a)*R,y+Math.sin(t*.8+i)*1.2,m.z+Math.sin(a)*R);}
 B.anim=(dt,b)=>{anim0(dt,b);crater.visible=B.g.visible&&(B.active||CN.on)&&!K.noCr;veins=lerp(veins,K.brk>0||K.deadV?.04:K.tr||p2()?1.35:1,Math.min(1,dt*5));obs.emissiveIntensity*=veins;if(K.dieV!==undefined)obs.emissiveIntensity=2.2*K.dieV;
  if(fall)B.crys.forEach((c,i)=>{const f=fall[i];if(K.dT<f.d){c.m.position.copy(f.p);return;}f.v-=34*dt;f.p.y+=f.v*dt;if(f.p.y<PLAT_Y+1){if(f.v<-6&&!f.h){f.h=1;sfx('heavy');shake=Math.max(shake,.25);burst(f.p,COL.purple,6,6,.4,.6);dfDebris(f.p.clone(),4,AP_C,{solid:0x3a3f55,geo:'box',speed:5,grav:10,s0:.2,s1:.5,life:1.2});}f.p.y=PLAT_Y+1;f.v=Math.abs(f.v)>6?-f.v*.2:0;}c.m.position.copy(f.p);});
  else if(K.sats.length){const N=K.sats.length,k=Math.min(1,dt*10);K.sats.forEach((q,i)=>{q.p.lerp(satPos(q,i,N,B.t),k);});
   B.crys.forEach((c,j)=>{const q=K.sats[j%N],o=Math.floor(j/N);c.m.visible=q.alive&&!K.hideSat;c.m.position.copy(q.p).add(tmpA.set(Math.cos(o*2.1)*1.3,(o-1)*1.1,Math.sin(o*2.1)*1.3));if(q.alive&&q.hp<AP_CFG.sat.hits)c.m.position.x+=rnd(-.06,.06);});}
  if(B.sph.length<4)B.sph.push({p:new V3(),r:2.4});B.sph[3].p.copy(mono.position).add(tmpA.set(0,-15,0).applyQuaternion(mono.quaternion));};
 B.detail=(k,t,O,L)=>{L.copy(mono.position).add(tmpA.set(0,-6,0));O.copy(L).add(tmpB.set(Math.sin(t*.4)*11,k*2,Math.cos(t*.4)*11));};
 B.dieAnim=()=>{};
 // entrada "O Despertar do Marco Zero" (6 s)
 B.arrival=()=>{B.phase=1;B.reset();K.deadV=1;K.dieV=0;K.noCr=1;K.hideSat=1;fall=null;B.pos.set(0,PLAT_Y+HY-2,0);B.yOff=-62;B.cspd=0;B.align=0;const fin=()=>{K.deadV=0;K.dieV=undefined;K.noCr=0;K.hideSat=0;B.yOff=0;};
  return {blendIn:0,blendOut:.6,upd(dt,t){
    if(t<1.5){shake=Math.max(shake,.35);K.noCr=t<.4?1:0;const a=rnd(0,6.283),r=rnd(0,9);emit(Math.cos(a)*r,PLAT_Y+.4,Math.sin(a)*r,0,rnd(1,4),0,AP_C,.8,1.4,-1);}// poeira em gravidade zero
    B.yOff=t<1.5?-62:t<3.2?lerp(-62,0,easeO((t-1.5)/1.7)):t<4.8?0:t<5.1?-Math.sin((t-4.8)/.3*Math.PI)*1.5:0;
    if(t>1.5&&t<3.2){shake=Math.max(shake,.6);if(Math.random()<.6)burst(v3(rnd(-7,7),PLAT_Y,rnd(-7,7)),COL.purple,4,12,.8,1,10);}
    K.dieV=clamp((t-3.2)/1.2,0,1);K.hideSat=t<3.5?1:0;},onEnd(){fin();},shots:[
   {d:1.5,fov:52,on(){fadeTo(0,.3);sfx('rumble',3);tone('sine',38,30,1.5,.25);},ev:[[.4,()=>{ringFx(v3(0,PLAT_Y+.5,0),AP_C,20,1,false);ringFx(v3(0,PLAT_Y+.5,0),AP_A,12,.8,false);}]],cam:camDolly(v3(26,14,30),v3(20,10,24),v3(0,PLAT_Y,0))},
   {d:1.7,fov:60,on(){breakTiles(v3(0,PLAT_Y,0),6,9);sfx('boom',.9);shake=1.2;sfx('rumble',3);},cam:camDolly(v3(11,PLAT_Y+1.5,16),v3(9,PLAT_Y+2,14),v3(0,PLAT_Y+4,0),v3(0,PLAT_Y+26,0))},
   {d:1.6,fov:50,on(){tone('sine',110,220,1.4,.12,AU.rev);sfx('chime');},cam:(k,t,O,L)=>{L.set(0,PLAT_Y+8+k*8,0);O.set(18-k*4,PLAT_Y+6,22);}},
   {d:1.2,fov:50,on(){sfx('boom',1);shockRing(v3(0,PLAT_Y,0),40,40,0,AP_C);roar(B,true);cineCard(B.no,B.name,B.title);},off(){cineCard(null);},cam:(k,t,O,L)=>{L.set(0,PLAT_Y+18,0);O.set(-14,PLAT_Y+5,34-k*3);}}]};};
 // morte "O Retorno ao Marco Zero" (5,2 s)
 B.apDeath=()=>{let T=0,c0=null;const once={},ev=(t,f)=>{if(T>=t&&!once[t]){once[t]=1;f();}};
  const tick=dt=>{T+=dt;K.dT=T;if(!c0){c0=B.pos.clone();B.yOff=0;K.dieV=1;K.om='';mono.rotation.x=mono.rotation.z=0;}
   ev(.01,()=>{K.cancel();clearBullets();qh.hidden=true;K.lev=0;hitStop=Math.max(hitStop,.18);if(typeof uImpact==='function')uImpact(.18,'#4c1d95');else flash(.8,.4);tone('sine',180,60,1.2,.3);noise(.3,.3,'highpass',2400);});
   if(T<.9){mono.rotation.z=Math.sin(T*50)*.012;if(Math.random()<.6){const p=tipP();bolt(p,p.clone().add(v3(rnd(-4,4),rnd(-3,1),rnd(-4,4))),.4,AP_A);}}
   const k=easeIO(clamp(T/1.2,0,1));B.pos.set(lerp(c0.x,0,k),lerp(c0.y,PLAT_Y+12+15,k),lerp(c0.z,0,k));
   ev(.9,()=>{const N=Math.max(1,K.sats.length);fall=B.crys.map((c,i)=>({p:c.m.position.clone(),v:-rnd(0,3),d:.9+(i%N)*(1.3/N)}));});
   if(T>2.3)K.dieV=clamp(1-(T-2.3)/.9,0,1);
   ev(3.3,()=>{const p=tipP();tip.visible=false;dfDebris(p,34,AP_A,{geo:'oct',speed:16,grav:10,s0:.2,s1:.9});dfNova(p,AP_A,1,18,.5,.7);burst(p,COL.purple,80,18,.9,1.2);sfx('parry');sfx('boom',.8);shake=1.2;flash(.4,.5);});
   if(T>3.6){const q=easeI(clamp((T-3.6)/1.5,0,1));mono.rotation.z=.12*Math.min(1,q*2);B.yOff=-44*q;shake=Math.max(shake,.4);for(let z=0;z<3;z++){const a=rnd(0,6.283);emit(Math.cos(a)*rnd(3,8),PLAT_Y+.5,Math.sin(a)*rnd(3,8),Math.cos(a)*5,rnd(2,7),Math.sin(a)*5,AP_C,1.1,.9);}}
   ev(3.7,()=>{dfDebris(v3(0,PLAT_Y+12,0),22,AP_C,{solid:0x2b3044,geo:'box',speed:8,grav:18,s0:.5,s1:1.6,spread:3,life:2.5});sfx('rumble',2);sfx('boom',.6);});
   ev(AP_CFG.death-.08,()=>{B.g.visible=false;K.noCr=1;dfNova(v3(0,PLAT_Y+1,0),AP_C,2,16,.7,.5);rbSpoils(0,0);toast('RELÍQUIA DE TERMINUS',2);});};
  return {col:C(1.6,.7,3),shots:[{d:.9,fov:46,upd:tick,cam:(k,t,O,L)=>{L.copy(mono.position).add(tmpA.set(0,-12,0));O.copy(L).add(tmpB.set(10,-2,20));}},{d:1.4,fov:54,upd:tick,cam:(k,t,O,L)=>{L.set(0,PLAT_Y+6,0);O.set(-22,PLAT_Y+6,30);}},{d:1.3,fov:46,upd:tick,cam:(k,t,O,L)=>{L.copy(mono.position).add(tmpA.set(0,-10,0));O.copy(L).add(tmpB.set(12,-3,22));}},{d:1.6,fov:54,upd:tick,cam:(k,t,O,L)=>{L.set(0,PLAT_Y+10-k*6,0);O.set(14,PLAT_Y+5,30-k*3);},off(){tick(.2);}}],end(){tip.visible=true;mono.rotation.z=0;fall=null;K.dT=0;K.dieV=undefined;K.deadV=0;K.noCr=0;B.yOff=0;}};};
 return B;})(MAKERS[2]);
DEATH.apeiron=B=>B.apDeath();
