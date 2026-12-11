'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 48 — PRÓLOGO "A SINFONIA INTERROMPIDA" mais bonito (roteiro de 105 s, mesmas 6 cenas)
//  Não mexe no fluxo do upd-17 nem nos cenários do upd-26: embrulha U26.stage (acrescenta objetos) e
//  U26.pupd (anima por CN.i / CN.st, com eventos de "uma vez").
//  · Geral: grão de filme e vinheta só no prólogo; legendas entram palavra a palavra.
//  · 0 Margens do cosmos: cachoeiras de poeira com fluxo, estrela inicial com raios em cruz, a pena deixa
//    faíscas de tinta, e a gota racha o "vidro" do mundo (rachadura + anel).
//  · 1 Eco interrompido: os 4 reflexos viram colunas tremendo na água com brilhos no horizonte; cordas crescem;
//    no congelamento: onda cinza de parada do tempo, 1,5 s de silêncio de verdade e gotas com ondulações.
//  · 2 Colapso do Nulo: pilar lilás volumétrico (partículas), céu estilhaça em cacos de estática, entropia
//    em espiral, sombra do Null com borda de estática, zumbido bit-crush a 12 FPS, folhas cinzentas.
//  · 3 Firmamento: a máscara explode em raios dourados, faíscas na fenda, linhas do piso se desenham do centro,
//    poeira estelar em espiral, coral em camadas, a lança se forma por convergência de faíscas.
//  · 4 Selos: silhueta do Null forçando a rachadura, onda de choque da lança, 7 ondas douradas subindo,
//    os 7 guardiões nas cores dos chefes do Gauntlet.
//  · 5 Mergulho: camadas de nuvens douradas e riscos de velocidade até o toque do feixe.
// =====================================================================
{
if(!window.U26||!window.U17){console.warn('upd-48: prólogo não encontrado');}else{
const GTX=glowTex;
const add=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op===undefined?1:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const spr=(c,s,op,map)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:map||GTX,color:c,transparent:true,opacity:op===undefined?1:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.scale.setScalar(s);return m;};
const _a=new V3(),_b=new V3();

// ---------- CSS: grão, vinheta, legendas palavra a palavra, terminal ----------
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#p48fx{position:absolute;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity 1.2s ease}
body.p48on #p48fx{opacity:1}
#p48fx .vg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 52%,rgba(0,0,0,.55) 100%)}
#p48fx .gr{position:absolute;inset:-50%;opacity:.07;mix-blend-mode:overlay;animation:p48gr .5s steps(5) infinite}
@keyframes p48gr{20%{translate:-3% 2%}40%{translate:2% -4%}60%{translate:-4% -1%}80%{translate:3% 3%}}
#p48fx .ck{position:absolute;inset:0;opacity:0;background-position:center;background-size:cover;mix-blend-mode:screen}
#p48fx .ck.on{animation:p48ck 1.4s ease-out}
@keyframes p48ck{0%{opacity:0;scale:.96}8%{opacity:.9;scale:1}100%{opacity:0;scale:1.02}}
#u17cap .w{display:inline-block;opacity:0;filter:blur(6px);translate:0 7px;animation:p48w .9s cubic-bezier(.16,1,.3,1) forwards;white-space:pre}
@keyframes p48w{to{opacity:1;filter:blur(0);translate:0 0}}
#u17cap.gold .w{animation-name:p48wg}
@keyframes p48wg{0%{opacity:0;filter:blur(8px) brightness(2.4);translate:0 7px}60%{filter:blur(0) brightness(1.6)}100%{opacity:1;filter:none;translate:0 0}}
#u17term{padding:6px 16px;background:linear-gradient(90deg,transparent,rgba(20,8,40,.72),transparent);text-shadow:0 0 12px #a855f7,0 0 2px #fff!important}
#u17term::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.06) 0 1px,transparent 1px 3px);pointer-events:none}
body.p48jit #game{animation:p48jit .12s steps(2)}
@keyframes p48jit{50%{translate:6px -3px;filter:contrast(1.6) hue-rotate(40deg)}}
`}));
const fx=document.createElement('div');fx.id='p48fx';fx.innerHTML='<div class="vg"></div><div class="gr"></div><div class="ck"></div>';$('hud').appendChild(fx);
{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),d=x.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}x.putImageData(d,0,0);fx.querySelector('.gr').style.background=`url(${c.toDataURL()})`;}
{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.translate(256,256);for(let k=0;k<11;k++){x.strokeStyle=k%3?'rgba(220,230,255,.85)':'rgba(255,255,255,1)';x.lineWidth=k<3?2.4:1.1;x.beginPath();let px=0,py=0;x.moveTo(0,0);const a=k/11*6.283+Math.random()*.4;
 for(let s=0;s<12;s++){px+=Math.cos(a+rnd(-.5,.5))*rnd(10,26);py+=Math.sin(a+rnd(-.5,.5))*rnd(10,26);x.lineTo(px,py);if(Math.random()<.25){x.moveTo(px,py);x.lineTo(px+rnd(-30,30),py+rnd(-30,30));x.moveTo(px,py);}}x.stroke();}
 fx.querySelector('.ck').style.backgroundImage=`url(${c.toDataURL()})`;fx.querySelector('.ck').style.backgroundSize='70vmin';fx.querySelector('.ck').style.backgroundRepeat='no-repeat';}
const crackScreen=()=>{const k=fx.querySelector('.ck');k.classList.remove('on');void k.offsetWidth;k.classList.add('on');};
const jitter=()=>{document.body.classList.remove('p48jit');void document.body.offsetWidth;document.body.classList.add('p48jit');setTimeout(()=>document.body.classList.remove('p48jit'),140);};
// legendas palavra a palavra
{const cap=$('u17cap');new MutationObserver(()=>{if(!cap.textContent||cap.firstChild&&cap.firstChild.nodeType===1)return;const ws=cap.textContent.split(/(\s+)/);cap.textContent='';let n=0;
 for(const w of ws){if(!w)continue;if(/^\s+$/.test(w)){cap.appendChild(document.createTextNode(' '));continue;}const s=document.createElement('span');s.className='w';s.textContent=w;s.style.animationDelay=(n++*.07)+'s';cap.appendChild(s);}}).observe(cap,{childList:true,characterData:true,subtree:false});}
{const rv=renderViews;renderViews=function(){document.body.classList.toggle('p48on',!!U17.pro);return rv.apply(this,arguments);};}

// ---------- áudio ----------
const mtof2=n=>440*Math.pow(2,(n-69)/12);
function choir(ns,dur,vol){for(const n of ns){const f=mtof2(n);tone('sine',f*.997,f*.999,dur,vol,null,null,1.1);tone('triangle',f*1.004,f*1.002,dur,vol*.55,null,null,1.3);tone('sine',f*2.002,f*2.004,dur*.8,vol*.18,null,null,1.5);}}
function swell(ns,dur,vol){const c=AU.ctx;if(!c)return;const t0=c.currentTime;for(const n of ns){const f=mtof2(n);for(const det of [-.006,0,.007]){const o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();o.type='sawtooth';o.frequency.value=f*(1+det);lp.type='lowpass';lp.frequency.setValueAtTime(400,t0);lp.frequency.linearRampToValueAtTime(3200,t0+dur);
 g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+dur);g.gain.linearRampToValueAtTime(.0001,t0+dur+.03);o.connect(lp);lp.connect(g);g.connect(AU.sfx);o.start(t0);o.stop(t0+dur+.1);}}}
let duckSave=null;
function silence(sec){const c=AU.ctx;if(!c||duckSave)return;duckSave=[AU.sfx.gain.value,AU.mus.gain.value];const t=c.currentTime;[AU.sfx,AU.mus].forEach(n=>{n.gain.cancelScheduledValues(t);n.gain.setTargetAtTime(.0001,t,.03);});
 setTimeout(()=>{if(!duckSave)return;const t2=c.currentTime;AU.sfx.gain.cancelScheduledValues(t2);AU.mus.gain.cancelScheduledValues(t2);AU.sfx.gain.setTargetAtTime(duckSave[0],t2,.05);AU.mus.gain.setTargetAtTime(duckSave[1],t2,.05);duckSave=null;},sec*1000);}
let crush=null;
function crushOn(){const c=AU.ctx;if(!c||crush)return;const o=c.createOscillator(),o2=c.createOscillator(),ws=c.createWaveShaper(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain(),out=c.createGain();
 o.type='sawtooth';o.frequency.value=55;o2.type='square';o2.frequency.value=82.5;const cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/127.5-1;cv[i]=Math.round(x*4)/4;}ws.curve=cv;
 lfo.type='square';lfo.frequency.value=12;lg.gain.value=.5;g.gain.value=.5;lfo.connect(lg);lg.connect(g.gain);out.gain.value=0;o.connect(ws);o2.connect(ws);ws.connect(g);g.connect(out);out.connect(AU.sfx);
 [o,o2,lfo].forEach(x=>x.start());crush={o,o2,lfo,out};}
function crushVol(v){if(crush&&AU.ctx)crush.out.gain.setTargetAtTime(v,AU.ctx.currentTime,.2);}
function crushOff(){if(!crush)return;const c=AU.ctx,k=crush;crush=null;try{k.out.gain.setTargetAtTime(0,c.currentTime,.05);setTimeout(()=>{[k.o,k.o2,k.lfo].forEach(x=>{try{x.stop();}catch(e){}});k.out.disconnect();},400);}catch(e){}}

// ---------- materiais com shader ----------
function fallMat(col){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,uniforms:{uT:{value:0},uC:{value:col}},
 vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uT;uniform vec3 uC;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float x=abs(vU.x-.5)*2.;float core=exp(-x*x*6.);vec2 q=vec2(vU.x*7.,vU.y*9.+uT*1.6);float s=n(q)*.6+n(q*2.3+3.)*.4;float st=smoothstep(.45,.9,n(vec2(vU.x*24.,vU.y*3.+uT*2.6)));
  float a=core*(.35+.65*s)+st*core*.8;a*=smoothstep(0.,.25,vU.y)*smoothstep(1.,.75,vU.y);gl_FragColor=vec4(uC*a*.9,1.);}`});}
function streakMat(col){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,uniforms:{uT:{value:0},uC:{value:col},uO:{value:0}},
 vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uT,uO;uniform vec3 uC;varying vec2 vU;void main(){float w=sin(vU.y*38.-uT*3.)*.08+sin(vU.y*11.+uT*1.7)*.06;float x=abs(vU.x-.5+w*(1.-vU.y))*2.;
  float a=exp(-x*x*9.)*pow(vU.y,.6)*(.55+.45*sin(vU.y*70.-uT*5.));a*=smoothstep(0.,.2,vU.y);gl_FragColor=vec4(uC*a*uO,1.);}`});}
function shadowMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{uT:{value:0}},
 vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uT;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 q=vU-.5;float d=length(q)*2.;if(d>1.)discard;float st=h(floor(vU*180.)+floor(uT*12.));float edge=smoothstep(.86,.985,d)*(1.-smoothstep(.985,1.,d));
  vec3 c=vec3(.025+st*.035);c=mix(c,vec3(.6+.4*st),edge*step(.35,h(vec2(floor(atan(q.y,q.x)*30.),floor(uT*12.)))));gl_FragColor=vec4(c,.88);}`});}
function revealMat(map,col){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{map:{value:map},uR:{value:0},uC:{value:col}},
 vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D map;uniform float uR;uniform vec3 uC;varying vec2 vU;void main(){vec4 t=texture2D(map,vU);float d=length(vU-.5)*2.;float a=t.a*smoothstep(uR+.01,uR-.03,d);
  float lead=exp(-abs(d-uR)*55.)*t.a*step(.01,uR)*(1.-step(1.2,uR));gl_FragColor=vec4(t.rgb*uC*a+vec3(3.,2.3,1.)*lead,max(a,lead));}`});}
const raysTex=canvasTex(256,256,x=>{x.translate(128,128);for(let i=0;i<22;i++){x.rotate(6.283/22+rnd(-.05,.05));const L=rnd(70,128),w=rnd(2,7);const g=x.createLinearGradient(0,0,L,0);g.addColorStop(0,'rgba(255,240,200,.95)');g.addColorStop(1,'rgba(255,200,90,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,-w);x.lineTo(L,0);x.lineTo(0,w);x.fill();}
 const r=x.createRadialGradient(0,0,0,0,0,50);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,230,160,0)');x.fillStyle=r;x.fillRect(-60,-60,120,120);});
const staticTex=canvasTex(64,64,x=>{const d=x.createImageData(64,64);for(let i=0;i<d.data.length;i+=4){const v=Math.random()<.5?Math.random()*90:150+Math.random()*105;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}x.putImageData(d,0,0);});
const nullSil=canvasTex(256,256,x=>{x.clearRect(0,0,256,256);const g=x.createRadialGradient(128,92,10,128,110,120);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.7,'rgba(4,2,10,.96)');g.addColorStop(1,'rgba(4,2,10,0)');x.fillStyle=g;
 x.beginPath();x.ellipse(128,82,34,44,0,0,6.283);x.fill();x.beginPath();x.moveTo(52,256);x.quadraticCurveTo(70,140,128,128);x.quadraticCurveTo(186,140,204,256);x.fill();
 x.strokeStyle='rgba(196,150,255,.9)';x.lineWidth=3;x.shadowColor='#a855f7';x.shadowBlur=16;x.beginPath();x.ellipse(128,82,34,44,0,0,6.283);x.stroke();x.beginPath();x.moveTo(52,256);x.quadraticCurveTo(70,140,128,128);x.quadraticCurveTo(186,140,204,256);x.stroke();});

// =====================================================================
//  PALCO: objetos novos
// =====================================================================
const BOSSC=[C(2.8,1.6,.45),C(2,2.1,2.5),C(.4,2.6,2.2),C(1.8,1.3,2.9),C(.4,2,3),C(2.8,.5,2.2),C(3,2.6,1.6)];
function stage48(st){const P={};st.p48=P;const S=st.sets;
 // cena 0
 if(st.falls){P.falls=st.falls.map(f=>{const m=fallMat(C(.75,.65,1.6));f.material=m;f.scale.set(1.25,1.1,1);return m;});}
 if(st.star){const a=spr(C(2.4,2.4,3),1,.0),b=spr(C(2.4,2.4,3),1,.0);a.scale.set(14,.22,1);b.scale.set(.22,9,1);a.position.copy(st.star.position);b.position.copy(st.star.position);S[0].add(a,b);P.flare=[a,b];}
 // cena 1: colunas de reflexo e brilhos no horizonte
 if(st.refl){const cols=[C(3,2,.6),C(1.4,1.3,1.25),C(.5,2.6,3.2),C(2.8,2.8,3.2)];P.str=st.refl.map((s,i)=>{const m=streakMat(cols[i]);const pl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,40,1,1),m);pl.rotation.x=-Math.PI/2;pl.position.set(s.position.x,.03,s.position.z+19);S[1].add(pl);
   const h=spr(cols[i],60,0);h.scale.set(70,22,1);h.position.set(s.position.x*3,10,s.position.z-180);S[1].add(h);return {m,h};});}
 P.rip=[];
 // cena 2: pilar volumétrico, cacos do céu, sombra do Null
 if(st.pillar){const n=900,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd(0,6.283),r=Math.sqrt(Math.random())*3.8;p.set([Math.cos(a)*r,rnd(0,90),Math.sin(a)*r],i*3);}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.PointsMaterial({color:C(1.8,1.2,2.8),size:.35,map:GTX,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.position.set(st.pillar.position.x,0,st.pillar.position.z);S[2].add(o);P.pcol={o,p,m,n};
  const inner=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,120,20,1,true),add(C(2.4,1.8,3),.5));inner.position.copy(st.pillar.position);S[2].add(inner);P.pin=inner;}
 P.shards=[];for(let i=0;i<46;i++){const g=new THREE.BufferGeometry();const s=rnd(3,9);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,s*rnd(.6,1.2),s*rnd(-.3,.3),0,s*rnd(-.2,.5),s*rnd(.6,1.2),0]),3));
  g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,0,1]),2));const m=new THREE.MeshBasicMaterial({map:staticTex,color:C(1,1,1.1),transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,fog:false});
  const o=new THREE.Mesh(g,m);const a=rnd(0,6.283),r=rnd(20,90);o.position.set(Math.cos(a)*r,rnd(70,150),Math.sin(a)*r-10);o.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));o.userData={t0:rnd(3.5,12),vy:-rnd(3,9),rx:rnd(-1,1),ry:rnd(-1,1)};S[2].add(o);P.shards.push(o);}
 if(st.shadow){P.shM=shadowMat();st.shadow.material=P.shM;}
 // cena 3: piso que se desenha, raios dourados, espiral
 const dec=S[3].children.find(o=>o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.radius===60&&o.material&&o.material.map);
 if(dec){P.dec=revealMat(dec.material.map,C(1.2,1,.7));dec.material=P.dec;}
 P.rays=new THREE.Sprite(new THREE.SpriteMaterial({map:raysTex,color:C(2.6,2.1,1.2),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));P.rays.visible=false;st.root.add(P.rays);
 {const n=700,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),d=new Float32Array(n*3);for(let i=0;i<n;i++)d.set([rnd(0,6.283),rnd(8,46),rnd(0,1)],i*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.PointsMaterial({color:C(2.8,2.3,1.4),size:.4,map:GTX,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});const o=new THREE.Points(g,m);o.frustumCulled=false;o.position.set(0,0,-6);S[3].add(o);P.spi={o,p,d,m,n};}
 // cena 4: silhueta do Null atrás da rachadura, ondas dos selos
 if(st.crack){const s=new THREE.Mesh(new THREE.PlaneGeometry(46,46),new THREE.MeshBasicMaterial({map:nullSil,transparent:true,opacity:0,depthWrite:false,fog:false}));s.position.copy(st.crack.position);s.position.z-=1.5;S[3].add(s);P.nsil=s;}
 P.waves=[];
 if(st.guards)st.guards.forEach((g,i)=>{g.material.color.copy(BOSSC[i]);const t=spr(BOSSC[i],5,0);t.position.set(g.position.x,30,g.position.z);S[3].add(t);g.userData.top=t;});}

{const s0=U26.stage;U26.stage=function(st){const r=s0.apply(this,arguments);try{stage48(st);}catch(e){console.warn('u48 stage',e);}return r;};}

// =====================================================================
//  ANIMAÇÃO
// =====================================================================
const RIP_G=new THREE.RingGeometry(.92,1,48);
function ripple(st,x,z){const m=add(C(.7,.75,1),.6),r=new THREE.Mesh(RIP_G,m);r.rotation.x=-Math.PI/2;r.position.set(x,.06,z);st.sets[1].add(r);st.p48.rip.push({r,m,t:0});}
function wave(st,i){const m=add(C(2.8,2.1,.7),.85),r=new THREE.Mesh(new THREE.TorusGeometry(6,.35,6,80),m);r.rotation.x=Math.PI/2;r.position.set(0,1,-6);st.sets[3].add(r);st.p48.waves.push({r,m,t:0,R:8+i*4.2});}
let lastPro=false;
{const pu=U26.pupd;U26.pupd=function(dt,t,st,xer){const r=pu.apply(this,arguments);try{upd48(dt,st);}catch(e){console.warn('u48 pupd',e);}return r;};}
function upd48(dt,st){const P=st.p48;if(!P)return;const i=CN.i,s=CN.st,T=U26.T||0,R=st.root.position,F=P.f||(P.f={});
 const once=(k,c,fn)=>{if(!F[k]&&c){F[k]=1;fn();}};
 const W=(x,y,z)=>_a.set(R.x+x,R.y+y,R.z+z);
 // ----- cena 0 -----
 if(P.falls)P.falls.forEach(m=>m.uniforms.uT.value=T);
 if(i===0){if(P.flare){const k=clamp((s-.6)/1.4,0,1)*(.75+.25*Math.sin(T*2.1));P.flare.forEach((f,j)=>{f.material.opacity=k*.8;f.material.rotation=j?0:0;});P.flare[0].scale.x=10+4*Math.sin(T*1.3);}
  if(s>3&&s<8.6&&st.quill&&Math.random()<.5){const q=st.quill.getWorldPosition(_b);emit(q.x,q.y,q.z,rnd(-.2,.2),rnd(-.6,-.2),rnd(-.1,.3),C(2.6,1.9,.9),rnd(.05,.12),rnd(.8,1.6),.6,.4);}
  once('ink',s>=10.2,()=>{crackScreen();const d=st.drop.getWorldPosition(_b);ringFx(d.clone(),C(2.4,2.4,3),5,.9,true);ringFx(d.clone(),C(1.6,1.6,2.4),9,1.4,false);for(let k=0;k<40;k++){const a=rnd(0,6.283);emit(d.x,d.y,d.z,Math.cos(a)*rnd(2,7),rnd(-1,3),Math.sin(a)*rnd(2,7),C(2.4,2.4,3),rnd(.05,.15),rnd(.6,1.4),2,.6);}});}
 // ----- cena 1 -----
 if(P.str){const fr=F.frz;P.str.forEach((o,j)=>{o.m.uniforms.uT.value=T;const tgt=i===1&&!fr?clamp((s-1-j*.6)/1.5,0,1):0;const op=st.refl[j].material.opacity;o.m.uniforms.uO.value=i===1?(fr?0:Math.max(tgt*.7,op)):0;o.h.material.opacity=i===1&&!fr?tgt*.22:0;});}
 if(i===1){once('sw',s>=9,()=>swell([45,52,57,61,64],6.4,.012));once('sw2',s>=12,()=>swell([33,40],3.5,.02));
  once('frz',s>=15.6,()=>{F.frz=1;const c=W(0,.1,-20).clone();const m=add(C(1.2,1.2,1.3),.7),r=new THREE.Mesh(new THREE.RingGeometry(.95,1,96),m);r.rotation.x=-Math.PI/2;r.position.set(0,.08,-20);st.sets[1].add(r);P.tw={r,m,t:0};
   setTimeout(()=>{if(U17.pro)silence(1.45);},170);if(st.sparks)st.sparks.m.color.setRGB(.9,.9,.95);});
  [17.2,18.3,19.5,20.6,21.8].forEach((tt,k)=>once('dr'+k,s>=tt,()=>ripple(st,rnd(-8,8),rnd(-34,-14))));}
 if(P.tw){P.tw.t+=dt;const k=P.tw.t;P.tw.r.scale.setScalar(1+k*60);P.tw.m.opacity=Math.max(0,.7-k*.45);if(k>1.6){P.tw.r.parent.remove(P.tw.r);P.tw=null;}}
 for(let k=P.rip.length-1;k>=0;k--){const o=P.rip[k];o.t+=dt;o.r.scale.setScalar(.3+o.t*3.2);o.m.opacity=.6*(1-o.t/2.4);if(o.t>2.4){o.r.parent.remove(o.r);o.m.dispose();P.rip.splice(k,1);}}
 // ----- cena 2 -----
 if(i===2){if(P.pcol){const pc=P.pcol,op=Math.max(0,.9-s*.25);pc.m.opacity=op;for(let k=0;k<pc.n;k++){pc.p[k*3+1]+=dt*(6+k%7);if(pc.p[k*3+1]>90)pc.p[k*3+1]=0;}pc.o.geometry.attributes.position.needsUpdate=true;if(P.pin){P.pin.material.opacity=op*.55;P.pin.scale.x=P.pin.scale.z=1+s*.3;}}
  P.shards.forEach(o=>{const u=o.userData;if(s<u.t0)return;const k=s-u.t0;o.material.opacity=Math.min(.85,k*.8)*(.7+.3*Math.random());o.position.y+=u.vy*dt;o.rotation.x+=u.rx*dt;o.rotation.y+=u.ry*dt;});
  staticTex.offset.set(Math.random(),Math.random());
  if(s>9&&s<13&&st.conv){const c=st.conv,cx=12,cz=6,a=dt*(1.5+(s-9)*1.2),ca=Math.cos(a),sa=Math.sin(a);for(let k=0;k<c.n;k++){const x=c.p[k*3]-cx,z=c.p[k*3+2]-cz;c.p[k*3]=cx+x*ca-z*sa;c.p[k*3+2]=cz+x*sa+z*ca;}c.up();}
  once('click',s>=15.5,()=>{jitter();const h=st.nul.nk.getWorldPosition(_b);ringFx(h.clone(),C(2.2,2.2,2.4),3,.35,true);});
  once('cr',s>=9,()=>{crushOn();crushVol(.02);});once('cr2',s>=16,()=>crushVol(.05));
  if(s>16&&Math.random()<.5){emit(R.x-4+rnd(-12,12),R.y+rnd(9,22),R.z-34+rnd(-12,12),rnd(-.6,.6),rnd(-1.6,-.6),rnd(-.6,.6),C(.5,.5,.55),rnd(.12,.25),rnd(3,5),.4,.2);}
  if(P.shM)P.shM.uniforms.uT.value=T;}
 else if(crush)crushOff();
 // ----- cena 3 -----
 if(i===3){once('mask',s>=3,()=>{const h=st.deity.hd.getWorldPosition(_b).clone().sub(R);P.rays.position.copy(h);P.rays.visible=true;P.rays.userData.t=0;dfDebris(h.clone().add(R),30,C(3,2.4,1),{geo:'tet',speed:16,grav:3,s0:.08,s1:.3,life:2,op:.95});});
  if(P.rays.visible){const u=P.rays.userData;u.t+=dt;P.rays.material.opacity=Math.max(0,1-u.t/2.2);P.rays.scale.setScalar(6+u.t*22);P.rays.material.rotation+=dt*.3;if(u.t>2.2)P.rays.visible=false;}
  if(s>5.8&&s<9.2&&st.rift&&Math.random()<.9){const p=st.rift.getWorldPosition(_b),h=st.rift.scale.y*4.4;const yy=rnd(-h,h);emit(p.x+rnd(-.4,.4)*st.rift.scale.x,p.y+yy,p.z,rnd(-2,2),rnd(-1,1),rnd(.5,2),C(3,2.4,1.2),rnd(.06,.16),rnd(.4,.9),0,.5);}
  if(P.dec)P.dec.uniforms.uR.value=s<10?0:Math.min(1.25,easeIO(clamp((s-10)/7,0,1))*1.25);
  [10.6,13.6,16.6,19.6].forEach((tt,k)=>once('ch'+k,s>=tt,()=>choir([[50,57,62,66],[47,54,59,62],[52,59,64,67],[50,57,62,66,69]][k],5,.012+k*.003)));
  if(P.spi){const sp=P.spi,on=s>11&&s<21;sp.m.opacity=lerp(sp.m.opacity,on?.9:0,Math.min(1,dt*1.5));if(sp.m.opacity>.01){for(let k=0;k<sp.n;k++){const d=sp.d;d[k*3]+=dt*(.5+12/d[k*3+1]);d[k*3+2]+=dt*.12;if(d[k*3+2]>1)d[k*3+2]=0;const y=d[k*3+2]*34,rr=d[k*3+1]*(1-d[k*3+2]*.35);sp.p[k*3]=Math.cos(d[k*3])*rr;sp.p[k*3+1]=y;sp.p[k*3+2]=Math.sin(d[k*3])*rr;}sp.o.geometry.attributes.position.needsUpdate=true;}}
  if(s>17.2&&s<19&&st.lance&&Math.random()<.95){const lp=st.lance.getWorldPosition(_b);for(let k=0;k<2;k++){const d=_a.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),L=rnd(2.5,4);emit(lp.x+d.x*L,lp.y+d.y*L,lp.z+d.z*L,-d.x*L/.7,-d.y*L/.7,-d.z*L/.7,C(3,2.5,1.3),rnd(.06,.14),.7,0,0);}}}
 // ----- cena 4 -----
 if(i===4){if(P.nsil){const o=st.crack.material.opacity;P.nsil.material.opacity=Math.min(.95,o*1.1)*(s<16?1:Math.max(0,1-(s-16)));P.nsil.scale.setScalar(1+Math.sin(T*1.7)*.04+Math.min(s,8)*.015);}
  once('lan',s>=4,()=>{const m=add(C(2.8,2.2,.8),.9),r=new THREE.Mesh(new THREE.RingGeometry(.9,1,96),m);r.rotation.x=-Math.PI/2;r.position.set(0,.1,-6);st.sets[3].add(r);P.sw={r,m,t:0};
   for(let k=0;k<70;k++){const a=rnd(0,6.283);emit(R.x+Math.cos(a)*3,R.y+.3,R.z-6+Math.sin(a)*3,Math.cos(a)*rnd(8,18),rnd(.5,2.5),Math.sin(a)*rnd(8,18),C(2.6,2.1,1.2),rnd(.15,.35),rnd(.8,1.6),-.5,.8);}});
  for(let k=0;k<7;k++)once('wv'+k,s>=4.6+k*.7,()=>wave(st,k));
  if(st.guards)st.guards.forEach(g=>{const t=g.userData.top;if(!t||!g.userData.on)return;t.material.opacity=Math.min(.8,t.material.opacity+dt);t.position.y=Math.min(60,g.scale.y)+1;if(Math.random()<.25)emit(R.x+g.position.x+rnd(-1,1),R.y+rnd(0,8),R.z+g.position.z+rnd(-1,1),0,rnd(4,9),0,g.material.color,rnd(.15,.3),1.4,-1,0);});}
 if(P.sw){P.sw.t+=dt;P.sw.r.scale.setScalar(1+P.sw.t*70);P.sw.m.opacity=Math.max(0,.9-P.sw.t*.7);if(P.sw.t>1.3){P.sw.r.parent.remove(P.sw.r);P.sw=null;}}
 for(let k=P.waves.length-1;k>=0;k--){const o=P.waves[k];o.t+=dt;const u=easeO(clamp(o.t/1.6,0,1));o.r.position.y=lerp(1,58,u);o.r.scale.setScalar(lerp(.3,o.R/6,u));o.m.opacity=.85*(1-Math.max(0,(o.t-1.2)/.6));if(o.t>1.8){o.r.parent.remove(o.r);o.m.dispose();P.waves.splice(k,1);}}}

// ----- cena 5 (fora do palco): nuvens e riscos de velocidade -----
let dive=null;
{const pc=playCine;playCine=function(seq){try{if(U17.pro&&seq&&seq.shots&&seq.shots.length===6&&!seq.p48){seq.p48=1;const sh=seq.shots[5],on0=sh.on,up0=sh.upd;
 sh.on=function(){const r=on0&&on0.apply(this,arguments);try{dive={g:new THREE.Group(),c:[]};scene.add(dive.g);
   for(let k=0;k<26;k++){const c=new THREE.Sprite(new THREE.SpriteMaterial({map:GTX,color:k%3?C(1.6,1.25,.7):C(1.3,1.2,1.1),transparent:true,opacity:rnd(.35,.7),depthWrite:false,fog:false}));const y=PLAT_Y+rnd(30,280);c.scale.set(rnd(40,90),rnd(14,30),1);
    const a=rnd(0,6.283),rr=rnd(10,60);c.position.set(Math.cos(a)*rr,y,38+Math.sin(a)*rr);dive.g.add(c);dive.c.push(c);}
   const n=260,g=new THREE.BufferGeometry(),p=new Float32Array(n*6);for(let k=0;k<n;k++){const a=rnd(0,6.283),rr=rnd(3,26),y=PLAT_Y+rnd(0,300);p.set([Math.cos(a)*rr,y,38+Math.sin(a)*rr,Math.cos(a)*rr,y+rnd(4,9),38+Math.sin(a)*rr],k*6);}
   g.setAttribute('position',new THREE.BufferAttribute(p,3));const ln=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:C(2.4,2,1.3),transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));ln.frustumCulled=false;dive.g.add(ln);dive.ln=ln;}catch(e){console.warn('u48 dive',e);}return r;};
 sh.upd=function(dt,t){const r=up0&&up0.apply(this,arguments);if(dive&&dive.ln){dive.ln.position.y+=dt*120;if(dive.ln.position.y>60)dive.ln.position.y-=60;dive.ln.material.opacity=.5*Math.min(1,t)*(1-clamp((t-3.8)/.6,0,1));}return r;};
 const oe=seq.onEnd;seq.onEnd=function(){killDive();return oe&&oe.apply(this,arguments);};}}catch(e){console.warn('u48 cine',e);}return pc.apply(this,arguments);};}
function killDive(){if(!dive)return;scene.remove(dive.g);dive.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});dive=null;}
// limpeza ao sair do prólogo (fim normal ou pulo)
{const rv=renderViews;renderViews=function(){if(lastPro&&!U17.pro){crushOff();killDive();if(duckSave){AU.sfx.gain.value=duckSave[0];AU.mus.gain.value=duckSave[1];duckSave=null;}}lastPro=!!U17.pro;return rv.apply(this,arguments);};}
}}
