'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 23 — pose, Ascensão e partículas
//  · POSE: pairando no ar (depois de voar) e durante cutscenes o corpo caía na pose procedural de guarda
//    (braço esticado travado). Agora essas situações usam a animação de idle do cavaleiro.
//  · ASCENSÃO: sem os anéis dourados (nem no corpo, nem na cutscene); no lugar, aura de partículas.
//  · PARTÍCULAS: 30 000 em vez de 14 000, turbulência, cintilação em estrela, clarão nas explosões,
//    anel de faíscas, brasas que sobem; cutscenes com câmera "na mão", grão de filme e poeira no ar.
// =====================================================================
{
// ---------- 1) POSE ----------
{const ma=mxApply;mxApply=function(dt,c){
  const hover=P.flying&&c.hs<10&&!(P.airDashT>0);
  const cine=CN.on||(window.U17&&(U17.pro||U17.ini));
  if((hover||cine)&&!c.atk&&!P.blocking&&!P.dead&&!c.aim)c=Object.assign({},c,{ground:true,fight:false,runAmt:0,hs:0});
  return ma(dt,c);};}

// ---------- 2) ASCENSÃO sem anéis + aura ----------
ASC.rings.forEach(r=>{r.visible=false;r.scale.setScalar(.0001);});
{const as=ascShot;ascShot=function(){const s=as.apply(this,arguments),up=s.upd;
  s.upd=function(dt,t){const sa=scene.add,rf=ringFx,dc=dfColumn;dfColumn=function(){};
   // os toros dourados que desciam pelo corpo e os dois anéis do clímax não entram mais na cena
   scene.add=function(...o){const k=o.filter(x=>!(x&&x.isMesh&&x.geometry&&x.geometry.type==='TorusGeometry'));return k.length?sa.apply(this,k):this;};ringFx=function(){};
   try{up.call(this,dt,t);}finally{scene.add=sa;ringFx=rf;dfColumn=dc;}
   const c=v3(P.pos.x,P.pos.y+1.3,P.pos.z);
   // redemoinho de partículas que converge, coluna que sobe e casca que explode
   if(t<1.5)for(let k=0;k<10;k++){const a=t*9+k*.628,R=4.5-t*2.4+rnd(-.3,.3),y=rnd(-1.2,2.6);emit(c.x+Math.cos(a)*R,c.y+y,c.z+Math.sin(a)*R,-Math.sin(a)*R*3-Math.cos(a)*4,rnd(-.5,.5),Math.cos(a)*R*3-Math.sin(a)*4,k%3?COL.purple:COL.gold,.42,.45,0,1);}
   if(t>.5&&t<2.2)for(let k=0;k<2;k++){const a=rnd(0,6.283),R=rnd(.2,1.1);emit(c.x+Math.cos(a)*R,P.pos.y,c.z+Math.sin(a)*R,0,rnd(8,16),0,k%2?COL.pink:COL.purple,.2,.5,0,.5);}
   if(t>1.5&&!s._u23){s._u23=1;for(let k=0;k<160;k++){const d=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();emit(c.x,c.y,c.z,d.x*26,d.y*26,d.z*26,k%3?COL.gold:k%2?COL.pink:COL.purple,.55,1.1,0,2.2);}}};
  return s;};}
U_TICKS.push(function ascAura(dt){if(!ASC.on||CN.on||P.dead)return;const t=clock.elapsedTime,b=P.pos;
 for(let h=0;h<2;h++){const a=t*4.2+h*Math.PI,y=(t*1.6+h*.5)%2.6;emit(b.x+Math.cos(a)*.95,b.y+.1+y,b.z+Math.sin(a)*.95,0,1.4,0,h?COL.gold:COL.pink,.32,.55,0,1);}     // hélice dupla
 if(Math.random()<.7){const a=rnd(0,6.283),R=rnd(1.6,2.6);emit(b.x+Math.cos(a)*R,b.y+rnd(.2,2.6),b.z+Math.sin(a)*R,-Math.sin(a)*2.5,rnd(.2,.8),Math.cos(a)*2.5,Math.random()<.5?COL.purple:COL.cyan,.24,1.1,0,.6);} // poeira orbitando
 if(Math.random()<.35)emit(b.x+rnd(-.6,.6),b.y+.05,b.z+rnd(-.6,.6),rnd(-2,2),.3,rnd(-2,2),COL.gold,.5,.5,0,3);                      // faíscas no chão
 if(Math.random()<.25)emit(b.x+rnd(-.3,.3),b.y+rnd(1.4,2.2),b.z+rnd(-.3,.3),0,rnd(3,6),0,COL.white,.2,.8,-1,.4);});

// ---------- 3) PARTÍCULAS ----------
{const N=30000,old=XP.geo;XP.N=N;XP.head=0;
 XP.pos=new Float32Array(N*3);XP.vel=new Float32Array(N*3);XP.col=new Float32Array(N*3);XP.size=new Float32Array(N);XP.life=new Float32Array(N);XP.max=new Float32Array(N);
 XP.k=new Float32Array(N);XP.grav=new Float32Array(N);XP.drag=new Float32Array(N);XP.seed=new Float32Array(N);XP.st=new Float32Array(N);
 XP.geo=new THREE.BufferGeometry();
 for(const [n,a,s] of [['position',XP.pos,3],['aColor',XP.col,3],['aSize',XP.size,1],['aLife',XP.k,1],['aVel',XP.vel,3],['aSeed',XP.seed,1],['aStr',XP.st,1]]){const b=new THREE.BufferAttribute(a,s);b.setUsage(THREE.DynamicDrawUsage);XP.geo.setAttribute(n,b);}
 XP.pts.geometry=XP.geo;old.dispose();
 // estrela de 4 pontas nas partículas paradas, núcleo mais quente, cor que gira um pouco ao esfriar
 XP.mat.fragmentShader=`uniform float uTime;varying vec3 vC;varying float vL;varying vec2 vDir;varying float vR;varying float vSeed;
 void main(){vec2 c=gl_PointCoord-.5;c.y=-c.y;float r=vR*.5,hl=max(.5-r,0.);
  float a1=dot(c,vDir),p1=dot(c,vec2(-vDir.y,vDir.x));float d=length(vec2(max(abs(a1)-hl,0.),p1))/max(r,.001);
  float star=0.;if(vR>.9&&vSeed>.5){vec2 q=c/max(r,.001);float tw=.6+.4*sin(uTime*13.+vSeed*80.);star=(exp(-abs(q.y)*14.)*max(0.,1.-abs(q.x))+exp(-abs(q.x)*14.)*max(0.,1.-abs(q.y)))*tw*smoothstep(.25,.8,vL);}
  if(d>1.&&star<.01)discard;
  float core=exp(-d*d*10.),halo=exp(-d*d*2.4);float t=vL;
  float mx=max(max(vC.r,vC.g),vC.b);vec3 hot=mix(vC,vec3(mx)*vec3(1.,.97,.93),smoothstep(.75,1.,t)*.75);
  hot=mix(hot,hot.gbr*.35+hot*.75,(1.-t)*.35);                       // ao esfriar, a cor desliza um pouco no matiz
  hot*=mix(.5,1.,smoothstep(0.,.5,t));
  float fade=smoothstep(0.,.3,t);float tw=.82+.18*sin(uTime*21.+vSeed*61.);
  vec3 col=hot*(halo*.45+core*.85)+vec3(1.)*core*.28*smoothstep(.4,1.,t)+hot*star*.9;
  gl_FragColor=vec4(col*fade*tw,1.);}`;
 XP.mat.needsUpdate=true;}
// turbulência: as partículas lentas serpenteiam ao envelhecer (fumaça mágica, brasas)
{const up0=updateParticles;updateParticles=function(dt){up0(dt);const N=XP.N,P_=XP.pos,V=XP.vel,t=clock.elapsedTime,d=Math.min(dt,.05)*7;
  for(let i=0;i<N;i++){if(XP.life[i]<=0)continue;const o=i*3,k=1-XP.k[i],s=XP.seed[i]*6.283;if(k<.15)continue;
   V[o]+=Math.sin(P_[o+1]*.9+t*1.7+s)*d*k;V[o+2]+=Math.cos(P_[o]*.8-t*1.3+s)*d*k;V[o+1]+=Math.sin(P_[o+2]*.7+t*1.1+s)*d*k*.5;}};}
// clarões (sprites aditivos reaproveitados) e anel de faíscas nas explosões grandes
const FL=[];for(let i=0;i<28;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:true}));s.visible=false;s.renderOrder=6;scene.add(s);FL.push({s,t:1,d:.25,R:1});}
let flI=0;function flare(p,c,R,d){const f=FL[flI=(flI+1)%FL.length];f.s.position.copy(p);f.s.material.color.copy(c).multiplyScalar(.6);f.t=0;f.d=d||.25;f.R=R;f.s.visible=true;}
window.flare23=flare;
U_TICKS.push(function flTick(dt){for(const f of FL){if(!f.s.visible)continue;f.t+=dt/f.d;if(f.t>=1){f.s.visible=false;continue;}const e=1-Math.pow(1-f.t,3);f.s.scale.setScalar(f.R*(.4+e*1.1));f.s.material.opacity=(1-f.t)*(1-f.t);}});
{const cf=cineFrame;cineFrame=function(dt){const r=cf(dt);for(const f of FL){if(!f.s.visible)continue;f.t+=dt/f.d;if(f.t>=1){f.s.visible=false;continue;}f.s.scale.setScalar(f.R*(.4+f.t*1.1));f.s.material.opacity=(1-f.t)*(1-f.t);}return r;};}
{const b0=burst;burst=function(p,c,n,speed,life,size,grav){const r=b0.apply(this,arguments);if(!p||!c)return r;const cc=BPAL.on?bpal(c).clone():c;
  if(n>=16)flare(p,cc,Math.min(26,size*(3+n*.05)),Math.min(.45,.15+n*.002));
  if(n>=30){XP.str=1.2;const M=Math.min(60,n*.4|0),a0=Math.random()*6.283;for(let k=0;k<M;k++){const a=a0+k/M*6.283;emit(p.x,p.y,p.z,Math.cos(a)*speed*1.6,rnd(-.4,.4),Math.sin(a)*speed*1.6,k%4?cc:COL.white,size*.22,life*.55,0,3);}XP.str=.6;}
  if(n>=20){const M=Math.min(20,n*.15|0);for(let k=0;k<M;k++)emit(p.x+rnd(-.5,.5),p.y+rnd(-.3,.3),p.z+rnd(-.5,.5),rnd(-1.5,1.5),rnd(1.5,4),rnd(-1.5,1.5),cc,size*.18,life*rnd(1.6,2.6),-.6,1.2);}
  return r;};}

// ---------- 4) CUTSCENES: câmera na mão, grão de filme, poeira no ar, transição de luz ----------
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#u23grain{position:fixed;inset:-50%;z-index:40;pointer-events:none;opacity:0;transition:opacity .6s;mix-blend-mode:overlay;background-size:256px 256px;animation:u23g .9s steps(6) infinite}
#u23grain.on{opacity:.16}
#u23vig{position:fixed;inset:0;z-index:39;pointer-events:none;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(10,0,25,.55) 100%)}
#u23vig.on{opacity:1}
#u23leak{position:fixed;inset:0;z-index:41;pointer-events:none;opacity:0;background:linear-gradient(100deg,transparent 20%,rgba(255,170,230,.35) 45%,rgba(160,120,255,.25) 55%,transparent 80%);mix-blend-mode:screen}
#u23leak.go{animation:u23l .7s ease-out}
@keyframes u23g{0%{transform:translate(0,0)}20%{transform:translate(-8%,4%)}40%{transform:translate(5%,-7%)}60%{transform:translate(-3%,9%)}80%{transform:translate(9%,2%)}100%{transform:translate(0,0)}}
@keyframes u23l{0%{opacity:0;transform:translateX(-40%)}30%{opacity:1}100%{opacity:0;transform:translateX(40%)}}`}));
{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}g.putImageData(im,0,0);
 const gr=document.createElement('div');gr.id='u23grain';gr.style.backgroundImage=`url(${c.toDataURL()})`;document.body.appendChild(gr);
 const vg=document.createElement('div');vg.id='u23vig';document.body.appendChild(vg);const lk=document.createElement('div');lk.id='u23leak';document.body.appendChild(lk);}
let cineWas=false;
{const ns=nextShot;nextShot=function(){const r=ns.apply(this,arguments);if(CN.on&&CN.i>0&&!CN.ff){const l=$('u23leak');l.classList.remove('go');void l.offsetWidth;l.classList.add('go');}return r;};}
{const uc=updateCine;updateCine=function(dt){const r=uc.apply(this,arguments);if(!CN.on||CN.ff)return r;const t=CN.t;
  // respiração de câmera de mão: deslocamento e rolagem mínimos, nunca acumulam (a câmera é refeita a cada quadro)
  camera.position.x+=Math.sin(t*.9)*.035+Math.sin(t*2.3)*.012;camera.position.y+=Math.sin(t*1.3+1)*.028;camera.position.z+=Math.cos(t*.7)*.03;
  camera.rotateZ(Math.sin(t*.6)*.0035);
  // poeira/fagulhas suspensas na frente da lente: dão profundidade a todos os planos
  if(Math.random()<.55){const f=tmpA.set(0,0,-1).applyQuaternion(camera.quaternion),rt=tmpB.set(1,0,0).applyQuaternion(camera.quaternion),D=rnd(2.5,14);
   const p=tmpC.copy(camera.position).addScaledVector(f,D).addScaledVector(rt,rnd(-1,1)*D*.7).add(tmpD.set(0,rnd(-.5,.5)*D*.5,0));
   const h=Math.random();emit(p.x,p.y,p.z,rnd(-.3,.3),rnd(-.1,.35),rnd(-.3,.3),h<.45?COL.purple:h<.8?COL.pink:COL.gold,rnd(.05,.12),rnd(1.6,3),0,.2);}
  return r;};}
{const rv=renderViews;renderViews=function(){const on=CN.on&&!CN.ff;if(on!==cineWas){cineWas=on;$('u23grain').classList.toggle('on',on);$('u23vig').classList.toggle('on',on);}return rv.apply(this,arguments);};}
window.U23=true;
}
