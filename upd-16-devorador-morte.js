'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 16 — MORTE DO DEVORADOR DO MULTIVERSO: ruptura multiversal
//  F1 (0–0,8 s) instabilidade dimensional · F2 (0,8–3 s) colapso em cadeia cauda→cabeça com fendas
//  F3 (3–4,2 s) singularidade da cabeça, onda de choque tricolor e pilar de energia; espólio cai no ponto da explosão.
//  Segurança: bossDeath já zera projéteis/efeitos e desliga o dano no quadro 0 (B.dying / B.active=false).
// =====================================================================
{
const dvColGeo=new THREE.CylinderGeometry(1,1,1,6,1,true);
// fenda espacial: linha fina brilhante entre dois pontos que se fecha em 0,5 s
function dvRift(a,b){const d=new V3().subVectors(a,b),L=Math.max(.6,d.length()*1.8);if(d.lengthSq()<1e-6)d.set(0,1,0);d.normalize();
 const m=new THREE.Mesh(dvColGeo,new THREE.MeshBasicMaterial({color:Math.random()<.5?C(1.2,2.6,3.2):C(2.4,.9,3.2),transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));
 m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(UP,d);m.scale.set(.16,L,.16);scene.add(m);let t=0;
 addFx({update(dt){t+=dt;const k=Math.min(1,t/.5);m.scale.set(.16*(1-k),L*(1-easeI(k)),.16*(1-k));m.material.opacity=.95*(1-k*k);
  if(k>=1){scene.remove(m);m.material.dispose();return false;}return true;}});}

let DV_LOOT=null;   // {p, t}: ponto da explosão da cabeça, usado pelo próximo espólio do guardião
{const ds=dropSpawn;dropSpawn=function(pos,total,n){if(DV_LOOT&&performance.now()-DV_LOOT.t<20000){const p=DV_LOOT.p;pos=v3(clamp(p.x,-60,60),PLAT_Y+9,clamp(p.z,-60,60));DV_LOOT=null;}return ds(pos,total,n);};}

DEATH.devorador=B=>{
 const S=B.segs,N=S.length,r0=S.map(s=>s.r),hd=B.headM,hs0=hd.scale.clone(),g0=B.g.position.clone(),die0=B.dieAnim,STEP=N>40?.035:.05,
  tints=[dfTint(B,0x7a1fff,3),dfTint(B,0x00e5ff,3),dfTint(B,0xffc23a,3)],headAt={},act=[],sub=[];
 B.chains.slice(1).forEach(c=>{if(c.head)headAt[c.a]=c.head;});
 let loot=null;
 const mid=o=>{o.set(0,0,0);let n=0;for(let i=0;i<N;i+=4){o.add(S[i].p);n++;}return o.multiplyScalar(1/n);};
 // perdendo estabilidade: velocidade × 0,15, ondulação errática
 B.dieAnim=(dt,t)=>{for(const c of B.chains){const p=S[c.a].p;steer(p,c.hv,tmpD.set(p.x+Math.sin(t*3.1+c.a)*7,p.y+Math.cos(t*2.3+c.a)*5,p.z+Math.cos(t*2.7+c.a)*7),36*.15,2,dt);}B.jawT=1;};
 function collapse(i){const s=S[i],k=(N-1-i)/(N-1);act.push({i,t:0});
  dfDebris(s.p,3,i%2?C(.4,2.4,3):C(1.8,.5,3),{geo:'oct',speed:14,grav:4,s0:.15,s1:.45,life:1.3,op:.9});
  burst(s.p,i%2?COL.cyan:COL.purple,8,10,.4,.7);if(i>0)dvRift(s.p.clone(),S[i-1].p.clone());
  if(headAt[i]){sub.push(headAt[i].h);burst(s.p,COL.pink,60,18,.8,1.2);ringFx(s.p.clone(),C(2.4,.6,3),18,.6,true);sfx('boom',.6);}
  if(i%2===0)tone('square',900+k*1600,300+k*600,.06,.018);          // estalo dimensional, sobe com a cadeia
  if(i%3===0)tone('sawtooth',55+k*110,30+k*50,.24,.05);               // impacto grave, pitch subindo até o clímax
  if(i%6===0){sfx('boom',.22+k*.25);shake=Math.max(shake,.45+k*.5);}}
 return {col:C(2.4,.5,2.4),
  upd(dt){for(const a of act){a.t+=dt;const s=S[a.i],t=a.t;s.r=t<.08?r0[a.i]*(1+.3*t/.08):Math.max(1e-4,r0[a.i]*1.3*(1-(t-.08)/.16));}
   for(const h of sub)h.scale.multiplyScalar(Math.max(0,1-dt*8));},
  shots:[
  // F1 — instabilidade dimensional: hit-stop, tremor, emissivos alternando roxo/ciano/dourado, zoom-out no corpo inteiro
  {d:.8,fov:k=>50+k*14,on(){hitStop=Math.max(hitStop,.12);shake=Math.max(shake,1.4);clearBullets();if(typeof dimEnd==='function')dimEnd(true);sfx('roar',.35);sfx('rumble',2);glitchScreen(.25);},
   upd(dt,t){tints[Math.floor(t/.066)%3].set(1);B.g.position.set(g0.x+rnd(-.35,.35),g0.y+rnd(-.35,.35),g0.z+rnd(-.35,.35));},
   off(){B.g.position.copy(g0);tints[0].set(.7);},
   cam(k,t,O,L){mid(L);O.copy(L).add(tmpA.set(Math.sin(.6+k*.3)*95,45,Math.cos(.6+k*.3)*95));}},
  // F2 — colapso em cadeia da cauda até a cabeça (atraso de 0,035 s por segmento)
  {d:(N-1)*STEP+.3,fov:50,ev:Array.from({length:N-1},(_,j)=>{const i=N-1-j;return [.05+j*STEP,()=>collapse(i)];}),
   upd(dt,t){tints[0].set(.7+.3*Math.sin(t*20));if(Math.random()<.5)burst(S[0].p,Math.random()<.5?COL.purple:COL.cyan,3,6,.3,.5);},
   cam(k,t,O,L){const j=clamp(t/((N-1)*STEP),0,1),i=Math.round(lerp(N-1,0,easeIO(j))),p=S[i].p;if(t<.02)L.copy(p);else L.lerp(p,.12);O.copy(L).add(tmpA.set(22,10,22));}},
  // F3 — a cabeça se contrai num ponto singular (0,3 s) e detona a ruptura multiversal
  {d:1.6,fov:58,on(){B.jawT=1;dfImplode(S[0].p.clone(),COL.purple,26,.3,16);sfx('whoosh',2.2);tone('sine',40,900,.3,.08);},
   upd(dt,t){if(t<.3)hd.scale.copy(hs0).multiplyScalar(Math.max(.05,1-.85*easeI(t/.3)));},
   ev:[[.3,()=>{const c=S[0].p.clone();loot=c.clone();explode(B);hitStop=Math.max(hitStop,.06);
    dfNova(c,C(2,.6,3),1,34,.6,.85);
    [C(2.2,.5,3.2),C(.4,2.4,3.2),C(2.8,2,.6)].forEach((col,k)=>setTimeout(()=>ringFx(c.clone(),col,70+k*28,1.1+k*.25,false),k*120));
    dfColumn(c.clone().add(v3(0,-90,0)),C(1.6,1.2,3.2),3.5,240,.9);sfx('boom',1.6);}]],
   cam:dfOrbit(B,46,10,.4,.7)}],
  end(){S.forEach((s,i)=>s.r=r0[i]);hd.scale.copy(hs0);sub.forEach(h=>h.scale.setScalar(.7));B.g.position.copy(g0);tints[0].restore();B.dieAnim=die0;
   if(loot)DV_LOOT={p:loot,t:performance.now()};}};};
}
