(function () {
  const MAP = window.ABYSS_CONFIG.sampleMap;
  const MAX_STUCK = window.ABYSS_CONFIG.autoMoveMaxStuckTries || 4;
  let stepTimer = null;

  function isWalkable(x, y) {
    if (y < 0 || y >= MAP.length || x < 0 || x >= MAP[0].length) return false;
    return MAP[y][x] === 0;
  }

  function tryStepTo(nx, ny) {
    const st = window.ABYSS_STATE.get();
    if (!isWalkable(nx, ny)) return false;

    const prevKey = `${st.dungeon.x},${st.dungeon.y}`;
    st.dungeon.x = nx;
    st.dungeon.y = ny;

    const activeParty = window.ABYSS_STATE.getActivePartyMembers();
    const hero = activeParty[0];
    if (hero) {
      hero.mp = Math.max(0, hero.mp - 1);
      if (hero.mp === 0) hero.mp = hero.maxMp;
    }

    const nextKey = `${nx},${ny}`;
    if (nextKey === prevKey) {
      st.dungeon.stuckCount += 1;
    } else {
      st.dungeon.stuckCount = 0;
    }
    st.dungeon.lastPosKey = nextKey;

    if (nx === st.dungeon.targetX && ny === st.dungeon.targetY) {
      st.dungeon.targetX = 1;
      st.dungeon.targetY = 1;
      window.ABYSS_STATE.setLog("深淵の奥地点に到達！逆側へ巡回ルートを更新しました。");
    } else {
      window.ABYSS_STATE.setLog(`座標 (${nx}, ${ny}) へ移動しました。`);
    }

    window.ABYSS_STATE.save();
    renderDungeon();
    return true;
  }

  function stepAutoMove() {
    const st = window.ABYSS_STATE.get();
    if (st.screen !== "dungeon" || !st.dungeon.autoMove) return;

    const cx = st.dungeon.x;
    const cy = st.dungeon.y;
    const tx = st.dungeon.targetX;
    const ty = st.dungeon.targetY;

    const dx = tx - cx;
    const dy = ty - cy;

    const candidates = [];
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx !== 0) candidates.push([cx + Math.sign(dx), cy]);
      if (dy !== 0) candidates.push([cx, cy + Math.sign(dy)]);
      candidates.push([cx, cy + 1], [cx, cy - 1], [cx + 1, cy], [cx - 1, cy]);
    } else {
      if (dy !== 0) candidates.push([cx, cy + Math.sign(dy)]);
      if (dx !== 0) candidates.push([cx + Math.sign(dx), cy]);
      candidates.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }

    const filtered = candidates.filter(([nx, ny]) => isWalkable(nx, ny));
    const preferred = filtered.filter(([nx, ny]) => `${nx},${ny}` !== st.dungeon.lastPosKey);
    const chosenList = preferred.length > 0 ? preferred : filtered;

    if (chosenList.length > 0) {
      const [nx, ny] = chosenList[0];
      st.dungeon.stuckCount = 0;
      tryStepTo(nx, ny);
      return;
    }

    st.dungeon.stuckCount += 1;
    if (st.dungeon.stuckCount >= MAX_STUCK) {
      st.dungeon.autoMove = false;
      st.dungeon.stuckCount = 0;
      window.ABYSS_STATE.setLog("周囲が壁に囲まれているためオート移動を解除しました。");
      updateAutoButtonUI();
    } else {
      window.ABYSS_STATE.setLog(`壁を迂回中... (${st.dungeon.stuckCount}/${MAX_STUCK})`);
    }
    window.ABYSS_STATE.save();
    renderDungeon();
  }

  function restartLoop() {
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
    }
    const st = window.ABYSS_STATE.get();
    const mult = window.ABYSS_CONFIG.speeds[st.dungeon.speedIndex] || 1;
    const intervalMs = Math.max(90, Math.floor(650 / mult));

    stepTimer = setInterval(() => {
      const current = window.ABYSS_STATE.get();
      if (current.screen === "dungeon" && current.dungeon.autoMove) {
        stepAutoMove();
      }
    }, intervalMs);
  }

  function updateAutoButtonUI() {
    const st = window.ABYSS_STATE.get();
    const autoBtn = document.getElementById("btn-toggle-auto");
    if (autoBtn) {
      autoBtn.textContent = `オート: ${st.dungeon.autoMove ? "ON" : "OFF"}`;
      autoBtn.classList.toggle("active-mode", Boolean(st.dungeon.autoMove));
    }
    const speedBtn = document.getElementById("btn-cycle-speed");
    if (speedBtn) {
      const mult = window.ABYSS_CONFIG.speeds[st.dungeon.speedIndex] || 1;
      speedBtn.textContent = `速度: ${mult}x`;
    }
  }

  function renderVitals() {
    const strip = document.getElementById("party-vitals-strip");
    if (!strip) return;
    const activeParty = window.ABYSS_STATE.getActivePartyMembers();

    strip.innerHTML = activeParty
      .slice(0, 4)
      .map((m) => {
        const stats = window.ABYSS_STATE.computeMemberStats(m.id);
        const maxHp = Math.max(1, m.maxHp || stats.maxHp);
        const maxMp = Math.max(1, m.maxMp || stats.maxMp);
        const hp = Math.max(0, Math.min(maxHp, m.hp));
        const mp = Math.max(0, Math.min(maxMp, m.mp));
        const hpPct = Math.round((hp / maxHp) * 100);
        const mpPct = Math.round((mp / maxMp) * 100);

        return `
          <div class="vital-card">
            <div class="vital-card-header">
              <span>${m.name}</span>
              <span class="vital-role">${m.role} / ATK${stats.atk}</span>
            </div>
            <div class="bar-row">
              <span>HP</span>
              <div class="bar-track"><div class="bar-fill-hp" style="width:${hpPct}%"></div></div>
              <span>${hp}/${maxHp}</span>
            </div>
            <div class="bar-row">
              <span>MP</span>
              <div class="bar-track"><div class="bar-fill-mp" style="width:${mpPct}%"></div></div>
              <span>${mp}/${maxMp}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderCanvas() {
    const canvas = document.getElementById("dungeon-canvas");
    const mini = document.getElementById("minimap-canvas");
    if (!canvas || !mini) return;

    const ctx = canvas.getContext("2d");
    const mctx = mini.getContext("2d");
    const st = window.ABYSS_STATE.get();

    const rows = MAP.length;
    const cols = MAP[0].length;
    const tileW = canvas.width / cols;
    const tileH = canvas.height / rows;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * tileW;
        const py = y * tileH;
        if (MAP[y][x] === 1) {
          ctx.fillStyle = "#262138";
          ctx.fillRect(px, py, tileW, tileH);
          ctx.strokeStyle = "rgba(255,255,255,0.06)";
          ctx.strokeRect(px, py, tileW, tileH);
        } else {
          ctx.fillStyle = "#141120";
          ctx.fillRect(px, py, tileW, tileH);
          ctx.strokeStyle = "rgba(214,173,73,0.08)";
          ctx.strokeRect(px, py, tileW, tileH);
        }
      }
    }

    ctx.fillStyle = "rgba(214, 173, 73, 0.35)";
    ctx.beginPath();
    ctx.arc(
      (st.dungeon.targetX + 0.5) * tileW,
      (st.dungeon.targetY + 0.5) * tileH,
      Math.min(tileW, tileH) * 0.28,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = "#ffd66b";
    ctx.beginPath();
    ctx.arc(
      (st.dungeon.x + 0.5) * tileW,
      (st.dungeon.y + 0.5) * tileH,
      Math.min(tileW, tileH) * 0.34,
      0,
      Math.PI * 2
    );
    ctx.fill();

    const mw = mini.width / cols;
    const mh = mini.height / rows;
    mctx.clearRect(0, 0, mini.width, mini.height);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        mctx.fillStyle = MAP[y][x] === 1 ? "#3c3556" : "#151221";
        mctx.fillRect(x * mw, y * mh, mw, mh);
      }
    }
    mctx.fillStyle = "#ffd66b";
    mctx.fillRect(st.dungeon.x * mw, st.dungeon.y * mh, mw, mh);
  }

  function renderDungeon() {
    const st = window.ABYSS_STATE.get();
    const floorEl = document.getElementById("dungeon-floor-text");
    const biomeEl = document.getElementById("dungeon-biome-text");
    const logEl = document.getElementById("dungeon-log");
    const biomeObj = window.ABYSS_DATA.biomes[st.progress.biomeIndex] || window.ABYSS_DATA.biomes[0];

    if (floorEl) floorEl.textContent = `第${st.progress.chapter}章 B${st.progress.floor}F`;
    if (biomeEl) biomeEl.textContent = typeof biomeObj === "string" ? biomeObj : biomeObj.name;
    if (logEl) logEl.textContent = st.dungeon.log;

    updateAutoButtonUI();
    renderVitals();
    renderCanvas();
  }

  function bindDungeonEvents() {
    const autoBtn = document.getElementById("btn-toggle-auto");
    if (autoBtn) {
      autoBtn.addEventListener("click", () => {
        const st = window.ABYSS_STATE.get();
        st.dungeon.autoMove = !st.dungeon.autoMove;
        st.dungeon.stuckCount = 0;
        window.ABYSS_STATE.setLog(
          st.dungeon.autoMove
            ? "オート移動を開始しました（壁・ブロックは自動迂回します）。"
            : "オート移動を停止しました。"
        );
        window.ABYSS_STATE.save();
        updateAutoButtonUI();
        restartLoop();
      });
    }

    const speedBtn = document.getElementById("btn-cycle-speed");
    if (speedBtn) {
      speedBtn.addEventListener("click", () => {
        const st = window.ABYSS_STATE.get();
        const len = window.ABYSS_CONFIG.speeds.length;
        st.dungeon.speedIndex = (st.dungeon.speedIndex + 1) % len;
        window.ABYSS_STATE.save();
        updateAutoButtonUI();
        restartLoop();
      });
    }

    const moveBtn = document.getElementById("btn-dpad-move");
    if (moveBtn) {
      moveBtn.addEventListener("click", () => {
        const st = window.ABYSS_STATE.get();
        const dirs = [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1]
        ];
        const moved = dirs.some(([dx, dy]) => tryStepTo(st.dungeon.x + dx, st.dungeon.y + dy));
        if (!moved) {
          window.ABYSS_STATE.setLog("周囲が壁で塞がれています。");
        }
      });
    }

    const escapeBtn = document.getElementById("btn-escape-dungeon");
    if (escapeBtn) {
      escapeBtn.addEventListener("click", () => {
        const st = window.ABYSS_STATE.get();
        st.dungeon.autoMove = false;
        window.ABYSS_STATE.save();
        window.ABYSS_STATE.setScreen("camp");
      });
    }

    const homeBtn = document.getElementById("btn-return-home");
    if (homeBtn) {
      homeBtn.addEventListener("click", () => {
        const st = window.ABYSS_STATE.get();
        st.dungeon.autoMove = false;
        window.ABYSS_STATE.save();
        window.ABYSS_STATE.setScreen("home");
      });
    }
  }

  window.ABYSS_DUNGEON = {
    init() {
      bindDungeonEvents();
      restartLoop();
      renderDungeon();
    },
    render: renderDungeon
  };
})();
