/* =========================================================
   abyss -深淵のダンジョン- 状態管理・PT装備連動・鍛冶ロジック
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;

  function createEmptySlots() {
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
        { uid: "eq_init_1", name: "見習いの刃", slot: "武器", rarity: "common", enhance: 0, atk: 7, def: 1, hp: 10, jobId: "blade" },
        { uid: "eq_init_2", name: "旅人の軽鎧", slot: "鎧", rarity: "common", enhance: 0, atk: 0, def: 6, hp: 25, jobId: null },
        { uid: "eq_init_3", name: "古びた護符", slot: "腕", rarity: "uncommon", enhance: 0, atk: 4, def: 3, hp: 18, jobId: null }
      ],
      // ownerKey: "player" または spiritId ("sp_301" など) -> { [slot]: equipUid }
      memberEquippedIds: {
        player: { ...createEmptySlots(), "鎧": "eq_init_2", "武器": "eq_init_1" }
      },
      spiritsOwned: {},
      partySpiritIds: [],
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

  function ensureMemberSlots(ownerKey) {
    if (!state.memberEquippedIds || typeof state.memberEquippedIds !== "object") {
      state.memberEquippedIds = { player: createEmptySlots() };
    }
    if (!state.memberEquippedIds[ownerKey]) {
      state.memberEquippedIds[ownerKey] = createEmptySlots();
    }
    return state.memberEquippedIds[ownerKey];
  }

  function getEquipBonusesForOwner(ownerKey) {
    const slots = ensureMemberSlots(ownerKey);
    let eqAtk = 0, eqDef = 0, eqHp = 0;
    const equippedItems = [];

    Object.values(slots).forEach(uid => {
      if (!uid) return;
      const item = state.equips.find(e => e.uid === uid);
      if (!item) return;
      const rObj = DATA.rarities.find(r => r.key === item.rarity) || DATA.rarities[0];
      const enhMult = 1 + (item.enhance || 0) * 0.15;
      const atk = Math.round(item.atk * rObj.mult * enhMult);
      const def = Math.round(item.def * rObj.mult * enhMult);
      const hp = Math.round(item.hp * rObj.mult * enhMult);
      eqAtk += atk;
      eqDef += def;
      eqHp += hp;
      equippedItems.push({ item, atk, def, hp });
    });

    return { eqAtk, eqDef, eqHp, equippedItems };
  }

  function findEquipOwner(uid) {
    if (!state.memberEquippedIds) return null;
    for (const [ownerKey, slots] of Object.entries(state.memberEquippedIds)) {
      for (const [slot, eqUid] of Object.entries(slots || {})) {
        if (eqUid === uid) return { ownerKey, slot };
      }
    }
    return null;
  }

  function getOwnerLabel(ownerKey) {
    if (!ownerKey || ownerKey === "player") return state.player.name || "主人公";
    const sp = DATA.spirits.find(s => s.id === ownerKey);
    return sp ? sp.name : ownerKey;
  }

  function equipItemToOwner(uid, ownerKey) {
    const item = state.equips.find(e => e.uid === uid);
    if (!item) return { ok: false, msg: "装備が見つかりません" };

    // 他のメンバーに装備中なら外して付け替える（重複装備防止）
    const prev = findEquipOwner(uid);
    if (prev && state.memberEquippedIds[prev.ownerKey]) {
      state.memberEquippedIds[prev.ownerKey][prev.slot] = null;
    }

    const targetSlots = ensureMemberSlots(ownerKey || "player");
    targetSlots[item.slot] = uid;
    return { ok: true, msg: `${getOwnerLabel(ownerKey)}に「${item.name}」を装備しました` };
  }

  function unequipSlotFromOwner(ownerKey, slot) {
    const targetSlots = ensureMemberSlots(ownerKey || "player");
    targetSlots[slot] = null;
  }

  function getPlayerComputedStats() {
    const job = getJob(state.player.jobId);
    const lv = state.player.level;
    const st = state.player.allocStats;
    const eq = getEquipBonusesForOwner("player");

    const maxHp = Math.round((job.baseHp + (lv - 1) * 14 + st.vit * 18 + eq.eqHp) * (1 + Math.min(lv, 200) * 0.003));
    const maxMp = Math.round(job.baseMp + (lv - 1) * 4 + st.mnd * 10);
    const atk = Math.round(job.baseAtk + (lv - 1) * 4 + st.str * 6 + eq.eqAtk);
    const def = Math.round(job.baseDef + (lv - 1) * 2 + st.vit * 3 + st.str * 1 + eq.eqDef);
    const spd = Number((job.spd + st.agi * 0.03).toFixed(2));

    return { maxHp, maxMp, atk, def, spd, job, eqBonus: eq };
  }

  function getSpiritComputedStats(spiritId) {
    const sp = DATA.spirits.find(s => s.id === spiritId);
    if (!sp) return null;
    const job = getJob(sp.jobId);
    const owned = state.spiritsOwned[spiritId] || { count: 0, lb: 0 };
    const lv = Math.max(1, state.player.level);
    const starMult = 1 + (sp.star - 1) * 0.25;
    const lbMult = 1 + (owned.lb || 0) * 0.14;
    const eq = getEquipBonusesForOwner(spiritId);

    const maxHp = Math.round((job.baseHp * 0.82 + (lv - 1) * 11) * starMult * lbMult + eq.eqHp);
    const maxMp = Math.round((job.baseMp * 0.85 + (lv - 1) * 3) * starMult * lbMult);
    const atk = Math.round((job.baseAtk * 0.85 + (lv - 1) * 3.5) * starMult * lbMult + eq.eqAtk);
    const def = Math.round((job.baseDef * 0.85 + (lv - 1) * 2) * starMult * lbMult + eq.eqDef);
    const spd = Number((job.spd * (1 + (owned.lb || 0) * 0.01)).toFixed(2));

    return {
      id: sp.id,
      name: sp.name,
      star: sp.star,
      job,
      trait: sp.trait,
      bio: sp.bio,
      lb: owned.lb || 0,
      maxHp,
      maxMp,
      atk,
      def,
      spd,
      eqBonus: eq
    };
  }

  function getPartyMembersComputed() {
    const pStats = getPlayerComputedStats();
    const members = [
      {
        ownerKey: "player",
        isPlayer: true,
        name: state.player.name,
        star: 0,
        job: pStats.job,
        role: pStats.job.role,
        trait: `ビルド：${getBuildName()}`,
        lb: 0,
        maxHp: pStats.maxHp,
        maxMp: pStats.maxMp,
        atk: pStats.atk,
        def: pStats.def,
        spd: pStats.spd,
        eqCount: pStats.eqBonus.equippedItems.length
      }
    ];

    (state.partySpiritIds || []).slice(0, 3).forEach(spId => {
      const sStats = getSpiritComputedStats(spId);
      if (sStats) {
        members.push({
          ownerKey: spId,
          isPlayer: false,
          name: sStats.name,
          star: sStats.star,
          job: sStats.job,
          role: sStats.job.role,
          trait: sStats.trait,
          lb: sStats.lb,
          maxHp: sStats.maxHp,
          maxMp: sStats.maxMp,
          atk: sStats.atk,
          def: sStats.def,
          spd: sStats.spd,
          eqCount: sStats.eqBonus.equippedItems.length
        });
      }
    });

    return members;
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
      const def = createDefaultState();
      state = Object.assign(def, parsed);
      state.player = Object.assign(def.player, parsed.player || {});
      state.progress = Object.assign(def.progress, parsed.progress || {});
      state.currencies = Object.assign(def.currencies, parsed.currencies || {});
      state.settings = Object.assign(def.settings, parsed.settings || {});
      state.memberEquippedIds = Object.assign({ player: createEmptySlots() }, parsed.memberEquippedIds || {});
      ensureMemberSlots("player");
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
    const def = createDefaultState();
    state = Object.assign(def, parsed);
    state.memberEquippedIds = Object.assign({ player: createEmptySlots() }, parsed.memberEquippedIds || {});
    ensureMemberSlots("player");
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
      ensureMemberSlots(picked.id);
      if (state.partySpiritIds.length < 3) {
        state.partySpiritIds.push(picked.id);
      }
      return { spirit: picked, isNew: true, lb: 0, refundedStones: 0 };
    } else {
      const entry = state.spiritsOwned[picked.id];
      entry.count += 1;
      let refundedStones = 0;
      if (entry.lb < CFG.gacha.maxLimitBreak) {
        entry.lb += 1;
      } else {
        refundedStones = 2;
        state.currencies.stones += refundedStones;
      }
      return { spirit: picked, isNew: false, lb: entry.lb, refundedStones };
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

    const ownerInfo = findEquipOwner(uid);
    const ownerText = ownerInfo ? `（${getOwnerLabel(ownerInfo.ownerKey)}装備中・連動反映）` : "";

    const r = Math.random() * 100;
    if (r < rule.success) {
      item.enhance = nextLv;
      return { ok: true, status: "success", enhance: item.enhance, aura: rule.aura, msg: `強化成功！${item.name} +${item.enhance} へ到達${ownerText}` };
    } else if (r < rule.success + rule.demote && item.enhance > 0) {
      item.enhance = Math.max(0, item.enhance - 1);
      return { ok: true, status: "demote", enhance: item.enhance, aura: 0, msg: `強化失敗… 力が揺らぎ +${item.enhance} に降格${ownerText}` };
    } else {
      return { ok: true, status: "fail", enhance: item.enhance, aura: 0, msg: `強化失敗… 変化なし（+${item.enhance}）${ownerText}` };
    }
  }

  function decomposeEquip(uid) {
    const idx = state.equips.findIndex(e => e.uid === uid);
    if (idx === -1) return null;
    const item = state.equips[idx];
    const ownerInfo = findEquipOwner(uid);
    if (ownerInfo && state.memberEquippedIds[ownerInfo.ownerKey]) {
      state.memberEquippedIds[ownerInfo.ownerKey][ownerInfo.slot] = null;
    }
    const rObj = DATA.rarities.find(r => r.key === item.rarity) || DATA.rarities[0];
    const gainedStones = Math.max(1, Math.round((2 + item.enhance * 2) * rObj.mult));
    const gainedGold = Math.max(20, Math.round((40 + item.enhance * 50) * rObj.mult));
    state.equips.splice(idx, 1);
    state.currencies.stones += gainedStones;
    state.currencies.gold += gainedGold;
    return { gainedStones, gainedGold, name: item.name, ownerName: ownerInfo ? getOwnerLabel(ownerInfo.ownerKey) : null };
  }

  window.ABYSS_STATE = {
    get: () => state,
    resetToDefault: () => { state = createDefaultState(); },
    getJob,
    getBuildName,
    ensureMemberSlots,
    getEquipBonusesForOwner,
    findEquipOwner,
    getOwnerLabel,
    equipItemToOwner,
    unequipSlotFromOwner,
    getPlayerComputedStats,
    getSpiritComputedStats,
    getPartyMembersComputed,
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
