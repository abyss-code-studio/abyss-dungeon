/* =========================================================
   abyss -深淵のダンジョン- 共通 PixiJS VFX エンジン
   ※全画面のガチャ・鍛冶・商店・ホーム・ボタン演出をGPUで高速描画
========================================================= */
(function () {
  let app = null;
  let rootLayer = null;
  let ambientLayer = null;
  let fxLayer = null;
  let initialized = false;

  const particles = [];
  const rings = [];
  const beams = [];
  const ambientDots = [];
  const auraOrbs = [];
  let titleTime = 0;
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

      rootLayer = new window.PIXI.Container();
      ambientLayer = new window.PIXI.Container();
      fxLayer = new window.PIXI.Container();
      flashOverlay = new window.PIXI.Graphics();

      rootLayer.addChild(ambientLayer);
      rootLayer.addChild(fxLayer);
      rootLayer.addChild(flashOverlay);
      app.stage.addChild(rootLayer);

      createAmbientParticles(28);
      createAbyssAuraOrbs();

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
      const g = new window.PIXI.Graphics();
      const color = i % 3 === 0 ? 0xf4cf72 : i % 3 === 1 ? 0xa78bfa : 0x7dd3fc;
      const r = 1.2 + Math.random() * 2.2;
      g.beginFill(color, 0.35 + Math.random() * 0.35);
      g.drawCircle(0, 0, r);
      g.endFill();
      g.x = Math.random() * w;
      g.y = Math.random() * h;
      g.blendMode = window.PIXI.BLEND_MODES.ADD;
      ambientLayer.addChild(g);
      ambientDots.push({
        g,
        vx: (Math.random() - 0.5) * 10,
        vy: -12 - Math.random() * 18,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function createAbyssAuraOrbs() {
    if (!ambientLayer || !canUsePixi()) return;
    const w = app.screen.width || 390;
    const h = app.screen.height || 844;
    const specs = [
      { color: 0x7c3aed, r: 150, alpha: 0.14, speed: 0.45, oy: 0.34 },
      { color: 0x4f46e5, r: 130, alpha: 0.12, speed: -0.38, oy: 0.52 },
      { color: 0xf4cf72, r: 95, alpha: 0.08, speed: 0.62, oy: 0.42 },
      { color: 0xe11d48, r: 110, alpha: 0.09, speed: -0.52, oy: 0.72 }
    ];
    specs.forEach((sp, i) => {
      const g = new window.PIXI.Graphics();
      g.beginFill(sp.color, sp.alpha);
      g.drawCircle(0, 0, sp.r);
      g.endFill();
      g.beginFill(sp.color, sp.alpha * 0.6);
      g.drawCircle(0, 0, sp.r * 0.55);
      g.endFill();
      g.x = w * 0.5;
      g.y = h * sp.oy;
      g.blendMode = window.PIXI.BLEND_MODES.ADD;
      ambientLayer.addChildAt(g, 0);
      auraOrbs.push({
        g,
        baseX: w * 0.5,
        baseY: h * sp.oy,
        oyRatio: sp.oy,
        speed: sp.speed,
        phase: i * 1.6
      });
    });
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
    spawnRing(cx, cy, color, 10, 96, 0.38);
    spawnBurst(cx, cy, color, 18, 50, 180, 3.0);
  }

  function spawnBurst(x, y, color, count, speedMin, speedMax, size) {
    if (!initialized) init();
    if (!fxLayer) return;
    const c = color ?? 0xf4cf72;
    const n = count ?? 18;
    const sMin = speedMin ?? 60;
    const sMax = speedMax ?? 220;
    const rBase = size ?? 3.2;

    for (let i = 0; i < n; i++) {
      const g = new window.PIXI.Graphics();
      const r = rBase * (0.6 + Math.random() * 0.8);
      g.beginFill(c, 0.95);
      g.drawCircle(0, 0, r);
      g.endFill();
      g.x = x;
      g.y = y;
      g.blendMode = window.PIXI.BLEND_MODES.ADD;
      fxLayer.addChild(g);

      const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
      const spd = sMin + Math.random() * (sMax - sMin);
      particles.push({
        g,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        gravity: 90,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35
      });
    }
  }

  function spawnRing(x, y, color, startR, endR, duration) {
    if (!initialized) init();
    if (!fxLayer) return;
    const g = new window.PIXI.Graphics();
    g.x = x;
    g.y = y;
    g.blendMode = window.PIXI.BLEND_MODES.ADD;
    fxLayer.addChild(g);
    rings.push({
      g,
      color: color ?? 0xf4cf72,
      startR: startR ?? 8,
      endR: endR ?? 90,
      life: 0,
      maxLife: duration ?? 0.45
    });
  }

  function spawnLightBeam(x, color, width, duration) {
    if (!initialized) init();
    if (!fxLayer || !app) return;
    const g = new window.PIXI.Graphics();
    g.blendMode = window.PIXI.BLEND_MODES.ADD;
    fxLayer.addChild(g);
    beams.push({
      g,
      x,
      color: color ?? 0xf4cf72,
      width: width ?? 110,
      life: 0,
      maxLife: duration ?? 0.65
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
      for (const orb of auraOrbs) {
        orb.g.visible = false;
      }
      for (const dot of ambientDots) {
        dot.phase += dt * 2.2;
        dot.g.x += dot.vx * dt + Math.sin(dot.phase) * 0.25;
        dot.g.y += dot.vy * dt;
        dot.g.alpha = 0.25 + (Math.sin(dot.phase) * 0.5 + 0.5) * 0.55;
        if (dot.g.y < -10) {
          dot.g.y = h + 10;
          dot.g.x = Math.random() * w;
        }
        if (dot.g.x < -10) dot.g.x = w + 10;
        if (dot.g.x > w + 10) dot.g.x = -10;
      }
    }

    // 2. バースト粒子
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      const t = p.life / p.maxLife;
      if (t >= 1) {
        fxLayer.removeChild(p.g);
        p.g.destroy();
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.g.x += p.vx * dt;
      p.g.y += p.vy * dt;
      p.g.alpha = 1 - t;
      p.g.scale.set(1 - t * 0.6);
    }

    // 3. 衝撃波リング
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life += dt;
      const t = r.life / r.maxLife;
      if (t >= 1) {
        fxLayer.removeChild(r.g);
        r.g.destroy();
        rings.splice(i, 1);
        continue;
      }
      const ease = 1 - Math.pow(1 - t, 3);
      const rad = r.startR + (r.endR - r.startR) * ease;
      r.g.clear();
      r.g.lineStyle(Math.max(1, 5 * (1 - t)), r.color, 1 - t);
      r.g.drawCircle(0, 0, rad);
    }

    // 4. 光柱（ガチャ・鍛冶成功用）
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      b.life += dt;
      const t = b.life / b.maxLife;
      if (t >= 1) {
        fxLayer.removeChild(b.g);
        b.g.destroy();
        beams.splice(i, 1);
        continue;
      }
      const curW = b.width * (1 - t * 0.45);
      b.g.clear();
      b.g.beginFill(b.color, (1 - t) * 0.55);
      b.g.drawRect(b.x - curW / 2, 0, curW, h);
      b.g.endFill();
      b.g.beginFill(0xffffff, (1 - t) * 0.45);
      b.g.drawRect(b.x - curW * 0.22, 0, curW * 0.44, h);
      b.g.endFill();
    }

    // 5. 画面フラッシュ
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

    // 6. 画面シェイク（app-shell全体を小刻みに揺らす）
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

  // ガチャ（英霊の義）召喚演出
  function playGachaSummon(maxStar) {
    if (!initialized) init();
    if (!app) return;
    const cx = app.screen.width * 0.5;
    const cy = app.screen.height * 0.44;
    const palette = {
      1: 0x94a3b8,
      2: 0x60a5fa,
      3: 0xf4cf72,
      4: 0xff2a55
    };
    const color = palette[maxStar] || 0xf4cf72;
    spawnLightBeam(
      cx,
      color,
      maxStar >= 4 ? 190 : maxStar === 3 ? 130 : 80,
      0.85
    );
    spawnRing(cx, cy, color, 16, maxStar >= 4 ? 220 : 140, 0.55);
    spawnBurst(
      cx,
      cy,
      color,
      maxStar >= 4 ? 46 : maxStar === 3 ? 28 : 16,
      80,
      320,
      4
    );
    flash(color, maxStar >= 4 ? 0.72 : maxStar === 3 ? 0.45 : 0.25);
    if (maxStar >= 3) shake(maxStar >= 4 ? 12 : 6, maxStar >= 4 ? 0.42 : 0.22);
  }

  // 鍛冶演出（成功／失敗）
  function playForgeResult(isSuccess) {
    if (!initialized) init();
    if (!app) return;
    const cx = app.screen.width * 0.5;
    const cy = app.screen.height * 0.46;
    if (isSuccess) {
      spawnLightBeam(cx, 0xfde047, 120, 0.65);
      spawnRing(cx, cy, 0xf4cf72, 12, 150, 0.45);
      spawnBurst(cx, cy, 0xfde047, 32, 90, 280, 3.8);
      flash(0xfef08a, 0.42);
      shake(6, 0.2);
    } else {
      spawnRing(cx, cy, 0xff4d6d, 10, 120, 0.4);
      spawnBurst(cx, cy, 0x94a3b8, 22, 60, 200, 3.0);
      flash(0x7f1d1d, 0.45);
      shake(10, 0.3);
    }
  }

  // 英霊商店 購入演出
  function playShopPurchase() {
    if (!initialized) init();
    if (!app) return;
    const cx = app.screen.width * 0.5;
    const cy = app.screen.height * 0.5;
    spawnRing(cx, cy, 0xf4cf72, 10, 110, 0.4);
    spawnBurst(cx, cy, 0xfde047, 22, 70, 210, 3.2);
  }

  // 全画面UIボタンのタップ演出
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
        spawnRing(x, y, color, 4, 34, 0.28);
        spawnBurst(x, y, color, 6, 30, 90, 2.0);
      },
      { passive: true }
    );
  }

  window.ABYSS_VFX = {
    init,
    spawnBurst,
    spawnRing,
    spawnLightBeam,
    flash,
    shake,
    playGachaSummon,
    playForgeResult,
    playShopPurchase,
    playJobSwitchFx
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
