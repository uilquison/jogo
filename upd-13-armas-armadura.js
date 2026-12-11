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
// armadura da Ascensão: o corte original deixou botas, ombreiras, casaco e metade de braços/pernas no tronco,
// e as juntas eram calculadas por essa costura errada (pivôs na superfície → animação torta).
// Aqui a malha é re-segmentada pela geometria: cápsulas por osso, botas e casaco como ilhas próprias,
// juntas no meio dos membros e vértices de partes diferentes só se fundem perto de uma junta de verdade.
function a13Rig(M,S,host,G,root,mat){const V=THREE.Vector3,N=['torso','head','uarmL','farmL','uarmR','farmR','thighL','shinL','thighR','shinR'],BI={},NB=10,tv=new V();N.forEach((n,i)=>BI[n]=i);
 const PAR={head:'torso',uarmL:'torso',farmL:'uarmL',uarmR:'torso',farmR:'uarmR',thighL:'torso',shinL:'thighL',thighR:'torso',shinR:'thighR'};
 const parts=M.parts.filter(p=>BI[p.name]!==undefined),dec=parts.map(p=>mpDecode(M,p,S));let NV=0,NI=0;parts.forEach(p=>{NV+=p.n;NI+=p.ni;});
 const pos=new Float32Array(NV*3),uv=new Float32Array(NV*2),own=new Uint8Array(NV),idx=new Uint32Array(NI),BX={};let vo=0,io=0;
 parts.forEach((p,k)=>{const g=dec[k],pa=g.attributes.position.array,ia=g.index.array,bx=new THREE.Box3();pos.set(pa,vo*3);uv.set(g.attributes.uv.array,vo*2);own.fill(BI[p.name],vo,vo+p.n);
  for(let i=0;i<p.n;i++)bx.expandByPoint(tv.set(pa[i*3],pa[i*3+1],pa[i*3+2]));BX[p.name]=bx;for(let i=0;i<p.ni;i++)idx[io+i]=ia[i]+vo;vo+=p.n;io+=p.ni;});
 const PK=v=>Math.round(pos[v*3]*1e4)+','+Math.round(pos[v*3+1]*1e4)+','+Math.round(pos[v*3+2]*1e4);
 // 1) ilhas só do tronco → casaco (saia) e botas
 const tm=new Map(),tn=new Int32Array(NV).fill(-1);for(let v=0;v<NV;v++)if(own[v]===0){const k=PK(v);let n=tm.get(k);if(n===undefined){n=tm.size;tm.set(k,n);}tn[v]=n;}
 const tp=new Int32Array(tm.size).map((_,i)=>i),tf=x=>{while(tp[x]!==x){tp[x]=tp[tp[x]];x=tp[x];}return x;};
 for(let i=0;i<NI;i+=3){if(own[idx[i]]!==0)continue;const a=tf(tn[idx[i]]),b=tf(tn[idx[i+1]]),c=tf(tn[idx[i+2]]);tp[b]=a;tp[tf(c)]=a;}
 const ts=new Map();for(let v=0;v<NV;v++)if(tn[v]>=0){const r=tf(tn[v]);let s=ts.get(r);if(!s){s={r,k:0,mx:-1e9,mn:1e9,c:new V()};ts.set(r,s);}s.k++;s.mx=Math.max(s.mx,pos[v*3+1]);s.mn=Math.min(s.mn,pos[v*3+1]);s.c.x+=pos[v*3];s.c.y+=pos[v*3+1];s.c.z+=pos[v*3+2];}
 let skirt=null;const boot={};
 for(const s of ts.values()){s.c.divideScalar(s.k);if(s.k<50)continue;
  if(s.mx<BX.shinL.max.y-.05*S){const sd=s.c.x>0?'L':'R';if(!boot[sd]||boot[sd].k<s.k)boot[sd]=s;}
  else if(s.k>1000&&s.mx<BX.thighL.max.y+.06*S&&s.mn>BX.shinL.min.y-.2*S&&(!skirt||s.k>skirt.k))skirt=s;}
 const grp=new Int8Array(NV);   // 0 normal · 1 casaco · 2 bota L · 3 bota R
 for(let v=0;v<NV;v++)if(tn[v]>=0){const r=tf(tn[v]);grp[v]=skirt&&r===skirt.r?1:boot.L&&r===boot.L.r?2:boot.R&&r===boot.R.r?3:0;}
 // 2) juntas no meio dos membros
 const cen=n=>BX[n].getCenter(new V()),J={torso:root.clone()},END={};J.head=new V(0,BX.head.min.y+.03*S,cen('head').z);
 for(const s of ['L','R']){const u=cen('uarm'+s),f=cen('farm'+s),t=cen('thigh'+s),h=cen('shin'+s),bt=boot[s]?boot[s].c:h.clone().setY(BX['shin'+s].min.y);
  J['uarm'+s]=new V(u.x,BX['uarm'+s].max.y-.1*S,u.z);J['farm'+s]=new V((u.x+f.x)/2,(BX['uarm'+s].min.y+BX['farm'+s].max.y)/2,(u.z+f.z)/2);END['farm'+s]=new V(f.x,BX['farm'+s].min.y-.12*S,f.z+.03*S);
  J['thigh'+s]=new V(t.x,BX['thigh'+s].max.y-.03*S,t.z);J['shin'+s]=new V((t.x+bt.x)/2,(BX['thigh'+s].min.y+BX['shin'+s].max.y)/2,(t.z+h.z)/2);
  END['shin'+s]=new V(bt.x,(boot[s]?boot[s].mn:BX['shin'+s].min.y)+.1*S,h.z);END['uarm'+s]=J['farm'+s];END['thigh'+s]=J['shin'+s];}
 END.torso=new V(J.torso.x,J.head.y-.06*S,J.torso.z);END.head=new V(J.head.x,BX.head.max.y,J.head.z);
 const JP=N.slice(1).map(n=>J[n]),near=(v,R)=>{const R2=R*R;for(const j of JP){const dx=pos[v*3]-j.x,dy=pos[v*3+1]-j.y,dz=pos[v*3+2]-j.z;if(dx*dx+dy*dy+dz*dz<R2)return true;}return false;};
 // 3) nós por posição: partes diferentes só se fundem perto de uma junta; o casaco nunca se funde
 const km=new Map(),node=new Int32Array(NV);
 for(let v=0;v<NV;v++){const k=PK(v)+(grp[v]===1?'|s':near(v,.16*S)?'':'|'+own[v]);let n=km.get(k);if(n===undefined){n=km.size;km.set(k,n);}node[v]=n;}
 const NN=km.size,np=new Float32Array(NN*3),nOwn=new Uint8Array(NN).fill(255),nG=new Int8Array(NN);
 for(let v=0;v<NV;v++){const n=node[v];np.set(pos.subarray(v*3,v*3+3),n*3);if(nOwn[n]===255||own[v]!==0)nOwn[n]=own[v];if(grp[v])nG[n]=grp[v];}
 const adj=Array.from({length:NN},()=>[]);for(let i=0;i<NI;i+=3)for(let k=0;k<3;k++){const a=node[idx[i+k]],c=node[idx[i+(k+1)%3]];if(a!==c){adj[a].push(c);adj[c].push(a);}}
 // 4) dono de cada nó
 const CAP=N.map(n=>({a:n==='torso'?new V(J.torso.x,J.thighL.y,J.torso.z):J[n],b:END[n],r:(n==='torso'?.2:n==='head'?.1:n[0]==='u'||n[0]==='f'?.07:n[0]==='t'?.09:.08)*S}));
 const ab=new V(),ap=new V(),eff=(b,x,y,z)=>{const C=CAP[b];ab.subVectors(C.b,C.a);ap.set(x-C.a.x,y-C.a.y,z-C.a.z);const t=Math.max(0,Math.min(1,ap.dot(ab)/Math.max(1e-9,ab.lengthSq())));return ap.addScaledVector(ab,-t).length()-C.r;};
 const best=(L,x,y,z)=>{let b=L[0],d=1e9;for(const k of L){const e=eff(k,x,y,z);if(e<d){d=e;b=k;}}return [b,d];};
 const ARM=[2,3,4,5],LEG=[6,7,8,9],T=BI,yLow=J.thighL.y+.05*S;let WT=new Float32Array(NN*NB);const HB=new Int8Array(NN).fill(-1);
 for(let n=0;n<NN;n++){const x=np[n*3],y=np[n*3+1],z=np[n*3+2],o=nOwn[n],q=n*NB,gr=nG[n];let b;
  if(gr===2||gr===3)b=gr===2?T.shinL:T.shinR;
  else if(gr===1){const th=x>0?T.thighL:T.thighR,bl=.35*Math.max(0,Math.min(1,1-eff(th,x,y,z)/(.3*S)))*Math.max(0,Math.min(1,(yLow-y)/(.3*S)));WT[q]=1-bl;WT[q+th]=bl;continue;}
  else if(o===T.head)b=T.head;
  else if(o===0){if(y<yLow){const [lb,ld]=best(LEG,x,y,z),[hb,hd]=best(ARM,x,y,z);b=hd<.04*S&&hd<ld?hb:ld<.04*S?lb:0;}else{const [hb,hd]=best(ARM,x,y,z);b=hd<eff(0,x,y,z)?hb:0;}}
  else if(o>=2&&o<=5)b=best(o<=3?[2,3]:[4,5],x,y,z)[0];
  else b=best(o<=7?[6,7]:[8,9],x,y,z)[0];
  WT[q+b]=1;HB[n]=b;}
 // 4b) limpeza por maioria: vértices soltos seguem o osso dos vizinhos (sem espinhos entre tronco e braço)
 for(let it=0;it<6;it++){let ch=0;const nb=HB.slice();for(let n=0;n<NN;n++){if(HB[n]<0||nG[n]||nOwn[n]===T.head)continue;const a=adj[n];if(a.length<2)continue;const cnt=new Uint16Array(NB);let m=0,mb=HB[n];
  for(const k of a){const b=HB[k];if(b<0)continue;cnt[b]++;if(cnt[b]>m){m=cnt[b];mb=b;}}if(mb!==HB[n]&&m>=a.length*.6&&mb!==T.head){nb[n]=mb;ch++;}}
  for(let n=0;n<NN;n++)if(nb[n]!==HB[n]){WT.fill(0,n*NB,n*NB+NB);WT[n*NB+nb[n]]=1;}HB.set(nb);if(!ch)break;}
 // 5) difusão dos pesos perto das juntas (a pele estica em vez de abrir)
 const R2=(.13*S)**2,act=[];for(let n=0;n<NN;n++){if(nG[n]===1)continue;for(const j of JP){const dx=np[n*3]-j.x,dy=np[n*3+1]-j.y,dz=np[n*3+2]-j.z;if(dx*dx+dy*dy+dz*dz<R2){act.push(n);break;}}}
 let W2=new Float32Array(WT);for(let it=0;it<24;it++){for(const n of act){const a=adj[n],q=n*NB;for(let b=0;b<NB;b++){let s=WT[q+b]*2;for(const m of a)s+=WT[m*NB+b];W2[q+b]=s/(a.length+2);}}const t=WT;WT=W2;W2=t;W2.set(WT);}
 const si=new Uint16Array(NV*4),sw=new Float32Array(NV*4),dom=new Uint8Array(NV);
 for(let v=0;v<NV;v++){const q=node[v]*NB,top=[];for(let b=0;b<NB;b++)if(WT[q+b]>.02)top.push(b);top.sort((a,c)=>WT[q+c]-WT[q+a]);top.length=Math.min(4,top.length);dom[v]=top[0];
  let s=0;for(const b of top)s+=WT[q+b];top.forEach((b,k)=>{si[v*4+k]=b;sw[v*4+k]=WT[q+b]/s;});}
 // 6) triângulos que ligam dois ossos longe da junta que os une (ex.: antebraço colado no flanco) viram membranas esticadas → saem
 const jointOf=(a,b)=>{if(a>b){const t=a;a=b;b=t;}const na=N[a],nb=N[b];return PAR[nb]===na?J[nb]:null;},JR=.18*S,ce=new V();let keep=0;const idx2=new Uint32Array(NI);
 for(let i=0;i<NI;i+=3){const A=idx[i],B=idx[i+1],C=idx[i+2],da=dom[A],db=dom[B],dc=dom[C];let ok=true;
  if(da!==db||db!==dc||da!==dc){ce.set((pos[A*3]+pos[B*3]+pos[C*3])/3,(pos[A*3+1]+pos[B*3+1]+pos[C*3+1])/3,(pos[A*3+2]+pos[B*3+2]+pos[C*3+2])/3);
   for(const [p,q] of [[da,db],[db,dc],[da,dc]]){if(p===q)continue;const j=jointOf(p,q);if(!j||j.distanceTo(ce)>JR){ok=false;break;}}}
  if(ok){idx2[keep++]=A;idx2[keep++]=B;idx2[keep++]=C;}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(new THREE.BufferAttribute(idx2.slice(0,keep),1));g.computeVertexNormals();
 const GB=N.map(n=>G[n]);N.forEach(n=>{G[n].position.copy(J[n]);if(PAR[n])G[n].position.sub(J[PAR[n]]);});
 mat.skinning=true;const saved=GB.map(x=>x.quaternion.clone());GB.forEach(x=>x.quaternion.identity());host.updateMatrixWorld(true);
 const sm=new THREE.SkinnedMesh(g,mat);sm.frustumCulled=false;sm.castShadow=true;host.add(sm);sm.updateMatrixWorld(true);sm.bind(new THREE.Skeleton(GB));GB.forEach((x,i)=>x.quaternion.copy(saved[i]));
 return {mesh:sm,J,dom};}

const A13={host:null,G:null,rest:null,root:null,on:false};
function a13Build(){const M=window.ASC_ARMOR_MODEL;if(!M||A13.host)return;const S=2.3/(2*M.hs[1]),host=new THREE.Group();host.position.y=M.hs[1]*S;body.add(host);
 const N=['torso','head','uarmL','farmL','uarmR','farmR','thighL','shinL','thighR','shinR'],PAR={head:'torso',uarmL:'torso',farmL:'uarmL',uarmR:'torso',farmR:'uarmR',thighL:'torso',shinL:'thighL',thighR:'torso',shinR:'thighR'},G={};N.forEach(n=>G[n]=new THREE.Group());
 host.add(G.torso);N.slice(1).forEach(n=>G[PAR[n]].add(G[n]));const pb={};N.forEach(n=>pb[n]=n);
 const mat=mpMaterial(M,{emissiveIntensity:1.3,metalness:.45,flatShading:false,side:THREE.DoubleSide,envMapIntensity:1.2});
 const root=new V3(-M.ct[0]*S,(-.05-M.ct[1])*S,-M.ct[2]*S);
 const R=a13Rig(M,S,host,G,root,mat);if(typeof m12Smooth==='function')m12Smooth(R.mesh.geometry);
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
// carrega as atualizações 14 (ilhas), 15 (arena) e 16 (morte do Devorador) sem precisar reescrever o HTML grande no share
['upd-14-ilhas.js','upd-15-arena.js','upd-16-devorador-morte.js','upd-17-ui-cutscenes.js','upd-17-null-pesadelo.js','upd-18-devorador-rework.js','kaelor-model.js','vexis-model.js','upd-19-npcs-forja.js','upd-20-chefes-furia.js','upd-21-firmamento.js','upd-22-mundo-shimmer.js','upd-23-fx-pose.js','upd-24-fusoes-cine.js','ceif-model.js','diap-model.js','apeiron-model.js','arauto-model.js','upd-25-modelos-visuais.js','upd-26-prologo.js','upd-27-ajustes.js','upd-28-barras-chefes.js','upd-29-ui-entradas.js','upd-30-musicas-arena.js','upd-31-xeroc-anim.js','pet-vaelis-model.js','pet-xm99-model.js','pet-xeroc-model.js','pet-null-model.js','pet-aethelis-model.js','pet-aethelgard-model.js','upd-32-trofeus-pets.js','omega-model.js','upd-33-singularidade.js','upd-34-rios-shimmer.js','upd-35-aethelgard.js','upd-36-vortice-bordas.js','upd-37-colinas-pedras-desfusao.js','upd-38-hud-null-corrida.js','upd-39-texturas.js','upd-40-retratos-escriba.js','upd-41-shimmer-fluido.js','upd-42-ambiente-arena.js','upd-43-pets-agua-arena.js','upd-44-titulo.js','upd-45-hud-fumaca-pausa.js','upd-46-sons-chefes.js','vaelen-model.js','upd-47-vaelen.js','upd-48-prologo-v2.js'].forEach(f=>{const s=document.createElement('script');s.src=f;s.async=false;document.body.appendChild(s);});
