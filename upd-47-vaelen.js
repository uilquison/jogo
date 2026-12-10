'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 47 — VAELEN, O EXECUTOR DO HALO RUBRO (Nêmesis pós-chefe)
//  · Modelo: vaelen-model.js (dark_knight.glb → meshopt; partes body/head/armL/armR/halo, cada uma com pivô).
//    A lâmina rubra é procedural, presa à mão direita; os cristais do halo são octaedros que orbitam o peito.
//  · Quando aparece: depois de vencer um chefe do Gauntlet (I a VI), ao voltar à arena. Garantido na 1ª vez
//    depois do Vaelis-00; nas outras, 35%. Uns segundos de aviso e ele invade a plataforma para um duelo.
//    Luta com G.idx=9 (salvo e restaurado; o fim é interceptado em heraldBossDown, como a Singularidade).
//  · Patente (LS 'vaelen_rank', 0–6 = I–VII): sobe a cada vitória. Mais vida, dano, cristais e ritmo.
//    3 mortes no mesmo duelo → ele se retira (sem subir a patente).
//  · Halo Rubro: 3–7 cristais (3 + patente). Com cristais vivos ele recebe −25% de dano; quebrar um cristal
//    (acertar perto dele) tira 3% da vida e atordoa 1 s.
//  · Ataques: Investida Rubra (dash com aviso no chão, dupla na fase 2), Peteleco Rubi (cristais teleguiados),
//    Queda do Executor (salto + onda pulável), Ceifa Tripla (corpo a corpo), Passo Rubro (aparece atrás de você
//    se você fugir), Execução do Halo (fase 2: anel giratório com brechas + espiral).
//  · Música: musicas/vaelen-tema-1.mp3 se ele aparecer depois de Aethelgard … Aethelis (Scars of Calamity);
//    musicas/vaelen-tema-2.mp3 depois do XM-99 em diante (Stained, Brutal Calamity). Sem os arquivos: procedural.
//  · Interferência nos Chefes de Ápice (35% na abertura): Null Avatar (3,6 s), Singularidade Ômega (4,0 s)
//    e Xeroc (3,8 s) — Vaelen tenta invadir e é expulso pela natureza de cada um.
//  · Teste: ?vaelen=1 (duelo logo depois de começar) · ?invasao=1 (interferência sempre) · vaelenBegin() no console.
// =====================================================================
{
const VL_CFG={hp:[9e6,14e6,20e6,26e6,32e6,38e6],hpRank:.12,chance:.35,intrChance:.35,height:3.4,crysR:2.5,guard:.25,crysCut:.03};
const VL={B:null,save:null,pend:null,stage:0,deaths:0,ok:false};window.VL47=VL;
const ROM=['I','II','III','IV','V','VI','VII'];
const rank=()=>Math.min(6,Math.max(0,parseInt(LS.get('vaelen_rank'))||0));
const QS=new URLSearchParams(location.search);
const RED=C(3,.28,.38),RED2=C(2.2,.1,.25),GOLD=C(2.8,2,.5),RW=C(3,2.4,2.4);

// ---------- músicas em arquivo ----------
TRACKS.vaelen1=Object.assign({},TRACKS.b6||TRACKS.b1);TRACKS.vaelen2=Object.assign({},TRACKS.b5||TRACKS.b1);
{const FT=window.FT30;const add=(k,path)=>{if(!FT||location.protocol==='file:')return;const F={path,vol:.72,el:null,file:false,on:false,tgt:0,boss:null};FT[k]=F;
 fetch(path).then(r=>r.ok?r.blob():Promise.reject(r.status)).then(b=>{if(b.size<1e4)return;const a=new Audio();a.preload='auto';a.loop=true;a.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));
  a.addEventListener('canplay',()=>{a.volume=0;F.el=a;F.file=true;if(AU.track===TRACKS[k]){F.on=true;F.tgt=F.vol;F.boss=G.boss;a.currentTime=0;a.play().catch(()=>{});}},{once:true});a.load();}).catch(()=>{});};
 add('vaelen1','musicas/vaelen-tema-1.mp3');add('vaelen2','musicas/vaelen-tema-2.mp3');}

// =====================================================================
//  MODELO
// =====================================================================
const V={g:null,root:null,parts:{},piv:{},hand:new V3(),blade:null,mats:[],crys:[],ready:false,face:0,pose:{ar:0,az:0,al:0,lean:0,low:0,blade:1},ghostT:0};
function vlBuildModel(B){if(V.ready)return;const M=window.VAELEN_MODEL;const root=new THREE.Group();root.rotation.order='YXZ';V.root=root;B.g.add(root);
 const S=VL_CFG.height/(2*(M?M.hs[1]:1));V.S=S;
 if(M&&window.MeshoptDecoder){
  const mat=mpMaterial(M,{emissiveIntensity:1.5,metalness:.55,roughness:1,flatShading:false,side:THREE.DoubleSide,envMapIntensity:1.1});V.mats.push(mat);B.mats.push(mat);
  const base=new THREE.Group();base.position.y=M.hs[1]*S+.15;root.add(base);V.base=base;
  const geos={};M.parts.forEach(p=>{const g=mpDecode(M,p,S);g.computeVertexNormals();if(typeof m12Smooth==='function'){try{m12Smooth(g);}catch(e){}}geos[p.name]=g;});
  const H=VL_CFG.height;
  const avg=(g,f)=>{const a=g.attributes.position.array,o=new V3();let n=0;for(let i=0;i<a.length;i+=3)if(f(a[i],a[i+1],a[i+2])){o.x+=a[i];o.y+=a[i+1];o.z+=a[i+2];n++;}return n?o.multiplyScalar(1/n):o;};
  const ext=g=>{g.computeBoundingBox();return g.boundingBox;};
  for(const n in geos){const g=geos[n],bb=ext(g);let pv=new V3();
   if(n==='armR'||n==='armL')pv=avg(g,(x,y)=>y>bb.max.y-H*.06);
   else if(n==='head')pv=avg(g,(x,y)=>y<bb.min.y+H*.03);
   else if(n==='halo')pv=avg(g,()=>true);
   const pg=new THREE.Group();pg.position.copy(pv);const m=new THREE.Mesh(g,mat);m.position.copy(pv).negate();m.castShadow=true;pg.add(m);base.add(pg);V.parts[n]=pg;V.piv[n]=pv;
   if(n==='armR')V.hand.copy(avg(g,(x,y)=>y<bb.min.y+H*.04)).sub(pv);}
  // eixo do halo: produto vetorial de dois raios bem separados
  if(geos.halo){const a=geos.halo.attributes.position.array,c=V.piv.halo,r1=new V3(),r2=new V3(),t=new V3();let b1=0,b2=0;
   for(let i=0;i<a.length;i+=3){t.set(a[i]-c.x,a[i+1]-c.y,a[i+2]-c.z);const L=t.length();if(L>b1){b1=L;r1.copy(t);}}
   for(let i=0;i<a.length;i+=3){t.set(a[i]-c.x,a[i+1]-c.y,a[i+2]-c.z);const L=t.clone().cross(r1).length();if(L>b2){b2=L;r2.copy(t);}}
   V.haloAx=r1.clone().cross(r2).normalize();if(V.haloAx.z<0)V.haloAx.negate();}
 }else{// reserva procedural (sem o arquivo do modelo)
  const dk=new THREE.MeshStandardMaterial({color:0x1a0a14,emissive:0x7f1d1d,emissiveIntensity:.6,metalness:.7,roughness:.35,flatShading:true});V.mats.push(dk);B.mats.push(dk);
  const base=new THREE.Group();root.add(base);V.base=base;
  const body=new THREE.Group();body.add(mesh(new THREE.CylinderGeometry(.5,.9,2.2,8),dk,0,1.4,0));body.add(mesh(new THREE.ConeGeometry(1.3,2.4,8,1,true),dk,0,1.2,-.2));base.add(body);V.parts.body=body;
  const head=new THREE.Group();head.position.set(0,2.65,0);head.add(mesh(new THREE.OctahedronGeometry(.36,0),dk,0,.25,0));base.add(head);V.parts.head=head;
  ['armR','armL'].forEach((n,i)=>{const g=new THREE.Group();g.position.set(i?.62:-.62,2.4,0);g.add(mesh(new THREE.CylinderGeometry(.14,.12,1.2,6),dk,0,-.6,0));base.add(g);V.parts[n]=g;});V.hand.set(0,-1.25,.05);
  const halo=new THREE.Group();halo.position.set(0,3.05,-.2);halo.add(new THREE.Mesh(new THREE.TorusGeometry(.75,.05,6,32),rbMat(GOLD,.9)));base.add(halo);V.parts.halo=halo;V.haloAx=v3(0,0,1);}
 // lâmina rubra na mão direita (aponta para baixo, seguindo o braço; inclinada à frente)
 const bl=new THREE.Group();bl.position.copy(V.hand);bl.rotation.x=.25;
 const bm=new THREE.MeshStandardMaterial({color:0x2a0308,emissive:0xdc2626,emissiveIntensity:2.2,metalness:.8,roughness:.25,flatShading:true});V.mats.push(bm);
 const bg=new THREE.OctahedronGeometry(1,0);bg.scale(.11,1.35,.03);bg.translate(0,-1.42,0);bl.add(new THREE.Mesh(bg,bm));
 const core=new THREE.Mesh(bg.clone().scale(.3,.96,.5),rbMat(C(3,.9,.9),.75));bl.add(core);
 bl.add(mesh(new THREE.BoxGeometry(.5,.07,.1),stdM(0x3a2a10,{metalness:.9,roughness:.3,emissive:0x5a3a08,emissiveIntensity:.6}),0,-.05,0));
 const gl=glowSprite(C(1.4,.1,.15),.8);gl.position.y=-1.4;bl.add(gl);V.blade=bl;V.bladeMat=bm;(V.parts.armR||V.base).add(bl);
 // cristais do halo (octaedros rubis em órbita)
 const cm=new THREE.MeshStandardMaterial({color:0x7f0a1a,emissive:0xff2040,emissiveIntensity:2.4,metalness:.4,roughness:.15,flatShading:true});V.crysMat=cm;
 for(let i=0;i<7;i++){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.OctahedronGeometry(.32,0),cm);m.scale.set(.75,1.5,.75);g.add(m);g.add(glowSprite(C(1.6,.12,.22),.55));g.visible=false;B.g.add(g);
  V.crys.push({g,p:g.position,hp:0,alive:false,a:i/7*6.283});}
 V.ready=true;}

// fantasmas da investida (silhueta aditiva vermelha que some)
function vlGhost(){if(!V.root)return;const gm=rbMat(C(2.4,.15,.3),.45),g=new THREE.Group();g.matrixAutoUpdate=false;V.root.updateMatrixWorld(true);
 V.root.traverse(o=>{if(o.isMesh&&o.geometry&&!o.isSprite){const m=new THREE.Mesh(o.geometry,gm);m.matrixAutoUpdate=false;m.matrix.copy(o.matrixWorld);m.userData.keepGeo=true;g.add(m);}});scene.add(g);let t=0;
 addFx({update(dt){t+=dt;gm.opacity=.45*(1-t/.4);if(t>=.4){scene.remove(g);gm.dispose();return false;}return true;}});}

// =====================================================================
//  CHEFE
// =====================================================================
function vlMake(){if(VL.B)return VL.B;
 const B=bossBase({id:'vaelen',no:'RUBRO',name:'VAELEN',title:'O Executor do Halo Rubro',maxHp:VL_CFG.hp[0],music:'vaelen1',contact:60,roarP:.8,
  deathLine:'Hm... Tua lâmina pesa mais do que da última vez. A patente ainda é minha — por enquanto.'});
 VL.B=B;const K=rbKit(B);B.pos=v3(0,PLAT_Y,-24);B.vel=new V3();vlBuildModel(B);
 B.sph=[{p:new V3(),r:1.3},{p:new V3(),r:.9}];
 const crysAlive=()=>V.crys.filter(c=>c.alive);
 B.focus=o=>(o||new V3()).set(B.pos.x,B.pos.y+2.1,B.pos.z);
 B.detail=(k,t,O,L)=>{B.focus(L);L.y+=.55;const a=V.face+.5-k*.5;O.set(L.x+Math.sin(a)*9,L.y+.2,L.z+Math.cos(a)*9);};
 const dm=()=>(1+.1*rank())*(VL.stage>=4?1.25:1);
 const p2=()=>B.phase>1;
 const dist=()=>Math.hypot(P.pos.x-B.pos.x,P.pos.z-B.pos.z);
 const gY=(x,z,y)=>{const g=getGround(x,z,(y===undefined?PLAT_Y:y)+3);return g>-50?g:PLAT_Y;};
 B.chips=()=>{const c=[['PATENTE '+ROM[rank()],'#fca5a5']];const n=crysAlive().length;if(n)c.push(['HALO RUBRO · '+n+' CRISTA'+(n>1?'IS':'L')+' · −25% DANO','#fb7185']);else c.push(['HALO APAGADO','#fde68a']);if(p2())c.push(['O HALO SANGRA','#ef4444']);return c;};
 // dano recebido: cristais e guarda do halo
 B.dmgMod=(d,o,at)=>{if(at){for(const c of V.crys){if(!c.alive||c.p.distanceTo(at)>1.15)continue;c.hp-=d;burst(c.p,COL.red,8,8,.3,.5);
    if(c.hp<=0){c.alive=false;c.g.visible=false;const cut=B.maxHp*VL_CFG.crysCut;B.hp=Math.max(1,B.hp-cut);dmgText(c.p,'CRISTAL −'+fmt(cut),'crit');B.stunT=Math.max(B.stunT,1);
     dfDebris(c.p,14,RED,{geo:'oct',speed:14,grav:12,s0:.12,s1:.35,life:1.6});ringFx(c.p.clone(),RED,8,.5,true);rbClang();sfx('glitch');
     if(!crysAlive().length){toast('HALO APAGADO<small>Vaelen recebe dano total</small>',1.4);flash(.3,.5);}}return d*.5;}}
  return crysAlive().length?d*(1-VL_CFG.guard):d;};
 B.phases=[{at:.5,fn(){K.cancel();clearBullets();B.stunT=0;roar(B,true);flash(.5,.8);toast('O HALO SANGRA<small>Vaelen acelera — investidas duplas</small>',2);setState(B,'idle',1.2);}}];
 B.reset=()=>{K.cancel();B.vel.set(0,0,0);V.root.scale.setScalar(1);V.root.visible=true;if(V.parts.halo)V.parts.halo.visible=true;B.pos.set(0,gY(0,-24),-24);V.pose.low=0;V.pose.lean=0;V.root.rotation.set(0,V.face,0);V.blade.scale.setScalar(1);
  const n=Math.min(7,3+rank());V.crys.forEach((c,i)=>{c.alive=i<n;c.hp=B.maxHp*.012;c.g.visible=c.alive;c.a=i/n*6.283;});setState(B,'idle',2);};
 B.cleanup=()=>{K.cancel();};

 // ---------- ataques ----------
 const face=()=>{V.faceT=Math.atan2(P.pos.x-B.pos.x,P.pos.z-B.pos.z);};
 const clampArena=p=>{const r=Math.hypot(p.x,p.z),lim=Math.max(PLAT_R-5,r>PLAT_R+10?r:0);if(lim===PLAT_R-5&&r>lim){p.x*=lim/r;p.z*=lim/r;}return p;};
 const slashFx=(at,dir,r,col)=>{const g=new THREE.Mesh(new THREE.TorusGeometry(r,.12,4,24,2.2),rbMat(col||RED,.9));g.position.copy(at);g.rotation.x=-Math.PI/2;g.rotation.z=Math.atan2(dir.x,dir.z)-Math.PI/2-1.1;scene.add(g);let t=0;
  addFx({update(dt){t+=dt;g.material.opacity=.9*(1-t/.25);g.scale.setScalar(1+t*1.5);if(t>.25){scene.remove(g);g.geometry.dispose();g.material.dispose();return false;}return true;}});};
 const ATK={
  // Investida Rubra: aviso no chão, dash em linha reta atravessando o jogador
  dash:()=>{const n=(p2()?2:1)+(rank()>=4?1:0);let i=0,ph=0,t0=0,a=new V3(),b=new V3(),tele=null,hit=false;
   return {name:'INVESTIDA RUBRA',cd:1.3,upd(dt){
    if(ph===0){face();a.copy(B.pos);const d=rbFlat(B.pos);b.copy(P.pos).addScaledVector(d,8);b.y=B.pos.y;clampArena(b);if(!tele)tele=K.beam(RED,1.4);tele.set(a.clone().setY(a.y+.3),b.clone().setY(b.y+.3),true);V.pose.ar=-2.6;V.pose.lean=-.15;ph=1;t0=this.t;sfx('whoosh',.4);}
    else if(ph===1){if(this.t-t0>.55){ph=2;t0=this.t;hit=false;tele.kill();tele=null;sfx('whoosh',1.1);rbClang();}}
    else if(ph===2){const k=Math.min(1,(this.t-t0)/.28);const prev=B.pos.clone();B.pos.lerpVectors(a,b,easeO(k));B.pos.y=gY(B.pos.x,B.pos.z,B.pos.y);V.pose.ar=-.4;V.pose.lean=.45;
     V.ghostT-=dt;if(V.ghostT<=0){V.ghostT=.035;vlGhost();}emit(B.pos.x,B.pos.y+1.5,B.pos.z,rnd(-2,2),rnd(0,2),rnd(-2,2),COL.red,.7,.5);
     if(!hit&&!P.dead&&pointSegDist(pChest(tmpC),prev.setY(prev.y+1.4),tmpD.copy(B.pos).setY(B.pos.y+1.4))<1.9){hit=true;hurtPlayer(125*dm(),B.pos);}
     if(k>=1){i++;V.pose.lean=0;if(i<n){ph=0;}else{ph=3;t0=this.t;}}}
    else if(this.t-t0>.35)K.end();},kill(){if(tele)tele.kill();}};},
  // Peteleco Rubi: cristais teleguiados
  flick:()=>{const vol=p2()?3:2,per=4+Math.min(4,rank());let v=0,nx=.45;
   return {name:'PETELECO RUBI',cd:1.1,upd(dt){face();V.pose.al=-1.7;V.pose.az=.0;
    if(this.t>=nx&&v<vol){v++;nx+=.55;const f=B.focus(new V3()).add(v3(0,.6,0));const d=tmpA.subVectors(pChest(tmpB),f).normalize();const side=v3(d.z,0,-d.x);
     for(let k=0;k<per;k++){const s=(k-(per-1)/2)*.22;const dir=d.clone().addScaledVector(side,s).normalize();bullet(f.x,f.y,f.z,dir.x*24,dir.y*24+rnd(-1,1),dir.z*24,{r:.5,dmg:65*dm(),home:1.1,col:RED,life:4.5});}
     burst(f,COL.red,14,8,.3,.5);tone('triangle',1600,900,.12,.08);}
    if(this.t>nx+.2&&v>=vol){V.pose.al=0;K.end();}}};},
  // Queda do Executor: salto alto e onda de choque pulável
  slam:()=>{let ph=0,t0=0,tgt=new V3(),from=new V3(),mark=null;
   return {name:'QUEDA DO EXECUTOR',cd:1.4,upd(dt){
    if(ph===0){from.copy(B.pos);tgt.copy(P.pos);tgt.y=gY(tgt.x,tgt.z,P.pos.y);ph=1;t0=this.t;sfx('whoosh',.8);V.pose.ar=-2.9;}
    else if(ph===1){const k=Math.min(1,(this.t-t0)/.8);tgt.x=lerp(tgt.x,P.pos.x,dt*3);tgt.z=lerp(tgt.z,P.pos.z,dt*3);B.pos.x=lerp(from.x,tgt.x,easeIO(k));B.pos.z=lerp(from.z,tgt.z,easeIO(k));B.pos.y=lerp(from.y,tgt.y,k)+Math.sin(k*Math.PI*.5)*14;face();
     if(!mark){mark=K.mesh(new THREE.RingGeometry(3.4,4,40),RED,.8);mark.m.rotation.x=-Math.PI/2;}mark.m.position.set(tgt.x,tgt.y+.35,tgt.z);mark.m.material.opacity=.4+.4*Math.sin(this.t*30);
     if(k>=1){ph=2;t0=this.t;}}
    else if(ph===2){const k=Math.min(1,(this.t-t0)/.22);B.pos.y=lerp(tgt.y+14,tgt.y,easeI(k));V.pose.ar=-.3;
     if(k>=1){ph=3;t0=this.t;if(mark)mark.kill();mark=null;const c=v3(B.pos.x,tgt.y,B.pos.z);shockRing(c,34,26,95*dm(),RED);if(p2())setTimeout(()=>{if(B.active)shockRing(c,40,18,85*dm(),C(2.6,.6,.3));},280);
      shake=Math.max(shake,1.1);sfx('boom',.8);burst(c,COL.red,60,18,.6,1);ringFx(c.clone().setY(c.y+.4),RED,14,.5,false);
      if(!P.dead&&Math.hypot(P.pos.x-c.x,P.pos.z-c.z)<4&&P.pos.y-c.y<2.5)hurtPlayer(140*dm(),c);}}
    else if(this.t-t0>.6)K.end();},kill(){if(mark)mark.kill();}};},
  // Ceifa Tripla: aproxima e corta 3 vezes num cone à frente
  combo:()=>{let n=0,nt=.35;
   return {name:'CEIFA TRIPLA',cd:1.2,upd(dt){face();const d=dist();if(d>3.4){const dir=rbFlat(B.pos);B.pos.addScaledVector(dir,Math.min(d-3,30*dt));B.pos.y=gY(B.pos.x,B.pos.z,B.pos.y);}
    const ph=(this.t-nt+.35)/.35;V.pose.ar=n%2?lerp(-2.7,-.2,clamp(ph,0,1)):lerp(-.2,-2.7,clamp(ph,0,1));V.pose.az=n%2?-.6:.6;
    if(this.t>=nt&&n<3){n++;nt+=.36;const f=rbFlat(B.pos),c=B.focus(new V3());slashFx(c,f,3.6,n===3?C(3,.8,.5):RED);sfx('slash');rbClang();
     const tp=tmpA.subVectors(P.pos,B.pos).setY(0),L=tp.length();if(!P.dead&&L<5.8&&Math.abs(P.pos.y-B.pos.y)<3.2&&tp.normalize().dot(f)>.35)hurtPlayer((n===3?120:85)*dm(),B.pos);}
    if(n>=3&&this.t>nt)K.end();}};},
  // Passo Rubro: aparece atrás do jogador e corta
  blink:()=>{let ph=0,t0=0;
   return {name:'PASSO RUBRO',cd:.9,upd(dt){
    if(ph===0){burst(B.focus(new V3()),COL.red,40,14,.5,.9);vlGhost();const f=tmpA.set(Math.sin(yaw),0,Math.cos(yaw));const to=P.pos.clone().addScaledVector(f,3.2);to.y=gY(to.x,to.z,P.pos.y);B.pos.copy(to);face();V.face=V.faceT;flash(.15,.25);sfx('whoosh',.9);tone('sine',220,880,.25,.1);ph=1;t0=this.t;V.pose.ar=-2.8;}
    else if(ph===1){face();if(this.t-t0>.42){ph=2;t0=this.t;const f=rbFlat(B.pos);slashFx(B.focus(new V3()),f,3.8);sfx('slash');rbClang();V.pose.ar=-.2;
     const tp=tmpA.subVectors(P.pos,B.pos).setY(0);if(!P.dead&&tp.length()<6&&Math.abs(P.pos.y-B.pos.y)<4)hurtPlayer(110*dm(),B.pos);}}
    else if(this.t-t0>.4)K.end();}};},
  // Execução do Halo (fase 2): anel com brechas girando + espiral de cristais
  halo:()=>{let ph=0,t0=0,sp=0;
   return {name:'EXECUÇÃO DO HALO',cd:1.6,upd(dt){
    if(ph===0){const c=v3(0,gY(0,0),0);B.pos.lerp(c,Math.min(1,dt*4));face();if(B.pos.distanceTo(c)<1.5||this.t>1.2){ph=1;t0=this.t;roar(B);V.pose.al=-2.9;V.pose.ar=-2.9;}}
    else if(ph===1){const tt=this.t-t0;if(tt>.6&&sp===0){sp=1;const g=[rnd(0,6.28)];g.push(g[0]+Math.PI);K.ring(v3(B.pos.x,B.pos.y+.4,B.pos.z),{r:2,v:20,max:60,dmg:110*dm(),col:RED,gaps:g,gw:.38,h:1.8,spin:.5});sfx('heavy');}
     if(tt>.6&&tt<2.6){this.ft=(this.ft||0)+dt;if(this.ft>.09){this.ft=0;const a=this.t*3.2,f=B.focus(new V3());for(let k=0;k<3;k++){const q=a+k*2.094;bullet(f.x,f.y,f.z,Math.cos(q)*16,0,Math.sin(q)*16,{r:.45,dmg:55*dm(),col:RED2,life:4});}}}
     if(tt>1.6&&!this.r2){this.r2=1;K.ring(v3(B.pos.x,B.pos.y+.4,B.pos.z),{r:2,v:24,max:60,dmg:110*dm(),col:C(2.8,.6,.4),gaps:[rnd(0,6.28)],gw:.45,h:1.8,spin:-.6});}
     if(tt>2.9){V.pose.al=V.pose.ar=0;K.end();}}}};}};
 // ---------- IA ----------
 B.ai=dt=>{B.contactCd=1;const r=rank();dt*=(p2()?1.22:1)*(1+.04*r);K.tick(dt);
  // contato só com o corpo (os cristais não machucam)
  if(!P.dead&&B.sph[0].p.distanceTo(pChest(tmpC))<2&&(B._ct=(B._ct||0)-dt)<=0){B._ct=.8;hurtPlayer(55*dm(),B.sph[0].p);}
  if(K.cur){K.cur.t+=dt;K.cur.upd(dt);return;}
  face();const d=dist();
  // circula a uns 10 m, aproximando e se afastando
  const want=d>13?1:d<7?-1:0,dir=rbFlat(B.pos),side=tmpA.set(dir.z,0,-dir.x).multiplyScalar(Math.sin(B.t*.9)>0?1:-1);
  B.vel.lerp(tmpB.copy(dir).multiplyScalar(want*14).addScaledVector(side,6),Math.min(1,dt*3));B.pos.addScaledVector(B.vel,dt);clampArena(B.pos);B.pos.y=lerp(B.pos.y,gY(B.pos.x,B.pos.z,B.pos.y),Math.min(1,dt*10));
  V.pose.ar=lerp(V.pose.ar,-.35,dt*4);V.pose.al=lerp(V.pose.al,0,dt*4);V.pose.az=lerp(V.pose.az,0,dt*4);V.pose.lean=lerp(V.pose.lean,Math.min(.2,B.vel.length()*.012),dt*4);
  B.cd-=dt;if(B.cd>0)return;
  let L=['dash','flick','slam','combo'];if(d<9)L=['combo','combo','dash','slam'];else if(d>30)L=['blink','dash','flick'];if(p2())L.push('halo');
  const k=K.pick(L);const A=ATK[k]();K.start(A);const cd=A.cd*Math.max(.6,1-.05*r)*(p2()?.8:1);A.cd=cd;};
 // ---------- animação ----------
 const q=new THREE.Quaternion();
 B.anim=(dt,bdt)=>{if(!V.root)return;const R=V.root;R.position.copy(B.pos);if(V.faceT!==undefined)V.face+=wrapA(V.faceT-V.face)*Math.min(1,dt*(K.cur?14:6));
  R.rotation.set(V.pose.lean*.6,V.face,0);
  const bob=Math.sin(B.t*2.2)*.12;if(V.base)V.base.position.y=(V.base.userData.y0===undefined?(V.base.userData.y0=V.base.position.y):V.base.userData.y0)+bob-V.pose.low;
  const ar=V.parts.armR,al=V.parts.armL,hd=V.parts.head,ha=V.parts.halo;
  if(ar){ar.rotation.x=lerp(ar.rotation.x,V.pose.ar+Math.sin(B.t*1.3)*.05,Math.min(1,dt*16));ar.rotation.z=lerp(ar.rotation.z,V.pose.az,Math.min(1,dt*12));}
  if(al){al.rotation.x=lerp(al.rotation.x,V.pose.al+Math.sin(B.t*1.3+1)*.05,Math.min(1,dt*14));}
  if(hd)hd.rotation.y=Math.sin(B.t*.7)*.12;
  if(ha&&V.haloAx){q.setFromAxisAngle(V.haloAx,B.t*(p2()?1.1:.45));ha.quaternion.copy(q);}
  V.mats.forEach(m=>{if(m.userData.ei===undefined)m.userData.ei=m.emissiveIntensity;});if(V.bladeMat)V.bladeMat.emissiveIntensity=2+Math.sin(B.t*6)*.5+(B.flash>0?1.5:0);
  // cristais em órbita no plano do halo
  const n=V.crys.filter(c=>c.alive).length,c0=B.focus(tmpA).add(tmpB.set(0,.9,0));let j=0;
  V.crys.forEach(c=>{if(!c.alive)return;const a=B.t*(p2()?1.6:.9)+j/n*6.283;j++;c.g.position.set(c0.x+Math.cos(a)*VL_CFG.crysR,c0.y+Math.sin(a*2)*.35,c0.z+Math.sin(a)*VL_CFG.crysR);c.g.rotation.y+=dt*3;});
  B.sph[0].p.copy(B.focus(tmpA));B.sph[1].p.copy(B.pos).add(tmpB.set(0,3,0));
  // os cristais vivos são hitboxes (sph) — nunca de contato (B.ai cuida do contato)
  B.sph.length=2;V.crys.forEach(c=>{if(c.alive)B.sph.push({p:c.p,r:.8,crys:true});});};
 // ---------- entrada ----------
 B.arrival=()=>{B.phase=1;B.reset();const r=rank(),land=v3(0,gY(0,-22),-22),sky=v3(-60,PLAT_Y+120,-160);B.pos.copy(sky);V.face=0;V.faceT=0;
  let met=null;const lines=['Então tu és a lâmina que o Arauto tanto protege. Mostra-me.','De novo tu. Meu halo ainda lembra o teu golpe.','A cada selo rompido tu ficas mais pesado. Ótimo.','Já não te caço por ordem. Te caço por prazer.','Minha patente pede o teu nome escrito em rubi.','Até o firmamento aprendeu a temer os nossos duelos.','Último aviso, cavaleiro: o Executor não recua duas vezes.'];
  return {blendIn:.3,shots:[
   {d:2.2,fov:46,on(){fadeTo(0,.6);sfx('drone');flash(.25,.6);met=glowSprite(C(3,.3,.4),18);scene.add(met);cineNarr('UMA PRESENÇA RUBRA RASGA O FIRMAMENTO',true);},off(){cineNarr(null);},
    upd(dt,t){const k=easeI(Math.min(1,t/2.2));B.pos.lerpVectors(sky,land.clone().add(v3(-8,0,-6)),k);if(met)met.position.copy(B.pos).add(tmpA.set(0,2,0));for(let i=0;i<4;i++)emit(B.pos.x+rnd(-1,1),B.pos.y+2+rnd(-1,1),B.pos.z+rnd(-1,1),rnd(-3,3),rnd(2,6),rnd(-3,3),COL.red,1,.7);},
    cam(k,t,O,L){O.set(P.pos.x+6,P.pos.y+2.5,P.pos.z+8);L.copy(B.pos).lerp(v3(0,PLAT_Y+4,-20),k*.4);}},
   {d:1.7,fov:52,on(){if(met){scene.remove(met);met=null;}shake=1.6;sfx('boom',1.2);flash(.6,.6);const c=land.clone().add(v3(-8,0,-6));burst(c,COL.red,90,24,.8,1.2);shockRing(c,30,30,0,RED);},
    upd(dt,t){const k=easeO(Math.min(1,t/1));B.pos.lerpVectors(land.clone().add(v3(-8,0,-6)),land,k);B.pos.y=land.y;V.pose.low=.7*(1-k)+.15;V.pose.lean=.5*(1-k);V.faceT=Math.atan2(P.pos.x-B.pos.x,P.pos.z-B.pos.z);
     if(t<1&&Math.random()<.9){emit(B.pos.x+rnd(-1,1),B.pos.y+.2,B.pos.z+rnd(-1,1),rnd(-6,6),rnd(1,4),rnd(-6,6),Math.random()<.5?COL.red:COL.gold,.6,.6,8);}},
    cam(k,t,O,L){L.copy(B.pos).add(tmpA.set(0,1.3,0));O.set(L.x+7-k*2,PLAT_Y+1.2,L.z+9);}},
   {d:3.4,fov:34,on(){V.pose.low=0;V.pose.lean=0;V.pose.ar=-1.2;sfx('stinger');cineCard('NÊMESIS · PATENTE '+ROM[r],'VAELEN','O Executor do Halo Rubro');cineSub('VAELEN',lines[r]);
     V.crys.forEach(c=>{if(c.alive){burst(c.p,COL.red,10,6,.3,.5);}});},off(){cineCard(null);cineSub(null);V.pose.ar=-.35;},
    upd(dt,t){if(Math.random()<.2){const h=V.parts.halo?V.parts.halo.getWorldPosition(tmpA):B.focus(tmpA);emit(h.x+rnd(-1,1),h.y+rnd(-1,1),h.z+rnd(-1,1),0,rnd(.5,2),0,COL.red,.5,.8);}},
    cam:(k,t,O,L)=>B.detail(k,t,O,L)}],
   onEnd(){V.pose.low=0;LS.set('vaelen_met','1');}};};
 return B;}

// ---------- morte ----------
DEATH.vaelen=B=>{let fade=null;return {col:RED,shots:[
 {d:2.4,ts:.6,fov:42,on(){sfx('rumble',2);V.pose.ar=-.1;V.pose.al=0;},
  ev:V.crys.map((c,i)=>[.15+i*.22,()=>{if(!c.g.visible)return;c.g.visible=false;dfDebris(c.p,10,RED,{geo:'oct',speed:12,grav:10,s0:.1,s1:.3,life:1.8});rbClang();}]),
  upd(dt,t){V.pose.low=Math.min(.95,t*.5);V.pose.lean=Math.min(.45,t*.25);shake=Math.max(shake,.2);},cam:dfOrbit(B,9,1.2,.2,.9)},
 {d:2.2,fov:30,on(){cineNarr('O HALO RUBRO SE PARTE',true);sfx('glitch');},off(){cineNarr(null);},
  upd(dt,t){const h=V.parts.halo;if(h)h.visible=Math.random()>.25+t*.25;for(let i=0;i<3;i++){const c=B.focus(tmpA);emit(c.x+rnd(-1.2,1.2),c.y+rnd(-1.5,1.5),c.z+rnd(-1.2,1.2),rnd(-.5,.5),rnd(1,4),rnd(-.5,.5),COL.red,.6,1.4,-2);}},
  cam:(k,t,O,L)=>B.detail(k,t,O,L)},
 {d:2.4,fov:56,on(){fade=dfTint(B,0xff2040,3);sfx('whoosh',1.6);},
  ev:[[.9,()=>{const c=B.focus(new V3());dfNova(c,RED,1,26,1.2,.7);dfDebris(c,40,RED,{geo:'tet',speed:16,grav:-2,s0:.1,s1:.35,life:2.6});ringFx(c,RED,30,1.1,true);B.g.visible=false;shake=1;sfx('boom',.7);}]],
  upd(dt,t){if(fade)fade.set(Math.min(1,t/.9));},cam:dfOrbit(B,18,4,.9,1.3)}],
 end(){if(fade)fade.restore();const h=V.parts.halo;if(h)h.visible=true;V.pose.low=0;V.pose.lean=0;}};};

// =====================================================================
//  FLUXO DO DUELO
// =====================================================================
function vlBegin(stage){if(G.boss||CN.on)return false;const B=vlMake();VL.pend=null;VL.deaths=0;VL.stage=stage===undefined?clamp(G.idx-1,0,5):stage;
 VL.save={idx:G.idx};G.idx=9;G.boss=B;const r=rank();
 B.maxHp=Math.round(VL_CFG.hp[VL.stage]*(1+VL_CFG.hpRank*r));B.music=VL.stage<=3?'vaelen1':'vaelen2';
 Object.assign(B,{hp:B.maxHp,ck:B.maxHp,phase:1,active:false,dying:false,t:0,state:'idle',st:0,cd:2,bleed:0,bleedT:0,slowT:0,vulnT:0,stunT:0,speedMul:1});
 B.phases.forEach(p=>p.done=false);B.g.visible=true;placePlayer();restorePlayer();lockOn=false;setMusic(null);
 const seq=B.arrival(),oe=seq.onEnd;seq.onEnd=()=>{if(oe)oe();B.active=true;setMusic(B.music);toast('VAELEN · PATENTE '+ROM[r]+'<small>O Executor do Halo Rubro</small>',2.6);};
 setMusic(B.music);playCine(seq);return true;}
window.vaelenBegin=s=>vlBegin(s);
window.vaelenRestart=()=>{const B=VL.B;if(!B||G.boss!==B)return;const sv=VL.save,st=VL.stage;B.active=false;B.g.visible=false;G.boss=null;G.idx=sv?sv.idx:G.idx;VL.save=null;vlBegin(st);};
function vlRestoreWorld(){G.idx=VL.save?VL.save.idx:G.idx;VL.save=null;updateGList();arenaRestore();placePlayer();restorePlayer();fadeTo(0,1.4);setMusic('calm');}
function vlFinish(){const r=rank(),first=LS.get('vaelen_win')!=='1';vlRestoreWorld();LS.set('vaelen_win','1');const nr=Math.min(6,r+1);LS.set('vaelen_rank',String(nr));
 const rw=250+120*r+40*VL.stage;shardsAdd(rw);
 toast('VAELEN RECUA'+'<small>'+(r<6?'Patente '+ROM[r]+' → '+ROM[nr]+' · ':'')+'+'+rw+' Fragmentos'+(first?' · ele vai voltar mais forte':'')+'</small>',4);}
{const hb=heraldBossDown;heraldBossDown=function(i){if(i===9&&VL.save)return vlFinish();const r=hb.apply(this,arguments);
 try{if(i>=0&&i<=5){const forced=QS.has('vaelen');const first=LS.get('vaelen_met')!=='1';const roll=forced||(first&&i>=1)||Math.random()<VL_CFG.chance;if(roll)VL.pend={t:7,st:i,warn:false};}}catch(e){}return r;};}
// 3 mortes no mesmo duelo: ele se retira
{const pd=playerDie;playerDie=function(){if(VL.B&&G.boss===VL.B&&!P.dead)VL.deaths++;return pd.apply(this,arguments);};}
{const rs=respawn;respawn=function(){const r=rs.apply(this,arguments);const B=VL.B;
 if(B&&G.boss===B&&VL.deaths>=3&&!B.dying){B.active=false;B.g.visible=false;if(B.K)B.K.cancel();clearBullets();G.boss=null;vlRestoreWorld();toast('VAELEN SE RETIRA<small>"Volte quando tua lâmina pesar o bastante."</small>',3.5);}return r;};}
// aviso e invasão (quando o jogador está livre na arena)
const vlFree=()=>started&&!paused&&!CN.on&&!P.dead&&!G.boss&&!(typeof DLG!=='undefined'&&DLG.on)&&!(typeof SHOP!=='undefined'&&SHOP.open)&&!(typeof UF!=='undefined'&&UF.open)&&!(typeof HER!=='undefined'&&(HER.st==='BOSS_FIGHT'||HER.summonT>0))&&!(typeof MEM!=='undefined'&&MEM.inside);
U_TICKS.push(function vlTick(dt){const p=VL.pend;if(!p||!vlFree())return;p.t-=dt;
 if(p.t<2.5&&!p.warn){p.warn=true;toast('UMA PRESENÇA RUBRA SE APROXIMA...<small>O halo de alguém pulsa no horizonte</small>',2.4);flash(.2,.8);sfx('drone');}
 if(p.t<=0)vlBegin(p.st);});
if(QS.has('vaelen')){const iv=setInterval(()=>{if(started&&!CN.on&&!G.boss&&window.VAELEN_MODEL!==undefined){clearInterval(iv);setTimeout(()=>vlBegin(clamp(G.idx-1,0,5)),1500);}},500);}

// =====================================================================
//  INTERFERÊNCIA NOS CHEFES DE ÁPICE (35% na abertura)
// =====================================================================
const intrRoll=()=>QS.has('invasao')||Math.random()<VL_CFG.intrChance;
function vlShow(on){const B=vlMake();B.g.visible=on;if(on){V.root.visible=true;V.root.scale.setScalar(1);V.blade.scale.setScalar(1);V.pose.low=0;V.pose.lean=0;V.pose.ar=-.35;V.pose.al=0;const h=V.parts.halo;if(h)h.visible=true;
  const n=Math.min(7,3+rank());V.crys.forEach((c,i)=>{c.alive=i<n;c.g.visible=c.alive;});}else{V.crys.forEach(c=>{c.g.visible=false;});}}
// anima o Vaelen dentro da cutscene (G.boss é o outro chefe)
const vlCineAnim=dt=>{const B=VL.B;if(B&&B.g.visible){B.t+=dt;B.anim(dt,dt);}};
function vlIntrusion(kind,target,done){const B=vlMake();vlShow(true);const tf=o=>target&&target.focus?target.focus(o):o.set(0,PLAT_Y+8,-30);
 const pp=P.pos.clone(),tp=tf(new V3()),toT=tmpA.subVectors(tp,pp).setY(0).normalize().clone(),side=v3(toT.z,0,-toT.x);
 const gy=(x,z)=>{const g=getGround(x,z,pp.y+3);return g>-50?g:pp.y;};
 let fin=false;const end=()=>{if(fin)return;fin=true;vlShow(false);B.g.visible=false;if(done)done();};
 const lookV=(O,L,dx,dy,dz)=>{B.focus(L);O.set(L.x+dx,L.y+dy,L.z+dz);};
 let shots;
 if(kind==='null'){// pousa derrapando, peteleca um cristal: congela em wireframe verde → ERR_UNKNOWN_ENTITY → apagado em estática CRT
  const land=pp.clone().addScaledVector(toT,7).addScaledVector(side,2);land.y=gy(land.x,land.z);let gem=null;
  shots=[{d:1.2,fov:48,on(){B.pos.copy(land).addScaledVector(side,9).add(v3(0,6,0));sfx('whoosh',1);},upd(dt,t){const k=Math.min(1,t/.7);B.pos.lerpVectors(land.clone().addScaledVector(side,9).add(v3(0,6,0)),land,easeO(k));B.pos.y=lerp(land.y+6,land.y,easeI(k));
     V.faceT=Math.atan2(tp.x-B.pos.x,tp.z-B.pos.z);V.pose.low=k>=1?.35:0;if(k>=1&&t<1.1)emit(B.pos.x,B.pos.y+.2,B.pos.z,rnd(-5,5),rnd(1,3),rnd(-5,5),COL.red,.5,.5,8);if(k>=1&&!this.s){this.s=1;shake=.8;sfx('heavy');}},
    cam(k,t,O,L){L.copy(B.pos).add(tmpB.set(0,1.4,0));O.copy(pp).add(tmpC.set(0,2.4,0)).addScaledVector(side,-3);}},
   {d:1.2,fov:40,on(){V.pose.low=0;V.pose.al=-1.6;const f=B.focus(new V3());gem=new THREE.Mesh(new THREE.OctahedronGeometry(.45,0),V.crysMat);gem.position.copy(f);scene.add(gem);tone('triangle',1600,900,.12,.08);},
    upd(dt,t){if(!gem)return;const k=Math.min(1,t/.55),f=B.focus(tmpB);gem.position.lerpVectors(f,tp,k*.45);gem.rotation.y+=dt*8;
     if(k>=1&&!this.fz){this.fz=1;gem.material=new THREE.MeshBasicMaterial({color:0x22ff88,wireframe:true});gem.scale.setScalar(1.6);glitchScreen(.25);sfx('glitch');}},
    cam(k,t,O,L){L.copy(gem?gem.position:tp);O.copy(B.pos).add(tmpB.set(0,2.6,0)).addScaledVector(side,2.5).addScaledVector(toT,-2);}},
   {d:1.2,fov:34,on(){cineNarr('ERR_UNKNOWN_ENTITY // PURGING',true);glitchScreen(.6);sfx('glitch');tone('square',120,60,.6,.12);},off(){cineNarr(null);},
    upd(dt,t){const s=V.root.scale;const k=Math.min(1,t/.9);s.set(Math.max(.02,1-Math.max(0,k-.55)*2.2),Math.max(.02,1-k*1.1),1);if(Math.random()<.6)emit(B.pos.x+rnd(-1,1),B.pos.y+rnd(0,3),B.pos.z+rnd(-1,1),0,0,0,Math.random()<.5?C(.3,2.6,1.2):COL.white,.4,.25);
     if(k>=1&&!this.g){this.g=1;V.root.visible=false;V.crys.forEach(c=>c.g.visible=false);flash(.4,.3);}},
    cam(k,t,O,L){lookV(O,L,side.x*5,1,side.z*5);L.y+=.3;}}];
  shots[2].off=()=>{cineNarr(null);if(gem){scene.remove(gem);gem=null;}};}
 else if(kind==='omega'){// voo rasante → a gravidade das garras o esmaga de joelhos, 2 cristais estilhaçam, dash duplo de fuga
  const a=pp.clone().addScaledVector(side,-40).add(v3(0,26,0)),hit=pp.clone().addScaledVector(toT,5);hit.y=gy(hit.x,hit.z);
  shots=[{d:1.3,fov:50,on(){B.pos.copy(a);sfx('whoosh',1.4);},upd(dt,t){const k=Math.min(1,t/1.3);B.pos.lerpVectors(a,hit.clone().add(v3(0,7,0)),k);V.faceT=Math.atan2(pp.x-B.pos.x,pp.z-B.pos.z);V.pose.lean=.5;V.pose.ar=-.8;V.ghostT-=dt;if(V.ghostT<=0){V.ghostT=.06;vlGhost();}},
    cam(k,t,O,L){L.copy(B.pos);O.copy(pp).add(tmpB.set(0,2,0)).addScaledVector(toT,-4);}},
   {d:1.5,fov:44,on(){sfx('rumble',1.5);cineNarr('A GRAVIDADE DE 1 BILHÃO DE VIDAS NÃO ACEITA INTRUSOS',true);},off(){cineNarr(null);},
    upd(dt,t){const k=Math.min(1,t/.35);B.pos.lerpVectors(hit.clone().add(v3(0,7,0)),hit,easeI(k));if(k>=1&&!this.s){this.s=1;shake=1.5;sfx('boom',1);burst(hit,COL.purple,60,16,.6,1);ringFx(hit.clone().setY(hit.y+.4),C(1.6,.5,3),12,.6,false);
      let n=0;V.crys.forEach(c=>{if(c.alive&&n<2){n++;c.alive=false;c.g.visible=false;dfDebris(c.p,12,RED,{geo:'oct',speed:12,grav:10,s0:.12,s1:.3,life:1.6});}});rbClang();}
     V.pose.low=k>=1?.95:0;V.pose.lean=k>=1?.45:.2;},
    cam(k,t,O,L){lookV(O,L,toT.x*-6+side.x*3,.6,toT.z*-6+side.z*3);}},
   {d:1.2,fov:52,upd(dt,t){V.pose.low=0;V.pose.lean=.4;const k1=clamp(t/.3,0,1),k2=clamp((t-.45)/.3,0,1);const p1=hit.clone().addScaledVector(side,14),p2=p1.clone().addScaledVector(toT,-30).add(v3(0,8,0));
     if(k2<=0)B.pos.lerpVectors(hit,p1,easeO(k1));else B.pos.lerpVectors(p1,p2,easeO(k2));if((t>.0&&!this.a)||(t>.45&&!this.b)){if(t>.45)this.b=1;else this.a=1;sfx('whoosh',.8);}
     V.ghostT-=dt;if(V.ghostT<=0){V.ghostT=.03;vlGhost();}if(k2>=1&&!this.h){this.h=1;V.root.visible=false;V.crys.forEach(c=>c.g.visible=false);}},
    cam(k,t,O,L){L.copy(hit).add(tmpB.set(0,1.5,0)).lerp(B.pos,.5);O.copy(pp).add(tmpC.set(0,3,0)).addScaledVector(toT,-5);}}];}
 else{// xeroc: surge na borda oposta apontando a lâmina; um pulso dourado silencioso desintegra a arma e o dissipa em poeira dourada
  const spot=tp.clone().addScaledVector(side,22).addScaledVector(toT,-10);spot.y=gy(spot.x,spot.z);let tint=null;
  shots=[{d:1.4,fov:46,on(){B.pos.copy(spot);V.faceT=Math.atan2(pp.x-spot.x,pp.z-spot.z);V.face=V.faceT;burst(B.focus(new V3()),COL.red,50,12,.5,.9);flash(.2,.4);sfx('whoosh',.9);},
    upd(dt,t){V.pose.ar=lerp(V.pose.ar,-1.55,dt*6);V.faceT=Math.atan2(tp.x-B.pos.x,tp.z-B.pos.z);},
    ev:[[.5,()=>cineSub('VAELEN','A Glaive é minha por direito de patente, Criador.')]],off(){cineSub(null);},
    cam(k,t,O,L){lookV(O,L,Math.sin(V.face+.6)*6,.5,Math.cos(V.face+.6)*6);L.y+=.5;}},
   {d:1.2,fov:40,on(){const c=tf(new V3());dfNova(c,GOLD,1,10,.6,.6);sfx('chime');tone('sine',880,440,.9,.08,AU.rev);},
    ev:[[.35,()=>{const c=B.focus(new V3());dfNova(c,C(3,2.6,1.4),1,9,.5,.8);flash(.6,.5);const bp=V.blade.getWorldPosition(new V3());dfDebris(bp,26,GOLD,{geo:'tet',speed:9,grav:-1,s0:.06,s1:.2,life:1.6});V.blade.scale.setScalar(.001);tint=dfTint(B,0xfbbf24,2.6);}]],
    upd(dt,t){if(t>.35){V.pose.low=Math.min(.95,(t-.35)*3);V.pose.lean=.45;V.pose.ar=0;if(tint)tint.set(Math.min(1,(t-.35)*2));}},
    cam(k,t,O,L){L.copy(B.focus(tmpB)).lerp(tp,.5-k*.4);O.copy(pp).add(tmpC.set(0,2.2,0)).addScaledVector(toT,-4).addScaledVector(side,3);}},
   {d:1.2,fov:44,upd(dt,t){const k=Math.min(1,t/1);V.root.scale.setScalar(Math.max(.02,1-k*.6));if(Math.random()<.9){const c=B.focus(tmpB);emit(c.x+rnd(-1.4,1.4),c.y+rnd(-2,1.5),c.z+rnd(-1.4,1.4),rnd(-1,1),rnd(1,4),rnd(-1,1),COL.gold,.6,1.6,-2);}
     if(k>=.85&&!this.h){this.h=1;V.root.visible=false;V.crys.forEach(c=>c.g.visible=false);}},
    off(){if(tint)tint.restore();},cam(k,t,O,L){lookV(O,L,toT.x*-5,.8,toT.z*-5);}}];}
 V.root.position.copy(B.pos);
 playCine({blendIn:.3,clear:false,upd:(dt)=>vlCineAnim(dt),shots,onEnd:end});}
window.vaelenIntrusion=k=>vlIntrusion(k,G.boss,null);
// Null Avatar: depois da entrada dele, antes de a luta começar
{const bb=beginBoss;beginBoss=function(i){const r=bb.apply(this,arguments);try{const T=G.boss;if(i===6&&T&&T.id==='null'&&CN.on&&CN.seq&&intrRoll()){const seq=CN.seq,oe=seq.onEnd;
 seq.onEnd=function(){T.active=false;vlIntrusion('null',T,()=>{if(oe)oe.apply(seq,arguments);else T.active=true;});};}}catch(e){console.warn('vaelen/null:',e);}return r;};}
// Singularidade Ômega: idem
if(typeof omBegin==='function'){const ob=omBegin;omBegin=function(){const r=ob.apply(this,arguments);try{const T=G.boss;if(T&&T.id==='omega'&&CN.on&&CN.seq&&intrRoll()){const seq=CN.seq,oe=seq.onEnd;
 seq.onEnd=function(){vlIntrusion('omega',T,()=>{if(oe)oe.apply(seq,arguments);});};}}catch(e){console.warn('vaelen/omega:',e);}return r;};window.omegaBegin=omBegin;}
// Xeroc: a luta começa ativa — segura até a cena acabar
if(typeof xbBegin==='function'){const xb=xbBegin;xbBegin=function(){const r=xb.apply(this,arguments);try{const T=G.boss;if(T&&T.id==='xeroc'&&!CN.on&&intrRoll()){T.active=false;vlIntrusion('xeroc',T,()=>{if(G.boss===T&&!T.dying)T.active=true;});}}catch(e){console.warn('vaelen/xeroc:',e);}return r;};}
}
