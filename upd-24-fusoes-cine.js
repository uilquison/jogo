'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 24 — FUSÕES CINEMATOGRÁFICAS
//  · Perfuradora, Ceifadora e Diapasão: as duas armas de origem sobem, orbitam presas por arcos de energia,
//    colapsam numa esfera de luz e a arma nova nasce em câmera lenta antes de voar para a mão do jogador (~7 s).
//  · ETERNIDADE: cutscene própria (~15 s) — o firmamento se cala, as três fusões formam um triângulo, o céu
//    despeja uma coluna de luz, tudo colapsa numa singularidade e a Eternidade nasce do clarão.
//  Pode pular com a tecla de pular cutscene; o estado da fusão é aplicado do mesmo jeito.
// =====================================================================
{
const FX=[];   // objetos temporários desta cutscene
const addT=o=>{scene.add(o);FX.push(o);return o;};
function cleanup(){FX.forEach(o=>{if(o.parent)o.parent.remove(o);o.traverse&&o.traverse(c=>{if(c.geometry&&c.userData.own24)c.geometry.dispose();});});FX.length=0;$('u24dark').style.opacity=0;}
document.body.appendChild(Object.assign(document.createElement('div'),{id:'u24dark',style:'position:fixed;inset:0;z-index:38;pointer-events:none;opacity:0;transition:opacity .9s;background:radial-gradient(ellipse at 50% 55%,rgba(20,0,40,.15) 25%,rgba(4,0,12,.82) 100%)'}));
const dark=v=>{$('u24dark').style.opacity=v;};
function wClone(i,s){const src=WEAP[i]&&WEAP[i].mesh;const g=new THREE.Group();if(src){const c=src.clone(true);c.visible=true;c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.setScalar(1);c.traverse(o=>{if(o.userData&&o.userData.xw===undefined)o.frustumCulled=false;});g.add(c);}g.scale.setScalar(s||1.4);return addT(g);}
function arc(col){const N=14,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
 const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:col.clone().multiplyScalar(.9),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));l.frustumCulled=false;l.userData.own24=1;addT(l);
 l.set=(a,b,jit)=>{const p=g.attributes.position;for(let i=0;i<N;i++){const f=i/(N-1),j=Math.sin(f*Math.PI)*jit;p.setXYZ(i,lerp(a.x,b.x,f)+rnd(-j,j),lerp(a.y,b.y,f)+rnd(-j,j),lerp(a.z,b.z,f)+rnd(-j,j));}p.needsUpdate=true;};return l;}
function orb(col,r){const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:col}));m.scale.setScalar(r||.01);m.userData.own24=1;addT(m);
 const g=glowSprite(col,1);m.add(g);g.scale.setScalar(4);return m;}
const ease=k=>k*k*(3-2*k);
function stream(a,b,col,n){for(let k=0;k<n;k++){const f=Math.random();const p=tmpA.copy(a).lerp(b,f);emit(p.x+rnd(-.2,.2),p.y+rnd(-.2,.2),p.z+rnd(-.2,.2),(b.x-a.x)*.6,(b.y-a.y)*.6,(b.z-a.z)*.6,col,.28,.35,0,1);}}
function handPos(){const v=new V3();(arms&&arms[1]&&arms[1].el?arms[1].el:player).getWorldPosition(v);return v;}
function center(){const vp=new V3();VEX.g.getWorldPosition(vp);const d=tmpA.copy(P.pos).sub(vp);d.y=0;const L=d.length()||1;d.multiplyScalar(1/L);
 return {c:vp.clone().addScaledVector(d,Math.min(L*.5,3.2)).add(new V3(0,3.4,0)),side:new V3(-d.z,0,d.x),fw:d.clone()};}

// ---------- fusão comum ----------
function fuseCine(F,apply){ufClose&&ufClose();const {c,side,fw}=center();const col=F.col,ia=F.need[0],ib=F.need[1];
 const A=wClone(ia),B=wClone(ib);const pa=P.pos.clone().add(new V3(0,1.4,0));A.position.copy(pa);B.position.copy(pa);
 const ar=arc(col),ar2=arc(COL.white);const core=orb(col,.01);let neo=null,applied=false;const ca=WEAP[ia].col||COL.purple,cb=WEAP[ib].col||COL.cyan;
 P.facing=Math.atan2(c.x-P.pos.x,c.z-P.pos.z);player.rotation.y=P.facing;P.headLook=c.clone();
 const shots=[
  {d:1.6,fov:50,on(){sfx('whoosh',.6);tone('sine',110,220,1.6,.12,AU.rev);dark(.45);},
   upd(dt,t,k){const e=ease(k);A.position.lerpVectors(pa,tmpA.copy(c).addScaledVector(side,2.2),e);B.position.lerpVectors(pa,tmpB.copy(c).addScaledVector(side,-2.2),e);
    A.rotation.set(0,t*3,Math.PI/2*e);B.rotation.set(0,-t*3,-Math.PI/2*e);stream(pa,A.position,ca,2);stream(pa,B.position,cb,2);},
   cam(k,t,O,L){L.copy(c).lerp(P.pos,.35);L.y-=.6;O.copy(P.pos).addScaledVector(fw,-5.5).addScaledVector(side,2.6+k);O.y+=1.2;}},
  {d:2.2,fov:k=>48-k*12,on(){sfx('portal',.7);tone('sawtooth',80,300,2.2,.05,AU.rev);},
   upd(dt,t,k){const R=2.2*(1-ease(k)*.82),a=t*(4+k*14);A.position.set(c.x+Math.cos(a)*R,c.y+Math.sin(a*2)*.25,c.z+Math.sin(a)*R);B.position.set(c.x-Math.cos(a)*R,c.y-Math.sin(a*2)*.25,c.z-Math.sin(a)*R);
    A.rotation.y+=dt*9;B.rotation.y-=dt*9;A.rotation.z+=dt*4;B.rotation.z-=dt*4;ar.set(A.position,B.position,.35+k*.5);ar2.set(A.position,B.position,.15);ar.visible=ar2.visible=Math.random()<.85;
    for(const W of [A,B]){emit(W.position.x,W.position.y,W.position.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),W===A?ca:cb,.5,.7,0,2);}
    if(Math.random()<.5){const d=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),Rr=rnd(6,12);emit(c.x+d.x*Rr,c.y+d.y*Rr,c.z+d.z*Rr,-d.x*Rr*1.6,-d.y*Rr*1.6,-d.z*Rr*1.6,col,.4,.6);}},
   cam(k,t,O,L){const a=t*1.1+.6,R=7.5-k*2.5;L.copy(c);O.set(c.x+Math.cos(a)*R,c.y+.8+k*1.5,c.z+Math.sin(a)*R);},roll:k=>Math.sin(k*3)*.06},
  {d:.9,fov:k=>36-k*6,on(){dfImplode(c,col,9,.9,10);sfx('drone');tone('sine',220,880,.9,.12,AU.rev);},
   upd(dt,t,k){const s=1.4*(1-ease(k));A.scale.setScalar(Math.max(.01,s));B.scale.setScalar(Math.max(.01,s));A.position.lerp(c,k);B.position.lerp(c,k);A.rotation.y+=dt*20;B.rotation.y-=dt*20;
    core.scale.setScalar(.05+ease(k)*.9);ar.set(A.position,B.position,.6);},
   cam(k,t,O,L){L.copy(c);O.copy(c).addScaledVector(fw,4.2-k*1.4).add(tmpA.set(0,.4,0)).addScaledVector(side,.8);}},
  {d:2.2,ts:.45,fov:k=>40+k*8,on(){A.visible=B.visible=ar.visible=ar2.visible=false;core.visible=false;if(!applied){applied=true;apply();}
    flash(.9,.8);uImpact(.12,F.hex);shake=1.2;sfx('boom',.9);sfx('stinger');burst(c,col,140,20,1.1,1.3);burst(c,COL.white,60,26,.7,.8);
    neo=wClone(F.i,.1);neo.position.copy(c);window.flare23&&flare23(c,col,30,.5);},
   upd(dt,t,k){neo.scale.setScalar(.1+ease(Math.min(1,k*2.2))*1.5);neo.rotation.y+=dt*(9-k*6);neo.position.y=c.y+Math.sin(t*3)*.15;
    if(Math.random()<.8){const a=rnd(0,6.283);emit(c.x+Math.cos(a)*1.4,c.y+rnd(-1,1),c.z+Math.sin(a)*1.4,-Math.sin(a)*4,rnd(.5,2),Math.cos(a)*4,Math.random()<.5?col:COL.gold,.3,.8,0,1);}},
   cam(k,t,O,L){const a=-1.2+k*1.4;L.copy(c);O.set(c.x+Math.cos(a)*3.6,c.y-1.2+k*.8,c.z+Math.sin(a)*3.6);}},
  {d:1.5,fov:55,on(){dark(0);cineCard('FUSÃO',F.name,F.catName||'');sfx('chime');},
   upd(dt,t,k){const h=handPos(),e=ease(k);neo.position.lerpVectors(c,h,e);neo.scale.setScalar(1.5-e*.6);neo.rotation.y+=dt*6*(1-k);if(k>.9)neo.visible=false;stream(c,neo.position,col,1);},
   cam(k,t,O,L){L.copy(P.pos).add(tmpA.set(0,1.5,0));O.copy(P.pos).addScaledVector(fw,-4.2).addScaledVector(side,-2).add(tmpB.set(0,2.1-k*.4,0));}}];
 playCine({skip:true,bars:true,clear:false,blendIn:.4,blendOut:.5,shots,onEnd(){if(!applied){applied=true;apply();}cleanup();cineCard(null);P.headLook=null;}});}

// ---------- ETERNIDADE ----------
function eterCine(F,apply){ufClose&&ufClose();const {c,side,fw}=center();const hi=c.clone().add(new V3(0,1.5,0));
 const W=[8,9,10].map(i=>wClone(i,1.3)),cols=[8,9,10].map(i=>WEAP[i].col||COL.purple),gold=COL.gold,pink=COL.pink;
 const arcs=[arc(cols[0]),arc(cols[1]),arc(cols[2])],beams=[arc(COL.white),arc(COL.white),arc(COL.white)];
 const sing=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),new THREE.MeshBasicMaterial({color:0x000000}));sing.scale.setScalar(.01);sing.userData.own24=1;addT(sing);sing.position.copy(hi);
 const halo=glowSprite(C(1.1,.3,1.2),1);halo.position.copy(hi);addT(halo);halo.scale.setScalar(.01);
 const col=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,240,24,1,true),new THREE.MeshBasicMaterial({color:C(1.1,.6,1.7),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 col.position.set(hi.x,hi.y+120,hi.z);col.userData.own24=1;addT(col);
 let neo=null,applied=false;const p0=P.pos.clone().add(new V3(0,1.4,0));
 P.facing=Math.atan2(c.x-P.pos.x,c.z-P.pos.z);player.rotation.y=P.facing;P.headLook=hi.clone();
 const tri=(a,R,y)=>W.forEach((w,i)=>{const b=a+i*2.094;w.position.set(hi.x+Math.cos(b)*R,hi.y+(y||0)+Math.sin(a*2+i)*.2,hi.z+Math.sin(b)*R);});
 const shots=[
  {d:2.4,fov:58,on(){dark(.7);sfx('drone');for(let k=0;k<3;k++)tone('sine',55*(k+1),55*(k+1),2.4,.06,AU.rev);cineSub('VEXIS','As três receitas... estão pedindo para virar uma só.');},
   upd(dt,t,k){const e=ease(k);W.forEach((w,i)=>{const b=i*2.094+t*.6;const to=tmpA.set(hi.x+Math.cos(b)*4,hi.y+Math.sin(t+i)*.2,hi.z+Math.sin(b)*4);w.position.lerpVectors(p0,to,e);w.rotation.set(0,t*2+i,Math.PI/2*e);stream(p0,w.position,cols[i],1);});},
   cam(k,t,O,L){L.copy(hi).lerp(P.pos,.45);O.copy(P.pos).addScaledVector(fw,-3.6).addScaledVector(side,1.5);O.y=P.pos.y+1.1;}},                 // câmera baixa, de baixo para cima
  {d:2.8,fov:k=>50-k*6,on(){sfx('portal');tone('sawtooth',60,180,2.8,.05,AU.rev);cineSub(null);},
   upd(dt,t,k){const a=t*(1.4+k*3);tri(a,4,0);W.forEach((w,i)=>{w.rotation.y+=dt*6;arcs[i].set(w.position,W[(i+1)%3].position,.25+k*.4);beams[i].set(w.position,hi,.08+k*.2);
     emit(w.position.x,w.position.y,w.position.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),cols[i],.45,.6,0,2);});
    for(let n=0;n<4;n++){const d=v3(rnd(-1,1),rnd(-.3,1),rnd(-1,1)).normalize(),R=rnd(30,60);emit(hi.x+d.x*R,hi.y+d.y*R,hi.z+d.z*R,-d.x*R*.9,-d.y*R*.9,-d.z*R*.9,Math.random()<.5?gold:pink,.6,1.1,0,0);}  // estrelas sugadas
    halo.scale.setScalar(1.5+k*2.5);},
   cam(k,t,O,L){const a=t*.7+.3,R=13-k*3;L.copy(hi);O.set(hi.x+Math.cos(a)*R,hi.y+6-k*2,hi.z+Math.sin(a)*R);}},
  {d:2.4,fov:k=>44-k*8,on(){sfx('heavy');col.material.opacity=0;cineSub('VEXIS','Não é erro de síntese. É o firmamento lembrando o próprio nome.');},
   upd(dt,t,k){col.material.opacity=Math.min(.2,k*.8)*(1-ease(Math.max(0,k-.7)/.3));col.scale.set(1+k*.6,1,1+k*.6);const R=4*(1-ease(k)*.85),a=t*(5+k*16);tri(a,R,(1-k)*.5);
    halo.scale.setScalar(4*(1-k)+.5);W.forEach((w,i)=>{w.rotation.y+=dt*12;w.rotation.z+=dt*5;arcs[i].set(w.position,W[(i+1)%3].position,.6);beams[i].set(w.position,hi,.4);});
    for(let n=0;n<2;n++){emit(hi.x+rnd(-1.4,1.4),hi.y+rnd(10,40),hi.z+rnd(-1.4,1.4),0,-rnd(30,55),0,n?gold:pink,.3,.7,0,0);}
    if(Math.random()<.4){const a=rnd(0,6.283);burst(v3(P.pos.x+Math.cos(a)*rnd(3,9),P.pos.y+.2,P.pos.z+Math.sin(a)*rnd(3,9)),COL.purple,8,6,.6,.5,10);} // o chão treme e lasca
    shake=Math.max(shake,.25+k*.4);},
   cam(k,t,O,L){L.copy(hi);O.copy(hi).addScaledVector(fw,5.5-k*2.2).addScaledVector(side,Math.sin(t)*1.2);O.y=hi.y-.8+k*.6;},roll:k=>k*.12},
  {d:1.3,ts:.35,fov:30,on(){W.forEach(w=>w.visible=false);arcs.concat(beams).forEach(a=>a.visible=false);col.visible=false;sfx('glitch');tone('sine',880,55,1.3,.15,AU.rev);cineSub(null);dark(.92);},
   upd(dt,t,k){sing.scale.setScalar(.3+ease(k)*1.1);halo.scale.setScalar(5-k*2.5);halo.material.color.setRGB(1.3,.3+k*.4,1.4);
    for(let n=0;n<10;n++){const d=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),R=rnd(3,7);emit(hi.x+d.x*R,hi.y+d.y*R,hi.z+d.z*R,-d.x*R*2.5,-d.y*R*2.5,-d.z*R*2.5,n%2?pink:gold,.35,.4,0,0);}},
   cam(k,t,O,L){L.copy(hi);O.copy(hi).addScaledVector(fw,3.4-k*.6).add(tmpA.set(0,.3,0));}},
  {d:2.6,ts:.5,fov:k=>42+k*10,on(){sing.visible=false;if(!applied){applied=true;apply();}flash(1,1.2);uImpact(.18,'#f0abfc');shake=1.8;dark(0);sfx('boom',1);sfx('stinger');
     [gold,pink,COL.cyan,COL.purple].forEach((cc,i)=>burst(hi,cc,80,16+i*5,1.3,1.1));window.flare23&&flare23(hi,C(2.6,1.4,2.8),60,.8);
     neo=wClone(11,.1);neo.position.copy(hi);for(let k=0;k<120;k++){const a=k/120*6.283;emit(hi.x,P.pos.y+.3,hi.z,Math.cos(a)*34,.5,Math.sin(a)*34,k%2?gold:pink,.5,1,0,1.6);}
     cineCard('ETERNIDADE','A Convergência do Firmamento','Todas as fusões em uma só lâmina');},
   upd(dt,t,k){neo.scale.setScalar(.1+ease(Math.min(1,k*1.8))*2.4-ease(Math.max(0,k-.6)/.4)*.6);neo.rotation.y+=dt*(10-k*7);halo.scale.setScalar(Math.max(.01,6*(1-k)));
    if(Math.random()<.9){const a=rnd(0,6.283),R=rnd(1.5,3);emit(hi.x+Math.cos(a)*R,hi.y+rnd(-2,2),hi.z+Math.sin(a)*R,-Math.sin(a)*6,rnd(1,3),Math.cos(a)*6,Math.random()<.5?gold:pink,.35,1,0,1);}},
   cam(k,t,O,L){const a=-2.1+k*1.9,R=6-k*1.5;L.copy(hi);O.set(hi.x+Math.cos(a)*R,hi.y-2.2+k*1.6,hi.z+Math.sin(a)*R);}},
  {d:2.2,fov:52,on(){cineSub('VEXIS','Erro de síntese... não. É o fim de todas as receitas.');sfx('chime');},
   upd(dt,t,k){const h=handPos(),e=ease(k);neo.position.lerpVectors(hi,h,e);neo.scale.setScalar(1.8-e*.9);neo.rotation.y+=dt*5*(1-k);if(k>.92)neo.visible=false;stream(hi,neo.position,gold,2);
    if(k>.92&&!this._b){this._b=1;burst(h,gold,60,10,.8,.9);shockRing&&shockRing(P.pos.clone(),16,30,0,C(2.6,1.4,2.8));}},
   cam(k,t,O,L){L.copy(P.pos).add(tmpA.set(0,1.6,0));O.copy(P.pos).addScaledVector(fw,-3.8).addScaledVector(side,-1.6);O.y=P.pos.y+.6;}}];   // herói em contra-plongée
 playCine({skip:true,bars:true,clear:false,blendIn:.5,blendOut:.6,shots,onEnd(){if(!applied){applied=true;apply();}cleanup();cineCard(null);cineSub(null);P.headLook=null;}});}

// ---------- gancho ----------
{const uf=uFuse;uFuse=function(F){if(!F||U_OWN(F.k)||!uFuseOk(F)||CN.on||P.dead)return uf.apply(this,arguments);
  const self=this,go=()=>{const rf=ringFx;ringFx=function(){};try{uf.call(self,F);}finally{ringFx=rf;}};
  try{(F.k==='eter'?eterCine:fuseCine)(F,go);}catch(e){console.warn('fusão 24:',e);cleanup();if(!U_OWN(F.k))go();}};}
window.U24=true;
}
