/* =========================================================
   abyss -深淵のダンジョン- 共通 PixiJS VFX エンジン (v2: Sprite合成版)
   ※fx_tex_*.webp 12枚を tint + BLEND_MODES.ADD でGPU高速合成
========================================================= */
(function () {
  let app = null;
  let rootLayer = null;
  let ambientLayer = null;
  let groundLayer = null;
  let fxLayer = null;
  let initialized = false;

  const textures = {};
  const TEX_FILES = {
    glow: "assets/img/fx_tex_glow.webp",
    slashCrescent: "assets/img/fx_tex_slash_crescent.webp",
    slashHeavy: "assets/img/fx_tex_slash_heavy.webp",
    impactStar: "assets/img/fx_tex_impact_star.webp",
    magicCircle: "assets/img/fx_tex_magic_circle.webp",
    ringShock: "assets/img/fx_tex_ring_shock.webp",
    smokePuff: "assets/img/fx_tex_smoke_puff.webp",
    flameLick: "assets/img/fx_tex_flame_lick.webp",
    iceShard: "assets/img/fx_tex_ice_shard.webp",
    lightning: "assets/img/fx_tex_lightning.webp",
    pillarBeam: "assets/img/fx_tex_pillar_beam.webp",
    crackGround: "assets/img/fx_tex_crack_ground.webp"
  };

  const spritesFx = [];
  const ambientDots = [];
  let flashOverlay = null;
  let flashAlpha = 0;
  let flashColor = 0xffffff;
  let shakeTime = 0;
  let shakePower = 0;

  function canUsePixi() {
    return (
      typeof window.PIXI !== "undefined" && Boolean(window.PIXI.Application)
    );
  }

  // 完全透過の柔らかい円形グローテクスチャをメモリ生成（四角いブロック防止）
  function createSoftDotTexture(size, innerAlpha, outerAlpha) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const r = size / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, `rgba(255,255,255,${innerAlpha})`);
    grad.addColorStop(0.35, `rgba(255,255,255,${innerAlpha * 0.65})`);
    grad.addColorStop(0.7, `rgba(255,255,255,${outerAlpha})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return window.PIXI.Texture.from(c);
  }

  function createSoftRingTexture(size) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const r = size / 2;
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = Math.max(2, size * 0.06);
    g.beginPath();
    g.arc(r, r, r * 0.78, 0, Math.PI * 2);
    g.stroke();
    return window.PIXI.Texture.from(c);
  }

  // 画像の暗い背景（黒〜グレーの四角）を自動で完全透過に変換してTexture化
  function loadChromaAlphaTexture(url) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const placeholder = createSoftDotTexture(64, 0.0, 0.0);
    const holder = { tex: placeholder };

    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth || img.width;
        c.height = img.naturalHeight || img.height;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0);
        const imData = g.getImageData(0, 0, c.width, c.height);
        const d = imData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = Math.max(d[i], d[i + 1], d[i + 2]);
          if (lum < 28) {
            d[i + 3] = 0; // 暗い背景は完全透明に
          } else if (lum < 72) {
            // 境界はなめらかにフェード
            d[i + 3] = Math.round(((lum - 28) / 44) * d[i + 3]);
          }
        }
        g.putImageData(imData, 0, 0);
        holder.tex = window.PIXI.Texture.from(c);
      } catch (e) {
        holder.tex = window.PIXI.Texture.from(img);
      }
    };
    img.src = url;
    return holder;
  }

  function preloadTextures() {
    if (!canUsePixi()) return;
    Object.keys(TEX_FILES).forEach((key) => {
      try {
        const holder = loadChromaAlphaTexture(TEX_FILES[key]);
        textures[key] = holder;
      } catch (e) {
        textures[key] = { tex: window.PIXI.Texture.WHITE };
      }
    });
    // 四角い黒枠が出ない完全透過の丸・リング・煙テクスチャで上書き
    try {
      textures.glow = { tex: createSoftDotTexture(64, 1.0, 0.15) };
      textures.smokePuff = { tex: createSoftDotTexture(96, 0.42, 0.06) };
      textures.ringShock = { tex: createSoftRingTexture(128) };
      textures.impactStar = { tex: createSoftDotTexture(96, 0.95, 0.12) };
    } catch (e) {}
  }

  function getTex(key) {
    const entry = textures[key];
    if (!entry) return window.PIXI.Texture.WHITE;
    return entry.tex ? entry.tex : entry;
  }

  function makeSprite(key, x, y, color, alpha, scale, blendAdd) {
    const sp = new window.PIXI.Sprite(getTex(key));
    sp.anchor.set(0.5);
    sp.x = x;
    sp.y = y;
    sp.tint = color ?? 0xffffff;
    sp.alpha = alpha ?? 1;
    if (scale !== undefined) sp.scale.set(scale);
    if (blendAdd !== false) {
      sp.blendMode = window.PIXI.BLEND_MODES.ADD;
    }
    return sp;
  }

  function init() {
    if (initialized || !canUsePixi()) return;
    const shell = document.getElementById("app-shell");
    if (!shell) return;

    try {
      app = new window.PIXI.Application({
        width: shell.clientWidth || 390,
        height: shell.clientHeight || 844,
        backgroundAlpha: 0,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        powerPreference: "high-performance"
      });

      const view = app.view;
      view.id = "abyss-vfx-overlay";
      view.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:85;";
      shell.appendChild(view);

      preloadTextures();

      rootLayer = new window.PIXI.Container();
      ambientLayer = new window.PIXI.Container();
      groundLayer = new window.PIXI.Container();
      fxLayer = new window.PIXI.Container();
      flashOverlay = new window.PIXI.Graphics();

      rootLayer.addChild(ambientLayer);
      rootLayer.addChild(groundLayer);
      rootLayer.addChild(fxLayer);
      rootLayer.addChild(flashOverlay);
      app.stage.addChild(rootLayer);

      createAmbientParticles(26);

      window.addEventListener("resize", handleResize);
      app.ticker.add(update);
      initialized = true;
    } catch (err) {
      console.warn("[VFX] PixiJS init skipped:", err);
    }
  }

  function handleResize() {
    if (!app) return;
    const shell = document.getElementById("app-shell");
    if (!shell) return;
    app.renderer.resize(shell.clientWidth || 390, shell.clientHeight || 844);
  }

  function createAmbientParticles(count) {
    if (!ambientLayer || !canUsePixi()) return;
    const w = app.screen.width || 390;
    const h = app.screen.height || 844;
    for (let i = 0; i < count; i++) {
      const color = i % 3 === 0 ? 0xf4cf72 : i % 3 === 1 ? 0xa78bfa : 0x7dd3fc;
      const isSmoke = i % 7 === 0;
      const sp = makeSprite(
        isSmoke ? "smokePuff" : "glow",
        Math.random() * w,
        Math.random() * h,
        color,
        isSmoke ? 0.14 : 0.32 + Math.random() * 0.35,
        isSmoke ? 0.38 + Math.random() * 0.25 : 0.06 + Math.random() * 0.09,
        true
      );
      ambientLayer.addChild(sp);
      ambientDots.push({
        sp,
        vx: (Math.random() - 0.5) * 10,
        vy: isSmoke ? -6 - Math.random() * 10 : -14 - Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: sp.alpha
      });
    }
  }

  function addAnimSprite(layer, sp, opts) {
    layer.addChild(sp);
    spritesFx.push({
      layer,
      sp,
      life: 0,
      maxLife: opts.duration ?? 0.45,
      vx: opts.vx ?? 0,
      vy: opts.vy ?? 0,
      gravity: opts.gravity ?? 0,
      rotSpeed: opts.rotSpeed ?? 0,
      startScaleX: opts.startScaleX ?? sp.scale.x,
      startScaleY: opts.startScaleY ?? sp.scale.y,
      endScaleX: opts.endScaleX ?? sp.scale.x,
      endScaleY: opts.endScaleY ?? sp.scale.y,
      startAlpha: opts.startAlpha ?? sp.alpha,
      endAlpha: opts.endAlpha ?? 0,
      easeOut: opts.easeOut !== false
    });
  }

  // 汎用バースト粒子（炎・氷・光球・煙）
  function spawnBurst(
    x,
    y,
    color,
    count,
    speedMin,
    speedMax,
    sizeScale,
    texKey
  ) {
    if (!initialized) init();
    if (!fxLayer) return;
    const c = color ?? 0xf4cf72;
    const n = count ?? 16;
    const sMin = speedMin ?? 55;
    const sMax = speedMax ?? 210;
    const baseS = sizeScale ? Math.min(0.45, sizeScale * 0.055) : 0.14;
    const key = texKey || "glow";

    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.45;
      const spd = sMin + Math.random() * (sMax - sMin);
      const sc = baseS * (0.6 + Math.random() * 0.85);
      const sp = makeSprite(key, x, y, c, 0.92, sc, true);
      sp.rotation = ang;
      addAnimSprite(fxLayer, sp, {
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        gravity: key === "smokePuff" ? -35 : 85,
        rotSpeed: key === "iceShard" ? (Math.random() - 0.5) * 10 : 0,
        startScaleX: sc,
        startScaleY: sc,
        endScaleX: key === "smokePuff" ? sc * 1.9 : sc * 0.25,
        endScaleY: key === "smokePuff" ? sc * 1.9 : sc * 0.25,
        duration: (key === "smokePuff" ? 0.55 : 0.36) + Math.random() * 0.28
      });
    }
  }

  // 衝撃波リング（fx_tex_ring_shock.webp）
  function spawnRing(x, y, color, startR, endR, duration) {
    if (!initialized) init();
    if (!fxLayer) return;
    const s0 = Math.max(0.05, (startR ?? 8) / 110);
    const s1 = Math.max(0.15, (endR ?? 90) / 110);
    const sp = makeSprite("ringShock", x, y, color ?? 0xf4cf72, 0.95, s0, true);
    sp.rotation = Math.random() * Math.PI * 2;
    addAnimSprite(fxLayer, sp, {
      startScaleX: s0,
      startScaleY: s0,
      endScaleX: s1,
      endScaleY: s1,
      rotSpeed: 0.8,
      duration: duration ?? 0.42
    });
  }

  // 光柱（fx_tex_pillar_beam.webp）
  function spawnLightBeam(x, color, width, duration) {
    if (!initialized) init();
    if (!fxLayer || !app) return;
    const h = app.screen.height || 844;
    const wScale = Math.max(0.25, (width ?? 110) / 140);
    const sp = makeSprite(
      "pillarBeam",
      x,
      h * 0.45,
      color ?? 0xf4cf72,
      0.9,
      1,
      true
    );
    sp.height = h * 1.08;
    addAnimSprite(fxLayer, sp, {
      startScaleX: wScale,
      startScaleY: sp.scale.y,
      endScaleX: wScale * 0.35,
      endScaleY: sp.scale.y,
      duration: duration ?? 0.68
    });
  }

  // 斬撃軌跡（三日月 / 重撃）
  function spawnSlash(x, y, color, scale, isHeavy, angle) {
    if (!initialized) init();
    if (!fxLayer) return;
    const key = isHeavy ? "slashHeavy" : "slashCrescent";
    const sc = scale ?? 0.72;
    const sp = makeSprite(key, x, y, color ?? 0xffffff, 1, sc, true);
    sp.rotation = angle !== undefined ? angle : (Math.random() - 0.5) * 1.6;
    addAnimSprite(fxLayer, sp, {
      startScaleX: sc * 0.75,
      startScaleY: sc * 0.75,
      endScaleX: sc * 1.25,
      endScaleY: sc * 1.15,
      rotSpeed: isHeavy ? 0.6 : 1.8,
      duration: isHeavy ? 0.32 : 0.24
    });
  }

  // 閃光フレア（十字〜八芒）
  function spawnImpactStar(x, y, color, scale, duration) {
    if (!initialized) init();
    if (!fxLayer) return;
    const sc = scale ?? 0.58;
    const sp = makeSprite(
      "impactStar",
      x,
      y,
      color ?? 0xffffff,
      1,
      sc * 0.5,
      true
    );
    sp.rotation = Math.random() * Math.PI * 0.5;
    addAnimSprite(fxLayer, sp, {
      startScaleX: sc * 0.5,
      startScaleY: sc * 0.5,
      endScaleX: sc * 1.28,
      endScaleY: sc * 1.28,
      rotSpeed: 1.2,
      duration: duration ?? 0.26
    });
  }

  // 魔法陣（fx_tex_magic_circle.webp）
  function spawnMagicCircle(x, y, color, radius, duration) {
    if (!initialized) init();
    if (!groundLayer) return;
    const sc = Math.max(0.25, (radius ?? 80) / 115);
    const sp = makeSprite(
      "magicCircle",
      x,
      y,
      color ?? 0xf4cf72,
      0.9,
      sc * 0.6,
      true
    );
    addAnimSprite(groundLayer, sp, {
      startScaleX: sc * 0.6,
      startScaleY: sc * 0.6,
      endScaleX: sc * 1.1,
      endScaleY: sc * 1.1,
      rotSpeed: 1.9,
      duration: duration ?? 0.75
    });
  }

  // 稲妻（fx_tex_lightning.webp）
  function spawnLightning(x, y, color, scale, duration) {
    if (!initialized) init();
    if (!fxLayer) return;
    const sc = scale ?? 0.85;
    const sp = makeSprite(
      "lightning",
      x,
      y - 40,
      color ?? 0x7dd3fc,
      1,
      sc,
      true
    );
    sp.rotation = (Math.random() - 0.5) * 0.4;
    addAnimSprite(fxLayer, sp, {
      startScaleX: sc * 0.9,
      startScaleY: sc,
      endScaleX: sc * 1.15,
      endScaleY: sc * 1.05,
      duration: duration ?? 0.24
    });
  }

  // 炎の舌（fx_tex_flame_lick.webp）
  function spawnFlamePillar(x, y, color, scale, duration) {
    if (!initialized) init();
    if (!fxLayer) return;
    const sc = scale ?? 0.72;
    const sp = makeSprite(
      "flameLick",
      x,
      y - 14,
      color ?? 0xf97316,
      0.95,
      sc * 0.6,
      true
    );
    addAnimSprite(fxLayer, sp, {
      vy: -42,
      startScaleX: sc * 0.7,
      startScaleY: sc * 0.55,
      endScaleX: sc * 1.05,
      endScaleY: sc * 1.35,
      duration: duration ?? 0.44
    });
  }

  // 地面ひび割れ（fx_tex_crack_ground.webp）
  function spawnGroundCrack(x, y, color, scale, duration) {
    if (!initialized) init();
    if (!groundLayer) return;
    const sc = scale ?? 0.85;
    const sp = makeSprite(
      "crackGround",
      x,
      y,
      color ?? 0xffffff,
      0.85,
      sc,
      true
    );
    sp.rotation = Math.random() * Math.PI * 2;
    addAnimSprite(groundLayer, sp, {
      startScaleX: sc * 0.85,
      startScaleY: sc * 0.85,
      endScaleX: sc * 1.0,
      endScaleY: sc * 1.0,
      duration: duration ?? 1.2
    });
  }

  function flash(color, alpha) {
    if (!initialized) init();
    flashColor = color ?? 0xffffff;
    flashAlpha = Math.max(flashAlpha, alpha ?? 0.55);
  }

  function shake(power, duration) {
    shakePower = Math.max(shakePower, power ?? 8);
    shakeTime = Math.max(shakeTime, duration ?? 0.25);
  }

  function update(delta) {
    const dt = Math.min(0.05, delta / 60);
    const w = app.screen.width || 390;
    const h = app.screen.height || 844;

    // 1. ホーム／ガチャ／商店の浮遊パーティクル（タイトル・スプラッシュは無演出）
    const isTopActive = document
      .getElementById("screen-top")
      ?.classList.contains("active");
    const isGachaActive = document
      .getElementById("screen-gacha")
      ?.classList.contains("active");
    const isShopActive = document
      .getElementById("screen-shop")
      ?.classList.contains("active");
    ambientLayer.visible = Boolean(
      isTopActive || isGachaActive || isShopActive
    );

    if (ambientLayer.visible) {
      for (const dot of ambientDots) {
        dot.phase += dt * 2.1;
        dot.sp.x += dot.vx * dt + Math.sin(dot.phase) * 0.28;
        dot.sp.y += dot.vy * dt;
        dot.sp.alpha = dot.baseAlpha * (0.55 + Math.sin(dot.phase) * 0.45);
        if (dot.sp.y < -30) {
          dot.sp.y = h + 30;
          dot.sp.x = Math.random() * w;
        }
        if (dot.sp.x < -30) dot.sp.x = w + 30;
        if (dot.sp.x > w + 30) dot.sp.x = -30;
      }
    }

    // 2. 全スプライトFXアニメーション更新
    for (let i = spritesFx.length - 1; i >= 0; i--) {
      const fx = spritesFx[i];
      fx.life += dt;
      const rawT = fx.life / fx.maxLife;
      if (rawT >= 1) {
        fx.layer.removeChild(fx.sp);
        fx.sp.destroy();
        spritesFx.splice(i, 1);
        continue;
      }
      const t = fx.easeOut ? 1 - Math.pow(1 - rawT, 3) : rawT;
      fx.vy += fx.gravity * dt;
      fx.sp.x += fx.vx * dt;
      fx.sp.y += fx.vy * dt;
      fx.sp.rotation += fx.rotSpeed * dt;
      fx.sp.scale.set(
        fx.startScaleX + (fx.endScaleX - fx.startScaleX) * t,
        fx.startScaleY + (fx.endScaleY - fx.startScaleY) * t
      );
      fx.sp.alpha = fx.startAlpha + (fx.endAlpha - fx.startAlpha) * rawT;
    }

    // 3. 画面フラッシュ
    if (flashAlpha > 0.01) {
      flashOverlay.clear();
      flashOverlay.beginFill(flashColor, flashAlpha);
      flashOverlay.drawRect(0, 0, w, h);
      flashOverlay.endFill();
      flashAlpha *= Math.pow(0.08, dt);
    } else if (flashAlpha !== 0) {
      flashAlpha = 0;
      flashOverlay.clear();
    }

    // 4. 画面シェイク
    const shell = document.getElementById("app-shell");
    if (shell) {
      if (shakeTime > 0) {
        shakeTime -= dt;
        const sx = (Math.random() - 0.5) * 2 * shakePower;
        const sy = (Math.random() - 0.5) * 2 * shakePower;
        shell.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      } else if (shell.style.transform) {
        shell.style.transform = "";
        shakePower = 0;
      }
    }
  }

  function playJobSwitchFx(jobId) {
    if (!initialized) init();
    if (!app) return;
    const colorMap = {
      pyro: 0xf97316,
      frost: 0x38bdf8,
      priest: 0xfef08a,
      aegis: 0xfacc15,
      reaper: 0xa855f7,
      weaver: 0x9333ea
    };
    const color = colorMap[jobId] || 0x7dd3fc;
    const cx = app.screen.width * 0.25;
    const cy = app.screen.height * 0.48;
    spawnMagicCircle(cx, cy, color, 88, 0.58);
    spawnImpactStar(cx, cy, color, 0.55, 0.34);
    spawnBurst(cx, cy, color, 14, 50, 175, 2.5, "glow");
  }

  function playGachaSummon(maxStar) {
    if (!initialized) init();
    if (!app) return;
    const cx = app.screen.width * 0.5;
    const cy = app.screen.height * 0.44;
    const palette = { 1: 0x94a3b8, 2: 0x60a5fa, 3: 0xf4cf72, 4: 0xff2a55 };
    const color = palette[maxStar] || 0xf4cf72;
    spawnLightBeam(
      cx,
      color,
      maxStar >= 4 ? 220 : maxStar === 3 ? 150 : 95,
      0.9
    );
    spawnMagicCircle(cx, cy, color, maxStar >= 4 ? 160 : 120, 0.95);
    spawnRing(cx, cy, color, 16, maxStar >= 4 ? 240 : 150, 0.58);
    spawnImpactStar(
      cx,
      cy,
      maxStar >= 4 ? 0xfef08a : color,
      maxStar >= 4 ? 1.1 : 0.72,
      0.5
    );
    spawnBurst(
      cx,
      cy,
      color,
      maxStar >= 4 ? 34 : maxStar === 3 ? 22 : 12,
      80,
      310,
      3.2,
      "glow"
    );
    if (maxStar >= 4) {
      spawnLightning(cx, cy, 0xfef08a, 1.0, 0.32);
    }
    flash(color, maxStar >= 4 ? 0.68 : maxStar === 3 ? 0.42 : 0.22);
    if (maxStar >= 3) shake(maxStar >= 4 ? 12 : 6, maxStar >= 4 ? 0.42 : 0.22);
  }

  function playForgeResult(isSuccess) {
    if (!initialized) init();
    if (!app) return;
    const cx = app.screen.width * 0.5;
    const cy = app.screen.height * 0.46;
    if (isSuccess) {
      spawnLightBeam(cx, 0xfde047, 135, 0.65);
      spawnMagicCircle(cx, cy, 0xf4cf72, 115, 0.65);
      spawnImpactStar(cx, cy, 0xfef08a, 0.92, 0.42);
      spawnBurst(cx, cy, 0xfde047, 26, 85, 260, 3.2, "glow");
      flash(0xfef08a, 0.4);
      shake(6, 0.2);
    } else {
      spawnRing(cx, cy, 0xff4d6d, 10, 125, 0.42);
      spawnBurst(cx, cy, 0x94a3b8, 18, 55, 190, 2.8, "smokePuff");
      flash(0x7f1d1d, 0.42);
      shake(10, 0.3);
    }
  }

  function playShopPurchase() {
    if (!initialized) init();
    if (!app) return;
    const cx = app.screen.width * 0.5;
    const cy = app.screen.height * 0.5;
    spawnRing(cx, cy, 0xf4cf72, 10, 115, 0.4);
    spawnImpactStar(cx, cy, 0xfef08a, 0.56, 0.3);
    spawnBurst(cx, cy, 0xfde047, 16, 65, 195, 2.6, "glow");
  }

  function bindButtonJuice() {
    document.addEventListener(
      "pointerdown",
      (e) => {
        const btn = e.target.closest("button");
        if (!btn || !initialized || !app) return;
        const shell = document.getElementById("app-shell");
        if (!shell) return;
        const sRect = shell.getBoundingClientRect();
        const x = e.clientX - sRect.left;
        const y = e.clientY - sRect.top;
        if (x < 0 || y < 0 || x > sRect.width || y > sRect.height) return;

        const isGold =
          btn.classList.contains("btn-dive-abyss") ||
          btn.classList.contains("btn-primary-abyss") ||
          btn.classList.contains("accent") ||
          btn.id === "btn-skill-ult";
        const color = isGold ? 0xf4cf72 : 0x7dd3fc;
        spawnRing(x, y, color, 4, 38, 0.28);
        spawnImpactStar(x, y, color, 0.26, 0.2);
      },
      { passive: true }
    );
  }

  // v3.0 オンデマンド固有FXテクスチャ管理（階層切替で読込＆不要分メモリ解放）
  const dynamicTextures = new Map();

  function preloadDynamicTexture(url) {
    if (!url || !canUsePixi()) return null;
    if (dynamicTextures.has(url)) return dynamicTextures.get(url);

    const entry = { tex: null, status: "loading" };
    dynamicTextures.set(url, entry);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!dynamicTextures.has(url)) return;
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth || img.width;
        c.height = img.naturalHeight || img.height;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0);
        const imData = g.getImageData(0, 0, c.width, c.height);
        const d = imData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = Math.max(d[i], d[i + 1], d[i + 2]);
          if (lum < 24) {
            d[i + 3] = 0;
          } else if (lum < 68) {
            d[i + 3] = Math.round(((lum - 24) / 44) * d[i + 3]);
          }
        }
        g.putImageData(imData, 0, 0);
        entry.tex = window.PIXI.Texture.from(c);
        entry.status = "ready";
      } catch (e) {
        entry.tex = window.PIXI.Texture.from(img);
        entry.status = "ready";
      }
    };
    img.onerror = () => {
      entry.status = "error";
    };
    img.src = url;
    return entry;
  }

  function preloadDynamicTextures(urls) {
    if (!Array.isArray(urls)) return;
    urls.forEach((u) => {
      if (u) preloadDynamicTexture(u);
    });
  }

  function unloadUnusedDynamicTextures(keepUrls) {
    const keepSet = new Set(Array.isArray(keepUrls) ? keepUrls : []);
    for (const [url, entry] of dynamicTextures.entries()) {
      if (keepSet.has(url)) continue;
      try {
        if (entry && entry.tex && typeof entry.tex.destroy === "function") {
          entry.tex.destroy(true);
        }
      } catch (e) {}
      dynamicTextures.delete(url);
    }
  }

  function spawnDynamicSprite(url, opts) {
    if (!initialized) init();
    if (!fxLayer || !url) return false;
    const entry = dynamicTextures.get(url);
    if (!entry || entry.status !== "ready" || !entry.tex) {
      if (!entry) preloadDynamicTexture(url);
      return false;
    }
    const o = opts || {};
    const targetLayer = o.ground && groundLayer ? groundLayer : fxLayer;
    const sp = new window.PIXI.Sprite(entry.tex);
    sp.anchor.set(0.5);
    sp.x = o.x ?? 0;
    sp.y = o.y ?? 0;
    sp.tint = o.color ?? 0xffffff;
    sp.alpha = o.startAlpha ?? 0.95;
    sp.rotation = o.rotation ?? 0;
    if (o.blendAdd !== false) {
      sp.blendMode = window.PIXI.BLEND_MODES.ADD;
    }
    const sc = o.scale ?? 0.5;
    sp.scale.set(o.startScaleX ?? sc, o.startScaleY ?? sc);
    addAnimSprite(targetLayer, sp, {
      vx: o.vx ?? 0,
      vy: o.vy ?? 0,
      gravity: o.gravity ?? 0,
      rotSpeed: o.rotSpeed ?? 0,
      startScaleX: o.startScaleX ?? sc,
      startScaleY: o.startScaleY ?? sc,
      endScaleX: o.endScaleX ?? sc * 1.15,
      endScaleY: o.endScaleY ?? sc * 1.15,
      startAlpha: o.startAlpha ?? 0.95,
      endAlpha: o.endAlpha ?? 0,
      duration: o.duration ?? 0.38,
      easeOut: o.easeOut !== false
    });
    return true;
  }

  window.ABYSS_VFX = {
    init,
    spawnBurst,
    spawnRing,
    spawnLightBeam,
    spawnSlash,
    spawnImpactStar,
    spawnMagicCircle,
    spawnLightning,
    spawnFlamePillar,
    spawnGroundCrack,
    flash,
    shake,
    playGachaSummon,
    playForgeResult,
    playShopPurchase,
    playJobSwitchFx,
    preloadDynamicTexture,
    preloadDynamicTextures,
    unloadUnusedDynamicTextures,
    spawnDynamicSprite
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      init();
      bindButtonJuice();
    });
  } else {
    init();
    bindButtonJuice();
  }
})();
