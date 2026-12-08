'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 38 — morte do Null Avatar, corrida reta e moldura nova das barras do jogador
//  · NULL AVATAR — Exceção Fatal (0x00000000), 5,8 s: hit-stop monocromático com aberração (HP: NULL) →
//    desrenderização em wireframe de baixo para cima a 8 fps → esfera de vazio que suga tudo (FOV +8, rasgos) →
//    desligamento CRT (linha → 1 pixel) → onda invertida que limpa a arena + Cicatriz de Nulo (2,5 s).
//  · CORRIDA: o clipe Mixamo "Run" tem o quadril ~32° e os ombros ~48° girados para um lado (a passada é reta);
//    o corpo corria de lado. A guinada média é tirada do quadril e do tronco; pernas e braços mantêm a direção.
//  · BARRAS: moldura em compartimentos com gemas (Vida rubi, Voo ciano, Raiva, Adrenalina e Dash), fluxo de
//    plasma, ponta brilhante, rastro de dano, cura com faíscas, batimento abaixo de 25%, voo violeta no dreno
//    da Singularidade e arco-íris no Faseamento, brasas e pulso na Raiva, runas elétricas na Adrenalina,
//    cristais do Dash que enchem de baixo para cima e piscam em hexágono dourado ao completar.
// =====================================================================
{
// =====================================================================
//  1) MORTE DO NULL AVATAR
// =====================================================================
const NX={W:null,Wsk:null};
function nxWireMats(){if(NX.W)return;NX.W=new THREE.MeshBasicMaterial({color:0xcffafe,wireframe:true,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
 NX.Wsk=NX.W.clone();NX.Wsk.skinning=true;}
const nxCodeTex=canvasTex(128,256,(x,w,h)=>{x.fillStyle='rgba(0,0,0,0)';x.fillRect(0,0,w,h);x.font='bold 11px monospace';
 const ch='0123456789ABCDEF#!?%&/\\<>_';for(let y=8;y<h;y+=11)for(let i=0;i<10;i++){if(Math.random()<.3)continue;x.fillStyle=Math.random()<.2?'#f0abfc':Math.random()<.5?'#e0f2fe':'#67e8f9';x.globalAlpha=.4+Math.random()*.6;x.fillText(ch[Math.random()*ch.length|0],2+i*12+(Math.random()*3|0),y);}
 x.globalAlpha=1;const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(w/2-3,0,6,h);});
DEATH.null=B=>{let T=0,st=0,box=null,size=8,list=null,scan=null,orb=null,rim=null,line=null,lineG=null,hpI=0,tear=0;
 const saved=[],s0=B.g.scale.clone(),p0=B.g.position.clone(),once={},ev=(t,fn)=>{if(T>=t&&!once[t]){once[t]=1;fn();}};
 const F=o=>B.focus(o||new V3());
 const prep=()=>{nxWireMats();box=new THREE.Box3().setFromObject(B.g);const c=F();
  if(box.isEmpty()||!isFinite(box.min.y)||box.max.y-box.min.y>120)box.setFromCenterAndSize(c,v3(10,16,10));size=Math.max(4,box.max.y-box.min.y);
  list=[];B.g.traverse(o=>{if(o.isMesh&&o.material&&o.visible){let y=c.y;try{const b=new THREE.Box3().setFromObject(o);if(!b.isEmpty()&&isFinite(b.min.y))y=(b.min.y+b.max.y)/2;}catch(e){}list.push({o,y});}});};
 const wire=o=>{if(o.userData.nxW)return;o.userData.nxW=1;saved.push([o,o.material]);o.material=o.isSkinnedMesh?NX.Wsk:NX.W;};
 const kill=m=>{if(!m)return;scene.remove(m);m.traverse(q=>{if(q.geometry)q.geometry.dispose();if(q.material&&q.material!==NX.W&&q.material!==NX.Wsk)q.material.dispose();});};
 const tick=dt=>{T+=dt;
  // 1) Exceção de Ponteiro Nulo: hit-stop, monocromático com aberração ciano/magenta, HP pisca e trava em NULL
  ev(.01,()=>{prep();hitStop=Math.max(hitStop,.35);setMusic(null);noise(.18,.55,'highpass',3200);tone('square',2600,180,.14,.22);tone('sawtooth',90,40,.3,.2);});
  if(T<.8){$('game').style.filter=(Math.sin(T*46)>0?'invert(1) ':'')+'grayscale(1) contrast(6) drop-shadow(3px 0 0 #00ffff) drop-shadow(-3px 0 0 #ff00ff)';
   const tx=['HP: 0','HP: -1','HP: NaN','HP: 0','HP: NaN','HP: -1'];const i=Math.floor(T/.09);if(T<.55&&i!==hpI){hpI=i;cineNarr(tx[i%tx.length],true);}else if(T>=.55&&hpI!==-1){hpI=-1;cineNarr('HP: NULL',true);}}
  ev(.8,()=>{$('game').style.filter='none';tone('sawtooth',260,38,1.4,.14);});
  // 2) desrenderização: varredura de baixo para cima troca a armadura por wireframe; o chefe engasga a 8 fps
  if(T>=.8&&T<2.2&&list){const k=(T-.8)/1.4,ly=lerp(box.min.y-.2,box.max.y+.4,k);for(const q of list)if(q.y<ly)wire(q.o);
   if(!scan){const g=new THREE.RingGeometry(.2,1,48);g.rotateX(-Math.PI/2);scan=new THREE.Mesh(g,addMat(C(2.2,3,3.2),.85));scan.material.side=THREE.DoubleSide;scene.add(scan);}
   const c=F();scan.position.set(c.x,ly,c.z);scan.scale.setScalar(size*.75*(1+.06*Math.sin(T*60)));scan.material.opacity=.55+.4*Math.random();
   st+=dt;if(st>=.125){st=0;const j=size*.012;B.g.position.copy(p0).add(v3(rnd(-j,j),rnd(-j,j)*.5,rnd(-j,j)));noise(.06,.22,'bandpass',rnd(500,1800));
    dfDebris(v3(rnd(box.min.x,box.max.x),rnd(box.min.y,ly),rnd(box.min.z,box.max.z)),4,C(1.6,3,3.2),{geo:'box',speed:3,grav:-4,s0:.12,s1:.4,life:2.6});
    if(Math.random()<.5)emit(c.x+rnd(-size*.3,size*.3),ly,c.z+rnd(-size*.3,size*.3),0,rnd(2,5),0,Math.random()<.5?COL.cyan:COL.white,.4,1);}}
  // 3) Singularidade de Vazio: o peito abre uma esfera preta que suga tudo em espiral (rasgos na tela)
  ev(2.2,()=>{kill(scan);scan=null;B.g.position.copy(p0);if(list)list.forEach(q=>wire(q.o));const c=F();orb=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),new THREE.MeshBasicMaterial({color:0x000000,fog:false}));
   rim=new THREE.Mesh(new THREE.SphereGeometry(1.07,28,20),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.BackSide,transparent:true,opacity:.95,fog:false}));orb.add(rim);orb.position.copy(c);orb.scale.setScalar(.01);scene.add(orb);
   dfImplode(c,COL.white,size*2.4,1.5,14);dfImplode(c,COL.cyan,size*1.6,1.5,8);const h=dfDebris(c,30,C(1.6,3,3.2),{geo:'box',speed:18,grav:0,s0:.15,s1:.5,life:1.7,spread:size*.6});h.pull=true;
   tone('sine',70,520,1.55,.3,AU.rev);noise(1.55,.32,'lowpass',180,4200);});
  if(T>2.2&&T<3.8&&orb){const k=(T-2.2)/1.6,c=F(),R=size*.32*(k<.55?easeO(k/.55):1-easeI((k-.55)/.45));orb.position.copy(c);orb.scale.setScalar(Math.max(.01,R));
   B.g.scale.copy(s0).multiplyScalar(1-k*.35);shake=Math.max(shake,.2+k*.4);
   for(let n=0;n<4;n++){const a=rnd(0,6.283),r=rnd(size*.6,size*1.6);emit(c.x+Math.cos(a)*r,c.y+rnd(-size*.4,size*.4),c.z+Math.sin(a)*r,-Math.cos(a)*r*2.2-Math.sin(a)*r,0,-Math.sin(a)*r*2.2+Math.cos(a)*r,Math.random()<.5?COL.white:COL.cyan,.35,.5);}
   tear-=dt;if(tear<=0){tear=rnd(.18,.32);const g=$('game');g.style.transform=`translate(${rnd(-14,14)}px,0) skewX(${rnd(-3,3)}deg)`;setTimeout(()=>{g.style.transform='none';},45);}}
  ev(3.8,()=>{kill(orb);orb=rim=null;$('game').style.transform='none';});
  // 4) Colapso CRT: esmaga numa linha branca (0,4 s) e a linha encolhe até 1 pixel (0,6 s)
  if(T>=3.8&&T<4.2){const k=easeI((T-3.8)/.4);B.g.scale.set(s0.x*.65*(1+k*.5),s0.y*.65*Math.max(.02,1-k),s0.z*.65*(1+k*.5));}
  ev(4.2,()=>{B.g.visible=false;const c=F();lineG=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));lineG.add(m,glowSprite(C(3,3,3.2),3));
   lineG.position.copy(c);lineG.lookAt(camera.position.x,c.y,camera.position.z);scene.add(lineG);line=m;});
  if(T>=4.2&&T<4.8&&line){const k=easeIO((T-4.2)/.6);line.scale.set(.06,.06,Math.max(.06,size*1.1*(1-k)));line.rotation.y=Math.PI/2;}
  // 5) clique seco no ponto de 1 pixel → Apagamento Absoluto: onda invertida que limpa a arena + Cicatriz de Nulo
  ev(4.8,()=>{tone('square',3600,3600,.035,.3);noise(.03,.4,'highpass',6000);const c=F();kill(lineG);lineG=line=null;clearBullets();dfNova(c,C(3,3,3.2),.3,size*6,.9,.9);ringFx(c.clone(),C(3,3,3.2),size*7,.9,false);ringFx(c.clone(),COL.cyan,size*4,.7,true);
   flash(1,.9);shake=1.6;tone('sine',35,32,2.8,.55,AU.rev);
   const sc=new THREE.Mesh(new THREE.PlaneGeometry(size*.18,size*1.2),new THREE.MeshBasicMaterial({map:nxCodeTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
   sc.position.copy(c);scene.add(sc);let t=0;addFx({update(dt){t+=dt;sc.lookAt(camera.position.x,sc.position.y,camera.position.z);const k=t/2.5;sc.scale.set(Math.max(.01,(1-easeI(k))*(1+.15*Math.sin(t*40))),1-k*.3,1);
    sc.material.opacity=Math.random()<.08?.3:.95*(1-smooth(.75,1,k));if(Math.random()<.4)emit(sc.position.x,sc.position.y+rnd(-size*.5,size*.5),sc.position.z,rnd(-1,1),rnd(-.5,.5),rnd(-1,1),COL.pink,.3,.6);
    if(k>=1){scene.remove(sc);sc.geometry.dispose();sc.material.dispose();return false;}return true;}});});};
 const front=(k,t,O,L)=>{F(L);const d=tmpA.subVectors(P.pos,L).setY(0);if(d.lengthSq()<1)d.set(0,0,1);d.normalize();O.copy(L).addScaledVector(d,size*2.4+6).add(tmpB.set(0,size*.15,0));};
 return {col:C(2.6,2.6,3),shots:[
  {d:.8,fov:36,upd:tick,cam:(k,t,O,L)=>B.detail(k,t,O,L)},
  {d:1.4,fov:44,upd:tick,cam:dfOrbit(B,24,3,.2,.7)},
  {d:1.6,fov:k=>50+8*easeO(k),upd:tick,cam:dfOrbit(B,28,4,.7,1.1)},
  {d:1,fov:46,upd:tick,cam:front},
  {d:1,fov:k=>48+12*easeO(k),upd:tick,cam:dfOrbit(B,42,8,1.1,1.25),off(){cineNarr(null);}}],
  end(){$('game').style.filter='none';$('game').style.transform='none';cineNarr(null);saved.forEach(([o,m])=>{o.material=m;delete o.userData.nxW;});saved.length=0;
   B.g.scale.copy(s0);B.g.position.copy(p0);kill(scan);kill(orb);kill(lineG);scan=orb=lineG=line=null;}};};

// =====================================================================
//  2) CORRIDA RETA (mxBuild com a guinada média do quadril e do tronco removida no clipe "run")
// =====================================================================
mxBuild=function(){const A=window.PLAYER_ANIMS;if(!A)return null;const V=a=>new V3(a[0],a[1],a[2]),m=new THREE.Matrix4(),up=new V3(0,1,0);
 const basis=(side,upv)=>{const X=side.normalize(),Y=upv.addScaledVector(X,-upv.dot(X)).normalize(),Z=new V3().crossVectors(X,Y);return new THREE.Quaternion().setFromRotationMatrix(m.makeBasis(X,Y,Z));};
 const rBodyI=basis(legs[1].hip.position.clone().sub(legs[0].hip.position),up.clone()).invert();
 const rTorsoI=basis(arms[0].sh.position.clone().sub(arms[1].sh.position),head.position.clone()).invert();
 const rSh=arms.map(a=>a.el.position.clone().normalize()),rEl=arms.map(a=>a.hand.position.clone().normalize());
 const rHip=legs.map(l=>l.knee.position.clone().normalize()),rKn=new V3(0,-1,0);
 const hipH=(legs[0].hip.position.y+legs[1].hip.position.y)/2,out={};
 for(const key in A){const a=A[key],J=a.j;
  const P0=n=>V(J[n].slice(0,3)),L0=P0('LeftUpLeg').distanceTo(P0('LeftLeg'))+P0('LeftLeg').distanceTo(P0('LeftFoot'))+.045,sc=hipH/L0;
  // guinada média (média circular) do quadril e dos ombros — só na corrida
  let qh=null,qs=null;
  if(key==='run'){let hs=0,hc=0,ss=0,sc2=0;for(let f=0;f<a.n;f++){const p=n=>V(J[n].slice(f*3,f*3+3)),h=p('LeftUpLeg').sub(p('RightUpLeg')),s=p('LeftArm').sub(p('RightArm'));
    const ah=Math.atan2(h.z,h.x),as=Math.atan2(s.z,s.x);hs+=Math.sin(ah);hc+=Math.cos(ah);ss+=Math.sin(as);sc2+=Math.cos(as);}
   qh=new THREE.Quaternion().setFromAxisAngle(up,Math.atan2(hs,hc));qs=new THREE.Quaternion().setFromAxisAngle(up,Math.atan2(ss,sc2));}
  const fr=[];
  for(let f=0;f<a.n;f++){const p=n=>V(J[n].slice(f*3,f*3+3));
   let bw=basis(p('LeftUpLeg').sub(p('RightUpLeg')),p('Spine').sub(p('Hips'))).multiply(rBodyI);if(qh)bw=qh.clone().multiply(bw);
   let tw=basis(p('LeftArm').sub(p('RightArm')),p('Neck').sub(p('Spine'))).multiply(rTorsoI);if(qs)tw=qs.clone().multiply(tw);
   const bwi=bw.clone().invert(),twi=tw.clone().invert(),sh=[],el=[],hip=[],kn=[];
   const hd=new THREE.Quaternion().setFromUnitVectors(up,p('HeadTop_End').sub(p('Neck')).normalize().applyQuaternion(twi));
   [['Left',0],['Right',1]].forEach(([s,i])=>{sh[i]=new THREE.Quaternion().setFromUnitVectors(rSh[i],p(s+'ForeArm').sub(p(s+'Arm')).normalize().applyQuaternion(twi));
    el[i]=new THREE.Quaternion().setFromUnitVectors(rEl[i],p(s+'Hand').sub(p(s+'ForeArm')).normalize().applyQuaternion(tw.clone().multiply(sh[i]).invert()));});
   [['Right',0],['Left',1]].forEach(([s,i])=>{hip[i]=new THREE.Quaternion().setFromUnitVectors(rHip[i],p(s+'Leg').sub(p(s+'UpLeg')).normalize().applyQuaternion(bwi));
    kn[i]=new THREE.Quaternion().setFromUnitVectors(rKn,p(s+'Foot').sub(p(s+'Leg')).normalize().applyQuaternion(bw.clone().multiply(hip[i]).invert()));});
   fr.push({body:bw,torso:bwi.clone().multiply(tw),head:hd,sh,el,hip,kn,y:((p('LeftUpLeg').y+p('RightUpLeg').y)/2-L0)*sc});}
  out[key]={fr,n:a.n,fps:a.fps,dur:a.dur,stride:a.travel*sc};}
 return out;};
MX.built=null;

// =====================================================================
//  3) BARRAS DO JOGADOR · moldura em compartimentos
// =====================================================================
uDoc(`
@keyframes hudPlasmaFlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes hudPulseReady{0%,100%{filter:brightness(1) drop-shadow(0 0 4px currentColor);transform:scale(1)}50%{filter:brightness(1.45) drop-shadow(0 0 12px currentColor);transform:scale(1.03)}}
@keyframes hudLowHealthBeat{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes u38spin{0%{transform:perspective(80px) rotateY(0)}100%{transform:perspective(80px) rotateY(360deg)}}
@keyframes u38ember{0%{background-position:0 0,0 0}100%{background-position:36px -24px,-22px -36px}}
@keyframes u38rune{0%,100%{opacity:.35;text-shadow:0 0 3px #9333ea}45%{opacity:.9;text-shadow:0 0 6px #e879f9}50%{opacity:.4}55%{opacity:1;text-shadow:0 0 9px #f0abfc,0 0 2px #fff}}
@keyframes u38runeOn{0%,100%{color:#f0abfc;text-shadow:0 0 6px #e879f9,0 0 14px #c026d3}50%{color:#fff;text-shadow:0 0 10px #f0abfc,0 0 22px #e879f9}}
@keyframes u38rim{to{background-position:300% 0}}
@keyframes u38hex{0%{opacity:1;transform:scale(.5)}100%{opacity:0;transform:scale(2.2)}}
@keyframes u38glint{0%,62%{transform:translateY(120%) skewY(-30deg)}100%{transform:translateY(-140%) skewY(-30deg)}}
@keyframes u38sp{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3)}}
@keyframes u38pl{0%{opacity:1;transform:translate(-50%,-50%) scale(.3)}100%{opacity:0;transform:translate(-50%,-50%) scale(2.4)}}
@keyframes u38vig{0%,100%{opacity:.85}50%{opacity:.25}}
#hud #stats{gap:6px;padding:12px 14px 12px 12px;background:linear-gradient(180deg,rgba(22,10,44,.93),rgba(6,3,16,.96));border:2px solid #3b2a6e;box-shadow:0 0 0 1px rgba(253,224,71,.25),0 0 18px rgba(88,28,135,.55),inset 0 0 20px rgba(76,29,149,.35)}
#hud #stats .row{position:relative;padding:5px 12px 5px 14px;background:linear-gradient(180deg,rgba(12,7,28,.9),rgba(4,2,12,.92));border:1px solid rgba(148,120,255,.18);box-shadow:inset 0 0 8px rgba(0,0,0,.7)}
#hud #stats .row .u38gem{position:absolute;top:50%;width:7px;height:7px;margin-top:-4px;transform:rotate(45deg);background:var(--gem);box-shadow:0 0 5px var(--gem),inset 0 0 2px #fff;pointer-events:none;z-index:3}
#hud #stats .row .u38gem.l{left:-4px}#hud #stats .row .u38gem.r{right:-4px}
#hud #stats .row.u38hp{--gem:#e11d48;border-color:rgba(225,29,72,.45)}
#hud #stats .row.u38fly{--gem:#22d3ee;border-color:rgba(56,189,248,.5);box-shadow:inset 0 0 8px rgba(0,0,0,.7),0 0 6px rgba(56,189,248,.25)}
#hud #stats .row.u38rage{--gem:#f97316;border-color:rgba(249,115,22,.4)}
#hud #stats .row.u38adr{--gem:#c026d3;border-color:rgba(192,38,211,.45)}
#hud #stats .row.u38dash{--gem:#a78bfa;border-color:rgba(167,139,250,.45)}
#hud #stats .bar{overflow:visible}
#hud #stats .bar i{background-size:200% 100%;animation:hudPlasmaFlow 2.6s linear infinite}
#hud #stats .bar.hp i#hpFill{background-image:linear-gradient(90deg,#7f1d1d,#dc2626,#f87171,#dc2626,#7f1d1d)}
#hud #stats .bar.fly i#flyFill{background-image:linear-gradient(90deg,#0284c7,#38bdf8,#c084fc,#f8fafc,#c084fc,#38bdf8,#0284c7);animation-duration:3.4s}
#hud #stats .bar.rage i#rageFill{background-image:linear-gradient(90deg,#9a3412,#f97316,#facc15,#f97316,#9a3412),radial-gradient(circle,rgba(255,237,180,.9) 0 1px,transparent 2px);background-size:200% 100%,14px 10px;animation:hudPlasmaFlow 2.6s linear infinite}
#hud #stats .bar.adr i#adrFill{background-image:linear-gradient(90deg,#581c87,#c026d3,#f0abfc,#c026d3,#581c87);background-size:200% 100%;animation:hudPlasmaFlow 2.2s linear infinite}
#hud #stats .row.u38burn .bar.rage i#rageFill{background-image:linear-gradient(90deg,#fde047,#fb923c,#ef4444,#fb923c,#fde047);animation-direction:reverse;animation-duration:.7s;filter:brightness(1.3)}
#hud #stats .row.u38adrOn .bar.adr i#adrFill{animation-duration:.6s;filter:brightness(1.35)}
#hud #stats .bar.rage{background:radial-gradient(circle,rgba(249,115,22,.55) 0 1px,transparent 1.6px) 0 0/12px 9px,radial-gradient(circle,rgba(239,68,68,.45) 0 1px,transparent 1.6px) 5px 4px/17px 13px,rgba(10,4,4,.92);animation:u38ember 2.4s linear infinite}
#hud #stats .u38tip{position:absolute;top:-1px;bottom:-1px;width:3px;margin-left:-2px;left:100%;background:#fff;box-shadow:0 0 8px #fff,0 0 3px #fff;z-index:2;pointer-events:none;transition:opacity .2s}
#hud #stats .u38gh{position:absolute;inset:0;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,rgba(255,255,255,.75),rgba(253,224,71,.85));z-index:0;pointer-events:none}
#hud #stats .bar.hp i#hpFill{z-index:1}
#hud #stats .u38mid{position:absolute;left:50%;top:-2px;bottom:-2px;width:2px;margin-left:-1px;background:linear-gradient(180deg,#fde68a,#b45309);box-shadow:0 0 4px #fbbf24;z-index:3;pointer-events:none;opacity:.85}
#hud #stats .row.u38fly .u38mid{background:linear-gradient(180deg,#e0f2fe,#38bdf8);box-shadow:0 0 4px #38bdf8}
#hud #stats .row.u38crit .u38gem{animation:hudLowHealthBeat .714s ease-in-out infinite}
#hud #stats .row.u38crit .bar.hp i#hpFill{animation:hudPlasmaFlow 1.2s linear infinite,hudLowHealthBeat .714s ease-in-out infinite}
#u38vig{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(185,28,28,.55) 100%);transition:opacity .4s}
#u38vig.on{animation:u38vig .714s ease-in-out infinite}
#hud #stats .row.u38drain .bar.fly i#flyFill{background-image:linear-gradient(90deg,#1e0538,#4c1d95,#7e22ce,#2e1065,#4c1d95,#1e0538);filter:brightness(1.1)}
#hud #stats .row.u38drain{--gem:#7e22ce;border-color:rgba(126,34,206,.7)}
#hud #stats .u38rim{position:absolute;inset:-2px;padding:2px;pointer-events:none;opacity:0;transition:opacity .3s;z-index:4;
 background:linear-gradient(90deg,#f87171,#fbbf24,#4ade80,#22d3ee,#818cf8,#e879f9,#f87171,#fbbf24,#4ade80) 0 0/300% 100%;animation:u38rim 1.6s linear infinite;
 -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
#hud #stats .row.u38shim .u38rim{opacity:1}
#hud #stats .u38pl{position:absolute;top:50%;width:26px;height:26px;border-radius:50%;border:2px solid #fb923c;box-shadow:0 0 10px #f97316;pointer-events:none;z-index:4;opacity:0}
#hud #stats .u38pl.go{animation:u38pl .45s ease-out}
#hud #stats .u38rn{position:absolute;top:-6px;left:80px;right:80px;display:flex;justify-content:space-between;font:700 8px/1 monospace;color:#e879f9;pointer-events:none;z-index:3;letter-spacing:.1em}
#hud #stats .u38rn.b{top:auto;bottom:-6px}
#hud #stats .u38rn s{text-decoration:none;animation:u38rune 1.6s steps(6) infinite}
#hud #stats .u38rn s:nth-child(2){animation-delay:.3s}#hud #stats .u38rn s:nth-child(3){animation-delay:.75s}#hud #stats .u38rn s:nth-child(4){animation-delay:1.1s}
#hud #stats .row.u38rdy .u38rn s{animation:u38runeOn .6s ease-in-out infinite}
#hud #stats kbd#rageKey,#hud #stats kbd#adrKey{width:30px;height:24px;padding:0;display:grid;place-items:center;justify-self:end;border:2px solid #4c3a9e;background:linear-gradient(180deg,rgba(30,18,60,.95),rgba(8,5,20,.95));box-shadow:inset 0 0 6px rgba(0,0,0,.8)}
#hud #stats kbd#rageKey.ready{color:#fde047;background:radial-gradient(circle,#fbbf24 0,#ea580c 60%,#7c2d12 100%);border-color:#fde047;animation:hudPulseReady 1.1s ease-in-out infinite,u38spin 1.8s linear infinite}
#hud #stats kbd#adrKey.ready{color:#fff;background:radial-gradient(circle,#f0abfc 0,#c026d3 60%,#4a044e 100%);border-color:#f0abfc;animation:hudPulseReady 1.1s ease-in-out infinite}
#hud #stats #u29dk{width:58px;height:22px;padding:0;display:grid;place-items:center;justify-self:end;border:2px solid #6d28d9;background:linear-gradient(180deg,rgba(30,18,60,.95),rgba(8,5,20,.95));font-size:9px;letter-spacing:.12em}
#hud #stats .u29cells{height:16px;gap:6px}
#hud #stats .u29cells i{clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:linear-gradient(180deg,#140a2a,#05020c);overflow:hidden}
#hud #stats .u29cells i::after{background:linear-gradient(0deg,#1e0b3a,#6d28d9 45%,#c4b5fd 80%,#fde68a);transform-origin:bottom;transform:scaleY(var(--k,1))}
#hud #stats .u29cells i::before{content:"";position:absolute;left:0;right:0;height:40%;z-index:1;background:linear-gradient(180deg,transparent,rgba(255,255,255,.75),rgba(253,224,71,.5),transparent);animation:u38glint 2.4s ease-in-out infinite;opacity:var(--gl,1)}
#hud #stats .u29cells i:nth-child(2)::before{animation-delay:.55s;animation-duration:2.9s}#hud #stats .u29cells i:nth-child(3)::before{animation-delay:1.2s;animation-duration:2.2s}#hud #stats .u29cells i:nth-child(4)::before{animation-delay:1.7s;animation-duration:2.7s}
#hud #stats .u29cells b.u38hx{position:absolute;top:50%;width:24px;height:24px;margin:-12px 0 0 -12px;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:radial-gradient(circle,#fff 0,#fde047 40%,rgba(234,179,8,0) 72%);pointer-events:none;z-index:5;animation:u38hex .45s ease-out forwards}
#hud #stats .u29cells{position:relative}
.u38sp{position:absolute;width:4px;height:4px;border-radius:50%;pointer-events:none;z-index:6;background:var(--c);box-shadow:0 0 6px var(--c);animation:u38sp var(--d,.7s) ease-out forwards}
`);
document.body.insertAdjacentHTML('beforeend','<div id="u38vig"></div>');
const HB={vig:$('u38vig')};
const rowOf=id=>{const e=$(id);return e?e.closest('.row'):null;};
const add=(el,html)=>{if(el)el.insertAdjacentHTML('beforeend',html);};
HB.hpR=rowOf('hpFill');HB.flyR=rowOf('flyFill');HB.rgR=rowOf('rageFill');HB.adR=rowOf('adrFill');HB.dsR=document.querySelector('#stats .u29dash');
[[HB.hpR,'u38hp'],[HB.flyR,'u38fly'],[HB.rgR,'u38rage'],[HB.adR,'u38adr'],[HB.dsR,'u38dash']].forEach(([r,c])=>{if(r){r.classList.add(c);add(r,'<b class="u38gem l"></b><b class="u38gem r"></b>');}});
// vida: rastro de dano, ponta e divisor dourado · voo: ponta, metade e borda arco-íris
if(HB.hpR){const b=HB.hpR.querySelector('.bar');b.insertAdjacentHTML('afterbegin','<b class="u38gh"></b>');add(b,'<b class="u38tip"></b><b class="u38mid"></b>');HB.hpGh=b.querySelector('.u38gh');HB.hpTip=b.querySelector('.u38tip');HB.hpBar=b;}
if(HB.flyR){const b=HB.flyR.querySelector('.bar');add(b,'<b class="u38tip"></b><b class="u38mid"></b>');add(HB.flyR,'<b class="u38rim"></b>');HB.flyTip=b.querySelector('.u38tip');HB.flyBar=b;}
if(HB.rgR){const b=HB.rgR.querySelector('.bar');add(HB.rgR,'<b class="u38pl"></b>');HB.rgPl=HB.rgR.querySelector('.u38pl');HB.rgBar=b;}
// posição (px, relativa à linha) de um ponto da barra: as faíscas e o pulso ficam fora do recorte da barra
const atBar=(b,k)=>[b.offsetLeft+k*b.clientWidth,b.offsetTop+b.offsetHeight/2];
if(HB.adR){const R='<s>ᚠ</s><s>ᚱ</s><s>ᛉ</s><s>ᛟ</s>';add(HB.adR,'<b class="u38rn">'+R+'</b><b class="u38rn b">'+R+'</b>');HB.adBar=HB.adR.querySelector('.bar');}
HB.cells=HB.dsR?[...HB.dsR.querySelectorAll('.u29cells i')]:[];HB.cellsEl=HB.dsR?HB.dsR.querySelector('.u29cells'):null;
const S38={hp:1,g:1,hold:0,rage:0,sp:0,ck:[1,1,1,1],crit:false,init:false};
function u38Spark(host,x,y,c,n,o){if(!host)return;o=o||{};for(let i=0;i<n;i++){const s=document.createElement('b');s.className='u38sp';
 s.style.cssText=`left:${x+rnd(-3,3)}px;top:${y+rnd(-3,3)}px;--c:${c[i%c.length]};--dx:${rnd(o.dx0||-14,o.dx1||14)}px;--dy:${rnd(o.dy0||-22,o.dy1||-6)}px;--d:${rnd(.45,.9).toFixed(2)}s`;
 host.appendChild(s);s.addEventListener('animationend',()=>s.remove(),{once:true});}}
function u38Tick(dt){if(!P||!HB.hpR)return;dt=Math.min(dt||.016,.1);
 // VIDA
 const hp=clamp(P.hp/(P.maxHp||1000),0,1);if(!S38.init){S38.init=true;S38.hp=S38.g=hp;}
 if(hp<S38.hp-1e-4){S38.hold=.35;}else if(hp>S38.hp+.003&&!P.dead){const [x,y]=atBar(HB.hpBar,hp);u38Spark(HB.hpR,x,y,['#4ade80','#fde047','#bbf7d0'],Math.min(8,2+Math.round((hp-S38.hp)*60)));}
 S38.hp=hp;if(S38.g<hp)S38.g=hp;else{S38.hold-=dt;if(S38.hold<=0)S38.g=Math.max(hp,S38.g-dt*1.3);}
 HB.hpGh.style.transform=`scaleX(${S38.g.toFixed(4)})`;HB.hpTip.style.left=(hp*100).toFixed(2)+'%';HB.hpTip.style.opacity=hp>.003?1:0;
 const crit=hp<.25&&hp>0&&!P.dead;if(crit!==S38.crit){S38.crit=crit;HB.hpR.classList.toggle('u38crit',crit);HB.vig.classList.toggle('on',crit);}
 // VOO
 if(HB.flyR){const f=clamp(P.fly/FLY_MAX,0,1);HB.flyTip.style.left=(f*100).toFixed(2)+'%';HB.flyTip.style.opacity=f>.003&&f<.997?1:0;
  const drain=typeof omOn==='function'&&omOn()&&P.flying&&typeof OM_CFG!=='undefined'&&P.pos.y>OM_CFG.upper;HB.flyR.classList.toggle('u38drain',!!drain);
  const sh=!!(window.SHIM&&SHIM.on);HB.flyR.classList.toggle('u38shim',sh);
  if(sh){S38.sp-=dt;if(S38.sp<=0){S38.sp=.07;const [x,y]=atBar(HB.flyBar,rnd(0,f));u38Spark(HB.flyR,x,y,['#f87171','#fbbf24','#4ade80','#22d3ee','#e879f9'],1,{dx0:-4,dx1:4,dy0:-26,dy1:-14});}}}
 // RAIVA: pulso de onda na ponta a cada ganho; pronta → [R] gira em fogo dourado; ativa → queima de trás para frente
 if(HB.rgR){const r=clamp(P.rage/100,0,1);if(P.rage>S38.rage+.4&&HB.rgPl){const [x,y]=atBar(HB.rgBar,r);HB.rgPl.style.left=x+'px';HB.rgPl.style.top=y+'px';HB.rgPl.classList.remove('go');void HB.rgPl.offsetWidth;HB.rgPl.classList.add('go');}
  S38.rage=P.rage;HB.rgR.classList.toggle('u38burn',P.rageT>0);}
 // ADRENALINA: runas acendem em neon a 100%; [V] solta faíscas elétricas
 if(HB.adR){const rdy=P.adr>=100&&P.adrT<=0&&P.eraseT<=0;HB.adR.classList.toggle('u38rdy',rdy);HB.adR.classList.toggle('u38adrOn',P.adrT>0);
  if(rdy){S38.as=(S38.as||0)-dt;if(S38.as<=0){S38.as=.16;const k=$('adrKey');if(k){const kr=k.getBoundingClientRect(),rr=HB.adR.getBoundingClientRect();u38Spark(HB.adR,kr.left-rr.left+kr.width/2,kr.top-rr.top+kr.height/2,['#f0abfc','#fff','#c026d3'],2,{dx0:-16,dx1:16,dy0:-16,dy1:16});}}}}
 // DASH: cada cristal que completa solta um clarão hexagonal dourado com um clique
 if(HB.cells.length){HB.cells.forEach((c,i)=>{const k=parseFloat(c.style.getPropertyValue('--k'));const v=isNaN(k)?1:k;
  if(v>=.999&&S38.ck[i]<.999&&HB.cellsEl){const cr=c.getBoundingClientRect(),hr=HB.cellsEl.getBoundingClientRect();const h=document.createElement('b');h.className='u38hx';h.style.left=(cr.left-hr.left+cr.width/2)+'px';
   HB.cellsEl.appendChild(h);h.addEventListener('animationend',()=>h.remove(),{once:true});if(i===HB.cells.length-1)tone('sine',2600,2600,.025,.03);}
  S38.ck[i]=v;c.style.setProperty('--gl',v>=.999?1:0);});}}
{const uh=updateHUD;updateHUD=function(dt){const r=uh.apply(this,arguments);try{u38Tick(dt);}catch(e){if(!S38.err){S38.err=1;console.warn('barras 38:',e);}}return r;};}

// =====================================================================
//  4) TESTE · ?omega=1&max=1 — melhorias no máximo, as 3 poções da Aurelia sempre cheias e a Eternidade
//     com a reforja Primordial. Só na memória desta sessão: nada disso é salvo no navegador.
// =====================================================================
if(new URLSearchParams(location.search).has('max')){const MAXT={done:false};
 const apply=()=>{for(const k in UPG_DEF)UPG[k]=UPG_DEF[k].max;
  if(typeof U_RF!=='undefined'&&typeof U_BEST!=='undefined')U_RF[11]=Object.assign({},U_RF[11],{p:U_BEST,pity:0});
  for(const k in POT)POT[k]=POT_DEF[k].dur;statsCalc();P.hp=P.maxHp||P.hp;P.fly=FLY_MAX;setWeapon(11,true);
  toast('MODO DE TESTE<small>melhorias no máximo · 3 poções da Aurelia · Eternidade Primordial</small>',3);};
 const iv=setInterval(()=>{const intro=typeof U17!=='undefined'&&(U17.pro||U17.ini);if(started&&!intro&&!MAXT.done){MAXT.done=true;clearInterval(iv);try{apply();}catch(e){console.warn('teste max:',e);}}},100);
 // as poções não acabam durante o teste
 U_TICKS.push(function u38Max(){if(!MAXT.done)return;for(const k in POT)if(POT[k]<POT_DEF[k].dur-1)POT[k]=POT_DEF[k].dur;});}

window.U38=true;
}
