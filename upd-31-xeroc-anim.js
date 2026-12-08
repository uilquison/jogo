'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 31 — XEROC MENOS RÍGIDO NAS CUTSCENES
//  Análise do modelo: o corpo do café (cutscenes da história) tinha só 4 ossos — tronco, cabeça e um osso por
//  braço preso no ombro (a ombreira era colada ao tronco), então o braço girava inteiro, duro, sem cotovelo.
//  O corpo de combate tinha ombro+cotovelo, mas nas cutscenes ignorava a pose da cena e só flutuava.
//  · upd-12: o café agora usa o mesmo rig do combate (x13Rig): ombro + cotovelo nos dois braços.
//  · Aqui: as poses antigas do café passam a girar o OMBRO e ganham dobra de COTOVELO própria (gole de verdade,
//    aceno com o antebraço, gestos ao falar com batidas no cotovelo e no punho). O corpo de combate ganha poses
//    de cutscene (idle majestoso, abrir os braços, aceno de cabeça, gestos ao falar).
//  · Nos dois: olhar com pequenas sacadas (a cabeça muda de foco sozinha), transferência de peso, respiração
//    no tronco e "atraso" entre as partes (cabeça → tronco → braço → antebraço) para não mexer tudo junto.
// =====================================================================
{
const ss=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const S31={};// estado por modelo
function st(Mo){return S31[Mo.fight?'B':'A']||(S31[Mo.fight?'B':'A']={sp:{},sac:[0,0],sacT:1,shift:0,shiftT:3,shiftTg:0,lastPose:'',poseT:0});}
const rot=(o,sp,k,v,dt,w,z)=>{o.rotation.x=xSpring(sp,k+'x',v[0],dt,w,z);o.rotation.y=xSpring(sp,k+'y',v[1],dt,w,z);o.rotation.z=xSpring(sp,k+'z',v[2],dt,w,z);};
function common(X,Mo,S,dt,t,talk){
 // sacadas: a cada 0,8–3 s o olhar pula para um ponto um pouco diferente (mais vivo que seguir a câmera colado)
 S.sacT-=dt;if(S.sacT<=0){S.sacT=talk?rnd(.6,1.6):rnd(1.2,3.2);S.sac=[rnd(-.07,.07),rnd(-.16,.16)];}
 const sx=xSpring(S.sp,'sacx',S.sac[0],dt,14,.8),sy=xSpring(S.sp,'sacy',S.sac[1],dt,14,.8);
 Mo.headG.rotation.x+=sx;Mo.headG.rotation.y+=sy;Mo.headG.rotation.z+=Math.sin(t*.53)*.025+(talk?Math.sin(t*2.7)*.03:0);
 // transferência de peso: troca de lado devagar; o tronco inclina para o lado e gira de leve
 S.shiftT-=dt;if(S.shiftT<=0){S.shiftT=rnd(3,6);S.shiftTg=-Math.sign(S.shiftTg||1)*rnd(.4,1);}
 S.shift=xSpring(S.sp,'shift',S.shiftTg,dt,1.6,.9);
 Mo.body.rotation.z+=S.shift*.035;Mo.body.rotation.y+=S.shift*.03;Mo.body.rotation.x+=Math.sin(t*1.5)*.012;
 // respiração: peito sobe/desce (escala) e o anfitrião flutua
 const br=Math.sin(t*1.5);Mo.body.scale.set(1+.012*br,1+.006*br,1+.016*br);}

const base=xerocModelPose;
xerocModelPose=function(X,dt,t){base(X,dt,t);const Mo=X.model;if(!Mo)return;dt=Math.min(dt,.05);const S=st(Mo),sp=S.sp;
 const talk=typeof DLG!=='undefined'&&DLG.on&&DLG.txt&&DLG.s<DLG.txt.length;
 if(X.pose!==S.lastPose){S.lastPose=X.pose;S.poseT=0;}S.poseT+=dt;
 const beat=Math.pow(Math.max(0,Math.sin(t*2.4)),3),beat2=Math.pow(Math.max(0,Math.sin(t*3.1+1)),4);
 if(!Mo.fight){
  if(!Mo.aC)return;// rig antigo (sem ombro): deixa como estava
  // as poses do upd-12 escreveram em fL/fR (agora cotovelos): passam para os ombros, com mola mais macia (atraso)
  const C_=[Mo.fL.rotation.x,Mo.fL.rotation.y,Mo.fL.rotation.z],F=[Mo.fR.rotation.x,Mo.fR.rotation.y,Mo.fR.rotation.z];
  // aceno: o ombro quase não sobe (a manga comprida do modelo é presa ao braço e vira uma "prancha" quando ele sobe);
  // o antebraço faz o aceno na altura do peito
  const aFt=X.pose==='farewell'?[-.12,0,.05]:[F[0],F[1],F[2]+.03];
  rot(Mo.aC,sp,'aC',C_,dt,6,.62);rot(Mo.aF,sp,'aF',aFt,dt,6,.62);
  // cotovelos (negativo em x = dobra para a frente/cima)
  let eC=[-.08+Math.sin(t*.9)*.03,0,0],eF=[-.12+Math.sin(t*1.1+.6)*.05,0,0];
  switch(X.pose){
   case 'sip':eC=[-.42,0,.05];break;
   case 'toast':eC=[-.55,0,0];break;
   case 'gesture':eF=[-.45-beat*.35,0,-.1+Math.sin(t*2.2)*.08];break;
   case 'open':eF=[-.18,0,-.08];break;
   case 'nod':eF=[-.3,0,0];break;
   case 'farewell':eF=[-1.25+Math.sin(t*6)*.3,0,Math.sin(t*6)*.16];break;}// aceno com o antebraço
  // ação ociosa "gole" do upd-12 (sem pose): o cotovelo acompanha o ombro
  const sipping=Math.abs(C_[0])>.2&&X.pose!=='toast';if(sipping)eC=[Math.min(eC[0],C_[0]*.9),0,.05];
  if(talk&&X.pose!=='farewell'){eF=[eF[0]-.18-beat*.28,eF[1],eF[2]+beat2*.08];eC=[eC[0]-beat2*.05,eC[1],eC[2]];}
  rot(Mo.fL,sp,'eC',eC,dt,9,.55);rot(Mo.fR,sp,'eF',eF,dt,9,.55);
  common(X,Mo,S,dt,t,talk);
  if(talk)Mo.body.rotation.x+=beat*.025;// inclina para a frente nas sílabas fortes
  return;}
 // ---------- corpo de combate nas cutscenes (fora da luta ativa) ----------
 const B=XB.B&&XB.B.active&&!XB.B.dying?XB.B:null;
 if(B||(XB.B&&XB.B.kneel)){common(X,Mo,S,dt,t,false);return;}
 const k=ss(S.poseT/.8),w=Math.sin(t*.9);
 let aL=[-.28+Math.sin(t*.7)*.08,.12,.42+w*.06],aR=[-.24+Math.sin(t*.7+1.9)*.08,-.12,-.38-w*.06],
     fL=[-.5+Math.sin(t*1.05)*.12,0,.08],fR=[-.62+Math.sin(t*1.05+1.4)*.12,0,-.08],H=[0,0,0],lean=0,tw=Math.sin(t*.4)*.05;
 switch(X.pose){
  case 'open':aL=[-.55*k-.1,.05,.35+.75*k];aR=[-.55*k-.1,-.05,-.35-.75*k];fL=fR=[-.2,0,0];H=[-.12*k,0,0];lean=-.04*k;break;
  case 'nod':aR=[-.95,0,-.2];fR=[-1.45,0,0];H=[.2+Math.max(0,Math.sin(t*3))*.14,0,.04];lean=.05;break;
  case 'sip':case 'toast':aR=[-.7,-.2,-.25];fR=[-1.2,0,0];break;}
 if(talk){aR=[aR[0]-.35-beat*.25,aR[1]-.15,aR[2]-.1];fR=[fR[0]-.25-beat*.35,fR[1],fR[2]];aL=[aL[0]-beat2*.15,aL[1],aL[2]+beat2*.06];lean+=beat*.03;tw+=beat*.06;}
 rot(Mo.aL,sp,'caL',aL,dt,4.5,.6);rot(Mo.aR,sp,'caR',aR,dt,4.5,.6);rot(Mo.fL,sp,'cfL',fL,dt,6.5,.55);rot(Mo.fR,sp,'cfR',fR,dt,6.5,.55);
 Mo.headG.rotation.x+=xSpring(sp,'cHx',H[0],dt,6,.7);Mo.headG.rotation.z+=xSpring(sp,'cHz',H[2],dt,6,.7);
 Mo.body.rotation.x+=xSpring(sp,'cbx',lean,dt,3.5,.7);Mo.body.rotation.y+=xSpring(sp,'cby',tw,dt,3.5,.7);
 common(X,Mo,S,dt,t,talk);};
window.U31=true;
}
// ---------- lança na mão: antes ela flutuava ao lado dele (posição fixa a 3 u do corpo); agora segue o antebraço direito ----------
{const xm=xbMake;xbMake=function(){const r=xm.apply(this,arguments);const B=XB.B;if(!B||!XB.lance)return r;
 const an=B.anim,off=new THREE.Vector3(),h=new THREE.Vector3(),q=new THREE.Quaternion(),pq=new THREE.Quaternion(),up=new THREE.Quaternion(),Y_=new THREE.Vector3(0,1,0),
  grip=new THREE.Quaternion().setFromEuler(new THREE.Euler(.15,0,-.08));// leve inclinação: a ponta aponta um pouco para a frente
 B.anim=function(dt){const r2=an.apply(this,arguments);const X=XEROC,Mo=X.m12B,L=XB.lance;
  if(Mo&&X.model===Mo&&L.parent){const J=Mo.R.J;if(!off.lengthSq())off.subVectors(J.foreR,J.armR).multiplyScalar(1.12);// mão ≈ cotovelo + antebraço
   X.g.updateMatrixWorld(true);Mo.fR.localToWorld(h.copy(off));L.parent.updateMatrixWorld(true);L.parent.worldToLocal(h);
   // segura como um cajado: fica quase em pé e só inclina um pouco com o antebraço (girar 100% com ele deixava a lança deitada/de ponta-cabeça)
   L.position.copy(h);Mo.fR.getWorldQuaternion(q).multiply(grip);up.setFromAxisAngle(Y_,X.g.rotation.y).multiply(grip);up.slerp(q,.28);
   L.parent.getWorldQuaternion(pq);L.quaternion.copy(pq.invert().multiply(up));}
  return r2;};
 return r;};}
