const ABYSS_DUNGEON = (() => {
  const COLS = 11;
  const ROWS = 8;
  const TILE_SIZE = 36;

  const floorTemplates = {
    1: [
      [1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,1,0,0,0,0,0,1],
      [1,0,1,0,1,0,1,1,1,0,1],
      [1,0,1,0,0,0,0,0,1,0,1],
      [1,0,1,1,1,1,0,0,0,0,1],
      [1,0,0,0,0,1,0,1,1,0,1],
      [1,0,1,1,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1]
    ],
    2: [
      [1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,1,0,0,0,1],
      [1,0,1,1,1,0,1,0,1,0,1],
      [1,0,0,0,1,0,0,0,1,0,1],
      [1,1,1,0,1,1,1,0,1,0,1],
      [1,0,0,0,0,0,0,0,0,0,1],
      [1,0,1,1,0,1,1,1,1,0,1],
      [1,1,1,1,1,1,1,1,1,1,1]
    ],
    3: [
      [1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,1,0,0,0,0,1,0,1],
      [1,0,0,1,0,1,1,0,1,0,1],
      [1,0,0,0,0,1,0,0,0,0,1],
      [1,0,1,1,1,1,0,1,1,0,1],
      [1,0,0,0,0,0,0,0,1,0,1],
      [1,0,1,0,0,1,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1]
    ]
  };

  let playerPos = { x: 1, y: 1 };
  let recentPositions = [{ x: 1, y: 1 }];
  let loopTimer = null;
  let logs = ["深淵ダンジョンへようこそ。"];

  function addLog(msg) {
    logs.unshift(`[第${ABYSS_STATE.get().dungeon.floor}層] ${msg}`);
    if (logs.length > 40) logs.pop();
    renderLog();
  }

  function renderLog() {
    const logEl = document.getElementById("dungeon-log");
    if (!logEl) return;
    logEl.innerHTML = logs.map((l) => `<div>${l}</div>`).join("");
  }

  function getGrid() {
    const st = ABYSS_STATE.get();
    const f = ((st.dungeon.floor - 1) % 3) + 1;
    return floorTemplates[f];
  }

  function canWalk(x, y) {
    const grid = getGrid();
    if (y < 0 || y >= ROWS || x < 0 || x >= COLS) return false;
    return grid[y][x] === 0;
  }

  function stepMove(dx, dy) {
    const nx = playerPos.x + dx;
    const ny = playerPos.y + dy;
    if (!canWalk(nx, ny)) return false;

    playerPos = { x: nx, y: ny };
    recentPositions.push({ x: nx, y: ny });
    if (recentPositions.length > 10) {
      recentPositions.shift();
    }
    onStepTile();
    drawCanvas();
    return true;
  }

  // オート移動時の壁はまり・袋小路・ループはまり防止
  function autoStep() {
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: -1 }
    ];

    const walkable = dirs
      .map((d) => ({
        dx: d.dx,
        dy: d.dy,
        nx: playerPos.x + d.dx,
        ny: playerPos.y + d.dy
      }))
      .filter((c) => canWalk(c.nx, c.ny));

    if (walkable.length === 0) return;

    // 直近10歩で踏んだ回数が少ないマスを優先（壁や袋小路での行き来を自動回避）
    const scored = walkable.map((c) => {
      let visitCount = 0;
      for (let i = 0; i < recentPositions.length; i++) {
        if (recentPositions[i].x === c.nx && recentPositions[i].y === c.ny) {
          visitCount += 1;
        }
      }
      const prev = recentPositions[recentPositions.length - 2];
      const isImmediateBack = prev && prev.x === c.nx && prev.y === c.ny;
      const penalty = visitCount * 10 + (isImmediateBack ? 3 : 0);
      return { ...c, score: penalty + Math.random() * 2.5 };
    });

    scored.sort((a, b) => a.score - b.score);
    stepMove(scored[0].dx, scored[0].dy);
  }

  function onStepTile() {
    const st = ABYSS_STATE.get();
    const roll = Math.random();
    if (roll < 0.28) {
      const gainedGold = 15 + st.dungeon.floor * 10;
      const gainedSoul = Math.random() < 0.4 ? 2 : 0;
      st.resources.gold += gainedGold;
      st.resources.soul += gainedSoul;
      addLog(`宝箱を発見！G+${gainedGold}${gainedSoul ? `、魂+${gainedSoul}` : ""}`);
      ABYSS_STATE.save();
      ABYSS_MAIN.renderTopStatus();
    } else if (roll < 0.56) {
      const gainedStone = st.dungeon.floor * 5;
      st.resources.stone += gainedStone;
      if (!st.discovered.monsters.includes("mon_wraith")) {
        st.discovered.monsters.push("mon_wraith");
      }
      addLog(`魔物を撃破！深淵石+${gainedStone}を獲得`);
      ABYSS_STATE.save();
      ABYSS_MAIN.renderTopStatus();
    }
  }

  function drawCanvas() {
    const canvas = document.getElementById("dungeon-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const grid = getGrid();

    canvas.width = COLS * TILE_SIZE;
    canvas.height = ROWS * TILE_SIZE;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        ctx.fillStyle = grid[y][x] === 1 ? "#242d44" : "#101624";
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE - 1, TILE_SIZE - 1);
      }
    }

    ctx.fillStyle = "#e5b54b";
    ctx.beginPath();
    ctx.arc(
      playerPos.x * TILE_SIZE + TILE_SIZE / 2,
      playerPos.y * TILE_SIZE + TILE_SIZE / 2,
      TILE_SIZE * 0.32,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  function toggleAuto() {
    const st = ABYSS_STATE.get();
    st.dungeon.autoMove = !st.dungeon.autoMove;
    ABYSS_STATE.save();
    syncLoop();
    renderDungeonUI();
  }

  function cycleSpeed() {
    const st = ABYSS_STATE.get();
    st.dungeon.speedMultiplier = st.dungeon.speedMultiplier === 1 ? 2 : st.dungeon.speedMultiplier === 2 ? 4 : 1;
    ABYSS_STATE.save();
    syncLoop();
    renderDungeonUI();
  }

  function advanceFloor() {
    const st = ABYSS_STATE.get();
    st.dungeon.floor += 1;
    if (!st.discovered.floors.includes(st.dungeon.floor)) {
      st.discovered.floors.push(st.dungeon.floor);
    }
    if (st.dungeon.floor === 2 && !st.discovered.biomes.includes("bio_mana_rift")) {
      st.discovered.biomes.push("bio_mana_rift");
    }
    if (st.dungeon.floor >= 3 && !st.discovered.biomes.includes("bio_abyss_core")) {
      st.discovered.biomes.push("bio_abyss_core");
    }
    if (st.dungeon.floor >= 2 && !st.discovered.bosses.includes("boss_sovereign")) {
      st.discovered.bosses.push("boss_sovereign");
    }
    playerPos = { x: 1, y: 1 };
    recentPositions = [{ x: 1, y: 1 }];
    addLog(`深淵 第${st.dungeon.floor}層へ進入しました。`);
    ABYSS_STATE.save();
    renderDungeonUI();
    drawCanvas();
  }

  function syncLoop() {
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
    const st = ABYSS_STATE.get();
    if (st.currentView === "dungeon" && st.dungeon.autoMove) {
      const intervalMs = Math.max(140, Math.round(520 / st.dungeon.speedMultiplier));
      loopTimer = setInterval(() => {
        autoStep();
      }, intervalMs);
    }
  }

  function renderDungeonUI() {
    const st = ABYSS_STATE.get();
    const floorLabel = document.getElementById("dungeon-floor-label");
    const autoBtn = document.getElementById("btn-dungeon-auto");
    const speedBtn = document.getElementById("btn-dungeon-speed");
    const statusLabel = document.getElementById("dungeon-status-label");

    if (floorLabel) floorLabel.textContent = `深淵 第${st.dungeon.floor}層`;
    if (autoBtn) autoBtn.textContent = `オート移動: ${st.dungeon.autoMove ? "ON" : "OFF"}`;
    if (speedBtn) speedBtn.textContent = `速度: ${st.dungeon.speedMultiplier}x`;
    if (statusLabel) statusLabel.textContent = st.dungeon.autoMove ? "オート探索中" : "手動探索待機中";

    renderLog();
    drawCanvas();
    syncLoop();
  }

  return {
    stepMove,
    toggleAuto,
    cycleSpeed,
    advanceFloor,
    syncLoop,
    renderDungeonUI
  };
})();
