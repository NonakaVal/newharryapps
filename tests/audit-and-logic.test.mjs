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

function loadProgressStore() {
  const curriculum = loadCurriculum();
  const localStorage = createMemoryStorage();
  const code = fs.readFileSync(path.join(ROOT, 'assets/js/progress-store.js'), 'utf8');
  const ctx = {
    window: {
      KHANLIKE_CURRICULUM: curriculum,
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
  return { curriculum, store: ctx.window.KhanProgressStore, localStorage };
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
  assert.equal(initial.version, 3);
  assert.equal(initial.starsTotal, 0);
  assert.equal(initial.coinsBalance, 0);
  assert.equal(initial.xp, undefined);
  assert.equal(initial.streak, undefined);
  assert.deepEqual([...initial.unlockedPets], ['Rubble']);
  assert.equal(store.isStageUnlocked('u1-1', initial), true);
  assert.equal(store.isStageUnlocked('u1-2', initial), false);

  const badProfile = store.saveProfile({ name: '   ' });
  assert.equal(badProfile.ok, false);

  const savedProfile = store.saveProfile({ name: 'Harry', avatarId: 'raposa', colorHex: '#1CB0F6' });
  assert.equal(savedProfile.ok, true);
  assert.equal(savedProfile.profile.name, 'Harry');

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
  assert.equal(buyOutfitRes.state.profile.equipped.outfit, 'camiseta-aventura');

  const buyRes = store.buyItem('bone');
  assert.equal(buyRes.ok, true);
  assert.equal(buyRes.state.profile.equipped.hat, 'bone');

  const unequipRes = store.equipItem('hat', null);
  assert.equal(unequipRes.ok, true);
  assert.equal(unequipRes.state.profile.equipped.hat, null);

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
  tampered.profile.equipped.hat = 'coroa';
  const sanitized = store.importStateJson(JSON.stringify(tampered));
  assert.equal(sanitized.profile.equipped.hat, null);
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
  store.saveProfile({ name: 'Harry', avatarId: 'raposa', colorHex: '#58CC02' });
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
  store.saveProfile({ name: 'Harry', avatarId: 'raposa', colorHex: '#58CC02' });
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

test('Migration v2 -> v3 preserves progress, converts star balance to moedinhas', () => {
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
  assert.equal(migrated.version, 3);
  assert.equal(migrated.profile.name, 'Sofia');
  assert.equal(migrated.profile.equipped.hat, 'bone');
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
