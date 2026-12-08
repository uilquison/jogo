'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 26 — PRÓLOGO e CENA INICIAL
//  · Personagens com os modelos do jogo: Vael-Nihil (Arcane Scholar, escrevendo), a Divindade = Xeroc,
//    o Null Avatar (modelo animado) e o Arauto do Vazio (modelo novo).
//  · Cenários: penhasco rochoso com fragmentos caindo no vazio e nebulosas; água com ondulações e estrelas
//    refletidas, ruínas e auroras; Jardim Eterno com grama, flores luminosas, cristais, colinas e vaga-lumes;
//    Firmamento com mosaico dourado no piso, nuvens e colunas de luz.
//  · Na queda até a plataforma o jogador fica SENTADO no chão (antes: idle afundado) e se levanta devagar.
//  · Vexis, Kaelor e o Arauto continuam animados durante as cutscenes.
// =====================================================================
{
const U26={};window.U26=U26;
const fogless=o=>{o.traverse(c=>{if(c.material)(Array.isArray(c.material)?c.material:[c.material]).forEach(m=>m.fog=false);});return o;};
const sMat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:.1,fog:false},o||{}));
const addM=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op===undefined?1:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const sprite=(tex,c,op)=>new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
function cloud(n,R,col,size,hy){const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3);
 for(let i=0;i<n;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*R;p[i*3]=Math.cos(a)*r;p[i*3+1]=rnd(hy[0],hy[1]);p[i*3+2]=Math.sin(a)*r;const k=col[i%col.length];c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b;}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));
 const o=new THREE.Points(g,new THREE.PointsMaterial({size,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.frustumCulled=false;o.userData.home=p.slice();return o;}
const nebTex=(hues)=>canvasTex(256,256,x=>{x.clearRect(0,0,256,256);for(let i=0;i<26;i++){const cx=128+rnd(-70,70),cy=128+rnd(-50,50),r=rnd(30,95),h=hues[i%hues.length];
 const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`hsla(${h},80%,62%,.22)`);g.addColorStop(1,`hsla(${h},80%,40%,0)`);x.fillStyle=g;x.fillRect(0,0,256,256);}
 for(let i=0;i<90;i++){x.fillStyle=`rgba(255,255,255,${rnd(.2,.9)})`;x.fillRect(rnd(40,216),rnd(50,206),1.4,1.4);}});
function rock(r,det,col,em){const g=new THREE.DodecahedronGeometry(r,det||1),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new V3().fromBufferAttribute(p,i),k=1+.28*noise2(v.x*1.7+r,v.z*1.7)+.12*noise2(v.y*3.1,v.x*3.3);p.setXYZ(i,v.x*k,v.y*k*rnd(.95,1.05),v.z*k);}
 g.computeVertexNormals();return new THREE.Mesh(g,sMat(col||0x120e1a,{flatShading:true,roughness:.55,metalness:.35,emissive:new THREE.Color(em||0)}));}

// ---------------- personagens ----------------
function modelVael(st){if(!window.SCHOLAR_MODEL||typeof xmMat!=='function')return;const V=st.vael;if(!XM.sch){const M=SCHOLAR_MODEL;XM.sch={geo:xmGeo(M),mat:mpMaterial(M,{flatShading:false,side:THREE.DoubleSide,emissiveIntensity:1.25})};}
 const U={uT:{value:0},uTalk:{value:0},uGlow:{value:1.1}};const m=new THREE.Mesh(XM.sch.geo,xmMat(XM.sch.mat,U,SCH_V,XM_FR,'uniform float uT;uniform float uTalk;uniform float uGlow;'));
 const S=1.25;m.scale.setScalar(S);XM.sch.geo.computeBoundingBox();const bb=XM.sch.geo.boundingBox;
 const G=new THREE.Group();G.add(m);m.position.set(0,-bb.min.y*S-.55,.15-(.15));V.g.parent.add(G);G.position.set(-.3,0,.2);
 V.g.traverse(c=>{if(c.isMesh&&!isQuill(c,st))c.visible=false;});
 const q=st.quill;G.add(q);q.position.set(.25,m.position.y+.62,.75);q.rotation.set(-.9,0,-.2);
 st.u26v={G,m,U,q,q0:q.position.clone()};}
const isQuill=(c,st)=>{let o=c;while(o){if(o===st.quill)return true;o=o.parent;}return false;};
function modelNull(st){if(!window.NULLAV_MODEL||typeof xmMat!=='function')return;const N=st.nul;
 if(!XM.nul){const M=NULLAV_MODEL;XM.nul={geo:xmGeo(M),mat:mpMaterial(M,{flatShading:false,side:THREE.DoubleSide,emissiveIntensity:1.6})};}
 const U={uT:{value:0},uAbs:{value:0},uAtk:{value:0},uGl:{value:.05},uGlow:{value:1}};
 const m=new THREE.Mesh(XM.nul.geo,xmMat(XM.nul.mat,U,NUL_V,NUL_F,XG_HEAD+'uniform float uT;uniform float uAbs;uniform float uAtk;uniform float uGl;uniform float uGlow;'));
 XM.nul.geo.computeBoundingBox();const bb=XM.nul.geo.boundingBox,S=2.05/(bb.max.y-bb.min.y);m.scale.setScalar(S);m.position.y=-bb.min.y*S;
 N.g.children.forEach(c=>{if(c.isMesh)c.visible=false;});N.nk.traverse(c=>{if(c.isMesh)c.visible=false;});N.g.add(m);st.u26n={m,U};}
function modelHerald(st){const P0=W25&&W25.herParts;if(!P0)return;const H=st.herald,R=W25.herRig;
 H.g.traverse(c=>{if(c.isMesh)c.visible=false;});const G=new THREE.Group(),k=.62;G.scale.setScalar(k);G.position.y=W25.y0*k;H.g.add(G);
 const body=new THREE.Mesh(P0.body,R.mat);G.add(body);let halo=null,ring=null;
 if(R.halo){halo=new THREE.Mesh(R.halo.geometry,R.mat2);halo.position.copy(R.halo0);G.add(halo);}
 if(R.ring){ring=new THREE.Mesh(R.ring.geometry,R.mat2);ring.position.copy(R.ring0);G.add(ring);}
 const gl=sprite(glowTex,C(.8,.5,2.2),.35);gl.scale.setScalar(5);gl.position.y=2.2;G.add(gl);st.u26h={G,halo,ring};}

// ---------------- cenários ----------------
function setCliff(st){const g=st.sets[0];
 // topo rochoso irregular por cima da caixa preta e beirada quebrada
 const top=new THREE.PlaneGeometry(40,26,60,40);top.rotateX(-Math.PI/2);const p=top.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let h=noise2(x*.25,z*.25)*.18+noise2(x*.9,z*.9)*.05;const ez=z-13;if(ez>-1.5)h-=(ez+1.5)*.25*(1+noise2(x*.6,1)*.8);p.setY(i,h);}
 top.computeVertexNormals();const tm=new THREE.Mesh(top,sMat(0x040307,{flatShading:true,roughness:.42,metalness:.6,emissive:new THREE.Color(.006,.003,.012)}));tm.position.set(0,.22,-9);g.add(tm);
 st.u26frag=[];for(let i=0;i<46;i++){const r=rock(rnd(.15,1.1),0,0x0e0b16,i%5?0:0x1a0830);const x=rnd(-19,19);r.position.set(x,rnd(-14,-.4),4+rnd(0,6));r.userData={vy:-rnd(.15,.8),rx:rnd(-.4,.4),ry:rnd(-.5,.5),y0:r.position.y};g.add(r);st.u26frag.push(r);}
 for(let i=0;i<9;i++){const r=rock(rnd(2,6),1,0x0b0910);r.position.set(rnd(-90,90),rnd(-20,30),rnd(-160,-60));r.userData={fl:rnd(0,6)};g.add(r);st.u26frag.push(r);}
 // nebulosas e poeira
 const nt=nebTex([270,285,220,320]);[[-160,40,-300,260,C(.9,.5,1.4)],[120,60,-320,220,C(.4,.6,1.4)],[0,-60,-280,320,C(.7,.3,1)]].forEach(([x,y,z,s,c])=>{const n=sprite(nt,c,.55);n.scale.set(s,s*.6,1);n.position.set(x,y,z);g.add(n);});
 st.u26dust=cloud(500,30,[C(.9,.8,1.4),C(.6,.6,1.2),C(1.4,1.1,.7)],.12,[-2,9]);st.u26dust.position.z=-4;g.add(st.u26dust);}
function setWater(st){const g=st.sets[1],w=g.children[0];
 w.material=new THREE.ShaderMaterial({fog:false,uniforms:{uT:{value:0}},
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT;varying vec3 vW;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 V=normalize(cameraPosition-vW);vec2 q=vW.xz-vec2(${STG_X()},${STG_Z()});float d=length(q);
   float rip=0.;for(int i=0;i<4;i++){vec2 c=vec2(float(i)*11.-16.,-14.-float(i)*12.);float r=length(q-c);rip+=sin(r*2.4-uT*2.2-float(i))*exp(-r*.06)*.5;}
   float fr=pow(1.-max(V.y,0.),4.);vec3 col=mix(vec3(.004,.006,.016),vec3(.05,.06,.16),fr);
   vec2 g=vW.xz*.35+vec2(rip*.25,0.);vec2 c=floor(g);float r=h(c);vec2 f=fract(g)-.5;float tw=.5+.5*sin(uT*(1.+r*3.)+r*30.);
   col+=vec3(.8,.85,1.)*step(.93,r)*max(0.,1.-length(f)*5.)*tw*(.4+fr);
   col+=vec3(.25,.3,.6)*max(0.,rip)*.08*(1.-fr);
   col+=vec3(.8,.6,.3)*pow(max(0.,1.-abs(q.x)*.05),6.)*exp(-abs(q.y+46.)*.02)*.18*(.6+.4*sin(q.y*1.3-uT*2.));
   gl_FragColor=vec4(col,1.);}`});st.u26w=w.material;
 const stone=sMat(0x07060c,{roughness:.95,metalness:0,flatShading:true,emissive:new THREE.Color(.006,.004,.014)});
 for(let i=0;i<10;i++){const a=rnd(-2.6,-.5),r=rnd(28,80),x=Math.cos(a)*r*1.3,z=Math.sin(a)*r-10,h=rnd(6,22);const c=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.5,h,8),stone);c.position.set(x,h/2-1,z);c.rotation.z=rnd(-.15,.15);g.add(c);
  if(i%3===0){const t=new THREE.Mesh(new THREE.TorusGeometry(5,.8,6,14,Math.PI*rnd(.55,1)),stone);t.position.set(x+5,h-1,z);g.add(t);}}
 st.u26aur=[];for(let i=0;i<3;i++){const m=new THREE.ShaderMaterial({fog:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:{value:0},uC:{value:[C(.2,1.2,.9),C(.8,.3,1.3),C(.3,.6,1.4)][i]}},
   vertexShader:'uniform float uT;varying vec2 vU;void main(){vU=uv;vec3 p=position;p.z+=sin(p.x*.05+uT*.4)*8.;p.y+=sin(p.x*.08+uT*.3)*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   fragmentShader:'uniform float uT;uniform vec3 uC;varying vec2 vU;void main(){float s=pow(vU.y,1.6)*(1.-smoothstep(.75,1.,vU.y))*smoothstep(0.,.15,vU.x)*smoothstep(1.,.85,vU.x);float b=.6+.4*sin(vU.x*40.+uT*1.5)*sin(vU.x*13.-uT);gl_FragColor=vec4(uC*s*b*.35,1.);}'});
  const a=new THREE.Mesh(new THREE.PlaneGeometry(260,40,60,1),m);a.position.set(rnd(-30,30),50+i*12,-170-i*30);g.add(a);st.u26aur.push(m);}
 st.u26mote=cloud(400,60,[C(1.4,1.1,.6),C(.6,.7,1.4)],.25,[.5,20]);st.u26mote.position.z=-30;g.add(st.u26mote);}
function setGarden(st){const g=st.sets[2];
 const bl=new THREE.PlaneGeometry(.14,1,1,3);bl.translate(0,.5,0);{const p=bl.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1-p.getY(i)*.85));}
 const gm=new THREE.MeshStandardMaterial({color:0x5b3f8c,emissive:0x1c0d33,roughness:.8,side:THREE.DoubleSide,fog:false});const GU={uT:{value:0}};
 gm.onBeforeCompile=sh=>{sh.uniforms.uT=GU.uT;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 ip=instanceMatrix[3];transformed.x+=sin(uT*1.6+ip.x*.4+ip.z*.3)*.12*position.y*position.y;transformed.z+=cos(uT*1.3+ip.z*.4)*.08*position.y;');};
 gm.customProgramCacheKey=()=>'u26grass';const N=7000,IM=new THREE.InstancedMesh(bl,gm,N),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V3(),p=new V3(),e=new THREE.Euler();let n=0;
 while(n<N){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*70+2;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x+4,z+34)<3.5)continue;
  m4.compose(p.set(x,0,z),q.setFromEuler(e.set(rnd(-.2,.2),rnd(0,6.28),rnd(-.2,.2))),s.set(1,rnd(.5,1.4),1));IM.setMatrixAt(n++,m4);}
 g.add(IM);st.u26g={GU,gm,c0:gm.color.clone(),e0:gm.emissive.clone()};
 st.u26fl=cloud(900,62,[C(2.4,.6,1.6),C(.5,1.6,2.4),C(2.2,1.6,.5),C(1.6,.7,2.4)],.35,[.12,.5]);g.add(st.u26fl);
 st.u26ff=cloud(260,50,[C(1.6,2.2,.8),C(2,1.4,.5)],.3,[1,7]);g.add(st.u26ff);
 const cm=sMat(0xc084fc,{emissive:new THREE.Color(.7,.2,1.1),roughness:.1,metalness:.2,flatShading:true,transparent:true,opacity:.9});
 for(let i=0;i<16;i++){const a=rnd(0,6.283),r=rnd(14,60),cl=new THREE.Group();cl.position.set(Math.cos(a)*r,0,Math.sin(a)*r);for(let k=0;k<4;k++){const o=new THREE.Mesh(new THREE.OctahedronGeometry(rnd(.4,1.1),0),cm);o.scale.y=rnd(1.8,3);o.position.set(rnd(-.8,.8),.6,rnd(-.8,.8));o.rotation.set(rnd(-.4,.4),rnd(0,3),rnd(-.4,.4));cl.add(o);}g.add(cl);}
 const hm=sMat(0x08060e,{flatShading:true,roughness:1,metalness:0,emissive:new THREE.Color(.008,.004,.016)});
 for(let i=0;i<22;i++){const a=i/22*6.283+rnd(-.1,.1),r=rnd(78,88),h=rnd(8,26);const c=rock(rnd(9,16),1,0x08060e);c.material=hm;c.scale.set(1,h/rnd(14,20),1);c.position.set(Math.cos(a)*r,-2,Math.sin(a)*r);c.rotation.y=rnd(0,3);g.add(c);}
 const nt=nebTex([280,300,250]);const n2=sprite(nt,C(.8,.5,1.2),.5);n2.scale.set(300,160,1);n2.position.set(0,70,-220);g.add(n2);}
function setFirm(st){const g=st.sets[3];
 const dec=canvasTex(1024,1024,x=>{x.clearRect(0,0,1024,1024);x.translate(512,512);x.strokeStyle='rgba(214,166,64,.9)';
  for(const [r,w] of [[500,6],[470,2],[380,4],[300,2],[220,5],[140,2],[60,3]]){x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,6.283);x.stroke();}
  x.lineWidth=2;for(let i=0;i<14;i++){x.save();x.rotate(i/14*6.283);x.beginPath();x.moveTo(0,-60);x.lineTo(0,-500);x.stroke();x.beginPath();x.arc(0,-420,26,0,6.283);x.stroke();x.restore();}
  x.lineWidth=3;x.beginPath();for(let i=0;i<=7;i++){const a=i*Math.PI*6/7-Math.PI/2;x[i?'lineTo':'moveTo'](Math.cos(a)*300,Math.sin(a)*300);}x.stroke();});
 const d=new THREE.Mesh(new THREE.CircleGeometry(60,64),new THREE.MeshBasicMaterial({map:dec,transparent:true,depthWrite:false,fog:false,color:C(1.2,1,.7)}));d.rotation.x=-Math.PI/2;d.position.set(0,.04,-6);g.add(d);
 const ct=canvasTex(128,128,x=>{const gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.6,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);});
 for(let i=0;i<60;i++){const a=rnd(0,6.283),r=rnd(95,150);const c=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,color:C(1,.97,.92),transparent:true,opacity:rnd(.5,.9),depthWrite:false,fog:false}));c.scale.set(rnd(30,60),rnd(10,18),1);c.position.set(Math.cos(a)*r,rnd(-6,4),Math.sin(a)*r-8);g.add(c);}
 const sh=canvasTex(32,256,x=>{const gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,240,200,0)');gr.addColorStop(.3,'rgba(255,240,200,.6)');gr.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=gr;x.fillRect(0,0,32,256);});
 st.u26sh=[];for(let i=0;i<7;i++){const a=i/7*6.283+.3,r=rnd(18,40);const m=new THREE.Mesh(new THREE.CylinderGeometry(rnd(2,4),rnd(4,7),120,16,1,true),new THREE.MeshBasicMaterial({map:sh,color:C(1.4,1.2,.8),transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
  m.position.set(Math.cos(a)*r,55,Math.sin(a)*r-8);m.rotation.z=rnd(-.15,.15);g.add(m);st.u26sh.push(m);}
 st.u26gm=cloud(500,60,[C(2.6,2,.9),C(2.4,2.2,1.6)],.25,[.3,30]);st.u26gm.position.z=-6;g.add(st.u26gm);}

U26.stage=function(st){try{modelVael(st);}catch(e){console.warn('u26 vael',e);}try{modelNull(st);}catch(e){console.warn('u26 null',e);}try{modelHerald(st);}catch(e){console.warn('u26 herald',e);}
 for(const f of [setCliff,setWater,setGarden,setFirm])try{f(st);}catch(e){console.warn('u26 set',f.name,e);}
 fogless(st.root);};
function STG_X(){return '0.';}function STG_Z(){return '0.';}

// ---------------- animação do prólogo ----------------
const _v=new V3();
U26.pupd=function(dt,t,st,xer){const T=(U26.T=(U26.T||0)+dt);if(typeof godPass!=='undefined'&&godPass)godPass.uniforms.uStr.value=0;const i=CN.i,s=CN.st,X=XEROC;
 const v=st.u26v;if(v){v.U.uT.value=T;const q=v.q;q.position.set(v.q0.x+Math.sin(T*9)*.05+Math.sin(T*.7)*.08,v.q0.y+Math.abs(Math.sin(T*9))*.03,v.q0.z+Math.sin(T*4.3)*.06);}
 if(st.u26frag)for(const r of st.u26frag){const u=r.userData;if(u.vy){r.position.y+=u.vy*dt;r.rotation.x+=u.rx*dt;r.rotation.y+=u.ry*dt;if(r.position.y<-40)r.position.y=-.3;}else r.position.y+=Math.sin(T*.4+u.fl)*dt*.3;}
 if(st.u26dust){const o=st.u26dust;o.rotation.y+=dt*.02;o.position.y=Math.sin(T*.3)*.4;}
 if(st.u26w){st.u26w.uniforms.uT.value=T;st.u26aur.forEach(m=>m.uniforms.uT.value=T);if(st.u26mote)st.u26mote.position.y=Math.sin(T*.25)*1.5;}
 if(st.u26g){st.u26g.GU.uT.value=T;st.u26ff.rotation.y+=dt*.05;st.u26ff.position.y=Math.sin(T*.6)*.5;
  const k=clamp(st.shadow.scale.x/48,0,1),gm=st.u26g.gm;gm.color.copy(st.u26g.c0).lerp(_c.setRGB(.12,.12,.13),k);gm.emissive.copy(st.u26g.e0).multiplyScalar(1-k);st.u26fl.material.opacity=1-k*.9;st.u26ff.material.opacity=1-k;}
 const n=st.u26n;if(n){n.U.uT.value=T;if(i===2){n.U.uAbs.value=lerp(n.U.uAbs.value,s>15.5?.6:0,Math.min(1,dt*2));n.U.uGl.value=s>16?.15+.25*Math.random():.05;}}
 const h=st.u26h;if(h){if(W25.HU)W25.HU.uT.value=T;if(h.halo)h.halo.rotation.y+=dt*.6;if(h.ring){h.ring.rotation.y+=dt*2;h.ring.rotation.x+=dt*1.2;}}
 if(st.u26sh&&st.sets[3].visible)st.u26sh.forEach((m,k)=>m.material.opacity=Math.min(.22,m.material.opacity+dt*.05)*(0.85+.15*Math.sin(T*1.3+k)));
 if(st.u26gm&&st.sets[3].visible){st.u26gm.rotation.y+=dt*.03;}
 // a Divindade é o Xeroc: aparece já no Jardim (antes era uma silhueta encapuzada)
 if(!xer&&(i===2||(i===3&&s<3))&&X&&X.g){const D=st.deity;D.g.visible=false;D.g.getWorldPosition(_v);
  if(!U26.xOn){U26.xOn=true;X.g.scale.setScalar(1.6);X.pose='idle';X.frozen=false;}X.g.position.copy(_v);X.baseY=_v.y;X.g.rotation.y=Math.PI;setXOp(X,1);updateXeroc(dt);X.g.position.y=_v.y;}};
const _c=new THREE.Color();

// ---------------- cena inicial ----------------
let iniFx=null;
U26.iupd=function(dt,t,SP){if(!iniFx){iniFx={motes:cloud(220,6,[C(2.6,2,.9),C(1.6,1.2,2.4)],.12,[.1,3.5])};iniFx.motes.position.copy(SP);(U17.root||scene).add(iniFx.motes);}
 const m=iniFx.motes;m.rotation.y+=dt*.3;m.material.opacity=CN.i===0?Math.min(1,t*.6):Math.max(0,m.material.opacity-dt*.4);
 if(CN.i===0&&t>1.1&&Math.random()<.35)emit(SP.x+rnd(-1.2,1.2),SP.y+rnd(.1,.4),SP.z+rnd(-1.2,1.2),0,rnd(.3,.9),0,Math.random()<.5?C(2.6,2,.9):C(1.6,1.2,2.4),.12,1.4,-.2,.5);
 if(!U17.ini){if(m.parent)m.parent.remove(m);iniFx=null;}};
{const chk=()=>{if(skyHid&&!(window.U17&&U17.pro)&&typeof skyGroup!=='undefined'){skyGroup.visible=true;skyHid=false;}if(iniFx&&!U17.ini&&!U17.pro){if(iniFx.motes.parent)iniFx.motes.parent.remove(iniFx.motes);iniFx=null;}};U_TICKS.push(chk);}

// ---------------- pose sentada ----------------
const SIT=(()=>{const q=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'XYZ'));
 return {torso:q(-.12,.15,0),head:q(.28,-.12,0),hip:[q(-2.0,0,-.12),q(-1.62,0,.1)],kn:[q(.86,0,0),q(.08,0,0)],sh:[q(-.95,0,-.15),q(.55,0,.35)],el:[q(-.55,0,0),q(-.1,0,0)]};})();
const SITJ=()=>[body,torso,head,arms[0].sh,arms[1].sh,arms[0].el,arms[1].el,legs[0].hip,legs[1].hip,legs[0].knee,legs[1].knee];
const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_w=new V3(),_s=new V3();
U26.sit=function(k){if(typeof body==='undefined'||!body)return null;k=clamp(k,0,1);const J=SITJ(),sv=J.map(o=>o.quaternion.clone()),by=body.position.y;
 _e.setFromQuaternion(body.quaternion,'YXZ');_q.setFromAxisAngle(UP_,_e.y);body.quaternion.slerp(_q,k);
 torso.quaternion.slerp(SIT.torso,k);head.quaternion.slerp(SIT.head,k);
 for(let j=0;j<2;j++){legs[j].hip.quaternion.slerp(SIT.hip[j],k);legs[j].knee.quaternion.slerp(SIT.kn[j],k);arms[j].sh.quaternion.slerp(SIT.sh[j],k);arms[j].el.quaternion.slerp(SIT.el[j],k);}
 // assenta: o ponto mais baixo (quadril, joelhos, pés) encosta no chão
 player.updateMatrixWorld(true);let mn=1e9;const pts=[[legs[0].hip,0,-.13,-.04],[legs[1].hip,0,-.13,-.04],[legs[0].knee,0,-.1,0],[legs[1].knee,0,-.1,0],[legs[0].knee,0,-.54,.12],[legs[1].knee,0,-.54,.12]];
 for(const [o,x,y,z] of pts){_w.set(x,y,z);o.localToWorld(_w);if(_w.y<mn)mn=_w.y;}
 body.parent.getWorldScale(_s);body.position.y+=(player.position.y+.03-mn)/_s.y;
 return ()=>{J.forEach((o,i)=>o.quaternion.copy(sv[i]));body.position.y=by;};};

// ---------------- NPCs e Arauto animados durante as cutscenes ----------------
let skyHid=false;
{const cf=cineFrame;cineFrame=function(dt){const r=cf.apply(this,arguments);
 // o céu do mundo segue a câmera e era desenhado dentro do palco do prólogo (faixas de luz verticais)
 if(typeof skyGroup!=='undefined'){const pro=!!(window.U17&&U17.pro);if(pro){skyGroup.visible=false;skyHid=true;}else if(skyHid){skyGroup.visible=true;skyHid=false;}}if(window.U17&&(U17.pro||U17.ini))for(const f of U_TICKS){if(f.name==='uNpc19'||f.name==='her25')try{f(dt);}catch(e){}}return r;};}
// no palco do prólogo não há sol: sem raios (o desfoque radial riscava o cenário)
{const up=updatePost;updatePost=function(){const r=up.apply(this,arguments);if(window.U17&&U17.pro&&godPass)godPass.uniforms.uStr.value=0;return r;};}
window.U26ok=true;
}
