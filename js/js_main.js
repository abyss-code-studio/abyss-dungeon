/* =========================================================
   abyss -深淵のダンジョン- 画面遷移・PT連動装備・鍛冶・UI制御
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  const DUNGEON = window.ABYSS_DUNGEON;

  let draftGender = "male";
  let draftJobId = DATA.jobs[0].id;
  let storyIndex = 0;
  let adminTapCount = 0;
  let adminUnlocked = new URLSearchParams(window.location.search).get("admin") === "1";

  let selectedEquipOwner = "player";
  let selectedPartySlotIndex = 0;
  let bestiaryTab = "spirits";

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(sec => {
      sec.classList.toggle("active", sec.id === screenId);
    });
  }

  function openModal(title, bodyHtml) {
    const backdrop = document.getElementById("modal-backdrop");
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = bodyHtml;
    backdrop.classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function refreshTitleScreen() {
    const contBtn = document.getElementById("btn-continue-game");
    if (contBtn) {
      contBtn.classList.toggle("hidden", !STATE.hasSaveData());
    }
  }

  function renderCreateScreen() {
    const grid = document.getElementById("job-list-grid");
    if (!grid) return;

    grid.innerHTML = DATA.jobs.map(j => `
      <button type="button" class="job-chip ${j.id === draftJobId ? "active" : ""}" data-job="${j.id}">
        <strong>${escapeHtml(j.name)}</strong>
        <small>${escapeHtml(j.role)}</small>
      </button>
    `).join("");

    grid.querySelectorAll(".job-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        draftJobId = btn.dataset.job;
        renderCreateScreen();
      });
    });

    const job = STATE.getJob(draftJobId);
    document.getElementById("job-preview-role").textContent = job.role;
    document.getElementById("job-preview-name").textContent = job.name;
    document.getElementById("job-preview-desc").textContent = job.desc;
    document.getElementById("job-preview-equip").textContent = `装備適正：${job.equipHint}`;
    const gLabel = draftGender === "male" ? "男性" : "女性";
    document.getElementById("job-preview-art-label").textContent = `${gLabel}・${job.name}
立ち絵枠 (768×1024)`;
  }

  function renderStoryStep() {
    const line = DATA.prologueStory[storyIndex] || DATA.prologueStory[0];
    document.getElementById("story-speaker").textContent = line.speaker;
    document.getElementById("story-text").textContent = line.text;
    document.getElementById("story-progress").textContent = `${storyIndex + 1} / ${DATA.prologueStory.length}`;
    document.getElementById("story-art-label").textContent = `プロローグ挿絵 #${storyIndex + 1}
(1080×720)`;
  }

  function finishStoryToCamp() {
    const st = STATE.get();
    st.created = true;
    const comp = STATE.getPlayerComputedStats();
    st.player.hp = comp.maxHp;
    st.player.mp = comp.maxMp;
    STATE.saveGame();
    refreshTopScreen();
    showScreen("screen-top");
  }

  function refreshTopScreen() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    st.player.hp = Math.min(st.player.hp || comp.maxHp, comp.maxHp);
    st.player.mp = Math.min(st.player.mp || comp.maxMp, comp.maxMp);

    document.getElementById("top-hero-badge").textContent = st.player.gender === "female" ? "女" : "男";
    document.getElementById("top-player-name").textContent = st.player.name;
    document.getElementById("top-player-lv").textContent = `Lv.${st.player.level}`;
    document.getElementById("top-player-job").textContent = comp.job.name;
    document.getElementById("top-player-build").textContent = STATE.getBuildName();

    const hpPct = Math.max(0, Math.min(100, (st.player.hp / Math.max(1, comp.maxHp)) * 100));
    const mpPct = Math.max(0, Math.min(100, (st.player.mp / Math.max(1, comp.maxMp)) * 100));
    document.getElementById("top-hp-bar").style.width = hpPct + "%";
    document.getElementById("top-mp-bar").style.width = mpPct + "%";
    document.getElementById("top-hp-text").textContent = `${st.player.hp}/${comp.maxHp}`;
    document.getElementById("top-mp-text").textContent = `${st.player.mp}/${comp.maxMp}`;

    document.getElementById("top-gold").textContent = st.currencies.gold;
    document.getElementById("top-stones").textContent = st.currencies.stones;
    document.getElementById("top-souls").textContent = st.currencies.souls;

    const gLabel = st.player.gender === "female" ? "女性主人公" : "男性主人公";
    document.getElementById("camp-hero-art-label").textContent = `${gLabel}・${comp.job.name}
立ち絵枠 (768×1024)`;

    // PT連動サマリー表示（主人公＋同行英霊の合計ATK/DEFと装備数）
    const ptSummary = document.getElementById("camp-pt-summary");
    if (ptSummary) {
      const members = STATE.getPartyMembersComputed();
      const totalAtk = members.reduce((acc, m) => acc + m.atk, 0);
      const totalDef = members.reduce((acc, m) => acc + m.def, 0);
      ptSummary.innerHTML = `
        <div class="pt-summary-header">
          <span>PT編成：<b>${members.length}/4人</b>（同行英霊 ${members.length - 1}/3）</span>
          <span>PT合計 攻<b>${totalAtk}</b> / 防<b>${totalDef}</b></span>
        </div>
        <div class="pt-summary-chips">
          ${members.map(m => `<span class="pt-chip">${escapeHtml(m.name)} <small>攻${m.atk}/装${m.eqCount}</small></span>`).join("")}
        </div>
      `;
    }

    const floorText = st.progress.cleared
      ? `エンドレス B${st.progress.floor}F`
      : `第${st.progress.chapter}章 B${st.progress.floor}F`;
    document.getElementById("top-current-floor").textContent = floorText;
  }

  function getEquipCandidates() {
    const st = STATE.get();
    const list = [{ key: "player", label: `${st.player.name}（主人公）` }];
    const added = new Set(["player"]);

    (st.partySpiritIds || []).forEach(spId => {
      if (added.has(spId)) return;
      const sp = DATA.spirits.find(s => s.id === spId);
      if (sp) {
        added.add(spId);
        list.push({ key: spId, label: `${sp.name}（PT）` });
      }
    });

    Object.keys(st.spiritsOwned || {}).forEach(spId => {
      if (added.has(spId)) return;
      const sp = DATA.spirits.find(s => s.id === spId);
      if (sp) {
        added.add(spId);
        list.push({ key: spId, label: `${sp.name}（待機）` });
      }
    });

    return list;
  }

  function openMenuModal(type, focusMsg) {
    const st = STATE.get();

    if (type === "status" || type === "heroDetail") {
      const comp = STATE.getPlayerComputedStats();
      const alloc = st.player.allocStats;
      openModal("ステータス＆主人公詳細", `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <strong>${escapeHtml(st.player.name)}</strong>（${comp.job.name} / Lv.${st.player.level}）<br>
            <span style="color:#9aa0b8;">HP ${comp.maxHp} / MP ${comp.maxMp} / 攻 ${comp.atk} / 防 ${comp.def} / 速 ${comp.spd}</span>
          </div>
          <span style="color:#e4be6a;font-weight:700;">残りSP: ${st.player.statPoints}</span>
        </div>
        ${["vit", "mnd", "str", "agi"].map(k => {
          const labels = { vit: "VIT(体力)", mnd: "MND(精神)", str: "STR(力)", agi: "AGI(敏捷)" };
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.04);border-radius:8px;">
              <span>${labels[k]}：<b>${alloc[k]}</b></span>
              <button type="button" class="btn-primary-sm" data-alloc="${k}" ${st.player.statPoints <= 0 ? "disabled" : ""}>+1</button>
            </div>
          `;
        }).join("")}
        <button type="button" id="btn-reset-stats" class="btn-secondary-abyss">ステータス振分を無料リセット</button>
      `);

      document.querySelectorAll("[data-alloc]").forEach(btn => {
        btn.addEventListener("click", () => {
          if (st.player.statPoints <= 0) return;
          st.player.allocStats[btn.dataset.alloc] += 1;
          st.player.statPoints -= 1;
          refreshTopScreen();
          openMenuModal("status");
        });
      });

      document.getElementById("btn-reset-stats")?.addEventListener("click", () => {
        const refund = alloc.vit + alloc.mnd + alloc.str + alloc.agi;
        st.player.allocStats = { vit: 0, mnd: 0, str: 0, agi: 0 };
        st.player.statPoints += refund;
        refreshTopScreen();
        openMenuModal("status");
      });
      return;
    }

    // ★ 装備画面：PTメンバー（主人公・同行英霊・所持英霊）と連動
    if (type === "equip") {
      const candidates = getEquipCandidates();
      if (!candidates.some(c => c.key === selectedEquipOwner)) {
        selectedEquipOwner = "player";
      }

      const isPlayer = selectedEquipOwner === "player";
      const memberStats = isPlayer ? STATE.getPlayerComputedStats() : STATE.getSpiritComputedStats(selectedEquipOwner);
      const memberSlots = STATE.ensureMemberSlots(selectedEquipOwner);

      const selectorHtml = `
        <div class="owner-tab-bar">
          ${candidates.map(c => `
            <button type="button" class="owner-tab-btn ${c.key === selectedEquipOwner ? "active" : ""}" data-select-owner="${c.key}">
              ${escapeHtml(c.label)}
            </button>
          `).join("")}
        </div>
      `;

      const statsCardHtml = memberStats ? `
        <div class="card-dark" style="border-color:rgba(228,190,106,0.5);">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${escapeHtml(STATE.getOwnerLabel(selectedEquipOwner))}</strong>
            <span class="role-badge">${escapeHtml(memberStats.job.role)}</span>
          </div>
          <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">
            HP <b>${memberStats.maxHp}</b> / MP <b>${memberStats.maxMp}</b> / 攻 <b>${memberStats.atk}</b> / 防 <b>${memberStats.def}</b> / 速 <b>${memberStats.spd}</b>
          </div>
          <div style="font-size:10px;color:#e4be6a;margin-top:3px;">
            装備適正：${escapeHtml(memberStats.job.equipHint)}
          </div>
        </div>
      ` : "";

      const slotsHtml = DATA.equipSlots.map(slot => {
        const eqId = memberSlots[slot];
        const eq = st.equips.find(e => e.uid === eqId);
        const auraCls = eq && eq.enhance >= 6 ? `aura-${Math.min(10, eq.enhance)}` : "";
        return `
          <div class="card-dark ${auraCls}" style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;">
            <div>
              <span style="color:#e4be6a;font-weight:700;">[${slot}]</span>
              ${eq ? `<b>${escapeHtml(eq.name)}</b> +${eq.enhance} <small style="color:#9aa0b8;">(攻+${eq.atk} 防+${eq.def} HP+${eq.hp})</small>` : `<span style="color:#9aa0b8;">未装備</span>`}
            </div>
            ${eq ? `<button type="button" class="btn-ghost-sm" data-unequip-slot="${slot}">外す</button>` : ""}
          </div>
        `;
      }).join("");

      const invHtml = st.equips.map(eq => {
        const holder = STATE.findEquipOwner(eq.uid);
        const holderTag = holder
          ? (holder.ownerKey === selectedEquipOwner
              ? `<span style="color:#4ade80;font-size:10px;">[このメンバー装備中]</span>`
              : `<span style="color:#fbbf24;font-size:10px;">[${escapeHtml(STATE.getOwnerLabel(holder.ownerKey))}装備中]</span>`)
          : `<span style="color:#9aa0b8;font-size:10px;">[未装備]</span>`;

        const equippedHere = memberSlots[eq.slot] === eq.uid;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.03);border-radius:8px;gap:6px;">
            <div>
              <span>[${eq.slot}] <b>${escapeHtml(eq.name)}</b> +${eq.enhance}</span><br>
              ${holderTag} <small style="color:#9aa0b8;">攻+${eq.atk} 防+${eq.def} HP+${eq.hp}</small>
            </div>
            <button type="button" class="btn-primary-sm" data-equip-uid="${eq.uid}" ${equippedHere ? "disabled" : ""}>
              ${equippedHere ? "装備中" : "装備させる"}
            </button>
          </div>
        `;
      }).join("");

      openModal("装備管理（PT連動）", `
        ${selectorHtml}
        ${statsCardHtml}
        <h4 style="color:#e4be6a;">現在の装備枠（全7部位）</h4>
        ${slotsHtml}
        <h4 style="color:#e4be6a;margin-top:4px;">所持装備一覧（クリックで選択中メンバーへ移動・装備）</h4>
        ${invHtml}
      `);

      document.querySelectorAll("[data-select-owner]").forEach(btn => {
        btn.addEventListener("click", () => {
          selectedEquipOwner = btn.dataset.selectOwner;
          openMenuModal("equip");
        });
      });

      document.querySelectorAll("[data-unequip-slot]").forEach(btn => {
        btn.addEventListener("click", () => {
          STATE.unequipSlotFromOwner(selectedEquipOwner, btn.dataset.unequipSlot);
          refreshTopScreen();
          openMenuModal("equip");
        });
      });

      document.querySelectorAll("[data-equip-uid]").forEach(btn => {
        btn.addEventListener("click", () => {
          STATE.equipItemToOwner(btn.dataset.equipUid, selectedEquipOwner);
          refreshTopScreen();
          openMenuModal("equip");
        });
      });
      return;
    }

    // ★ 鍛冶画面：強化・分解に特化し、装備中のPTメンバー能力値と連動
    if (type === "forge") {
      const itemsHtml = st.equips.map(eq => {
        const nextLv = Math.min(CFG.forge.maxEnhance, eq.enhance + 1);
        const rule = CFG.forge.levels[nextLv];
        const auraCls = eq.enhance >= 6 ? `aura-${Math.min(10, eq.enhance)}` : "";
        const holder = STATE.findEquipOwner(eq.uid);
        const holderBadge = holder
          ? `<span style="color:#38bdf8;font-size:10px;">★ ${escapeHtml(STATE.getOwnerLabel(holder.ownerKey))}に装備中（連動）</span>`
          : `<span style="color:#9aa0b8;font-size:10px;">所持品</span>`;

        return `
          <div class="card-dark ${auraCls}" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <strong>${escapeHtml(eq.name)} +${eq.enhance}</strong> [${eq.slot}] ${holderBadge}<br>
              <small style="color:#9aa0b8;">次強化(+${nextLv})：石${rule.stones} / ${rule.gold}G / 成功${rule.success}% / 降格${rule.demote}%</small>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;">
              <button type="button" class="btn-primary-sm" data-enh-uid="${eq.uid}" ${eq.enhance >= 10 ? "disabled" : ""}>強化</button>
              <button type="button" class="btn-ghost-sm" data-dec-uid="${eq.uid}">分解</button>
            </div>
          </div>
        `;
      }).join("");

      openModal(`鍛冶（石:${st.currencies.stones} / G:${st.currencies.gold}）`, `
        <div id="forge-result-msg" style="color:#e4be6a;font-weight:700;">${escapeHtml(focusMsg || "強化・分解を行うと装備中メンバーのステータスも連動更新されます。")}</div>
        ${itemsHtml}
      `);

      document.querySelectorAll("[data-enh-uid]").forEach(btn => {
        btn.addEventListener("click", () => {
          const res = STATE.enhanceEquip(btn.dataset.enhUid);
          refreshTopScreen();
          openMenuModal("forge", res.msg);
        });
      });

      document.querySelectorAll("[data-dec-uid]").forEach(btn => {
        btn.addEventListener("click", () => {
          const res = STATE.decomposeEquip(btn.dataset.decUid);
          refreshTopScreen();
          const msg = res
            ? `「${res.name}」を分解：錬成石+${res.gainedStones} / +${res.gainedGold}G${res.ownerName ? `（${res.ownerName}から解除）` : ""}`
            : "";
          openMenuModal("forge", msg);
        });
      });
      return;
    }

    // ★ パーティー編成画面（4枠＋メンバー交代＋装備連動ステータス表示）
    if (type === "party") {
      const members = STATE.getPartyMembersComputed();
      const slotCards = [0, 1, 2, 3].map(idx => {
        const m = members[idx];
        const isSelected = selectedPartySlotIndex === idx;
        if (!m) {
          return `
            <div class="party-slot-card ${isSelected ? "selected" : ""}" data-pt-slot="${idx}">
              <span class="slot-num">枠${idx + 1}（同行英霊）</span>
              <div style="color:#9aa0b8;font-size:11px;margin-top:4px;">空き枠（タップして選択）</div>
            </div>
          `;
        }
        return `
          <div class="party-slot-card ${isSelected ? "selected" : ""}" data-pt-slot="${idx}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="slot-num">${m.isPlayer ? "リーダー（主人公）" : `同行英霊 ${idx}`}</span>
              ${!m.isPlayer ? `<button type="button" class="btn-ghost-sm" style="padding:2px 6px;font-size:10px;" data-remove-pt="${m.ownerKey}">外す</button>` : ""}
            </div>
            <div style="margin-top:4px;"><b>${m.star ? "★".repeat(m.star) + " " : ""}${escapeHtml(m.name)}</b> <small style="color:#c79bff;">${escapeHtml(m.job.name)}</small></div>
            <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">HP ${m.maxHp} / 攻 ${m.atk} / 防 ${m.def}（装備${m.eqCount}点）</div>
          </div>
        `;
      }).join("");

      const ownedIds = Object.keys(st.spiritsOwned || {});
      const benchHtml = ownedIds.length ? ownedIds.map(id => {
        const sStats = STATE.getSpiritComputedStats(id);
        if (!sStats) return "";
        const inPtIdx = st.partySpiritIds.indexOf(id);
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 9px;background:rgba(255,255,255,0.04);border-radius:8px;gap:8px;">
            <div>
              <b>${"★".repeat(sStats.star)} ${escapeHtml(sStats.name)}</b> <small style="color:#e4be6a;">+${sStats.lb}凸</small>
              <small style="color:#9aa0b8;">（${escapeHtml(sStats.job.name)}）</small><br>
              <small style="color:#cbd5e1;">HP ${sStats.maxHp} / 攻 ${sStats.atk} / 防 ${sStats.def}</small>
            </div>
            <button type="button" class="${inPtIdx >= 0 ? "btn-ghost-sm" : "btn-primary-sm"}" data-assign-spirit="${id}">
              ${inPtIdx >= 0 ? `編成中(枠${inPtIdx + 2})` : "選択枠へ配置"}
            </button>
          </div>
        `;
      }).join("") : `<p style="color:#9aa0b8;">所持英霊がまだいません。「英霊の義」から召喚しましょう。</p>`;

      openModal("パーティー編成（4人PT・装備ステータス連動）", `
        <div style="font-size:11px;color:#e4be6a;">選択中の枠：枠${selectedPartySlotIndex + 1}（枠2〜4に同行英霊を配置可能）</div>
        <div class="party-grid-4">${slotCards}</div>
        <h4 style="color:#e4be6a;margin-top:4px;">所持英霊一覧</h4>
        ${benchHtml}
      `);

      document.querySelectorAll("[data-pt-slot]").forEach(card => {
        card.addEventListener("click", e => {
          if (e.target.closest("[data-remove-pt]")) return;
          selectedPartySlotIndex = Number(card.dataset.ptSlot);
          openMenuModal("party");
        });
      });

      document.querySelectorAll("[data-remove-pt]").forEach(btn => {
        btn.addEventListener("click", e => {
          e.stopPropagation();
          const spId = btn.dataset.removePt;
          st.partySpiritIds = st.partySpiritIds.filter(id => id !== spId);
          refreshTopScreen();
          openMenuModal("party");
        });
      });

      document.querySelectorAll("[data-assign-spirit]").forEach(btn => {
        btn.addEventListener("click", () => {
          const spId = btn.dataset.assignSpirit;
          const existingIdx = st.partySpiritIds.indexOf(spId);
          if (existingIdx >= 0) {
            st.partySpiritIds.splice(existingIdx, 1);
          } else {
            const followerSlot = Math.max(0, Math.min(2, selectedPartySlotIndex - 1));
            if (st.partySpiritIds.length < 3) {
              st.partySpiritIds.push(spId);
            } else {
              st.partySpiritIds[followerSlot] = spId;
            }
          }
          refreshTopScreen();
          openMenuModal("party");
        });
      });
      return;
    }

    if (type === "bag") {
      const potHtml = DATA.consumables.map(c => {
        const cnt = st.consumables[c.id] || 0;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.04);border-radius:8px;">
            <span>${escapeHtml(c.name)}：<b>${cnt}個</b></span>
            <button type="button" class="btn-primary-sm" data-use-pot="${c.id}" ${cnt <= 0 ? "disabled" : ""}>使う</button>
          </div>
        `;
      }).join("");

      const keysHtml = (st.keyItems || []).map(k => `<span class="role-badge">★ ${escapeHtml(k)}</span>`).join(" ");
      openModal("かばん（回復薬・復活薬・大事なもの）", `
        <div><strong style="color:#e4be6a;">大事なもの：</strong>${keysHtml || "なし"}</div>
        ${potHtml}
      `);

      document.querySelectorAll("[data-use-pot]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.usePot;
          if ((st.consumables[id] || 0) <= 0) return;
          const tpl = DATA.consumables.find(c => c.id === id);
          const comp = STATE.getPlayerComputedStats();
          st.consumables[id] -= 1;
          if (tpl.type === "hp") st.player.hp = Math.min(comp.maxHp, st.player.hp + tpl.power);
          if (tpl.type === "mp") st.player.mp = Math.min(comp.maxMp, st.player.mp + tpl.power);
          refreshTopScreen();
          openMenuModal("bag");
        });
      });
      return;
    }

    if (type === "build") {
      const comp = STATE.getPlayerComputedStats();
      const builds = DATA.buildsByRole[comp.job.role] || ["基本ビルド"];
      const html = builds.map((bName, idx) => `
        <button type="button" class="btn-choice ${st.player.buildIndex % builds.length === idx ? "active" : ""}" style="width:100%;margin-bottom:6px;" data-build-idx="${idx}">
          ${escapeHtml(bName)}
        </button>
      `).join("");
      openModal(`ビルド選択（${comp.job.name}）`, html);
      document.querySelectorAll("[data-build-idx]").forEach(btn => {
        btn.addEventListener("click", () => {
          st.player.buildIndex = Number(btn.dataset.buildIdx);
          refreshTopScreen();
          openMenuModal("build");
        });
      });
      return;
    }

    if (type === "shop") {
      const potsHtml = DATA.consumables.map(c => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.04);border-radius:8px;">
          <span>${escapeHtml(c.name)} <small style="color:#f4cf72;">(${c.price}G)</small></span>
          <button type="button" class="btn-primary-sm" data-buy-pot="${c.id}">購入</button>
        </div>
      `).join("");

      openModal(`英霊商店（所持G: ${st.currencies.gold} / 英霊魂: ${st.currencies.souls}）`, `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;">
          <div><strong>英霊魂の交換（100G → 英霊魂1個）</strong></div>
          <button type="button" id="btn-buy-soul" class="btn-primary-sm">交換</button>
        </div>
        ${potsHtml}
      `);

      document.getElementById("btn-buy-soul")?.addEventListener("click", () => {
        if (st.currencies.gold < 100) return;
        st.currencies.gold -= 100;
        st.currencies.souls += 1;
        refreshTopScreen();
        openMenuModal("shop");
      });

      document.querySelectorAll("[data-buy-pot]").forEach(btn => {
        btn.addEventListener("click", () => {
          const tpl = DATA.consumables.find(c => c.id === btn.dataset.buyPot);
          if (!tpl || st.currencies.gold < tpl.price) return;
          st.currencies.gold -= tpl.price;
          st.consumables[tpl.id] = (st.consumables[tpl.id] || 0) + 1;
          refreshTopScreen();
          openMenuModal("shop");
        });
      });
      return;
    }

    if (type === "gacha") {
      openModal(`英霊の義（英霊魂：${st.currencies.souls}個 / 錬成石：${st.currencies.stones}個）`, `
        <p style="color:#9aa0b8;">排出確率：★3 ${CFG.gacha.rates[3]}% / ★2 ${CFG.gacha.rates[2]}% / ★1 ${CFG.gacha.rates[1]}%（最大10凸・完凸重複時は石+2還元）</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" id="btn-gacha-1" class="btn-secondary-abyss" ${st.currencies.souls < 1 ? "disabled" : ""}>単発召喚 (魂1)</button>
          <button type="button" id="btn-gacha-10" class="btn-primary-abyss" ${st.currencies.souls < 10 ? "disabled" : ""}>10連召喚 (魂10)</button>
        </div>
        <div id="gacha-results-area" style="display:flex;flex-direction:column;gap:6px;margin-top:6px;"></div>
      `);

      const runGacha = count => {
        const actual = Math.min(count, st.currencies.souls);
        if (actual <= 0) return;
        st.currencies.souls -= actual;
        const list = [];
        for (let i = 0; i < actual; i++) list.push(STATE.rollGachaOnce());
        refreshTopScreen();
        const area = document.getElementById("gacha-results-area");
        if (area) {
          area.innerHTML = list.map(r => `
            <div style="padding:6px 8px;border-radius:8px;background:rgba(255,255,255,0.05);border-left:3px solid ${r.spirit.star === 3 ? "#f59e0b" : (r.spirit.star === 2 ? "#60a5fa" : "#94a3b8")};">
              <b>${"★".repeat(r.spirit.star)} ${escapeHtml(r.spirit.name)}</b>
              <span style="color:#e4be6a;font-size:10px;">${r.isNew ? "NEW! PT加入" : (r.refundedStones ? `完凸・錬成石+${r.refundedStones}` : `+${r.lb}凸`)}</span>
            </div>
          `).join("");
        }
        document.getElementById("btn-gacha-1").disabled = st.currencies.souls < 1;
        document.getElementById("btn-gacha-10").disabled = st.currencies.souls < 10;
      };

      document.getElementById("btn-gacha-1")?.addEventListener("click", () => runGacha(1));
      document.getElementById("btn-gacha-10")?.addEventListener("click", () => runGacha(10));
      return;
    }

    if (type === "bestiary") {
      const tabsHtml = `
        <div class="owner-tab-bar">
          <button type="button" class="owner-tab-btn ${bestiaryTab === "spirits" ? "active" : ""}" data-zukan-tab="spirits">英霊 (${DATA.spirits.length})</button>
          <button type="button" class="owner-tab-btn ${bestiaryTab === "mobs" ? "active" : ""}" data-zukan-tab="mobs">魔物 (${DATA.mobs.length})</button>
          <button type="button" class="owner-tab-btn ${bestiaryTab === "floors" ? "active" : ""}" data-zukan-tab="floors">深淵階層 (${DATA.bosses.length}章)</button>
        </div>
      `;

      let contentHtml = "";
      if (bestiaryTab === "spirits") {
        contentHtml = DATA.spirits.map(s => {
          const sStats = STATE.getSpiritComputedStats(s.id);
          const own = st.spiritsOwned[s.id];
          return `
            <div style="padding:7px 9px;background:rgba(255,255,255,0.03);border-radius:8px;">
              <b>${"★".repeat(s.star)} ${escapeHtml(s.name)}</b>
              ${own ? `<small style="color:#4ade80;">(所持 / +${own.lb}凸 / 攻${sStats ? sStats.atk : "-"})</small>` : `<small style="color:#64748b;">(未召喚)</small>`}
              <p style="color:#9aa0b8;font-size:11px;margin-top:2px;">${escapeHtml(s.trait)} — ${escapeHtml(s.bio)}</p>
            </div>
          `;
        }).join("");
      } else if (bestiaryTab === "mobs") {
        contentHtml = DATA.mobs.map(m => {
          const seen = Boolean(st.bestiarySeen[m.id]);
          return `
            <div style="padding:7px 9px;background:rgba(255,255,255,0.03);border-radius:8px;">
              <b>${seen ? escapeHtml(m.name) : "？？？"}</b>
              <p style="color:#9aa0b8;font-size:11px;margin-top:2px;">${seen ? escapeHtml(m.desc) : "未遭遇の魔物"}</p>
            </div>
          `;
        }).join("");
      } else {
        contentHtml = DATA.bosses.map(b => {
          const biome = DATA.biomes.find(bm => bm.id === b.biome);
          return `
            <div style="padding:7px 9px;background:rgba(255,255,255,0.03);border-radius:8px;">
              <b>第${b.chapter}章（${biome ? biome.name : "深淵"}） - ${escapeHtml(b.name)}</b>
              <p style="color:#9aa0b8;font-size:11px;margin-top:2px;">${escapeHtml(b.desc)}</p>
            </div>
          `;
        }).join("");
      }

      openModal("図鑑", `${tabsHtml}${contentHtml}`);
      document.querySelectorAll("[data-zukan-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
          bestiaryTab = btn.dataset.zukanTab;
          openMenuModal("bestiary");
        });
      });
      return;
    }

    if (type === "settings") {
      openModal("設定・セーブ管理", `
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" id="btn-modal-save" class="btn-primary-abyss">手動セーブを実行</button>
          <button type="button" id="btn-modal-transfer" class="btn-secondary-abyss">データ引継ぎ（JSON / 合言葉）</button>
          <button type="button" id="btn-modal-terms" class="btn-ghost-abyss">利用規約・免責事項</button>
          <button type="button" id="btn-admin-secret-tap" class="btn-ghost-abyss">システム情報 (ver 0.95)</button>
        </div>
        <div id="admin-panel-container"></div>
      `);

      document.getElementById("btn-modal-save")?.addEventListener("click", () => {
        STATE.saveGame();
        openMenuModal("settings");
      });
      document.getElementById("btn-modal-transfer")?.addEventListener("click", () => openTransferModal());
      document.getElementById("btn-modal-terms")?.addEventListener("click", () => openTermsModal());

      const secretBtn = document.getElementById("btn-admin-secret-tap");
      if (adminUnlocked) renderAdminPanel();
      secretBtn?.addEventListener("click", () => {
        adminTapCount += 1;
        if (adminTapCount >= 5) {
          adminUnlocked = true;
          renderAdminPanel();
        }
      });
    }
  }

  function renderAdminPanel() {
    const container = document.getElementById("admin-panel-container");
    if (!container) return;
    const st = STATE.get();
    const def = CFG.adminDefaults;
    container.innerHTML = `
      <div class="card-dark" style="margin-top:10px;border-color:#ff5c77;">
        <h4 style="color:#ff8fa0;margin-bottom:6px;">ADMIN DEBUG MODE</h4>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" id="adm-grant-res" class="btn-primary-sm">資源全付与</button>
          <button type="button" id="adm-lv-up" class="btn-primary-sm">Lv+10</button>
          <button type="button" id="adm-jump-floor" class="btn-secondary-abyss">章/階層指定移動</button>
          <button type="button" id="adm-reset-all" class="btn-ghost-sm">全データ初期化</button>
        </div>
      </div>
    `;

    document.getElementById("adm-grant-res")?.addEventListener("click", () => {
      st.currencies.gold += def.gold;
      st.currencies.stones += def.stones;
      st.currencies.souls += def.souls;
      DATA.consumables.forEach(c => {
        st.consumables[c.id] = (st.consumables[c.id] || 0) + def.topPotionCount;
      });
      refreshTopScreen();
      renderAdminPanel();
    });

    document.getElementById("adm-lv-up")?.addEventListener("click", () => {
      st.player.level += 10;
      st.player.statPoints += 30;
      const comp = STATE.getPlayerComputedStats();
      st.player.hp = comp.maxHp;
      st.player.mp = comp.maxMp;
      refreshTopScreen();
    });

    document.getElementById("adm-jump-floor")?.addEventListener("click", () => {
      const ch = Number(prompt("移動する章 (1〜10):", st.progress.chapter)) || 1;
      const fl = Number(prompt("移動する階層 (例: 1, 10, 100):", st.progress.floor)) || 1;
      st.progress.chapter = Math.max(1, ch);
      st.progress.floor = Math.max(1, fl);
      refreshTopScreen();
      closeModal();
    });

    document.getElementById("adm-reset-all")?.addEventListener("click", () => {
      localStorage.removeItem(CFG.storageKey);
      STATE.resetToDefault();
      closeModal();
      refreshTitleScreen();
      showScreen("screen-title");
    });
  }

  function openTransferModal() {
    openModal("データ引継ぎ（JSON / 合言葉）", `
      <label class="field-label">セーブデータ（JSON / 合言葉）</label>
      <textarea id="transfer-io-area" class="input-abyss" rows="5" style="font-size:11px;">${escapeHtml(STATE.encodePassphrase())}</textarea>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
        <button type="button" id="btn-export-json" class="btn-secondary-abyss">JSON出力</button>
        <button type="button" id="btn-import-data" class="btn-primary-abyss">読込・復元</button>
      </div>
      <div id="transfer-msg" style="color:#4ade80;margin-top:6px;"></div>
    `);

    document.getElementById("btn-export-json")?.addEventListener("click", () => {
      document.getElementById("transfer-io-area").value = STATE.exportJsonText();
    });

    document.getElementById("btn-import-data")?.addEventListener("click", () => {
      const val = document.getElementById("transfer-io-area").value.trim();
      const msgEl = document.getElementById("transfer-msg");
      try {
        if (val.startsWith("ABYSS-")) STATE.decodePassphrase(val);
        else STATE.importJsonText(val);
        msgEl.textContent = "復元が完了しました！";
        refreshTopScreen();
        refreshTitleScreen();
      } catch (e) {
        msgEl.style.color = "#ff6b6b";
        msgEl.textContent = "読込失敗：" + e.message;
      }
    });
  }

  function openTermsModal() {
    openModal("利用規約・免責事項", `
      <p style="line-height:1.6;color:#cbd5e1;">
        本プロトタイプ（abyss -深淵のダンジョン-）はブラウザ動作検証用のデモ版です。<br>
        セーブデータはブラウザの localStorage に保存されます。端末やブラウザのデータ消去により消失する場合があるため、適宜「引継ぎ」機能からバックアップを行ってください。
      </p>
    `);
  }

  function init() {
    refreshTitleScreen();

    document.getElementById("btn-start-game")?.addEventListener("click", () => {
      STATE.resetToDefault();
      draftGender = "male";
      draftJobId = DATA.jobs[0].id;
      selectedEquipOwner = "player";
      selectedPartySlotIndex = 0;
      document.querySelectorAll(".btn-choice[data-gender]").forEach(b => {
        b.classList.toggle("active", b.dataset.gender === "male");
      });
      renderCreateScreen();
      showScreen("screen-create");
    });

    document.getElementById("btn-continue-game")?.addEventListener("click", () => {
      if (STATE.loadGame()) {
        if (STATE.get().created) {
          refreshTopScreen();
          showScreen("screen-top");
        } else {
          renderCreateScreen();
          showScreen("screen-create");
        }
      }
    });

    document.getElementById("btn-title-settings")?.addEventListener("click", () => openMenuModal("settings"));
    document.getElementById("btn-title-terms")?.addEventListener("click", () => openTermsModal());
    document.getElementById("btn-title-transfer")?.addEventListener("click", () => openTransferModal());

    document.querySelectorAll(".btn-choice[data-gender]").forEach(btn => {
      btn.addEventListener("click", () => {
        draftGender = btn.dataset.gender;
        document.querySelectorAll(".btn-choice[data-gender]").forEach(b => b.classList.toggle("active", b === btn));
        renderCreateScreen();
      });
    });

    document.getElementById("btn-confirm-create")?.addEventListener("click", () => {
      const st = STATE.get();
      const rawName = (document.getElementById("input-player-name")?.value || "").trim();
      st.player.name = rawName || "アビス";
      st.player.gender = draftGender;
      st.player.jobId = draftJobId;
      storyIndex = 0;
      renderStoryStep();
      showScreen("screen-story");
    });

    document.getElementById("btn-story-next")?.addEventListener("click", () => {
      if (storyIndex + 1 < DATA.prologueStory.length) {
        storyIndex += 1;
        renderStoryStep();
      } else {
        finishStoryToCamp();
      }
    });

    document.getElementById("btn-story-skip")?.addEventListener("click", () => {
      finishStoryToCamp();
    });

    document.getElementById("top-status-bar")?.addEventListener("click", () => openMenuModal("status"));
    document.getElementById("camp-hero-art")?.addEventListener("click", () => openMenuModal("heroDetail"));

    document.querySelectorAll(".bottom-nav-grid .nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        openMenuModal(btn.dataset.modal);
      });
    });

    document.getElementById("btn-enter-dungeon")?.addEventListener("click", () => {
      showScreen("screen-dungeon");
      DUNGEON.start({
        onEscape: () => {
          refreshTopScreen();
          showScreen("screen-top");
        }
      });
    });

    document.getElementById("btn-open-fullmap")?.addEventListener("click", () => {
      openModal("全体マップ", DUNGEON.buildFullMapHtml());
    });

    document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);
    document.getElementById("modal-backdrop")?.addEventListener("click", e => {
      if (e.target.id === "modal-backdrop") closeModal();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
