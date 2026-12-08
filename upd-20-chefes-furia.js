// =====================================================================
//  ATUALIZAÇÃO · 20 — FÚRIA DOS TRÊS: Xeroc, Devorador do Multiverso e Null Avatar
//  · Ritmo: o tempo de IA dos três corre 2,5× mais rápido. O jogador corre a 18 u/s e o Devorador
//    perseguia a 36 u/s → agora 90 u/s = 5× o jogador. Xeroc e Null (teleporte/voo) seguem o mesmo ritmo.
//  · Dano: todo dano que o jogador recebe enquanto um deles está em luta é multiplicado por 2.
//  Ajuste rápido: mude os números em FURIA abaixo.
// =====================================================================
const FURIA={ids:{xeroc:1,devorador:1,null:1},ritmo:2.5,dano:2};
{const ub=updateBoss;updateBoss=function(B,dt){if(!B||!FURIA.ids[B.id])return ub(B,dt);
 const sm=B.speedMul,set=sm*FURIA.ritmo;B.speedMul=set;try{return ub(B,dt);}finally{if(B.speedMul===set)B.speedMul=sm;}};}
const furiaOn=()=>!!(G.boss&&FURIA.ids[G.boss.id]&&G.boss.active&&!G.boss.dying);
{const hp=hurtPlayer;hurtPlayer=function(a,f,o){if(furiaOn()&&a>0)a*=FURIA.dano;return hp(a,f,o);};}
