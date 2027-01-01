/* =========================================================
   abyss -深淵のダンジョン- キャラメイク・主人公・PT・英霊・転職・マイセットUI (v3.0)
   ※main.js 分割（2/5）：キャラメイク / トップ画面 / 主人公詳細 / PT編成・選択 / 英霊一覧・詳細 / ステータス / 転職・ビルド / スキルマイセット
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG;
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  const FORGE_GACHA = window.ABYSS_FORGE_GACHA;
  const SOUND = window.ABYSS_SOUND;

  let selectedGender = "male";
  let selectedJobId = "blade";
  let activePartySlot = 0;
  let activeSpiritSort = "rarity";
  let activeStatusTarget = "player";

  function core() {
    return window.ABYSS_UI_CORE;
  }

  function getSelectedGender() {
    return selectedGender;
  }
  function setSelectedGender(g) {
    selectedGender = g === "female" ? "female" : "male";
  }
  function getSelectedJobId() {
    return selectedJobId;
  }
  function setSelectedJobId(id) {
    selectedJobId = id || "blade";
  }

  function renderJobCreator() {
    const C = core();
    const escapeHtml = C.escapeHtml;
    const grid = document.getElementById("job-list-grid");
    if (!grid) return;
    grid.innerHTML = DATA.jobs
      .map(
        (j) => `
      <button type="button" class="job-chip ${j.id === selectedJobId ? "active" : ""}" data-job="${j.id}">
        <strong>${escapeHtml(j.name)}</strong>
        <small>${escapeHtml(j.role)}</small>
      </button>
    `
      )
      .join("");

    grid.querySelectorAll(".job-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        selectedJobId = btn.dataset.job;
        if (
          window.ABYSS_VFX &&
          typeof window.ABYSS_VFX.playJobSwitchFx === "function"
        ) {
          window.ABYSS_VFX.playJobSwitchFx(selectedJobId);
        }
        renderJobCreator();
      });
    });

    const job = STATE.getJob(selectedJobId);
    document.getElementById("job-preview-role").textContent = job.role;
    document.getElementById("job-preview-name").textContent = job.name;
    document.getElementById("job-preview-desc").textContent = job.desc;
    const tiers = (DATA.jobTiers && DATA.jobTiers[job.id]) || {};
    const t2Name = tiers[2] ? tiers[2].name : "未定";
    const t3Name = tiers[3] ? tiers[3].name : "未定";
    document.getElementById("job-preview-equip").textContent =
      `装備適正：${job.equipHint} ／ 転職先：2次「${t2Name}」(Lv.30) → 3次「${t3Name}」(Lv.70)`;

    const fxEl = document.getElementById("job-preview-fx");
    if (fxEl) {
      fxEl.src = `assets/img/fx_hero_${job.id}.webp`;
    }
    const imgEl = document.getElementById("job-preview-img");
    const lblEl = document.getElementById("job-preview-art-label");
    const gCode = selectedGender === "female" ? "f" : "m";
    const path = `assets/img/hero_${gCode}_${job.id}.webp`;
    if (imgEl) {
      imgEl.onload = () => {
        imgEl.classList.remove("hidden");
        if (lblEl) lblEl.classList.add("hidden");
      };
      imgEl.onerror = () => {
        imgEl.classList.add("hidden");
        if (lblEl) {
          lblEl.classList.remove("hidden");
          lblEl.textContent = `${selectedGender === "female" ? "女性" : "男性"}・${job.name}`;
        }
      };
      imgEl.src = path;
    }
  }

  function renderTopScreen() {
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const p = st.player;

    document.getElementById("top-hero-badge").textContent =
      p.gender === "female" ? "女" : "男";
    document.getElementById("top-player-name").textContent = p.name;
    document.getElementById("top-player-lv").textContent = `Lv.${p.level}`;
    document.getElementById("top-player-job").textContent =
      comp.jobDisplayName || comp.job.name;
    document.getElementById("top-player-build").textContent = comp.buildName;

    const curHp = Math.min(p.hp || comp.maxHp, comp.maxHp);
    const curMp = Math.min(p.mp || comp.maxMp, comp.maxMp);
    document.getElementById("top-hp-bar").style.width =
      `${Math.max(0, (curHp / comp.maxHp) * 100)}%`;
    document.getElementById("top-mp-bar").style.width =
      `${Math.max(0, (curMp / comp.maxMp) * 100)}%`;
    document.getElementById("top-hp-text").textContent =
      `${curHp}/${comp.maxHp}`;
    document.getElementById("top-mp-text").textContent =
      `${curMp}/${comp.maxMp}`;

    document.getElementById("top-gold").textContent = st.currencies.gold;
    document.getElementById("top-stones").textContent = st.currencies.stones;
    document.getElementById("top-souls").textContent = st.currencies.souls;
    const shardEl = document.getElementById("top-shards");
    if (shardEl) shardEl.textContent = st.currencies.abyssShards || 0;
    const achCount = Object.values(st.achievements || {}).filter(
      (a) => a && a.claimed
    ).length;
    const achTotal = (DATA.achievements || []).length;
    const achBadge = document.getElementById("top-ach-badge");
    if (achBadge) achBadge.textContent = `実績 ${achCount}/${achTotal}`;

    document.getElementById("top-current-floor").textContent = st.progress
      .cleared
      ? `ENDLESS B${st.progress.floor}F`
      : `第${st.progress.chapter}章 B${st.progress.floor}F`;

    const campImg = document.getElementById("camp-bg-img");
    const floorSlotEl = document.querySelector(".dive-top-slot-text");
    const oldWrap = document.getElementById("top-floor-select-wrap");
    if (oldWrap) oldWrap.remove();
    if (floorSlotEl) {
      let selEl = document.getElementById("top-floor-select");
      if (!selEl) {
        const curFloorSpan = document.getElementById("top-current-floor");
        if (curFloorSpan) curFloorSpan.style.display = "none";
        selEl = document.createElement("select");
        selEl.id = "top-floor-select";
        selEl.style.cssText =
          "pointer-events:auto;background:rgba(12,14,26,0.92);color:#f4cf72;border:1px solid rgba(244,207,114,0.55);border-radius:6px;padding:2px 6px;font-size:10px;font-weight:800;outline:none;cursor:pointer;";
        selEl.addEventListener("click", (e) => e.stopPropagation());
        selEl.addEventListener("change", (e) => {
          e.stopPropagation();
          const nextFloor = Math.max(1, Number(selEl.value) || 1);
          const nextCh = Math.min(
            CFG.maxChapter,
            Math.floor((nextFloor - 1) / 10) + 1
          );
          st.progress.floor = nextFloor;
          st.progress.chapter = nextCh;
          STATE.saveGame();
          const lbl = document.getElementById("top-current-floor");
          if (lbl) {
            lbl.textContent = st.progress.cleared
              ? `ENDLESS B${st.progress.floor}F`
              : `第${st.progress.chapter}章 B${st.progress.floor}F`;
          }
        });
        floorSlotEl.appendChild(selEl);
      }
      const maxF = Math.max(
        1,
        Number(st.progress.maxFloor) || Number(st.progress.floor) || 1
      );
      const curF = Math.max(1, Math.min(maxF, Number(st.progress.floor) || 1));
      const options = [];
      for (let f = 1; f <= maxF; f++) {
        const ch = Math.min(CFG.maxChapter, Math.floor((f - 1) / 10) + 1);
        options.push(
          `<option value="${f}" ${f === curF ? "selected" : ""}>第${ch}章 B${f}F${f === maxF ? "（最高）" : ""}</option>`
        );
      }
      selEl.innerHTML = options.join("");
    }

    const campHint = document.getElementById("camp-bg-hint");
    if (campImg) {
      campImg.onload = () => {
        campImg.classList.remove("hidden");
        if (campHint) campHint.classList.add("hidden");
      };
      campImg.onerror = () => {
        campImg.classList.add("hidden");
        if (campHint) campHint.classList.remove("hidden");
      };
      campImg.src = "assets/img/bg_camp.webp";
    }

    const tSuffix = p.jobTier >= 3 ? "_t3" : p.jobTier === 2 ? "_t2" : "";
    const campHeroArt = document.getElementById("camp-hero-art");
    if (campHeroArt) {
      campHeroArt.classList.remove("hero-tier-1", "hero-tier-2", "hero-tier-3");
      campHeroArt.classList.add(
        p.jobTier >= 3
          ? "hero-tier-3"
          : p.jobTier === 2
            ? "hero-tier-2"
            : "hero-tier-1"
      );
    }
    const heroFx = document.getElementById("camp-hero-fx");
    if (heroFx) {
      heroFx.src = `assets/img/fx_hero_${p.jobId}${tSuffix}.webp`;
    }
    const heroImg = document.getElementById("camp-hero-img");
    const heroLbl = document.getElementById("camp-hero-art-label");
    const gCode = p.gender === "female" ? "f" : "m";
    if (heroImg) {
      heroImg.onload = () => {
        heroImg.classList.remove("hidden");
        if (heroLbl) heroLbl.classList.add("hidden");
      };
      heroImg.onerror = () => {
        heroImg.classList.add("hidden");
        if (heroLbl) {
          heroLbl.classList.remove("hidden");
          heroLbl.textContent = `${p.name}（${comp.jobDisplayName || comp.job.name}）`;
        }
      };
      heroImg.src = `assets/img/hero_${gCode}_${p.jobId}${tSuffix}.webp`;
    }
  }

  function getSpiritEffectPath(spirit) {
    const star = spirit.star || 1;
    if (star >= 3) {
      return `assets/img/fx_spirit_${spirit.id}.webp`;
    }
    const jobGroupMap = {
      blade: 1,
      berserker: 1,
      rogue: 1,
      pyro: 2,
      frost: 2,
      aegis: 3,
      priest: 3,
      reaper: 4,
      weaver: 4,
      summoner: 4
    };
    const g = jobGroupMap[spirit.jobId] || 1;
    if (star === 2) {
      return `assets/img/fx_spirit_star2_${g}.webp`;
    }
    const meleeStar1 = new Set([
      "blade",
      "berserker",
      "rogue",
      "aegis",
      "reaper"
    ]);
    return `assets/img/fx_spirit_star1_${meleeStar1.has(spirit.jobId) ? 1 : 2}.webp`;
  }

  function renderHeroLayeredHtml(
    gender,
    jobId,
    labelText,
    sizeClass,
    includeBg = true,
    jobTier = null
  ) {
    const escapeHtml = core().escapeHtml;
    const st = STATE.get();
    const tier = jobTier || (st && st.player && st.player.jobTier) || 1;
    const tSuffix = tier >= 3 ? "_t3" : tier === 2 ? "_t2" : "";
    const gCode = gender === "female" ? "f" : "m";
    const bgPath = "assets/img/bg_camp.webp";
    const fxPath = `assets/img/fx_hero_${jobId}${tSuffix}.webp`;
    const spPath = `assets/img/hero_${gCode}_${jobId}${tSuffix}.webp`;

    return `
      <div class="layered-char-box ${sizeClass || ""} ${includeBg ? "" : "no-bg-mode"} zoomable-art" data-zoom-hero="1">
        ${includeBg ? `<img class="char-layer-bg" src="${bgPath}" alt="" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />` : ""}
        <img class="char-layer-fx" src="${fxPath}" alt="" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />
        <img class="char-layer-portrait" src="${spPath}" alt="${escapeHtml(labelText)}" onload="this.style.opacity='1';if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.style.opacity='0'" />
        <span class="char-layer-fallback">${escapeHtml(labelText)}</span>
      </div>
    `;
  }

  function renderSpiritShowcaseHtml(spirit, sizeClass, includeBg = true) {
    const escapeHtml = core().escapeHtml;
    const star = spirit.star || 1;
    const bgPath = `assets/img/spirit_bg_${spirit.id}.webp`;
    const fxImgPath = getSpiritEffectPath(spirit);
    const spPath = `assets/img/spirit_${spirit.id}.webp`;
    const fxClass = `rarity-fx-star${star}`;
    const starLabel = "★".repeat(star);
    return `
      <div class="spirit-showcase-box ${sizeClass || ""} ${fxClass} ${includeBg ? "" : "no-bg-mode"} zoomable-art" data-zoom-spirit="${spirit.id}">
        <span class="spirit-rarity-tag">${starLabel}</span>
        ${includeBg ? `<img class="spirit-layer-bg" src="${bgPath}" alt="" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />` : ""}
        <div class="spirit-layer-fx"></div>
        <img class="spirit-layer-fx-img" src="${fxImgPath}" alt="" onload="this.style.opacity='1'" onerror="this.style.opacity='0'" />
        <img class="spirit-layer-portrait" src="${spPath}" alt="${escapeHtml(spirit.name)}" onload="this.style.opacity='1';if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.style.opacity='0'" />
        <span class="spirit-layer-fallback">${escapeHtml(spirit.name)}</span>
      </div>
    `;
  }

  function renderSpiritShowcaseNoZoom(spirit, sizeClass) {
    return renderSpiritShowcaseHtml(spirit, sizeClass)
      .replace(/data-zoom-spirit="[^"]*"/g, "")
      .replace("zoomable-art", "");
  }

  function openHeroDetailModal() {
    const C = core();
    const {
      escapeHtml,
      renderSkillCategoryBadge,
      renderTagBadge,
      getSkillMetaBadges,
      getSkillCategoryKey,
      getSkillPowerText,
      openModal
    } = C;
    const st = STATE.get();
    const comp = STATE.getPlayerComputedStats();
    const p = st.player;
    const tierSk = (DATA.jobTierSkills && DATA.jobTierSkills[p.jobId]) || null;
    const isT2 = (p.jobTier || 1) >= 2;
    const isT3 = (p.jobTier || 1) >= 3;

    const tierHtml = tierSk
      ? `
      <div class="card-dark" style="display:flex;flex-direction:column;gap:5px;border-color:rgba(244,207,114,0.45);">
        <div class="field-label" style="color:#f4cf72;margin:0;">▼ 2次・3次職 固有パッシブ＆特別アクティブ</div>
        ${
          tierSk.t2Passive
            ? `<div style="font-size:10.5px;opacity:${isT2 ? "1" : "0.55"};line-height:1.4;">
                ${renderTagBadge(isT2 ? "2次解放" : "2次(Lv30)", isT2 ? "#0284c7" : "#475569")}
                <strong>${escapeHtml(tierSk.t2Passive.name)}：</strong>${escapeHtml(tierSk.t2Passive.desc || "")}
              </div>`
            : ""
        }
        ${
          tierSk.t2Active
            ? `<div style="font-size:10.5px;opacity:${isT2 ? "1" : "0.55"};line-height:1.4;">
                ${renderTagBadge(isT2 ? "2次技3" : "2次(Lv30)", isT2 ? "#7c3aed" : "#475569")}
                <strong>${escapeHtml(tierSk.t2Active.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(tierSk.t2Active.type || "技")} / CT:${tierSk.t2Active.ct ?? "-"}s / MP:${tierSk.t2Active.mp ?? "-"}]</small>
                <div style="color:#cbd5e1;margin-top:1px;">${escapeHtml(tierSk.t2Active.desc || "")}</div>
              </div>`
            : ""
        }
        ${
          tierSk.t3Passive
            ? `<div style="font-size:10.5px;opacity:${isT3 ? "1" : "0.55"};line-height:1.4;">
                ${renderTagBadge(isT3 ? "3次解放" : "3次(Lv70)", isT3 ? "#d97706" : "#475569")}
                <strong>${escapeHtml(tierSk.t3Passive.name)}：</strong>${escapeHtml(tierSk.t3Passive.desc || "")}
              </div>`
            : ""
        }
        ${
          tierSk.t3Active
            ? `<div style="font-size:10.5px;opacity:${isT3 ? "1" : "0.55"};line-height:1.4;">
                ${renderTagBadge(isT3 ? "3次奥義" : "3次(Lv70)", isT3 ? "#e11d48" : "#475569")}
                <strong>${escapeHtml(tierSk.t3Active.name)}</strong> <small style="color:#fde68a;">[${escapeHtml(tierSk.t3Active.type || "極意")} / CT:${tierSk.t3Active.ct ?? "-"}s / MP:${tierSk.t3Active.mp ?? "-"}]</small>
                <div style="color:#cbd5e1;margin-top:1px;">${escapeHtml(tierSk.t3Active.desc || "")}</div>
              </div>`
            : ""
        }
      </div>`
      : "";

    const passivesHtml = (comp.job.passives || [])
      .map((pa) => {
        const unlocked = p.level >= (pa.lv || 1);
        return `
        <div style="padding:5px 4px;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${unlocked ? "1" : "0.52"};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div style="font-size:11px;color:${unlocked ? "#fff" : "#94a3b8"};">
              ${renderSkillCategoryBadge("passive")}<strong>${escapeHtml(pa.name || "パッシブ")}</strong>
            </div>
            <span style="font-size:10px;color:${unlocked ? "#4ade80" : "#94a3b8"};font-weight:700;">${unlocked ? "発動中" : `Lv.${pa.lv}`}</span>
          </div>
          <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.4;">${escapeHtml(pa.desc || "")}</div>
        </div>`;
      })
      .join("");

    const skillsHtml = (comp.job.skillTree || [])
      .map((sk) => {
        const learned = p.level >= sk.lv;
        const catKey = getSkillCategoryKey(sk);
        return `
        <div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${learned ? "1" : "0.52"};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div style="font-size:11.5px;color:${learned ? "#fff" : "#94a3b8"};">
              ${renderSkillCategoryBadge(catKey)}<strong>${escapeHtml(sk.name)}</strong>
            </div>
            <span style="font-size:10px;color:${learned ? "#4ade80" : "#94a3b8"};font-weight:700;">${learned ? "習得済" : `Lv.${sk.lv}`}</span>
          </div>
          <div style="margin:3px 0;">${getSkillMetaBadges(sk, p.jobId)}</div>
          <div style="font-size:10px;color:#fde68a;">${getSkillPowerText(sk)}</div>
          ${sk.desc ? `<div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.4;">${escapeHtml(sk.desc)}</div>` : ""}
        </div>`;
      })
      .join("");

    openModal(
      "主人公詳細",
      `
      <div class="card-dark" style="display:flex;gap:12px;align-items:center;">
        ${renderHeroLayeredHtml(p.gender, p.jobId, comp.jobDisplayName || comp.job.name, "portrait-sm", true)}
        <div style="flex:1;min-width:0;">
          <h4 style="font-size:15px;">${escapeHtml(p.name)} <span class="lv-tag">Lv.${p.level}</span></h4>
          <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">性別：${p.gender === "female" ? "女性" : "男性"}（一人称：私）</div>
          <div style="font-size:11px;color:#e4be6a;">職業：${escapeHtml(comp.jobDisplayName || comp.job.name)} / ${escapeHtml(comp.buildName)}</div>
          <div style="font-size:10.5px;color:#cbd5e1;margin-top:4px;line-height:1.5;">
            HP:<b>${comp.maxHp}</b> / MP:<b>${comp.maxMp}</b><br>
            攻:<b>${comp.atk}</b> / 防:<b>${comp.def}</b> / 速:<b>${comp.spd.toFixed(2)}</b>
          </div>
        </div>
      </div>
      ${passivesHtml ? `<div class="card-dark" style="border-color:rgba(56,189,248,0.45);"><div class="field-label" style="color:#7dd3fc;">▼ 職業パッシブ（全4種）</div>${passivesHtml}</div>` : ""}
      ${tierHtml}
      <div class="card-dark">
        <div class="field-label">スキル・魔法ツリー（Lv.1〜Lv.100・全8種）</div>
        ${skillsHtml}
      </div>
    `
    );
  }

  function getSortedOwnedSpiritIds(sortKey) {
    const st = STATE.get();
    const ids = Object.keys(st.spiritsOwned || {});
    ids.sort((a, b) => {
      const sa = DATA.spirits.find((s) => s.id === a);
      const sb = DATA.spirits.find((s) => s.id === b);
      const oa = st.spiritsOwned[a] || { lb: 0, obtainedOrder: 0 };
      const ob = st.spiritsOwned[b] || { lb: 0, obtainedOrder: 0 };
      if (sortKey === "lb") return (ob.lb || 0) - (oa.lb || 0);
      if (sortKey === "order")
        return (oa.obtainedOrder || 0) - (ob.obtainedOrder || 0);
      return (sb ? sb.star : 0) - (sa ? sa.star : 0);
    });
    return ids;
  }

  function openPartyModal() {
    const { escapeHtml, openModal } = core();
    const st = STATE.get();
    const slotsHtml = [0, 1, 2]
      .map((idx) => {
        const spId = st.partySpiritIds[idx];
        if (!spId) {
          return `
          <div class="pt-slot-card pt-slot-empty" data-pt-slot="${idx}">
            <div class="spirit-showcase-box pt-showcase">
              <span class="spirit-layer-fallback">SLOT ${idx + 1}<br>未編成</span>
            </div>
            <div class="pt-slot-info">
              <div class="pt-slot-head">
                <strong style="color:#94a3b8;">SLOT ${idx + 1}（空き枠）</strong>
              </div>
              <div style="font-size:11px;color:#94a3b8;line-height:1.5;margin-top:6px;">
                タップして同行する英霊を編成できます。
              </div>
            </div>
          </div>`;
        }
        const sv = STATE.getSpiritComputedStats(spId);
        const sp = sv.spirit;
        const eqMap = (st.spiritEquips && st.spiritEquips[spId]) || {};
        const eqCount = Object.values(eqMap).filter(Boolean).length;
        const skillNames = (sp.skills || [])
          .slice(0, 3)
          .map((sk) => sk.name)
          .join(" / ");
        const spareCopies = Math.max(
          0,
          (sv.own.count || 1) - 1 - (sv.own.lb || 0)
        );
        return `
        <div class="pt-slot-card" data-pt-slot="${idx}">
          ${renderSpiritShowcaseNoZoom(sp, "pt-showcase")}
          <div class="pt-slot-info">
            <div class="pt-slot-head">
              <span class="pt-slot-num">SLOT ${idx + 1}</span>
              <strong class="pt-slot-name">${escapeHtml(sp.name)}</strong>
              <span class="lv-tag">+${sv.own.lb || 0}凸</span>
              <button type="button" class="btn-ghost-sm" data-pt-detail="${spId}" style="margin-left:auto;padding:2px 7px;font-size:9.5px;">詳細</button>
            </div>
            <div class="pt-slot-sub">
              <span>Lv.${sv.level}</span>
              <span>${escapeHtml(sv.job.name)}（${escapeHtml(sv.job.role)}）</span>
              <span>装備 ${eqCount}/7</span>
            </div>
            <div class="pt-slot-stats-grid">
              <span>HP <b>${sv.maxHp}</b></span>
              <span>MP <b>${sv.maxMp}</b></span>
              <span>攻 <b>${sv.atk}</b></span>
              <span>防 <b>${sv.def}</b></span>
              <span>速 <b>${sv.spd}</b></span>
              <span>凸素材 <b>${spareCopies}</b></span>
            </div>
            <div class="pt-slot-trait">特性：${escapeHtml(sp.trait || "なし")}</div>
            <div class="pt-slot-skills">技：${escapeHtml(skillNames || "なし")}</div>
          </div>
        </div>`;
      })
      .join("");

    openModal(
      "パーティー編成（同行英霊3枠）",
      `
      <div style="font-size:11px;color:#cbd5e1;text-align:center;">
        変更したい枠をタップすると英霊選択画面へ移動します
      </div>
      <div class="pt-three-slots">${slotsHtml}</div>
    `,
      { fixedHeight: true }
    );

    document.querySelectorAll("[data-pt-detail]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (SOUND) SOUND.playSe("click");
        openSpiritDetailModal(btn.dataset.ptDetail, () => openPartyModal());
      });
    });

    document.querySelectorAll("[data-pt-slot]").forEach((el) => {
      el.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activePartySlot = parseInt(el.dataset.ptSlot, 10);
        const curSpId = st.partySpiritIds[activePartySlot] || null;
        openPartySelectModal(activePartySlot, curSpId);
      });
    });
  }

  function openPartySelectModal(slotIdx, pickedSpiritId) {
    const { escapeHtml, openModal } = core();
    const st = STATE.get();
    const ownedIds = getSortedOwnedSpiritIds(activeSpiritSort);
    const pickedSv = pickedSpiritId
      ? STATE.getSpiritComputedStats(pickedSpiritId)
      : null;

    const poolHtml = ownedIds
      .map((id) => {
        const sv = STATE.getSpiritComputedStats(id);
        const inPtIdx = st.partySpiritIds.indexOf(id);
        const isPicked = id === pickedSpiritId;
        const statusLabel = isPicked
          ? "選択中"
          : inPtIdx !== -1
            ? `枠${inPtIdx + 1}に編成中`
            : `+${sv.own.lb || 0}凸`;
        return `
        <div class="spirit-tile ${inPtIdx !== -1 ? "in-pt" : ""} ${isPicked ? "selected-pick" : ""}" data-pick-spirit="${id}">
          ${renderSpiritShowcaseNoZoom(sv.spirit, "tile-showcase")}
          <div style="font-size:11px;font-weight:700;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(sv.spirit.name)}</div>
          <div style="font-size:9px;color:${isPicked ? "#f4cf72" : inPtIdx !== -1 ? "#4ade80" : "#94a3b8"};">${statusLabel}</div>
        </div>`;
      })
      .join("");

    openModal(
      `枠${slotIdx + 1} の英霊を選択`,
      `
      <div class="sticky-top-bar">
        <div class="tab-bar" style="margin-bottom:0;">
          <button type="button" class="tab-btn ${activeSpiritSort === "rarity" ? "active" : ""}" data-ptsel-sort="rarity">レアリティ順</button>
          <button type="button" class="tab-btn ${activeSpiritSort === "lb" ? "active" : ""}" data-ptsel-sort="lb">限界突破順</button>
          <button type="button" class="tab-btn ${activeSpiritSort === "order" ? "active" : ""}" data-ptsel-sort="order">獲得順</button>
        </div>
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 10px;">
          <div style="font-size:11px;min-width:0;flex:1;">
            選択中：<strong style="color:#f4cf72;">${pickedSv ? escapeHtml(pickedSv.spirit.name) : "なし（未編成）"}</strong>
            ${pickedSv ? `<div style="font-size:9.5px;color:#94a3b8;">${escapeHtml(pickedSv.job.name)} / HP:${pickedSv.maxHp} 攻:${pickedSv.atk}</div><div style="font-size:9px;color:#e4be6a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(pickedSv.spirit.trait || "")}</div>` : ""}
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            ${pickedSv ? `<button type="button" id="btn-ptsel-detail" class="btn-ghost-sm">詳細</button>` : ""}
            <button type="button" id="btn-ptsel-clear" class="btn-ghost-sm">外す</button>
            <button type="button" id="btn-ptsel-cancel" class="btn-ghost-sm">戻る</button>
            <button type="button" id="btn-ptsel-ok" class="btn-primary-sm">OK</button>
          </div>
        </div>
      </div>
      <div class="spirit-grid">${poolHtml}</div>
    `,
      { fixedHeight: true, onBack: () => openPartyModal() }
    );

    document.querySelectorAll("[data-ptsel-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        activeSpiritSort = btn.dataset.ptselSort;
        openPartySelectModal(slotIdx, pickedSpiritId);
      });
    });

    document.querySelectorAll("[data-pick-spirit]").forEach((el) => {
      el.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openPartySelectModal(slotIdx, el.dataset.pickSpirit);
      });
    });

    document
      .getElementById("btn-ptsel-detail")
      ?.addEventListener("click", () => {
        if (!pickedSpiritId) return;
        if (SOUND) SOUND.playSe("click");
        openSpiritDetailModal(pickedSpiritId, () =>
          openPartySelectModal(slotIdx, pickedSpiritId)
        );
      });

    document
      .getElementById("btn-ptsel-cancel")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openPartyModal();
      });

    document
      .getElementById("btn-ptsel-clear")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        st.partySpiritIds[slotIdx] = null;
        st.partySpiritIds = st.partySpiritIds.filter(Boolean);
        STATE.saveGame();
        openPartyModal();
      });

    document.getElementById("btn-ptsel-ok")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      if (pickedSpiritId) {
        const existingIdx = st.partySpiritIds.indexOf(pickedSpiritId);
        if (existingIdx !== -1 && existingIdx !== slotIdx) {
          const prevInTarget = st.partySpiritIds[slotIdx] || null;
          st.partySpiritIds[existingIdx] = prevInTarget;
        }
        st.partySpiritIds[slotIdx] = pickedSpiritId;
        st.partySpiritIds = st.partySpiritIds.filter(Boolean).slice(0, 3);
      } else {
        st.partySpiritIds[slotIdx] = null;
        st.partySpiritIds = st.partySpiritIds.filter(Boolean);
      }
      STATE.saveGame();
      openPartyModal();
    });
  }

  function openSpiritsListModal() {
    const { escapeHtml, openModal } = core();
    const st = STATE.get();
    let ids = Object.keys(st.spiritsOwned);
    ids.sort((a, b) => {
      const sa = DATA.spirits.find((s) => s.id === a);
      const sb = DATA.spirits.find((s) => s.id === b);
      const oa = st.spiritsOwned[a] || { lb: 0, obtainedOrder: 0 };
      const ob = st.spiritsOwned[b] || { lb: 0, obtainedOrder: 0 };
      if (activeSpiritSort === "lb") return (ob.lb || 0) - (oa.lb || 0);
      if (activeSpiritSort === "order")
        return (oa.obtainedOrder || 0) - (ob.obtainedOrder || 0);
      return (sb ? sb.star : 0) - (sa ? sa.star : 0);
    });

    const cards = ids
      .map((id) => {
        const sv = STATE.getSpiritComputedStats(id);
        return `
        <div class="card-dark" style="display:flex;gap:10px;align-items:center;cursor:pointer;" data-open-spirit="${id}">
          ${renderSpiritShowcaseHtml(sv.spirit, "mini-showcase")}
          <div style="flex:1;">
            <strong>${escapeHtml(sv.spirit.name)}</strong> <span class="lv-tag">+${sv.own.lb || 0}凸</span>
            <div style="font-size:10px;color:#cbd5e1;">Lv.${sv.level} / ${escapeHtml(sv.job.name)}</div>
            <div style="font-size:10px;color:#e4be6a;">${escapeHtml(sv.spirit.trait)}</div>
          </div>
          <span class="detail-hint">詳細 ▶</span>
        </div>`;
      })
      .join("");

    openModal(
      "所持英霊一覧",
      `
      <div class="tab-bar">
        <button type="button" class="tab-btn ${activeSpiritSort === "rarity" ? "active" : ""}" data-sp-sort="rarity">レアリティ順</button>
        <button type="button" class="tab-btn ${activeSpiritSort === "lb" ? "active" : ""}" data-sp-sort="lb">限界突破順</button>
        <button type="button" class="tab-btn ${activeSpiritSort === "order" ? "active" : ""}" data-sp-sort="order">獲得順</button>
      </div>
      ${cards || "<p>英霊を召喚しましょう。</p>"}
    `
    );

    document.querySelectorAll("[data-sp-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSpiritSort = btn.dataset.spSort;
        openSpiritsListModal();
      });
    });
    document.querySelectorAll("[data-open-spirit]").forEach((el) => {
      el.addEventListener("click", () => {
        openSpiritDetailModal(el.dataset.openSpirit);
      });
    });
  }

  function openSpiritDetailModal(spId, onBack = null) {
    const C = core();
    const {
      escapeHtml,
      renderSkillCategoryBadge,
      getSkillMetaBadges,
      getSkillCategoryKey,
      getSkillPowerText,
      openModal,
      showAbyssConfirm,
      showAbyssNotice
    } = C;
    const st = STATE.get();
    const sp = DATA.spirits.find((s) => s.id === spId);
    if (!sp) return;
    const owned = Boolean(st.spiritsOwned && st.spiritsOwned[spId]);
    const sv = owned
      ? STATE.getSpiritComputedStats(spId)
      : {
          spirit: sp,
          own: { lb: 0, count: 0 },
          level: 1,
          maxHp: "-",
          maxMp: "-",
          atk: "-",
          def: "-"
        };
    const maxLb = CFG.gacha.maxLimitBreak || 10;
    const curLb = sv.own.lb || 0;
    const isMaxLb = curLb >= maxLb;
    const spareCopies = owned
      ? Math.max(0, (sv.own.count || 1) - 1 - curLb)
      : 0;
    const backBtnHtml =
      typeof onBack === "function"
        ? `<div style="margin-bottom:6px;"><button type="button" id="btn-spirit-detail-back" class="btn-ghost-sm">◀ 戻る</button></div>`
        : "";

    const passivesHtml =
      Array.isArray(sp.passives) && sp.passives.length
        ? sp.passives
            .map((pa, i) => {
              const unlocked = sv.level >= (pa.lv || 1);
              return `
            <div style="padding:4px 2px;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${unlocked ? "1" : "0.52"};display:flex;justify-content:space-between;align-items:center;gap:6px;">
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
        <div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${learned ? "1" : "0.52"};">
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

    const lbButtonHtml = isMaxLb
      ? `<button type="button" id="btn-do-lb" class="btn-ghost-sm" style="margin-top:8px;opacity:0.65;cursor:not-allowed;" disabled>最大限界突破済（MAX）</button>`
      : spareCopies > 0
        ? `<button type="button" id="btn-do-lb" class="btn-primary-sm" style="margin-top:8px;">限界突破する（かぶり素材：${spareCopies}体）</button>`
        : `<button type="button" id="btn-do-lb" class="btn-ghost-sm" style="margin-top:8px;opacity:0.65;cursor:not-allowed;" disabled>限界突破不可（かぶり所持なし）</button>`;

    openModal(
      `${sp.name} 詳細`,
      `
      ${backBtnHtml}
      <div class="card-dark" style="text-align:center;">
        ${renderSpiritShowcaseHtml(sp, "detail-showcase")}
        <h4 style="margin-top:8px;font-size:15px;">${escapeHtml(sp.name)} <span class="lv-tag">+${curLb}/${maxLb}凸</span></h4>
        <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">
          性別：${escapeHtml(sp.gender)} / 身長：${escapeHtml(sp.height)} / 体重：${escapeHtml(sp.weight)}<br>
          好きなもの：${escapeHtml(sp.favorite)}
        </div>
        <div style="font-size:11px;color:#e4be6a;margin-top:4px;">HP:${sv.maxHp} / MP:${sv.maxMp} / 攻:${sv.atk} / 防:${sv.def}</div>
        <div style="font-size:10px;color:#94a3b8;margin-top:4px;">※限界突破は同一英霊のかぶり所持でのみ行えます</div>
        ${lbButtonHtml}
      </div>
      <div class="card-dark">
        <div class="field-label">プロフィール・物語</div>
        <p style="font-size:11px;line-height:1.55;color:#cbd5e1;">${escapeHtml(sp.bio)}</p>
        <p style="font-size:11px;line-height:1.55;color:#94a3b8;margin-top:6px;">${escapeHtml(sp.storySetting || "")}</p>
      </div>
      <div class="card-dark" style="border-color:rgba(56,189,248,0.45);">
        <div class="field-label" style="color:#7dd3fc;margin-bottom:4px;">▼ パッシブ特性（★${sp.star}：全${sp.star}種）</div>
        ${passivesHtml}
      </div>
      <div class="card-dark">
        <div class="field-label">習得スキル・魔法（全8種）</div>
        ${skillsHtml}
      </div>
    `,
      { onBack }
    );

    document
      .getElementById("btn-spirit-detail-back")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        if (typeof onBack === "function") onBack();
      });

    if (owned && !isMaxLb && spareCopies > 0) {
      document.getElementById("btn-do-lb")?.addEventListener("click", () => {
        showAbyssConfirm(
          `${sp.name}を限界突破（+${curLb + 1}凸）しますか？\n（同一英霊のかぶり素材を1体消費します）`,
          "限界突破の確認",
          () => {
            const res = FORGE_GACHA.limitBreakSpirit(spId);
            showAbyssNotice(
              res.msg,
              res.ok ? "限界突破成功！" : "限界突破不可",
              !res.ok
            );
            if (res.ok) {
              STATE.saveGame();
              openSpiritDetailModal(spId, onBack);
            }
          },
          false
        );
      });
    }
  }

  function getActiveMemberTargets() {
    const st = STATE.get();
    const list = [
      {
        key: "player",
        label: `${st.player.name}（主人公）`,
        eqMap: st.player.equipment
      }
    ];
    (st.partySpiritIds || []).filter(Boolean).forEach((spId) => {
      const sp = DATA.spirits.find((s) => s.id === spId);
      if (sp) {
        if (!st.spiritEquips[spId]) {
          st.spiritEquips[spId] = {
            頭: null,
            鎧: null,
            腕: null,
            腰: null,
            足: null,
            武器: null,
            盾: null
          };
        }
        list.push({
          key: spId,
          label: `${sp.name}（同行英霊）`,
          eqMap: st.spiritEquips[spId]
        });
      }
    });
    return list;
  }

  function openStatusModal() {
    const { escapeHtml, openModal, showAbyssConfirm } = core();
    const st = STATE.get();
    const targets = getActiveMemberTargets();
    const curTarget =
      targets.find((t) => t.key === activeStatusTarget) || targets[0];
    activeStatusTarget = curTarget.key;

    const targetTabs = targets
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${t.key === activeStatusTarget ? "active" : ""}" data-st-target="${t.key}">${escapeHtml(t.label)}</button>`
      )
      .join("");

    const isPlayer = curTarget.key === "player";
    const p = st.player;

    if (isPlayer) {
      const comp = STATE.getPlayerComputedStats();
      const allocRow = (statKey, label) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;">
          <span>${label}：<strong>${p.stats[statKey]}</strong></span>
          <button type="button" class="btn-primary-sm" data-alloc="${statKey}" ${p.sp > 0 ? "" : "disabled"}>+1</button>
        </div>`;

      openModal(
        "ステータス強化",
        `
        <div class="tab-bar">${targetTabs}</div>
        <div class="card-dark">
          <div>Lv.${p.level}（EXP ${p.exp} / ${STATE.getReqExp(p.level)}） / 残りSP：<strong>${p.sp}</strong></div>
          <div style="margin-top:4px;color:#e4be6a;">HP:${comp.maxHp} / MP:${comp.maxMp} / 攻撃:${comp.atk} / 防御:${comp.def} / 速度:${comp.spd.toFixed(2)}</div>
          <div style="margin-top:4px;font-size:10px;color:#cbd5e1;">
            会心率上限:<b>75%</b> ／ 会心ダメ:<b>150〜350%</b> ／ 回避上限:<b>65%</b> ／ 防御貫通上限:<b>70%</b>
          </div>
          <div style="margin-top:4px;font-size:10px;color:#a5b4fc;">
            職業：${escapeHtml(comp.jobDisplayName || comp.job.name)}（${escapeHtml(comp.job.role)}）
          </div>
        </div>
        <div class="card-dark">
          ${allocRow("vit", "VIT（体力・防御）")}
          ${allocRow("mnd", "MND（精神・MP）")}
          ${allocRow("str", "STR（攻撃力）")}
          ${allocRow("agi", "AGI（素早さ）")}
          <button type="button" id="btn-reset-sp" class="btn-ghost-abyss" style="margin-top:8px;">再割り振り</button>
        </div>
      `
      );

      document.querySelectorAll("[data-alloc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (p.sp <= 0) return;
          p.stats[btn.dataset.alloc] += 1;
          p.sp -= 1;
          const nextComp = STATE.getPlayerComputedStats();
          p.hp = nextComp.maxHp;
          p.mp = nextComp.maxMp;
          STATE.saveGame();
          renderTopScreen();
          openStatusModal();
        });
      });

      document.getElementById("btn-reset-sp")?.addEventListener("click", () => {
        const refund = p.stats.vit + p.stats.mnd + p.stats.str + p.stats.agi;
        if (refund <= 0) return;
        showAbyssConfirm(
          `振り分けたステータス（${refund} SP分）をすべてリセットしますか？`,
          "再割り振りの確認",
          () => {
            p.stats = { vit: 0, mnd: 0, str: 0, agi: 0 };
            p.sp += refund;
            STATE.saveGame();
            renderTopScreen();
            openStatusModal();
          },
          true
        );
      });
    } else {
      const sv = STATE.getSpiritComputedStats(curTarget.key);
      if (!st.spiritStats) st.spiritStats = {};
      if (!st.spiritStats[curTarget.key]) {
        st.spiritStats[curTarget.key] = { vit: 0, mnd: 0, str: 0, agi: 0 };
      }
      const spStats = st.spiritStats[curTarget.key];
      const usedSp = spStats.vit + spStats.mnd + spStats.str + spStats.agi;
      const totalSp = (sv.level - 1) * 2 + (sv.own.lb || 0) * 3;
      const remainSp = Math.max(0, totalSp - usedSp);

      const allocRow = (statKey, label) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;">
          <span>${label}：<strong>${spStats[statKey]}</strong></span>
          <button type="button" class="btn-primary-sm" data-sp-alloc="${statKey}" ${remainSp > 0 ? "" : "disabled"}>+1</button>
        </div>`;

      openModal(
        "ステータス強化",
        `
        <div class="tab-bar">${targetTabs}</div>
        <div class="card-dark">
          <div>${escapeHtml(sv.spirit.name)} Lv.${sv.level}（+${sv.own.lb || 0}凸） / 残りSP：<strong>${remainSp}</strong></div>
          <div style="margin-top:4px;color:#e4be6a;">HP:${sv.maxHp} / MP:${sv.maxMp} / 攻撃:${sv.atk} / 防御:${sv.def} / 速度:${sv.spd}</div>
        </div>
        <div class="card-dark">
          ${allocRow("vit", "VIT（体力・防御）")}
          ${allocRow("mnd", "MND（精神・MP）")}
          ${allocRow("str", "STR（攻撃力）")}
          ${allocRow("agi", "AGI（素早さ）")}
          <button type="button" id="btn-reset-sp-spirit" class="btn-ghost-abyss" style="margin-top:8px;">再割り振り</button>
        </div>
      `
      );

      document.querySelectorAll("[data-sp-alloc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (remainSp <= 0) return;
          spStats[btn.dataset.spAlloc] += 1;
          STATE.saveGame();
          openStatusModal();
        });
      });

      document
        .getElementById("btn-reset-sp-spirit")
        ?.addEventListener("click", () => {
          if (usedSp <= 0) return;
          showAbyssConfirm(
            `${sv.spirit.name}の振り分けステータス（${usedSp} SP分）をリセットしますか？`,
            "再割り振りの確認",
            () => {
              st.spiritStats[curTarget.key] = {
                vit: 0,
                mnd: 0,
                str: 0,
                agi: 0
              };
              STATE.saveGame();
              openStatusModal();
            },
            true
          );
        });
    }

    document.querySelectorAll("[data-st-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeStatusTarget = btn.dataset.stTarget;
        openStatusModal();
      });
    });
  }

  function openJobAndBuildModal() {
    const { escapeHtml, openModal } = core();
    const st = STATE.get();
    const p = st.player;
    const comp = STATE.getPlayerComputedStats();
    const curTier = Math.max(1, Math.min(3, Number(p.jobTier) || 1));
    const tiers = (DATA.jobTiers && DATA.jobTiers[p.jobId]) || {};
    const canT2 = STATE.canUnlockJobTier
      ? STATE.canUnlockJobTier(2)
      : p.level >= 30;
    const canT3 = STATE.canUnlockJobTier
      ? STATE.canUnlockJobTier(3)
      : p.level >= 70;

    const nextTier = curTier === 1 ? 2 : 3;
    const nextInfo = tiers[nextTier] || {
      name: "未定",
      reqLv: nextTier === 2 ? 30 : 70,
      desc: ""
    };
    const nextUnlocked = nextTier === 2 ? canT2 : canT3;
    const tierCardHtml = `
      <div class="card-dark" style="border-color:rgba(165,180,252,0.45);">
        <div class="field-label" style="color:#a5b4fc;margin-bottom:6px;">▼ 転職段階（現在：${curTier}次職 / ${escapeHtml(comp.jobDisplayName)}）</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
          <button type="button" class="tab-btn ${curTier === 1 ? "active" : ""}" data-set-tier="1">1次職</button>
          <button type="button" class="tab-btn ${curTier === 2 ? "active" : ""}" data-set-tier="2" ${canT2 ? "" : "disabled"}>2次職${canT2 ? "" : "🔒"}</button>
          <button type="button" class="tab-btn ${curTier === 3 ? "active" : ""}" data-set-tier="3" ${canT3 ? "" : "disabled"}>3次職${canT3 ? "" : "🔒"}</button>
        </div>
        <div style="padding:8px;border-radius:8px;background:rgba(10,12,22,0.65);border:1px solid rgba(255,255,255,0.1);">
          <div style="font-size:11px;font-weight:700;color:${nextUnlocked ? "#4ade80" : "#f4cf72"};">
            ${nextTier}次職：${escapeHtml(nextInfo.name)}（${nextUnlocked ? "解放済み" : `未開放・条件：Lv.${nextInfo.reqLv}`}）
          </div>
          ${
            nextUnlocked
              ? `<p style="font-size:10.5px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${escapeHtml(nextInfo.desc || "")}</p>`
              : `<p style="font-size:10px;color:#94a3b8;margin-top:4px;">条件を満たすまでクラス名と転職条件のみ表示されます。</p>`
          }
        </div>
      </div>`;

    const jobsHtml = DATA.jobs
      .map((j) => {
        const isCur = j.id === p.jobId;
        return `
        <button type="button" class="job-chip ${isCur ? "active" : ""}" data-change-job="${j.id}">
          <strong>${escapeHtml(j.name)} ${isCur ? "★" : ""}</strong>
          <small>${escapeHtml(j.role)}</small>
        </button>`;
      })
      .join("");

    const buildsHtml = comp.builds
      .map(
        (bName, idx) => `
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;">
          <div>
            <strong>${escapeHtml(bName)}</strong>
            <div style="font-size:10px;color:#94a3b8;">${escapeHtml(comp.job.name)} 専用ビルド</div>
          </div>
          <button type="button" class="${p.buildIndex === idx ? "btn-ghost-sm" : "btn-primary-sm"}" data-build-idx="${idx}">
            ${p.buildIndex === idx ? "選択中" : "選択"}
          </button>
        </div>`
      )
      .join("");

    openModal(
      "転職・性別・ビルド編成",
      `
      <div style="display:flex;justify-content:flex-end;margin-bottom:4px;">
        <button type="button" id="btn-open-skillset-from-job" class="btn-secondary-abyss" style="width:auto;min-height:32px;padding:4px 12px;font-size:11px;">⚙ スキルマイセット登録（S1〜S3）</button>
      </div>
      <div class="card-dark" style="display:flex;gap:12px;align-items:center;border-color:rgba(228,190,106,0.45);">
        ${renderHeroLayeredHtml(p.gender, p.jobId, comp.jobDisplayName, "portrait-sm", true, curTier)}
        <div style="flex:1;min-width:0;">
          <div class="role-badge">${escapeHtml(comp.job.role)}</div>
          <h4 style="font-size:15px;color:#fff;">${escapeHtml(comp.jobDisplayName)}</h4>
          <p style="font-size:11px;color:#cbd5e1;line-height:1.45;margin-top:3px;">${escapeHtml((tiers[curTier] && tiers[curTier].desc) || comp.job.desc)}</p>
          <div style="font-size:10px;color:#e4be6a;margin-top:4px;">装備適正：${escapeHtml(comp.job.equipHint)}</div>
        </div>
      </div>

      ${tierCardHtml}

      <div class="card-dark" style="border-color:rgba(56,189,248,0.45);">
        <div class="field-label" style="color:#7dd3fc;margin-bottom:6px;">▼ サブ職パッシブ継承枠（最大3枠）</div>
        <div style="font-size:10px;color:#cbd5e1;margin-bottom:6px;">他職業の2次・3次パッシブを最大3つまで継承できます。</div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${[0, 1, 2]
            .map((slotIdx) => {
              const curVal = (p.subPassives && p.subPassives[slotIdx]) || "";
              const opts = DATA.jobs
                .filter((j) => j.id !== p.jobId)
                .map((j) => {
                  const ts =
                    (DATA.jobTierSkills && DATA.jobTierSkills[j.id]) || {};
                  const p2 = ts.t2Passive ? ts.t2Passive.name : "";
                  const p3 = ts.t3Passive ? ts.t3Passive.name : "";
                  return [
                    p2
                      ? `<option value="${j.id}:t2" ${curVal === `${j.id}:t2` ? "selected" : ""}>${escapeHtml(j.name)} [2次] ${escapeHtml(p2)}</option>`
                      : "",
                    p3
                      ? `<option value="${j.id}:t3" ${curVal === `${j.id}:t3` ? "selected" : ""}>${escapeHtml(j.name)} [3次] ${escapeHtml(p3)}</option>`
                      : ""
                  ].join("");
                })
                .join("");
              return `
                <label style="font-size:10px;display:flex;align-items:center;gap:6px;">
                  <span style="min-width:44px;color:#f4cf72;font-weight:700;">枠${slotIdx + 1}</span>
                  <select class="input-abyss" data-sub-passive-slot="${slotIdx}" style="padding:4px 6px;font-size:10.5px;flex:1;">
                    <option value="" ${!curVal ? "selected" : ""}>未設定</option>
                    ${opts}
                  </select>
                </label>`;
            })
            .join("")}
        </div>
      </div>

      <div class="card-dark" style="padding:10px;">
        <div class="field-label" style="color:#f4cf72;margin-bottom:6px;">▼ 性別切替（立ち絵連動）</div>
        <div class="gender-selector">
          <button type="button" class="btn-choice ${p.gender !== "female" ? "active" : ""}" data-switch-gender="male">男性</button>
          <button type="button" class="btn-choice ${p.gender === "female" ? "active" : ""}" data-switch-gender="female">女性</button>
        </div>
      </div>

      <div class="field-label" style="color:#f4cf72;margin-top:2px;">▼ ステップ1：職業を選ぶ（いつでも転職可能）</div>
      <div class="job-list-grid">${jobsHtml}</div>

      <div class="field-label" style="color:#a5b4fc;margin-top:6px;">▼ ステップ2：${escapeHtml(comp.job.name)} のビルドを選ぶ</div>
      <div style="display:flex;flex-direction:column;gap:6px;">${buildsHtml}</div>
    `
    );

    document
      .getElementById("btn-open-skillset-from-job")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        openSkillSetModal();
      });

    document.querySelectorAll("[data-set-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextT = Number(btn.dataset.setTier) || 1;
        if (STATE.canUnlockJobTier && !STATE.canUnlockJobTier(nextT)) return;
        if (SOUND) SOUND.playSe("skill");
        p.jobTier = nextT;
        const nextComp = STATE.getPlayerComputedStats();
        p.hp = Math.min(p.hp || nextComp.maxHp, nextComp.maxHp);
        p.mp = Math.min(p.mp || nextComp.maxMp, nextComp.maxMp);
        STATE.saveGame();
        renderTopScreen();
        openJobAndBuildModal();
      });
    });

    document.querySelectorAll("[data-switch-gender]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        p.gender = btn.dataset.switchGender;
        STATE.saveGame();
        renderTopScreen();
        openJobAndBuildModal();
      });
    });

    document.querySelectorAll("[data-change-job]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("skill");
        if (!p.skillSetsByJob) p.skillSetsByJob = {};
        if (Array.isArray(p.skillSets) && p.skillSets.length >= 3) {
          p.skillSetsByJob[p.jobId] = p.skillSets;
        }
        p.jobId = btn.dataset.changeJob;
        p.buildIndex = 0;
        if (
          !Array.isArray(p.skillSetsByJob[p.jobId]) ||
          p.skillSetsByJob[p.jobId].length < 3
        ) {
          p.skillSetsByJob[p.jobId] = [
            { name: "セット1（汎用）", activeIds: [], ultimateId: "" },
            { name: "セット2（ボス）", activeIds: [], ultimateId: "" },
            { name: "セット3（耐久）", activeIds: [], ultimateId: "" }
          ];
        }
        p.skillSets = p.skillSetsByJob[p.jobId];
        const nextComp = STATE.getPlayerComputedStats();
        p.hp = Math.min(p.hp || nextComp.maxHp, nextComp.maxHp);
        p.mp = Math.min(p.mp || nextComp.maxMp, nextComp.maxMp);
        STATE.saveGame();
        renderTopScreen();
        openJobAndBuildModal();
      });
    });

    document.querySelectorAll("[data-build-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        p.buildIndex = parseInt(btn.dataset.buildIdx, 10);
        STATE.saveGame();
        renderTopScreen();
        openJobAndBuildModal();
      });
    });

    document.querySelectorAll("[data-sub-passive-slot]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const nextList = [0, 1, 2].map((i) => {
          const el = document.querySelector(`[data-sub-passive-slot="${i}"]`);
          return el ? el.value : (p.subPassives && p.subPassives[i]) || "";
        });
        if (STATE.setSubPassives) STATE.setSubPassives(nextList);
        else p.subPassives = nextList.filter(Boolean).slice(0, 3);
        STATE.saveGame();
        if (SOUND) SOUND.playSe("click");
      });
    });
  }

  function openSkillSetModal() {
    const C = core();
    const {
      escapeHtml,
      renderSkillCategoryBadge,
      getSkillCategoryKey,
      openModal,
      showAbyssNotice
    } = C;
    const st = STATE.get();
    const p = st.player;
    const comp = STATE.getPlayerComputedStats();
    const job = comp.job;

    const normalCandidates = [];
    const specialCandidates = [];
    const ultCandidates = [];
    (job.skillTree || []).forEach((sk) => {
      if (p.level < sk.lv) return;
      const cat = getSkillCategoryKey(sk);
      const item = {
        id: sk.name,
        label: `${sk.name} (Lv.${sk.lv} / CT:${sk.ct}s / MP:${sk.mp})`
      };
      if (cat === "ult") ultCandidates.push(item);
      else if (cat === "special") specialCandidates.push(item);
      else normalCandidates.push(item);
    });
    if (!normalCandidates.length) {
      (job.skills || ["技1", "技2"]).forEach((n) => {
        normalCandidates.push({ id: n, label: n });
      });
    }

    if (!p.skillSetsByJob) p.skillSetsByJob = {};
    if (
      !Array.isArray(p.skillSetsByJob[p.jobId]) ||
      p.skillSetsByJob[p.jobId].length < 3
    ) {
      p.skillSetsByJob[p.jobId] = [
        { name: "セット1（汎用）", activeIds: [], ultimateId: "" },
        { name: "セット2（ボス）", activeIds: [], ultimateId: "" },
        { name: "セット3（耐久）", activeIds: [], ultimateId: "" }
      ];
    }
    p.skillSets = p.skillSetsByJob[p.jobId];

    const activeIdx = Math.max(
      0,
      Math.min(2, Number(p.activeSkillSetIndex) || 0)
    );

    const makeOpts = (list, selectedVal, emptyLabel) => {
      const emptyOpt = `<option value="" ${!selectedVal ? "selected" : ""}>${escapeHtml(emptyLabel)}</option>`;
      return (
        emptyOpt +
        list
          .map(
            (c) =>
              `<option value="${escapeHtml(c.id)}" ${selectedVal === c.id ? "selected" : ""}>${escapeHtml(c.label)}</option>`
          )
          .join("")
      );
    };

    const cardsHtml = p.skillSets
      .map((s, idx) => {
        const acts = Array.isArray(s.activeIds) ? s.activeIds : [];
        return `
          <div class="card-dark" style="display:flex;flex-direction:column;gap:6px;border-color:${idx === activeIdx ? "#e4be6a" : "rgba(255,255,255,0.12)"};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong style="color:${idx === activeIdx ? "#f4cf72" : "#cbd5e1"};font-size:12px;">S${idx + 1} マイセット</strong>
              ${idx === activeIdx ? '<span style="font-size:9px;background:#e4be6a;color:#141008;padding:1px 6px;border-radius:4px;font-weight:800;">使用中</span>' : `<button type="button" class="btn-ghost-sm" data-ss-use="${idx}" style="font-size:10px;padding:2px 8px;">使用</button>`}
            </div>
            <label style="font-size:10.5px;">セット名
              <input type="text" class="input-abyss" data-ss-name="${idx}" value="${escapeHtml(s.name || `セット${idx + 1}`)}" maxlength="12" style="padding:5px 8px;font-size:11.5px;" />
            </label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
              ${[0, 1, 2]
                .map(
                  (slot) => `
                  <label style="font-size:10px;">${renderSkillCategoryBadge("normal")}技${slot + 1}
                    <select class="input-abyss" data-ss-slot="${idx}_${slot}" style="padding:4px 5px;font-size:10.5px;">
                      ${makeOpts(normalCandidates, acts[slot] || "", "自動（通常）")}
                    </select>
                  </label>`
                )
                .join("")}
              <label style="font-size:10px;">${renderSkillCategoryBadge("special")}技4（特殊専用）
                <select class="input-abyss" data-ss-slot="${idx}_3" style="padding:4px 5px;font-size:10.5px;">
                  ${makeOpts(specialCandidates, acts[3] || "", specialCandidates.length ? "自動（特殊）" : "未習得（Lv.15〜）")}
                </select>
              </label>
            </div>
            <label style="font-size:10px;">${renderSkillCategoryBadge("ult")}奥義枠（奥義専用）
              <select class="input-abyss" data-ss-ult="${idx}" style="padding:4px 5px;font-size:10.5px;">
                ${makeOpts(ultCandidates, s.ultimateId || "", ultCandidates.length ? "自動（奥義）" : "未習得（Lv.100）")}
              </select>
            </label>
            <button type="button" class="btn-primary-sm" data-ss-save="${idx}">S${idx + 1} を保存</button>
          </div>`;
      })
      .join("");

    openModal(
      "スキルマイセット登録（S1〜S3）",
      `
      <div style="font-size:11px;color:#cbd5e1;line-height:1.5;">
        技1〜3は${renderSkillCategoryBadge("normal")}、技4は${renderSkillCategoryBadge("special")}、奥義枠は${renderSkillCategoryBadge("ult")}をそれぞれ登録できます。
      </div>
      ${cardsHtml}
    `,
      { fixedHeight: true, onBack: () => openJobAndBuildModal() }
    );

    document.querySelectorAll("[data-ss-use]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ssUse) || 0;
        if (typeof STATE.setActiveSkillSet === "function") {
          STATE.setActiveSkillSet(idx);
        } else {
          p.activeSkillSetIndex = idx;
        }
        STATE.saveGame();
        if (SOUND) SOUND.playSe("click");
        openSkillSetModal();
      });
    });

    document.querySelectorAll("[data-ss-save]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ssSave) || 0;
        const nameEl = document.querySelector(`[data-ss-name="${idx}"]`);
        const ultEl = document.querySelector(`[data-ss-ult="${idx}"]`);
        const activeIds = [0, 1, 2, 3].map((slot) => {
          const sel = document.querySelector(`[data-ss-slot="${idx}_${slot}"]`);
          return sel ? sel.value : "";
        });
        p.skillSets[idx] = {
          name: (nameEl ? nameEl.value : "").trim() || `セット${idx + 1}`,
          activeIds,
          ultimateId: ultEl ? ultEl.value : ""
        };
        STATE.saveGame();
        if (SOUND) SOUND.playSe("skill");
        showAbyssNotice(
          `S${idx + 1}「${p.skillSets[idx].name}」を保存しました！`,
          "マイセット保存"
        );
        openSkillSetModal();
      });
    });
  }

  window.ABYSS_UI_PARTY = {
    getSelectedGender,
    setSelectedGender,
    getSelectedJobId,
    setSelectedJobId,
    renderJobCreator,
    renderTopScreen,
    getSpiritEffectPath,
    renderHeroLayeredHtml,
    renderSpiritShowcaseHtml,
    renderSpiritShowcaseNoZoom,
    openHeroDetailModal,
    getSortedOwnedSpiritIds,
    openPartyModal,
    openPartySelectModal,
    openSpiritsListModal,
    openSpiritDetailModal,
    getActiveMemberTargets,
    openStatusModal,
    openJobAndBuildModal,
    openSkillSetModal
  };
})();
