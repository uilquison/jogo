'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 33 — SINGULARIDADE_ÔMEGA · Entidade Cósmica do Vazio Encarnado (superchefe secreto)
//  Desbloqueio: Protocolo do Horizonte Zero (Fragmentos Áuricos = "Fusões")
//  Modelo: omega-model.js (void_entity.glb convertido: torso/costelas, cabeça-disco, garras L/R)
// =====================================================================
const OM_CFG={hp:1e9,def:.30,S:46,pos:[0,PLAT_Y-4,-58],
 claw:140e6,clawCut:50e6,clawDown:12,clawSpd:1.35,
 p2:.5,ults:[.3,.1],semi:.15,core:.05,coreMul:1.75,parry:80e6,parryStun:4,implo:25e6,punMul:1.2,
 pull:2.6,upper:PLAT_Y+24,flame:.12,tele:.8,gravHeavy:1.75,gravNull:.22,gravEvery:12,
 need:5000,cost:3000,holdT:10,orbT:45,reward:4000,music:'xeroc',death:5.5,trans:4};
RBAL.boss.omega=[OM_CFG.hp,OM_CFG.def,'Horizonte Encarnado'];
const OM_V=C(2,.45,3),OM_G=C(3,2.2,.6),OM_W=C(3,3,3.2),OM_P=C(2.8,.9,2.4);
const OM={B:null,save:null,slow:0,sil:0,pull:0,pullTo:null,grab:null,flame:false,pun:0,fx:null};
const omTmp=new V3();const omPct=k=>(P.maxHp||1000)*k;
const omOn=()=>!!(OM.B&&G.boss===OM.B&&OM.B.active&&!OM.B.dying);
function omB64(s){const b=atob(s),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return u;}
function omGeo(pt,S){const q=new Int16Array(omB64(pt.p).buffer),n=pt.n,pv=pt.pv,pos=new Float32Array(n*3);
 for(let k=0;k<n;k++){pos[k*3]=(q[k*3]/20000-pv[0])*S;pos[k*3+1]=(q[k*3+1]/20000-pv[1])*S;pos[k*3+2]=(q[k*3+2]/20000-pv[2])*S;}
 const ib=omB64(pt.i),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(omB64(pt.c),3,true));
 g.setIndex(new THREE.BufferAttribute(pt.big?new Uint32Array(ib.buffer):new Uint16Array(ib.buffer),1));g.computeVertexNormals();g.computeBoundingSphere();return g;}

// ---------- golpe colossal: bloquear estilhaça o escudo (2 s sem defesa) ----------
function omHit(k,from,o){o=o||{};if(P.dead)return 'none';let a=omPct(k);
 if(o.col&&P.blocking&&P.dashT<=0&&!(P.inv>0)&&!(P.iframe>0)){a*=.5;OM.sil=2;P.blocking=false;P.blockFlash=.4;sfx('parry');noise(.3,.4,'highpass',2600);
  dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.8),'ESCUDO ESTILHAÇADO','weak');burst(pChest(new V3()),OM_V,30,10,.4,.7);return hurtPlayer(a,from,{unblockable:true});}
 return hurtPlayer(a,from,o.ub?{unblockable:true}:undefined);}

// ---------- leis da arena (puxão central, voo alto 2×, silêncio de defesa, poças, captura) ----------
{const up=updatePlayer;updatePlayer=function(dt){const x=P.pos.x,z=P.pos.z;up(dt);OM.sil-=dt;OM.slow-=dt;if(!omOn()||CN.on)return;
 if(OM.sil>0)P.blocking=false;
 if(OM.grab){P.pos.copy(OM.grab.at);P.vel.set(0,0,0);player.position.copy(P.pos);return;}
 if(OM.slow>0&&P.dashT<=0&&!P.dead){P.pos.x=lerp(P.pos.x,x,.5);P.pos.z=lerp(P.pos.z,z,.5);}
 if(!P.dead){const c=OM.pullTo||{x:0,z:0},dx=c.x-P.pos.x,dz=c.z-P.pos.z,d=Math.hypot(dx,dz);if(d>1.5){const s=(OM.pull||OM_CFG.pull)*dt;P.pos.x+=dx/d*s;P.pos.z+=dz/d*s;}}
 if(P.flying&&P.pos.y>OM_CFG.upper)P.fly=Math.max(0,P.fly-dt);
 player.position.copy(P.pos);};}

// ---------- overlays (apagão / chamas do chão) ----------
const omDark=document.createElement('div');omDark.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;transition:opacity .5s;background:radial-gradient(circle at 50% 56%,rgba(0,0,0,.45) 0,rgba(4,0,10,.97) 30%)';document.body.appendChild(omDark);
const omHud=document.createElement('div');omHud.style.cssText='position:fixed;left:50%;top:12%;transform:translateX(-50%);pointer-events:none;z-index:8;font:700 14px/1.4 monospace;letter-spacing:.12em;color:#f5d0fe;text-shadow:0 0 12px #a855f7;text-align:center;opacity:0;transition:opacity .4s';document.body.appendChild(omHud);
function omDarkSet(on){omDark.style.opacity=on?1:0;const w=$('weapons');if(w)w.style.visibility=on?'hidden':'';}

// =====================================================================
//  O CHEFE
// =====================================================================
function omMake(){if(OM.B)return OM.B;const M=window.OMEGA_MODEL,S=OM_CFG.S;
 const B=bossBase({id:'omega',no:'Ω',name:'SINGULARIDADE_ÔMEGA',title:'Entidade Cósmica do Vazio Encarnado',maxHp:OM_CFG.hp,music:OM_CFG.music,contact:150,roarP:.22,knockImmune:true,
  deathLine:'O horizonte... finalmente... se fecha.'});
 OM.B=B;const K=rbKit(B);B.pos=v3(OM_CFG.pos[0],OM_CFG.pos[1],OM_CFG.pos[2]);
 const body=new THREE.Group();body.position.copy(B.pos);B.g.add(body);
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.5,flatShading:true,emissive:0x2a0a4a,emissiveIntensity:.8,transparent:true,side:THREE.DoubleSide});B.mats.push(mat);
 const part=n=>M&&M.parts.find(p=>p.name===n);
 const mk=(n,fb)=>{const pt=part(n),g=new THREE.Group();if(pt){g.position.set(pt.pv[0]*S,pt.pv[1]*S,pt.pv[2]*S);const m=new THREE.Mesh(omGeo(pt,S),mat);m.castShadow=true;g.add(m);}else if(fb)g.add(fb());return g;};
 const pm=new THREE.MeshStandardMaterial({color:0x1a0b2e,emissive:0x581c87,emissiveIntensity:.8,metalness:.6,roughness:.3,flatShading:true});
 const torso=mk('torso',()=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(9,1),pm);m.position.y=18;return m;}),head=mk('head',()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(22,22,2,32),pm);m.position.y=36;return m;});
 body.add(torso,head);
 const anc=(x,y,z)=>{const o=new THREE.Object3D();o.position.set(x*S,y*S,z*S);body.add(o);return o;};
 // buraco negro da cabeça + disco de acreção dourado/violeta
 const hA=anc(.03,.82,-.14),cA=anc(0,.43,.06);
 const bh=new THREE.Mesh(new THREE.SphereGeometry(4.6,28,20),new THREE.MeshBasicMaterial({color:0x000000}));hA.add(bh);
 const disk=new THREE.Group();disk.rotation.x=1.25;hA.add(disk);
 const d1=new THREE.Mesh(new THREE.TorusGeometry(8.5,1.1,8,64),rbMat(OM_G,.85)),d2=new THREE.Mesh(new THREE.TorusGeometry(12,.5,6,64),rbMat(OM_V,.7)),d3=new THREE.Mesh(new THREE.RingGeometry(5,15,64),rbMat(C(1.6,.6,2.4),.25));disk.add(d1,d2,d3);
 const hGl=glowSprite(C(1.6,.6,2.6),40);hA.add(hGl);
 // segundo buraco negro no peito (costelas de cristal ao redor)
 const cbh=new THREE.Mesh(new THREE.SphereGeometry(2.6,24,16),new THREE.MeshBasicMaterial({color:0x000000}));cA.add(cbh);
 const cr=new THREE.Mesh(new THREE.TorusGeometry(3.8,.35,6,40),rbMat(OM_V,.9));cA.add(cr);const cGl=glowSprite(C(2,.5,3),16);cA.add(cGl);
 // garras: sub-hitboxes independentes (vivem no mundo, não presas ao corpo)
 const clawFb=s=>()=>{const g=new THREE.Group();for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.ConeGeometry(1.2,9,5),pm);m.position.set(s*(-6+k*1.2),-14,6+k);m.rotation.x=Math.PI*.9;g.add(m);}return g;};
 const claws=['armL','armR'].map((n,i)=>{const s=i?1:-1,g=mk(n,clawFb(s));B.g.add(g);const pt=part(n),pv=pt?pt.pv:[s*.16,.58,0];
  // mão = média dos vértices mais baixos da garra
  const hand=new V3(s*20,-24,10);if(pt){const geo=g.children[0].geometry,a=geo.attributes.position.array;let mn=1e9;for(let k=1;k<a.length;k+=3)mn=Math.min(mn,a[k]);let n2=0;hand.set(0,0,0);for(let k=0;k<a.length;k+=3)if(a[k+1]<mn+S*.08){hand.x+=a[k];hand.y+=a[k+1];hand.z+=a[k+2];n2++;}hand.divideScalar(Math.max(1,n2));}
  const home=B.pos.clone().add(v3(pv[0]*S,pv[1]*S,pv[2]*S));g.position.copy(home);
  return {i,s,g,hand,home,hp:OM_CFG.claw,down:0,ctrl:false,p:new V3(),r:7.5,fade:1};});
 K.claws=claws;
 const handW=(c,o)=>(o||new V3()).copy(c.g.position).add(c.hand);
 const headP=o=>hA.getWorldPosition(o||new V3()),chestP=o=>cA.getWorldPosition(o||new V3());
 const sphC={p:new V3(),r:8},sphH={p:new V3(),r:10};B.sph=[sphC,sphH,{p:new V3(),r:7.5,claw:0},{p:new V3(),r:7.5,claw:1}];
 B.focus=o=>chestP(o);B.detail=(k,t,O,L)=>{chestP(L);O.copy(L).add(tmpB.set(Math.sin(t*.3)*30,6+k*4,40));};
 const alive=()=>claws.filter(c=>c.down<=0),P2=()=>B.phase>1&&B.hp<=B.maxHp*OM_CFG.p2,hk=()=>B.hp/B.maxHp,TK=()=>K.tk||1;
 K.tk=1;K.yOff=0;K.pools=[];
 B.chips=()=>{const c=[['HORIZONTE ENCARNADO '+Math.round(rbDef(B)*100)+'%','#c4b5fd']];
  claws.forEach(q=>c.push(q.down>0?['GARRA '+(q.s<0?'ESQ.':'DIR.')+' ROMPIDA '+Math.ceil(q.down)+'s','#fca5a5']:['GARRA '+(q.s<0?'ESQ.':'DIR.')+' '+Math.ceil(q.hp/1e6)+'M','#e9d5ff']));
  if(K.tr>0)c.push(['TRANSIÇÃO · INVULNERÁVEL','#f0abfc']);if(B.phase>1&&K.gt!==undefined)c.push([K.heavy?'GRAVIDADE PESADA':'GRAVIDADE NULA','#93c5fd']);
  if(OM.flame)c.push(['CHÃO EM CHAMAS · 12%/s','#fb923c']);if(K.core)c.push(['NÚCLEO EXPOSTO · +75% CRÍTICO','#fde047']);if(OM.pun>0)c.push(['JANELA DE PUNIÇÃO','#86efac']);if(OM.sil>0)c.push(['DEFESA SILENCIADA','#f87171']);return c;};
 // ---------- dano: garras, orbes do supremo, núcleo exposto, punição ----------
 B.dmgMod=(d,o,at,W)=>{if(K.tr>0){if(Math.random()<.2&&at)dmgText(at.clone().add(v3(0,1.5,0)),'INVULNERÁVEL','weak');return 0;}if(!at)return d;
  if(K.orbs){for(const q of K.orbs)if(q.alive&&q.p.distanceTo(at)<5){q.alive=false;q.m.visible=false;burst(q.p,OM_G,50,14,.6,1);sfx('chime');dmgText(q.p,'ORBE DOURADO','crit');if(K.orbs.every(z=>!z.alive))omParry(B,'orbs');return 0;}}
  let m=OM.pun>0?OM_CFG.punMul:1;
  for(const c of claws)if(c.down<=0&&handW(c,omTmp).distanceTo(at)<c.r+2.5){const dd=d*m;c.hp-=dd;if(c.hp<=0)omClawBreak(B,c);return dd;}
  if(K.core&&(at.distanceTo(sphC.p)<sphC.r+4||at.distanceTo(sphH.p)<sphH.r+4)){m*=OM_CFG.coreMul;if(Math.random()<.25)dmgText(at.clone().add(v3(0,2,0)),'NÚCLEO','crit');}
  return d*m;};
 B.vwin=()=>B.stunT>0||OM.pun>0;
 // ---------- animação ----------
 const sway=new V3();
 B.anim=(dt,bdt)=>{const t=B.t,dn=claws.some(c=>c.down>0);
  B.speedMul=(dn?OM_CFG.clawSpd:1)*(OM.flame?1.15:1);
  body.position.set(B.pos.x+Math.sin(t*.23)*1.5,B.pos.y+Math.sin(t*.4)*.8+K.yOff,B.pos.z);body.rotation.y=Math.sin(t*.17)*.06;
  head.rotation.z=Math.sin(t*.31)*.04;disk.rotation.z+=dt*(K.ultOn?2.4:.6);d2.rotation.z-=dt*.9;cr.rotation.z+=dt*1.4;hGl.material.opacity=.55+.15*Math.sin(t*2);
  const core=K.core?1:0;cGl.material.opacity=.5+.3*Math.sin(t*(core?9:3));cbh.scale.setScalar(core?.75+.1*Math.sin(t*9):1);
  for(const c of claws){const tgt=sway.copy(c.home).add(tmpA.set(Math.sin(t*.7+c.i*2)*1.4,Math.sin(t*.9+c.i)*1.1+K.yOff,Math.cos(t*.5+c.i)*1.2));
   if(!c.ctrl)c.g.position.lerp(tgt,Math.min(1,dt*2.5));
   const vis=c.down<=0||K.dead;c.g.visible=vis&&c.fade>.02;handW(c,c.p);B.sph[2+c.i].p.copy(c.down>0||!c.g.visible?tmpA.set(0,-999,0):c.p);
   if(c.down<=0&&Math.random()<dt*10)emit(c.p.x+rnd(-3,3),c.p.y+rnd(0,4),c.p.z+rnd(-3,3),0,rnd(1,3),0,Math.random()<.5?OM_V:C(.2,0,.4),1.1,1.2);}
  chestP(sphC.p);headP(sphH.p);
  // corpo inferior: chamas do vazio
  if(B.g.visible&&!K.dead)for(let k=0;k<4;k++){const a=rnd(0,6.283),r=rnd(2,10);emit(body.position.x+Math.cos(a)*r,PLAT_Y-2+rnd(0,6),body.position.z+Math.sin(a)*r*.7,rnd(-1,1),rnd(4,10),rnd(-1,1),Math.random()<.35?C(.08,0,.15):Math.random()<.5?OM_V:OM_P,rnd(1.4,2.6),rnd(.8,1.4),-2);}
  if(B.g.visible&&Math.random()<.6){const h=sphH.p,a=rnd(0,6.283);emit(h.x+Math.cos(a)*14,h.y+rnd(-1,1),h.z+Math.sin(a)*14*.35,-Math.cos(a)*6,0,-Math.sin(a)*2,Math.random()<.5?OM_G:OM_V,.9,.9);}
  if(OM.flame&&B.g.visible)for(let k=0;k<3;k++){const a=rnd(0,6.283),r=Math.sqrt(Math.random())*PLAT_R;emit(Math.cos(a)*r,PLAT_Y+.3,Math.sin(a)*r,0,rnd(2,5),0,Math.random()<.5?OM_V:C(2.8,.8,.3),.9,.8);}};
 // =====================================================================
 //  ATAQUES
 // =====================================================================
 const ATK={};const gp=(x,z)=>v3(x,PLAT_Y+.2,z);const base=()=>v3(B.pos.x,PLAT_Y+1.3,B.pos.z+10);
 const halfMesh=s=>{const g=new THREE.CircleGeometry(PLAT_R,48,s>0?-Math.PI/2:Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);return K.mesh(g,OM_V,.12);};
 const pick=pref=>{const L=alive();if(!L.length)return null;return L.find(c=>c.s===pref)||L[Math.random()*L.length|0];};
 const release=c=>{if(c){c.ctrl=false;}};
 // SING-01 · Varredura de Quasar
 ATK.q1=()=>{const tk=TK(),bm=K.beam(OM_G,1.7),dir=Math.random()<.5?1:-1,T1=2.5*tk;let hit=0;const ln=K.beam(OM_V,.6);
  return {name:'SING-01 · VARREDURA DE QUASAR',cd:2.4,upd(dt,t){const k=clamp((t-T1)/4.5,0,1),ang=dir*(1.25-2.5*k),a=base(),b=a.clone().add(v3(Math.sin(ang)*190,0,Math.cos(ang)*190));
    bm.set(a,b,t<T1);ln.set(headP(),a,t<T1);if(t<T1){if(Math.random()<.3)emit(a.x,a.y,a.z,rnd(-3,3),rnd(1,4),rnd(-3,3),OM_G,1,.6);return false;}
    if(t-T1<.05){sfx('roar',.3);shake=Math.max(shake,.6);}shake=Math.max(shake,.2);
    if(!hit&&!P.dead&&pointSegDist(pChest(tmpC),bm.a,bm.b)<2.3){const r=omHit(.85,bm.a,{col:true});if(r==='hit')hit=1;}
    if(Math.random()<.7){const q=b.clone().lerp(a,Math.random());emit(q.x,PLAT_Y+.4,q.z,rnd(-2,2),rnd(2,6),rnd(-2,2),OM_G,1.2,.5);}
    return t>=T1+4.5;},kill(){bm.kill();ln.kill();}};};
 // SING-02 · Esmagamento Continental (meia plataforma)
 ATK.q2=()=>{const s=Math.sign(P.pos.x)||1,c=pick(s);if(!c)return ATK.q1();const tk=TK(),T1=2.2*tk,T2=T1+1.5,hm=halfMesh(s),imp=gp(s*42,0),hi=imp.clone().sub(c.hand).add(v3(0,40,0)),lo=imp.clone().sub(c.hand),st=c.g.position.clone();c.ctrl=true;let done=0;
  return {name:'SING-02 · ESMAGAMENTO CONTINENTAL',cd:1.6,upd(dt,t){hm.m.material.opacity=t<T2?.1+.12*Math.abs(Math.sin(t*(t>T1?14:6))):Math.max(0,.3-(t-T2));
    if(c.down>0){release(c);return t>T2;}
    if(t<T1)c.g.position.lerpVectors(st,hi,easeO(clamp(t/(T1*.7),0,1)));
    else if(t<T2){c.g.position.lerpVectors(hi,lo,easeI(clamp((t-T1)/1.5,0,1)));if(Math.random()<.5)emit(c.p.x,c.p.y,c.p.z,0,6,0,OM_V,2,.5);}
    else{c.g.position.copy(lo);if(!done){done=1;shake=1.6;sfx('boom',1.2);sfx('heavy');flash(.25,.5);dfDebris(imp.clone(),30,OM_V,{solid:0x1a0b2e,geo:'tet',speed:14,grav:18,s0:.5,s1:1.6,life:2});ringFx(imp.clone().setY(PLAT_Y+.5),OM_V,60,1,false);
      if(!P.dead&&Math.sign(P.pos.x)===s&&Math.abs(P.pos.x)>2&&P.pos.y<PLAT_Y+6)omHit(.7,imp,{col:true});shockRing(imp.clone().setY(PLAT_Y),110,12,omPct(.35),OM_V);OM.pun=3.4;K.vw=3.4;toast('JANELA DE PUNIÇÃO<small>a garra fica presa por 3,2 s</small>',1.2);}}
    if(t>T2+3.2){release(c);return true;}return false;},kill(){release(c);hm.kill();}};};
 // SING-03 · Maré Torácica (sucção + anéis de estilhaços + implosão / contra-dash de acreção)
 ATK.q3=()=>{const tk=TK(),cp=v3(B.pos.x,PLAT_Y,B.pos.z+6);let n=0,cnt=0,res=0;
  return {name:'SING-03 · MARÉ TORÁCICA',cd:2,upd(dt,t){OM.pull=t<4?10:OM_CFG.pull;OM.pullTo=t<4?cp:null;
    if(t<4){if(Math.random()<.8){const a=rnd(0,6.283),r=rnd(20,70),q=chestP();emit(q.x+Math.cos(a)*r,PLAT_Y+rnd(1,25),q.z+Math.sin(a)*r,-Math.cos(a)*r*.8,0,-Math.sin(a)*r*.8,Math.random()<.5?OM_V:OM_G,1,1);}
     if(t>n*1.1*tk&&n<3){n++;const g0=rnd(0,6.283);K.ring(cp,{r:8,v:9,max:100,dmg:omPct(.18),col:OM_P,gaps:[g0,g0+Math.PI*.9],gw:.32,h:2});sfx('glitch');}}
    if(t>3.7&&t<4.3&&P.dashT>0&&!cnt){cnt=1;B.hp=Math.max(0,B.hp-OM_CFG.implo);dmgText(chestP(),'-'+fmt(OM_CFG.implo),'crit');burst(pChest(new V3()),OM_G,40,12,.5,.8);sfx('parry');toast('CONTRA-DASH DE ACREÇÃO<small>−25M</small>',1.4);}
    if(t>=4.05&&!res){res=1;OM.pull=0;OM.pullTo=null;const q=chestP();dfNova(q,OM_V,30,2,.5,.8);flash(.4,.5);shake=1.4;sfx('boom',1);tone('sine',60,30,1,.3);
     if(!cnt&&!P.dead&&Math.hypot(P.pos.x-cp.x,P.pos.z-cp.z)<48)omHit(.6,q,{col:true});}
    return t>4.6;},kill(){OM.pull=0;OM.pullTo=null;}};};
 // SING-04 · Chuva de meteoros (8 em 2,8 s) + poças pesadas
 ATK.q4=()=>{const tk=TK();let n=0;const ms=[];
  return {name:'SING-04 · CHUVA DE SINGULARIDADES',cd:1.4,upd(dt,t){if(n<8&&t>n*.35){n++;const tg=P.pos.clone().addScaledVector(P.vel,.5).add(v3(rnd(-5,5),0,rnd(-5,5)));rbIn(tg,PLAT_R-4);tg.y=PLAT_Y;telegraph(tg,6,1.1*tk,OM_V);
     const m=K.mesh(new THREE.IcosahedronGeometry(2.2,1),OM_P,.9);m.m.position.set(tg.x+rnd(-20,20),PLAT_Y+70,tg.z+rnd(-20,20));ms.push({m,tg,t:0,s:m.m.position.clone()});}
    for(const q of ms){if(q.done)continue;q.t+=dt;const k=clamp(q.t/(1.1*tk),0,1);if(q.m.m)q.m.m.position.lerpVectors(q.s,q.tg,k*k);if(Math.random()<.6&&q.m.m)emit(q.m.m.position.x,q.m.m.position.y,q.m.m.position.z,0,8,0,OM_V,1.4,.4);
     if(k>=1){q.done=1;q.m.kill();burst(q.tg,OM_V,30,12,.5,.9);sfx('boom',.6);shake=Math.max(shake,.5);if(!P.dead&&Math.hypot(P.pos.x-q.tg.x,P.pos.z-q.tg.z)<6.5&&P.pos.y<PLAT_Y+6)omHit(.45,q.tg);omPool(q.tg,7,5);}}
    return n>=8&&ms.every(q=>q.done);}};};
 function omPool(p,r,life){const g=new THREE.CircleGeometry(1,32);g.rotateX(-Math.PI/2);const q=K.mesh(g,C(.6,.1,1),.55);q.m.position.set(p.x,PLAT_Y+.15,p.z);q.m.scale.setScalar(r);q.r=r;q.p=p.clone();
  q.upd=dt=>{if(q.t>life){q.kill();return;}q.m.material.opacity=.55*Math.min(1,(life-q.t)*2);if(!P.dead&&P.onGround&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<r)OM.slow=.15;if(Math.random()<.3)emit(p.x+rnd(-r,r)*.7,PLAT_Y+.3,p.z+rnd(-r,r)*.7,0,rnd(.5,2),0,C(.3,0,.6),1,.8);};return q;}
 // SING-05 · Captura Orbital (a garra rematerializa atrás do jogador)
 ATK.q5=()=>{const c=pick(Math.random()<.5?-1:1);if(!c)return ATK.q4();const tk=TK(),T1=1.1*tk;let ph=0,beh=null,lift=0,bm=null;c.ctrl=true;
  return {name:'SING-05 · CAPTURA ORBITAL',cd:1.8,upd(dt,t){if(c.down>0){OM.grab=null;release(c);return true;}
    if(!ph){ph=1;c.fade=0;burst(c.p,OM_V,40,14,.5,1);const f=fwdFlat();beh=P.pos.clone().addScaledVector(f,-7);beh.y=Math.max(PLAT_Y,P.pos.y);c.g.position.copy(beh).sub(c.hand).add(v3(0,1,0));sfx('portal');ringFx(beh.clone().setY(beh.y+1),OM_V,8,T1,true);}
    if(ph===1){c.fade=Math.min(1,t/.3);if(Math.random()<.5)emit(c.p.x,c.p.y,c.p.z,rnd(-3,3),rnd(-3,3),rnd(-3,3),OM_V,1.4,.4);
     if(t>=T1){ph=2;const d=pChest(tmpC).distanceTo(c.p);if(d<8&&!P.dead&&P.dashT<=0&&!(P.inv>0)){OM.grab={c,at:P.pos.clone()};lift=0;sfx('heavy');toast('CAPTURADO!',.8);}else{dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'ESCAPOU','info');}}}
    if(ph===2){if(OM.grab){lift+=dt;c.g.position.y+=dt*14;OM.grab.at.copy(c.p).add(v3(0,1,0));
      if(lift>1.3&&!bm){bm=K.beam(OM_V,1.4);sfx('roar',.4);}if(bm){bm.set(chestP(),OM.grab.at,lift<1.7);if(lift>1.7){OM.grab=null;omHit(.75,chestP(),{ub:true});P.vel.y=-10;flash(.3,.4);bm.kill();bm=null;return true;}}}
     else if(t>T1+.8){release(c);return true;}}
    return false;},kill(){OM.grab=null;c.fade=1;release(c);if(bm)bm.kill();}};};
 // ---------- FASE 2 ----------
 // SING-01+ · Quasares Perpendiculares (giram 360° em 10 s)
 ATK.q1p=()=>{const tk=TK(),bs=[K.beam(OM_G,1.6),K.beam(OM_V,1.6)],c=v3(0,PLAT_Y+1.4,0),T1=1.6*tk,a0=rnd(0,6.283);let hc=0;
  return {name:'SING-01+ · QUASARES PERPENDICULARES',cd:1.8,upd(dt,t){const a=a0+clamp((t-T1)/10,0,1)*6.2832;hc-=dt;
    bs.forEach((b,k)=>{const q=a+k*Math.PI/2,d=v3(Math.cos(q)*92,0,Math.sin(q)*92);b.set(c.clone().sub(d),c.clone().add(d),t<T1);if(t>=T1&&hc<=0&&!P.dead&&pointSegDist(pChest(tmpC),b.a,b.b)<2.2){if(omHit(.9,c,{col:true})==='hit')hc=1.2;}});
    if(t>=T1)shake=Math.max(shake,.15);return t>=T1+10;},kill(){bs.forEach(b=>b.kill());}};};
 // SING-02+ · Pinça Tectônica (paredes fecham em 4 s; brecha no centro ou no ar)
 ATK.q2p=()=>{const tk=TK(),T1=1.3*tk,H=12,ws=[-1,1].map(s=>{const q=K.mesh(new THREE.BoxGeometry(3,H,180),OM_V,.55);q.m.position.set(s*PLAT_R,PLAT_Y+H/2,0);q.s=s;return q;});let hit=0;
  return {name:'SING-02+ · PINÇA TECTÔNICA',cd:1.8,upd(dt,t){const k=clamp((t-T1)/4,0,1),wx=lerp(PLAT_R,5.5,easeIO(k));
    ws.forEach(q=>{q.m.position.x=q.s*wx;q.m.material.opacity=t<T1?.15+.15*Math.sin(t*16):.6;if(t>=T1&&Math.random()<.6)emit(q.s*wx,PLAT_Y+rnd(0,H),rnd(-80,80),-q.s*3,rnd(0,3),0,OM_V,1.6,.6);});
    if(t>=T1){shake=Math.max(shake,.25);if(!P.dead&&Math.abs(P.pos.x)>wx-1.2&&P.pos.y<PLAT_Y+H){if(!hit&&omHit(.85,v3(Math.sign(P.pos.x)*wx,P.pos.y,P.pos.z),{col:true})==='hit')hit=1;P.pos.x=Math.sign(P.pos.x)*(wx-1.3);}}
    if(t>T1+4.8){ws.forEach(q=>q.m.material.opacity*=.85);}return t>T1+5.4;},kill(){ws.forEach(q=>q.kill());}};};
 // SING-06 · Apagão (6 s de escuridão, HUD de recarga oculto, garra varre o chão)
 ATK.blk=()=>{const c=pick(Math.random()<.5?-1:1);if(!c)return ATK.q4();let hit=0,cue=0;c.ctrl=true;const st=c.g.position.clone(),dir=Math.random()<.5?1:-1;
  return {name:'SING-06 · APAGÃO',cd:1.6,upd(dt,t){if(t<.1)omDarkSet(true);if(c.down>0){release(c);}
    if(t>2.2&&!cue){cue=1;tone('sawtooth',90,40,1,.2);noise(.8,.3,'lowpass',300);toast('…algo raspa o chão…',.9);}
    if(t>3&&t<4.4&&c.down<=0){const k=(t-3)/1.4,wx=dir*lerp(-95,95,k),z=clamp(P.pos.z,-70,70);c.g.position.copy(v3(wx,PLAT_Y+.5,z)).sub(c.hand);
     for(let q=0;q<3;q++)emit(wx+rnd(-2,2),PLAT_Y+.4,rnd(-80,80),0,rnd(1,4),0,OM_V,1.2,.6);
     if(!hit&&!P.dead&&Math.abs(P.pos.x-wx)<5&&P.pos.y<PLAT_Y+3.2){if(omHit(.65,v3(wx,PLAT_Y+1,P.pos.z),{col:true})==='hit')hit=1;}}
    if(t>4.4&&c.ctrl)c.g.position.lerp(st,Math.min(1,dt*3));
    if(t>=6){omDarkSet(false);release(c);return true;}return false;},kill(){omDarkSet(false);release(c);}};};
 // SING-07 · Espaguetificação (fenda central 5 s, 18%/s + puxão)
 ATK.spg=()=>{const tk=TK(),T1=1.4*tk,c=v3(0,PLAT_Y,0),g=new THREE.Group();g.add(new THREE.Mesh(new THREE.SphereGeometry(4,24,16),new THREE.MeshBasicMaterial({color:0x000000})));
  const r1=new THREE.Mesh(new THREE.TorusGeometry(7,.5,6,40),rbMat(OM_V,.85)),r2=new THREE.Mesh(new THREE.TorusGeometry(10,.25,6,40),rbMat(OM_G,.7));g.add(r1,r2);g.position.set(0,PLAT_Y+4,0);const q=K.grp(g);g.scale.setScalar(.01);
  return {name:'SING-07 · ESPAGUETIFICAÇÃO',cd:1.8,upd(dt,t){const on=t>=T1&&t<T1+5;g.scale.setScalar(t<T1?.2+.3*t/T1:on?1:Math.max(.01,1-(t-T1-5)*3));r1.rotation.x+=dt*2;r2.rotation.y+=dt*3;
    if(t<T1&&Math.random()<.4)telegraph(c,10,.4,OM_V);
    OM.pull=on?7:OM_CFG.pull;OM.pullTo=on?c:null;
    if(on){for(let k=0;k<4;k++){const a=rnd(0,6.283),r=rnd(10,60);emit(Math.cos(a)*r,PLAT_Y+rnd(.5,12),Math.sin(a)*r,-Math.cos(a)*r*1.4+Math.sin(a)*8,0,-Math.sin(a)*r*1.4-Math.cos(a)*8,Math.random()<.5?OM_V:OM_G,.9,.6);}
     if(!P.dead&&P.dashT<=0&&Math.hypot(P.pos.x,P.pos.z)<10&&P.pos.y<PLAT_Y+12){P.hp-=omPct(.18)*dt;hurtFlash=Math.max(hurtFlash,.3);if(P.hp<=0){P.hp=0;playerDie();}}}
    return t>=T1+5.35;},kill(){OM.pull=0;OM.pullTo=null;q.kill();}};};
 // ---------- SUPREMO · Colapso Lento do Universo ----------
 ATK.ult=()=>{const H=51,top=PLAT_Y+H,T1=3.5;let wq=null,gaps=[],px=null,hit=0,pi=0;const pulses=[4.6,6.3,8,9.7];K.ultOn=1;
  return {name:'',cd:2,upd(dt,t){
    if(!this.f0){this.f0=1;setMusic(null);clearBullets();cineNarr('COLAPSO LENTO DO UNIVERSO');tone('sine',40,28,3.5,.4);rampExposure(.7,1.5);
     K.orbs=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6,1),rbMat(OM_G,1));const gl=glowSprite(OM_G,8);m.add(gl);const q=K.grp(m);return {m,q,alive:true,p:new V3(),i};});
     toast('COLAPSO LENTO DO UNIVERSO<small>quebre os 3 orbes dourados ou bloqueie no pulso dourado</small>',3);}
    if(K.orbs)K.orbs.forEach(o=>{if(!o.alive)return;const a=B.t*1.1+o.i*2.094,c=chestP(tmpC);o.p.set(c.x+Math.cos(a)*11,c.y+Math.sin(a*1.3)*2,c.z+Math.sin(a)*11+6);o.m.position.copy(o.p);o.m.rotation.y+=dt*3;});
    K.yOff=lerp(K.yOff,t<T1?6:4,Math.min(1,dt*2));
    if(t<T1){shake=Math.max(shake,.15+t*.08);if(Math.random()<.8){const a=rnd(0,6.283);const h=headP();emit(h.x+Math.cos(a)*30,h.y+rnd(-10,10),h.z+Math.sin(a)*30,-Math.cos(a)*18,0,-Math.sin(a)*18,OM_G,1.2,1.2);}return false;}
    if(!wq){cineNarr(null);const g=new THREE.Group(),pl=new THREE.Mesh(new THREE.PlaneGeometry(180,H),rbMat(OM_G,.42));pl.rotation.y=Math.PI/2;pl.position.y=H/2;g.add(pl);
     const p2=new THREE.Mesh(new THREE.PlaneGeometry(180,H),rbMat(OM_V,.3));p2.rotation.y=Math.PI/2;p2.position.set(-1.5,H/2,0);g.add(p2);
     gaps=[0,1,2,3,4].map(i=>({y:rnd(3,H-6),z:lerp(-60,60,(i+rnd(.2,.8))/5),r:4.6}));gaps.forEach(q=>{const r=new THREE.Mesh(new THREE.TorusGeometry(q.r,.45,8,32),rbMat(OM_W,1));r.rotation.y=Math.PI/2;r.position.set(.3,q.y,q.z);g.add(r);});
     g.position.set(-PLAT_R-8,PLAT_Y,0);wq=K.grp(g);sfx('roar',.25);shake=1;}
    const k=clamp((t-T1)/7,0,1),wx=lerp(-PLAT_R-8,PLAT_R+8,k);wq.g.position.x=wx;shake=Math.max(shake,.25);
    if(Math.random()<.9)emit(wx,PLAT_Y+rnd(0,H),rnd(-80,80),rnd(2,6),rnd(-1,1),0,Math.random()<.5?OM_G:OM_V,1.6,.5);
    if(px!==null&&!hit&&!P.dead&&px<P.pos.x&&wx>=P.pos.x&&P.pos.y<top){const y=P.pos.y+1.2-PLAT_Y,free=gaps.some(q=>Math.hypot(y-q.y,P.pos.z-q.z)<q.r-.6);if(!free){if(omHit(.95,v3(wx,P.pos.y,P.pos.z),{col:true})==='hit')hit=1;}else{dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'NO ANEL!','info');sfx('chime');}}px=wx;
    // pulsos dourados: bloquear no instante = Parry do Horizonte
    if(pi<pulses.length&&t>=pulses[pi]-.4){const pt=pulses[pi];if(!this['p'+pi]){this['p'+pi]=1;const c=chestP();ringFx(c,OM_G,26,.8,true);dfNova(c,OM_G,2,14,.4,.8);tone('sine',880,1760,.3,.15,AU.rev);}
     if(P.blocking&&OM.sil<=0&&Math.abs(t-pt)<.4&&!P.dead){omParry(B,'parry');return true;}if(t>pt+.4)pi++;}
    return t>=T1+7.2;},
   kill(){K.ultOn=0;if(K.orbs)K.orbs.forEach(o=>o.q.kill());K.orbs=null;if(wq)wq.kill();cineNarr(null);rampExposure(B.phase>1?.82:1.18,1);if(B.active&&!B.dying)setMusic(B.music);}};};
 B.ATK=ATK;
 // ---------- IA ----------
 B.ai=dt=>{K.tick(dt);B.st+=dt;K.vw-=dt;OM.pun-=dt;
  for(const c of claws)if(c.down>0){c.down-=dt;if(c.down<=0){c.hp=OM_CFG.claw;c.g.position.copy(c.home).add(v3(0,-30,0));burst(c.home,OM_V,60,16,.6,1.2);sfx('portal');toast('A GARRA SE REMATERIALIZA',1);}}
  if(K.tr>0){K.tr-=dt;K.yOff=lerp(K.yOff,8,Math.min(1,dt*2));shake=Math.max(shake,.3);if(Math.random()<.9){const a=rnd(0,6.283);emit(Math.cos(a)*90,PLAT_Y+rnd(20,70),Math.sin(a)*90,-Math.cos(a)*20,-5,-Math.sin(a)*20,OM_V,2,2);}if(K.tr<=0){K.yOff=0;setState(B,'idle',1);}return;}
  if(B.phase>1){K.gt-=dt;if(K.gt<=0){K.gt=OM_CFG.gravEvery;K.heavy=!K.heavy;U_PHYS.g=K.heavy?OM_CFG.gravHeavy:OM_CFG.gravNull;flash(.2,.4);tone('sine',K.heavy?70:420,K.heavy?40:840,.8,.18,AU.rev);toast(K.heavy?'GRAVIDADE PESADA':'GRAVIDADE NULA',1.2);}}
  if(OM.flame&&!P.dead&&P.onGround&&P.dashT<=0&&Math.hypot(P.pos.x,P.pos.z)<PLAT_R+2&&P.pos.y<PLAT_Y+1.5){P.hp-=omPct(OM_CFG.flame)*dt;hurtFlash=Math.max(hurtFlash,.2);if(P.hp<=0){P.hp=0;playerDie();}}
  if(K.cur){const A=K.cur;A.t+=dt;if(A.upd.call(A,dt,A.t)&&K.cur===A){K.cur=null;if(A.kill)A.kill();K.end(A.cd*(OM.flame?.6:B.phase>1?.8:1));}return;}
  K.yOff=lerp(K.yOff,0,Math.min(1,dt*1.5));B.cd-=dt;if(B.cd>0)return;
  if(K.ultQ>0){K.ultQ--;K.start(ATK.ult());return;}
  const two=B.phase>1,L=two?['q1p','q2p','blk','spg','q3','q4','q5','q2']:['q1','q2','q3','q4','q5'];const k=K.pick(L);K.start(ATK[k]());};
 // K.end padrão chama kill? não: limpamos à mão acima. K.cancel mata o ataque atual e os efeitos.
 // ---------- fases ----------
 B.phases=[
  {at:OM_CFG.p2,fn(){K.cancel();clearBullets();OM.pull=0;OM.pullTo=null;OM.grab=null;K.tr=OM_CFG.trans;K.gt=OM_CFG.gravEvery;K.heavy=false;roar(B,true);flash(.7,1);rampExposure(.82,2);if(typeof skyMat!=='undefined')skyMat.uniforms.uBH.value=1.9;
   toast('FASE 2 · O CÉU SE APAGA<small>gravidade alterna a cada 12 s · 4 s de invulnerabilidade</small>',3);}},
  {at:OM_CFG.ults[0],fn(){K.ultQ=(K.ultQ||0)+1;}},
  {at:OM_CFG.semi,fn(){OM.flame=true;K.tk=OM_CFG.tele;toast('O CHÃO QUEIMA<small>chamas do vazio: 12% de vida/s no chão · telegrafias −20%</small>',3);sfx('roar',.3);}},
  {at:OM_CFG.ults[1],fn(){K.ultQ=(K.ultQ||0)+1;}},
  {at:OM_CFG.core,fn(){K.core=1;flash(.6,.8);dfNova(chestP(),OM_W,2,20,.6,.8);toast('NÚCLEO EXPOSTO<small>+75% de dano crítico no peito e na cabeça</small>',3);}}];
 B.reset=()=>{K.cancel();OM.pull=0;OM.pullTo=null;OM.grab=null;OM.pun=0;omDarkSet(false);K.orbs=null;K.ultOn=0;K.yOff=0;claws.forEach(c=>{c.ctrl=false;c.fade=1;c.g.position.copy(c.home);});
  if(B.phase>1){K.gt=OM_CFG.gravEvery;K.heavy=false;U_PHYS.g=1;}setState(B,'idle',2.5);};
 B.cleanup=()=>{K.cancel();OM.pull=0;OM.pullTo=null;OM.grab=null;OM.flame=false;omDarkSet(false);U_PHYS.g=1;K.orbs=null;K.ultOn=0;};
 B.dieAnim=()=>{};
 // ---------- entrada (6 s) ----------
 B.arrival=()=>{K.yOff=-70;claws.forEach(c=>{c.ctrl=false;c.fade=1;});
  return {blendIn:0,blendOut:.6,upd(dt,t){K.yOff=t<1.6?-70:t<4.2?lerp(-70,0,easeO((t-1.6)/2.6)):0;if(t>1.6&&t<4.4){shake=Math.max(shake,.5);if(Math.random()<.8)burst(v3(B.pos.x+rnd(-20,20),PLAT_Y,B.pos.z+rnd(-10,14)),OM_V,4,14,.8,1.4);}},onEnd(){K.yOff=0;},shots:[
   {d:1.6,fov:58,on(){fadeTo(0,.4);rampExposure(.75,1.4);tone('sine',30,24,1.6,.45);noise(1.6,.25,'lowpass',120);cineNarr('O HORIZONTE ZERO SE ABRE');},cam:camDolly(v3(30,PLAT_Y+8,40),v3(24,PLAT_Y+10,30),v3(0,PLAT_Y+30,-60))},
   {d:2.6,fov:62,on(){sfx('rumble',3);sfx('boom',1);cineNarr(null);},cam:camDolly(v3(-26,PLAT_Y+4,10),v3(-18,PLAT_Y+12,0),v3(0,PLAT_Y+8,-58),v3(0,PLAT_Y+30,-58))},
   {d:1.8,fov:48,on(){roar(B,true);rampExposure(1.18,1.2);cineCard(B.no,B.name,B.title);},off(){cineCard(null);},cam:(k,t,O,L)=>{headP(L);O.set(L.x+12-k*6,L.y-14,L.z+62);}}]};};
 // ---------- morte (5,5 s) ----------
 B.omDeath=()=>{let T=0;const once={},ev=(t,f)=>{if(T>=t&&!once[t]){once[t]=1;f();}};K.dead=1;
  const tick=dt=>{T+=dt;
   ev(.01,()=>{K.cancel();omDarkSet(false);hitStop=Math.max(hitStop,.3);tone('sine',200,50,1.4,.35);noise(.3,.3,'highpass',2400);});
   if(T<.6)$('game').style.filter=(Math.sin(T*60)>0?'invert(1) hue-rotate(60deg)':'invert(1) hue-rotate(250deg)');else $('game').style.filter='none';
   // garras e costelas desmoronam
   ev(.7,()=>{claws.forEach(c=>{dfDebris(c.p.clone(),36,OM_V,{solid:0x1a0b2e,geo:'tet',speed:12,grav:16,s0:.4,s1:1.6,life:2.4});c.g.visible=false;c.fade=0;});sfx('boom',1);shake=1.2;});
   if(T>.7&&T<2.2&&Math.random()<.5)dfDebris(chestP().add(v3(rnd(-6,6),rnd(-6,6),rnd(-3,3))),3,OM_V,{solid:0x2a1640,geo:'oct',speed:6,grav:14,s0:.3,s1:1,life:1.6});
   if(T>.7&&T<2.2)torso.scale.y=Math.max(.2,1-(T-.7)*.4);
   // o buraco do peito é engolido pela cabeça
   if(T>2.2&&T<3.7){const k=easeI((T-2.2)/1.5),h=hA.position;cA.position.lerp(h,k*.2);cbh.scale.setScalar(1-k*.6);}
   ev(3.7,()=>{cA.visible=false;dfNova(headP(),OM_V,4,18,.5,.8);sfx('stinger');});
   // o disco colapsa até um ponto branco → supernova
   if(T>3.7){const k=clamp((T-3.7)/1.6,0,1);head.scale.setScalar(Math.max(.02,1-k));torso.visible=k<.6;disk.scale.setScalar(Math.max(.02,1-k));bh.scale.setScalar(Math.max(.05,1-k*.95));hGl.material.color.copy(OM_W);hGl.scale.setScalar(40*(1-k)+3);}
   ev(OM_CFG.death-.15,()=>{const h=headP();dfNova(h,OM_W,1,160,1.6,.9);dfNova(h,OM_G,1,110,1.2,.7);flash(1,2);shake=2;sfx('boom',1.4);rampExposure(2.4,.3);B.g.visible=false;setTimeout(()=>rampExposure(1.18,1.4),400);});};
  const fc=(k,t,O,L)=>{chestP(L);O.copy(L).add(tmpB.set(30,-4,64));};
  return {col:C(2.6,1.6,3),shots:[{d:.7,fov:46,upd:tick,cam:fc},{d:1.5,fov:56,upd:tick,cam:(k,t,O,L)=>{chestP(L);O.copy(L).add(tmpB.set(-40+k*10,-8,70));}},
   {d:1.5,fov:50,upd:tick,cam:(k,t,O,L)=>{headP(L);L.y-=6;O.copy(L).add(tmpB.set(18,-10,60-k*8));}},{d:1.8,fov:60,upd:tick,cam:(k,t,O,L)=>{headP(L);O.copy(L).add(tmpB.set(0,-20,95));},off(){tick(.3);}}],
   end(){$('game').style.filter='none';omRestoreLook();}};};
 function omRestoreLook(){K.dead=0;torso.scale.set(1,1,1);torso.visible=true;head.scale.setScalar(1);disk.scale.setScalar(1);bh.scale.setScalar(1);cbh.scale.setScalar(1);cA.visible=true;hGl.scale.setScalar(40);hGl.material.color.copy(C(1.6,.6,2.6));
  cA.position.set(0,.43*S,.06*S);claws.forEach(c=>{c.down=0;c.hp=OM_CFG.claw;c.fade=1;c.ctrl=false;c.g.position.copy(c.home);});}
 B.restoreLook=omRestoreLook;
 return B;}
DEATH.omega=B=>B.omDeath();
function omClawBreak(B,c){const K=B.K;c.down=OM_CFG.clawDown;c.hp=0;c.ctrl=false;B.hp=Math.max(0,B.hp-OM_CFG.clawCut);
 dfDebris(c.p.clone(),40,OM_V,{solid:0x1a0b2e,geo:'tet',speed:16,grav:16,s0:.5,s1:1.8,life:2.4});burst(c.p,OM_G,80,20,.8,1.2);dmgText(c.p.clone().add(v3(0,4,0)),'-'+fmt(OM_CFG.clawCut),'crit');
 sfx('boom',1.1);sfx('parry');shake=1.3;flash(.4,.5);toast('GARRA ROMPIDA · −50M<small>desativada por 12 s · a cabeça acelera +35%</small>',2.2);}
function omParry(B,how){const K=B.K;if(!K.ultOn)return;K.cancel();K.ultOn=0;B.hp=Math.max(0,B.hp-OM_CFG.parry);B.stunT=OM_CFG.parryStun;OM.pun=OM_CFG.parryStun;K.vw=OM_CFG.parryStun;
 const c=B.focus(new V3());dfNova(c,OM_G,2,40,.6,.9);ringFx(c,OM_G,60,1,true);flash(.8,.8);shake=1.6;sfx('parry');sfx('stinger');dmgText(c.clone().add(v3(0,6,0)),'-'+fmt(OM_CFG.parry),'crit');
 setMusic(B.music);rampExposure(B.phase>1?.82:1.18,.8);toast((how==='orbs'?'ORBES DO HORIZONTE ROMPIDOS':'PARRY DO HORIZONTE')+'<small>−80M · Singularidade atordoada por 4 s</small>',2.6);setState(B,'idle',OM_CFG.parryStun+.6);}

// =====================================================================
//  INÍCIO / FIM DA LUTA
// =====================================================================
function omBegin(){if(G.boss||CN.on)return;const B=omMake();OM.save={idx:G.idx};G.idx=8;G.boss=B;
 Object.assign(B,{hp:B.maxHp,ck:B.maxHp,phase:1,active:false,dying:false,t:0,state:'idle',st:0,cd:3,bleed:0,bleedT:0,slowT:0,vulnT:0,stunT:0,speedMul:1});
 B.phases.forEach(p=>p.done=false);B.restoreLook();B.K.tk=1;B.K.core=0;B.K.ultQ=0;B.K.gt=undefined;OM.flame=false;OM.sil=0;U_PHYS.g=1;B.g.visible=true;
 placePlayer();restorePlayer();lockOn=false;setMusic(null);OMU.reset();
 const seq=B.arrival(),oe=seq.onEnd;seq.onEnd=()=>{if(oe)oe();B.active=true;setMusic(B.music);toast(B.name+'<small>'+B.title+'</small>',2.8);};playCine(seq);}
window.omegaBegin=omBegin;
function omFinish(){const B=OM.B;G.idx=OM.save?OM.save.idx:G.idx;OM.save=null;updateGList();OM.flame=false;U_PHYS.g=1;omDarkSet(false);arenaRestore();placePlayer();restorePlayer();fadeTo(0,1.4);setMusic('calm');
 const first=LS.get('vitoria_8')!=='1';LS.set('vitoria_8','1');const tro=!TPS.tro(8),pet=!TPS.pet(8);if(tro||pet)TPQ.push({i:8,tro,pet,w:0});shardsAdd(OM_CFG.reward);
 toast('SINGULARIDADE_ÔMEGA ANIQUILADA<small>'+(first?'Troféu: Horizonte Encarnado · Pet: Mini-Singularidade Ômega':'o horizonte se fecha mais uma vez')+'</small>',4);}
{const hb=heraldBossDown;heraldBossDown=function(i){if(i===8&&OM.save)return omFinish();return hb.apply(this,arguments);};}

// =====================================================================
//  PROTOCOLO DO HORIZONTE ZERO (desbloqueio)
// =====================================================================
const OMU={hold:0,orbs:null,orbT:0,ring:null,call:0,armed:0,idle:0,hint:0,msg:'',
 reset(){this.call=0;this.armed=0;this.idle=0;this.hold=0;}};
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
 // 1) 5000 Fusões (Fragmentos Áuricos)
 if(!omHas('nucleo')){omOrbsKill();omRingKill();if(sh<OM_CFG.need){omSay('');return;}
  if(!OMU.hint){OMU.hint=1;toast('O HORIZONTE OBSERVA…<small>5000 Fusões. Na borda voltada ao buraco negro do céu, defenda-se imóvel diante dele.</small>',5);}
  // 2) bloquear 10 s parado na borda, encarando o buraco negro
  const f=v3(BH_DIR.x,0,BH_DIR.z).normalize(),r=Math.hypot(P.pos.x,P.pos.z);camera.getWorldDirection(omCamDir);
  const ok=r>PLAT_R-14&&(P.pos.x*f.x+P.pos.z*f.z)/Math.max(r,1)>.85&&omCamDir.dot(BH_DIR)>.7&&mouseR&&Math.hypot(P.vel.x,P.vel.z)<1.5&&P.onGround;
  OMU.hold=ok?OMU.hold+dt:Math.max(0,OMU.hold-dt*2);
  if(OMU.hold>0){omSay('PROTOCOLO DO HORIZONTE ZERO<br>sincronizando com o horizonte… '+Math.floor(OMU.hold/OM_CFG.holdT*100)+'%');shake=Math.max(shake,OMU.hold*.03);if(Math.random()<.6){const a=rnd(0,6.283);emit(P.pos.x+Math.cos(a)*3,P.pos.y+rnd(0,3),P.pos.z+Math.sin(a)*3,-Math.cos(a)*2,1,-Math.sin(a)*2,OM_V,.5,.8);}}else omSay('');
  if(OMU.hold>=OM_CFG.holdT){LS.set('omega_nucleo','1');OMU.hold=0;burst(pChest(new V3()),OM_V,80,14,.8,1);flash(.5,.8);sfx('stinger');omSay('');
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
    toast('SELO ÔMEGA: HORIZONTE ENCARNADO (0xOMEGA)<small>voe rumo ao buraco negro do céu… e então solte tudo</small>',5);}else if(!OMU.warn||t-OMU.warn>3){OMU.warn=t;toast('FUSÕES INSUFICIENTES<small>o anel exige '+OM_CFG.cost+'</small>',2);}}
  return;}
 omRingKill();
 // 5) voar rumo ao buraco negro até a tela tremer e a música parar; então soltar todos os controles por 3 s
 camera.getWorldDirection(omCamDir);
 if(!OMU.armed){const toward=P.pos.y>PLAT_Y+30&&!P.onGround&&(P.vel.dot(BH_DIR)>4||omCamDir.dot(BH_DIR)>.85&&P.flying);OMU.call=toward?OMU.call+dt:Math.max(0,OMU.call-dt*.5);
  if(OMU.call>0){shake=Math.max(shake,OMU.call*.35);if(Math.random()<OMU.call*.2)glitchScreen(.08);}
  if(OMU.call>=4){OMU.armed=12;OMU.idle=0;setMusic(null);tone('sine',50,30,2,.3);flash(.3,1);omSay('. . .');}}
 else{OMU.armed-=dt;shake=Math.max(shake,.25);OMU.idle=omAnyInput()?0:OMU.idle+dt;if(OMU.idle>.4)omSay('. . . '+Math.min(3,OMU.idle).toFixed(1));
  if(OMU.idle>=3){omSay('');OMU.reset();omBegin();return;}if(OMU.armed<=0){OMU.reset();omSay('');setMusic('calm');}}});
// ?omega=1 · libera o protocolo e invoca direto (teste)
if(new URLSearchParams(location.search).has('omega')){LS.set('omega_nucleo','1');LS.set('omega_chave','1');LS.set('omega_selo','1');if(ECO.shards<OM_CFG.need){ECO.shards=OM_CFG.need;shardsSave();}
 let n=0;const iv=setInterval(()=>{n++;const intro=typeof U17!=='undefined'&&(U17.pro||U17.ini);if(started&&!CN.on&&!intro&&!G.boss&&n>20){clearInterval(iv);omBegin();}if(n>2400)clearInterval(iv);},100);}
window.U33=true;
