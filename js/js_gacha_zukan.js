const ABYSS_GACHA_ZUKAN = (() => {
  function renderHeroView() {
    const st = ABYSS_STATE.get();
    const gridEl = document.getElementById("hero-list-grid");
    const detailEl = document.getElementById("hero-detail-panel");
    const sortSelect = document.getElementById("hero-sort-select");
    if (!gridEl || !detailEl) return;

    if (sortSelect) {
      sortSelect.value = st.heroSort || "obtained";
    }

    const ownedList = Object.values(st.ownedHeroes).map((owned) => ({
      owned,
      master: ABYSS_STATE.getHeroMaster(owned.id),
      stats: ABYSS_STATE.computeHeroStats(owned.id)
    })).filter((x) => x.master);

    ownedList.sort((a, b) => {
      if (st.heroSort === "level") {
        return b.owned.level - a.owned.level;
      }
      if (st.heroSort === "rarity") {
        return b.master.rarity - a.master.rarity;
      }
      return (a.owned.obtainedOrder || 0) - (b.owned.obtainedOrder || 0);
    });

    gridEl.innerHTML = "";
    ownedList.forEach(({ owned, master, stats }) => {
      const card = document.createElement("div");
      card.className = "card-box";
      if (st.selectedHeroId === owned.id) {
        card.style.borderColor = "var(--accent-gold)";
      }
      card.onclick = () => {
        st.selectedHeroId = owned.id;
        ABYSS_STATE.save();
        renderHeroView();
      };
      card.innerHTML = `
        <img src="${master.image}" alt="${master.name}" class="char-thumb" onerror="this.style.opacity='0.2';" />
        <div class="char-name">${master.name} ★${master.rarity}</div>
        <div class="char-sub">Lv.${owned.level} / ${master.job}（凸${owned.limitBreak || 0}）</div>
        <div class="char-stats-mini" style="text-align:center;">HP:${stats.hp} / 攻:${stats.atk} / 魔:${stats.mag}</div>
      `;
      gridEl.appendChild(card);
    });

    const target = ownedList.find((x) => x.owned.id === st.selectedHeroId) || ownedList[0];
    if (!target) {
      detailEl.innerHTML = `<p class="view-desc">獲得した英霊がいません。</p>`;
      return;
    }

    const { owned, master, stats } = target;
    const lb = owned.limitBreak || 0;
    const lbCost = 20 * (lb + 1);
    const levelUpCost = 50 * owned.level;

    const jobSkills = ABYSS_DATA.jobSkillsByLevel[master.job] || [];
    const heroSkills = master.skillsByLevel || [];

    detailEl.innerHTML = `
      <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center; margin-bottom:12px;">
        <img src="${master.image}" alt="${master.name}" class="char-thumb-lg" style="margin:0;" onerror="this.style.opacity='0.2';" />
        <div style="flex:1; min-width:200px;">
          <div style="font-size:18px; font-weight:bold;">${master.name} <span class="badge">★${master.rarity}</span></div>
          <div style="font-size:12px; color:var(--text-muted); margin:4px 0;">職業: ${master.job} | レベル: Lv.${owned.level} | 限界突破: ${lb}/${ABYSS_CONFIG.maxLimitBreak}</div>
          <div style="font-size:12px; line-height:1.6;">
            HP: <strong>${stats.hp}</strong> / MP: <strong>${stats.mp}</strong> / 攻撃: <strong>${stats.atk}</strong> / 防御: <strong>${stats.def}</strong> / 魔力: <strong>${stats.mag}</strong> / 素早さ: <strong>${stats.spd}</strong>
          </div>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
        <button id="btn-hero-levelup" class="btn btn-secondary btn-sm">レベルアップ（消費: ${levelUpCost}G）</button>
        <button id="btn-hero-lb" class="btn btn-primary btn-sm" ${lb >= ABYSS_CONFIG.maxLimitBreak ? "disabled" : ""}>凸強化（消費: 魂 ${lbCost}）</button>
      </div>

      <div>
        <h4 style="font-size:13px; color:var(--accent-gold); margin-bottom:6px;">英霊固有スキル・魔法（レベル別設定）</h4>
        <div class="skill-list">
          ${heroSkills.map((sk) => {
            const unlocked = owned.level >= sk.level;
            return `<div class="skill-item ${unlocked ? "" : "skill-locked"}">
              <strong>[Lv.${sk.level}][${sk.type}] ${sk.name}</strong> ${unlocked ? "<span style='color:var(--accent-cyan);'>(習得済)</span>" : "<span style='color:var(--text-muted);'>(未習得)</span>"}<br/>
              <span>${sk.desc}</span>
            </div>`;
          }).join("")}
        </div>
      </div>

      <div style="margin-top:12px;">
        <h4 style="font-size:13px; color:var(--accent-cyan); margin-bottom:6px;">${master.job} 職業スキル・魔法（レベル別設定）</h4>
        <div class="skill-list">
          ${jobSkills.map((sk) => {
            const unlocked = owned.level >= sk.level;
            return `<div class="skill-item ${unlocked ? "" : "skill-locked"}">
              <strong>[Lv.${sk.level}][${sk.type}] ${sk.name}</strong> ${unlocked ? "<span style='color:var(--accent-cyan);'>(習得済)</span>" : "<span style='color:var(--text-muted);'>(未習得)</span>"}<br/>
              <span>${sk.desc}</span>
            </div>`;
          }).join("")}
        </div>
      </div>
    `;

    document.getElementById("btn-hero-levelup").onclick = () => {
      if (st.resources.gold < levelUpCost) {
        alert("ゴールドが足りません。");
        return;
      }
      st.resources.gold -= levelUpCost;
      owned.level += 1;
      ABYSS_STATE.save();
      ABYSS_MAIN.renderAll();
    };

    document.getElementById("btn-hero-lb").onclick = () => {
      if (lb >= ABYSS_CONFIG.maxLimitBreak) return;
      if (st.resources.soul < lbCost) {
        alert("魂が足りません。");
        return;
      }
      st.resources.soul -= lbCost;
      owned.limitBreak = lb + 1;
      ABYSS_STATE.save();
      ABYSS_MAIN.renderAll();
    };
  }

  function pullGacha(mode) {
    const st = ABYSS_STATE.get();
    const resBox = document.getElementById("gacha-result-box");

    if (mode === "soul") {
      if (st.resources.soul < ABYSS_CONFIG.gachaCosts.soul) {
        alert("魂が足りません。");
        return;
      }
      st.resources.soul -= ABYSS_CONFIG.gachaCosts.soul;
    } else {
      if (st.resources.stone < ABYSS_CONFIG.gachaCosts.stone) {
        alert("石が足りません。");
        return;
      }
      st.resources.stone -= ABYSS_CONFIG.gachaCosts.stone;
    }

    const picked = ABYSS_DATA.heroes[Math.floor(Math.random() * ABYSS_DATA.heroes.length)];
    const alreadyOwned = Boolean(st.ownedHeroes[picked.id]);

    if (alreadyOwned) {
      const refund = ABYSS_CONFIG.gachaCosts.duplicateStoneRefund;
      st.resources.stone += refund;
      if (resBox) {
        resBox.innerHTML = `<strong>${picked.name} ★${picked.rarity}</strong> が招喚されましたが、すでに加入済みのため <strong>石 +${refund}</strong> が還元されました。`;
      }
    } else {
      st.ownedHeroes[picked.id] = {
        id: picked.id,
        level: 1,
        exp: 0,
        limitBreak: 0,
        obtainedOrder: st.nextObtainOrder++,
        equipment: { weapon: null, armor: null }
      };
      if (resBox) {
        resBox.innerHTML = `新たな英霊 <strong>${picked.name} ★${picked.rarity}（${picked.job}）</strong> が加入しました！`;
      }
    }

    ABYSS_STATE.save();
    ABYSS_MAIN.renderAll();
  }

  function renderShopView() {
    const st = ABYSS_STATE.get();
    const listEl = document.getElementById("shop-item-list");
    if (!listEl) return;

    listEl.innerHTML = "";
    ABYSS_DATA.shopItems.forEach((item) => {
      const row = document.createElement("div");
      row.className = "item-row";
      const costLabel = item.costType === "gold" ? `${item.cost}G` : `石 ${item.cost}`;
      row.innerHTML = `
        <div>
          <div><strong>${item.name}</strong></div>
          <div style="font-size:11px; color:var(--text-muted);">${item.desc}（価格: ${costLabel}）</div>
        </div>
        <button class="btn btn-sm btn-primary">購入</button>
      `;
      row.querySelector("button").onclick = () => {
        if (item.costType === "gold") {
          if (st.resources.gold < item.cost) {
            alert("ゴールドが足りません。");
            return;
          }
          st.resources.gold -= item.cost;
        } else {
          if (st.resources.stone < item.cost) {
            alert("石が足りません。");
            return;
          }
          st.resources.stone -= item.cost;
        }

        if (item.grant.soul) st.resources.soul += item.grant.soul;
        if (item.grant.stone) st.resources.stone += item.grant.stone;
        if (item.grant.equipId) {
          st.ownedEquipments.push({
            uid: `eq_inst_${st.nextEquipUid++}`,
            itemId: item.grant.equipId,
            forgeLevel: 0
          });
        }

        ABYSS_STATE.save();
        ABYSS_MAIN.renderAll();
        alert(`${item.name} を購入しました。`);
      };
      listEl.appendChild(row);
    });
  }

  function renderZukanView() {
    const st = ABYSS_STATE.get();
    const contentEl = document.getElementById("zukan-content");
    if (!contentEl) return;

    document.querySelectorAll("#zukan-tabs .tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.zukanTab === st.zukanTab);
    });

    contentEl.innerHTML = "";

    if (st.zukanTab === "hero") {
      ABYSS_DATA.heroes.forEach((m) => {
        const owned = st.ownedHeroes[m.id];
        const stats = owned ? ABYSS_STATE.computeHeroStats(m.id) : m.baseStats;
        const card = document.createElement("div");
        card.className = "card-box";
        card.innerHTML = `
          <img src="${m.image}" alt="${m.name}" class="char-thumb" onerror="this.style.opacity='0.2';" />
          <div class="char-name">${m.name} ★${m.rarity}</div>
          <div class="char-sub">${m.job} ${owned ? `(所持 Lv.${owned.level})` : "(未加入)"}</div>
          <div class="char-stats-mini">HP:${stats.hp} MP:${stats.mp} 攻:${stats.atk} 魔:${stats.mag}</div>
        `;
        contentEl.appendChild(card);
      });
    } else if (st.zukanTab === "monster") {
      ABYSS_DATA.zukanMonsters.forEach((mon) => {
        const found = st.discovered.monsters.includes(mon.id);
        const card = document.createElement("div");
        card.className = "card-box";
        card.innerHTML = `
          <div class="char-name">${found ? mon.name : "？？？"}</div>
          <div class="char-sub">HP: ${found ? mon.hp : "?"} / ATK: ${found ? mon.atk : "?"}</div>
          <p style="font-size:11px; color:var(--text-muted);">${found ? mon.desc : "探索で遭遇すると記録されます。"}</p>
        `;
        contentEl.appendChild(card);
      });
    } else if (st.zukanTab === "boss") {
      ABYSS_DATA.zukanBosses.forEach((boss) => {
        const found = st.discovered.bosses.includes(boss.id);
        const card = document.createElement("div");
        card.className = "card-box";
        card.innerHTML = `
          <div class="char-name" style="color:var(--accent-gold);">${found ? boss.name : "？？？"}</div>
          <div class="char-sub">BOSS | HP: ${found ? boss.hp : "?"} / ATK: ${found ? boss.atk : "?"}</div>
          <p style="font-size:11px; color:var(--text-muted);">${found ? boss.desc : "深淵の階層を進むと記録されます。"}</p>
        `;
        contentEl.appendChild(card);
      });
    } else if (st.zukanTab === "floor") {
      ABYSS_DATA.zukanFloors.forEach((fl) => {
        const found = st.discovered.floors.includes(fl.floor);
        const card = document.createElement("div");
        card.className = "card-box";
        card.innerHTML = `
          <div class="char-name">${found ? fl.name : `第${fl.floor}層（未到達）`}</div>
          <p style="font-size:11px; color:var(--text-muted); margin-top:4px;">${found ? fl.desc : "該当階層に到達すると記録されます。"}</p>
        `;
        contentEl.appendChild(card);
      });
    } else if (st.zukanTab === "biome") {
      ABYSS_DATA.zukanBiomes.forEach((bio) => {
        const found = (st.discovered.biomes || []).includes(bio.id);
        const card = document.createElement("div");
        card.className = "card-box";
        card.innerHTML = `
          <div class="char-name" style="color:var(--accent-cyan);">${found ? bio.name : "？？？"}</div>
          <div class="char-sub">環境: ${found ? bio.env : "不明"}</div>
          <p style="font-size:11px; color:var(--text-muted); margin-top:4px;">${found ? bio.desc : "深淵を探索するとバイオーム情報が記録されます。"}</p>
        `;
        contentEl.appendChild(card);
      });
    }
  }

  return {
    renderHeroView,
    pullGacha,
    renderShopView,
    renderZukanView
  };
})();
