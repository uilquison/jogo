'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 6 — MÚSICAS (arquivos do usuário) e ÁRVORES REALISTAS
// =====================================================================
// ---------- músicas: procura primeiro em Downloads (onde já estão), depois ao lado do HTML; sem arquivo, toca a faixa procedural ----------
const U_SONGS={
 dev:['The Devourer of Gods [Nonstop Mix] TRX v2 (Ultrasymphonic Arr. - Calamity Mod OST ReOrchestrated) - Thriplerex.mp3','devorador-tema.mp3'],
 xer:['Unofficial Calamity Mod Music - Virtuous Radiance (Theme of Xeroc) - psykomatic.mp3','xeroc-tema.mp3']};
// também procura na pasta "musicas" do jogo e em Downloads/Música do disco C: (o share tem cota pequena)
const U_DIRS=['','musicas/','../../Downloads/','../../Music/','file:///C:/Users/47828822898/Downloads/','file:///C:/Users/47828822898/Music/','file:///C:/Users/47828822898/Desktop/'];
function uSongLoad(el,names,ok,fail){const L=[];U_DIRS.forEach(d=>names.forEach(n=>L.push(d+encodeURIComponent(n))));let i=0;
 const next=()=>{if(i>=L.length){fail();return;}el.src=L[i++];el.load();};
 el.oncanplay=()=>ok();el.onerror=next;el.preload='auto';next();}
uSongLoad(DEVM.el,U_SONGS.dev,()=>{if(!DEVM.on||DEVM.file)DEVM.file=true;},()=>{DEVM.file=false;});
const XGM={el:new Audio(),file:false,on:false,tgt:0};XGM.el.loop=true;XGM.el.volume=0;
uSongLoad(XGM.el,U_SONGS.xer,()=>{XGM.file=true;},()=>{XGM.file=false;});
{const sm=setMusic;setMusic=function(n){sm(n);if(n==='xgod'&&XGM.file){XGM.tgt=.7;if(!XGM.on){XGM.on=true;XGM.el.currentTime=0;XGM.el.play().catch(()=>{XGM.on=false;XGM.file=false;});}}else if(XGM.on){XGM.on=false;XGM.tgt=0;}};}
{const ss=schedStep;schedStep=function(T,s,t){if(XGM.on&&T===TRACKS.xgod)return;ss(T,s,t);};}
{const sp=setPaused;setPaused=function(v){sp(v);if(XGM.on&&paused===v){if(v)XGM.el.pause();else XGM.el.play().catch(()=>{});}};}
setInterval(()=>{const a=XGM.el,d=XGM.tgt-a.volume;if(Math.abs(d)>.001)a.volume=clamp(a.volume+Math.sign(d)*Math.min(Math.abs(d),.03),0,1);if(!XGM.on&&a.volume<=.002&&!a.paused)a.pause();},50);

// ---------- árvores: tronco orgânico com raízes, galhos recursivos, folhagem de planos cruzados e vento ----------
const T_WND={uTime:{value:0}};U_TICKS.push(()=>{T_WND.uTime.value=clock.elapsedTime;});
let u_tSeed=20261201;const u_TR=()=>{u_tSeed=(u_tSeed*1664525+1013904223)>>>0;return u_tSeed/4294967296;},u_tr=(a,b)=>a+(b-a)*u_TR();
// casca: cor, relevo (bump) e aspereza saem do mesmo desenho
const u_tBark=(()=>{const W=128,H=256,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};const A=mk(),Bm=mk(),R=mk(),a=A.getContext('2d'),b=Bm.getContext('2d'),r=R.getContext('2d');
 a.fillStyle='#5b4636';a.fillRect(0,0,W,H);b.fillStyle='#909090';b.fillRect(0,0,W,H);r.fillStyle='#d8d8d8';r.fillRect(0,0,W,H);
 const line=(g,x0,pts,st,w)=>{g.strokeStyle=st;g.lineWidth=w;for(const o of [-W,0,W]){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]+o,p[1]):g.moveTo(p[0]+o,p[1]));g.stroke();}};
 for(let i=0;i<46;i++){const x0=u_TR()*W,pts=[];const ph=u_TR()*6,am=u_tr(2,6);for(let y=0;y<=H;y+=16)pts.push([x0+Math.sin(y/H*6.283*2+ph)*am*Math.sin(y/H*Math.PI),y]);const w=u_tr(1.5,5);
  line(a,x0,pts,i%3?'rgba(28,18,12,.75)':'rgba(140,112,86,.35)',w);line(b,x0,pts,i%3?'rgba(10,10,10,.8)':'rgba(235,235,235,.5)',w);line(r,x0,pts,i%3?'#ffffff':'#9a9a9a',w);}
 for(let i=0;i<150;i++){const x=u_TR()*W,y=u_TR()*H,l=u_tr(4,14);a.strokeStyle='rgba(20,12,8,.5)';a.lineWidth=1;a.beginPath();a.moveTo(x,y);a.lineTo(x+l,y+u_tr(-2,2));a.stroke();b.strokeStyle='rgba(0,0,0,.45)';b.beginPath();b.moveTo(x,y);b.lineTo(x+l,y+u_tr(-2,2));b.stroke();}
 for(let i=0;i<22;i++){a.fillStyle='rgba(92,120,140,.16)';a.beginPath();a.ellipse(u_TR()*W,u_TR()*H,u_tr(4,12),u_tr(3,8),0,0,6.283);a.fill();}
 const tx=(c,srgb)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(srgb)t.encoding=barkTex.encoding;return t;};return {map:tx(A,true),bump:tx(Bm),rough:tx(R)};})();
// agrupamento de folhas (alfa recortado)
const u_tLeafTex=(()=>{const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.lineCap='round';
 for(let k=0;k<7;k++){const a=-Math.PI/2+u_tr(-1.2,1.2);g.strokeStyle='rgba(90,80,70,1)';g.lineWidth=3;g.beginPath();g.moveTo(N/2,N*.94);g.quadraticCurveTo(N/2+Math.cos(a)*40,N*.6,N/2+Math.cos(a)*100,N*.55+Math.sin(a)*90);g.stroke();}
 for(let k=0;k<210;k++){const a=u_TR()*6.283,q=Math.sqrt(u_TR())*N*.41,x=N/2+Math.cos(a)*q,y=N/2+Math.sin(a)*q*.95,l=150+u_TR()*105|0,w=u_tr(5,8),L=u_tr(13,21);g.save();g.translate(x,y);g.rotate(a+u_tr(-.7,.7));
  g.fillStyle=`rgb(${l},${l},${l})`;g.beginPath();g.moveTo(-L,0);g.quadraticCurveTo(-L*.2,-w*1.4,L,0);g.quadraticCurveTo(-L*.2,w*1.4,-L,0);g.fill();g.strokeStyle='rgba(70,70,70,.7)';g.lineWidth=1.1;g.beginPath();g.moveTo(-L*.9,0);g.lineTo(L*.8,0);g.stroke();g.restore();}
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;})();
// malha: tubos afunilados por uma curva
function u_tTube(acc,pts,rad,seg){const n=pts.length,fr=new V3(),up=new V3(),sd=new V3(),b0=acc.pos.length/3;let vv=0;
 for(let i=0;i<n;i++){fr.subVectors(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]).normalize();up.set(0,0,1);if(Math.abs(fr.z)>.9)up.set(1,0,0);sd.crossVectors(fr,up).normalize();up.crossVectors(sd,fr).normalize();if(i)vv+=pts[i].distanceTo(pts[i-1]);
  for(let k=0;k<=seg;k++){const a=k/seg*6.283,c=Math.cos(a),s=Math.sin(a),nx=sd.x*c+up.x*s,ny=sd.y*c+up.y*s,nz=sd.z*c+up.z*s,rr=rad[i];acc.pos.push(pts[i].x+nx*rr,pts[i].y+ny*rr,pts[i].z+nz*rr);acc.nor.push(nx,ny,nz);acc.uv.push(k/seg*Math.max(1,Math.round(rad[0]*3)),vv*.28);}}
 for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const p=b0+i*(seg+1)+k,q=p+seg+1;acc.idx.push(p,p+1,q,p+1,q+1,q);}}
const u_tGeo=acc=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(acc.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(acc.nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(acc.uv,2));if(acc.col)g.setAttribute('color',new THREE.Float32BufferAttribute(acc.col,3));g.setIndex(acc.idx);return g;};
const u_tPath=(p,d,L,n,bend,lift)=>{const o=[p.clone()],q=p.clone(),v=d.clone();for(let i=1;i<=n;i++){v.x+=u_tr(-bend,bend);v.z+=u_tr(-bend,bend);v.y+=lift+u_tr(-bend,bend)*.5;v.normalize();q.addScaledVector(v,L/n);o.push(q.clone());}return o;};
function u_tMake(o){const A={pos:[],nor:[],uv:[],idx:[]},tips=[];
 const T=[],n=8;const ph=u_TR()*6.28;for(let i=0;i<=n;i++){const u=i/n;T.push(v3(Math.sin(u*2.6+ph)*o.curve*u,u*o.h-.5*(i===0),Math.cos(u*2.1+ph)*o.curve*u));}
 u_tTube(A,T,T.map((_,i)=>{const u=i/n;return lerp(o.r,o.r*.26,Math.pow(u,.8))*(1+.75*Math.exp(-u*11));}),9);
 for(let k=0;k<5;k++){const a=k/5*6.283+u_tr(-.3,.3),d=v3(Math.cos(a),0,Math.sin(a)),L=u_tr(1.3,2.2)*o.r/.6;u_tTube(A,[v3(d.x*.1,.95*o.r/.6,d.z*.1),v3(d.x*L*.4,.32,d.z*L*.4),v3(d.x*L*.75,.02,d.z*L*.75+u_tr(-.2,.2)),v3(d.x*L*1.1,-.5,d.z*L*1.1)],[o.r*.5,o.r*.36,o.r*.2,o.r*.06],5);}
 for(let b=0;b<o.nb;b++){const u=lerp(o.b0,.97,b/(o.nb-1)),i=u*n,i0=Math.min(n-1,i|0),p=T[i0].clone().lerp(T[i0+1],i-i0),a=b*2.4+u_tr(-.35,.35),el=lerp(o.e0,o.e1,(b)/(o.nb-1))+u_tr(-.12,.12),L=o.bl*lerp(1,.55,(u-o.b0)/(1-o.b0))*u_tr(.85,1.15),d=v3(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)),r=o.r*.36*(1.15-u*.5);
  const q=u_tPath(p,d,L,4,.16,.06);u_tTube(A,q,q.map((_,k)=>lerp(r,r*.32,k/4)),6);tips.push({p:q[4],r:1});
  for(let c=0;c<2;c++){const s=q[2+c],d2=d.clone().applyAxisAngle(UP,(c?-1:1)*u_tr(.5,1)).add(v3(0,u_tr(.1,.5),0)).normalize(),q2=u_tPath(s,d2,L*u_tr(.4,.6),2,.2,.1);u_tTube(A,q2,[r*.5,r*.33,r*.16],4);tips.push({p:q2[2],r:.9});if(c===0){const q3=u_tPath(q2[1],d2.clone().applyAxisAngle(UP,u_tr(-1.2,1.2)),L*.28,2,.25,.1);u_tTube(A,q3,[r*.28,r*.16,r*.07],3);tips.push({p:q3[2],r:.75});}}}
 tips.push({p:T[n].clone().add(v3(0,.3,0)),r:1});
 // folhagem: em cada ponta, planos cruzados; tom mais escuro no miolo da copa e normais apontando para fora dela
 const cc=new V3();tips.forEach(t=>cc.add(t.p));cc.multiplyScalar(1/tips.length);cc.y-=o.h*.06;let R=0;tips.forEach(t=>{R=Math.max(R,t.p.distanceTo(cc));});R+=o.ls*.6;
 const F={pos:[],nor:[],uv:[],col:[],idx:[]},pc=new V3(),x=new V3(),y=new V3(),z=new V3(),q=new THREE.Quaternion(),e=new THREE.Euler();
 tips.forEach(t=>{for(let c=0;c<o.lc;c++){pc.copy(t.p).add(v3(u_tr(-1,1),u_tr(-.6,.9),u_tr(-1,1)).multiplyScalar(o.ls*.5*(c?1:.3)));const S=o.ls*t.r*u_tr(.8,1.2),dk=clamp(pc.distanceTo(cc)/R,0,1);
   q.setFromEuler(e.set(u_tr(-.5,.5),u_TR()*6.283,u_tr(-.5,.5)));
   for(let k=0;k<o.lp;k++){x.set(Math.cos(k/o.lp*Math.PI),0,Math.sin(k/o.lp*Math.PI)).applyQuaternion(q);y.set(0,1,0).applyQuaternion(q);const b0=F.pos.length/3;
    for(const [u,w] of [[0,0],[1,0],[1,1],[0,1]]){z.copy(pc).addScaledVector(x,(u-.5)*S).addScaledVector(y,(w-.45)*S);F.pos.push(z.x,z.y,z.z);const nn=z.clone().sub(cc);nn.y+=R*.15;nn.normalize();F.nor.push(nn.x,nn.y,nn.z);F.uv.push(u,w);const l=(.3+.75*dk*dk+.12*w)*(.9+.2*((c*7+k*3)%5)/5);F.col.push(l*(.8+.2*dk),l*(.92),l*(1.05-.1*dk));}
    F.idx.push(b0,b0+1,b0+2,b0,b0+2,b0+3);}}});
 return {trunk:u_tGeo(A),leaf:u_tGeo(F),tips:tips.map(t=>t.p),R:Math.max(o.h+o.ls*2,R+o.h*.5)};}
const T_SPEC=[{h:8,r:.6,curve:.7,nb:7,b0:.42,e0:.15,e1:1.0,bl:3.6,ls:2.1,lc:2,lp:3},{h:9.4,r:.52,curve:1.1,nb:8,b0:.36,e0:.05,e1:.9,bl:3,ls:1.9,lc:2,lp:3},{h:7,r:.72,curve:.9,nb:7,b0:.38,e0:.3,e1:1.1,bl:4.2,ls:2.3,lc:2,lp:3}];
const T_VAR=T_SPEC.map(u_tMake),T_GIANT=u_tMake({h:8.6,r:.75,curve:.9,nb:11,b0:.34,e0:.1,e1:1,bl:4,ls:1.15,lc:6,lp:3});
// vento: balanço proporcional à altura do vértice, fase pela posição da instância
const u_tWind=(m,leaf)=>{m.onBeforeCompile=sh=>{sh.uniforms.uTime=T_WND.uTime;sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 vec2 tPh=instanceMatrix[3].xz;
#else
 vec2 tPh=vec2(0.);
#endif
 float tH=max(position.y-1.5,0.)*.1;tH*=tH;float tG=sin(uTime*.9+tPh.x*.05+tPh.y*.04)*.6+sin(uTime*1.9+tPh.x*.13)*.25+.25;
 transformed.x+=tG*tH*.42;transformed.z+=tG*tH*.28;`+(leaf?`
 float tF=sin(uTime*3.4+position.x*2.1+position.y*1.7+tPh.x)*.5+sin(uTime*5.3+position.z*2.7+tPh.y)*.3;transformed+=normal*tF*.07;transformed.y+=tF*.04;`:''));};m.customProgramCacheKey=()=>'tw'+(leaf?1:0);return m;};
const u_tTrunkM=u_tWind(new THREE.MeshStandardMaterial({map:u_tBark.map,bumpMap:u_tBark.bump,bumpScale:.09,roughnessMap:u_tBark.rough,roughness:1,metalness:0,color:0xc9b8b4,emissiveMap:veinTex,emissive:0xffffff,emissiveIntensity:.32}),false);
const u_tTrunkMV=u_tWind(new THREE.MeshStandardMaterial({map:u_tBark.map,bumpMap:u_tBark.bump,bumpScale:.09,roughnessMap:u_tBark.rough,roughness:1,color:0x9a8a90,emissiveMap:spiralTex,emissive:0xffffff,emissiveIntensity:.5}),false);
const u_tLeafM=u_tWind(new THREE.MeshStandardMaterial({map:u_tLeafTex,alphaTest:.5,side:THREE.DoubleSide,vertexColors:true,roughness:.78,metalness:0,emissive:0x2a2f55,emissiveMap:u_tLeafTex,emissiveIntensity:.5}),true);
// as normais já apontam para fora da copa: no verso do plano elas não podem ser invertidas
{const o=u_tLeafM.onBeforeCompile;u_tLeafM.onBeforeCompile=sh=>{o(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);');};}
const u_tDepth=u_tWind(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:u_tLeafTex,alphaTest:.5,side:THREE.DoubleSide}),true);
{// tira as copas/troncos antigos
 const old=new Set([leafBlue,leafPurp,fruitBlue,fruitPurp,trunkMat,mvTrunkMat,...mvLeaf]);for(const root of [scene,XWORLD])root.children.slice().forEach(o=>{if(o.isInstancedMesh&&(old.has(o.material)||root===XWORLD&&o.count===MVT.length*12)){root.remove(o);const i=DECOR.indexOf(o);if(i>=0)DECOR.splice(i,1);}});
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new V3(),ps=new V3(),col=new THREE.Color();const mv=new Set(MVT.map(t=>t.x+'|'+t.z));
 const PAL=[0x4f6bff,0x5b4fe0,0x8a4dff,0x3f8fe8,0xa65cff],PAL2=[0x6a3df0,0xc44be8,0x2fa9d8];
 const real=TREES.filter(t=>t.rot!==undefined&&t.rot!==0&&!mv.has(t.x+'|'+t.z)).map(t=>({t,k:0})).concat(MVT.map(t=>({t,k:1}))),CH={},fr=[];
 real.forEach(({t,k},i)=>{const v=t.giant?3:(i*7+(t.x|0)&1023)%3,sec=((Math.atan2(t.z,t.x)+Math.PI)/6.2832*8|0)%8,far=Math.hypot(t.x,t.z)>250?1:0,key=[k,v,t.giant?'g'+i:sec+'_'+far].join();(CH[key]=CH[key]||{k,v,L:[]}).L.push(t);});
 for(const key in CH){const c=CH[key],V=c.v===3?T_GIANT:T_VAR[c.v],n=c.L.length,ctr=new V3(),box=new THREE.Box3();c.L.forEach(t=>box.expandByPoint(ps.set(t.x,t.y+5*t.s,t.z)));box.getCenter(ctr);let R=0;c.L.forEach(t=>{R=Math.max(R,ps.set(t.x,t.y+5*t.s,t.z).distanceTo(ctr)+V.R*t.s*1.3);});
  const mk=(geo,mat)=>{const g=new THREE.BufferGeometry();for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);g.boundingSphere=new THREE.Sphere(ctr.clone(),R);const im=new THREE.InstancedMesh(g,mat,n);im.castShadow=im.receiveShadow=true;return im;};
  const tm=mk(V.trunk,c.k?u_tTrunkMV:u_tTrunkM),lm=mk(V.leaf,u_tLeafM);lm.customDepthMaterial=u_tDepth;
  c.L.forEach((t,i)=>{const s=t.s*u_tr(.94,1.06);q.setFromEuler(e.set(u_tr(-.05,.05),t.rot||u_TR()*6.28,u_tr(-.05,.05)));m4.compose(ps.set(t.x,t.y,t.z),q,sc.set(s*u_tr(.95,1.05),s,s*u_tr(.95,1.05)));tm.setMatrixAt(i,m4);lm.setMatrixAt(i,m4);col.setHex((c.k?PAL2:PAL)[u_TR()*(c.k?3:5)|0]).offsetHSL(u_tr(-.02,.02),0,u_tr(-.04,.06));col.multiplyScalar(1.35);lm.setColorAt(i,col);
   if(u_TR()<.5){const tp=V.tips[u_TR()*V.tips.length|0];fr.push([tp.clone().add(v3(0,-.5,0)).applyMatrix4(m4),.13*Math.min(1.6,t.s)]);}});
  const root=c.k?XWORLD:scene;[tm,lm].forEach(m=>{root.add(m);if(!c.k)DECOR.push(m);});}
 const fm=new THREE.InstancedMesh(fruitGeo,fruitBlue,fr.length);q.identity();fr.forEach(([p,r],i)=>{m4.compose(p,q,sc.setScalar(r));fm.setMatrixAt(i,m4);});fm.frustumCulled=false;scene.add(fm);DECOR.push(fm);
 window.T_INFO={n:real.length,chunks:Object.keys(CH).length,tri:T_VAR.map(v=>(v.trunk.index.count+v.leaf.index.count)/3)};}
