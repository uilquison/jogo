// =====================================================================
//  ATUALIZAÇÃO · 12 — novos modelos: Xeroc (café), Xeroc (combate), Devorador do Multiverso e Aethelis
// =====================================================================
// normais suaves: os vértices duplicados nas costuras de UV voltam a compartilhar a normal
function m12Smooth(g){const p=g.attributes.position.array,ix=g.index.array,n=p.length/3,id=new Int32Array(n),mp=new Map();for(let i=0;i<n;i++){const k=p[i*3]+','+p[i*3+1]+','+p[i*3+2];let q=mp.get(k);if(q===undefined){q=mp.size;mp.set(k,q);}id[i]=q;}
 const N=new Float32Array(mp.size*3);for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(let e=0;e<3;e++){const q=id[ix[t+e]]*3;N[q]+=x;N[q+1]+=y;N[q+2]+=z;}}
 const o=new Float32Array(n*3);for(let i=0;i<n;i++){const q=id[i]*3,L=Math.hypot(N[q],N[q+1],N[q+2])||1;o[i*3]=N[q]/L;o[i*3+1]=N[q+1]/L;o[i*3+2]=N[q+2]/L;}g.setAttribute('normal',new THREE.BufferAttribute(o,3));return g;}

// ---------- XEROC: dois corpos (café / combate) sob o mesmo personagem ----------
const X12_MASK=[0,.79,.1],X12_HALO=[0,.82,-.36];
function x12Mat(M){const m=mpMaterial(M,{side:THREE.DoubleSide,flatShading:false,emissiveIntensity:.26,metalness:.35});m.emissiveMap=m.map;return m;}
function x12EyePos(Mo){const pa=Mo.R.mesh.geometry.attributes.position.array;let z0=0;for(let i=0;i<pa.length;i+=3)if(pa[i+1]>.15&&pa[i+1]<.75&&Math.abs(pa[i])<.28&&pa[i+2]<z0)z0=pa[i+2];return new V3(0,.42,z0-.3).sub(Mo.R.J.body);}
buildXerocModel=function(X){const M=window.XEROC_MODEL,S=3.5/(2*M.hs[1]),ct=M.ct,hp=a=>new V3((a[0]-ct[0])*S,(a[1]-ct[1])*S,(a[2]-ct[2])*S),NG=()=>new THREE.Group();
 X.g.children.forEach(c=>{if(c!==X.headG)c.visible=false;});X.headG.children.forEach(c=>{if(c!==X.halo&&c!==X.mask)c.visible=false;});X.mask.visible=false;
 // café
 const host=NG(),body=NG(),fC=NG(),fF=NG();host.position.y=M.hs[1]*S;X.g.add(host);host.add(body);X.g.remove(X.headG);body.add(X.headG,fC,fF);X.headG.rotation.set(0,0,0);
 const mat=x12Mat(M),R=mpRig(M,{S,host,bones:[{name:'body',g:body},{name:'head',g:X.headG,parent:'body'},{name:'cupArm',g:fC,parent:'body'},{name:'freeArm',g:fF,parent:'body'}],partBone:{body:'body',low:'body',armL:'body',armR:'body',head:'head',foreR:'cupArm',foreL:'freeArm'},R:.28,mat,rootAt:new V3()});m12Smooth(R.mesh.geometry);
 X.mask.position.copy(hp(X12_MASK)).sub(R.J.head);X.mask.scale.set(.8,.85,.8);X.halo.position.copy(hp(X12_HALO)).sub(R.J.head);X.halo.scale.setScalar(1.9);
 const cp=M.parts.find(p=>p.name==='cup');if(cp){const cm=mat.clone();cm.skinning=false;const geo=m12Smooth(mpDecode(M,cp,S));geo.computeBoundingBox();const bb=geo.boundingBox,c0=bb.getCenter(new V3()),holder=NG();holder.position.copy(c0).sub(R.J.cupArm);fC.add(holder);const cm3=new THREE.Mesh(geo,cm);cm3.position.copy(c0).negate();cm3.castShadow=true;holder.add(cm3);const top=new THREE.Object3D();top.position.y=bb.max.y-c0.y;holder.add(top);X.cupTop=top;X.cup=null;X.cupHome=null;X.mats.push(cm);}
 X.mats.push(mat);const A={R,body,fL:fC,fR:fF,host,headG:X.headG,mask:X.mask.position.clone(),halo:X.halo.position.clone()};X.model=X.m12A=A;try{xerocEyeApply(X);}catch(e){console.warn('olho:',e);}if(X.eyeDecor)X.eyeDecor.g.position.copy(A.eye=x12EyePos(A));
 // combate
 const M2=window.XEROC2_MODEL;if(M2){const S2=3.5/(2*M2.hs[1]),h2=NG();h2.position.y=M2.hs[1]*S2;X.g.add(h2);const b2=NG(),hd=NG(),aL=NG(),aR=NG(),fL=NG(),fR=NG();h2.add(b2);b2.add(hd,aL,aR);aL.add(fL);aR.add(fR);const mt=x12Mat(M2);
  const R2=mpRig(M2,{S:S2,host:h2,bones:[{name:'body',g:b2},{name:'head',g:hd,parent:'body'},{name:'armL',g:aL,parent:'body'},{name:'armR',g:aR,parent:'body'},{name:'foreL',g:fL,parent:'armL'},{name:'foreR',g:fR,parent:'armR'}],partBone:{body:'body',low:'body',head:'head',armL:'armL',armR:'armR',foreL:'foreL',foreR:'foreR'},R:.34,mat:mt,rootAt:new V3()});m12Smooth(R2.mesh.geometry);
  const q=a=>new V3((a[0]-M2.ct[0])*S2,(a[1]-M2.ct[1])*S2,(a[2]-M2.ct[2])*S2);X.m12B={R:R2,body:b2,fL,fR,aL,aR,host:h2,headG:hd,fight:true,mask:q(X12_MASK).sub(R2.J.head),halo:q(X12_HALO).sub(R2.J.head)};X.m12B.eye=x12EyePos(X.m12B);h2.visible=false;X.mats.push(mt);}
 const vis=X.g.visible;setXOp(X,X.op);X.g.visible=vis;};
function x12Swap(on){const X=XEROC;if(!X||!X.m12A||!X.m12B)return;const to=on?X.m12B:X.m12A;if(X.model===to)return;if(on){cupOf(X);X.m12Top=X.cupTop;X.cupTop=null;}else X.cupTop=X.m12Top||X.cupTop;
 X.m12A.host.visible=!on;X.m12B.host.visible=on;X.model=to;X.headG=to.headG;to.headG.add(X.mask,X.halo);X.mask.position.copy(to.mask);X.halo.position.copy(to.halo);if(X.eyeDecor){to.body.add(X.eyeDecor.g);X.eyeDecor.g.position.copy(to.eye);}}
// o corpo de combate entra no golpe que desperta Xeroc e fica durante toda a luta
const x12Want=()=>!!XEROC&&(XEROC.g.scale.x>1.5||END.phase==='XEROC_AWAKE'||END.phase==='XEROC_FIGHT'&&!!G.boss&&G.boss.id==='xeroc');
{const ux=updateXeroc;updateXeroc=function(dt){x12Swap(x12Want());ux(dt);};}
U_TICKS.push(()=>{if(XEROC&&XEROC.model)x12Swap(x12Want());});
{const xa=xerocAt;xerocAt=function(z){XEROC.g.scale.setScalar(1);if(END.phase!=='XEROC_AWAKE'&&END.phase!=='XEROC_FIGHT'||!(XB.B&&XB.B.active))x12Swap(false);return xa(z);};}
{const xb=xbBegin;xbBegin=function(){const r=xb.apply(this,arguments);x12Swap(true);return r;};}
xerocModelPose=function(X,dt,t){const Mo=X.model;dt=Math.min(dt,.05);const A=Mo.anim||(Mo.anim={sp:{},idleT:rnd(4,7),act:null,actT:0,last:X.pose});if(X.pose!==A.last){A.last=X.pose;A.act=null;const s=A.sp.bx;if(s)s.v-=.5;}
 const sp=A.sp,a=(o,p,v,w,z)=>{o.rotation.x=xSpring(sp,p+'x',v[0],dt,w,z);o.rotation.y=xSpring(sp,p+'y',v[1],dt,w,z);o.rotation.z=xSpring(sp,p+'z',v[2],dt,w,z);};
 const talk=typeof DLG!=='undefined'&&DLG.on&&DLG.txt&&DLG.s<DLG.txt.length,beat=Math.pow(Math.max(0,Math.sin(t*2.4)),3);let H=[0,0,0],lean=0;
 if(Mo.fight){const B=XB.B&&XB.B.active&&!XB.B.dying?XB.B:null,st=B?B.state:'',kn=XB.B&&XB.B.kneel,w=Math.sin(t*1.3);let aL=[-.06,0,.14+w*.03],aR=[-.06,0,-.14-w*.03],fL=[-.22,0,.05],fR=[-.22,0,-.05];
  if(B){const k=Math.sin(t*5);switch(st){case 'lances':case 'spiral':aR=[-.85+k*.08,0,-.25];fR=[-.55,0,-.1];aL=[.12,0,.3];fL=[-.35,0,.1];lean=.06;break;
    case 'rain':case 'fiat':case 'gen':case 'omni':case 'omnip':aL=[-.75+w*.05,0,.45];aR=[-.75+w*.05,0,-.45];fL=[-.6,0,.15];fR=[-.6,0,-.15];H=[-.18,0,0];lean=-.05;break;
    case 'wave':aL=[-.9,0,.1];aR=[-.9,0,-.1];fL=[-.35,0,0];fR=[-.35,0,0];lean=.14;break;
    case 'rush':aL=[.45,0,.35];aR=[.45,0,-.35];fL=[-.2,0,0];fR=[-.2,0,0];lean=.28;break;
    default:aL=[-.12,0,.3+w*.04];aR=[-.12,0,-.3-w*.04];fL=[-.4,0,.14];fR=[-.4,0,-.14];}
   if(B.tired>0){aL=[.05,0,.08];aR=[.05,0,-.08];fL=fR=[-.1,0,0];H=[.3,0,0];lean=.16;}}
  if(kn){aL=[-.2,0,.06];aR=[-.2,0,-.06];fL=fR=[-.25,0,0];H=[.35,0,0];lean=.22;}
  else{const hp=X.headG.getWorldPosition(tmpB),tg=CN.on?CN.cam.position:tmpC.set(P.pos.x,P.pos.y+1.6,P.pos.z),yw=wrapA(Math.atan2(tg.x-hp.x,tg.z-hp.z)-X.g.rotation.y);if(Math.abs(yw)<1.5){H=[H[0]+clamp(Math.atan2(hp.y-tg.y,Math.hypot(tg.x-hp.x,tg.z-hp.z)+.01),-.4,.4)*.5,clamp(yw,-.55,.55)*.75,0];}}
  if(talk){H[0]+=Math.sin(t*9.5)*.03;aR=[aR[0]-.12-beat*.12,aR[1],aR[2]];}
  a(Mo.aL,'aL',aL,6,.7);a(Mo.aR,'aR',aR,6,.7);a(Mo.fL,'L',fL,6,.65);a(Mo.fR,'R',fR,6,.65);}
 else{if(X.pose==='idle'){A.idleT-=dt;if(!A.act&&A.idleT<=0){A.act=Math.random()<.6?'sip':'flourish';A.actT=0;A.idleT=rnd(6,10);}}else A.act=null;
  let ak=0;if(A.act){const D=A.act==='sip'?2.8:1.9;A.actT+=dt;ak=Math.sin(Math.min(1,A.actT/D)*Math.PI);ak=ak*ak*(3-2*ak);if(A.act==='sip'&&A.actT>=1.5&&A.actT-dt<1.5)X.blow=.45;if(A.actT>=D)A.act=null;}
  const SIP=[-.42,.06,-.1];let C_=[Math.sin(t*.8)*.03,0,0],F=[-.06+Math.sin(t*.9)*.04,0,.04];
  switch(X.pose){case 'sip':C_=SIP.slice();H=[.16,0,0];lean=.02;break;
   case 'gesture':F=[-.55+Math.sin(t*1.6)*.16-beat*.2,.1,.12+Math.sin(t*2.2)*.1];H=[0,Math.sin(t*.7)*.06,Math.sin(t*.9)*.04];lean=.02*beat;break;
   case 'open':F=[-.5,0,.4+Math.sin(t*1.3)*.05];H=[.08,Math.sin(t*.6)*.05,0];lean=.05;break;
   case 'nod':F=[-.35,0,.1];H=[.22+Math.max(0,Math.sin(t*3))*.14,.12,.04];lean=.03;break;
   case 'toast':C_=[-.22,-.34,0];F=[-.15,0,.1];H=[-.08,0,-.05];lean=-.02;break;
   case 'farewell':F=[-.95,0,.35+Math.sin(t*5)*.18];H=[-.1,0,.06];break;}
  if(A.act==='sip'){C_=C_.map((v,i)=>lerp(v,SIP[i],ak));H[0]=lerp(H[0],.16,ak);}
  if(A.act==='flourish'){F=[F[0]-.45*ak,F[1],F[2]+.2*ak*Math.sin(A.actT*7)];H[2]+=.05*ak;}
  if(talk){H[0]+=Math.sin(t*9.5)*.03;H[2]+=Math.sin(t*4.1)*.02;if(X.pose!=='farewell'){F[0]+=Math.sin(t*4.3)*.07-.1;F[2]+=Math.sin(t*3.1)*.05;}}
  const tgt=CN.on?CN.cam.position:tmpC.set(P.pos.x,P.pos.y+1.6,P.pos.z),hp=X.headG.getWorldPosition(tmpB),yw=wrapA(Math.atan2(tgt.x-hp.x,tgt.z-hp.z)-X.g.rotation.y),ds=Math.hypot(tgt.x-hp.x,tgt.z-hp.z);
  if(Math.abs(yw)<1.5&&ds<40){H[1]+=clamp(yw,-.5,.5)*.7;if(X.pose!=='nod')H[0]+=clamp(Math.atan2(hp.y-tgt.y,ds+.01),-.3,.3)*.5;}
  a(Mo.fL,'L',C_);a(Mo.fR,'R',F);}
 a(Mo.headG,'H',H,6,.7);const br=Math.sin(t*1.5);Mo.body.scale.set(1+.007*br,1,1+.009*br);Mo.body.rotation.x=xSpring(sp,'bx',lean+br*.008,dt,5,.45);Mo.body.rotation.z=Math.sin(t*.6)*.016;Mo.body.rotation.y=Math.sin(t*.35)*.04;
 X.halo.rotation.z+=dt*.25;X.halo.scale.setScalar(1.9*(1+.035*Math.sin(t*2.1)));};

// ---------- AETHELIS ----------
buildAethelis=function(B,M,root,head){const S=6.8,host=new THREE.Group();host.rotation.y=Math.PI/2;root.children.forEach(c=>c.visible=false);root.add(host);
 const mat=mpMaterial(M,{emissiveIntensity:1.1,metalness:.3,color:C(1.7,1.7,1.7),envMapIntensity:1.2,flatShading:false,side:THREE.DoubleSide}),names=['torso','head','wingL','wingR','tail'],G={};names.forEach(n=>G[n]=new THREE.Group());host.add(G.torso);names.slice(1).forEach(n=>G.torso.add(G[n]));const pb={};names.forEach(n=>pb[n]=n);
 const R=mpRig(M,{S,host,bones:names.map(n=>({name:n,g:G[n],parent:n==='torso'?null:'torso'})),partBone:pb,R:1.5,mat,rootAt:new V3()});m12Smooth(R.mesh.geometry);B.mats.push(mat);
 // coordenadas do .glb original (frente +Z) → osso
 const at=(bone,x,y,z)=>{const o=new THREE.Object3D();o.position.set((-z-M.ct[0])*S,(y-M.ct[1])*S,(x-M.ct[2])*S).sub(R.J[bone]);G[bone].add(o);return o;};
 const an={mouth:at('head',.12,.32,.55),head_gem:at('head',.09,.47,.46),chest_gem:at('torso',.085,-.095,.56),wing_gem_L1:at('wingL',.35,.28,.33),wing_gem_L2:at('wingL',.37,.56,.36),wing_tip_L:at('wingL',.97,.85,.2),wing_gem_R1:at('wingR',-.35,.28,.33),wing_gem_R2:at('wingR',-.37,.56,.36),wing_tip_R:at('wingR',-.97,.85,.2)};
 B.aeM={G,ring:null,hm:at('head',.09,.4,.42),tm:at('tail',-.4,-.5,-.4),mat,ph:0,hy:0,hz:0,an};const a0=B.anim;B.anim=(dt,b)=>{a0(dt,b);animAethelisModel(B,dt);};};

// ---------- DEVORADOR: cabeça com mandíbula, anéis do corpo em instâncias e cauda seguindo a mesma cadeia de 62 segmentos ----------
function dv12Build(B){const M=window.DEVORADOR_MODEL,S=23,SG=B.segs,N=SG.length,pt=n=>M.parts.find(p=>p.name===n),mat=mpMaterial(M,{emissiveIntensity:1.2,metalness:.3,color:C(1.9,1.9,1.9),flatShading:false,side:THREE.DoubleSide,envMapIntensity:1.1}),sk=mat.clone();
 B.body.visible=B.spk.visible=false;const hd=B.headM;hd.children.forEach(c=>c.visible=false);B.mats=[mat,sk];B.mat0=[mat,sk];
 // módulo: centra no próprio eixo e alinha a inclinação do modelo com +Z
 const raw={},cen={};for(const n of ['b0','b1','b2','b3','b4','b5','b6','b7','t0','t1','t2','t3']){const g=m12Smooth(mpDecode(M,pt(n),1));g.computeBoundingBox();const b=g.boundingBox;raw[n]=g;cen[n]=new V3(0,(b.min.y+b.max.y)/2,(b.min.z+b.max.z)/2);}
 const seq=n=>n[0]==='b'?8:4,mods={};for(const n in raw){const k=+n[1],l=n[0],a=cen[l+Math.max(0,k-1)],b=cen[l+Math.min(seq(n)-1,k+1)],sl=Math.atan2(a.y-b.y,a.z-b.z),g=raw[n];g.translate(0,-cen[n].y,-cen[n].z);g.rotateX(sl);g.computeBoundingBox();const bb=g.boundingBox;mods[n]={g,r:(bb.max.x-bb.min.x)/2,l:Math.max(.1125,(bb.max.z-bb.min.z)*.8)};}
 const IM={};const NB=N-6;for(let k=0;k<8;k++)IM['b'+k]=new THREE.InstancedMesh(mods['b'+k].g,mat,Math.ceil(NB/8)+1);for(let k=0;k<4;k++)IM['t'+k]=new THREE.InstancedMesh(mods['t'+k].g,mat,1);for(const n in IM){IM[n].frustumCulled=false;B.g.add(IM[n]);}
 // cabeça + mandíbula
 const sl=Math.atan2(cen.b0.y-cen.b2.y,cen.b0.z-cen.b2.z),zA=.8,yA=cen.b0.y+Math.tan(sl)*(zA-M.ct[2]-cen.b0.z),tilt=new THREE.Group(),host=new THREE.Group(),gh=new THREE.Group(),gj=new THREE.Group();tilt.rotation.x=sl;hd.add(tilt);tilt.add(host);host.add(gh);gh.add(gj);hd.updateMatrixWorld(true);
 const R=mpRig(M,{S,off:new V3(0,-yA*S,-(zA-M.ct[2])*S),host,bones:[{name:'head',g:gh},{name:'jaw',g:gj,parent:'head'}],partBone:{head:'head',jaw:'jaw'},R:1.6,mat:sk,rootAt:new V3()});m12Smooth(R.mesh.geometry);R.mesh.castShadow=true;
 const up=new V3(0,1,0),f=new V3(),u=new V3(),x=new V3(),m4=new THREE.Matrix4(),sc=new V3(),pv=new V3(),ws=B.writeSegs;
 const frame=(p,fw,upv)=>{u.copy(upv).addScaledVector(fw,-upv.dot(fw));if(u.lengthSq()<1e-4)u.set(fw.y,-fw.x,0.01).addScaledVector(fw,-u.dot(fw));u.normalize();x.crossVectors(u,fw);m4.makeBasis(x,u,fw);};
 B.writeSegs=()=>{ws();const t=clock.elapsedTime,hv=B.chains[0].hv;f.copy(hv);if(f.lengthSq()<.1)f.subVectors(SG[0].p,SG[1].p);if(f.lengthSq()<1e-6)f.set(0,0,1);f.normalize();up.lerp(UP,.03);frame(SG[0].p,f,up);up.copy(u);hd.quaternion.setFromRotationMatrix(m4);
  gj.rotation.x=-.05+B.jaw*.42+Math.sin(t*2.1)*.04;gh.rotation.set(Math.sin(t*1.7)*.03-B.jaw*.12,0,Math.sin(t*1.1)*.04);
  const cnt={};pv.copy(up);for(let i=1;i<N;i++){const s=SG[i];f.subVectors(SG[i-1].p,s.p);if(f.lengthSq()<1e-6)f.set(0,0,1);f.normalize();frame(s.p,f,pv);pv.copy(u);if(i<2)continue;const tl=i-(N-4),n=tl>=0?'t'+tl:'b'+((i-2)%8),q=mods[n],k=tl>=0?SG[N-4].r*1.15/mods.t0.r:s.r*1.18*(1+.03*Math.sin(t*3-i*.5))/q.r;
   sc.set(k,k,2.8*1.02/.1125*(tl>=0?1.05:1));m4.scale(sc);m4.setPosition(s.p);const c=cnt[n]=(cnt[n]||0);IM[n].setMatrixAt(c,m4);cnt[n]=c+1;}
  for(const n in IM){IM[n].count=cnt[n]||0;IM[n].instanceMatrix.needsUpdate=true;}
  if(B.rings)B.rings.visible=B.lit<.999;mat.userData.ei=sk.userData.ei=.2+1.0*B.lit;if(!B.active){mat.emissiveIntensity=sk.emissiveIntensity=mat.userData.ei;}};
 B.dv12={mat,IM,R,gj,tilt};}
MAKERS[5]=(mk=>function(){const B=mk();if(window.DEVORADOR_MODEL&&window.MeshoptDecoder)MeshoptDecoder.ready.then(()=>dv12Build(B)).catch(e=>console.warn('devorador:',e));return B;})(MAKERS[5]);