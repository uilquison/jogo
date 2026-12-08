'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 3/5 — DEVORADOR DO MULTIVERSO: entrada dirigida pelo áudio, 3 fases e teleporte dimensional
// =====================================================================
const BUILDUP_BEAT_TIME=45.0,MAIN_DROP_TIME=66.0;

// ---------- trilha ORIGINAL procedural (0:00 vazio → 0:45 percussão → 1:06 drop), com o relógio do áudio ----------
// Se existir um arquivo "devorador-tema.mp3" ao lado do HTML (música sua / licenciada), ele é usado no lugar.
const DEVM={on:false,t0:0,step:0,next:0,iv:0,el:null,file:false};
{const a=new Audio();a.preload='auto';a.oncanplaythrough=()=>{DEVM.file=true;};a.onerror=()=>{DEVM.file=false;};a.src='devorador-tema.mp3';DEVM.el=a;a.addEventListener('ended',()=>{if(DEVM.on){a.currentTime=MAIN_DROP_TIME;a.play().catch(()=>{});}});}
const devTime=()=>!DEVM.on?0:DEVM.file?DEVM.el.currentTime:(AU.ctx?AU.ctx.currentTime:DEVM.soft)-DEVM.t0;
function devSeek(t){if(DEVM.file){DEVM.el.currentTime=t;return;}const now=AU.ctx?AU.ctx.currentTime:DEVM.soft;DEVM.t0=now-t;DEVM.next=t;}
function devMusic(){devMusicStop();DEVM.on=true;DEVM.soft=0;if(DEVM.file){DEVM.el.currentTime=0;DEVM.el.volume=.7;DEVM.el.play().catch(()=>{DEVM.file=false;});}
 DEVM.t0=AU.ctx?AU.ctx.currentTime+.05:0;DEVM.next=0;DEVM.iv=setInterval(devSched,45);}
function devMusicStop(){if(!DEVM.on)return;DEVM.on=false;clearInterval(DEVM.iv);if(DEVM.el&&!DEVM.el.paused)DEVM.el.pause();}
function devSched(){const c=AU.ctx;if(!c||DEVM.file||paused)return;const now=c.currentTime-DEVM.t0;if(DEVM.next<now-.3)DEVM.next=Math.ceil(now/.125)*.125;
 while(DEVM.next<now+.2){const t=DEVM.next;devStep(t,DEVM.t0+t);DEVM.next=+(t+(t>=MAIN_DROP_TIME-.001?.09375:.125)).toFixed(6);}}
const DEV_SC=[0,2,3,5,7,8,11,12],DEV_PR=[0,-4,-7,-2];
function devStep(t,at){const M=AU.mus,R=33;
 if(t<45){const s=Math.round(t/.125),bar=Math.floor(s/32),root=R+DEV_PR[bar%4];if(s%32===0){for(const iv of [0,7,12,15])tone('sine',mtof(root+12+iv),mtof(root+12+iv),4.4,.05,M,at,1.4);tone('triangle',mtof(root),mtof(root),4.2,.12,M,at,.8);noise(4,.05,'bandpass',300,900,M,at,3);}
  const dens=t<22?8:4;if(s%dens===0){const n=DEV_SC[(s*5/dens+bar*3)%8|0];tone('sine',mtof(root+36+n),mtof(root+36+n),1.6,.035+(t>22?.02:0),AU.rev,at,.02);}if(t>22&&s%16===8)tone('sawtooth',mtof(root+24),mtof(root+27),1.5,.02,AU.rev,at,.5);}
 else if(t<64){const s=Math.round((t-45)/.125),k=(t-45)/19;const ev=k<.35?8:k<.65?4:2;if(s%8===0||k>.5&&s%4===0)tone('sine',150,40,.35,.8,M,at);if(s%ev===0)noise(.1,.12+.25*k,'bandpass',1200+2600*k,700,M,at,1);if(k>.8)noise(.06,.2,'highpass',4000,0,M,at);
  if(s%16===0)tone('sawtooth',mtof(R+12+DEV_PR[(s/16)%4]),mtof(R+12+DEV_PR[(s/16)%4]),2,.06,M,at,.1);if(s%2===0)tone('triangle',mtof(R+36+DEV_SC[(s/2)%8]+k*12),mtof(R+36+DEV_SC[(s/2)%8]+k*12),.2,.03+.03*k,M,at);if(s===0){tone('sine',110,28,2.4,1,M,at);noise(2,.5,'lowpass',1600,80,M,at);}}
 else if(t<66){if(Math.abs(t-64)<.06){noise(1.9,.22,'bandpass',300,7000,M,at,2);tone('sawtooth',60,900,1.9,.05,AU.rev,at,1.6);}}
 else{const s=Math.round((t-66)/.09375),b=s%16,bar=Math.floor(s/16),root=R+DEV_PR[(bar>>1)%4];if(s===0){tone('sine',90,22,2.6,1.1,M,at);noise(2.4,.7,'lowpass',5000,60,M,at);}
  if(b===0||b===6||b===10)tone('sine',180,38,.28,1,M,at);if(b===4||b===12){noise(.2,.42,'bandpass',1900,800,M,at,.7);tone('triangle',220,120,.12,.2,M,at);}if(s%2===0)noise(.03,.07,'highpass',8000,0,M,at);
  const bp=[0,0,12,0,0,7,0,10,0,0,12,0,3,0,11,7];tone('sawtooth',mtof(root+bp[b]),mtof(root+bp[b]),.085,.11,M,at);const ld=[0,-1,7,-1,8,7,-1,3,5,-1,7,-1,11,-1,12,7][b];if(ld>=0)tone('square',mtof(root+36+ld),mtof(root+36+ld),.16,.032,AU.rev,at);if(b===0)for(const iv of [12,19,24])tone('sawtooth',mtof(root+iv),mtof(root+iv),1.4,.022,M,at,.02);}}
{const sm=setMusic;setMusic=function(n){if(DEVM.on)devMusicStop();sm(n);};}

// ---------- cúpula usada na entrada e nas dimensões ----------
const DOME=new THREE.Mesh(new THREE.SphereGeometry(1500,40,24),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,uniforms:{uT:{value:0},uO:{value:0},uA:{value:C(.03,.01,.07)},uB:{value:C(.3,.06,.5)},uC:{value:C(.05,.5,.6)},uS:{value:1}},
 vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uT,uO,uS;uniform vec3 uA,uB,uC;varying vec3 vD;${GLSL_NOISE}
 void main(){vec3 d=normalize(vD);float a=uT*.05+length(d.xz)*2.2*uS;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 q=r*d.xz;vec2 p=q*2.4+vec2(d.y*2.,uT*.03);float n=vn2(p)*.5+vn2(p*2.3+7.)*.3+vn2(p*5.1)*.2;float m=vn2(p*1.3+31.);
 vec3 c=mix(uA,uB,smoothstep(.3,.8,n));c=mix(c,uC,smoothstep(.55,.9,m)*.7);float st=step(.9965,vn2(d.xy*260.+d.z*190.));c+=st*vec3(.9);gl_FragColor=vec4(c,uO);}`}));
DOME.renderOrder=-6;DOME.frustumCulled=false;DOME.visible=false;scene.add(DOME);
function domeSet(a,b,c,s){const u=DOME.material.uniforms;u.uA.value.copy(a);u.uB.value.copy(b);u.uC.value.copy(c);u.uS.value=s===undefined?1:s;}

// ---------- dimensões (versões originais) ----------
const DIMS=[
 {id:'sub',name:'O SUBMUNDO',sub:'Gêiseres de lava',g:1,d:1,every:2.5,col:C(3,.55,.1),A:C(.05,.005,0),B:C(.5,.08,.01),C:C(.9,.3,.04),floor:[.16,.03,.01],ve:[2.4,.6,.1],prop:'rock'},
 {id:'abi',name:'O ABISMO PROFUNDO',sub:'Gravidade 0,75 · voo pesado',g:.75,d:1.35,every:1.4,col:C(.1,2.4,3),A:C(0,.004,.012),B:C(0,.03,.07),C:C(0,.1,.14),floor:[.01,.04,.07],ve:[.1,.9,1.2],prop:'coral'},
 {id:'sel',name:'A SELVA PROFUNDA',sub:'Rajadas laterais · esporos',g:1,d:1.05,every:2.2,col:C(.5,2.6,.9),A:C(.005,.03,.012),B:C(.02,.14,.05),C:C(.2,.3,.05),floor:[.04,.1,.03],ve:[.4,1.6,.4],prop:'tree'},
 {id:'con',name:'O CONTÁGIO ESTELAR',sub:'Chuva de meteoros',g:.9,d:1,every:1.2,col:C(3,.8,1.8),A:C(.03,.005,.06),B:C(.3,.04,.28),C:C(.1,.35,.55),floor:[.1,.03,.12],ve:[2.2,.5,1.6],prop:'crys'},
 {id:'mar',name:'O MAR DE ESTRELAS',sub:'Gravidade 0,45 · alta inércia',g:.45,d:.85,every:2.2,col:C(1.6,.7,3),A:C(.005,.006,.04),B:C(.06,.04,.3),C:C(.15,.4,.9),floor:[.03,.03,.14],ve:[.8,.6,2.4],prop:'star'},
 {id:'fogo',name:'FOGO FOGANTE',sub:'Do Balacobaco!',g:.95,d:1,every:1.8,dur:12,col:C(3,1.9,.1),A:C(.12,.02,0),B:C(.9,.35,.02),C:C(1.2,.75,.1),floor:[.3,.12,.01],ve:[2.8,1.6,.2],prop:'fire'}];
const DIM={on:null,t:0,tk:0,root:new THREE.Group(),parts:{},wind:0,julioT:0,julioOn:false,hidden:[]};DIM.root.visible=false;scene.add(DIM.root);
const dimFloorMat=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uF:{value:new V3()},uV:{value:new V3()}},vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uT;uniform vec3 uF,uV;varying vec2 vP;${GLSL_NOISE}
 void main(){vec2 p=vP*.06;float n=vn2(p*2.)*.6+vn2(p*6.)*.4;float v=abs(vn2(p*1.6+3.)-.5)*2.;float vein=smoothstep(.12,0.,v)*(.6+.4*sin(uT*2.+n*9.));vec3 c=uF*(.5+n)+uV*vein*.7;float r=length(vP);gl_FragColor=vec4(c*smoothstep(190.,120.,r),1.);}`});
{const fg=new THREE.CircleGeometry(190,64);fg.rotateX(-Math.PI/2);const f=new THREE.Mesh(fg,dimFloorMat);f.position.y=PLAT_Y+.42;DIM.root.add(f);}
(function(){const std=(c,e,i)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:i||1,roughness:.7,flatShading:true});
 const P_={rock:[new THREE.ConeGeometry(4,22,6),std(0x1c0a06,0x7c1d02,.5)],coral:[new THREE.CylinderGeometry(.5,2.2,18,6),std(0x052433,0x0891b2,.6)],tree:[new THREE.CylinderGeometry(2,3.6,60,8),std(0x14240c,0x0c3010,.5)],crys:[new THREE.OctahedronGeometry(5,0),std(0x4a1040,0xd946a8,.9)],star:[new THREE.IcosahedronGeometry(3,0),std(0x1e1b6b,0x6d5cff,1)],fire:[new THREE.ConeGeometry(2.6,18,7),std(0x7a2a00,0xffae00,1.5)]};
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion();for(const k in P_){const im=new THREE.InstancedMesh(P_[k][0],P_[k][1],34);for(let i=0;i<34;i++){const a=i/34*6.283+rnd(-.1,.1),R=rnd(96,170),s=rnd(.6,1.7);q.setFromEuler(new THREE.Euler(k==='tree'?0:rnd(-.25,.25),rnd(0,6),k==='tree'?0:rnd(-.25,.25)));m4.compose(v3(Math.cos(a)*R,PLAT_Y+(k==='star'?rnd(4,60):k==='tree'?24:6*s),Math.sin(a)*R),q,v3(s,s*rnd(.8,1.6),s));im.setMatrixAt(i,m4);}im.visible=false;im.frustumCulled=false;DIM.root.add(im);DIM.parts[k]=im;}
 // Julio, a lenda do Fogo Fogante
 const J=new THREE.Group();J.visible=false;DIM.root.add(J);DIM.J=J;J.position.set(0,PLAT_Y+.42,0);const disc=mesh(new THREE.CylinderGeometry(7,7.6,.6,24),std(0x3b1a05,0xffae00,.4),0,.3,0);J.add(disc);J.add(meshR(new THREE.TorusGeometry(7,.14,6,60),new THREE.MeshBasicMaterial({color:C(2.8,2,.3)}),0,.62,0,Math.PI/2));
 const tex=canvasTex(32,48,(g)=>{g.imageSmoothingEnabled=false;const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};R('#2b1608',10,3,12,5);R('#d69a6a',10,6,12,11);R('#2b1608',9,5,2,6);R('#2b1608',21,5,2,6);R('#111827',11,9,4,3);R('#111827',17,9,4,3);R('#111827',15,10,2,1);R('#fff',13,14,6,2);R('#f97316',8,18,16,14);R('#fde047',14,20,4,8);R('#fb923c',15,17,2,3);R('#d69a6a',5,19,3,11);R('#d69a6a',24,12,3,10);R('#d69a6a',24,9,4,4);R('#1e3a8a',9,32,6,11);R('#1e3a8a',17,32,6,11);R('#f8fafc',8,43,7,3);R('#f8fafc',17,43,7,3);});tex.magFilter=THREE.NearestFilter;
 const ju=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,alphaTest:.4}));ju.scale.set(2.2,3.3,1);ju.position.set(0,2.3,0);J.add(ju);DIM.ju=ju;
 const st=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#6b3a12';g.fillRect(0,0,w,h);g.strokeStyle='#2c1503';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);g.fillStyle='#ffe9b0';g.font='bold 33px Verdana,sans-serif';g.textAlign='center';['foi essa lenda que','inventou essa dimensão','muito do Balacobaco'].forEach((s,i)=>g.fillText(s,w/2,62+i*44));g.fillStyle='#ffae00';g.font='bold 66px Arial';g.fillText('⬅',w/2,232);});
 const sg=new THREE.Group();sg.position.set(3.4,0,0);sg.add(mesh(new THREE.BoxGeometry(.25,2.4,.25),std(0x4a2508,0),0,1.6,-.1),mesh(new THREE.PlaneGeometry(3.4,1.7),new THREE.MeshBasicMaterial({map:st,side:THREE.DoubleSide}),0,3,0));J.add(sg);DIM.sign=sg;})();
uHud('<div id="uJulio" hidden></div>');uDoc('#uJulio{position:absolute;transform:translate(-50%,-100%);max-width:260px;padding:10px 14px;background:#fff7e0;color:#4a1d00;border:3px solid #ffae00;border-radius:14px;font:700 14px/1.35 var(--body);pointer-events:none;text-align:center}#uJulio[hidden]{display:none}#uDim{position:absolute;left:50%;top:33%;transform:translateX(-50%);text-align:center;font:700 clamp(22px,3vw,44px)/1 var(--display);letter-spacing:.2em;color:#fff;text-shadow:0 0 22px currentColor;opacity:0;transition:opacity .35s;pointer-events:none}#uDim small{display:block;margin-top:10px;font-size:14px;letter-spacing:.14em}#uMorse{position:absolute;left:50%;top:27%;transform:translateX(-50%);padding:6px 16px;background:#000;border:1px solid #8b5cf6;color:#e9d5ff;font:700 20px/1.2 monospace;letter-spacing:.2em;pointer-events:none}#uMorse[hidden]{display:none}');uHud('<div id="uDim"></div>');
function dimStart(force){const D=force?DIMS.find(d=>d.id===force):Math.random()<1/200?DIMS[5]:DIMS[Math.random()*5|0];if(DIM.on)dimEnd(true);DIM.on=D;DIM.t=D.dur||10;DIM.tk=1.2;DIM.wind=0;DIM.julioOn=false;P.iframe=Math.max(P.iframe,1.2);P.inv=Math.max(P.inv,1.2);clearBullets();flash(.9,.7);glitchScreen(.35);sfx('rift');sfx('portal');shake=1.2;
 domeSet(D.A,D.B,D.C,D.id==='mar'?.4:1);DIM.root.visible=true;for(const k in DIM.parts)DIM.parts[k].visible=k===D.prop;DIM.J.visible=D.id==='fogo';const u=dimFloorMat.uniforms;u.uF.value.fromArray(D.floor);u.uV.value.fromArray(D.ve);
 DIM.fog=[scene.fog.color.getHex(),scene.fog.density];scene.fog.color.copy(D.B).multiplyScalar(.35);scene.fog.density=D.id==='abi'?.012:.004;
 DECOR.forEach(o=>o.visible=false);tileIM.visible=false;emblem.visible=false;const e=$('uDim');e.innerHTML=D.name+'<small>'+D.sub+'</small>';e.style.color='#'+D.col.clone().multiplyScalar(.34).getHexString();e.style.opacity=1;setTimeout(()=>e.style.opacity=0,1900);}
function dimEnd(quiet){if(!DIM.on)return;DIM.on=null;DIM.root.visible=false;scene.fog.color.setHex(DIM.fog[0]);scene.fog.density=DIM.fog[1];DECOR.forEach(o=>o.visible=!voidMode);tileIM.visible=true;$('uJulio').hidden=true;P.iframe=Math.max(P.iframe,1.2);if(!quiet){clearBullets();flash(.8,.6);glitchScreen(.25);sfx('rift');}}
{const gg=getGround;getGround=function(x,z,y){if(DIM.on)return PLAT_Y+.45+(DIM.on.id==='fogo'&&Math.hypot(x,z)<7?.6:0);return gg(x,z,y);};}
{const cg=cheapGround;cheapGround=function(x,z){return DIM.on?PLAT_Y+.4:cg(x,z);};}
// gravidade e arrasto da dimensão (e de outros módulos, via U_PHYS)
const U_PHYS={g:1,d:1};
{const up=updatePlayer;updatePlayer=function(dt){const D=DIM.on,vx=P.vel.x,vy=P.vel.y,vz=P.vel.z;up(dt);if(P.dead)return;const g=U_PHYS.g*(D?D.g:1),d=U_PHYS.d*(D?D.d:1);
 if(g!==1&&!P.onGround){if(!P.flying)P.vel.y+=44*(1-g)*dt;else if(g>1)P.vel.y-=10*(g-1)*dt;}
 if(d>1){const k=Math.max(0,1-(d-1)*dt*3.2);P.vel.x*=k;P.vel.z*=k;if(P.flying)P.vel.y*=k;}
 else if(d<1&&P.dashT<=0&&!P.onGround){const k=Math.min(.9,(1-d)*5);P.vel.x=lerp(P.vel.x,vx,k);P.vel.z=lerp(P.vel.z,vz,k);if(P.flying)P.vel.y=lerp(P.vel.y,vy,k);}};}
{const sc=statsCalc;statsCalc=function(){sc();if(DIM.julioT>0){STATS.dmg*=1.2;STATS.fly*=1.2;STATS.run*=1.2;}};}
function dimTick(dt){const D=DIM.on;const t=clock.elapsedTime;DIM.julioT=Math.max(0,DIM.julioT-dt);const tgt=D?1:DV.dark;const u=DOME.material.uniforms;u.uO.value=D?1:lerp(u.uO.value,tgt,Math.min(1,dt*2));DOME.visible=u.uO.value>.01;u.uT.value=t;DOME.position.copy(camera.position);
 if(!D)return;dimFloorMat.uniforms.uT.value=t;tileIM.visible=false;emblem.visible=false;if(CN.on)return;DIM.t-=dt;DIM.tk-=dt;const B=G.boss;if(!B||B.id!=='devorador'||B.dying){dimEnd(true);return;}
 const pp=P.pos,fl=PLAT_Y+.5;
 if(DIM.tk<=0){DIM.tk=D.every;const col=D.col;
  if(D.id==='sub')for(let k=0;k<3;k++){const x=pp.x+P.vel.x*.5+rnd(-16,16)*(k>0),z=pp.z+P.vel.z*.5+rnd(-16,16)*(k>0);dimBlast(v3(x,fl,z),3.4,.9,col,90,26);}
  else if(D.id==='abi')for(let k=0;k<5;k++){const a=Math.random()*6.283;bullet(pp.x+Math.cos(a)*rnd(6,22),fl,pp.z+Math.sin(a)*rnd(6,22),0,rnd(7,12),0,{col,dmg:65,r:rnd(.8,1.5),life:6,home:.35});}
  else if(D.id==='sel'){const a=Math.random()*6.283;DIM.wx=Math.cos(a)*34;DIM.wz=Math.sin(a)*34;DIM.wind=.8;sfx('whoosh',.8);for(let k=0;k<4;k++)dimBlast(v3(pp.x+rnd(-14,14),pp.y+rnd(0,5),pp.z+rnd(-14,14)),3,1.2,col,75,0);}
  else if(D.id==='con')for(let k=0;k<6;k++){const x=pp.x+rnd(-26,26),z=pp.z+rnd(-26,26);bullet(x-18,fl+44,z-9,18,-38,9,{col,dmg:75,r:.9,life:3});}
  else if(D.id==='mar'){const c=pChest(new V3());const n=22,ph=Math.random();for(let k=0;k<n;k++){if(k%n<4)continue;const a=(k/n+ph)*6.283;bullet(c.x+Math.cos(a)*24,c.y+Math.sin(a*2)*3,c.z+Math.sin(a)*24,0,0,0,{col,delay:.8,ret:16,dmg:70,r:.55,life:4});}sfx('chime');}
  else{shockRing(v3(0,fl,0),90,24,70,col);sfx('whoosh',.5);for(let k=0;k<14;k++){const a=k/14*6.283;bullet(0,fl+1.2,0,Math.cos(a)*18,rnd(0,5),Math.sin(a)*18,{col,dmg:60,r:.6,life:5});}}}
 if(D.id==='sel'&&DIM.wind>0){DIM.wind-=dt;P.vel.x+=DIM.wx*dt*1.6;P.vel.z+=DIM.wz*dt*1.6;}
 if(Math.random()<.7)emit(pp.x+rnd(-30,30),pp.y+rnd(-6,20),pp.z+rnd(-30,30),0,D.id==='abi'||D.id==='sub'||D.id==='fogo'?rnd(1,5):-rnd(0,2),0,D.col,rnd(.2,.5),2);
 if(D.id==='fogo'){DIM.ju.position.y=2.3+Math.abs(Math.sin(t*5))*.35;const near=Math.hypot(pp.x,pp.z)<6&&pp.y<PLAT_Y+7;if(near&&!DIM.julioOn){DIM.julioOn=true;DIM.julioT=15;statsCalc();sfx('stinger');burst(pChest(new V3()),COL.gold,80,12,.8,1.2);toast('BÊNÇÃO DO JULIO<small>+20% de dano e velocidade · 15 s</small>',3);const e=$('uJulio');e.textContent='"E aí, tá pegando fogo bicho! Toma essa bênção aí!"';e.hidden=false;setTimeout(()=>e.hidden=true,5200);}
  const e=$('uJulio');if(!e.hidden){const q=tmpA.set(0,PLAT_Y+5,0).project(camera);e.style.display=q.z<1?'':'none';e.style.left=(q.x*.5+.5)*innerWidth+'px';e.style.top=(-q.y*.5+.5)*innerHeight+'px';}
  if(near){P.iframe=Math.max(P.iframe,.1);}}
 if(DIM.t<=0)dimEnd();}
function dimBlast(p,r,delay,col,dmg,h){telegraph(p.clone().setY(p.y-.2),r,delay,col);let t=0;addFx({update(dt){t+=dt;if(t<delay)return true;burst(p,col,34,h?24:12,.8,1,h?14:0);if(h)dfColumn(p.clone(),col,r*.8,h,.7);sfx('boom',.3);const dy=P.pos.y+1-p.y;if(!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<r&&(h?dy>-1&&dy<h:Math.abs(dy)<r+1))hurtPlayer(dmg,p);return false;}});}

// =====================================================================
//  COMBATE
// =====================================================================
const DV={dark:0,zoom:1,intro:null,rift:null,line:null,debris:null,holes:[],marks:[],sing:null,corner:[]};
DV.rift=(()=>{const m=riftMatBase.clone();m.fragmentShader=m.fragmentShader.replace(/}\s*$/,"gl_FragColor.rgb*=.42;}");const ms=new THREE.Mesh(riftGeo,m);ms.position.set(0,150,-300);ms.visible=false;scene.add(ms);const gl=glowSprite(C(1.2,.4,2.6),1);ms.add(gl);return {ms,m,open:0};})();
DV.line=new THREE.Mesh(beamGeo,addMat(C(3,.2,.9),.8));DV.line.visible=false;scene.add(DV.line);
DV.debris=(()=>{const g=new THREE.Group();g.visible=false;scene.add(g);const mt=new THREE.MeshStandardMaterial({color:0x2b1840,emissive:0x1a0630,flatShading:true,roughness:.9});for(let i=0;i<46;i++){const m=mesh(new THREE.DodecahedronGeometry(rnd(.3,1.6),0),mt);m.position.set(rnd(-75,75),PLAT_Y+rnd(-2,4),rnd(-75,75));m.userData={s:rnd(.6,2.4),r:rnd(-1,1)};g.add(m);}return g;})();
function dvPortal(p,dir,life,s){const m=riftMatBase.clone(),ms=new THREE.Mesh(riftGeo,m);ms.position.copy(p);ms.lookAt(p.clone().add(dir));ms.scale.setScalar(s||1.6);m.uniforms.uSeed.value=Math.random()*40;scene.add(ms);let t=0;const o={ms,dead:false};addFx({update(dt){t+=dt;m.uniforms.uTime.value=clock.elapsedTime;m.uniforms.uOpen.value=Math.min(1,t*4)*clamp((life-t)*3,0,1);if(t>=life||o.dead){scene.remove(ms);m.dispose();return false;}return true;}});return o;}
function dvGuide(a,b,dur,col){const m=new THREE.Mesh(beamGeo,addMat(col||C(3,.3,1.4),.6));m.position.copy(a);m.lookAt(b);const L=a.distanceTo(b);scene.add(m);let t=0;addFx({update(dt){t+=dt;m.scale.set(.18,.18,L);m.material.opacity=.35+.35*Math.sin(t*40);if(t>=dur){scene.remove(m);m.material.dispose();return false;}return true;}});}
function dvClear(){if(DV.sing){scene.remove(DV.sing.g);DV.sing=null;}DV.marks.length=0;DV.corner.forEach(c=>c.o.dead=true);DV.corner.length=0;U_PHYS.pull=null;}
MAKERS[5]=(mk=>function(){const B=mk();const S=B.segs,N=S.length,head=S[0],hv=B.chains[0].hv;DV.B=B;
 // anéis de energia por segmento (acendem um a um na entrada)
 const rg=new THREE.TorusGeometry(1.12,.11,6,20),ri=new THREE.InstancedMesh(rg,new THREE.MeshBasicMaterial({color:0xffffff}),N);ri.frustumCulled=false;ri.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);B.g.add(ri);B.rings=ri;B.lit=1;const m4=new THREE.Matrix4(),cc=new THREE.Color();
 const ws=B.writeSegs;B.writeSegs=()=>{ws();const t=clock.elapsedTime;for(let i=0;i<N;i++){B.body.getMatrixAt(i,m4);ri.setMatrixAt(i,m4);const on=(N-1-i)/(N-1)<=B.lit;const p=on?.6+.4*Math.sin(t*6-i*.35):0.04;if(i%2)cc.setRGB(.3*p,2.6*p,3*p);else cc.setRGB(3*p,.4*p,2.2*p);ri.setColorAt(i,cc);}ri.instanceMatrix.needsUpdate=true;ri.instanceColor.needsUpdate=true;};
 B.anim=(dt)=>{chain(S,0,N-1,2.8);B.writeSegs();B.jaw=lerp(B.jaw,B.jawT||0,Math.min(1,dt*5));};
 B.teleport=(p,d)=>{S.forEach((s,i)=>s.p.copy(p).addScaledVector(d,-i*.25));hv.copy(d).multiplyScalar(20);};
 B.dmgMod=(d,o,at)=>{const headHit=at.distanceTo(head.p)<7;if(headHit)return B.mode==='ult'?d*1.5:d;if(Math.random()<.12)dmgText(at.clone().add(v3(0,1.5,0)),'BLINDAGEM','weak');return d*.6;};
 B.chips=()=>{const c=[['CABEÇA 100% · CORPO −40%','#e9d5ff']];if(B.mode==='ult')c.push(['FENDA NA CABEÇA · DANO +50%','#fde047']);if(DIM.on)c.push([DIM.on.name+' · '+DIM.t.toFixed(0)+' s','#a5f3fc']);if(DIM.julioT>0)c.push(['BÊNÇÃO DO JULIO +20%','#ffae00']);if(B.mode==='tired')c.push(['EXAUSTO','#86efac']);return c;};
 B.split=()=>{};B.phases=[{at:.65,fn(){B.dimT=22;dimStart();dvRoar(B,'COLAPSO GRAVITACIONAL');}},{at:.25,fn(){B.dimT=22;dimStart();dvCorners();dvRoar(B,'FOME ABSOLUTA');}}];
 const setM=(m)=>{B.mode=m;B.mt=0;B.n=0;};B.setM=setM;
 B.reset=()=>{dimEnd(true);dvClear();setM('circle');B.dimT=22;B.frz=false;B.jawT=0;if(B.phase>=3)dvCorners();};B.cleanup=()=>{dimEnd(true);dvClear();B.jawT=0;};
 const rv=()=>v3(rnd(-1,1),rnd(-.15,.5),rnd(-1,1)).normalize();
 const go=(tgt,sp,turn,dt)=>steer(head.p,hv,tgt,sp,turn,dt);
 B.ai=dt=>{const ph=B.phase,vs=[1,1.15,1.3][ph-1]||1.3,pc=pChest(new V3());B.mt+=dt;const mt=B.mt;
  if(ph>1){B.dimT-=dt;if(B.dimT<=0&&!DIM.on){B.dimT=22;dimStart();}
   // Mandíbulas do Abismo: punem quem paira imóvel
   const sp=Math.hypot(P.vel.x,P.vel.y,P.vel.z);B.hov=!P.onGround&&sp<5?(B.hov||0)+dt:0;if(B.hov>.9){B.hov=-.6;const c=pc.clone();for(const s of [-1,1]){const g=mesh(new THREE.ConeGeometry(1.4,7,6),addMat(C(1.4,.3,2.6),.5));g.position.copy(c).add(v3(0,s*9,0));g.rotation.x=s>0?Math.PI:0;scene.add(g);let t=0;addFx({update(d2){t+=d2;g.position.y=c.y+s*(t<.55?9-t*3:lerp(7,2,Math.min(1,(t-.55)/.12)));if(t>.72){if(s>0&&!P.dead&&P.pos.distanceTo(tmpA.copy(c).setY(c.y-1.2))<3.2)hurtPlayer(110,c,{unblockable:true});burst(c,COL.purple,20,10,.5,.7);uKill(g);return false;}return true;}});}toast('MANDÍBULAS DO ABISMO<small>não fique parado no ar</small>',.8);}}
  if(ph===3){B.cs=(B.cs||0)-dt;for(const c of DV.corner){const v=tmpA.subVectors(c.p,P.pos),d=v.length();if(d<60)P.vel.addScaledVector(v.normalize(),5*dt);}if(B.cs<=0){B.cs=.9;for(const c of DV.corner){const d=aimDir(c.p).clone().add(v3(rnd(-.4,.4),rnd(-.3,.3),rnd(-.4,.4))).normalize().multiplyScalar(rnd(15,24));bullet(c.p.x,c.p.y,c.p.z,d.x,d.y,d.z,{col:C(2.4,.5,2.4),dmg:55,r:.5,life:6,spin:rnd(-.4,.4)});}}
   if(B.hp<B.maxHp*.05&&!B.frz){B.frz=true;setM('frenzy');}}
  // rastro estelar que explode
  for(let i=DV.marks.length-1;i>=0;i--){const k=DV.marks[i];k.t-=dt;if(Math.random()<.35)emit(k.p.x,k.p.y,k.p.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),COL.cyan,.5,.4);if(k.t<=0){DV.marks.splice(i,1);burst(k.p,COL.purple,16,9,.5,.9);if(!P.dead&&k.p.distanceTo(pc)<3.4)hurtPlayer(70,k.p);}}
  switch(B.mode){
   case 'circle':{B.jawT=0;B.ang+=dt*.5*vs;const R=46;go(v3(P.pos.x*.4+Math.sin(B.ang)*R,PLAT_Y+18+Math.sin(B.t*.8)*9,P.pos.z*.4+Math.cos(B.ang)*R),40*vs,2.2,dt);
    if(mt>(ph===1?2.2:1.5)){const L=ph===1?['charge','orbit','shards','charge']:ph===2?['charge','sing','hyper','shards','orbit']:['hyper','ult','charge','shards','sing'];let m;do m=L[Math.random()*L.length|0];while(m===B.last&&L.length>1);B.last=m;setM(m);}break;}
   case 'charge':if(!B.n){if(mt<.1&&!B.po){const lead=pc.clone().addScaledVector(P.vel,.45);const from=pc.clone().addScaledVector(rv(),40);if(from.y<PLAT_Y+4)from.y=PLAT_Y+4;B.ct=lead.clone().addScaledVector(tmpE.subVectors(lead,from).normalize(),34);B.po=from;dvPortal(from,lead.clone().sub(from),1.6,2);dvGuide(from,B.ct,.7);sfx('rift');}
     go(tmpD.copy(head.p).add(tmpE.set(0,30,0)),40*vs,2,dt);if(mt>.7){B.n=1;B.mt=0;const d=B.ct.clone().sub(B.po).normalize();B.teleport(B.po,d);sfx('roar',.7);B.jawT=1;}}
    else{go(B.ct,96*vs,9,dt);B.tr=(B.tr||0)-dt;if(B.tr<=0){B.tr=.07;DV.marks.push({p:head.p.clone(),t:1.2});}if(mt>1.1||head.p.distanceTo(B.ct)<6){B.po=null;B.jawT=0;setM('circle');}}break;
   case 'orbit':{const k=mt/5,R=lerp(44,13,k);B.ang+=dt*(1.1+k*1.4)*vs;go(v3(P.pos.x+Math.sin(B.ang)*R,Math.max(PLAT_Y+4,P.pos.y+2+Math.sin(mt*2)*5),P.pos.z+Math.cos(B.ang)*R),(58+k*16)*vs,5,dt);B.sc=(B.sc||0)-dt;if(B.sc<=0){B.sc=.28;const s=S[8+Math.random()*(N-10)|0];aimedFan(s.p,1,0,20,{col:C(.4,2.4,3),dmg:55,r:.45},false);}if(mt>5)setM('circle');break;}
   case 'shards':B.ang+=dt*.7;go(v3(Math.sin(B.ang)*42,PLAT_Y+20,Math.cos(B.ang)*42),46*vs,2.4,dt);if(mt>B.n*.9+.5&&B.n<3){B.n++;for(let i=3;i<N-1;i+=ph===1?3:2){const t0=tmpA.subVectors(S[i-1].p,S[i+1].p).normalize(),sd=tmpB.crossVectors(t0,UP).normalize();for(const s of [-1,1])bullet(S[i].p.x,S[i].p.y,S[i].p.z,sd.x*s*19,sd.y*s*19-1.5,sd.z*s*19,{col:s>0?C(2.4,.5,2.6):C(.4,2.4,3),dmg:55,r:.5,life:5});}sfx('zap');}if(mt>3.4)setM('circle');break;
   case 'sing':if(!DV.sing){const g=new THREE.Group();g.position.set(0,PLAT_Y+11,0);g.add(new THREE.Mesh(new THREE.SphereGeometry(3.4,28,20),new THREE.MeshBasicMaterial({color:0})));for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(4.2+k*1.5,.16,6,60),addMat(k%2?C(.4,2,3):C(2,.5,3),.8));r.rotation.set(1.2+k*.25,k,0);g.add(r);}g.add(glowSprite(C(1.6,.4,3),18));scene.add(g);DV.sing={g,cd:0};sfx('drone');toast('SINGULARIDADE DEVORADORA',1.1);}
    else{const s=DV.sing,g=s.g;s.cd-=dt;g.children.forEach((c,i)=>{if(i)c.rotation.z+=dt*(1+i);});const v=tmpA.subVectors(g.position,pc),d=v.length();P.vel.addScaledVector(v.normalize(),clamp(64-d*.6,12,52)*dt);if(d<4.4&&s.cd<=0){s.cd=1;hurtPlayer(135,g.position,{unblockable:true});P.dashCd=Math.max(P.dashCd,2);toast('DASH TRAVADO',.9);}
     if(Math.random()<.9){const q=rv();emit(g.position.x+q.x*22,g.position.y+q.y*22,g.position.z+q.z*22,-q.x*30,-q.y*30,-q.z*30,COL.purple,.6,.6);}}
    B.ang+=dt*.9;go(v3(Math.sin(B.ang)*40,PLAT_Y+16,Math.cos(B.ang)*40),52*vs,3,dt);B.sc=(B.sc||0)-dt;if(B.sc<=0){B.sc=.5;aimedFan(head.p,3,.2,22,{col:C(2.4,.5,2.6),dmg:60},true);}if(mt>6){scene.remove(DV.sing.g);DV.sing=null;setM('circle');}break;
   case 'hyper':{const max=ph===3?5:3;if(!B.hp2||mt<.02){B.hp2=1;}
     if(!B.hA){if(B.n>=max){B.hp2=0;setM('circle');break;}B.n++;const d=rv();d.y*=.6;d.normalize();B.hA=pc.clone().addScaledVector(d,-42);B.hB=pc.clone().addScaledVector(P.vel,.25).addScaledVector(d,44);for(const q of [B.hA,B.hB])if(q.y<PLAT_Y+3)q.y=PLAT_Y+3;B.hd=B.hB.clone().sub(B.hA).normalize();dvPortal(B.hA,B.hd,1.5,1.8);dvPortal(B.hB,B.hd,1.7,1.8);dvGuide(B.hA,B.hB,.5);B.ht=0;B.hg=false;sfx('rift');}
     B.ht+=dt;if(B.ht<.5){if(!B.hg)go(tmpD.copy(head.p).addScaledVector(hv,.4),34,2,dt);}else{if(!B.hg){B.hg=true;B.teleport(B.hA,B.hd);sfx('whoosh',.6);}go(tmpD.copy(B.hB).addScaledVector(B.hd,30),112*vs,12,dt);if(B.ht>1.2||head.p.distanceTo(B.hB)<6)B.hA=null;}break;}
   case 'ult':{B.jawT=1;go(v3(0,PLAT_Y+24,-34),30,3,dt);if(!B.n){B.n=1;sfx('roar',.35);toast('DEVORADOR DE MUNDOS<small>a fenda na cabeça recebe +50% de dano</small>',2);}if(mt>.9){const v=tmpA.subVectors(head.p,pc),d=v.length();P.vel.addScaledVector(v.normalize(),clamp(40-d*.25,10,30)*dt);B.sc=(B.sc||0)-dt;if(B.sc<=0){B.sc=.42;const c=pc.clone(),n=26,h=Math.random()*6.283,gap=1.1;for(let k=0;k<n;k++){const a=k/n*6.283;if(Math.abs(wrapA(a-h))<gap*.5)continue;bullet(c.x+Math.cos(a)*34,c.y,c.z+Math.sin(a)*34,-Math.cos(a)*17,0,-Math.sin(a)*17,{col:B.n++%2?C(.4,2.4,3):C(2.6,.5,2.4),dmg:60,r:.5,life:3.4});}}
     if(Math.random()<.9){const q=rv();emit(head.p.x+q.x*26,head.p.y+q.y*26,head.p.z+q.z*26,-q.x*34,-q.y*34,-q.z*34,COL.cyan,.6,.6);}}if(mt>7.9){B.jawT=0;setM('circle');}break;}
   case 'frenzy':{if(!B.hA){if(B.n>=5){setM('tired');sfx('drone');break;}B.n++;const d=rv();B.hA=pc.clone().addScaledVector(d,-38);B.hB=pc.clone().addScaledVector(d,34);if(B.hA.y<PLAT_Y+3)B.hA.y=PLAT_Y+3;if(B.hB.y<PLAT_Y+3)B.hB.y=PLAT_Y+3;B.hd=B.hB.clone().sub(B.hA).normalize();dvGuide(B.hA,B.hB,.35);B.ht=0;B.hg=false;}B.ht+=dt;if(B.ht>.35){if(!B.hg){B.hg=true;B.teleport(B.hA,B.hd);sfx('roar',.9);}go(tmpD.copy(B.hB).addScaledVector(B.hd,30),140,14,dt);if(B.ht>.95)B.hA=null;}break;}
   case 'tired':go(v3(0,PLAT_Y+9,0),14,2,dt);B.vulnT=Math.max(B.vulnT,.2);if(mt>2.5){B.hA=null;setM('circle');}break;}
  if(head.p.y<PLAT_Y+1.5)head.p.y=PLAT_Y+1.5;};
 B.contact=105;
 B.arrival=()=>({blendIn:0,skip:false,bars:false,shots:[{d:.35,fov:75,on(){fadeTo(0,.3);B.g.visible=false;B.teleport(v3(0,-200,-300),v3(0,1,0));},cam:(k,t,O,L)=>{O.copy(camera.position);camera.getWorldDirection(tmpA);L.copy(O).addScaledVector(tmpA,10);}}]});
 return B;})(MAKERS[5]);
function dvRoar(B,txt){sfx('roar',.4);shake=1.6;toast(txt,2);B.setM('circle');}
function dvCorners(){DV.corner.forEach(c=>c.o.dead=true);DV.corner.length=0;for(const [x,z] of [[-52,-52],[52,-52],[-52,52],[52,52]]){const p=v3(x,PLAT_Y+13,z);DV.corner.push({p,o:dvPortal(p,v3(-x,0,-z),9999,2)});}}

// ---------- entrada: tudo sai do relógio do áudio ----------
{const bb=beginBoss;beginBoss=function(i){const r=bb(i);if(i===5&&CN.seq){CN.seq.onEnd=()=>dvIntro();devMusic();}return r;};}// a trilha já começa na cutscene em que ele surge
function dvIntro(){const B=G.boss;if(!DEVM.on)devMusic();B.active=false;B.g.visible=true;B.lit=0;B.hasEnteredCombat=false;B.buildupStarted=false;B.dived=false;B.setM('circle');B.dimT=22;B.frz=false;DV.intro={last:-1};domeSet(C(.012,.004,.03),C(.2,.03,.34),C(.03,.3,.42));restoreTiles(true);toast('...<small>[Enter] avança até o mergulho final</small>',4);}
addEventListener('keydown',e=>{if(DV.intro&&!paused&&!CN.on&&e.code==='Enter'&&devTime()<64){devSeek(63.9);sfx('rift');}});
function dvIntroTick(dt){if(!DV.intro)return;const B=G.boss;if(!B||B.id!=='devorador'){dvIntroStop();return;}if(CN.on)return;DEVM.soft=(DEVM.soft||0)+dt;const t=devTime(),R=DV.rift,S=B.segs;
 R.ms.visible=true;R.ms.lookAt(tmpA.set(0,60,0));R.m.uniforms.uTime.value=clock.elapsedTime;P.hp=Math.min(P.maxHp,P.hp+60*dt);P.fly=FLY_MAX;
 if(t<22){const p=t/22;DV.dark=p*.85;R.open=p*.45;DV.zoom=1;if(Math.random()<.4)emit(R.ms.position.x+rnd(-8,8),R.ms.position.y+rnd(-40,40)*p,R.ms.position.z,rnd(-8,8),rnd(-4,4),rnd(0,14),COL.purple,rnd(1.5,3),1.5);if(DV.intro.last<0){DV.intro.last=0;sfx('drone');}}
 else if(t<BUILDUP_BEAT_TIME){const p=(t-22)/23;DV.dark=.85+.1*p;R.open=.45+p*.55;DV.zoom=1+p*.75;DV.debris.visible=true;
  // silhueta colossal ao fundo, em câmera lenta
  const a=lerp(-1.25,1.25,(p*2)%1)*(p>.5?-1:1);const pv=S[0].p.clone();S[0].p.set(Math.sin(a)*330,90+Math.sin(p*9)*26,-Math.cos(a)*330);if(pv.distanceTo(S[0].p)>60)S.forEach((s,i)=>s.p.copy(S[0].p).add(v3(-Math.sign(a)*-i*2,-i*.3,0)));else B.chains[0].hv.subVectors(S[0].p,pv);B.g.scale.setScalar(1);if(Math.random()<dt*.5){shake=Math.max(shake,.35);sfx('rumble',2);}}
 else if(t<64){if(!B.buildupStarted){B.buildupStarted=true;DV.debris.visible=true;ringFx(R.ms.position.clone(),C(2,.6,3),420,1.6,true);flash(.35,.5);shake=.9;sfx('boom',1);S.forEach((s,i)=>s.p.copy(R.ms.position).add(v3(0,0,-i*2.4)));}
  const p=(t-BUILDUP_BEAT_TIME)/19;R.open=1;DV.zoom=1.75-.35*p;B.lit=Math.min(1,p/.78);const pv=S[0].p.clone();let q;
  if(t<60){const k=(t-45)/15,a=Math.PI+k*Math.PI*5,Rr=lerp(150,92,k);q=v3(Math.sin(a)*Rr,lerp(120,36,k)+Math.sin(a*2)*8,Math.cos(a)*Rr);}
  else{const k=(t-60)/4;q=v3(0,lerp(36,120,easeIO(k)),-60+k*20);B.jawT=1;for(let n=0;n<5;n++){const d=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();emit(S[0].p.x+d.x*50,S[0].p.y+d.y*50,S[0].p.z+d.z*50,-d.x*60,-d.y*60,-d.z*60,COL.purple,1.2,.8);}shake=Math.max(shake,.2+k*.3);}
  const pr=1-Math.pow(.02,dt);S[0].p.lerp(q,pr);B.chains[0].hv.subVectors(S[0].p,pv).divideScalar(Math.max(dt,.004));}
 else if(t<MAIN_DROP_TIME){const p=(t-64)/2;B.jawT=0;B.lit=1;DV.zoom=1.4;const pv=S[0].p.clone();if(p<.5){S[0].p.lerp(R.ms.position,Math.min(1,dt*6));B.chains[0].hv.subVectors(S[0].p,pv);}else if(!B.dived){B.dived=true;S.forEach(s=>s.p.set(0,-400,0));sfx('whoosh',.8);}
  DV.line.visible=p>.25;const a=v3(-30,PLAT_Y+60,-120),b=v3(16,PLAT_Y-20,80);DV.line.position.copy(a);DV.line.lookAt(b);DV.line.scale.set(.2+p*.4,.2+p*.4,a.distanceTo(b));DV.line.material.opacity=.4+.4*Math.sin(clock.elapsedTime*40);}
 else if(!B.hasEnteredCombat){B.hasEnteredCombat=true;const a=v3(-30,PLAT_Y+60,-120),b=v3(16,PLAT_Y-20,80),d=b.clone().sub(a).normalize();B.teleport(v3(0,PLAT_Y+6,-10),d);B.ct=v3(10,PLAT_Y+16,60);B.n=1;B.mode='charge';B.mt=0;B.po=null;dvIntroStop(true);uImpact(.15,'#9d00ff');flash(.8,1);sfx('boom',2.2);sfx('roar',.4);breakTiles(v3(0,0,0),12,12);burst(v3(0,PLAT_Y+2,0),COL.purple,140,30,1.2,1.8);shake=1.8;B.active=true;B.t=0;P.inv=1.2;
  cineCard(B.no,'DEVORADOR DO MULTIVERSO',B.title);$('card').classList.add('gl');$('cine')&&setTimeout(()=>{cineCard(null);$('card').classList.remove('gl');},3200);}}
function dvIntroStop(keep){DV.intro=null;DV.zoom=1;DV.dark=0;DV.rift.ms.visible=false;DV.line.visible=false;DV.debris.visible=false;if(G.bosses&&G.bosses[5])G.bosses[5].lit=1;if(!keep)devMusicStop();}
uDoc('#card.gl{animation:herJit .1s steps(2) infinite;filter:drop-shadow(5px 0 #ff00c8) drop-shadow(-5px 0 #00e5ff)}#uImp{position:absolute;inset:0;pointer-events:none;background:#fff;mix-blend-mode:difference;opacity:0}');uHud('<div id="uImp"></div>');
// impact-frame: congela com cores invertidas
function uImpact(dur,hex){hitStop=Math.max(hitStop,dur*1.2);const g=$('game');const f0=g.style.filter;g.style.filter='grayscale(1) contrast(6) invert(1)';const im=$('uImp');im.style.background=hex;im.style.opacity=.85;setTimeout(()=>{g.style.filter=f0&&f0!=='none'?f0:'none';im.style.opacity=0;},dur*1000);}
{const uc=updateCamera;updateCamera=function(dt,blend){const z=DV.zoom;if(z>1.01&&!blend){camDist*=1;const d0=camDist;uc(dt,blend);const t=tmpA.set(P.pos.x,P.pos.y+1.9,P.pos.z);camera.position.sub(t).multiplyScalar(z).add(t);const gy=getGround(camera.position.x,camera.position.z,camera.position.y)+.6;if(camera.position.y<gy)camera.position.y=gy;}else uc(dt,blend);};}
U_TICKS.push(function dvTick(dt){dvIntroTick(dt);dimTick(dt);
 if(DV.debris.visible)for(const m of DV.debris.children){m.position.y+=dt*m.userData.s;m.rotation.x+=dt*m.userData.r;m.rotation.y+=dt*.4;if(m.position.y>PLAT_Y+40)m.position.y=PLAT_Y-2;}
 const R=DV.rift;if(R.ms.visible){R.m.uniforms.uOpen.value=R.open;R.ms.scale.set(3+R.open*22,4+R.open*30,1);}});
{const sp=setPaused;setPaused=function(v){sp(v);if(DEVM.on&&DEVM.file&&paused===v){if(v)DEVM.el.pause();else DEVM.el.play().catch(()=>{});}};}
