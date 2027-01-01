/* =========================================================
   abyss -深淵のダンジョン- 装備・かばん・鍛冶・一括分解・英霊商店UI (v3.0)
   ※main.js 分割（3/5）：装備管理 / かばん / 鍛冶（強化・分解・再抽選） / 欠片クラフト / 一括分解 / 英霊商店
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  const FORGE_GACHA = window.ABYSS_FORGE_GACHA;
  const SOUND = window.ABYSS_SOUND;

  let activeEquipTarget = "player";
  let activeEquipHideEquipped = true;
  let activeEquipSlotFilter = "all";
  let activeEquipSort = "rarity";
  let activeForgeTarget = "player";
  let activeForgeSort = "rarity";
  let activeBagTab = "consumables";
  let selectedKeyItemName = null;

  let bulkDecompSlots = new Set(DATA.equipSlots);
  let bulkDecompRarities = new Set(["common", "uncommon"]);

  function core() {
    return window.ABYSS_UI_CORE;
  }
  function party() {
    return window.ABYSS_UI_PARTY;
  }
  function dungeon() {
    return window.ABYSS_DUNGEON;
  }

  function openEquipModal() {
    const C = core();
    const P = party();
    const DNG = dungeon();
    const { escapeHtml, openModal, showAbyssNotice } = C;

    const onDungeonNow = Boolean(
      document.getElementById("screen-dungeon")?.classList.contains("active")
    );
    if (onDungeonNow && DNG && typeof DNG.setPaused === "function") {
      DNG.setPaused(true);
    }
    const targets = P.getActiveMemberTargets();
    const curTarget =
      targets.find((t) => t.key === activeEquipTarget) || targets[0];
    activeEquipTarget = curTarget.key;
    const st = STATE.get();

    const targetTabs = targets
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${t.key === activeEquipTarget ? "active" : ""}" data-eq-target="${t.key}">${escapeHtml(t.label)}</button>`
      )
      .join("");

    const renderEquipOpsHtml = (eq) => {
      if (!eq || !Array.isArray(eq.randomOptions) || !eq.randomOptions.length) {
        return "";
      }
      return `<div style="display:flex;flex-direction:column;gap:2px;margin-top:3px;padding-top:3px;border-top:1px solid rgba(255,255,255,0.08);">
        ${eq.randomOptions
          .map(
            (op) =>
              `<div style="font-size:9.5px;color:${op.isSpecial ? "#fde047" : "#a5b4fc"};">${op.isSpecial ? "★ " : "・"}${escapeHtml(op.label)}</div>`
          )
          .join("")}
      </div>`;
    };

    const slotsHtml = DATA.equipSlots
      .map((slot) => {
        const uid = curTarget.eqMap[slot];
        const item = STATE.getEquipByUid(uid);
        const rObj = item
          ? DATA.rarities.find((r) => r.key === item.rarity) || DATA.rarities[0]
          : null;
        const isLocked = Boolean(item && item.is_locked);
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <div style="min-width:0;flex:1;">
            <small style="color:#94a3b8;">${slot}</small>
            <div>
              <strong style="color:${rObj ? rObj.color : "#94a3b8"};">${item ? escapeHtml(item.name) + (item.enhance ? ` +${item.enhance}` : "") : "未装備"}</strong>
              ${item ? `<div style="font-size:10px;color:#cbd5e1;">攻+${item.atk} 防+${item.def} HP+${item.hp}</div>` : ""}
              ${item ? renderEquipOpsHtml(item) : ""}
            </div>
          </div>
          ${
            item
              ? `<div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">
                  <button type="button" class="btn-ghost-sm" data-eq-lock="${item.uid}" title="保護ロック" style="padding:5px 7px;color:${isLocked ? "#facc15" : "#64748b"};border-color:${isLocked ? "rgba(250,204,21,0.65)" : "rgba(255,255,255,0.16)"};">${isLocked ? "★" : "☆"}</button>
                  <button type="button" class="btn-ghost-sm" data-unequip-slot="${slot}">外す</button>
                </div>`
              : ""
          }
        </div>`;
      })
      .join("");

    const allEquippedSet = new Set();
    Object.values(st.player.equipment || {}).forEach(
      (u) => u && allEquippedSet.add(u)
    );
    Object.values(st.spiritEquips || {}).forEach((map) => {
      Object.values(map || {}).forEach((u) => u && allEquippedSet.add(u));
    });

    const rarityRankMap = {
      mythic: 6,
      legendary: 5,
      epic: 4,
      rare: 3,
      uncommon: 2,
      common: 1
    };

    const filteredEquips = (st.equips || [])
      .filter((eq) => {
        if (activeEquipHideEquipped && allEquippedSet.has(eq.uid)) return false;
        if (
          activeEquipSlotFilter !== "all" &&
          eq.slot !== activeEquipSlotFilter
        )
          return false;
        return true;
      })
      .sort((a, b) => {
        if (activeEquipSort === "enhance") {
          return (b.enhance || 0) - (a.enhance || 0);
        }
        if (activeEquipSort === "atk") {
          return (b.atk || 0) - (a.atk || 0);
        }
        if (activeEquipSort === "def") {
          return (b.def || 0) - (a.def || 0);
        }
        const ra = rarityRankMap[a.rarity] || 0;
        const rb = rarityRankMap[b.rarity] || 0;
        if (rb !== ra) return rb - ra;
        return (b.enhance || 0) - (a.enhance || 0);
      });

    const slotFilterBtns = [
      { key: "all", label: "全部位" },
      ...DATA.equipSlots.map((sl) => ({ key: sl, label: sl }))
    ]
      .map(
        (f) =>
          `<button type="button" class="tab-btn ${activeEquipSlotFilter === f.key ? "active" : ""}" style="padding:5px 4px;font-size:10px;" data-eq-slot-filter="${f.key}">${escapeHtml(f.label)}</button>`
      )
      .join("");

    const invHtml = filteredEquips
      .map((eq) => {
        const rObj =
          DATA.rarities.find((r) => r.key === eq.rarity) || DATA.rarities[0];
        const isEq = allEquippedSet.has(eq.uid);
        const isLocked = Boolean(eq.is_locked);
        return `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:6px;${isEq ? "border-color:rgba(228,190,106,0.45);" : isLocked ? "border-color:rgba(250,204,21,0.55);" : ""}">
          <div style="min-width:0;flex:1;">
            <strong style="color:${rObj.color};">${escapeHtml(eq.name)}</strong> ${eq.enhance ? `+${eq.enhance}` : ""} <small>[${eq.slot} / ${rObj.name}]</small>
            ${isEq ? '<span style="font-size:9px;background:#f4cf72;color:#141008;font-weight:800;padding:1px 5px;border-radius:4px;margin-left:4px;">装備中</span>' : ""}
            <div style="font-size:10px;color:#94a3b8;">攻+${eq.atk} 防+${eq.def} HP+${eq.hp}</div>
            ${renderEquipOpsHtml(eq)}
          </div>
          <div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">
            <button type="button" class="btn-ghost-sm" data-eq-lock="${eq.uid}" title="保護ロック" style="padding:5px 7px;color:${isLocked ? "#facc15" : "#64748b"};border-color:${isLocked ? "rgba(250,204,21,0.65)" : "rgba(255,255,255,0.16)"};">${isLocked ? "★" : "☆"}</button>
            <button type="button" class="btn-primary-sm" data-equip-uid="${eq.uid}">装備</button>
          </div>
        </div>`;
      })
      .join("");

    openModal(
      "装備管理",
      `
      <div class="tab-bar">${targetTabs}</div>
      ${slotsHtml}
      <div class="field-label" style="margin-top:8px;color:#f4cf72;">▼ 所持装備一覧（絞り込み・並び替え）</div>
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeEquipHideEquipped ? "active" : ""}" data-eq-hide="1">未装備のみ</button>
        <button type="button" class="tab-btn ${!activeEquipHideEquipped ? "active" : ""}" data-eq-hide="0">すべて表示</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
        ${slotFilterBtns}
      </div>
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeEquipSort === "rarity" ? "active" : ""}" data-eq-sort="rarity">レアリティ順</button>
        <button type="button" class="tab-btn ${activeEquipSort === "enhance" ? "active" : ""}" data-eq-sort="enhance">強化値順</button>
        <button type="button" class="tab-btn ${activeEquipSort === "atk" ? "active" : ""}" data-eq-sort="atk">攻撃順</button>
        <button type="button" class="tab-btn ${activeEquipSort === "def" ? "active" : ""}" data-eq-sort="def">防御順</button>
      </div>
      ${invHtml || '<div class="card-dark" style="color:#94a3b8;">該当する装備がありません。</div>'}
    `
    );

    document.querySelectorAll("[data-eq-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeEquipTarget = btn.dataset.eqTarget;
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-eq-hide]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeEquipHideEquipped = btn.dataset.eqHide === "1";
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-eq-slot-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeEquipSlotFilter = btn.dataset.eqSlotFilter;
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-eq-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeEquipSort = btn.dataset.eqSort;
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-unequip-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        curTarget.eqMap[btn.dataset.unequipSlot] = null;
        STATE.saveGame();
        P.renderTopScreen();
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-eq-lock]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const eq = STATE.getEquipByUid(btn.dataset.eqLock);
        if (!eq) return;
        eq.is_locked = !eq.is_locked;
        if (SOUND) SOUND.playSe("click");
        STATE.saveGame();
        openEquipModal();
      });
    });

    document.querySelectorAll("[data-equip-uid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.equipUid;
        const eq = STATE.getEquipByUid(uid);
        if (!eq) return;

        const targetJob =
          curTarget.key === "player"
            ? STATE.getJob(st.player.jobId)
            : (() => {
                const sp = DATA.spirits.find((s) => s.id === curTarget.key);
                return STATE.getJob(sp ? sp.jobId : "blade");
              })();

        if (eq.slot === "武器") {
          const wCat = eq.weaponCategory || (eq.isStaff ? "magic" : null);
          if (
            wCat &&
            targetJob.weaponCategory &&
            wCat !== targetJob.weaponCategory
          ) {
            const reqLabel =
              targetJob.weaponCategory === "magic" ? "魔導武器" : "物理武器";
            showAbyssNotice(
              `${targetJob.name}は${reqLabel}のみ装備できます。`,
              "装備制限",
              true
            );
            return;
          }
        } else if (eq.slot === "盾") {
          const curWeapon = STATE.getEquipByUid(curTarget.eqMap["武器"]);
          if (curWeapon && curWeapon.hands === 2) {
            showAbyssNotice(
              "両手武器を装備中は盾を装備できません。\n先に片手武器へ変更するか、武器を外してください。",
              "装備制限",
              true
            );
            return;
          }
          if (eq.shieldType === "heavy") {
            if (!targetJob.allowHeavyShield) {
              showAbyssNotice(
                "大盾はアイギスナイト系統のみ装備できます。",
                "装備制限",
                true
              );
              return;
            }
          } else {
            if (!targetJob.allowLightShield && !targetJob.allowShield) {
              showAbyssNotice(
                `${targetJob.name}は盾を装備できません。（アイギス・プリーストのみ可）`,
                "装備制限",
                true
              );
              return;
            }
          }
        } else if (eq.slot === "鎧") {
          if (
            eq.armorType &&
            targetJob.armorType &&
            eq.armorType !== targetJob.armorType
          ) {
            const armorLabelMap = {
              heavy: "重装",
              light: "軽装",
              cloth: "布"
            };
            showAbyssNotice(
              `${targetJob.name}は「${armorLabelMap[targetJob.armorType] || targetJob.armorType}」の鎧のみ装備できます。`,
              "装備制限",
              true
            );
            return;
          }
        }

        STATE.unequipFromAll(uid);
        curTarget.eqMap[eq.slot] = uid;
        if (eq.slot === "武器" && eq.hands === 2 && curTarget.eqMap["盾"]) {
          curTarget.eqMap["盾"] = null;
          showAbyssNotice(
            "両手武器を装備したため、装備中の盾を自動で外しました。",
            "盾の自動解除"
          );
        }
        STATE.saveGame();
        P.renderTopScreen();
        openEquipModal();
      });
    });
  }

  function openBagModal(inDungeonMode) {
    const C = core();
    const DNG = dungeon();
    const { escapeHtml, formatConsumableEffect, openModal } = C;
    const st = STATE.get();
    if (inDungeonMode && DNG && typeof DNG.setPaused === "function") {
      DNG.setPaused(true);
    }
    const keyItems = st.keyItems || [];

    if (keyItems.length && !keyItems.includes(selectedKeyItemName)) {
      selectedKeyItemName = keyItems[0];
    }

    let bodyHtml = "";
    if (activeBagTab === "consumables") {
      bodyHtml = DATA.consumables
        .map((c) => {
          const cnt = st.consumables[c.id] || 0;
          return `
          <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong>${escapeHtml(c.name)}</strong> ×${cnt}
              <div style="font-size:10px;color:#94a3b8;">効果：${escapeHtml(formatConsumableEffect(c))}</div>
            </div>
            ${inDungeonMode && cnt > 0 && c.type !== "revive" ? `<button type="button" class="btn-primary-sm" data-use-pot="${c.id}">使用</button>` : ""}
          </div>`;
        })
        .join("");
    } else if (activeBagTab === "key") {
      const selLore = selectedKeyItemName
        ? DATA.keyItemLore[selectedKeyItemName] || {
            subtitle: "大事なもの",
            story: "詳細は不明です。"
          }
        : null;
      const detailBoxHtml = selectedKeyItemName
        ? `
        <div class="card-dark" style="border:1.5px solid #e4be6a;background:rgba(28,24,46,0.95);">
          <div style="font-size:10px;color:#e4be6a;font-weight:700;">${escapeHtml(selLore.subtitle)}</div>
          <strong style="display:block;font-size:14px;color:#fff;margin:2px 0 6px;">${escapeHtml(selectedKeyItemName)}</strong>
          <p style="font-size:11.5px;color:#e2e8f0;line-height:1.6;">${escapeHtml(selLore.story)}</p>
        </div>`
        : `<div class="card-dark" style="color:#94a3b8;">項目をタップすると詳細が表示されます。</div>`;

      const listHtml = keyItems
        .map((k) => {
          const lore = DATA.keyItemLore[k] || { subtitle: "大事なもの" };
          const isSel = k === selectedKeyItemName;
          return `
          <div class="card-dark" style="cursor:pointer;${isSel ? "border-color:#e4be6a;background:rgba(228,190,106,0.14);" : ""}" data-key-item="${escapeHtml(k)}">
            <strong>${escapeHtml(k)}</strong>
            <div style="font-size:10px;color:#e4be6a;">${escapeHtml(lore.subtitle)}</div>
          </div>`;
        })
        .join("");

      bodyHtml = `${detailBoxHtml}<div style="display:flex;flex-direction:column;gap:6px;">${listHtml || "<p>大事なものはまだありません。</p>"}</div>`;
    } else {
      bodyHtml =
        (st.equips || [])
          .map(
            (eq) => `
          <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong>${escapeHtml(eq.name)}</strong> ${eq.enhance ? `+${eq.enhance}` : ""} <small>[${escapeHtml(eq.slot)}]</small>
              <div style="font-size:10px;color:#94a3b8;">攻+${eq.atk} 防+${eq.def} HP+${eq.hp}</div>
            </div>
          </div>`
          )
          .join("") || "<p>所持している装備はありません。</p>";
    }

    openModal(
      "かばん",
      `
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeBagTab === "consumables" ? "active" : ""}" data-bag-tab="consumables">消耗品</button>
        <button type="button" class="tab-btn ${activeBagTab === "key" ? "active" : ""}" data-bag-tab="key">大事なもの</button>
        <button type="button" class="tab-btn ${activeBagTab === "equips" ? "active" : ""}" data-bag-tab="equips">装備</button>
      </div>
      ${bodyHtml}
    `
    );

    document.querySelectorAll("[data-bag-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBagTab = btn.dataset.bagTab;
        openBagModal(inDungeonMode);
      });
    });

    document.querySelectorAll("[data-use-pot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        DNG?.useConsumableInDungeon(btn.dataset.usePot);
        openBagModal(true);
      });
    });

    document.querySelectorAll("[data-key-item]").forEach((el) => {
      el.addEventListener("click", () => {
        selectedKeyItemName = el.dataset.keyItem;
        openBagModal(inDungeonMode);
      });
    });
  }

  function openForgeModal() {
    const C = core();
    const P = party();
    const { escapeHtml, openModal, showAbyssConfirm, showAbyssNotice } = C;
    const st = STATE.get();
    const targets = P.getActiveMemberTargets();
    const curTarget =
      targets.find((t) => t.key === activeForgeTarget) || targets[0];
    activeForgeTarget = curTarget.key;

    const targetTabs = targets
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${t.key === activeForgeTarget ? "active" : ""}" data-fg-target="${t.key}">${escapeHtml(t.label)}</button>`
      )
      .join("");

    const allEquippedSet = new Set();
    Object.values(st.player.equipment || {}).forEach(
      (u) => u && allEquippedSet.add(u)
    );
    Object.values(st.spiritEquips || {}).forEach((map) => {
      Object.values(map || {}).forEach((u) => u && allEquippedSet.add(u));
    });

    const rarityRankMap = {
      mythic: 6,
      legendary: 5,
      epic: 4,
      rare: 3,
      uncommon: 2,
      common: 1
    };

    const renderEquipRow = (eq, slotLabel, isEquipped) => {
      const rule = CFG.forge.levels[eq.enhance + 1];
      const rObj =
        DATA.rarities.find((r) => r.key === eq.rarity) || DATA.rarities[0];
      const isLocked = Boolean(eq.is_locked);
      const boxStyle = isEquipped
        ? "display:flex;flex-direction:column;gap:5px;border:1.5px solid #e4be6a;background:linear-gradient(135deg,rgba(228,190,106,0.18) 0%,rgba(24,28,48,0.95) 100%);"
        : isLocked
          ? "display:flex;flex-direction:column;gap:5px;border:1px solid rgba(250,204,21,0.55);"
          : "display:flex;flex-direction:column;gap:5px;";
      const badgeHtml = isEquipped
        ? `<span style="display:inline-block;font-size:9px;font-weight:800;color:#141008;background:#f4cf72;padding:1px 6px;border-radius:5px;margin-left:4px;">装備中</span>`
        : "";
      const opsHtml =
        Array.isArray(eq.randomOptions) && eq.randomOptions.length
          ? `<div style="display:flex;flex-direction:column;gap:3px;border-top:1px solid rgba(255,255,255,0.08);padding-top:4px;">
              ${eq.randomOptions
                .map(
                  (op, opIdx) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10px;">
                    <span style="color:${op.isSpecial ? "#fde047" : "#a5b4fc"};">${op.isSpecial ? "★ " : "・"}${escapeHtml(op.label)}</span>
                    ${
                      op.isSpecial
                        ? `<span style="font-size:9px;color:#94a3b8;">特別枠</span>`
                        : `<button type="button" class="btn-ghost-sm" data-forge-reroll="${eq.uid}" data-op-idx="${opIdx}" style="padding:1px 6px;font-size:9.5px;">再抽選(石15)</button>`
                    }
                  </div>`
                )
                .join("")}
            </div>`
          : "";
      return `
      <div class="card-dark" style="${boxStyle}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
          <div style="min-width:0;flex:1;">
            <div style="font-size:10px;color:${isEquipped ? "#f4cf72" : "#94a3b8"};">${escapeHtml(slotLabel)} / <span style="color:${rObj.color};">${escapeHtml(rObj.name)}</span></div>
            <div style="margin-top:1px;">
              <strong style="color:${rObj.color};">${escapeHtml(eq.name)} +${eq.enhance}</strong>${badgeHtml}
            </div>
            <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">
              攻+${eq.atk} 防+${eq.def} HP+${eq.hp} ｜ ${rule ? `次：石${rule.stones} / ${rule.gold}G（${rule.success}%）` : "最大強化"}
            </div>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;align-items:center;">
            <button type="button" class="btn-ghost-sm" data-forge-lock="${eq.uid}" title="保護ロック" style="padding:5px 7px;color:${isLocked ? "#facc15" : "#64748b"};border-color:${isLocked ? "rgba(250,204,21,0.65)" : "rgba(255,255,255,0.16)"};">${isLocked ? "★" : "☆"}</button>
            ${rule ? `<button type="button" class="btn-primary-sm" data-forge-enh="${eq.uid}">強化</button>` : ""}
            <button type="button" class="btn-ghost-sm" data-forge-dec="${eq.uid}" ${isLocked ? "disabled style='opacity:0.35;cursor:not-allowed;'" : ""}>分解</button>
          </div>
        </div>
        ${opsHtml}
      </div>`;
    };

    const equippedSlotsHtml = DATA.equipSlots
      .map((slot) => {
        const uid = curTarget.eqMap[slot];
        const eq = STATE.getEquipByUid(uid);
        if (!eq) {
          return `
          <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;opacity:0.55;">
            <div>
              <div style="font-size:10px;color:#94a3b8;">${escapeHtml(slot)}</div>
              <div style="font-size:11px;color:#94a3b8;">未装備</div>
            </div>
          </div>`;
        }
        return renderEquipRow(eq, slot, true);
      })
      .join("");

    const unequippedList = st.equips
      .filter((eq) => !allEquippedSet.has(eq.uid))
      .sort((a, b) => {
        if (activeForgeSort === "enhance") {
          return (b.enhance || 0) - (a.enhance || 0);
        }
        if (activeForgeSort === "slot") {
          const sa = DATA.equipSlots.indexOf(a.slot);
          const sb = DATA.equipSlots.indexOf(b.slot);
          if (sa !== sb) return sa - sb;
        }
        const ra = rarityRankMap[a.rarity] || 0;
        const rb = rarityRankMap[b.rarity] || 0;
        if (rb !== ra) return rb - ra;
        return (b.enhance || 0) - (a.enhance || 0);
      });

    const unequippedHtml = unequippedList
      .map((eq) => renderEquipRow(eq, `未装備 [${eq.slot}]`, false))
      .join("");

    openModal(
      "鍛冶（強化・分解）",
      `
      <div class="sticky-top-bar">
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:8px 10px;border-color:rgba(103,212,255,0.4);">
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <span>錬成石：<strong style="color:#67d4ff;font-size:13px;">${st.currencies.stones}個</strong></span>
            <span>欠片：<strong style="color:#c084fc;font-size:13px;">${st.currencies.abyssShards || 0}個</strong></span>
            <span>G：<strong style="color:#f4cf72;font-size:13px;">${st.currencies.gold}G</strong></span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="btn-open-shard-craft" class="btn-primary-sm" style="font-size:11px;">欠片クラフト</button>
            <button type="button" id="btn-open-bulk-decomp" class="btn-secondary-abyss" style="width:auto;min-height:30px;padding:4px 10px;font-size:11px;">まとめて一括分解</button>
          </div>
        </div>
        <div class="tab-bar" style="margin-bottom:0;">${targetTabs}</div>
      </div>

      <div class="field-label" style="color:#f4cf72;margin-top:2px;">▼ ${escapeHtml(curTarget.label)} の装備中スロット</div>
      ${equippedSlotsHtml}
      <div class="field-label" style="margin-top:8px;">▼ 未装備の所持武具一覧（☆タップでお気に入り保護）</div>
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeForgeSort === "rarity" ? "active" : ""}" data-fg-sort="rarity">レアリティ順</button>
        <button type="button" class="tab-btn ${activeForgeSort === "enhance" ? "active" : ""}" data-fg-sort="enhance">強化値順</button>
        <button type="button" class="tab-btn ${activeForgeSort === "slot" ? "active" : ""}" data-fg-sort="slot">部位順</button>
      </div>
      ${unequippedHtml || '<div class="card-dark" style="color:#94a3b8;">未装備の武具はありません。</div>'}
    `
    );
    document
      .querySelector("#modal-backdrop .modal-window")
      ?.classList.add("forge-bg-active");

    document.querySelectorAll("[data-fg-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeForgeTarget = btn.dataset.fgTarget;
        openForgeModal();
      });
    });
    document.querySelectorAll("[data-fg-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeForgeSort = btn.dataset.fgSort;
        openForgeModal();
      });
    });
    document.querySelectorAll("[data-forge-lock]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const eq = STATE.getEquipByUid(btn.dataset.forgeLock);
        if (!eq) return;
        eq.is_locked = !eq.is_locked;
        if (SOUND) SOUND.playSe("click");
        STATE.saveGame();
        openForgeModal();
      });
    });
    document.querySelectorAll("[data-forge-enh]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.forgeEnh;
        const eq = STATE.getEquipByUid(uid);
        if (!eq) return;
        const nextRule = CFG.forge.levels[(eq.enhance || 0) + 1];
        const execEnhance = () => {
          const res = FORGE_GACHA.enhanceEquip(uid);
          const isFail =
            res.status === "demote" || res.status === "fail" || !res.ok;
          showAbyssNotice(
            res.msg,
            isFail ? "鍛冶・強化結果" : "鍛冶・強化成功！",
            isFail
          );
          STATE.saveGame();
          P.renderTopScreen();
          openForgeModal();
        };
        if (nextRule && nextRule.demote > 0) {
          showAbyssConfirm(
            `${eq.name} +${eq.enhance} を +${eq.enhance + 1} へ強化しますか？\n（成功:${nextRule.success}% / 降格リスク:${nextRule.demote}%）`,
            "高段階強化の確認",
            execEnhance,
            true
          );
        } else {
          execEnhance();
        }
      });
    });

    document.querySelectorAll("[data-forge-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.forgeDec;
        const eq = STATE.getEquipByUid(uid);
        if (!eq) return;
        if (eq.is_locked) {
          showAbyssNotice(
            `${eq.name}は保護ロック中のため分解できません。`,
            "保護中",
            true
          );
          return;
        }
        const isEqNow = allEquippedSet.has(uid);
        const warnPrefix = isEqNow ? "⚠️ 現在装備中の武具です！\n" : "";
        showAbyssConfirm(
          `${warnPrefix}${eq.name}${eq.enhance ? ` +${eq.enhance}` : ""} を分解しますか？\n（この操作は取り消せません）`,
          "装備分解の確認",
          () => {
            const res = FORGE_GACHA.decomposeEquip(uid);
            if (res && !res.blocked) {
              showAbyssNotice(
                `${res.name}を分解しました。\n獲得：錬成石 +${res.gainedStones}個 / ${res.gainedGold}G`,
                "装備分解完了"
              );
            }
            STATE.saveGame();
            P.renderTopScreen();
            openForgeModal();
          },
          true
        );
      });
    });

    document
      .getElementById("btn-open-bulk-decomp")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openBulkDecomposeModal();
      });

    document
      .getElementById("btn-open-shard-craft")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openShardCraftModal();
      });

    document.querySelectorAll("[data-forge-reroll]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.forgeReroll;
        const opIdx = Number(btn.dataset.opIdx) || 0;
        if (!FORGE_GACHA || typeof FORGE_GACHA.rerollEquipOption !== "function")
          return;
        const res = FORGE_GACHA.rerollEquipOption(uid, opIdx);
        showAbyssNotice(res.msg, res.ok ? "再鍛造完了" : "再鍛造不可", !res.ok);
        if (res.ok) {
          STATE.saveGame();
          P.renderTopScreen();
          openForgeModal();
        }
      });
    });
  }

  function openShardCraftModal() {
    const C = core();
    const P = party();
    const { escapeHtml, openModal, showAbyssNotice } = C;
    const st = STATE.get();
    const shards = st.currencies.abyssShards || 0;
    const slotBtns = (DATA.equipSlots || [])
      .map(
        (sl) =>
          `<button type="button" class="btn-primary-sm" data-craft-slot="${escapeHtml(sl)}" ${shards >= 5 ? "" : "disabled"}>${escapeHtml(sl)}（5個）</button>`
      )
      .join("");
    openModal(
      "深淵の欠片クラフト",
      `
      <div class="card-dark" style="text-align:center;">
        <div>所持 深淵の欠片：<strong style="color:#c084fc;font-size:15px;">${shards}個</strong></div>
        <div style="font-size:10.5px;color:#cbd5e1;margin-top:4px;">5個消費で、現在の最高到達階層に応じた最新連番「深淵の覇王 #N」セット武具を確定生成します。</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">${slotBtns}</div>
      <div style="margin-top:8px;"><button type="button" id="btn-craft-back" class="btn-ghost-abyss">◀ 鍛冶へ戻る</button></div>
      `,
      { onBack: () => openForgeModal() }
    );

    document
      .getElementById("btn-craft-back")
      ?.addEventListener("click", () => openForgeModal());
    document.querySelectorAll("[data-craft-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (
          !FORGE_GACHA ||
          typeof FORGE_GACHA.craftAbyssSetEquip !== "function"
        )
          return;
        const res = FORGE_GACHA.craftAbyssSetEquip(btn.dataset.craftSlot);
        showAbyssNotice(
          res.msg,
          res.ok ? "クラフト完了！" : "クラフト不可",
          !res.ok
        );
        if (res.ok) {
          STATE.saveGame();
          P.renderTopScreen();
          openShardCraftModal();
        }
      });
    });
  }

  function openBulkDecomposeModal() {
    const C = core();
    const P = party();
    const { escapeHtml, openModal, showAbyssConfirm, showAbyssNotice } = C;
    const st = STATE.get();
    const allEquippedSet = new Set();
    Object.values(st.player.equipment || {}).forEach(
      (u) => u && allEquippedSet.add(u)
    );
    Object.values(st.spiritEquips || {}).forEach((map) => {
      Object.values(map || {}).forEach((u) => u && allEquippedSet.add(u));
    });

    const targets = (st.equips || []).filter(
      (eq) =>
        !allEquippedSet.has(eq.uid) &&
        !eq.is_locked &&
        bulkDecompSlots.has(eq.slot) &&
        bulkDecompRarities.has(eq.rarity)
    );

    let estStones = 0;
    let estGold = 0;
    targets.forEach((eq) => {
      const rObj =
        DATA.rarities.find((r) => r.key === eq.rarity) || DATA.rarities[0];
      estStones += Math.max(
        1,
        Math.round((2 + (eq.enhance || 0) * 2) * rObj.mult)
      );
      estGold += Math.max(
        20,
        Math.round((40 + (eq.enhance || 0) * 50) * rObj.mult)
      );
    });

    const slotBtnsHtml = DATA.equipSlots
      .map((sl) => {
        const on = bulkDecompSlots.has(sl);
        return `<button type="button" class="tab-btn ${on ? "active" : ""}" data-bulk-slot="${escapeHtml(sl)}">${escapeHtml(sl)}</button>`;
      })
      .join("");

    const rareBtnsHtml = DATA.rarities
      .map((r) => {
        const on = bulkDecompRarities.has(r.key);
        return `<button type="button" class="tab-btn ${on ? "active" : ""}" style="${on ? `border-color:${r.color};color:${r.color};` : ""}" data-bulk-rare="${r.key}">${escapeHtml(r.name)}</button>`;
      })
      .join("");

    openModal(
      "一括分解（部位・レア度選択）",
      `
      <div class="sticky-top-bar">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="font-size:11px;color:#cbd5e1;">※装備中・★保護中は自動で除外されます</span>
          <button type="button" id="btn-bulk-back-forge" class="btn-ghost-sm">◀ 鍛冶へ戻る</button>
        </div>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="field-label" style="margin:0;color:#f4cf72;">▼ 分解する部位を選択</span>
          <div style="display:flex;gap:4px;">
            <button type="button" id="btn-bulk-slot-all" class="btn-ghost-sm">全選択</button>
            <button type="button" id="btn-bulk-slot-none" class="btn-ghost-sm">解除</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">${slotBtnsHtml}</div>
      </div>

      <div class="card-dark" style="display:flex;flex-direction:column;gap:8px;">
        <span class="field-label" style="margin:0;color:#f4cf72;">▼ 分解するレア度を選択</span>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;">${rareBtnsHtml}</div>
      </div>

      <div class="card-dark" style="border-color:rgba(244,207,114,0.5);text-align:center;">
        <div style="font-size:12px;color:#e2e8f0;">分解対象：<strong style="font-size:16px;color:#f4cf72;">${targets.length} 件</strong></div>
        <div style="font-size:11px;color:#94a3b8;margin-top:4px;">
          獲得予定：錬成石 <strong style="color:#67d4ff;">+${estStones}個</strong> ／ <strong style="color:#f4cf72;">+${estGold}G</strong>
        </div>
        <button type="button" id="btn-exec-bulk-decomp" class="btn-danger-abyss" style="margin-top:10px;min-height:44px;font-size:13px;" ${targets.length > 0 ? "" : "disabled"}>
          選択した ${targets.length} 件を一括分解する
        </button>
      </div>
    `,
      { fixedHeight: true, onBack: () => openForgeModal() }
    );

    document
      .getElementById("btn-bulk-back-forge")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openForgeModal();
      });

    document
      .getElementById("btn-bulk-slot-all")
      ?.addEventListener("click", () => {
        bulkDecompSlots = new Set(DATA.equipSlots);
        openBulkDecomposeModal();
      });

    document
      .getElementById("btn-bulk-slot-none")
      ?.addEventListener("click", () => {
        bulkDecompSlots = new Set();
        openBulkDecomposeModal();
      });

    document.querySelectorAll("[data-bulk-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sl = btn.dataset.bulkSlot;
        if (bulkDecompSlots.has(sl)) bulkDecompSlots.delete(sl);
        else bulkDecompSlots.add(sl);
        if (SOUND) SOUND.playSe("click");
        openBulkDecomposeModal();
      });
    });

    document.querySelectorAll("[data-bulk-rare]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rk = btn.dataset.bulkRare;
        if (bulkDecompRarities.has(rk)) bulkDecompRarities.delete(rk);
        else bulkDecompRarities.add(rk);
        if (SOUND) SOUND.playSe("click");
        openBulkDecomposeModal();
      });
    });

    document
      .getElementById("btn-exec-bulk-decomp")
      ?.addEventListener("click", () => {
        if (!targets.length) return;
        showAbyssConfirm(
          `対象 ${targets.length} 件の未装備・未保護武具を一括分解しますか？\n（獲得予定：錬成石 +${estStones}個 / +${estGold}G）`,
          "一括分解の確認",
          () => {
            let totalStones = 0;
            let totalGold = 0;
            let count = 0;
            targets.forEach((eq) => {
              const res = FORGE_GACHA.decomposeEquip(eq.uid);
              if (res && !res.blocked) {
                totalStones += res.gainedStones;
                totalGold += res.gainedGold;
                count += 1;
              }
            });
            STATE.saveGame();
            P.renderTopScreen();
            showAbyssNotice(
              `${count} 件の武具を一括分解しました！\n獲得：錬成石 +${totalStones}個 / +${totalGold}G`,
              "一括分解完了"
            );
            openBulkDecomposeModal();
          },
          true
        );
      });
  }

  function getTodayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function ensureShopDailyState(st) {
    const today = getTodayDateKey();
    if (
      !st.shopDailyBought ||
      st.shopDailyBought.date !== today ||
      !st.shopDailyBought.items
    ) {
      st.shopDailyBought = { date: today, items: {} };
    }
    return st.shopDailyBought.items;
  }

  function openShopModal() {
    const C = core();
    const { escapeHtml, formatConsumableEffect, showScreen, showAbyssNotice } = C;
    const st = STATE.get();
    const curGold = st.currencies.gold || 0;
    const curCh = st.progress.cleared
      ? CFG.maxChapter
      : Math.max(1, Number(st.progress.chapter) || 1);
    const dailyBought = ensureShopDailyState(st);
    const bodyEl = document.getElementById("shop-screen-body");
    if (!bodyEl) return;

    showScreen("screen-shop");
    const shopImg = document.getElementById("shop-stage-img");
    if (shopImg && shopImg.dataset.src) {
      if (!shopImg.getAttribute("src")) {
        shopImg.src = shopImg.dataset.src;
      }
      shopImg.classList.remove("hidden");
    }

    if (SOUND) SOUND.playBgm("shop");

    const catalog = [
      {
        id: "soul_exchange",
        name: "英霊魂交換",
        price: 150,
        minChapter: 1,
        dailyLimit: 10,
        owned: st.currencies.souls || 0,
        desc: "単価：150G → 英霊魂1個",
        btnLabel: "交換",
        onBuy: (q) => {
          st.currencies.souls += q;
        }
      },
      {
        id: "stone_exchange",
        name: "錬成石交換",
        price: 300,
        minChapter: 7,
        dailyLimit: 10,
        owned: st.currencies.stones || 0,
        desc: "単価：300G → 錬成石1個（鍛冶強化素材）",
        btnLabel: "交換",
        onBuy: (q) => {
          st.currencies.stones += q;
        }
      },
      ...DATA.consumables.map((c) => ({
        id: c.id,
        name: c.name,
        price: c.price,
        minChapter: c.minChapter || 1,
        dailyLimit: c.dailyLimit || 0,
        owned: st.consumables[c.id] || 0,
        desc: `単価：${c.price}G / ${formatConsumableEffect(c)}`,
        btnLabel: "購入",
        onBuy: (q) => {
          st.consumables[c.id] = (st.consumables[c.id] || 0) + q;
        }
      }))
    ];

    const listHtml = catalog
      .map((item) => {
        const unlocked = curCh >= item.minChapter;
        const bought = Number(dailyBought[item.id]) || 0;
        const remain =
          item.dailyLimit > 0 ? Math.max(0, item.dailyLimit - bought) : 999;
        const soldOut = item.dailyLimit > 0 && remain <= 0;
        const limitBadge =
          item.dailyLimit > 0
            ? `<span style="font-size:9.5px;color:${soldOut ? "#ff6b81" : "#38bdf8"};margin-left:4px;">本日残り ${remain}/${item.dailyLimit}</span>`
            : "";

        if (!unlocked) {
          return `
            <div class="card-dark" style="opacity:0.5;display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <strong>🔒 ${escapeHtml(item.name)}</strong>
                <div style="font-size:10px;color:#94a3b8;">${escapeHtml(item.desc)}</div>
              </div>
              <span style="font-size:10px;color:#f4cf72;font-weight:700;white-space:nowrap;">第${item.minChapter}章で解放</span>
            </div>`;
        }

        const overInit = item.price > curGold;
        return `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;${soldOut ? "opacity:0.65;" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <div>
                <strong>${escapeHtml(item.name)}</strong> <small style="color:#94a3b8;">(所持:${item.owned})</small>${limitBadge}
                <div style="font-size:10px;color:#e4be6a;">${escapeHtml(item.desc)}</div>
              </div>
              <div style="display:flex;align-items:center;gap:4px;">
                <input type="number" min="1" max="${remain}" value="1" class="input-abyss" style="width:56px;padding:5px 4px;text-align:center;font-size:12px;" data-shop-qty="${item.id}" ${soldOut ? "disabled" : ""} />
                <span style="font-size:11px;color:#cbd5e1;">個</span>
                <button type="button" class="btn-primary-sm" data-shop-buy="${item.id}" ${soldOut ? "disabled" : ""}>${soldOut ? "売切" : item.btnLabel}</button>
              </div>
            </div>
            <div id="shop-total-${item.id}" style="font-size:11px;text-align:right;color:${soldOut ? "#94a3b8" : overInit ? "#ff6b81" : "#86efac"};font-weight:700;">
              ${soldOut ? "本日の購入上限に達しました（翌日リセット）" : overInit ? `合計：${item.price}G（予算オーバー！${item.price - curGold}G不足）` : `合計：${item.price}G`}
            </div>
          </div>`;
      })
      .join("");

    bodyEl.innerHTML = `
      <div class="sticky-top-bar">
        <div class="card-dark" style="display:flex;justify-content:space-around;align-items:center;padding:8px 10px;border-color:rgba(228,190,106,0.5);flex-wrap:wrap;gap:6px;">
          <span>到達：<strong style="color:#f4cf72;">第${curCh}章</strong></span>
          <span>G：<strong style="color:#f4cf72;font-size:14px;">${curGold}G</strong></span>
          <span>魂：<strong style="color:#d8a8ff;">${st.currencies.souls}</strong></span>
          <span>石：<strong style="color:#67d4ff;">${st.currencies.stones}</strong></span>
        </div>
      </div>
      ${listHtml}
    `;

    const parseQty = (raw, maxLimit) => {
      const n = Math.floor(Number(raw));
      if (!Number.isFinite(n) || n < 1) return 1;
      return Math.min(n, maxLimit);
    };

    catalog.forEach((item) => {
      const inp = bodyEl.querySelector(`[data-shop-qty="${item.id}"]`);
      const btn = bodyEl.querySelector(`[data-shop-buy="${item.id}"]`);
      const totalEl = document.getElementById(`shop-total-${item.id}`);
      if (!inp || !btn) return;
      const bought = Number(dailyBought[item.id]) || 0;
      const remain =
        item.dailyLimit > 0 ? Math.max(0, item.dailyLimit - bought) : 999;

      inp.addEventListener("input", () => {
        const q = parseQty(inp.value, remain);
        const total = q * item.price;
        if (totalEl) {
          totalEl.style.color = total > curGold ? "#ff6b81" : "#86efac";
          totalEl.textContent =
            total > curGold
              ? `合計：${total}G（予算オーバー！${total - curGold}G不足）`
              : `合計：${total}G`;
        }
      });

      btn.addEventListener("click", () => {
        const q = parseQty(inp.value, remain);
        const total = q * item.price;
        if (item.dailyLimit > 0 && q > remain) {
          showAbyssNotice(
            `本日の購入上限を超えています（残り ${remain}個）`,
            "購入上限",
            true
          );
          return;
        }
        if (st.currencies.gold < total) {
          showAbyssNotice(
            `ゴールドが足りません！\n必要：${total}G / 現在所持：${st.currencies.gold}G`,
            "予算オーバーエラー",
            true
          );
          return;
        }
        st.currencies.gold -= total;
        item.onBuy(q);
        if (item.dailyLimit > 0) {
          dailyBought[item.id] = bought + q;
        }
        if (SOUND) SOUND.playSe("click");
        if (
          window.ABYSS_VFX &&
          typeof window.ABYSS_VFX.playShopPurchase === "function"
        ) {
          window.ABYSS_VFX.playShopPurchase();
        }
        STATE.saveGame();
        openShopModal();
      });
    });
  }

  window.ABYSS_UI_FORGE_SHOP = {
    openEquipModal,
    openBagModal,
    openForgeModal,
    openShardCraftModal,
    openBulkDecomposeModal,
    openShopModal
  };
})();
