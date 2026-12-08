'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 27 — ajustes
//  · NULL AVATAR: os golpes continuam com a velocidade da Fúria (2,5×), mas o intervalo entre um padrão
//    e o próximo agora corre bem mais devagar (1,4× na fase 1, 1,7× no Zero Absoluto) e sempre há uma
//    pequena pausa para respirar. Antes o intervalo também corria a 2,5× e, na fase 2, o próximo padrão
//    começava antes do anterior terminar → spam.
//  · NULL AVATAR (rodada 2, ainda spamava): o intervalo agora corre em tempo real (1,0× / 1,15×) com respiro
//    de 0,8 s / 0,5 s. Em upd-17: os padrões-base não rodam mais por baixo dos especiais na Fase 2, e o próximo
//    especial só começa depois que o atual termina. Para deixar mais lento: diminua cd1/cd2 ou aumente gap1/gap2.
//  · DEVORADOR: investidas um pouco mais lentas (ritmo próprio 2,15 em vez de 2,5) e −15% de dano. Ajuste em DEVF.
//  · DIÁLOGO COM O ARAUTO: a câmera mirava nos pés (usava a altura do modelo antigo); agora mira no capuz.
// =====================================================================
{
const NPACE={cd1:1.0,cd2:1.15,gap1:.8,gap2:.5};window.NPACE=NPACE;
{const ub=updateBoss;updateBoss=function(B,dt){const N=window.NP;
 if(!B||B.id!=='null'||!N||!B.active||B.dying||!(typeof FURIA!=='undefined'&&FURIA.ids.null))return ub(B,dt);
 const p2=B.phase>1,f=(B.slowT>0?.65:1)*(B.stunT>0?0:1)*B.speedMul*FURIA.ritmo,want=dt*(p2?NPACE.cd2:NPACE.cd1);
 // compensa: a IA vai descontar dt·f do intervalo; queremos que desconte só dt·ritmo-do-intervalo
 const pre=N.cd,adj=Math.max(0,dt*f-want);N.cd+=adj;const exp=N.cd-dt*f;
 const r=ub(B,dt);
 if(N.cd>exp+1e-4&&N.cd>pre-want+1e-4)N.cd+=p2?NPACE.gap2:NPACE.gap1;   // escolheu um padrão novo: respiro extra
 return r;};}

// câmera de diálogo do Arauto: mira na cabeça do modelo novo
{const tt=talkTarget;talkTarget=function(){const r=tt.apply(this,arguments);
 const D=MEM.dlg;if(r&&D&&D.at&&HER.g&&D.at.distanceTo(HER.base)<.01&&window.W25&&W25.herRig){const R=W25.herRig,b=R.body;
  if(!b.geometry.boundingBox)b.geometry.computeBoundingBox();const bb=b.geometry.boundingBox;
  b.updateMatrixWorld(true);b.localToWorld(TALK.H.set(0,bb.max.y-(bb.max.y-bb.min.y)*.13,.15));TALK.dist=4.2;TALK.side=.55;}
 return r;};}
// ---------- Devorador: um pouco mais lento e com menos dano (só ele; Xeroc e Null seguem a Fúria) ----------
//  ritmo 2,5 → 2,15 (investidas ~14% mais lentas: 90 → ~77 u/s) · dano 2× → 1,7× (−15%); a Desintegração (upd-18) caiu de 110 para 94 de vida/s
const DEVF={ritmo:2.15,dano:1.7};window.DEVF=DEVF;
{const ub=updateBoss;updateBoss=function(B,dt){if(!B||B.id!=='devorador')return ub(B,dt);const r=FURIA.ritmo;FURIA.ritmo=DEVF.ritmo;try{return ub(B,dt);}finally{FURIA.ritmo=r;}};}
{const hp=hurtPlayer;hurtPlayer=function(a,f,o){if(a>0&&furiaOn()&&G.boss.id==='devorador')a*=DEVF.dano/FURIA.dano;return hp(a,f,o);};}window.U27=true;
}
