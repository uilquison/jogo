'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 15 — ARENA PRINCIPAL (Rodada 2): piso rúnico em 3 zonas, Olho Cósmico pulsante,
//  8 veios até os pilares, rachaduras/juntas/desgaste, moldura octogonal esculpida e pilares aprimorados.
//  Só visual: raio, formato octogonal e colisão (platGround / TILES) continuam iguais.
// =====================================================================
{
const AR={uAT:{value:0},uAB:{value:0}};   // tempo · intensidade de luta contra boss (0 calmo → 1 boss ativo)
const A0=Math.PI/8,SEC=Math.PI/4;          // ângulos dos vértices do octógono = posições dos 8 pilares

// ---------- 1) piso: pintado no shader dos blocos (quebra junto com eles) ----------
tileMat.onBeforeCompile=sh=>{sh.uniforms.uAT=AR.uAT;sh.uniforms.uAB=AR.uAB;
 sh.vertexShader='varying vec3 vAW;varying float vAN;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 aWP=vec4(transformed,1.);
#ifdef USE_INSTANCING
 aWP=instanceMatrix*aWP;
#endif
 vAW=(modelMatrix*aWP).xyz;vAN=normal.y;`);
 sh.fragmentShader=`uniform float uAT,uAB;varying vec3 vAW;varying float vAN;
float arH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float arN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(arH(i),arH(i+vec2(1.,0.)),f.x),mix(arH(i+vec2(0.,1.)),arH(i+vec2(1.,1.)),f.x),f.y);}
`+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float arTop=step(.5,vAN);vec2 axz=vAW.xz;float arR=length(axz);
 float z1=smoothstep(15.,17.,arR),z2=smoothstep(51.,53.,arR);
 vec3 zc=mix(mix(vec3(.26,.2,.36),vec3(.74,.46,1.),z1),vec3(.38,.3,.5),z2);     // núcleo obsidiana · anel de combate roxo · anel de borda obsidiana
 vec2 jg=abs(fract(axz/3.)-.5);float jt=smoothstep(.465,.5,max(jg.x,jg.y));      // juntas das placas
 float wr=arN(axz*.12)*.6+arN(axz*.5)*.4;                                         // desgaste
 float arCk=smoothstep(.03,0.,abs(arN(axz*.18+7.)-.5))*step(.45,arN(axz*.05+3.)); // rachaduras
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*zc*(1.-.4*jt)*(.78+.38*wr)*(1.-.65*arCk),arTop);`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance*=mix(1.,.42,arTop);                                         // menos repetição das runas de cada bloco
 float arAng=atan(axz.y,axz.x),arK=floor((arAng-${A0.toFixed(6)})/${SEC.toFixed(6)}+.5),arDa=arAng-(arK*${SEC.toFixed(6)}+${A0.toFixed(6)});
 float arD=abs(sin(arDa))*arR,arOn=step(16.5,arR);
 float vein=smoothstep(.45,.1,arD)*arOn*step(.18,fract(arR/2.4)),vglow=smoothstep(1.6,0.,arD)*arOn*.32;
 float vp=.55+.45*sin(arR*.25-uAT*(2.+3.*uAB));
 vec3 vc=mix(vec3(2.4,1.6,.45),vec3(1.4,.5,2.6),step(.5,fract(arR/9.6)));          // dourado/violeta alternados
 totalEmissiveRadiance+=arTop*vc*(vein+vglow)*vp*(1.+uAB*.8);
 float rc=smoothstep(.35,0.,abs(arR-16.))+smoothstep(.25,0.,abs(arR-52.))*.6;      // círculo rúnico e divisa das zonas
 totalEmissiveRadiance+=arTop*vec3(2.2,1.5,.5)*rc*(.7+.3*sin(uAT*1.5)+uAB*.9);
 totalEmissiveRadiance+=arTop*vec3(.5,.15,.9)*arCk*.55;`);};
tileMat.customProgramCacheKey=()=>'arTile15';tileMat.needsUpdate=true;

// ---------- 2) Olho Cósmico: redesenhado em ouro metálico de alto contraste ----------
{const R=(g,c,r,lw,col,st)=>{g.lineWidth=lw+6;g.strokeStyle='#120804';g.beginPath();g.arc(c,c,r,0,6.283);g.stroke();g.lineWidth=lw;g.strokeStyle=col;g.beginPath();g.arc(c,c,r,0,6.283);g.stroke();};
 const tex=canvasTex(1024,1024,(g,w)=>{const c=w/2,gold=g.createLinearGradient(0,0,w,w);[['0','#fff6d0'],['.25','#f5c04a'],['.5','#9c6a12'],['.72','#ffe08a'],['1','#b07818']].forEach(([o,cl])=>gold.addColorStop(+o,cl));
  const rd=g.createRadialGradient(c,c,0,c,c,490);rd.addColorStop(0,'rgba(10,4,18,.75)');rd.addColorStop(.85,'rgba(14,6,24,.55)');rd.addColorStop(1,'rgba(14,6,24,0)');g.fillStyle=rd;g.fillRect(0,0,w,w);
  g.lineCap='round';g.lineJoin='round';R(g,c,470,14,gold);R(g,c,428,6,gold);R(g,c,300,4,gold);
  // runas entre os anéis
  let s=7;const rn=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  for(let k=0;k<32;k++){const a=k/32*6.283+.098,x=c+Math.cos(a)*449,y=c+Math.sin(a)*449;g.save();g.translate(x,y);g.rotate(a+Math.PI/2);
   for(const [lw,col] of [[7,'#120804'],[3,gold]]){g.lineWidth=lw;g.strokeStyle=col;g.beginPath();g.moveTo(-7,-9);g.lineTo(-7,9);const m=rn();if(m<.33){g.moveTo(-7,0);g.lineTo(7,-9);g.moveTo(-7,0);g.lineTo(7,9);}else if(m<.66){g.moveTo(-7,-9);g.lineTo(7,-2);g.lineTo(-7,5);}else{g.moveTo(7,-9);g.lineTo(7,9);g.moveTo(-7,-3);g.lineTo(7,3);}g.stroke();}g.restore();}
  // 8 pontas apontando para os pilares
  for(let k=0;k<8;k++){const a=k/8*6.283+Math.PI/8;g.save();g.translate(c,c);g.rotate(a);g.beginPath();g.moveTo(300,-16);g.lineTo(505,0);g.lineTo(300,16);g.closePath();
   g.fillStyle='#120804';g.fill();g.beginPath();g.moveTo(306,-10);g.lineTo(494,0);g.lineTo(306,10);g.closePath();g.fillStyle=gold;g.fill();g.restore();}
  // olho amendoado + íris violeta + pupila vertical
  const eye=()=>{g.beginPath();g.moveTo(c-330,c);g.quadraticCurveTo(c,c-270,c+330,c);g.quadraticCurveTo(c,c+270,c-330,c);};
  eye();g.fillStyle='rgba(20,8,34,.85)';g.fill();g.lineWidth=16;g.strokeStyle='#120804';eye();g.stroke();g.lineWidth=9;g.strokeStyle=gold;eye();g.stroke();
  for(let k=0;k<24;k++){const a=k/24*6.283;g.lineWidth=k%2?2:4;g.strokeStyle=gold;g.beginPath();g.moveTo(c+Math.cos(a)*134,c+Math.sin(a)*134);g.lineTo(c+Math.cos(a)*(k%2?160:182),c+Math.sin(a)*(k%2?160:182));g.stroke();}
  const ir=g.createRadialGradient(c,c,10,c,c,122);ir.addColorStop(0,'#ffe9a8');ir.addColorStop(.35,'#c084fc');ir.addColorStop(.8,'#5b21b6');ir.addColorStop(1,'#1e0b3a');
  g.fillStyle=ir;g.beginPath();g.arc(c,c,122,0,6.283);g.fill();R(g,c,122,6,gold);
  g.fillStyle='#07020c';g.beginPath();g.ellipse(c,c,22,92,0,0,6.283);g.fill();g.lineWidth=4;g.strokeStyle=gold;g.stroke();
  g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(c-44,c-46,14,9,-.6,0,6.283);g.fill();});
 tex.anisotropy=8;const m=emblem.material;if(m.map)m.map.dispose();m.map=tex;m.blending=THREE.NormalBlending;m.color.setScalar(1.3);m.needsUpdate=true;}

// ---------- 3) moldura octogonal de pedra esculpida (substitui as linhas amarelas) ----------
const RIM_Y=PLAT_Y+.35;
scene.children.forEach(o=>{if(o.isMesh&&o.geometry.type==='TorusGeometry'&&o.geometry.parameters.tubularSegments===8&&[PLAT_R-8.6,PLAT_R+11.6].some(r=>Math.abs(o.geometry.parameters.radius-r)<.01))o.visible=false;});
const octPts=R=>{const P=[];for(let k=0;k<8;k++){const a=A0+k*SEC;P.push(new THREE.Vector2(Math.cos(a)*R,-Math.sin(a)*R));}return P;};
function octBand(Ri,Ro,h,mat,bevel){const sh=new THREE.Shape(octPts(Ro)),hole=new THREE.Path(octPts(Ri).reverse());sh.holes.push(hole);
 const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:!!bevel,bevelSize:bevel||0,bevelThickness:(bevel||0)*.5,bevelSegments:1,curveSegments:1});g.rotateX(-Math.PI/2);
 const m=new THREE.Mesh(g,mat);m.position.y=RIM_Y;m.receiveShadow=true;scene.add(m);return m;}
const frameM=new THREE.MeshStandardMaterial({map:stoneTex,color:0x4a3a5c,roughness:.55,metalness:.35,emissive:0x1a0828,emissiveIntensity:.5});
const goldM=new THREE.MeshStandardMaterial({color:0xfbbf24,emissive:0xf59e0b,emissiveIntensity:1.6,metalness:.85,roughness:.22});
for(const [Ri,Ro] of [[PLAT_R-9.8,PLAT_R-7.4],[PLAT_R+10.6,PLAT_R+12.6]]){octBand(Ri,Ro,.12,frameM,.1);const mid=(Ri+Ro)/2;octBand(mid-.16,mid+.16,.2,goldM);
 for(let k=0;k<8;k++){const a=A0+k*SEC,b=a+SEC/2,rc=mid*Math.cos(SEC/2);   // tachas nos cantos e losangos rúnicos no meio de cada lado
  const st=new THREE.Mesh(new THREE.OctahedronGeometry(.55,0),goldM);st.scale.y=.45;st.position.set(Math.cos(a)*mid,RIM_Y+.3,Math.sin(a)*mid);scene.add(st);
  const dm=new THREE.Mesh(new THREE.BoxGeometry(.9,.12,.9),goldM);dm.rotation.y=Math.PI/4-b;dm.position.set(Math.cos(b)*rc,RIM_Y+.24,Math.sin(b)*rc);scene.add(dm);}}

// ---------- 4) veios continuam sobre o aro até a base de cada pilar ----------
const veinM=new THREE.MeshBasicMaterial({color:C(2.2,1.5,.5),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});
const PR=PLAT_R+6;
for(let k=0;k<8;k++){const a=A0+k*SEC,L=PR-2.8-(PLAT_R-9),g=new THREE.PlaneGeometry(L,.42);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,veinM);
 const rm=PLAT_R-9+L/2;m.position.set(Math.cos(a)*rm,RIM_Y+.03,Math.sin(a)*rm);m.rotation.y=-a;m.renderOrder=2;scene.add(m);}

// ---------- 5) pilares: pedestal rúnico, anéis dourados girando, partículas subindo ----------
const runeBand=canvasTex(512,64,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#c4a0ff';g.shadowColor='#a78bfa';g.shadowBlur=8;g.lineWidth=3;let s=11;const rn=()=>{s=(s*16807)%2147483647;return s/2147483647;};
 for(let x=16;x<w;x+=32){g.beginPath();g.moveTo(x,14);g.lineTo(x,50);const m=rn();if(m<.33){g.moveTo(x,32);g.lineTo(x+12,16);g.moveTo(x,32);g.lineTo(x+12,48);}else if(m<.66){g.moveTo(x,16);g.lineTo(x+12,26);g.lineTo(x,38);}else{g.moveTo(x+12,14);g.lineTo(x+12,50);g.moveTo(x,28);g.lineTo(x+12,36);}g.stroke();}});
runeBand.wrapS=THREE.RepeatWrapping;runeBand.repeat.set(2,1);
const pedM=new THREE.MeshStandardMaterial({map:stoneTex,color:0x3a2c4a,roughness:.5,metalness:.55,flatShading:true});
const bandM=new THREE.MeshBasicMaterial({map:runeBand,color:C(1.6,1,2.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const ringM=new THREE.MeshBasicMaterial({color:C(2.6,1.8,.5)});
const PRINGS=[],PN=16,pPos=new Float32Array(8*PN*3),pSeed=[];
for(let k=0;k<8;k++){const a=A0+k*SEC,x=Math.cos(a)*PR,z=Math.sin(a)*PR;
 const b1=new THREE.Mesh(new THREE.CylinderGeometry(2.6,3.1,1.1,8),pedM);b1.position.set(x,RIM_Y+.55,z);b1.rotation.y=A0;b1.castShadow=b1.receiveShadow=true;
 const b2=new THREE.Mesh(new THREE.CylinderGeometry(1.9,2.3,.8,8),pedM);b2.position.set(x,RIM_Y+1.5,z);b2.rotation.y=A0;b2.castShadow=true;
 const bd=new THREE.Mesh(new THREE.CylinderGeometry(2.88,2.98,.5,32,1,true),bandM);bd.position.set(x,RIM_Y+.55,z);
 const tr=new THREE.Mesh(new THREE.TorusGeometry(2.62,.08,4,8),goldM);tr.rotation.x=Math.PI/2;tr.rotation.z=A0;tr.position.set(x,RIM_Y+1.12,z);
 scene.add(b1,b2,bd,tr);
 const g=new THREE.Group(),r1=new THREE.Mesh(new THREE.TorusGeometry(2.7,.06,4,64),ringM),r2=new THREE.Mesh(new THREE.TorusGeometry(3.3,.05,4,64),ringM);r2.rotation.x=1.1;g.add(r1,r2);scene.add(g);
 PRINGS.push({g,r1,r2,p:PYLONS[k],ph:k*.8});
 for(let j=0;j<PN;j++)pSeed.push({x,z,a:Math.random()*6.283,r:Math.random()*1.6+1,sp:Math.random()*.25+.15,o:Math.random()});}
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({map:glowTex,color:C(1.8,1,2.6),size:.45,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));pts.frustumCulled=false;scene.add(pts);

// ---------- loop ----------
const baseEI=goldM.emissiveIntensity;
U_TICKS.push(function arTick(dt){const t=clock.elapsedTime,B=G.boss,fight=B&&B.active&&!B.dying?1:0;AR.uAT.value=t;AR.uAB.value+=(fight-AR.uAB.value)*Math.min(1,dt*1.5);const ab=AR.uAB.value;
 emblem.material.color.setScalar(1.15+.5*ab+(.22+.25*ab)*Math.sin(t*(1.6+1.4*ab)));
 veinM.color.setRGB(2.2,1.5,.5).multiplyScalar(.75+.25*Math.sin(t*(2+3*ab))+.5*ab);goldM.emissiveIntensity=baseEI*(1+.3*ab);
 PRINGS.forEach(R=>{R.g.position.copy(R.p.position);R.r1.rotation.x=Math.PI/2+Math.sin(t*.4+R.ph)*.3;R.r1.rotation.z+=dt*.5;R.r2.rotation.y+=dt*.35;R.r2.rotation.z=t*.2+R.ph;});
 pSeed.forEach((s,i)=>{const f=(t*s.sp+s.o)%1,a=s.a+t*.4;pPos[i*3]=s.x+Math.cos(a)*s.r*(1-f*.4);pPos[i*3+1]=RIM_Y+.5+f*9;pPos[i*3+2]=s.z+Math.sin(a)*s.r*(1-f*.4);});
 pGeo.attributes.position.needsUpdate=true;});
}
