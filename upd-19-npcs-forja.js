// =====================================================================
//  ATUALIZAÇÃO · 19 — modelos 3D dos NPCs da forja
//  Kaelor  ← knight.glb                  (kaelor-model.js: corpo + cabeça + braço do martelo)
//  Vexis   ← robotic_spider_assassin.glb (vexis-model.js: corpo + cabeça + 4 patas mecânicas)
//  Os corpos de primitivas de upd-2 ficam escondidos; bigorna, mesa holográfica, luzes e nomes continuam.
// =====================================================================
(function(){
 const npcMat=(M,ei)=>{const m=mpMaterial(M,{side:THREE.DoubleSide,flatShading:false,emissiveIntensity:ei,metalness:.45});m.emissiveMap=m.map;return m;};
 const ss=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 // monta o rig (um osso por parte cortada) dentro do grupo do NPC, com os pés em y=0 e a frente em +Z
 function build(g,M,H,def,R,ei){const S=H/(2*M.hs[1]),host=new THREE.Group();host.position.y=M.hs[1]*S;g.add(host);const G={},pb={};
  def.forEach(([n])=>{G[n]=new THREE.Group();pb[n]=n;});def.forEach(([n,p])=>(p?G[p]:host).add(G[n]));
  const mat=npcMat(M,ei),Rg=mpRig(M,{S,host,bones:def.map(([n,p])=>({name:n,g:G[n],parent:p||null})),partBone:pb,R,mat,rootAt:new V3()});m12Smooth(Rg.mesh.geometry);
  g.children.forEach(c=>{if(c.isSprite)c.position.y=H+.5;});return {host,G,J:Rg.J,S,mat};}
 // esconde as primitivas antigas (mantém nome, luzes e o que estiver em keep)
 const hideOld=(g,keep)=>g.children.forEach(c=>{if(!(c.isSprite||c.isLight||keep(c)))c.visible=false;});
 // cabeça segue o jogador quando ele está à frente
 function look(o,g,bone,sp,dt){const l=g.worldToLocal(tmpB.copy(P.pos));let yw=Math.atan2(l.x,l.z),pt=0;const near=Math.abs(yw)<1.6&&Math.hypot(l.x,l.z)<16;
  if(near)pt=clamp(Math.atan2(l.y+1.6-o.headY,Math.hypot(l.x,l.z)+.01),-.35,.35)*-.6;else yw=0;
  sp.hy=lerp(sp.hy||0,clamp(yw,-.7,.7)*.75,Math.min(1,dt*3));sp.hx=lerp(sp.hx||0,pt,Math.min(1,dt*3));bone.rotation.y=sp.hy;bone.rotation.x+=sp.hx;}

 function setup(){
  // ---------- KAELOR ----------
  if(window.KAELOR_MODEL&&!KAE.m19){hideOld(KAE.g,c=>c===KAE.anvil||c===KAE.show);const M=window.KAELOR_MODEL,K=build(KAE.g,M,3.15,[['body'],['head','body'],['armR','body']],.34,.32);
   // cabeça do martelo = parte mais baixa do braço; a pancada gira o ombro até ela apontar para a bigorna
   const pa=mpDecode(M,M.parts.find(p=>p.name==='armR'),K.S).attributes.position.array;let y0=1e9,y1=-1e9;for(let i=1;i<pa.length;i+=3){y0=Math.min(y0,pa[i]);y1=Math.max(y1,pa[i]);}
   const hd=new V3();let n=0;for(let i=0;i<pa.length;i+=3)if(pa[i+1]<y0+(y1-y0)*.3){hd.x+=pa[i];hd.y+=pa[i+1];hd.z+=pa[i+2];n++;}hd.divideScalar(Math.max(1,n));
   const J=K.J.armR,d=hd.clone().sub(J).normalize(),hy=K.host.position.y;
   const tgt=new V3(0,1.3-hy,1.1).sub(J).normalize(),up=new V3(.15,1,-.3).normalize();
   K.qS=new THREE.Quaternion().setFromUnitVectors(d,tgt);K.qW=new THREE.Quaternion().setFromUnitVectors(d,up);K.q0=new THREE.Quaternion();K.qc=new THREE.Quaternion();K.qt=new THREE.Quaternion();K.sp={};K.headY=K.J.head.y+hy;
   KAE.m19=K;KAE.g.updateMatrixWorld(true);}
  // ---------- VEXIS ----------
  if(window.VEXIS_MODEL&&!VEX.m19){hideOld(VEX.g,c=>c.position.z>1);const M=window.VEXIS_MODEL,X=build(VEX.g,M,3.3,[['body'],['head','body'],['legUL','body'],['legUR','body'],['legDL','body'],['legDR','body']],.3,.45);
   X.sp={};X.headY=X.J.head.y+X.host.position.y;VEX.m19=X;VEX.react=0;}}

 U_TICKS.push(function uNpc19(dt){const t=clock.elapsedTime;dt=Math.min(dt,.05);
  const K=KAE.m19;if(K&&KAE.g.visible){const G=K.G,A=KAE.anim>0;let lean=0;
   if(A){const q=clamp((1.5-KAE.anim)/.5,0,2.999),c=Math.floor(q),f=q-c,from=c?K.qS:K.q0;
    if(f<.6)K.qt.copy(from).slerp(K.qW,ss(f/.6));else{const k=(f-.6)/.4;K.qt.copy(K.qW).slerp(K.qS,k*k);}
    G.armR.quaternion.copy(K.qt);lean=f<.6?-.06*ss(f/.6):.16*((f-.6)/.4);K.hot=1;}
   else{K.qt.setFromAxisAngle(tmpC.set(1,0,0),Math.sin(t*1.2)*.05);if(K.hot){G.armR.quaternion.slerp(K.qt,Math.min(1,dt*5));if(G.armR.quaternion.angleTo(K.qt)<.02)K.hot=0;}else G.armR.quaternion.copy(K.qt);}
   const br=Math.sin(t*1.5);G.body.scale.set(1+.008*br,1,1+.01*br);G.body.rotation.x=lerp(G.body.rotation.x,lean,Math.min(1,dt*10));
   G.head.rotation.set(Math.sin(t*.7)*.03,0,Math.sin(t*.5)*.02);look(K,KAE.g,G.head,K.sp,dt);}
  const X=VEX.m19;if(X&&VEX.g.visible){const G=X.G;VEX.react=Math.max(0,VEX.react-dt);const r=ss(VEX.react/1.4);
   // patas superiores ondulam devagar; as inferiores "tecem" sobre a mesa holográfica; na fusão todas se abrem
   for(const [k,s,i] of [['legUL',1,0],['legUR',-1,1]])G[k].rotation.set(Math.sin(t*1.3+i*2)*.1-.25*r,Math.sin(t*.8+i)*.08*s,s*(Math.sin(t*.9+i*2.4)*.08+.35*r));
   for(const [k,s,i] of [['legDL',1,0],['legDR',-1,1]])G[k].rotation.set(Math.sin(t*2.3+i*1.7)*.14-.2*r,s*(.1+Math.sin(t*1.9+i)*.12),s*(Math.sin(t*1.6+i)*.05+.25*r));
   const br=Math.sin(t*1.4);G.body.scale.set(1+.008*br,1,1+.01*br);G.body.rotation.set(-.04*r,0,Math.sin(t*.6)*.015);
   G.head.rotation.set(Math.sin(t*.9)*.03,0,Math.sin(t*.7)*.04);look(X,VEX.g,G.head,X.sp,dt);}});
 // Vexis reage à fusão abrindo as patas
 if(typeof uFuse==='function'){const uf=uFuse;uFuse=function(){const r=uf.apply(this,arguments);VEX.react=1.4;return r;};}
 if(window.MeshoptDecoder)MeshoptDecoder.ready.then(()=>{try{setup();}catch(e){console.warn('npcs forja:',e);}}).catch(e=>console.warn('npcs forja:',e));
})();
