'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 40 — retratos 3D nas conversas e o lugar do Vael-Nihil
//  · RETRATOS: a moldura das conversas mostra o ROSTO DO MODELO 3D de quem fala, ao vivo (pisca, mexe a
//    cabeça). Vale para o diálogo de baixo (Arauto, Vael-Nihil, figuras do Memorial), a loja da Aurelia e os
//    painéis do Kaelor e da Vexis. Uma câmera própria (PT.cam) mira o rosto a cada PT_CFG.every s, desenha a
//    cena num alvo HDR pequeno e passa pelo mesmo ACES do pós-processamento antes de copiar para o <canvas>.
//    Durante o retrato: o jogador some, as sombras não são recalculadas e uma luz de rosto (sempre na cena,
//    com intensidade 0 fora do retrato, para não recompilar os materiais) acende.
//  · VAEL-NIHIL: a ilha 6 (upd-14) foi parar exatamente em cima dele, e ele ficava dentro do cone de baixo
//    da ilha, atrás da cachoeira de poeira estelar. Agora senta na beirada da ilha voltada para o centro do
//    mapa, com o pergaminho caindo no abismo, e a cachoeira dele fica ao lado, não na frente.
//  · Teste: ?retrato=aurelia|kaelor|vexis|arauto|escriba abre a conversa sozinho depois de começar.
// =====================================================================
{
const PT_CFG={size:160,every:.08,fov:26,light:2.4};
const PT={t:0,cam:new THREE.PerspectiveCamera(PT_CFG.fov,1,.05,600),L:new THREE.PointLight(0xffeedd,0,9,2),rt:null,qs:new THREE.Scene(),qc:new THREE.OrthographicCamera(-1,1,1,-1,0,1),
 H:new V3(),F:new V3(),box:new THREE.Box3(),vp:new THREE.Vector4(),cv:new Map(),cur:null};
scene.add(PT.L);
PT.rt=new THREE.WebGLRenderTarget(PT_CFG.size,PT_CFG.size,{type:renderer.capabilities.isWebGL2?THREE.HalfFloatType:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const ptMat=new THREE.ShaderMaterial({uniforms:{tD:{value:PT.rt.texture},ex:{value:1}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tD;uniform float ex;varying vec2 v;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 c=v-.5;vec3 col=aces(texture2D(tD,v).rgb*ex);col*=1.-dot(c,c)*1.1;gl_FragColor=vec4(col,1.);}`});
{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),ptMat);q.frustumCulled=false;PT.qs.add(q);}

// <canvas> do retrato dentro de cada moldura
function ptCanvas(host){let c=PT.cv.get(host);if(c)return c;c=document.createElement('canvas');c.width=c.height=PT_CFG.size;c.className='u40cv';host.appendChild(c);PT.cv.set(host,c);return c;}
uDoc(`.u40cv{position:absolute;inset:0;width:100%;height:100%;display:none;image-rendering:auto;pointer-events:none}
.u40on>.u40cv{display:block}.shPort.u40on,#ufPort.u40on{background:#05030c!important;position:relative;overflow:hidden}
#u40mp{position:absolute;left:14px;top:12px;width:104px;height:104px;border:2px solid var(--u40c,#fbbf24);background:#05030c;box-shadow:0 0 14px var(--u40c,#fbbf24),inset 0 0 18px #000;display:none;overflow:hidden}
#memDlg.u40p{padding-left:136px!important;min-height:128px}#memDlg.u40p::before{display:none!important}#memDlg.u40p #u40mp{display:block}
#u40mp::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);pointer-events:none}`);
const memDlg=$('memDlg');const mp=document.createElement('div');mp.id='u40mp';mp.classList.add('u40on');memDlg.insertBefore(mp,memDlg.firstChild);ptCanvas(mp);

function ptRender(H,F,dist,cv){const R=renderer,cam=PT.cam;
 cam.position.copy(H).addScaledVector(F,dist);cam.position.y+=dist*.06;cam.lookAt(H);cam.updateMatrixWorld();
 PT.L.position.copy(cam.position).addScaledVector(F,-dist*.15);PT.L.position.y+=dist*.5;PT.L.distance=dist*4+2;PT.L.intensity=PT_CFG.light;
 const prt=R.getRenderTarget(),au=R.shadowMap.autoUpdate,pv=player.visible;R.getViewport(PT.vp);
 try{player.visible=false;R.shadowMap.autoUpdate=false;
  R.setRenderTarget(PT.rt);R.clear();R.render(scene,cam);
  if(typeof gradePass!=='undefined'&&gradePass&&gradePass.uniforms&&gradePass.uniforms.uExposure)ptMat.uniforms.ex.value=gradePass.uniforms.uExposure.value;
  const pr=R.getPixelRatio(),S=PT_CFG.size;R.setRenderTarget(null);R.setViewport(0,0,S/pr,S/pr);R.render(PT.qs,PT.qc);
  const g=cv.getContext('2d'),d=R.domElement;g.drawImage(d,0,d.height-S,S,S,0,0,cv.width,cv.height);}
 catch(e){console.warn('retrato 40:',e);}
 finally{player.visible=pv;R.shadowMap.autoUpdate=au;PT.L.intensity=0;R.setRenderTarget(prt);R.setViewport(PT.vp);}}

// rosto de um modelo: centro da caixa da cabeça, câmera de frente para quem olha o jogador
function headOf(o,face){PT.box.setFromObject(o);if(PT.box.isEmpty())return 0;PT.box.getCenter(PT.H);const s=PT.box.getSize(tmpA);
 PT.F.set(P.pos.x-PT.H.x,0,P.pos.z-PT.H.z);if(face)PT.F.set(Math.sin(face.rotation.y),0,Math.cos(face.rotation.y));if(PT.F.lengthSq()<1e-4)PT.F.set(0,0,1);PT.F.normalize();
 return clamp(Math.max(s.x,s.y,s.z)*2.4,.5,3.5);}
function ptTarget(){
 // Kaelor/Vexis: o osso da cabeça (M.G.head) é um grupo vazio (a malha com skinning fica no host), então a caixa dele
 // saía vazia e o retrato nunca abria. O rosto fica entre a junta do pescoço (headY) e o topo do modelo (3,15 / 3,3 m).
 if(typeof UF!=='undefined'&&UF.open){const kae=UF.kind==='kae',N=kae?KAE:VEX,M=N&&N.m19;if(!N||!N.g)return null;
  const Ht=kae?3.15:3.3,hy=M&&M.headY?M.headY:Ht*.8;N.g.updateMatrixWorld(true);N.g.localToWorld(PT.H.set(0,hy+(Ht-hy)*.42,.12));
  PT.F.set(0,0,1).transformDirection(N.g.matrixWorld);PT.F.y=0;if(PT.F.lengthSq()<1e-4)PT.F.set(0,0,1);PT.F.normalize();
  const sc=N.g.getWorldScale(tmpA).y||1;return {host:$('ufPort'),d:clamp((Ht-hy)*2.9*sc,.9,2.6)};}
 if(SHOP.open){if(!talkTarget())return null;PT.H.copy(TALK.H);PT.F.copy(TALK.F);return {host:document.querySelector('.shPort:not(#ufPort)'),d:1.1};}
 if(MEM.dlg&&!memDlg.hidden){if(!talkTarget())return null;PT.H.copy(TALK.H);PT.F.copy(TALK.F);
  const c=memDlg.classList.contains('herald')?'#a855f7':memDlg.classList.contains('scribe')?'#7dd3fc':'#fbbf24';mp.style.setProperty('--u40c',c);
  return {host:mp,d:clamp(TALK.dist*.5,.8,2.4),mem:true};}
 return null;}
{const uh=updateHUD;updateHUD=function(dt){uh(dt);
 const T=started&&!CN.on?ptTarget():null;memDlg.classList.toggle('u40p',!!(T&&T.mem));
 if(PT.cur&&(!T||T.host!==PT.cur)){if(PT.cur!==mp)PT.cur.classList.remove('u40on');PT.cur=null;}
 if(!T||!T.host)return;if(!PT.cur){PT.cur=T.host;T.host.classList.add('u40on');PT.t=0;}
 PT.t-=dt;if(PT.t>0)return;PT.t=PT_CFG.every;ptRender(PT.H,PT.F,T.d,ptCanvas(T.host));};}

// ---------- Vael-Nihil: sai de dentro da ilha 6 e senta na beirada dela ----------
function scribeMove(){if(!SCR.g||typeof ISLANDS==='undefined')return;
 let I=null,best=1e9;for(const J of ISLANDS){const d=Math.hypot(J.x-SCR.pos.x,J.z-SCR.pos.z);if(d<J.r+6&&d<best){best=d;I=J;}}
 if(!I)return;   // nenhuma ilha em cima dele: fica onde está
 const u=new V3(-I.x,0,-I.z).normalize();let x=0,z=0,y=-1e9;
 // v2: na beirada ele ficava espremido contra um pedregulho, meio enterrado na grama, e a câmera da conversa ia parar
 // fora da ilha, olhando para as rochas de baixo dela. Agora procura no topo da ilha o lugar plano mais longe de
 // pedras, cristais, árvores e afins (de preferência no lado voltado para o centro do mapa) e limpa a grama em volta.
 const obs=[],m4=new THREE.Matrix4(),p=new V3(),s=new V3(),bx=new THREE.Box3(),bc=new V3(),bs=new V3();
 const mine=o=>{for(let q=o;q;q=q.parent)if(q===SCR.g||q===SCR.tome)return true;return false;};
 const isGrass=o=>!!(o.material&&o.material.uniforms&&o.material.uniforms.uPlayer);
 const inI=(px,py,pz)=>Math.hypot(px-I.x,pz-I.z)<I.r+6&&py>I.y-I.depth-4&&py<I.y+45;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(!o.visible||mine(o))return;
  if(o.isInstancedMesh){if(isGrass(o))return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r0=g.boundingSphere?g.boundingSphere.radius:1;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);s.setFromMatrixScale(m4);if(s.y<.05)continue;p.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld);
    if(inI(p.x,p.y,p.z))obs.push({x:p.x,y:p.y,z:p.z,r:Math.max(.6,r0*Math.max(s.x,s.z)*.8)});}return;}
  if(!o.isMesh||!o.geometry)return;bx.setFromObject(o);if(bx.isEmpty())return;bx.getSize(bs);if(Math.max(bs.x,bs.z)>30||bs.length()<.4)return;bx.getCenter(bc);
  if(inI(bc.x,bc.y,bc.z))obs.push({x:bc.x,y:bc.y,z:bc.z,r:Math.max(bs.x,bs.z)*.5});});
 if(typeof TREES!=='undefined')for(const t of TREES)if(inI(t.x,t.y,t.z))obs.push({x:t.x,y:t.y,z:t.z,r:3});
 let best2=-1e9;
 for(let k=0;k<40;k++)for(const rf of [.3,.42,.54,.64,.74,.82]){const a=k/40*6.283,px=I.x+Math.cos(a)*I.r*rf,pz=I.z+Math.sin(a)*I.r*rf,g=getGround(px,pz,I.y+60);
  if(g<I.y-I.depth*.6)continue;let fl=0;for(const [dx,dz] of [[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,-2]])fl=Math.max(fl,Math.abs(getGround(px+dx,pz+dz,I.y+60)-g));if(fl>1.1)continue;
  let clr=12;for(const o of obs)if(Math.abs(o.y-g)<14)clr=Math.min(clr,Math.hypot(o.x-px,o.z-pz)-o.r);
  const sc=Math.min(clr,9)*2.2+(Math.cos(a)*u.x+Math.sin(a)*u.z)*2.5-fl*3;if(sc>best2){best2=sc;x=px;z=pz;y=g;}}
 if(y<-1e8)return;
 const old=SCR.pos.clone(),ou=new V3(-old.x,0,-old.z).normalize(),fx=old.x+ou.x*3.9,fz=old.z+ou.z*3.9;
 // de frente para o centro do mapa (por onde o jogador costuma chegar)
 SCR.pos.set(x,y+.62,z);SCR.g.position.copy(SCR.pos);SCR.g.rotation.y=Math.atan2(u.x,u.z);
 // a rocha e a estalactite de baixo ficavam no ar; em cima da ilha só atrapalham
 SCR.g.children.forEach(o=>{if(o.isMesh&&o.position.y<-2)o.visible=false;});
 const tx=x+u.x*3.4,tz=z+u.z*3.4;SCR.tome.position.set(tx,getGround(tx,tz,y+5)+.06,tz);
 // grama aparada num raio de 4,5 m (a do upd-6 é refeita às vezes: o embrulho de rebuildGrass repete o corte)
 const cut=()=>scene.traverse(o=>{if(!o.isInstancedMesh||!isGrass(o))return;const a=o.instanceMatrix.array;let c=false;
  for(let i=0;i<o.count;i++){const b=i*16;if(Math.hypot(a[b+12]-x,a[b+14]-z)<4.5&&Math.abs(a[b+13]-y)<4){a[b+4]=a[b+5]=a[b+6]=0;c=true;}}if(c)o.instanceMatrix.needsUpdate=true;});
 // pedregulhos decorativos da beirada da ilha (instanciados, sem colisão) num raio de 14 m: tapavam a câmera de quem chega
 scene.traverse(o=>{if(!o.isInstancedMesh||!o.geometry||o.geometry.type!=='DodecahedronGeometry')return;let c=false;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);p.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld);if(Math.hypot(p.x-x,p.z-z)<14&&Math.abs(p.y-y)<15){m4.makeScale(0,0,0);o.setMatrixAt(i,m4);c=true;}}
  if(c)o.instanceMatrix.needsUpdate=true;});
 cut();if(typeof rebuildGrass==='function'&&!U40.cutW){U40.cutW=1;const rb=rebuildGrass;rebuildGrass=function(){const r=rb.apply(this,arguments);try{cut();}catch(e){}return r;};}
 // a cachoeira dele: do lado (6 m), não na frente
 const sd=new V3(u.z,0,-u.x),nx=x+sd.x*6+u.x*1.5,nz=z+sd.z*6+u.z*1.5;
 XWORLD.children.forEach(o=>{if(o.isMesh&&o.material===fallMat&&Math.hypot(o.position.x-fx,o.position.z-fz)<.5){o.position.x=nx;o.position.z=nz;o.position.y=y-.3;}
  else if(o.isSprite&&Math.hypot(o.position.x-fx,o.position.z-fz)<.5){o.position.x=nx;o.position.z=nz;}});
 const FL=FALLS.find(f=>Math.hypot(f.x-fx,f.z-fz)<.5);if(FL){FL.x=nx;FL.z=nz;}
 window.U40.scribe={x,y,z,island:ISLANDS.indexOf(I)};}
setTimeout(scribeMove,0);

// ?retrato=... abre a conversa sozinho (teste dos retratos)
{const k=new URLSearchParams(location.search).get('retrato');if(k){let n=0;const iv=setInterval(()=>{n++;if(!started||CN.on||n<30)return;clearInterval(iv);
 const go=(p,f)=>{P.pos.copy(p);P.vel.set(0,0,0);setTimeout(f,600);};
 if(k==='aurelia')go(MER.pos.clone().add(v3(0,0,3)),()=>shopOpen());
 else if(k==='kaelor')go(KAE.pos.clone().add(v3(0,0,4)),()=>ufOpen('kae'));
 else if(k==='vexis')go(VEX.pos.clone().add(v3(0,0,4)),()=>ufOpen('vex'));
 else if(k==='arauto')go(HER.base.clone().add(v3(0,0,4)),()=>herSay('Teste de retrato.'));
 else if(k==='escriba'){const a=SCR.g.rotation.y;go(SCR.pos.clone().add(v3(-Math.sin(a)*2.5,0,-Math.cos(a)*2.5)),()=>scribeTalk(false));}},100);}}
window.U40={PT,PT_CFG,ptRender,scribeMove};
}
