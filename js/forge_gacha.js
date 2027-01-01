/* =========================================================
   abyss -深淵のダンジョン- 鍛冶＆英霊の義（ガチャ・限界突破）ロジック
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  let debugForgeMode = "normal";

  function setDebugMode(mode) {
    if (
      mode === "always_success" ||
      mode === "always_demote" ||
      mode === "normal"
    ) {
      debugForgeMode = mode;
    } else {
      debugForgeMode = "normal";
    }
  }

  function getOverflowStonesByStar(star) {
    const table = (CFG.gacha && CFG.gacha.overflowStones) || {
      1: 10,
      2: 25,
      3: 60,
      4: 150
    };
    return table[star] || star * 10;
  }

  function rollGachaOnce() {
    const st = STATE.get();
    if (!st.gachaState) st.gachaState = { pityCount: 0 };
    const pityMax = CFG.gacha.pityMax || 100;
    const isPity = (st.gachaState.pityCount || 0) + 1 >= pityMax;

    const r4 = CFG.gacha.rates[4] || 1;
    const r3 = CFG.gacha.rates[3] || 6;
    const r2 = CFG.gacha.rates[2] || 29;
    const roll = Math.random() * 100;

    let star = 1;
    if (isPity || roll < r4) star = 4;
    else if (roll < r4 + r3) star = 3;
    else if (roll < r4 + r3 + r2) star = 2;

    if (star === 4) {
      st.gachaState.pityCount = 0;
    } else {
      st.gachaState.pityCount = (st.gachaState.pityCount || 0) + 1;
    }

    const pool = DATA.spirits.filter((s) => s.star === star);
    const fallbackPool = pool.length ? pool : DATA.spirits;
    const picked =
      fallbackPool[Math.floor(Math.random() * fallbackPool.length)];

    if (!st.spiritsOwned[picked.id]) {
      const nextOrder = Object.keys(st.spiritsOwned).length + 1;
      st.spiritsOwned[picked.id] = {
        count: 1,
        lb: 0,
        obtainedOrder: nextOrder
      };
      if (st.partySpiritIds.length < 3) {
        st.partySpiritIds.push(picked.id);
      }
      return { spirit: picked, isNew: true, lb: 0, overflowStones: 0, isPity };
    } else {
      const entry = st.spiritsOwned[picked.id];
      const maxLb = CFG.gacha.maxLimitBreak || 10;
      const curLb = entry.lb || 0;
      const curCount = Math.max(1, entry.count || 1);
      const maxNeededCount = maxLb + 1; // 本体1 + 10凸分 = 計11体
      let overflowStones = 0;

      if (curLb >= maxLb || curCount >= maxNeededCount) {
        overflowStones = getOverflowStonesByStar(picked.star);
        st.currencies.stones += overflowStones;
      } else {
        entry.count = curCount + 1;
      }

      return {
        spirit: picked,
        isNew: false,
        lb: curLb,
        overflowStones,
        isPity
      };
    }
  }

  function limitBreakSpirit(spId) {
    const st = STATE.get();
    const own = st.spiritsOwned[spId];
    const sp = DATA.spirits.find((s) => s.id === spId);
    if (!own || !sp) return { ok: false, msg: "未所持の英霊です" };
    if (own.lb >= CFG.gacha.maxLimitBreak) {
      return { ok: false, msg: "すでに最大限界突破(+10)です" };
    }

    const spareCopies = Math.max(0, (own.count || 1) - 1 - (own.lb || 0));
    if (spareCopies <= 0) {
      return {
        ok: false,
        msg: "限界突破には同じ英霊のかぶり所持が必要です"
      };
    }

    own.lb += 1;
    if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("gacha_rare");
    return {
      ok: true,
      msg: `${sp.name}が限界突破！ +${own.lb}凸へ到達`
    };
  }

  function runGachaBatch(count) {
    const st = STATE.get();
    const actual = Math.min(count, st.currencies.souls);
    if (actual <= 0)
      return { results: [], tier: "none", bannerTitle: "", bannerSub: "" };

    st.currencies.souls -= actual;
    const results = [];
    for (let i = 0; i < actual; i++) {
      results.push(rollGachaOnce());
    }

    const star4Count = results.filter((r) => r.spirit.star === 4).length;
    const star3Count = results.filter((r) => r.spirit.star === 3).length;
    const star2Count = results.filter((r) => r.spirit.star === 2).length;
    let tier = "normal";
    let bannerTitle = "召喚完了 — 深淵の魂が応えた";
    let bannerSub = "英霊の記憶がパーティーの力となる";

    if (star4Count >= 1) {
      tier = "mythic";
      bannerTitle = "✦ 神話降臨・★4英霊顕現 ✦";
      bannerSub = `★4英霊が ${star4Count}体 降臨！（天井カウンタをリセット）`;
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("rare");
    } else if (star3Count >= 2 || (actual === 10 && star3Count >= 1)) {
      tier = "mythic";
      bannerTitle = "✦ 大当たり・深淵の煌めき演出 ✦";
      bannerSub = `★3英霊が ${star3Count}体 顕現！古の秘宝へ導く圧倒的奇跡`;
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("rare");
    } else if (star3Count === 1 || star2Count >= 2) {
      tier = "grand";
      bannerTitle = "◆ 当たり・黄金の魂共鳴演出 ◆";
      bannerSub =
        star3Count === 1 ? "★3英霊が降臨！" : `★2英霊が ${star2Count}体 参陣！`;
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("gacha_rare");
    } else if (window.ABYSS_SOUND) {
      window.ABYSS_SOUND.playSe("chest");
    }

    if (
      window.ABYSS_VFX &&
      typeof window.ABYSS_VFX.playGachaSummon === "function"
    ) {
      const maxStar = Math.max(
        1,
        ...results.map((r) => (r.spirit && r.spirit.star) || 1)
      );
      window.ABYSS_VFX.playGachaSummon(maxStar);
    }

    return { results, tier, bannerTitle, bannerSub };
  }

  function enhanceEquip(uid) {
    const st = STATE.get();
    const item = st.equips.find((e) => e.uid === uid);
    if (!item) return { ok: false, msg: "装備が見つかりません" };
    if (item.enhance >= CFG.forge.maxEnhance)
      return { ok: false, msg: "すでに最大強化(+10)です" };

    const nextLv = item.enhance + 1;
    const rule = CFG.forge.levels[nextLv];
    if (st.currencies.stones < rule.stones || st.currencies.gold < rule.gold) {
      return { ok: false, msg: "錬成石またはゴールドが不足しています" };
    }

    st.currencies.stones -= rule.stones;
    st.currencies.gold -= rule.gold;

    const r =
      debugForgeMode === "always_success"
        ? -1
        : debugForgeMode === "always_demote"
          ? rule.success
          : Math.random() * 100;
    if (r < rule.success) {
      item.enhance = nextLv;
      const auraNote = rule.aura >= 6 ? `【Lv.${rule.aura}オーラ覚醒！】` : "";
      if (window.ABYSS_SOUND)
        window.ABYSS_SOUND.playSe(rule.aura >= 8 ? "rare" : "skill");
      if (
        window.ABYSS_VFX &&
        typeof window.ABYSS_VFX.playForgeResult === "function"
      ) {
        window.ABYSS_VFX.playForgeResult(true);
      }
      return {
        ok: true,
        status: "success",
        enhance: item.enhance,
        aura: rule.aura,
        msg: `強化成功！+${item.enhance} へ到達 ${auraNote}`
      };
    } else if (
      (debugForgeMode === "always_demote" || r < rule.success + rule.demote) &&
      item.enhance > 0
    ) {
      item.enhance = Math.max(0, item.enhance - 1);
      if (
        window.ABYSS_VFX &&
        typeof window.ABYSS_VFX.playForgeResult === "function"
      ) {
        window.ABYSS_VFX.playForgeResult(false);
      }
      return {
        ok: true,
        status: "demote",
        enhance: item.enhance,
        aura: 0,
        msg: `強化失敗… 深淵の反動で +${item.enhance} へ降格`
      };
    } else {
      if (
        window.ABYSS_VFX &&
        typeof window.ABYSS_VFX.playForgeResult === "function"
      ) {
        window.ABYSS_VFX.playForgeResult(false);
      }
      return {
        ok: true,
        status: "fail",
        enhance: item.enhance,
        aura: 0,
        msg: `強化失敗… 強化段階は維持（+${item.enhance}）`
      };
    }
  }

  function decomposeEquip(uid) {
    const st = STATE.get();
    const idx = st.equips.findIndex((e) => e.uid === uid);
    if (idx === -1) return null;
    const item = st.equips[idx];
    if (item.is_locked) {
      return { blocked: true, name: item.name };
    }
    STATE.unequipFromAll(uid);
    const rObj =
      DATA.rarities.find((r) => r.key === item.rarity) || DATA.rarities[0];
    const gainedStones = Math.max(
      1,
      Math.round((2 + item.enhance * 2) * rObj.mult)
    );
    const gainedGold = Math.max(
      20,
      Math.round((40 + item.enhance * 50) * rObj.mult)
    );
    const gainedShards = item.setId ? 1 : 0;
    st.equips.splice(idx, 1);
    st.currencies.stones += gainedStones;
    st.currencies.gold += gainedGold;
    if (gainedShards > 0) {
      st.currencies.abyssShards =
        (st.currencies.abyssShards || 0) + gainedShards;
    }
    return { gainedStones, gainedGold, gainedShards, name: item.name };
  }

  function rerollEquipOption(uid, opIndex) {
    const st = STATE.get();
    const item = st.equips.find((e) => e.uid === uid);
    if (!item) return { ok: false, msg: "装備が見つかりません" };
    if (!Array.isArray(item.randomOptions) || !item.randomOptions[opIndex]) {
      return { ok: false, msg: "再抽選できるOPがありません" };
    }
    const costStones = 15;
    if ((st.currencies.stones || 0) < costStones) {
      return {
        ok: false,
        msg: `錬成石が不足しています（必要：${costStones}個）`
      };
    }
    const pool = Array.isArray(DATA.randomOptions24)
      ? DATA.randomOptions24
      : [];
    if (!pool.length) return { ok: false, msg: "OPマスタがありません" };
    const cand = pool[Math.floor(Math.random() * pool.length)];
    const val =
      cand.min + Math.floor(Math.random() * (cand.max - cand.min + 1));
    st.currencies.stones -= costStones;
    item.randomOptions[opIndex] = {
      id: cand.id,
      label: cand.label.replace("X", String(val)),
      value: val,
      isSpecial: false
    };
    return {
      ok: true,
      msg: `OPを再抽選しました：${item.randomOptions[opIndex].label}`
    };
  }

  function craftAbyssSetEquip(slot) {
    const st = STATE.get();
    const costShards = 5;
    if ((st.currencies.abyssShards || 0) < costShards) {
      return {
        ok: false,
        msg: `深淵の欠片が不足しています（必要：${costShards}個）`
      };
    }
    const validSlot = (DATA.equipSlots || []).includes(slot) ? slot : "武器";
    const floorNum = Math.max(
      101,
      Number(st.progress && st.progress.maxFloor) || 101
    );
    const serial = Math.max(1, Math.floor((floorNum - 101) / 10) + 1);
    const ch = Math.max(1, Number(st.progress && st.progress.chapter) || 10);
    const pool = Array.isArray(DATA.randomOptions24)
      ? DATA.randomOptions24
      : [];
    const ops = [];
    for (let i = 0; i < 3 && pool.length > 0; i++) {
      const cand = pool[Math.floor(Math.random() * pool.length)];
      const val =
        cand.min + Math.floor(Math.random() * (cand.max - cand.min + 1));
      ops.push({
        id: cand.id,
        label: cand.label.replace("X", String(val)),
        value: val,
        isSpecial: false
      });
    }
    if (Array.isArray(DATA.specialOpRunes) && DATA.specialOpRunes.length) {
      const sp =
        DATA.specialOpRunes[
          Math.floor(Math.random() * DATA.specialOpRunes.length)
        ];
      ops.push({ id: sp.id, label: sp.label, value: 1, isSpecial: true });
    }
    const newItem = {
      uid:
        "eq_set_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name: `深淵の覇王 #${serial}・${validSlot}`,
      slot: validSlot,
      rarity: "mythic",
      enhance: 0,
      atk:
        validSlot === "武器"
          ? Math.round((16 + ch * 6) * (1 + serial * 0.25))
          : validSlot === "腕"
            ? Math.round((6 + ch * 3) * (1 + serial * 0.25))
            : 0,
      def:
        validSlot === "武器"
          ? 0
          : Math.round((12 + ch * 5) * (1 + serial * 0.25)),
      hp: Math.round((40 + ch * 20) * (1 + serial * 0.25)),
      setId: "set_abyss_endless",
      setSerial: serial,
      randomOptions: ops,
      is_locked: true
    };
    st.currencies.abyssShards -= costShards;
    st.equips.push(newItem);
    return {
      ok: true,
      item: newItem,
      msg: `「${newItem.name}」をクラフトしました！`
    };
  }

  window.ABYSS_FORGE_GACHA = {
    setDebugMode,
    rollGachaOnce,
    limitBreakSpirit,
    runGachaBatch,
    enhanceEquip,
    decomposeEquip,
    rerollEquipOption,
    craftAbyssSetEquip
  };
})();
