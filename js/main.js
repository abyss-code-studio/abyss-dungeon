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

  let selectedTargetMode = "player"; // "player" or spiritId
  let bestiaryTab = "mobs"; // "mobs" | "bosses" | "spirits"
  let bagTab = "consumables"; // "consumables" | "key" | "equips"
  let lastGachaBatch = null;

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(sec => {
      sec.classList.toggle("active", sec.id === screenId);
    });
  }

  function openModal(title, bodyHtml) {
    const backdrop = document.getElementById("modal-backdrop");
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = bodyHtml;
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

  // 画像ファイルが存在する場合のみ表示し、未配置時はプレースホルダを維持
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

  // ==================== PT切替ヘルパー（装備・ステータス・ビルド・鍛冶連動） ====================
  function buildTargetSwitcherHtml(currentMode) {
    const st = STATE.get();
    const ownedIds = Object.keys(st.spiritsOwned);
    const spiritOptions = ownedIds.map(id => {
      const sp = DATA.spirits.find(s => s.id === id);
      if (!sp) return "";
      return `<option value="${sp.id}" ${currentMode === sp.id ? "selected" : ""}>${escapeHtml(sp.name)} (★${sp.star})</option>`;
    }).join("");

    return `
      <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <label for="target-unit-select" style="font-size:11px;color:#e4be6a;font-weight:700;">対象メンバー：</label>
        <select id="target-unit-select" class="input-abyss" style="width:auto;flex:1;padding:6px 8px;font-size:12px;">
          <option value="player" ${currentMode === "player" ? "selected" : ""}>主人公：${escapeHtml(st.player.name)}</option>
          ${spiritOptions}
        </select>
      </div>
    `;
  }

  function getSpiritStatsView(spId) {
    const st = STATE.get();
    const sp = DATA.spirits.find(s => s.id === spId) || DATA.spirits[0];
    const job = STATE.getJob(sp.jobId);
    const own = st.spiritsOwned[sp.id] || { count: 1, lb: 0 };
    const lv = st.player.level;
    const mult = 1 + own.lb * 0.12 + (sp.star - 1) * 0.25;
    return {
      spirit: sp,
      job,
      lb: own.lb,
      count: own.count,
      level: lv,
      maxHp: Math.round((job.baseHp + (lv - 1) * 12) * mult),
      maxMp: Math.round((job.baseMp + (lv - 1) * 3) * mult),
      atk: Math.round((job.baseAtk + (lv - 1) * 3.5) * mult),
      def: Math.round((job.baseDef + (lv - 1) * 2) * mult),
      spd: job.spd
    };
  }

  // ==================== 各種モーダル描画 ====================
  function openMenuModal(type, preserveTarget) {
    const st = STATE.get();
    if (!preserveTarget) selectedTargetMode = "player";

    if (type === "status" || type === "heroDetail") {
      if (selectedTargetMode !== "player" && st.spiritsOwned[selectedTargetMode]) {
        const sv = getSpiritStatsView(selectedTargetMode);
        openModal(`英霊詳細・ステータス（${sv.spirit.name}）`, `
          ${buildTargetSwitcherHtml(selectedTargetMode)}
          <div class="card-dark" style="display:flex;gap:10px;align-items:center;">
            <div class="art-placeholder pt-slot-art">
              <img class="art-img hidden" src="${getSpiritImagePath(sv.spirit.id)}" alt="${escapeHtml(sv.spirit.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
              <span>${escapeHtml(sv.spirit.name)}
(768×1024)</span>
            </div>
            <div>
              <strong>${"★".repeat(sv.spirit.star)} ${escapeHtml(sv.spirit.name)}</strong>（${sv.job.name} / Lv.${sv.level} / +${sv.lb}凸）<br>
              <span style="color:#9aa0b8;">HP ${sv.maxHp} / MP ${sv.maxMp} / 攻 ${sv.atk} / 防 ${sv.def} / 速 ${sv.spd}</span><br>
              <small style="color:#c79bff;">特性：${escapeHtml(sv.spirit.trait)}</small><br>
              <small style="color:#cbd5e1;">${escapeHtml(sv.spirit.bio)}</small>
            </div>
          </div>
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
      openModal("主人公詳細＆ステータス", `
        ${buildTargetSwitcherHtml("player")}
        <div class="card-dark" style="display:flex;gap:10px;align-items:center;">
          <div class="art-placeholder pt-slot-art">
            <img class="art-img hidden" src="${getHeroImagePath(st.player.gender, st.player.jobId)}" alt="主人公" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
            <span>${gLabel}・${escapeHtml(comp.job.name)}
(768×1024)</span>
          </div>
          <div style="flex:1;">
            <strong>${escapeHtml(st.player.name)}</strong>（${comp.job.name} / Lv.${st.player.level}）<br>
            <span style="color:#e4be6a;font-size:11px;">ビルド：${escapeHtml(comp.buildName)}</span><br>
            <span style="color:#9aa0b8;">HP ${comp.maxHp} / MP ${comp.maxMp} / 攻 ${comp.atk} / 防 ${comp.def} / 速 ${comp.spd}</span>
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
        <button type="button" id="btn-reset-stats" class="btn-secondary-abyss">ステータス振分を無料リセット</button>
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

    if (type === "equip") {
      const comp = STATE.getPlayerComputedStats();
      const targetJob = selectedTargetMode === "player"
        ? comp.job
        : STATE.getJob((DATA.spirits.find(s => s.id === selectedTargetMode) || DATA.spirits[0]).jobId);

      const slotsHtml = DATA.equipSlots.map(slot => {
        const eqId = st.equippedIds[slot];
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
        const isEquipped = Object.values(st.equippedIds).includes(eq.uid);
        const blockedByShield = eq.slot === "盾" && !targetJob.allowShield;
        const blockedByStaff = eq.isStaff && !targetJob.allowStaff;
        const canEquip = !blockedByShield && !blockedByStaff;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.03);border-radius:8px;">
            <span>[${eq.slot}] ${escapeHtml(eq.name)} +${eq.enhance} ${!canEquip ? `<small style="color:#ff8fa0;">(${targetJob.name}不可)</small>` : ""}</span>
            <button type="button" class="btn-primary-sm" data-equip-uid="${eq.uid}" ${!canEquip ? "disabled" : ""}>${isEquipped ? "装備中" : "装備"}</button>
          </div>
        `;
      }).join("");

      openModal(`装備管理（${targetJob.name}）`, `
        ${buildTargetSwitcherHtml(selectedTargetMode)}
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
          st.equippedIds[btn.dataset.unequip] = null;
          refreshTopScreen();
          openMenuModal("equip", true);
        });
      });

      document.querySelectorAll("[data-equip-uid]").forEach(btn => {
        btn.addEventListener("click", () => {
          const item = st.equips.find(e => e.uid === btn.dataset.equipUid);
          if (item) {
            st.equippedIds[item.slot] = item.uid;
            refreshTopScreen();
            openMenuModal("equip", true);
          }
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
        contentHtml = st.equips.map(eq => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.03);border-radius:8px;">
            <span>[${eq.slot}] <b>${escapeHtml(eq.name)}</b> +${eq.enhance}</span>
            <span style="color:#9aa0b8;font-size:11px;">攻+${eq.atk} 防+${eq.def} HP+${eq.hp}</span>
          </div>
        `).join("");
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

    if (type === "party") {
      const comp = STATE.getPlayerComputedStats();
      const slots = [0, 1, 2, 3].map(idx => {
        if (idx === 0) {
          return `
            <div class="pt-slot-box filled">
              <div class="art-placeholder pt-slot-art">
                <img class="art-img hidden" src="${getHeroImagePath(st.player.gender, st.player.jobId)}" alt="主人公" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
                <span>主人公枠
(768×1024)</span>
              </div>
              <b>${escapeHtml(st.player.name)}</b>
              <span style="color:#9aa0b8;">Lv.${st.player.level} ${escapeHtml(comp.job.name)}</span>
            </div>
          `;
        }
        const spId = st.partySpiritIds[idx - 1];
        if (!spId) {
          return `
            <div class="pt-slot-box">
              <div class="art-placeholder pt-slot-art"><span>空き枠<br>(768×1024)</span></div>
              <span style="color:#64748b;">未編成</span>
            </div>
          `;
        }
        const sv = getSpiritStatsView(spId);
        return `
          <div class="pt-slot-box filled">
            <div class="art-placeholder pt-slot-art">
              <img class="art-img hidden" src="${getSpiritImagePath(spId)}" alt="${escapeHtml(sv.spirit.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
              <span>${escapeHtml(sv.spirit.name)}
(768×1024)</span>
            </div>
            <b>${escapeHtml(sv.spirit.name)}</b>
            <span style="color:#9aa0b8;">Lv.${sv.level} +${sv.lb}凸</span>
          </div>
        `;
      }).join("");

      const ownedIds = Object.keys(st.spiritsOwned);
      const listHtml = ownedIds.length ? ownedIds.map(id => {
        const sv = getSpiritStatsView(id);
        const inPt = st.partySpiritIds.includes(id);
        return `
          <div class="card-dark" style="display:flex;gap:10px;align-items:center;">
            <div class="art-placeholder pt-slot-art">
              <img class="art-img hidden" src="${getSpiritImagePath(id)}" alt="${escapeHtml(sv.spirit.name)}" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
              <span>${escapeHtml(sv.spirit.name)}
(768×1024)</span>
            </div>
            <div style="flex:1;">
              <b>${"★".repeat(sv.spirit.star)} ${escapeHtml(sv.spirit.name)}</b> <small style="color:#e4be6a;">Lv.${sv.level} / ${sv.job.name} / +${sv.lb}凸</small><br>
              <small style="color:#9aa0b8;">HP ${sv.maxHp} / MP ${sv.maxMp} / 攻 ${sv.atk} / 防 ${sv.def} / 速 ${sv.spd}</small><br>
              <small style="color:#c79bff;">${escapeHtml(sv.spirit.trait)}</small>
            </div>
            <button type="button" class="${inPt ? "btn-ghost-sm" : "btn-primary-sm"}" data-toggle-pt="${id}">
              ${inPt ? "外す" : "編成"}
            </button>
          </div>
        `;
      }).join("") : `<p style="color:#9aa0b8;">まだ英霊を召喚していません。「英霊の義」から召喚しましょう。</p>`;

      openModal(`パーティー編成（${1 + st.partySpiritIds.length}/4人）`, `
        <div class="pt-top-slots">${slots}</div>
        ${listHtml}
      `);

      document.querySelectorAll("[data-toggle-pt]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.togglePt;
          const idx = st.partySpiritIds.indexOf(id);
          if (idx >= 0) st.partySpiritIds.splice(idx, 1);
          else if (st.partySpiritIds.length < 3) st.partySpiritIds.push(id);
          DUNGEON.refreshParty();
          openMenuModal("party");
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

    if (type === "forge") {
      const itemsHtml = st.equips.map(eq => {
        const nextLv = Math.min(CFG.forge.maxEnhance, eq.enhance + 1);
        const rule = CFG.forge.levels[nextLv];
        const auraCls = eq.enhance >= 6 ? `aura-${Math.min(10, eq.enhance)}` : "";
        return `
          <div class="card-dark ${auraCls}" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong>${escapeHtml(eq.name)} +${eq.enhance}</strong> [${eq.slot}]<br>
              <small style="color:#9aa0b8;">次強化(+${nextLv})：石${rule.stones} / ${rule.gold}G / 成功${rule.success}% / 降格${rule.demote}%</small>
            </div>
            <div style="display:flex;gap:4px;">
              <button type="button" class="btn-primary-sm" data-enh-uid="${eq.uid}" ${eq.enhance >= 10 ? "disabled" : ""}>強化</button>
              <button type="button" class="btn-ghost-sm" data-dec-uid="${eq.uid}">分解</button>
            </div>
          </div>
        `;
      }).join("");

      openModal(`鍛冶（石:${st.currencies.stones} / G:${st.currencies.gold}）`, `
        ${buildTargetSwitcherHtml(selectedTargetMode)}
        <div id="forge-result-msg" style="color:#e4be6a;font-weight:700;"></div>
        ${itemsHtml}
      `);

      document.getElementById("target-unit-select")?.addEventListener("change", e => {
        selectedTargetMode = e.target.value;
        openMenuModal("forge", true);
      });

      document.querySelectorAll("[data-enh-uid]").forEach(btn => {
        btn.addEventListener("click", () => {
          const res = FG.enhanceEquip(btn.dataset.enhUid);
          openMenuModal("forge", true);
          const msgEl = document.getElementById("forge-result-msg");
          if (msgEl) msgEl.textContent = res.msg;
          refreshTopScreen();
        });
      });

      document.querySelectorAll("[data-dec-uid]").forEach(btn => {
        btn.addEventListener("click", () => {
          const res = FG.decomposeEquip(btn.dataset.decUid);
          openMenuModal("forge", true);
          const msgEl = document.getElementById("forge-result-msg");
          if (msgEl && res) msgEl.textContent = `「${res.name}」を分解：錬成石+${res.gainedStones} / +${res.gainedGold}G`;
          refreshTopScreen();
        });
      });
      return;
    }

    if (type === "shop") {
      const ch = st.progress.chapter;
      const potsHtml = DATA.consumables.map(c => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.04);border-radius:8px;">
          <span>${escapeHtml(c.name)} <small style="color:#f4cf72;">(${c.price}G)</small></span>
          <button type="button" class="btn-primary-sm" data-buy-pot="${c.id}">購入</button>
        </div>
      `).join("");

      openModal(`英霊商店（第${ch}章 / G:${st.currencies.gold} / 魂:${st.currencies.souls}）`, `
        <div class="art-placeholder shop-banner-art">
          <img class="art-img hidden" src="assets/img/banner_shop.png" alt="英霊商店バナー" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
          <span>英霊商店バナー枠 — 第${ch}章品揃え更新中</span>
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
        <div class="art-placeholder gacha-banner-art">
          <img class="art-img hidden" src="assets/img/banner_gacha.png" alt="英霊の義バナー" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
          <span>英霊の義 — 深淵に眠る30柱の英霊を召喚（最大10凸）</span>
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

    if (type === "bestiary") {
      const tabBar = `
        <div class="tab-bar">
          <button type="button" class="tab-btn ${bestiaryTab === "mobs" ? "active" : ""}" data-b-tab="mobs">深淵の魔物</button>
          <button type="button" class="tab-btn ${bestiaryTab === "bosses" ? "active" : ""}" data-b-tab="bosses">深淵のボス</button>
          <button type="button" class="tab-btn ${bestiaryTab === "spirits" ? "active" : ""}" data-b-tab="spirits">英霊(30)</button>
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

    if (type === "settings") {
      openModal("設定・セーブ管理", `
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" id="btn-modal-save" class="btn-primary-abyss">手動セーブを実行</button>
          <button type="button" id="btn-modal-transfer" class="btn-secondary-abyss">合言葉データ引継ぎ</button>
          <button type="button" id="btn-modal-terms" class="btn-ghost-abyss">利用規約・免責事項</button>
          <button type="button" id="btn-admin-secret-tap" class="btn-ghost-abyss">システム情報 (ver 0.9)</button>
        </div>
        <div id="admin-panel-container"></div>
      `);

      document.getElementById("btn-modal-save")?.addEventListener("click", () => {
        STATE.saveGame();
        openMenuModal("settings");
      });
      document.getElementById("btn-modal-transfer")?.addEventListener("click", () => openTransferModal());
      document.getElementById("btn-modal-terms")?.addEventListener("click", () => openTermsModal());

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

  function openTransferModal() {
    openModal("合言葉データ引継ぎ", `
      <label class="field-label">あなたの合言葉コード（コピーして保存）</label>
      <textarea id="transfer-io-area" class="input-abyss" rows="4" style="font-size:11px;">${escapeHtml(STATE.encodePassphrase())}</textarea>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
        <button type="button" id="btn-copy-code" class="btn-secondary-abyss">合言葉をコピー</button>
        <button type="button" id="btn-import-code" class="btn-primary-abyss">合言葉から復元</button>
      </div>
      <div id="transfer-msg" style="color:#4ade80;margin-top:6px;"></div>
    `);

    document.getElementById("btn-copy-code")?.addEventListener("click", () => {
      const area = document.getElementById("transfer-io-area");
      area.select();
      navigator.clipboard?.writeText(area.value).catch(() => {});
      const msgEl = document.getElementById("transfer-msg");
      if (msgEl) msgEl.textContent = "合言葉をコピーしました！";
    });

    document.getElementById("btn-import-code")?.addEventListener("click", () => {
      const val = document.getElementById("transfer-io-area").value.trim();
      const msgEl = document.getElementById("transfer-msg");
      try {
        STATE.decodePassphrase(val);
        msgEl.style.color = "#4ade80";
        msgEl.textContent = "合言葉からデータを復元しました！";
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
        セーブデータはブラウザの localStorage に保存されます。端末やブラウザのデータ消去により消失する場合があるため、「合言葉データ引継ぎ」機能から定期的にコードを控えてください。<br>
        外部著作権素材や個人情報の収集は行いません。
      </p>
    `);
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

    document.getElementById("top-status-bar")?.addEventListener("click", () => openMenuModal("status"));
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
