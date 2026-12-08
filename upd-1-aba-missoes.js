'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 1/5 — ganchos comuns, ABA INTERATIVA e MISSÕES DO ARAUTO (voo livre)
//  Scripts clássicos: enxergam tudo que o dominio-de-xeroc.html declara no topo.
// =====================================================================
const U_TICKS=[];                         // funções (dt) chamadas 1× por quadro com o jogo rodando
const uDoc=(html)=>document.head.insertAdjacentHTML('beforeend','<style>'+html+'</style>');
const uHud=(html)=>$('hud').insertAdjacentHTML('beforeend',html);
{const uh=updateHUD;updateHUD=function(dt){uh(dt);for(const f of U_TICKS){try{f(dt);}catch(e){if(!f._err){f._err=true;console.error('tick:',e);}}}};}
const uTextTex=(txt,col,w,h,font)=>canvasTex(w||256,h||64,(g,W,H)=>{g.clearRect(0,0,W,H);g.font=font||'bold 40px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col||'#fff';g.shadowColor=col||'#fff';g.shadowBlur=8;g.fillText(txt,W/2,H/2);});
const uBossOn=id=>!!(G.boss&&G.boss.id===id);
// material aditivo simples que pode ser descartado junto com a malha
function uKill(m){if(!m)return;if(m.parent)m.parent.remove(m);m.traverse(o=>{if(o.isMesh&&o.geometry&&!o.userData.keepGeo)o.geometry.dispose();if(o.material&&!o.userData.keepMat)(Array.isArray(o.material)?o.material:[o.material]).forEach(x=>x.dispose());});}

// ---------- ABA: ícone + título conforme o estado ----------
const TAB={state:'',icons:{},ctx:{ascended:false,boss:null,hand:'',jump:false,scene:''},gl:0,link:null,names:['default','ascended','null_avatar','xeroc','xeroc_away','xeroc_jumpscare','void_hand','erased']};
// desenho de reserva (usado enquanto não houver assets/icons/icon_*.png)
function tabDraw(n){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h);},poly=(p,f)=>{g.fillStyle=f;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();};
 const ell=(x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,6.283);g.fill();};
 const helm=(body,trim,vis,halo)=>{g.strokeStyle=halo;g.lineWidth=4;g.beginPath();g.arc(32,26,20,0,6.283);g.stroke();for(let k=0;k<8;k++){const a=k/8*6.283;R(32+Math.cos(a)*23-2,26+Math.sin(a)*23-2,4,4,halo);}
  poly([[32,8],[48,20],[46,44],[32,58],[18,44],[16,20]],body);poly([[32,8],[36,20],[32,32],[28,20]],trim);poly([[18,30],[30,35],[30,39],[19,36]],vis);poly([[46,30],[34,35],[34,39],[45,36]],vis);poly([[30,44],[34,44],[33,54],[31,54]],trim);};
 const mask=(gold,eye)=>{poly([[32,5],[52,22],[48,42],[32,59],[16,42],[12,22]],gold);poly([[32,5],[32,59],[16,42],[12,22]],'rgba(120,70,0,.35)');if(eye)eye();};
 if(n==='default'){R(0,0,64,64,'#0b0620');helm('#1b1a4a','#f0a93a','#c86bff','#f0a93a');}
 else if(n==='ascended'){R(0,0,64,64,'#12001f');for(let k=0;k<5;k++)poly([[8+k*12,64],[14+k*12,40-k%2*8],[20+k*12,64]],'#c21fd6');helm('#0a0616','#ffd76a','#ff4fe0','#ffd76a');ell(32,20,5,5,'#000');g.strokeStyle='#d36bff';g.lineWidth=2;g.beginPath();g.arc(32,20,6,0,6.283);g.stroke();}
 else if(n==='null_avatar'){R(0,0,64,64,'#000');ell(32,20,10,13,'#15101d');poly([[18,60],[22,32],[42,32],[46,60]],'#15101d');R(30,6,4,52,'#b14dff');R(24,22,5,3,'#e7c8ff');R(38,40,8,3,'#8b2be2');R(12,30,9,3,'#8b2be2');}
 else if(n==='xeroc'||n==='xeroc_away'){R(0,0,64,64,'#1a1204');mask('#f2c14e',()=>{R(21,28,8,3,'#1a0f00');R(35,28,8,3,'#1a0f00');poly([[32,14],[35,19],[32,24],[29,19]],'#67e8f9');});
  if(n==='xeroc_away'){g.strokeStyle='#cbd5e1';g.lineWidth=5;g.beginPath();g.arc(45,44,10,0,6.283);g.stroke();g.beginPath();g.moveTo(52,52);g.lineTo(60,60);g.stroke();ell(45,44,8,8,'#dbeafe');g.font='bold 34px Arial';g.fillStyle='#ef4444';g.fillText('?',4,30);}}
 else if(n==='xeroc_jumpscare'){R(0,0,64,64,'#2a0000');for(let k=0;k<90;k++)R(Math.random()*64,Math.random()*64,Math.random()*14,1,Math.random()<.5?'#ff1f3d':'#5a0000');mask('#c8912a',()=>{for(const x of [23,41]){ell(x,29,8,9,'#fff');ell(x,29,3,4,'#000');}poly([[22,46],[42,46],[32,54]],'#000');});}
 else if(n==='void_hand'){R(0,0,64,64,'#0b0b12');ell(32,44,15,15,'#000');for(let k=0;k<5;k++){g.strokeStyle='#000';g.lineWidth=7;g.lineCap='round';const a=-2.6+k*.52;g.beginPath();g.moveTo(32+Math.cos(a)*10,42+Math.sin(a)*10);g.lineTo(32+Math.cos(a)*30,42+Math.sin(a)*30);g.stroke();}g.strokeStyle='#5b2a9d';g.lineWidth=2;g.beginPath();g.arc(32,44,15,0,6.283);g.stroke();ell(32,44,6,6,'#7c3aed');ell(32,44,3,3,'#000');}
 else R(0,0,64,64,'#000000');
 return c.toDataURL('image/png');}
TAB.link=document.getElementById('dynamic-favicon');
if(!TAB.link){TAB.link=document.createElement('link');TAB.link.id='dynamic-favicon';TAB.link.rel='icon';TAB.link.type='image/png';document.head.appendChild(TAB.link);}
// pré-carregamento dos 8 ícones: a arte em assets/icons/ substitui o desenho de reserva assim que carrega
TAB.names.forEach(n=>{TAB.icons[n]=tabDraw(n);const im=new Image();im.onload=()=>{TAB.icons[n]='assets/icons/icon_'+n+'.png';TAB['img_'+n]=im;TAB.state='';tabUpdate();};im.src='assets/icons/icon_'+n+'.png';});
const TAB_DEF={DEFAULT:['default','Calamity: O Firmamento Eterno'],ASCENDED:['ascended','Calamity // SOBERANO DO VAZIO'],NULL:['null_avatar','ERR_00: -. .- -.. .- / .-. . ... - .-'],
 XEROC:['xeroc','XEROC — O CRIADOR [100.000.000 HP]'],HIDDEN:['default','Ei, volta aqui, covarde 👀'],HIDDEN_XEROC:['xeroc_away','Xeroc: Fugir de aba não vai te salvar.'],
 JUMP:['xeroc_jumpscare','EU TE AVISEI PARA SAIR.'],HAND:['void_hand','DEU RUIM FAMÍLIA // ???'],HAND2:['void_hand','PERDEMO.'],ERASED:['erased','...']};
function setTabState(key){if(TAB.state===key)return;TAB.state=key;const d=TAB_DEF[key];if(!d)return;TAB.link.href=TAB.icons[d[0]];document.title=d[1];}
// EXISTENCIA_NULA > mão/jumpscare > aba oculta > chefe > ascensão > padrão
function tabUpdate(){const c=TAB.ctx,b=started&&G.boss?G.boss.id:null;
 if(LS.get('EXISTENCIA_NULA')==='1')return setTabState('ERASED');
 if(c.hand)return setTabState(c.hand);
 if(c.jump)return setTabState('JUMP');
 const xe=b==='xeroc'||c.scene==='xeroc';
 if(document.hidden)return setTabState(c.scene==='bad'?'JUMP':xe?'HIDDEN_XEROC':'HIDDEN');
 if(b==='null')return setTabState('NULL');if(xe)return setTabState('XEROC');
 setTabState(c.ascended?'ASCENDED':'DEFAULT');}
document.addEventListener('visibilitychange',tabUpdate);
setInterval(()=>{tabUpdate();
 if(TAB.state==='NULL'){TAB.gl++;const t=TAB_DEF.NULL[1];document.title=TAB.gl%3===0?[...t].map(ch=>Math.random()<.35&&ch!==' '?'█▓▒░?#'[Math.random()*6|0]:ch).join(''):t;}
 else if(document.hidden&&TAB.ctx.scene==='bad'&&TAB.state==='JUMP'){TAB.gl++;TAB.link.href=TAB.icons[TAB.gl%2?'xeroc_jumpscare':'xeroc'];}},1500);
tabUpdate();

// =====================================================================
//  MISSÕES DO ARAUTO — cada prova pune o voo parado
// =====================================================================
Object.assign(HER_M[0],{title:'Os Fragmentos Crono-Estilhaçados',type:'U_FRAG',n:5,time:45,intro:'Viajante do Firmamento... a luz que emana de você lembra um céu antigo. Recolha os cinco Fragmentos Crono-Estilhaçados em pleno voo. Mas cuidado: o tempo vai copiar o seu caminho e voltar para cobrá-lo.'});
Object.assign(HER_M[1],{title:'Gaiola de Feixes Antiaéreos',type:'U_GEN',n:4,time:50,intro:'As máquinas do Arquiteto fecharam o céu com uma grade rosa choque. Carregue os quatro geradores — dois no chão, dois suspensos — passando pelas brechas dos feixes.'});
Object.assign(HER_M[2],{title:'A Âncora de Terminus',type:'U_PIL',n:4,time:60,intro:'Às vezes sinto que já mapeei estrelas mais cruéis ao lado de alguém como você. Assim que tocar o primeiro pilar, o campo de Terminus vai esmagar suas asas. Energize os quatro com os pés no chão.'});
Object.assign(HER_M[3],{title:'Os Sinos da Ressonância',type:'U_BELL',n:3,time:0,intro:'Um Rex Aúrico não responde a quem hesita. Toque os três sinos sem jamais parar — nem no chão, nem pairando no ar. Nada vai curar suas feridas aqui.'});
Object.assign(HER_M[4],{title:'Zona de Sinal Móvel',type:'U_ZONE',n:60,time:60,intro:'Algo em mim sabe que posso confiar o peso deste plano às suas mãos. Acompanhe a zona de sinal por sessenta segundos, sob fogo orbital. Fora dela, os mísseis caçam qualquer coisa que voe.'});
Object.assign(HER_M[5],{title:'As Quatro Fendas Multiversais',type:'U_RIFT',n:4,time:0,intro:'O predador de realidades abriu quatro feridas no alto do céu. Voe até elas e feche-as contra a própria sucção. Um único ferimento, e tudo recomeça.'});
const MS={on:false,armed:false,t:0,root:new THREE.Group(),sub:{},tm:0,fails:0};scene.add(MS.root);
const msType=()=>{const M=HER_M[HER.idx];return HER.live&&HER.st==='IN_PROGRESS'&&!G.boss&&M&&M.type.startsWith('U_')?M.type:'';};
function msClear(){while(MS.root.children.length)uKill(MS.root.children[0]);MS.on=false;MS.armed=false;MS.sub={};if(MS.hud)MS.hud.textContent='';}
{const hc=herClear;herClear=function(){hc();msClear();};}
function msFail(why,sub){MS.fails++;herSpawn();MS.grace=1.6;flash(.25,.4);glitchScreen(.2);sfx('glitch');toast(why+'<small>'+(sub||'A provação recomeça')+'</small>',2.4);}
const msMesh=(g,m,p)=>{const o=new THREE.Mesh(g,m);if(p)o.position.copy(p);MS.root.add(o);return o;};
{const hs=herSpawn;herSpawn=function(){const M=HER_M[HER.idx];hs();if(!M||!M.type.startsWith('U_'))return;
 MS.on=true;MS.t=0;MS.tm=M.time||0;MS.grace=0;const S=MS.sub={},Y=PLAT_Y;
 if(M.type==='U_FRAG'){for(let i=0;i<5;i++){const a=i/5*6.283+rnd(-.3,.3),g=new THREE.Group();g.add(new THREE.Mesh(new THREE.OctahedronGeometry(1.7,0),new THREE.MeshStandardMaterial({color:0xfbbf24,emissive:0x0ea5b7,emissiveIntensity:1.6,metalness:.6,roughness:.2,flatShading:true})));
   const r=new THREE.Mesh(new THREE.TorusGeometry(2.6,.1,6,40),new THREE.MeshBasicMaterial({color:C(2.6,2,.6)}));g.add(r,glowSprite(C(.5,1.8,2.4),8));herObj(g,v3(Math.cos(a)*rnd(45,85),Y+14+(i*17+rnd(0,8))%62,Math.sin(a)*rnd(45,85)),4,{});}
  S.hist=[];S.ev=0;S.mode='NORMAL';S.evT=4;S.echo=[];for(let k=0;k<6;k++){const m=msMesh(new THREE.OctahedronGeometry(1,0),addMat(k%2?C(2.6,2,.6):C(.4,2.2,2.6),.55));m.scale.set(.7,1.5,.7);m.visible=false;S.echo.push(m);}}
 else if(M.type==='U_GEN'){const P4=[[-38,1.2,-34],[40,1.2,30],[-30,24,36],[34,32,-30]];P4.forEach(([x,y,z],i)=>{const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:0x2a0b22,emissive:0xff2d92,emissiveIntensity:.5,metalness:.8,roughness:.3,flatShading:true});
   g.add(new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.8,2.4,8),mat));for(let k=0;k<3;k++)g.add(meshR(new THREE.TorusGeometry(1.9,.09,6,28),mat,0,-.8+k*.8,0,Math.PI/2));g.add(glowSprite(C(2.4,.4,1.6),5));
   herObj(g,v3(x,Y+y,z),6,{mat,k:0,ground:i<2});});
  S.lz=[];const mat=()=>addMat(C(1.2,.08,.68),.6);const L=(a,b,mv)=>{const g=beamGeo,m=msMesh(g,mat());m.userData.keepGeo=true;const c=msMesh(g,addMat(C(1,.55,.85),.8));c.userData.keepGeo=true;S.lz.push({m,c,a,b,mv,ph:Math.random()*6.28,A:new V3(),B:new V3()});};
  const E=58,H=48;for(let i=0;i<5;i++){const y=6+i*9;L(v3(-E,Y+y,-44+i*22),v3(E,Y+y,-44+i*22),[0,3,9]);L(v3(-44+i*22,Y+y+4,-E),v3(-44+i*22,Y+y+4,E),[9,3,0]);}
  for(let i=0;i<6;i++){const a=i/6*6.283,R=16+i*6;L(v3(Math.cos(a)*R,Y,Math.sin(a)*R),v3(Math.cos(a)*R,Y+H,Math.sin(a)*R),[8,0,8]);}
  for(let i=0;i<5;i++){const a=i/5*6.283+.4;L(v3(Math.cos(a)*E,Y+2,Math.sin(a)*E),v3(-Math.cos(a+.5)*E,Y+H,-Math.sin(a+.5)*E),[5,4,5]);}S.cd=0;}
 else if(M.type==='U_PIL'){[[0,-58],[58,0],[0,58],[-58,0]].forEach(([x,z],i)=>{const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:0x18181b,emissive:0x7c3aed,emissiveIntensity:.4,roughness:.5,metalness:.4,flatShading:true});
   g.add(mesh(new THREE.BoxGeometry(2.4,11,2.4),mat,0,5.5,0));g.add(mesh(new THREE.OctahedronGeometry(1.8,0),mat,0,13,0));const ring=new THREE.Mesh(ringGeo,addMat(C(1.7,.6,3),.8));ring.userData.keepGeo=true;ring.position.y=.5;ring.scale.setScalar(8);g.add(ring);
   herObj(g,v3(x,Y+.3,z),8,{mat,ring,k:0,name:HER_CARD[i]});});S.started=false;S.waves=[];S.wt=2.5;S.hits=0;S.cur=0;}
 else if(M.type==='U_BELL'){S.bells=[];for(let i=0;i<3;i++){const a=i/3*6.283+.5,x=Math.cos(a)*46,z=Math.sin(a)*46,y=Y+11+i*5;const pl=new THREE.Mesh(new THREE.CylinderGeometry(7,5.5,1.2,10),new THREE.MeshStandardMaterial({color:0x2a1c08,emissive:0x3a2400,roughness:.6,metalness:.5,flatShading:true}));pl.position.set(x,y-.6,z);MS.root.add(pl);
   const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:0xd4a017,emissive:0x6b4300,emissiveIntensity:.6,metalness:.95,roughness:.2,side:THREE.DoubleSide});
   g.add(new THREE.Mesh(new THREE.LatheGeometry([[.2,2],[.9,1.8],[1.15,.8],[1.7,0],[1.6,0]].map(q=>new THREE.Vector2(q[0],q[1])),20),mat));g.add(mesh(new THREE.SphereGeometry(.3,10,8),mat,0,.1,0));g.add(glowSprite(C(2.4,1.8,.4),6));
   const o=herObj(g,v3(x,y+2.6,z),4.6,{mat});S.bells.push({x,z,y,r:7});}
  S.stop=0;S.waves=[];S.wt=3;S.hp=P.hp;S.moved=false;S.mm=0;
  S.roof=msMesh(new THREE.RingGeometry(20,90,48),addMat(C(2.4,1.8,.5),.06),v3(0,Y+46,0));S.roof.rotation.x=-Math.PI/2;}
 else if(M.type==='U_ZONE'){const g=new THREE.Group();const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(13,2),new THREE.MeshBasicMaterial({color:C(.5,1.6,3),wireframe:true,transparent:true,opacity:.22,depthWrite:false}));const core=new THREE.Mesh(new THREE.SphereGeometry(13,24,16),addMat(C(.2,.7,1.6),.06));g.add(wire,core,glowSprite(C(.4,1.4,2.8),4));
  const o=herObj(g,v3(0,Y+8,10),13,{wire,core});S.out=0;S.bt=2;S.dr=[];
  for(let k=0;k<3;k++){const d=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:0x1f2937,emissive:0xff5a1f,emissiveIntensity:.8,metalness:.9,roughness:.3,flatShading:true});d.add(mesh(new THREE.OctahedronGeometry(1,0),m));for(const s of [-1,1])d.add(mesh(new THREE.BoxGeometry(1.6,.12,.6),m,s*1.1,0,0));d.add(glowSprite(C(2.8,.8,.2),2.4));MS.root.add(d);d.position.set(Math.cos(k*2.1)*40,Y+30,Math.sin(k*2.1)*40);S.dr.push({d,a:k*2.1,f:2+k});}
  S.started=false;}
 else if(M.type==='U_RIFT'){for(let i=0;i<4;i++){const a=i/4*6.283+.4,m=riftMatBase.clone();const g=new THREE.Group();const ms=new THREE.Mesh(riftGeo,m);ms.userData.keepGeo=true;ms.scale.setScalar(2.4);m.uniforms.uOpen.value=1;m.uniforms.uSeed.value=i*9;g.add(ms,glowSprite(C(1.6,.5,3),16));
   const ring=new THREE.Mesh(new THREE.TorusGeometry(9,.14,6,60),addMat(C(.4,2.2,2.8),.5));g.add(ring);herObj(g,v3(Math.cos(a)*62,Y+46+(i%2)*22,Math.sin(a)*62),9,{ms,mat:m,ring,k:0});}
  S.jaw=[];S.jt=2.5;S.started=false;}};}

// vida dos hooks de movimento usados pelas provas
{const gg=getGround;getGround=function(x,z,y){let g=gg(x,z,y);const b=MS.on&&MS.sub.bells;if(b)for(const p of b){const dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz<p.r*p.r&&(y===undefined||y>=p.y-2.5)&&p.y>g)g=p.y;}return g;};}
{const da=dash;dash=function(){const c=P.dashCd;da();if(P.dashCd>c&&P.dashT>0){if(msType()==='U_GEN')P.dashCd=3;if(msType()==='U_BELL')P.dashCd=Math.min(P.dashCd,.4);}};}
function msTimer(dt){MS.tm-=dt;if(MS.tm<=0){msFail('TEMPO ESGOTADO');return true;}return false;}
function msDone(o,txt){o.done=true;HER.root.remove(o.m);burst(o.p,COL.cyan,70,15,.8,1.1);ringFx(o.p.clone(),C(.5,2,3),16,.6,true);sfx('chime');HER.prog++;const M=HER_M[HER.idx];if(HER.prog>=M.n){msWin();return true;}toast(txt+' '+HER.prog+'/'+M.n,1.1);return false;}
function msWin(){const i=HER.idx;herComplete();if(i===5){HER.st='BOSS_FIGHT';herSave();memClose();beginBoss(5);}} // a 4ª fenda chama o Devorador na hora
const msPk=new V3(),msC=new V3();
U_TICKS.push(function msTick(dt){const T=msType();MS.root.visible=HER.root.visible&&!!T;if(!T){if(MS.hud&&MS.hud.textContent)MS.hud.textContent='';return;}if(!MS.on)herSpawn();
 if(CN.on||paused||MEM.inside)return;
 if(P.dead){MS.wasDead=true;return;}if(MS.wasDead){MS.wasDead=false;msFail('A QUEDA APAGA O SEU PROGRESSO');return;}
 if(!MS.armed){if(!MEM.dlg)MS.armed=true;else return;}
 if(MS.grace>0){MS.grace-=dt;return;}
 const S=MS.sub,t=(MS.t+=dt),ch=msPk.set(P.pos.x,P.pos.y+1.2,P.pos.z);const M=HER_M[HER.idx];let info='';
 if(T==='U_FRAG'){if(HER.prog>0||Math.hypot(P.vel.x,P.vel.y,P.vel.z)>6)S.go=true;
  if(S.go){S.evT-=dt;if(S.evT<=0){const prev=S.mode;S.mode=S.mode!=='NORMAL'?'NORMAL':['ACELERADO','LENTO','REWIND'][Math.random()*3|0];S.evT=S.mode==='NORMAL'?3.2:S.mode==='REWIND'?.9:2.6;
    if(S.mode==='REWIND'){const h=S.hist.find(q=>q.t>=t-2)||S.hist[0];if(h){burst(ch,COL.gold,40,10,.6,.8);P.pos.copy(h.p);P.vel.set(0,0,0);player.position.copy(P.pos);flash(.3,.4);sfx('portal');S.hist=S.hist.filter(q=>q.t<=h.t);S.safe=t+2.2;toast('REWIND<small>Sua posição voltou 2 s</small>',1);}}
    else if(S.mode!=='NORMAL'){sfx('tick');toast('TEMPO '+S.mode,.8);}}
   if(msTimer(dt*(S.mode==='ACELERADO'?1.6:S.mode==='LENTO'?.6:1)))return;}
  const sm=S.mode==='ACELERADO'?.5:S.mode==='LENTO'?-.45:0;if(sm&&P.dashT<=0){P.pos.addScaledVector(P.vel,dt*sm);}
  S.hist.push({t,p:P.pos.clone()});while(S.hist.length&&S.hist[0].t<t-5.4)S.hist.shift();
  S.echo.forEach((m,k)=>{const q=S.hist.find(h=>h.t>=t-2-k*.55);const ok=S.go&&q&&t>2+k*.55&&S.hist[0].t<=t-2-k*.55;m.visible=!!ok;if(!ok)return;m.position.set(q.p.x,q.p.y+1.2,q.p.z);m.rotation.y+=dt*4;
   if(Math.random()<.4)emit(m.position.x,m.position.y,m.position.z,0,0,0,COL.gold,.5,.5);
   if(!(S.safe>t)&&P.iframe<=0&&m.position.distanceTo(ch)<1.5)S.touch=true;});
  if(S.touch){msFail('O ECO TE ALCANÇOU','Encostar na própria trilha zera os fragmentos');return;}
  for(const o of HER.objs){if(o.done)continue;o.m.rotation.y+=dt*2;o.m.children[1].rotation.x+=dt*1.6;if(o.p.distanceTo(ch)<o.r&&msDone(o,'FRAGMENTO'))return;}
  info=`Fragmentos ${HER.prog}/5 · <b class="${MS.tm<10?'warn':''}">${MS.tm.toFixed(1)}s</b> · tempo ${S.mode.toLowerCase()} · não toque nos ecos`;}
 else if(T==='U_GEN'){S.cd-=dt;let hit=false;for(const L of S.lz){const o=Math.sin(t*.55+L.ph);L.A.set(L.a.x+L.mv[0]*o,L.a.y+(L.a.y>PLAT_Y+.5?L.mv[1]*o:0),L.a.z+L.mv[2]*o);L.B.set(L.b.x+L.mv[0]*o,L.b.y+L.mv[1]*o,L.b.z+L.mv[2]*o);const len=L.A.distanceTo(L.B);
   for(const m of [L.m,L.c]){m.position.copy(L.A);m.lookAt(L.B);const w=m===L.m?.32:.1;m.scale.set(w,w,len);}L.m.material.opacity=.55+.2*Math.sin(t*9+L.ph);
   if(S.go&&S.cd<=0&&P.dashT<=0&&P.iframe<=0&&pointSegDist(ch,L.A,L.B)<.95)hit=true;}
  if(hit){S.cd=1.2;P.inv=0;hurtPlayer(P.maxHp*.5,null,{unblockable:true});P.flyLock=2;P.flying=false;if(P.dead)return;HER.objs.forEach(o=>{o.k=0;});const was=HER.prog;HER.prog=0;msFail('SUPERAQUECIMENTO','−50% HP · voo cortado por 2 s · geradores zerados');P.flyLock=2;return;}
  if(S.go&&msTimer(dt))return;
  for(const o of HER.objs){if(o.done)continue;o.m.rotation.y+=dt*(.4+o.k*3);const near=o.p.distanceTo(ch)<o.r;if(near){S.go=true;o.k=Math.min(1,o.k+dt/1.8);if(Math.random()<.7)emit(ch.x,ch.y,ch.z,(o.p.x-ch.x)*2,(o.p.y-ch.y)*2,(o.p.z-ch.z)*2,COL.pink,.5,.4);}o.mat.emissiveIntensity=.5+o.k*2.5;
   if(o.k>=1){o.done=true;o.m.children.forEach(c=>{});burst(o.p,COL.pink,60,12,.7,1);sfx('zap');HER.prog++;if(HER.prog>=M.n){msWin();return;}toast('GERADOR CARREGADO '+HER.prog+'/4',1.1);}}
  info=`Geradores ${HER.prog}/4 · <b class="${MS.tm<10?'warn':''}">${MS.tm.toFixed(1)}s</b> · fique perto para carregar · dash a cada 3 s`;}
 else if(T==='U_PIL'){const o=HER.objs[S.cur];const gy=getGround(P.pos.x,P.pos.z,P.pos.y);const alt=P.pos.y-gy;
  if(!S.started){if(HER.objs.some(q=>Math.hypot(P.pos.x-q.p.x,P.pos.z-q.p.z)<q.r&&alt<3)){S.started=true;S.cur=HER.objs.findIndex(q=>Math.hypot(P.pos.x-q.p.x,P.pos.z-q.p.z)<q.r);toast('CAMPO DE TERMINUS<small>Ondas: dash, bloqueio ou pulo · voo reduzido em 80%</small>',2.2);sfx('rumble',2);shake=1;}
   info='Pise no raio de um pilar para começar';}
  else{if(msTimer(dt))return;
   P.fly=Math.min(P.fly,FLY_MAX*.2);if(P.flying){P.fly-=dt;if(P.fly<=0){P.fly=0;P.flying=false;}}
   if(!P.onGround&&!P.flying)P.vel.y-=52*dt;
   if(alt>7){P.flying=false;P.flyLock=.8;P.vel.y=-62;shake=Math.max(shake,.9);if(!S.pull||t-S.pull>1){S.pull=t;sfx('heavy');toast('PUXÃO GRAVITACIONAL',.9);}}
   HER.objs.forEach((q,i)=>{q.ring.material.opacity=i===S.cur?.6+.35*Math.sin(t*6):q.done?.2:.12;q.mat.emissiveIntensity=q.done?2.4:i===S.cur?.8+q.k*1.6:.25;});
   if(o&&!o.done){const inR=Math.hypot(P.pos.x-o.p.x,P.pos.z-o.p.z)<o.r&&alt<1.6;if(inR){o.k=Math.min(1,o.k+dt/4);if(Math.random()<.6)emit(o.p.x+rnd(-7,7),P.pos.y,o.p.z+rnd(-7,7),0,rnd(3,7),0,COL.purple,.6,.8);}
    if(o.k>=1){o.done=true;HER.prog++;burst(tmpA.copy(o.p).setY(o.p.y+10),COL.purple,70,14,.8,1.1);sfx('stinger');if(HER.prog>=4){P.flyLock=0;msWin();return;}for(let k=1;k<5;k++){const j=(S.cur+k)%4;if(!HER.objs[j].done){S.cur=j;break;}}toast('PILAR '+HER.prog+'/4<small>próximo: '+HER.objs[S.cur].name+'</small>',1.3);}}
   S.wt-=dt;if(S.wt<=0){S.wt=2.5;const src=HER.objs[S.cur];const m=msMesh(ringGeo,addMat(C(2.2,.6,3),.95));m.userData.keepGeo=true;m.position.set(src.p.x,PLAT_Y+.7,src.p.z);S.waves.push({m,r:1,hit:false});sfx('heavy');}
   for(let i=S.waves.length-1;i>=0;i--){const w=S.waves[i];w.r+=19*dt;w.m.scale.set(w.r,1,w.r);w.m.material.opacity=.95*(1-w.r/75);const d=Math.hypot(P.pos.x-w.m.position.x,P.pos.z-w.m.position.z);
    if(!w.hit&&Math.abs(d-w.r)<1.3&&P.pos.y-PLAT_Y<1.5){w.hit=true; // dash (com 0,15 s de tolerância), invulnerabilidade ou bloqueio passam pela onda
     if(P.dashT>-.15||P.iframe>0||P.inv>0){dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'ESQUIVA','info');continue;}
     if(P.blocking){P.blockFlash=.35;sfx('parry');shake=Math.max(shake,.4);dmgText(tmpA.copy(P.pos).setY(P.pos.y+2.4),'BLOQUEADO','info');burst(tmpA.copy(P.pos).setY(P.pos.y+1),COL.purple,18,9,.35,.6);continue;}
     S.hits++;hurtPlayer(70,w.m.position,{unblockable:true});if(P.dead)return;if(S.hits>=2){msFail('DUAS ONDAS SÍSMICAS','Os quatro pilares foram drenados');return;}toast('ONDA SÍSMICA 1/2<small>dash, bloqueio (botão direito) ou pulo evitam a onda</small>',1);}
    if(w.r>75){uKill2(w.m);S.waves.splice(i,1);}}
   info=`Pilar ${HER.objs[S.cur].name} ${Math.round((o?o.k:1)*100)}% · ${HER.prog}/4 · <b class="${MS.tm<12?'warn':''}">${MS.tm.toFixed(1)}s</b> · ondas ${S.hits}/2`;}}
 else if(T==='U_BELL'){const sp=Math.hypot(P.vel.x,P.vel.y,P.vel.z);if(!S.moved&&HER.objs.some(o=>o.p.distanceTo(ch)<60)&&P.pos.y>PLAT_Y+6){S.moved=true;S.hp=P.hp;toast('O RITUAL COMEÇOU<small>Não pare por mais de 1,5 s</small>',1.6);}
  if(S.moved){if(P.hp>S.hp)P.hp=S.hp;S.hp=Math.min(S.hp,P.hp);
   if(sp<3.2&&P.dashT<=0){S.stop+=dt;if(S.stop>1.5){msFail('VOCÊ PAROU','Velocidade abaixo do limite por 1,5 s');return;}}else S.stop=Math.max(0,S.stop-dt*3);
   const roofY=PLAT_Y+40;if(P.pos.y>roofY){const k=Math.min(1,(P.pos.y-roofY)/12);P.vel.x+=Math.sin(t*9)*90*k*dt;P.vel.z+=Math.cos(t*7.3)*90*k*dt;P.vel.y-=70*k*dt;shake=Math.max(shake,.35*k);if(!S.roofT||t-S.roofT>2){S.roofT=t;toast('TURBULÊNCIA SÔNICA',.8);}}
   S.wt-=dt;if(S.wt<=0){S.wt=3.4;const gap=v3(rnd(-1,1),rnd(-.15,.5),rnd(-1,1)).normalize();const m=msMesh(new THREE.IcosahedronGeometry(1,3),new THREE.MeshBasicMaterial({color:C(2.6,1.9,.5),wireframe:true,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(0,PLAT_Y+12,0);
    const gr=msMesh(new THREE.TorusGeometry(1,.06,6,40),new THREE.MeshBasicMaterial({color:C(.4,2.8,.9)}));S.waves.push({m,gr,gap,r:2});sfx('heavy');ringFx(m.position.clone(),C(2.6,1.9,.5),10,.5,true);}
   for(let i=S.waves.length-1;i>=0;i--){const w=S.waves[i];const r0=w.r;w.r+=17*dt;w.m.scale.setScalar(w.r);w.m.material.opacity=.4*(1-w.r/95);w.gr.position.copy(w.m.position).addScaledVector(w.gap,w.r);w.gr.lookAt(w.m.position);w.gr.scale.setScalar(w.r*.42);
    const v=msC.subVectors(ch,w.m.position),d=v.length();if(Math.abs(d-w.r)<.9&&P.dashT<=0&&P.iframe<=0&&v.dot(w.gap)/Math.max(d,.1)<.9){hurtPlayer(90,w.m.position,{unblockable:true});if(!P.dead)msFail('ONDA VIBRATÓRIA','Atravesse com dash ou pela brecha verde');return;}
    if(w.r>95){uKill2(w.m);uKill2(w.gr);S.waves.splice(i,1);}}}
  for(const o of HER.objs){if(o.done)continue;o.m.rotation.z=Math.sin(t*2)*.12;if(S.moved&&o.p.distanceTo(ch)<o.r+1){for(let k=0;k<3;k++)tone('sine',420-k*60,420-k*60,3,.1,AU.rev);if(msDone(o,'SINO'))return;}}
  info=`Sinos ${HER.prog}/3 · parado <b class="${S.stop>.8?'warn':''}">${S.stop.toFixed(1)}/1,5 s</b> · sem cura`;}
 else if(T==='U_ZONE'){const o=HER.objs[0];if(!o)return;const d=o.p.distanceTo(ch);if(!S.started){if(d<o.r){S.started=true;toast('SINAL CAPTADO<small>Acompanhe a zona por 60 s</small>',1.8);}info='Entre na zona de sinal para começar';}
  else{const q=S.k=(S.k||0)+dt;const tx=Math.sin(q*.23)*52,tz=Math.cos(q*.31)*52,ty=PLAT_Y+6+(Math.sin(q*.19)*.5+.5)*42;msC.set(tx,ty,tz).sub(o.p);const L=msC.length();o.p.addScaledVector(msC,Math.min(1,dt*9/Math.max(L,.1)));
   o.wire.rotation.y+=dt*.4;const inside=d<o.r;o.wire.material.opacity=inside?.3:.12;o.core.material.opacity=inside?.09:.04;
   if(inside){S.out=0;HER.prog=Math.min(M.n,HER.prog+dt);}else{S.out+=dt;if(S.out>3){const sp=ch;for(let k=0;k<16;k++){const a=k/16*6.283;bullet(sp.x+Math.cos(a)*30,sp.y+18,sp.z+Math.sin(a)*30,0,-14,0,{col:C(3,.9,.2),dmg:75,r:.6,life:5,home:2.4,acc:.35});}HER.prog=0;S.out=0;S.started=false;S.k=0;o.p.set(0,PLAT_Y+8,10);sfx('zap');shake=.8;toast('ENXAME ANTIAÉREO<small>Núcleo descarregado</small>',2);return;}}
   S.bt-=dt;if(S.bt<=0){S.bt=1.15;const x=P.pos.x+P.vel.x*.7+rnd(-5,5),z=P.pos.z+P.vel.z*.7+rnd(-5,5);const gy=Math.max(PLAT_Y,getGround(x,z,PLAT_Y+3));telegraph(v3(x,gy,z),5,1,C(3,.8,.2));const bm=msMesh(dfColGeo,addMat(C(3,.9,.25),.16));bm.userData.keepGeo=true;bm.position.set(x,gy,z);bm.scale.set(.3,140,.3);let tt=0;
    addFx({update(d2){tt+=d2;if(tt<1){bm.scale.x=bm.scale.z=.3+tt*.4;return true;}if(!bm.userData.f){bm.userData.f=1;sfx('boom',.4);shake=Math.max(shake,.3);burst(v3(x,gy+1,z),COL.gold,30,14,.5,.9);if(!P.dead&&Math.hypot(P.pos.x-x,P.pos.z-z)<4.2)hurtPlayer(95,v3(x,gy,z),{unblockable:true});}const k=(tt-1)/.35;bm.scale.x=bm.scale.z=4*(1-k)+.01;bm.material.opacity=.8*(1-k);if(k>=1){uKill2(bm);return false;}return true;}});}
   for(const D of S.dr){D.a+=dt*.7;const tg=msC.set(ch.x+Math.cos(D.a)*20,ch.y+7+Math.sin(D.a*2)*4,ch.z+Math.sin(D.a)*20);D.d.position.lerp(tg,Math.min(1,dt*1.3));D.d.lookAt(ch);D.f-=dt;if(D.f<=0){D.f=2.1;const v=tmpA.subVectors(ch,D.d.position).normalize().multiplyScalar(30);bullet(D.d.position.x,D.d.position.y,D.d.position.z,v.x,v.y,v.z,{col:C(3,.9,.2),dmg:55,r:.5,life:4});}}
   if(HER.prog>=M.n){msWin();return;}
   info=`Sinal ${HER.prog.toFixed(1)}/60 s · fora da zona <b class="${S.out>1.5?'warn':''}">${S.out.toFixed(1)}/3 s</b>`;}}
 else if(T==='U_RIFT'){if(!S.started&&P.pos.y>PLAT_Y+18){S.started=true;S.hp=P.hp;toast('SEM FERIMENTOS<small>Feche as 4 fendas</small>',1.6);}
  for(const o of HER.objs){if(o.done)continue;o.mat.uniforms.uTime.value=t;o.ms.lookAt(camera.position);o.ring.rotation.x+=dt;o.ring.rotation.y+=dt*.6;o.mat.uniforms.uOpen.value=1-o.k*.8;
   const v=msC.subVectors(o.p,ch),d=v.length();if(S.started&&d<34){const pull=(1-d/34)*46;P.vel.addScaledVector(v.normalize(),pull*dt);}
   if(S.started&&d<2.4&&P.iframe<=0){msFail('SUGADO PELA FENDA');return;}
   if(S.started&&d<o.r){o.k+=dt/2.6;if(Math.random()<.8)emit(ch.x,ch.y,ch.z,(o.p.x-ch.x)*1.5,(o.p.y-ch.y)*1.5,(o.p.z-ch.z)*1.5,COL.cyan,.6,.5);if(o.k>=1&&msDone(o,'FENDA SELADA'))return;}else o.k=Math.max(0,o.k-dt*.15);}
  if(S.started){if(P.hp<S.hp-2&&P.hurtT>.3){msFail('A MANDÍBULA TE MORDEU');return;}S.hp=P.hp;
   S.jt-=dt;if(S.jt<=0){S.jt=1.7;const dir=v3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();const from=ch.clone().addScaledVector(P.vel,.5).addScaledVector(dir,44);const to=ch.clone().addScaledVector(P.vel,.5).addScaledVector(dir,-44);const g=new THREE.Group();for(const s of [-1,1]){for(let k=0;k<4;k++){const c=mesh(new THREE.ConeGeometry(.5,2.6,4),new THREE.MeshBasicMaterial({color:0x12001f}),0,s*1.4,k*1.2-1.6);c.rotation.x=s>0?Math.PI:0;g.add(c);}}g.add(glowSprite(C(1.6,.4,3),6));g.position.copy(from);g.lookAt(to);MS.root.add(g);
     const ln=msMesh(beamGeo,addMat(C(1.8,.4,3),.35));ln.userData.keepGeo=true;ln.position.copy(from);ln.lookAt(to);ln.scale.set(.12,.12,88);S.jaw.push({g,ln,from,to,t:0});}
   for(let i=S.jaw.length-1;i>=0;i--){const j=S.jaw[i];j.t+=dt;if(j.t>.75){if(j.ln){uKill2(j.ln);j.ln=null;sfx('whoosh',.4);}const k=(j.t-.75)/.8;j.g.position.lerpVectors(j.from,j.to,Math.min(1,k));if(j.g.position.distanceTo(ch)<2.4&&P.dashT<=0&&P.iframe<=0){hurtPlayer(80,j.g.position,{unblockable:true});if(!P.dead)msFail('A MANDÍBULA TE MORDEU');return;}if(k>=1){uKill(j.g);S.jaw.splice(i,1);}}}}
  info=`Fendas seladas ${HER.prog}/4 · fique na borda, nunca no centro · sem dano`;}
 MS.info=info;});
function uKill2(m){if(!m)return;if(m.parent)m.parent.remove(m);if(m.material)m.material.dispose();}
// o painel da provação mostra o texto da prova nova (o HUD antigo não conhece estes tipos)
U_TICKS.push(function(){const T=msType();if(!T||$('herQ').hidden)return;const s=MS.info||'Siga os marcadores';const e=$('herO');if(e._u!==s||e.innerHTML===''){e.innerHTML=s;e._u=s;}
 const o=HER.objs[0];if(T==='U_ZONE'&&o)$('herF').style.transform=`scaleX(${Math.min(1,HER.prog/60)})`;});
{const pt=herProgTxt;herProgTxt=function(M){return M.type==='U_ZONE'?HER.prog.toFixed(1)+'/60 s':pt(M);};}
