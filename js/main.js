/* =========================================================
   abyss -深淵のダンジョン- メイン画面制御・UI・モーダル・物語・エンドロール
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  const DUNGEON = window.ABYSS_DUNGEON;
  const FORGE_GACHA = window.ABYSS_FORGE_GACHA;

  let splashTimer = null;
  let selectedCreateJobId = "blade";
  let selectedCreateGender = "male";
  let storyQueue = [];
  let storyIndex = 0;
  let storyReturnMode = "camp";
  let storyContext = null;
  let activeModalType = null;

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(sec => {
      sec.classList.toggle("active", sec.id === screenId);
    });
    if (screenId === "screen-title") {
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playBgm("title");
    } else if (screenId === "screen-top") {
      renderTopScreen();
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playBgm("camp");
    } else if (screenId === "screen-dungeon") {
      if (window.ABYSS_SOUND && DUNGEON && DUNGEON.syncBgm) {
        DUNGEON.syncBgm();
      }
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getHeroPortraitPath(gender, jobId) {
    const g = gender === "female" ? "f" : "m";
    return `assets/img/hero_${g}_${jobId}.png`;
  }

  function getSpiritPortraitPath(spId) {
    return `assets/img/spirit_${spId}.png`;
  }

  function getSpiritBgPath(star) {
    if (star === 3) return "assets/img/spirit_bg_star3.png";
    if (star === 2) return "assets/img/spirit_bg_star2.png";
    return "assets/img/spirit_bg_star1.png";
  }

  function bindImageWithFallback(imgEl, labelEl, src, fallbackText) {
    if (!imgEl) return;
    if (!src) {
      imgEl.classList.add("hidden");
      if (labelEl) {
        labelEl.classList.remove("hidden");
        if (fallbackText) labelEl.textContent = fallbackText;
      }
      return;
    }
    imgEl.onload = () => {
      imgEl.classList.remove("hidden");
      if (labelEl) labelEl.classList.add("hidden");
    };
    imgEl.onerror = () => {
      imgEl.classList.add("hidden");
      if (labelEl) {
        labelEl.classList.remove("hidden");
        if (fallbackText) labelEl.textContent = fallbackText;
      }
    };
    imgEl.src = src;
  }

  function buildSpiritArtHtml(spirit, sizeClass, showEffect) {
    const bgSrc = getSpiritBgPath(spirit.star);
    const spSrc = getSpiritPortraitPath(spirit.id);
    const starClass = `spirit-star-${spirit.star}`;
    const fxHtml = showEffect !== false ? `<div class="spirit-fx-layer ${starClass}"></div>` : "";
    return `
      <div class="spirit-layered-art ${sizeClass || ""} ${starClass}">
        <img class="spirit-layer-bg" src="${bgSrc}" alt="★${spirit.star}背景" onerror="this.style.display='none'" />
        ${fxHtml}
        <img class="spirit-layer-char" src="${spSrc}" alt="${escapeHtml(spirit.name)}" onerror="this.style.opacity='0.18'" />
        <span class="spirit-layer-badge">★${spirit.star} ${escapeHtml(spirit.name)}</span>
      </div>
    `;
  }

  function startSplash() {
    const logoImg = document.getElementById("splash-logo-img");
    const logoText = document.getElementById("splash-logo-text");
    if (logoImg && logoText) {
      logoImg.onload = () => {
        logoImg.classList.remove("hidden");
        logoText.classList.add("hidden");
      };
      logoImg.onerror = () => {
        logoImg.classList.add("hidden");
        logoText.classList.remove("hidden");
      };
    }

    const goTitle = () => {
      if (splashTimer) {
        clearTimeout(splashTimer);
        splashTimer = null;
      }
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.unlockAudio();
      refreshTitleContinueButton();
      showScreen("screen-title");
    };

    document.getElementById("screen-splash")?.addEventListener("click", goTitle);
    splashTimer = setTimeout(goTitle, 1800);
  }

  function refreshTitleContinueButton() {
    const btnCont = document.getElementById("btn-continue-game");
    if (!btnCont) return;
    if (STATE.hasSaveData()) {
      btnCont.classList.remove("hidden");
    } else {
      btnCont.classList.add("hidden");
    }
    const verEl = document.getElementById("title-version-label");
    if (verEl) verEl.textContent = CFG.version;
  }

  function renderCreateJobSelector() {
    const grid = document.getElementById("job-list-grid");
    if (!grid) return;
    grid.innerHTML = DATA.jobs.map(job => {
      const active = job.id === selectedCreateJobId ? "active" : "";
      return `<button type="button" class="job-chip ${active}" data-job="${job.id}">${escapeHtml(job.name)}</button>`;
    }).join("");

    grid.querySelectorAll(".job-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
        selectedCreateJobId = btn.dataset.job;
        updateCreatePreview();
        renderCreateJobSelector();
      });
    });
    updateCreatePreview();
  }

  function updateCreatePreview() {
    const job = STATE.getJob(selectedCreateJobId);
    document.getElementById("job-preview-role").textContent = job.role;
    document.getElementById("job-preview-name").textContent = job.name;
    document.getElementById("job-preview-desc").textContent = job.desc;
    document.getElementById("job-preview-equip").textContent = "装備適正：" + job.equipHint;

    const imgEl = document.getElementById("job-preview-img");
    const lblEl = document.getElementById("job-preview-art-label");
    bindImageWithFallback(
      imgEl,
      lblEl,
      getHeroPortraitPath(selectedCreateGender, job.id),
      `${selectedCreateGender === "female" ? "女性" : "男性"} / ${job.name}`
    );
  }

  function openStorySequence(lines, chapterLabel, returnMode, context) {
    storyQueue = lines || [];
    storyIndex = 0;
    storyReturnMode = returnMode || "camp";
    storyContext = context || null;

    document.getElementById("story-chapter-label").textContent = chapterLabel || "STORY";
    document.getElementById("story-normal-view")?.classList.remove("hidden");
    document.getElementById("story-endroll-view")?.classList.add("hidden");

    const homeBtn = document.getElementById("btn-story-home");
    if (homeBtn) {
      homeBtn.classList.toggle("hidden", returnMode !== "reminiscence");
    }

    showScreen("screen-story");
    if (window.ABYSS_SOUND) {
      window.ABYSS_SOUND.playBgm(returnMode === "ending_talk" ? "ending_talk" : "story");
    }
    renderStoryStep();
  }

  function renderStoryStep() {
    const item = storyQueue[storyIndex];
    if (!item) {
      finishStorySequence();
      return;
    }
    const st = STATE.get();
    const speakerText = item.speaker === "主人公" ? `${st.player.name}（私）` : item.speaker;
    document.getElementById("story-speaker").textContent = speakerText;
    document.getElementById("story-text").textContent = item.text;
    document.getElementById("story-progress").textContent = `${storyIndex + 1} / ${storyQueue.length}`;

    const imgEl = document.getElementById("story-art-img");
    const lblEl = document.getElementById("story-art-label");
    bindImageWithFallback(imgEl, lblEl, item.img, `挿絵：${item.img}`);

    const nextBtn = document.getElementById("btn-story-next");
    if (nextBtn) {
      nextBtn.textContent = storyIndex >= storyQueue.length - 1 ? "完了 ▶" : "次へ ▶";
    }
  }

  function markReminiscenceCleared() {
    const st = STATE.get();
    const rem = st.progress.reminiscenceCleared;
    if (!storyContext) return;
    if (storyContext.kind === "prologue") rem.prologue = true;
    else if (storyContext.kind === "chapter" && storyContext.chapter) rem.chapters[storyContext.chapter] = true;
    else if (storyContext.kind === "ending") rem.ending = true;
    else if (storyContext.kind === "endroll") rem.endroll = true;
    STATE.saveGame();
  }

  function finishStorySequence() {
    markReminiscenceCleared();
    if (storyReturnMode === "prologue_to_camp") {
      const st = STATE.get();
      st.created = true;
      STATE.saveGame();
      showScreen("screen-top");
    } else if (storyReturnMode === "chapter_to_dungeon") {
      showScreen("screen-dungeon");
      DUNGEON.start({
        onEscape: mode => handleDungeonExit(mode),
        onChapterClear: ch => handleChapterClear(ch),
        onEnding: () => handleEndingFlow()
      });
    } else if (storyReturnMode === "ending_talk") {
      openEndrollView(false);
    } else if (storyReturnMode === "endroll") {
      const st = STATE.get();
      st.progress.cleared = true;
      st.progress.floor = Math.max(st.progress.floor, CFG.endlessStartFloor);
      STATE.saveGame();
      showScreen("screen-top");
    } else {
      showScreen("screen-top");
    }
  }

  function openEndrollView(isReminiscence) {
    storyReturnMode = isReminiscence ? "reminiscence" : "endroll";
    storyContext = isReminiscence ? { kind: "endroll" } : { kind: "endroll" };
    document.getElementById("story-chapter-label").textContent = "ENDING CREDITS";
    const homeBtn = document.getElementById("btn-story-home");
    if (homeBtn) homeBtn.classList.toggle("hidden", !isReminiscence);
    document.getElementById("story-normal-view")?.classList.add("hidden");
    document.getElementById("story-endroll-view")?.classList.remove("hidden");
    showScreen("screen-story");
    if (window.ABYSS_SOUND) window.ABYSS_SOUND.playBgm("endroll");
  }

  function handleChapterClear(clearedCh) {
    const lines = DATA.chapterClearStories[clearedCh];
    if (lines && lines.length) {
      openStorySequence(
        lines,
        `第${clearedCh}章 クリア物語`,
        "chapter_to_dungeon",
        { kind: "chapter", chapter: clearedCh }
      );
    } else {
      showScreen("screen-dungeon");
      DUNGEON.start({
        onEscape: mode => handleDungeonExit(mode),
        onChapterClear: ch => handleChapterClear(ch),
        onEnding: () => handleEndingFlow()
      });
    }
  }

  function handleEndingFlow() {
    openStorySequence(
      DATA.endingStory,
      "第10章 深淵の主・結末",
      "ending_talk",
      { kind: "ending" }
    );
  }

  function handleDungeonExit(mode) {
    refreshTitleContinueButton();
    if (mode === "escape") {
      showScreen("screen-title");
    } else {
      showScreen("screen-top");
    }
  }

  function renderTopScreen() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const p = st.player;

    p.hp = Math.min(comp.maxHp, Math.max(1, p.hp || comp.maxHp));
    p.mp = Math.min(comp.maxMp, Math.max(0, p.mp || comp.maxMp));

    const campBgImg = document.getElementById("camp-bg-img");
    const campBgHint = document.getElementById("camp-bg-hint");
    bindImageWithFallback(campBgImg, campBgHint, "assets/img/bg_camp.png", "背景差し込み枠 (assets/img/bg_camp.png)");

    document.getElementById("top-hero-badge").textContent = p.gender === "female" ? "女" : "男";
    document.getElementById("top-player-name").textContent = p.name;
    document.getElementById("top-player-lv").textContent = `Lv.${p.level}`;
    document.getElementById("top-player-job").textContent = comp.job.name;
    document.getElementById("top-player-build").textContent = comp.buildName;

    const hpPct = Math.max(0, Math.min(100, (p.hp / Math.max(1, comp.maxHp)) * 100));
    const mpPct = Math.max(0, Math.min(100, (p.mp / Math.max(1, comp.maxMp)) * 100));
    document.getElementById("top-hp-bar").style.width = hpPct + "%";
    document.getElementById("top-mp-bar").style.width = mpPct + "%";
    document.getElementById("top-hp-text").textContent = `${p.hp}/${comp.maxHp}`;
    document.getElementById("top-mp-text").textContent = `${p.mp}/${comp.maxMp}`;

    document.getElementById("top-gold").textContent = st.currencies.gold;
    document.getElementById("top-stones").textContent = st.currencies.stones;
    document.getElementById("top-souls").textContent = st.currencies.souls;

    const floorLabel = st.progress.cleared
      ? `ENDLESS B${st.progress.floor}F`
      : `第${st.progress.chapter}章 B${st.progress.floor}F`;
    document.getElementById("top-current-floor").textContent = floorLabel;

    const heroImg = document.getElementById("camp-hero-img");
    const heroLbl = document.getElementById("camp-hero-art-label");
    bindImageWithFallback(
      heroImg,
      heroLbl,
      getHeroPortraitPath(p.gender, p.jobId),
      `${p.gender === "female" ? "女性" : "男性"} / ${comp.job.name}`
    );
  }

  function openModal(type, payload) {
    activeModalType = type;
    const backdrop = document.getElementById("modal-backdrop");
    const titleEl = document.getElementById("modal-title");
    const bodyEl = document.getElementById("modal-body");
    if (!backdrop || !titleEl || !bodyEl) return;

    // 英霊の儀・英霊商店は専用BGMへ切替
    if (window.ABYSS_SOUND) {
      if (type === "gacha") window.ABYSS_SOUND.playBgm("ritual");
      else if (type === "shop") window.ABYSS_SOUND.playBgm("shop");
    }

    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();

    if (type === "news") {
      titleEl.textContent = "お知らせ";
      bodyEl.innerHTML = DATA.newsItems.map(n => `
        <div class="list-card">
          <div style="font-size:11px;color:#9aa0b8;">${escapeHtml(n.date)}</div>
          <div style="font-weight:700;margin:4px 0;">${escapeHtml(n.title)}</div>
          <div style="font-size:12px;color:#cbd5e1;line-height:1.5;">${escapeHtml(n.body)}</div>
        </div>
      `).join("");
    } else if (type === "terms") {
      titleEl.textContent = "利用規約・クレジット";
      bodyEl.innerHTML = `
        <div class="list-card">
          <h4>abyss -深淵のダンジョン-（${escapeHtml(CFG.version)}）</h4>
          <p style="font-size:12px;color:#cbd5e1;line-height:1.6;margin-top:6px;">
            制作・デベロッパー：${escapeHtml(CFG.developer)} / ${escapeHtml(CFG.studio)}<br>
            本アプリケーションのセーブデータは端末のブラウザ領域（localStorage）および合言葉連携に保存されます。
          </p>
        </div>
      `;
    } else if (type === "transfer") {
      titleEl.textContent = "連携・引継ぎ（合言葉）";
      const code = STATE.generateTransferCode();
      bodyEl.innerHTML = `
        <div class="list-card">
          <div style="font-size:12px;color:#9aa0b8;margin-bottom:6px;">現在の引継ぎ合言葉</div>
          <div style="font-family:monospace;font-size:15px;font-weight:700;color:#f4cf72;background:#0b0d14;padding:10px;border-radius:8px;border:1px solid #2b3048;text-align:center;">
            ${escapeHtml(code)}
          </div>
          <button type="button" id="btn-copy-transfer" class="btn-secondary-abyss" style="margin-top:8px;width:100%;">合言葉をコピー</button>
        </div>
        <div class="list-card">
          <label class="field-label" for="input-transfer-code">合言葉を入力して連携</label>
          <input type="text" id="input-transfer-code" class="input-abyss" placeholder="ABYSS-XXXXX-XXXXX" />
          <button type="button" id="btn-apply-transfer" class="btn-primary-abyss" style="margin-top:10px;">連携を反映する</button>
          <div id="transfer-result-msg" style="margin-top:8px;font-size:12px;color:#4ade80;"></div>
        </div>
      `;
      setTimeout(() => {
        document.getElementById("btn-copy-transfer")?.addEventListener("click", () => {
          if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
          if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
        });
        document.getElementById("btn-apply-transfer")?.addEventListener("click", () => {
          const val = document.getElementById("input-transfer-code")?.value || "";
          const res = STATE.applyTransferCode(val);
          const msgEl = document.getElementById("transfer-result-msg");
          if (msgEl) {
            msgEl.textContent = res.msg;
            msgEl.style.color = res.ok ? "#4ade80" : "#ff6b6b";
          }
          if (res.ok) renderTopScreen();
        });
      }, 0);
    } else if (type === "settings") {
      titleEl.textContent = "設定・管理・ストーリー回想";
      const rem = st.progress.reminiscenceCleared;
      let chBtns = "";
      for (let c = 1; c <= 9; c++) {
        const doneMark = rem.chapters[c] ? " ★済" : "";
        chBtns += `<button type="button" class="btn-mini rem-ch-btn" data-ch="${c}">第${c}章クリア後${doneMark}</button>`;
      }
      bodyEl.innerHTML = `
        <div class="list-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>サウンド（BGM / SE）</span>
            <button type="button" id="btn-toggle-sound" class="btn-mini">${st.settings.soundEnabled ? "ON" : "OFF"}</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
            <span>オートバトル初期設定</span>
            <button type="button" id="btn-toggle-setting-auto" class="btn-mini">${st.settings.autoBattle ? "ON" : "OFF"}</button>
          </div>
          <button type="button" id="btn-modal-save-now" class="btn-primary-abyss" style="margin-top:12px;">今すぐセーブ</button>
        </div>

        <div class="list-card">
          <h4>ストーリー回想</h4>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
            <button type="button" id="btn-rem-prologue" class="btn-mini">プロローグ${rem.prologue ? " ★済" : ""}</button>
            ${chBtns}
            <button type="button" id="btn-rem-ending" class="btn-mini">第10章結末${rem.ending ? " ★済" : ""}</button>
            <button type="button" id="btn-rem-endroll" class="btn-mini">エンドロール${rem.endroll ? " ★済" : ""}</button>
          </div>
        </div>

        <div class="list-card">
          <h4>管理・デバッグ補助</h4>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
            <button type="button" id="btn-adm-resources" class="btn-mini">+5000G / +100石 / +100魂</button>
            <button type="button" id="btn-adm-lv10" class="btn-mini">Lv+10</button>
            <button type="button" id="btn-adm-reset-all" class="btn-mini" style="border-color:#ef4444;color:#fca5a5;">全データ初期化</button>
          </div>
        </div>
      `;
      setTimeout(() => {
        document.getElementById("btn-toggle-sound")?.addEventListener("click", () => {
          st.settings.soundEnabled = !st.settings.soundEnabled;
          if (window.ABYSS_SOUND) window.ABYSS_SOUND.setEnabled(st.settings.soundEnabled);
          STATE.saveGame();
          openModal("settings");
        });
        document.getElementById("btn-toggle-setting-auto")?.addEventListener("click", () => {
          st.settings.autoBattle = !st.settings.autoBattle;
          STATE.saveGame();
          openModal("settings");
        });
        document.getElementById("btn-modal-save-now")?.addEventListener("click", () => {
          STATE.saveGame();
          if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
          closeModal();
        });
        document.getElementById("btn-rem-prologue")?.addEventListener("click", () => {
          closeModal();
          openStorySequence(DATA.prologueStory, "PROLOGUE（回想）", "reminiscence", { kind: "prologue" });
        });
        bodyEl.querySelectorAll(".rem-ch-btn").forEach(b => {
          b.addEventListener("click", () => {
            const ch = parseInt(b.dataset.ch, 10);
            closeModal();
            openStorySequence(DATA.chapterClearStories[ch] || [], `第${ch}章クリア物語（回想）`, "reminiscence", { kind: "chapter", chapter: ch });
          });
        });
        document.getElementById("btn-rem-ending")?.addEventListener("click", () => {
          closeModal();
          openStorySequence(DATA.endingStory, "第10章 結末（回想）", "reminiscence", { kind: "ending" });
        });
        document.getElementById("btn-rem-endroll")?.addEventListener("click", () => {
          closeModal();
          openEndrollView(true);
        });
        document.getElementById("btn-adm-resources")?.addEventListener("click", () => {
          st.currencies.gold += CFG.adminDefaults.gold;
          st.currencies.stones += CFG.adminDefaults.stones;
          st.currencies.souls += CFG.adminDefaults.souls;
          STATE.saveGame();
          renderTopScreen();
          openModal("settings");
        });
        document.getElementById("btn-adm-lv10")?.addEventListener("click", () => {
          st.player.level += 10;
          st.player.sp += 30;
          const nc = STATE.getPlayerComputedStats();
          st.player.hp = nc.maxHp;
          st.player.mp = nc.maxMp;
          STATE.saveGame();
          renderTopScreen();
          openModal("settings");
        });
        document.getElementById("btn-adm-reset-all")?.addEventListener("click", () => {
          STATE.resetAllData();
          closeModal();
          refreshTitleContinueButton();
          showScreen("screen-title");
        });
      }, 0);
    } else if (type === "status") {
      titleEl.textContent = "冒険者ステータス・スキルツリー";
      const p = st.player;
      const job = comp.job;
      const skillRows = (job.skillTree || []).map(sk => {
        const unlocked = p.level >= sk.lv;
        return `
          <div style="padding:6px 8px;border-radius:6px;background:${unlocked ? "rgba(74,222,128,0.08)" : "rgba(255,255,255,0.03)"};border:1px solid ${unlocked ? "rgba(74,222,128,0.3)" : "#23283d"};margin-bottom:6px;font-size:12px;">
            <strong>Lv.${sk.lv} ${escapeHtml(sk.name)}</strong> <span style="color:#9aa0b8;">[${escapeHtml(sk.type)} / MP:${sk.mp}]</span> ${unlocked ? '<span style="color:#4ade80;">習得済</span>' : '<span style="color:#94a3b8;">未習得</span>'}
            <div style="color:#cbd5e1;font-size:11px;margin-top:2px;">${escapeHtml(sk.desc)}</div>
          </div>
        `;
      }).join("");

      bodyEl.innerHTML = `
        <div class="list-card">
          <div><strong>${escapeHtml(p.name)}</strong>（${p.gender === "female" ? "女性" : "男性"} / Lv.${p.level} / 残りSP: <b style="color:#f4cf72;">${p.sp}</b>）</div>
          <div style="font-size:12px;color:#9aa0b8;margin-top:4px;">職業：${escapeHtml(job.name)}（${escapeHtml(job.role)}） / ビルド：${escapeHtml(comp.buildName)}</div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:8px;font-size:12px;">
            <div>最大HP：<b>${comp.maxHp}</b></div>
            <div>最大MP：<b>${comp.maxMp}</b></div>
            <div>攻撃力：<b>${comp.atk}</b></div>
            <div>防御力：<b>${comp.def}</b></div>
            <div>移動・行動速度：<b>${comp.spd}</b></div>
            <div>次Lv経験値：<b>${p.exp} / ${STATE.getReqExp(p.level)}</b></div>
          </div>
        </div>
        <div class="list-card">
          <h4>能力ポイント割り振り（SP: ${p.sp}）</h4>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:8px;">
            <button type="button" class="btn-mini sp-add-btn" data-stat="vit">体力VIT (+${p.stats.vit})</button>
            <button type="button" class="btn-mini sp-add-btn" data-stat="mnd">精神MND (+${p.stats.mnd})</button>
            <button type="button" class="btn-mini sp-add-btn" data-stat="str">筋力STR (+${p.stats.str})</button>
            <button type="button" class="btn-mini sp-add-btn" data-stat="agi">敏捷AGI (+${p.stats.agi})</button>
          </div>
        </div>
        <div class="list-card">
          <h4>職業スキル・魔法習得ツリー（Lv.1〜Lv.100）</h4>
          <div style="margin-top:8px;">${skillRows}</div>
        </div>
      `;
      setTimeout(() => {
        bodyEl.querySelectorAll(".sp-add-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            if (st.player.sp <= 0) return;
            const k = btn.dataset.stat;
            st.player.stats[k] = (st.player.stats[k] || 0) + 1;
            st.player.sp -= 1;
            const nc = STATE.getPlayerComputedStats();
            st.player.hp = nc.maxHp;
            st.player.mp = nc.maxMp;
            STATE.saveGame();
            renderTopScreen();
            openModal("status");
          });
        });
      }, 0);
    } else if (type === "build") {
      titleEl.textContent = "職業・ビルド切替";
      const job = comp.job;
      const builds = comp.builds;
      bodyEl.innerHTML = `
        <div class="list-card">
          <div class="field-label">職業変更（全10種）</div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:8px;">
            ${DATA.jobs.map(j => `<button type="button" class="btn-mini job-sw-btn ${j.id === job.id ? "active" : ""}" data-jid="${j.id}">${escapeHtml(j.name)}</button>`).join("")}
          </div>
        </div>
        <div class="list-card">
          <div class="field-label">ビルド選択（${escapeHtml(job.role)}）</div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
            ${builds.map((bName, idx) => `<button type="button" class="btn-mini bld-sw-btn ${idx === (st.player.buildIndex % builds.length) ? "active" : ""}" data-bidx="${idx}">${escapeHtml(bName)}</button>`).join("")}
          </div>
        </div>
      `;
      setTimeout(() => {
        bodyEl.querySelectorAll(".job-sw-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            st.player.jobId = btn.dataset.jid;
            st.player.buildIndex = 0;
            const nc = STATE.getPlayerComputedStats();
            st.player.hp = nc.maxHp;
            st.player.mp = nc.maxMp;
            STATE.saveGame();
            renderTopScreen();
            openModal("build");
          });
        });
        bodyEl.querySelectorAll(".bld-sw-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            st.player.buildIndex = parseInt(btn.dataset.bidx, 10) || 0;
            STATE.saveGame();
            renderTopScreen();
            openModal("build");
          });
        });
      }, 0);
    } else if (type === "spirits" || type === "party") {
      titleEl.textContent = type === "party" ? "パーティー編成（最大3体）" : "所持英霊一覧・限界突破";
      const ownedIds = Object.keys(st.spiritsOwned);
      bodyEl.innerHTML = `
        <div class="list-card">
          <div style="font-size:12px;color:#f4cf72;margin-bottom:6px;">現在の編成枠（${st.partySpiritIds.length} / 3）</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${st.partySpiritIds.map(id => {
              const sp = DATA.spirits.find(s => s.id === id);
              return sp ? `<span class="curr-chip soul">★${sp.star} ${escapeHtml(sp.name)}</span>` : "";
            }).join("") || '<span style="font-size:12px;color:#9aa0b8;">未編成</span>'}
          </div>
        </div>
        ${ownedIds.map(id => {
          const sp = DATA.spirits.find(s => s.id === id);
          if (!sp) return "";
          const sv = STATE.getSpiritComputedStats(id);
          const inParty = st.partySpiritIds.includes(id);
          return `
            <div class="list-card" style="display:flex;gap:10px;align-items:center;">
              ${buildSpiritArtHtml(sp, "spirit-thumb", true)}
              <div style="flex:1;min-width:0;">
                <div style="font-weight:700;">★${sp.star} ${escapeHtml(sp.name)} <small style="color:#f4cf72;">+${sv.own.lb || 0}凸</small></div>
                <div style="font-size:11px;color:#9aa0b8;">${escapeHtml(sv.job.name)} / HP:${sv.maxHp} ATK:${sv.atk}</div>
                <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">${escapeHtml(sp.trait)}</div>
                <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
                  <button type="button" class="btn-mini sp-party-toggle" data-spid="${id}">${inParty ? "編成外す" : "編成する"}</button>
                  <button type="button" class="btn-mini sp-lb-btn" data-spid="${id}">限界突破</button>
                  <button type="button" class="btn-mini sp-detail-btn" data-spid="${id}">詳細</button>
                </div>
              </div>
            </div>
          `;
        }).join("")}
      `;
      setTimeout(() => {
        bodyEl.querySelectorAll(".sp-party-toggle").forEach(btn => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.spid;
            const idx = st.partySpiritIds.indexOf(id);
            if (idx >= 0) st.partySpiritIds.splice(idx, 1);
            else if (st.partySpiritIds.length < 3) st.partySpiritIds.push(id);
            STATE.saveGame();
            if (DUNGEON && DUNGEON.refreshParty) DUNGEON.refreshParty();
            openModal(type);
          });
        });
        bodyEl.querySelectorAll(".sp-lb-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const res = FORGE_GACHA.limitBreakSpirit(btn.dataset.spid);
            STATE.saveGame();
            renderTopScreen();
            openModal(type);
            alert(res.msg);
          });
        });
        bodyEl.querySelectorAll(".sp-detail-btn").forEach(btn => {
          btn.addEventListener("click", () => openModal("spirit_detail", { spId: btn.dataset.spid }));
        });
      }, 0);
    } else if (type === "spirit_detail") {
      const sp = DATA.spirits.find(s => s.id === (payload && payload.spId)) || DATA.spirits[0];
      const sv = STATE.getSpiritComputedStats(sp.id);
      titleEl.textContent = `英霊詳細：${sp.name}`;
      bodyEl.innerHTML = `
        <div class="list-card" style="display:flex;gap:12px;align-items:flex-start;">
          ${buildSpiritArtHtml(sp, "spirit-card-lg", true)}
          <div style="flex:1;font-size:12px;line-height:1.55;">
            <div><strong>★${sp.star} ${escapeHtml(sp.name)}</strong>（+${sv.own.lb || 0}凸）</div>
            <div>職業：${escapeHtml(sv.job.name)} / 性別：${escapeHtml(sp.gender)}</div>
            <div>身長/体重：${escapeHtml(sp.height)} / ${escapeHtml(sp.weight)}</div>
            <div>好きなもの：${escapeHtml(sp.favorite)}</div>
            <div style="margin-top:4px;color:#f4cf72;">特性：${escapeHtml(sp.trait)}</div>
          </div>
        </div>
        <div class="list-card">
          <h4>プロフィール・物語設定</h4>
          <p style="font-size:12px;color:#e2e8f0;line-height:1.6;margin-top:4px;">${escapeHtml(sp.bio)}</p>
          <p style="font-size:12px;color:#cbd5e1;line-height:1.6;margin-top:6px;">${escapeHtml(sp.storySetting)}</p>
        </div>
        <div class="list-card">
          <h4>固有スキル・魔法</h4>
          ${(sp.skills || []).map(sk => `<div style="font-size:12px;margin-top:4px;">Lv.${sk.lv} <b>${escapeHtml(sk.name)}</b> <small style="color:#9aa0b8;">[${escapeHtml(sk.type)}]</small></div>`).join("")}
        </div>
      `;
    } else if (type === "equip") {
      titleEl.textContent = "装備管理（7部位）";
      bodyEl.innerHTML = `
        <div class="list-card">
          <h4>現在の装備スロット</h4>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:8px;">
            ${DATA.equipSlots.map(slot => {
              const eq = STATE.getEquipByUid(st.player.equipment[slot]);
              return `<div style="padding:6px;border-radius:6px;background:#0f121d;border:1px solid #262c44;font-size:12px;">
                <span style="color:#9aa0b8;">[${slot}]</span> <b>${eq ? escapeHtml(eq.name) + (eq.enhance ? "+" + eq.enhance : "") : "未装備"}</b>
              </div>`;
            }).join("")}
          </div>
        </div>
        <div class="list-card">
          <h4>所持装備一覧（${st.equips.length}点）</h4>
          ${st.equips.length ? st.equips.map(eq => {
            const isEquipped = st.player.equipment[eq.slot] === eq.uid;
            const rObj = DATA.rarities.find(r => r.key === eq.rarity) || DATA.rarities[0];
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;">
                <div>
                  <span style="color:${rObj.color};font-weight:700;">[${rObj.name}] ${escapeHtml(eq.name)}${eq.enhance ? "+" + eq.enhance : ""}</span>
                  <div style="color:#9aa0b8;font-size:11px;">部位:${eq.slot} / ATK+${eq.atk} DEF+${eq.def} HP+${eq.hp}</div>
                </div>
                <button type="button" class="btn-mini eq-toggle-btn" data-uid="${eq.uid}" data-slot="${eq.slot}">${isEquipped ? "外す" : "装備"}</button>
              </div>
            `;
          }).join("") : '<div style="font-size:12px;color:#9aa0b8;">まだ装備がありません。ダンジョン探索や宝箱で獲得できます。</div>'}
        </div>
      `;
      setTimeout(() => {
        bodyEl.querySelectorAll(".eq-toggle-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const uid = btn.dataset.uid;
            const slot = btn.dataset.slot;
            if (st.player.equipment[slot] === uid) {
              st.player.equipment[slot] = null;
            } else {
              STATE.unequipFromAll(uid);
              st.player.equipment[slot] = uid;
            }
            STATE.saveGame();
            renderTopScreen();
            openModal("equip");
          });
        });
      }, 0);
    } else if (type === "bag") {
      titleEl.textContent = "かばん（回復薬・復活薬・大事なもの）";
      const potHtml = DATA.consumables.map(c => {
        const cnt = st.consumables[c.id] || 0;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;">
            <div><strong>${escapeHtml(c.name)}</strong> <span style="color:#9aa0b8;">所持: ${cnt}個</span></div>
            ${payload && payload.inDungeon && cnt > 0 && c.type !== "revive"
              ? `<button type="button" class="btn-mini dng-use-pot" data-pid="${c.id}">使用</button>`
              : ""}
          </div>
        `;
      }).join("");

      const keyHtml = (st.keyItems || []).map(kName => {
        const info = DATA.keyItemLore[kName] || { subtitle: "大事なもの", story: "深淵の旅路を刻む大切な品。" };
        return `
          <div style="padding:8px;border-radius:8px;background:#0f121d;border:1px solid #2b3048;margin-top:6px;">
            <strong style="color:#f4cf72;">✦ ${escapeHtml(kName)}</strong> <small style="color:#9aa0b8;">(${escapeHtml(info.subtitle)})</small>
            <div style="font-size:11px;color:#cbd5e1;margin-top:3px;line-height:1.5;">${escapeHtml(info.story)}</div>
          </div>
        `;
      }).join("");

      bodyEl.innerHTML = `
        <div class="list-card"><h4>消耗品・回復薬</h4>${potHtml}</div>
        <div class="list-card"><h4>大事なもの</h4>${keyHtml}</div>
      `;
      setTimeout(() => {
        bodyEl.querySelectorAll(".dng-use-pot").forEach(btn => {
          btn.addEventListener("click", () => {
            if (DUNGEON && DUNGEON.useConsumableInDungeon(btn.dataset.pid)) {
              openModal("bag", { inDungeon: true });
            }
          });
        });
      }, 0);
    } else if (type === "forge") {
      titleEl.textContent = "鍛冶屋（強化・分解）";
      bodyEl.innerHTML = `
        <div class="list-card" style="font-size:12px;color:#cbd5e1;">
          所持：<b>${st.currencies.gold}G</b> / 錬成石 <b>${st.currencies.stones}個</b>
        </div>
        ${st.equips.length ? st.equips.map(eq => {
          const nextLv = Math.min(CFG.forge.maxEnhance, eq.enhance + 1);
          const rule = CFG.forge.levels[nextLv];
          return `
            <div class="list-card" style="font-size:12px;">
              <div><strong>${escapeHtml(eq.name)} +${eq.enhance}</strong> <small style="color:#9aa0b8;">(${eq.slot})</small></div>
              ${eq.enhance < CFG.forge.maxEnhance
                ? `<div style="color:#9aa0b8;font-size:11px;margin-top:3px;">次強化(+${nextLv})：石${rule.stones}個 / ${rule.gold}G / 成功率${rule.success}%</div>`
                : `<div style="color:#f4cf72;font-size:11px;margin-top:3px;">最大強化(+10)到達</div>`}
              <div style="display:flex;gap:8px;margin-top:8px;">
                <button type="button" class="btn-mini fg-enh-btn" data-uid="${eq.uid}" ${eq.enhance >= CFG.forge.maxEnhance ? "disabled" : ""}>強化する</button>
                <button type="button" class="btn-mini fg-dec-btn" data-uid="${eq.uid}">分解する</button>
              </div>
            </div>
          `;
        }).join("") : '<div class="list-card" style="font-size:12px;color:#9aa0b8;">強化・分解できる装備がありません。</div>'}
      `;
      setTimeout(() => {
        bodyEl.querySelectorAll(".fg-enh-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const res = FORGE_GACHA.enhanceEquip(btn.dataset.uid);
            STATE.saveGame();
            renderTopScreen();
            openModal("forge");
            alert(res.msg);
          });
        });
        bodyEl.querySelectorAll(".fg-dec-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const res = FORGE_GACHA.decomposeEquip(btn.dataset.uid);
            STATE.saveGame();
            renderTopScreen();
            openModal("forge");
            if (res) alert(`${res.name}を分解し、錬成石+${res.gainedStones}・${res.gainedGold}Gを獲得！`);
          });
        });
      }, 0);
    } else if (type === "shop") {
      titleEl.textContent = "英霊商店";
      bodyEl.innerHTML = `
        <div class="list-card" style="font-size:12px;">所持ゴールド：<b>${st.currencies.gold}G</b></div>
        ${DATA.consumables.map(c => `
          <div class="list-card" style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
            <div>
              <strong>${escapeHtml(c.name)}</strong> <small style="color:#9aa0b8;">(所持:${st.consumables[c.id] || 0})</small>
              <div style="color:#f4cf72;font-size:11px;">価格：${c.price}G</div>
            </div>
            <button type="button" class="btn-mini shop-buy-btn" data-cid="${c.id}">購入</button>
          </div>
        `).join("")}
      `;
      setTimeout(() => {
        bodyEl.querySelectorAll(".shop-buy-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const tpl = DATA.consumables.find(x => x.id === btn.dataset.cid);
            if (!tpl) return;
            if (st.currencies.gold < tpl.price) {
              alert("ゴールドが不足しています！");
              return;
            }
            st.currencies.gold -= tpl.price;
            st.consumables[tpl.id] = (st.consumables[tpl.id] || 0) + 1;
            if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
            STATE.saveGame();
            renderTopScreen();
            openModal("shop");
          });
        });
      }, 0);
    } else if (type === "gacha") {
      titleEl.textContent = "英霊の義（魂召喚）";
      const batch = payload && payload.batch ? payload.batch : null;
      const resHtml = batch && batch.results && batch.results.length
        ? `<div class="list-card" style="border-color:#f4cf72;">
            <div style="font-weight:700;color:#f4cf72;">${escapeHtml(batch.bannerTitle)}</div>
            <div style="font-size:11px;color:#cbd5e1;margin-bottom:8px;">${escapeHtml(batch.bannerSub)}</div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
              ${batch.results.map(r => `
                <div style="padding:6px;border-radius:8px;background:#0c0f19;border:1px solid #2b3048;font-size:11px;">
                  ${buildSpiritArtHtml(r.spirit, "spirit-thumb-sm", true)}
                  <div style="margin-top:4px;"><b>★${r.spirit.star} ${escapeHtml(r.spirit.name)}</b> ${r.isNew ? '<span style="color:#4ade80;">NEW!</span>' : `<span>+${r.lb}凸</span>`}</div>
                </div>
              `).join("")}
            </div>
          </div>`
        : "";

      bodyEl.innerHTML = `
        <div class="list-card" style="font-size:12px;">
          所持英霊魂：<b style="color:#c084fc;">${st.currencies.souls}個</b>（1回：1魂 / 10回：10魂）
        </div>
        <div style="display:flex;gap:8px;margin-bottom:10px;">
          <button type="button" id="btn-gacha-1" class="btn-secondary-abyss" style="flex:1;">1回召喚</button>
          <button type="button" id="btn-gacha-10" class="btn-primary-abyss" style="flex:1;">10回召喚</button>
        </div>
        ${resHtml}
      `;
      setTimeout(() => {
        document.getElementById("btn-gacha-1")?.addEventListener("click", () => {
          if (st.currencies.souls < 1) { alert("英霊魂が足りません"); return; }
          const out = FORGE_GACHA.runGachaBatch(1);
          STATE.saveGame();
          renderTopScreen();
          openModal("gacha", { batch: out });
        });
        document.getElementById("btn-gacha-10")?.addEventListener("click", () => {
          if (st.currencies.souls < 1) { alert("英霊魂が足りません"); return; }
          const out = FORGE_GACHA.runGachaBatch(10);
          STATE.saveGame();
          renderTopScreen();
          openModal("gacha", { batch: out });
        });
      }, 0);
    } else if (type === "bestiary") {
      titleEl.textContent = "深淵図鑑（英霊30体・バイオーム・魔物・ボス）";
      bodyEl.innerHTML = `
        <div class="list-card">
          <h4>英霊図鑑（全30体）</h4>
          ${DATA.spirits.map(sp => {
            const owned = Boolean(st.spiritsOwned[sp.id]);
            return `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.05);font-size:12px;">
              ${buildSpiritArtHtml(sp, "spirit-thumb-sm", true)}
              <div>
                <b>★${sp.star} ${escapeHtml(sp.name)}</b> ${owned ? '<span style="color:#4ade80;">[所持]</span>' : '<span style="color:#94a3b8;">[未所持]</span>'}
                <div style="font-size:11px;color:#cbd5e1;">${escapeHtml(sp.bio)}</div>
              </div>
            </div>`;
          }).join("")}
        </div>
        <div class="list-card">
          <h4>バイオーム（全5種）</h4>
          ${DATA.biomes.map(b => `<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.05);font-size:12px;">
            <b style="color:${b.accent};">${escapeHtml(b.name)}</b> <small style="color:#9aa0b8;">(${escapeHtml(b.chapters)})</small>
            <div style="font-size:11px;color:#cbd5e1;">${escapeHtml(b.desc)}</div>
          </div>`).join("")}
        </div>
        <div class="list-card">
          <h4>魔物・ボス図鑑</h4>
          ${DATA.mobs.concat(DATA.bosses).map(m => `<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.05);font-size:12px;">
            <b>${escapeHtml(m.name)}</b> <small style="color:#9aa0b8;">HP:${m.hp} ATK:${m.atk} DEF:${m.def}</small>
            <div style="font-size:11px;color:#cbd5e1;">${escapeHtml(m.desc)}</div>
          </div>`).join("")}
        </div>
      `;
    } else if (type === "fullmap") {
      titleEl.textContent = "全体マップ";
      bodyEl.innerHTML = DUNGEON ? DUNGEON.buildFullMapHtml() : "";
    }

    backdrop.classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-backdrop")?.classList.add("hidden");
    const prevType = activeModalType;
    activeModalType = null;
    if (prevType === "gacha" || prevType === "shop") {
      const topActive = document.getElementById("screen-top")?.classList.contains("active");
      if (topActive && window.ABYSS_SOUND) {
        window.ABYSS_SOUND.playBgm("camp");
      }
    }
  }

  function bindEvents() {
    document.getElementById("btn-start-game")?.addEventListener("click", () => {
      if (window.ABYSS_SOUND) {
        window.ABYSS_SOUND.unlockAudio();
        window.ABYSS_SOUND.playSe("click");
      }
      renderCreateJobSelector();
      showScreen("screen-create");
    });

    document.getElementById("btn-continue-game")?.addEventListener("click", () => {
      if (window.ABYSS_SOUND) {
        window.ABYSS_SOUND.unlockAudio();
        window.ABYSS_SOUND.playSe("click");
      }
      STATE.loadGame();
      renderTopScreen();
      showScreen("screen-top");
    });

    document.getElementById("btn-create-to-title")?.addEventListener("click", () => {
      showScreen("screen-title");
    });

    document.querySelectorAll(".gender-selector .btn-choice").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".gender-selector .btn-choice").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        selectedCreateGender = btn.dataset.gender || "male";
        updateCreatePreview();
      });
    });

    document.getElementById("btn-confirm-create")?.addEventListener("click", () => {
      if (window.ABYSS_SOUND) {
        window.ABYSS_SOUND.unlockAudio();
        window.ABYSS_SOUND.playSe("click");
      }
      const st = STATE.get();
      const rawName = (document.getElementById("input-player-name")?.value || "").trim();
      st.player.name = rawName || "アビス";
      st.player.gender = selectedCreateGender;
      st.player.jobId = selectedCreateJobId;
      st.player.buildIndex = 0;
      st.player.level = 1;
      st.player.exp = 0;
      st.player.sp = 0;
      st.player.stats = { vit: 0, mnd: 0, str: 0, agi: 0 };
      const comp = STATE.getPlayerComputedStats();
      st.player.hp = comp.maxHp;
      st.player.mp = comp.maxMp;
      st.progress.chapter = 1;
      st.progress.floor = 1;
      st.progress.cleared = false;
      st.progress.clearedChapters = [];
      st.created = true;
      STATE.saveGame();

      openStorySequence(
        DATA.prologueStory,
        "PROLOGUE",
        "prologue_to_camp",
        { kind: "prologue" }
      );
    });

    document.getElementById("btn-story-next")?.addEventListener("click", () => {
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
      storyIndex += 1;
      renderStoryStep();
    });

    document.getElementById("btn-story-skip")?.addEventListener("click", () => {
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
      finishStorySequence();
    });

    document.getElementById("btn-story-home")?.addEventListener("click", () => {
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
      showScreen("screen-top");
    });

    document.getElementById("btn-endroll-finish")?.addEventListener("click", () => {
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
      finishStorySequence();
    });

    document.getElementById("top-status-bar")?.addEventListener("click", e => {
      if (e.target.closest("#btn-top-settings-circle")) return;
      openModal("status");
    });
    document.getElementById("btn-top-settings-circle")?.addEventListener("click", e => {
      e.stopPropagation();
      openModal("settings");
    });
    document.getElementById("camp-hero-art")?.addEventListener("click", () => openModal("status"));

    document.getElementById("btn-title-news")?.addEventListener("click", () => openModal("news"));
    document.getElementById("btn-title-terms")?.addEventListener("click", () => openModal("terms"));
    document.getElementById("btn-title-transfer")?.addEventListener("click", () => openModal("transfer"));
    document.getElementById("btn-top-news")?.addEventListener("click", () => openModal("news"));
    document.getElementById("btn-top-terms")?.addEventListener("click", () => openModal("terms"));
    document.getElementById("btn-top-transfer")?.addEventListener("click", () => openModal("transfer"));

    document.querySelectorAll(".bottom-nav-grid .nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
        openModal(btn.dataset.modal);
      });
    });

    document.getElementById("btn-enter-dungeon")?.addEventListener("click", () => {
      if (window.ABYSS_SOUND) {
        window.ABYSS_SOUND.unlockAudio();
        window.ABYSS_SOUND.playSe("click");
      }
      showScreen("screen-dungeon");
      DUNGEON.start({
        onEscape: mode => handleDungeonExit(mode),
        onChapterClear: ch => handleChapterClear(ch),
        onEnding: () => handleEndingFlow()
      });
    });

    document.getElementById("btn-dungeon-home")?.addEventListener("click", () => {
      if (DUNGEON) DUNGEON.returnToCamp();
    });

    document.getElementById("btn-open-fullmap")?.addEventListener("click", () => {
      openModal("fullmap");
    });

    document.getElementById("btn-dng-bag")?.addEventListener("click", () => {
      openModal("bag", { inDungeon: true });
    });

    document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);
    document.getElementById("btn-modal-home")?.addEventListener("click", () => {
      closeModal();
      const dngActive = document.getElementById("screen-dungeon")?.classList.contains("active");
      if (dngActive && DUNGEON) {
        DUNGEON.returnToCamp();
      } else {
        showScreen("screen-top");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    startSplash();
  });
})();
