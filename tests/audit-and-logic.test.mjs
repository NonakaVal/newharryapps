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

  const totalTrophies = curriculum.UNITS.length;
  const trophyCostSum = curriculum.SHOP_ITEMS.reduce((sum, item) => sum + item.costTrophies, 0);
  assert.ok(trophyCostSum <= totalTrophies, 'Trophy costs must not exceed total earned trophies');
});

test('ProgressStore: profile, progression, unit chest, shop, rewards and JSON import/export', () => {
  const { curriculum, store } = loadProgressStore();

  const initial = store.getState();
  assert.equal(initial.profile, null);
  assert.equal(initial.starsBalance, 0);
  assert.deepEqual(initial.unlockedPets, ['Rubble']);
  assert.equal(store.isStageUnlocked('u1-1', initial), true);
  assert.equal(store.isStageUnlocked('u1-2', initial), false);

  const badProfile = store.saveProfile({ name: '   ' });
  assert.equal(badProfile.ok, false);

  const savedProfile = store.saveProfile({ name: 'Harry', avatarId: 'raposa', colorHex: '#1CB0F6' });
  assert.equal(savedProfile.ok, true);
  assert.equal(savedProfile.profile.name, 'Harry');

  // Complete all stages of unit 1
  const unit1 = curriculum.UNITS[0];
  for (const st of unit1.stages) {
    assert.equal(store.isStageUnlocked(st.id), true);
    const res = store.completeStage({ stageId: st.id, starsEarned: 3, accuracy: 100 });
    assert.equal(res.newlyCompleted, true);
    assert.equal(res.starsAdded, 10);
  }

  // Unit 2 stays locked until Unit 1 chest is claimed
  assert.equal(store.isUnitChestReady('unit-1'), true);
  assert.equal(store.isStageUnlocked('u2-1'), false);

  const chestRes = store.claimUnitChest('unit-1');
  assert.equal(chestRes.ok, true);
  assert.equal(chestRes.unlockedPet, 'Rocky');
  assert.equal(store.isStageUnlocked('u2-1'), true);

  // Shop purchase and equip/unequip
  const buyRes = store.buyItem('bone');
  assert.equal(buyRes.ok, true);
  assert.equal(buyRes.state.profile.equipped.hat, 'bone');

  const unequipRes = store.equipItem('hat', null);
  assert.equal(unequipRes.ok, true);
  assert.equal(unequipRes.state.profile.equipped.hat, null);

  // Custom reward and redeem
  const addRew = store.addCustomReward({ title: 'Cinema', cost: 15, icon: '🍿' });
  assert.equal(addRew.ok, true);
  const redeemRes = store.redeemReward(addRew.reward.id);
  assert.equal(redeemRes.ok, true);

  // Free mode toggle
  assert.equal(store.isFreeModeActive(), false);
  store.setFreeMode(true, 60);
  assert.equal(store.isFreeModeActive(), true);
  store.setFreeMode(false);
  assert.equal(store.isFreeModeActive(), false);

  // Export & Import JSON
  const exported = store.exportStateJson();
  store.resetAllProgress();
  assert.equal(store.getState().starsBalance, 0);

  const imported = store.importStateJson(exported);
  assert.equal(imported.profile.name, 'Harry');
  assert.ok(imported.unlockedPets.includes('Rocky'));
  assert.ok(imported.ownedItems.includes('bone'));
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
