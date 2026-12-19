import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();

function loadCurriculum() {
  const code = fs.readFileSync(path.join(ROOT, 'assets/js/trail-curriculum.js'), 'utf8');
  const ctx = { window: {}, URLSearchParams };
  vm.runInNewContext(code, ctx);
  return ctx.window.KHANLIKE_CURRICULUM;
}

function loadGameUtils() {
  const code = fs.readFileSync(path.join(ROOT, 'assets/js/game-utils.js'), 'utf8');
  const ctx = { window: {}, document: {}, Math };
  vm.runInNewContext(code, ctx);
  return ctx.window.KhanGameUtils;
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); }
  };
}

function loadCharacterArt() {
  const code = fs.readFileSync(path.join(ROOT, 'assets/js/character-art.js'), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(code, ctx);
  return ctx.window.KhanCharacterArt;
}

function loadProgressStore() {
  const curriculum = loadCurriculum();
  const characterArt = loadCharacterArt();
  const localStorage = createMemoryStorage();
  const code = fs.readFileSync(path.join(ROOT, 'assets/js/progress-store.js'), 'utf8');
  const ctx = {
    window: {
      KHANLIKE_CURRICULUM: curriculum,
      KhanCharacterArt: characterArt,
      localStorage,
      location: { search: '' }
    },
    document: {
      getElementById: () => null,
      querySelector: () => null,
      head: { appendChild: () => {} },
      createElement: () => ({ style: {}, setAttribute: () => {}, insertAdjacentElement: () => {} })
    },
    URLSearchParams,
    console
  };
  vm.runInNewContext(code, ctx);
  return { curriculum, characterArt, store: ctx.window.KhanProgressStore, localStorage };
}

test('Curriculum: 6 units, 39 stages, valid paths and balanced trophy economy', () => {
  const curriculum = loadCurriculum();
  assert.equal(curriculum.UNITS.length, 6);
  assert.equal(curriculum.ALL_STAGES.length, 39);

  const stageIds = new Set();
  for (const unit of curriculum.UNITS) {
    assert.ok(unit.trophy?.id, `Unit ${unit.id} must define a trophy`);
    for (const stage of unit.stages) {
      assert.ok(!stageIds.has(stage.id), `Duplicate stage id: ${stage.id}`);
      stageIds.add(stage.id);
      const filePath = path.join(ROOT, stage.path);
      assert.ok(fs.existsSync(filePath), `Missing stage HTML: ${stage.path}`);
    }
  }

  for (const pet of curriculum.PET_UNLOCK_ORDER) {
    assert.ok(fs.existsSync(path.join(ROOT, pet.image)), `Missing pet image: ${pet.image}`);
  }

  // Biblioteca: 28 Alfabeto + 7 Matemática + 3 Lógica; Turma fora das categorias
  assert.deepEqual([...curriculum.LIBRARY_CATEGORIES.map(c => c.id)], ['alfabeto', 'matematica', 'logica']);
  assert.equal(curriculum.LIBRARY_STAGES.length, 38);
  for (const [category, count] of [['alfabeto', 28], ['matematica', 7], ['logica', 3]]) {
    assert.equal(curriculum.LIBRARY_STAGES.filter(st => st.category === category).length, count, category);
  }
  assert.equal(curriculum.STAGE_BY_ID['u6-4'].category, null);
  assert.match(curriculum.buildLibraryHref('u2-6'), /from=library/);
  assert.match(curriculum.buildLibraryHref('u2-6'), /category=logica/);
  // Loja em moedinhas; troféus são requisito de medalha, nunca gastos
  assert.equal(curriculum.SHOP_ITEMS.length, 21, '17 itens + 4 fundos especiais');
  for (const slot of ['outfit', 'hat', 'accessory', 'background']) {
    assert.ok(curriculum.SHOP_ITEMS.some(i => i.slot === slot), `slot ${slot} na loja`);
  }
  for (const item of curriculum.SHOP_ITEMS) {
    assert.ok(item.costCoins > 0, `${item.id} must cost moedinhas`);
    assert.ok((item.requiredTrophies || 0) <= curriculum.UNITS.length);
  }
  // Turma desbloqueia por total de estrelas alcançável (39 etapas x 3)
  const maxStars = curriculum.ALL_STAGES.length * 3;
  for (const pet of curriculum.PET_UNLOCK_ORDER) assert.ok(pet.starsRequired <= maxStars, pet.name);
});

test('GameUtils: alphabet catalog, webp paths, shuffle and escapeHtml', () => {
  const utils = loadGameUtils();
  assert.equal(utils.ALPHABET_CATALOG.length, 26);

  const iconFiles = utils.getWebpIconList();
  assert.equal(iconFiles.length, 78);
  for (const file of iconFiles) {
    const fullPath = path.join(ROOT, 'assets/Icons/webp', file);
    assert.ok(fs.existsSync(fullPath), `Missing webp icon: ${file}`);
  }

  for (const entry of utils.ALPHABET_CATALOG) {
    const letterPath = path.join(ROOT, 'games', utils.getLetterWebpPath(entry.letter));
    assert.ok(fs.existsSync(letterPath), `Missing letter webp: ${letterPath}`);
  }

  assert.equal(utils.escapeHtml('<script>"test"&\''), '&lt;script&gt;&quot;test&quot;&amp;&#39;');
  const original = [1, 2, 3, 4, 5, 6];
  const shuffled = utils.shuffleArray(original);
  assert.deepEqual([...shuffled].sort(), original);
});

test('ProgressStore: profile, progression, unit chest, shop, rewards and JSON import/export', () => {
  const { curriculum, store } = loadProgressStore();

  const initial = store.getState();
  assert.equal(initial.profile, null);
  assert.equal(initial.version, 4);
  assert.equal(initial.starsTotal, 0);
  assert.equal(initial.coinsBalance, 0);
  assert.equal(initial.xp, undefined);
  assert.equal(initial.streak, undefined);
  assert.deepEqual([...initial.unlockedPets], ['Rubble']);
  assert.equal(store.isStageUnlocked('u1-1', initial), true);
  assert.equal(store.isStageUnlocked('u1-2', initial), false);

  const badProfile = store.saveProfile({ name: '   ' });
  assert.equal(badProfile.ok, false);

  const savedProfile = store.saveProfile({ name: 'Harry', animal: 'raposa' });
  assert.equal(savedProfile.ok, true);
  assert.equal(savedProfile.profile.name, 'Harry');
  assert.deepEqual(JSON.parse(JSON.stringify(savedProfile.profile.character)),
    { animal: 'raposa', outfit: 'camiseta-padrao', hat: null, accessory: null, background: 'fundo-padrao' },
    'criação inicial: só animal + camiseta e fundo padrão');

  const unit1 = curriculum.UNITS[0];
  for (const st of unit1.stages) {
    assert.equal(store.isStageUnlocked(st.id), true);
    const res = store.completeStage({ stageId: st.id, starsEarned: 3, accuracy: 100 });
    assert.equal(res.newlyCompleted, true);
    assert.equal(res.starsAdded, 3);
    assert.equal(res.coinsAdded, 10);
  }

  assert.equal(store.isUnitChestReady('unit-1'), true);
  assert.equal(store.isStageUnlocked('u2-1'), false);

  const chestRes = store.claimUnitChest('unit-1');
  assert.equal(chestRes.ok, true);
  assert.equal(chestRes.bonusCoins, 10);
  assert.ok(store.getState().unlockedPets.includes('Rocky'), '21 estrelas desbloqueiam Rocky');
  assert.equal(store.isStageUnlocked('u2-1'), true);

  const buyOutfitRes = store.buyItem('camiseta-aventura');
  assert.equal(buyOutfitRes.ok, true);
  assert.equal(buyOutfitRes.state.profile.character.outfit, 'camiseta-aventura');

  const buyRes = store.buyItem('bone');
  assert.equal(buyRes.ok, true);
  assert.equal(buyRes.state.profile.character.hat, 'bone');

  const unequipRes = store.equipItem('hat', null);
  assert.equal(unequipRes.ok, true);
  assert.equal(unequipRes.state.profile.character.hat, null);

  const addRew = store.addCustomReward({ title: 'Cinema', cost: 15, icon: '🍿' });
  assert.equal(addRew.ok, true);
  const redeemRes = store.redeemReward(addRew.reward.id);
  assert.equal(redeemRes.ok, true);


  const exported = store.exportStateJson();
  store.resetAllProgress();
  assert.equal(store.getState().coinsBalance, 0);

  const imported = store.importStateJson(exported);
  assert.equal(imported.profile.name, 'Harry');
  assert.ok(imported.unlockedPets.includes('Rocky'));
  assert.ok(imported.ownedItems.includes('bone'));

  // Import state with unowned equipped item must sanitize equipment
  const tampered = JSON.parse(exported);
  tampered.ownedItems = [];
  tampered.profile.character.hat = 'coroa';
  tampered.profile.character.outfit = 'capa';
  tampered.profile.character.background = 'fundo-espaco';
  const sanitized = store.importStateJson(JSON.stringify(tampered));
  assert.equal(sanitized.profile.character.hat, null);
  assert.equal(sanitized.profile.character.outfit, 'camiseta-padrao', 'sem posse volta à camiseta padrão');
  assert.equal(sanitized.profile.character.background, 'fundo-padrao');
});

test('Lettercase data and 26 HTML pages: all referenced assets exist', () => {
  const dataCode = fs.readFileSync(path.join(ROOT, 'games/lettercases/data/lettercase-data.js'), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(dataCode, ctx);
  const data = ctx.window.LETTERCASE_DATA;

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  assert.deepEqual(Object.keys(data).sort(), alphabet);

  const letterBase = path.join(ROOT, 'games/lettercases');
  for (const letter of alphabet) {
    const htmlPath = path.join(letterBase, `letter-${letter.toLowerCase()}.html`);
    assert.ok(fs.existsSync(htmlPath), `Missing letter HTML: ${htmlPath}`);

    const entry = data[letter];
    assert.ok(Array.isArray(entry.words) && entry.words.length >= 3, `Letter ${letter} needs at least 3 words`);
    assert.ok(fs.existsSync(path.join(ROOT, `assets/Icons/webp/letra-${letter.toLowerCase()}.webp`)));

    for (const audioPath of Object.values(entry.letterAudio || {})) {
      if (audioPath) assert.ok(fs.existsSync(path.join(letterBase, audioPath)), `Missing audio: ${audioPath}`);
    }
    if (entry.story?.audio) {
      assert.ok(fs.existsSync(path.join(letterBase, entry.story.audio)), `Missing story audio: ${entry.story.audio}`);
    }
    for (const w of entry.words) {
      if (w.image) assert.ok(fs.existsSync(path.join(letterBase, w.image)), `Missing image: ${w.image}`);
      if (w.audio) assert.ok(fs.existsSync(path.join(letterBase, w.audio)), `Missing word audio: ${w.audio}`);
      if (w.fallbackAudio) assert.ok(fs.existsSync(path.join(letterBase, w.fallbackAudio)), `Missing fallback audio: ${w.fallbackAudio}`);
    }
  }
});

test('All HTML pages and JS scripts parse cleanly and local asset links resolve', () => {
  const jsFiles = [
    'assets/js/game-utils.js',
    'assets/js/trail-curriculum.js',
    'assets/js/character-art.js',
    'assets/js/progress-store.js',
    'assets/js/trail-app.js',
    'games/lettercases/data/lettercase-data.js',
    'games/lettercases/shared/lettercase-runtime.js'
  ];

  for (const rel of jsFiles) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotThrow(() => new vm.Script(src, { filename: rel }), `JS syntax error in ${rel}`);
  }

  const htmlFiles = [
    'index.html',
    'games/contarnumeros.html',
    'games/iniciais.html',
    'games/letterscase.html',
    'games/matematica.html',
    'games/memory-game.html',
    'games/turma.html',
    ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `games/lettercases/letter-${l.toLowerCase()}.html`)
  ];

  for (const rel of htmlFiles) {
    const full = path.join(ROOT, rel);
    const dir = path.dirname(full);
    const html = fs.readFileSync(full, 'utf8');

    assert.ok(html.includes('tokens.css'), `Missing tokens.css link in ${rel}`);

    // Verify local script & link href/src targets exist
    const refs = [...html.matchAll(/(?:src|href)="([^"#?]+)(?:\?[^"]*)?"/g)].map(m => m[1]);
    for (const ref of refs) {
      if (!ref || ref.startsWith('http://') || ref.startsWith('https://') || ref.includes('${')) continue;
      const resolved = path.resolve(dir, ref);
      assert.ok(fs.existsSync(resolved), `Broken local reference "${ref}" in ${rel}`);
    }

    // Verify inline scripts parse cleanly
    const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
    inlineScripts.forEach((scriptBody, idx) => {
      assert.doesNotThrow(() => new vm.Script(scriptBody, { filename: `${rel}#inline-${idx}` }));
    });
  }

  const cssFiles = [
    'assets/css/tokens.css',
    'assets/css/index-style.css',
    'assets/css/games-style.css',
    'games/lettercases/shared/lettercase.css'
  ];
  for (const rel of cssFiles) {
    const css = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const opens = (css.match(/\{/g) || []).length;
    const closes = (css.match(/\}/g) || []).length;
    assert.equal(opens, closes, `Unbalanced CSS braces in ${rel}: {=${opens}, }=${closes}`);
  }
  const tokensCss = fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8');
  assert.ok(/\[hidden\]\s*\{[^}]*display:\s*none\s*!important/.test(tokensCss), 'tokens.css must enforce [hidden] { display: none !important }');
});

test('Economy: stars never spent, moedinhas wallet, trophies are badges', () => {
  const { store } = loadProgressStore();
  store.saveProfile({ name: 'Harry', animal: 'raposa' });
  for (const id of ['u1-1', 'u1-2', 'u1-3']) store.completeStage({ stageId: id, starsEarned: 3 });
  let state = store.getState();
  assert.equal(state.starsTotal, 9);
  assert.equal(state.coinsBalance, 30);
  const buy = store.buyItem('camiseta-aventura'); // 10 moedinhas
  assert.equal(buy.ok, true);
  state = store.getState();
  assert.equal(state.coinsBalance, 20);
  assert.equal(state.starsTotal, 9, 'comprar não gasta estrelas');
  const redeem = store.redeemReward('rew-1'); // 20 moedinhas
  assert.equal(redeem.ok, true);
  assert.equal(store.getState().coinsBalance, 0);
  assert.equal(store.getState().starsTotal, 9);
  // Item raro exige medalhas e não as consome
  const rare = store.buyItem('coroa');
  assert.equal(rare.ok, false);
  assert.match(rare.reason, /🏆/);
});

test('Library: practice only — zero rewards, no trail completion, favorites persist', () => {
  const { store } = loadProgressStore();
  store.saveProfile({ name: 'Harry', animal: 'raposa' });
  const before = store.getState();
  const res = store.completeStage({ stageId: 'u6-2', starsEarned: 3, accuracy: 90, source: 'library' });
  assert.equal(res.starsAdded, 0);
  assert.equal(res.coinsAdded, 0);
  const after = store.getState();
  assert.equal(after.starsTotal, before.starsTotal);
  assert.equal(after.coinsBalance, before.coinsBalance);
  assert.deepEqual(Object.keys(after.trophies), []);
  assert.equal(after.stages['u6-2'], undefined, 'Biblioteca não conclui etapa da trilha');
  assert.deepEqual([...after.unlockedPets], [...before.unlockedPets]);
  assert.equal(after.library.activities['u6-2'].plays, 1);
  assert.equal(after.history[0].source, 'library');
  const fav = store.toggleLibraryFavorite('u6-2');
  assert.equal(fav.isFavorite, true);
  assert.ok(store.getState().library.favorites.includes('u6-2'));
  assert.equal(store.toggleLibraryFavorite('u6-2').isFavorite, false);
});

test('Migration v2/v3 -> v4 preserves progress, coins and worn character items', () => {
  const { store, localStorage } = loadProgressStore();
  const v2 = {
    version: 2,
    profile: { name: 'Sofia', avatarId: 'coelho', colorHex: '#FF4B8A', equipped: { hat: 'bone', outfit: null, instrument: null }, createdAt: '2026-12-01T00:00:00.000Z' },
    xp: 450,
    starsBalance: 37,
    starsTotalEarned: 120,
    trophiesBalance: 1,
    streak: { current: 5, best: 9, lastActiveDate: '2026-12-18', activeDates: ['2026-12-18'] },
    stages: { 'u1-1': { completed: true, completions: 2, bestStars: 3 } },
    trophies: { 'trophy-u1': { title: 'Explorador das Vogais' } },
    unlockedPets: ['Rubble', 'Rocky'],
    ownedItems: ['bone'],
    rewardsCatalog: [{ id: 'rew-x', title: 'Cinema', cost: 15, icon: '🍿' }],
    history: [{ id: 'evt-1', title: 'Letra A', starsDelta: 10 }],
    freeModeUnlockedUntil: 9999999999999
  };
  localStorage.setItem(store.STORAGE_KEY, JSON.stringify(v2));
  const migrated = store.getState();
  assert.equal(migrated.version, 4);
  assert.equal(migrated.profile.name, 'Sofia');
  assert.deepEqual(JSON.parse(JSON.stringify(migrated.profile.character)),
    { animal: 'coelho', outfit: 'camiseta-padrao', hat: 'bone', accessory: null, background: 'fundo-padrao' });
  assert.equal(migrated.starsTotal, 120);
  assert.equal(migrated.coinsBalance, 37);
  assert.equal(migrated.xp, undefined);
  assert.equal(migrated.streak, undefined);
  assert.equal(migrated.stages['u1-1'].completed, true);
  assert.ok(migrated.trophies['trophy-u1']);
  assert.ok(migrated.ownedItems.includes('bone'));
  assert.ok(migrated.unlockedPets.includes('Marshall'), '120 estrelas desbloqueiam toda a Turma');
  assert.deepEqual(JSON.parse(JSON.stringify(migrated.library)), { favorites: [], activities: {}, lastPlayed: [] });
  const exported = store.exportStateJson();
  store.resetAllProgress();
  const reimported = store.importStateJson(exported);
  assert.equal(reimported.starsTotal, 120);
  assert.equal(reimported.coinsBalance, 37);
});

test('Character creator: 8 animals, layered worn items, locked cannot equip, backgrounds', () => {
  const { characterArt, store } = loadProgressStore();
  assert.equal(characterArt.ANIMALS.length, 8);
  const renders = characterArt.ANIMALS.map(animal =>
    characterArt.renderCharacterSvg({ animal: animal.id, outfit: 'camiseta-padrao', hat: null, accessory: null, background: 'fundo-padrao' }));
  assert.equal(new Set(renders).size, 8, 'cada animal tem arte própria');
  for (const [i, svg] of renders.entries()) {
    assert.match(svg, new RegExp(`data-animal="${characterArt.ANIMALS[i].id}"`));
    assert.match(svg, /data-outfit="camiseta-padrao"/);
  }
  const dressed = characterArt.renderCharacterSvg({ animal: 'raposa', outfit: 'jaqueta-turma', hat: 'coroa', accessory: 'violao', background: 'fundo-espaco' });
  for (const part of ['data-outfit="jaqueta-turma"', 'data-hat="coroa"', 'data-accessory="violao"', 'data-background="fundo-espaco"']) {
    assert.ok(dressed.includes(part), part);
  }
  // Animal inválido/pet da Turma volta para raposa
  assert.equal(characterArt.normalizeCharacter({ animal: 'pet-rubble' }).animal, 'raposa');

  store.saveProfile({ name: 'Harry', animal: 'gato' });
  // Bloqueado não equipa (sem posse), mesmo conhecendo o id
  assert.equal(store.equipItem('outfit', 'capa').ok, false);
  assert.equal(store.equipItem('background', 'fundo-praia').ok, false);
  assert.equal(store.getState().profile.character.outfit, 'camiseta-padrao');
  // Ganha moedinhas, compra fundo e acessório: equipa na hora
  for (const id of ['u1-1', 'u1-2', 'u1-3', 'u1-4']) store.completeStage({ stageId: id, starsEarned: 3 });
  assert.equal(store.getState().coinsBalance, 40);
  const buyBg = store.buyItem('fundo-floresta'); // 20
  assert.equal(buyBg.ok, true);
  assert.equal(buyBg.state.profile.character.background, 'fundo-floresta');
  const buyHat = store.buyItem('bone'); // 20
  assert.equal(buyHat.ok, true);
  assert.equal(buyHat.state.profile.character.hat, 'bone');
  // Tirar volta ao padrão; editar animal preserva itens vestidos
  assert.equal(store.equipItem('background', null).state.profile.character.background, 'fundo-padrao');
  const edited = store.saveProfile({ name: 'Harry', animal: 'panda' });
  assert.equal(edited.profile.character.animal, 'panda');
  assert.equal(edited.profile.character.hat, 'bone', 'trocar animal mantém chapéu comprado');
  // Prévia da loja veste o item sem alterar o personagem salvo
  const preview = store.renderCharacterPreviewHtml(edited.profile, 'outfit', 'capa', 84);
  assert.match(preview, /data-outfit="capa"/);
  assert.equal(store.getState().profile.character.outfit, 'camiseta-padrao');
  // Renderer único consistente
  assert.match(store.renderCharacterHtml(edited.profile, 44, ''), /data-animal="panda"/);
});

test('Migration v3 -> v4: equipped.instrument vira accessory, pet avatar vira raposa', () => {
  const { store, localStorage } = loadProgressStore();
  const v3 = {
    version: 3,
    profile: { name: 'Lucas', avatarId: 'pet-rocky', colorHex: '#1CB0F6',
      equipped: { hat: 'cartola', outfit: 'jaqueta-turma', instrument: 'violao' }, createdAt: '2026-12-10T00:00:00.000Z' },
    starsTotal: 50, coinsBalance: 33, coinsTotalEarned: 200,
    stages: { 'u1-1': { completed: true, completions: 1, bestStars: 3 } },
    trophies: {}, unlockedPets: ['Rubble', 'Rocky', 'Skye'],
    ownedItems: ['cartola', 'jaqueta-turma', 'violao'],
    rewardsCatalog: [], library: { favorites: [], activities: {}, lastPlayed: [] }, history: []
  };
  localStorage.setItem(store.STORAGE_KEY, JSON.stringify(v3));
  const migrated = store.getState();
  assert.equal(migrated.version, 4);
  assert.deepEqual(JSON.parse(JSON.stringify(migrated.profile.character)),
    { animal: 'raposa', outfit: 'jaqueta-turma', hat: 'cartola', accessory: 'violao', background: 'fundo-padrao' });
  assert.equal(migrated.coinsBalance, 33);
  assert.equal(migrated.starsTotal, 50);
  const exported = store.exportStateJson();
  store.resetAllProgress();
  assert.equal(store.importStateJson(exported).profile.character.accessory, 'violao');
});
