/* =========================================================
   abyss -深淵のダンジョン- 2.5Dマップ・オーラ・赤予兆4形状・棺桶・召喚描画 (v3.0)
   ※2.5Dマップ描画 / 武器+6〜+10＆ボス＆レアモブオーラ
   ※赤予兆4形状（circle/line/cone/scatter） / 棺桶同行＆蘇生FX
   ※サモナー召喚ユニット描画 / 主人公棺桶時のカメラ生存英霊追従 / ミニマップ
========================================================= */
(function () {
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;

  // === Step 2-D + v3.0: 2.5Dマップ・環境・ギミック・棺桶・通常攻撃画像プリロード ===
  const D25_IMGS = {};
  const D25_FILES = {
    wall_grass: "assets/img/wall_grass.webp",
    wall_waste: "assets/img/wall_waste.webp",
    wall_ice: "assets/img/wall_ice.webp",
    wall_lava: "assets/img/wall_lava.webp",
    wall_mystic: "assets/img/wall_mystic.webp",
    wall_grass_top: "assets/img/wall_grass_top.webp",
    wall_waste_top: "assets/img/wall_waste_top.webp",
    wall_ice_top: "assets/img/wall_ice_top.webp",
    wall_lava_top: "assets/img/wall_lava_top.webp",
    wall_mystic_top: "assets/img/wall_mystic_top.webp",
    floor_grass: "assets/img/floor_grass.webp",
    floor_waste: "assets/img/floor_waste.webp",
    floor_ice: "assets/img/floor_ice.webp",
    floor_lava: "assets/img/floor_lava.webp",
    floor_mystic: "assets/img/floor_mystic.webp",
    prop_grass_1: "assets/img/prop_grass_1.webp",
    prop_grass_2: "assets/img/prop_grass_2.webp",
    prop_waste_1: "assets/img/prop_waste_1.webp",
    prop_waste_2: "assets/img/prop_waste_2.webp",
    prop_ice_1: "assets/img/prop_ice_1.webp",
    prop_ice_2: "assets/img/prop_ice_2.webp",
    prop_lava_1: "assets/img/prop_lava_1.webp",
    prop_lava_2: "assets/img/prop_lava_2.webp",
    prop_mystic_1: "assets/img/prop_mystic_1.webp",
    prop_mystic_2: "assets/img/prop_mystic_2.webp",
    softShadow: "assets/img/fx_soft_shadow.webp",
    fogTile: "assets/img/fx_fog_tile.webp",
    chestOpen: "assets/img/icon_chest_open.webp",
    telegraph: "assets/img/fx_telegraph_circle.webp",
    texGlow: "assets/img/fx_tex_glow.webp",
    texFlame: "assets/img/fx_tex_flame_lick.webp",
    texIce: "assets/img/fx_tex_ice_shard.webp",
    texSmoke: "assets/img/fx_tex_smoke_puff.webp",
    texStar: "assets/img/fx_tex_impact_star.webp",
    texCircle: "assets/img/fx_tex_magic_circle.webp",
    coffin: "assets/img/icon_coffin.webp",
    reviveCoffin: "assets/img/fx_revive_coffin.webp",
    normPhys: "assets/img/fx_norm_phys.webp",
    normMagic: "assets/img/fx_norm_magic.webp"
  };

  function preloadD25Images() {
    Object.keys(D25_FILES).forEach((k) => {
      const img = new Image();
      img.decoding = "async";
      img.crossOrigin = "anonymous";
      img.src = D25_FILES[k];
      D25_IMGS[k] = img;
    });
  }

  preloadD25Images();

  function getD25Img(key) {
    const img = D25_IMGS[key];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  const TRANSPARENT_BLACK_CACHE = {};
  function getKeyedImg(key, threshold = 26) {
    if (TRANSPARENT_BLACK_CACHE[key]) return TRANSPARENT_BLACK_CACHE[key];
    const srcImg = getD25Img(key);
    if (!srcImg) return null;
    try {
      const c = document.createElement("canvas");
      c.width = srcImg.naturalWidth;
      c.height = srcImg.naturalHeight;
      const g = c.getContext("2d");
      g.drawImage(srcImg, 0, 0);
      const id = g.getImageData(0, 0, c.width, c.height);
      const d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const maxRGB = Math.max(d[i], d[i + 1], d[i + 2]);
        if (maxRGB <= threshold) {
          d[i + 3] = 0;
        } else if (maxRGB < threshold * 2.4) {
          d[i + 3] = Math.round(
            d[i + 3] * ((maxRGB - threshold) / (threshold * 1.4))
          );
        }
      }
      g.putImageData(id, 0, 0);
      TRANSPARENT_BLACK_CACHE[key] = c;
      return c;
    } catch (_) {
      return srcImg;
    }
  }

  const dungeonImgCache = {};
  function getDungeonImage(src) {
    if (!src) return null;
    if (!dungeonImgCache[src]) {
      const img = new Image();
      img.dataset.loaded = "0";
      img.onload = () => {
        img.dataset.loaded = "1";
      };
      img.onerror = () => {
        img.dataset.loaded = "err";
      };
      img.src = src;
      dungeonImgCache[src] = img;
    }
    const cached = dungeonImgCache[src];
    return cached && cached.dataset.loaded === "1" ? cached : null;
  }

  function tileHash(tx, ty) {
    const n = Math.sin(tx * 127.1 + ty * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function drawSpriteCentered(ctx, img, cx, cy, drawW, drawH, flipX) {
    if (!img) return false;
    ctx.save();
    ctx.translate(cx, cy);
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return true;
  }

  function getWeaponEnhanceLevel() {
    const st = STATE.get();
    const wUid =
      st.player && st.player.equipment && st.player.equipment["武器"];
    if (!wUid) return 0;
    const eq = STATE.getEquipByUid(wUid);
    return eq ? Number(eq.enhance) || 0 : 0;
  }

  // =========================================================
  // 1. 棺桶＆蘇生FX・パッシブ極小エンブレム・召喚ユニット描画
  // =========================================================
  function drawCoffinSprite(ctx, cx, cy, label, timeSec) {
    const bob = Math.sin(timeSec * 3.8 + cx) * 1.5;
    drawSoftShadow(ctx, cx, cy + 12, 12, 5);
    const coffinImg = getD25Img("coffin");
    if (!drawSpriteCentered(ctx, coffinImg, cx, cy - 2 + bob, 30, 36, false)) {
      ctx.save();
      ctx.translate(cx, cy + bob);
      ctx.fillStyle = "#1e1b2e";
      ctx.strokeStyle = "#e4be6a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7, -13);
      ctx.lineTo(7, -13);
      ctx.lineTo(10, -4);
      ctx.lineTo(6, 12);
      ctx.lineTo(-6, 12);
      ctx.lineTo(-10, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#f4cf72";
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 6);
      ctx.moveTo(-4, -3);
      ctx.lineTo(4, -3);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.font = "bold 8.5px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2.6;
    const txt = `${String(label || "").slice(0, 4)}(棺)`;
    ctx.strokeText(txt, cx, cy - 20);
    ctx.fillStyle = "#fda4af";
    ctx.fillText(txt, cx, cy - 20);
    ctx.restore();
  }

  function drawReviveCoffinFx(ctx, cx, cy, timer) {
    if (!timer || timer <= 0) return;
    const prog = Math.max(0, Math.min(1, 1 - timer / 0.75));
    const alpha = Math.sin(prog * Math.PI);
    const revImg = getKeyedImg("reviveCoffin", 24) || getD25Img("reviveCoffin");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = Math.max(0.15, alpha);
    const size = 48 + prog * 36;
    if (revImg) {
      ctx.drawImage(revImg, cx - size / 2, cy - size / 2 - 6, size, size);
    } else {
      const grad = ctx.createRadialGradient(cx, cy - 6, 4, cx, cy - 6, size * 0.6);
      grad.addColorStop(0, "rgba(255,255,255,0.95)");
      grad.addColorStop(0.5, "rgba(250,204,21,0.7)");
      grad.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy - 6, size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPassiveEmblem(ctx, ent, cx, topY) {
    if (!ent || !ent.passiveNotice || ent.passiveNotice.timer <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, ent.passiveNotice.timer * 1.4);
    ctx.fillStyle = "rgba(14, 165, 233, 0.85)";
    ctx.beginPath();
    ctx.arc(cx, topY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 7px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("P", cx, topY + 2.5);
    ctx.restore();
  }

  function drawSummonUnits(ctx, floorData, timeSec) {
    const summons = floorData.summons || [];
    if (!summons.length) return;
    summons.forEach((u) => {
      if (u.hp <= 0 || u.life <= 0) return;
      const bob = Math.sin(timeSec * 5.4 + u.x) * 3;
      const isKing = u.summonId === "summon_spirit_king" || u.summonId === "summon_fairy_lord";
      const drawSize = isKing ? 44 : 32;

      // 足元オーラ
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(u.x, u.y + 8, 2, u.x, u.y + 8, isKing ? 24 : 16);
      g.addColorStop(0, u.color || "#38bdf8");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(u.x, u.y + 8, isKing ? 24 : 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const img = getDungeonImage(u.img);
      const flip = Math.cos(u.facingAngle || 0) < -0.15;
      if (!drawSpriteCentered(ctx, img, u.x, u.y - 4 + bob, drawSize, drawSize, flip)) {
        ctx.save();
        ctx.fillStyle = u.color || "#7dd3fc";
        ctx.beginPath();
        ctx.arc(u.x, u.y - 2 + bob, isKing ? 13 : 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // 残り時間ミニバー
      const lifeRatio = Math.max(0, Math.min(1, u.life / Math.max(1, u.maxLife || 12)));
      const bw = 24;
      ctx.fillStyle = "rgba(0,0,0,0.75)";
      ctx.fillRect(u.x - bw / 2, u.y - drawSize * 0.55 - 4, bw, 3);
      ctx.fillStyle = u.color || "#7dd3fc";
      ctx.fillRect(u.x - bw / 2, u.y - drawSize * 0.55 - 4, bw * lifeRatio, 3);

      drawTargetChevron(
        ctx,
        u.x,
        u.y,
        u.facingAngle || 0,
        (u.radius || 10) + 5,
        4.5,
        "rgba(125, 211, 252, 0.72)"
      );
    });
  }

  // =========================================================
  // 2. 武器強化オーラ・ボス闇オーラ・階段・宝箱
  // =========================================================
  function drawHeroWeaponAura(ctx, cx, cy, enhLv, timeSec) {
    if (enhLv < 6) return;
    const paletteMap = {
      6: { core: "186, 230, 253", mid: "56, 189, 248", outer: "2, 132, 199", scale: 1.0 },
      7: { core: "254, 249, 195", mid: "250, 204, 21", outer: "202, 138, 4", scale: 1.08 },
      8: { core: "243, 232, 255", mid: "192, 132, 252", outer: "126, 34, 206", scale: 1.16 },
      9: { core: "255, 228, 230", mid: "244, 63, 94", outer: "190, 18, 60", scale: 1.25 },
      10: { core: "255, 255, 255", mid: "253, 224, 71", outer: "244, 63, 94", scale: 1.48 }
    };
    const cfg = paletteMap[Math.min(10, enhLv)] || paletteMap[6];
    const flicker =
      0.92 + Math.sin(timeSec * 9.5) * 0.08 + Math.cos(timeSec * 6.2) * 0.05;
    const r = 28 * cfg.scale * flicker;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const halo = ctx.createRadialGradient(cx, cy - 6, 2, cx, cy - 6, r * 1.35);
    halo.addColorStop(0, `rgba(${cfg.core}, ${enhLv >= 10 ? 0.62 : 0.42})`);
    halo.addColorStop(0.45, `rgba(${cfg.mid}, ${enhLv >= 10 ? 0.48 : 0.32})`);
    halo.addColorStop(0.8, `rgba(${cfg.outer}, ${enhLv >= 10 ? 0.24 : 0.14})`);
    halo.addColorStop(1, `rgba(${cfg.outer}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, r * 1.35, 0, Math.PI * 2);
    ctx.fill();

    const baseRing = ctx.createRadialGradient(cx, cy + 12, 2, cx, cy + 12, 18 * cfg.scale);
    baseRing.addColorStop(0, `rgba(${cfg.core}, 0.22)`);
    baseRing.addColorStop(1, `rgba(${cfg.outer}, 0)`);
    ctx.fillStyle = baseRing;
    ctx.beginPath();
    ctx.arc(cx, cy + 12, 18 * cfg.scale, 0, Math.PI * 2);
    ctx.fill();

    const sparkCount = enhLv >= 10 ? 16 : 7;
    for (let i = 0; i < sparkCount; i++) {
      const seed = i * 1.73;
      const life = (timeSec * (enhLv >= 10 ? 1.15 : 0.85) + seed) % 1;
      const sway = Math.sin(timeSec * 4.5 + seed * 3.1) * (r * 0.58);
      const sx = cx + sway;
      const sy = cy + 14 - life * (44 * cfg.scale);
      const alpha = Math.sin(life * Math.PI) * (enhLv >= 10 ? 0.95 : 0.78);
      const sparkR = (enhLv >= 10 ? 3.6 : 2.5) * (1 - life * 0.45);

      const sGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, sparkR * 2.2);
      sGrad.addColorStop(0, `rgba(${cfg.core}, ${alpha})`);
      sGrad.addColorStop(0.5, `rgba(${cfg.mid}, ${alpha * 0.75})`);
      sGrad.addColorStop(1, `rgba(${cfg.outer}, 0)`);
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, sparkR * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (enhLv >= 10) {
      const flareW = r * 1.65;
      const flareH = 4.5 * flicker;
      const fGradH = ctx.createLinearGradient(cx - flareW, cy - 6, cx + flareW, cy - 6);
      fGradH.addColorStop(0, "rgba(244, 63, 94, 0)");
      fGradH.addColorStop(0.5, "rgba(255, 250, 220, 0.78)");
      fGradH.addColorStop(1, "rgba(244, 63, 94, 0)");
      ctx.fillStyle = fGradH;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 6, flareW, flareH, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBossDarkAura(ctx, cx, cy, timeSec) {
    const pulse = 0.94 + Math.sin(timeSec * 4.2) * 0.08;
    const r = 68 * pulse;
    ctx.save();

    const darkMist = ctx.createRadialGradient(cx, cy - 8, 10, cx, cy - 8, r * 1.32);
    darkMist.addColorStop(0, "rgba(6, 2, 14, 0.78)");
    darkMist.addColorStop(0.55, "rgba(24, 6, 46, 0.52)");
    darkMist.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = darkMist;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, r * 1.32, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = "lighter";
    const violetFlare = ctx.createRadialGradient(cx, cy - 10, 6, cx, cy - 10, r * 1.18);
    violetFlare.addColorStop(0, "rgba(216, 180, 254, 0.34)");
    violetFlare.addColorStop(0.45, "rgba(147, 51, 234, 0.42)");
    violetFlare.addColorStop(0.8, "rgba(190, 24, 93, 0.22)");
    violetFlare.addColorStop(1, "rgba(88, 28, 135, 0)");
    ctx.fillStyle = violetFlare;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, r * 1.18, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 14; i++) {
      const seed = i * 2.17;
      const life = (timeSec * 0.75 + seed) % 1;
      const bx = cx + Math.sin(timeSec * 2.8 + seed * 2.4) * (r * 0.72);
      const by = cy + 26 - life * 84;
      const alpha = Math.sin(life * Math.PI) * 0.85;
      const pGrad = ctx.createRadialGradient(bx, by, 0, bx, by, 7.5);
      pGrad.addColorStop(0, `rgba(243, 232, 255, ${alpha})`);
      pGrad.addColorStop(0.5, `rgba(168, 85, 247, ${alpha * 0.8})`);
      pGrad.addColorStop(1, "rgba(88, 28, 135, 0)");
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDistinctStaircase(ctx, px, py, TILE, isLockedByBoss, timeSec) {
    const cx = px + TILE / 2;
    const cy = py + TILE / 2;
    const pulse = 0.88 + Math.sin(timeSec * 4.8) * 0.14;

    ctx.save();
    ctx.fillStyle = "rgba(4, 7, 16, 0.85)";
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.fill();

    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28 * pulse);
    if (isLockedByBoss) {
      glow.addColorStop(0, "rgba(244, 63, 94, 0.9)");
      glow.addColorStop(1, "rgba(244, 63, 94, 0)");
    } else {
      glow.addColorStop(0, "rgba(56, 189, 248, 0.95)");
      glow.addColorStop(0.55, "rgba(250, 204, 21, 0.65)");
      glow.addColorStop(1, "rgba(56, 189, 248, 0)");
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 28 * pulse, 0, Math.PI * 2);
    ctx.fill();

    const stairImg = getDungeonImage("assets/img/icon_stair.webp");
    if (!drawSpriteCentered(ctx, stairImg, cx, cy, 36, 36, false)) {
      ctx.fillStyle = "#090d1a";
      ctx.fillRect(px + 6, py + 6, TILE - 12, TILE - 12);
      ctx.strokeStyle = isLockedByBoss ? "#fb7185" : "#38bdf8";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(px + 6, py + 6, TILE - 12, TILE - 12);

      const stepColors = isLockedByBoss
        ? ["#9f1239", "#e11d48", "#fda4af"]
        : ["#0284c7", "#38bdf8", "#fde047"];
      for (let s = 0; s < 3; s++) {
        ctx.fillStyle = stepColors[s];
        ctx.fillRect(px + 9 + s * 2, py + 10 + s * 7, TILE - 18 - s * 4, 5);
      }
    }

    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "center";
    const lbl = isLockedByBoss ? "SEALED" : "▼ NEXT";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.strokeText(lbl, cx, py + 2);
    ctx.fillStyle = isLockedByBoss ? "#fda4af" : "#fef08a";
    ctx.fillText(lbl, cx, py + 2);
    ctx.restore();
  }

  function drawChestWithAura(ctx, chestImg, ch, timeSec) {
    const pulse = 0.92 + Math.sin(timeSec * 5.2) * 0.14;
    ctx.save();

    ctx.fillStyle = "rgba(6, 8, 16, 0.82)";
    ctx.beginPath();
    ctx.arc(ch.x, ch.y, 21, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createRadialGradient(ch.x, ch.y, 3, ch.x, ch.y, 28 * pulse);
    grad.addColorStop(0, "rgba(254, 240, 138, 0.95)");
    grad.addColorStop(0.55, "rgba(245, 158, 11, 0.68)");
    grad.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ch.x, ch.y, 28 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(ch.x, ch.y, 19 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    if (!drawSpriteCentered(ctx, chestImg, ch.x, ch.y, 36, 36, false)) {
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(ch.x - 11, ch.y - 9, 22, 18);
      ctx.strokeStyle = "#fffbeb";
      ctx.lineWidth = 2;
      ctx.strokeRect(ch.x - 11, ch.y - 9, 22, 18);
    }

    ctx.font = "bold 8.5px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.strokeText("CHEST", ch.x, ch.y - 20);
    ctx.fillStyle = "#fde047";
    ctx.fillText("CHEST", ch.x, ch.y - 20);
    ctx.restore();
  }

  // =========================================================
  // 3. 2.5Dタイル・影・霧・赤予兆4形状・状態異常・環境粒子
  // =========================================================
  function drawBiomeWallTile(ctx, floorData, px, py, x, y, MAP_H, TILE, biomeId) {
    const bKey = biomeId || "grass";
    const hasFloorBelow = y + 1 < MAP_H && floorData.tiles[y + 1][x] !== 0;
    const topImg = getD25Img("wall_" + bKey + "_top");
    const frontImg = getD25Img("wall_" + bKey);

    if (topImg) {
      ctx.drawImage(topImg, px, py, TILE + 0.5, TILE + 0.5);
    } else {
      ctx.fillStyle = "#0b0e17";
      ctx.fillRect(px, py, TILE + 0.5, TILE + 0.5);
    }

    if (hasFloorBelow && frontImg) {
      ctx.drawImage(frontImg, px, py, TILE + 0.5, TILE + 0.5);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(px, py + TILE - 4, TILE + 0.5, 4.5);
    }
  }

  function drawBiomeFloorTile(ctx, floorData, px, py, x, y, TILE, biomeId) {
    const bKey = biomeId || "grass";
    const floorImg = getD25Img("floor_" + bKey);
    if (floorImg) {
      const sx = (((x % 4) + 4) % 4) * (floorImg.naturalWidth / 4);
      const sy = (((y % 4) + 4) % 4) * (floorImg.naturalHeight / 4);
      const sw = floorImg.naturalWidth / 4;
      const sh = floorImg.naturalHeight / 4;
      ctx.drawImage(floorImg, sx, sy, sw, sh, px, py, TILE, TILE);
    } else {
      ctx.fillStyle = floorData.biome.floorColor;
      ctx.fillRect(px, py, TILE, TILE);
    }

    const h = tileHash(x, y);
    if (h > 0.945) {
      const propKey = h > 0.972 ? `prop_${bKey}_1` : `prop_${bKey}_2`;
      const pImg = getD25Img(propKey);
      if (pImg) {
        const ps = TILE * 1.15;
        ctx.drawImage(pImg, px - (ps - TILE) * 0.5, py - (ps - TILE) * 0.7, ps, ps);
      }
    }
  }

  function drawSoftShadow(ctx, x, y, rx, ry) {
    const sh = getD25Img("softShadow");
    if (sh) {
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.drawImage(sh, x - rx, y - ry * 0.65, rx * 2, ry * 1.3);
      ctx.restore();
      return;
    }
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFogOverlay(ctx, viewW, viewH, timeSec) {
    const fog = getD25Img("fogTile");
    if (!fog) return;
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.globalCompositeOperation = "screen";
    const ox = -((timeSec * 18) % viewW);
    const oy = -((timeSec * 6) % viewH);
    ctx.drawImage(fog, ox, oy, viewW, viewH);
    ctx.drawImage(fog, ox + viewW, oy, viewW, viewH);
    ctx.restore();
  }

  // 赤予兆4形状（circle / line / cone / scatter）
  function drawTelegraphCircle(ctx, x, y, radius, prog, timeSec) {
    const p = Math.max(0, Math.min(1, prog));
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "rgba(225, 29, 72, 0.14)";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 42, 85, ${0.18 + p * 0.24})`;
    ctx.beginPath();
    ctx.arc(0, 0, radius * p, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 77, 109, 0.92)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(timeSec * 1.1);
    ctx.strokeStyle = "rgba(254, 205, 211, 0.58)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawTelegraph(ctx, tg, timeSec) {
    if (!tg || tg.time <= 0) return;
    const prog = Math.max(0, Math.min(1, 1 - tg.time / Math.max(0.1, tg.total)));
    const shape = tg.shape || "circle";

    if (shape === "line") {
      const len = tg.length || 200;
      const hw = (tg.width || 48) / 2;
      ctx.save();
      ctx.translate(tg.x, tg.y);
      ctx.rotate(tg.angle || 0);
      ctx.fillStyle = "rgba(225, 29, 72, 0.16)";
      ctx.fillRect(0, -hw, len, hw * 2);
      ctx.fillStyle = `rgba(255, 42, 85, ${0.22 + prog * 0.28})`;
      ctx.fillRect(0, -hw, len * prog, hw * 2);
      ctx.strokeStyle = "rgba(255, 77, 109, 0.95)";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(0, -hw, len, hw * 2);
      ctx.restore();
      return;
    }

    if (shape === "cone") {
      const r = (tg.radius || 96) + 32;
      const halfArc = (100 * Math.PI) / 360;
      ctx.save();
      ctx.translate(tg.x, tg.y);
      ctx.rotate(tg.angle || 0);
      ctx.fillStyle = "rgba(225, 29, 72, 0.15)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, -halfArc, halfArc);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = `rgba(255, 42, 85, ${0.2 + prog * 0.28})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r * prog, -halfArc, halfArc);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 77, 109, 0.95)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, -halfArc, halfArc);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (shape === "scatter" && Array.isArray(tg.points) && tg.points.length) {
      tg.points.forEach((pt) => {
        drawTelegraphCircle(ctx, pt.x, pt.y, pt.r || 44, prog, timeSec);
      });
      return;
    }

    drawTelegraphCircle(ctx, tg.x, tg.y, tg.radius || 88, prog, timeSec);
  }

  function drawStatusBadges(ctx, ent, cx, topY) {
    if (!ent.statuses) return;
    const meta = {
      burn: { color: "#f97316", label: "火" },
      freeze: { color: "#38bdf8", label: "凍" },
      poison: { color: "#a855f7", label: "毒" },
      slow: { color: "#60a5fa", label: "遅" },
      defBreak: { color: "#fbbf24", label: "破" },
      stun: { color: "#fde047", label: "気" }
    };
    const keys = Object.keys(ent.statuses).filter((k) => ent.statuses[k].time > 0);
    if (!keys.length) return;
    const startX = cx - ((keys.length - 1) * 11) / 2;
    keys.forEach((k, idx) => {
      const m = meta[k];
      if (!m) return;
      const bx = startX + idx * 11;
      ctx.fillStyle = "rgba(0,0,0,0.8)";
      ctx.beginPath();
      ctx.arc(bx, topY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(bx, topY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#090d1a";
      ctx.font = "bold 6.5px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(m.label, bx, topY + 2.2);
    });
  }

  function drawEntityStatusAura(ctx, ent, drawX, drawY, size, timeSec) {
    if (!ent || !ent.statuses) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    if (ent.statuses.burn && ent.statuses.burn.time > 0) {
      const f = getD25Img("texFlame");
      if (f) {
        ctx.globalAlpha = 0.55 + Math.sin(timeSec * 14) * 0.2;
        ctx.drawImage(f, drawX - size * 0.45, drawY - size * 0.72, size * 0.9, size * 0.95);
      }
    }
    if (ent.statuses.freeze && ent.statuses.freeze.time > 0) {
      const ic = getD25Img("texIce");
      if (ic) {
        ctx.globalAlpha = 0.65;
        ctx.drawImage(ic, drawX - size * 0.48, drawY - size * 0.62, size * 0.96, size * 0.96);
      }
    }
    if (ent.statuses.poison && ent.statuses.poison.time > 0) {
      const sm = getD25Img("texSmoke");
      if (sm) {
        ctx.globalAlpha = 0.42;
        ctx.drawImage(sm, drawX - size * 0.5, drawY - size * 0.55, size, size);
      }
    }
    if (ent.statuses.stun && ent.statuses.stun.time > 0) {
      const st = getD25Img("texStar");
      if (st) {
        const ox = Math.cos(timeSec * 8) * size * 0.25;
        ctx.globalAlpha = 0.85;
        ctx.drawImage(st, drawX + ox - 10, drawY - size * 0.92, 20, 20);
      }
    }
    ctx.restore();
  }

  function drawBiomeAmbientParticles(ctx, viewW, viewH, biomeId, timeSec) {
    const count = 16;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const seed = i * 2.37;
      const life = (timeSec * (biomeId === "ice" ? 0.22 : 0.12) + seed) % 1;
      const sx =
        ((Math.sin(seed * 12.9) * 0.5 + 0.5) * viewW + Math.sin(timeSec * 0.9 + seed) * 28) %
        viewW;
      const sy =
        biomeId === "lava" || biomeId === "mystic" ? viewH * (1 - life) : viewH * life;
      const alpha = Math.sin(life * Math.PI) * 0.55;

      if (biomeId === "grass") {
        ctx.fillStyle = `rgba(187, 247, 208, ${alpha})`;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 3.2, 1.8, timeSec + seed, 0, Math.PI * 2);
        ctx.fill();
      } else if (biomeId === "waste") {
        ctx.fillStyle = `rgba(253, 230, 138, ${alpha * 0.7})`;
        ctx.fillRect(sx, sy, 2.5, 2.5);
      } else if (biomeId === "ice") {
        ctx.fillStyle = `rgba(224, 242, 254, ${alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (biomeId === "lava") {
        ctx.fillStyle = `rgba(251, 146, 60, ${alpha * 0.95})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(216, 180, 254, ${alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawTargetChevron(ctx, x, y, angle, dist, size, color) {
    ctx.save();
    ctx.translate(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, -size * 0.7);
    ctx.lineTo(size * 0.5, 0);
    ctx.lineTo(-size * 0.5, size * 0.7);
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================
  // 4. メインキャンバス描画＆ミニマップ描画
  // =========================================================
  function renderCanvas(dngCtx) {
    const canvas = dngCtx.getCanvas();
    const ctx = dngCtx.getCanvasCtx();
    if (!canvas || !ctx) return;

    const st = STATE.get();
    const floorData = dngCtx.getFloorData();
    const playerEnt = dngCtx.getPlayer();
    const followerEnts = dngCtx.getFollowers();
    const camera = dngCtx.getCamera();
    const TILE = dngCtx.TILE;
    const MAP_W = dngCtx.MAP_W;
    const MAP_H = dngCtx.MAP_H;
    const selectedEnemyUid = dngCtx.getSelectedEnemyUid();

    const zoom = st.settings.zoom || 1.0;
    const timeSec = performance.now() * 0.001;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.max(1, Math.floor(rect.width * dpr));
    const targetH = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#06070c";
    ctx.fillRect(0, 0, rect.width, rect.height);

    const viewW = rect.width / zoom;
    const viewH = rect.height / zoom;

    // 主人公棺桶時はカメラが生存英霊先頭を追従
    const camLead =
      playerEnt.hp > 0
        ? playerEnt
        : followerEnts.find((f) => f.hp > 0) || playerEnt;

    let targetX = camLead.x;
    let targetY = camLead.y;
    const aliveEnForCam = floorData.enemies.filter((e) => e.hp > 0);
    if (aliveEnForCam.length > 0) {
      let nearest = aliveEnForCam[0];
      let bestD = Math.hypot(nearest.x - camLead.x, nearest.y - camLead.y);
      for (let i = 1; i < aliveEnForCam.length; i++) {
        const d = Math.hypot(aliveEnForCam[i].x - camLead.x, aliveEnForCam[i].y - camLead.y);
        if (d < bestD) {
          bestD = d;
          nearest = aliveEnForCam[i];
        }
      }
      if (bestD < 320) {
        targetX = (camLead.x + nearest.x) * 0.5;
        targetY = (camLead.y + nearest.y) * 0.5;
      }
    }

    const desiredCamX = targetX - viewW / 2;
    const desiredCamY = targetY - viewH / 2;
    if (!Number.isFinite(camera.x) || !Number.isFinite(camera.y)) {
      camera.x = desiredCamX;
      camera.y = desiredCamY;
    } else {
      camera.x += (desiredCamX - camera.x) * 0.06;
      camera.y += (desiredCamY - camera.y) * 0.06;
    }

    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-camera.x, -camera.y);

    const biome = floorData.biome;
    const floorBgImg = getDungeonImage(floorData.bgImagePath);
    const isSingleArena =
      floorData.roomType === "boss" ||
      floorData.roomType === "monsterHouse" ||
      floorData.roomType === "treasure" ||
      floorData.roomType === "fountain";
    const arenaRoom = isSingleArena && floorData.rooms && floorData.rooms[0];

    if (isSingleArena && arenaRoom) {
      const rx = arenaRoom.x * TILE;
      const ry = arenaRoom.y * TILE;
      const rw = arenaRoom.w * TILE;
      const rh = arenaRoom.h * TILE;

      if (floorBgImg && floorBgImg.naturalWidth > 0) {
        ctx.drawImage(floorBgImg, rx, ry, rw, rh);
      } else {
        ctx.fillStyle = biome.floorColor;
        ctx.fillRect(rx, ry, rw, rh);
      }
      ctx.strokeStyle = "rgba(228, 190, 106, 0.35)";
      ctx.lineWidth = 3;
      ctx.strokeRect(rx, ry, rw, rh);

      if (floorData.fountainPos) {
        const fcx = rx + rw / 2;
        const fcy = ry + Math.round(rh * 0.56);
        const fImg = getDungeonImage("assets/img/icon_fountain.webp");
        const used = Boolean(floorData.fountainUsed);
        const drawW = Math.round(rw * 0.48);
        const aspect =
          fImg && fImg.naturalWidth > 0 ? fImg.naturalHeight / fImg.naturalWidth : 1;
        const drawH = Math.round(drawW * aspect);
        const pulse = 0.94 + Math.sin(timeSec * 3.4) * 0.06;

        ctx.save();
        ctx.globalAlpha = used ? 0.55 : 1.0;

        if (!used) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const glowR = drawW * 0.5 * pulse;
          const glowGrad = ctx.createRadialGradient(fcx, fcy, 14, fcx, fcy, glowR);
          glowGrad.addColorStop(0, "rgba(125, 211, 252, 0.24)");
          glowGrad.addColorStop(0.65, "rgba(56, 189, 248, 0.10)");
          glowGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(fcx, fcy, glowR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (fImg && fImg.naturalWidth > 0) {
          ctx.drawImage(fImg, fcx - drawW / 2, fcy - drawH / 2, drawW, drawH);
        } else {
          ctx.fillStyle = used ? "#64748b" : "#38bdf8";
          ctx.beginPath();
          ctx.arc(fcx, fcy, 24, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3;
        const label = used ? "USED" : "FOUNTAIN";
        ctx.strokeText(label, fcx, fcy + drawH * 0.45);
        ctx.fillStyle = used ? "#cbd5e1" : "#e0f2fe";
        ctx.fillText(label, fcx, fcy + drawH * 0.45);
        ctx.restore();
      }

      if (floorData.stairPos) {
        const isStairSealed = Boolean(dngCtx.getStairBlockReason());
        drawDistinctStaircase(
          ctx,
          floorData.stairPos.x * TILE,
          floorData.stairPos.y * TILE,
          TILE,
          isStairSealed,
          timeSec
        );
      }
    } else {
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          if (!floorData.explored[y][x]) continue;
          const px = x * TILE;
          const py = y * TILE;
          const t = floorData.tiles[y][x];
          if (t === 0) {
            drawBiomeWallTile(ctx, floorData, px, py, x, y, MAP_H, TILE, biome.id);
          } else {
            drawBiomeFloorTile(ctx, floorData, px, py, x, y, TILE, biome.id);
            ctx.strokeStyle = "rgba(255,255,255,0.04)";
            ctx.strokeRect(px, py, TILE, TILE);

            if (t === 2) {
              const isStairSealed = Boolean(dngCtx.getStairBlockReason());
              drawDistinctStaircase(ctx, px, py, TILE, isStairSealed, timeSec);
            } else if (t === 3 && !floorData.fountainUsed) {
              const fImg = getDungeonImage("assets/img/icon_fountain.webp");
              if (!drawSpriteCentered(ctx, fImg, px + TILE / 2, py + TILE / 2, 42, 42, false)) {
                ctx.fillStyle = "#38bdf8";
                ctx.beginPath();
                ctx.arc(px + TILE / 2, py + TILE / 2, 11, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }
      }
    }

    // 宝箱
    const chestImg = getDungeonImage("assets/img/icon_chest.webp");
    const chestOpenImg = getD25Img("chestOpen");
    floorData.treasureChests.forEach((ch) => {
      if (ch.opened) {
        if (chestOpenImg) {
          drawSpriteCentered(ctx, chestOpenImg, ch.x, ch.y, 34, 34, false);
        }
        return;
      }
      drawChestWithAura(ctx, chestImg, ch, timeSec);
    });

    // 赤予兆4形状（床レイヤーに先描き）
    floorData.enemies.forEach((en) => {
      if (en.hp > 0 && en.telegraph && en.telegraph.time > 0) {
        drawTelegraph(ctx, en.telegraph, timeSec);
      }
    });

    // 召喚ユニット常駐描画
    drawSummonUnits(ctx, floorData, timeSec);

    // 同行英霊（戦闘不能時は棺桶同行）
    followerEnts.forEach((f) => {
      if (f.hp <= 0) {
        drawCoffinSprite(ctx, f.x, f.y, f.name, timeSec);
        return;
      }
      ctx.save();
      const spImg = getDungeonImage(`assets/img/spirit_${f.id}.webp`);
      drawSoftShadow(ctx, f.x, f.y + 11, 10, 4);

      if (!drawSpriteCentered(ctx, spImg, f.x, f.y - 4, 28, 36, false)) {
        ctx.fillStyle =
          f.star >= 4 ? "#f43f5e" : f.star === 3 ? "#f59e0b" : f.star === 2 ? "#60a5fa" : "#a7f3d0";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      let fAng = f.facingAngle ?? (playerEnt.facingAngle || 0);
      const aliveEnF = floorData.enemies.filter((e) => e.hp > 0);
      if (aliveEnF.length > 0) {
        let best = aliveEnF[0];
        let bestD = Math.hypot(best.x - f.x, best.y - f.y);
        for (let i = 1; i < aliveEnF.length; i++) {
          const d = Math.hypot(aliveEnF[i].x - f.x, aliveEnF[i].y - f.y);
          if (d < bestD) {
            bestD = d;
            best = aliveEnF[i];
          }
        }
        if (bestD < 260) {
          fAng = Math.atan2(best.y - f.y, best.x - f.x);
        }
      }
      drawTargetChevron(ctx, f.x, f.y, fAng, (f.radius || 10) + 6, 5, "rgba(248, 113, 113, 0.58)");
      drawStatusBadges(ctx, f, f.x, f.y - 28);
      drawPassiveEmblem(ctx, f, f.x + 14, f.y - 20);
      drawReviveCoffinFx(ctx, f.x, f.y, f.reviveFxTimer);

      ctx.fillStyle = "#fff";
      ctx.font = "9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(f.name.slice(0, 4), f.x, f.y - 22);
      ctx.restore();
    });

    // 主人公（戦闘不能時は棺桶同行）
    if (playerEnt.hp <= 0) {
      drawCoffinSprite(ctx, playerEnt.x, playerEnt.y, st.player.name, timeSec);
    } else {
      const weaponEnhLv = getWeaponEnhanceLevel();
      drawHeroWeaponAura(ctx, playerEnt.x, playerEnt.y, weaponEnhLv, timeSec);

      const gCode = st.player.gender === "female" ? "f" : "m";
      const tSuffix = st.player.jobTier >= 3 ? "_t3" : st.player.jobTier === 2 ? "_t2" : "";
      const heroImg = getDungeonImage(
        `assets/img/hero_${gCode}_${st.player.jobId}${tSuffix}.webp`
      );
      const heroFlip = Math.cos(playerEnt.facingAngle) < -0.15;

      drawSoftShadow(ctx, playerEnt.x, playerEnt.y + 12, 14, 6);

      if (!drawSpriteCentered(ctx, heroImg, playerEnt.x, playerEnt.y - 5, 32, 42, heroFlip)) {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(playerEnt.x, playerEnt.y, playerEnt.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      drawTargetChevron(
        ctx,
        playerEnt.x,
        playerEnt.y,
        playerEnt.facingAngle || 0,
        playerEnt.radius + 7,
        6,
        "rgba(248, 113, 113, 0.72)"
      );
      drawStatusBadges(ctx, playerEnt, playerEnt.x, playerEnt.y - 34);
      drawPassiveEmblem(ctx, playerEnt, playerEnt.x + 16, playerEnt.y - 24);
      drawReviveCoffinFx(ctx, playerEnt.x, playerEnt.y, playerEnt.reviveFxTimer);

      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(st.player.name, playerEnt.x, playerEnt.y - 26);
    }

    // 敵（ボス・雑魚・レアモブ）
    floorData.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      const tpl = en.isBoss
        ? DATA.bosses.find((b) => b.id === en.tplId)
        : en.isRareMob
          ? (DATA.rareMobs || []).find((m) => m.id === en.tplId)
          : DATA.mobs.find((m) => m.id === en.tplId);

      const enImg = tpl ? getDungeonImage(tpl.img) : null;
      const size = en.isBoss ? 104 : 32;

      // 踏み込みモーション（通常攻撃可視化）
      let lungeOx = 0;
      let lungeOy = 0;
      if (en.lungeTimer > 0) {
        const p = Math.sin((en.lungeTimer / 0.18) * Math.PI);
        const distL = (en.isBoss ? 12 : 8) * p;
        lungeOx = Math.cos(en.lungeAngle || 0) * distL;
        lungeOy = Math.sin(en.lungeAngle || 0) * distL;
      }
      const ex = en.x + lungeOx;
      const ey = en.y + lungeOy;

      if (en.isBoss) {
        drawBossDarkAura(ctx, ex, ey, timeSec);
      } else if (en.isRareMob) {
        const isExp = en.rareKind === "exp";
        const pulse = 0.9 + Math.sin(timeSec * 5.2 + ex) * 0.12;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const rGrad = ctx.createRadialGradient(ex, ey + 4, 2, ex, ey + 4, 24 * pulse);
        rGrad.addColorStop(
          0,
          isExp ? "rgba(56, 189, 248, 0.55)" : "rgba(250, 204, 21, 0.55)"
        );
        rGrad.addColorStop(
          0.6,
          isExp ? "rgba(14, 165, 233, 0.22)" : "rgba(234, 179, 8, 0.22)"
        );
        rGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.arc(ex, ey + 4, 24 * pulse, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 2; i++) {
          const life = (timeSec * 0.9 + i * 0.5) % 1;
          const px = ex + Math.sin(timeSec * 3.5 + i * 2.5) * 12;
          const py = ey + 10 - life * 24;
          ctx.fillStyle = isExp
            ? `rgba(186, 230, 253, ${Math.sin(life * Math.PI) * 0.85})`
            : `rgba(254, 240, 138, ${Math.sin(life * Math.PI) * 0.85})`;
          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else {
        drawSoftShadow(ctx, ex, ey + 10, 10, 4);
      }

      if (!drawSpriteCentered(ctx, enImg, ex, ey - (en.isBoss ? 12 : 2), size, size, false)) {
        ctx.fillStyle = en.isBoss ? "#ff3b5c" : en.isMH ? "#fb7185" : "#ef4444";
        ctx.beginPath();
        ctx.arc(ex, ey, en.isBoss ? 34 : en.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      const barW = en.isBoss ? 86 : 32;
      const barH = en.isBoss ? 8 : 4;
      const barY = ey - (en.isBoss ? 70 : 20);
      const ratio = Math.max(0, en.hp / en.maxHp);
      ctx.fillStyle = "rgba(0,0,0,0.85)";
      ctx.fillRect(ex - barW / 2 - 1, barY - 1, barW + 2, barH + 2);
      if (en.isBoss) {
        const bGrad = ctx.createLinearGradient(ex - barW / 2, barY, ex + barW / 2, barY);
        bGrad.addColorStop(0, "#dc2626");
        bGrad.addColorStop(0.6, "#ff4d6d");
        bGrad.addColorStop(1, "#f4cf72");
        ctx.fillStyle = bGrad;
      } else {
        ctx.fillStyle = "#ff4d6d";
      }
      ctx.fillRect(ex - barW / 2, barY, barW * ratio, barH);
      if (en.isBoss) {
        ctx.strokeStyle = en.enraged ? "#fde047" : "rgba(255,228,230,0.75)";
        ctx.lineWidth = en.enraged ? 1.8 : 1;
        ctx.strokeRect(ex - barW / 2 - 1, barY - 1, barW + 2, barH + 2);
      }
      if (selectedEnemyUid && en.uid === selectedEnemyUid) {
        ctx.save();
        ctx.strokeStyle = en.isRareMob ? "#38bdf8" : "#facc15";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(ex, ey, en.radius + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      let eTarget = camLead;
      if (en.tplId === "mob_waste_01") {
        const backAlly = followerEnts.find(
          (f) =>
            f.hp > 0 &&
            ["pyro", "frost", "priest", "weaver", "summoner"].includes(f.jobId)
        );
        if (backAlly) eTarget = backAlly;
      }
      const eAng = Math.atan2(eTarget.y - ey, eTarget.x - ex);
      drawTargetChevron(
        ctx,
        ex,
        ey,
        eAng,
        en.radius + (en.isBoss ? 8 : 6),
        en.isBoss ? 7.5 : 5,
        en.isBoss ? "rgba(255, 77, 109, 0.78)" : "rgba(251, 146, 60, 0.6)"
      );

      drawEntityStatusAura(ctx, en, ex, ey, size, timeSec);
      drawStatusBadges(ctx, en, ex, barY - 8);
      drawPassiveEmblem(ctx, en, ex + barW / 2 + 6, barY);
    });

    // 弾道・通常攻撃・支援・吸収エフェクト
    const physTex = getKeyedImg("normPhys", 28) || getD25Img("normPhys");
    const magicTex = getKeyedImg("normMagic", 28) || getD25Img("normMagic");
    const glow = getKeyedImg("texGlow", 32) || getD25Img("texGlow");
    const star = getKeyedImg("texStar", 32) || getD25Img("texStar");

    floorData.projectiles.forEach((p) => {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ang = Math.atan2(p.vy || 0, p.vx || 1);
      if ((p.kind === "phys" || p.kind === "enemy_phys") && physTex) {
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.drawImage(physTex, -15, -15, 30, 30);
      } else if ((p.kind === "magic" || p.kind === "enemy_magic") && magicTex) {
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.drawImage(magicTex, -14, -14, 28, 28);
      } else {
        if (glow) ctx.drawImage(glow, p.x - 14, p.y - 14, 28, 28);
        if (star) ctx.drawImage(star, p.x - 10, p.y - 10, 20, 20);
        ctx.fillStyle = p.color || "#7dd3fc";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.kind === "support" || p.kind === "drain" ? 5 : 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    floorData.particles.forEach((pt) => {
      if (glow) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 2.2));
        ctx.drawImage(glow, pt.x - 6, pt.y - 6, 12, 12);
        ctx.restore();
      }
    });

    floorData.floatingTexts.forEach((ft) => {
      ctx.fillStyle = ft.color;
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
    });

    ctx.restore();
    if (dpr <= 1.5) {
      drawFogOverlay(ctx, rect.width, rect.height, timeSec);
    }
    drawBiomeAmbientParticles(ctx, rect.width, rect.height, biome.id, timeSec);
    ctx.restore();

    renderMinimap(dngCtx);
  }

  function renderMinimap(dngCtx) {
    const miniCanvas = dngCtx.getMiniCanvas();
    const miniCtx = dngCtx.getMiniCtx();
    if (!miniCanvas || !miniCtx) return;

    const floorData = dngCtx.getFloorData();
    const playerEnt = dngCtx.getPlayer();
    const TILE = dngCtx.TILE;
    const MAP_W = dngCtx.MAP_W;
    const MAP_H = dngCtx.MAP_H;

    const w = miniCanvas.width;
    const h = miniCanvas.height;
    miniCtx.clearRect(0, 0, w, h);
    miniCtx.fillStyle = "rgba(6, 7, 12, 0.9)";
    miniCtx.fillRect(0, 0, w, h);

    const cellW = w / MAP_W;
    const cellH = h / MAP_H;

    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        if (!floorData.explored[y][x]) continue;
        const t = floorData.tiles[y][x];
        if (t !== 0) {
          miniCtx.fillStyle = t === 2 ? "#fbbf24" : "#3a425c";
          miniCtx.fillRect(x * cellW, y * cellH, cellW + 0.5, cellH + 0.5);
        }
      }
    }

    if (!floorData.fountainUsed && floorData.fountainPos) {
      miniCtx.fillStyle = "#38bdf8";
      miniCtx.fillRect(
        floorData.fountainPos.x * cellW,
        floorData.fountainPos.y * cellH,
        cellW,
        cellH
      );
    }

    floorData.treasureChests.forEach((ch) => {
      if (ch.opened) return;
      miniCtx.fillStyle = "#f59e0b";
      miniCtx.fillRect((ch.x / TILE) * cellW - 1, (ch.y / TILE) * cellH - 1, 2.5, 2.5);
    });

    (floorData.summons || []).forEach((u) => {
      if (u.hp <= 0 || u.life <= 0) return;
      miniCtx.fillStyle = "#a7f3d0";
      miniCtx.fillRect((u.x / TILE) * cellW - 1, (u.y / TILE) * cellH - 1, 2.2, 2.2);
    });

    floorData.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      if (en.isRareMob) {
        miniCtx.fillStyle = en.rareKind === "exp" ? "#38bdf8" : "#facc15";
        miniCtx.fillRect((en.x / TILE) * cellW - 1.5, (en.y / TILE) * cellH - 1.5, 3.5, 3.5);
      } else {
        miniCtx.fillStyle = "#ff4d6d";
        miniCtx.fillRect((en.x / TILE) * cellW - 1, (en.y / TILE) * cellH - 1, 2.5, 2.5);
      }
    });

    miniCtx.fillStyle = "#38bdf8";
    miniCtx.beginPath();
    miniCtx.arc((playerEnt.x / TILE) * cellW, (playerEnt.y / TILE) * cellH, 3, 0, Math.PI * 2);
    miniCtx.fill();
  }

  window.ABYSS_DUNGEON_RENDER = {
    getD25Img,
    getKeyedImg,
    getDungeonImage,
    renderCanvas,
    renderMinimap
  };
})();
