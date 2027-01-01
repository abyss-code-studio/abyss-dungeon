/* =========================================================
   abyss -深淵のダンジョン- 完全見下ろし2Dダンジョン探索・戦闘
   ※B100Fエンドレス毎階層ランダムバイオーム / 特殊部屋固定背景
   ※同行PTメンバー壁はまり完全防止 / エスケープ専用帰還処理
   ※宝箱ポップアップ＆レジェンダリー/ミシック特別演出
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;

  // === Step 2-D: 2.5Dマップ・環境・ギミック画像プリロード ===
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
    texCircle: "assets/img/fx_tex_magic_circle.webp"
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

  function tileHash(tx, ty) {
    const n = Math.sin(tx * 127.1 + ty * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  const TILE = 40;
  const MAP_W = 28;
  const MAP_H = 22;

  let canvas, ctx, miniCanvas, miniCtx;
  let active = false;
  let rafId = null;
  let lastTime = 0;
  let accTime = 0;
  let chestAutoTimer = null;
  let descendingFloor = false;
  let respawnConfirmOpen = false;
  let pausedByUi = false;
  let stairWarnCooldown = 0;
  let stairWarnTimer = null;
  let ptHudCollapsed = false;
  let selectedEnemyUid = null;
  let hitStopTimer = 0;

  function worldToScreen(wx, wy) {
    if (!canvas) return { x: 195, y: 422 };
    const st = STATE.get();
    const zoom = (st && st.settings && st.settings.zoom) || 1.0;
    return {
      x: (wx - camera.x) * zoom,
      y: (wy - camera.y) * zoom
    };
  }

  function triggerVfxAt(wx, wy, colorHex, count, ringEndR) {
    const VFX = window.ABYSS_VFX;
    if (!VFX) return;
    const pos = worldToScreen(wx, wy);
    VFX.spawnBurst(pos.x, pos.y, colorHex, count || 14, 70, 220, 3.2);
    if (ringEndR) {
      VFX.spawnRing(pos.x, pos.y, colorHex, 8, ringEndR, 0.36);
    }
  }

  function openRespawnConfirmPanel() {
    if (!active) return;
    respawnConfirmOpen = true;
    let panel = document.getElementById("respawn-confirm-overlay");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "respawn-confirm-overlay";
      panel.style.cssText =
        "position:fixed;inset:0;z-index:45;background:rgba(4,6,12,0.78);display:flex;align-items:center;justify-content:center;padding:20px;";
      panel.innerHTML = `
        <div style="width:100%;max-width:340px;background:linear-gradient(160deg,#241528 0%,#101322 100%);border:2px solid #f4cf72;border-radius:16px;padding:18px 16px;text-align:center;box-shadow:0 0 28px rgba(244,207,114,0.4);">
          <div style="display:inline-block;font-size:10px;letter-spacing:0.18em;color:#f4cf72;border:1px solid rgba(244,207,114,0.5);padding:2px 10px;border-radius:999px;margin-bottom:8px;">RESPAWN CONFIRM</div>
          <h4 style="font-size:16px;color:#fff;margin-bottom:6px;">リスポーン（安置エリア）に戻りますか？</h4>
          <p style="font-size:11.5px;color:#e2e8f0;line-height:1.55;margin-bottom:14px;">現在の状態を保存して探索を切り上げ、安置エリアへ帰還します。</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" id="btn-respawn-cancel" class="btn-ghost-abyss">探索を続ける</button>
            <button type="button" id="btn-respawn-confirm" class="btn-primary-abyss">リスポーンへ戻る</button>
          </div>
        </div>
      `;
      document.body.appendChild(panel);
      document
        .getElementById("btn-respawn-cancel")
        ?.addEventListener("click", () => {
          closeRespawnConfirmPanel();
        });
      document
        .getElementById("btn-respawn-confirm")
        ?.addEventListener("click", () => {
          closeRespawnConfirmPanel();
          escapeDungeon();
        });
    }
    panel.classList.remove("hidden");
  }

  function closeRespawnConfirmPanel() {
    respawnConfirmOpen = false;
    document.getElementById("respawn-confirm-overlay")?.classList.add("hidden");
  }

  let floorData = {
    chapter: 1,
    floor: 1,
    biome: DATA.biomes[0],
    bgImagePath: "assets/img/bg_grass_1.webp",
    roomType: "normal",
    tiles: [],
    explored: [],
    rooms: [],
    stairPos: { x: 20, y: 15 },
    fountainPos: null,
    fountainUsed: false,
    treasureChests: [],
    enemies: [],
    boss: null,
    projectiles: [],
    particles: [],
    floatingTexts: [],
    logs: []
  };

  let playerEnt = {
    x: 200,
    y: 200,
    radius: 11,
    hp: 125,
    maxHp: 125,
    mp: 40,
    maxMp: 40,
    atk: 24,
    def: 12,
    spd: 1.0,
    facingAngle: 0,
    atkCooldown: 0,
    skillCooldowns: [0, 0, 0, 0],
    ultGauge: 0,
    ultCooldown: 0,
    invulnTimer: 0,
    stuckTimer: 0,
    lastCheckX: 0,
    lastCheckY: 0,
    comboCount: 0,
    shield: 0,
    buffs: {},
    statuses: {}
  };

  let followerEnts = [];

  // 属性相性（fire/ice/holy/dark/none）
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

  // 職業IDから簡易攻撃属性を取得
  function getJobElement(jobId) {
    if (jobId === "pyro") return "fire";
    if (jobId === "frost") return "ice";
    if (jobId === "priest" || jobId === "aegis") return "holy";
    if (jobId === "reaper" || jobId === "weaver") return "dark";
    return "none";
  }

  // 状態異常付与（bossは持続短縮・免疫あり）
  function applyStatus(ent, statusKey, duration, stacks = 1) {
    if (!ent || ent.hp <= 0) return;
    if (!ent.statuses) ent.statuses = {};
    const now = performance.now() * 0.001;
    const isBoss = Boolean(ent.isBoss);
    let dur = duration;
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
        dur = duration * 0.8;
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

  // 状態異常の極小カラーバッジ描画
  function drawStatusBadges(ent, cx, topY) {
    if (!ent.statuses) return;
    const meta = {
      burn: { color: "#f97316", label: "火" },
      freeze: { color: "#38bdf8", label: "凍" },
      poison: { color: "#a855f7", label: "毒" },
      slow: { color: "#60a5fa", label: "遅" },
      defBreak: { color: "#fbbf24", label: "破" },
      stun: { color: "#fde047", label: "気" }
    };
    const keys = Object.keys(ent.statuses).filter(
      (k) => ent.statuses[k].time > 0
    );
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

  const keys = {};
  let stickState = {
    pointerId: null,
    originX: 0,
    originY: 0,
    dx: 0,
    dy: 0,
    active: false
  };
  let pinchState = {
    active: false,
    startDist: 0,
    startZoom: 1.0
  };

  let camera = { x: 0, y: 0 };
  let onEscapeCallback = null;
  let onChapterClearCallback = null;
  let onEndingCallback = null;

  function playDungeonBgm() {
    const SOUND = window.ABYSS_SOUND;
    if (!SOUND || typeof SOUND.playBgm !== "function") return;
    const isBossActive =
      floorData.roomType === "boss" &&
      Boolean(floorData.boss && floorData.boss.hp > 0);
    const contextInfo = {
      chapter: floorData.chapter,
      floor: floorData.floor,
      biomeId: floorData.biome ? floorData.biome.id : "grass",
      roomType: floorData.roomType,
      isBossFloor: isBossActive
    };
    if (isBossActive) {
      SOUND.playBgm("boss", contextInfo);
    } else {
      SOUND.playBgm("dungeon", contextInfo);
    }
  }

  function pushLog(msg) {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
    floorData.logs.unshift(`[${ts}] ${msg}`);
    if (floorData.logs.length > 150) floorData.logs.pop();
    const box = document.getElementById("dng-log-box");
    if (box) {
      box.innerHTML = floorData.logs
        .slice(0, 3)
        .map((l) => `<div>${escapeHtml(l)}</div>`)
        .join("");
    }
  }

  function getStairBlockReason() {
    if (floorData.boss && floorData.boss.hp > 0) {
      return "強大な魔力が階段を封じている……！ まずはこの層の主を討ち倒せ！";
    }
    if (floorData.roomType === "monsterHouse") {
      const alive = (floorData.enemies || []).filter((e) => e.hp > 0).length;
      if (alive > 0) {
        return `強烈な殺気が階段を封じている……！ 残る魔物（あと${alive}体）をすべて討伐せよ！`;
      }
    }
    if (floorData.roomType === "treasure") {
      const unopened = (floorData.treasureChests || []).filter(
        (c) => !c.opened
      ).length;
      if (unopened > 0) {
        return `待つのだ冒険者よ……この部屋にはまだ未開封の宝箱（あと${unopened}個）が眠っている！`;
      }
    }
    if (
      floorData.roomType === "fountain" &&
      floorData.fountainPos &&
      !floorData.fountainUsed
    ) {
      return "神秘の泉が静かに波打っている……恵みを受けずに先へ進むのは惜しいぞ！";
    }
    return null;
  }

  function showStairWarnToast(msg) {
    let el = document.getElementById("dng-stair-warn-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "dng-stair-warn-toast";
      el.style.cssText =
        "position:fixed;top:24%;left:50%;transform:translateX(-50%);z-index:28;max-width:340px;width:88%;background:rgba(28,10,18,0.95);border:2px solid #ff4d6d;border-radius:12px;padding:10px 14px;text-align:center;color:#ffe4e6;font-size:12px;font-weight:700;line-height:1.5;box-shadow:0 0 24px rgba(255,77,109,0.55);pointer-events:none;";
      document.getElementById("screen-dungeon")?.appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove("hidden");
    if (stairWarnTimer) clearTimeout(stairWarnTimer);
    stairWarnTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, 2400);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function pickBiomeForFloor(chapter, floor, isCleared) {
    if (isCleared && floor >= CFG.endlessStartFloor) {
      return DATA.biomes[Math.floor(Math.random() * DATA.biomes.length)];
    }
    const idx = Math.floor((chapter - 1) / 2) % DATA.biomes.length;
    return DATA.biomes[idx];
  }

  function pickBgImagePath(biome, roomType) {
    if (roomType === "monsterHouse") return DATA.specialRoomBgs.monsterHouse;
    if (roomType === "treasure") return DATA.specialRoomBgs.treasure;
    if (roomType === "boss") return DATA.specialRoomBgs.boss;
    const arr = biome.imgs || [biome.img];
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickRareMobSize(floorNum) {
    const r = Math.random() * 100;
    if (floorNum <= 30) return r < 80 ? "s" : r < 98 ? "m" : "l";
    if (floorNum <= 70) return r < 40 ? "s" : r < 85 ? "m" : "l";
    if (floorNum <= 100) return r < 15 ? "s" : r < 60 ? "m" : "l";
    return r < 5 ? "s" : r < 35 ? "m" : "l";
  }

  function spawnRareMobEntity(tpl, x, y, scaleMult, isMH) {
    if (!tpl) return null;
    const st = STATE.get();
    const maxHp = Math.max(20, Math.round(tpl.hp * scaleMult));
    const ent = {
      uid:
        "rare_" +
        tpl.id +
        "_" +
        Date.now() +
        "_" +
        Math.random().toString(36).slice(2, 5),
      tplId: tpl.id,
      name: tpl.name,
      isBoss: false,
      isRareMob: true,
      rareKind: tpl.kind, // "exp" | "gold"
      auraColor: tpl.auraColor || (tpl.kind === "exp" ? "#38bdf8" : "#facc15"),
      evasion: tpl.evasion || 0.1,
      expMult: tpl.expMult || 1,
      goldMult: tpl.goldMult || 1,
      stoneDrop: tpl.stoneDrop || 0,
      isMH: Boolean(isMH),
      x,
      y,
      radius: tpl.size === "l" ? 15 : tpl.size === "m" ? 13 : 11,
      hp: maxHp,
      maxHp,
      atk: Math.max(2, Math.round(tpl.atk * scaleMult)),
      def: Math.max(2, Math.round(tpl.def * scaleMult)),
      spd: tpl.spd || 1.3,
      atkCooldown: 1.0
    };
    floorData.enemies.push(ent);
    if (!st.bestiarySeen) st.bestiarySeen = {};
    st.bestiarySeen[tpl.id] = true;
    pushLog(`✨ 希少な魔物「${ent.name}」が現れた！`);
    if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("rare");
    return ent;
  }

  function trySpawnRareMobsForFloor(roomType, rooms, scaleMult, floorNum) {
    const list = DATA.rareMobs || [];
    if (!list.length || roomType === "fountain" || roomType === "boss") return;
    let expChance = 0.03;
    let goldChance = 0.03;
    if (roomType === "monsterHouse") {
      expChance = 0.18;
      goldChance = 0.05;
    } else if (roomType === "treasure") {
      expChance = 0.05;
      goldChance = 0.24;
    }
    const pickRoom = () =>
      rooms[
        Math.min(rooms.length - 1, Math.floor(Math.random() * rooms.length))
      ];

    if (Math.random() < expChance) {
      const sz = pickRareMobSize(floorNum);
      const tpl = list.find((m) => m.kind === "exp" && m.size === sz);
      const rm = pickRoom();
      if (tpl && rm) {
        spawnRareMobEntity(
          tpl,
          (rm.cx + (Math.random() - 0.5) * 2) * TILE,
          (rm.cy + (Math.random() - 0.5) * 2) * TILE,
          scaleMult,
          roomType === "monsterHouse"
        );
      }
    }
    if (Math.random() < goldChance) {
      const sz = pickRareMobSize(floorNum);
      const tpl = list.find((m) => m.kind === "gold" && m.size === sz);
      const rm = pickRoom();
      if (tpl && rm) {
        spawnRareMobEntity(
          tpl,
          (rm.cx + (Math.random() - 0.5) * 2) * TILE,
          (rm.cy + (Math.random() - 0.5) * 2) * TILE,
          scaleMult,
          roomType === "monsterHouse"
        );
      }
    }
  }

  function showTransitionOverlay(subText, titleText, descText, themeClass) {
    const overlay = document.getElementById("dungeon-transition-overlay");
    if (!overlay) return;
    overlay.className =
      "dungeon-transition-overlay" + (themeClass ? " " + themeClass : "");
    document.getElementById("transition-sub").textContent = subText;
    document.getElementById("transition-title").textContent = titleText;
    document.getElementById("transition-desc").textContent = descText;
    overlay.classList.remove("hidden");
    overlay.style.animation = "none";
    void overlay.offsetHeight;
    overlay.style.animation = "fadeInOut 0.95s ease forwards";
    setTimeout(() => {
      overlay.classList.add("hidden");
    }, 950);
  }

  function showRareDropCelebration(rarityKey, itemName) {
    if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("rare");
    const toast = document.getElementById("rare-drop-toast");
    const badge = document.getElementById("rare-drop-badge");
    const nameEl = document.getElementById("rare-drop-name");
    if (!toast || !badge || !nameEl) return;
    const isMythic = rarityKey === "mythic";
    badge.textContent = isMythic ? "✦ MYTHIC DROP ✦" : "★ LEGENDARY DROP ★";
    badge.style.background = isMythic ? "#ff2a55" : "#f59e0b";
    badge.style.color = isMythic ? "#fff" : "#141008";
    nameEl.textContent = itemName;
    toast.classList.remove("hidden");
    setTimeout(() => {
      toast.classList.add("hidden");
    }, 2400);
  }

  function openChestPopup(title, desc, itemsList) {
    const st = STATE.get();
    if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("chest");
    const overlay = document.getElementById("chest-popup-overlay");
    if (!overlay) return;
    document.getElementById("chest-popup-title").textContent = title;
    document.getElementById("chest-popup-desc").textContent = desc;
    document.getElementById("chest-popup-items").innerHTML = (itemsList || [])
      .map((it) => `<div class="chest-reward-chip">${escapeHtml(it)}</div>`)
      .join("");
    overlay.classList.remove("hidden");

    if (chestAutoTimer) {
      clearTimeout(chestAutoTimer);
      chestAutoTimer = null;
    }
    if (st.settings.autoBattle) {
      chestAutoTimer = setTimeout(() => {
        closeChestPopup();
      }, 3000);
    }
  }

  function closeChestPopup() {
    if (chestAutoTimer) {
      clearTimeout(chestAutoTimer);
      chestAutoTimer = null;
    }
    document.getElementById("chest-popup-overlay")?.classList.add("hidden");
  }

  function generateFloor(chapter, floor, skipCutin) {
    const st = STATE.get();
    floor = Math.max(1, Number(floor) || st.progress.floor || 1);
    chapter = calcChapterFromFloor(floor);
    st.progress.chapter = chapter;
    st.progress.floor = floor;

    const dbg = STATE.getDebugFlags ? STATE.getDebugFlags() : {};
    const biome =
      dbg.forceBiomeId && dbg.forceBiomeId !== "random"
        ? DATA.biomes.find((b) => b.id === dbg.forceBiomeId) ||
          pickBiomeForFloor(chapter, floor, st.progress.cleared)
        : pickBiomeForFloor(chapter, floor, st.progress.cleared);
    const isBossFloor =
      dbg.forceRoomType === "boss"
        ? true
        : dbg.forceRoomType && dbg.forceRoomType !== "random"
          ? false
          : floor % 10 === 0;

    const tiles = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(0));
    const explored = Array.from({ length: MAP_H }, () =>
      Array(MAP_W).fill(false)
    );
    const rooms = [];

    let roomType = "normal";
    let themeClass = "";
    let cutinTitle = st.progress.cleared
      ? `ENDLESS B${floor}F`
      : `第${chapter}章 B${floor}F`;
    let cutinDesc = `${biome.name}の深淵へ足を踏み入れた`;

    if (isBossFloor) {
      roomType = "boss";
      themeClass = "boss";
      cutinTitle = `BOSS AREA - B${floor}F`;
      cutinDesc = "深淵の主の気配が迫る……！";
    } else if (dbg.forceRoomType && dbg.forceRoomType !== "random") {
      roomType = dbg.forceRoomType;
      if (roomType === "monsterHouse") {
        themeClass = "monster-house";
        cutinTitle = "MONSTER HOUSE!";
        cutinDesc = "【検証固定】魔物の群れに囲まれた！";
      } else if (roomType === "treasure") {
        themeClass = "treasure";
        cutinTitle = "TREASURE ROOM";
        cutinDesc = "【検証固定】お宝部屋";
      } else if (roomType === "fountain") {
        cutinTitle = "MYSTIC FOUNTAIN";
        cutinDesc = "【検証固定】神秘の泉";
      } else {
        cutinTitle = st.progress.cleared
          ? `ENDLESS B${floor}F`
          : `第${chapter}章 B${floor}F`;
        cutinDesc = "【検証固定】通常エリア";
      }
    } else {
      const roll = Math.random() * 100;
      const rc = CFG.rewards.roomChances;
      if (roll < rc.monsterHouse) {
        roomType = "monsterHouse";
        themeClass = "monster-house";
        cutinTitle = "MONSTER HOUSE!";
        cutinDesc = "魔物の群れに囲まれた！高報酬の好機";
      } else if (roll < rc.monsterHouse + rc.treasure) {
        roomType = "treasure";
        themeClass = "treasure";
        cutinTitle = "TREASURE ROOM";
        cutinDesc = "秘宝の宝箱が眠るお宝部屋";
      } else if (roll < rc.monsterHouse + rc.treasure + rc.fountain) {
        roomType = "fountain";
        cutinTitle = "MYSTIC FOUNTAIN";
        cutinDesc = "神秘の泉がHPとMPを清める";
      }
    }

    const isSingleArenaFloor =
      roomType === "boss" ||
      roomType === "monsterHouse" ||
      roomType === "treasure" ||
      roomType === "fountain";

    if (isSingleArenaFloor) {
      const aw = 18;
      const ah = roomType === "fountain" ? 12 : 14;
      const ax = Math.floor((MAP_W - aw) / 2);
      const ay = Math.floor((MAP_H - ah) / 2);
      const arena = {
        x: ax,
        y: ay,
        w: aw,
        h: ah,
        cx: Math.floor(ax + aw / 2),
        cy: Math.floor(ay + ah / 2)
      };
      rooms.push(arena);
      for (let yy = ay; yy < ay + ah; yy++) {
        for (let xx = ax; xx < ax + aw; xx++) {
          tiles[yy][xx] = 1;
        }
      }
    } else {
      const targetRooms = 6;
      for (
        let attempt = 0;
        attempt < 60 && rooms.length < targetRooms;
        attempt++
      ) {
        const w = 5 + Math.floor(Math.random() * 4);
        const h = 4 + Math.floor(Math.random() * 4);
        const x = 2 + Math.floor(Math.random() * (MAP_W - w - 4));
        const y = 2 + Math.floor(Math.random() * (MAP_H - h - 4));

        const overlaps = rooms.some(
          (r) =>
            x < r.x + r.w + 2 &&
            x + w + 2 > r.x &&
            y < r.y + r.h + 2 &&
            y + h + 2 > r.y
        );
        if (overlaps) continue;

        rooms.push({
          x,
          y,
          w,
          h,
          cx: Math.floor(x + w / 2),
          cy: Math.floor(y + h / 2)
        });
        for (let yy = y; yy < y + h; yy++) {
          for (let xx = x; xx < x + w; xx++) {
            tiles[yy][xx] = 1;
          }
        }
      }

      if (rooms.length === 0) {
        rooms.push({ x: 4, y: 4, w: 12, h: 10, cx: 10, cy: 9 });
        for (let yy = 4; yy < 14; yy++)
          for (let xx = 4; xx < 16; xx++) tiles[yy][xx] = 1;
      }

      for (let i = 1; i < rooms.length; i++) {
        const prev = rooms[i - 1];
        const curr = rooms[i];
        let cx = prev.cx;
        let cy = prev.cy;
        while (cx !== curr.cx) {
          tiles[cy][cx] = 1;
          if (cy + 1 < MAP_H) tiles[cy + 1][cx] = 1;
          cx += cx < curr.cx ? 1 : -1;
        }
        while (cy !== curr.cy) {
          tiles[cy][cx] = 1;
          if (cx + 1 < MAP_W) tiles[cy][cx + 1] = 1;
          cy += cy < curr.cy ? 1 : -1;
        }
        tiles[curr.cy][curr.cx] = 1;
      }
    }

    const bgImagePath =
      roomType === "fountain" &&
      DATA.specialRoomBgs &&
      DATA.specialRoomBgs.fountain
        ? DATA.specialRoomBgs.fountain
        : pickBgImagePath(biome, roomType);

    const startRoom = isSingleArenaFloor
      ? { cx: rooms[0].cx, cy: rooms[0].y + rooms[0].h - 3 }
      : rooms[0];
    const endRoom = isSingleArenaFloor
      ? { cx: rooms[0].cx, cy: rooms[0].y + 2 }
      : rooms[rooms.length - 1];

    playerEnt.x = (startRoom.cx + 0.5) * TILE;
    playerEnt.y = (startRoom.cy + 0.5) * TILE;
    playerEnt.atkCooldown = 0;
    playerEnt.skillCooldowns = [0, 0, 0, 0];
    playerEnt.ultCooldown = 0;
    playerEnt.stuckTimer = 0;

    st.progress.maxFloor = Math.max(
      Number(st.progress.maxFloor) || 1,
      Number(floor) || 1
    );
    if (isBossFloor && typeof st.settings.autoBossSkillSetIndex === "number") {
      if (st.settings.autoBossSkillSetIndex >= 0 && STATE.setActiveSkillSet) {
        STATE.setActiveSkillSet(st.settings.autoBossSkillSetIndex);
      }
    }

    playerEnt.lastCheckX = playerEnt.x;
    playerEnt.lastCheckY = playerEnt.y;

    const stairPos = { x: endRoom.cx, y: endRoom.cy };
    tiles[stairPos.y][stairPos.x] = 2;

    let fountainPos = null;
    if (roomType === "fountain") {
      fountainPos = { x: rooms[0].cx, y: rooms[0].cy };
      tiles[fountainPos.y][fountainPos.x] = 3;
    }

    const treasureChests = [];
    if (roomType === "treasure") {
      for (let i = 0; i < 4; i++) {
        const tr = rooms[i % rooms.length];
        treasureChests.push({
          x: (tr.cx + (i % 2 === 0 ? -1 : 1) + 0.5) * TILE,
          y: (tr.cy + (i < 2 ? -1 : 1) + 0.5) * TILE,
          opened: false
        });
      }
    }

    const biomeMobs = DATA.mobs.filter((m) => m.biome === biome.id);
    const poolMobs = biomeMobs.length ? biomeMobs : DATA.mobs;
    const endlessBoost = st.progress.cleared
      ? 1 + Math.max(0, floor - CFG.endlessStartFloor) * 0.07
      : 1.0;
    // 本編30時間向け難易度曲線（序盤サクサク・中盤〜深層で装備/鍛冶/英霊が効く緩やかな2次曲線）
    const floorCurve =
      1 + (chapter - 1) * 0.28 + Math.pow(Math.max(0, floor - 1), 1.12) * 0.045;
    const scaleMult =
      floorCurve *
      endlessBoost *
      (roomType === "monsterHouse" ? CFG.rewards.monsterHouseMult : 1.0);

    const enemies = [];
    // ディアブロ式パック湧き（通常フロアは階層に応じて8〜14体の群れ）
    const normalMobCount = Math.min(14, 8 + Math.floor((floor - 1) / 15));
    const mobCount =
      roomType === "fountain"
        ? 0
        : roomType === "monsterHouse"
          ? 16
          : isBossFloor
            ? 3
            : normalMobCount;

    for (let i = 0; i < mobCount; i++) {
      const rm =
        rooms[
          Math.min(rooms.length - 1, 1 + (i % Math.max(1, rooms.length - 1)))
        ];
      const tpl = poolMobs[i % poolMobs.length];
      const maxHp = Math.round(tpl.hp * scaleMult);
      enemies.push({
        uid:
          "en_" +
          chapter +
          "_" +
          floor +
          "_" +
          i +
          "_" +
          Math.random().toString(36).slice(2, 6),
        tplId: tpl.id,
        name: tpl.name,
        isBoss: false,
        isMH: roomType === "monsterHouse",
        x: (rm.x + 1 + ((i * 2) % Math.max(1, rm.w - 2)) + 0.5) * TILE,
        y: (rm.y + 1 + ((i * 3) % Math.max(1, rm.h - 2)) + 0.5) * TILE,
        radius: 12,
        hp: maxHp,
        maxHp,
        atk: Math.round(tpl.atk * scaleMult),
        def: Math.round(tpl.def * scaleMult),
        spd: tpl.spd,
        atkCooldown: 0.7 + Math.random() * 0.6
      });
      st.bestiarySeen[tpl.id] = true;
    }

    let boss = null;
    if (isBossFloor) {
      const bTpl =
        st.progress.cleared && floor > CFG.endlessStartFloor
          ? DATA.bosses[Math.floor(Math.random() * DATA.bosses.length)]
          : DATA.bosses.find((b) => b.chapter === chapter) ||
            DATA.bosses[DATA.bosses.length - 1];
      const bMult = (1 + Math.floor((floor - 1) / 10) * 0.4) * endlessBoost;
      const bHp = Math.round(bTpl.hp * bMult);

      boss = {
        uid: "boss_" + chapter + "_" + floor,
        tplId: bTpl.id,
        name: bTpl.name,
        isBoss: true,
        keyItem: bTpl.keyItem,
        x: (endRoom.cx + 0.5) * TILE,
        y: (endRoom.cy - 1 + 0.5) * TILE,
        radius: 19,
        hp: bHp,
        maxHp: bHp,
        atk: Math.round(bTpl.atk * bMult),
        def: Math.round(bTpl.def * bMult),
        spd: 0.95,
        atkCooldown: 1.0
      };
      enemies.push(boss);
      st.bestiarySeen[bTpl.id] = true;
    }

    floorData = {
      chapter,
      floor,
      biome,
      bgImagePath,
      roomType,
      tiles,
      explored,
      rooms,
      stairPos,
      fountainPos,
      fountainUsed: false,
      treasureChests,
      enemies,
      boss,
      projectiles: [],
      particles: [],
      floatingTexts: [],
      logs: []
    };

    syncPartyEntities();
    trySpawnRareMobsForFloor(roomType, rooms, scaleMult, floor);
    if (!st.biomesVisited) st.biomesVisited = {};
    if (biome && biome.id) st.biomesVisited[biome.id] = true;
    revealAround(playerEnt.x, playerEnt.y, 5);
    updateHudDom();

    if (active) playDungeonBgm();

    if (!skipCutin) {
      showTransitionOverlay(
        roomType === "boss"
          ? "BOSS FLOOR"
          : st.progress.cleared
            ? "ENDLESS ABYSS"
            : "ABYSS FLOOR",
        cutinTitle,
        cutinDesc,
        themeClass
      );
    }
    pushLog(`${cutinTitle}（${biome.name}）へ進入`);
  }

  function syncPartyEntities() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    playerEnt.maxHp = comp.maxHp;
    playerEnt.maxMp = comp.maxMp;
    playerEnt.atk = comp.atk;
    playerEnt.def = comp.def;
    playerEnt.spd = comp.spd;
    playerEnt.hp = Math.min(st.player.hp || comp.maxHp, comp.maxHp);
    playerEnt.mp = Math.min(st.player.mp || comp.maxMp, comp.maxMp);

    const activeIds = (st.partySpiritIds || []).filter(Boolean).slice(0, 3);

    followerEnts = activeIds.map((spId, idx) => {
      const sv = STATE.getSpiritComputedStats(spId);
      const traitText = String(sv.spirit.trait || "");
      const mAbs = traitText.match(/与ダメの(\d+)%.*HP吸収/);
      return {
        id: spId,
        name: sv.spirit.name,
        star: sv.spirit.star,
        jobId: sv.spirit.jobId,
        jobName: sv.job.name,
        trait: traitText,
        traitLifesteal: mAbs ? Number(mAbs[1]) / 100 : 0,
        skills: sv.spirit.skills || [],
        skillCooldowns: (sv.spirit.skills || []).map(() => 0),
        lv: sv.level,
        x: playerEnt.x + (idx + 1) * 10,
        y: playerEnt.y + 8,
        radius: 10,
        hp: sv.maxHp,
        maxHp: sv.maxHp,
        mp: sv.maxMp,
        maxMp: sv.maxMp,
        atk: sv.atk,
        def: sv.def || 10,
        spd: sv.spd,
        atkCooldown: 0.5,
        stuckTime: 0,
        lastX: playerEnt.x,
        lastY: playerEnt.y
      };
    });
  }

  function isWalkable(px, py, radius) {
    const pts = [
      [px - radius, py - radius],
      [px + radius, py - radius],
      [px - radius, py + radius],
      [px + radius, py + radius]
    ];
    for (const [x, y] of pts) {
      const tx = Math.floor(x / TILE);
      const ty = Math.floor(y / TILE);
      if (ty < 0 || ty >= MAP_H || tx < 0 || tx >= MAP_W) return false;
      if (floorData.tiles[ty][tx] === 0) return false;
    }
    return true;
  }

  function findNextWaypoint(fromX, fromY, goalX, goalY) {
    const sx = Math.floor(fromX / TILE);
    const sy = Math.floor(fromY / TILE);
    const gx = Math.floor(goalX / TILE);
    const gy = Math.floor(goalY / TILE);
    if (sx < 0 || sx >= MAP_W || sy < 0 || sy >= MAP_H)
      return { x: goalX, y: goalY };
    if (gx < 0 || gx >= MAP_W || gy < 0 || gy >= MAP_H)
      return { x: goalX, y: goalY };
    if (sx === gx && sy === gy) return { x: goalX, y: goalY };

    const visited = Array.from({ length: MAP_H }, () =>
      Array(MAP_W).fill(false)
    );
    const parent = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(null));
    const q = [[sx, sy]];
    visited[sy][sx] = true;

    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ];
    let found = false;
    while (q.length > 0) {
      const [cx, cy] = q.shift();
      if (cx === gx && cy === gy) {
        found = true;
        break;
      }
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= MAP_W || ny < 0 || ny >= MAP_H) continue;
        if (visited[ny][nx] || floorData.tiles[ny][nx] === 0) continue;
        visited[ny][nx] = true;
        parent[ny][nx] = [cx, cy];
        q.push([nx, ny]);
      }
    }

    if (!found) return { x: goalX, y: goalY };

    let cur = [gx, gy];
    while (
      parent[cur[1]][cur[0]] &&
      !(parent[cur[1]][cur[0]][0] === sx && parent[cur[1]][cur[0]][1] === sy)
    ) {
      cur = parent[cur[1]][cur[0]];
    }
    return {
      x: (cur[0] + 0.5) * TILE,
      y: (cur[1] + 0.5) * TILE
    };
  }

  function tryMoveWithDetour(ent, ang, speedPx) {
    const startX = ent.x;
    const startY = ent.y;
    const dx = Math.cos(ang) * speedPx;
    const dy = Math.sin(ang) * speedPx;

    if (isWalkable(ent.x + dx, ent.y, ent.radius)) ent.x += dx;
    if (isWalkable(ent.x, ent.y + dy, ent.radius)) ent.y += dy;

    const actualMoved = Math.hypot(ent.x - startX, ent.y - startY);
    if (actualMoved < speedPx * 0.45) {
      let bestAngle = null;
      let bestScore = -Infinity;
      for (let step = 1; step <= 12; step++) {
        for (const sign of [1, -1]) {
          const cand = ang + sign * (step * (Math.PI / 12));
          const nx = startX + Math.cos(cand) * speedPx;
          const ny = startY + Math.sin(cand) * speedPx;
          if (isWalkable(nx, ny, ent.radius)) {
            const alignScore = Math.cos(cand - ang);
            if (alignScore > bestScore) {
              bestScore = alignScore;
              bestAngle = cand;
            }
          }
        }
        if (bestAngle !== null) break;
      }
      if (bestAngle !== null) {
        ent.x = startX + Math.cos(bestAngle) * speedPx;
        ent.y = startY + Math.sin(bestAngle) * speedPx;
      }
    }
  }

  function revealAround(px, py, tileRadius) {
    const cx = Math.floor(px / TILE);
    const cy = Math.floor(py / TILE);
    for (let y = cy - tileRadius; y <= cy + tileRadius; y++) {
      for (let x = cx - tileRadius; x <= cx + tileRadius; x++) {
        if (y >= 0 && y < MAP_H && x >= 0 && x < MAP_W) {
          floorData.explored[y][x] = true;
        }
      }
    }
  }

  function addFloatingText(x, y, text, color) {
    floorData.floatingTexts.push({
      x,
      y,
      text,
      color: color || "#fff",
      life: 0.75
    });
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < (count || 8); i++) {
      const ang = (Math.PI * 2 * i) / (count || 8) + Math.random() * 0.4;
      const spd = 40 + Math.random() * 80;
      floorData.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        life: 0.35 + Math.random() * 0.2
      });
    }
  }

  // スキル定義オブジェクトを名前から解決（job.skillTree + jobTierSkills）
  function resolvePlayerSkillDef(job, jobId, tier, isUlt, skillIdx) {
    const activeSet =
      STATE.getActiveSkillSet && typeof STATE.getActiveSkillSet === "function"
        ? STATE.getActiveSkillSet()
        : null;
    const tierSkills =
      (DATA.jobTierSkills && DATA.jobTierSkills[jobId]) || null;
    const pool = [...(job.skillTree || [])];
    if (tierSkills) {
      if (tierSkills.t2Active) pool.push(tierSkills.t2Active);
      if (tierSkills.t3Active) pool.push(tierSkills.t3Active);
    }

    let chosenName = "";
    if (isUlt) {
      chosenName =
        (activeSet && activeSet.ultimateId) ||
        (tier >= 3 && tierSkills && tierSkills.t3Active
          ? tierSkills.t3Active.name
          : "");
    } else {
      chosenName =
        (activeSet && activeSet.activeIds && activeSet.activeIds[skillIdx]) ||
        (skillIdx === 2 && tier >= 2 && tierSkills && tierSkills.t2Active
          ? tierSkills.t2Active.name
          : (job.skills && job.skills[skillIdx]) || "");
    }

    const found = pool.find((s) => s.name === chosenName);
    if (found) return found;
    if (isUlt && tier >= 3 && tierSkills && tierSkills.t3Active) {
      return tierSkills.t3Active;
    }
    return (
      pool[skillIdx] || {
        name: chosenName || (isUlt ? "奥義・深淵極意" : `技${skillIdx + 1}`),
        type: isUlt ? "奥義スキル" : "スキル",
        mp: isUlt ? 0 : 12,
        ct: isUlt ? 4.0 : 5.0,
        desc: isUlt ? "【無】ATK420%の極意撃。" : "【無】ATK180%の攻撃。"
      }
    );
  }

  // 味方バフ／結界付与ヘルパー
  function applyAllyBuff(ent, key, time, value) {
    if (!ent) return;
    if (!ent.buffs) ent.buffs = {};
    ent.buffs[key] = { time, value };
  }

  // 味方側への状態異常付与ヘルパー
  function applyAllyStatus(ent, statusKey, duration) {
    if (!ent || ent.hp <= 0) return;
    if (!ent.statuses) ent.statuses = {};
    ent.statuses[statusKey] = {
      time: Math.max(ent.statuses[statusKey]?.time || 0, duration),
      stacks: 1
    };
  }

  // desc テキストから倍率・連撃・属性・状態異常・吸収・回復・貫通・バフ/結界/反撃を抽出
  function parseSkillEffect(sk, jobId) {
    const desc = String((sk && sk.desc) || "");
    let elem = getJobElement(jobId);
    if (desc.includes("【火")) elem = "fire";
    else if (desc.includes("【氷")) elem = "ice";
    else if (desc.includes("【聖")) elem = "holy";
    else if (desc.includes("【闇")) elem = "dark";
    else if (desc.includes("【無")) elem = "none";

    const mPct = desc.match(/(?:ATK|魔力|DEF)(\d+)%/);
    const baseMult = mPct ? Math.max(0.4, Number(mPct[1]) / 100) : 1.6;
    const mHits = desc.match(/×(\d+)連撃/);
    const hits = mHits ? Math.min(7, Math.max(1, Number(mHits[1]))) : 1;

    const mPen = desc.match(/防御(\d+)%貫通/);
    const defPen = mPen ? Math.min(0.7, Number(mPen[1]) / 100) : 0;

    const mCrit = desc.match(/会心率\+(\d+)%/);
    const critBonus = mCrit ? Number(mCrit[1]) / 100 : 0;
    const guaranteedCrit = desc.includes("確定会心");

    const mLifesteal = desc.match(/(?:与ダメの|与ダメージの)(\d+)%をHP吸収/);
    const mLifestealShort = desc.match(/HP(\d+)%.*吸収/);
    const lifesteal = mLifesteal
      ? Number(mLifesteal[1]) / 100
      : mLifestealShort
        ? Number(mLifestealShort[1]) / 100
        : 0;

    const mMpSteal = desc.match(/MP(\d+)%.*吸収/);
    const mpSteal = mMpSteal ? Number(mMpSteal[1]) / 100 : 0;

    const mAtkUp = desc.match(/ATK\+(\d+)%/);
    const atkUp = mAtkUp ? Number(mAtkUp[1]) / 100 : 0;
    const mDefUp = desc.match(/DEF\+(\d+)%/);
    const defUp = mDefUp ? Number(mDefUp[1]) / 100 : 0;
    const mDmgCut = desc.match(/被ダメ(?:ージ)?-(\d+)%/);
    const dmgCut = mDmgCut ? Number(mDmgCut[1]) / 100 : 0;
    const mShield = desc.match(/最大HP(\d+)%(?:分の)?(?:ガード)?結界|バリア/);
    const shieldPct = mShield && mShield[1] ? Number(mShield[1]) / 100 : 0;
    const mCounter = desc.match(/反撃.*?DEF(\d+)%/);
    const counterPct = mCounter ? Number(mCounter[1]) / 100 : 0;
    const mRegen = desc.match(/リジェネ.*?HP(\d+)%/);
    const regenPct = mRegen ? Number(mRegen[1]) / 100 : 0;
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

    const isHeal =
      desc.includes("回復") &&
      (desc.includes("味方") ||
        desc.includes("PT全員") ||
        desc.includes("全回復"));
    const isPtBuff =
      desc.includes("PT全員") ||
      desc.includes("PT全体") ||
      desc.includes("味方");

    return {
      elem,
      baseMult,
      hits,
      defPen,
      critBonus,
      guaranteedCrit,
      lifesteal,
      mpSteal,
      atkUp,
      defUp,
      dmgCut,
      shieldPct,
      counterPct,
      regenPct,
      buffDur,
      isPtBuff,
      statuses,
      isHeal,
      useDefScale: desc.includes("DEF") && !desc.includes("DEF-")
    };
  }

  function performAttack(isSkill, skillIdx) {
    if (!active) return;
    if (playerEnt.hp <= 0) {
      pushLog("主人公はダウン中です（蘇生待ち）");
      return;
    }
    const st = STATE.get();
    const job = STATE.getJob(st.player.jobId);
    const isUlt = isSkill && skillIdx === 4;
    const isTier2 = (st.player.jobTier || 1) >= 2;
    const isTier3 = (st.player.jobTier || 1) >= 3;
    const skillDef = isSkill
      ? resolvePlayerSkillDef(
          job,
          st.player.jobId,
          st.player.jobTier || 1,
          isUlt,
          skillIdx
        )
      : null;

    if (!isSkill && playerEnt.atkCooldown > 0) return;
    if (isUlt) {
      if (playerEnt.ultGauge < 100 || playerEnt.ultCooldown > 0) {
        pushLog("奥義ゲージがまだ溜まっていません！");
        return;
      }
      playerEnt.ultGauge = 0;
      playerEnt.ultCooldown = Number(skillDef.ct) || 4.0;
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("rare");
    } else if (isSkill) {
      if ((playerEnt.skillCooldowns[skillIdx] || 0) > 0) return;
      const mpCost = skillDef.mp != null ? Number(skillDef.mp) : 12;
      if (playerEnt.mp < mpCost) {
        pushLog("MPが足りません！");
        return;
      }
      playerEnt.mp -= mpCost;
      playerEnt.skillCooldowns[skillIdx] =
        skillDef.ct != null ? Number(skillDef.ct) : 5.0;
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("skill");
    } else {
      playerEnt.atkCooldown = Math.max(
        0.22,
        0.52 / Math.max(0.7, playerEnt.spd)
      );
      if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("attack");
    }

    const dbg = STATE.getDebugFlags ? STATE.getDebugFlags() : {};
    const eff = isSkill
      ? parseSkillEffect(skillDef, st.player.jobId)
      : {
          elem: getJobElement(st.player.jobId),
          baseMult: 1.0,
          hits: 1,
          defPen: 0,
          critBonus: 0,
          guaranteedCrit: false,
          lifesteal: 0,
          mpSteal: 0,
          atkUp: 0,
          defUp: 0,
          dmgCut: 0,
          shieldPct: 0,
          counterPct: 0,
          regenPct: 0,
          buffDur: 6.0,
          isPtBuff: false,
          statuses: [],
          isHeal: false,
          useDefScale: false
        };

    // バフ・結界・反撃・リジェネの実適用
    if (isSkill) {
      const targets = eff.isPtBuff ? [playerEnt, ...followerEnts] : [playerEnt];
      targets.forEach((t) => {
        if (!t || t.hp <= 0) return;
        if (eff.atkUp > 0) applyAllyBuff(t, "atkUp", eff.buffDur, eff.atkUp);
        if (eff.defUp > 0) applyAllyBuff(t, "defUp", eff.buffDur, eff.defUp);
        if (eff.dmgCut > 0) applyAllyBuff(t, "dmgCut", eff.buffDur, eff.dmgCut);
        if (eff.counterPct > 0)
          applyAllyBuff(t, "counter", eff.buffDur, eff.counterPct);
        if (eff.regenPct > 0)
          applyAllyBuff(t, "regen", eff.buffDur, eff.regenPct);
        if (eff.shieldPct > 0) {
          t.shield = Math.max(
            t.shield || 0,
            Math.round(t.maxHp * eff.shieldPct)
          );
          addFloatingText(t.x, t.y - 22, "結界！", "#38bdf8");
        }
      });
    }

    // 回復・蘇生系スキルの実発動（プリースト2/3次職パッシブ対応）
    if (isSkill && eff.isHeal) {
      const healAmt = Math.max(
        10,
        Math.round(playerEnt.atk * Math.max(1.2, eff.baseMult))
      );
      const applyHeal = (u) => {
        if (!u || u.hp <= 0) return;
        const over = Math.max(0, u.hp + healAmt - u.maxHp);
        u.hp = Math.min(u.maxHp, u.hp + healAmt);
        if (isTier2 && st.player.jobId === "priest") {
          applyAllyBuff(u, "defUp", 5.0, 0.15);
        }
        if (isTier3 && st.player.jobId === "priest" && over > 0) {
          u.shield = Math.min(
            Math.round(u.maxHp * 0.2),
            (u.shield || 0) + over
          );
        }
        addFloatingText(u.x, u.y - 14, `+${healAmt}`, "#4ade80");
      };
      applyHeal(playerEnt);
      st.player.hp = playerEnt.hp;
      followerEnts.forEach(applyHeal);
      spawnBurst(playerEnt.x, playerEnt.y, "#4ade80", 14);
      pushLog(`${st.player.name}の「${skillDef.name}」発動！（HP+${healAmt}）`);
      return;
    }

    let mult = dbg.onePunch ? 9999 : eff.baseMult;
    // 自身ATKバフ反映
    if (playerEnt.buffs && playerEnt.buffs.atkUp) {
      mult *= 1 + playerEnt.buffs.atkUp.value;
    }
    // 2次職パッシブ補正（バーサーカー背水）
    if (isTier2 && st.player.jobId === "berserker") {
      const missingPct = Math.max(
        0,
        (1 - playerEnt.hp / Math.max(1, playerEnt.maxHp)) * 100
      );
      mult *= 1 + missingPct * 0.008;
    }
    const baseStat = eff.useDefScale ? playerEnt.def : playerEnt.atk;
    const range = isUlt ? 240 : isSkill ? 155 : 78;
    const skillName = isSkill ? skillDef.name : "通常攻撃";

    let hitAny = false;
    floorData.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      const dist = Math.hypot(en.x - playerEnt.x, en.y - playerEnt.y);
      if (dist <= range + en.radius) {
        hitAny = true;
        // レア経験値モブ＋星屑ウィスプ（回避率25%）の回避判定
        const mobEv = en.isRareMob
          ? en.evasion || 0
          : en.tplId === "mob_mystic_01"
            ? 0.25
            : 0;
        if (mobEv > 0 && !isUlt) {
          const evRate = isSkill ? mobEv * 0.45 : mobEv;
          if (Math.random() < evRate) {
            addFloatingText(en.x, en.y - 14, "MISS", "#94a3b8");
            return;
          }
        }
        const tpl = en.isBoss
          ? DATA.bosses.find((b) => b.id === en.tplId)
          : en.isRareMob
            ? (DATA.rareMobs || []).find((m) => m.id === en.tplId)
            : DATA.mobs.find((m) => m.id === en.tplId);
        const elemMult = getElementMultiplier(
          eff.elem,
          tpl && tpl.elem ? tpl.elem : "none"
        );
        const defBreakMult =
          en.statuses && en.statuses.defBreak ? (en.isBoss ? 0.85 : 0.75) : 1.0;
        const effDef = en.def * defBreakMult * (1 - eff.defPen);

        // 2/3次職パッシブ与ダメ補正
        let passiveDmgMult = 1.0;
        if (
          isTier2 &&
          st.player.jobId === "pyro" &&
          en.statuses &&
          en.statuses.burn
        ) {
          passiveDmgMult *= 1.3;
        }
        if (
          isTier3 &&
          st.player.jobId === "reaper" &&
          en.hp / Math.max(1, en.maxHp) <= 0.3
        ) {
          passiveDmgMult *= 1.45;
        }
        if (isTier2 && st.player.jobId === "weaver" && en.statuses) {
          const debCnt = Object.keys(en.statuses).length;
          passiveDmgMult *= 1 + debCnt * 0.1;
        }
        // 敵パッシブ被ダメ軽減（氷晶スケルトン氷盾-25%・岩塊ゴーレム物理-15%）
        let enemyMitMult = 1.0;
        if (en.shieldTimer > 0) enemyMitMult *= 0.75;
        if (en.tplId === "mob_waste_02" && eff.elem === "none")
          enemyMitMult *= 0.85;

        let totalDmg = 0;
        let anyCrit = false;
        for (let h = 0; h < eff.hits; h++) {
          const comboBonus =
            isTier2 && st.player.jobId === "blade"
              ? Math.min(0.25, (playerEnt.comboCount || 0) * 0.05)
              : 0;
          const critRate = eff.guaranteedCrit
            ? 1.0
            : Math.min(0.75, 0.05 + eff.critBonus + comboBonus);
          const isCrit = Math.random() < critRate;
          if (isCrit) anyCrit = true;
          const frostCritBonus =
            isTier3 &&
            st.player.jobId === "frost" &&
            en.statuses &&
            en.statuses.freeze
              ? 0.5
              : 0;
          const critMult = isCrit ? 1.5 + frostCritBonus : 1.0;
          const hitDmg = Math.max(
            4,
            Math.round(
              (baseStat * mult * elemMult * critMult - effDef * 0.45) *
                passiveDmgMult *
                enemyMitMult *
                (0.9 + Math.random() * 0.2)
            )
          );
          totalDmg += hitDmg;
        }
        en.hp -= totalDmg;
        playerEnt.comboCount = (playerEnt.comboCount || 0) + 1;

        // 状態異常付与
        eff.statuses.forEach((stInfo) => {
          applyStatus(en, stInfo.key, stInfo.dur, stInfo.stacks);
        });
        if (isTier2 && st.player.jobId === "frost") {
          applyStatus(en, "slow", 5.0, 1);
        }

        // HP/MP吸収（スキル＋リーパー2次職パッシブ）
        const totalLifesteal =
          eff.lifesteal + (isTier2 && st.player.jobId === "reaper" ? 0.1 : 0);
        if (totalLifesteal > 0) {
          const heal = Math.max(1, Math.round(totalDmg * totalLifesteal));
          playerEnt.hp = Math.min(playerEnt.maxHp, playerEnt.hp + heal);
          st.player.hp = playerEnt.hp;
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
        spawnBurst(
          en.x,
          en.y,
          isUlt ? "#facc15" : isSkill ? "#c084fc" : "#ffd166",
          isUlt ? 18 : isSkill ? 12 : 6
        );
        if (window.ABYSS_VFX) {
          if (isUlt) {
            triggerVfxAt(en.x, en.y, 0xfde047, 26, 120);
            window.ABYSS_VFX.flash(0xfef08a, 0.42);
            window.ABYSS_VFX.shake(10, 0.28);
            hitStopTimer = 0.055;
          } else if (anyCrit) {
            triggerVfxAt(en.x, en.y, 0xfacc15, 14, 65);
            window.ABYSS_VFX.shake(4.5, 0.14);
            hitStopTimer = 0.025;
          } else if (isSkill) {
            triggerVfxAt(en.x, en.y, 0xc084fc, 12, 56);
          }
        }
        if (window.ABYSS_SKILL_FX) {
          const pos = worldToScreen(en.x, en.y);
          if (isSkill || isUlt) {
            window.ABYSS_SKILL_FX.playHeroSkillFx(
              pos.x,
              pos.y,
              st.player.jobId,
              eff.elem,
              st.player.level || 1,
              isUlt
            );
          } else {
            // 主人公の通常攻撃：キャラから敵へ直線状に飛ぶ斬撃波/属性光弾（視認性重視）
            const ang = Math.atan2(en.y - playerEnt.y, en.x - playerEnt.x);
            const spd = 420;
            const travelLife = Math.max(0.12, Math.min(0.32, dist / spd));
            floorData.projectiles.push({
              x: playerEnt.x + Math.cos(ang) * 10,
              y: playerEnt.y + Math.sin(ang) * 10,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              dmg: 0,
              color:
                eff.elem === "fire"
                  ? "#f97316"
                  : eff.elem === "ice"
                    ? "#38bdf8"
                    : eff.elem === "holy"
                      ? "#fef08a"
                      : "#7dd3fc",
              life: travelLife
            });
          }
        }

        const dmgLabel =
          (elemMult > 1.05 ? "WEAK " : "") +
          `-${totalDmg}` +
          (anyCrit ? "!" : "") +
          (eff.hits > 1 ? `(${eff.hits}連)` : "");
        addFloatingText(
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
      }
    });

    if (!hitAny) {
      const ang = playerEnt.facingAngle;
      floorData.projectiles.push({
        x: playerEnt.x + Math.cos(ang) * 16,
        y: playerEnt.y + Math.sin(ang) * 16,
        vx: Math.cos(ang) * 280,
        vy: Math.sin(ang) * 280,
        dmg: Math.max(5, Math.round(baseStat * mult * 0.85)),
        color: isUlt ? "#facc15" : isSkill ? "#c084fc" : "#7dd3fc",
        life: 0.45
      });
    } else if (isSkill || isUlt) {
      pushLog(`${st.player.name}の「${skillName}」発動！`);
    }

    cleanupDefeatedEnemies();
  }

  function rollConsumableDrop(chapter, isBoss) {
    const ch = Math.max(1, Number(chapter) || 1);
    const hpList = DATA.consumables
      .filter((c) => c.type === "hp")
      .sort((a, b) => a.power - b.power);
    const mpList = DATA.consumables
      .filter((c) => c.type === "mp")
      .sort((a, b) => a.power - b.power);
    const revList = DATA.consumables
      .filter((c) => c.type === "revive")
      .sort((a, b) => a.power - b.power);

    const pickByChapter = (arr) => {
      if (!arr.length) return null;
      const tier = Math.min(arr.length - 1, Math.floor((ch - 1) / 3));
      const idx =
        Math.random() < 0.3 && tier + 1 < arr.length ? tier + 1 : tier;
      return arr[idx];
    };

    if (isBoss) {
      if (revList.length && Math.random() < 0.55) {
        return pickByChapter(revList);
      }
      return pickByChapter(hpList) || pickByChapter(mpList);
    }

    const r = Math.random();
    if (r < 0.08 && revList.length) {
      return revList[0];
    }
    if (r < 0.34 && mpList.length) {
      return pickByChapter(mpList);
    }
    return pickByChapter(hpList);
  }

  function cleanupDefeatedEnemies() {
    const st = STATE.get();
    const survivors = [];
    for (const en of floorData.enemies) {
      if (en.hp > 0) {
        survivors.push(en);
        continue;
      }
      if (window.ABYSS_VFX) {
        const burstColor = en.isBoss
          ? 0xff2a55
          : en.isRareMob
            ? en.rareKind === "exp"
              ? 0x38bdf8
              : 0xfacc15
            : 0xfb7185;
        triggerVfxAt(
          en.x,
          en.y,
          burstColor,
          en.isBoss ? 48 : en.isRareMob ? 30 : 12,
          en.isBoss ? 180 : en.isRareMob ? 95 : 46
        );
        if (en.isBoss) {
          window.ABYSS_VFX.flash(0xff4d6d, 0.6);
          window.ABYSS_VFX.shake(14, 0.45);
          hitStopTimer = 0.09;
        } else if (en.isRareMob) {
          window.ABYSS_VFX.flash(burstColor, 0.28);
          window.ABYSS_VFX.shake(6, 0.2);
        }
      }
      const mhMult = en.isMH ? CFG.rewards.monsterHouseMult : 1.0;
      const rareGoldMult = en.isRareMob ? en.goldMult || 1 : 1;

      const rareExpMult = en.isRareMob ? en.expMult || 1 : 1;
      const goldGain = Math.round(
        (en.isBoss ? 300 : 28) *
          (1 + (floorData.chapter - 1) * 0.35) *
          mhMult *
          rareGoldMult
      );
      const expGain = Math.round(
        (en.isBoss ? 180 : 26) *
          (1 + (floorData.chapter - 1) * 0.28) *
          mhMult *
          rareExpMult
      );
      st.currencies.gold += goldGain;
      if (en.isRareMob && en.stoneDrop > 0) {
        st.currencies.stones += en.stoneDrop;
        pushLog(
          `✦ ${en.name}撃破！ +${goldGain}G / +${expGain}EXP / 錬成石+${en.stoneDrop}`
        );
      } else if (en.isRareMob) {
        pushLog(`✦ ${en.name}撃破！ +${goldGain}G / +${expGain}EXP`);
      }

      if (!st.bestiaryKills) st.bestiaryKills = {};
      st.bestiaryKills[en.tplId] = (st.bestiaryKills[en.tplId] || 0) + 1;
      const lvUp = STATE.addExp(expGain);

      const soulChance = en.isBoss
        ? CFG.rewards.bossSoulChance
        : CFG.rewards.mobSoulChance;
      if (Math.random() * 100 < soulChance) {
        st.currencies.souls += 1;
        pushLog(`★ ${en.name}から英霊魂を1個獲得！`);
      }

      const potDropChance = en.isBoss ? 100 : en.isMH ? 48 : 38;
      if (Math.random() * 100 < potDropChance) {
        const pot = rollConsumableDrop(floorData.chapter, en.isBoss);
        if (pot) {
          st.consumables[pot.id] = (st.consumables[pot.id] || 0) + 1;
          pushLog(`回復薬ドロップ：「${pot.name}」+1`);
        }
      }

      if (Math.random() * 100 < (en.isBoss ? 88 : 16)) {
        const dropped = generateRandomEquip(floorData.chapter, en.isBoss);
        const autoRes = tryAutoDecomposeEquip(dropped);
        if (autoRes) {
          pushLog(
            `[自動分解] ${dropped.name} → 石+${autoRes.stones} / +${autoRes.gold}G`
          );
        } else {
          st.equips.push(dropped);
          if (dropped.rarity === "legendary" || dropped.rarity === "mythic") {
            showRareDropCelebration(dropped.rarity, dropped.name);
            pushLog(`✦【希少獲得】${dropped.name}を入手！`);
          } else {
            pushLog(`装備入手：「${dropped.name}」`);
          }
        }
      }

      if (lvUp) {
        syncPartyEntities();
        pushLog(`レベルアップ！Lv.${st.player.level}（SP+3）`);
      }

      if (en.isBoss) {
        floorData.boss = null;
        if (active) playDungeonBgm();
        const ch = calcChapterFromFloor(floorData.floor);
        const isFirstClear = !(st.progress.clearedChapters || []).includes(ch);
        const dropRate = isFirstClear ? 1.0 : 0.38;
        if (Math.random() < dropRate) {
          const setEq = generateBossOrAbyssSetEquip(
            floorData.chapter,
            floorData.floor
          );
          if (setEq) {
            st.equips.push(setEq);
            showRareDropCelebration("mythic", setEq.name);
            pushLog(`✦【セット武具獲得】${setEq.name}（自動分解保護）`);
          }
        }
        if (!isFirstClear) {
          const shardGain = floorData.floor >= 101 ? 2 : 1;
          st.currencies.abyssShards =
            (st.currencies.abyssShards || 0) + shardGain;
          pushLog(`深淵の欠片 +${shardGain}個を獲得！`);
        }
        handleBossDefeated(en);
      }
    }
    floorData.enemies = survivors;
    if (floorData.boss && floorData.boss.hp <= 0) {
      floorData.boss = null;
    }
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
    const rObj =
      DATA.rarities.find((r) => r.key === eq.rarity) || DATA.rarities[0];
    const stones = Math.max(1, Math.round(2 * rObj.mult));
    const gold = Math.max(20, Math.round(40 * rObj.mult));
    st.currencies.stones += stones;
    st.currencies.gold += gold;
    return { stones, gold, rarityName: rObj.name };
  }

  function generateRandomEquip(chapter, isBoss) {
    const slot =
      DATA.equipSlots[Math.floor(Math.random() * DATA.equipSlots.length)];
    const rRoll = Math.random() * 100 + (isBoss ? 28 : 0) + chapter * 3.5;
    let rarity = DATA.rarities[0];
    if (rRoll > 112) rarity = DATA.rarities[5];
    else if (rRoll > 92) rarity = DATA.rarities[4];
    else if (rRoll > 72) rarity = DATA.rarities[3];
    else if (rRoll > 48) rarity = DATA.rarities[2];
    else if (rRoll > 24) rarity = DATA.rarities[1];

    const prefixes = ["深淵の", "黒曜の", "星辰の", "古の", "紅蓮の"];
    const prefix =
      rarity.name === "コモン" ? "" : prefixes[chapter % prefixes.length];

    let baseAtk =
      slot === "武器" ? 8 + chapter * 4 : slot === "腕" ? 3 + chapter * 2 : 0;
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
      const tpl =
        weaponTemplates[Math.floor(Math.random() * weaponTemplates.length)];
      weaponCategory = tpl.category;
      hands = tpl.hands;
      isStaff = tpl.category === "magic";
      itemLabel = tpl.label;
      if (hands === 2) {
        baseAtk = Math.round(baseAtk * 1.25);
      }
    } else if (slot === "盾") {
      shieldType = Math.random() < 0.5 ? "light" : "heavy";
      itemLabel = shieldType === "heavy" ? "大盾" : "小盾";
      if (shieldType === "heavy") {
        baseDef = Math.round(baseDef * 1.2);
      }
    } else if (slot === "鎧") {
      const armorTemplates = [
        { type: "heavy", label: "重鎧" },
        { type: "light", label: "軽鎧" },
        { type: "cloth", label: "魔導衣" }
      ];
      const tpl =
        armorTemplates[Math.floor(Math.random() * armorTemplates.length)];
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
    const pool = Array.isArray(DATA.randomOptions24)
      ? DATA.randomOptions24
      : [];
    const ops = [];
    const used = new Set();
    for (let i = 0; i < count && pool.length > 0; i++) {
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (used.has(cand.id)) continue;
      used.add(cand.id);
      const val =
        cand.min + Math.floor(Math.random() * (cand.max - cand.min + 1));
      ops.push({
        id: cand.id,
        label: cand.label.replace("X", String(val)),
        value: val,
        isSpecial: false
      });
    }
    if (
      allowSpecial &&
      Array.isArray(DATA.specialOpRunes) &&
      DATA.specialOpRunes.length
    ) {
      const sp =
        DATA.specialOpRunes[
          Math.floor(Math.random() * DATA.specialOpRunes.length)
        ];
      ops.push({ id: sp.id, label: sp.label, value: 1, isSpecial: true });
    }
    return ops;
  }

  function generateBossOrAbyssSetEquip(chapter, floorNum, forcedSlot) {
    const slot =
      forcedSlot ||
      DATA.equipSlots[Math.floor(Math.random() * DATA.equipSlots.length)];
    const isEndless = Number(floorNum) >= 101;
    const serial = isEndless
      ? Math.max(1, Math.floor((Number(floorNum) - 101) / 10) + 1)
      : null;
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
    const titleName = isEndless
      ? `${setTpl.name} #${serial}`
      : `${setTpl.name}`;

    return {
      uid:
        "eq_set_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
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

  function calcChapterFromFloor(floorNum) {
    const f = Math.max(1, Number(floorNum) || 1);
    return Math.min(CFG.maxChapter, Math.floor((f - 1) / 10) + 1);
  }

  function handleBossDefeated(bossEnt) {
    const st = STATE.get();
    st.currencies.souls += CFG.rewards.chapterClearSouls;

    if (bossEnt && bossEnt.keyItem && !st.keyItems.includes(bossEnt.keyItem)) {
      st.keyItems.push(bossEnt.keyItem);
      pushLog(`★ 大事なもの「${bossEnt.keyItem}」を獲得！`);
    }

    const clearedCh = calcChapterFromFloor(floorData.floor);
    if (!st.progress.clearedChapters.includes(clearedCh)) {
      st.progress.clearedChapters.push(clearedCh);
    }

    const nextFloor = Math.max(1, (Number(floorData.floor) || 1) + 1);
    const wasAlreadyCleared = Boolean(st.progress.cleared);

    if (wasAlreadyCleared) {
      // クリア済みエンドレス深淵中はエンディングを繰り返さず、そのまま次の階層へ進行
      st.progress.chapter = CFG.maxChapter;
      st.progress.floor = nextFloor;
      STATE.saveGame();
      pushLog(
        `深淵の守護者 ${bossEnt ? bossEnt.name : ""} を撃破！ B${nextFloor}Fへ進む`
      );
      generateFloor(CFG.maxChapter, nextFloor, false);
    } else if (clearedCh < CFG.maxChapter) {
      const nextCh = calcChapterFromFloor(nextFloor);
      st.progress.chapter = nextCh;
      st.progress.floor = nextFloor;
      STATE.saveGame();
      stop();
      if (typeof onChapterClearCallback === "function") {
        onChapterClearCallback(clearedCh);
      } else {
        active = true;
        rafId = requestAnimationFrame(loop);
        generateFloor(nextCh, nextFloor, false);
      }
    } else {
      // 初回B100Fクリア時のみエンディング＆エンドロールを再生
      st.progress.cleared = true;
      if (!st.keyItems.includes("古の秘宝")) {
        st.keyItems.push("古の秘宝");
      }
      st.progress.chapter = CFG.maxChapter;
      st.progress.floor = Math.max(nextFloor, CFG.endlessStartFloor + 1);
      STATE.saveGame();
      stop();
      if (typeof onEndingCallback === "function") {
        onEndingCallback();
      }
    }
  }

  function checkRoomInteractions() {
    const st = STATE.get();
    const ptx = Math.floor(playerEnt.x / TILE);
    const pty = Math.floor(playerEnt.y / TILE);

    if (
      floorData.fountainPos &&
      !floorData.fountainUsed &&
      floorData.fountainPos.x === ptx &&
      floorData.fountainPos.y === pty
    ) {
      floorData.fountainUsed = true;
      playerEnt.hp = playerEnt.maxHp;
      playerEnt.mp = playerEnt.maxMp;
      st.player.hp = playerEnt.hp;
      st.player.mp = playerEnt.mp;
      followerEnts.forEach((f) => {
        f.hp = f.maxHp;
        f.mp = f.maxMp || f.maxHp;
      });
      if (window.ABYSS_SOUND) {
        window.ABYSS_SOUND.playSe("chest");
        window.ABYSS_SOUND.playSe("rare");
      }
      spawnBurst(playerEnt.x, playerEnt.y, "#38bdf8", 22);
      addFloatingText(
        playerEnt.x,
        playerEnt.y - 16,
        "全員全回復＆蘇生！",
        "#7dd3fc"
      );
      pushLog("神秘の泉でパーティー全員が完全回復（蘇生含む）した！");
    }

    floorData.treasureChests.forEach((ch) => {
      if (ch.opened) return;
      if (Math.hypot(playerEnt.x - ch.x, playerEnt.y - ch.y) < 26) {
        ch.opened = true;
        const goldAmt = 140 * floorData.chapter;
        st.currencies.gold += goldAmt;
        const rewardItems = [`ゴールド +${goldAmt}G`];
        if (Math.random() * 100 < CFG.rewards.treasureRoomSoulChance) {
          st.currencies.souls += CFG.rewards.treasureRoomSoulAmount;
          rewardItems.push(`英霊魂 +${CFG.rewards.treasureRoomSoulAmount}個`);
        }
        if (Math.random() < 0.45) {
          const eq = generateRandomEquip(floorData.chapter, false);
          const autoRes = tryAutoDecomposeEquip(eq);
          if (autoRes) {
            rewardItems.push(
              `[自動分解] ${eq.name} → 石+${autoRes.stones} / +${autoRes.gold}G`
            );
          } else {
            st.equips.push(eq);
            rewardItems.push(`装備「${eq.name}」`);
            if (eq.rarity === "legendary" || eq.rarity === "mythic") {
              showRareDropCelebration(eq.rarity, eq.name);
            }
          }
        }

        spawnBurst(ch.x, ch.y, "#f4cf72", 14);
        pushLog(`宝箱開封：${rewardItems.join(" / ")}`);
        openChestPopup(
          "秘宝の宝箱を開封！",
          "深淵の財宝を獲得しました",
          rewardItems
        );
      }
    });
    if (
      !descendingFloor &&
      floorData.stairPos &&
      floorData.stairPos.x === ptx &&
      floorData.stairPos.y === pty
    ) {
      const blockReason = getStairBlockReason();
      if (blockReason) {
        if (stairWarnCooldown <= 0) {
          stairWarnCooldown = 2.5;
          showStairWarnToast(blockReason);
          pushLog(`⚠ ${blockReason}`);
          if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
        }
        return;
      }
      descendingFloor = true;

      try {
        const nextChapter = Math.max(
          1,
          Number(floorData.chapter) || st.progress.chapter || 1
        );
        const nextFloor = Math.max(
          1,
          (Number(floorData.floor) || st.progress.floor || 1) + 1
        );
        st.player.hp = Math.max(1, playerEnt.hp);
        st.player.mp = Math.max(0, playerEnt.mp);
        st.progress.chapter = nextChapter;
        st.progress.floor = nextFloor;
        STATE.saveGame();
        generateFloor(nextChapter, nextFloor, false);
      } finally {
        descendingFloor = false;
      }
    }
  }

  let autoItemCooldown = 0;

  function pickSmartConsumable(type, missingAmount, isEmergency) {
    const st = STATE.get();
    const candidates = DATA.consumables
      .filter((c) => c.type === type && (st.consumables[c.id] || 0) > 0)
      .sort((a, b) => a.power - b.power);
    if (!candidates.length) return null;

    if (isEmergency) {
      return candidates[candidates.length - 1];
    }
    const exactOrOver = candidates.find((c) => c.power >= missingAmount * 0.8);
    if (exactOrOver) return exactOrOver;
    return candidates[candidates.length - 1];
  }

  function runSmartAutoSupport() {
    const st = STATE.get();
    if (!st.settings.autoBattle || autoItemCooldown > 0) return;

    const isHighDanger =
      floorData.roomType === "boss" || floorData.roomType === "monsterHouse";

    // 0. 主人公がダウン中＆生存英霊がいる場合、復活薬で主人公を自動蘇生
    if (playerEnt.hp <= 0 && followerEnts.some((f) => f.hp > 0)) {
      const revList = DATA.consumables
        .filter((c) => c.type === "revive" && (st.consumables[c.id] || 0) > 0)
        .sort((a, b) => a.power - b.power);
      if (revList.length > 0) {
        const chosenRev = isHighDanger
          ? revList[revList.length - 1]
          : revList[0];
        st.consumables[chosenRev.id] -= 1;
        playerEnt.hp = Math.max(
          1,
          Math.round(playerEnt.maxHp * chosenRev.power)
        );
        playerEnt.invulnTimer = 2.0;
        st.player.hp = playerEnt.hp;
        autoItemCooldown = 2.8;
        spawnBurst(playerEnt.x, playerEnt.y, "#fde047", 14);
        addFloatingText(
          playerEnt.x,
          playerEnt.y - 14,
          "主人公蘇生！",
          "#fde047"
        );
        pushLog(`[AUTO] 仲間が${chosenRev.name}で主人公を蘇生した！`);
        return;
      }
    }

    // 1. 戦闘不能の同行英霊がいる場合、状況に応じた復活薬を自動使用
    const fallenSpirit = followerEnts.find((f) => f.hp <= 0);
    if (fallenSpirit) {
      const revList = DATA.consumables
        .filter((c) => c.type === "revive" && (st.consumables[c.id] || 0) > 0)
        .sort((a, b) => a.power - b.power);
      if (revList.length > 0) {
        const chosenRev = isHighDanger
          ? revList[revList.length - 1]
          : revList[0];
        st.consumables[chosenRev.id] -= 1;
        fallenSpirit.hp = Math.max(
          1,
          Math.round(fallenSpirit.maxHp * chosenRev.power)
        );
        fallenSpirit.mp = Math.max(
          1,
          Math.round((fallenSpirit.maxMp || 30) * 0.5)
        );
        autoItemCooldown = 2.8;
        spawnBurst(fallenSpirit.x, fallenSpirit.y, "#fde047", 12);
        addFloatingText(
          fallenSpirit.x,
          fallenSpirit.y - 14,
          "蘇生！",
          "#fde047"
        );
        pushLog(`[AUTO] ${fallenSpirit.name}に${chosenRev.name}を使用！`);
        return;
      }
    }

    // 2. 主人公のHP不足判定（設定スライダー20〜80%に連動）
    const healThreshold = Math.max(
      0.2,
      Math.min(0.8, (Number(st.settings.autoHealThreshold) || 50) / 100)
    );
    const pHpRatio = playerEnt.hp / Math.max(1, playerEnt.maxHp);
    if (playerEnt.hp > 0 && pHpRatio <= healThreshold) {
      const missingHp = playerEnt.maxHp - playerEnt.hp;
      const pot = pickSmartConsumable(
        "hp",
        missingHp,
        pHpRatio <= healThreshold * 0.5
      );
      if (pot) {
        st.consumables[pot.id] -= 1;
        playerEnt.hp = Math.min(playerEnt.maxHp, playerEnt.hp + pot.power);
        st.player.hp = playerEnt.hp;
        autoItemCooldown = 2.8;
        addFloatingText(
          playerEnt.x,
          playerEnt.y - 14,
          `HP+${pot.power}`,
          "#4ade80"
        );
        pushLog(`[AUTO] ${pot.name}でHP回復`);
        return;
      }
    }

    // 3. 同行英霊のHP不足判定（設定しきい値 -5% に連動）
    const spiritThreshold = Math.max(0.15, healThreshold - 0.05);
    const injuredSpirit = followerEnts.find(
      (f) => f.hp > 0 && f.hp / Math.max(1, f.maxHp) <= spiritThreshold
    );

    if (injuredSpirit) {
      const missingSpHp = injuredSpirit.maxHp - injuredSpirit.hp;
      const spRatio = injuredSpirit.hp / Math.max(1, injuredSpirit.maxHp);
      const pot = pickSmartConsumable("hp", missingSpHp, spRatio <= 0.2);
      if (pot) {
        st.consumables[pot.id] -= 1;
        injuredSpirit.hp = Math.min(
          injuredSpirit.maxHp,
          injuredSpirit.hp + pot.power
        );
        autoItemCooldown = 2.8;
        addFloatingText(
          injuredSpirit.x,
          injuredSpirit.y - 14,
          `HP+${pot.power}`,
          "#4ade80"
        );
        pushLog(`[AUTO] ${injuredSpirit.name}に${pot.name}を使用`);
        return;
      }
    }

    // 4. 主人公のMP不足判定（25%以下で発動）
    const pMpRatio = playerEnt.mp / Math.max(1, playerEnt.maxMp);
    if (playerEnt.hp > 0 && pMpRatio <= 0.25) {
      const missingMp = playerEnt.maxMp - playerEnt.mp;
      const mpPot = pickSmartConsumable("mp", missingMp, false);
      if (mpPot) {
        st.consumables[mpPot.id] -= 1;
        playerEnt.mp = Math.min(playerEnt.maxMp, playerEnt.mp + mpPot.power);
        st.player.mp = playerEnt.mp;
        autoItemCooldown = 2.8;
        addFloatingText(
          playerEnt.x,
          playerEnt.y - 14,
          `MP+${mpPot.power}`,
          "#60a5fa"
        );
        pushLog(`[AUTO] ${mpPot.name}でMP回復`);
      }
    }
  }

  function updateSimulation(dt) {
    if (!active || pausedByUi || defeatRespawnOpen || respawnConfirmOpen)
      return;
    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      return;
    }
    const st = STATE.get();

    autoItemCooldown = Math.max(0, autoItemCooldown - dt);
    stairWarnCooldown = Math.max(0, stairWarnCooldown - dt);
    playerEnt.atkCooldown = Math.max(0, playerEnt.atkCooldown - dt);
    playerEnt.ultCooldown = Math.max(0, (playerEnt.ultCooldown || 0) - dt);
    playerEnt.invulnTimer = Math.max(0, (playerEnt.invulnTimer || 0) - dt);
    for (let i = 0; i < 4; i++) {
      playerEnt.skillCooldowns[i] = Math.max(
        0,
        (playerEnt.skillCooldowns[i] || 0) - dt
      );
    }

    runSmartAutoSupport();

    let moveX = 0,
      moveY = 0;
    if (stickState.active) {
      moveX = stickState.dx;
      moveY = stickState.dy;
    } else {
      if (keys["ArrowLeft"] || keys["KeyA"]) moveX -= 1;
      if (keys["ArrowRight"] || keys["KeyD"]) moveX += 1;
      if (keys["ArrowUp"] || keys["KeyW"]) moveY -= 1;
      if (keys["ArrowDown"] || keys["KeyS"]) moveY += 1;
    }

    const inputMag = Math.hypot(moveX, moveY);
    if (inputMag > 0.05) {
      const nx = moveX / Math.max(1, inputMag);
      const ny = moveY / Math.max(1, inputMag);
      playerEnt.facingAngle = Math.atan2(ny, nx);
      const speedPx = 145 * playerEnt.spd * dt;
      if (isWalkable(playerEnt.x + nx * speedPx, playerEnt.y, playerEnt.radius))
        playerEnt.x += nx * speedPx;
      if (isWalkable(playerEnt.x, playerEnt.y + ny * speedPx, playerEnt.radius))
        playerEnt.y += ny * speedPx;
      playerEnt.stuckTimer = 0;
    } else if (st.settings.autoBattle) {
      let target = null;
      let bestDist = Infinity;
      const rareAlive = floorData.enemies.filter(
        (en) => en.hp > 0 && en.isRareMob
      );
      const targetPool = rareAlive.length > 0 ? rareAlive : floorData.enemies;
      targetPool.forEach((en) => {
        if (en.hp <= 0) return;
        const d = Math.hypot(en.x - playerEnt.x, en.y - playerEnt.y);
        if (d < bestDist) {
          bestDist = d;
          target = en;
        }
      });

      let goalX = (floorData.stairPos.x + 0.5) * TILE;
      let goalY = (floorData.stairPos.y + 0.5) * TILE;
      const unopenedChests = (floorData.treasureChests || []).filter(
        (c) => !c.opened
      );
      if (
        floorData.roomType === "fountain" &&
        !floorData.fountainUsed &&
        floorData.fountainPos
      ) {
        goalX = (floorData.fountainPos.x + 0.5) * TILE;
        goalY = (floorData.fountainPos.y + 0.5) * TILE;
      } else if (target) {
        goalX = target.x;
        goalY = target.y;
      } else if (unopenedChests.length > 0) {
        let nearestChest = unopenedChests[0];
        let minChestDist = Math.hypot(
          nearestChest.x - playerEnt.x,
          nearestChest.y - playerEnt.y
        );
        for (let i = 1; i < unopenedChests.length; i++) {
          const d = Math.hypot(
            unopenedChests[i].x - playerEnt.x,
            unopenedChests[i].y - playerEnt.y
          );
          if (d < minChestDist) {
            minChestDist = d;
            nearestChest = unopenedChests[i];
          }
        }
        goalX = nearestChest.x;
        goalY = nearestChest.y;
      }

      // 主人公のロール判定（tank / front / back）※プリーストは盾装備時のみ前衛寄り
      const pJobId = st.player.jobId || "";
      const pHasShield = Boolean(
        st.player.equipment && st.player.equipment["盾"]
      );
      const pRole =
        pJobId === "aegis"
          ? "tank"
          : ["blade", "berserker", "rogue", "reaper"].includes(pJobId) ||
              (pJobId === "priest" && pHasShield)
            ? "front"
            : "back";
      const stopDist = pRole === "tank" ? 32 : pRole === "front" ? 44 : 138;
      const atkRange = pRole === "back" ? 185 : 115;

      const wp = findNextWaypoint(playerEnt.x, playerEnt.y, goalX, goalY);
      const ang = Math.atan2(wp.y - playerEnt.y, wp.x - playerEnt.x);
      playerEnt.facingAngle = ang;

      if (target && pRole === "back" && bestDist < 96) {
        // 後衛職の主人公は敵が近づきすぎたらしっかり後ろへ下がる（引き撃ち）
        const retreatAng = ang + Math.PI;
        tryMoveWithDetour(playerEnt, retreatAng, 136 * playerEnt.spd * dt);
        playerEnt.stuckTimer = 0;
      } else if (!target || bestDist > stopDist) {
        playerEnt.stuckTimer += dt;
        if (playerEnt.stuckTimer >= 0.45) {
          const movedSinceCheck = Math.hypot(
            playerEnt.x - playerEnt.lastCheckX,
            playerEnt.y - playerEnt.lastCheckY
          );
          if (movedSinceCheck < 6) {
            const cx = (Math.floor(playerEnt.x / TILE) + 0.5) * TILE;
            const cy = (Math.floor(playerEnt.y / TILE) + 0.5) * TILE;
            if (isWalkable(cx, cy, playerEnt.radius)) {
              playerEnt.x = cx;
              playerEnt.y = cy;
            }
          }
          playerEnt.lastCheckX = playerEnt.x;
          playerEnt.lastCheckY = playerEnt.y;
          playerEnt.stuckTimer = 0;
        }
        tryMoveWithDetour(playerEnt, ang, 132 * playerEnt.spd * dt);
      } else {
        playerEnt.stuckTimer = 0;
      }

      if (target && bestDist <= atkRange) {
        if (playerEnt.skillCooldowns[1] <= 0 && playerEnt.mp >= 16)
          performAttack(true, 1);
        else if (playerEnt.skillCooldowns[0] <= 0 && playerEnt.mp >= 8)
          performAttack(true, 0);
        else if (playerEnt.atkCooldown <= 0) performAttack(false, 0);
      }
    }

    revealAround(playerEnt.x, playerEnt.y, 5);
    checkRoomInteractions();

    followerEnts.forEach((f, idx) => {
      if (f.hp <= 0) return;
      f.atkCooldown = Math.max(0, f.atkCooldown - dt);

      // ロール判定（tank / front / back）※プリーストは盾装備時のみ前衛寄り（タンク回復ビルド）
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

      // 最寄りの生存敵を検索
      let goalX, goalY;
      const aliveEnemies = floorData.enemies.filter((e) => e.hp > 0);
      let nearest = null;
      let nearestDist = Infinity;
      for (let i = 0; i < aliveEnemies.length; i++) {
        const e = aliveEnemies[i];
        const d = Math.hypot(e.x - playerEnt.x, e.y - playerEnt.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = e;
        }
      }

      if (playerEnt.hp <= 0 && nearest) {
        // 主人公ダウン中は生存英霊が自律的に敵へ向かう
        const angFromEn = Math.atan2(f.y - nearest.y, f.x - nearest.x);
        const keepDist = roleType === "back" ? 130 : 28;
        goalX = nearest.x + Math.cos(angFromEn) * keepDist;
        goalY = nearest.y + Math.sin(angFromEn) * keepDist;
      } else if (nearest && nearestDist < 280) {
        // 戦闘中の陣形・立ち位置AI（開き幅を大幅拡大）
        const angPtoE = Math.atan2(
          nearest.y - playerEnt.y,
          nearest.x - playerEnt.x
        );
        if (roleType === "tank") {
          // タンク：最前線で敵の真正面に割り込んで壁になる
          goalX = nearest.x - Math.cos(angPtoE) * 22;
          goalY = nearest.y - Math.sin(angPtoE) * 22;
        } else if (roleType === "front") {
          // 前衛：左右へ大きく回り込んで挟み撃ち
          const flank = (idx % 2 === 0 ? 1 : -1) * 0.95;
          goalX = nearest.x - Math.cos(angPtoE + flank) * 48;
          goalY = nearest.y - Math.sin(angPtoE + flank) * 48;
        } else {
          // 後衛・支援：敵からしっかり距離を取って左右に展開
          const spread = (idx - 1) * 0.72;
          goalX = nearest.x - Math.cos(angPtoE + spread) * 140;
          goalY = nearest.y - Math.sin(angPtoE + spread) * 140;
        }
      } else {
        // 非戦闘時（移動中）の基本陣形（タンクが先導・前衛が横隊・後衛が後方）
        if (roleType === "tank") {
          goalX = playerEnt.x + Math.cos(playerEnt.facingAngle) * 72;
          goalY = playerEnt.y + Math.sin(playerEnt.facingAngle) * 72;
        } else if (roleType === "front") {
          const side = (idx % 2 === 0 ? 1 : -1) * 1.15;
          goalX = playerEnt.x + Math.cos(playerEnt.facingAngle + side) * 58;
          goalY = playerEnt.y + Math.sin(playerEnt.facingAngle + side) * 58;
        } else {
          const backAng = playerEnt.facingAngle + Math.PI + (idx - 1) * 0.75;
          goalX = playerEnt.x + Math.cos(backAng) * 68;
          goalY = playerEnt.y + Math.sin(backAng) * 68;
        }
      }

      const dToPlayer = Math.hypot(playerEnt.x - f.x, playerEnt.y - f.y);
      if (playerEnt.hp > 0 && dToPlayer > 190) {
        const cx = (Math.floor(playerEnt.x / TILE) + 0.5) * TILE;
        const cy = (Math.floor(playerEnt.y / TILE) + 0.5) * TILE;
        f.x = cx;
        f.y = cy;
        f.stuckTime = 0;
      } else {
        const dToGoal = Math.hypot(goalX - f.x, goalY - f.y);
        if (dToGoal > 10) {
          const fwp = findNextWaypoint(f.x, f.y, goalX, goalY);
          const fAng = Math.atan2(fwp.y - f.y, fwp.x - f.x);
          tryMoveWithDetour(f, fAng, 142 * Math.max(1.0, f.spd) * dt);
        }

        f.stuckTime += dt;
        if (f.stuckTime >= 0.5) {
          if (Math.hypot(f.x - f.lastX, f.y - f.lastY) < 5) {
            const tileCenterX = (Math.floor(f.x / TILE) + 0.5) * TILE;
            const tileCenterY = (Math.floor(f.y / TILE) + 0.5) * TILE;
            if (isWalkable(tileCenterX, tileCenterY, f.radius)) {
              f.x = tileCenterX;
              f.y = tileCenterY;
            }
          }
          f.lastX = f.x;
          f.lastY = f.y;
          f.stuckTime = 0;
        }
      }

      // 英霊の個別スキルCT経過
      if (Array.isArray(f.skillCooldowns)) {
        for (let si = 0; si < f.skillCooldowns.length; si++) {
          f.skillCooldowns[si] = Math.max(0, (f.skillCooldowns[si] || 0) - dt);
        }
      }

      if (f.atkCooldown <= 0) {
        const nearEn = floorData.enemies.find(
          (e) => e.hp > 0 && Math.hypot(e.x - f.x, e.y - f.y) < 115
        );
        const learnedSkills = (f.skills || []).filter(
          (sk) => f.lv >= (sk.lv || 1)
        );
        const readySkillIdx = learnedSkills.findIndex(
          (sk, idx) => (f.skillCooldowns[idx] || 0) <= 0
        );
        const readySkill =
          readySkillIdx >= 0 ? learnedSkills[readySkillIdx] : null;

        // 1. 回復スキル持ちの英霊は、味方のHPが減っていれば優先発動
        if (readySkill) {
          const eff = parseSkillEffect(readySkill, f.jobId);
          if (eff.isHeal) {
            const needHeal =
              (playerEnt.hp > 0 &&
                playerEnt.hp / Math.max(1, playerEnt.maxHp) < 0.78) ||
              followerEnts.some(
                (ally) =>
                  ally.hp > 0 && ally.hp / Math.max(1, ally.maxHp) < 0.78
              );
            if (needHeal) {
              f.skillCooldowns[readySkillIdx] = Number(readySkill.ct) || 6.0;
              f.atkCooldown = 0.9;
              const healAmt = Math.max(
                8,
                Math.round(f.atk * Math.max(1.2, eff.baseMult))
              );
              if (playerEnt.hp > 0) {
                playerEnt.hp = Math.min(
                  playerEnt.maxHp,
                  playerEnt.hp + healAmt
                );
                st.player.hp = playerEnt.hp;
                addFloatingText(
                  playerEnt.x,
                  playerEnt.y - 14,
                  `+${healAmt}`,
                  "#4ade80"
                );
              }
              followerEnts.forEach((ally) => {
                if (ally.hp > 0) {
                  ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
                }
              });
              pushLog(`${f.name}の「${readySkill.name}」！（HP+${healAmt}）`);
              return;
            }
          }
        }

        // 2. 攻撃・状態異常スキル or 通常攻撃
        if (nearEn) {
          if (readySkill && !parseSkillEffect(readySkill, f.jobId).isHeal) {
            const eff = parseSkillEffect(readySkill, f.jobId);
            f.skillCooldowns[readySkillIdx] = Number(readySkill.ct) || 5.0;
            f.atkCooldown = 0.85;
            const tpl = nearEn.isBoss
              ? DATA.bosses.find((b) => b.id === nearEn.tplId)
              : nearEn.isRareMob
                ? (DATA.rareMobs || []).find((m) => m.id === nearEn.tplId)
                : DATA.mobs.find((m) => m.id === nearEn.tplId);
            const elemMult = getElementMultiplier(
              eff.elem,
              tpl && tpl.elem ? tpl.elem : "none"
            );
            const baseStat = eff.useDefScale ? f.def || f.atk : f.atk;
            let totalDmg = 0;
            for (let h = 0; h < eff.hits; h++) {
              totalDmg += Math.max(
                2,
                Math.round(
                  baseStat * eff.baseMult * elemMult - nearEn.def * 0.4
                )
              );
            }
            nearEn.hp -= totalDmg;
            eff.statuses.forEach((stInfo) => {
              applyStatus(nearEn, stInfo.key, stInfo.dur, stInfo.stacks);
            });
            const ls = eff.lifesteal + (f.traitLifesteal || 0);
            if (ls > 0) {
              f.hp = Math.min(
                f.maxHp,
                f.hp + Math.max(1, Math.round(totalDmg * ls))
              );
            }
            if (window.ABYSS_SKILL_FX) {
              const sPos = worldToScreen(nearEn.x, nearEn.y);
              window.ABYSS_SKILL_FX.playSpiritSkillFx(
                sPos.x,
                sPos.y,
                f.jobId,
                eff.elem,
                f.star || 1,
                true
              );
            }
            addFloatingText(
              nearEn.x,
              nearEn.y - 10,
              (elemMult > 1.05 ? "WEAK " : "") + `-${totalDmg}`,
              elemMult > 1.05 ? "#fb923c" : "#d8b4fe"
            );
            pushLog(`${f.name}の「${readySkill.name}」！`);
            cleanupDefeatedEnemies();
          } else {
            f.atkCooldown = 0.85;
            const dmg = Math.max(2, Math.round(f.atk - nearEn.def * 0.4));
            nearEn.hp -= dmg;
            if (f.traitLifesteal > 0) {
              f.hp = Math.min(
                f.maxHp,
                f.hp + Math.max(1, Math.round(dmg * f.traitLifesteal))
              );
            }
            const fDist = Math.max(
              1,
              Math.hypot(nearEn.x - f.x, nearEn.y - f.y)
            );
            floorData.projectiles.push({
              x: f.x,
              y: f.y,
              vx: ((nearEn.x - f.x) / fDist) * 320,
              vy: ((nearEn.y - f.y) / fDist) * 320,
              dmg: 0,
              color: "#d8b4fe",
              life: Math.min(0.24, fDist / 320)
            });
            const fIsMelee = [
              "blade",
              "berserker",
              "rogue",
              "aegis",
              "reaper"
            ].includes(f.jobId);
            const fElem = getJobElement(f.jobId);
            const sPos = worldToScreen(nearEn.x, nearEn.y);
            if (fIsMelee) {
              if (window.ABYSS_VFX) {
                window.ABYSS_VFX.spawnSlash(
                  sPos.x,
                  sPos.y,
                  fElem === "dark" ? 0xc084fc : 0xffffff,
                  0.36,
                  f.jobId === "berserker",
                  Math.atan2(nearEn.y - f.y, nearEn.x - f.x)
                );
              }
            } else {
              const fDist = Math.max(
                1,
                Math.hypot(nearEn.x - f.x, nearEn.y - f.y)
              );
              floorData.projectiles.push({
                x: f.x,
                y: f.y,
                vx: ((nearEn.x - f.x) / fDist) * 340,
                vy: ((nearEn.y - f.y) / fDist) * 340,
                dmg: 0,
                color:
                  fElem === "fire"
                    ? "#f97316"
                    : fElem === "ice"
                      ? "#38bdf8"
                      : "#d8b4fe",
                life: Math.min(0.25, fDist / 340)
              });
            }
            addFloatingText(nearEn.x, nearEn.y - 10, `-${dmg}`, "#c4b5fd");
            cleanupDefeatedEnemies();
          }
        }
      }
    });

    floorData.enemies.forEach((en) => {
      if (en.hp <= 0) return;

      // 状態異常ティック処理
      if (en.statuses) {
        Object.keys(en.statuses).forEach((k) => {
          const s = en.statuses[k];
          s.time -= dt;
          if (k === "burn" || k === "poison") {
            const tickMult = en.isBoss ? (k === "burn" ? 0.5 : 0.6) : 1.0;
            const dot = en.maxHp * 0.015 * s.stacks * tickMult * dt;
            en.hp -= dot;
          }
          if (s.time <= 0) delete en.statuses[k];
        });
        if (en.hp <= 0) {
          cleanupDefeatedEnemies();
          return;
        }
      }

      // 凍結・気絶中は行動停止
      if (en.statuses && (en.statuses.freeze || en.statuses.stun)) {
        return;
      }

      // ボスHP50%発狂トリガー
      if (en.isBoss && !en.enraged && en.hp / Math.max(1, en.maxHp) <= 0.5) {
        en.enraged = true;
        en.atk = Math.round(en.atk * 1.2);
        en.spd = (en.spd || 0.95) * 1.15;
        spawnBurst(en.x, en.y, "#ff4d6d", 20);
        addFloatingText(en.x, en.y - 30, "発狂！", "#ff4d6d");
        pushLog(`⚠ ${en.name}が発狂した！ 攻撃力と速度が上昇！`);
      }

      // 雑魚固有パッシブ：氷晶スケルトン軽減盾（HP50%以下で1回のみ）
      if (
        en.tplId === "mob_ice_02" &&
        !en.shieldUsed &&
        en.hp / Math.max(1, en.maxHp) <= 0.5
      ) {
        en.shieldUsed = true;
        en.shieldTimer = 6.0;
        addFloatingText(en.x, en.y - 18, "氷盾！", "#38bdf8");
      }
      if (en.shieldTimer > 0) en.shieldTimer = Math.max(0, en.shieldTimer - dt);

      // 雑魚固有パッシブ：黒曜ヘルハウンド（HP30%以下でATK+25%）
      if (
        en.tplId === "mob_lava_02" &&
        !en.enraged &&
        en.hp / Math.max(1, en.maxHp) <= 0.3
      ) {
        en.enraged = true;
        en.atk = Math.round(en.atk * 1.25);
        addFloatingText(en.x, en.y - 18, "激昂！", "#f97316");
      }

      // ボス・ガーディアン：赤い攻撃予兆（テレグラフ）カウントダウン
      if (en.telegraph) {
        en.telegraph.time -= dt;
        if (en.telegraph.time <= 0) {
          const tg = en.telegraph;
          en.telegraph = null;
          spawnBurst(tg.x, tg.y, "#ff4d6d", 22);
          if (window.ABYSS_SKILL_FX) {
            const eTplForFx = en.isBoss
              ? DATA.bosses.find((b) => b.id === en.tplId)
              : DATA.mobs.find((m) => m.id === en.tplId);
            const tPos = worldToScreen(tg.x, tg.y);
            window.ABYSS_SKILL_FX.playEnemySkillFx(
              tPos.x,
              tPos.y,
              Boolean(en.isBoss),
              eTplForFx && eTplForFx.elem ? eTplForFx.elem : "dark"
            );
          }
          const dbg = STATE.getDebugFlags ? STATE.getDebugFlags() : {};

          const pDist = Math.hypot(playerEnt.x - tg.x, playerEnt.y - tg.y);
          if (
            pDist <= tg.radius &&
            playerEnt.hp > 0 &&
            !dbg.invincible &&
            (playerEnt.invulnTimer || 0) <= 0
          ) {
            const tgDmg = Math.max(
              1,
              Math.round(en.atk * tg.mult - playerEnt.def * 0.5)
            );
            playerEnt.hp = Math.max(0, playerEnt.hp - tgDmg);
            st.player.hp = playerEnt.hp;
            addFloatingText(
              playerEnt.x,
              playerEnt.y - 16,
              `-${tgDmg}!`,
              "#ff4d6d"
            );
            pushLog(`⚠ ${en.name}の「${tg.name}」が直撃！（-${tgDmg}）`);
          }
          followerEnts.forEach((f) => {
            if (
              f.hp > 0 &&
              Math.hypot(f.x - tg.x, f.y - tg.y) <= tg.radius &&
              !dbg.invincible
            ) {
              const fDmg = Math.max(
                1,
                Math.round((en.atk * tg.mult - playerEnt.def * 0.5) * 0.65)
              );
              f.hp = Math.max(0, f.hp - fDmg);
            }
          });
          const anyFollowerAlive = followerEnts.some((f) => f.hp > 0);
          if (playerEnt.hp <= 0 && !anyFollowerAlive) {
            handlePlayerDefeated();
          }
        }
        return;
      }

      // 砂塵ハイエナ：生存中の後衛英霊を優先ターゲット
      let targetEnt = playerEnt;
      if (en.tplId === "mob_waste_01") {
        const backAlly = followerEnts.find(
          (f) =>
            f.hp > 0 &&
            ["pyro", "frost", "priest", "weaver", "summoner"].includes(f.jobId)
        );
        if (backAlly) targetEnt = backAlly;
      }

      const slowMult =
        en.statuses && en.statuses.slow ? (en.isBoss ? 0.85 : 0.75) : 1.0;
      en.atkCooldown = Math.max(0, en.atkCooldown - dt * slowMult);
      const dist = Math.hypot(targetEnt.x - en.x, targetEnt.y - en.y);
      if (dist < 260) {
        const eTpl = en.isBoss
          ? DATA.bosses.find((b) => b.id === en.tplId)
          : en.isRareMob
            ? (DATA.rareMobs || []).find((m) => m.id === en.tplId)
            : DATA.mobs.find((m) => m.id === en.tplId);

        // 予兆技を持つボス／深淵のガーディアンは一定確率で赤い予兆サークルを開始
        if (
          eTpl &&
          Array.isArray(eTpl.skills) &&
          en.atkCooldown <= 0 &&
          dist < 140
        ) {
          const tgSkill = eTpl.skills.find((s) => s.telegraph);
          if (tgSkill && Math.random() < (en.isBoss ? 0.35 : 0.25)) {
            const mPct = String(tgSkill.desc || "").match(/ATK(\d+)%/);
            en.telegraph = {
              name: tgSkill.name,
              x: en.x,
              y: en.y,
              radius: en.isBoss ? 92 : 68,
              total: Number(tgSkill.telegraph) || 1.5,
              time: Number(tgSkill.telegraph) || 1.5,
              mult: mPct ? Number(mPct[1]) / 100 : 1.8
            };
            en.atkCooldown = en.isBoss ? 3.2 : 3.6;
            pushLog(`⚠ ${en.name}が「${tgSkill.name}」の構え！（赤範囲注意）`);
            return;
          }
        }

        const ewp = findNextWaypoint(en.x, en.y, targetEnt.x, targetEnt.y);
        const ang = Math.atan2(ewp.y - en.y, ewp.x - en.x);
        if (dist > targetEnt.radius + en.radius + 6) {
          tryMoveWithDetour(en, ang, 76 * en.spd * dt);
        } else if (en.atkCooldown <= 0) {
          en.atkCooldown = en.isBoss ? 1.15 : 1.35;
          const dbg = STATE.getDebugFlags ? STATE.getDebugFlags() : {};
          const pDefBuff =
            playerEnt.buffs && playerEnt.buffs.defUp
              ? 1 + playerEnt.buffs.defUp.value
              : 1.0;
          const pDmgCut =
            (playerEnt.buffs && playerEnt.buffs.dmgCut
              ? playerEnt.buffs.dmgCut.value
              : 0) +
            ((st.player.jobTier || 1) >= 2 && st.player.jobId === "aegis"
              ? 0.15
              : 0);
          let rawDmg =
            dbg.invincible || (playerEnt.invulnTimer || 0) > 0
              ? 0
              : Math.max(
                  1,
                  Math.round(
                    (en.atk - playerEnt.def * pDefBuff * 0.55) *
                      Math.max(0.25, 1 - pDmgCut)
                  )
                );

          // 結界（シールド）吸収
          if (playerEnt.hp > 0 && rawDmg > 0 && (playerEnt.shield || 0) > 0) {
            const blocked = Math.min(playerEnt.shield, rawDmg);
            playerEnt.shield -= blocked;
            rawDmg -= blocked;
            if (blocked > 0) {
              addFloatingText(
                playerEnt.x,
                playerEnt.y - 26,
                `BLOCK ${blocked}`,
                "#38bdf8"
              );
            }
          }

          if (playerEnt.hp > 0 && rawDmg > 0) {
            playerEnt.hp = Math.max(0, playerEnt.hp - rawDmg);
            st.player.hp = playerEnt.hp;
            addFloatingText(
              playerEnt.x,
              playerEnt.y - 14,
              `-${rawDmg}`,
              "#ff6b6b"
            );

            // 反撃（アイギス3次パッシブ／反撃バフ）
            const cPct =
              (playerEnt.buffs && playerEnt.buffs.counter
                ? playerEnt.buffs.counter.value
                : 0) +
              ((st.player.jobTier || 1) >= 3 && st.player.jobId === "aegis"
                ? 0.8
                : 0);
            if (cPct > 0) {
              const cDmg = Math.max(1, Math.round(playerEnt.def * cPct));
              en.hp -= cDmg;
              addFloatingText(en.x, en.y - 14, `反撃-${cDmg}`, "#fde047");
            }

            // 敵からの状態異常・デバフ付与
            if (en.tplId === "mob_mystic_01") {
              playerEnt.mp = Math.max(0, playerEnt.mp - 10);
              st.player.mp = playerEnt.mp;
              addFloatingText(
                playerEnt.x,
                playerEnt.y - 26,
                "MP-10",
                "#60a5fa"
              );
            } else if (en.tplId === "mob_grass_02" && Math.random() < 0.25) {
              applyAllyStatus(playerEnt, "defBreak", 5.0);
            } else if (en.tplId === "mob_ice_01" && Math.random() < 0.25) {
              applyAllyStatus(playerEnt, "slow", 5.0);
            } else if (
              (en.tplId === "mob_lava_01" && Math.random() < 0.35) ||
              (en.tplId === "mob_lava_02" && Math.random() < 0.3)
            ) {
              applyAllyStatus(playerEnt, "burn", 6.0);
            }

            if (playerEnt.hp === 0) {
              pushLog(
                `${st.player.name}がダウンした！ 仲間の英霊が戦い続けている……`
              );
            }
          }

          // 周囲の同行英霊にも被弾判定
          followerEnts.forEach((f) => {
            if (
              f.hp > 0 &&
              Math.hypot(f.x - en.x, f.y - en.y) < 54 &&
              rawDmg > 0
            ) {
              const fDmg = Math.max(1, Math.round(rawDmg * 0.65));
              f.hp = Math.max(0, f.hp - fDmg);
              if (f.hp === 0) {
                pushLog(`${f.name}が戦闘不能になった！`);
              }
            }
          });

          const anyFollowerAlive = followerEnts.some((f) => f.hp > 0);
          if (playerEnt.hp <= 0 && !anyFollowerAlive) {
            handlePlayerDefeated();
          }
        }
      }
    });

    floorData.projectiles = floorData.projectiles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      for (const en of floorData.enemies) {
        if (en.hp > 0 && Math.hypot(en.x - p.x, en.y - p.y) < en.radius + 8) {
          const dmg = Math.max(2, Math.round(p.dmg - en.def * 0.4));
          en.hp -= dmg;
          spawnBurst(p.x, p.y, p.color, 6);
          addFloatingText(en.x, en.y - 12, `-${dmg}`, p.color);
          cleanupDefeatedEnemies();
          return false;
        }
      }
      return p.life > 0;
    });

    floorData.particles = floorData.particles.filter((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      return pt.life > 0;
    });

    floorData.floatingTexts = floorData.floatingTexts.filter((ft) => {
      ft.y -= 26 * dt;
      ft.life -= dt;
      return ft.life > 0;
    });
  }

  let defeatRespawnOpen = false;
  let defeatAutoTimer = null;

  function respawnAtFloorStart() {
    if (defeatAutoTimer) {
      clearTimeout(defeatAutoTimer);
      defeatAutoTimer = null;
    }
    defeatRespawnOpen = false;
    document.getElementById("defeat-respawn-overlay")?.classList.add("hidden");

    const st = STATE.get();
    const startRoom = (floorData.rooms && floorData.rooms[0]) || {
      cx: 6,
      cy: 6
    };
    playerEnt.x = (startRoom.cx + 0.5) * TILE;
    playerEnt.y = (startRoom.cy + 0.5) * TILE;
    playerEnt.hp = playerEnt.maxHp;
    playerEnt.mp = playerEnt.maxMp;
    playerEnt.atkCooldown = 0;
    playerEnt.skillCooldowns = [0, 0, 0, 0];
    playerEnt.ultCooldown = 0;
    playerEnt.invulnTimer = 3.0;
    playerEnt.stuckTimer = 0;

    st.player.hp = playerEnt.hp;
    st.player.mp = playerEnt.mp;

    followerEnts.forEach((f, idx) => {
      f.x = playerEnt.x + (idx + 1) * 10;
      f.y = playerEnt.y + 8;
      f.hp = f.maxHp;
      f.mp = f.maxMp;
      f.stuckTime = 0;
    });

    spawnBurst(playerEnt.x, playerEnt.y, "#38bdf8", 16);
    addFloatingText(
      playerEnt.x,
      playerEnt.y - 16,
      "初期地点へリスポーン！",
      "#7dd3fc"
    );
    pushLog(`B${floorData.floor}Fの初期地点へリスポーンしました`);
    STATE.saveGame();
    updateHudDom();
  }

  function openDefeatRespawnPanel() {
    if (!active || defeatRespawnOpen) return;
    defeatRespawnOpen = true;
    const st = STATE.get();

    let panel = document.getElementById("defeat-respawn-overlay");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "defeat-respawn-overlay";
      panel.style.cssText =
        "position:fixed;inset:0;z-index:46;background:rgba(12,4,8,0.84);display:flex;align-items:center;justify-content:center;padding:20px;";
      panel.innerHTML = `
        <div style="width:100%;max-width:340px;background:linear-gradient(160deg,#33101c 0%,#120d1a 100%);border:2px solid #ff4d6d;border-radius:16px;padding:20px 16px;text-align:center;box-shadow:0 0 32px rgba(255,77,109,0.55);">
          <div style="display:inline-block;font-size:10px;font-weight:800;letter-spacing:0.2em;color:#ff9eb0;background:rgba(255,77,109,0.2);border:1px solid rgba(255,77,109,0.55);padding:3px 12px;border-radius:999px;margin-bottom:8px;">DEFEATED</div>
          <h4 style="font-size:18px;font-weight:900;color:#fff;margin-bottom:6px;">深淵の猛攻に倒れてしまった……！</h4>
          <p id="defeat-respawn-desc" style="font-size:12px;color:#f1f5f9;line-height:1.6;margin-bottom:16px;"></p>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" id="btn-defeat-respawn-now" class="btn-primary-abyss" style="background:linear-gradient(135deg,#e11d48 0%,#7c3aed 100%);">初期地点でやり直す</button>
            <button type="button" id="btn-defeat-return-home" class="btn-ghost-abyss">ホームへ帰還</button>
          </div>
        </div>
      `;
      document.body.appendChild(panel);
      document
        .getElementById("btn-defeat-respawn-now")
        ?.addEventListener("click", () => {
          respawnAtFloorStart();
        });
      document
        .getElementById("btn-defeat-return-home")
        ?.addEventListener("click", () => {
          if (defeatAutoTimer) {
            clearTimeout(defeatAutoTimer);
            defeatAutoTimer = null;
          }
          defeatRespawnOpen = false;
          document
            .getElementById("defeat-respawn-overlay")
            ?.classList.add("hidden");
          returnToCamp();
        });
    }

    const descEl = document.getElementById("defeat-respawn-desc");
    if (descEl) {
      descEl.textContent = `体勢を立て直し、現在探索中（B${floorData.floor}F）の初期地点へリスポーンします。`;
    }
    panel.classList.remove("hidden");

    if (defeatAutoTimer) clearTimeout(defeatAutoTimer);
    if (st.settings.autoBattle) {
      defeatAutoTimer = setTimeout(() => {
        respawnAtFloorStart();
      }, 2600);
    }
  }

  function handlePlayerDefeated() {
    const st = STATE.get();
    const revKeys = ["rev_pot_1", "rev_pot_2", "rev_pot_3"];
    for (const k of revKeys) {
      if ((st.consumables[k] || 0) > 0) {
        const tpl = DATA.consumables.find((c) => c.id === k);
        st.consumables[k] -= 1;
        playerEnt.hp = Math.max(
          1,
          Math.round(playerEnt.maxHp * (tpl ? tpl.power : 0.5))
        );
        st.player.hp = playerEnt.hp;
        pushLog(`${tpl ? tpl.name : "復活薬"}が発動し踏みとどまった！`);
        return;
      }
    }

    playerEnt.hp = 0;
    st.player.hp = 0;
    pushLog("力尽きた……！ 初期地点へリスポーンします");
    openDefeatRespawnPanel();
  }

  function returnToCamp() {
    closeChestPopup();
    const st = STATE.get();
    st.player.hp = Math.max(1, playerEnt.hp);
    st.player.mp = playerEnt.mp;
    STATE.saveGame();
    stop();
    if (typeof onEscapeCallback === "function") onEscapeCallback("home");
  }

  function escapeDungeon() {
    closeChestPopup();
    const st = STATE.get();
    st.player.hp = Math.max(1, playerEnt.hp);
    st.player.mp = playerEnt.mp;
    STATE.saveGame();
    stop();
    if (typeof onEscapeCallback === "function") onEscapeCallback("escape");
  }

  function useConsumableInDungeon(potId) {
    const st = STATE.get();
    const cnt = st.consumables[potId] || 0;
    if (cnt <= 0) return false;
    const tpl = DATA.consumables.find((c) => c.id === potId);
    if (!tpl) return false;
    st.consumables[potId] -= 1;
    if (tpl.type === "hp") {
      playerEnt.hp = Math.min(playerEnt.maxHp, playerEnt.hp + tpl.power);
      st.player.hp = playerEnt.hp;
      addFloatingText(
        playerEnt.x,
        playerEnt.y - 14,
        `HP+${tpl.power}`,
        "#4ade80"
      );
      pushLog(`${tpl.name}を使用（HP回復）`);
    } else if (tpl.type === "mp") {
      playerEnt.mp = Math.min(playerEnt.maxMp, playerEnt.mp + tpl.power);
      st.player.mp = playerEnt.mp;
      addFloatingText(
        playerEnt.x,
        playerEnt.y - 14,
        `MP+${tpl.power}`,
        "#60a5fa"
      );
      pushLog(`${tpl.name}を使用（MP回復）`);
    }
    updateHudDom();
    return true;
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

  function drawSpriteCentered(img, cx, cy, drawW, drawH, flipX) {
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

  function drawHeroWeaponAura(cx, cy, enhLv, timeSec) {
    if (enhLv < 6) return;
    const paletteMap = {
      6: {
        core: "186, 230, 253",
        mid: "56, 189, 248",
        outer: "2, 132, 199",
        scale: 1.0
      },
      7: {
        core: "254, 249, 195",
        mid: "250, 204, 21",
        outer: "202, 138, 4",
        scale: 1.08
      },
      8: {
        core: "243, 232, 255",
        mid: "192, 132, 252",
        outer: "126, 34, 206",
        scale: 1.16
      },
      9: {
        core: "255, 228, 230",
        mid: "244, 63, 94",
        outer: "190, 18, 60",
        scale: 1.25
      },
      10: {
        core: "255, 255, 255",
        mid: "253, 224, 71",
        outer: "244, 63, 94",
        scale: 1.48
      }
    };
    const cfg = paletteMap[Math.min(10, enhLv)] || paletteMap[6];
    const flicker =
      0.92 + Math.sin(timeSec * 9.5) * 0.08 + Math.cos(timeSec * 6.2) * 0.05;
    const r = 28 * cfg.scale * flicker;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // 1. 立ち絵全体を優しく包み込む多層光ハロー（物体感のない純粋発光）
    const halo = ctx.createRadialGradient(cx, cy - 6, 2, cx, cy - 6, r * 1.35);
    halo.addColorStop(0, `rgba(${cfg.core}, ${enhLv >= 10 ? 0.62 : 0.42})`);
    halo.addColorStop(0.45, `rgba(${cfg.mid}, ${enhLv >= 10 ? 0.48 : 0.32})`);
    halo.addColorStop(0.8, `rgba(${cfg.outer}, ${enhLv >= 10 ? 0.24 : 0.14})`);
    halo.addColorStop(1, `rgba(${cfg.outer}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, r * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // 2. 卵型のベタ塗りは廃止し、足元のみ薄い光輪を配置
    const baseRing = ctx.createRadialGradient(
      cx,
      cy + 12,
      2,
      cx,
      cy + 12,
      18 * cfg.scale
    );
    baseRing.addColorStop(0, `rgba(${cfg.core}, 0.22)`);
    baseRing.addColorStop(1, `rgba(${cfg.outer}, 0)`);
    ctx.fillStyle = baseRing;
    ctx.beginPath();
    ctx.arc(cx, cy + 12, 18 * cfg.scale, 0, Math.PI * 2);
    ctx.fill();

    // 3. ゆらめきながら上昇する光の粒子（スパークダスト）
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

    // 4. +10専用：十字に煌めく聖魔の光条フレア
    if (enhLv >= 10) {
      const flareW = r * 1.65;
      const flareH = 4.5 * flicker;
      const fGradH = ctx.createLinearGradient(
        cx - flareW,
        cy - 6,
        cx + flareW,
        cy - 6
      );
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

  function drawBossDarkAura(cx, cy, timeSec) {
    const pulse = 0.94 + Math.sin(timeSec * 4.2) * 0.08;
    const r = 68 * pulse;
    ctx.save();

    // 1. 深淵から滲み出す漆黒の闇霧（通常合成で背後に深い影を作る）
    const darkMist = ctx.createRadialGradient(
      cx,
      cy - 8,
      10,
      cx,
      cy - 8,
      r * 1.32
    );
    darkMist.addColorStop(0, "rgba(6, 2, 14, 0.78)");
    darkMist.addColorStop(0.55, "rgba(24, 6, 46, 0.52)");
    darkMist.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = darkMist;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, r * 1.32, 0, Math.PI * 2);
    ctx.fill();

    // 2. 加算合成による禍々しい深紫〜紅紫の魔力フレア＆立ち昇る鬼火粒子
    ctx.globalCompositeOperation = "lighter";
    const violetFlare = ctx.createRadialGradient(
      cx,
      cy - 10,
      6,
      cx,
      cy - 10,
      r * 1.18
    );
    violetFlare.addColorStop(0, "rgba(216, 180, 254, 0.34)");
    violetFlare.addColorStop(0.45, "rgba(147, 51, 234, 0.42)");
    violetFlare.addColorStop(0.8, "rgba(190, 24, 93, 0.22)");
    violetFlare.addColorStop(1, "rgba(88, 28, 135, 0)");
    ctx.fillStyle = violetFlare;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, r * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // 3. ボスの周囲から立ち昇る紫黒の魔力火の粉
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

  function drawDistinctStaircase(px, py, isLockedByBoss, timeSec) {
    const cx = px + TILE / 2;
    const cy = py + TILE / 2;
    const pulse = 0.88 + Math.sin(timeSec * 4.8) * 0.14;

    ctx.save();
    // 1. 漆黒コントラスト円＋強い外周発光リング（どんな床背景でも同化しない）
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

    // 2. 階段専用画像（icon_stair.webp）を描画（未生成時は立体石段を表示）
    const stairImg = getDungeonImage("assets/img/icon_stair.webp");
    if (!drawSpriteCentered(stairImg, cx, cy, 36, 36, false)) {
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

    // 3. 黒縁取り付き高視認性ラベル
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

  function drawChestWithAura(chestImg, ch, timeSec) {
    const pulse = 0.92 + Math.sin(timeSec * 5.2) * 0.14;
    ctx.save();

    // 1. 漆黒コントラスト下地（お宝部屋の明るい床との同化を完全防止）
    ctx.fillStyle = "rgba(6, 8, 16, 0.82)";
    ctx.beginPath();
    ctx.arc(ch.x, ch.y, 21, 0, Math.PI * 2);
    ctx.fill();

    // 2. 濃厚な黄金ハイライト後光
    const grad = ctx.createRadialGradient(
      ch.x,
      ch.y,
      3,
      ch.x,
      ch.y,
      28 * pulse
    );
    grad.addColorStop(0, "rgba(254, 240, 138, 0.95)");
    grad.addColorStop(0.55, "rgba(245, 158, 11, 0.68)");
    grad.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ch.x, ch.y, 28 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // 3. 白金二重輪郭リング
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(ch.x, ch.y, 19 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // 4. 既存宝箱画像（icon_chest.webp）を大きく描画
    if (!drawSpriteCentered(chestImg, ch.x, ch.y, 36, 36, false)) {
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(ch.x - 11, ch.y - 9, 22, 18);
      ctx.strokeStyle = "#fffbeb";
      ctx.lineWidth = 2;
      ctx.strokeRect(ch.x - 11, ch.y - 9, 22, 18);
    }

    // 5. 黒縁取り付き「CHEST」ラベル
    ctx.font = "bold 8.5px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.strokeText("CHEST", ch.x, ch.y - 20);
    ctx.fillStyle = "#fde047";
    ctx.fillText("CHEST", ch.x, ch.y - 20);
    ctx.restore();
  }

  // バイオーム別の立体壁描画（天面分離・床接面のみ壁縁描画）
  function drawBiomeWallTile(px, py, x, y, biomeId, timeSec) {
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

  // シームレス床タイル＋低確率プロップ（柱・倒木・氷柱・溶岩割れ目等）
  function drawBiomeFloorTile(px, py, x, y, biomeId) {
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
        ctx.drawImage(
          pImg,
          px - (ps - TILE) * 0.5,
          py - (ps - TILE) * 0.7,
          ps,
          ps
        );
      }
    }
  }

  // 足元の柔らかい接地影（fx_soft_shadow.webp）
  function drawSoftShadow(x, y, rx, ry) {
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

  // 画面全体をゆっくり流れる霧（ミスト）オーバーレイ
  function drawFogOverlay(viewW, viewH, timeSec) {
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

  // 魔紋入り赤い攻撃予兆サークル（画像黒枠を完全排除した軽量ベクター描画）
  function drawTelegraphCircle(x, y, radius, prog, timeSec) {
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

  // キャラ体表の状態異常ループ演出（火傷・凍結・毒/呪い・気絶）
  function drawEntityStatusAura(ent, drawX, drawY, size, timeSec) {
    if (!ent || !ent.statuses) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    if (ent.statuses.burn && ent.statuses.burn.time > 0) {
      const f = getD25Img("texFlame");
      if (f) {
        ctx.globalAlpha = 0.55 + Math.sin(timeSec * 14) * 0.2;
        ctx.drawImage(
          f,
          drawX - size * 0.45,
          drawY - size * 0.72,
          size * 0.9,
          size * 0.95
        );
      }
    }
    if (ent.statuses.freeze && ent.statuses.freeze.time > 0) {
      const ic = getD25Img("texIce");
      if (ic) {
        ctx.globalAlpha = 0.65;
        ctx.drawImage(
          ic,
          drawX - size * 0.48,
          drawY - size * 0.62,
          size * 0.96,
          size * 0.96
        );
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

  // バイオーム別の環境パーティクル（画面上に常時漂う空気感）
  function drawBiomeAmbientParticles(viewW, viewH, biomeId, timeSec) {
    const count = 16;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const seed = i * 2.37;
      const life = (timeSec * (biomeId === "ice" ? 0.22 : 0.12) + seed) % 1;
      const sx =
        ((Math.sin(seed * 12.9) * 0.5 + 0.5) * viewW +
          Math.sin(timeSec * 0.9 + seed) * 28) %
        viewW;
      const sy =
        biomeId === "lava" || biomeId === "mystic"
          ? viewH * (1 - life)
          : viewH * life;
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

  // キャラの前方（ターゲット方向）に透過のシェブロン矢印「>」を描画
  function drawTargetChevron(x, y, angle, dist, size, color) {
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

  function renderCanvas() {
    if (!canvas || !ctx) return;
    const st = STATE.get();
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
    // ワイド陣形カメラ：主人公を中央固定せず、陣形全体と敵が収まる広い範囲を滑らかに追従
    let targetX = playerEnt.x;
    let targetY = playerEnt.y;
    const aliveEnForCam = floorData.enemies.filter((e) => e.hp > 0);
    if (aliveEnForCam.length > 0) {
      let nearest = aliveEnForCam[0];
      let bestD = Math.hypot(nearest.x - playerEnt.x, nearest.y - playerEnt.y);
      for (let i = 1; i < aliveEnForCam.length; i++) {
        const d = Math.hypot(
          aliveEnForCam[i].x - playerEnt.x,
          aliveEnForCam[i].y - playerEnt.y
        );
        if (d < bestD) {
          bestD = d;
          nearest = aliveEnForCam[i];
        }
      }
      // 敵が視界内（320px以内）にいれば「主人公と敵の中間あたり」を戦場中心にする
      if (bestD < 320) {
        targetX = (playerEnt.x + nearest.x) * 0.5;
        targetY = (playerEnt.y + nearest.y) * 0.5;
      }
    }

    const desiredCamX = targetX - viewW / 2;
    const desiredCamY = targetY - viewH / 2;
    if (!Number.isFinite(camera.x) || !Number.isFinite(camera.y)) {
      camera.x = desiredCamX;
      camera.y = desiredCamY;
    } else {
      // 常時スムーズ追従（ぴょんぴょん跳ねるのを防止）
      const dx = desiredCamX - camera.x;
      const dy = desiredCamY - camera.y;
      camera.x += dx * 0.06;
      camera.y += dy * 0.06;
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
          fImg && fImg.naturalWidth > 0
            ? fImg.naturalHeight / fImg.naturalWidth
            : 1;
        const drawH = Math.round(drawW * aspect);
        const pulse = 0.94 + Math.sin(timeSec * 3.4) * 0.06;

        ctx.save();
        ctx.globalAlpha = used ? 0.55 : 1.0;

        if (!used) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const glowR = drawW * 0.5 * pulse;
          const glowGrad = ctx.createRadialGradient(
            fcx,
            fcy,
            14,
            fcx,
            fcy,
            glowR
          );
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
        const isStairSealed = Boolean(getStairBlockReason());
        drawDistinctStaircase(
          floorData.stairPos.x * TILE,
          floorData.stairPos.y * TILE,
          isStairSealed,
          timeSec
        );
      }
    } else {
      const BG_PATCH_TILES = 6;
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          if (!floorData.explored[y][x]) continue;
          const px = x * TILE;
          const py = y * TILE;
          const t = floorData.tiles[y][x];
          if (t === 0) {
            drawBiomeWallTile(px, py, x, y, biome.id, timeSec);
          } else {
            drawBiomeFloorTile(px, py, x, y, biome.id);
            ctx.strokeStyle = "rgba(255,255,255,0.04)";
            ctx.strokeRect(px, py, TILE, TILE);

            if (t === 2) {
              const isStairSealed = Boolean(getStairBlockReason());
              drawDistinctStaircase(px, py, isStairSealed, timeSec);
            } else if (t === 3 && !floorData.fountainUsed) {
              const fImg = getDungeonImage("assets/img/icon_fountain.webp");
              if (
                !drawSpriteCentered(
                  fImg,
                  px + TILE / 2,
                  py + TILE / 2,
                  42,
                  42,
                  false
                )
              ) {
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

    const chestImg = getDungeonImage("assets/img/icon_chest.webp");
    const chestOpenImg = getD25Img("chestOpen");
    floorData.treasureChests.forEach((ch) => {
      if (ch.opened) {
        if (chestOpenImg) {
          drawSpriteCentered(chestOpenImg, ch.x, ch.y, 34, 34, false);
        }
        return;
      }
      drawChestWithAura(chestImg, ch, timeSec);
    });

    followerEnts.forEach((f) => {
      ctx.save();
      if (f.hp <= 0) ctx.globalAlpha = 0.42;
      const spImg = getDungeonImage(`assets/img/spirit_${f.id}.webp`);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.ellipse(f.x, f.y + 11, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      if (!drawSpriteCentered(spImg, f.x, f.y - 4, 28, 36, false)) {
        ctx.fillStyle =
          f.star === 3 ? "#f59e0b" : f.star === 2 ? "#60a5fa" : "#a7f3d0";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      // 英霊の向き・ターゲット矢印（最寄りの生存敵がいればその方向）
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
      drawTargetChevron(
        f.x,
        f.y,
        fAng,
        (f.radius || 10) + 6,
        5,
        "rgba(248, 113, 113, 0.58)"
      );

      ctx.fillStyle = "#fff";
      ctx.font = "9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(f.name.slice(0, 4), f.x, f.y - 22);
      ctx.restore();
    });

    const weaponEnhLv = getWeaponEnhanceLevel();
    drawHeroWeaponAura(playerEnt.x, playerEnt.y, weaponEnhLv, timeSec);

    const gCode = st.player.gender === "female" ? "f" : "m";
    const tSuffix =
      st.player.jobTier >= 3 ? "_t3" : st.player.jobTier === 2 ? "_t2" : "";
    const heroImg = getDungeonImage(
      `assets/img/hero_${gCode}_${st.player.jobId}${tSuffix}.webp`
    );
    const heroFlip = Math.cos(playerEnt.facingAngle) < -0.15;

    drawSoftShadow(playerEnt.x, playerEnt.y + 12, 14, 6);

    if (
      !drawSpriteCentered(
        heroImg,
        playerEnt.x,
        playerEnt.y - 5,
        32,
        42,
        heroFlip
      )
    ) {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(playerEnt.x, playerEnt.y, playerEnt.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 主人公の向き・ターゲット矢印（透過の赤）
    drawTargetChevron(
      playerEnt.x,
      playerEnt.y,
      playerEnt.facingAngle || 0,
      playerEnt.radius + 7,
      6,
      "rgba(248, 113, 113, 0.72)"
    );

    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(st.player.name, playerEnt.x, playerEnt.y - 26);

    floorData.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      const tpl = en.isBoss
        ? DATA.bosses.find((b) => b.id === en.tplId)
        : en.isRareMob
          ? (DATA.rareMobs || []).find((m) => m.id === en.tplId)
          : DATA.mobs.find((m) => m.id === en.tplId);

      const enImg = tpl ? getDungeonImage(tpl.img) : null;
      const size = en.isBoss ? 104 : 32;

      // 赤い攻撃予兆（テレグラフ）サークル描画
      if (en.telegraph && en.telegraph.time > 0) {
        const tg = en.telegraph;
        const prog = Math.max(
          0,
          Math.min(1, 1 - tg.time / Math.max(0.1, tg.total))
        );
        drawTelegraphCircle(tg.x, tg.y, tg.radius, prog, timeSec);
      }

      if (en.isBoss) {
        drawBossDarkAura(en.x, en.y, timeSec);
      } else if (en.isRareMob) {
        // レアモブ微量の青/黄オーラ（経験値＝シアン、金策＝ゴールド）
        const isExp = en.rareKind === "exp";
        const pulse = 0.9 + Math.sin(timeSec * 5.2 + en.x) * 0.12;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const rGrad = ctx.createRadialGradient(
          en.x,
          en.y + 4,
          2,
          en.x,
          en.y + 4,
          24 * pulse
        );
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
        ctx.arc(en.x, en.y + 4, 24 * pulse, 0, Math.PI * 2);
        ctx.fill();
        // 小さな光の粒 2個
        for (let i = 0; i < 2; i++) {
          const life = (timeSec * 0.9 + i * 0.5) % 1;
          const px = en.x + Math.sin(timeSec * 3.5 + i * 2.5) * 12;
          const py = en.y + 10 - life * 24;
          ctx.fillStyle = isExp
            ? `rgba(186, 230, 253, ${Math.sin(life * Math.PI) * 0.85})`
            : `rgba(254, 240, 138, ${Math.sin(life * Math.PI) * 0.85})`;
          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath();
        ctx.ellipse(en.x, en.y + 10, 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (
        !drawSpriteCentered(
          enImg,
          en.x,
          en.y - (en.isBoss ? 12 : 2),
          size,
          size,
          false
        )
      ) {
        ctx.fillStyle = en.isBoss ? "#ff3b5c" : en.isMH ? "#fb7185" : "#ef4444";
        ctx.beginPath();
        ctx.arc(en.x, en.y, en.isBoss ? 34 : en.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      const barW = en.isBoss ? 86 : 32;
      const barH = en.isBoss ? 8 : 4;
      const barY = en.y - (en.isBoss ? 70 : 20);
      const ratio = Math.max(0, en.hp / en.maxHp);
      ctx.fillStyle = "rgba(0,0,0,0.85)";
      ctx.fillRect(en.x - barW / 2 - 1, barY - 1, barW + 2, barH + 2);
      if (en.isBoss) {
        const bGrad = ctx.createLinearGradient(
          en.x - barW / 2,
          barY,
          en.x + barW / 2,
          barY
        );
        bGrad.addColorStop(0, "#dc2626");
        bGrad.addColorStop(0.6, "#ff4d6d");
        bGrad.addColorStop(1, "#f4cf72");
        ctx.fillStyle = bGrad;
      } else {
        ctx.fillStyle = "#ff4d6d";
      }
      ctx.fillRect(en.x - barW / 2, barY, barW * ratio, barH);
      if (en.isBoss) {
        ctx.strokeStyle = en.enraged ? "#fde047" : "rgba(255,228,230,0.75)";
        ctx.lineWidth = en.enraged ? 1.8 : 1;
        ctx.strokeRect(en.x - barW / 2 - 1, barY - 1, barW + 2, barH + 2);
      }
      if (selectedEnemyUid && en.uid === selectedEnemyUid) {
        ctx.save();
        ctx.strokeStyle = en.isRareMob ? "#38bdf8" : "#facc15";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(en.x, en.y, en.radius + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // 敵（ボス・雑魚・レアモブ）の向き・ターゲット矢印
      let eTarget = playerEnt;
      if (en.tplId === "mob_waste_01") {
        const backAlly = followerEnts.find(
          (f) =>
            f.hp > 0 &&
            ["pyro", "frost", "priest", "weaver", "summoner"].includes(f.jobId)
        );
        if (backAlly) eTarget = backAlly;
      }
      const eAng = Math.atan2(eTarget.y - en.y, eTarget.x - en.x);
      drawTargetChevron(
        en.x,
        en.y,
        eAng,
        en.radius + (en.isBoss ? 8 : 6),
        en.isBoss ? 7.5 : 5,
        en.isBoss ? "rgba(255, 77, 109, 0.78)" : "rgba(251, 146, 60, 0.6)"
      );

      drawEntityStatusAura(en, en.x, en.y, size, timeSec);
      drawStatusBadges(en, en.x, barY - 8);
    });

    floorData.projectiles.forEach((p) => {
      const glow = getKeyedImg("texGlow", 32) || getD25Img("texGlow");
      const star = getKeyedImg("texStar", 32) || getD25Img("texStar");
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      if (glow) {
        ctx.drawImage(glow, p.x - 14, p.y - 14, 28, 28);
      }
      if (star) {
        ctx.drawImage(star, p.x - 10, p.y - 10, 20, 20);
      }
      ctx.restore();
    });

    const glowTex = getKeyedImg("texGlow", 32) || getD25Img("texGlow");
    floorData.particles.forEach((pt) => {
      if (glowTex) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 2.2));
        ctx.drawImage(glowTex, pt.x - 6, pt.y - 6, 12, 12);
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
      drawFogOverlay(rect.width, rect.height, timeSec);
    }
    drawBiomeAmbientParticles(rect.width, rect.height, biome.id, timeSec);
    ctx.restore();

    renderMinimap();
  }

  function renderMinimap() {
    if (!miniCanvas || !miniCtx) return;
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
      miniCtx.fillRect(
        (ch.x / TILE) * cellW - 1,
        (ch.y / TILE) * cellH - 1,
        2.5,
        2.5
      );
    });

    floorData.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      if (en.isRareMob) {
        miniCtx.fillStyle = en.rareKind === "exp" ? "#38bdf8" : "#facc15";
        miniCtx.fillRect(
          (en.x / TILE) * cellW - 1.5,
          (en.y / TILE) * cellH - 1.5,
          3.5,
          3.5
        );
      } else {
        miniCtx.fillStyle = "#ff4d6d";
        miniCtx.fillRect(
          (en.x / TILE) * cellW - 1,
          (en.y / TILE) * cellH - 1,
          2.5,
          2.5
        );
      }
    });

    miniCtx.fillStyle = "#38bdf8";
    miniCtx.beginPath();
    miniCtx.arc(
      (playerEnt.x / TILE) * cellW,
      (playerEnt.y / TILE) * cellH,
      3,
      0,
      Math.PI * 2
    );
    miniCtx.fill();
  }

  function updateHudDom() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const job = comp.job;
    const roomMap = {
      normal: "通常エリア",
      monsterHouse: "モンスターハウス",
      treasure: "お宝部屋",
      fountain: "神秘の泉",
      boss: "ボス階層"
    };

    const biomeEl = document.getElementById("dng-biome-tag");
    if (biomeEl) {
      biomeEl.textContent = floorData.biome.name;
      biomeEl.style.color = floorData.biome.accent;
    }
    const floorEl = document.getElementById("dng-floor-label");
    if (floorEl) {
      floorEl.textContent = st.progress.cleared
        ? `ENDLESS B${floorData.floor}F`
        : `第${floorData.chapter}章 B${floorData.floor}F`;
    }
    const roomEl = document.getElementById("dng-room-type");
    if (roomEl)
      roomEl.textContent = roomMap[floorData.roomType] || "通常エリア";

    // 階層バー右端に折りたたみボタン（＋／−）を配置
    const floorBanner = document.querySelector(".floor-banner");
    if (floorBanner && !document.getElementById("btn-toggle-pt-hud")) {
      const tBtn = document.createElement("button");
      tBtn.type = "button";
      tBtn.id = "btn-toggle-pt-hud";
      tBtn.style.cssText =
        "margin-left:4px;padding:1px 6px;border-radius:6px;border:1px solid rgba(228,190,106,0.55);background:rgba(20,24,42,0.92);color:#f4cf72;font-size:11px;font-weight:900;line-height:1.2;cursor:pointer;pointer-events:auto;";
      tBtn.title = "パーティー表示の折りたたみ";
      tBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        ptHudCollapsed = !ptHudCollapsed;
        updateHudDom();
      });
      floorBanner.appendChild(tBtn);
    }
    const togglePtBtn = document.getElementById("btn-toggle-pt-hud");
    if (togglePtBtn) {
      togglePtBtn.textContent = ptHudCollapsed ? "＋" : "−";
    }

    const ptHud = document.getElementById("dng-party-hud");
    if (ptHud) {
      const bannerWidth = floorBanner
        ? Math.max(168, Math.round(floorBanner.getBoundingClientRect().width))
        : 192;
      ptHud.style.cssText = `display:flex;flex-direction:column;gap:3px;margin-top:4px;width:${bannerWidth}px;max-width:100%;pointer-events:auto;cursor:pointer;position:relative;z-index:6;`;
      ptHud.onclick = (e) => {
        e.stopPropagation();
        if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
        pausedByUi = true;
        const backdrop = document.getElementById("modal-backdrop");
        const titleEl = document.getElementById("modal-title");
        const bodyEl = document.getElementById("modal-body");
        const renderPtModal = (tabKey) => {
          if (!backdrop || !titleEl || !bodyEl) return;
          titleEl.textContent = "パーティー＆ボス詳細（一時停止中）";
          bodyEl.innerHTML = buildPartyDetailHtml(tabKey);
          const winEl = backdrop.querySelector(".modal-window");
          if (winEl) winEl.classList.add("fixed-height");
          bodyEl.querySelectorAll("[data-ptdetail-tab]").forEach((btn) => {
            btn.addEventListener("click", () => {
              if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
              renderPtModal(btn.dataset.ptdetailTab);
            });
          });
          backdrop.classList.remove("hidden");
        };
        renderPtModal("stats");
      };

      const renderSlimUnitBar = (name, lv, hp, maxHp, mp, maxMp) => {
        const hpPct = Math.max(
          0,
          Math.min(100, (hp / Math.max(1, maxHp)) * 100)
        );
        const mpPct = Math.max(
          0,
          Math.min(100, (mp / Math.max(1, maxMp)) * 100)
        );
        const isDead = hp <= 0;
        return `
          <div style="background:rgba(10,12,22,0.84);border:1px solid ${isDead ? "rgba(255,77,109,0.55)" : "rgba(255,255,255,0.16)"};border-radius:6px;padding:2px 6px;backdrop-filter:blur(4px);opacity:${isDead ? "0.6" : "1"};">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:4px;font-size:9.5px;line-height:1.2;margin-bottom:2px;white-space:nowrap;overflow:hidden;">
              <span style="overflow:hidden;text-overflow:ellipsis;color:#f8fafc;">
                <strong>${escapeHtml(name)}</strong> <span style="color:#f4cf72;font-size:8.5px;">Lv.${lv}</span>
              </span>
              <span style="color:#cbd5e1;font-size:8.5px;flex-shrink:0;">${Math.ceil(hp)}/${maxHp}</span>
            </div>
            <div style="height:4px;background:rgba(255,255,255,0.14);border-radius:999px;overflow:hidden;margin-bottom:1.5px;">
              <div style="width:${hpPct}%;height:100%;background:linear-gradient(90deg,#22c55e,#4ade80);"></div>
            </div>
            <div style="height:2.5px;background:rgba(255,255,255,0.12);border-radius:999px;overflow:hidden;">
              <div style="width:${mpPct}%;height:100%;background:linear-gradient(90deg,#3b82f6,#60a5fa);"></div>
            </div>
          </div>`;
      };

      let html = "";
      if (!ptHudCollapsed) {
        html += renderSlimUnitBar(
          st.player.name,
          st.player.level,
          playerEnt.hp,
          playerEnt.maxHp,
          playerEnt.mp,
          playerEnt.maxMp
        );
        followerEnts.forEach((f) => {
          const curMp = f.mp ?? f.maxMp ?? 1;
          const maxMp = f.maxMp || 1;
          html += renderSlimUnitBar(f.name, f.lv, f.hp, f.maxHp, curMp, maxMp);
        });
      }

      // BOSSバー：展開時はPT直下、折りたたみ時はそのまま階層バー直下（上部）へ自然に配置
      if (floorData.boss && floorData.boss.hp > 0) {
        const b = floorData.boss;
        const bHpPct = Math.max(
          0,
          Math.min(100, (b.hp / Math.max(1, b.maxHp)) * 100)
        );
        html += `
          <div style="${ptHudCollapsed ? "" : "margin-top:4px;padding-top:4px;border-top:1px dashed rgba(255,77,109,0.5);"}">
            <div style="background:rgba(46,10,20,0.92);border:1.5px solid #ff4d6d;border-radius:6px;padding:3px 6px;box-shadow:0 0 10px rgba(255,77,109,0.32);">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:9.5px;line-height:1.2;margin-bottom:2px;white-space:nowrap;overflow:hidden;">
                <span style="overflow:hidden;text-overflow:ellipsis;color:#ffe4e6;">
                  <span style="background:#e11d48;color:#fff;font-size:7.5px;font-weight:900;padding:0 3px;border-radius:3px;margin-right:3px;">BOSS</span><strong>${escapeHtml(b.name)}</strong>
                </span>
                <span style="color:#ffe4e6;font-size:8.5px;flex-shrink:0;">${Math.ceil(b.hp)}/${b.maxHp}</span>
              </div>
              <div style="height:5px;background:rgba(0,0,0,0.55);border-radius:999px;overflow:hidden;">
                <div style="width:${bHpPct}%;height:100%;background:linear-gradient(90deg,#dc2626,#ff4d6d,#f4cf72);"></div>
              </div>
            </div>
          </div>`;
      }

      // 選択中の雑魚／レアモブバー（タップ選択時）
      const selEn = selectedEnemyUid
        ? floorData.enemies.find(
            (e) => e.uid === selectedEnemyUid && e.hp > 0 && !e.isBoss
          )
        : null;
      if (selectedEnemyUid && !selEn) selectedEnemyUid = null;
      if (selEn) {
        const sTpl = selEn.isRareMob
          ? (DATA.rareMobs || []).find((m) => m.id === selEn.tplId)
          : DATA.mobs.find((m) => m.id === selEn.tplId);
        const sHpPct = Math.max(
          0,
          Math.min(100, (selEn.hp / Math.max(1, selEn.maxHp)) * 100)
        );
        const elemMap = {
          fire: "火",
          ice: "氷",
          holy: "聖",
          dark: "闇",
          grass: "草",
          waste: "荒",
          lava: "溶",
          none: "無"
        };
        const weakTxt =
          sTpl && sTpl.weakElem && sTpl.weakElem !== "none"
            ? `弱:${elemMap[sTpl.weakElem] || sTpl.weakElem}`
            : "弱:無";
        html += `
          <div style="margin-top:4px;padding-top:4px;border-top:1px dashed rgba(250,204,21,0.45);">
            <div style="background:${selEn.isRareMob ? "rgba(12,32,56,0.92)" : "rgba(28,22,12,0.92)"};border:1.5px solid ${selEn.isRareMob ? "#38bdf8" : "#facc15"};border-radius:6px;padding:3px 6px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:9.5px;line-height:1.2;margin-bottom:2px;white-space:nowrap;overflow:hidden;">
                <span style="overflow:hidden;text-overflow:ellipsis;color:#fef9c3;">
                  <span style="background:${selEn.isRareMob ? "#0284c7" : "#ca8a04"};color:#fff;font-size:7.5px;font-weight:900;padding:0 3px;border-radius:3px;margin-right:3px;">${selEn.isRareMob ? "RARE" : "MOB"}</span><strong>${escapeHtml(selEn.name)}</strong>
                </span>
                <span style="color:#fde68a;font-size:8px;flex-shrink:0;">${weakTxt} ${Math.ceil(selEn.hp)}/${selEn.maxHp}</span>
              </div>
              <div style="height:4.5px;background:rgba(0,0,0,0.55);border-radius:999px;overflow:hidden;">
                <div style="width:${sHpPct}%;height:100%;background:${selEn.isRareMob ? "linear-gradient(90deg,#0ea5e9,#7dd3fc)" : "linear-gradient(90deg,#ca8a04,#fde047)"};"></div>
              </div>
            </div>
          </div>`;
      }

      if (ptHud.dataset.lastHtml !== html) {
        ptHud.dataset.lastHtml = html;
        ptHud.innerHTML = html;
      }
    }

    const bossHud = document.getElementById("dng-boss-hud");
    if (bossHud) {
      bossHud.classList.add("hidden");
    }

    let missionEl = document.getElementById("dng-room-mission-banner");
    const logBoxForMission = document.getElementById("dng-log-box");
    if (!missionEl && logBoxForMission) {
      missionEl = document.createElement("div");
      missionEl.id = "dng-room-mission-banner";
      missionEl.className = "dng-room-mission-banner hidden";
      logBoxForMission.insertAdjacentElement("beforebegin", missionEl);
    }

    if (missionEl) {
      let mCfg = null;
      if (floorData.roomType === "monsterHouse") {
        const alive = (floorData.enemies || []).filter((e) => e.hp > 0).length;
        mCfg =
          alive > 0
            ? {
                cls: "theme-mh",
                title: "⚔ 殲滅指令：血の封鎖 ⚔",
                sub: "すべての魔物を屠るまで、深淵の扉は開かれない――",
                count: `残り ${alive}体`
              }
            : {
                cls: "theme-cleared",
                title: "✦ 封鎖解除：殲滅完了 ✦",
                sub: "すべての魔物を討伐した！ 階段へ進めます",
                count: "封印解除"
              };
      } else if (floorData.roomType === "treasure") {
        const unopened = (floorData.treasureChests || []).filter(
          (c) => !c.opened
        ).length;
        mCfg =
          unopened > 0
            ? {
                cls: "theme-treasure",
                title: "✦ 秘宝の聖域：財宝回収 ✦",
                sub: "眠れる財宝をすべて手中に収めよ――",
                count: `残り ${unopened}箱`
              }
            : {
                cls: "theme-cleared",
                title: "✦ 財宝全回収完了 ✦",
                sub: "すべての宝箱を開封した！ 階段へ進めます",
                count: "回収完了"
              };
      } else if (floorData.roomType === "fountain") {
        mCfg = !floorData.fountainUsed
          ? {
              cls: "theme-fountain",
              title: "💧 癒やしの聖域：神秘の泉 💧",
              sub: "清らかな泉に触れ、深淵に挑む力を満たせ――",
              count: "未接触"
            }
          : {
              cls: "theme-cleared",
              title: "✦ 聖なる加護を受領 ✦",
              sub: "HP・MPが完全に満たされた！ 階段へ進めます",
              count: "回復済"
            };
      } else if (floorData.roomType === "boss") {
        const bossAlive = Boolean(floorData.boss && floorData.boss.hp > 0);
        mCfg = bossAlive
          ? {
              cls: "theme-boss",
              title: "☠ 深淵の主：討伐指令 ☠",
              sub: "深淵の主を討ち倒すまで、次層への道は閉ざされている――",
              count: "BOSS生存"
            }
          : {
              cls: "theme-cleared",
              title: "✦ 深淵の主を討伐 ✦",
              sub: "次層への封印が解かれた！ 階段へ進めます",
              count: "討伐完了"
            };
      }

      if (mCfg) {
        missionEl.className = `dng-room-mission-banner ${mCfg.cls}`;
        missionEl.innerHTML = `
          <div class="dng-mission-texts">
            <div class="dng-mission-title">${mCfg.title}</div>
            <div class="dng-mission-sub">${mCfg.sub}</div>
          </div>
          <div class="dng-mission-count">${mCfg.count}</div>
        `;
      } else {
        missionEl.className = "dng-room-mission-banner hidden";
      }
    }

    const activeSet =
      STATE.getActiveSkillSet && typeof STATE.getActiveSkillSet === "function"
        ? STATE.getActiveSkillSet()
        : null;
    const tierSk =
      (DATA.jobTierSkills && DATA.jobTierSkills[st.player.jobId]) || null;
    const skillLabels = [
      (activeSet && activeSet.activeIds && activeSet.activeIds[0]) ||
        (job.skills && job.skills[0]) ||
        "技1",
      (activeSet && activeSet.activeIds && activeSet.activeIds[1]) ||
        (job.skills && job.skills[1]) ||
        "技2",
      (activeSet && activeSet.activeIds && activeSet.activeIds[2]) ||
        (st.player.jobTier >= 2 && tierSk && tierSk.t2Active
          ? tierSk.t2Active.name
          : (job.skills && job.skills[2]) || "技3"),
      (activeSet && activeSet.activeIds && activeSet.activeIds[3]) ||
        (st.player.jobTier >= 3 && tierSk && tierSk.t3Active
          ? tierSk.t3Active.name
          : (job.skills && job.skills[3]) || "技4")
    ];
    for (let i = 0; i < 4; i++) {
      const sBtn = document.getElementById(`btn-skill-${i + 1}`);
      const cdEl = document.getElementById(`cd-skill-${i + 1}`);
      if (sBtn) {
        const sp = sBtn.querySelector("span");
        if (sp) sp.textContent = String(skillLabels[i]).slice(0, 3);
        sBtn.classList.toggle("down-locked", playerEnt.hp <= 0);
      }
      if (cdEl) {
        cdEl.textContent =
          (playerEnt.skillCooldowns[i] || 0) > 0
            ? playerEnt.skillCooldowns[i].toFixed(1)
            : "";
      }
    }
    const ultBtn = document.getElementById("btn-skill-ult");
    const ultCd = document.getElementById("cd-skill-ult");
    if (ultBtn) {
      const ready =
        (playerEnt.ultGauge || 0) >= 100 && (playerEnt.ultCooldown || 0) <= 0;
      ultBtn.classList.toggle("ready", ready);
      ultBtn.classList.toggle("down-locked", playerEnt.hp <= 0);
    }
    if (ultCd) {
      ultCd.textContent =
        (playerEnt.ultCooldown || 0) > 0
          ? playerEnt.ultCooldown.toFixed(1)
          : `${Math.floor(playerEnt.ultGauge || 0)}%`;
    }

    const autoBtn = document.getElementById("btn-toggle-auto");
    if (autoBtn) {
      autoBtn.textContent = st.settings.autoBattle ? "AUTO: ON" : "AUTO: OFF";
      autoBtn.classList.toggle("active", Boolean(st.settings.autoBattle));
    }
    const spdBtn = document.getElementById("btn-cycle-speed");
    if (spdBtn) {
      const spdVal =
        CFG.dungeonView.speeds[
          st.settings.speedIndex % CFG.dungeonView.speeds.length
        ] || 1;
      spdBtn.textContent = `${spdVal}x`;
    }
    const zoomBtn = document.getElementById("btn-zoom-reset");
    if (zoomBtn) {
      zoomBtn.textContent = `${(st.settings.zoom || 1).toFixed(1)}x`;
    }
  }

  function loop(now) {
    if (!active) return;
    if (!lastTime) lastTime = now;
    const rawDt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!pausedByUi) {
      const st = STATE.get();
      const speedMult =
        CFG.dungeonView.speeds[
          st.settings.speedIndex % CFG.dungeonView.speeds.length
        ] || 1;
      accTime += rawDt * speedMult;

      const fixedStep = 1 / 60;
      while (accTime >= fixedStep) {
        updateSimulation(fixedStep);
        accTime -= fixedStep;
      }
    }

    renderCanvas();
    if (!loop._lastHud || now - loop._lastHud >= 150) {
      loop._lastHud = now;
      updateHudDom();
    }
    rafId = requestAnimationFrame(loop);
  }

  function bindControls() {
    canvas = document.getElementById("dungeon-canvas");
    ctx = canvas ? canvas.getContext("2d") : null;
    miniCanvas = document.getElementById("minimap-canvas");
    miniCtx = miniCanvas ? miniCanvas.getContext("2d") : null;

    window.addEventListener("keydown", (e) => {
      if (e.code === "Escape" && active) {
        e.preventDefault();
        if (respawnConfirmOpen) closeRespawnConfirmPanel();
        else openRespawnConfirmPanel();
        return;
      }
      keys[e.code] = true;
    });
    window.addEventListener("keyup", (e) => {
      keys[e.code] = false;
    });

    if (canvas) {
      canvas.addEventListener(
        "wheel",
        (e) => {
          if (!active) return;
          e.preventDefault();
          const st = STATE.get();
          const dir = e.deltaY < 0 ? 1 : -1;
          const nextZoom = Math.min(
            CFG.dungeonView.maxZoom,
            Math.max(
              CFG.dungeonView.minZoom,
              Number(
                (
                  (st.settings.zoom || 1) +
                  dir * CFG.dungeonView.zoomStep
                ).toFixed(2)
              )
            )
          );
          st.settings.zoom = nextZoom;
          updateHudDom();
        },
        { passive: false }
      );

      canvas.addEventListener(
        "touchstart",
        (e) => {
          if (!active || e.touches.length !== 2) return;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchState.active = true;
          pinchState.startDist = Math.hypot(dx, dy);
          pinchState.startZoom = STATE.get().settings.zoom || 1.0;
        },
        { passive: true }
      );

      canvas.addEventListener(
        "touchmove",
        (e) => {
          if (!active || !pinchState.active || e.touches.length !== 2) return;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          if (pinchState.startDist > 0) {
            const ratio = dist / pinchState.startDist;
            const nextZoom = Math.min(
              CFG.dungeonView.maxZoom,
              Math.max(
                CFG.dungeonView.minZoom,
                Number((pinchState.startZoom * ratio).toFixed(2))
              )
            );
            STATE.get().settings.zoom = nextZoom;
            updateHudDom();
          }
        },
        { passive: true }
      );

      canvas.addEventListener("touchend", () => {
        pinchState.active = false;
      });

      canvas.addEventListener("pointerdown", (e) => {
        if (!active || pausedByUi) return;
        const rect = canvas.getBoundingClientRect();
        const st = STATE.get();
        const zoom = st.settings.zoom || 1.0;
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const worldX = camera.x + sx / zoom;
        const worldY = camera.y + sy / zoom;
        let hit = null;
        let bestD = 34;
        floorData.enemies.forEach((en) => {
          if (en.hp <= 0) return;
          const d = Math.hypot(en.x - worldX, en.y - worldY);
          if (d < en.radius + 18 && d < bestD) {
            bestD = d;
            hit = en;
          }
        });
        if (hit && !hit.isBoss) {
          selectedEnemyUid = hit.uid;
          updateHudDom();
        } else if (!hit) {
          selectedEnemyUid = null;
          updateHudDom();
        }
      });
    }

    const stickZone = document.getElementById("virtual-stick-zone");
    const stickBase = document.getElementById("virtual-stick-base");
    const stickKnob = document.getElementById("virtual-stick-knob");

    if (stickZone && stickBase && stickKnob) {
      stickZone.addEventListener("pointerdown", (e) => {
        if (!active) return;
        stickZone.setPointerCapture(e.pointerId);
        const rect = stickZone.getBoundingClientRect();
        const ox = e.clientX - rect.left;
        const oy = e.clientY - rect.top;
        stickState = {
          pointerId: e.pointerId,
          originX: ox,
          originY: oy,
          dx: 0,
          dy: 0,
          active: true
        };
        stickBase.style.left = ox + "px";
        stickBase.style.top = oy + "px";
        stickKnob.style.left = "50%";
        stickKnob.style.top = "50%";
        stickBase.classList.remove("hidden");
      });

      stickZone.addEventListener("pointermove", (e) => {
        if (!stickState.active || e.pointerId !== stickState.pointerId) return;
        const rect = stickZone.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        const maxR = 28;
        let vx = cx - stickState.originX;
        let vy = cy - stickState.originY;
        const dist = Math.hypot(vx, vy);
        if (dist > maxR) {
          vx = (vx / dist) * maxR;
          vy = (vy / dist) * maxR;
        }
        stickState.dx = vx / maxR;
        stickState.dy = vy / maxR;
        stickKnob.style.left = `calc(50% + ${vx}px)`;
        stickKnob.style.top = `calc(50% + ${vy}px)`;
      });

      const releaseStick = (e) => {
        if (stickState.active && e.pointerId === stickState.pointerId) {
          stickState.active = false;
          stickState.pointerId = null;
          stickBase.classList.add("hidden");
        }
      };
      stickZone.addEventListener("pointerup", releaseStick);
      stickZone.addEventListener("pointercancel", releaseStick);
    }

    document
      .getElementById("btn-attack-main")
      ?.addEventListener("click", () => performAttack(false, 0));
    document
      .getElementById("btn-skill-1")
      ?.addEventListener("click", () => performAttack(true, 0));
    document
      .getElementById("btn-skill-2")
      ?.addEventListener("click", () => performAttack(true, 1));
    document
      .getElementById("btn-skill-3")
      ?.addEventListener("click", () => performAttack(true, 2));
    document
      .getElementById("btn-skill-4")
      ?.addEventListener("click", () => performAttack(true, 3));
    document
      .getElementById("btn-skill-ult")
      ?.addEventListener("click", () => performAttack(true, 4));
    document
      .getElementById("btn-close-chest-popup")
      ?.addEventListener("click", closeChestPopup);

    document
      .getElementById("btn-toggle-auto")
      ?.addEventListener("click", () => {
        const st = STATE.get();
        st.settings.autoBattle = !st.settings.autoBattle;
        updateHudDom();
      });

    document
      .getElementById("btn-cycle-speed")
      ?.addEventListener("click", () => {
        const st = STATE.get();
        st.settings.speedIndex =
          (st.settings.speedIndex + 1) % CFG.dungeonView.speeds.length;
        updateHudDom();
      });

    document.getElementById("btn-zoom-reset")?.addEventListener("click", () => {
      const st = STATE.get();
      st.settings.zoom = CFG.dungeonView.defaultZoom;
      updateHudDom();
    });

    document
      .getElementById("btn-manual-save")
      ?.addEventListener("click", () => {
        const st = STATE.get();
        st.player.hp = playerEnt.hp;
        st.player.mp = playerEnt.mp;
        if (STATE.saveGame()) {
          if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
          pushLog("セーブ完了！");
        }
      });

    document
      .getElementById("btn-escape-dungeon")
      ?.addEventListener("click", () => {
        openRespawnConfirmPanel();
      });
  }

  function start(options) {
    onEscapeCallback = options?.onEscape || null;
    onChapterClearCallback = options?.onChapterClear || null;
    onEndingCallback = options?.onEnding || null;
    if (!canvas) bindControls();
    const st = STATE.get();
    active = true;
    lastTime = 0;
    accTime = 0;
    generateFloor(st.progress.chapter, st.progress.floor, false);
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    active = false;
    closeChestPopup();
    closeRespawnConfirmPanel();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function buildFullMapHtml() {
    let gridHtml = `<div style="display:grid;grid-template-columns:repeat(${MAP_W},1fr);gap:1px;background:#1e2235;padding:4px;border-radius:8px;">`;
    const ptx = Math.floor(playerEnt.x / TILE);
    const pty = Math.floor(playerEnt.y / TILE);
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        let bg = "#07080d";
        if (floorData.explored[y][x]) {
          const t = floorData.tiles[y][x];
          const hasChest = floorData.treasureChests.some(
            (c) =>
              !c.opened &&
              Math.floor(c.x / TILE) === x &&
              Math.floor(c.y / TILE) === y
          );
          if (x === ptx && y === pty) bg = "#38bdf8";
          else if (t === 2) bg = "#fbbf24";
          else if (hasChest) bg = "#f59e0b";
          else if (t === 3 && !floorData.fountainUsed) bg = "#22d3ee";
          else if (floorData.roomType === "monsterHouse" && t === 1)
            bg = "#7f1d1d";
          else if (t === 1) bg = "#334155";
          else bg = "#111827";
        }
        gridHtml += `<div style="aspect-ratio:1;background:${bg};"></div>`;
      }
    }
    gridHtml += `</div>`;
    return `
      <div style="font-size:11px;color:#9aa0b8;margin-bottom:6px;line-height:1.5;">
        ■ 青：現在地　■ 黄：階段　■ 橙：宝箱　■ 水色：神秘の泉　■ 暗赤：MH床
      </div>
      ${gridHtml}
    `;
  }

  function buildFullLogHtml() {
    const logs = (floorData && floorData.logs) || [];
    if (!logs.length) {
      return '<div class="card-dark" style="color:#94a3b8;text-align:center;">まだ戦闘ログはありません。</div>';
    }
    return `
      <div style="font-size:10.5px;color:#f4cf72;margin-bottom:4px;">
        新しい順に表示（最大150件保持）／ 閉じると戦闘が再開します
      </div>
      <div class="dng-log-full-list">
        ${logs.map((l) => `<div class="dng-log-full-row">${escapeHtml(l)}</div>`).join("")}
      </div>
    `;
  }

  function buildPartyDetailHtml(activeTab = "stats") {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const p = st.player;
    const gCode = p.gender === "female" ? "f" : "m";
    const tSuffix = p.jobTier >= 3 ? "_t3" : p.jobTier === 2 ? "_t2" : "";
    const heroImg = `assets/img/hero_${gCode}_${p.jobId}${tSuffix}.webp`;

    const tabBarHtml = `
      <div class="tab-bar" style="margin-bottom:6px;">
        <button type="button" class="tab-btn ${activeTab === "stats" ? "active" : ""}" data-ptdetail-tab="stats">ステータス・装備</button>
        <button type="button" class="tab-btn ${activeTab === "skills" ? "active" : ""}" data-ptdetail-tab="skills">スキル・ボス情報</button>
      </div>
      <div style="font-size:10.5px;color:#f4cf72;margin-bottom:4px;">
        戦闘を一時停止しています ／ 閉じると再開します
      </div>`;

    if (activeTab === "skills") {
      const tierSk =
        (DATA.jobTierSkills && DATA.jobTierSkills[p.jobId]) || null;
      const isT2 = (p.jobTier || 1) >= 2;
      const isT3 = (p.jobTier || 1) >= 3;

      const tierSkillsHtml = tierSk
        ? `
          <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:6px;">
            <div style="font-size:10px;color:#fde68a;font-weight:700;">▼ 2次・3次職 固有パッシブ＆特別技</div>
            ${tierSk.t2Passive ? `<div style="padding:4px 6px;border-radius:6px;background:rgba(255,255,255,${isT2 ? "0.06" : "0.02"});border-left:2.5px solid ${isT2 ? "#38bdf8" : "#475569"};opacity:${isT2 ? "1" : "0.55"};font-size:10px;"><strong style="color:#7dd3fc;">[2次パッシブ] ${escapeHtml(tierSk.t2Passive.name)}</strong>：${escapeHtml(tierSk.t2Passive.desc || "")}</div>` : ""}
            ${tierSk.t2Active ? `<div style="padding:4px 6px;border-radius:6px;background:rgba(255,255,255,${isT2 ? "0.06" : "0.02"});border-left:2.5px solid ${isT2 ? "#a78bfa" : "#475569"};opacity:${isT2 ? "1" : "0.55"};font-size:10px;"><strong style="color:#c4b5fd;">[2次技3] ${escapeHtml(tierSk.t2Active.name)}</strong>：${escapeHtml(tierSk.t2Active.desc || "")}</div>` : ""}
            ${tierSk.t3Passive ? `<div style="padding:4px 6px;border-radius:6px;background:rgba(255,255,255,${isT3 ? "0.06" : "0.02"});border-left:2.5px solid ${isT3 ? "#f59e0b" : "#475569"};opacity:${isT3 ? "1" : "0.55"};font-size:10px;"><strong style="color:#fde047;">[3次パッシブ] ${escapeHtml(tierSk.t3Passive.name)}</strong>：${escapeHtml(tierSk.t3Passive.desc || "")}</div>` : ""}
            ${tierSk.t3Active ? `<div style="padding:4px 6px;border-radius:6px;background:rgba(255,255,255,${isT3 ? "0.06" : "0.02"});border-left:2.5px solid ${isT3 ? "#f43f5e" : "#475569"};opacity:${isT3 ? "1" : "0.55"};font-size:10px;"><strong style="color:#fda4af;">[3次奥義] ${escapeHtml(tierSk.t3Active.name)}</strong>：${escapeHtml(tierSk.t3Active.desc || "")}</div>` : ""}
          </div>`
        : "";

      const pSkillsHtml = (comp.job.skillTree || [])
        .map((sk) => {
          const learned = p.level >= sk.lv;
          return `
            <div style="padding:4px 6px;border-radius:6px;background:rgba(255,255,255,${learned ? "0.05" : "0.02"});border-left:2.5px solid ${learned ? "#a78bfa" : "#475569"};opacity:${learned ? "1" : "0.58"};">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10.5px;">
                <span><strong style="color:${learned ? "#f8fafc" : "#94a3b8"};">${escapeHtml(sk.name)}</strong> <small style="color:#c4b5fd;">[${escapeHtml(sk.type || "技")} / MP:${sk.mp ?? 0}]</small></span>
                <span style="font-size:9.5px;color:${learned ? "#4ade80" : "#94a3b8"};">${learned ? "習得済" : `Lv.${sk.lv}`}</span>
              </div>
              ${sk.desc ? `<div style="font-size:9.5px;color:#cbd5e1;margin-top:2px;line-height:1.35;">${escapeHtml(sk.desc)}</div>` : ""}
            </div>`;
        })
        .join("");

      let sHtml = `
        ${tabBarHtml}
        <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;border-color:rgba(56,189,248,0.5);">
          <strong style="font-size:12.5px;color:#fff;">${escapeHtml(p.name)}（${escapeHtml(comp.jobDisplayName || comp.job.name)}）</strong>
          ${tierSkillsHtml}
          <div style="font-size:10px;color:#c4b5fd;font-weight:700;">▼ 習得スキル・魔法</div>
          ${pSkillsHtml || '<div style="font-size:10px;color:#94a3b8;">なし</div>'}
        </div>`;

      followerEnts.forEach((f) => {
        const sv = STATE.getSpiritComputedStats(f.id);
        const sp = sv.spirit;
        const spSkillsHtml = (sp.skills || [])
          .map((sk) => {
            const learned = f.lv >= (sk.lv || 1);
            return `
              <div style="padding:4px 6px;border-radius:6px;background:rgba(255,255,255,${learned ? "0.05" : "0.02"});border-left:2.5px solid ${learned ? "#e4be6a" : "#475569"};opacity:${learned ? "1" : "0.58"};">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10.5px;">
                  <span><strong style="color:${learned ? "#f8fafc" : "#94a3b8"};">${escapeHtml(sk.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(sk.type || "技")}${sk.mp != null ? ` / MP:${sk.mp}` : ""}]</small></span>
                  <span style="font-size:9.5px;color:${learned ? "#4ade80" : "#94a3b8"};">${learned ? "習得済" : `Lv.${sk.lv}`}</span>
                </div>
                ${sk.desc ? `<div style="font-size:9.5px;color:#cbd5e1;margin-top:2px;line-height:1.35;">${escapeHtml(sk.desc)}</div>` : ""}
              </div>`;
          })
          .join("");
        sHtml += `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;">
            <strong style="font-size:12px;color:#fff;">${escapeHtml(f.name)}（★${f.star} / ${escapeHtml(f.jobName)}）</strong>
            <div style="font-size:10px;color:#a5b4fc;background:rgba(8,10,18,0.5);padding:5px 7px;border-radius:6px;">
              <strong style="color:#fde68a;">▼ パッシブ特性：</strong>${escapeHtml(sp.trait || "なし")}
            </div>
            ${spSkillsHtml || '<div style="font-size:10px;color:#94a3b8;">なし</div>'}
          </div>`;
      });

      const elemMap = {
        fire: "火",
        ice: "氷",
        holy: "聖",
        dark: "闇",
        grass: "草",
        waste: "荒",
        lava: "溶",
        none: "無"
      };
      if (floorData.boss && floorData.boss.hp > 0) {
        const b = floorData.boss;
        const bTpl = DATA.bosses.find((x) => x.id === b.tplId);
        const bSkillsHtml =
          bTpl && Array.isArray(bTpl.skills)
            ? bTpl.skills
                .map(
                  (sk) =>
                    `<div style="padding:4px 6px;border-radius:6px;background:rgba(12,4,8,0.55);border-left:2.5px solid #ff4d6d;font-size:10px;color:#ffe4e6;"><strong>${escapeHtml(sk.name)}</strong> <small style="color:#fda4af;">[${escapeHtml(sk.type || "技")} / CT:${sk.ct ?? "-"}s${sk.telegraph ? ` / 予兆:${sk.telegraph}s` : ""}]</small><div style="color:#fecdd3;margin-top:1px;">${escapeHtml(sk.desc || "")}</div></div>`
                )
                .join("")
            : "";
        sHtml += `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;border-color:#ff4d6d;background:rgba(46,10,20,0.92);">
            <div style="display:flex;gap:10px;align-items:center;">
              <div style="width:60px;aspect-ratio:1/1;border-radius:8px;overflow:hidden;border:1px solid rgba(255,77,109,0.6);background:rgba(16,6,12,0.85);flex-shrink:0;">
                <img src="${escapeHtml(bTpl ? bTpl.img : "")}" alt="" style="width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'" />
              </div>
              <div style="flex:1;min-width:0;font-size:11px;line-height:1.45;">
                <div>
                  <span style="background:#e11d48;color:#fff;font-size:9px;font-weight:900;padding:1px 5px;border-radius:4px;margin-right:4px;">BOSS</span>
                  <strong style="color:#ffe4e6;">${escapeHtml(b.name)}</strong>
                  ${b.enraged ? '<span style="background:#facc15;color:#141008;font-size:8.5px;font-weight:900;padding:1px 4px;border-radius:4px;margin-left:4px;">発狂中</span>' : ""}
                </div>
                <div style="font-size:9.5px;color:#fde68a;margin-top:2px;">属性：${elemMap[bTpl?.elem] || "無"} ／ 弱点：${elemMap[bTpl?.weakElem] || "無"}(×1.25)</div>
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:2px 8px;font-size:10px;background:rgba(12,4,8,0.6);padding:4px 6px;border-radius:6px;margin-top:4px;color:#ffe4e6;">
                  <span>HP <b>${Math.ceil(b.hp)}/${b.maxHp}</b></span>
                  <span>速 <b>${(b.spd || 0.95).toFixed(2)}</b></span>
                  <span>攻 <b>${b.atk}</b></span>
                  <span>防 <b>${b.def}</b></span>
                </div>
              </div>
            </div>
            <div style="font-size:10px;color:#fde047;background:rgba(12,4,8,0.55);padding:5px 7px;border-radius:6px;line-height:1.4;">
              <strong>▼ 発狂・耐性：</strong>${escapeHtml(bTpl?.enrage?.desc || "HP50%以下で発狂（ATK×1.2・SPD×1.15）")} ／ ${escapeHtml(bTpl?.resist || "凍結0.8s・気絶0.5sの短縮耐性あり")}
            </div>
            ${bSkillsHtml ? `<div style="display:flex;flex-direction:column;gap:4px;"><div style="font-size:10px;color:#fda4af;font-weight:700;">▼ 固有技・赤予兆</div>${bSkillsHtml}</div>` : ""}
            ${bTpl && bTpl.desc ? `<div style="font-size:10.5px;color:#fecdd3;line-height:1.45;"><strong>▼ 特徴・解説：</strong>${escapeHtml(bTpl.desc)}</div>` : ""}
            ${bTpl && bTpl.lore ? `<div style="font-size:10px;color:#cbd5e1;line-height:1.4;">${escapeHtml(bTpl.lore)}</div>` : ""}
          </div>`;
      }

      const selEn = selectedEnemyUid
        ? floorData.enemies.find(
            (e) => e.uid === selectedEnemyUid && e.hp > 0 && !e.isBoss
          )
        : null;
      if (selEn) {
        const eTpl = selEn.isRareMob
          ? (DATA.rareMobs || []).find((m) => m.id === selEn.tplId)
          : DATA.mobs.find((m) => m.id === selEn.tplId);
        const eSkillsHtml =
          eTpl && Array.isArray(eTpl.skills)
            ? eTpl.skills
                .map(
                  (sk) =>
                    `<div style="padding:4px 6px;border-radius:6px;background:rgba(8,10,18,0.55);border-left:2.5px solid ${selEn.isRareMob ? "#38bdf8" : "#facc15"};font-size:10px;color:#f8fafc;"><strong>${escapeHtml(sk.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(sk.type || "技")} / CT:${sk.ct ?? "-"}s${sk.telegraph ? ` / 予兆:${sk.telegraph}s` : ""}]</small><div style="color:#cbd5e1;margin-top:1px;">${escapeHtml(sk.desc || "")}</div></div>`
                )
                .join("")
            : "";
        sHtml += `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;border-color:${selEn.isRareMob ? "#38bdf8" : "#facc15"};">
            <div style="display:flex;gap:10px;align-items:center;">
              <div style="width:54px;aspect-ratio:1/1;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.2);background:rgba(10,12,22,0.85);flex-shrink:0;">
                <img src="${escapeHtml(eTpl ? eTpl.img : "")}" alt="" style="width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'" />
              </div>
              <div style="flex:1;min-width:0;font-size:11px;line-height:1.45;">
                <div>
                  <span style="background:${selEn.isRareMob ? "#0284c7" : "#ca8a04"};color:#fff;font-size:8.5px;font-weight:900;padding:1px 4px;border-radius:4px;margin-right:4px;">${selEn.isRareMob ? "RARE" : "MOB"}</span>
                  <strong style="color:#fff;">${escapeHtml(selEn.name)}</strong>
                </div>
                <div style="font-size:9.5px;color:#fde68a;margin-top:2px;">属性：${elemMap[eTpl?.elem] || "無"} ／ 弱点：${elemMap[eTpl?.weakElem] || "無"}${eTpl?.weakElem && eTpl.weakElem !== "none" ? "(×1.25)" : ""}</div>
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:2px 8px;font-size:10px;background:rgba(8,10,18,0.6);padding:4px 6px;border-radius:6px;margin-top:4px;color:#e2e8f0;">
                  <span>HP <b>${Math.ceil(selEn.hp)}/${selEn.maxHp}</b></span>
                  <span>速 <b>${(selEn.spd || 1).toFixed(2)}</b></span>
                  <span>攻 <b>${selEn.atk}</b></span>
                  <span>防 <b>${selEn.def}</b></span>
                </div>
              </div>
            </div>
            ${eTpl && eTpl.passive ? `<div style="font-size:10px;color:#fde68a;background:rgba(8,10,18,0.55);padding:5px 7px;border-radius:6px;"><strong>▼ パッシブ・特性：</strong>${escapeHtml(eTpl.passive)}</div>` : ""}
            ${eSkillsHtml ? `<div style="display:flex;flex-direction:column;gap:4px;"><div style="font-size:10px;color:#fde68a;font-weight:700;">▼ 固有技</div>${eSkillsHtml}</div>` : ""}
            ${eTpl && eTpl.desc ? `<div style="font-size:10px;color:#cbd5e1;line-height:1.45;">${escapeHtml(eTpl.desc)}</div>` : ""}
          </div>`;
      }
      return sHtml;
    }

    const pEquipLines = (DATA.equipSlots || [])
      .map((slot) => {
        const uid = p.equipment && p.equipment[slot];
        const eq = uid ? STATE.getEquipByUid(uid) : null;
        return `<span style="font-size:10px;color:${eq ? "#e2e8f0" : "#64748b"};">${escapeHtml(slot)}:<b>${eq ? escapeHtml(eq.name) + (eq.enhance ? `+${eq.enhance}` : "") : "なし"}</b></span>`;
      })
      .join(" / ");

    let html = `
      ${tabBarHtml}
      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;border-color:rgba(56,189,248,0.5);">
        <div style="display:flex;gap:10px;align-items:center;">
          <div style="width:66px;aspect-ratio:3/4;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.2);background:rgba(10,12,22,0.8);flex-shrink:0;">
            <img src="${heroImg}" alt="" style="width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'" />
          </div>
          <div style="flex:1;min-width:0;font-size:11px;line-height:1.45;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:13px;color:#fff;">${escapeHtml(p.name)}</strong>
              <span class="lv-tag">Lv.${p.level}</span>
            </div>
            <div style="color:#e4be6a;">${escapeHtml(comp.jobDisplayName || comp.job.name)} / ${escapeHtml(comp.buildName)}</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px 6px;font-size:10px;background:rgba(8,10,18,0.6);padding:4px 6px;border-radius:6px;margin-top:4px;color:#cbd5e1;">
              <span>HP <b>${Math.ceil(playerEnt.hp)}/${playerEnt.maxHp}</b></span>
              <span>MP <b>${Math.ceil(playerEnt.mp)}/${playerEnt.maxMp}</b></span>
              <span>攻 <b>${playerEnt.atk}</b></span>
              <span>防 <b>${playerEnt.def}</b></span>
              <span>速 <b>${playerEnt.spd.toFixed(2)}</b></span>
              <span>残SP <b>${p.sp || 0}</b></span>
            </div>
            <div style="font-size:9.5px;color:#94a3b8;margin-top:3px;">
              振分：VIT ${p.stats?.vit || 0} / MND ${p.stats?.mnd || 0} / STR ${p.stats?.str || 0} / AGI ${p.stats?.agi || 0}
            </div>
          </div>
        </div>
        <div style="font-size:10px;color:#cbd5e1;line-height:1.45;background:rgba(8,10,18,0.5);padding:5px 7px;border-radius:6px;">
          <div style="color:#f4cf72;font-weight:700;margin-bottom:2px;">▼ 職業特徴・装備</div>
          <div>${escapeHtml(comp.job.desc || "")}</div>
          <div style="margin-top:3px;">${pEquipLines}</div>
        </div>
      </div>`;

    followerEnts.forEach((f) => {
      const sv = STATE.getSpiritComputedStats(f.id);
      const eqMap = (st.spiritEquips && st.spiritEquips[f.id]) || {};
      const eqCount = Object.values(eqMap).filter(Boolean).length;
      html += `
        <div class="card-dark" style="display:flex;gap:10px;align-items:center;">
          <div style="width:66px;aspect-ratio:3/4;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.2);background:rgba(10,12,22,0.8);flex-shrink:0;">
            <img src="assets/img/spirit_${f.id}.webp" alt="" style="width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'" />
          </div>
          <div style="flex:1;min-width:0;font-size:11px;line-height:1.45;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:13px;color:#fff;">${escapeHtml(f.name)}</strong>
              <span class="lv-tag">Lv.${f.lv}</span>
              <span style="font-size:10px;color:#f4cf72;">+${sv.own.lb || 0}凸</span>
            </div>
            <div style="color:#e4be6a;">${escapeHtml(f.jobName)}（★${f.star}） / 装備 ${eqCount}/7</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px 6px;font-size:10px;background:rgba(8,10,18,0.6);padding:4px 6px;border-radius:6px;margin-top:4px;color:#cbd5e1;">
              <span>HP <b>${Math.ceil(f.hp)}/${f.maxHp}</b></span>
              <span>MP <b>${Math.ceil(f.mp ?? f.maxMp)}/${f.maxMp}</b></span>
              <span>攻 <b>${sv.atk}</b></span>
              <span>防 <b>${sv.def}</b></span>
              <span>速 <b>${sv.spd.toFixed(2)}</b></span>
              <span>状態 <b>${f.hp > 0 ? "生存" : "不能"}</b></span>
            </div>
          </div>
        </div>`;
    });

    return html;
  }

  window.ABYSS_DUNGEON = {
    start,
    stop,
    returnToCamp,
    escapeDungeon,
    useConsumableInDungeon,
    buildFullMapHtml,
    buildFullLogHtml,
    buildPartyDetailHtml,
    refreshParty: syncPartyEntities,
    refreshBgm: playDungeonBgm,
    setPaused: (flag) => {
      pausedByUi = Boolean(flag);
    },
    isPaused: () => pausedByUi,
    // Step 2-B Admin デバッグ用API
    debugSpawnRareMob: (rareId) => {
      if (!active) return false;
      const list = DATA.rareMobs || [];
      const tpl = rareId
        ? list.find((m) => m.id === rareId)
        : list[Math.floor(Math.random() * list.length)];
      if (!tpl) return false;
      const scaleMult =
        1 + (floorData.chapter - 1) * 0.35 + (floorData.floor - 1) * 0.08;
      spawnRareMobEntity(
        tpl,
        playerEnt.x + 56,
        playerEnt.y,
        scaleMult,
        floorData.roomType === "monsterHouse"
      );
      return true;
    },
    debugForceBossHalfHp: () => {
      if (!floorData.boss || floorData.boss.hp <= 0) return false;
      floorData.boss.hp = Math.max(1, Math.floor(floorData.boss.maxHp * 0.48));
      pushLog("[ADMIN] ボスHPを48%（発狂域）に設定しました");
      return true;
    },
    debugKillPlayerOnly: () => {
      playerEnt.hp = 0;
      STATE.get().player.hp = 0;
      pushLog("[ADMIN] 主人公のみHP=0に設定（生存英霊で継続確認）");
      return true;
    },
    debugWipeParty: () => {
      playerEnt.hp = 0;
      STATE.get().player.hp = 0;
      followerEnts.forEach((f) => {
        f.hp = 0;
      });
      handlePlayerDefeated();
      return true;
    },
    debugFillUltGauge: () => {
      if (!active) return false;
      playerEnt.ultGauge = 100;
      playerEnt.ultCooldown = 0;
      pushLog("[ADMIN] 奥義ゲージを100%（発動可能）に設定しました");
      return true;
    },
    debugApplyStatusAll: (statusKey) => {
      if (!active) return false;
      let count = 0;
      floorData.enemies.forEach((en) => {
        if (en.hp > 0) {
          applyStatus(en, statusKey || "burn", 6.0, 1);
          count += 1;
        }
      });
      pushLog(
        `[ADMIN] 生存中の敵${count}体へ状態異常(${statusKey})を付与しました`
      );
      return count > 0;
    }
  };
})();
