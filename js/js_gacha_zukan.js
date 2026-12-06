(function () {
  function performSummon(currencyType) {
    const st = window.ABYSS_STATE.get();
    const soulCost = window.ABYSS_CONFIG.summonSoulCost || 5;
    const stoneCost = window.ABYSS_CONFIG.summonStoneCost || 2;
    const dupStone = window.ABYSS_CONFIG.duplicateBonusStone || 1;

    if (currencyType === "soul") {
      if ((st.currencies.soul || 0) < soulCost) return;
      st.currencies.soul -= soulCost;
    } else {
      if ((st.currencies.stone || 0) < stoneCost) return;
      st.currencies.stone -= stoneCost;
    }

    const pool = window.ABYSS_DATA.summonPool || [];
    const picked = pool[Math.floor(Math.random() * pool.length)] || pool[0];
    const alreadyOwned = st.members.some((m) => m.id === picked.id);

    if (alreadyOwned) {
      st.currencies.stone = (st.currencies.stone || 0) + dupStone;
      st.lastSummon = {
        name: picked.name,
        role: picked.role,
        rarity: picked.rarity,
        message: `すでに加入済みの英霊「${picked.name}」と共鳴！お礼に魔導石 +${dupStone} を獲得しました。`
      };
    } else {
      const newMember = {
        id: picked.id,
        name: picked.name,
        role: picked.role,
        rarity: picked.rarity,
        portrait: picked.portrait,
        baseHp: picked.baseHp,
        baseMp: picked.baseMp,
        baseAtk: picked.baseAtk,
        baseDef: picked.baseDef,
        hp: picked.baseHp,
        maxHp: picked.baseHp,
        mp: picked.baseMp,
        maxMp: picked.baseMp
      };
      st.members.push(newMember);
      if (!st.equips[newMember.id]) {
        st.equips[newMember.id] = window.ABYSS_STATE.createDefaultEquipEntry();
      }
      window.ABYSS_STATE.syncAllMemberMaxStats(true);
      st.lastSummon = {
        name: picked.name,
        role: picked.role,
        rarity: picked.rarity,
        message: `新英霊「${picked.name}（${picked.role}）」が仲間に加わりました！パーティー編成から出撃枠に配置できます。`
      };
    }

    window.ABYSS_STATE.save();
    if (typeof window.ABYSS_RENDER_ALL === "function") {
      window.ABYSS_RENDER_ALL();
    }
  }

  function renderGachaScreen() {
    const st = window.ABYSS_STATE.get();
    const statusEl = document.getElementById("gacha-status-card");
    const resultEl = document.getElementById("gacha-result-body");
    const ownedEl = document.getElementById("gacha-owned-list");
    const soulBtn = document.getElementById("btn-summon-soul");
    const stoneBtn = document.getElementById("btn-summon-stone");
    if (!statusEl || !resultEl || !ownedEl) return;

    const soulCost = window.ABYSS_CONFIG.summonSoulCost || 5;
    const stoneCost = window.ABYSS_CONFIG.summonStoneCost || 2;

    statusEl.innerHTML = `
      <div class="detail-top-row">
        <div class="detail-title">召喚リソース</div>
        <div class="detail-sub">加入済み: ${st.members.length}人</div>
      </div>
      <div class="stat-grid-4">
        <div class="stat-box"><span>魂</span><strong>${st.currencies.soul || 0}</strong></div>
        <div class="stat-box"><span>石</span><strong>${st.currencies.stone || 0}</strong></div>
        <div class="stat-box"><span>魂コスト</span><strong>${soulCost}</strong></div>
        <div class="stat-box"><span>石コスト</span><strong>${stoneCost}</strong></div>
      </div>
    `;

    if (soulBtn) soulBtn.disabled = (st.currencies.soul || 0) < soulCost;
    if (stoneBtn) stoneBtn.disabled = (st.currencies.stone || 0) < stoneCost;

    if (st.lastSummon) {
      resultEl.innerHTML = `
        <div class="summon-highlight">[${st.lastSummon.rarity}] ${st.lastSummon.name}（${st.lastSummon.role}）</div>
        <p class="panel-desc">${st.lastSummon.message}</p>
      `;
    } else {
      resultEl.innerHTML = `<p class="panel-desc">「魂」または「石」を使って深淵の英霊を呼び出せます。</p>`;
    }

    ownedEl.innerHTML = st.members
      .map((m) => `
        <div class="roster-row">
          <div class="roster-info">
            <strong>${m.name}（${m.role}）</strong>
            <span>HP ${m.maxHp} / MP ${m.maxMp} / 基礎ATK ${m.baseAtk || 20}</span>
          </div>
          <span class="biome-tag">${m.rarity || "SR"}</span>
        </div>
      `)
      .join("");
  }

  function renderZukanScreen() {
    const st = window.ABYSS_STATE.get();
    const listEl = document.getElementById("zukan-list-card");
    if (!listEl) return;

    const currentTab = st.zukanTab || "spirits";
    document.querySelectorAll(".zukan-tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-zukan-tab") === currentTab);
    });

    if (currentTab === "spirits") {
      const allPool = [window.ABYSS_DATA.defaultMembers[0], ...(window.ABYSS_DATA.summonPool || [])];
      listEl.innerHTML = allPool
        .map((sp) => {
          const owned = st.members.some((m) => m.id === sp.id);
          return `
            <div class="roster-row">
              <div class="roster-info">
                <strong>[${sp.rarity || "SR"}] ${sp.name}（${sp.role}）</strong>
                <span>基礎HP ${sp.baseHp} / 基礎MP ${sp.baseMp} / 基礎ATK ${sp.baseAtk}</span>
              </div>
              <span class="biome-tag">${owned ? "加入済み" : "未加入"}</span>
            </div>
          `;
        })
        .join("");
      return;
    }

    if (currentTab === "enemies") {
      const enemies = window.ABYSS_DATA.enemies || [];
      listEl.innerHTML = enemies
        .map((en) => `
          <div class="roster-row">
            <div class="roster-info">
              <strong>${en.name}（${en.biome}）</strong>
              <span>HP ${en.hp} / ATK ${en.atk} — ${en.desc}</span>
            </div>
            <span class="biome-tag">${en.biome}</span>
          </div>
        `)
        .join("");
      return;
    }

    const biomes = window.ABYSS_DATA.biomes || [];
    listEl.innerHTML = biomes
      .map((b) => `
        <div class="roster-row">
          <div class="roster-info">
            <strong>第${b.chapter}章 B${b.floor}F〜：${b.name}</strong>
            <span>${b.desc}</span>
          </div>
          <span class="biome-tag">${b.name}</span>
        </div>
      `)
      .join("");
  }

  function bindGachaZukanEvents() {
    document.getElementById("btn-summon-soul")?.addEventListener("click", () => {
      performSummon("soul");
    });
    document.getElementById("btn-summon-stone")?.addEventListener("click", () => {
      performSummon("stone");
    });
    document.querySelectorAll(".zukan-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const st = window.ABYSS_STATE.get();
        st.zukanTab = btn.getAttribute("data-zukan-tab") || "spirits";
        window.ABYSS_STATE.save();
        renderZukanScreen();
      });
    });
  }

  window.ABYSS_GACHA_ZUKAN = {
    init() {
      bindGachaZukanEvents();
    },
    renderGachaScreen,
    renderZukanScreen
  };
})();
