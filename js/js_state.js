(function () {
  const STORAGE_KEY = "abyss_dungeon_phase1_state_v1";

  const createInitialState = () => ({
    screen: "title", // 'title' | 'home' | 'camp' | 'dungeon' | 'subview'
    subviewName: "",
    player: {
      name: "冒険者",
      className: "ブレイドマスター",
      lv: 1,
      heroImage: "images/hero_m_blade.png"
    },
    currencies: {
      gold: 1000,
      soul: 10,
      stone: 5
    },
    progress: {
      chapter: 1,
      floor: 1,
      biomeIndex: 0
    },
    members: JSON.parse(JSON.stringify(window.ABYSS_DATA.defaultMembers)),
    dungeon: {
      x: 1,
      y: 1,
      targetX: 8,
      targetY: 8,
      autoMove: false,
      speedIndex: 0,
      stuckCount: 0,
      lastPosKey: "1,1",
      log: "深淵の入口に降り立った。"
    }
  });

  let state = createInitialState();

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = {
        ...createInitialState(),
        ...parsed,
        player: { ...createInitialState().player, ...(parsed.player || {}) },
        currencies: { ...createInitialState().currencies, ...(parsed.currencies || {}) },
        progress: { ...createInitialState().progress, ...(parsed.progress || {}) },
        dungeon: { ...createInitialState().dungeon, ...(parsed.dungeon || {}) },
        members: Array.isArray(parsed.members) && parsed.members.length > 0
          ? parsed.members
          : JSON.parse(JSON.stringify(window.ABYSS_DATA.defaultMembers))
      };
      // 起動時はタイトルまたはホームから開始
      if (state.screen === "dungeon") {
        state.screen = "home";
      }
      state.dungeon.autoMove = false;
    }
  } catch (e) {
    state = createInitialState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ストレージ制限時は無視
    }
  }

  window.ABYSS_STATE = {
    get() {
      return state;
    },
    save: saveState,
    setScreen(screenName, subviewTitle = "") {
      state.screen = screenName;
      if (subviewTitle) {
        state.subviewName = subviewTitle;
      }
      if (screenName !== "dungeon") {
        state.dungeon.autoMove = false;
      }
      saveState();
      if (typeof window.ABYSS_RENDER_ALL === "function") {
        window.ABYSS_RENDER_ALL();
      }
    },
    healAllParty() {
      state.members.forEach((m) => {
        m.hp = m.maxHp;
        m.mp = m.maxMp;
      });
      saveState();
    },
    setLog(msg) {
      state.dungeon.log = msg;
      const logEl = document.getElementById("dungeon-log");
      if (logEl) logEl.textContent = msg;
    }
  };
})();
