(function () {
  function getForgeCost(level) {
    const base = window.ABYSS_CONFIG.forgeBaseGold || 120;
    const step = window.ABYSS_CONFIG.forgeStepGold || 90;
    return base + Math.max(0, (level || 1) - 1) * step;
  }

  function renderPartyScreen() {
    const st = window.ABYSS_STATE.get();
    const upperEl = document.getElementById("party-upper-slots");
    const detailEl = document.getElementById("party-detail-card");
    const rosterEl = document.getElementById("party-roster-list");
    if (!upperEl || !detailEl || !rosterEl) return;

    const activeSlot = Math.max(0, Math.min(3, st.selectedPartySlot || 0));
    const selectedMemberId = st.partySlots[activeSlot];
    const selectedMember = st.members.find((m) => m.id === selectedMemberId) || st.members[0];
    const selectedStats = window.ABYSS_STATE.computeMemberStats(selectedMember.id);

    upperEl.innerHTML = st.partySlots
      .map((memberId, idx) => {
        const m = st.members.find((item) => item.id === memberId) || st.members[0];
        const isSelected = idx === activeSlot;
        return `
          <div class="party-slot-card ${isSelected ? "selected" : ""}" data-slot-index="${idx}">
            <div class="party-slot-portrait">
              <img src="${m.portrait || ""}" alt="${m.name}" onerror="this.style.display='none'" />
              <span>${m.name.slice(0, 1)}</span>
            </div>
            <div class="party-slot-name">${m.name}</div>
            <div class="party-slot-role">${m.role}</div>
          </div>
        `;
      })
      .join("");

    detailEl.innerHTML = `
      <div class="detail-top-row">
        <div class="detail-title">枠${activeSlot + 1}：${selectedMember.name}</div>
        <div class="detail-sub">${selectedMember.role}</div>
      </div>
      <div class="stat-grid-4">
        <div class="stat-box"><span>HP</span><strong>${selectedMember.hp}/${selectedMember.maxHp}</strong></div>
        <div class="stat-box"><span>MP</span><strong>${selectedMember.mp}/${selectedMember.maxMp}</strong></div>
        <div class="stat-box"><span>ATK</span><strong>${selectedStats.atk}</strong></div>
        <div class="stat-box"><span>DEF</span><strong>${selectedStats.def}</strong></div>
      </div>
    `;

    rosterEl.innerHTML = st.members
      .map((m) => {
        const slotIdx = st.partySlots.indexOf(m.id);
        const isInParty = slotIdx !== -1;
        const stats = window.ABYSS_STATE.computeMemberStats(m.id);
        return `
          <div class="roster-row">
            <div class="roster-info">
              <strong>${m.name}（${m.role}）</strong>
              <span>HP ${m.maxHp} / MP ${m.maxMp} / ATK ${stats.atk} / DEF ${stats.def}</span>
            </div>
            ${
              isInParty
                ? `<span class="biome-tag">編成中 (枠${slotIdx + 1})</span>`
                : `<button class="btn-secondary btn-small btn-assign-member" data-member-id="${m.id}">枠${activeSlot + 1}に配置</button>`
            }
          </div>
        `;
      })
      .join("");

    upperEl.querySelectorAll(".party-slot-card").forEach((card) => {
      card.addEventListener("click", () => {
        st.selectedPartySlot = Number(card.getAttribute("data-slot-index")) || 0;
        window.ABYSS_STATE.save();
        renderPartyScreen();
      });
    });

    rosterEl.querySelectorAll(".btn-assign-member").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-member-id");
        if (!targetId) return;
        st.partySlots[activeSlot] = targetId;
        st.selectedEquipMemberId = targetId;
        window.ABYSS_STATE.syncAllMemberMaxStats(false);
        window.ABYSS_STATE.save();
        renderPartyScreen();
        if (typeof window.ABYSS_DUNGEON?.render === "function") {
          window.ABYSS_DUNGEON.render();
        }
      });
    });
  }

  function renderEquipScreen() {
    const st = window.ABYSS_STATE.get();
    const tabsEl = document.getElementById("equip-member-tabs");
    const statusEl = document.getElementById("equip-status-card");
    const slotsEl = document.getElementById("equip-slots-section");
    if (!tabsEl || !statusEl || !slotsEl) return;

    const partyMembers = window.ABYSS_STATE.getActivePartyMembers();
    const currentId = st.selectedEquipMemberId || (partyMembers[0] && partyMembers[0].id) || "hero";
    const member = st.members.find((m) => m.id === currentId) || st.members[0];
    st.selectedEquipMemberId = member.id;

    const stats = window.ABYSS_STATE.computeMemberStats(member.id);
    const memberEquips = st.equips[member.id] || {};

    tabsEl.innerHTML = partyMembers
      .map((m) => {
        const active = m.id === member.id;
        return `<button class="equip-tab-btn ${active ? "active" : ""}" data-equip-member="${m.id}">${m.name}</button>`;
      })
      .join("");

    statusEl.innerHTML = `
      <div class="detail-top-row">
        <div class="detail-title">${member.name} のステータス（装備・鍛冶反映）</div>
        <div class="detail-sub">所持G: ${Number(st.currencies.gold || 0).toLocaleString()}G</div>
      </div>
      <div class="stat-grid-4">
        <div class="stat-box"><span>MAX HP</span><strong>${member.maxHp} (+${stats.bonusHp})</strong></div>
        <div class="stat-box"><span>MAX MP</span><strong>${member.maxMp} (+${stats.bonusMp})</strong></div>
        <div class="stat-box"><span>ATK</span><strong>${stats.atk} (+${stats.bonusAtk})</strong></div>
        <div class="stat-box"><span>DEF</span><strong>${stats.def} (+${stats.bonusDef})</strong></div>
      </div>
    `;

    const slotLabels = {
      weapon: "武器",
      armor: "防具",
      accessory: "装飾品"
    };

    slotsEl.innerHTML = ["weapon", "armor", "accessory"]
      .map((slot) => {
        const eq = memberEquips[slot] || { itemId: window.ABYSS_DATA.equipCatalog[slot][0].id, level: 1 };
        const catalog = window.ABYSS_DATA.equipCatalog[slot] || [];
        const currentSpec = catalog.find((it) => it.id === eq.itemId) || catalog[0];
        const nextSpec = catalog.find((it) => it.id !== eq.itemId) || currentSpec;
        const forgeCost = getForgeCost(eq.level);
        const canAfford = (st.currencies.gold || 0) >= forgeCost;

        return `
          <div class="equip-slot-card">
            <div class="equip-slot-top">
              <div>
                <div class="equip-item-name">[${slotLabels[slot]}] ${currentSpec.name} +${eq.level}</div>
                <div class="equip-item-bonus">基本: ATK+${currentSpec.atk} / HP+${currentSpec.hp} / MP+${currentSpec.mp} / DEF+${currentSpec.def}</div>
              </div>
              <span class="biome-tag">Lv.${eq.level}</span>
            </div>
            <div class="equip-slot-actions">
              <button class="btn-secondary btn-small btn-swap-equip" data-slot="${slot}" data-next-id="${nextSpec.id}">
                装備変更 → ${nextSpec.name}
              </button>
              <button class="btn-primary btn-small btn-forge-equip" data-slot="${slot}" ${canAfford ? "" : "disabled"}>
                鍛冶強化 (${forgeCost}G)
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    tabsEl.querySelectorAll(".equip-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.selectedEquipMemberId = btn.getAttribute("data-equip-member");
        window.ABYSS_STATE.save();
        renderEquipScreen();
      });
    });

    slotsEl.querySelectorAll(".btn-swap-equip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.getAttribute("data-slot");
        const nextId = btn.getAttribute("data-next-id");
        if (!st.equips[member.id]) st.equips[member.id] = {};
        const prevLv = (st.equips[member.id][slot] && st.equips[member.id][slot].level) || 1;
        st.equips[member.id][slot] = { itemId: nextId, level: prevLv };
        window.ABYSS_STATE.syncAllMemberMaxStats(true);
        window.ABYSS_STATE.save();
        renderEquipScreen();
        if (typeof window.ABYSS_DUNGEON?.render === "function") {
          window.ABYSS_DUNGEON.render();
        }
      });
    });

    slotsEl.querySelectorAll(".btn-forge-equip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.getAttribute("data-slot");
        if (!st.equips[member.id] || !st.equips[member.id][slot]) return;
        const eq = st.equips[member.id][slot];
        const cost = getForgeCost(eq.level);
        if ((st.currencies.gold || 0) < cost) return;
        st.currencies.gold -= cost;
        eq.level += 1;
        window.ABYSS_STATE.syncAllMemberMaxStats(true);
        window.ABYSS_STATE.save();
        if (typeof window.ABYSS_RENDER_ALL === "function") {
          window.ABYSS_RENDER_ALL();
        }
      });
    });
  }

  window.ABYSS_PARTY = {
    renderPartyScreen,
    renderEquipScreen
  };
})();
