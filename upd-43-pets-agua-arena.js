'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 43 — pets que esticam, nada flutuando sobre a água, nascentes e pé das cachoeiras, arena
//  · PETS: os modelos .glb dos pets (upd-32) eram peças rígidas soltas (tronco, cabeça, braços, pernas…) girando
//    cada uma no seu pivô; nas juntas a malha abria e aparecia o "corte". Agora cada pet é UMA malha com skinning:
//    cada peça vira um osso e os vértices perto da junta (ombro, quadril, pescoço) são divididos entre os dois ossos,
//    então a pele estica em vez de rachar. Os pesos dependem só da posição, por isso os vértices duplicados da costura
//    andam juntos e a malha fica fechada. As animações dos pets continuam as mesmas (mexem os mesmos pivôs).
//  · ÁGUA: árvores, cristais, flores, pedras e grama que tinham ficado no ar depois que os rios, lagos, poças e
//    nascentes cavaram o chão (upd-22/34) somem; os Cristais de Shimmer da margem que caíram no rio vão para a
//    margem seca mais perto; as árvores dentro d'água saem da colisão (TREES).
//  · NASCENTES: o clarão branco (sprite 26 m + coluna) virou um brilho suave e uma coluna de luz fraca que some
//    subindo, com fiapos girando.
//  · PÉ DAS CACHOEIRAS: poço de mergulho de verdade: a água borbulha branca onde a lâmina bate, a espuma se espalha
//    para fora desacelerando (v ∝ 1/r, como água que se espalha), ondas saindo da linha de impacto, e uma saia de
//    água branca subindo e caindo em volta do impacto. O clarão da névoa (sprite 30 m) e a névoa aditiva que
//    estourava em branco foram reduzidos.
//  · ARENA: estandartes de tecido com o selo dourado ondulando nos 8 pilares, braseiros com fogo entre os pilares,
//    anel de pedras rúnicas orbitando a arena e um selo rúnico girando no centro do piso (some durante as lutas).
//  Debug: window.U43.
// =====================================================================
{
const U43={};window.U43=U43;
const R43=mulberry32(20261211),rr=(a,b)=>a+R43()*(b-a);
const T43={value:0},US43={value:innerHeight*.5};addEventListener('resize',()=>{US43.value=innerHeight*.5;});
const GLN=`float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=n1(p)*a;p=mat2(.8,.6,-.6,.8)*p*2.03+vec2(17.3,9.1);a*=.5;}return s;}`;

// =====================================================================
//  1) PETS COM SKINNING
// =====================================================================
const oldPetGlb=petGlb;U43.oldPetGlb=oldPetGlb;
const PET43_CFG={blend:.065,joint:.24};
petGlb=function(M,h,y0,tint,ov){try{return petSkin(M,h,y0,tint,ov);}catch(e){console.warn('pet 43:',e);return oldPetGlb(M,h,y0,tint,ov);}};
function petSkin(M,h,y0,tint,ov){const root=new THREE.Group(),S={};root.scale.setScalar(h);root.position.y=y0;
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.45,roughness:.45,flatShading:true,transparent:true,emissive:tint,emissiveIntensity:.35});mat.skinning=true;PET.mats.push(mat);
 const NP=M.parts.length;let NV=0,NI=0;const dec=M.parts.map(pt=>{const q=new Int16Array(pb64(pt.p).buffer),ib=pb64(pt.i),ix=pt.big?new Uint32Array(ib.buffer):new Uint16Array(ib.buffer),c=pb64(pt.c);NV+=pt.n;NI+=ix.length;return {q,ix,c,n:pt.n};});
 const pos=new Float32Array(NV*3),col=new Uint8Array(NV*3),own=new Uint8Array(NV),idx=new Uint32Array(NI);let vo=0,io=0;
 dec.forEach((d,k)=>{for(let i=0;i<d.n*3;i++)pos[vo*3+i]=d.q[i]/20000;col.set(d.c.subarray(0,d.n*3),vo*3);own.fill(k,vo,vo+d.n);for(let i=0;i<d.ix.length;i++)idx[io+i]=d.ix[i]+vo;vo+=d.n;io+=d.ix.length;});
 // ossos: um por peça, no pivô dela (os mesmos pivôs que as animações do upd-32 giram)
 const PV=M.parts.map(pt=>(ov&&ov[pt.name])||pt.pv),isBody=M.parts.map(pt=>/^(torso|body|corpo)$/i.test(pt.name));
 const bones=M.parts.map((pt,k)=>{const b=new THREE.Bone();b.position.set(PV[k][0],PV[k][1],PV[k][2]);b.userData.p0=b.position.clone();b.name=pt.name;
  const tag=new THREE.Object3D();tag.material=mat;b.add(tag);root.add(b);S[pt.name]=b;return b;});
 // tamanho do modelo → raio da mistura na junta
 let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let v=0;v<NV;v++)for(let a=0;a<3;a++){const x=pos[v*3+a];if(x<mn[a])mn[a]=x;if(x>mx[a])mx[a]=x;}
 const H=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])||1,R=H*PET43_CFG.blend,RP=H*PET43_CFG.joint,cs=R;
 const grid=new Map(),key=(x,y,z)=>x+','+y+','+z;
 for(let v=0;v<NV;v++){const k=key(Math.floor(pos[v*3]/cs),Math.floor(pos[v*3+1]/cs),Math.floor(pos[v*3+2]/cs));let l=grid.get(k);if(!l){l=[];grid.set(k,l);}l.push(v);}
 const jointOf=(a,b)=>isBody[a]?PV[b]:isBody[b]?PV[a]:null;
 const si=new Uint16Array(NV*4),sw=new Float32Array(NV*4),w=new Float32Array(NP);
 for(let v=0;v<NV;v++){w.fill(0);const a=own[v],x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],gx=Math.floor(x/cs),gy=Math.floor(y/cs),gz=Math.floor(z/cs);w[a]=1;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const l=grid.get(key(gx+i,gy+j,gz+k));if(!l)continue;
   for(const u of l){const b=own[u];if(b===a)continue;const d=Math.hypot(pos[u*3]-x,pos[u*3+1]-y,pos[u*3+2]-z);if(d>=R)continue;
    // só mistura em volta da junta de verdade (pivô da peça filha); braço encostado no quadril não puxa o quadril
    const jp=jointOf(a,b);if(jp){if(Math.hypot(x-jp[0],y-jp[1],z-jp[2])>RP)continue;}else{const pa=PV[a],pb=PV[b];if(Math.min(Math.hypot(x-pa[0],y-pa[1],z-pa[2]),Math.hypot(x-pb[0],y-pb[1],z-pb[2]))>RP)continue;}
    const f=(1-d/R)*(1-d/R);if(f>w[b])w[b]=f;}}
  const top=[];for(let b=0;b<NP;b++)if(w[b]>.01)top.push(b);top.sort((p,q)=>w[q]-w[p]);top.length=Math.min(4,top.length);let s=0;for(const b of top)s+=w[b];
  top.forEach((b,k)=>{si[v*4+k]=b;sw[v*4+k]=w[b]/s;});}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3,true));
 geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeVertexNormals();
 const sm=new THREE.SkinnedMesh(geo,mat);sm.frustumCulled=false;sm.castShadow=true;const hold=new THREE.Group();hold.add(sm);root.add(hold);
 root.updateMatrixWorld(true);sm.bind(new THREE.Skeleton(bones));
 return {root,S,mesh:sm};}
// o pet que já estiver na tela é refeito com a malha nova
{const i=PET.i;if(typeof petSpawn==='function'&&i>=0)try{petSpawn(i);}catch(e){}}

// =====================================================================
//  2) NADA FLUTUANDO SOBRE A ÁGUA
// =====================================================================
function waterAt(x,z){const W34=window.W34,W22=window.W22;
 if(W34){const q=W34.riverAt(x,z);if(q&&q.d<q.hw+1.2)return {k:'rio',y:q.L};
  for(const F of W34.FALLS)if(Math.hypot(x-F.x,z-F.z)<9.6)return {k:'poco',y:F.bot};
  for(const S of W34.SPRINGS)if(Math.hypot(x-S.x,z-S.z)<8)return {k:'poco',y:S.y};}
 if(W22)for(const K of W22.LAKES)if(Math.hypot(x-K.x,z-K.z)<K.R+1)return {k:'lago',y:K.L!==undefined?K.L:null};
 return null;}
U43.waterAt=waterAt;
const DRY={hid:0,meshes:0,trees:0,crys:0};U43.dry=DRY;
const onIsle=(x,y,z,gh)=>typeof ISLANDS!=='undefined'&&y>gh+5&&ISLANDS.some(I=>Math.hypot(x-I.x,z-I.z)<I.r+12);
function dryOut(){const m=new THREE.Matrix4(),p=new V3(),Z=new THREE.Matrix4().makeScale(0,0,0);XWORLD.updateMatrixWorld(true);scene.updateMatrixWorld(true);
 const decal=g=>g&&(g.type==='PlaneGeometry'||g.type==='CircleGeometry'||g.type==='RingGeometry');
 scene.traverse(o=>{if(!o.isInstancedMesh||decal(o.geometry)||o.userData.u43skip)return;let ch=0;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);if(m.elements[0]===0&&m.elements[5]===0&&m.elements[10]===0)continue;p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld);if(p.y<-60)continue;
   const w=waterAt(p.x,p.z);if(!w)continue;const gh=groundH(p.x,p.z);if(p.y>gh+25||onIsle(p.x,p.y,p.z,gh))continue;   // ilhas e o céu flutuam de propósito
   if(p.y>gh+.4||(w.k==='poco'&&Math.abs(p.y-gh)<4)){o.setMatrixAt(i,Z);ch++;}}
  if(ch){o.instanceMatrix.needsUpdate=true;DRY.hid+=ch;DRY.meshes++;}});
 // colisão das árvores
 for(let i=TREES.length-1;i>=0;i--){const t=TREES[i];const w=waterAt(t.x,t.z);if(w&&(t.y>groundH(t.x,t.z)+.4||w.k==='poco')){TREES.splice(i,1);DRY.trees++;}}
 // Cristais de Shimmer da margem (upd-34): vão para o seco mais perto
 const W34=window.W34;if(W34&&W34.CRYS)for(const c of W34.CRYS){const g=c.g;if(!waterAt(g.position.x,g.position.z))continue;let best=null;
  for(let r=2;r<=14&&!best;r+=1.5)for(let k=0;k<16;k++){const a=k/16*6.283,x=g.position.x+Math.cos(a)*r,z=g.position.z+Math.sin(a)*r;if(!waterAt(x,z)&&Math.abs(groundH(x,z)-groundH(g.position.x,g.position.z))<6){best=[x,z];break;}}
  if(best){const y=groundH(best[0],best[1]);g.position.set(best[0],y-.2,best[1]);c.p.set(best[0],y+1.4,best[1]);}else{g.visible=false;c.cd=1e9;}DRY.crys++;}
 // cristais soltos (malha comum) que ficaram no ar
 XWORLD.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.geometry!==crystalGeo||!o.visible)return;o.getWorldPosition(p);const w=waterAt(p.x,p.z);if(w&&p.y>groundH(p.x,p.z)+.6){o.visible=false;DRY.hid++;}});}
// roda depois de tudo carregar (o upd-42 e a grama também espalham coisas) e de novo quando a grama é refeita
setTimeout(()=>{try{dryOut();}catch(e){console.warn('u43 água:',e);}},0);
if(typeof rebuildGrass==='function'){const rg=rebuildGrass;rebuildGrass=function(){const r=rg.apply(this,arguments);try{dryOut();}catch(e){}return r;};}

// =====================================================================
//  3) NASCENTES: luz suave
// =====================================================================
const beamMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:T43},
 vertexShader:`varying vec2 vUv;varying float vE;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vE=abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform float uT;varying vec2 vUv;varying float vE;${GLN}
 void main(){float t=mod(uT,600.),y=vUv.y,a=vUv.x*6.2832;
  float wisp=fb(vec2(vUv.x*8.+y*3.-t*.25,y*5.-t*.6));
  float k=pow(1.-y,2.2)*smoothstep(0.,.04,y);
  vec3 c=mix(vec3(.55,.25,.9),vec3(.25,.75,1.),wisp)*(.35+wisp*.9);
  gl_FragColor=vec4(c*k*.32*pow(vE,1.6),1.);}`});
U43.springs=0;
if(window.W34)for(const S of W34.SPRINGS){const col=S.col,g=col&&col.parent;if(!g)continue;
 col.geometry=new THREE.CylinderGeometry(2.2,4.2,26,28,1,true);col.position.y=13;col.material=beamMat;
 g.children.forEach(c=>{if(c.isSprite&&c.scale.x>20){c.scale.setScalar(9);c.material.color.multiplyScalar(.45);c.position.y=1.6;}});U43.springs++;}

// =====================================================================
//  4) PÉ DAS CACHOEIRAS: poço de mergulho, saia de água branca, menos clarão
// =====================================================================
const FOG43=(typeof grassMat!=='undefined'&&grassMat.uniforms&&grassMat.uniforms.fogColor)?grassMat.uniforms:{fogColor:{value:new THREE.Color(0x1a0b2e)},fogDensity:{value:.002}};
const plungeMat=o=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,extensions:{derivatives:true},
 uniforms:{uT:T43,uR:{value:o.R},uTg:{value:new THREE.Vector2(o.tx,o.tz)},uHL:{value:o.hl},fogColor:FOG43.fogColor,fogDensity:FOG43.fogDensity},
 vertexShader:`uniform float uT;varying vec2 vL;varying vec3 vW;
 void main(){vL=position.xz;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float uT,uR,uHL;uniform vec2 uTg;uniform vec3 fogColor;uniform float fogDensity;varying vec2 vL;varying vec3 vW;${GLN}
 // distância até a linha onde a lâmina bate (um segmento ao longo da largura da cachoeira)
 void seg(vec2 p,out vec2 c,out float d){float s=clamp(dot(p,uTg),-uHL,uHL);c=uTg*s;d=length(p-c);}
 float foamAt(vec2 c,vec2 dir,float d,float ph,vec2 off){float K=6.5;float r0=sqrt(max(d*d-K*ph,0.));vec2 q=c+dir*r0+off;   // de onde veio essa água (v ∝ 1/r)
  return fb(q*.9)*.6+n1(q*2.7)*.4;}
 void main(){float t=mod(uT,600.);vec2 c;float d;seg(vL,c,d);vec2 dir=(vL-c)/max(d,.001);float r=length(vL);
  float per=1.4,t1=fract(t/per),t2=fract(t/per+.5),w1=1.-abs(2.*t1-1.);
  float f=foamAt(c,dir,d,t1*per,vec2(0.,floor(t/per)*3.1))*w1+foamAt(c,dir,d,t2*per,vec2(5.3,floor(t/per+.5)*3.1))*(1.-w1);
  // ondas saindo da linha de impacto + borbulho
  float wav=sin(d*2.6-t*7.)*exp(-d*.28);
  float boil=fb(vL*1.7+vec2(t*1.9,-t*1.3))*fb(vL*3.1-vec2(t*2.4,t*.7));
  float e=.25;vec2 gr=vec2(fb((vL+vec2(e,0.))*1.2+t*.4)-fb(vL*1.2+t*.4),fb((vL+vec2(0.,e))*1.2+t*.4)-fb(vL*1.2+t*.4))/e;
  vec3 N=normalize(vec3(-gr.x*.5-dir.x*cos(d*2.6-t*7.)*exp(-d*.28)*.9,1.,-gr.y*.5-dir.y*cos(d*2.6-t*7.)*exp(-d*.28)*.9));
  vec3 V=normalize(cameraPosition-vW);float F=.04+.96*pow(1.-max(dot(N,V),0.),5.);
  vec3 R=reflect(-V,N);vec3 sky=mix(vec3(.35,.16,.55),vec3(.85,.55,1.),smoothstep(0.,.6,R.y));
  vec3 deep=mix(vec3(.16,.05,.3),vec3(.35,.12,.5),boil);
  vec3 col=mix(deep,sky,F);
  col+=vec3(.6,.9,1.)*pow(max(dot(R,normalize(vec3(.3,.8,.2))),0.),60.)*.8;
  // espuma: branca onde bate, rendas que se abrem e somem para fora
  float white=smoothstep(2.6,0.,d)*(.65+.35*boil)+smoothstep(4.5,1.,d)*smoothstep(.45,.75,boil)*.8;
  float lace=smoothstep(.5,.72,f)*exp(-d*.16)*(.9-.3*smoothstep(.0,1.,d/uR));
  lace+=smoothstep(.62,.8,f+wav*.12)*exp(-d*.3)*.5;
  float foam=clamp(white+lace,0.,1.);
  vec3 foamC=vec3(.8,.72,.88)*(.7+.22*fb(vL*4.+t));
  col=mix(col,foamC,foam);
  float a=clamp(.72+F*.25+foam*.35,0.,1.)*smoothstep(uR,uR*.8,r);
  col=mix(col,fogColor,1.-exp(-fogDensity*fogDensity*dot(vW-cameraPosition,vW-cameraPosition)));
  gl_FragColor=vec4(col,a);}`});
// saia de água branca que sobe e cai em volta do impacto (estádio em volta do segmento)
const skirtMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:T43,fogColor:FOG43.fogColor,fogDensity:FOG43.fogDensity},
 vertexShader:`uniform float uT;attribute float aS;varying vec2 vUv;varying vec3 vW;varying float vS;
 void main(){vUv=uv;vS=aS;vec3 p=position;float h=uv.y;p.y+=sin(uv.x*40.+uT*6.+aS*10.)*.12*h;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float uT;uniform vec3 fogColor;uniform float fogDensity;varying vec2 vUv;varying vec3 vW;varying float vS;${GLN}
 void main(){float t=mod(uT,600.),h=vUv.y,x=vUv.x*(30.+vS*20.);
  float n=fb(vec2(x,h*3.-t*(1.6+vS)))*.65+n1(vec2(x*2.3,h*7.-t*3.))*.35;
  float top=mix(.55,1.,fb(vec2(x*.4,t*.5+vS*7.)));
  float a=smoothstep(.35,.6,n+.45*(1.-h/top))*smoothstep(top,top*.55,h)*smoothstep(0.,.08,h);
  vec3 c=vec3(.78,.7,.86)*(.62+.3*n);
  c=mix(c,fogColor,1.-exp(-fogDensity*fogDensity*dot(vW-cameraPosition,vW-cameraPosition)));
  gl_FragColor=vec4(c,a*(.6-vS*.2));}`});
function skirt(x,y,z,tx,tz,hl,off,hgt,s){const N=96,pos=[],uv=[],as=[],idx=[],nx=-tz,nz=tx,per=4*hl+2*Math.PI*off;
 const P=u=>{let L=u*per;if(L<2*hl)return [tx*(-hl+L)+nx*off,tz*(-hl+L)+nz*off,nx,nz];L-=2*hl;if(L<Math.PI*off){const a=L/off,dx=Math.cos(a)*nx+Math.sin(a)*tx,dz=Math.cos(a)*nz+Math.sin(a)*tz;return [tx*hl+dx*off,tz*hl+dz*off,dx,dz];}
  L-=Math.PI*off;if(L<2*hl)return [tx*(hl-L)-nx*off,tz*(hl-L)-nz*off,-nx,-nz];L-=2*hl;const a=L/off,dx=-Math.cos(a)*nx-Math.sin(a)*tx,dz=-Math.cos(a)*nz-Math.sin(a)*tz;return [-tx*hl+dx*off,-tz*hl+dz*off,dx,dz];};
 for(let i=0;i<=N;i++){const [px,pz,dx,dz]=P(i/N%1);for(let j=0;j<=6;j++){const v=j/6,o=v*v*hgt*.55;pos.push(px+dx*o,v*hgt,pz+dz*o);uv.push(i/N,v);as.push(s);}}
 for(let i=0;i<N;i++)for(let j=0;j<6;j++){const a=i*7+j,b=a+7;idx.push(a,b,a+1,a+1,b,b+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aS',new THREE.Float32BufferAttribute(as,1));g.setIndex(idx);
 const m=new THREE.Mesh(g,skirtMat);m.position.set(x,y,z);m.renderOrder=3;XWORLD.add(m);return m;}
U43.falls=0;
if(window.W34&&window.U41&&!U41.off){
 for(const F of W34.FALLS){const I=F.I,a=Math.atan2(F.z-I.z,F.x-I.x),tx=-Math.sin(a),tz=Math.cos(a),hl=4.6;
  // o poço do upd-34/41 (anel de raio 9 no pé da queda) vira o poço de mergulho
  const P=U41.POOLS.find(q=>Math.hypot(q.m.position.x-F.x,q.m.position.z-F.z)<3);
  if(P){P.m.material=plungeMat({R:P.R,tx,tz,hl});P.m.position.y=Math.max(P.m.position.y,F.bot+.3);}
  skirt(F.x,F.bot+.25,F.z,tx,tz,hl,1.1,3.2,0);skirt(F.x,F.bot+.2,F.z,tx,tz,hl,2.3,1.7,1);
  // menos clarão: a névoa (30 m) e a beirada (14 m) do upd-34
  XWORLD.traverse(o=>{if(!o.isSprite)return;const dx=o.position.x-F.x,dz=o.position.z-F.z;
   if(Math.abs(o.scale.x-30)<.01&&Math.hypot(dx,dz)<2&&Math.abs(o.position.y-(F.bot+3))<1){o.scale.setScalar(10);o.material.color.multiplyScalar(.3);U43.spr=(U43.spr||0)+1;}
   else if(Math.abs(o.scale.x-14)<.01&&Math.abs(o.position.y-(F.top+1))<1.5&&Math.hypot(dx,dz)<30){o.scale.setScalar(6);o.material.color.multiplyScalar(.5);U43.spr2=(U43.spr2||0)+1;}});
  U43.falls++;}
 // névoa das partículas: era aditiva e forte, somava até virar uma bola branca
 const pm=U41.partMat;pm.fragmentShader=pm.fragmentShader.replace('vA*.22','vA*.075').replace('vec3(1.,.72,1.)*.9','vec3(.85,.7,1.)*.75');pm.needsUpdate=true;}

// =====================================================================
//  5) ARENA: estandartes, braseiros, anel de pedras rúnicas e selo no piso
// =====================================================================
const AR43={ban:[],fire:[],ring:null,seal:null};U43.AR=AR43;
{const PY=(typeof PYLONS!=='undefined'?PYLONS:[]);
 // estandartes: tecido roxo-escuro com borda e selo dourados, ondulando mais embaixo
 const banMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:T43},
  vertexShader:`uniform float uT;varying vec2 vUv;varying float vSh;
  void main(){vUv=uv;vec3 p=position;float k=1.-uv.y;float w=sin(uT*1.6+uv.y*4.+position.x*.7)*.35*k*k+sin(uT*2.7+uv.x*5.)*.08*k;p.z+=w;vSh=w;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float uT;varying vec2 vUv;varying float vSh;${GLN}
  void main(){vec2 u=vUv;vec3 cloth=mix(vec3(.07,.02,.12),vec3(.16,.05,.26),fb(u*vec2(6.,14.)));
   float bx=min(u.x,1.-u.x),by=min(1.-u.y,u.y-.0);
   float border=smoothstep(.1,.085,bx)+smoothstep(.06,.05,by);
   vec2 c=(u-vec2(.5,.58))*vec2(1.,1.9);float r=length(c),a=atan(c.y,c.x);
   float seal=smoothstep(.02,.0,abs(r-.3))+smoothstep(.015,.0,abs(r-.24))+smoothstep(.04,.0,abs(r-.12))*.8;
   seal+=step(r,.3)*step(.24,r)*step(.7,fract(a*12./6.2832));
   seal+=smoothstep(.02,.0,abs(c.y))*step(r,.11)+smoothstep(.02,.0,abs(c.x))*step(r,.2)*step(.12,r);
   seal+=step(r,.05);
   float pulse=.7+.3*sin(uT*1.8+u.y*3.);
   vec3 gold=vec3(2.2,1.5,.45)*pulse;
   vec3 col=cloth*(.75+vSh*.9)+gold*clamp(border+seal,0.,1.)*.75;
   // franja embaixo
   float fr=step(u.y,.04)*step(.5,fract(u.x*24.));if(u.y<.04&&fr<.5)discard;
   gl_FragColor=vec4(col,1.);}`});
 PY.forEach((cr,i)=>{const a=Math.atan2(cr.position.z,cr.position.x),R=Math.hypot(cr.position.x,cr.position.z)-1.85;
  const g=new THREE.PlaneGeometry(2.6,7.4,8,24);const m=new THREE.Mesh(g,banMat);m.position.set(Math.cos(a)*R,PLAT_Y+7.6,Math.sin(a)*R);m.lookAt(0,PLAT_Y+7.6,0);scene.add(m);
  const bg=new THREE.CylinderGeometry(.09,.09,3.2,6);bg.rotateZ(Math.PI/2);const bar=new THREE.Mesh(bg,new THREE.MeshStandardMaterial({color:0x3a2a10,metalness:.8,roughness:.3,emissive:0x6b4a10,emissiveIntensity:.6}));bar.quaternion.copy(m.quaternion);bar.position.copy(m.position);bar.position.y+=3.75;scene.add(bar);
  AR43.ban.push(m);});
 // braseiros entre os pilares: bacia de pedra escura com aro dourado e fogo (quads que olham para a câmera)
 const stone=new THREE.MeshStandardMaterial({color:0x1c1328,roughness:.6,metalness:.4,flatShading:true});
 const goldM=new THREE.MeshBasicMaterial({color:C(2.4,1.6,.45)});
 const fireMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:T43},
  vertexShader:`uniform float uT;attribute float aK;varying vec2 vUv;varying float vK;
  void main(){vUv=uv;vK=aK;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);vec2 c=(uv-vec2(.5,0.))*vec2(1.7,3.4)*(1.+aK*.25);mv.xy+=c*1.3;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uT;varying vec2 vUv;varying float vK;${GLN}
  void main(){float t=mod(uT,600.)+vK*13.;vec2 u=vUv;
   float n=fb(vec2(u.x*3.+vK*5.,u.y*2.6-t*2.2))*.7+n1(vec2(u.x*7.,u.y*5.-t*4.))*.3;
   float w=(1.-u.y)*.5;float sh=smoothstep(w,w*.35,abs(u.x-.5)+ (n-.5)*.25*u.y);
   float body=sh*smoothstep(1.,.15,u.y+n*.35)*smoothstep(0.,.06,u.y);
   vec3 c=mix(vec3(2.6,1.9,.6),vec3(2.4,.7,.15),smoothstep(.1,.5,u.y));c=mix(c,vec3(1.2,.25,1.4),smoothstep(.45,.85,u.y));
   float a=body*(.8+.2*n);gl_FragColor=vec4(c*a,a);}`});
 const fq=new THREE.BufferGeometry();fq.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0,0,0,0,0,0,0],3));fq.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));fq.setIndex([0,1,2,0,2,3]);
 const emb=[];
 // um par em cada entrada da arena (as 4 estradas), um de cada lado
 for(let k=0;k<8;k++){const a=(k>>1)*Math.PI/2+(k&1?.088:-.088),R=PLAT_R+6,x=Math.cos(a)*R,z=Math.sin(a)*R,y=getGround(x,z,PLAT_Y+6);
  const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
  g.add(mesh(new THREE.CylinderGeometry(.35,.6,2.2,8),stone,0,1.1,0));
  const bowl=mesh(new THREE.CylinderGeometry(1.15,.55,.8,10,1,true),stone,0,2.55,0);bowl.material=stone;g.add(bowl);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(1.15,.07,5,24),goldM);rim.rotation.x=Math.PI/2;rim.position.y=2.95;g.add(rim);
  g.add(mesh(new THREE.CylinderGeometry(1.05,1.05,.12,10),new THREE.MeshBasicMaterial({color:C(1.6,.5,.1)}),0,2.75,0));
  for(let j=0;j<3;j++){const fg=fq.clone();fg.setAttribute('aK',new THREE.Float32BufferAttribute(Array(4).fill(j+k*.37),1));const f=new THREE.Mesh(fg,fireMat);f.position.set(rr(-.25,.25),2.75,rr(-.25,.25));f.frustumCulled=false;g.add(f);AR43.fire.push(f);}
  const gl=glowSprite(C(1.8,.9,.3),7);gl.position.y=4;g.add(gl);
  for(let j=0;j<60;j++)emb.push([x,y+3,z]);
  TREES.push({x,y:y-.1,z,s:1.2,rot:0,u43:1});}
 // brasas subindo dos braseiros
 {const n=emb.length,pos=new Float32Array(n*3),at=new Float32Array(n*4);emb.forEach((p,i)=>{pos.set(p,i*3);at.set([R43()*6.283,R43(),rr(.3,.7),R43()],i*4);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(at,4));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:T43,uS:US43},
   vertexShader:`uniform float uT,uS;attribute vec4 aS;varying float vA;
   void main(){float f=fract(uT*aS.z+aS.w);vec3 p=position+vec3(sin(aS.x+uT*1.3+f*4.)*.5*f,f*7.,cos(aS.x+uT*1.1+f*3.)*.5*f);vA=(1.-f)*smoothstep(0.,.1,f);
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(.16*uS/max(-mv.z,.1),6.);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=max(0.,1.-d*2.)*vA;if(a<.01)discard;gl_FragColor=vec4(vec3(2.6,1.3,.35)*a,a);}`});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;scene.add(pts);}
 // anel de pedras rúnicas orbitando a arena
 {const ring=new THREE.Group();scene.add(ring);AR43.ring=ring;const N=36;
  const rock=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0x2b2140,roughness:.85,flatShading:true,emissive:0x12081f,emissiveIntensity:1}),N);
  const rune=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.5,.06),new THREE.MeshBasicMaterial({color:C(2.4,1.6,.45)}),N);
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new V3(),p=new V3();
  for(let i=0;i<N;i++){const a=i/N*6.283+rr(-.05,.05),r=rr(112,124),y=PLAT_Y+rr(14,26),sc=rr(1.2,2.6);
   q.setFromEuler(e.set(rr(0,3),rr(0,3),rr(0,3)));m.compose(p.set(Math.cos(a)*r,y,Math.sin(a)*r),q,s.set(sc,sc*rr(.6,.9),sc));rock.setMatrixAt(i,m);
   q.setFromEuler(e.set(0,-a+Math.PI/2,0));m.compose(p.set(Math.cos(a)*(r-sc*.95),y,Math.sin(a)*(r-sc*.95)),q,s.set(sc*.8,sc*.8,1));rune.setMatrixAt(i,m);}
  rock.userData.u43skip=rune.userData.u43skip=1;ring.add(rock,rune);}
 // selo rúnico girando no centro do piso
 {const tex=canvasTex(512,512,(g,w)=>{const c=w/2;g.clearRect(0,0,w,w);g.strokeStyle='rgba(255,215,130,1)';g.shadowColor='#fbbf24';g.shadowBlur=10;
   g.lineWidth=4;[240,222,150,132].forEach(r=>{g.beginPath();g.arc(c,c,r,0,6.283);g.stroke();});const RR=mulberry32(4343);g.lineWidth=3;
   for(let k=0;k<32;k++){const a=k/32*6.283,cx=c+Math.cos(a)*186,cy=c+Math.sin(a)*186;g.save();g.translate(cx,cy);g.rotate(a+Math.PI/2);g.beginPath();for(let s=0;s<3;s++){g.moveTo((RR()-.5)*22,(RR()-.5)*26);g.lineTo((RR()-.5)*22,(RR()-.5)*26);}g.stroke();g.restore();}
   g.beginPath();for(let k=0;k<8;k++){const a=k/8*6.283;g.moveTo(c+Math.cos(a)*132,c+Math.sin(a)*132);g.lineTo(c+Math.cos(a+2.356)*132,c+Math.sin(a+2.356)*132);}g.stroke();});
  const m=new THREE.Mesh(new THREE.CircleGeometry(30,64),new THREE.MeshBasicMaterial({map:tex,color:C(1.3,.9,.4),transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
  m.rotation.x=-Math.PI/2;m.position.y=getGround(40,0,PLAT_Y+6)+.08;m.renderOrder=1;scene.add(m);AR43.seal=m;}}

// =====================================================================
//  6) TIQUE (também nas cutscenes)
// =====================================================================
{const rv=renderViews;renderViews=function(){const t=clock.elapsedTime,dt=Math.min(.1,Math.max(0,t-(U43.lt||t)));U43.lt=t;T43.value=t%600;
 if(AR43.ring)AR43.ring.rotation.y+=dt*.02;
 if(AR43.seal){const fight=typeof isBossFightActive==='function'&&isBossFightActive(),m=AR43.seal.material,want=fight?0:.55;m.opacity+=(want-m.opacity)*Math.min(1,dt*1.5);AR43.seal.visible=m.opacity>.01;AR43.seal.rotation.z+=dt*.05;}
 return rv.apply(this,arguments);};}
}
