'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 45 — FUMAÇA CÓSMICA DOS CHEFES, HUD LIMPA E MENU DE PAUSA EM 4 ABAS
//  · Barra dos chefes: o container retangular (#boss) some; no lugar, duas camadas de fumaça sem borda
//    (::before = núcleo escuro atrás do nome/barra/HP, ::after = volutas largas com blur e deriva).
//    Cada chefe tem a sua paleta (classe smoke-<chefe> posta no #boss a cada quadro do HUD):
//    Aethelgard bronze/âmbar · Vaelis-00 índigo/prata · Apeiron turquesa · Aethelis lavanda · XM-99 grafite/ciano
//    Devorador magenta · Null verde CRT · Singularidade violeta gravitacional · Xeroc ouro · Vaelen carmesim
//    · qualquer outro: roxo cósmico. As molduras de cada chefe (upd-28/33) continuam por cima da fumaça.
//    Fase e modificadores (#bossPhase, #chips) viram pílulas arredondadas na base da nuvem.
//  · Guia de controles (canto inferior direito): o #hint antigo (linhas que se sobrepunham) sai; entra um grid
//    de 2 colunas com os atalhos principais e [J] para mostrar/esconder os secundários.
//    (O roteiro pedia [H], mas H já é a Ascensão.)
//  · Gauntlet Primordial: [TAB] recolhe/expande a lista; a Patente do Vaelen (upd-47) aparece na base.
//  · Contador de FPS opcional abaixo dos Fragmentos; contador de Fragmentos pisca dourado ao ganhar.
//  · Pausa ([P] / [ESC]): painel em abas JOGO · GRÁFICOS · ÁUDIO · COMBATE. Usa as MESMAS configurações da
//    tela de título (upd-44, window.U44 / localStorage 'u44_cfg') e acrescenta: densidade de partículas,
//    sombras, contador de FPS, abafar música na pausa e modo do guia de controles.
// =====================================================================
{
const U=window.U44||null;
const CFG=U?U.CFG:{sens:1,master:100,music:100,sfx:100,shake:100,hitstop:true,res:100,shim:'full',bloom:true,fog:true};
const DEF45={part:1,shadow:'soft',showFps:false,muffle:true,hints:'compact',gp:'custom'};
for(const k in DEF45)if(CFG[k]===undefined)CFG[k]=DEF45[k];
const save=()=>{if(U)U.save();};
const applyU=()=>{if(U){try{U.apply();U.syncUI();}catch(e){}}};

// ---------- CSS ----------
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
/* ===== fumaça animada no lugar do container dos chefes ===== */
#hud #boss,#hud #boss.hb,#hud #boss.om{--bsc:rgba(8,4,20,.88);--bsa:rgba(109,40,217,.44);
 background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;clip-path:none!important;overflow:visible!important;isolation:isolate;padding:16px 50px 20px!important}
#hud #boss::before,#hud #boss.hb::before,#hud #boss.om::before{content:""!important;display:block!important;position:absolute!important;inset:-14px -40px!important;left:-40px!important;top:-14px!important;width:auto!important;height:auto!important;z-index:-2;
 background:radial-gradient(ellipse 52% 46% at 50% 46%,var(--bsc) 20%,transparent 72%),radial-gradient(ellipse 36% 42% at 28% 52%,var(--bsa) 0%,transparent 70%),radial-gradient(ellipse 36% 42% at 72% 52%,var(--bsa) 0%,transparent 70%)!important;
 filter:blur(18px)!important;-webkit-mask-image:radial-gradient(ellipse 72% 66% at 50% 48%,#000 35%,transparent 78%);mask-image:radial-gradient(ellipse 72% 66% at 50% 48%,#000 35%,transparent 78%);
 animation:b45pulse 5.5s ease-in-out infinite alternate!important;pointer-events:none}
#hud #boss::after,#hud #boss.hb::after,#hud #boss.om::after{content:""!important;display:block!important;position:absolute!important;inset:-22px -60px!important;right:-60px!important;bottom:-22px!important;width:auto!important;height:auto!important;z-index:-1;
 background:radial-gradient(ellipse 30% 34% at 35% 42%,var(--bsa) 0%,transparent 68%),radial-gradient(ellipse 32% 36% at 65% 56%,var(--bsa) 0%,transparent 68%),radial-gradient(ellipse 46% 30% at 50% 62%,var(--bsc) 0%,transparent 74%)!important;
 filter:blur(24px)!important;opacity:.86;animation:b45drift 7.5s ease-in-out infinite alternate!important;pointer-events:none}
@keyframes b45pulse{0%{transform:scale(.97,.94) translateY(0);opacity:.86}100%{transform:scale(1.04,1.06) translateY(-3px);opacity:1}}
@keyframes b45drift{0%{transform:translateX(-10px) scaleX(.98)}50%{transform:translateX(8px) scaleY(1.05)}100%{transform:translateX(-4px) scaleX(1.03)}}
#hud #boss.smoke-cosmic{--bsc:rgba(8,4,20,.88);--bsa:rgba(109,40,217,.44)}
#hud #boss.smoke-aethelgard{--bsc:rgba(16,10,4,.90);--bsa:rgba(217,119,6,.42)}
#hud #boss.smoke-vaelis{--bsc:rgba(4,8,20,.92);--bsa:rgba(148,163,184,.38)}
#hud #boss.smoke-apeiron{--bsc:rgba(3,14,18,.90);--bsa:rgba(20,184,166,.40)}
#hud #boss.smoke-aethelis{--bsc:rgba(13,5,28,.90);--bsa:rgba(192,132,252,.44)}
#hud #boss.smoke-zenith{--bsc:rgba(6,12,22,.90);--bsa:rgba(14,165,233,.36)}
#hud #boss.smoke-devourer{--bsc:rgba(18,3,24,.94);--bsa:rgba(232,121,249,.48)}
#hud #boss.smoke-null{--bsc:rgba(2,6,4,.94);--bsa:rgba(16,185,129,.30)}
#hud #boss.smoke-omega{--bsc:rgba(3,1,8,.95);--bsa:rgba(147,51,234,.50)}
#hud #boss.smoke-xeroc{--bsc:rgba(20,14,4,.86);--bsa:rgba(245,158,11,.38)}
#hud #boss.smoke-vaelen{--bsc:rgba(16,3,7,.92);--bsa:rgba(220,38,38,.46)}
#hud #boss #bossName{text-shadow:0 2px 6px #000,0 0 14px rgba(0,0,0,.95),0 0 18px var(--bsa)!important}
#hud #boss #bossTitle,#hud #boss #bossHp{text-shadow:0 1px 4px #000,0 0 10px rgba(0,0,0,.95)!important}
#hud #boss .hbWrap,#hud #boss>.bbar,#hud #boss #omBar{filter:drop-shadow(0 4px 14px rgba(0,0,0,.92))}
/* pílulas de fase / modificadores */
#hud #boss #chips{gap:6px;margin-top:6px;background:transparent!important;border:0!important}
#hud #boss .chip{border-radius:999px!important;background:rgba(10,6,22,.64)!important;border:1px solid rgba(255,255,255,.16)!important;padding:3px 10px!important;font-size:9.5px!important;letter-spacing:.1em;text-shadow:0 1px 2px #000;box-shadow:0 2px 8px rgba(0,0,0,.65)}
#hud #boss #bossPhase:not(:empty){display:inline-block;border-radius:999px;background:rgba(10,6,22,.64);border:1px solid rgba(255,255,255,.18);padding:3px 12px;box-shadow:0 2px 8px rgba(0,0,0,.65);text-shadow:0 1px 2px #000}
#hud #boss #bossPhase:empty{display:none}

/* ===== guia de controles ===== */
#hud #hint{display:none!important}
#c45dock{position:absolute;right:max(14px,env(safe-area-inset-right,0px));bottom:14px;width:318px;padding:10px 12px 9px;z-index:3;pointer-events:none;
 background:linear-gradient(180deg,rgba(17,10,38,.86),rgba(8,5,22,.9));border:1px solid #7c3aed;box-shadow:0 0 18px rgba(88,28,135,.45),inset 0 0 12px rgba(124,58,237,.2);color:#f3e8ff;font:600 11px/1.25 var(--body,'Segoe UI',sans-serif);transition:opacity .35s}
#c45dock .g{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}
#c45dock .g>div{display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ddd6fe}
#c45dock .g2{margin-top:8px;padding-top:8px;border-top:1px solid rgba(139,92,246,.35)}
#c45dock kbd{flex:none;min-width:18px;text-align:center;font:700 9.5px/1 var(--display,monospace);letter-spacing:.04em;color:#f5d0fe;background:rgba(124,58,237,.28);border:1px solid rgba(167,139,250,.55);border-radius:3px;padding:3px 5px}
#c45dock .tg{margin-top:8px;text-align:center;font:700 9.5px/1 var(--display,monospace);letter-spacing:.16em;color:#c4b5fd;background:rgba(124,58,237,.16);border:1px solid rgba(139,92,246,.4);padding:5px 4px}
#c45dock .st{position:absolute;color:#e9d5ff;font-size:10px;text-shadow:0 0 8px #fff}
#c45dock .st.a{top:-7px;left:-5px}#c45dock .st.b{bottom:-7px;right:-5px}
#hud.cine #c45dock{opacity:0}
#c45dock.hid{display:none}
@media (max-width:1240px){#c45dock{display:none}}

/* ===== Gauntlet retrátil + patente do Vaelen ===== */
#gauntlet h4{display:flex;align-items:center;justify-content:space-between;gap:10px}
#gauntlet h4 kbd{font:700 8.5px/1 var(--display,monospace);color:#f5d0fe;background:rgba(124,58,237,.28);border:1px solid rgba(167,139,250,.55);border-radius:3px;padding:2px 4px;letter-spacing:.06em}
#gauntlet.c45col #glist{display:none}
#gauntlet.c45col h4{margin-bottom:0!important}
#g45rank{display:none;margin-top:8px;padding-top:6px;border-top:1px solid rgba(239,68,68,.4);justify-content:space-between;gap:8px;font:700 9px/1 var(--display,monospace);letter-spacing:.12em;color:#fca5a5}
#g45rank.on{display:flex}
#g45rank b{color:#fff;text-shadow:0 0 8px rgba(239,68,68,.9)}

/* ===== FPS + Fragmentos ===== */
#f45fps{position:absolute;left:max(18px,env(safe-area-inset-left,0px));top:74px;font:700 10px/1 var(--display,monospace);letter-spacing:.08em;color:#34d399;background:rgba(9,5,20,.75);border:1px solid rgba(167,139,250,.35);padding:4px 8px;display:none;z-index:3}
#f45fps.on{display:block}
#shards.s45bump{animation:s45b .6s ease-out}
@keyframes s45b{0%{filter:brightness(1.9) drop-shadow(0 0 12px #fbbf24)}100%{filter:none}}

/* ===== hotbar: uma barra só, encaixe prismático da Eternidade ===== */
#weapons{position:absolute}
#weapons::before{content:"";position:absolute;inset:-6px -8px;z-index:-1;background:linear-gradient(180deg,rgba(14,8,32,.55),rgba(6,3,16,.7));border:1px solid rgba(139,92,246,.35);box-shadow:0 0 16px rgba(88,28,135,.35);pointer-events:none}
#weapons #w11{background:linear-gradient(180deg,rgba(49,16,66,.92),rgba(15,7,28,.94))!important;border-color:#f472b6!important}

/* ===== menu de pausa em abas ===== */
#pause{display:block!important;place-items:unset;background:none!important;padding:0!important;overflow:hidden}
#pause[hidden]{display:none!important}
#pause .p45sm{position:absolute;inset:0;pointer-events:none;background:rgba(4,1,10,.35);backdrop-filter:blur(6px) saturate(.8);-webkit-backdrop-filter:blur(6px) saturate(.8)}
#pause .p45sm::before,#pause .p45sm::after{content:"";position:absolute;left:-12vw;top:-10vh;width:74vw;height:120vh;filter:blur(38px);
 background:radial-gradient(42% 30% at 30% 22%,rgba(59,15,112,.9),transparent 70%),radial-gradient(38% 34% at 22% 62%,rgba(28,10,54,.95),transparent 72%),radial-gradient(30% 26% at 46% 82%,rgba(91,33,182,.55),transparent 70%),radial-gradient(60% 60% at 18% 50%,rgba(6,2,14,.96),transparent 80%);
 animation:p45dr 9s ease-in-out infinite alternate}
#pause .p45sm::after{opacity:.65;animation-duration:13s;animation-direction:alternate-reverse;
 background:radial-gradient(26% 20% at 52% 30%,rgba(124,58,237,.45),transparent 70%),radial-gradient(24% 22% at 40% 70%,rgba(76,29,149,.6),transparent 70%),radial-gradient(18% 14% at 60% 55%,rgba(168,85,247,.25),transparent 70%)}
@keyframes p45dr{to{translate:3vw -2vh;scale:1.06}}
#pause .p45sm i{position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,1,10,.7) 0%,rgba(4,1,10,.45) 26%,rgba(4,1,10,0) 48%)}
#pause .card.p45{position:absolute!important;left:max(4.2vw,28px);top:50%;translate:0 -50%;width:min(31vw,540px);min-width:360px;max-width:none!important;max-height:94vh;overflow-y:auto;overflow-x:hidden;padding:6px 14px 6px 4px!important;
 text-align:center;background:none!important;border:0!important;box-shadow:none!important;color:#e9e2ff;font-family:var(--body,'Segoe UI',sans-serif);scrollbar-width:thin;scrollbar-color:#6d28d9 transparent;animation:p45in .45s cubic-bezier(.16,1,.3,1)}
#pause .card.p45::before,#pause .card.p45::after{display:none!important;content:none!important}
@keyframes p45in{from{opacity:0;translate:-30px -50%}}
#pause .p45 .tg{display:flex;align-items:center;gap:12px;width:100%;font:700 11px/1 var(--display);letter-spacing:.38em;color:#e9c46a;text-shadow:0 0 10px rgba(251,191,36,.4);white-space:nowrap}
#pause .p45 .tg i{flex:1;height:1px;background:linear-gradient(90deg,transparent,#c9a24d);position:relative}
#pause .p45 .tg i:last-child{background:linear-gradient(90deg,#c9a24d,transparent)}
#pause .p45 .tg i::after{content:"";position:absolute;top:-3px;width:6px;height:6px;background:#fbbf24;transform:rotate(45deg);box-shadow:0 0 6px #fbbf24}
#pause .p45 .tg i:first-child::after{right:-1px}#pause .p45 .tg i:last-child::after{left:-1px}
#pause .p45 h1{margin:16px 0 4px;font:700 46px/1 var(--display)!important;letter-spacing:.24em;color:#fff;text-shadow:0 0 22px rgba(168,85,247,.9),0 0 4px #c4b5fd}
#pause .p45 .sb{font:italic 600 22px/1.1 var(--serif,Georgia,serif);letter-spacing:.1em;background:linear-gradient(180deg,#fff7d6,#fbbf24 55%,#b7791f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px rgba(251,191,36,.4))}
#pause .p45 .rd{display:flex;align-items:center;gap:8px;width:80%;margin:14px auto 16px}
#pause .p45 .rd i{flex:1;height:1px;background:linear-gradient(90deg,transparent,#c9a24d,transparent)}
#pause .p45 .rd b{width:9px;height:9px;transform:rotate(45deg);border:1px solid #fbbf24;box-shadow:0 0 8px #fbbf24}
#pause .p45 .rd b+b{width:5px;height:5px;background:#fbbf24}
#pause .p45 .tabs{display:flex;justify-content:center;flex-wrap:wrap;gap:0;margin-bottom:12px}
#pause .p45 .tab{position:relative;background:none;border:0;cursor:pointer;font:700 12px/1 var(--display);letter-spacing:.26em;color:rgba(233,224,255,.6);padding:10px 24px;transition:color .2s,text-shadow .2s}
#pause .p45 .tab::before,#pause .p45 .tab::after{content:"";position:absolute;top:50%;width:5px;height:5px;margin-top:-3px;border:1px solid #c9a24d;transform:rotate(45deg);transition:transform .35s cubic-bezier(.16,1,.3,1),background .2s,box-shadow .2s;opacity:.7}
#pause .p45 .tab::before{left:8px}#pause .p45 .tab::after{right:8px}
#pause .p45 .tab:hover{color:#fff;text-shadow:0 0 12px rgba(168,85,247,.9)}
#pause .p45 .tab.on{color:#fde68a;text-shadow:0 0 12px rgba(251,191,36,.6)}
#pause .p45 .tab.on::before,#pause .p45 .tab.on::after{transform:rotate(225deg);background:#fbbf24;box-shadow:0 0 8px #fbbf24;opacity:1}
#pause .p45 .pn{display:none;flex-direction:column;gap:0;text-align:left;animation:p45pn .35s cubic-bezier(.16,1,.3,1)}
#pause .p45 .pn.on{display:flex}
#pause .p45 .pn[data-p="jogo"]{align-items:center;text-align:center;gap:2px}
@keyframes p45pn{from{opacity:0;translate:-14px 0}}
#pause .p45 .ring{padding:2px;margin:4px 0 12px;background:linear-gradient(180deg,#fff1c2,#fbbf24 45%,#a16207);clip-path:polygon(22px 0,calc(100% - 22px) 0,100% 50%,calc(100% - 22px) 100%,22px 100%,0 50%);filter:drop-shadow(0 0 14px rgba(139,92,246,.55))}
#pause .p45 #resumeBtn{display:block;position:relative;isolation:isolate;margin:0;font:700 15px/1 var(--display);letter-spacing:.24em;color:#fff4d6;text-shadow:0 0 10px rgba(251,191,36,.7);background:#0b0418;border:0;box-shadow:none;padding:19px 46px;cursor:pointer;clip-path:polygon(21px 0,calc(100% - 21px) 0,100% 50%,calc(100% - 21px) 100%,21px 100%,0 50%);overflow:hidden}
#pause .p45 #resumeBtn::before,#pause .p45 #resumeBtn::after{content:"";position:absolute;z-index:-1;top:auto;left:auto;right:auto;width:auto;height:auto;margin:0;filter:none;clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
#pause .p45 #resumeBtn::before{inset:3px;background:#e9c46a}
#pause .p45 #resumeBtn::after{inset:4px;background:radial-gradient(ellipse at 50% 0%,#6d28d9,#3b0f70 55%,#1c0a36)}
#pause .p45 #resumeBtn:hover{color:#fff;filter:brightness(1.15)}
#pause .p45 .cb{position:relative;background:none;border:0;cursor:pointer;font:700 13px/1 var(--display);letter-spacing:.24em;color:rgba(233,224,255,.75);padding:11px 36px;margin:0;transition:color .2s,letter-spacing .3s cubic-bezier(.16,1,.3,1),text-shadow .2s}
#pause .p45 .cb::before,#pause .p45 .cb::after{content:"";position:absolute;top:50%;width:6px;height:6px;margin-top:-3px;border:1px solid #c9a24d;transform:rotate(45deg);transition:transform .35s cubic-bezier(.16,1,.3,1),background .2s,box-shadow .2s}
#pause .p45 .cb::before{left:12px}#pause .p45 .cb::after{right:12px}
#pause .p45 .cb:hover:not(:disabled){color:#fff;letter-spacing:.3em;text-shadow:0 0 12px rgba(168,85,247,.9)}
#pause .p45 .cb:hover:not(:disabled)::before,#pause .p45 .cb:hover:not(:disabled)::after{transform:rotate(225deg);background:#fbbf24;box-shadow:0 0 8px #fbbf24}
#pause .p45 .cb.dg{color:rgba(252,165,165,.85)}
#pause .p45 .cb.dg::before,#pause .p45 .cb.dg::after{border-color:#ef4444}
#pause .p45 .cb.dg:hover{color:#fff;text-shadow:0 0 12px rgba(239,68,68,.9)}
#pause .p45 .cb.dg:hover::before,#pause .p45 .cb.dg:hover::after{background:#ef4444;box-shadow:0 0 8px #ef4444}
#pause .p45 .cb:disabled{opacity:.32;cursor:not-allowed}
#pause .p45 .rw{display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px 14px;padding:9px 0;border-bottom:1px solid rgba(201,162,77,.12);font:600 13px/1.3 var(--body);color:#e9e2ff}
#pause .p45 .rw small{display:block;font:400 11px/1.3 var(--body);color:rgba(196,181,253,.6)}
#pause .p45 .rw .v{font:700 12px/1 var(--display);color:#fde68a;min-width:46px;text-align:right;font-variant-numeric:tabular-nums}
#pause .p45 .rw input[type=range]{grid-column:1/-1;width:100%;accent-color:#a855f7;height:4px;cursor:pointer}
#pause .p45 .sg{display:flex;flex-wrap:wrap;gap:3px;justify-content:flex-end}
#pause .p45 .sg button{background:rgba(59,15,112,.35);border:1px solid rgba(201,162,77,.3);color:#cfc3f5;padding:7px 9px;font:700 10px/1 var(--display);letter-spacing:.12em;cursor:pointer;transition:all .2s}
#pause .p45 .sg button:hover{border-color:#fbbf24;color:#fff}
#pause .p45 .sg[data-k45="part"] button{font-family:var(--body);font-size:11px}
#pause .p45 .sg button.on{background:linear-gradient(180deg,#7c3aed,#3b0f70);border-color:#fbbf24;color:#fff;box-shadow:0 0 10px rgba(168,85,247,.6)}
#pause .p45 .nt{font:500 12px/1.5 var(--body);color:rgba(196,181,253,.6);text-align:center;margin-top:14px}
@media (max-width:900px){#pause .card.p45{width:88vw;min-width:0}}
`}));

// ---------- fumaça por chefe ----------
const boss=$('boss');
const SMOKE=['smoke-cosmic','smoke-aethelgard','smoke-vaelis','smoke-apeiron','smoke-aethelis','smoke-zenith','smoke-devourer','smoke-null','smoke-omega','smoke-xeroc','smoke-vaelen'];
const SMAP={aethelgard:'smoke-aethelgard',vaelis:'smoke-vaelis',apeiron:'smoke-apeiron',aethelis:'smoke-aethelis',xm99:'smoke-zenith',devorador:'smoke-devourer',null:'smoke-null',omega:'smoke-omega',xeroc:'smoke-xeroc',vaelen:'smoke-vaelen'};
let smokeCur='';
function smokeTick(){const B=G.boss;let c='smoke-cosmic';if(B&&SMAP[B.id]){c=SMAP[B.id];if(B.id==='xeroc'&&typeof END!=='undefined'&&END.phase!=='XEROC_FIGHT')c='smoke-cosmic';}
 if(c!==smokeCur||!boss.classList.contains(c)){boss.classList.remove(...SMOKE);boss.classList.add(c);smokeCur=c;}}
window.applyBossSmokeTheme=id=>{boss.classList.remove(...SMOKE);boss.classList.add(SMAP[String(id||'').toLowerCase()]||'smoke-cosmic');};

// ---------- guia de controles ----------
const hud=$('hud');
const K1=[['SHIFT','Dash'],['BOT. DIR.','Bloquear/Parry'],['ESPAÇO','Pular / Voar'],['R','Raiva (+50%)'],['V','Adrenalina (3×)'],['P / ESC','Pausar']];
const K2=[['E','Interagir'],['F','Liga/desliga voo'],['Q','Mirar'],['T','Travar alvo'],['G','Ressonância'],['H','Ascensão'],['X','Secundário'],['Z','Salto'],['1–6','Armas'],['8 9 0 B','Fusões'],['TAB','Gauntlet'],['J','Atalhos']];
const kd=L=>L.map(([k,t])=>`<div><kbd>${k}</kbd>${t}</div>`).join('');
hud.insertAdjacentHTML('beforeend',`<div id="c45dock"><span class="st a">✦</span><span class="st b">✦</span><div class="g">${kd(K1)}</div><div class="g g2" id="c45x">${kd(K2)}</div><div class="tg" id="c45tg"></div></div><div id="f45fps"></div>`);
const dock=$('c45dock'),extra=$('c45x'),tg=$('c45tg');
let extraOn=CFG.hints==='full';
function dockSync(){dock.classList.toggle('hid',CFG.hints==='hidden');extra.style.display=extraOn?'':'none';tg.innerHTML=extraOn?'<kbd>J</kbd> MENOS ATALHOS':'<kbd>J</kbd> MAIS ATALHOS';}
dockSync();

// ---------- Gauntlet retrátil + patente ----------
const gau=$('gauntlet'),gh4=gau&&gau.querySelector('h4');
if(gh4){gh4.innerHTML='<span>GAUNTLET PRIMORDIAL</span><kbd>TAB</kbd>';gau.insertAdjacentHTML('beforeend','<div id="g45rank"><span>NÊMESIS VAELEN</span><b id="g45rk">PATENTE I</b></div>');}
const ROM=['I','II','III','IV','V','VI','VII'];
function rankTick(){const e=$('g45rank');if(!e)return;const met=LS.get('vaelen_met')==='1';e.classList.toggle('on',met);if(met){const r=Math.min(6,parseInt(LS.get('vaelen_rank'))||0);const t='PATENTE '+ROM[r];const b=$('g45rk');if(b.textContent!==t)b.textContent=t;}}

// ---------- teclas: J (atalhos) e TAB (Gauntlet) ----------
const busy=()=>(typeof SHOP!=='undefined'&&SHOP.open)||(typeof UF!=='undefined'&&UF.open)||(typeof TPU!=='undefined'&&TPU.open)||(typeof DLG!=='undefined'&&DLG.on);
addEventListener('keydown',e=>{if(!started||paused||e.repeat||busy())return;
 if(e.code==='KeyJ'){extraOn=!extraOn;if(CFG.hints==='hidden'){CFG.hints='compact';}dockSync();}
 else if(e.code==='Tab'&&gau){e.preventDefault();gau.classList.toggle('c45col');}});

// ---------- FPS ----------
const fpsEl=$('f45fps');let fN=0,fT=performance.now();
{const rv=renderViews;renderViews=function(){fN++;const now=performance.now();if(now-fT>=500){if(CFG.showFps){const f=fN*1000/(now-fT);fpsEl.textContent=Math.round(f)+' FPS · '+(1000/Math.max(1,f)).toFixed(1)+' ms';}fN=0;fT=now;}return rv.apply(this,arguments);};}

// ---------- Fragmentos: pisca ao ganhar ----------
let lastSh=null;
function shardTick(){if(typeof ECO==='undefined')return;const n=ECO.shards;if(lastSh!==null&&n>lastSh){const s=$('shards');if(s){s.classList.remove('s45bump');void s.offsetWidth;s.classList.add('s45bump');}}lastSh=n;}

// ---------- partículas (densidade) ----------
{const e0=emit;emit=function(){if(CFG.part<.999&&Math.random()>CFG.part)return;return e0.apply(this,arguments);};}
// ---------- sombras ----------
let shCur=null;
function shadowApply(){const v=CFG.shadow||'soft';if(v===shCur)return;shCur=v;renderer.shadowMap.enabled=v!=='off';renderer.shadowMap.type=v==='sharp'?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
 scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.needsUpdate=true;});});}

// ---------- tick do HUD ----------
{const uh=updateHUD;updateHUD=function(dt){const r=uh.apply(this,arguments);try{smokeTick();rankTick();shardTick();fpsEl.classList.toggle('on',!!CFG.showFps);}catch(e){}return r;};}

// =====================================================================
//  MENU DE PAUSA
// =====================================================================
const card=$('pause').querySelector('.card'),resume=$('resumeBtn');
card.classList.add('p45');
const sl=(k,lab,min,max,st,fm,sm)=>`<div class="rw"><span>${lab}${sm?`<small>${sm}</small>`:''}</span><span class="v" data-v45="${k}"></span><input type="range" data-k45="${k}" data-f="${fm}" min="${min}" max="${max}" step="${st}"></div>`;
const sg=(k,lab,opts,sm)=>`<div class="rw"><span>${lab}${sm?`<small>${sm}</small>`:''}</span><div class="sg" data-k45="${k}">${opts.map(o=>`<button data-o="${o[0]}">${o[1]}</button>`).join('')}</div></div>`;
const ONOFF=[['1','LIGADO'],['0','DESLIGADO']];
$('pause').insertBefore(Object.assign(document.createElement('div'),{className:'p45sm',innerHTML:'<i></i>'}),card);
card.innerHTML=`<div class="tg"><i></i><span>O FIRMAMENTO AGUARDA</span><i></i></div>
<h1>PAUSADO</h1><div class="sb">O cosmos espera por ti</div>
<div class="rd"><i></i><b></b><b></b><b></b><i></i></div>
<nav class="tabs"><button class="tab on" data-t="jogo">JOGO</button><button class="tab" data-t="graf">GRÁFICOS</button><button class="tab" data-t="audio">ÁUDIO</button><button class="tab" data-t="comb">COMBATE</button></nav>
<section class="pn on" data-p="jogo"><div class="ring"><div id="p45res"></div></div>
 <button class="cb" id="p45restart">REINICIAR BATALHA ATUAL</button>
 <button class="cb" id="p45unstuck">VOLTAR À PLATAFORMA CENTRAL</button>
 <button class="cb dg" id="p45title">RETORNAR À TELA DE TÍTULO</button>
 <div class="nt" id="p45note">O progresso fica salvo.</div></section>
<section class="pn" data-p="graf">
 ${sg('gp','Qualidade Geral (Preset)',[['low','BAIXO'],['medium','MÉDIO'],['high','ALTO'],['ultra','ULTRA']])}
 ${sl('res','Escala de Resolução',50,100,5,'%','menos = mais FPS em placas integradas')}
 ${sg('shim','Rios de Shimmer & Shaders',[['simple','SIMPLES'],['full','PRISMÁTICO']])}
 ${sg('part','Partículas & Poeira Estelar',[['0.25','25%'],['0.6','60%'],['1','100%']])}
 ${sg('bloom','Pós-Processamento (Bloom)',ONOFF)}
 ${sg('fog','Névoa Volumétrica',ONOFF)}
 ${sg('shadow','Sombras na Arena',[['off','DESLIGADAS'],['soft','SUAVES'],['sharp','NÍTIDAS']])}
 ${sg('showFps','Mostrar Contador de FPS',ONOFF)}</section>
<section class="pn" data-p="audio">
 ${sl('master','Volume Geral',0,100,1,'%')}
 ${sl('music','Música (Chefes & Vaelen)',0,100,1,'%')}
 ${sl('sfx','Efeitos Sonoros',0,100,1,'%','parry, dash, impactos')}
 ${sg('muffle','Abafar Música Quando Pausado',ONOFF,'a música continua baixinha em vez de parar')}</section>
<section class="pn" data-p="comb">
 ${sl('shake','Tremor de Câmera',0,150,10,'%')}
 ${sl('sens','Sensibilidade da Câmera',.2,2.5,.05,'x')}
 ${sg('hitstop','Hit-Stop (congelar no golpe)',ONOFF)}
 ${sg('hints','Guia de Atalhos na Tela',[['compact','COMPACTO'],['full','COMPLETO'],['hidden','OCULTO']])}
 ${sg('dmg','Números de Dano',[['compact','COMPACTO'],['full','COMPLETO']])}</section>`;
// o botão CONTINUAR original (com o onclick da base) vai para a aba JOGO
resume.className='';resume.textContent='CONTINUAR  [P / ESC]';$('p45res').replaceWith(resume);
const q=s=>card.querySelector(s),qa=s=>card.querySelectorAll(s);
qa('.tab').forEach(b=>b.onclick=()=>{qa('.tab').forEach(x=>x.classList.toggle('on',x===b));qa('.pn').forEach(p=>p.classList.toggle('on',p.dataset.p===b.dataset.t));click();});
const click=()=>{try{if(AU.ctx)tone('triangle',1200,1200,.05,.03);}catch(e){}};
const fmtV=(v,f)=>f==='x'?(+v).toFixed(2)+'x':Math.round(v)+'%';
function sync(){qa('input[data-k45]').forEach(i=>{const k=i.dataset.k45;i.value=CFG[k];q(`[data-v45="${k}"]`).textContent=fmtV(CFG[k],i.dataset.f);});
 qa('.sg').forEach(s=>{const k=s.dataset.k45;let v=CFG[k];if(typeof v==='boolean')v=v?'1':'0';s.querySelectorAll('button').forEach(b=>b.classList.toggle('on',String(v)===b.dataset.o));});}
const GP={low:{res:55,shim:'simple',part:.25,bloom:false,fog:false,shadow:'off'},medium:{res:75,shim:'simple',part:.6,bloom:true,fog:true,shadow:'off'},
 high:{res:100,shim:'full',part:.6,bloom:true,fog:true,shadow:'soft'},ultra:{res:100,shim:'full',part:1,bloom:true,fog:true,shadow:'sharp'}};
const GKEYS=['res','shim','part','bloom','fog','shadow'];
function changed(k){if(GKEYS.includes(k)&&k!=='gp'){CFG.gp='custom';CFG.preset='custom';}
 save();applyU();shadowApply();dockSync();sync();}
qa('input[data-k45]').forEach(i=>i.oninput=()=>{CFG[i.dataset.k45]=+i.value;changed(i.dataset.k45);});
qa('.sg').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=s.dataset.k45,o=b.dataset.o;
 if(['bloom','fog','hitstop','showFps','muffle'].includes(k))CFG[k]=o==='1';else if(k==='part')CFG[k]=+o;else CFG[k]=o;
 if(k==='gp'){Object.assign(CFG,GP[o]);CFG.preset='custom';save();applyU();shadowApply();sync();}
 else{if(k==='hints')extraOn=o==='full';changed(k);}click();}));

// ---------- ações da aba JOGO ----------
function canRestart(){const B=G.boss;if(!B||B.dying||P.dead)return false;if(B.id==='xeroc')return false;
 if(B.id==='vaelen')return typeof window.vaelenRestart==='function';if(B.id==='omega')return typeof OM!=='undefined'&&!!OM.save;return G.idx>=0&&G.idx<=6&&G.bosses[G.idx]===B;}
function refreshJogo(){const r=q('#p45restart');r.disabled=!canRestart();r.title=r.disabled?'Sem luta para reiniciar':'';titleArm=0;q('#p45title').textContent='RETORNAR À TELA DE TÍTULO';q('#p45note').textContent='O progresso fica salvo.';}
function unpause(){setPaused(false);if(lockSupported&&!lockFailed)canvas.requestPointerLock();}
q('#p45restart').onclick=()=>{if(!canRestart())return;const B=G.boss;unpause();clearBullets();clearCombatFx();try{if(B.K&&B.K.cancel)B.K.cancel();if(B.cleanup)B.cleanup();}catch(e){}
 if(B.id==='vaelen'){window.vaelenRestart();return;}
 if(B.id==='omega'){const idx=OM.save.idx;B.active=false;G.boss=null;G.idx=idx;OM.save=null;omBegin();return;}
 B.active=false;G.boss=null;beginBoss(G.idx);};
q('#p45unstuck').onclick=()=>{unpause();const hp=P.hp,fl=P.fly;placePlayer();P.hp=hp;P.fly=fl;P.inv=Math.max(P.inv||0,1.5);toast('REPOSICIONADO<small>Plataforma Central</small>',1.6);};
let titleArm=0;
q('#p45title').onclick=()=>{if(!titleArm){titleArm=1;q('#p45title').textContent='CLIQUE DE NOVO PARA CONFIRMAR';q('#p45note').textContent='A luta atual será perdida (o progresso dos selos fica salvo).';return;}location.reload();};

// ---------- pausa: abre na aba JOGO e (opcional) abafa a música em vez de parar ----------
window.U44MUF=1;
{const sp=setPaused;setPaused=function(v){const r=sp.apply(this,arguments);try{
 if(v){sync();refreshJogo();if(CFG.muffle){window.U44MUF=.22;const FT=window.FT30||{};for(const k in FT){const F=FT[k];if(F.on&&F.el&&F.el.paused)F.el.play().catch(()=>{});}}}
 else window.U44MUF=1;
 if(U&&U.applyAudio)U.applyAudio();}catch(e){}return r;};}

sync();shadowApply();
window.U45={CFG,sync,dockSync};
}
