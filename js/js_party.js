const ABYSS_PARTY = (() => {
  function selectSlot(slotIndex) {
    const st = ABYSS_STATE.get();
    st.selectedPartySlot = slotIndex;
    ABYSS_STATE.save();
    renderPartyView();
  }

  function assignHeroToSelectedSlot(heroId) {
    const st = ABYSS_STATE.get();
    const slotIdx = st.selectedPartySlot;

    // すでに別枠に入っている場合は入れ替え
    const existingIdx = st.partySlots.indexOf(heroId);
    const prevInSlot = st.partySlots[slotIdx];

    if (existingIdx !== -1 && existingIdx !== slotIdx) {
      st.partySlots[existingIdx] = prevInSlot;
    }
    st.partySlots[slotIdx] = heroId;

    // 装備画面の選択インデックスも有効範囲に調整
    const activeEntries = getActivePartyEntries();
    if (activeEntries.length > 0 && st.selectedEquipPartyIdx >= activeEntries.length) {
      st.selectedEquipPartyIdx = 0;
    }

    ABYSS_STATE.save();
    ABYSS_MAIN.renderAll();
  }

  function clearSelectedSlot() {
    const st = ABYSS_STATE.get();
    st.partySlots[st.selectedPartySlot] = null;
    ABYSS_STATE.save();
    ABYSS_MAIN.renderAll();
  }

  function getActivePartyEntries() {
    const st = ABYSS_STATE.get();
    const list = [];
    st.partySlots.forEach((heroId, slotIndex) => {
      if (heroId && st.ownedHeroes[heroId]) {
        list.push({
          slotIndex,
          heroId,
          master: ABYSS_STATE.getHeroMaster(heroId),
          owned: st.ownedHeroes[heroId],
          stats: ABYSS_STATE.computeHeroStats(heroId)
        });
      }
    });
    return list;
  }

  function renderPartyView() {
    const st = ABYSS_STATE.get();
    const slotsContainer = document.getElementById("party-slots-grid");
    const rosterContainer = document.getElementById("party-roster-list");
    if (!slotsContainer || !rosterContainer) return;

    slotsContainer.innerHTML = "";
    for (let i = 0; i < ABYSS_CONFIG.partyMaxSlots; i++) {
      const heroId = st.partySlots[i];
      const isSelected = st.selectedPartySlot === i;
      const card = document.createElement("div");
      card.className = `party-slot-card ${isSelected ? "selected" : ""} ${!heroId ? "empty" : ""}`;
      card.onclick = () => selectSlot(i);

      if (!heroId) {
        card.innerHTML = `
          <div class="slot-badge">枠 ${i + 1} ${isSelected ? "（選択中）" : ""}</div>
          <div>
            <div style="font-size:14px; font-weight:bold; margin-bottom:4px;">空欄</div>
            <div style="font-size:11px;">下の所持キャラから選択して配置</div>
          </div>
        `;
      } else {
        const master = ABYSS_STATE.getHeroMaster(heroId);
        const owned = st.ownedHeroes[heroId];
        const stats = ABYSS_STATE.computeHeroStats(heroId);
        card.innerHTML = `
          <div>
            <div class="slot-badge">枠 ${i + 1} ${isSelected ? "（選択中）" : ""}</div>
            <img src="${master.image}" alt="${master.name}" class="char-thumb" onerror="this.style.opacity='0.2';" />
            <div class="char-name">${master.name} ★${master.rarity}</div>
            <div class="char-sub">Lv.${owned.level} / ${master.job}（凸${owned.limitBreak || 0}）</div>
          </div>
          <div class="char-stats-mini">
            HP:${stats.hp} / MP:${stats.mp}<br/>
            攻:${stats.atk} / 防:${stats.def} / 魔:${stats.mag} / 速:${stats.spd}
          </div>
        `;
      }
      slotsContainer.appendChild(card);
    }

    rosterContainer.innerHTML = "";
    Object.values(st.ownedHeroes).forEach((owned) => {
      const master = ABYSS_STATE.getHeroMaster(owned.id);
      const stats = ABYSS_STATE.computeHeroStats(owned.id);
      const inSlotIdx = st.partySlots.indexOf(owned.id);
      const box = document.createElement("div");
      box.className = "card-box";
      box.onclick = () => assignHeroToSelectedSlot(owned.id);
      box.innerHTML = `
        <img src="${master.image}" alt="${master.name}" class="char-thumb" onerror="this.style.opacity='0.2';" />
        <div class="char-name">${master.name} ★${master.rarity}</div>
        <div class="char-sub">Lv.${owned.level} / ${master.job} ${inSlotIdx !== -1 ? `[枠${inSlotIdx + 1}配置中]` : "[待機]"}</div>
        <div class="char-stats-mini">
          HP:${stats.hp} MP:${stats.mp}<br/>
          攻:${stats.atk} 防:${stats.def} 魔:${stats.mag} 速:${stats.spd}
        </div>
      `;
      rosterContainer.appendChild(box);
    });
  }

  function renderEquipView() {
    const st = ABYSS_STATE.get();
    const selectorEl = document.getElementById("equip-party-selector");
    const detailEl = document.getElementById("equip-char-detail");
    const invEl = document.getElementById("equip-inventory-list");
    if (!selectorEl || !detailEl || !invEl) return;

    const activeEntries = getActivePartyEntries();
    selectorEl.innerHTML = "";

    if (activeEntries.length === 0) {
      selectorEl.innerHTML = `<div class="view-desc">現在パーティー編成中のキャラがいません。パーティー編成画面でキャラを配置してください。</div>`;
      detailEl.innerHTML = `<p class="view-desc">編成中キャラなし</p>`;
      invEl.innerHTML = "";
      return;
    }

    if (st.selectedEquipPartyIdx >= activeEntries.length) {
      st.selectedEquipPartyIdx = 0;
    }

    activeEntries.forEach((entry, idx) => {
      const btn = document.createElement("button");
      btn.className = `tab-btn ${st.selectedEquipPartyIdx === idx ? "active" : ""}`;
      btn.textContent = `枠${entry.slotIndex + 1}: ${entry.master.name} (Lv.${entry.owned.level})`;
      btn.onclick = () => {
        st.selectedEquipPartyIdx = idx;
        ABYSS_STATE.save();
        renderEquipView();
      };
      selectorEl.appendChild(btn);
    });

    const currentEntry = activeEntries[st.selectedEquipPartyIdx];
    const eqMap = currentEntry.owned.equipment || { weapon: null, armor: null };

    const getEquippedLabel = (slotKey) => {
      const uid = eqMap[slotKey];
      if (!uid) return "未装備";
      const inst = st.ownedEquipments.find((x) => x.uid === uid);
      if (!inst) return "未装備";
      const m = ABYSS_STATE.getEquipMaster(inst.itemId);
      return `${m.name} (+${inst.forgeLevel || 0}強化)`;
    };

    detailEl.innerHTML = `
      <div style="display:flex; gap:12px; align-items:center; margin-bottom:10px;">
        <img src="${currentEntry.master.image}" alt="${currentEntry.master.name}" class="char-thumb" style="margin:0;" onerror="this.style.opacity='0.2';" />
        <div>
          <div style="font-weight:bold; font-size:15px;">${currentEntry.master.name}（${currentEntry.master.job}）</div>
          <div style="font-size:12px; color:var(--text-muted);">Lv.${currentEntry.owned.level} / 凸${currentEntry.owned.limitBreak || 0}</div>
        </div>
      </div>
      <div class="char-stats-mini" style="margin-bottom:10px;">
        HP: ${currentEntry.stats.hp} / MP: ${currentEntry.stats.mp}<br/>
        攻撃力: ${currentEntry.stats.atk} / 防御力: ${currentEntry.stats.def} / 魔力: ${currentEntry.stats.mag} / 素早さ: ${currentEntry.stats.spd}
      </div>
      <div style="font-size:12px; line-height:1.7;">
        <div>武器枠: <strong>${getEquippedLabel("weapon")}</strong></div>
        <div>防具枠: <strong>${getEquippedLabel("armor")}</strong></div>
      </div>
    `;

    invEl.innerHTML = "";
    st.ownedEquipments.forEach((inst) => {
      const m = ABYSS_STATE.getEquipMaster(inst.itemId);
      if (!m) return;

      const isEquippedByCurrent = eqMap[m.slot] === inst.uid;
      const equippedOwnerEntry = activeEntries.find((e) => e.owned.equipment && e.owned.equipment[m.slot] === inst.uid);
      const forgeCost = m.forgeCostBase + (inst.forgeLevel || 0) * 30;

      const row = document.createElement("div");
      row.className = "item-row";

      const bonusStr = Object.entries(m.bonus)
        .map(([k, v]) => `${k.toUpperCase()}+${v}`)
        .join(" ");

      row.innerHTML = `
        <div>
          <div><strong>${m.name}</strong> <span class="badge">+${inst.forgeLevel || 0}</span> ${isEquippedByCurrent ? `<span style="color:var(--accent-cyan);">[装備中]</span>` : equippedOwnerEntry ? `<span style="color:var(--text-muted);">[${equippedOwnerEntry.master.name}装備中]</span>` : `<span style="color:var(--text-muted);">[装備外]</span>`}</div>
          <div style="font-size:11px; color:var(--text-muted);">${m.slot === "weapon" ? "武器" : "防具"} | 基礎: ${bonusStr} | 鍛冶費用: ${forgeCost}G</div>
        </div>
        <div class="item-actions">
          <button class="btn btn-sm ${isEquippedByCurrent ? "btn-ghost" : "btn-secondary"}" data-equip-uid="${inst.uid}">${isEquippedByCurrent ? "外す" : "装備"}</button>
          <button class="btn btn-sm btn-primary" data-forge-uid="${inst.uid}">鍛冶</button>
        </div>
      `;

      row.querySelector("[data-equip-uid]").onclick = () => {
        if (isEquippedByCurrent) {
          currentEntry.owned.equipment[m.slot] = null;
        } else {
          // 他のキャラが装備中なら外してから装着
          Object.values(st.ownedHeroes).forEach((oh) => {
            if (oh.equipment && oh.equipment[m.slot] === inst.uid) {
              oh.equipment[m.slot] = null;
            }
          });
          currentEntry.owned.equipment[m.slot] = inst.uid;
        }
        ABYSS_STATE.save();
        ABYSS_MAIN.renderAll();
      };

      row.querySelector("[data-forge-uid]").onclick = () => {
        if (st.resources.gold < forgeCost) {
          alert("ゴールドが足りません。");
          return;
        }
        st.resources.gold -= forgeCost;
        inst.forgeLevel = (inst.forgeLevel || 0) + 1;
        ABYSS_STATE.save();
        ABYSS_MAIN.renderAll();
      };

      invEl.appendChild(row);
    });
  }

  return {
    selectSlot,
    assignHeroToSelectedSlot,
    clearSelectedSlot,
    getActivePartyEntries,
    renderPartyView,
    renderEquipView
  };
})();
