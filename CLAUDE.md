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
4. **`upd-1` … `upd-30`**: atualizações. Cada uma **embrulha as funções da base** em vez de editá-las:
   ```js
   {const rv=renderViews; renderViews=function(){ a13Tick(); return rv.apply(this,arguments); };}
   ```
   e usa `U_TICKS.push(fn)` (criado no upd-1) para rodar algo a cada quadro de jogo. O cabeçalho de cada upd descreve o que ele faz.
5. **Ordem de carregamento:** o HTML carrega só os upd-1 a 13. **O final de `upd-13-armas-armadura.js` (linha ~107) injeta o resto**: upd-14 a 30 e os modelos kaelor, vexis, ceif, diap, apeiron e arauto. **Uma atualização nova (upd-31…) tem que entrar nessa lista**, senão não carrega.
6. **`veu-astral.html`** é um jogo separado e menor ("Véu Astral", 3 chefes: Colosso Cristalino, Serpente Nebular e Arauto do Vazio). Parece um protótipo e não tem ligação com o jogo principal.

## Onde mexer
- **Armas:** `WEAP` em `dominio-de-xeroc.html` (~1469). Nomes e números são sobrescritos depois por `upd-2`, `upd-7` e `upd-11-balanco.js`.
- **Vida e defesa dos chefes:** `RBAL.boss` em `upd-11-balanco.js`.
- **Velocidade e dano extra de Xeroc, Devorador e Null:** `FURIA` em `upd-20-chefes-furia.js`. Ajustes do Null e do Devorador (`DEVF`: ritmo próprio 2,15 e dano 1,7× em vez de 2,5/2×) em `upd-27-ajustes.js`.
- **Jogador:** HP 1000 e voo de 5 s (`FLY_MAX`) em `dominio-de-xeroc.html` (~1467).
- **Controles:** listeners de teclado e mouse em `dominio-de-xeroc.html` (~3127).
- **Fluxo:** `beginBoss`, `bossDeath`, `playerDie`, `respawn`, `openingCine`. Loop principal: `frame` → `gameFrame` / `cineFrame`.
- **Barras de vida dos chefes:** cada chefe tem a sua em `upd-28-barras-chefes.js` (objeto `TH`, um tema por chefe: `html`, `init`, `tick`, `hit`, `phase`, `draw`). A do Xeroc só aparece com `END.phase==='XEROC_FIGHT'`; fora disso fica a barra padrão. O preenchimento usa as variáveis CSS `--hp`/`--chip` com `clip-path`, não `scaleX`.
- **Animações de entrada da UI:** `upd-17-ui-cutscenes.js` (deslize do HUD, barra de voo, abertura padrão das barras de chefe) + `upd-29-ui-entradas.js` (varredura da Raiva/Adrenalina, células de dash, olho do Null, correntes/clarão do Xeroc). Ambos reagem à classe `.hud.u17in` e a um `MutationObserver` no atributo `hidden` de `#boss`.
- **Músicas:** `TRACKS` (música gerada por código), `upd-6-musica-arvores.js` e `tema-musica.js`. As faixas em arquivo ficam em `musicas/`: `devorador-tema.m4a`, `xeroc-tema.m4a`, `null-tema.m4a`, `xm99-tema.m4a` e `ambiente.m4a` (no lugar da faixa procedural `calm`; abaixa sozinha quando a música tema do Memorial/créditos toca). Para trocar a música de outro chefe, acrescente uma linha em `FT` no upd-30 (chave = nome da faixa em `TRACKS`, ex.: `b1`). Elas são carregadas pelo `upd-30-musicas-arena.js` via `fetch` → blob, para poder pular no tempo mesmo sem suporte a Range no servidor. **A pasta `musicas/` está no `.gitignore`** (não vai para o GitHub): sem ela, o jogo usa a música procedural.

## Cuidados
- Como cada upd embrulha o anterior, **um mesmo valor pode ser definido em 2 ou 3 lugares**. Confira sempre o upd de número mais alto que mexe naquilo (ex.: o upd-25 corrige a Exo-lança, que tinha ficado com o modelo errado por causa disso).
- Durante cutscenes os `U_TICKS` não rodam. Se algo precisa rodar nelas, embrulhe `renderViews` (como no upd-13).
- Não adicionar luzes novas à cena: mudar o número de luzes recompila todos os materiais. O brilho vem de emissivos e materiais aditivos.
- Convenção do roteiro: 20 px = 1 unidade do mundo.
