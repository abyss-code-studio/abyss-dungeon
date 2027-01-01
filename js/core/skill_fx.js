/* =========================================================
   abyss -深淵のダンジョン- スキル・魔法・パッシブ個別FXエンジン (v3.0)
   ※脱ポリゴン（PixiJS Sprite＋透過/黒背景画像）＆未配置FX自動フォールバック
   ※形状8パターン×規模S/M/L・独立弾道・職階格上げ・英霊★1〜★4格差・オンデマンド読込/解放
========================================================= */
(function () {
  const COLORS = {
    phys: 0xffffff,
    none: 0xe2e8f0,
    crit: 0xfacc15,
    fire: 0xf97316,
    ice: 0x38bdf8,
    holy: 0xfef08a,
    dark: 0xa855f7,
    heal: 0x4ade80,
    shield: 0x60a5fa,
    debuff: 0xc084fc,
    buff: 0xfde047
  };

  const HERO_FX_SLUG = {
    blade: "blade",
    berserker: "ber",
    pyro: "pyro",
    frost: "frost",
    aegis: "aegis",
    rogue: "rogue",
    priest: "priest",
    reaper: "reaper",
    weaver: "weaver",
    summoner: "sum"
  };

  const MOB_FX_SLUG = {
    mob_grass_01: "g1",
    mob_grass_02: "g2",
    mob_waste_01: "w1",
    mob_waste_02: "w2",
    mob_ice_01: "i1",
    mob_ice_02: "i2",
    mob_lava_01: "l1",
    mob_lava_02: "l2",
    mob_mystic_01: "m1",
    mob_mystic_02: "m2",
    mob_exp_s: "exp",
    mob_exp_m: "exp",
    mob_exp_l: "exp",
    mob_gold_s: "gld",
    mob_gold_m: "gld",
    mob_gold_l: "gld"
  };

  const COMMON_BASE_FX_URLS = [
    "assets/img/fx_revive_coffin.webp",
    "assets/img/fx_norm_phys.webp",
    "assets/img/fx_norm_magic.webp",
    "assets/img/fx_shape_line.webp",
    "assets/img/fx_shape_cone.webp"
  ];

  function getElemColor(elem) {
    if (!elem) return COLORS.phys;
    return COLORS[elem] || COLORS.phys;
  }

  function getVfx() {
    return window.ABYSS_VFX || null;
  }

  // fxId から正規アセットパスを自動解決
  function resolveFxUrl(fxId) {
    if (!fxId || typeof fxId !== "string") return "";
    if (fxId.includes("/") || fxId.endsWith(".webp") || fxId.endsWith(".png")) {
      return fxId;
    }
    if (fxId.startsWith("fx_h_")) {
      return `assets/img/fx/hero/${fxId}.webp`;
    }
    if (fxId.startsWith("fx_b_")) {
      return `assets/img/fx/boss/${fxId}.webp`;
    }
    if (fxId.startsWith("fx_m_")) {
      return `assets/img/fx/mob/${fxId}.webp`;
    }
    if (fxId.startsWith("fx_sp_")) {
      return `assets/img/fx/spirit/${fxId}.webp`;
    }
    if (
      fxId === "fx_revive_coffin" ||
      fxId === "fx_norm_phys" ||
      fxId === "fx_norm_magic" ||
      fxId === "fx_shape_line" ||
      fxId === "fx_shape_cone"
    ) {
      return `assets/img/${fxId}.webp`;
    }
    return `assets/img/${fxId}.webp`;
  }

  // 階層登場キャラのFXのみオンデマンド読込＆不要分を即メモリ解放
  function preloadFloorFx(info) {
    const vfx = getVfx();
    if (!vfx) return [];
    const data = info || {};
    const urls = new Set(COMMON_BASE_FX_URLS);

    // 主人公（現在の1職分のみ：8枚）
    const heroJobId = data.heroJobId || data.jobId || "";
    if (heroJobId) {
      const slug = HERO_FX_SLUG[heroJobId] || heroJobId;
      for (let i = 1; i <= 8; i++) {
        urls.add(resolveFxUrl(`fx_h_${slug}_${i}`));
      }
    }

    // 同行英霊（最大3体分のみ）
    const spiritList = Array.isArray(data.spiritIds)
      ? data.spiritIds
      : Array.isArray(data.spirits)
        ? data.spirits.map((s) => (typeof s === "string" ? s : s && s.id))
        : [];
    spiritList.forEach((spId) => {
      if (!spId) return;
      for (let i = 1; i <= 8; i++) {
        urls.add(resolveFxUrl(`fx_sp_${spId}_${i}`));
      }
    });

    // 当階層ボス（最大1体分：通常1＋スキル4）
    const bossId = data.bossId || (data.boss && data.boss.id) || "";
    if (bossId) {
      const m = String(bossId).match(/boss_(\d+)/);
      const num = m ? m[1].padStart(2, "0") : "";
      if (num) {
        urls.add(resolveFxUrl(`fx_b_${num}_norm`));
        for (let i = 1; i <= 4; i++) {
          urls.add(resolveFxUrl(`fx_b_${num}_${i}`));
        }
      }
    }

    // 当階層雑魚・レアモブ（2〜3種分のみ）
    const mobList = Array.isArray(data.mobIds)
      ? data.mobIds
      : Array.isArray(data.mobs)
        ? data.mobs.map((m) => (typeof m === "string" ? m : m && m.id))
        : [];
    mobList.forEach((mobId) => {
      if (!mobId) return;
      const slug = MOB_FX_SLUG[mobId];
      if (slug) {
        urls.add(resolveFxUrl(`fx_m_${slug}_1`));
        urls.add(resolveFxUrl(`fx_m_${slug}_2`));
      }
    });

    // 明示指定された追加FX ID
    const extraList = Array.isArray(data.fxIds)
      ? data.fxIds
      : Array.isArray(data.extraFxIds)
        ? data.extraFxIds
        : [];
    extraList.forEach((id) => {
      const u = resolveFxUrl(id);
      if (u) urls.add(u);
    });

    const keepUrls = Array.from(urls);
    if (typeof vfx.unloadUnusedDynamicTextures === "function") {
      vfx.unloadUnusedDynamicTextures(keepUrls);
    }
    if (typeof vfx.preloadDynamicTextures === "function") {
      vfx.preloadDynamicTextures(keepUrls);
    }
    return keepUrls;
  }

  // 固有FX（または共通ベースFX）の画像再生を試み、未配置・未読込時は false を返す
  function trySpawnImageFx(vfx, url, opts) {
    if (!vfx || !url || typeof vfx.spawnDynamicSprite !== "function") {
      return false;
    }
    return Boolean(vfx.spawnDynamicSprite(url, opts));
  }

  // 職階・レアリティによる見た目格上げ倍率＆演出段階を計算
  function computeVisualBoost(payload) {
    const p = payload || {};
    let mult = 1.0;
    let extraParticles = 0;
    let addMagicCircle = false;
    let addFlashStar = false;

    if (p.actorType === "hero" || p.isHero) {
      const tier = Math.max(1, Math.min(3, Number(p.jobTier) || 1));
      if (tier === 2) {
        mult = 1.15;
        extraParticles = 6;
      } else if (tier >= 3) {
        mult = 1.3;
        extraParticles = 12;
        addMagicCircle = true;
        addFlashStar = true;
      }
    } else if (p.actorType === "spirit" || p.star) {
      const st = Math.max(1, Math.min(4, Number(p.star) || 1));
      if (st === 1) {
        mult = 0.88;
        extraParticles = 0;
      } else if (st === 2) {
        mult = 1.0;
        extraParticles = 3;
      } else if (st === 3) {
        mult = 1.15;
        extraParticles = 7;
        addFlashStar = true;
      } else {
        mult = 1.28;
        extraParticles = 12;
        addMagicCircle = true;
        addFlashStar = true;
      }
    } else if (p.actorType === "boss" || p.isBoss) {
      mult = 1.2;
      extraParticles = 8;
    }

    return { mult, extraParticles, addMagicCircle, addFlashStar };
  }

  // 規模S/M/Lの基本係数（S:64〜96px / M:140〜200px / L:300px〜全画面）
  function getScaleConfig(scaleKey, isUlt) {
    const key = isUlt
      ? "L"
      : String(scaleKey || "S")
          .trim()
          .toUpperCase();
    if (key === "L") {
      return {
        key: "L",
        spriteScale: 0.72,
        ringR: 155,
        burstCount: 22,
        shakePow: 9.5,
        shakeDur: 0.28,
        chargeDelayMs: 200,
        flashAlpha: 0.36
      };
    }
    if (key === "M") {
      return {
        key: "M",
        spriteScale: 0.42,
        ringR: 88,
        burstCount: 11,
        shakePow: 2.5,
        shakeDur: 0.1,
        chargeDelayMs: 0,
        flashAlpha: 0
      };
    }
    return {
      key: "S",
      spriteScale: 0.24,
      ringR: 42,
      burstCount: 6,
      shakePow: 0,
      shakeDur: 0,
      chargeDelayMs: 0,
      flashAlpha: 0
    };
  }

  // 発動者→対象へ飛翔する独立弾道パーティクル（攻撃弾／回復光球／デバフ呪弾）
  function spawnProjectileTrail(vfx, fx, fy, tx, ty, color, elem, duration, count) {
    const dx = tx - fx;
    const dy = ty - fy;
    const dist = Math.hypot(dx, dy);
    if (dist < 14) return;
    const dur = Math.max(0.14, duration || 0.22);
    const steps = Math.max(3, Math.min(8, count || 5));
    const texKey =
      elem === "ice"
        ? "iceShard"
        : elem === "fire"
          ? "flameLick"
          : elem === "dark" || elem === "debuff"
            ? "smokePuff"
            : "glow";

    for (let i = 0; i < steps; i++) {
      const ratio = i / steps;
      setTimeout(() => {
        const px = fx + dx * ratio;
        const py = fy + dy * ratio;
        vfx.spawnBurst(px, py, color, 2, 12, 48, 1.35, texKey);
        if (i === 0) {
          vfx.spawnImpactStar(fx, fy, color, 0.22, 0.15);
        }
      }, Math.round(ratio * dur * 1000));
    }
  }

  // 属性別フォールバック着弾演出（固有FX未配置時でも見栄えを確保）
  function spawnElemImpactFallback(vfx, x, y, elem, color, scaleCfg, boost) {
    const r = Math.round(scaleCfg.ringR * boost.mult);
    const s = scaleCfg.spriteScale * boost.mult;
    vfx.spawnRing(x, y, color, 6, r, 0.26);
    vfx.spawnImpactStar(x, y, color, Math.min(1.1, s * 1.15), 0.22);

    if (elem === "fire") {
      vfx.spawnFlamePillar(x, y, 0xf97316, Math.min(1.15, s * 1.25), 0.36);
      vfx.spawnBurst(x, y, 0xfef08a, scaleCfg.burstCount, 45, 165, 2.0, "glow");
    } else if (elem === "ice") {
      vfx.spawnBurst(x, y, 0xbae6fd, scaleCfg.burstCount, 55, 185, 2.1, "iceShard");
    } else if (elem === "holy" || elem === "heal") {
      vfx.spawnLightBeam(x, color, Math.max(36, r * 0.72), 0.34);
      vfx.spawnBurst(x, y, color, scaleCfg.burstCount, 35, 130, 1.9, "glow");
    } else if (elem === "dark" || elem === "debuff") {
      vfx.spawnLightning(x, y, color, Math.min(1.1, s * 1.3), 0.24);
      vfx.spawnBurst(x, y, color, scaleCfg.burstCount, 40, 145, 2.0, "smokePuff");
    } else if (elem === "shield" || elem === "buff") {
      vfx.spawnMagicCircle(x, y, color, Math.max(46, r * 0.9), 0.55);
      vfx.spawnBurst(x, y, color, Math.max(6, scaleCfg.burstCount - 2), 30, 110, 1.8, "glow");
    } else {
      vfx.spawnSlash(x, y, color, Math.min(1.1, s * 1.35), scaleCfg.key !== "S");
      vfx.spawnBurst(x, y, color, scaleCfg.burstCount, 40, 150, 1.8, "glow");
    }
  }

  // 職階（2次・3次）・英霊★3/★4の見た目格上げエフェクトを上乗せ
  function applyVisualBoostOverlay(vfx, fx, fy, tx, ty, color, boost, scaleCfg) {
    if (boost.addMagicCircle) {
      vfx.spawnMagicCircle(fx, fy, color, scaleCfg.key === "L" ? 96 : 62, 0.55);
    }
    if (boost.addFlashStar) {
      vfx.spawnImpactStar(fx, fy, 0xffffff, 0.36, 0.22);
    }
    if (boost.extraParticles > 0) {
      vfx.spawnBurst(
        tx,
        ty,
        color,
        boost.extraParticles,
        40,
        155,
        1.75,
        "glow"
      );
    }
  }

  // 棺桶蘇生FX
  function playReviveFx(sx, sy) {
    const vfx = getVfx();
    if (!vfx) return;
    const usedImg = trySpawnImageFx(vfx, resolveFxUrl("fx_revive_coffin"), {
      x: sx,
      y: sy,
      color: 0xfef08a,
      scale: 0.48,
      endScaleX: 0.72,
      endScaleY: 0.72,
      duration: 0.55
    });
    vfx.spawnLightBeam(sx, 0xfef08a, 88, 0.52);
    vfx.spawnRing(sx, sy, 0x4ade80, 10, 96, 0.42);
    vfx.spawnImpactStar(sx, sy, 0xffffff, 0.62, 0.32);
    if (!usedImg) {
      vfx.spawnBurst(sx, sy, 0xfef08a, 18, 50, 180, 2.2, "glow");
    }
  }

  // =========================================================
  // v3.0 統合エントリ：playSkillFxV3(payload)
  // =========================================================
  function playSkillFxV3(payload) {
    const vfx = getVfx();
    if (!vfx || !payload) return;

    const fx = Number.isFinite(payload.fromX)
      ? payload.fromX
      : Number.isFinite(payload.casterX)
        ? payload.casterX
        : Number.isFinite(payload.sx)
          ? payload.sx
          : Number(payload.toX ?? payload.tx ?? 195);
    const fy = Number.isFinite(payload.fromY)
      ? payload.fromY
      : Number.isFinite(payload.casterY)
        ? payload.casterY
        : Number.isFinite(payload.sy)
          ? payload.sy
          : Number(payload.toY ?? payload.ty ?? 360);

    const tx = Number.isFinite(payload.toX)
      ? payload.toX
      : Number.isFinite(payload.targetX)
        ? payload.targetX
        : Number.isFinite(payload.tx)
          ? payload.tx
          : fx;
    const ty = Number.isFinite(payload.toY)
      ? payload.toY
      : Number.isFinite(payload.targetY)
        ? payload.targetY
        : Number.isFinite(payload.ty)
          ? payload.ty
          : fy;

    const role = String(payload.role || payload.kind || "attack").toLowerCase();
    if (role === "revive") {
      playReviveFx(tx, ty);
      return;
    }

    const elem = String(payload.elem || payload.element || "phys").toLowerCase();
    const shape = String(payload.shape || "single").toLowerCase();
    const isUlt = Boolean(payload.isUlt);
    const isNormal = Boolean(payload.isNormal || role === "normal");
    const scaleCfg = getScaleConfig(
      isNormal ? "S" : payload.scale || payload.size || "S",
      isUlt
    );
    const boost = computeVisualBoost(payload);

    let color = getElemColor(elem);
    if (role === "heal") color = COLORS.heal;
    else if (role === "shield") color = COLORS.shield;
    else if (role === "buff") color = elem === "holy" ? COLORS.holy : COLORS.buff;
    else if (role === "debuff" && (elem === "phys" || elem === "none")) {
      color = COLORS.debuff;
    }

    const fxUrl = payload.fxUrl || resolveFxUrl(payload.fxId || "");
    const angle = Number.isFinite(payload.angle)
      ? payload.angle
      : Math.atan2(ty - fy, tx - fx);

    // 1. 通常攻撃（控えめ・近接斬撃または魔力弾）
    if (isNormal) {
      const isMagic =
        elem === "fire" ||
        elem === "ice" ||
        elem === "holy" ||
        elem === "dark" ||
        payload.isMagic;
      const normUrl = resolveFxUrl(isMagic ? "fx_norm_magic" : "fx_norm_phys");
      if (isMagic) {
        spawnProjectileTrail(vfx, fx, fy, tx, ty, color, elem, 0.16, 3);
      }
      const drawn = trySpawnImageFx(vfx, fxUrl || normUrl, {
        x: tx,
        y: ty,
        color,
        rotation: angle,
        scale: 0.24 * boost.mult,
        endScaleX: 0.34 * boost.mult,
        endScaleY: 0.34 * boost.mult,
        duration: 0.2
      });
      if (!drawn) {
        if (isMagic) {
          vfx.spawnImpactStar(tx, ty, color, 0.22, 0.16);
          vfx.spawnBurst(tx, ty, color, 4, 25, 85, 1.3, "glow");
        } else {
          vfx.spawnSlash(tx, ty, color, 0.34, false, angle);
          vfx.spawnImpactStar(tx, ty, color, 0.18, 0.14);
        }
      }
      return;
    }

    // 2. 支援・回復・バフ・結界（発動者→対象へ飛翔、範囲なら陣展開）
    if (role === "heal" || role === "buff" || role === "shield") {
      const isArea = shape === "circle" || scaleCfg.key !== "S";
      if (!isArea && Math.hypot(tx - fx, ty - fy) > 16) {
        spawnProjectileTrail(vfx, fx, fy, tx, ty, color, "holy", 0.2, 4);
      }
      const execSupport = () => {
        const drawn = trySpawnImageFx(vfx, fxUrl, {
          x: tx,
          y: ty,
          color,
          ground: isArea,
          scale: scaleCfg.spriteScale * boost.mult,
          endScaleX: scaleCfg.spriteScale * boost.mult * 1.22,
          endScaleY: scaleCfg.spriteScale * boost.mult * 1.22,
          duration: isArea ? 0.55 : 0.36
        });
        vfx.spawnMagicCircle(
          tx,
          ty,
          color,
          Math.round(scaleCfg.ringR * (isArea ? 1.05 : 0.65) * boost.mult),
          isArea ? 0.68 : 0.42
        );
        vfx.spawnRing(tx, ty, color, 8, Math.round(scaleCfg.ringR * boost.mult), 0.36);
        if (!drawn) {
          if (role === "heal") {
            vfx.spawnLightBeam(tx, color, isArea ? 96 : 44, 0.38);
          }
          vfx.spawnBurst(tx, ty, color, scaleCfg.burstCount, 30, 125, 1.85, "glow");
        }
        applyVisualBoostOverlay(vfx, fx, fy, tx, ty, color, boost, scaleCfg);
      };
      if (scaleCfg.chargeDelayMs > 0) {
        vfx.spawnMagicCircle(fx, fy, color, 92, 0.35);
        vfx.flash(color, 0.28);
        setTimeout(execSupport, scaleCfg.chargeDelayMs);
      } else {
        execSupport();
      }
      return;
    }

    // 3. 攻撃・デバフ・召喚（規模Lのみ0.2秒タメ＋暗転/閃光＋強シェイク）
    const executeShapeFx = () => {
      if (scaleCfg.flashAlpha > 0) {
        vfx.flash(color, scaleCfg.flashAlpha);
      }
      if (scaleCfg.shakePow > 0) {
        vfx.shake(scaleCfg.shakePow, scaleCfg.shakeDur);
      }

      const spScale = scaleCfg.spriteScale * boost.mult;
      const dx = tx - fx;
      const dy = ty - fy;
      const dist = Math.hypot(dx, dy);

      switch (shape) {
        case "line": {
          const midX = fx + Math.cos(angle) * Math.max(70, Math.min(dist || 140, 160)) * 0.55;
          const midY = fy + Math.sin(angle) * Math.max(70, Math.min(dist || 140, 160)) * 0.55;
          const drawn =
            trySpawnImageFx(vfx, fxUrl, {
              x: midX,
              y: midY,
              color,
              rotation: angle,
              startScaleX: spScale * 0.85,
              startScaleY: spScale * 0.5,
              endScaleX: spScale * 1.45,
              endScaleY: spScale * 0.72,
              vx: Math.cos(angle) * 260,
              vy: Math.sin(angle) * 260,
              duration: 0.3
            }) ||
            trySpawnImageFx(vfx, resolveFxUrl("fx_shape_line"), {
              x: midX,
              y: midY,
              color,
              rotation: angle,
              startScaleX: spScale * 0.9,
              startScaleY: spScale * 0.55,
              endScaleX: spScale * 1.5,
              endScaleY: spScale * 0.65,
              vx: Math.cos(angle) * 240,
              vy: Math.sin(angle) * 240,
              duration: 0.28
            });
          spawnProjectileTrail(vfx, fx, fy, tx, ty, color, elem, 0.18, 5);
          if (!drawn) {
            vfx.spawnSlash(midX, midY, color, spScale * 1.45, scaleCfg.key !== "S", angle);
          }
          vfx.spawnImpactStar(tx, ty, color, spScale * 1.1, 0.22);
          break;
        }

        case "cone": {
          const cx = fx + Math.cos(angle) * (scaleCfg.key === "L" ? 78 : 52);
          const cy = fy + Math.sin(angle) * (scaleCfg.key === "L" ? 78 : 52);
          const drawn =
            trySpawnImageFx(vfx, fxUrl, {
              x: cx,
              y: cy,
              color,
              rotation: angle,
              startScaleX: spScale * 0.65,
              startScaleY: spScale * 0.65,
              endScaleX: spScale * 1.35,
              endScaleY: spScale * 1.35,
              duration: 0.34
            }) ||
            trySpawnImageFx(vfx, resolveFxUrl("fx_shape_cone"), {
              x: cx,
              y: cy,
              color,
              rotation: angle,
              startScaleX: spScale * 0.65,
              startScaleY: spScale * 0.65,
              endScaleX: spScale * 1.35,
              endScaleY: spScale * 1.35,
              duration: 0.32
            });
          if (!drawn) {
            for (let k = -1; k <= 1; k++) {
              const a = angle + k * 0.42;
              vfx.spawnSlash(
                fx + Math.cos(a) * 56,
                fy + Math.sin(a) * 56,
                color,
                spScale * 1.25,
                scaleCfg.key !== "S",
                a
              );
            }
          }
          vfx.spawnBurst(tx, ty, color, scaleCfg.burstCount, 55, 190, 2.0, "glow");
          break;
        }

        case "circle": {
          if (dist > 45 && role !== "summon") {
            spawnProjectileTrail(vfx, fx, fy, tx, ty, color, elem, 0.16, 4);
          }
          const drawn = trySpawnImageFx(vfx, fxUrl, {
            x: tx,
            y: ty,
            color,
            startScaleX: spScale * 0.6,
            startScaleY: spScale * 0.6,
            endScaleX: spScale * 1.35,
            endScaleY: spScale * 1.35,
            rotSpeed: 1.4,
            duration: 0.42
          });
          vfx.spawnMagicCircle(tx, ty, color, Math.round(scaleCfg.ringR * boost.mult), 0.56);
          if (!drawn) {
            spawnElemImpactFallback(vfx, tx, ty, elem, color, scaleCfg, boost);
          } else {
            vfx.spawnRing(tx, ty, color, 10, Math.round(scaleCfg.ringR * boost.mult), 0.34);
          }
          if (scaleCfg.key === "L") {
            vfx.spawnGroundCrack(tx, ty, color, 0.85, 0.95);
          }
          break;
        }

        case "scatter": {
          const dropCount =
            Number(payload.scatterCount) ||
            (scaleCfg.key === "L" ? 7 : scaleCfg.key === "M" ? 5 : 3);
          const spread = scaleCfg.key === "L" ? 118 : 74;
          for (let i = 0; i < dropCount; i++) {
            setTimeout(() => {
              const ox =
                i < 2
                  ? tx + (Math.random() - 0.5) * 28
                  : tx + (Math.random() - 0.5) * spread * 2;
              const oy =
                i < 2
                  ? ty + (Math.random() - 0.5) * 24
                  : ty + (Math.random() - 0.5) * spread * 1.35;
              const drawn = trySpawnImageFx(vfx, fxUrl, {
                x: ox,
                y: oy,
                color,
                scale: spScale * 0.72,
                endScaleX: spScale * 0.98,
                endScaleY: spScale * 0.98,
                duration: 0.34
              });
              if (!drawn) {
                spawnElemImpactFallback(
                  vfx,
                  ox,
                  oy,
                  elem,
                  color,
                  getScaleConfig("S", false),
                  boost
                );
              } else {
                vfx.spawnRing(ox, oy, color, 5, 46, 0.24);
              }
              if (i === dropCount - 1 && scaleCfg.key === "L") {
                vfx.spawnGroundCrack(tx, ty, color, 0.8, 0.9);
              }
            }, i * 95);
          }
          break;
        }

        case "multihit": {
          const hits = Math.max(
            2,
            Math.min(8, Number(payload.hits) || (scaleCfg.key === "L" ? 6 : 3))
          );
          for (let i = 0; i < hits; i++) {
            setTimeout(() => {
              const ox = tx + (Math.random() - 0.5) * 26;
              const oy = ty + (Math.random() - 0.5) * 26;
              const a = angle + (i - (hits - 1) / 2) * 0.45;
              const drawn = trySpawnImageFx(vfx, fxUrl, {
                x: ox,
                y: oy,
                color: i === 0 ? 0xffffff : color,
                rotation: a,
                scale: spScale * 0.85,
                endScaleX: spScale * 1.15,
                endScaleY: spScale * 1.15,
                duration: 0.22
              });
              if (!drawn) {
                vfx.spawnSlash(
                  ox,
                  oy,
                  i === 0 ? 0xffffff : color,
                  spScale * 1.15,
                  scaleCfg.key === "L",
                  a
                );
              }
              vfx.spawnImpactStar(ox, oy, color, 0.28 + i * 0.04, 0.16);
            }, i * 80);
          }
          break;
        }

        case "chain": {
          const chainPts =
            Array.isArray(payload.targets) && payload.targets.length > 0
              ? payload.targets.slice(0, 4)
              : [
                  { x: tx, y: ty },
                  { x: tx + 52, y: ty - 28 },
                  { x: tx - 46, y: ty + 32 }
                ];
          let prevX = fx;
          let prevY = fy;
          chainPts.forEach((pt, idx) => {
            const px = Number(pt.x ?? tx);
            const py = Number(pt.y ?? ty);
            const startX = prevX;
            const startY = prevY;
            setTimeout(() => {
              spawnProjectileTrail(vfx, startX, startY, px, py, color, elem, 0.14, 4);
              const drawn = trySpawnImageFx(vfx, fxUrl, {
                x: px,
                y: py,
                color,
                scale: spScale * 0.78,
                duration: 0.28
              });
              if (!drawn) {
                vfx.spawnLightning(px, py, color, spScale * 1.15, 0.22);
                vfx.spawnRing(px, py, color, 5, 42, 0.24);
              }
              vfx.spawnImpactStar(px, py, 0xffffff, 0.32, 0.18);
            }, idx * 110);
            prevX = px;
            prevY = py;
          });
          break;
        }

        case "drain": {
          // 敵側で斬撃/吸収発生 → 発動者側へ光粒が戻る
          const drawn = trySpawnImageFx(vfx, fxUrl, {
            x: tx,
            y: ty,
            color,
            rotation: angle,
            scale: spScale,
            duration: 0.36
          });
          if (!drawn) {
            spawnElemImpactFallback(vfx, tx, ty, elem === "phys" ? "dark" : elem, color, scaleCfg, boost);
          }
          setTimeout(() => {
            spawnProjectileTrail(vfx, tx, ty, fx, fy, 0x4ade80, "heal", 0.24, 5);
            vfx.spawnRing(fx, fy, 0x4ade80, 5, 36, 0.26);
          }, 110);
          break;
        }

        case "single":
        default: {
          if (dist > 32) {
            spawnProjectileTrail(vfx, fx, fy, tx, ty, color, elem, 0.16, 4);
          }
          const drawn = trySpawnImageFx(vfx, fxUrl, {
            x: tx,
            y: ty,
            color,
            rotation: angle,
            scale: spScale,
            endScaleX: spScale * 1.2,
            endScaleY: spScale * 1.2,
            duration: 0.3
          });
          if (!drawn) {
            spawnElemImpactFallback(vfx, tx, ty, elem, color, scaleCfg, boost);
          } else {
            vfx.spawnImpactStar(tx, ty, color, Math.min(0.85, spScale * 1.05), 0.2);
          }
          break;
        }
      }

      applyVisualBoostOverlay(vfx, fx, fy, tx, ty, color, boost, scaleCfg);
    };

    if (scaleCfg.chargeDelayMs > 0) {
      // 規模L（奥義・ボス大技）：0.2秒タメ＋魔法陣＋閃光
      vfx.spawnMagicCircle(fx, fy, color, 108, 0.32);
      vfx.spawnImpactStar(fx, fy, 0xffffff, 0.65, 0.22);
      vfx.flash(0x090512, 0.35);
      setTimeout(executeShapeFx, scaleCfg.chargeDelayMs);
    } else {
      executeShapeFx();
    }
  }

  // =========================================================
  // 後方互換API（既存呼び出し箇所を壊さないため完全保持）
  // =========================================================
  function fxMeteorShower(sx, sy, color, elem, count) {
    const vfx = getVfx();
    if (!vfx) return;
    const n = count || 4;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        const ox = sx + (Math.random() - 0.5) * 90;
        const oy = sy + (Math.random() - 0.5) * 56;
        if (elem === "fire") {
          vfx.spawnFlamePillar(ox, oy, 0xf97316, 0.55 + Math.random() * 0.25, 0.36);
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

  function playHeroSkillFx(sx, sy, jobId, elem, level, isUlt) {
    const lvTier = level >= 70 ? 3 : level >= 30 ? 2 : 1;
    const shapeByJob = {
      blade: "multihit",
      berserker: "cone",
      rogue: "multihit",
      reaper: "drain",
      pyro: "scatter",
      frost: "circle",
      weaver: "chain",
      priest: "circle",
      aegis: "circle",
      summoner: "scatter"
    };
    playSkillFxV3({
      fromX: sx,
      fromY: sy,
      toX: sx,
      toY: sy,
      actorType: "hero",
      jobTier: lvTier,
      elem: elem || "phys",
      role: jobId === "priest" ? "heal" : jobId === "aegis" ? "shield" : "attack",
      shape: shapeByJob[jobId] || "single",
      scale: isUlt ? "L" : lvTier >= 2 ? "M" : "S",
      isUlt: Boolean(isUlt)
    });
  }

  function playSpiritSkillFx(sx, sy, jobId, elem, star, isSkill) {
    const st = Math.max(1, Math.min(4, Number(star) || 1));
    playSkillFxV3({
      fromX: sx,
      fromY: sy,
      toX: sx,
      toY: sy,
      actorType: "spirit",
      star: st,
      elem: elem || "phys",
      role: !isSkill
        ? "normal"
        : jobId === "priest"
          ? "heal"
          : jobId === "aegis"
            ? "shield"
            : "attack",
      shape: isSkill && st >= 3 ? "circle" : "single",
      scale: isSkill ? (st >= 4 ? "M" : "S") : "S",
      isNormal: !isSkill
    });
  }

  function playEnemySkillFx(sx, sy, isBoss, elem) {
    playSkillFxV3({
      fromX: sx,
      fromY: sy,
      toX: sx,
      toY: sy,
      actorType: isBoss ? "boss" : "mob",
      isBoss: Boolean(isBoss),
      elem: elem || "dark",
      shape: isBoss ? "scatter" : "circle",
      scale: isBoss ? "L" : "S"
    });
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
    resolveFxUrl,
    preloadFloorFx,
    playSkillFxV3,
    playReviveFx,
    playHeroSkillFx,
    playSpiritSkillFx,
    playEnemySkillFx,
    playWeaponAuraBurst
  };
})();
