/* =========================================================
   abyss -深淵のダンジョン- 状態管理・セーブ・合言葉引継ぎ
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STORAGE = window.ABYSS_STORAGE;

  let state = null;
  let currentSlotId = 1;
  let adminMode = false;
  let hasAnySavedSlot = false;

  function createDefaultState() {
    return {
      created: false,
      player: {
        name: "アビス",
        gender: "male",
        jobId: "blade",
        jobTier: 1, // 1:1次職 / 2:2次職(Lv.30) / 3:3次職(Lv.70)
        buildIndex: 0,
        level: 1,
        exp: 0,
        sp: 0,
        stats: { vit: 0, mnd: 0, str: 0, agi: 0 },
        hp: 125,
        mp: 40,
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
        souls: 10,
        abyssShards: 0
      },
      achievements: {},

      progress: {
        chapter: 1,
        floor: 1,
        maxFloor: 1,
        cleared: false,
        clearedChapters: [],
        reminiscenceCleared: {
          opening: true,
          prologue: false,
          chapters: {},
          ending: false,
          endroll: false
        }
      },
      spiritsOwned: {
        sp_101: { count: 1, lb: 0, obtainedOrder: 1 }
      },
      partySpiritIds: ["sp_101"],
      spiritEquips: {
        sp_101: {
          頭: null,
          鎧: null,
          腕: null,
          腰: null,
          足: null,
          武器: null,
          盾: null
        }
      },
      equips: [],
      consumables: {
        hp_pot_1: 3,
        mp_pot_1: 2,
        rev_pot_1: 1
      },
      keyItems: ["恋人の写真"],
      shopDailyBought: {},
      bestiarySeen: {},
      bestiaryKills: {},
      biomesVisited: { grass: true },

      gachaState: {
        pityCount: 0 // ★4確定天井カウンタ（100連）
      },
      settings: {
        autoBattle: true,
        soundEnabled: true,
        bgmVolume: 0.7,
        seVolume: 0.8,
        envVolume: 0.5,
        quality: "standard",
        showDamage: true,
        screenShake: true,
        autoHealThreshold: 50,
        autoDecomposeRarity: "none",
        autoBossSkillSetIndex: 1,
        speedIndex: 0,
        zoom: 1.0
      }
    };
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== "object") return base;
    const merged = Object.assign({}, base, raw);
    merged.player = Object.assign({}, base.player, raw.player || {});
    merged.player.stats = Object.assign(
      {},
      base.player.stats,
      (raw.player && raw.player.stats) || {}
    );
    merged.player.equipment = Object.assign(
      {},
      base.player.equipment,
      (raw.player && raw.player.equipment) || {}
    );
    merged.currencies = Object.assign(
      {},
      base.currencies,
      raw.currencies || {}
    );
    merged.progress = Object.assign({}, base.progress, raw.progress || {});
    merged.progress.reminiscenceCleared = Object.assign(
      {},
      base.progress.reminiscenceCleared,
      (raw.progress && raw.progress.reminiscenceCleared) || {}
    );
    merged.progress.reminiscenceCleared.chapters = Object.assign(
      {},
      base.progress.reminiscenceCleared.chapters,
      (raw.progress &&
        raw.progress.reminiscenceCleared &&
        raw.progress.reminiscenceCleared.chapters) ||
        {}
    );
    merged.spiritsOwned = Object.assign(
      {},
      base.spiritsOwned,
      raw.spiritsOwned || {}
    );
    merged.partySpiritIds = Array.isArray(raw.partySpiritIds)
      ? raw.partySpiritIds.slice(0, 3)
      : base.partySpiritIds.slice();
    merged.spiritEquips = Object.assign(
      {},
      base.spiritEquips,
      raw.spiritEquips || {}
    );
    merged.spiritStats = Object.assign({}, (raw && raw.spiritStats) || {});
    merged.equips = Array.isArray(raw.equips) ? raw.equips : [];
    merged.consumables = Object.assign(
      {},
      base.consumables,
      raw.consumables || {}
    );
    merged.keyItems =
      Array.isArray(raw.keyItems) && raw.keyItems.length
        ? raw.keyItems
        : ["恋人の写真"];
    merged.shopDailyBought = Object.assign(
      {},
      base.shopDailyBought,
      raw.shopDailyBought || {}
    );
    merged.bestiarySeen = Object.assign(
      {},
      base.bestiarySeen,
      raw.bestiarySeen || {}
    );
    merged.bestiaryKills = Object.assign(
      {},
      base.bestiaryKills,
      raw.bestiaryKills || {}
    );
    merged.biomesVisited = Object.assign(
      {},
      base.biomesVisited,
      raw.biomesVisited || {}
    );

    merged.settings = Object.assign({}, base.settings, raw.settings || {});
    merged.gachaState = Object.assign(
      {},
      base.gachaState,
      raw.gachaState || {}
    );
    merged.player.jobTier = Math.max(
      1,
      Math.min(3, Number(merged.player.jobTier) || 1)
    );
    const maxSpeedIdx = Math.max(
      0,
      ((CFG.dungeonView && CFG.dungeonView.speeds) || [1, 2, 4]).length - 1
    );
    merged.settings.speedIndex = Math.max(
      0,
      Math.min(maxSpeedIdx, Number(merged.settings.speedIndex) || 0)
    );

    // Step 2-B: 最高到達階層・深淵の欠片の自動補完
    if (typeof merged.currencies.abyssShards !== "number") {
      merged.currencies.abyssShards = 0;
    }
    merged.progress.maxFloor = Math.max(
      Number(merged.progress.maxFloor) || 1,
      Number(merged.progress.floor) || 1
    );

    // Step 2-B / v3.0: スキル4枠（技1〜3＝通常、技4＝特殊）＋奥義1枠＆3マイセットの自動補完・正規化
    const getSkillCategoryForNorm = (sk) => {
      if (!sk) return "normal";
      if (
        sk.category === "ult" ||
        sk.category === "special" ||
        sk.category === "normal"
      ) {
        return sk.category;
      }
      const t = String(sk.type || "");
      if (t.includes("極意") || t === "奥義") return "ult";
      if (
        t.includes("奥義") ||
        t.includes("禁呪") ||
        t.includes("神聖") ||
        t === "特殊"
      )
        return "special";
      return "normal";
    };

    const normalizeSkillSetEntry = (entry, job) => {
      const tree = (job && job.skillTree) || [];
      const normals = tree
        .filter((s) => getSkillCategoryForNorm(s) === "normal")
        .map((s) => s.name);
      const specials = tree
        .filter((s) => getSkillCategoryForNorm(s) === "special")
        .map((s) => s.name);
      const ults = tree
        .filter((s) => getSkillCategoryForNorm(s) === "ult")
        .map((s) => s.name);
      const fallbackNormals = normals.length
        ? normals
        : [(job && job.skills && job.skills[0]) || "通常技1"];
      const fallbackSpecial = specials[0] || fallbackNormals[0];
      const fallbackUlt = ults[0] || fallbackSpecial;

      const acts = Array.isArray(entry && entry.activeIds)
        ? entry.activeIds.slice(0, 4)
        : [];
      const n0 =
        acts[0] && normals.includes(acts[0])
          ? acts[0]
          : fallbackNormals[0] || "";
      const n1 =
        acts[1] && normals.includes(acts[1])
          ? acts[1]
          : fallbackNormals[1] || fallbackNormals[0] || "";
      const n2 =
        acts[2] && normals.includes(acts[2])
          ? acts[2]
          : fallbackNormals[2] || fallbackNormals[0] || "";
      const sp =
        acts[3] && specials.includes(acts[3]) ? acts[3] : fallbackSpecial;
      const ul =
        entry && entry.ultimateId && ults.includes(entry.ultimateId)
          ? entry.ultimateId
          : fallbackUlt;

      return {
        name: (entry && entry.name) || "セット",
        activeIds: [n0, n1, n2, sp],
        ultimateId: ul
      };
    };
    const defaultSkillSets = () => {
      const job = getJob(merged.player.jobId);
      return [
        normalizeSkillSetEntry({ name: "雑魚掃討" }, job),
        normalizeSkillSetEntry({ name: "ボス特化" }, job),
        normalizeSkillSetEntry({ name: "耐久・回復" }, job)
      ];
    };
    if (
      !Array.isArray(merged.player.skillSets) ||
      merged.player.skillSets.length < 3
    ) {
      merged.player.skillSets = defaultSkillSets();
    } else {
      const curJob = getJob(merged.player.jobId);
      merged.player.skillSets = merged.player.skillSets
        .slice(0, 3)
        .map((s) => normalizeSkillSetEntry(s, curJob));
    }

    merged.player.activeSkillSetIndex = Math.max(
      0,
      Math.min(2, Number(merged.player.activeSkillSetIndex) || 0)
    );
    if (typeof merged.settings.autoBossSkillSetIndex !== "number") {
      merged.settings.autoBossSkillSetIndex = 1;
    }

    // Step 3: サブ職パッシブ継承枠（最大3枠）・実績の自動補完
    merged.player.subPassives = Array.isArray(
      raw.player && raw.player.subPassives
    )
      ? raw.player.subPassives.filter(Boolean).slice(0, 3)
      : [];
    merged.achievements =
      raw && raw.achievements && typeof raw.achievements === "object"
        ? Object.assign({}, raw.achievements)
        : {};

    return merged;
  }

  function getJob(jobId) {
    return DATA.jobs.find((j) => j.id === jobId) || DATA.jobs[0];
  }

  function getEquipByUid(uid) {
    if (!uid || !state) return null;
    return state.equips.find((e) => e.uid === uid) || null;
  }

  function unequipFromAll(uid) {
    if (!state) return;
    DATA.equipSlots.forEach((slot) => {
      if (state.player.equipment[slot] === uid) {
        state.player.equipment[slot] = null;
      }
      Object.keys(state.spiritEquips).forEach((spId) => {
        if (
          state.spiritEquips[spId] &&
          state.spiritEquips[spId][slot] === uid
        ) {
          state.spiritEquips[spId][slot] = null;
        }
      });
    });
  }

  function getEquippedBonus(eqMap) {
    let atk = 0,
      def = 0,
      hp = 0;
    if (!eqMap) return { atk, def, hp };
    DATA.equipSlots.forEach((slot) => {
      const uid = eqMap[slot];
      const item = getEquipByUid(uid);
      if (!item) return;
      const rObj =
        DATA.rarities.find((r) => r.key === item.rarity) || DATA.rarities[0];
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
    const tier = Math.max(1, Math.min(3, Number(p.jobTier) || 1));
    const tierMult = tier === 3 ? 1.35 : tier === 2 ? 1.15 : 1.0;
    const tiersMap =
      (DATA.jobTiers && DATA.jobTiers[job.id]) || job.tiers || null;
    const tierInfo =
      tiersMap && tiersMap[tier]
        ? tiersMap[tier]
        : { name: job.name, reqLv: 1 };

    const lvScale = (1 + (p.level - 1) * 0.09) * tierMult;
    const eqBonus = getEquippedBonus(p.equipment);
    const maxHp = Math.round(
      job.baseHp * lvScale + p.stats.vit * 14 + eqBonus.hp
    );
    const maxMp = Math.round(
      (job.baseMp + (p.level - 1) * 4) * tierMult + p.stats.mnd * 8
    );
    const atk = Math.round(
      job.baseAtk * lvScale + p.stats.str * 4 + eqBonus.atk
    );
    const def = Math.round(
      job.baseDef * lvScale + p.stats.vit * 3 + eqBonus.def
    );
    const spd = Number((job.spd + p.stats.agi * 0.015).toFixed(2));
    const builds = DATA.buildsByRole[job.role] || ["基本ビルド"];
    const buildName = builds[p.buildIndex % builds.length] || builds[0];
    return {
      job,
      jobTier: tier,
      jobDisplayName: tierInfo.name || job.name,
      maxHp,
      maxMp,
      atk,
      def,
      spd,
      buildName,
      builds
    };
  }

  function getSpiritComputedStats(spId) {
    const spirit = DATA.spirits.find((s) => s.id === spId) || DATA.spirits[0];
    const own = state.spiritsOwned[spId] || {
      count: 1,
      lb: 0,
      obtainedOrder: 999
    };
    const job = getJob(spirit.jobId);
    const eqBonus = getEquippedBonus(state.spiritEquips[spId]);
    const spStats = (state.spiritStats && state.spiritStats[spId]) || {
      vit: 0,
      mnd: 0,
      str: 0,
      agi: 0
    };
    const level = Math.max(1, state.player.level);
    const mult =
      (1 + spirit.star * 0.18) *
      (1 + (own.lb || 0) * 0.08) *
      (1 + (level - 1) * 0.08);
    const maxHp = Math.round(
      job.baseHp * mult + (spStats.vit || 0) * 14 + eqBonus.hp
    );
    const maxMp = Math.round(
      job.baseMp + spirit.star * 12 + level * 3 + (spStats.mnd || 0) * 8
    );
    const atk = Math.round(
      job.baseAtk * mult + (spStats.str || 0) * 4 + eqBonus.atk
    );
    const def = Math.round(
      job.baseDef * mult + (spStats.vit || 0) * 3 + eqBonus.def
    );
    const spd = Number((job.spd + (spStats.agi || 0) * 0.015).toFixed(2));
    return { spirit, own, job, level, maxHp, maxMp, atk, def, spd };
  }

  function addExp(amount) {
    const p = state.player;
    p.exp += amount;
    let leveledUp = false;
    while (p.exp >= getReqExp(p.level)) {
      p.exp -= getReqExp(p.level);
      p.level += 1;
      p.sp += 3;
      const comp = getPlayerComputedStats();
      p.hp = comp.maxHp;
      p.mp = comp.maxMp;
      leveledUp = true;
    }
    return leveledUp;
  }

  function getReqExp(lv) {
    return Math.round(75 + lv * 32 + Math.pow(lv, 1.45) * 6);
  }

  function saveGame() {
    try {
      if (!adminMode) {
        localStorage.setItem(CFG.storageKey, JSON.stringify(state));
      }
      if (state && state.created) hasAnySavedSlot = true;
      if (STORAGE && typeof STORAGE.saveSlot === "function") {
        STORAGE.saveSlot(currentSlotId, state, adminMode).catch((err) => {
          console.error("IndexedDB save error:", err);
        });
        if (!adminMode) {
          STORAGE.saveSetting("last_slot_id", currentSlotId).catch(() => {});
        }
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(CFG.storageKey);
      if (!raw) return state;
      state = normalizeState(JSON.parse(raw));
      return state;
    } catch (e) {
      return state;
    }
  }

  async function initStorage() {
    if (!STORAGE) return state;
    try {
      await STORAGE.openDb();
      const savedSlot = await STORAGE.loadSetting("last_slot_id");
      if (savedSlot >= 1 && savedSlot <= 3) currentSlotId = savedSlot;

      const slots = await STORAGE.listSlots(false);
      const createdSlots = slots.filter(
        (s) => s.record && s.record.payload && s.record.payload.created
      );

      if (createdSlots.length > 0) {
        hasAnySavedSlot = true;
        const target =
          slots.find((s) => s.slotId === currentSlotId && s.record) ||
          createdSlots[0];
        currentSlotId = target.slotId;
        state = normalizeState(target.record.payload);
      } else {
        // 旧 localStorage にデータがあればスロット1へ自動移行
        const raw = localStorage.getItem(CFG.storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.created) {
            state = normalizeState(parsed);
            currentSlotId = 1;
            hasAnySavedSlot = true;
            await STORAGE.saveSlot(1, state, false);
            await STORAGE.saveSetting("last_slot_id", 1);
          }
        }
      }
    } catch (e) {
      console.error("initStorage error:", e);
    }
    return state;
  }

  async function switchSlot(slotId) {
    const id = Math.max(1, Math.min(3, Number(slotId) || 1));
    currentSlotId = id;
    if (STORAGE) {
      const rec = await STORAGE.loadSlot(id, adminMode);
      state =
        rec && rec.payload ? normalizeState(rec.payload) : createDefaultState();
      if (!adminMode) {
        await STORAGE.saveSetting("last_slot_id", id);
      }
    }
    return state;
  }

  async function getSlotSummaries() {
    if (!STORAGE) return [];
    const list = await STORAGE.listSlots(adminMode);
    return list.map(({ slotId, record }) => {
      const p = record && record.payload;
      return {
        slotId,
        exists: Boolean(p && p.created),
        updatedAt: record ? record.updated_at : null,
        name: p && p.player ? p.player.name : "空きスロット",
        level: p && p.player ? p.player.level : 0,
        chapter: p && p.progress ? p.progress.chapter : 1,
        floor: p && p.progress ? p.progress.floor : 1
      };
    });
  }

  async function getCurrentBackupInfo() {
    if (!STORAGE || adminMode) return null;
    return STORAGE.getBackup(currentSlotId);
  }

  async function rollbackCurrentSlot() {
    if (!STORAGE || adminMode) {
      return { ok: false, msg: "通常プレイ中のみ巻き戻しできます。" };
    }
    const res = await STORAGE.rollbackSlot(currentSlotId);
    if (!res.ok) return res;
    state = normalizeState(res.record.payload);
    localStorage.setItem(CFG.storageKey, JSON.stringify(state));
    return {
      ok: true,
      msg: `スロット${currentSlotId}を1つ前のセーブへ戻しました。`
    };
  }

  async function setAdminMode(flag) {
    if (CFG.isProd) {
      adminMode = false;
      return false;
    }
    adminMode = Boolean(flag);
    await switchSlot(currentSlotId);
    return adminMode;
  }

  function hasSaveData() {
    if (hasAnySavedSlot) return true;
    try {
      const raw = localStorage.getItem(CFG.storageKey);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.created);
    } catch (e) {
      return false;
    }
  }

  function resetAllData() {
    state = createDefaultState();
    saveGame();
    return state;
  }

  function generateTransferCode() {
    const p = state.player;
    const jobCode = (p.jobId || "BLD").slice(0, 3).toUpperCase();
    const lvPart = String(p.level || 1).padStart(2, "0");
    const chPart = String(state.progress.chapter || 1).padStart(2, "0");
    const chk =
      ((p.level * 7 + state.progress.chapter * 13 + state.currencies.gold) %
        89) +
      10;
    return `ABYSS-${jobCode}${lvPart}${chPart}-${chk}X9A`;
  }

  function applyTransferCode(codeInput) {
    const clean = String(codeInput || "")
      .trim()
      .toUpperCase();
    if (!/^ABYSS-[A-Z0-9]{5}-[A-Z0-9]{5}$/.test(clean)) {
      return {
        ok: false,
        msg: "合言葉形式（ABYSS-XXXXX-XXXXX）が正しくありません"
      };
    }
    const jobSeg = clean.slice(6, 9);
    const lvSeg = parseInt(clean.slice(9, 11), 10) || 1;
    const chSeg = parseInt(clean.slice(11, 13), 10) || 1;
    const matchedJob = DATA.jobs.find(
      (j) => j.id.slice(0, 3).toUpperCase() === jobSeg
    );
    if (matchedJob) state.player.jobId = matchedJob.id;
    state.player.level = Math.max(1, lvSeg);
    state.progress.chapter = Math.min(CFG.maxChapter, Math.max(1, chSeg));
    state.created = true;
    const comp = getPlayerComputedStats();
    state.player.hp = comp.maxHp;
    state.player.mp = comp.maxMp;
    saveGame();
    return {
      ok: true,
      msg: `合言葉からデータを連携しました（Lv.${state.player.level} / 第${state.progress.chapter}章）`
    };
  }

  state = loadGame() || createDefaultState();

  window.ABYSS_STATE = {
    get: () => state,
    getJob,
    getEquipByUid,
    unequipFromAll,
    getPlayerComputedStats,
    canUnlockJobTier: (tier) => {
      const dbg = window.__ABYSS_DEBUG__ || {};
      if (dbg.unlockAllJobTiers) return true;
      const lv = (state && state.player && state.player.level) || 1;
      if (tier >= 3) return lv >= 70;
      if (tier === 2) return lv >= 30;
      return true;
    },

    getSpiritComputedStats,
    getActiveSkillSet: () => {
      if (!state || !state.player || !Array.isArray(state.player.skillSets)) {
        return null;
      }
      const idx = Math.max(
        0,
        Math.min(2, Number(state.player.activeSkillSetIndex) || 0)
      );
      return state.player.skillSets[idx] || state.player.skillSets[0] || null;
    },
    setActiveSkillSet: (index) => {
      if (!state || !state.player) return 0;
      const idx = Math.max(0, Math.min(2, Number(index) || 0));
      state.player.activeSkillSetIndex = idx;
      return idx;
    },
    addExp,
    getReqExp,
    saveGame,
    loadGame,
    initStorage,
    getCurrentSlotId: () => currentSlotId,
    switchSlot,
    getSlotSummaries,
    getCurrentBackupInfo,
    rollbackCurrentSlot,
    isAdminMode: () => adminMode,
    setAdminMode,
    getDebugFlags: () => {
      if (!window.__ABYSS_DEBUG__) {
        window.__ABYSS_DEBUG__ = {
          invincible: false,
          onePunch: false,
          forceRoomType: "random",
          forceBiomeId: "random",
          forgeMode: "normal"
        };
      }
      return window.__ABYSS_DEBUG__;
    },

    hasSaveData,
    resetAllData,
    generateTransferCode,
    applyTransferCode,
    isProtectedEquip: (item) => {
      if (!item) return false;
      return Boolean(item.is_locked || item.setId);
    },
    getSubPassives: () => {
      if (!state || !state.player || !Array.isArray(state.player.subPassives)) {
        return [];
      }
      return state.player.subPassives.slice(0, 3);
    },
    setSubPassives: (list) => {
      if (!state || !state.player) return [];
      const arr = Array.isArray(list) ? list.filter(Boolean).slice(0, 3) : [];
      state.player.subPassives = arr;
      return arr;
    },
    importCloudState: (rawPayload) => {
      if (!rawPayload || typeof rawPayload !== "object") return false;
      state = normalizeState(rawPayload);
      state.created = true;
      saveGame();
      return true;
    }
  };
})();
