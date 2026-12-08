'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 25 — modelos novos e acabamento visual
//  · EXO-LANÇA PRISMÁTICA: a arma 4 tinha ficado com o modelo antigo (lance-model). O modelo antigo era
//    aplicado primeiro com a mesma chave 'tesla' e a troca da atualização 13 achava que já estava feita.
//  · CEIFADORA DO PARADOXO (scythe.glb) e DIAPASÃO DO TERMINUS (trident.glb).
//  · ARAUTO DO VAZIO: modelo novo, animado (manto e tentáculos ondulando, cabeça seguindo o jogador,
//    mão erguida, auréola e anel girando, respiração, flutuação) + partículas.
//  · APEIRON: o monólito vira o cristal roxo (Glowing Purple Crystal), com os veios acompanhando a armadura.
//  · RAIOS DO SOL: o desfoque radial repetia ilhas e cristais brilhantes em "clones"; agora só a luz perto
//    do sol vira raio, com amostragem pontilhada (sem degraus) e sem os reflexos fantasmas da lente.
//  · Partículas: faíscas de impacto, poeira de passos e de pouso, vaga-lumes cósmicos, aura dos chefes.
// =====================================================================
{
const ready=fn=>{if(window.MeshoptDecoder)MeshoptDecoder.ready.then(fn).catch(e=>console.warn('upd25:',e));};
const W25={};window.W25=W25;

// ---------- 1) armas ----------
const pt=(M,u,v)=>[M.ct[0]+u*M.hs[0],M.ct[1]+v*M.hs[0]];
function forceApply(g,key){if(!g||!window[XW_DEF[key].v])return;const u=g.userData;
 [u.model,u.tipM,u.baseM].forEach(o=>{if(o&&o.parent)o.parent.remove(o);});u.xw=null;u.tipM=u.baseM=u.model=null;u.mk=null;applyXModel(g,key);u.mk=null;}
if(window.CEIF_MODEL){const M=CEIF_MODEL;XW_DEF.ceif={v:'CEIF_MODEL',grip:pt(M,-.437,-.133),tip:pt(M,.35,.385),base:pt(M,.105,.245),scale:1.45,rotY:0,ei:2.0};}
if(window.DIAP_MODEL){const M=DIAP_MODEL;XW_DEF.diap={v:'DIAP_MODEL',grip:pt(M,-.594,-.332),tip:pt(M,.82,.455),base:pt(M,-.087,-.087),scale:1.5,rotY:0,ei:2.0};}
ready(()=>{forceApply(weaponMeshes[1],'tesla');W25.lance=weaponMeshes[1].userData.model&&weaponMeshes[1].userData.model.geometry.attributes.position.count;
 if(XW_DEF.ceif)forceApply(WEAP[9]&&WEAP[9].mesh,'ceif');if(XW_DEF.diap)forceApply(WEAP[10]&&WEAP[10].mesh,'diap');W25.weapons=true;});

// ---------- 2) raios do sol sem clones ----------
if(godPass&&godPass.material){godPass.material.fragmentShader=`uniform sampler2D tDiffuse;uniform vec2 uSun;uniform float uStr;uniform float uAspect;varying vec2 vUv;
 float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){vec4 base=texture2D(tDiffuse,vUv);if(uStr<.001){gl_FragColor=base;return;}
  vec2 asp=vec2(uAspect,1.);vec2 d=vUv-uSun;float dl=length(d*asp);
  // só raios que nascem perto do disco do sol; amostras pontilhadas por pixel (sem cópias em degrau)
  const int N=40;vec2 st=d/float(N);float j=ign(gl_FragCoord.xy);vec2 uv=vUv-st*j;vec3 acc=vec3(0.);float dec=1.;
  for(int i=0;i<N;i++){uv-=st;vec3 s=texture2D(tDiffuse,uv).rgb;float near=1.-smoothstep(.04,.32,length((uv-uSun)*asp));acc+=s*smoothstep(1.4,3.,lum(s))*near*dec;dec*=.96;}
  vec3 col=base.rgb+acc/float(N)*uStr*vec3(1.,.8,.78)*2.6*(1.-smoothstep(.35,1.1,dl));
  float vis=0.;for(int i=0;i<5;i++){float a=float(i)*1.2566;vis+=smoothstep(1.4,2.8,lum(texture2D(tDiffuse,uSun+vec2(cos(a),sin(a))*.004).rgb));}vis*=.2*uStr;
  vec2 dv=d*asp;vec3 fl=vec3(1.,.78,.72)*(.03/(dl*9.+.05));
  fl+=vec3(1.,.55,.85)*pow(max(0.,1.-abs(dv.y)*70.),3.)*max(0.,1.-abs(dv.x)*1.1)*.5;
  gl_FragColor=vec4(col+fl*vis,base.a);}`;godPass.material.needsUpdate=true;W25.god=true;}

// ---------- 3) ARAUTO DO VAZIO ----------
const HU={uT:{value:0},uYaw:{value:0},uTalk:{value:0},uHH:{value:1},uHW:{value:1}};
function arautoBuild(){const M=window.ARAUTO_MODEL;if(!M||!HER.g||W25.her)return;W25.her=true;const g=HER.g,S=3.9/(2*M.hs[1]);
 if(HER.model&&HER.model.m&&HER.model.m.parent)HER.model.m.parent.remove(HER.model.m);
 g.children.forEach(c=>{if(c!==HER.lantern&&c!==HER.beam&&c!==HER.glyph)c.visible=false;});
 HU.uHH.value=M.hs[1]*S;HU.uHW.value=M.hs[0]*S;
 const mat=mpMaterial(M,{emissiveIntensity:1.35,envMapIntensity:1.1,side:THREE.DoubleSide});
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,HU);
  sh.vertexShader='uniform float uT,uYaw,uTalk,uHH,uHW;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float h=(position.y+uHH)/(2.*uHH),ax=abs(position.x)/uHW;
   float low=1.-smoothstep(.05,.62,h);
   float wv=sin(uT*1.4+position.y*1.7+position.x*1.3)*.5+sin(uT*2.3+position.y*3.1+position.z*2.)*.25;
   transformed.x+=wv*low*(.1+.25*ax)*uHH*.2;
   transformed.z+=cos(uT*1.1+position.y*1.5+position.x*2.)*low*(.08+.2*ax)*uHH*.18;
   float side=smoothstep(.4,.95,ax)*(1.-smoothstep(.72,.88,h));
   transformed.y+=sin(uT*2.+position.x*2.5+position.y)*side*uHH*.05;transformed.z+=sin(uT*1.7+position.x*3.)*side*uHH*.05;
   float hand=smoothstep(.3,.55,position.x/uHW)*smoothstep(.55,.66,h)*(1.-smoothstep(.86,.93,h));
   transformed.y+=(sin(uT*.9)*.05+uTalk*sin(uT*5.)*.03)*hand*uHH;transformed.z+=uTalk*hand*uHH*.06;
   float br=smoothstep(.42,.58,h)*(1.-smoothstep(.68,.74,h));transformed.xz*=1.+sin(uT*1.6)*.015*br;
   float hd=smoothstep(.69,.76,h)*(1.-smoothstep(.3,.45,ax));float c=cos(uYaw*hd),s=sin(uYaw*hd);transformed.xz=mat2(c,-s,s,c)*transformed.xz;}`);};
 mat.customProgramCacheKey=()=>'arauto25';
 const rig=new THREE.Group();g.add(rig);const parts={};
 M.parts.forEach(p=>{const geo=mpDecode(M,p,S);geo.computeBoundingBox();parts[p.name]=geo;});
 const bb=parts.body.boundingBox.clone();const y0=-bb.min.y-.15;rig.position.y=y0;
 const body=new THREE.Mesh(parts.body,mat);body.castShadow=true;rig.add(body);
 const piv=(geo,m)=>{const c=geo.boundingBox.getCenter(new V3());geo.translate(-c.x,-c.y,-c.z);const o=new THREE.Mesh(geo,m);o.position.copy(c);rig.add(o);return o;};
 const mat2=mpMaterial(M,{emissiveIntensity:1.8,side:THREE.DoubleSide});
 const halo=parts.halo?piv(parts.halo,mat2):null,ring=parts.ring?piv(parts.ring,mat2):null;
 if(ring){HER.lantern.position.copy(ring.position).add(tmpA.set(0,y0,0));HER.lanY=HER.lantern.position.y;}
 HER.lanM.visible=false;HER.lanCore.visible=false;HER.lanGlow.scale.setScalar(.5);
 const bodyBB=parts.body.boundingBox;HER.model={m:body,mat,orb:HER.lantern.position.clone(),n:1};body.position.y=0;
 // a caixa de diálogo mede a altura da cabeça por m.position.y + bb.max.y: aqui o rig já está deslocado
 body.position.y=0;rig.userData.y0=y0;
 W25.herRig={rig,body,halo,ring,mat,mat2,halo0:halo&&halo.position.clone(),ring0:ring&&ring.position.clone()};W25.herParts=parts;W25.HU=HU;W25.y0=y0;
 // retrato do diálogo com o modelo novo
 let tries=0;const go=()=>{const ok=[mat.map,mat.emissiveMap].every(t=>!t||(t.image&&t.image.complete&&t.image.naturalWidth));if(!ok&&++tries<60){setTimeout(go,150);return;}
  try{const gb=parts.body.clone();gb.translate(0,0,0);heraldPortrait(gb,mpMaterial(M,{emissiveIntensity:1.35,side:THREE.DoubleSide}),bodyBB);}catch(e){console.warn('retrato 25:',e);}};go();}
ready(()=>{let n=0;const iv=setInterval(()=>{if(HER.g||++n>100){clearInterval(iv);try{arautoBuild();}catch(e){console.warn('arauto 25:',e);}}},200);});
U_TICKS.push(function her25(dt){const R=W25.herRig;if(!R||!HER.g||!(HER.g.visible||(window.U17&&U17.her)))return;const t=HER.t||clock.elapsedTime;HU.uT.value=t;
 // cabeça acompanha o jogador além do giro do corpo (o corpo gira devagar)
 const p=HER.g.position,yawT=Math.atan2(P.pos.x-p.x,P.pos.z-p.z);HU.uYaw.value=lerp(HU.uYaw.value,clamp(wrapA(yawT-HER.g.rotation.y),-.8,.8),Math.min(1,dt*4));
 const talk=P.pos.distanceTo(p)<7?1:0;HU.uTalk.value=lerp(HU.uTalk.value,talk,Math.min(1,dt*3));
 R.rig.position.y=R.rig.userData.y0+Math.sin(t*1.1)*.06;R.rig.rotation.z=Math.sin(t*.7)*.03;R.rig.rotation.x=Math.sin(t*.5)*.02;
 const sm=HER.summonT>0?5:1;
 if(R.halo){R.halo.rotation.y+=dt*.5*sm;R.halo.rotation.z=Math.sin(t*.8)*.12;R.halo.position.y=R.halo0.y+Math.sin(t*1.6)*.06;}
 if(R.ring){R.ring.rotation.y+=dt*2.2*sm;R.ring.rotation.x+=dt*1.3*sm;R.ring.position.y=R.ring0.y+Math.sin(t*2.3)*.05;}
 R.mat.emissiveIntensity=HER.model?HER.model.mat.emissiveIntensity:1.3;R.mat2.emissiveIntensity=1.6+.5*Math.sin(t*2.4)+(HER.st==='READY_TO_SUMMON'?.8:0);
 // partículas: fiapos subindo da barra do manto, brilho na auréola, faíscas no anel da mão
 const w=tmpA,gy=HER.g.position.y;
 if(Math.random()<.5){HER.g.localToWorld(w.set(rnd(-1.2,1.2),rnd(.0,.8),rnd(-.5,.5)));emit(w.x,w.y,w.z,rnd(-.3,.3),rnd(.4,1.2),rnd(-.3,.3),Math.random()<.5?COL.purple:COL.blue,.22,rnd(1,1.8),-.3,.6);}
 if(R.halo&&Math.random()<.35){R.halo.getWorldPosition(w);const a=rnd(0,6.283);emit(w.x+Math.cos(a)*.6,w.y+rnd(-.1,.1),w.z+Math.sin(a)*.6,0,rnd(.2,.6),0,COL.gold,.16,.8,0,1);}
 if(R.ring&&Math.random()<.45){R.ring.getWorldPosition(w);emit(w.x+rnd(-.15,.15),w.y+rnd(-.15,.15),w.z+rnd(-.15,.15),rnd(-.6,.6),rnd(.3,1),rnd(-.6,.6),COL.pink,.14,.6,0,1);}});

// ---------- 4) APEIRON: cristal roxo ----------
let apGeo=null,apMat=null;
function apModel(B){const M=window.APEIRON_MODEL;if(!M||!B.mono||B.mono.userData.u25)return;B.mono.userData.u25=1;
 const S=36/(2*M.hs[1]);if(!apGeo){apGeo=mpDecode(M,M.parts[0],S);apGeo.computeBoundingSphere();apMat=mpMaterial(M,{emissiveIntensity:1.8,side:THREE.DoubleSide,envMapIntensity:1.3});}
 B.mono.children.forEach(c=>c.traverse(o=>o.layers.set(31)));   // peças antigas: ficam (colisão/estados), mas não são desenhadas
 const m=new THREE.Mesh(apGeo,apMat);m.castShadow=true;B.mono.add(m);const gl=glowSprite(C(1.4,.4,2.4),26);gl.material.opacity=.35;B.mono.add(gl);
 const obs=B.mats&&B.mats[0],an=B.anim;
 B.anim=function(dt,b){const r=an.apply(this,arguments);if(obs)apMat.emissiveIntensity=1.8*clamp(obs.emissiveIntensity/2.2,.05,2.2);
  if(B.g.visible&&Math.random()<.6){const c=B.mono.position,a=rnd(0,6.283),y=rnd(-16,16),R=rnd(4,8);emit(c.x+Math.cos(a)*R,c.y+y,c.z+Math.sin(a)*R,-Math.sin(a)*2,rnd(-.5,.5),Math.cos(a)*2,Math.random()<.6?C(1.8,.4,3):C(2.6,.6,2),.5,1.1,0,.6);}
  return r;};}
ready(()=>{const mk=MAKERS[2];MAKERS[2]=function(){const B=mk.apply(this,arguments);try{apModel(B);}catch(e){console.warn('apeiron 25:',e);}return B;};
 if(G.boss&&G.boss.id==='apeiron')apModel(G.boss);W25.ap=true;});

// ---------- 5) partículas extras ----------
{let hitCd=0;const hb=hitBoss;hitBoss=function(B,base,at,o){const r=hb.apply(this,arguments);
  if(at&&base>0&&hitCd<=0&&!CN.ff){hitCd=.045;const f=tmpB.subVectors(at,P.pos).normalize(),col=(WEAP[P.weapon]&&WEAP[P.weapon].col&&WEAP[P.weapon].col.isColor&&WEAP[P.weapon].col)||COL.white;
   for(let k=0;k<10;k++){const v=tmpC.copy(f).multiplyScalar(rnd(8,18)).add(tmpD.set(rnd(-6,6),rnd(-2,8),rnd(-6,6)));emit(at.x,at.y,at.z,v.x,v.y,v.z,k%3?col:COL.white,.16,rnd(.25,.5),14,2);}
   if(window.flare23)flare23(at,col,3.2,.12);}
  return r;};
 U_TICKS.push(dt=>{hitCd-=dt;});}
let wasG=true,vyPrev=0,stepT=0,ffT=0;
U_TICKS.push(function fx25(dt){if(P.dead||voidMode)return;const t=clock.elapsedTime,b=P.pos;
 // pouso pesado: anel de poeira + faíscas
 if(P.onGround&&!wasG&&vyPrev<-14){const n=Math.min(22,-vyPrev*.6|0);for(let k=0;k<n;k++){const a=k/n*6.283;smoke(b.x+Math.cos(a)*.6,b.y+.15,b.z+Math.sin(a)*.6,Math.cos(a)*5,rnd(.3,1),Math.sin(a)*5,C(.18,.12,.28),rnd(.8,1.4),rnd(.6,1));}burst(tmpA.set(b.x,b.y+.2,b.z),COL.purple,12,7,.45,.4,14);}
 wasG=P.onGround;vyPrev=P.vel.y;
 // poeira dos passos
 const hs=Math.hypot(P.vel.x,P.vel.z);if(P.onGround&&!P.flying&&hs>9){stepT-=dt*hs/12;if(stepT<=0){stepT=.32;smoke(b.x+rnd(-.2,.2),b.y+.1,b.z+rnd(-.2,.2),-P.vel.x*.05,rnd(.3,.8),-P.vel.z*.05,C(.14,.1,.22),rnd(.45,.8),rnd(.5,.8));}}
 // vaga-lumes cósmicos à volta do jogador (fora de combate)
 ffT-=dt;if(ffT<=0&&!(G.boss&&G.boss.active)){ffT=.12;const a=rnd(0,6.283),R=rnd(3,12);emit(b.x+Math.cos(a)*R,b.y+rnd(.3,4),b.z+Math.sin(a)*R,rnd(-.3,.3),rnd(.05,.3),rnd(-.3,.3),Math.random()<.5?C(.5,1.6,2.2):C(1.6,.6,2.2),rnd(.08,.14),rnd(2.5,4),-.02,.3);}
 // aura dos chefes
 const B=G.boss;if(B&&B.active&&B.focus&&Math.random()<.7){const c=B.focus(tmpA),a=rnd(0,6.283),R=rnd(2,6),cc=BPAL.on&&BPALS[BPAL.on]?C(BPALS[BPAL.on][0].r,BPALS[BPAL.on][0].g,BPALS[BPAL.on][0].b):COL.purple;emit(c.x+Math.cos(a)*R,c.y+rnd(-3,3),c.z+Math.sin(a)*R,-Math.cos(a)*2,rnd(1,3),-Math.sin(a)*2,cc,.4,1,0,.8);}});
window.U25=true;
}
