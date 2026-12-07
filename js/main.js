/* =========================================================
   abyss -深淵のダンジョン- メインUI・画面遷移・モーダル管理
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  const FORGE_GACHA = window.ABYSS_FORGE_GACHA;
  const DUNGEON = window.ABYSS_DUNGEON;
  const SOUND = window.ABYSS_SOUND;

  let selectedGender = "male";
  let selectedJobId = "blade";
  let storyQueue = [];
  let storyIndex = 0;
  let storyOnComplete = null;
  let isEndrollMode = false;
  let splashTimer = null;
  let adminTapCount = 0;
  let activePartySlot = 0;
  let activeEquipTarget = "player";
  let activeStatusTarget = "player";
  let activeForgeTarget = "player";
  let activeBagTab = "consumables";
  let selectedKeyItemName = null;
  let activeSpiritSort = "rarity";
  let activeBestiaryTab = "mobs";

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function getStoryBgmKey() {
    if (isEndrollMode) return "endroll";
    const labelText = document.getElementById("story-chapter-label")?.textContent || "";
    if (labelText.includes("PROLOGUE") || labelText.includes("プロローグ")) {
      return "story";
    }
    if (labelText.includes("エンディング") || labelText.includes("ENDING")) {
      return "ending_talk";
    }
    return "story";
  }

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach((sec) => {
      sec.classList.toggle("active", sec.id === screenId);
    });
    if (screenId === "screen-top") {
      renderTopScreen();
      if (SOUND) SOUND.playBgm("camp");
    } else if (screenId === "screen-title") {
      updateTitleButtons();
      if (SOUND) SOUND.playBgm("title");
    } else if (screenId === "screen-create") {
      if (SOUND) SOUND.playBgm("title");
    } else if (screenId === "screen-story") {
      if (SOUND) SOUND.playBgm(getStoryBgmKey());
    } else if (screenId === "screen-dungeon") {
      if (SOUND) SOUND.playBgm("dungeon");
    }
  }

  function startSplashSequence() {
    showScreen("screen-splash");
    if (SOUND) SOUND.playBgm("title");
    if (splashTimer) clearTimeout(splashTimer);
    splashTimer = setTimeout(() => {
      showScreen("screen-title");
    }, 2200);
  }

  function updateTitleButtons() {
    const verEl = document.getElementById("title-version-label");
    if (verEl) verEl.textContent = CFG.version;
    const contBtn = document.getElementById("btn-continue-game");
    if (contBtn) {
      contBtn.classList.toggle("hidden", !STATE.hasSaveData());
    }
  }

  function renderJobCreator() {
    const grid = document.getElementById("job-list-grid");
    if (!grid) return;
    grid.innerHTML = DATA.jobs
      .map(
        (j) => `
      <button type="button" class="job-chip ${j.id === selectedJobId ? "active" : ""}" data-job="${j.id}">
        <strong>${escapeHtml(j.name)}</strong>
        <small>${escapeHtml(j.role)}</small>
      </button>
    `,
      )
      .join("");

    grid.querySelectorAll(".job-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        selectedJobId = btn.dataset.job;
        renderJobCreator();
      });
    });

    const job = STATE.getJob(selectedJobId);
    document.getElementById("job-preview-role").textContent = job.role;
    document.getElementById("job-preview-name").textContent = job.name;
    document.getElementById("job-preview-desc").textContent = job.desc;
    document.getElementById("job-preview-equip").textContent =
      "装備適正：" + job.equipHint;

    const imgEl = document.getElementById("job-preview-img");
    const lblEl = document.getElementById("job-preview-art-label");
    const gCode = selectedGender === "female" ? "f" : "m";
    const path = `assets/img/hero_${gCode}_${job.id}.png`;
    if (imgEl) {
      imgEl.onload = () => {
        imgEl.classList.remove("hidden");
        if (lblEl) lblEl.classList.add("hidden");
      };
      imgEl.onerror = () => {
        imgEl.classList.add("hidden");
        if (lblEl) {
          lblEl.classList.remove("hidden");
          lblEl.textContent = `${selectedGender === "female" ? "女性" : "男性"}・${job.name}`;
        }
      };
      imgEl.src = path;
    }
  }

  function renderTopScreen() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const p = st.player;

    document.getElementById("top-hero-badge").textContent =
      p.gender === "female" ? "女" : "男";
    document.getElementById("top-player-name").textContent = p.name;
    document.getElementById("top-player-lv").textContent = `Lv.${p.level}`;
    document.getElementById("top-player-job").textContent = comp.job.name;
    document.getElementById("top-player-build").textContent = comp.buildName;

    const curHp = Math.min(p.hp || comp.maxHp, comp.maxHp);
    const curMp = Math.min(p.mp || comp.maxMp, comp.maxMp);
    document.getElementById("top-hp-bar").style.width =
      `${Math.max(0, (curHp / comp.maxHp) * 100)}%`;
    document.getElementById("top-mp-bar").style.width =
      `${Math.max(0, (curMp / comp.maxMp) * 100)}%`;
    document.getElementById("top-hp-text").textContent =
      `${curHp}/${comp.maxHp}`;
    document.getElementById("top-mp-text").textContent =
      `${curMp}/${comp.maxMp}`;

    document.getElementById("top-gold").textContent = st.currencies.gold;
    document.getElementById("top-stones").textContent = st.currencies.stones;
    document.getElementById("top-souls").textContent = st.currencies.souls;

    document.getElementById("top-current-floor").textContent = st.progress
      .cleared
      ? `ENDLESS B${st.progress.floor}F`
      : `第${st.progress.chapter}章 B${st.progress.floor}F`;

    const campImg = document.getElementById("camp-bg-img");
    const campHint = document.getElementById("camp-bg-hint");
    if (campImg) {
      campImg.onload = () => {
        campImg.classList.remove("hidden");
        if (campHint) campHint.classList.add("hidden");
      };
      campImg.onerror = () => {
        campImg.classList.add("hidden");
        if (campHint) campHint.classList.remove("hidden");
      };
      campImg.src = "assets/img/bg_camp.png";
    }

    const heroImg = document.getElementById("camp-hero-img");
    const heroLbl = document.getElementById("camp-hero-art-label");
    const gCode = p.gender === "female" ? "f" : "m";
    if (heroImg) {
      heroImg.onload = () => {
        heroImg.classList.remove("hidden");
        if (heroLbl) heroLbl.classList.add("hidden");
      };
      heroImg.onerror = () => {
        heroImg.classList.add("hidden");
        if (heroLbl) {
          heroLbl.classList.remove("hidden");
          heroLbl.textContent = `${p.name}（${comp.job.name}）`;
        }
      };
      heroImg.src = `assets/img/hero_${gCode}_${p.jobId}.png`;
    }
  }

  function playStorySequence(label, lines, onComplete, allowHomeBtn) {
    isEndrollMode = false;
    storyQueue = lines || [];
    storyIndex = 0;
    storyOnComplete = onComplete || null;

    document.getElementById("story-chapter-label").textContent =
      label || "STORY";
    document.getElementById("story-normal-view").classList.remove("hidden");
    document.getElementById("story-endroll-view").classList.add("hidden");
    document.getElementById("btn-story-skip").classList.remove("hidden");
    document
      .getElementById("btn-story-home")
      .classList.toggle("hidden", !allowHomeBtn);

    showScreen("screen-story");
    renderCurrentStoryLine();
  }

  function renderCurrentStoryLine() {
    if (!storyQueue.length) {
      finishStorySequence();
      return;
    }
    const line = storyQueue[storyIndex];
    document.getElementById("story-speaker").textContent =
      line.speaker || "語り部";
    document.getElementById("story-text").textContent = line.text || "";
    document.getElementById("story-progress").textContent =
      `${storyIndex + 1} / ${storyQueue.length}`;

    const imgEl = document.getElementById("story-art-img");
    const lblEl = document.getElementById("story-art-label");
    if (imgEl) {
      imgEl.onload = () => {
        imgEl.classList.remove("hidden");
        if (lblEl) lblEl.classList.add("hidden");
      };
      imgEl.onerror = () => {
        imgEl.classList.add("hidden");
        if (lblEl) {
          lblEl.classList.remove("hidden");
          lblEl.textContent = line.img || "挿絵枠";
        }
      };
      imgEl.src = line.img || "assets/img/story_01.png";
    }
  }

  function finishStorySequence() {
    const cb = storyOnComplete;
    storyOnComplete = null;
    if (typeof cb === "function") cb();
  }

  function startEndrollSequence(onDone) {
    const st = STATE.get();
    st.progress.reminiscenceCleared.endroll = true;
    STATE.saveGame();

    isEndrollMode = true;
    storyOnComplete = onDone || (() => showScreen("screen-top"));
    document.getElementById("story-chapter-label").textContent =
      "ENDING CREDITS";
    document.getElementById("story-normal-view").classList.add("hidden");
    document.getElementById("story-endroll-view").classList.remove("hidden");
    document.getElementById("btn-story-skip").classList.add("hidden");
    document.getElementById("btn-story-home").classList.add("hidden");
    showScreen("screen-story");
    if (SOUND) SOUND.playBgm("endroll");
  }

  function launchDungeon() {
    const st = STATE.get();
    if (!st.created) {
      showScreen("screen-create");
      return;
    }
    showScreen("screen-dungeon");

    DUNGEON.start({
      onEscape: () => {
        showScreen("screen-top");
      },
      onChapterClear: (clearedCh) => {
        STATE.get().progress.reminiscenceCleared.chapters[clearedCh] = true;
        STATE.saveGame();
        const lines = DATA.chapterClearStories[clearedCh] || [];
        playStorySequence(
          `第${clearedCh}章 クリア後`,
          lines,
          () => {
            showScreen("screen-top");
          },
          false,
        );
      },
      onEnding: () => {
        STATE.get().progress.reminiscenceCleared.ending = true;
        STATE.saveGame();
        playStorySequence(
          "第10章 エンディング",
          DATA.endingStory,
          () => {
            startEndrollSequence(() => {
              showScreen("screen-top");
            });
          },
          false,
        );
      },
    });
  }

  function renderSpiritShowcaseHtml(spirit, sizeClass) {
    const star = spirit.star || 1;
    const bgPath = `assets/img/spirit_bg_star${star}.png`;
    const spPath = `assets/img/spirit_sp_${spirit.id.replace("sp_", "")}.png`;
    const fxClass = `rarity-fx-star${star}`;
    const starLabel = "★".repeat(star);
    return `
      <div class="spirit-showcase-box ${sizeClass || ""} ${fxClass}">
        <span class="spirit-rarity-tag">${starLabel}</span>
        <img class="spirit-layer-bg" src="${bgPath}" alt="" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />
        <div class="spirit-layer-fx"></div>
        <img class="spirit-layer-portrait" src="${spPath}" alt="${escapeHtml(spirit.name)}" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />
        <span class="spirit-layer-fallback">${escapeHtml(spirit.name)}</span>
      </div>
    `;
  }

  function isReminiscenceUnlocked(itemKey) {
    const st = STATE.get();
    const rem = st.progress.reminiscenceCleared || {};
    if (itemKey === "prologue") return Boolean(rem.prologue || st.created);
    if (itemKey.startsWith("ch_")) {
      const ch = parseInt(itemKey.replace("ch_", ""), 10);
      return Boolean(
        (rem.chapters && rem.chapters[ch]) ||
        (st.progress.clearedChapters || []).includes(ch),
      );
    }
    if (itemKey === "ending") return Boolean(rem.ending || st.progress.cleared);
    if (itemKey === "endroll")
      return Boolean(rem.endroll || st.progress.cleared);
    return false;
  }

  function triggerReminiscencePlayback(itemKey) {
    if (!isReminiscenceUnlocked(itemKey)) {
      if (SOUND) SOUND.playSe("click");
      alert("未クリアの回想です。本編を進めると解放されます。");
      return;
    }
    closeModal();
    if (itemKey === "prologue") {
      playStorySequence(
        "回想：プロローグ",
        DATA.prologueStory,
        () => showScreen("screen-top"),
        true,
      );
    } else if (itemKey.startsWith("ch_")) {
      const ch = parseInt(itemKey.replace("ch_", ""), 10);
      const lines = DATA.chapterClearStories[ch] || [];
      playStorySequence(
        `回想：第${ch}章クリア後`,
        lines,
        () => showScreen("screen-top"),
        true,
      );
    } else if (itemKey === "ending") {
      playStorySequence(
        "回想：第10章エンディング",
        DATA.endingStory,
        () => showScreen("screen-top"),
        true,
      );
    } else if (itemKey === "endroll") {
      startEndrollSequence(() => showScreen("screen-top"));
    }
  }

  function openReminiscenceModal() {
    const entries = [
      { key: "prologue", label: "プロローグ" },
      { key: "ch_1", label: "第1章クリア後" },
      { key: "ch_2", label: "第2章クリア後" },
      { key: "ch_3", label: "第3章クリア後" },
      { key: "ch_4", label: "第4章クリア後" },
      { key: "ch_5", label: "第5章クリア後" },
      { key: "ch_6", label: "第6章クリア後" },
      { key: "ch_7", label: "第7章クリア後" },
      { key: "ch_8", label: "第8章クリア後" },
      { key: "ch_9", label: "第9章クリア後" },
      { key: "ending", label: "第10章エンディング" },
      { key: "endroll", label: "エンドロール" },
    ];

    const listHtml = entries
      .map((item) => {
        const unlocked = isReminiscenceUnlocked(item.key);
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <strong>${escapeHtml(item.label)}</strong>
            <div style="font-size:10px;color:${unlocked ? "#4ade80" : "#94a3b8"};margin-top:2px;">
              ${unlocked ? "解放済み" : "未クリア"}
            </div>
          </div>
        <button
        type="button"
        class="${unlocked ? "btn-primary-sm" : "btn-ghost-sm"}"
        data-reminiscence-key="${item.key}"
        ${unlocked ? "" : 'disabled aria-disabled="true"'}
      >
        ${unlocked ? "再生" : "未クリア"}
      </button>  
        </div>
      `;
      })
      .join("");

    openModal(
      "回想",
      `
      <div style="font-size:11px;color:#cbd5e1;margin-bottom:4px;">
        クリア済みのストーリー・エンディング・エンドロールを振り返り再生できます。
      </div>
      ${listHtml}
    `,
    );

    document.querySelectorAll("[data-reminiscence-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        triggerReminiscencePlayback(btn.dataset.reminiscenceKey);
      });
    });
  }

  function openModal(title, htmlContent) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = htmlContent;
    document.getElementById("modal-backdrop").classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
    if (SOUND) {
      if (document.getElementById("screen-top")?.classList.contains("active")) {
        SOUND.playBgm("camp");
      } else if (
        document.getElementById("screen-dungeon")?.classList.contains("active") &&
        typeof DUNGEON.refreshBgm === "function"
      ) {
        DUNGEON.refreshBgm();
      }
    }
  }

  function openSettingsModal() {
    const st = STATE.get();
    adminTapCount = 0;
    const soundOn = st.settings.soundEnabled !== false;
    openModal(
      "設定・管理",
      `
      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <button type="button" id="set-btn-save" class="btn-secondary-abyss">手動セーブ</button>
        <button type="button" id="set-btn-title" class="btn-ghost-abyss">タイトルに戻る</button>
        <button type="button" id="set-btn-transfer" class="btn-ghost-abyss">連携・引継ぎ</button>
      </div>
      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>オート戦闘デフォルト</span>
          <input type="checkbox" id="set-chk-auto" ${st.settings.autoBattle ? "checked" : ""} />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>BGM・効果音</span>
          <input type="checkbox" id="set-chk-sound" ${soundOn ? "checked" : ""} />
        </label>
        <button type="button" id="set-btn-reminiscence" class="btn-primary-abyss">回想</button>
      </div>
      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <button type="button" id="set-btn-news" class="btn-ghost-abyss">お知らせ</button>
        <button type="button" id="set-btn-terms" class="btn-ghost-abyss">利用規約・免責事項</button>
        <button type="button" id="set-btn-reset" class="btn-danger-abyss">データを初期化してプロローグからやり直す</button>
      </div>
      <div id="set-version-tap" class="card-dark" style="text-align:center;cursor:pointer;">
        <div style="font-size:12px;color:#e4be6a;font-weight:700;">${escapeHtml(CFG.appName)} (${escapeHtml(CFG.version)})</div>
        <div style="font-size:10px;color:#94a3b8;margin-top:2px;">${escapeHtml(CFG.studio)}</div>
      </div>
    `,
    );

    document.getElementById("set-btn-save")?.addEventListener("click", () => {
      STATE.saveGame();
      if (SOUND) SOUND.playSe("click");
      alert("セーブしました。");
    });

    document.getElementById("set-btn-title")?.addEventListener("click", () => {
      STATE.saveGame();
      DUNGEON.stop();
      closeModal();
      showScreen("screen-title");
    });

    document
      .getElementById("set-btn-transfer")
      ?.addEventListener("click", () => {
        openTransferModal();
      });

    document.getElementById("set-chk-auto")?.addEventListener("change", (e) => {
      st.settings.autoBattle = e.target.checked;
      STATE.saveGame();
    });

    document
      .getElementById("set-chk-sound")
      ?.addEventListener("change", (e) => {
        st.settings.soundEnabled = e.target.checked;
        if (SOUND) SOUND.setEnabled(e.target.checked);
        STATE.saveGame();
      });

    document
      .getElementById("set-btn-reminiscence")
      ?.addEventListener("click", () => {
        openReminiscenceModal();
      });

    document.getElementById("set-btn-news")?.addEventListener("click", () => {
      openNewsModal();
    });

    document.getElementById("set-btn-terms")?.addEventListener("click", () => {
      openTermsModal();
    });

    document.getElementById("set-btn-reset")?.addEventListener("click", () => {
      if (confirm("全セーブデータを初期化し、プロローグからやり直しますか？")) {
        DUNGEON.stop();
        STATE.resetAllData();
        closeModal();
        showScreen("screen-create");
      }
    });

    document
      .getElementById("set-version-tap")
      ?.addEventListener("click", () => {
        adminTapCount += 1;
        if (adminTapCount >= 5) {
          adminTapCount = 0;
          openAdminModal();
        }
      });
  }

  function openNewsModal() {
    openModal(
      "お知らせ",
      `
      <div class="card-dark" style="text-align:center;padding:22px 14px;color:#94a3b8;">
        お知らせはありません。
      </div>
    `,
    );
  }

  function openTermsModal() {
    openModal(
      "利用規約・免責事項",
      `
      <div class="card-dark" style="line-height:1.65;color:#cbd5e1;">
        <p><strong>1. データ保存について：</strong> 本作の進行データはご利用の端末内ブラウザ（localStorage）に保存されます。ブラウザのキャッシュ削除や端末初期化にご注意ください。</p>
        <p style="margin-top:8px;"><strong>2. 連携・引継ぎ：</strong> 短い合言葉（ABYSS-XXXXX-XXXXX）によるデータ連携をご利用いただけます。</p>
        <p style="margin-top:8px;"><strong>3. 制作表記：</strong> ${escapeHtml(CFG.appName)} / ${escapeHtml(CFG.studio)}（${escapeHtml(CFG.developer)}）</p>
      </div>
    `,
    );
  }

  function openTransferModal() {
    const code = STATE.generateTransferCode();
    openModal(
      "連携・引継ぎ",
      `
      <div class="card-dark">
        <div class="field-label">現在の合言葉</div>
        <div style="font-size:15px;font-weight:800;color:#fde68a;background:#0b0d15;padding:10px;border-radius:8px;text-align:center;letter-spacing:0.08em;">
          ${escapeHtml(code)}
        </div>
      </div>
      <div class="card-dark">
        <label class="field-label" for="input-transfer-code">合言葉を入力して連携</label>
        <input type="text" id="input-transfer-code" class="input-abyss" placeholder="ABYSS-XXXXX-XXXXX" />
        <button type="button" id="btn-apply-transfer" class="btn-primary-abyss" style="margin-top:10px;">
          合言葉でデータを反映
        </button>
      </div>
    `,
    );
    document
      .getElementById("btn-apply-transfer")
      ?.addEventListener("click", () => {
        const val = document.getElementById("input-transfer-code")?.value || "";
        const res = STATE.applyTransferCode(val);
        alert(res.msg);
        if (res.ok) {
          closeModal();
          if (
            document.getElementById("screen-top").classList.contains("active")
          ) {
            renderTopScreen();
          }
          updateTitleButtons();
        }
      });
  }

  function openAdminModal() {
    const st = STATE.get();
    openModal(
      "Admin モード",
      `
      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <button type="button" id="adm-grant-res" class="btn-primary-sm">ゴールド+10000 / 錬成石+100 / 英霊魂+100</button>
        <button type="button" id="adm-lv-up" class="btn-secondary-abyss">主人公 Lv +10</button>
        <button type="button" id="adm-unlock-all-rem" class="btn-ghost-abyss">全回想を解放</button>
      </div>
    `,
    );
    document.getElementById("adm-grant-res")?.addEventListener("click", () => {
      st.currencies.gold += 10000;
      st.currencies.stones += 100;
      st.currencies.souls += 100;
      STATE.saveGame();
      renderTopScreen();
      alert("資源を付与しました。");
    });
    document.getElementById("adm-lv-up")?.addEventListener("click", () => {
      st.player.level += 10;
      st.player.sp += 30;
      const comp = STATE.getPlayerComputedStats();
      st.player.hp = comp.maxHp;
      st.player.mp = comp.maxMp;
      STATE.saveGame();
      renderTopScreen();
      alert(`Lv.${st.player.level} になりました。`);
    });
    document
      .getElementById("adm-unlock-all-rem")
      ?.addEventListener("click", () => {
        st.progress.reminiscenceCleared.prologue = true;
        st.progress.reminiscenceCleared.ending = true;
        st.progress.reminiscenceCleared.endroll = true;
        for (let c = 1; c <= 9; c++) {
          st.progress.reminiscenceCleared.chapters[c] = true;
        }
        STATE.saveGame();
        alert("全回想を解放しました。");
      });
  }

  function openHeroDetailModal() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const p = st.player;
    const gCode = p.gender === "female" ? "f" : "m";
    const skillsHtml = (comp.job.skillTree || [])
      .map((sk) => {
        const learned = p.level >= sk.lv;
        return `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);opacity:${learned ? "1" : "0.5"};">
          <span><strong>${escapeHtml(sk.name)}</strong> <small>(${escapeHtml(sk.type)} / MP:${sk.mp})</small></span>
          <span style="color:${learned ? "#4ade80" : "#94a3b8"};">${learned ? "習得済" : `Lv.${sk.lv}`}</span>
        </div>`;
      })
      .join("");

    openModal(
      "主人公詳細",
      `
      <div class="card-dark" style="display:flex;gap:12px;align-items:center;">
        <div class="art-placeholder portrait-sm">
          <img class="art-img" src="assets/img/hero_${gCode}_${p.jobId}.png" alt="" onload="this.classList.remove('hidden')" onerror="this.classList.add('hidden')" />
          <span>${escapeHtml(comp.job.name)}</span>
        </div>
        <div>
          <h4 style="font-size:15px;">${escapeHtml(p.name)} <span class="lv-tag">Lv.${p.level}</span></h4>
          <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">性別：${p.gender === "female" ? "女性" : "男性"}（一人称：私）</div>
          <div style="font-size:11px;color:#e4be6a;">職業：${escapeHtml(comp.job.name)} / ${escapeHtml(comp.buildName)}</div>
          <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">HP:${comp.maxHp} / MP:${comp.maxMp} / 攻:${comp.atk} / 防:${comp.def}</div>
        </div>
      </div>
      <div class="card-dark">
        <div class="field-label">スキル・魔法ツリー（Lv.1〜Lv.100）</div>
        ${skillsHtml}
      </div>
    `,
    );
  }

  function openPartyModal() {
    const st = STATE.get();
    const slotsHtml = [0, 1, 2]
      .map((idx) => {
        const spId = st.partySpiritIds[idx];
        if (!spId) {
          return `
          <div class="pt-slot-card ${activePartySlot === idx ? "selected" : ""}" data-pt-slot="${idx}">
            <div class="spirit-showcase-box pt-showcase">
              <span class="spirit-layer-fallback">枠${idx + 1}<br>未編成</span>
            </div>
            <div class="pt-slot-stats">タップで英霊を編成</div>
          </div>`;
        }
        const sv = STATE.getSpiritComputedStats(spId);
        return `
        <div class="pt-slot-card ${activePartySlot === idx ? "selected" : ""}" data-pt-slot="${idx}">
          ${renderSpiritShowcaseHtml(sv.spirit, "pt-showcase")}
          <div class="pt-slot-stats">
            <strong>${escapeHtml(sv.spirit.name)}</strong> (+${sv.own.lb || 0})<br>
            Lv.${sv.level} / ${escapeHtml(sv.job.name)}<br>
            HP:${sv.maxHp} 攻:${sv.atk}
          </div>
        </div>`;
      })
      .join("");

    const ownedIds = Object.keys(st.spiritsOwned);
    const poolHtml = ownedIds
      .map((id) => {
        const sv = STATE.getSpiritComputedStats(id);
        const inPt = st.partySpiritIds.includes(id);
        return `
        <div class="spirit-tile ${inPt ? "in-pt" : ""}" data-assign-spirit="${id}">
          ${renderSpiritShowcaseHtml(sv.spirit, "tile-showcase")}
          <div style="font-size:11px;font-weight:700;margin-top:4px;">${escapeHtml(sv.spirit.name)}</div>
          <div style="font-size:9px;color:#94a3b8;">${inPt ? "編成中" : "タップ編成"}</div>
        </div>`;
      })
      .join("");

    openModal(
      "パーティー編成（同行英霊3枠）",
      `
      <div class="pt-three-slots">${slotsHtml}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
        <span class="field-label" style="margin:0;">枠${activePartySlot + 1} に割り当てる英霊を選択</span>
        <button type="button" id="btn-clear-pt-slot" class="btn-ghost-sm">枠${activePartySlot + 1}を外す</button>
      </div>
      <div class="spirit-grid">${poolHtml}</div>
    `,
    );

    document.querySelectorAll("[data-pt-slot]").forEach((el) => {
      el.addEventListener("click", () => {
        activePartySlot = parseInt(el.dataset.ptSlot, 10);
        openPartyModal();
      });
    });

    document
      .getElementById("btn-clear-pt-slot")
      ?.addEventListener("click", () => {
        st.partySpiritIds[activePartySlot] = null;
        st.partySpiritIds = st.partySpiritIds.filter(Boolean);
        STATE.saveGame();
        openPartyModal();
      });

    document.querySelectorAll("[data-assign-spirit]").forEach((el) => {
      el.addEventListener("click", () => {
        const spId = el.dataset.assignSpirit;
        const existingIdx = st.partySpiritIds.indexOf(spId);
        if (existingIdx !== -1) {
          st.partySpiritIds.splice(existingIdx, 1);
        }
        st.partySpiritIds[activePartySlot] = spId;
        st.partySpiritIds = st.partySpiritIds.filter(Boolean).slice(0, 3);
        STATE.saveGame();
        openPartyModal();
      });
    });
  }

  function openSpiritsListModal() {
    const st = STATE.get();
    let ids = Object.keys(st.spiritsOwned);
    ids.sort((a, b) => {
      const sa = DATA.spirits.find((s) => s.id === a);
      const sb = DATA.spirits.find((s) => s.id === b);
      const oa = st.spiritsOwned[a] || { lb: 0, obtainedOrder: 0 };
      const ob = st.spiritsOwned[b] || { lb: 0, obtainedOrder: 0 };
      if (activeSpiritSort === "lb") return (ob.lb || 0) - (oa.lb || 0);
      if (activeSpiritSort === "order")
        return (oa.obtainedOrder || 0) - (ob.obtainedOrder || 0);
      return (sb ? sb.star : 0) - (sa ? sa.star : 0);
    });

    const cards = ids
      .map((id) => {
        const sv = STATE.getSpiritComputedStats(id);
        return `
        <div class="card-dark" style="display:flex;gap:10px;align-items:center;cursor:pointer;" data-open-spirit="${id}">
          ${renderSpiritShowcaseHtml(sv.spirit, "mini-showcase")}
          <div style="flex:1;">
            <strong>${escapeHtml(sv.spirit.name)}</strong> <span class="lv-tag">+${sv.own.lb || 0}凸</span>
            <div style="font-size:10px;color:#cbd5e1;">Lv.${sv.level} / ${escapeHtml(sv.job.name)}</div>
            <div style="font-size:10px;color:#e4be6a;">${escapeHtml(sv.spirit.trait)}</div>
          </div>
          <span class="detail-hint">詳細 ▶</span>
        </div>`;
      })
      .join("");

    openModal(
      "所持英霊一覧",
      `
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeSpiritSort === "rarity" ? "active" : ""}" data-sp-sort="rarity">レアリティ順</button>
        <button type="button" class="tab-btn ${activeSpiritSort === "lb" ? "active" : ""}" data-sp-sort="lb">限界突破順</button>
        <button type="button" class="tab-btn ${activeSpiritSort === "order" ? "active" : ""}" data-sp-sort="order">獲得順</button>
      </div>
      ${cards || "<p>英霊を召喚しましょう。</p>"}
    `,
    );

    document.querySelectorAll("[data-sp-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSpiritSort = btn.dataset.spSort;
        openSpiritsListModal();
      });
    });
    document.querySelectorAll("[data-open-spirit]").forEach((el) => {
      el.addEventListener("click", () => {
        openSpiritDetailModal(el.dataset.openSpirit);
      });
    });
  }

  function openSpiritDetailModal(spId) {
    const sv = STATE.getSpiritComputedStats(spId);
    const sp = sv.spirit;
    const skillsHtml = (sp.skills || [])
      .map(
        (sk) =>
          `<div style="font-size:11px;padding:3px 0;">Lv.${sk.lv}：<strong>${escapeHtml(sk.name)}</strong> <small>(${escapeHtml(sk.type)})</small></div>`,
      )
      .join("");

    openModal(
      `${sp.name} 詳細`,
      `
      <div class="card-dark" style="text-align:center;">
        ${renderSpiritShowcaseHtml(sp, "detail-showcase")}
        <h4 style="margin-top:8px;font-size:15px;">${escapeHtml(sp.name)} <span class="lv-tag">+${sv.own.lb || 0}/10凸</span></h4>
        <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">
          性別：${escapeHtml(sp.gender)} / 身長：${escapeHtml(sp.height)} / 体重：${escapeHtml(sp.weight)}<br>
          好きなもの：${escapeHtml(sp.favorite)}
        </div>
        <div style="font-size:11px;color:#e4be6a;margin-top:4px;">HP:${sv.maxHp} / MP:${sv.maxMp} / 攻:${sv.atk} / 防:${sv.def}</div>
        <button type="button" id="btn-do-lb" class="btn-primary-sm" style="margin-top:8px;">限界突破する</button>
      </div>
      <div class="card-dark">
        <div class="field-label">プロフィール・物語</div>
        <p style="font-size:11px;line-height:1.55;color:#cbd5e1;">${escapeHtml(sp.bio)}</p>
        <p style="font-size:11px;line-height:1.55;color:#94a3b8;margin-top:6px;">${escapeHtml(sp.storySetting || "")}</p>
      </div>
      <div class="card-dark">
        <div class="field-label">習得スキル・魔法</div>
        ${skillsHtml}
      </div>
    `,
    );

    document.getElementById("btn-do-lb")?.addEventListener("click", () => {
      const res = FORGE_GACHA.limitBreakSpirit(spId);
      alert(res.msg);
      if (res.ok) {
        STATE.saveGame();
        openSpiritDetailModal(spId);
      }
    });
  }

  function getActiveMemberTargets() {
    const st = STATE.get();
    const list = [
      {
        key: "player",
        label: `${st.player.name}（主人公）`,
        eqMap: st.player.equipment,
      },
    ];
    (st.partySpiritIds || []).filter(Boolean).forEach((spId) => {
      const sp = DATA.spirits.find((s) => s.id === spId);
      if (sp) {
        if (!st.spiritEquips[spId]) {
          st.spiritEquips[spId] = {
            頭: null,
            鎧: null,
            腕: null,
            腰: null,
            足: null,
            武器: null,
            盾: null,
          };
        }
        list.push({
          key: spId,
          label: `${sp.name}（同行英霊）`,
          eqMap: st.spiritEquips[spId],
        });
      }
    });
    return list;
  }

  function openEquipModal() {
    const targets = getActiveMemberTargets();
    const curTarget =
      targets.find((t) => t.key === activeEquipTarget) || targets[0];
    activeEquipTarget = curTarget.key;
    const st = STATE.get();

    const targetTabs = targets
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${t.key === activeEquipTarget ? "active" : ""}" data-eq-target="${t.key}">${escapeHtml(t.label)}</button>`,
      )
      .join("");

    const slotsHtml = DATA.equipSlots
      .map((slot) => {
        const uid = curTarget.eqMap[slot];
        const item = STATE.getEquipByUid(uid);
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <small style="color:#94a3b8;">${slot}</small>
            <div><strong>${item ? escapeHtml(item.name) + (item.enhance ? ` +${item.enhance}` : "") : "未装備"}</strong></div>
          </div>
          ${item ? `<button type="button" class="btn-ghost-sm" data-unequip-slot="${slot}">外す</button>` : ""}
        </div>`;
      })
      .join("");

    const invHtml = st.equips
      .map(
        (eq) =>
          `<div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <strong>${escapeHtml(eq.name)}</strong> ${eq.enhance ? `+${eq.enhance}` : ""} <small>[${eq.slot}]</small>
          <div style="font-size:10px;color:#94a3b8;">攻+${eq.atk} 防+${eq.def} HP+${eq.hp}</div>
        </div>
        <button type="button" class="btn-primary-sm" data-equip-uid="${eq.uid}">装備</button>
      </div>`,
      )
      .join("");

    openModal(
      "装備管理",
      `
      <div class="tab-bar">${targetTabs}</div>
      ${slotsHtml}
      <div class="field-label" style="margin-top:6px;">所持装備一覧</div>
      ${invHtml || "<p>ダンジョンや宝箱で装備を獲得できます。</p>"}
    `,
    );

    document.querySelectorAll("[data-eq-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeEquipTarget = btn.dataset.eqTarget;
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-unequip-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        curTarget.eqMap[btn.dataset.unequipSlot] = null;
        STATE.saveGame();
        renderTopScreen();
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-equip-uid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.equipUid;
        const eq = STATE.getEquipByUid(uid);
        if (!eq) return;
        STATE.unequipFromAll(uid);
        curTarget.eqMap[eq.slot] = uid;
        STATE.saveGame();
        renderTopScreen();
        openEquipModal();
      });
    });
  }

  function openBagModal(inDungeonMode) {
    const st = STATE.get();
    if (!selectedKeyItemName && st.keyItems && st.keyItems.length) {
      selectedKeyItemName = st.keyItems[0];
    }

    const tabsHtml = `
      <div class="tab-bar three-cols">
        <button type="button" class="tab-btn ${activeBagTab === "consumables" ? "active" : ""}" data-bag-tab="consumables">消耗品</button>
        <button type="button" class="tab-btn ${activeBagTab === "keyItems" ? "active" : ""}" data-bag-tab="keyItems">大事なもの</button>
        <button type="button" class="tab-btn ${activeBagTab === "equips" ? "active" : ""}" data-bag-tab="equips">装備</button>
      </div>`;

    let bodyHtml = "";
    if (activeBagTab === "consumables") {
      bodyHtml = DATA.consumables
        .map((c) => {
          const cnt = st.consumables[c.id] || 0;
          return `
          <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong>${escapeHtml(c.name)}</strong> ×${cnt}
              <div style="font-size:10px;color:#94a3b8;">回復量/効果：${c.power}</div>
            </div>
            ${inDungeonMode && cnt > 0 ? `<button type="button" class="btn-primary-sm" data-use-pot="${c.id}">使用</button>` : ""}
          </div>`;
        })
        .join("");
    } else if (activeBagTab === "keyItems") {
      const listHtml = (st.keyItems || [])
        .map((k) => {
          const activeSel = k === selectedKeyItemName;
          return `
          <button type="button" class="key-item-chip ${activeSel ? "active" : ""}" data-key-item="${escapeHtml(k)}">
            ${escapeHtml(k)}
          </button>`;
        })
        .join("");
      const lore = selectedKeyItemName
        ? (DATA.keyItemLore[selectedKeyItemName] || { subtitle: "大事なもの", story: "" })
        : { subtitle: "", story: "大事なものはありません。" };
      bodyHtml = `
        <div class="card-dark">
          <div class="field-label">所持大事なもの一覧</div>
          <div class="key-item-list">${listHtml}</div>
        </div>
        <div class="key-item-detail-panel">
          <div class="key-item-detail-title">${escapeHtml(selectedKeyItemName || "未選択")}</div>
          <div class="key-item-detail-sub">${escapeHtml(lore.subtitle)}</div>
          <p class="key-item-detail-story">${escapeHtml(lore.story)}</p>
        </div>
      `;
    } else {
      bodyHtml = (st.equips || [])
        .map((eq) => {
          const rObj = DATA.rarities.find((r) => r.key === eq.rarity) || DATA.rarities[0];
          return `
          <div class="card-dark">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${escapeHtml(eq.name)} ${eq.enhance ? `+${eq.enhance}` : ""}</strong>
              <span style="font-size:10px;color:${escapeHtml(rObj.color)};">${escapeHtml(rObj.name)} / ${escapeHtml(eq.slot)}</span>
            </div>
            <div style="font-size:10px;color:#94a3b8;margin-top:3px;">攻+${eq.atk} / 防+${eq.def} / HP+${eq.hp}</div>
          </div>`;
        })
        .join("") || `<div class="card-dark" style="color:#94a3b8;">所持装備はありません。</div>`;
    }

    openModal("かばん", tabsHtml + bodyHtml);

    document.querySelectorAll("[data-bag-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBagTab = btn.dataset.bagTab;
        openBagModal(inDungeonMode);
      });
    });

    document.querySelectorAll("[data-use-pot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        DUNGEON.useConsumableInDungeon(btn.dataset.usePot);
        openBagModal(true);
      });
    });

    document.querySelectorAll("[data-key-item]").forEach((el) => {
      el.addEventListener("click", () => {
        selectedKeyItemName = el.dataset.keyItem;
        openBagModal(inDungeonMode);
      });
    });
  }

  function openStatusModal() {
    const st = STATE.get();
    const targets = getActiveMemberTargets();
    const curTarget = targets.find((t) => t.key === activeStatusTarget) || targets[0];
    activeStatusTarget = curTarget.key;

    const targetTabs = targets
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${t.key === activeStatusTarget ? "active" : ""}" data-st-target="${t.key}">${escapeHtml(t.label)}</button>`,
      )
      .join("");

    if (activeStatusTarget === "player") {
      const comp = STATE.getPlayerComputedStats();
      const p = st.player;

      const allocRow = (statKey, label) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;">
          <span>${label}：<strong>${p.stats[statKey]}</strong></span>
          <button type="button" class="btn-primary-sm" data-alloc="${statKey}" ${p.sp > 0 ? "" : "disabled"}>+1</button>
        </div>`;

      openModal(
        "ステータス強化",
        `
        <div class="tab-bar">${targetTabs}</div>
        <div class="card-dark">
          <div>Lv.${p.level}（EXP ${p.exp} / ${STATE.getReqExp(p.level)}） / 残りSP：<strong>${p.sp}</strong></div>
          <div style="margin-top:4px;color:#e4be6a;">HP:${comp.maxHp} / MP:${comp.maxMp} / 攻撃:${comp.atk} / 防御:${comp.def} / 速度:${comp.spd}</div>
        </div>
        <div class="card-dark">
          ${allocRow("vit", "VIT（体力・防御）")}
          ${allocRow("mnd", "MND（精神・MP）")}
          ${allocRow("str", "STR（攻撃力）")}
          ${allocRow("agi", "AGI（素早さ）")}
          <button type="button" id="btn-reset-sp" class="btn-ghost-abyss" style="margin-top:8px;">再配分</button>
        </div>
      `,
      );

      document.querySelectorAll("[data-alloc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (p.sp <= 0) return;
          p.stats[btn.dataset.alloc] += 1;
          p.sp -= 1;
          const nextComp = STATE.getPlayerComputedStats();
          p.hp = nextComp.maxHp;
          p.mp = nextComp.maxMp;
          STATE.saveGame();
          renderTopScreen();
          openStatusModal();
        });
      });

      document.getElementById("btn-reset-sp")?.addEventListener("click", () => {
        const refund = p.stats.vit + p.stats.mnd + p.stats.str + p.stats.agi;
        p.stats = { vit: 0, mnd: 0, str: 0, agi: 0 };
        p.sp += refund;
        STATE.saveGame();
        renderTopScreen();
        openStatusModal();
      });
    } else {
      const sv = STATE.getSpiritComputedStats(activeStatusTarget);
      openModal(
        "ステータス強化",
        `
        <div class="tab-bar">${targetTabs}</div>
        <div class="card-dark" style="display:flex;gap:10px;align-items:center;">
          ${renderSpiritShowcaseHtml(sv.spirit, "mini-showcase")}
          <div>
            <strong>${escapeHtml(sv.spirit.name)}</strong> <span class="lv-tag">Lv.${sv.level}</span>
            <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">職業：${escapeHtml(sv.job.name)} / 限界突破：+${sv.own.lb || 0}凸</div>
            <div style="font-size:11px;color:#e4be6a;margin-top:4px;">HP:${sv.maxHp} / MP:${sv.maxMp} / 攻撃:${sv.atk} / 防御:${sv.def} / 速度:${sv.spd}</div>
          </div>
        </div>
        <div class="card-dark">
          <div class="field-label">英霊特性</div>
          <div style="font-size:11px;color:#cbd5e1;">${escapeHtml(sv.spirit.trait)}</div>
        </div>
      `,
      );
    }

    document.querySelectorAll("[data-st-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeStatusTarget = btn.dataset.stTarget;
        openStatusModal();
      });
    });
  }

  function openBuildModal() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const listHtml = comp.builds
      .map(
        (bName, idx) => `
      <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <strong>${escapeHtml(bName)}</strong>
          <div style="font-size:10px;color:#94a3b8;">${escapeHtml(comp.job.name)} 適正ビルド</div>
        </div>
        <button type="button" class="${st.player.buildIndex === idx ? "btn-ghost-sm" : "btn-primary-sm"}" data-build-idx="${idx}">
          ${st.player.buildIndex === idx ? "選択中" : "切替"}
        </button>
      </div>
    `,
      )
      .join("");

    openModal("ビルド選択", listHtml);
    document.querySelectorAll("[data-build-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.player.buildIndex = parseInt(btn.dataset.buildIdx, 10);
        STATE.saveGame();
        renderTopScreen();
        openBuildModal();
      });
    });
  }

  function openForgeModal() {
    const st = STATE.get();
    const targets = getActiveMemberTargets();
    const curTarget = targets.find((t) => t.key === activeForgeTarget) || targets[0];
    activeForgeTarget = curTarget.key;

    const targetTabs = targets
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${t.key === activeForgeTarget ? "active" : ""}" data-fg-target="${t.key}">${escapeHtml(t.label)}</button>`,
      )
      .join("");

    const memberEquippedUids = new Set(
      Object.values(curTarget.eqMap || {}).filter(Boolean),
    );
    const anyEquippedUids = new Set();
    Object.values(st.player.equipment || {}).forEach((u) => u && anyEquippedUids.add(u));
    Object.values(st.spiritEquips || {}).forEach((map) => {
      Object.values(map || {}).forEach((u) => u && anyEquippedUids.add(u));
    });

    const filtered = st.equips.filter((eq) => {
      if (activeForgeFilter === "equipped") return memberEquippedUids.has(eq.uid);
      if (activeForgeFilter === "unequipped") return !anyEquippedUids.has(eq.uid);
      return true;
    });

    const listHtml = filtered
      .map((eq) => {
        const rule = CFG.forge.levels[eq.enhance + 1];
        const isOnTarget = memberEquippedUids.has(eq.uid);
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <strong>${escapeHtml(eq.name)} +${eq.enhance}</strong> <small>[${eq.slot}]</small>
            ${isOnTarget ? `<span class="lv-tag" style="margin-left:4px;">装備中</span>` : ""}
            <div style="font-size:10px;color:#94a3b8;">
              ${rule ? `次強化：石${rule.stones} / ${rule.gold}G（成功率${rule.success}%）` : "最大強化到達"}
            </div>
          </div>
          <div style="display:flex;gap:4px;">
            ${rule ? `<button type="button" class="btn-primary-sm" data-forge-enh="${eq.uid}">強化</button>` : ""}
            <button type="button" class="btn-ghost-sm" data-forge-dec="${eq.uid}">分解</button>
          </div>
        </div>`;
      })
      .join("");

    openModal(
      "鍛冶（強化・分解）",
      `
      <div class="tab-bar">${targetTabs}</div>
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeForgeFilter === "all" ? "active" : ""}" data-fg-filter="all">すべて</button>
        <button type="button" class="tab-btn ${activeForgeFilter === "equipped" ? "active" : ""}" data-fg-filter="equipped">装備中</button>
        <button type="button" class="tab-btn ${activeForgeFilter === "unequipped" ? "active" : ""}" data-fg-filter="unequipped">未装備</button>
      </div>
      ${listHtml || "<p>対象装備がありません。</p>"}
    `,
    );

    document.querySelectorAll("[data-fg-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeForgeTarget = btn.dataset.fgTarget;
        openForgeModal();
      });
    });
    document.querySelectorAll("[data-fg-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeForgeFilter = btn.dataset.fgFilter;
        openForgeModal();
      });
    });
    document.querySelectorAll("[data-forge-enh]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = FORGE_GACHA.enhanceEquip(btn.dataset.forgeEnh);
        alert(res.msg);
        STATE.saveGame();
        renderTopScreen();
        openForgeModal();
      });
    });
    document.querySelectorAll("[data-forge-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = FORGE_GACHA.decomposeEquip(btn.dataset.forgeDec);
        if (res)
          alert(
            `${res.name}を分解し、錬成石+${res.gainedStones} / ${res.gainedGold}Gを獲得`,
          );
        STATE.saveGame();
        renderTopScreen();
        openForgeModal();
      });
    });
  }

  function openShopModal() {
    const st = STATE.get();
    const itemsHtml = DATA.consumables
      .map((c) => {
        const cnt = st.consumables[c.id] || 0;
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <strong>${escapeHtml(c.name)}</strong> <small>(所持:${cnt})</small>
            <div style="font-size:10px;color:#e4be6a;">価格：${c.price}G</div>
          </div>
          <button type="button" class="btn-primary-sm" data-buy-pot="${c.id}" ${st.currencies.gold >= c.price ? "" : "disabled"}>購入</button>
        </div>`;
      })
      .join("");

    openModal(
      "英霊商店",
      `
      <div class="art-placeholder shop-banner-art-lg">
        <img class="art-img" src="assets/img/banner_shop.png" alt="英霊商店" onload="this.classList.remove('hidden')" onerror="this.classList.add('hidden')" />
        <span>英霊商店バナー (assets/img/banner_shop.png)</span>
      </div>
      <div class="card-dark">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span>英霊魂交換（150G → 英霊魂1個）</span>
          <button type="button" id="btn-buy-soul" class="btn-primary-sm" ${st.currencies.gold >= 150 ? "" : "disabled"}>交換</button>
        </div>
      </div>
      ${itemsHtml}
    `,
    );

    document.getElementById("btn-buy-soul")?.addEventListener("click", () => {
      if (st.currencies.gold < 150) return;
      st.currencies.gold -= 150;
      st.currencies.souls += 1;
      STATE.saveGame();
      renderTopScreen();
      openShopModal();
    });

    document.querySelectorAll("[data-buy-pot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = DATA.consumables.find((x) => x.id === btn.dataset.buyPot);
        if (!c || st.currencies.gold < c.price) return;
        st.currencies.gold -= c.price;
        st.consumables[c.id] = (st.consumables[c.id] || 0) + 1;
        STATE.saveGame();
        renderTopScreen();
        openShopModal();
      });
    });
  }

  function openGachaModal(batchRes) {
    const st = STATE.get();
    let bannerHtml = `
      <div class="gacha-banner">
        <strong>英霊の義（★3: 6% / ★2: 30% / ★1: 64%）</strong>
        <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">所持英霊魂：${st.currencies.souls}個</div>
      </div>`;

    let resultsHtml = "";
    if (batchRes && batchRes.results && batchRes.results.length) {
      const tierCls =
        batchRes.tier === "mythic"
          ? "mythic-flash"
          : batchRes.tier === "grand"
            ? "grand"
            : "";
      bannerHtml = `
        <div class="gacha-banner ${tierCls}">
          <strong>${escapeHtml(batchRes.bannerTitle)}</strong>
          <div style="font-size:11px;color:#fde68a;margin-top:2px;">${escapeHtml(batchRes.bannerSub)}</div>
        </div>`;
      resultsHtml =
        `<div class="spirit-grid" style="margin-top:8px;">` +
        batchRes.results
          .map(
            (r) => `
        <div class="spirit-tile">
          ${renderSpiritShowcaseHtml(r.spirit, "tile-showcase")}
          <div style="font-size:11px;font-weight:700;margin-top:4px;">${escapeHtml(r.spirit.name)}</div>
          <div style="font-size:9px;color:#4ade80;">${r.isNew ? "NEW!" : `+${r.lb}凸`}</div>
        </div>
      `,
          )
          .join("") +
        `</div>`;
    }

    openModal(
      "英霊の義",
      `
      <div class="art-placeholder gacha-banner-art-lg">
        <img class="art-img" src="assets/img/banner_gacha.png" alt="英霊の義" onload="this.classList.remove('hidden')" onerror="this.classList.add('hidden')" />
        <span>英霊の義バナー (assets/img/banner_gacha.png)</span>
      </div>
      ${bannerHtml}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
        <button type="button" id="btn-gacha-1" class="btn-primary-abyss" ${st.currencies.souls >= 1 ? "" : "disabled"}>単発（魂1）</button>
        <button type="button" id="btn-gacha-10" class="btn-secondary-abyss" ${st.currencies.souls >= 10 ? "" : "disabled"}>10連（魂10）</button>
      </div>
      ${resultsHtml}
    `,
    );

    document.getElementById("btn-gacha-1")?.addEventListener("click", () => {
      const res = FORGE_GACHA.runGachaBatch(1);
      STATE.saveGame();
      renderTopScreen();
      openGachaModal(res);
    });
    document.getElementById("btn-gacha-10")?.addEventListener("click", () => {
      const res = FORGE_GACHA.runGachaBatch(10);
      STATE.saveGame();
      renderTopScreen();
      openGachaModal(res);
    });
  }

  function openBestiaryModal() {
    let bodyHtml = "";
    if (activeBestiaryTab === "mobs") {
      bodyHtml = DATA.mobs
        .map(
          (m) => `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;">
          <div class="art-placeholder bestiary-thumb">
            <img class="art-img" src="${escapeHtml(m.img)}" alt="${escapeHtml(m.name)}" onload="this.classList.remove('hidden')" onerror="this.classList.add('hidden')" />
            <span>${escapeHtml(m.name)}</span>
          </div>
          <div style="flex:1;min-width:0;">
            <strong>${escapeHtml(m.name)}</strong> <small>[${escapeHtml(m.biome)}]</small>
            <div style="font-size:10px;color:#e4be6a;margin-top:2px;">HP:${m.hp} / 攻:${m.atk} / 防:${m.def}</div>
            <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(m.desc)}</p>
            <p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(m.lore || "")}</p>
            <div style="font-size:10px;color:#93c5fd;margin-top:3px;">SE設計：${escapeHtml(m.soundNote || "")}</div>
          </div>
        </div>`,
        )
        .join("");
    } else if (activeBestiaryTab === "bosses") {
      bodyHtml = DATA.bosses
        .map(
          (b) => `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;">
          <div class="art-placeholder bestiary-thumb">
            <img class="art-img" src="${escapeHtml(b.img)}" alt="${escapeHtml(b.name)}" onload="this.classList.remove('hidden')" onerror="this.classList.add('hidden')" />
            <span>${escapeHtml(b.name)}</span>
          </div>
          <div style="flex:1;min-width:0;">
            <span class="boss-tag">第${b.chapter}章</span> <strong>${escapeHtml(b.name)}</strong>
            <div style="font-size:10px;color:#fca5a5;margin-top:2px;">HP:${b.hp} / 攻:${b.atk} / 防:${b.def} / 鍵：${escapeHtml(b.keyItem)}</div>
            <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(b.desc)}</p>
            <p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(b.lore || "")}</p>
            <div style="font-size:10px;color:#93c5fd;margin-top:3px;">SE設計：${escapeHtml(b.soundNote || "")}</div>
          </div>
        </div>`,
        )
        .join("");
    } else if (activeBestiaryTab === "biomes") {
      bodyHtml = DATA.biomes
        .map((bm) => {
          const thumbs = (bm.imgs || [])
            .map(
              (p) =>
                `<div class="art-placeholder biome-thumb"><img class="art-img" src="${escapeHtml(p)}" alt="${escapeHtml(bm.name)}" onload="this.classList.remove('hidden')" onerror="this.classList.add('hidden')" /><span>${escapeHtml(bm.name)}</span></div>`,
            )
            .join("");
          return `
          <div class="card-dark">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="color:${escapeHtml(bm.accent)};">${escapeHtml(bm.name)}</strong>
              <span style="font-size:10px;color:#94a3b8;">${escapeHtml(bm.chapters)}</span>
            </div>
            <div class="biome-thumb-row" style="margin-top:6px;">${thumbs}</div>
            <p style="font-size:11px;color:#cbd5e1;margin-top:6px;line-height:1.45;">${escapeHtml(bm.desc)}</p>
            <p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(bm.lore || "")}</p>
            <div style="font-size:10px;color:#93c5fd;margin-top:3px;">環境音設計：${escapeHtml(bm.soundNote || "")}</div>
          </div>`;
        })
        .join("");
    } else if (activeBestiaryTab === "jobs") {
      bodyHtml = DATA.jobs
        .map(
          (j) => `
        <div class="card-dark">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${escapeHtml(j.name)}</strong>
            <span class="role-badge">${escapeHtml(j.role)}</span>
          </div>
          <div style="font-size:10px;color:#e4be6a;margin-top:3px;">${escapeHtml(j.equipHint)}</div>
          <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(j.desc)}</p>
          <p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(j.lore || "")}</p>
          <div style="font-size:10px;color:#93c5fd;margin-top:3px;">SE設計：${escapeHtml(j.soundNote || "")}</div>
        </div>`,
        )
        .join("");
    } else {
      bodyHtml = DATA.spirits
        .map(
          (sp) => `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;">
          ${renderSpiritShowcaseHtml(sp, "mini-showcase")}
          <div style="flex:1;min-width:0;">
            <strong>${escapeHtml(sp.name)}</strong> <span style="font-size:10px;color:#fbbf24;">${"★".repeat(sp.star)}</span>
            <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">性別：${escapeHtml(sp.gender)} / ${escapeHtml(sp.height)} / ${escapeHtml(sp.weight)} / 好物：${escapeHtml(sp.favorite)}</div>
            <div style="font-size:10px;color:#e4be6a;margin-top:2px;">特性：${escapeHtml(sp.trait)}</div>
            <p style="font-size:10px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(sp.bio)}</p>
            <p style="font-size:10px;color:#94a3b8;margin-top:2px;line-height:1.4;">${escapeHtml(sp.storySetting || "")}</p>
          </div>
        </div>`,
        )
        .join("");
    }

    openModal(
      "深淵図鑑",
      `
      <div class="tab-bar five-cols">
        <button type="button" class="tab-btn ${activeBestiaryTab === "mobs" ? "active" : ""}" data-best-tab="mobs">魔物</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "bosses" ? "active" : ""}" data-best-tab="bosses">ボス</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "biomes" ? "active" : ""}" data-best-tab="biomes">領域</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "jobs" ? "active" : ""}" data-best-tab="jobs">職業</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "spirits" ? "active" : ""}" data-best-tab="spirits">英霊</button>
      </div>
      ${bodyHtml}
    `,
    );

    document.querySelectorAll("[data-best-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBestiaryTab = btn.dataset.bestTab;
        openBestiaryModal();
      });
    });
  }

  function handleNavModal(modalKey) {
    if (SOUND) SOUND.playSe("click");
    if (modalKey === "spirits") openSpiritsListModal();
    else if (modalKey === "equip") openEquipModal();
    else if (modalKey === "bag") openBagModal(false);
    else if (modalKey === "party") openPartyModal();
    else if (modalKey === "status") openStatusModal();
    else if (modalKey === "build") openBuildModal();
    else if (modalKey === "forge") openForgeModal();
    else if (modalKey === "shop") openShopModal();
    else if (modalKey === "gacha") openGachaModal(null);
    else if (modalKey === "bestiary") openBestiaryModal();
  }

  function bindEvents() {
    document.getElementById("screen-splash")?.addEventListener("click", () => {
      if (splashTimer) clearTimeout(splashTimer);
      showScreen("screen-title");
    });

    document.getElementById("btn-start-game")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      const st = STATE.get();
      if (st.created) {
        showScreen("screen-top");
      } else {
        renderJobCreator();
        showScreen("screen-create");
      }
    });

    document
      .getElementById("btn-continue-game")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        if (STATE.loadGame()) {
          showScreen("screen-top");
        }
      });

    document.getElementById("btn-title-news")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      openNewsModal();
    });
    document.getElementById("btn-title-terms")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      openTermsModal();
    });
    document
      .getElementById("btn-title-transfer")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openTransferModal();
      });

    document
      .getElementById("btn-create-to-title")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        showScreen("screen-title");
      });

    document.querySelectorAll(".gender-selector .btn-choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        document
          .querySelectorAll(".gender-selector .btn-choice")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedGender = btn.dataset.gender || "male";
        renderJobCreator();
      });
    });

    document
      .getElementById("btn-confirm-create")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        const nameInput = document.getElementById("input-player-name");
        const nameVal = (nameInput?.value || "").trim() || "アビス";
        STATE.initNewPlayer(nameVal, selectedGender, selectedJobId);
        STATE.get().progress.reminiscenceCleared.prologue = true;
        STATE.saveGame();
        playStorySequence(
          "PROLOGUE",
          DATA.prologueStory,
          () => {
            showScreen("screen-top");
          },
          false,
        );
      });

    document.getElementById("btn-story-next")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      storyIndex += 1;
      if (storyIndex < storyQueue.length) {
        renderCurrentStoryLine();
      } else {
        finishStorySequence();
      }
    });

    document.getElementById("btn-story-skip")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      finishStorySequence();
    });

    document.getElementById("btn-story-home")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      finishStorySequence();
    });

    document
      .getElementById("btn-endroll-finish")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        const cb = storyOnComplete;
        storyOnComplete = null;
        if (typeof cb === "function") cb();
        else showScreen("screen-top");
      });

    document.getElementById("top-status-bar")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      openHeroDetailModal();
    });
    document.getElementById("camp-hero-art")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      openHeroDetailModal();
    });
    document
      .getElementById("btn-top-settings-circle")
      ?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (SOUND) SOUND.playSe("click");
        openSettingsModal();
      });

    document.getElementById("btn-top-news")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      openNewsModal();
    });
    document.getElementById("btn-top-terms")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      openTermsModal();
    });
    document
      .getElementById("btn-top-transfer")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openTransferModal();
      });

    document
      .getElementById("btn-enter-dungeon")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        launchDungeon();
      });

    document.querySelectorAll(".bottom-nav-grid .nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleNavModal(btn.dataset.modal);
      });
    });

    document
      .getElementById("btn-dungeon-home")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        DUNGEON.returnToCamp();
      });

    document
      .getElementById("btn-open-fullmap")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openModal("全体マップ", DUNGEON.buildFullMapHtml());
      });

    document.getElementById("btn-dng-bag")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      openBagModal(true);
    });

    document.getElementById("btn-close-modal")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      closeModal();
    });

    document.getElementById("btn-modal-home")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      closeModal();
      DUNGEON.stop();
      showScreen("screen-top");
    });
  }

  window.addEventListener("DOMContentLoaded", () => {
    STATE.loadGame();
    const st = STATE.get();
    if (SOUND && typeof SOUND.setEnabled === "function") {
      SOUND.setEnabled(st.settings.soundEnabled !== false);
    }
    bindEvents();
    startSplashSequence();
  });
})();
