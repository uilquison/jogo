'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 28 — BARRAS DE VIDA TEMÁTICAS DOS CHEFES
//  Cada chefe ganha moldura, emblemas, preenchimento animado e reações próprias:
//  Aethelgard (relógio e engrenagens) · Vaelis-00 (sinal CRT) · Apeiron (obelisco e estilhaços em órbita)
//  Aethelis (asas, gemas e ondas sonoras) · XM-99 (chassi tático, núcleo prismático e travas de fase)
//  Devorador (segmentos que racham) · Null Avatar (rasgo de sombra, olho e glitch contínuo)
//  Xeroc (ouro e marfim, máscara, asas de luz) — SÓ na luta (END.phase==='XEROC_FIGHT'), nunca no final ruim.
//  Como funciona: embrulha updateHUD; o preenchimento deixa de usar scaleX (que achatava as texturas) e passa a
//  ser recortado por clip-path com as variáveis --hp / --chip. A camada .hbCv (canvas) desenha a textura viva.
//  Chefe sem tema (ou Xeroc fora da luta) continua com a barra padrão.
// =====================================================================
{
const boss=$('boss'),bar=boss.querySelector('.bbar'),nameEl=$('bossName'),titleEl=$('bossTitle'),hpEl=$('bossHp');
const wrap=document.createElement('div');wrap.className='hbWrap';bar.parentNode.insertBefore(wrap,bar);wrap.appendChild(bar);
wrap.insertAdjacentHTML('afterbegin','<div class="hbFrame"></div>');
wrap.insertAdjacentHTML('beforeend','<div class="hbL"></div><div class="hbR"></div><div class="hbC"></div><div class="hbFx"></div>');
bar.insertAdjacentHTML('beforeend','<canvas class="hbCv" width="600" height="18"></canvas><b class="hbTip"></b>');
const frame=wrap.querySelector('.hbFrame'),eL=wrap.querySelector('.hbL'),eR=wrap.querySelector('.hbR'),eC=wrap.querySelector('.hbC'),fx=wrap.querySelector('.hbFx'),
 cv=bar.querySelector('.hbCv'),cx=cv.getContext('2d'),tip=bar.querySelector('.hbTip');
const P=v=>v.toFixed(1);

// ---------- peças em SVG ----------
function gearSvg(n,f,s){let d='';const N=n*2;for(let i=0;i<N;i++){const r=i%2?37:47,e=.1*(i%2?-1:1),a0=i/N*6.2832+e,a1=(i+1)/N*6.2832-e;
  d+=(i?'L':'M')+P(50+Math.cos(a0)*r)+' '+P(50+Math.sin(a0)*r)+'L'+P(50+Math.cos(a1)*r)+' '+P(50+Math.sin(a1)*r);}
 return `<svg viewBox="0 0 100 100"><path d="${d}Z" fill="${f}" stroke="${s}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="50" r="25" fill="none" stroke="${s}" stroke-width="5"/>`+
  [0,1,2,3,4,5].map(k=>`<line x1="50" y1="50" x2="${P(50+Math.cos(k*1.0472)*25)}" y2="${P(50+Math.sin(k*1.0472)*25)}" stroke="${s}" stroke-width="4"/>`).join('')+`<circle cx="50" cy="50" r="9" fill="${s}"/></svg>`;}
const CLOCK=`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#f3e2b3" stroke="#8a5a1c" stroke-width="7"/><circle cx="50" cy="50" r="37" fill="none" stroke="#c8942e" stroke-width="1.5"/>`+
 Array.from({length:12},(_,i)=>{const a=i/12*6.2832;return `<line x1="${P(50+Math.sin(a)*37)}" y1="${P(50-Math.cos(a)*37)}" x2="${P(50+Math.sin(a)*32)}" y2="${P(50-Math.cos(a)*32)}" stroke="#5a3a12" stroke-width="${i%3?1.5:3}"/>`;}).join('')+
 `<g font-family="Georgia,serif" font-size="12" font-weight="700" fill="#4a2c0a" text-anchor="middle"><text x="50" y="27">XII</text><text x="75" y="54">III</text><text x="50" y="81">VI</text><text x="25" y="54">IX</text></g>`+
 `<g class="agH"><line x1="50" y1="52" x2="50" y2="31" stroke="#2b1603" stroke-width="4.5" stroke-linecap="round"/></g><g class="agM"><line x1="50" y1="54" x2="50" y2="18" stroke="#2b1603" stroke-width="2.6" stroke-linecap="round"/></g>`+
 `<circle cx="50" cy="50" r="4.5" fill="#c8942e" stroke="#2b1603" stroke-width="1.5"/></svg>`;
const CHIP=`<svg viewBox="0 0 100 100">`+[28,42,56,70].map(v=>`<rect x="${v-3}" y="8" width="6" height="12" fill="#6b21a8"/><rect x="${v-3}" y="80" width="6" height="12" fill="#6b21a8"/><rect x="8" y="${v-3}" width="12" height="6" fill="#6b21a8"/><rect x="80" y="${v-3}" width="12" height="6" fill="#6b21a8"/>`).join('')+
 `<rect x="18" y="18" width="64" height="64" rx="6" fill="#1d0730" stroke="#b026ff" stroke-width="4"/><rect x="33" y="33" width="34" height="34" fill="#ff2bd6" opacity=".85"/><rect x="42" y="42" width="16" height="16" fill="#fff"/></svg>`;
const CONN=`<svg viewBox="0 0 60 100"><rect x="2" y="30" width="30" height="40" fill="#2a0b3d" stroke="#9d1cff" stroke-width="3"/><rect x="32" y="36" width="18" height="6" fill="#6b21a8"/><rect x="32" y="47" width="22" height="6" fill="#9d1cff"/><rect x="32" y="58" width="18" height="6" fill="#6b21a8"/>`+
 `<line x1="17" y1="30" x2="17" y2="6" stroke="#9d1cff" stroke-width="3"/><circle class="vaBlk" cx="17" cy="5" r="4.5" fill="#ff2bd6"/></svg>`;
const WING=(f,s,l)=>`<svg viewBox="0 0 120 60"><path d="M118 30 C92 6 54 -2 4 6 C28 13 42 18 54 24 C34 21 18 23 4 30 C18 33 36 35 54 36 C42 42 28 47 4 54 C54 62 92 54 118 30Z" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/>`+
 `<path d="M112 30 C84 16 50 10 18 10 M112 30 C80 29 48 30 14 30 M112 30 C84 44 52 50 18 50" fill="none" stroke="${l}" stroke-width="1.4"/></svg>`;
const VENT=c=>`<svg viewBox="0 0 30 44"><path d="M30 2 L10 2 L1 12 L1 32 L10 42 L30 42Z" fill="#14171c" stroke="#64748b" stroke-width="2.5"/>`+[11,17,23,29].map(y=>`<rect x="9" y="${y}" width="16" height="3" fill="${c}" opacity=".85"/>`).join('')+`</svg>`;
const HEX=(()=>{const V=[...Array(6)].map((_,i)=>[50+Math.cos(i*1.0472-1.5708)*44,50+Math.sin(i*1.0472-1.5708)*44]),T=[...Array(6)].map((_,i)=>[50+Math.cos(i*1.0472-1.5708)*64,50+Math.sin(i*1.0472-1.5708)*64]);
 const C=['#00e5ff','#2bff88','#c6ff3d','#ffd000','#ff7a00','#ff3dbe'],hp=V.map(v=>P(v[0])+','+P(v[1])).join(' ');
 return `<svg viewBox="0 0 100 100"><defs><clipPath id="hbHexClip"><polygon points="${hp}"/></clipPath></defs><g clip-path="url(#hbHexClip)"><g class="xmHx">`+
  T.map((v,i)=>{const w=T[(i+1)%6];return `<polygon points="50,50 ${P(v[0])},${P(v[1])} ${P(w[0])},${P(w[1])}" fill="${C[i]}"/>`;}).join('')+
  `</g></g><polygon points="${hp}" fill="none" stroke="#e2e8f0" stroke-width="6"/><polygon points="${hp}" fill="none" stroke="#0b0d10" stroke-width="2"/><circle cx="50" cy="50" r="11" fill="#fff"/></svg>`;})();
const JAW=`<svg viewBox="0 0 100 80"><g class="dvUp"><path d="M96 30 L40 24 Q14 22 4 34 L20 32 L25 39 L33 31 L40 37 L48 30 L96 38Z" fill="#1b1026" stroke="#7c3aed" stroke-width="2.5" stroke-linejoin="round"/><path d="M90 31 L44 27" stroke="#22d3ee" stroke-width="1.5"/></g>`+
 `<g class="dvLo"><path d="M96 50 L40 56 Q14 58 4 46 L20 48 L25 41 L33 49 L40 43 L48 50 L96 42Z" fill="#1b1026" stroke="#7c3aed" stroke-width="2.5" stroke-linejoin="round"/><path d="M90 49 L44 53" stroke="#22d3ee" stroke-width="1.5"/></g><circle cx="72" cy="40" r="5" fill="#22d3ee"/></svg>`;
const EYE=`<svg viewBox="0 0 100 60"><path d="M4 30 Q50 -6 96 30 Q50 66 4 30Z" fill="#05000a" stroke="#a855f7" stroke-width="3"/><circle cx="50" cy="30" r="19" fill="#7c3aed"/><circle cx="50" cy="30" r="13" fill="#c4b5fd" opacity=".55"/>`+
 `<circle class="nuPu" cx="50" cy="30" r="7" fill="#000"/><circle cx="44" cy="24" r="3" fill="#fff"/></svg>`;
const DIAM=`<svg viewBox="0 0 60 60"><g stroke="#ffe7a0" stroke-width="2" stroke-linecap="round">`+[0,1,2,3,4,5,6,7].map(i=>{const a=i*.7854;return `<line x1="${P(30+Math.cos(a)*24)}" y1="${P(30+Math.sin(a)*24)}" x2="${P(30+Math.cos(a)*30)}" y2="${P(30+Math.sin(a)*30)}"/>`;}).join('')+
 `</g><polygon points="30,5 55,30 30,55 5,30" fill="#d4a017" stroke="#fff8e1" stroke-width="3"/><polygon points="30,15 45,30 30,45 15,30" fill="#fff8e1"/><polygon points="30,23 37,30 30,37 23,30" fill="#f2b632"/></svg>`;
const MASK=`<svg viewBox="0 0 100 100"><polygon points="50,4 84,18 92,46 78,78 50,96 22,78 8,46 16,18" fill="#e8b93a" stroke="#fff3c4" stroke-width="3"/><polygon points="50,12 76,24 82,46 70,72 50,86 30,72 18,46 24,24" fill="#f6d36b"/>`+
 `<polygon points="22,42 44,37 42,48 25,50" fill="#2a1a00"/><polygon points="78,42 56,37 58,48 75,50" fill="#2a1a00"/><polygon points="50,52 54,66 50,74 46,66" fill="#b8862b"/><path d="M50 4 V30 M34 10 L42 28 M66 10 L58 28" stroke="#fff8e1" stroke-width="2"/></svg>`;
const CRACK=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 30' preserveAspectRatio='none'><polyline points='11,0 7,8 12,13 7,20 11,30' fill='none' stroke='#22d3ee' stroke-width='3' stroke-opacity='.4'/><polyline points='11,0 7,8 12,13 7,20 11,30 M12,13 17,17' fill='none' stroke='#cffafe' stroke-width='1'/></svg>`)}")`;
function apCracks(){let s='';for(let k=0;k<9;k++){const tipL=k<3,tipR=k>=3&&k<6;let x=tipL?rnd(2,30):tipR?rnd(370,398):rnd(40,360),y=tipL||tipR?rnd(10,30):(k%2?rnd(0,6):rnd(34,40));let pts=`${x|0},${y|0}`;
  for(let j=0;j<5;j++){x+=tipL?rnd(0,8):tipR?-rnd(0,8):rnd(-6,26);y=clamp(y+rnd(-6,6),0,40);pts+=` ${x|0},${y|0}`;}
  s+=`<polyline points="${pts}" fill="none" stroke="#a855f7" stroke-width="4" stroke-opacity=".35" vector-effect="non-scaling-stroke"/><polyline points="${pts}" fill="none" stroke="#c4b5fd" stroke-opacity=".75" stroke-width="1.1" vector-effect="non-scaling-stroke"/>`;}
 return `<svg viewBox="0 0 400 40" preserveAspectRatio="none">${s}</svg>`;}
const shard=()=>`polygon(${rnd(0,40)|0}% 0%,100% ${rnd(10,45)|0}%,${rnd(55,100)|0}% 100%,0% ${rnd(40,90)|0}%)`;

// ---------- estilos ----------
const ARW='polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%)';
uDoc(`
#boss .hbWrap{position:relative}
#boss:not(.hb) .hbFrame,#boss:not(.hb) .hbL,#boss:not(.hb) .hbR,#boss:not(.hb) .hbC,#boss:not(.hb) .hbFx,#boss:not(.hb) .hbCv,#boss:not(.hb) .hbTip{display:none}
#boss.hb{background:radial-gradient(ellipse 72% 85% at 50% 58%,rgba(4,2,12,.74),rgba(4,2,12,.38) 62%,transparent 100%);border-color:transparent;box-shadow:none;padding:12px 22px 8px;width:min(720px,86vw)}
#boss.hb::before,#boss.hb::after{display:none}
#boss.hb #bossName{position:relative}
#boss.hb .hbWrap{margin:14px 44px 6px}
#boss.hb .bbar{height:22px;margin:0;padding:0;position:relative;z-index:1;border:0;background:var(--bbg,#0a0614);clip-path:var(--bclip,${ARW})}
#boss.hb .bbar::after{display:none}
#boss.hb #bossFill,#boss.hb #bossChip{position:absolute;inset:2px;transform:none!important;transition:none}
#boss.hb #bossFill{clip-path:inset(0 calc((1 - var(--hp,1)) * 100%) 0 0)!important}
#boss.hb #bossChip{clip-path:inset(0 calc((1 - var(--chip,1)) * 100%) 0 0)!important;opacity:.85}
#boss.hb .hbCv{display:block;position:absolute;left:2px;top:2px;width:calc(100% - 4px);height:calc(100% - 4px);z-index:1;pointer-events:none;clip-path:inset(0 calc((1 - var(--hp,1)) * 100%) 0 0)}
#boss.hb .bbar em{z-index:2}
#boss.hb .hbTip{display:block;position:absolute;top:2px;bottom:2px;left:calc(2px + (100% - 4px) * var(--hp,1) - 28px);width:32px;z-index:2;opacity:0;pointer-events:none}
#boss.hb .hbFrame{position:absolute;inset:-6px -12px;z-index:0;pointer-events:none}
#boss.hb .hbL,#boss.hb .hbR,#boss.hb .hbC{position:absolute;z-index:2;pointer-events:none}
#boss.hb .hbL{left:-50px;top:50%;width:46px;height:46px;margin-top:-23px}
#boss.hb .hbR{right:-46px;top:50%;width:40px;height:40px;margin-top:-20px}
#boss.hb .hbC{left:50%;top:-30px;width:40px;height:40px;margin-left:-20px}
#boss.hb .hbL svg,#boss.hb .hbR svg,#boss.hb .hbC svg{width:100%;height:100%;display:block;overflow:visible}
#boss.hb .hbFx{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:visible}
.hbP{position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity}

/* 1 · AETHELGARD */
#boss.hb-ag{--bbg:#1a1005}
#boss.hb-ag #bossName{font-family:var(--serif);font-weight:700;color:#ffe3a3;text-shadow:0 0 12px #b7791f,2px 2px 0 #3a2408;letter-spacing:.2em}
#boss.hb-ag #bossTitle{color:#d9a648}
#boss.hb-ag .hbFrame{background:linear-gradient(180deg,#3a2408,#c8942e 28%,#6b4513 52%,#e0b154 78%,#3a2408);clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)}
#boss.hb-ag .hbFrame::after{content:"";position:absolute;inset:2px 16px;background:repeating-linear-gradient(90deg,transparent 0 22px,rgba(58,36,8,.6) 22px 24px)}
#boss.hb-ag #bossFill{background:linear-gradient(90deg,#7a4a0c,#c98d24 30%,#f2c55c 65%,#fff1c4)}
#boss.hb-ag.hb-p2 #bossFill{background:linear-gradient(90deg,#a31f00,#ff6a00 35%,#ffb92e 70%,#fff4c8);animation:hbAgHot .35s ease-in-out infinite alternate}
@keyframes hbAgHot{to{filter:brightness(1.3)}}
#boss.hb-ag #bossChip{background:#fff0c2}
#boss.hb-ag .agG1{position:absolute;inset:-11px;opacity:.9}
#boss.hb-ag .agClk{position:absolute;inset:0;filter:drop-shadow(0 0 4px rgba(255,200,90,.7))}
#boss.hb-ag .agG2{position:absolute;inset:0}
#boss.hb-ag .agG3{position:absolute;width:22px;height:22px;right:-12px;top:-13px}
#boss.hb-ag.hbRw #bossChip{animation:hbAgRw .5s steps(6) both}
#boss.hb-ag.hbRw .agClk{filter:drop-shadow(0 0 9px #67e8f9) hue-rotate(160deg)}
@keyframes hbAgRw{0%{filter:hue-rotate(170deg) brightness(1.8);translate:0 0}20%{translate:-16px 0}40%{translate:9px 0;filter:hue-rotate(170deg) brightness(1.4)}60%{translate:-6px 0}100%{translate:0 0;filter:none}}
.agSp{width:3px;height:3px;margin:-1.5px 0 0 -1.5px;border-radius:50%;background:#fff3c0;box-shadow:0 0 6px 1px #ff8a00}

/* 2 · VAELIS-00 */
#boss.hb-va{--bbg:#12041d;--bclip:polygon(6px 0,calc(100% - 6px) 0,100% 6px,100% calc(100% - 6px),calc(100% - 6px) 100%,6px 100%,0 calc(100% - 6px),0 6px)}
#boss.hb-va #bossName{font-family:ui-monospace,Consolas,monospace;color:#f5d0fe;text-shadow:0 0 10px #d946ef,0 0 2px #fff;letter-spacing:.18em}
#boss.hb-va #bossTitle{color:#e879f9}
#boss.hb-va.hbGl #bossName{transform:skewX(-16deg) translateX(4px);text-shadow:-3px 0 #00f0ff,3px 0 #ff2bd6}
#boss.hb-va .hbFrame{background:radial-gradient(circle at 7px 50%,#e879f9 0 2px,transparent 3px),radial-gradient(circle at calc(100% - 7px) 50%,#e879f9 0 2px,transparent 3px),linear-gradient(180deg,#4b1670,#1d0730 45%,#2a0b3d 60%,#4b1670);
 clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% calc(100% - 10px),calc(100% - 10px) 100%,10px 100%,0 calc(100% - 10px),0 10px);box-shadow:inset 0 0 0 2px #9d1cff}
#boss.hb-va #bossFill{background:linear-gradient(90deg,#4c0d91,#9d1cff 45%,#ff2bd6 85%,#ff8af0)}
#boss.hb-va #bossChip{background:#f0abfc}
#boss.hb-va .vaEm{position:absolute;inset:0;filter:drop-shadow(0 0 6px #d946ef)}
.vaOrb{position:absolute;left:0;top:0;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:#fff;box-shadow:0 0 6px 2px #ff2bd6,0 0 12px #9d1cff}
.vaBlk{animation:hbBlk .8s steps(2) infinite}@keyframes hbBlk{50%{opacity:.15}}
#boss.hb-va .hbTip{background:linear-gradient(90deg,transparent,#ff2bd6 30%,#fff 50%,#00f0ff 70%,transparent);mix-blend-mode:screen}
#boss.hb-va.hbGl .hbTip{opacity:1}
.vaAl{position:absolute;top:50%;margin-top:-9px;font:700 11px/18px ui-monospace,Consolas,monospace;color:#ff2bd6;letter-spacing:.1em;white-space:nowrap;text-shadow:0 0 8px #ff2bd6;display:none;animation:hbBlk .35s steps(2) infinite}
.vaAl.l{right:calc(100% + 58px)}.vaAl.r{left:calc(100% + 54px)}
#boss.hb-va.hb-crit .vaAl{display:block}
#boss.hb-va.hb-crit .hbFrame{box-shadow:inset 0 0 0 2px #ff2bd6;animation:hbVaCr .35s steps(2) infinite}@keyframes hbVaCr{50%{filter:brightness(1.7)}}

/* 3 · APEIRON */
#boss.hb-ap{--bbg:#0b0716;--bclip:polygon(0 50%,18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%)}
#boss.hb-ap #bossName{color:#ddd6fe;text-shadow:0 0 14px #7c3aed,2px 2px 0 #1e0b3a}
#boss.hb-ap #bossTitle{color:#a78bfa}
#boss.hb-ap .hbFrame{inset:-8px -40px;background:radial-gradient(ellipse at 30% 30%,#2b2340,#120d1f 60%);clip-path:polygon(0 50%,44px 0,calc(100% - 44px) 0,100% 50%,calc(100% - 44px) 100%,44px 100%)}
#boss.hb-ap .hbFrame svg{position:absolute;inset:0;width:100%;height:100%}
#boss.hb-ap .hbL,#boss.hb-ap .hbR{display:none}
#boss.hb-ap #bossFill{background:linear-gradient(90deg,#12002a,#3b0a78 40%,#6d28d9 75%,#8b5cf6);animation:hbApPu 2.4s ease-in-out infinite}
@keyframes hbApPu{50%{filter:brightness(1.25)}}
#boss.hb-ap #bossChip{background:#c4b5fd}
.apFr{position:absolute;left:0;top:0;width:9px;height:9px;margin:-4.5px;background:linear-gradient(135deg,#c4b5fd,#4c1d95)}
.apRing{width:24px;height:24px;margin:-12px;border-radius:50%;border:2px solid #c4b5fd;box-shadow:0 0 12px #8b5cf6}

/* 4 · AETHELIS */
#boss.hb-as{--bbg:#04161a}
#boss.hb-as #bossName{font-family:var(--serif);font-weight:700;color:#ccfbf1;text-shadow:0 0 14px #14b8a6,0 0 2px #fde68a;letter-spacing:.2em}
#boss.hb-as #bossTitle{color:#fde68a}
#boss.hb-as .hbWrap{margin-top:24px}
#boss.hb-as .hbFrame{inset:-4px -10px;background:linear-gradient(180deg,#fff1c2,#d4a52c 40%,#8a6114 60%,#f2cf6b);clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%,0 50%)}
#boss.hb-as .hbL{left:-74px;width:72px;height:36px;margin-top:-18px}
#boss.hb-as .hbR{right:-74px;width:72px;height:36px;margin-top:-18px}
#boss.hb-as .asWg{position:absolute;inset:0;filter:drop-shadow(0 0 4px rgba(253,230,138,.6))}
.asWg.r svg{transform:scaleX(-1)}
#boss.hb-as #bossFill{background:linear-gradient(90deg,#0b5e63,#14b8a6 40%,#5eead4 72%,#a5f3fc)}
#boss.hb-as #bossChip{background:#e0fbff}
.asGem{position:absolute;top:50%;width:14px;height:14px;margin:-7px;transform:rotate(45deg);background:linear-gradient(135deg,#ccfbf1,#14b8a6 55%,#0f766e);border:2px solid #fde68a;box-shadow:0 0 4px #14b8a6}
.asGem.l{left:-14px}.asGem.r{left:calc(100% + 14px)}.asGem.c{left:50%;top:-12px}
#boss.hb-as.hb-lit .asGem{background:linear-gradient(135deg,#fff,#5eead4 50%,#14b8a6);box-shadow:0 0 12px 3px #5eead4,0 0 24px #a5f3fc;animation:hbAsGm 1.1s ease-in-out infinite}
@keyframes hbAsGm{50%{filter:brightness(1.5)}}
.asRing{width:18px;height:18px;margin:-9px;border-radius:50%;border:2px solid #a5f3fc;box-shadow:0 0 12px #5eead4,inset 0 0 6px #5eead4}

/* 5 · XM-99 */
#boss.hb-xm{--bbg:#07090c;--bclip:polygon(8px 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))}
#boss.hb-xm #bossName{color:#f1f5f9;text-shadow:-2px 0 #00e5ff,2px 0 #ff6a00,0 0 12px rgba(255,255,255,.4);letter-spacing:.24em}
#boss.hb-xm #bossTitle{color:#7dd3fc}
#boss.hb-xm .hbWrap{margin-top:36px}
#boss.hb-xm .hbFrame{inset:-8px -12px;background:linear-gradient(180deg,#4a525e,#14171c 25%,#0b0d10 60%,#2b3038);clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px))}
#boss.hb-xm .hbFrame::before,#boss.hb-xm .hbFrame::after{content:"";position:absolute;top:4px;bottom:4px;width:9px;background:repeating-linear-gradient(45deg,#facc15 0 3px,#111 3px 6px);opacity:.9}
#boss.hb-xm .hbFrame::before{left:2px}#boss.hb-xm .hbFrame::after{right:2px}
#boss.hb-xm .hbC{top:-38px;width:38px;height:38px;margin-left:-19px;filter:drop-shadow(0 0 6px #7df9ff)}
#boss.hb-xm .hbC::before{content:"";position:absolute;left:50%;bottom:-8px;width:60px;height:10px;margin-left:-30px;background:linear-gradient(180deg,#64748b,#14171c);clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 100%,0 100%);z-index:-1}
#boss.hb-xm .hbL,#boss.hb-xm .hbR{width:30px;height:44px;margin-top:-22px}#boss.hb-xm .hbL{left:-38px}#boss.hb-xm .hbR{right:-38px}
.xmFlip{width:100%;height:100%;transform:scaleX(-1)}
#boss.hb-xm #bossFill{background:linear-gradient(90deg,#00e5ff,#2bff88 30%,#c6ff3d 47%,#ffb020 56%,#ff6a00 78%,#ff3d00)}
#boss.hb-xm #bossChip{background:#f8fafc}
#boss.hb-xm .bbar em{display:none!important}
.xmMk{position:absolute;top:-9px;bottom:-9px;width:4px;margin-left:-2px;background:linear-gradient(90deg,#64748b,#e2e8f0,#64748b);box-shadow:0 0 4px #000}
.xmLk{position:absolute;left:50%;top:-9px;width:8px;height:9px;background:linear-gradient(180deg,#cbd5e1,#475569);border:1px solid #0f172a;transition:transform .35s cubic-bezier(.2,1.6,.4,1)}
.xmLk.a{margin-left:-8px}.xmLk.b{margin-left:0}
.xmMk.op .xmLk.a{transform:translate(-6px,-4px) rotate(-35deg)}.xmMk.op .xmLk.b{transform:translate(6px,-4px) rotate(35deg)}
.xmMk.op{background:linear-gradient(90deg,#0e7490,#a5f3fc,#0e7490);box-shadow:0 0 8px #22d3ee}
.xmSt{width:10px;height:10px;margin:-5px;border-radius:50%;background:rgba(226,232,240,.65);filter:blur(1.5px)}
.xmPr{width:3px;height:3px;margin:-1.5px;box-shadow:0 0 5px currentColor}

/* 6 · DEVORADOR DO MULTIVERSO */
#boss.hb-dv{--bbg:#07020f}
#boss.hb-dv #bossName{color:#ede9fe;text-shadow:0 0 14px #7c3aed,0 0 6px #22d3ee}
#boss.hb-dv #bossTitle{color:#67e8f9}
#boss.hb-dv .hbFrame{inset:-7px -14px;display:flex;gap:2px}
.dvSg{flex:1;position:relative;background:linear-gradient(180deg,#2a1640,#0d0716 45%,#1b0f2a 70%,#3b1d5e);border-top:2px solid #22d3ee;border-bottom:2px solid #6d28d9;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 50%,100% 100%,6px 100%,0 50%)}
.dvSg::after{content:"";position:absolute;inset:0;background:${CRACK} center/100% 100% no-repeat;opacity:0;transition:opacity .4s}
.dvSg.ck::after{opacity:1}
.dvSg.ck{box-shadow:inset 0 0 8px #22d3ee;animation:hbDvLk 1.6s ease-in-out infinite}
@keyframes hbDvLk{50%{filter:brightness(1.5)}}
#boss.hb-dv .hbL{left:-76px;width:74px;height:60px;margin-top:-30px;filter:drop-shadow(0 0 5px #7c3aed)}
#boss.hb-dv .hbR{display:none}
#boss.hb-dv #bossFill{background:linear-gradient(90deg,#1a0535,#4c1d95 35%,#6d28d9 60%,#0891b2 85%,#22d3ee)}
#boss.hb-dv #bossChip{background:#a5f3fc}
#boss.hb-dv.hb-ov #bossFill{background:linear-gradient(90deg,#0e7490,#22d3ee 40%,#a5f3fc 70%,#fff);animation:hbDvOv .18s steps(2) infinite}
@keyframes hbDvOv{50%{filter:brightness(1.7) saturate(1.4)}}
.dvSt{position:absolute;left:-14px;right:-14px;height:5px;display:none;background:repeating-linear-gradient(90deg,#22d3ee 0 2px,transparent 2px 5px,#fff 5px 6px,transparent 6px 11px);animation:hbDvSt .1s steps(3) infinite;opacity:.8}
.dvSt.t{top:-10px}.dvSt.b{bottom:-10px}
#boss.hb-dv.hb-ov .dvSt{display:block}
@keyframes hbDvSt{33%{background-position:7px 0}66%{background-position:-5px 0}}

/* 7 · NULL AVATAR */
#boss.hb-nu{--bbg:#000;--bclip:none}
#boss.hb-nu #bossName{font-family:ui-monospace,Consolas,monospace;color:#f5f3ff;text-shadow:0 0 10px #8b5cf6,0 0 2px #fff;letter-spacing:.2em}
#boss.hb-nu #bossTitle{color:#a78bfa}
#boss.hb-nu .hbFrame{inset:-8px -14px;background:radial-gradient(ellipse at 50% 50%,#000 55%,#14001f 85%,#2e1065)}
#boss.hb-nu .hbL{left:-60px;width:56px;height:34px;margin-top:-17px;filter:drop-shadow(0 0 6px #a855f7) drop-shadow(0 0 14px #7c3aed)}
#boss.hb-nu .hbR{display:none}
#boss.hb-nu #bossFill{background:linear-gradient(90deg,#2e1065,#a78bfa 22%,#f5f3ff 55%,#fff)}
#boss.hb-nu #bossChip{background:#2e1065;opacity:.5}
.nuSl{height:4px;background:repeating-linear-gradient(90deg,#000 0 5px,#7c3aed 5px 7px,#000 7px 12px,#e9d5ff 12px 13px)}
#boss.hb-nu.nuG #bossName::before,#boss.hb-nu.nuG #bossName::after{content:attr(data-t);position:absolute;left:0;right:0;top:0;bottom:0;background:#000}
#boss.hb-nu.nuG #bossName::before{clip-path:inset(var(--g1,20%) 0 var(--g2,60%) 0);translate:var(--gx1,8px) 0;color:#c084fc}
#boss.hb-nu.nuG #bossName::after{clip-path:inset(var(--g3,60%) 0 var(--g4,20%) 0);translate:var(--gx2,-10px) 0;color:#fff}

/* XEROC — só na luta */
#boss.hb-xr{--bbg:#2a1a03}
#boss.hb-xr #bossName{font-family:var(--serif);font-weight:700;color:#fff8e1!important;text-shadow:0 0 16px #ffcc4d,0 0 30px #ffb700,1px 1px 0 #8a6114!important;letter-spacing:.24em}
#boss.hb-xr #bossTitle{color:#fde68a}
#boss.hb-xr .hbWrap{margin-top:56px}
#boss.hb-xr .hbFrame{inset:-6px -16px;background:linear-gradient(180deg,#fffaf0,#f1dfb0 25%,#c99a2e 50%,#fff3c4 75%,#b8862b);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
#boss.hb-xr .hbFrame::after{content:"";position:absolute;inset:2px 16px;border-top:1px solid #fff;border-bottom:1px solid #8a6114;opacity:.8}
#boss.hb-xr .hbC{top:-52px;width:44px;height:44px;margin-left:-22px;filter:drop-shadow(0 0 8px #ffcc4d)}
#boss.hb-xr .hbL,#boss.hb-xr .hbR{width:36px;height:36px;margin-top:-18px}#boss.hb-xr .hbL{left:-58px}#boss.hb-xr .hbR{right:-58px}
.xrDm{position:absolute;inset:0;filter:drop-shadow(0 0 6px #ffcc4d)}
.xrWg{position:absolute;top:50%;width:120px;height:60px;margin-top:-30px;opacity:0;transform:scale(0);transition:transform 1.4s cubic-bezier(.16,1,.3,1),opacity 1s;filter:drop-shadow(0 0 10px #fff3c4)}
.hbL .xrWg{right:50%;transform-origin:100% 50%}.hbR .xrWg{left:50%;transform-origin:0 50%}.hbR .xrWg svg{transform:scaleX(-1)}
#boss.hb-xr.hb-inc .xrWg{transform:scale(1);opacity:1}
#boss.hb-xr #bossFill{background:linear-gradient(90deg,#a86b12,#f2b632 30%,#ffe7a0 65%,#ffffff)!important}
#boss.hb-xr #bossChip{background:linear-gradient(90deg,#ff9f1c,#ffc857);box-shadow:0 0 10px #ffb020;opacity:.9}
#boss.hb-xr.hb-inc #bossFill{background:linear-gradient(90deg,#ffd76a,#fff6d6 40%,#fff)!important;animation:hbXrInc .6s ease-in-out infinite alternate}
@keyframes hbXrInc{to{filter:brightness(1.35)}}
.xrDu{width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#fff6cf;box-shadow:0 0 6px 1px #ffcc4d}
`);

// ---------- partículas da HUD (DOM, no máx. ~90) ----------
const PT=[];
function pt(cls,x,y,vx,vy,life,o){if(PT.length>90)return null;const e=document.createElement('i');e.className='hbP '+cls;fx.appendChild(e);const p=Object.assign({e,x,y,vx,vy,life,t:0,g:0,rot:0,vr:0,grow:0,op:1,fade:true},o||{});PT.push(p);return p;}
function ptTick(dt){for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.t+=dt;if(p.t>=p.life){p.e.remove();PT.splice(i,1);continue;}
 p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;const k=p.t/p.life;
 p.e.style.transform=`translate(${P(p.x)}px,${P(p.y)}px) rotate(${p.rot|0}deg) scale(${P(1+k*p.grow)})`;p.e.style.opacity=((p.fade?1-k:1)*p.op).toFixed(2);}}
function ptClear(){PT.forEach(p=>p.e.remove());PT.length=0;}
const FL={};function flashCls(c,d){FL[c]=d;boss.classList.add(c);}

// ---------- estado ----------
const HB={id:'',S:null,last:1,ph:1,acc:0,accT:0,t:0,dt:0,fr:1};let W=600,BH=22;
const MAP={aethelgard:'ag',vaelis:'va',apeiron:'ap',aethelis:'as',xm99:'xm',devorador:'dv','null':'nu'};
const ALL=['hb','hb-ag','hb-va','hb-ap','hb-as','hb-xm','hb-dv','hb-nu','hb-xr','hb-p2','hbRw','hbGl','hb-crit','hb-lit','hb-ov','hb-inc','nuG'];
const themeOf=B=>B.id==='xeroc'?(END.phase==='XEROC_FIGHT'?'xr':''):(MAP[B.id]||'');
const TH={};

// 1 · AETHELGARD — relógio romano, engrenagens no sentido horário, areia de ampulheta; rebobina com dano massivo
TH.ag={html:{L:`<div class="agG1">${gearSvg(12,'#7a4f17','#d9a648')}</div><div class="agClk">${CLOCK}</div>`,R:`<div class="agG2">${gearSvg(10,'#6b4513','#e0b154')}</div><div class="agG3">${gearSvg(8,'#7a4f17','#c8942e')}</div>`},
 init(S){S.a=0;S.h=0;S.m=0;S.rw=0;S.g=[eL.querySelector('.agG1'),eR.querySelector('.agG2'),eR.querySelector('.agG3')];S.hh=eL.querySelector('.agH');S.hm=eL.querySelector('.agM');},
 tick(dt,fr,S,B){const p2=B.phase>1||fr<.5;boss.classList.toggle('hb-p2',p2);S.a+=(p2?110:22)*dt;
  S.g[0].style.transform=`rotate(${P(S.a)}deg)`;S.g[1].style.transform=`rotate(${P(S.a*1.2)}deg)`;S.g[2].style.transform=`rotate(${P(S.a*1.6)}deg)`;
  if(S.rw>0){S.rw-=dt;S.m-=1500*dt;S.h-=125*dt;}else{S.m+=(p2?40:12)*dt;S.h+=(p2?3.3:1)*dt;}
  S.hm.setAttribute('transform',`rotate(${P(S.m)} 50 50)`);S.hh.setAttribute('transform',`rotate(${P(S.h)} 50 50)`);
  if(p2&&Math.random()<dt*30)pt('agSp',W*fr-rnd(0,50),rnd(2,BH-2),rnd(10,80),rnd(-75,-15),rnd(.35,.7),{g:150});},
 hit(drop,S){if(HB.acc>=.01&&S.rw<=0){S.rw=.55;flashCls('hbRw',.5);}},
 draw(c,w,h,t,S){const p2=boss.classList.contains('hb-p2');
  if(!S.gr||S.gw!==w){S.gw=w;S.gr=Array.from({length:Math.round(w/6)},()=>({x:Math.random()*w,y:Math.random()*h,v:rnd(18,60),s:rnd(.8,1.8),a:rnd(.3,.9)}));}
  for(const g of S.gr){g.x=(g.x+g.v*HB.dt*(p2?2.2:1))%w;c.fillStyle=p2?`rgba(255,${210+Math.random()*45|0},150,${g.a})`:`rgba(255,246,214,${g.a})`;c.fillRect(g.x,g.y+Math.sin(t*3+g.x*.05)*1.2,g.s,g.s);}
  const bx=((t*90)%(w+160))-80,gr=c.createLinearGradient(bx-60,0,bx+60,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,250,220,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);}};

// 2 · VAELIS-00 — sinal CRT, 3 micro-orbes, micro-glitch na ponta a cada golpe, ERR // OVERLOAD abaixo de 30%
TH.va={html:{L:`<div class="vaEm">${CHIP}</div><i class="vaOrb"></i><i class="vaOrb"></i><i class="vaOrb"></i>`,R:CONN},fx:'<b class="vaAl l">ERR // OVERLOAD</b><b class="vaAl r">ERR // OVERLOAD</b>',
 init(S){S.orbs=[...eL.querySelectorAll('.vaOrb')];S.a=0;},
 tick(dt,fr,S){S.a+=dt*2.3;S.orbs.forEach((o,i)=>{const a=S.a+i*2.094;o.style.transform=`translate(${P(23+Math.cos(a)*28)}px,${P(23+Math.sin(a)*15)}px)`;});
  boss.classList.toggle('hb-crit',fr<.3);if(boss.classList.contains('hbGl'))tip.style.translate=`${rnd(-10,10)|0}px ${rnd(-1,1)|0}px`;},
 hit(){flashCls('hbGl',.045);},
 draw(c,w,h,t){c.fillStyle='rgba(0,0,0,.3)';for(let y=0;y<h;y+=3)c.fillRect(0,y,w,1);
  for(let i=0;i<w/10;i++){c.fillStyle=Math.random()<.5?'rgba(255,255,255,.35)':'rgba(255,43,214,.55)';c.fillRect(Math.random()*w|0,Math.random()*h|0,rnd(1,6)|0,1);}
  c.fillStyle='rgba(255,255,255,.35)';c.fillRect((t*260)%(w+40)-20,0,2,h);
  if(Math.random()<.08){const y=Math.random()*(h-3)|0;c.drawImage(cv,0,y,w,3,rnd(-12,12),y,w,3);}}};

// 3 · APEIRON — obelisco com rachaduras, veios cristalinos, estilhaços em órbita gravitacional; implosão na troca de fase
TH.ap={html:{},fx:'<i class="apFr"></i>'.repeat(10),
 init(S){frame.innerHTML=apCracks();S.fr=[...fx.querySelectorAll('.apFr')].map((e,i)=>{e.style.clipPath=shard();return {e,a:i/10*6.283+rnd(-.2,.2),r:rnd(.85,1.15),s:rnd(.7,1.3)};});S.imp=-1;},
 tick(dt,fr,S){let k=1;if(S.imp>=0){S.imp+=dt;const q=S.imp;k=q<.35?1-.95*(q/.35):q<.6?.05+1.45*((q-.35)/.25):q<1.2?1.5-.5*((q-.6)/.6):1;if(q>=1.2)S.imp=-1;}
  const sp=.45+2.8*(1-fr),rx=(W/2+26)*(.42+.58*fr)*k,ry=(14+14*fr)*k;
  for(const f of S.fr){f.a+=dt*sp*f.r;const s=Math.sin(f.a);f.e.style.transform=`translate(${P(W/2+Math.cos(f.a)*rx*f.r)}px,${P(BH/2+s*ry*f.r)}px) rotate(${(f.a*90%360)|0}deg) scale(${P(f.s*(.75+.25*s))})`;f.e.style.opacity=s<0?'.4':'1';}},
 phase(S){S.imp=0;pt('apRing',W/2,BH/2,0,0,.9,{grow:7});},
 draw(c,w,h,t,S){if(!S.vn||S.vw!==w){S.vw=w;S.vn=[];for(let k=0;k<Math.max(4,w/80);k++){let x=Math.random()*w,y=Math.random()*h;const pts=[[x,y]];for(let j=0;j<6;j++){x+=rnd(8,26);y=clamp(y+rnd(-6,6),1,h-1);pts.push([x,y]);}S.vn.push({pts,ph:Math.random()*6});}}
  c.lineWidth=1.2;c.shadowColor='#c084fc';c.shadowBlur=6;for(const v of S.vn){c.strokeStyle=`rgba(233,213,255,${P(.3+.5*Math.max(0,Math.sin(t*2.2+v.ph)))})`;c.beginPath();v.pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}c.shadowBlur=0;}};

// 4 · AETHELIS — asas douradas, gemas turquesa, cordas senoidais; abaixo de 50% as gemas acendem e soltam anéis a cada crítico
TH.as={html:{L:`<div class="asWg">${WING('#e9b949','#fff1c2','#a87a1e')}</div>`,R:`<div class="asWg r">${WING('#e9b949','#fff1c2','#a87a1e')}</div>`},fx:'<i class="asGem l"></i><i class="asGem r"></i><i class="asGem c"></i>',
 init(S){S.int=.15;},
 tick(dt,fr,S){S.int=Math.max(.1,S.int-dt*.35);boss.classList.toggle('hb-lit',fr<=.5);},
 hit(drop,S){S.int=Math.min(1,S.int+.06+drop*30);},
 crit(){if(HB.fr>.5)return;for(const [x,y] of [[-14,BH/2],[W+14,BH/2],[W/2,-12]])pt('asRing',x,y,0,0,.75,{grow:3.5});},
 draw(c,w,h,t,S){const A=Math.min(h/2-1,1.2+S.int*7);c.lineWidth=1.3;c.shadowColor='#a5f3fc';c.shadowBlur=5;
  [[.9,.045,4,0],[.6,.07,-5.5,1.7],[.4,.03,3,3.1]].forEach(([op,k,sp,ph],i)=>{c.strokeStyle=`rgba(240,255,255,${op})`;c.beginPath();for(let x=0;x<=w;x+=3){const y=h/2+Math.sin(x*k+t*sp+ph)*A*(1-i*.3);x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();});c.shadowBlur=0;}};

// 5 · XM-99 — chassi de titânio, núcleo hexagonal prismático, marcadores e travas nos limiares de fase
const xmTh=()=>typeof XM_CFG!=='undefined'?[XM_CFG.phase_2_threshold,XM_CFG.critical_threshold,XM_CFG.terminal_threshold]:[.5,.15,.03];
TH.xm={html:{L:VENT('#00e5ff'),R:`<div class="xmFlip">${VENT('#ff7a00')}</div>`,C:HEX},
 fx:()=>xmTh().map(t=>`<div class="xmMk" style="left:calc(2px + (100% - 4px) * ${t})"><i class="xmLk a"></i><i class="xmLk b"></i></div>`).join(''),
 init(S){S.th=xmTh();S.mk=[...fx.querySelectorAll('.xmMk')];S.open=S.th.map(t=>HB.fr<t);S.mk.forEach((m,i)=>m.classList.toggle('op',S.open[i]));S.a=0;S.dir=1;S.sp=40;S.hue=0;S.hx=eC.querySelector('.xmHx');},
 tick(dt,fr,S){S.a+=S.dir*S.sp*dt;S.hx.setAttribute('transform',`rotate(${P(S.a)} 50 50)`);eC.style.filter=`hue-rotate(${S.hue}deg) drop-shadow(0 0 6px #7df9ff)`;
  S.th.forEach((t,i)=>{if(S.open[i]&&fr>t+.02){S.open[i]=false;S.mk[i].classList.remove('op');}
   if(!S.open[i]&&fr<t){S.open[i]=true;S.mk[i].classList.add('op');S.dir*=-1;S.sp+=55;S.hue=(S.hue+120)%360;const x=2+(W-4)*t;
    for(let k=0;k<14;k++)pt('xmSt',x+rnd(-4,4),rnd(-8,BH+8),rnd(-30,30),rnd(-50,-15),rnd(.6,1.1),{grow:2});
    for(let k=0;k<18;k++){const p=pt('xmPr',x,BH/2,rnd(-120,120),rnd(-110,40),rnd(.4,.8),{g:160});if(p){const col=`hsl(${rnd(0,360)|0},100%,65%)`;p.e.style.background=col;p.e.style.color=col;}}}});},
 draw(c,w,h,t,S){if(!S.sk||S.skw!==w){S.skw=w;S.sk=Array.from({length:Math.round(w/25)},()=>({x:Math.random()*w,y:rnd(2,h-2),v:rnd(80,220),l:rnd(10,30)}));}
  for(const s of S.sk){s.x+=s.v*HB.dt;if(s.x>w+s.l)s.x=-s.l;c.fillStyle=s.x<w*.5?'rgba(220,255,255,.65)':'rgba(255,230,190,.65)';c.fillRect(s.x,s.y,s.l,1.2);}
  c.fillStyle='rgba(255,255,255,.18)';c.fillRect(0,0,w,h*.35);}};

// 6 · DEVORADOR — armadura segmentada que racha conforme a vida cai, mandíbula, fluxo nebular; sobrecarga abaixo de 25%
const DVN=16;
TH.dv={html:{frame:'<i class="dvSg"></i>'.repeat(DVN),L:JAW},fx:'<i class="dvSt t"></i><i class="dvSt b"></i>',
 init(S){S.sg=[...frame.querySelectorAll('.dvSg')];S.t=0;S.up=eL.querySelector('.dvUp');S.lo=eL.querySelector('.dvLo');S.rifts=[];},
 tick(dt,fr,S){S.t+=dt;const ov=fr<.25;S.sg.forEach((e,i)=>e.classList.toggle('ck',(i+.5)/DVN>fr));boss.classList.toggle('hb-ov',ov);
  const o=(Math.sin(S.t*(ov?6:1.6))*.5+.5)*(ov?16:8);S.up.setAttribute('transform',`rotate(${P(-o)} 96 34)`);S.lo.setAttribute('transform',`rotate(${P(o)} 96 46)`);},
 draw(c,w,h,t,S){const ov=boss.classList.contains('hb-ov');if(!S.st||S.sw!==w){S.sw=w;S.st=Array.from({length:Math.round(w/8)},()=>({x:Math.random()*w,y:Math.random()*h,p:Math.random()*6,s:rnd(.6,1.6)}));}
  for(const s of S.st){s.x-=HB.dt*8;if(s.x<0)s.x+=w;c.fillStyle=`rgba(255,255,255,${P(.3+.7*Math.abs(Math.sin(t*2+s.p)))})`;c.fillRect(s.x,s.y,s.s,s.s);}
  if(Math.random()<HB.dt*(ov?6:1.5))S.rifts.push({x:Math.random()*w,y:Math.random()*h,a:1,l:rnd(10,34),d:rnd(-.6,.6)});
  c.lineWidth=1.5;c.shadowColor='#22d3ee';c.shadowBlur=8;for(let i=S.rifts.length-1;i>=0;i--){const r=S.rifts[i];r.a-=HB.dt*1.8;if(r.a<=0){S.rifts.splice(i,1);continue;}c.strokeStyle=`rgba(103,232,249,${P(r.a)})`;c.beginPath();c.moveTo(r.x,r.y);c.lineTo(r.x+r.l,r.y+r.l*r.d);c.stroke();}c.shadowBlur=0;
  if(ov)for(let i=0;i<w/6;i++){c.fillStyle=Math.random()<.5?'rgba(165,243,252,.6)':'rgba(255,255,255,.5)';c.fillRect(Math.random()*w|0,Math.random()<.5?0:h-1,rnd(1,4)|0,1);}}};

// 7 · NULL AVATAR — rasgo de sombra instável, olho violeta, tremor contínuo, fatias de glitch; contador corrompido abaixo de 30%
function tearPath(){const fw=W+28,fh=BH+16,q=v=>Math.round(v/2)*2,top=[],bot=[];
 for(let x=8;x<fw-8;x+=rnd(8,18)){top.push(`${q(x)}px ${q(rnd(0,7))}px`);bot.push(`${q(x)}px ${q(fh-rnd(0,7))}px`);}
 return `polygon(${q(rnd(0,6))}px ${q(fh/2+rnd(-5,5))}px,${top.join(',')},${q(fw-rnd(0,6))}px ${q(fh/2+rnd(-5,5))}px,${bot.reverse().join(',')})`;}
const NU_BAD=['NaN / NaN','ERR / ERR','0x00 / 0x00','NaN','ERR // 0x00'];
TH.nu={html:{L:EYE},
 init(S){S.k=0;S.st=0;S.gs=.3;S.tear=0;S.ng=0;S.ct=0;S.pu=eL.querySelector('.nuPu');},
 tick(dt,fr,S,B){S.k=Math.max(0,S.k-dt*2.2);const low=fr<.3;
  const nm=(B.name==='NULL_OVERFLOW'?'NULL_OVERFLOW':'NULL_AVATAR')+' // ERR';if(nameEl.textContent!==nm)nameEl.textContent=nm;nameEl.dataset.t=nm;
  S.st-=dt;if(S.st<=0){S.st=1/30;const a=1.1+S.k*5+(low?1.4:0);wrap.style.translate=`${P(rnd(-a,a))}px ${P(rnd(-a,a)*.6)}px`;nameEl.style.translate=`${P(rnd(-a,a)*.8)}px ${P(rnd(-a,a)*.4)}px`;}
  S.tear-=dt;if(S.tear<=0){S.tear=rnd(.06,.14);frame.style.clipPath=tearPath();}
  S.gs-=dt;if(S.gs<=0){S.gs=rnd(.12,.55)*(low?.55:1);const n=1+(Math.random()*3|0);
   for(let i=0;i<n;i++){const w=rnd(.12,.55)*W,p=pt('nuSl',rnd(0,W-w)+rnd(-24,24),rnd(-3,BH-1),0,0,rnd(.05,.13),{fade:false});if(p){p.e.style.width=(w|0)+'px';p.e.style.height=(rnd(2,6)|0)+'px';}}
   if(Math.random()<.75){const g1=rnd(0,70),g3=rnd(0,70);nameEl.style.setProperty('--g1',(g1|0)+'%');nameEl.style.setProperty('--g2',Math.max(0,100-g1-rnd(8,30))+'%');
    nameEl.style.setProperty('--g3',(g3|0)+'%');nameEl.style.setProperty('--g4',Math.max(0,100-g3-rnd(8,30))+'%');nameEl.style.setProperty('--gx1',(rnd(-16,16)|0)+'px');nameEl.style.setProperty('--gx2',(rnd(-16,16)|0)+'px');
    S.ng=rnd(.06,.12);boss.classList.add('nuG');}}
  if(S.ng>0){S.ng-=dt;if(S.ng<=0)boss.classList.remove('nuG');}
  S.pu.setAttribute('r',P(low?11+Math.sin(HB.t*40)*2.5+rnd(-1.5,1.5):6.5+Math.sin(HB.t*2)*.8));
  eL.style.translate=low?`${P(rnd(-2.5,2.5))}px ${P(rnd(-2,2))}px`:'';
  if(low){S.ct-=dt;if(S.ct<=0){S.ct=rnd(.08,.3);if(Math.random()<.5&&hpEl.textContent!=='??? / ???')hpEl.textContent=NU_BAD[Math.random()*NU_BAD.length|0];}}},
 hit(drop,S){S.k=Math.min(1,S.k+.25+drop*30);},
 draw(c,w,h,t,S,fr){const tx=w*fr;for(let i=0;i<40;i++){c.fillStyle=Math.random()<.6?'#000':(Math.random()<.5?'#7c3aed':'#e9d5ff');c.fillRect((tx-Math.pow(Math.random(),2)*60)|0,Math.random()*h|0,rnd(2,6)|0,rnd(1,3)|0);}
  c.fillStyle='rgba(0,0,0,.85)';for(let i=0;i<12;i++)c.fillRect(Math.random()*tx|0,Math.random()*h|0,2,2);}};

// XEROC — ouro e marfim, losangos solares, máscara; poeira dourada; abaixo de 30% asas de luz e brilho incandescente
TH.xr={html:{L:`<div class="xrWg">${WING('rgba(255,244,214,.85)','#ffffff','rgba(255,204,77,.9)')}</div><div class="xrDm">${DIAM}</div>`,R:`<div class="xrWg">${WING('rgba(255,244,214,.85)','#ffffff','rgba(255,204,77,.9)')}</div><div class="xrDm">${DIAM}</div>`,C:MASK},
 init(S){S.d=0;},
 tick(dt,fr,S){const low=fr<.3;boss.classList.toggle('hb-inc',low);S.d-=dt;if(S.d<=0){S.d=low?.025:.05;pt('xrDu',rnd(0,W),rnd(0,BH),rnd(-6,6),rnd(-34,-14),rnd(1.1,2.2),{op:rnd(.5,1)});}},
 draw(c,w,h,t){c.font=`${h-4}px 'Segoe UI Symbol','Noto Sans Symbols',serif`;c.textBaseline='middle';const R='✦☉◇✧⟡✶❖✺',step=34,off=(t*22)%step;
  for(let i=-1;i<w/step+1;i++){c.fillStyle=`rgba(255,255,255,${P(.35+.25*Math.sin(t*2+i))})`;c.fillText(R[(i+800)%R.length],i*step+off,h/2+.5);}
  const bx=((t*70)%(w+200))-100,g=c.createLinearGradient(bx-80,0,bx+80,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}};

// ---------- troca de tema e quadro ----------
function apply(id){ptClear();boss.classList.remove(...ALL);for(const c in FL)delete FL[c];
 frame.innerHTML=eL.innerHTML=eR.innerHTML=eC.innerHTML=fx.innerHTML='';frame.style.clipPath='';wrap.style.translate='';nameEl.style.translate='';eL.style.translate='';eC.style.filter='';tip.style.translate='';
 HB.id=id;HB.S={};if(!id)return;const T=TH[id],h=T.html||{},B=G.boss;
 frame.innerHTML=h.frame||'';eL.innerHTML=h.L||'';eR.innerHTML=h.R||'';eC.innerHTML=h.C||'';fx.innerHTML=typeof T.fx==='function'?T.fx():(T.fx||'');
 boss.classList.add('hb','hb-'+id);HB.fr=HB.last=clamp(B.hp/B.maxHp,0,1);HB.ph=B.phase;HB.acc=0;W=bar.clientWidth||W;BH=bar.clientHeight||BH;if(T.init)T.init(HB.S,B);}
function hbTick(dt){const B=G.boss,id=B&&!boss.hidden?themeOf(B):'';if(id!==HB.id)apply(id);if(!id)return;
 const T=TH[id],S=HB.S;HB.t+=dt;HB.dt=dt;for(const c in FL){FL[c]-=dt;if(FL[c]<=0){delete FL[c];boss.classList.remove(c);}}
 const fr=clamp(B.hp/B.maxHp,0,1),ch=B.chip===undefined?fr:clamp(B.chip,0,1);HB.fr=fr;
 boss.style.setProperty('--hp',fr.toFixed(4));boss.style.setProperty('--chip',Math.max(fr,ch).toFixed(4));
 W=bar.clientWidth||W;BH=bar.clientHeight||BH;
 const drop=HB.last-fr;HB.last=fr;HB.accT-=dt;if(HB.accT<=0)HB.acc=0;
 if(drop>1e-6&&drop<.4){HB.acc+=drop;HB.accT=.15;if(T.hit)T.hit(drop,S);}
 if(B.phase>HB.ph&&T.phase)T.phase(S);HB.ph=B.phase;
 if(T.tick)T.tick(dt,fr,S,B);
 const cw=Math.max(1,Math.round(W-4)),chh=Math.max(1,Math.round(BH-4));if(cv.width!==cw)cv.width=cw;if(cv.height!==chh)cv.height=chh;
 cx.clearRect(0,0,cw,chh);cx.shadowBlur=0;if(T.draw)T.draw(cx,cw,chh,HB.t,S,fr);
 ptTick(dt);}
{const uh=updateHUD;updateHUD=function(dt){const r=uh.apply(this,arguments);try{hbTick(dt);}catch(e){console.warn('barras de chefe:',e);}return r;};}
// críticos (Aethelis: anéis áuricos nas gemas)
{const dt0=dmgText;dmgText=function(pos,txt,cls){const r=dt0.apply(this,arguments);if(cls&&/\bcrit\b/.test(cls)&&HB.id&&TH[HB.id].crit)TH[HB.id].crit(HB.S);return r;};}
window.HB28=HB;
}
