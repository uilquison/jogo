'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 44a — TELA DE CARREGAMENTO (0% – 100%)
//  Carregada logo no início do <body>, antes dos modelos: não depende de nada do jogo.
//  Progresso real: conta os <script> que terminaram de carregar (modelos e upds) até 85%;
//  85–100% = o onload do jogo (compilação dos shaders) até o botão de início ser liberado.
//  Em 100%: o mini buraco negro da ponta da barra se expande numa onda violeta-dourada
//  e dissolve a tela (0,8 s) sobre a câmera viva da tela de título (upd-44-titulo.js).
// =====================================================================
(function(){
const L44=window.L44={n:0,shown:0,ready:false,done:false};
const STAGES=[[25,'ESCULPINDO A FRATURA CÓSMICA...'],[55,'CANALIZANDO OS RIOS DE SHIMMER...'],[85,'DESPERTANDO OS PRIMORDIAIS...'],[101,'ALINHANDO O HORIZONTE DE EVENTOS...']];
const TIPS=['Use o contra-ataque certo (<b>Clique Dir.</b>) no brilho dourado para anular golpes fatais dos Primordiais.',
 'Atravessar um Rio de Shimmer com <b>Shift</b> ativa o Faseamento Estelar, dobrando a regeneração de Voo.',
 'Voar na metade superior da arena da Singularidade Ômega drena 2.5x mais energia — gerencie sua altitude.',
 'Quebrar as garras de obsidiana da Singularidade Ômega arranca fatias massivas de sua vida total.',
 'Acumule <b>RAIVA [R]</b> atacando de perto e <b>ADRENALINA [V]</b> esquivando no último instante.'];
const RUN='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';let runes='';for(let i=0;i<160;i++)runes+=RUN[(i*7+3)%RUN.length]+(i%6===5?' ◆ ':' ');
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#ld44{position:fixed;inset:0;z-index:100000;background:#05020A;overflow:hidden;font-family:'Chakra Petch','Segoe UI',system-ui,sans-serif;color:#f1e9ff;user-select:none;cursor:wait}
#ld44 canvas{position:absolute;inset:0;width:100%;height:100%}
#ld44 .neb{position:absolute;inset:-12%;background:radial-gradient(ellipse 42% 32% at 30% 38%,rgba(122,40,210,.30),transparent 70%),radial-gradient(ellipse 38% 28% at 72% 64%,rgba(214,40,160,.20),transparent 70%),radial-gradient(ellipse 65% 50% at 50% 52%,rgba(59,15,112,.38),transparent 76%);filter:blur(12px);animation:ld44neb 24s ease-in-out infinite alternate}
@keyframes ld44neb{to{transform:scale(1.08) rotate(3deg) translate(1.5%,-1%)}}
#ld44 .fr{position:absolute;inset:16px;border:1px solid rgba(201,162,77,.5);box-shadow:inset 0 0 0 5px rgba(5,2,10,1),inset 0 0 0 6px rgba(201,162,77,.2);pointer-events:none}
#ld44 .fr i{position:absolute;width:14px;height:14px;border:1px solid #c9a24d;background:#05020A;transform:rotate(45deg);box-shadow:0 0 8px rgba(251,191,36,.5)}
#ld44 .fr i:nth-child(1){left:-8px;top:-8px}#ld44 .fr i:nth-child(2){right:-8px;top:-8px}#ld44 .fr i:nth-child(3){left:-8px;bottom:-8px}#ld44 .fr i:nth-child(4){right:-8px;bottom:-8px}
#ld44 .ru{position:absolute;left:40px;right:40px;overflow:hidden;white-space:nowrap;font:12px/1 'Segoe UI Historic','Segoe UI Symbol',serif;letter-spacing:.35em;color:rgba(201,162,77,.42);text-align:center}
#ld44 .ru.t{top:24px}#ld44 .ru.b{bottom:24px}
#ld44 .mid{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(760px,86vw);display:flex;flex-direction:column;align-items:center}
#ld44 .emb{position:relative;width:min(640px,80vw);aspect-ratio:1100/480;display:grid;place-items:center}
#ld44 .emb img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 26px rgba(139,92,246,.55));animation:ld44br 4s ease-in-out infinite alternate}
#ld44 .emb .nm{font:700 clamp(46px,8vw,96px)/1 'Chakra Petch',sans-serif;letter-spacing:.18em;background:linear-gradient(180deg,#f3e8ff,#a855f7 60%,#4c1d95);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 20px rgba(168,85,247,.6))}
@keyframes ld44br{to{filter:drop-shadow(0 0 40px rgba(168,85,247,.85))}}
#ld44 .sub{margin-top:4px;font:italic 600 clamp(15px,1.8vw,22px)/1 'Cormorant Garamond',Georgia,serif;letter-spacing:.32em;color:#fde68a;text-shadow:0 0 16px rgba(251,191,36,.55)}
#ld44 .bar{position:relative;width:min(620px,74vw);height:40px;margin-top:44px}
#ld44 .trk{position:absolute;left:0;right:0;top:15px;height:10px;background:linear-gradient(180deg,#0a0611,#16101f);border:1px solid #c9a24d;box-shadow:0 0 0 3px #05020A,0 0 0 4px rgba(201,162,77,.3),inset 0 2px 6px #000;overflow:hidden}
#ld44 .fill{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#22d3ee,#a855f7,#ec4899,#22d3ee,#a855f7);background-size:200% 100%;animation:ld44flow 2.2s linear infinite;box-shadow:0 0 12px rgba(168,85,247,.8)}
#ld44 .fill::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.28) 0 6px,transparent 6px 18px);animation:ld44str 1s linear infinite;mix-blend-mode:screen}
@keyframes ld44flow{to{background-position:-200% 0}}@keyframes ld44str{to{background-position:36px 0}}
#ld44 .bh{position:absolute;top:20px;left:0;width:0;height:0}
#ld44 .bh .disk{position:absolute;left:-26px;top:-26px;width:52px;height:52px;transform:rotateX(68deg);transform-style:preserve-3d}
#ld44 .bh .disk::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,#fff4c2,#fbbf24 18%,rgba(251,146,60,.15) 40%,#f59e0b 60%,rgba(168,85,247,.25) 80%,#fff4c2);-webkit-mask:radial-gradient(circle,transparent 34%,#000 38%,#000 62%,transparent 70%);mask:radial-gradient(circle,transparent 34%,#000 38%,#000 62%,transparent 70%);animation:ld44spin 1.1s linear infinite;filter:drop-shadow(0 0 6px #fbbf24)}
#ld44 .bh .core{position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;background:#000;box-shadow:0 0 0 1.5px rgba(255,228,160,.9),0 0 10px 3px rgba(168,85,247,.85),0 0 22px 6px rgba(251,191,36,.35)}
@keyframes ld44spin{to{transform:rotate(360deg)}}
#ld44 .row{width:min(620px,74vw);display:flex;justify-content:space-between;margin-top:10px;font:700 12px/1 'Chakra Petch',sans-serif;letter-spacing:.24em;color:#c4b5fd}
#ld44 .row b{color:#fde68a;font-variant-numeric:tabular-nums}
#ld44 .tip{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);width:min(820px,84vw);text-align:center;font:italic 500 clamp(13px,1.3vw,16px)/1.5 'Exo 2','Segoe UI',sans-serif;color:#d8cff5;transition:opacity .45s}
#ld44 .tip small{display:block;font:700 10px/1 'Chakra Petch',sans-serif;font-style:normal;letter-spacing:.4em;color:#c9a24d;margin-bottom:8px}
#ld44 .tip b{color:#fde68a;font-style:normal}
#ld44 .tip.off{opacity:0}
#ld44w{position:fixed;z-index:100001;pointer-events:none;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle,transparent 58%,rgba(255,236,170,.95) 63%,rgba(168,85,247,.9) 68%,rgba(236,72,153,.4) 73%,transparent 80%)}
`}));
const el=document.createElement('div');el.id='ld44';
el.innerHTML=`<div class="neb"></div><canvas></canvas><div class="fr"><i></i><i></i><i></i><i></i></div><div class="ru t">${runes}</div><div class="ru b">${runes}</div>
<div class="mid"><div class="emb"><div class="nm">CALAMITY</div></div><div class="sub">— O FIRMAMENTO ETERNO —</div>
<div class="bar"><div class="trk"><div class="fill"></div></div><div class="bh"><i class="disk"></i><i class="core"></i></div></div>
<div class="row"><span class="stg">${STAGES[0][1]}</span><b class="pc">0%</b></div></div>
<div class="tip"><small>DICA DO FIRMAMENTO</small><span class="tx"></span></div>`;
document.body.appendChild(el);
const q=s=>el.querySelector(s);
// emblema: usa o logo alado da tela de início assim que o parser chegar nele
const lg=setInterval(()=>{const im=document.querySelector('#start img.logoimg');if(!im)return;clearInterval(lg);const c=new Image();c.src=im.src;c.alt='Calamity';const e=q('.emb');e.innerHTML='';e.appendChild(c);},40);
// estrelas cintilantes
const cv=q('canvas'),cx=cv.getContext('2d');const ST=[];for(let i=0;i<260;i++)ST.push([Math.random(),Math.random(),Math.random()*1.4+.3,Math.random()*6.28,Math.random()*2+.5,Math.random()<.15]);
function sky(t){const w=cv.width=innerWidth,h=cv.height=innerHeight;cx.clearRect(0,0,w,h);
 for(const s of ST){const a=.35+.65*Math.abs(Math.sin(t*.001*s[4]+s[3]));cx.fillStyle=s[5]?`rgba(253,230,138,${a})`:`rgba(226,214,255,${a})`;cx.beginPath();cx.arc(s[0]*w,s[1]*h,s[2],0,6.283);cx.fill();}}
// dicas
let ti=Math.floor(Math.random()*TIPS.length);q('.tip .tx').innerHTML=TIPS[ti];
const tipIv=setInterval(()=>{const t=q('.tip');t.classList.add('off');setTimeout(()=>{ti=(ti+1)%TIPS.length;q('.tip .tx').innerHTML=TIPS[ti];t.classList.remove('off');},450);},3500);
// progresso
const cnt=e=>{if(e.target&&e.target.tagName==='SCRIPT')L44.n++;};
document.addEventListener('load',cnt,true);document.addEventListener('error',cnt,true);
const rdy=setInterval(()=>{const b=document.getElementById('goBtn');if(b&&!b.disabled){L44.ready=true;clearInterval(rdy);}},80);
let last=performance.now(),leaving=false;
function tick(now){if(L44.done)return;const dt=Math.min(.1,(now-last)/1000);last=now;
 const tot=Math.max(102,document.querySelectorAll('script[src]').length-1);
 const tgt=L44.ready?100:Math.min(85,L44.n/tot*85);
 L44.shown=L44.ready?Math.min(100,L44.shown+dt*45):Math.min(tgt,L44.shown+Math.max(dt*6,(tgt-L44.shown)*Math.min(1,dt*5)));
 const p=L44.shown;q('.fill').style.width=p+'%';q('.bh').style.left=p+'%';q('.pc').textContent=Math.floor(p)+'%';
 q('.stg').textContent=STAGES.find(s=>p<s[0])[1];
 sky(now);
 if(p>=100&&!leaving){leaving=true;setTimeout(dissolve,180);}
 requestAnimationFrame(tick);}
requestAnimationFrame(tick);
function dissolve(){const r=q('.bh .core').getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2;
 const maxR=Math.hypot(Math.max(X,innerWidth-X),Math.max(Y,innerHeight-Y))+120;
 const w=document.createElement('div');w.id='ld44w';w.style.left=X+'px';w.style.top=Y+'px';document.body.appendChild(w);
 try{window.dispatchEvent(new Event('l44reveal'));}catch(e){}
 const t0=performance.now();(function st(now){const k=Math.min(1,(now-t0)/800),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,R=e*maxR;
  const m=`radial-gradient(circle at ${X}px ${Y}px,transparent ${R}px,#000 ${R+90}px)`;el.style.webkitMaskImage=m;el.style.maskImage=m;
  w.style.width=w.style.height=(R*2.3+40)+'px';w.style.opacity=String(1-k*.85);
  if(k<1)requestAnimationFrame(st);else{L44.done=true;clearInterval(tipIv);el.remove();w.remove();document.removeEventListener('load',cnt,true);document.removeEventListener('error',cnt,true);try{window.dispatchEvent(new Event('l44done'));}catch(e){}}})(t0);}
})();
