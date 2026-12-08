(() => {
  const ALPHABET_CATALOG = [
    { letter: 'A', examples: [{ word: 'Abelha', emoji: '🐝' }, { word: 'Avião', emoji: '✈️' }, { word: 'Aranha', emoji: '🕷️' }] },
    { letter: 'B', examples: [{ word: 'Bola', emoji: '⚽' }, { word: 'Banana', emoji: '🍌' }, { word: 'Borboleta', emoji: '🦋' }] },
    { letter: 'C', examples: [{ word: 'Cachorro', emoji: '🐶' }, { word: 'Casa', emoji: '🏠' }, { word: 'Coração', emoji: '❤️' }] },
    { letter: 'D', examples: [{ word: 'Dado', emoji: '🎲' }, { word: 'Dinossauro', emoji: '🦖' }, { word: 'Diamante', emoji: '💎' }] },
    { letter: 'E', examples: [{ word: 'Elefante', emoji: '🐘' }, { word: 'Estrela', emoji: '⭐' }, { word: 'Escova', emoji: '🪥' }] },
    { letter: 'F', examples: [{ word: 'Foguete', emoji: '🚀' }, { word: 'Flor', emoji: '🌸' }, { word: 'Foca', emoji: '🦭' }] },
    { letter: 'G', examples: [{ word: 'Gato', emoji: '🐱' }, { word: 'Girafa', emoji: '🦒' }, { word: 'Guitarra', emoji: '🎸' }] },
    { letter: 'H', examples: [{ word: 'Helicóptero', emoji: '🚁' }, { word: 'Hospital', emoji: '🏥' }, { word: 'Hambúrguer', emoji: '🍔' }] },
    { letter: 'I', examples: [{ word: 'Ilha', emoji: '🏝️' }, { word: 'Iguana', emoji: '🦎' }, { word: 'Iogurte', emoji: '🍦', hasWebp: false }] },
    { letter: 'J', examples: [{ word: 'Jacaré', emoji: '🐊' }, { word: 'Janela', emoji: '🪟' }, { word: 'Joaninha', emoji: '🐞' }] },
    { letter: 'K', examples: [{ word: 'Kiwi', emoji: '🥝' }, { word: 'Karaokê', emoji: '🎤' }, { word: 'Kart', emoji: '🏎️' }] },
    { letter: 'L', examples: [{ word: 'Leão', emoji: '🦁' }, { word: 'Lua', emoji: '🌙' }, { word: 'Lápis', emoji: '✏️' }] },
    { letter: 'M', examples: [{ word: 'Macaco', emoji: '🐵' }, { word: 'Maçã', emoji: '🍎' }, { word: 'Moto', emoji: '🏍️' }] },
    { letter: 'N', examples: [{ word: 'Nuvem', emoji: '☁️' }, { word: 'Navio', emoji: '🚢' }, { word: 'Nariz', emoji: '👃' }] },
    { letter: 'O', examples: [{ word: 'Ovelha', emoji: '🐑' }, { word: 'Ovo', emoji: '🥚' }, { word: 'Óculos', emoji: '👓' }] },
    { letter: 'P', examples: [{ word: 'Pato', emoji: '🦆' }, { word: 'Pipoca', emoji: '🍿' }, { word: 'Peixe', emoji: '🐟' }] },
    { letter: 'Q', examples: [{ word: 'Queijo', emoji: '🧀' }, { word: 'Quadro', emoji: '🖼️' }, { word: 'Quati', emoji: '🦝' }] },
    { letter: 'R', examples: [{ word: 'Robô', emoji: '🤖' }, { word: 'Rato', emoji: '🐭' }, { word: 'Relógio', emoji: '⏰' }] },
    { letter: 'S', examples: [{ word: 'Sapo', emoji: '🐸' }, { word: 'Sol', emoji: '☀️' }, { word: 'Sundae', emoji: '🍨' }, { word: 'Sorvete', emoji: '🍦' }] },
    { letter: 'T', examples: [{ word: 'Trem', emoji: '🚆' }, { word: 'Tigre', emoji: '🐯' }, { word: 'Telefone', emoji: '📞' }] },
    { letter: 'U', examples: [{ word: 'Uva', emoji: '🍇' }, { word: 'Urso', emoji: '🐻' }, { word: 'Unicórnio', emoji: '🦄' }] },
    { letter: 'V', examples: [{ word: 'Vaca', emoji: '🐮' }, { word: 'Violão', emoji: '🎸' }, { word: 'Vela', emoji: '🕯️' }] },
    { letter: 'W', examples: [{ word: 'Wafer', emoji: '🧇' }, { word: 'Web', emoji: '🌐' }, { word: 'Walkie-talkie', emoji: '📻' }] },
    { letter: 'X', examples: [{ word: 'Xícara', emoji: '☕' }, { word: 'Xadrez', emoji: '♟️' }, { word: 'Xilofone', emoji: '🎼' }] },
    { letter: 'Y', examples: [{ word: 'Yin Yang', emoji: '☯️' }, { word: 'Yoga', emoji: '🧘' }, { word: 'Yakult', emoji: '🥤' }] },
    { letter: 'Z', examples: [{ word: 'Zebra', emoji: '🦓' }, { word: 'Zíper', emoji: '🤐' }, { word: 'Zangão', emoji: '🐝' }] }
  ];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[ch]);
  }

  function shuffleArray(items, random = Math.random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function pickRandom(items, random = Math.random) {
    return items[Math.floor(random() * items.length)];
  }

  function slugifyWord(word) {
    return String(word || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function getLetterWebpPath(letter, basePath = '../assets/Icons/webp/') {
    return `${basePath}letra-${String(letter).toLowerCase()}.webp`;
  }

  function getWordWebpPath(letter, word, basePath = '../assets/Icons/webp/') {
    return `${basePath}${String(letter).toLowerCase()}-${slugifyWord(word)}.webp`;
  }

  function getWebpIconList(basePath = '') {
    return ALPHABET_CATALOG.flatMap(entry =>
      entry.examples
        .filter(ex => ex.hasWebp !== false)
        .map(ex => `${basePath}${entry.letter.toLowerCase()}-${slugifyWord(ex.word)}.webp`)
    );
  }

  function findPortugueseVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return voices.find(v => v.lang && v.lang.toLowerCase() === 'pt-br') ||
      voices.find(v => v.lang && v.lang.toLowerCase().startsWith('pt')) ||
      null;
  }

  function createAudioController({
    defaultRate = 0.95,
    defaultPitch = 1.03,
    defaultVolume = 0.24
  } = {}) {
    let enabled = true;
    let audioCtx = null;

    function ensureContext() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) {
        try {
          audioCtx = new Ctx();
        } catch (err) {
          return null;
        }
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playTone(freq, duration, type = 'sine', volume = defaultVolume) {
      if (!enabled) return;
      const ctx = ensureContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        osc.start(now);
        osc.stop(now + duration);
      } catch (err) {
        // Ignore transient Web Audio errors on locked contexts
      }
    }

    function stopSpeech() {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }

    function speak(text, { rate = defaultRate, pitch = defaultPitch, cancel = true } = {}) {
      if (!enabled || !text) return;
      if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
      if (cancel) window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(String(text));
      utterance.lang = 'pt-BR';
      utterance.rate = rate;
      utterance.pitch = pitch;
      const voice = findPortugueseVoice();
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
    }

    function syncButton(button, { activeLabel = 'Desligar sons e narração', mutedLabel = 'Ligar sons e narração' } = {}) {
      if (!button) return;
      const label = enabled ? activeLabel : mutedLabel;
      button.textContent = enabled ? '🔊' : '🔇';
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', String(enabled));
      button.title = label;
      button.classList.toggle('muted', !enabled);
    }

    function toggle(button, labels) {
      enabled = !enabled;
      if (!enabled) stopSpeech();
      syncButton(button, labels);
      return enabled;
    }

    return {
      isEnabled: () => enabled,
      setEnabled(value, button, labels) {
        enabled = Boolean(value);
        if (!enabled) stopSpeech();
        syncButton(button, labels);
        return enabled;
      },
      toggle,
      syncButton,
      ensureContext,
      playTone,
      speak,
      stopSpeech,
      correct: () => {
        playTone(600, 0.11);
        setTimeout(() => playTone(840, 0.2), 100);
      },
      wrong: () => {
        playTone(280, 0.18, 'triangle');
        setTimeout(() => playTone(220, 0.24, 'triangle'), 140);
      },
      win: () => {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          setTimeout(() => playTone(freq, 0.28), idx * 140);
        });
      }
    };
  }

  function spawnParticles({
    emojis = ['✨', '⭐', '🌟', '🎉', '💫', '🎈'],
    originEl = null,
    count = 16,
    spread = 420,
    durationMs = 1200,
    xVar = '--dest',
    rotVar = '--rot',
    useXYVars = false
  } = {}) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = originEl?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'particle';
      el.textContent = pickRandom(emojis);
      const dx = (Math.random() - 0.5) * spread;
      const dy = (Math.random() - 0.5) * spread;
      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      if (useXYVars) {
        el.style.setProperty('--x', `${dx}px`);
        el.style.setProperty('--y', `${dy}px`);
      } else {
        el.style.setProperty(xVar, `translate(${dx}px,${dy}px)`);
        el.style.setProperty(rotVar, `${(Math.random() - 0.5) * 720}deg`);
      }
      el.style.animationDelay = `${Math.floor(Math.random() * 200)}ms`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), durationMs);
    }
  }

  window.KhanGameUtils = {
    ALPHABET_CATALOG,
    escapeHtml,
    shuffleArray,
    pickRandom,
    slugifyWord,
    getLetterWebpPath,
    getWordWebpPath,
    getWebpIconList,
    findPortugueseVoice,
    createAudioController,
    spawnParticles
  };
})();
