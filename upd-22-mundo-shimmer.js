'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 22 — MUNDO: lagos de SHIMMER (líquido rosa brilhante com superfície iridescente),
//  montanhas de OBSIDIANA com árvores no topo e novas ilhas flutuantes, mais altas e mais profundas.
//  Colisão: getGround (lagos rasos e topo das montanhas) + islandPush (paredes das montanhas) + ISLANDS (ilhas novas).
// =====================================================================
{
const R22=mulberry32(20261204),rr=(a,b)=>a+R22()*(b-a);
const T22={value:0};
const ROOT=new THREE.Group();XWORLD.add(ROOT);
// névoa do jogo (a mesma função atmo() que os materiais padrão usam, já com o ajuste da atualização 21)
const FP=THREE.ShaderChunk.fog_pars_fragment,ATMO=FP.slice(FP.indexOf('const vec3 SUN_DIR'),FP.indexOf('\n#else'));
const FOGU=grassMat.uniforms;

// ---------- utilidades ----------
const nearTree=(x,z,r)=>TREES.some(t=>Math.abs(t.x-x)<r&&Math.abs(t.z-z)<r&&Math.hypot(t.x-x,t.z-z)<r);
const nearCrys=(x,z,r)=>(CRYS.b.some(c=>Math.hypot(c.p.x-x,c.p.z-z)<r)||CRYS.p.some(c=>Math.hypot(c.p.x-x,c.p.z-z)<r));
const farFromCore=(x,z,pad)=>Math.hypot(x,z)>PLAT_R+pad&&Math.hypot(x-ARENA1.x,z-ARENA1.z)>ARENA1.r+pad;
const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),s4=new V3(),p4=new V3(),e4=new THREE.Euler();

// =====================================================================
//  1) LAGOS DE SHIMMER
// =====================================================================
const LAKES=[];
{const cand=[];
 for(let x=-520;x<=520;x+=18)for(let z=-520;z<=520;z+=18){const r=Math.hypot(x,z);if(r<150||r>510)continue;cand.push([x+rr(-6,6),z+rr(-6,6)]);}
 const tried=[];
 for(const [x0,z0] of cand){
  // desce o declive até o fundo do vale
  let x=x0,z=z0;for(let k=0;k<40;k++){const h=groundH(x,z),gx=groundH(x+2,z)-groundH(x-2,z),gz=groundH(x,z+2)-groundH(x,z-2),g=Math.hypot(gx,gz);if(g<.02)break;x-=gx/g*3;z-=gz/g*3;}
  if(tried.some(t=>Math.hypot(t[0]-x,t[1]-z)<20))continue;tried.push([x,z]);
  const h0=groundH(x,z);if(h0<-2||!farFromCore(x,z,60)||!xwClear(x,z,30))continue;
  for(const R of [42,34,27,21,16]){
   if(nearTree(x,z,R+5)||nearCrys(x,z,R+3))continue;
   let rim=1e9;for(let k=0;k<32;k++){const a=k/32*6.283;rim=Math.min(rim,groundH(x+Math.cos(a)*R,z+Math.sin(a)*R));}
   const L=Math.min(h0+2.6,Math.max(h0+1.2,rim-.3));
   if(rim<L-2.2)continue;            // borda baixa demais: o líquido escorreria (a berma cobre até 2,2 m)
   LAKES.push({x,z,R,L,h0,rim,score:R*R});break;}}
 LAKES.sort((a,b)=>b.score-a.score);
 // distribuição equilibrada: o mapa é dividido em 8 fatias e cada uma recebe o seu melhor lago antes de qualquer fatia ganhar um segundo
 const SEC=8,sec=L=>Math.floor(((Math.atan2(L.z,L.x)+Math.PI)/6.2832)*SEC)%SEC,cnt=new Array(SEC).fill(0),pick=[],ok=L=>!pick.some(o=>Math.hypot(o.x-L.x,o.z-L.z)<o.R+L.R+40);
 for(let round=0;round<2;round++)for(const s of [0,4,2,6,1,5,3,7]){if(cnt[s]>round||pick.length>=10)continue;const L=LAKES.find(L=>sec(L)===s&&!pick.includes(L)&&ok(L));if(L){pick.push(L);cnt[s]++;}}
 window.W22SEC=cnt.slice();
 LAKES.length=0;LAKES.push(...pick);}

// escava a bacia e ergue uma berma onde a borda for mais baixa que o nível
{const ps=tGeo.attributes.position;let ch=false;
 for(let i=0;i<ps.count;i++){const x=ps.getX(i),z=ps.getZ(i);let h=ps.getY(i),h1=h;
  for(const K of LAKES){const d=Math.hypot(x-K.x,z-K.z)/K.R;if(d>1.35)continue;
   if(d<1){const floor=K.L-.6-4.2*(1-d*d);h1=Math.min(h1,lerp(floor,h1,smooth(.82,1,d)));}
   if(d>.92)h1=Math.max(h1,lerp(h1,K.L+.45,1-smooth(1.05,1.35,d)));}
  if(h1!==h){ps.setY(i,h1);HG[i]=h1;ch=true;}}
 if(ch){ps.needsUpdate=true;tGeo.computeVertexNormals();}}

// some com o que ficou dentro do líquido (flores, cristais pequenos, pedras, grama fixa)
const inLake=(x,y,z,pad)=>{for(const K of LAKES){if(Math.hypot(x-K.x,z-K.z)<K.R*1.02&&y<K.L+(pad||.9))return K;}return null;};
function lakeCull(list){const Z=new THREE.Matrix4().makeScale(0,0,0);
 for(const o of list){if(!o.isInstancedMesh||o.userData.u22)continue;let ch=false;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);p4.setFromMatrixPosition(m4);if(inLake(p4.x,p4.y,p4.z)){o.setMatrixAt(i,Z);ch=true;}}
  if(ch)o.instanceMatrix.needsUpdate=true;}}
{const L=[];scene.traverse(o=>{if(o.isInstancedMesh)L.push(o);});lakeCull(L);}
// grama dinâmica perto do jogador: depois de cada reconstrução, zera as lâminas submersas
const grassIMs=()=>{const L=[];scene.traverse(o=>{if(o.isInstancedMesh&&o.material&&o.material.uniforms&&o.material.uniforms.uPlayer&&!o.userData.u22)L.push(o);});return L;};
{const rb=rebuildGrass;rebuildGrass=function(){const r=rb.apply(this,arguments);if(LAKES.length)for(const o of grassIMs()){const a=o.instanceMatrix.array;let ch=false;
  for(let k=0;k<o.count;k++){const b=k*16;if(inLake(a[b+12],a[b+13],a[b+14],.3)){a[b+4]=a[b+5]=a[b+6]=0;ch=true;}}if(ch)o.instanceMatrix.needsUpdate=true;}return r;};}

// material do Shimmer: rosa brilhante, superfície com gradiente iridescente que flui, cintilações e brilho na borda
const shimmerMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
 uniforms:{uT:T22,fogColor:FOGU.fogColor,fogDensity:FOGU.fogDensity},
 vertexShader:`uniform float uT;attribute float aD;varying float vD;varying vec3 vW;
 void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.21+uT*1.3)*.06+sin(w.z*.17-uT*1.1)*.06;vW=w.xyz;vD=aD;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float uT;uniform vec3 fogColor;uniform float fogDensity;varying float vD;varying vec3 vW;
 ${ATMO}
 float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=n1(p)*a;p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
 void main(){if(vD<-.02)discard;
  vec2 p=vW.xz*.06;vec2 w=vec2(fb(p+uT*vec2(.05,.03)),fb(p*1.3-uT*vec2(.03,.06)+5.));
  float n=fb(p*1.7+w*1.6+uT*.04);
  // normal da ondulação (derivadas do ruído) → reflexo do sol e fresnel
  float e=.6,hx=fb((vW.xz+vec2(e,0.))*.22+uT*.15)-fb((vW.xz-vec2(e,0.))*.22+uT*.15),hz=fb((vW.xz+vec2(0.,e))*.22-uT*.12)-fb((vW.xz-vec2(0.,e))*.22-uT*.12);
  vec3 N=normalize(vec3(-hx*1.6,1.,-hz*1.6));vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(N,V),0.),3.);
  // gradiente iridescente (rosa → lavanda → azul-céu → dourado pálido), puxado para o rosa
  float hue=n*1.25+fr*.7+uT*.035+dot(vW.xz,vec2(.004,.003));
  vec3 iri=.62+.38*cos(6.2832*(hue+vec3(0.,.33,.67)));
  vec3 base=mix(vec3(1.,.36,.82),iri,.55);
  vec3 col=base*base*(.42+.3*n)+vec3(.9,.55,.95)*fr*.35;
  float sp=pow(max(dot(reflect(-SUN_DIR,N),V),0.),60.);col+=vec3(1.,.9,1.)*sp*1.2;
  // cintilações (estrelinhas que acendem e apagam pela superfície)
  vec2 g=vW.xz*1.6;vec2 c=floor(g);float r=h1(c);vec2 f=fract(g)-.5-(vec2(h1(c+3.1),h1(c+7.7))-.5)*.6;
  float tw=pow(max(0.,sin(uT*(1.5+r*3.)+r*40.)),18.);float st=(max(0.,1.-length(f)*7.)+max(0.,1.-abs(f.x)*30.)*max(0.,1.-abs(f.y)*3.)+max(0.,1.-abs(f.y)*30.)*max(0.,1.-abs(f.x)*3.))*tw*step(.55,r);
  col+=vec3(1.,.85,1.)*st*1.6;
  // borda: espuma clara e transparência suave
  float shore=1.-smoothstep(0.,1.1,vD);col+=vec3(1.,.7,1.)*shore*(.25+.15*sin(uT*2.+n*12.));
  float a=mix(.75,.95,smoothstep(.2,2.5,vD))*smoothstep(-.02,.25,vD);
  col=atmo(col,vW,fogColor,fogDensity);
  gl_FragColor=vec4(col,a);}`});

// faíscas de Shimmer subindo (animadas na GPU, sem custo de CPU)
const sparkMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:T22,uS:{value:innerHeight*.5}},
 vertexShader:`uniform float uT,uS;attribute vec4 aS;varying float vA;varying vec3 vC;
 void main(){float f=fract(uT*aS.w*.12+aS.z);vec3 p=position;float a=aS.x*6.283+uT*(.3+aS.y*.5);p.x+=cos(a)*(.5+f*1.5);p.z+=sin(a)*(.5+f*1.5);p.y+=f*(4.+aS.y*7.);
  vA=sin(f*3.1416)*(.55+.45*sin(uT*7.+aS.x*50.));vC=.62+.38*cos(6.2832*(aS.y+f*.4+vec3(0.,.33,.67)));vC=mix(vec3(1.,.45,.9),vC,.5)*2.2;
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=(.25+aS.z*.35)*uS/max(-mv.z,.1);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying float vA;varying vec3 vC;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float s=max(0.,1.-d*2.)+max(0.,1.-abs(c.x)*16.)*max(0.,1.-abs(c.y)*2.2)*.8+max(0.,1.-abs(c.y)*16.)*max(0.,1.-abs(c.x)*2.2)*.8;
  float a=s*vA;if(a<.01)discard;gl_FragColor=vec4(vC*a,a);}`});
addEventListener('resize',()=>{sparkMat.uniforms.uS.value=innerHeight*.5;});

for(const K of LAKES){
 const NR=26,NS=72,pos=[],dd=[],idx=[];
 for(let i=0;i<=NR;i++)for(let j=0;j<NS;j++){const r=i/NR*K.R*1.02,a=j/NS*6.283,x=K.x+Math.cos(a)*r,z=K.z+Math.sin(a)*r;pos.push(x-K.x,0,z-K.z);dd.push(K.L-groundH(x,z));}
 for(let i=0;i<NR;i++)for(let j=0;j<NS;j++){const a=i*NS+j,b=i*NS+(j+1)%NS,c=(i+1)*NS+j,d=(i+1)*NS+(j+1)%NS;idx.push(a,c,b,b,c,d);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aD',new THREE.Float32BufferAttribute(dd,1));g.setIndex(idx);
 const m=new THREE.Mesh(g,shimmerMat);m.position.set(K.x,K.L,K.z);m.renderOrder=2;m.frustumCulled=false;ROOT.add(m);K.mesh=m;
 // brilho rosado pairando sobre o lago (luz "falsa": aditivo, não recompila materiais)
 const hz=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(.9,.35,.8),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}));hz.scale.set(K.R*2.6,K.R*.9,1);hz.position.set(K.x,K.L+3,K.z);ROOT.add(hz);
 const N=Math.round(K.R*9),sp=new Float32Array(N*3),sa=new Float32Array(N*4);
 for(let i=0;i<N;i++){const a=R22()*6.283,r=Math.sqrt(R22())*K.R*.92;sp[i*3]=Math.cos(a)*r;sp[i*3+1]=0;sp[i*3+2]=Math.sin(a)*r;sa.set([R22(),R22(),R22(),.5+R22()],i*4);}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('aS',new THREE.BufferAttribute(sa,4));
 const pts=new THREE.Points(sg,sparkMat);pts.position.set(K.x,K.L,K.z);pts.frustumCulled=false;pts.renderOrder=3;ROOT.add(pts);}

// =====================================================================
//  2) MONTANHAS DE OBSIDIANA (com platô de árvores no topo)
// =====================================================================
const MTN=[];
{const N=6,a0=R22()*6.283;
 for(let k=0;k<N*6&&MTN.length<N;k++){const a=a0+k*(6.283/N)+rr(-.25,.25),r=rr(300,500),x=Math.cos(a)*r,z=Math.sin(a)*r,R=rr(68,96);
  if(!farFromCore(x,z,R+50)||!xwClear(x,z,R*.6))continue;
  if(MTN.some(m=>Math.hypot(m.x-x,m.z-z)<m.R+R+60)||LAKES.some(K=>Math.hypot(K.x-x,K.z-z)<K.R+R+25))continue;
  if(ISLANDS.some(I=>Math.hypot(I.x-x,I.z-z)<I.r+R*.6&&I.y-I.depth<groundH(x,z)+150))continue;
  {const sa=R22()*6.283;MTN.push({x,z,R,H:R*rr(.72,.98),base:groundH(x,z)-5,tp:rr(.17,.23),seed:R22()*100,ox:Math.cos(sa)*R*.38,oz:Math.sin(sa)*R*.38,sh:rr(.35,.55)});}}}
// Cordilheira da Fratura (rework): em vez de cone, cristas de ruído multifractal "ridged" (1-|n|) com o
// domínio distorcido; envelope com sopé largo (curva de potência 2,1); pico duplo; degraus de rocha
// (estratos) que viram platôs para pousar; tudo dentro do mesmo raio R*1,2 (os rios do upd-34 contam com isso).
function mtnRaw(M,x,z){const dx=x-M.x,dz=z-M.z;if(Math.hypot(dx,dz)>M.R*1.2+.01)return -1e9;const S=M.R;
 const wx=dx+noise2(x*.009+M.seed,z*.009)*S*.26,wz=dz+noise2(x*.009,z*.009+M.seed+9)*S*.26,a=Math.atan2(wz,wx);
 const j=1+.18*noise2(Math.cos(a)*1.3+M.seed,Math.sin(a)*1.3)+.05*noise2(x*.03,z*.03),d=Math.hypot(wx,wz)/S/j;
 if(d>=1)return M.base-(d-1)*30;
 // ridged multifractal: cada oitava pesa pela anterior → cristas afiadas e conectadas, ravinas entre elas
 let rg=0,amp=1,f=1/(S*.42),w=1;const ux=wx+M.seed*13,uz=wz-M.seed*7;
 for(let i=0;i<5;i++){let n=1-Math.abs(noise2(ux*f,uz*f));n=n*n*w;w=clamp(n*1.8,0,1);rg+=n*amp;f*=2.15;amp*=.48;}
 const rn=clamp(rg/1.45,0,1.2);
 // envelope: sopé largo + segundo cume deslocado (o maciço não é simétrico)
 let env=Math.pow(1-d,.85);{const sx=dx-M.ox,sz=dz-M.oz,q=(sx*sx+sz*sz)/(S*S*.12);env=Math.max(env,(.55+M.sh*.5)*Math.exp(-q)*(1-smooth(.7,1,d)));}
 const sv=env*(.5+.62*rn);
 let h=M.H*1.18*Math.pow(sv,2.1)+noise2(x*.045+M.seed,z*.045)*3.2*Math.sin(Math.PI*Math.min(env,1));
 // estratos: degraus suaves a cada 6,5 m (platôs intermediários) + a ondulação senoidal do roteiro
 {const st=6.5,q=h/st,k=Math.floor(q),fr=q-k,c=fr*fr*fr,tt=(k+c/(c+(1-fr)*(1-fr)*(1-fr)))*st;h=lerp(h,tt,.5*smooth(8,20,h));}
 h+=Math.sin(h*.45)*.65*Math.min(h/18,1);
 h+=noise2(x*.13,z*.13)*1.1*env+Math.abs(noise2(x*.31,z*.31))*.5+5*smooth(1,.78,d);
 return M.base+h;}
// inclinação local (para plantar árvores e grama só onde dá para pousar)
function mtnSlope(M,x,z){const e=1.5;return Math.hypot(mtnRaw(M,x+e,z)-mtnRaw(M,x-e,z),mtnRaw(M,x,z+e)-mtnRaw(M,x,z-e))/(2*e);}
const mtnH=(x,z)=>{let h=-1e9;for(const M of MTN){const v=mtnRaw(M,x,z);if(v>h)h=v;}return h;};
const obsMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.18,flatShading:true,emissive:0xffffff,emissiveIntensity:1});
obsMat.onBeforeCompile=sh=>{sh.uniforms.uT=T22;
 sh.vertexShader='varying vec3 vW22;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vW22=(modelMatrix*vec4(transformed,1.)).xyz;');
 sh.fragmentShader='uniform float uT;varying vec3 vW22;\nfloat oh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat on(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(oh(i),oh(i+vec2(1,0)),f.x),mix(oh(i+vec2(0,1)),oh(i+vec2(1,1)),f.x),f.y);}\n'+
  sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {float v=abs(on(vW22.xz*.05+vW22.y*.03)-.5)+abs(on(vW22.xz*.11-vW22.y*.06+7.)-.5)*.5;float vein=1.-smoothstep(.0,.035,v);
   float pul=.65+.35*sin(uT*1.2+vW22.y*.08);
   vec3 vd=normalize(vViewPosition);float fr=pow(1.-abs(dot(normal,vd)),3.);
   totalEmissiveRadiance=vec3(.75,.16,1.2)*vein*pul*.32+vec3(.51,.55,.97)*fr*.42;}`);};
obsMat.customProgramCacheKey=()=>'obs22';
const trunk22=trunkMat.clone();trunk22.color.set(0x2e2240);
const TR22=[],GR22=[],CR22=[];
for(const M of MTN){
 const NR=96,NS=240,pos=[],col=[],idx=[];
 for(let i=0;i<=NR;i++)for(let j=0;j<NS;j++){const r=Math.pow(i/NR,1.15)*M.R*1.199,a=j/NS*6.283,x=M.x+Math.cos(a)*r,z=M.z+Math.sin(a)*r,y=Math.max(M.base-40,mtnRaw(M,x,z));
  pos.push(x-M.x,y,z-M.z);const top=r<M.R*M.tp*.95,n=noise2(x*.08,z*.08)*.5+.5;
  if(top)col.push(.05+.03*n,.02,.1+.05*n);else{const k=.018+.03*n;col.push(k*.8,k*.6,k*1.25);}}
 for(let i=0;i<NR;i++)for(let j=0;j<NS;j++){const a=i*NS+j,b=i*NS+(j+1)%NS,c=(i+1)*NS+j,d=(i+1)*NS+(j+1)%NS;idx.push(a,b,c,b,d,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 {const nr=g.attributes.normal,cc=g.attributes.color,ps=g.attributes.position;
  const MOSS=[.18,.063,.396],DUST=[.66,.33,.97],BAS1=[.118,.106,.294],BAS2=[.192,.18,.506],OBS=[.059,.039,.122],CY=[.15,.75,.95],K=.62,mix3=(A,B,t)=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(A[2],B[2],t)];
  for(let i=0;i<nr.count;i++){const ny=nr.getY(i),wy=ps.getY(i),y=wy-M.base,px=ps.getX(i)+M.x,pz=ps.getZ(i)+M.z,n=noise2(px*.09,pz*.09)*.5+.5,n2=noise2(px*.31,pz*.31)*.5+.5;
   // encosta média: basalto estratificado, alternando ardósia/índigo a cada camada de 6,5 m
   const band=((Math.floor((y+noise2(px*.04,pz*.04)*1.6)/6.5)%2)+2)%2;let c=mix3(band?BAS2:BAS1,band?BAS1:BAS2,.25*n);
   // topo e platôs: musgo cósmico com poeira estelar luminosa e cristais ciano nas bordas dos degraus
   const flat=smooth(.74,.84,ny);c=mix3(c,MOSS,flat);if(n2>.8)c=mix3(c,DUST,flat*smooth(.8,.95,n2));
   const edge=smooth(.7,.78,ny)*(1-smooth(.8,.86,ny));if(n>.72)c=mix3(c,CY,edge*.6);
   // paredes íngremes: obsidiana fraturada
   c=mix3(c,OBS,1-smooth(.38,.46,ny));
   // pé da montanha mais escuro, cume um pouco mais claro (leitura da silhueta)
   const hk=clamp(y/M.H,0,1.2),lum=K*(.75+.45*hk)*(.85+.3*n);cc.setXYZ(i,c[0]*lum,c[1]*lum,c[2]*lum);}cc.needsUpdate=true;}
 const m=new THREE.Mesh(g,obsMat);m.position.set(M.x,0,M.z);m.castShadow=m.receiveShadow=true;ROOT.add(m);
 // árvores no platô
 {const _T=[];const top=M.R*M.tp*.8;for(let k=0,n=5+(R22()*5|0);k<n;k++){const a=R22()*6.283,r=Math.sqrt(R22())*top,x=M.x+Math.cos(a)*r,z=M.z+Math.sin(a)*r;
  if(_T.some(t=>Math.hypot(t.x-x,t.z-z)<5))continue;_T.push({x,z,s:rr(.9,1.5),rot:R22()*6.283});}
  for(let k=0;k<1800;k++){R22();R22();}}
 {const RT=mulberry32(Math.floor(M.seed*1e4)+7);
  for(let k=0,n=0,want=8+(RT()*7|0);k<400&&n<want;k++){const a=RT()*6.283,r=Math.sqrt(RT())*M.R*.85,x=M.x+Math.cos(a)*r,z=M.z+Math.sin(a)*r;
   if(mtnRaw(M,x,z)<M.base+14||mtnSlope(M,x,z)>.45||TR22.some(t=>Math.hypot(t.x-x,t.z-z)<5))continue;TR22.push({x,y:mtnRaw(M,x,z)-.2,z,s:.9+RT()*.6,rot:RT()*6.283});n++;}
  for(let k=0,n=0;k<6000&&n<1800;k++){const a=RT()*6.283,r=Math.sqrt(RT())*M.R*.95,x=M.x+Math.cos(a)*r,z=M.z+Math.sin(a)*r;if(mtnRaw(M,x,z)<M.base+8||mtnSlope(M,x,z)>.4)continue;GR22.push([x,mtnRaw(M,x,z),z]);n++;}}
 // cristais de obsidiana espetados nas encostas
 for(let k=0;k<14;k++){const a=R22()*6.283,r=M.R*rr(.3,.85),x=M.x+Math.cos(a)*r,z=M.z+Math.sin(a)*r,y=mtnRaw(M,x,z);
  CR22.push(m4.compose(p4.set(x,y-.5,z),q4.setFromEuler(e4.set(Math.cos(a)*rr(.2,.7),R22()*6,Math.sin(a)*rr(.2,.7))),s4.set(1,rr(1.4,2.4),1).multiplyScalar(rr(1.2,2.6))).clone());}}

// =====================================================================
//  3) ILHAS NOVAS — mais altas (290–430 m) e com corpo bem mais profundo
// =====================================================================
const NEWI=[];
{for(let k=0;k<400&&NEWI.length<7;k++){const a=R22()*6.283,r=rr(170,540),x=Math.cos(a)*r,z=Math.sin(a)*r,I={x,z,y:rr(290,430),r:rr(32,62),depth:0,u22:1};I.depth=I.r*rr(1.9,2.6);
  if(ISLANDS.some(J=>Math.hypot(J.x-x,J.z-z)<J.r+I.r+45))continue;if(MTN.some(M=>Math.hypot(M.x-x,M.z-z)<M.R+I.r))continue;
  NEWI.push(I);ISLANDS.push(I);}}
let bodyMat=null,crysMat=null;XWORLD.traverse(o=>{const m=o.material;if(!m||!m.customProgramCacheKey)return;const k=m.customProgramCacheKey();if(k==='isBody21'&&!bodyMat)bodyMat=m;if(k==='isCrys'&&!crysMat)crysMat=m;});
bodyMat=bodyMat||new THREE.MeshStandardMaterial({color:0x3a2650,roughness:.9,flatShading:true,emissive:0x3a0a60,emissiveIntensity:.6});crysMat=crysMat||crysPurp;
const CORE22=[],SAT22=[],CRI=[];
for(const I of NEWI){
 // topo
 const rg=new THREE.RingGeometry(.01,I.r,56,18);rg.rotateX(-Math.PI/2);const ps=rg.attributes.position,cl=new Float32Array(ps.count*3);
 for(let i=0;i<ps.count;i++){const x=ps.getX(i)+I.x,z=ps.getZ(i)+I.z,d=Math.hypot(ps.getX(i),ps.getZ(i))/I.r,n=noise2(x*.05,z*.05)*.5+.5,e=smooth(.85,1,d)*.6;ps.setY(i,islandTop(I,x,z));
  cl[i*3]=lerp(lerp(.05,.11,n),.03,e);cl[i*3+1]=lerp(.02,.01,e);cl[i*3+2]=lerp(lerp(.1,.2,n),.06,e);}
 rg.setAttribute('color',new THREE.BufferAttribute(cl,3));rg.computeVertexNormals();
 const top=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));top.position.set(I.x,0,I.z);top.receiveShadow=true;ROOT.add(top);
 // corpo em camadas escalonadas + espinha central longa (ilha "alta")
 const pts=[],N=30,TE=.8;for(let k=0;k<=N;k++){const t=k/N*TE,f=t*7-Math.floor(t*7);const r=I.r*(1.02-.98*Math.pow(t,.8))*(1-.09*(f*f*(3-2*f)));pts.push(new THREE.Vector2(Math.max(.01,r),.5-t*I.depth));}
 const rb=pts[N].x,yb=.5-TE*I.depth;pts.push(new THREE.Vector2(rb*.5,yb-.08*I.depth),new THREE.Vector2(.01,yb-.2*I.depth));pts.reverse();
 const lg=new THREE.LatheGeometry(pts,32),lp=lg.attributes.position;
 for(let i=0;i<lp.count;i++){const x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i),n=1+noise2(x*.06+I.x*.1,z*.06+y*.05)*.22;lp.setXYZ(i,x*n,y,z*n);}
 const parts=[lg];const tipY=yb-.2*I.depth;
 for(let k=0;k<7;k++){const a=k/7*6.283+rr(-.4,.4),o=rb*rr(.3,.9),len=I.depth*rr(.12,.32),rad=rb*rr(.15,.3);const c=new THREE.ConeGeometry(rad,len,6,3,true);c.rotateX(Math.PI);c.translate(0,-len/2,0);c.rotateX(rr(-.25,.25));c.rotateZ(rr(-.25,.25));c.translate(Math.cos(a)*o,yb+1,Math.sin(a)*o);parts.push(c);}
 parts.forEach(p=>{if(!p.attributes.normal)p.computeVertexNormals();});
 const body=new THREE.Mesh(mergeGeos(parts.map(p=>{p.computeVertexNormals();return p;})),bodyMat);body.position.set(I.x,I.y,I.z);body.castShadow=true;ROOT.add(body);
 // núcleo energético na ponta + detritos orbitando
 const tp=new V3(I.x,I.y+tipY-3,I.z),cs=1.6+I.r/35;
 const core=new THREE.Mesh(new THREE.OctahedronGeometry(cs,0),new THREE.MeshBasicMaterial({color:R22()<.5?C(2.6,.8,3.2):C(.9,2.6,3.2)}));core.position.copy(tp);ROOT.add(core);
 const cg=glowSprite(C(1.4,.5,2.4),cs*10);cg.position.copy(tp);ROOT.add(cg);CORE22.push({m:core,g:cg,s0:cs*10,ph:R22()*6.283});
 // cristais nas fendas e pendurados
 for(let k=0,n=Math.round(I.r/2.6);k<n;k++){const t=rr(.06,.7),y=I.y+.5-t*I.depth*TE,a=R22()*6.283,r=islandRadAt({...I,depth:I.depth*TE},y)*.9,s=rr(1,2.6)*(.5+I.r/80);
  CRI.push(m4.compose(p4.set(I.x+Math.cos(a)*r,y,I.z+Math.sin(a)*r),q4.setFromUnitVectors(UP,new V3(Math.cos(a),-rr(.1,.8),Math.sin(a)).normalize()),s4.set(s,s*rr(1.3,2.2),s)).clone());}
 // rochas satélites
 for(let k=0,n=4+(R22()*4|0);k<n;k++)SAT22.push({I,R:I.r*rr(1.15,1.6),y:I.y-rr(0,I.depth*.6),a0:R22()*6.283,w:rr(.015,.05)*(R22()<.5?-1:1),s:rr(1.6,4.2)*(.5+I.r/90),sp:rr(.1,.4)});
 // árvores e grama
 for(let k=0,n=Math.round(I.r/5);k<n;k++){const a=R22()*6.283,r=Math.sqrt(R22())*I.r*.8,x=I.x+Math.cos(a)*r,z=I.z+Math.sin(a)*r;TR22.push({x,y:islandTop(I,x,z)-.2,z,s:rr(.9,1.5),rot:R22()*6.283});}
 for(let k=0,n=Math.round(I.r*I.r*.9);k<n;k++){const a=R22()*6.283,r=Math.sqrt(R22())*I.r*.95,x=I.x+Math.cos(a)*r,z=I.z+Math.sin(a)*r;GR22.push([x,islandTop(I,x,z),z]);}}

// ---------- instâncias: árvores (tronco escuro + copas), grama, cristais, satélites ----------
const inst=(geo,mat,arr,fn)=>{const im=new THREE.InstancedMesh(geo,mat,Math.max(1,arr.length));arr.forEach((v,i)=>im.setMatrixAt(i,fn?fn(v,i):v));im.count=arr.length;im.frustumCulled=false;im.userData.u22=1;ROOT.add(im);return im;};
if(TR22.length){const LB=[],LP=[];
 inst(trunkGeo,trunk22,TR22,t=>m4.compose(p4.set(t.x,t.y,t.z),q4.setFromEuler(e4.set(rr(-.06,.06),t.rot,rr(-.06,.06))),s4.setScalar(t.s)).clone()).castShadow=true;
 TR22.forEach(t=>{const tm=m4.compose(p4.set(t.x,t.y,t.z),q4.setFromEuler(e4.set(0,t.rot,0)),s4.setScalar(t.s)).clone();
  BLOBS.forEach(b=>{const lp=new V3(b[0],b[1],b[2]).applyMatrix4(tm),r=b[3]*t.s*rr(.9,1.15);(R22()<.5?LB:LP).push(new THREE.Matrix4().compose(lp,q4.setFromEuler(e4.set(0,R22()*6,0)).clone(),new V3(r,r,r)));});});
 inst(leafGeo,leafBlue,LB);inst(leafGeo,leafPurp,LP);
 // as árvores novas também bloqueiam o jogador (mesma lista que a colisão usa)
 TR22.forEach(t=>TREES.push(t));}
if(GR22.length){const im=new THREE.InstancedMesh(grassGeo,grassMat,GR22.length);im.frustumCulled=false;im.userData.u22=1;const a=im.instanceMatrix.array;GR22.forEach(([x,y,z],k)=>writeBlade(a,k,x,y,z,R22()*6.28,1+R22()*.5,.3+R22()*.55));ROOT.add(im);}
inst(crystalGeo,crysPurp,CR22);inst(crystalGeo,crysMat,CRI);
const satGeo=new THREE.DodecahedronGeometry(1,0),satIM=inst(satGeo,bodyMat,SAT22.map(()=>new THREE.Matrix4()));

// ---------- colisão ----------
{const gg=getGround;getGround=function(x,z,y){let g=gg(x,z,y);if(voidMode)return g;
  for(const M of MTN){if(Math.abs(x-M.x)>M.R*1.2||Math.abs(z-M.z)>M.R*1.2)continue;const h=mtnRaw(M,x,z);if(h>g&&(y===undefined||y>=h-3))g=h;}
  for(const K of LAKES){const d=Math.hypot(x-K.x,z-K.z);if(d<K.R&&g<K.L-1.1&&(y===undefined||y>K.L-1.6))g=K.L-1.1;}   // o Shimmer é raso: dá pé até a cintura
  return g;};}
{const ip=islandPush;islandPush=function(p,pad){let hit=ip(p,pad);if(voidMode)return hit;
  for(const M of MTN){const dx=p.x-M.x,dz=p.z-M.z,d=Math.hypot(dx,dz);if(d>M.R*1.2||d<.01)continue;const h=mtnRaw(M,p.x,p.z);if(p.y>=h-3)continue;
   let lo=d,hi=M.R*1.2;for(let k=0;k<14;k++){const mid=(lo+hi)/2;if(mtnRaw(M,M.x+dx/d*mid,M.z+dz/d*mid)<=p.y+1)hi=mid;else lo=mid;}
   p.x=M.x+dx/d*hi;p.z=M.z+dz/d*hi;hit=true;}
  return hit;};}

// ---------- animação ----------
let pinT=0;
U_TICKS.push(function w22Tick(dt){const t=clock.elapsedTime;T22.value=t;
 CORE22.forEach(c=>{c.m.rotation.y+=dt*.8;c.m.rotation.x=Math.sin(t*.5+c.ph)*.4;c.g.scale.setScalar(c.s0*(.85+.25*Math.sin(t*2.2+c.ph)));});
 SAT22.forEach((s,i)=>{const a=s.a0+t*s.w;m4.compose(p4.set(s.I.x+Math.cos(a)*s.R,s.y+Math.sin(t*.6+i)*1.5,s.I.z+Math.sin(a)*s.R),q4.setFromEuler(e4.set(t*s.sp,t*s.sp*.7,0)),s4.setScalar(s.s));satIM.setMatrixAt(i,m4);});
 satIM.instanceMatrix.needsUpdate=true;
 // jogador dentro do Shimmer: brilha e solta faíscas iridescentes
 const K=inLake(P.pos.x,P.pos.y,P.pos.z,.4);
 if(K&&!P.dead){pinT+=dt;if(Math.random()<.8){const h=Math.random();emit(P.pos.x+rnd(-.7,.7),K.L+.1,P.pos.z+rnd(-.7,.7),rnd(-1,1),rnd(2,5),rnd(-1,1),C(2.4,.9+h*1.2,2.6-h),.35,rnd(.6,1.1),-1,1.5);}
  if(pinT>.25&&Math.hypot(P.vel.x,P.vel.z)>3){pinT=0;burst(v3(P.pos.x,K.L+.2,P.pos.z),C(2.6,.8,2.4),8,3,.6,.4);}}});
window.W22={LAKES,MTN,NEWI,mtnH};
}
