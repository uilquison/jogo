# Calamity — O Firmamento Eterno

Jogo 3D de ação em terceira pessoa no navegador, uma sequência de chefes (*boss rush*). Three.js 0.128 (via CDN jsdelivr), JavaScript puro, **sem build**: os arquivos são carregados por `<script>` clássicos e compartilham variáveis globais. Todo o texto do jogo e os comentários estão em português.

## Rodar
- Entrada principal: `dominio-de-xeroc.html`. Precisa de internet (Three.js vem do CDN).
- Servir a pasta por HTTP (ex.: `python -m http.server 8080`, ou um servidor PowerShell com `HttpListener`) e abrir `http://localhost:8080/dominio-de-xeroc.html`.
- Parâmetros de teste na URL:
  - `?boss=N` (1–7) pula direto para o chefe N;
  - `&dmg=X` multiplica o dano do jogador;
  - `?ciclo=2` começa no 2º ciclo da história.
- Progresso salvo no `localStorage`: `xeroc_cycle`, `auric_shards` e as missões do Arauto.

## O jogo
O Cavaleiro do Firmamento luta numa plataforma octogonal no céu contra 7 chefes em ordem (`MAKERS`/`GNAMES`, em `dominio-de-xeroc.html` ~linha 2764):

| # | Chefe | Arma "ANTI" (mais forte contra ele) |
|---|---|---|
| 1 | Aethelgard (dragão de engrenagens) | Chrono Sever |
| 2 | Vaelis-00 (mech, bagunça o inventário) | Foice |
| 3 | Apeiron (monólito, tela dividida em 4) | Acinaces de Möbius |
| 4 | Aethelis (dragão do ritmo, parry na batida) | Claymore |
| 5 | XM-99 Zenith (robô de Draedon) | Lança Tesla |
| 6 | Devorador do Multiverso (verme, 3 fases) | Cicatriz Multiversal |
| 7 | Null Avatar (modo "pesadelo", falso crash) | Cicatriz Multiversal |

Depois do 7º chefe vem a história de Xeroc, o Criador: dois ciclos, a Glaive, a escolha final com desfecho A ou B, um "crash" de terror e um Final Bom.

O mundo também tem:
- o Memorial (homenagem ao Calamity: Yharim, Calamitas, Draedon);
- o Arauto do Vazio, com as missões dos 7 Selos;
- a Aurelia, uma loja de poções paga com Fragmentos Aúricos;
- Kaelor (reforja) e Vexis (fusão de armas, até a arma "Eternidade");
- inimigos comuns fora das lutas;
- lagos de Shimmer, ilhas flutuantes, prólogo e cutscene inicial.

## Estrutura dos arquivos
1. **`dominio-de-xeroc.html`** (~6 mil linhas) é a base: CSS do HUD, telas (início, pausa, morte, créditos) e um `<script>` grande com renderer, céu, terreno, jogador, armas, os 7 chefes (seções `// ===== [1] AETHELGARD…`), cutscenes, Memorial, Arauto, loja, etc. Para navegar, procure os comentários `// ---------- nome ----------`.
2. **`*-model.js`**: dados de modelos 3D (`window.XXX_MODEL={...}`, malhas comprimidas com meshopt, convertidas de `.glb`). Não editar à mão. Os `.glb` originais ficam fora do repositório (`.gitignore`).
3. **`player-anims.js`**: animações Mixamo do jogador. **`tema-musica.js`**: música tema (dados).
4. **`upd-1` … `upd-33`**: atualizações. Cada uma **embrulha as funções da base** em vez de editá-las:
   ```js
   {const rv=renderViews; renderViews=function(){ a13Tick(); return rv.apply(this,arguments); };}
   ```
   e usa `U_TICKS.push(fn)` (criado no upd-1) para rodar algo a cada quadro de jogo. O cabeçalho de cada upd descreve o que ele faz.
5. **Ordem de carregamento:** o HTML carrega só os upd-1 a 13. **O final de `upd-13-armas-armadura.js` (linha ~107) injeta o resto**: upd-14 a 32 e os modelos kaelor, vexis, ceif, diap, apeiron e arauto. **Uma atualização nova (upd-33…) tem que entrar nessa lista**, senão não carrega.
6. **`veu-astral.html`** é um jogo separado e menor ("Véu Astral", 3 chefes: Colosso Cristalino, Serpente Nebular e Arauto do Vazio). Parece um protótipo e não tem ligação com o jogo principal.

## Onde mexer
- **Armas:** `WEAP` em `dominio-de-xeroc.html` (~1469). Nomes e números são sobrescritos depois por `upd-2`, `upd-7` e `upd-11-balanco.js`.
- **Vida e defesa dos chefes:** `RBAL.boss` em `upd-11-balanco.js`.
- **Velocidade e dano extra de Xeroc, Devorador e Null:** `FURIA` em `upd-20-chefes-furia.js`. O TASKKILL do Null (abaixo de 15%) é um laser de falhas que persegue o jogador por 5 s (`TKL` em `upd-17-null-pesadelo.js`; lento e grosso, com chegada demorada; encostar = morte com a tela `null-venceu.jpg` e a luta do Null recomeça do início, sem tela de título); o Null não inverte mais os controles. Na Fase 2 do Null uma barreira de erro (`BAR_R`, mesmo arquivo) segura o jogador na borda da arena para não cair no vazio. Ajustes do Null e do Devorador (`DEVF`: ritmo próprio 2,15 e dano 1,7× em vez de 2,5/2×) em `upd-27-ajustes.js`.
- **Jogador:** HP 1000 e voo de 5 s (`FLY_MAX`) em `dominio-de-xeroc.html` (~1467).
- **Controles:** listeners de teclado e mouse em `dominio-de-xeroc.html` (~3127).
- **Fluxo:** `beginBoss`, `bossDeath`, `playerDie`, `respawn`, `openingCine`. Loop principal: `frame` → `gameFrame` / `cineFrame`.
- **Barras de vida dos chefes:** cada chefe tem a sua em `upd-28-barras-chefes.js` (objeto `TH`, um tema por chefe: `html`, `init`, `tick`, `hit`, `phase`, `draw`). A do Xeroc só aparece com `END.phase==='XEROC_FIGHT'`; fora disso fica a barra padrão. O preenchimento usa as variáveis CSS `--hp`/`--chip` com `clip-path`, não `scaleX`.
- **Animação do Xeroc:** dois corpos (`upd-12-modelos.js`): café (história) e combate (despertar/luta), ambos com ombro + cotovelo pelo `x13Rig` (no café a ombreira fica presa ao tronco: `padBody`). Poses em `xerocModelPose` (upd-12) + ajustes de cutscene em `upd-31-xeroc-anim.js` (cotovelos do café, poses de cutscene do corpo de combate, olhar e peso). Cuidado: a manga comprida do café é presa ao braço e vira uma "prancha" se o ombro subir muito. Na luta a lança (`XB.lance`) é presa à mão direita do corpo de combate (embrulho de `xbMake`/`B.anim` no upd-31), em pé como um cajado.
- **Arena do Xeroc:** raio `XR` (170) no topo de `upd-5-xeroc.js`; chão, falésia, grama, flores, vaga-lumes, e limite do jogador seguem `XR`; o Xeroc não tem limite (o avanço dele pode sair da arena). O pilar de luz fica em z=-215, fora da arena. O Sétimo Dia dura 20 s e cada Pilar da Criação destruído dá +3 s (`XB.sev.t`).
- **XM-99 Zenith:** tudo em `upd-8-xm99.js` (`XM_CFG` no topo; ataques em `ATK`, leis em `setLaw`/`lawTick`). Moveset hardcore (bullet-hell): Fase 1 `bin` (Guilhotina Quádrupla), `rail` (Rede de Refração), `dash` (Blitzkrieg 5×), `orb` (Bombardeio em Cadeia), `spiral` (Tempestade Bicromática); Fase 2 `cross` (Jaula Orbital), `sing`, `tri` (Triangulação), `horizon` (acelerado); ataque supremo `omega` (Convergência Ômega/Superlaser, `XM_CFG.ultimate`): garantido aos 35% na fase 2, depois na rotação, a cada 4 ataques no colapso e em loop na Ignição Terminal (5%). Mecânicas do jogador: Refração (tiro atravessa prisma), Estilhaço Harmônico (golpe corpo a corpo num prisma → cadeia + estilhaços teleguiados, wrapper de `melee` → `XMZ_MELEE`), Choque de Espectros (tiro `ox` ou laser laranja atravessando um prisma → `rupture`, atordoa e dá Adrenalina), Sobrecarga Térmica (silencia o laranja por um ataque: `X.silL`), Sincronia Quebrada (2 braços em 3 s → `syncBreak`, −8% HP), Ignição Terminal (+50%). `G.boss.xDbg` dá acesso de teste pelo console.
- **XM-99, ajustes:** o Superlaser (`omega`) persegue com um ponto de mira que anda a `XM_CFG.ultimate.chase` (85%) da velocidade atual do jogador (mínimo `minChase`); `XM_CFG.defense` (.3) reduz todo dano recebido em `B.dmgMod`.
- **Aethelis:** tudo em `upd-9-dragoes.js` (`AE_CFG` + `MAKERS[3]`). Moveset hardcore: Fase 1 `diap`, `swoop` (X + grade de penas), `shards` (9, cerco em espiral), `breath` (+3 ondas de choque), `waltz` (Valsa das Garras); Fase 2 + `dive`, `prison` (triângulo de lasers), `vortex`; supremo `canon` (Cânone do Zênite) aos 35%, de novo aos 15%, em loop ×1.3 nos 5%. Colapso 15%: cadeia `waltz→swoop→dive`, intervalo .3 s, anel passivo de 6 notas. Dissonância = acertar a gema acesa no aviso ou até `punish` s depois do golpe. 3 Pilares de Eco (4 golpes; quebrar um durante um ataque = −5% HP e interrompe). Entrada de 6 s e morte de 5,2 s. Anda a `AE_CFG.move` (36 = 2× a corrida do jogador) rodeando o jogador; na fase 2 os ataques reforçam (2 constelações, sopro de ida e volta, 2 mergulhos, chuva de penas no vórtice). Música em arquivo `musicas/aethelis-tema.m4a` (faixa `b4`).
- **Vaelis-00:** tudo em `upd-10-vaelis-apeiron.js` (`VL_CFG` + `MAKERS[1]`); vida 52M em `RBAL`. Armadura 50% por `B.defNow()` (0 com a Foice ou no Buffer Overflow). Firewall = 40% × nódulos vivos/3; nódulo quebrado tira 2% do HP; os 3 em 4,5 s → SEGFAULT (3 s, ×1,6), senão reiniciam em 12 s. ADAPTATION_LOCK (3,5 s na mesma arma, −55%); trocar de arma até 0,8 s depois do lock ou do VL-03 → Buffer Overflow (`vlCache`: +30% vel. de ataque e perfuração). Ataques em `ATK`: F1 `pop`, `beam`, `swap`, `desync`, `web`, `grav`; F2 `ring`, `tri`, `leak`, `ddos`; supremo `kp` (KERNEL_PANIC, 3 janelas FORCE_QUIT refletem o feixe: −9%, atordoa 2,5 s) aos 35%, de novo aos 15% e em loop ×1,3 aos 5%. STACK_OVERFLOW (15%): nódulos fundidos (`K.crit`), cd 0,25, cadeia desync→web→ddos, anel passivo a cada 1,6 s. Pop-ups: `popup(pos,face,wait,kind)` com `kind` '' / 'patch' / 'fq'. Posição dos nódulos forçada por `K.npos`. Entrada 6 s, morte 5,2 s. `B.vlDbg` dá acesso de teste.
- **Apeiron:** tudo em `upd-10-vaelis-apeiron.js` (`AP_CFG` + `MAKERS[2]`); vida 60M em `RBAL`. Armadura Rúnica por `B.defNow()` (50% − 10% por satélite quebrado; 0 na Ruptura; 15% no colapso), ponta de ametista = ponto fraco (`B.sph[3]`, ×1.5), satélites `K.sats` (os `B.crys` agrupados em 4/6; modos de órbita `K.om`), Fendas Violetas (`rift`, pulso antigravidade), Contra-Pulso (tiros magenta `AP_MR` atravessados com dash → ×2). Ataques: `pill`, `quad`, `press` (dupla), `bast`, `pend`, `stal`; fase 2 + `sing`, `cage`, `tilt`; supremo `cata` com 3 Âncoras (35%, 15%, loop nos 5%). Colapso: cadeia `press→pill→pend`. Entrada 6 s, morte 5,2 s.
- **Troféus, pets e HUD (upd-32):** `upd-32-trofeus-pets.js`. 8 troféus (`TP`, 10% por vitória, garantido na 1ª) e 8 pets (25%), sorteados num embrulho de `bossDeath`; Parede Rúnica (máx. 3 sintonizados; bônus aplicados no fim de `statsCalc`) e Pedestal ao lado do Kaelor (`TP_CFG.wall/ped`). Pet ativo: `PET`/`petTick`. Os pets do Vaelis e do XM-99 usam modelos convertidos de `.glb` (`pet-vaelis-model.js` = pixel_mecha.glb, `pet-xm99-model.js` = mech_robot.glb; ~16k/23k triângulos, cor da textura nos vértices, partes torso/head/armL/armR/legL/legR(+orbL/orbR) com pivô) montados por `petGlb` e animados em `petAnimV`/`petAnimX`; os pets do Xeroc (`pet-xeroc-model.js` = Angel Emblem.glb) e do Null (`pet-null-model.js` = Shadow Spirit.glb) também, animados em `petAnimA`/`petAnimN`; sem o arquivo, cai no modelo procedural antigo. Tamanho geral dos pets: `TP_CFG.petScale`. Também: chamas roxas no slot da Eternidade (`#w11`), brilho dourado na Glaive (`#w6`) e a barra de Adrenalina ciano (`u32Adr`). `?trofeus=1` desbloqueia tudo para teste. Revanche no Arauto (`REM`): com um chefe 1–6 já vencido, falar com o Arauto abre a lista; a progressão dos selos (`HER.idx/st/prog`) é salva antes e restaurada no `heraldBossDown` (Null e Xeroc ficam fora, por causa das cenas de final).
- **Pets (adições):** Aethelgard e Aethelis usam `pet-aethelgard-model.js` (Clockwork Dragon.glb) e `pet-aethelis-model.js` (Dragon.glb), asas = armL/armR, animados em `petAnimD`. Apeiron e Devorador usam miniaturas dos próprios modelos meshopt dos chefes (`PETX`, decodificados depois de `MeshoptDecoder.ready`). Pet/troféu 9 (índice 8) = Mini-Singularidade Ômega (+15% de regeneração de voo, recarga do dash ×0,9 quando ativo), dado ao vencer a Singularidade; a 9ª placa fica no topo da Parede Rúnica. `?pular=1` pula prólogo e abertura (força `U17.hold`).
- **SINGULARIDADE_ÔMEGA (superchefe secreto):** `upd-33-singularidade.js` (`OM_CFG`, `omMake`, `omBegin`) + `omega-model.js` (void_entity.glb: torso, head = disco, armL/armR = garras). Vida 1B (`RBAL.boss.omega`, defesa 30%). Luta na plataforma com `G.idx=8` (salvo e restaurado; o fim é interceptado em `heraldBossDown`). Garras com 140M cada (`B.K.claws`, esfera na mão): quebrar = −50M, 12 s fora, +35% de velocidade. Ataques em `B.ATK`: F1 `q1`–`q5`; F2 + `q1p`, `q2p`, `blk` (apagão), `spg`; supremo `ult` aos 30% e 10% (3 orbes dourados ou bloquear no pulso → −80M e atordoa 4 s). 50%: 4 s invulnerável e gravidade alterna a cada 12 s; 15%: chão em chamas 12%/s e telegrafias ×0,8; 5%: núcleo ×1,75. Leis: puxão ao centro (`OM.pull/pullTo`), voo acima de `OM_CFG.upper` gasta 2×, bloquear golpe colossal (`omHit(k,from,{col:true})`) estilhaça o escudo (2 s). Desbloqueio (`OMU`, flags `omega_nucleo/chave/selo` no LS): 5000 Fragmentos Áuricos → bloquear 10 s parado na borda voltada ao `BH_DIR` → 3 orbes sob as ilhas 5, 2 e 6 em 45 s → dash aéreo no anel rosa-dourado (consome 3000) → voar rumo ao buraco negro até a música parar e soltar tudo por 3 s. `?omega=1` libera e invoca direto; `omegaBegin()` no console.
- **Fusões (Vexis):** `upd-2-forja-armas.js`. Fundir consome as armas-base (`F.need`) e a Eternidade consome as 3 fusões (`uGone`); os slots somem e `setWeapon` pula para a próxima arma existente.
- **Ícones da aba:** `upd-1-aba-missoes.js` (`TAB_DEF`, `tabUpdate`) troca o ícone e o título conforme o estado e usa `assets/icons/icon_<nome>.png` quando existe; sem o arquivo, cai num desenho de reserva. Com arte própria (128 px): `default` (jogo em geral), `null_avatar`, `xeroc` e `xeroc_away` (Xeroc com a aba em segundo plano). `ascended`, `xeroc_jumpscare`, `void_hand` e `erased` ainda usam o desenho de reserva.
- **Atalhos de teste extras:** `?boss=8` vai direto para a luta do Xeroc; `?boss=9` vai direto para a cutscene da escolha final (upd-5).
- **Animações de entrada da UI:** `upd-17-ui-cutscenes.js` (deslize do HUD, barra de voo, abertura padrão das barras de chefe) + `upd-29-ui-entradas.js` (varredura da Raiva/Adrenalina, células de dash, olho do Null, correntes/clarão do Xeroc). Ambos reagem à classe `.hud.u17in` e a um `MutationObserver` no atributo `hidden` de `#boss`.
- **Músicas:** `TRACKS` (música gerada por código), `upd-6-musica-arvores.js` e `tema-musica.js`. As faixas em arquivo ficam em `musicas/`: `devorador-tema.m4a`, `xeroc-tema.m4a`, `null-tema.m4a`, `xm99-tema.m4a`, `aethelis-tema.m4a` e `ambiente.m4a` (no lugar da faixa procedural `calm`; abaixa sozinha quando a música tema do Memorial/créditos toca). Para trocar a música de outro chefe, acrescente uma linha em `FT` no upd-30 (chave = nome da faixa em `TRACKS`, ex.: `b1`). Elas são carregadas pelo `upd-30-musicas-arena.js` via `fetch` → blob, para poder pular no tempo mesmo sem suporte a Range no servidor. A pasta `musicas/` vai para o GitHub (~45 MB); se uma faixa faltar, o jogo usa a música procedural.

## Cuidados
- Como cada upd embrulha o anterior, **um mesmo valor pode ser definido em 2 ou 3 lugares**. Confira sempre o upd de número mais alto que mexe naquilo (ex.: o upd-25 corrige a Exo-lança, que tinha ficado com o modelo errado por causa disso).
- Durante cutscenes os `U_TICKS` não rodam. Se algo precisa rodar nelas, embrulhe `renderViews` (como no upd-13).
- Não adicionar luzes novas à cena: mudar o número de luzes recompila todos os materiais. O brilho vem de emissivos e materiais aditivos.
- Convenção do roteiro: 20 px = 1 unidade do mundo.
