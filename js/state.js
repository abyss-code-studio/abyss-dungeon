/* =========================================================
   abyss -深淵のダンジョン- 状態管理・合言葉セーブ・計算ロジック
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;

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
      equippedIds: {
        "頭": null, "鎧": "eq_init_2", "腕": null, "腰": null, "足": null, "武器": "eq_init_1", "盾": null
      },
      spiritsOwned: {}, // { [spiritId]: { count: 1, lb: 0 } }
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

  function getPlayerComputedStats() {
    const job = getJob(state.player.jobId);
    const lv = state.player.level;
    const st = state.player.allocStats;

    let eqAtk = 0, eqDef = 0, eqHp = 0;
    Object.values(state.equippedIds).forEach(uid => {
      if (!uid) return;
      const item = state.equips.find(e => e.uid === uid);
      if (!item) return;
      const rObj = DATA.rarities.find(r => r.key === item.rarity) || DATA.rarities[0];
      const enhMult = 1 + item.enhance * 0.14;
      eqAtk += Math.round(item.atk * rObj.mult * enhMult);
      eqDef += Math.round(item.def * rObj.mult * enhMult);
      eqHp += Math.round(item.hp * rObj.mult * enhMult);
    });

    const builds = getAvailableBuilds(job, lv);
    const activeBuild = builds[state.player.buildIndex % builds.length] || builds[0];
    const buildAtkMult = activeBuild?.index === 0 ? 1.06 : (activeBuild?.index === 1 ? 1.12 : 1.18);

    // 高レベル帯のインフレ抑制スケーリング
    const lvFactor = 1 + Math.min(lv, 150) * 0.0025 + Math.max(0, lv - 150) * 0.0008;
    const maxHp = Math.round((job.baseHp + (lv - 1) * 14 + st.vit * 18 + eqHp) * lvFactor);
    const maxMp = Math.round(job.baseMp + (lv - 1) * 4 + st.mnd * 10);
    const atk = Math.round((job.baseAtk + (lv - 1) * 4 + st.str * 6 + eqAtk) * buildAtkMult);
    const def = Math.round((job.baseDef + (lv - 1) * 2 + st.vit * 3 + st.str * 1 + eqDef));
    const spd = Number((job.spd + st.agi * 0.03).toFixed(2));

    return { maxHp, maxMp, atk, def, spd, job, buildName: activeBuild ? activeBuild.name : "基本ビルド" };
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

  // 合言葉（コード）によるセーブデータ連携
  function encodePassphrase() {
    const json = JSON.stringify(state);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return "ABYSS-" + btoa(bin);
  }

  function decodePassphrase(code) {
    const clean = (code || "").trim().replace(/^ABYSS-/, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || !parsed.player || !parsed.progress) {
      throw new Error("無効な合言葉データです");
    }
    state = Object.assign(createDefaultState(), parsed);
    saveGame();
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
    saveGame,
    loadGame,
    hasSaveData,
    encodePassphrase,
    decodePassphrase,
    addExp
  };
})();
