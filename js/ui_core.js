/* =========================================================
   abyss -深淵のダンジョン- UI共通基盤・バッジ・モーダル・演出 (v3.0)
   ※main.js 分割（1/5）：共通バッジ/エスケープ/画面遷移/モーダル/通知・確認/OP/DL/ライトボックス
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  const SOUND = window.ABYSS_SOUND;

  const ASSET_BUNDLE_VERSION = "v3.0.0";
  const ASSET_DOWNLOAD_KEY = "abyss_asset_bundle_ver";
  const OPENING_CLIPS = [
    "assets/video/op_cut1_fall.mp4",
    "assets/video/op_cut2_meet.mp4",
    "assets/video/op_cut3_camp.mp4",
    "assets/video/op_cut4_dungeon.mp4",
    "assets/video/op_cut5_finish.mp4"
  ];

  let storyQueue = [];
  let storyIndex = 0;
  let storyOnComplete = null;
  let isEndrollMode = false;
  let splashTimer = null;
  let splashTransitioning = false;
  let openingPlaying = false;
  let openingOnComplete = null;
  let openingClipIdx = 0;
  let openingBgmAudio = null;
  let modalOnBackCallback = null;

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderSkillCategoryBadge(catKey) {
    const map = {
      passive: { cls: "passive", label: "パッシブ" },
      normal: { cls: "normal", label: "通常スキル" },
      special: { cls: "special", label: "特殊技" },
      ult: { cls: "ult", label: "奥義" }
    };
    const m = map[catKey] || map.normal;
    return `<span class="skill-cat-badge ${m.cls}">${m.label}</span>`;
  }

  function renderTagBadge(label, bg, color = "#fff") {
    return `<span style="display:inline-block;font-size:9px;font-weight:800;padding:1px 5px;border-radius:4px;background:${bg};color:${color};margin-right:3px;vertical-align:middle;">${escapeHtml(label)}</span>`;
  }

  function getSkillMetaBadges(sk, jobId) {
    const badges = [];
    const t = String(sk.type || "");
    const n = String(sk.name || "");
    const d = String(sk.desc || "");
    const all = `${t} ${n} ${d}`;

    if (
      all.includes("火") ||
      all.includes("炎") ||
      all.includes("灼熱") ||
      all.includes("業火") ||
      jobId === "pyro"
    ) {
      badges.push(renderTagBadge("🔥火", "rgba(234,88,12,0.85)"));
    } else if (
      all.includes("氷") ||
      all.includes("凍") ||
      all.includes("零度") ||
      all.includes("吹雪") ||
      jobId === "frost"
    ) {
      badges.push(renderTagBadge("❄氷", "rgba(2,132,199,0.85)"));
    } else if (
      all.includes("聖") ||
      all.includes("光") ||
      all.includes("癒") ||
      jobId === "priest" ||
      jobId === "aegis"
    ) {
      badges.push(renderTagBadge("✦聖", "rgba(202,138,4,0.9)", "#141008"));
    } else if (
      all.includes("闇") ||
      all.includes("血") ||
      all.includes("呪") ||
      jobId === "reaper" ||
      jobId === "weaver"
    ) {
      badges.push(renderTagBadge("☾闇", "rgba(126,34,206,0.85)"));
    } else {
      badges.push(renderTagBadge("●無", "rgba(71,85,105,0.85)"));
    }

    if (all.includes("火傷") || all.includes("燃焼")) badges.push(renderTagBadge("火傷", "#c2410c"));
    if (all.includes("凍結")) badges.push(renderTagBadge("凍結", "#0369a1"));
    if (all.includes("毒") || all.includes("呪")) badges.push(renderTagBadge("毒/呪", "#7e22ce"));
    if (all.includes("減速") || all.includes("遅") || all.includes("鈍")) badges.push(renderTagBadge("減速", "#1d4ed8"));
    if (
      all.includes("破砕") ||
      all.includes("防御低下") ||
      all.includes("防破") ||
      all.includes("防御力を低下")
    ) {
      badges.push(renderTagBadge("防破", "#b45309"));
    }
    if (all.includes("気絶") || all.includes("怯")) badges.push(renderTagBadge("気絶", "#a16207"));
    if (all.includes("吸収") || all.includes("吸血")) badges.push(renderTagBadge("HP吸収", "#be123c"));
    if (all.includes("回復") || all.includes("治癒") || all.includes("リジェネ")) {
      badges.push(renderTagBadge("回復", "#15803d"));
    }
    if (
      all.includes("防御") ||
      all.includes("軽減") ||
      all.includes("障壁") ||
      all.includes("結界")
    ) {
      badges.push(renderTagBadge("防御↑", "#0e7490"));
    }
    if (
      all.includes("攻撃力") &&
      (all.includes("高め") || all.includes("上昇") || all.includes("強化"))
    ) {
      badges.push(renderTagBadge("攻撃↑", "#dc2626"));
    }
    if (all.includes("会心")) badges.push(renderTagBadge("会心↑", "#d97706"));

    return badges.join("");
  }

  function getSkillCategoryKey(sk) {
    if (!sk) return "normal";
    if (
      sk.category === "passive" ||
      sk.category === "normal" ||
      sk.category === "special" ||
      sk.category === "ult"
    ) {
      return sk.category;
    }
    const t = String(sk.type || "");
    if (t.includes("極意") || t === "奥義") return "ult";
    if (t.includes("奥義") || t.includes("禁呪") || t.includes("神聖") || t === "特殊") {
      return "special";
    }
    return "normal";
  }

  function getSkillPowerText(sk) {
    const shapeMap = {
      single: "単体",
      line: "直線",
      cone: "扇状",
      circle: "円形",
      scatter: "散布",
      multihit: "連撃",
      chain: "連鎖",
      drain: "吸収"
    };
    const parts = [];
    if (sk.ct != null) parts.push(`CT:<b>${sk.ct}s</b>`);
    if (sk.mp != null) parts.push(`MP:<b>${sk.mp}</b>`);
    if (sk.scale) parts.push(`規模:<b>${escapeHtml(sk.scale)}</b>`);
    if (sk.shape) parts.push(`形状:<b>${escapeHtml(shapeMap[sk.shape] || sk.shape)}</b>`);
    return parts.join(" ／ ");
  }

  function formatConsumableEffect(c) {
    if (!c) return "";
    if (c.type === "hp") return c.power >= 999999 ? "HP全回復" : `HP +${c.power}回復`;
    if (c.type === "mp") return c.power >= 999999 ? "MP全回復" : `MP +${c.power}回復`;
    if (c.type === "revive") {
      const pct = Math.round((Number(c.power) || 0.5) * 100);
      return `HP${pct}%で蘇生（戦闘不能時に自動発動）`;
    }
    return String(c.power || "");
  }

  function getStoryBgmKey() {
    if (isEndrollMode) return "endroll";
    const labelText = document.getElementById("story-chapter-label")?.textContent || "";
    if (labelText.includes("PROLOGUE") || labelText.includes("プロローグ")) return "story";
    if (labelText.includes("エンディング") || labelText.includes("ENDING")) return "ending_talk";
    return "story";
  }

  function updateTitleButtons() {
    const verEl = document.getElementById("title-version-label");
    if (verEl) verEl.textContent = CFG.version;
    const contBtn = document.getElementById("btn-continue-game");
    if (contBtn) {
      contBtn.classList.toggle("hidden", !STATE.hasSaveData());
    }
  }

  function showScreen(screenId, hooks = {}) {
    if (screenId === "screen-splash") {
      splashTransitioning = false;
    }
    document.querySelectorAll(".screen").forEach((sec) => {
      sec.classList.toggle("active", sec.id === screenId);
    });
    if (screenId === "screen-top") {
      if (typeof hooks.onRenderTop === "function") hooks.onRenderTop();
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

  function setTitleLoginLocked(locked) {
    ["btn-start-game", "btn-continue-game"].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.disabled = Boolean(locked);
      btn.classList.toggle("is-dl-locked", Boolean(locked));
    });
  }

  function getDownloadTargets() {
    const targets = [
      "./css/style.css",
      "./js/config.js",
      "./js/data.js",
      "./js/data_jobs.js",
      "./js/data_spirits.js",
      "./js/data_enemies.js",
      "./js/state.js",
      "./js/dungeon.js",
      "./js/dungeon_combat.js",
      "./js/dungeon_render.js",
      "./js/dungeon_ui.js",
      "./js/forge_gacha.js",
      "./js/ui_core.js",
      "./js/ui_party.js",
      "./js/ui_forge_shop.js",
      "./js/ui_gacha_book.js",
      "./js/main.js",
      "assets/img/bg_title.webp",
      "assets/img/bg_camp.webp",
      "assets/img/logo_title_abyss.webp",
      "assets/img/fx_gacha_portal.webp",
      "assets/img/gacha_aurora_rainbow.webp",
      "assets/img/gacha_pillar_rainbow_gold.webp"
    ];
    (DATA.biomes || []).forEach((b) => {
      if (Array.isArray(b.imgs)) {
        b.imgs.forEach((p) => {
          if (p) targets.push(p);
        });
      }
    });
    (DATA.bosses || []).forEach((b) => {
      if (b.img) targets.push(b.img);
    });
    return Array.from(new Set(targets));
  }

  async function ensureAssetsDownloaded(forceUpdate = false) {
    const ov = document.getElementById("asset-download-overlay");
    const bar = document.getElementById("asset-dl-bar-fill");
    const statusEl = document.getElementById("asset-dl-status");
    const titleEl = document.getElementById("asset-dl-title");
    if (!ov || !bar || !statusEl) return;

    let savedVer = "";
    try {
      savedVer = localStorage.getItem(ASSET_DOWNLOAD_KEY) || "";
    } catch (_) {}

    if (!forceUpdate && savedVer === ASSET_BUNDLE_VERSION) {
      setTitleLoginLocked(false);
      return;
    }

    setTitleLoginLocked(true);
    if (titleEl) {
      titleEl.textContent = savedVer
        ? "アップデートデータをダウンロード中"
        : "初回データをダウンロード中";
    }
    ov.classList.remove("hidden");

    const list = getDownloadTargets();
    const total = list.length;
    let done = 0;

    const updateProgress = () => {
      const pct = total > 0 ? Math.round((done / total) * 100) : 100;
      bar.style.width = `${pct}%`;
      statusEl.textContent = `${done} / ${total} (${pct}%)`;
    };
    updateProgress();

    const concurrency = 6;
    let cursor = 0;
    const worker = async () => {
      while (cursor < total) {
        const idx = cursor++;
        const url = list[idx];
        try {
          await fetch(url, { cache: "no-cache" });
        } catch (_) {}
        done += 1;
        updateProgress();
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(concurrency, total) }, worker)
    );

    try {
      localStorage.setItem(ASSET_DOWNLOAD_KEY, ASSET_BUNDLE_VERSION);
    } catch (_) {}
    setTitleLoginLocked(false);
    ov.classList.add("hidden");
  }

  function stopOpeningMovie() {
    openingPlaying = false;
    const ov = document.getElementById("opening-movie-overlay");
    const video = document.getElementById("opening-movie-video");
    if (video) {
      video.onended = null;
      video.onerror = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    if (openingBgmAudio) {
      openingBgmAudio.pause();
      openingBgmAudio.currentTime = 0;
      openingBgmAudio = null;
    }
    if (ov) ov.classList.add("hidden");
  }

  function playOpeningMovie(onComplete) {
    const ov = document.getElementById("opening-movie-overlay");
    const video = document.getElementById("opening-movie-video");
    if (!ov || !video) {
      if (typeof onComplete === "function") onComplete();
      return;
    }
    stopOpeningMovie();
    openingPlaying = true;
    openingOnComplete = onComplete || null;
    openingClipIdx = 0;
    ov.classList.remove("hidden");

    const st = STATE.get();
    if (st && st.settings && st.settings.soundEnabled !== false) {
      try {
        openingBgmAudio = new Audio("assets/bgm/bgm_opening.mp3");
        openingBgmAudio.volume = st.settings.bgmVolume ?? 0.7;
        openingBgmAudio.play().catch(() => {});
      } catch (_) {}
    }

    const finishOp = () => {
      const cb = openingOnComplete;
      openingOnComplete = null;
      stopOpeningMovie();
      if (typeof cb === "function") cb();
    };

    const playNextClip = () => {
      if (!openingPlaying) return;
      if (openingClipIdx >= OPENING_CLIPS.length) {
        finishOp();
        return;
      }
      const clipPath = OPENING_CLIPS[openingClipIdx++];
      video.src = clipPath;
      video.onended = playNextClip;
      video.onerror = playNextClip;
      video.play().catch(() => {
        setTimeout(playNextClip, 600);
      });
    };

    const skipBtn = document.getElementById("btn-opening-skip");
    if (skipBtn) {
      skipBtn.onclick = (e) => {
        e.stopPropagation();
        finishOp();
      };
    }

    playNextClip();
  }

  function startSplashSequence() {
    splashTransitioning = false;
    showScreen("screen-splash");
    if (SOUND) SOUND.playBgm("title");
    if (splashTimer) {
      clearTimeout(splashTimer);
      splashTimer = null;
    }
  }

  function isSplashTransitioning() {
    return splashTransitioning;
  }
  function setSplashTransitioning(v) {
    splashTransitioning = Boolean(v);
  }

  function renderCurrentStoryLine() {
    if (!storyQueue.length) {
      finishStorySequence();
      return;
    }
    const line = storyQueue[storyIndex];
    document.getElementById("story-speaker").textContent = line.speaker || "語り部";
    document.getElementById("story-text").textContent = line.text || "";
    document.getElementById("story-progress").textContent = `${storyIndex + 1} / ${storyQueue.length}`;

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
      imgEl.src = line.img || "assets/img/story_01.webp";
    }
  }

  function finishStorySequence() {
    const cb = storyOnComplete;
    storyOnComplete = null;
    if (typeof cb === "function") cb();
  }

  function playStorySequence(label, lines, onComplete, allowHomeBtn, hooks = {}) {
    isEndrollMode = false;
    storyQueue = lines || [];
    storyIndex = 0;
    storyOnComplete = onComplete || null;

    document.getElementById("story-chapter-label").textContent = label || "STORY";
    document.getElementById("story-normal-view").classList.remove("hidden");
    document.getElementById("story-endroll-view").classList.add("hidden");
    document.getElementById("btn-story-skip").classList.remove("hidden");
    document.getElementById("btn-story-home").classList.toggle("hidden", !allowHomeBtn);

    showScreen("screen-story", hooks);
    renderCurrentStoryLine();
  }

  function advanceStoryLine() {
    if (storyIndex + 1 < storyQueue.length) {
      storyIndex += 1;
      renderCurrentStoryLine();
    } else {
      finishStorySequence();
    }
  }

  function startEndrollSequence(onDone, hooks = {}) {
    const st = STATE.get();
    st.progress.reminiscenceCleared.endroll = true;
    STATE.saveGame();

    isEndrollMode = true;
    storyOnComplete = onDone || (() => showScreen("screen-top", hooks));
    document.getElementById("story-chapter-label").textContent = "ENDING CREDITS";
    document.getElementById("story-normal-view").classList.add("hidden");
    document.getElementById("story-endroll-view").classList.remove("hidden");
    document.getElementById("btn-story-skip").classList.add("hidden");
    document.getElementById("btn-story-home").classList.add("hidden");
    showScreen("screen-story", hooks);
    if (SOUND) SOUND.playBgm("endroll");
  }

  function showAbyssNotice(message, title = "システム通知", isDanger = false) {
    const overlay = document.getElementById("abyss-notice-overlay");
    const card = document.getElementById("abyss-notice-card");
    const badge = document.getElementById("abyss-notice-badge");
    const titleEl = document.getElementById("abyss-notice-title");
    const bodyEl = document.getElementById("abyss-notice-body");
    const guideEl = document.getElementById("abyss-notice-guide");
    const actionsEl = document.getElementById("abyss-notice-actions");
    if (!overlay || !card || !bodyEl || !actionsEl) return;

    card.classList.toggle("danger-theme", Boolean(isDanger));
    if (badge) badge.textContent = isDanger ? "WARNING" : "NOTICE";
    if (titleEl) titleEl.textContent = title;
    bodyEl.textContent = message;
    if (guideEl) guideEl.textContent = "▼ 下のボタンを押して閉じてください";

    actionsEl.innerHTML = `<button type="button" id="btn-abyss-notice-ok" class="btn-primary-abyss">確認（OK）</button>`;
    overlay.classList.remove("hidden");

    document.getElementById("btn-abyss-notice-ok")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      overlay.classList.add("hidden");
    });
  }

  function showAbyssConfirm(message, title, onConfirm, isDanger = true) {
    const overlay = document.getElementById("abyss-notice-overlay");
    const card = document.getElementById("abyss-notice-card");
    const badge = document.getElementById("abyss-notice-badge");
    const titleEl = document.getElementById("abyss-notice-title");
    const bodyEl = document.getElementById("abyss-notice-body");
    const guideEl = document.getElementById("abyss-notice-guide");
    const actionsEl = document.getElementById("abyss-notice-actions");
    if (!overlay || !card || !bodyEl || !actionsEl) return;

    card.classList.toggle("danger-theme", Boolean(isDanger));
    if (badge) badge.textContent = isDanger ? "CONFIRM" : "CHECK";
    if (titleEl) titleEl.textContent = title || "最終確認";
    bodyEl.textContent = message;
    if (guideEl) guideEl.textContent = "▼ 実行するかキャンセルを選択してください";

    actionsEl.innerHTML = `
      <button type="button" id="btn-abyss-confirm-no" class="btn-ghost-abyss">キャンセル</button>
      <button type="button" id="btn-abyss-confirm-yes" class="${isDanger ? "btn-danger-abyss" : "btn-primary-abyss"}" style="flex:1;">実行する</button>
    `;
    overlay.classList.remove("hidden");

    document.getElementById("btn-abyss-confirm-no")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      overlay.classList.add("hidden");
    });
    document.getElementById("btn-abyss-confirm-yes")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      overlay.classList.add("hidden");
      if (typeof onConfirm === "function") onConfirm();
    });
  }

  function openModal(title, htmlContent, options = {}) {
    modalOnBackCallback = typeof options.onBack === "function" ? options.onBack : null;
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = htmlContent;
    const winEl = document.querySelector("#modal-backdrop .modal-window");
    if (winEl) {
      const hasTabs =
        options.fixedHeight === true ||
        (options.fixedHeight !== false &&
          (String(htmlContent).includes("tab-bar") ||
            String(htmlContent).includes("data-adm-tab")));
      winEl.classList.toggle("fixed-height", hasTabs);
    }
    const homeBtn = document.getElementById("btn-modal-home");
    if (homeBtn) homeBtn.classList.toggle("hidden", options.hideHome === true);
    document.getElementById("modal-backdrop").classList.remove("hidden");
  }

  function closeModal(forceClose = false) {
    const dungeon = window.ABYSS_DUNGEON;
    if (!forceClose && typeof modalOnBackCallback === "function") {
      const cb = modalOnBackCallback;
      modalOnBackCallback = null;
      cb();
      return;
    }
    modalOnBackCallback = null;
    if (dungeon && typeof dungeon.setPaused === "function") {
      dungeon.setPaused(false);
    }
    const winEl = document.querySelector("#modal-backdrop .modal-window");
    if (winEl) winEl.classList.remove("forge-bg-active");
    document.getElementById("modal-backdrop").classList.add("hidden");

    if (SOUND) {
      if (document.getElementById("screen-top")?.classList.contains("active")) {
        SOUND.playBgm("camp");
      } else if (
        document.getElementById("screen-dungeon")?.classList.contains("active") &&
        dungeon &&
        typeof dungeon.refreshBgm === "function"
      ) {
        dungeon.refreshBgm();
      }
    }
  }

  function openSingleImageLightbox(src, title) {
    const box = document.getElementById("image-zoom-lightbox");
    const stage = document.getElementById("lightbox-stage");
    const cap = document.getElementById("lightbox-caption");
    if (!box || !stage) return;
    if (cap) cap.textContent = title || "イラスト拡大";
    stage.innerHTML = `<img class="lightbox-single-img" src="${escapeHtml(src)}" alt="${escapeHtml(title || "")}" />`;
    box.classList.remove("hidden");
  }

  function openSpiritLightbox(spId) {
    const sp = DATA.spirits.find((s) => s.id === spId);
    const partyUi = window.ABYSS_UI_PARTY;
    if (!sp || !partyUi) return;
    const box = document.getElementById("image-zoom-lightbox");
    const stage = document.getElementById("lightbox-stage");
    const cap = document.getElementById("lightbox-caption");
    if (!box || !stage) return;
    if (cap) cap.textContent = `${sp.name}（★${sp.star}）`;
    stage.innerHTML = partyUi.renderSpiritShowcaseHtml(sp, "", true);
    box.classList.remove("hidden");
  }

  function openHeroLightbox() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const partyUi = window.ABYSS_UI_PARTY;
    if (!partyUi) return;
    const p = st.player;
    const box = document.getElementById("image-zoom-lightbox");
    const stage = document.getElementById("lightbox-stage");
    const cap = document.getElementById("lightbox-caption");
    if (!box || !stage) return;
    if (cap) cap.textContent = `${p.name}（${comp.job.name}）`;
    stage.innerHTML = partyUi.renderHeroLayeredHtml(p.gender, p.jobId, comp.job.name, "", true);
    box.classList.remove("hidden");
  }

  function closeImageLightbox() {
    document.getElementById("image-zoom-lightbox")?.classList.add("hidden");
  }

  window.ABYSS_NOTIFY = showAbyssNotice;

  window.ABYSS_UI_CORE = {
    ASSET_BUNDLE_VERSION,
    escapeHtml,
    renderSkillCategoryBadge,
    renderTagBadge,
    getSkillMetaBadges,
    getSkillCategoryKey,
    getSkillPowerText,
    formatConsumableEffect,
    updateTitleButtons,
    showScreen,
    getDownloadTargets,
    ensureAssetsDownloaded,
    playOpeningMovie,
    stopOpeningMovie,
    startSplashSequence,
    isSplashTransitioning,
    setSplashTransitioning,
    playStorySequence,
    advanceStoryLine,
    finishStorySequence,
    startEndrollSequence,
    showAbyssNotice,
    showAbyssConfirm,
    openModal,
    closeModal,
    openSingleImageLightbox,
    openSpiritLightbox,
    openHeroLightbox,
    closeImageLightbox
  };
})();
