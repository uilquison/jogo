'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 18 — DEVORADOR DO MULTIVERSO: rework
//  Envolve o upd-3 (fases, dimensões, Julio) e adiciona: pontos fracos por segmento, Pressão Cósmica,
//  boost de reentrada, barreira da Fenda Dimensional, Cerco com laser cabeça–cauda, chicote sequencial,
//  detritos na Singularidade, Mandíbulas por quadrante, travessia surpresa, "X" do Céu Estilhaçado,
//  fendas residuais, brechas ciano no Devorador de Mundos, paredes do Frenesi, paleta por dimensão
//  e as 6 mecânicas letais (Mordida, Guilhotina, Cascata, Esmagamento, Chicote de Relâmpagos, Fome Cósmica).
// =====================================================================
{
const PUR=C(2.4,.5,3),CYA=C(.4,2.4,3),MAG=C(2.8,.4,2.4),WV=C(3,2.6,3.4);
const DX={B:null,press:0,boost:0,tailCd:0,arcCd:0,whipCd:0,biteCd:0,bite:null,rupt:0,gu:{cd:10,on:null,burn:0},quad:-1,quadT:0,xT:6,crush:null,crushCd:12,
 sp:null,lastHA:null,cascN:0,ult:null,clearT:0,frT:0,hunger:null,hungerCd:6,prev:'',whipAlt:false,marks:new Set(),slowSet:false,gSet:false};
window.DX=DX;
uDoc(`#dxAl{position:absolute;left:50%;top:22%;transform:translateX(-50%);font:700 clamp(15px,1.6vw,24px)/1.35 var(--display);letter-spacing:.12em;color:#e9d5ff;text-shadow:0 0 14px #9333ea,0 0 30px #06b6d4;text-align:center;pointer-events:none}#dxAl[hidden],#dxArr[hidden]{display:none}
#dxArr{position:absolute;inset:0;pointer-events:none;opacity:.5;background:repeating-linear-gradient(180deg,transparent 0 46px,rgba(147,51,234,.0) 46px),url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><path d='M40 62 L22 40 H34 V16 H46 V40 H58 Z' fill='%239333ea' fill-opacity='.55'/></svg>");animation:dxDown .5s linear infinite}
@keyframes dxDown{to{background-position:0 80px,0 80px}}
#hud.dxCrack #stats{animation:herJit .08s steps(2) infinite;filter:drop-shadow(0 0 8px #a855f7)}#hud.dxCrack #rageFill,#hud.dxCrack #adrFill{background:repeating-linear-gradient(115deg,#7e22ce 0 5px,#1e0033 5px 9px,#c084fc 9px 11px)!important}`);
uHud('<div id="dxArr" hidden></div><div id="dxAl" hidden></div>');
let alT=0;function dxAlert(t,d){const e=$('dxAl');e.innerHTML=t;e.hidden=false;alT=d||1.6;}
const chest=()=>pChest(new V3());
const live=B=>G.boss===B&&B.active&&!B.dying;

// ---------- Ruptura Cósmica: sem regeneração nem cura ----------
{const up=updatePlayer;updatePlayer=function(dt){const h=P.hp,d0=P.dead;up(dt);if(DX.rupt>0&&!d0&&!P.dead&&P.hp>h)P.hp=h;};}
{const st=statsTick;statsTick=function(dt){const h=P.hp,d0=P.dead;st(dt);if(DX.rupt>0&&!d0&&!P.dead&&P.hp>h)P.hp=h;};}
// Esmagamento Gravitacional: voo cortado em 70%
{const sc=statsCalc;statsCalc=function(){sc();if(DX.crush&&uBossOn('devorador'))STATS.fly*=.3;};}
// paleta de projéteis da dimensão ativa
const DPC={sub:'#ff5500',abi:'#00e5ff',sel:'#4ade80',con:'#ff66cc',mar:'#a855f7',fogo:'#ffae00'};
const DNAME={sub:['O SUBMUNDO','Gravidade 1,0 · Arrasto 1,0 · gêiseres de lava'],abi:['O ABISMO PROFUNDO','Gravidade 0,75 · Arrasto 1,35 · escuridão e bolhas de pressão'],sel:['A SELVA PROFUNDA','Gravidade 1,0 · Arrasto 1,05 · vento lateral e esporos'],
 con:['INFECÇÃO ASTRAL','Gravidade 0,9 · chuva de meteoros astrais'],mar:['MAR DE ESTRELAS','Gravidade 0,45 · Arrasto 0,85 · anéis de constelação'],fogo:['FOGO FOGANTE','Gravidade 0,95 · ondas de chamas do Balacobaco']};
DIMS.forEach(D=>{D.pc=new THREE.Color(DPC[D.id]||'#ffffff').multiplyScalar(2.6);const n=DNAME[D.id];if(n){D.name=n[0];D.sub=n[1];}});
{const bp=bpal;bpal=function(c){if(BPAL.on==='devorador'&&DIM.on&&DIM.on.pc&&c&&c.r!==undefined)return DIM.on.pc;return bp(c);};}

// ---------- barreira: Fenda Dimensional Cósmica ----------
const BAR=new THREE.Mesh(new THREE.CylinderGeometry(84,84,80,72,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uK:{value:0}},
 vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uT,uK;varying vec2 vU;${GLSL_NOISE}
 void main(){float n=vn2(vec2(vU.x*40.,vU.y*6.-uT*.6));float s=smoothstep(.55,1.,sin(vU.x*240.+uT*3.+n*6.)*.5+.5);vec3 c=mix(vec3(.5,.1,.9),vec3(.05,.8,1.),n);float a=(.05+.12*s+.5*uK)*smoothstep(1.,.6,vU.y)*smoothstep(0.,.08,vU.y);gl_FragColor=vec4(c*a,1.);}`}));
BAR.position.y=PLAT_Y+38;BAR.visible=false;BAR.frustumCulled=false;scene.add(BAR);

// ---------- auxiliares ----------
function dxSeg(a,b,dmg,cd,o){// segmento de dano contínuo (lineFx) — devolve objeto com set()/kill()
 const ln=lineFx(o&&o.col||MAG);return {ln,a:a.clone(),b:b.clone(),cd:0,dmg,every:cd||.5,w:o&&o.w||.35};}
function dxSegHit(s,dt){s.cd-=dt;if(s.cd<=0&&!P.dead&&pointSegDist(chest(),s.a,s.b)<s.w+.8){s.cd=s.every;hurtPlayer(s.dmg,null,{});}}
function dxFire(p){const m=new THREE.Mesh(new THREE.CircleGeometry(3,18),addMat(Math.random()<.5?PUR:CYA,.6));m.rotation.x=-Math.PI/2;m.position.set(p.x,PLAT_Y+.55,p.z);scene.add(m);let t=0;
 addFx({update(dt){t+=dt;m.material.opacity=.6*(1-t/2.5)+.1*Math.sin(t*20);if(Math.random()<.4)emit(p.x+rnd(-2,2),PLAT_Y+.8,p.z+rnd(-2,2),0,rnd(2,5),0,Math.random()<.5?COL.purple:COL.cyan,.5,.5);
  if(t<2.3&&!P.dead&&P.inv<=0&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<3&&P.pos.y<PLAT_Y+1.6)hurtPlayer(45,p);if(t>2.5){uKill(m);return false;}return true;}});}
function dxZone(B,at){const S=B.segs,N=S.length;if(at.distanceTo(S[0].p)<7)return 'head';let bi=0,bd=1e9;for(let i=1;i<N;i+=2){const d=S[i].p.distanceToSquared(at);if(d<bd){bd=d;bi=i;}}return bi>=N-8?'tail':'body';}

// ---------- 4.5 Chicote de Relâmpagos Divididos ----------
function dxWhip(B){DX.whipCd=3.5;const t0=B.segs[B.segs.length-1].p.clone();sfx('zap');sfx('whoosh',.6);
 for(let k=0;k<3;k++){const e=P.pos.clone().add(v3(rnd(-5,5),0,rnd(-5,5)));e.y=PLAT_Y+.6;const r=Math.hypot(e.x,e.z);if(r>82){e.x*=82/r;e.z*=82/r;}
  telegraph(e.clone(),2.2,.3,CYA);let t=-k*.08;
  addFx({update(dt){t+=dt;if(t<.3)return true;bolt(t0,e,.45,PUR,CYA);burst(e,COL.cyan,20,10,.4,.6);if(!P.dead&&Math.hypot(P.pos.x-e.x,P.pos.z-e.z)<2.4&&P.pos.y<e.y+3)hurtPlayer(85,e);
   for(let q=0;q<12;q++){const a=q/12*6.283+rnd(-.1,.1);bullet(e.x,e.y+.6,e.z,Math.cos(a)*16,rnd(2,6),Math.sin(a)*16,{col:CYA,dmg:45,r:.35,life:2.6,grav:9,spin:q%2?1.3:-1.3});}sfx('zap');return false;}});}}

// ---------- 4.1 Mordida Dimensional ----------
function dxBiteStart(B){DX.biteCd=5;const g=glowSprite(WV,4);scene.add(g);DX.bite={t:0,hit:false,g};B.jawT=1;sfx('roar',.9);tone('sawtooth',900,2400,.35,.05);}
function dxBiteTick(B,dt){const b=DX.bite;if(!b)return;const head=B.segs[0],hv=B.chains[0].hv;b.t+=dt;b.g.position.copy(head.p);b.g.scale.setScalar(b.t<.35?4+b.t*30:12-b.t*8);B.jawT=1;
 if(b.t>.35&&b.t<.8){const d=chest().sub(head.p).normalize();head.p.addScaledVector(d,120*dt);hv.copy(d).multiplyScalar(60);
  if(!b.hit&&head.p.distanceTo(chest())<4.6){b.hit=true;const r=hurtPlayer(P.maxHp*.75,head.p,{unblockable:true});if(r==='hit'){DX.rupt=5;toast('RUPTURA CÓSMICA<small>regeneração e cura bloqueadas · 5 s</small>',1.8);burst(chest(),PUR,60,14,.6,1);}}}
 if(b.t>=.8||!live(B)){scene.remove(b.g);b.g.material.dispose();DX.bite=null;}}

// ---------- 4.2 Guilhotina de Constelação ----------
const GU_IDX=[8,18,28,38,48],GU_STAR=[[0,2],[2,4],[4,1],[1,3],[3,0]];
function dxGuiTick(B,dt){const G0=DX.gu;G0.burn-=dt;if(!G0.on){G0.cd-=dt;if(G0.cd<=0&&!B.mode.startsWith('dx_')){G0.cd=10;G0.on={t:0,ln:GU_STAR.map(()=>lineFx(PUR))};sfx('chime');dxAlert('GUILHOTINA DE CONSTELAÇÃO',1.2);}return;}
 const o=G0.on;o.t+=dt;const S=B.segs,act=o.t>.6,ch=chest();
 GU_STAR.forEach((pr,k)=>{const a=S[GU_IDX[pr[0]]].p,b=S[GU_IDX[pr[1]]].p;o.ln[k].set(a,b,act?.32:.04+.03*Math.sin(o.t*60));o.ln[k].m.material.color.copy(k%2?PUR:CYA);
  if(act&&!P.dead&&P.iframe<=0&&P.dashT<=0&&pointSegDist(ch,a,b)<1.1){P.hp-=94*dt;if(Math.random()<dt*4)dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'DESINTEGRAÇÃO','p');if(P.hp<=0){P.hp=0;playerDie();}
   if(G0.burn<=0){G0.burn=1.2;P.dashCd=Math.max(P.dashCd,2.2);toast('CÉLULA DE DASH QUEIMADA',.8);sfx('glitch');}}});
 if(o.t>4.6||!live(B)){o.ln.forEach(l=>l.kill());G0.on=null;}}

// ---------- 4.3 Cascata de Vazio ----------
function dxCascade(B,a,b){const ph3=B.phase>=3,n=ph3?10:6,cap=ph3?50:36;let t=0;
 addFx({update(dt){t+=dt;if(t<1)return true;if(!live(B))return false;for(const p of [a,b]){for(let k=0;k<n&&DX.cascN<cap;k++,DX.cascN++){const d=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();bullet(p.x+d.x*2,p.y+d.y*2,p.z+d.z*2,0,0,0,{col:PUR,dmg:55,r:.6,delay:.5,ret:21,home:3.2,life:3.5});}burst(p,COL.purple,30,10,.5,.8);}sfx('portal');return false;}});}

// ---------- 4.4 Esmagamento Gravitacional (Fase 3) ----------
function dxCrushStart(B){DX.crushCd=16;DX.crush={t:0,s:[0,0],goal:null,dir:null,ft:0};B.mode='dx_crush';B.mt=0;sfx('roar',.3);shake=2;flash(.4,.5);$('dxArr').hidden=false;dxAlert('[ALERTA: COLAPSO GRAVITACIONAL — PISO LETAL]',3.4);}
function dxCrushTick(B,dt,vs){const c=DX.crush,head=B.segs[0],hv=B.chains[0].hv;c.t+=dt;U_PHYS.g=3;DX.gSet=true;
 for(let j=0;j<2;j++){const st=.3+j*1.6;if(!c.s[j]&&c.t>=st){c.s[j]=1;const a=Math.random()*6.283;c.dir=v3(Math.cos(a),0,Math.sin(a));const A=v3(P.pos.x-c.dir.x*75,PLAT_Y+2.2,P.pos.z-c.dir.z*75);c.goal=v3(P.pos.x+c.dir.x*80,PLAT_Y+2.2,P.pos.z+c.dir.z*80);
   B.teleport(A,c.dir);dvGuide(A.clone().setY(PLAT_Y+.8),c.goal.clone().setY(PLAT_Y+.8),.35,PUR);c.go=c.t+.35;sfx('rift');}}
 if(c.goal&&c.t>=c.go){steer(head.p,hv,c.goal,135*vs,12,dt);head.p.y=PLAT_Y+2.2;c.ft-=dt;if(c.ft<=0){c.ft=.09;dxFire(head.p);}}
 else if(c.goal)steer(head.p,hv,tmpD.copy(head.p).add(tmpE.set(0,-1,0)),10,2,dt);
 if(c.t>=3.5||!live(B))dxCrushEnd(B);}
function dxCrushEnd(B){DX.crush=null;if(DX.gSet){U_PHYS.g=1;DX.gSet=false;}$('dxArr').hidden=true;$('dxAl').hidden=true;if(B&&B.mode==='dx_crush')B.setM('circle');}

// ---------- 4.6 Fome Cósmica (< 15%) ----------
function dxHungerTick(B,dt){const head=B.segs[0];DX.hungerCd-=dt;
 if(!DX.hunger){if(DX.hungerCd>0||B.hp>B.maxHp*.15||B.mode==='tired')return;const q=tmpA.copy(head.p).project(camera);if(q.z<1&&q.y>.45&&Math.abs(q.x)<1){DX.hunger={t:0};$('hud').classList.add('dxCrack');dxAlert('[AVISO: O DEVORADOR ESTÁ MIRANDO SUA ENERGIA!]<br><small>acerte a cabeça em 1,5 s</small>',1.6);sfx('roar',.6);}return;}
 const h=DX.hunger;h.t+=dt;if(h.t<1.5)return;
 DX.hunger=null;DX.hungerCd=14;$('hud').classList.remove('dxCrack');B.jawT=1;flash(.5,.4);shake=1.6;sfx('heavy');sfx('roar',.4);
 P.adr=Math.max(0,P.adr-40);P.rage=Math.max(0,P.rage-40);const heal=Math.round(B.maxHp*.03);B.hp=Math.min(B.maxHp,B.hp+heal);burst(head.p,PUR,70,16,.7,1);toast('FOME CÓSMICA<small>−40 de Adrenalina e Raiva · o Devorador recuperou 3%</small>',1.8);}
function dxHungerCancel(){if(!DX.hunger)return;DX.hunger=null;DX.hungerCd=14;$('hud').classList.remove('dxCrack');$('dxAl').hidden=true;toast('MORDIDA INTERROMPIDA',1);sfx('parry');}

// ---------- Mandíbulas do Abismo por quadrante (Fase 2+) ----------
function dxJaws(){const c=chest(),mat=addMat(C(1.4,.3,2.6),.55);let t=0,hit=false;const P3=[];
 for(let k=0;k<3;k++){const a=k*2.094+rnd(0,.6),o=v3(Math.cos(a)*9,0,Math.sin(a)*9);for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.ConeGeometry(1.2,6,6),mat);scene.add(m);P3.push({m,o,s});}}
 toast('MANDÍBULAS DO ABISMO<small>saia do quadrante</small>',.8);sfx('roar',1.4);
 addFx({update(dt){t+=dt;const k=t<.45?0:Math.min(1,(t-.45)/.15);mat.opacity=t<.45?.25+.3*(Math.floor(t*16)%2):.85;
  for(const q of P3){const p=tmpA.copy(c).addScaledVector(q.o,1-k);p.y+=q.s*(1.6-k*1.2);q.m.position.copy(p);q.m.lookAt(c.x,p.y,c.z);q.m.rotateX(Math.PI/2*(q.s>0?1:-1)*.6);}
  if(k>=1&&!hit){hit=true;burst(c,COL.purple,30,10,.5,.7);sfx('heavy');if(!P.dead&&chest().distanceTo(c)<3.4)hurtPlayer(110,c,{unblockable:true});}
  if(t>.85){P3.forEach(q=>scene.remove(q.m));P3[0].m.geometry.dispose();mat.dispose();return false;}return true;}});}

// ---------- Fase 3: "X" do Céu Estilhaçado ----------
function dxCross(){if(DV.corner.length<4)return;const pairs=[[0,3],[1,2]];sfx('rift');for(const [i,j] of pairs){const a=DV.corner[i].p.clone(),b=DV.corner[j].p.clone();dvGuide(a,b,.6,MAG);let t=0;const s=dxSeg(a,b,95,.5,{col:MAG,w:1.2});s.ln.m.visible=false;
  addFx({update(dt){t+=dt;if(t<.6)return true;if(!s.ln.m.visible){s.ln.m.visible=true;sfx('zap');shake=Math.max(shake,.5);}s.ln.set(s.a,s.b,1.2+.3*Math.sin(t*40));dxSegHit(s,dt);if(t>2.1){s.ln.kill();return false;}return true;}});}}

// ---------- ondas do Devorador de Mundos com brecha ciano ----------
function dxUltRing(B,n){const c=chest(),N=26,h=Math.random()*6.283,gap=1.1,sp=n%2?.25:-.25;
 for(let k=0;k<N;k++){const a=k/N*6.283;if(Math.abs(wrapA(a-h))<gap*.5)continue;bullet(c.x+Math.cos(a)*34,c.y,c.z+Math.sin(a)*34,-Math.cos(a)*17,0,-Math.sin(a)*17,{col:n%2?CYA:MAG,dmg:60,r:.5,life:3.4,spin:sp});}
 const g=glowSprite(C(.3,3,3.4),3.4),p=v3(c.x+Math.cos(h)*34,c.y,c.z+Math.sin(h)*34),v=v3(-Math.cos(h)*17,0,-Math.sin(h)*17);g.position.copy(p);scene.add(g);let t=0;
 addFx({update(dt){t+=dt;const a=sp*dt,cs=Math.cos(a),sn=Math.sin(a),x=v.x,z=v.z;v.x=x*cs-z*sn;v.z=x*sn+z*cs;p.addScaledVector(v,dt);g.position.copy(p);
  if(!P.dead&&p.distanceTo(chest())<2.6){DX.clearT=1.8;burst(p,COL.cyan,24,8,.4,.6);sfx('chime');t=9;}if(t>3.4){scene.remove(g);g.material.dispose();return false;}return true;}});}

// ---------- MAKER ----------
MAKERS[5]=(mk=>function(){const B=mk();DX.B=B;const S=B.segs,N=S.length,head=S[0],hv=B.chains[0].hv,ai0=B.ai,rs0=B.reset,cl0=B.cleanup,ch0=B.chips,tp0=B.teleport,ws0=B.writeSegs;
 // pontos fracos: Cabeça 1,25× · Corpo 0,85× · Cauda 1,15× (Frenesi/Ult: núcleo exposto 1,5×)
 B.dmgMod=(d,o,at,W)=>{const z=dxZone(B,at);let m;
  if(z==='head'){m=B.mode==='ult'||B.mode==='dx_ult'||B.mode==='tired'?1.5:1.25;DX.press=3;if(DX.hunger)dxHungerCancel();if(B.mode==='tired'&&Math.random()<.4)dmgText(at.clone().add(v3(0,1.5,0)),'NÚCLEO EXPOSTO','crit');}
  else if(z==='tail'){m=1.15;if(B.phase>=2&&DX.whipCd<=0&&d>B.maxHp*.0012)dxWhip(B);}
  else{m=o&&o.w===5?1:.85;if(Math.random()<.35)for(let k=0;k<6;k++)emit(at.x,at.y,at.z,rnd(-6,6),rnd(1,7),rnd(-6,6),COL.cyan,.35,.5,9);if(Math.random()<.08)dmgText(at.clone().add(v3(0,1.5,0)),'BLINDAGEM','weak');}
  return d*m;};
 B.chips=()=>{const c=ch0().filter(x=>!/^CABEÇA 100%/.test(x[0]));c.unshift(['CABEÇA ×1,25 · CORPO ×0,85 · CAUDA ×1,15','#e9d5ff']);if(DX.press>0)c.push(['PRESSÃO CÓSMICA','#c4b5fd']);if(DX.rupt>0)c.push(['RUPTURA CÓSMICA · SEM CURA '+DX.rupt.toFixed(1)+' s','#f87171']);if(DX.crush)c.push(['GRAVIDADE 3,0×','#a855f7']);return c;};
 B.teleport=(p,d)=>{tp0(p,d);DX.boost=1.5;if(B.active&&!B.dying&&B.phase>=2&&DX.biteCd<=0&&!DX.bite&&!String(B.mode).startsWith('dx_')&&B.mode!=='frenzy'&&B.mode!=='tired')dxBiteStart(B);};
 // durante a dimensão, os anéis adotam a cor dela
 const cc=new THREE.Color();B.writeSegs=()=>{ws0();const D=DIM.on;if(!D||!B.rings)return;const t=clock.elapsedTime;for(let i=0;i<N;i++){const p=.6+.4*Math.sin(t*6-i*.35);cc.copy(i%2?D.col:D.pc||D.col).multiplyScalar(p);B.rings.setColorAt(i,cc);}B.rings.instanceColor.needsUpdate=true;};
 const aura=glowSprite(C(1,1,1),16);aura.visible=false;B.g.add(aura);DX.aura=aura;
 B.reset=()=>{rs0();dxClear(B);};B.cleanup=()=>{cl0();dxClear(B);};
 B.ai=dt=>{const ph=B.phase,vs=[1,1.15,1.3][ph-1]||1.3,pc=chest();
  B.hov=-1e9;   // as Mandíbulas antigas (pairar imóvel) foram trocadas pela versão por quadrante
  // novos modos a partir do círculo
  if(B.mode==='circle'&&B.mt+dt>(ph===1?2.2:1.5)&&ph>=3&&DX.crushCd<=0&&Math.random()<.3){dxCrushStart(B);}
  // Devorador de Mundos: os anéis passam a ser gerados aqui (com brecha ciano); investida reta nos últimos 2 s
  if(B.mode==='ult'){B.sc=99;if(B.mt>.9){DX.ult=DX.ult||{n:0,k:0};DX.ult.k-=dt;if(DX.ult.k<=0){DX.ult.k=.42;dxUltRing(B,DX.ult.n++);}}if(B.mt>5.9){B.mode='dx_ult';B.sc=0;DX.ult=null;sfx('roar',.5);dxAlert('INVESTIDA FINAL',1);}}
  else if(B.sc>50){B.sc=0;DX.ult=null;}   // o temporizador do anel é compartilhado com o Cerco e a Singularidade
  const prev=B.mode,hA=B.hA;
  ai0(dt);
  // chicote sequencial: em usos alternados a Rajada vira uma onda da cabeça até a cauda
  if(B.mode==='shards'&&prev!=='shards'){DX.whipAlt=!DX.whipAlt;if(DX.whipAlt){B.n=3;let t=0,i=3;sfx('whoosh',.5);
    addFx({update(d2){t+=d2;while(i<N-1&&t>=(i-3)*.025){const t0=tmpA.subVectors(S[i-1].p,S[i+1].p).normalize(),sd=tmpB.crossVectors(t0,UP).normalize();for(const s of [-1,1])bullet(S[i].p.x,S[i].p.y,S[i].p.z,sd.x*s*19,sd.y*s*19-1.5,sd.z*s*19,{col:s>0?PUR:CYA,dmg:55,r:.5,life:5});i+=2;}return i<N-1&&live(B);}});}}
  if(B.mode==='hyper'&&prev!=='hyper')DX.cascN=0;
  // travessia nova do Salto Hiperespacial: Cascata de Vazio (F2+) e fendas residuais (F3)
  if(prev==='hyper'&&B.hA&&B.hA!==hA){const a=B.hA.clone(),b=B.hB.clone();if(ph>=2)dxCascade(B,a,b);
   if(ph>=3){let t=0;const s=dxSeg(a,b,80,.5,{col:MAG,w:.4});s.ln.m.visible=false;addFx({update(d2){t+=d2;if(t<.5)return true;s.ln.m.visible=true;s.ln.set(s.a,s.b,.3+.1*Math.sin(t*50));dxSegHit(s,d2);if(t>2.7){s.ln.kill();return false;}return true;}});}}
  // 4ª travessia surpresa (diagonal, 180°), só com flash na saída
  if(prev==='hyper'&&B.mode!=='hyper'&&ph>=2&&B.hd){B.mode='dx_surp';B.mt=0;DX.sp={t:0,d:B.hd.clone().negate()};}
  // modos próprios
  if(B.mode==='dx_surp'){const s=DX.sp;s.t+=dt;if(!s.A){const d=s.d;d.y=clamp(d.y+(Math.random()<.5?.55:-.55),-.75,.75);d.normalize();s.A=pc.clone().addScaledVector(d,-42);s.Bp=pc.clone().addScaledVector(P.vel,.2).addScaledVector(d,44);for(const q of [s.A,s.Bp])if(q.y<PLAT_Y+3)q.y=PLAT_Y+3;dvPortal(s.Bp,d,1.4,1.8);burst(s.Bp,COL.purple,40,12,.4,.8);burst(s.Bp,COL.cyan,40,12,.4,.8);sfx('rift');}
   if(s.t<.3)steer(head.p,hv,tmpD.copy(head.p).add(tmpE.set(0,20,0)),30,2,dt);else{if(!s.g){s.g=1;B.teleport(s.A,s.d);sfx('whoosh',.7);}steer(head.p,hv,tmpD.copy(s.Bp).addScaledVector(s.d,30),118*vs,12,dt);if(s.t>1.15){DX.sp=null;B.setM('circle');}}}
  else if(B.mode==='dx_crush')dxCrushTick(B,dt,vs);
  else if(B.mode==='dx_ult'){B.jawT=1;const d=tmpD.subVectors(pc,head.p).setY(0).normalize();steer(head.p,hv,tmpE.copy(pc).addScaledVector(d,40),130*vs,6,dt);if(B.mt>7.9){B.jawT=0;B.setM('circle');}}
  // Cerco Orbital: feixe Cabeça→Cauda cortante e giratório
  if(B.mode==='orbit'){if(!DX.orb)DX.orb=dxSeg(head.p,S[N-1].p,80,.6,{col:CYA,w:.3});DX.orb.a.copy(head.p);DX.orb.b.copy(S[N-1].p);DX.orb.ln.set(DX.orb.a,DX.orb.b,.25+.1*Math.sin(B.t*40));dxSegHit(DX.orb,dt);}
  else if(DX.orb){DX.orb.ln.kill();DX.orb=null;}
  // Singularidade Devoradora: asteroides puxados das bordas
  if(B.mode==='sing'&&DV.sing){DX.astT=(DX.astT||0)-dt;if(DX.astT<=0){DX.astT=.22;const a=Math.random()*6.283,p=v3(Math.cos(a)*78,PLAT_Y+rnd(2,22),Math.sin(a)*78),d=tmpE.subVectors(DV.sing.g.position,p).normalize().multiplyScalar(rnd(12,17));bullet(p.x,p.y,p.z,d.x,d.y,d.z,{col:C(.9,.5,1.4),dmg:70,r:rnd(.9,1.4),life:7});}}
  // Frenesi: paredes paralelas de projéteis no rastro
  if(B.mode==='frenzy'&&B.hg&&B.hd){DX.frT-=dt;if(DX.frT<=0){DX.frT=.07;const sd=tmpE.crossVectors(B.hd,UP).normalize();for(const s of [-1,1])bullet(head.p.x+sd.x*s*5,head.p.y,head.p.z+sd.z*s*5,0,0,0,{col:s>0?PUR:CYA,dmg:55,r:.55,life:2.4});}}
  // Fase 3: "X" a cada 6 s
  if(ph>=3&&DV.corner.length){DX.xT-=dt;if(DX.xT<=0){DX.xT=6;dxCross();}}
  // Mandíbulas por quadrante (F2+): mais de 1,2 s no mesmo quadrante, no ar
  if(ph>=2&&!P.dead){const q=nuQuad(P.pos.x,P.pos.z);if(q!==DX.quad){DX.quad=q;DX.quadT=Math.min(DX.quadT,0);}if(!P.onGround)DX.quadT+=dt;else DX.quadT=Math.min(DX.quadT,0);if(DX.quadT>1.2){DX.quadT=-1.4;dxJaws();}}
  // reação da cauda a quem persegue por trás
  DX.tailCd-=dt;{const tl=S[N-1].p,hd=tmpA.copy(hv).normalize();if(DX.tailCd<=0&&!P.dead&&pc.distanceTo(tl)<24&&pc.distanceTo(head.p)>30&&tmpB.subVectors(pc,head.p).dot(hd)<0){DX.tailCd=1.1;const e=pc.clone().add(v3(rnd(-1,1),rnd(-.5,.5),rnd(-1,1)));bolt(tl.clone(),e,.35,PUR,CYA);sfx('zap');
   for(let k=0;k<3;k++){const d=tmpE.subVectors(pc,tl).normalize().add(v3(rnd(-.12,.12),rnd(-.08,.08),rnd(-.12,.12))).normalize().multiplyScalar(42);bullet(tl.x,tl.y,tl.z,d.x,d.y,d.z,{col:k%2?PUR:CYA,dmg:60,r:.45,life:2});}}}
  // Pressão Cósmica (curva mais fechada) e boost de reentrada (+25%)
  if(DX.press>0&&!String(B.mode).startsWith('dx_')){const L=hv.length();if(L>1){const want=tmpE.subVectors(pc,head.p).normalize().multiplyScalar(L);hv.lerp(want,Math.min(1,dt*1.2));}}
  if(DX.boost>0)head.p.addScaledVector(hv,dt*.25);
  dxBiteTick(B,dt);dxGuiTick(B,dt);dxHungerTick(B,dt);
  // barreira: arcos convergindo em quem encosta durante sucção / cerco
  const suck=B.mode==='sing'||B.mode==='ult'||B.mode==='dx_ult'||B.mode==='orbit'||!!DV.sing;DX.arcCd-=dt;BAR.material.uniforms.uK.value=Math.max(0,BAR.material.uniforms.uK.value-dt*2);
  if(suck&&!P.dead&&Math.hypot(P.pos.x,P.pos.z)>70&&DX.arcCd<=0){DX.arcCd=.45;BAR.material.uniforms.uK.value=1;const a0=Math.atan2(P.pos.z,P.pos.x);for(const da of [-.25,0,.25]){const p=v3(Math.cos(a0+da)*84,pc.y+rnd(-4,6),Math.sin(a0+da)*84);bolt(p,pc.clone(),.4,PUR,CYA);}sfx('zap');hurtPlayer(70,null,{});}
  // lentidão gravitacional do Devorador de Mundos (as brechas ciano limpam)
  const slow=(B.mode==='ult'||B.mode==='dx_ult')&&DX.clearT<=0;if(slow){U_PHYS.d=1.7;DX.slowSet=true;}else if(DX.slowSet){U_PHYS.d=1;DX.slowSet=false;}
  if(head.p.y<PLAT_Y+1.5)head.p.y=PLAT_Y+1.5;};
 return B;})(MAKERS[5]);
function dxClear(B){if(DX.bite){scene.remove(DX.bite.g);DX.bite=null;}if(DX.gu.on){DX.gu.on.ln.forEach(l=>l.kill());DX.gu.on=null;}DX.gu.cd=10;if(DX.crush)dxCrushEnd(B);if(DX.orb){DX.orb.ln.kill();DX.orb=null;}DX.sp=null;DX.ult=null;DX.hunger=null;$('hud').classList.remove('dxCrack');$('dxAl').hidden=true;
 if(DX.slowSet){U_PHYS.d=1;DX.slowSet=false;}if(DX.gSet){U_PHYS.g=1;DX.gSet=false;}DX.rupt=0;DX.press=0;DX.boost=0;DX.crushCd=12;DX.xT=6;DX.quadT=0;DX.hungerCd=6;if(DX.aura)DX.aura.visible=false;}

U_TICKS.push(function dxTick(dt){if(alT>0){alT-=dt;if(alT<=0)$('dxAl').hidden=true;}
 const B=G.boss,on=!!(B&&B===DX.B&&B.active&&!B.dying);BAR.visible=on&&!DIM.on;BAR.material.uniforms.uT.value=clock.elapsedTime;
 if(!on){if(DX.crush||DX.gu.on||DX.slowSet||DX.gSet||DX.hunger)dxClear(DX.B);DX.rupt=Math.max(0,DX.rupt-dt);return;}
 if(CN.on)return;DX.press-=dt;DX.boost-=dt;DX.whipCd-=dt;DX.biteCd-=dt;DX.rupt=Math.max(0,DX.rupt-dt);DX.clearT-=dt;DX.crushCd-=dt;
 // aura da dimensão na cabeça
 const D=DIM.on;DX.aura.visible=!!D;if(D){DX.aura.position.copy(B.segs[0].p);DX.aura.material.color.copy(D.pc||D.col);DX.aura.scale.setScalar(14+Math.sin(clock.elapsedTime*6)*2);}
 if(DX.rupt>0&&Math.random()<.3)emit(P.pos.x+rnd(-.6,.6),P.pos.y+rnd(0,2),P.pos.z+rnd(-.6,.6),0,rnd(.5,2),0,COL.purple,.4,.6);});
}
