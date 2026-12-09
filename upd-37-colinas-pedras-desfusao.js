'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 37 — colinas baixas, pedras na borda do mapa e a DESFUSÃO no Shimmer
//  · COLINAS: CO_CFG.n montanhas baixas (10–24 m) esculpidas no PRÓPRIO terreno (tGeo/HG), com o mesmo
//    estilo das montanhas do upd-22 (cristas "ridged", sopé largo, degraus de rocha, cor por inclinação).
//    Como mexem no HG, colisão, grama dinâmica e tudo que usa groundH acompanham sozinhos; árvores, flores
//    e cristais que já estavam no chão sobem junto (instâncias e TREES). Fogem de rios, lagos, montanhas,
//    estradas, portais, arena, nascentes, ruínas e das poças das cachoeiras.
//  · MURETA DA BORDA: anel contínuo e baixo (~3–5 m) de pedregulhos escuros em volta do mapa inteiro, em
//    duas fileiras desencontradas logo antes da beirada (acompanha a beirada ângulo a ângulo). Tem colisão:
//    segura quem anda, dá para pular por cima e pousar. Nos rios os pedregulhos afundam e a água passa.
//  · DESFUSÃO: dentro de um Rio ou Lago de Shimmer, segurando uma arma fundida, aperte [E] duas vezes: a arma é
//    lançada no rio, afunda, o Shimmer a desfaz e devolve as armas de origem (as 2 bases, ou as 3 fusões no
//    caso da Eternidade). Cutscene de ~8 s (pulável). Dá para fundir de novo com a Vexis depois.
// =====================================================================
{
const CO_CFG={n:12,R:[26,48],H:[10,24],rMin:150,rMax:530};
const PE_CFG={rMin:528,rMax:612,inset:3};
const R37=mulberry32(20261210),rr=(a,b)=>a+R37()*(b-a);
const W22=window.W22||{LAKES:[],MTN:[]},W34=window.W34||null;
const m4=new THREE.Matrix4(),p4=new V3(),q4=new THREE.Quaternion(),s4=new V3(),e4=new THREE.Euler();
const ROOT=new THREE.Group();XWORLD.add(ROOT);

// =====================================================================
//  1) COLINAS
// =====================================================================
const HILLS=[];
{const nearRiver=(x,z,R)=>{if(!W34)return false;for(let a=0;a<12;a++)for(const f of [0,.5,1,1.25]){const px=x+Math.cos(a*.5236)*R*f,pz=z+Math.sin(a*.5236)*R*f,q=W34.riverAt(px,pz);if(q&&q.d<q.hw*2.2+8)return true;}return false;};
 const okAt=(x,z,R)=>{const r=Math.hypot(x,z);if(r<CO_CFG.rMin+R*.3||r>CO_CFG.rMax-R)return false;
  if(!xwClear(x,z,R+6)||Math.hypot(x-ARENA1.x,z-ARENA1.z)<ARENA1.r+R+30)return false;
  if(W22.MTN.some(M=>Math.hypot(x-M.x,z-M.z)<M.R*1.25+R+20)||W22.LAKES.some(K=>Math.hypot(x-K.x,z-K.z)<K.R+R+18))return false;
  if(HILLS.some(H=>Math.hypot(x-H.x,z-H.z)<H.R+R+25))return false;
  if(W34&&(W34.SPRINGS.some(S=>Math.hypot(S.x-x,S.z-z)<R+25)||W34.RUINS.some(Q=>Math.hypot(Q.x-x,Q.z-z)<R+25)||W34.FALLS.some(F=>Math.hypot(F.x-x,F.z-z)<R+25)))return false;
  if(nearRiver(x,z,R))return false;
  // não sobe em ladeira muito forte nem em buraco
  let lo=1e9,hi=-1e9;for(let a=0;a<8;a++){const h=groundH(x+Math.cos(a*.785)*R,z+Math.sin(a*.785)*R);lo=Math.min(lo,h);hi=Math.max(hi,h);}return hi-lo<14&&lo>-4;};
 for(let k=0;k<3000&&HILLS.length<CO_CFG.n;k++){const a=R37()*6.283,r=rr(CO_CFG.rMin,CO_CFG.rMax),x=Math.cos(a)*r,z=Math.sin(a)*r,R=rr(CO_CFG.R[0],CO_CFG.R[1]);
  if(!okAt(x,z,R))continue;const sa=R37()*6.283;
  HILLS.push({x,z,R,H:rr(CO_CFG.H[0],CO_CFG.H[1])*(R/40),seed:R37()*100,ox:Math.cos(sa)*R*.35,oz:Math.sin(sa)*R*.35,sh:rr(.35,.6),el:rr(1,1.5),ea:R37()*3.14});}}
// altura que a colina ACRESCENTA ao chão (0 fora dela)
function hillAdd(H,x,z){const dx=x-H.x,dz=z-H.z;if(dx*dx+dz*dz>H.R*H.R*1.6)return 0;
 // levemente alongada (cordão de colinas, não cúpula)
 const ca=Math.cos(H.ea),sa=Math.sin(H.ea);let u=dx*ca+dz*sa,v=(-dx*sa+dz*ca)*H.el;
 u+=noise2(x*.02+H.seed,z*.02)*H.R*.25;v+=noise2(x*.02,z*.02+H.seed)*H.R*.25;
 const d=Math.hypot(u,v)/H.R;if(d>=1)return 0;
 let rg=0,amp=1,f=1/(H.R*.5),w=1;for(let i=0;i<4;i++){let n=1-Math.abs(noise2((u+H.seed*9)*f,(v-H.seed*5)*f));n=n*n*w;w=clamp(n*1.8,0,1);rg+=n*amp;f*=2.1;amp*=.5;}
 const rn=clamp(rg/1.35,0,1.2);
 let env=Math.pow(1-d,1.1);{const sx=dx-H.ox,sz=dz-H.oz,q=(sx*sx+sz*sz)/(H.R*H.R*.14);env=Math.max(env,H.sh*Math.exp(-q)*(1-smooth(.65,1,d)));}
 let h=H.H*Math.pow(env*(.62+.5*rn),1.7);
 {const st=4,q=h/st,k=Math.floor(q),fr=q-k,c=fr*fr*fr,tt=(k+c/(c+(1-fr)*(1-fr)*(1-fr)))*st;h=lerp(h,tt,.4*smooth(4,10,h));}
 return h*smooth(1,.85,d);}
const hillsAt=(x,z)=>{let a=0;for(const H of HILLS){const v=hillAdd(H,x,z);if(v>a)a=v;}return a;};
if(HILLS.length){const ps=tGeo.attributes.position,cl=tGeo.attributes.color,D=new Float32Array(ps.count);let any=false;
 for(let i=0;i<ps.count;i++){const x=ps.getX(i),z=ps.getZ(i);let near=false;for(const H of HILLS)if(Math.abs(x-H.x)<H.R*1.3&&Math.abs(z-H.z)<H.R*1.3){near=true;break;}if(!near)continue;
  const add=hillsAt(x,z);if(add<=.01)continue;D[i]=add;ps.setY(i,ps.getY(i)+add);HG[i]+=add;any=true;}
 if(any){ps.needsUpdate=true;tGeo.computeVertexNormals();
  // cor por inclinação, igual às montanhas (musgo no plano, basalto em faixas, obsidiana nas quinas)
  if(cl){const nr=tGeo.attributes.normal,MOSS=[.18,.063,.396],B1=[.118,.106,.294],B2=[.192,.18,.506],OBS=[.059,.039,.122];
   for(let i=0;i<ps.count;i++){if(!D[i])continue;const ny=nr.getY(i),x=ps.getX(i),z=ps.getZ(i),n=noise2(x*.09,z*.09)*.5+.5,band=((Math.floor((D[i]+noise2(x*.05,z*.05))/4)%2)+2)%2;
    const B=band?B2:B1,fl=smooth(.8,.92,ny),st=1-smooth(.5,.66,ny),k=smooth(.3,3,D[i])*.85,L=.55*(.8+.35*n)*(.8+.3*clamp(D[i]/20,0,1));
    let r=lerp(B[0],MOSS[0],fl),g=lerp(B[1],MOSS[1],fl),b=lerp(B[2],MOSS[2],fl);r=lerp(r,OBS[0],st);g=lerp(g,OBS[1],st);b=lerp(b,OBS[2],st);
    cl.setXYZ(i,lerp(cl.getX(i),r*L,k),lerp(cl.getY(i),g*L,k),lerp(cl.getZ(i),b*L,k));}cl.needsUpdate=true;}
  // o que já estava no chão sobe junto (árvores, flores, cristais, pedrinhas)
  const lift=(x,y,z)=>{const add=hillsAt(x,z);if(add<=.01)return 0;const g0=groundH(x,z)-add;return Math.abs(y-g0)<3?add:0;};
  scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.u37)return;const gr=!!(o.material&&o.material.uniforms&&o.material.uniforms.uPlayer);if(typeof grassPatch!=='undefined'&&o===grassPatch)return;if(typeof grassPatch2!=='undefined'&&o===grassPatch2)return;let c=false;
   o.updateMatrixWorld();const inv=new THREE.Matrix4().copy(o.matrixWorld).invert(),wm=new THREE.Matrix4();
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);wm.multiplyMatrices(o.matrixWorld,m4);p4.setFromMatrixPosition(wm);if(Math.abs(p4.x)>700)continue;const a=lift(p4.x,p4.y,p4.z);if(!a)continue;
    wm.elements[13]+=a;m4.multiplyMatrices(inv,wm);o.setMatrixAt(i,m4);c=true;}
   if(c)o.instanceMatrix.needsUpdate=true;});
  for(const t of TREES){const a=lift(t.x,t.y,t.z);if(a)t.y+=a;}
  if(typeof rebuildGrass==='function')rebuildGrass(P.pos.x,P.pos.z);}}

// =====================================================================
//  2) PEDRAS NA BORDA DO MAPA
// =====================================================================
const ROCKS=[];
{const geos=[];for(let v=0;v<5;v++){const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,sd=v*17.3+3;
  for(let i=0;i<p.count;i++){p4.fromBufferAttribute(p,i).normalize();const n=noise2(p4.x*1.6+sd,p4.z*1.6+p4.y*1.3)*.22+noise2(p4.x*4+sd,p4.y*4-p4.z*2)*.08;
   // faces achatadas (rocha lascada) e base mais larga
   let s=1+n;s*=1-.18*Math.max(0,p4.y)*Math.max(0,p4.y);p4.multiplyScalar(s);if(p4.y<0)p4.x*=1.08,p4.z*=1.08;p.setXYZ(i,p4.x,p4.y,p4.z);}
  g.computeVertexNormals();const nr=g.attributes.normal,cols=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const y=p.getY(i),ny=nr.getY(i),n=noise2(p.getX(i)*3+sd,p.getZ(i)*3)*.5+.5,band=((Math.floor((y+1.2)*3.2+n*.6)%2)+2)%2;
   let r=band?.17:.11,gg=band?.15:.095,b=band?.42:.27;const fl=smooth(.65,.9,ny);r=lerp(r,.2,fl);gg=lerp(gg,.07,fl);b=lerp(b,.42,fl);const st=1-smooth(-.2,.3,ny);r=lerp(r,.06,st);gg=lerp(gg,.04,st);b=lerp(b,.12,st);
   const L=.6+.35*n;cols[i*3]=r*L;cols[i*3+1]=gg*L;cols[i*3+2]=b*L;}
  g.setAttribute('color',new THREE.BufferAttribute(cols,3));geos.push(g);}
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:.12,flatShading:true});
 mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {vec3 vd=normalize(vViewPosition);float fr=pow(1.-abs(dot(normal,vd)),3.);totalEmissiveRadiance+=vec3(.51,.55,.97)*fr*.38;}`);};
 mat.customProgramCacheKey=()=>'rock37';
 // MURETA DE PEDREGULHOS: um anel contínuo e baixo em volta do mapa inteiro, logo antes da beirada.
 // Para cada ângulo acha a beirada (último ponto com chão antes do abismo) e assenta duas fileiras
 // desencontradas de pedregulhos (a de fora mais alta). Altura ~3–4,5 m: segura quem anda, dá para pular.
 const rimAt=a=>{const c=Math.cos(a),s=Math.sin(a);let last=PE_CFG.rMin;for(let r=PE_CFG.rMin-60;r<=PE_CFG.rMax+120;r+=3){if(groundH(c*r,s*r)>-6)last=r;else if(r>last+18)break;}return last;};
 const N=720,RIM=[];for(let i=0;i<N;i++)RIM.push(rimAt(i/N*6.283));
 // suaviza a linha da beirada (sem dentes de serra)
 const RS=RIM.map((_,i)=>{let a=0;for(let j=-4;j<=4;j++)a+=RIM[(i+j+N)%N];return a/9;});
 const rimR=a=>{const f=((a/6.283)%1+1)%1*N,i=Math.floor(f),u=f-i;return lerp(RS[i%N],RS[(i+1)%N],u);};
 const per=geos.map(()=>[]);
 const put=(x,z,S,hk)=>{const rx=S*rr(.95,1.25),ry=S*hk*rr(.85,1.1),rz=S*rr(.95,1.25),yaw=R37()*6.283,tilt=rr(-.12,.12);
  let lo=groundH(x,z);for(let j=0;j<6;j++)lo=Math.min(lo,groundH(x+Math.cos(j*1.047)*rx*.7,z+Math.sin(j*1.047)*rz*.7));if(lo<-40)return;
  // dentro dos rios o pedregulho afunda mais (a água passa por cima e entre as pedras)
  let sink=.38;if(W34){const q=W34.riverAt(x,z);if(q&&q.d<q.hw*1.2)sink=.05;}
  const y=lo+ry*sink;const v=R37()*geos.length|0;
  ROCKS.push({x,y,z,rx,ry,rz,R:Math.max(rx,rz)});per[v].push(m4.compose(p4.set(x,y,z),q4.setFromEuler(e4.set(tilt,yaw,tilt*.6)),s4.set(rx,ry,rz)).clone());};
 // as duas fileiras passam de 2,5 m acima do chão (abaixo disso o jogador subiria andando)
 for(const row of [{off:-PE_CFG.inset,S:[2.4,3.4],hk:1,step:1.5},{off:-PE_CFG.inset-4.2,S:[2,2.8],hk:1.1,step:1.6}]){
  let a=R37()*.01;while(a<6.283){const r=rimR(a)+row.off,S=rr(row.S[0],row.S[1]);put(Math.cos(a)*r+rr(-.6,.6),Math.sin(a)*r+rr(-.6,.6),S,row.hk);a+=S*row.step/Math.max(r,1);}}
 per.forEach((L,v)=>{if(!L.length)return;const im=new THREE.InstancedMesh(geos[v],mat,L.length);L.forEach((M,i)=>im.setMatrixAt(i,M));im.castShadow=im.receiveShadow=true;im.userData.u37=1;
  im.computeBoundingSphere&&im.computeBoundingSphere();im.frustumCulled=false;ROOT.add(im);});
 // seixos soltos no pé da mureta (lado de dentro)
 {const L=[];ROCKS.filter((o,i)=>i%5===0).forEach(o=>{for(let k=0;k<2;k++){const a=R37()*6.283,d=o.R*rr(1,1.6),x=o.x+Math.cos(a)*d,z=o.z+Math.sin(a)*d,s=rr(.5,1.6);
   L.push(m4.compose(p4.set(x,groundH(x,z)+s*.2,z),q4.setFromEuler(e4.set(R37()*3,R37()*3,R37()*3)),s4.set(s,s*.7,s)).clone());}});
  if(L.length){const im=new THREE.InstancedMesh(geos[0],mat,L.length);L.forEach((M,i)=>im.setMatrixAt(i,M));im.userData.u37=1;im.frustumCulled=false;ROOT.add(im);}}}
// colisão por elipsoide: topo para pousar e empurrão para os lados
const RKC=40,RKH={};ROCKS.forEach(o=>{const x0=Math.floor((o.x-o.R)/RKC),x1=Math.floor((o.x+o.R)/RKC),z0=Math.floor((o.z-o.R)/RKC),z1=Math.floor((o.z+o.R)/RKC);
 for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++)(RKH[i+'|'+j]=RKH[i+'|'+j]||[]).push(o);});
const rocksNear=(x,z)=>RKH[Math.floor(x/RKC)+'|'+Math.floor(z/RKC)];
const rockTop=(o,x,z)=>{const u=(x-o.x)/o.rx,v=(z-o.z)/o.rz,q=1-u*u-v*v;return q<=0?-1e9:o.y+o.ry*Math.sqrt(q)*.94;};
{const gg=getGround;getGround=function(x,z,y){let g=gg(x,z,y);if(voidMode)return g;const L=rocksNear(x,z);if(!L)return g;
 for(const o of L){const t=rockTop(o,x,z);if(t>g&&(y===undefined||y>=t-2.5))g=t;}return g;};}
{const ip=islandPush;islandPush=function(p,pad){const r=ip.apply(this,arguments);if(voidMode)return r;const L=rocksNear(p.x,p.z);if(!L)return r;
 for(const o of L){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz);if(d<.01||d>o.R+pad)continue;const t=rockTop(o,p.x,p.z);if(p.y>=t-2.5||p.y<o.y-o.ry)continue;
  // raio da elipse nessa direção, na altura do jogador
  const ex=dx/d,ez=dz/d,re=1/Math.sqrt((ex*ex)/(o.rx*o.rx)+(ez*ez)/(o.rz*o.rz)),hy=clamp((p.y-o.y)/o.ry,-1,1),rad=re*Math.sqrt(Math.max(0,1-hy*hy))*.94+pad;
  if(d<rad){p.x=o.x+ex*rad;p.z=o.z+ez*rad;return true;}}return r;};}

// =====================================================================
//  3) DESFUSÃO NO SHIMMER (+ cutscene)
// =====================================================================
const DF={armT:0,hintT:0,busy:false};
const fusedOf=w=>{if(w<8||w>11)return null;const F=U_FUS[w-8];return F&&U_OWN(F.k)?F:null;};
const partsOf=F=>F.k==='eter'?[8,9,10]:F.need.slice();
// dentro de um Rio de Shimmer (upd-34) ou de um Lago de Shimmer (upd-22)
const inShimmer=()=>{if(W34){const q=W34.riverAt(P.pos.x,P.pos.z);if(q&&q.d<q.hw&&P.pos.y<q.L+3)return {L:q.L,d:q.d,hw:q.hw};}
 for(const K of W22.LAKES){const d=Math.hypot(P.pos.x-K.x,P.pos.z-K.z);if(d<K.R*.98&&P.pos.y<K.L+3)return {L:K.L,d,hw:K.R,lake:true};}return null;};
const nearSpring=()=>W34&&W34.SPRINGS.some(S=>Math.hypot(P.pos.x-S.x,P.pos.z-S.z)<10);
function unfuse(F){LS.set('fusao_'+F.k,'0');uSlots();const L=partsOf(F);setWeapon(L[0],true);
 toast('DESFUSÃO<small>'+L.map(i=>WEAP[i].name.split(' — ')[0]).join(' · ')+' voltaram · funda de novo com a Vexis quando quiser</small>',4.5);}
// clone visual de uma arma (as malhas da mão ficam intactas)
const FX=[];const addT=o=>{scene.add(o);FX.push(o);return o;};
const cleanup=()=>{FX.forEach(o=>{if(o.parent)o.parent.remove(o);});FX.length=0;};
function wClone(i,s){const src=WEAP[i]&&WEAP[i].mesh,g=new THREE.Group();if(src){const c=src.clone(true);c.visible=true;c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.setScalar(1);c.traverse(o=>{o.frustumCulled=false;o.visible=true;});g.add(c);}g.scale.setScalar(s||1.4);return addT(g);}
const PALC=[C(.22,.74,.97),C(.91,.47,.98),C(.75,.52,.99),C(.99,.88,.28)].map(c=>c.multiplyScalar(2.2));
const pc=()=>PALC[Math.random()*4|0];
const ease=k=>k*k*(3-2*k);
function handPos(){const v=new V3();(typeof arms!=='undefined'&&arms&&arms[1]&&arms[1].el?arms[1].el:player).getWorldPosition(v);return v;}
function column(at,h){const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,24,1,true),new THREE.MeshBasicMaterial({color:C(1.4,1,2.6),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 m.position.copy(at);m.scale.set(.1,h,.1);m.position.y+=h/2;return addT(m);}
function unfuseCine(F,q){const w=P.weapon,col=F.col,parts=partsOf(F),surf=q.L+.15;
 // para onde jogar: à frente do jogador, ainda dentro do rio
 let f=new V3(Math.sin(P.facing),0,Math.cos(P.facing));{const fw=fwdFlat?fwdFlat():null;if(fw&&fw.lengthSq()>.1)f.copy(fw).setY(0).normalize();}
 let tgt=P.pos.clone().addScaledVector(f,7);{const r=W34.riverAt(tgt.x,tgt.z);if(!r||r.d>r.hw*.9)tgt=P.pos.clone().addScaledVector(f,2.5);}tgt.y=surf;
 const side=new V3(-f.z,0,f.x),start=P.pos.clone().add(new V3(0,1.6,0));
 const A=wClone(w,1.3);A.position.copy(start);A.visible=false;const hide=WEAP[w]&&WEAP[w].mesh;
 let col1=null,outs=[],applied=false;const apply=()=>{if(applied)return;applied=true;unfuse(F);};
 P.facing=Math.atan2(f.x,f.z);player.rotation.y=P.facing;P.headLook=tgt.clone();
 const shots=[
  // 1) ergue a arma
  {d:1.3,fov:52,on(){sfx('whoosh',.5);tone('sine',140,280,1.3,.08,AU.rev);cineSub&&cineSub('SHIMMER','O Shimmer aceita o que foi unido... e o desfaz.');},
   upd(dt,t,k){if(Math.random()<.6){const h=handPos();emit(h.x,h.y,h.z,rnd(-1,1),rnd(.5,2),rnd(-1,1),col,.3,.7,0,1);}},
   cam(k,t,O,L){L.copy(P.pos).add(tmpA.set(0,1.6,0));O.copy(P.pos).addScaledVector(f,3.4).addScaledVector(side,1.6);O.y=Math.max(P.pos.y+1.2,surf+.8);}},
  // 2) lança no rio (arco girando com rastro prismático)
  {d:1.3,fov:k=>52+k*6,on(){if(hide)hide.visible=false;A.visible=true;sfx('heavy');sfx('whoosh',1);},
   upd(dt,t,k){const e=k,p=tmpA.copy(start).lerp(tgt,e);p.y=lerp(start.y,surf,e)+Math.sin(e*Math.PI)*4.5;A.position.copy(p);A.rotation.x+=dt*16;A.rotation.y+=dt*4;
    for(let j=0;j<3;j++)emit(p.x,p.y,p.z,rnd(-.6,.6),rnd(-.3,.6),rnd(-.6,.6),pc(),.32,.6,0,1.5);if(hide)hide.visible=false;},
   cam(k,t,O,L){L.copy(A.position);O.copy(P.pos).addScaledVector(f,-4.5).addScaledVector(side,2.4);O.y=Math.max(P.pos.y+2.6,surf+1);}},
  // 3) mergulho: anéis na superfície, a arma afunda e se desfaz em luz
  {d:1.9,ts:.6,fov:44,on(){flash(.35,.4);sfx('rift',.9);sfx('chime');burst(tgt.clone().setY(surf+.3),PALC[0],60,8,.8,.9);ringFx(tgt.clone().setY(surf+.1),PALC[1],9,1.2,false);col1=column(tgt.clone().setY(surf),40);},
   upd(dt,t,k){A.position.set(tgt.x,surf-ease(k)*2.2,tgt.z);A.rotation.y+=dt*6;A.scale.setScalar(Math.max(.01,1.3*(1-ease(k))));
    if(Math.random()<.18)ringFx(tgt.clone().setY(surf+.1),pc(),5+k*8,.9,false);
    for(let j=0;j<4;j++){const a=rnd(0,6.283),r=rnd(0,2.2);emit(tgt.x+Math.cos(a)*r,surf+.2,tgt.z+Math.sin(a)*r,0,rnd(2,7),0,pc(),.3,1,-1,.6);}
    col1.material.opacity=.5*ease(k);col1.scale.x=col1.scale.z=.2+k*1.6;if(hide)hide.visible=false;},
   cam(k,t,O,L){L.set(tgt.x,surf+.2-k*.4,tgt.z);const a=Math.atan2(-f.z,-f.x)+k*.7;O.set(tgt.x+Math.cos(a)*6.5,surf+3.4-k*1.2,tgt.z+Math.sin(a)*6.5);}},
  // 4) erupção: o Shimmer devolve as armas de origem
  {d:2.4,ts:.55,fov:k=>40+k*10,on(){A.visible=false;apply();flash(.9,.7);shake=1;sfx('boom',.8);sfx('stinger');sfx('portal');
    const c=tgt.clone().setY(surf+1);burst(c,PALC[1],120,18,1.1,1.2);burst(c,PALC[0],80,24,.8,.9);window.flare23&&flare23(c,col,26,.5);ringFx(c,PALC[3],22,1,false);
    outs=parts.map((i,j)=>{const g=wClone(i,.1);g.position.set(tgt.x,surf-1,tgt.z);g.userData.a=j/parts.length*6.283;return g;});},
   upd(dt,t,k){const e=ease(Math.min(1,k*1.6)),n=outs.length;outs.forEach((g,j)=>{const a=g.userData.a+t*2.2,R=2.4*e;g.position.set(tgt.x+Math.cos(a)*R,surf+.4+e*2.6+Math.sin(t*3+j)*.15,tgt.z+Math.sin(a)*R);
     g.scale.setScalar(.1+e*1.25);g.rotation.y+=dt*(7-k*4);if(Math.random()<.5)emit(g.position.x,g.position.y,g.position.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),WEAP[parts[j]].col||pc(),.35,.6,0,2);});
    col1.material.opacity=.5*(1-k);for(let j=0;j<3;j++){const a=rnd(0,6.283);emit(tgt.x+Math.cos(a)*3,surf+.2,tgt.z+Math.sin(a)*3,0,rnd(4,12),0,pc(),.35,1.1,-2,.5);}},
   cam(k,t,O,L){L.set(tgt.x,surf+2.2,tgt.z);const a=Math.atan2(-f.z,-f.x)+.7+k*.8,R=7.5+k;O.set(tgt.x+Math.cos(a)*R,surf+1.2+k*1.4,tgt.z+Math.sin(a)*R);}},
  // 5) voltam para a mão
  {d:1.5,fov:55,on(){cineSub&&cineSub(null);cineCard('DESFUSÃO',F.name.split(' — ')[0],'devolvida pelo '+(q.lake?'Lago':'Rio')+' de Shimmer');sfx('chime');},
   upd(dt,t,k){const h=handPos(),e=ease(k);outs.forEach((g,j)=>{if(!g.userData.p0)g.userData.p0=g.position.clone();g.position.lerpVectors(g.userData.p0,h,e);g.scale.setScalar(1.35-e*.9);g.rotation.y+=dt*5;if(k>.92)g.visible=false;
     if(Math.random()<.5)emit(g.position.x,g.position.y,g.position.z,0,0,0,pc(),.25,.4,0,1);});},
   cam(k,t,O,L){L.copy(P.pos).add(tmpA.set(0,1.5,0));O.copy(P.pos).addScaledVector(f,3.8).addScaledVector(side,-2);O.y=Math.max(P.pos.y+2,surf+1);}}];
 DF.busy=true;
 playCine({skip:true,bars:true,clear:false,blendIn:.4,blendOut:.5,shots,onEnd(){apply();cleanup();cineCard(null);cineSub&&cineSub(null);P.headLook=null;DF.busy=false;}});}
function tryUnfuse(){if(DF.busy||CN.on||P.dead||G.boss&&G.boss.active)return false;const F=fusedOf(P.weapon);if(!F)return false;const q=inShimmer();if(!q)return false;
 if(DF.armT<=0){DF.armT=3;toast('LANÇAR NO SHIMMER?<small>'+F.name.split(' — ')[0]+' será desfeita em '+partsOf(F).map(i=>WEAP[i].name.split(' — ')[0]).join(' + ')+' · aperte [E] de novo</small>',3);sfx('tick');return true;}
 DF.armT=0;try{unfuseCine(F,q);}catch(e){console.warn('desfusão 37:',e);cleanup();DF.busy=false;unfuse(F);}return true;}
addEventListener('keydown',e=>{if(e.code!=='KeyE'||e.repeat||!started||paused||voidMode)return;if(nearSpring())return;if(tryUnfuse()){e.stopImmediatePropagation();e.preventDefault();}},true);
U_TICKS.push(function w37Tick(dt){if(DF.armT>0)DF.armT-=dt;DF.hintT-=dt;
 if(DF.hintT<=0&&!DF.busy&&!(G.boss&&G.boss.active)&&fusedOf(P.weapon)&&!nearSpring()){const q=inShimmer();if(q){DF.hintT=40;const w=q.lake?'LAGO':'RIO';toast(w+' DE SHIMMER<small>[E] lançar a arma fundida no '+w.toLowerCase()+' e desfazer a fusão</small>',3.5);}}});

window.W37={HILLS,ROCKS,hillsAt,unfuse:()=>{const F=fusedOf(P.weapon);if(F){const q=inShimmer()||{L:P.pos.y-.15};unfuseCine(F,q);}},tryUnfuse};
}
