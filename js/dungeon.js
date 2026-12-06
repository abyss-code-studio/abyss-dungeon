/* =========================================================
   abyss -深淵のダンジョン- 完全見下ろし2Dダンジョン探索・戦闘
   ※オート時の壁はまり完全防止（タイル経路探索＋スタック回避）搭載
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

  let floorData = {
    chapter: 1,
    floor: 1,
    biome: DATA.biomes[0],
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
    skillCooldowns: [0, 0],
    stuckTimer: 0,
    lastCheckX: 0,
    lastCheckY: 0,
    escapeAngle: null,
    escapeTimer: 0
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

  function pushLog(msg) {
    floorData.logs.unshift(msg);
    if (floorData.logs.length > 5) floorData.logs.pop();
    const box = document.getElementById("dng-log-box");
    if (box) {
      box.innerHTML = floorData.logs.map(l => `<div>${escapeHtml(l)}</div>`).join("");
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function getBiomeForChapter(ch) {
    const idx = Math.floor((ch - 1) / 2) % DATA.biomes.length;
    return DATA.biomes[idx];
  }

  function showTransitionOverlay(subText, titleText, descText, themeClass) {
    const overlay = document.getElementById("dungeon-transition-overlay");
    if (!overlay) return;
    overlay.className = "dungeon-transition-overlay" + (themeClass ? " " + themeClass : "");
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

  function generateFloor(chapter, floor, skipCutin) {
    const st = STATE.get();
    const biome = getBiomeForChapter(chapter);
    const isBossFloor = (floor % 10 === 0);

    const tiles = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(0));
    const explored = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(false));
    const rooms = [];

    const targetRooms = isBossFloor ? 2 : 6;
    for (let attempt = 0; attempt < 60 && rooms.length < targetRooms; attempt++) {
      const w = isBossFloor ? 10 : (5 + Math.floor(Math.random() * 4));
      const h = isBossFloor ? 8 : (4 + Math.floor(Math.random() * 4));
      const x = 2 + Math.floor(Math.random() * (MAP_W - w - 4));
      const y = 2 + Math.floor(Math.random() * (MAP_H - h - 4));

      const overlaps = rooms.some(r =>
        x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y
      );
      if (overlaps) continue;

      rooms.push({ x, y, w, h, cx: Math.floor(x + w / 2), cy: Math.floor(y + h / 2) });
      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x; xx < x + w; xx++) {
          tiles[yy][xx] = 1;
        }
      }
    }

    if (rooms.length === 0) {
      rooms.push({ x: 4, y: 4, w: 12, h: 10, cx: 10, cy: 9 });
      for (let yy = 4; yy < 14; yy++) for (let xx = 4; xx < 16; xx++) tiles[yy][xx] = 1;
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

    let roomType = "normal";
    let themeClass = "";
    let cutinTitle = `第${chapter}章 B${floor}F`;
    let cutinDesc = `${biome.name}の深淵へ足を踏み入れた`;

    if (isBossFloor) {
      roomType = "boss";
      themeClass = "boss";
      cutinTitle = `BOSS AREA - B${floor}F`;
      cutinDesc = "深淵の主の気配が迫る……！";
    } else {
      const roll = Math.random() * 100;
      const rc = CFG.rewards.roomChances;
      if (roll < rc.monsterHouse) {
        roomType = "monsterHouse";
        themeClass = "monster-house";
        cutinTitle = "MONSTER HOUSE!";
        cutinDesc = "魔物の群れに囲まれた！高報酬の好機でもある";
      } else if (roll < rc.monsterHouse + rc.treasure) {
        roomType = "treasure";
        themeClass = "treasure";
        cutinTitle = "TREASURE ROOM";
        cutinDesc = "黄金と英霊魂の輝きが眠る秘宝の間";
      } else if (roll < rc.monsterHouse + rc.treasure + rc.fountain) {
        roomType = "fountain";
        cutinTitle = "MYSTIC FOUNTAIN";
        cutinDesc = "神秘の泉がHPとMPを清める";
      }
    }

    const startRoom = rooms[0];
    const endRoom = rooms[rooms.length - 1];

    playerEnt.x = (startRoom.cx + 0.5) * TILE;
    playerEnt.y = (startRoom.cy + 0.5) * TILE;
    playerEnt.atkCooldown = 0;
    playerEnt.skillCooldowns = [0, 0];
    playerEnt.stuckTimer = 0;
    playerEnt.lastCheckX = playerEnt.x;
    playerEnt.lastCheckY = playerEnt.y;
    playerEnt.escapeAngle = null;
    playerEnt.escapeTimer = 0;

    const stairPos = { x: endRoom.cx, y: endRoom.cy };
    tiles[stairPos.y][stairPos.x] = 2;

    let fountainPos = null;
    if (roomType === "fountain" && rooms.length > 1) {
      fountainPos = { x: startRoom.cx + 1, y: startRoom.cy };
      if (tiles[fountainPos.y]?.[fountainPos.x] === 1) {
        tiles[fountainPos.y][fountainPos.x] = 3;
      } else {
        fountainPos = { x: startRoom.cx, y: startRoom.cy };
        tiles[fountainPos.y][fountainPos.x] = 3;
      }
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

    const biomeMobs = DATA.mobs.filter(m => m.biome === biome.id);
    const poolMobs = biomeMobs.length ? biomeMobs : DATA.mobs;
    const scaleMult = (1 + (chapter - 1) * 0.35 + (floor - 1) * 0.08) * (roomType === "monsterHouse" ? CFG.rewards.monsterHouseMult : 1.0);

    const enemies = [];
    const mobCount = roomType === "monsterHouse" ? 12 : (isBossFloor ? 2 : 6);
    for (let i = 0; i < mobCount; i++) {
      const rm = rooms[Math.min(rooms.length - 1, 1 + (i % Math.max(1, rooms.length - 1)))];
      const tpl = poolMobs[i % poolMobs.length];
      const maxHp = Math.round(tpl.hp * scaleMult);
      enemies.push({
        uid: "en_" + chapter + "_" + floor + "_" + i + "_" + Math.random().toString(36).slice(2, 6),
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
      const bTpl = DATA.bosses.find(b => b.chapter === chapter) || DATA.bosses[DATA.bosses.length - 1];
      const bMult = 1 + Math.floor((floor - 1) / 10) * 0.4;
      const bHp = Math.round(bTpl.hp * bMult);
      boss = {
        uid: "boss_" + chapter + "_" + floor,
        tplId: bTpl.id,
        name: bTpl.name,
        isBoss: true,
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
    revealAround(playerEnt.x, playerEnt.y, 5);
    updateHudDom();

    if (!skipCutin) {
      showTransitionOverlay(
        roomType === "boss" ? "BOSS FLOOR" : "ABYSS FLOOR",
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
      return {
        id: spId,
        name: sv.spirit.name,
        star: sv.spirit.star,
        x: playerEnt.x + (idx + 1) * 12,
        y: playerEnt.y + 10,
        radius: 10,
        hp: sv.maxHp,
        maxHp: sv.maxHp,
        atk: sv.atk,
        spd: sv.spd,
        atkCooldown: 0.5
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

  // BFSタイル経路探索で次の通過タイル中心座標を返す（L字・U字通路での壁はまり防止）
  function findNextWaypoint(fromX, fromY, goalX, goalY) {
    const sx = Math.floor(fromX / TILE);
    const sy = Math.floor(fromY / TILE);
    const gx = Math.floor(goalX / TILE);
    const gy = Math.floor(goalY / TILE);
    if (sx === gx && sy === gy) return { x: goalX, y: goalY };

    const visited = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(false));
    const parent = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(null));
    const q = [[sx, sy]];
    visited[sy][sx] = true;

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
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
    while (parent[cur[1]][cur[0]] && !(parent[cur[1]][cur[0]][0] === sx && parent[cur[1]][cur[0]][1] === sy)) {
      cur = parent[cur[1]][cur[0]];
    }
    return {
      x: (cur[0] + 0.5) * TILE,
      y: (cur[1] + 0.5) * TILE
    };
  }

  // 壁スリップ＋広角360度迂回移動（引っかかり完全防止）
  function tryMoveWithDetour(ent, ang, speedPx) {
    const startX = ent.x;
    const startY = ent.y;
    const dx = Math.cos(ang) * speedPx;
    const dy = Math.sin(ang) * speedPx;

    if (isWalkable(ent.x + dx, ent.y, ent.radius)) ent.x += dx;
    if (isWalkable(ent.x, ent.y + dy, ent.radius)) ent.y += dy;

    const actualMoved = Math.hypot(ent.x - startX, ent.y - startY);
    if (actualMoved < speedPx * 0.45) {
      // 15度刻みで進行可能な方向を全探索し、目標角度に最も近い空き方向へ進む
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
      x, y, text, color: color || "#fff", life: 0.75
    });
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < (count || 8); i++) {
      const ang = (Math.PI * 2 * i) / (count || 8) + Math.random() * 0.4;
      const spd = 40 + Math.random() * 80;
      floorData.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        life: 0.35 + Math.random() * 0.2
      });
    }
  }

  function performAttack(isSkill, skillIdx) {
    if (!active) return;
    const st = STATE.get();
    const job = STATE.getJob(st.player.jobId);

    if (!isSkill && playerEnt.atkCooldown > 0) return;
    if (isSkill) {
      if (playerEnt.skillCooldowns[skillIdx] > 0) return;
      const mpCost = skillIdx === 0 ? 8 : 16;
      if (playerEnt.mp < mpCost) {
        pushLog("MPが足りません！");
        return;
      }
      playerEnt.mp -= mpCost;
      playerEnt.skillCooldowns[skillIdx] = skillIdx === 0 ? 3.0 : 5.5;
    } else {
      playerEnt.atkCooldown = Math.max(0.22, 0.52 / Math.max(0.7, playerEnt.spd));
    }

    const mult = isSkill ? (skillIdx === 0 ? 1.85 : 2.75) : 1.0;
    const range = isSkill ? 135 : 78;
    const skillName = isSkill ? (job.skills[skillIdx] || "スキル") : "通常攻撃";

    let hitAny = false;
    floorData.enemies.forEach(en => {
      if (en.hp <= 0) return;
      const dist = Math.hypot(en.x - playerEnt.x, en.y - playerEnt.y);
      if (dist <= range + en.radius) {
        hitAny = true;
        const rawDmg = Math.max(4, Math.round((playerEnt.atk * mult - en.def * 0.45) * (0.9 + Math.random() * 0.2)));
        en.hp -= rawDmg;
        spawnBurst(en.x, en.y, isSkill ? "#c084fc" : "#ffd166", isSkill ? 12 : 6);
        addFloatingText(en.x, en.y - 12, `-${rawDmg}`, isSkill ? "#e0aaff" : "#ffe66d");
      }
    });

    if (!hitAny) {
      const ang = playerEnt.facingAngle;
      floorData.projectiles.push({
        x: playerEnt.x + Math.cos(ang) * 16,
        y: playerEnt.y + Math.sin(ang) * 16,
        vx: Math.cos(ang) * 280,
        vy: Math.sin(ang) * 280,
        dmg: Math.max(5, Math.round(playerEnt.atk * mult * 0.85)),
        color: isSkill ? "#c084fc" : "#7dd3fc",
        life: 0.45
      });
    } else if (isSkill) {
      pushLog(`${st.player.name}の「${skillName}」発動！`);
    }

    cleanupDefeatedEnemies();
  }

  function cleanupDefeatedEnemies() {
    const st = STATE.get();
    const survivors = [];
    for (const en of floorData.enemies) {
      if (en.hp > 0) {
        survivors.push(en);
        continue;
      }
      const mhMult = en.isMH ? CFG.rewards.monsterHouseMult : 1.0;
      const goldGain = Math.round((en.isBoss ? 260 : 22) * (1 + (floorData.chapter - 1) * 0.3) * mhMult);
      const expGain = Math.round((en.isBoss ? 140 : 18) * (1 + (floorData.chapter - 1) * 0.25) * mhMult);
      st.currencies.gold += goldGain;
      const lvUp = STATE.addExp(expGain);

      const soulChance = en.isBoss ? CFG.rewards.bossSoulChance : CFG.rewards.mobSoulChance;
      if (Math.random() * 100 < soulChance) {
        st.currencies.souls += 1;
        pushLog(`★ ${en.name}から英霊魂を1個獲得！`);
      }

      if (Math.random() * 100 < (en.isBoss ? 85 : 14)) {
        const dropped = generateRandomEquip(floorData.chapter, en.isBoss);
        st.equips.push(dropped);
        const tag = (dropped.rarity === "legendary" || dropped.rarity === "mythic") ? "【希少ドロップ】" : "";
        pushLog(`${tag}装備入手：「${dropped.name}」`);
      }

      if (lvUp) {
        syncPartyEntities();
        pushLog(`レベルアップ！Lv.${st.player.level}（SP+3）`);
      }

      if (en.isBoss) {
        handleBossDefeated();
      }
    }
    floorData.enemies = survivors;
    if (floorData.boss && floorData.boss.hp <= 0) {
      floorData.boss = null;
    }
  }

  function generateRandomEquip(chapter, isBoss) {
    const slot = DATA.equipSlots[Math.floor(Math.random() * DATA.equipSlots.length)];
    const rRoll = Math.random() * 100 + (isBoss ? 25 : 0) + chapter * 3;
    let rarity = DATA.rarities[0];
    if (rRoll > 115) rarity = DATA.rarities[5];
    else if (rRoll > 95) rarity = DATA.rarities[4];
    else if (rRoll > 75) rarity = DATA.rarities[3];
    else if (rRoll > 50) rarity = DATA.rarities[2];
    else if (rRoll > 25) rarity = DATA.rarities[1];

    const prefixes = ["深淵の", "黒曜の", "星辰の", "古の", "紅蓮の"];
    const name = `${rarity.name === "コモン" ? "" : prefixes[chapter % prefixes.length]}${slot}具`;
    return {
      uid: "eq_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name,
      slot,
      rarity: rarity.key,
      enhance: 0,
      atk: slot === "武器" ? 8 + chapter * 4 : (slot === "腕" ? 3 + chapter * 2 : 0),
      def: slot === "武器" ? 0 : 6 + chapter * 3,
      hp: 15 + chapter * 12,
      isStaff: false,
      armorType: slot === "鎧" ? "light" : null
    };
  }

  function handleBossDefeated() {
    const st = STATE.get();
    st.currencies.souls += CFG.rewards.chapterClearSouls;
    pushLog(`ボス撃破！第${floorData.chapter}章クリア報酬：英霊魂+${CFG.rewards.chapterClearSouls}`);

    if (floorData.chapter < CFG.maxChapter) {
      st.progress.chapter = floorData.chapter + 1;
      st.progress.floor = 1;
      STATE.saveGame();
      setTimeout(() => {
        if (!active) return;
        generateFloor(st.progress.chapter, st.progress.floor, false);
      }, 950);
    } else {
      st.progress.cleared = true;
      if (!st.keyItems.includes("古の秘宝")) {
        st.keyItems.push("古の秘宝");
        pushLog("★ 大事なもの「古の秘宝」を獲得！");
      }
      st.progress.floor = Math.max(st.progress.floor + 1, CFG.endlessStartFloor);
      STATE.saveGame();
      pushLog(`第10章制覇！エンドレス深淵（B${st.progress.floor}F）へ突入！`);
    }
  }

  function checkRoomInteractions() {
    const st = STATE.get();
    const ptx = Math.floor(playerEnt.x / TILE);
    const pty = Math.floor(playerEnt.y / TILE);

    if (floorData.fountainPos && !floorData.fountainUsed &&
        floorData.fountainPos.x === ptx && floorData.fountainPos.y === pty) {
      floorData.fountainUsed = true;
      playerEnt.hp = playerEnt.maxHp;
      playerEnt.mp = playerEnt.maxMp;
      st.player.hp = playerEnt.hp;
      st.player.mp = playerEnt.mp;
      spawnBurst(playerEnt.x, playerEnt.y, "#38bdf8", 14);
      addFloatingText(playerEnt.x, playerEnt.y - 14, "全回復！", "#7dd3fc");
      pushLog("神秘の泉でHP・MPが完全回復した！");
    }

    floorData.treasureChests.forEach(ch => {
      if (ch.opened) return;
      if (Math.hypot(playerEnt.x - ch.x, playerEnt.y - ch.y) < 26) {
        ch.opened = true;
        const goldAmt = 120 * floorData.chapter;
        st.currencies.gold += goldAmt;
        let msg = `宝箱を開けた！+${goldAmt}G`;
        if (Math.random() * 100 < CFG.rewards.treasureRoomSoulChance) {
          st.currencies.souls += CFG.rewards.treasureRoomSoulAmount;
          msg += ` / 英霊魂+${CFG.rewards.treasureRoomSoulAmount}個！`;
        }
        spawnBurst(ch.x, ch.y, "#f4cf72", 12);
        pushLog(msg);
      }
    });

    if (floorData.stairPos.x === ptx && floorData.stairPos.y === pty) {
      if (floorData.boss && floorData.boss.hp > 0) return;
      st.player.hp = playerEnt.hp;
      st.player.mp = playerEnt.mp;
      st.progress.floor += 1;
      st.progress.chapter = floorData.chapter;
      STATE.saveGame();
      generateFloor(st.progress.chapter, st.progress.floor, false);
    }
  }

  function updateSimulation(dt) {
    const st = STATE.get();
    playerEnt.atkCooldown = Math.max(0, playerEnt.atkCooldown - dt);
    playerEnt.skillCooldowns[0] = Math.max(0, playerEnt.skillCooldowns[0] - dt);
    playerEnt.skillCooldowns[1] = Math.max(0, playerEnt.skillCooldowns[1] - dt);

    let moveX = 0, moveY = 0;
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
      if (isWalkable(playerEnt.x + nx * speedPx, playerEnt.y, playerEnt.radius)) playerEnt.x += nx * speedPx;
      if (isWalkable(playerEnt.x, playerEnt.y + ny * speedPx, playerEnt.radius)) playerEnt.y += ny * speedPx;
      playerEnt.stuckTimer = 0;
    } else if (st.settings.autoBattle) {
      let target = null;
      let bestDist = Infinity;
      floorData.enemies.forEach(en => {
        if (en.hp <= 0) return;
        const d = Math.hypot(en.x - playerEnt.x, en.y - playerEnt.y);
        if (d < bestDist) {
          bestDist = d;
          target = en;
        }
      });

      let goalX = (floorData.stairPos.x + 0.5) * TILE;
      let goalY = (floorData.stairPos.y + 0.5) * TILE;
      if (target) {
        goalX = target.x;
        goalY = target.y;
      }

      // BFS経路探索で次の通路タイル中心を取得（壁越し直線移動によるスタック防止）
      const wp = findNextWaypoint(playerEnt.x, playerEnt.y, goalX, goalY);
      const ang = Math.atan2(wp.y - playerEnt.y, wp.x - playerEnt.x);
      playerEnt.facingAngle = ang;

      if (!target || bestDist > 54) {
        // スタック検知（0.45秒間ほとんど動けていなければ現在タイル中心へスナップ＆迂回）
        playerEnt.stuckTimer += dt;
        if (playerEnt.stuckTimer >= 0.45) {
          const movedSinceCheck = Math.hypot(playerEnt.x - playerEnt.lastCheckX, playerEnt.y - playerEnt.lastCheckY);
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

      if (target && bestDist <= 115) {
        if (playerEnt.skillCooldowns[1] <= 0 && playerEnt.mp >= 16) performAttack(true, 1);
        else if (playerEnt.skillCooldowns[0] <= 0 && playerEnt.mp >= 8) performAttack(true, 0);
        else if (playerEnt.atkCooldown <= 0) performAttack(false, 0);
      }
    }

    revealAround(playerEnt.x, playerEnt.y, 5);
    checkRoomInteractions();

    followerEnts.forEach((f, idx) => {
      f.atkCooldown = Math.max(0, f.atkCooldown - dt);
      const angOffset = (idx - 1) * 0.9 + Math.PI;
      const tx = playerEnt.x + Math.cos(playerEnt.facingAngle + angOffset) * 34;
      const ty = playerEnt.y + Math.sin(playerEnt.facingAngle + angOffset) * 34;
      const dToSlot = Math.hypot(tx - f.x, ty - f.y);
      if (dToSlot > 220) {
        f.x = playerEnt.x;
        f.y = playerEnt.y;
      } else if (dToSlot > 8) {
        tryMoveWithDetour(f, Math.atan2(ty - f.y, tx - f.x), 125 * f.spd * dt);
      }
      if (f.atkCooldown <= 0) {
        const nearEn = floorData.enemies.find(e => e.hp > 0 && Math.hypot(e.x - f.x, e.y - f.y) < 95);
        if (nearEn) {
          f.atkCooldown = 0.85;
          const dmg = Math.max(2, Math.round(f.atk - nearEn.def * 0.4));
          nearEn.hp -= dmg;
          addFloatingText(nearEn.x, nearEn.y - 10, `-${dmg}`, "#c4b5fd");
          cleanupDefeatedEnemies();
        }
      }
    });

    floorData.enemies.forEach(en => {
      if (en.hp <= 0) return;
      en.atkCooldown = Math.max(0, en.atkCooldown - dt);
      const dist = Math.hypot(playerEnt.x - en.x, playerEnt.y - en.y);
      if (dist < 260) {
        const ang = Math.atan2(playerEnt.y - en.y, playerEnt.x - en.x);
        if (dist > playerEnt.radius + en.radius + 6) {
          tryMoveWithDetour(en, ang, 76 * en.spd * dt);
        } else if (en.atkCooldown <= 0) {
          en.atkCooldown = en.isBoss ? 1.15 : 1.35;
          const dmg = Math.max(1, Math.round(en.atk - playerEnt.def * 0.55));
          playerEnt.hp = Math.max(0, playerEnt.hp - dmg);
          st.player.hp = playerEnt.hp;
          addFloatingText(playerEnt.x, playerEnt.y - 14, `-${dmg}`, "#ff6b6b");
          if (playerEnt.hp <= 0) {
            handlePlayerDefeated();
          }
        }
      }
    });

    floorData.projectiles = floorData.projectiles.filter(p => {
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

    floorData.particles = floorData.particles.filter(pt => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      return pt.life > 0;
    });

    floorData.floatingTexts = floorData.floatingTexts.filter(ft => {
      ft.y -= 26 * dt;
      ft.life -= dt;
      return ft.life > 0;
    });
  }

  function handlePlayerDefeated() {
    const st = STATE.get();
    const revKeys = ["rev_pot_1", "rev_pot_2", "rev_pot_3"];
    for (const k of revKeys) {
      if ((st.consumables[k] || 0) > 0) {
        const tpl = DATA.consumables.find(c => c.id === k);
        st.consumables[k] -= 1;
        playerEnt.hp = Math.max(1, Math.round(playerEnt.maxHp * (tpl ? tpl.power : 0.5)));
        st.player.hp = playerEnt.hp;
        pushLog(`${tpl ? tpl.name : "復活薬"}が発動し踏みとどまった！`);
        return;
      }
    }

    pushLog("力尽きた…… 安置エリアへ帰還します");
    playerEnt.hp = Math.max(1, Math.round(playerEnt.maxHp * 0.5));
    st.player.hp = playerEnt.hp;
    STATE.saveGame();
    escapeToCamp();
  }

  function escapeToCamp() {
    const st = STATE.get();
    st.player.hp = Math.max(1, playerEnt.hp);
    st.player.mp = playerEnt.mp;
    STATE.saveGame();
    stop();
    if (typeof onEscapeCallback === "function") onEscapeCallback();
  }

  function renderCanvas() {
    if (!canvas || !ctx) return;
    const st = STATE.get();
    const zoom = st.settings.zoom || 1.0;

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
    camera.x = playerEnt.x - viewW / 2;
    camera.y = playerEnt.y - viewH / 2;

    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-camera.x, -camera.y);

    const biome = floorData.biome;
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        if (!floorData.explored[y][x]) continue;
        const px = x * TILE;
        const py = y * TILE;
        const t = floorData.tiles[y][x];
        if (t === 0) {
          ctx.fillStyle = "#10121b";
          ctx.fillRect(px, py, TILE, TILE);
          ctx.strokeStyle = "rgba(255,255,255,0.04)";
          ctx.strokeRect(px, py, TILE, TILE);
        } else {
          ctx.fillStyle = biome.floorColor;
          ctx.fillRect(px, py, TILE, TILE);
          ctx.strokeStyle = biome.gridColor;
          ctx.strokeRect(px, py, TILE, TILE);

          if (t === 2) {
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(px + TILE / 2, py + TILE / 2, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#111";
            ctx.font = "bold 10px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("▼", px + TILE / 2, py + TILE / 2 + 4);
          } else if (t === 3 && !floorData.fountainUsed) {
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.arc(px + TILE / 2, py + TILE / 2, 10, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    floorData.treasureChests.forEach(ch => {
      if (ch.opened) return;
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(ch.x - 9, ch.y - 7, 18, 14);
      ctx.strokeStyle = "#fef08a";
      ctx.strokeRect(ch.x - 9, ch.y - 7, 18, 14);
    });

    followerEnts.forEach(f => {
      ctx.fillStyle = f.star === 3 ? "#f59e0b" : (f.star === 2 ? "#60a5fa" : "#a7f3d0");
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(f.name.slice(0, 4), f.x, f.y - f.radius - 4);
    });

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(playerEnt.x, playerEnt.y, playerEnt.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(playerEnt.x, playerEnt.y);
    ctx.lineTo(playerEnt.x + Math.cos(playerEnt.facingAngle) * 20, playerEnt.y + Math.sin(playerEnt.facingAngle) * 20);
    ctx.strokeStyle = "#fde047";
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(st.player.name, playerEnt.x, playerEnt.y - playerEnt.radius - 5);

    floorData.enemies.forEach(en => {
      if (en.hp <= 0) return;
      ctx.fillStyle = en.isBoss ? "#ff3b5c" : (en.isMH ? "#fb7185" : "#ef4444");
      ctx.beginPath();
      ctx.arc(en.x, en.y, en.radius, 0, Math.PI * 2);
      ctx.fill();

      const ratio = Math.max(0, en.hp / en.maxHp);
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(en.x - 16, en.y - en.radius - 10, 32, 4);
      ctx.fillStyle = "#ff4d6d";
      ctx.fillRect(en.x - 16, en.y - en.radius - 10, 32 * ratio, 4);
    });

    floorData.projectiles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    floorData.particles.forEach(pt => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4);
    });

    floorData.floatingTexts.forEach(ft => {
      ctx.fillStyle = ft.color;
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
    });

    ctx.restore();
    ctx.restore();

    renderMinimap();
    updateHudDom();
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

    miniCtx.fillStyle = "#ff4d6d";
    floorData.enemies.forEach(en => {
      if (en.hp <= 0) return;
      miniCtx.fillRect((en.x / TILE) * cellW - 1, (en.y / TILE) * cellH - 1, 2.5, 2.5);
    });

    miniCtx.fillStyle = "#38bdf8";
    miniCtx.beginPath();
    miniCtx.arc((playerEnt.x / TILE) * cellW, (playerEnt.y / TILE) * cellH, 3, 0, Math.PI * 2);
    miniCtx.fill();
  }

  function updateHudDom() {
    const st = STATE.get();
    const job = STATE.getJob(st.player.jobId);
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
      floorEl.textContent = st.progress.cleared ? `ENDLESS B${floorData.floor}F` : `第${floorData.chapter}章 B${floorData.floor}F`;
    }
    const roomEl = document.getElementById("dng-room-type");
    if (roomEl) roomEl.textContent = roomMap[floorData.roomType] || "通常エリア";

    const ptHud = document.getElementById("dng-party-hud");
    if (ptHud) {
      const hpPct = Math.max(0, Math.min(100, (playerEnt.hp / Math.max(1, playerEnt.maxHp)) * 100));
      const mpPct = Math.max(0, Math.min(100, (playerEnt.mp / Math.max(1, playerEnt.maxMp)) * 100));
      let html = `
        <div class="pt-mini-card">
          <span>${escapeHtml(st.player.name)}</span>
          <div class="pt-mini-bars">
            <div class="gauge-track"><div class="gauge-fill hp" style="width:${hpPct}%"></div></div>
            <div class="gauge-track"><div class="gauge-fill mp" style="width:${mpPct}%"></div></div>
          </div>
          <span>${playerEnt.hp}</span>
        </div>`;
      followerEnts.forEach(f => {
        const fPct = Math.max(0, Math.min(100, (f.hp / Math.max(1, f.maxHp)) * 100));
        html += `
          <div class="pt-mini-card">
            <span>${escapeHtml(f.name)}</span>
            <div class="pt-mini-bars">
              <div class="gauge-track"><div class="gauge-fill hp" style="width:${fPct}%"></div></div>
            </div>
            <span>${f.hp}</span>
          </div>`;
      });
      ptHud.innerHTML = html;
    }

    const bossHud = document.getElementById("dng-boss-hud");
    if (bossHud) {
      if (floorData.boss && floorData.boss.hp > 0) {
        bossHud.classList.remove("hidden");
        document.getElementById("dng-boss-name").textContent = floorData.boss.name;
        const pct = Math.max(0, (floorData.boss.hp / floorData.boss.maxHp) * 100);
        document.getElementById("dng-boss-hp-bar").style.width = pct + "%";
      } else {
        bossHud.classList.add("hidden");
      }
    }

    const s1Btn = document.getElementById("btn-skill-1");
    const s2Btn = document.getElementById("btn-skill-2");
    if (s1Btn) {
      s1Btn.querySelector("span").textContent = (job.skills[0] || "技1").slice(0, 3);
      document.getElementById("cd-skill-1").textContent = playerEnt.skillCooldowns[0] > 0 ? playerEnt.skillCooldowns[0].toFixed(1) : "";
    }
    if (s2Btn) {
      s2Btn.querySelector("span").textContent = (job.skills[1] || "技2").slice(0, 3);
      document.getElementById("cd-skill-2").textContent = playerEnt.skillCooldowns[1] > 0 ? playerEnt.skillCooldowns[1].toFixed(1) : "";
    }

    const autoBtn = document.getElementById("btn-toggle-auto");
    if (autoBtn) {
      autoBtn.textContent = st.settings.autoBattle ? "AUTO: ON" : "AUTO: OFF";
      autoBtn.classList.toggle("active", Boolean(st.settings.autoBattle));
    }
    const spdBtn = document.getElementById("btn-cycle-speed");
    if (spdBtn) {
      const spdVal = CFG.dungeonView.speeds[st.settings.speedIndex % CFG.dungeonView.speeds.length] || 1;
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

    const st = STATE.get();
    const speedMult = CFG.dungeonView.speeds[st.settings.speedIndex % CFG.dungeonView.speeds.length] || 1;
    accTime += rawDt * speedMult;

    const fixedStep = 1 / 60;
    while (accTime >= fixedStep) {
      updateSimulation(fixedStep);
      accTime -= fixedStep;
    }

    renderCanvas();
    rafId = requestAnimationFrame(loop);
  }

  function bindControls() {
    canvas = document.getElementById("dungeon-canvas");
    ctx = canvas ? canvas.getContext("2d") : null;
    miniCanvas = document.getElementById("minimap-canvas");
    miniCtx = miniCanvas ? miniCanvas.getContext("2d") : null;

    window.addEventListener("keydown", e => { keys[e.code] = true; });
    window.addEventListener("keyup", e => { keys[e.code] = false; });

    if (canvas) {
      canvas.addEventListener("wheel", e => {
        if (!active) return;
        e.preventDefault();
        const st = STATE.get();
        const dir = e.deltaY < 0 ? 1 : -1;
        const nextZoom = Math.min(CFG.dungeonView.maxZoom, Math.max(CFG.dungeonView.minZoom, Number(((st.settings.zoom || 1) + dir * CFG.dungeonView.zoomStep).toFixed(2))));
        st.settings.zoom = nextZoom;
        updateHudDom();
      }, { passive: false });

      canvas.addEventListener("touchstart", e => {
        if (!active || e.touches.length !== 2) return;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchState.active = true;
        pinchState.startDist = Math.hypot(dx, dy);
        pinchState.startZoom = STATE.get().settings.zoom || 1.0;
      }, { passive: true });

      canvas.addEventListener("touchmove", e => {
        if (!active || !pinchState.active || e.touches.length !== 2) return;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (pinchState.startDist > 0) {
          const ratio = dist / pinchState.startDist;
          const nextZoom = Math.min(CFG.dungeonView.maxZoom, Math.max(CFG.dungeonView.minZoom, Number((pinchState.startZoom * ratio).toFixed(2))));
          STATE.get().settings.zoom = nextZoom;
          updateHudDom();
        }
      }, { passive: true });

      canvas.addEventListener("touchend", () => {
        pinchState.active = false;
      });
    }

    const stickZone = document.getElementById("virtual-stick-zone");
    const stickBase = document.getElementById("virtual-stick-base");
    const stickKnob = document.getElementById("virtual-stick-knob");

    if (stickZone && stickBase && stickKnob) {
      stickZone.addEventListener("pointerdown", e => {
        if (!active) return;
        stickZone.setPointerCapture(e.pointerId);
        const rect = stickZone.getBoundingClientRect();
        const ox = e.clientX - rect.left;
        const oy = e.clientY - rect.top;
        stickState = { pointerId: e.pointerId, originX: ox, originY: oy, dx: 0, dy: 0, active: true };
        stickBase.style.left = ox + "px";
        stickBase.style.top = oy + "px";
        stickKnob.style.left = "50%";
        stickKnob.style.top = "50%";
        stickBase.classList.remove("hidden");
      });

      stickZone.addEventListener("pointermove", e => {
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

      const releaseStick = e => {
        if (stickState.active && e.pointerId === stickState.pointerId) {
          stickState.active = false;
          stickState.pointerId = null;
          stickBase.classList.add("hidden");
        }
      };
      stickZone.addEventListener("pointerup", releaseStick);
      stickZone.addEventListener("pointercancel", releaseStick);
    }

    document.getElementById("btn-attack-main")?.addEventListener("click", () => performAttack(false, 0));
    document.getElementById("btn-skill-1")?.addEventListener("click", () => performAttack(true, 0));
    document.getElementById("btn-skill-2")?.addEventListener("click", () => performAttack(true, 1));

    document.getElementById("btn-toggle-auto")?.addEventListener("click", () => {
      const st = STATE.get();
      st.settings.autoBattle = !st.settings.autoBattle;
      updateHudDom();
    });

    document.getElementById("btn-cycle-speed")?.addEventListener("click", () => {
      const st = STATE.get();
      st.settings.speedIndex = (st.settings.speedIndex + 1) % CFG.dungeonView.speeds.length;
      updateHudDom();
    });

    document.getElementById("btn-zoom-reset")?.addEventListener("click", () => {
      const st = STATE.get();
      st.settings.zoom = CFG.dungeonView.defaultZoom;
      updateHudDom();
    });

    document.getElementById("btn-manual-save")?.addEventListener("click", () => {
      const st = STATE.get();
      st.player.hp = playerEnt.hp;
      st.player.mp = playerEnt.mp;
      if (STATE.saveGame()) {
        pushLog("セーブ完了！");
      }
    });

    document.getElementById("btn-escape-dungeon")?.addEventListener("click", () => {
      escapeToCamp();
    });
  }

  function start(options) {
    onEscapeCallback = options?.onEscape || null;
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
          if (x === ptx && y === pty) bg = "#38bdf8";
          else if (t === 2) bg = "#fbbf24";
          else if (t === 3 && !floorData.fountainUsed) bg = "#38bdf8";
          else if (t === 1) bg = "#334155";
          else bg = "#111827";
        }
        gridHtml += `<div style="aspect-ratio:1;background:${bg};"></div>`;
      }
    }
    gridHtml += `</div>`;
    return `
      <div style="font-size:11px;color:#9aa0b8;margin-bottom:6px;">
        青：現在地 / 黄：階段 / 灰：探索済み床
      </div>
      ${gridHtml}
    `;
  }

  window.ABYSS_DUNGEON = {
    start,
    stop,
    escapeToCamp,
    buildFullMapHtml,
    refreshParty: syncPartyEntities
  };
})();
