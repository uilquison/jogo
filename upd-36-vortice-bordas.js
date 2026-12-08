'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 36 — vórtice sob a arena, névoa orbitando as bordas, mais árvores e o Xeroc fantasma
//  · XEROC FANTASMA: no fim do prólogo (proEnd do upd-17) o Xeroc volta ao estado salvo no começo — posição (0,0,0)
//    e opacidade 1 — e ficava visível logo abaixo do piso da arena. Agora, se ele estiver "estacionado" na origem,
//    some (setXOp 0). xerocAt() e as cenas sempre o colocam em outro lugar, então nada da história muda.
//  · VÓRTICE: o disco no fundo da cratera (pitMat) virou um redemoinho de verdade — espiral logarítmica de 4 braços
//    girando, turbulência, disco de acreção roxo/ciano/magenta e horizonte de eventos escuro no meio — com
//    partículas espiralando para dentro e anéis de energia em camadas. O anel de Shimmer do upd-34 (r 80–94) fica só
//    na borda da cratera para não tampar o vórtice.
//  · BORDAS DO MAPA: névoa de partículas roxas, cianas e magentas orbitando rápido o anel da borda (GPU, sem custo
//    de CPU, sem luzes novas).
//  · ÁRVORES: +N_ARV árvores realistas (mesmo modelo do upd-6) espalhadas pelas planícies, fugindo de rios, lagos,
//    montanhas, estradas e portais; também bloqueiam o jogador (TREES).
// =====================================================================
{
const N_ARV=320;
const T36={value:0};
const R36=mulberry32(20261209),rr=(a,b)=>a+R36()*(b-a);
const ROOT=new THREE.Group();XWORLD.add(ROOT);
const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),s4=new V3(),p4=new V3(),e4=new THREE.Euler();

// ---------------- 1) Xeroc fantasma ----------------
const xGhost=()=>{const X=window.XEROC||(typeof XEROC!=='undefined'?XEROC:null);if(X&&X.g&&X.g.visible&&X.g.position.lengthSq()<1)setXOp(X,0);};

// ---------------- 2) vórtice ----------------
pitMat.fragmentShader=`uniform float uTime;varying vec2 vUv;
 float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=n1(p)*a;p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
 void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x),d=log(max(r,.003));
  float t=uTime;
  // espiral logarítmica: quanto mais perto do centro, mais "fundo" e mais rápido
  float sw=a+d*2.7-t*.85;
  float arms=pow(.5+.5*sin(sw*4.),2.5);
  float tu=fb(vec2(sw*1.4,d*3.2-t*.9)),tu2=fb(vec2(a*3.+t*.4,d*7.-t*1.8)+tu);
  vec3 cP=vec3(.55,.12,1.),cC=vec3(.12,.85,1.),cM=vec3(1.,.18,.75);
  float m=fract(sw*.159+tu*.6+d*.1);
  vec3 col=mix(cP,cC,smoothstep(.15,.45,m));col=mix(col,cM,smoothstep(.55,.8,m));col=mix(col,cP,smoothstep(.85,1.,m));
  float I=(arms*.75+tu*.7+pow(tu2,2.)*.8)*smoothstep(1.,.2,r);
  col*=I*.95;
  col=col/(1.+col*.45);
  // filetes claros sendo sugados
  col+=vec3(.9,.8,1.)*pow(max(0.,sin(sw*12.+tu*6.)),24.)*smoothstep(.9,.25,r)*.8;
  // disco de acreção e horizonte de eventos
  float ring=exp(-pow((r-.15)/.045,2.));col+=mix(cC,cM,.5+.5*sin(a*3.-t*4.))*ring*(.9+.3*sin(t*3.));
  col*=smoothstep(.075,.12,r);
  col+=vec3(.25,.05,.45)*smoothstep(1.,.5,r)*.25;
  // escurece na borda para fundir com a cratera
  col*=mix(.15,1.,smoothstep(1.,.8,r));
  gl_FragColor=vec4(col,1.);}`;
pitMat.needsUpdate=true;
// partículas espiralando para dentro
{const N=1800,pos=new Float32Array(N*3),at=new Float32Array(N*4);
 for(let i=0;i<N;i++){at.set([R36()*6.283,R36(),.08+R36()*.12,R36()],i*4);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(at,4));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:T36,uS:{value:innerHeight*.5}},
  vertexShader:`uniform float uT,uS;attribute vec4 aS;varying float vA;varying vec3 vC;
  void main(){float f=fract(uT*aS.z+aS.w);float r=mix(74.,4.,pow(f,.8));float a=aS.x+uT*.6+3.2*log(74./r);
   vec3 p=vec3(cos(a)*r,-31.+(1.-f)*10.*aS.y,sin(a)*r);
   vC=aS.y<.33?vec3(.45,.15,1.):aS.y<.66?vec3(.15,.8,1.):vec3(1.,.2,.75);vA=smoothstep(0.,.15,f)*smoothstep(1.,.85,f);
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min((.3+aS.y*.45)*uS/max(-mv.z,.1),9.);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);float a=max(0.,1.-d*2.)*vA;if(a<.01)discard;gl_FragColor=vec4(vC*a,a);}`});
 const pts=new THREE.Points(g,mat);pts.frustumCulled=false;scene.add(pts);addEventListener('resize',()=>{mat.uniforms.uS.value=innerHeight*.5;});}
// anéis de energia em camadas (descem e giram)
const VR=[];
[[62,-24,.35,C(.6,.2,1.4)],[46,-27,-.55,C(.2,1.2,1.5)],[30,-29.5,.9,C(1.5,.3,1.1)],[16,-31.3,-1.4,C(1.2,.9,1.8)]].forEach(([r,y,w,c])=>{
 const m=new THREE.Mesh(new THREE.TorusGeometry(r,.25,6,120),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}));
 m.rotation.x=Math.PI/2;m.position.y=y;scene.add(m);VR.push({m,w,y});});
// ---------------- 3) névoa orbitando as bordas do mapa ----------------
{const N=3400,pos=new Float32Array(N*3),at=new Float32Array(N*4),au=new Float32Array(N*4);
 for(let i=0;i<N;i++){at.set([R36()*6.283,rr(560,780),rr(-90,70),R36()],i*4);au.set([(R36()<.85?1:-1)*rr(.12,.32),rr(45,130),R36()*3|0,R36()],i*4);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aA',new THREE.BufferAttribute(at,4));g.setAttribute('aB',new THREE.BufferAttribute(au,4));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.NormalBlending,fog:false,uniforms:{uT:T36,uS:{value:innerHeight*.5}},
  vertexShader:`uniform float uT,uS;attribute vec4 aA,aB;varying vec3 vC;varying float vS,vA;
  void main(){float a=aA.x+uT*aB.x;float r=aA.y+sin(uT*.7+aA.w*20.)*14.;
   vec3 p=vec3(cos(a)*r,aA.z+sin(uT*.9+aA.x*5.)*6.,sin(a)*r);
   vC=aB.z<.5?vec3(.55,.18,1.):aB.z<1.5?vec3(.15,.8,1.):vec3(1.,.2,.75);vS=aB.w;
   vA=.55+.45*sin(uT*1.3+aA.w*40.);
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(aB.y*uS/max(-mv.z,.1),520.);vA*=smoothstep(25.,140.,-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 vC;varying float vS,vA;
  float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5)discard;
   float n=n1(c*4.+vS*50.)*.6+n1(c*9.-vS*30.)*.4;
   float a=smoothstep(.5,.05,d)*(.35+.65*n)*.3*vA;gl_FragColor=vec4(vC*1.15,a);}`});
 const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=-1;XWORLD.add(pts);addEventListener('resize',()=>{mat.uniforms.uS.value=innerHeight*.5;});}

// faíscas superbrilhantes (HDR, o bloom faz o brilho) orbitando junto com a névoa, mais rápidas, com rastro de cometa
{const N=1400,pos=new Float32Array(N*3),at=new Float32Array(N*4),au=new Float32Array(N*4);
 for(let i=0;i<N;i++){at.set([R36()*6.283,rr(540,800),rr(-100,90),R36()],i*4);au.set([(R36()<.85?1:-1)*rr(.25,.6),rr(2.5,6),R36()*4|0,R36()],i*4);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aA',new THREE.BufferAttribute(at,4));g.setAttribute('aB',new THREE.BufferAttribute(au,4));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{uT:T36,uS:{value:innerHeight*.5}},
  vertexShader:`uniform float uT,uS;attribute vec4 aA,aB;varying vec3 vC;varying float vA;
  void main(){float a=aA.x+uT*aB.x;float r=aA.y+sin(uT*.5+aA.w*30.)*10.;vec3 p=vec3(cos(a)*r,aA.z+sin(uT*1.1+aA.x*7.)*8.,sin(a)*r);
   vC=aB.z<.5?vec3(2.2,.9,4.):aB.z<1.5?vec3(.8,3.6,4.):aB.z<2.5?vec3(4.,.9,3.):vec3(4.,3.6,3.);
   vA=pow(.5+.5*sin(uT*(2.+aB.w*5.)+aA.w*60.),3.)*.85+.15;
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(aB.y*uS/max(-mv.z,.1),2.,24.);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 vC;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);
   float core=exp(-d*d*120.),glow=exp(-d*d*18.)*.45,star=max(0.,1.-abs(c.x)*24.)*max(0.,1.-abs(c.y)*2.2)+max(0.,1.-abs(c.y)*24.)*max(0.,1.-abs(c.x)*2.2);
   float a=(core+glow+star*.6)*vA;if(a<.01)discard;gl_FragColor=vec4(vC*a,a);}`});
 const pts=new THREE.Points(g,mat);pts.frustumCulled=false;XWORLD.add(pts);addEventListener('resize',()=>{mat.uniforms.uS.value=innerHeight*.5;});}

// ---------------- 4) mais árvores ----------------
{const W22=window.W22||{LAKES:[],MTN:[]},W34=window.W34;
 const GR={},GC=12,gk=(x,z)=>Math.floor(x/GC)+'|'+Math.floor(z/GC);TREES.forEach(t=>{(GR[gk(t.x,t.z)]=GR[gk(t.x,t.z)]||[]).push(t);});
 const near=(x,z,r)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=GR[(Math.floor(x/GC)+i)+'|'+(Math.floor(z/GC)+j)];if(l&&l.some(t=>Math.hypot(t.x-x,t.z-z)<r))return true;}return false;};
 const ok=(x,z)=>{const r=Math.hypot(x,z);if(r<110||r>555)return false;const h=groundH(x,z);if(h<-3)return false;
  if(Math.abs(groundH(x+3,z)-groundH(x-3,z))>3.5||Math.abs(groundH(x,z+3)-groundH(x,z-3))>3.5)return false;
  if(!xwClear(x,z,7)||Math.hypot(x-ARENA1.x,z-ARENA1.z)<ARENA1.r+20)return false;
  if(W22.MTN.some(M=>Math.hypot(x-M.x,z-M.z)<M.R*1.25)||W22.LAKES.some(K=>Math.hypot(x-K.x,z-K.z)<K.R+6))return false;
  if(W34){const q=W34.riverAt(x,z);if(q&&q.d<q.hw*2.2)return false;if(W34.SPRINGS.some(S=>Math.hypot(S.x-x,S.z-z)<16)||W34.RUINS.some(R=>Math.hypot(R.x-x,R.z-z)<14))return false;}
  return !near(x,z,8);};
 const L=[];
 // bosques: sementes e árvores em volta, mais algumas soltas
 for(let tries=0;tries<6000&&L.length<N_ARV;tries++){const a=R36()*6.283,r=Math.sqrt(rr(.04,1))*555,cx=Math.cos(a)*r,cz=Math.sin(a)*r;if(!ok(cx,cz))continue;
  const n=R36()<.75?2+(R36()*5|0):1;for(let k=0;k<n&&L.length<N_ARV;k++){const b=R36()*6.283,d=k?rr(7,20):0,x=cx+Math.cos(b)*d,z=cz+Math.sin(b)*d;if(k&&!ok(x,z))continue;
   const t={x,y:groundH(x,z)-.15,z,s:rr(.85,1.45),rot:R36()*6.283,u36:1};L.push(t);TREES.push(t);(GR[gk(x,z)]=GR[gk(x,z)]||[]).push(t);}}
 if(typeof T_VAR!=='undefined'&&L.length){const CH={},TP=[0x8a4dff,0xc44be8,0x4f6bff,0xa65cff,0x2fa9d8,0x5b4fe0],col=new THREE.Color();
  L.forEach((t,i)=>{const v=(i*7+(Math.abs(t.x)|0))%3,key=v+'|'+Math.round(t.x/120)+'|'+Math.round(t.z/120);(CH[key]=CH[key]||{v,L:[]}).L.push(t);});
  for(const key in CH){const c=CH[key],V=T_VAR[c.v],n=c.L.length,ctr=new V3(),box=new THREE.Box3();
   c.L.forEach(t=>box.expandByPoint(p4.set(t.x,t.y+5*t.s,t.z)));box.getCenter(ctr);let R=0;c.L.forEach(t=>{R=Math.max(R,p4.set(t.x,t.y+5*t.s,t.z).distanceTo(ctr)+V.R*t.s*1.3);});
   const mk=(geo,mat)=>{const g=new THREE.BufferGeometry();for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);g.boundingSphere=new THREE.Sphere(ctr.clone(),R);
    const im=new THREE.InstancedMesh(g,mat,n);im.castShadow=im.receiveShadow=true;im.userData.u36=1;return im;};
   const tm=mk(V.trunk,u_tTrunkM),lm=mk(V.leaf,u_tLeafM);lm.customDepthMaterial=u_tDepth;
   c.L.forEach((t,i)=>{q4.setFromEuler(e4.set(rr(-.05,.05),t.rot,rr(-.05,.05)));m4.compose(p4.set(t.x,t.y,t.z),q4,s4.set(t.s*rr(.95,1.05),t.s,t.s*rr(.95,1.05)));tm.setMatrixAt(i,m4);lm.setMatrixAt(i,m4);
    col.setHex(TP[R36()*TP.length|0]).offsetHSL(rr(-.02,.02),0,rr(-.04,.06)).multiplyScalar(1.35);lm.setColorAt(i,col);});
   ROOT.add(tm,lm);}}
 // a grama e as flores em volta continuam; só some a grama exatamente no tronco
 window.W36={arvores:L.length};}

// ---------------- tique ----------------
U_TICKS.push(function w36Tick(dt){T36.value=clock.elapsedTime;xGhost();const t=clock.elapsedTime;
 VR.forEach((v,i)=>{v.m.rotation.z+=dt*v.w;v.m.position.y=v.y+Math.sin(t*.8+i)*.6;v.m.material.opacity=.2+.12*Math.sin(t*2+i*1.7);});});
// fora dos U_TICKS também (o título e as cenas não rodam ticks)
{const rv=renderViews;renderViews=function(){T36.value=clock.elapsedTime;if(!CN.on)xGhost();return rv.apply(this,arguments);};}
window.W36=Object.assign(window.W36||{},{xGhost});
}
