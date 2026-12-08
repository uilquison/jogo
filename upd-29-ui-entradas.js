'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 29 — ANIMAÇÕES DE ENTRADA DA UI (complementa o upd-17, que já faz o deslize do HUD,
//  a barra de voo e a abertura padrão das barras de chefe)
//  · Raiva / Adrenalina: a varredura luminosa do upd-17 usava box-shadow, cortado pelo clip-path da barra
//    (nunca aparecia). Agora é uma faixa de luz que atravessa a barra + brilho na linha ao travar.
//  · CÉLULAS DE DASH (novas): 4 células violeta na caixa de status mostram a recarga do dash; travadas em
//    vermelho quando o dash está desligado (Null: ERR_01 / sequestro). Entram em cascata (0,06 s, 1,3 → 1).
//  · Barra do Null Avatar: além dos 3 quadros de glitch, um olho violeta abre no centro e voa para o emblema.
//  · Barra do Xeroc: Estágio 1 (início da luta) — correntes vermelhas batem sobre a moldura;
//    Estágio 2 (depois da cutscene dos 50%) — clarão branco-dourado a partir da máscara central.
// =====================================================================
{
const E='cubic-bezier(.16,1,.3,1)';
uDoc(`
/* Raiva / Adrenalina: varredura luminosa */
#stats .bar .u29sw{position:absolute;inset:0;pointer-events:none;opacity:0;z-index:2;background:linear-gradient(90deg,transparent 30%,var(--swc) 50%,transparent 70%);background-size:250% 100%;mix-blend-mode:screen}
#stats .bar.rage .u29sw{--swc:rgba(255,120,120,1)}#stats .bar.adr .u29sw{--swc:rgba(150,245,255,1)}
.hud.u17in #stats .bar.rage .u29sw{animation:u29sweep .7s .35s ease-out both}
.hud.u17in #stats .bar.adr .u29sw{animation:u29sweep .7s .45s ease-out both}
@keyframes u29sweep{0%{opacity:1;background-position:100% 0}80%{opacity:1}100%{opacity:0;background-position:0% 0}}
.hud.u17in #stats .row:nth-child(3){animation:u17inL .35s .1s ${E} both,u29glowR .8s .35s ease-out}
.hud.u17in #stats .row:nth-child(4){animation:u17inL .35s .15s ${E} both,u29glowC .8s .45s ease-out}
@keyframes u29glowR{35%{filter:drop-shadow(0 0 7px rgba(255,60,80,.95))}}
@keyframes u29glowC{35%{filter:drop-shadow(0 0 7px rgba(60,230,255,.95))}}
/* Células de dash */
#stats .u29cells{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;height:12px}
#stats .u29cells i{position:relative;background:rgba(6,4,20,.9);clip-path:polygon(4px 0,100% 0,calc(100% - 4px) 100%,0 100%);overflow:hidden}
#stats .u29cells i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#5b21b6,#a855f7 55%,#e9d5ff);transform-origin:left;transform:scaleX(var(--k,1))}
#stats .u29cells.lock i::after{background:repeating-linear-gradient(45deg,#7f1d1d 0 3px,#3b0a0a 3px 6px);transform:none}
#u29dk{color:#c4b5fd}#u29dk.cool{color:#6b6390}
.hud.u17in #stats .u29cells i{animation:u17snap .3s ${E} both}
.hud.u17in #stats .u29cells i:nth-child(2){animation-delay:.06s}.hud.u17in #stats .u29cells i:nth-child(3){animation-delay:.12s}.hud.u17in #stats .u29cells i:nth-child(4){animation-delay:.18s}
/* Null: olho violeta abrindo no centro e voando para o emblema */
.u29eye{position:absolute;left:50%;top:50%;width:96px;height:58px;z-index:6;pointer-events:none;transform:translate(-50%,-50%) scale(1.6,0);filter:drop-shadow(0 0 10px #a855f7) drop-shadow(0 0 22px #7c3aed);animation:u29eye .95s steps(24) both}
.u29eye svg{width:100%;height:100%;display:block}
@keyframes u29eye{0%{opacity:0;transform:translate(-50%,-50%) scale(1.7,0)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.7,.12)}40%{transform:translate(-50%,-50%) scale(1.7,1.25)}62%{opacity:1;transform:translate(-50%,-50%) scale(1.5,1)}100%{opacity:.2;transform:translate(calc(-50% + var(--to,-300px)),-50%) scale(.55,.55)}}
#boss.u29nu .hbL{animation:u29late .95s linear both}
@keyframes u29late{0%,85%{opacity:0}100%{opacity:1}}
/* Xeroc · Estágio 1: correntes vermelhas */
.u29ch{position:absolute;top:50%;height:12px;margin-top:-6px;z-index:6;pointer-events:none;opacity:0;
 background:radial-gradient(ellipse 7px 4px at 7px 50%,transparent 55%,#ff4747 60% 82%,transparent 87%) 0 0/24px 12px repeat-x,linear-gradient(90deg,transparent 0 14px,#d11 14px 24px) 0 50%/24px 3px repeat-x;
 filter:drop-shadow(0 0 4px #ff1a1a) drop-shadow(0 0 10px rgba(255,0,0,.7));animation:u29chain .9s cubic-bezier(.5,0,1,.5) both}
@keyframes u29chain{0%{opacity:0;transform:translateY(-70px) rotate(var(--r0))}12%{opacity:1}38%{transform:translateY(0) rotate(var(--r1))}46%{transform:translateY(-6px) rotate(var(--r1))}54%{transform:translateY(0) rotate(var(--r1))}80%{opacity:1}100%{opacity:0;transform:translateY(2px) rotate(var(--r1))}}
#boss.u29x1 .hbWrap{animation:u29slam .9s linear both}
@keyframes u29slam{0%,30%{translate:0 0}34%{translate:-5px 3px}38%{translate:4px -2px}42%{translate:-3px 1px}46%{translate:0 0}50%{translate:3px 2px}54%{translate:-2px -1px}58%,100%{translate:0 0}}
/* Xeroc · Estágio 2: clarão branco-dourado da máscara */
#boss.u29x2{animation:u29xer2 .9s ${E} both}
@keyframes u29xer2{0%{opacity:0;scale:.55 1;filter:brightness(3) drop-shadow(0 0 30px #fff3c4)}35%{opacity:1;scale:1 1}100%{filter:none}}
.u29fl{position:absolute;left:50%;top:-30px;width:80px;height:80px;margin:-40px 0 0 -40px;z-index:7;pointer-events:none;border-radius:50%;
 background:radial-gradient(circle,#fff 0 18%,rgba(255,236,170,.95) 32%,rgba(255,196,60,.45) 55%,transparent 72%);mix-blend-mode:screen;animation:u29flare 1s ease-out both}
.u29fl::after{content:"";position:absolute;inset:-60%;border-radius:50%;background:repeating-conic-gradient(rgba(255,244,200,.55) 0 4deg,transparent 4deg 22deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 70%);mask:radial-gradient(circle,#000 20%,transparent 70%);animation:u29rays 1s linear both}
@keyframes u29flare{0%{transform:scale(.2);opacity:1}45%{opacity:1}100%{transform:scale(9);opacity:0}}
@keyframes u29rays{to{rotate:40deg}}
`);

// ---------- Raiva / Adrenalina ----------
document.querySelectorAll('#stats .bar.rage,#stats .bar.adr').forEach(b=>b.insertAdjacentHTML('beforeend','<b class="u29sw"></b>'));

// ---------- Células de dash ----------
$('stats').insertAdjacentHTML('beforeend','<div class="row u29dash"><span class="lab">DASH</span><div class="u29cells" id="u29cells"><i></i><i></i><i></i><i></i></div><kbd id="u29dk">SHIFT</kbd></div>');
const cellsEl=$('u29cells'),cells=[...cellsEl.children],dk=$('u29dk');let cdMax=.55,cdPrev=0,lockPrev=null,kPrev=-1;
U_TICKS.push(function u29Dash(){const cd=Math.max(0,P.dashCd||0);if(cd>cdPrev+1e-3)cdMax=Math.max(.05,cd);cdPrev=cd;
 const NPg=window.NP,lock=!!((typeof NU!=='undefined'&&NU.corr>=1&&uBossOn('null'))||(NPg&&NPg.hij));
 const k=lock?0:clamp(1-cd/cdMax,0,1);
 if(lock!==lockPrev){lockPrev=lock;cellsEl.classList.toggle('lock',lock);dk.classList.toggle('lockd',lock);}
 if(Math.abs(k-kPrev)>.005){kPrev=k;cells.forEach((c,i)=>c.style.setProperty('--k',clamp(k*4-i,0,1).toFixed(3)));dk.classList.toggle('cool',k<1&&!lock);}});

// ---------- aberturas especiais das barras de chefe ----------
const boss=$('boss');let on=false;
const wrapOf=()=>boss.querySelector('.hbWrap');
const EYE=`<svg viewBox="0 0 100 60"><path d="M4 30 Q50 -6 96 30 Q50 66 4 30Z" fill="#05000a" stroke="#a855f7" stroke-width="3"/><circle cx="50" cy="30" r="19" fill="#7c3aed"/><circle cx="50" cy="30" r="13" fill="#c4b5fd" opacity=".55"/><circle cx="50" cy="30" r="9" fill="#000"/><circle cx="44" cy="24" r="3" fill="#fff"/></svg>`;
function later(fn,ms){setTimeout(fn,ms);}
function nullOpen(){const w=wrapOf();if(!w)return;const W=w.clientWidth||600;const e=document.createElement('div');e.className='u29eye';e.innerHTML=EYE;e.style.setProperty('--to',(-(W/2+32))+'px');w.appendChild(e);
 boss.classList.add('u29nu');later(()=>{e.remove();boss.classList.remove('u29nu');},1000);}
function xerocStage1(){const w=wrapOf();if(!w)return;const W=w.clientWidth||600;
 [[-.04,.62,-16,-7,0],[.42,.62,14,6,.08],[.16,.7,-4,-1,.16]].forEach(([x,len,r0,r1,dl])=>{const c=document.createElement('i');c.className='u29ch';c.style.left=(x*W|0)+'px';c.style.width=(len*W|0)+'px';
  c.style.setProperty('--r0',r0+'deg');c.style.setProperty('--r1',r1+'deg');c.style.animationDelay=dl+'s';w.appendChild(c);later(()=>c.remove(),1200);});
 boss.classList.add('u29x1');if(typeof sfx==='function')later(()=>{try{sfx('heavy');}catch(_){}},330);later(()=>boss.classList.remove('u29x1'),1000);}
function xerocStage2(){const w=wrapOf();if(!w)return;boss.classList.remove('u17bxer');void boss.offsetWidth;boss.classList.add('u29x2');
 const f=document.createElement('div');f.className='u29fl';w.appendChild(f);later(()=>{f.remove();boss.classList.remove('u29x2');},1050);}
// roda depois do observador do upd-17 (registrado antes): o tema do upd-28 já foi aplicado neste mesmo quadro
new MutationObserver(()=>{if(boss.hidden){on=false;return;}if(on)return;on=true;const B=G.boss;if(!B)return;
 if(B.id==='null'&&boss.classList.contains('hb-nu'))nullOpen();
 else if(B.id==='xeroc'&&END.phase==='XEROC_FIGHT'){if(B.phase>=2)xerocStage2();else xerocStage1();}}).observe(boss,{attributes:true,attributeFilter:['hidden']});
window.U29=true;
}
