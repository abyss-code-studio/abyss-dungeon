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
  let splashTransitioning = false;
  let adminTapCount = 0;
  let activePartySlot = 0;
  let activeEquipTarget = "player";
  let activeStatusTarget = "player";
  let activeForgeTarget = "player";
  let activeForgeSort = "rarity";
  let activeSpiritSort = "rarity";
  let activeBestiaryTab = "mobs";
  let activeBagTab = "consumables";
  let selectedKeyItemName = null;

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // v3.0 共通スキル区分バッジ（パッシブ／通常スキル／特殊技／奥義）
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

  // 属性・状態異常・バフ/デバフの共通アイコン（バッジ）生成ヘルパー
  function renderTagBadge(label, bg, color = "#fff") {
    return `<span style="display:inline-block;font-size:9px;font-weight:800;padding:1px 5px;border-radius:4px;background:${bg};color:${color};margin-right:3px;vertical-align:middle;">${escapeHtml(label)}</span>`;
  }

  function getSkillMetaBadges(sk, jobId) {
    const badges = [];
    const t = String(sk.type || "");
    const n = String(sk.name || "");
    const d = String(sk.desc || "");
    const all = `${t} ${n} ${d}`;

    // 属性バッジ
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

    // 状態異常・バフ/デバフバッジ
    if (all.includes("火傷") || all.includes("燃焼"))
      badges.push(renderTagBadge("火傷", "#c2410c"));
    if (all.includes("凍結")) badges.push(renderTagBadge("凍結", "#0369a1"));
    if (all.includes("毒") || all.includes("呪"))
      badges.push(renderTagBadge("毒/呪", "#7e22ce"));
    if (all.includes("減速") || all.includes("遅") || all.includes("鈍"))
      badges.push(renderTagBadge("減速", "#1d4ed8"));
    if (
      all.includes("破砕") ||
      all.includes("防御低下") ||
      all.includes("防破") ||
      all.includes("防御力を低下")
    )
      badges.push(renderTagBadge("防破", "#b45309"));
    if (all.includes("気絶") || all.includes("怯"))
      badges.push(renderTagBadge("気絶", "#a16207"));
    if (all.includes("吸収") || all.includes("吸血"))
      badges.push(renderTagBadge("HP吸収", "#be123c"));
    if (
      all.includes("回復") ||
      all.includes("治癒") ||
      all.includes("リジェネ")
    )
      badges.push(renderTagBadge("回復", "#15803d"));
    if (
      all.includes("防御") ||
      all.includes("軽減") ||
      all.includes("障壁") ||
      all.includes("結界")
    )
      badges.push(renderTagBadge("防御↑", "#0e7490"));
    if (
      all.includes("攻撃力") &&
      (all.includes("高め") || all.includes("上昇") || all.includes("強化"))
    )
      badges.push(renderTagBadge("攻撃↑", "#dc2626"));
    if (all.includes("会心")) badges.push(renderTagBadge("会心↑", "#d97706"));

    return badges.join("");
  }

  // data.js の実定義値（区分・CT・MP）をそのまま表示（仮倍率を廃止）
  function getSkillPowerText(sk) {
    const parts = [];
    if (sk.type) parts.push(`[${escapeHtml(sk.type)}]`);
    if (sk.ct != null) parts.push(`CT:<b>${sk.ct}s</b>`);
    if (sk.mp != null) parts.push(`MP:<b>${sk.mp}</b>`);
    return parts.join(" ／ ");
  }

  function formatConsumableEffect(c) {
    if (!c) return "";
    if (c.type === "hp") {
      return c.power >= 999999 ? "HP全回復" : `HP +${c.power}回復`;
    }
    if (c.type === "mp") {
      return c.power >= 999999 ? "MP全回復" : `MP +${c.power}回復`;
    }
    if (c.type === "revive") {
      const pct = Math.round((Number(c.power) || 0.5) * 100);
      return `HP${pct}%で蘇生（戦闘不能時に自動発動）`;
    }
    return String(c.power || "");
  }

  function getStoryBgmKey() {
    if (isEndrollMode) return "endroll";
    const labelText =
      document.getElementById("story-chapter-label")?.textContent || "";
    if (labelText.includes("PROLOGUE") || labelText.includes("プロローグ")) {
      return "story";
    }
    if (labelText.includes("エンディング") || labelText.includes("ENDING")) {
      return "ending_talk";
    }
    return "story";
  }

  function showScreen(screenId) {
    if (screenId === "screen-splash") {
      splashTransitioning = false;
    }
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

  const ASSET_BUNDLE_VERSION = "v3.0.0";
  const ASSET_DOWNLOAD_KEY = "abyss_asset_bundle_ver";
  const OPENING_CLIPS = [
    "assets/video/op_cut1_fall.mp4",
    "assets/video/op_cut2_meet.mp4",
    "assets/video/op_cut3_camp.mp4",
    "assets/video/op_cut4_dungeon.mp4",
    "assets/video/op_cut5_finish.mp4"
  ];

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
      "./js/state.js",
      "./js/dungeon.js",
      "./js/forge_gacha.js",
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

  let openingPlaying = false;
  let openingOnComplete = null;
  let openingClipIdx = 0;
  let openingBgmAudio = null;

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
    `
      )
      .join("");

    grid.querySelectorAll(".job-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        selectedJobId = btn.dataset.job;
        if (
          window.ABYSS_VFX &&
          typeof window.ABYSS_VFX.playJobSwitchFx === "function"
        ) {
          window.ABYSS_VFX.playJobSwitchFx(selectedJobId);
        }
        renderJobCreator();
      });
    });

    const job = STATE.getJob(selectedJobId);
    document.getElementById("job-preview-role").textContent = job.role;
    document.getElementById("job-preview-name").textContent = job.name;
    document.getElementById("job-preview-desc").textContent = job.desc;
    const tiers = (DATA.jobTiers && DATA.jobTiers[job.id]) || {};
    const t2Name = tiers[2] ? tiers[2].name : "未定";
    const t3Name = tiers[3] ? tiers[3].name : "未定";
    document.getElementById("job-preview-equip").textContent =
      `装備適正：${job.equipHint} ／ 転職先：2次「${t2Name}」(Lv.30) → 3次「${t3Name}」(Lv.70)`;

    const fxEl = document.getElementById("job-preview-fx");
    if (fxEl) {
      fxEl.src = `assets/img/fx_hero_${job.id}.webp`;
    }
    const imgEl = document.getElementById("job-preview-img");
    const lblEl = document.getElementById("job-preview-art-label");
    const gCode = selectedGender === "female" ? "f" : "m";
    const path = `assets/img/hero_${gCode}_${job.id}.webp`;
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
    document.getElementById("top-player-job").textContent =
      comp.jobDisplayName || comp.job.name;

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
    const shardEl = document.getElementById("top-shards");
    if (shardEl) shardEl.textContent = st.currencies.abyssShards || 0;
    const achCount = Object.values(st.achievements || {}).filter(
      (a) => a && a.claimed
    ).length;
    const achTotal = (DATA.achievements || []).length;
    const achBadge = document.getElementById("top-ach-badge");
    if (achBadge) achBadge.textContent = `実績 ${achCount}/${achTotal}`;

    document.getElementById("top-current-floor").textContent = st.progress
      .cleared
      ? `ENDLESS B${st.progress.floor}F`
      : `第${st.progress.chapter}章 B${st.progress.floor}F`;

    const campImg = document.getElementById("camp-bg-img");
    // 開始階層プルダウンを「現在の到達階層」の右側へそのまま統合（被りゼロ）
    const floorSlotEl = document.querySelector(".dive-top-slot-text");
    const oldWrap = document.getElementById("top-floor-select-wrap");
    if (oldWrap) oldWrap.remove();
    if (floorSlotEl) {
      let selEl = document.getElementById("top-floor-select");
      if (!selEl) {
        const curFloorSpan = document.getElementById("top-current-floor");
        if (curFloorSpan) curFloorSpan.style.display = "none";
        selEl = document.createElement("select");
        selEl.id = "top-floor-select";
        selEl.style.cssText =
          "pointer-events:auto;background:rgba(12,14,26,0.92);color:#f4cf72;border:1px solid rgba(244,207,114,0.55);border-radius:6px;padding:2px 6px;font-size:10px;font-weight:800;outline:none;cursor:pointer;";
        selEl.addEventListener("click", (e) => e.stopPropagation());
        selEl.addEventListener("change", (e) => {
          e.stopPropagation();
          const nextFloor = Math.max(1, Number(selEl.value) || 1);
          const nextCh = Math.min(
            CFG.maxChapter,
            Math.floor((nextFloor - 1) / 10) + 1
          );
          st.progress.floor = nextFloor;
          st.progress.chapter = nextCh;
          STATE.saveGame();
          const lbl = document.getElementById("top-current-floor");
          if (lbl) {
            lbl.textContent = st.progress.cleared
              ? `ENDLESS B${st.progress.floor}F`
              : `第${st.progress.chapter}章 B${st.progress.floor}F`;
          }
        });
        floorSlotEl.appendChild(selEl);
      }
      const maxF = Math.max(
        1,
        Number(st.progress.maxFloor) || Number(st.progress.floor) || 1
      );
      const curF = Math.max(1, Math.min(maxF, Number(st.progress.floor) || 1));
      const options = [];
      for (let f = 1; f <= maxF; f++) {
        const ch = Math.min(CFG.maxChapter, Math.floor((f - 1) / 10) + 1);
        options.push(
          `<option value="${f}" ${f === curF ? "selected" : ""}>第${ch}章 B${f}F${f === maxF ? "（最高）" : ""}</option>`
        );
      }
      selEl.innerHTML = options.join("");
    }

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
      campImg.src = "assets/img/bg_camp.webp";
    }

    const tSuffix = p.jobTier >= 3 ? "_t3" : p.jobTier === 2 ? "_t2" : "";
    const campHeroArt = document.getElementById("camp-hero-art");
    if (campHeroArt) {
      campHeroArt.classList.remove("hero-tier-1", "hero-tier-2", "hero-tier-3");
      campHeroArt.classList.add(
        p.jobTier >= 3
          ? "hero-tier-3"
          : p.jobTier === 2
            ? "hero-tier-2"
            : "hero-tier-1"
      );
    }
    const heroFx = document.getElementById("camp-hero-fx");

    if (heroFx) {
      heroFx.src = `assets/img/fx_hero_${p.jobId}${tSuffix}.webp`;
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
          heroLbl.textContent = `${p.name}（${comp.jobDisplayName || comp.job.name}）`;
        }
      };
      heroImg.src = `assets/img/hero_${gCode}_${p.jobId}${tSuffix}.webp`;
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
      imgEl.src = line.img || "assets/img/story_01.webp";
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
          false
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
          false
        );
      }
    });
  }

  function getSpiritEffectPath(spirit) {
    const star = spirit.star || 1;
    if (star >= 3) {
      return `assets/img/fx_spirit_${spirit.id}.webp`;
    }
    const jobGroupMap = {
      blade: 1,
      berserker: 1,
      rogue: 1,
      pyro: 2,
      frost: 2,
      aegis: 3,
      priest: 3,
      reaper: 4,
      weaver: 4,
      summoner: 4
    };
    const g = jobGroupMap[spirit.jobId] || 1;
    if (star === 2) {
      return `assets/img/fx_spirit_star2_${g}.webp`;
    }
    const meleeStar1 = new Set([
      "blade",
      "berserker",
      "rogue",
      "aegis",
      "reaper"
    ]);
    return `assets/img/fx_spirit_star1_${meleeStar1.has(spirit.jobId) ? 1 : 2}.webp`;
  }

  function renderHeroLayeredHtml(
    gender,
    jobId,
    labelText,
    sizeClass,
    includeBg = true,
    jobTier = null
  ) {
    const st = STATE.get();
    const tier = jobTier || (st && st.player && st.player.jobTier) || 1;
    const tSuffix = tier >= 3 ? "_t3" : tier === 2 ? "_t2" : "";
    const gCode = gender === "female" ? "f" : "m";
    const bgPath = "assets/img/bg_camp.webp";
    const fxPath = `assets/img/fx_hero_${jobId}${tSuffix}.webp`;
    const spPath = `assets/img/hero_${gCode}_${jobId}${tSuffix}.webp`;

    return `
      <div class="layered-char-box ${sizeClass || ""} ${includeBg ? "" : "no-bg-mode"} zoomable-art" data-zoom-hero="1">
        ${includeBg ? `<img class="char-layer-bg" src="${bgPath}" alt="" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />` : ""}
        <img class="char-layer-fx" src="${fxPath}" alt="" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />
        <img class="char-layer-portrait" src="${spPath}" alt="${escapeHtml(labelText)}" onload="this.style.opacity='1';if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.style.opacity='0'" />
        <span class="char-layer-fallback">${escapeHtml(labelText)}</span>
      </div>
    `;
  }

  function renderSpiritShowcaseHtml(spirit, sizeClass, includeBg = true) {
    const star = spirit.star || 1;
    const bgPath = `assets/img/spirit_bg_${spirit.id}.webp`;
    const fxImgPath = getSpiritEffectPath(spirit);
    const spPath = `assets/img/spirit_${spirit.id}.webp`;
    const fxClass = `rarity-fx-star${star}`;
    const starLabel = "★".repeat(star);
    return `
      <div class="spirit-showcase-box ${sizeClass || ""} ${fxClass} ${includeBg ? "" : "no-bg-mode"} zoomable-art" data-zoom-spirit="${spirit.id}">
        <span class="spirit-rarity-tag">${starLabel}</span>
        ${includeBg ? `<img class="spirit-layer-bg" src="${bgPath}" alt="" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />` : ""}
        <div class="spirit-layer-fx"></div>
        <img class="spirit-layer-fx-img" src="${fxImgPath}" alt="" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />
        <img class="spirit-layer-portrait" src="${spPath}" alt="${escapeHtml(spirit.name)}" onload="this.style.opacity='1';if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.style.opacity='0'" />
        <span class="spirit-layer-fallback">${escapeHtml(spirit.name)}</span>
      </div>
    `;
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
    if (!sp) return;
    const box = document.getElementById("image-zoom-lightbox");
    const stage = document.getElementById("lightbox-stage");
    const cap = document.getElementById("lightbox-caption");
    if (!box || !stage) return;
    if (cap) cap.textContent = `${sp.name}（★${sp.star}）`;
    stage.innerHTML = renderSpiritShowcaseHtml(sp, "", true);
    box.classList.remove("hidden");
  }

  function openHeroLightbox() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const p = st.player;
    const box = document.getElementById("image-zoom-lightbox");
    const stage = document.getElementById("lightbox-stage");
    const cap = document.getElementById("lightbox-caption");
    if (!box || !stage) return;
    if (cap) cap.textContent = `${p.name}（${comp.job.name}）`;
    stage.innerHTML = renderHeroLayeredHtml(
      p.gender,
      p.jobId,
      comp.job.name,
      "",
      true
    );
    box.classList.remove("hidden");
  }

  function closeImageLightbox() {
    document.getElementById("image-zoom-lightbox")?.classList.add("hidden");
  }

  // 回想一覧（未クリアは「未クリア」表示＋再生不可 disabled ロック）
  function isReminiscenceUnlocked(itemKey) {
    const st = STATE.get();
    const rem = st.progress.reminiscenceCleared || {};
    if (itemKey === "opening") return true;
    if (itemKey === "prologue") return Boolean(rem.prologue || st.created);
    if (itemKey.startsWith("ch_")) {
      const ch = parseInt(itemKey.replace("ch_", ""), 10);
      return Boolean(
        (rem.chapters && rem.chapters[ch]) ||
        (st.progress.clearedChapters || []).includes(ch)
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
      showAbyssNotice(
        "未クリアの回想です。\n本編のストーリーを進めると解放されます。",
        "未解放の回想",
        true
      );
      return;
    }

    const returnToSettings = () => {
      showScreen("screen-top");
      openSettingsModal();
    };
    closeModal();
    if (itemKey === "opening") {
      playOpeningMovie(returnToSettings);
      return;
    }
    if (itemKey === "prologue") {
      playStorySequence(
        "回想：プロローグ",
        DATA.prologueStory,
        returnToSettings,
        true
      );
    } else if (itemKey.startsWith("ch_")) {
      const ch = parseInt(itemKey.replace("ch_", ""), 10);
      const lines = DATA.chapterClearStories[ch] || [];
      playStorySequence(
        `回想：第${ch}章クリア後`,
        lines,
        returnToSettings,
        true
      );
    } else if (itemKey === "ending") {
      playStorySequence(
        "回想：第10章エンディング",
        DATA.endingStory,
        returnToSettings,
        true
      );
    } else if (itemKey === "endroll") {
      startEndrollSequence(returnToSettings);
    }
  }

  function openAchievementsModal() {
    const st = STATE.get();
    const list = DATA.achievements || [];
    const totalSpirits = Object.values(st.spiritsOwned || {}).reduce(
      (acc, e) => acc + (e.count || 1),
      0
    );
    const maxEnhance = Math.max(
      0,
      ...(st.equips || []).map((eq) => eq.enhance || 0)
    );
    const maxFloor = Math.max(
      Number(st.progress.maxFloor) || 1,
      Number(st.progress.floor) || 1
    );
    const boss1Kills = Number(
      (st.bestiaryKills && st.bestiaryKills.boss_01) || 0
    );

    const isDone = (id) => {
      if (id === "ach_floor_10") return maxFloor >= 10;
      if (id === "ach_boss_1") return boss1Kills >= 1;
      if (id === "ach_forge_6") return maxEnhance >= 6;
      if (id === "ach_gacha_30") return totalSpirits >= 30;
      return false;
    };

    const html = list
      .map((a) => {
        const rec = (st.achievements && st.achievements[a.id]) || {};
        const done = isDone(a.id);
        const claimed = Boolean(rec.claimed);
        const rewText = Object.entries(a.reward || {})
          .map(([k, v]) => `${k}+${v}`)
          .join(" / ");
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <strong>${escapeHtml(a.name)}</strong>
            <div style="font-size:10px;color:#cbd5e1;">${escapeHtml(a.desc)}</div>
            <div style="font-size:10px;color:#f4cf72;">報酬：${escapeHtml(rewText)}</div>
          </div>
          <button type="button" class="${done && !claimed ? "btn-primary-sm" : "btn-ghost-sm"}" data-claim-ach="${a.id}" ${done && !claimed ? "" : "disabled"}>
            ${claimed ? "受取済" : done ? "受取" : "未達成"}
          </button>
        </div>`;
      })
      .join("");

    openModal("実績・ミッション", html || "<p>実績はありません。</p>");

    document.querySelectorAll("[data-claim-ach]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.claimAch;
        const tpl = list.find((x) => x.id === id);
        if (!tpl) return;
        if (!st.achievements) st.achievements = {};
        if (st.achievements[id] && st.achievements[id].claimed) return;
        Object.entries(tpl.reward || {}).forEach(([k, v]) => {
          if (k === "abyssShards")
            st.currencies.abyssShards = (st.currencies.abyssShards || 0) + v;
          else if (k === "stones")
            st.currencies.stones = (st.currencies.stones || 0) + v;
          else if (k === "souls")
            st.currencies.souls = (st.currencies.souls || 0) + v;
          else if (k === "gold")
            st.currencies.gold = (st.currencies.gold || 0) + v;
        });
        st.achievements[id] = { claimed: true };
        STATE.saveGame();
        renderTopScreen();
        if (SOUND) SOUND.playSe("rare");
        showAbyssNotice(
          `実績「${tpl.name}」の報酬を受け取りました！`,
          "実績達成"
        );
        openAchievementsModal();
      });
    });
  }

  function openReminiscenceModal() {
    const entries = [
      { key: "opening", label: "オープニングムービー" },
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
      { key: "endroll", label: "エンドロール" }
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
    `
    );

    document.querySelectorAll("[data-reminiscence-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        triggerReminiscencePlayback(btn.dataset.reminiscenceKey);
      });
    });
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

    document
      .getElementById("btn-abyss-notice-ok")
      ?.addEventListener("click", () => {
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
    if (guideEl)
      guideEl.textContent = "▼ 実行するかキャンセルを選択してください";

    actionsEl.innerHTML = `
      <button type="button" id="btn-abyss-confirm-no" class="btn-ghost-abyss">キャンセル</button>
      <button type="button" id="btn-abyss-confirm-yes" class="${isDanger ? "btn-danger-abyss" : "btn-primary-abyss"}" style="flex:1;">実行する</button>
    `;
    overlay.classList.remove("hidden");

    document
      .getElementById("btn-abyss-confirm-no")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        overlay.classList.add("hidden");
      });
    document
      .getElementById("btn-abyss-confirm-yes")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        overlay.classList.add("hidden");
        if (typeof onConfirm === "function") onConfirm();
      });
  }

  window.ABYSS_NOTIFY = showAbyssNotice;

  function openModal(title, htmlContent, options = {}) {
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
    if (homeBtn) {
      homeBtn.classList.toggle("hidden", options.hideHome === true);
    }
    document.getElementById("modal-backdrop").classList.remove("hidden");
  }

  function closeModal() {
    if (DUNGEON && typeof DUNGEON.setPaused === "function") {
      DUNGEON.setPaused(false);
    }
    const winEl = document.querySelector("#modal-backdrop .modal-window");
    if (winEl) winEl.classList.remove("forge-bg-active");
    document.getElementById("modal-backdrop").classList.add("hidden");

    if (SOUND) {
      if (document.getElementById("screen-top")?.classList.contains("active")) {
        SOUND.playBgm("camp");
      } else if (
        document
          .getElementById("screen-dungeon")
          ?.classList.contains("active") &&
        typeof DUNGEON.refreshBgm === "function"
      ) {
        DUNGEON.refreshBgm();
      }
    }
  }

  async function openSettingsModal() {
    const st = STATE.get();
    adminTapCount = 0;
    const set = st.settings || {};
    const soundOn = set.soundEnabled !== false;
    const bgmPct = Math.round((set.bgmVolume ?? 0.7) * 100);
    const sePct = Math.round((set.seVolume ?? 0.8) * 100);
    const envPct = Math.round((set.envVolume ?? 0.5) * 100);
    const healPct = set.autoHealThreshold ?? 50;
    const curSlot = STATE.getCurrentSlotId ? STATE.getCurrentSlotId() : 1;

    const slots = STATE.getSlotSummaries ? await STATE.getSlotSummaries() : [];
    const backup = STATE.getCurrentBackupInfo
      ? await STATE.getCurrentBackupInfo()
      : null;

    const slotsHtml = slots
      .map((s) => {
        const isCur = s.slotId === curSlot;
        const info = s.exists
          ? `${escapeHtml(s.name)} Lv.${s.level} (第${s.chapter}章 B${s.floor}F)`
          : "空きスロット";
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,${isCur ? "0.1" : "0.03"});border:1px solid ${isCur ? "#e4be6a" : "rgba(255,255,255,0.1)"};">
            <div style="font-size:11px;">
              <strong style="color:${isCur ? "#f4cf72" : "#e2e8f0"};">スロット${s.slotId}${isCur ? "（使用中）" : ""}</strong>
              <div style="font-size:10px;color:#94a3b8;">${info}</div>
            </div>
            <button type="button" class="${isCur ? "btn-ghost-sm" : "btn-primary-sm"}" data-switch-slot="${s.slotId}" ${isCur ? "disabled" : ""}>
              ${isCur ? "選択中" : "切替"}
            </button>
          </div>`;
      })
      .join("");

    const backupLabel =
      backup && backup.backed_up_at
        ? `退避日時: ${new Date(backup.backed_up_at).toLocaleString("ja-JP")}`
        : "まだ1つ前のバックアップはありません";

    openModal(
      "設定・管理",
      `
      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ セーブスロット管理（3スロット）</div>
        ${slotsHtml}
        <button type="button" id="set-btn-save" class="btn-secondary-abyss">現在のスロット${curSlot}へ手動セーブ</button>
        <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:8px;">
          <div style="font-size:10px;color:#94a3b8;margin-bottom:4px;">${escapeHtml(backupLabel)}</div>
          <button type="button" id="set-btn-rollback" class="btn-ghost-abyss" style="width:100%;" ${backup ? "" : "disabled"}>1つ前のセーブへ緊急巻き戻し</button>
        </div>
        <button type="button" id="set-btn-transfer" class="btn-ghost-abyss">連携・引継ぎ</button>
        <button type="button" id="set-btn-title" class="btn-ghost-abyss">タイトルに戻る</button>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ サウンド設定</div>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>サウンド全体 ON/OFF</span>
          <input type="checkbox" id="set-chk-sound" ${soundOn ? "checked" : ""} />
        </label>
        <label style="font-size:11px;">BGM音量：<b id="val-bgm-vol">${bgmPct}%</b>
          <input type="range" id="set-rng-bgm" min="0" max="100" value="${bgmPct}" style="width:100%;" />
        </label>
        <label style="font-size:11px;">SE音量：<b id="val-se-vol">${sePct}%</b>
          <input type="range" id="set-rng-se" min="0" max="100" value="${sePct}" style="width:100%;" />
        </label>
        <label style="font-size:11px;">環境音音量：<b id="val-env-vol">${envPct}%</b>
          <input type="range" id="set-rng-env" min="0" max="100" value="${envPct}" style="width:100%;" />
        </label>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ 演出・オート設定</div>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>グラフィック品質</span>
          <select id="set-sel-quality" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="standard" ${set.quality !== "light" ? "selected" : ""}>標準（高演出）</option>
            <option value="light" ${set.quality === "light" ? "selected" : ""}>軽量・省電力</option>
          </select>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>ダメージ数値表示</span>
          <input type="checkbox" id="set-chk-dmg" ${set.showDamage !== false ? "checked" : ""} />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>画面揺れ演出</span>
          <input type="checkbox" id="set-chk-shake" ${set.screenShake !== false ? "checked" : ""} />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>オート戦闘デフォルト</span>
          <input type="checkbox" id="set-chk-auto" ${set.autoBattle ? "checked" : ""} />
        </label>
                        <label style="font-size:11px;">オートHP回復しきい値：<b id="val-heal-th">${healPct}%</b>
          <input type="range" id="set-rng-heal" min="20" max="80" step="5" value="${healPct}" style="width:100%;" />
        </label>
                <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span>ドロップ自動分解</span>
          <select id="set-sel-autodecomp" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="none" ${(set.autoDecomposeRarity || "none") === "none" ? "selected" : ""}>しない</option>
            <option value="common" ${set.autoDecomposeRarity === "common" ? "selected" : ""}>コモン以下</option>
            <option value="uncommon" ${set.autoDecomposeRarity === "uncommon" ? "selected" : ""}>アンコモン以下</option>
            <option value="rare" ${set.autoDecomposeRarity === "rare" ? "selected" : ""}>レア以下</option>
            <option value="epic" ${set.autoDecomposeRarity === "epic" ? "selected" : ""}>エピック以下</option>
            <option value="legendary" ${set.autoDecomposeRarity === "legendary" ? "selected" : ""}>レジェンダリー以下</option>
          </select>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span>ボス部屋 自動マイセット切替</span>
          <select id="set-sel-autoboss-set" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="-1" ${set.autoBossSkillSetIndex === -1 ? "selected" : ""}>無効（切替しない）</option>
            <option value="0" ${set.autoBossSkillSetIndex === 0 ? "selected" : ""}>S1（セット1）</option>
            <option value="1" ${(set.autoBossSkillSetIndex ?? 1) === 1 ? "selected" : ""}>S2（セット2）</option>
            <option value="2" ${set.autoBossSkillSetIndex === 2 ? "selected" : ""}>S3（セット3）</option>
          </select>
        </label>

      </div>


      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ ストーリー・その他</div>
                <button type="button" id="set-btn-reminiscence" class="btn-primary-abyss">ストーリー回想</button>
        <button type="button" id="set-btn-achievements" class="btn-secondary-abyss">実績・ミッション</button>


        <button type="button" id="set-btn-news" class="btn-ghost-abyss">お知らせ</button>
        <button type="button" id="set-btn-terms" class="btn-ghost-abyss">利用規約・免責事項</button>
        <button type="button" id="set-btn-reset" class="btn-danger-abyss">現在のスロットを初期化してプロローグからやり直す</button>
      </div>
      <div id="set-version-tap" class="card-dark" style="text-align:center;cursor:pointer;">
        <div style="font-size:12px;color:#e4be6a;font-weight:700;">${escapeHtml(CFG.appName)} (${escapeHtml(CFG.version)})</div>
        <div style="font-size:10px;color:#94a3b8;margin-top:2px;">${escapeHtml(CFG.studio)}</div>
      </div>
    `
    );

    document.querySelectorAll("[data-switch-slot]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = Number(btn.dataset.switchSlot);
        if (SOUND) SOUND.playSe("click");
        await STATE.switchSlot(targetId);
        renderTopScreen();
        updateTitleButtons();
        openSettingsModal();
      });
    });

    document.getElementById("set-btn-save")?.addEventListener("click", () => {
      STATE.saveGame();
      if (SOUND) SOUND.playSe("click");
      showAbyssNotice(`スロット${curSlot}へセーブしました。`, "セーブ完了");
      openSettingsModal();
    });

    document
      .getElementById("set-btn-rollback")
      ?.addEventListener("click", () => {
        showAbyssConfirm(
          `スロット${curSlot}を1つ前のセーブデータへ巻き戻しますか？`,
          "緊急巻き戻しの確認",
          async () => {
            const res = await STATE.rollbackCurrentSlot();
            showAbyssNotice(
              res.msg,
              res.ok ? "巻き戻し完了" : "エラー",
              !res.ok
            );
            if (res.ok) {
              renderTopScreen();
              openSettingsModal();
            }
          },
          true
        );
      });

    document.getElementById("set-btn-title")?.addEventListener("click", () => {
      STATE.saveGame();
      DUNGEON.stop();
      closeModal();
      showScreen("screen-title");
    });

    document
      .getElementById("set-btn-transfer")
      ?.addEventListener("click", () => openTransferModal());

    document
      .getElementById("set-chk-sound")
      ?.addEventListener("change", (e) => {
        st.settings.soundEnabled = e.target.checked;
        if (SOUND) SOUND.setEnabled(e.target.checked);
        STATE.saveGame();
      });

    const bindRange = (id, labelId, key, isPercentFloat) => {
      document.getElementById(id)?.addEventListener("input", (e) => {
        const v = Number(e.target.value);
        const lbl = document.getElementById(labelId);
        if (lbl) lbl.textContent = `${v}%`;
        st.settings[key] = isPercentFloat ? v / 100 : v;
        if (isPercentFloat && SOUND && SOUND.setVolumes) {
          SOUND.setVolumes({
            bgm: st.settings.bgmVolume,
            se: st.settings.seVolume,
            env: st.settings.envVolume
          });
        }
        STATE.saveGame();
      });
    };
    bindRange("set-rng-bgm", "val-bgm-vol", "bgmVolume", true);
    bindRange("set-rng-se", "val-se-vol", "seVolume", true);
    bindRange("set-rng-env", "val-env-vol", "envVolume", true);
    bindRange("set-rng-heal", "val-heal-th", "autoHealThreshold", false);

    document
      .getElementById("set-sel-quality")
      ?.addEventListener("change", (e) => {
        st.settings.quality = e.target.value;
        STATE.saveGame();
      });
    document.getElementById("set-chk-dmg")?.addEventListener("change", (e) => {
      st.settings.showDamage = e.target.checked;
      STATE.saveGame();
    });
    document
      .getElementById("set-chk-shake")
      ?.addEventListener("change", (e) => {
        st.settings.screenShake = e.target.checked;
        STATE.saveGame();
      });
    document.getElementById("set-chk-auto")?.addEventListener("change", (e) => {
      st.settings.autoBattle = e.target.checked;
      STATE.saveGame();
    });
    document
      .getElementById("set-sel-autodecomp")
      ?.addEventListener("change", (e) => {
        st.settings.autoDecomposeRarity = e.target.value;
        STATE.saveGame();
      });
    document
      .getElementById("set-sel-autoboss-set")
      ?.addEventListener("change", (e) => {
        st.settings.autoBossSkillSetIndex = Number(e.target.value);
        STATE.saveGame();
      });

    document
      .getElementById("set-btn-reminiscence")
      ?.addEventListener("click", () => openReminiscenceModal());
    document
      .getElementById("set-btn-achievements")
      ?.addEventListener("click", () => openAchievementsModal());

    document
      .getElementById("set-btn-news")
      ?.addEventListener("click", () => openNewsModal());
    document
      .getElementById("set-btn-terms")
      ?.addEventListener("click", () => openTermsModal());

    document.getElementById("set-btn-reset")?.addEventListener("click", () => {
      showAbyssConfirm(
        `スロット${curSlot}のデータを初期化し、プロローグからやり直しますか？\n（この操作は取り消せません）`,
        "データ初期化の確認",
        () => {
          DUNGEON.stop();
          STATE.resetAllData();
          closeModal();
          showScreen("screen-create");
        },
        true
      );
    });

    document
      .getElementById("set-version-tap")
      ?.addEventListener("click", () => {
        if (CFG.isProd) return;
        adminTapCount += 1;
        if (adminTapCount >= 5) {
          adminTapCount = 0;
          openAdminModal();
        }
      });
  }

  function openTitleSettingsModal() {
    const st = STATE.get();
    const set = st.settings || {};
    const soundOn = set.soundEnabled !== false;
    const bgmPct = Math.round((set.bgmVolume ?? 0.7) * 100);
    const sePct = Math.round((set.seVolume ?? 0.8) * 100);
    const envPct = Math.round((set.envVolume ?? 0.5) * 100);
    const healPct = set.autoHealThreshold ?? 50;

    openModal(
      "設定",
      `
      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ サウンド設定</div>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>サウンド全体 ON/OFF</span>
          <input type="checkbox" id="tset-chk-sound" ${soundOn ? "checked" : ""} />
        </label>
        <label style="font-size:11px;">BGM音量：<b id="tval-bgm-vol">${bgmPct}%</b>
          <input type="range" id="tset-rng-bgm" min="0" max="100" value="${bgmPct}" style="width:100%;" />
        </label>
        <label style="font-size:11px;">SE音量：<b id="tval-se-vol">${sePct}%</b>
          <input type="range" id="tset-rng-se" min="0" max="100" value="${sePct}" style="width:100%;" />
        </label>
        <label style="font-size:11px;">環境音音量：<b id="tval-env-vol">${envPct}%</b>
          <input type="range" id="tset-rng-env" min="0" max="100" value="${envPct}" style="width:100%;" />
        </label>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ 演出・オート設定</div>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>グラフィック品質</span>
          <select id="tset-sel-quality" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="standard" ${set.quality !== "light" ? "selected" : ""}>標準（高演出）</option>
            <option value="light" ${set.quality === "light" ? "selected" : ""}>軽量・省電力</option>
          </select>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>ダメージ数値表示</span>
          <input type="checkbox" id="tset-chk-dmg" ${set.showDamage !== false ? "checked" : ""} />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>画面揺れ演出</span>
          <input type="checkbox" id="tset-chk-shake" ${set.screenShake !== false ? "checked" : ""} />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>オート戦闘デフォルト</span>
          <input type="checkbox" id="tset-chk-auto" ${set.autoBattle ? "checked" : ""} />
        </label>
                <label style="font-size:11px;">オートHP回復しきい値：<b id="tval-heal-th">${healPct}%</b>
          <input type="range" id="tset-rng-heal" min="20" max="80" step="5" value="${healPct}" style="width:100%;" />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span>ドロップ自動分解</span>
          <select id="tset-sel-autodecomp" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="none" ${(set.autoDecomposeRarity || "none") === "none" ? "selected" : ""}>しない</option>
            <option value="common" ${set.autoDecomposeRarity === "common" ? "selected" : ""}>コモン以下</option>
            <option value="uncommon" ${set.autoDecomposeRarity === "uncommon" ? "selected" : ""}>アンコモン以下</option>
            <option value="rare" ${set.autoDecomposeRarity === "rare" ? "selected" : ""}>レア以下</option>
            <option value="epic" ${set.autoDecomposeRarity === "epic" ? "selected" : ""}>エピック以下</option>
            <option value="legendary" ${set.autoDecomposeRarity === "legendary" ? "selected" : ""}>レジェンダリー以下</option>
          </select>
        </label>
      </div>

    `,
      { hideHome: true }
    );

    document
      .getElementById("tset-chk-sound")
      ?.addEventListener("change", (e) => {
        st.settings.soundEnabled = e.target.checked;
        if (SOUND) SOUND.setEnabled(e.target.checked);
        STATE.saveGame();
      });

    const bindRange = (id, labelId, key, isPercentFloat) => {
      document.getElementById(id)?.addEventListener("input", (e) => {
        const v = Number(e.target.value);
        const lbl = document.getElementById(labelId);
        if (lbl) lbl.textContent = `${v}%`;
        st.settings[key] = isPercentFloat ? v / 100 : v;
        if (isPercentFloat && SOUND && SOUND.setVolumes) {
          SOUND.setVolumes({
            bgm: st.settings.bgmVolume,
            se: st.settings.seVolume,
            env: st.settings.envVolume
          });
        }
        STATE.saveGame();
      });
    };
    bindRange("tset-rng-bgm", "tval-bgm-vol", "bgmVolume", true);
    bindRange("tset-rng-se", "tval-se-vol", "seVolume", true);
    bindRange("tset-rng-env", "tval-env-vol", "envVolume", true);
    bindRange("tset-rng-heal", "tval-heal-th", "autoHealThreshold", false);

    document
      .getElementById("tset-sel-quality")
      ?.addEventListener("change", (e) => {
        st.settings.quality = e.target.value;
        STATE.saveGame();
      });
    document.getElementById("tset-chk-dmg")?.addEventListener("change", (e) => {
      st.settings.showDamage = e.target.checked;
      STATE.saveGame();
    });
    document
      .getElementById("tset-chk-shake")
      ?.addEventListener("change", (e) => {
        st.settings.screenShake = e.target.checked;
        STATE.saveGame();
      });
    document
      .getElementById("tset-chk-auto")
      ?.addEventListener("change", (e) => {
        st.settings.autoBattle = e.target.checked;
        STATE.saveGame();
      });
    document
      .getElementById("tset-sel-autodecomp")
      ?.addEventListener("change", (e) => {
        st.settings.autoDecomposeRarity = e.target.value;
        STATE.saveGame();
      });
  }

  function openNewsModal() {
    const items = Array.isArray(DATA.newsItems) ? DATA.newsItems : [];
    const html = items.length
      ? items
          .map(
            (n) => `
      <div class="card-dark">
        <div style="font-size:10px;color:#e4be6a;">${escapeHtml(n.date)}</div>
        <strong style="display:block;margin:2px 0 4px;">${escapeHtml(n.title)}</strong>
        <p style="font-size:11px;color:#cbd5e1;line-height:1.5;">${escapeHtml(n.body)}</p>
      </div>
    `
          )
          .join("")
      : `<div class="card-dark" style="text-align:center;color:#94a3b8;padding:24px 12px;">現在お知らせはありません。</div>`;
    const fromTitle = !document
      .getElementById("screen-top")
      ?.classList.contains("active");
    openModal("お知らせ", html, { hideHome: fromTitle });
  }

  function openTermsModal(activeTab = "terms") {
    const fromTitle = !document
      .getElementById("screen-top")
      ?.classList.contains("active");

    const tabContents = {
      terms: `
        <div class="card-dark" style="line-height:1.7;color:#cbd5e1;font-size:11.5px;">
          <p><strong>第1条（適用）</strong><br>本規約は、${escapeHtml(CFG.studio)}（以下「当方」）が提供するゲーム『${escapeHtml(CFG.appName)}』（以下「本作」）の利用条件を定めるものです。</p>
          <p style="margin-top:8px;"><strong>第2条（セーブデータと引継ぎ）</strong><br>進行データは端末内ストレージ（IndexedDB等）に保存されます。ブラウザのキャッシュ削除・端末故障等によるデータ消失について当方は責任を負いません。クラウド引継ぎコードのデータ保持期限は発行から90日間です。</p>
          <p style="margin-top:8px;"><strong>第3条（禁止事項）</strong><br>セーブデータや通信の不正改ざん、リバースエンジニアリング、サーバーへ過度な負荷をかける行為を禁止します。</p>
          <p style="margin-top:8px;"><strong>第4条（免責・変更）</strong><br>当方は予告なく本作の仕様変更・メンテナンス・提供終了を行うことがあります。</p>
        </div>`,
      privacy: `
        <div class="card-dark" style="line-height:1.7;color:#cbd5e1;font-size:11.5px;">
          <p><strong>1. 個人情報の非収集</strong><br>本作はアカウント登録を必要とせず、氏名・メールアドレス・電話番号等の個人情報を一切収集しません。</p>
          <p style="margin-top:8px;"><strong>2. クラウド引継ぎデータ</strong><br>ユーザーが明示的に「引継ぎコード発行」を行った場合のみ、ゲーム進行データをCloudflare KVへ暗号化署名付きで一時保存し、90日経過後に自動削除します。</p>
          <p style="margin-top:8px;"><strong>3. 不正アクセス対策</strong><br>連打・総当たり攻撃防止のため、接続元IPアドレスを復元不可能な形式（ハッシュ値）に変換し、短時間のみ回数制限に利用します。</p>
        </div>`,
      tokushoho: `
        <div class="card-dark" style="line-height:1.7;color:#cbd5e1;font-size:11.5px;">
          <p><strong>販売事業者・運営統括責任者：</strong>${escapeHtml(CFG.studio)}（代表：${escapeHtml(CFG.developer)}）</p>
          <p style="margin-top:6px;"><strong>提供形態・価格：</strong>ブラウザ先行公開版は無料。将来のAndroid版（買い切り／追加DLC）の価格は各ストア購入画面に表示します。</p>
          <p style="margin-top:6px;"><strong>支払方法・返品：</strong>各プラットフォーム（Google Play等）の決済規定および返金ポリシーに準拠します。デジタルコンテンツの性質上、購入後の返品・キャンセルはお受けできません。</p>
          <p style="margin-top:6px;"><strong>お問い合わせ窓口：</strong>X（@abyss_code_ai）または公式ポータルサイトよりご連絡ください。所在地・電話番号は請求があった場合に遅滞なく開示いたします。</p>
        </div>`,
      rights: `
        <div class="card-dark" style="line-height:1.7;color:#cbd5e1;font-size:11.5px;">
          <p><strong>著作権表記</strong><br>© 2026 ${escapeHtml(CFG.studio)} / ${escapeHtml(CFG.developer)}. All Rights Reserved.</p>
          <p style="margin-top:8px;"><strong>アセット・権利について</strong><br>本作に含まれるプログラム、シナリオ、イラスト、BGM等の著作権および関連権利は当方に帰属します。無断転載・二次配布を禁じます。</p>
          <p style="margin-top:8px;"><strong>アプリ情報</strong><br>${escapeHtml(CFG.appName)}（${escapeHtml(CFG.version)}）</p>
        </div>`
    };

    openModal(
      "規約・ポリシー・権利表記",
      `
      <div class="tab-bar four-cols">
        <button type="button" class="tab-btn ${activeTab === "terms" ? "active" : ""}" data-terms-tab="terms">利用規約</button>
        <button type="button" class="tab-btn ${activeTab === "privacy" ? "active" : ""}" data-terms-tab="privacy">プライバシー</button>
        <button type="button" class="tab-btn ${activeTab === "tokushoho" ? "active" : ""}" data-terms-tab="tokushoho">特商法</button>
        <button type="button" class="tab-btn ${activeTab === "rights" ? "active" : ""}" data-terms-tab="rights">権利表記</button>
      </div>
      ${tabContents[activeTab] || tabContents.terms}
    `,
      { hideHome: fromTitle }
    );

    document.querySelectorAll("[data-terms-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openTermsModal(btn.dataset.termsTab);
      });
    });
  }

  async function openSlotSelectModal() {
    const slots = STATE.getSlotSummaries ? await STATE.getSlotSummaries() : [];
    const curSlot = STATE.getCurrentSlotId ? STATE.getCurrentSlotId() : 1;

    const listHtml = slots
      .map((s) => {
        const isLast = s.slotId === curSlot;
        const dateText = s.updatedAt
          ? new Date(s.updatedAt).toLocaleString("ja-JP")
          : "データなし";
        const detail = s.exists
          ? `${escapeHtml(s.name)} Lv.${s.level}（第${s.chapter}章 B${s.floor}F）`
          : "空きスロット（新しく冒険を始める）";
        return `
          <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;${isLast && s.exists ? "border-color:#e4be6a;" : ""}">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:6px;">
                <strong style="color:${s.exists ? "#f4cf72" : "#94a3b8"};">スロット ${s.slotId}</strong>
                ${isLast && s.exists ? '<span style="font-size:9px;background:#e4be6a;color:#141008;padding:1px 5px;border-radius:4px;font-weight:800;">前回</span>' : ""}
              </div>
              <div style="font-size:11.5px;color:#f8fafc;margin-top:2px;">${detail}</div>
              <div style="font-size:10px;color:#94a3b8;margin-top:2px;">最終保存：${escapeHtml(dateText)}</div>
            </div>
            <button type="button" class="${s.exists ? "btn-primary-sm" : "btn-ghost-sm"}" data-start-slot="${s.slotId}" data-slot-exists="${s.exists ? "1" : "0"}">
              ${s.exists ? "再開" : "新規"}
            </button>
          </div>`;
      })
      .join("");

    openModal(
      "セーブスロット選択",
      `
      <div style="font-size:11px;color:#cbd5e1;line-height:1.5;">
        遊ぶセーブスロットを選んでください。（最大3スロット保存）
      </div>
      ${listHtml}
    `,
      { hideHome: true }
    );

    document.querySelectorAll("[data-start-slot]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (SOUND) SOUND.playSe("click");
        const slotId = Number(btn.dataset.startSlot);
        const exists = btn.dataset.slotExists === "1";
        await STATE.switchSlot(slotId);
        closeModal();
        if (exists) {
          showScreen("screen-top");
        } else {
          renderJobCreator();
          showScreen("screen-create");
        }
      });
    });
  }

  function openTransferModal() {
    const fromTitle = !document
      .getElementById("screen-top")
      ?.classList.contains("active");
    const st = STATE.get();
    const canIssue = Boolean(st && st.created);

    openModal(
      "連携・引継ぎ",
      `
      <div class="card-dark" style="border-color:rgba(244,207,114,0.45);background:rgba(28,22,42,0.92);">
        <div class="field-label" style="color:#f4cf72;margin-bottom:4px;">▼ データ保存と引継ぎの注意事項</div>
        <ul style="font-size:11px;color:#cbd5e1;line-height:1.65;padding-left:16px;">
          <li>通常セーブデータは<strong>ご利用端末のブラウザ内（ローカル）</strong>に保存されます。</li>
          <li>ブラウザのキャッシュ削除や端末の初期化・故障により、端末内のデータは消失します。</li>
          <li>クラウド上の引継ぎデータ保持期限は<strong>発行から90日間</strong>です。期限を過ぎると自動削除されます。</li>
        </ul>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="margin:0;">① 引継ぎコードを発行する（クラウド保存）</div>
        <button type="button" id="btn-issue-transfer" class="btn-secondary-abyss" ${canIssue ? "" : "disabled"}>
          ${canIssue ? "現在のデータをクラウド保存してコード発行" : "冒険を開始すると発行できます"}
        </button>
        <div id="transfer-issued-box" class="hidden" style="display:flex;flex-direction:column;gap:6px;">
          <div id="transfer-issued-code" style="font-size:15px;font-weight:800;color:#fde68a;background:#0b0d15;padding:10px;border-radius:8px;text-align:center;letter-spacing:0.08em;"></div>
          <div id="transfer-issued-exp" style="font-size:10px;color:#94a3b8;text-align:center;"></div>
          <button type="button" id="btn-copy-transfer" class="btn-ghost-sm">コードをコピー</button>
        </div>
      </div>

      <div class="card-dark">
        <label class="field-label" for="input-transfer-code">② 引継ぎコードを入力してデータ復元</label>
        <input type="text" id="input-transfer-code" class="input-abyss" placeholder="ABYSS-XXXXX-XXXXX" />
        <button type="button" id="btn-apply-transfer" class="btn-primary-abyss" style="margin-top:10px;">
          クラウドからデータを復元
        </button>
      </div>
    `,
      { hideHome: fromTitle }
    );

    const issueBtn = document.getElementById("btn-issue-transfer");
    issueBtn?.addEventListener("click", async () => {
      if (!window.ABYSS_TRANSFER) return;
      issueBtn.disabled = true;
      const origText = issueBtn.textContent;
      issueBtn.textContent = "クラウドへ保存中...";
      const res = await window.ABYSS_TRANSFER.issueTransferCode(STATE.get());
      issueBtn.disabled = false;
      issueBtn.textContent = origText;

      if (!res.ok) {
        showAbyssNotice(
          res.message || "発行に失敗しました。",
          "発行エラー",
          true
        );
        return;
      }
      const box = document.getElementById("transfer-issued-box");
      const codeEl = document.getElementById("transfer-issued-code");
      const expEl = document.getElementById("transfer-issued-exp");
      if (codeEl) codeEl.textContent = res.data.code;
      if (expEl && res.data.expiresAt) {
        expEl.textContent = `有効期限：${new Date(res.data.expiresAt).toLocaleDateString("ja-JP")} まで（90日間）`;
      }
      box?.classList.remove("hidden");
      showAbyssNotice(
        "クラウドへ保存し、引継ぎコードを発行しました。\nコードを控えておいてください。",
        "発行完了"
      );
    });

    document
      .getElementById("btn-copy-transfer")
      ?.addEventListener("click", () => {
        const codeText =
          document.getElementById("transfer-issued-code")?.textContent || "";
        if (!codeText) return;
        navigator.clipboard
          ?.writeText(codeText)
          .then(() => {
            showAbyssNotice(`コピーしました：${codeText}`, "コピー完了");
          })
          .catch(() => {});
      });

    const applyBtn = document.getElementById("btn-apply-transfer");
    applyBtn?.addEventListener("click", () => {
      if (!window.ABYSS_TRANSFER) return;
      const val = (
        document.getElementById("input-transfer-code")?.value || ""
      ).trim();
      if (!val) {
        showAbyssNotice("引継ぎコードを入力してください。", "入力エラー", true);
        return;
      }
      const curSlot = STATE.getCurrentSlotId ? STATE.getCurrentSlotId() : 1;
      showAbyssConfirm(
        `現在のスロット${curSlot}のデータを上書きして、クラウドから復元しますか？`,
        "データ復元の確認",
        async () => {
          applyBtn.disabled = true;
          const origText = applyBtn.textContent;
          applyBtn.textContent = "復元中...";
          const res = await window.ABYSS_TRANSFER.restoreTransferCode(val);
          applyBtn.disabled = false;
          applyBtn.textContent = origText;

          if (!res.ok) {
            showAbyssNotice(
              res.message || "復元に失敗しました。",
              "復元エラー",
              true
            );
            return;
          }
          STATE.importCloudState(res.data.payload);
          showAbyssNotice("クラウドからデータを復元しました！", "復元完了");
          closeModal();
          if (
            document.getElementById("screen-top")?.classList.contains("active")
          ) {
            renderTopScreen();
          }
          updateTitleButtons();
        },
        true
      );
    });
  }

  function openAdminModal() {
    if (CFG.isProd || !window.ABYSS_ADMIN) return;
    window.ABYSS_ADMIN.openAdminModal({
      openModal,
      closeModal,
      renderTopScreen,
      showAbyssNotice,
      showAbyssConfirm,
      playAdminStory: (key) => {
        const returnToAdmin = () => {
          showScreen("screen-top");
          openAdminModal();
        };
        if (key === "opening") {
          playOpeningMovie(returnToAdmin);
        } else if (key === "prologue") {
          playStorySequence(
            "ADMIN：プロローグ",
            DATA.prologueStory,
            returnToAdmin,
            true
          );
        } else if (key && key.startsWith("ch_")) {
          const ch = Number(key.replace("ch_", "")) || 1;
          playStorySequence(
            `ADMIN：第${ch}章クリア後`,
            DATA.chapterClearStories[ch] || [],
            returnToAdmin,
            true
          );
        } else if (key === "ending") {
          playStorySequence(
            "ADMIN：第10章エンディング",
            DATA.endingStory,
            returnToAdmin,
            true
          );
        } else if (key === "endroll") {
          startEndrollSequence(returnToAdmin);
        }
      }
    });
  }

  function openHeroDetailModal() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const p = st.player;
    const tierSk = (DATA.jobTierSkills && DATA.jobTierSkills[p.jobId]) || null;
    const isT2 = (p.jobTier || 1) >= 2;
    const isT3 = (p.jobTier || 1) >= 3;

    const tierHtml = tierSk
      ? `
      <div class="card-dark" style="display:flex;flex-direction:column;gap:5px;border-color:rgba(244,207,114,0.45);">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ 2次・3次職 固有パッシブ＆特別アクティブ</div>
        ${
          tierSk.t2Passive
            ? `<div style="font-size:10.5px;opacity:${isT2 ? "1" : "0.55"};line-height:1.4;">
                ${renderTagBadge(isT2 ? "2次解放" : "2次(Lv30)", isT2 ? "#0284c7" : "#475569")}
                <strong>${escapeHtml(tierSk.t2Passive.name)}：</strong>${escapeHtml(tierSk.t2Passive.desc || "")}
              </div>`
            : ""
        }
        ${
          tierSk.t2Active
            ? `<div style="font-size:10.5px;opacity:${isT2 ? "1" : "0.55"};line-height:1.4;">
                ${renderTagBadge(isT2 ? "2次技3" : "2次(Lv30)", isT2 ? "#7c3aed" : "#475569")}
                <strong>${escapeHtml(tierSk.t2Active.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(tierSk.t2Active.type || "技")} / CT:${tierSk.t2Active.ct ?? "-"}s / MP:${tierSk.t2Active.mp ?? "-"}]</small>
                <div style="color:#cbd5e1;margin-top:1px;">${escapeHtml(tierSk.t2Active.desc || "")}</div>
              </div>`
            : ""
        }
        ${
          tierSk.t3Passive
            ? `<div style="font-size:10.5px;opacity:${isT3 ? "1" : "0.55"};line-height:1.4;">
                ${renderTagBadge(isT3 ? "3次解放" : "3次(Lv70)", isT3 ? "#d97706" : "#475569")}
                <strong>${escapeHtml(tierSk.t3Passive.name)}：</strong>${escapeHtml(tierSk.t3Passive.desc || "")}
              </div>`
            : ""
        }
        ${
          tierSk.t3Active
            ? `<div style="font-size:10.5px;opacity:${isT3 ? "1" : "0.55"};line-height:1.4;">
                ${renderTagBadge(isT3 ? "3次奥義" : "3次(Lv70)", isT3 ? "#e11d48" : "#475569")}
                <strong>${escapeHtml(tierSk.t3Active.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(tierSk.t3Active.type || "極意")} / CT:${tierSk.t3Active.ct ?? "-"}s / MP:${tierSk.t3Active.mp ?? "-"}]</small>
                <div style="color:#cbd5e1;margin-top:1px;">${escapeHtml(tierSk.t3Active.desc || "")}</div>
              </div>`
            : ""
        }
      </div>`
      : "";

    const skillsHtml = (comp.job.skillTree || [])
      .map((sk, idx, arr) => {
        const learned = p.level >= sk.lv;
        return `
        <div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${learned ? "1" : "0.52"};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:11.5px;color:${learned ? "#fff" : "#94a3b8"};">${escapeHtml(sk.name)}</strong>
            <span style="font-size:10px;color:${learned ? "#4ade80" : "#94a3b8"};font-weight:700;">${learned ? "習得済" : `Lv.${sk.lv}`}</span>
          </div>
          <div style="margin:3px 0;">${getSkillMetaBadges(sk, p.jobId)}</div>
          <div style="font-size:10px;color:#fde68a;">${getSkillPowerText(sk, idx, arr.length)}</div>
          ${sk.desc ? `<div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.4;">${escapeHtml(sk.desc)}</div>` : ""}
        </div>`;
      })
      .join("");

    openModal(
      "主人公詳細",
      `
      <div class="card-dark" style="display:flex;gap:12px;align-items:center;">
        ${renderHeroLayeredHtml(p.gender, p.jobId, comp.jobDisplayName || comp.job.name, "portrait-sm", true)}
        <div style="flex:1;min-width:0;">
          <h4 style="font-size:15px;">${escapeHtml(p.name)} <span class="lv-tag">Lv.${p.level}</span></h4>
          <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">性別：${p.gender === "female" ? "女性" : "男性"}（一人称：私）</div>
          <div style="font-size:11px;color:#e4be6a;">職業：${escapeHtml(comp.jobDisplayName || comp.job.name)} / ${escapeHtml(comp.buildName)}</div>
          <div style="font-size:10.5px;color:#cbd5e1;margin-top:4px;line-height:1.5;">
            HP:<b>${comp.maxHp}</b> / MP:<b>${comp.maxMp}</b><br>
            攻:<b>${comp.atk}</b> / 防:<b>${comp.def}</b> / 速:<b>${comp.spd.toFixed(2)}</b>
          </div>
        </div>
      </div>
      ${tierHtml}
      <div class="card-dark">
        <div class="field-label">スキル・魔法ツリー（Lv.1〜Lv.100・詳細数値）</div>
        ${skillsHtml}
      </div>
    `
    );
  }

  function getSortedOwnedSpiritIds(sortKey) {
    const st = STATE.get();
    const ids = Object.keys(st.spiritsOwned || {});
    ids.sort((a, b) => {
      const sa = DATA.spirits.find((s) => s.id === a);
      const sb = DATA.spirits.find((s) => s.id === b);
      const oa = st.spiritsOwned[a] || { lb: 0, obtainedOrder: 0 };
      const ob = st.spiritsOwned[b] || { lb: 0, obtainedOrder: 0 };
      if (sortKey === "lb") return (ob.lb || 0) - (oa.lb || 0);
      if (sortKey === "order")
        return (oa.obtainedOrder || 0) - (ob.obtainedOrder || 0);
      return (sb ? sb.star : 0) - (sa ? sa.star : 0);
    });
    return ids;
  }

  function renderSpiritShowcaseNoZoom(spirit, sizeClass) {
    return renderSpiritShowcaseHtml(spirit, sizeClass)
      .replace(/data-zoom-spirit="[^"]*"/g, "")
      .replace("zoomable-art", "");
  }

  function openPartyModal() {
    const st = STATE.get();
    const slotsHtml = [0, 1, 2]
      .map((idx) => {
        const spId = st.partySpiritIds[idx];
        if (!spId) {
          return `
          <div class="pt-slot-card pt-slot-empty" data-pt-slot="${idx}">
            <div class="spirit-showcase-box pt-showcase">
              <span class="spirit-layer-fallback">SLOT ${idx + 1}<br>未編成</span>
            </div>
            <div class="pt-slot-info">
              <div class="pt-slot-head">
                <strong style="color:#94a3b8;">SLOT ${idx + 1}（空き枠）</strong>
              </div>
              <div style="font-size:11px;color:#94a3b8;line-height:1.5;margin-top:6px;">
                タップして同行する英霊を編成できます。
              </div>
            </div>
          </div>`;
        }
        const sv = STATE.getSpiritComputedStats(spId);
        const sp = sv.spirit;
        const eqMap = (st.spiritEquips && st.spiritEquips[spId]) || {};
        const eqCount = Object.values(eqMap).filter(Boolean).length;
        const skillNames = (sp.skills || [])
          .slice(0, 3)
          .map((sk) => sk.name)
          .join(" / ");
        const spareCopies = Math.max(
          0,
          (sv.own.count || 1) - 1 - (sv.own.lb || 0)
        );
        return `
        <div class="pt-slot-card" data-pt-slot="${idx}">
          ${renderSpiritShowcaseNoZoom(sp, "pt-showcase")}
          <div class="pt-slot-info">
            <div class="pt-slot-head">
              <span class="pt-slot-num">SLOT ${idx + 1}</span>
              <strong class="pt-slot-name">${escapeHtml(sp.name)}</strong>
              <span class="lv-tag">+${sv.own.lb || 0}凸</span>
              <button type="button" class="btn-ghost-sm" data-pt-detail="${spId}" style="margin-left:auto;padding:2px 7px;font-size:9.5px;">詳細</button>
            </div>
            <div class="pt-slot-sub">
              <span>Lv.${sv.level}</span>
              <span>${escapeHtml(sv.job.name)}（${escapeHtml(sv.job.role)}）</span>
              <span>装備 ${eqCount}/7</span>
            </div>
            <div class="pt-slot-stats-grid">
              <span>HP <b>${sv.maxHp}</b></span>
              <span>MP <b>${sv.maxMp}</b></span>
              <span>攻 <b>${sv.atk}</b></span>
              <span>防 <b>${sv.def}</b></span>
              <span>速 <b>${sv.spd}</b></span>
              <span>凸素材 <b>${spareCopies}</b></span>
            </div>
            <div class="pt-slot-trait">特性：${escapeHtml(sp.trait || "なし")}</div>
            <div class="pt-slot-skills">技：${escapeHtml(skillNames || "なし")}</div>
          </div>
        </div>`;
      })
      .join("");

    openModal(
      "パーティー編成（同行英霊3枠）",
      `
      <div style="font-size:11px;color:#cbd5e1;text-align:center;">
        変更したい枠をタップすると英霊選択画面へ移動します
      </div>
      <div class="pt-three-slots">${slotsHtml}</div>
    `,
      { fixedHeight: true }
    );

    document.querySelectorAll("[data-pt-detail]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (SOUND) SOUND.playSe("click");
        openSpiritDetailModal(btn.dataset.ptDetail, () => openPartyModal());
      });
    });

    document.querySelectorAll("[data-pt-slot]").forEach((el) => {
      el.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activePartySlot = parseInt(el.dataset.ptSlot, 10);
        const curSpId = st.partySpiritIds[activePartySlot] || null;
        openPartySelectModal(activePartySlot, curSpId);
      });
    });
  }

  function openPartySelectModal(slotIdx, pickedSpiritId) {
    const st = STATE.get();
    const ownedIds = getSortedOwnedSpiritIds(activeSpiritSort);
    const pickedSv = pickedSpiritId
      ? STATE.getSpiritComputedStats(pickedSpiritId)
      : null;

    const poolHtml = ownedIds
      .map((id) => {
        const sv = STATE.getSpiritComputedStats(id);
        const inPtIdx = st.partySpiritIds.indexOf(id);
        const isPicked = id === pickedSpiritId;
        const statusLabel = isPicked
          ? "選択中"
          : inPtIdx !== -1
            ? `枠${inPtIdx + 1}に編成中`
            : `+${sv.own.lb || 0}凸`;
        return `
        <div class="spirit-tile ${inPtIdx !== -1 ? "in-pt" : ""} ${isPicked ? "selected-pick" : ""}" data-pick-spirit="${id}">
          ${renderSpiritShowcaseNoZoom(sv.spirit, "tile-showcase")}
          <div style="font-size:11px;font-weight:700;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(sv.spirit.name)}</div>
          <div style="font-size:9px;color:${isPicked ? "#f4cf72" : inPtIdx !== -1 ? "#4ade80" : "#94a3b8"};">${statusLabel}</div>
        </div>`;
      })
      .join("");

    openModal(
      `枠${slotIdx + 1} の英霊を選択`,
      `
      <div class="sticky-top-bar">
        <div class="tab-bar" style="margin-bottom:0;">
          <button type="button" class="tab-btn ${activeSpiritSort === "rarity" ? "active" : ""}" data-ptsel-sort="rarity">レアリティ順</button>
          <button type="button" class="tab-btn ${activeSpiritSort === "lb" ? "active" : ""}" data-ptsel-sort="lb">限界突破順</button>
          <button type="button" class="tab-btn ${activeSpiritSort === "order" ? "active" : ""}" data-ptsel-sort="order">獲得順</button>
        </div>
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 10px;">
                    <div style="font-size:11px;min-width:0;flex:1;">
            選択中：<strong style="color:#f4cf72;">${pickedSv ? escapeHtml(pickedSv.spirit.name) : "なし（未編成）"}</strong>
            ${pickedSv ? `<div style="font-size:9.5px;color:#94a3b8;">${escapeHtml(pickedSv.job.name)} / HP:${pickedSv.maxHp} 攻:${pickedSv.atk}</div><div style="font-size:9px;color:#e4be6a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(pickedSv.spirit.trait || "")}</div>` : ""}
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            ${pickedSv ? `<button type="button" id="btn-ptsel-detail" class="btn-ghost-sm">詳細</button>` : ""}
            <button type="button" id="btn-ptsel-clear" class="btn-ghost-sm">外す</button>
            <button type="button" id="btn-ptsel-cancel" class="btn-ghost-sm">戻る</button>
            <button type="button" id="btn-ptsel-ok" class="btn-primary-sm">OK</button>
          </div>

        </div>
      </div>
      <div class="spirit-grid">${poolHtml}</div>
    `,
      { fixedHeight: true }
    );

    document.querySelectorAll("[data-ptsel-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeSpiritSort = btn.dataset.ptselSort;
        openPartySelectModal(slotIdx, pickedSpiritId);
      });
    });

    document.querySelectorAll("[data-pick-spirit]").forEach((el) => {
      el.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openPartySelectModal(slotIdx, el.dataset.pickSpirit);
      });
    });

    document
      .getElementById("btn-ptsel-detail")
      ?.addEventListener("click", () => {
        if (!pickedSpiritId) return;
        if (SOUND) SOUND.playSe("click");
        openSpiritDetailModal(pickedSpiritId, () =>
          openPartySelectModal(slotIdx, pickedSpiritId)
        );
      });

    document
      .getElementById("btn-ptsel-cancel")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openPartyModal();
      });

    document
      .getElementById("btn-ptsel-clear")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        st.partySpiritIds[slotIdx] = null;
        st.partySpiritIds = st.partySpiritIds.filter(Boolean);
        STATE.saveGame();
        openPartyModal();
      });

    document.getElementById("btn-ptsel-ok")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      if (pickedSpiritId) {
        const existingIdx = st.partySpiritIds.indexOf(pickedSpiritId);
        if (existingIdx !== -1 && existingIdx !== slotIdx) {
          const prevInTarget = st.partySpiritIds[slotIdx] || null;
          st.partySpiritIds[existingIdx] = prevInTarget;
        }
        st.partySpiritIds[slotIdx] = pickedSpiritId;
        st.partySpiritIds = st.partySpiritIds.filter(Boolean).slice(0, 3);
      } else {
        st.partySpiritIds[slotIdx] = null;
        st.partySpiritIds = st.partySpiritIds.filter(Boolean);
      }
      STATE.saveGame();
      openPartyModal();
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
    `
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

  function openSpiritDetailModal(spId, onBack = null) {
    const st = STATE.get();
    const sp = DATA.spirits.find((s) => s.id === spId);
    if (!sp) return;
    const owned = Boolean(st.spiritsOwned && st.spiritsOwned[spId]);
    const sv = owned
      ? STATE.getSpiritComputedStats(spId)
      : {
          spirit: sp,
          own: { lb: 0, count: 0 },
          level: 1,
          maxHp: "-",
          maxMp: "-",
          atk: "-",
          def: "-"
        };
    const maxLb = CFG.gacha.maxLimitBreak || 10;
    const curLb = sv.own.lb || 0;
    const isMaxLb = curLb >= maxLb;
    const spareCopies = owned
      ? Math.max(0, (sv.own.count || 1) - 1 - curLb)
      : 0;
    const backBtnHtml =
      typeof onBack === "function"
        ? `<div style="margin-bottom:6px;"><button type="button" id="btn-spirit-detail-back" class="btn-ghost-sm">◀ 戻る</button></div>`
        : "";

    const skillsHtml = (sp.skills || [])
      .map((sk, idx, arr) => {
        const learned = sv.level >= (sk.lv || 1);
        return `
        <div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${learned ? "1" : "0.52"};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:11.5px;color:${learned ? "#fff" : "#94a3b8"};">${escapeHtml(sk.name)}</strong>
            <span style="font-size:10px;color:${learned ? "#4ade80" : "#94a3b8"};font-weight:700;">${learned ? "習得済" : `Lv.${sk.lv}`}</span>
          </div>
          <div style="margin:3px 0;">${getSkillMetaBadges(sk, sp.jobId)}</div>
          <div style="font-size:10px;color:#fde68a;">${getSkillPowerText(sk, idx, arr.length)}</div>
          ${sk.desc ? `<div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.4;">${escapeHtml(sk.desc)}</div>` : ""}
        </div>`;
      })
      .join("");

    const lbButtonHtml = isMaxLb
      ? `<button type="button" id="btn-do-lb" class="btn-ghost-sm" style="margin-top:8px;opacity:0.65;cursor:not-allowed;" disabled>最大限界突破済（MAX）</button>`
      : spareCopies > 0
        ? `<button type="button" id="btn-do-lb" class="btn-primary-sm" style="margin-top:8px;">限界突破する（かぶり素材：${spareCopies}体）</button>`
        : `<button type="button" id="btn-do-lb" class="btn-ghost-sm" style="margin-top:8px;opacity:0.65;cursor:not-allowed;" disabled>限界突破不可（かぶり所持なし）</button>`;

    openModal(
      `${sp.name} 詳細`,
      `
      ${backBtnHtml}
      <div class="card-dark" style="text-align:center;">

        ${renderSpiritShowcaseHtml(sp, "detail-showcase")}
        <h4 style="margin-top:8px;font-size:15px;">${escapeHtml(sp.name)} <span class="lv-tag">+${curLb}/${maxLb}凸</span></h4>
        <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">
          性別：${escapeHtml(sp.gender)} / 身長：${escapeHtml(sp.height)} / 体重：${escapeHtml(sp.weight)}<br>
          好きなもの：${escapeHtml(sp.favorite)}
        </div>
        <div style="font-size:11px;color:#e4be6a;margin-top:4px;">HP:${sv.maxHp} / MP:${sv.maxMp} / 攻:${sv.atk} / 防:${sv.def}</div>
        <div style="font-size:10px;color:#94a3b8;margin-top:4px;">※限界突破は同一英霊のかぶり所持でのみ行えます</div>
        ${lbButtonHtml}
      </div>
      <div class="card-dark">
        <div class="field-label">プロフィール・物語</div>
        <p style="font-size:11px;line-height:1.55;color:#cbd5e1;">${escapeHtml(sp.bio)}</p>
        <p style="font-size:11px;line-height:1.55;color:#94a3b8;margin-top:6px;">${escapeHtml(sp.storySetting || "")}</p>
      </div>
            <div class="card-dark" style="border-color:rgba(165,180,252,0.4);">
        <div class="field-label" style="color:#a5b4fc;margin-bottom:4px;">▼ パッシブ特性（常時発動）</div>
        <div style="font-size:11px;color:#f8fafc;line-height:1.45;">${escapeHtml(sp.trait || "なし")}</div>
      </div>
      <div class="card-dark">
        <div class="field-label">習得スキル・魔法（属性・状態異常・数値目安）</div>
        ${skillsHtml}
      </div>

    `
    );

    document
      .getElementById("btn-spirit-detail-back")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        if (typeof onBack === "function") onBack();
      });

    if (owned && !isMaxLb && spareCopies > 0) {
      document.getElementById("btn-do-lb")?.addEventListener("click", () => {
        showAbyssConfirm(
          `${sp.name}を限界突破（+${curLb + 1}凸）しますか？\n（同一英霊のかぶり素材を1体消費します）`,
          "限界突破の確認",
          () => {
            const res = FORGE_GACHA.limitBreakSpirit(spId);
            showAbyssNotice(
              res.msg,
              res.ok ? "限界突破成功！" : "限界突破不可",
              !res.ok
            );
            if (res.ok) {
              STATE.saveGame();
              openSpiritDetailModal(spId, onBack);
            }
          },
          false
        );
      });
    }
  }

  function getActiveMemberTargets() {
    const st = STATE.get();
    const list = [
      {
        key: "player",
        label: `${st.player.name}（主人公）`,
        eqMap: st.player.equipment
      }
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
            盾: null
          };
        }
        list.push({
          key: spId,
          label: `${sp.name}（同行英霊）`,
          eqMap: st.spiritEquips[spId]
        });
      }
    });
    return list;
  }

  let activeEquipHideEquipped = true;
  let activeEquipSlotFilter = "all";
  let activeEquipSort = "rarity";

  function openEquipModal() {
    const onDungeonNow = Boolean(
      document.getElementById("screen-dungeon")?.classList.contains("active")
    );
    if (onDungeonNow && DUNGEON && typeof DUNGEON.setPaused === "function") {
      DUNGEON.setPaused(true);
    }
    const targets = getActiveMemberTargets();

    const curTarget =
      targets.find((t) => t.key === activeEquipTarget) || targets[0];
    activeEquipTarget = curTarget.key;
    const st = STATE.get();

    const targetTabs = targets
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${t.key === activeEquipTarget ? "active" : ""}" data-eq-target="${t.key}">${escapeHtml(t.label)}</button>`
      )
      .join("");

    const renderEquipOpsHtml = (eq) => {
      if (!eq || !Array.isArray(eq.randomOptions) || !eq.randomOptions.length) {
        return "";
      }
      return `<div style="display:flex;flex-direction:column;gap:2px;margin-top:3px;padding-top:3px;border-top:1px solid rgba(255,255,255,0.08);">
        ${eq.randomOptions
          .map(
            (op) =>
              `<div style="font-size:9.5px;color:${op.isSpecial ? "#fde047" : "#a5b4fc"};">${op.isSpecial ? "★ " : "・"}${escapeHtml(op.label)}</div>`
          )
          .join("")}
      </div>`;
    };

    const slotsHtml = DATA.equipSlots
      .map((slot) => {
        const uid = curTarget.eqMap[slot];
        const item = STATE.getEquipByUid(uid);
        const rObj = item
          ? DATA.rarities.find((r) => r.key === item.rarity) || DATA.rarities[0]
          : null;
        const isLocked = Boolean(item && item.is_locked);
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <div style="min-width:0;flex:1;">
            <small style="color:#94a3b8;">${slot}</small>
            <div>
              <strong style="color:${rObj ? rObj.color : "#94a3b8"};">${item ? escapeHtml(item.name) + (item.enhance ? ` +${item.enhance}` : "") : "未装備"}</strong>
              ${item ? `<div style="font-size:10px;color:#cbd5e1;">攻+${item.atk} 防+${item.def} HP+${item.hp}</div>` : ""}
              ${item ? renderEquipOpsHtml(item) : ""}
            </div>
          </div>
          ${
            item
              ? `<div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">
                  <button type="button" class="btn-ghost-sm" data-eq-lock="${item.uid}" title="保護ロック" style="padding:5px 7px;color:${isLocked ? "#facc15" : "#64748b"};border-color:${isLocked ? "rgba(250,204,21,0.65)" : "rgba(255,255,255,0.16)"};">${isLocked ? "★" : "☆"}</button>
                  <button type="button" class="btn-ghost-sm" data-unequip-slot="${slot}">外す</button>
                </div>`
              : ""
          }
        </div>`;
      })
      .join("");

    const allEquippedSet = new Set();
    Object.values(st.player.equipment || {}).forEach(
      (u) => u && allEquippedSet.add(u)
    );
    Object.values(st.spiritEquips || {}).forEach((map) => {
      Object.values(map || {}).forEach((u) => u && allEquippedSet.add(u));
    });

    const rarityRankMap = {
      mythic: 6,
      legendary: 5,
      epic: 4,
      rare: 3,
      uncommon: 2,
      common: 1
    };

    const filteredEquips = (st.equips || [])
      .filter((eq) => {
        if (activeEquipHideEquipped && allEquippedSet.has(eq.uid)) return false;
        if (
          activeEquipSlotFilter !== "all" &&
          eq.slot !== activeEquipSlotFilter
        )
          return false;
        return true;
      })
      .sort((a, b) => {
        if (activeEquipSort === "enhance") {
          return (b.enhance || 0) - (a.enhance || 0);
        }
        if (activeEquipSort === "atk") {
          return (b.atk || 0) - (a.atk || 0);
        }
        if (activeEquipSort === "def") {
          return (b.def || 0) - (a.def || 0);
        }
        const ra = rarityRankMap[a.rarity] || 0;
        const rb = rarityRankMap[b.rarity] || 0;
        if (rb !== ra) return rb - ra;
        return (b.enhance || 0) - (a.enhance || 0);
      });

    const slotFilterBtns = [
      { key: "all", label: "全部位" },
      ...DATA.equipSlots.map((sl) => ({ key: sl, label: sl }))
    ]
      .map(
        (f) =>
          `<button type="button" class="tab-btn ${activeEquipSlotFilter === f.key ? "active" : ""}" style="padding:5px 4px;font-size:10px;" data-eq-slot-filter="${f.key}">${escapeHtml(f.label)}</button>`
      )
      .join("");

    const invHtml = filteredEquips
      .map((eq) => {
        const rObj =
          DATA.rarities.find((r) => r.key === eq.rarity) || DATA.rarities[0];
        const isEq = allEquippedSet.has(eq.uid);
        const isLocked = Boolean(eq.is_locked);
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:6px;${isEq ? "border-color:rgba(228,190,106,0.45);" : isLocked ? "border-color:rgba(250,204,21,0.55);" : ""}">
          <div style="min-width:0;flex:1;">
            <strong style="color:${rObj.color};">${escapeHtml(eq.name)}</strong> ${eq.enhance ? `+${eq.enhance}` : ""} <small>[${eq.slot} / ${rObj.name}]</small>
            ${isEq ? '<span style="font-size:9px;background:#f4cf72;color:#141008;font-weight:800;padding:1px 5px;border-radius:4px;margin-left:4px;">装備中</span>' : ""}
            <div style="font-size:10px;color:#94a3b8;">攻+${eq.atk} 防+${eq.def} HP+${eq.hp}</div>
            ${renderEquipOpsHtml(eq)}
          </div>
          <div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">
            <button type="button" class="btn-ghost-sm" data-eq-lock="${eq.uid}" title="保護ロック" style="padding:5px 7px;color:${isLocked ? "#facc15" : "#64748b"};border-color:${isLocked ? "rgba(250,204,21,0.65)" : "rgba(255,255,255,0.16)"};">${isLocked ? "★" : "☆"}</button>
            <button type="button" class="btn-primary-sm" data-equip-uid="${eq.uid}">装備</button>
          </div>
        </div>`;
      })
      .join("");

    openModal(
      "装備管理",
      `
      <div class="tab-bar">${targetTabs}</div>
      ${slotsHtml}
      <div class="field-label" style="margin-top:8px;color:#f4cf72;">▼ 所持装備一覧（絞り込み・並び替え）</div>
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeEquipHideEquipped ? "active" : ""}" data-eq-hide="1">未装備のみ</button>
        <button type="button" class="tab-btn ${!activeEquipHideEquipped ? "active" : ""}" data-eq-hide="0">すべて表示</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
        ${slotFilterBtns}
      </div>
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeEquipSort === "rarity" ? "active" : ""}" data-eq-sort="rarity">レアリティ順</button>
        <button type="button" class="tab-btn ${activeEquipSort === "enhance" ? "active" : ""}" data-eq-sort="enhance">強化値順</button>
        <button type="button" class="tab-btn ${activeEquipSort === "atk" ? "active" : ""}" data-eq-sort="atk">攻撃順</button>
        <button type="button" class="tab-btn ${activeEquipSort === "def" ? "active" : ""}" data-eq-sort="def">防御順</button>
      </div>
      ${invHtml || '<div class="card-dark" style="color:#94a3b8;">該当する装備がありません。</div>'}
    `
    );

    document.querySelectorAll("[data-eq-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeEquipTarget = btn.dataset.eqTarget;
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-eq-hide]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeEquipHideEquipped = btn.dataset.eqHide === "1";
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-eq-slot-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeEquipSlotFilter = btn.dataset.eqSlotFilter;
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-eq-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeEquipSort = btn.dataset.eqSort;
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

    document.querySelectorAll("[data-eq-lock]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const eq = STATE.getEquipByUid(btn.dataset.eqLock);
        if (!eq) return;
        eq.is_locked = !eq.is_locked;
        if (SOUND) SOUND.playSe("click");
        STATE.saveGame();
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-equip-uid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.equipUid;
        const eq = STATE.getEquipByUid(uid);
        if (!eq) return;

        const targetJob =
          curTarget.key === "player"
            ? STATE.getJob(st.player.jobId)
            : (() => {
                const sp = DATA.spirits.find((s) => s.id === curTarget.key);
                return STATE.getJob(sp ? sp.jobId : "blade");
              })();

        if (eq.slot === "武器") {
          const wCat = eq.weaponCategory || (eq.isStaff ? "magic" : null);
          if (
            wCat &&
            targetJob.weaponCategory &&
            wCat !== targetJob.weaponCategory
          ) {
            const reqLabel =
              targetJob.weaponCategory === "magic" ? "魔導武器" : "物理武器";
            showAbyssNotice(
              `${targetJob.name}は${reqLabel}のみ装備できます。`,
              "装備制限",
              true
            );
            return;
          }
        } else if (eq.slot === "盾") {
          const curWeapon = STATE.getEquipByUid(curTarget.eqMap["武器"]);
          if (curWeapon && curWeapon.hands === 2) {
            showAbyssNotice(
              "両手武器を装備中は盾を装備できません。\n先に片手武器へ変更するか、武器を外してください。",
              "装備制限",
              true
            );
            return;
          }
          if (eq.shieldType === "heavy") {
            if (!targetJob.allowHeavyShield) {
              showAbyssNotice(
                "大盾はアイギスナイト系統のみ装備できます。",
                "装備制限",
                true
              );
              return;
            }
          } else {
            if (!targetJob.allowLightShield && !targetJob.allowShield) {
              showAbyssNotice(
                `${targetJob.name}は盾を装備できません。（アイギス・プリーストのみ可）`,
                "装備制限",
                true
              );
              return;
            }
          }
        } else if (eq.slot === "鎧") {
          if (
            eq.armorType &&
            targetJob.armorType &&
            eq.armorType !== targetJob.armorType
          ) {
            const armorLabelMap = {
              heavy: "重装",
              light: "軽装",
              cloth: "布"
            };
            showAbyssNotice(
              `${targetJob.name}は「${armorLabelMap[targetJob.armorType] || targetJob.armorType}」の鎧のみ装備できます。`,
              "装備制限",
              true
            );
            return;
          }
        }

        STATE.unequipFromAll(uid);
        curTarget.eqMap[eq.slot] = uid;
        if (eq.slot === "武器" && eq.hands === 2 && curTarget.eqMap["盾"]) {
          curTarget.eqMap["盾"] = null;
          showAbyssNotice(
            "両手武器を装備したため、装備中の盾を自動で外しました。",
            "盾の自動解除"
          );
        }
        STATE.saveGame();
        renderTopScreen();
        openEquipModal();
      });
    });
  }

  function openBagModal(inDungeonMode) {
    const st = STATE.get();
    if (inDungeonMode && DUNGEON && typeof DUNGEON.setPaused === "function") {
      DUNGEON.setPaused(true);
    }
    const keyItems = st.keyItems || [];

    if (keyItems.length && !keyItems.includes(selectedKeyItemName)) {
      selectedKeyItemName = keyItems[0];
    }

    let bodyHtml = "";
    if (activeBagTab === "consumables") {
      bodyHtml = DATA.consumables
        .map((c) => {
          const cnt = st.consumables[c.id] || 0;
          return `
          <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong>${escapeHtml(c.name)}</strong> ×${cnt}
                            <div style="font-size:10px;color:#94a3b8;">効果：${escapeHtml(formatConsumableEffect(c))}</div>
            </div>
            ${inDungeonMode && cnt > 0 && c.type !== "revive" ? `<button type="button" class="btn-primary-sm" data-use-pot="${c.id}">使用</button>` : ""}

          </div>`;
        })
        .join("");
    } else if (activeBagTab === "key") {
      const selLore = selectedKeyItemName
        ? DATA.keyItemLore[selectedKeyItemName] || {
            subtitle: "大事なもの",
            story: "詳細は不明です。"
          }
        : null;
      const detailBoxHtml = selectedKeyItemName
        ? `
        <div class="card-dark" style="border:1.5px solid #e4be6a;background:rgba(28,24,46,0.95);">
          <div style="font-size:10px;color:#e4be6a;font-weight:700;">${escapeHtml(selLore.subtitle)}</div>
          <strong style="display:block;font-size:14px;color:#fff;margin:2px 0 6px;">${escapeHtml(selectedKeyItemName)}</strong>
          <p style="font-size:11.5px;color:#e2e8f0;line-height:1.6;">${escapeHtml(selLore.story)}</p>
        </div>`
        : `<div class="card-dark" style="color:#94a3b8;">項目をタップすると詳細が表示されます。</div>`;

      const listHtml = keyItems
        .map((k) => {
          const lore = DATA.keyItemLore[k] || { subtitle: "大事なもの" };
          const isSel = k === selectedKeyItemName;
          return `
          <div class="card-dark" style="cursor:pointer;${isSel ? "border-color:#e4be6a;background:rgba(228,190,106,0.14);" : ""}" data-key-item="${escapeHtml(k)}">
            <strong>${escapeHtml(k)}</strong>
            <div style="font-size:10px;color:#e4be6a;">${escapeHtml(lore.subtitle)}</div>
          </div>`;
        })
        .join("");

      bodyHtml = `${detailBoxHtml}<div style="display:flex;flex-direction:column;gap:6px;">${listHtml || "<p>大事なものはまだありません。</p>"}</div>`;
    } else {
      bodyHtml =
        (st.equips || [])
          .map(
            (eq) => `
          <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong>${escapeHtml(eq.name)}</strong> ${eq.enhance ? `+${eq.enhance}` : ""} <small>[${escapeHtml(eq.slot)}]</small>
              <div style="font-size:10px;color:#94a3b8;">攻+${eq.atk} 防+${eq.def} HP+${eq.hp}</div>
            </div>
          </div>`
          )
          .join("") || "<p>所持している装備はありません。</p>";
    }

    openModal(
      "かばん",
      `
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeBagTab === "consumables" ? "active" : ""}" data-bag-tab="consumables">消耗品</button>
        <button type="button" class="tab-btn ${activeBagTab === "key" ? "active" : ""}" data-bag-tab="key">大事なもの</button>
        <button type="button" class="tab-btn ${activeBagTab === "equips" ? "active" : ""}" data-bag-tab="equips">装備</button>
      </div>
      ${bodyHtml}
    `
    );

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
    const curTarget =
      targets.find((t) => t.key === activeStatusTarget) || targets[0];
    activeStatusTarget = curTarget.key;

    const targetTabs = targets
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${t.key === activeStatusTarget ? "active" : ""}" data-st-target="${t.key}">${escapeHtml(t.label)}</button>`
      )
      .join("");

    const isPlayer = curTarget.key === "player";
    const p = st.player;

    if (isPlayer) {
      const comp = STATE.getPlayerComputedStats();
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
          <div style="margin-top:4px;color:#e4be6a;">HP:${comp.maxHp} / MP:${comp.maxMp} / 攻撃:${comp.atk} / 防御:${comp.def} / 速度:${comp.spd.toFixed(2)}</div>
          <div style="margin-top:4px;font-size:10px;color:#cbd5e1;">
            会心率上限:<b>75%</b> ／ 会心ダメ:<b>150〜350%</b> ／ 回避上限:<b>65%</b> ／ 防御貫通上限:<b>70%</b>
          </div>
          <div style="margin-top:4px;font-size:10px;color:#a5b4fc;">
            職業：${escapeHtml(comp.jobDisplayName || comp.job.name)}（${escapeHtml(comp.job.role)}）
          </div>
        </div>

        <div class="card-dark">
          ${allocRow("vit", "VIT（体力・防御）")}
          ${allocRow("mnd", "MND（精神・MP）")}
          ${allocRow("str", "STR（攻撃力）")}
          ${allocRow("agi", "AGI（素早さ）")}
          <button type="button" id="btn-reset-sp" class="btn-ghost-abyss" style="margin-top:8px;">再割り振り</button>
        </div>
      `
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
        if (refund <= 0) return;
        showAbyssConfirm(
          `振り分けたステータス（${refund} SP分）をすべてリセットしますか？`,
          "再割り振りの確認",
          () => {
            p.stats = { vit: 0, mnd: 0, str: 0, agi: 0 };
            p.sp += refund;
            STATE.saveGame();
            renderTopScreen();
            openStatusModal();
          },
          true
        );
      });
    } else {
      const sv = STATE.getSpiritComputedStats(curTarget.key);
      if (!st.spiritStats) st.spiritStats = {};
      if (!st.spiritStats[curTarget.key]) {
        st.spiritStats[curTarget.key] = { vit: 0, mnd: 0, str: 0, agi: 0 };
      }
      const spStats = st.spiritStats[curTarget.key];
      const usedSp = spStats.vit + spStats.mnd + spStats.str + spStats.agi;
      const totalSp = (sv.level - 1) * 2 + (sv.own.lb || 0) * 3;
      const remainSp = Math.max(0, totalSp - usedSp);

      const allocRow = (statKey, label) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;">
          <span>${label}：<strong>${spStats[statKey]}</strong></span>
          <button type="button" class="btn-primary-sm" data-sp-alloc="${statKey}" ${remainSp > 0 ? "" : "disabled"}>+1</button>
        </div>`;

      openModal(
        "ステータス強化",
        `
        <div class="tab-bar">${targetTabs}</div>
        <div class="card-dark">
          <div>${escapeHtml(sv.spirit.name)} Lv.${sv.level}（+${sv.own.lb || 0}凸） / 残りSP：<strong>${remainSp}</strong></div>
          <div style="margin-top:4px;color:#e4be6a;">HP:${sv.maxHp} / MP:${sv.maxMp} / 攻撃:${sv.atk} / 防御:${sv.def} / 速度:${sv.spd}</div>
        </div>
        <div class="card-dark">
          ${allocRow("vit", "VIT（体力・防御）")}
          ${allocRow("mnd", "MND（精神・MP）")}
          ${allocRow("str", "STR（攻撃力）")}
          ${allocRow("agi", "AGI（素早さ）")}
          <button type="button" id="btn-reset-sp-spirit" class="btn-ghost-abyss" style="margin-top:8px;">再割り振り</button>
        </div>
      `
      );

      document.querySelectorAll("[data-sp-alloc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (remainSp <= 0) return;
          spStats[btn.dataset.spAlloc] += 1;
          STATE.saveGame();
          openStatusModal();
        });
      });

      document
        .getElementById("btn-reset-sp-spirit")
        ?.addEventListener("click", () => {
          if (usedSp <= 0) return;
          showAbyssConfirm(
            `${sv.spirit.name}の振り分けステータス（${usedSp} SP分）をリセットしますか？`,
            "再割り振りの確認",
            () => {
              st.spiritStats[curTarget.key] = {
                vit: 0,
                mnd: 0,
                str: 0,
                agi: 0
              };
              STATE.saveGame();
              openStatusModal();
            },
            true
          );
        });
    }

    document.querySelectorAll("[data-st-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeStatusTarget = btn.dataset.stTarget;
        openStatusModal();
      });
    });
  }

  function openJobAndBuildModal() {
    const st = STATE.get();
    const p = st.player;
    const comp = STATE.getPlayerComputedStats();
    const curTier = Math.max(1, Math.min(3, Number(p.jobTier) || 1));
    const tiers = (DATA.jobTiers && DATA.jobTiers[p.jobId]) || {};
    const canT2 = STATE.canUnlockJobTier
      ? STATE.canUnlockJobTier(2)
      : p.level >= 30;
    const canT3 = STATE.canUnlockJobTier
      ? STATE.canUnlockJobTier(3)
      : p.level >= 70;

    // 段階切替カード（1次選択時は2次を表示、2次選択時は3次を表示）
    const nextTier = curTier === 1 ? 2 : 3;
    const nextInfo = tiers[nextTier] || {
      name: "未定",
      reqLv: nextTier === 2 ? 30 : 70,
      desc: ""
    };
    const nextUnlocked = nextTier === 2 ? canT2 : canT3;
    const tierCardHtml = `
      <div class="card-dark" style="border-color:rgba(165,180,252,0.45);">
        <div class="field-label" style="color:#a5b4fc;margin-bottom:6px;">▼ 転職段階（現在：${curTier}次職 / ${escapeHtml(comp.jobDisplayName)}）</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
          <button type="button" class="tab-btn ${curTier === 1 ? "active" : ""}" data-set-tier="1">1次職</button>
          <button type="button" class="tab-btn ${curTier === 2 ? "active" : ""}" data-set-tier="2" ${canT2 ? "" : "disabled"}>2次職${canT2 ? "" : "🔒"}</button>
          <button type="button" class="tab-btn ${curTier === 3 ? "active" : ""}" data-set-tier="3" ${canT3 ? "" : "disabled"}>3次職${canT3 ? "" : "🔒"}</button>
        </div>
        <div style="padding:8px;border-radius:8px;background:rgba(10,12,22,0.65);border:1px solid rgba(255,255,255,0.1);">
          <div style="font-size:11px;font-weight:700;color:${nextUnlocked ? "#4ade80" : "#f4cf72"};">
            ${nextTier}次職：${escapeHtml(nextInfo.name)}（${nextUnlocked ? "解放済み" : `未開放・条件：Lv.${nextInfo.reqLv}`}）
          </div>
          ${
            nextUnlocked
              ? `<p style="font-size:10.5px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(nextInfo.desc || "")}</p>`
              : `<p style="font-size:10px;color:#94a3b8;margin-top:4px;">条件を満たすまでクラス名と転職条件のみ表示されます。</p>`
          }
        </div>
      </div>`;

    const jobsHtml = DATA.jobs
      .map((j) => {
        const isCur = j.id === p.jobId;
        return `
        <button type="button" class="job-chip ${isCur ? "active" : ""}" data-change-job="${j.id}">
          <strong>${escapeHtml(j.name)} ${isCur ? "★" : ""}</strong>
          <small>${escapeHtml(j.role)}</small>
        </button>`;
      })
      .join("");

    const buildsHtml = comp.builds
      .map(
        (bName, idx) => `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;">
          <div>
            <strong>${escapeHtml(bName)}</strong>
            <div style="font-size:10px;color:#94a3b8;">${escapeHtml(comp.job.name)} 専用ビルド</div>
          </div>
          <button type="button" class="${p.buildIndex === idx ? "btn-ghost-sm" : "btn-primary-sm"}" data-build-idx="${idx}">
            ${p.buildIndex === idx ? "選択中" : "選択"}
          </button>
        </div>`
      )
      .join("");

    openModal(
      "転職・性別・ビルド編成",
      `
      <div style="display:flex;justify-content:flex-end;margin-bottom:4px;">
        <button type="button" id="btn-open-skillset-from-job" class="btn-secondary-abyss" style="width:auto;min-height:32px;padding:4px 12px;font-size:11px;">⚙ スキルマイセット登録（S1〜S3）</button>
      </div>
      <div class="card-dark" style="display:flex;gap:12px;align-items:center;border-color:rgba(228,190,106,0.45);">

        ${renderHeroLayeredHtml(p.gender, p.jobId, comp.jobDisplayName, "portrait-sm", true, curTier)}
        <div style="flex:1;min-width:0;">
          <div class="role-badge">${escapeHtml(comp.job.role)}</div>
          <h4 style="font-size:15px;color:#fff;">${escapeHtml(comp.jobDisplayName)}</h4>
          <p style="font-size:11px;color:#cbd5e1;line-height:1.45;margin-top:3px;">${escapeHtml((tiers[curTier] && tiers[curTier].desc) || comp.job.desc)}</p>
          <div style="font-size:10px;color:#e4be6a;margin-top:4px;">装備適正：${escapeHtml(comp.job.equipHint)}</div>
        </div>
      </div>

            ${tierCardHtml}

      <div class="card-dark" style="border-color:rgba(56,189,248,0.45);">
        <div class="field-label" style="color:#7dd3fc;margin-bottom:6px;">▼ サブ職パッシブ継承枠（最大3枠）</div>
        <div style="font-size:10px;color:#cbd5e1;margin-bottom:6px;">他職業の2次・3次パッシブを最大3つまで継承できます。</div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${[0, 1, 2]
            .map((slotIdx) => {
              const curVal = (p.subPassives && p.subPassives[slotIdx]) || "";
              const opts = DATA.jobs
                .filter((j) => j.id !== p.jobId)
                .map((j) => {
                  const ts =
                    (DATA.jobTierSkills && DATA.jobTierSkills[j.id]) || {};
                  const p2 = ts.t2Passive ? ts.t2Passive.name : "";
                  const p3 = ts.t3Passive ? ts.t3Passive.name : "";
                  return [
                    p2
                      ? `<option value="${j.id}:t2" ${curVal === `${j.id}:t2` ? "selected" : ""}>${escapeHtml(j.name)} [2次] ${escapeHtml(p2)}</option>`
                      : "",
                    p3
                      ? `<option value="${j.id}:t3" ${curVal === `${j.id}:t3` ? "selected" : ""}>${escapeHtml(j.name)} [3次] ${escapeHtml(p3)}</option>`
                      : ""
                  ].join("");
                })
                .join("");
              return `
                <label style="font-size:10px;display:flex;align-items:center;gap:6px;">
                  <span style="min-width:44px;color:#f4cf72;font-weight:700;">枠${slotIdx + 1}</span>
                  <select class="input-abyss" data-sub-passive-slot="${slotIdx}" style="padding:4px 6px;font-size:10.5px;flex:1;">
                    <option value="" ${!curVal ? "selected" : ""}>未設定</option>
                    ${opts}
                  </select>
                </label>`;
            })
            .join("")}
        </div>
      </div>


      <div class="card-dark" style="padding:10px;">
        <div class="field-label" style="color:#f4cf72;margin-bottom:6px;">▼ 性別切替（立ち絵連動）</div>
        <div class="gender-selector">
          <button type="button" class="btn-choice ${p.gender !== "female" ? "active" : ""}" data-switch-gender="male">男性</button>
          <button type="button" class="btn-choice ${p.gender === "female" ? "active" : ""}" data-switch-gender="female">女性</button>
        </div>
      </div>

      <div class="field-label" style="color:#f4cf72;margin-top:2px;">▼ ステップ1：職業を選ぶ（いつでも転職可能）</div>
      <div class="job-list-grid">${jobsHtml}</div>

      <div class="field-label" style="color:#a5b4fc;margin-top:6px;">▼ ステップ2：${escapeHtml(comp.job.name)} のビルドを選ぶ</div>
      <div style="display:flex;flex-direction:column;gap:6px;">${buildsHtml}</div>
    `
    );

    document
      .getElementById("btn-open-skillset-from-job")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openSkillSetModal();
      });

    document.querySelectorAll("[data-set-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextT = Number(btn.dataset.setTier) || 1;
        if (STATE.canUnlockJobTier && !STATE.canUnlockJobTier(nextT)) return;
        if (SOUND) SOUND.playSe("skill");
        p.jobTier = nextT;
        const nextComp = STATE.getPlayerComputedStats();
        p.hp = Math.min(p.hp || nextComp.maxHp, nextComp.maxHp);
        p.mp = Math.min(p.mp || nextComp.maxMp, nextComp.maxMp);
        STATE.saveGame();
        renderTopScreen();
        openJobAndBuildModal();
      });
    });

    document.querySelectorAll("[data-switch-gender]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        p.gender = btn.dataset.switchGender;
        STATE.saveGame();
        renderTopScreen();
        openJobAndBuildModal();
      });
    });

    document.querySelectorAll("[data-change-job]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("skill");
        if (!p.skillSetsByJob) p.skillSetsByJob = {};
        if (Array.isArray(p.skillSets) && p.skillSets.length >= 3) {
          p.skillSetsByJob[p.jobId] = p.skillSets;
        }
        p.jobId = btn.dataset.changeJob;
        p.buildIndex = 0;
        if (
          !Array.isArray(p.skillSetsByJob[p.jobId]) ||
          p.skillSetsByJob[p.jobId].length < 3
        ) {
          p.skillSetsByJob[p.jobId] = [
            { name: "セット1（汎用）", activeIds: [], ultimateId: "" },
            { name: "セット2（ボス）", activeIds: [], ultimateId: "" },
            { name: "セット3（耐久）", activeIds: [], ultimateId: "" }
          ];
        }
        p.skillSets = p.skillSetsByJob[p.jobId];
        const nextComp = STATE.getPlayerComputedStats();
        p.hp = Math.min(p.hp || nextComp.maxHp, nextComp.maxHp);
        p.mp = Math.min(p.mp || nextComp.maxMp, nextComp.maxMp);
        STATE.saveGame();
        renderTopScreen();
        openJobAndBuildModal();
      });
    });

    document.querySelectorAll("[data-build-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        p.buildIndex = parseInt(btn.dataset.buildIdx, 10);
        STATE.saveGame();
        renderTopScreen();
        openJobAndBuildModal();
      });
    });

    document.querySelectorAll("[data-sub-passive-slot]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const slotIdx = Number(sel.dataset.subPassiveSlot) || 0;
        const nextList = [0, 1, 2].map((i) => {
          const el = document.querySelector(`[data-sub-passive-slot="${i}"]`);
          return el ? el.value : (p.subPassives && p.subPassives[i]) || "";
        });
        if (STATE.setSubPassives) STATE.setSubPassives(nextList);
        else p.subPassives = nextList.filter(Boolean).slice(0, 3);
        STATE.saveGame();
        if (SOUND) SOUND.playSe("click");
      });
    });
  }

  function openSkillSetModal() {
    const st = STATE.get();
    const p = st.player;
    const comp = STATE.getPlayerComputedStats();
    const job = comp.job;
    const tierSk = (DATA.jobTierSkills && DATA.jobTierSkills[p.jobId]) || null;

    // 選べるスキル候補一覧（職業スキルツリー＋2次・3次職アクティブ）
    const candidates = [];
    (job.skillTree || []).forEach((sk) => {
      if (p.level >= sk.lv) {
        candidates.push({
          id: sk.name,
          label: `${sk.name} (Lv.${sk.lv} / MP:${sk.mp})`
        });
      }
    });
    if (tierSk) {
      if (p.jobTier >= 2 && tierSk.t2Active) {
        candidates.push({
          id: tierSk.t2Active.name,
          label: `[2次特別] ${tierSk.t2Active.name}`
        });
      }
      if (p.jobTier >= 3 && tierSk.t3Active) {
        candidates.push({
          id: tierSk.t3Active.name,
          label: `[3次極意] ${tierSk.t3Active.name}`
        });
      }
    }
    if (!candidates.length) {
      (job.skills || ["技1", "技2"]).forEach((n) => {
        candidates.push({ id: n, label: n });
      });
    }

    if (!p.skillSetsByJob) p.skillSetsByJob = {};
    if (
      !Array.isArray(p.skillSetsByJob[p.jobId]) ||
      p.skillSetsByJob[p.jobId].length < 3
    ) {
      p.skillSetsByJob[p.jobId] = [
        { name: "セット1（汎用）", activeIds: [], ultimateId: "" },
        { name: "セット2（ボス）", activeIds: [], ultimateId: "" },
        { name: "セット3（耐久）", activeIds: [], ultimateId: "" }
      ];
    }
    p.skillSets = p.skillSetsByJob[p.jobId];

    const activeIdx = Math.max(
      0,
      Math.min(2, Number(p.activeSkillSetIndex) || 0)
    );

    const cardsHtml = p.skillSets
      .map((s, idx) => {
        const acts = Array.isArray(s.activeIds) ? s.activeIds : [];
        const makeOpts = (selectedVal, allowEmpty) => {
          const emptyOpt = allowEmpty
            ? `<option value="" ${!selectedVal ? "selected" : ""}>自動（職業初期）</option>`
            : "";
          return (
            emptyOpt +
            candidates
              .map(
                (c) =>
                  `<option value="${escapeHtml(c.id)}" ${selectedVal === c.id ? "selected" : ""}>${escapeHtml(c.label)}</option>`
              )
              .join("")
          );
        };

        return `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;border-color:${idx === activeIdx ? "#e4be6a" : "rgba(255,255,255,0.12)"};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong style="color:${idx === activeIdx ? "#f4cf72" : "#cbd5e1"};font-size:12px;">S${idx + 1} マイセット</strong>
              ${idx === activeIdx ? '<span style="font-size:9px;background:#e4be6a;color:#141008;padding:1px 6px;border-radius:4px;font-weight:800;">使用中</span>' : `<button type="button" class="btn-ghost-sm" data-ss-use="${idx}" style="font-size:10px;padding:2px 8px;">使用</button>`}
            </div>
            <label style="font-size:10.5px;">セット名
              <input type="text" class="input-abyss" data-ss-name="${idx}" value="${escapeHtml(s.name || `セット${idx + 1}`)}" maxlength="12" style="padding:5px 8px;font-size:11.5px;" />
            </label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
              ${[0, 1, 2, 3]
                .map(
                  (slot) => `
                  <label style="font-size:10px;">技${slot + 1}
                    <select class="input-abyss" data-ss-slot="${idx}_${slot}" style="padding:4px 5px;font-size:10.5px;">
                      ${makeOpts(acts[slot] || "", true)}
                    </select>
                  </label>`
                )
                .join("")}
            </div>
            <label style="font-size:10px;">奥義枠
              <select class="input-abyss" data-ss-ult="${idx}" style="padding:4px 5px;font-size:10.5px;">
                ${makeOpts(s.ultimateId || "", true)}
              </select>
            </label>
            <button type="button" class="btn-primary-sm" data-ss-save="${idx}">S${idx + 1} を保存</button>
          </div>`;
      })
      .join("");

    openModal(
      "スキルマイセット登録（S1〜S3）",
      `
      <div style="font-size:11px;color:#cbd5e1;line-height:1.5;">
        習得済みのスキル・2次/3次職特別技から好きな技を選んで、S1〜S3に保存できます。
      </div>
      ${cardsHtml}
    `,
      { fixedHeight: true }
    );

    document.querySelectorAll("[data-ss-use]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ssUse) || 0;
        if (typeof STATE.setActiveSkillSet === "function") {
          STATE.setActiveSkillSet(idx);
        } else {
          p.activeSkillSetIndex = idx;
        }
        STATE.saveGame();
        if (SOUND) SOUND.playSe("click");
        openSkillSetModal();
      });
    });

    document.querySelectorAll("[data-ss-save]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ssSave) || 0;
        const nameEl = document.querySelector(`[data-ss-name="${idx}"]`);
        const ultEl = document.querySelector(`[data-ss-ult="${idx}"]`);
        const activeIds = [0, 1, 2, 3].map((slot) => {
          const sel = document.querySelector(`[data-ss-slot="${idx}_${slot}"]`);
          return sel ? sel.value : "";
        });
        p.skillSets[idx] = {
          name: (nameEl ? nameEl.value : "").trim() || `セット${idx + 1}`,
          activeIds,
          ultimateId: ultEl ? ultEl.value : ""
        };
        STATE.saveGame();
        if (SOUND) SOUND.playSe("skill");
        showAbyssNotice(
          `S${idx + 1}「${p.skillSets[idx].name}」を保存しました！`,
          "マイセット保存"
        );
        openSkillSetModal();
      });
    });
  }

  function openForgeModal() {
    const st = STATE.get();
    const targets = getActiveMemberTargets();
    const curTarget =
      targets.find((t) => t.key === activeForgeTarget) || targets[0];
    activeForgeTarget = curTarget.key;

    const targetTabs = targets
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${t.key === activeForgeTarget ? "active" : ""}" data-fg-target="${t.key}">${escapeHtml(t.label)}</button>`
      )
      .join("");

    const allEquippedSet = new Set();
    Object.values(st.player.equipment || {}).forEach(
      (u) => u && allEquippedSet.add(u)
    );
    Object.values(st.spiritEquips || {}).forEach((map) => {
      Object.values(map || {}).forEach((u) => u && allEquippedSet.add(u));
    });

    const rarityRankMap = {
      mythic: 6,
      legendary: 5,
      epic: 4,
      rare: 3,
      uncommon: 2,
      common: 1
    };

    const renderEquipRow = (eq, slotLabel, isEquipped) => {
      const rule = CFG.forge.levels[eq.enhance + 1];
      const rObj =
        DATA.rarities.find((r) => r.key === eq.rarity) || DATA.rarities[0];
      const isLocked = Boolean(eq.is_locked);
      const boxStyle = isEquipped
        ? "display:flex;flex-direction:column;gap:5px;border:1.5px solid #e4be6a;background:linear-gradient(135deg,rgba(228,190,106,0.18) 0%,rgba(24,28,48,0.95) 100%);"
        : isLocked
          ? "display:flex;flex-direction:column;gap:5px;border:1px solid rgba(250,204,21,0.55);"
          : "display:flex;flex-direction:column;gap:5px;";
      const badgeHtml = isEquipped
        ? `<span style="display:inline-block;font-size:9px;font-weight:800;color:#141008;background:#f4cf72;padding:1px 6px;border-radius:5px;margin-left:4px;">装備中</span>`
        : "";
      const opsHtml =
        Array.isArray(eq.randomOptions) && eq.randomOptions.length
          ? `<div style="display:flex;flex-direction:column;gap:3px;border-top:1px solid rgba(255,255,255,0.08);padding-top:4px;">
              ${eq.randomOptions
                .map(
                  (op, opIdx) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10px;">
                    <span style="color:${op.isSpecial ? "#fde047" : "#a5b4fc"};">${op.isSpecial ? "★ " : "・"}${escapeHtml(op.label)}</span>
                    ${
                      op.isSpecial
                        ? `<span style="font-size:9px;color:#94a3b8;">特別枠</span>`
                        : `<button type="button" class="btn-ghost-sm" data-forge-reroll="${eq.uid}" data-op-idx="${opIdx}" style="padding:1px 6px;font-size:9.5px;">再抽選(石15)</button>`
                    }
                  </div>`
                )
                .join("")}
            </div>`
          : "";
      return `
      <div class="card-dark" style="${boxStyle}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
          <div style="min-width:0;flex:1;">
            <div style="font-size:10px;color:${isEquipped ? "#f4cf72" : "#94a3b8"};">${escapeHtml(slotLabel)} / <span style="color:${rObj.color};">${escapeHtml(rObj.name)}</span></div>
            <div style="margin-top:1px;">
              <strong style="color:${rObj.color};">${escapeHtml(eq.name)} +${eq.enhance}</strong>${badgeHtml}
            </div>
            <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">
              攻+${eq.atk} 防+${eq.def} HP+${eq.hp} ｜ ${rule ? `次：石${rule.stones} / ${rule.gold}G（${rule.success}%）` : "最大強化"}
            </div>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;align-items:center;">
            <button type="button" class="btn-ghost-sm" data-forge-lock="${eq.uid}" title="保護ロック" style="padding:5px 7px;color:${isLocked ? "#facc15" : "#64748b"};border-color:${isLocked ? "rgba(250,204,21,0.65)" : "rgba(255,255,255,0.16)"};">${isLocked ? "★" : "☆"}</button>
            ${rule ? `<button type="button" class="btn-primary-sm" data-forge-enh="${eq.uid}">強化</button>` : ""}
            <button type="button" class="btn-ghost-sm" data-forge-dec="${eq.uid}" ${isLocked ? "disabled style='opacity:0.35;cursor:not-allowed;'" : ""}>分解</button>
          </div>
        </div>
        ${opsHtml}
      </div>`;
    };

    const equippedSlotsHtml = DATA.equipSlots
      .map((slot) => {
        const uid = curTarget.eqMap[slot];
        const eq = STATE.getEquipByUid(uid);
        if (!eq) {
          return `
          <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;opacity:0.55;">
            <div>
              <div style="font-size:10px;color:#94a3b8;">${escapeHtml(slot)}</div>
              <div style="font-size:11px;color:#94a3b8;">未装備</div>
            </div>
          </div>`;
        }
        return renderEquipRow(eq, slot, true);
      })
      .join("");

    const unequippedList = st.equips
      .filter((eq) => !allEquippedSet.has(eq.uid))
      .sort((a, b) => {
        if (activeForgeSort === "enhance") {
          return (b.enhance || 0) - (a.enhance || 0);
        }
        if (activeForgeSort === "slot") {
          const sa = DATA.equipSlots.indexOf(a.slot);
          const sb = DATA.equipSlots.indexOf(b.slot);
          if (sa !== sb) return sa - sb;
        }
        const ra = rarityRankMap[a.rarity] || 0;
        const rb = rarityRankMap[b.rarity] || 0;
        if (rb !== ra) return rb - ra;
        return (b.enhance || 0) - (a.enhance || 0);
      });

    const unequippedHtml = unequippedList
      .map((eq) => renderEquipRow(eq, `未装備 [${eq.slot}]`, false))
      .join("");

    openModal(
      "鍛冶（強化・分解）",
      `
      <div class="sticky-top-bar">

        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:8px 10px;border-color:rgba(103,212,255,0.4);">
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <span>錬成石：<strong style="color:#67d4ff;font-size:13px;">${st.currencies.stones}個</strong></span>
            <span>欠片：<strong style="color:#c084fc;font-size:13px;">${st.currencies.abyssShards || 0}個</strong></span>
            <span>G：<strong style="color:#f4cf72;font-size:13px;">${st.currencies.gold}G</strong></span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="btn-open-shard-craft" class="btn-primary-sm" style="font-size:11px;">欠片クラフト</button>
            <button type="button" id="btn-open-bulk-decomp" class="btn-secondary-abyss" style="width:auto;min-height:30px;padding:4px 10px;font-size:11px;">まとめて一括分解</button>
          </div>
        </div>

        <div class="tab-bar" style="margin-bottom:0;">${targetTabs}</div>
      </div>


      <div class="field-label" style="color:#f4cf72;margin-top:2px;">▼ ${escapeHtml(curTarget.label)} の装備中スロット</div>
      ${equippedSlotsHtml}
      <div class="field-label" style="margin-top:8px;">▼ 未装備の所持武具一覧（☆タップでお気に入り保護）</div>
            <div class="tab-bar">
        <button type="button" class="tab-btn ${activeForgeSort === "rarity" ? "active" : ""}" data-fg-sort="rarity">レアリティ順</button>
        <button type="button" class="tab-btn ${activeForgeSort === "enhance" ? "active" : ""}" data-fg-sort="enhance">強化値順</button>
        <button type="button" class="tab-btn ${activeForgeSort === "slot" ? "active" : ""}" data-fg-sort="slot">部位順</button>
      </div>
      ${unequippedHtml || '<div class="card-dark" style="color:#94a3b8;">未装備の武具はありません。</div>'}
    `
    );
    document
      .querySelector("#modal-backdrop .modal-window")
      ?.classList.add("forge-bg-active");

    document.querySelectorAll("[data-fg-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeForgeTarget = btn.dataset.fgTarget;
        openForgeModal();
      });
    });
    document.querySelectorAll("[data-fg-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeForgeSort = btn.dataset.fgSort;
        openForgeModal();
      });
    });
    document.querySelectorAll("[data-forge-lock]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const eq = STATE.getEquipByUid(btn.dataset.forgeLock);
        if (!eq) return;
        eq.is_locked = !eq.is_locked;
        if (SOUND) SOUND.playSe("click");
        STATE.saveGame();
        openForgeModal();
      });
    });
    document.querySelectorAll("[data-forge-enh]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.forgeEnh;
        const eq = STATE.getEquipByUid(uid);
        if (!eq) return;
        const nextRule = CFG.forge.levels[(eq.enhance || 0) + 1];
        const execEnhance = () => {
          const res = FORGE_GACHA.enhanceEquip(uid);
          const isFail =
            res.status === "demote" || res.status === "fail" || !res.ok;
          showAbyssNotice(
            res.msg,
            isFail ? "鍛冶・強化結果" : "鍛冶・強化成功！",
            isFail
          );
          STATE.saveGame();
          renderTopScreen();
          openForgeModal();
        };
        if (nextRule && nextRule.demote > 0) {
          showAbyssConfirm(
            `${eq.name} +${eq.enhance} を +${eq.enhance + 1} へ強化しますか？\n（成功:${nextRule.success}% / 降格リスク:${nextRule.demote}%）`,
            "高段階強化の確認",
            execEnhance,
            true
          );
        } else {
          execEnhance();
        }
      });
    });

    document.querySelectorAll("[data-forge-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.forgeDec;
        const eq = STATE.getEquipByUid(uid);
        if (!eq) return;
        if (eq.is_locked) {
          showAbyssNotice(
            `${eq.name}は保護ロック中のため分解できません。`,
            "保護中",
            true
          );
          return;
        }
        const isEqNow = allEquippedSet.has(uid);
        const warnPrefix = isEqNow ? "⚠️ 現在装備中の武具です！\n" : "";
        showAbyssConfirm(
          `${warnPrefix}${eq.name}${eq.enhance ? ` +${eq.enhance}` : ""} を分解しますか？\n（この操作は取り消せません）`,
          "装備分解の確認",
          () => {
            const res = FORGE_GACHA.decomposeEquip(uid);
            if (res && !res.blocked) {
              showAbyssNotice(
                `${res.name}を分解しました。\n獲得：錬成石 +${res.gainedStones}個 / ${res.gainedGold}G`,
                "装備分解完了"
              );
            }
            STATE.saveGame();
            renderTopScreen();
            openForgeModal();
          },
          true
        );
      });
    });

    document
      .getElementById("btn-open-bulk-decomp")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openBulkDecomposeModal();
      });

    document
      .getElementById("btn-open-shard-craft")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openShardCraftModal();
      });

    document.querySelectorAll("[data-forge-reroll]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.forgeReroll;
        const opIdx = Number(btn.dataset.opIdx) || 0;
        if (!FORGE_GACHA || typeof FORGE_GACHA.rerollEquipOption !== "function")
          return;
        const res = FORGE_GACHA.rerollEquipOption(uid, opIdx);
        showAbyssNotice(res.msg, res.ok ? "再鍛造完了" : "再鍛造不可", !res.ok);
        if (res.ok) {
          STATE.saveGame();
          renderTopScreen();
          openForgeModal();
        }
      });
    });
  }

  function openShardCraftModal() {
    const st = STATE.get();
    const shards = st.currencies.abyssShards || 0;
    const slotBtns = (DATA.equipSlots || [])
      .map(
        (sl) =>
          `<button type="button" class="btn-primary-sm" data-craft-slot="${escapeHtml(sl)}" ${shards >= 5 ? "" : "disabled"}>${escapeHtml(sl)}（5個）</button>`
      )
      .join("");
    openModal(
      "深淵の欠片クラフト",
      `
      <div class="card-dark" style="text-align:center;">
        <div>所持 深淵の欠片：<strong style="color:#c084fc;font-size:15px;">${shards}個</strong></div>
        <div style="font-size:10.5px;color:#cbd5e1;margin-top:4px;">5個消費で、現在の最高到達階層に応じた最新連番「深淵の覇王 #N」セット武具を確定生成します。</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">${slotBtns}</div>
      <div style="margin-top:8px;"><button type="button" id="btn-craft-back" class="btn-ghost-abyss">◀ 鍛冶へ戻る</button></div>
      `
    );
    document
      .getElementById("btn-craft-back")
      ?.addEventListener("click", () => openForgeModal());
    document.querySelectorAll("[data-craft-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (
          !FORGE_GACHA ||
          typeof FORGE_GACHA.craftAbyssSetEquip !== "function"
        )
          return;
        const res = FORGE_GACHA.craftAbyssSetEquip(btn.dataset.craftSlot);
        showAbyssNotice(
          res.msg,
          res.ok ? "クラフト完了！" : "クラフト不可",
          !res.ok
        );
        if (res.ok) {
          STATE.saveGame();
          renderTopScreen();
          openShardCraftModal();
        }
      });
    });
  }

  let bulkDecompSlots = new Set(DATA.equipSlots);
  let bulkDecompRarities = new Set(["common", "uncommon"]);

  function openBulkDecomposeModal() {
    const st = STATE.get();
    const allEquippedSet = new Set();
    Object.values(st.player.equipment || {}).forEach(
      (u) => u && allEquippedSet.add(u)
    );
    Object.values(st.spiritEquips || {}).forEach((map) => {
      Object.values(map || {}).forEach((u) => u && allEquippedSet.add(u));
    });

    const targets = (st.equips || []).filter(
      (eq) =>
        !allEquippedSet.has(eq.uid) &&
        !eq.is_locked &&
        bulkDecompSlots.has(eq.slot) &&
        bulkDecompRarities.has(eq.rarity)
    );

    let estStones = 0;
    let estGold = 0;
    targets.forEach((eq) => {
      const rObj =
        DATA.rarities.find((r) => r.key === eq.rarity) || DATA.rarities[0];
      estStones += Math.max(
        1,
        Math.round((2 + (eq.enhance || 0) * 2) * rObj.mult)
      );
      estGold += Math.max(
        20,
        Math.round((40 + (eq.enhance || 0) * 50) * rObj.mult)
      );
    });

    const slotBtnsHtml = DATA.equipSlots
      .map((sl) => {
        const on = bulkDecompSlots.has(sl);
        return `<button type="button" class="tab-btn ${on ? "active" : ""}" data-bulk-slot="${escapeHtml(sl)}">${escapeHtml(sl)}</button>`;
      })
      .join("");

    const rareBtnsHtml = DATA.rarities
      .map((r) => {
        const on = bulkDecompRarities.has(r.key);
        return `<button type="button" class="tab-btn ${on ? "active" : ""}" style="${on ? `border-color:${r.color};color:${r.color};` : ""}" data-bulk-rare="${r.key}">${escapeHtml(r.name)}</button>`;
      })
      .join("");

    openModal(
      "一括分解（部位・レア度選択）",
      `
      <div class="sticky-top-bar">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="font-size:11px;color:#cbd5e1;">※装備中・★保護中は自動で除外されます</span>
          <button type="button" id="btn-bulk-back-forge" class="btn-ghost-sm">◀ 鍛冶へ戻る</button>
        </div>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="field-label" style="margin:0;color:#f4cf72;">▼ 分解する部位を選択</span>
          <div style="display:flex;gap:4px;">
            <button type="button" id="btn-bulk-slot-all" class="btn-ghost-sm">全選択</button>
            <button type="button" id="btn-bulk-slot-none" class="btn-ghost-sm">解除</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">${slotBtnsHtml}</div>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <span class="field-label" style="margin:0;color:#f4cf72;">▼ 分解するレア度を選択</span>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;">${rareBtnsHtml}</div>
      </div>

      <div class="card-dark" style="border-color:rgba(244,207,114,0.5);text-align:center;">
        <div style="font-size:12px;color:#e2e8f0;">分解対象：<strong style="font-size:16px;color:#f4cf72;">${targets.length} 件</strong></div>
        <div style="font-size:11px;color:#94a3b8;margin-top:4px;">
          獲得予定：錬成石 <strong style="color:#67d4ff;">+${estStones}個</strong> ／ <strong style="color:#f4cf72;">+${estGold}G</strong>
        </div>
        <button type="button" id="btn-exec-bulk-decomp" class="btn-danger-abyss" style="margin-top:10px;min-height:44px;font-size:13px;" ${targets.length > 0 ? "" : "disabled"}>
          選択した ${targets.length} 件を一括分解する
        </button>
      </div>
    `,
      { fixedHeight: true }
    );

    document
      .getElementById("btn-bulk-back-forge")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openForgeModal();
      });

    document
      .getElementById("btn-bulk-slot-all")
      ?.addEventListener("click", () => {
        bulkDecompSlots = new Set(DATA.equipSlots);
        openBulkDecomposeModal();
      });

    document
      .getElementById("btn-bulk-slot-none")
      ?.addEventListener("click", () => {
        bulkDecompSlots = new Set();
        openBulkDecomposeModal();
      });

    document.querySelectorAll("[data-bulk-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sl = btn.dataset.bulkSlot;
        if (bulkDecompSlots.has(sl)) bulkDecompSlots.delete(sl);
        else bulkDecompSlots.add(sl);
        if (SOUND) SOUND.playSe("click");
        openBulkDecomposeModal();
      });
    });

    document.querySelectorAll("[data-bulk-rare]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rk = btn.dataset.bulkRare;
        if (bulkDecompRarities.has(rk)) bulkDecompRarities.delete(rk);
        else bulkDecompRarities.add(rk);
        if (SOUND) SOUND.playSe("click");
        openBulkDecomposeModal();
      });
    });

    document
      .getElementById("btn-exec-bulk-decomp")
      ?.addEventListener("click", () => {
        if (!targets.length) return;
        showAbyssConfirm(
          `対象 ${targets.length} 件の未装備・未保護武具を一括分解しますか？\n（獲得予定：錬成石 +${estStones}個 / +${estGold}G）`,
          "一括分解の確認",
          () => {
            let totalStones = 0;
            let totalGold = 0;
            let count = 0;
            targets.forEach((eq) => {
              const res = FORGE_GACHA.decomposeEquip(eq.uid);
              if (res && !res.blocked) {
                totalStones += res.gainedStones;
                totalGold += res.gainedGold;
                count += 1;
              }
            });
            STATE.saveGame();
            renderTopScreen();
            showAbyssNotice(
              `${count} 件の武具を一括分解しました！\n獲得：錬成石 +${totalStones}個 / +${totalGold}G`,
              "一括分解完了"
            );
            openBulkDecomposeModal();
          },
          true
        );
      });
  }

  function getTodayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function ensureShopDailyState(st) {
    const today = getTodayDateKey();
    if (
      !st.shopDailyBought ||
      st.shopDailyBought.date !== today ||
      !st.shopDailyBought.items
    ) {
      st.shopDailyBought = { date: today, items: {} };
    }
    return st.shopDailyBought.items;
  }

  function openShopModal() {
    const st = STATE.get();
    const curGold = st.currencies.gold || 0;
    const curCh = st.progress.cleared
      ? CFG.maxChapter
      : Math.max(1, Number(st.progress.chapter) || 1);
    const dailyBought = ensureShopDailyState(st);
    const bodyEl = document.getElementById("shop-screen-body");
    if (!bodyEl) return;

    showScreen("screen-shop");
    const shopImg = document.getElementById("shop-stage-img");
    if (shopImg && shopImg.dataset.src) {
      if (!shopImg.getAttribute("src")) {
        shopImg.src = shopImg.dataset.src;
      }
      shopImg.classList.remove("hidden");
    }

    if (SOUND) SOUND.playBgm("shop");

    const catalog = [
      {
        id: "soul_exchange",
        name: "英霊魂交換",
        price: 150,
        minChapter: 1,
        dailyLimit: 10,
        owned: st.currencies.souls || 0,
        desc: "単価：150G → 英霊魂1個",
        btnLabel: "交換",
        onBuy: (q) => {
          st.currencies.souls += q;
        }
      },
      {
        id: "stone_exchange",
        name: "錬成石交換",
        price: 300,
        minChapter: 7,
        dailyLimit: 10,
        owned: st.currencies.stones || 0,
        desc: "単価：300G → 錬成石1個（鍛冶強化素材）",
        btnLabel: "交換",
        onBuy: (q) => {
          st.currencies.stones += q;
        }
      },
      ...DATA.consumables.map((c) => ({
        id: c.id,
        name: c.name,
        price: c.price,
        minChapter: c.minChapter || 1,
        dailyLimit: c.dailyLimit || 0,
        owned: st.consumables[c.id] || 0,
        desc: `単価：${c.price}G / ${formatConsumableEffect(c)}`,
        btnLabel: "購入",
        onBuy: (q) => {
          st.consumables[c.id] = (st.consumables[c.id] || 0) + q;
        }
      }))
    ];

    const listHtml = catalog
      .map((item) => {
        const unlocked = curCh >= item.minChapter;
        const bought = Number(dailyBought[item.id]) || 0;
        const remain =
          item.dailyLimit > 0 ? Math.max(0, item.dailyLimit - bought) : 999;
        const soldOut = item.dailyLimit > 0 && remain <= 0;
        const limitBadge =
          item.dailyLimit > 0
            ? `<span style="font-size:9.5px;color:${soldOut ? "#ff6b81" : "#38bdf8"};margin-left:4px;">本日残り ${remain}/${item.dailyLimit}</span>`
            : "";

        if (!unlocked) {
          return `
            <div class="card-dark" style="opacity:0.5;display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <strong>🔒 ${escapeHtml(item.name)}</strong>
                <div style="font-size:10px;color:#94a3b8;">${escapeHtml(item.desc)}</div>
              </div>
              <span style="font-size:10px;color:#f4cf72;font-weight:700;white-space:nowrap;">第${item.minChapter}章で解放</span>
            </div>`;
        }

        const overInit = item.price > curGold;
        return `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;${soldOut ? "opacity:0.65;" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <div>
                <strong>${escapeHtml(item.name)}</strong> <small style="color:#94a3b8;">(所持:${item.owned})</small>${limitBadge}
                <div style="font-size:10px;color:#e4be6a;">${escapeHtml(item.desc)}</div>
              </div>
              <div style="display:flex;align-items:center;gap:4px;">
                <input type="number" min="1" max="${remain}" value="1" class="input-abyss" style="width:56px;padding:5px 4px;text-align:center;font-size:12px;" data-shop-qty="${item.id}" ${soldOut ? "disabled" : ""} />
                <span style="font-size:11px;color:#cbd5e1;">個</span>
                <button type="button" class="btn-primary-sm" data-shop-buy="${item.id}" ${soldOut ? "disabled" : ""}>${soldOut ? "売切" : item.btnLabel}</button>
              </div>
            </div>
            <div id="shop-total-${item.id}" style="font-size:11px;text-align:right;color:${soldOut ? "#94a3b8" : overInit ? "#ff6b81" : "#86efac"};font-weight:700;">
              ${soldOut ? "本日の購入上限に達しました（翌日リセット）" : overInit ? `合計：${item.price}G（予算オーバー！${item.price - curGold}G不足）` : `合計：${item.price}G`}
            </div>
          </div>`;
      })
      .join("");

    bodyEl.innerHTML = `
      <div class="sticky-top-bar">
        <div class="card-dark" style="display:flex;justify-content:space-around;align-items:center;padding:8px 10px;border-color:rgba(228,190,106,0.5);flex-wrap:wrap;gap:6px;">
          <span>到達：<strong style="color:#f4cf72;">第${curCh}章</strong></span>
          <span>G：<strong style="color:#f4cf72;font-size:14px;">${curGold}G</strong></span>
          <span>魂：<strong style="color:#d8a8ff;">${st.currencies.souls}</strong></span>
          <span>石：<strong style="color:#67d4ff;">${st.currencies.stones}</strong></span>
        </div>
      </div>
      ${listHtml}
    `;

    const parseQty = (raw, maxLimit) => {
      const n = Math.floor(Number(raw));
      if (!Number.isFinite(n) || n < 1) return 1;
      return Math.min(n, maxLimit);
    };

    catalog.forEach((item) => {
      const inp = bodyEl.querySelector(`[data-shop-qty="${item.id}"]`);
      const btn = bodyEl.querySelector(`[data-shop-buy="${item.id}"]`);
      const totalEl = document.getElementById(`shop-total-${item.id}`);
      if (!inp || !btn) return;
      const bought = Number(dailyBought[item.id]) || 0;
      const remain =
        item.dailyLimit > 0 ? Math.max(0, item.dailyLimit - bought) : 999;

      inp.addEventListener("input", () => {
        const q = parseQty(inp.value, remain);
        const total = q * item.price;
        if (totalEl) {
          totalEl.style.color = total > curGold ? "#ff6b81" : "#86efac";
          totalEl.textContent =
            total > curGold
              ? `合計：${total}G（予算オーバー！${total - curGold}G不足）`
              : `合計：${total}G`;
        }
      });

      btn.addEventListener("click", () => {
        const q = parseQty(inp.value, remain);
        const total = q * item.price;
        if (item.dailyLimit > 0 && q > remain) {
          showAbyssNotice(
            `本日の購入上限を超えています（残り ${remain}個）`,
            "購入上限",
            true
          );
          return;
        }
        if (st.currencies.gold < total) {
          showAbyssNotice(
            `ゴールドが足りません！\n必要：${total}G / 現在所持：${st.currencies.gold}G`,
            "予算オーバーエラー",
            true
          );
          return;
        }
        st.currencies.gold -= total;
        item.onBuy(q);
        if (item.dailyLimit > 0) {
          dailyBought[item.id] = bought + q;
        }
        if (SOUND) SOUND.playSe("click");
        if (
          window.ABYSS_VFX &&
          typeof window.ABYSS_VFX.playShopPurchase === "function"
        ) {
          window.ABYSS_VFX.playShopPurchase();
        }
        STATE.saveGame();
        openShopModal();
      });
    });
  }

  function openGachaModal(batchRes) {
    const st = STATE.get();
    const bodyEl = document.getElementById("gacha-screen-body");
    if (!bodyEl) return;

    showScreen("screen-gacha");
    const gachaImg = document.getElementById("gacha-stage-img");
    if (gachaImg && gachaImg.dataset.src) {
      if (!gachaImg.getAttribute("src")) {
        gachaImg.src = gachaImg.dataset.src;
      }
      gachaImg.classList.remove("hidden");
    }

    if (SOUND) SOUND.playBgm("ritual");

    const pityMax = CFG.gacha.pityMax || 100;
    const pityCur = (st.gachaState && st.gachaState.pityCount) || 0;
    const pityRemain = Math.max(0, pityMax - pityCur);
    let bannerHtml = `
      <div class="gacha-banner">
        <strong>英霊の義（★4: 1% / ★3: 6% / ★2: 29% / ★1: 64%）</strong>
        <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">単発・10連で歴戦の英霊を召喚できます</div>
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
          <div style="font-size:9px;color:${r.isNew ? "#4ade80" : r.overflowStones > 0 ? "#67d4ff" : "#fde68a"};">${r.isNew ? "NEW!" : r.overflowStones > 0 ? `10凸済 石+${r.overflowStones}` : "かぶり +1"}</div>
        </div>
      `
          )
          .join("") +
        `</div>`;
    }

    bodyEl.innerHTML = `
      <div class="sticky-top-bar">
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-color:rgba(216,168,255,0.45);">
          <span>所持英霊魂：<strong style="color:#d8a8ff;font-size:14px;">${st.currencies.souls}個</strong></span>
          <span style="font-size:11px;color:#fde68a;font-weight:700;">★4天井：あと <strong style="font-size:13px;">${pityRemain}</strong>回（${pityCur}/${pityMax}）</span>
        </div>
      </div>
      ${bannerHtml}


            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">
        <button type="button" id="btn-gacha-1" class="btn-secondary-abyss" ${st.currencies.souls >= 1 ? "" : "disabled"}>単発（魂1）</button>
        <button type="button" id="btn-gacha-10" class="btn-primary-abyss" ${st.currencies.souls >= 10 ? "" : "disabled"}>10連（魂10）</button>
      </div>

      ${resultsHtml}
    `;

    const triggerGachaWithCinema = (count) => {
      const b1 = document.getElementById("btn-gacha-1");
      const b10 = document.getElementById("btn-gacha-10");
      if (b1) b1.disabled = true;
      if (b10) b10.disabled = true;

      const res = FORGE_GACHA.runGachaBatch(count);
      STATE.saveGame();
      const maxStar = res.results.length
        ? Math.max(...res.results.map((r) => (r.spirit && r.spirit.star) || 1))
        : 1;
      playGachaCinema(maxStar, null, null, () => {
        showGachaResultScreen(res, () => {
          openGachaModal(null);
        });
      });
    };

    function showGachaResultScreen(batchRes, onReturn) {
      let ov = document.getElementById("gacha-result-overlay");
      if (ov) ov.remove();
      ov = document.createElement("div");
      ov.id = "gacha-result-overlay";
      ov.className = "gacha-result-overlay";

      const list = (batchRes && batchRes.results) || [];
      const cardsHtml = list
        .map(
          (r) => `
      <div class="spirit-tile" data-gacha-sp-id="${escapeHtml(r.spirit.id)}" style="cursor:pointer;">
        ${renderSpiritShowcaseNoZoom(r.spirit, "tile-showcase")}
        <div style="font-size:11px;font-weight:700;margin-top:4px;">${escapeHtml(r.spirit.name)}</div>
        <div style="font-size:9px;color:${r.isNew ? "#4ade80" : r.overflowStones > 0 ? "#67d4ff" : "#fde68a"};">${r.isNew ? "NEW!" : r.overflowStones > 0 ? `10凸済 石+${r.overflowStones}` : "かぶり +1"}</div>
      </div>`
        )
        .join("");

      ov.innerHTML = `
      <div style="text-align:center;">
        <div style="font-size:11px;color:#f4cf72;letter-spacing:0.18em;font-weight:800;">SUMMON RESULT</div>
        <h3 style="font-size:18px;color:#fff;margin-top:4px;">${escapeHtml(batchRes.bannerTitle || "召喚結果")}</h3>
        <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">${escapeHtml(batchRes.bannerSub || "")}</div>
        <div style="font-size:10px;color:#94a3b8;margin-top:4px;">※キャラをタップで詳細を確認できます</div>
      </div>
      <div style="flex:1;overflow-y:auto;margin:12px 0;padding:4px 0;">
        <div class="${list.length === 1 ? "" : "spirit-grid"}" style="${list.length === 1 ? "max-width:200px;margin:18px auto;" : ""}">
          ${cardsHtml}
        </div>
      </div>
      <button type="button" id="btn-gacha-result-back" class="btn-primary-abyss">タップして英霊の義へ戻る</button>
    `;
      document.body.appendChild(ov);

      // 獲得英霊カードタップで詳細ポップアップを表示（全ステータス・プロフィール・パッシブ・全スキル詳細）
      ov.querySelectorAll("[data-gacha-sp-id]").forEach((tile) => {
        tile.addEventListener("click", () => {
          const spId = tile.dataset.gachaSpId;
          const sp = (DATA.spirits || []).find((s) => s.id === spId);
          if (!sp) return;
          const st = STATE.get();
          const owned = Boolean(st.spiritsOwned && st.spiritsOwned[spId]);
          const sv = owned
            ? STATE.getSpiritComputedStats(spId)
            : {
                spirit: sp,
                own: { lb: 0, count: 1 },
                level: 1,
                maxHp: "-",
                maxMp: "-",
                atk: "-",
                def: "-",
                job: STATE.getJob(sp.jobId)
              };
          const maxLb = CFG.gacha.maxLimitBreak || 10;
          const curLb = sv.own.lb || 0;
          const jobObj = sv.job || STATE.getJob(sp.jobId);
          const tiers = (DATA.jobTiers && DATA.jobTiers[sp.jobId]) || {};
          const spTier = sp.star >= 4 ? 3 : sp.star === 3 ? 2 : 1;
          const jobName =
            (tiers[spTier] && tiers[spTier].name) ||
            (jobObj ? jobObj.name : "-");

          const skillsHtml = (sp.skills || [])
            .map((sk) => {
              const learned = sv.level >= (sk.lv || 1);
              return `
                <div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${learned ? "1" : "0.65"};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <strong style="font-size:11.5px;color:${learned ? "#fff" : "#94a3b8"};">${escapeHtml(sk.name)}</strong>
                    <span style="font-size:10px;color:${learned ? "#4ade80" : "#94a3b8"};font-weight:700;">${learned ? "習得済" : `Lv.${sk.lv}`}</span>
                  </div>
                  <div style="margin:3px 0;">${getSkillMetaBadges(sk, sp.jobId)}</div>
                  <div style="font-size:10px;color:#fde68a;">${getSkillPowerText(sk)}</div>
                  ${sk.desc ? `<div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.4;">${escapeHtml(sk.desc)}</div>` : ""}
                </div>`;
            })
            .join("");

          let det = document.getElementById("gacha-spirit-detail-ov");
          if (det) det.remove();
          det = document.createElement("div");
          det.id = "gacha-spirit-detail-ov";
          det.style.cssText =
            "position:fixed;inset:0;z-index:9999;background:rgba(4,6,14,0.88);display:flex;align-items:center;justify-content:center;padding:14px;";

          det.innerHTML = `
          <div class="card-dark" style="width:100%;max-width:440px;max-height:86dvh;overflow-y:auto;border:1.5px solid rgba(244,207,114,0.65);display:flex;flex-direction:column;gap:10px;padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <span style="color:#f4cf72;font-weight:800;font-size:12px;">${"★".repeat(sp.star || 1)}</span>
                <strong style="font-size:16px;color:#fff;margin-left:4px;">${escapeHtml(sp.name)}</strong>
                <span class="lv-tag" style="margin-left:4px;">+${curLb}/${maxLb}凸</span>
              </div>
              <button type="button" id="btn-gacha-det-close" class="btn-close-x" style="width:28px;height:28px;">✕</button>
            </div>
            <div style="text-align:center;">
              ${renderSpiritShowcaseHtml(sp, "detail-showcase")}
              <div style="font-size:11px;color:#f4cf72;margin-top:8px;">職業：${escapeHtml(jobName)}（${escapeHtml(jobObj ? jobObj.role : "-")}） / Lv.${sv.level}</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">
                性別：${escapeHtml(sp.gender)} / 身長：${escapeHtml(sp.height)} / 体重：${escapeHtml(sp.weight)}<br>
                好きなもの：${escapeHtml(sp.favorite)}
              </div>
              <div style="font-size:11px;color:#e4be6a;margin-top:4px;">HP:${sv.maxHp} / MP:${sv.maxMp} / 攻:${sv.atk} / 防:${sv.def}</div>
            </div>
            <div class="card-dark" style="border-color:rgba(165,180,252,0.4);">
              <div class="field-label" style="color:#a5b4fc;margin-bottom:4px;">▼ パッシブ特性（常時発動）</div>
              <div style="font-size:11px;color:#f8fafc;line-height:1.45;">${escapeHtml(sp.trait || "なし")}</div>
            </div>
            <div class="card-dark">
              <div class="field-label">プロフィール・物語</div>
              <p style="font-size:11px;line-height:1.55;color:#cbd5e1;">${escapeHtml(sp.bio || "")}</p>
              ${sp.storySetting ? `<p style="font-size:11px;line-height:1.55;color:#94a3b8;margin-top:6px;">${escapeHtml(sp.storySetting)}</p>` : ""}
            </div>
            <div class="card-dark">
              <div class="field-label">習得スキル・魔法（属性・状態異常・数値）</div>
              ${skillsHtml || '<div style="font-size:11px;color:#94a3b8;">スキル情報がありません。</div>'}
            </div>
            <button type="button" id="btn-gacha-det-ok" class="btn-secondary-abyss" style="min-height:38px;">結果画面へ戻る</button>
          </div>
        `;
          document.body.appendChild(det);

          const closeDet = () => det.remove();
          det.addEventListener("click", (e) => {
            if (e.target === det) closeDet();
          });
          document
            .getElementById("btn-gacha-det-close")
            ?.addEventListener("click", closeDet);
          document
            .getElementById("btn-gacha-det-ok")
            ?.addEventListener("click", closeDet);
        });
      });

      document
        .getElementById("btn-gacha-result-back")
        ?.addEventListener("click", () => {
          document.getElementById("gacha-spirit-detail-ov")?.remove();
          ov.remove();
          if (typeof onReturn === "function") onReturn();
        });
    }

    document.getElementById("btn-gacha-1")?.addEventListener("click", () => {
      triggerGachaWithCinema(1);
    });
    document.getElementById("btn-gacha-10")?.addEventListener("click", () => {
      triggerGachaWithCinema(10);
    });
  }

  // v3.0 ガチャ6画面遷移演出（1:扉＋回転渦 → 2:渦動画 → 3:義の間動画 → 4:魂タップ＆鎖昇格 → 5:★1〜★4確定＆プレミアム）
  function playGachaCinema(
    maxStar,
    forcePremKey,
    forcePromoKey,
    onDone,
    options = {}
  ) {
    let overlay = document.getElementById("gacha-cinema-overlay");
    if (overlay) overlay.remove();

    overlay = document.createElement("div");
    overlay.id = "gacha-cinema-overlay";
    overlay.className = "gacha-cinema-overlay";
    overlay.innerHTML = `
      <button type="button" class="gacha-cinema-skip" id="btn-gacha-skip">スキップ ≫</button>
      <div class="gacha-cinema-stage" id="gacha-cinema-stage"></div>
    `;
    document.body.appendChild(overlay);

    const stage = document.getElementById("gacha-cinema-stage");
    let finished = false;
    const timers = [];
    const safeTimeout = (fn, ms) => {
      const id = setTimeout(() => {
        if (!finished) fn();
      }, ms);
      timers.push(id);
      return id;
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      timers.forEach((id) => clearTimeout(id));
      overlay.remove();
      if (typeof onDone === "function") onDone();
    };

    document
      .getElementById("btn-gacha-skip")
      ?.addEventListener("click", finish);

    const playVideoStep = (src, fallbackMs, nextFn) => {
      if (finished || !stage) return;
      stage.innerHTML = `<video class="gacha-cinema-video" playsinline autoplay muted preload="auto" src="${src}"></video>`;
      const v = stage.querySelector("video");
      let stepped = false;
      const goNext = () => {
        if (stepped || finished) return;
        stepped = true;
        if (v) {
          v.onended = null;
          v.onerror = null;
          v.pause();
        }
        nextFn();
      };
      if (v) {
        v.onended = goNext;
        v.onerror = goNext;
        v.play().catch(() => safeTimeout(goNext, fallbackMs));
        safeTimeout(goNext, fallbackMs + 1200);
      } else {
        safeTimeout(goNext, fallbackMs);
      }
    };

    const runStep5Confirm = (promotedByChain) => {
      if (finished || !stage) return;
      const premMap = {
        blackout: {
          img: "assets/img/gacha_prem_blackout.webp",
          se: "gacha_blackout",
          label: "―― ぷちゅーん …… 深淵の核が覚醒！"
        },
        shatter: {
          img: "assets/img/gacha_prem_shatter.webp",
          se: "gacha_shatter",
          label: "空間破砕！ 極致の召喚門が割れた！"
        },
        freeze: {
          img: "assets/img/gacha_prem_freeze.webp",
          se: "gacha_freeze",
          label: "時よ止まれ…… 深淵の鐘が鳴り響く！"
        },
        dragon: {
          img: "assets/img/gacha_prem_dragon.webp",
          se: "gacha_mythic",
          label: "深淵の骨竜 降臨―― 咆哮せよ！"
        },
        abyss_eye: {
          img: "assets/img/gacha_prem_abyss_eye.webp",
          se: "gacha_mythic",
          label: "双月蝕・深淵の魔眼 開眼――！"
        }
      };

      const chosenPrem =
        forcePremKey && premMap[forcePremKey]
          ? premMap[forcePremKey]
          : maxStar >= 4 && Math.random() < 0.65
            ? premMap[Object.keys(premMap)[Math.floor(Math.random() * 5)]]
            : null;

      const beamImg =
        maxStar >= 4
          ? "assets/img/gacha_pillar_rainbow_gold.webp"
          : maxStar === 3
            ? "assets/img/gacha_aurora_rainbow.webp"
            : "";

      const auraHtml =
        maxStar <= 2
          ? `<div class="gacha-confirm-aura star-${maxStar}"></div>`
          : "";

      const captionText = chosenPrem
        ? chosenPrem.label
        : maxStar >= 4
          ? "✦ 神話級・虹金降臨！ ✦"
          : maxStar === 3
            ? "◆ 虹色オーロラ顕現！ ◆"
            : maxStar === 2
              ? "◆ 蒼紫の英霊共鳴！ ◆"
              : "深淵の魂が応える……";

      const showChain = forcePromoKey === "chain" || promotedByChain;

      stage.innerHTML = `
        <img class="gacha-hall-bg" src="assets/img/gacha_bg_hall.webp" alt="" onerror="this.style.display='none'" />
        ${auraHtml}
        ${beamImg ? `<img class="gacha-cinema-beam" src="${beamImg}" alt="" onerror="this.style.display='none'" />` : ""}
        ${chosenPrem ? `<img class="gacha-cinema-prem" src="${chosenPrem.img}" alt="" onerror="this.style.display='none'" />` : ""}
        ${showChain ? `<img class="gacha-cinema-chain" src="assets/img/gacha_promo_chain.webp" alt="" onerror="this.style.display='none'" />` : ""}
        <div class="gacha-cinema-caption">${escapeHtml(captionText)}</div>
      `;

      if (SOUND) {
        if (chosenPrem) {
          safeTimeout(() => SOUND.playSe(chosenPrem.se), 240);
        } else if (maxStar >= 4) {
          safeTimeout(() => SOUND.playSe("gacha_mythic"), 260);
        } else if (maxStar === 3) {
          safeTimeout(() => SOUND.playSe("gacha_rainbow"), 260);
        } else if (maxStar === 2) {
          safeTimeout(() => SOUND.playSe("gacha_rare"), 240);
        } else {
          safeTimeout(() => SOUND.playSe("chest"), 240);
        }
      }
      safeTimeout(finish, chosenPrem ? 2400 : maxStar >= 3 ? 1900 : 1400);
    };

    const runStep4SoulTouch = () => {
      if (finished || !stage) return;
      const shouldPromote =
        options.forceSoulPromo === true ||
        forcePromoKey === "chain" ||
        (maxStar >= 3 && Math.random() < 0.35);
      const initTier = shouldPromote ? Math.max(1, maxStar - 1) : maxStar;

      stage.innerHTML = `
        <img class="gacha-hall-bg" src="assets/img/gacha_bg_hall.webp" alt="" onerror="this.style.display='none'" />
        <div class="gacha-soul-stage" id="gacha-soul-touch">
          <div class="gacha-soul-orb-wrap tier-${initTier}" id="gacha-soul-orb-wrap">
            <img class="gacha-soul-orb-img" src="assets/img/gacha_soul_orb.webp" alt="英霊の魂" onerror="this.style.display='none'" />
          </div>
          <div class="gacha-soul-hint" id="gacha-soul-hint">英霊の魂をタップ！</div>
        </div>
      `;

      let touched = false;
      const handleTouch = () => {
        if (touched || finished) return;
        touched = true;
        const orb = document.getElementById("gacha-soul-orb-wrap");
        const hint = document.getElementById("gacha-soul-hint");
        if (SOUND) SOUND.playSe("click");

        if (shouldPromote && orb) {
          orb.classList.remove(`tier-${initTier}`);
          orb.classList.add(`tier-${maxStar}`, "promoted");
          if (hint) hint.textContent = "✦ 封印鎖が砕け、魂が昇格！！ ✦";
          stage.insertAdjacentHTML(
            "beforeend",
            `<img class="gacha-cinema-chain" src="assets/img/gacha_promo_chain.webp" alt="" onerror="this.style.display='none'" />`
          );
          if (SOUND) SOUND.playSe("gacha_shatter");
          safeTimeout(() => runStep5Confirm(true), 850);
        } else {
          if (orb) orb.classList.add("promoted");
          safeTimeout(() => runStep5Confirm(false), 320);
        }
      };

      document
        .getElementById("gacha-soul-touch")
        ?.addEventListener("click", handleTouch);
      safeTimeout(handleTouch, 3000);
    };

    const runStep1GateIntro = () => {
      if (finished || !stage) return;
      stage.innerHTML = `
        <img class="gacha-hall-bg" src="assets/img/gacha_bg_gate.webp" alt="" onerror="this.style.display='none'" />
        <button type="button" class="gacha-gate-dive-btn" id="btn-gacha-gate-dive">深淵に潜る</button>
      `;
      let dived = false;
      const startDive = () => {
        if (dived || finished) return;
        dived = true;
        if (SOUND) SOUND.playSe("click");
        playVideoStep("assets/video/gacha_cut2_vortex.mp4", 1500, () => {
          playVideoStep(
            "assets/video/gacha_cut3_hall.mp4",
            2000,
            runStep4SoulTouch
          );
        });
      };
      document
        .getElementById("btn-gacha-gate-dive")
        ?.addEventListener("click", startDive);
    };

    if (SOUND) SOUND.playSe("gacha_start");
    runStep1GateIntro();
  }

  window.ABYSS_PLAY_GACHA_CINEMA = playGachaCinema;

  function openBestiaryModal() {
    const st = STATE.get();
    let bodyHtml = "";

    const badge = (label, ok) =>
      `<span style="font-size:9px;font-weight:800;padding:2px 6px;border-radius:6px;white-space:nowrap;border:1px solid ${ok ? "rgba(74,222,128,0.6)" : "rgba(148,163,184,0.35)"};background:${ok ? "rgba(34,197,94,0.18)" : "rgba(15,23,42,0.75)"};color:${ok ? "#86efac" : "#94a3b8"};">${label}</span>`;
    const kills = st.bestiaryKills || {};
    const visited = st.biomesVisited || { grass: true };
    const elemMap = {
      fire: "火",
      ice: "氷",
      holy: "聖",
      dark: "闇",
      grass: "草",
      waste: "荒",
      lava: "溶",
      none: "無"
    };
    const renderEnemySkillsHtml = (skills, borderColor) => {
      if (!Array.isArray(skills) || !skills.length) return "";
      return skills
        .map(
          (sk) =>
            `<div style="margin-top:3px;padding:3px 6px;border-radius:5px;background:rgba(8,10,18,0.55);border-left:2px solid ${borderColor};font-size:10px;color:#f1f5f9;"><strong>${escapeHtml(sk.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(sk.type || "技")} / CT:${sk.ct ?? "-"}s${sk.telegraph ? ` / 予兆:${sk.telegraph}s` : ""}]</small><div style="color:#cbd5e1;margin-top:1px;">${escapeHtml(sk.desc || "")}</div></div>`
        )
        .join("");
    };

    if (activeBestiaryTab === "mobs") {
      const normalMobsHtml = DATA.mobs
        .map((m) => {
          const bio = DATA.biomes.find((b) => b.id === m.biome);
          const kCnt = Number(kills[m.id]) || 0;
          const defeated = kCnt > 0;
          return `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;">
          <div class="art-placeholder ${defeated ? "zoomable-art" : ""}" style="width:72px;height:72px;background:rgba(12,15,28,0.85);" ${defeated ? `data-zoom-src="${escapeHtml(m.img)}" data-zoom-title="${escapeHtml(m.name)}"` : ""}>
            ${
              defeated
                ? `<img class="art-img" style="object-fit:contain;" src="${escapeHtml(m.img)}" alt="${escapeHtml(m.name)}" onload="this.classList.remove('hidden');if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.classList.add('hidden')" /><span>${escapeHtml(m.name)}</span>`
                : `<span style="font-size:20px;color:#64748b;">?</span>`
            }
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${defeated ? escapeHtml(m.name) : "？？？（未討伐）"}</strong>
              ${badge(defeated ? "討伐済" : "未討伐", defeated)}
            </div>
            <div style="font-size:10px;color:#e4be6a;margin-top:2px;">[${escapeHtml(bio ? bio.name : m.biome)}] ／ 総撃破：${kCnt}体</div>
            ${
              defeated
                ? `<div style="font-size:10px;color:#94a3b8;margin-top:2px;">HP:${m.hp} / 攻:${m.atk} / 防:${m.def} / 速:${(m.spd || 1).toFixed(2)}</div>
                   <div style="font-size:10px;color:#fde68a;margin-top:2px;">属性：${elemMap[m.elem] || "無"} ／ 弱点：${elemMap[m.weakElem] || "無"}${m.weakElem && m.weakElem !== "none" ? "(×1.25)" : ""}</div>
                   ${m.passive ? `<div style="font-size:10px;color:#a5b4fc;margin-top:2px;">特性：${escapeHtml(m.passive)}</div>` : ""}
                   ${renderEnemySkillsHtml(m.skills, "#facc15")}
                   <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(m.desc)}</p>
                   ${m.lore ? `<p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(m.lore)}</p>` : ""}`
                : `<p style="font-size:10.5px;color:#64748b;margin-top:4px;">討伐すると画像と詳細が解放されます。</p>`
            }
          </div>
        </div>`;
        })
        .join("");

      const rareMobsHtml = (DATA.rareMobs || [])
        .map((m) => {
          const kCnt = Number(kills[m.id]) || 0;
          const defeated = kCnt > 0;
          const isExp = m.kind === "exp";
          const auraLabel = isExp ? "青オーラ・経験値" : "黄オーラ・金策";
          const auraColor = isExp ? "#38bdf8" : "#facc15";
          return `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;border-color:${defeated ? auraColor : "rgba(255,255,255,0.12)"};">
          <div class="art-placeholder ${defeated ? "zoomable-art" : ""}" style="width:72px;height:72px;background:rgba(12,15,28,0.85);" ${defeated ? `data-zoom-src="${escapeHtml(m.img)}" data-zoom-title="${escapeHtml(m.name)}"` : ""}>
            ${
              defeated
                ? `<img class="art-img" style="object-fit:contain;" src="${escapeHtml(m.img)}" alt="${escapeHtml(m.name)}" onload="this.classList.remove('hidden');if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.classList.add('hidden')" /><span>${escapeHtml(m.name)}</span>`
                : `<span style="font-size:20px;color:${auraColor};">?</span>`
            }
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${defeated ? escapeHtml(m.name) : "？？？（希少・未討伐）"}</strong>
              ${badge(defeated ? "討伐済" : "未討伐", defeated)}
            </div>
            <div style="font-size:10px;color:${auraColor};margin-top:2px;">[希少 / ${auraLabel}] ／ 総撃破：${kCnt}体</div>
            ${
              defeated
                ? `<div style="font-size:10px;color:#94a3b8;margin-top:2px;">HP:${m.hp} / 攻:${m.atk} / 防:${m.def} / 速:${(m.spd || 1).toFixed(2)}</div>
                   <div style="font-size:10px;color:#fde68a;margin-top:2px;">EXP×${m.expMult} / G×${m.goldMult}${m.stoneDrop ? ` / 錬成石+${m.stoneDrop}` : ""}</div>
                   ${m.passive ? `<div style="font-size:10px;color:#7dd3fc;margin-top:2px;">特性：${escapeHtml(m.passive)}</div>` : ""}
                   ${renderEnemySkillsHtml(m.skills, auraColor)}
                   <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(m.desc)}</p>`
                : `<p style="font-size:10.5px;color:#64748b;margin-top:4px;">討伐すると画像と詳細が解放されます。</p>`
            }
          </div>
        </div>`;
        })
        .join("");

      bodyHtml = `${normalMobsHtml}<div class="field-label" style="margin-top:6px;color:#7dd3fc;">▼ 希少魔物（経験値：青 ／ 金策：黄）</div>${rareMobsHtml}`;
    } else if (activeBestiaryTab === "bosses") {
      bodyHtml = DATA.bosses
        .map((b) => {
          const bio = DATA.biomes.find((x) => x.id === b.biome);
          const kCnt = Number(kills[b.id]) || 0;
          const defeated = kCnt > 0;
          return `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;">
          <div class="art-placeholder ${defeated ? "zoomable-art" : ""}" style="width:80px;height:80px;background:rgba(12,15,28,0.85);" ${defeated ? `data-zoom-src="${escapeHtml(b.img)}" data-zoom-title="第${b.chapter}章：${escapeHtml(b.name)}"` : ""}>
            ${
              defeated
                ? `<img class="art-img" style="object-fit:contain;" src="${escapeHtml(b.img)}" alt="${escapeHtml(b.name)}" onload="this.classList.remove('hidden');if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.classList.add('hidden')" /><span>第${b.chapter}章ボス</span>`
                : `<span style="font-size:22px;color:#64748b;">?</span>`
            }
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>第${b.chapter}章：${defeated ? escapeHtml(b.name) : "？？？（未討伐）"}</strong>
              ${badge(defeated ? "討伐済" : "未討伐", defeated)}
            </div>
            <div style="font-size:10px;color:#e4be6a;margin-top:2px;">領域：${escapeHtml(bio ? bio.name : b.biome)} ／ 総撃破：${kCnt}体</div>
            ${
              defeated
                ? `<div style="font-size:10px;color:#94a3b8;margin-top:2px;">基礎HP:${b.hp} / 攻:${b.atk} / 防:${b.def} / 遺物：${escapeHtml(b.keyItem)}</div>
                   <div style="font-size:10px;color:#fde68a;margin-top:2px;">属性：${elemMap[b.elem] || "無"} ／ 弱点：${elemMap[b.weakElem] || "無"}(×1.25)</div>
                   <div style="font-size:10px;color:#fda4af;margin-top:2px;">発狂・耐性：${escapeHtml(b.enrage?.desc || "HP50%以下で発狂")} ／ ${escapeHtml(b.resist || "")}</div>
                   ${renderEnemySkillsHtml(b.skills, "#ff4d6d")}
                   <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(b.desc)}</p>
                   ${b.lore ? `<p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(b.lore)}</p>` : ""}`
                : `<p style="font-size:10.5px;color:#64748b;margin-top:4px;">討伐すると画像と詳細が解放されます。</p>`
            }
          </div>
        </div>`;
        })
        .join("");
    } else if (activeBestiaryTab === "spirits") {
      bodyHtml = DATA.spirits
        .map((sp) => {
          const job = STATE.getJob(sp.jobId);
          const tiers = (DATA.jobTiers && DATA.jobTiers[sp.jobId]) || {};
          const spTier = sp.star >= 4 ? 3 : sp.star === 3 ? 2 : 1;
          const spJobName = (tiers[spTier] && tiers[spTier].name) || job.name;
          const owned = Boolean(st.spiritsOwned && st.spiritsOwned[sp.id]);
          return `
                <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;" data-bestiary-spirit="${sp.id}">
          ${renderSpiritShowcaseHtml(sp, "mini-showcase")}
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${escapeHtml(sp.name)}</strong>
              ${badge(owned ? "獲得済" : "未獲得", owned)}
            </div>
            <div style="font-size:10px;color:#f4cf72;margin-top:2px;">★${sp.star} / ${escapeHtml(spJobName)}</div>
            <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">
              身長：${escapeHtml(sp.height)} / 体重：${escapeHtml(sp.weight)} / 好きなもの：${escapeHtml(sp.favorite)}
            </div>
            <div style="font-size:10px;color:#e4be6a;margin-top:2px;">特性：${escapeHtml(sp.trait)}</div>
            <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(sp.bio)}</p>
            ${sp.storySetting ? `<p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(sp.storySetting)}</p>` : ""}
            <div style="font-size:10px;color:#7dd3fc;margin-top:4px;font-weight:700;">タップで全スキル・パッシブ詳細 ▶</div>
          </div>
        </div>`;
        })
        .join("");
    } else if (activeBestiaryTab === "biomes") {
      bodyHtml = DATA.biomes
        .map((bi) => {
          const isReached = Boolean(visited[bi.id]);
          const imgList = bi.imgs && bi.imgs.length ? bi.imgs : [bi.img || ""];
          const thumbsHtml = isReached
            ? imgList
                .filter(Boolean)
                .map(
                  (src, idx) => `
                <div class="art-placeholder zoomable-art" style="height:76px;flex:1;" data-zoom-src="${escapeHtml(src)}" data-zoom-title="${escapeHtml(bi.name)}（背景${idx + 1}）">
                  <img class="art-img" src="${escapeHtml(src)}" alt="${escapeHtml(bi.name)}" onload="this.classList.remove('hidden');if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.classList.add('hidden')" />
                  <span>背景${idx + 1}</span>
                </div>`
                )
                .join("")
            : `<div class="art-placeholder" style="height:64px;flex:1;color:#64748b;">未到達エリア（足を踏み入れると解放）</div>`;
          return `
        <div class="card-dark">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
            <strong>${isReached ? escapeHtml(bi.name) : "？？？"}</strong>
            ${badge(isReached ? "到達済" : "未到達", isReached)}
          </div>
          <div style="display:flex;gap:6px;margin-bottom:8px;">${thumbsHtml}</div>
          ${
            isReached
              ? `<small style="color:#e4be6a;">(${escapeHtml(bi.chapters)})</small>
                 <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(bi.desc)}</p>
                 ${bi.lore ? `<p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(bi.lore)}</p>` : ""}`
              : `<p style="font-size:10.5px;color:#64748b;">この領域に到達すると背景画像と情報が解放されます。</p>`
          }
        </div>`;
        })
        .join("");
    } else if (activeBestiaryTab === "jobs") {
      const canT2 = STATE.canUnlockJobTier
        ? STATE.canUnlockJobTier(2)
        : (st.player.level || 1) >= 30;
      const canT3 = STATE.canUnlockJobTier
        ? STATE.canUnlockJobTier(3)
        : (st.player.level || 1) >= 70;
      bodyHtml = DATA.jobs
        .map((j) => {
          const tiers = (DATA.jobTiers && DATA.jobTiers[j.id]) || {};
          const skillNames = (j.skillTree || [])
            .map((s) => `${s.name}(Lv.${s.lv})`)
            .join(" / ");
          const tierRow = (tNum, unlocked) => {
            const info = tiers[tNum] || {
              name: j.name,
              reqLv: 1,
              desc: j.desc
            };
            return `
              <div style="margin-top:6px;padding:7px 8px;border-radius:8px;background:rgba(10,12,22,0.55);border:1px solid rgba(255,255,255,0.08);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <span style="font-size:11px;font-weight:700;color:${unlocked ? "#fde68a" : "#94a3b8"};">[${tNum}次職] ${escapeHtml(info.name)}</span>
                  ${badge(unlocked ? "解放済" : `Lv.${info.reqLv}`, unlocked)}
                </div>
                <p style="font-size:10.5px;color:${unlocked ? "#cbd5e1" : "#64748b"};margin-top:3px;line-height:1.45;">
                  ${unlocked ? escapeHtml(info.desc) : "条件を満たすと詳細説明が解放されます。"}
                </p>
              </div>`;
          };
          return `
        <div class="card-dark" style="cursor:pointer;" data-bestiary-job="${j.id}">
          <strong>${escapeHtml(j.name)}</strong> <small style="color:#e4be6a;">[${escapeHtml(j.role)}]</small>
          <div style="font-size:10px;color:#94a3b8;margin-top:2px;">装備適正：${escapeHtml(j.equipHint)}</div>
          ${tierRow(1, true)}
          ${tierRow(2, canT2)}
          ${tierRow(3, canT3)}
          <div style="font-size:10px;color:#a5b4fc;margin-top:6px;line-height:1.4;">習得技：${escapeHtml(skillNames)}</div>
          <div style="font-size:10px;color:#7dd3fc;margin-top:4px;font-weight:700;">タップで全スキル・2/3次パッシブ詳細 ▶</div>
        </div>`;
        })
        .join("");
    } else {
      const slotDescMap = {
        頭: "頭部を守る兜や帽子。主に防御力と最大HPを高める基本防具。",
        鎧: "胴体を覆う重装・軽装・布衣。職業ごとの適正により耐久力を大きく左右する。",
        腕: "手甲や腕輪。防御力に加えて攻撃力や技の精度を底上げする。",
        腰: "ベルトや腰当て。体幹を支え、最大HPと安定した防御性能をもたらす。",
        足: "具足やブーツ。深淵の悪路での踏ん張りと耐久力を支える。",
        武器: "片手剣・両手斧・杖・短剣・鎌など攻撃の要。強化による火力上昇幅が大きい。",
        盾: "重装騎士などが構える守護の盾。被ダメージを大幅に軽減する。"
      };
      const rarityHtml = DATA.rarities
        .map(
          (r) =>
            `<span style="color:${r.color};font-weight:700;">${escapeHtml(r.name)}(×${r.mult})</span>`
        )
        .join(" / ");
      const slotsHtml = DATA.equipSlots
        .map(
          (sl) => `
        <div class="card-dark">
          <strong>部位：${escapeHtml(sl)}</strong>
          <p style="font-size:11px;color:#cbd5e1;margin-top:3px;line-height:1.45;">${escapeHtml(slotDescMap[sl] || "")}</p>
        </div>`
        )
        .join("");
      const ownedHtml = (st.equips || []).length
        ? st.equips
            .map((eq) => {
              const rObj =
                DATA.rarities.find((r) => r.key === eq.rarity) ||
                DATA.rarities[0];
              return `
          <div class="card-dark">
            <strong style="color:${rObj.color};">${escapeHtml(eq.name)}${eq.enhance ? ` +${eq.enhance}` : ""}</strong> <small>[${escapeHtml(eq.slot)} / ${escapeHtml(rObj.name)}]</small>
            <p style="font-size:11px;color:#cbd5e1;margin-top:3px;">基礎性能：攻撃+${eq.atk} / 防御+${eq.def} / HP+${eq.hp}（鍛冶で最大+10まで強化可能）</p>
          </div>`;
            })
            .join("")
        : `<div class="card-dark" style="color:#94a3b8;">現在所持している個別装備はありません。ダンジョンや宝箱で入手するとここに記録されます。</div>`;

      bodyHtml = `
        <div class="card-dark">
          <strong>レアリティ倍率一覧</strong>
          <div style="font-size:11px;margin-top:4px;line-height:1.5;">${rarityHtml}</div>
        </div>
        ${slotsHtml}
                <div class="field-label" style="margin-top:4px;">全10章 ボス固有セットマスタ</div>
        ${(DATA.bossSets || []).map((bs) => `<div class="card-dark"><strong>第${bs.chapter}章：${escapeHtml(bs.name)}</strong><div style="font-size:10px;color:#f4cf72;">2部位: ${escapeHtml(bs.p2)} / 4部位: ${escapeHtml(bs.p4)}</div></div>`).join("")}
        <div class="field-label" style="margin-top:6px;">入手済み装備記録</div>
        ${ownedHtml}
      `;
    }

    openModal(
      "深淵図鑑",
      `
      <div class="tab-bar" style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;">
        <button type="button" class="tab-btn ${activeBestiaryTab === "mobs" ? "active" : ""}" data-be-tab="mobs">魔物</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "bosses" ? "active" : ""}" data-be-tab="bosses">ボス</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "spirits" ? "active" : ""}" data-be-tab="spirits">英霊</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "biomes" ? "active" : ""}" data-be-tab="biomes">バイオーム</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "jobs" ? "active" : ""}" data-be-tab="jobs">職業</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "equips" ? "active" : ""}" data-be-tab="equips">装備</button>
      </div>
      ${bodyHtml}
    `
    );

    document.querySelectorAll("[data-be-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBestiaryTab = btn.dataset.beTab;
        openBestiaryModal();
      });
    });

    document.querySelectorAll("[data-bestiary-spirit]").forEach((el) => {
      el.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openSpiritDetailModal(el.dataset.bestiarySpirit, () =>
          openBestiaryModal()
        );
      });
    });

    document.querySelectorAll("[data-bestiary-job]").forEach((el) => {
      el.addEventListener("click", () => {
        const jId = el.dataset.bestiaryJob;
        const job = STATE.getJob(jId);
        const tierSk = (DATA.jobTierSkills && DATA.jobTierSkills[jId]) || null;
        if (SOUND) SOUND.playSe("click");
        const tierHtml = tierSk
          ? `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:5px;border-color:rgba(244,207,114,0.45);">
            <div class="field-label" style="color:#f4cf72;margin:0;">▼ 2次・3次職 固有パッシブ＆特別アクティブ</div>
            ${tierSk.t2Passive ? `<div style="font-size:10.5px;"><strong>[2次パッシブ] ${escapeHtml(tierSk.t2Passive.name)}：</strong>${escapeHtml(tierSk.t2Passive.desc || "")}</div>` : ""}
            ${tierSk.t2Active ? `<div style="font-size:10.5px;"><strong>[2次技3] ${escapeHtml(tierSk.t2Active.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(tierSk.t2Active.type || "技")} / CT:${tierSk.t2Active.ct ?? "-"}s / MP:${tierSk.t2Active.mp ?? "-"}]</small><div style="color:#cbd5e1;">${escapeHtml(tierSk.t2Active.desc || "")}</div></div>` : ""}
            ${tierSk.t3Passive ? `<div style="font-size:10.5px;"><strong>[3次パッシブ] ${escapeHtml(tierSk.t3Passive.name)}：</strong>${escapeHtml(tierSk.t3Passive.desc || "")}</div>` : ""}
            ${tierSk.t3Active ? `<div style="font-size:10.5px;"><strong>[3次奥義] ${escapeHtml(tierSk.t3Active.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(tierSk.t3Active.type || "極意")} / CT:${tierSk.t3Active.ct ?? "-"}s / MP:${tierSk.t3Active.mp ?? "-"}]</small><div style="color:#cbd5e1;">${escapeHtml(tierSk.t3Active.desc || "")}</div></div>` : ""}
          </div>`
          : "";
        const skillsHtml = (job.skillTree || [])
          .map(
            (sk) => `
          <div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,0.08);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong style="font-size:11.5px;color:#fff;">${escapeHtml(sk.name)}</strong>
              <span style="font-size:10px;color:#fde68a;font-weight:700;">Lv.${sk.lv}</span>
            </div>
            <div style="margin:3px 0;">${getSkillMetaBadges(sk, job.id)}</div>
            <div style="font-size:10px;color:#fde68a;">${getSkillPowerText(sk)}</div>
            ${sk.desc ? `<div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.4;">${escapeHtml(sk.desc)}</div>` : ""}
          </div>`
          )
          .join("");
        openModal(
          `${job.name} スキル詳細`,
          `
          <div style="margin-bottom:6px;"><button type="button" id="btn-bestiary-job-back" class="btn-ghost-sm">◀ 図鑑へ戻る</button></div>
          <div class="card-dark">
            <strong>${escapeHtml(job.name)}</strong> <small style="color:#e4be6a;">[${escapeHtml(job.role)}]</small>
            <div style="font-size:10.5px;color:#cbd5e1;margin-top:3px;">HP:${job.baseHp} / MP:${job.baseMp} / 攻:${job.baseAtk} / 防:${job.baseDef} / 速:${job.spd}</div>
            <div style="font-size:10px;color:#94a3b8;margin-top:2px;">装備適正：${escapeHtml(job.equipHint)}</div>
          </div>
          ${tierHtml}
          <div class="card-dark">
            <div class="field-label">スキル・魔法ツリー（Lv.1〜Lv.100・全数値）</div>
            ${skillsHtml}
          </div>
        `
        );
        document
          .getElementById("btn-bestiary-job-back")
          ?.addEventListener("click", () => {
            if (SOUND) SOUND.playSe("click");
            openBestiaryModal();
          });
      });
    });
  }

  function handleModalAction(key) {
    if (SOUND) SOUND.playSe("click");
    switch (key) {
      case "spirits":
        openSpiritsListModal();
        break;
      case "equip":
        openEquipModal();
        break;
      case "bag":
        openBagModal(false);
        break;
      case "party":
        openPartyModal();
        break;
      case "status":
        openStatusModal();
        break;
      case "job":
      case "build":
        openJobAndBuildModal();
        break;

      case "forge":
        openForgeModal();
        break;
      case "shop":
        if (SOUND) SOUND.playBgm("shop");
        openShopModal();
        break;
      case "gacha":
        if (SOUND) SOUND.playBgm("ritual");
        openGachaModal(null);
        break;
      case "bestiary":
        openBestiaryModal();
        break;
      case "settings":
        openSettingsModal();
        break;
      case "news":
        openNewsModal();
        break;
      case "terms":
        openTermsModal();
        break;
      case "transfer":
        openTransferModal();
        break;
      default:
        break;
    }
  }

  function bindUiEvents() {
    // 最初の画面タップ／キー操作でAudioContextを解放
    const unlockOnce = () => {
      if (SOUND) SOUND.unlockAudio();
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });

    document.getElementById("screen-splash")?.addEventListener("click", () => {
      if (splashTransitioning) return;
      splashTransitioning = true;
      if (splashTimer) {
        clearTimeout(splashTimer);
        splashTimer = null;
      }
      if (SOUND) SOUND.playSe("click");
      playOpeningMovie(async () => {
        showScreen("screen-title");
        await ensureAssetsDownloaded(false);
      });
    });

    document.getElementById("btn-start-game")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      renderJobCreator();
      showScreen("screen-create");
    });

    document
      .getElementById("btn-continue-game")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openSlotSelectModal();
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
        selectedGender = btn.dataset.gender;
        document
          .querySelectorAll(".gender-selector .btn-choice")
          .forEach((b) => {
            b.classList.toggle("active", b === btn);
          });
        renderJobCreator();
      });
    });

    document
      .getElementById("btn-confirm-create")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        const st = STATE.get();
        const inputVal = (
          document.getElementById("input-player-name")?.value || ""
        ).trim();
        st.player.name = inputVal || "アビス";
        st.player.gender = selectedGender;
        st.player.jobId = selectedJobId;
        st.created = true;
        st.progress.reminiscenceCleared.prologue = true;
        const comp = STATE.getPlayerComputedStats();
        st.player.hp = comp.maxHp;
        st.player.mp = comp.maxMp;
        STATE.saveGame();

        playStorySequence(
          "PROLOGUE",
          DATA.prologueStory,
          () => {
            showScreen("screen-top");
          },
          false
        );
      });

    document.getElementById("btn-story-next")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      if (storyIndex + 1 < storyQueue.length) {
        storyIndex += 1;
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
        finishStorySequence();
      });

    document
      .getElementById("top-status-bar")
      ?.addEventListener("click", openHeroDetailModal);
    document
      .getElementById("camp-hero-art")
      ?.addEventListener("click", openHeroDetailModal);

    document
      .getElementById("btn-top-settings-circle")
      ?.addEventListener("click", (e) => {
        e.stopPropagation();
        handleModalAction("settings");
      });

    // Adminクイックボタン（ホーム）
    document
      .getElementById("btn-top-admin-quick")
      ?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (SOUND) SOUND.playSe("click");
        openAdminModal();
      });

    // Adminクイックボタン（ダンジョン内：自動で一時停止して開く）
    document
      .getElementById("btn-dng-admin-quick")
      ?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (SOUND) SOUND.playSe("click");
        if (DUNGEON && typeof DUNGEON.setPaused === "function") {
          DUNGEON.setPaused(true);
        }
        openAdminModal();
      });

    if (
      window.ABYSS_ADMIN &&
      typeof window.ABYSS_ADMIN.syncAdminQuickButtons === "function"
    ) {
      window.ABYSS_ADMIN.syncAdminQuickButtons();
    }

    document
      .getElementById("btn-title-news")
      ?.addEventListener("click", () => handleModalAction("news"));
    document
      .getElementById("btn-title-terms")
      ?.addEventListener("click", () => handleModalAction("terms"));
    document
      .getElementById("btn-title-transfer")
      ?.addEventListener("click", () => handleModalAction("transfer"));
    document
      .getElementById("btn-title-settings")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openTitleSettingsModal();
      });

    document.getElementById("btn-shop-back")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      showScreen("screen-top");
    });
    document.getElementById("btn-gacha-back")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      showScreen("screen-top");
    });

    document.querySelectorAll(".bottom-nav-grid .nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleModalAction(btn.dataset.modal));
    });

    document
      .getElementById("btn-enter-dungeon")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        launchDungeon();
      });

    document
      .getElementById("btn-dungeon-home")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        showAbyssConfirm(
          "現在の状態を保存して探索を切り上げ、ホーム（安置エリア）へ戻りますか？",
          "ホーム帰還の確認",
          () => {
            DUNGEON.returnToCamp();
          },
          false
        );
      });

    document.getElementById("btn-dng-bag")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      openBagModal(true);
    });

    document.querySelectorAll(".btn-skillset-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        const idx = Number(btn.dataset.set) || 0;
        if (typeof STATE.setActiveSkillSet === "function") {
          STATE.setActiveSkillSet(idx);
        }
        document.querySelectorAll(".btn-skillset-pill").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        STATE.saveGame();
      });
    });

    document
      .getElementById("btn-open-fullmap")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openModal("全体マップ", DUNGEON.buildFullMapHtml());
      });

    document.getElementById("dng-log-box")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      if (DUNGEON && typeof DUNGEON.setPaused === "function") {
        DUNGEON.setPaused(true);
      }
      const html =
        DUNGEON && typeof DUNGEON.buildFullLogHtml === "function"
          ? DUNGEON.buildFullLogHtml()
          : "<p>ログがありません。</p>";
      openModal("戦闘ログ履歴（一時停止中）", html, { fixedHeight: true });
    });

    document.getElementById("dng-party-hud")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      if (DUNGEON && typeof DUNGEON.setPaused === "function") {
        DUNGEON.setPaused(true);
      }
      const html =
        DUNGEON && typeof DUNGEON.buildPartyDetailHtml === "function"
          ? DUNGEON.buildPartyDetailHtml()
          : "<p>パーティー情報がありません。</p>";
      openModal("パーティー＆ボス詳細（一時停止中）", html, {
        fixedHeight: true
      });
    });

    document.getElementById("btn-modal-home")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      closeModal();
      DUNGEON.stop();
      showScreen("screen-top");
    });

    document
      .getElementById("btn-close-modal")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        closeModal();
      });

    document
      .getElementById("modal-backdrop")
      ?.addEventListener("click", (e) => {
        if (e.target.id === "modal-backdrop") closeModal();
      });

    document
      .getElementById("image-zoom-lightbox")
      ?.addEventListener("click", () => {
        closeImageLightbox();
      });

    document.addEventListener(
      "click",
      (e) => {
        const zoomSrcEl = e.target.closest("[data-zoom-src]");
        if (zoomSrcEl) {
          e.stopPropagation();
          if (SOUND) SOUND.playSe("click");
          openSingleImageLightbox(
            zoomSrcEl.dataset.zoomSrc,
            zoomSrcEl.dataset.zoomTitle || "イラスト詳細"
          );
          return;
        }
        const zoomSpEl = e.target.closest("[data-zoom-spirit]");
        if (zoomSpEl && !zoomSpEl.closest("#lightbox-stage")) {
          e.stopPropagation();
          if (SOUND) SOUND.playSe("click");
          openSpiritLightbox(zoomSpEl.dataset.zoomSpirit);
          return;
        }
        const zoomHeroEl = e.target.closest("[data-zoom-hero]");
        if (zoomHeroEl && !zoomHeroEl.closest("#lightbox-stage")) {
          e.stopPropagation();
          if (SOUND) SOUND.playSe("click");
          openHeroLightbox();
        }
      },
      true
    );
  }

  window.addEventListener("DOMContentLoaded", async () => {
    if (typeof STATE.initStorage === "function") {
      await STATE.initStorage();
    }
    const st = STATE.get();
    if (SOUND && st.settings) {
      if (st.settings.soundEnabled === false) SOUND.setEnabled(false);
      if (typeof SOUND.setVolumes === "function") {
        SOUND.setVolumes({
          bgm: st.settings.bgmVolume ?? 0.7,
          se: st.settings.seVolume ?? 0.8,
          env: st.settings.envVolume ?? 0.5
        });
      }
    }

    bindUiEvents();
    startSplashSequence();
  });
})();
