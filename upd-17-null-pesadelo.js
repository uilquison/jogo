'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 17 — NULL AVATAR: MODO PESADELO ABSOLUTO
//  Envolve o upd-4 (que continua cuidando dos clones, do negativo e do Morse de entrada) e troca:
//  perseguição 1,35×/1,55×, Erosão de Memória em 4 níveis (11 s), Morse supersônico com palavras,
//  blitz de Desync, Garbage Collection sem tirar o chão, NULL_OVERFLOW (20% oculto) e o arsenal 3.6–3.16.
//  Mudanças: sem controles invertidos (ERR_02 virou só ruído); o TASKKILL virou um laser de falhas que
//  persegue o jogador por 5 s (encostar = morte, com a tela null-venceu.jpg). Ajuste em TKL.
// =====================================================================
{
const VIO=C(1.8,.4,3),VIO2=C(2.5,.7,3.2),DRK=C(.45,.06,.7),WHT=C(2.6,2.6,3.2),MAG=C(3,.3,2.4);
const NP={B:null,gen:0,lvl:0,k4:0,st:0,gSet:false,cd:3,busy:0,center:0,excl:'',swapT:5,blind:0,zones:[],homK:1,echo:0,dashPrev:0,wasGround:true,lastPos:new V3(),
 hij:null,inj:null,rk:null,tk:null,tkDone:false,rkT:0,last:'',hidden:false,slow:false,crashed:false};
window.NP=NP;

// ---------- HUD ----------
uDoc(`#npTerm{position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:24;min-width:300px;padding:6px 14px;background:#05000a;border:1px solid #a855f7;color:#e9d5ff;font:700 16px/1.35 ui-monospace,Consolas,monospace;letter-spacing:.12em;white-space:pre;pointer-events:none;box-shadow:0 0 18px #7e22ce;text-align:center}
#npTerm[hidden],#npAl[hidden],#npMid[hidden],#npRK[hidden],#npTK[hidden],#npPop[hidden],#npEcho[hidden],#npDead[hidden]{display:none}
#npTerm b{color:#fff;background:#a21caf;animation:npBl .09s steps(2) infinite}@keyframes npBl{50%{opacity:.15}}
#npAl{position:absolute;left:50%;top:22%;transform:translateX(-50%);font:700 clamp(15px,1.6vw,23px)/1.35 ui-monospace,Consolas,monospace;color:#f0abfc;text-shadow:0 0 12px #c026d3;text-align:center;white-space:pre;pointer-events:none;animation:herJit .2s steps(2) infinite}
#npMid{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);max-width:82vw;padding:14px 20px;background:rgba(10,0,20,.88);border:2px solid #d946ef;color:#fae8ff;font:700 clamp(14px,1.5vw,21px)/1.45 ui-monospace,Consolas,monospace;text-align:center;pointer-events:none}
#npMid i{display:block;height:6px;margin-top:10px;background:#3b0764}#npMid u{display:block;height:100%;background:#e879f9;transform-origin:0 50%}
#npBlind{position:fixed;inset:0;z-index:30;background:#000;opacity:0;pointer-events:none}
#npLens{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(circle at 50% 50%,transparent 0 14%,rgba(160,40,255,.28) 20%,transparent 30%,rgba(0,0,0,.35) 70%)}
#npRK{position:fixed;inset:0;z-index:23;pointer-events:none;border:16px solid #0d0014;box-shadow:inset 0 0 0 3px #a855f7,inset 0 0 90px #6b21a8}
#npRK span{position:absolute;left:50%;top:10px;transform:translateX(-50%);padding:4px 12px;background:#000;color:#e9d5ff;font:700 18px/1.3 ui-monospace,Consolas,monospace;border:1px solid #a855f7}
#npTK{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:25;width:min(1000px,95vw);padding:8px 14px;background:#000;border:1px solid #d4d4d8;color:#e4e4e7;font:700 clamp(11px,1.2vw,16px)/1.35 Consolas,ui-monospace,monospace;white-space:pre;pointer-events:none}
#npPop{position:fixed;left:50%;top:36%;transform:translate(-50%,-50%);z-index:26;width:min(430px,86vw);background:#ece9d8;border:2px solid #0a246a;font:13px Tahoma,Verdana,sans-serif;color:#000;pointer-events:none;box-shadow:6px 6px 0 rgba(0,0,0,.5)}
#npPop b{display:block;background:linear-gradient(90deg,#0a246a,#a6caf0);color:#fff;padding:4px 8px}#npPop p{margin:0;padding:16px 14px}
#npEcho{position:absolute;left:24px;bottom:170px;padding:5px 10px;background:#1a0029;border:1px solid #e879f9;color:#f5d0fe;font:700 14px/1 ui-monospace,Consolas,monospace;pointer-events:none;animation:npBl .25s steps(2) infinite}
#npDead{position:fixed;inset:0;z-index:99;background:#000 url(null-venceu.jpg) center/cover no-repeat;overflow:hidden;pointer-events:none;animation:npDin .5s steps(6) both,npDjit 2.4s .5s steps(1) infinite}
#npDead::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 2px,transparent 2px 4px);mix-blend-mode:multiply}
#npDead::after{content:"";position:absolute;inset:0;background:inherit;background-size:cover;mix-blend-mode:screen;opacity:.45;filter:hue-rotate(-60deg) saturate(2);animation:npDrgb .18s steps(2) infinite}
#npDead i{position:absolute;inset:0;background:inherit;clip-path:inset(var(--y,40%) 0 calc(100% - var(--y,40%) - var(--h,6%)) 0);translate:var(--x,0) 0;filter:hue-rotate(var(--hr,0deg)) brightness(1.3)}
@keyframes npDin{0%{opacity:0;filter:brightness(4) contrast(3);clip-path:inset(48% 0 48% 0)}40%{opacity:1;clip-path:inset(20% 0 30% 0)}70%{clip-path:inset(0 0 10% 0);translate:-14px 0}100%{opacity:1;filter:none;clip-path:inset(0);translate:0}}
@keyframes npDjit{0%,86%,100%{translate:0;filter:none}88%{translate:-9px 2px;filter:hue-rotate(40deg) contrast(1.4)}92%{translate:7px -1px}96%{translate:-3px 0;filter:invert(.15)}}
@keyframes npDrgb{0%{translate:-5px 0}50%{translate:4px 1px}}
#hud.npBW #rageFill,#hud.npBW #adrFill{background:repeating-linear-gradient(90deg,#000 0 6px,#fff 6px 12px)!important;animation:npBl .12s steps(2) infinite}`);
uHud('<div id="npAl" hidden></div><div id="npMid" hidden></div><div id="npLens"></div><div id="npEcho" hidden>[ECHO_TRAP_ACTIVE]</div>');
document.body.insertAdjacentHTML('beforeend','<div id="npTerm" hidden></div><div id="npBlind"></div><div id="npRK" hidden><span></span></div><div id="npTK" hidden></div>'+
 '<div id="npPop" hidden><b>NULL_AVATAR.EXE</b><p>[FATAL_WARNING: UI_ANCHOR_LOST]<br><br>A interface perdeu a âncora com a realidade.</p></div><div id="npDead" hidden role="img" aria-label="NULL_AVATAR.EXE VENCEU. STATUS: ZERO ABSOLUTO"><i></i><i></i><i></i></div>');
let alT=0;
function npAlert(t,d){const e=$('npAl');e.textContent=t;e.hidden=false;alT=d||1.5;}
function npMid(html){const e=$('npMid');if(html===null){e.hidden=true;return;}if(e._h!==html){e.innerHTML=html;e._h=html;}e.hidden=false;}
function npTerm(html){const e=$('npTerm');if(!html){e.hidden=true;return;}if(e._h!==html){e.innerHTML=html;e._h=html;}e.hidden=false;}
// um ataque só vive enquanto a luta (e a "geração" de reset) for a mesma
const live=(B,g)=>G.boss===B&&B.active&&!B.dying&&!P.dead&&!NP.crashed&&(g===undefined||g===NP.gen);
const chest=()=>pChest(new V3());

// ---------- 3.1 Erosão de Memória: 4 níveis, 11 s renováveis ----------
const ERR=['[ERR_01: DASH_OFFLINE]','[ERR_02: SIGNAL_NOISE]','[ERR_03: HUD_CORRUPTED]','[ERR_04: KERNEL_PANIC]'];
function npErrHud(){$('uErr').innerHTML=ERR.slice(0,NP.lvl).map(s=>'<div>'+s+'</div>').join('');}
{const hp=hurtPlayer;hurtPlayer=function(a,f,o){const r=hp(a,f,o);
 if(r==='hit'&&NP.B&&uBossOn('null')&&G.boss.active&&!P.dead&&!NP.tk){/* durante o laser não acumula corrupção */NP.lvl=Math.min(4,NP.lvl+1);NU.corr=Math.min(3,NP.lvl);NU.ct=11;$('hud').classList.toggle('uStatic',NP.lvl>=3);if(NP.lvl>=4){NP.k4=3;sfx('glitch');}npErrHud();}
 return r;};}
// Zona corrompida do GC: −40% de corrida
{const sc=statsCalc;statsCalc=function(){sc();if(NP.slow&&uBossOn('null'))STATS.run*=.6;};}

// ---------- sem controles invertidos contra o Null (nem pela corrupção ERR_02, nem pelo Vazio da Fase 2) ----------
{const ni=nullInvert;nullInvert=function(){const B=G.boss;if(B&&B.id==='null')return false;return ni();};}
// ---------- controle: sequestro (3.13) e injeção (3.14) ----------
{const da=dash;dash=function(){if(NP.hij&&uBossOn('null')){npHijPress();return;}return da();};}
{const at=attack;attack=function(){if(NP.inj&&uBossOn('null'))return;const r=at.apply(this,arguments);if(NP.tk)npNodeHit();return r;};}
addEventListener('keydown',e=>{if(!NP.B||!uBossOn('null')||CN.on)return;
 if(NP.inj&&(e.code==='Space'||e.code==='KeyF')){e.stopImmediatePropagation();return;}
 if(NP.hij&&!e.repeat&&e.code===NP.hij.opp)npHijPress();},true);
addEventListener('mousemove',e=>{if(NP.inj&&uBossOn('null')&&!CN.on)e.stopImmediatePropagation();},true);
{const up=updatePlayer;updatePlayer=function(dt){const H=NP.hij,I=NP.inj,on=(H||I)&&uBossOn('null')&&!P.dead&&!CN.on;let sv=null;
 if(on){sv=[keys.KeyW,keys.KeyA,keys.KeyS,keys.KeyD,mouseL];if(H)keys.KeyW=keys.KeyA=keys.KeyS=keys.KeyD=false;if(I)mouseL=false;}
 up(dt);
 if(!sv)return;keys.KeyW=sv[0];keys.KeyA=sv[1];keys.KeyS=sv[2];keys.KeyD=sv[3];mouseL=sv[4];if(P.dead)return;
 if(H&&P.dashT<=0){P.pos.addScaledVector(H.dir,17*dt);P.vel.x=H.dir.x*17;P.vel.z=H.dir.z*17;}
 if(I){const d=Math.hypot(P.pos.x,P.pos.z);if(d>.6){P.pos.x-=P.pos.x/d*10*dt;P.pos.z-=P.pos.z/d*10*dt;}}
 const r=Math.hypot(P.pos.x,P.pos.z);if(r>78){P.pos.x*=78/r;P.pos.z*=78/r;}player.position.copy(P.pos);};}

// ---------- BARREIRA DE ERRO nas bordas da arena (Fase 2 / Zero Absoluto, quando o entorno vira vazio) ----------
//  Parede de falhas violeta em r = BAR_R (a borda dourada vai até PLAT_R+12); segura o jogador em qualquer altura,
//  e acende onde você encosta.
const BAR_R=PLAT_R+10;
const npBar=(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(BAR_R+.5,BAR_R+.5,80,128,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false,
 uniforms:{uT:{value:0},uO:{value:0},uH:{value:new THREE.Vector2(0,0)},uHk:{value:0}},
 vertexShader:'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uT,uO,uHk;uniform vec2 uH;varying vec2 vU;varying vec3 vP;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){float ft=floor(uT*14.);vec2 c=floor(vU*vec2(220.,46.));float blk=step(.86,h(c+ft))*(.5+.5*h(c*1.7+ft));
  float row=floor(vU.y*46.);float shift=(h(vec2(row,ft))-.5)*.02*step(.8,h(vec2(row*3.,ft)));
  float cols=step(.92,fract((vU.x+shift)*220.))*.5;float scan=.55+.45*sin(vU.y*900.-uT*30.);
  float bot=smoothstep(.0,.12,vU.y)*smoothstep(1.,.35,vU.y);
  vec3 col=mix(vec3(.55,.1,1.),vec3(1.,.25,.8),h(c+ft*.3));col=mix(col,vec3(1.),step(.985,h(c+ft*2.)));
  float a=(.10+cols+blk*.9)*scan*bot;
  float d=length(vec2(atan(vP.z,vP.x)-uH.x,(vP.y-uH.y)*.03));a+=uHk*smoothstep(.35,0.,d)*1.6;
  gl_FragColor=vec4(col*a*uO,1.);}`}));
 m.position.y=PLAT_Y+28;m.renderOrder=5;m.visible=false;scene.add(m);return m;})();
let barHitCd=0;
U_TICKS.push(function npBarTick(dt){const B=G.boss,on=!!(B&&B===NP.B&&B.phase>1&&!B.dying&&voidMode),u=npBar.material.uniforms;
 u.uO.value=clamp(u.uO.value+(on?dt*1.5:-dt*2),0,1);npBar.visible=u.uO.value>.01;u.uT.value=clock.elapsedTime;u.uHk.value=Math.max(0,u.uHk.value-dt*2.5);barHitCd-=dt;});
{const up=updatePlayer;updatePlayer=function(dt){up(dt);const B=G.boss;if(!(B&&B===NP.B&&B.phase>1&&voidMode)||P.dead)return;
 const r=Math.hypot(P.pos.x,P.pos.z);if(r<=BAR_R-1.2)return;const nx=P.pos.x/r,nz=P.pos.z/r,k=(BAR_R-1.2)/r;P.pos.x*=k;P.pos.z*=k;
 const vn=P.vel.x*nx+P.vel.z*nz;if(vn>0){P.vel.x-=nx*vn*1.5;P.vel.z-=nz*vn*1.5;}player.position.copy(P.pos);
 const u=npBar.material.uniforms;u.uH.value.set(Math.atan2(P.pos.z,P.pos.x),P.pos.y-npBar.position.y);u.uHk.value=1;
 if(barHitCd<=0){barHitCd=.35;sfx('glitch');burst(tmpA.set(nx*BAR_R,P.pos.y+1,nz*BAR_R),VIO2,14,6,.3,.4);}};}
// fim do TASKKILL: desliga todo tremor de tela (KERNEL_PANIC, glitch, câmera) e zera a corrupção
function npCalm(){NP.lvl=0;NP.k4=0;if(typeof nuClearCorr==='function')nuClearCorr();else NU.corr=0;npErrHud();
 if(NP.gSet){U_PHYS.g=1;NP.gSet=false;}$('game').style.transform='none';$('game').style.filter=(G.boss&&G.boss.phase>1&&voidMode&&typeof NU_NEG!=='undefined')?NU_NEG:'none';shake=0;hitStop=0;}

// ---------- utilitários de ataque ----------
function npBeam(a,b,warn,dmg,col,w){col=col||VIO;w=w||.9;const g=new THREE.Mesh(beamGeo,addMat(col,.15));g.position.copy(a);g.lookAt(b);const L=a.distanceTo(b);scene.add(g);let t=0,h=false,hit=false;
 addFx({update(dt){t+=dt;if(t<warn){g.scale.set(.035,.035,L);return true;}if(!h){h=true;g.material.opacity=.95;sfx('zap');}
  const k=(t-warn)/.25,s=w*Math.max(0,1-k)+.01;g.scale.set(s,s,L);g.material.opacity=.95*Math.max(0,1-k);
  if(!hit&&k<.5&&!P.dead&&pointSegDist(chest(),a,b)<w*.9+.5){hit=true;hurtPlayer(dmg,null,{});}
  if(k>=1){scene.remove(g);g.material.dispose();return false;}return true;}});}
// fenda cortante do Desync: fecha em 0,5 s e cospe estilhaços teleguiados
function npRift(a,b,B,g){const m=new THREE.Mesh(beamGeo,addMat(MAG,.9));m.position.copy(a);m.lookAt(b);const L=Math.max(.5,a.distanceTo(b));scene.add(m);let t=0,cd=0;
 addFx({update(dt){t+=dt;cd-=dt;const k=Math.min(1,t/.5);m.scale.set(.35*(1-k*.6),.35*(1-k*.6),L);m.material.opacity=.9*(1-k*.4);
  if(cd<=0&&!P.dead&&pointSegDist(chest(),a,b)<1.1){cd=.4;hurtPlayer(70,null,{});}
  if(k<1)return true;scene.remove(m);m.material.dispose();const c=a.clone().lerp(b,.5);burst(c,VIO,14,8,.4,.6);
  if(live(B,g))for(let q=0;q<3;q++){const d=v3(rnd(-1,1),rnd(.1,.8),rnd(-1,1)).normalize().multiplyScalar(14);bullet(c.x,c.y,c.z,d.x,d.y,d.z,{col:MAG,dmg:50,r:.4,home:2.6,life:3});}
  return false;}});}
// varredura de laser que atravessa a arena inteira (3.11 / TASKKILL)
function npSweep(th,y,sp,dmg,warn){const u=v3(Math.cos(th),0,Math.sin(th)),n=v3(-u.z,0,u.x),a=new V3(),b=new V3();let s=-86,t=0,hit=false,dots=lineFx(C(1.4,.3,2.4));const ln=lineFx(VIO2);
 const place=()=>{a.copy(n).multiplyScalar(s).addScaledVector(u,-92);a.y=y;b.copy(n).multiplyScalar(s).addScaledVector(u,92);b.y=y;};
 place();ln.m.visible=false;dots.set(a,b,.05);
 addFx({update(dt){t+=dt;if(t<warn){dots.m.material.opacity=Math.floor(t*16)%2?.55:.15;return true;}
  if(dots){dots.kill();dots=null;ln.m.visible=true;sfx('zap');}
  s+=sp*dt;place();ln.set(a,b,.5);if(!hit&&!P.dead&&pointSegDist(chest(),a,b)<1.05){hit=true;hurtPlayer(dmg,null,{});}
  if(s>86){ln.kill();return false;}return true;}});}
// sombra quadriculada no chão; quando acaba, chama hit()
const ckTex=canvasTex(64,64,(g)=>{for(let x=0;x<4;x++)for(let y=0;y<4;y++){g.fillStyle=(x+y)%2?'#000':'#ff00ff';g.fillRect(x*16,y*16,16,16);}});ckTex.magFilter=THREE.NearestFilter;
const ckGeo=new THREE.PlaneGeometry(1,1);ckGeo.rotateX(-Math.PI/2);const cubeGeo=new THREE.BoxGeometry(1,1,1);
function npShadow(p,r,dur,hit,fall){const m=new THREE.Mesh(ckGeo,new THREE.MeshBasicMaterial({map:ckTex,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));m.scale.set(r*2,1,r*2);m.position.copy(p);scene.add(m);
 let cb=null;if(fall){cb=new THREE.Mesh(cubeGeo,new THREE.MeshBasicMaterial({map:ckTex}));cb.scale.setScalar(r*1.3);cb.position.copy(p);cb.position.y+=24;scene.add(cb);}let t=0;
 addFx({update(dt){t+=dt;m.material.opacity=.35+.5*(Math.floor(t*20)%2);if(cb)cb.position.y=p.y+.6+24*Math.pow(1-Math.min(1,t/dur),2);
  if(t<dur)return true;scene.remove(m);m.material.dispose();if(cb){scene.remove(cb);cb.material.dispose();}hit();return false;}});}

// ---------- 3.2 Morse supersônico com palavras reais ----------
const MORSE={A:'.-',P:'.--.',G:'--.',R:'.-.',M:'--',O:'---',V:'...-',Z:'--..',I:'..',N:'-.',U:'..-',L:'.-..'};
const WORDS=['MORRA','VAZIO','NULO','APAGAR'];
const npSeq=w=>{const s=[];for(const ch of w){for(const q of MORSE[ch])s.push(q);s.push(' ');}s.pop();return s;};
function npMorse(B,src,word,step,main){const seq=npSeq(word),g=NP.gen,T=seq.length*step+.3;let t=0,i=0;
 addFx({update(dt){if(!live(B,g)){if(main)npTerm(null);return false;}t+=dt;
  if(main)npTerm('&gt; TX: '+word+'\n'+seq.map((s,j)=>{const c=s===' '?'/':s;return j===i?'<b>'+c+'</b>':c;}).join(' '));
  while(i<seq.length&&t>=i*step){const s=seq[i++];if(s===' ')continue;const a=src().clone();
   if(s==='-'){const tg=chest().addScaledVector(P.vel,a.distanceTo(P.pos)/90),d=tg.sub(a).normalize();npBeam(a,a.clone().addScaledVector(d,130),.18,85,VIO2,.8);tone('sine',700,700,.12,.05);}
   else{aimedFan(a,3,.2,30,{col:VIO,dmg:55,r:.45,home:2.4,life:3},true);tone('sine',1100,1100,.05,.05);}}
  if(t>=T){if(main)npTerm(null);return false;}return true;}});
 return T;}
function npMorseAtk(B){const p2=B.phase>1,wi=Math.random()*4|0,step=p2?.15:.19;const T=npMorse(B,()=>B.sph[0].p,WORDS[wi],step,true);
 // Fase 2: os clones transmitem outras palavras ao mesmo tempo — teia cruzada
 if(p2)NU.clones.forEach((c,k)=>{if(c.g.visible)npMorse(B,()=>c.g.position.clone().add(v3(0,3,0)),WORDS[(wi+1+k)%4],step,false);});
 return T;}

// ---------- 3.3 Desync / Frame-Skip: blitz de teleportes ----------
function npDesync(B,n,fast){const g=NP.gen;let t=0,k=0,st=0,stage=0,dst=null,prev=B.pos.clone();const hold=fast?.05:.12;glitchScreen(.1);sfx('glitch');
 addFx({update(dt){if(!live(B,g)||B.fk){NU.silh.visible=false;return false;}t+=dt;if(t<.2){B.pos.copy(prev);return true;}st+=dt;
  if(stage===0){const a=Math.random()*6.283,R=rnd(4,7);dst=v3(clamp(P.pos.x+P.vel.x*.25+Math.sin(a)*R,-72,72),Math.max(PLAT_Y+.6,P.pos.y),clamp(P.pos.z+P.vel.z*.25+Math.cos(a)*R,-72,72));
   NU.silh.visible=true;NU.silh.position.copy(dst);NU.silh.lookAt(P.pos.x,dst.y,P.pos.z);sfx('tick');stage=1;st=0;}
  else if(stage===1&&st>=.15){NU.silh.visible=false;burst(B.sph[0].p,COL.purple,20,9,.4,.7);npRift(prev.clone().add(v3(0,2.2,0)),dst.clone().add(v3(0,2.2,0)),B,g);B.pos.copy(dst);prev=dst.clone();
   const p=dst.clone().add(v3(0,1.6,0));burst(p,COL.white,30,12,.4,.7);ringFx(p,VIO,6,.3,true);sfx('whoosh',.45);shake=Math.max(shake,.4);if(!P.dead&&P.pos.distanceTo(dst)<5)hurtPlayer(95,dst);stage=2;st=0;}
  else if(stage===2&&st>=hold){k++;stage=0;if(k>=n){NU.silh.visible=false;return false;}}
  return true;}});
 return .2+n*(.15+hold);}

// ---------- 3.4 Garbage Collection: zonas de corrupção, piso intacto ----------
const npGcGeo=[0,1,2,3].map(i=>{const a0=[Math.PI/2,0,Math.PI,Math.PI*1.5][i];const g=new THREE.CircleGeometry(PLAT_R-1,30,a0,Math.PI/2);g.rotateX(-Math.PI/2);const u=g.attributes.uv,p=g.attributes.position;for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)/2,p.getZ(k)/2);return g;});
const qCenter=i=>v3((i&1?1:-1)*30,PLAT_Y+1,(i&2?1:-1)*30);
function npGc(B){const qs=[nuQuad(P.pos.x,P.pos.z)];if(B.phase>1){let j;do j=Math.random()*4|0;while(j===qs[0]);qs.push(j);}
 for(const i of qs){if(NP.zones.some(z=>z.i===i))continue;const m=new THREE.Mesh(npGcGeo[i],new THREE.MeshBasicMaterial({map:nuTex,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));m.userData.keepGeo=true;m.position.y=PLAT_Y+.63;scene.add(m);NP.zones.push({i,m,t:0,on:false,spk:.6,k:-1});}
 sfx('drone');return 1.4;}
function npSpike(p){p.y=PLAT_Y+.6;telegraph(p.clone(),1.9,.3,MAG);let t=0,m=null;
 addFx({update(dt){t+=dt;if(t<.3)return true;if(!m){m=new THREE.Mesh(new THREE.ConeGeometry(.55,4.2,5),addMat(VIO2,.9));m.position.copy(p);scene.add(m);sfx('zap');burst(p,MAG,12,8,.3,.6);if(!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<2&&P.pos.y<p.y+3.6)hurtPlayer(80,p);}
  const k=(t-.3)/.4;m.position.y=p.y+Math.min(1,k*4)*2;m.scale.setScalar(Math.max(.01,1-Math.max(0,k-.5)*2));if(k>=1){uKill(m);return false;}return true;}});}
function npZonesTick(dt){NP.slow=false;let txt='';
 for(let j=NP.zones.length-1;j>=0;j--){const z=NP.zones[j];z.t+=dt;
  if(!z.on){const r=1.2-z.t;z.m.material.opacity=.4+.45*(Math.floor(z.t*14)%2);txt='GARBAGE_COLLECTION\n'+Math.max(0,r).toFixed(1)+'s';if(Math.floor(r*4)!==z.k){z.k=Math.floor(r*4);sfx('tick');}
   if(r<=0){z.on=true;z.t=0;z.m.material.color.setRGB(2.2,.5,2.8);sfx('boom',.5);shake=Math.max(shake,.6);toast('QUADRANTE CORROMPIDO<small>dano contínuo · −40% de corrida · espinhos de código</small>',1.3);}continue;}
  z.m.material.opacity=.45+.15*Math.sin(z.t*10);
  const inside=!P.dead&&Math.hypot(P.pos.x,P.pos.z)<PLAT_R&&nuQuad(P.pos.x,P.pos.z)===z.i&&P.pos.y<PLAT_Y+2.4;
  if(inside){NP.slow=true;if(P.iframe<=0&&P.dashT<=0){P.hp-=38*dt;if(Math.random()<dt*3)dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'CORROMPIDO','p');if(P.hp<=0){P.hp=0;playerDie();}}
   z.spk-=dt;if(z.spk<=0){z.spk=1.2;npSpike(P.pos.clone());}}
  else z.spk=Math.min(z.spk,.6);
  if(z.t>6){uKill(z.m);NP.zones.splice(j,1);}}
 const e=$('uGc');if(txt){e.textContent=txt;e.hidden=false;}else if(!e.hidden&&!NU.q)e.hidden=true;}
// o GC antigo tirava o chão: agora redireciona para as zonas
nuGc=function(){if(NP.B)npGc(NP.B);};

// ---------- 3.5 NULL_OVERFLOW: falsa morte, 20% oculto ----------
function npFake(B){B.fk=1;B.sp=null;clearBullets();setMusic(null);flash(.7,.8);sfx('boom',.6);NU.comp=1.2;npTerm(null);B.hp=Math.max(1,Math.round(B.maxHp*.0001));toast('NULL AVATAR // 0%',.9);
 const y0=B.pos.y,root=B.root;let t=0,s=0,ring=null,w=0;
 const drop=()=>{if(ring){scene.remove(ring);ring.material.dispose();ring=null;}};
 addFx({update(dt){if(G.boss!==B||B.dying){drop();B.fk=0;root.scale.setScalar(1.15);return false;}t+=dt;
  if(t<.9){B.pos.y=lerp(y0,PLAT_Y+1.2,t/.9);root.scale.setScalar(1.15*(1-t/.9*.45));if(Math.random()<.8)emit(B.pos.x+rnd(-1,1),B.pos.y+rnd(0,4),B.pos.z+rnd(-1,1),0,rnd(1,4),0,COL.white,.5,1);}
  else if(!s){s=1;B.name='NULL_OVERFLOW';NU.over=true;glitchScreen(.45);sfx('glitch');ring=new THREE.Mesh(vRingGeo,addMat(C(2.6,.6,3),.9));scene.add(ring);}
  else if(t<1.35){const k=(t-.9)/.45;ring.position.copy(B.pos).setY(B.pos.y+2.5);ring.lookAt(camera.position);ring.scale.setScalar(lerp(40,1,k));ring.material.opacity=.3+.7*k;root.scale.setScalar(lerp(.63,1.3,k));}
  else if(s===1){s=2;drop();root.scale.setScalar(1.15);B.pos.y=PLAT_Y+7;B.hp=B.ck=Math.round(B.maxHp*.2);B.fk=0;NP.hidden=true;NP.homK=.5;flash(1,.8);shake=2;sfx('boom',2);setMusic(B.music);NP.cd=.6;w=t;}
  else{// 4 ondas concêntricas em ritmo acelerado
   const k=[0,.2,.36,.5].filter(q=>t-w>=q).length;while(s-2<k){const c=v3(B.pos.x,PLAT_Y+.5,B.pos.z);shockRing(c,95,30+(s-2)*12,85,C(2.6,.6,3));sfx('heavy');s++;}if(s>=6)return false;}
  return true;}});}

// ---------- 3.6 Enxame de Pacotes Corrompidos MK-II ----------
function npSwarm(B){const g=NP.gen,n=B.phase>1?16:10;npAlert('[TRACKING_LOCK // OVERLOAD]',1.6);tone('square',2600,3400,.5,.04);tone('sawtooth',3900,3600,.6,.025);
 for(let k=0;k<3;k++){const r=new THREE.Mesh(vRingGeo,addMat(MAG,.9));scene.add(r);let t=-k*.12;
  addFx({update(dt){t+=dt;r.visible=t>0;r.position.copy(chest());r.lookAt(camera.position);r.scale.setScalar(Math.max(.6,6-Math.max(0,t)*9));if(t>.75){scene.remove(r);r.material.dispose();return false;}return true;}});}
 let t=0,w=0;
 addFx({update(dt){if(!live(B,g))return false;t+=dt;if(w<2&&t>.6+w*.7){w++;const c=B.sph[0].p;sfx('glitch');for(let k=0;k<n;k++){const d=v3(rnd(-1,1),rnd(-.2,1),rnd(-1,1)).normalize().multiplyScalar(15);bullet(c.x,c.y,c.z,d.x,d.y,d.z,{col:k%2?VIO2:DRK,dmg:50,r:.42,home:4.2,acc:.22,life:4.2});}}return w<2;}});
 return 2.2;}

// ---------- 3.7 Lanças de Ponteiro Nulo (mira preditiva) ----------
const spGeo=(()=>{const g=new THREE.OctahedronGeometry(1,0);g.scale(.13,.13,1.5);return g;})();
function npSpears(B){const g0=NP.gen,mat=new THREE.MeshBasicMaterial({color:WHT}),hot=new THREE.MeshBasicMaterial({color:C(3,2.4,3.4)}),S=[];let t=0,rot=Math.random()*6,nf=0;
 for(let k=0;k<12;k++){const m=new THREE.Mesh(spGeo,mat);scene.add(m);S.push({m,a:k/12*6.283,st:0,t:0,v:null,ln:null});}sfx('chime');
 const aim=s=>{const c=chest(),lead=.2+s.m.position.distanceTo(c)/75;const tg=c.addScaledVector(P.vel,lead);if(P.dashT>0)tg.addScaledVector(P.dashDir,6);return tg;};
 addFx({update(dt){t+=dt;rot+=dt*3.4;const c=chest(),end=!live(B,g0)||t>6;let alive=0;
  for(const s of S){if(s.st===3)continue;if(end){scene.remove(s.m);if(s.ln)s.ln.kill();s.st=3;continue;}alive++;
   if(s.st===0){const a=s.a+rot;s.m.position.set(c.x+Math.cos(a)*10,c.y+1+Math.sin(a*2)*1.5,c.z+Math.sin(a)*10);s.m.lookAt(c);}
   else if(s.st===1){s.t+=dt;const tg=aim(s),e=tg.clone().sub(s.m.position).normalize();s.ln.set(s.m.position,s.m.position.clone().addScaledVector(e,90),.035);s.m.lookAt(tg);
    if(s.t>=.2){s.st=2;s.t=0;s.ln.kill();s.ln=null;s.v=e.multiplyScalar(75);sfx('whoosh',.3);}}
   else{s.m.position.addScaledVector(s.v,dt);s.t+=dt;if(!P.dead&&s.m.position.distanceTo(chest())<1.4){hurtPlayer(85,s.m.position);s.t=9;}if(s.t>1.3){scene.remove(s.m);s.st=3;}}}
  if(end){mat.dispose();hot.dispose();return false;}
  if(t>.6+nf*.5&&nf<4){nf++;let q=0;for(const s of S){if(s.st!==0)continue;s.st=1;s.t=0;s.m.material=hot;s.ln=lineFx(C(2.6,2.2,3.2));if(++q>=3)break;}}
  return alive>0;}});
 return 3;}

// ---------- 3.8 Singularidade 0x00 ----------
function npSing(B){const g0=NP.gen;NP.center=5.2;const c=v3(0,PLAT_Y+6,0),g=new THREE.Group();g.position.copy(c);
 g.add(new THREE.Mesh(new THREE.SphereGeometry(2.4,24,16),new THREE.MeshBasicMaterial({color:0})));for(let k=0;k<2;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(3.3+k*1.3,.12,6,48),addMat(k?MAG:VIO2,.85));r.rotation.set(1.2+k*.4,k,0);g.add(r);}g.add(glowSprite(C(1.6,.3,3),14));scene.add(g);
 npAlert('[GRAVITY_LEAK // 0x00]',2.4);$('npLens').style.opacity=1;sfx('drone');let t=0,rk=0,ob=0,hc=0;const v=new V3();
 addFx({update(dt){t+=dt;hc-=dt;if(!live(B,g0)||t>5){uKill(g);$('npLens').style.opacity=0;return false;}
  g.children.forEach((o,i)=>{if(i===1||i===2)o.rotation.z+=dt*(1.5+i);});
  const ch=chest();v.subVectors(c,ch);const d=v.length();v.normalize();if(!P.dead&&P.dashT<=0){P.vel.addScaledVector(v,(10+t*8)*dt);P.pos.x+=v.x*(4+t*2.4)*dt;P.pos.z+=v.z*(4+t*2.4)*dt;}
  if(d<3.2&&hc<=0){hc=.8;hurtPlayer(120,c,{unblockable:true});}
  if(t>rk*.42+.3){rk++;ringShot(c,14,10,{col:DRK,dmg:55,r:.75,spin:rk%2?.45:-.45,life:6},rk*.37,0);}
  if(ob<2&&t>.8+ob*1.8){ob++;for(let k=0;k<4;k++){const a=k*1.571+ob;bullet(c.x+Math.cos(a)*3,c.y,c.z+Math.sin(a)*3,Math.cos(a)*12,rnd(-2,4),Math.sin(a)*12,{col:VIO2,dmg:60,r:.8,home:1.7,life:5.5});}sfx('chime');}
  if(Math.random()<.9){const q=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();emit(c.x+q.x*20,c.y+q.y*20,c.z+q.z*20,-q.x*26,-q.y*26,-q.z*26,COL.purple,.5,.7);}
  return true;}});
 return 3.2;}

// ---------- 3.9 Bit-Rot Storm ----------
function npStorm(B){const g0=NP.gen;NU.comp=5.2;npAlert('[BIT-ROT STORM]',1.6);sfx('rumble',2);npDesync(B,6,true);let t=0,nb=0,nl=0;
 addFx({update(dt){if(!live(B,g0))return false;t+=dt;
  while(t<5&&nb<t/.11){nb++;const p=v3(P.pos.x+P.vel.x*.35+rnd(-15,15),PLAT_Y+.62,P.pos.z+P.vel.z*.35+rnd(-15,15)),r=rnd(1.1,2);
   npShadow(p,r,.3,()=>{burst(p,MAG,10,8,.35,.6);if(!P.dead&&Math.abs(P.pos.x-p.x)<r+.4&&Math.abs(P.pos.z-p.z)<r+.4&&P.pos.y<p.y+3)hurtPlayer(70,p);},true);}
  while(t<4.6&&nl<t/.9){nl++;const a=Math.random()*6.283,dx=Math.cos(a),dz=Math.sin(a);
   for(let k=0;k<4;k++){const p=v3(P.pos.x+dx*(k-1.5)*5,PLAT_Y+.62,P.pos.z+dz*(k-1.5)*5);
    npShadow(p,1.6,.3+k*.12,()=>{bolt(p.clone().setY(PLAT_Y+60),p.clone(),.5,C(2.6,.6,3.2),C(2.6,2.6,3.2));flash(.12,.15);sfx('zap');if(!P.dead&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<2.4)hurtPlayer(90,p);});}}
  return t<5;}});
 return 5;}

// ---------- 3.10 Phantom Echoes (Fase 2) ----------
function npEcho(){NP.echo=8;$('npEcho').hidden=false;sfx('glitch');toast('PHANTOM ECHOES<small>cada dash ou salto deixa uma mina de estática</small>',1.4);return 2;}
function npMine(p){const s=glowSprite(MAG,2.4);s.position.copy(p).setY(p.y+1);scene.add(s);let t=0;
 addFx({update(dt){t+=dt;s.scale.setScalar(2.4+Math.sin(t*40)*.6);if(t<.6)return true;scene.remove(s);const c=s.position;burst(c,VIO2,24,10,.4,.7);sfx('zap');
  if(!P.dead&&P.pos.distanceTo(p)<2.6)hurtPlayer(70,c);for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])bullet(c.x,c.y,c.z,x*13,0,z*13,{col:MAG,dmg:45,r:.35,home:1.8,life:3});return false;}});}

// ---------- 3.11 Varredura de Kernel (Fase 2) ----------
function npKernel(B){const g0=NP.gen,ths=[0,Math.PI/2,Math.PI/4,-Math.PI/4];npAlert('[KERNEL_SWEEP]',1.2);let t=0,n=0;
 addFx({update(dt){if(!live(B,g0))return false;t+=dt;if(n<6&&t>n*.75){const th=ths[n%4]+(Math.random()<.5?Math.PI:0);npSweep(th,PLAT_Y+1.25,n%2?36:22,85,.32);npSweep(th+Math.PI/2,PLAT_Y+(n%2?4.4:1.25),n%2?22:36,85,.32);n++;}return n<6;}});
 return 5;}

// ---------- 3.12 Execução Remota (< 30%) ----------
function npRemote(B){NP.rkT=24;NP.excl='rk';B.fk=1;const root=B.root,home=B.pos.clone();root.visible=false;B.pos.y=PLAT_Y+400;burst(home,VIO,60,14,.6,.9);sfx('glitch');$('npRK').hidden=false;
 const R=[.5,.8,1.1,1.5].map((lag,k)=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.RingGeometry(1.5,1.8,32),addMat(MAG,.9)));const cr=new THREE.Mesh(new THREE.PlaneGeometry(4.4,.14),addMat(MAG,.9));g.add(cr);const c2=new THREE.Mesh(new THREE.PlaneGeometry(.14,4.4),addMat(MAG,.9));g.add(c2);g.position.copy(P.pos);scene.add(g);return {g,lag,f:.35+k*.17};});
 const me={fin(){R.forEach(r=>uKill(r.g));$('npRK').hidden=true;if(NP.rk===me)NP.rk=null;NP.excl='';root.visible=true;}};NP.rk=me;let t=0;
 addFx({update(dt){if(NP.rk!==me)return false;t+=dt;if(G.boss!==B||B.dying){me.fin();B.fk=0;return false;}
  $('npRK').querySelector('span').textContent='[REMOTE_EXECUTION: '+Math.max(0,5-t).toFixed(1)+'s]';
  for(const r of R){r.g.position.lerp(tmpE.set(P.pos.x,P.pos.y+1,P.pos.z),Math.min(1,dt*2.2/r.lag));r.g.lookAt(camera.position);r.f-=dt;
   if(r.f<=0&&t<4.9){r.f=.7;const p=r.g.position.clone();burst(p,DRK,26,12,.4,.8);burst(p,VIO2,14,9,.3,.6);ringFx(p,VIO2,5,.3,true);sfx('boom',.25);if(!P.dead&&p.distanceTo(chest())<2.7)hurtPlayer(85,p);}}
  if(t<5)return true;me.fin();B.pos.set(0,PLAT_Y+3,0);B.fk=0;flash(.4,.4);sfx('heavy');burst(v3(0,PLAT_Y+4,0),VIO2,70,18,.7,1);
  const y=PLAT_Y+1.4;npBeam(v3(-95,y,0),v3(95,y,0),.45,140,MAG,2.4);npBeam(v3(0,y,-95),v3(0,y,95),.45,140,MAG,2.4);return false;}});
 return 5.8;}

// ---------- 3.13 Sequestro de Input ----------
function npHijack(B){const g0=NP.gen;NP.excl='hij';const ln=lineFx(VIO2);let t=0,caught=false;sfx('drone');npAlert('[SYS_OVERRIDE // INPUT_HIJACK]',1.2);
 addFx({update(dt){t+=dt;if(!caught){if(!live(B,g0)){ln.kill();NP.excl='';return false;}ln.set(B.sph[0].p,chest(),.04+.05*Math.abs(Math.sin(t*50)));
   if(t<.55)return true;ln.kill();if(P.dashT>0||P.iframe>0){NP.excl='';dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'ESQUIVA','info');return false;}
   caught=true;NP.hij={t:3.5,n:0,dir:new V3(1,0,0),dt:0,opp:'KeyS',w:[lineFx(VIO),lineFx(MAG),lineFx(VIO2)]};sfx('glitch');glitchScreen(.2);return true;}
  const H=NP.hij;if(!H)return false;if(!live(B,g0)){npHijEnd(false);return false;}H.t-=dt;H.dt-=dt;
  if(H.dt<=0){H.dt=.9;const z=NP.zones.find(q=>q.on);const tg=z?qCenter(z.i):Math.random()<.6?B.pos.clone():v3(rnd(-60,60),0,rnd(-60,60));
   H.dir.set(tg.x-P.pos.x,0,tg.z-P.pos.z);if(H.dir.lengthSq()<1)H.dir.set(rnd(-1,1),0,rnd(-1,1));H.dir.normalize();
   const f=fwdFlat(),df=H.dir.dot(f),dr=H.dir.x*Math.cos(yaw)-H.dir.z*Math.sin(yaw);H.opp=Math.abs(df)>Math.abs(dr)?(df>0?'KeyS':'KeyW'):(dr>0?'KeyA':'KeyD');}
  const a=B.sph[0].p,c=chest();H.w.forEach(w=>w.set(tmpA.copy(a).add(tmpB.set(rnd(-.5,.5),rnd(-.5,.5),rnd(-.5,.5))).clone(),c.clone().add(tmpB.set(rnd(-.4,.4),rnd(-.4,.4),rnd(-.4,.4))),.05));
  yaw+=rnd(-1,1)*dt*2.5;if(Math.random()<dt*3&&P.atkCd<=0)attack();
  npMid('[PROCESSO_INVADIDO: PRESSIONE DASH 5X PARA RETOMAR CONTROLE]<br><small>ou a tecla oposta ao movimento ('+H.opp.slice(3)+')</small><i><u style="transform:scaleX('+(H.n/5)+')"></u></i>');
  if(H.n>=5||H.t<=0){npHijEnd(H.n>=5);return false;}return true;}});
 return 4.2;}
function npHijPress(){const H=NP.hij;if(!H)return;H.n++;sfx('parry');burst(chest(),VIO2,12,6,.3,.5);}
function npHijEnd(won){const H=NP.hij;if(H)H.w.forEach(w=>w.kill());NP.hij=null;if(NP.excl==='hij')NP.excl='';npMid(null);
 if(won){toast('CONTROLE RETOMADO',1.2);flash(.3,.3);if(NP.B)NP.B.stunT=Math.max(NP.B.stunT,.8);P.iframe=Math.max(P.iframe,.5);}}

// ---------- 3.14 Injeção de Comando (Fase 2) ----------
function npInject(B){const g0=NP.gen;NP.excl='inj';NP.center=3;const me={t:0};NP.inj=me;const c=v3(0,PLAT_Y+1.5,0),g=new THREE.Group();g.position.copy(c);
 g.add(new THREE.Mesh(new THREE.SphereGeometry(1.8,20,14),new THREE.MeshBasicMaterial({color:0})),glowSprite(MAG,9));scene.add(g);$('hud').classList.add('npBW');sfx('glitch');let hc=0;
 addFx({update(dt){me.t+=dt;hc-=dt;if(NP.inj!==me||!live(B,g0)||me.t>2.5){uKill(g);if(NP.inj===me){NP.inj=null;NP.excl='';npMid(null);}$('hud').classList.remove('npBW');return false;}
  npMid('&gt; EXECUTANDO: player.transform.position = void_center;<i><u style="transform:scaleX('+(1-me.t/2.5).toFixed(2)+')"></u></i>');
  if(chest().distanceTo(c)<2.8&&hc<=0){hc=.7;hurtPlayer(150,c,{unblockable:true});}return true;}});
 return 2.9;}

// ---------- 3.15 Corrupção de Janela & Interface ----------
function npWindow(B){const g0=NP.gen;NP.excl='win';$('npPop').hidden=false;sfx('glitch');glitchScreen(.15);
 ['stats','weapons','buffs'].forEach((id,i)=>{const e=$(id);if(!e)return;const r=e.getBoundingClientRect();e.style.transition='transform '+(.9+i*.2)+'s cubic-bezier(.55,0,1,.45)';e.style.transform='translateY('+Math.max(0,innerHeight-r.bottom-4)+'px) rotate('+rnd(-14,14).toFixed(1)+'deg)';});
 let t=0,n=0;const els=[$('game'),$('hud')];
 addFx({update(dt){t+=dt;if(!live(B,g0)||t>4.2){npWinEnd();return false;}
  if(n<3&&t>.5+n*.8){n++;const a=B.sph[0].p.clone(),d=aimDir(a).clone();npBeam(a,a.clone().addScaledVector(d,120),.3,90,MAG,1.2);
   const sx=(d.x*Math.cos(yaw)-d.z*Math.sin(yaw))*80;els.forEach(e=>{e.style.transition='transform .25s ease-out';e.style.transform='translate('+sx.toFixed(0)+'px,'+rnd(-24,24).toFixed(0)+'px)';});sfx('whoosh',.4);}
  if(t>2.4)$('npPop').hidden=true;return true;}});
 return 4.4;}
function npWinEnd(){['stats','weapons','buffs'].forEach(id=>{const e=$(id);if(e){e.style.transition='transform .4s ease-out';e.style.transform='';}});[$('game'),$('hud')].forEach(e=>{e.style.transition='';e.style.transform='';});$('npPop').hidden=true;if(NP.excl==='win')NP.excl='';}

// ---------- 3.16 TASKKILL /F (< 15%): LASER DE FALHAS ----------
//  O Null para no lugar e dispara um laser enorme e LENTO que persegue o jogador (gira no máx. TKL.w rad/s).
//  Chegada lenta: a mira nasce TKL.off rad ao lado do jogador e varre devagar; TKL.warn s só de aviso (sem dano);
//  depois o feixe sai do Null e cresce até o comprimento total em TKL.grow s. Disparo dura TKL.dur s.
//  Encostar = morte instantânea (o dash atravessa). Sobreviveu → Null atordoado e vulnerável por 3 s.
//  Foi pego → tela "NULL_AVATAR.EXE VENCEU." e a luta do Null recomeça do início (sem tela de título).
const TKL={warn:2.6,grow:1.6,dur:5,w:.32,R:4.6,L:260,off:1.05};
function npTaskkill(B){NP.tkDone=true;NP.excl='tk';setMusic(null);clearBullets();sfx('drone');sfx('glitch');glitchScreen(.25);
 toast('TASKKILL /F // LASER DE FALHAS<small>sobreviva 5 s · encostar = morte · o dash atravessa</small>',2.4);
 const root=new THREE.Group();scene.add(root);const mk=(col,op)=>{const m=new THREE.Mesh(beamGeo,addMat(col,op));root.add(m);return m;};
 const outer=mk(VIO,.25),mid=mk(MAG,.55),core=mk(WHT,.95),warn=mk(MAG,.5);
 const sl=[0,1,2,3,4,5].map(i=>{const g=new THREE.Group(),m=new THREE.Mesh(beamGeo,addMat(i%2?VIO2:WHT,.8));g.add(m);scene.add(g);return {g,m,t:0};});
 const o0=B.sph[0].p.clone(),dir=tmpA.subVectors(chest(),o0).normalize().clone();dir.applyAxisAngle(UP,TKL.off*(Math.random()<.5?1:-1));// nasce de lado e varre até o jogador
 const me={t:0,nodes:[],dir,kill(){uKill(root);sl.forEach(s=>uKill(s.g));}};NP.tk=me;$('npTK').hidden=false;
 const ax=new V3(),tg=new V3(),v=new V3();
 addFx({update(dt){if(NP.tk!==me)return false;if(G.boss!==B||B.dying){npTkEnd(false);return false;}if(P.dead||CN.on)return true;
  me.t+=dt;const fire=me.t>=TKL.warn,o=B.sph[0].p;
  // mira: gira em direção ao peito do jogador com velocidade angular limitada
  tg.subVectors(chest(),o).normalize();const ang=Math.acos(clamp(dir.dot(tg),-1,1));
  if(ang>1e-4){ax.crossVectors(dir,tg);if(ax.lengthSq()<1e-8)ax.set(0,1,0);ax.normalize();dir.applyAxisAngle(ax,Math.min(ang,TKL.w*dt));dir.normalize();}
  root.position.copy(o);root.lookAt(tmpB.copy(o).add(dir));
  const jit=()=>1+rnd(-.18,.18),len=fire?TKL.L*Math.min(1,.04+(me.t-TKL.warn)/TKL.grow):TKL.L;
  if(!fire){const k=me.t/TKL.warn;warn.visible=true;warn.scale.set(.08+.5*k,.08+.5*k,TKL.L);warn.material.opacity=.25+.5*Math.abs(Math.sin(me.t*(8+k*22)));outer.visible=mid.visible=core.visible=false;}
  else{if(warn.visible){warn.visible=false;outer.visible=mid.visible=core.visible=true;sfx('boom',1.4);sfx('zap');flash(.5,.3);shake=1.4;}
   const s=TKL.R;outer.scale.set(s*1.6*jit(),s*1.6*jit(),len);mid.scale.set(s*.95*jit(),s*.95*jit(),len);core.scale.set(s*.42,s*.42,len);
   if(len<TKL.L){const p=tmpB.copy(o).addScaledVector(dir,len);burst(p,Math.random()<.5?VIO2:MAG,6,10,.5,.4);}// frente do feixe avançando
   outer.material.opacity=.18+.14*Math.random();mid.material.opacity=.45+.3*Math.random();shake=Math.max(shake,.35);
   // fatias deslocadas (falhas de pixel) ao longo do feixe
   for(const q of sl){q.t-=dt;if(q.t<=0){q.t=rnd(.05,.14);const u0=rnd(4,Math.max(5,len*.6)),sln=rnd(6,26),off=v.set(rnd(-1,1),rnd(-1,1),0).multiplyScalar(s*rnd(.8,1.8));
     q.g.position.copy(o).addScaledVector(dir,u0);q.g.lookAt(tmpB.copy(q.g.position).add(dir));q.m.position.set(off.x,off.y,0);const w=s*rnd(.35,1.1);q.m.scale.set(w,w*rnd(.3,1),sln);q.g.visible=Math.random()<.8;}}
   for(let k=0;k<5;k++){const u=rnd(2,Math.min(90,len));const p=tmpB.copy(o).addScaledVector(dir,u);emit(p.x,p.y,p.z,rnd(-6,6),rnd(-6,6),rnd(-6,6),Math.random()<.5?VIO2:MAG,.5,.35);}
   if(Math.random()<dt*3)glitchScreen(.08);
   // acerto: distância do peito ao eixo do feixe
   const c=chest();v.subVectors(c,o);const tt=v.dot(dir);if(tt>0&&tt<len&&v.addScaledVector(dir,-tt).length()<TKL.R*1.05&&P.dashT<=0&&P.iframe<=0){npTkEnd(false);npLaserKill(B);return false;}}
  const left=Math.max(0,TKL.dur-Math.max(0,me.t-TKL.warn)),k=1-left/TKL.dur,bars=Math.round(k*10);
  $('npTK').textContent='C:\\FIRMAMENTO> taskkill /f /im player.exe '+(fire?'['+'█'.repeat(bars)+'░'.repeat(10-bars)+'] SOBREVIVA: '+left.toFixed(1)+' s':'— MIRANDO...');
  if(fire&&me.t>=TKL.warn+TKL.dur){npTkEnd(true);return false;}return true;}});
 return TKL.warn+TKL.dur+.2;}
// foi pego pelo laser: tela "NULL_AVATAR.EXE VENCEU." com falhas + morte (a luta recomeça normalmente)
function npLaserKill(B){const e=$('npDead'),sl=[...e.children];e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';
 sfx('glitch');sfx('boom',1.6);noise(1.2,.3,'bandpass',700,200);flash(1,.3);
 const iv=setInterval(()=>{sl.forEach(s=>{const on=Math.random()<.6;s.style.setProperty('--y',rnd(0,92).toFixed(1)+'%');s.style.setProperty('--h',(on?rnd(1.5,9):0).toFixed(1)+'%');s.style.setProperty('--x',rnd(-60,60).toFixed(0)+'px');s.style.setProperty('--hr',rnd(-90,90).toFixed(0)+'deg');});},70);
 P.dashT=P.inv=P.iframe=0;hurtPlayer(P.maxHp*20,B.sph[0].p,{unblockable:true});if(!P.dead){P.hp=0;playerDie();}
 NP.reboot=true;P.deadT=3.8;// a tela fica até o fim; depois a luta recomeça do zero (veja o respawn abaixo)
 setTimeout(()=>{clearInterval(iv);e.hidden=true;},3800);}
// morte pelo laser: em vez de voltar no checkpoint, reinicia a luta do Null desde a chegada (sem tela de título)
{const rs=respawn;respawn=function(){const B=NP.B;if(!NP.reboot||!B||G.boss!==B)return rs.apply(this,arguments);NP.reboot=false;
 $('dead').hidden=true;$('npDead').hidden=true;player.visible=true;try{if(B.cleanup)B.cleanup();}catch(x){console.warn(x);}
 if(typeof arenaRestore==='function')arenaRestore();clearBullets();clearCombatFx();npCalm();beginBoss(G.idx);P.inv=2;};}
function npBreakNode(n){n.hp--;n.cd=.18;burst(n.g.position,MAG,16,8,.3,.5);sfx('hit');if(n.hp<=0){n.g.visible=false;burst(n.g.position,VIO2,50,14,.6,.9);sfx('glitch');toast('NÓ DE CÓDIGO DESTRUÍDO',.8);}}
function npNodeHit(){const T=NP.tk;if(!T)return;const ch=chest(),f=camFwd(),ff=fwdFlat();
 for(const n of T.nodes){if(n.hp<=0||n.cd>0)continue;const p=n.g.position,d=p.distanceTo(ch);let ok=d<8.5&&tmpA.subVectors(p,ch).normalize().dot(ff)>.2;
  if(!ok&&d<110){const v=tmpB.subVectors(p,camera.position),tt=v.dot(f);if(tt>0)ok=v.addScaledVector(f,-tt).length()<2.6;}
  if(ok){npBreakNode(n);break;}}}
{const hb=hitBoss;hitBoss=function(B,base,at,o){const r=hb.apply(this,arguments);const T=NP.tk;if(T&&B&&B.id==='null'&&at){const n=T.nodes.find(q=>q.hp>0&&q.cd<=0&&(q.g.position.distanceTo(at)<3.5||o&&o.core));if(n)npBreakNode(n);}return r;};}
function npTkEnd(won){const T=NP.tk;if(!T)return;NP.tk=null;T.nodes.forEach(n=>uKill(n.g));if(T.kill)T.kill();npCalm();$('npTK').hidden=true;if(NP.excl==='tk')NP.excl='';const B=NP.B;
 if(won&&B){burst(B.sph[0].p,VIO2,140,26,1,1.4);ringFx(B.sph[0].p.clone(),MAG,30,.6,true);flash(.6,.6);shake=1.4;sfx('boom',1.2);B.stunT=3;B.vulnT=3;toast('PROCESSO ABORTADO<small>o Null Avatar está atordoado · 3 s</small>',2);setMusic(B.music);}}
function npCrash(){NP.crashed=true;$('npDead').hidden=false;setMusic(null);try{AU.ctx&&AU.ctx.suspend();}catch(x){}paused=true;if(document.pointerLockElement)document.exitPointerLock();
 // navegador não deixa encerrar o processo: tenta fechar a aba e, se não puder, reinicia o jogo do zero (menu)
 setTimeout(()=>{try{window.close();}catch(x){}setTimeout(()=>location.reload(),700);},2600);}

// ---------- seleção dos ataques ----------
// [peso, função, teleguiado, exclusivo, requisito: 2 = Fase 2, 3 = abaixo de 30%]
const SPC={morse:[3,npMorseAtk],desync:[2.5,B=>npDesync(B,B.phase>1?6:4,false)],gc:[1.4,npGc],swarm:[2.2,npSwarm,1],spears:[2,npSpears,1],sing:[1.2,npSing,1],storm:[1.1,npStorm],
 hijack:[.9,npHijack,0,1],window:[.7,npWindow,0,1],echo:[1.2,npEcho,0,0,2],kernel:[1.6,npKernel,0,0,2],inject:[.9,npInject,0,1,2],remote:[5,npRemote,0,1,3]};
function npPick(B){const p2=B.phase>1,lo=B.hp<B.maxHp*.3,L=[];let W=0;
 for(const k in SPC){const s=SPC[k];if(s[4]===2&&!p2||s[4]===3&&(!lo||NP.rkT>0)||s[3]&&NP.excl||k===NP.last||(k==='sing'||k==='inject')&&NP.center>0||k==='echo'&&NP.echo>0)continue;const w=s[0]*(s[2]&&NP.homK<1?2:1);L.push([k,w]);W+=w;}
 if(!L.length)return;let r=Math.random()*W,k=L[0][0];for(const q of L){r-=q[1];if(r<=0){k=q[0];break;}}
 NP.last=k;const dur=SPC[k][1](B)||2;NP.busy=dur;
 // folga depois de cada padrão: 0,7 s (Fase 1) / 0,4 s (Fase 2). Antes a Fase 2 começava o próximo 0,2 s ANTES do atual terminar → spam
 NP.cd=Math.max(.35,(dur+(p2?.4:.7))*(SPC[k][2]?NP.homK:1));}
function npSwap(B){const c=NU.clones[Math.random()*2|0];if(!c||!c.g.visible)return;const old=B.pos.clone(),q=c.g.position;B.pos.set(q.x,Math.max(PLAT_Y+3,q.y+1),q.z);c.a=Math.atan2(old.x-B.pos.x*.3,old.z-B.pos.z*.3);c.tk=0;
 NP.blind=.15;$('npBlind').style.opacity=1;sfx('glitch');burst(old.clone().setY(old.y+2),VIO,30,10,.4,.7);}
function npClear(reset){NP.gen++;if(NP.tk){npTkEnd(false);}if(reset)NP.tkDone=false;if(NP.hij)npHijEnd(false);NP.inj=null;$('hud').classList.remove('npBW');if(NP.rk)NP.rk.fin();
 if(NP.B){NP.B.root.visible=true;NP.B.fk=0;}npWinEnd();NP.zones.forEach(z=>uKill(z.m));NP.zones.length=0;$('uGc').hidden=true;NP.echo=0;$('npEcho').hidden=true;npTerm(null);npMid(null);$('npAl').hidden=true;$('npLens').style.opacity=0;
 NP.lvl=0;NP.k4=0;if(NP.gSet){U_PHYS.g=1;NP.gSet=false;$('game').style.transform='none';}NP.cd=3;NP.excl='';NP.busy=0;NP.center=0;NP.slow=false;if(NU.silh)NU.silh.visible=false;}

MAKERS[6]=(mk=>function(){const B=mk();NP.B=B;const ai4=B.ai,arr=B.arrival,rs=B.reset,cl=B.cleanup,ch=B.chips;
 B.phases=[{at:.5,fn(){phaseCine(B,'void');NP.cd=2.5;NP.swapT=5;toast('ZERO ABSOLUTO<small>velocidade 1,55× · ataques sem pausa</small>',2);}},{at:.01,fn(){npFake(B);}}];
 B.arrival=()=>{const s=arr(),on0=s.shots[0].on;s.shots[0].on=function(){on0.call(this);P.adr=Math.max(0,P.adr-25);};npClear(true);NP.hidden=false;NP.homK=1;NP.rkT=0;return s;};
 B.reset=()=>{rs();npClear(true);};B.cleanup=()=>{cl();npClear(false);NP.hidden=false;NP.homK=1;};
 B.chips=()=>{const c=ch();if(NP.lvl>=4)c.push(['KERNEL_PANIC · GRAVIDADE INSTÁVEL','#f0abfc']);if(NP.homK<1)c.push(['NULL_OVERFLOW · TELEGUIADOS EM DOBRO','#f87171']);if(NP.tk)c.push(['TASKKILL — SOBREVIVA AO LASER','#fca5a5']);return c;};
 B.ai=dt=>{if(B.fk>0)return;NU.cd=1e9;B.sp=null;const p2=B.phase>1;
  // perseguição imediata: 1,35× (1,55× no Zero Absoluto) a velocidade de corrida do jogador
  if(!NP.rk&&!NP.tk){const sp=18*(P.runMul||1)*(p2?1.55:1.35),dx=P.pos.x-B.pos.x,dz=P.pos.z-B.pos.z,d=Math.hypot(dx,dz);if(d>7){const k=Math.min(d-7,sp*dt)/d;B.pos.x+=dx*k;B.pos.z+=dz*k;}B.pos.x=clamp(B.pos.x,-76,76);B.pos.z=clamp(B.pos.z,-76,76);}
  if(p2){NP.swapT-=dt;if(NP.swapT<=0){NP.swapT=5;npSwap(B);}}
  if(!NP.tkDone&&B.hp<B.maxHp*.15&&B.hp>B.maxHp*.011&&!NP.excl){NP.busy=npTaskkill(B);NP.cd=NP.busy+.2;}// NP.busy: os padrões-base não disparam por baixo do laser
  NP.rkT-=dt;NP.cd-=dt;if(NP.cd<=0&&!NP.tk)npPick(B);
  if(NP.busy<=0)ai4(dt);};   // os padrões-base só rodam no intervalo entre dois especiais (antes, na Fase 2, rodavam sempre por baixo → spam)
 return B;})(MAKERS[6]);

U_TICKS.push(function npTick(dt){if(alT>0){alT-=dt;if(alT<=0)$('npAl').hidden=true;}if(NP.blind>0){NP.blind-=dt;if(NP.blind<=0)$('npBlind').style.opacity=0;}
 const B=G.boss,on=!!(B&&B===NP.B);
 if(!on){if(NP.zones.length||NP.lvl||NP.tk||NP.hij||NP.inj||NP.gSet||NP.echo>0||NP.rk)npClear(false);return;}
 if(NU.corr===0&&NP.lvl){NP.lvl=0;NP.k4=0;}
 if(NP.hidden&&B.active)$('bossHp').textContent='??? / ???';
 NU.clones.forEach(c=>{if(c.tk>.083)c.tk=.083;});   // clones travados em 12 FPS
 if(CN.on)return;NP.busy-=dt;NP.center-=dt;
 // ERR_04: gravidade instável + micro-stutter por 3 s
 if(NP.k4>0){NP.k4-=dt;U_PHYS.g=1.9;NP.gSet=true;NP.st-=dt;if(NP.st<=0){NP.st=rnd(.05,.16);$('game').style.transform=Math.random()<.5?`translate(${rnd(-4,4)|0}px,${rnd(-3,3)|0}px)`:'none';if(Math.random()<.25)hitStop=Math.max(hitStop,.035);}}
 else if(NP.gSet){NP.gSet=false;U_PHYS.g=1;$('game').style.transform='none';}
 npZonesTick(dt);
 if(NP.echo>0){NP.echo-=dt;if(!P.dead){if(P.dashT>0&&NP.dashPrev<=0)npMine(NP.lastPos.clone());if(NP.wasGround&&!P.onGround&&P.vel.y>8)npMine(NP.lastPos.clone());}if(NP.echo<=0)$('npEcho').hidden=true;}
 NP.dashPrev=P.dashT;NP.wasGround=P.onGround;NP.lastPos.copy(P.pos);});
}
