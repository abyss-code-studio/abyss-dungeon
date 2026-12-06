const ABYSS_STATE = (() => {
  let state = null;

  function createInitialState() {
    return {
      hasStarted: false,
      tutorialCompleted: false,
      currentView: "home",
      selectedPartySlot: 0,
      selectedEquipPartyIdx: 0,
      selectedHeroId: "hero_kael",
      heroSort: "obtained",
      zukanTab: "hero",
      resources: {
        gold: 500,
        soul: 20,
        stone: 200
      },
      // パーティー4枠（先頭は初期加入キャラ、残り3枠は空欄 null スタート）
      partySlots: ["hero_kael", null, null, null],
      // 所持英霊データ
      ownedHeroes: {
        hero_kael: {
          id: "hero_kael",
          level: 2,
          exp: 0,
          limitBreak: 0,
          obtainedOrder: 1,
          equipment: {
            weapon: "eq_iron_sword",
            armor: null
          }
        },
        hero_lyra: {
          id: "hero_lyra",
          level: 1,
          exp: 0,
          limitBreak: 0,
          obtainedOrder: 2,
          equipment: {
            weapon: null,
            armor: null
          }
        }
      },
      // 所持装備インスタンス
      ownedEquipments: [
        { uid: "eq_inst_1", itemId: "eq_iron_sword", forgeLevel: 1 },
        { uid: "eq_inst_2", itemId: "eq_star_staff", forgeLevel: 0 },
        { uid: "eq_inst_3", itemId: "eq_mithril_armor", forgeLevel: 0 },
        { uid: "eq_inst_4", itemId: "eq_abyss_robe", forgeLevel: 0 }
      ],
      nextEquipUid: 5,
      nextObtainOrder: 3,
      customImages: { ...ABYSS_CONFIG.defaultImageSlots },
      dungeon: {
        floor: 1,
        autoMove: false,
        speedMultiplier: 1
      },
      discovered: {
        monsters: ["mon_slime"],
        bosses: ["boss_sentinel"],
        floors: [1]
      }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(ABYSS_CONFIG.storageKey);
      if (!raw) {
        state = createInitialState();
        save();
        return state;
      }
      const parsed = JSON.parse(raw);
      state = {
        ...createInitialState(),
        ...parsed,
        resources: { ...createInitialState().resources, ...(parsed.resources || {}) },
        customImages: { ...ABYSS_CONFIG.defaultImageSlots, ...(parsed.customImages || {}) },
        dungeon: { ...createInitialState().dungeon, ...(parsed.dungeon || {}) },
        discovered: { ...createInitialState().discovered, ...(parsed.discovered || {}) }
      };
      if (!Array.isArray(state.partySlots) || state.partySlots.length !== ABYSS_CONFIG.partyMaxSlots) {
        state.partySlots = ["hero_kael", null, null, null];
      }
    } catch (e) {
      state = createInitialState();
    }
    return state;
  }

  function save() {
    if (!state) return;
    try {
      localStorage.setItem(ABYSS_CONFIG.storageKey, JSON.stringify(state));
    } catch (e) {
      // ストレージ制限時は無視
    }
  }

  function resetAllForTutorial() {
    state = createInitialState();
    state.hasStarted = true;
    state.tutorialCompleted = false;
    save();
    return state;
  }

  // あいことば発行（JSON形式ではなく専用のあいことば文字列を生成）
  function generateAikotoba() {
    const compact = {
      g: state.resources.gold,
      so: state.resources.soul,
      st: state.resources.stone,
      p: state.partySlots,
      h: state.ownedHeroes,
      e: state.ownedEquipments,
      f: state.dungeon.floor
    };
    const jsonStr = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(jsonStr);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return ABYSS_CONFIG.aikotobaPrefix + btoa(bin);
  }

  // あいことば復元
  function applyAikotoba(codeInput) {
    const trimmed = (codeInput || "").trim();
    if (!trimmed.startsWith(ABYSS_CONFIG.aikotobaPrefix)) {
      return { ok: false, message: "「ABYSS4-」から始まる正しいあいことばを入力してください。" };
    }
    try {
      const b64 = trimmed.slice(ABYSS_CONFIG.aikotobaPrefix.length);
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      const jsonStr = new TextDecoder().decode(bytes);
      const compact = JSON.parse(jsonStr);

      const fresh = createInitialState();
      fresh.hasStarted = true;
      fresh.tutorialCompleted = true;
      fresh.resources.gold = Number(compact.g) || 0;
      fresh.resources.soul = Number(compact.so) || 0;
      fresh.resources.stone = Number(compact.st) || 0;
      if (Array.isArray(compact.p) && compact.p.length === ABYSS_CONFIG.partyMaxSlots) {
        fresh.partySlots = compact.p;
      }
      if (compact.h && typeof compact.h === "object") {
        fresh.ownedHeroes = compact.h;
      }
      if (Array.isArray(compact.e)) {
        fresh.ownedEquipments = compact.e;
      }
      if (compact.f) {
        fresh.dungeon.floor = Number(compact.f) || 1;
      }
      state = fresh;
      save();
      return { ok: true, message: "あいことばからセーブデータを復元しました。" };
    } catch (e) {
      return { ok: false, message: "あいことばの解析に失敗しました。文字列を確認してください。" };
    }
  }

  function get() {
    if (!state) return load();
    return state;
  }

  function getHeroMaster(heroId) {
    return ABYSS_DATA.heroes.find((h) => h.id === heroId) || null;
  }

  function getEquipMaster(itemId) {
    return ABYSS_DATA.equipments.find((e) => e.id === itemId) || null;
  }

  function computeHeroStats(heroId) {
    const master = getHeroMaster(heroId);
    const owned = state.ownedHeroes[heroId];
    if (!master || !owned) return null;

    const lvOffset = Math.max(0, owned.level - 1);
    const lbMult = 1 + (owned.limitBreak || 0) * 0.1;

    let hp = Math.round((master.baseStats.hp + master.growth.hp * lvOffset) * lbMult);
    let mp = Math.round((master.baseStats.mp + master.growth.mp * lvOffset) * lbMult);
    let atk = Math.round((master.baseStats.atk + master.growth.atk * lvOffset) * lbMult);
    let def = Math.round((master.baseStats.def + master.growth.def * lvOffset) * lbMult);
    let mag = Math.round((master.baseStats.mag + master.growth.mag * lvOffset) * lbMult);
    let spd = Math.round((master.baseStats.spd + master.growth.spd * lvOffset) * lbMult);

    // 装着中装備のステータス加算（鍛冶レベル反映）
    ["weapon", "armor"].forEach((slotKey) => {
      const uid = owned.equipment ? owned.equipment[slotKey] : null;
      if (!uid) return;
      const inst = state.ownedEquipments.find((item) => item.uid === uid);
      if (!inst) return;
      const eqMaster = getEquipMaster(inst.itemId);
      if (!eqMaster) return;
      const forgeMult = 1 + (inst.forgeLevel || 0) * 0.15;
      hp += Math.round((eqMaster.bonus.hp || 0) * forgeMult);
      mp += Math.round((eqMaster.bonus.mp || 0) * forgeMult);
      atk += Math.round((eqMaster.bonus.atk || 0) * forgeMult);
      def += Math.round((eqMaster.bonus.def || 0) * forgeMult);
      mag += Math.round((eqMaster.bonus.mag || 0) * forgeMult);
      spd += Math.round((eqMaster.bonus.spd || 0) * forgeMult);
    });

    return { hp, mp, atk, def, mag, spd };
  }

  function computePartyTotals() {
    let totalHp = 0;
    let totalMp = 0;
    let totalAtk = 0;
    let totalDef = 0;
    let memberCount = 0;

    state.partySlots.forEach((heroId) => {
      if (!heroId) return;
      const st = computeHeroStats(heroId);
      if (!st) return;
      memberCount += 1;
      totalHp += st.hp;
      totalMp += st.mp;
      totalAtk += st.atk;
      totalDef += st.def;
    });

    return {
      memberCount,
      hp: totalHp,
      maxHp: Math.max(100, totalHp),
      mp: totalMp,
      maxMp: Math.max(50, totalMp),
      atk: totalAtk,
      def: totalDef
    };
  }

  return {
    load,
    save,
    get,
    resetAllForTutorial,
    generateAikotoba,
    applyAikotoba,
    getHeroMaster,
    getEquipMaster,
    computeHeroStats,
    computePartyTotals
  };
})();
