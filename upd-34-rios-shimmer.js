'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 34 — BIOMA: RIOS DE SHIMMER & TERRAS DA FRATURA (+ árvores realistas nas montanhas/ilhas novas)
//  · RIOS: 3 rios de Shimmer nascem ao pé das montanhas de obsidiana (upd-22), cortam as planícies e despencam no
//    abismo da borda; o do norte deságua ao lado do Mirante da Fenda Norte, sob o Buraco Negro. O leito é escavado
//    no terreno (HG) e o líquido é prismático: Ciano Estelar #38BDF8 · Magenta Etéreo #E879F9 · Violeta Pastel #C084FC
//    · Ouro Líquido #FDE047, com poeira estelar subindo. Margens cristalizadas (terreno tingido + Cristais de Shimmer).
//  · CACHOEIRAS de Shimmer caindo de 4 ilhas, com poça no chão e CORRENTE ASCENDENTE de voo.
//  · MECÂNICAS
//    - Faseamento Estelar: atravessar o rio com DASH ou correndo/voando rente à superfície → 3,5 s etéreo
//      (translúcido, voo regenera 2×, imune à areia lenta do Aethelgard, atravessa as barreiras cristalinas).
//    - Afundamento Dimensional: ficar parado dentro do rio por 2 s (fora de luta) → cai numa Gruta Subterrânea de
//      Shimmer com cristais ocultos; o gêiser do centro (ou 40 s) lança o jogador de volta, na altura das ilhas.
//    - Nascentes de Transmutação (3, no começo de cada rio): E → 300 Fragmentos viram 1 Catalisador Temporal (máx. 3),
//      gasto sozinho na próxima luta contra o Aethelgard (upd-35: Blindagem de Engrenagens anulada).
//    - Cristais de Shimmer nas margens: golpear com a ETERNIDADE → +30–60 Fragmentos e +20% de Raiva e Adrenalina
//      (renascem em 75 s). As "Fusões" do roteiro são os Fragmentos Aúricos, a moeda do jogo.
//  · POIs: Nascente Central (anel de Shimmer na cratera sob a plataforma), Ruínas do Cronômetro Partido (engrenagens
//    meio submersas num rio), Anel Orbital Dourado (atravessar voando: voo cheio, impulso e orbes de Fragmentos),
//    pontes de luz do Arquipélago (ilhas 2↔5 e 2↔6, onde estão os orbes do Protocolo Ômega), 2 ruínas seladas por
//    barreira cristalina (relíquia de 400 Fragmentos) e o Mirante da Fenda Norte (píer de obsidiana rúnica).
//  · ÁRVORES: as árvores das montanhas e ilhas do upd-22 ainda usavam a copa antiga (bolas); agora usam o modelo
//    realista do upd-6 (galhos recursivos, folhagem em planos cruzados e vento).
//  Ajuste rápido: SH_CFG.  Teste: window.W34 (rios, cristais…), W34.cave() entra na gruta, W34.phase() faseia.
// =====================================================================
{
const SH_CFG={phase:3.5,flyRegen:2,sinkHold:2,catCost:300,catMax:3,crys:{min:30,max:60,respawn:75,gain:20},
 ring:{cd:25,orbs:4,orb:10},ruin:400,cave:{cd:45,shard:12,launch:118,max:40},lift:{acc:90,max:26}};
const R34=mulberry32(20261208),rr=(a,b)=>a+R34()*(b-a);
const T34={value:0};
const ROOT=new THREE.Group();XWORLD.add(ROOT);
const FP=THREE.ShaderChunk.fog_pars_fragment,ATMO=FP.slice(FP.indexOf('const vec3 SUN_DIR'),FP.indexOf('\n#else'));
const FOGU=grassMat.uniforms;
const W22=window.W22||{LAKES:[],MTN:[],NEWI:[]};
const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),s4=new V3(),p4=new V3(),e4=new THREE.Euler();
const PAL=[C(.35,1.9,2.9),C(2.6,.7,2.8),C(1.9,1.1,2.9),C(2.9,2.4,.6)];   // ciano · magenta · violeta · ouro (HDR p/ o bloom)
const lsN=(k,d)=>{const v=parseInt(LS.get(k));return isNaN(v)?d:v;};
const bossOn=()=>!!(G.boss&&G.boss.active);

// =====================================================================
//  1) ÁRVORES REALISTAS nas montanhas e ilhas do upd-22
// =====================================================================
{const old=[];XWORLD.traverse(o=>{if(o.isInstancedMesh&&o.userData.u22&&(o.material===leafBlue||o.material===leafPurp||o.geometry===trunkGeo))old.push(o);});
 const tr=old.find(o=>o.geometry===trunkGeo);
 if(tr&&typeof T_VAR!=='undefined'){const L=[];
  for(let i=0;i<tr.count;i++){tr.getMatrixAt(i,m4);m4.decompose(p4,q4,s4);e4.setFromQuaternion(q4,'YXZ');L.push({x:p4.x,y:p4.y,z:p4.z,s:s4.y,rot:e4.y});}
  const CH={},TP=[0x8a4dff,0xc44be8,0x4f6bff,0xa65cff,0x2fa9d8],col=new THREE.Color();
  L.forEach((t,i)=>{const v=(i*7+(Math.abs(t.x)|0))%3,key=v+'|'+Math.round(t.x/140)+'|'+Math.round(t.z/140);(CH[key]=CH[key]||{v,L:[]}).L.push(t);});
  for(const key in CH){const c=CH[key],V=T_VAR[c.v],n=c.L.length,ctr=new V3(),box=new THREE.Box3();
   c.L.forEach(t=>box.expandByPoint(p4.set(t.x,t.y+5*t.s,t.z)));box.getCenter(ctr);let R=0;c.L.forEach(t=>{R=Math.max(R,p4.set(t.x,t.y+5*t.s,t.z).distanceTo(ctr)+V.R*t.s*1.3);});
   const mk=(geo,mat)=>{const g=new THREE.BufferGeometry();for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);g.boundingSphere=new THREE.Sphere(ctr.clone(),R);
    const im=new THREE.InstancedMesh(g,mat,n);im.castShadow=im.receiveShadow=true;im.userData.u34=1;return im;};
   const tm=mk(V.trunk,u_tTrunkM),lm=mk(V.leaf,u_tLeafM);lm.customDepthMaterial=u_tDepth;
   c.L.forEach((t,i)=>{q4.setFromEuler(e4.set(rr(-.05,.05),t.rot,rr(-.05,.05)));m4.compose(p4.set(t.x,t.y,t.z),q4,s4.set(t.s,t.s,t.s));tm.setMatrixAt(i,m4);lm.setMatrixAt(i,m4);
    col.setHex(TP[R34()*TP.length|0]).offsetHSL(rr(-.02,.02),0,rr(-.04,.06)).multiplyScalar(1.35);lm.setColorAt(i,col);});
   ROOT.add(tm,lm);}
  old.forEach(o=>{if(o.parent)o.parent.remove(o);});}}

// =====================================================================
//  2) RIOS: traçado, nível, leito escavado no terreno
// =====================================================================
const aN=Math.atan2(BH_DIR.z,BH_DIR.x);
const SPR=[];                       // "norte" = sob o Buraco Negro
const nearMtn=(x,z,pad)=>W22.MTN.some(M=>Math.hypot(x-M.x,z-M.z)<M.R*1.25+pad);
const nearLake=(x,z,pad)=>W22.LAKES.some(K=>Math.hypot(x-K.x,z-K.z)<K.R+pad);
const nearRiv=(x,z,pad)=>SPR.some(S=>S.pts.some(p=>Math.abs(p[0]-x)<pad&&Math.abs(p[1]-z)<pad&&Math.hypot(p[0]-x,p[1]-z)<pad));
const blocked=(x,z)=>{const r=Math.hypot(x,z);return r<250||nearRiv(x,z,30)||nearMtn(x,z,10)||nearLake(x,z,14)||Math.hypot(x-ARENA1.x,z-ARENA1.z)<ARENA1.r+40||!xwClear(x,z,10);};
function riverPath(sx,sz,tx,tz){const pts=[[sx,sz]],step=6,wob=R34()*6.28;let x=sx,z=sz,h=Math.atan2(tz-z,tx-x);
 for(let i=0;i<260;i++){const r=Math.hypot(x,z),want=Math.atan2(tz-z,tx-x)+Math.sin(i*.08+wob)*.5;let best=null,bs=1e9;
  for(const o of [0,.25,-.25,.5,-.5,.8,-.8,1.15,-1.15,1.5,-1.5]){const a=h+o;let ok=true,hs=0;
   for(let k=1;k<=4;k++){const px=x+Math.cos(a)*step*k,pz=z+Math.sin(a)*step*k;if(r<560&&blocked(px,pz)){ok=false;break;}hs+=groundH(px,pz);}
   if(!ok)continue;const sc=Math.abs(wrapA(a-want))*3+Math.abs(o)*1.2+hs*.012;if(sc<bs){bs=sc;best=a;}}
  if(best===null)break;h+=clamp(wrapA(best-h),-.22,.22);x+=Math.cos(h)*step;z+=Math.sin(h)*step;pts.push([x,z]);
  if(Math.hypot(x,z)>665||groundH(x,z)<-140)break;}
 return pts;}
// nascentes: pé de cada montanha, do lado mais livre; o rio 0 vai para o norte

{const C0=[];for(const M of W22.MTN)for(let k=0;k<10;k++){const a=k/10*6.283,x=M.x+Math.cos(a)*(M.R*1.3+16),z=M.z+Math.sin(a)*(M.R*1.3+16),r=Math.hypot(x,z);
  if(r<265||r>530||blocked(x,z))continue;C0.push({x,z,M});}
 if(!C0.length)[[-330,330],[360,-60],[-200,-420]].forEach(([x,z])=>C0.push({x,z,M:null}));
 const used=new Set(),tries=[{ta:aN-.08,north:1},{ta:null},{ta:null}];window.W34DBG=[];
 for(const T of tries){
  // candidatos em ordem de preferência; o primeiro que der um rio de verdade (≥ 25 trechos e chegando à borda) fica
  const L=C0.filter(c=>!(c.M&&used.has(c.M))&&!SPR.some(s=>Math.hypot(s.x-c.x,s.z-c.z)<160)).map(c=>{const ca=Math.atan2(c.z,c.x),r=Math.hypot(c.x,c.z);
   return {c,sc:T.ta!==null?Math.abs(Math.abs(wrapA(ca-T.ta))-.55)+Math.max(0,r-380)/60:-Math.min(...SPR.map(s=>Math.hypot(s.x-c.x,s.z-c.z)),999)+R34()*40};}).sort((a,b)=>a.sc-b.sc);
  for(const {c} of L.slice(0,10)){const ca=Math.atan2(c.z,c.x),ta=T.ta!==null?T.ta:ca+(R34()<.5?.7:-.7);
   const pts=riverPath(c.x,c.z,Math.cos(ta)*720,Math.sin(ta)*720),ok=pts.length>=25&&Math.hypot(...pts[pts.length-1])>=600;
   W34DBG.push({north:!!T.north,ini:[c.x|0,c.z|0],n:pts.length,fim:Math.hypot(...pts[pts.length-1])|0,ok});
   if(!ok)continue;if(c.M)used.add(c.M);SPR.push({x:c.x,z:c.z,pts,north:!!T.north});break;}}}
const RIV=SPR.map((S,ri)=>{const P=S.pts,n=P.length,g=P.map(p=>groundH(p[0],p[1])),L=new Array(n),hw=new Array(n),len=[0];
 L[0]=g[0]-.9;for(let i=1;i<n;i++)L[i]=Math.min(L[i-1]+.1,g[i]-.9);
 for(let it=0;it<3;it++)for(let i=1;i<n-1;i++)L[i]=Math.min((L[i-1]+L[i]*2+L[i+1])/4,g[i]-.9);
 for(let i=0;i<n;i++){hw[i]=lerp(5,8.5,i/(n-1))*(1+.15*Math.sin(i*.31+ri))*Math.min(1,.55+i*.09);if(i)len.push(len[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));}
 return {ri,P,L,hw,len,n,north:S.north};});
// índice espacial dos segmentos
const RH={},RCELL=30,rKey=(ix,iz)=>ix*10007+iz;
RIV.forEach(R=>{for(let i=0;i<R.n-1;i++){const a=R.P[i],b=R.P[i+1],m=Math.max(R.hw[i],R.hw[i+1])*1.9;
 for(let ix=Math.floor((Math.min(a[0],b[0])-m)/RCELL);ix<=Math.floor((Math.max(a[0],b[0])+m)/RCELL);ix++)for(let iz=Math.floor((Math.min(a[1],b[1])-m)/RCELL);iz<=Math.floor((Math.max(a[1],b[1])+m)/RCELL);iz++)(RH[rKey(ix,iz)]=RH[rKey(ix,iz)]||[]).push([R,i]);}});
const RQ={d:0,s:0,L:0,hw:0,R:null};
function riverAt(x,z){const l=RH[rKey(Math.floor(x/RCELL),Math.floor(z/RCELL))];if(!l)return null;let bd=1e9;
 for(const [R,i] of l){const a=R.P[i],b=R.P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
  if(d<bd){bd=d;RQ.d=d;RQ.s=i+t;RQ.R=R;}}
 const R=RQ.R,i=Math.min(R.n-2,RQ.s|0),f=RQ.s-i;RQ.L=lerp(R.L[i],R.L[i+1],f);RQ.hw=lerp(R.hw[i],R.hw[i+1],f);return RQ;}
const rPt=(R,s)=>{const i=Math.min(R.n-2,Math.max(0,s|0)),f=s-i;return [lerp(R.P[i][0],R.P[i+1][0],f),lerp(R.P[i][1],R.P[i+1][1],f)];};
const rDir=(R,s)=>{const i=Math.min(R.n-2,Math.max(0,s|0)),a=R.P[i],b=R.P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l];};
// escava o leito, ergue bermas e cristaliza as margens (cor)
{const ps=tGeo.attributes.position,cl=tGeo.attributes.color;let ch=false;
 for(let i=0;i<ps.count;i++){const x=ps.getX(i),z=ps.getZ(i),h=ps.getY(i);let h1=h,k=0;
  const q=riverAt(x,z);
  if(q&&q.d<=q.hw*1.75){if(q.d<q.hw){const u=q.d/q.hw;h1=q.L-.7-2.4*(1-u*u);}else h1=lerp(q.L+.5,h,smooth(q.hw,q.hw*1.75,q.d));k=1-smooth(q.hw*.8,q.hw*1.75,q.d);}
  // bacia da nascente
  for(const R of RIV){const ds=Math.hypot(x-R.P[0][0],z-R.P[0][1]);if(ds>=13)continue;h1=ds<8.5?Math.min(h1,R.L[0]-.7-2.4*(1-(ds/8.5)**2)):Math.min(h1,lerp(R.L[0]+.5,h,smooth(8.5,13,ds)));k=Math.max(k,1-smooth(7,13,ds));}
  if(h1===h&&!k)continue;ps.setY(i,h1);HG[i]=h1;ch=true;
  if(cl&&k)cl.setXYZ(i,lerp(cl.getX(i),.12,k*.7),lerp(cl.getY(i),.06,k*.7),lerp(cl.getZ(i),.2,k*.7));}
 if(ch){ps.needsUpdate=true;if(cl)cl.needsUpdate=true;tGeo.computeVertexNormals();}}
// some com o que ficou dentro do rio (árvores, flores, cristais pequenos, grama)
const inRiver=(x,y,z,pad)=>{const q=riverAt(x,z);return !!(q&&q.d<q.hw*1.25&&y<q.L+(pad||3)&&y>q.L-14);};
{const Z=new THREE.Matrix4().makeScale(0,0,0),L=[];scene.traverse(o=>{if(o.isInstancedMesh&&!o.userData.u34)L.push(o);});
 for(const o of L){const gr=!!(o.material&&o.material.uniforms&&o.material.uniforms.uPlayer);let c=false;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);p4.setFromMatrixPosition(m4);if(!inRiver(p4.x,p4.y,p4.z))continue;
   if(gr){const a=o.instanceMatrix.array,b=i*16;a[b+4]=a[b+5]=a[b+6]=0;}else o.setMatrixAt(i,Z);c=true;}
  if(c)o.instanceMatrix.needsUpdate=true;}
 for(let i=TREES.length-1;i>=0;i--){const t=TREES[i];if(t.rot!==0&&inRiver(t.x,t.y,t.z,1))TREES.splice(i,1);}}
{const rb=rebuildGrass;rebuildGrass=function(){const r=rb.apply(this,arguments);if(!RIV.length)return r;
 scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.u22||!(o.material&&o.material.uniforms&&o.material.uniforms.uPlayer))return;const a=o.instanceMatrix.array;let c=false;
  for(let k=0;k<o.count;k++){const b=k*16;if(inRiver(a[b+12],a[b+13],a[b+14],.5)){a[b+4]=a[b+5]=a[b+6]=0;c=true;}}if(c)o.instanceMatrix.needsUpdate=true;});return r;};}

// =====================================================================
//  3) MATERIAIS: Shimmer prismático (rio, cachoeira, poça) e poeira estelar
// =====================================================================
function shimMat(fall){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
 uniforms:{uT:T34,fogColor:FOGU.fogColor,fogDensity:FOGU.fogDensity},
 vertexShader:`uniform float uT;attribute float aD;varying float vD;varying vec2 vUv;varying vec3 vW;
 void main(){vec4 w=modelMatrix*vec4(position,1.);${fall?'':'w.y+=sin(w.x*.23+uT*1.4)*.05+sin(w.z*.19-uT*1.2)*.05;'}vW=w.xyz;vD=aD;vUv=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float uT;uniform vec3 fogColor;uniform float fogDensity;varying float vD;varying vec2 vUv;varying vec3 vW;
 ${ATMO}
 float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=n1(p)*a;p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
 vec3 pal(float h){h=fract(h)*4.;vec3 c0=vec3(.22,.74,.97),c1=vec3(.91,.47,.98),c2=vec3(.75,.52,.99),c3=vec3(.99,.88,.28);
  h*=.25;vec3 a=mix(c0,c1,smoothstep(0.,.3,h));a=mix(a,c2,smoothstep(.3,.58,h));a=mix(a,c3,smoothstep(.74,.84,h));return mix(a,c0,smoothstep(.88,1.,h));}
 void main(){if(vD<-.05)discard;
  float fl=vUv.y-uT*${fall?'1.9':'.42'};
  vec2 p=vec2(vUv.x*${fall?'3.5':'2.4'},fl);
  float n=fb(p*vec2(1.8,${fall?'.5':'1.8'})+vec2(0.,uT*.08)),n2=fb(vW.xz*.09+uT*.03);
  float e=.6;vec2 q=vW.xz*.2+vec2(0.,-uT*.5);
  float hx=fb(q+vec2(e*.2,0.))-fb(q-vec2(e*.2,0.)),hz=fb(q+vec2(0.,e*.2))-fb(q-vec2(0.,e*.2));
  vec3 N=normalize(vec3(-hx*1.8,1.,-hz*1.8));${fall?'N=normalize(vec3(N.x,.2,1.));':''}
  vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(N,V),0.),3.);
  vec3 base=pal(n*1.6+n2*.9+fr*.35+uT*.06+vUv.y*.02);
  vec3 col=base*base*(.5+.38*n)+vec3(.45,.4,.9)*fr*.22;
  // correnteza: filetes claros escorrendo no sentido do fluxo
  float st=smoothstep(.55,.95,fb(vec2(vUv.x*${fall?'9.':'7.'},fl*${fall?'.25':'.55'})));col+=pal(n+.5)*st*.22;
  float sp=pow(max(dot(reflect(-SUN_DIR,N),V),0.),70.);col+=vec3(1.,.95,1.)*sp*1.1;
  vec2 g=vW.xz*1.4+vec2(0.,-uT*.3);vec2 c=floor(g);float r=h1(c);vec2 f=fract(g)-.5;
  float tw=pow(max(0.,sin(uT*(1.5+r*3.)+r*40.)),16.);col+=pal(r)*max(0.,1.-length(f)*6.)*tw*step(.6,r)*1.6;
  float shore=1.-smoothstep(0.,.9,vD);col+=pal(n+.25)*shore*(.18+.1*sin(uT*2.+n*12.));
  float a=${fall?'(.5+.4*st+.1*n)*smoothstep(0.,.18,vUv.x)*smoothstep(1.,.82,vUv.x)':'mix(.78,.95,smoothstep(.2,2.5,vD))*smoothstep(-.05,.3,vD)'};
  col=atmo(col,vW,fogColor,fogDensity);gl_FragColor=vec4(col,a);}`});}
const rivMat=shimMat(false),fallMat=shimMat(true);
const dustMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:T34,uS:{value:innerHeight*.5}},
 vertexShader:`uniform float uT,uS;attribute vec4 aS;varying float vA;varying vec3 vC;
 vec3 pal(float h){h=fract(h)*4.;vec3 c0=vec3(.22,.74,.97),c1=vec3(.91,.47,.98),c2=vec3(.75,.52,.99),c3=vec3(.99,.88,.28);
  h*=.25;vec3 a=mix(c0,c1,smoothstep(0.,.3,h));a=mix(a,c2,smoothstep(.3,.58,h));a=mix(a,c3,smoothstep(.74,.84,h));return mix(a,c0,smoothstep(.88,1.,h));}
 void main(){float f=fract(uT*aS.w*.1+aS.z);vec3 p=position;float a=aS.x*6.283+uT*(.3+aS.y*.5);p.x+=cos(a)*(.4+f*1.2);p.z+=sin(a)*(.4+f*1.2);p.y+=f*(3.+aS.y*8.);
  vA=sin(f*3.1416)*(.55+.45*sin(uT*7.+aS.x*50.));vC=pal(aS.y+f*.3)*2.3;
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=(.22+aS.z*.32)*uS/max(-mv.z,.1);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying float vA;varying vec3 vC;void main(){vec2 c=gl_PointCoord-.5;float s=max(0.,1.-length(c)*2.)+max(0.,1.-abs(c.x)*16.)*max(0.,1.-abs(c.y)*2.2)*.8+max(0.,1.-abs(c.y)*16.)*max(0.,1.-abs(c.x)*2.2)*.8;
  float a=s*vA;if(a<.01)discard;gl_FragColor=vec4(vC*a,a);}`});
addEventListener('resize',()=>{dustMat.uniforms.uS.value=innerHeight*.5;});
function dust(list,y0){const N=list.length,sp=new Float32Array(N*3),sa=new Float32Array(N*4);list.forEach((p,i)=>{sp.set(p,i*3);sa.set([R34(),R34(),R34(),.5+R34()],i*4);});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(sp,3));g.setAttribute('aS',new THREE.BufferAttribute(sa,4));
 const pt=new THREE.Points(g,dustMat);pt.frustumCulled=false;pt.renderOrder=3;ROOT.add(pt);return pt;}
// poça/disco de Shimmer (nascentes, pé das cachoeiras, cratera central)
function pool(x,y,z,r0,r1,deep){const g=new THREE.RingGeometry(r0,r1,64,3);g.rotateX(-Math.PI/2);const n=g.attributes.position.count,ad=new Float32Array(n);
 const uv=g.attributes.uv;for(let i=0;i<n;i++){const px=g.attributes.position.getX(i),pz=g.attributes.position.getZ(i);ad[i]=deep;uv.setXY(i,(Math.atan2(pz,px)/6.283+.5)*2,Math.hypot(px,pz)*.1);}
 g.setAttribute('aD',new THREE.BufferAttribute(ad,1));const m=new THREE.Mesh(g,rivMat);m.position.set(x,y,z);m.renderOrder=2;ROOT.add(m);return m;}

// ---------- malha dos rios ----------
RIV.forEach(R=>{const K=7,pos=[],uv=[],ad=[],idx=[];
 for(let i=0;i<R.n;i++){const [dx,dz]=rDir(R,Math.min(i,R.n-1.001)),nx=-dz,nz=dx;
  for(let k=0;k<K;k++){const u=(k/(K-1)*2-1)*1.18,x=R.P[i][0]+nx*u*R.hw[i],z=R.P[i][1]+nz*u*R.hw[i];pos.push(x,R.L[i],z);uv.push(k/(K-1),R.len[i]*.1);ad.push(R.L[i]-groundH(x,z));}}
 for(let i=0;i<R.n-1;i++)for(let k=0;k<K-1;k++){const a=i*K+k,b=a+1,c=a+K,d=c+1;idx.push(a,c,b,b,c,d);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aD',new THREE.Float32BufferAttribute(ad,1));g.setIndex(idx);g.computeBoundingSphere();
 const m=new THREE.Mesh(g,rivMat);m.renderOrder=2;ROOT.add(m);R.mesh=m;
 const D=[];for(let k=0,N=Math.round(R.len[R.n-1]*1.6);k<N;k++){const s=R34()*(R.n-1.01),[x,z]=rPt(R,s),[dx,dz]=rDir(R,s),u=rr(-.85,.85),i=s|0,hw=R.hw[i];D.push([x-dz*u*hw,lerp(R.L[i],R.L[i+1],s-i)+.1,z+dx*u*hw]);}
 dust(D);
 // brilho pairando (aditivo: nada de luzes novas)
 for(let s=2;s<R.n-3;s+=7){const [x,z]=rPt(R,s),i=s|0;const hz=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:PAL[(s/7|0)%4].clone().multiplyScalar(.22),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));hz.scale.set(R.hw[i]*5,R.hw[i]*1.6,1);hz.position.set(x,R.L[i]+2.5,z);ROOT.add(hz);}});

// =====================================================================
//  4) MARGENS CRISTALIZADAS: Cristais de Shimmer (extração com a Eternidade)
// =====================================================================
const CRYS=[];
{const mats=PAL.map(c=>new THREE.MeshStandardMaterial({color:new THREE.Color(c.r*.3,c.g*.3,c.b*.3),emissive:c.clone().multiplyScalar(.45),emissiveIntensity:1,metalness:.2,roughness:.12,transparent:true,opacity:.92,flatShading:true}));
 RIV.forEach(R=>{for(let s=4;s<R.n-8;s+=rr(6,9)){const [x0,z0]=rPt(R,s),[dx,dz]=rDir(R,s),sd=R34()<.5?1:-1,i=s|0,o=R.hw[i]*1.3+rr(1,2.5),x=x0-dz*sd*o,z=z0+dx*sd*o;if(nearMtn(x,z,0))continue;
  const y=groundH(x,z),g=new THREE.Group(),k=CRYS.length%4;g.position.set(x,y-.2,z);
  for(let c=0;c<5;c++){const m=new THREE.Mesh(crystalGeo,mats[(k+c)%4]);const a=c/5*6.283+rr(-.3,.3),r=c?rr(.6,1.3):0;m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);m.rotation.set(c?Math.cos(a)*rr(.2,.5):0,rr(0,6),c?Math.sin(a)*rr(.2,.5):0);m.scale.setScalar(c?rr(.6,1):rr(1.2,1.5));m.scale.y*=c?rr(1.2,2):2.4;m.castShadow=true;g.add(m);}
  const gl=glowSprite(PAL[k].clone().multiplyScalar(.6),7);gl.position.y=2;g.add(gl);ROOT.add(g);
  CRYS.push({g,p:new V3(x,y+1.4,z),cd:0,k});}});}
let crysHint=0;
function crysMelee(range){if(!CRYS.length||P.dead)return;const ch=pChest(new V3()),ff=fwdFlat();const eter=WEAP[P.weapon]&&WEAP[P.weapon].id==='eternidade';
 for(const c of CRYS){if(c.cd>0)continue;const d=c.p.distanceTo(ch);if(d>range+2.4)continue;const v=tmpA.subVectors(c.p,ch).setY(0);if(d>2.6&&v.normalize().dot(ff)<.35)continue;
  if(!eter){if(clock.elapsedTime>crysHint){crysHint=clock.elapsedTime+4;toast('CRISTAL DE SHIMMER<small>Só a Eternidade consegue extrair os cristais</small>',1.6);}burst(c.p,PAL[c.k],8,5,.3,.5);sfx('tick');continue;}
  const n=Math.round(rr(SH_CFG.crys.min,SH_CFG.crys.max));shardsAdd(n);c.cd=SH_CFG.crys.respawn;c.g.visible=false;
  if(P.rageT<=0)P.rage=Math.min(100,P.rage+SH_CFG.crys.gain);if(P.adrT<=0)P.adr=Math.min(100,P.adr+SH_CFG.crys.gain);
  burst(c.p,PAL[c.k],50,14,.7,1);burst(c.p,PAL[(c.k+2)%4],30,9,.6,.8);dmgText(c.p.clone().add(v3(0,1.5,0)),'+'+n+' FRAGMENTOS','heal');sfx('chime');sfx('glitch');shake=Math.max(shake,.3);}}
{const ml=melee;melee=function(range){const r=ml.apply(this,arguments);try{crysMelee(range);}catch(e){console.error('cristal:',e);}return r;};}

// =====================================================================
//  5) NASCENTES DE TRANSMUTAÇÃO (começo de cada rio)
// =====================================================================
const SPRINGS=RIV.map(R=>{const [x,z]=R.P[0],y=R.L[0];pool(x,y+.05,z,.01,7.5,2.5);
 const g=new THREE.Group();g.position.set(x,groundH(x,z),z);ROOT.add(g);
 for(let k=0;k<9;k++){const a=k/9*6.283,m=new THREE.Mesh(crystalGeo,rbMat(PAL[k%4],.85));m.position.set(Math.cos(a)*8.6,-.3,Math.sin(a)*8.6);m.rotation.set(Math.cos(a)*.35,0,-Math.sin(a)*.35);m.scale.set(.9,rr(1.6,3),.9);g.add(m);}
 const col=new THREE.Mesh(new THREE.CylinderGeometry(1.2,3.5,40,20,1,true),new THREE.MeshBasicMaterial({color:C(1,.5,1.4),transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));col.position.y=20;g.add(col);
 const gl=glowSprite(C(1.4,.8,2.2),26);gl.position.y=4;g.add(gl);
 dust(Array.from({length:160},()=>{const a=R34()*6.283,r=Math.sqrt(R34())*7;return [x+Math.cos(a)*r,y,z+Math.sin(a)*r];}));
 return {x,z,y,col,t:-99};});
const nearSpring=()=>SPRINGS.find(S=>Math.hypot(P.pos.x-S.x,P.pos.z-S.z)<10&&Math.abs(P.pos.y-S.y)<8);
function transmute(S){const n=lsN('cat_temporal',0),max=SH_CFG.catMax,c=SH_CFG.catCost;
 if(n>=max){toast('CATALISADORES TEMPORAIS '+n+'/'+max+'<small>Você já carrega o máximo · enfrente o Aethelgard</small>',2);sfx('tick');return;}
 if(!shardsSpend(c)){toast('NASCENTE DE SHIMMER<small>Precisa de '+c+' Fragmentos Aúricos</small>',2);sfx('glitch');return;}
 LS.set('cat_temporal',String(n+1));const p=v3(S.x,S.y+1,S.z);burst(p,PAL[3],60,12,.8,1);burst(p,PAL[0],40,9,.7,.8);ringFx(p,PAL[1],14,.7,false);sfx('chime');sfx('portal');
 toast('CATALISADOR TEMPORAL '+(n+1)+'/'+max+'<small>Gasto sozinho na próxima luta contra o Aethelgard: Blindagem de Engrenagens anulada</small>',3.2);}
addEventListener('keydown',e=>{if(e.code!=='KeyE'||e.repeat||!started||paused||CN.on||P.dead||voidMode)return;const S=nearSpring();if(!S)return;e.stopImmediatePropagation();e.preventDefault();transmute(S);},true);

// =====================================================================
//  6) CACHOEIRAS DAS ILHAS (+ corrente ascendente)
// =====================================================================
const FALLS=[];
[0,1,3,4].forEach(ii=>{const I=ISLANDS[ii];if(!I)return;const a=Math.atan2(-I.z,-I.x),W=10,N=12,M=18,pos=[],uv=[],ad=[],idx=[];
 const cx=I.x+Math.cos(a)*I.r*.99,cz=I.z+Math.sin(a)*I.r*.99,top=islandTop(I,cx,cz)-.4,gx=I.x+Math.cos(a)*(I.r+7),gz=I.z+Math.sin(a)*(I.r+7),bot=groundH(gx,gz);if(top-bot<15)return;
 for(let j=0;j<=M;j++){const u=j/M,y=lerp(top,bot-.5,u),out=1.5+7*Math.sqrt(u);
  for(let k=0;k<=N;k++){const v=k/N,b=a+(v-.5)*W/I.r,r=I.r*.99+out;pos.push(I.x+Math.cos(b)*r,y,I.z+Math.sin(b)*r);uv.push(v,(top-y)*.1);ad.push(5);}}
 for(let j=0;j<M;j++)for(let k=0;k<N;k++){const p=j*(N+1)+k,q=p+N+1;idx.push(p,q,p+1,p+1,q,q+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aD',new THREE.Float32BufferAttribute(ad,1));g.setIndex(idx);g.computeBoundingSphere();
 const m=new THREE.Mesh(g,fallMat);m.renderOrder=2;ROOT.add(m);
 // borda de onde o Shimmer transborda + poça e névoa no pé
 const bx=I.x+Math.cos(a)*(I.r+8.5),bz=I.z+Math.sin(a)*(I.r+8.5);pool(bx,bot+.25,bz,.01,9,2);
 const mist=glowSprite(C(1.2,.6,1.6),30);mist.position.set(bx,bot+3,bz);ROOT.add(mist);const lip=glowSprite(C(1.6,1.2,2.2),14);lip.position.set(cx,top+1,cz);ROOT.add(lip);
 dust(Array.from({length:260},()=>{const b=a+rr(-.5,.5)*W/I.r,r=I.r+rr(2,10);return [I.x+Math.cos(b)*r,lerp(bot,top,Math.pow(R34(),2)),I.z+Math.sin(b)*r];}));
 FALLS.push({x:bx,z:bz,bot,top,I});});

// =====================================================================
//  7) POIs
// =====================================================================
const BR=[];   // trechos andáveis: pontes de luz e píer {ax,az,bx,bz,ay,by,w}
const brAt=(x,z,y)=>{let g=-1e9;for(const b of BR){const dx=b.bx-b.ax,dz=b.bz-b.az,t=clamp(((x-b.ax)*dx+(z-b.az)*dz)/(dx*dx+dz*dz),0,1);
 if(Math.hypot(x-b.ax-dx*t,z-b.az-dz*t)>b.w)continue;const h=lerp(b.ay,b.by,t);if(y!==undefined&&y>=h-2.5&&h>g)g=h;}return g;};
// --- 7a) Nascente Central: anel de Shimmer na cratera, visível pela fresta em volta da plataforma ---
pool(0,-16,0,80,94,3);
dust(Array.from({length:700},()=>{const a=R34()*6.283,r=rr(84,90);return [Math.cos(a)*r,-15,Math.sin(a)*r];}));
// --- 7b) Mirante da Fenda Norte ---
const PIER={};
{const a=aN+.075,r0=548,r1=604,ca=Math.cos(a),sa=Math.sin(a),y=groundH(ca*r0,sa*r0)+.6,W=3.6;Object.assign(PIER,{x:ca*(r0+r1)/2,z:sa*(r0+r1)/2,y});
 BR.push({ax:ca*(r0-6),az:sa*(r0-6),bx:ca*(r1+5),bz:sa*(r1+5),ay:y,by:y,w:W},{ax:ca*(r1+1),az:sa*(r1+1),bx:ca*(r1+5),bz:sa*(r1+5),ay:y,by:y,w:6.6});
 const g=new THREE.Group();g.position.set(ca*r0,y,sa*r0);g.rotation.y=-a+Math.PI/2;ROOT.add(g);   // +z local = para fora
 const obs=new THREE.MeshStandardMaterial({color:0x120a1e,roughness:.15,metalness:.7,emissive:0x1a0730,emissiveIntensity:1,flatShading:true});
 const L=r1-r0;g.add(mesh(new THREE.BoxGeometry(W*2,1.6,L),obs,0,-.8,L/2));
 const end=new THREE.Mesh(new THREE.CylinderGeometry(7,6,1.6,8),obs);end.position.set(0,-.8,L+3);g.add(end);
 for(const s of [-1,1]){const rune=new THREE.Mesh(new THREE.BoxGeometry(.18,.06,L),new THREE.MeshBasicMaterial({color:C(1.8,.5,3)}));rune.position.set(s*(W-.5),.02,L/2);g.add(rune);
  for(let k=0;k<6;k++){const pz=4+k*(L-4)/5;g.add(mesh(new THREE.CylinderGeometry(.22,.28,2.2,6),obs,s*(W*2/2-.3),1.1,pz));const l=glowSprite(k%2?C(1.6,.6,2.6):C(.5,1.8,2.6),3.4);l.position.set(s*(W-.3),2.4,pz);g.add(l);}}
 for(let k=0;k<5;k++){const pl=new THREE.Mesh(new THREE.CylinderGeometry(1.4,2.2,90,7),obs);pl.position.set((k%2?1:-1)*2.4,-46,6+k*(L-2)/4);g.add(pl);}
 const ring=new THREE.Mesh(new THREE.TorusGeometry(6.4,.12,6,48),new THREE.MeshBasicMaterial({color:C(2.6,1.9,.6)}));ring.rotation.x=Math.PI/2;ring.position.set(0,.05,L+3);g.add(ring);PIER.ring=ring;}
// --- 7c) Ruínas do Cronômetro Partido: engrenagens meio submersas num braço do rio ---
const CHRONO={};
{const R=RIV.find(R=>!R.north)||RIV[0];if(R){const s=(R.n-1)*.42,[x,z]=rPt(R,s),[dx,dz]=rDir(R,s),hw=R.hw[s|0];Object.assign(CHRONO,{x,z});
  const bron=new THREE.MeshStandardMaterial({color:0x8a5a2b,metalness:.95,roughness:.35,emissive:0x2a1400,emissiveIntensity:.8});
  [[0,11,.35,0],[1,7,-.5,hw+9],[-1,5.5,.9,hw+14],[1,4,1.4,-(hw+6)]].forEach(([sd,Rg,tilt,off],k)=>{const gr=uGear(Rg,Math.round(Rg*1.6),k%2?bron:UM.gold);gr.traverse(o=>{if(o.isMesh)o.castShadow=true;});
   const px=x-dz*off,pz=z+dx*off;gr.position.set(px,groundH(px,pz)-Rg*.38,pz);gr.rotation.set(tilt,Math.atan2(dx,dz)+k,.2*sd);ROOT.add(gr);});
  for(let k=0;k<5;k++){const a=k/5*6.283,px=x-dz*(hw+12)+Math.cos(a)*9,pz=z+dx*(hw+12)+Math.sin(a)*9,h=rr(2,7);ROOT.add(mesh(new THREE.CylinderGeometry(.9,1.1,h,8),bron,px,groundH(px,pz)+h/2-.4,pz));}
  const dial=new THREE.Mesh(new THREE.RingGeometry(5,6.2,48),rbMat(RB_COL.go,.5));dial.position.set(x-dz*(hw+12),groundH(x-dz*(hw+12),z+dx*(hw+12))+.15,z+dx*(hw+12));dial.rotation.x=-Math.PI/2;ROOT.add(dial);}}
// --- 7d) Anel Orbital Dourado sobre a bacia principal ---
const RING={cd:0,prev:0,orbs:[]};
{const K=W22.LAKES.slice().sort((a,b)=>b.R-a.R)[0];const x=K?K.x:-180,z=K?K.z:250,y=(K?K.L:groundH(x,z))+70;
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=R34()*6.283;ROOT.add(g);
 const mat=new THREE.MeshBasicMaterial({color:C(2.8,2,.55)});const tor=new THREE.Mesh(new THREE.TorusGeometry(15,.9,10,80),mat);g.add(tor);
 for(let k=0;k<16;k++){const a=k/16*6.283,b=mesh(new THREE.BoxGeometry(.5,2.4,.6),mat,Math.cos(a)*16.4,Math.sin(a)*16.4,0);b.rotation.z=a;g.add(b);}
 const gl=glowSprite(C(1.6,1.1,.4),46);g.add(gl);
 Object.assign(RING,{g,tor,mat,gl,c:new V3(x,y,z),n:new V3(Math.sin(g.rotation.y),0,Math.cos(g.rotation.y))});}
const orbGeo=new THREE.IcosahedronGeometry(.55,1);
function ringOrb(p,v){const k=RING.orbs.length%4,m=new THREE.Mesh(orbGeo,new THREE.MeshBasicMaterial({color:PAL[k]})),gl=glowSprite(PAL[k].clone().multiplyScalar(.7),3.5);m.add(gl);m.position.copy(p);ROOT.add(m);RING.orbs.push({m,v,life:40});}
// --- 7e) Pontes de luz do Arquipélago (ilhas 2↔5 e 2↔6) ---
[[2,5],[2,6]].forEach(([ia,ib])=>{const A=ISLANDS[ia],B=ISLANDS[ib];if(!A||!B)return;const d=Math.hypot(B.x-A.x,B.z-A.z),ux=(B.x-A.x)/d,uz=(B.z-A.z)/d;
 const ax=A.x+ux*A.r*.8,az=A.z+uz*A.r*.8,bx=B.x-ux*B.r*.8,bz=B.z-uz*B.r*.8,ay=islandTop(A,ax,az)+.08,by=islandTop(B,bx,bz)+.08;
 BR.push({ax,az,bx,bz,ay,by,w:2.2});
 const L=Math.hypot(bx-ax,bz-az,by-ay),g=new THREE.Group();g.position.set(ax,ay,az);g.lookAt(bx,by,bz);ROOT.add(g);
 const deck=new THREE.Mesh(new THREE.BoxGeometry(4.2,.18,L),new THREE.MeshBasicMaterial({color:C(.5,.3,1.1),transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false}));deck.position.set(0,-.1,L/2);g.add(deck);
 for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,L),new THREE.MeshBasicMaterial({color:s>0?C(.4,2,3):C(2.8,.6,2.6)}));e.position.set(s*2.1,0,L/2);g.add(e);
  const rail=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,L),new THREE.MeshBasicMaterial({color:C(2.6,2.1,.6)}));rail.position.set(s*2.1,1.1,L/2);g.add(rail);}
 for(let k=0;k<=Math.floor(L/14);k++){const l=glowSprite(PAL[k%4].clone().multiplyScalar(.5),3);l.position.set(0,.6,k*14);g.add(l);}});
// --- 7f) Ruínas seladas por barreira cristalina ---
const RUINS=[];
RIV.forEach((R,ri)=>{if(ri===1&&RIV.length>2)return;const s=(R.n-1)*(ri?.62:.5),[x0,z0]=rPt(R,s),[dx,dz]=rDir(R,s),i=s|0;let pos=null;
 for(const sd of [1,-1]){const o=R.hw[i]+16,x=x0-dz*sd*o,z=z0+dx*sd*o;if(!nearMtn(x,z,8)&&!nearLake(x,z,8)&&!inRiver(x,groundH(x,z),z)&&xwClear(x,z,8)){pos=[x,z];break;}}
 if(!pos)return;const [x,z]=pos,y=groundH(x,z),k=RUINS.length,got=LS.get('sh_ruina_'+k)==='1';
 const g=new THREE.Group();g.position.set(x,y,z);ROOT.add(g);
 const st=new THREE.MeshStandardMaterial({color:0x2a2238,roughness:.85,flatShading:true,emissive:0x0c0618,emissiveIntensity:1});
 g.add(mesh(new THREE.CylinderGeometry(6.8,7.4,.8,10),st,0,.1,0));
 for(let c=0;c<6;c++){const a=c/6*6.283,h=rr(2.5,7.5);const pl=mesh(new THREE.CylinderGeometry(.6,.75,h,7),st,Math.cos(a)*5.6,h/2,Math.sin(a)*5.6);pl.rotation.z=rr(-.08,.08);pl.castShadow=true;g.add(pl);}
 const rel=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:C(2.8,2.2,.7)}));rel.position.y=2.2;const rg=glowSprite(C(1.6,1.2,.4),9);rel.add(rg);g.add(rel);rel.visible=!got;
 const bm=new THREE.MeshBasicMaterial({color:C(.5,1.4,2.4),transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(7.4,7.4,9,40,1,true),bm);wall.position.y=4.5;g.add(wall);const cap=new THREE.Mesh(new THREE.SphereGeometry(7.4,32,10,0,6.283,0,Math.PI/2),bm);cap.position.y=9;g.add(cap);
 for(let c=0;c<14;c++){const a=c/14*6.283,m=new THREE.Mesh(crystalGeo,rbMat(PAL[c%4],.7));m.position.set(Math.cos(a)*7.4,0,Math.sin(a)*7.4);m.scale.set(.7,rr(1.5,3.2),.7);g.add(m);}
 RUINS.push({x,z,y,rel,bm,k,got,in:false,hint:0});});

// =====================================================================
//  8) GRUTA SUBTERRÂNEA DE SHIMMER (Afundamento Dimensional)
// =====================================================================
const CAVE={on:false,x:0,y:0,z:0,R:30,t:0,cd:0,launch:false,g:null,pk:[],gey:null};
{const g=new THREE.Group();g.visible=false;ROOT.add(g);CAVE.g=g;
 const dg=new THREE.SphereGeometry(32,40,16,0,6.283,0,Math.PI/2),dp=dg.attributes.position;
 for(let i=0;i<dp.count;i++){const x=dp.getX(i),y=dp.getY(i),z=dp.getZ(i),k=1+noise2(x*.12+y*.07,z*.12)*.12;dp.setXYZ(i,x*k,y*k*.62,z*k);}dg.computeVertexNormals();
 g.add(new THREE.Mesh(dg,new THREE.MeshStandardMaterial({color:0x1b1030,roughness:.9,flatShading:true,side:THREE.BackSide,emissive:0x12062a,emissiveIntensity:1})));
 const fl=new THREE.Mesh(new THREE.CircleGeometry(34,48),new THREE.MeshStandardMaterial({color:0x160c26,roughness:.8,emissive:0x0a0418,emissiveIntensity:1}));fl.rotation.x=-Math.PI/2;fl.position.y=-.02;g.add(fl);
 const ci=new THREE.InstancedMesh(crystalGeo,new THREE.MeshBasicMaterial({color:C(1.6,.7,2.6)}),70);
 for(let k=0;k<70;k++){const a=R34()*6.283,u=R34(),r=lerp(24,30,u),y=u*12;ci.setMatrixAt(k,m4.compose(p4.set(Math.cos(a)*r,y,Math.sin(a)*r),q4.setFromUnitVectors(UP,new V3(-Math.cos(a),rr(-.2,.6),-Math.sin(a)).normalize()),s4.set(1,rr(1.5,4),1).multiplyScalar(rr(.8,2))));}
 g.add(ci);
 for(let k=0;k<4;k++){const a=k/4*6.283+.4,p=pool(0,0,0,.01,rr(3,5),2);g.attach(p);p.position.set(Math.cos(a)*15,.06,Math.sin(a)*15);}
 for(let k=0;k<6;k++){const s=glowSprite(PAL[k%4].clone().multiplyScalar(.4),22);const a=k/6*6.283;s.position.set(Math.cos(a)*20,8,Math.sin(a)*20);g.add(s);}
 const gey=new THREE.Mesh(new THREE.CylinderGeometry(2.4,3.2,40,24,1,true),new THREE.MeshBasicMaterial({color:C(1.4,1.2,2.4),transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));gey.position.y=20;g.add(gey);CAVE.gey=gey;
 const gr=new THREE.Mesh(new THREE.TorusGeometry(3.4,.18,6,40),new THREE.MeshBasicMaterial({color:C(2.8,2.2,.6)}));gr.rotation.x=Math.PI/2;gr.position.y=.1;g.add(gr);
 for(let k=0;k<6;k++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.6,0),new THREE.MeshBasicMaterial({color:PAL[k%4]}));m.add(glowSprite(PAL[k%4].clone().multiplyScalar(.6),4));g.add(m);CAVE.pk.push({m,got:false});}}
function caveEnter(){const q=riverAt(P.pos.x,P.pos.z);CAVE.on=true;CAVE.launch=false;CAVE.t=0;CAVE.x=P.pos.x;CAVE.z=P.pos.z;CAVE.y=Math.min(q?q.L:P.pos.y,groundH(P.pos.x,P.pos.z))-62;
 CAVE.g.position.set(CAVE.x,CAVE.y,CAVE.z);CAVE.g.visible=true;
 CAVE.pk.forEach((p,k)=>{const a=k/6*6.283+R34()*.6,r=rr(9,23);p.m.position.set(Math.cos(a)*r,rr(.8,1.4),Math.sin(a)*r);p.m.visible=true;p.got=false;});
 P.flying=false;P.vel.set(0,-4,0);P.pos.y=CAVE.y+14;player.position.copy(P.pos);flash(.7,.6);sfx('portal');sfx('rumble');burst(P.pos,PAL[1],60,10,.8,1);
 toast('AFUNDAMENTO DIMENSIONAL<small>Grutas de Shimmer · pegue os cristais ocultos e entre no gêiser dourado</small>',3.5);}
function caveExit(){CAVE.on=false;CAVE.g.visible=false;CAVE.cd=SH_CFG.cave.cd;}
function caveLaunch(){if(CAVE.launch)return;CAVE.launch=true;P.flying=false;P.vel.set(P.vel.x*.2,SH_CFG.cave.launch,P.vel.z*.2);sfx('boom',.8);sfx('whoosh',1);shake=Math.max(shake,.6);burst(P.pos,PAL[3],70,16,.8,1.1);toast('GÊISER LUMINOSO',1.2);}

// =====================================================================
//  9) COLISÃO: rio raso, píer, pontes, gruta e barreiras
// =====================================================================
{const gg=getGround;getGround=function(x,z,y){let g=gg(x,z,y);if(voidMode)return g;
  if(CAVE.on&&y!==undefined&&y<g-1&&Math.hypot(x-CAVE.x,z-CAVE.z)<CAVE.R+2)return CAVE.y;
  if(BR.length){const b=brAt(x,z,y);if(b>g)g=b;}
  const q=riverAt(x,z);if(q&&q.d<q.hw&&g<q.L-1.1&&(y===undefined||y>q.L-1.6))g=q.L-1.1;   // dá pé: o Shimmer bate na cintura
  return g;};}
{const ip=islandPush;islandPush=function(p,pad){const h=ip(p,pad);if(CAVE.on&&p.y<CAVE.y+22){const dx=p.x-CAVE.x,dz=p.z-CAVE.z,d=Math.hypot(dx,dz),R=CAVE.R-1.5;if(d>R){p.x=CAVE.x+dx/d*R;p.z=CAVE.z+dz/d*R;return true;}}return h;};}
{const up=updatePlayer;updatePlayer=function(dt){const ox=P.pos.x,oz=P.pos.z;const r=up.apply(this,arguments);
  if(!voidMode)for(const R of RUINS){const d=Math.hypot(P.pos.x-R.x,P.pos.z-R.z),d0=Math.hypot(ox-R.x,oz-R.z);
   if(d<7.6&&d0>=7.6&&!SHIM.on&&P.pos.y<R.y+17){const k=7.6/Math.max(d,.01);P.pos.x=R.x+(P.pos.x-R.x)*k;P.pos.z=R.z+(P.pos.z-R.z)*k;player.position.copy(P.pos);
    if(clock.elapsedTime>R.hint){R.hint=clock.elapsedTime+3;toast('BARREIRA CRISTALINA<small>Atravesse em Faseamento Estelar (dash pelo rio de Shimmer)</small>',2);burst(pChest(new V3()),PAL[0],14,6,.4,.6);sfx('glitch');}}}
  return r;};}

// =====================================================================
// 10) FASEAMENTO ESTELAR (estado etéreo)
// =====================================================================
const SHIM={on:false,t:0};window.SHIM=SHIM;
function ghost(on){player.traverse(o=>{if(!o.isMesh||!o.material)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{
 if(on){if(m.userData.sh34)return;m.userData.sh34=[m.transparent,m.opacity];m.transparent=true;m.opacity=Math.min(m.opacity,.45);}
 else if(m.userData.sh34){m.transparent=m.userData.sh34[0];m.opacity=m.userData.sh34[1];delete m.userData.sh34;}});});}
function shimPhase(){if(!SHIM.on){SHIM.on=true;ghost(true);sfx('chime');sfx('rift');burst(pChest(new V3()),PAL[0],40,10,.6,.9);burst(pChest(new V3()),PAL[1],30,8,.6,.8);
  toast('FASEAMENTO ESTELAR<small>3,5 s etéreo · voo 2× · imune à areia lenta · atravessa barreiras cristalinas</small>',1.8);}
 SHIM.t=SH_CFG.phase;}

// =====================================================================
// 11) TIQUE
// =====================================================================
let sinkT=0,poiT=0;const POI_SEEN={};
const POIS=[
 PIER.x!==undefined&&{n:'MIRANTE DA FENDA NORTE',s:'Ponto Zero · os Rios de Shimmer deságuam sob o Buraco Negro',x:PIER.x,z:PIER.z,r:45,y:PIER.y},
 CHRONO.x!==undefined&&{n:'RUÍNAS DO CRONÔMETRO PARTIDO',s:'Engrenagens de um relógio colossal afogadas no Shimmer',x:CHRONO.x,z:CHRONO.z,r:40},
 RING.c&&{n:'ANEL ORBITAL DOURADO',s:'Atravesse voando: voo cheio, impulso e orbes de Fragmentos',x:RING.c.x,z:RING.c.z,r:60,y:RING.c.y},
 ISLANDS[2]&&{n:'ARQUIPÉLAGO DAS ILHAS INVERTIDAS',s:'Pontes de luz entre as ilhas que guardam os Orbes Roxos',x:ISLANDS[2].x,z:ISLANDS[2].z,r:90,y:ISLANDS[2].y},
 ...RIV.map(R=>({n:'RIO DE SHIMMER',s:'Dash pela correnteza: Faseamento Estelar · parado 2 s: Afundamento Dimensional',x:R.P[0][0],z:R.P[0][1],r:20}))].filter(Boolean);
U_TICKS.push(function w34Tick(dt){const t=clock.elapsedTime;T34.value=t;if(voidMode||MEM.inside)return;
 const hs=Math.hypot(P.vel.x,P.vel.z),q=riverAt(P.pos.x,P.pos.z),inR=!!(q&&q.d<q.hw*1.05&&P.pos.y<q.L+(P.flying?2.6:1.2)&&P.pos.y>q.L-3);
 // faseamento: dash pelo rio ou tocar a superfície em movimento
 if(inR&&!P.dead&&(P.dashT>0||hs>6))shimPhase();
 if(SHIM.on){SHIM.t-=dt;if(!P.onGround||P.flying)P.fly=Math.min(FLY_MAX,P.fly+dt*SH_CFG.flyRegen);
  if(Math.random()<.9){const c=PAL[Math.random()*4|0];emit(P.pos.x+rnd(-.6,.6),P.pos.y+rnd(.2,2.2),P.pos.z+rnd(-.6,.6),rnd(-.6,.6),rnd(.5,2.5),rnd(-.6,.6),c,.45,.7,-1);}
  if(SHIM.t<=0||P.dead){SHIM.on=false;ghost(false);}}
 if(inR&&!P.dead&&Math.random()<.5)emit(P.pos.x+rnd(-.8,.8),q.L+.1,P.pos.z+rnd(-.8,.8),rnd(-1,1),rnd(2,4),rnd(-1,1),PAL[Math.random()*4|0],.35,.8,-1,1.5);
 // afundamento dimensional
 CAVE.cd-=dt;
 if(inR&&P.onGround&&!P.flying&&hs<1.2&&!bossOn()&&!CAVE.on&&CAVE.cd<=0&&q.L>-5&&!CN.on){sinkT+=dt;
  if(Math.random()<.6)emit(P.pos.x+rnd(-.5,.5),q.L,P.pos.z+rnd(-.5,.5),0,-rnd(1,3),0,PAL[1],.5,.6);
  if(sinkT>.9&&sinkT-dt<=.9)toast('AFUNDANDO NO SHIMMER…',1);if(sinkT>=SH_CFG.sinkHold){sinkT=0;caveEnter();}}
 else sinkT=0;
 if(CAVE.on){CAVE.t+=dt;const lx=P.pos.x-CAVE.x,lz=P.pos.z-CAVE.z;CAVE.gey.material.opacity=.22+.1*Math.sin(t*9);
  for(let k=0;k<3;k++)emit(CAVE.x+rnd(-2,2),CAVE.y+.3,CAVE.z+rnd(-2,2),rnd(-.8,.8),rnd(10,22),rnd(-.8,.8),PAL[k],.6,1.2,-2);
  CAVE.pk.forEach(p=>{if(p.got)return;p.m.rotation.y+=dt*2;p.m.position.y+=Math.sin(t*3+p.m.position.x)*.004;
   if(Math.hypot(lx-p.m.position.x,lz-p.m.position.z)<2.2&&P.pos.y<CAVE.y+4){p.got=true;p.m.visible=false;shardsAdd(SH_CFG.cave.shard);burst(p.m.getWorldPosition(new V3()),PAL[3],26,8,.5,.7);sfx('chime');dmgText(P.pos.clone().setY(P.pos.y+2.4),'+'+SH_CFG.cave.shard+' FRAGMENTOS','heal');}});
  if(!CAVE.launch&&P.pos.y<CAVE.y+4&&(Math.hypot(lx,lz)<3.4||CAVE.t>SH_CFG.cave.max))caveLaunch();
  if(P.dead||(CAVE.launch&&P.pos.y>groundH(P.pos.x,P.pos.z)+1)||CAVE.t>SH_CFG.cave.max+8)caveExit();}
 // cachoeiras: corrente ascendente
 for(const F of FALLS){if(Math.hypot(P.pos.x-F.x,P.pos.z-F.z)>8||P.pos.y<F.bot-1||P.pos.y>F.top+14)continue;
  if(!P.onGround||P.flying){P.vel.y=Math.min(SH_CFG.lift.max,P.vel.y+SH_CFG.lift.acc*dt);P.fly=Math.min(FLY_MAX,P.fly+dt*3);if(Math.random()<.6)emit(P.pos.x+rnd(-.6,.6),P.pos.y,P.pos.z+rnd(-.6,.6),0,rnd(6,12),0,PAL[Math.random()*4|0],.4,.5);}}
 // anel orbital
 if(RING.g){RING.tor.rotation.z+=dt*.25;RING.cd-=dt;const on=RING.cd<=0;RING.mat.color.copy(on?C(2.8,2,.55):C(.8,.6,.2));RING.gl.material.opacity=on?.9:.25;
  const v=tmpA.subVectors(P.pos,RING.c).add(tmpB.set(0,1.2,0)),sd=v.dot(RING.n),rad=v.addScaledVector(RING.n,-sd).length();
  if(on&&RING.prev*sd<0&&rad<14&&!P.dead){RING.cd=SH_CFG.ring.cd;P.fly=FLY_MAX;P.vel.addScaledVector(RING.n,Math.sign(sd)*30);flash(.2,.3);sfx('chime');sfx('whoosh',1);burst(P.pos,PAL[3],60,14,.7,1);
   for(let k=0;k<SH_CFG.ring.orbs;k++)ringOrb(RING.c.clone().add(v3(rnd(-6,6),rnd(-6,6),rnd(-6,6))),v3(rnd(-6,6),rnd(2,8),rnd(-6,6)));toast('ANEL ORBITAL DOURADO<small>voo recarregado · pegue os orbes de Shimmer condensado</small>',2);}
  RING.prev=sd;}
 for(let i=RING.orbs.length-1;i>=0;i--){const o=RING.orbs[i];o.life-=dt;const g=getGround(o.m.position.x,o.m.position.z,o.m.position.y)+.8;
  if(o.m.position.y>g){o.v.y-=20*dt;o.m.position.addScaledVector(o.v,dt);if(o.m.position.y<g){o.m.position.y=g;o.v.set(0,0,0);}}o.m.rotation.y+=dt*3;
  if(o.m.position.distanceTo(pChest(tmpC))<2.8&&!P.dead){shardsAdd(SH_CFG.ring.orb);burst(o.m.position,PAL[3],20,6,.4,.6);sfx('chime');o.life=0;}
  if(o.life<=0){uKill2(o.m);RING.orbs.splice(i,1);}}
 // cristais renascendo
 for(const c of CRYS)if(c.cd>0){c.cd-=dt;if(c.cd<=0){c.g.visible=true;burst(c.p,PAL[c.k],16,5,.5,.6);}}
 // ruínas: relíquia
 for(const R of RUINS){if(R.got)continue;R.rel.rotation.y+=dt*1.5;R.rel.position.y=2.2+Math.sin(t*2+R.k)*.25;R.bm.opacity=.16+.06*Math.sin(t*2.2+R.k);
  if(Math.hypot(P.pos.x-R.x,P.pos.z-R.z)<2&&Math.abs(P.pos.y-R.y-1)<3){R.got=true;R.rel.visible=false;LS.set('sh_ruina_'+R.k,'1');shardsAdd(SH_CFG.ruin);burst(v3(R.x,R.y+2,R.z),PAL[3],80,14,.8,1.1);sfx('chime');sfx('stinger');toast('RELÍQUIA SELADA<small>+'+SH_CFG.ruin+' Fragmentos Aúricos</small>',2.5);}}
 // nascentes: dica
 for(const S of SPRINGS){S.col.material.opacity=.12+.06*Math.sin(t*2+S.x);if(!bossOn()&&Math.hypot(P.pos.x-S.x,P.pos.z-S.z)<10&&t>S.t){S.t=t+20;toast('NASCENTE DE SHIMMER<small>E · '+SH_CFG.catCost+' Fragmentos → 1 Catalisador Temporal ('+lsN('cat_temporal',0)+'/'+SH_CFG.catMax+')</small>',3);}}
 if(PIER.ring)PIER.ring.rotation.z+=dt*.4;
 // nomes dos lugares
 poiT-=dt;if(poiT<=0&&!bossOn()&&!CN.on){poiT=.5;for(const o of POIS){if(Math.hypot(P.pos.x-o.x,P.pos.z-o.z)>o.r||(o.y!==undefined&&Math.abs(P.pos.y-o.y)>40))continue;if((POI_SEEN[o.n+o.x]||-1e9)>t-90)continue;POI_SEEN[o.n+o.x]=t;toast(o.n+'<small>'+o.s+'</small>',2.6);break;}}});
// a câmera não afunda no Shimmer (a colisão deixa o jogador com água na cintura)
{const uc=updateCamera;updateCamera=function(){const r=uc.apply(this,arguments);if(voidMode)return r;const c=camera.position,q=riverAt(c.x,c.z);if(q&&q.d<q.hw*1.25&&c.y<q.L+.7&&c.y>q.L-8)c.y=q.L+.7;return r;};}
{const rs=respawn;respawn=function(){if(CAVE.on)caveExit();if(SHIM.on){SHIM.on=false;SHIM.t=0;ghost(false);}return rs.apply(this,arguments);};}
window.W34={RIV,CRYS,SPRINGS,FALLS,RUINS,PIER,RING,CAVE,BR,riverAt,
 cave(){const R=RIV[0];if(!R)return;const [x,z]=rPt(R,(R.n-1)*.3);P.pos.set(x,R.L[(R.n-1)*.3|0],z);P.vel.set(0,0,0);caveEnter();},phase:shimPhase,
 go(k){const o=POIS[k|0];if(o){P.pos.set(o.x,(o.y!==undefined?o.y:groundH(o.x,o.z))+3,o.z);P.vel.set(0,0,0);}}};
}
