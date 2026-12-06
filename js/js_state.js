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
      // 主人公（固定）
      protagonistState: {
        level: 2,
        exp: 0,
        equipment: {
          weapon: "eq_iron_sword",
          armor: null
        }
      },
      // 同行パーティー3枠（選択してないときは空欄 null）
      partySlots: [null, null, null],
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
        floors: [1],
        biomes: ["bio_ruins"]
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
      const init = createInitialState();
      state = {
        ...init,
        ...parsed,
        protagonistState: {
          ...init.protagonistState,
          ...(parsed.protagonistState || {}),
          equipment: {
            ...init.protagonistState.equipment,
            ...((parsed.protagonistState && parsed.protagonistState.equipment) || {})
          }
        },
        resources: { ...init.resources, ...(parsed.resources || {}) },
        customImages: { ...ABYSS_CONFIG.defaultImageSlots, ...(parsed.customImages || {}) },
        dungeon: { ...init.dungeon, ...(parsed.dungeon || {}) },
        discovered: { ...init.discovered, ...(parsed.discovered || {}) }
      };
      if (!Array.isArray(state.partySlots) || state.partySlots.length !== ABYSS_CONFIG.partyMaxSlots) {
        state.partySlots = [null, null, null];
      }
      if (!Array.isArray(state.discovered.biomes)) {
        state.discovered.biomes = ["bio_ruins"];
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

  function resetStatsOnly() {
    // ステータスリセット（各キャラの強化・装備強化値は維持しつつレベル・バフ状態を基準化）
    if (state && state.protagonistState) {
      state.protagonistState.level = 1;
    }
    Object.values(state.ownedHeroes || {}).forEach((h) => {
      h.level = 1;
    });
    save();
  }

  // チェックサム付き短いあいことば発行（例: ABYSS5-1F4K-9M2P-7X3Q）
  function generateShortAikotoba() {
    const pCode = (state.partySlots || []).map((id) => {
      if (!id) return "0";
      const idx = ABYSS_DATA.heroes.findIndex((h) => h.id === id);
      return idx >= 0 ? String(idx + 1) : "0";
    }).join("");

    const kLv = (state.ownedHeroes.hero_kael && state.ownedHeroes.hero_kael.level) || 1;
    const lLv = (state.ownedHeroes.hero_lyra && state.ownedHeroes.hero_lyra.level) || 1;
    const gVal = Math.min(999, Math.max(0, Math.floor((state.resources.gold || 0) / 10)));
    const soVal = Math.min(99, Math.max(0, state.resources.soul || 0));
    const stVal = Math.min(999, Math.max(0, Math.floor((state.resources.stone || 0) / 10)));
    const flVal = Math.min(9, Math.max(1, state.dungeon.floor || 1));

    const payload = [
      flVal.toString(36).toUpperCase(),
      pCode,
      Math.min(35, kLv).toString(36).toUpperCase(),
      Math.min(35, lLv).toString(36).toUpperCase(),
      gVal.toString(36).toUpperCase().padStart(2, "0"),
      soVal.toString(36).toUpperCase().padStart(2, "0"),
      stVal.toString(36).toUpperCase().padStart(2, "0")
    ].join("");

    let sum = 0;
    for (let i = 0; i < payload.length; i++) {
      sum = (sum * 31 + payload.charCodeAt(i)) % 1296;
    }
    const chk = sum.toString(36).toUpperCase().padStart(2, "0");
    const raw12 = (payload + chk).slice(0, 12).padEnd(12, "A");
    return `${ABYSS_CONFIG.aikotobaPrefix}${raw12.slice(0, 4)}-${raw12.slice(4, 8)}-${raw12.slice(8, 12)}`;
  }

  // 短いあいことば復元
  function applyShortAikotoba(codeInput) {
    const cleaned = (codeInput || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").trim();
    if (!cleaned.startsWith(ABYSS_CONFIG.aikotobaPrefix)) {
      return { ok: false, message: "「ABYSS5-XXXX-XXXX-XXXX」形式の短いあいことばを入力してください。" };
    }
    const body = cleaned.slice(ABYSS_CONFIG.aikotobaPrefix.length).replace(/-/g, "");
    if (body.length < 10) {
      return { ok: false, message: "あいことばの文字数が足りません。" };
    }

    const payload = body.slice(0, body.length - 2);
    const chkGiven = body.slice(body.length - 2);
    let sum = 0;
    for (let i = 0; i < payload.length; i++) {
      sum = (sum * 31 + payload.charCodeAt(i)) % 1296;
    }
    const chkCalc = sum.toString(36).toUpperCase().padStart(2, "0");
    if (chkGiven !== chkCalc) {
      return { ok: false, message: "あいことばの照合に失敗しました。入力内容を確認してください。" };
    }

    try {
      const flVal = Math.max(1, parseInt(payload.slice(0, 1), 36) || 1);
      const pStr = payload.slice(1, 4).padEnd(3, "0");
      const kLv = Math.max(1, parseInt(payload.slice(4, 5), 36) || 1);
      const lLv = Math.max(1, parseInt(payload.slice(5, 6), 36) || 1);
      const gVal = (parseInt(payload.slice(6, 8), 36) || 0) * 10;
      const soVal = parseInt(payload.slice(8, 10), 36) || 0;

      const fresh = createInitialState();
      fresh.hasStarted = true;
      fresh.tutorialCompleted = true;
      fresh.dungeon.floor = flVal;
      fresh.resources.gold = gVal;
      fresh.resources.soul = soVal;
      fresh.resources.stone = 200;
      fresh.ownedHeroes.hero_kael.level = kLv;
      fresh.ownedHeroes.hero_lyra.level = lLv;

      fresh.partySlots = pStr.split("").map((ch) => {
        const idx = parseInt(ch, 10) - 1;
        if (idx >= 0 && idx < ABYSS_DATA.heroes.length) {
          const hId = ABYSS_DATA.heroes[idx].id;
          if (!fresh.ownedHeroes[hId]) {
            fresh.ownedHeroes[hId] = {
              id: hId,
              level: 1,
              exp: 0,
              limitBreak: 0,
              obtainedOrder: fresh.nextObtainOrder++,
              equipment: { weapon: null, armor: null }
            };
          }
          return hId;
        }
        return null;
      });

      state = fresh;
      save();
      return { ok: true, message: "短いあいことばから進行データを復元しました！" };
    } catch (e) {
      return { ok: false, message: "復元に失敗しました。あいことばを確認してください。" };
    }
  }

  function get() {
    if (!state) return load();
    return state;
  }

  function getHeroMaster(heroId) {
    if (heroId === ABYSS_DATA.protagonist.id) return ABYSS_DATA.protagonist;
    return ABYSS_DATA.heroes.find((h) => h.id === heroId) || null;
  }

  function getEquipMaster(itemId) {
    return ABYSS_DATA.equipments.find((e) => e.id === itemId) || null;
  }

  function addEquipmentBonus(base, eqMap) {
    const res = { ...base };
    ["weapon", "armor"].forEach((slotKey) => {
      const uid = eqMap ? eqMap[slotKey] : null;
      if (!uid) return;
      const inst = state.ownedEquipments.find((item) => item.uid === uid);
      if (!inst) return;
      const eqMaster = getEquipMaster(inst.itemId);
      if (!eqMaster) return;
      const forgeMult = 1 + (inst.forgeLevel || 0) * 0.15;
      res.hp += Math.round((eqMaster.bonus.hp || 0) * forgeMult);
      res.mp += Math.round((eqMaster.bonus.mp || 0) * forgeMult);
      res.atk += Math.round((eqMaster.bonus.atk || 0) * forgeMult);
      res.def += Math.round((eqMaster.bonus.def || 0) * forgeMult);
      res.mag += Math.round((eqMaster.bonus.mag || 0) * forgeMult);
      res.spd += Math.round((eqMaster.bonus.spd || 0) * forgeMult);
    });
    return res;
  }

  function computeProtagonistStats() {
    const pMaster = ABYSS_DATA.protagonist;
    const pState = state.protagonistState || { level: 1, equipment: { weapon: null, armor: null } };
    const lvOffset = Math.max(0, (pState.level || 1) - 1);
    const raw = {
      hp: pMaster.baseStats.hp + pMaster.growth.hp * lvOffset,
      mp: pMaster.baseStats.mp + pMaster.growth.mp * lvOffset,
      atk: pMaster.baseStats.atk + pMaster.growth.atk * lvOffset,
      def: pMaster.baseStats.def + pMaster.growth.def * lvOffset,
      mag: pMaster.baseStats.mag + pMaster.growth.mag * lvOffset,
      spd: pMaster.baseStats.spd + pMaster.growth.spd * lvOffset
    };
    return addEquipmentBonus(raw, pState.equipment);
  }

  function computeHeroStats(heroId) {
    if (heroId === ABYSS_DATA.protagonist.id) return computeProtagonistStats();
    const master = getHeroMaster(heroId);
    const owned = state.ownedHeroes[heroId];
    if (!master || !owned) return null;

    const lvOffset = Math.max(0, owned.level - 1);
    const lbMult = 1 + (owned.limitBreak || 0) * 0.1;

    const raw = {
      hp: Math.round((master.baseStats.hp + master.growth.hp * lvOffset) * lbMult),
      mp: Math.round((master.baseStats.mp + master.growth.mp * lvOffset) * lbMult),
      atk: Math.round((master.baseStats.atk + master.growth.atk * lvOffset) * lbMult),
      def: Math.round((master.baseStats.def + master.growth.def * lvOffset) * lbMult),
      mag: Math.round((master.baseStats.mag + master.growth.mag * lvOffset) * lbMult),
      spd: Math.round((master.baseStats.spd + master.growth.spd * lvOffset) * lbMult)
    };

    return addEquipmentBonus(raw, owned.equipment);
  }

  function computePartyTotals() {
    const pStats = computeProtagonistStats();
    let totalHp = pStats.hp;
    let totalMp = pStats.mp;
    let totalAtk = pStats.atk;
    let totalDef = pStats.def;
    let companionCount = 0;

    state.partySlots.forEach((heroId) => {
      if (!heroId) return;
      const st = computeHeroStats(heroId);
      if (!st) return;
      companionCount += 1;
      totalHp += st.hp;
      totalMp += st.mp;
      totalAtk += st.atk;
      totalDef += st.def;
    });

    return {
      companionCount,
      totalMembers: 1 + companionCount,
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
    resetStatsOnly,
    generateShortAikotoba,
    applyShortAikotoba,
    getHeroMaster,
    getEquipMaster,
    computeProtagonistStats,
    computeHeroStats,
    computePartyTotals
  };
})();
