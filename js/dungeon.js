/* =========================================================
   abyss -深淵のダンジョン- ダンジョン司令塔・探索・ループ・操作・API (v3.0)
   ※4ファイル分割構成：dungeon.js / dungeon_combat.js / dungeon_render.js / dungeon_ui.js
   ※B100Fエンドレス毎階層ランダムバイオーム / 特殊部屋固定背景
   ※同行PT＆棺桶壁はまり完全防止 / サモナー召喚常駐 / AUTOフル発動
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;

  const TILE = 40;
  const MAP_W = 28;
  const MAP_H = 22;

  let canvas, ctx, miniCanvas, miniCtx;
  let active = false;
  let rafId = null;
  let lastTime = 0;
  let accTime = 0;
  let descendingFloor = false;
  let respawnConfirmOpen = false;
  let defeatRespawnOpen = false;
  let pausedByUi = false;
  let stairWarnCooldown = 0;
  let ptHudCollapsed = false;
  let selectedEnemyUid = null;
  let hitStopTimer = 0;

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
    summons: [],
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
    reviveFxTimer: 0,
    isCoffin: false,
    stuckTimer: 0,
    lastCheckX: 0,
    lastCheckY: 0,
    comboCount: 0,
    shield: 0,
    buffs: {},
    statuses: {}
  };

  let followerEnts = [];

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

  function getCombat() {
    return window.ABYSS_DUNGEON_COMBAT || null;
  }
  function getRender() {
    return window.ABYSS_DUNGEON_RENDER || null;
  }
  function getUi() {
    return window.ABYSS_DUNGEON_UI || null;
  }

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
    const ui = getUi();
    if (box) {
      box.innerHTML = floorData.logs
        .slice(0, 3)
        .map((l) => `<div>${ui ? ui.escapeHtml(l) : l}</div>`)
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

  function calcChapterFromFloor(floorNum) {
    const f = Math.max(1, Number(floorNum) || 1);
    return Math.min(CFG.maxChapter, Math.floor((f - 1) / 10) + 1);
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
      rareKind: tpl.kind,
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
      rooms[Math.min(rooms.length - 1, Math.floor(Math.random() * rooms.length))];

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
    playerEnt.isCoffin = playerEnt.hp <= 0;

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
        isCoffin: false,
        reviveFxTimer: 0,
        buffs: {},
        statuses: {},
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
    if (sx < 0 || sx >= MAP_W || sy < 0 || sy >= MAP_H) return { x: goalX, y: goalY };
    if (gx < 0 || gx >= MAP_W || gy < 0 || gy >= MAP_H) return { x: goalX, y: goalY };
    if (sx === gx && sy === gy) return { x: goalX, y: goalY };

    const visited = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(false));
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
    const explored = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(false));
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
      for (let attempt = 0; attempt < 60 && rooms.length < targetRooms; attempt++) {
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
    playerEnt.lastCheckX = playerEnt.x;
    playerEnt.lastCheckY = playerEnt.y;

    st.progress.maxFloor = Math.max(
      Number(st.progress.maxFloor) || 1,
      Number(floor) || 1
    );
    if (isBossFloor && typeof st.settings.autoBossSkillSetIndex === "number") {
      if (st.settings.autoBossSkillSetIndex >= 0 && STATE.setActiveSkillSet) {
        STATE.setActiveSkillSet(st.settings.autoBossSkillSetIndex);
      }
    }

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
    const floorCurve =
      1 + (chapter - 1) * 0.28 + Math.pow(Math.max(0, floor - 1), 1.12) * 0.045;
    const scaleMult =
      floorCurve *
      endlessBoost *
      (roomType === "monsterHouse" ? CFG.rewards.monsterHouseMult : 1.0);

    const enemies = [];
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
        rooms[Math.min(rooms.length - 1, 1 + (i % Math.max(1, rooms.length - 1)))];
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
        atkCooldown: 1.0,
        bossRotStep: 0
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
      summons: [],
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

    // Step 5-B連携：階層登場キャラのFX画像オンデマンドプリロード＆不要解放
    if (window.ABYSS_SKILL_FX && typeof window.ABYSS_SKILL_FX.preloadFloorFx === "function") {
      window.ABYSS_SKILL_FX.preloadFloorFx({
        heroJobId: st.player.jobId,
        spiritIds: (st.partySpiritIds || []).filter(Boolean),
        bossId: boss ? boss.tplId : null,
        mobIds: Array.from(new Set(enemies.filter((e) => !e.isBoss).map((e) => e.tplId)))
      });
    }

    getUi()?.updateHudDom(dngCtx);
    if (active) playDungeonBgm();

    if (!skipCutin) {
      getUi()?.showTransitionOverlay(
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
    const combat = getCombat();
    const ui = getUi();
    const lead = combat ? combat.getAliveLeadUnit(dngCtx) : playerEnt;
    const ptx = Math.floor(lead.x / TILE);
    const pty = Math.floor(lead.y / TILE);

    if (
      floorData.fountainPos &&
      !floorData.fountainUsed &&
      floorData.fountainPos.x === ptx &&
      floorData.fountainPos.y === pty
    ) {
      floorData.fountainUsed = true;
      playerEnt.hp = playerEnt.maxHp;
      playerEnt.mp = playerEnt.maxMp;
      playerEnt.isCoffin = false;
      playerEnt.reviveFxTimer = 0.75;
      st.player.hp = playerEnt.hp;
      st.player.mp = playerEnt.mp;
      followerEnts.forEach((f) => {
        f.hp = f.maxHp;
        f.mp = f.maxMp || f.maxHp;
        f.isCoffin = false;
        f.reviveFxTimer = 0.75;
      });
      if (window.ABYSS_SOUND) {
        window.ABYSS_SOUND.playSe("chest");
        window.ABYSS_SOUND.playSe("rare");
      }
      spawnBurst(lead.x, lead.y, "#38bdf8", 22);
      addFloatingText(lead.x, lead.y - 16, "全員全回復＆蘇生！", "#7dd3fc");
      pushLog("神秘の泉でパーティー全員が完全回復（蘇生含む）した！");
    }

    floorData.treasureChests.forEach((ch) => {
      if (ch.opened) return;
      if (Math.hypot(lead.x - ch.x, lead.y - ch.y) < 26) {
        ch.opened = true;
        const goldAmt = 140 * floorData.chapter;
        st.currencies.gold += goldAmt;
        const rewardItems = [`ゴールド +${goldAmt}G`];
        if (Math.random() * 100 < CFG.rewards.treasureRoomSoulChance) {
          st.currencies.souls += CFG.rewards.treasureRoomSoulAmount;
          rewardItems.push(`英霊魂 +${CFG.rewards.treasureRoomSoulAmount}個`);
        }
        if (Math.random() < 0.45 && combat) {
          const eq = combat.generateRandomEquip(floorData.chapter, false);
          const autoRes = combat.tryAutoDecomposeEquip(eq);
          if (autoRes) {
            rewardItems.push(
              `[自動分解] ${eq.name} → 石+${autoRes.stones} / +${autoRes.gold}G`
            );
          } else {
            st.equips.push(eq);
            rewardItems.push(`装備「${eq.name}」`);
            if (eq.rarity === "legendary" || eq.rarity === "mythic") {
              ui?.showRareDropCelebration(eq.rarity, eq.name);
            }
          }
        }
        spawnBurst(ch.x, ch.y, "#f4cf72", 14);
        pushLog(`宝箱開封：${rewardItems.join(" / ")}`);
        ui?.openChestPopup(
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
          ui?.showStairWarnToast(blockReason);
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

  function updateSimulation(dt) {
    if (!active || pausedByUi || defeatRespawnOpen || respawnConfirmOpen) return;
    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      return;
    }

    const st = STATE.get();
    const combat = getCombat();

    stairWarnCooldown = Math.max(0, stairWarnCooldown - dt);
    playerEnt.atkCooldown = Math.max(0, playerEnt.atkCooldown - dt);
    playerEnt.ultCooldown = Math.max(0, (playerEnt.ultCooldown || 0) - dt);
    playerEnt.invulnTimer = Math.max(0, (playerEnt.invulnTimer || 0) - dt);
    playerEnt.reviveFxTimer = Math.max(0, (playerEnt.reviveFxTimer || 0) - dt);
    for (let i = 0; i < 4; i++) {
      playerEnt.skillCooldowns[i] = Math.max(
        0,
        (playerEnt.skillCooldowns[i] || 0) - dt
      );
    }

    // 主人公MP自然回復（プリーストP3で+20%）
    if (playerEnt.hp > 0 && playerEnt.mp < playerEnt.maxMp) {
      const mpRegenRate =
        st.player.jobId === "priest" && (st.player.level >= 50 || st.player.jobTier >= 2)
          ? 2.4
          : 2.0;
      playerEnt.mp = Math.min(playerEnt.maxMp, playerEnt.mp + mpRegenRate * dt);
      st.player.mp = playerEnt.mp;
    }

    combat?.tickUnitBuffsAndStatuses(dngCtx, playerEnt, dt);
    combat?.runSmartAutoSupport(dngCtx, dt);

    // 主人公の移動（棺桶状態なら生存英霊の先頭を追従）
    if (playerEnt.hp <= 0) {
      const aliveLead = followerEnts.find((f) => f.hp > 0);
      if (aliveLead && combat) {
        combat.updateCoffinFollowing(dngCtx, playerEnt, aliveLead, 0, dt);
      }
    } else {
      let moveX = 0;
      let moveY = 0;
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
        const rareAlive = floorData.enemies.filter((en) => en.hp > 0 && en.isRareMob);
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
        const unopenedChests = (floorData.treasureChests || []).filter((c) => !c.opened);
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

        const pJobId = st.player.jobId || "";
        const pHasShield = Boolean(st.player.equipment && st.player.equipment["盾"]);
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

        // v3.0 AUTOフル発動（技1〜4・特殊技・奥義＋回復）
        combat?.tryAutoPlayerCombat(dngCtx, target, bestDist, atkRange);
      }
    }

    const lead = combat ? combat.getAliveLeadUnit(dngCtx) : playerEnt;
    revealAround(lead.x, lead.y, 5);
    checkRoomInteractions();

    combat?.updateFollowers(dngCtx, dt);
    combat?.updateSummons(dngCtx, dt);
    combat?.updateEnemies(dngCtx, dt);

    floorData.projectiles = floorData.projectiles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.dmg > 0) {
        for (const en of floorData.enemies) {
          if (en.hp > 0 && Math.hypot(en.x - p.x, en.y - p.y) < en.radius + 8) {
            const dmg = Math.max(2, Math.round(p.dmg - en.def * 0.4));
            en.hp -= dmg;
            spawnBurst(p.x, p.y, p.color, 6);
            addFloatingText(en.x, en.y - 12, `-${dmg}`, p.color);
            combat?.cleanupDefeatedEnemies(dngCtx);
            return false;
          }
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

  function respawnAtFloorStart() {
    getUi()?.clearDefeatAutoTimer();
    defeatRespawnOpen = false;
    document.getElementById("defeat-respawn-overlay")?.classList.add("hidden");

    const st = STATE.get();
    const startRoom = (floorData.rooms && floorData.rooms[0]) || { cx: 6, cy: 6 };
    playerEnt.x = (startRoom.cx + 0.5) * TILE;
    playerEnt.y = (startRoom.cy + 0.5) * TILE;
    playerEnt.hp = playerEnt.maxHp;
    playerEnt.mp = playerEnt.maxMp;
    playerEnt.isCoffin = false;
    playerEnt.reviveFxTimer = 0.75;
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
      f.isCoffin = false;
      f.reviveFxTimer = 0.75;
      f.stuckTime = 0;
    });

    spawnBurst(playerEnt.x, playerEnt.y, "#38bdf8", 16);
    addFloatingText(playerEnt.x, playerEnt.y - 16, "初期地点へリスポーン！", "#7dd3fc");
    pushLog(`B${floorData.floor}Fの初期地点へリスポーンしました`);
    STATE.saveGame();
    getUi()?.updateHudDom(dngCtx);
  }

  function handlePlayerDefeated() {
    const st = STATE.get();
    const revKeys = ["rev_pot_1", "rev_pot_2", "rev_pot_3"];
    for (const k of revKeys) {
      if ((st.consumables[k] || 0) > 0) {
        const tpl = DATA.consumables.find((c) => c.id === k);
        st.consumables[k] -= 1;
        getCombat()?.reviveUnitFromCoffin(
          dngCtx,
          playerEnt,
          tpl ? tpl.power : 0.5,
          `${tpl ? tpl.name : "復活薬"}が発動し踏みとどまった！`
        );
        return;
      }
    }

    playerEnt.hp = 0;
    playerEnt.isCoffin = true;
    st.player.hp = 0;
    pushLog("力尽きた……！ 初期地点へリスポーンします");
    getUi()?.openDefeatRespawnPanel(dngCtx);
  }

  function returnToCamp() {
    getUi()?.closeChestPopup();
    const st = STATE.get();
    st.player.hp = Math.max(1, playerEnt.hp);
    st.player.mp = playerEnt.mp;
    STATE.saveGame();
    stop();
    if (typeof onEscapeCallback === "function") onEscapeCallback("home");
  }

  function escapeDungeon() {
    getUi()?.closeChestPopup();
    const st = STATE.get();
    st.player.hp = Math.max(1, playerEnt.hp);
    st.player.mp = playerEnt.mp;
    STATE.saveGame();
    stop();
    if (typeof onEscapeCallback === "function") onEscapeCallback("escape");
  }

  // サブモジュールへ渡す共有コンテキスト
  const dngCtx = {
    TILE,
    MAP_W,
    MAP_H,
    isActive: () => active,
    getCanvas: () => canvas,
    getCanvasCtx: () => ctx,
    getMiniCanvas: () => miniCanvas,
    getMiniCtx: () => miniCtx,
    getFloorData: () => floorData,
    getPlayer: () => playerEnt,
    getFollowers: () => followerEnts,
    getCamera: () => camera,
    getSelectedEnemyUid: () => selectedEnemyUid,
    setSelectedEnemyUid: (uid) => {
      selectedEnemyUid = uid;
    },
    isPtHudCollapsed: () => ptHudCollapsed,
    setPtHudCollapsed: (v) => {
      ptHudCollapsed = Boolean(v);
    },
    setPaused: (v) => {
      pausedByUi = Boolean(v);
    },
    setRespawnConfirmOpen: (v) => {
      respawnConfirmOpen = Boolean(v);
    },
    isDefeatRespawnOpen: () => defeatRespawnOpen,
    setDefeatRespawnOpen: (v) => {
      defeatRespawnOpen = Boolean(v);
    },
    setHitStop: (sec) => {
      hitStopTimer = Math.max(hitStopTimer, sec || 0);
    },
    worldToScreen,
    triggerVfxAt,
    pushLog,
    addFloatingText,
    spawnBurst,
    isWalkable,
    findNextWaypoint,
    tryMoveWithDetour,
    getStairBlockReason,
    calcChapterFromFloor,
    syncPartyEntities,
    playDungeonBgm,
    handleBossDefeated,
    handlePlayerDefeated,
    respawnAtFloorStart,
    returnToCamp,
    escapeDungeon,
    updateHudDom: () => getUi()?.updateHudDom(dngCtx),
    showRareDropCelebration: (r, n) => getUi()?.showRareDropCelebration(r, n)
  };

  function loop(now) {
    if (!active) return;
    if (!lastTime) lastTime = now;
    const rawDt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!pausedByUi) {
      const st = STATE.get();
      const speedMult =
        CFG.dungeonView.speeds[st.settings.speedIndex % CFG.dungeonView.speeds.length] || 1;
      accTime += rawDt * speedMult;

      const fixedStep = 1 / 60;
      while (accTime >= fixedStep) {
        updateSimulation(fixedStep);
        accTime -= fixedStep;
      }
    }

    getRender()?.renderCanvas(dngCtx);
    if (!loop._lastHud || now - loop._lastHud >= 150) {
      loop._lastHud = now;
      getUi()?.updateHudDom(dngCtx);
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
        if (respawnConfirmOpen) getUi()?.closeRespawnConfirmPanel(dngCtx);
        else getUi()?.openRespawnConfirmPanel(dngCtx);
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
              Number(((st.settings.zoom || 1) + dir * CFG.dungeonView.zoomStep).toFixed(2))
            )
          );
          st.settings.zoom = nextZoom;
          getUi()?.updateHudDom(dngCtx);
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
            getUi()?.updateHudDom(dngCtx);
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
          getUi()?.updateHudDom(dngCtx);
        } else if (!hit) {
          selectedEnemyUid = null;
          getUi()?.updateHudDom(dngCtx);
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
      ?.addEventListener("click", () => getCombat()?.performAttack(dngCtx, false, 0));
    document
      .getElementById("btn-skill-1")
      ?.addEventListener("click", () => getCombat()?.performAttack(dngCtx, true, 0));
    document
      .getElementById("btn-skill-2")
      ?.addEventListener("click", () => getCombat()?.performAttack(dngCtx, true, 1));
    document
      .getElementById("btn-skill-3")
      ?.addEventListener("click", () => getCombat()?.performAttack(dngCtx, true, 2));
    document
      .getElementById("btn-skill-4")
      ?.addEventListener("click", () => getCombat()?.performAttack(dngCtx, true, 3));
    document
      .getElementById("btn-skill-ult")
      ?.addEventListener("click", () => getCombat()?.performAttack(dngCtx, true, 4));
    document
      .getElementById("btn-close-chest-popup")
      ?.addEventListener("click", () => getUi()?.closeChestPopup());

    document.getElementById("btn-toggle-auto")?.addEventListener("click", () => {
      const st = STATE.get();
      st.settings.autoBattle = !st.settings.autoBattle;
      getUi()?.updateHudDom(dngCtx);
    });

    document.getElementById("btn-cycle-speed")?.addEventListener("click", () => {
      const st = STATE.get();
      st.settings.speedIndex =
        (st.settings.speedIndex + 1) % CFG.dungeonView.speeds.length;
      getUi()?.updateHudDom(dngCtx);
    });

    document.getElementById("btn-zoom-reset")?.addEventListener("click", () => {
      const st = STATE.get();
      st.settings.zoom = CFG.dungeonView.defaultZoom;
      getUi()?.updateHudDom(dngCtx);
    });

    document.getElementById("btn-manual-save")?.addEventListener("click", () => {
      const st = STATE.get();
      st.player.hp = playerEnt.hp;
      st.player.mp = playerEnt.mp;
      if (STATE.saveGame()) {
        if (window.ABYSS_SOUND) window.ABYSS_SOUND.playSe("click");
        pushLog("セーブ完了！");
      }
    });

    document.getElementById("btn-escape-dungeon")?.addEventListener("click", () => {
      getUi()?.openRespawnConfirmPanel(dngCtx);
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
    getUi()?.closeChestPopup();
    getUi()?.closeRespawnConfirmPanel(dngCtx);
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.ABYSS_DUNGEON = {
    start,
    stop,
    returnToCamp,
    escapeDungeon,
    useConsumableInDungeon: (potId) =>
      getCombat()?.useConsumableInDungeon(dngCtx, potId) || false,
    buildFullMapHtml: () => getUi()?.buildFullMapHtml(dngCtx) || "",
    buildFullLogHtml: () => getUi()?.buildFullLogHtml(dngCtx) || "",
    buildPartyDetailHtml: (tabKey) =>
      getUi()?.buildPartyDetailHtml(dngCtx, tabKey) || "",
    refreshParty: syncPartyEntities,
    refreshBgm: playDungeonBgm,
    setPaused: (flag) => {
      pausedByUi = Boolean(flag);
    },
    isPaused: () => pausedByUi,
    // 既存 Admin デバッグ用API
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
      playerEnt.isCoffin = true;
      STATE.get().player.hp = 0;
      pushLog("[ADMIN] 主人公のみHP=0（棺桶化）に設定しました");
      return true;
    },
    debugWipeParty: () => {
      playerEnt.hp = 0;
      playerEnt.isCoffin = true;
      STATE.get().player.hp = 0;
      followerEnts.forEach((f) => {
        f.hp = 0;
        f.isCoffin = true;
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
      const combat = getCombat();
      let count = 0;
      floorData.enemies.forEach((en) => {
        if (en.hp > 0) {
          combat?.applyStatus(en, statusKey || "burn", 6.0, 1);
          count += 1;
        }
      });
      pushLog(`[ADMIN] 生存中の敵${count}体へ状態異常(${statusKey})を付与しました`);
      return count > 0;
    },
    // v3.0 新規 Admin 検証用API
    debugCoffinOneSpirit: () =>
      active ? Boolean(getCombat()?.debugCoffinOneSpirit(dngCtx)) : false,
    debugForceBossSkill: (skillIdx) =>
      active ? Boolean(getCombat()?.debugForceBossSkill(dngCtx, skillIdx)) : false,
    debugSpawnSummon: (summonId) =>
      active ? Boolean(getCombat()?.debugSpawnSummon(dngCtx, summonId)) : false,
    debugTestShapeFx: (shape) =>
      active ? Boolean(getCombat()?.debugTestShapeFx(dngCtx, shape)) : false
  };
})();
