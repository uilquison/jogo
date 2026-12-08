'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 14 — ILHAS FLUTUANTES (Rodada 1)
//  corpo em 3 camadas (topo cósmico · rocha estriada com veios · base de várias estalactites),
//  satélites orbitando, cristais em fendas, ruínas, raízes penduradas, núcleo energético e poeira nos anéis.
//  Só visual: a colisão continua em islandTop / islandRadAt / islandPush.
// =====================================================================
{
const IR=mulberry32(20261203),ir=(a,b)=>a+IR()*(b-a),sm01=x=>x*x*(3-2*x);
const ROOT=new THREE.Group();XWORLD.add(ROOT);   // XWORLD some junto com o resto do cenário no modo vazio
const IT={value:0};

// ---------- textura: rocha estriada + fissuras ciano/magenta (mesmo traço no mapa e no emissivo) ----------
const IS_TEX=(()=>{const W=256,H=512,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};const A=mk(),E=mk(),a=A.getContext('2d'),e=E.getContext('2d');
 a.fillStyle='#1d1328';a.fillRect(0,0,W,H);e.fillStyle='#000';e.fillRect(0,0,W,H);
 for(let y=0;y<H;y+=3){const l=IR();a.fillStyle=`rgba(${70+l*50|0},${36+l*24|0},${96+l*60|0},${(.1+l*.22).toFixed(3)})`;a.fillRect(0,y,W,1+IR()*2.5);}
 for(let i=0;i<46;i++){const y=IR()*H,ph=IR()*6;a.strokeStyle=i%4?'rgba(5,2,9,.75)':'rgba(150,110,190,.25)';a.lineWidth=ir(1,3.2);a.beginPath();
  for(let x=-8;x<=W+8;x+=16){const yy=y+Math.sin(x*.045+ph)*5+ir(-1.5,1.5);if(x<0)a.moveTo(x,yy);else a.lineTo(x,yy);}a.stroke();}
 for(let i=0;i<16;i++){let x=IR()*W,y=IR()*H;const col=i%2?'#27f0ff':'#ff40f2',P=[[x,y]];for(let k=0;k<16;k++){x+=ir(-16,16);y+=ir(6,24);P.push([x,y]);}
  for(const [g,c,w] of [[a,'#040108',4.5],[e,col,2.6],[a,col,1.3]]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';
   for(const ox of [-W,0,W])for(const oy of [-H,0,H]){g.beginPath();P.forEach((p,j)=>j?g.lineTo(p[0]+ox,p[1]+oy):g.moveTo(p[0]+ox,p[1]+oy));g.stroke();}}}
 const tx=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,1.6);t.anisotropy=4;t.encoding=barkTex.encoding;return t;};return {map:tx(A),em:tx(E)};})();

// ---------- materiais ----------
const bodyM=new THREE.MeshStandardMaterial({map:IS_TEX.map,emissiveMap:IS_TEX.em,emissive:0xffffff,emissiveIntensity:1.4,roughness:.93,metalness:.05,flatShading:true});
const rimM=new THREE.MeshStandardMaterial({map:IS_TEX.map,color:0x5a4070,roughness:.95,flatShading:true});
const stoneM=new THREE.MeshStandardMaterial({map:IS_TEX.map,emissiveMap:IS_TEX.em,emissive:0xffffff,emissiveIntensity:.45,color:0x8a7a98,roughness:.88,flatShading:true});
const runeM=new THREE.MeshBasicMaterial({color:new THREE.Color(.6,2.2,3)});
// cristal com gradiente emissivo: ciano na base → violeta na ponta, pulsando devagar
const crysM=new THREE.MeshStandardMaterial({color:0x6a7dff,roughness:.1,metalness:.2,flatShading:true,transparent:true,opacity:.92,emissive:0xffffff,emissiveIntensity:1});
crysM.onBeforeCompile=sh=>{sh.uniforms.uT=IT;
 sh.vertexShader='varying float vCy;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCy=clamp(position.y/2.4,0.,1.);');
 sh.fragmentShader='uniform float uT;varying float vCy;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(vec3(.15,1.,1.25),vec3(1.05,.25,1.35),vCy)*(1.15+.35*sin(uT*1.7+vCy*4.));');};
crysM.customProgramCacheKey=()=>'isCrys';
// raízes/vinhas: balançam pela ponta (uv.x = posição ao longo do tubo) e a ponta brilha
const vineM=new THREE.MeshStandardMaterial({color:0x22132e,roughness:.8,emissive:0x7b2cff,emissiveIntensity:.55});
vineM.onBeforeCompile=sh=>{sh.uniforms.uT=IT;
 sh.vertexShader='uniform float uT;varying float vVw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vVw=uv.x;float vw=uv.x*uv.x;transformed.x+=sin(uT*.8+position.y*.15+position.z*.07)*vw*1.4;transformed.z+=cos(uT*.65+position.x*.09)*vw*1.1;');
 sh.fragmentShader='varying float vVw;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(vec3(.6),vec3(.5,3.,3.6),smoothstep(.78,1.,vVw));');};
vineM.customProgramCacheKey=()=>'isVine';
// feixe de luz que os cristais projetam para baixo
const beamM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:IT},
 vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float uT;varying vec2 vU;void main(){float a=pow(vU.y,2.4)*(.55+.45*sin(vU.x*37.699+uT*.6))*.12;gl_FragColor=vec4(mix(vec3(.3,.55,1.),vec3(.85,.3,1.),vU.x)*a,1.);}'});

// ---------- remove o cone único antigo e os cristais isolados espetados embaixo das ilhas ----------
scene.children.filter(o=>o.isMesh&&o.material===rockMat).forEach(o=>{scene.remove(o);const i=DECOR.indexOf(o);if(i>=0)DECOR.splice(i,1);});
{const m=new THREE.Matrix4(),p=new V3(),q=new THREE.Quaternion(),s=new V3(),Z=new THREE.Matrix4().makeScale(0,0,0);
 scene.children.forEach(o=>{if(!o.isInstancedMesh||o.geometry!==crystalGeo||(o.material!==crysBlue&&o.material!==crysPurp))return;let ch=false;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(p,q,s);if(ISLANDS.some(I=>Math.hypot(p.x-I.x,p.z-I.z)<I.r+3&&p.y<I.y-1&&p.y>I.y-I.depth-4)){o.setMatrixAt(i,Z);ch=true;}}
  if(ch)o.instanceMatrix.needsUpdate=true;});}

// ---------- topo: solo cósmico roxo escuro, borda escurecida ----------
ISLANDS.forEach(I=>{const o=scene.children.find(o=>o.isMesh&&o.geometry.type==='RingGeometry'&&Math.abs(o.position.x-I.x)<.01&&Math.abs(o.position.z-I.z)<.01);if(!o)return;
 const ps=o.geometry.attributes.position,cl=o.geometry.attributes.color;
 for(let i=0;i<ps.count;i++){const lx=ps.getX(i),lz=ps.getZ(i),x=lx+I.x,z=lz+I.z,d=Math.hypot(lx,lz)/I.r,n=noise2(x*.05,z*.05)*.5+.5,n2=noise2(x*.17+3,z*.17)*.5+.5,e=sm01(clamp((d-.85)/.15,0,1))*.6;
  cl.setXYZ(i,lerp(lerp(.05,.11,n),.03,e),lerp(lerp(.015,.035,n2),.01,e),lerp(lerp(.1,.2,n),.06,e));}
 cl.needsUpdate=true;});

// ---------- geometria em camadas ----------
function bodyGeo(I){const pts=[],N=26,TE=.78;
 for(let k=0;k<=N;k++){const t=k/N*TE,f=t*6-Math.floor(t*6);const r=I.r*(1.02-.98*Math.pow(t,.9))*(1-.075*sm01(f));pts.push(new THREE.Vector2(Math.max(.01,r),.5-t*I.depth));}
 const rb=pts[N].x,yb=.5-TE*I.depth;pts.push(new THREE.Vector2(rb*.55,yb-.03*I.depth),new THREE.Vector2(.01,yb-.05*I.depth));
 pts.reverse();   // perfil de baixo para cima: as faces do torno ficam viradas para fora (senão aparece o lado de dentro)
 const g=new THREE.LatheGeometry(pts,30),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+noise2(x*.06+I.x*.1,z*.06+y*.05)*.2+noise2(x*.2,y*.2+z*.2)*.06;p.setXYZ(i,x*n,y,z*n);}
 return {g,rb,yb};}
function stalGeos(I,rb,yb){const L=[],n=5+(IR()*5|0);let tip=null,best=0;
 for(let k=0;k<n;k++){const a=k/n*6.283+ir(-.4,.4),o=rb*(k?ir(.25,.85):ir(.3,.45)),len=I.depth*(k?ir(.08,.26):ir(.3,.38)),rad=rb*(k?ir(.16,.32):ir(.38,.5));
  const c=new THREE.ConeGeometry(rad,len,6,4,true);c.rotateX(Math.PI);c.translate(0,-len/2,0);const p=c.attributes.position;
  for(let i=0;i<p.count;i++){const w=1+noise2(p.getX(i)*.3+k*7,p.getY(i)*.3)*.25;p.setX(i,p.getX(i)*w);p.setZ(i,p.getZ(i)*w);}
  const tx=ir(-.25,.25),tz=ir(-.25,.25),ox=Math.cos(a)*o,oz=Math.sin(a)*o;c.rotateX(tx);c.rotateZ(tz);c.translate(ox,yb+1,oz);L.push(c);
  if(len>best){best=len;tip=new V3(0,-len,0).applyEuler(new THREE.Euler(tx,0,tz,'ZYX')).add(new V3(ox,yb+1,oz));}}
 return {L,tip};}

// ---------- coleções instanciadas ----------
const CRY=[],RIM=[],CORES=[],SAT=[],DUST=[];
const m4=new THREE.Matrix4(),qq=new THREE.Quaternion(),sc=new V3(),pp=new V3();
function crysCluster(p,dir,size){const n=3+(IR()*4|0);
 for(let k=0;k<n;k++){const d=k?dir.clone().add(new V3(ir(-1,1),ir(-1,1),ir(-1,1)).multiplyScalar(ir(.3,.75))).normalize():dir.clone();
  const o=k?new V3(ir(-1,1),ir(-1,1),ir(-1,1)).multiplyScalar(size*.35):new V3();const s=size*(k?ir(.4,.75):1);
  qq.setFromUnitVectors(UP,d);CRY.push(new THREE.Matrix4().compose(p.clone().add(o),qq.clone(),new V3(s,s*ir(1.3,2.2),s)));}}
const GIANTS=MVT.filter(t=>t.giant);

ISLANDS.forEach((I,ix)=>{
 // 1+2) corpo rochoso facetado + base de estalactites assimétricas
 const B=bodyGeo(I),S=stalGeos(I,B.rb,B.yb);
 const body=new THREE.Mesh(mergeGeos([B.g,...S.L]),bodyM);body.position.set(I.x,I.y,I.z);body.castShadow=body.receiveShadow=true;ROOT.add(body);
 // borda quebrada: blocos irregulares que mal aparecem acima do solo
 for(let k=0,n=Math.round(I.r*.9);k<n;k++){const a=IR()*6.283,r=I.r*ir(.93,1.04),x=I.x+Math.cos(a)*r,z=I.z+Math.sin(a)*r,s=ir(1.4,3.8)*(.6+I.r/120);
  m4.compose(pp.set(x,islandTop(I,x,z)-s*ir(.55,.95),z),qq.setFromEuler(new THREE.Euler(IR()*3,IR()*3,IR()*3)),sc.set(s,s*ir(.6,1.1),s));RIM.push(m4.clone());}
 // cristais em aglomerados brotando das fendas da rocha
 for(let k=0,n=Math.round(I.r/3.2);k<n;k++){const t=ir(.08,.62),y=I.y+.5-t*I.depth,a=IR()*6.283,rr=islandRadAt(I,y)*.93;
  crysCluster(new V3(I.x+Math.cos(a)*rr,y,I.z+Math.sin(a)*rr),new V3(Math.cos(a),-ir(.1,.8),Math.sin(a)).normalize(),ir(1.1,2.6)*(.4+I.r/70));}
 // aglomerados grandes pendurados na base + brilho e feixe de luz para baixo
 for(let k=0,n=3+(IR()*3|0);k<n;k++){const a=IR()*6.283,rr=B.rb*ir(.2,.8),p=new V3(I.x+Math.cos(a)*rr,I.y+B.yb+.5,I.z+Math.sin(a)*rr);
  crysCluster(p,new V3(ir(-.45,.45),-1,ir(-.45,.45)).normalize(),ir(1.8,3.2)*(.5+I.r/110));
  const gl=glowSprite(k%2?C(.9,.35,1.7):C(.3,1,1.8),ir(7,11));gl.position.copy(p).add(new V3(0,-5,0));ROOT.add(gl);}
 const beam=new THREE.Mesh(new THREE.ConeGeometry(I.r*.55,70,24,1,true),beamM);beam.position.set(I.x,I.y+B.yb-34,I.z);beam.renderOrder=3;ROOT.add(beam);
 // núcleo geométrico energético na ponta inferior, com detritos orbitando
 const tip=S.tip.clone().add(new V3(I.x,I.y-2.2,I.z)),cs=1.4+I.r/40;
 const core=new THREE.Mesh(new THREE.OctahedronGeometry(cs,0),new THREE.MeshBasicMaterial({color:ix%2?C(2.6,.8,3.2):C(.9,2.6,3.2)}));core.position.copy(tip);ROOT.add(core);
 const cg=glowSprite(ix%2?C(1.6,.5,2.4):C(.5,1.8,2.6),cs*9);cg.position.copy(tip);ROOT.add(cg);
 CORES.push({m:core,p:tip,r:cs*2.6,ph:IR()*6.283,g:cg,s0:cs*9});
 // raízes/vinhas cósmicas penduradas
 const VL=[];for(let k=0,n=Math.round(I.r/4.5);k<n;k++){const t=ir(.04,.4),y=.5-t*I.depth,a=IR()*6.283,rr=islandRadAt(I,I.y+y)*.97,Lv=ir(6,20)*(.3+I.r/60),P=[];
  for(let j=0;j<=4;j++){const f=j/4;P.push(new V3(Math.cos(a)*(rr+f*ir(.5,2.5))+ir(-.8,.8)*f,y-Lv*f,Math.sin(a)*(rr+f*ir(.5,2.5))+ir(-.8,.8)*f));}
  VL.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),14,ir(.12,.3)*(.6+I.r/120),5,false));}
 const vines=new THREE.Mesh(mergeGeos(VL),vineM);vines.position.set(I.x,I.y,I.z);vines.frustumCulled=false;ROOT.add(vines);
 // rochas satélites (4–8)
 for(let k=0,n=4+(IR()*5|0);k<n;k++)SAT.push({cx:I.x,cz:I.z,R:I.r*ir(1.12,1.55),y:I.y-ir(-4,I.depth*.55),a0:IR()*6.283,w:ir(.015,.05)*(IR()<.5?-1:1),amp:ir(.6,2.2),bf:ir(.4,.9),ph:IR()*6.283,
  spin:ir(.08,.35)*(IR()<.5?-1:1),ry:IR()*6.283,s:ir(1.6,4.6)*(.5+I.r/90),c:IR()<.6});
 // ruínas nas ilhas maiores (sem colisão)
 if(I.r>=52)ruinsOn(I);
 // anel dourado com poeira em volta das ilhas principais
 if(I.r>=58){const g=new THREE.Group();g.position.set(I.x,I.y-I.depth*.22,I.z);g.rotation.set(Math.PI/2+ir(-.15,.15),0,0);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(I.r*1.22,.14,6,140),new THREE.MeshBasicMaterial({color:C(2.4,1.7,.5)})));g.add(dust(I.r*1.22,260,2.4));ROOT.add(g);DUST.push({o:g,w:ir(.02,.04)});}
});

// ---------- ruínas: arco de pedra quebrado + obeliscos inclinados ----------
function ruinsOn(I){const spot=()=>{for(let k=0;k<30;k++){const a=IR()*6.283,r=I.r*ir(.35,.78),x=I.x+Math.cos(a)*r,z=I.z+Math.sin(a)*r;if(GIANTS.every(t=>Math.hypot(t.x-x,t.z-z)>14))return [x,z];}return null;};
 let s=spot();
 if(s){const [x,z]=s,g=new THREE.Group(),w=ir(6,9),h=ir(7,10),h2=h*ir(.4,.65);g.position.set(x,islandTop(I,x,z)-.4,z);g.rotation.y=IR()*6.283;
  const box=(sx,sy,sz,m,px,py,pz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(px,py,pz);o.castShadow=true;g.add(o);return o;};
  box(1.5,h,1.5,stoneM,-w/2,h/2,0);box(1.5,h2,1.5,stoneM,w/2,h2/2,0).rotation.z=ir(-.08,.08);
  for(const [px,py] of [[-w/2,.3],[-w/2,h-.2],[w/2,.3]])box(1.8,.28,1.8,auricMat,px,py,0);
  const arc=new THREE.Mesh(new THREE.TorusGeometry(w/2,.75,5,12,Math.PI*ir(.5,.7)),stoneM);arc.position.set(0,h,0);arc.rotation.y=Math.PI;g.add(arc);
  for(let k=0;k<4;k++)box(ir(.6,1.3),ir(.4,.9),ir(.6,1.3),stoneM,w/2+ir(-1,3),.3,ir(-2,2)).rotation.set(IR(),IR()*3,IR());
  ROOT.add(g);}
 for(let k=0;k<2;k++){s=spot();if(!s)continue;const [x,z]=s,H=ir(7,12),g=new THREE.Group();g.position.set(x,islandTop(I,x,z)-1,z);g.rotation.set(ir(-.3,.3),IR()*6.283,ir(-.3,.3));
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.55,1.1,H,4,1),stoneM);b.position.y=H/2;b.rotation.y=Math.PI/4;b.castShadow=true;
  const tp=new THREE.Mesh(new THREE.ConeGeometry(.55,1.4,4),auricMat);tp.position.y=H+.7;tp.rotation.y=Math.PI/4;
  const rn=new THREE.Mesh(new THREE.BoxGeometry(.22,H*.6,.06),runeM);rn.position.set(0,H*.45,.62);rn.rotation.x=-.045;
  g.add(b,tp,rn);ROOT.add(g);}}

// ---------- poeira cósmica (pontos dourados) ----------
function dust(R,n,spread){const a=new Float32Array(n*3);for(let i=0;i<n;i++){const b=IR()*6.283,r=R+ir(-spread,spread);a[i*3]=Math.cos(b)*r;a[i*3+1]=Math.sin(b)*r;a[i*3+2]=ir(-spread,spread)*.5;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
 const p=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,color:C(2.4,1.7,.6),size:.55,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));p.frustumCulled=false;return p;}
RINGS.forEach(r=>{const R=r.inner.geometry.parameters.radius/.62,d=dust(R,180,1.6);r.g.add(d);DUST.push({o:d,w:ir(.03,.07)*(IR()<.5?-1:1)});});

// ---------- malhas instanciadas ----------
const inst=(geo,mat,L)=>{const im=new THREE.InstancedMesh(geo,mat,Math.max(1,L.length));L.forEach((m,i)=>im.setMatrixAt(i,m));im.count=L.length;im.frustumCulled=false;ROOT.add(im);return im;};
inst(crystalGeo,crysM,CRY);
inst(new THREE.DodecahedronGeometry(1,0),rimM,RIM).receiveShadow=true;
const satGeo=(()=>{const g=new THREE.DodecahedronGeometry(1,1),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+noise2(x*2.1+5,z*2.1+y)*.28;p.setXYZ(i,x*n,y>.2?y*.35+.13:y*n*1.25,z*n);}g.computeVertexNormals();return g;})();
const satIM=inst(satGeo,bodyM,SAT.map(()=>new THREE.Matrix4())),satC=SAT.filter(s=>s.c),satCIM=inst(crystalGeo,crysM,satC.map(()=>new THREE.Matrix4()));
const debIM=inst(new THREE.TetrahedronGeometry(1,0),bodyM,CORES.flatMap(()=>[0,1,2,3,4,5].map(()=>new THREE.Matrix4())));
const lm=new THREE.Matrix4(),e=new THREE.Euler();

U_TICKS.push(function islTick(dt){const t=clock.elapsedTime;IT.value=t;bodyM.emissiveIntensity=1.25+.35*Math.sin(t*.7);
 let ci=0;SAT.forEach((s,i)=>{const a=s.a0+t*s.w;s.ry+=dt*s.spin;pp.set(s.cx+Math.cos(a)*s.R,s.y+Math.sin(t*s.bf+s.ph)*s.amp,s.cz+Math.sin(a)*s.R);
  m4.compose(pp,qq.setFromEuler(e.set(0,s.ry,0)),sc.setScalar(s.s));satIM.setMatrixAt(i,m4);
  if(s.c){lm.compose(pp.set(.15,.25,-.1),qq.setFromEuler(e.set(.15,0,-.1)),sc.set(.32,.42,.32));satCIM.setMatrixAt(ci++,lm.premultiply(m4));}});
 satIM.instanceMatrix.needsUpdate=satCIM.instanceMatrix.needsUpdate=true;
 let di=0;CORES.forEach(c=>{c.m.rotation.y+=dt*.8;c.m.rotation.x=Math.sin(t*.5+c.ph)*.4;const k=1+.12*Math.sin(t*2.2+c.ph);c.m.scale.setScalar(k);c.g.scale.setScalar(c.s0*(.85+.25*Math.sin(t*2.2+c.ph)));
  for(let j=0;j<6;j++){const a=t*(.6+j*.07)+j*1.047+c.ph,r=c.r*(1+.25*Math.sin(j*2.3)),s=.35+.25*((j*7)%3)/2;
   m4.compose(pp.set(c.p.x+Math.cos(a)*r,c.p.y+Math.sin(a*1.3+j)*r*.35,c.p.z+Math.sin(a)*r),qq.setFromEuler(e.set(a,a*1.7,0)),sc.setScalar(s*c.r*.25));debIM.setMatrixAt(di++,m4);}});
 debIM.instanceMatrix.needsUpdate=true;
 DUST.forEach(d=>{d.o.rotation.z+=dt*d.w;});});
window.ISL_INFO={crystals:CRY.length,rim:RIM.length,sat:SAT.length,cores:CORES.length};
}
