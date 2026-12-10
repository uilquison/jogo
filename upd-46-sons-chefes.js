'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 46 — EFEITOS SONOROS EM ARQUIVO (pasta sons/)
//  · Impacto (sons/devourer-hit.mp3) ao acertar Vaelen, Vaelis-00, Apeiron, XM-99 Zenith e o Devorador
//    (embrulho de hitBoss; no máximo 1 a cada 70 ms, tom levemente variado para não cansar).
//  · Devorador do Multiverso:
//      dash pelas fendas (sons/devourer-dash.mp3) — cada B.teleport com a luta ativa;
//      entrada (sons/devourer-spawn.mp3) — o dash inicial em direção ao jogador no fim da cutscene;
//      morte (sons/devourer-death.mp3) — a explosão final (explode(B) da cena de morte).
//  · Tocados pelo WebAudio no canal de efeitos (AU.sfx), então seguem o volume de SFX das configurações.
//    Sem os arquivos (ex.: aberto por file://) nada muda.
// =====================================================================
{
const S46={buf:{},raw:{},last:{}};window.S46=S46;
const FILES={hit:'sons/devourer-hit.mp3',dash:'sons/devourer-dash.mp3',spawn:'sons/devourer-spawn.mp3',death:'sons/devourer-death.mp3'};
if(location.protocol!=='file:')for(const k in FILES)fetch(FILES[k]).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(a=>{S46.raw[k]=a;}).catch(()=>{});
function decode(k){if(S46.buf[k]||!S46.raw[k]||!AU.ctx||S46.raw[k].busy)return;const a=S46.raw[k];a.busy=true;
 AU.ctx.decodeAudioData(a.slice(0),b=>{S46.buf[k]=b;},()=>{});}
// toca um efeito: vol (0–1+), rate (velocidade), gap (intervalo mínimo entre repetições, s)
function sfxFile(k,vol,rate,gap){const c=AU.ctx;if(!c||CN.ff)return false;decode(k);const b=S46.buf[k];if(!b)return false;
 const now=c.currentTime;if(gap&&S46.last[k]&&now-S46.last[k]<gap)return true;S46.last[k]=now;
 const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate||1;const g=c.createGain();g.gain.value=vol===undefined?1:vol;s.connect(g);g.connect(AU.sfx);s.start(now);return true;}
window.sfxFile=sfxFile;
// decodifica assim que o áudio existir (o contexto só nasce no primeiro clique)
const dIv=setInterval(()=>{if(!AU.ctx)return;let all=true;for(const k in FILES){decode(k);if(!S46.buf[k])all=false;}if(all)clearInterval(dIv);},500);

// ---------- impacto nos chefes ----------
const HIT_IDS=new Set(['vaelen','vaelis','apeiron','xm99','devorador']);
{const hb=hitBoss;hitBoss=function(B,base,at,o){const hp0=B&&B.hp;const r=hb.apply(this,arguments);
 try{if(B&&HIT_IDS.has(B.id)&&r>0&&B.hp<hp0){const heavy=o&&(o.heavy||o.rift);sfxFile('hit',heavy?.85:.6,rnd(.94,1.08)*(heavy?.9:1),.07);}}catch(e){}return r;};}

// ---------- Devorador: dash, entrada e morte ----------
function hookDev(){const B=G.bosses&&G.bosses[5];if(!B||B.s46)return;B.s46=true;const tp=B.teleport;
 B.teleport=function(p,d){const r=tp.apply(this,arguments);try{
  if(B.active&&!B.dying)sfxFile('dash',.8,rnd(.96,1.05),.25);
  else if(B.hasEnteredCombat&&!B.dying&&!B.s46sp){B.s46sp=true;sfxFile('spawn',1);}}catch(e){}return r;};
 const rs=B.reset;B.reset=function(){B.s46sp=false;return rs?rs.apply(this,arguments):undefined;};}
{const bb=beginBoss;beginBoss=function(i){const B=G.bosses&&G.bosses[i];if(B&&B.id==='devorador')B.s46sp=false;return bb.apply(this,arguments);};}
{const rv=renderViews;renderViews=function(){if(G.bosses&&G.bosses[5]&&!G.bosses[5].s46)hookDev();return rv.apply(this,arguments);};}
{const ex=explode;explode=function(B){try{if(B&&B.id==='devorador')sfxFile('death',1.1);}catch(e){}return ex.apply(this,arguments);};}
}
