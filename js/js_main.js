const ABYSS_MAIN = (() => {
  let tutorialStepIdx = 0;

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = document.getElementById(screenId);
    if (target) target.classList.add("active");
  }

  function navigateTo(viewName) {
    const st = ABYSS_STATE.get();
    st.currentView = viewName;
    ABYSS_STATE.save();

    document.querySelectorAll(".game-view").forEach((v) => v.classList.remove("active"));
    const targetView = document.getElementById(`view-${viewName}`);
    if (targetView) targetView.classList.add("active");

    document.querySelectorAll("#bottom-nav .nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === viewName);
    });

    ABYSS_DUNGEON.syncLoop();
    renderAll();
  }

  function openTutorial(startIndex = 0) {
    tutorialStepIdx = startIndex;
    const modal = document.getElementById("tutorial-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    renderTutorialStep();
  }

  function renderTutorialStep() {
    const step = ABYSS_CONFIG.tutorialSteps[tutorialStepIdx];
    if (!step) {
      closeTutorial(true);
      return;
    }
    document.getElementById("tutorial-step-badge").textContent =
      `チュートリアル ${tutorialStepIdx + 1}/${ABYSS_CONFIG.tutorialSteps.length}`;
    document.getElementById("tutorial-title").textContent = step.title;
    document.getElementById("tutorial-body").textContent = step.body;
    const nextBtn = document.getElementById("btn-tutorial-next");
    nextBtn.textContent =
      tutorialStepIdx === ABYSS_CONFIG.tutorialSteps.length - 1 ? "完了して始める" : "次へ";
  }

  function closeTutorial(markCompleted) {
    const modal = document.getElementById("tutorial-modal");
    if (modal) modal.classList.add("hidden");
    if (markCompleted) {
      const st = ABYSS_STATE.get();
      st.tutorialCompleted = true;
      ABYSS_STATE.save();
    }
  }

  function renderTopStatus() {
    const st = ABYSS_STATE.get();
    const totals = ABYSS_STATE.computePartyTotals();

    const hpPct = Math.max(0, Math.min(100, Math.round((totals.hp / totals.maxHp) * 100)));
    const mpPct = Math.max(0, Math.min(100, Math.round((totals.mp / totals.maxMp) * 100)));

    document.getElementById("hud-hp-bar").style.width = `${hpPct}%`;
    document.getElementById("hud-hp-text").textContent = `${totals.hp} / ${totals.maxHp}`;
    document.getElementById("hud-mp-bar").style.width = `${mpPct}%`;
    document.getElementById("hud-mp-text").textContent = `${totals.mp} / ${totals.maxMp}`;

    document.getElementById("hud-gold").textContent = st.resources.gold;
    document.getElementById("hud-soul").textContent = st.resources.soul;
    document.getElementById("hud-stone").textContent = st.resources.stone;
  }

  function applyCustomImages() {
    const st = ABYSS_STATE.get();
    const imgs = st.customImages || {};

    document.querySelectorAll("[data-slot]").forEach((el) => {
      const slotKey = el.dataset.slot;
      const url = imgs[slotKey];
      if (url) {
        el.style.backgroundImage = `url("${url}")`;
      }
    });
  }

  function renderHomeView() {
    const st = ABYSS_STATE.get();
    const totals = ABYSS_STATE.computePartyTotals();
    const summaryEl = document.getElementById("home-party-summary");
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div>編成人数: <strong>${totals.memberCount} / ${ABYSS_CONFIG.partyMaxSlots}</strong></div>
        <div>現在階層: <strong>第${st.dungeon.floor}層</strong></div>
        <div>合計攻撃力: <strong>${totals.atk}</strong></div>
        <div>合計防御力: <strong>${totals.def}</strong></div>
      `;
    }
  }

  function renderSettingsImageCustomizer() {
    const st = ABYSS_STATE.get();
    const wrap = document.getElementById("image-slot-customizer");
    if (!wrap) return;

    const labels = {
      bg_title: "タイトル画面 背景画像",
      bg_camp: "ホーム画面 主人公裏・全画面背景",
      banner_gacha: "英霊の義 上部バナー画像",
      banner_shop: "英霊商店 上部バナー画像"
    };

    wrap.innerHTML = "";
    Object.keys(labels).forEach((key) => {
      const row = document.createElement("div");
      row.className = "slot-customizer-row";
      row.innerHTML = `
        <label>${labels[key]}</label>
        <div class="slot-customizer-controls">
          <input type="text" class="text-input" data-img-input="${key}" value="${st.customImages[key] || ""}" placeholder="画像パスまたはURL" />
          <button class="btn btn-sm btn-secondary" data-img-apply="${key}">反映</button>
        </div>
      `;
      row.querySelector(`[data-img-apply="${key}"]`).onclick = () => {
        const val = row.querySelector(`[data-img-input="${key}"]`).value.trim();
        st.customImages[key] = val || ABYSS_CONFIG.defaultImageSlots[key];
        ABYSS_STATE.save();
        applyCustomImages();
        document.getElementById("aikotoba-message").textContent = `${labels[key]} を更新しました。`;
      };
      wrap.appendChild(row);
    });
  }

  function renderAll() {
    renderTopStatus();
    applyCustomImages();
    renderHomeView();
    ABYSS_PARTY.renderPartyView();
    ABYSS_PARTY.renderEquipView();
    ABYSS_GACHA_ZUKAN.renderHeroView();
    ABYSS_GACHA_ZUKAN.renderShopView();
    ABYSS_GACHA_ZUKAN.renderZukanView();
    ABYSS_DUNGEON.renderDungeonUI();
  }

  function bindEvents() {
    // タイトル画面
    document.getElementById("btn-title-start").onclick = () => {
      const st = ABYSS_STATE.get();
      st.hasStarted = true;
      ABYSS_STATE.save();
      showScreen("screen-game");
      navigateTo("home");
      if (!st.tutorialCompleted) {
        openTutorial(0);
      }
    };

    document.getElementById("btn-title-continue").onclick = () => {
      const st = ABYSS_STATE.get();
      st.hasStarted = true;
      ABYSS_STATE.save();
      showScreen("screen-game");
      navigateTo(st.currentView || "home");
    };

    // チュートリアル
    document.getElementById("btn-tutorial-next").onclick = () => {
      if (tutorialStepIdx < ABYSS_CONFIG.tutorialSteps.length - 1) {
        tutorialStepIdx += 1;
        renderTutorialStep();
      } else {
        closeTutorial(true);
      }
    };
    document.getElementById("btn-tutorial-skip").onclick = () => closeTutorial(true);

    // 下部メニュー＆クイック遷移
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.nav));
    });

    // パーティー枠クリア
    document.getElementById("btn-party-clear-slot").onclick = () => ABYSS_PARTY.clearSelectedSlot();

    // 英霊ソート
    document.getElementById("hero-sort-select").onchange = (e) => {
      const st = ABYSS_STATE.get();
      st.heroSort = e.target.value;
      ABYSS_STATE.save();
      ABYSS_GACHA_ZUKAN.renderHeroView();
    };

    // 英霊の義 召喚
    document.getElementById("btn-pull-soul").onclick = () => ABYSS_GACHA_ZUKAN.pullGacha("soul");
    document.getElementById("btn-pull-stone").onclick = () => ABYSS_GACHA_ZUKAN.pullGacha("stone");

    // 図鑑4タブ（英霊・魔物・ボス・深淵階層）
    document.querySelectorAll("#zukan-tabs .tab-btn").forEach((btn) => {
      btn.onclick = () => {
        const st = ABYSS_STATE.get();
        st.zukanTab = btn.dataset.zukanTab;
        ABYSS_STATE.save();
        ABYSS_GACHA_ZUKAN.renderZukanView();
      };
    });

    // ダンジョン操作・ホーム画面に戻るボタン（各所）
    document.getElementById("btn-dungeon-auto").onclick = () => ABYSS_DUNGEON.toggleAuto();
    document.getElementById("btn-dungeon-speed").onclick = () => ABYSS_DUNGEON.cycleSpeed();
    document.getElementById("btn-dungeon-next-floor").onclick = () => ABYSS_DUNGEON.advanceFloor();
    document.getElementById("btn-dungeon-home").onclick = () => navigateTo("home");
    document.getElementById("btn-dungeon-home-bottom").onclick = () => navigateTo("home");

    document.querySelectorAll(".btn-dpad").forEach((btn) => {
      btn.onclick = () => {
        const dir = btn.dataset.dir;
        if (dir === "up") ABYSS_DUNGEON.stepMove(0, -1);
        if (dir === "down") ABYSS_DUNGEON.stepMove(0, 1);
        if (dir === "left") ABYSS_DUNGEON.stepMove(-1, 0);
        if (dir === "right") ABYSS_DUNGEON.stepMove(1, 0);
      };
    });

    // 設定モーダル開閉
    const settingsModal = document.getElementById("settings-modal");
    document.getElementById("btn-open-settings").onclick = () => {
      renderSettingsImageCustomizer();
      settingsModal.classList.remove("hidden");
    };
    document.getElementById("btn-close-settings").onclick = () => {
      settingsModal.classList.add("hidden");
    };

    // 設定内：タイトルに戻る・チュートリアル再生
    document.getElementById("btn-return-title").onclick = () => {
      const st = ABYSS_STATE.get();
      st.dungeon.autoMove = false;
      ABYSS_DUNGEON.syncLoop();
      ABYSS_STATE.save();
      settingsModal.classList.add("hidden");
      showScreen("screen-title");
    };

    document.getElementById("btn-replay-tutorial").onclick = () => {
      settingsModal.classList.add("hidden");
      openTutorial(0);
    };

    // 設定内：あいことばのみ（JSON形式なし）
    document.getElementById("btn-generate-code").onclick = () => {
      const code = ABYSS_STATE.generateAikotoba();
      document.getElementById("aikotoba-textarea").value = code;
      document.getElementById("aikotoba-message").textContent = "あいことばを発行しました。コピーして保管してください。";
    };

    document.getElementById("btn-apply-code").onclick = () => {
      const inputVal = document.getElementById("aikotoba-textarea").value;
      const res = ABYSS_STATE.applyAikotoba(inputVal);
      document.getElementById("aikotoba-message").textContent = res.message;
      if (res.ok) {
        renderSettingsImageCustomizer();
        renderAll();
      }
    };

    // 設定内：初期化してチュートリアルからやり直す
    document.getElementById("btn-reset-all").onclick = () => {
      if (!confirm("進行データをすべて初期化し、チュートリアルからやり直しますか？")) return;
      ABYSS_STATE.resetAllForTutorial();
      settingsModal.classList.add("hidden");
      showScreen("screen-game");
      navigateTo("home");
      renderAll();
      openTutorial(0);
    };
  }

  function init() {
    const st = ABYSS_STATE.load();
    bindEvents();
    renderAll();

    if (st.hasStarted) {
      showScreen("screen-game");
      navigateTo(st.currentView || "home");
      if (!st.tutorialCompleted) {
        openTutorial(0);
      }
    } else {
      showScreen("screen-title");
    }
  }

  return {
    init,
    renderAll,
    renderTopStatus
  };
})();

window.addEventListener("DOMContentLoaded", ABYSS_MAIN.init);
