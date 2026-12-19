(() => {
  const curriculum = window.KHANLIKE_CURRICULUM;
  const store = window.KhanProgressStore;
  if (!curriculum || !store) return;

  const CURVE_PATTERN = [0, 1, 2, 1, 0, -1, -2, -1];
  let activeTab = 'trail';
  let activeLibraryCategory = null;
  let isEditingCreator = false;
  let draftAnimal = 'raposa';
  let parentUnlocked = false;
  let gateChallenge = { a: 7, b: 8, answer: 15 };
  let toastTimer = null;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[ch]);
  }

  function showToast(msg) {
    const el = document.getElementById('toastBanner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function newGateChallenge() {
    const a = Math.floor(Math.random() * 8) + 6;
    const b = Math.floor(Math.random() * 8) + 5;
    gateChallenge = { a, b, answer: a + b };
    const promptEl = document.getElementById('parentGateQuestion');
    const inputEl = document.getElementById('parentGateInput');
    if (promptEl) promptEl.textContent = `Quanto é ${a} + ${b}?`;
    if (inputEl) inputEl.value = '';
  }

  function renderHud(state) {
    const profile = state.profile;
    document.getElementById('hudAvatarMount').innerHTML = store.renderCharacterHtml(profile, 42, '');
    document.getElementById('hudPlayerName').textContent = profile ? profile.name : 'KhanLike';
    document.getElementById('hudPlayerMeta').textContent = `⭐ ${state.starsTotal} estrelas conquistadas`;
    document.getElementById('hudStars').textContent = String(state.starsTotal);
    document.getElementById('hudCoins').textContent = String(state.coinsBalance);
    document.getElementById('hudTrophies').textContent = `${Object.keys(state.trophies).length}/${curriculum.UNITS.length}`;
  }

  function updateCreatorPreview(state = store.getState()) {
    const nameInput = document.getElementById('creatorNameInput');
    const previewMount = document.getElementById('creatorPreviewAvatar');
    if (!nameInput || !previewMount) return;
    const current = state.profile?.character || {};
    const previewProfile = {
      name: nameInput.value.trim() || 'Explorador',
      character: {
        animal: draftAnimal,
        outfit: current.outfit || 'camiseta-padrao',
        hat: current.hat || null,
        accessory: current.accessory || null,
        background: current.background || 'fundo-padrao'
      }
    };
    previewMount.innerHTML = store.renderCharacterHtml(previewProfile, 168, '');
  }

  function renderCreator(state) {
    const creatorView = document.getElementById('characterCreatorView');
    const bottomNav = document.getElementById('bottomNav');
    const mustCreate = !state.profile;
    const showCreator = mustCreate || isEditingCreator;

    creatorView.hidden = !showCreator;
    bottomNav.hidden = showCreator;
    document.getElementById('tabTrail').hidden = showCreator || activeTab !== 'trail';
    document.getElementById('tabLibrary').hidden = showCreator || activeTab !== 'library';
    document.getElementById('tabShop').hidden = showCreator || activeTab !== 'shop';
    document.getElementById('tabProfile').hidden = showCreator || activeTab !== 'profile';

    if (!showCreator) return;

    const cancelBtn = document.getElementById('cancelCreatorBtn');
    const headingEl = document.getElementById('creatorHeading');
    const kickerEl = document.getElementById('creatorKicker');
    const saveBtn = document.getElementById('saveCreatorBtn');
    const nameInput = document.getElementById('creatorNameInput');

    if (mustCreate) {
      kickerEl.textContent = 'Bem-vindo ao KhanLike!';
      headingEl.textContent = 'Crie seu Amiguinho da Aventura';
      saveBtn.textContent = '🚀 Começar a Aventura!';
      cancelBtn.hidden = true;
    } else {
      kickerEl.textContent = 'Personalizar Explorador';
      headingEl.textContent = 'Editar Personagem';
      saveBtn.textContent = '💾 Salvar Alterações';
      cancelBtn.hidden = false;
    }

    if (!nameInput.dataset.touched) {
      nameInput.value = state.profile?.name || '';
      draftAnimal = state.profile?.character?.animal || 'raposa';
    }

    updateCreatorPreview(state);

    const animalGrid = document.getElementById('creatorAvatarGrid');
    animalGrid.innerHTML = '';
    (window.KhanCharacterArt?.ANIMALS || curriculum.AVATARS).forEach(animal => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-choice-btn${draftAnimal === animal.id ? ' is-selected' : ''}`;
      btn.setAttribute('aria-pressed', String(draftAnimal === animal.id));
      btn.setAttribute('aria-label', `Escolher ${animal.label}`);
      btn.innerHTML = `
        <span class="choice-character">${store.renderCharacterHtml({ name: animal.label, character: { animal: animal.id, outfit: 'camiseta-padrao', hat: null, accessory: null, background: 'fundo-padrao' } }, 64, '')}</span>
        <span>${escapeHtml(animal.label)}</span>`;
      btn.addEventListener('click', () => {
        draftAnimal = animal.id;
        nameInput.dataset.touched = '1';
        renderCreator(store.getState());
      });
      animalGrid.appendChild(btn);
    });
  }

  function renderContinueBanner(state) {
    const target = store.getActiveTarget(state);
    const kickerEl = document.getElementById('continueKicker');
    const titleEl = document.getElementById('continueTitle');
    const subEl = document.getElementById('continueSub');
    const btnEl = document.getElementById('continueBtn');
    const avatarMount = document.getElementById('continueAvatarMount');
    if (avatarMount) avatarMount.innerHTML = store.renderCharacterHtml(state.profile, 66, '');

    const totalStages = curriculum.ALL_STAGES.length;
    const completedCount = Object.values(state.stages).filter(s => s.completed).length;
    const pct = totalStages ? Math.round((completedCount / totalStages) * 100) : 0;
    const fillEl = document.getElementById('journeyProgressFill');
    const lblEl = document.getElementById('journeyProgressLabel');
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (lblEl) lblEl.textContent = `${completedCount} / ${totalStages} etapas (${pct}%)`;

    if (target.kind === 'stage') {
      kickerEl.textContent = `Unidade ${target.unit.number} · Próxima Etapa`;
      titleEl.textContent = `${target.stage.displayIcon || target.stage.icon || '🎯'} ${target.stage.title}`;
      subEl.textContent = `${target.stage.subtitle} · Ganhe estrelas e até 10 🪙`;
      btnEl.textContent = '▶ Continuar Jornada';
      btnEl.setAttribute('href', curriculum.buildStageHref(target.stage.id, ''));
      btnEl.onclick = null;
    } else if (target.kind === 'chest') {
      kickerEl.textContent = `Unidade ${target.unit.number} concluída!`;
      titleEl.textContent = `🎁 Baú: ${target.trophy.title}`;
      subEl.textContent = `Ganhe +${target.trophy.bonusCoins} 🪙 e a medalha 🏆!`;
      btnEl.textContent = '🎁 Abrir Baú';
      btnEl.setAttribute('href', `#unit-${target.unit.number}`);
      btnEl.onclick = event => {
        event.preventDefault();
        openUnitChest(target.unit.id);
      };
    } else {
      kickerEl.textContent = 'Jornada Concluída!';
      titleEl.textContent = '👑 Todas as unidades completas!';
      subEl.textContent = 'Repita etapas para ganhar mais estrelas e completar sua coleção.';
      btnEl.textContent = '🎁 Ver Recompensas';
      btnEl.setAttribute('href', '#');
      btnEl.onclick = event => {
        event.preventDefault();
        switchTab('shop');
      };
    }
  }

  function renderTrail(state) {
    const container = document.getElementById('trailContainer');
    const activeTarget = store.getActiveTarget(state);
    container.innerHTML = '';

    curriculum.UNITS.forEach(unit => {
      const completedInUnit = unit.stages.filter(st => state.stages[st.id]?.completed).length;
      const unitSection = document.createElement('section');
      unitSection.className = 'unit-block';
      unitSection.id = `unit-${unit.number}`;

      unitSection.innerHTML = `
        <header class="unit-header theme-${unit.theme}">
          <div>
            <h2>${escapeHtml(unit.title)}</h2>
            <p>${escapeHtml(unit.subtitle)}</p>
            ${unit.sourceGame ? `<div class="unit-source-credit">Baseado em: ${escapeHtml(unit.sourceGame)}</div>` : ''}
          </div>
          <span class="unit-progress-pill">${completedInUnit} / ${unit.stages.length} etapas</span>
        </header>
        <div class="unit-path"></div>
      `;

      const pathEl = unitSection.querySelector('.unit-path');

      unit.stages.forEach((stage, idx) => {
        const record = state.stages[stage.id];
        const isCompleted = Boolean(record?.completed);
        const isUnlocked = store.isStageUnlocked(stage.id, state);
        const isCurrent = activeTarget.kind === 'stage' && activeTarget.stage.id === stage.id;
        const curveOffset = CURVE_PATTERN[idx % CURVE_PATTERN.length];

        const wrap = document.createElement('div');
        wrap.className = `path-node-wrap offset-${curveOffset}`;

        if (isCurrent) {
          const callout = document.createElement('div');
          callout.className = 'node-callout';
          callout.textContent = stage.isReview ? 'REVISÃO!' : 'COMEÇAR!';
          wrap.appendChild(callout);
        }

        const btn = document.createElement(isUnlocked ? 'a' : 'button');
        btn.className = `stage-node theme-${unit.theme}`;
        if (isCompleted) btn.classList.add('is-completed');
        else if (isCurrent) btn.classList.add('is-current');
        else if (!isUnlocked) btn.classList.add('is-locked');

        if (isUnlocked) {
          btn.href = curriculum.buildStageHref(stage.id, '');
          btn.setAttribute('aria-label', `${stage.title} — ${stage.subtitle}`);
          btn.textContent = isCompleted ? '✓' : (stage.displayIcon || stage.icon || '★');
        } else {
          btn.type = 'button';
          btn.setAttribute('aria-label', `${stage.title} (Bloqueada)`);
          btn.textContent = '🔒';
          btn.addEventListener('click', () => {
            btn.classList.remove('shake');
            void btn.offsetWidth;
            btn.classList.add('shake');
            showToast('Complete a etapa anterior para desbloquear!');
          });
        }

        const meta = document.createElement('div');
        meta.className = 'node-meta';
        const starsHtml = isCompleted
          ? `<div class="node-stars">${'⭐'.repeat(record.bestStars || 1)}</div>`
          : '';
        meta.innerHTML = `
          <div class="node-title">${escapeHtml(stage.title)}</div>
          <div class="node-sub">${escapeHtml(stage.subtitle)}</div>
          ${starsHtml}
        `;

        wrap.append(btn, meta);
        pathEl.appendChild(wrap);
      });

      const chestReady = store.isUnitChestReady(unit.id, state);
      const chestClaimed = Boolean(state.trophies[unit.trophy.id]);
      const chestWrap = document.createElement('div');
      chestWrap.className = 'path-node-wrap offset-0';

      if (chestReady) {
        const callout = document.createElement('div');
        callout.className = 'node-callout';
        callout.textContent = 'ABRIR BAÚ!';
        chestWrap.appendChild(callout);
      }

      const chestBtn = document.createElement('button');
      chestBtn.type = 'button';
      chestBtn.className = 'chest-node';
      if (chestClaimed) {
        chestBtn.classList.add('is-claimed');
        chestBtn.textContent = unit.trophy.icon;
      } else if (chestReady) {
        chestBtn.classList.add('is-ready');
        chestBtn.textContent = '🎁';
      } else {
        chestBtn.classList.add('is-locked');
        chestBtn.textContent = '🔒';
      }

      chestBtn.addEventListener('click', () => {
        if (chestClaimed) {
          showToast(`Troféu "${unit.trophy.title}" já conquistado!`);
        } else if (chestReady) {
          openUnitChest(unit.id);
        } else {
          showToast(`Conclua todas as etapas da Unidade ${unit.number} para abrir o baú!`);
        }
      });

      const chestMeta = document.createElement('div');
      chestMeta.className = 'node-meta';
      chestMeta.innerHTML = `
        <div class="node-title">${escapeHtml(unit.trophy.title)}</div>
        <div class="node-sub">+${unit.trophy.bonusCoins} 🪙 · medalha 🏆</div>
      `;

      chestWrap.append(chestBtn, chestMeta);
      pathEl.appendChild(chestWrap);
      container.appendChild(unitSection);
    });
  }

  function speakLibraryPrompt(text) {
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.95;
      window.speechSynthesis?.cancel();
      window.speechSynthesis?.speak(utterance);
    } catch (err) { /* narração é opcional */ }
  }

  function libraryCardHtml(stage, state, category) {
    const isFavorite = state.library.favorites.includes(stage.id);
    const record = state.library.activities[stage.id];
    const trailRecord = state.stages[stage.id];
    const thumb = stage.type === 'letter'
      ? `<img class="library-card-img" src="assets/Icons/webp/letra-${stage.displayIcon.toLowerCase()}.webp" alt="" loading="lazy">`
      : `<span aria-hidden="true">${escapeHtml(stage.icon || '🎲')}</span>`;
    const badges = [
      `<span class="chip">${escapeHtml(stage.difficultyLabel)}</span>`,
      trailRecord?.completed ? `<span class="chip chip-stars">${'⭐'.repeat(trailRecord.bestStars || 1)}</span>` : '',
      record?.plays ? `<span class="chip">▶ ${record.plays}x</span>` : ''
    ].join('');
    return `
      <div class="library-card-wrap">
        <a class="library-card theme-${category.theme}" href="${curriculum.buildLibraryHref(stage.id, '')}" aria-label="Brincar: ${escapeHtml(stage.title)}">
          <div class="library-card-thumb">${thumb}</div>
          <div class="library-card-body">
            <div class="card-title">${escapeHtml(stage.title)}</div>
            <div class="library-card-sub">${escapeHtml(stage.subtitle.replace(/\s*⭐/g, ''))}</div>
            <div class="library-card-badges">${badges}</div>
          </div>
        </a>
        <button type="button" class="library-fav-btn${isFavorite ? ' is-favorite' : ''}" data-library-fav="${escapeHtml(stage.id)}"
          aria-pressed="${isFavorite}" aria-label="${isFavorite ? 'Tirar dos favoritos' : 'Marcar como favorito'}: ${escapeHtml(stage.title)}">${isFavorite ? '❤️' : '🤍'}</button>
      </div>
    `;
  }

  function renderLibrary(state) {
    const shelvesMount = document.getElementById('libraryShelvesMount');
    const categoryMount = document.getElementById('libraryCategoryMount');
    const favoritesMount = document.getElementById('libraryFavoritesMount');
    if (!shelvesMount || !categoryMount) return;

    const categoryById = Object.fromEntries(curriculum.LIBRARY_CATEGORIES.map(c => [c.id, c]));

    // Favoritos + última brincadeira
    const favoriteStages = state.library.favorites
      .map(id => curriculum.STAGE_BY_ID[id])
      .filter(stage => stage?.category);
    const lastStage = state.library.lastPlayed
      .map(entry => curriculum.STAGE_BY_ID[entry.activityId])
      .find(stage => stage?.category);
    if (favoritesMount) {
      const favHtml = favoriteStages.length ? `
        <h3 class="shop-category-title">❤️ Favoritos</h3>
        <div class="library-grid">${favoriteStages.map(st => libraryCardHtml(st, state, categoryById[st.category])).join('')}</div>` : '';
      const lastHtml = lastStage && !favoriteStages.includes(lastStage) ? `
        <h3 class="shop-category-title">🕐 Última brincadeira</h3>
        <div class="library-grid">${libraryCardHtml(lastStage, state, categoryById[lastStage.category])}</div>` : '';
      favoritesMount.innerHTML = favHtml + lastHtml;
    }

    if (activeLibraryCategory && categoryById[activeLibraryCategory]) {
      const category = categoryById[activeLibraryCategory];
      const stages = curriculum.LIBRARY_STAGES.filter(stage => stage.category === category.id);
      shelvesMount.hidden = true;
      categoryMount.hidden = false;
      categoryMount.innerHTML = `
        <div class="library-category-head theme-${category.theme}">
          <button type="button" class="btn-small btn-blue library-back-btn" id="libraryBackBtn">⬅️ Biblioteca</button>
          <h3>${category.icon} ${escapeHtml(category.title)}</h3>
          <span class="chip">${stages.length} atividades</span>
        </div>
        <div class="library-grid">${stages.map(st => libraryCardHtml(st, state, category)).join('')}</div>
      `;
      document.getElementById('libraryBackBtn')?.addEventListener('click', () => openLibraryCategory(null));
    } else {
      categoryMount.hidden = true;
      categoryMount.innerHTML = '';
      shelvesMount.hidden = false;
      shelvesMount.innerHTML = `
        <div class="library-shelves">
          ${curriculum.LIBRARY_CATEGORIES.map(category => {
            const count = curriculum.LIBRARY_STAGES.filter(stage => stage.category === category.id).length;
            return `
              <button type="button" class="library-shelf theme-${category.theme}" data-library-category="${category.id}"
                aria-label="Abrir ${escapeHtml(category.title)}: ${count} atividades">
                <span class="library-shelf-icon" aria-hidden="true">${category.icon}</span>
                <span class="library-shelf-title">${escapeHtml(category.title)}</span>
                <span class="library-shelf-sub">${escapeHtml(category.subtitle)}</span>
                <span class="chip">${count} atividades</span>
              </button>`;
          }).join('')}
        </div>
      `;
      shelvesMount.querySelectorAll('[data-library-category]').forEach(btn => {
        btn.addEventListener('click', () => openLibraryCategory(btn.dataset.libraryCategory));
      });
    }

    document.querySelectorAll('[data-library-fav]').forEach(btn => {
      btn.addEventListener('click', () => {
        store.toggleLibraryFavorite(btn.dataset.libraryFav);
        refreshAll();
      });
    });
  }

  function openLibraryCategory(categoryId) {
    activeLibraryCategory = categoryId;
    activeTab = 'library';
    syncBottomNavTabs();
    const hash = categoryId ? `#biblioteca/${categoryId}` : '#biblioteca';
    history.replaceState(null, '', hash);
    refreshAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderTurmaRewards(state) {
    const mount = document.getElementById('shopTurmaMount');
    if (!mount) return;
    const unlocked = new Set(state.unlockedPets || ['Rubble']);
    mount.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
        <h3 class="shop-category-title" style="margin:0;">🐾 Turma Animada · desbloqueie com ⭐</h3>
        <a href="games/turma.html" class="btn-small btn-blue" style="text-decoration:none;">Brincar com a Turma ➡️</a>
      </div>
      <div class="pets-showcase-grid">
        ${curriculum.PET_UNLOCK_ORDER.map(pet => {
          const isUnlocked = unlocked.has(pet.name);
          return `
            <div class="pet-showcase-card ${isUnlocked ? '' : 'locked'}">
              <img src="${escapeHtml(pet.image)}" alt="${escapeHtml(pet.name)}">
              <div style="font-weight:900;font-size:0.88rem;">${isUnlocked ? escapeHtml(pet.name) : `🔒 ${escapeHtml(pet.name)}`}</div>
              <div style="font-size:0.72rem;font-weight:700;color:#64748b;">${isUnlocked ? escapeHtml(pet.role) : `${pet.starsRequired} ⭐ para desbloquear`}</div>
            </div>`;
        }).join('')}
      </div>
    `;
  }

  function renderShop(state) {
    document.getElementById('shopAvatarMount').innerHTML = store.renderCharacterHtml(state.profile, 92, '');
    document.getElementById('shopStarsTotal').textContent = String(state.starsTotal);
    document.getElementById('shopCoinsBalance').textContent = String(state.coinsBalance);
    document.getElementById('shopTrophiesCount').textContent = `${Object.keys(state.trophies).length}/${curriculum.UNITS.length}`;
    renderTurmaRewards(state);

    const mount = document.getElementById('shopCategoriesMount');
    mount.innerHTML = '';

    const categories = [
      { slot: 'outfit', title: '👕 Camisas e Roupas' },
      { slot: 'hat', title: '🧢 Chapéus' },
      { slot: 'accessory', title: '🎸 Acessórios e Instrumentos' },
      { slot: 'background', title: '🌈 Fundos Especiais' }
    ];

    const ownedSet = new Set(state.ownedItems || []);
    const equipped = state.profile?.character || {};

    categories.forEach(cat => {
      const items = curriculum.SHOP_ITEMS.filter(i => i.slot === cat.slot);
      const sec = document.createElement('div');
      sec.innerHTML = `<h3 class="shop-category-title">${cat.title}</h3><div class="shop-grid"></div>`;
      const grid = sec.querySelector('.shop-grid');

      items.forEach(item => {
        const isOwned = ownedSet.has(item.id);
        const isEquipped = equipped[item.slot] === item.id;
        const trophyCount = Object.keys(state.trophies).length;
        const canAfford = state.coinsBalance >= item.costCoins && trophyCount >= (item.requiredTrophies || 0);
        const costText = item.requiredTrophies > 0 ? `${item.costCoins} 🪙 · ${item.requiredTrophies} 🏆` : `${item.costCoins} 🪙`;

        const card = document.createElement('div');
        card.className = `shop-item-card${isEquipped ? ' is-equipped' : ''}`;

        let btnHtml = '';
        if (isEquipped) {
          btnHtml = `<button type="button" class="btn-small btn-gold" data-unequip="${escapeHtml(item.slot)}">✓ Equipado (Tirar)</button>`;
        } else if (isOwned) {
          btnHtml = `<button type="button" class="btn-small btn-blue" data-equip="${escapeHtml(item.id)}" data-slot="${escapeHtml(item.slot)}">Equipar</button>`;
        } else {
          btnHtml = `<button type="button" class="btn-small btn-green" data-buy="${escapeHtml(item.id)}" ${canAfford ? '' : 'disabled'}>Trocar · ${costText}</button>`;
        }

        card.innerHTML = `
          <div class="shop-item-head">
            <div class="shop-item-preview" aria-hidden="true">${store.renderCharacterPreviewHtml(state.profile, item.slot, item.id, 76)}</div>
            <div>
              <div class="shop-item-name">${escapeHtml(item.emoji)} ${escapeHtml(item.name)}</div>
              <div class="shop-item-desc">${escapeHtml(item.desc)}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:0.8rem;font-weight:900;color:#475569;">${isOwned ? 'No guarda-roupa' : `Troca: ${costText}`}</span>
            ${btnHtml}
          </div>
        `;
        grid.appendChild(card);
      });

      mount.appendChild(sec);
    });

    mount.querySelectorAll('[data-buy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = store.buyItem(btn.dataset.buy);
        if (!res.ok) return showToast(res.reason);
        refreshAll();
        showBuyCelebration(res);
      });
    });

    mount.querySelectorAll('[data-equip]').forEach(btn => {
      btn.addEventListener('click', () => {
        store.equipItem(btn.dataset.slot, btn.dataset.equip);
        showToast('Item equipado no personagem!');
        refreshAll();
      });
    });

    mount.querySelectorAll('[data-unequip]').forEach(btn => {
      btn.addEventListener('click', () => {
        store.equipItem(btn.dataset.unequip, null);
        showToast('Item guardado no guarda-roupa.');
        refreshAll();
      });
    });

    const realRewardsMount = document.getElementById('shopRealRewardsMount');
    if (realRewardsMount) {
      const rewardsHtml = state.rewardsCatalog.length === 0
        ? '<p style="font-weight:700;color:#64748b;">Nenhum prêmio real cadastrado.</p>'
        : state.rewardsCatalog.map(reward => {
            const pct = Math.min(100, Math.round((state.coinsBalance / reward.cost) * 100));
            const canAfford = state.coinsBalance >= reward.cost;
            return `
              <div class="reward-row">
                <div class="reward-info">
                  <div style="font-weight:900;">${escapeHtml(reward.icon)} ${escapeHtml(reward.title)}</div>
                  <div style="font-size:0.8rem;font-weight:800;color:#475569;">Meta: ${reward.cost} 🪙 (${Math.min(state.coinsBalance, reward.cost)}/${reward.cost})</div>
                  <div class="reward-bar-track"><div class="reward-bar-fill" style="width:${pct}%"></div></div>
                </div>
                <span style="font-size:0.82rem;font-weight:900;color:${canAfford ? '#15803d' : '#64748b'};">${canAfford ? '✅ Pronto p/ resgate!' : `Faltam ${reward.cost - state.coinsBalance}🪙`}</span>
              </div>
            `;
          }).join('');

      realRewardsMount.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <h3 class="shop-category-title" style="margin:0;">🎁 Prêmios Reais (Com os Pais)</h3>
          <button type="button" id="openParentsFromRewardsBtn" class="btn-small btn-gold">🔓 Resgatar / Gerenciar com os Pais</button>
        </div>
        <div class="rewards-list">${rewardsHtml}</div>
      `;
      document.getElementById('openParentsFromRewardsBtn')?.addEventListener('click', openRewardsDialog);
    }
  }


  function showBuyCelebration(res) {
    const dialog = document.getElementById('buyDialog');
    const body = document.getElementById('buyDialogBody');
    if (!dialog || !body) {
      showToast(`${res.item.emoji} ${res.item.name} comprado e equipado!`);
      return;
    }
    body.innerHTML = `
      <div style="text-align:center;">
        <div class="buy-celebration-char">${store.renderCharacterHtml(res.state.profile, 190, '')}</div>
        <h3 style="font-size:1.35rem;font-weight:900;margin:8px 0 4px;">🎉 ${escapeHtml(res.item.name)}!</h3>
        <p style="font-weight:700;color:#475569;">Olha só: já está vestido no seu personagem!</p>
        <button type="button" id="closeBuyBtnAction" class="continue-btn" style="margin-top:14px;">Continuar ➡️</button>
      </div>`;
    document.getElementById('closeBuyBtnAction')?.addEventListener('click', () => dialog.close());
    dialog.showModal();
  }

  function renderProfileTab(state) {
    const completedStages = Object.values(state.stages).filter(s => s.completed).length;
    const trophyCount = Object.keys(state.trophies).length;
    const profile = state.profile;

    document.getElementById('profileSummaryMount').innerHTML = `
      <div class="shop-hero">
        <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
          ${store.renderCharacterHtml(profile, 150, '')}
          <div style="min-width:200px;flex:1;">
            <h2 style="font-size:1.5rem;font-weight:900;">${escapeHtml(profile?.name || 'Explorador')}</h2>
            <div style="font-weight:900;color:#2a7fd4;margin-top:2px;">⭐ ${state.starsTotal} estrelas · 🪙 ${state.coinsBalance} moedinhas</div>
            <div style="font-size:0.78rem;font-weight:700;color:#64748b;margin-top:4px;">Estrelas desbloqueiam a Turma Animada; moedinhas trocam por recompensas.</div>
            <button type="button" id="editProfileBtn" class="btn-small btn-blue" style="margin-top:10px;">✏️ Editar Nome ou Animal</button>
          </div>
        </div>
      </div>
      <div class="summary-grid" style="margin-top:14px;">
        <div class="summary-box"><div class="summary-val">${completedStages}/${curriculum.ALL_STAGES.length}</div><div class="summary-lbl">Desafios Feitos</div></div>
        <div class="summary-box"><div class="summary-val">${state.starsTotal} ⭐</div><div class="summary-lbl">Estrelas Conquistadas</div></div>
        <div class="summary-box"><div class="summary-val">${trophyCount}/${curriculum.UNITS.length} 🏆</div><div class="summary-lbl">Troféus</div></div>
        <div class="summary-box"><div class="summary-val">${state.coinsBalance} 🪙</div><div class="summary-lbl">Moedinhas</div></div>
      </div>
    `;

    document.getElementById('editProfileBtn')?.addEventListener('click', () => {
      delete document.getElementById('creatorNameInput').dataset.touched;
      isEditingCreator = true;
      refreshAll();
    });

    const ownedItems = curriculum.SHOP_ITEMS.filter(item => state.ownedItems.includes(item.id));
    const collMount = document.getElementById('profileCollectionMount');
    if (ownedItems.length === 0) {
      collMount.innerHTML = `
        <div class="shop-item-card" style="grid-column:1/-1;align-items:flex-start;">
          <p style="font-weight:800;color:#475569;">Por enquanto só a camiseta padrão. Ganhe moedinhas nos Desafios e troque por camisas, chapéus, acessórios e fundos!</p>
          <button type="button" id="profileGoRewardsBtn" class="btn-small btn-green">🎁 Ir para Recompensas</button>
        </div>
      `;
      document.getElementById('profileGoRewardsBtn')?.addEventListener('click', () => switchTab('shop'));
    } else {
      collMount.innerHTML = '';
      ownedItems.forEach(item => {
        const isEquipped = profile?.character?.[item.slot] === item.id;
        const card = document.createElement('div');
        card.className = `shop-item-card${isEquipped ? ' is-equipped' : ''}`;
        card.innerHTML = `
          <div class="shop-item-head">
            <div class="shop-item-preview" aria-hidden="true">${store.renderCharacterPreviewHtml(state.profile, item.slot, item.id, 76)}</div>
            <div>
              <div class="shop-item-name">${escapeHtml(item.emoji)} ${escapeHtml(item.name)}</div>
              <div class="shop-item-desc">${escapeHtml(item.desc)}</div>
            </div>
          </div>
          <button type="button" class="btn-small ${isEquipped ? 'btn-gold' : 'btn-blue'}">${isEquipped ? '✓ Equipado (Tirar)' : 'Equipar'}</button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          store.equipItem(item.slot, isEquipped ? null : item.id);
          refreshAll();
        });
        collMount.appendChild(card);
      });
    }

    const unlockedPets = new Set(state.unlockedPets || ['Rubble']);
    document.getElementById('profilePetsMount').innerHTML = curriculum.PET_UNLOCK_ORDER.map(pet => {
      const unlocked = unlockedPets.has(pet.name);
      return `
        <div class="pet-showcase-card ${unlocked ? '' : 'locked'}">
          <img src="${escapeHtml(pet.image)}" alt="${escapeHtml(pet.name)}">
          <div style="font-weight:900;font-size:0.88rem;">${unlocked ? escapeHtml(pet.name) : `🔒 ${escapeHtml(pet.name)}`}</div>
          <div style="font-size:0.72rem;font-weight:700;color:#64748b;">${unlocked ? escapeHtml(pet.role) : `${pet.starsRequired} ⭐ para desbloquear`}</div>
        </div>
      `;
    }).join('');
  }


  function syncBottomNavTabs() {
    document.querySelectorAll('.bottom-tab-btn').forEach(btn => {
      const isSelected = btn.dataset.tab === activeTab;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });
  }

  function switchTab(tabName) {
    activeTab = tabName;
    if (tabName !== 'library') activeLibraryCategory = null;
    history.replaceState(null, '', tabName === 'library' ? '#biblioteca' : `#${tabName}`);
    syncBottomNavTabs();
    refreshAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openUnitChest(unitId) {
    const res = store.claimUnitChest(unitId);
    if (!res.ok) {
      showToast(res.reason);
      return;
    }

    const dialog = document.getElementById('chestDialog');
    const body = document.getElementById('chestDialogBody');

    body.innerHTML = `
      <div style="text-align:center;">
        <div style="font-size:3.5rem;">${res.trophy.icon}</div>
        <h3 style="font-size:1.4rem;font-weight:900;margin:6px 0;">${escapeHtml(res.trophy.title)}</h3>
        <p style="font-weight:700;color:#475569;">Você ganhou <strong>+${res.bonusCoins} 🪙</strong> e a medalha <strong>${res.trophy.icon} ${escapeHtml(res.trophy.title)}</strong>!</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:16px;">
          <button type="button" id="chestGoShopBtn" class="continue-btn">🎁 Ver Recompensas</button>
          <button type="button" id="closeChestBtnAction" class="btn-small btn-blue" style="padding:12px 18px;font-size:0.95rem;">Continuar Desafios ➡️</button>
        </div>
      </div>
    `;
    document.getElementById('closeChestBtnAction')?.addEventListener('click', () => dialog.close());
    document.getElementById('chestGoShopBtn')?.addEventListener('click', () => {
      dialog.close();
      switchTab('shop');
    });
    dialog.showModal();
    refreshAll();
  }

  function renderRewardsDialog() {
    const state = store.getState();
    const completedStages = Object.values(state.stages).filter(s => s.completed).length;

    document.getElementById('panelBalance').textContent = `${state.coinsBalance} 🪙`;
    document.getElementById('panelTotalStars').textContent = `${state.starsTotal} ⭐`;
    document.getElementById('panelLibraryPlays').textContent = String(Object.values(state.library.activities).reduce((sum, rec) => sum + (rec.plays || 0), 0));
    document.getElementById('panelProgress').textContent = `${completedStages}/${curriculum.ALL_STAGES.length}`;

    const trophiesEl = document.getElementById('panelTrophies');
    trophiesEl.innerHTML = curriculum.UNITS.map(unit => {
      const unlocked = Boolean(state.trophies[unit.trophy.id]);
      return `
        <div class="trophy-card ${unlocked ? 'unlocked' : 'locked'}">
          <div style="font-size:1.75rem;">${unlocked ? unit.trophy.icon : '🔒'}</div>
          <div style="font-weight:900;font-size:0.84rem;">${escapeHtml(unit.trophy.title)}</div>
          <div style="font-size:0.72rem;font-weight:700;color:#64748b;">Unidade ${unit.number}</div>
        </div>
      `;
    }).join('');

    const rewardsEl = document.getElementById('panelRewardsList');
    rewardsEl.innerHTML = '';
    if (state.rewardsCatalog.length === 0) {
      rewardsEl.innerHTML = '<p style="font-weight:700;color:#64748b;">Nenhuma recompensa cadastrada.</p>';
    } else {
      state.rewardsCatalog.forEach(reward => {
        const pct = Math.min(100, Math.round((state.coinsBalance / reward.cost) * 100));
        const canAfford = state.coinsBalance >= reward.cost;
        const row = document.createElement('div');
        row.className = 'reward-row';
        row.innerHTML = `
          <div class="reward-info">
            <div style="font-weight:900;">${escapeHtml(reward.icon)} ${escapeHtml(reward.title)}</div>
            <div style="font-size:0.8rem;font-weight:800;color:#475569;">Meta: ${reward.cost} 🪙 (${Math.min(state.coinsBalance, reward.cost)}/${reward.cost})</div>
            <div class="reward-bar-track"><div class="reward-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${parentUnlocked ? `
              <button type="button" class="btn-small btn-green" data-redeem="${escapeHtml(reward.id)}" ${canAfford ? '' : 'disabled'}>Resgatar (${reward.cost}🪙)</button>
              <button type="button" class="btn-small btn-red" data-remove-reward="${escapeHtml(reward.id)}" title="Remover prêmio">🗑️</button>
            ` : `<span style="font-size:0.8rem;font-weight:900;color:${canAfford ? '#15803d' : '#64748b'};">${canAfford ? '✅ Pronto!' : `Faltam ${reward.cost - state.coinsBalance}🪙`}</span>`}
          </div>
        `;
        rewardsEl.appendChild(row);
      });
    }

    rewardsEl.querySelectorAll('[data-redeem]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = store.redeemReward(btn.dataset.redeem);
        if (!res.ok) return showToast(res.reason);
        showToast(`Recompensa "${res.reward.title}" resgatada!`);
        refreshAll();
        renderRewardsDialog();
      });
    });

    rewardsEl.querySelectorAll('[data-remove-reward]').forEach(btn => {
      btn.addEventListener('click', () => {
        store.removeReward(btn.dataset.removeReward);
        renderRewardsDialog();
      });
    });

    const historyEl = document.getElementById('panelHistoryList');
    if (state.history.length === 0) {
      historyEl.innerHTML = '<p style="font-weight:700;color:#64748b;">Nenhuma etapa concluída ainda. Comece pela Unidade 1!</p>';
    } else {
      historyEl.innerHTML = state.history.slice(0, 25).map(evt => {
        const delta = evt.coinsDelta ?? evt.starsDelta ?? 0;
        const unit = evt.coinsDelta === undefined ? '⭐' : '🪙';
        const sign = evt.source === 'library' ? '📚' : `${delta > 0 ? '+' : ''}${delta}${unit}`;
        return `
          <div class="history-row">
            <div>
              <strong>${escapeHtml(evt.title)}</strong>
              <div style="font-size:0.76rem;color:#64748b;">${escapeHtml(evt.date)} · ${escapeHtml(evt.detail || '')}</div>
            </div>
            <strong style="color:${delta >= 0 ? '#15803d' : '#b91c1c'};">${sign}</strong>
          </div>
        `;
      }).join('');
    }

    document.getElementById('parentGateBox').hidden = parentUnlocked;
    document.getElementById('parentControlsBox').hidden = !parentUnlocked;
  }

  function openRewardsDialog() {
    parentUnlocked = false;
    newGateChallenge();
    renderRewardsDialog();
    document.getElementById('rewardsDialog').showModal();
  }

  function refreshAll() {
    const state = store.getState();
    renderHud(state);
    renderCreator(state);
    renderContinueBanner(state);
    renderTrail(state);
    renderLibrary(state);
    renderShop(state);
    renderProfileTab(state);
  }

  function renderBackgroundStars() {
    const bg = document.getElementById('starsBg');
    if (!bg || bg.childElementCount > 0) return;
    const emojis = ['⭐', '✨', '💫', '🌟', '🎈', '🌈'];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 20; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      star.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.animationDelay = `${Math.random() * 3}s`;
      frag.appendChild(star);
    }
    bg.appendChild(frag);
  }

  function bindEnterAction(inputId, buttonId) {
    document.getElementById(inputId)?.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        document.getElementById(buttonId)?.click();
      }
    });
  }

  function bindEvents() {
    document.querySelectorAll('.bottom-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('creatorNameInput')?.addEventListener('input', event => {
      event.target.dataset.touched = '1';
      updateCreatorPreview();
    });

    document.getElementById('saveCreatorBtn')?.addEventListener('click', () => {
      const nameInput = document.getElementById('creatorNameInput');
      const isFirstCreation = !store.getState().profile;
      const res = store.saveProfile({
        name: nameInput.value,
        animal: draftAnimal
      });
      if (!res.ok) {
        showToast(res.reason);
        nameInput.focus();
        return;
      }
      delete nameInput.dataset.touched;
      isEditingCreator = false;
      if (isFirstCreation) {
        activeTab = 'trail';
        syncBottomNavTabs();
      }
      showToast(`Bem-vindo(a), ${res.profile.name}!`);
      refreshAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.getElementById('cancelCreatorBtn')?.addEventListener('click', () => {
      delete document.getElementById('creatorNameInput').dataset.touched;
      isEditingCreator = false;
      refreshAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.getElementById('openRewardsBtn')?.addEventListener('click', openRewardsDialog);
    document.getElementById('hudStarsBtn')?.addEventListener('click', () => switchTab('shop'));
    document.getElementById('hudCoinsBtn')?.addEventListener('click', () => switchTab('shop'));
    document.getElementById('librarySpeakBtn')?.addEventListener('click', () => speakLibraryPrompt('O que você quer brincar hoje? Escolha Alfabeto, Matemática ou Lógica!'));
    document.getElementById('hudTrophiesBtn')?.addEventListener('click', openRewardsDialog);
    document.getElementById('closeRewardsDialog')?.addEventListener('click', () => {
      document.getElementById('rewardsDialog').close();
    });
    document.getElementById('closeChestDialog')?.addEventListener('click', () => {
      document.getElementById('chestDialog').close();
    });
    document.getElementById('closeBuyDialog')?.addEventListener('click', () => {
      document.getElementById('buyDialog').close();
    });

    document.getElementById('parentGateUnlockBtn')?.addEventListener('click', () => {
      const val = Number(document.getElementById('parentGateInput').value.trim());
      if (val === gateChallenge.answer) {
        parentUnlocked = true;
        renderRewardsDialog();
      } else {
        showToast('Resposta incorreta. Tente novamente!');
        newGateChallenge();
      }
    });

    document.getElementById('addRewardBtn')?.addEventListener('click', () => {
      const title = document.getElementById('newRewardTitle').value;
      const cost = document.getElementById('newRewardCost').value;
      const icon = document.getElementById('newRewardIcon').value;
      const res = store.addCustomReward({ title, cost, icon });
      if (!res.ok) return showToast(res.reason);
      document.getElementById('newRewardTitle').value = '';
      showToast('Prêmio adicionado ao catálogo!');
      renderRewardsDialog();
    });



    document.getElementById('exportProgressBtn')?.addEventListener('click', () => {
      const blob = new Blob([store.exportStateJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `khanlike-progresso-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('importProgressInput')?.addEventListener('change', event => {
      const input = event.target;
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          store.importStateJson(String(reader.result || ''));
          refreshAll();
          renderRewardsDialog();
          showToast('Progresso importado com sucesso!');
        } catch (err) {
          showToast('Arquivo inválido.');
        } finally {
          input.value = '';
        }
      };
      reader.readAsText(file);
    });

    bindEnterAction('creatorNameInput', 'saveCreatorBtn');
    bindEnterAction('parentGateInput', 'parentGateUnlockBtn');
    bindEnterAction('newRewardTitle', 'addRewardBtn');
    bindEnterAction('newRewardCost', 'addRewardBtn');

    document.getElementById('resetProgressBtn')?.addEventListener('click', () => {
      if (!window.confirm('Tem certeza que deseja zerar todo o avanço, estrelas e moedinhas?')) return;
      store.resetAllProgress();
      delete document.getElementById('creatorNameInput').dataset.touched;
      isEditingCreator = false;
      activeTab = 'trail';
      syncBottomNavTabs();
      refreshAll();
      renderRewardsDialog();
      showToast('Progresso reiniciado.');
    });
  }

  const initialHash = window.location.hash.replace('#', '');
  if (initialHash === 'biblioteca' || initialHash.startsWith('biblioteca/')) {
    activeTab = 'library';
    activeLibraryCategory = initialHash.split('/')[1] || null;
  } else if (['shop', 'profile'].includes(initialHash)) {
    activeTab = initialHash;
  }
  syncBottomNavTabs();
  renderBackgroundStars();
  bindEvents();
  refreshAll();
})();
