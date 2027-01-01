/* =========================================================
   abyss -深淵のダンジョン- HUD・指令バナー・全体マップ・ログ・詳細モーダル (v3.0)
   ※共通スキル区分バッジ（パッシブ／通常スキル／特殊技／奥義）統一
   ※規模・形状・予兆表示 / 棺桶状態表示 / 特殊部屋指令バナー / 宝箱・敗北パネル
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;

  let chestAutoTimer = null;
  let stairWarnTimer = null;
  let defeatAutoTimer = null;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // =========================================================
  // 1. v3.0 共通スキル区分バッジ＆規模・形状ラベル（全画面統一）
  // =========================================================
  const SHAPE_LABELS = {
    single: "単体",
    line: "直線",
    cone: "扇状",
    circle: "円形",
    scatter: "散布",
    multihit: "連撃",
    chain: "連鎖",
    drain: "吸収"
  };

  const ELEM_LABELS = {
    fire: "火",
    ice: "氷",
    holy: "聖",
    dark: "闇",
    grass: "草",
    waste: "荒",
    lava: "溶",
    none: "無"
  };

  function resolveSkillCategory(sk) {
    if (!sk) return "normal";
    if (sk.category) return sk.category;
    const t = String(sk.type || "");
    if (t.includes("パッシブ")) return "passive";
    if (t.includes("奥義")) return "ultimate";
    if (t.includes("特殊")) return "special";
    return "normal";
  }

  function renderCategoryBadge(category) {
    const map = {
      passive: {
        label: "パッシブ",
        style:
          "background:rgba(14,165,233,0.22);color:#7dd3fc;border:1px solid rgba(56,189,248,0.6);"
      },
      normal: {
        label: "通常スキル",
        style:
          "background:rgba(100,116,139,0.25);color:#e2e8f0;border:1px solid rgba(148,163,184,0.55);"
      },
      special: {
        label: "特殊技",
        style:
          "background:rgba(139,92,246,0.26);color:#d8b4fe;border:1px solid rgba(167,139,250,0.65);"
      },
      ultimate: {
        label: "奥義",
        style:
          "background:linear-gradient(135deg,rgba(245,158,11,0.35),rgba(225,29,72,0.38));color:#fef08a;border:1px solid rgba(250,204,21,0.75);"
      }
    };
    const cfg = map[category] || map.normal;
    return `<span style="display:inline-block;font-size:8.5px;font-weight:800;padding:1px 5px;border-radius:4px;margin-right:4px;vertical-align:middle;${cfg.style}">${cfg.label}</span>`;
  }

  function renderSkillMetaTags(sk) {
    const parts = [];
    if (sk.elem && sk.elem !== "none") {
      parts.push(`属性:${ELEM_LABELS[sk.elem] || sk.elem}`);
    }
    if (sk.mp != null && resolveSkillCategory(sk) !== "passive") {
      parts.push(`MP:${sk.mp}`);
    }
    if (sk.ct != null) {
      parts.push(`CT:${sk.ct}s`);
    }
    if (sk.scale) {
      parts.push(`規模:${sk.scale}`);
    }
    if (sk.shape) {
      parts.push(`形状:${SHAPE_LABELS[sk.shape] || sk.shape}`);
    }
    if (sk.telegraph) {
      parts.push(`予兆:${sk.telegraph}s`);
    }
    if (!parts.length) return "";
    return `<small style="color:#cbd5e1;font-size:9px;">[${escapeHtml(parts.join(" / "))}]</small>`;
  }

  // =========================================================
  // 2. トースト・カットイン・宝箱・リスポーン確認・全滅パネル
  // =========================================================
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

  function showTransitionOverlay(subText, titleText, descText, themeClass) {
    const overlay = document.getElementById("dungeon-transition-overlay");
    if (!overlay) return;
    overlay.className =
      "dungeon-transition-overlay" + (themeClass ? " " + themeClass : "");
    const subEl = document.getElementById("transition-sub");
    const titleEl = document.getElementById("transition-title");
    const descEl = document.getElementById("transition-desc");
    if (subEl) subEl.textContent = subText;
    if (titleEl) titleEl.textContent = titleText;
    if (descEl) descEl.textContent = descText;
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
    const titleEl = document.getElementById("chest-popup-title");
    const descEl = document.getElementById("chest-popup-desc");
    const itemsEl = document.getElementById("chest-popup-items");
    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = desc;
    if (itemsEl) {
      itemsEl.innerHTML = (itemsList || [])
        .map((it) => `<div class="chest-reward-chip">${escapeHtml(it)}</div>`)
        .join("");
    }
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

  function openRespawnConfirmPanel(dngCtx) {
    if (!dngCtx.isActive()) return;
    dngCtx.setRespawnConfirmOpen(true);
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
          closeRespawnConfirmPanel(dngCtx);
        });
      document
        .getElementById("btn-respawn-confirm")
        ?.addEventListener("click", () => {
          closeRespawnConfirmPanel(dngCtx);
          dngCtx.escapeDungeon();
        });
    }
    panel.classList.remove("hidden");
  }

  function closeRespawnConfirmPanel(dngCtx) {
    if (dngCtx && typeof dngCtx.setRespawnConfirmOpen === "function") {
      dngCtx.setRespawnConfirmOpen(false);
    }
    document.getElementById("respawn-confirm-overlay")?.classList.add("hidden");
  }

  function openDefeatRespawnPanel(dngCtx) {
    if (!dngCtx.isActive() || dngCtx.isDefeatRespawnOpen()) return;
    dngCtx.setDefeatRespawnOpen(true);
    const st = STATE.get();
    const floorData = dngCtx.getFloorData();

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
          clearDefeatAutoTimer();
          dngCtx.respawnAtFloorStart();
        });
      document
        .getElementById("btn-defeat-return-home")
        ?.addEventListener("click", () => {
          clearDefeatAutoTimer();
          dngCtx.setDefeatRespawnOpen(false);
          document
            .getElementById("defeat-respawn-overlay")
            ?.classList.add("hidden");
          dngCtx.returnToCamp();
        });
    }

    const descEl = document.getElementById("defeat-respawn-desc");
    if (descEl) {
      descEl.textContent = `体勢を立て直し、現在探索中（B${floorData.floor}F）の初期地点へリスポーンします。`;
    }
    panel.classList.remove("hidden");

    clearDefeatAutoTimer();
    if (st.settings.autoBattle) {
      defeatAutoTimer = setTimeout(() => {
        dngCtx.respawnAtFloorStart();
      }, 2600);
    }
  }

  function clearDefeatAutoTimer() {
    if (defeatAutoTimer) {
      clearTimeout(defeatAutoTimer);
      defeatAutoTimer = null;
    }
  }

  // =========================================================
  // 3. HUD更新（階層・PTバー・棺桶表示・ボス＆選択モブ・指令バナー・技ボタン）
  // =========================================================
  function updateHudDom(dngCtx) {
    const st = STATE.get();
    const floorData = dngCtx.getFloorData();
    const playerEnt = dngCtx.getPlayer();
    const followerEnts = dngCtx.getFollowers();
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
    if (roomEl) {
      roomEl.textContent = roomMap[floorData.roomType] || "通常エリア";
    }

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
        dngCtx.setPtHudCollapsed(!dngCtx.isPtHudCollapsed());
        updateHudDom(dngCtx);
      });
      floorBanner.appendChild(tBtn);
    }
    const togglePtBtn = document.getElementById("btn-toggle-pt-hud");
    if (togglePtBtn) {
      togglePtBtn.textContent = dngCtx.isPtHudCollapsed() ? "＋" : "−";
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
        dngCtx.setPaused(true);
        const backdrop = document.getElementById("modal-backdrop");
        const titleEl = document.getElementById("modal-title");
        const bodyEl = document.getElementById("modal-body");
        const renderPtModal = (tabKey) => {
          if (!backdrop || !titleEl || !bodyEl) return;
          titleEl.textContent = "パーティー＆ボス詳細（一時停止中）";
          bodyEl.innerHTML = buildPartyDetailHtml(dngCtx, tabKey);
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
        const hpPct = Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100));
        const mpPct = Math.max(0, Math.min(100, (mp / Math.max(1, maxMp)) * 100));
        const isDead = hp <= 0;
        const coffinTag = isDead
          ? '<span style="background:#9f1239;color:#ffe4e6;font-size:7.5px;font-weight:800;padding:0 3px;border-radius:3px;margin-right:3px;">棺桶</span>'
          : "";
        return `
          <div style="background:rgba(10,12,22,0.84);border:1px solid ${isDead ? "rgba(255,77,109,0.65)" : "rgba(255,255,255,0.16)"};border-radius:6px;padding:2px 6px;backdrop-filter:blur(4px);opacity:${isDead ? "0.72" : "1"};">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:4px;font-size:9.5px;line-height:1.2;margin-bottom:2px;white-space:nowrap;overflow:hidden;">
              <span style="overflow:hidden;text-overflow:ellipsis;color:#f8fafc;">
                ${coffinTag}<strong>${escapeHtml(name)}</strong> <span style="color:#f4cf72;font-size:8.5px;">Lv.${lv}</span>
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
      if (!dngCtx.isPtHudCollapsed()) {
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

        // 召喚ユニット常駐中の極小ステータス行
        const activeSummons = (floorData.summons || []).filter(
          (u) => u.hp > 0 && u.life > 0
        );
        if (activeSummons.length > 0) {
          html += `
            <div style="background:rgba(12,24,42,0.84);border:1px solid rgba(56,189,248,0.45);border-radius:6px;padding:2px 6px;font-size:8.5px;color:#bae6fd;display:flex;justify-content:space-between;align-items:center;">
              <span>✦ 召喚展開中：<b>${activeSummons.length}体</b></span>
              <span>${escapeHtml(activeSummons[0].name.slice(0, 6))} ${Math.ceil(activeSummons[0].life)}s</span>
            </div>`;
        }
      }

      if (floorData.boss && floorData.boss.hp > 0) {
        const b = floorData.boss;
        const bHpPct = Math.max(0, Math.min(100, (b.hp / Math.max(1, b.maxHp)) * 100));
        html += `
          <div style="${dngCtx.isPtHudCollapsed() ? "" : "margin-top:4px;padding-top:4px;border-top:1px dashed rgba(255,77,109,0.5);"}">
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

      const selUid = dngCtx.getSelectedEnemyUid();
      const selEn = selUid
        ? floorData.enemies.find((e) => e.uid === selUid && e.hp > 0 && !e.isBoss)
        : null;
      if (selUid && !selEn) dngCtx.setSelectedEnemyUid(null);
      if (selEn) {
        const sTpl = selEn.isRareMob
          ? (DATA.rareMobs || []).find((m) => m.id === selEn.tplId)
          : DATA.mobs.find((m) => m.id === selEn.tplId);
        const sHpPct = Math.max(0, Math.min(100, (selEn.hp / Math.max(1, selEn.maxHp)) * 100));
        const weakTxt =
          sTpl && sTpl.weakElem && sTpl.weakElem !== "none"
            ? `弱:${ELEM_LABELS[sTpl.weakElem] || sTpl.weakElem}`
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
    if (bossHud) bossHud.classList.add("hidden");

    // 特殊部屋指令バナー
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
        const unopened = (floorData.treasureChests || []).filter((c) => !c.opened).length;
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

    // 技1〜4・奥義ボタン更新
    const COMBAT = window.ABYSS_DUNGEON_COMBAT;
    for (let i = 0; i < 4; i++) {
      const sBtn = document.getElementById(`btn-skill-${i + 1}`);
      const cdEl = document.getElementById(`cd-skill-${i + 1}`);
      const skDef =
        COMBAT && typeof COMBAT.resolvePlayerSkillDef === "function"
          ? COMBAT.resolvePlayerSkillDef(job, st.player.jobId, st.player.jobTier || 1, false, i)
          : { name: (job.skills && job.skills[i]) || `技${i + 1}` };
      if (sBtn) {
        const sp = sBtn.querySelector("span");
        if (sp) sp.textContent = String(skDef.name || `技${i + 1}`).slice(0, 3);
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
      const ready = (playerEnt.ultGauge || 0) >= 100 && (playerEnt.ultCooldown || 0) <= 0;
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
        CFG.dungeonView.speeds[st.settings.speedIndex % CFG.dungeonView.speeds.length] || 1;
      spdBtn.textContent = `${spdVal}x`;
    }
    const zoomBtn = document.getElementById("btn-zoom-reset");
    if (zoomBtn) {
      zoomBtn.textContent = `${(st.settings.zoom || 1).toFixed(1)}x`;
    }
  }

  // =========================================================
  // 4. 全体マップ・全ログ・パーティー＆ボス＆雑魚詳細（共通バッジ統一）
  // =========================================================
  function buildFullMapHtml(dngCtx) {
    const floorData = dngCtx.getFloorData();
    const playerEnt = dngCtx.getPlayer();
    const TILE = dngCtx.TILE;
    const MAP_W = dngCtx.MAP_W;
    const MAP_H = dngCtx.MAP_H;

    let gridHtml = `<div style="display:grid;grid-template-columns:repeat(${MAP_W},1fr);gap:1px;background:#1e2235;padding:4px;border-radius:8px;">`;
    const ptx = Math.floor(playerEnt.x / TILE);
    const pty = Math.floor(playerEnt.y / TILE);
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        let bg = "#07080d";
        if (floorData.explored[y][x]) {
          const t = floorData.tiles[y][x];
          const hasChest = floorData.treasureChests.some(
            (c) => !c.opened && Math.floor(c.x / TILE) === x && Math.floor(c.y / TILE) === y
          );
          if (x === ptx && y === pty) bg = "#38bdf8";
          else if (t === 2) bg = "#fbbf24";
          else if (hasChest) bg = "#f59e0b";
          else if (t === 3 && !floorData.fountainUsed) bg = "#22d3ee";
          else if (floorData.roomType === "monsterHouse" && t === 1) bg = "#7f1d1d";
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

  function buildFullLogHtml(dngCtx) {
    const floorData = dngCtx.getFloorData();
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

  function renderSkillRowCard(sk, unlocked, accentColor) {
    const cat = resolveSkillCategory(sk);
    const borderCol =
      !unlocked
        ? "#475569"
        : cat === "passive"
          ? "#38bdf8"
          : cat === "ultimate"
            ? "#f59e0b"
            : cat === "special"
              ? "#a78bfa"
              : accentColor || "#94a3b8";
    return `
      <div style="padding:4px 6px;border-radius:6px;background:rgba(255,255,255,${unlocked ? "0.05" : "0.02"});border-left:2.5px solid ${borderCol};opacity:${unlocked ? "1" : "0.58"};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10.5px;flex-wrap:wrap;">
          <span>${renderCategoryBadge(cat)}<strong style="color:${unlocked ? "#f8fafc" : "#94a3b8"};">${escapeHtml(sk.name)}</strong> ${renderSkillMetaTags(sk)}</span>
          <span style="font-size:9.5px;color:${unlocked ? "#4ade80" : "#94a3b8"};">${unlocked ? "習得済" : `Lv.${sk.lv || 1}`}</span>
        </div>
        ${sk.desc ? `<div style="font-size:9.5px;color:#cbd5e1;margin-top:2px;line-height:1.35;">${escapeHtml(sk.desc)}</div>` : ""}
      </div>`;
  }

  function buildPartyDetailHtml(dngCtx, activeTab = "stats") {
    const st = STATE.get();
    const floorData = dngCtx.getFloorData();
    const playerEnt = dngCtx.getPlayer();
    const followerEnts = dngCtx.getFollowers();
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
      // 主人公：パッシブ4種＋スキル8種（共通区分バッジ統一）
      const pPassivesHtml = Array.isArray(comp.job.passives)
        ? comp.job.passives
            .map((ps) => {
              const unlocked = p.level >= (ps.lv || 1);
              return renderSkillRowCard(
                { ...ps, category: "passive" },
                unlocked,
                "#38bdf8"
              );
            })
            .join("")
        : "";

      const pSkillsHtml = (comp.job.skillTree || [])
        .map((sk) => renderSkillRowCard(sk, p.level >= (sk.lv || 1), "#94a3b8"))
        .join("");

      let sHtml = `
        ${tabBarHtml}
        <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;border-color:rgba(56,189,248,0.5);">
          <strong style="font-size:12.5px;color:#fff;">${escapeHtml(p.name)}（${escapeHtml(comp.jobDisplayName || comp.job.name)}）</strong>
          ${pPassivesHtml ? `<div style="font-size:10px;color:#7dd3fc;font-weight:700;">▼ パッシブ（4種）</div>${pPassivesHtml}` : ""}
          <div style="font-size:10px;color:#c4b5fd;font-weight:700;">▼ スキル・特殊技・奥義</div>
          ${pSkillsHtml || '<div style="font-size:10px;color:#94a3b8;">なし</div>'}
        </div>`;

      // 同行英霊：パッシブ1〜4種＋スキル8種（共通区分バッジ統一）
      followerEnts.forEach((f) => {
        const sv = STATE.getSpiritComputedStats(f.id);
        const sp = sv.spirit;
        const spPassivesHtml = Array.isArray(sp.passives) && sp.passives.length
          ? sp.passives
              .map((ps) =>
                renderSkillRowCard(
                  { ...ps, category: "passive" },
                  f.lv >= (ps.lv || 1),
                  "#38bdf8"
                )
              )
              .join("")
          : `<div style="font-size:10px;color:#a5b4fc;background:rgba(8,10,18,0.5);padding:5px 7px;border-radius:6px;">${renderCategoryBadge("passive")}${escapeHtml(sp.trait || "なし")}</div>`;

        const spSkillsHtml = (sp.skills || [])
          .map((sk) => renderSkillRowCard(sk, f.lv >= (sk.lv || 1), "#e4be6a"))
          .join("");

        sHtml += `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;">
            <strong style="font-size:12px;color:#fff;">${escapeHtml(f.name)}（★${f.star} / ${escapeHtml(f.jobName)}）${f.hp <= 0 ? ' <span style="color:#fda4af;font-size:10px;">[棺桶]</span>' : ""}</strong>
            ${spPassivesHtml}
            ${spSkillsHtml || '<div style="font-size:10px;color:#94a3b8;">なし</div>'}
          </div>`;
      });

      // ボス詳細（発狂パッシブ＋通常攻撃＋スキル4種・予兆形状表示）
      if (floorData.boss && floorData.boss.hp > 0) {
        const b = floorData.boss;
        const bTpl = DATA.bosses.find((x) => x.id === b.tplId);
        const bSkillsHtml =
          bTpl && Array.isArray(bTpl.skills)
            ? bTpl.skills
                .map((sk) => {
                  const cat = resolveSkillCategory(sk);
                  return `<div style="padding:4px 6px;border-radius:6px;background:rgba(12,4,8,0.55);border-left:2.5px solid #ff4d6d;font-size:10px;color:#ffe4e6;">${renderCategoryBadge(cat)}<strong>${escapeHtml(sk.name)}</strong> ${renderSkillMetaTags(sk)}<div style="color:#fecdd3;margin-top:1px;">${escapeHtml(sk.desc || "")}</div></div>`;
                })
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
                <div style="font-size:9.5px;color:#fde68a;margin-top:2px;">属性：${ELEM_LABELS[bTpl?.elem] || "無"} ／ 弱点：${ELEM_LABELS[bTpl?.weakElem] || "無"}(×1.25)</div>
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:2px 8px;font-size:10px;background:rgba(12,4,8,0.6);padding:4px 6px;border-radius:6px;margin-top:4px;color:#ffe4e6;">
                  <span>HP <b>${Math.ceil(b.hp)}/${b.maxHp}</b></span>
                  <span>速 <b>${(b.spd || 0.95).toFixed(2)}</b></span>
                  <span>攻 <b>${b.atk}</b></span>
                  <span>防 <b>${b.def}</b></span>
                </div>
              </div>
            </div>
            <div style="font-size:10px;color:#fde047;background:rgba(12,4,8,0.55);padding:5px 7px;border-radius:6px;line-height:1.4;">
              ${renderCategoryBadge("passive")}<strong>${escapeHtml(bTpl?.enrage?.name || "発狂")}：</strong>${escapeHtml(bTpl?.enrage?.desc || "HP50%以下で発狂（ATK×1.2・SPD×1.15）")} ／ ${escapeHtml(bTpl?.resist || "凍結0.8s・気絶0.5sの短縮耐性あり")}
            </div>
            ${bSkillsHtml ? `<div style="display:flex;flex-direction:column;gap:4px;"><div style="font-size:10px;color:#fda4af;font-weight:700;">▼ 固有技・赤予兆</div>${bSkillsHtml}</div>` : ""}
            ${bTpl && bTpl.desc ? `<div style="font-size:10.5px;color:#fecdd3;line-height:1.45;"><strong>▼ 特徴・解説：</strong>${escapeHtml(bTpl.desc)}</div>` : ""}
            ${bTpl && bTpl.lore ? `<div style="font-size:10px;color:#cbd5e1;line-height:1.4;">${escapeHtml(bTpl.lore)}</div>` : ""}
          </div>`;
      }

      // 選択中の雑魚／レアモブ詳細（共通区分バッジ統一）
      const selUid = dngCtx.getSelectedEnemyUid();
      const selEn = selUid
        ? floorData.enemies.find((e) => e.uid === selUid && e.hp > 0 && !e.isBoss)
        : null;
      if (selEn) {
        const eTpl = selEn.isRareMob
          ? (DATA.rareMobs || []).find((m) => m.id === selEn.tplId)
          : DATA.mobs.find((m) => m.id === selEn.tplId);
        const eSkillsHtml =
          eTpl && Array.isArray(eTpl.skills)
            ? eTpl.skills
                .map((sk) => {
                  const cat = resolveSkillCategory(sk);
                  return `<div style="padding:4px 6px;border-radius:6px;background:rgba(8,10,18,0.55);border-left:2.5px solid ${selEn.isRareMob ? "#38bdf8" : "#facc15"};font-size:10px;color:#f8fafc;">${renderCategoryBadge(cat)}<strong>${escapeHtml(sk.name)}</strong> ${renderSkillMetaTags(sk)}<div style="color:#cbd5e1;margin-top:1px;">${escapeHtml(sk.desc || "")}</div></div>`;
                })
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
                <div style="font-size:9.5px;color:#fde68a;margin-top:2px;">属性：${ELEM_LABELS[eTpl?.elem] || "無"} ／ 弱点：${ELEM_LABELS[eTpl?.weakElem] || "無"}${eTpl?.weakElem && eTpl.weakElem !== "none" ? "(×1.25)" : ""}</div>
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:2px 8px;font-size:10px;background:rgba(8,10,18,0.6);padding:4px 6px;border-radius:6px;margin-top:4px;color:#e2e8f0;">
                  <span>HP <b>${Math.ceil(selEn.hp)}/${selEn.maxHp}</b></span>
                  <span>速 <b>${(selEn.spd || 1).toFixed(2)}</b></span>
                  <span>攻 <b>${selEn.atk}</b></span>
                  <span>防 <b>${selEn.def}</b></span>
                </div>
              </div>
            </div>
            ${eTpl && eTpl.passive ? `<div style="font-size:10px;color:#fde68a;background:rgba(8,10,18,0.55);padding:5px 7px;border-radius:6px;">${renderCategoryBadge("passive")}${escapeHtml(eTpl.passive)}</div>` : ""}
            ${eSkillsHtml ? `<div style="display:flex;flex-direction:column;gap:4px;"><div style="font-size:10px;color:#fde68a;font-weight:700;">▼ 固有技</div>${eSkillsHtml}</div>` : ""}
            ${eTpl && eTpl.desc ? `<div style="font-size:10px;color:#cbd5e1;line-height:1.45;">${escapeHtml(eTpl.desc)}</div>` : ""}
          </div>`;
      }
      return sHtml;
    }

    // ステータス・装備タブ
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
              ${playerEnt.hp <= 0 ? '<span style="background:#9f1239;color:#ffe4e6;font-size:9px;padding:1px 5px;border-radius:4px;">棺桶</span>' : ""}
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
              <span>状態 <b>${f.hp > 0 ? "生存" : "棺桶"}</b></span>
            </div>
          </div>
        </div>`;
    });

    return html;
  }

  window.ABYSS_DUNGEON_UI = {
    escapeHtml,
    renderCategoryBadge,
    renderSkillMetaTags,
    showStairWarnToast,
    showTransitionOverlay,
    showRareDropCelebration,
    openChestPopup,
    closeChestPopup,
    openRespawnConfirmPanel,
    closeRespawnConfirmPanel,
    openDefeatRespawnPanel,
    clearDefeatAutoTimer,
    updateHudDom,
    buildFullMapHtml,
    buildFullLogHtml,
    buildPartyDetailHtml
  };
})();
