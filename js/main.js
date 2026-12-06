/* =========================================================
   abyss -深淵のダンジョン- 画面遷移・各種UI・Adminモード制御
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  const FG = window.ABYSS_FORGE_GACHA;
  const DUNGEON = window.ABYSS_DUNGEON;

  let draftGender = "male";
  let draftJobId = DATA.jobs[0].id;
  let storyIndex = 0;
  let adminTapCount = 0;
  let adminUnlocked = new URLSearchParams(window.location.search).get("admin") === "1";

  let selectedTargetMode = "player"; // "player" or spiritId (PT編成メンバー連動)
  let selectedPartySlot = null; // 0, 1, 2 (パーティー3枠選択状態)
  let spiritSortBy = "rarity"; // "rarity" | "level" | "obtained"
  let forgeFilterMode = "equipped"; // "equipped" | "unequipped" | "all"
  let bestiaryTab = "mobs"; // "mobs" | "bosses" | "spirits" | "biomes"
  let bagTab = "consumables"; // "consumables" | "key" | "equips"
  let lastGachaBatch = null;

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(sec => {
      sec.classList.toggle("active", sec.id === screenId);
    });
  }

  function openModal(title, bodyHtml, options) {
    const backdrop = document.getElementById("modal-backdrop");
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = bodyHtml;
    const homeBtn = document.getElementById("btn-modal-home");
    if (homeBtn) {
      const showHome = options && options.showHome === false ? false : STATE.get().created;
      homeBtn.classList.toggle("hidden", !showHome);
    }
    backdrop.classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function applyImageOrPlaceholder(imgEl, labelEl, src, fallbackText) {
    if (!imgEl || !labelEl) return;
    labelEl.textContent = fallbackText;
    imgEl.onload = () => {
      imgEl.classList.remove("hidden");
      labelEl.classList.add("hidden");
    };
    imgEl.onerror = () => {
      imgEl.classList.add("hidden");
      labelEl.classList.remove("hidden");
    };
    imgEl.src = src;
  }

  function getHeroImagePath(gender, jobId) {
    const g = gender === "female" ? "f" : "m";
    return `assets/img/hero_${g}_${jobId}.png`;
  }

  function getSpiritImagePath(spiritId) {
    return `assets/img/spirit_${spiritId}.png`;
  }

  // ==================== 1. タイトル画面 ====================
  function refreshTitleScreen() {
    const contBtn = document.getElementById("btn-continue-game");
    if (contBtn) {
      contBtn.classList.toggle("hidden", !STATE.hasSaveData());
    }
  }

  function goToTitleScreen() {
    DUNGEON.stop();
    closeModal();
    refreshTitleScreen();
    showScreen("screen-title");
  }

  function goToHomeScreen() {
    DUNGEON.stop();
    closeModal();
    if (STATE.get().created) {
      refreshTopScreen();
      showScreen("screen-top");
    } else {
      goToTitleScreen();
    }
  }

  // ==================== 2. キャラメイク画面 ====================
  function renderCreateScreen() {
    const grid = document.getElementById("job-list-grid");
    if (!grid) return;

    grid.innerHTML = DATA.jobs.map(j => `
      <button type="button" class="job-chip ${j.id === draftJobId ? "active" : ""}" data-job="${j.id}">
        <strong>${escapeHtml(j.name)}</strong>
        <small>${escapeHtml(j.role)}</small>
      </button>
    `).join("");

    grid.querySelectorAll(".job-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        draftJobId = btn.dataset.job;
        renderCreateScreen();
      });
    });

    const job = STATE.getJob(draftJobId);
    document.getElementById("job-preview-role").textContent = job.role;
    document.getElementById("job-preview-name").textContent = job.name;
    document.getElementById("job-preview-desc").textContent = job.desc;
    document.getElementById("job-preview-equip").textContent = `装備適正：${job.equipHint}`;
    const gLabel = draftGender === "male" ? "男性" : "女性";
    applyImageOrPlaceholder(
      document.getElementById("job-preview-img"),
      document.getElementById("job-preview-art-label"),
      getHeroImagePath(draftGender, job.id),
      `${gLabel}・${job.name}
立ち絵枠 (768×1024)`
    );
  }

  // ==================== 3. ストーリー / チュートリアル ====================
  function renderStoryStep() {
    const line = DATA.prologueStory[storyIndex] || DATA.prologueStory[0];
    document.getElementById("story-speaker").textContent = line.speaker;
    document.getElementById("story-text").textContent = line.text;
    document.getElementById("story-progress").textContent = `${storyIndex + 1} / ${DATA.prologueStory.length}`;
    const storyHomeBtn = document.getElementById("btn-story-home");
    if (storyHomeBtn) {
      storyHomeBtn.classList.toggle("hidden", !STATE.get().created);
    }
    applyImageOrPlaceholder(
      document.getElementById("story-art-img"),
      document.getElementById("story-art-label"),
      `assets/img/story_0${storyIndex + 1}.png`,
      `プロローグ挿絵 #${storyIndex + 1}
(1080×720)`
    );
  }

  function finishStoryToCamp() {
    const st = STATE.get();
    st.created = true;
    const comp = STATE.getPlayerComputedStats();
    st.player.hp = comp.maxHp;
    st.player.mp = comp.maxMp;
    STATE.saveGame();
    refreshTopScreen();
    showScreen("screen-top");
  }

  // ==================== 4. ゲーム内トップ画面 ====================
  function refreshTopScreen() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    st.player.hp = Math.min(st.player.hp || comp.maxHp, comp.maxHp);
    st.player.mp = Math.min(st.player.mp || comp.maxMp, comp.maxMp);

    // 全画面背景画像の読み込み制御
    const bgImg = document.getElementById("camp-bg-img");
    const bgHint = document.getElementById("camp-bg-hint");
    if (bgImg && bgHint) {
      bgImg.onload = () => {
        bgImg.classList.remove("hidden");
        bgHint.classList.add("hidden");
      };
      bgImg.onerror = () => {
        bgImg.classList.add("hidden");
        bgHint.classList.remove("hidden");
      };
      bgImg.src = "assets/img/bg_camp.png";
    }

    document.getElementById("top-hero-badge").textContent = st.player.gender === "female" ? "女" : "男";
    document.getElementById("top-player-name").textContent = st.player.name;
    document.getElementById("top-player-lv").textContent = `Lv.${st.player.level}`;
    document.getElementById("top-player-job").textContent = comp.job.name;
    document.getElementById("top-player-build").textContent = comp.buildName;

    const hpPct = Math.max(0, Math.min(100, (st.player.hp / Math.max(1, comp.maxHp)) * 100));
    const mpPct = Math.max(0, Math.min(100, (st.player.mp / Math.max(1, comp.maxMp)) * 100));
    document.getElementById("top-hp-bar").style.width = hpPct + "%";
    document.getElementById("top-mp-bar").style.width = mpPct + "%";
    document.getElementById("top-hp-text").textContent = `${st.player.hp}/${comp.maxHp}`;
    document.getElementById("top-mp-text").textContent = `${st.player.mp}/${comp.maxMp}`;

    document.getElementById("top-gold").textContent = st.currencies.gold;
    document.getElementById("top-stones").textContent = st.currencies.stones;
    document.getElementById("top-souls").textContent = st.currencies.souls;

    const gLabel = st.player.gender === "female" ? "女性主人公" : "男性主人公";
    applyImageOrPlaceholder(
      document.getElementById("camp-hero-img"),
      document.getElementById("camp-hero-art-label"),
      getHeroImagePath(st.player.gender, st.player.jobId),
      `${gLabel}・${comp.job.name}
立ち絵枠 (768×1024)`
    );

    const floorText = st.progress.cleared
      ? `エンドレス B${st.progress.floor}F`
      : `第${st.progress.chapter}章 B${st.progress.floor}F`;
    document.getElementById("top-current-floor").textContent = floorText;
  }

  // ==================== 現在パーティー編成中メンバー切替ヘルパー（装備・鍛冶・ステータス連動） ====================
  function buildPartyMemberSwitcherHtml(currentMode) {
    const st = STATE.get();
    const activePartyIds = (st.partySpiritIds || []).filter(id => id && st.spiritsOwned[id]);
    const validMode = (currentMode === "player" || activePartyIds.includes(currentMode)) ? currentMode : "player";
    selectedTargetMode = validMode;

    const partyOptions = activePartyIds.map((id, i) => {
      const sp = DATA.spirits.find(s => s.id === id);
      if (!sp) return "";
      return `<option value="${sp.id}" ${validMode === sp.id ? "selected" : ""}>PT枠${i + 1}：${escapeHtml(sp.name)} (★${sp.star})</option>`;
    }).join("");

    return `
      <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <label for="target-unit-select" style="font-size:11px;color:#e4be6a;font-weight:700;">編成メンバー：</label>
        <select id="target-unit-select" class="input-abyss" style="width:auto;flex:1;padding:6px 8px;font-size:12px;">
          <option value="player" ${validMode === "player" ? "selected" : ""}>主人公：${escapeHtml(st.player.name)}</option>
          ${partyOptions}
        </select>
      </div>
    `;
  }

  function renderSkillTreeBoxHtml(skillsList, titleLabel) {
    if (!skillsList || !skillsList.length) return "";
    return `
      <div class="card-dark">
        <div style="font-weight:700;color:#e4be6a;margin-bottom:6px;">${escapeHtml(titleLabel)}</div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${skillsList.map(s => `
            <div style="padding:5px 8px;border-radius:7px;background:rgba(255,255,255,0.04);opacity:${s.unlocked ? "1" : "0.52"};">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <b>${s.unlocked ? "✦" : "🔒"} ${escapeHtml(s.name)} <small style="color:#c79bff;">[${escapeHtml(s.type || "技")}]</small></b>
                <span style="font-size:10px;color:${s.unlocked ? "#4ade80" : "#9aa0b8"};">${s.unlocked ? "習得済" : `Lv.${s.lv}解放`}</span>
              </div>
              ${s.desc ? `<div style="font-size:10px;color:#9aa0b8;margin-top:2px;">${escapeHtml(s.desc)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  // ==================== 英霊詳細モーダル（ステータス・凸操作・スキル/魔法確認） ====================
  function openSpiritDetailModal(spId, returnToModal) {
    const st = STATE.get();
    const sv = STATE.getSpiritComputedStats(spId);
    const own = st.spiritsOwned[spId];
    const spareCopies = own ? Math.max(0, (own.count || 1) - 1 - (own.lb || 0)) : 0;
    const soulCost = sv.spirit.star * 2;
    const lbBtnLabel = sv.lb >= CFG.gacha.maxLimitBreak
      ? "最大凸到達 (+10)"
      : (spareCopies > 0 ? `限界突破する（重複魂消費 / 残${spareCopies}）` : `限界突破する（英霊魂 ${soulCost}個）`);

    openModal(`英霊詳細：${sv.spirit.name}`, `
      <div class="card-dark" style="text-align:center;">
        <div class="art-placeholder detail-stand-art">
          <img class="art-img hidden" src="${getSpiritImagePath(sv.spirit.id)}" alt="${escapeHtml(sv.spirit.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
          <span>${escapeHtml(sv.spirit.name)}<br>(768×1024)</span>
        </div>
        <div style="margin-top:8px;">
          <span style="color:#f4cf72;font-weight:700;">${"★".repeat(sv.spirit.star)}</span>
          <strong style="font-size:15px;"> ${escapeHtml(sv.spirit.name)}</strong>
          <span class="lv-tag">Lv.${sv.level} / +${sv.lb}凸</span>
        </div>
        <div style="font-size:11px;color:#cbb5ff;margin-top:3px;">職業：${escapeHtml(sv.job.name)}（${escapeHtml(sv.job.role)}）</div>
      </div>

      <div class="card-dark">
        <div style="font-weight:700;color:#e4be6a;margin-bottom:4px;">全ステータス（装備補正込み）</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:11px;">
          <div>HP：<b>${sv.maxHp}</b> <small style="color:#4ade80;">(+${sv.eqHp})</small></div>
          <div>MP：<b>${sv.maxMp}</b></div>
          <div>速度：<b>${sv.spd}</b></div>
          <div>攻撃：<b>${sv.atk}</b> <small style="color:#4ade80;">(+${sv.eqAtk})</small></div>
          <div>防御：<b>${sv.def}</b> <small style="color:#4ade80;">(+${sv.eqDef})</small></div>
          <div>突破：<b>+${sv.lb} / 10</b></div>
        </div>
        <div style="margin-top:6px;font-size:11px;color:#c79bff;">固有特性：${escapeHtml(sv.spirit.trait)}</div>
        <div style="margin-top:4px;font-size:11px;color:#cbd5e1;line-height:1.5;">${escapeHtml(sv.spirit.bio)}</div>
      </div>

      <div id="spirit-lb-msg" style="color:#4ade80;font-weight:700;"></div>
      <button type="button" id="btn-spirit-lb-exec" class="btn-primary-abyss" ${sv.lb >= CFG.gacha.maxLimitBreak ? "disabled" : ""}>
        ${lbBtnLabel}
      </button>

      ${renderSkillTreeBoxHtml(sv.skillInfo.spSkills, "英霊固有スキル・魔法")}
      ${renderSkillTreeBoxHtml(sv.skillInfo.jobSkills, `職業スキル・魔法（${sv.job.name}）`)}

      ${returnToModal ? `<button type="button" id="btn-back-prev-modal" class="btn-ghost-abyss">一覧へ戻る</button>` : ""}
    `);

    document.getElementById("btn-spirit-lb-exec")?.addEventListener("click", () => {
      const res = FG.limitBreakSpirit(spId);
      refreshTopScreen();
      DUNGEON.refreshParty();
      openSpiritDetailModal(spId, returnToModal);
      const msgEl = document.getElementById("spirit-lb-msg");
      if (msgEl) {
        msgEl.style.color = res.ok ? "#4ade80" : "#ff6b6b";
        msgEl.textContent = res.msg;
      }
    });

    document.getElementById("btn-back-prev-modal")?.addEventListener("click", () => {
      openMenuModal(returnToModal);
    });
  }

  // ==================== 各種モーダル描画 ====================
  function openMenuModal(type, preserveTarget) {
    const st = STATE.get();
    if (!preserveTarget) selectedTargetMode = "player";

    // 上段上のステータスバー触ったときは対象メンバー選択不要で主人公詳細を直接表示
    if (type === "heroDetail") {
      const comp = STATE.getPlayerComputedStats();
      const alloc = st.player.allocStats;
      const gLabel = st.player.gender === "female" ? "女性" : "男性";
      openModal(`主人公詳細：${st.player.name}`, `
        <div class="card-dark" style="display:flex;gap:12px;align-items:center;">
          <div class="art-placeholder pt-slot-art">
            <img class="art-img hidden" src="${getHeroImagePath(st.player.gender, st.player.jobId)}" alt="主人公" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
            <span>${gLabel}・${escapeHtml(comp.job.name)}<br>(768×1024)</span>
          </div>
          <div style="flex:1;">
            <strong style="font-size:14px;">${escapeHtml(st.player.name)}</strong> <span class="lv-tag">Lv.${st.player.level}</span><br>
            <div style="color:#cbb5ff;font-size:11px;margin-top:2px;">職業：${escapeHtml(comp.job.name)}（${escapeHtml(comp.job.role)}）</div>
            <div style="color:#e4be6a;font-size:11px;">ビルド：${escapeHtml(comp.buildName)}</div>
            <div style="color:#cbd5e1;font-size:11px;margin-top:4px;">
              HP ${comp.maxHp} / MP ${comp.maxMp}<br>
              攻 ${comp.atk} / 防 ${comp.def} / 速 ${comp.spd}
            </div>
          </div>
        </div>
        <div class="card-dark">
          <div style="font-weight:700;color:#e4be6a;margin-bottom:4px;">ステータス振分状況（残りSP: ${st.player.statPoints}）</div>
          <div style="color:#9aa0b8;font-size:11px;">VIT:${alloc.vit} / MND:${alloc.mnd} / STR:${alloc.str} / AGI:${alloc.agi}</div>
        </div>
        ${renderSkillTreeBoxHtml(comp.skills, `習得スキル・魔法（${comp.job.name}）`)}
      `);
      return;
    }

    // 下部メニュー「ステータス」：現在パーティー編成メンバーと連動
    if (type === "status") {
      const switcher = buildPartyMemberSwitcherHtml(selectedTargetMode);
      if (selectedTargetMode !== "player" && st.spiritsOwned[selectedTargetMode]) {
        const sv = STATE.getSpiritComputedStats(selectedTargetMode);
        openModal(`ステータス（${sv.spirit.name}）`, `
          ${switcher}
          <div class="card-dark" style="display:flex;gap:10px;align-items:center;">
            <div class="art-placeholder pt-slot-art">
              <img class="art-img hidden" src="${getSpiritImagePath(sv.spirit.id)}" alt="${escapeHtml(sv.spirit.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
              <span>${escapeHtml(sv.spirit.name)}<br>(768×1024)</span>
            </div>
            <div style="flex:1;">
              <strong>${"★".repeat(sv.spirit.star)} ${escapeHtml(sv.spirit.name)}</strong>（${sv.job.name} / Lv.${sv.level} / +${sv.lb}凸）<br>
              <span style="color:#cbd5e1;">HP ${sv.maxHp} <small style="color:#4ade80;">(+${sv.eqHp})</small> / MP ${sv.maxMp}</span><br>
              <span style="color:#cbd5e1;">攻 ${sv.atk} <small style="color:#4ade80;">(+${sv.eqAtk})</small> / 防 ${sv.def} <small style="color:#4ade80;">(+${sv.eqDef})</small> / 速 ${sv.spd}</span><br>
              <small style="color:#c79bff;">特性：${escapeHtml(sv.spirit.trait)}</small>
            </div>
          </div>
          ${renderSkillTreeBoxHtml(sv.skillInfo.spSkills, "英霊固有スキル・魔法")}
          ${renderSkillTreeBoxHtml(sv.skillInfo.jobSkills, `職業スキル・魔法（${sv.job.name}）`)}
        `);
        document.getElementById("target-unit-select")?.addEventListener("change", e => {
          selectedTargetMode = e.target.value;
          openMenuModal("status", true);
        });
        return;
      }

      const comp = STATE.getPlayerComputedStats();
      const alloc = st.player.allocStats;
      const gLabel = st.player.gender === "female" ? "女性" : "男性";
      openModal(`ステータス（${st.player.name}）`, `
        ${switcher}
        <div class="card-dark" style="display:flex;gap:10px;align-items:center;">
          <div class="art-placeholder pt-slot-art">
            <img class="art-img hidden" src="${getHeroImagePath(st.player.gender, st.player.jobId)}" alt="主人公" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
            <span>${gLabel}・${escapeHtml(comp.job.name)}<br>(768×1024)</span>
          </div>
          <div style="flex:1;">
            <strong>${escapeHtml(st.player.name)}</strong>（${comp.job.name} / Lv.${st.player.level}）<br>
            <span style="color:#e4be6a;font-size:11px;">ビルド：${escapeHtml(comp.buildName)}</span><br>
            <span style="color:#cbd5e1;">HP ${comp.maxHp} <small style="color:#4ade80;">(+${comp.eqHp})</small> / MP ${comp.maxMp}</span><br>
            <span style="color:#cbd5e1;">攻 ${comp.atk} <small style="color:#4ade80;">(+${comp.eqAtk})</small> / 防 ${comp.def} <small style="color:#4ade80;">(+${comp.eqDef})</small> / 速 ${comp.spd}</span>
          </div>
          <span style="color:#e4be6a;font-weight:700;">SP: ${st.player.statPoints}</span>
        </div>
        ${["vit", "mnd", "str", "agi"].map(k => {
          const labels = { vit: "VIT(体力)", mnd: "MND(精神)", str: "STR(力)", agi: "AGI(敏捷)" };
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.04);border-radius:8px;">
              <span>${labels[k]}：<b>${alloc[k]}</b></span>
              <button type="button" class="btn-primary-sm" data-alloc="${k}" ${st.player.statPoints <= 0 ? "disabled" : ""}>+1</button>
            </div>
          `;
        }).join("")}
        <button type="button" id="btn-reset-stats" class="btn-secondary-abyss">ステータス振分をリセット</button>
        ${renderSkillTreeBoxHtml(comp.skills, `習得スキル・魔法（${comp.job.name}）`)}
      `);

      document.getElementById("target-unit-select")?.addEventListener("change", e => {
        selectedTargetMode = e.target.value;
        openMenuModal("status", true);
      });

      document.querySelectorAll("[data-alloc]").forEach(btn => {
        btn.addEventListener("click", () => {
          if (st.player.statPoints <= 0) return;
          st.player.allocStats[btn.dataset.alloc] += 1;
          st.player.statPoints -= 1;
          refreshTopScreen();
          openMenuModal("status", true);
        });
      });

      document.getElementById("btn-reset-stats")?.addEventListener("click", () => {
        const refund = alloc.vit + alloc.mnd + alloc.str + alloc.agi;
        st.player.allocStats = { vit: 0, mnd: 0, str: 0, agi: 0 };
        st.player.statPoints += refund;
        refreshTopScreen();
        openMenuModal("status", true);
      });
      return;
    }

    // 下部メニュー「装備」：現在パーティー編成メンバーのみ連動＆キャラ別装備スロット反映
    if (type === "equip") {
      const switcher = buildPartyMemberSwitcherHtml(selectedTargetMode);
      const isPlayer = selectedTargetMode === "player";
      const spObj = !isPlayer ? DATA.spirits.find(s => s.id === selectedTargetMode) : null;
      const targetName = isPlayer ? st.player.name : (spObj ? spObj.name : "英霊");
      const targetJob = isPlayer ? STATE.getJob(st.player.jobId) : STATE.getJob(spObj.jobId);
      const eqMap = STATE.getUnitEquippedMap(selectedTargetMode);

      const slotsHtml = DATA.equipSlots.map(slot => {
        const eqId = eqMap[slot];
        const eq = st.equips.find(e => e.uid === eqId);
        const auraCls = eq && eq.enhance >= 6 ? `aura-${Math.min(10, eq.enhance)}` : "";
        return `
          <div class="card-dark ${auraCls}" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <span style="color:#e4be6a;font-weight:700;">[${slot}]</span>
              ${eq ? `<b>${escapeHtml(eq.name)}</b> +${eq.enhance} (攻+${eq.atk} 防+${eq.def} HP+${eq.hp})` : `<span style="color:#9aa0b8;">未装備</span>`}
            </div>
            ${eq ? `<button type="button" class="btn-ghost-sm" data-unequip="${slot}">外す</button>` : ""}
          </div>
        `;
      }).join("");

      const invHtml = st.equips.map(eq => {
        const holder = STATE.findEquipHolder(eq.uid);
        const isEquippedByCurrent = holder && holder.unitId === selectedTargetMode;
        const blockedByShield = eq.slot === "盾" && !targetJob.allowShield;
        const blockedByStaff = eq.isStaff && !targetJob.allowStaff;
        const canEquip = !blockedByShield && !blockedByStaff;
        const holderTag = holder
          ? (isEquippedByCurrent ? `<small style="color:#4ade80;">[装備中]</small>` : `<small style="color:#f4cf72;">[${escapeHtml(holder.name)}装備中]</small>`)
          : "";
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.03);border-radius:8px;gap:6px;">
            <span>[${eq.slot}] ${escapeHtml(eq.name)} +${eq.enhance} ${holderTag} ${!canEquip ? `<small style="color:#ff8fa0;">(${targetJob.name}不可)</small>` : ""}</span>
            <button type="button" class="btn-primary-sm" data-equip-uid="${eq.uid}" ${!canEquip || isEquippedByCurrent ? "disabled" : ""}>${isEquippedByCurrent ? "装備中" : "装備"}</button>
          </div>
        `;
      }).join("");

      openModal(`装備管理（${targetName} / ${targetJob.name}）`, `
        ${switcher}
        ${slotsHtml}
        <h4 style="color:#e4be6a;margin-top:4px;">所持装備一覧</h4>
        ${invHtml}
      `);

      document.getElementById("target-unit-select")?.addEventListener("change", e => {
        selectedTargetMode = e.target.value;
        openMenuModal("equip", true);
      });

      document.querySelectorAll("[data-unequip]").forEach(btn => {
        btn.addEventListener("click", () => {
          eqMap[btn.dataset.unequip] = null;
          DUNGEON.refreshParty();
          refreshTopScreen();
          openMenuModal("equip", true);
        });
      });

      document.querySelectorAll("[data-equip-uid]").forEach(btn => {
        btn.addEventListener("click", () => {
          const item = st.equips.find(e => e.uid === btn.dataset.equipUid);
          if (item) {
            STATE.unequipFromAll(item.uid);
            eqMap[item.slot] = item.uid;
            DUNGEON.refreshParty();
            refreshTopScreen();
            openMenuModal("equip", true);
          }
        });
      });
      return;
    }

    // 下部メニュー「鍛冶」：現在パーティー編成メンバー選択＋装備中／未装備の強化切替
    if (type === "forge") {
      const switcher = buildPartyMemberSwitcherHtml(selectedTargetMode);
      const isPlayer = selectedTargetMode === "player";
      const spObj = !isPlayer ? DATA.spirits.find(s => s.id === selectedTargetMode) : null;
      const targetName = isPlayer ? st.player.name : (spObj ? spObj.name : "英霊");
      const eqMap = STATE.getUnitEquippedMap(selectedTargetMode);
      const equippedSet = new Set(Object.values(eqMap).filter(Boolean));

      const filteredEquips = st.equips.filter(eq => {
        const holder = STATE.findEquipHolder(eq.uid);
        if (forgeFilterMode === "equipped") return equippedSet.has(eq.uid);
        if (forgeFilterMode === "unequipped") return !holder;
        return true;
      });

      const filterTabsHtml = `
        <div class="tab-bar">
          <button type="button" class="tab-btn ${forgeFilterMode === "equipped" ? "active" : ""}" data-forge-filter="equipped">${escapeHtml(targetName)}の装備中</button>
          <button type="button" class="tab-btn ${forgeFilterMode === "unequipped" ? "active" : ""}" data-forge-filter="unequipped">未装備の武器防具</button>
          <button type="button" class="tab-btn ${forgeFilterMode === "all" ? "active" : ""}" data-forge-filter="all">すべて</button>
        </div>
      `;

      const itemsHtml = filteredEquips.length ? filteredEquips.map(eq => {
        const nextLv = Math.min(CFG.forge.maxEnhance, eq.enhance + 1);
        const rule = CFG.forge.levels[nextLv];
        const auraCls = eq.enhance >= 6 ? `aura-${Math.min(10, eq.enhance)}` : "";
        const holder = STATE.findEquipHolder(eq.uid);
        const holderBadge = holder ? `<small style="color:#4ade80;">(${escapeHtml(holder.name)}装備中)</small>` : `<small style="color:#9aa0b8;">(未装備)</small>`;
        return `
          <div class="card-dark ${auraCls}" style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div>
              <strong>${escapeHtml(eq.name)} +${eq.enhance}</strong> [${eq.slot}] ${holderBadge}<br>
              <small style="color:#cbd5e1;">現在補正：攻+${eq.atk} 防+${eq.def} HP+${eq.hp}</small><br>
              <small style="color:#9aa0b8;">次強化(+${nextLv})：石${rule.stones} / ${rule.gold}G / 成功${rule.success}% / 降格${rule.demote}%</small>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;">
              <button type="button" class="btn-primary-sm" data-enh-uid="${eq.uid}" ${eq.enhance >= 10 ? "disabled" : ""}>強化</button>
              <button type="button" class="btn-ghost-sm" data-dec-uid="${eq.uid}">分解</button>
            </div>
          </div>
        `;
      }).join("") : `<p style="color:#9aa0b8;text-align:center;padding:12px 0;">該当する装備がありません。</p>`;

      openModal(`鍛冶（石:${st.currencies.stones} / G:${st.currencies.gold}）`, `
        ${switcher}
        ${filterTabsHtml}
        <div id="forge-result-msg" style="color:#e4be6a;font-weight:700;"></div>
        ${itemsHtml}
      `);

      document.getElementById("target-unit-select")?.addEventListener("change", e => {
        selectedTargetMode = e.target.value;
        openMenuModal("forge", true);
      });

      document.querySelectorAll("[data-forge-filter]").forEach(btn => {
        btn.addEventListener("click", () => {
          forgeFilterMode = btn.dataset.forgeFilter;
          openMenuModal("forge", true);
        });
      });

      document.querySelectorAll("[data-enh-uid]").forEach(btn => {
        btn.addEventListener("click", () => {
          const res = FG.enhanceEquip(btn.dataset.enhUid);
          DUNGEON.refreshParty();
          openMenuModal("forge", true);
          const msgEl = document.getElementById("forge-result-msg");
          if (msgEl) msgEl.textContent = res.msg;
          refreshTopScreen();
        });
      });

      document.querySelectorAll("[data-dec-uid]").forEach(btn => {
        btn.addEventListener("click", () => {
          const res = FG.decomposeEquip(btn.dataset.decUid);
          DUNGEON.refreshParty();
          openMenuModal("forge", true);
          const msgEl = document.getElementById("forge-result-msg");
          if (msgEl && res) msgEl.textContent = `「${res.name}」を分解：錬成石+${res.gainedStones} / +${res.gainedGold}G`;
          refreshTopScreen();
        });
      });
      return;
    }

    // 下部メニュー左上「英霊」：獲得した英霊一覧（名前・レベル・職業・画像／ソート／タップで詳細＆凸＆スキル魔法）
    if (type === "spirits") {
      const ownedIds = Object.keys(st.spiritsOwned);
      const sortedIds = [...ownedIds].sort((a, b) => {
        const sa = DATA.spirits.find(s => s.id === a);
        const sb = DATA.spirits.find(s => s.id === b);
        const oa = st.spiritsOwned[a] || {};
        const ob = st.spiritsOwned[b] || {};
        if (spiritSortBy === "rarity") {
          if ((sb?.star || 0) !== (sa?.star || 0)) return (sb?.star || 0) - (sa?.star || 0);
          return (ob.lb || 0) - (oa.lb || 0);
        }
        if (spiritSortBy === "level") {
          // レベルはPT連動のため、限界突破数＋レア度順で実効戦力順に整列
          if ((ob.lb || 0) !== (oa.lb || 0)) return (ob.lb || 0) - (oa.lb || 0);
          return (sb?.star || 0) - (sa?.star || 0);
        }
        return (ob.obtainedOrder || 0) - (oa.obtainedOrder || 0);
      });

      const sortBarHtml = `
        <div class="tab-bar">
          <button type="button" class="tab-btn ${spiritSortBy === "rarity" ? "active" : ""}" data-sp-sort="rarity">レアリティ順</button>
          <button type="button" class="tab-btn ${spiritSortBy === "level" ? "active" : ""}" data-sp-sort="level">レベル・突破順</button>
          <button type="button" class="tab-btn ${spiritSortBy === "obtained" ? "active" : ""}" data-sp-sort="obtained">獲得順</button>
        </div>
      `;

      const gridHtml = sortedIds.length ? `
        <div class="spirit-grid">
          ${sortedIds.map(id => {
            const sv = STATE.getSpiritComputedStats(id);
            const inPt = st.partySpiritIds.includes(id);
            return `
              <div class="spirit-tile ${inPt ? "in-pt" : ""}" data-open-spirit="${id}">
                <div class="art-placeholder pt-slot-art-lg">
                  <img class="art-img hidden" src="${getSpiritImagePath(id)}" alt="${escapeHtml(sv.spirit.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
                  <span style="font-size:9px;">${escapeHtml(sv.spirit.name)}<br>(768×1024)</span>
                </div>
                <div style="font-size:10px;color:#f4cf72;margin-top:4px;">${"★".repeat(sv.spirit.star)} +${sv.lb}凸</div>
                <div style="font-weight:700;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(sv.spirit.name)}</div>
                <div style="font-size:10px;color:#9aa0b8;">Lv.${sv.level} / ${escapeHtml(sv.job.name)}</div>
              </div>
            `;
          }).join("")}
        </div>
      ` : `<p style="color:#9aa0b8;text-align:center;padding:16px 0;">まだ獲得した英霊がいません。「英霊の義」から召喚しましょう。</p>`;

      openModal(`獲得英霊一覧（${ownedIds.length}/30体）`, `
        ${sortBarHtml}
        <div style="font-size:11px;color:#9aa0b8;">※英霊をタップすると詳細・限界突破・スキル魔法を確認できます</div>
        ${gridHtml}
      `);

      document.querySelectorAll("[data-sp-sort]").forEach(btn => {
        btn.addEventListener("click", () => {
          spiritSortBy = btn.dataset.spSort;
          openMenuModal("spirits");
        });
      });

      document.querySelectorAll("[data-open-spirit]").forEach(card => {
        card.addEventListener("click", () => {
          openSpiritDetailModal(card.dataset.openSpirit, "spirits");
        });
      });
      return;
    }

    // 下部メニュー「パーティー」：主人公は固定のため上部に大きな3枠のみ表示・選択で所持キャラ割り当て＆全情報表示
    if (type === "party") {
      const ownedIds = Object.keys(st.spiritsOwned);
      const slotsHtml = [0, 1, 2].map(slotIdx => {
        const spId = st.partySpiritIds[slotIdx] || null;
        const isSelected = selectedPartySlot === slotIdx;
        if (!spId || !st.spiritsOwned[spId]) {
          return `
            <div class="pt-slot-card ${isSelected ? "selected" : ""}" data-pt-slot="${slotIdx}">
              <div class="art-placeholder pt-slot-art-lg">
                <span>空欄枠 ${slotIdx + 1}<br>タップして選択</span>
              </div>
              <div class="pt-slot-stats" style="color:#64748b;">未選択（空欄）</div>
            </div>
          `;
        }
        const sv = STATE.getSpiritComputedStats(spId);
        return `
          <div class="pt-slot-card filled ${isSelected ? "selected" : ""}" data-pt-slot="${slotIdx}">
            <div class="art-placeholder pt-slot-art-lg">
              <img class="art-img hidden" src="${getSpiritImagePath(spId)}" alt="${escapeHtml(sv.spirit.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
              <span>${escapeHtml(sv.spirit.name)}<br>(768×1024)</span>
            </div>
            <div class="pt-slot-stats">
              <b style="color:#fff;font-size:11px;">${escapeHtml(sv.spirit.name)}</b><br>
              <span style="color:#e4be6a;">Lv.${sv.level} (+${sv.lb}凸)</span><br>
              <span style="color:#cbb5ff;">${escapeHtml(sv.job.name)}</span><br>
              <span>HP:${sv.maxHp} MP:${sv.maxMp}</span><br>
              <span>攻:${sv.atk} 防:${sv.def} 速:${sv.spd}</span>
            </div>
          </div>
        `;
      }).join("");

      const activeSlotTitle = selectedPartySlot !== null
        ? `枠${selectedPartySlot + 1}に編成する所持英霊を選択`
        : "上の3枠から入れ替えたい枠をタップしてください（または下から直接編成）";

      const candidateHtml = ownedIds.length ? ownedIds.map(id => {
        const sv = STATE.getSpiritComputedStats(id);
        const assignedIdx = st.partySpiritIds.indexOf(id);
        return `
          <div class="card-dark" style="display:flex;gap:10px;align-items:center;">
            <div class="art-placeholder pt-slot-art">
              <img class="art-img hidden" src="${getSpiritImagePath(id)}" alt="${escapeHtml(sv.spirit.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
              <span>${escapeHtml(sv.spirit.name)}<br>(768×1024)</span>
            </div>
            <div style="flex:1;">
              <b>${"★".repeat(sv.spirit.star)} ${escapeHtml(sv.spirit.name)}</b> <small style="color:#e4be6a;">Lv.${sv.level} / ${sv.job.name} / +${sv.lb}凸</small><br>
              <small style="color:#9aa0b8;">HP ${sv.maxHp} / MP ${sv.maxMp} / 攻 ${sv.atk} / 防 ${sv.def} / 速 ${sv.spd}</small><br>
              <small style="color:#c79bff;">${escapeHtml(sv.spirit.trait)}</small>
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              <button type="button" class="${assignedIdx >= 0 ? "btn-ghost-sm" : "btn-primary-sm"}" data-assign-spirit="${id}">
                ${assignedIdx >= 0 ? `枠${assignedIdx + 1}解除` : (selectedPartySlot !== null ? `枠${selectedPartySlot + 1}へ配置` : "編成")}
              </button>
              <button type="button" class="btn-ghost-sm" data-pt-detail="${id}">詳細</button>
            </div>
          </div>
        `;
      }).join("") : `<p style="color:#9aa0b8;">まだ英霊を所持していません。「英霊の義」から召喚しましょう。</p>`;

      openModal(`パーティー編成（同行英霊 ${st.partySpiritIds.filter(Boolean).length}/3枠）`, `
        <div class="pt-three-slots">${slotsHtml}</div>
        <div style="font-size:11px;color:#e4be6a;font-weight:700;">${activeSlotTitle}</div>
        ${candidateHtml}
      `);

      document.querySelectorAll("[data-pt-slot]").forEach(card => {
        card.addEventListener("click", () => {
          const idx = Number(card.dataset.ptSlot);
          selectedPartySlot = (selectedPartySlot === idx) ? null : idx;
          openMenuModal("party");
        });
      });

      document.querySelectorAll("[data-assign-spirit]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.assignSpirit;
          const existingIdx = st.partySpiritIds.indexOf(id);
          if (existingIdx >= 0) {
            st.partySpiritIds.splice(existingIdx, 1);
          } else if (selectedPartySlot !== null) {
            st.partySpiritIds[selectedPartySlot] = id;
            st.partySpiritIds = st.partySpiritIds.filter(Boolean).slice(0, 3);
            selectedPartySlot = null;
          } else if (st.partySpiritIds.length < 3) {
            st.partySpiritIds.push(id);
          }
          DUNGEON.refreshParty();
          openMenuModal("party");
        });
      });

      document.querySelectorAll("[data-pt-detail]").forEach(btn => {
        btn.addEventListener("click", () => {
          openSpiritDetailModal(btn.dataset.ptDetail, "party");
        });
      });
      return;
    }

    if (type === "bag") {
      const tabHtml = `
        <div class="tab-bar">
          <button type="button" class="tab-btn ${bagTab === "consumables" ? "active" : ""}" data-bag-tab="consumables">回復・復活薬</button>
          <button type="button" class="tab-btn ${bagTab === "key" ? "active" : ""}" data-bag-tab="key">大事なもの</button>
          <button type="button" class="tab-btn ${bagTab === "equips" ? "active" : ""}" data-bag-tab="equips">所持装備</button>
        </div>
      `;

      let contentHtml = "";
      if (bagTab === "consumables") {
        contentHtml = DATA.consumables.map(c => {
          const cnt = st.consumables[c.id] || 0;
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.04);border-radius:8px;">
              <span>${escapeHtml(c.name)}：<b>${cnt}個</b></span>
              <button type="button" class="btn-primary-sm" data-use-pot="${c.id}" ${cnt <= 0 ? "disabled" : ""}>使う</button>
            </div>
          `;
        }).join("");
      } else if (bagTab === "key") {
        const keysList = st.keyItems || [];
        contentHtml = keysList.length ? keysList.map(k => `
          <div class="card-dark">
            <strong style="color:#e4be6a;">★ ${escapeHtml(k)}</strong>
            <p style="color:#9aa0b8;font-size:11px;margin-top:3px;">
              ${k === "恋人の写真" ? "最果ての奈落へ落ちても手放さなかった大切な写真。" : "深淵の深奥で手にした伝説の秘宝。"}
            </p>
          </div>
        `).join("") : `<p style="color:#9aa0b8;">大事なものはありません。</p>`;
      } else {
        contentHtml = st.equips.map(eq => {
          const holder = STATE.findEquipHolder(eq.uid);
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.03);border-radius:8px;">
              <span>[${eq.slot}] <b>${escapeHtml(eq.name)}</b> +${eq.enhance} ${holder ? `<small style="color:#4ade80;">(${escapeHtml(holder.name)})</small>` : ""}</span>
              <span style="color:#9aa0b8;font-size:11px;">攻+${eq.atk} 防+${eq.def} HP+${eq.hp}</span>
            </div>
          `;
        }).join("");
      }

      openModal("かばん", `${tabHtml}${contentHtml}`);

      document.querySelectorAll("[data-bag-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
          bagTab = btn.dataset.bagTab;
          openMenuModal("bag");
        });
      });

      document.querySelectorAll("[data-use-pot]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.usePot;
          if ((st.consumables[id] || 0) <= 0) return;
          const tpl = DATA.consumables.find(c => c.id === id);
          const comp = STATE.getPlayerComputedStats();
          st.consumables[id] -= 1;
          if (tpl.type === "hp") st.player.hp = Math.min(comp.maxHp, st.player.hp + tpl.power);
          if (tpl.type === "mp") st.player.mp = Math.min(comp.maxMp, st.player.mp + tpl.power);
          refreshTopScreen();
          openMenuModal("bag");
        });
      });
      return;
    }

    if (type === "build") {
      const comp = STATE.getPlayerComputedStats();
      const builds = STATE.getAvailableBuilds(comp.job, st.player.level);
      const html = builds.map(b => `
        <button type="button" class="btn-choice ${st.player.buildIndex % builds.length === b.index ? "active" : ""}" style="width:100%;margin-bottom:6px;text-align:left;" data-build-idx="${b.index}" ${!b.unlocked ? "disabled" : ""}>
          ${escapeHtml(b.name)} ${!b.unlocked ? `<small style="color:#9aa0b8;">（Lv.${b.reqLevel}で解放）</small>` : ""}
        </button>
      `).join("");
      openModal(`ビルド選択（${comp.job.name} / Lv.${st.player.level}）`, html);
      document.querySelectorAll("[data-build-idx]").forEach(btn => {
        btn.addEventListener("click", () => {
          st.player.buildIndex = Number(btn.dataset.buildIdx);
          refreshTopScreen();
          openMenuModal("build");
        });
      });
      return;
    }

    // 英霊商店：大きな画像差し込み画面を配置
    if (type === "shop") {
      const ch = st.progress.chapter;
      const potsHtml = DATA.consumables.map(c => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.04);border-radius:8px;">
          <span>${escapeHtml(c.name)} <small style="color:#f4cf72;">(${c.price}G)</small></span>
          <button type="button" class="btn-primary-sm" data-buy-pot="${c.id}">購入</button>
        </div>
      `).join("");

      openModal(`英霊商店（第${ch}章 / G:${st.currencies.gold} / 魂:${st.currencies.souls}）`, `
        <div class="art-placeholder shop-banner-art-lg">
          <img class="art-img hidden" src="assets/img/banner_shop.png" alt="英霊商店メインビジュアル" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
          <span>英霊商店 メイン画像差し込み枠 (assets/img/banner_shop.png)<br>第${ch}章の品揃えを更新中</span>
        </div>
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
          <div><strong>英霊魂の交換（100G → 英霊魂1個）</strong></div>
          <button type="button" id="btn-buy-soul" class="btn-primary-sm">交換</button>
        </div>
        ${potsHtml}
      `);

      document.getElementById("btn-buy-soul")?.addEventListener("click", () => {
        if (st.currencies.gold < 100) return;
        st.currencies.gold -= 100;
        st.currencies.souls += 1;
        refreshTopScreen();
        openMenuModal("shop");
      });

      document.querySelectorAll("[data-buy-pot]").forEach(btn => {
        btn.addEventListener("click", () => {
          const tpl = DATA.consumables.find(c => c.id === btn.dataset.buyPot);
          if (!tpl || st.currencies.gold < tpl.price) return;
          st.currencies.gold -= tpl.price;
          st.consumables[tpl.id] = (st.consumables[tpl.id] || 0) + 1;
          refreshTopScreen();
          openMenuModal("shop");
        });
      });
      return;
    }

    // 英霊の義：大きな画像差し込み画面を配置
    if (type === "gacha") {
      const bannerCls = lastGachaBatch?.tier === "mythic"
        ? "gacha-banner mythic-flash"
        : (lastGachaBatch?.tier === "grand" ? "gacha-banner grand" : "gacha-banner");

      const resultsHtml = lastGachaBatch?.results?.length ? `
        <div class="${bannerCls}" style="margin-top:6px;">
          <strong style="color:#e4be6a;font-size:13px;">${escapeHtml(lastGachaBatch.bannerTitle)}</strong>
          <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">${escapeHtml(lastGachaBatch.bannerSub)}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
          ${lastGachaBatch.results.map(r => `
            <div style="display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,0.05);border-left:3px solid ${r.spirit.star === 3 ? "#f59e0b" : (r.spirit.star === 2 ? "#60a5fa" : "#94a3b8")};">
              <div class="art-placeholder pt-slot-art" style="width:44px;height:58px;">
                <img class="art-img hidden" src="${getSpiritImagePath(r.spirit.id)}" alt="${escapeHtml(r.spirit.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
                <span style="font-size:8px;">${escapeHtml(r.spirit.name)}</span>
              </div>
              <div>
                <b>${"★".repeat(r.spirit.star)} ${escapeHtml(r.spirit.name)}</b>
                <span style="color:#e4be6a;font-size:10px;">${r.isNew ? "NEW!" : `+${r.lb}凸`}</span>
                ${r.overflowStones > 0 ? `<small style="color:#67d4ff;">（石+${r.overflowStones}）</small>` : ""}<br>
                <small style="color:#9aa0b8;">${escapeHtml(r.spirit.trait)}</small>
              </div>
            </div>
          `).join("")}
        </div>
      ` : `<div id="gacha-results-area"></div>`;

      openModal(`英霊の義（英霊魂：${st.currencies.souls}個）`, `
        <div class="art-placeholder gacha-banner-art-lg">
          <img class="art-img hidden" src="assets/img/banner_gacha.png" alt="英霊の義メインビジュアル" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
          <span>英霊の義 メイン画像差し込み枠 (assets/img/banner_gacha.png)<br>深淵に眠る30柱の英霊を召喚（最大10凸）</span>
        </div>
        <p style="color:#9aa0b8;">排出確率：★3 ${CFG.gacha.rates[3]}% / ★2 ${CFG.gacha.rates[2]}% / ★1 ${CFG.gacha.rates[1]}%</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" id="btn-gacha-1" class="btn-secondary-abyss" ${st.currencies.souls < 1 ? "disabled" : ""}>単発召喚 (魂1)</button>
          <button type="button" id="btn-gacha-10" class="btn-primary-abyss" ${st.currencies.souls < 10 ? "disabled" : ""}>10連召喚 (魂10)</button>
        </div>
        ${resultsHtml}
      `);

      const runGacha = count => {
        const res = FG.runGachaBatch(count);
        if (!res.results.length) return;
        lastGachaBatch = res;
        DUNGEON.refreshParty();
        refreshTopScreen();
        openMenuModal("gacha");
      };

      document.getElementById("btn-gacha-1")?.addEventListener("click", () => runGacha(1));
      document.getElementById("btn-gacha-10")?.addEventListener("click", () => runGacha(10));
      return;
    }

    // 図鑑：魔物・ボス・英霊・バイオーム（4タブ）
    if (type === "bestiary") {
      const tabBar = `
        <div class="tab-bar four-cols">
          <button type="button" class="tab-btn ${bestiaryTab === "mobs" ? "active" : ""}" data-b-tab="mobs">魔物</button>
          <button type="button" class="tab-btn ${bestiaryTab === "bosses" ? "active" : ""}" data-b-tab="bosses">ボス</button>
          <button type="button" class="tab-btn ${bestiaryTab === "spirits" ? "active" : ""}" data-b-tab="spirits">英霊(30)</button>
          <button type="button" class="tab-btn ${bestiaryTab === "biomes" ? "active" : ""}" data-b-tab="biomes">バイオーム</button>
        </div>
      `;

      let listBody = "";
      if (bestiaryTab === "mobs") {
        listBody = DATA.mobs.map(m => {
          const seen = Boolean(st.bestiarySeen[m.id]);
          return `
            <div class="card-dark" style="display:flex;gap:8px;align-items:center;">
              <div class="art-placeholder pt-slot-art" style="width:48px;height:48px;">
                <img class="art-img hidden" src="${m.img}" alt="${escapeHtml(m.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
                <span style="font-size:8px;">512×512</span>
              </div>
              <div>
                <b>${seen ? escapeHtml(m.name) : "？？？"}</b>
                <p style="color:#9aa0b8;font-size:11px;margin-top:2px;">${seen ? escapeHtml(m.desc) : "未遭遇の魔物"}</p>
              </div>
            </div>
          `;
        }).join("");
      } else if (bestiaryTab === "bosses") {
        listBody = DATA.bosses.map(b => {
          const seen = Boolean(st.bestiarySeen[b.id]);
          return `
            <div class="card-dark" style="display:flex;gap:8px;align-items:center;">
              <div class="art-placeholder pt-slot-art" style="width:52px;height:52px;">
                <img class="art-img hidden" src="${b.img}" alt="${escapeHtml(b.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
                <span style="font-size:8px;">768×768</span>
              </div>
              <div>
                <b>[第${b.chapter}章] ${seen ? escapeHtml(b.name) : "？？？"}</b>
                <p style="color:#9aa0b8;font-size:11px;margin-top:2px;">${seen ? escapeHtml(b.desc) : "未遭遇の深淵ボス"}</p>
              </div>
            </div>
          `;
        }).join("");
      } else if (bestiaryTab === "biomes") {
        listBody = DATA.biomes.map((bm, idx) => {
          const unlocked = st.progress.chapter >= (idx * 2 + 1) || st.progress.cleared;
          const biomeMobs = DATA.mobs.filter(m => m.biome === bm.id).map(m => m.name).join("・");
          return `
            <div class="card-dark">
              <div class="art-placeholder biome-banner-art">
                <img class="art-img hidden" src="${bm.img}" alt="${escapeHtml(bm.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
                <span>${escapeHtml(bm.name)}バイオーム背景 (${escapeHtml(bm.img)})</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="color:${bm.accent};font-size:13px;">${escapeHtml(bm.name)}エリア</strong>
                <span class="lv-tag">${escapeHtml(bm.chapters)} ${unlocked ? "到達済" : "未到達"}</span>
              </div>
              <p style="color:#cbd5e1;font-size:11px;margin-top:4px;line-height:1.5;">${escapeHtml(bm.desc)}</p>
              <div style="color:#9aa0b8;font-size:10px;margin-top:4px;">主な生息魔物：${escapeHtml(biomeMobs)}</div>
            </div>
          `;
        }).join("");
      } else {
        listBody = DATA.spirits.map(s => {
          const own = st.spiritsOwned[s.id];
          return `
            <div class="card-dark" style="display:flex;gap:8px;align-items:center;">
              <div class="art-placeholder pt-slot-art" style="width:46px;height:60px;">
                <img class="art-img hidden" src="${getSpiritImagePath(s.id)}" alt="${escapeHtml(s.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
                <span style="font-size:8px;">768×1024</span>
              </div>
              <div>
                <b>${"★".repeat(s.star)} ${escapeHtml(s.name)}</b> ${own ? `<small style="color:#e4be6a;">(所持/凸+${own.lb})</small>` : `<small style="color:#64748b;">(未召喚)</small>`}
                <p style="color:#9aa0b8;font-size:11px;margin-top:2px;">${escapeHtml(s.bio)}</p>
              </div>
            </div>
          `;
        }).join("");
      }

      openModal("図鑑", `${tabBar}${listBody}`);
      document.querySelectorAll("[data-b-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
          bestiaryTab = btn.dataset.bTab;
          openMenuModal("bestiary");
        });
      });
      return;
    }

    // 設定・データ管理（タイトルに戻る・管理メニュー・初期化してチュートリアルからやり直し・短い合言葉引継ぎ）
    if (type === "settings") {
      openModal("設定・データ管理", `
        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div style="font-weight:700;color:#e4be6a;">ゲーム進行・画面移動</div>
          <button type="button" id="btn-modal-save" class="btn-primary-abyss">手動セーブを実行</button>
          <button type="button" id="btn-modal-to-title" class="btn-secondary-abyss">タイトルに戻る</button>
          <button type="button" id="btn-modal-transfer" class="btn-secondary-abyss">短い合言葉でデータ引継ぎ</button>
        </div>

        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div style="font-weight:700;color:#e4be6a;">設定管理（サウンド・オート・初期化）</div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;">
            <span>オート戦闘デフォルト</span>
            <button type="button" id="btn-toggle-setting-auto" class="btn-primary-sm">${st.settings.autoBattle ? "ON" : "OFF"}</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;">
            <span>演出・効果音設定</span>
            <button type="button" id="btn-toggle-setting-sound" class="btn-primary-sm">${st.settings.soundEnabled ? "ON" : "OFF"}</button>
          </div>
          <button type="button" id="btn-replay-tutorial" class="btn-ghost-abyss">プロローグ・チュートリアルを見直す</button>
          <button type="button" id="btn-reset-to-tutorial" class="btn-danger-abyss">データを初期化してチュートリアルからやり直す</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;">
          <button type="button" id="btn-modal-terms" class="btn-ghost-abyss">利用規約・免責事項</button>
          <button type="button" id="btn-admin-secret-tap" class="btn-ghost-abyss">システム情報 (ver 1.0)</button>
        </div>
        <div id="admin-panel-container"></div>
      `);

      document.getElementById("btn-modal-save")?.addEventListener("click", () => {
        STATE.saveGame();
        openMenuModal("settings");
      });

      document.getElementById("btn-modal-to-title")?.addEventListener("click", () => {
        if (st.created) STATE.saveGame();
        goToTitleScreen();
      });

      document.getElementById("btn-modal-transfer")?.addEventListener("click", () => openTransferModal());
      document.getElementById("btn-modal-terms")?.addEventListener("click", () => openTermsModal());

      document.getElementById("btn-toggle-setting-auto")?.addEventListener("click", () => {
        st.settings.autoBattle = !st.settings.autoBattle;
        STATE.saveGame();
        openMenuModal("settings");
      });

      document.getElementById("btn-toggle-setting-sound")?.addEventListener("click", () => {
        st.settings.soundEnabled = !st.settings.soundEnabled;
        STATE.saveGame();
        openMenuModal("settings");
      });

      document.getElementById("btn-replay-tutorial")?.addEventListener("click", () => {
        closeModal();
        storyIndex = 0;
        renderStoryStep();
        showScreen("screen-story");
      });

      document.getElementById("btn-reset-to-tutorial")?.addEventListener("click", () => {
        if (!confirm("現在のセーブデータをすべて初期化し、最初のキャラメイク・チュートリアルからやり直しますか？")) return;
        localStorage.removeItem(CFG.storageKey);
        STATE.resetToDefault();
        draftGender = "male";
        draftJobId = DATA.jobs[0].id;
        closeModal();
        renderCreateScreen();
        showScreen("screen-create");
      });

      const secretBtn = document.getElementById("btn-admin-secret-tap");
      if (adminUnlocked) renderAdminPanel();
      secretBtn?.addEventListener("click", () => {
        adminTapCount += 1;
        if (adminTapCount >= 5) {
          adminUnlocked = true;
          renderAdminPanel();
        }
      });
    }
  }

  function renderAdminPanel() {
    const container = document.getElementById("admin-panel-container");
    if (!container) return;
    const st = STATE.get();
    const def = CFG.adminDefaults;
    container.innerHTML = `
      <div class="card-dark" style="margin-top:10px;border-color:#ff5c77;">
        <h4 style="color:#ff8fa0;margin-bottom:6px;">ADMIN DEBUG MODE</h4>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" id="adm-grant-res" class="btn-primary-sm">資源全付与</button>
          <button type="button" id="adm-lv-up" class="btn-primary-sm">Lv+10</button>
          <button type="button" id="adm-grant-enh" class="btn-secondary-abyss">+${def.grantEnhanceLevel}装備付与</button>
          <button type="button" id="adm-jump-floor" class="btn-secondary-abyss">章/階層指定移動</button>
          <button type="button" id="adm-reset-all" class="btn-ghost-sm" style="grid-column:span 2;">全データ初期化</button>
        </div>
      </div>
    `;

    document.getElementById("adm-grant-res")?.addEventListener("click", () => {
      st.currencies.gold += def.gold;
      st.currencies.stones += def.stones;
      st.currencies.souls += def.souls;
      DATA.consumables.forEach(c => {
        st.consumables[c.id] = (st.consumables[c.id] || 0) + def.topPotionCount;
      });
      refreshTopScreen();
      renderAdminPanel();
    });

    document.getElementById("adm-lv-up")?.addEventListener("click", () => {
      st.player.level += 10;
      st.player.statPoints += 30;
      const comp = STATE.getPlayerComputedStats();
      st.player.hp = comp.maxHp;
      st.player.mp = comp.maxMp;
      refreshTopScreen();
    });

    document.getElementById("adm-grant-enh")?.addEventListener("click", () => {
      const enh = def.grantEnhanceLevel || 6;
      const newEq = {
        uid: "eq_adm_" + Date.now(),
        name: `深淵の魔剣+${enh}`,
        slot: "武器",
        rarity: "mythic",
        enhance: enh,
        atk: 45,
        def: 15,
        hp: 120,
        isStaff: false,
        armorType: null
      };
      st.equips.push(newEq);
      STATE.unequipFromAll(newEq.uid);
      st.equippedIds["武器"] = newEq.uid;
      refreshTopScreen();
      renderAdminPanel();
    });

    document.getElementById("adm-jump-floor")?.addEventListener("click", () => {
      const ch = Number(prompt("移動する章 (1〜10):", st.progress.chapter)) || 1;
      const fl = Number(prompt("移動する階層 (例: 1, 10, 100):", st.progress.floor)) || 1;
      st.progress.chapter = Math.max(1, ch);
      st.progress.floor = Math.max(1, fl);
      refreshTopScreen();
      closeModal();
    });

    document.getElementById("adm-reset-all")?.addEventListener("click", () => {
      localStorage.removeItem(CFG.storageKey);
      STATE.resetToDefault();
      closeModal();
      refreshTitleScreen();
      showScreen("screen-title");
    });
  }

  // 短い合言葉のみの引継ぎ画面（JSON文字列は一切表示しない）
  function openTransferModal() {
    const shortPassphrase = STATE.encodePassphrase();
    openModal("合言葉データ引継ぎ", `
      <div class="card-dark">
        <label class="field-label">あなたの短い合言葉（メモ・コピーして保管）</label>
        <input type="text" id="transfer-my-code" class="input-abyss" style="text-align:center;font-size:16px;font-weight:800;letter-spacing:0.12em;color:#f4cf72;" value="${escapeHtml(shortPassphrase)}" readonly />
        <button type="button" id="btn-copy-code" class="btn-secondary-abyss" style="margin-top:8px;">合言葉をコピー</button>
      </div>

      <div class="card-dark">
        <label class="field-label" for="transfer-input-code">復元したい合言葉を入力</label>
        <input type="text" id="transfer-input-code" class="input-abyss" style="text-align:center;font-size:15px;letter-spacing:0.08em;" placeholder="例：ABYSS-XXXXX-XXXXX" />
        <button type="button" id="btn-import-code" class="btn-primary-abyss" style="margin-top:8px;">この合言葉で復元する</button>
      </div>
      <div id="transfer-msg" style="color:#4ade80;font-weight:700;"></div>
    `, { showHome: false });

    document.getElementById("btn-copy-code")?.addEventListener("click", () => {
      const inp = document.getElementById("transfer-my-code");
      inp.select();
      navigator.clipboard?.writeText(inp.value).catch(() => {});
      const msgEl = document.getElementById("transfer-msg");
      if (msgEl) {
        msgEl.style.color = "#4ade80";
        msgEl.textContent = `合言葉「${inp.value}」をコピーしました！`;
      }
    });

    document.getElementById("btn-import-code")?.addEventListener("click", () => {
      const val = document.getElementById("transfer-input-code").value.trim();
      const msgEl = document.getElementById("transfer-msg");
      try {
        STATE.decodePassphrase(val);
        msgEl.style.color = "#4ade80";
        msgEl.textContent = "合言葉からセーブデータを復元しました！";
        refreshTopScreen();
        refreshTitleScreen();
      } catch (e) {
        msgEl.style.color = "#ff6b6b";
        msgEl.textContent = "復元失敗：" + e.message;
      }
    });
  }

  function openTermsModal() {
    openModal("利用規約・免責事項", `
      <p style="line-height:1.65;color:#cbd5e1;">
        本プロトタイプ（abyss -深淵のダンジョン-）はブラウザ動作検証用のデモ版です。<br>
        セーブデータはブラウザの localStorage に保存されます。端末やブラウザのデータ消去により消失する場合があるため、「合言葉データ引継ぎ」機能から定期的に合言葉を控えてください。<br>
        外部著作権素材や個人情報の収集は行いません。
      </p>
    `, { showHome: false });
  }

  // ==================== イベント初期化 ====================
  function init() {
    refreshTitleScreen();

    document.getElementById("btn-start-game")?.addEventListener("click", () => {
      STATE.resetToDefault();
      draftGender = "male";
      draftJobId = DATA.jobs[0].id;
      document.querySelectorAll(".btn-choice[data-gender]").forEach(b => {
        b.classList.toggle("active", b.dataset.gender === "male");
      });
      renderCreateScreen();
      showScreen("screen-create");
    });

    document.getElementById("btn-continue-game")?.addEventListener("click", () => {
      if (STATE.loadGame()) {
        if (STATE.get().created) {
          refreshTopScreen();
          showScreen("screen-top");
        } else {
          renderCreateScreen();
          showScreen("screen-create");
        }
      }
    });

    document.getElementById("btn-title-settings")?.addEventListener("click", () => openMenuModal("settings"));
    document.getElementById("btn-title-terms")?.addEventListener("click", () => openTermsModal());
    document.getElementById("btn-title-transfer")?.addEventListener("click", () => openTransferModal());

    // キャラメイク画面の「タイトル」ボタン
    document.getElementById("btn-create-to-title")?.addEventListener("click", goToTitleScreen);

    // ストーリー画面の「ホーム」ボタン
    document.getElementById("btn-story-home")?.addEventListener("click", goToHomeScreen);

    // ダンジョン画面の「ホーム」ボタン（セーブして安置エリアへ戻る）
    document.getElementById("btn-dungeon-home")?.addEventListener("click", () => {
      DUNGEON.escapeToCamp();
    });

    // モーダルヘッダーの「ホーム」ボタン
    document.getElementById("btn-modal-home")?.addEventListener("click", goToHomeScreen);

    document.querySelectorAll(".btn-choice[data-gender]").forEach(btn => {
      btn.addEventListener("click", () => {
        draftGender = btn.dataset.gender;
        document.querySelectorAll(".btn-choice[data-gender]").forEach(b => b.classList.toggle("active", b === btn));
        renderCreateScreen();
      });
    });

    document.getElementById("btn-confirm-create")?.addEventListener("click", () => {
      const st = STATE.get();
      const rawName = (document.getElementById("input-player-name")?.value || "").trim();
      st.player.name = rawName || "アビス";
      st.player.gender = draftGender;
      st.player.jobId = draftJobId;
      storyIndex = 0;
      renderStoryStep();
      showScreen("screen-story");
    });

    document.getElementById("btn-story-next")?.addEventListener("click", () => {
      if (storyIndex + 1 < DATA.prologueStory.length) {
        storyIndex += 1;
        renderStoryStep();
      } else {
        finishStoryToCamp();
      }
    });

    document.getElementById("btn-story-skip")?.addEventListener("click", () => {
      finishStoryToCamp();
    });

    // 上部ステータスバー右下の設定丸アイコン（イベント伝播を止めて設定モーダルを開く）
    document.getElementById("btn-top-settings-circle")?.addEventListener("click", e => {
      e.stopPropagation();
      openMenuModal("settings");
    });

    // 上段ステータスバーおよび中央主人公立ち絵タップ時はメンバー選択不要で主人公詳細を開く
    document.getElementById("top-status-bar")?.addEventListener("click", () => openMenuModal("heroDetail"));
    document.getElementById("camp-hero-art")?.addEventListener("click", () => openMenuModal("heroDetail"));

    document.querySelectorAll(".bottom-nav-grid .nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        openMenuModal(btn.dataset.modal);
      });
    });

    document.getElementById("btn-enter-dungeon")?.addEventListener("click", () => {
      showScreen("screen-dungeon");
      DUNGEON.start({
        onEscape: () => {
          refreshTopScreen();
          showScreen("screen-top");
        }
      });
    });

    document.getElementById("btn-open-fullmap")?.addEventListener("click", () => {
      openModal("全体マップ", DUNGEON.buildFullMapHtml());
    });

    document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);
    document.getElementById("modal-backdrop")?.addEventListener("click", e => {
      if (e.target.id === "modal-backdrop") closeModal();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
