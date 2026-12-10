'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 44 — TELA DE TÍTULO LATERAL (roteiro "calamity_eternal_firmament_opening_v2")
//  · Sem container: o menu fica nos 38% da esquerda, sobre fumaça roxa procedural (canvas de baixa
//    resolução, ruído fbm com domínio distorcido, paleta #06020E → #1C0A36 → #3B0F70) que se
//    desfaz em tentáculos sobre o cenário; os 62% da direita mostram o mundo 3D ao vivo.
//  · Submenus "in-smoke" (CONTROLES, CONFIGURAÇÕES, GRÁFICOS, FINAIS) trocam de lugar com os botões
//    na mesma coluna, com ← VOLTAR (ou ESC). Ajustes salvos em localStorage 'u44_cfg' e aplicados de verdade.
//  · Câmera de título: órbita lenta (0,035 rad/s, vai e volta) atrás do cavaleiro, que fica parado
//    olhando para o Buraco Negro; setViewOffset empurra a cena para a direita.
//  · ADENTRAR O FIRMAMENTO: sino cósmico, menu desliza e evapora (0,55 s), a câmera faz um blend de 1,2 s
//    (cubic in-out) até a câmera de combate, sem tela preta; aos 1,2 s o HUD entra e os comandos destravam.
//    Primeira vez (sem progresso salvo) ainda passa pelo prólogo do upd-17. ?boss=N e #u17t usam o fluxo antigo.
// =====================================================================
{
const T44={title:true,blend:null,lock:0,view:'main'};window.T44=T44;
const CK='u44_cfg';
const DEF={sens:1,invY:false,master:100,music:100,sfx:100,shake:100,hitstop:true,dmg:'full',preset:'epic',res:100,shim:'full',bloom:true,fog:true,fps:0};
const PRE={perf:{res:70,shim:'simple',bloom:false,fog:false,fps:60},bal:{res:85,shim:'full',bloom:true,fog:true,fps:60},epic:{res:100,shim:'full',bloom:true,fog:true,fps:0}};
let CFG=Object.assign({},DEF);try{Object.assign(CFG,JSON.parse(LS.get(CK)||'{}'));}catch(e){}
const save=()=>LS.set(CK,JSON.stringify(CFG));
const E44='cubic-bezier(.16,1,.3,1)';

// ---------- CSS ----------
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#start{display:block;background:none!important;padding:0!important;pointer-events:none}
#start>.card{display:none!important}
#t44{position:fixed;inset:0;pointer-events:none;font-family:var(--body)}
#t44smoke{position:absolute;left:0;top:0;width:62vw;height:100vh;filter:blur(7px);opacity:0;transition:opacity 1.4s ease}
#t44.in #t44smoke{opacity:1}
#t44 .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,1,10,.62) 0%,rgba(4,1,10,.38) 24%,rgba(4,1,10,0) 42%);opacity:0;transition:opacity 1.2s}
#t44.in .shade{opacity:1}
#t44 .col{position:absolute;left:max(4.2vw,28px);top:0;bottom:0;width:min(30vw,520px);min-width:330px;display:grid;align-items:center;pointer-events:auto}
#t44 .v{grid-area:1/1;display:flex;flex-direction:column;align-items:center;text-align:center;opacity:0;translate:-30px 0;pointer-events:none;transition:opacity .35s ease,translate .45s ${E44}}
#t44 .v.on{opacity:1;translate:0 0;pointer-events:auto}
#t44 .v.main>*{opacity:0;translate:-22px 0;transition:opacity .6s ease,translate .7s ${E44}}
#t44.in .v.main>*{opacity:1;translate:0 0}
${[1,2,3,4,5,6,7].map(i=>`#t44.in .v.main>*:nth-child(${i}){transition-delay:${.08*i}s}`).join('')}
#t44 .tag{display:flex;align-items:center;gap:12px;width:100%;font:700 11px/1 var(--display);letter-spacing:.38em;color:#e9c46a;text-shadow:0 0 10px rgba(251,191,36,.4);white-space:nowrap}
#t44 .tag i{flex:1;height:1px;background:linear-gradient(90deg,transparent,#c9a24d);position:relative}
#t44 .tag i:last-child{background:linear-gradient(90deg,#c9a24d,transparent)}
#t44 .tag i::after{content:"";position:absolute;top:-3px;width:6px;height:6px;background:#fbbf24;transform:rotate(45deg);box-shadow:0 0 6px #fbbf24}
#t44 .tag i:first-child::after{right:-1px}#t44 .tag i:last-child::after{left:-1px}
#t44 .logo{width:100%;margin:14px 0 2px}
#t44 .logo img{width:100%;display:block;filter:drop-shadow(0 0 22px rgba(139,92,246,.55));animation:t44glow 4.5s ease-in-out infinite alternate}
@keyframes t44glow{to{filter:drop-shadow(0 0 38px rgba(168,85,247,.85)) brightness(1.08)}}
#t44 .subt{font:italic 600 clamp(22px,2.3vw,34px)/1.1 var(--serif);letter-spacing:.12em;background:linear-gradient(180deg,#fff7d6,#fbbf24 55%,#b7791f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 12px rgba(251,191,36,.45))}
#t44 .rdiv{display:flex;align-items:center;gap:8px;width:72%;margin:14px 0 26px}
#t44 .rdiv i{flex:1;height:1px;background:linear-gradient(90deg,transparent,#c9a24d,transparent)}
#t44 .rdiv b{width:9px;height:9px;transform:rotate(45deg);border:1px solid #fbbf24;box-shadow:0 0 8px #fbbf24}
#t44 .rdiv b+b{width:5px;height:5px;background:#fbbf24}
#t44 .cta{filter:drop-shadow(0 0 14px rgba(139,92,246,.55));transition:filter .3s}
#t44 .cta:hover{filter:drop-shadow(0 0 22px rgba(251,191,36,.6));animation:t44pulse 1.1s ease-in-out infinite}
@keyframes t44pulse{50%{scale:1.035}}
#t44 .ring{padding:2px;background:linear-gradient(180deg,#fff1c2,#fbbf24 45%,#a16207);clip-path:polygon(22px 0,calc(100% - 22px) 0,100% 50%,calc(100% - 22px) 100%,22px 100%,0 50%)}
#t44 #goBtn{display:block;position:relative;isolation:isolate;font:700 15px/1 var(--display);letter-spacing:.24em;color:#fff4d6;text-shadow:0 0 10px rgba(251,191,36,.7);background:#0b0418;border:0;padding:19px 46px;cursor:pointer;clip-path:polygon(21px 0,calc(100% - 21px) 0,100% 50%,calc(100% - 21px) 100%,21px 100%,0 50%);overflow:hidden}
#t44 #goBtn::before,#t44 #goBtn::after{content:"";position:absolute;z-index:-1;clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
#t44 #goBtn::before{inset:3px;background:#e9c46a}
#t44 #goBtn::after{inset:4px;background:radial-gradient(ellipse at 50% 0%,#6d28d9,#3b0f70 55%,#1c0a36)}
#t44 #goBtn:hover{color:#fff;filter:brightness(1.15)}
#t44 #goBtn:disabled{filter:grayscale(.7) brightness(.7);cursor:wait}
#t44 .sec{display:flex;flex-direction:column;gap:4px;margin-top:22px;width:100%;align-items:center}
#t44 .sec button,#t44 .back{position:relative;background:none;border:0;cursor:pointer;font:700 13px/1 var(--display);letter-spacing:.3em;color:rgba(233,224,255,.72);padding:10px 34px;transition:color .2s,letter-spacing .3s ${E44},text-shadow .2s}
#t44 .sec button::before,#t44 .sec button::after{content:"";position:absolute;top:50%;width:6px;height:6px;margin-top:-3px;border:1px solid #c9a24d;transform:rotate(45deg);transition:transform .35s ${E44},background .2s,box-shadow .2s}
#t44 .sec button::before{left:10px}#t44 .sec button::after{right:10px}
#t44 .sec button:hover,#t44 .sec button:focus-visible{color:#fff;letter-spacing:.36em;text-shadow:0 0 12px rgba(168,85,247,.9);outline:none}
#t44 .sec button:hover::before,#t44 .sec button:hover::after{transform:rotate(225deg);background:#fbbf24;box-shadow:0 0 8px #fbbf24}
#t44 .foot{margin-top:22px;font:500 12px/1.5 var(--body);color:rgba(196,181,253,.6)}
#t44 .hd{width:100%;display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
#t44 .back{padding:8px 0;font-size:12px;color:#e9c46a}
#t44 .back:hover{color:#fff;text-shadow:0 0 10px #fbbf24}
#t44 h2{margin:0;font:700 22px/1 var(--display);letter-spacing:.3em;color:#fff;text-shadow:0 0 16px rgba(139,92,246,.9)}
#t44 .v.sub .rdiv{width:100%;margin:8px 0 14px}
#t44 .bd{width:100%;max-height:68vh;overflow:auto;text-align:left;padding-right:6px;scrollbar-width:thin;scrollbar-color:#6d28d9 transparent}
#t44 .gh{font:700 10px/1 var(--display);letter-spacing:.34em;color:#c9a24d;margin:16px 0 8px}
#t44 .gh:first-child{margin-top:0}
#t44 .kb{display:grid;grid-template-columns:150px 1fr;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(201,162,77,.10);font:500 13px/1.35 var(--body);color:#e9e2ff}
#t44 .kb b{font:700 11px/1 var(--display);letter-spacing:.1em;color:#fde68a}
#t44 .op{display:grid;grid-template-columns:1fr auto;gap:6px 14px;align-items:center;padding:9px 0;border-bottom:1px solid rgba(201,162,77,.10);font:600 13px/1.3 var(--body);color:#e9e2ff}
#t44 .op small{display:block;font:400 11px/1.3 var(--body);color:rgba(196,181,253,.6)}
#t44 .op .val{font:700 12px/1 var(--display);color:#fde68a;min-width:46px;text-align:right;font-variant-numeric:tabular-nums}
#t44 .op input[type=range]{grid-column:1/-1;width:100%;accent-color:#a855f7;height:4px;cursor:pointer}
#t44 .seg{display:flex;gap:3px}
#t44 .seg button{background:rgba(59,15,112,.35);border:1px solid rgba(201,162,77,.3);color:#cfc3f5;font:700 10px/1 var(--display);letter-spacing:.12em;padding:7px 9px;cursor:pointer;transition:all .2s}
#t44 .seg button:hover{border-color:#fbbf24;color:#fff}
#t44 .seg button.on{background:linear-gradient(180deg,#7c3aed,#3b0f70);border-color:#fbbf24;color:#fff;box-shadow:0 0 10px rgba(168,85,247,.6)}
#t44 .cnt{font:700 13px/1 var(--display);letter-spacing:.3em;color:#fde68a;text-align:center;margin-bottom:14px}
#t44 .cnt b{font-size:20px;color:#fff;text-shadow:0 0 12px #fbbf24}
#t44 .end{display:grid;grid-template-columns:62px 1fr;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid rgba(201,162,77,.12)}
#t44 .end svg{width:62px;height:62px}
#t44 .end .no{font:700 10px/1 var(--display);letter-spacing:.3em;color:#c9a24d}
#t44 .end .nm{font:700 15px/1.2 var(--display);letter-spacing:.08em;color:#fff;margin:5px 0 4px;text-shadow:0 0 12px rgba(251,191,36,.5)}
#t44 .end .cd{font:500 12px/1.4 var(--body);color:#ddd5f7}
#t44 .end .rw{font:600 11px/1.4 var(--body);color:#fde68a;margin-top:4px}
#t44 .end.lk .nm{color:rgba(233,224,255,.35);text-shadow:none;letter-spacing:.3em}
#t44 .end.lk .cd{font-style:italic;color:rgba(201,162,77,.62)}
#t44 .end.lk svg{opacity:.35;filter:grayscale(1)}
#t44.out .col{transition:translate .55s cubic-bezier(.6,0,.8,.4),opacity .55s ease;translate:-90px 0;opacity:0;pointer-events:none}
#t44.out #t44smoke,#t44.out .shade{transition:opacity .55s ease,translate .55s cubic-bezier(.6,0,.8,.4);opacity:0;translate:-90px 0}
body.n44c .dn.weak,body.n44c .dn.info{display:none!important}
body.n44c .dn{font-size:13px}body.n44c .dn.crit,body.n44c .dn.adr{font-size:16px}
@media (max-width:900px){#t44 .col{width:86vw;min-width:0}#t44smoke{width:100vw}}
`}));

// ---------- HTML ----------
const KB=[['WASD','Mover pelo terreno'],['MOUSE','Câmera'],['ESPAÇO','Pular / no ar: voar (F alterna o voo)'],['ESPAÇO / C','Subir / descer voando'],['CLIQUE ESQ.','Atacar'],['CLIQUE DIR.','Escudo Dourado / Parry Temporal'],['SHIFT','Dash invulnerável'],['Q','Mirar'],['T / RODA-CLIQUE','Travar mira no chefe'],['R','Ativar Raiva (+50% dano corpo a corpo)'],['V','Ativar Adrenalina (3x dano)'],['E','Interagir'],['1 – 6 / RODA','Alternar Armas de Realidade'],['P','Pausa']];
const rdiv='<div class="rdiv"><i></i><b></b><b></b><b></b><i></i></div>';
const hd=t=>`<div class="hd"><button class="back" data-back>← VOLTAR</button><h2>${t}</h2></div>${rdiv}`;
const sl=(k,lab,min,max,st,fmt,sm)=>`<div class="op"><span>${lab}${sm?`<small>${sm}</small>`:''}</span><span class="val" data-val="${k}"></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${st}" data-fmt="${fmt}"></div>`;
const sg=(k,lab,opts,sm)=>`<div class="op"><span>${lab}${sm?`<small>${sm}</small>`:''}</span><div class="seg" data-k="${k}">${opts.map(o=>`<button data-o="${o[0]}">${o[1]}</button>`).join('')}</div></div>`;
const root=document.createElement('div');root.id='t44';
root.innerHTML=`<canvas id="t44smoke" width="120" height="120"></canvas><div class="shade"></div><div class="col">
<div class="v main on" data-v="main">
 <div class="tag"><i></i><span>GAUNTLET DE CHEFES PRIMORDIAIS</span><i></i></div>
 <div class="logo"></div>
 <div class="subt">O Firmamento Eterno</div>
 ${rdiv}
 <div class="cta"><div class="ring"></div></div>
 <nav class="sec"><button data-go="controles">CONTROLES</button><button data-go="configuracoes">CONFIGURAÇÕES</button><button data-go="graficos">GRÁFICOS</button><button data-go="finais">FINAIS</button></nav>
 <div class="foot">Som recomendado — o ritmo importa contra Aethelis.</div>
</div>
<div class="v sub" data-v="controles">${hd('CONTROLES')}<div class="bd">
 <div class="gh">ATALHOS</div>${KB.map(k=>`<div class="kb"><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}
 <div class="gh">AJUSTES RÁPIDOS</div>${sl('sens','Sensibilidade da Câmera',.2,2.5,.05,'x')}${sg('invY','Inverter Eixo Vertical (Y)',[['0','NÃO'],['1','SIM']])}
</div></div>
<div class="v sub" data-v="configuracoes">${hd('CONFIGURAÇÕES')}<div class="bd">
 <div class="gh">MIXAGEM DE ÁUDIO</div>${sl('master','Volume Geral',0,100,1,'%')}${sl('music','Música & Temas de Chefes',0,100,1,'%','Avatar of Emptiness e os filtros dinâmicos de batalha')}${sl('sfx','Efeitos Sonoros (SFX)',0,100,1,'%','Avisos "CLANG!", estalos de cristal e parry')}
 <div class="gh">SENSAÇÃO DE COMBATE</div>${sl('shake','Intensidade do Tremor de Câmera',0,100,1,'%')}${sg('hitstop','Hit-Stop Cinematográfico',[['1','ATIVADO'],['0','DESATIVADO']])}${sg('dmg','Números de Dano Flutuantes',[['compact','COMPACTO'],['full','COMPLETO']])}
</div></div>
<div class="v sub" data-v="graficos">${hd('GRÁFICOS')}<div class="bd">
 <div class="gh">PREDEFINIÇÃO GERAL</div>${sg('preset','Qualidade',[['perf','DESEMPENHO'],['bal','EQUILIBRADO'],['epic','ÉPICO CÓSMICO']])}
 <div class="gh">CONTROLES INDIVIDUAIS</div>${sg('res','Escala de Resolução 3D',[['70','70%'],['85','85%'],['100','100%']])}${sg('shim','Shader Prismático dos Rios de Shimmer',[['simple','SIMPLES'],['full','IRIDESCENTE']])}${sg('bloom','Bloom & Discos de Acreção',[['1','ATIVADO'],['0','DESATIVADO']])}${sg('fog','Névoa Volumétrica nos Cânions',[['1','ATIVADO'],['0','DESATIVADO']])}${sg('fps','Taxa de Quadros (FPS)',[['60','60'],['120','120'],['0','ILIMITADO']])}
</div></div>
<div class="v sub" data-v="finais">${hd('FINAIS')}<div class="bd" id="t44fin"></div></div>
</div>`;
$('start').appendChild(root);
const q=s=>root.querySelector(s),qa=s=>root.querySelectorAll(s);
{const im=$('start').querySelector('img.logoimg');if(im)q('.logo').appendChild(im);else q('.logo').innerHTML='<div style="font:700 64px/1 var(--display);letter-spacing:.16em;color:#c4b5fd">CALAMITY</div>';}
q('.ring').appendChild($('goBtn'));

// ---------- navegação in-smoke ----------
function show(v){T44.view=v;qa('.v').forEach(e=>e.classList.toggle('on',e.dataset.v===v));if(v==='finais')buildEndings();if(sfxOk())tone('sine',v==='main'?660:880,v==='main'?520:1100,.12,.03);}
const sfxOk=()=>typeof AU!=='undefined'&&AU.ctx;
qa('[data-go]').forEach(b=>b.onclick=()=>{auInit();show(b.dataset.go);});
qa('[data-back]').forEach(b=>b.onclick=()=>show('main'));
addEventListener('keydown',e=>{if(e.code==='Escape'&&T44.title&&!started&&T44.view!=='main'){show('main');}});

// ---------- ajustes ----------
const fmtV=(k,v,f)=>f==='x'?(+v).toFixed(2)+'x':Math.round(v)+'%';
function syncUI(){qa('input[data-k]').forEach(i=>{i.value=CFG[i.dataset.k];q(`[data-val="${i.dataset.k}"]`).textContent=fmtV(i.dataset.k,CFG[i.dataset.k],i.dataset.fmt);});
 qa('.seg').forEach(s=>{const k=s.dataset.k;let v=CFG[k];if(typeof v==='boolean')v=v?'1':'0';s.querySelectorAll('button').forEach(b=>b.classList.toggle('on',String(v)===b.dataset.o));});}
qa('input[data-k]').forEach(i=>i.oninput=()=>{CFG[i.dataset.k]=+i.value;save();syncUI();apply();});
qa('.seg').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=s.dataset.k,o=b.dataset.o;
 if(typeof DEF[k]==='boolean')CFG[k]=o==='1';else if(typeof DEF[k]==='number')CFG[k]=+o;else CFG[k]=o;
 if(k==='preset')Object.assign(CFG,PRE[o]);else if(PRE[CFG.preset]&&['res','shim','bloom','fog','fps'].includes(k)){const P0=PRE[CFG.preset];if(['res','shim','bloom','fog','fps'].some(x=>P0[x]!==CFG[x]))CFG.preset='custom';}
 save();syncUI();apply();if(sfxOk())tone('triangle',1200,1200,.05,.03);}));

// volume das faixas em arquivo (<audio>): multiplica o volume pedido pelo Geral × Música
const VD=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'volume'),WANT=new WeakMap(),MEDIA=new Set();
const musMul=()=>CFG.master/100*CFG.music/100*(window.U44MUF===undefined?1:window.U44MUF);// U44MUF: abafamento na pausa (upd-45)
if(VD&&VD.set)Object.defineProperty(HTMLMediaElement.prototype,'volume',{configurable:true,enumerable:true,
 get(){return WANT.has(this)?WANT.get(this):VD.get.call(this);},
 set(v){v=Math.min(1,Math.max(0,+v||0));WANT.set(this,v);MEDIA.add(this);VD.set.call(this,Math.min(1,v*musMul()));}});
function applyAudio(){if(typeof AU!=='undefined'&&AU.ctx&&AU.out){AU.out.gain.value=.85*CFG.master/100;AU.mus.gain.value=.42*CFG.music/100;AU.sfx.gain.value=.8*CFG.sfx/100;}
 MEDIA.forEach(m=>{try{VD.set.call(m,Math.min(1,(WANT.get(m)||0)*musMul()));}catch(e){}});}
setInterval(applyAudio,250);
let lastShim=null,lastRes=null;
function apply(){applyAudio();document.body.classList.toggle('n44c',CFG.dmg==='compact');
 if(lastRes!==CFG.res){lastRes=CFG.res;try{applyPR();}catch(e){}}
 const sh=CFG.shim==='simple';if(lastShim!==sh&&window.U41&&!U41.off&&U41.simples){lastShim=sh;try{U41.simples(sh);}catch(e){}}}

// resolução 3D: escala o pixel ratio usado pelo applyPR (a resolução dinâmica continua por cima)
{const a0=applyPR;applyPR=function(){const c=curPR;curPR=c*CFG.res/100;try{return a0.apply(this,arguments);}finally{curPR=c;}};}
// limite de FPS
{const f0=frame;let lastF=0;frame=function(){const cap=CFG.fps;if(cap>0){const now=performance.now();if(now-lastF<1000/cap-1.5){requestAnimationFrame(frame);return;}lastF=now;}return f0.apply(this,arguments);};}
// tremor de câmera
const wrapShake=(fn,dec)=>function(dt){const f=CFG.shake/100;if(Math.abs(f-1)<.001)return fn.apply(this,arguments);const s=shake;shake=s*f;const r=fn.apply(this,arguments);shake=f>.001?shake/f:Math.max(0,s-(dt||0)*dec);return r;};
updateCamera=wrapShake(updateCamera,2.5);updateCine=wrapShake(updateCine,2.2);
// hit-stop + comandos travados durante o blend de entrada
{const g0=gameFrame;gameFrame=function(dt){if(!CFG.hitstop)hitStop=0;
 if(T44.lock>0){for(const k in keys)keys[k]=false;mouseL=mouseR=false;yaw=T44.lockYaw;pitch=T44.lockPitch;}
 return g0.apply(this,arguments);};}
// sensibilidade e eixo Y invertido (somados ao listener da base, que usa 0.0023)
addEventListener('mousemove',e=>{if(!started||paused||CN.on||T44.lock>0)return;if(!(locked||lockFailed))return;
 const s=CFG.sens,sy=s*(CFG.invY?-1:1);if(s===1&&sy===1)return;yaw-=e.movementX*.0023*(s-1);pitch=clamp(pitch-e.movementY*.0023*(sy-1),-.95,1.15);});
// névoa (só durante o render) e bloom
{const rv=renderViews;renderViews=function(){if(typeof bloom!=='undefined'&&bloom)bloom.enabled=CFG.bloom;
 const f=scene.fog,d=f&&f.density;if(f&&!CFG.fog&&d!==undefined)f.density=d*.5;
 try{return rv.apply(this,arguments);}finally{if(f&&!CFG.fog&&d!==undefined)f.density=d;}};}

// ---------- FINAIS ----------
const seal=(c1,c2,glyph)=>`<svg viewBox="0 0 64 64"><defs><radialGradient id="g${c1.slice(1)}"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></radialGradient></defs><polygon points="32,2 60,17 60,47 32,62 4,47 4,17" fill="url(#g${c1.slice(1)})" stroke="#fbbf24" stroke-width="2"/><polygon points="32,9 54,21 54,43 32,55 10,43 10,21" fill="none" stroke="#fde68a" stroke-opacity=".5"/>${glyph}</svg>`;
const ENDS=[{no:'FINAL I',nm:'Engrenagem Partida',ok:()=>LS.get('vitoria_0')==='1'||LS.get('trofeu_0')==='1',
  cd:'Derrotar Aethelgard, O Guardião do Tempo.',rw:'Troféu: Engrenagem Primordial · +5% recarga de Dash',
  clue:'"O tempo range sob asas de bronze. Silencie o seu tique-taque."',
  s:seal('#3b2a0a','#b7791f','<circle cx="32" cy="32" r="11" fill="none" stroke="#fff4c2" stroke-width="3" stroke-dasharray="5 3"/><path d="M26 22 L38 42" stroke="#1a0f00" stroke-width="3"/>')},
 {no:'FINAL II',nm:'Exceção Fatal (0x00000000)',ok:()=>LS.get('vitoria_6')==='1'||LS.get('trofeu_6')==='1',
  cd:'Sobreviver ao colapso CRT e apagar o Null Avatar.',rw:'Cicatriz de Nulo na Galeria Rúnica',
  clue:'"Quando a tela jurar que tudo acabou, apague quem escreveu o erro."',
  s:seal('#12051f','#6d28d9','<text x="32" y="38" text-anchor="middle" font-family="Consolas,monospace" font-size="15" font-weight="700" fill="#f5f3ff">0x0</text>')},
 {no:'FINAL VERDADEIRO',nm:'Horizonte Encarnado',ok:()=>LS.get('vitoria_8')==='1'||LS.get('trofeu_8')==='1',
  cd:'Completar o Protocolo do Horizonte Zero (0xOMEGA) e derrotar a SINGULARIDADE_ÔMEGA (1B HP).',rw:'Troféu: Horizonte Encarnado · Pet: Mini-Singularidade Ômega',
  clue:'"Além da borda, um olho sem pálpebra espera quem reunir todos os ecos."',
  s:seal('#05020a','#3b0f70','<ellipse cx="32" cy="32" rx="18" ry="6" fill="none" stroke="#fbbf24" stroke-width="2.5"/><circle cx="32" cy="32" r="7" fill="#000" stroke="#fde68a" stroke-width="1.2"/>')}];
function buildEndings(){const n=ENDS.filter(e=>e.ok()).length;
 $('t44fin').innerHTML=`<div class="cnt">FINAIS ALCANÇADOS: <b>${n}</b> / 3</div>`+ENDS.map(e=>{const ok=e.ok();
  return `<div class="end${ok?'':' lk'}">${e.s}<div><div class="no">${e.no}</div><div class="nm">${ok?e.nm:'? ? ?'}</div><div class="cd">${ok?e.cd:e.clue}</div>${ok?`<div class="rw">${e.rw}</div>`:''}</div></div>`;}).join('');}

// ---------- fumaça roxa (canvas de baixa resolução) ----------
const SM={cv:q('#t44smoke'),t:0,acc:0};SM.cx=SM.cv.getContext('2d');SM.img=SM.cx.createImageData(120,120);
const h2=(x,y)=>{let n=(Math.imul(x,374761393)+Math.imul(y,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return (n>>>0)/4294967296;};
function vn(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
 const a=h2(ix,iy),b=h2(ix+1,iy),c=h2(ix,iy+1),d=h2(ix+1,iy+1);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;}
const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.03+17,y*2.03+5)*.3+vn(x*4.1+3,y*4.1+29)*.15;
const sst=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const P0=[6,2,14],P1=[28,10,54],P2=[59,15,112];
function smoke(){const W=120,H=120,D=SM.img.data,t=SM.t;
 for(let j=0;j<H;j++){const v=j/H,e=.5+(fbm(v*3.5+t*.06,9.1-t*.025)-.5)*.62;
  for(let i=0;i<W;i++){const u=i/W,px=u*3.4,py=v*3.4;
   const wx=fbm(px+t*.05,py-t*.035),wy=fbm(px-t*.045+5.2,py+t*.06+1.3);
   const n=fbm(px+wx*1.8-t*.09,py+wy*1.8+t*.03);
   let a=(1-sst(e-.36,e+.05,u+(n-.5)*.34))*(.72+.42*n);a+=sst(.6,.82,n)*sst(.95,.4,u)*.35;a=Math.min(1,a);
   const k1=sst(.32,.62,n),k2=sst(.58,.86,n)*.95,o=(j*W+i)*4;
   let r=P0[0]+(P1[0]-P0[0])*k1,g=P0[1]+(P1[1]-P0[1])*k1,b=P0[2]+(P1[2]-P0[2])*k1;r+=(P2[0]-r)*k2;g+=(P2[1]-g)*k2;b+=(P2[2]-b)*k2;
   const m=sst(.74,.9,n)*.5;r+=m*60;b+=m*40;
   D[o]=r;D[o+1]=g;D[o+2]=b;D[o+3]=a*238;}}
 SM.cx.putImageData(SM.img,0,0);}

// ---------- câmera de título / blend de entrada (antes do updateSun, para sol e pós usarem a câmera certa) ----------
const BHh=new THREE.Vector3(BH_DIR.x,0,BH_DIR.z).normalize();
const FACE=Math.atan2(BHh.x,BHh.z),YAW0=Math.atan2(-BHh.x,-BHh.z);
const tc={t:0,pos:new THREE.Vector3(),look:new THREE.Vector3(),last:performance.now()};
const OFS=()=>innerWidth>900?-.17:0;
function titleCam(dt){tc.t+=dt;const P0p=P.pos;
 const a=Math.sin(tc.t*.035/.55)*.55,c=Math.cos(a),s=Math.sin(a);const bx=-BHh.x*c+BHh.z*s,bz=-BHh.z*c-BHh.x*s;
 camera.position.set(P0p.x+bx*13,P0p.y+4.2,P0p.z+bz*13);
 camera.lookAt(tc.look.set(P0p.x+BHh.x*40,P0p.y+9,P0p.z+BHh.z*40));
 if(camera.fov!==58)camera.fov=58;const W=innerWidth,H=innerHeight;camera.setViewOffset(W,H,W*OFS(),0,W,H);camera.updateProjectionMatrix();}
function idlePlayer(dt){P.facing=FACE;player.rotation.y=FACE;player.position.copy(P.pos);player.visible=true;try{animatePlayer(dt,0);}catch(e){}}
const ease3=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
{const us=updateSun;updateSun=function(){const now=performance.now(),dt=Math.min(.05,(now-tc.last)/1000);tc.last=now;
 if(!started&&T44.title){titleCam(dt);idlePlayer(dt);if(!document.hidden&&root.classList.contains('in')&&!root.classList.contains('out')){SM.t+=dt;SM.acc+=dt;if(SM.acc>.04){SM.acc=0;smoke();}}}
 else if(T44.blend){const B=T44.blend;B.t+=dt;const k=Math.min(1,B.t/1.2),e=ease3(k);
  B.q.copy(camera.quaternion);camera.position.lerpVectors(B.p0,camera.position,e);camera.quaternion.copy(B.q0).slerp(B.q,e);
  camera.fov=B.f0+(camera.fov-B.f0)*e;const W=innerWidth,H=innerHeight,o=B.o0*(1-e);if(Math.abs(o)>1e-4)camera.setViewOffset(W,H,W*o,0,W,H);else camera.clearViewOffset();camera.updateProjectionMatrix();
  if(k>=1){T44.blend=null;camera.clearViewOffset();camera.updateProjectionMatrix();}}
 return us.apply(this,arguments);};}

// ---------- ADENTRAR O FIRMAMENTO ----------
function bell(){const c=AU.ctx;if(!c)return;const t=c.currentTime;[[1,.22,5.5],[2.76,.08,3.6],[5.4,.05,2.4],[8.93,.03,1.6],[.5,.16,6.5]].forEach(p=>tone('sine',98*p[0],98*p[0]*.995,p[2],p[1],AU.rev,t,.004));tone('sine',49,46,4,.25,AU.sfx,t,.01);noise(2.5,.05,'bandpass',1200,300,AU.rev,t,3);}
const seenPro=()=>LS.get('u44_prologo')==='1'||!!LS.get('xeroc_cycle')||!!LS.get('herald_mission_index')||[0,1,2,3,4,5,6,7,8].some(i=>LS.get('vitoria_'+i)==='1');
const prev=$('goBtn').onclick;
$('goBtn').onclick=function(e){if(this.disabled||!T44.title)return;
 const old=DBG.skip||/u17t=/.test(location.hash)||!seenPro();
 auInit();if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();applyAudio();bell();
 T44.title=false;root.classList.add('out');
 if(old){LS.set('u44_prologo','1');camera.clearViewOffset();camera.updateProjectionMatrix();setTimeout(()=>{$('start').hidden=true;},600);return prev.call(this,e);}
 // trava do mouse precisa do gesto do clique
 if(lockSupported){try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{lockFailed=true;});}catch(_){lockFailed=true;}}else lockFailed=true;
 setTimeout(()=>{if(!locked&&!lockFailed)lockFailed=true;},800);
 // estado de jogo (o mesmo que a cutscene inicial deixa), mas o cavaleiro continua olhando para o Buraco Negro
 placePlayer();restorePlayer();try{arenaRestore();}catch(_){}setMusic('calm');
 P.facing=FACE;player.rotation.y=FACE;yaw=YAW0;pitch=.12;T44.lockYaw=yaw;T44.lockPitch=pitch;
 T44.blend={t:0,p0:camera.position.clone(),q0:camera.quaternion.clone(),q:new THREE.Quaternion(),f0:camera.fov,o0:OFS()};
 T44.lock=1;started=true;clock.getDelta();G.t0=performance.now();
 setTimeout(()=>{$('start').hidden=true;},560);
 setTimeout(()=>{T44.lock=0;const h=$('hud');h.hidden=false;h.classList.remove('u17in','u17gold');$('weapons').querySelectorAll(':scope>*').forEach((w,i)=>w.style.animationDelay=(.06*i)+'s');void h.offsetWidth;h.classList.add('u17in');setTimeout(()=>h.classList.remove('u17in'),1500);
  try{heraldOpen();}catch(_){}const o=$('u17obj');if(o){o.textContent='[OBJETIVO: FALE COM O ARAUTO DO VAZIO PARA INICIAR SUA PRIMEIRA PROVAÇÃO]';setTimeout(()=>o.classList.add('on'),400);setTimeout(()=>o.classList.remove('on'),8000);}},1200);};

// ---------- entrada do menu ----------
syncUI();apply();
function reveal(){root.classList.add('in');}
if(window.L44&&!L44.done){addEventListener('l44reveal',reveal,{once:true});}else{const iv=setInterval(()=>{if(!$('goBtn').disabled){clearInterval(iv);reveal();}},100);}
// aplica de novo depois do onload (rios do upd-41 e pixel ratio já prontos)
addEventListener('load',()=>setTimeout(()=>{lastShim=null;lastRes=null;apply();},50));
// o menu de pausa (upd-45) usa estas mesmas configurações
window.U44={CFG,DEF,save,apply,syncUI,applyAudio};
}
