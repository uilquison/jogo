'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 41 — SHIMMER FLUIDO (rios, lagos, poças e cachoeiras com física de escoamento)
//  · RIOS: shaders novos (material próprio, os do upd-34 ficam de reserva). A textura da superfície é ADVECTADA
//    pela correnteza em duas fases defasadas (técnica de flow map: a água anda sem a textura esticar), com
//    velocidade que segue a física do canal: mais rápida no meio que nas margens e mais rápida nas descidas
//    (aF = declive do leito, calculado do nível do rio). Corredeiras ganham ondas estacionárias e espuma; as
//    margens, espuma e redemoinhos. Luz: Fresnel de Schlick, reflexo do céu com película fina iridescente
//    (o arco-íris do Shimmer muda com o ângulo), absorção pela profundidade (raso = rosa-claro luminoso,
//    fundo = violeta), cáusticas brilhando por dentro e brilho especular do sol.
//  · LAGOS e POÇAS: ondulação de vento em várias direções, marolas batendo na margem; nas poças ao pé das
//    cachoeiras, anéis de impacto saindo do centro e espuma fervendo; nas nascentes, borbulho mais calmo.
//  · CACHOEIRAS (as 4 das ilhas e 3 novas, onde cada rio despenca no abismo da borda): malha refeita com a
//    trajetória de um jato (saída horizontal + queda ½·g·t², a mesma parábola), e a textura viaja no tempo de
//    queda √(2h/g): a água ACELERA descendo, a lâmina lisa do topo se rompe em fitas e vira espuma aerada
//    embaixo, com um véu de névoa por fora. Respingos balísticos na base, gotas soltando da lâmina e névoa
//    subindo (tudo na GPU, partículas sem custo de CPU).
//  · FÍSICA NO JOGADOR: dentro do rio a correnteza empurra rio abaixo (mais forte no meio e nas descidas; some
//    perto da queda da borda para ninguém ser jogado no abismo); no pé das cachoeiras o impacto empurra para fora.
//  Ajuste: SF_CFG.  Teste: window.U41.  ?shimmer=simples mantém os shaders antigos (PC fraco).
// =====================================================================
{
const SF_CFG={cur:2.8,curSlope:6,curMax:3,splash:4.5,spray:150,drops:70,mist:36,edgeH:62,edgeV0:4.2,fallRows:64,fallCols:22};
const W34=window.W34,W22=window.W22||{LAKES:[]};
if(!W34||!W34.RIV||new URLSearchParams(location.search).get('shimmer')==='simples'){window.U41={off:true};}
else{
const T41={value:0},US={value:innerHeight*.5};
addEventListener('resize',()=>{US.value=innerHeight*.5;});
const FP=THREE.ShaderChunk.fog_pars_fragment,ATMO=FP.slice(FP.indexOf('const vec3 SUN_DIR'),FP.indexOf('\n#else'));
const FOGU=grassMat.uniforms;
const ROOT=new THREE.Group();XWORLD.add(ROOT);
const RND=mulberry32(41041),rr=(a,b)=>a+RND()*(b-a);
const uni=o=>Object.assign({uT:T41,fogColor:FOGU.fogColor,fogDensity:FOGU.fogDensity},o||{});

// ---------- GLSL comum: ruído, película fina, céu refletido, cáusticas e a luz da superfície ----------
const GL_COMMON=`uniform float uT;uniform vec3 fogColor;uniform float fogDensity;
${ATMO}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}   // hash sem seno: não degrada com coordenadas grandes
float n1(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),u.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),u.x),u.y);}
const mat2 RM=mat2(.8,.6,-.6,.8);
float fb3(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=n1(p)*a;p=RM*p*2.03+vec2(17.3,9.1);a*=.5;}return s/.875;}
// película fina: a cor de interferência depende do ângulo (c = cos) e da espessura (d)
vec3 film(float c,float d){float ph=d*(2.4-1.3*c);return .55+.45*cos(6.2832*(ph+vec3(0.,.33,.67)));}
// o céu do Firmamento visto no reflexo
vec3 skyR(vec3 R){float y=max(R.y,0.);vec3 c=mix(vec3(1.,.42,.86),vec3(.42,.16,.78),smoothstep(0.,.25,y));c=mix(c,vec3(.07,.04,.18),smoothstep(.25,.85,y));
 float nb=fb3(R.xz/(R.y+.35)*1.6);c+=vec3(.5,.2,.7)*nb*nb*.45*(1.-y);
 float s=max(dot(R,SUN_DIR),0.);return c+vec3(1.,.85,.95)*(pow(s,900.)*12.+pow(s,12.)*.16);}
// cáusticas: a luz focada pelas ondas, vista por dentro do líquido
float caus(vec2 p,float t){vec2 q=p+vec2(fb3(p*.7+t*.2),fb3(p*.7-t*.17+3.1))*1.4;float a=abs(n1(q*1.3+t*.3)-.5),b=abs(n1(q*2.1-t*.25+7.)-.5);return pow(1.-min(a,b)*2.,7.);}
vec3 shade(vec3 N,vec3 V,float dep,float fd,float glow,out float F){
 float c=max(dot(N,V),0.);F=.035+.965*pow(1.-c,5.);
 vec3 R=reflect(-V,N);if(R.y<0.)R.y=-R.y*.5;R=normalize(R);
 vec3 rf=skyR(R)*mix(vec3(1.),film(c,fd),.7);
 float k=1.-exp(-dep*.55);
 vec3 body=mix(vec3(1.,.52,.95),vec3(.30,.09,.52),k)*mix(vec3(1.),film(c*.6+.2,fd+.3),.45);
 float dif=.55+.45*max(dot(N,SUN_DIR),0.);
 vec3 col=mix(body*(.30*dif+glow),rf,F);
 float s=max(dot(R,SUN_DIR),0.);return col+vec3(1.,.92,1.)*(pow(s,350.)*4.5+pow(s,48.)*.3);}
// estrelinhas que acendem e apagam (a assinatura do Shimmer)
float twk(vec2 w,float t){vec2 g=w*1.5;vec2 c=floor(g);float r=h1(c);vec2 f=fract(g)-.5-(vec2(h1(c+3.1),h1(c+7.7))-.5)*.6;
 float tw=pow(max(0.,sin(t*(1.5+r*3.)+r*40.)),18.);return (max(0.,1.-length(f)*7.)+max(0.,1.-abs(f.x)*30.)*max(0.,1.-abs(f.y)*3.)+max(0.,1.-abs(f.y)*30.)*max(0.,1.-abs(f.x)*3.))*tw*step(.6,r);}
`;

// =====================================================================
//  1) RIOS
// =====================================================================
const rivMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:uni(),extensions:{derivatives:true},
 vertexShader:`uniform float uT;attribute float aD;attribute float aF;attribute vec2 aDir;varying float vD;varying float vF;varying vec2 vUv;varying vec2 vDir;varying vec3 vW;
 void main(){vec4 w=modelMatrix*vec4(position,1.);float x=uv.x*2.-1.,pr=max(0.,1.-x*x),s=uv.y*10.;
  // marolas correndo rio abaixo + ondas estacionárias nas corredeiras (não andam: ficam presas ao leito)
  w.y+=(sin(s*.9-uT*3.2+uv.x*3.)*.04+sin(s*2.1-uT*5.+1.3)*.02)*pr+sin(s*1.35+uv.x*2.)*.07*pr*clamp(aF-1.4,0.,1.5);
  vW=w.xyz;vD=aD;vF=aF;vUv=uv;vDir=aDir;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying float vD;varying float vF;varying vec2 vUv;varying vec2 vDir;varying vec3 vW;
 ${GL_COMMON}
 // domínio girado: as linhas da grade do ruído não ficam paralelas à correnteza (viravam riscos parados)
 float hgt(vec2 p){p=mat2(.83,.55,-.55,.83)*p;return fb3(p*.42)*.6+n1(p*1.7)*.28+n1(p*4.3+3.7)*.12;}
 void main(){if(vD<-.05)discard;
  float x=vUv.x*2.-1.,pr=max(0.,1.-x*x);
  float spd=(.62+.38*pr)*vF*1.5;                    // m/s: canal mais rápido no meio e nas descidas
  vec2 P=vec2(vUv.x*13.,vUv.y*10.);                // metros (atravessado, ao longo)
  vec2 sw=vec2(sin(P.y*.35+uT*.6)*.7*(1.-pr),0.);  // redemoinhos perto das margens
  // advecção em duas fases: cada fase anda com a água e reinicia quando a outra está no auge
  float per=1.5,t0=fract(uT/per),t1=fract(uT/per+.5),w0=1.-abs(1.-2.*t0);
  vec2 A=P+sw+vec2(0.,-spd*t0*per),B=P+sw+vec2(0.,-spd*t1*per)+vec2(1.85,3.55);
  float e=.15,ha=hgt(A),hb=hgt(B);
  vec2 ga=vec2(hgt(A+vec2(e,0.))-ha,hgt(A+vec2(0.,e))-ha)/e,gb=vec2(hgt(B+vec2(e,0.))-hb,hgt(B+vec2(0.,e))-hb)/e;
  vec2 gr=mix(gb,ga,w0);float hh=mix(hb,ha,w0);
  float rap=clamp((vF-1.25)*.6,0.,1.);
  gr.y+=cos(P.y*1.35+vUv.x*2.)*.5*rap*pr;          // a inclinação das ondas estacionárias
  vec3 al=vec3(vDir.x,0.,vDir.y),ac=vec3(-vDir.y,0.,vDir.x);
  vec3 N=normalize(vec3(0.,1.,0.)-(ac*gr.x+al*gr.y)*(.75+.45*rap));
  // espuma: margens, corredeiras e fios longos que a correnteza estica
  float bank=1.-smoothstep(0.,.9,vD);
  vec2 fA=A*vec2(.9,.5),fB=B*vec2(.9,.5);float fn=mix(fb3(fB*1.3),fb3(fA*1.3),w0);
  float foam=smoothstep(.68-.14*rap-.25*bank,.92,fn)*(bank*.9+rap*.55+.12*(1.-pr));
  float th=mix(n1(vec2(fB.x*2.2,fB.y*.45)),n1(vec2(fA.x*2.2,fA.y*.45)),w0);foam=clamp(foam+smoothstep(.82,.97,th)*(.1+.4*rap)*(.3+.7*(1.-pr)),0.,1.);
  // encosta da borda: a água despenca pela rocha em lençóis brancos e rápidos
  float cas=smoothstep(3.3,3.6,vF);if(cas>0.){float cs=mix(fb3(B*vec2(1.4,.32)+3.3),fb3(A*vec2(1.4,.32)+3.3),w0);foam=mix(foam,smoothstep(.3,.7,cs),cas*.9);}
  float cg=mix(caus(B*.33,uT),caus(A*.33,uT),w0)*exp(-max(vD,0.)*.35);   // cáusticas também advectadas (com uT*spd elas esticavam em riscos)
  vec3 V=normalize(cameraPosition-vW);float F;
  vec3 col=shade(N,V,max(vD,0.),hh*1.5+P.y*.003+uT*.02,.12+cg*.5,F);
  col+=film(.5,hh+uT*.05)*cg*.3;
  col=mix(col,vec3(1.,.88,1.)*(.85+.3*max(dot(N,SUN_DIR),0.)),foam*.85);
  col+=vec3(1.,.85,1.)*twk(vW.xz+vec2(0.,-uT*.3),uT)*1.3*(1.-foam);
  float a=clamp(mix(.6,.95,1.-exp(-max(vD,0.)*.9))+F*.25+foam*.5,0.,1.)*smoothstep(-.05,.3,vD);
  col=atmo(col,vW,fogColor,fogDensity);gl_FragColor=vec4(col,a);}`});

// lagos e poças: sem correnteza; vento em várias direções, marolas na margem e (nas poças) anéis de impacto
function stillMat(o){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:uni({uR:{value:o.R||0},uImp:{value:o.imp||0}}),extensions:{derivatives:true},
 vertexShader:`uniform float uT;attribute float aD;varying float vD;varying vec3 vW;varying vec2 vL;
 void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.21+uT*1.3)*.05+sin(w.z*.17-uT*1.1)*.05;vW=w.xyz;vD=aD;vL=position.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float uR,uImp;varying float vD;varying vec3 vW;varying vec2 vL;
 ${GL_COMMON}
 float hgt(vec2 p){return fb3(p*.25+uT*vec2(.05,.03))*.5+fb3(p*.6-uT*vec2(.04,-.07)+4.)*.32+n1(p*1.8+uT*vec2(.3,.1))*.18;}
 void main(){if(vD<-.02)discard;
  vec2 p=vW.xz;float e=.18,h0=hgt(p);vec2 gr=vec2(hgt(p+vec2(e,0.))-h0,hgt(p+vec2(0.,e))-h0)/e*.55;
  float r=length(vL),foam=0.;
  if(uR>0.){vec2 d=vL/max(r,.001);
   // anéis de impacto/borbulho: onda que sai do centro e perde força com a distância
   float ph=r*2.3-uT*5.5,am=exp(-r*.22)*uImp;gr+=d*cos(ph)*2.3*am*.35;
   foam=smoothstep(3.8*uImp+.6,0.,r)*smoothstep(.35,.75,fb3(vL*1.6+vec2(uT*1.3,-uT*.9)))*1.4+smoothstep(.55,1.,sin(ph)*.5+.5+(fb3(vL*.8+uT*.2)-.5)*.7)*am*.4;}
  vec3 N=normalize(vec3(-gr.x,1.,-gr.y));
  // marolas quebrando na margem
  float sh=1.-smoothstep(0.,1.1,vD);foam+=sh*smoothstep(.45,.9,sin(vD*7.-uT*2.2+fb3(p*.5)*4.)*.5+.5)*.8+sh*.25;
  foam=clamp(foam,0.,1.);
  float cg=caus(p*.3,uT)*exp(-max(vD,0.)*.35);
  vec3 V=normalize(cameraPosition-vW);float F;
  vec3 col=shade(N,V,max(vD,.0),h0*1.4+dot(p,vec2(.004,.003))+uT*.025,.12+cg*.5,F);
  col+=film(.5,h0+uT*.04)*cg*.28;
  col=mix(col,vec3(1.,.88,1.)*(.85+.3*max(dot(N,SUN_DIR),0.)),foam*.8);
  col+=vec3(1.,.85,1.)*twk(p,uT)*1.4*(1.-foam);
  float a=clamp(mix(.62,.95,smoothstep(.2,2.5,vD))+F*.25+foam*.4,0.,1.)*smoothstep(-.02,.25,vD);
  if(uR>0.)a*=smoothstep(uR,uR*.82,r);
  col=atmo(col,vW,fogColor,fogDensity);gl_FragColor=vec4(col,a);}`});}
const lakeMat=stillMat({});

// troca os materiais e dá a cada vértice do rio o sentido do fluxo (aDir) e a velocidade pelo declive (aF)
let oldRiv=null,oldFall=null;const POOLS=[];
W34.RIV.forEach(R=>{const m=R.mesh;if(!m)return;oldRiv=oldRiv||m.material;const g=m.geometry,K=g.attributes.position.count/R.n|0;if(!K)return;
 // a borda: o primeiro ponto, já perto do fim, em que o chão some debaixo do rio
 // jc: onde o chão começa a despencar (dali o rio desce a encosta da borda como corredeira); a queda livre sai do último ponto
 let jc=R.n-1;for(let i=Math.floor(R.n*.4);i<R.n;i++){if(groundH(R.P[i][0],R.P[i][1])<-35){jc=i-1;break;}}R.jc41=jc;const j=R.n-1;R.j41=j;
 const dir=new Float32Array(R.n*K*2),fl=new Float32Array(R.n*K);
 for(let i=0;i<R.n;i++){const a=R.P[Math.min(i,R.n-2)],b=R.P[Math.min(i+1,R.n-1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
  const i0=Math.max(0,i-1),i1=Math.min(R.n-1,i+1),sl=Math.max(0,R.L[i0]-R.L[i1])/Math.max(1,R.len[i1]-R.len[i0]);
  let f=clamp(1+sl*14,1,3.2);if(i<=jc)f*=1+Math.max(0,1-(jc-i)/6)*.8;else f=3.6;   // acelera chegando à encosta; nela, só corredeira
  for(let k=0;k<K;k++){dir[(i*K+k)*2]=dx;dir[(i*K+k)*2+1]=dz;fl[i*K+k]=f;}}
 g.setAttribute('aDir',new THREE.BufferAttribute(dir,2));g.setAttribute('aF',new THREE.BufferAttribute(fl,1));
 m.material=rivMat;});
XWORLD.traverse(o=>{if(!o.isMesh||!o.material||!o.material.uniforms||!oldRiv)return;
 if(o.material===oldRiv&&o.geometry.type==='RingGeometry'){const R=o.geometry.parameters.outerRadius,p=o.position;
  const imp=W34.FALLS.some(F=>Math.hypot(F.x-p.x,F.z-p.z)<3)?1:.4;o.material=stillMat({R,imp});POOLS.push({m:o,R,imp});}
 else if(o.material!==oldRiv&&o.material.uniforms.uT&&o.material.uniforms.uT===oldRiv.uniforms.uT&&o.geometry.attributes.aD&&!o.isPoints){oldFall=o.material;o.visible=false;}});
for(const K of W22.LAKES)if(K.mesh)K.mesh.material=lakeMat;

// =====================================================================
//  2) CACHOEIRAS: lâmina parabólica + véu de névoa, tempo de queda √(2h/g)
// =====================================================================
const fallMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:uni(),
 vertexShader:`uniform float uT;attribute float aH;attribute float aL;attribute vec2 aN;varying float vH;varying float vL;varying vec2 vUv;varying vec3 vW;varying vec3 vN;
 void main(){vec4 w=modelMatrix*vec4(position,1.);float k=clamp(aH/30.,0.,1.);
  // instabilidade do jato: a lâmina ondula mais quanto mais caiu; o véu se abre para fora
  float wob=sin(aH*.35-uT*5.+uv.x*9.)*.25+sin(aH*.8-uT*8.3+uv.x*23.)*.12;
  w.xz+=aN*(wob*k*.7+aL*(.5+k*2.2));w.y+=aL*sin(uT*1.7+uv.x*6.+aH*.1)*.3;
  vW=w.xyz;vH=aH;vL=aL;vUv=uv;vN=vec3(aN.x,0.,aN.y);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying float vH;varying float vL;varying vec2 vUv;varying vec3 vW;varying vec3 vN;
 ${GL_COMMON}
 void main(){float h=max(vH,0.),tf=sqrt(2.*h/9.8+.04),k=clamp(h/35.,0.,1.),x=vUv.x;
  float s=tf*1.9-uT*1.9;                          // anda com a água: acelera descendo
  float st=fb3(vec2(x*22.,s*2.2))*.65+n1(vec2(x*60.,s*5.))*.35,st2=fb3(vec2((x+.012)*22.,s*2.2))*.65+n1(vec2((x+.012)*60.,s*5.))*.35;
  float cl=n1(vec2(x*7.,s*.9));
  float rag=(n1(vec2(s*1.7,x*3.))-.5)*.22*(.3+k);
  float edge=smoothstep(0.,.14,x+rag)*smoothstep(1.,.86,x-rag);
  vec3 V=normalize(cameraPosition-vW),tg=vec3(-vN.z,0.,vN.x);
  vec3 N=normalize(vN+tg*(st2-st)*9.+vec3(0.,.25,0.));if(dot(N,V)<0.)N=-N;
  float F;vec3 glass=shade(N,V,1.2,st*1.3+uT*.05+h*.012,.16,F);
  vec3 foamC=mix(vec3(1.,.82,1.),film(.5,s*.1+x),.38)*(.85+.45*st);
  float aer=smoothstep(.15,.9,k*.85+st*.4-.12);
  vec3 col=mix(glass,foamC,aer)+vec3(1.,.9,1.)*smoothstep(.78,.95,st)*.45;
  float a;
  if(vL<.5){float thr=mix(.18,.6,k);a=smoothstep(thr,thr+.2,st*.7+cl*.5)*edge*mix(.9,.75,k);a=max(a,F*.35*edge*(1.-k));}
  else{float m=fb3(vec2(x*4.,s*.55+uT*.2));a=edge*m*m*.38*smoothstep(4.,25.,h);col=foamC*1.05;}
  col=atmo(col,vW,fogColor,fogDensity);gl_FragColor=vec4(col,a);}`});

// partículas: respingos balísticos na base, gotas soltando da lâmina e névoa subindo (posição calculada na GPU)
const partMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:T41,uS:US},
 vertexShader:`uniform float uT,uS;attribute vec3 aV;attribute vec4 aS;varying float vA;varying float vK;
 void main(){float life=aS.y,t=fract(uT/life+aS.x)*life,f=t/life;vec3 p=position+aV*t;
  if(aS.w<.5){p.y-=4.9*t*t;vA=(1.-f)*smoothstep(0.,.06,f);}else{p.y+=t*(1.+aS.x);vA=sin(f*3.1416)*.55;}
  vK=aS.w;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=aS.z*(aS.w<.5?1.:1.+f*2.2)*uS/max(-mv.z,.1);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying float vA;varying float vK;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);
  float a=vK<.5?smoothstep(.5,.1,d)*vA:pow(smoothstep(.5,0.,d),2.)*vA*.22;if(a<.01)discard;
  vec3 col=vK<.5?vec3(1.,.86,1.)*1.5:vec3(1.,.72,1.)*.9;gl_FragColor=vec4(col*a,a);}`});
function particles(list){const n=list.length,P=new Float32Array(n*3),V=new Float32Array(n*3),S=new Float32Array(n*4);
 list.forEach((o,i)=>{P.set(o.p,i*3);V.set(o.v,i*3);S.set(o.s,i*4);});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aV',new THREE.BufferAttribute(V,3));g.setAttribute('aS',new THREE.BufferAttribute(S,4));
 const pt=new THREE.Points(g,partMat);pt.frustumCulled=false;pt.renderOrder=4;ROOT.add(pt);return pt;}

// lâmina: pt(h, v) dá o ponto da água que já caiu h metros, na posição v (0…1) através da largura
function fallMesh(pt,H){const M=SF_CFG.fallRows,N=SF_CFG.fallCols,pos=[],uv=[],ah=[],al=[],an=[],idx=[];
 for(let L=0;L<2;L++){const b0=pos.length/3;
  for(let j=0;j<=M;j++){const h=H*Math.pow(j/M,1.55);   // mais linhas no topo, onde a curva é mais fechada
   for(let k=0;k<=N;k++){const v=k/N,o=pt(h,L?v*1.08-.04:v);pos.push(o.x,o.y,o.z);uv.push(L?v*1.08-.04:v,h*.1);ah.push(h);al.push(L);an.push(o.nx,o.nz);}}
  for(let j=0;j<M;j++)for(let k=0;k<N;k++){const p=b0+j*(N+1)+k,q=p+N+1;idx.push(p,q,p+1,p+1,q,q+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setAttribute('aH',new THREE.Float32BufferAttribute(ah,1));g.setAttribute('aL',new THREE.Float32BufferAttribute(al,1));g.setAttribute('aN',new THREE.Float32BufferAttribute(an,2));g.setIndex(idx);g.computeBoundingSphere();
 const m=new THREE.Mesh(g,fallMat);m.renderOrder=2;m.frustumCulled=false;ROOT.add(m);return m;}
// respingos/névoa de uma cachoeira: base (bx,by,bz), largura W, e o ponto da lâmina para as gotas
function fallFx(pt,H,bx,by,bz,W,mist,noBase){const L=[];
 if(!noBase)for(let i=0;i<SF_CFG.spray;i++){const a=rr(0,6.283),r=rr(0,W*.35),sp=rr(2,7.5);L.push({p:[bx+Math.cos(a)*r,by+.3,bz+Math.sin(a)*r],v:[Math.cos(a)*sp,rr(3,9.5),Math.sin(a)*sp],s:[RND(),rr(.7,1.5),rr(.12,.28),0]});}
 for(let i=0;i<SF_CFG.drops;i++){const h=rr(4,H*.9),o=pt(h,rr(.05,.95)),sp=rr(.8,2.6);L.push({p:[o.x,o.y,o.z],v:[o.nx*sp,-Math.sqrt(2*9.8*h)*.9,o.nz*sp],s:[RND(),rr(.5,1.1),rr(.1,.22),0]});}
 for(let i=0;i<(mist||SF_CFG.mist);i++){const a=rr(0,6.283),r=rr(0,W*.7),sp=rr(.4,1.6);L.push({p:[bx+Math.cos(a)*r,by+rr(0,3),bz+Math.sin(a)*r],v:[Math.cos(a)*sp,0,Math.sin(a)*sp],s:[RND(),rr(3,6),rr(3.5,7),1]});}
 return particles(L);}

const FALLS41=[];
// as 4 cachoeiras das ilhas (upd-34): mesmos pontos de saída e de chegada, agora com a parábola certa
for(const F of W34.FALLS){const I=F.I,a=Math.atan2(-I.z,-I.x),W=12,top=F.top,bot=F.bot,H=top-(bot-.5);if(H<10)continue;
 const t1=Math.sqrt(2*H/9.8),v0=7/t1;
 const pt=(h,v)=>{const b=a+(v-.5)*W*(1+.22*h/H)/I.r,out=1.5+v0*Math.sqrt(2*h/9.8),r=I.r*.99+out;return {x:I.x+Math.cos(b)*r,y:top-h,z:I.z+Math.sin(b)*r,nx:Math.cos(b),nz:Math.sin(b)};};
 fallMesh(pt,H);fallFx(pt,H,F.x,bot,F.z,W);FALLS41.push({x:F.x,z:F.z,y:bot,r:SF_CFG.splash,kind:'ilha'});}
// cachoeiras novas: cada rio despenca da beirada do mapa
for(const R of W34.RIV){const j=R.j41;if(j===undefined)continue;
 const a=R.P[Math.max(0,j-1)],b=R.P[j],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,nx=-dz,nz=dx,hw=R.hw[j]*1.12,y0=R.L[j]+.04,H=SF_CFG.edgeH,v0=SF_CFG.edgeV0;
 const pt=(h,v)=>{const u=(v*2-1)*hw*(1+.5*h/H),out=v0*Math.sqrt(2*h/9.8);return {x:b[0]+nx*u+dx*out,y:y0-h,z:b[1]+nz*u+dz*out,nx:dx,nz:dz};};
 fallMesh(pt,H);
 // embaixo: o fundo do abismo (respingos e névoa) e um brilho no meio da queda
 const o=pt(H,.5);fallFx(pt,H,o.x,o.y+1,o.z,hw*2.2,40);
 const gl=glowSprite(C(1.4,.6,1.6),hw*7);gl.position.set(o.x,o.y,o.z);ROOT.add(gl);
 FALLS41.push({x:b[0],z:b[1],y:y0,r:0,kind:'borda',R});}

// =====================================================================
//  3) FÍSICA NO JOGADOR: correnteza e o impacto das cachoeiras
// =====================================================================
{const up=updatePlayer;updatePlayer=function(dt){const r=up.apply(this,arguments);
 if(voidMode||P.dead||CN.on||P.flying||P.dashT>0||!(dt>0))return r;
 let moved=false;const q=W34.riverAt(P.pos.x,P.pos.z);
 if(q&&q.d<q.hw&&P.pos.y<q.L+1.4&&P.pos.y>q.L-3){const R=q.R,i=Math.min(R.n-2,q.s|0),a=R.P[i],b=R.P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  const sl=Math.max(0,R.L[i]-R.L[i+1])/l,u=q.d/q.hw;let sp=SF_CFG.cur*(1-u*u)*Math.min(SF_CFG.curMax,1+sl*SF_CFG.curSlope);
  if(R.jc41!==undefined&&i>=R.jc41-4)sp*=Math.max(0,(R.jc41-1-i)/3);   // perto da encosta da borda a correnteza não arrasta
  if(sp>0){P.pos.x+=(b[0]-a[0])/l*sp*dt;P.pos.z+=(b[1]-a[1])/l*sp*dt;moved=true;}}
 for(const F of FALLS41){if(!F.r)continue;const dx=P.pos.x-F.x,dz=P.pos.z-F.z,d=Math.hypot(dx,dz);if(d>F.r||d<.01||Math.abs(P.pos.y-F.y)>3)continue;
  const k=(1-d/F.r)*7*dt;P.pos.x+=dx/d*k;P.pos.z+=dz/d*k;moved=true;}
 if(moved)player.position.copy(P.pos);return r;};}

// relógio dos shaders (também nas cutscenes: os U_TICKS param nelas)
{const rv=renderViews;renderViews=function(){T41.value=clock.elapsedTime%600;return rv.apply(this,arguments);};}
window.U41={SF_CFG,rivMat,lakeMat,fallMat,partMat,POOLS,FALLS41,oldRiv,oldFall,
 simples(on){const L=on?oldRiv:rivMat;W34.RIV.forEach(R=>{if(R.mesh)R.mesh.material=L;});}};
}}
