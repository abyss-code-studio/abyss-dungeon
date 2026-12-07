/* =========================================================
   abyss -深淵のダンジョン- セーブデータ・ステータス・合言葉引継ぎ管理
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;

  function createDefaultState() {
    return {
      created: false,
      player: {
        name: "アビス",
        gender: "male",
        jobId: "blade",
        buildIndex: 0,
        level: 1,
        exp: 0,
        sp: 0,
        hp: 125,
        mp: 40,
        stats: { vit: 0, mnd: 0, str: 0, agi: 0 },
        equipment: {
          頭: null,
          鎧: null,
          腕: null,
          腰: null,
          足: null,
          武器: null,
          盾: null
        }
      },
      currencies: {
        gold: 500,
        stones: 10,
        souls: 10
      },
      progress: {
        chapter: 1,
        floor: 1,
        cleared: false,
        clearedChapters: [],
        reminiscenceCleared: {
          prologue: false,
          chapters: {},
          ending: false,
          endroll: false
        }
      },
      settings: {
        autoBattle: true,
        speedIndex: 0,
        zoom: 1.0,
        soundEnabled: true
      },
      spiritsOwned: {
        sp_101: { count: 1, lb: 0, obtainedOrder: 1 }
      },
      partySpiritIds: ["sp_101"],
      spiritEquips: {},
      equips: [],
      consumables: {
        hp_pot_1: 5,
        mp_pot_1: 3,
        rev_pot_1: 1
      },
      keyItems: ["恋人の写真"],
      bestiarySeen: {},
      dailyShop: {
        dateKey: "",
        purchased: {}
      }
    };
  }

  let state = createDefaultState();

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function ensureDailyShop() {
    const today = getTodayKey();
    if (!state.dailyShop) state.dailyShop = { dateKey: today, purchased: {} };
    if (state.dailyShop.dateKey !== today) {
      state.dailyShop.dateKey = today;
      state.dailyShop.purchased = {};
    }
  }

  function hasSaveData() {
    try {
      return Boolean(localStorage.getItem(CFG.storageKey));
    } catch (_) {
      return false;
    }
  }

  function saveGame() {
    try {
      ensureDailyShop();
      localStorage.setItem(CFG.storageKey, JSON.stringify(state));
      return true;
    } catch (_) {
      return false;
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(CFG.storageKey);
      if (!raw) {
        state = createDefaultState();
        ensureDailyShop();
        return false;
      }
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      state = {
        ...def,
        ...parsed,
        player: {
          ...def.player,
          ...(parsed.player || {}),
          stats: { ...def.player.stats, ...((parsed.player && parsed.player.stats) || {}) },
          equipment: { ...def.player.equipment, ...((parsed.player && parsed.player.equipment) || {}) }
        },
        currencies: { ...def.currencies, ...(parsed.currencies || {}) },
        progress: {
          ...def.progress,
          ...(parsed.progress || {}),
          reminiscenceCleared: {
            ...def.progress.reminiscenceCleared,
            ...((parsed.progress && parsed.progress.reminiscenceCleared) || {})
          }
        },
        settings: { ...def.settings, ...(parsed.settings || {}) },
        consumables: { ...def.consumables, ...(parsed.consumables || {}) },
        spiritEquips: { ...(parsed.spiritEquips || {}) },
        bestiarySeen: { ...(parsed.bestiarySeen || {}) }
      };
      ensureDailyShop();
      return true;
    } catch (_) {
      state = createDefaultState();
      ensureDailyShop();
      return false;
    }
  }

  function resetAllData() {
    try {
      localStorage.removeItem(CFG.storageKey);
    } catch (_) {}
    state = createDefaultState();
    ensureDailyShop();
    saveGame();
  }

  function createNewCharacter(name, gender, jobId) {
    const fresh = createDefaultState();
    fresh.created = true;
    fresh.player.name = (name || "アビス").trim().slice(0, 12) || "アビス";
    fresh.player.gender = gender === "female" ? "female" : "male";
    fresh.player.jobId = DATA.jobs.some(j => j.id === jobId) ? jobId : "blade";
    fresh.player.buildIndex = 0;
    fresh.player.level = 1;
    fresh.player.exp = 0;
    fresh.player.sp = 0;
    fresh.progress.chapter = 1;
    fresh.progress.floor = 1;
    fresh.progress.cleared = false;
    fresh.progress.clearedChapters = [];
    fresh.progress.reminiscenceCleared.prologue = true;
    fresh.keyItems = ["恋人の写真"];

    const job = getJob(fresh.player.jobId);
    fresh.player.hp = job.baseHp;
    fresh.player.mp = job.baseMp;

    state = fresh;
    ensureDailyShop();
    saveGame();
    return state;
  }

  function getJob(jobId) {
    return DATA.jobs.find(j => j.id === jobId) || DATA.jobs[0];
  }

  function getEquipByUid(uid) {
    if (!uid) return null;
    return state.equips.find(e => e.uid === uid) || null;
  }

  function unequipFromAll(uid) {
    Object.keys(state.player.equipment).forEach(slot => {
      if (state.player.equipment[slot] === uid) state.player.equipment[slot] = null;
    });
    Object.keys(state.spiritEquips).forEach(spId => {
      const map = state.spiritEquips[spId];
      if (!map) return;
      Object.keys(map).forEach(slot => {
        if (map[slot] === uid) map[slot] = null;
      });
    });
  }

  function calcEquipmentBonus(eqMap) {
    let atk = 0, def = 0, hp = 0;
    if (!eqMap) return { atk, def, hp };
    Object.values(eqMap).forEach(uid => {
      const item = getEquipByUid(uid);
      if (!item) return;
      const rObj = DATA.rarities.find(r => r.key === item.rarity) || DATA.rarities[0];
      const enhMult = 1 + (item.enhance || 0) * 0.14;
      atk += Math.round((item.atk || 0) * rObj.mult * enhMult);
      def += Math.round((item.def || 0) * rObj.mult * enhMult);
      hp += Math.round((item.hp || 0) * rObj.mult * enhMult);
    });
    return { atk, def, hp };
  }

  function getPlayerComputedStats() {
    const p = state.player;
    const job = getJob(p.jobId);
    const builds = DATA.buildsByRole[job.role] || ["標準ビルド"];
    const buildName = builds[p.buildIndex % builds.length] || builds[0];
    const eqB = calcEquipmentBonus(p.equipment);

    const lvScale = 1 + (p.level - 1) * 0.08;
    const maxHp = Math.round((job.baseHp + p.stats.vit * 14 + eqB.hp) * lvScale);
    const maxMp = Math.round((job.baseMp + p.stats.mnd * 6) * (1 + (p.level - 1) * 0.04));
    const atk = Math.round((job.baseAtk + p.stats.str * 3 + eqB.atk) * lvScale);
    const def = Math.round((job.baseDef + p.stats.vit * 2 + eqB.def) * lvScale);
    const spd = Number((job.spd + p.stats.agi * 0.015).toFixed(2));

    return { job, builds, buildName, maxHp, maxMp, atk, def, spd };
  }

  function getSpiritComputedStats(spiritId) {
    const spirit = DATA.spirits.find(s => s.id === spiritId) || DATA.spirits[0];
    const own = state.spiritsOwned[spirit.id] || { count: 1, lb: 0, obtainedOrder: 999 };
    const job = getJob(spirit.jobId);
    const level = Math.min(100, (state.player.level || 1) + (own.lb || 0) * 2);
    const lbMult = 1 + (own.lb || 0) * 0.12 + (spirit.star - 1) * 0.22;
    const eqB = calcEquipmentBonus(state.spiritEquips[spirit.id]);

    const maxHp = Math.round((job.baseHp * 0.85 + level * 9 + eqB.hp) * lbMult);
    const maxMp = Math.round((job.baseMp * 0.8 + level * 3) * lbMult);
    const atk = Math.round((job.baseAtk * 0.85 + level * 2.4 + eqB.atk) * lbMult);
    const def = Math.round((job.baseDef * 0.8 + level * 1.5 + eqB.def) * lbMult);
    const spd = job.spd;

    return { spirit, own, job, level, maxHp, maxMp, atk, def, spd };
  }

  function getReqExp(lv) {
    return Math.round(70 + (lv - 1) * 34 + Math.pow(lv - 1, 1.35) * 6);
  }

  function addExp(amount) {
    const p = state.player;
    p.exp += amount;
    let leveledUp = false;
    while (p.level < 100 && p.exp >= getReqExp(p.level)) {
      p.exp -= getReqExp(p.level);
      p.level += 1;
      p.sp += 3;
      leveledUp = true;
    }
    if (leveledUp) {
      const comp = getPlayerComputedStats();
      p.hp = comp.maxHp;
      p.mp = comp.maxMp;
    }
    return leveledUp;
  }

  // 短い合言葉（ABYSS-XXXXX-XXXXX）の生成と復元
  function encodeBase32(bytes) {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let bits = 0;
    let value = 0;
    let out = "";
    for (let i = 0; i < bytes.length; i++) {
      value = (value << 8) | bytes[i];
      bits += 8;
      while (bits >= 5) {
        out += alphabet[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) {
      out += alphabet[(value << (5 - bits)) & 31];
    }
    return out;
  }

  function decodeBase32(str) {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const map = {};
    for (let i = 0; i < alphabet.length; i++) map[alphabet[i]] = i;
    let bits = 0;
    let value = 0;
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (!(ch in map)) return null;
      value = (value << 5) | map[ch];
      bits += 5;
      if (bits >= 8) {
        out.push((value >>> (bits - 8)) & 255);
        bits -= 8;
      }
    }
    return new Uint8Array(out);
  }

  function generateTransferCode() {
    const p = state.player;
    const jobIdx = Math.max(0, DATA.jobs.findIndex(j => j.id === p.jobId));
    const gBit = p.gender === "female" ? 1 : 0;
    const chVal = Math.max(1, Math.min(15, state.progress.chapter || 1));
    const flVal = Math.max(1, Math.min(255, state.progress.floor || 1));
    const lvVal = Math.max(1, Math.min(100, p.level || 1));
    const goldPack = Math.min(65535, Math.floor((state.currencies.gold || 0) / 10));
    const stonePack = Math.min(255, state.currencies.stones || 0);
    const soulPack = Math.min(255, state.currencies.souls || 0);

    const buf = new Uint8Array(7);
    buf[0] = ((jobIdx & 15) << 4) | ((gBit & 1) << 3) | (state.progress.cleared ? 4 : 0) | ((chVal >> 2) & 3);
    buf[1] = ((chVal & 3) << 6) | (lvVal & 63);
    buf[2] = flVal;
    buf[3] = (goldPack >>> 8) & 255;
    buf[4] = goldPack & 255;
    buf[5] = stonePack;
    buf[6] = soulPack;

    const core = encodeBase32(buf).slice(0, 10).padEnd(10, "A");
    return `ABYSS-${core.slice(0, 5)}-${core.slice(5, 10)}`;
  }

  function applyTransferCode(rawCode) {
    const cleaned = String(rawCode || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!cleaned.startsWith("ABYSS") || cleaned.length < 15) {
      return { ok: false, msg: "合言葉の形式が正しくありません（例：ABYSS-XXXXX-XXXXX）" };
    }
    const core = cleaned.slice(5, 15);
    const bytes = decodeBase32(core);
    if (!bytes || bytes.length < 7) {
      return { ok: false, msg: "合言葉の復元に失敗しました" };
    }

    const jobIdx = (bytes[0] >>> 4) & 15;
    const gender = ((bytes[0] >>> 3) & 1) === 1 ? "female" : "male";
    const cleared = ((bytes[0] >>> 2) & 1) === 1;
    const chHigh = bytes[0] & 3;
    const chVal = Math.max(1, Math.min(10, (chHigh << 2) | ((bytes[1] >>> 6) & 3)));
    const lvVal = Math.max(1, Math.min(100, bytes[1] & 63 || 1));
    const flVal = Math.max(1, bytes[2] || 1);
    const goldVal = ((bytes[3] << 8) | bytes[4]) * 10;
    const stoneVal = bytes[5];
    const soulVal = bytes[6];

    const job = DATA.jobs[jobIdx] || DATA.jobs[0];
    state.created = true;
    state.player.gender = gender;
    state.player.jobId = job.id;
    state.player.level = lvVal;
    state.progress.chapter = chVal;
    state.progress.floor = flVal;
    state.progress.cleared = cleared;
    state.currencies.gold = goldVal;
    state.currencies.stones = stoneVal;
    state.currencies.souls = soulVal;

    const comp = getPlayerComputedStats();
    state.player.hp = comp.maxHp;
    state.player.mp = comp.maxMp;
    saveGame();
    return { ok: true, msg: `合言葉からデータを反映しました（${job.name} Lv.${lvVal} / 第${chVal}章 B${flVal}F）` };
  }

  window.ABYSS_STATE = {
    get: () => state,
    hasSaveData,
    saveGame,
    loadGame,
    resetAllData,
    createNewCharacter,
    getJob,
    getEquipByUid,
    unequipFromAll,
    getPlayerComputedStats,
    getSpiritComputedStats,
    getReqExp,
    addExp,
    generateTransferCode,
    applyTransferCode
  };
})();
