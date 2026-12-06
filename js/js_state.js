(function () {
  const STORAGE_KEY = "abyss_dungeon_phase3_state_v1";

  function createDefaultEquipEntry() {
    return {
      weapon: { itemId: "w_iron_blade", level: 1 },
      armor: { itemId: "a_leather_coat", level: 1 },
      accessory: { itemId: "c_mana_ring", level: 1 }
    };
  }

  function buildDefaultEquipState() {
    const map = {};
    window.ABYSS_DATA.defaultMembers.forEach((m) => {
      map[m.id] = createDefaultEquipEntry();
    });
    return map;
  }

  const createInitialState = () => ({
    screen: "title",
    subviewName: "",
    selectedPartySlot: 0,
    selectedEquipMemberId: "hero",
    zukanTab: "spirits",
    lastSummon: null,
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
    partySlots: ["hero", "sp_301", "sp_309", "sp_307"],
    equips: buildDefaultEquipState(),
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
          : JSON.parse(JSON.stringify(window.ABYSS_DATA.defaultMembers)),
        partySlots: Array.isArray(parsed.partySlots) && parsed.partySlots.length === 4
          ? parsed.partySlots
          : ["hero", "sp_301", "sp_309", "sp_307"],
        equips: parsed.equips && typeof parsed.equips === "object"
          ? { ...buildDefaultEquipState(), ...parsed.equips }
          : buildDefaultEquipState()
      };
      if (state.screen === "dungeon") {
        state.screen = "home";
      }
      state.dungeon.autoMove = false;
    }
  } catch (e) {
    state = createInitialState();
  }

  function findItemSpec(slot, itemId) {
    const list = window.ABYSS_DATA.equipCatalog[slot] || [];
    return list.find((it) => it.id === itemId) || list[0];
  }

  function computeMemberStats(memberId) {
    const member = state.members.find((m) => m.id === memberId) || state.members[0];
    const baseHp = member.baseHp || member.maxHp || 100;
    const baseMp = member.baseMp || member.maxMp || 50;
    const baseAtk = member.baseAtk || 20;
    const baseDef = member.baseDef || 12;

    let bonusHp = 0;
    let bonusMp = 0;
    let bonusAtk = 0;
    let bonusDef = 0;

    const memberEquips = state.equips[member.id] || {};
    ["weapon", "armor", "accessory"].forEach((slot) => {
      const eq = memberEquips[slot];
      if (!eq) return;
      const spec = findItemSpec(slot, eq.itemId);
      if (!spec) return;
      const lvScale = 1 + ((eq.level || 1) - 1) * 0.25;
      bonusHp += Math.round((spec.hp || 0) * lvScale);
      bonusMp += Math.round((spec.mp || 0) * lvScale);
      bonusAtk += Math.round((spec.atk || 0) * lvScale);
      bonusDef += Math.round((spec.def || 0) * lvScale);
    });

    return {
      maxHp: baseHp + bonusHp,
      maxMp: baseMp + bonusMp,
      atk: baseAtk + bonusAtk,
      def: baseDef + bonusDef,
      bonusHp,
      bonusMp,
      bonusAtk,
      bonusDef
    };
  }

  function syncAllMemberMaxStats(healToNewMax = false) {
    state.members.forEach((m) => {
      const stats = computeMemberStats(m.id);
      m.maxHp = stats.maxHp;
      m.maxMp = stats.maxMp;
      if (healToNewMax) {
        m.hp = m.maxHp;
        m.mp = m.maxMp;
      } else {
        m.hp = Math.max(0, Math.min(m.hp, m.maxHp));
        m.mp = Math.max(0, Math.min(m.mp, m.maxMp));
      }
    });
  }

  syncAllMemberMaxStats(false);

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  window.ABYSS_STATE = {
    get() {
      return state;
    },
    save: saveState,
    createDefaultEquipEntry,
    computeMemberStats,
    syncAllMemberMaxStats,
    getActivePartyMembers() {
      return state.partySlots
        .map((id) => state.members.find((m) => m.id === id))
        .filter(Boolean);
    },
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
      syncAllMemberMaxStats(true);
      saveState();
    },
    setLog(msg) {
      state.dungeon.log = msg;
      const logEl = document.getElementById("dungeon-log");
      if (logEl) logEl.textContent = msg;
    },
    resetAllState() {
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      syncAllMemberMaxStats(true);
      saveState();
    }
  };
})();
