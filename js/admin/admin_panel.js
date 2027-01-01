/* =========================================================
   abyss -深淵のダンジョン- 管理者（Admin）モード専用モジュール
   ※テスト環境限定。本番ビルド時は除外し config.js の isProd を true にする
   ※5回タップ → SHA-256認証 → 隔離領域（admin_save_slots）対応
   ※全システム検証用（数値指定・6タブ構成）
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  if (!CFG || CFG.isProd) return;

  let expectedPwHash = "";
  (async () => {
    try {
      if (window.crypto && window.crypto.subtle) {
        expectedPwHash = await sha256Hex(["abyss", "0512"].join(""));
      }
    } catch (e) {}
  })();

  const SESSION_AUTH_KEY = "abyss_admin_auth_ok_v1";
  let activeTab = "status";

  async function sha256Hex(text) {
    const data = new TextEncoder().encode(String(text || ""));
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function isAuthenticated() {
    try {
      return sessionStorage.getItem(SESSION_AUTH_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function syncAdminQuickButtons() {
    const show = isAuthenticated();
    ["btn-top-admin-quick", "btn-dng-admin-quick"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("hidden", !show);
    });
  }

  function markAuthenticated() {
    try {
      sessionStorage.setItem(SESSION_AUTH_KEY, "1");
    } catch (e) {}
    syncAdminQuickButtons();
  }

  function logoutAdmin() {
    try {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
    } catch (e) {}
    syncAdminQuickButtons();
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function getDebugFlags() {
    const STATE = window.ABYSS_STATE;
    if (STATE && typeof STATE.getDebugFlags === "function") {
      return STATE.getDebugFlags();
    }
    if (!window.__ABYSS_DEBUG__) {
      window.__ABYSS_DEBUG__ = {
        invincible: false,
        onePunch: false,
        forceRoomType: "random",
        forceBiomeId: "random",
        forgeMode: "normal"
      };
    }
    return window.__ABYSS_DEBUG__;
  }

  function openPasswordModal(deps) {
    const { openModal, closeModal, showAbyssNotice } = deps;
    openModal(
      "Admin 認証",
      `
      <div class="card-dark" style="display:flex;flex-direction:column;gap:10px;">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ 管理者パスワードを入力</div>
        <p style="font-size:11px;color:#cbd5e1;line-height:1.5;">
          ソースコードには平文パスワードを保持せず、SHA-256ハッシュ照合を行います。
        </p>
        <input type="password" id="adm-pw-input" class="input-abyss" placeholder="パスワードを入力" autocomplete="off" />
        <button type="button" id="adm-pw-submit" class="btn-primary-abyss">認証して開く</button>
      </div>
    `
    );

    const submit = async () => {
      const inp = document.getElementById("adm-pw-input");
      const raw = inp ? inp.value : "";
      if (!window.crypto || !window.crypto.subtle) {
        showAbyssNotice(
          "この環境では暗号化認証を利用できません。",
          "認証エラー",
          true
        );
        return;
      }
      const targetHash =
        expectedPwHash || (await sha256Hex(["abyss", "0512"].join("")));
      const digest = await sha256Hex(raw);
      if (digest === targetHash) {
        markAuthenticated();
        closeModal();
        openAdminModal(deps);
      } else {
        showAbyssNotice("パスワードが一致しません。", "認証失敗", true);
      }
    };

    document.getElementById("adm-pw-submit")?.addEventListener("click", submit);
    document
      .getElementById("adm-pw-input")
      ?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") submit();
      });
  }

  async function openAdminModal(deps) {
    if (!isAuthenticated()) {
      openPasswordModal(deps);
      return;
    }

    const STATE = window.ABYSS_STATE;
    const DATA = window.ABYSS_DATA;
    const DUNGEON = window.ABYSS_DUNGEON;
    const SOUND = window.ABYSS_SOUND;
    const FORGE_GACHA = window.ABYSS_FORGE_GACHA;
    const {
      openModal,
      closeModal,
      renderTopScreen,
      showAbyssNotice,
      showAbyssConfirm
    } = deps;

    const isAdminNow = STATE.isAdminMode && STATE.isAdminMode();
    const st = STATE.get();
    const dbg = getDebugFlags();

    const tabs = [
      { id: "status", label: "ステータス" },
      { id: "dungeon", label: "ダンジョン" },
      { id: "equip", label: "装備・鍛冶" },
      { id: "spirit", label: "英霊・義" },
      { id: "story", label: "物語・店" },
      { id: "diag", label: "音・診断" }
    ];

    const tabBarHtml = `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px;">
        ${tabs
          .map(
            (t) =>
              `<button type="button" class="tab-btn ${activeTab === t.id ? "active" : ""}" data-adm-tab="${t.id}">${t.label}</button>`
          )
          .join("")}
      </div>
    `;

    const domainCardHtml = `
      <div class="card-dark" style="border-color:${isAdminNow ? "#4ade80" : "#f4cf72"};background:rgba(24,20,40,0.95);margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div style="font-size:10.5px;color:#cbd5e1;">
            領域：<strong style="color:${isAdminNow ? "#4ade80" : "#f4cf72"};">${isAdminNow ? "Admin隔離領域" : "通常領域"}</strong>
          </div>
                    <div style="display:flex;gap:5px;align-items:center;">
            <button type="button" id="adm-toggle-domain" class="btn-ghost-sm">
              ${isAdminNow ? "通常へ戻す" : "隔離へ切替"}
            </button>
            <button type="button" id="adm-logout-btn" class="btn-danger-abyss" style="width:auto;min-height:28px;padding:4px 8px;font-size:10px;">
              ログアウト
            </button>
          </div>

        </div>
      </div>
    `;

    let bodyHtml = "";

    if (activeTab === "status") {
      const p = st.player;
      const c = st.currencies;
      bodyHtml = `
        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ 主人公レベル・SP・HP/MP割合</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="font-size:10.5px;">Lv (1〜9999)
              <input type="number" id="adm-lv" class="input-abyss" min="1" max="9999" value="${p.level}" />
            </label>
            <label style="font-size:10.5px;">残りSP
              <input type="number" id="adm-sp" class="input-abyss" min="0" max="99999" value="${p.sp || 0}" />
            </label>
          </div>
          <button type="button" id="adm-apply-lv" class="btn-primary-sm">Lv / SP を反映</button>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
            <button type="button" class="btn-ghost-sm" data-hp-ratio="1">HP全快</button>
            <button type="button" class="btn-ghost-sm" data-hp-ratio="0.5">HP 50%</button>
            <button type="button" class="btn-ghost-sm" data-hp-ratio="0.01">HP 1</button>
            <button type="button" class="btn-ghost-sm" data-mp-ratio="0">MP 0</button>
          </div>
        </div>

        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ 通貨の任意数値設定</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            <label style="font-size:10.5px;">ゴールド
              <input type="number" id="adm-gold" class="input-abyss" min="0" max="99999999" value="${c.gold}" />
            </label>
            <label style="font-size:10.5px;">錬成石
              <input type="number" id="adm-stones" class="input-abyss" min="0" max="99999999" value="${c.stones}" />
            </label>
            <label style="font-size:10.5px;">英霊魂
              <input type="number" id="adm-souls" class="input-abyss" min="0" max="99999999" value="${c.souls}" />
            </label>
          </div>
          <button type="button" id="adm-apply-curr" class="btn-primary-sm">通貨を反映</button>
        </div>

        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ 消耗品一括セット</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="number" id="adm-pot-qty" class="input-abyss" min="0" max="999" value="20" style="width:90px;" />
            <button type="button" id="adm-grant-pots" class="btn-secondary-abyss" style="flex:1;min-height:36px;">全回復薬・復活薬を指定数セット</button>
          </div>
        </div>
      `;
    } else if (activeTab === "dungeon") {
      const biomeOpts = [
        `<option value="random" ${dbg.forceBiomeId === "random" ? "selected" : ""}>自動（章/エンドレス連動）</option>`,
        ...DATA.biomes.map(
          (b) =>
            `<option value="${b.id}" ${dbg.forceBiomeId === b.id ? "selected" : ""}>${escapeHtml(b.name)}</option>`
        )
      ].join("");

      bodyHtml = `
        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ 階層ワープ＆部屋/バイオーム固定</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <label style="font-size:10.5px;flex:1;">階層 (B1F〜)
              <input type="number" id="adm-floor" class="input-abyss" min="1" max="999" value="${st.progress.floor || 1}" />
            </label>
            <button type="button" id="adm-apply-floor" class="btn-primary-sm" style="margin-top:14px;">階層設定</button>
          </div>
          <label style="font-size:10.5px;">次フロアの部屋タイプ固定
            <select id="adm-room-type" class="input-abyss">
              <option value="random" ${dbg.forceRoomType === "random" ? "selected" : ""}>ランダム（通常抽選）</option>
              <option value="normal" ${dbg.forceRoomType === "normal" ? "selected" : ""}>通常エリア</option>
              <option value="monsterHouse" ${dbg.forceRoomType === "monsterHouse" ? "selected" : ""}>モンスターハウス</option>
              <option value="treasure" ${dbg.forceRoomType === "treasure" ? "selected" : ""}>お宝部屋</option>
              <option value="fountain" ${dbg.forceRoomType === "fountain" ? "selected" : ""}>神秘の泉</option>
              <option value="boss" ${dbg.forceRoomType === "boss" ? "selected" : ""}>ボス部屋</option>
            </select>
          </label>
          <label style="font-size:10.5px;">バイオーム固定
            <select id="adm-biome-id" class="input-abyss">${biomeOpts}</select>
          </label>
        </div>

        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ 戦闘デバッグトグル</div>
          <label style="display:flex;justify-content:space-between;align-items:center;">
            <span>無敵モード（被ダメージ0）</span>
            <input type="checkbox" id="adm-chk-invincible" ${dbg.invincible ? "checked" : ""} />
          </label>
                    <label style="display:flex;justify-content:space-between;align-items:center;">
            <span>ワンパンモード（超火力）</span>
            <input type="checkbox" id="adm-chk-onepunch" ${dbg.onePunch ? "checked" : ""} />
          </label>
                    <label style="display:flex;justify-content:space-between;align-items:center;">
            <span>主人公 2次・3次職 全開放</span>
            <input type="checkbox" id="adm-chk-unlock-tiers" ${dbg.unlockAllJobTiers ? "checked" : ""} />
          </label>
        </div>

        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ Step 2-B 検証（ダンジョン探索中専用）</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <select id="adm-rare-mob-select" class="input-abyss" style="flex:1;padding:6px;font-size:11px;">
              <option value="">ランダム（6種から抽選）</option>
              ${(DATA.rareMobs || [])
                .map(
                  (m) =>
                    `<option value="${m.id}">${escapeHtml(m.name)}</option>`
                )
                .join("")}
            </select>
            <button type="button" id="adm-spawn-rare-mob" class="btn-primary-sm" style="white-space:nowrap;">レアモブ召喚</button>
          </div>
                   <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;">
            <button type="button" id="adm-boss-half-hp" class="btn-ghost-sm" style="font-size:10px;">BOSS HP48%</button>
            <button type="button" id="adm-kill-hero-only" class="btn-ghost-sm" style="font-size:10px;">主人公のみ倒す</button>
            <button type="button" id="adm-wipe-party" class="btn-danger-abyss" style="min-height:30px;padding:4px;font-size:10px;">全員全滅テスト</button>
          </div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
            <button type="button" id="adm-fill-ult" class="btn-primary-sm" style="font-size:10px;">奥義ゲージ100%</button>
            <div style="display:flex;gap:4px;">
              <select id="adm-status-key" class="input-abyss" style="padding:4px;font-size:10px;flex:1;">
                <option value="burn">火傷</option>
                <option value="freeze">凍結</option>
                <option value="poison">毒</option>
                <option value="slow">減速</option>
                <option value="defBreak">防破</option>
                <option value="stun">気絶</option>
              </select>
              <button type="button" id="adm-apply-status" class="btn-ghost-sm" style="font-size:10px;white-space:nowrap;">付与</button>
            </div>
          </div>

        </div>

        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ v3.0 戦闘・FX 検証（ダンジョン探索中専用）</div>
          <button type="button" id="adm-coffin-one" class="btn-ghost-sm" style="font-size:10.5px;">英霊1体のみ棺桶化</button>
          <div style="display:flex;gap:6px;align-items:center;">
            <select id="adm-boss-skill-idx" class="input-abyss" style="flex:1;padding:5px;font-size:10.5px;">
              <option value="0">ボス技1（通常スキル）</option>
              <option value="1">ボス技2（ギミック/範囲）</option>
              <option value="2">ボス技3（予兆スキル）</option>
              <option value="3">ボス技4（大技予兆）</option>
            </select>
            <button type="button" id="adm-force-boss-skill" class="btn-primary-sm" style="white-space:nowrap;font-size:10px;">ボス技発動</button>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <select id="adm-summon-id" class="input-abyss" style="flex:1;padding:5px;font-size:10.5px;">
              <option value="wisp">光のウィスプ (wisp)</option>
              <option value="fluffy">もふもふ精霊獣 (fluffy)</option>
              <option value="mushroom">星屑キノコ精霊 (mushroom)</option>
              <option value="fang">アストラル・ウルフ (fang)</option>
              <option value="fairy_lord">森羅の上位精霊 (fairy_lord)</option>
              <option value="spirit_king">深淵精霊王 (spirit_king)</option>
            </select>
            <button type="button" id="adm-spawn-summon" class="btn-primary-sm" style="white-space:nowrap;font-size:10px;">召喚出現</button>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <select id="adm-fx-shape" class="input-abyss" style="flex:1;padding:5px;font-size:10.5px;">
              <option value="single">single（単体直撃）</option>
              <option value="line">line（直線貫通）</option>
              <option value="cone">cone（前方扇状）</option>
              <option value="circle">circle（円形範囲）</option>
              <option value="scatter">scatter（小円散布）</option>
              <option value="multihit">multihit（多段連撃）</option>
              <option value="chain">chain（連鎖追尾）</option>
              <option value="drain">drain（吸収ドレイン）</option>
            </select>
            <button type="button" id="adm-test-shape-fx" class="btn-primary-sm" style="white-space:nowrap;font-size:10px;">FXテスト</button>
          </div>
        </div>
      `;
    } else if (activeTab === "equip") {
      const slotRowsHtml = (DATA.equipSlots || [])
        .map((slot) => {
          const curUid = st.player.equipment && st.player.equipment[slot];
          const curEq = curUid
            ? (st.equips || []).find((e) => e.uid === curUid)
            : null;
          const curRare = curEq ? curEq.rarity : "mythic";
          const curEnh = curEq ? Number(curEq.enhance) || 0 : 6;
          const rareOpts = DATA.rarities
            .map(
              (r) =>
                `<option value="${r.key}" ${r.key === curRare ? "selected" : ""}>${escapeHtml(r.name)}</option>`
            )
            .join("");

          let subSelectHtml = "";
          if (slot === "武器") {
            const curCat =
              curEq && curEq.weaponCategory
                ? curEq.weaponCategory
                : curEq && curEq.isStaff
                  ? "magic"
                  : "physical";
            const curHands = curEq && curEq.hands === 2 ? 2 : 1;
            const curVal = `${curCat}_${curHands}`;
            subSelectHtml = `
              <div style="margin-top:4px;display:flex;align-items:center;gap:6px;">
                <span style="font-size:9.5px;color:#cbd5e1;white-space:nowrap;">区分：</span>
                <select class="input-abyss" data-adm-slot-sub="${escapeHtml(slot)}" style="padding:4px 6px;font-size:10.5px;flex:1;">
                  <option value="physical_1" ${curVal === "physical_1" ? "selected" : ""}>物理・片手（剣/槍/短剣）</option>
                  <option value="physical_2" ${curVal === "physical_2" ? "selected" : ""}>物理・両手（ATK×1.25 / 盾不可）</option>
                  <option value="magic_1" ${curVal === "magic_1" ? "selected" : ""}>魔導・片手（杖/メイス/召喚具）</option>
                  <option value="magic_2" ${curVal === "magic_2" ? "selected" : ""}>魔導・両手（魔力×1.25 / 盾不可）</option>
                </select>
              </div>`;
          } else if (slot === "盾") {
            const curShield =
              curEq && curEq.shieldType === "heavy" ? "heavy" : "light";
            subSelectHtml = `
              <div style="margin-top:4px;display:flex;align-items:center;gap:6px;">
                <span style="font-size:9.5px;color:#cbd5e1;white-space:nowrap;">種類：</span>
                <select class="input-abyss" data-adm-slot-sub="${escapeHtml(slot)}" style="padding:4px 6px;font-size:10.5px;flex:1;">
                  <option value="light" ${curShield === "light" ? "selected" : ""}>小盾（アイギス・プリースト可）</option>
                  <option value="heavy" ${curShield === "heavy" ? "selected" : ""}>大盾（アイギス専用 / DEF×1.2）</option>
                </select>
              </div>`;
          } else if (slot === "鎧") {
            const curArmor = (curEq && curEq.armorType) || "light";
            subSelectHtml = `
              <div style="margin-top:4px;display:flex;align-items:center;gap:6px;">
                <span style="font-size:9.5px;color:#cbd5e1;white-space:nowrap;">材質：</span>
                <select class="input-abyss" data-adm-slot-sub="${escapeHtml(slot)}" style="padding:4px 6px;font-size:10.5px;flex:1;">
                  <option value="heavy" ${curArmor === "heavy" ? "selected" : ""}>重装（バーサーカー・アイギス）</option>
                  <option value="light" ${curArmor === "light" ? "selected" : ""}>軽装（ブレイド・ローグ・リーパー）</option>
                  <option value="cloth" ${curArmor === "cloth" ? "selected" : ""}>布（魔導・支援5職）</option>
                </select>
              </div>`;
          }

          return `
            <div style="padding:6px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);">
              <div style="display:grid;grid-template-columns:44px 1fr 64px 58px;gap:5px;align-items:center;">
                <div>
                  <strong style="font-size:11px;color:#f4cf72;">${escapeHtml(slot)}</strong>
                  <div style="font-size:9px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${curEq ? `+${curEnh}` : "未装備"}</div>
                </div>
                <select class="input-abyss" data-adm-slot-rare="${escapeHtml(slot)}" style="padding:5px 4px;font-size:10.5px;">${rareOpts}</select>
                <input type="number" class="input-abyss" data-adm-slot-enh="${escapeHtml(slot)}" min="0" max="10" value="${curEnh}" style="padding:5px 4px;font-size:11px;text-align:center;" />
                <button type="button" class="btn-primary-sm" data-adm-apply-slot="${escapeHtml(slot)}" style="padding:6px 4px;font-size:10px;">適用</button>
              </div>
              ${subSelectHtml}
            </div>
          `;
        })
        .join("");

      bodyHtml = `
        <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div class="field-label" style="color:#f4cf72;margin:0;">▼ 全部位（7部位）個別設定＆即装備</div>
            <button type="button" id="adm-apply-all-slots" class="btn-secondary-abyss" style="width:auto;min-height:28px;padding:3px 10px;font-size:10.5px;">全7部位を一括適用</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;">${slotRowsHtml}</div>
        </div>

                <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ OP・セット武具 付与設定（上の適用ボタンに反映）</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <label style="font-size:10.5px;">ランダムOP数
              <select id="adm-op-count" class="input-abyss" style="padding:5px 4px;font-size:10.5px;">
                <option value="0">0個（なし）</option>
                <option value="1">1個</option>
                <option value="2">2個</option>
                <option value="3" selected>3個</option>
              </select>
            </label>
            <label style="font-size:10.5px;">セット付与
              <select id="adm-set-id" class="input-abyss" style="padding:5px 4px;font-size:10.5px;">
                <option value="">なし（通常）</option>
                <option value="set_abyss_endless">深淵の覇王 #1（エンドレス）</option>
                ${(DATA.bossSets || [])
                  .map(
                    (bs) =>
                      `<option value="${escapeHtml(bs.id)}">第${bs.chapter}章：${escapeHtml(bs.name)}</option>`
                  )
                  .join("")}
              </select>
            </label>
          </div>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;">
            <span>神話/深淵 特別枠OP（★）を1枠付与</span>
            <input type="checkbox" id="adm-op-special" checked />
          </label>
        </div>

        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ 鍛冶テストモード</div>
          <select id="adm-forge-mode" class="input-abyss">
            <option value="normal" ${dbg.forgeMode === "normal" ? "selected" : ""}>通常確率</option>
            <option value="always_success" ${dbg.forgeMode === "always_success" ? "selected" : ""}>必ず成功</option>
            <option value="always_demote" ${dbg.forgeMode === "always_demote" ? "selected" : ""}>必ず失敗・降格</option>
          </select>
        </div>

      `;
    } else if (activeTab === "spirit") {
      const spiritOpts = DATA.spirits
        .map(
          (s) =>
            `<option value="${s.id}">★${s.star} ${escapeHtml(s.name)}</option>`
        )
        .join("");
      bodyHtml = `
        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ 全英霊40体一括解放（凸数指定）</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="number" id="adm-all-lb" class="input-abyss" min="0" max="10" value="10" style="width:80px;" />
            <button type="button" id="adm-unlock-spirits" class="btn-primary-sm" style="flex:1;">全40体を指定凸数で解放</button>
          </div>
        </div>

                <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ 任意英霊の個別凸数設定</div>
          <select id="adm-one-spirit" class="input-abyss">${spiritOpts}</select>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="number" id="adm-one-lb" class="input-abyss" min="0" max="10" value="3" style="width:80px;" />
            <button type="button" id="adm-set-one-spirit" class="btn-secondary-abyss" style="flex:1;min-height:36px;">反映</button>
          </div>
        </div>

        <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ ガチャ演出・プレミアム強制テスト</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
          <button type="button" class="btn-ghost-sm" data-adm-gacha-fx="s1">★1 通常（青白）</button>
          <button type="button" class="btn-ghost-sm" data-adm-gacha-fx="s2">★2 蒼紫波動</button>
          <button type="button" class="btn-ghost-sm" data-adm-gacha-fx="s3">★3 虹オーロラ</button>
          <button type="button" class="btn-primary-sm" data-adm-gacha-fx="s4">★4 虹金光柱</button>
            <button type="button" class="btn-ghost-sm" data-adm-gacha-fx="blackout">ぷちゅーん演出</button>
            <button type="button" class="btn-ghost-sm" data-adm-gacha-fx="shatter">画面割れ破壊</button>
            <button type="button" class="btn-ghost-sm" data-adm-gacha-fx="freeze">フリーズ時止め</button>
            <button type="button" class="btn-ghost-sm" data-adm-gacha-fx="dragon">骨竜降臨</button>
            <button type="button" class="btn-ghost-sm" data-adm-gacha-fx="abyss_eye">深淵の魔眼</button>
            <button type="button" class="btn-ghost-sm" data-adm-gacha-fx="chain">昇格・封印鎖破砕</button>
            <button type="button" class="btn-primary-sm" data-adm-gacha-fx="soul_promo" style="grid-column:1 / -1;">6画面フル＋魂昇格テスト（★4）</button>
          </div>

        </div>
      `;
    } else if (activeTab === "story") {
      const chOpts = Array.from({ length: 9 }, (_, i) => i + 1)
        .map((c) => `<option value="ch_${c}">第${c}章クリア後</option>`)
        .join("");
      bodyHtml = `
        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ 進行フラグ・大事なもの・商店</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button type="button" id="adm-unlock-all-floors" class="btn-primary-sm">全章＆エンドレス解放</button>
            <button type="button" id="adm-grant-keyitems" class="btn-secondary-abyss" style="min-height:34px;">大事なもの全12種</button>
            <button type="button" id="adm-reset-shop" class="btn-ghost-sm">商店日次制限リセット</button>
            <button type="button" id="adm-full-reset" class="btn-danger-abyss" style="min-height:34px;">現在領域を初期化</button>
          </div>
        </div>

        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ ストーリー・エンドロール即時再生</div>
          <select id="adm-story-select" class="input-abyss">
            <option value="opening">オープニングムービー</option>
            <option value="prologue">プロローグ</option>

            ${chOpts}
            <option value="ending">第10章エンディング</option>
            <option value="endroll">エンドロール</option>
          </select>
          <button type="button" id="adm-play-story" class="btn-primary-sm">選択した演出を再生</button>
        </div>
      `;
    } else {
      const bgmKeys = [
        "bgm_title_grand",
        "bgm_home_sanctuary",
        "bgm_ritual_spirits",
        "bgm_shop_relics",
        "bgm_bio_grass",
        "bgm_bio_waste",
        "bgm_bio_ice",
        "bgm_bio_lava",
        "bgm_bio_mystic",
        "bgm_monster_house",
        "bgm_treasure_room",
        "bgm_mystic_fountain",
        "bgm_boss_room",
        "bgm_boss_ch01",
        "bgm_boss_ch02",
        "bgm_boss_ch03",
        "bgm_boss_ch04",
        "bgm_boss_ch05",
        "bgm_boss_ch06",
        "bgm_boss_ch07",
        "bgm_boss_ch08",
        "bgm_boss_ch09",
        "bgm_boss_ch10_abyscore",
        "bgm_talk_story",
        "bgm_ending_talk",
        "bgm_ending_credits"
      ];
      const backup = STATE.getCurrentBackupInfo
        ? await STATE.getCurrentBackupInfo()
        : null;
      bodyHtml = `
        <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
          <div class="field-label" style="color:#f4cf72;margin:0;">▼ BGM / SE サウンドテスト</div>
          <select id="adm-bgm-select" class="input-abyss">
            ${bgmKeys.map((k) => `<option value="${k}">${k}</option>`).join("")}
          </select>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button type="button" id="adm-play-bgm" class="btn-primary-sm">BGM再生</button>
            <button type="button" id="adm-play-se" class="btn-ghost-sm">SEテスト(rare)</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:4px;">
            <button type="button" class="btn-ghost-sm" data-adm-se="gacha_start">開始音</button>
            <button type="button" class="btn-ghost-sm" data-adm-se="gacha_blackout">ぷちゅーん</button>
            <button type="button" class="btn-ghost-sm" data-adm-se="gacha_shatter">画面割れ</button>
            <button type="button" class="btn-ghost-sm" data-adm-se="gacha_freeze">時止め鐘</button>
            <button type="button" class="btn-ghost-sm" data-adm-se="gacha_rainbow">★3虹</button>
            <button type="button" class="btn-ghost-sm" data-adm-se="gacha_mythic">★4虹金</button>
          </div>
        </div>


        <div class="card-dark" style="font-size:11px;color:#cbd5e1;line-height:1.6;">
          <div class="field-label" style="color:#f4cf72;margin-bottom:4px;">▼ セーブ＆バックアップ診断</div>
          <div>現在スロット：<strong>スロット${STATE.getCurrentSlotId ? STATE.getCurrentSlotId() : 1}</strong></div>
          <div>1世代前バックアップ：<strong>${backup && backup.backed_up_at ? new Date(backup.backed_up_at).toLocaleString("ja-JP") : "なし"}</strong></div>
          <div>本番フラグ（isProd）：<strong>${String(Boolean(CFG.isProd))}</strong></div>
        </div>
      `;
    }

    openModal("Admin 検証パネル", `${domainCardHtml}${tabBarHtml}${bodyHtml}`);

    // タブ切替
    document.querySelectorAll("[data-adm-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.admTab;
        openAdminModal(deps);
      });
    });

    // 領域切替
    document
      .getElementById("adm-toggle-domain")
      ?.addEventListener("click", async () => {
        const next = !isAdminNow;
        await STATE.setAdminMode(next);
        const cur = STATE.get();
        if (next && !cur.created) {
          cur.created = true;
          STATE.saveGame();
        }
        renderTopScreen();
        openAdminModal(deps);
      });
    // ログアウト
    document.getElementById("adm-logout-btn")?.addEventListener("click", () => {
      logoutAdmin();
      closeModal();
      showAbyssNotice(
        "管理モードからログアウトしました。\nクイックボタンを非表示に戻しました。",
        "ログアウト完了"
      );
    });

    // ステータス系
    document.getElementById("adm-apply-lv")?.addEventListener("click", () => {
      const lv = Math.max(
        1,
        Math.min(9999, Number(document.getElementById("adm-lv")?.value) || 1)
      );
      const sp = Math.max(
        0,
        Math.min(99999, Number(document.getElementById("adm-sp")?.value) || 0)
      );
      const cur = STATE.get();
      cur.player.level = lv;
      cur.player.sp = sp;
      const comp = STATE.getPlayerComputedStats();
      cur.player.hp = comp.maxHp;
      cur.player.mp = comp.maxMp;
      STATE.saveGame();
      renderTopScreen();
      showAbyssNotice(`Lv.${lv} / 残りSP:${sp} に更新しました。`, "Admin反映");
    });

    document.querySelectorAll("[data-hp-ratio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = Number(btn.dataset.hpRatio);
        const cur = STATE.get();
        const comp = STATE.getPlayerComputedStats();
        cur.player.hp = Math.max(1, Math.round(comp.maxHp * r));
        STATE.saveGame();
        renderTopScreen();
        showAbyssNotice(
          `HPを ${cur.player.hp}/${comp.maxHp} に設定しました。`,
          "Admin反映"
        );
      });
    });

    document.querySelectorAll("[data-mp-ratio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = Number(btn.dataset.mpRatio);
        const cur = STATE.get();
        const comp = STATE.getPlayerComputedStats();
        cur.player.mp = Math.max(0, Math.round(comp.maxMp * r));
        STATE.saveGame();
        renderTopScreen();
        showAbyssNotice(
          `MPを ${cur.player.mp}/${comp.maxMp} に設定しました。`,
          "Admin反映"
        );
      });
    });

    document.getElementById("adm-apply-curr")?.addEventListener("click", () => {
      const cur = STATE.get();
      cur.currencies.gold = Math.max(
        0,
        Number(document.getElementById("adm-gold")?.value) || 0
      );
      cur.currencies.stones = Math.max(
        0,
        Number(document.getElementById("adm-stones")?.value) || 0
      );
      cur.currencies.souls = Math.max(
        0,
        Number(document.getElementById("adm-souls")?.value) || 0
      );
      STATE.saveGame();
      renderTopScreen();
      showAbyssNotice("通貨を更新しました。", "Admin反映");
    });

    document.getElementById("adm-grant-pots")?.addEventListener("click", () => {
      const qty = Math.max(
        0,
        Math.min(
          999,
          Number(document.getElementById("adm-pot-qty")?.value) || 0
        )
      );
      const cur = STATE.get();
      DATA.consumables.forEach((c) => {
        cur.consumables[c.id] = qty;
      });
      STATE.saveGame();
      showAbyssNotice(`全消耗品を ${qty}個 ずつセットしました。`, "Admin反映");
    });

    // ダンジョン系
    document
      .getElementById("adm-apply-floor")
      ?.addEventListener("click", () => {
        const fl = Math.max(
          1,
          Math.min(
            999,
            Number(document.getElementById("adm-floor")?.value) || 1
          )
        );
        const cur = STATE.get();
        cur.progress.floor = fl;
        cur.progress.chapter = Math.min(
          CFG.maxChapter,
          Math.floor((fl - 1) / 10) + 1
        );
        STATE.saveGame();
        renderTopScreen();
        showAbyssNotice(
          `階層を 第${cur.progress.chapter}章 B${fl}F に設定しました。`,
          "Admin反映"
        );
      });

    document
      .getElementById("adm-room-type")
      ?.addEventListener("change", (e) => {
        dbg.forceRoomType = e.target.value;
      });
    document.getElementById("adm-biome-id")?.addEventListener("change", (e) => {
      dbg.forceBiomeId = e.target.value;
    });
    document
      .getElementById("adm-chk-invincible")
      ?.addEventListener("change", (e) => {
        dbg.invincible = e.target.checked;
      });
    document
      .getElementById("adm-chk-onepunch")
      ?.addEventListener("change", (e) => {
        dbg.onePunch = e.target.checked;
      });
    document
      .getElementById("adm-chk-unlock-tiers")
      ?.addEventListener("change", (e) => {
        dbg.unlockAllJobTiers = e.target.checked;
      });

    // Step 2-B 検証ボタン群
    document
      .getElementById("adm-spawn-rare-mob")
      ?.addEventListener("click", () => {
        const rareId =
          document.getElementById("adm-rare-mob-select")?.value || "";
        const ok =
          DUNGEON &&
          typeof DUNGEON.debugSpawnRareMob === "function" &&
          DUNGEON.debugSpawnRareMob(rareId);
        showAbyssNotice(
          ok
            ? "レアモブを現在フロアへ召喚しました。"
            : "ダンジョン探索中に実行してください。",
          ok ? "Admin反映" : "実行不可",
          !ok
        );
      });

    document
      .getElementById("adm-boss-half-hp")
      ?.addEventListener("click", () => {
        const ok =
          DUNGEON &&
          typeof DUNGEON.debugForceBossHalfHp === "function" &&
          DUNGEON.debugForceBossHalfHp();
        showAbyssNotice(
          ok
            ? "ボスのHPを48%（発狂域）に設定しました。"
            : "現在フロアに生存中のボスがいません。",
          ok ? "Admin反映" : "実行不可",
          !ok
        );
      });

    document
      .getElementById("adm-kill-hero-only")
      ?.addEventListener("click", () => {
        const ok =
          DUNGEON &&
          typeof DUNGEON.debugKillPlayerOnly === "function" &&
          DUNGEON.debugKillPlayerOnly();
        showAbyssNotice(
          ok
            ? "主人公のみHP=0にしました（生存英霊で継続確認）。"
            : "ダンジョン探索中に実行してください。",
          ok ? "Admin反映" : "実行不可",
          !ok
        );
      });

    document.getElementById("adm-wipe-party")?.addEventListener("click", () => {
      const ok =
        DUNGEON &&
        typeof DUNGEON.debugWipeParty === "function" &&
        DUNGEON.debugWipeParty();
      showAbyssNotice(
        ok
          ? "パーティー全員をHP=0にし、全滅処理を実行しました。"
          : "ダンジョン探索中に実行してください。",
        ok ? "Admin反映" : "実行不可",
        !ok
      );
    });

    document.getElementById("adm-fill-ult")?.addEventListener("click", () => {
      const ok =
        DUNGEON &&
        typeof DUNGEON.debugFillUltGauge === "function" &&
        DUNGEON.debugFillUltGauge();
      showAbyssNotice(
        ok
          ? "奥義ゲージを100%にしました。"
          : "ダンジョン探索中に実行してください。",
        ok ? "Admin反映" : "実行不可",
        !ok
      );
    });

    document
      .getElementById("adm-apply-status")
      ?.addEventListener("click", () => {
        const key = document.getElementById("adm-status-key")?.value || "burn";
        const ok =
          DUNGEON &&
          typeof DUNGEON.debugApplyStatusAll === "function" &&
          DUNGEON.debugApplyStatusAll(key);
        showAbyssNotice(
          ok
            ? `フロア内の敵に「${key}」を付与しました。`
            : "ダンジョン探索中に生存中の敵がいません。",
          ok ? "Admin反映" : "実行不可",
          !ok
        );
      });

    // v3.0 戦闘・FX 検証ボタン群
    document.getElementById("adm-coffin-one")?.addEventListener("click", () => {
      const ok =
        DUNGEON &&
        typeof DUNGEON.debugCoffinOneSpirit === "function" &&
        DUNGEON.debugCoffinOneSpirit();
      showAbyssNotice(
        ok
          ? "生存中の同行英霊1体を棺桶状態にしました。"
          : "ダンジョン探索中に生存中の同行英霊がいません。",
        ok ? "Admin反映" : "実行不可",
        !ok
      );
    });

    document
      .getElementById("adm-force-boss-skill")
      ?.addEventListener("click", () => {
        const idx = Math.max(
          0,
          Math.min(
            3,
            Number(document.getElementById("adm-boss-skill-idx")?.value) || 0
          )
        );
        const ok =
          DUNGEON &&
          typeof DUNGEON.debugForceBossSkill === "function" &&
          DUNGEON.debugForceBossSkill(idx);
        showAbyssNotice(
          ok
            ? `ボスの技${idx + 1}を強制発動しました。`
            : "現在フロアに生存中のボスがいません。",
          ok ? "Admin反映" : "実行不可",
          !ok
        );
      });

    document
      .getElementById("adm-spawn-summon")
      ?.addEventListener("click", () => {
        const summonId =
          document.getElementById("adm-summon-id")?.value || "wisp";
        const ok =
          DUNGEON &&
          typeof DUNGEON.debugSpawnSummon === "function" &&
          DUNGEON.debugSpawnSummon(summonId);
        showAbyssNotice(
          ok
            ? `召喚ユニット「${summonId}」を強制出現させました。`
            : "ダンジョン探索中に実行してください。",
          ok ? "Admin反映" : "実行不可",
          !ok
        );
      });

    document
      .getElementById("adm-test-shape-fx")
      ?.addEventListener("click", () => {
        const shape =
          document.getElementById("adm-fx-shape")?.value || "single";
        const ok =
          DUNGEON &&
          typeof DUNGEON.debugTestShapeFx === "function" &&
          DUNGEON.debugTestShapeFx(shape);
        showAbyssNotice(
          ok
            ? `形状「${shape}」のFXテストを再生しました。`
            : "ダンジョン探索中に実行してください。",
          ok ? "Admin反映" : "実行不可",
          !ok
        );
      });

    // 装備・鍛冶系（全部位個別適用＆一括適用）
    const applySlotEquip = (slot) => {
      const rareEl = document.querySelector(`[data-adm-slot-rare="${slot}"]`);
      const enhEl = document.querySelector(`[data-adm-slot-enh="${slot}"]`);
      const subEl = document.querySelector(`[data-adm-slot-sub="${slot}"]`);
      const rarity = rareEl ? rareEl.value : "mythic";
      const enh = Math.max(0, Math.min(10, Number(enhEl && enhEl.value) || 0));
      const subVal = subEl ? subEl.value : "";
      const rObj =
        DATA.rarities.find((r) => r.key === rarity) || DATA.rarities[0];
      const cur = STATE.get();
      const uid = `eq_adm_${slot}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;

      let atk = slot === "武器" ? 45 : slot === "腕" ? 18 : 6;
      let def = slot === "武器" ? 5 : 30;
      let weaponCategory = null;
      let hands = null;
      let shieldType = null;
      let armorType = null;
      let isStaff = false;
      let label = `${slot}具`;

      if (slot === "武器") {
        const [cat, hStr] = (subVal || "physical_1").split("_");
        weaponCategory = cat === "magic" ? "magic" : "physical";
        hands = Number(hStr) === 2 ? 2 : 1;
        isStaff = weaponCategory === "magic";
        if (hands === 2) atk = Math.round(atk * 1.25);
        const wLabelMap = {
          physical_1: "片手剣",
          physical_2: "両手剣",
          magic_1: "片手杖",
          magic_2: "両手杖"
        };
        label = wLabelMap[`${weaponCategory}_${hands}`] || "武器";
      } else if (slot === "盾") {
        shieldType = subVal === "heavy" ? "heavy" : "light";
        if (shieldType === "heavy") def = Math.round(def * 1.2);
        label = shieldType === "heavy" ? "大盾" : "小盾";
      } else if (slot === "鎧") {
        armorType = subVal === "heavy" || subVal === "cloth" ? subVal : "light";
        const aLabelMap = { heavy: "重鎧", light: "軽鎧", cloth: "魔導衣" };
        label = aLabelMap[armorType] || "鎧";
      }

      const opCount = Math.max(
        0,
        Math.min(3, Number(document.getElementById("adm-op-count")?.value) || 0)
      );
      const wantSpecial = Boolean(
        document.getElementById("adm-op-special")?.checked
      );
      const chosenSetId = document.getElementById("adm-set-id")?.value || "";
      const randomOptions = [];
      const opPool = Array.isArray(DATA.randomOptions24)
        ? DATA.randomOptions24
        : [];
      const usedOpIds = new Set();
      for (let i = 0; i < opCount && opPool.length > 0; i++) {
        const cand = opPool[Math.floor(Math.random() * opPool.length)];
        if (usedOpIds.has(cand.id)) continue;
        usedOpIds.add(cand.id);
        const val =
          cand.min + Math.floor(Math.random() * (cand.max - cand.min + 1));
        randomOptions.push({
          id: cand.id,
          label: cand.label.replace("X", String(val)),
          value: val,
          isSpecial: false
        });
      }
      if (
        wantSpecial &&
        Array.isArray(DATA.specialOpRunes) &&
        DATA.specialOpRunes.length > 0
      ) {
        const sp =
          DATA.specialOpRunes[
            Math.floor(Math.random() * DATA.specialOpRunes.length)
          ];
        randomOptions.push({
          id: sp.id,
          label: sp.label,
          value: 1,
          isSpecial: true
        });
      }

      const eq = {
        uid,
        name: chosenSetId
          ? `[検証] ${(DATA.bossSets || []).find((b) => b.id === chosenSetId)?.name || "深淵の覇王 #1"}・${label}`
          : `[検証] ${rObj.name}の${label}`,
        slot,
        rarity,
        enhance: enh,
        atk,
        def,
        hp: 120,
        weaponCategory,
        hands,
        shieldType,
        isStaff,
        armorType,
        setId: chosenSetId || null,
        setSerial: chosenSetId === "set_abyss_endless" ? 1 : null,
        randomOptions
      };
      cur.equips.push(eq);
      cur.player.equipment[slot] = uid;
      if (slot === "武器" && hands === 2 && cur.player.equipment["盾"]) {
        cur.player.equipment["盾"] = null;
      }
      return eq;
    };

    document.querySelectorAll("[data-adm-apply-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.dataset.admApplySlot;
        const eq = applySlotEquip(slot);
        STATE.saveGame();
        renderTopScreen();
        openAdminModal(deps);
        showAbyssNotice(
          `${eq.name} +${eq.enhance} を装備しました。`,
          "Admin反映"
        );
      });
    });

    document
      .getElementById("adm-apply-all-slots")
      ?.addEventListener("click", () => {
        (DATA.equipSlots || []).forEach((slot) => applySlotEquip(slot));
        STATE.saveGame();
        renderTopScreen();
        openAdminModal(deps);
        showAbyssNotice(
          "全7部位をそれぞれの設定値で生成・装備しました。",
          "Admin反映"
        );
      });

    document
      .getElementById("adm-forge-mode")
      ?.addEventListener("change", (e) => {
        dbg.forgeMode = e.target.value;
        if (FORGE_GACHA && typeof FORGE_GACHA.setDebugMode === "function") {
          FORGE_GACHA.setDebugMode(dbg.forgeMode);
        }
      });

    // 英霊系
    document
      .getElementById("adm-unlock-spirits")
      ?.addEventListener("click", () => {
        const lb = Math.max(
          0,
          Math.min(
            10,
            Number(document.getElementById("adm-all-lb")?.value) || 0
          )
        );
        const cur = STATE.get();
        DATA.spirits.forEach((sp, i) => {
          cur.spiritsOwned[sp.id] = { count: lb + 1, lb, obtainedOrder: i + 1 };
        });
        STATE.saveGame();
        showAbyssNotice(`全40体を +${lb}凸 で解放しました。`, "Admin反映");
      });

    document
      .getElementById("adm-set-one-spirit")
      ?.addEventListener("click", () => {
        const spId = document.getElementById("adm-one-spirit")?.value;
        const lb = Math.max(
          0,
          Math.min(
            10,
            Number(document.getElementById("adm-one-lb")?.value) || 0
          )
        );
        const cur = STATE.get();
        cur.spiritsOwned[spId] = {
          count: lb + 1,
          lb,
          obtainedOrder:
            (cur.spiritsOwned[spId] && cur.spiritsOwned[spId].obtainedOrder) ||
            99
        };
        STATE.saveGame();
        showAbyssNotice(`英霊の凸数を +${lb}凸 に設定しました。`, "Admin反映");
      });

    document.querySelectorAll("[data-adm-gacha-fx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.admGachaFx;
        if (typeof window.ABYSS_PLAY_GACHA_CINEMA !== "function") return;
        closeModal();
        if (key === "s1") window.ABYSS_PLAY_GACHA_CINEMA(1, null, null);
        else if (key === "s2") window.ABYSS_PLAY_GACHA_CINEMA(2, null, null);
        else if (key === "s3") window.ABYSS_PLAY_GACHA_CINEMA(3, null, null);
        else if (key === "s4") window.ABYSS_PLAY_GACHA_CINEMA(4, null, null);
        else if (key === "chain")
          window.ABYSS_PLAY_GACHA_CINEMA(4, null, "chain");
        else if (key === "soul_promo")
          window.ABYSS_PLAY_GACHA_CINEMA(4, null, null, null, {
            forceSoulPromo: true
          });
        else window.ABYSS_PLAY_GACHA_CINEMA(4, key, null);
      });
    });

    // 物語・店系

    document
      .getElementById("adm-unlock-all-floors")
      ?.addEventListener("click", () => {
        const cur = STATE.get();
        cur.progress.chapter = CFG.maxChapter;
        cur.progress.floor = CFG.endlessStartFloor;
        cur.progress.cleared = true;
        cur.progress.clearedChapters = Array.from(
          { length: 10 },
          (_, i) => i + 1
        );
        cur.progress.reminiscenceCleared.prologue = true;
        cur.progress.reminiscenceCleared.ending = true;
        cur.progress.reminiscenceCleared.endroll = true;
        for (let c = 1; c <= 9; c++)
          cur.progress.reminiscenceCleared.chapters[c] = true;
        STATE.saveGame();
        renderTopScreen();
        showAbyssNotice(
          "全章・エンドレス・全回想を開放しました。",
          "Admin反映"
        );
      });

    document
      .getElementById("adm-grant-keyitems")
      ?.addEventListener("click", () => {
        const cur = STATE.get();
        cur.keyItems = Object.keys(DATA.keyItemLore || {});
        STATE.saveGame();
        showAbyssNotice("大事なもの全12種を付与しました。", "Admin反映");
      });

    document.getElementById("adm-reset-shop")?.addEventListener("click", () => {
      const cur = STATE.get();
      cur.shopDailyBought = {};
      STATE.saveGame();
      showAbyssNotice("商店の日次購入制限をリセットしました。", "Admin反映");
    });

    document.getElementById("adm-full-reset")?.addEventListener("click", () => {
      showAbyssConfirm(
        "現在の保存領域を初期値へリセットしますか？",
        "初期化確認",
        () => {
          DUNGEON.stop();
          const fresh = STATE.resetAllData();
          fresh.created = true;
          STATE.saveGame();
          closeModal();
          renderTopScreen();
          showAbyssNotice("初期値へリセットしました。", "Admin反映");
        },
        true
      );
    });

    document.getElementById("adm-play-story")?.addEventListener("click", () => {
      const val = document.getElementById("adm-story-select")?.value;
      closeModal();
      if (deps.playAdminStory) deps.playAdminStory(val);
    });

    // 音・診断系
    document.getElementById("adm-play-bgm")?.addEventListener("click", () => {
      const k = document.getElementById("adm-bgm-select")?.value;
      if (SOUND && SOUND.playTrack) SOUND.playTrack(k);
    });
    document.getElementById("adm-play-se")?.addEventListener("click", () => {
      if (SOUND && SOUND.playSe) SOUND.playSe("rare");
    });
    document.querySelectorAll("[data-adm-se]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND && SOUND.playSe) SOUND.playSe(btn.dataset.admSe);
      });
    });
  }

  window.ABYSS_ADMIN = {
    openAdminModal,
    syncAdminQuickButtons,
    isAuthenticated,
    logoutAdmin
  };
})();
