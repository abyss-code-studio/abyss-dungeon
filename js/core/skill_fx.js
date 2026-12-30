/* =========================================================
   abyss -深淵のダンジョン- スキル・魔法・パッシブ個別FXエンジン (v3)
   ※通常攻撃＝控えめ / Lv30(2次)＝2段強化 / Lv70(3次)・奥義＝メテオ等 時間差多段合成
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
    shield: 0x60a5fa
  };

  function getElemColor(elem) {
    return COLORS[elem] || COLORS.phys;
  }

  function getVfx() {
    return window.ABYSS_VFX || null;
  }

  // 上空から時間差で降り注ぐメテオ・氷槍・天罰（上位魔法・3次職・奥義用）
  function fxMeteorShower(sx, sy, color, elem, count) {
    const vfx = getVfx();
    if (!vfx) return;
    const n = count || 4;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        const ox = sx + (Math.random() - 0.5) * 90;
        const oy = sy + (Math.random() - 0.5) * 56;
        if (elem === "fire") {
          vfx.spawnFlamePillar(
            ox,
            oy,
            0xf97316,
            0.55 + Math.random() * 0.25,
            0.36
          );
          vfx.spawnBurst(ox, oy, 0xfef08a, 10, 50, 180, 2.2, "glow");
        } else if (elem === "ice") {
          vfx.spawnBurst(ox, oy, 0x7dd3fc, 12, 60, 210, 2.4, "iceShard");
        } else if (elem === "holy") {
          vfx.spawnLightBeam(ox, 0xfef08a, 46, 0.34);
        } else {
          vfx.spawnLightning(ox, oy, color, 0.72, 0.22);
        }
        vfx.spawnRing(ox, oy, color, 6, 48, 0.26);
        vfx.spawnImpactStar(ox, oy, 0xffffff, 0.42, 0.2);
        if (i === n - 1) {
          vfx.spawnGroundCrack(sx, sy, color, 0.75, 0.9);
          vfx.shake(6.5, 0.2);
        }
      }, i * 110);
    }
  }

  // スラッシュ軌跡（斬撃・重撃）※Lv帯で本数とサイズが明確に進化
  function fxSlashArc(sx, sy, color, sizeScale, layers, isHeavy, shakePow) {
    const vfx = getVfx();
    if (!vfx) return;
    const count = Math.max(1, layers || 1);
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const ang = (Math.random() - 0.5) * 1.9 + i * 0.55;
        vfx.spawnSlash(
          sx + (Math.random() - 0.5) * 16,
          sy + (Math.random() - 0.5) * 16,
          i === 0 ? 0xffffff : color,
          sizeScale + i * 0.08,
          isHeavy,
          ang
        );
        vfx.spawnImpactStar(sx, sy, color, 0.28 + count * 0.06, 0.18);
      }, i * 65);
    }
    if (isHeavy) vfx.spawnGroundCrack(sx, sy, color, 0.55 + count * 0.08, 0.7);
    if (shakePow) vfx.shake(shakePow, 0.14);
  }

  // 属性別ヒット演出（サイズを控えめにしてキャラが攻撃している感を維持）
  function fxElementBurst(sx, sy, elem, powerTier) {
    const vfx = getVfx();
    if (!vfx) return;
    const c = getElemColor(elem);
    const tier = Math.max(1, Math.min(4, powerTier || 1));
    if (
      tier >= 3 &&
      (elem === "fire" || elem === "ice" || elem === "holy" || elem === "dark")
    ) {
      fxMeteorShower(sx, sy, c, elem, tier === 4 ? 5 : 3);
      return;
    }
    vfx.spawnRing(sx, sy, c, 5, 26 + tier * 14, 0.24 + tier * 0.04);
    vfx.spawnImpactStar(sx, sy, c, 0.24 + tier * 0.08, 0.2);
    if (elem === "fire") {
      vfx.spawnFlamePillar(sx, sy, 0xf97316, 0.32 + tier * 0.12, 0.32);
    } else if (elem === "ice") {
      vfx.spawnBurst(sx, sy, 0xbae6fd, 5 + tier * 3, 45, 150, 1.8, "iceShard");
    } else if (elem === "holy") {
      vfx.spawnLightBeam(sx, 0xfef08a, 30 + tier * 10, 0.28);
    } else if (elem === "dark") {
      vfx.spawnLightning(sx, sy, 0xc084fc, 0.48 + tier * 0.1, 0.2);
    } else {
      vfx.spawnBurst(sx, sy, c, 5 + tier * 3, 35, 120, 1.6, "glow");
    }
  }

  // 主人公スキル発動FX（Lv帯で明確に差別化）
  function playHeroSkillFx(sx, sy, jobId, elem, level, isUlt) {
    const lvTier = level >= 70 ? 3 : level >= 30 ? 2 : 1;
    const color = getElemColor(elem);

    if (isUlt) {
      fxMeteorShower(sx, sy, color, elem === "none" ? "dark" : elem, 6);
      fxSlashArc(sx, sy, color, 0.65, 3, true, 8);
      return;
    }

    switch (jobId) {
      case "blade":
      case "reaper":
        fxSlashArc(
          sx,
          sy,
          color,
          0.4 + lvTier * 0.09,
          lvTier,
          false,
          lvTier >= 2 ? 3.5 : 1.5
        );
        break;
      case "berserker":
        fxSlashArc(
          sx,
          sy,
          0xf97316,
          0.48 + lvTier * 0.1,
          lvTier,
          true,
          4 + lvTier
        );
        break;
      case "rogue":
        fxSlashArc(
          sx,
          sy,
          0xc084fc,
          0.36 + lvTier * 0.08,
          lvTier + 1,
          false,
          2
        );
        break;
      case "pyro":
      case "frost":
      case "weaver":
        fxElementBurst(sx, sy, elem, lvTier + 1);
        break;
      case "priest":
        fxMeteorShower(sx, sy, COLORS.heal, "holy", lvTier >= 3 ? 3 : 1);
        break;
      case "aegis":
        getVfx()?.spawnRing(sx, sy, COLORS.shield, 8, 48 + lvTier * 12, 0.34);
        break;
      case "summoner":
        fxMeteorShower(sx, sy, 0xd8b4fe, "dark", lvTier >= 2 ? 3 : 1);
        break;
      default:
        fxElementBurst(sx, sy, elem, lvTier);
        break;
    }
  }

  // 全40英霊スキル・通常攻撃FX（通常攻撃は極小・★3/★4スキルのみ派手）
  function playSpiritSkillFx(sx, sy, jobId, elem, star, isSkill) {
    const st = Math.max(1, Math.min(4, Number(star) || 1));
    const color = getElemColor(elem);
    if (!isSkill) {
      getVfx()?.spawnImpactStar(sx, sy, color, 0.18, 0.14);
      getVfx()?.spawnBurst(sx, sy, color, 3, 25, 75, 1.2, "glow");
      return;
    }
    if (
      st >= 4 &&
      ["pyro", "frost", "weaver", "summoner", "priest"].includes(jobId)
    ) {
      fxMeteorShower(sx, sy, color, elem === "none" ? "dark" : elem, 4);
    } else if (["blade", "berserker", "rogue", "reaper"].includes(jobId)) {
      fxSlashArc(
        sx,
        sy,
        color,
        0.36 + st * 0.08,
        st >= 3 ? 2 : 1,
        jobId === "berserker" && st >= 2,
        st >= 3 ? 2.5 : 0
      );
    } else {
      fxElementBurst(sx, sy, elem, st);
    }
  }

  function playEnemySkillFx(sx, sy, isBoss, elem) {
    if (isBoss) {
      fxMeteorShower(sx, sy, 0xff2a55, elem || "dark", 4);
    } else {
      fxElementBurst(sx, sy, elem || "dark", 1);
    }
  }

  function playWeaponAuraBurst(sx, sy, enhanceLv) {
    const vfx = getVfx();
    if (!vfx || enhanceLv < 6) return;
    const auraColors = {
      6: 0x38bdf8,
      7: 0xfacc15,
      8: 0xc084fc,
      9: 0xf43f5e,
      10: 0xfef08a
    };
    const c = auraColors[Math.min(10, enhanceLv)] || 0x38bdf8;
    vfx.spawnBurst(
      sx,
      sy,
      c,
      enhanceLv >= 9 ? 12 : 7,
      18,
      75,
      2.0,
      "smokePuff"
    );
    if (enhanceLv >= 9) vfx.spawnLightning(sx, sy, 0xf43f5e, 0.6, 0.22);
    if (enhanceLv >= 10) vfx.spawnImpactStar(sx, sy, 0xfef08a, 0.72, 0.32);
  }

  window.ABYSS_SKILL_FX = {
    COLORS,
    getElemColor,
    playHeroSkillFx,
    playSpiritSkillFx,
    playEnemySkillFx,
    playWeaponAuraBurst
  };
})();
