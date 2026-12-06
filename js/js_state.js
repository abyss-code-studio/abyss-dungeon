/* =========================================================
   abyss -深淵のダンジョン- 状態管理・セーブ・計算ロジック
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
        { uid: "eq_init_1", name: "見習いの刃", slot: "武器", rarity: "common", enhance: 0, atk: 6, def: 1, hp: 10, jobId: "blade" },
        { uid: "eq_init_2", name: "旅人の軽鎧", slot: "鎧", rarity: "common", enhance: 0, atk: 0, def: 5, hp: 25, jobId: null }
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

    const maxHp = Math.round((job.baseHp + (lv - 1) * 14 + st.vit * 18 + eqHp) * (1 + Math.min(lv, 200) * 0.003));
    const maxMp = Math.round(job.baseMp + (lv - 1) * 4 + st.mnd * 10);
    const atk = Math.round((job.baseAtk + (lv - 1) * 4 + st.str * 6 + eqAtk));
    const def = Math.round((job.baseDef + (lv - 1) * 2 + st.vit * 3 + st.str * 1 + eqDef));
    const spd = Number((job.spd + st.agi * 0.03).toFixed(2));

    return { maxHp, maxMp, atk, def, spd, job };
  }

  function getBuildName() {
    const job = getJob(state.player.jobId);
    const list = DATA.buildsByRole[job.role] || ["基本ビルド"];
    return list[state.player.buildIndex % list.length];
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

  function exportJsonText() {
    return JSON.stringify(state, null, 2);
  }

  function importJsonText(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || !parsed.player || !parsed.progress) {
      throw new Error("無効なセーブデータ形式です");
    }
    state = Object.assign(createDefaultState(), parsed);
    saveGame();
  }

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
    importJsonText(json);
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

  function rollGachaOnce() {
    const roll = Math.random() * 100;
    let star = 1;
    if (roll < CFG.gacha.rates[3]) star = 3;
    else if (roll < CFG.gacha.rates[3] + CFG.gacha.rates[2]) star = 2;

    const pool = DATA.spirits.filter(s => s.star === star);
    const picked = pool[Math.floor(Math.random() * pool.length)];

    if (!state.spiritsOwned[picked.id]) {
      state.spiritsOwned[picked.id] = { count: 1, lb: 0 };
      if (state.partySpiritIds.length < 3) {
        state.partySpiritIds.push(picked.id);
      }
      return { spirit: picked, isNew: true, lb: 0 };
    } else {
      const entry = state.spiritsOwned[picked.id];
      entry.count += 1;
      if (entry.lb < CFG.gacha.maxLimitBreak) {
        entry.lb += 1;
      }
      return { spirit: picked, isNew: false, lb: entry.lb };
    }
  }

  function enhanceEquip(uid) {
    const item = state.equips.find(e => e.uid === uid);
    if (!item) return { ok: false, msg: "装備が見つかりません" };
    if (item.enhance >= CFG.forge.maxEnhance) return { ok: false, msg: "すでに最大強化(+10)です" };

    const nextLv = item.enhance + 1;
    const rule = CFG.forge.levels[nextLv];
    if (state.currencies.stones < rule.stones || state.currencies.gold < rule.gold) {
      return { ok: false, msg: "錬成石またはゴールドが不足しています" };
    }

    state.currencies.stones -= rule.stones;
    state.currencies.gold -= rule.gold;

    const r = Math.random() * 100;
    if (r < rule.success) {
      item.enhance = nextLv;
      return { ok: true, status: "success", enhance: item.enhance, aura: rule.aura, msg: `強化成功！+${item.enhance} へ到達` };
    } else if (r < rule.success + rule.demote && item.enhance > 0) {
      item.enhance = Math.max(0, item.enhance - 1);
      return { ok: true, status: "demote", enhance: item.enhance, aura: 0, msg: `強化失敗… 力が揺らぎ +${item.enhance} に降格` };
    } else {
      return { ok: true, status: "fail", enhance: item.enhance, aura: 0, msg: `強化失敗… 変化なし（+${item.enhance}）` };
    }
  }

  function decomposeEquip(uid) {
    const idx = state.equips.findIndex(e => e.uid === uid);
    if (idx === -1) return null;
    const item = state.equips[idx];
    Object.keys(state.equippedIds).forEach(slot => {
      if (state.equippedIds[slot] === uid) state.equippedIds[slot] = null;
    });
    const rObj = DATA.rarities.find(r => r.key === item.rarity) || DATA.rarities[0];
    const gainedStones = Math.max(1, Math.round((2 + item.enhance * 2) * rObj.mult));
    const gainedGold = Math.max(20, Math.round((40 + item.enhance * 50) * rObj.mult));
    state.equips.splice(idx, 1);
    state.currencies.stones += gainedStones;
    state.currencies.gold += gainedGold;
    return { gainedStones, gainedGold, name: item.name };
  }

  window.ABYSS_STATE = {
    get: () => state,
    resetToDefault: () => { state = createDefaultState(); },
    getJob,
    getBuildName,
    getPlayerComputedStats,
    saveGame,
    loadGame,
    hasSaveData,
    exportJsonText,
    importJsonText,
    encodePassphrase,
    decodePassphrase,
    addExp,
    rollGachaOnce,
    enhanceEquip,
    decomposeEquip
  };
})();
