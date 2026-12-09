'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 42 — mundo mais cheio, arena nova, vórtice até as paredes e a recompensa do Xeroc
//  · XEROC: vencer o Xeroc leva direto ao Final 00, que apaga o mundo e recarrega a página em 11 s. O troféu e o
//    pet (upd-32) caíam no chão como drop e sumiam no recarregamento. Agora os dois são dados na hora da vitória
//    (garantidos: cada vitória custa o mundo inteiro) e quem já tinha vencido recebe na próxima vez que abrir o jogo.
//  · VÓRTICE: o redemoinho do fundo da cratera vai até a borda do disco e SOBE PELAS PAREDES: correntes em espiral
//    descendo a parede inteira, turbulência, filetes sendo sugados e anéis de energia; partículas descendo em hélice
//    rente à parede e dois anéis largos perto dela.
//  · ARENA: anéis de runas girando em volta dos cristais dos pilares, arcos de energia ligando os 8 pilares
//    (coroa), poeira dourada subindo pela borda, halo de runas no alto e ondas de luz no piso (somem durante as
//    lutas para não confundir com os avisos de ataque).
//  · MUNDO: as planícies que só tinham grama ganham lugares: bosques de cristal, círculos de menires com runas,
//    ruínas (colunas, arcos, lajes, colunas caídas), cogumelos gigantes luminosos, campos de pedras, bosques de
//    árvores, canteiros de flores luminosas e vaga-lumes. Escolhidos pelos espaços mais vazios (longe de árvores,
//    rios, lagos, montanhas, estradas, NPCs e pontos de interesse); colidem como as árvores (TREES).
//  Ajuste: W42_CFG.  Debug: window.U42.  ?semambiente desliga o mundo novo (arena e vórtice continuam).
// =====================================================================
{
const W42_CFG={sites:120,spacing:42,flowersPer:70,fliesPer:26,treesPer:[4,9]};
const R42=mulberry32(20261210),rr=(a,b)=>a+R42()*(b-a),pick=a=>a[R42()*a.length|0];
const T42={value:0},US42={value:innerHeight*.5};addEventListener('resize',()=>{US42.value=innerHeight*.5;});
const ROOT=new THREE.Group();XWORLD.add(ROOT);
const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),s4=new V3(),p4=new V3(),e4=new THREE.Euler();
const U42={};window.U42=U42;

// =====================================================================
//  1) XEROC: troféu e pet garantidos na vitória
// =====================================================================
function xerocReward(show){LS.set('vitoria_7','1');const nt=LS.get('trofeu_7')!=='1',np=LS.get('pet_7')!=='1';if(!nt&&!np)return false;
 LS.set('trofeu_7','1');LS.set('pet_7','1');LS.set('xeroc_premio_aviso','1');
 if(show)toast('TROFÉU OBTIDO: MÁSCARA SOLAR DOURADA<small>e o pet Querubim — Máscara de Xeroc · na Parede Rúnica e no Pedestal</small>',4);return true;}
{const bd=bossDeath;bossDeath=function(B){const x=!!(B&&B.id==='xeroc'&&!B.dying);const r=bd.apply(this,arguments);
 if(x){xerocReward(true);if(typeof TPQ!=='undefined')for(let k=TPQ.length-1;k>=0;k--)if(TPQ[k].i===7)TPQ.splice(k,1);}return r;};}
// quem já venceu o Xeroc antes desta versão (a vitória ficava gravada, o prêmio não)
if(LS.get('vitoria_7')==='1'||LS.get('final_00')==='1')xerocReward(false);
{let n=0;const iv=setInterval(()=>{n++;if(n>600){clearInterval(iv);return;}if(!started||CN.on||(window.U17&&(U17.pro||U17.ini)))return;clearInterval(iv);
 if(LS.get('xeroc_premio_aviso')==='1'){LS.set('xeroc_premio_aviso','0');setTimeout(()=>toast('RECOMPENSA DO XEROC<small>Máscara Solar Dourada (troféu) e Querubim — Máscara de Xeroc (pet) já estão com você</small>',4.5),1500);}},500);}

// =====================================================================
//  2) VÓRTICE: disco até a borda + paredes da cratera
// =====================================================================
const GLN=`float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=n1(p)*a;p=mat2(.8,.6,-.6,.8)*p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
 vec3 vcol(float m){vec3 cP=vec3(.55,.12,1.),cC=vec3(.12,.85,1.),cM=vec3(1.,.18,.75);vec3 c=mix(cP,cC,smoothstep(.15,.45,m));c=mix(c,cM,smoothstep(.55,.8,m));return mix(c,cP,smoothstep(.85,1.,m));}`;
pitMat.fragmentShader=`uniform float uTime;varying vec2 vUv;
 ${GLN}
 void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x),d=log(max(r,.003)),t=mod(uTime,600.);
  float sw=a+d*2.7-t*.85;
  float arms=pow(.5+.5*sin(sw*4.),2.5);
  float tu=fb(vec2(sw*1.4,d*3.2-t*.9)),tu2=fb(vec2(a*3.+t*.4,d*7.-t*1.8)+tu);
  vec3 col=vcol(fract(sw*.159+tu*.6+d*.1));
  // agora vai até a borda: só diminui um pouco, e a borda acende para emendar com a parede
  float I=(arms*.75+tu*.7+pow(tu2,2.)*.8)*mix(.7,1.,smoothstep(1.,.3,r));
  col*=I*.95;col=col/(1.+col*.45);
  col+=vec3(.9,.8,1.)*pow(max(0.,sin(sw*12.+tu*6.)),24.)*.8;
  float ring=exp(-pow((r-.15)/.045,2.));col+=mix(vec3(.12,.85,1.),vec3(1.,.18,.75),.5+.5*sin(a*3.-t*4.))*ring*(.9+.3*sin(t*3.));
  col*=smoothstep(.075,.12,r);
  col+=vec3(.25,.05,.45)*.25;
  col+=vcol(fract(a*.159+t*.05))*exp(-pow((r-.985)/.03,2.))*.9;   // fio de luz onde o disco encontra a parede
  gl_FragColor=vec4(col,1.);}`;
pitMat.needsUpdate=true;
// a parede: correntes em espiral descendo, turbulência e filetes, mais fortes embaixo
const wallMat=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uTime:pitMat.uniforms.uTime,uMap:{value:typeof stoneTex!=='undefined'?stoneTex:null}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uTime;uniform sampler2D uMap;varying vec2 vUv;
 ${GLN}
 void main(){float a=vUv.x*6.2832,y=vUv.y,t=mod(uTime,600.);
  float sw=a*3.+y*9.+t*1.6;                         // faixas diagonais que escorrem para baixo
  float arms=pow(.5+.5*sin(sw*2.),3.);
  float tu=fb(vec2(a*4.+t*.3,y*6.+t*1.2)),tu2=fb(vec2(sw*1.3,y*14.+t*2.)+tu);
  vec3 vc=vcol(fract(sw*.08+tu*.5+y*.3));
  float k=mix(1.35,.28,smoothstep(0.,1.,y));         // mais forte perto do vórtice
  float I=(arms*.7+tu*.5+pow(tu2,2.)*.75)*k;
  vec3 col=vc*I*.9;col=col/(1.+col*.4);
  col+=vec3(.9,.8,1.)*pow(max(0.,sin(sw*10.+tu*5.)),20.)*.7*k;
  // anéis de energia descendo
  float rg=fract(y*3.+t*.22);col+=vcol(fract(a*.159-t*.1))*exp(-pow((rg-.5)/.025,2.))*.45*k;
  vec3 st=texture2D(uMap,vUv*vec2(10.,2.)).rgb*vec3(.2,.09,.32);
  col=st+col*smoothstep(1.,.86,y);                   // some na boca da cratera, sob o aro
  gl_FragColor=vec4(col,1.);}`});
scene.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='CylinderGeometry'&&o.material&&o.material.side===THREE.BackSide){const P=o.geometry.parameters;if(P&&P.openEnded&&Math.abs(P.radiusTop-(PLAT_R-8.8))<.01){o.material=wallMat;U42.wall=o;}}});
// partículas descendo em hélice rente à parede + anéis largos
{const N=1600,pos=new Float32Array(N*3),at=new Float32Array(N*4);for(let i=0;i<N;i++)at.set([R42()*6.283,R42(),rr(.03,.08),R42()],i*4);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(at,4));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:T42,uS:US42},
  vertexShader:`uniform float uT,uS;attribute vec4 aS;varying float vA;varying vec3 vC;
  void main(){float f=fract(uT*aS.z+aS.w);float y=4.-f*36.;float r=73.6-aS.y*2.5-f*f*6.;float a=aS.x+uT*(.25+aS.y*.2)+f*3.;
   vec3 p=vec3(cos(a)*r,y,sin(a)*r);vC=aS.y<.33?vec3(.6,.2,1.4):aS.y<.66?vec3(.2,1.2,1.5):vec3(1.5,.3,1.1);vA=smoothstep(0.,.1,f)*smoothstep(1.,.9,f);
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min((.35+aS.y*.5)*uS/max(-mv.z,.1),10.);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);float a=max(0.,1.-d*2.)*vA;if(a<.01)discard;gl_FragColor=vec4(vC*a,a);}`});
 const pts=new THREE.Points(g,mat);pts.frustumCulled=false;scene.add(pts);}
const VR42=[];[[72.5,-8,.22,C(.9,.3,1.6)],[72,-20,-.3,C(.3,1.4,1.7)],[70,-29,.4,C(1.6,.4,1.2)]].forEach(([r,y,w,c])=>{
 const m=new THREE.Mesh(new THREE.TorusGeometry(r,.3,6,140),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));
 m.rotation.x=Math.PI/2;m.position.y=y;scene.add(m);VR42.push({m,w,y});});

// =====================================================================
//  3) ARENA
// =====================================================================
const AR={halos:[],arcs:[],floor:null,crown:[]};
{// anéis de runas em volta dos cristais dos pilares
 const gold=new THREE.MeshBasicMaterial({color:C(2.6,1.8,.5)}),cyan=new THREE.MeshBasicMaterial({color:C(.5,1.8,2.6),transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false});
 (typeof PYLONS!=='undefined'?PYLONS:[]).forEach((cr,i)=>{const g=new THREE.Group();g.position.copy(cr.position);scene.add(g);
  const a=new THREE.Mesh(new THREE.TorusGeometry(2.7,.07,5,48),gold);a.rotation.x=Math.PI/2;g.add(a);
  const b=new THREE.Mesh(new THREE.TorusGeometry(3.3,.05,5,48),cyan);b.rotation.set(Math.PI/2+.5,0,.3);g.add(b);
  for(let k=0;k<6;k++){const s=new THREE.Mesh(new THREE.OctahedronGeometry(.18,0),gold);const an=k/6*6.283;s.position.set(Math.cos(an)*2.7,0,Math.sin(an)*2.7);a.add(s);s.position.set(Math.cos(an)*2.7,Math.sin(an)*2.7,0);}
  const gl=glowSprite(C(1.6,1.1,.35),9);g.add(gl);AR.halos.push({g,a,b,i});});
 // arcos de energia ligando os pilares (coroa)
 const arcMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:T42},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT;varying vec2 vUv;void main(){float t=mod(uT,600.);float x=vUv.x;
   float pulse=pow(.5+.5*sin(x*40.-t*6.),6.)+pow(.5+.5*sin(x*13.+t*3.),4.)*.5;
   float core=1.-abs(vUv.y-.5)*2.;core=pow(max(core,0.),1.5);
   vec3 c=mix(vec3(2.4,1.6,.4),vec3(1.2,.5,2.4),.5+.5*sin(x*6.283*2.+t));
   gl_FragColor=vec4(c*(.25+pulse)*core,core*(.18+pulse*.6));}`});
 const P8=(typeof PYLONS!=='undefined'?PYLONS:[]).map(c=>c.position.clone());
 for(let i=0;i<P8.length;i++){const A=P8[i],B=P8[(i+1)%P8.length],M=A.clone().lerp(B,.5);M.y+=7;const O=M.clone().setY(0).normalize().multiplyScalar(4);M.add(O);
  const cv=new THREE.QuadraticBezierCurve3(A.clone().add(v3(0,1.6,0)),M,B.clone().add(v3(0,1.6,0)));const tb=new THREE.Mesh(new THREE.TubeGeometry(cv,40,.28,6,false),arcMat);scene.add(tb);AR.arcs.push(tb);}
 // poeira dourada subindo pela borda da plataforma
 {const N=900,pos=new Float32Array(N*3),at=new Float32Array(N*4);for(let i=0;i<N;i++)at.set([R42()*6.283,rr(86,96),rr(.05,.15),R42()],i*4);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(at,4));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:T42,uS:US42},
   vertexShader:`uniform float uT,uS;attribute vec4 aS;varying float vA;varying vec3 vC;
   void main(){float f=fract(uT*aS.z+aS.w);float a=aS.x+uT*.04+sin(uT*.5+aS.w*20.)*.02;vec3 p=vec3(cos(a)*aS.y,${PLAT_Y.toFixed(2)}+f*16.,sin(a)*aS.y);
    vC=aS.w<.7?vec3(2.4,1.7,.5):vec3(1.3,.5,2.4);vA=sin(f*3.1416);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(.3*uS/max(-mv.z,.1),8.);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);float a=max(0.,1.-d*2.)*vA;if(a<.01)discard;gl_FragColor=vec4(vC*a,a);}`});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;scene.add(pts);}
 // halo de runas no alto (textura desenhada na hora)
 const runeTex=canvasTex(2048,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(255,220,140,1)';g.lineWidth=3;g.shadowColor='#fbbf24';g.shadowBlur=8;
  g.beginPath();g.moveTo(0,6);g.lineTo(w,6);g.moveTo(0,h-6);g.lineTo(w,h-6);g.stroke();const RR=mulberry32(4242);
  for(let x=24;x<w-20;x+=46){const cx=x,cy=h/2;g.beginPath();for(let s=0;s<4;s++){const ax=cx+(RR()-.5)*26,ay=cy+(RR()-.5)*30,bx=cx+(RR()-.5)*26,by=cy+(RR()-.5)*30;g.moveTo(ax,ay);g.lineTo(bx,by);}
   if(RR()<.4){g.moveTo(cx+9,cy);g.arc(cx,cy,9,0,6.283);}g.stroke();}});
 runeTex.wrapS=THREE.RepeatWrapping;
 [[70,PLAT_Y+58,.012,.32],[52,PLAT_Y+54,-.018,.24]].forEach(([r,y,w,op])=>{const geo=new THREE.CylinderGeometry(r,r,4.5,128,1,true);
  const mt=new THREE.MeshBasicMaterial({map:runeTex,color:C(1.8,1.3,.6),transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  mt.map=runeTex.clone();mt.map.needsUpdate=true;mt.map.repeat.set(r>60?3:2,1);mt.map.wrapS=THREE.RepeatWrapping;
  const m=new THREE.Mesh(geo,mt);m.position.y=y;scene.add(m);AR.crown.push({m,w,op});});
 // ondas de luz no piso
 const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{uT:T42,uK:{value:1}},
  vertexShader:`varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT,uK;varying vec2 vP;void main(){float t=mod(uT,600.),r=length(vP),a=atan(vP.y,vP.x);
   float w=fract(t/6.)*90.;float wave=exp(-pow((r-w)/2.2,2.))*(1.-w/90.);
   float w2=fract(t/6.+.5)*90.;wave+=exp(-pow((r-w2)/2.2,2.))*(1.-w2/90.)*.6;
   float spokes=pow(.5+.5*cos(a*8.),40.)*(.35+.65*(.5+.5*sin(r*.25-t*2.)))*smoothstep(10.,22.,r);
   vec3 c=mix(vec3(2.4,1.6,.4),vec3(1.4,.5,2.6),.5+.5*sin(t*.5+r*.05));
   float al=(wave*.55+spokes*.12)*uK*smoothstep(${(PLAT_R-9).toFixed(1)},${(PLAT_R-14).toFixed(1)},r);
   gl_FragColor=vec4(c*al,al);}`});
 const fl=new THREE.Mesh(new THREE.CircleGeometry(PLAT_R-9,96),fm);fl.rotation.x=-Math.PI/2;fl.position.y=getGround(40,0,PLAT_Y+6)+.07;fl.renderOrder=1;scene.add(fl);AR.floor=fl;}
U42.AR=AR;

// =====================================================================
//  4) MUNDO: lugares novos nas planícies vazias
// =====================================================================
const SITES=[];
if(!new URLSearchParams(location.search).has('semambiente')){
 const W22=window.W22||{LAKES:[],MTN:[]},W34=window.W34,W41=window.U41;
 // pontos a evitar (NPCs, POIs, quedas d'água, portais…)
 const AV=[];const av=(p,r)=>{if(p&&isFinite(p.x)&&isFinite(p.z))AV.push({x:p.x,z:p.z,r});};
 if(typeof MEM!=='undefined'&&MEM.isl)av(MEM.isl,30);if(window.U40&&U40.scribe)av(U40.scribe,30);
 if(W34){W34.SPRINGS.forEach(S=>av(S,24));W34.RUINS.forEach(R=>av(R,24));if(W34.PIER&&W34.PIER.x!==undefined)av(W34.PIER,40);W34.FALLS.forEach(F=>av(F,22));}
 av(ARENA1,ARENA1.r+25);
 // índice das árvores (distância ao vazio)
 const TG={},TC=30,tk=(x,z)=>Math.floor(x/TC)+'|'+Math.floor(z/TC);const addT=t=>{(TG[tk(t.x,t.z)]=TG[tk(t.x,t.z)]||[]).push(t);};TREES.forEach(addT);
 const treeD=(x,z)=>{let d=60;const ix=Math.floor(x/TC),iz=Math.floor(z/TC);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const l=TG[(ix+i)+'|'+(iz+j)];if(l)for(const t of l)d=Math.min(d,Math.hypot(t.x-x,t.z-z));}return d;};
 const slope=(x,z,s)=>Math.max(Math.abs(groundH(x+s,z)-groundH(x-s,z)),Math.abs(groundH(x,z+s)-groundH(x,z-s)));
 const okAt=(x,z,pad)=>{const r=Math.hypot(x,z);if(r<105||r>552)return false;const h=groundH(x,z);if(h<-3)return false;if(!xwClear(x,z,pad))return false;
  if(W22.MTN.some(M=>Math.hypot(x-M.x,z-M.z)<M.R*1.3+pad)||W22.LAKES.some(K=>Math.hypot(x-K.x,z-K.z)<K.R+pad+4))return false;
  if(W34){const q=W34.riverAt(x,z);if(q&&q.d<q.hw*1.6+pad)return false;}
  for(const a of AV)if(Math.hypot(x-a.x,z-a.z)<a.r+pad)return false;return true;};
 // candidatos numa grade; os mais vazios primeiro, com espaçamento mínimo
 const C0=[];for(let x=-552;x<=552;x+=12)for(let z=-552;z<=552;z+=12){const jx=x+rr(-5,5),jz=z+rr(-5,5);if(!okAt(jx,jz,8)||slope(jx,jz,4)>4)continue;const d=treeD(jx,jz);if(d<18)continue;C0.push({x:jx,z:jz,d:d+rr(0,10)});}
 C0.sort((a,b)=>b.d-a.d);
 for(const c of C0){if(SITES.length>=W42_CFG.sites)break;if(SITES.some(s=>Math.hypot(s.x-c.x,s.z-c.z)<W42_CFG.spacing))continue;SITES.push({x:c.x,z:c.z,y:groundH(c.x,c.z)});}
 // ----- construção em lotes instanciados (por região, com esfera de corte correta) -----
 const BATCH={};
 function put(key,geo,mat,x,y,z,rx,ry,rz,sx,sy,sz,col,shadow){(BATCH[key]=BATCH[key]||{geo,mat,L:[],shadow:shadow!==false}).L.push([x,y,z,rx,ry,rz,sx,sy,sz,col]);}
 function flush(){const tmpC=new THREE.Color();for(const k in BATCH){const B=BATCH[k],CH={};
  B.L.forEach(o=>{const ck=Math.round(o[0]/180)+'|'+Math.round(o[2]/180);(CH[ck]=CH[ck]||[]).push(o);});
  if(!B.geo.boundingSphere)B.geo.computeBoundingSphere();const gr=B.geo.boundingSphere.radius;
  for(const ck in CH){const L=CH[ck],box=new THREE.Box3(),ctr=new V3();L.forEach(o=>box.expandByPoint(p4.set(o[0],o[1],o[2])));box.getCenter(ctr);let R=0;L.forEach(o=>{R=Math.max(R,p4.set(o[0],o[1],o[2]).distanceTo(ctr)+gr*Math.max(o[6],o[7],o[8]));});
   const g=new THREE.BufferGeometry();for(const a in B.geo.attributes)g.setAttribute(a,B.geo.attributes[a]);if(B.geo.index)g.setIndex(B.geo.index);g.boundingSphere=new THREE.Sphere(ctr,R+1);
   const im=new THREE.InstancedMesh(g,B.mat,L.length);im.castShadow=B.shadow;im.receiveShadow=true;im.userData.u42=1;
   L.forEach((o,i)=>{q4.setFromEuler(e4.set(o[3],o[4],o[5]));m4.compose(p4.set(o[0],o[1],o[2]),q4,s4.set(o[6],o[7],o[8]));im.setMatrixAt(i,m4);if(o[9]!==undefined&&o[9]!==null)im.setColorAt(i,tmpC.set(o[9]));});
   ROOT.add(im);}}}
 const block=(x,y,z,r)=>{if(r<.4)return;const s=Math.min(3.1,(r-.4)/.75);const t={x,y:y-.1,z,s,rot:1,u42:1};TREES.push(t);addT(t);};
 // geometrias
 const G={col:new THREE.CylinderGeometry(.62,.7,1,12),cap:new THREE.BoxGeometry(1.7,.4,1.7),slab:new THREE.BoxGeometry(1,1,1),
  men:(()=>{const g=new THREE.CylinderGeometry(.55,.85,1,5,3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*(1+(y>.3?-.25:0)));}g.translate(0,.5,0);g.computeVertexNormals();return g;})(),
  rune:new THREE.BoxGeometry(.08,.7,.06),rock:new THREE.DodecahedronGeometry(1,0),rock2:new THREE.IcosahedronGeometry(1,0),
  stem:(()=>{const g=new THREE.CylinderGeometry(.16,.26,1,8,3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.5;p.setX(i,p.getX(i)+Math.sin(y*2.4)*.12);}g.translate(0,.5,0);g.computeVertexNormals();return g;})(),
  capM:(()=>{const g=new THREE.SphereGeometry(1,16,8,0,6.2832,0,Math.PI*.5);g.scale(1,.55,1);return g;})(),
  gill:(()=>{const g=new THREE.CircleGeometry(.98,16);g.rotateX(Math.PI/2);return g;})(),
  spot:new THREE.SphereGeometry(.09,6,4),
  flower:(()=>{const L=[];for(let k=0;k<5;k++){const p=new THREE.SphereGeometry(.11,6,4);p.scale(1,.25,.55);p.translate(0,0,.13);p.rotateY(k/5*6.283);L.push(p);}const c=new THREE.SphereGeometry(.06,6,4);L.push(c);
   const st=new THREE.CylinderGeometry(.012,.016,.42,4);st.translate(0,-.22,0);L.push(st);const m=mergeGeos(L.map(g=>g.index?g.toNonIndexed():g));m.translate(0,.42,0);return m;})()};
 // materiais (sem luzes novas: o brilho vem do emissivo + bloom)
 const stoneM=new THREE.MeshStandardMaterial({color:0x8c86a8,roughness:.85,metalness:.05,flatShading:true});
 const darkM=new THREE.MeshStandardMaterial({color:0x2a2238,roughness:.8,flatShading:true,emissive:0x0c0618,emissiveIntensity:1});
 const rockM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true,vertexColors:false});
 const runeM=new THREE.MeshBasicMaterial({color:C(.5,2,2.8)}),runeM2=new THREE.MeshBasicMaterial({color:C(2.6,.6,2.6)});
 const CRC=[C(.35,1.9,2.9),C(2.6,.7,2.8),C(1.9,1.1,2.9),C(2.9,2.4,.6)];
 const crysM=CRC.map(c=>new THREE.MeshStandardMaterial({color:new THREE.Color(c.r*.25,c.g*.25,c.b*.25),emissive:c.clone().multiplyScalar(.5),emissiveIntensity:1,metalness:.3,roughness:.1,flatShading:true}));
 const stemM=new THREE.MeshStandardMaterial({color:0xd8cfe8,roughness:.7,emissive:0x281a40,emissiveIntensity:1});
 const capC=[[0x6d28d9,0x22d3ee],[0x86198f,0xf0abfc],[0x1e3a8a,0x67e8f9],[0x9d174d,0xfbcfe8]];
 const capM=capC.map(([b,e])=>new THREE.MeshStandardMaterial({color:b,roughness:.5,emissive:e,emissiveIntensity:.35}));
 const gillM=capC.map(([b,e])=>new THREE.MeshBasicMaterial({color:new THREE.Color(e).multiplyScalar(1.6),side:THREE.DoubleSide}));
 const spotM=new THREE.MeshBasicMaterial({color:C(2.6,2.4,2.8)});
 const flowM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,emissive:0x8844aa,emissiveIntensity:.5});
 const FLC=[0xf0abfc,0x67e8f9,0xfde68a,0xc4b5fd,0xfb7185,0xa5f3fc];
 const flies=[];const treeAdd=[];
 const G0=(x,z)=>groundH(x,z);
 // ----- temas -----
 function crystalGrove(S){const n=5+(R42()*6|0);for(let k=0;k<n;k++){const a=rr(0,6.283),d=k?rr(2,9):0,x=S.x+Math.cos(a)*d,z=S.z+Math.sin(a)*d,y=G0(x,z),big=k===0?rr(2.6,3.6):rr(1,2.3),m=crysM[(k+S.k)%4];
  const cl=2+(R42()*4|0);for(let c=0;c<cl;c++){const b=rr(0,6.283),o=c?rr(.5,1.4)*big*.5:0,s=c?big*rr(.45,.75):big;put('cr'+((k+S.k+c)%4),crystalGeo,crysM[(k+S.k+c)%4],x+Math.cos(b)*o,y-.3,z+Math.sin(b)*o,c?Math.cos(b)*rr(.25,.6):rr(-.1,.1),rr(0,6),c?Math.sin(b)*rr(.25,.6):rr(-.1,.1),s,s*rr(1.1,1.9),s);}
  block(x,y,z,big*.55);}
  for(let k=0;k<4;k++){const a=rr(0,6.283),d=rr(3,11),x=S.x+Math.cos(a)*d,z=S.z+Math.sin(a)*d,s=rr(.6,1.4);put('rk',G.rock,rockM,x,G0(x,z)-s*.3,z,rr(0,3),rr(0,3),rr(0,3),s,s*rr(.5,.8),s,0x4a3f66);}
  const gl=glowSprite(CRC[S.k%4].clone().multiplyScalar(.35),18);gl.position.set(S.x,S.y+3,S.z);ROOT.add(gl);}
 function stoneCircle(S){const n=7+(R42()*4|0),R=rr(7,10.5);for(let k=0;k<n;k++){if(R42()<.12)continue;const a=k/n*6.283+rr(-.08,.08),x=S.x+Math.cos(a)*R,z=S.z+Math.sin(a)*R,y=G0(x,z),h=rr(3,5.2),w=rr(1,1.4),tilt=R42()<.25?rr(.1,.3):rr(-.04,.04);
   put('men',G.men,darkM,x,y-.4,z,tilt,-a+Math.PI/2,0,w,h,w*.7);put(k%2?'ru2':'ru',G.rune,k%2?runeM2:runeM,x-Math.cos(a)*w*.52,y+h*.5,z-Math.sin(a)*w*.52,0,-a+Math.PI/2,0,1,1,1,null,false);block(x,y,z,w*.75);}
  // altar com cristal
  put('sl',G.slab,stoneM,S.x,S.y+.35,S.z,0,rr(0,3),0,3,.8,2.2);block(S.x,S.y,S.z,1.6);const cr=crysM[S.k%4];put('cr'+(S.k%4),crystalGeo,cr,S.x,S.y+.7,S.z,0,rr(0,3),0,.7,1,.7);
  const gl=glowSprite(CRC[S.k%4].clone().multiplyScalar(.5),12);gl.position.set(S.x,S.y+3,S.z);ROOT.add(gl);
  for(let k=0;k<3;k++){const a=rr(0,6.283),x=S.x+Math.cos(a)*rr(2,5),z=S.z+Math.sin(a)*rr(2,5),s=rr(.5,1.1);put('rk',G.rock,rockM,x,S.y+rr(5,9),z,rr(0,3),rr(0,3),rr(0,3),s,s,s,0x5b4f80);}}   // pedras flutuando
 function ruins(S){const ang=rr(0,6.283),ca=Math.cos(ang),sa=Math.sin(ang);const L=(u,v)=>[S.x+ca*u-sa*v,S.z+sa*u+ca*v];
  // piso de lajes
  for(let u=-3;u<=3;u++)for(let v=-2;v<=2;v++){if(R42()<.35)continue;const [x,z]=L(u*2.6,v*2.6),y=G0(x,z);put('sl',G.slab,stoneM,x,y-.12+rr(-.08,.08),z,rr(-.05,.05),ang+rr(-.08,.08),rr(-.05,.05),2.45,.35,2.45);}
  // colunata (algumas quebradas)
  for(const v of [-5.2,5.2])for(let u=-7.8;u<=7.8;u+=3.9){const [x,z]=L(u,v),y=G0(x,z);const broken=R42()<.45,h=broken?rr(1.5,4.5):rr(6,7.5);
   put('col',G.col,stoneM,x,y+h/2,z,0,rr(0,3),0,1,h,1);if(!broken)put('cap',G.cap,stoneM,x,y+h+.2,z,0,ang,0,1,1,1);block(x,y,z,.95);}
  // arco
  {const [x1,z1]=L(-9.6,-2),[x2,z2]=L(-9.6,2);for(const [x,z] of [[x1,z1],[x2,z2]]){const y=G0(x,z);put('col',G.col,stoneM,x,y+3.5,z,0,0,0,1.1,7,1.1);block(x,y,z,1);}
   const [xm,zm]=L(-9.6,0);put('sl',G.slab,stoneM,xm,G0(xm,zm)+7.3,zm,0,ang+Math.PI/2,0,6,.9,1.6);}
  // colunas caídas
  for(let k=0;k<2;k++){const [x,z]=L(rr(-6,6),rr(7,10)*(R42()<.5?-1:1)),y=G0(x,z),l=rr(4,7);put('col',G.col,stoneM,x,y+.55,z,0,rr(0,6),Math.PI/2,1,l,1);}
  const gl=glowSprite(C(.8,.6,1.4).multiplyScalar(.3),26);gl.position.set(S.x,S.y+4,S.z);ROOT.add(gl);}
 function mushrooms(S){const n=4+(R42()*5|0);for(let k=0;k<n;k++){const a=rr(0,6.283),d=k?rr(2.5,10):0,x=S.x+Math.cos(a)*d,z=S.z+Math.sin(a)*d,y=G0(x,z),h=k?rr(1.5,4.5):rr(5,7.5),cr=h*rr(.45,.6),ci=(S.k+k)%4;
   put('stem',G.stem,stemM,x,y-.1,z,rr(-.08,.08),rr(0,6),rr(-.08,.08),h*.22,h,h*.22);put('cap'+ci,G.capM,capM[ci],x,y+h-.05,z,rr(-.08,.08),rr(0,6),rr(-.08,.08),cr,cr,cr);
   put('gil'+ci,G.gill,gillM[ci],x,y+h-.06,z,0,0,0,cr,1,cr,null,false);
   for(let s=0;s<5;s++){const b=rr(0,6.283),rad=rr(.3,.8);put('spot',G.spot,spotM,x+Math.cos(b)*cr*rad,y+h-.05+cr*.55*Math.sqrt(1-rad*rad),z+Math.sin(b)*cr*rad,0,0,0,cr*.8,cr*.5,cr*.8,null,false);}
   if(h>2)block(x,y,z,h*.11+.2);}
  for(let k=0;k<14;k++){const a=rr(0,6.283),d=rr(1,12),x=S.x+Math.cos(a)*d,z=S.z+Math.sin(a)*d,y=G0(x,z),h=rr(.3,.9),ci=(S.k+k)%4;put('stem',G.stem,stemM,x,y-.05,z,0,0,0,h*.25,h,h*.25,undefined,false);put('cap'+ci,G.capM,capM[ci],x,y+h-.03,z,0,0,0,h*.55,h*.55,h*.55,undefined,false);}
  const gl=glowSprite(new THREE.Color(capC[S.k%4][1]).multiplyScalar(.45),20);gl.position.set(S.x,S.y+4,S.z);ROOT.add(gl);}
 function boulders(S){const n=6+(R42()*7|0);for(let k=0;k<n;k++){const a=rr(0,6.283),d=k?rr(2,12):0,x=S.x+Math.cos(a)*d,z=S.z+Math.sin(a)*d,s=k?rr(.8,2.2):rr(2.4,3.4),y=G0(x,z);
   put('rk'+(k%2),k%2?G.rock2:G.rock,rockM,x,y-s*.25,z,rr(0,3),rr(0,6),rr(0,3),s*rr(.9,1.3),s*rr(.6,.9),s,pick([0x4a3f66,0x3d3556,0x5b4f80,0x2f2a44]));block(x,y,z,s*.85);}
  for(let k=0;k<3;k++){const a=rr(0,6.283),x=S.x+Math.cos(a)*rr(1,8),z=S.z+Math.sin(a)*rr(1,8),cr=crysM[(S.k+k)%4];put('cr'+((S.k+k)%4),crystalGeo,cr,x,G0(x,z)-.2,z,rr(-.3,.3),rr(0,6),rr(-.3,.3),.5,.8,.5);}}
 function grove(S){const n=W42_CFG.treesPer[0]+(R42()*(W42_CFG.treesPer[1]-W42_CFG.treesPer[0])|0);for(let k=0;k<n;k++){const a=rr(0,6.283),d=k?rr(5,16):0,x=S.x+Math.cos(a)*d,z=S.z+Math.sin(a)*d;if(!okAt(x,z,2))continue;
   const t={x,y:G0(x,z)-.15,z,s:rr(.9,1.6),rot:R42()*6.283,u42:1};TREES.push(t);addT(t);treeAdd.push(t);}}
 const THEMES=[[crystalGrove,22],[stoneCircle,13],[ruins,13],[mushrooms,18],[boulders,12],[grove,22]];const TW=THEMES.reduce((s,t)=>s+t[1],0);
 SITES.forEach((S,i)=>{S.k=i%4;let r=R42()*TW;let f=THEMES[0][0];for(const [fn,w] of THEMES){if((r-=w)<0){f=fn;break;}}S.theme=f.name;try{f(S);}catch(e){console.warn('u42 site',e);}
  // canteiro de flores e vaga-lumes em volta de todo lugar
  for(let k=0;k<W42_CFG.flowersPer;k++){const a=rr(0,6.283),d=Math.sqrt(R42())*20,x=S.x+Math.cos(a)*d,z=S.z+Math.sin(a)*d;if(!okAt(x,z,0))continue;const s=rr(.8,1.8);put('fl',G.flower,flowM,x,G0(x,z)-.05,z,rr(-.15,.15),rr(0,6),rr(-.15,.15),s,s,s,pick(FLC),false);}
  for(let k=0;k<W42_CFG.fliesPer;k++){const a=rr(0,6.283),d=Math.sqrt(R42())*18,x=S.x+Math.cos(a)*d,z=S.z+Math.sin(a)*d;flies.push([x,G0(x,z)+rr(.6,3.5),z]);}});
 // árvores dos bosques (mesmo modelo realista do upd-6/36)
 if(typeof T_VAR!=='undefined'&&treeAdd.length){const TP=[0x8a4dff,0xc44be8,0x4f6bff,0xa65cff,0x2fa9d8,0x5b4fe0],col=new THREE.Color(),CH={};
  treeAdd.forEach((t,i)=>{const v=(i*7+(Math.abs(t.x)|0))%3,key=v+'|'+Math.round(t.x/150)+'|'+Math.round(t.z/150);(CH[key]=CH[key]||{v,L:[]}).L.push(t);});
  for(const key in CH){const c=CH[key],V=T_VAR[c.v],n=c.L.length,ctr=new V3(),box=new THREE.Box3();c.L.forEach(t=>box.expandByPoint(p4.set(t.x,t.y+5*t.s,t.z)));box.getCenter(ctr);let R=0;c.L.forEach(t=>{R=Math.max(R,p4.set(t.x,t.y+5*t.s,t.z).distanceTo(ctr)+V.R*t.s*1.3);});
   const mk=(geo,mat)=>{const g=new THREE.BufferGeometry();for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);g.boundingSphere=new THREE.Sphere(ctr.clone(),R);const im=new THREE.InstancedMesh(g,mat,n);im.castShadow=im.receiveShadow=true;im.userData.u42=1;return im;};
   const tm=mk(V.trunk,u_tTrunkM),lm=mk(V.leaf,u_tLeafM);lm.customDepthMaterial=u_tDepth;
   c.L.forEach((t,i)=>{q4.setFromEuler(e4.set(rr(-.05,.05),t.rot,rr(-.05,.05)));m4.compose(p4.set(t.x,t.y,t.z),q4,s4.set(t.s,t.s,t.s));tm.setMatrixAt(i,m4);lm.setMatrixAt(i,m4);col.setHex(pick(TP)).offsetHSL(rr(-.02,.02),0,rr(-.04,.06)).multiplyScalar(1.35);lm.setColorAt(i,col);});
   ROOT.add(tm,lm);}}
 flush();
 // vaga-lumes (GPU)
 if(flies.length){const n=flies.length,pos=new Float32Array(n*3),at=new Float32Array(n*4);flies.forEach((p,i)=>{pos.set(p,i*3);at.set([R42()*6.283,R42(),rr(.4,1.2),R42()*3|0],i*4);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(at,4));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:T42,uS:US42},
   vertexShader:`uniform float uT,uS;attribute vec4 aS;varying float vA;varying vec3 vC;
   void main(){float t=mod(uT,600.)*aS.z+aS.x*10.;vec3 p=position+vec3(sin(t*.7+aS.x)*1.6,sin(t*1.1)*.6,cos(t*.6+aS.y*6.)*1.6);
    vC=aS.w<.5?vec3(2.4,2.,.6):aS.w<1.5?vec3(.6,2.2,2.6):vec3(2.4,.8,2.6);vA=pow(.5+.5*sin(t*2.3+aS.y*30.),2.);
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(.22*uS/max(-mv.z,.1),1.5,7.);vA*=smoothstep(160.,40.,-mv.z);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);float a=(exp(-d*d*40.)+exp(-d*d*8.)*.3)*vA;if(a<.01)discard;gl_FragColor=vec4(vC*a,a);}`});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;ROOT.add(pts);}
 U42.trees=treeAdd.length;U42.flies=flies.length;}
U42.SITES=SITES;

// =====================================================================
//  5) TIQUE (também nas cutscenes)
// =====================================================================
{const rv=renderViews;renderViews=function(){const t=clock.elapsedTime,dt=Math.min(.1,Math.max(0,t-(U42.lt||t)));U42.lt=t;T42.value=t%600;
 for(const v of VR42){v.m.rotation.z+=dt*v.w;v.m.position.y=v.y+Math.sin(t*.7+v.y)*.8;v.m.material.opacity=.25+.12*Math.sin(t*1.7+v.y);}
 for(const H of AR.halos){H.a.rotation.z+=dt*.6;H.b.rotation.z-=dt*.9;H.g.position.y=PYLONS[H.i].position.y;}
 for(const c of AR.crown){c.m.rotation.y+=dt*c.w;}
 if(AR.floor){const k=AR.floor.material.uniforms.uK,want=(typeof isBossFightActive==='function'&&isBossFightActive())?0:1;k.value+=(want-k.value)*Math.min(1,dt*2);AR.floor.visible=k.value>.01;}
 return rv.apply(this,arguments);};}
}
