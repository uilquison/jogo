'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 21 — FIRMAMENTO ETERNO (rework visual do mapa e da skybox)
//  Preservados sem alteração: o Sol (disco, halo e flare), a arena octogonal, os portais solares e os anéis.
//  1 skybox: nebulosa em 3 camadas com paralaxe (roxo, magenta, azul, vermelho), micro-estrelas, fissura de estática no zênite
//  2 planetas: rim-light Fresnel, gigante gasoso com tempestades vermelho/magenta, sombra do anel e luas; 2 galáxias 3D
//  3 ilhas: nervuras arquitetônicas gravadas, cristais com borda refrativa, estilhaços flutuando
//  4 chão: aglomerados de cristal com luz no solo e fagulhas, grama índigo/roxa, veios espelhados nos vales,
//    rocha escura nas encostas, árvores retorcidas de veios luminosos com folhas brilhantes caindo, névoa só nos vales
// =====================================================================
{
const R21=mulberry32(20261204),r21=(a,b)=>a+R21()*(b-a);
const T21={value:0};
{const rv=renderViews;renderViews=function(){T21.value=clock.elapsedTime;return rv.apply(this,arguments);};}

// ---------- 1) SKYBOX ----------
{let fs=skyMat.fragmentShader;
 const NEB=`
  vec3 d1=rY(d,uTime*.0016),d2=rY(d,-uTime*.0026),d3=rY(d,uTime*.0042);
  // camada 1: roxo profundo
  float l1=fbm3(d1*2.2+3.);col+=vec3(.19,.025,.36)*smoothstep(.3,.74,l1)+vec3(.05,.0,.1)*l1;
  // camada 2: magenta vibrante → vermelho astral, filamentos nítidos
  float l2=fbm3(d2*3.4+vec3(7.,1.,3.)),w2=fbm3(d2*7.2+13.);float fil=smoothstep(.54,.86,l2)*(.35+.65*smoothstep(.42,.8,w2));
  col+=mix(vec3(1.,.09,.66),vec3(.9,.06,.1),smoothstep(.35,.7,fbm3(d2*1.6+41.)))*fil*.8+vec3(1.,.6,.85)*pow(fil,5.)*.35;
  // camada 3: azul cósmico, véus finos
  float l3=fbm3(d3*5.+vec3(2.,9.,4.));float sh=pow(smoothstep(.56,.9,l3),2.);col+=vec3(.07,.3,1.)*sh*.95+vec3(.6,.78,1.)*pow(sh,4.)*.4;
  // faixas escuras de poeira dão contraste (sem lavar o céu)
  col*=.5+.5*smoothstep(.28,.62,fbm3(d2*9.+31.));
  col+=vec3(.4,.1,.7)*band*smoothstep(.35,.78,n2)*.7+vec3(.1,.03,.2)*band*.5;
  // estrelas + micro-estrelas densas
  float s=starL(d,110.,.86)+starL(d,240.,.9)*.75+starL(d,480.,.93)*.55+starL(d,950.,.88)*.42+starL(d,1500.,.9)*.3+band*starL(d,700.,.84)*.7;
  col+=s*vec3(.95,.92,1.2)*1.7;
  // fissura de estática no zênite (pressão do Null Avatar)
  {float zt=smoothstep(.72,.97,d.y);vec2 zp=d.xz/(d.y+.001);float cr=abs(zp.y*.9-zp.x*.35+sin(zp.x*7.+uTime*.25)*.05+sin(zp.x*23.)*.012);
   float st=fract(sin(dot(floor(zp*160.)+floor(uTime*16.),vec2(12.9898,78.233)))*43758.5453);
   col+=vec3(.78,.74,1.)*smoothstep(.022,0.,cr)*zt*(.25+.75*st)*.32+vec3(.45,.1,.7)*smoothstep(.14,0.,cr)*zt*.12;}
`;
 const a=fs.indexOf('col+=vec3(.28,.05,.48)*smoothstep(.35,.8,n);'),b=fs.indexOf('float hz=1.-abs(d.y);');
 if(a>0&&b>a){fs=fs.slice(0,a)+NEB+fs.slice(b);
  fs=fs.replace('void main(){vec3 d=normalize(vDir);','vec3 rY(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x*c-v.z*s,v.y,v.x*s+v.z*c);}\n void main(){vec3 d=normalize(vDir);');
  fs=fs.replace('hb*.92);','hb*.38);');   // horizonte nítido: o borrão roxo some
  skyMat.fragmentShader=fs;skyMat.needsUpdate=true;}else console.warn('firmamento: céu não reconhecido');}
skyGal.forEach(s=>{s.visible=false;});   // espirais 2D → galáxias 3D abaixo

// galáxias 3D inclinadas: núcleo magenta, braços azul → vermelho
const GAL=[];
function galaxy(dir,R,arms,tilt,seed){const N=8000,pos=new Float32Array(N*3),col=new Float32Array(N*3),rr=mulberry32(seed),c=new THREE.Color();
 for(let i=0;i<N;i++){const core=rr()<.22,r=core?Math.pow(rr(),2)*.16:Math.pow(rr(),.7),arm=(rr()*arms|0),th=arm/arms*6.283+r*5.2+(rr()-.5)*(core?6.28:.55*(1-r*.4)),sc=(rr()-.5)*.09*(1-r)*R;
  pos[i*3]=Math.cos(th)*r*R+(rr()-.5)*.04*R;pos[i*3+1]=Math.sin(th)*r*R+(rr()-.5)*.04*R;pos[i*3+2]=sc;
  if(r<.14)c.setRGB(2.6,.5,2.1);else c.setRGB(.35,.75,2.4).lerp(new THREE.Color(2.2,.35,.4),Math.min(1,(r-.14)/.8)*(.4+.6*rr()));c.multiplyScalar(.07+rr()*.13);col.set([c.r,c.g,c.b],i*3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 const p=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,size:2,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
 const o=new THREE.Group();o.position.set(...dir).normalize().multiplyScalar(4100);o.lookAt(0,0,0);o.rotateX(tilt);o.add(p);p.renderOrder=-9;p.frustumCulled=false;
 const cg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(2.4,.5,1.9),blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true,opacity:.45}));cg.scale.setScalar(R*.32);cg.renderOrder=-9;o.add(cg);
 skyGroup.add(o);GAL.push({p,w:(seed%2?1:-1)*.006});}
galaxy([.6,.5,-.6],650,2,1.05,11);galaxy([-.72,.4,.3],520,3,.75,12);

// ---------- 2) PLANETAS ----------
const rimMat=c=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{uC:{value:new THREE.Color(c)},uS:{value:SUN_DIR.clone()}},
 vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'uniform vec3 uC;uniform vec3 uS;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-max(dot(vN,vV),0.),3.2);float lit=.35+.65*smoothstep(-.4,.6,dot(vN,uS));gl_FragColor=vec4(uC*f*lit*1.6,1.);}'});
const ATM=[0xa070ff,0x60c0ff,0xff70c0,0xffb070];
planets.forEach((p,i)=>{const r=p.geometry.parameters.radius,s=new THREE.Mesh(new THREE.SphereGeometry(r*1.035,48,32),rimMat(i===1?0x5ab4ff:ATM[i]));s.renderOrder=-7;p.add(s);});
if(typeof XPLAN!=='undefined')XPLAN.children.filter(o=>o.isMesh).forEach((p,i)=>{const r=p.geometry.parameters.radius,s=new THREE.Mesh(new THREE.SphereGeometry(r*1.04,24,16),rimMat([0x38bdf8,0xd946ef,0xfbbf24][i]||0x8a70ff));p.add(s);});
// gigante gasoso: faixas tempestuosas vermelho/magenta + vórtices
const GG=planets[0];
{const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const BAND=[[70,10,40],[150,20,70],[210,40,110],[120,12,35],[190,30,60],[90,15,80],[230,70,140],[140,25,50]];
 for(let y=0;y<H;y++){const v=y/H,k=Math.floor((v*7+Math.sin(v*31)*.35+Math.sin(v*83)*.12)*1.6)%BAND.length,c=BAND[(k+BAND.length)%BAND.length],l=.75+.25*Math.sin(v*140+Math.sin(v*17)*3);
  g.fillStyle=`rgb(${c[0]*l|0},${c[1]*l|0},${c[2]*l|0})`;g.fillRect(0,y,W,1);}
 g.globalCompositeOperation='overlay';for(let i=0;i<900;i++){const y=R21()*H,x=R21()*W,w=r21(30,220);g.strokeStyle=`rgba(${R21()<.5?'255,120,200':'255,70,60'},${r21(.05,.25)})`;g.lineWidth=r21(1,4);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.3,y+r21(-8,8),x+w*.7,y+r21(-8,8),x+w,y+r21(-4,4));g.stroke();}
 g.globalCompositeOperation='source-over';for(const [x,y,rx,ry,c] of [[300,300,70,32,'255,80,140'],[720,180,45,20,'255,60,60'],[520,400,30,14,'240,120,255']]){for(let k=8;k>0;k--){g.fillStyle=`rgba(${c},${.08+.04*(8-k)})`;g.beginPath();g.ellipse(x,y,rx*k/8,ry*k/8,0,0,6.283);g.fill();}}
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;GG.material.map=t;GG.material.emissive.set(0x2a0818);GG.material.needsUpdate=true;}
// sombra real do anel sobre o planeta (interseção raio-sol × plano do anel)
const ringM=skyGroup.children.find(o=>o.isMesh&&o.geometry.type==='RingGeometry'&&o.position.distanceTo(GG.position)<1);
if(ringM){const rn=new V3(0,0,1).applyEuler(ringM.rotation),r0=GG.geometry.parameters.radius;
 GG.material.onBeforeCompile=sh=>{sh.uniforms.uRN={value:rn};sh.uniforms.uSD={value:SUN_DIR.clone()};sh.uniforms.uRR={value:new THREE.Vector2(r0*1.35,r0*2.3)};
  sh.vertexShader='varying vec3 vRel;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRel=mat3(modelMatrix)*position;');
  sh.fragmentShader='uniform vec3 uRN;uniform vec3 uSD;uniform vec2 uRR;varying vec3 vRel;\n'+sh.fragmentShader.replace('#include <output_fragment>',
   '{float dn=dot(uSD,uRN);float sh2=1.;if(abs(dn)>1e-3){float tt=-dot(vRel,uRN)/dn;if(tt>0.){float rr=length(vRel+uSD*tt);float k=smoothstep(uRR.x,uRR.x+40.,rr)*smoothstep(uRR.y,uRR.y-40.,rr);sh2=1.-.62*k*(.7+.3*sin(rr*.21));}}outgoingLight*=sh2;}\n#include <output_fragment>');};
 GG.material.customProgramCacheKey=()=>'ggRing';GG.material.needsUpdate=true;}
// luas
const MOONS=[];{const mt=new THREE.MeshStandardMaterial({color:0x9aa0c8,roughness:1,fog:false,emissive:0x140a26,emissiveIntensity:.6});const r0=GG.geometry.parameters.radius;
 for(const [R,s,w,ph,inc] of [[2.6,.09,.05,0,.25],[3.3,.06,-.032,2,.5],[2.15,.045,.08,4,-.3]]){const m=new THREE.Mesh(new THREE.SphereGeometry(r0*s,24,16),mt);m.renderOrder=-8;skyGroup.add(m);
  m.add(new THREE.Mesh(new THREE.SphereGeometry(r0*s*1.06,24,16),rimMat(0x8ab0ff)));MOONS.push({m,R:R*r0,w,ph,inc});}}

// ---------- 3) ILHAS: nervuras gravadas e cristais refrativos ----------
const isBody=new Set(),isCrys=new Set();
XWORLD.traverse(o=>{if(!o.material||Array.isArray(o.material))return;const m=o.material;
 if(o.isMesh&&!o.isInstancedMesh&&m.emissiveMap&&m.flatShading&&ISLANDS.some(I=>Math.abs(o.position.x-I.x)<.01&&Math.abs(o.position.z-I.z)<.01&&Math.abs(o.position.y-I.y)<.01))isBody.add(m);
 if(o.isInstancedMesh&&o.geometry===crystalGeo&&m!==crysBlue&&m!==crysPurp)isCrys.add(m);});
isBody.forEach(m=>{const o0=m.onBeforeCompile;m.onBeforeCompile=sh=>{o0.call(m,sh);sh.uniforms.uT21=T21;
 sh.vertexShader='varying vec3 vIl;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vIl=position;');
 sh.fragmentShader='uniform float uT21;varying vec3 vIl;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float ang=atan(vIl.z,vIl.x)/6.2832;float hz=fract(vIl.y/7.5);float vt=fract(ang*18.);
  float ln=smoothstep(.035,0.,abs(hz-.5))+smoothstep(.02,0.,abs(vt-.5))*step(.5,fract(vIl.y/15.));
  float step2=smoothstep(.12,.0,hz)*.5;diffuseColor.rgb*=.62-step2*.25;
  vec3 ec=mix(vec3(.2,1.,1.4),vec3(1.2,.3,1.4),.5+.5*sin(ang*12.566+vIl.y*.05));totalEmissiveRadiance+=ec*ln*(.55+.35*sin(uT21*1.3-vIl.y*.08));}`);};
 m.customProgramCacheKey=()=>'isBody21';m.needsUpdate=true;});
// borda refrativa (Fresnel) e núcleo emissivo para todos os cristais
const fresnel=(m,key,tint)=>{const o0=m.onBeforeCompile;m.onBeforeCompile=sh=>{o0.call(m,sh);sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.5);totalEmissiveRadiance+=${tint}*fr*.85;totalEmissiveRadiance*=1.+.3*(1.-fr);}`);};
 const k0=m.customProgramCacheKey;m.customProgramCacheKey=()=>(k0?k0.call(m):'')+key;m.needsUpdate=true;};
isCrys.forEach(m=>fresnel(m,'f21i','vec3(.75,.85,1.4)'));fresnel(crysBlue,'f21b','vec3(.5,1.1,1.5)');fresnel(crysPurp,'f21p','vec3(1.3,.5,1.5)');
// estilhaços flutuando sob cada ilha
const SHARDS=[];{const L=[];ISLANDS.forEach((I,ix)=>{const n=Math.round(14+I.r*.5);for(let k=0;k<n;k++)L.push({I,a:R21()*6.283,R:I.r*r21(.25,.95),y:I.y-I.depth*r21(.55,1.05),w:r21(.05,.18)*(R21()<.5?-1:1),s:r21(.25,.8)*(.6+I.r/90),sp:r21(.5,2),ph:R21()*6.283,b:ix%2});});
 for(const b of [0,1]){const S=L.filter(s=>s.b===b),im=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:b?C(1.8,.5,2.6):C(.5,1.6,2.8),transparent:true,opacity:.9}),S.length);
  im.frustumCulled=false;XWORLD.add(im);SHARDS.push({im,S});}}

// ---------- 4a) CRISTAIS DO CHÃO: aglomerado (central + menores), luz no solo e fagulhas ----------
{const m4=new THREE.Matrix4(),p=new V3(),q=new THREE.Quaternion(),s=new V3(),CEN=[];
 for(const o of scene.children){if(!o.isInstancedMesh||o.geometry!==crystalGeo||(o.material!==crysBlue&&o.material!==crysPurp))continue;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.decompose(p,q,s);if(s.x<1.15)continue;if(Math.abs(p.y-groundH(p.x,p.z))>1.5)continue;if(ISLANDS.some(I=>Math.hypot(p.x-I.x,p.z-I.z)<I.r+4))continue;
   if(CEN.some(c=>c.p.distanceToSquared(p)<9))continue;CEN.push({p:p.clone(),s:s.x,b:o.material===crysBlue});}}
 const extra={b:[],p:[]},glow={b:[],p:[]};
 CEN.forEach(c=>{const n=4+(R21()*3|0);for(let k=0;k<n;k++){const a=k/n*6.283+r21(-.3,.3),d=c.s*r21(.75,1.25),ss=c.s*r21(.28,.5),t=r21(.35,.7);
   m4.compose(new V3(c.p.x+Math.cos(a)*d,c.p.y-.2,c.p.z+Math.sin(a)*d),q.setFromEuler(new THREE.Euler(Math.sin(a)*t,R21()*6,-Math.cos(a)*t)),new V3(ss,ss*r21(1.4,2.4),ss));(c.b?extra.b:extra.p).push(m4.clone());}
  m4.compose(new V3(c.p.x,groundH(c.p.x,c.p.z)+.12,c.p.z),q.setFromEuler(new THREE.Euler(-Math.PI/2,0,0)),new V3(c.s*6,c.s*6,1));(c.b?glow.b:glow.p).push(m4.clone());});
 const decal=new THREE.PlaneGeometry(1,1);
 for(const k of ['b','p']){const mat=k==='b'?crysBlue:crysPurp;if(extra[k].length){const im=new THREE.InstancedMesh(crystalGeo,mat,extra[k].length);extra[k].forEach((m,i)=>im.setMatrixAt(i,m));im.frustumCulled=false;XWORLD.add(im);}
  if(glow[k].length){const im=new THREE.InstancedMesh(decal,new THREE.MeshBasicMaterial({map:glowTex,color:k==='b'?C(.35,.9,2.2):C(1.6,.4,2.2),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}),glow[k].length);
   glow[k].forEach((m,i)=>im.setMatrixAt(i,m));im.frustumCulled=false;XWORLD.add(im);}}
 // fagulhas ascendentes
 const N=Math.min(6000,CEN.length*28),pos=new Float32Array(N*3),ph=new Float32Array(N*2),cl=new Float32Array(N*3);
 for(let i=0;i<N;i++){const c=CEN[i%CEN.length],a=R21()*6.283,r=R21()*c.s*1.4;pos.set([c.p.x+Math.cos(a)*r,c.p.y,c.p.z+Math.sin(a)*r],i*3);ph.set([R21(),r21(.15,.45)],i*2);cl.set(c.b?[.4,1.2,2.6]:[2,.5,2.6],i*3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aPh',new THREE.BufferAttribute(ph,2));g.setAttribute('color',new THREE.BufferAttribute(cl,3));
 const sp=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,uniforms:{uT:T21,uMap:{value:glowTex}},
  vertexShader:'uniform float uT;attribute vec2 aPh;varying float vA;varying vec3 vC;void main(){float f=fract(uT*aPh.y+aPh.x);vec3 p=position;p.y+=f*7.;p.x+=sin(uT*1.3+aPh.x*40.)*.35*f;p.z+=cos(uT*1.1+aPh.x*30.)*.35*f;vA=sin(f*3.1416);vC=color;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(160./-mv.z,1.,9.);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D uMap;varying float vA;varying vec3 vC;void main(){gl_FragColor=vec4(vC*texture2D(uMap,gl_PointCoord).a*vA,1.);}'}));
 sp.frustumCulled=false;XWORLD.add(sp);window.F21_INFO={clusters:CEN.length};}

// ---------- 4b) TERRENO EM CAMADAS: grama índigo, veios espelhados nos vales, rocha escura nas encostas ----------
{const ps=tGeo.attributes.position,nm=tGeo.attributes.normal,cl=tGeo.attributes.color,mir=new Float32Array(ps.count);
 for(let i=0;i<ps.count;i++){const x=ps.getX(i),y=ps.getY(i),z=ps.getZ(i),ny=nm.getY(i),n=noise2(x*.02,z*.02)*.5+.5,n2=noise2(x*.006+9,z*.006)*.5+.5;
  let r=lerp(.022,.06,n2),g=lerp(.012,.022,n),b=lerp(.08,.15,n);                      // índigo ↔ roxo
  const rock=smooth(.86,.66,ny);r=lerp(r,.028,rock);g=lerp(g,.02,rock);b=lerp(b,.045,rock); // encostas íngremes: rocha escura
  const vein=smooth(.075,0,Math.abs(noise2(x*.011+3,z*.011-5)))*smooth(10,-4,y)*smooth(.8,.95,ny);mir[i]=vein;
  if(y<-6){const k=smooth(-6,-50,y);r=lerp(r,.03,k);g=lerp(g,.02,k);b=lerp(b,.07,k);}
  cl.setXYZ(i,r,g,b);}
 cl.needsUpdate=true;tGeo.setAttribute('aMir',new THREE.BufferAttribute(mir,1));
 const m=terrain.material;m.onBeforeCompile=sh=>{sh.uniforms.uT21=T21;
  sh.vertexShader='attribute float aMir;varying float vMir;varying vec3 vTW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMir=aMir;vTW=(modelMatrix*vec4(position,1.)).xyz;');
  sh.fragmentShader='uniform float uT21;varying float vMir;varying vec3 vTW;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float mm=smoothstep(.2,.7,vMir);vec3 vd=normalize(vTW-cameraPosition);vec3 rf=reflect(vd,normalize(vec3(sin(vTW.x*.7+uT21*.6)*.02,1.,cos(vTW.z*.6+uT21*.5)*.02)));
  float up=max(rf.y,0.);vec3 sky=mix(vec3(.25,.05,.4),vec3(.08,.25,.9),smoothstep(.1,.7,up))+vec3(1.,.3,.7)*pow(max(sin(rf.x*9.+rf.z*7.),0.),12.)*.4;
  float fr=.35+.65*pow(1.-max(-vd.y,0.),4.);diffuseColor.rgb*=1.-mm*.85;totalEmissiveRadiance+=sky*mm*fr*.9+vec3(1.4,1.,1.2)*pow(max(dot(rf,${v3s(SUN_DIR)}),0.),60.)*mm*2.;}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.08,smoothstep(.2,.7,vMir));');};
 m.customProgramCacheKey=()=>'terr21';m.needsUpdate=true;}
// grama: índigo/roxo bioluminescente (o vento já ondula pelo shader da grama)
{let f=grassMat.fragmentShader;
 f=f.replace('vec3 lush=mix(vec3(.27,.065,.43),vec3(.14,.075,.43),vR);','vec3 lush=mix(vec3(.06,.05,.3),vec3(.19,.03,.33),vR);')
    .replace('vec3(.05,.2,.3),smoothstep(.86,.99,vR)*.7','vec3(.06,.32,.6),smoothstep(.82,.99,vR)*.8')
    .replace('vec3(.33,.18,.3),smoothstep(.55,.82,vPatch)*.55','vec3(.2,.08,.45),smoothstep(.55,.82,vPatch)*.5')
    .replace('c+=vec3(.32,.07,.55)*pow(vH,9.)*(.5+.5*sin(uTime*2.+vR*30.))*.4;','c+=mix(vec3(.15,.45,1.1),vec3(.8,.15,1.1),vR)*pow(vH,7.)*(.45+.55*sin(uTime*2.+vR*30.+vWP.x*.15))*.75;');
 grassMat.fragmentShader=f;grassMat.needsUpdate=true;}

// ---------- 4c) ÁRVORES ASTRAIS: troncos escuros retorcidos com veios luminosos, copas roxo/magenta/azul ----------
if(typeof u_tTrunkM!=='undefined'){
 const twist=m=>{const o0=m.onBeforeCompile;m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n {float tw=position.y*.085;float c=cos(tw),s=sin(tw);transformed.xz=mat2(c,-s,s,c)*transformed.xz;transformed.x+=sin(position.y*.7)*.12;}');o0.call(m,sh);};
  const k0=m.customProgramCacheKey;m.customProgramCacheKey=()=>(k0?k0.call(m):'')+'tw21';m.needsUpdate=true;};
 [u_tTrunkM,u_tTrunkMV,u_tLeafM,u_tDepth].forEach(twist);
 for(const m of [u_tTrunkM,u_tTrunkMV]){m.color.set(0x3b2d4a);m.emissive.setRGB(1.5,.55,1.9);m.emissiveIntensity=.95;}
 u_tLeafM.emissiveIntensity=.7;u_tLeafM.emissive.set(0x3a1670);
 const PAL=[0x8a3dff,0xd946ef,0x3b6bff,0xa21caf,0x5b4ff0,0x22a6f2],col=new THREE.Color();
 for(const root of [scene,XWORLD])root.children.forEach(o=>{if(o.isInstancedMesh&&o.material===u_tLeafM&&o.instanceColor){for(let i=0;i<o.count;i++){col.setHex(PAL[R21()*PAL.length|0]).multiplyScalar(.78);o.setColorAt(i,col);}o.instanceColor.needsUpdate=true;}});}
// folhas brilhantes caindo das copas
{const src=TREES.filter(t=>t.rot!==undefined),N=Math.min(5000,src.length*12),pos=new Float32Array(N*3),ph=new Float32Array(N*3),cl=new Float32Array(N*3),PC=[[1.6,.5,2.6],[2.4,.4,1.8],[.5,1.1,2.8]];
 for(let i=0;i<N;i++){const t=src[i%src.length],a=R21()*6.283,r=R21()*3.4*t.s;pos.set([t.x+Math.cos(a)*r,t.y+r21(6.5,9.5)*t.s,t.z+Math.sin(a)*r],i*3);ph.set([R21(),r21(.06,.13),t.s*8],i*3);cl.set(PC[R21()*3|0],i*3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aPh',new THREE.BufferAttribute(ph,3));g.setAttribute('color',new THREE.BufferAttribute(cl,3));
 const lp=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,uniforms:{uT:T21,uMap:{value:glowTex}},
  vertexShader:'uniform float uT;attribute vec3 aPh;varying float vA;varying vec3 vC;void main(){float f=fract(uT*aPh.y+aPh.x);vec3 p=position;p.y-=f*aPh.z;float sw=uT*1.7+aPh.x*60.;p.x+=sin(sw)*1.1*f+f*2.;p.z+=cos(sw*.8)*.9*f;vA=smoothstep(0.,.08,f)*smoothstep(1.,.85,f)*(.6+.4*sin(sw*3.));vC=color;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(130./-mv.z,0.,7.);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D uMap;varying float vA;varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float leaf=smoothstep(.5,.2,length(q*vec2(1.,1.8)));gl_FragColor=vec4(vC*leaf*vA,1.);}'}));
 lp.frustumCulled=false;XWORLD.add(lp);}

// ---------- 4d) NÉVOA DE ALTURA: só no fundo dos vales; ilhas e céu nítidos à distância ----------
{const OLD_A='float b=.011;',OLD_B='amt+=dens*.12*dist;';
 const NEWF='float b=.06;float camH=max(cameraPosition.y+8.,-60.);float ry=rd.y;float base=dens*.6*exp(-camH*b);\n float amt=abs(ry)<1e-4?base*dist:base*(1.-exp(-dist*ry*b))/(ry*b);\n amt+=dens*.02*dist;amt=min(amt,2.2);';
 const fix=s=>{if(typeof s!=='string')return s;const a=s.indexOf(OLD_A),b=s.indexOf(OLD_B);return a>=0&&b>a?s.slice(0,a)+NEWF+s.slice(b+OLD_B.length):s;};
 THREE.ShaderChunk.fog_pars_fragment=fix(THREE.ShaderChunk.fog_pars_fragment);
 const seen=new Set();scene.traverse(o=>{const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];
  for(const m of ms){if(seen.has(m))continue;seen.add(m);if(m.isShaderMaterial){const f=fix(m.fragmentShader);if(f!==m.fragmentShader){m.fragmentShader=f;m.needsUpdate=true;}}else if(m.fog)m.needsUpdate=true;}});}

// ---------- animação ----------
U_TICKS.push(function f21(dt){const t=clock.elapsedTime;
 GAL.forEach(g=>g.p.rotation.z+=dt*g.w);
 MOONS.forEach(o=>{const a=o.ph+t*o.w;o.m.position.set(Math.cos(a)*o.R,Math.sin(a)*o.R*Math.sin(o.inc),Math.sin(a)*o.R*Math.cos(o.inc)).add(GG.position);});
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new V3(),s=new V3();
 SHARDS.forEach(({im,S})=>{S.forEach((o,i)=>{const a=o.a+t*o.w;p.set(o.I.x+Math.cos(a)*o.R,o.y+Math.sin(t*o.sp+o.ph)*1.5,o.I.z+Math.sin(a)*o.R);m4.compose(p,q.setFromEuler(e.set(t*o.sp,t*o.sp*.7,o.ph)),s.set(o.s*.55,o.s*1.5,o.s*.55));im.setMatrixAt(i,m4);});im.instanceMatrix.needsUpdate=true;});});
window.F21=true;
}
