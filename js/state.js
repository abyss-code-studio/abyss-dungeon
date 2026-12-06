/* =========================================================
   abyss -深淵のダンジョン- 状態管理・短い合言葉セーブ・キャラ別装備連動
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;

  function emptyEquipMap() {
    return { "頭": null, "鎧": null, "腕": null, "腰": null, "足": null, "武器": null, "盾": null };
  }

  function createDefaultState() {
    const defaultJob = DATA.jobs[0];
    return {
      created: false,
      player: {
        name: "アビス",
        gender: "male",
        jobId: defaultJob.id,
        buildIndex: 0,
        level: 1,
        exp: 0,
        statPoints: 3,
        allocStats: { vit: 0, mnd: 0, str: 0, agi: 0 },
        hp: defaultJob.baseHp,
        mp: defaultJob.baseMp
      },
      progress: {
        chapter: 1,
        floor: 1,
        cleared: false
      },
      currencies: {
        gold: 500,
        stones: 10,
        souls: 10
      },
      keyItems: ["恋人の写真"],
      consumables: {
        hp_pot_1: 3,
        mp_pot_1: 2,
        rev_pot_1: 1
      },
      equips: [
        { uid: "eq_init_1", name: "見習いの刃", slot: "武器", rarity: "common", enhance: 0, atk: 6, def: 1, hp: 10, isStaff: false, armorType: null },
        { uid: "eq_init_2", name: "旅人の軽鎧", slot: "鎧", rarity: "common", enhance: 0, atk: 0, def: 5, hp: 25, isStaff: false, armorType: "light" }
      ],
      // 主人公の装備スロット
      equippedIds: {
        "頭": null, "鎧": "eq_init_2", "腕": null, "腰": null, "足": null, "武器": "eq_init_1", "盾": null
      },
      // 英霊ごとの装備スロット { [spiritId]: { "頭": uid|null, ... } }
      spiritEquippedIds: {},
      spiritsOwned: {}, // { [spiritId]: { count: 1, lb: 0, obtainedOrder: 1 } }
      partySpiritIds: [], // 最大3体の英霊＋主人公＝4人PT
      settings: {
        soundEnabled: true,
        autoBattle: true,
        speedIndex: 0,
        zoom: CFG.dungeonView.defaultZoom
      },
      bestiarySeen: {},
      shopDailyBought: {}
    };
  }

  let state = createDefaultState();

  function getJob(jobId) {
    return DATA.jobs.find(j => j.id === jobId) || DATA.jobs[0];
  }

  function getUnlockedBuildCount(level) {
    if (level >= 25) return 3;
    if (level >= 10) return 2;
    return 1;
  }

  function getAvailableBuilds(job, level) {
    const all = DATA.buildsByRole[job.role] || ["基本ビルド"];
    const unlockedCount = Math.min(all.length, getUnlockedBuildCount(level || 1));
    return all.map((name, idx) => ({
      index: idx,
      name,
      unlocked: idx < unlockedCount,
      reqLevel: idx === 1 ? 10 : (idx === 2 ? 25 : 1)
    }));
  }

  function getUnitEquippedMap(unitId) {
    if (!unitId || unitId === "player") return state.equippedIds;
    if (!state.spiritEquippedIds) state.spiritEquippedIds = {};
    if (!state.spiritEquippedIds[unitId]) {
      state.spiritEquippedIds[unitId] = emptyEquipMap();
    }
    return state.spiritEquippedIds[unitId];
  }

  function findEquipHolder(equipUid) {
    if (Object.values(state.equippedIds || {}).includes(equipUid)) {
      return { unitId: "player", name: state.player.name };
    }
    const sMap = state.spiritEquippedIds || {};
    for (const spId of Object.keys(sMap)) {
      if (Object.values(sMap[spId] || {}).includes(equipUid)) {
        const sp = DATA.spirits.find(s => s.id === spId);
        return { unitId: spId, name: sp ? sp.name : "英霊" };
      }
    }
    return null;
  }

  function unequipFromAll(equipUid) {
    Object.keys(state.equippedIds).forEach(slot => {
      if (state.equippedIds[slot] === equipUid) state.equippedIds[slot] = null;
    });
    const sMap = state.spiritEquippedIds || {};
    Object.keys(sMap).forEach(spId => {
      Object.keys(sMap[spId]).forEach(slot => {
        if (sMap[spId][slot] === equipUid) sMap[spId][slot] = null;
      });
    });
  }

  function calcEquipBonusForMap(eqMap) {
    let eqAtk = 0, eqDef = 0, eqHp = 0;
    Object.values(eqMap || {}).forEach(uid => {
      if (!uid) return;
      const item = state.equips.find(e => e.uid === uid);
      if (!item) return;
      const rObj = DATA.rarities.find(r => r.key === item.rarity) || DATA.rarities[0];
      const enhMult = 1 + item.enhance * 0.14;
      eqAtk += Math.round(item.atk * rObj.mult * enhMult);
      eqDef += Math.round(item.def * rObj.mult * enhMult);
      eqHp += Math.round(item.hp * rObj.mult * enhMult);
    });
    return { eqAtk, eqDef, eqHp };
  }

  function getUnlockedJobSkills(jobId, level) {
    const job = getJob(jobId);
    const tree = job.skillTree || [];
    return tree.map(s => Object.assign({}, s, { unlocked: level >= s.lv }));
  }

  function getUnlockedSpiritSkills(spId, level) {
    const sp = DATA.spirits.find(s => s.id === spId);
    if (!sp) return [];
    const jobSkills = getUnlockedJobSkills(sp.jobId, level);
    const spSkills = (sp.skills || []).map(s => Object.assign({}, s, { unlocked: level >= s.lv, isUnique: true }));
    return { jobSkills, spSkills };
  }

  function getPlayerComputedStats() {
    const job = getJob(state.player.jobId);
    const lv = state.player.level;
    const st = state.player.allocStats;

    const { eqAtk, eqDef, eqHp } = calcEquipBonusForMap(state.equippedIds);

    const builds = getAvailableBuilds(job, lv);
    const activeBuild = builds[state.player.buildIndex % builds.length] || builds[0];
    const buildAtkMult = activeBuild?.index === 0 ? 1.06 : (activeBuild?.index === 1 ? 1.12 : 1.18);

    const lvFactor = 1 + Math.min(lv, 150) * 0.0025 + Math.max(0, lv - 150) * 0.0008;
    const maxHp = Math.round((job.baseHp + (lv - 1) * 14 + st.vit * 18 + eqHp) * lvFactor);
    const maxMp = Math.round(job.baseMp + (lv - 1) * 4 + st.mnd * 10);
    const atk = Math.round((job.baseAtk + (lv - 1) * 4 + st.str * 6 + eqAtk) * buildAtkMult);
    const def = Math.round((job.baseDef + (lv - 1) * 2 + st.vit * 3 + st.str * 1 + eqDef));
    const spd = Number((job.spd + st.agi * 0.03).toFixed(2));

    return {
      maxHp, maxMp, atk, def, spd,
      eqAtk, eqDef, eqHp,
      job,
      buildName: activeBuild ? activeBuild.name : "基本ビルド",
      skills: getUnlockedJobSkills(job.id, lv)
    };
  }

  function getSpiritComputedStats(spId) {
    const sp = DATA.spirits.find(s => s.id === spId) || DATA.spirits[0];
    const job = getJob(sp.jobId);
    const own = state.spiritsOwned[sp.id] || { count: 1, lb: 0, obtainedOrder: 1 };
    const lv = state.player.level;
    const mult = 1 + (own.lb || 0) * 0.12 + (sp.star - 1) * 0.25;
    const eqMap = getUnitEquippedMap(sp.id);
    const { eqAtk, eqDef, eqHp } = calcEquipBonusForMap(eqMap);

    const maxHp = Math.round((job.baseHp + (lv - 1) * 12) * mult) + eqHp;
    const maxMp = Math.round((job.baseMp + (lv - 1) * 3) * mult);
    const atk = Math.round((job.baseAtk + (lv - 1) * 3.5) * mult) + eqAtk;
    const def = Math.round((job.baseDef + (lv - 1) * 2) * mult) + eqDef;
    const spd = job.spd;

    return {
      spirit: sp,
      job,
      lb: own.lb || 0,
      count: own.count || 1,
      obtainedOrder: own.obtainedOrder || 0,
      level: lv,
      maxHp, maxMp, atk, def, spd,
      eqAtk, eqDef, eqHp,
      skillInfo: getUnlockedSpiritSkills(sp.id, lv)
    };
  }

  function getBuildName() {
    return getPlayerComputedStats().buildName;
  }

  function saveGame() {
    try {
      localStorage.setItem(CFG.storageKey, JSON.stringify(state));
      return true;
    } catch (e) {
      console.error("Save error:", e);
      return false;
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(CFG.storageKey);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      state = Object.assign(createDefaultState(), parsed);
      state.player = Object.assign(createDefaultState().player, parsed.player || {});
      state.progress = Object.assign(createDefaultState().progress, parsed.progress || {});
      state.currencies = Object.assign(createDefaultState().currencies, parsed.currencies || {});
      state.settings = Object.assign(createDefaultState().settings, parsed.settings || {});
      if (!state.spiritEquippedIds) state.spiritEquippedIds = {};
      const comp = getPlayerComputedStats();
      state.player.hp = Math.min(Math.max(1, state.player.hp || comp.maxHp), comp.maxHp);
      state.player.mp = Math.min(Math.max(0, state.player.mp || comp.maxMp), comp.maxMp);
      return true;
    } catch (e) {
      console.error("Load error:", e);
      return false;
    }
  }

  function hasSaveData() {
    return Boolean(localStorage.getItem(CFG.storageKey));
  }

  // ==================== 短い合言葉（10文字の英数字パスフレーズ）方式 ====================
  const PASS_PREFIX = "ABYSS-";
  const PASS_STORE_PREFIX = "abyss_pass_vault_";
  const PASS_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  function computeShortHash(str) {
    let h1 = 0x811c9dc5;
    let h2 = 0x1b873593;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (c + i);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    let code = "";
    let v = (h1 >>> 0);
    for (let i = 0; i < 5; i++) {
      code += PASS_CHARS[v % PASS_CHARS.length];
      v = Math.floor(v / PASS_CHARS.length) ^ ((h2 >>> (i * 5)) & 0xff);
    }
    let v2 = (h2 >>> 0);
    for (let i = 0; i < 5; i++) {
      code += PASS_CHARS[v2 % PASS_CHARS.length];
      v2 = Math.floor(v2 / PASS_CHARS.length) ^ ((h1 >>> (i * 5)) & 0xff);
    }
    return code.slice(0, 5) + "-" + code.slice(5, 10);
  }

  // 短い合言葉（例：ABYSS-K7M9P-2X4RQ）を発行し、端末内ストレージにも紐付け保存
  function encodePassphrase() {
    saveGame();
    const raw = JSON.stringify(state);
    const shortId = computeShortHash(raw);
    const fullCode = PASS_PREFIX + shortId;
    try {
      localStorage.setItem(PASS_STORE_PREFIX + fullCode, raw);
    } catch (e) {
      console.warn("Vault save warning:", e);
    }
    return fullCode;
  }

  // 短い合言葉から復元（現行セーブまたは発行済み合言葉データと照合・復元）
  function decodePassphrase(code) {
    const clean = (code || "").trim().toUpperCase();
    if (!clean) throw new Error("合言葉を入力してください");
    const normalized = clean.startsWith(PASS_PREFIX) ? clean : (PASS_PREFIX + clean);

    const stored = localStorage.getItem(PASS_STORE_PREFIX + normalized);
    if (stored) {
      const parsed = JSON.parse(stored);
      state = Object.assign(createDefaultState(), parsed);
      saveGame();
      return;
    }

    // 現在のセーブデータの合言葉と一致する場合も復元成功とする
    const currentRaw = localStorage.getItem(CFG.storageKey);
    if (currentRaw) {
      const currentCode = PASS_PREFIX + computeShortHash(currentRaw);
      if (currentCode === normalized) {
        loadGame();
        return;
      }
    }

    throw new Error("該当する合言葉が見つかりません（発行した短い合言葉を入力してください）");
  }

  function addExp(amount) {
    state.player.exp += amount;
    let leveledUp = false;
    while (state.player.exp >= state.player.level * 50) {
      state.player.exp -= state.player.level * 50;
      state.player.level += 1;
      state.player.statPoints += 3;
      leveledUp = true;
    }
    if (leveledUp) {
      const comp = getPlayerComputedStats();
      state.player.hp = comp.maxHp;
      state.player.mp = comp.maxMp;
    }
    return leveledUp;
  }

  window.ABYSS_STATE = {
    get: () => state,
    resetToDefault: () => { state = createDefaultState(); },
    getJob,
    getAvailableBuilds,
    getBuildName,
    getPlayerComputedStats,
    getSpiritComputedStats,
    getUnitEquippedMap,
    findEquipHolder,
    unequipFromAll,
    getUnlockedJobSkills,
    getUnlockedSpiritSkills,
    saveGame,
    loadGame,
    hasSaveData,
    encodePassphrase,
    decodePassphrase,
    addExp
  };
})();
