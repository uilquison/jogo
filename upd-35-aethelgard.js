'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 35 — REWORK DO AETHELGARD, O GUARDIÃO DO TEMPO (primeiro chefe)
//  O moveset fica no upd-9 (AG_CFG): AG-01 Investida de Pêndulo + rebobinamento (fase 2: giro de asa no fim),
//  AG-02 Ponteiros da Hora (2 → 3 linhas), AG-03 Engrenagens Orbitais (fase 2: param na metade da arena e
//  rebobinam), AG-04 Cauda Estelar (só pelas costas), AG-05 Esfera de Areia Temporal (NOVA: zona lenta de 3 s;
//  bloquear devolve a esfera e atordoa 1 s), AG-06 Chuva de Ponteiros (NOVA, fase 2: 6 lanças em onda), Contingência
//  dos 20% (1×, +15% de ritmo) e morte de 2,8 s. Dano em % da vida base do jogador (AG_CFG.dmg).
//  Aqui:
//  · CATALISADOR TEMPORAL (feito nas Nascentes de Shimmer do upd-34): gasto sozinho ao começar a luta e anula a
//    Blindagem de Engrenagens (30% → 0%) até o fim dela.
//  · RECOMPENSAS: o troféu dele passa a ser a ENGRENAGEM PRIMORDIAL; a 1ª vitória dá o FRAGMENTO CRONOLÓGICO
//    (melhoria de conta: recarga do Dash 5% mais rápida, para sempre).
//  Vida: continua 18M (RBAL do upd-11). O roteiro sugere 350 mil, mas o dano das armas está na escala de milhões e
//  a luta acabaria em segundos; as fases são por porcentagem (50% e 20%), então valem do mesmo jeito.
// =====================================================================
{
const A35={cat:false,frag:LS.get('frag_cronologico')==='1'};
if(typeof TP!=='undefined'&&TP[0]&&TP[0].id==='aethelgard'){TP[0].tr='Engrenagem Primordial';}
// catalisador: consome 1 quando a luta contra o Aethelgard começa
{const bb=beginBoss;beginBoss=function(i){const r=bb.apply(this,arguments);const B=G.boss;if(!B||B.id!=='aethelgard')return r;
  const n=parseInt(LS.get('cat_temporal'))||0;A35.cat=n>0;
  if(A35.cat){LS.set('cat_temporal',String(n-1));B.defNow=()=>0;setTimeout(()=>{if(G.boss===B)toast('CATALISADOR TEMPORAL CONSUMIDO<small>Blindagem de Engrenagens anulada nesta luta · restam '+(n-1)+'</small>',3);},4200);}
  else delete B.defNow;
  return r;};}
// fragmento cronológico: 1ª vitória
{const bd=bossDeath;bossDeath=function(B){const first=B&&B.id==='aethelgard'&&!B.dying&&!A35.frag;const r=bd.apply(this,arguments);
  if(first){A35.frag=true;LS.set('frag_cronologico','1');setTimeout(()=>toast('FRAGMENTO CRONOLÓGICO<small>A próxima camada de Guardiões desperta · recarga do Dash +5% (permanente)</small>',4),6500);}
  return r;};}
{const sc=statsCalc;statsCalc=function(){sc.apply(this,arguments);if(A35.frag)STATS.dashCd*=.95;};}
window.A35=A35;
}
