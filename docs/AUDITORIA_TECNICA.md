# Auditoria Técnica e Base para Evolução — KhanLike

## A. Arquitetura Atual

- **Stack e modelo de execução**: Aplicação web estática multipágina (MPA) em HTML5, CSS3 e JavaScript Vanilla (ES6+), sem bundler, framework ou dependências npm em runtime.
- **Dependências externas via CDN**:
  - Google Fonts (`Nunito` e `Comic Neue` nas páginas `lettercases`).
  - `sakana-widget@2.7.1` (`jsDelivr`) na página `games/turma.html` (com fallback local caso offline/indisponível).
- **Estrutura de diretórios**:
  - `index.html`: Shell principal da trilha educativa (HUD superior, criação/edição de personagem, trilha de 6 unidades / 39 etapas, modo livre para pais, loja de colecionáveis, perfil e modal de Pais & Prêmios).
  - `assets/js/`:
    - `trail-curriculum.js` (`window.KHANLIKE_CURRICULUM`): Definição das 6 unidades, 39 etapas, avatares, cores, 14 itens da loja e ordem de desbloqueio da Turma Animada.
    - `progress-store.js` (`window.KhanProgressStore`): Persistência em `localStorage` (`khanlike_progress_v1`), normalização/validação de estado, cálculo de XP/nível/streak/estrelas/troféus, controle de desbloqueio sequencial, loja, recompensas customizadas, modo livre, exportação/importação JSON e integração de topbar/vitória nas páginas dos jogos.
    - `trail-app.js`: Controlador de UI do `index.html` (renderização da trilha, abas, baús, loja, perfil e área dos pais).
    - `game-utils.js` (`window.KhanGameUtils`): Camada compartilhada de utilitários dos jogos (catálogo A–Z único, caminhos WebP, embaralhamento Fisher-Yates, escape HTML, controle unificado de Web Audio + SpeechSynthesis `pt-BR` e partículas).
  - `assets/css/`:
    - `index-style.css`: Estilos da trilha, HUD, criador de personagem, loja, perfil e modais.
    - `games-style.css`: Estilos consolidados dos jogos `contarnumeros.html`, `matematica.html`, `memory-game.html`, `iniciais.html`, `turma.html` e `letterscase.html`.
  - `games/`:
    - `letterscase.html`: Seletor ilustrado do alfabeto A–Z (`page-alfabeto`).
    - `lettercases/letter-{a..z}.html`: 26 páginas estáticas compartilhando `shared/lettercase.css`, `shared/lettercase-runtime.js` e `data/lettercase-data.js`.
    - `letterscases/lettercaseA.html`, `lettercaseB.html`: Redirects legados (`meta refresh`) para `../lettercases/letter-{a,b}.html`.
    - `iniciais.html`, `contarnumeros.html`, `matematica.html`, `memory-game.html`, `turma.html`: Mini-jogos independentes com suporte dual (Modo Trilha via query params `?stage=...&from=trail` e Modo Livre).
  - `assets/Icons/webp/`, `assets/audios/`, `assets/cards/`, `assets/pcanina/`: Recursos estáticos locais (104 ícones WebP, áudios MP3 por letra/palavra/história, 8 cards SVG e 5 PNGs da turma).
  - `tests/audit-and-logic.test.mjs`: Suíte automatizada com `node:test` validando currículo, `progress-store`, `game-utils`, catálogo/assets de `lettercases` e integridade sintática/de links de todas as páginas HTML/JS.

## B. Inventário de Funcionalidades

1. **Trilha Gamificada (`index.html` + `trail-app.js` + `progress-store.js`)**:
   - Onboarding obrigatório na primeira visita (nome, avatar emoji ou pet desbloqueado, cor de fundo) e edição posterior no perfil.
   - Progressão linear por 6 unidades (39 etapas) com baú de unidade (bônus de estrelas, +1 troféu e desbloqueio de personagem da Turma Animada).
   - Sistema de XP/nível, constância diária (`streak`), saldo de estrelas e troféus, histórico de até 250 eventos.
2. **Loja de Colecionáveis e Perfil**:
   - 14 itens distribuídos em 3 slots (`instrument`, `outfit`, `hat`), compra com estrelas ou troféus, equipar/desequipar com reflexo no avatar da HUD, banner e telas de vitória.
3. **Área dos Pais & Prêmios Palpáveis**:
   - Gate matemático aleatório de soma; resgate/criação/remoção de recompensas reais; ativação do Modo Livre por 1h (liberando acesso direto aos 6 jogos no fim da trilha e todos os pets na Turma); exportação/importação JSON; reset completo com confirmação.
4. **Livros Mágicos A–Z (`games/letterscase.html` + `games/lettercases/`)**:
   - Fluxo guiado opcional na trilha (conhecer letra -> ouvir historinha -> desafio), letras maiúscula/minúscula com áudio MP3, modal de palavras, modal de historinha com destaque da letra, desafio de iniciais, canvas de traçado livre com seleção de cor/caixa e jogo dos balões.
5. **Jogo das Iniciais (`games/iniciais.html`)**:
   - Modos Vogais e A–Z, conexão por arraste SVG (`pointerdown`/`move`/`up`) e por toque/clique/teclado, troca automática de tema, recompensa de estrela a cada 5 pares e encerramento por meta de rodadas na trilha.
6. **Contagem Divertida (`games/contarnumeros.html`)**:
   - 3 dificuldades (`1–5`, `1–10`, `1–20`), ícones WebP variados sem repetição imediata, 4 opções numéricas e narração.
7. **Matemática Simples (`games/matematica.html`)**:
   - Somas até 5 (`facil`), somas e subtrações até 10 (`medio` e `dificil`) com representação visual em emojis e 4 alternativas.
8. **Encontre os Pares (`games/memory-game.html`)**:
   - 3 dificuldades (`2`, `4` e `8` pares), cronômetro, contador de jogadas, combo, dica visual após 3 erros seguidos e cálculo de 1 a 3 estrelas.
9. **Turma Animada (`games/turma.html`)**:
   - Modo Coleção/Brinquedo (widget interativo Sakana com fallback local e barra de desbloqueio) e Modo Quiz (`?mode=quiz`, 5 perguntas sobre os filhotes na etapa final da Unidade 6).

## C. Refatorações Realizadas

- **`assets/js/game-utils.js` (novo)**: Centralizou `ALPHABET_CATALOG`, geração de caminhos WebP, `escapeHtml`, `shuffleArray`, `pickRandom`, `spawnParticles` (respeitando `prefers-reduced-motion`) e `createAudioController` (com `AudioContext.resume()` automático e seleção explícita de voz `pt-BR`).
- **`assets/css/games-style.css`**:
  - Removido `@import` bloqueante de Google Fonts.
  - Removidas ~1.600+ linhas de CSS morto (`page-abc`, `page-vogais`, `page-formas`, layout legado de `page-alfabeto`) e regras conflitantes de `page-lettercase`.
  - Corrigida classe `.hint-wiggle` para alinhar com `memory-game.html` (dica após 3 erros estava quebrada).
  - Liberado scroll seguro em `body.page-turma.is-quiz-mode` para evitar corte em telas pequenas.
  - Adicionados estilos de `.diff-btn:disabled` e `.initial-card.is-selected`, além dos estilos de `turma.html` antes inline.
- **`games/lettercases/shared/lettercase.css` & `letter-*.html`**:
  - Consolidada a cascata efetiva de `page-lettercase` em um único CSS (`lettercase.css`), eliminando a dependência de `games-style.css` nas 26 páginas de letras.
- **`games/lettercases/shared/lettercase-runtime.js`**:
  - Corrigido fallback de narração em `playAudio` (palavras sem MP3, como `Iogurte`, agora usam `speechSynthesis` em vez de apenas mostrar toast).
  - Reutilizado `AudioContext` único em `playChime` (evita criar dezenas de instâncias).
  - Indicador `aria-pressed` nos botões de cor do traçado e botão fechar (`✕`) no diálogo de conclusão da trilha.
- **`games/contarnumeros.html` & `games/matematica.html`**:
  - Semântica HTML5 (`<header>`, `<main>`, `<footer>`), remoção de `onclick` inline, `type="button"` nos botões e integração com `KhanGameUtils`.
  - Corrigido bug em `matematica.html` onde silenciar (`🔇`) não silenciava os efeitos sonoros.
  - Ajustado tempo de transição entre rodadas (`1450ms`) para evitar corte abrupto da narração de elogio.
- **`games/memory-game.html`**:
  - Corrigido replay/reset limpando resumo da trilha e protegendo timers com contador de geração.
  - Adicionada acessibilidade por teclado nas cartas (`role="button"`, `tabindex="0"`, `aria-label`, `Enter`/`Space`).
- **`games/iniciais.html`**:
  - Adicionado `<link>` da fonte `Nunito`, conexão acessível por clique/teclado além do arraste SVG, e proteção de `gameGeneration` no timeout de erro.
- **`games/turma.html`**:
  - Cache em memória de imagens com padding para evitar reprocessamento de canvas a cada troca de personagem; classe `is-quiz-mode` no `body`; remoção do `<style>` inline.
- **`games/letterscase.html`**:
  - Eliminada duplicação do catálogo A–Z passando a consumir `KhanGameUtils.ALPHABET_CATALOG`.
- **`assets/js/progress-store.js`, `assets/js/trail-app.js` & `index.html`**:
  - Sanitização de itens equipados contra `ownedItems` na normalização/importação.
  - Suporte à tecla `Enter` nos formulários do criador e área dos pais, limpeza do input de arquivo após importação, `aria-selected` nas abas e remoção do script inline de `index.html`.
  - Padronização de `<title>` para a marca `KhanLike` e adição de `<meta name="description">`.

## D. Problemas Identificados (Limitações Técnicas e Pendências)

1. **Pesos de assets estáticos não otimizados**:
   - `assets/cards/*.svg` possuem ~400 KB cada (~3,2 MB no total), indicando imagens raster embutidas em SVG.
   - `assets/pcanina/*.png` pesam entre 550 KB e 788 KB cada (~3,1 MB no total).
   - `assets/Icons/` contém arquivos-fonte de produção (`TODOS OS ICONES.pdf` ~2,8 MB e PNGs de 2 MB e 6 MB), e `assets/audios/lettercases/` contém pastas maiúsculas com áudios brutos (`L/AUDIOL.mp3`, `P/audioP.mp3`, `S/audioS.mp3`) não referenciados em runtime.
2. **Duplicação estática intencional das 26 páginas de letras**:
   - Existem 26 arquivos `letter-{a..z}.html` idênticos exceto pelo `data-letter` e `<title>` (mantidos por compatibilidade de URLs estáticas amigáveis sem roteamento SPA/query-string).
3. **Ausência de bundler / cache-busting manual**:
   - Versionamento de CSS/JS usa query strings manuais (`?v=20261207-3`).
4. **Canvas de traçado (`lettercase-runtime.js`)**:
   - Redimensionar a janela limpa o desenho atual do canvas (`resizeCanvas()`), e não há botão de desfazer traço nem validação geométrica do traçado (é livre).
5. **Dependência externa para widget da Turma e fontes**:
   - Sem acesso à internet, `sakana-widget` aciona o fallback estático animado em CSS (funcional) e as fontes Google Fonts caem para `sans-serif`/`cursive`.
6. **Persistência exclusivamente local (`localStorage`)**:
   - Apesar de `progress-store.js` possuir `registerStorageAdapter`, o progresso fica restrito ao navegador/dispositivo atual caso não seja exportado em JSON.

## E. Diagnóstico de Interface (UI/UX e Responsividade)

1. **Inconsistência visual entre a Trilha (`index.html`) e os Jogos (`games/*.html`)**:
   - `index.html` adota um estilo mais limpo e moderno (cards brancos, HUD translúcida, navegação inferior fixa, tokens de tema), enquanto jogos mais antigos (`contarnumeros`, `matematica`, `memory-game`) usam gradientes saturados, bordas pesadas e botões estilo arcade que diferem em proporções, tipografia e espaçamentos.
2. **Feedback de progresso e erro nos jogos**:
   - `contarnumeros.html` e `matematica.html` exibem apenas barra de progresso simples no rodapé, sem resumo intermediário de erros/precisão antes da tela final.
   - Em `lettercase-runtime.js`, a área de livro (`#bookContainer`) com `max-height: calc(100dvh - 200px)` pode gerar rolagem interna dupla em smartphones menores ou paisagem.
3. **Responsividade em viewports extremos (320px–375px e landscape mobile)**:
   - Na trilha (`index-style.css`), nós sinuosos com `offset-2` (`translateX(48px)` no mobile) aproximam os cards `.node-meta` da borda em telas de 320px–360px.
   - Em `iniciais.html`, 5 pares verticais em telas mobile de baixa altura (<640px de altura) comprimem o tamanho dos cards e reduzem a área de toque/arraste.
   - Em `memory-game.html` no modo difícil (16 cartas / 4×4), cartas em telas muito estreitas ou baixas ficam próximas do limite mínimo de `45px`.
4. **Acessibilidade e Ergonomia Infantil**:
   - Faltam estados visuais mais expressivos de foco/seleção e instruções visuais curtas para crianças não-leitoras (ícones/setas animadas indicando "arraste ou toque" em `iniciais.html`).
   - Os diálagos nativos (`<dialog>`) ainda não possuem transições suaves de entrada/saída unificadas nem trava explícita de scroll de fundo consistente em todos os browsers móveis.

## F. Roadmap Priorizado para a Próxima Etapa (UI/UX & Responsividade)

1. **Prioridade Alta — Sistema de Design Unificado (`tokens.css` + componentes base)**:
   - Definir paleta, escala tipográfica responsiva (`clamp()`), raios, sombras, botões 3D e topbar/botbar unificados entre `index.html` e todos os jogos.
2. **Prioridade Alta — Refatoração Responsiva da Trilha e dos Tabuleiros**:
   - Ajustar offsets sinuosos da trilha com base em largura disponível (`min(74px, 12vw)`) para evitar overflow/colisão em 320px–360px.
   - Redesenhar o grid de `iniciais.html` e `memory-game.html` em viewports landscape e mobile compactos, garantindo área de toque mínima de `48×48px`.
   - Eliminar rolagem dupla no `#bookContainer` dos `lettercases` usando layout flex de altura fluida.
3. **Prioridade Média — Otimização de Mídia e Carregamento Offline (PWA)**:
   - Converter `assets/cards/*.svg` e `assets/pcanina/*.png` para WebP dimensionado (redução estimada >80% do peso total dessas pastas), mover arquivos-fonte brutos para fora da pasta publicada e avaliar `Service Worker` para uso offline com áudios/ícones locais.
4. **Prioridade Média — Melhorias de UX para Crianças e Pais**:
   - Tutorial visual animado (mãozinha/seta) nos primeiros segundos de `iniciais.html` e no canvas de traçado.
   - Controle de volume separado (efeitos vs narração) e opção de repetir o enunciado falado em `contarnumeros.html` e `matematica.html`.
   - Feedback visual mais rico no canvas de traçado (botão Desfazer, espessura do pincel, guia passo a passo).
5. **Prioridade Baixa — Evolução Técnica Opcional**:
   - Considerar consolidar as 26 páginas estáticas `letter-*.html` em uma rota dinâmica `letter.html?l=A` mantendo redirects apenas se houver links externos, ou automatizar a geração estática via script de build.
   - Adicionar testes E2E em navegador headless (Playwright) cobrindo fluxos completos da trilha, loja, pais e conclusão de cada jogo.
