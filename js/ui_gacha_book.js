/* =========================================================
   abyss -深淵のダンジョン- ガチャ・図鑑・実績・回想・設定・引継ぎUI (v3.0)
   ※main.js 分割（4/5）：英霊の義（ガチャ＆6画面演出＆結果詳細）/ 深淵図鑑 / 実績 / 回想 / 設定・スロット管理 / 引継ぎ / 規約・お知らせ / Admin接続
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  const FORGE_GACHA = window.ABYSS_FORGE_GACHA;
  const SOUND = window.ABYSS_SOUND;

  let adminTapCount = 0;
  let activeBestiaryTab = "mobs";

  function core() {
    return window.ABYSS_UI_CORE;
  }
  function party() {
    return window.ABYSS_UI_PARTY;
  }
  function dungeon() {
    return window.ABYSS_DUNGEON;
  }
  function screenHooks() {
    return {
      onRenderTop: () => party()?.renderTopScreen()
    };
  }

  // =========================================================
  // 1. 回想・実績
  // =========================================================
  function isReminiscenceUnlocked(itemKey) {
    const st = STATE.get();
    const rem = st.progress.reminiscenceCleared || {};
    if (itemKey === "opening") return true;
    if (itemKey === "prologue") return Boolean(rem.prologue || st.created);
    if (itemKey.startsWith("ch_")) {
      const ch = parseInt(itemKey.replace("ch_", ""), 10);
      return Boolean(
        (rem.chapters && rem.chapters[ch]) ||
          (st.progress.clearedChapters || []).includes(ch)
      );
    }
    if (itemKey === "ending") return Boolean(rem.ending || st.progress.cleared);
    if (itemKey === "endroll")
      return Boolean(rem.endroll || st.progress.cleared);
    return false;
  }

  function triggerReminiscencePlayback(itemKey) {
    const C = core();
    if (!isReminiscenceUnlocked(itemKey)) {
      if (SOUND) SOUND.playSe("click");
      C.showAbyssNotice(
        "未クリアの回想です。\n本編のストーリーを進めると解放されます。",
        "未解放の回想",
        true
      );
      return;
    }

    const hooks = screenHooks();
    const returnToSettings = () => {
      C.showScreen("screen-top", hooks);
      openSettingsModal();
    };
    C.closeModal(true);
    if (itemKey === "opening") {
      C.playOpeningMovie(returnToSettings);
      return;
    }
    if (itemKey === "prologue") {
      C.playStorySequence(
        "回想：プロローグ",
        DATA.prologueStory,
        returnToSettings,
        true,
        hooks
      );
    } else if (itemKey.startsWith("ch_")) {
      const ch = parseInt(itemKey.replace("ch_", ""), 10);
      const lines = DATA.chapterClearStories[ch] || [];
      C.playStorySequence(
        `回想：第${ch}章クリア後`,
        lines,
        returnToSettings,
        true,
        hooks
      );
    } else if (itemKey === "ending") {
      C.playStorySequence(
        "回想：第10章エンディング",
        DATA.endingStory,
        returnToSettings,
        true,
        hooks
      );
    } else if (itemKey === "endroll") {
      C.startEndrollSequence(returnToSettings, hooks);
    }
  }

  function openAchievementsModal() {
    const C = core();
    const P = party();
    const { escapeHtml, openModal, showAbyssNotice } = C;
    const st = STATE.get();
    const list = DATA.achievements || [];
    const totalSpirits = Object.values(st.spiritsOwned || {}).reduce(
      (acc, e) => acc + (e.count || 1),
      0
    );
    const maxEnhance = Math.max(
      0,
      ...(st.equips || []).map((eq) => eq.enhance || 0)
    );
    const maxFloor = Math.max(
      Number(st.progress.maxFloor) || 1,
      Number(st.progress.floor) || 1
    );
    const boss1Kills = Number(
      (st.bestiaryKills && st.bestiaryKills.boss_01) || 0
    );

    const isDone = (id) => {
      if (id === "ach_floor_10") return maxFloor >= 10;
      if (id === "ach_boss_1") return boss1Kills >= 1;
      if (id === "ach_forge_6") return maxEnhance >= 6;
      if (id === "ach_gacha_30") return totalSpirits >= 30;
      return false;
    };

    const html = list
      .map((a) => {
        const rec = (st.achievements && st.achievements[a.id]) || {};
        const done = isDone(a.id);
        const claimed = Boolean(rec.claimed);
        const rewText = Object.entries(a.reward || {})
          .map(([k, v]) => `${k}+${v}`)
          .join(" / ");
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <strong>${escapeHtml(a.name)}</strong>
            <div style="font-size:10px;color:#cbd5e1;">${escapeHtml(a.desc)}</div>
            <div style="font-size:10px;color:#f4cf72;">報酬：${escapeHtml(rewText)}</div>
          </div>
          <button type="button" class="${done && !claimed ? "btn-primary-sm" : "btn-ghost-sm"}" data-claim-ach="${a.id}" ${done && !claimed ? "" : "disabled"}>
            ${claimed ? "受取済" : done ? "受取" : "未達成"}
          </button>
        </div>`;
      })
      .join("");

    openModal("実績・ミッション", html || "<p>実績はありません。</p>", {
      onBack: () => openSettingsModal()
    });

    document.querySelectorAll("[data-claim-ach]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.claimAch;
        const tpl = list.find((x) => x.id === id);
        if (!tpl) return;
        if (!st.achievements) st.achievements = {};
        if (st.achievements[id] && st.achievements[id].claimed) return;
        Object.entries(tpl.reward || {}).forEach(([k, v]) => {
          if (k === "abyssShards")
            st.currencies.abyssShards = (st.currencies.abyssShards || 0) + v;
          else if (k === "stones")
            st.currencies.stones = (st.currencies.stones || 0) + v;
          else if (k === "souls")
            st.currencies.souls = (st.currencies.souls || 0) + v;
          else if (k === "gold")
            st.currencies.gold = (st.currencies.gold || 0) + v;
        });
        st.achievements[id] = { claimed: true };
        STATE.saveGame();
        P.renderTopScreen();
        if (SOUND) SOUND.playSe("rare");
        showAbyssNotice(
          `実績「${tpl.name}」の報酬を受け取りました！`,
          "実績達成"
        );
        openAchievementsModal();
      });
    });
  }

  function openReminiscenceModal() {
    const { escapeHtml, openModal } = core();
    const entries = [
      { key: "opening", label: "オープニングムービー" },
      { key: "prologue", label: "プロローグ" },
      { key: "ch_1", label: "第1章クリア後" },
      { key: "ch_2", label: "第2章クリア後" },
      { key: "ch_3", label: "第3章クリア後" },
      { key: "ch_4", label: "第4章クリア後" },
      { key: "ch_5", label: "第5章クリア後" },
      { key: "ch_6", label: "第6章クリア後" },
      { key: "ch_7", label: "第7章クリア後" },
      { key: "ch_8", label: "第8章クリア後" },
      { key: "ch_9", label: "第9章クリア後" },
      { key: "ending", label: "第10章エンディング" },
      { key: "endroll", label: "エンドロール" }
    ];

    const listHtml = entries
      .map((item) => {
        const unlocked = isReminiscenceUnlocked(item.key);
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <strong>${escapeHtml(item.label)}</strong>
            <div style="font-size:10px;color:${unlocked ? "#4ade80" : "#94a3b8"};margin-top:2px;">
              ${unlocked ? "解放済み" : "未クリア"}
            </div>
          </div>
          <button
            type="button"
            class="${unlocked ? "btn-primary-sm" : "btn-ghost-sm"}"
            data-reminiscence-key="${item.key}"
            ${unlocked ? "" : 'disabled aria-disabled="true"'}
          >
            ${unlocked ? "再生" : "未クリア"}
          </button>
        </div>
      `;
      })
      .join("");

    openModal(
      "回想",
      `
      <div style="font-size:11px;color:#cbd5e1;margin-bottom:4px;">
        クリア済みのストーリー・エンディング・エンドロールを振り返り再生できます。
      </div>
      ${listHtml}
    `,
      { onBack: () => openSettingsModal() }
    );

    document.querySelectorAll("[data-reminiscence-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        triggerReminiscencePlayback(btn.dataset.reminiscenceKey);
      });
    });
  }

  // =========================================================
  // 2. 設定・スロット・お知らせ・規約・引継ぎ・Admin
  // =========================================================
  async function openSettingsModal() {
    const C = core();
    const P = party();
    const DNG = dungeon();
    const {
      escapeHtml,
      openModal,
      closeModal,
      showScreen,
      updateTitleButtons,
      showAbyssNotice,
      showAbyssConfirm
    } = C;
    const st = STATE.get();
    adminTapCount = 0;
    const set = st.settings || {};
    const soundOn = set.soundEnabled !== false;
    const bgmPct = Math.round((set.bgmVolume ?? 0.7) * 100);
    const sePct = Math.round((set.seVolume ?? 0.8) * 100);
    const envPct = Math.round((set.envVolume ?? 0.5) * 100);
    const healPct = set.autoHealThreshold ?? 50;
    const curSlot = STATE.getCurrentSlotId ? STATE.getCurrentSlotId() : 1;

    const slots = STATE.getSlotSummaries ? await STATE.getSlotSummaries() : [];
    const backup = STATE.getCurrentBackupInfo
      ? await STATE.getCurrentBackupInfo()
      : null;

    const slotsHtml = slots
      .map((s) => {
        const isCur = s.slotId === curSlot;
        const info = s.exists
          ? `${escapeHtml(s.name)} Lv.${s.level} (第${s.chapter}章 B${s.floor}F)`
          : "空きスロット";
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,${isCur ? "0.1" : "0.03"});border:1px solid ${isCur ? "#e4be6a" : "rgba(255,255,255,0.1)"};">
            <div style="font-size:11px;">
              <strong style="color:${isCur ? "#f4cf72" : "#e2e8f0"};">スロット${s.slotId}${isCur ? "（使用中）" : ""}</strong>
              <div style="font-size:10px;color:#94a3b8;">${info}</div>
            </div>
            <button type="button" class="${isCur ? "btn-ghost-sm" : "btn-primary-sm"}" data-switch-slot="${s.slotId}" ${isCur ? "disabled" : ""}>
              ${isCur ? "選択中" : "切替"}
            </button>
          </div>`;
      })
      .join("");

    const backupLabel =
      backup && backup.backed_up_at
        ? `退避日時: ${new Date(backup.backed_up_at).toLocaleString("ja-JP")}`
        : "まだ1つ前のバックアップはありません";

    openModal(
      "設定・管理",
      `
      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ セーブスロット管理（3スロット）</div>
        ${slotsHtml}
        <button type="button" id="set-btn-save" class="btn-secondary-abyss">現在のスロット${curSlot}へ手動セーブ</button>
        <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:8px;">
          <div style="font-size:10px;color:#94a3b8;margin-bottom:4px;">${escapeHtml(backupLabel)}</div>
          <button type="button" id="set-btn-rollback" class="btn-ghost-abyss" style="width:100%;" ${backup ? "" : "disabled"}>1つ前のセーブへ緊急巻き戻し</button>
        </div>
        <button type="button" id="set-btn-transfer" class="btn-ghost-abyss">連携・引継ぎ</button>
        <button type="button" id="set-btn-title" class="btn-ghost-abyss">タイトルに戻る</button>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ サウンド設定</div>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>サウンド全体 ON/OFF</span>
          <input type="checkbox" id="set-chk-sound" ${soundOn ? "checked" : ""} />
        </label>
        <label style="font-size:11px;">BGM音量：<b id="val-bgm-vol">${bgmPct}%</b>
          <input type="range" id="set-rng-bgm" min="0" max="100" value="${bgmPct}" style="width:100%;" />
        </label>
        <label style="font-size:11px;">SE音量：<b id="val-se-vol">${sePct}%</b>
          <input type="range" id="set-rng-se" min="0" max="100" value="${sePct}" style="width:100%;" />
        </label>
        <label style="font-size:11px;">環境音音量：<b id="val-env-vol">${envPct}%</b>
          <input type="range" id="set-rng-env" min="0" max="100" value="${envPct}" style="width:100%;" />
        </label>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ 演出・オート設定</div>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>グラフィック品質</span>
          <select id="set-sel-quality" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="standard" ${set.quality !== "light" ? "selected" : ""}>標準（高演出）</option>
            <option value="light" ${set.quality === "light" ? "selected" : ""}>軽量・省電力</option>
          </select>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>ダメージ数値表示</span>
          <input type="checkbox" id="set-chk-dmg" ${set.showDamage !== false ? "checked" : ""} />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>画面揺れ演出</span>
          <input type="checkbox" id="set-chk-shake" ${set.screenShake !== false ? "checked" : ""} />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>オート戦闘デフォルト</span>
          <input type="checkbox" id="set-chk-auto" ${set.autoBattle ? "checked" : ""} />
        </label>
        <label style="font-size:11px;">オートHP回復しきい値：<b id="val-heal-th">${healPct}%</b>
          <input type="range" id="set-rng-heal" min="20" max="80" step="5" value="${healPct}" style="width:100%;" />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span>ドロップ自動分解</span>
          <select id="set-sel-autodecomp" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="none" ${(set.autoDecomposeRarity || "none") === "none" ? "selected" : ""}>しない</option>
            <option value="common" ${set.autoDecomposeRarity === "common" ? "selected" : ""}>コモン以下</option>
            <option value="uncommon" ${set.autoDecomposeRarity === "uncommon" ? "selected" : ""}>アンコモン以下</option>
            <option value="rare" ${set.autoDecomposeRarity === "rare" ? "selected" : ""}>レア以下</option>
            <option value="epic" ${set.autoDecomposeRarity === "epic" ? "selected" : ""}>エピック以下</option>
            <option value="legendary" ${set.autoDecomposeRarity === "legendary" ? "selected" : ""}>レジェンダリー以下</option>
          </select>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span>ボス部屋 自動マイセット切替</span>
          <select id="set-sel-autoboss-set" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="-1" ${set.autoBossSkillSetIndex === -1 ? "selected" : ""}>無効（切替しない）</option>
            <option value="0" ${set.autoBossSkillSetIndex === 0 ? "selected" : ""}>S1（セット1）</option>
            <option value="1" ${(set.autoBossSkillSetIndex ?? 1) === 1 ? "selected" : ""}>S2（セット2）</option>
            <option value="2" ${set.autoBossSkillSetIndex === 2 ? "selected" : ""}>S3（セット3）</option>
          </select>
        </label>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ ストーリー・その他</div>
        <button type="button" id="set-btn-reminiscence" class="btn-primary-abyss">ストーリー回想</button>
        <button type="button" id="set-btn-achievements" class="btn-secondary-abyss">実績・ミッション</button>
        <button type="button" id="set-btn-news" class="btn-ghost-abyss">お知らせ</button>
        <button type="button" id="set-btn-terms" class="btn-ghost-abyss">利用規約・免責事項</button>
        <button type="button" id="set-btn-reset" class="btn-danger-abyss">現在のスロットを初期化してプロローグからやり直す</button>
      </div>
      <div id="set-version-tap" class="card-dark" style="text-align:center;cursor:pointer;">
        <div style="font-size:12px;color:#e4be6a;font-weight:700;">${escapeHtml(CFG.appName)} (${escapeHtml(CFG.version)})</div>
        <div style="font-size:10px;color:#94a3b8;margin-top:2px;">${escapeHtml(CFG.studio)}</div>
      </div>
    `
    );

    document.querySelectorAll("[data-switch-slot]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = Number(btn.dataset.switchSlot);
        if (SOUND) SOUND.playSe("click");
        await STATE.switchSlot(targetId);
        P.renderTopScreen();
        updateTitleButtons();
        openSettingsModal();
      });
    });

    document.getElementById("set-btn-save")?.addEventListener("click", () => {
      STATE.saveGame();
      if (SOUND) SOUND.playSe("click");
      showAbyssNotice(`スロット${curSlot}へセーブしました。`, "セーブ完了");
      openSettingsModal();
    });

    document
      .getElementById("set-btn-rollback")
      ?.addEventListener("click", () => {
        showAbyssConfirm(
          `スロット${curSlot}を1つ前のセーブデータへ巻き戻しますか？`,
          "緊急巻き戻しの確認",
          async () => {
            const res = await STATE.rollbackCurrentSlot();
            showAbyssNotice(
              res.msg,
              res.ok ? "巻き戻し完了" : "エラー",
              !res.ok
            );
            if (res.ok) {
              P.renderTopScreen();
              openSettingsModal();
            }
          },
          true
        );
      });

    document.getElementById("set-btn-title")?.addEventListener("click", () => {
      STATE.saveGame();
      DNG?.stop();
      closeModal(true);
      showScreen("screen-title", screenHooks());
    });

    document
      .getElementById("set-btn-transfer")
      ?.addEventListener("click", () => openTransferModal());

    document
      .getElementById("set-chk-sound")
      ?.addEventListener("change", (e) => {
        st.settings.soundEnabled = e.target.checked;
        if (SOUND) SOUND.setEnabled(e.target.checked);
        STATE.saveGame();
      });

    const bindRange = (id, labelId, key, isPercentFloat) => {
      document.getElementById(id)?.addEventListener("input", (e) => {
        const v = Number(e.target.value);
        const lbl = document.getElementById(labelId);
        if (lbl) lbl.textContent = `${v}%`;
        st.settings[key] = isPercentFloat ? v / 100 : v;
        if (isPercentFloat && SOUND && SOUND.setVolumes) {
          SOUND.setVolumes({
            bgm: st.settings.bgmVolume,
            se: st.settings.seVolume,
            env: st.settings.envVolume
          });
        }
        STATE.saveGame();
      });
    };
    bindRange("set-rng-bgm", "val-bgm-vol", "bgmVolume", true);
    bindRange("set-rng-se", "val-se-vol", "seVolume", true);
    bindRange("set-rng-env", "val-env-vol", "envVolume", true);
    bindRange("set-rng-heal", "val-heal-th", "autoHealThreshold", false);

    document
      .getElementById("set-sel-quality")
      ?.addEventListener("change", (e) => {
        st.settings.quality = e.target.value;
        STATE.saveGame();
      });
    document.getElementById("set-chk-dmg")?.addEventListener("change", (e) => {
      st.settings.showDamage = e.target.checked;
      STATE.saveGame();
    });
    document
      .getElementById("set-chk-shake")
      ?.addEventListener("change", (e) => {
        st.settings.screenShake = e.target.checked;
        STATE.saveGame();
      });
    document.getElementById("set-chk-auto")?.addEventListener("change", (e) => {
      st.settings.autoBattle = e.target.checked;
      STATE.saveGame();
    });
    document
      .getElementById("set-sel-autodecomp")
      ?.addEventListener("change", (e) => {
        st.settings.autoDecomposeRarity = e.target.value;
        STATE.saveGame();
      });
    document
      .getElementById("set-sel-autoboss-set")
      ?.addEventListener("change", (e) => {
        st.settings.autoBossSkillSetIndex = Number(e.target.value);
        STATE.saveGame();
      });

    document
      .getElementById("set-btn-reminiscence")
      ?.addEventListener("click", () => openReminiscenceModal());
    document
      .getElementById("set-btn-achievements")
      ?.addEventListener("click", () => openAchievementsModal());
    document
      .getElementById("set-btn-news")
      ?.addEventListener("click", () => openNewsModal());
    document
      .getElementById("set-btn-terms")
      ?.addEventListener("click", () => openTermsModal());

    document.getElementById("set-btn-reset")?.addEventListener("click", () => {
      showAbyssConfirm(
        `スロット${curSlot}のデータを初期化し、プロローグからやり直しますか？\n（この操作は取り消せません）`,
        "データ初期化の確認",
        () => {
          DNG?.stop();
          STATE.resetAllData();
          closeModal(true);
          P.renderJobCreator();
          showScreen("screen-create", screenHooks());
        },
        true
      );
    });

    document
      .getElementById("set-version-tap")
      ?.addEventListener("click", () => {
        if (CFG.isProd) return;
        adminTapCount += 1;
        if (adminTapCount >= 5) {
          adminTapCount = 0;
          openAdminModal();
        }
      });
  }

  function openTitleSettingsModal() {
    const { openModal } = core();
    const st = STATE.get();
    const set = st.settings || {};
    const soundOn = set.soundEnabled !== false;
    const bgmPct = Math.round((set.bgmVolume ?? 0.7) * 100);
    const sePct = Math.round((set.seVolume ?? 0.8) * 100);
    const envPct = Math.round((set.envVolume ?? 0.5) * 100);
    const healPct = set.autoHealThreshold ?? 50;

    openModal(
      "設定",
      `
      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ サウンド設定</div>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>サウンド全体 ON/OFF</span>
          <input type="checkbox" id="tset-chk-sound" ${soundOn ? "checked" : ""} />
        </label>
        <label style="font-size:11px;">BGM音量：<b id="tval-bgm-vol">${bgmPct}%</b>
          <input type="range" id="tset-rng-bgm" min="0" max="100" value="${bgmPct}" style="width:100%;" />
        </label>
        <label style="font-size:11px;">SE音量：<b id="tval-se-vol">${sePct}%</b>
          <input type="range" id="tset-rng-se" min="0" max="100" value="${sePct}" style="width:100%;" />
        </label>
        <label style="font-size:11px;">環境音音量：<b id="tval-env-vol">${envPct}%</b>
          <input type="range" id="tset-rng-env" min="0" max="100" value="${envPct}" style="width:100%;" />
        </label>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ 演出・オート設定</div>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>グラフィック品質</span>
          <select id="tset-sel-quality" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="standard" ${set.quality !== "light" ? "selected" : ""}>標準（高演出）</option>
            <option value="light" ${set.quality === "light" ? "selected" : ""}>軽量・省電力</option>
          </select>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>ダメージ数値表示</span>
          <input type="checkbox" id="tset-chk-dmg" ${set.showDamage !== false ? "checked" : ""} />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>画面揺れ演出</span>
          <input type="checkbox" id="tset-chk-shake" ${set.screenShake !== false ? "checked" : ""} />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>オート戦闘デフォルト</span>
          <input type="checkbox" id="tset-chk-auto" ${set.autoBattle ? "checked" : ""} />
        </label>
        <label style="font-size:11px;">オートHP回復しきい値：<b id="tval-heal-th">${healPct}%</b>
          <input type="range" id="tset-rng-heal" min="20" max="80" step="5" value="${healPct}" style="width:100%;" />
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span>ドロップ自動分解</span>
          <select id="tset-sel-autodecomp" class="input-abyss" style="width:auto;padding:4px 8px;font-size:11px;">
            <option value="none" ${(set.autoDecomposeRarity || "none") === "none" ? "selected" : ""}>しない</option>
            <option value="common" ${set.autoDecomposeRarity === "common" ? "selected" : ""}>コモン以下</option>
            <option value="uncommon" ${set.autoDecomposeRarity === "uncommon" ? "selected" : ""}>アンコモン以下</option>
            <option value="rare" ${set.autoDecomposeRarity === "rare" ? "selected" : ""}>レア以下</option>
            <option value="epic" ${set.autoDecomposeRarity === "epic" ? "selected" : ""}>エピック以下</option>
            <option value="legendary" ${set.autoDecomposeRarity === "legendary" ? "selected" : ""}>レジェンダリー以下</option>
          </select>
        </label>
      </div>
    `,
      { hideHome: true }
    );

    document
      .getElementById("tset-chk-sound")
      ?.addEventListener("change", (e) => {
        st.settings.soundEnabled = e.target.checked;
        if (SOUND) SOUND.setEnabled(e.target.checked);
        STATE.saveGame();
      });

    const bindRange = (id, labelId, key, isPercentFloat) => {
      document.getElementById(id)?.addEventListener("input", (e) => {
        const v = Number(e.target.value);
        const lbl = document.getElementById(labelId);
        if (lbl) lbl.textContent = `${v}%`;
        st.settings[key] = isPercentFloat ? v / 100 : v;
        if (isPercentFloat && SOUND && SOUND.setVolumes) {
          SOUND.setVolumes({
            bgm: st.settings.bgmVolume,
            se: st.settings.seVolume,
            env: st.settings.envVolume
          });
        }
        STATE.saveGame();
      });
    };
    bindRange("tset-rng-bgm", "tval-bgm-vol", "bgmVolume", true);
    bindRange("tset-rng-se", "tval-se-vol", "seVolume", true);
    bindRange("tset-rng-env", "tval-env-vol", "envVolume", true);
    bindRange("tset-rng-heal", "tval-heal-th", "autoHealThreshold", false);

    document
      .getElementById("tset-sel-quality")
      ?.addEventListener("change", (e) => {
        st.settings.quality = e.target.value;
        STATE.saveGame();
      });
    document.getElementById("tset-chk-dmg")?.addEventListener("change", (e) => {
      st.settings.showDamage = e.target.checked;
      STATE.saveGame();
    });
    document
      .getElementById("tset-chk-shake")
      ?.addEventListener("change", (e) => {
        st.settings.screenShake = e.target.checked;
        STATE.saveGame();
      });
    document
      .getElementById("tset-chk-auto")
      ?.addEventListener("change", (e) => {
        st.settings.autoBattle = e.target.checked;
        STATE.saveGame();
      });
    document
      .getElementById("tset-sel-autodecomp")
      ?.addEventListener("change", (e) => {
        st.settings.autoDecomposeRarity = e.target.value;
        STATE.saveGame();
      });
  }

  function openNewsModal() {
    const { escapeHtml, openModal } = core();
    const items = Array.isArray(DATA.newsItems) ? DATA.newsItems : [];
    const html = items.length
      ? items
          .map(
            (n) => `
      <div class="card-dark">
        <div style="font-size:10px;color:#e4be6a;">${escapeHtml(n.date)}</div>
        <strong style="display:block;margin:2px 0 4px;">${escapeHtml(n.title)}</strong>
        <p style="font-size:11px;color:#cbd5e1;line-height:1.5;">${escapeHtml(n.body)}</p>
      </div>
    `
          )
          .join("")
      : `<div class="card-dark" style="text-align:center;color:#94a3b8;padding:24px 12px;">現在お知らせはありません。</div>`;
    const fromTitle = !document
      .getElementById("screen-top")
      ?.classList.contains("active");
    openModal("お知らせ", html, { hideHome: fromTitle });
  }

  function openTermsModal(activeTab = "terms") {
    const { escapeHtml, openModal } = core();
    const fromTitle = !document
      .getElementById("screen-top")
      ?.classList.contains("active");

    const tabContents = {
      terms: `
        <div class="card-dark" style="line-height:1.7;color:#cbd5e1;font-size:11.5px;">
          <p><strong>第1条（適用）</strong><br>本規約は、${escapeHtml(CFG.studio)}（以下「当方」）が提供するゲーム『${escapeHtml(CFG.appName)}』（以下「本作」）の利用条件を定めるものです。</p>
          <p style="margin-top:8px;"><strong>第2条（セーブデータと引継ぎ）</strong><br>進行データは端末内ストレージ（IndexedDB等）に保存されます。ブラウザのキャッシュ削除・端末故障等によるデータ消失について当方は責任を負いません。クラウド引継ぎコードのデータ保持期限は発行から90日間です。</p>
          <p style="margin-top:8px;"><strong>第3条（禁止事項）</strong><br>セーブデータや通信の不正改ざん、リバースエンジニアリング、サーバーへ過度な負荷をかける行為を禁止します。</p>
          <p style="margin-top:8px;"><strong>第4条（免責・変更）</strong><br>当方は予告なく本作の仕様変更・メンテナンス・提供終了を行うことがあります。</p>
        </div>`,
      privacy: `
        <div class="card-dark" style="line-height:1.7;color:#cbd5e1;font-size:11.5px;">
          <p><strong>1. 個人情報の非収集</strong><br>本作はアカウント登録を必要とせず、氏名・メールアドレス・電話番号等の個人情報を一切収集しません。</p>
          <p style="margin-top:8px;"><strong>2. クラウド引継ぎデータ</strong><br>ユーザーが明示的に「引継ぎコード発行」を行った場合のみ、ゲーム進行データをCloudflare KVへ暗号化署名付きで一時保存し、90日経過後に自動削除します。</p>
          <p style="margin-top:8px;"><strong>3. 不正アクセス対策</strong><br>連打・総当たり攻撃防止のため、接続元IPアドレスを復元不可能な形式（ハッシュ値）に変換し、短時間のみ回数制限に利用します。</p>
        </div>`,
      tokushoho: `
        <div class="card-dark" style="line-height:1.7;color:#cbd5e1;font-size:11.5px;">
          <p><strong>販売事業者・運営統括責任者：</strong>${escapeHtml(CFG.studio)}（代表：${escapeHtml(CFG.developer)}）</p>
          <p style="margin-top:6px;"><strong>提供形態・価格：</strong>ブラウザ先行公開版は無料。将来のAndroid版（買い切り／追加DLC）の価格は各ストア購入画面に表示します。</p>
          <p style="margin-top:6px;"><strong>支払方法・返品：</strong>各プラットフォーム（Google Play等）の決済規定および返金ポリシーに準拠します。デジタルコンテンツの性質上、購入後の返品・キャンセルはお受けできません。</p>
          <p style="margin-top:6px;"><strong>お問い合わせ窓口：</strong>X（@abyss_code_ai）または公式ポータルサイトよりご連絡ください。所在地・電話番号は請求があった場合に遅滞なく開示いたします。</p>
        </div>`,
      rights: `
        <div class="card-dark" style="line-height:1.7;color:#cbd5e1;font-size:11.5px;">
          <p><strong>著作権表記</strong><br>© 2026 ${escapeHtml(CFG.studio)} / ${escapeHtml(CFG.developer)}. All Rights Reserved.</p>
          <p style="margin-top:8px;"><strong>アセット・権利について</strong><br>本作に含まれるプログラム、シナリオ、イラスト、BGM等の著作権および関連権利は当方に帰属します。無断転載・二次配布を禁じます。</p>
          <p style="margin-top:8px;"><strong>アプリ情報</strong><br>${escapeHtml(CFG.appName)}（${escapeHtml(CFG.version)}）</p>
        </div>`
    };

    openModal(
      "規約・ポリシー・権利表記",
      `
      <div class="tab-bar four-cols">
        <button type="button" class="tab-btn ${activeTab === "terms" ? "active" : ""}" data-terms-tab="terms">利用規約</button>
        <button type="button" class="tab-btn ${activeTab === "privacy" ? "active" : ""}" data-terms-tab="privacy">プライバシー</button>
        <button type="button" class="tab-btn ${activeTab === "tokushoho" ? "active" : ""}" data-terms-tab="tokushoho">特商法</button>
        <button type="button" class="tab-btn ${activeTab === "rights" ? "active" : ""}" data-terms-tab="rights">権利表記</button>
      </div>
      ${tabContents[activeTab] || tabContents.terms}
    `,
      { hideHome: fromTitle }
    );

    document.querySelectorAll("[data-terms-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openTermsModal(btn.dataset.termsTab);
      });
    });
  }

  async function openSlotSelectModal() {
    const C = core();
    const P = party();
    const { escapeHtml, openModal, closeModal, showScreen } = C;
    const slots = STATE.getSlotSummaries ? await STATE.getSlotSummaries() : [];
    const curSlot = STATE.getCurrentSlotId ? STATE.getCurrentSlotId() : 1;

    const listHtml = slots
      .map((s) => {
        const isLast = s.slotId === curSlot;
        const dateText = s.updatedAt
          ? new Date(s.updatedAt).toLocaleString("ja-JP")
          : "データなし";
        const detail = s.exists
          ? `${escapeHtml(s.name)} Lv.${s.level}（第${s.chapter}章 B${s.floor}F）`
          : "空きスロット（新しく冒険を始める）";
        return `
          <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;${isLast && s.exists ? "border-color:#e4be6a;" : ""}">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:6px;">
                <strong style="color:${s.exists ? "#f4cf72" : "#94a3b8"};">スロット ${s.slotId}</strong>
                ${isLast && s.exists ? '<span style="font-size:9px;background:#e4be6a;color:#141008;padding:1px 5px;border-radius:4px;font-weight:800;">前回</span>' : ""}
              </div>
              <div style="font-size:11.5px;color:#f8fafc;margin-top:2px;">${detail}</div>
              <div style="font-size:10px;color:#94a3b8;margin-top:2px;">最終保存：${escapeHtml(dateText)}</div>
            </div>
            <button type="button" class="${s.exists ? "btn-primary-sm" : "btn-ghost-sm"}" data-start-slot="${s.slotId}" data-slot-exists="${s.exists ? "1" : "0"}">
              ${s.exists ? "再開" : "新規"}
            </button>
          </div>`;
      })
      .join("");

    openModal(
      "セーブスロット選択",
      `
      <div style="font-size:11px;color:#cbd5e1;line-height:1.5;">
        遊ぶセーブスロットを選んでください。（最大3スロット保存）
      </div>
      ${listHtml}
    `,
      { hideHome: true }
    );

    document.querySelectorAll("[data-start-slot]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (SOUND) SOUND.playSe("click");
        const slotId = Number(btn.dataset.startSlot);
        const exists = btn.dataset.slotExists === "1";
        await STATE.switchSlot(slotId);
        closeModal(true);
        if (exists) {
          showScreen("screen-top", screenHooks());
        } else {
          P.renderJobCreator();
          showScreen("screen-create", screenHooks());
        }
      });
    });
  }

  function openTransferModal() {
    const C = core();
    const P = party();
    const {
      openModal,
      closeModal,
      updateTitleButtons,
      showAbyssNotice,
      showAbyssConfirm
    } = C;
    const fromTitle = !document
      .getElementById("screen-top")
      ?.classList.contains("active");
    const st = STATE.get();
    const canIssue = Boolean(st && st.created);

    openModal(
      "連携・引継ぎ",
      `
      <div class="card-dark" style="border-color:rgba(244,207,114,0.45);background:rgba(28,22,42,0.92);">
        <div class="field-label" style="color:#f4cf72;margin-bottom:4px;">▼ データ保存と引継ぎの注意事項</div>
        <ul style="font-size:11px;color:#cbd5e1;line-height:1.65;padding-left:16px;">
          <li>通常セーブデータは<strong>ご利用端末のブラウザ内（ローカル）</strong>に保存されます。</li>
          <li>ブラウザのキャッシュ削除や端末の初期化・故障により、端末内のデータは消失します。</li>
          <li>クラウド上の引継ぎデータ保持期限は<strong>発行から90日間</strong>です。期限を過ぎると自動削除されます。</li>
        </ul>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div class="field-label" style="margin:0;">① 引継ぎコードを発行する（クラウド保存）</div>
        <button type="button" id="btn-issue-transfer" class="btn-secondary-abyss" ${canIssue ? "" : "disabled"}>
          ${canIssue ? "現在のデータをクラウド保存してコード発行" : "冒険を開始すると発行できます"}
        </button>
        <div id="transfer-issued-box" class="hidden" style="display:flex;flex-direction:column;gap:6px;">
          <div id="transfer-issued-code" style="font-size:15px;font-weight:800;color:#fde68a;background:#0b0d15;padding:10px;border-radius:8px;text-align:center;letter-spacing:0.08em;"></div>
          <div id="transfer-issued-exp" style="font-size:10px;color:#94a3b8;text-align:center;"></div>
          <button type="button" id="btn-copy-transfer" class="btn-ghost-sm">コードをコピー</button>
        </div>
      </div>

      <div class="card-dark">
        <label class="field-label" for="input-transfer-code">② 引継ぎコードを入力してデータ復元</label>
        <input type="text" id="input-transfer-code" class="input-abyss" placeholder="ABYSS-XXXXX-XXXXX" />
        <button type="button" id="btn-apply-transfer" class="btn-primary-abyss" style="margin-top:10px;">
          クラウドからデータを復元
        </button>
      </div>
    `,
      { hideHome: fromTitle }
    );

    const issueBtn = document.getElementById("btn-issue-transfer");
    issueBtn?.addEventListener("click", async () => {
      if (!window.ABYSS_TRANSFER) return;
      issueBtn.disabled = true;
      const origText = issueBtn.textContent;
      issueBtn.textContent = "クラウドへ保存中...";
      const res = await window.ABYSS_TRANSFER.issueTransferCode(STATE.get());
      issueBtn.disabled = false;
      issueBtn.textContent = origText;

      if (!res.ok) {
        showAbyssNotice(
          res.message || "発行に失敗しました。",
          "発行エラー",
          true
        );
        return;
      }
      const box = document.getElementById("transfer-issued-box");
      const codeEl = document.getElementById("transfer-issued-code");
      const expEl = document.getElementById("transfer-issued-exp");
      if (codeEl) codeEl.textContent = res.data.code;
      if (expEl && res.data.expiresAt) {
        expEl.textContent = `有効期限：${new Date(res.data.expiresAt).toLocaleDateString("ja-JP")} まで（90日間）`;
      }
      box?.classList.remove("hidden");
      showAbyssNotice(
        "クラウドへ保存し、引継ぎコードを発行しました。\nコードを控えておいてください。",
        "発行完了"
      );
    });

    document
      .getElementById("btn-copy-transfer")
      ?.addEventListener("click", () => {
        const codeText =
          document.getElementById("transfer-issued-code")?.textContent || "";
        if (!codeText) return;
        navigator.clipboard
          ?.writeText(codeText)
          .then(() => {
            showAbyssNotice(`コピーしました：${codeText}`, "コピー完了");
          })
          .catch(() => {});
      });

    const applyBtn = document.getElementById("btn-apply-transfer");
    applyBtn?.addEventListener("click", () => {
      if (!window.ABYSS_TRANSFER) return;
      const val = (
        document.getElementById("input-transfer-code")?.value || ""
      ).trim();
      if (!val) {
        showAbyssNotice("引継ぎコードを入力してください。", "入力エラー", true);
        return;
      }
      const curSlot = STATE.getCurrentSlotId ? STATE.getCurrentSlotId() : 1;
      showAbyssConfirm(
        `現在のスロット${curSlot}のデータを上書きして、クラウドから復元しますか？`,
        "データ復元の確認",
        async () => {
          applyBtn.disabled = true;
          const origText = applyBtn.textContent;
          applyBtn.textContent = "復元中...";
          const res = await window.ABYSS_TRANSFER.restoreTransferCode(val);
          applyBtn.disabled = false;
          applyBtn.textContent = origText;

          if (!res.ok) {
            showAbyssNotice(
              res.message || "復元に失敗しました。",
              "復元エラー",
              true
            );
            return;
          }
          STATE.importCloudState(res.data.payload);
          showAbyssNotice("クラウドからデータを復元しました！", "復元完了");
          closeModal(true);
          if (
            document.getElementById("screen-top")?.classList.contains("active")
          ) {
            P.renderTopScreen();
          }
          updateTitleButtons();
        },
        true
      );
    });
  }

  function openAdminModal() {
    if (CFG.isProd || !window.ABYSS_ADMIN) return;
    const C = core();
    const P = party();
    const hooks = screenHooks();
    window.ABYSS_ADMIN.openAdminModal({
      openModal: C.openModal,
      closeModal: C.closeModal,
      renderTopScreen: P.renderTopScreen,
      showAbyssNotice: C.showAbyssNotice,
      showAbyssConfirm: C.showAbyssConfirm,
      playAdminStory: (key) => {
        const returnToAdmin = () => {
          C.showScreen("screen-top", hooks);
          openAdminModal();
        };
        if (key === "opening") {
          C.playOpeningMovie(returnToAdmin);
        } else if (key === "prologue") {
          C.playStorySequence(
            "ADMIN：プロローグ",
            DATA.prologueStory,
            returnToAdmin,
            true,
            hooks
          );
        } else if (key && key.startsWith("ch_")) {
          const ch = Number(key.replace("ch_", "")) || 1;
          C.playStorySequence(
            `ADMIN：第${ch}章クリア後`,
            DATA.chapterClearStories[ch] || [],
            returnToAdmin,
            true,
            hooks
          );
        } else if (key === "ending") {
          C.playStorySequence(
            "ADMIN：第10章エンディング",
            DATA.endingStory,
            returnToAdmin,
            true,
            hooks
          );
        } else if (key === "endroll") {
          C.startEndrollSequence(returnToAdmin, hooks);
        }
      }
    });
  }

  // =========================================================
  // 3. 英霊の義（ガチャ＆6画面遷移演出＆獲得結果詳細）
  // =========================================================
  function playGachaCinema(
    maxStar,
    forcePremKey,
    forcePromoKey,
    onDone,
    options = {}
  ) {
    const { escapeHtml } = core();
    let overlay = document.getElementById("gacha-cinema-overlay");
    if (overlay) overlay.remove();

    overlay = document.createElement("div");
    overlay.id = "gacha-cinema-overlay";
    overlay.className = "gacha-cinema-overlay";
    overlay.innerHTML = `
      <button type="button" class="gacha-cinema-skip" id="btn-gacha-skip">スキップ ≫</button>
      <div class="gacha-cinema-stage" id="gacha-cinema-stage"></div>
    `;
    document.body.appendChild(overlay);

    const stage = document.getElementById("gacha-cinema-stage");
    let finished = false;
    const timers = [];
    const safeTimeout = (fn, ms) => {
      const id = setTimeout(() => {
        if (!finished) fn();
      }, ms);
      timers.push(id);
      return id;
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      timers.forEach((id) => clearTimeout(id));
      overlay.remove();
      if (typeof onDone === "function") onDone();
    };

    document
      .getElementById("btn-gacha-skip")
      ?.addEventListener("click", finish);

    const playVideoStep = (src, fallbackMs, nextFn) => {
      if (finished || !stage) return;
      stage.innerHTML = `<video class="gacha-cinema-video" playsinline autoplay muted preload="auto" src="${src}"></video>`;
      const v = stage.querySelector("video");
      let stepped = false;
      const goNext = () => {
        if (stepped || finished) return;
        stepped = true;
        if (v) {
          v.onended = null;
          v.onerror = null;
          v.pause();
        }
        nextFn();
      };
      if (v) {
        v.onended = goNext;
        v.onerror = goNext;
        v.play().catch(() => safeTimeout(goNext, fallbackMs));
        safeTimeout(goNext, fallbackMs + 1200);
      } else {
        safeTimeout(goNext, fallbackMs);
      }
    };

    const runStep5Confirm = (promotedByChain) => {
      if (finished || !stage) return;
      const premMap = {
        blackout: {
          img: "assets/img/gacha_prem_blackout.webp",
          se: "gacha_blackout",
          label: "―― ぷちゅーん …… 深淵の核が覚醒！"
        },
        shatter: {
          img: "assets/img/gacha_prem_shatter.webp",
          se: "gacha_shatter",
          label: "空間破砕！ 極致の召喚門が割れた！"
        },
        freeze: {
          img: "assets/img/gacha_prem_freeze.webp",
          se: "gacha_freeze",
          label: "時よ止まれ…… 深淵の鐘が鳴り響く！"
        },
        dragon: {
          img: "assets/img/gacha_prem_dragon.webp",
          se: "gacha_mythic",
          label: "深淵の骨竜 降臨―― 咆哮せよ！"
        },
        abyss_eye: {
          img: "assets/img/gacha_prem_abyss_eye.webp",
          se: "gacha_mythic",
          label: "双月蝕・深淵の魔眼 開眼――！"
        }
      };

      const chosenPrem =
        forcePremKey && premMap[forcePremKey]
          ? premMap[forcePremKey]
          : maxStar >= 4 && Math.random() < 0.65
            ? premMap[Object.keys(premMap)[Math.floor(Math.random() * 5)]]
            : null;

      const beamImg =
        maxStar >= 4
          ? "assets/img/gacha_pillar_rainbow_gold.webp"
          : maxStar === 3
            ? "assets/img/gacha_aurora_rainbow.webp"
            : "";

      const auraHtml =
        maxStar <= 2
          ? `<div class="gacha-confirm-aura star-${maxStar}"></div>`
          : "";

      const captionText = chosenPrem
        ? chosenPrem.label
        : maxStar >= 4
          ? "✦ 神話級・虹金降臨！ ✦"
          : maxStar === 3
            ? "◆ 虹色オーロラ顕現！ ◆"
            : maxStar === 2
              ? "◆ 蒼紫の英霊共鳴！ ◆"
              : "深淵の魂が応える……";

      const showChain = forcePromoKey === "chain" || promotedByChain;

      stage.innerHTML = `
        <img class="gacha-hall-bg" src="assets/img/gacha_bg_hall.webp" alt="" onerror="this.style.display='none'" />
        ${auraHtml}
        ${beamImg ? `<img class="gacha-cinema-beam" src="${beamImg}" alt="" onerror="this.style.display='none'" />` : ""}
        ${chosenPrem ? `<img class="gacha-cinema-prem" src="${chosenPrem.img}" alt="" onerror="this.style.display='none'" />` : ""}
        ${showChain ? `<img class="gacha-cinema-chain" src="assets/img/gacha_promo_chain.webp" alt="" onerror="this.style.display='none'" />` : ""}
        <div class="gacha-cinema-caption">${escapeHtml(captionText)}</div>
      `;

      if (SOUND) {
        if (chosenPrem) {
          safeTimeout(() => SOUND.playSe(chosenPrem.se), 240);
        } else if (maxStar >= 4) {
          safeTimeout(() => SOUND.playSe("gacha_mythic"), 260);
        } else if (maxStar === 3) {
          safeTimeout(() => SOUND.playSe("gacha_rainbow"), 260);
        } else if (maxStar === 2) {
          safeTimeout(() => SOUND.playSe("gacha_rare"), 240);
        } else {
          safeTimeout(() => SOUND.playSe("chest"), 240);
        }
      }
      safeTimeout(finish, chosenPrem ? 2400 : maxStar >= 3 ? 1900 : 1400);
    };

    const runStep4SoulTouch = () => {
      if (finished || !stage) return;
      const shouldPromote =
        options.forceSoulPromo === true ||
        forcePromoKey === "chain" ||
        (maxStar >= 3 && Math.random() < 0.35);
      const initTier = shouldPromote ? Math.max(1, maxStar - 1) : maxStar;

      stage.innerHTML = `
        <img class="gacha-hall-bg" src="assets/img/gacha_bg_hall.webp" alt="" onerror="this.style.display='none'" />
        <div class="gacha-soul-stage" id="gacha-soul-touch">
          <div class="gacha-soul-orb-wrap tier-${initTier}" id="gacha-soul-orb-wrap">
            <img class="gacha-soul-orb-img" src="assets/img/gacha_soul_orb.webp" alt="英霊の魂" onerror="this.style.display='none'" />
          </div>
          <div class="gacha-soul-hint" id="gacha-soul-hint">英霊の魂をタップ！</div>
        </div>
      `;

      let touched = false;
      const handleTouch = () => {
        if (touched || finished) return;
        touched = true;
        const orb = document.getElementById("gacha-soul-orb-wrap");
        const hint = document.getElementById("gacha-soul-hint");
        if (SOUND) SOUND.playSe("click");

        if (shouldPromote && orb) {
          orb.classList.remove(`tier-${initTier}`);
          orb.classList.add(`tier-${maxStar}`, "promoted");
          if (hint) hint.textContent = "✦ 封印鎖が砕け、魂が昇格！！ ✦";
          stage.insertAdjacentHTML(
            "beforeend",
            `<img class="gacha-cinema-chain" src="assets/img/gacha_promo_chain.webp" alt="" onerror="this.style.display='none'" />`
          );
          if (SOUND) SOUND.playSe("gacha_shatter");
          safeTimeout(() => runStep5Confirm(true), 850);
        } else {
          if (orb) orb.classList.add("promoted");
          safeTimeout(() => runStep5Confirm(false), 320);
        }
      };

      document
        .getElementById("gacha-soul-touch")
        ?.addEventListener("click", handleTouch);
      safeTimeout(handleTouch, 3000);
    };

    const runStep1GateIntro = () => {
      if (finished || !stage) return;
      stage.innerHTML = `
        <img class="gacha-hall-bg" src="assets/img/gacha_bg_gate.webp" alt="" onerror="this.style.display='none'" />
        <button type="button" class="gacha-gate-dive-btn" id="btn-gacha-gate-dive">深淵に潜る</button>
      `;
      let dived = false;
      const startDive = () => {
        if (dived || finished) return;
        dived = true;
        if (SOUND) SOUND.playSe("click");
        playVideoStep("assets/video/gacha_cut2_vortex.mp4", 1500, () => {
          playVideoStep(
            "assets/video/gacha_cut3_hall.mp4",
            2000,
            runStep4SoulTouch
          );
        });
      };
      document
        .getElementById("btn-gacha-gate-dive")
        ?.addEventListener("click", startDive);
    };

    if (SOUND) SOUND.playSe("gacha_start");
    runStep1GateIntro();
  }

  window.ABYSS_PLAY_GACHA_CINEMA = playGachaCinema;

  function openGachaModal(batchRes) {
    const C = core();
    const P = party();
    const {
      escapeHtml,
      renderSkillCategoryBadge,
      getSkillMetaBadges,
      getSkillCategoryKey,
      getSkillPowerText,
      showScreen
    } = C;
    const st = STATE.get();
    const bodyEl = document.getElementById("gacha-screen-body");
    if (!bodyEl) return;

    showScreen("screen-gacha", screenHooks());
    const gachaImg = document.getElementById("gacha-stage-img");
    if (gachaImg && gachaImg.dataset.src) {
      if (!gachaImg.getAttribute("src")) {
        gachaImg.src = gachaImg.dataset.src;
      }
      gachaImg.classList.remove("hidden");
    }

    if (SOUND) SOUND.playBgm("ritual");

    const pityMax = CFG.gacha.pityMax || 100;
    const pityCur = (st.gachaState && st.gachaState.pityCount) || 0;
    const pityRemain = Math.max(0, pityMax - pityCur);
    let bannerHtml = `
      <div class="gacha-banner">
        <strong>英霊の義（★4: 1% / ★3: 6% / ★2: 29% / ★1: 64%）</strong>
        <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">単発・10連で歴戦の英霊を召喚できます</div>
      </div>`;

    let resultsHtml = "";
    if (batchRes && batchRes.results && batchRes.results.length) {
      const tierCls =
        batchRes.tier === "mythic"
          ? "mythic-flash"
          : batchRes.tier === "grand"
            ? "grand"
            : "";
      bannerHtml = `
        <div class="gacha-banner ${tierCls}">
          <strong>${escapeHtml(batchRes.bannerTitle)}</strong>
          <div style="font-size:11px;color:#fde68a;margin-top:2px;">${escapeHtml(batchRes.bannerSub)}</div>
        </div>`;
      resultsHtml =
        `<div class="spirit-grid" style="margin-top:8px;">` +
        batchRes.results
          .map(
            (r) => `
        <div class="spirit-tile">
          ${P.renderSpiritShowcaseHtml(r.spirit, "tile-showcase")}
          <div style="font-size:11px;font-weight:700;margin-top:4px;">${escapeHtml(r.spirit.name)}</div>
          <div style="font-size:9px;color:${r.isNew ? "#4ade80" : r.overflowStones > 0 ? "#67d4ff" : "#fde68a"};">${r.isNew ? "NEW!" : r.overflowStones > 0 ? `10凸済 石+${r.overflowStones}` : "かぶり +1"}</div>
        </div>
      `
          )
          .join("") +
        `</div>`;
    }

    bodyEl.innerHTML = `
      <div class="sticky-top-bar">
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-color:rgba(216,168,255,0.45);">
          <span>所持英霊魂：<strong style="color:#d8a8ff;font-size:14px;">${st.currencies.souls}個</strong></span>
          <span style="font-size:11px;color:#fde68a;font-weight:700;">★4天井：あと <strong style="font-size:13px;">${pityRemain}</strong>回（${pityCur}/${pityMax}）</span>
        </div>
      </div>
      ${bannerHtml}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">
        <button type="button" id="btn-gacha-1" class="btn-secondary-abyss" ${st.currencies.souls >= 1 ? "" : "disabled"}>単発（魂1）</button>
        <button type="button" id="btn-gacha-10" class="btn-primary-abyss" ${st.currencies.souls >= 10 ? "" : "disabled"}>10連（魂10）</button>
      </div>
      ${resultsHtml}
    `;

    function showGachaResultScreen(resObj, onReturn) {
      let ov = document.getElementById("gacha-result-overlay");
      if (ov) ov.remove();
      ov = document.createElement("div");
      ov.id = "gacha-result-overlay";
      ov.className = "gacha-result-overlay";

      const list = (resObj && resObj.results) || [];
      const cardsHtml = list
        .map(
          (r) => `
      <div class="spirit-tile" data-gacha-sp-id="${escapeHtml(r.spirit.id)}" style="cursor:pointer;">
        ${P.renderSpiritShowcaseNoZoom(r.spirit, "tile-showcase")}
        <div style="font-size:11px;font-weight:700;margin-top:4px;">${escapeHtml(r.spirit.name)}</div>
        <div style="font-size:9px;color:${r.isNew ? "#4ade80" : r.overflowStones > 0 ? "#67d4ff" : "#fde68a"};">${r.isNew ? "NEW!" : r.overflowStones > 0 ? `10凸済 石+${r.overflowStones}` : "かぶり +1"}</div>
      </div>`
        )
        .join("");

      ov.innerHTML = `
      <div style="text-align:center;">
        <div style="font-size:11px;color:#f4cf72;letter-spacing:0.18em;font-weight:800;">SUMMON RESULT</div>
        <h3 style="font-size:18px;color:#fff;margin-top:4px;">${escapeHtml(resObj.bannerTitle || "召喚結果")}</h3>
        <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">${escapeHtml(resObj.bannerSub || "")}</div>
        <div style="font-size:10px;color:#94a3b8;margin-top:4px;">※キャラをタップで詳細を確認できます</div>
      </div>
      <div style="flex:1;overflow-y:auto;margin:12px 0;padding:4px 0;">
        <div class="${list.length === 1 ? "" : "spirit-grid"}" style="${list.length === 1 ? "max-width:200px;margin:18px auto;" : ""}">
          ${cardsHtml}
        </div>
      </div>
      <button type="button" id="btn-gacha-result-back" class="btn-primary-abyss">タップして英霊の義へ戻る</button>
    `;
      document.body.appendChild(ov);

      ov.querySelectorAll("[data-gacha-sp-id]").forEach((tile) => {
        tile.addEventListener("click", () => {
          const spId = tile.dataset.gachaSpId;
          const sp = (DATA.spirits || []).find((s) => s.id === spId);
          if (!sp) return;
          const curSt = STATE.get();
          const owned = Boolean(curSt.spiritsOwned && curSt.spiritsOwned[spId]);
          const sv = owned
            ? STATE.getSpiritComputedStats(spId)
            : {
                spirit: sp,
                own: { lb: 0, count: 1 },
                level: 1,
                maxHp: "-",
                maxMp: "-",
                atk: "-",
                def: "-",
                job: STATE.getJob(sp.jobId)
              };
          const maxLb = CFG.gacha.maxLimitBreak || 10;
          const curLb = sv.own.lb || 0;
          const jobObj = sv.job || STATE.getJob(sp.jobId);
          const tiers = (DATA.jobTiers && DATA.jobTiers[sp.jobId]) || {};
          const spTier = sp.star >= 4 ? 3 : sp.star === 3 ? 2 : 1;
          const jobName =
            (tiers[spTier] && tiers[spTier].name) ||
            (jobObj ? jobObj.name : "-");

          const passivesHtml =
            Array.isArray(sp.passives) && sp.passives.length
              ? sp.passives
                  .map((pa, i) => {
                    const unlocked = sv.level >= (pa.lv || 1);
                    return `
                    <div style="padding:4px 2px;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${unlocked ? "1" : "0.65"};display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <div style="font-size:10.5px;color:${unlocked ? "#f8fafc" : "#94a3b8"};line-height:1.4;">
                        ${renderSkillCategoryBadge("passive")}P${i + 1}：${escapeHtml(pa.desc || "")}
                      </div>
                      <span style="font-size:9.5px;color:${unlocked ? "#4ade80" : "#94a3b8"};font-weight:700;white-space:nowrap;">${unlocked ? "発動中" : `Lv.${pa.lv}`}</span>
                    </div>`;
                  })
                  .join("")
              : `<div style="font-size:11px;color:#f8fafc;line-height:1.45;">${renderSkillCategoryBadge("passive")}${escapeHtml(sp.trait || "なし")}</div>`;

          const skillsHtml = (sp.skills || [])
            .map((sk) => {
              const learned = sv.level >= (sk.lv || 1);
              const catKey = getSkillCategoryKey(sk);
              return `
                <div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${learned ? "1" : "0.65"};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <div style="font-size:11.5px;color:${learned ? "#fff" : "#94a3b8"};">
                      ${renderSkillCategoryBadge(catKey)}<strong>${escapeHtml(sk.name)}</strong>
                    </div>
                    <span style="font-size:10px;color:${learned ? "#4ade80" : "#94a3b8"};font-weight:700;">${learned ? "習得済" : `Lv.${sk.lv}`}</span>
                  </div>
                  <div style="margin:3px 0;">${getSkillMetaBadges(sk, sp.jobId)}</div>
                  <div style="font-size:10px;color:#fde68a;">${getSkillPowerText(sk)}</div>
                  ${sk.desc ? `<div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.4;">${escapeHtml(sk.desc)}</div>` : ""}
                </div>`;
            })
            .join("");

          let det = document.getElementById("gacha-spirit-detail-ov");
          if (det) det.remove();
          det = document.createElement("div");
          det.id = "gacha-spirit-detail-ov";
          det.style.cssText =
            "position:fixed;inset:0;z-index:9999;background:rgba(4,6,14,0.88);display:flex;align-items:center;justify-content:center;padding:14px;";

          det.innerHTML = `
          <div class="card-dark" style="width:100%;max-width:440px;max-height:86dvh;overflow-y:auto;border:1.5px solid rgba(244,207,114,0.65);display:flex;flex-direction:column;gap:10px;padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <span style="color:#f4cf72;font-weight:800;font-size:12px;">${"★".repeat(sp.star || 1)}</span>
                <strong style="font-size:16px;color:#fff;margin-left:4px;">${escapeHtml(sp.name)}</strong>
                <span class="lv-tag" style="margin-left:4px;">+${curLb}/${maxLb}凸</span>
              </div>
              <button type="button" id="btn-gacha-det-close" class="btn-close-x" style="width:28px;height:28px;">✕</button>
            </div>
            <div style="text-align:center;">
              ${P.renderSpiritShowcaseHtml(sp, "detail-showcase")}
              <div style="font-size:11px;color:#f4cf72;margin-top:8px;">職業：${escapeHtml(jobName)}（${escapeHtml(jobObj ? jobObj.role : "-")}） / Lv.${sv.level}</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">
                性別：${escapeHtml(sp.gender)} / 身長：${escapeHtml(sp.height)} / 体重：${escapeHtml(sp.weight)}<br>
                好きなもの：${escapeHtml(sp.favorite)}
              </div>
              <div style="font-size:11px;color:#e4be6a;margin-top:4px;">HP:${sv.maxHp} / MP:${sv.maxMp} / 攻:${sv.atk} / 防:${sv.def}</div>
            </div>
            <div class="card-dark" style="border-color:rgba(56,189,248,0.45);">
              <div class="field-label" style="color:#7dd3fc;margin-bottom:4px;">▼ パッシブ特性（★${sp.star}：全${sp.star}種）</div>
              ${passivesHtml}
            </div>
            <div class="card-dark">
              <div class="field-label">プロフィール・物語</div>
              <p style="font-size:11px;line-height:1.55;color:#cbd5e1;">${escapeHtml(sp.bio || "")}</p>
              ${sp.storySetting ? `<p style="font-size:11px;line-height:1.55;color:#94a3b8;margin-top:6px;">${escapeHtml(sp.storySetting)}</p>` : ""}
            </div>
            <div class="card-dark">
              <div class="field-label">習得スキル・魔法（全8種）</div>
              ${skillsHtml || '<div style="font-size:11px;color:#94a3b8;">スキル情報がありません。</div>'}
            </div>
            <button type="button" id="btn-gacha-det-ok" class="btn-secondary-abyss" style="min-height:38px;">結果画面へ戻る</button>
          </div>
        `;

          document.body.appendChild(det);

          const closeDet = () => det.remove();
          det.addEventListener("click", (e) => {
            if (e.target === det) closeDet();
          });
          document
            .getElementById("btn-gacha-det-close")
            ?.addEventListener("click", closeDet);
          document
            .getElementById("btn-gacha-det-ok")
            ?.addEventListener("click", closeDet);
        });
      });

      document
        .getElementById("btn-gacha-result-back")
        ?.addEventListener("click", () => {
          document.getElementById("gacha-spirit-detail-ov")?.remove();
          ov.remove();
          if (typeof onReturn === "function") onReturn();
        });
    }

    const triggerGachaWithCinema = (count) => {
      const b1 = document.getElementById("btn-gacha-1");
      const b10 = document.getElementById("btn-gacha-10");
      if (b1) b1.disabled = true;
      if (b10) b10.disabled = true;

      const res = FORGE_GACHA.runGachaBatch(count);
      STATE.saveGame();
      const maxStar = res.results.length
        ? Math.max(...res.results.map((r) => (r.spirit && r.spirit.star) || 1))
        : 1;
      playGachaCinema(maxStar, null, null, () => {
        showGachaResultScreen(res, () => {
          openGachaModal(null);
        });
      });
    };

    document.getElementById("btn-gacha-1")?.addEventListener("click", () => {
      triggerGachaWithCinema(1);
    });
    document.getElementById("btn-gacha-10")?.addEventListener("click", () => {
      triggerGachaWithCinema(10);
    });
  }

  // =========================================================
  // 4. 深淵図鑑（魔物・ボス・英霊・バイオーム・職業・装備）
  // =========================================================
  function openBestiaryModal() {
    const C = core();
    const P = party();
    const {
      escapeHtml,
      renderSkillCategoryBadge,
      getSkillMetaBadges,
      getSkillCategoryKey,
      getSkillPowerText,
      openModal
    } = C;
    const st = STATE.get();
    let bodyHtml = "";

    const badge = (label, ok) =>
      `<span style="font-size:9px;font-weight:800;padding:2px 6px;border-radius:6px;white-space:nowrap;border:1px solid ${ok ? "rgba(74,222,128,0.6)" : "rgba(148,163,184,0.35)"};background:${ok ? "rgba(34,197,94,0.18)" : "rgba(15,23,42,0.75)"};color:${ok ? "#86efac" : "#94a3b8"};">${label}</span>`;
    const kills = st.bestiaryKills || {};
    const visited = st.biomesVisited || { grass: true };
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
    const renderEnemySkillsHtml = (skills, borderColor) => {
      if (!Array.isArray(skills) || !skills.length) return "";
      return skills
        .map((sk) => {
          const catKey = getSkillCategoryKey(sk);
          const metaText = getSkillPowerText(sk);
          return `<div style="margin-top:3px;padding:4px 6px;border-radius:5px;background:rgba(8,10,18,0.55);border-left:2px solid ${borderColor};font-size:10px;color:#f1f5f9;"><div>${renderSkillCategoryBadge(catKey)}<strong>${escapeHtml(sk.name)}</strong>${sk.telegraph ? ` <small style="color:#ff8fa3;">[予兆:${sk.telegraph}s]</small>` : ""}</div><div style="font-size:9.5px;color:#fde68a;margin-top:1px;">${metaText}</div><div style="color:#cbd5e1;margin-top:1px;">${escapeHtml(sk.desc || "")}</div></div>`;
        })
        .join("");
    };

    if (activeBestiaryTab === "mobs") {
      const normalMobsHtml = DATA.mobs
        .map((m) => {
          const bio = DATA.biomes.find((b) => b.id === m.biome);
          const kCnt = Number(kills[m.id]) || 0;
          const defeated = kCnt > 0;
          return `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;">
          <div class="art-placeholder ${defeated ? "zoomable-art" : ""}" style="width:72px;height:72px;background:rgba(12,15,28,0.85);" ${defeated ? `data-zoom-src="${escapeHtml(m.img)}" data-zoom-title="${escapeHtml(m.name)}"` : ""}>
            ${
              defeated
                ? `<img class="art-img" style="object-fit:contain;" src="${escapeHtml(m.img)}" alt="${escapeHtml(m.name)}" onload="this.classList.remove('hidden');if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.classList.add('hidden')" /><span>${escapeHtml(m.name)}</span>`
                : `<span style="font-size:20px;color:#64748b;">?</span>`
            }
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${defeated ? escapeHtml(m.name) : "？？？（未討伐）"}</strong>
              ${badge(defeated ? "討伐済" : "未討伐", defeated)}
            </div>
            <div style="font-size:10px;color:#e4be6a;margin-top:2px;">[${escapeHtml(bio ? bio.name : m.biome)}] ／ 総撃破：${kCnt}体</div>
            ${
              defeated
                ? `<div style="font-size:10px;color:#94a3b8;margin-top:2px;">HP:${m.hp} / 攻:${m.atk} / 防:${m.def} / 速:${(m.spd || 1).toFixed(2)}</div>
                   <div style="font-size:10px;color:#fde68a;margin-top:2px;">属性：${elemMap[m.elem] || "無"} ／ 弱点：${elemMap[m.weakElem] || "無"}${m.weakElem && m.weakElem !== "none" ? "(×1.25)" : ""}</div>
                   ${m.passive ? `<div style="font-size:10px;color:#a5b4fc;margin-top:2px;">特性：${escapeHtml(m.passive)}</div>` : ""}
                   ${renderEnemySkillsHtml(m.skills, "#facc15")}
                   <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(m.desc)}</p>
                   ${m.lore ? `<p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(m.lore)}</p>` : ""}`
                : `<p style="font-size:10.5px;color:#64748b;margin-top:4px;">討伐すると画像と詳細が解放されます。</p>`
            }
          </div>
        </div>`;
        })
        .join("");

      const rareMobsHtml = (DATA.rareMobs || [])
        .map((m) => {
          const kCnt = Number(kills[m.id]) || 0;
          const defeated = kCnt > 0;
          const isExp = m.kind === "exp";
          const auraLabel = isExp ? "青オーラ・経験値" : "黄オーラ・金策";
          const auraColor = isExp ? "#38bdf8" : "#facc15";
          return `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;border-color:${defeated ? auraColor : "rgba(255,255,255,0.12)"};">
          <div class="art-placeholder ${defeated ? "zoomable-art" : ""}" style="width:72px;height:72px;background:rgba(12,15,28,0.85);" ${defeated ? `data-zoom-src="${escapeHtml(m.img)}" data-zoom-title="${escapeHtml(m.name)}"` : ""}>
            ${
              defeated
                ? `<img class="art-img" style="object-fit:contain;" src="${escapeHtml(m.img)}" alt="${escapeHtml(m.name)}" onload="this.classList.remove('hidden');if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.classList.add('hidden')" /><span>${escapeHtml(m.name)}</span>`
                : `<span style="font-size:20px;color:${auraColor};">?</span>`
            }
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${defeated ? escapeHtml(m.name) : "？？？（希少・未討伐）"}</strong>
              ${badge(defeated ? "討伐済" : "未討伐", defeated)}
            </div>
            <div style="font-size:10px;color:${auraColor};margin-top:2px;">[希少 / ${auraLabel}] ／ 総撃破：${kCnt}体</div>
            ${
              defeated
                ? `<div style="font-size:10px;color:#94a3b8;margin-top:2px;">HP:${m.hp} / 攻:${m.atk} / 防:${m.def} / 速:${(m.spd || 1).toFixed(2)}</div>
                   <div style="font-size:10px;color:#fde68a;margin-top:2px;">EXP×${m.expMult} / G×${m.goldMult}${m.stoneDrop ? ` / 錬成石+${m.stoneDrop}` : ""}</div>
                   ${m.passive ? `<div style="font-size:10px;color:#7dd3fc;margin-top:2px;">特性：${escapeHtml(m.passive)}</div>` : ""}
                   ${renderEnemySkillsHtml(m.skills, auraColor)}
                   <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(m.desc)}</p>`
                : `<p style="font-size:10.5px;color:#64748b;margin-top:4px;">討伐すると画像と詳細が解放されます。</p>`
            }
          </div>
        </div>`;
        })
        .join("");

      bodyHtml = `${normalMobsHtml}<div class="field-label" style="margin-top:6px;color:#7dd3fc;">▼ 希少魔物（経験値：青 ／ 金策：黄）</div>${rareMobsHtml}`;
    } else if (activeBestiaryTab === "bosses") {
      bodyHtml = DATA.bosses
        .map((b) => {
          const bio = DATA.biomes.find((x) => x.id === b.biome);
          const kCnt = Number(kills[b.id]) || 0;
          const defeated = kCnt > 0;
          return `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;">
          <div class="art-placeholder ${defeated ? "zoomable-art" : ""}" style="width:80px;height:80px;background:rgba(12,15,28,0.85);" ${defeated ? `data-zoom-src="${escapeHtml(b.img)}" data-zoom-title="第${b.chapter}章：${escapeHtml(b.name)}"` : ""}>
            ${
              defeated
                ? `<img class="art-img" style="object-fit:contain;" src="${escapeHtml(b.img)}" alt="${escapeHtml(b.name)}" onload="this.classList.remove('hidden');if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.classList.add('hidden')" /><span>第${b.chapter}章ボス</span>`
                : `<span style="font-size:22px;color:#64748b;">?</span>`
            }
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>第${b.chapter}章：${defeated ? escapeHtml(b.name) : "？？？（未討伐）"}</strong>
              ${badge(defeated ? "討伐済" : "未討伐", defeated)}
            </div>
            <div style="font-size:10px;color:#e4be6a;margin-top:2px;">領域：${escapeHtml(bio ? bio.name : b.biome)} ／ 総撃破：${kCnt}体</div>
            ${
              defeated
                ? `<div style="font-size:10px;color:#94a3b8;margin-top:2px;">基礎HP:${b.hp} / 攻:${b.atk} / 防:${b.def} / 遺物：${escapeHtml(b.keyItem)}</div>
                   <div style="font-size:10px;color:#fde68a;margin-top:2px;">属性：${elemMap[b.elem] || "無"} ／ 弱点：${elemMap[b.weakElem] || "無"}(×1.25)</div>
                   <div style="font-size:10px;color:#fda4af;margin-top:2px;">発狂・耐性：${escapeHtml(b.enrage?.desc || "HP50%以下で発狂")} ／ ${escapeHtml(b.resist || "")}</div>
                   ${renderEnemySkillsHtml(b.skills, "#ff4d6d")}
                   <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(b.desc)}</p>
                   ${b.lore ? `<p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(b.lore)}</p>` : ""}`
                : `<p style="font-size:10.5px;color:#64748b;margin-top:4px;">討伐すると画像と詳細が解放されます。</p>`
            }
          </div>
        </div>`;
        })
        .join("");
    } else if (activeBestiaryTab === "spirits") {
      bodyHtml = DATA.spirits
        .map((sp) => {
          const job = STATE.getJob(sp.jobId);
          const tiers = (DATA.jobTiers && DATA.jobTiers[sp.jobId]) || {};
          const spTier = sp.star >= 4 ? 3 : sp.star === 3 ? 2 : 1;
          const spJobName = (tiers[spTier] && tiers[spTier].name) || job.name;
          const owned = Boolean(st.spiritsOwned && st.spiritsOwned[sp.id]);
          return `
        <div class="card-dark" style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;" data-bestiary-spirit="${sp.id}">
          ${P.renderSpiritShowcaseHtml(sp, "mini-showcase")}
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${escapeHtml(sp.name)}</strong>
              ${badge(owned ? "獲得済" : "未獲得", owned)}
            </div>
            <div style="font-size:10px;color:#f4cf72;margin-top:2px;">★${sp.star} / ${escapeHtml(spJobName)}</div>
            <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">
              身長：${escapeHtml(sp.height)} / 体重：${escapeHtml(sp.weight)} / 好きなもの：${escapeHtml(sp.favorite)}
            </div>
            <div style="font-size:10px;color:#e4be6a;margin-top:2px;">特性：${escapeHtml(sp.trait)}</div>
            <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(sp.bio)}</p>
            ${sp.storySetting ? `<p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(sp.storySetting)}</p>` : ""}
            <div style="font-size:10px;color:#7dd3fc;margin-top:4px;font-weight:700;">タップで全スキル・パッシブ詳細 ▶</div>
          </div>
        </div>`;
        })
        .join("");
    } else if (activeBestiaryTab === "biomes") {
      bodyHtml = DATA.biomes
        .map((bi) => {
          const isReached = Boolean(visited[bi.id]);
          const imgList = bi.imgs && bi.imgs.length ? bi.imgs : [bi.img || ""];
          const thumbsHtml = isReached
            ? imgList
                .filter(Boolean)
                .map(
                  (src, idx) => `
                <div class="art-placeholder zoomable-art" style="height:76px;flex:1;" data-zoom-src="${escapeHtml(src)}" data-zoom-title="${escapeHtml(bi.name)}（背景${idx + 1}）">
                  <img class="art-img" src="${escapeHtml(src)}" alt="${escapeHtml(bi.name)}" onload="this.classList.remove('hidden');if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.classList.add('hidden')" />
                  <span>背景${idx + 1}</span>
                </div>`
                )
                .join("")
            : `<div class="art-placeholder" style="height:64px;flex:1;color:#64748b;">未到達エリア（足を踏み入れると解放）</div>`;
          return `
        <div class="card-dark">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
            <strong>${isReached ? escapeHtml(bi.name) : "？？？"}</strong>
            ${badge(isReached ? "到達済" : "未到達", isReached)}
          </div>
          <div style="display:flex;gap:6px;margin-bottom:8px;">${thumbsHtml}</div>
          ${
            isReached
              ? `<small style="color:#e4be6a;">(${escapeHtml(bi.chapters)})</small>
                 <p style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(bi.desc)}</p>
                 ${bi.lore ? `<p style="font-size:10px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(bi.lore)}</p>` : ""}`
              : `<p style="font-size:10.5px;color:#64748b;">この領域に到達すると背景画像と情報が解放されます。</p>`
          }
        </div>`;
        })
        .join("");
    } else if (activeBestiaryTab === "jobs") {
      const canT2 = STATE.canUnlockJobTier
        ? STATE.canUnlockJobTier(2)
        : (st.player.level || 1) >= 30;
      const canT3 = STATE.canUnlockJobTier
        ? STATE.canUnlockJobTier(3)
        : (st.player.level || 1) >= 70;
      bodyHtml = DATA.jobs
        .map((j) => {
          const tiers = (DATA.jobTiers && DATA.jobTiers[j.id]) || {};
          const skillNames = (j.skillTree || [])
            .map((s) => `${s.name}(Lv.${s.lv})`)
            .join(" / ");
          const tierRow = (tNum, unlocked) => {
            const info = tiers[tNum] || {
              name: j.name,
              reqLv: 1,
              desc: j.desc
            };
            return `
              <div style="margin-top:6px;padding:7px 8px;border-radius:8px;background:rgba(10,12,22,0.55);border:1px solid rgba(255,255,255,0.08);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <span style="font-size:11px;font-weight:700;color:${unlocked ? "#fde68a" : "#94a3b8"};">[${tNum}次職] ${escapeHtml(info.name)}</span>
                  ${badge(unlocked ? "解放済" : `Lv.${info.reqLv}`, unlocked)}
                </div>
                <p style="font-size:10.5px;color:${unlocked ? "#cbd5e1" : "#64748b"};margin-top:3px;line-height:1.45;">
                  ${unlocked ? escapeHtml(info.desc) : "条件を満たすと詳細説明が解放されます。"}
                </p>
              </div>`;
          };
          return `
        <div class="card-dark" style="cursor:pointer;" data-bestiary-job="${j.id}">
          <strong>${escapeHtml(j.name)}</strong> <small style="color:#e4be6a;">[${escapeHtml(j.role)}]</small>
          <div style="font-size:10px;color:#94a3b8;margin-top:2px;">装備適正：${escapeHtml(j.equipHint)}</div>
          ${tierRow(1, true)}
          ${tierRow(2, canT2)}
          ${tierRow(3, canT3)}
          <div style="font-size:10px;color:#a5b4fc;margin-top:6px;line-height:1.4;">習得技：${escapeHtml(skillNames)}</div>
          <div style="font-size:10px;color:#7dd3fc;margin-top:4px;font-weight:700;">タップで全スキル・2/3次パッシブ詳細 ▶</div>
        </div>`;
        })
        .join("");
    } else {
      const slotDescMap = {
        頭: "頭部を守る兜や帽子。主に防御力と最大HPを高める基本防具。",
        鎧: "胴体を覆う重装・軽装・布衣。職業ごとの適正により耐久力を大きく左右する。",
        腕: "手甲や腕輪。防御力に加えて攻撃力や技の精度を底上げする。",
        腰: "ベルトや腰当て。体幹を支え、最大HPと安定した防御性能をもたらす。",
        足: "具足やブーツ。深淵の悪路での踏ん張りと耐久力を支える。",
        武器: "片手剣・両手斧・杖・短剣・鎌など攻撃の要。強化による火力上昇幅が大きい。",
        盾: "重装騎士などが構える守護の盾。被ダメージを大幅に軽減する。"
      };
      const rarityHtml = DATA.rarities
        .map(
          (r) =>
            `<span style="color:${r.color};font-weight:700;">${escapeHtml(r.name)}(×${r.mult})</span>`
        )
        .join(" / ");
      const slotsHtml = DATA.equipSlots
        .map(
          (sl) => `
        <div class="card-dark">
          <strong>部位：${escapeHtml(sl)}</strong>
          <p style="font-size:11px;color:#cbd5e1;margin-top:3px;line-height:1.45;">${escapeHtml(slotDescMap[sl] || "")}</p>
        </div>`
        )
        .join("");
      const ownedHtml = (st.equips || []).length
        ? st.equips
            .map((eq) => {
              const rObj =
                DATA.rarities.find((r) => r.key === eq.rarity) ||
                DATA.rarities[0];
              return `
          <div class="card-dark">
            <strong style="color:${rObj.color};">${escapeHtml(eq.name)}${eq.enhance ? ` +${eq.enhance}` : ""}</strong> <small>[${escapeHtml(eq.slot)} / ${escapeHtml(rObj.name)}]</small>
            <p style="font-size:11px;color:#cbd5e1;margin-top:3px;">基礎性能：攻撃+${eq.atk} / 防御+${eq.def} / HP+${eq.hp}（鍛冶で最大+10まで強化可能）</p>
          </div>`;
            })
            .join("")
        : `<div class="card-dark" style="color:#94a3b8;">現在所持している個別装備はありません。ダンジョンや宝箱で入手するとここに記録されます。</div>`;

      bodyHtml = `
        <div class="card-dark">
          <strong>レアリティ倍率一覧</strong>
          <div style="font-size:11px;margin-top:4px;line-height:1.5;">${rarityHtml}</div>
        </div>
        ${slotsHtml}
        <div class="field-label" style="margin-top:4px;">全10章 ボス固有セットマスタ</div>
        ${(DATA.bossSets || []).map((bs) => `<div class="card-dark"><strong>第${bs.chapter}章：${escapeHtml(bs.name)}</strong><div style="font-size:10px;color:#f4cf72;">2部位: ${escapeHtml(bs.p2)} / 4部位: ${escapeHtml(bs.p4)}</div></div>`).join("")}
        <div class="field-label" style="margin-top:6px;">入手済み装備記録</div>
        ${ownedHtml}
      `;
    }

    openModal(
      "深淵図鑑",
      `
      <div class="tab-bar" style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;">
        <button type="button" class="tab-btn ${activeBestiaryTab === "mobs" ? "active" : ""}" data-be-tab="mobs">魔物</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "bosses" ? "active" : ""}" data-be-tab="bosses">ボス</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "spirits" ? "active" : ""}" data-be-tab="spirits">英霊</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "biomes" ? "active" : ""}" data-be-tab="biomes">バイオーム</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "jobs" ? "active" : ""}" data-be-tab="jobs">職業</button>
        <button type="button" class="tab-btn ${activeBestiaryTab === "equips" ? "active" : ""}" data-be-tab="equips">装備</button>
      </div>
      ${bodyHtml}
    `
    );

    document.querySelectorAll("[data-be-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBestiaryTab = btn.dataset.beTab;
        openBestiaryModal();
      });
    });

    document.querySelectorAll("[data-bestiary-spirit]").forEach((el) => {
      el.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        P.openSpiritDetailModal(el.dataset.bestiarySpirit, () =>
          openBestiaryModal()
        );
      });
    });

    document.querySelectorAll("[data-bestiary-job]").forEach((el) => {
      el.addEventListener("click", () => {
        const jId = el.dataset.bestiaryJob;
        const job = STATE.getJob(jId);
        const tierSk = (DATA.jobTierSkills && DATA.jobTierSkills[jId]) || null;
        if (SOUND) SOUND.playSe("click");
        const tierHtml = tierSk
          ? `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:5px;border-color:rgba(244,207,114,0.45);">
            <div class="field-label" style="color:#f4cf72;margin:0;">▼ 2次・3次職 固有パッシブ＆特別アクティブ</div>
            ${tierSk.t2Passive ? `<div style="font-size:10.5px;"><strong>[2次パッシブ] ${escapeHtml(tierSk.t2Passive.name)}：</strong>${escapeHtml(tierSk.t2Passive.desc || "")}</div>` : ""}
            ${tierSk.t2Active ? `<div style="font-size:10.5px;"><strong>[2次技3] ${escapeHtml(tierSk.t2Active.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(tierSk.t2Active.type || "技")} / CT:${tierSk.t2Active.ct ?? "-"}s / MP:${tierSk.t2Active.mp ?? "-"}]</small><div style="color:#cbd5e1;">${escapeHtml(tierSk.t2Active.desc || "")}</div></div>` : ""}
            ${tierSk.t3Passive ? `<div style="font-size:10.5px;"><strong>[3次パッシブ] ${escapeHtml(tierSk.t3Passive.name)}：</strong>${escapeHtml(tierSk.t3Passive.desc || "")}</div>` : ""}
            ${tierSk.t3Active ? `<div style="font-size:10.5px;"><strong>[3次奥義] ${escapeHtml(tierSk.t3Active.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(tierSk.t3Active.type || "極意")} / CT:${tierSk.t3Active.ct ?? "-"}s / MP:${tierSk.t3Active.mp ?? "-"}]</small><div style="color:#cbd5e1;">${escapeHtml(tierSk.t3Active.desc || "")}</div></div>` : ""}
          </div>`
          : "";
        const passivesHtml = (job.passives || [])
          .map(
            (pa) => `
          <div style="padding:5px 4px;border-bottom:1px solid rgba(255,255,255,0.08);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <div style="font-size:11px;color:#fff;">
                ${renderSkillCategoryBadge("passive")}<strong>${escapeHtml(pa.name || "パッシブ")}</strong>
              </div>
              <span style="font-size:10px;color:#7dd3fc;font-weight:700;">Lv.${pa.lv}</span>
            </div>
            <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.4;">${escapeHtml(pa.desc || "")}</div>
          </div>`
          )
          .join("");
        const skillsHtml = (job.skillTree || [])
          .map((sk) => {
            const catKey = getSkillCategoryKey(sk);
            return `
          <div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,0.08);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <div style="font-size:11.5px;color:#fff;">
                ${renderSkillCategoryBadge(catKey)}<strong>${escapeHtml(sk.name)}</strong>
              </div>
              <span style="font-size:10px;color:#fde68a;font-weight:700;">Lv.${sk.lv}</span>
            </div>
            <div style="margin:3px 0;">${getSkillMetaBadges(sk, job.id)}</div>
            <div style="font-size:10px;color:#fde68a;">${getSkillPowerText(sk)}</div>
            ${sk.desc ? `<div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.4;">${escapeHtml(sk.desc)}</div>` : ""}
          </div>`;
          })
          .join("");
        openModal(
          `${job.name} スキル詳細`,
          `
          <div style="margin-bottom:6px;"><button type="button" id="btn-bestiary-job-back" class="btn-ghost-sm">◀ 図鑑へ戻る</button></div>
          <div class="card-dark">
            <strong>${escapeHtml(job.name)}</strong> <small style="color:#e4be6a;">[${escapeHtml(job.role)}]</small>
            <div style="font-size:10.5px;color:#cbd5e1;margin-top:3px;">HP:${job.baseHp} / MP:${job.baseMp} / 攻:${job.baseAtk} / 防:${job.baseDef} / 速:${job.spd}</div>
            <div style="font-size:10px;color:#94a3b8;margin-top:2px;">装備適正：${escapeHtml(job.equipHint)}</div>
          </div>
          ${passivesHtml ? `<div class="card-dark" style="border-color:rgba(56,189,248,0.45);"><div class="field-label" style="color:#7dd3fc;">▼ 職業パッシブ（全4種）</div>${passivesHtml}</div>` : ""}
          ${tierHtml}
          <div class="card-dark">
            <div class="field-label">スキル・魔法ツリー（Lv.1〜Lv.100・全8種）</div>
            ${skillsHtml}
          </div>
        `,
          { onBack: () => openBestiaryModal() }
        );

        document
          .getElementById("btn-bestiary-job-back")
          ?.addEventListener("click", () => {
            if (SOUND) SOUND.playSe("click");
            openBestiaryModal();
          });
      });
    });
  }

  window.ABYSS_UI_GACHA_BOOK = {
    isReminiscenceUnlocked,
    triggerReminiscencePlayback,
    openAchievementsModal,
    openReminiscenceModal,
    openSettingsModal,
    openTitleSettingsModal,
    openNewsModal,
    openTermsModal,
    openSlotSelectModal,
    openTransferModal,
    openAdminModal,
    playGachaCinema,
    openGachaModal,
    openBestiaryModal
  };
})();
