(() => {
  const letter = document.body.dataset.letter;
  const config = window.LETTERCASE_DATA?.[letter];
  const app = document.getElementById('lettercaseApp');

  if (!config || !app) {
    document.body.innerHTML = '<main class="lettercase-error" role="alert">Não foi possível carregar os dados desta letra.</main>';
    console.error(`Configuração Lettercase ausente para a letra "${letter}".`);
    return;
  }

  function launchConfetti(amount = 35) {
    const colors = ['#F43F5E', '#FBBF24', '#38BDF8', '#10B981', '#A855F7'];
    for (let index = 0; index < amount; index++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = `${Math.random() * 1.8 + 1.5}s`;
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 3500);
    }
  }

  const lower = letter.toLowerCase();
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
  const vowels = new Set(['A', 'E', 'I', 'O', 'U']);
  const highlightLetter = (value, target) => {
    const characters = Array.from(String(value));
    const normalizedTarget = target.toLowerCase();
    const highlightInitialsOnly = vowels.has(target.toUpperCase());

    return characters.map((character, index) => {
      const isTarget = character.toLowerCase() === normalizedTarget;
      const isWordInitial = index === 0 || !/[\p{L}\p{N}]/u.test(characters[index - 1]);
      if (!isTarget || (highlightInitialsOnly && !isWordInitial)) {
        return escapeHtml(character);
      }
      return `<mark class="story-letter-highlight">${escapeHtml(character)}</mark>`;
    }).join('');
  };
  const letterImage = `../../assets/Icons/webp/letra-${lower}.webp`;

  app.innerHTML = `
    <header class="lettercase-topbar">
      <a href="../letterscase.html" class="back-link btn-3d" aria-label="Voltar ao alfabeto">⬅️ <span>Alfabeto</span></a>
      <h1>O Livro Mágico da Letra ${letter}</h1>
      <div id="earnedStarStatus" role="status" aria-label="Estrelas conquistadas: 0">⭐ <span>Estrelas: <b id="earnedStarCount">0</b></span></div>
      <button id="toggleAudioBtn" type="button" class="btn-3d" aria-label="Desligar narração" aria-pressed="true">🔊 <span>Voz Ligada</span></button>
    </header>

    <main class="lettercase-main">
      <div id="bookContainer" class="book-paper">
        <section data-page="0" class="page-section intro-page">
          <button id="letterArtButton" type="button" class="lettercase-letter-art animate-float" aria-label="Ouvir a letra ${letter}">
            <img src="${letterImage}" alt="Letra ${letter}" />
          </button>
          <h2 class="lettercase-intro-heading">Vamos aprender a letra ${letter}!</h2>
          <div id="guidedStepsBanner" class="guided-steps-banner" hidden>
            <div class="guided-steps-row">
              <span class="guided-step" id="guidedStep1">1. 🗣️ Conhecer a letra</span>
              <span class="guided-step" id="guidedStep2">2. 📖 Ouvir a historinha</span>
              <span class="guided-step" id="guidedStep3">3. ⭐ Fazer o desafio</span>
            </div>
            <button type="button" id="guidedNextActionBtn" class="trail-btn-primary" style="margin-top:10px;width:100%;">🔊 1º Passo: Ouvir a Letra ${letter} ➡️</button>
          </div>
          <div class="lettercase-intro-grid">
            <button type="button" id="upperLetterBtn" class="lettercase-intro-card btn-3d">
              <span class="lettercase-intro-char">${letter}</span><span class="lettercase-intro-label">MAIÚSCULA</span>
            </button>
            <button type="button" id="lowerLetterBtn" class="lettercase-intro-card btn-3d">
              <span class="lettercase-intro-char">${lower}</span><span class="lettercase-intro-label">MINÚSCULA</span>
            </button>
          </div>
          <div class="intro-exploration">
            <h3 class="intro-exploration-title">Explore</h3>
            <div class="intro-exploration-grid">
              <button id="openStoryBtn" type="button" class="exploration-launch-button btn-3d"${config.story ? '' : ' hidden'}>
                <span class="exploration-launch-icon" aria-hidden="true">📖</span><span>Abrir a historinha</span>
              </button>
              <button id="openWordsBtn" type="button" class="exploration-launch-button btn-3d">
                <span class="exploration-launch-icon" aria-hidden="true">🔤</span><span>Explorar palavras com ${letter}</span>
              </button>
            </div>
          </div>
          <div class="activity-menu">
            <h3 class="activity-menu-title" id="activityMenuTitle">Desafios</h3>
            <div class="activity-launch-grid">
              <button type="button" class="activity-launch-card" data-page-target="1">
                <span class="activity-launch-icon" aria-hidden="true">🔎</span>
                <span class="activity-launch-name">Desafio das iniciais</span>
                <span class="activity-launch-reward">⭐ Vale uma estrela</span>
              </button>
              <button type="button" class="activity-launch-card" data-page-target="2">
                <span class="activity-launch-icon" aria-hidden="true">✏️</span>
                <span class="activity-launch-name">Desenhe a letra ${letter}</span>
                <span class="activity-launch-reward">Pratique o traçado</span>
              </button>
              <button type="button" class="activity-launch-card" data-page-target="3">
                <span class="activity-launch-icon" aria-hidden="true">🎈</span>
                <span class="activity-launch-name">Estoure os balões</span>
                <span class="activity-launch-reward">⭐ Vale uma estrela</span>
              </button>
            </div>
          </div>
        </section>

        <section data-page="1" class="page-section challenge-page hidden" aria-label="Desafio das iniciais">
          <button type="button" class="activity-home-button" data-page-target="0">⬅️ Voltar às atividades</button>
          <div class="challenge-header">
            <div><p id="challengeInstruction"></p></div>
            <div class="challenge-score" role="status" aria-live="polite">🔎 <span><b id="challengeScore">0</b> de <span id="challengeTotal">0</span></span></div>
          </div>
          <div id="challengeCardsGrid" class="challenge-cards-grid" aria-label="Figuras do desafio"></div>
          <p id="challengeFeedback" class="challenge-feedback" role="status" aria-live="polite"></p>
        </section>

        <section data-page="2" class="page-section hidden">
          <button type="button" class="activity-home-button" data-page-target="0">⬅️ Voltar às atividades</button>
          <div class="trace-header">
            <div><h2>Desenhe a letra ${letter}</h2><p>Siga os pontinhos e pratique o traçado.</p></div>
            <button type="button" id="traceInstructionsBtn" class="trace-instructions-btn btn-3d">🗣️ Como fazer?</button>
          </div>
          <div class="trace-layout">
            <div class="tracing-canvas-wrap"><canvas id="tracingCanvas" aria-label="Área para desenhar a letra"></canvas></div>
            <div class="trace-toolbox">
              <div class="trace-letter-controls">
                <button type="button" id="traceUpperBtn" class="btn-3d" aria-pressed="true">${letter}</button>
                <button type="button" id="traceLowerBtn" class="btn-3d" aria-pressed="false">${lower}</button>
              </div>
              <div class="trace-colors" aria-label="Escolha uma cor">
                <button type="button" data-brush-color="#E11D48" aria-label="Vermelho" aria-pressed="true"></button>
                <button type="button" data-brush-color="#0284C7" aria-label="Azul" aria-pressed="false"></button>
                <button type="button" data-brush-color="#16A34A" aria-label="Verde" aria-pressed="false"></button>
                <button type="button" data-brush-color="#9333EA" aria-label="Roxo" aria-pressed="false"></button>
              </div>
              <div class="trace-actions-pair">
                <button type="button" id="undoTracingBtn" class="btn-3d">↩️ Desfazer</button>
                <button type="button" id="clearTracingBtn" class="btn-3d">🧽 Limpar</button>
              </div>
              <button type="button" id="finishTracingBtn" class="btn-3d">🌟 Terminei!</button>
            </div>
          </div>
        </section>

        <section data-page="3" class="page-section hidden">
          <button type="button" class="activity-home-button" data-page-target="0">⬅️ Voltar às atividades</button>
          <div class="balloon-header">
            <div><h2>Estoure os balões com ${letter}!</h2><p>Estoure os balões que mostram a letra ${letter} ou ${lower}.</p></div>
            <div class="lettercase-progress-badge">⭐ <span><b id="gameScore">0</b> / 5 alvos</span>
              <button type="button" id="newBalloonsBtn" class="btn-3d">🔄 Novos balões</button>
            </div>
          </div>
          <div id="balloonArena" aria-label="Balões com letras"></div>
          <p id="gameFeedback" role="status" aria-live="polite"></p>
        </section>
      </div>
    </main>

    <footer class="lettercase-footer">
      <button type="button" data-page-target="0">⌂ Início</button>
      <span>Letra ${letter}</span>
      <a href="../letterscase.html">Alfabeto</a>
    </footer>

    ${config.story ? `
      <dialog id="storyDialog" class="letter-story-dialog" aria-labelledby="storyDialogTitle">
        <article class="letter-story-panel">
          <button type="button" id="closeStoryBtn" class="story-dialog-close btn-3d" aria-label="Fechar historinha">✕</button>
          <div class="letter-story-art" aria-hidden="true">${escapeHtml(config.story.art)}</div>
          <h2 id="storyDialogTitle">${highlightLetter(config.story.title, letter)}</h2>
          <p id="storyText">${highlightLetter(config.story.text, letter)}</p>
          <div class="story-dialog-actions">
            <button type="button" id="listenStoryBtn" class="letter-story-listen btn-3d">🔊 Ouvir historinha</button>
            <button type="button" id="storyToChallengeBtn" class="trail-btn-primary">✅ Ir para o Desafio ➡️</button>
            <button type="button" id="dismissStoryBtn" class="btn-3d">Fechar</button>
          </div>
        </article>
      </dialog>
    ` : ''}
    <dialog id="wordsDialog" class="letter-story-dialog" aria-labelledby="wordsDialogTitle">
      <article class="letter-story-panel">
        <button type="button" id="closeWordsBtn" class="story-dialog-close btn-3d" aria-label="Fechar palavras com ${letter}">✕</button>
        <div class="letter-story-art" aria-hidden="true">🔤✨</div>
        <h2 id="wordsDialogTitle">Palavras que começam com ${letter}</h2>
        <p>Toque em uma palavra para ouvir.</p>
        <div id="wordCardsGrid" class="word-example-grid" aria-label="Exemplos de palavras que começam com ${letter}"></div>
        <div class="story-dialog-actions"><button type="button" id="dismissWordsBtn" class="btn-3d">Fechar</button></div>
      </article>
    </dialog>
    <audio id="narrationAudio" preload="none"></audio>
    <div id="toastBox" class="lettercase-toast" role="status" aria-live="polite"></div>
    <div id="starRewardOverlay" class="star-reward-overlay" role="status" aria-live="polite" aria-hidden="true">
      <div class="star-reward-card"><span class="star-reward-icon" aria-hidden="true">⭐</span>
        <h2>Parabéns! Você ganhou uma estrela!</h2><p>Você concluiu o desafio!</p>
      </div>
    </div>
    <dialog id="trailLetterDialog" class="letter-story-dialog" aria-labelledby="trailLetterTitle">
      <article class="letter-story-panel">
        <button type="button" id="closeTrailLetterBtn" class="story-dialog-close btn-3d" aria-label="Fechar janela">✕</button>
        <div class="letter-story-art" aria-hidden="true">🏆</div>
        <h2 id="trailLetterTitle">Etapa da Letra ${letter} Concluída!</h2>
        <div id="trailLetterMount"></div>
      </article>
    </dialog>
  `;

  const trailCtx = window.KhanProgressStore?.setupTrailTopbar({ backSelector: '.back-link', depthPrefix: '../../' }) || { isTrail: false };
  const stageGoal = trailCtx.isTrail ? Math.max(1, Math.min(2, trailCtx.goal || 1)) : 2;
  const guidedMode = Boolean(trailCtx.isTrail && config.story);
  let stepIntroDone = false;
  let stepStoryDone = false;

  if (trailCtx.isTrail) {
    document.getElementById('activityMenuTitle').textContent = trailCtx.isLibrary
      ? 'Biblioteca · prática livre 📚'
      : `Desafios (Meta da etapa: ${stageGoal} ⭐)`;
    const footerLink = document.querySelector('.lettercase-footer a');
    if (footerLink) {
      footerLink.href = trailCtx.isLibrary ? '../../index.html#biblioteca/alfabeto' : '../../index.html';
      footerLink.textContent = trailCtx.isLibrary ? 'Biblioteca' : 'Trilha';
    }
  }

  function injectGuidedStyles() {
    if (document.getElementById('lettercaseGuidedStyles')) return;
    const style = document.createElement('style');
    style.id = 'lettercaseGuidedStyles';
    style.textContent = `
      .guided-steps-banner {
        margin: 12px auto 16px;
        padding: 14px 16px;
        border-radius: 20px;
        background: linear-gradient(135deg, #fffbeb 0%, #f0f9ff 100%);
        border: 3px solid #fde047;
        max-width: 640px;
      }
      .guided-steps-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
      }
      .guided-step {
        padding: 6px 12px;
        border-radius: 999px;
        background: #ffffff;
        border: 2px solid #cbd5e1;
        font-weight: 900;
        font-size: 0.82rem;
        color: #475569;
      }
      .guided-step.done {
        background: #dcfce7;
        border-color: #22c55e;
        color: #166534;
      }
      .guided-step.active {
        background: #fef08a;
        border-color: #eab308;
        color: #854d0e;
      }
    `;
    document.head.appendChild(style);
  }

  function refreshGuidedBanner() {
    if (!guidedMode) return;
    injectGuidedStyles();
    const banner = document.getElementById('guidedStepsBanner');
    const s1 = document.getElementById('guidedStep1');
    const s2 = document.getElementById('guidedStep2');
    const s3 = document.getElementById('guidedStep3');
    const actionBtn = document.getElementById('guidedNextActionBtn');
    if (!banner || !s1 || !s2 || !s3 || !actionBtn) return;

    banner.hidden = false;
    s1.className = `guided-step ${stepIntroDone ? 'done' : 'active'}`;
    s2.className = `guided-step ${stepStoryDone ? 'done' : (stepIntroDone ? 'active' : '')}`;
    s3.className = `guided-step ${earnedChallenges.size >= stageGoal ? 'done' : (stepStoryDone ? 'active' : '')}`;

    if (!stepIntroDone) {
      actionBtn.textContent = `🔊 1º Passo: Ouvir a explicação da Letra ${letter} ➡️`;
    } else if (!stepStoryDone) {
      actionBtn.textContent = `📖 2º Passo: Ouvir a historinha "${config.story.title}" ➡️`;
    } else {
      actionBtn.textContent = `⭐ 3º Passo: Ir para o Desafio! ➡️`;
    }
  }

  const allWords = Object.entries(window.LETTERCASE_DATA).flatMap(([initial, entry]) =>
    entry.words.map(word => ({ ...word, initial }))
  );
  const narrationAudio = document.getElementById('narrationAudio');
  const canvas = document.getElementById('tracingCanvas');
  const context = canvas.getContext('2d');
  const earnedChallenges = new Set();
  let mistakes = 0;
  let stageReported = false;
  let audioEnabled = true;
  let currentPage = 0;
  let challengeScore = 0;
  let challengeComplete = false;
  let gameScore = 0;
  let toastTimer;
  let rewardTimer;
  let brushColor = '#E11D48';
  let traceChar = letter;
  let isDrawing = false;
  let strokes = [];
  let activeStroke = null;

  function showToast(message) {
    const toast = document.getElementById('toastBox');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
  }

  function speakText(text, recordedUrl = null) {
    if (recordedUrl) {
      playAudio(recordedUrl, text);
      return;
    }
    if (!audioEnabled) return;
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      showToast(text || 'A narração não está disponível neste dispositivo.');
      return;
    }

    narrationAudio.pause();
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.93;
    const voices = window.speechSynthesis.getVoices() || [];
    const portugueseVoice = voices.find(voice => voice.lang.toLowerCase() === 'pt-br') ||
      voices.find(voice => voice.lang.toLowerCase().startsWith('pt'));
    if (portugueseVoice) utterance.voice = portugueseVoice;
    window.speechSynthesis.speak(utterance);
  }

  function playAudio(url, phrase) {
    if (!audioEnabled) return;
    if (!url) {
      speakText(phrase);
      return;
    }

    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    narrationAudio.pause();
    narrationAudio.src = url;
    narrationAudio.currentTime = 0;
    narrationAudio.play().catch(error => {
      console.error(`Falha ao reproduzir o áudio "${url}".`, error);
      speakText(phrase);
    });
  }

  function playWord(item) {
    playAudio(item.audio || item.fallbackAudio, `${item.word}.`);
  }

  function playLetter(variant = 'upper') {
    const character = variant === 'lower' ? letter.toLowerCase() : letter;
    const phrase = `Letra ${character}.`;
    const url = variant === 'lower'
      ? config.letterAudio?.lower || null
      : config.letterAudio?.upper || null;
    playAudio(url, phrase);
  }

  let sharedChimeCtx = null;
  function playChime(isCorrect = true) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!audioEnabled || !AudioCtx) return;
    try {
      if (!sharedChimeCtx) sharedChimeCtx = new AudioCtx();
      if (sharedChimeCtx.state === 'suspended') {
        sharedChimeCtx.resume().catch(() => {});
      }
      const oscillator = sharedChimeCtx.createOscillator();
      const gain = sharedChimeCtx.createGain();
      oscillator.connect(gain);
      gain.connect(sharedChimeCtx.destination);
      oscillator.type = isCorrect ? 'sine' : 'triangle';
      oscillator.frequency.setValueAtTime(isCorrect ? 523 : 240, sharedChimeCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(isCorrect ? 784 : 180, sharedChimeCtx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.12, sharedChimeCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, sharedChimeCtx.currentTime + 0.22);
      oscillator.start();
      oscillator.stop(sharedChimeCtx.currentTime + 0.22);
    } catch (error) {
      console.warn('Efeito sonoro indisponível neste dispositivo.', error);
    }
  }

  function shuffle(items) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  }

  function imageMarkup(item, className) {
    const fallback = `<span class="lettercase-fallback-emoji"${item.image ? ' hidden' : ''} aria-hidden="true">${escapeHtml(item.emoji || '✨')}</span>`;
    if (!item.image) return `<span class="${className}">${fallback}</span>`;
    return `<span class="${className}"><img class="lettercase-asset-image" src="${escapeHtml(item.image)}" alt="" />${fallback}</span>`;
  }

  function buildWordCards() {
    const grid = document.getElementById('wordCardsGrid');
    grid.innerHTML = '';
    config.words.forEach(item => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'word-example-card btn-3d';
      card.setAttribute('aria-label', `${item.word}. Toque para ouvir.`);
      card.innerHTML = `${imageMarkup(item, 'word-example-visual')}<span class="word-example-label"><span>${escapeHtml(item.word.charAt(0))}</span>${escapeHtml(item.word.slice(1))}</span>`;
      card.addEventListener('click', () => {
        playChime();
        playWord(item);
        showToast(`${item.emoji || '🔤'} ${item.word}`);
      });
      grid.appendChild(card);
    });
  }

  function targetCount() {
    return Math.min(3, config.words.length);
  }

  function buildChallengeCards() {
    const grid = document.getElementById('challengeCardsGrid');
    const count = targetCount();
    const incorrectItems = shuffle(allWords.filter(item => item.initial !== letter)).slice(0, count);
    const items = shuffle([
      ...shuffle(config.words).slice(0, count).map(item => ({ ...item, correct: true })),
      ...incorrectItems.map(item => ({ ...item, correct: false }))
    ]);

    grid.innerHTML = '';
    challengeScore = 0;
    challengeComplete = false;
    document.getElementById('challengeScore').textContent = '0';
    document.getElementById('challengeTotal').textContent = String(count);
    document.getElementById('challengeInstruction').textContent =
      `Toque nas ${count} figuras cujos nomes começam com ${letter}.`;
    document.getElementById('challengeFeedback').textContent = '';

    items.forEach(item => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'challenge-card btn-3d';
      card.setAttribute('aria-label', `${item.word}. ${item.correct ? 'Começa' : 'Não começa'} com ${letter}.`);
      card.innerHTML = `${imageMarkup(item, 'challenge-card-visual')}<span class="challenge-card-word">${escapeHtml(item.word)}</span>`;
      card.addEventListener('click', () => {
        if (card.disabled || challengeComplete) return;
        if (item.correct) {
          card.disabled = true;
          card.classList.add('challenge-correct');
          challengeScore++;
          document.getElementById('challengeScore').textContent = String(challengeScore);
          playChime();

          if (challengeScore === count) {
            challengeComplete = true;
            document.getElementById('challengeFeedback').textContent =
              `Muito bem! Você encontrou as ${count} palavras com ${letter}!`;
            playAudio(config.letterAudio?.challenge, `Encontre palavras com ${letter}.`);
            earnStar('words');
            launchConfetti();
          } else {
            document.getElementById('challengeFeedback').textContent =
              `Isso! ${item.word} começa com ${letter}. Encontre mais ${count - challengeScore}.`;
            playWord(item);
          }
        } else {
          mistakes++;
          card.disabled = true;
          card.classList.add('challenge-incorrect');
          document.getElementById('challengeFeedback').textContent =
            `${item.word} começa com ${item.initial}, não com ${letter}. Tente outra figura!`;
          playChime(false);
          playAudio(config.letterAudio?.challenge, `Encontre palavras com ${letter}.`);
          setTimeout(() => {
            card.disabled = false;
            card.classList.remove('challenge-incorrect');
          }, 700);
        }
      });
      grid.appendChild(card);
    });
  }

  function setPage(index) {
    if (index < 0 || index > 3) return;
    currentPage = index;
    document.querySelectorAll('.page-section').forEach(section => {
      const isActive = Number(section.dataset.page) === index;
      section.classList.toggle('hidden', !isActive);
      if (isActive) {
        section.classList.remove('page-enter');
        void section.offsetWidth;
        section.classList.add('page-enter');
      }
    });
    if (index === 1) {
      buildChallengeCards();
      if (config.letterAudio?.challenge) playAudio(config.letterAudio.challenge, `Encontre palavras com ${letter}.`);
    } else if (index === 2) {
      setTimeout(resizeCanvas, 50);
    } else if (index === 3) {
      initBalloonGame();
    }
  }

  function showReward(challengeName) {
    const overlay = document.getElementById('starRewardOverlay');
    overlay.querySelector('p').textContent = `Você concluiu ${challengeName}!`;
    overlay.classList.add('show');
    overlay.setAttribute('aria-hidden', 'false');
    clearTimeout(rewardTimer);
    rewardTimer = setTimeout(() => {
      overlay.classList.remove('show');
      overlay.setAttribute('aria-hidden', 'true');
    }, 2200);
  }

  function earnStar(challenge) {
    if (earnedChallenges.has(challenge)) return;
    earnedChallenges.add(challenge);
    const count = earnedChallenges.size;
    document.getElementById('earnedStarCount').textContent = String(count);
    document.getElementById('earnedStarStatus').setAttribute('aria-label', `Estrelas conquistadas: ${count}`);
    showReward(challenge === 'words' ? 'o desafio de palavras' : 'o desafio dos balões');

    if (trailCtx.isTrail && count >= stageGoal && !stageReported && window.KhanProgressStore) {
      stageReported = true;
      const earned = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
      const baseActions = stageGoal * 4;
      const accuracy = Math.round((baseActions / (baseActions + mistakes)) * 100);
      setTimeout(() => {
        const dialog = document.getElementById('trailLetterDialog');
        const mount = document.getElementById('trailLetterMount');
        if (!dialog || !mount) return;
        mount.innerHTML = '';
        window.KhanProgressStore.renderTrailWinExtension({
          container: mount,
          stageId: trailCtx.stageId,
          starsEarned: earned,
          accuracy,
          difficulty: stageGoal === 1 ? 'Inicial' : 'Desafio Duplo',
          detail: `Letra ${letter} · ${count}/${stageGoal} desafios ⭐`,
          depthPrefix: '../../',
          onReplay: () => {
            dialog.close();
            setPage(0);
          }
        });
        dialog.showModal();
      }, 1400);
    }
  }

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    canvas.width = rect.width;
    canvas.height = rect.height;
    redrawCanvas();
  }

  function redrawCanvas() {
    drawGuide();
    strokes.forEach(stroke => {
      if (!stroke.points.length) return;
      context.save();
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.lineWidth = 14;
      context.strokeStyle = stroke.color;
      context.setLineDash([]);
      context.beginPath();
      stroke.points.forEach((pt, idx) => {
        const x = pt.x * canvas.width;
        const y = pt.y * canvas.height;
        if (idx === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      if (stroke.points.length === 1) {
        const x = stroke.points[0].x * canvas.width;
        const y = stroke.points[0].y * canvas.height;
        context.lineTo(x + 0.1, y + 0.1);
      }
      context.stroke();
      context.restore();
    });
  }

  function drawGuide() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.strokeStyle = '#E0F2FE';
    context.lineWidth = 2;
    [0.2, 0.52, 0.82].forEach((ratio, index) => {
      context.beginPath();
      context.setLineDash(index === 1 ? [8, 8] : []);
      context.moveTo(20, canvas.height * ratio);
      context.lineTo(canvas.width - 20, canvas.height * ratio);
      context.stroke();
    });
    context.restore();

    context.save();
    const fontSize = Math.min(canvas.width * 0.55, canvas.height * 0.72);
    context.font = `bold ${fontSize}px "Comic Neue", cursive, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#F1F5F9';
    context.fillText(traceChar, canvas.width / 2, canvas.height / 2 + 8);
    context.strokeStyle = '#94A3B8';
    context.lineWidth = 4;
    context.setLineDash([10, 10]);
    context.strokeText(traceChar, canvas.width / 2, canvas.height / 2 + 8);
    context.restore();
  }

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function setTraceMode(character) {
    traceChar = character;
    const upperButton = document.getElementById('traceUpperBtn');
    const lowerButton = document.getElementById('traceLowerBtn');
    const isUpper = character === letter;
    upperButton.setAttribute('aria-pressed', String(isUpper));
    lowerButton.setAttribute('aria-pressed', String(!isUpper));
    upperButton.classList.toggle('selected', isUpper);
    lowerButton.classList.toggle('selected', !isUpper);
    strokes = [];
    redrawCanvas();
    playLetter(isUpper ? 'upper' : 'lower');
  }

  function initBalloonGame() {
    gameScore = 0;
    document.getElementById('gameScore').textContent = '0';
    document.getElementById('gameFeedback').textContent =
      `Encontre as 5 letras ${letter} escondidas nos balões! 🎈`;
    const otherLetters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(item => item !== letter);
    const pool = shuffle([
      letter, lower, letter, lower, letter,
      ...shuffle(otherLetters).slice(0, 7)
    ]);
    const colors = ['rose', 'sky', 'amber', 'emerald', 'purple'];
    const arena = document.getElementById('balloonArena');
    arena.innerHTML = '';

    pool.forEach((character, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `lettercase-balloon btn-3d balloon-${colors[index % colors.length]}`;
      button.style.animationDelay = `${(index % 4) * 0.25}s`;
      button.setAttribute('aria-label', `Balão com a letra ${character}`);
      button.textContent = character;
      button.addEventListener('click', () => {
        if (button.dataset.popped === 'true') return;
        const isTarget = character.toUpperCase() === letter;
        if (!isTarget) {
          mistakes++;
          playChime(false);
          document.getElementById('gameFeedback').textContent =
            `Ops! Essa é a letra ${character}. Tente encontrar a letra ${letter}!`;
          playLetter('upper');
          button.classList.add('missed');
          return;
        }

        button.dataset.popped = 'true';
        button.textContent = '💥';
        button.classList.add('popped');
        playChime();
        gameScore++;
        document.getElementById('gameScore').textContent = String(gameScore);
        if (gameScore === 5) {
          document.getElementById('gameFeedback').textContent =
            `🎉 Parabéns! Você encontrou todas as letras ${letter}!`;
          earnStar('balloons');
          launchConfetti(45);
          playLetter('upper');
        } else {
          document.getElementById('gameFeedback').textContent =
            `Muito bem! Faltam ${5 - gameScore} letras ${letter}!`;
          playLetter('upper');
        }
      });
      arena.appendChild(button);
    });
  }

  document.querySelectorAll('[data-page-target]').forEach(button => {
    button.addEventListener('click', () => {
      const target = Number(button.dataset.pageTarget);
      if (guidedMode && (target === 1 || target === 3) && !stepStoryDone) {
        openStoryGuided(target);
        return;
      }
      if (target !== 0) playChime();
      setPage(target);
    });
  });

  document.getElementById('toggleAudioBtn').addEventListener('click', event => {
    audioEnabled = !audioEnabled;
    const button = event.currentTarget;
    button.setAttribute('aria-pressed', String(audioEnabled));
    button.setAttribute('aria-label', audioEnabled ? 'Desligar narração' : 'Ligar narração');
    button.innerHTML = `${audioEnabled ? '🔊' : '🔇'} <span>${audioEnabled ? 'Voz Ligada' : 'Voz Muda'}</span>`;
    if (!audioEnabled) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      narrationAudio.pause();
      narrationAudio.currentTime = 0;
    } else {
      playAudio(config.letterAudio?.intro, `Esta é a letra ${letter}.`);
    }
  });

  document.getElementById('letterArtButton').addEventListener('click', () => {
    stepIntroDone = true;
    refreshGuidedBanner();
    playAudio(config.letterAudio?.intro, `Esta é a letra ${letter}.`);
  });
  document.getElementById('upperLetterBtn').addEventListener('click', () => {
    stepIntroDone = true;
    refreshGuidedBanner();
    playLetter('upper');
  });
  document.getElementById('lowerLetterBtn').addEventListener('click', () => {
    stepIntroDone = true;
    refreshGuidedBanner();
    playLetter('lower');
  });
  document.getElementById('openWordsBtn')?.addEventListener('click', () => {
    stepIntroDone = true;
    refreshGuidedBanner();
  });
  document.getElementById('traceInstructionsBtn').addEventListener('click', () => {
    playAudio(config.letterAudio?.intro, `Esta é a letra ${letter}.`);
  });
  document.getElementById('traceUpperBtn').addEventListener('click', () => setTraceMode(letter));
  document.getElementById('traceLowerBtn').addEventListener('click', () => setTraceMode(lower));
  const colorButtons = Array.from(document.querySelectorAll('[data-brush-color]'));
  colorButtons.forEach(button => {
    button.addEventListener('click', () => {
      brushColor = button.dataset.brushColor;
      colorButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
      showToast('🎨 Nova cor escolhida!');
    });
  });
  document.getElementById('closeTrailLetterBtn')?.addEventListener('click', () => {
    document.getElementById('trailLetterDialog')?.close();
  });
  document.getElementById('undoTracingBtn').addEventListener('click', () => {
    if (!strokes.length) {
      showToast('Nada para desfazer.');
      return;
    }
    strokes.pop();
    redrawCanvas();
  });
  document.getElementById('clearTracingBtn').addEventListener('click', () => {
    strokes = [];
    redrawCanvas();
    showToast('🧽 Quadro limpo! Pode desenhar de novo.');
  });
  document.getElementById('finishTracingBtn').addEventListener('click', () => {
    playChime();
    launchConfetti(30);
    playLetter('upper');
    showToast('🌟 Incrível! Você desenhou muito bem!');
    setPage(0);
  });
  document.getElementById('newBalloonsBtn').addEventListener('click', initBalloonGame);

  canvas.addEventListener('pointerdown', event => {
    isDrawing = true;
    canvas.setPointerCapture(event.pointerId);
    const position = pointerPosition(event);
    activeStroke = {
      color: brushColor,
      points: [{ x: position.x / Math.max(1, canvas.width), y: position.y / Math.max(1, canvas.height) }]
    };
    strokes.push(activeStroke);
    context.beginPath();
    context.moveTo(position.x, position.y);
  });
  canvas.addEventListener('pointermove', event => {
    if (!isDrawing || !activeStroke) return;
    const position = pointerPosition(event);
    activeStroke.points.push({ x: position.x / Math.max(1, canvas.width), y: position.y / Math.max(1, canvas.height) });
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = 14;
    context.strokeStyle = brushColor;
    context.setLineDash([]);
    context.lineTo(position.x, position.y);
    context.stroke();
  });
  canvas.addEventListener('pointerup', () => { isDrawing = false; activeStroke = null; });
  canvas.addEventListener('pointercancel', () => { isDrawing = false; activeStroke = null; });
  window.addEventListener('resize', () => {
    if (currentPage === 2) resizeCanvas();
  });

  function setupDialog(dialogId, openButtonId, closeButtonIds) {
    const dialog = document.getElementById(dialogId);
    const opener = document.getElementById(openButtonId);
    if (!dialog || !opener) return;
    const close = () => dialog.close();
    opener.addEventListener('click', () => {
      dialog.showModal();
      dialog.querySelector('button:not([hidden])')?.focus();
    });
    closeButtonIds.forEach(id => document.getElementById(id)?.addEventListener('click', close));
    dialog.addEventListener('click', event => {
      if (event.target === dialog) close();
    });
    dialog.addEventListener('close', () => {
      narrationAudio.pause();
      narrationAudio.currentTime = 0;
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      opener.focus();
    });
  }

  let pendingChallengePage = 1;

  function openStoryGuided(nextChallengePage = 1) {
    const dialog = document.getElementById('storyDialog');
    if (!dialog || !config.story) {
      setPage(nextChallengePage);
      return;
    }
    pendingChallengePage = nextChallengePage;
    stepIntroDone = true;
    stepStoryDone = true;
    refreshGuidedBanner();
    dialog.showModal();
    playAudio(config.story.audio, config.story.text);
    showToast(`📖 Ouça a historinha antes do desafio!`);
  }

  document.getElementById('guidedNextActionBtn')?.addEventListener('click', () => {
    if (!stepIntroDone) {
      stepIntroDone = true;
      refreshGuidedBanner();
      playAudio(config.letterAudio?.intro, `Esta é a letra ${letter}.`);
      showToast(`🗣️ Muito bem! Agora ouça a historinha da letra ${letter}.`);
    } else if (!stepStoryDone) {
      openStoryGuided(1);
    } else {
      playChime();
      setPage(1);
    }
  });

  setupDialog('wordsDialog', 'openWordsBtn', ['closeWordsBtn', 'dismissWordsBtn']);
  if (config.story) {
    setupDialog('storyDialog', 'openStoryBtn', ['closeStoryBtn', 'dismissStoryBtn']);
    document.getElementById('openStoryBtn')?.addEventListener('click', () => {
      stepIntroDone = true;
      stepStoryDone = true;
      refreshGuidedBanner();
      setTimeout(() => playAudio(config.story.audio, config.story.text), 120);
    });
    document.getElementById('listenStoryBtn').addEventListener('click', () => {
      stepStoryDone = true;
      refreshGuidedBanner();
      playAudio(config.story.audio, config.story.text);
    });
    document.getElementById('storyToChallengeBtn')?.addEventListener('click', () => {
      stepStoryDone = true;
      refreshGuidedBanner();
      document.getElementById('storyDialog').close();
      playChime();
      setPage(pendingChallengePage || 1);
    });
  }

  app.addEventListener('error', event => {
    if (!(event.target instanceof HTMLImageElement)) return;
    event.target.hidden = true;
    const fallback = event.target.nextElementSibling;
    if (fallback) fallback.hidden = false;
    console.error(`Imagem não encontrada: ${event.target.src}`);
    showToast('Uma imagem não pôde ser carregada.');
  }, true);

  buildWordCards();
  document.getElementById('openStoryBtn')?.toggleAttribute('hidden', !config.story);
  refreshGuidedBanner();
  setPage(0);
})();
