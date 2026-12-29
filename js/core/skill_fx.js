/* =========================================================
   abyss -深淵のダンジョン- スキル・魔法・パッシブ個別FXエンジン
   ※主人公10職(Lv帯進化) / 全40英霊(★1〜★4差別化) / ボス・雑魚FX
========================================================= */
(function () {
  const COLORS = {
    phys: 0xffffff,
    crit: 0xfacc15,
    fire: 0xf97316,
    ice: 0x38bdf8,
    holy: 0xfef08a,
    dark: 0xa855f7,
    heal: 0x4ade80,
    shield: 0x60a5fa,
    burn: 0xea580c,
    freeze: 0x0ea5e9,
    poison: 0x9333ea,
    slow: 0x2563eb,
    defBreak: 0xd97706,
    stun: 0xfde047
  };

  function getElemColor(elem) {
    return COLORS[elem] || COLORS.phys;
  }

  function getVfx() {
    return window.ABYSS_VFX || null;
  }

  // スラッシュ軌跡（斬撃・鎌・短剣）※Lv帯・★数で二重／三重に進化
  function fxSlashArc(sx, sy, color, size, layers, shakePow) {
    const vfx = getVfx();
    if (!vfx) return;
    const count = Math.max(1, layers || 1);
    for (let i = 0; i < count; i++) {
      const spread = size + i * 18;
      vfx.spawnRing(
        sx,
        sy,
        i === 0 ? 0xffffff : color,
        6,
        spread,
        0.24 + i * 0.06
      );
    }
    vfx.spawnBurst(
      sx,
      sy,
      color,
      10 + count * 6,
      80,
      240 + count * 40,
      2.8 + count * 0.4
    );
    if (shakePow) vfx.shake(shakePow, 0.16);
  }

  // 魔法陣＆光柱（回復・聖・召喚・★3/★4スキル・奥義）
  function fxMagicCircle(sx, sy, color, radius, withBeam, isStar4) {
    const vfx = getVfx();
    if (!vfx) return;
    vfx.spawnRing(sx, sy, color, 10, radius, 0.42);
    if (isStar4) {
      vfx.spawnRing(sx, sy, 0xfef08a, 4, radius * 1.28, 0.55);
      vfx.spawnRing(sx, sy, 0xff2a55, 8, radius * 0.8, 0.36);
      vfx.flash(0xff2a55, 0.32);
      vfx.shake(7, 0.22);
    }
    if (withBeam) {
      vfx.spawnLightBeam(sx, color, isStar4 ? 130 : 75, 0.48);
    }
    vfx.spawnBurst(
      sx,
      sy,
      color,
      isStar4 ? 32 : 16,
      60,
      260,
      isStar4 ? 3.8 : 3.0
    );
  }

  // 属性別ヒット演出（火炎爆発・氷晶破砕・闇霧・聖光）
  function fxElementBurst(sx, sy, elem, powerTier) {
    const vfx = getVfx();
    if (!vfx) return;
    const c = getElemColor(elem);
    const tier = Math.max(1, Math.min(4, powerTier || 1));
    vfx.spawnBurst(
      sx,
      sy,
      c,
      8 + tier * 7,
      50,
      170 + tier * 55,
      2.5 + tier * 0.45
    );
    vfx.spawnRing(sx, sy, c, 6, 36 + tier * 24, 0.28 + tier * 0.06);
    if (elem === "fire" && tier >= 2) {
      vfx.spawnBurst(sx, sy, 0xfef08a, 6 + tier * 3, 40, 140, 2.2);
    } else if (elem === "ice" && tier >= 2) {
      vfx.spawnRing(sx, sy, 0xe0f2fe, 10, 48 + tier * 20, 0.34);
    } else if (elem === "holy" && tier >= 2) {
      vfx.spawnLightBeam(sx, 0xfef08a, 45 + tier * 15, 0.38);
    } else if (elem === "dark" && tier >= 2) {
      vfx.spawnRing(sx, sy, 0x581c87, 14, 52 + tier * 22, 0.4);
    }
  }
  // 主人公スキル発動FX（職業ID × Lv帯 × 奥義）
  function playHeroSkillFx(sx, sy, jobId, elem, level, isUlt) {
    const lvTier = level >= 70 ? 3 : level >= 30 ? 2 : 1;
    const color = getElemColor(elem);

    if (isUlt) {
      fxMagicCircle(sx, sy, color, 130, true, true);
      fxSlashArc(sx, sy, color, 95, 3, 10);
      return;
    }

    switch (jobId) {
      case "blade":
      case "reaper":
        fxSlashArc(
          sx,
          sy,
          color,
          48 + lvTier * 18,
          lvTier,
          lvTier >= 2 ? 4.5 : 2.5
        );
        break;
      case "berserker":
        fxSlashArc(
          sx,
          sy,
          0xf97316,
          62 + lvTier * 20,
          lvTier,
          5 + lvTier * 1.5
        );
        fxElementBurst(sx, sy, "fire", lvTier);
        break;
      case "rogue":
        fxSlashArc(sx, sy, 0xc084fc, 44 + lvTier * 14, lvTier + 1, 3.0);
        break;
      case "pyro":
      case "frost":
      case "weaver":
        fxElementBurst(sx, sy, elem, lvTier + 1);
        if (lvTier >= 2)
          fxMagicCircle(sx, sy, color, 70 + lvTier * 15, lvTier >= 3, false);
        break;
      case "priest":
        fxMagicCircle(sx, sy, COLORS.heal, 75 + lvTier * 16, true, lvTier >= 3);
        break;
      case "aegis":
        fxMagicCircle(sx, sy, COLORS.shield, 68 + lvTier * 14, false, false);
        break;
      case "summoner":
        fxMagicCircle(sx, sy, 0xd8b4fe, 82 + lvTier * 16, true, lvTier >= 3);
        break;
      default:
        fxElementBurst(sx, sy, elem, lvTier);
        break;
    }
  }

  // 全40英霊スキル・通常攻撃FX（★1〜★4で格差演出）
  function playSpiritSkillFx(sx, sy, jobId, elem, star, isSkill) {
    const st = Math.max(1, Math.min(4, Number(star) || 1));
    const color = getElemColor(elem);
    const isStar4 = st >= 4;

    if (!isSkill) {
      fxElementBurst(sx, sy, elem, st >= 3 ? 2 : 1);
      return;
    }

    if (jobId === "priest") {
      fxMagicCircle(sx, sy, COLORS.heal, 52 + st * 14, st >= 3, isStar4);
    } else if (jobId === "aegis") {
      fxMagicCircle(sx, sy, COLORS.shield, 48 + st * 12, false, isStar4);
    } else if (["blade", "berserker", "rogue", "reaper"].includes(jobId)) {
      fxSlashArc(
        sx,
        sy,
        color,
        42 + st * 14,
        st >= 3 ? st - 1 : 1,
        st >= 4 ? 6 : st === 3 ? 3.5 : 0
      );
    } else {
      fxElementBurst(sx, sy, elem, st);
      if (st >= 3) fxMagicCircle(sx, sy, color, 58 + st * 14, isStar4, isStar4);
    }
  }

  // ボス・雑魚の予兆爆発／発狂FX
  function playEnemySkillFx(sx, sy, isBoss, elem) {
    const vfx = getVfx();
    if (!vfx) return;
    const color = isBoss ? 0xff2a55 : getElemColor(elem);
    fxElementBurst(sx, sy, elem || "dark", isBoss ? 4 : 2);
    if (isBoss) {
      vfx.spawnRing(sx, sy, 0xfde047, 14, 130, 0.45);
      vfx.flash(0xff2a55, 0.38);
      vfx.shake(11, 0.32);
    }
  }

  window.ABYSS_SKILL_FX = {
    COLORS,
    getElemColor,
    playHeroSkillFx,
    playSpiritSkillFx,
    playEnemySkillFx
  };
})();
