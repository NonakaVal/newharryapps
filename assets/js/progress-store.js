(() => {
  const STORAGE_KEY = 'khanlike_progress_v1';
  const MAX_HISTORY_ITEMS = 250;

  const DEFAULT_REWARDS = [
    { id: 'rew-1', title: '15 min extras de desenho', cost: 20, icon: '📺' },
    { id: 'rew-2', title: 'Escolher a sobremesa', cost: 35, icon: '🍨' },
    { id: 'rew-3', title: 'Passeio especial no parque', cost: 60, icon: '🌳' },
    { id: 'rew-4', title: 'Brinquedo ou livro novo', cost: 100, icon: '🎁' }
  ];

  let memoryFallback = null;
  const localAdapter = {
    name: 'localStorage',
    read() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : memoryFallback;
      } catch (err) {
        console.warn('Não foi possível ler o progresso salvo:', err);
        return memoryFallback;
      }
    },
    write(state) {
      memoryFallback = state;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return true;
      } catch (err) {
        console.warn('Não foi possível salvar no localStorage; mantendo em memória:', err);
        return false;
      }
    },
    clear() {
      memoryFallback = null;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        console.warn('Não foi possível limpar o progresso:', err);
      }
    }
  };

  let activeAdapter = localAdapter;

  function getCurriculum() {
    return window.KHANLIKE_CURRICULUM || {
      UNITS: [],
      ALL_STAGES: [],
      STAGE_BY_ID: {},
      UNIT_BY_ID: {},
      AVATARS: [{ id: 'raposa', label: 'Raposa', emoji: '🦊', kind: 'emoji' }],
      AVATAR_COLORS: [{ id: 'green', label: 'Verde', hex: '#58CC02' }],
      SHOP_ITEMS: [],
      PET_UNLOCK_ORDER: [],
      buildStageHref: () => 'index.html',
      buildHomeHref: (p = '') => `${p}index.html`
    };
  }

  function getTodayKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function getYesterdayKey(date = new Date()) {
    const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    return getTodayKey(prev);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[ch]);
  }

  function createDefaultState() {
    return {
      version: 2,
      profile: null,
      xp: 0,
      starsBalance: 0,
      starsTotalEarned: 0,
      trophiesBalance: 0,
      streak: {
        current: 0,
        best: 0,
        lastActiveDate: null,
        activeDates: []
      },
      stages: {},
      trophies: {},
      unlockedPets: ['Rubble'],
      ownedItems: [],
      rewardsCatalog: DEFAULT_REWARDS.map(item => ({ ...item })),
      history: [],
      freeModeUnlockedUntil: 0
    };
  }

  function normalizeProfile(rawProfile) {
    if (!rawProfile || typeof rawProfile !== 'object' || !rawProfile.name) return null;
    const { AVATARS, AVATAR_COLORS } = getCurriculum();
    const fallbackAvatar = AVATARS[0]?.id || 'raposa';
    const fallbackColor = AVATAR_COLORS[0]?.hex || '#58CC02';
    return {
      name: String(rawProfile.name).trim().slice(0, 24) || 'Explorador',
      avatarId: String(rawProfile.avatarId || fallbackAvatar),
      colorHex: String(rawProfile.colorHex || fallbackColor),
      equipped: {
        hat: rawProfile.equipped?.hat || null,
        outfit: rawProfile.equipped?.outfit || null,
        instrument: rawProfile.equipped?.instrument || null
      },
      createdAt: rawProfile.createdAt || new Date().toISOString()
    };
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    const unlockedPets = Array.isArray(raw.unlockedPets) && raw.unlockedPets.length > 0
      ? Array.from(new Set(['Rubble', ...raw.unlockedPets]))
      : ['Rubble'];

    const trophies = raw.trophies && typeof raw.trophies === 'object' ? { ...raw.trophies } : {};
    const earnedTrophyCount = Object.keys(trophies).length;
    const trophiesBalance = raw.trophiesBalance !== undefined
      ? Math.max(0, Number(raw.trophiesBalance) || 0)
      : earnedTrophyCount;

    const ownedItems = Array.isArray(raw.ownedItems) ? Array.from(new Set(raw.ownedItems.map(String))) : [];
    const ownedSet = new Set(ownedItems);
    const normalizedProfile = normalizeProfile(raw.profile);
    if (normalizedProfile?.equipped) {
      ['hat', 'outfit', 'instrument'].forEach(slot => {
        const equippedId = normalizedProfile.equipped[slot];
        if (equippedId && !ownedSet.has(equippedId)) {
          normalizedProfile.equipped[slot] = null;
        }
      });
    }

    return {
      version: 2,
      profile: normalizedProfile,
      xp: Math.max(0, Number(raw.xp) || 0),
      starsBalance: Math.max(0, Number(raw.starsBalance) || 0),
      starsTotalEarned: Math.max(0, Number(raw.starsTotalEarned) || 0),
      trophiesBalance,
      streak: {
        current: Math.max(0, Number(raw.streak?.current) || 0),
        best: Math.max(0, Number(raw.streak?.best) || 0),
        lastActiveDate: raw.streak?.lastActiveDate || null,
        activeDates: Array.isArray(raw.streak?.activeDates) ? raw.streak.activeDates.slice(-60) : []
      },
      stages: raw.stages && typeof raw.stages === 'object' ? { ...raw.stages } : {},
      trophies,
      unlockedPets,
      ownedItems,
      rewardsCatalog: Array.isArray(raw.rewardsCatalog)
        ? raw.rewardsCatalog.map(item => ({
            id: String(item.id || `rew-${Date.now()}`),
            title: String(item.title || 'Recompensa'),
            cost: Math.max(1, Number(item.cost) || 10),
            icon: String(item.icon || '🎁')
          }))
        : DEFAULT_REWARDS.map(item => ({ ...item })),
      history: Array.isArray(raw.history) ? raw.history.slice(0, MAX_HISTORY_ITEMS) : [],
      freeModeUnlockedUntil: Number(raw.freeModeUnlockedUntil) || 0
    };
  }

  function getState() {
    return normalizeState(activeAdapter.read());
  }

  function saveState(state) {
    const normalized = normalizeState(state);
    normalized.history = normalized.history.slice(0, MAX_HISTORY_ITEMS);
    activeAdapter.write(normalized);
    return normalized;
  }

  function getLevelInfo(xp = getState().xp) {
    const cleanXp = Math.max(0, Number(xp) || 0);
    const level = Math.floor(cleanXp / 100) + 1;
    const xpInLevel = cleanXp % 100;
    return { level, xp: cleanXp, xpInLevel, xpForNext: 100 };
  }

  function saveProfile({ name, avatarId, colorHex }) {
    const cleanName = String(name || '').trim().slice(0, 24);
    if (!cleanName) return { ok: false, reason: 'Escolha um nome para o personagem!' };

    const state = getState();
    const existing = state.profile;
    state.profile = normalizeProfile({
      name: cleanName,
      avatarId: avatarId || existing?.avatarId || 'raposa',
      colorHex: colorHex || existing?.colorHex || '#58CC02',
      equipped: existing?.equipped || { hat: null, outfit: null, instrument: null },
      createdAt: existing?.createdAt || new Date().toISOString()
    });
    const saved = saveState(state);
    return { ok: true, profile: saved.profile, state: saved };
  }

  function recordActivityStreak(state) {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    const last = state.streak.lastActiveDate;

    if (last !== today) {
      state.streak.current = last === yesterday ? state.streak.current + 1 : 1;
      state.streak.lastActiveDate = today;
      if (!state.streak.activeDates.includes(today)) {
        state.streak.activeDates.push(today);
        if (state.streak.activeDates.length > 60) {
          state.streak.activeDates = state.streak.activeDates.slice(-60);
        }
      }
    } else if (state.streak.current === 0) {
      state.streak.current = 1;
    }

    if (state.streak.current > state.streak.best) {
      state.streak.best = state.streak.current;
    }
  }

  function pushHistory(state, entry) {
    const now = new Date();
    state.history.unshift({
      id: `evt-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
      date: getTodayKey(now),
      timestamp: now.toISOString(),
      ...entry
    });
    state.history = state.history.slice(0, MAX_HISTORY_ITEMS);
  }

  function isUnitStagesComplete(unitId, state = getState()) {
    const { UNIT_BY_ID } = getCurriculum();
    const unit = UNIT_BY_ID[unitId];
    if (!unit) return false;
    return unit.stages.every(stage => Boolean(state.stages[stage.id]?.completed));
  }

  function isUnitChestReady(unitId, state = getState()) {
    const { UNIT_BY_ID } = getCurriculum();
    const unit = UNIT_BY_ID[unitId];
    if (!unit) return false;
    return isUnitStagesComplete(unitId, state) && !state.trophies[unit.trophy.id];
  }

  function isStageUnlocked(stageId, state = getState()) {
    const { ALL_STAGES, STAGE_BY_ID, UNITS } = getCurriculum();
    const stage = STAGE_BY_ID[stageId];
    if (!stage) return false;
    if (stage.globalIndex === 0) return true;

    const prevStage = ALL_STAGES[stage.globalIndex - 1];
    if (!prevStage || !state.stages[prevStage.id]?.completed) {
      return false;
    }

    if (stage.unitNumber > prevStage.unitNumber) {
      const prevUnit = UNITS.find(u => u.number === prevStage.unitNumber);
      if (prevUnit && !state.trophies[prevUnit.trophy.id]) {
        return false;
      }
    }

    return true;
  }

  function getActiveTarget(state = getState()) {
    const { UNITS } = getCurriculum();
    for (const unit of UNITS) {
      for (const stage of unit.stages) {
        if (!state.stages[stage.id]?.completed) {
          return { kind: 'stage', stage, unit };
        }
      }
      if (!state.trophies[unit.trophy.id]) {
        return { kind: 'chest', unit, trophy: unit.trophy };
      }
    }
    return { kind: 'completed_all' };
  }

  function completeStage({ stageId, starsEarned = 3, accuracy = 100, detail = '', difficulty = '' }) {
    const { STAGE_BY_ID, UNIT_BY_ID, ALL_STAGES } = getCurriculum();
    const stage = STAGE_BY_ID[stageId];
    const state = getState();
    const clampedStars = Math.max(1, Math.min(3, Math.round(Number(starsEarned) || 1)));
    const today = getTodayKey();

    const prevRecord = state.stages[stageId] || {
      completed: false,
      completions: 0,
      bestStars: 0,
      totalStarsFromStage: 0,
      lastPracticeDate: null
    };

    const newlyCompleted = !prevRecord.completed;
    let starsAdded = 0;
    let xpAdded = 0;

    if (newlyCompleted) {
      starsAdded = clampedStars === 3 ? 10 : clampedStars === 2 ? 7 : 5;
      xpAdded = clampedStars * 15 + 10;
    } else {
      const starDiff = Math.max(0, clampedStars - (prevRecord.bestStars || 0));
      const practiceBonus = prevRecord.lastPracticeDate !== today ? 2 : (clampedStars === 3 ? 1 : 0);
      starsAdded = starDiff * 2 + practiceBonus;
      xpAdded = starDiff * 15;
    }

    state.stages[stageId] = {
      completed: true,
      completions: (prevRecord.completions || 0) + 1,
      bestStars: Math.max(prevRecord.bestStars || 0, clampedStars),
      totalStarsFromStage: (prevRecord.totalStarsFromStage || 0) + starsAdded,
      lastPracticeDate: today,
      lastDifficulty: difficulty || stage?.difficultyLabel || '',
      lastAccuracy: Math.max(0, Math.min(100, Math.round(Number(accuracy) || 100))),
      lastPlayedAt: new Date().toISOString()
    };

    state.starsBalance += starsAdded;
    state.starsTotalEarned += starsAdded;
    state.xp += xpAdded;
    recordActivityStreak(state);

    pushHistory(state, {
      type: 'stage',
      stageId,
      title: stage ? stage.title : stageId,
      detail: detail || `${clampedStars}⭐ · ${difficulty || stage?.difficultyLabel || 'Etapa'}`,
      starsDelta: starsAdded,
      xpDelta: xpAdded,
      starsEarned: clampedStars,
      accuracy: Math.max(0, Math.min(100, Math.round(Number(accuracy) || 100)))
    });

    const saved = saveState(state);

    let nextAction = { kind: 'home' };
    if (stage) {
      const unit = UNIT_BY_ID[stage.unitId];
      if (unit && isUnitChestReady(unit.id, saved)) {
        nextAction = { kind: 'chest', unit };
      } else {
        const nextStage = ALL_STAGES[stage.globalIndex + 1];
        if (nextStage && isStageUnlocked(nextStage.id, saved)) {
          nextAction = { kind: 'stage', stage: nextStage };
        }
      }
    }

    return {
      newlyCompleted,
      starsEarned: clampedStars,
      starsAdded,
      xpAdded,
      streak: saved.streak.current,
      nextAction,
      state: saved
    };
  }

  function claimUnitChest(unitId) {
    const { UNIT_BY_ID } = getCurriculum();
    const unit = UNIT_BY_ID[unitId];
    const state = getState();
    if (!unit) return { ok: false, reason: 'Unidade não encontrada.' };
    if (!isUnitStagesComplete(unitId, state)) {
      return { ok: false, reason: 'Conclua todas as etapas desta unidade primeiro.' };
    }
    if (state.trophies[unit.trophy.id]) {
      return { ok: false, reason: 'Baú já resgatado.' };
    }

    const bonus = unit.trophy.bonusStars || 10;
    state.trophies[unit.trophy.id] = {
      unlockedAt: new Date().toISOString(),
      title: unit.trophy.title,
      icon: unit.trophy.icon,
      bonusStars: bonus,
      unitId
    };

    if (unit.trophy.unlockPet && !state.unlockedPets.includes(unit.trophy.unlockPet)) {
      state.unlockedPets.push(unit.trophy.unlockPet);
    }

    state.starsBalance += bonus;
    state.starsTotalEarned += bonus;
    state.trophiesBalance += 1;
    state.xp += 30;
    recordActivityStreak(state);

    pushHistory(state, {
      type: 'trophy',
      unitId,
      title: `Troféu: ${unit.trophy.title}`,
      detail: unit.trophy.unlockPet
        ? `Baú da Unidade ${unit.number} (+${bonus}⭐, +1🏆 e ${unit.trophy.unlockPet} desbloqueado!)`
        : `Baú da Unidade ${unit.number} (+${bonus}⭐, +1🏆)`,
      starsDelta: bonus,
      xpDelta: 30
    });

    const saved = saveState(state);
    return {
      ok: true,
      trophy: unit.trophy,
      bonusStars: bonus,
      unlockedPet: unit.trophy.unlockPet || null,
      state: saved
    };
  }

  function buyItem(itemId) {
    const { SHOP_ITEMS } = getCurriculum();
    const item = SHOP_ITEMS.find(entry => entry.id === itemId);
    if (!item) return { ok: false, reason: 'Item não encontrado.' };

    const state = getState();
    if (state.ownedItems.includes(item.id)) {
      return { ok: false, reason: 'Você já possui este item!' };
    }
    if (state.starsBalance < item.costStars) {
      return { ok: false, reason: `Faltam ${item.costStars - state.starsBalance} ⭐.` };
    }
    if (state.trophiesBalance < item.costTrophies) {
      return { ok: false, reason: `Faltam ${item.costTrophies - state.trophiesBalance} 🏆.` };
    }

    state.starsBalance -= item.costStars;
    state.trophiesBalance -= item.costTrophies;
    state.ownedItems.push(item.id);
    if (!state.profile) {
      state.profile = normalizeProfile({ name: 'Explorador', avatarId: 'raposa', colorHex: '#58CC02' });
    }
    state.profile.equipped[item.slot] = item.id;

    const costDesc = item.costTrophies > 0
      ? `-${item.costTrophies}🏆`
      : `-${item.costStars}⭐`;
    pushHistory(state, {
      type: 'shop',
      itemId: item.id,
      title: `Colecionável: ${item.emoji} ${item.name}`,
      detail: `Comprado e equipado no personagem (${costDesc})`,
      starsDelta: -item.costStars
    });

    const saved = saveState(state);
    return { ok: true, item, state: saved };
  }

  function equipItem(slot, itemIdOrNull) {
    const { SHOP_ITEMS } = getCurriculum();
    if (!['hat', 'outfit', 'instrument'].includes(slot)) {
      return { ok: false, reason: 'Slot inválido.' };
    }
    const state = getState();
    if (!state.profile) {
      state.profile = normalizeProfile({ name: 'Explorador', avatarId: 'raposa', colorHex: '#58CC02' });
    }

    if (itemIdOrNull === null) {
      state.profile.equipped[slot] = null;
      return { ok: true, state: saveState(state) };
    }

    const item = SHOP_ITEMS.find(entry => entry.id === itemIdOrNull && entry.slot === slot);
    if (!item || !state.ownedItems.includes(item.id)) {
      return { ok: false, reason: 'Item não desbloqueado.' };
    }

    state.profile.equipped[slot] = item.id;
    return { ok: true, state: saveState(state) };
  }

  function redeemReward(rewardId) {
    const state = getState();
    const reward = state.rewardsCatalog.find(item => item.id === rewardId);
    if (!reward) return { ok: false, reason: 'Recompensa não encontrada.' };
    if (state.starsBalance < reward.cost) {
      return { ok: false, reason: `Faltam ${reward.cost - state.starsBalance} ⭐.` };
    }

    state.starsBalance -= reward.cost;
    pushHistory(state, {
      type: 'redeem',
      rewardId: reward.id,
      title: `Resgate: ${reward.icon} ${reward.title}`,
      detail: `Prêmio entregue pelos responsáveis (-${reward.cost}⭐)`,
      starsDelta: -reward.cost
    });

    const saved = saveState(state);
    return { ok: true, reward, state: saved };
  }

  function addCustomReward({ title, cost, icon = '🎁' }) {
    const cleanTitle = String(title || '').trim();
    const cleanCost = Math.max(1, Math.min(999, Math.round(Number(cost) || 10)));
    if (!cleanTitle) return { ok: false, reason: 'Informe o nome da recompensa.' };

    const state = getState();
    const reward = {
      id: `rew-${Date.now()}`,
      title: cleanTitle,
      cost: cleanCost,
      icon: String(icon || '🎁').trim() || '🎁'
    };
    state.rewardsCatalog.push(reward);
    const saved = saveState(state);
    return { ok: true, reward, state: saved };
  }

  function removeReward(rewardId) {
    const state = getState();
    state.rewardsCatalog = state.rewardsCatalog.filter(item => item.id !== rewardId);
    const saved = saveState(state);
    return { ok: true, state: saved };
  }

  function isFreeModeActive() {
    const state = getState();
    return state.freeModeUnlockedUntil > Date.now();
  }

  function setFreeMode(enabled, minutes = 60) {
    const state = getState();
    state.freeModeUnlockedUntil = enabled ? Date.now() + minutes * 60 * 1000 : 0;
    return saveState(state);
  }

  function exportStateJson() {
    return JSON.stringify(getState(), null, 2);
  }

  function importStateJson(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object' || !parsed.stages) {
      throw new Error('Arquivo de progresso inválido.');
    }
    return saveState(parsed);
  }

  function resetAllProgress() {
    const fresh = createDefaultState();
    activeAdapter.write(fresh);
    return fresh;
  }

  function registerStorageAdapter(adapter) {
    if (!adapter || typeof adapter.read !== 'function' || typeof adapter.write !== 'function') {
      throw new Error('Adaptador inválido: precisa implementar read() e write(state).');
    }
    activeAdapter = adapter;
  }

  function resolveAvatarVisual(avatarId, depthPrefix = '') {
    const { AVATARS, PET_UNLOCK_ORDER } = getCurriculum();
    const emojiAvatar = AVATARS.find(a => a.id === avatarId);
    if (emojiAvatar) {
      return { kind: 'emoji', emoji: emojiAvatar.emoji, label: emojiAvatar.label };
    }
    const petAvatar = PET_UNLOCK_ORDER.find(p => p.id === avatarId || p.name === avatarId);
    if (petAvatar) {
      return { kind: 'image', src: `${depthPrefix}${petAvatar.image}`, label: petAvatar.name };
    }
    return { kind: 'emoji', emoji: '🦊', label: 'Raposa' };
  }

  function renderCharacterHtml(profile, sizePx = 56, depthPrefix = '') {
    const { SHOP_ITEMS } = getCurriculum();
    const safeProfile = profile || normalizeProfile({ name: 'Explorador', avatarId: 'raposa', colorHex: '#58CC02' });
    const visual = resolveAvatarVisual(safeProfile.avatarId, depthPrefix);
    const hatItem = SHOP_ITEMS.find(i => i.id === safeProfile.equipped?.hat);
    const outfitItem = SHOP_ITEMS.find(i => i.id === safeProfile.equipped?.outfit);
    const instrItem = SHOP_ITEMS.find(i => i.id === safeProfile.equipped?.instrument);

    const fontPx = Math.round(sizePx * 0.56);
    const badgePx = Math.max(22, Math.round(sizePx * 0.38));
    const hatPx = Math.max(20, Math.round(sizePx * 0.42));

    const centerContent = visual.kind === 'image'
      ? `<img src="${escapeHtml(visual.src)}" alt="${escapeHtml(visual.label)}" style="width:78%;height:78%;object-fit:contain;pointer-events:none;">`
      : `<span aria-hidden="true">${escapeHtml(visual.emoji)}</span>`;

    return `
      <div class="khan-char-view" style="--char-size:${sizePx}px;--char-font:${fontPx}px;--char-badge:${badgePx}px;--char-hat:${hatPx}px;--char-bg:${escapeHtml(safeProfile.colorHex || '#58CC02')};" aria-label="Personagem ${escapeHtml(safeProfile.name)}">
        <div class="khan-char-circle">${centerContent}</div>
        ${hatItem ? `<span class="khan-char-hat" title="${escapeHtml(hatItem.name)}">${escapeHtml(hatItem.emoji)}</span>` : ''}
        ${outfitItem ? `<span class="khan-char-badge is-left" title="${escapeHtml(outfitItem.name)}">${escapeHtml(outfitItem.emoji)}</span>` : ''}
        ${instrItem ? `<span class="khan-char-badge is-right" title="${escapeHtml(instrItem.name)}">${escapeHtml(instrItem.emoji)}</span>` : ''}
      </div>
    `;
  }

  function getTrailContext() {
    const params = new URLSearchParams(window.location.search);
    const stageId = params.get('stage');
    const { STAGE_BY_ID } = getCurriculum();
    const stage = stageId ? STAGE_BY_ID[stageId] || null : null;
    return {
      isTrail: Boolean(stageId && stage),
      stageId: stage ? stage.id : null,
      stage,
      diff: params.get('diff'),
      mode: params.get('mode'),
      rounds: params.get('rounds') ? Number(params.get('rounds')) : null,
      goal: params.get('goal') ? Number(params.get('goal')) : null,
      guided: params.get('guided') === '1',
      from: params.get('from') || ''
    };
  }

  function injectTrailStyles() {
    if (document.getElementById('khanTrailInjectedStyles')) return;
    const style = document.createElement('style');
    style.id = 'khanTrailInjectedStyles';
    style.textContent = `
      .khan-char-view {
        position: relative;
        width: var(--char-size);
        height: var(--char-size);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .khan-char-circle {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: var(--char-bg);
        border: 3px solid #ffffff;
        box-shadow: 0 5px 14px rgba(0,0,0,0.18);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--char-font);
        line-height: 1;
        overflow: hidden;
      }
      .khan-char-hat {
        position: absolute;
        top: calc(var(--char-hat) * -0.45);
        left: 50%;
        transform: translateX(-50%);
        font-size: var(--char-hat);
        line-height: 1;
        filter: drop-shadow(0 2px 4px rgba(0,0,0,0.22));
        pointer-events: none;
      }
      .khan-char-badge {
        position: absolute;
        bottom: -4px;
        width: var(--char-badge);
        height: var(--char-badge);
        border-radius: 50%;
        background: #ffffff;
        border: 2px solid #e2e8f0;
        box-shadow: 0 3px 8px rgba(0,0,0,0.16);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: calc(var(--char-badge) * 0.62);
        line-height: 1;
        pointer-events: none;
      }
      .khan-char-badge.is-left { left: -4px; }
      .khan-char-badge.is-right { right: -4px; }
      .trail-topbar-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(255, 215, 64, 0.22);
        border: 2px solid rgba(255, 215, 64, 0.75);
        color: #ffffff;
        font-weight: 900;
        font-size: 0.85rem;
        white-space: nowrap;
      }
      .page-lettercase .trail-topbar-pill {
        background: #fef3c7;
        border-color: #f59e0b;
        color: #92400e;
      }
      .trail-win-summary {
        margin-top: 16px;
        padding: 16px;
        border-radius: 18px;
        background: linear-gradient(135deg, #f0f9ff 0%, #fefce8 100%);
        border: 2px solid #bae6fd;
        color: #1e3a8a;
        text-align: center;
      }
      .trail-win-char {
        display: flex;
        justify-content: center;
        margin: 6px 0 12px;
      }
      .trail-win-badges {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        margin-bottom: 12px;
      }
      .trail-win-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 12px;
        border-radius: 999px;
        background: #ffffff;
        border: 2px solid #e2e8f0;
        font-weight: 900;
        font-size: 0.88rem;
      }
      .trail-win-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px;
      }
      .trail-btn-primary,
      .trail-btn-secondary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 12px 20px;
        border-radius: 16px;
        font-family: inherit;
        font-weight: 900;
        font-size: 1rem;
        text-decoration: none;
        cursor: pointer;
        border: none;
        transition: transform 0.15s ease;
      }
      .trail-btn-primary {
        background: linear-gradient(180deg, #58cc02 0%, #46a302 100%);
        color: #ffffff;
        box-shadow: 0 4px 0 #357c01;
      }
      .trail-btn-secondary {
        background: #e0f2fe;
        color: #1a4fa0;
        box-shadow: 0 4px 0 #bae6fd;
      }
      .trail-btn-primary:active,
      .trail-btn-secondary:active {
        transform: translateY(2px);
      }
    `;
    document.head.appendChild(style);
  }

  function setupTrailTopbar({ backSelector = '.back-link', depthPrefix = '../' } = {}) {
    const ctx = getTrailContext();
    injectTrailStyles();
    if (!ctx.isTrail) return ctx;

    const backLink = document.querySelector(backSelector);
    if (backLink) {
      backLink.setAttribute('href', getCurriculum().buildHomeHref(depthPrefix));
      backLink.innerHTML = '⬅️ <span>Trilha</span>';
      backLink.setAttribute('aria-label', 'Voltar para a trilha');
      const pill = document.createElement('span');
      pill.className = 'trail-topbar-pill';
      pill.textContent = `🗺️ ${ctx.stage.title} · ${ctx.stage.difficultyLabel}`;
      backLink.insertAdjacentElement('afterend', pill);
    }
    return ctx;
  }

  function renderTrailWinExtension({
    container,
    stageId,
    starsEarned,
    accuracy,
    detail,
    difficulty,
    depthPrefix = '../',
    onReplay = null
  }) {
    if (!container || !stageId) return null;
    injectTrailStyles();

    const result = completeStage({ stageId, starsEarned, accuracy, detail, difficulty });
    const existing = container.querySelector('.trail-win-summary');
    if (existing) existing.remove();

    const box = document.createElement('div');
    box.className = 'trail-win-summary';

    const starsText = '⭐'.repeat(result.starsEarned);
    const addedText = result.starsAdded > 0 ? `+${result.starsAdded} ⭐` : 'Prática concluída!';
    const xpText = result.xpAdded > 0 ? `+${result.xpAdded} XP` : 'XP máx';
    const lvlInfo = getLevelInfo(result.state.xp);

    let nextHtml = '';
    if (result.nextAction.kind === 'stage') {
      const nextHref = getCurriculum().buildStageHref(result.nextAction.stage.id, depthPrefix);
      nextHtml = `<a class="trail-btn-primary" href="${nextHref}">Próxima Etapa: ${escapeHtml(result.nextAction.stage.title)} ➡️</a>`;
    } else if (result.nextAction.kind === 'chest') {
      nextHtml = `<a class="trail-btn-primary" href="${getCurriculum().buildHomeHref(depthPrefix)}#unit-${result.nextAction.unit.number}">🎁 Abrir Baú da Unidade ${result.nextAction.unit.number}!</a>`;
    } else {
      nextHtml = `<a class="trail-btn-primary" href="${getCurriculum().buildHomeHref(depthPrefix)}">🏆 Ver Jornada Completa</a>`;
    }

    box.innerHTML = `
      ${result.state.profile ? `<div class="trail-win-char">${renderCharacterHtml(result.state.profile, 76, depthPrefix)}</div>` : ''}
      <div class="trail-win-badges">
        <span class="trail-win-badge">${starsText} (${addedText})</span>
        <span class="trail-win-badge">⚡ ${xpText} · Nível ${lvlInfo.level}</span>
        <span class="trail-win-badge">🔥 ${result.streak} ${result.streak === 1 ? 'dia' : 'dias'}</span>
        <span class="trail-win-badge">💰 Saldo: ${result.state.starsBalance} ⭐</span>
      </div>
      <div class="trail-win-actions">
        ${nextHtml}
        <a class="trail-btn-secondary" href="${getCurriculum().buildHomeHref(depthPrefix)}">🗺️ Voltar à Trilha</a>
        ${onReplay ? '<button type="button" class="trail-btn-secondary" data-trail-replay>🔄 Jogar de Novo</button>' : ''}
      </div>
    `;

    if (onReplay) {
      box.querySelector('[data-trail-replay]')?.addEventListener('click', onReplay);
    }

    container.appendChild(box);
    return result;
  }

  window.KhanProgressStore = {
    STORAGE_KEY,
    DEFAULT_REWARDS,
    getState,
    saveState,
    getLevelInfo,
    saveProfile,
    isStageUnlocked,
    isUnitStagesComplete,
    isUnitChestReady,
    getActiveTarget,
    completeStage,
    claimUnitChest,
    buyItem,
    equipItem,
    redeemReward,
    addCustomReward,
    removeReward,
    isFreeModeActive,
    setFreeMode,
    exportStateJson,
    importStateJson,
    resetAllProgress,
    registerStorageAdapter,
    resolveAvatarVisual,
    renderCharacterHtml,
    getTrailContext,
    injectTrailStyles,
    setupTrailTopbar,
    renderTrailWinExtension
  };
})();
