// =====================================================================
//  ATUALIZAÇÃO · 13 — modelos 3D: Eternidade, Perfuradora do Horizonte, Exo-lança Prismática e a armadura da Ascensão
// =====================================================================
Object.assign(XW_DEF,{
 tesla:{v:'EXOLANCA_MODEL',grip:[-.35,-.15],tip:[.99,.49],base:[.56,.29],scale:1.33,rotY:Math.PI/2,ei:1.8},
 perf:{v:'PERF_MODEL',grip:[-.4,-.14],tip:[.98,.44],base:[.51,.22],scale:1.55,rotY:Math.PI/2,ei:1.8},
 eter:{v:'ETERNITY_MODEL',grip:[-.5,-.108],tip:[.36,.34],base:[.45,.1],scale:1.3,rotY:0,ei:2.0}});
// troca o modelo de uma arma que já tinha outro aplicado (remove a malha e os marcadores antigos)
function w13Apply(g,key){if(!g||!window[XW_DEF[key].v])return;const u=g.userData;if(u.xw===key)return;
 if(u.xw){[u.model,u.tipM,u.baseM].forEach(o=>{if(o&&o.parent)o.parent.remove(o);});u.xw=null;u.tipM=u.baseM=u.model=null;}
 applyXModel(g,key);u.mk=null;}
if(window.MeshoptDecoder)MeshoptDecoder.ready.then(()=>{w13Apply(weaponMeshes[1],'tesla');w13Apply(WEAP[8]&&WEAP[8].mesh,'perf');w13Apply(WEAP[11]&&WEAP[11].mesh,'eter');}).catch(e=>console.warn('armas 13:',e));

// ---------- armadura da Ascensão: malha com skinning em ossos-espelho que copiam a pose do cavaleiro ----------
const A13={host:null,G:null,rest:null,root:null,on:false};
function a13Build(){const M=window.ASC_ARMOR_MODEL;if(!M||A13.host)return;const S=2.3/(2*M.hs[1]),host=new THREE.Group();host.position.y=M.hs[1]*S;body.add(host);
 const N=['torso','head','uarmL','farmL','uarmR','farmR','thighL','shinL','thighR','shinR'],PAR={head:'torso',uarmL:'torso',farmL:'uarmL',uarmR:'torso',farmR:'uarmR',thighL:'torso',shinL:'thighL',thighR:'torso',shinR:'thighR'},G={};N.forEach(n=>G[n]=new THREE.Group());
 host.add(G.torso);N.slice(1).forEach(n=>G[PAR[n]].add(G[n]));const pb={};N.forEach(n=>pb[n]=n);
 const mat=mpMaterial(M,{emissiveIntensity:1.3,metalness:.45,flatShading:false,side:THREE.DoubleSide,envMapIntensity:1.2});
 const root=new V3(-M.ct[0]*S,(-.05-M.ct[1])*S,-M.ct[2]*S);
 const R=mpRig(M,{S,host,bones:N.map(n=>({name:n,g:G[n],parent:PAR[n]||null})),partBone:pb,R:.14,mat,rootAt:root});if(typeof m12Smooth==='function')m12Smooth(R.mesh.geometry);
 host.visible=false;A13.host=host;A13.G=G;A13.root=root.clone();A13.rest=torso.position.clone();A13.mat=mat;
 // as peças procedurais da Ascensão saem; ficam só os anéis dourados
 ASC.g.children.forEach(c=>{if(!ASC.rings.includes(c))c.visible=false;});}
const a13q=new THREE.Quaternion();
function a13Pose(){const G=A13.G;G.torso.quaternion.copy(torso.quaternion);G.torso.position.copy(A13.root).add(tmpA.copy(torso.position).sub(A13.rest));G.head.quaternion.copy(head.quaternion);
 G.uarmL.quaternion.copy(arms[0].sh.quaternion);G.farmL.quaternion.copy(arms[0].el.quaternion);G.uarmR.quaternion.copy(arms[1].sh.quaternion);G.farmR.quaternion.copy(arms[1].el.quaternion);
 a13q.copy(torso.quaternion).invert();G.thighL.quaternion.copy(a13q).multiply(legs[1].hip.quaternion);G.shinL.quaternion.copy(legs[1].knee.quaternion);G.thighR.quaternion.copy(a13q).multiply(legs[0].hip.quaternion);G.shinR.quaternion.copy(legs[0].knee.quaternion);}
function a13Tick(){if(!A13.host)return;const on=ASC.g.visible&&player.visible!==false;A13.host.visible=on;const sm=body.children.find(o=>o.name==='knight_body');if(sm)sm.visible=!on;if(on){a13Pose();A13.mat.emissiveIntensity=1.2+.35*Math.sin(clock.elapsedTime*3);}}
if(window.MeshoptDecoder)MeshoptDecoder.ready.then(a13Build).catch(e=>console.warn('armadura:',e));
U_TICKS.push(a13Tick);
// o quadro da cutscene da Ascensão também precisa da pose (U_TICKS não roda durante cinemáticas)
{const rv=renderViews;renderViews=function(){a13Tick();return rv.apply(this,arguments);};}