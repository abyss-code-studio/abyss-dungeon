(function () {
  function renderScreens() {
    const st = window.ABYSS_STATE.get();
    const map = {
      title: "screen-title",
      home: "screen-home",
      camp: "screen-camp",
      dungeon: "screen-dungeon",
      party: "screen-party",
      equip: "screen-equip",
      gacha: "screen-gacha",
      zukan: "screen-zukan",
      subview: "screen-subview"
    };

    Object.values(map).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove("active");
    });

    const activeId = map[st.screen] || "screen-title";
    const activeEl = document.getElementById(activeId);
    if (activeEl) activeEl.classList.add("active");
  }

  function renderHome() {
    const st = window.ABYSS_STATE.get();
    const nameEl = document.getElementById("home-player-name");
    const classEl = document.getElementById("home-player-class");
    const lvEl = document.getElementById("home-player-lv");
    const floorEl = document.getElementById("home-floor-text");
    const goldEl = document.getElementById("home-gold");
    const soulEl = document.getElementById("home-soul");
    const stoneEl = document.getElementById("home-stone");
    const heroImg = document.getElementById("home-hero-img");

    if (nameEl) nameEl.textContent = st.player.name;
    if (classEl) classEl.textContent = st.player.className;
    if (lvEl) lvEl.textContent = `Lv.${st.player.lv}`;
    if (floorEl) floorEl.textContent = `第${st.progress.chapter}章 B${st.progress.floor}F`;
    if (goldEl) goldEl.textContent = Number(st.currencies.gold || 0).toLocaleString();
    if (soulEl) soulEl.textContent = Number(st.currencies.soul || 0).toLocaleString();
    if (stoneEl) stoneEl.textContent = Number(st.currencies.stone || 0).toLocaleString();

    if (heroImg && st.player.heroImage) {
      heroImg.style.display = "block";
      if (heroImg.getAttribute("src") !== st.player.heroImage) {
        heroImg.setAttribute("src", st.player.heroImage);
      }
    }
  }

  function renderCamp() {
    const st = window.ABYSS_STATE.get();
    const floorEl = document.getElementById("camp-floor-text");
    const ptEl = document.getElementById("camp-pt-summary");
    if (floorEl) {
      floorEl.textContent = `第${st.progress.chapter}章 B${st.progress.floor}F`;
    }
    if (ptEl) {
      const aliveCount = st.members.filter((m) => m.hp > 0).length;
      ptEl.textContent = `${aliveCount}/${st.members.length}人 生存・待機中`;
    }
  }

  function renderSubview() {
    const st = window.ABYSS_STATE.get();
    const titleEl = document.getElementById("subview-title");
    const bodyEl = document.getElementById("subview-body");
    if (!titleEl || !bodyEl) return;

    const labelMap = {
      settings: "設定",
      terms: "利用規約",
      transfer: "合言葉引継ぎ",
      hero_detail: "主人公詳細"
    };
    const key = st.subviewName || "settings";
    titleEl.textContent = labelMap[key] || "メニュー";

    if (key === "hero_detail") {
      const heroStats = window.ABYSS_STATE.computeMemberStats("hero");
      bodyEl.innerHTML = `
        <p>名前：<strong>${st.player.name}</strong>（Lv.${st.player.lv}）</p>
        <p>職業：<strong>${st.player.className}</strong></p>
        <div class="stat-grid-4">
          <div class="stat-box"><span>MAX HP</span><strong>${heroStats.maxHp}</strong></div>
          <div class="stat-box"><span>MAX MP</span><strong>${heroStats.maxMp}</strong></div>
          <div class="stat-box"><span>ATK</span><strong>${heroStats.atk}</strong></div>
          <div class="stat-box"><span>DEF</span><strong>${heroStats.def}</strong></div>
        </div>
      `;
      return;
    }

    if (key === "settings") {
      bodyEl.innerHTML = `
        <p>セーブデータはブラウザのローカルストレージに自動保存されます。</p>
        <button id="btn-reset-save-data" class="btn-warning">セーブデータを初期化（第3弾初期値）</button>
      `;
      document.getElementById("btn-reset-save-data")?.addEventListener("click", () => {
        window.ABYSS_STATE.resetAllState();
        window.ABYSS_STATE.setScreen("home");
      });
      return;
    }

    if (key === "transfer") {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify({
        name: st.player.name,
        lv: st.player.lv,
        gold: st.currencies.gold,
        soul: st.currencies.soul,
        stone: st.currencies.stone
      }))));
      bodyEl.innerHTML = `
        <p>現在の進行状況コード（コピーして控えてください）：</p>
        <input type="text" class="subview-input" readonly value="${code}" />
      `;
      return;
    }

    bodyEl.innerHTML = `
      <p>本プロトタイプ版はブラウザ動作検証用のデモ環境です。進行データは端末内に保存されます。</p>
    `;
  }

  window.ABYSS_RENDER_ALL = function () {
    renderScreens();
    renderHome();
    renderCamp();
    renderSubview();
    if (window.ABYSS_PARTY) {
      window.ABYSS_PARTY.renderPartyScreen();
      window.ABYSS_PARTY.renderEquipScreen();
    }
    if (window.ABYSS_GACHA_ZUKAN) {
      window.ABYSS_GACHA_ZUKAN.renderGachaScreen();
      window.ABYSS_GACHA_ZUKAN.renderZukanScreen();
    }
    if (window.ABYSS_DUNGEON && typeof window.ABYSS_DUNGEON.render === "function") {
      window.ABYSS_DUNGEON.render();
    }
  };

  function bindEvents() {
    document.getElementById("btn-start-game")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("home");
    });

    document.getElementById("btn-title-settings")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("subview", "settings");
    });
    document.getElementById("btn-title-terms")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("subview", "terms");
    });
    document.getElementById("btn-title-transfer")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("subview", "transfer");
    });

    document.getElementById("home-player-card")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("subview", "hero_detail");
    });
    document.getElementById("home-hero-frame")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("subview", "hero_detail");
    });

    document.getElementById("btn-dive-dungeon")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("dungeon");
    });

    document.querySelectorAll(".dock-btn[data-open-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.getAttribute("data-open-view");
        if (view === "party") {
          window.ABYSS_STATE.setScreen("party");
        } else if (view === "equip") {
          window.ABYSS_STATE.setScreen("equip");
        } else if (view === "gacha") {
          window.ABYSS_STATE.setScreen("gacha");
        } else if (view === "zukan") {
          window.ABYSS_STATE.setScreen("zukan");
        } else {
          window.ABYSS_STATE.setScreen("subview", view);
        }
      });
    });

    document.querySelectorAll(".btn-back-home").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.ABYSS_STATE.setScreen("home");
      });
    });

    document.getElementById("btn-subview-home")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("home");
    });

    document.getElementById("btn-camp-to-home")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("home");
    });

    document.getElementById("btn-camp-heal")?.addEventListener("click", () => {
      window.ABYSS_STATE.healAllParty();
      window.ABYSS_RENDER_ALL();
    });

    document.getElementById("btn-camp-redive")?.addEventListener("click", () => {
      window.ABYSS_STATE.setScreen("dungeon");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    if (window.ABYSS_GACHA_ZUKAN && typeof window.ABYSS_GACHA_ZUKAN.init === "function") {
      window.ABYSS_GACHA_ZUKAN.init();
    }
    if (window.ABYSS_DUNGEON && typeof window.ABYSS_DUNGEON.init === "function") {
      window.ABYSS_DUNGEON.init();
    }
    window.ABYSS_RENDER_ALL();
  });
})();
