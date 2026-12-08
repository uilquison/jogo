'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 30 — MÚSICAS EM ARQUIVO (pasta musicas/) e EMBLEMA DA ARENA
//  · Devorador: musicas/devorador-tema.m4a (substitui a procedural; já começa na cutscene de entrada,
//    e os tempos BUILDUP_BEAT_TIME/MAIN_DROP_TIME do upd-3 seguem valendo).
//  · Xeroc: musicas/xeroc-tema.m4a — começa na cutscene do despertar (xBreak), antes da luta, e segue na luta.
//  · Null Avatar: musicas/null-tema.m4a — no lugar da faixa procedural 'b7'. Corta seco quando o Null
//    "morre de mentira"/trava o jogo (setMusic(null)) e volta do ponto onde parou.
//  · XM-99 Zenith: musicas/xm99-tema.m4a · Música ambiente (faixa 'calm'): musicas/ambiente.m4a.
//  · Os arquivos são baixados inteiros (fetch → blob): assim dá para pular para qualquer ponto da música
//    mesmo em servidores sem suporte a Range (python -m http.server, o servidor PowerShell).
//    Sem os arquivos (ex.: aberto por file://), tudo continua como antes.
//  · Emblema dourado do centro da arena: some quando os ladrilhos do centro quebram (antes ficava
//    flutuando sobre o buraco, parecendo o olho do Xeroc dentro do poço) e volta quando eles se refazem.
// =====================================================================
{
function u30Blob(path,ok){if(location.protocol==='file:')return;
 fetch(path).then(r=>r.ok?r.blob():Promise.reject(r.status)).then(b=>{if(b.size<1e4)return;const a=new Audio();a.preload='auto';a.src=URL.createObjectURL(new Blob([b],{type:'audio/mp4'}));
  a.addEventListener('canplay',()=>ok(a),{once:true});a.load();}).catch(()=>{});}

// ---------- Devorador ----------
u30Blob('musicas/devorador-tema.m4a',a=>{if(DEVM.on&&!DEVM.file)return;// tocando a procedural agora: troca na próxima luta
 const old=DEVM.el;if(old&&!old.paused)old.pause();if(old){old.oncanplay=old.onerror=null;}
 a.addEventListener('ended',()=>{if(DEVM.on){a.currentTime=MAIN_DROP_TIME;a.play().catch(()=>{});}});
 DEVM.el=a;DEVM.file=true;});

// ---------- Xeroc ----------
u30Blob('musicas/xeroc-tema.m4a',a=>{if(XGM.on)return;const old=XGM.el;if(old){old.oncanplay=old.onerror=null;if(!old.paused)old.pause();}
 a.loop=true;a.volume=0;XGM.el=a;XGM.file=true;});
// começa já na cutscene do despertar: o tema de diálogo 'xeroc' vira o tema da luta enquanto ele está acordando
{const sm=setMusic;setMusic=function(n){if(n==='xeroc'&&END.phase==='XEROC_AWAKE'&&XGM.file)n='xgod';return sm(n);};}
{const xb=xBreak;xBreak=function(){const r=xb.apply(this,arguments);if(XGM.file)setMusic('xgod');return r;};}

// ---------- faixas em arquivo no lugar das procedurais: Null Avatar (b7), XM-99 (b5) e ambiente (calm) ----------
//  cut: setMusic(null) com o chefe vivo corta seco (truques do Null) · keep: volta de onde parou (ambiente)
//  Luta: recomeça do início a cada chefe novo ou nova tentativa. A ambiente abaixa sozinha quando a música
//  tema (Memorial, créditos) está tocando.
const FT={b7:{path:'musicas/null-tema.m4a',vol:.75,cut:true},b4:{path:'musicas/aethelis-tema.m4a',vol:.75},b5:{path:'musicas/xm99-tema.m4a',vol:.75},calm:{path:'musicas/ambiente.m4a',vol:.5,keep:true}};window.FT30=FT;
for(const k in FT){const F=FT[k];Object.assign(F,{el:null,file:false,on:false,tgt:0,boss:null});u30Blob(F.path,a=>{a.loop=true;a.volume=0;F.el=a;F.file=true;if(AU.track===TRACKS[k]){F.on=true;F.tgt=F.vol;F.boss=G.boss;}});}// já está nessa faixa: o intervalo abaixo começa a tocar
{const sm=setMusic;setMusic=function(n){sm(n);for(const k in FT){const F=FT[k];if(!F.file)continue;const a=F.el;
 if(n===k){F.tgt=F.vol;if(!F.on){F.on=true;if(!F.keep&&F.boss!==G.boss){F.boss=G.boss;a.currentTime=0;}a.play().catch(()=>{F.on=false;});}}
 else if(F.on){F.on=false;F.tgt=0;if(F.cut&&n===null&&G.boss&&!G.boss.dying){a.volume=0;a.pause();}}}};}
{const ss=schedStep;schedStep=function(T,s,t){for(const k in FT)if(FT[k].on&&T===TRACKS[k])return;ss(T,s,t);};}
{const pd=playerDie;playerDie=function(){for(const k in FT)FT[k].boss=null;return pd.apply(this,arguments);};}// nova tentativa: música do começo
{const sp=setPaused;setPaused=function(v){sp(v);if(paused!==v)return;for(const k in FT){const F=FT[k];if(F.on){if(v)F.el.pause();else F.el.play().catch(()=>{});}}};}
setInterval(()=>{for(const k in FT){const F=FT[k],a=F.el;if(!a)continue;const tg=F.keep&&THEME.want?0:F.tgt,d=tg-a.volume;
 if(Math.abs(d)>.001)a.volume=clamp(a.volume+Math.sign(d)*Math.min(Math.abs(d),.03),0,1);
 if((!F.on||tg===0)&&a.volume<=.002&&!a.paused)a.pause();else if(F.on&&tg>0&&a.paused&&!paused)a.play().catch(()=>{});}},50);

// ---------- emblema do centro da arena ----------
const CEN=TILES.filter(T=>Math.hypot(T.x,T.z)<15+TILE*.75);let emO=1;const emBase=emblem.material.opacity;
function u30Emblem(){let whole=true;for(const T of CEN)if(!T.alive||T.k<1){whole=false;break;}
 emO+=((whole?1:0)-emO)*(whole?.04:.35);emblem.material.opacity=emBase*emO;}// só a opacidade: .visible é usado por outras cenas (arena da Árvore etc.)
{const rv=renderViews;renderViews=function(){u30Emblem();return rv.apply(this,arguments);};}
window.U30=true;
}
