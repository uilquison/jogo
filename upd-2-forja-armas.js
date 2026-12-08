'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 2/5 — KAELOR (reforja), VEXIS (fusão), ARMAS FUNDIDAS e a ETERNIDADE
// =====================================================================
WEAP[1].name='Foice Cibernética';WEAP[3].name='Lâmina da Ressonância';WEAP[4].name='Exo-lança Prismática';
[1,3,4].forEach(i=>{$('w'+i).querySelector('.n').textContent=WEAP[i].name;});

// ---------- modelos procedurais das fusões (viram a arma na mão: cabo em +Y, empunhadura na origem) ----------
const UM={gold:new THREE.MeshStandardMaterial({color:0xf2b84b,metalness:.98,roughness:.18,emissive:0x4a2c00,emissiveIntensity:.7}),
 dark:new THREE.MeshStandardMaterial({color:0x0c0a18,metalness:.9,roughness:.28,emissive:0x08040f}),
 vio:new THREE.MeshBasicMaterial({color:C(2,.5,3.2)}),blu:new THREE.MeshBasicMaterial({color:C(.4,1.3,3.4)}),cya:new THREE.MeshBasicMaterial({color:C(.3,2.4,2.8)}),pnk:new THREE.MeshBasicMaterial({color:C(2.8,.4,1.8)}),
 gal:(()=>{const m=scarMat.clone();return m;})()};
const uShape=p=>{const s=new THREE.Shape();p.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));s.closePath();return s;};
const uExt=(p,d)=>{const g=new THREE.ExtrudeGeometry(uShape(p),{depth:d||.04,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:1});g.translate(0,0,-(d||.04)/2);return g;};
// lâmina de foice em arco (curva externa e interna)
function uCrescent(R,a0,a1,w,n){const o=[],i=[];for(let k=0;k<=n;k++){const u=k/n,a=lerp(a0,a1,u),ww=w*Math.pow(1-u,.75)*(.55+.45*Math.sin(Math.min(1,u*3)*1.57));o.push([Math.cos(a)*R,Math.sin(a)*R]);i.push([Math.cos(a)*(R-ww),Math.sin(a)*(R-ww)]);}return o.concat(i.reverse());}
const uGear=(R,n,mat)=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TorusGeometry(R,R*.14,6,28),mat));for(let k=0;k<n;k++){const a=k/n*6.283,b=mesh(new THREE.BoxGeometry(R*.2,R*.22,R*.22),mat,Math.cos(a)*R*1.14,Math.sin(a)*R*1.14,0);b.rotation.z=a;g.add(b);}for(let k=0;k<3;k++){const b=mesh(new THREE.BoxGeometry(R*1.9,R*.09,R*.1),mat);b.rotation.z=k*1.047;g.add(b);}return g;};
const uHandle=(g,y0,y1,r,mat)=>{g.add(mesh(new THREE.CylinderGeometry(r,r*1.1,y1-y0,10),mat,0,(y0+y1)/2,0));};
function uStars(g,n,R,y,mat,list){for(let k=0;k<n;k++){const m=mesh(new THREE.OctahedronGeometry(.05,0),mat);m.scale.set(.6,1.4,.6);g.add(m);list.push({m,a:k/n*6.283,R:R*(.8+.4*(k%3)/3),y:y+(k%4)*.12});}}
function uMakePerf(){const g=new THREE.Group(),sp=[];uHandle(g,-1.1,1.5,.045,UM.dark);
 {const pts=[];for(let k=0;k<=60;k++){const u=k/60;pts.push(v3(Math.cos(u*34)*.06,-1+u*2.4,Math.sin(u*34)*.06));}g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),180,.012,5),UM.gold));}
 for(const y of [1.5,-1.1]){g.add(mesh(new THREE.SphereGeometry(y>0?.15:.09,16,12),UM.cya,0,y,0));for(let k=0;k<3;k++){const r=meshR(new THREE.TorusGeometry((y>0?.25:.15)+k*.06,.012,5,32),k%2?UM.gold:UM.dark,0,y,0,k*.9,k*.7,0);g.add(r);sp.push({m:r,s:(k%2?1:-1)*(1.2+k*.4)});}}
 for(const s of [-1,1]){const p=[[s*.05,1.62]];for(let k=0;k<6;k++){p.push([s*(.2+(k%2)*.06-k*.018),1.75+k*.16]);}p.push([s*.04,2.95]);const m=mesh(uExt(p,.035),s>0?UM.vio:UM.blu);g.add(m);}
 g.userData.spin=sp;g.userData.orb=[];uStars(g,5,.35,1.9,UM.vio,g.userData.orb);return g;}
function uMakeCeif(){const g=new THREE.Group(),sp=[];uHandle(g,-1.2,1.75,.045,UM.dark);for(let k=0;k<5;k++)g.add(meshR(new THREE.TorusGeometry(.06,.016,6,14),UM.gold,0,-.9+k*.55,0,Math.PI/2));
 const hd=new THREE.Group();hd.position.y=1.8;g.add(hd);const G1=uGear(.34,12,UM.gold),G2=uGear(.2,9,UM.gold),G3=uGear(.16,8,UM.gold);hd.add(G1,G2);G2.position.set(-.34,-.2,.05);G3.position.y=-1.2;g.add(G3);sp.push({m:G1,s:1,z:1},{m:G2,s:-1.7,z:1},{m:G3,s:-1.3,z:1});
 hd.add(mesh(new THREE.SphereGeometry(.15,16,12),UM.pnk));const bl=mesh(uExt(uCrescent(1.35,2.5,.25,.42,26),.03),UM.vio,.75,-.78,0);hd.add(bl);const bl2=mesh(uExt(uCrescent(1.38,2.5,.35,.1,26),.045),UM.gold,.75,-.78,0);hd.add(bl2);
 g.userData.spin=sp;g.userData.orb=[];uStars(g,8,.8,1.6,UM.pnk,g.userData.orb);g.userData.head=hd;return g;}
function uMakeDiap(){const g=new THREE.Group(),sp=[];uHandle(g,-1.2,1.2,.05,UM.gold);
 for(const s of [-1,1]){g.add(mesh(uExt([[s*.1,1.5],[s*.24,1.55],[s*.23,2.75],[s*.15,3.05],[s*.1,2.7]],.07),UM.gold));g.add(mesh(new THREE.BoxGeometry(.02,1.1,.08),UM.blu,s*.17,2.1,0));}
 g.add(mesh(uExt([[-.24,1.35],[.24,1.35],[.24,1.6],[-.24,1.6]],.09),UM.gold));const cr=mesh(uExt(uCrescent(.55,3.5,5.92,.16,18),.05),UM.gold,0,1.75,0);g.add(cr);
 g.add(mesh(new THREE.SphereGeometry(.14,16,12),UM.vio,0,1.5,.04));for(const s of [-1,1])g.add(mesh(new THREE.OctahedronGeometry(.08,0),UM.cya,s*.48,1.4,0));
 for(let k=0;k<2;k++){const r=meshR(new THREE.TorusGeometry(.32+k*.12,.012,5,40),UM.gold,0,1.5,0,1.2+k*.4,0,0);g.add(r);sp.push({m:r,s:k?-1.6:1.2});}
 const pl=new THREE.Group();pl.position.set(0,.4,0);g.add(pl);const p=mesh(new THREE.SphereGeometry(.1,14,10),new THREE.MeshStandardMaterial({color:0x4f46e5,emissive:0x1e1b4b,roughness:.6}),.28,-.25,0);const pr=meshR(new THREE.TorusGeometry(.16,.01,4,28),UM.gold,0,0,0,1.2);p.add(pr);pl.add(p,mesh(new THREE.CylinderGeometry(.006,.006,.4,4),UM.gold,.14,-.1,0));sp.push({m:pl,s:.8,y:1});
 g.userData.spin=sp;g.userData.orb=[];uStars(g,7,.42,1.5,UM.cya,g.userData.orb);return g;}
function uMakeEter(){const g=new THREE.Group(),sp=[];uHandle(g,-1.6,2.1,.055,UM.gold);for(let k=0;k<5;k++){const r=meshR(new THREE.TorusGeometry(.14+(k%2)*.06,.014,5,28),UM.gold,0,-1.2+k*.75,0,Math.PI/2);g.add(r);sp.push({m:r,s:(k%2?1:-1)*1.4});}
 const hd=new THREE.Group();hd.position.y=2.15;g.add(hd);const G1=uGear(.46,16,UM.gold);hd.add(G1);sp.push({m:G1,s:.7,z:1});for(let k=0;k<3;k++){const r=meshR(new THREE.TorusGeometry(.6+k*.1,.016,5,56),UM.gold,0,0,0,k*1.05,k*.8,0);hd.add(r);sp.push({m:r,s:(k%2?-1:1)*(.8+k*.3)});}
 hd.add(mesh(new THREE.SphereGeometry(.2,20,14),UM.vio));const gl=glowSprite(C(1.8,.6,3),1.5);hd.add(gl);
 const geo=new THREE.ShapeGeometry(uShape(uCrescent(1.9,2.55,.12,.62,36)));{const uv=geo.attributes.uv,ps=geo.attributes.position;for(let i=0;i<ps.count;i++)uv.setXY(i,ps.getX(i)/4+.5,ps.getY(i)/4+.5);}
 const bl=mesh(geo,UM.gal,1.05,-1.12,0);hd.add(bl);hd.add(mesh(uExt(uCrescent(1.94,2.55,.2,.09,36),.05),UM.gold,1.05,-1.12,0));hd.add(mesh(uExt(uCrescent(1.36,2.5,.6,.05,30),.03),UM.blu,1.05,-1.12,0));
 [[UM.vio,.25],[UM.cya,0],[UM.pnk,-.25]].forEach(([m,a],k)=>{const b=mesh(uExt([[-.3,-.06],[-1.25+Math.abs(a),0],[-.3,.08]],.04),m);b.rotation.z=a*1.5+.15;hd.add(b);});
 g.userData.spin=sp;g.userData.orb=[];uStars(g,12,1.0,2.1,UM.vio,g.userData.orb);return g;}
const U_IDX={perf:8,ceif:9,diap:10,eter:11};
const U_FUS=[
 {k:'perf',id:'perf',name:'Perfuradora do Horizonte',need:[4,5],cat:'fenda',catName:'Catalisador de Fenda',key:'8',cd:.24,dmg:62000,col:C(1.6,.7,3.2),hex:'#8b5cf6',melee:false,mk:uMakePerf,desc:'Estocadas com corte dimensional · segure para a Caneta Espacial: feche uma forma ou trace um X para abrir uma Fenda',
  ic:'<path d="M6 36 L26 14" stroke="#1e1b4b" stroke-width="4"/><path d="M6 36 L26 14" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="3 2"/><path d="M24 12 L38 2 L30 18 Z" fill="#8b5cf6"/><circle cx="24" cy="16" r="4" fill="#22d3ee"/>'},
 {k:'ceif',id:'ceif',name:'Ceifadora do Paradoxo Analógico',need:[0,1],cat:'tempo',catName:'Catalisador Temporal',key:'9',cd:.5,dmg:70000,col:C(2.4,.6,2.4),hex:'#e879f9',melee:true,mk:uMakeCeif,desc:'Disco-relógio que dispara agulhas · a cada 3 ataques um eco repete os golpes · Parada de Quadro',
  ic:'<path d="M10 38 L24 10" stroke="#312e81" stroke-width="3.4"/><path d="M22 10 Q36 2 38 22 Q32 12 22 14Z" fill="#e879f9"/><circle cx="22" cy="12" r="5" fill="none" stroke="#fbbf24" stroke-width="2"/>'},
 {k:'diap',id:'diap',name:'Diapasão do Terminus',need:[2,3],cat:'grav',catName:'Catalisador Aúrico-Gravitacional',key:'0',cd:.17,dmg:30000,col:C(1,1.1,3.2),hex:'#60a5fa',melee:true,mk:uMakeDiap,desc:'Rajada harmônica que acelera até +60% · Impacto Sísmico · Ressonância Destrutiva com carga máxima',
  ic:'<path d="M8 38 L20 20" stroke="#fbbf24" stroke-width="3.4"/><path d="M17 19 L28 3 M24 23 L35 8" stroke="#fde68a" stroke-width="3.2"/><circle cx="21" cy="20" r="4" fill="#8b5cf6"/>'},
 {k:'eter',id:'eternidade',name:'Eternidade — A Convergência do Firmamento',need:[],cat:null,key:'B',cd:.18,dmg:60000,col:C(2.2,1.2,3.2),hex:'#f0abfc',melee:true,mk:uMakeEter,desc:'Todas as fusões em uma só foice · ignora a imunidade primordial',
  ic:'<path d="M8 38 L24 8" stroke="#fbbf24" stroke-width="3.4"/><path d="M22 8 Q40 -2 38 26 Q34 12 22 14Z" fill="#7c3aed" stroke="#fbbf24"/><circle cx="23" cy="10" r="5" fill="#f0abfc"/><path d="M19 9 L6 6 M19 12 L8 14" stroke="#22d3ee" stroke-width="2"/>'}];
const U_OWN=k=>LS.get('fusao_'+k)==='1';
U_FUS.forEach((F,i)=>{const m=F.mk();m.visible=false;m.position.y=-.35;m.rotation.y=Math.PI/2;m.scale.setScalar(F.k==='eter'?.95:.85);holder.add(m);F.i=8+i;
 WEAP[8+i]={id:F.id,name:F.name,cd:F.cd,dmg:F.dmg,col:F.col,hex:F.hex,anti:[],melee:F.melee,mesh:m};
 STANCE[8+i]=STANCE[[4,1,3,1][i]];ADUR[8+i]=[.3,.45,.28,.3][i];TWOH[8+i]=1;
 $('weapons').insertAdjacentHTML('beforeend',`<div class="slot" id="w${8+i}" hidden style="--c:${F.hex}" title="${F.name}"><svg viewBox="0 0 40 40">${F.ic}</svg><div><div class="k">${F.key}</div><div class="n">${F.name.split(' — ')[0]}</div></div><i class="cd" id="wcd${8+i}"></i><span class="tag ta">ANTI</span><span class="tag ti">IMUNE</span></div>`);});
{const ak=atkKeys;atkKeys=function(w,c){return ak(w===8?4:w===9?1:w===10?0:w===11?1:w,c);};}
{const iw=idleWeapon;idleWeapon=function(w,t,q,k){return iw(w===8?4:w===9?1:w===10?3:w===11?1:w,t,q,k);};}
// armas consumidas: as duas bases de cada fusão feita e, com a Eternidade, as três fusões
function uGone(i){if(i<8)return U_FUS.some(F=>F.k!=='eter'&&U_OWN(F.k)&&F.need.includes(i));return i<11&&U_OWN('eter');}
function uSlots(){for(let i=0;i<6;i++)$('w'+i).hidden=uGone(i);U_FUS.forEach(F=>{$('w'+F.i).hidden=!U_OWN(F.k)||uGone(F.i);});}uSlots();
{const sw=setWeapon;setWeapon=function(i,force){if(i>=8){const F=U_FUS[i-8];if(!F)return;if(!U_OWN(F.k)&&!force)return;if(LEG.active&&!force){toast('RESSONÂNCIA ATIVA<small>A relíquia se recusa a ser guardada</small>',1);return;}return _setWeapon(i,force);}return sw(i,force);};}
// sem armas consumidas: número/rodinha pula para a próxima arma que ainda existe, no mesmo sentido
const uHave=()=>[0,1,2,3,4,5].concat(U_FUS.filter(F=>U_OWN(F.k)).map(F=>F.i)).filter(i=>!uGone(i));
{const sw=setWeapon;setWeapon=function(i,force){if(!uGone(i))return sw(i,force);const L=uHave();if(!L.length)return;
 const back=i<6&&P.weapon<6&&(i-P.weapon+6)%6===5,cur=L.indexOf(P.weapon);
 const j=cur<0?L[0]:L[(cur+(back?L.length-1:1))%L.length];if(j!==P.weapon)return sw(j,true);};}
setTimeout(()=>{if(uGone(P.weapon)&&uHave().length)setWeapon(uHave()[0],true);},0);
addEventListener('keydown',e=>{if(!started||paused||e.repeat||CN.on||P.dead||DLG.on||SHOP.open||UF.open)return;const m={Digit8:8,Digit9:9,Digit0:10,KeyB:11,Minus:11}[e.code];if(m)setWeapon(m);
 if(e.code==='KeyX')uSecondary();if(e.code==='KeyZ'&&P.weapon===11)uJump();});
canvas.addEventListener('mousedown',e=>{if(e.button===2&&started&&!paused&&!CN.on&&P.weapon>=8){mouseR=false;uSecondary();}});
U_TICKS.push(dt=>{const t=clock.elapsedTime;UM.gal.uniforms.uTime.value=t;if(P.weapon>=8){mouseR=false;const u=WEAP[P.weapon].mesh.userData;u.spin.forEach(s=>{if(s.z)s.m.rotation.z+=dt*s.s;else if(s.y)s.m.rotation.y+=dt*s.s;else{s.m.rotation.x+=dt*s.s*.6;s.m.rotation.y+=dt*s.s;}});
  u.orb.forEach((o,k)=>{const a=o.a+t*(.8+k%3*.2);o.m.position.set(Math.cos(a)*o.R,o.y+Math.sin(t*2+k)*.1,Math.sin(a)*o.R);o.m.rotation.y+=dt*2;});}});

// ---------- dano em área / em linha: chefe + criaturas ----------
function uHit(p,r,dmg,w,o){let n=0;const B=G.boss;if(B&&B.active&&!B.dying)for(const s of B.sph)if(s.p.distanceTo(p)<s.r+r){hitBoss(B,dmg,s.p.clone().lerp(p,.3),Object.assign({w,quiet:true},o));n++;break;}
 if(AMB.list.length&&!CN.on)for(const E of AMB.list.slice())if(ambCenter(E,tmpD).distanceTo(p)<E.def.r+r){ambDamage(E,dmg*STATS.dmg,WEAP[w]);n++;}return n;}
function uHitSeg(a,b,r,dmg,w,o){let n=0;const B=G.boss;if(B&&B.active&&!B.dying)for(const s of B.sph)if(pointSegDist(s.p,a,b)<s.r+r){hitBoss(B,dmg,s.p.clone(),Object.assign({w,quiet:true},o));n++;break;}
 if(AMB.list.length&&!CN.on)for(const E of AMB.list.slice())if(pointSegDist(ambCenter(E,tmpD),a,b)<E.def.r+r){ambDamage(E,dmg*STATS.dmg,WEAP[w]);n++;}return n;}
function uPull(p,r,f,dt){for(const E of AMB.list){const c=ambCenter(E,new V3()),d=c.distanceTo(p);if(d<r&&d>.5)E.v.addScaledVector(c.sub(p).normalize(),-f*dt);}const B=G.boss;if(B&&B.active&&B.sph[0]&&B.sph[0].p.distanceTo(p)<r+6)B.slowT=Math.max(B.slowT,.25);}
const uChest=()=>v3(P.pos.x,P.pos.y+1.3,P.pos.z);
function uAim(D){const a=aimPoint(D||120);return {a,dir:a.p.clone().sub(uChest()).normalize()};}
const needleGeo=(()=>{const g=new THREE.ConeGeometry(.09,1.5,5);return g;})(),dartGeo=new THREE.OctahedronGeometry(.2,0);
function uShot(pos,dir,sp,dmg,w,col,geo,hom){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col}));m.quaternion.setFromUnitVectors(UP,dir);return pshot({mesh:m,pos:pos.clone(),vel:dir.clone().multiplyScalar(sp),dmg,w,kind:'helix2',col,homing:hom||0,life:1.8,r:.8});}
function uNeedles(from,n,dmg,w){const {dir}=uAim();for(let k=0;k<n;k++)uShot(from,dir.clone().applyAxisAngle(UP,(k-(n-1)/2)*.12),95,dmg,w,k%2?C(2.8,.5,2):C(2.8,2.1,.6),needleGeo,7);}
// golpe em arco genérico
function uSlash(range,dmg,w,col,tilt,heavy){const c=uChest(),f=fwdFlat();melee(range,1.35,dmg,col,w,heavy);swingTrail(col,P.facing,tilt,range*.9,1.3);const p=c.addScaledVector(f,range*.5);if(AMB.list.length)for(const E of AMB.list.slice())if(ambCenter(E,tmpD).distanceTo(p)<E.def.r+range*.6)ambDamage(E,dmg*STATS.dmg,WEAP[w]);}

// ---------- Foice Cibernética: varredura CRT, bumerangue holográfico e Frequência Fantasma ----------
const crtMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uO:{value:1}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float uT,uO;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 u=vU;float l=step(.5,fract(u.y*26.+uT*3.));float g=step(.94,fract(u.x*14.))+step(.9,fract(u.y*9.));float n=h(floor(u*vec2(90.,50.))+floor(uT*24.));float e=smoothstep(0.,.25,u.x)*smoothstep(1.,.75,u.x)*smoothstep(0.,.3,u.y)*smoothstep(1.,.7,u.y);gl_FragColor=vec4(vec3(2.6,.35,1.7)*(l*.35+g*.8+n*.35)*e*uO,1.);}'});
function uCrt(dmg){const f=fwdFlat(),p=uChest().addScaledVector(f,3.4);const m=new THREE.Mesh(new THREE.PlaneGeometry(7,3.6),crtMat.clone());m.position.copy(p);m.rotation.y=Math.atan2(f.x,f.z);scene.add(m);let t=0,tk=0;
 addFx({update(dt){t+=dt;tk-=dt;m.material.uniforms.uT.value=t;m.material.uniforms.uO.value=Math.min(1,(1.5-t)*2);if(tk<=0){tk=.25;if(uHit(p,3.2,dmg,1)){const B=G.boss;if(B)B.slowT=Math.max(B.slowT,.6);}}if(t>=1.5){uKill(m);return false;}return true;}});}
function uHoloScythe(){const src=WEAP[1].mesh.clone();const m=addMat(C(2.6,.4,1.8),.55);src.traverse(o=>{if(o.isMesh)o.material=m;});src.visible=true;return src;}
function uBoomerang(dmg,w){const f=uAim().dir,o=uChest(),m=uHoloScythe();m.scale.setScalar(1.3);scene.add(m);let t=0,tk=0;sfx('whoosh',.5);
 addFx({update(dt){t+=dt;tk-=dt;const k=t/1.1,d=Math.sin(Math.min(1,k)*Math.PI)*24;m.position.copy(k<.5?o:uChest()).addScaledVector(f,d);m.rotation.set(Math.PI/2,0,t*22);
  if(k>.5)uPull(m.position,9,60,dt);if(tk<=0){tk=.14;uHit(m.position,2.4,dmg,w);}emit(m.position.x+rnd(-1,1),m.position.y,m.position.z+rnd(-1,1),0,0,0,COL.pink,.6,.35);if(k>=1){scene.remove(m);return false;}return true;}});}
function uScythe(){const W=WEAP[1];const f=fwdFlat();P.facing=Math.atan2(f.x,f.z);P.atkT=0;P.atkDur=.2;P.atkCd=.26;P.combo=(P.combo+1)%3;uSlash(5.6,W.dmg*1.5,1,W.col,[.35,-.35,1.2][P.combo]);hitWindowsR(uChest().addScaledVector(f,2.5),4.5,1);uCrt(9000);if(P.combo===2)uBoomerang(16000,1);sfx('slash');}
let uGhostCd=0;
function uGhostFreq(){if(uGhostCd>0)return;uGhostCd=1.6;const f=fwdFlat(),p=uChest(),ya=P.facing=Math.atan2(f.x,f.z);const cut=()=>{swingTrail(C(2.8,.4,1.9),ya,.4,6,1.3);uHit(p.clone().addScaledVector(f,3),5,52000,1,{melee:true});hitWindowsR(p.clone().addScaledVector(f,3),5,1);sfx('slash');};P.atkT=0;P.atkDur=.2;P.combo=1;cut();
 let t=0,n=0;const ph=[-1,1].map(s=>{const m=uHoloScythe();m.position.copy(p).addScaledVector(v3(f.z,0,-f.x),s*1.4);m.rotation.y=ya;m.visible=false;scene.add(m);return m;});
 addFx({update(dt){t+=dt;if(t>.4&&n<2){n=2;ph.forEach(m=>{m.visible=true;});sfx('glitch');for(let k=0;k<2;k++)cut();}ph.forEach((m,i)=>{m.rotation.z+=dt*(i?12:-12);});if(t>.75){ph.forEach(m=>scene.remove(m));return false;}return true;}});}

// ---------- Caneta Espacial: feixe contínuo, rastro cortante e fendas ao fechar uma forma ----------
const UB={on:false,hold:0,pts:[],a:null,b:null,tk:0,stroke:0,col2:0};
const ubIM=new THREE.InstancedMesh(beamGeo,new THREE.MeshBasicMaterial({color:C(1.2,.8,3.2),transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}),200);ubIM.frustumCulled=false;ubIM.count=0;scene.add(ubIM);
const ubA=new THREE.Mesh(beamGeo,addMat(C(.5,1.2,3.4),.8)),ubB=new THREE.Mesh(beamGeo,addMat(C(2.2,1.6,3.4),1));ubA.visible=ubB.visible=false;scene.add(ubA,ubB);
const U_RIFTS=[];
function uRift(p,w){while(U_RIFTS.length>=2)U_RIFTS[0].life=0,uRiftTick(0);const m=riftMatBase.clone();m.uniforms.uSeed.value=Math.random()*50;const ms=new THREE.Mesh(riftGeo,m);ms.position.copy(p);ms.scale.setScalar(1.25);scene.add(ms);U_RIFTS.push({ms,m,life:4,age:0,tk:0,hit:.2,w});burst(p,COL.purple,50,12,.7,1);ringFx(p.clone(),C(1.6,.6,3),9,.5,true);sfx('rift');shake=Math.max(shake,.35);toast('O HORIZONTE SE RASGA',.8);}
function uRiftTick(dt){for(let i=U_RIFTS.length-1;i>=0;i--){const R=U_RIFTS[i];R.age+=dt;R.life-=dt;R.tk-=dt;R.hit-=dt;R.m.uniforms.uTime.value=clock.elapsedTime;R.m.uniforms.uOpen.value=Math.min(1,R.age/.2)*clamp(R.life/.3,0,1);R.ms.lookAt(camera.position);
  uPull(R.ms.position,16,70,dt);if(R.hit<=0){R.hit=.4;uHit(R.ms.position,4,26000,R.w,{rift:true});}
  if(R.tk<=0){R.tk=.3;const d=v3(rnd(-1,1),rnd(-.3,1),rnd(-1,1)).normalize();uShot(R.ms.position,d,52,24000,R.w,Math.random()<.5?C(1.8,.5,3):C(.4,2.4,2.8),dartGeo,9);}
  if(R.life<=0){scene.remove(R.ms);R.m.dispose();U_RIFTS.splice(i,1);}}}
const segX=(p,q,r,s)=>{const d=(q.u-p.u)*(s.v-r.v)-(q.v-p.v)*(s.u-r.u);if(Math.abs(d)<1e-9)return false;const a=((r.u-p.u)*(s.v-r.v)-(r.v-p.v)*(s.u-r.u))/d,b=((r.u-p.u)*(q.v-p.v)-(r.v-p.v)*(q.u-p.u))/d;return a>0&&a<1&&b>0&&b<1;};
const ubM=new THREE.Matrix4(),ubQ=new THREE.Quaternion(),ubS=new V3(),ubZ=v3(0,0,1),ubD=new V3();
U_TICKS.push(function uBeamTick(dt){uGhostCd-=dt;const t=clock.elapsedTime,w=P.weapon,can=(w===8||w===11)&&!CN.on&&!P.dead&&!paused&&!MEM.inside&&!UF.open;
 UB.hold=can&&mouseL?UB.hold+dt:0;const was=UB.on;UB.on=UB.hold>.32;if(UB.on&&!was)UB.stroke++;
 const hid=!UB.on;ubA.visible=ubB.visible=!hid;
 if(UB.on){P.atkT=Math.min(P.atkT,.1);P.atkDur=.2;const f=fwdFlat();P.facing=Math.atan2(f.x,f.z);const o=uChest();const u=WEAP[w].mesh;u.localToWorld(o.set(0,w===8?2.9:2.3,0));const {a,dir}=uAim(46);const end=a.p;const L=o.distanceTo(end);
  for(const [m,r] of [[ubA,.14],[ubB,.05]]){m.position.copy(o);m.lookAt(end);const s=r*(1+.25*Math.sin(t*60));m.scale.set(s,s,L);}
  if(Math.random()<.8)emit(end.x,end.y,end.z,rnd(-6,6),rnd(-6,6),rnd(-6,6),Math.random()<.5?COL.blue:COL.purple,.5,.35);
  UB.tk-=dt;if(UB.tk<=0){UB.tk=.1;const m=uComboMul();if(a.e)hitBoss(a.e,(w===11?42000:27000)*m,end.clone(),{w,ranged:true,quiet:true});else uHitSeg(o,end,.5,(w===11?42000:27000)*m,w);}
  const q={p:end.clone(),u:yaw*Math.cos(pitch),v:pitch,t,s:UB.stroke};const L0=UB.pts[UB.pts.length-1];
  if(!L0||L0.s!==q.s||L0.p.distanceTo(q.p)>.55){if(L0&&L0.s===q.s){for(let i=UB.pts.length-6;i>0;i--){const A=UB.pts[i-1],Bp=UB.pts[i];if(A.s!==Bp.s||t-A.t>3)continue;if(segX(L0,q,A,Bp)){const c=q.p.clone();let n=1;if(A.s===q.s)for(let j=i;j<UB.pts.length;j++){c.add(UB.pts[j].p);n++;}c.multiplyScalar(1/n);uRift(c,w);UB.pts.length=0;break;}}}UB.pts.push(q);if(UB.pts.length>190)UB.pts.shift();}
  if(Math.random()<dt*9)sfx('zap');}
 while(UB.pts.length&&t-UB.pts[0].t>3)UB.pts.shift();
 let n=0;for(let i=1;i<UB.pts.length;i++){const A=UB.pts[i-1],Bp=UB.pts[i];if(A.s!==Bp.s)continue;ubD.subVectors(Bp.p,A.p);const L=ubD.length();if(L<.01||L>30)continue;ubQ.setFromUnitVectors(ubZ,ubD.multiplyScalar(1/L));const r=.13*Math.max(.05,1-(t-Bp.t)/3);ubS.set(r,r,L);ubM.compose(A.p,ubQ,ubS);ubIM.setMatrixAt(n++,ubM);}
 ubIM.count=n;if(n)ubIM.instanceMatrix.needsUpdate=true;
 UB.cut=(UB.cut||0)-dt;if(UB.cut<=0&&n&&!CN.on){UB.cut=.3;for(let i=1;i<UB.pts.length;i+=3){const A=UB.pts[i-1],Bp=UB.pts[i];if(A.s===Bp.s&&uHitSeg(A.p,Bp.p,.6,16000,WEAP[w]&&w>=8?w:8))break;}}
 if(!CN.on)uRiftTick(dt);uFreezeTick(dt);uEchoTick(dt);});

// ---------- eco de linha do tempo, parada de quadro, impacto sísmico, salto ----------
const UE={rec:[],q:[],ramp:0,rampT:0,stock:0,sec:0,jump:0,field:0};
const uComboMul=()=>1;
function uRecord(fn,w){UE.rec.push(fn);if(UE.rec.length>=3){const L=UE.rec.splice(0);UE.q.push({t:w===11?.4:.5,L,w,f:P.facing});}}
function uEchoTick(dt){UE.sec-=dt;UE.jump-=dt;UE.rampT-=dt;if(UE.rampT<=0)UE.ramp=Math.max(0,UE.ramp-dt*.8);
 for(let i=UE.q.length-1;i>=0;i--){const E=UE.q[i];E.t-=dt;if(E.t<=0&&!CN.on){UE.q.splice(i,1);spawnGhost();burst(uChest(),Math.random()<.5?COL.gold:COL.pink,24,6,.5,.7);ringFx(uChest(),C(2.8,1.6,1.8),4,.4,true);E.L.forEach(f=>f(.65));if(E.w===11&&U_RIFTS.length===1)uRift(U_RIFTS[0].ms.position.clone().add(v3(rnd(-4,4),rnd(0,3),rnd(-4,4))),11);if(E.w===9)uNeedles(uChest(),3,15000,9);sfx('parry');}}
 if(UE.field>0&&!CN.on){UE.field-=dt;UE.ftk=(UE.ftk||0)-dt;const B=G.boss;if(UE.ftk<=0&&B&&B.active){UE.ftk=.13;const f=B.focus(new V3()),g=v3(f.x+rnd(-9,9),getGround(f.x,f.z,f.y)+.3,f.z+rnd(-9,9));if(g.y<-50)g.y=f.y-12;bolt(g,f,.45,C(.6,1,3.2),C(2.4,2,.8));uHit(f,2,30000,P.weapon>=8?P.weapon:10);}
  if(Math.random()<.6)emit(P.pos.x+rnd(-14,14),P.pos.y+rnd(0,6),P.pos.z+rnd(-14,14),0,rnd(2,6),0,Math.random()<.5?COL.gold:COL.blue,.6,.7);}}
const UZ={t:0,g:null};
function uFreeze(){UZ.t=2;const g=new THREE.Group();g.position.copy(uChest());const rg=addMat(C(2.6,1.9,.6),.6);for(const R of [10,9.2]){const m=new THREE.Mesh(new THREE.TorusGeometry(R,.07,6,80),rg);m.rotation.x=Math.PI/2;g.add(m);}for(let k=0;k<12;k++){const a=k/12*6.283,b=mesh(new THREE.BoxGeometry(.18,.1,k%3?1:1.8),rg,Math.sin(a)*8.4,0,Math.cos(a)*8.4);b.rotation.y=a;g.add(b);}
 const h=[7.6,5].map((L,i)=>{const q=new THREE.Group();q.add(mesh(new THREE.BoxGeometry(.16,.1,L),addMat(i?C(2.8,.5,2):C(2.8,2,.6),.8),0,0,L/2));g.add(q);return q;});scene.add(g);UZ.g=g;sfx('tick');flash(.2,.3);let t=0;
 addFx({update(dt){t+=dt;h[0].rotation.y-=dt*3;h[1].rotation.y-=dt;rg.opacity=.6*clamp((2.2-t)*2,0,1);if(t>2.2){uKill(g);return false;}return true;}});}
function uFreezeTick(dt){if(UZ.t<=0)return;UZ.t-=dt;const c=UZ.g.position;for(let i=0;i<BU.n;i++){if(BU.dmg[i]===0)continue;const d=Math.hypot(BU.px[i]-c.x,BU.py[i]-c.y,BU.pz[i]-c.z);if(d<10){BU.vx[i]=BU.vy[i]=BU.vz[i]=0;BU.home[i]=BU.acc[i]=BU.grav[i]=BU.ret[i]=BU.delay[i]=0;BU.dmg[i]=0;BU.life[i]=4;BU.cr[i]=2.4;BU.cg[i]=1.7;BU.cb[i]=.6;}}if(UZ.t<=0)uShatter();}
function uShatter(){let n=0;for(let i=BU.n-1;i>=0;i--)if(BU.dmg[i]===0){if(n<24){const p=v3(BU.px[i],BU.py[i],BU.pz[i]);uShot(p,v3(rnd(-1,1),rnd(.2,1),rnd(-1,1)).normalize(),60,15000,P.weapon>=8?P.weapon:9,n%2?C(1.8,.5,3):C(2.8,2,.5),shardGeo,9);}n++;bKill(i);}if(n)sfx('parry');UZ.t=0;}
{const hp=hurtPlayer;hurtPlayer=function(a,f,o){if(o&&o.bullet&&a===0)return 'dodge';return hp(a,f,o);};}
function uSeismic(w){const p=P.pos.clone();p.y=Math.max(getGround(p.x,p.z,p.y),p.y-30);P.vel.y=Math.min(P.vel.y,-20);shockRing(p,34,44,0,C(2.6,1.9,.5));shockRing(p,28,34,0,C(1,.8,3));shake=Math.max(shake,1);sfx('boom',.8);sfx('heavy');const B=G.boss;
 if(B&&B.active)uHit(p,26,130000,w,{heavy:true,quiet:false});else uHit(p,16,90000,w);
 for(let k=0;k<12;k++){const a=k/12*6.283;dfColumn(v3(p.x+Math.cos(a)*9,p.y,p.z+Math.sin(a)*9),k%2?C(2.6,1.9,.5):C(1,.8,3),.5,9,.9);}
 const n=10+Math.round(UE.stock);UE.stock=0;const f=B&&B.active?B.focus(new V3()):uAim(50).a.p.clone();for(let k=0;k<n;k++){const s=f.clone().add(v3(rnd(-12,12),rnd(14,30),rnd(-12,12)));uShot(s,f.clone().sub(s).normalize(),58,17000,w,k%2?C(.6,1,3.2):C(2.6,2,.6),dartGeo,5);}
 if(UE.ramp>=1){UE.field=4;UE.ramp=0;toast('RESSONÂNCIA DESTRUTIVA<small>Campo de frequência · 4 s</small>',1.6);flash(.25,.4);sfx('stinger');}}
function uJump(){if(UE.jump>0||CN.on||P.dead)return;UE.jump=2.2;const {a}=uAim(60);const to=a.p.clone();if(a.e){const d=to.clone().sub(P.pos).normalize();to.addScaledVector(d,-2);}to.y=Math.max(to.y-1,getGround(to.x,to.z,to.y+2)+.1);if(to.y<-60)return;
 for(const p of [uChest(),to.clone().add(v3(0,1.4,0))]){const m=riftMatBase.clone(),ms=new THREE.Mesh(riftGeo,m);ms.position.copy(p);ms.scale.set(.7,.5,1);scene.add(ms);let t=0;addFx({update(dt){t+=dt;m.uniforms.uOpen.value=Math.min(1,t*8)*clamp((.8-t)*3,0,1);m.uniforms.uTime.value=clock.elapsedTime;ms.lookAt(camera.position);if(t>.8){scene.remove(ms);m.dispose();return false;}return true;}});}
 P.iframe=Math.max(P.iframe,.85);P.inv=Math.max(P.inv,.85);const dir=to.clone().sub(P.pos).normalize();P.pos.copy(to);player.position.copy(to);P.vel.copy(dir).multiplyScalar(26);P.atkT=0;P.atkDur=.35;P.combo=0;if(!P.onGround&&P.flyLock<=0)P.flying=true;burst(uChest(),COL.purple,50,12,.6,.8);sfx('rift');sfx('slash');uHit(uChest(),5.5,110000,P.weapon,{melee:true,heavy:true,quiet:false});swingTrail(C(1.8,.8,3.2),P.facing,0,6,1.2);}
function uSecondary(){if(CN.on||P.dead||MEM.inside)return;const w=P.weapon;if(w===1)return uGhostFreq();if(w===8)return uJump();if(UE.sec>0)return;
 if(w===9){UE.sec=7;uFreeze();}else if(w===10){UE.sec=2.4;uSeismic(10);}else if(w===11){UE.sec=4;uSeismic(11);uFreeze();}}
// ---------- ataques primários ----------
const U_ATK={
 8(){const {dir}=uAim();const c=uChest();uSlash(6.4,WEAP[8].dmg,8,WEAP[8].col,P.combo%2?-.15:.15);const end=c.clone().addScaledVector(dir,15);uHitSeg(c,end,1.1,38000,8);const m=new THREE.Mesh(beamGeo,addMat(C(1.4,.8,3.2),.8));m.position.copy(c);m.lookAt(end);scene.add(m);let t=0;addFx({update(dt){t+=dt;const k=t/.2;m.scale.set(.6*(1-k)+.01,.05,15*Math.min(1,k*3+.2));m.material.opacity=.8*(1-k);if(k>=1){scene.remove(m);m.material.dispose();return false;}return true;}});sfx('slash');},
 9(){const W=WEAP[9];uSlash(6,W.dmg,9,W.col,P.combo%2?.4:-.4);const go=(ek=1)=>{const dir=uAim().dir,o=uChest();const g=uGear(1.1,12,UM.gold);g.add(mesh(uExt(uCrescent(1.7,2.6,.2,.4,18),.04),UM.vio));g.userData.keep=1;scene.add(g);let t=0,tk=0,nt=.12;addFx({update(dt){t+=dt;tk-=dt;nt-=dt;const k=t/1.15;g.position.copy(k<.5?o:uChest()).addScaledVector(dir,Math.sin(Math.min(1,k)*Math.PI)*22);g.rotation.set(Math.PI/2,0,t*18);if(tk<=0){tk=.15;uHit(g.position,2.2,20000*ek,9);}if(nt<=0){nt=.24;uNeedles(g.position,3,13000*ek,9);}if(k>=1){scene.remove(g);g.traverse(q=>{if(q.geometry)q.geometry.dispose();});return false;}return true;}});};go();uRecord(ek=>{uSlash(6,W.dmg*ek,9,C(2.8,1.4,1.6),0);go(ek);},9);sfx('slash');if(BU.n&&UZ.t>0)uShatter();},
 10(){const W=WEAP[10];UE.ramp=Math.min(1,UE.ramp+.045);UE.rampT=1.6;UE.stock=Math.min(26,UE.stock+.5);P.atkCd=W.cd/(1+.6*UE.ramp);uSlash(5.4,W.dmg,10,W.col,P.combo%2?.3:-.3);const {dir}=uAim();const c=uChest().addScaledVector(dir,1);const n=UE.ramp>.55?2:1;for(let k=0;k<n;k++)uShot(c,dir.clone().applyAxisAngle(UP,(k-(n-1)/2)*.14),90,19000,10,k?C(1.8,.5,3):C(.5,1.1,3.2),dartGeo,n>1?8:2);if(P.combo===0)sfx('slash');},
 11(){const W=WEAP[11];UE.ramp=Math.min(1,UE.ramp+.04);UE.rampT=1.6;UE.stock=Math.min(26,UE.stock+.5);P.atkCd=W.cd/(1+.5*UE.ramp);if(UZ.t>0)uShatter();const go=(ek=1)=>{uSlash(7.4,W.dmg*ek,11,[C(2.6,2,.6),C(1.8,.6,3.2),C(2.6,.4,1.9)][P.combo],[.5,-.5,0][P.combo]);const c=uChest();uNeedles(c,3,13000*ek,11);const {dir}=uAim();for(const s of [-1,1])uShot(c,dir.clone().applyAxisAngle(UP,s*.2),88,15000*ek,11,s>0?C(.5,1.2,3.2):C(1.8,.5,3),dartGeo,9);};go();uRecord(go,11);sfx('slash');}};
{const at=attack;attack=function(){const w=P.weapon;if(w===1){uScythe();ambStrike();heraldStrike();return;}if(w<8)return at.apply(this,arguments);
 if(UB.on){P.atkCd=.06;return;}const f=fwdFlat();P.facing=Math.atan2(f.x,f.z);P.atkT=0;P.atkDur=.2;P.atkCd=WEAP[w].cd;P.combo=(P.combo+1)%3;U_ATK[w]();heraldStrike();};}

// ---------- KAELOR: reforja com Pity ----------
const U_PRE=[{n:'Trincada',d:.9,s:1,c:0},{n:'Embotada',d:.96,s:.95,c:0},{n:'Afiada',d:1.07,s:1,c:0},{n:'Veloz',d:1,s:1.1,c:0},{n:'Precisa',d:1.03,s:1,c:.08},{n:'Pesada',d:1.13,s:.94,c:0},{n:'Brutal',d:1.1,s:1,c:.05},{n:'Primordial',d:1.15,s:1.12,c:.12}];
const U_BEST=U_PRE.length-1;let U_RF={};try{U_RF=JSON.parse(LS.get('reforja')||'{}')||{};}catch(e){U_RF={};}
const uPre=w=>{const r=U_RF[w];return r&&U_PRE[r.p]||null;};
{const hb=hitBoss;hitBoss=function(B,base,at,o){const q=o&&uPre(o.w);if(q&&base>0){base*=q.d;if(q.c&&Math.random()<q.c){base*=1.5;if(at&&Math.random()<.5)dmgText(at.clone().add(v3(0,1,0)),'CRÍTICO','crit');}}return hb.call(this,B,base,at,o);};}
{const at=attack;attack=function(){const r=at.apply(this,arguments),q=uPre(P.weapon);if(q&&q.s!==1)P.atkCd/=q.s;return r;};}
const U_RCOST=90;
function uReforge(w){if(KAE.anim>0)return;const r=U_RF[w]||(U_RF[w]={p:-1,pity:0});if(!shardsSpend(U_RCOST)){ufSay('Sem Fragmentos Aúricos, sem fogo. Volte quando a bolsa pesar.');sfx('glitch');return;}
 r.pity++;let p=Math.random()<.07?U_BEST:Math.floor(Math.random()*U_BEST);if(r.pity>=6)p=U_BEST;r.p=p;if(p===U_BEST)r.pity=0;LS.set('reforja',JSON.stringify(U_RF));KAE.anim=1.5;KAE.hit=0;KAE.w=w;
 if(KAE.show){KAE.g.remove(KAE.show);}const c=WEAP[w].mesh.clone();c.visible=true;c.position.set(0,1.55,1.1);c.rotation.set(0,0,Math.PI/2);c.scale.setScalar(.8);KAE.g.add(c);KAE.show=c;
 setTimeout(()=>{const q=U_PRE[p];ufSay(p===U_BEST?'PRIMORDIAL. Isso aqui eu assino embaixo.':'"'+q.n+'". '+(q.d<1?'Às vezes o metal teima. Bata de novo.':'Aceitável. O metal ainda tem mais a dizer.'));ufRender();sfx(p===U_BEST?'stinger':'chime');},1500);ufRender();}

// ---------- VEXIS: fusões e o PROTOCOLO_OMEGA ----------
const U_CATS={tempo:{boss:1,name:'Catalisador Temporal'},grav:{boss:3,name:'Catalisador Aúrico-Gravitacional'},fenda:{boss:5,name:'Catalisador de Fenda'}};
const uCat=k=>LS.get('catalisador_'+k)==='1'||HER.idx>U_CATS[k].boss||HER.st==='ALL_CLEARED'||END.cycle>1;
const uEss=i=>LS.get('essencia_'+i)==='1'||HER.idx>i||HER.st==='ALL_CLEARED'||END.cycle>1;
{const hb=heraldBossDown;heraldBossDown=function(i){LS.set('essencia_'+i,'1');for(const k in U_CATS)if(U_CATS[k].boss===i&&LS.get('catalisador_'+k)!=='1'){LS.set('catalisador_'+k,'1');setTimeout(()=>toast(U_CATS[k].name.toUpperCase()+'<small>Leve a Vexis, a Tecelã de Esquemas</small>',3),6800);}hb(i);};}
const uOmega=()=>[0,1,2].every(i=>U_OWN(U_FUS[i].k))||[0,1,2,3,4,5].every(uEss);
function uFuseOk(F){if(F.k==='eter')return [0,1,2].every(i=>U_OWN(U_FUS[i].k));return uCat(F.cat)&&F.need.every(uEss);}
function uFuse(F){if(U_OWN(F.k)||!uFuseOk(F))return;LS.set('fusao_'+F.k,'1');uSlots();setWeapon(F.i,true);flash(.7,1);sfx('stinger');sfx('portal');shake=1;burst(VEX.g.position.clone().add(v3(0,2,0)),F.col,120,16,1,1.3);ringFx(VEX.g.position.clone().add(v3(0,2,0)),F.col,24,1,true);
 toast((F.k==='eter'?'ETERNIDADE FORJADA':F.name.toUpperCase())+'<small>Tecla ['+F.key+'] · botão direito ou [X] para o ataque secundário'+(F.k==='eter'?' · [Z] Salto de Horizonte · [H] Ascensão':'')+'</small>',4.5);ufSay(F.k==='eter'?'Erro de síntese... não. Não é erro. É o fim de todas as receitas.':'Tecido. Os dois fios agora lembram que eram um só.');ufRender();}

// ---------- painel compartilhado ----------
const UF={open:false,kind:'',tab:'fus'};
document.body.insertAdjacentHTML('beforeend','<div id="uforge" hidden><div class="shBox"><div class="shHead"><div class="shPort" id="ufPort"></div><div class="shWho"><b id="ufName"></b><span id="ufSub"></span><p id="ufSay"></p></div><div class="shBal"><i class="gem"></i><b id="ufBal">0</b></div></div><div class="shTabs" id="ufTabs"></div><div id="ufList"></div><div class="shFoot"><span><kbd>E</kbd> / <kbd>Esc</kbd> fechar</span></div></div></div>');
uDoc('#uforge{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,2,14,.55);pointer-events:auto;user-select:none}#uforge[hidden]{display:none}#ufList{display:grid;gap:8px}#uforge .shItem{grid-template-columns:34px 1fr auto}#uforge .shItem svg{width:32px;height:32px}#uforge .omega{border-color:#ef4444;color:#fecaca;animation:herJit .4s steps(2) infinite}#uforge .shTx em.ok{color:#86efac}#uforge .shTx em.no{color:#fca5a5}#ufPort.kae{background:radial-gradient(circle at 50% 40%,#3a1c08 0 30%,transparent 31%),linear-gradient(90deg,#14b8a6 0 22%,transparent 23%),radial-gradient(circle at 50% 80%,#f59e0b,#451a03 70%)}#ufPort.vex{border-color:#22d3ee;background:radial-gradient(circle at 42% 45%,#22d3ee 0 5%,transparent 6%),radial-gradient(circle at 58% 45%,#ec4899 0 5%,transparent 6%),radial-gradient(circle at 50% 44%,#05030c 0 28%,#1e1b4b 29% 44%,#05030c 45%)}');
function ufSay(t){$('ufSay').textContent=t;}
const ufIcon=i=>`<svg viewBox="0 0 40 40">${i<6?ICONS[i]:i===6?'<path d="M7 37 L29 9" stroke="#fbbf24" stroke-width="2.4"/><path d="M29 9 Q38 2 37 3 Q36 12 31 13 Z" fill="#fbbf24"/>':U_FUS[i-8].ic}</svg>`;
function ufRender(){if(!UF.open)return;$('ufBal').textContent=fmt(ECO.shards);let h='';
 if(UF.kind==='kae'){$('ufTabs').innerHTML='';const L=[0,1,2,3,4,5].concat(END.hasSpear?[6]:[],U_FUS.filter(F=>U_OWN(F.k)).map(F=>F.i)).filter(i=>!uGone(i));
  h=L.map(i=>{const r=U_RF[i],q=uPre(i);return `<div class="shItem" style="--ic:${WEAP[i].hex}">${ufIcon(i)}<div class="shTx"><b>${WEAP[i].name.split(' — ')[0]}${q?' · '+q.n:''}</b><small>${q?`Dano ${q.d>=1?'+':''}${Math.round((q.d-1)*100)}% · Velocidade ${q.s>=1?'+':''}${Math.round((q.s-1)*100)}% · Crítico +${Math.round(q.c*100)}%`:'Sem modificador'}</small><span class="pips">${[0,1,2,3,4,5].map(j=>`<u class="${r&&j<r.pity?'on':''}"></u>`).join('')}<em>garantia na 6ª</em></span></div><button data-rf="${i}" ${KAE.anim>0||ECO.shards<U_RCOST||r&&r.p===U_BEST?'disabled':''}>${r&&r.p===U_BEST?'MÁXIMO':'<i class="gem"></i>'+U_RCOST}</button></div>`;}).join('');}
 else{$('ufTabs').innerHTML=`<button data-t="fus" class="${UF.tab==='fus'?'on':''}">Síntese de Armas</button>`+(uOmega()?`<button data-t="om" class="omega ${UF.tab==='om'?'on':''}">[PROTOCOLO_OMEGA // ERRO DE SÍNTESE]</button>`:'');
  const L=UF.tab==='om'?[U_FUS[3]]:U_FUS.slice(0,3);h=L.map(F=>{const own=U_OWN(F.k),ok=uFuseOk(F);const parts=F.k==='eter'?U_FUS.slice(0,3).map(q=>[q.name,U_OWN(q.k)]):[...F.need.map(i=>[WEAP[i].name+' (vença '+GNAMES[i]+')',uEss(i)]),[F.catName+' ('+GNAMES[U_CATS[F.cat].boss]+')',uCat(F.cat)]];
   return `<div class="shItem" style="--ic:${F.hex}"><svg viewBox="0 0 40 40">${F.ic}</svg><div class="shTx"><b>${F.name}</b><small>${F.desc}</small>${parts.map(p=>`<em class="${p[1]?'ok':'no'}">${p[1]?'✔':'✖'} ${p[0]}</em>`).join('')}</div><button data-fu="${F.i-8}" ${own||!ok?'disabled':''}>${own?'OBTIDA · ['+F.key+']':'FUNDIR'}</button></div>`;}).join('');}
 $('ufList').innerHTML=h;}
function ufOpen(kind){UF.open=true;UF.kind=kind;UF.tab='fus';memClose();mouseL=mouseR=false;for(const k in keys)keys[k]=false;$('uforge').hidden=false;const K=kind==='kae';$('ufPort').className='shPort '+kind;$('ufName').textContent=K?'KAELOR':'VEXIS';$('ufSub').textContent=K?'O FERREIRO DAS CINZAS AÚRICAS · REFORJA':'A TECELÃ DE ESQUEMAS · FUSÃO';
 ufSay(K?'Três batidas. É tudo que eu preciso para mudar o destino de uma lâmina.':uOmega()?'Há um arquivo que não deveria existir na minha mesa. Quer ver?':'Traga os fios. Eu teço o resto.');ufRender();sfx('chime');if(locked)document.exitPointerLock();}
function ufClose(){if(!UF.open)return;UF.open=false;$('uforge').hidden=true;sfx('tick');if(started&&lockSupported&&!lockFailed&&!locked){SHOP.relockT=performance.now();try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(e){}}}
{const sp=setPaused;setPaused=function(v){if(v&&UF.open)return;sp(v);};}
$('uforge').addEventListener('click',e=>{if(e.target.id==='uforge'){ufClose();return;}const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.rf)uReforge(+b.dataset.rf);else if(b.dataset.fu)uFuse(U_FUS[+b.dataset.fu]);else if(b.dataset.t){UF.tab=b.dataset.t;ufRender();sfx(b.dataset.t==='om'?'glitch':'tick');}});
addEventListener('keydown',e=>{if(!UF.open)return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat&&(e.code==='KeyE'||e.code==='Escape'))ufClose();},true);

// ---------- os dois NPCs ----------
const KAE={g:null,pos:v3(-62,PLAT_Y+.35,56),anim:0,hit:0,arm:null,show:null},VEX={g:null,pos:v3(62,PLAT_Y+.35,56),arms:[]};
(function(){const M=(c,e,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,emissive:e||0,metalness:.5,roughness:.55,flatShading:true},o||{}));
 const g=new THREE.Group();KAE.g=g;scene.add(g);g.position.copy(KAE.pos);g.rotation.y=Math.atan2(-KAE.pos.x,-KAE.pos.z);
 const skin=M(0x6b3f22),leath=M(0x3b2314),goldS=M(0xc08a2a,0x3a2400,{metalness:.9,roughness:.35}),turq=M(0x14b8a6,0x0f766e,{emissiveIntensity:1.4,metalness:.8});
 g.add(mesh(new THREE.CylinderGeometry(.62,.5,1.1,8),skin,0,1.75,0),mesh(new THREE.CylinderGeometry(.5,.62,.9,8),leath,0,.95,0));for(const s of [-1,1])g.add(mesh(new THREE.CylinderGeometry(.22,.24,.9,7),leath,s*.28,.45,0));
 for(let r=0;r<5;r++)for(let k=0;k<5;k++){const sc=mesh(new THREE.OctahedronGeometry(.13,0),goldS,-.36+k*.18+(r%2)*.09,.75+r*.24,.55-.02*r);sc.scale.set(1,1.2,.4);g.add(sc);}
 const hd=mesh(new THREE.DodecahedronGeometry(.36,0),skin,0,2.65,.04);g.add(hd);g.add(mesh(new THREE.ConeGeometry(.28,.5,6),M(0x8a8a8a),0,2.35,.2));g.children[g.children.length-1].rotation.x=Math.PI;for(const s of [-1,1])g.add(mesh(new THREE.SphereGeometry(.05,6,5),new THREE.MeshBasicMaterial({color:C(2.8,1.8,.4)}),s*.13,2.7,.34));
 const L=new THREE.Group();L.position.set(.72,2.1,0);L.add(mesh(new THREE.CylinderGeometry(.17,.15,.95,7),skin,0,-.45,.1));g.add(L);
 const A=new THREE.Group();A.position.set(-.75,2.15,0);g.add(A);A.add(mesh(new THREE.IcosahedronGeometry(.3,0),goldS),mesh(new THREE.CylinderGeometry(.16,.2,.75,7),goldS,0,-.45,0));const fo=new THREE.Group();fo.position.y=-.85;A.add(fo);fo.add(mesh(new THREE.SphereGeometry(.17,10,8),turq),mesh(new THREE.CylinderGeometry(.14,.18,.7,7),goldS,0,-.35,0),meshR(new THREE.TorusGeometry(.2,.035,6,16),turq,0,-.3,0,Math.PI/2));
 const hm=new THREE.Group();hm.position.set(0,-.75,0);fo.add(hm);hm.add(meshR(new THREE.CylinderGeometry(.05,.05,1.2,6),leath,0,0,.35,Math.PI/2));hm.add(mesh(new THREE.BoxGeometry(.4,.62,.4),new THREE.MeshStandardMaterial({color:0x7c2d12,emissive:0xff5a1f,emissiveIntensity:1.6}),0,0,.95));KAE.arm=A;KAE.fo=fo;KAE.hammer=hm;
 const an=new THREE.Group();an.position.set(0,.95,1.2);g.add(an);const iron=M(0x1c1917,0x1a0c02,{metalness:.95,roughness:.35});an.add(mesh(new THREE.BoxGeometry(1.5,.35,.65),iron),mesh(new THREE.ConeGeometry(.3,.8,6),iron,1.05,0,0),mesh(new THREE.CylinderGeometry(.2,.42,.5,6),iron,0,-.4,0));an.children[1].rotation.z=-Math.PI/2;const gl=glowSprite(C(2.4,1.2,.3),2);gl.position.y=-.7;an.add(gl);KAE.anvil=an;
 const li=new THREE.PointLight(0xff8a3d,1.6,14,2);li.position.set(0,2.2,1.4);g.add(li);KAE.l=li;
 // Vexis
 const v=new THREE.Group();VEX.g=v;scene.add(v);v.position.copy(VEX.pos);v.rotation.y=Math.atan2(-VEX.pos.x,-VEX.pos.z);
 const rb=M(0x0b0a18,0x05040c,{side:THREE.DoubleSide});v.add(new THREE.Mesh(new THREE.LatheGeometry([[.75,0],[.55,.7],[.36,1.5],[.45,1.95],[.2,2.2]].map(q=>new THREE.Vector2(q[0],q[1])),10),rb));
 const hood=mesh(new THREE.SphereGeometry(.36,10,8,Math.PI/2+.6,Math.PI*2-1.2,0,2.4),rb,0,2.45,0);hood.scale.set(1,1.2,1.15);v.add(hood,mesh(new THREE.SphereGeometry(.28,10,8),new THREE.MeshBasicMaterial({color:0x020106}),0,2.44,0));
 const cy=new THREE.MeshBasicMaterial({color:C(.3,2.4,2.8)}),pk=new THREE.MeshBasicMaterial({color:C(2.8,.4,1.8)});for(const s of [-1,1])v.add(mesh(new THREE.BoxGeometry(.09,.03,.03),s>0?cy:pk,s*.1,2.46,.28));
 for(let k=0;k<9;k++){const a=k/9*6.283,ln=mesh(new THREE.BoxGeometry(.018,rnd(.5,1.1),.018),k%2?cy:pk,Math.sin(a)*.5,rnd(.6,1.4),Math.cos(a)*.5);ln.rotation.set(Math.cos(a)*.22,0,-Math.sin(a)*.22);v.add(ln);}
 for(let k=0;k<4;k++){const s=k%2?1:-1,u=k<2?1:0;const p=new THREE.Group();p.position.set(s*.45,1.9+u*.35,-.35);v.add(p);p.add(mesh(new THREE.SphereGeometry(.08,8,6),k%2?cy:pk));const a1=mesh(new THREE.BoxGeometry(.07,.07,.8),M(0x334155,0,{metalness:.95}),0,0,.4);p.add(a1);const e=new THREE.Group();e.position.z=.8;p.add(e);e.add(mesh(new THREE.BoxGeometry(.06,.06,.7),M(0x475569,0,{metalness:.95}),0,0,.35),mesh(new THREE.ConeGeometry(.07,.25,5),k%2?cy:pk,0,0,.78));VEX.arms.push({p,e,s,u});}
 const tb=mesh(new THREE.CylinderGeometry(1.2,.9,.16,8),M(0x0f172a,0x0b1a2a,{metalness:.9}),0,.95,1.4);v.add(tb,mesh(new THREE.CylinderGeometry(.15,.4,.9,6),M(0x0f172a),0,.45,1.4));const holo=new THREE.Mesh(new THREE.IcosahedronGeometry(.45,1),new THREE.MeshBasicMaterial({color:C(.4,2,2.6),wireframe:true,transparent:true,opacity:.6}));holo.position.set(0,1.75,1.4);v.add(holo);VEX.holo=holo;const cone=new THREE.Mesh(new THREE.CylinderGeometry(.9,.2,.7,16,1,true),addMat(C(.4,1.6,2.4),.12));cone.position.set(0,1.35,1.4);v.add(cone);const l2=new THREE.PointLight(0x22d3ee,1.3,12,2);l2.position.set(0,2.2,1.4);v.add(l2);
 for(const [gg,name,c] of [[g,'KAELOR','#fbbf24'],[v,'VEXIS','#67e8f9']]){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:uTextTex(name,c),transparent:true,depthWrite:false}));sp.scale.set(2.4,.6,1);sp.position.y=3.6;gg.add(sp);enableShadows(gg);}})();
U_TICKS.push(function uNpc(dt){const show=!isBossFightActive()&&!voidMode&&!MEM.inside&&!END.phase&&!(window.XA&&XA.on);KAE.g.visible=VEX.g.visible=show;if(!show){if(UF.open)ufClose();return;}const t=clock.elapsedTime;
 KAE.anvil.position.y=.95+Math.sin(t*1.6)*.06;KAE.l.intensity=1.4+Math.random()*.4;
 if(KAE.anim>0){KAE.anim-=dt;const q=(1.5-KAE.anim)/.5,n=Math.floor(q),f=q-n;KAE.arm.rotation.x=f<.6?lerp(-.4,-2.4,f/.6):lerp(-2.4,-.55,(f-.6)/.4);KAE.fo.rotation.x=-.7;if(n>=KAE.hit&&f>.93||n>KAE.hit){KAE.hit=n+1;const w=KAE.g.localToWorld(v3(0,1.5,1.1));burst(w,COL.gold,30,9,.5,.6,8);burst(w,C(3,.9,.2),14,7,.4,.5,8);sfx('parry');shake=Math.max(shake,.15);}if(KAE.anim<=0){if(KAE.show){KAE.g.remove(KAE.show);KAE.show=null;}ufRender();}else if(KAE.show)KAE.show.rotation.y+=dt*2;}
 else{KAE.arm.rotation.x=lerp(KAE.arm.rotation.x,-.5+Math.sin(t*1.2)*.08,Math.min(1,dt*4));KAE.fo.rotation.x=-.9;}
 VEX.holo.rotation.y+=dt*.8;VEX.holo.rotation.x+=dt*.3;VEX.arms.forEach((a,i)=>{a.p.rotation.set(-.2+Math.sin(t*1.3+i)*.2-(a.u?.3:0),a.s*(-.15+Math.sin(t*.9+i*2)*.15),0);a.e.rotation.set(.8+Math.sin(t*1.7+i)*.25,a.s*-.5,0);});
 if(UF.open){P.inv=Math.max(P.inv,.2);for(const k in keys)keys[k]=false;const q=UF.kind==='kae'?KAE.pos:VEX.pos;if(CN.on||P.dead||P.pos.distanceTo(q)>9)ufClose();}});
{const hn=heraldNear;heraldNear=function(){const r=hn();if(r)return r;if(isBossFightActive()||voidMode||END.phase)return null;for(const [q,id,l] of [[KAE.pos,'kae','Reforjar com Kaelor'],[VEX.pos,'vex','Fundir armas com Vexis']])if(Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<4.6&&Math.abs(P.pos.y-q.y)<3.5)return {uf:id,label:l};return null;};}
{const mi=memInteract;memInteract=function(){if(UF.open){ufClose();return;}const n=MEM.near;if(!MEM.dlg&&!MEM.busy&&n&&n.uf)return ufOpen(n.uf);return mi();};}
$('hint').insertAdjacentHTML('beforeend','<br><b>8 9 0 B</b> fusões · <b>X</b>/dir. secundário · <b>Z</b> salto · <b>H</b> ascensão');
