/* =========================================================
   abyss -深淵のダンジョン- 戦闘・スキル・召喚・棺桶・敵AIエンジン (v3.0)
   ※形状8パターン当たり判定 / サモナー召喚ユニット常駐＆自動戦闘
   ※棺桶同行＆蘇生 / AUTOフル発動（技1〜4＋奥義）
   ※敵通常攻撃可視化＆赤予兆4形状（circle/line/cone/scatter）
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;

  let autoItemCooldown = 0;

  // =========================================================
  // 1. 属性相性・状態異常・バフ・パッシブ判定
  // =========================================================
  function getElementMultiplier(atkElem, targetElem) {
    if (
      !atkElem ||
      atkElem === "none" ||
      !targetElem ||
      targetElem === "none"
    ) {
      return 1.0;
    }
    if (atkElem === "fire") {
      if (targetElem === "ice" || targetElem === "grass") return 1.25;
      if (targetElem === "lava") return 0.8;
    } else if (atkElem === "ice") {
      if (targetElem === "lava" || targetElem === "waste") return 1.25;
      if (targetElem === "ice") return 0.8;
    } else if (atkElem === "holy" && targetElem === "dark") {
      return 1.25;
    } else if (atkElem === "dark" && targetElem === "holy") {
      return 1.25;
    }
    return 1.0;
  }

  function getJobElement(jobId) {
    if (jobId === "pyro") return "fire";
    if (jobId === "frost") return "ice";
    if (jobId === "priest" || jobId === "aegis") return "holy";
    if (jobId === "reaper" || jobId === "weaver") return "dark";
    return "none";
  }

  function getElemColorHex(elem) {
    if (elem === "fire") return "#f97316";
    if (elem === "ice") return "#38bdf8";
    if (elem === "holy") return "#fef08a";
    if (elem === "dark") return "#a855f7";
    return "#7dd3fc";
  }

  function hasHeroPassive(st, jobId, unlockLv) {
    if (!st || !st.player || st.player.jobId !== jobId) return false;
    const lv = Number(st.player.level) || 1;
    const tier = Number(st.player.jobTier) || 1;
    if (unlockLv <= 1) return true;
    if (unlockLv <= 30) return lv >= 30 || tier >= 2;
    if (unlockLv <= 50) return lv >= 50 || tier >= 2;
    return lv >= 70 || tier >= 3;
  }

  function applyAllyBuff(ent, key, time, value) {
    if (!ent) return;
    if (!ent.buffs) ent.buffs = {};
    const prev = ent.buffs[key];
    ent.buffs[key] = {
      time: Math.max(prev ? prev.time : 0, time),
      value: prev ? Math.max(prev.value, value) : value
    };
  }

  function applyAllyStatus(ent, statusKey, duration, stacks = 1) {
    if (!ent || ent.hp <= 0) return;
    if (!ent.statuses) ent.statuses = {};
    const maxStacks = statusKey === "burn" || statusKey === "poison" ? 3 : 1;
    const cur = ent.statuses[statusKey];
    if (cur) {
      cur.time = Math.max(cur.time, duration);
      cur.stacks = Math.min(maxStacks, (cur.stacks || 1) + stacks);
    } else {
      ent.statuses[statusKey] = {
        time: duration,
        stacks: Math.min(maxStacks, stacks)
      };
    }
  }

  function applyStatus(ent, statusKey, duration, stacks = 1, sourceJobId = "") {
    if (!ent || ent.hp <= 0) return;
    if (!ent.statuses) ent.statuses = {};
    const now = performance.now() * 0.001;
    const isBoss = Boolean(ent.isBoss);
    const st = STATE.get();
    let dur = Number(duration) || 5.0;

    // カースウィーバーP1：付与する状態異常の持続時間+1.5秒
    if (
      sourceJobId === "weaver" ||
      (sourceJobId === "hero" && hasHeroPassive(st, "weaver", 1))
    ) {
      dur += 1.5;
    }
    // 深淵ガーディアン：状態異常時間-20%
    if (ent.tplId === "mob_mystic_02") {
      dur *= 0.8;
    }

    if (isBoss) {
      if (statusKey === "freeze") {
        if ((ent.freezeImmuneUntil || 0) > now) return;
        dur = 0.8;
        ent.freezeImmuneUntil = now + dur + 5.0;
      } else if (statusKey === "stun") {
        if ((ent.stunImmuneUntil || 0) > now) return;
        dur = 0.5;
        ent.stunImmuneUntil = now + dur + 5.0;
      } else if (statusKey === "slow" || statusKey === "defBreak") {
        dur = dur * 0.8;
      }
    }

    const cur = ent.statuses[statusKey];
    const maxStacks = statusKey === "burn" || statusKey === "poison" ? 3 : 1;
    if (cur) {
      cur.time = Math.max(cur.time, dur);
      cur.stacks = Math.min(maxStacks, (cur.stacks || 1) + stacks);
    } else {
      ent.statuses[statusKey] = {
        time: dur,
        stacks: Math.min(maxStacks, stacks)
      };
    }
  }

  function showPassivePop(ctx, ent, label) {
    if (!ent || !label) return;
    ent.passiveNotice = { text: label, timer: 1.1 };
    ctx.addFloatingText(ent.x, ent.y - 30, `✦${label}`, "#7dd3fc");
  }

  // =========================================================
  // 2. スキル解決＆効果パラメータ解析（v3.0完全対応）
  // =========================================================
  function resolvePlayerSkillDef(job, jobId, tier, isUlt, skillIdx) {
    const activeSet =
      STATE.getActiveSkillSet && typeof STATE.getActiveSkillSet === "function"
        ? STATE.getActiveSkillSet()
        : null;
    const tierSkills =
      (DATA.jobTierSkills && DATA.jobTierSkills[jobId]) || null;
    const pool = [...(job.skillTree || [])];
    if (tierSkills) {
      if (
        tierSkills.t2Active &&
        !pool.some((s) => s.name === tierSkills.t2Active.name)
      ) {
        pool.push(tierSkills.t2Active);
      }
      if (
        tierSkills.t3Active &&
        !pool.some((s) => s.name === tierSkills.t3Active.name)
      ) {
        pool.push(tierSkills.t3Active);
      }
    }

    let chosenName = "";
    if (isUlt) {
      chosenName = (activeSet && activeSet.ultimateId) || "";
      if (!chosenName) {
        const ultSk = pool.find((s) => s.category === "ultimate");
        chosenName = ultSk
          ? ultSk.name
          : tier >= 3 && tierSkills && tierSkills.t3Active
            ? tierSkills.t3Active.name
            : "";
      }
    } else {
      chosenName =
        (activeSet && activeSet.activeIds && activeSet.activeIds[skillIdx]) ||
        "";
      if (!chosenName) {
        if (skillIdx === 3) {
          const spSk = pool.find((s) => s.category === "special");
          chosenName = spSk ? spSk.name : (job.skills && job.skills[3]) || "";
        } else {
          const normals = pool.filter(
            (s) => !s.category || s.category === "normal"
          );
          chosenName =
            (normals[skillIdx] && normals[skillIdx].name) ||
            (job.skills && job.skills[skillIdx]) ||
            "";
        }
      }
    }

    const found = pool.find((s) => s.name === chosenName);
    if (found) return found;
    if (isUlt) {
      const ultFallback = pool.find((s) => s.category === "ultimate");
      if (ultFallback) return ultFallback;
      if (tier >= 3 && tierSkills && tierSkills.t3Active) {
        return tierSkills.t3Active;
      }
    }
    return (
      pool[skillIdx] || {
        name: chosenName || (isUlt ? "奥義・深淵極意" : `技${skillIdx + 1}`),
        category: isUlt ? "ultimate" : skillIdx === 3 ? "special" : "normal",
        type: isUlt ? "奥義スキル" : "スキル",
        scale: isUlt ? "L" : "S",
        shape: isUlt ? "circle" : "single",
        mp: isUlt ? 0 : 12,
        ct: isUlt ? 15.0 : 5.0,
        desc: isUlt ? "【無】ATK600%の極意撃。" : "【無】ATK160%の攻撃。"
      }
    );
  }

  function parseSkillEffect(sk, jobId) {
    const desc = String((sk && sk.desc) || "");
    let elem = (sk && sk.elem) || getJobElement(jobId);
    if (desc.includes("【火") || desc.includes("火属性")) elem = "fire";
    else if (desc.includes("【氷") || desc.includes("氷属性")) elem = "ice";
    else if (desc.includes("【聖") || desc.includes("聖属性")) elem = "holy";
    else if (desc.includes("【闇") || desc.includes("闇属性")) elem = "dark";
    else if (desc.includes("【無")) elem = "none";

    const mPct = desc.match(/(?:ATK|魔力|DEF)(\d+)%/);
    const baseMult = mPct ? Math.max(0.4, Number(mPct[1]) / 100) : 1.5;
    const mHits = desc.match(/×(\d+)連撃/);
    const hits = mHits ? Math.min(8, Math.max(1, Number(mHits[1]))) : 1;

    const mPen = desc.match(/防御(\d+)%貫通/);
    const defPen = mPen ? Math.min(0.7, Number(mPen[1]) / 100) : 0;

    const mCrit = desc.match(/会心率\+(\d+)%/);
    const critBonus = mCrit ? Number(mCrit[1]) / 100 : 0;
    const mCritDmg = desc.match(/会心ダメ\+(\d+)%/);
    const critDmgBonus = mCritDmg ? Number(mCritDmg[1]) / 100 : 0;
    const guaranteedCrit = desc.includes("確定会心");

    const mLifesteal = desc.match(/(?:与ダメの|与ダメージの)(\d+)%をHP吸収/);
    const mLifestealShort = desc.match(/HP(\d+)%[^。]*吸収/);
    const lifesteal = mLifesteal
      ? Number(mLifesteal[1]) / 100
      : mLifestealShort
        ? Number(mLifestealShort[1]) / 100
        : 0;

    const mMpSteal = desc.match(/MP(\d+)%[^。]*吸収/);
    const mpSteal = mMpSteal ? Number(mMpSteal[1]) / 100 : 0;

    const mAtkUp = desc.match(/ATK\+(\d+)%/);
    const atkUp = mAtkUp ? Number(mAtkUp[1]) / 100 : 0;
    const mDefUp = desc.match(/DEF\+(\d+)%/);
    const defUp = mDefUp ? Number(mDefUp[1]) / 100 : 0;
    const mDmgCut = desc.match(/被ダメ(?:ージ)?-(\d+)%/);
    const dmgCut = mDmgCut ? Number(mDmgCut[1]) / 100 : 0;
    const mSpdUp = desc.match(/攻速\+(\d+)%/);
    const spdUp = mSpdUp ? Number(mSpdUp[1]) / 100 : 0;
    const mEvaUp = desc.match(/回避(?:率)?\+(\d+)%/);
    const evaUp = mEvaUp ? Number(mEvaUp[1]) / 100 : 0;
    const mHateUp = desc.match(/ヘイト\+(\d+)%/);
    const hateUp = mHateUp ? Number(mHateUp[1]) / 100 : 0;
    const mShield = desc.match(/最大HP(\d+)%(?:分の)?(?:ガード)?結界|バリア/);
    const shieldPct = mShield && mShield[1] ? Number(mShield[1]) / 100 : 0;
    const mCounter = desc.match(/反撃[^。]*DEF(\d+)%/);
    const counterPct = mCounter ? Number(mCounter[1]) / 100 : 0;
    const mRegen = desc.match(/リジェネ[^。]*HP(\d+)%/);
    const regenPct = mRegen ? Number(mRegen[1]) / 100 : 0;
    const mImmortal = desc.match(/(\d+(?:\.\d+)?)秒不死|不死\((\d+(?:\.\d+)?)秒\)/);
    const immortalDur = mImmortal
      ? Number(mImmortal[1] || mImmortal[2] || 1.5)
      : 0;
    const mDur = desc.match(/(\d+)秒/);
    const buffDur = mDur ? Number(mDur[1]) : 6.0;

    const statuses = [];
    if (desc.includes("火傷")) {
      const mStack = desc.match(/火傷(\d+)層/);
      statuses.push({
        key: "burn",
        dur: 6.0,
        stacks: mStack ? Number(mStack[1]) : 1
      });
    }
    if (desc.includes("凍結")) {
      statuses.push({ key: "freeze", dur: 2.0, stacks: 1 });
    }
    if (desc.includes("毒") || desc.includes("呪い")) {
      const mStack = desc.match(/(?:毒|呪い)(\d+)層/);
      statuses.push({
        key: "poison",
        dur: 8.0,
        stacks: mStack ? Number(mStack[1]) : 1
      });
    }
    if (desc.includes("減速")) {
      statuses.push({ key: "slow", dur: 5.0, stacks: 1 });
    }
    if (desc.includes("防破") || desc.includes("防御破砕")) {
      statuses.push({ key: "defBreak", dur: 6.0, stacks: 1 });
    }
    if (desc.includes("気絶")) {
      statuses.push({ key: "stun", dur: 1.2, stacks: 1 });
    }

    const isRevive = desc.includes("蘇生");
    const isCleanseAll = desc.includes("全異常解除");
    const isCleanseOne = !isCleanseAll && desc.includes("異常1種解除");
    const isHeal =
      !isRevive &&
      desc.includes("回復") &&
      (desc.includes("味方") ||
        desc.includes("PT全員") ||
        desc.includes("全回復") ||
        desc.includes("最傷"));
    const isFullHeal = desc.includes("HP100%全回復") || desc.includes("全回復");
    const isSingleHeal =
      isHeal && (desc.includes("最傷") || desc.includes("味方1人"));
    const isPtBuff =
      desc.includes("PT全員") ||
      desc.includes("PT全体") ||
      desc.includes("味方");
    const isBuffOnly =
      !isHeal &&
      !isRevive &&
      !mPct &&
      (atkUp > 0 ||
        defUp > 0 ||
        dmgCut > 0 ||
        spdUp > 0 ||
        evaUp > 0 ||
        shieldPct > 0 ||
        regenPct > 0 ||
        isCleanseOne ||
        isCleanseAll);

    // 召喚ユニット解決
    let summonId = (sk && sk.summonId) || null;
    if (!summonId && desc.includes("召喚")) {
      if (desc.includes("精霊王")) summonId = "summon_spirit_king";
      else if (desc.includes("上位精霊") || desc.includes("森羅"))
        summonId = "summon_fairy_lord";
      else if (desc.includes("ウルフ")) summonId = "summon_fang";
      else if (desc.includes("キノコ")) summonId = "summon_mushroom";
      else if (desc.includes("もふもふ")) summonId = "summon_fluffy";
      else summonId = "summon_wisp";
    }
    const mSumDur = desc.match(/常駐召喚\((\d+)秒\)/);
    const summonDur = mSumDur ? Number(mSumDur[1]) : 12.0;

    // 規模＆形状
    const scale = (sk && sk.scale) || (sk && sk.category === "ultimate" ? "L" : "S");
    let shape = (sk && sk.shape) || "";
    if (!shape) {
      if (desc.includes("直線")) shape = "line";
      else if (desc.includes("扇状")) shape = "cone";
      else if (desc.includes("散布") || desc.includes("メテオ") || desc.includes("全域"))
        shape = "scatter";
      else if (desc.includes("連鎖")) shape = "chain";
      else if (lifesteal > 0 && !desc.includes("扇状")) shape = "drain";
      else if (hits > 1) shape = "multihit";
      else if (desc.includes("周囲") || desc.includes("広域") || desc.includes("PT"))
        shape = "circle";
      else shape = "single";
    }

    return {
      elem,
      baseMult,
      hits,
      defPen,
      critBonus,
      critDmgBonus,
      guaranteedCrit,
      lifesteal,
      mpSteal,
      atkUp,
      defUp,
      dmgCut,
      spdUp,
      evaUp,
      hateUp,
      shieldPct,
      counterPct,
      regenPct,
      immortalDur,
      buffDur,
      isPtBuff,
      statuses,
      isRevive,
      isCleanseAll,
      isCleanseOne,
      isHeal,
      isFullHeal,
      isSingleHeal,
      isBuffOnly,
      knockback: desc.includes("ノックバック"),
      mpDrain: (desc.match(/MP-(\d+)/) || [])[1]
        ? Number(desc.match(/MP-(\d+)/)[1])
        : 0,
      scale,
      shape,
      fxId: (sk && sk.fxId) || null,
      summonId,
      summonDur,
      bonusVsBurn: desc.includes("火傷敵へ"),
      bonusVsFreeze: desc.includes("凍結敵へ"),
      bonusVsLowHp: desc.includes("HP30%以下"),
      bonusPerDebuff: desc.includes("デバフ1個毎"),
      bonusMissingHp: desc.includes("HP10%減毎") || desc.includes("失HP1%毎"),
      useDefScale: desc.includes("DEF") && !desc.includes("DEF-")
    };
  }

  // =========================================================
  // 3. 形状8パターン当たり判定（見た目と完全一致）
  // =========================================================
  function distPointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 0.0001) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function angleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
  }

  function findNearestEnemy(floorData, x, y, maxRange = Infinity) {
    let best = null;
    let bestD = maxRange;
    for (const en of floorData.enemies) {
      if (en.hp <= 0) continue;
      const d = Math.hypot(en.x - x, en.y - y);
      if (d < bestD) {
        bestD = d;
        best = en;
      }
    }
    return best;
  }

  function collectTargetsByShape(floorData, caster, shape, scale, aimAngle) {
    const alive = floorData.enemies.filter((e) => e.hp > 0);
    if (!alive.length) return { targets: [], scatterPoints: [], anchorX: caster.x, anchorY: caster.y };

    const primary = findNearestEnemy(floorData, caster.x, caster.y, 290);
    const dir = primary
      ? Math.atan2(primary.y - caster.y, primary.x - caster.x)
      : aimAngle || 0;
    const ax = primary ? primary.x : caster.x + Math.cos(dir) * 80;
    const ay = primary ? primary.y : caster.y + Math.sin(dir) * 80;

    if (shape === "single") {
      const maxR = scale === "L" ? 260 : scale === "M" ? 190 : 145;
      const t = findNearestEnemy(floorData, caster.x, caster.y, maxR);
      return {
        targets: t ? [t] : [],
        scatterPoints: [],
        anchorX: t ? t.x : ax,
        anchorY: t ? t.y : ay,
        dir
      };
    }

    if (shape === "line") {
      const length = scale === "L" ? 250 : scale === "M" ? 210 : 165;
      const halfW = 22;
      const x2 = caster.x + Math.cos(dir) * length;
      const y2 = caster.y + Math.sin(dir) * length;
      const targets = alive.filter(
        (e) => distPointToSegment(e.x, e.y, caster.x, caster.y, x2, y2) <= halfW + e.radius
      );
      return { targets, scatterPoints: [], anchorX: ax, anchorY: ay, dir };
    }

    if (shape === "cone") {
      const radius = scale === "L" ? 215 : scale === "M" ? 168 : 125;
      const halfArc = (100 * Math.PI) / 360; // 全角100度
      const targets = alive.filter((e) => {
        const d = Math.hypot(e.x - caster.x, e.y - caster.y);
        if (d > radius + e.radius) return false;
        const ang = Math.atan2(e.y - caster.y, e.x - caster.x);
        return angleDiff(ang, dir) <= halfArc + 0.15;
      });
      return { targets, scatterPoints: [], anchorX: ax, anchorY: ay, dir };
    }

    if (shape === "scatter") {
      const count = scale === "L" ? 8 : 5;
      const smallR = 46;
      const pts = [];
      for (let i = 0; i < count; i++) {
        if (i < 2 && primary) {
          pts.push({
            x: primary.x + (Math.random() - 0.5) * 32,
            y: primary.y + (Math.random() - 0.5) * 32
          });
        } else {
          const spread = scale === "L" ? 180 : 125;
          pts.push({
            x: ax + (Math.random() - 0.5) * spread * 2,
            y: ay + (Math.random() - 0.5) * spread * 2
          });
        }
      }
      const hitSet = new Set();
      pts.forEach((pt) => {
        alive.forEach((e) => {
          if (Math.hypot(e.x - pt.x, e.y - pt.y) <= smallR + e.radius) {
            hitSet.add(e);
          }
        });
      });
      // 最低1体は誘導ヒット保証（射程内）
      if (hitSet.size === 0 && primary && Math.hypot(primary.x - caster.x, primary.y - caster.y) <= 240) {
        hitSet.add(primary);
      }
      return {
        targets: Array.from(hitSet),
        scatterPoints: pts,
        anchorX: ax,
        anchorY: ay,
        dir
      };
    }

    if (shape === "chain") {
      const first = findNearestEnemy(floorData, caster.x, caster.y, 210);
      if (!first) return { targets: [], scatterPoints: [], anchorX: ax, anchorY: ay, dir };
      const chainList = [first];
      let cur = first;
      while (chainList.length < 3) {
        let next = null;
        let minD = 150;
        for (const e of alive) {
          if (chainList.includes(e)) continue;
          const d = Math.hypot(e.x - cur.x, e.y - cur.y);
          if (d < minD) {
            minD = d;
            next = e;
          }
        }
        if (!next) break;
        chainList.push(next);
        cur = next;
      }
      return { targets: chainList, scatterPoints: [], anchorX: first.x, anchorY: first.y, dir };
    }

    if (shape === "multihit") {
      const r = scale === "L" ? 220 : scale === "M" ? 135 : 95;
      const targets = alive.filter(
        (e) => Math.hypot(e.x - caster.x, e.y - caster.y) <= r + e.radius
      );
      return { targets, scatterPoints: [], anchorX: ax, anchorY: ay, dir };
    }

    if (shape === "drain") {
      const r = scale === "L" ? 220 : scale === "M" ? 150 : 110;
      const targets =
        scale === "S"
          ? primary && Math.hypot(primary.x - caster.x, primary.y - caster.y) <= r + primary.radius
            ? [primary]
            : []
          : alive.filter(
              (e) => Math.hypot(e.x - caster.x, e.y - caster.y) <= r + e.radius
            );
      return { targets, scatterPoints: [], anchorX: ax, anchorY: ay, dir };
    }

    // circle（デフォルト）
    const radius = scale === "L" ? 240 : scale === "M" ? 160 : 95;
    const targets = alive.filter(
      (e) => Math.hypot(e.x - caster.x, e.y - caster.y) <= radius + e.radius
    );
    return { targets, scatterPoints: [], anchorX: caster.x, anchorY: caster.y, dir };
  }

  // =========================================================
  // 4. サモナー召喚ユニット常駐＆自動戦闘
  // =========================================================
  const SUMMON_META = {
    summon_wisp: {
      name: "光のウィスプ",
      img: "assets/img/summon/summon_wisp.webp",
      elem: "holy",
      atkRate: 0.72,
      hpRate: 0.6,
      spd: 1.35,
      range: 135,
      color: "#7dd3fc"
    },
    summon_fluffy: {
      name: "もふもふ精霊獣",
      img: "assets/img/summon/summon_fluffy.webp",
      elem: "none",
      atkRate: 0.8,
      hpRate: 0.8,
      spd: 1.3,
      range: 62,
      color: "#fef08a"
    },
    summon_mushroom: {
      name: "星屑キノコ精霊",
      img: "assets/img/summon/summon_mushroom.webp",
      elem: "dark",
      atkRate: 0.78,
      hpRate: 0.75,
      spd: 1.15,
      range: 115,
      color: "#c084fc"
    },
    summon_fang: {
      name: "アストラル・ウルフ",
      img: "assets/img/summon/summon_fang.webp",
      elem: "none",
      atkRate: 1.05,
      hpRate: 0.9,
      spd: 1.5,
      range: 56,
      color: "#38bdf8"
    },
    summon_fairy_lord: {
      name: "森羅の上位精霊",
      img: "assets/img/summon/summon_fairy_lord.webp",
      elem: "holy",
      atkRate: 1.15,
      hpRate: 1.0,
      spd: 1.35,
      range: 150,
      color: "#4ade80"
    },
    summon_spirit_king: {
      name: "深淵精霊王",
      img: "assets/img/summon/summon_spirit_king.webp",
      elem: "dark",
      atkRate: 1.4,
      hpRate: 1.35,
      spd: 1.4,
      range: 165,
      color: "#f4cf72"
    }
  };

  function spawnSummonUnit(ctx, owner, summonId, duration) {
    const floorData = ctx.getFloorData();
    if (!floorData.summons) floorData.summons = [];
    const st = STATE.get();
    const meta = SUMMON_META[summonId] || SUMMON_META.summon_wisp;

    // 同時展開上限：基本2体、主人公サモナーP4（Lv.70）で+1＝3体
    const maxSummons = hasHeroPassive(st, "summoner", 70) ? 3 : 2;
    while (floorData.summons.length >= maxSummons) {
      floorData.summons.shift();
    }

    const baseAtk = Math.max(10, Math.round((owner.atk || 20) * meta.atkRate));
    const baseHp = Math.max(40, Math.round((owner.maxHp || 120) * meta.hpRate));
    const ang = Math.random() * Math.PI * 2;
    const sx = owner.x + Math.cos(ang) * 26;
    const sy = owner.y + Math.sin(ang) * 26;

    const unit = {
      uid: "sum_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      summonId: summonId || "summon_wisp",
      name: meta.name,
      img: meta.img,
      elem: meta.elem,
      color: meta.color,
      ownerName: owner.name || st.player.name,
      x: ctx.isWalkable(sx, sy, 9) ? sx : owner.x,
      y: ctx.isWalkable(sx, sy, 9) ? sy : owner.y,
      radius: 10,
      hp: baseHp,
      maxHp: baseHp,
      atk: baseAtk,
      spd: meta.spd,
      range: meta.range,
      life: Number(duration) || 12.0,
      maxLife: Number(duration) || 12.0,
      atkCooldown: 0.35,
      facingAngle: 0
    };
    floorData.summons.push(unit);
    ctx.spawnBurst(unit.x, unit.y, meta.color, 12);
    ctx.addFloatingText(unit.x, unit.y - 18, `${meta.name}召喚！`, meta.color);
    ctx.pushLog(`✦ ${meta.name}がフィールドに常駐召喚された（${Math.round(unit.life)}秒）`);
    return unit;
  }

  function updateSummons(ctx, dt) {
    const floorData = ctx.getFloorData();
    if (!Array.isArray(floorData.summons) || floorData.summons.length === 0) return;
    const playerEnt = ctx.getPlayer();

    floorData.summons = floorData.summons.filter((u) => {
      u.life -= dt;
      if (u.life <= 0 || u.hp <= 0) {
        ctx.spawnBurst(u.x, u.y, u.color || "#c084fc", 8);
        return false;
      }

      u.atkCooldown = Math.max(0, u.atkCooldown - dt);
      const nearest = findNearestEnemy(floorData, u.x, u.y, 340);

      if (nearest) {
        const dist = Math.hypot(nearest.x - u.x, nearest.y - u.y);
        u.facingAngle = Math.atan2(nearest.y - u.y, nearest.x - u.x);
        if (dist > u.range) {
          const wp = ctx.findNextWaypoint(u.x, u.y, nearest.x, nearest.y);
          const ang = Math.atan2(wp.y - u.y, wp.x - u.x);
          ctx.tryMoveWithDetour(u, ang, 138 * u.spd * dt);
        } else if (u.atkCooldown <= 0) {
          const linkBuff =
            playerEnt.buffs && playerEnt.buffs.atkUp
              ? 1 + playerEnt.buffs.atkUp.value
              : 1.0;
          const spdBuff =
            playerEnt.buffs && playerEnt.buffs.spdUp
              ? 1 + playerEnt.buffs.spdUp.value
              : 1.0;
          u.atkCooldown = Math.max(0.45, 0.95 / spdBuff);
          const dmg = Math.max(
            3,
            Math.round(u.atk * linkBuff - nearest.def * 0.35)
          );
          nearest.hp -= dmg;

          // 弾道演出
          const dSafe = Math.max(1, dist);
          floorData.projectiles.push({
            x: u.x,
            y: u.y,
            vx: ((nearest.x - u.x) / dSafe) * 360,
            vy: ((nearest.y - u.y) / dSafe) * 360,
            dmg: 0,
            color: u.color || "#c084fc",
            life: Math.min(0.24, dSafe / 360),
            kind: u.range > 90 ? "magic" : "phys"
          });
          ctx.addFloatingText(nearest.x, nearest.y - 10, `-${dmg}`, u.color || "#d8b4fe");
          cleanupDefeatedEnemies(ctx);
        }
      } else {
        // 敵がいない時は主人公（または先頭生存メンバー）付近を浮遊追従
        const anchor = getAliveLeadUnit(ctx);
        const dAnchor = Math.hypot(anchor.x - u.x, anchor.y - u.y);
        if (dAnchor > 58) {
          const wp = ctx.findNextWaypoint(u.x, u.y, anchor.x, anchor.y);
          const ang = Math.atan2(wp.y - u.y, wp.x - u.x);
          u.facingAngle = ang;
          ctx.tryMoveWithDetour(u, ang, 130 * u.spd * dt);
        }
      }
      return true;
    });
  }

  // =========================================================
  // 5. 棺桶同行＆蘇生ヘルパー
  // =========================================================
  function getAliveLeadUnit(ctx) {
    const playerEnt = ctx.getPlayer();
    if (playerEnt.hp > 0) return playerEnt;
    const aliveF = ctx.getFollowers().find((f) => f.hp > 0);
    return aliveF || playerEnt;
  }

  function reviveUnitFromCoffin(ctx, unit, hpRatio, sourceLabel) {
    if (!unit) return false;
    const st = STATE.get();
    unit.hp = Math.max(1, Math.round(unit.maxHp * Math.max(0.2, Math.min(1, hpRatio))));
    if (unit.maxMp) {
      unit.mp = Math.max(unit.mp || 0, Math.round(unit.maxMp * 0.5));
    }
    unit.isCoffin = false;
    unit.reviveFxTimer = 0.75;
    unit.invulnTimer = 2.0;
    unit.statuses = {};
    if (unit === ctx.getPlayer()) {
      st.player.hp = unit.hp;
      st.player.mp = unit.mp;
    }
    ctx.spawnBurst(unit.x, unit.y, "#fde047", 18);
    ctx.addFloatingText(unit.x, unit.y - 18, "蘇生！", "#fde047");
    if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("rare");
    if (sourceLabel) ctx.pushLog(sourceLabel);
    return true;
  }

  function updateCoffinFollowing(ctx, unit, anchor, offsetIdx, dt) {
    unit.isCoffin = true;
    const backAng = (anchor.facingAngle || 0) + Math.PI + (offsetIdx - 1) * 0.45;
    const goalX = anchor.x + Math.cos(backAng) * (34 + offsetIdx * 12);
    const goalY = anchor.y + Math.sin(backAng) * (34 + offsetIdx * 12);
    const dist = Math.hypot(goalX - unit.x, goalY - unit.y);
    if (dist > 190) {
      unit.x = anchor.x;
      unit.y = anchor.y;
    } else if (dist > 8) {
      const wp = ctx.findNextWaypoint(unit.x, unit.y, goalX, goalY);
      const ang = Math.atan2(wp.y - unit.y, wp.x - unit.x);
      ctx.tryMoveWithDetour(unit, ang, 128 * dt);
    }
  }

  // =========================================================
  // 6. 主人公の攻撃＆スキル・奥義発動
  // =========================================================
  function triggerSkillFx(ctx, caster, targetX, targetY, skillDef, eff, isUlt, isSpirit, spiritStar, scatterPoints) {
    const VFX = window.ABYSS_VFX;
    const SFX = window.ABYSS_SKILL_FX;
    const st = STATE.get();
    const scale = eff.scale || (isUlt ? "L" : "S");

    // 規模L（大規模・奥義）のみ強シェイク・暗転・ヒットストップ解禁
    if (VFX) {
      if (scale === "L" || isUlt) {
        ctx.triggerVfxAt(targetX, targetY, 0xfde047, 26, 130);
        VFX.flash(0xfef08a, 0.36);
        VFX.shake(9.5, 0.26);
        ctx.setHitStop(0.055);
      } else if (scale === "M") {
        VFX.shake(2.6, 0.1);
      }
    }

    if (SFX) {
      const fromPos = ctx.worldToScreen(caster.x, caster.y);
      const toPos = ctx.worldToScreen(targetX, targetY);
      const fxPayload = {
        fromX: fromPos.x,
        fromY: fromPos.y,
        toX: toPos.x,
        toY: toPos.y,
        fxId: eff.fxId || null,
        shape: eff.shape || "single",
        scale,
        elem: eff.elem || "none",
        jobId: isSpirit ? caster.jobId : st.player.jobId,
        jobTier: isSpirit ? 1 : Number(st.player.jobTier) || 1,
        star: isSpirit ? Number(spiritStar) || 1 : 0,
        isUlt: Boolean(isUlt),
        scatterPoints: (scatterPoints || []).map((pt) => ctx.worldToScreen(pt.x, pt.y))
      };

      if (typeof SFX.playSkillFxV3 === "function") {
        SFX.playSkillFxV3(fxPayload);
      } else if (isSpirit && typeof SFX.playSpiritSkillFx === "function") {
        SFX.playSpiritSkillFx(toPos.x, toPos.y, caster.jobId, eff.elem, spiritStar || 1, true);
      } else if (!isSpirit && typeof SFX.playHeroSkillFx === "function") {
        SFX.playHeroSkillFx(toPos.x, toPos.y, st.player.jobId, eff.elem, st.player.level || 1, isUlt);
      }
    }
  }

  function performAttack(ctx, isSkill, skillIdx) {
    if (!ctx.isActive()) return;
    const playerEnt = ctx.getPlayer();
    const followerEnts = ctx.getFollowers();
    const floorData = ctx.getFloorData();
    if (playerEnt.hp <= 0) {
      ctx.pushLog("主人公は棺桶状態です（蘇生待ち）");
      return;
    }

    const st = STATE.get();
    const job = STATE.getJob(st.player.jobId);
    const isUlt = isSkill && skillIdx === 4;
    const jobId = st.player.jobId;
    const skillDef = isSkill
      ? resolvePlayerSkillDef(job, jobId, st.player.jobTier || 1, isUlt, skillIdx)
      : null;

    // パッシブ常時補正（CT軽減・MP軽減・攻速）
    const ctMult = hasHeroPassive(st, "pyro", 50) ? 0.9 : 1.0;
    const mpMult = hasHeroPassive(st, "frost", 50) ? 0.85 : 1.0;
    const spdBuffMult =
      1 +
      (playerEnt.buffs && playerEnt.buffs.spdUp ? playerEnt.buffs.spdUp.value : 0) +
      (hasHeroPassive(st, "blade", 1) ? 0.08 : 0) +
      (hasHeroPassive(st, "summoner", 50) ? 0.1 : 0);

    if (!isSkill && playerEnt.atkCooldown > 0) return;
    if (isUlt) {
      if (playerEnt.ultGauge < 100 || playerEnt.ultCooldown > 0) {
        ctx.pushLog("奥義ゲージがまだ溜まっていません！");
        return;
      }
      playerEnt.ultGauge = 0;
      playerEnt.ultCooldown = (Number(skillDef.ct) || 15.0) * ctMult;
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("rare");
    } else if (isSkill) {
      if ((playerEnt.skillCooldowns[skillIdx] || 0) > 0) return;
      const rawMp = skillDef.mp != null ? Number(skillDef.mp) : 12;
      const mpCost = Math.max(0, Math.round(rawMp * mpMult));
      if (playerEnt.mp < mpCost) {
        ctx.pushLog("MPが足りません！");
        return;
      }
      playerEnt.mp -= mpCost;
      st.player.mp = playerEnt.mp;
      playerEnt.skillCooldowns[skillIdx] =
        (skillDef.ct != null ? Number(skillDef.ct) : 5.0) * ctMult;
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("skill");
    } else {
      playerEnt.atkCooldown = Math.max(
        0.2,
        0.52 / Math.max(0.7, playerEnt.spd * spdBuffMult)
      );
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("attack");
    }

    const dbg = STATE.getDebugFlags ? STATE.getDebugFlags() : {};
    const eff = isSkill
      ? parseSkillEffect(skillDef, jobId)
      : {
          elem: getJobElement(jobId),
          baseMult: 1.0,
          hits: 1,
          defPen: 0,
          critBonus: 0,
          critDmgBonus: 0,
          guaranteedCrit: false,
          lifesteal: 0,
          mpSteal: 0,
          atkUp: 0,
          defUp: 0,
          dmgCut: 0,
          spdUp: 0,
          evaUp: 0,
          hateUp: 0,
          shieldPct: 0,
          counterPct: 0,
          regenPct: 0,
          immortalDur: 0,
          buffDur: 6.0,
          isPtBuff: false,
          statuses: [],
          isRevive: false,
          isCleanseAll: false,
          isCleanseOne: false,
          isHeal: false,
          isFullHeal: false,
          isSingleHeal: false,
          isBuffOnly: false,
          knockback: false,
          scale: "S",
          shape: "single",
          fxId: ["blade", "berserker", "aegis", "rogue", "reaper"].includes(jobId)
            ? "fx_norm_phys"
            : "fx_norm_magic",
          summonId: null,
          summonDur: 12.0,
          useDefScale: false
        };

    const allAllies = [playerEnt, ...followerEnts];

    // 1. 蘇生スキル
    if (isSkill && eff.isRevive) {
      const deadAlly = allAllies.find((u) => u.hp <= 0);
      if (deadAlly) {
        reviveUnitFromCoffin(
          ctx,
          deadAlly,
          1.0,
          `${st.player.name}の「${skillDef.name}」で${deadAlly.name || "仲間"}を蘇生！`
        );
        triggerSkillFx(ctx, playerEnt, deadAlly.x, deadAlly.y, skillDef, eff, isUlt, false, 0, []);
        return;
      }
      // 戦闘不能がいなければ最傷味方を大回復にフォールバック
      eff.isHeal = true;
      eff.isSingleHeal = true;
    }

    // 2. バフ・結界・反撃・リジェネ・不死・異常解除の実適用
    if (isSkill) {
      const buffTargets = eff.isPtBuff ? allAllies : [playerEnt];
      buffTargets.forEach((t) => {
        if (!t || t.hp <= 0) return;
        if (eff.atkUp > 0) applyAllyBuff(t, "atkUp", eff.buffDur, eff.atkUp);
        if (eff.defUp > 0) applyAllyBuff(t, "defUp", eff.buffDur, eff.defUp);
        if (eff.dmgCut > 0) applyAllyBuff(t, "dmgCut", eff.buffDur, eff.dmgCut);
        if (eff.spdUp > 0) applyAllyBuff(t, "spdUp", eff.buffDur, eff.spdUp);
        if (eff.evaUp > 0) applyAllyBuff(t, "evaUp", eff.buffDur, eff.evaUp);
        if (eff.hateUp > 0) applyAllyBuff(t, "hateUp", eff.buffDur, eff.hateUp);
        if (eff.counterPct > 0) applyAllyBuff(t, "counter", eff.buffDur, eff.counterPct);
        if (eff.regenPct > 0) applyAllyBuff(t, "regen", eff.buffDur, eff.regenPct);
        if (eff.immortalDur > 0) applyAllyBuff(t, "immortal", eff.immortalDur, 1);
        if (eff.shieldPct > 0) {
          t.shield = Math.max(t.shield || 0, Math.round(t.maxHp * eff.shieldPct));
          ctx.addFloatingText(t.x, t.y - 22, "結界！", "#38bdf8");
        }
        if (eff.isCleanseAll && t.statuses) {
          t.statuses = {};
          ctx.addFloatingText(t.x, t.y - 20, "全浄化", "#fef08a");
        } else if (eff.isCleanseOne && t.statuses) {
          const firstKey = Object.keys(t.statuses)[0];
          if (firstKey) {
            delete t.statuses[firstKey];
            ctx.addFloatingText(t.x, t.y - 20, "浄化", "#fef08a");
          }
        }
      });
    }

    // 3. 召喚ユニット常駐展開
    if (isSkill && eff.summonId) {
      spawnSummonUnit(ctx, playerEnt, eff.summonId, eff.summonDur);
    }

    // 4. 回復系スキル（単体＝最傷の味方／範囲＝PT全員）
    if (isSkill && eff.isHeal) {
      const healBonus = hasHeroPassive(st, "priest", 1) ? 1.12 : 1.0;
      const healAmt = Math.max(
        12,
        Math.round(playerEnt.atk * Math.max(1.2, eff.baseMult) * healBonus)
      );
      const aliveAllies = allAllies.filter((u) => u.hp > 0);
      let healTargets = aliveAllies;
      if (eff.isSingleHeal && aliveAllies.length > 0) {
        aliveAllies.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
        healTargets = [aliveAllies[0]];
      }

      healTargets.forEach((u) => {
        const amt = eff.isFullHeal ? u.maxHp : healAmt;
        const over = Math.max(0, u.hp + amt - u.maxHp);
        u.hp = Math.min(u.maxHp, u.hp + amt);
        if (hasHeroPassive(st, "priest", 30)) {
          applyAllyBuff(u, "defUp", 5.0, 0.15);
        }
        if (hasHeroPassive(st, "priest", 70) && over > 0) {
          u.shield = Math.min(Math.round(u.maxHp * 0.2), (u.shield || 0) + over);
        }
        if (u === playerEnt) st.player.hp = playerEnt.hp;
        ctx.addFloatingText(u.x, u.y - 14, `+${amt}`, "#4ade80");
        // 発動者→対象への癒やしの光弾
        if (u !== playerEnt) {
          const d = Math.max(1, Math.hypot(u.x - playerEnt.x, u.y - playerEnt.y));
          floorData.projectiles.push({
            x: playerEnt.x,
            y: playerEnt.y,
            vx: ((u.x - playerEnt.x) / d) * 320,
            vy: ((u.y - playerEnt.y) / d) * 320,
            dmg: 0,
            color: "#4ade80",
            life: Math.min(0.3, d / 320),
            kind: "support"
          });
        }
      });
      const focusT = healTargets[0] || playerEnt;
      ctx.spawnBurst(focusT.x, focusT.y, "#4ade80", 14);
      triggerSkillFx(ctx, playerEnt, focusT.x, focusT.y, skillDef, eff, isUlt, false, 0, []);
      ctx.pushLog(`${st.player.name}の「${skillDef.name}」発動！`);
      return;
    }

    // バフ・結界・浄化専用スキルはここで完了
    if (isSkill && eff.isBuffOnly) {
      ctx.spawnBurst(playerEnt.x, playerEnt.y, getElemColorHex(eff.elem), 12);
      triggerSkillFx(ctx, playerEnt, playerEnt.x, playerEnt.y, skillDef, eff, isUlt, false, 0, []);
      ctx.pushLog(`${st.player.name}の「${skillDef.name}」発動！`);
      return;
    }

    // 5. 攻撃系スキル＆通常攻撃（形状8パターン当たり判定）
    let mult = dbg.onePunch ? 9999 : eff.baseMult;
    if (playerEnt.buffs && playerEnt.buffs.atkUp) {
      mult *= 1 + playerEnt.buffs.atkUp.value;
    }
    // パッシブ常時与ダメ補正
    if (hasHeroPassive(st, "berserker", 1)) mult *= 1.05;
    if (hasHeroPassive(st, "berserker", 30)) {
      const missingPct = Math.max(0, (1 - playerEnt.hp / Math.max(1, playerEnt.maxHp)) * 100);
      mult *= 1 + missingPct * 0.008;
    }
    if (hasHeroPassive(st, "berserker", 50) && (eff.scale === "M" || eff.scale === "L")) {
      mult *= 1.15;
    }
    if (eff.bonusMissingHp) {
      const missingPct = Math.max(0, (1 - playerEnt.hp / Math.max(1, playerEnt.maxHp)) * 100);
      mult *= 1 + missingPct * 0.008;
    }
    if (isSkill && hasHeroPassive(st, "summoner", 1)) mult *= 1.1;
    if (isSkill && hasHeroPassive(st, "summoner", 30)) mult *= 1.2;
    if (hasHeroPassive(st, "summoner", 70)) mult *= 1.12;
    if (eff.elem === "fire" && hasHeroPassive(st, "pyro", 1)) mult *= 1.1;
    if (eff.elem === "ice" && hasHeroPassive(st, "frost", 1)) mult *= 1.1;
    if (eff.elem === "dark" && (hasHeroPassive(st, "reaper", 50) || hasHeroPassive(st, "weaver", 50))) {
      mult *= 1.15;
    }

    const baseStat = eff.useDefScale ? playerEnt.def : playerEnt.atk;
    const shapeRes = collectTargetsByShape(
      floorData,
      playerEnt,
      eff.shape,
      eff.scale,
      playerEnt.facingAngle
    );
    const hitTargets = shapeRes.targets;
    const skillName = isSkill ? skillDef.name : "通常攻撃";

    if (hitTargets.length > 0) {
      playerEnt.facingAngle = shapeRes.dir;
      if (isSkill || isUlt) {
        triggerSkillFx(
          ctx,
          playerEnt,
          shapeRes.anchorX,
          shapeRes.anchorY,
          skillDef,
          eff,
          isUlt,
          false,
          0,
          shapeRes.scatterPoints
        );
      }

      hitTargets.forEach((en) => {
        if (en.hp <= 0) return;

        // 回避判定（奥義・必中は回避不可）
        const mobEv = en.isRareMob
          ? en.evasion || 0
          : en.tplId === "mob_mystic_01"
            ? 0.25
            : 0;
        if (mobEv > 0 && !isUlt && !String(skillDef?.desc || "").includes("必中")) {
          const evRate = isSkill ? mobEv * 0.45 : mobEv;
          if (Math.random() < evRate) {
            ctx.addFloatingText(en.x, en.y - 14, "MISS", "#94a3b8");
            return;
          }
        }

        const tpl = en.isBoss
          ? DATA.bosses.find((b) => b.id === en.tplId)
          : en.isRareMob
            ? (DATA.rareMobs || []).find((m) => m.id === en.tplId)
            : DATA.mobs.find((m) => m.id === en.tplId);
        const elemMult = getElementMultiplier(eff.elem, tpl && tpl.elem ? tpl.elem : "none");
        const defBreakMult =
          en.statuses && en.statuses.defBreak ? (en.isBoss ? 0.85 : 0.75) : 1.0;
        const passivePen = hasHeroPassive(st, "blade", 50) ? 0.1 : 0;
        const effDef = en.def * defBreakMult * Math.max(0.3, 1 - (eff.defPen + passivePen));

        // 特効・パッシブ条件倍率
        let condMult = 1.0;
        if (en.statuses && en.statuses.burn && (hasHeroPassive(st, "pyro", 30) || eff.bonusVsBurn)) {
          condMult *= 1.3;
        }
        if (en.hp / Math.max(1, en.maxHp) <= 0.3 && (hasHeroPassive(st, "reaper", 70) || eff.bonusVsLowHp)) {
          condMult *= 1.45;
        }
        if (en.statuses) {
          const debCnt = Object.keys(en.statuses).length;
          if (hasHeroPassive(st, "weaver", 30)) condMult *= 1 + debCnt * 0.1;
          if (eff.bonusPerDebuff) condMult *= 1 + debCnt * 0.15;
        }

        // 敵パッシブ被ダメ軽減
        let enemyMitMult = 1.0;
        if (en.shieldTimer > 0) enemyMitMult *= 0.75;
        if (en.tplId === "mob_waste_02" && eff.elem === "none") enemyMitMult *= 0.85;
        if (en.tplId === "mob_lava_01" && eff.elem === "fire") enemyMitMult *= 0.8;

        let totalDmg = 0;
        let anyCrit = false;
        const comboBonus = hasHeroPassive(st, "blade", 30)
          ? Math.min(0.25, (playerEnt.comboCount || 0) * 0.05)
          : 0;
        const passiveCrit =
          (hasHeroPassive(st, "rogue", 70) ? 0.15 : 0) +
          (hasHeroPassive(st, "summoner", 70) ? 0.08 : 0);

        for (let h = 0; h < eff.hits; h++) {
          const critRate = eff.guaranteedCrit
            ? 1.0
            : Math.min(0.75, 0.05 + eff.critBonus + comboBonus + passiveCrit);
          const isCrit = Math.random() < critRate;
          if (isCrit) anyCrit = true;

          let critMult = 1.0;
          if (isCrit) {
            let cBonus = 0.5 + (eff.critDmgBonus || 0);
            if (hasHeroPassive(st, "rogue", 50)) cBonus += 0.25;
            if (
              en.statuses &&
              en.statuses.freeze &&
              (hasHeroPassive(st, "frost", 70) || eff.bonusVsFreeze)
            ) {
              cBonus += 0.5;
            }
            critMult = Math.min(3.5, 1.0 + cBonus);
          }

          const hitDmg = Math.max(
            4,
            Math.round(
              (baseStat * mult * elemMult * critMult - effDef * 0.45) *
                condMult *
                enemyMitMult *
                (0.92 + Math.random() * 0.16)
            )
          );
          totalDmg += hitDmg;
        }

        en.hp -= totalDmg;
        playerEnt.comboCount = (playerEnt.comboCount || 0) + 1;

        // ブレイドP4（斬閃共鳴）：会心発生時に前方直線ATK80%追撃
        if (anyCrit && hasHeroPassive(st, "blade", 70) && !isUlt) {
          const extra = Math.max(4, Math.round(playerEnt.atk * 0.8 - en.def * 0.35));
          en.hp -= extra;
          ctx.addFloatingText(en.x, en.y - 26, `斬閃-${extra}`, "#38bdf8");
        }

        // ノックバック
        if (eff.knockback && !en.isBoss) {
          const kbAng = Math.atan2(en.y - playerEnt.y, en.x - playerEnt.x);
          ctx.tryMoveWithDetour(en, kbAng, 26);
        }

        // 状態異常付与
        eff.statuses.forEach((stInfo) => {
          applyStatus(en, stInfo.key, stInfo.dur, stInfo.stacks, "hero");
        });
        if (hasHeroPassive(st, "frost", 30)) {
          applyStatus(en, "slow", 5.0, 1, "hero");
        }

        // HP/MP吸収（リーパーP1=5%＋P2=10%）
        const passiveLs =
          (hasHeroPassive(st, "reaper", 1) ? 0.05 : 0) +
          (hasHeroPassive(st, "reaper", 30) ? 0.1 : 0);
        const totalLs = eff.lifesteal + passiveLs;
        if (totalLs > 0) {
          const heal = Math.max(1, Math.round(totalDmg * totalLs));
          playerEnt.hp = Math.min(playerEnt.maxHp, playerEnt.hp + heal);
          st.player.hp = playerEnt.hp;
          if (eff.shape === "drain") {
            const dSafe = Math.max(1, Math.hypot(playerEnt.x - en.x, playerEnt.y - en.y));
            floorData.projectiles.push({
              x: en.x,
              y: en.y,
              vx: ((playerEnt.x - en.x) / dSafe) * 280,
              vy: ((playerEnt.y - en.y) / dSafe) * 280,
              dmg: 0,
              color: "#f43f5e",
              life: Math.min(0.28, dSafe / 280),
              kind: "drain"
            });
          }
        }
        if (eff.mpSteal > 0) {
          const mpHeal = Math.max(1, Math.round(totalDmg * eff.mpSteal));
          playerEnt.mp = Math.min(playerEnt.maxMp, playerEnt.mp + mpHeal);
          st.player.mp = playerEnt.mp;
        }

        if (!isUlt) {
          playerEnt.ultGauge = Math.min(
            100,
            (playerEnt.ultGauge || 0) + (isSkill ? 14 : 6)
          );
        }

        // 通常攻撃の弾道・斬撃可視化
        if (!isSkill) {
          const ang = Math.atan2(en.y - playerEnt.y, en.x - playerEnt.x);
          const dist = Math.max(1, Math.hypot(en.x - playerEnt.x, en.y - playerEnt.y));
          const isPhys = ["blade", "berserker", "aegis", "rogue", "reaper"].includes(jobId);
          floorData.projectiles.push({
            x: playerEnt.x + Math.cos(ang) * 10,
            y: playerEnt.y + Math.sin(ang) * 10,
            vx: Math.cos(ang) * 420,
            vy: Math.sin(ang) * 420,
            dmg: 0,
            color: getElemColorHex(eff.elem),
            life: Math.max(0.1, Math.min(0.28, dist / 420)),
            kind: isPhys ? "phys" : "magic"
          });
        }

        ctx.spawnBurst(
          en.x,
          en.y,
          isUlt ? "#facc15" : isSkill ? getElemColorHex(eff.elem) : "#ffd166",
          isUlt ? 16 : isSkill ? 10 : 5
        );

        const dmgLabel =
          (elemMult > 1.05 ? "WEAK " : "") +
          `-${totalDmg}` +
          (anyCrit ? "!" : "") +
          (eff.hits > 1 ? `(${eff.hits}連)` : "");
        ctx.addFloatingText(
          en.x,
          en.y - 12,
          dmgLabel,
          isUlt
            ? "#fde047"
            : elemMult > 1.05
              ? "#fb923c"
              : anyCrit
                ? "#facc15"
                : isSkill
                  ? "#e0aaff"
                  : "#ffe66d"
        );
      });

      if (isSkill || isUlt) {
        ctx.pushLog(`${st.player.name}の「${skillName}」発動！`);
      }
    } else {
      const ang = playerEnt.facingAngle;
      floorData.projectiles.push({
        x: playerEnt.x + Math.cos(ang) * 16,
        y: playerEnt.y + Math.sin(ang) * 16,
        vx: Math.cos(ang) * 280,
        vy: Math.sin(ang) * 280,
        dmg: Math.max(5, Math.round(baseStat * mult * 0.85)),
        color: isUlt ? "#facc15" : isSkill ? "#c084fc" : "#7dd3fc",
        life: 0.45,
        kind: "magic"
      });
    }

    cleanupDefeatedEnemies(ctx);
  }

  // =========================================================
  // 7. AUTOフル発動（技1〜4・特殊技・奥義＋回復）
  // =========================================================
  function tryAutoPlayerCombat(ctx, target, bestDist, atkRange) {
    const playerEnt = ctx.getPlayer();
    const followerEnts = ctx.getFollowers();
    const st = STATE.get();
    const job = STATE.getJob(st.player.jobId);
    const tier = st.player.jobTier || 1;
    const mpMult = hasHeroPassive(st, "frost", 50) ? 0.85 : 1.0;

    // 1. 回復・蘇生スキルを味方のHP状況に応じて優先発動
    const allAllies = [playerEnt, ...followerEnts];
    const hasDead = allAllies.some((u) => u.hp <= 0);
    const lowHpAlly = allAllies.some(
      (u) => u.hp > 0 && u.hp / Math.max(1, u.maxHp) < 0.72
    );

    if (hasDead || lowHpAlly) {
      for (let i = 0; i < 4; i++) {
        if ((playerEnt.skillCooldowns[i] || 0) > 0) continue;
        const sk = resolvePlayerSkillDef(job, st.player.jobId, tier, false, i);
        const eff = parseSkillEffect(sk, st.player.jobId);
        const cost = Math.round((sk.mp != null ? Number(sk.mp) : 12) * mpMult);
        if (playerEnt.mp < cost) continue;
        if ((hasDead && eff.isRevive) || (lowHpAlly && eff.isHeal)) {
          performAttack(ctx, true, i);
          return;
        }
      }
    }

    if (!target || bestDist > atkRange) return;

    // 2. 奥義（SP100%＆CT0）を最優先フル発動
    if ((playerEnt.ultGauge || 0) >= 100 && (playerEnt.ultCooldown || 0) <= 0) {
      performAttack(ctx, true, 4);
      return;
    }

    // 3. 技4（特殊技）→ 技3 → 技2 → 技1 の順に発動可能なスキルをフル発動
    for (let i = 3; i >= 0; i--) {
      if ((playerEnt.skillCooldowns[i] || 0) > 0) continue;
      const sk = resolvePlayerSkillDef(job, st.player.jobId, tier, false, i);
      const eff = parseSkillEffect(sk, st.player.jobId);
      if (eff.isRevive || eff.isHeal) continue;
      const cost = Math.round((sk.mp != null ? Number(sk.mp) : 12) * mpMult);
      if (playerEnt.mp >= cost) {
        performAttack(ctx, true, i);
        return;
      }
    }

    // 4. 通常攻撃
    if (playerEnt.atkCooldown <= 0) {
      performAttack(ctx, false, 0);
    }
  }

  // =========================================================
  // 8. 同行英霊のAI・棺桶同行・スキル発動（召喚対応）
  // =========================================================
  function updateFollowers(ctx, dt) {
    const playerEnt = ctx.getPlayer();
    const followerEnts = ctx.getFollowers();
    const floorData = ctx.getFloorData();
    const st = STATE.get();
    const leadUnit = getAliveLeadUnit(ctx);

    followerEnts.forEach((f, idx) => {
      if (f.reviveFxTimer > 0) f.reviveFxTimer = Math.max(0, f.reviveFxTimer - dt);

      // 戦闘不能時は棺桶姿で生存メンバーの後ろを同行
      if (f.hp <= 0) {
        updateCoffinFollowing(ctx, f, leadUnit, idx, dt);
        return;
      }
      f.isCoffin = false;
      f.atkCooldown = Math.max(0, f.atkCooldown - dt);

      // バフ・リジェネ・状態異常経過
      tickUnitBuffsAndStatuses(ctx, f, dt);

      const jId = f.jobId || "";
      const spEqMap = (st.spiritEquips && st.spiritEquips[f.id]) || {};
      const hasShield = Boolean(spEqMap["盾"]);
      const roleType =
        jId === "aegis"
          ? "tank"
          : ["blade", "berserker", "rogue", "reaper"].includes(jId) ||
              (jId === "priest" && hasShield)
            ? "front"
            : "back";

      const nearest = findNearestEnemy(floorData, leadUnit.x, leadUnit.y, 280);
      let goalX, goalY;

      if (playerEnt.hp <= 0 && nearest) {
        const angFromEn = Math.atan2(f.y - nearest.y, f.x - nearest.x);
        const keepDist = roleType === "back" ? 130 : 28;
        goalX = nearest.x + Math.cos(angFromEn) * keepDist;
        goalY = nearest.y + Math.sin(angFromEn) * keepDist;
      } else if (nearest) {
        const angPtoE = Math.atan2(nearest.y - leadUnit.y, nearest.x - leadUnit.x);
        if (roleType === "tank") {
          goalX = nearest.x - Math.cos(angPtoE) * 22;
          goalY = nearest.y - Math.sin(angPtoE) * 22;
        } else if (roleType === "front") {
          const flank = (idx % 2 === 0 ? 1 : -1) * 0.95;
          goalX = nearest.x - Math.cos(angPtoE + flank) * 48;
          goalY = nearest.y - Math.sin(angPtoE + flank) * 48;
        } else {
          const spread = (idx - 1) * 0.72;
          goalX = nearest.x - Math.cos(angPtoE + spread) * 140;
          goalY = nearest.y - Math.sin(angPtoE + spread) * 140;
        }
      } else {
        if (roleType === "tank") {
          goalX = leadUnit.x + Math.cos(leadUnit.facingAngle || 0) * 72;
          goalY = leadUnit.y + Math.sin(leadUnit.facingAngle || 0) * 72;
        } else if (roleType === "front") {
          const side = (idx % 2 === 0 ? 1 : -1) * 1.15;
          goalX = leadUnit.x + Math.cos((leadUnit.facingAngle || 0) + side) * 58;
          goalY = leadUnit.y + Math.sin((leadUnit.facingAngle || 0) + side) * 58;
        } else {
          const backAng = (leadUnit.facingAngle || 0) + Math.PI + (idx - 1) * 0.75;
          goalX = leadUnit.x + Math.cos(backAng) * 68;
          goalY = leadUnit.y + Math.sin(backAng) * 68;
        }
      }

      const dToLead = Math.hypot(leadUnit.x - f.x, leadUnit.y - f.y);
      if (leadUnit !== f && dToLead > 195) {
        f.x = (Math.floor(leadUnit.x / ctx.TILE) + 0.5) * ctx.TILE;
        f.y = (Math.floor(leadUnit.y / ctx.TILE) + 0.5) * ctx.TILE;
        f.stuckTime = 0;
      } else {
        const dToGoal = Math.hypot(goalX - f.x, goalY - f.y);
        if (dToGoal > 10) {
          const fwp = ctx.findNextWaypoint(f.x, f.y, goalX, goalY);
          const fAng = Math.atan2(fwp.y - f.y, fwp.x - f.x);
          f.facingAngle = fAng;
          ctx.tryMoveWithDetour(f, fAng, 142 * Math.max(1.0, f.spd) * dt);
        }
        f.stuckTime = (f.stuckTime || 0) + dt;
        if (f.stuckTime >= 0.5) {
          if (Math.hypot(f.x - f.lastX, f.y - f.lastY) < 5) {
            const tileCenterX = (Math.floor(f.x / ctx.TILE) + 0.5) * ctx.TILE;
            const tileCenterY = (Math.floor(f.y / ctx.TILE) + 0.5) * ctx.TILE;
            if (ctx.isWalkable(tileCenterX, tileCenterY, f.radius)) {
              f.x = tileCenterX;
              f.y = tileCenterY;
            }
          }
          f.lastX = f.x;
          f.lastY = f.y;
          f.stuckTime = 0;
        }
      }

      if (Array.isArray(f.skillCooldowns)) {
        for (let si = 0; si < f.skillCooldowns.length; si++) {
          f.skillCooldowns[si] = Math.max(0, (f.skillCooldowns[si] || 0) - dt);
        }
      }

      if (f.atkCooldown > 0) return;

      const learnedSkills = (f.skills || []).filter((sk) => f.lv >= (sk.lv || 1));
      const allAllies = [playerEnt, ...followerEnts];

      // 1. 蘇生／回復スキル優先チェック
      for (let si = 0; si < learnedSkills.length; si++) {
        if ((f.skillCooldowns[si] || 0) > 0) continue;
        const sk = learnedSkills[si];
        const eff = parseSkillEffect(sk, f.jobId);
        if (eff.isRevive) {
          const dead = allAllies.find((u) => u.hp <= 0);
          if (dead) {
            f.skillCooldowns[si] = Number(sk.ct) || 14.0;
            f.atkCooldown = 0.9;
            reviveUnitFromCoffin(
              ctx,
              dead,
              1.0,
              `${f.name}の「${sk.name}」で${dead.name || st.player.name}を蘇生！`
            );
            triggerSkillFx(ctx, f, dead.x, dead.y, sk, eff, false, true, f.star, []);
            return;
          }
        }
        if (eff.isHeal) {
          const needHeal = allAllies.some(
            (u) => u.hp > 0 && u.hp / Math.max(1, u.maxHp) < 0.78
          );
          if (needHeal) {
            f.skillCooldowns[si] = Number(sk.ct) || 6.0;
            f.atkCooldown = 0.9;
            const healAmt = Math.max(8, Math.round(f.atk * Math.max(1.2, eff.baseMult)));
            const aliveAllies = allAllies.filter((u) => u.hp > 0);
            const targets = eff.isSingleHeal
              ? [aliveAllies.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]]
              : aliveAllies;
            targets.forEach((ally) => {
              if (!ally) return;
              ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
              if (ally === playerEnt) st.player.hp = playerEnt.hp;
              ctx.addFloatingText(ally.x, ally.y - 14, `+${healAmt}`, "#4ade80");
            });
            const focus = targets[0] || f;
            triggerSkillFx(ctx, f, focus.x, focus.y, sk, eff, false, true, f.star, []);
            ctx.pushLog(`${f.name}の「${sk.name}」！（HP+${healAmt}）`);
            return;
          }
        }
      }

      // 2. 攻撃・召喚・バフスキル or 通常攻撃
      const nearEn = findNearestEnemy(floorData, f.x, f.y, roleType === "back" ? 185 : 120);
      if (!nearEn) return;

      const readyIdx = learnedSkills.findIndex((sk, si) => {
        if ((f.skillCooldowns[si] || 0) > 0) return false;
        const eff = parseSkillEffect(sk, f.jobId);
        return !eff.isHeal && !eff.isRevive;
      });

      if (readyIdx >= 0) {
        const sk = learnedSkills[readyIdx];
        const eff = parseSkillEffect(sk, f.jobId);
        f.skillCooldowns[readyIdx] = Number(sk.ct) || 5.5;
        f.atkCooldown = 0.85;

        // 召喚スキルならフィールドへ常駐展開
        if (eff.summonId) {
          spawnSummonUnit(ctx, f, eff.summonId, eff.summonDur);
        }

        // バフ適用
        if (eff.atkUp > 0 || eff.defUp > 0 || eff.dmgCut > 0 || eff.shieldPct > 0) {
          const bTargets = eff.isPtBuff ? allAllies : [f];
          bTargets.forEach((u) => {
            if (!u || u.hp <= 0) return;
            if (eff.atkUp > 0) applyAllyBuff(u, "atkUp", eff.buffDur, eff.atkUp);
            if (eff.defUp > 0) applyAllyBuff(u, "defUp", eff.buffDur, eff.defUp);
            if (eff.dmgCut > 0) applyAllyBuff(u, "dmgCut", eff.buffDur, eff.dmgCut);
            if (eff.shieldPct > 0) {
              u.shield = Math.max(u.shield || 0, Math.round(u.maxHp * eff.shieldPct));
            }
          });
        }

        if (!eff.isBuffOnly) {
          const shapeRes = collectTargetsByShape(
            floorData,
            f,
            eff.shape,
            eff.scale,
            Math.atan2(nearEn.y - f.y, nearEn.x - f.x)
          );
          const targets = shapeRes.targets.length ? shapeRes.targets : [nearEn];
          triggerSkillFx(
            ctx,
            f,
            shapeRes.anchorX,
            shapeRes.anchorY,
            sk,
            eff,
            sk.category === "ultimate",
            true,
            f.star,
            shapeRes.scatterPoints
          );

          targets.forEach((tEn) => {
            const tpl = tEn.isBoss
              ? DATA.bosses.find((b) => b.id === tEn.tplId)
              : tEn.isRareMob
                ? (DATA.rareMobs || []).find((m) => m.id === tEn.tplId)
                : DATA.mobs.find((m) => m.id === tEn.tplId);
            const elemMult = getElementMultiplier(eff.elem, tpl && tpl.elem ? tpl.elem : "none");
            const baseStat = eff.useDefScale ? f.def || f.atk : f.atk;
            let totalDmg = 0;
            for (let h = 0; h < eff.hits; h++) {
              totalDmg += Math.max(
                2,
                Math.round(baseStat * eff.baseMult * elemMult - tEn.def * 0.4)
              );
            }
            tEn.hp -= totalDmg;
            eff.statuses.forEach((stInfo) => {
              applyStatus(tEn, stInfo.key, stInfo.dur, stInfo.stacks, f.jobId);
            });
            const ls = eff.lifesteal + (f.traitLifesteal || 0);
            if (ls > 0) {
              f.hp = Math.min(f.maxHp, f.hp + Math.max(1, Math.round(totalDmg * ls)));
            }
            ctx.addFloatingText(
              tEn.x,
              tEn.y - 10,
              (elemMult > 1.05 ? "WEAK " : "") + `-${totalDmg}`,
              elemMult > 1.05 ? "#fb923c" : "#d8b4fe"
            );
          });
          ctx.pushLog(`${f.name}の「${sk.name}」！`);
          cleanupDefeatedEnemies(ctx);
        }
      } else {
        // 通常攻撃
        f.atkCooldown = 0.85;
        const dmg = Math.max(2, Math.round(f.atk - nearEn.def * 0.4));
        nearEn.hp -= dmg;
        if (f.traitLifesteal > 0) {
          f.hp = Math.min(f.maxHp, f.hp + Math.max(1, Math.round(dmg * f.traitLifesteal)));
        }
        const fIsMelee = ["blade", "berserker", "rogue", "aegis", "reaper"].includes(f.jobId);
        const fElem = getJobElement(f.jobId);
        const fDist = Math.max(1, Math.hypot(nearEn.x - f.x, nearEn.y - f.y));
        floorData.projectiles.push({
          x: f.x,
          y: f.y,
          vx: ((nearEn.x - f.x) / fDist) * 340,
          vy: ((nearEn.y - f.y) / fDist) * 340,
          dmg: 0,
          color: getElemColorHex(fElem),
          life: Math.min(0.24, fDist / 340),
          kind: fIsMelee ? "phys" : "magic"
        });
        ctx.addFloatingText(nearEn.x, nearEn.y - 10, `-${dmg}`, "#c4b5fd");
        cleanupDefeatedEnemies(ctx);
      }
    });
  }

  // =========================================================
  // 9. 味方のバフ・リジェネ・状態異常経過
  // =========================================================
  function tickUnitBuffsAndStatuses(ctx, unit, dt) {
    const st = STATE.get();
    if (unit.passiveNotice && unit.passiveNotice.timer > 0) {
      unit.passiveNotice.timer = Math.max(0, unit.passiveNotice.timer - dt);
    }
    if (unit.buffs) {
      Object.keys(unit.buffs).forEach((k) => {
        const b = unit.buffs[k];
        b.time -= dt;
        if (k === "regen" && unit.hp > 0) {
          unit.hp = Math.min(unit.maxHp, unit.hp + unit.maxHp * b.value * dt);
          if (unit === ctx.getPlayer()) st.player.hp = unit.hp;
        }
        if (b.time <= 0) delete unit.buffs[k];
      });
    }
    if (unit.statuses) {
      Object.keys(unit.statuses).forEach((k) => {
        const s = unit.statuses[k];
        s.time -= dt;
        if ((k === "burn" || k === "poison") && unit.hp > 0) {
          const dot = unit.maxHp * 0.012 * (s.stacks || 1) * dt;
          unit.hp = Math.max(1, unit.hp - dot);
          if (unit === ctx.getPlayer()) st.player.hp = unit.hp;
        }
        if (s.time <= 0) delete unit.statuses[k];
      });
    }
  }

  // =========================================================
  // 10. 敵AI（通常攻撃可視化・赤予兆4形状・ボスローテ・発狂）
  // =========================================================
  function buildEnemyTelegraph(en, sk, targetEnt) {
    const shape = sk.shape || "circle";
    const mPct = String(sk.desc || "").match(/ATK(\d+)%/);
    const mult = mPct ? Number(mPct[1]) / 100 : 1.85;
    const dur = Number(sk.telegraph) || 1.5;
    const ang = Math.atan2(targetEnt.y - en.y, targetEnt.x - en.x);
    const eff = parseSkillEffect(sk, "");

    const tg = {
      name: sk.name,
      shape,
      x: en.x,
      y: en.y,
      angle: ang,
      radius: en.isBoss ? (sk.scale === "L" ? 118 : 88) : 68,
      length: en.isBoss ? 220 : 155,
      width: 48,
      points: [],
      total: dur,
      time: dur,
      mult,
      statuses: eff.statuses,
      knockback: eff.knockback,
      mpDrain: eff.mpDrain,
      fxId: sk.fxId || null,
      scale: sk.scale || (en.isBoss ? "L" : "M")
    };

    if (shape === "scatter") {
      const count = sk.scale === "L" ? 6 : 5;
      for (let i = 0; i < count; i++) {
        if (i === 0) {
          tg.points.push({ x: targetEnt.x, y: targetEnt.y, r: 44 });
        } else {
          tg.points.push({
            x: targetEnt.x + (Math.random() - 0.5) * 180,
            y: targetEnt.y + (Math.random() - 0.5) * 180,
            r: 44
          });
        }
      }
    }
    return tg;
  }

  function isUnitInsideTelegraph(u, tg) {
    if (!u || u.hp <= 0) return false;
    if (tg.shape === "line") {
      const x2 = tg.x + Math.cos(tg.angle) * tg.length;
      const y2 = tg.y + Math.sin(tg.angle) * tg.length;
      return distPointToSegment(u.x, u.y, tg.x, tg.y, x2, y2) <= tg.width / 2 + u.radius;
    }
    if (tg.shape === "cone") {
      const d = Math.hypot(u.x - tg.x, u.y - tg.y);
      if (d > tg.radius + 32 + u.radius) return false;
      const a = Math.atan2(u.y - tg.y, u.x - tg.x);
      return angleDiff(a, tg.angle) <= (100 * Math.PI) / 360;
    }
    if (tg.shape === "scatter") {
      return (tg.points || []).some(
        (pt) => Math.hypot(u.x - pt.x, u.y - pt.y) <= (pt.r || 44) + u.radius
      );
    }
    return Math.hypot(u.x - tg.x, u.y - tg.y) <= tg.radius + u.radius;
  }

  function applyDamageToAlly(ctx, ally, en, rawAtkVal, statuses, knockback, mpDrain, labelPrefix) {
    const st = STATE.get();
    const playerEnt = ctx.getPlayer();
    const dbg = STATE.getDebugFlags ? STATE.getDebugFlags() : {};
    if (!ally || ally.hp <= 0) return;
    if (dbg.invincible || (ally.invulnTimer || 0) > 0) return;
    if (ally.buffs && ally.buffs.immortal) {
      ctx.addFloatingText(ally.x, ally.y - 18, "不死！", "#fde047");
      return;
    }

    // 回避判定（ローグパッシブ＋バフ、上限65%）
    const isHero = ally === playerEnt;
    let eva = (ally.buffs && ally.buffs.evaUp ? ally.buffs.evaUp.value : 0);
    if (isHero) {
      if (hasHeroPassive(st, "rogue", 1)) eva += 0.08;
      if (hasHeroPassive(st, "rogue", 30)) eva += 0.2;
    }
    eva = Math.min(0.65, eva);
    if (eva > 0 && Math.random() < eva) {
      ctx.addFloatingText(ally.x, ally.y - 16, "回避！", "#38bdf8");
      // ローグP2：回避成功時ATK120%確定反撃
      if (isHero && hasHeroPassive(st, "rogue", 30) && en && en.hp > 0) {
        const rDmg = Math.max(4, Math.round(playerEnt.atk * 1.2 - en.def * 0.35));
        en.hp -= rDmg;
        ctx.addFloatingText(en.x, en.y - 16, `見切り-${rDmg}`, "#fde047");
        cleanupDefeatedEnemies(ctx);
      }
      return;
    }

    const defBuff = ally.buffs && ally.buffs.defUp ? 1 + ally.buffs.defUp.value : 1.0;
    const dmgCut =
      (ally.buffs && ally.buffs.dmgCut ? ally.buffs.dmgCut.value : 0) +
      (isHero && hasHeroPassive(st, "aegis", 30) ? 0.15 : 0);
    let dmg = Math.max(
      1,
      Math.round((rawAtkVal - (ally.def || 10) * defBuff * 0.55) * Math.max(0.25, 1 - dmgCut))
    );

    // 結界（シールド）吸収
    if ((ally.shield || 0) > 0 && dmg > 0) {
      const blocked = Math.min(ally.shield, dmg);
      ally.shield -= blocked;
      dmg -= blocked;
      if (blocked > 0) {
        ctx.addFloatingText(ally.x, ally.y - 24, `BLOCK ${blocked}`, "#38bdf8");
      }
    }

    if (dmg > 0) {
      ally.hp = Math.max(0, ally.hp - dmg);
      if (isHero) st.player.hp = ally.hp;
      ctx.addFloatingText(ally.x, ally.y - 14, `${labelPrefix || ""}-${dmg}`, "#ff6b6b");

      // 反撃（アイギスP4／反撃バフ）
      const cPct =
        (ally.buffs && ally.buffs.counter ? ally.buffs.counter.value : 0) +
        (isHero && hasHeroPassive(st, "aegis", 70) ? 0.8 : 0);
      if (cPct > 0 && en && en.hp > 0) {
        const cDmg = Math.max(1, Math.round((ally.def || 10) * cPct));
        en.hp -= cDmg;
        ctx.addFloatingText(en.x, en.y - 14, `反撃-${cDmg}`, "#fde047");
        if (isHero && hasHeroPassive(st, "aegis", 70)) {
          [playerEnt, ...ctx.getFollowers()].forEach((u) => {
            if (u.hp > 0) {
              u.shield = Math.max(u.shield || 0, Math.round(u.maxHp * 0.05));
            }
          });
        }
        cleanupDefeatedEnemies(ctx);
      }
    }

    if (mpDrain > 0 && ally.mp != null) {
      ally.mp = Math.max(0, ally.mp - mpDrain);
      if (isHero) st.player.mp = ally.mp;
      ctx.addFloatingText(ally.x, ally.y - 26, `MP-${mpDrain}`, "#60a5fa");
    }
    if (Array.isArray(statuses)) {
      statuses.forEach((s) => applyAllyStatus(ally, s.key, s.dur, s.stacks));
    }
    if (knockback && en) {
      const kbAng = Math.atan2(ally.y - en.y, ally.x - en.x);
      ctx.tryMoveWithDetour(ally, kbAng, 22);
    }

    if (ally.hp === 0) {
      ally.isCoffin = true;
      ctx.pushLog(
        isHero
          ? `${st.player.name}が倒れ棺桶状態になった！ 生存中の英霊が戦い続けている……`
          : `${ally.name}が倒れ棺桶状態になった！`
      );
    }
  }

  function pickEnemyTarget(ctx, en) {
    const playerEnt = ctx.getPlayer();
    const followerEnts = ctx.getFollowers();
    // 棺桶状態（hp<=0）は敵ターゲットから完全除外
    const aliveAllies = [playerEnt, ...followerEnts].filter((u) => u.hp > 0);
    if (!aliveAllies.length) return null;

    // 砂塵ハイエナ：後衛優先
    if (en.tplId === "mob_waste_01") {
      const back = aliveAllies.find((u) =>
        ["pyro", "frost", "priest", "weaver", "summoner"].includes(
          u === playerEnt ? STATE.get().player.jobId : u.jobId
        )
      );
      if (back) return back;
    }

    // ヘイト（アイギス・タンク・挑発バフ優先）
    const st = STATE.get();
    let best = aliveAllies[0];
    let bestScore = -Infinity;
    aliveAllies.forEach((u) => {
      const d = Math.hypot(u.x - en.x, u.y - en.y);
      const jId = u === playerEnt ? st.player.jobId : u.jobId;
      let hate = 100 - d * 0.35;
      if (jId === "aegis") hate += 85;
      if (jId === "rogue") hate -= 55;
      if (u.buffs && u.buffs.hateUp) hate += u.buffs.hateUp.value * 90;
      if (hate > bestScore) {
        bestScore = hate;
        best = u;
      }
    });
    return best;
  }

  function updateEnemies(ctx, dt) {
    const floorData = ctx.getFloorData();
    const playerEnt = ctx.getPlayer();
    const followerEnts = ctx.getFollowers();

    floorData.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      if (en.lungeTimer > 0) en.lungeTimer = Math.max(0, en.lungeTimer - dt);

      // 状態異常ティック
      if (en.statuses) {
        Object.keys(en.statuses).forEach((k) => {
          const s = en.statuses[k];
          s.time -= dt;
          if (k === "burn" || k === "poison") {
            const tickMult = en.isBoss ? (k === "burn" ? 0.5 : 0.6) : 1.0;
            const dot = en.maxHp * 0.015 * (s.stacks || 1) * tickMult * dt;
            en.hp -= dot;
          }
          if (s.time <= 0) delete en.statuses[k];
        });
        if (en.hp <= 0) {
          cleanupDefeatedEnemies(ctx);
          return;
        }
      }

      if (en.statuses && (en.statuses.freeze || en.statuses.stun)) return;

      // ボスHP50%発狂
      if (en.isBoss && !en.enraged && en.hp / Math.max(1, en.maxHp) <= 0.5) {
        en.enraged = true;
        en.atk = Math.round(en.atk * 1.2);
        en.spd = (en.spd || 0.95) * 1.15;
        ctx.spawnBurst(en.x, en.y, "#ff4d6d", 20);
        showPassivePop(ctx, en, "発狂！");
        ctx.pushLog(`⚠ ${en.name}が発狂した！ 攻撃力×1.2・速度×1.15！`);
      }

      // 雑魚固有パッシブ（氷晶スケルトン・黒曜ヘルハウンド）
      if (en.tplId === "mob_ice_02" && !en.shieldUsed && en.hp / Math.max(1, en.maxHp) <= 0.5) {
        en.shieldUsed = true;
        en.shieldTimer = 6.0;
        showPassivePop(ctx, en, "氷の骨盾");
      }
      if (en.shieldTimer > 0) en.shieldTimer = Math.max(0, en.shieldTimer - dt);

      if (en.tplId === "mob_lava_02" && !en.enraged && en.hp / Math.max(1, en.maxHp) <= 0.3) {
        en.enraged = true;
        en.atk = Math.round(en.atk * 1.25);
        showPassivePop(ctx, en, "灼熱の昂ぶり");
      }

      // 赤予兆（テレグラフ4形状）カウントダウン＆着弾
      if (en.telegraph) {
        en.telegraph.time -= dt;
        if (en.telegraph.time <= 0) {
          const tg = en.telegraph;
          en.telegraph = null;
          ctx.spawnBurst(tg.x, tg.y, "#ff4d6d", 20);
          if (window.ABYSS_SKILL_FX) {
            const eTpl = en.isBoss
              ? DATA.bosses.find((b) => b.id === en.tplId)
              : DATA.mobs.find((m) => m.id === en.tplId);
            const tPos = ctx.worldToScreen(tg.x, tg.y);
            if (typeof window.ABYSS_SKILL_FX.playSkillFxV3 === "function") {
              window.ABYSS_SKILL_FX.playSkillFxV3({
                fromX: tPos.x,
                fromY: tPos.y,
                toX: tPos.x,
                toY: tPos.y,
                fxId: tg.fxId,
                shape: tg.shape,
                scale: tg.scale,
                elem: (eTpl && eTpl.elem) || "dark",
                isBoss: Boolean(en.isBoss),
                scatterPoints: (tg.points || []).map((p) => ctx.worldToScreen(p.x, p.y))
              });
            } else {
              window.ABYSS_SKILL_FX.playEnemySkillFx(
                tPos.x,
                tPos.y,
                Boolean(en.isBoss),
                (eTpl && eTpl.elem) || "dark"
              );
            }
          }

          [playerEnt, ...followerEnts].forEach((u) => {
            if (isUnitInsideTelegraph(u, tg)) {
              applyDamageToAlly(
                ctx,
                u,
                en,
                en.atk * tg.mult,
                tg.statuses,
                tg.knockback,
                tg.mpDrain,
                "直撃"
              );
            }
          });
          checkPartyWipe(ctx);
        }
        return;
      }

      const targetEnt = pickEnemyTarget(ctx, en);
      if (!targetEnt) return;

      const slowMult = en.statuses && en.statuses.slow ? (en.isBoss ? 0.85 : 0.75) : 1.0;
      en.atkCooldown = Math.max(0, en.atkCooldown - dt * slowMult);
      const dist = Math.hypot(targetEnt.x - en.x, targetEnt.y - en.y);
      if (dist >= 280) return;

      const eTpl = en.isBoss
        ? DATA.bosses.find((b) => b.id === en.tplId)
        : en.isRareMob
          ? (DATA.rareMobs || []).find((m) => m.id === en.tplId)
          : DATA.mobs.find((m) => m.id === en.tplId);

      // 遠距離型の判定
      const isRangedEnemy =
        (eTpl && eTpl.normalAtk && eTpl.normalAtk.kind === "magic") ||
        ["mob_lava_01", "mob_mystic_01", "boss_03", "boss_05", "boss_07", "boss_09"].includes(
          en.tplId
        );
      const atkStopDist = isRangedEnemy ? 135 : targetEnt.radius + en.radius + 8;

      if (dist > atkStopDist) {
        const ewp = ctx.findNextWaypoint(en.x, en.y, targetEnt.x, targetEnt.y);
        const ang = Math.atan2(ewp.y - en.y, ewp.x - en.x);
        ctx.tryMoveWithDetour(en, ang, 78 * (en.spd || 1.0) * slowMult * dt);
        return;
      }

      if (en.atkCooldown > 0) return;

      // ボス行動ローテ：通常×2 → 技1 → 技2 → 技3(予兆) → 技4(大技予兆)
      if (en.isBoss && eTpl && Array.isArray(eTpl.skills) && eTpl.skills.length >= 4) {
        const step = en.bossRotStep || 0;
        en.bossRotStep = (step + 1) % 6;
        if (step >= 2) {
          const sk = eTpl.skills[step - 2];
          if (sk) {
            if (sk.telegraph) {
              en.telegraph = buildEnemyTelegraph(en, sk, targetEnt);
              en.atkCooldown = Number(sk.ct) ? Math.min(3.5, Number(sk.ct) * 0.5) : 3.0;
              ctx.pushLog(`⚠ ${en.name}が「${sk.name}」の構え！（赤予兆注意）`);
              return;
            }
            // 即時発動ボス技（技1・技2）
            const eff = parseSkillEffect(sk, "");
            en.atkCooldown = 1.6;
            en.lungeTimer = 0.2;
            en.lungeAngle = Math.atan2(targetEnt.y - en.y, targetEnt.x - en.x);
            if (eff.dmgCut > 0 && eff.isBuffOnly) {
              en.shieldTimer = eff.buffDur;
              ctx.addFloatingText(en.x, en.y - 24, sk.name, "#38bdf8");
              ctx.pushLog(`${en.name}の「${sk.name}」！（被ダメ軽減）`);
              return;
            }
            const tPos = ctx.worldToScreen(targetEnt.x, targetEnt.y);
            if (window.ABYSS_SKILL_FX) {
              window.ABYSS_SKILL_FX.playEnemySkillFx(tPos.x, tPos.y, true, eTpl.elem || "dark");
            }
            applyDamageToAlly(
              ctx,
              targetEnt,
              en,
              en.atk * eff.baseMult,
              eff.statuses,
              eff.knockback,
              eff.mpDrain,
              ""
            );
            ctx.pushLog(`${en.name}の「${sk.name}」！`);
            checkPartyWipe(ctx);
            return;
          }
        }
      }

      // 雑魚ギミック予兆（深淵ガーディアン等）
      if (!en.isBoss && eTpl && Array.isArray(eTpl.skills)) {
        const tgSk = eTpl.skills.find((s) => s.telegraph);
        if (tgSk && Math.random() < 0.28) {
          en.telegraph = buildEnemyTelegraph(en, tgSk, targetEnt);
          en.atkCooldown = 3.2;
          ctx.pushLog(`⚠ ${en.name}が「${tgSk.name}」の構え！`);
          return;
        }
      }

      // 敵の通常攻撃（踏み込みモーション＋近接/遠距離FX可視化）
      en.atkCooldown = en.isBoss ? 1.15 : 1.35;
      const atkAng = Math.atan2(targetEnt.y - en.y, targetEnt.x - en.x);
      en.lungeTimer = 0.18;
      en.lungeAngle = atkAng;

      // 腐食ゴブリン：周囲同種でATK+10%
      let packBonus = 1.0;
      if (en.tplId === "mob_grass_02") {
        const nearSame = floorData.enemies.some(
          (o) => o !== en && o.hp > 0 && o.tplId === "mob_grass_02" && Math.hypot(o.x - en.x, o.y - en.y) < 120
        );
        if (nearSame) packBonus = 1.1;
      }

      // 視覚エフェクト（遠距離弾 or 近接斬撃弾道）
      const dSafe = Math.max(1, dist);
      floorData.projectiles.push({
        x: en.x + Math.cos(atkAng) * 10,
        y: en.y + Math.sin(atkAng) * 10,
        vx: ((targetEnt.x - en.x) / dSafe) * (isRangedEnemy ? 310 : 380),
        vy: ((targetEnt.y - en.y) / dSafe) * (isRangedEnemy ? 310 : 380),
        dmg: 0,
        color: isRangedEnemy ? "#c084fc" : "#fb7185",
        life: Math.min(0.25, dSafe / (isRangedEnemy ? 310 : 380)),
        kind: isRangedEnemy ? "enemy_magic" : "enemy_phys"
      });

      const extraStatuses = [];
      let extraMpDrain = 0;
      if (en.tplId === "mob_mystic_01") extraMpDrain = 10;
      else if (en.tplId === "mob_grass_02" && Math.random() < 0.25)
        extraStatuses.push({ key: "defBreak", dur: 5.0, stacks: 1 });
      else if (en.tplId === "mob_ice_01" && Math.random() < 0.25)
        extraStatuses.push({ key: "slow", dur: 5.0, stacks: 1 });
      else if (
        (en.tplId === "mob_lava_01" && Math.random() < 0.35) ||
        (en.tplId === "mob_lava_02" && Math.random() < 0.3)
      ) {
        extraStatuses.push({ key: "burn", dur: 6.0, stacks: 1 });
      }

      applyDamageToAlly(
        ctx,
        targetEnt,
        en,
        en.atk * packBonus,
        extraStatuses,
        false,
        extraMpDrain,
        ""
      );

      checkPartyWipe(ctx);
    });
  }

  function checkPartyWipe(ctx) {
    const playerEnt = ctx.getPlayer();
    const anyFollowerAlive = ctx.getFollowers().some((f) => f.hp > 0);
    if (playerEnt.hp <= 0 && !anyFollowerAlive) {
      ctx.handlePlayerDefeated();
    }
  }

  // =========================================================
  // 11. 撃破処理・パッシブ撃破連動・ドロップ・自動分解
  // =========================================================
  function rollConsumableDrop(chapter, isBoss) {
    const ch = Math.max(1, Number(chapter) || 1);
    const hpList = DATA.consumables.filter((c) => c.type === "hp").sort((a, b) => a.power - b.power);
    const mpList = DATA.consumables.filter((c) => c.type === "mp").sort((a, b) => a.power - b.power);
    const revList = DATA.consumables.filter((c) => c.type === "revive").sort((a, b) => a.power - b.power);

    const pickByChapter = (arr) => {
      if (!arr.length) return null;
      const tier = Math.min(arr.length - 1, Math.floor((ch - 1) / 3));
      const idx = Math.random() < 0.3 && tier + 1 < arr.length ? tier + 1 : tier;
      return arr[idx];
    };

    if (isBoss) {
      if (revList.length && Math.random() < 0.55) return pickByChapter(revList);
      return pickByChapter(hpList) || pickByChapter(mpList);
    }
    const r = Math.random();
    if (r < 0.08 && revList.length) return revList[0];
    if (r < 0.34 && mpList.length) return pickByChapter(mpList);
    return pickByChapter(hpList);
  }

  function tryAutoDecomposeEquip(eq) {
    if (!eq || eq.setId || eq.is_locked) return null;
    const st = STATE.get();
    const limitKey = (st.settings && st.settings.autoDecomposeRarity) || "none";
    if (limitKey === "none") return null;

    const rankMap = {
      common: 1,
      uncommon: 2,
      rare: 3,
      epic: 4,
      legendary: 5,
      mythic: 6
    };
    const eqRank = rankMap[eq.rarity] || 1;
    const limitRank = rankMap[limitKey] || 0;
    if (eqRank > limitRank) return null;
    const rObj = DATA.rarities.find((r) => r.key === eq.rarity) || DATA.rarities[0];
    const stones = Math.max(1, Math.round(2 * rObj.mult));
    const gold = Math.max(20, Math.round(40 * rObj.mult));
    st.currencies.stones += stones;
    st.currencies.gold += gold;
    return { stones, gold, rarityName: rObj.name };
  }

  function generateRandomEquip(chapter, isBoss) {
    const slot = DATA.equipSlots[Math.floor(Math.random() * DATA.equipSlots.length)];
    const rRoll = Math.random() * 100 + (isBoss ? 28 : 0) + chapter * 3.5;
    let rarity = DATA.rarities[0];
    if (rRoll > 112) rarity = DATA.rarities[5];
    else if (rRoll > 92) rarity = DATA.rarities[4];
    else if (rRoll > 72) rarity = DATA.rarities[3];
    else if (rRoll > 48) rarity = DATA.rarities[2];
    else if (rRoll > 24) rarity = DATA.rarities[1];

    const prefixes = ["深淵の", "黒曜の", "星辰の", "古の", "紅蓮の"];
    const prefix = rarity.name === "コモン" ? "" : prefixes[chapter % prefixes.length];

    let baseAtk = slot === "武器" ? 8 + chapter * 4 : slot === "腕" ? 3 + chapter * 2 : 0;
    let baseDef = slot === "武器" ? 0 : 6 + chapter * 3;
    const baseHp = 15 + chapter * 12;

    let weaponCategory = null;
    let hands = null;
    let shieldType = null;
    let armorType = null;
    let isStaff = false;
    let itemLabel = `${slot}具`;

    if (slot === "武器") {
      const weaponTemplates = [
        { label: "片手剣", category: "physical", hands: 1 },
        { label: "槍", category: "physical", hands: 1 },
        { label: "短剣", category: "physical", hands: 1 },
        { label: "両手剣", category: "physical", hands: 2 },
        { label: "両手斧", category: "physical", hands: 2 },
        { label: "大鎌", category: "physical", hands: 2 },
        { label: "片手杖", category: "magic", hands: 1 },
        { label: "片手メイス", category: "magic", hands: 1 },
        { label: "召喚具", category: "magic", hands: 1 },
        { label: "両手杖", category: "magic", hands: 2 },
        { label: "大魔導書", category: "magic", hands: 2 }
      ];
      const tpl = weaponTemplates[Math.floor(Math.random() * weaponTemplates.length)];
      weaponCategory = tpl.category;
      hands = tpl.hands;
      isStaff = tpl.category === "magic";
      itemLabel = tpl.label;
      if (hands === 2) baseAtk = Math.round(baseAtk * 1.25);
    } else if (slot === "盾") {
      shieldType = Math.random() < 0.5 ? "light" : "heavy";
      itemLabel = shieldType === "heavy" ? "大盾" : "小盾";
      if (shieldType === "heavy") baseDef = Math.round(baseDef * 1.2);
    } else if (slot === "鎧") {
      const armorTemplates = [
        { type: "heavy", label: "重鎧" },
        { type: "light", label: "軽鎧" },
        { type: "cloth", label: "魔導衣" }
      ];
      const tpl = armorTemplates[Math.floor(Math.random() * armorTemplates.length)];
      armorType = tpl.type;
      itemLabel = tpl.label;
    }

    return {
      uid: "eq_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name: `${prefix}${itemLabel}`,
      slot,
      rarity: rarity.key,
      enhance: 0,
      atk: baseAtk,
      def: baseDef,
      hp: baseHp,
      weaponCategory,
      hands,
      shieldType,
      isStaff,
      armorType
    };
  }

  function rollRandomOptions(count, allowSpecial) {
    const pool = Array.isArray(DATA.randomOptions24) ? DATA.randomOptions24 : [];
    const ops = [];
    const used = new Set();
    for (let i = 0; i < count && pool.length > 0; i++) {
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (used.has(cand.id)) continue;
      used.add(cand.id);
      const val = cand.min + Math.floor(Math.random() * (cand.max - cand.min + 1));
      ops.push({
        id: cand.id,
        label: cand.label.replace("X", String(val)),
        value: val,
        isSpecial: false
      });
    }
    if (allowSpecial && Array.isArray(DATA.specialOpRunes) && DATA.specialOpRunes.length) {
      const sp = DATA.specialOpRunes[Math.floor(Math.random() * DATA.specialOpRunes.length)];
      ops.push({ id: sp.id, label: sp.label, value: 1, isSpecial: true });
    }
    return ops;
  }

  function generateBossOrAbyssSetEquip(chapter, floorNum, forcedSlot) {
    const slot = forcedSlot || DATA.equipSlots[Math.floor(Math.random() * DATA.equipSlots.length)];
    const isEndless = Number(floorNum) >= 101;
    const serial = isEndless ? Math.max(1, Math.floor((Number(floorNum) - 101) / 10) + 1) : null;
    const setTpl = isEndless
      ? { id: "set_abyss_endless", name: "深淵の覇王" }
      : (DATA.bossSets || []).find((s) => s.chapter === Number(chapter)) ||
        (DATA.bossSets && DATA.bossSets[0]);
    if (!setTpl) return null;

    const ch = Math.max(1, Number(chapter) || 1);
    const tierBonus = isEndless ? 1 + serial * 0.25 : 1 + ch * 0.15;
    const baseAtk =
      slot === "武器"
        ? Math.round((16 + ch * 6) * tierBonus)
        : slot === "腕"
          ? Math.round((6 + ch * 3) * tierBonus)
          : 0;
    const baseDef = slot === "武器" ? 0 : Math.round((12 + ch * 5) * tierBonus);
    const baseHp = Math.round((40 + ch * 20) * tierBonus);
    const titleName = isEndless ? `${setTpl.name} #${serial}` : `${setTpl.name}`;

    return {
      uid: "eq_set_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name: `${titleName}・${slot}`,
      slot,
      rarity: isEndless ? "mythic" : "legendary",
      enhance: 0,
      atk: baseAtk,
      def: baseDef,
      hp: baseHp,
      setId: setTpl.id,
      setSerial: serial,
      randomOptions: rollRandomOptions(3, isEndless),
      is_locked: true
    };
  }

  function cleanupDefeatedEnemies(ctx) {
    const st = STATE.get();
    const floorData = ctx.getFloorData();
    const playerEnt = ctx.getPlayer();
    const survivors = [];
    const defeated = [];

    for (const en of floorData.enemies) {
      if (en.hp > 0) survivors.push(en);
      else defeated.push(en);
    }
    floorData.enemies = survivors;

    for (const en of defeated) {
      if (window.ABYSS_VFX) {
        const burstColor = en.isBoss
          ? 0xff2a55
          : en.isRareMob
            ? en.rareKind === "exp"
              ? 0x38bdf8
              : 0xfacc15
            : 0xfb7185;
        ctx.triggerVfxAt(
          en.x,
          en.y,
          burstColor,
          en.isBoss ? 48 : en.isRareMob ? 30 : 12,
          en.isBoss ? 180 : en.isRareMob ? 95 : 46
        );
        if (en.isBoss) {
          window.ABYSS_VFX.flash(0xff4d6d, 0.6);
          window.ABYSS_VFX.shake(14, 0.45);
          ctx.setHitStop(0.09);
        } else if (en.isRareMob) {
          window.ABYSS_VFX.flash(burstColor, 0.28);
          window.ABYSS_VFX.shake(6, 0.2);
        }
      }

      // 撃破トリガー系パッシブ
      if (hasHeroPassive(st, "berserker", 70) && playerEnt.hp > 0) {
        applyAllyBuff(playerEnt, "atkUp", 5.0, 0.2);
        applyAllyBuff(playerEnt, "spdUp", 5.0, 0.15);
        showPassivePop(ctx, playerEnt, "不屈の暴走");
      }
      if (hasHeroPassive(st, "pyro", 70) && en.statuses && en.statuses.burn) {
        const boomDmg = Math.max(8, Math.round(playerEnt.atk * 0.9));
        floorData.enemies.forEach((o) => {
          if (o.hp > 0 && Math.hypot(o.x - en.x, o.y - en.y) <= 115) {
            o.hp -= boomDmg;
            ctx.addFloatingText(o.x, o.y - 12, `起爆-${boomDmg}`, "#f97316");
          }
        });
        ctx.spawnBurst(en.x, en.y, "#f97316", 14);
      }
      if (hasHeroPassive(st, "weaver", 70) && en.statuses && Object.keys(en.statuses).length > 0) {
        floorData.enemies.forEach((o) => {
          if (o.hp > 0 && Math.hypot(o.x - en.x, o.y - en.y) <= 125) {
            Object.keys(en.statuses).forEach((sk) => {
              applyStatus(o, sk, en.statuses[sk].time, en.statuses[sk].stacks, "hero");
            });
          }
        });
      }
      // 草スライム死後粘液
      if (en.tplId === "mob_grass_01") {
        [playerEnt, ...ctx.getFollowers()].forEach((u) => {
          if (u.hp > 0 && Math.hypot(u.x - en.x, u.y - en.y) <= 95) {
            applyAllyStatus(u, "slow", 4.0, 1);
          }
        });
      }

      const mhMult = en.isMH ? CFG.rewards.monsterHouseMult : 1.0;
      const rareGoldMult = en.isRareMob ? en.goldMult || 1 : 1;
      const rareExpMult = en.isRareMob ? en.expMult || 1 : 1;
      const goldGain = Math.round(
        (en.isBoss ? 300 : 28) * (1 + (floorData.chapter - 1) * 0.35) * mhMult * rareGoldMult
      );
      const expGain = Math.round(
        (en.isBoss ? 180 : 26) * (1 + (floorData.chapter - 1) * 0.28) * mhMult * rareExpMult
      );
      st.currencies.gold += goldGain;

      if (en.isRareMob && en.stoneDrop > 0) {
        st.currencies.stones += en.stoneDrop;
        ctx.pushLog(
          `✦ ${en.name}撃破！ +${goldGain}G / +${expGain}EXP / 錬成石+${en.stoneDrop}`
        );
      } else if (en.isRareMob) {
        ctx.pushLog(`✦ ${en.name}撃破！ +${goldGain}G / +${expGain}EXP`);
      }

      if (!st.bestiaryKills) st.bestiaryKills = {};
      st.bestiaryKills[en.tplId] = (st.bestiaryKills[en.tplId] || 0) + 1;
      const lvUp = STATE.addExp(expGain);

      const soulChance = en.isBoss
        ? CFG.rewards.bossSoulChance
        : CFG.rewards.mobSoulChance;
      if (Math.random() * 100 < soulChance) {
        st.currencies.souls += 1;
        ctx.pushLog(`★ ${en.name}から英霊魂を1個獲得！`);
      }

      const potDropChance = en.isBoss ? 100 : en.isMH ? 48 : 38;
      if (Math.random() * 100 < potDropChance) {
        const pot = rollConsumableDrop(floorData.chapter, en.isBoss);
        if (pot) {
          st.consumables[pot.id] = (st.consumables[pot.id] || 0) + 1;
          ctx.pushLog(`回復薬ドロップ：「${pot.name}」+1`);
        }
      }

      if (Math.random() * 100 < (en.isBoss ? 88 : 16)) {
        const dropped = generateRandomEquip(floorData.chapter, en.isBoss);
        const autoRes = tryAutoDecomposeEquip(dropped);
        if (autoRes) {
          ctx.pushLog(
            `[自動分解] ${dropped.name} → 石+${autoRes.stones} / +${autoRes.gold}G`
          );
        } else {
          st.equips.push(dropped);
          if (dropped.rarity === "legendary" || dropped.rarity === "mythic") {
            ctx.showRareDropCelebration(dropped.rarity, dropped.name);
            ctx.pushLog(`✦【希少獲得】${dropped.name}を入手！`);
          } else {
            ctx.pushLog(`装備入手：「${dropped.name}」`);
          }
        }
      }

      if (lvUp) {
        ctx.syncPartyEntities();
        ctx.pushLog(`レベルアップ！Lv.${st.player.level}（SP+3）`);
      }

      if (en.isBoss) {
        floorData.boss = null;
        if (ctx.isActive()) ctx.playDungeonBgm();
        const ch = ctx.calcChapterFromFloor(floorData.floor);
        const isFirstClear = !(st.progress.clearedChapters || []).includes(ch);
        const dropRate = isFirstClear ? 1.0 : 0.38;
        if (Math.random() < dropRate) {
          const setEq = generateBossOrAbyssSetEquip(floorData.chapter, floorData.floor);
          if (setEq) {
            st.equips.push(setEq);
            ctx.showRareDropCelebration("mythic", setEq.name);
            ctx.pushLog(`✦【セット武具獲得】${setEq.name}（自動分解保護）`);
          }
        }
        if (!isFirstClear) {
          const shardGain = floorData.floor >= 101 ? 2 : 1;
          st.currencies.abyssShards = (st.currencies.abyssShards || 0) + shardGain;
          ctx.pushLog(`深淵の欠片 +${shardGain}個を獲得！`);
        }
        ctx.handleBossDefeated(en);
      }
    }

    if (floorData.boss && floorData.boss.hp <= 0) {
      floorData.boss = null;
    }
  }

  // =========================================================
  // 12. AUTOアイテム支援＆手動消耗品使用
  // =========================================================
  function pickSmartConsumable(type, missingAmount, isEmergency) {
    const st = STATE.get();
    const candidates = DATA.consumables
      .filter((c) => c.type === type && (st.consumables[c.id] || 0) > 0)
      .sort((a, b) => a.power - b.power);
    if (!candidates.length) return null;
    if (isEmergency) return candidates[candidates.length - 1];
    const exactOrOver = candidates.find((c) => c.power >= missingAmount * 0.8);
    return exactOrOver || candidates[candidates.length - 1];
  }

  function runSmartAutoSupport(ctx, dt) {
    autoItemCooldown = Math.max(0, autoItemCooldown - dt);
    const st = STATE.get();
    const floorData = ctx.getFloorData();
    const playerEnt = ctx.getPlayer();
    const followerEnts = ctx.getFollowers();
    if (!st.settings.autoBattle || autoItemCooldown > 0) return;

    const isHighDanger =
      floorData.roomType === "boss" || floorData.roomType === "monsterHouse";

    // 0. 主人公棺桶＆生存英霊あり→復活薬自動蘇生
    if (playerEnt.hp <= 0 && followerEnts.some((f) => f.hp > 0)) {
      const revList = DATA.consumables
        .filter((c) => c.type === "revive" && (st.consumables[c.id] || 0) > 0)
        .sort((a, b) => a.power - b.power);
      if (revList.length > 0) {
        const chosenRev = isHighDanger ? revList[revList.length - 1] : revList[0];
        st.consumables[chosenRev.id] -= 1;
        autoItemCooldown = 2.8;
        reviveUnitFromCoffin(
          ctx,
          playerEnt,
          chosenRev.power,
          `[AUTO] 仲間が${chosenRev.name}で主人公を蘇生した！`
        );
        return;
      }
    }

    // 1. 棺桶状態の英霊→復活薬自動蘇生
    const fallenSpirit = followerEnts.find((f) => f.hp <= 0);
    if (fallenSpirit) {
      const revList = DATA.consumables
        .filter((c) => c.type === "revive" && (st.consumables[c.id] || 0) > 0)
        .sort((a, b) => a.power - b.power);
      if (revList.length > 0) {
        const chosenRev = isHighDanger ? revList[revList.length - 1] : revList[0];
        st.consumables[chosenRev.id] -= 1;
        autoItemCooldown = 2.8;
        reviveUnitFromCoffin(
          ctx,
          fallenSpirit,
          chosenRev.power,
          `[AUTO] ${fallenSpirit.name}に${chosenRev.name}を使用！`
        );
        return;
      }
    }

    // 2. 主人公HP回復
    const healThreshold = Math.max(
      0.2,
      Math.min(0.8, (Number(st.settings.autoHealThreshold) || 50) / 100)
    );
    const pHpRatio = playerEnt.hp / Math.max(1, playerEnt.maxHp);
    if (playerEnt.hp > 0 && pHpRatio <= healThreshold) {
      const pot = pickSmartConsumable(
        "hp",
        playerEnt.maxHp - playerEnt.hp,
        pHpRatio <= healThreshold * 0.5
      );
      if (pot) {
        st.consumables[pot.id] -= 1;
        playerEnt.hp = Math.min(playerEnt.maxHp, playerEnt.hp + pot.power);
        st.player.hp = playerEnt.hp;
        autoItemCooldown = 2.8;
        ctx.addFloatingText(playerEnt.x, playerEnt.y - 14, `HP+${pot.power}`, "#4ade80");
        ctx.pushLog(`[AUTO] ${pot.name}でHP回復`);
        return;
      }
    }

    // 3. 英霊HP回復
    const spiritThreshold = Math.max(0.15, healThreshold - 0.05);
    const injuredSpirit = followerEnts.find(
      (f) => f.hp > 0 && f.hp / Math.max(1, f.maxHp) <= spiritThreshold
    );
    if (injuredSpirit) {
      const pot = pickSmartConsumable(
        "hp",
        injuredSpirit.maxHp - injuredSpirit.hp,
        injuredSpirit.hp / Math.max(1, injuredSpirit.maxHp) <= 0.2
      );
      if (pot) {
        st.consumables[pot.id] -= 1;
        injuredSpirit.hp = Math.min(injuredSpirit.maxHp, injuredSpirit.hp + pot.power);
        autoItemCooldown = 2.8;
        ctx.addFloatingText(injuredSpirit.x, injuredSpirit.y - 14, `HP+${pot.power}`, "#4ade80");
        ctx.pushLog(`[AUTO] ${injuredSpirit.name}に${pot.name}を使用`);
        return;
      }
    }

    // 4. 主人公MP回復
    const pMpRatio = playerEnt.mp / Math.max(1, playerEnt.maxMp);
    if (playerEnt.hp > 0 && pMpRatio <= 0.25) {
      const mpPot = pickSmartConsumable("mp", playerEnt.maxMp - playerEnt.mp, false);
      if (mpPot) {
        st.consumables[mpPot.id] -= 1;
        playerEnt.mp = Math.min(playerEnt.maxMp, playerEnt.mp + mpPot.power);
        st.player.mp = playerEnt.mp;
        autoItemCooldown = 2.8;
        ctx.addFloatingText(playerEnt.x, playerEnt.y - 14, `MP+${mpPot.power}`, "#60a5fa");
        ctx.pushLog(`[AUTO] ${mpPot.name}でMP回復`);
      }
    }
  }

  function useConsumableInDungeon(ctx, potId) {
    const st = STATE.get();
    const playerEnt = ctx.getPlayer();
    const followerEnts = ctx.getFollowers();
    const cnt = st.consumables[potId] || 0;
    if (cnt <= 0) return false;
    const tpl = DATA.consumables.find((c) => c.id === potId);
    if (!tpl) return false;

    if (tpl.type === "revive") {
      const dead = [playerEnt, ...followerEnts].find((u) => u.hp <= 0);
      if (!dead) return false;
      st.consumables[potId] -= 1;
      reviveUnitFromCoffin(
        ctx,
        dead,
        tpl.power || 0.5,
        `${tpl.name}で${dead.name || st.player.name}を蘇生！`
      );
      ctx.updateHudDom();
      return true;
    }

    st.consumables[potId] -= 1;
    if (tpl.type === "hp") {
      playerEnt.hp = Math.min(playerEnt.maxHp, playerEnt.hp + tpl.power);
      st.player.hp = playerEnt.hp;
      ctx.addFloatingText(playerEnt.x, playerEnt.y - 14, `HP+${tpl.power}`, "#4ade80");
      ctx.pushLog(`${tpl.name}を使用（HP回復）`);
    } else if (tpl.type === "mp") {
      playerEnt.mp = Math.min(playerEnt.maxMp, playerEnt.mp + tpl.power);
      st.player.mp = playerEnt.mp;
      ctx.addFloatingText(playerEnt.x, playerEnt.y - 14, `MP+${tpl.power}`, "#60a5fa");
      ctx.pushLog(`${tpl.name}を使用（MP回復）`);
    }
    ctx.updateHudDom();
    return true;
  }

  // =========================================================
  // 13. Adminパネル検証用ヘルパー
  // =========================================================
  function debugCoffinOneSpirit(ctx) {
    const alive = ctx.getFollowers().find((f) => f.hp > 0);
    if (!alive) return false;
    alive.hp = 0;
    alive.isCoffin = true;
    ctx.pushLog(`[ADMIN] ${alive.name}を棺桶状態にしました`);
    return true;
  }

  function debugForceBossSkill(ctx, skillIdx) {
    const floorData = ctx.getFloorData();
    const boss = floorData.boss;
    if (!boss || boss.hp <= 0) return false;
    const bTpl = DATA.bosses.find((b) => b.id === boss.tplId);
    const sk = bTpl && bTpl.skills && bTpl.skills[skillIdx];
    if (!sk) return false;
    const target = pickEnemyTarget(ctx, boss) || ctx.getPlayer();
    boss.telegraph = buildEnemyTelegraph(boss, sk, target);
    ctx.pushLog(`[ADMIN] ボス技「${sk.name}」（形状:${boss.telegraph.shape}）を強制発動`);
    return true;
  }

  function debugSpawnSummon(ctx, summonId) {
    const playerEnt = ctx.getPlayer();
    return Boolean(spawnSummonUnit(ctx, playerEnt, summonId || "summon_spirit_king", 15));
  }

  function debugTestShapeFx(ctx, shape) {
    const playerEnt = ctx.getPlayer();
    const fakeSk = {
      name: `形状テスト(${shape})`,
      scale: shape === "scatter" ? "L" : "M",
      shape: shape || "line",
      elem: "fire",
      fxId: null
    };
    const eff = parseSkillEffect(fakeSk, "pyro");
    eff.shape = shape || "line";
    const res = collectTargetsByShape(ctx.getFloorData(), playerEnt, eff.shape, eff.scale, playerEnt.facingAngle);
    triggerSkillFx(ctx, playerEnt, res.anchorX, res.anchorY, fakeSk, eff, false, false, 0, res.scatterPoints);
    ctx.pushLog(`[ADMIN] 形状FXテスト実行：${eff.shape}`);
    return true;
  }

  window.ABYSS_DUNGEON_COMBAT = {
    SUMMON_META,
    getElementMultiplier,
    getJobElement,
    applyStatus,
    applyAllyBuff,
    applyAllyStatus,
    resolvePlayerSkillDef,
    parseSkillEffect,
    collectTargetsByShape,
    spawnSummonUnit,
    updateSummons,
    getAliveLeadUnit,
    reviveUnitFromCoffin,
    updateCoffinFollowing,
    performAttack,
    tryAutoPlayerCombat,
    updateFollowers,
    tickUnitBuffsAndStatuses,
    updateEnemies,
    cleanupDefeatedEnemies,
    rollConsumableDrop,
    tryAutoDecomposeEquip,
    generateRandomEquip,
    rollRandomOptions,
    generateBossOrAbyssSetEquip,
    runSmartAutoSupport,
    useConsumableInDungeon,
    debugCoffinOneSpirit,
    debugForceBossSkill,
    debugSpawnSummon,
    debugTestShapeFx
  };
})();
