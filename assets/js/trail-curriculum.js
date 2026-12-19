(() => {
  const UNITS = [
    {
      id: 'unit-1',
      number: 1,
      title: 'Unidade 1 · Vogais Mágicas',
      subtitle: 'Ouça as historinhas das vogais e conte de 1 a 5.',
      sourceGame: 'Alfabeto (Lettercases) + Conta Números',
      theme: 'pink',
      trophy: {
        id: 'trophy-u1',
        title: 'Explorador das Vogais',
        icon: '🏆',
        bonusCoins: 10
      },
      stages: [
        {
          id: 'u1-1',
          type: 'letter',
          title: 'Letra A · Amora',
          subtitle: 'História + 1 desafio ⭐',
          displayIcon: 'A',
          path: 'games/lettercases/letter-a.html',
          params: { goal: 1, guided: 1 },
          difficultyLabel: 'Inicial'
        },
        {
          id: 'u1-2',
          type: 'letter',
          title: 'Letra E · Elisa',
          subtitle: 'História + 1 desafio ⭐',
          displayIcon: 'E',
          path: 'games/lettercases/letter-e.html',
          params: { goal: 1, guided: 1 },
          difficultyLabel: 'Inicial'
        },
        {
          id: 'u1-3',
          type: 'counting',
          title: 'Contar 1 a 5',
          subtitle: 'Concreto · Fácil',
          icon: '🔢',
          path: 'games/contarnumeros.html',
          params: { diff: 'facil', rounds: 5 },
          difficultyLabel: 'Fácil'
        },
        {
          id: 'u1-4',
          type: 'letter',
          title: 'Letra I · Isabela',
          subtitle: 'História + 1 desafio ⭐',
          displayIcon: 'I',
          path: 'games/lettercases/letter-i.html',
          params: { goal: 1, guided: 1 },
          difficultyLabel: 'Inicial'
        },
        {
          id: 'u1-5',
          type: 'letter',
          title: 'Letra O · Óculos',
          subtitle: 'História + 1 desafio ⭐',
          displayIcon: 'O',
          path: 'games/lettercases/letter-o.html',
          params: { goal: 1, guided: 1 },
          difficultyLabel: 'Inicial'
        },
        {
          id: 'u1-6',
          type: 'letter',
          title: 'Letra U · Uva',
          subtitle: 'História + 1 desafio ⭐',
          displayIcon: 'U',
          path: 'games/lettercases/letter-u.html',
          params: { goal: 1, guided: 1 },
          difficultyLabel: 'Inicial'
        },
        {
          id: 'u1-7',
          type: 'initials',
          title: 'Iniciais das Vogais',
          subtitle: 'Revisão · 2 rodadas',
          icon: '🔗',
          path: 'games/iniciais.html',
          params: { mode: 'vowels', rounds: 2 },
          difficultyLabel: 'Revisão',
          isReview: true
        }
      ]
    },
    {
      id: 'unit-2',
      number: 2,
      title: 'Unidade 2 · Primeiras Consoantes e Somas',
      subtitle: 'Histórias de B–G, somas visuais até 5 e memória fácil.',
      sourceGame: 'Alfabeto + Matemática + Memória',
      theme: 'orange',
      trophy: {
        id: 'trophy-u2',
        title: 'Detetive das Letras',
        icon: '🎖️',
        bonusCoins: 15
      },
      stages: [
        {
          id: 'u2-1',
          type: 'letter',
          title: 'Letra B · Bia',
          subtitle: 'História + 1 desafio ⭐',
          displayIcon: 'B',
          path: 'games/lettercases/letter-b.html',
          params: { goal: 1, guided: 1 },
          difficultyLabel: 'Inicial'
        },
        {
          id: 'u2-2',
          type: 'letter',
          title: 'Letra C · Caio',
          subtitle: 'História + 1 desafio ⭐',
          displayIcon: 'C',
          path: 'games/lettercases/letter-c.html',
          params: { goal: 1, guided: 1 },
          difficultyLabel: 'Inicial'
        },
        {
          id: 'u2-3',
          type: 'math',
          title: 'Somas até 5',
          subtitle: 'Apoio visual · Fácil',
          icon: '➕',
          path: 'games/matematica.html',
          params: { diff: 'facil', rounds: 5 },
          difficultyLabel: 'Fácil'
        },
        {
          id: 'u2-4',
          type: 'letter',
          title: 'Letra D · Duda',
          subtitle: 'História + 1 desafio ⭐',
          displayIcon: 'D',
          path: 'games/lettercases/letter-d.html',
          params: { goal: 1, guided: 1 },
          difficultyLabel: 'Inicial'
        },
        {
          id: 'u2-5',
          type: 'letter',
          title: 'Letra F · Fifi',
          subtitle: 'História + 1 desafio ⭐',
          displayIcon: 'F',
          path: 'games/lettercases/letter-f.html',
          params: { goal: 1, guided: 1 },
          difficultyLabel: 'Inicial'
        },
        {
          id: 'u2-6',
          type: 'memory',
          title: 'Pares Fáceis',
          subtitle: 'Memória · Fácil',
          icon: '🧠',
          path: 'games/memory-game.html',
          params: { diff: 'easy' },
          difficultyLabel: 'Fácil'
        },
        {
          id: 'u2-7',
          type: 'letter',
          title: 'Letra G · Guto e Gigi',
          subtitle: 'História + Desafio Duplo (2 ⭐)',
          displayIcon: 'G',
          path: 'games/lettercases/letter-g.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        }
      ]
    },
    {
      id: 'unit-3',
      number: 3,
      title: 'Unidade 3 · Consoantes H–N e Números até 10',
      subtitle: 'Letras H, J, L, M, N e contagem até 10.',
      sourceGame: 'Alfabeto + Conta Números',
      theme: 'green',
      trophy: {
        id: 'trophy-u3',
        title: 'Campeão dos Números',
        icon: '🥇',
        bonusCoins: 20
      },
      stages: [
        {
          id: 'u3-1',
          type: 'letter',
          title: 'Letra H · Harry',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'H',
          path: 'games/lettercases/letter-h.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        },
        {
          id: 'u3-2',
          type: 'counting',
          title: 'Contar 1 a 10',
          subtitle: 'Médio · 5 rodadas',
          icon: '🔢',
          path: 'games/contarnumeros.html',
          params: { diff: 'medio', rounds: 5 },
          difficultyLabel: 'Médio'
        },
        {
          id: 'u3-3',
          type: 'letter',
          title: 'Letra J · Jacaré',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'J',
          path: 'games/lettercases/letter-j.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        },
        {
          id: 'u3-4',
          type: 'letter',
          title: 'Letra L · Léo e a Lua',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'L',
          path: 'games/lettercases/letter-l.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        },
        {
          id: 'u3-5',
          type: 'letter',
          title: 'Letra M · Macaco',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'M',
          path: 'games/lettercases/letter-m.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        },
        {
          id: 'u3-6',
          type: 'letter',
          title: 'Letra N · Navio',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'N',
          path: 'games/lettercases/letter-n.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        },
        {
          id: 'u3-7',
          type: 'counting',
          title: 'Revisão: Contar 1–10',
          subtitle: 'Reforço · 5 rodadas',
          icon: '🔁',
          path: 'games/contarnumeros.html',
          params: { diff: 'medio', rounds: 5 },
          difficultyLabel: 'Revisão',
          isReview: true
        }
      ]
    },
    {
      id: 'unit-4',
      number: 4,
      title: 'Unidade 4 · Ritmo das Palavras e Contas',
      subtitle: 'Consoantes P–T, soma e subtração até 10 e memória média.',
      sourceGame: 'Alfabeto + Matemática + Memória',
      theme: 'blue',
      trophy: {
        id: 'trophy-u4',
        title: 'Construtor de Palavras',
        icon: '🌟',
        bonusCoins: 25
      },
      stages: [
        {
          id: 'u4-1',
          type: 'letter',
          title: 'Letra P · Pato',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'P',
          path: 'games/lettercases/letter-p.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        },
        {
          id: 'u4-2',
          type: 'math',
          title: 'Soma e Subtração 1–10',
          subtitle: 'Médio · 5 rodadas',
          icon: '🧮',
          path: 'games/matematica.html',
          params: { diff: 'medio', rounds: 5 },
          difficultyLabel: 'Médio'
        },
        {
          id: 'u4-3',
          type: 'letter',
          title: 'Letra Q · Queijo',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'Q',
          path: 'games/lettercases/letter-q.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        },
        {
          id: 'u4-4',
          type: 'letter',
          title: 'Letra R · Robô',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'R',
          path: 'games/lettercases/letter-r.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        },
        {
          id: 'u4-5',
          type: 'memory',
          title: 'Pares Médios',
          subtitle: 'Memória · Médio',
          icon: '🧠',
          path: 'games/memory-game.html',
          params: { diff: 'medium' },
          difficultyLabel: 'Médio'
        },
        {
          id: 'u4-6',
          type: 'letter',
          title: 'Letra S · Sapo',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'S',
          path: 'games/lettercases/letter-s.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        },
        {
          id: 'u4-7',
          type: 'letter',
          title: 'Letra T · Tigre',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'T',
          path: 'games/lettercases/letter-t.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Intermediário'
        }
      ]
    },
    {
      id: 'unit-5',
      number: 5,
      title: 'Unidade 5 · Alfabeto Completo (V–Z, K, W, Y)',
      subtitle: 'Feche as 26 letras e avance para contagem até 20.',
      sourceGame: 'Alfabeto + Conta Números + Matemática',
      theme: 'purple',
      trophy: {
        id: 'trophy-u5',
        title: 'Guardião do Alfabeto',
        icon: '👑',
        bonusCoins: 30
      },
      stages: [
        {
          id: 'u5-1',
          type: 'letter',
          title: 'Letra V · Vivi na Fazenda',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'V',
          path: 'games/lettercases/letter-v.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Avançado'
        },
        {
          id: 'u5-2',
          type: 'letter',
          title: 'Letra X · Xilofone',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'X',
          path: 'games/lettercases/letter-x.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Avançado'
        },
        {
          id: 'u5-3',
          type: 'counting',
          title: 'Contar 1 a 20',
          subtitle: 'Difícil · 5 rodadas',
          icon: '🔢',
          path: 'games/contarnumeros.html',
          params: { diff: 'dificil', rounds: 5 },
          difficultyLabel: 'Difícil'
        },
        {
          id: 'u5-4',
          type: 'letter',
          title: 'Letra Z · Zeca e o Zangão',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'Z',
          path: 'games/lettercases/letter-z.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Avançado'
        },
        {
          id: 'u5-5',
          type: 'letter',
          title: 'Letra K · Karaokê',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'K',
          path: 'games/lettercases/letter-k.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Avançado'
        },
        {
          id: 'u5-6',
          type: 'letter',
          title: 'Letra W · Wafer',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'W',
          path: 'games/lettercases/letter-w.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Avançado'
        },
        {
          id: 'u5-7',
          type: 'letter',
          title: 'Letra Y · Yoga',
          subtitle: 'História + 2 desafios ⭐',
          displayIcon: 'Y',
          path: 'games/lettercases/letter-y.html',
          params: { goal: 2, guided: 1 },
          difficultyLabel: 'Avançado'
        }
      ]
    },
    {
      id: 'unit-6',
      number: 6,
      title: 'Unidade 6 · Grande Revisão & Desafio da Turma',
      subtitle: 'Iniciais A–Z, memória difícil, contas avançadas e Quiz da Turma!',
      sourceGame: 'Iniciais + Memória + Matemática + Turma Animada',
      theme: 'red',
      trophy: {
        id: 'trophy-u6',
        title: 'Lenda do KhanLike',
        icon: '💎',
        bonusCoins: 50
      },
      stages: [
        {
          id: 'u6-1',
          type: 'initials',
          title: 'Iniciais A–Z',
          subtitle: 'Revisão Geral · 3 rodadas',
          icon: '🔗',
          path: 'games/iniciais.html',
          params: { mode: 'alphabet', rounds: 3 },
          difficultyLabel: 'Mestre',
          isReview: true
        },
        {
          id: 'u6-2',
          type: 'memory',
          title: 'Pares Difíceis',
          subtitle: 'Memória · Difícil',
          icon: '🧠',
          path: 'games/memory-game.html',
          params: { diff: 'hard' },
          difficultyLabel: 'Difícil'
        },
        {
          id: 'u6-3',
          type: 'math',
          title: 'Matemática Mestre',
          subtitle: 'Difícil · 6 rodadas',
          icon: '🧮',
          path: 'games/matematica.html',
          params: { diff: 'dificil', rounds: 6 },
          difficultyLabel: 'Mestre',
          isReview: true
        },
        {
          id: 'u6-4',
          type: 'turma_quiz',
          title: 'Desafio da Turma',
          subtitle: 'Quiz final dos filhotes · 5 perguntas',
          icon: '🐾',
          path: 'games/turma.html',
          params: { mode: 'quiz' },
          difficultyLabel: 'Final'
        }
      ]
    }
  ];

  const AVATARS = [
    { id: 'raposa', label: 'Raposa', emoji: '🦊', kind: 'emoji' },
    { id: 'coelho', label: 'Coelho', emoji: '🐰', kind: 'emoji' },
    { id: 'panda', label: 'Panda', emoji: '🐼', kind: 'emoji' },
    { id: 'leao', label: 'Leão', emoji: '🦁', kind: 'emoji' },
    { id: 'sapo', label: 'Sapo', emoji: '🐸', kind: 'emoji' },
    { id: 'unicornio', label: 'Unicórnio', emoji: '🦄', kind: 'emoji' },
    { id: 'cachorro', label: 'Cachorro', emoji: '🐶', kind: 'emoji' },
    { id: 'gato', label: 'Gato', emoji: '🐱', kind: 'emoji' }
  ];

  const AVATAR_COLORS = [
    { id: 'green', label: 'Verde', hex: '#58CC02' },
    { id: 'blue', label: 'Azul', hex: '#1CB0F6' },
    { id: 'pink', label: 'Rosa', hex: '#FF4B8A' },
    { id: 'yellow', label: 'Amarelo', hex: '#FFC800' },
    { id: 'purple', label: 'Roxo', hex: '#A560E8' },
    { id: 'orange', label: 'Laranja', hex: '#FF9600' }
  ];

  // Roupas, chapéus e instrumentos: comprados com moedinhas.
  // Itens raros também exigem troféus conquistados (medalhas, nunca gastos).
  const SHOP_ITEMS = [
    { id: 'camiseta-aventura', name: 'Camiseta Aventura', emoji: '👕', slot: 'outfit', costCoins: 10, requiredTrophies: 0, desc: 'Sua primeira roupa de explorador!' },
    { id: 'vestido-estrelas', name: 'Vestido das Estrelas', emoji: '👗', slot: 'outfit', costCoins: 15, requiredTrophies: 0, desc: 'Brilha quando você acerta os desafios.' },
    { id: 'jaqueta-turma', name: 'Jaqueta da Turma', emoji: '🧥', slot: 'outfit', costCoins: 20, requiredTrophies: 0, desc: 'Para aventuras em qualquer clima.' },
    { id: 'cachecol', name: 'Cachecol Arco-Íris', emoji: '🧣', slot: 'outfit', costCoins: 30, requiredTrophies: 0, desc: 'Como o arco-íris da Amora (letra A).' },
    { id: 'foguete', name: 'Mochila de Foguete', emoji: '🚀', slot: 'outfit', costCoins: 45, requiredTrophies: 0, desc: 'Foguete é palavra da letra F.' },
    { id: 'capa', name: 'Capa de Super-Herói', emoji: '🦸', slot: 'outfit', costCoins: 60, requiredTrophies: 0, desc: 'Para voar entre as unidades.' },
    { id: 'dinossauro', name: 'Fantasia de Dinossauro', emoji: '🦖', slot: 'outfit', costCoins: 10, requiredTrophies: 2, desc: 'Dinossauro é palavra da letra D.' },
    { id: 'astronauta', name: 'Traje de Astronauta', emoji: '👩‍🚀', slot: 'outfit', costCoins: 10, requiredTrophies: 2, desc: 'A recompensa máxima da trilha.' },

    { id: 'bone', name: 'Boné Vermelho', emoji: '🧢', slot: 'hat', costCoins: 20, requiredTrophies: 0, desc: 'Estilo clássico de explorador!' },
    { id: 'oculos', name: 'Óculos de Sol', emoji: '🕶️', slot: 'hat', costCoins: 25, requiredTrophies: 0, desc: 'Direto da letra O, de Óculos.' },
    { id: 'cartola', name: 'Cartola Brilhante', emoji: '🎩', slot: 'hat', costCoins: 40, requiredTrophies: 0, desc: 'Para o grande show final.' },
    { id: 'coroa', name: 'Coroa de Diamante', emoji: '👑', slot: 'hat', costCoins: 10, requiredTrophies: 2, desc: 'Diamante é palavra da letra D.' },

    { id: 'violao', name: 'Violão da Vivi', emoji: '🎸', slot: 'accessory', costCoins: 30, requiredTrophies: 0, desc: 'Da historinha da letra V.' },
    { id: 'microfone', name: 'Microfone de Karaokê', emoji: '🎤', slot: 'accessory', costCoins: 35, requiredTrophies: 0, desc: 'Karaokê é palavra da letra K.' },
    { id: 'guitarra', name: 'Guitarra do Guto', emoji: '🎶', slot: 'accessory', costCoins: 40, requiredTrophies: 0, desc: 'Do show de Guto e Gigi, letra G.' },
    { id: 'xilofone', name: 'Xilofone do Xandi', emoji: '🎼', slot: 'accessory', costCoins: 50, requiredTrophies: 0, desc: 'Xilofone é palavra da letra X.' },
    { id: 'tambor', name: 'Tambor da Turma', emoji: '🥁', slot: 'accessory', costCoins: 55, requiredTrophies: 0, desc: 'Para marcar o ritmo da turma.' },

    // Fundos especiais: recompensa comprada com moedinhas (fundo padrão é grátis).
    { id: 'fundo-floresta', name: 'Fundo Floresta', emoji: '🌲', slot: 'background', costCoins: 20, requiredTrophies: 0, desc: 'Pinheiros e flores para o seu amiguinho.' },
    { id: 'fundo-praia', name: 'Fundo Praia', emoji: '🏖️', slot: 'background', costCoins: 25, requiredTrophies: 0, desc: 'Mar, areia e sol o ano todo.' },
    { id: 'fundo-espaco', name: 'Fundo Espaço', emoji: '🚀', slot: 'background', costCoins: 30, requiredTrophies: 0, desc: 'Estrelas e um planeta com anéis.' },
    { id: 'fundo-arco-iris', name: 'Fundo Arco-Íris', emoji: '🌈', slot: 'background', costCoins: 35, requiredTrophies: 0, desc: 'Um arco-íris gigante atrás do personagem.' }
  ];

  const LIBRARY_CATEGORIES = [
    { id: 'alfabeto', title: 'Alfabeto', subtitle: 'Livros mágicos e letras', icon: '🔤', theme: 'pink' },
    { id: 'matematica', title: 'Matemática', subtitle: 'Contar e somar', icon: '🔢', theme: 'green' },
    { id: 'logica', title: 'Lógica', subtitle: 'Memória e desafios', icon: '🧩', theme: 'blue' }
  ];

  const CATEGORY_BY_STAGE_TYPE = {
    letter: 'alfabeto',
    initials: 'alfabeto',
    counting: 'matematica',
    math: 'matematica',
    memory: 'logica'
    // turma_quiz fica fora da Biblioteca: Turma Animada vive em Recompensas.
  };

  const ALL_STAGES = [];
  const STAGE_BY_ID = {};
  const UNIT_BY_ID = {};

  UNITS.forEach(unit => {
    UNIT_BY_ID[unit.id] = unit;
    unit.stages.forEach((stage, indexInUnit) => {
      const enriched = {
        ...stage,
        unitId: unit.id,
        unitNumber: unit.number,
        unitTitle: unit.title,
        theme: unit.theme,
        category: CATEGORY_BY_STAGE_TYPE[stage.type] || null,
        indexInUnit,
        globalIndex: ALL_STAGES.length
      };
      ALL_STAGES.push(enriched);
      STAGE_BY_ID[enriched.id] = enriched;
    });
  });

  function buildStageHref(stageId, depthPrefix = '') {
    const stage = STAGE_BY_ID[stageId];
    if (!stage) return `${depthPrefix}index.html`;
    const search = new URLSearchParams({ stage: stage.id, from: 'trail' });
    if (stage.params) {
      Object.entries(stage.params).forEach(([key, value]) => {
        search.set(key, String(value));
      });
    }
    return `${depthPrefix}${stage.path}?${search.toString()}`;
  }

  function buildLibraryHref(stageId, depthPrefix = '') {
    const stage = STAGE_BY_ID[stageId];
    if (!stage || !stage.category) return `${depthPrefix}index.html#biblioteca`;
    const search = new URLSearchParams({ stage: stage.id, from: 'library', category: stage.category });
    if (stage.params) {
      Object.entries(stage.params).forEach(([key, value]) => search.set(key, String(value)));
    }
    return `${depthPrefix}${stage.path}?${search.toString()}`;
  }

  function buildHomeHref(depthPrefix = '', hash = '') {
    return `${depthPrefix}index.html${hash}`;
  }

  window.KHANLIKE_CURRICULUM = {
    UNITS,
    ALL_STAGES,
    STAGE_BY_ID,
    UNIT_BY_ID,
    AVATARS,
    AVATAR_COLORS,
    SHOP_ITEMS,
    LIBRARY_CATEGORIES,
    LIBRARY_STAGES: ALL_STAGES.filter(stage => stage.category),
    PET_UNLOCK_ORDER: [
      { id: 'pet-rubble', name: 'Rubble', role: 'Construção', starsRequired: 0, image: 'assets/pcanina/1.png' },
      { id: 'pet-rocky', name: 'Rocky', role: 'Reciclagem e ferramentas', starsRequired: 20, image: 'assets/pcanina/2.png' },
      { id: 'pet-skye', name: 'Skye', role: 'Voo e helicóptero', starsRequired: 45, image: 'assets/pcanina/3.png' },
      { id: 'pet-everest', name: 'Everest', role: 'Resgate na neve', starsRequired: 70, image: 'assets/pcanina/4.png' },
      { id: 'pet-marshall', name: 'Marshall', role: 'Bombeiro e água', starsRequired: 95, image: 'assets/pcanina/5.png' }
    ],
    buildStageHref,
    buildLibraryHref,
    buildHomeHref
  };
})();
