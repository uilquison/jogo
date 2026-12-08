'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 4/5 — NULL AVATAR: Morse, Erosão de Memória, Desync, Garbage Collection e o falso 1%
// =====================================================================
const NU={corr:0,ct:0,cd:6,q:null,clones:[],silh:null,comp:0,over:false,morseT:0,B:null};
uDoc('#uMorse{position:fixed!important;z-index:24}#uComp{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;opacity:0}#uErr{position:absolute;right:26px;top:34%;display:grid;gap:8px;pointer-events:none}#uErr div{font:700 15px/1 ui-monospace,Consolas,monospace;color:#f5d0fe;background:#1a0029;border:1px solid #d946ef;padding:10px 12px;animation:herJit .2s steps(2) infinite}#hud.uStatic #hpFill{background:repeating-linear-gradient(90deg,#ff00ff 0 7px,#000 7px 12px,#fff 12px 15px)!important;animation:herJit .08s steps(2) infinite}#hud.uStatic #hpTxt{filter:blur(5px)}#uGc{position:absolute;left:50%;top:33%;transform:translateX(-50%);font:700 18px/1.3 ui-monospace,Consolas,monospace;color:#ff3bf0;text-align:center;pointer-events:none;white-space:pre}#uGc[hidden]{display:none}');
uHud('<div id="uErr"></div><div id="uGc" hidden></div>');
if($('uMorse'))document.body.appendChild($('uMorse'));else document.body.insertAdjacentHTML('beforeend','<div id="uMorse" hidden></div>');
$('cine').insertAdjacentHTML('beforeend','<canvas id="uComp" width="64" height="36"></canvas>');
function nuMorse(t,dur){const e=$('uMorse');e.textContent=t;e.hidden=!t;NU.morseT=dur;}
function nuClearCorr(){NU.corr=0;NU.ct=0;$('hud').classList.remove('uStatic');$('uErr').innerHTML='';}
const NU_ERR=['[ERR_01: DASH_OFFLINE]','[ERR_02: SIGNAL_NOISE]','[ERR_03: HUD_CORRUPTED]'];
const NU_NEG='grayscale(1) invert(1) contrast(1.15) sepia(1) saturate(6) hue-rotate(212deg) brightness(0.8)'; // negativo preto e roxo (antes preto e branco)
{const hp=hurtPlayer;hurtPlayer=function(a,f,o){const r=hp(a,f,o);if(r==='hit'&&uBossOn('null')&&G.boss.active&&!P.dead){NU.corr=Math.min(3,NU.corr+1);NU.ct=6;$('uErr').innerHTML=NU_ERR.slice(0,NU.corr).map(s=>'<div>'+s+'</div>').join('');$('hud').classList.toggle('uStatic',NU.corr>=3);sfx('glitch');glitchScreen(.15);}return r;};}
{const da=dash;dash=function(){if(NU.corr>=1&&uBossOn('null')){sfx('glitch');dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'DASH_OFFLINE','weak');return;}da();};}
{const ni=nullInvert;nullInvert=function(){return NU.corr>=2&&uBossOn('null')&&!CN.on||ni()&&P.weapon!==11;};}
{const sa=spearAwake;spearAwake=function(){return sa()||END.hasSpear&&END.phase==='XEROC_STILL';};}
// quadrante coletado pelo Garbage Collection: sem chão
const nuQuad=(x,z)=>(x>=0?1:0)+(z>=0?2:0),nuGone=(x,z)=>NU.q&&NU.q.on&&Math.hypot(x,z)<PLAT_R&&nuQuad(x,z)===NU.q.i;
{const gg=getGround;getGround=function(x,z,y){return nuGone(x,z)?-260:gg(x,z,y);};}
{const cg=cheapGround;cheapGround=function(x,z){return nuGone(x,z)?-260:cg(x,z);};}
const nuTex=canvasTex(128,128,(g)=>{for(let x=0;x<8;x++)for(let y=0;y<8;y++){g.fillStyle=(x+y)%2?'#000':'#ff00ff';g.fillRect(x*16,y*16,16,16);}});nuTex.wrapS=nuTex.wrapT=THREE.RepeatWrapping;nuTex.repeat.set(1/6,1/6);nuTex.magFilter=THREE.NearestFilter;
function nuGc(){if(NU.q)return;const i=nuQuad(P.pos.x,P.pos.z);
 // a forma nasce em XY; ao deitar, y vira −z — por isso z positivo fica na metade de baixo
 const a0=[Math.PI/2,0,Math.PI,Math.PI*1.5][i];const geo=new THREE.CircleGeometry(PLAT_R-1,30,a0,Math.PI/2);geo.rotateX(-Math.PI/2);{const u=geo.attributes.uv,p=geo.attributes.position;for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)/2,p.getZ(k)/2);}
 const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:nuTex,transparent:true,opacity:.75,side:THREE.DoubleSide}));m.position.y=PLAT_Y+.62;scene.add(m);
 const hole=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x000000,side:THREE.DoubleSide}));hole.position.y=PLAT_Y+.6;hole.visible=false;scene.add(hole);NU.q={i,m,hole,t:0,on:false};sfx('drone');$('uGc').hidden=false;}
function nuGcEnd(){if(!NU.q)return;scene.remove(NU.q.m);scene.remove(NU.q.hole);NU.q.m.geometry.dispose();NU.q.m.material.dispose();NU.q.hole.material.dispose();NU.q=null;$('uGc').hidden=true;}
// figura em arame violeta (clones e silhueta do Desync)
function nuWire(op){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:C(1.5,.3,3),wireframe:true,transparent:true,opacity:op,depthWrite:false});
 const A=(geo,x,y,z)=>g.add(mesh(geo,m,x,y,z));A(new THREE.CylinderGeometry(.36,.22,1.3,8),0,2.4,0);A(new THREE.SphereGeometry(.28,8,6),0,3.3,0);for(const s of [-1,1]){A(new THREE.CylinderGeometry(.08,.05,1.9,5),s*.6,1.9,0);A(new THREE.CylinderGeometry(.1,.03,2.3,5),s*.17,.5,0);}A(new THREE.TorusGeometry(1.2,.03,4,24),0,2.75,-.4);g.scale.setScalar(1.15);g.visible=false;scene.add(g);return g;}
NU.clones=[0,1].map(k=>({g:nuWire(.7),a:k*3.14,tk:0,f:2+k*1.2}));NU.silh=nuWire(.9);
function nuLaser(a,b,warn,dmg){const g=new THREE.Mesh(beamGeo,addMat(C(1.6,.4,3),.5));g.position.copy(a);g.lookAt(b);const L=a.distanceTo(b);scene.add(g);let t=0,h=false;addFx({update(dt){t+=dt;if(t<warn){g.scale.set(.08,.08,L);return true;}if(!h){h=true;sfx('zap');shake=Math.max(shake,.3);}const k=(t-warn)/.28;g.scale.set(.9*Math.max(0,1-k)+.01,.9*Math.max(0,1-k)+.01,L);g.material.opacity=Math.max(0,1-k);if(k<.5&&!P.dead&&pointSegDist(pChest(new V3()),a,b)<1.3)hurtPlayer(dmg,null,{});if(k>=1){scene.remove(g);g.material.dispose();return false;}return true;}});}
MAKERS[6]=(mk=>function(){const B=mk();NU.B=B;const ai0=B.ai,ar0=B.arrival,rs0=B.reset,dm0=B.dmgMod,an0=B.anim,ch0=B.chips,root=B.root;B.fk=0;B.tilt=0;
 const clear=()=>{nuClearCorr();nuGcEnd();NU.clones.forEach(c=>c.g.visible=false);NU.silh.visible=false;B.sp=null;B.seq=null;B.fk=0;nuMorse('',0);root.scale.setScalar(1.15);if($('game').style.filter===NU_NEG)$('game').style.filter='none';};
 // entrada: corte seco de silêncio, artefatos de compressão e o nome em Morse
 B.arrival=()=>{B.name='Null Avatar';NU.over=false;clear();NU.cd=6;const s=ar0(),on0=s.shots[0].on;s.shots[0].on=function(){on0.call(this);devMusicStop();NU.comp=2.2;nuMorse('-. .- -.. .- / .-. . ... - .-',11);};return s;};
 B.phases=[{at:.5,fn(){phaseCine(B,'void');NU.cd=4;}},{at:.01,fn(){nuFake(B);}}];
 B.reset=()=>{rs0();clear();NU.cd=5;};B.cleanup=()=>{rs0();clear();};
 B.dmgMod=(d,o,at,W)=>{if(B.fk>0)return 0;if(W.id==='eternidade')return d;return dm0(d,o,at,W);};
 B.chips=()=>{const c=ch0().filter(x=>!(P.weapon===11&&/^SEM A (LANÇA|GLAIVE)/.test(x[0])));if(NU.corr)c.push(['DADO CORROMPIDO ×'+NU.corr+' · '+NU.ct.toFixed(1)+' s','#f0abfc']);return c;};
 B.anim=(dt,b)=>{an0(dt,b);B.tilt=lerp(B.tilt,B.phase>1?.38:0,Math.min(1,dt*2));root.rotation.z=B.tilt+(B.sp==='desync'?rnd(-.04,.04):0);};
 B.ai=dt=>{if(B.fk>0)return;NU.cd-=dt;
  if(B.sp){B.spT+=dt;nuSpecial(B);return;}
  if(NU.cd<=0&&B.state==='idle'){const L=['morse','desync','morse'];if(B.phase>1)L.push('gc','desync');let k=L[Math.random()*L.length|0];if(k==='gc'&&NU.q)k='morse';NU.cd=NU.over?1.6:B.phase>1?4:6;if(k==='gc')nuGc();else{B.sp=k;B.spT=0;B.sn=0;B.seq=null;}return;}
  ai0(dt);};
 return B;})(MAKERS[6]);
function nuSpecial(B){const c=B.sph[0].p;
 if(B.sp==='morse'){if(!B.seq){B.seq=Array.from({length:NU.over?7:5},()=>Math.random()<.5?'.':'-');B.shown=-1;}
  const n=Math.floor(B.spT/.62);if(n>=B.seq.length+1){B.sp=null;B.seq=null;nuMorse('',0);return;}
  const s=B.seq[n];if(s&&B.shown!==n){B.shown=n;nuMorse(B.seq.slice(0,n+1).join(' '),1);tone('sine',880,880,s==='.'?.07:.2,.12);
   if(s==='-'){const a=c.clone(),d=aimDir(a).clone();nuLaser(a,a.clone().addScaledVector(d,120),.35,90);if(B.phase>1)for(const q of [-.22,.22])nuLaser(a,a.clone().addScaledVector(d.clone().applyAxisAngle(UP,q),120),.35,90);}
   else{const ln=lineFx(C(1.6,.4,3));let t=0;addFx({update(d2){t+=d2;ln.set(c,pChest(tmpC),.04);if(t<.35)return true;ln.kill();if(B.active&&!B.fk){const d=aimDir(c).clone();for(const q of B.phase>1?[-.3,0,.3]:[0]){const e=d.clone().applyAxisAngle(UP,q).multiplyScalar(22);bullet(c.x,c.y,c.z,e.x,e.y,e.z,{col:C(1.8,.4,3),dmg:75,r:.9,home:1.5,life:5});}sfx('zap');}return false;}});}}}
 else if(B.sp==='desync'){if(B.spT<.4){if(!B.sn){B.sn=1;glitchScreen(.12);sfx('glitch');const a=Math.random()*6.283;B.dst=v3(clamp(P.pos.x+P.vel.x*.3+Math.sin(a)*4.5,-70,70),Math.max(PLAT_Y+.6,P.pos.y),clamp(P.pos.z+P.vel.z*.3+Math.cos(a)*4.5,-70,70));}
   if(B.spT>.1){NU.silh.visible=true;NU.silh.position.copy(B.dst);NU.silh.lookAt(P.pos.x,B.dst.y,P.pos.z);}}
  else if(B.sn===1){B.sn=2;NU.silh.visible=false;burst(c,COL.purple,30,10,.5,.8);B.pos.copy(B.dst);sfx('whoosh',.5);sfx('heavy');const p=B.dst.clone().add(v3(0,1.6,0));burst(p,COL.white,40,14,.5,.8);ringFx(p,C(1.8,.4,3),7,.35,true);shake=Math.max(shake,.5);if(!P.dead&&P.pos.distanceTo(B.dst)<6.2)hurtPlayer(105,B.dst);for(let k=0;k<12;k++){const a=k/12*6.283;bullet(p.x,p.y,p.z,Math.cos(a)*16,0,Math.sin(a)*16,{col:C(1.8,.4,3),dmg:60,r:.5,life:3});}}
  else if(B.spT>1.1)B.sp=null;}}
// falso fim com 1% de vida
function nuFake(B){B.hp=Math.round(B.maxHp*.01);B.ck=B.hp;B.fk=1;B.sp=null;B.absorbing=false;clearBullets();setMusic(null);sfx('boom',.5);flash(.6,.8);toast('NULL AVATAR // PROCESSO ENCERRADO',1.6);let t=0,s=0,ring=null;const y0=B.pos.y;
 const drop=()=>{if(ring){scene.remove(ring);ring.material.dispose();}};
 addFx({update(dt){if(G.boss!==B||P.dead||B.dying){drop();B.fk=0;B.name='NULL_OVERFLOW';NU.over=true;setMusic(B.dying?null:B.music);return false;}t+=dt;
  if(t<1.8){B.pos.y=lerp(y0,PLAT_Y+1,easeI(t/1.8));B.root.scale.setScalar(1.15*(1-t/1.8*.5));if(Math.random()<.8)emit(B.pos.x+rnd(-1,1),B.pos.y+rnd(0,4),B.pos.z+rnd(-1,1),0,rnd(1,4),0,COL.white,.5,1);}
  else if(!s){s=1;B.name='NULL_OVERFLOW';NU.over=true;glitchScreen(.8);NU.comp=1;sfx('glitch');toast('NULL_OVERFLOW<small>prepare-se para a onda</small>',1.4);ring=new THREE.Mesh(vRingGeo,addMat(C(2.6,.6,3),.9));scene.add(ring);}
  else if(t<2.6){const k=(t-1.8)/.8;ring.position.copy(B.pos).setY(B.pos.y+2.5);ring.lookAt(camera.position);ring.scale.setScalar(lerp(46,1,k));ring.material.opacity=.3+.7*k;B.root.scale.setScalar(lerp(.57,1.35,k));}
  else{drop();B.root.scale.setScalar(1.15);B.pos.y=PLAT_Y+7;B.fk=0;flash(1,.9);shake=2;sfx('boom',2);nuClearCorr();hurtPlayer(160,B.pos,{unblockable:true});ringFx(B.pos.clone(),C(2.6,.6,3),140,1,true);setMusic(B.music);NU.cd=.6;return false;}return true;}});}
U_TICKS.push(function nuTick(dt){if(NU.morseT>0){NU.morseT-=dt;if(NU.morseT<=0)$('uMorse').hidden=true;}
 const cv=$('uComp');if(NU.comp>0){NU.comp-=dt;const g=cv.getContext('2d');g.clearRect(0,0,64,36);for(let k=0;k<26;k++){g.fillStyle=`hsl(${Math.random()<.5?285:180},${Math.random()*70|0}%,${Math.random()*70|0}%)`;g.fillRect((Math.random()*8|0)*8,(Math.random()*9|0)*4,8*(1+Math.random()*2|0),4);}cv.style.opacity=Math.max(0,.4*Math.min(1,NU.comp));}else if(cv.style.opacity!=='0')cv.style.opacity='0';
 const B=G.boss,on=!!(B&&B.id==='null');if(!on){if(NU.corr)nuClearCorr();if(NU.q)nuGcEnd();return;}
 if(NU.ct>0&&!CN.on){NU.ct-=dt;if(NU.ct<=0)nuClearCorr();}
 // Zero Absoluto: arena em negativo preto e branco
 const z=B.active&&B.phase>1&&!CN.on,f=$('game').style.filter;if(z&&(!f||f==='none'))$('game').style.filter=NU_NEG;else if(!z&&f===NU_NEG)$('game').style.filter='none';
 for(const c of NU.clones){c.g.visible=z&&!B.fk;if(!c.g.visible)continue;c.tk-=dt;c.a+=dt*.5;if(c.tk<=0){c.tk=.14;c.g.position.set(B.pos.x*.3+Math.sin(c.a)*26,PLAT_Y+3+Math.sin(c.a*2)*2,B.pos.z*.3+Math.cos(c.a)*26);c.g.lookAt(P.pos.x,c.g.position.y,P.pos.z);}
  c.f-=dt;if(c.f<=0){c.f=2.6;aimedFan(c.g.position.clone().add(v3(0,3,0)),2,.16,17,{col:C(1.8,.4,3),dmg:55,r:.5},true);}}
 const q=NU.q;if(q&&!CN.on){q.t+=dt;if(!q.on){const r=1.5-q.t;q.m.material.opacity=.45+.4*(Math.floor(q.t*12)%2);$('uGc').textContent='GARBAGE_COLLECTION\n'+Math.max(0,r).toFixed(1)+'s';if(Math.floor(r*2)!==q.k){q.k=Math.floor(r*2);sfx('tick');}if(r<=0){q.on=true;q.m.visible=false;q.hole.visible=true;$('uGc').hidden=true;sfx('boom',.8);shake=1;toast('QUADRANTE LIBERADO DA MEMÓRIA<small>10 s sem chão · voe</small>',1.5);}}else if(q.t>11.5){flash(.15,.3);nuGcEnd();}}});
