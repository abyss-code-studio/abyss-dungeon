/* =========================================================
   abyss -深淵のダンジョン- メイン司令塔・イベント結線・起動初期化 (v3.0)
   ※main.js 分割（5/5）：ui_core.js / ui_party.js / ui_forge_shop.js / ui_gacha_book.js 連携
========================================================= */
(function () {
  const DATA = window.ABYSS_DATA;
  const STATE = window.ABYSS_STATE;
  const DUNGEON = window.ABYSS_DUNGEON;
  const SOUND = window.ABYSS_SOUND;

  function core() {
    return window.ABYSS_UI_CORE;
  }
  function party() {
    return window.ABYSS_UI_PARTY;
  }
  function forgeShop() {
    return window.ABYSS_UI_FORGE_SHOP;
  }
  function gachaBook() {
    return window.ABYSS_UI_GACHA_BOOK;
  }

  function screenHooks() {
    return {
      onRenderTop: () => party()?.renderTopScreen()
    };
  }

  function launchDungeon() {
    const C = core();
    const hooks = screenHooks();
    const st = STATE.get();
    if (!st.created) {
      party()?.renderJobCreator();
      C.showScreen("screen-create", hooks);
      return;
    }
    C.showScreen("screen-dungeon", hooks);

    DUNGEON.start({
      onEscape: () => {
        C.showScreen("screen-top", hooks);
      },
      onChapterClear: (clearedCh) => {
        STATE.get().progress.reminiscenceCleared.chapters[clearedCh] = true;
        STATE.saveGame();
        const lines = DATA.chapterClearStories[clearedCh] || [];
        C.playStorySequence(
          `第${clearedCh}章 クリア後`,
          lines,
          () => {
            C.showScreen("screen-top", hooks);
          },
          false,
          hooks
        );
      },
      onEnding: () => {
        STATE.get().progress.reminiscenceCleared.ending = true;
        STATE.saveGame();
        C.playStorySequence(
          "第10章 エンディング",
          DATA.endingStory,
          () => {
            C.startEndrollSequence(() => {
              C.showScreen("screen-top", hooks);
            }, hooks);
          },
          false,
          hooks
        );
      }
    });
  }

  function handleModalAction(key) {
    if (SOUND) SOUND.playSe("click");
    const P = party();
    const FS = forgeShop();
    const GB = gachaBook();

    switch (key) {
      case "spirits":
        P?.openSpiritsListModal();
        break;
      case "equip":
        FS?.openEquipModal();
        break;
      case "bag":
        FS?.openBagModal(false);
        break;
      case "party":
        P?.openPartyModal();
        break;
      case "status":
        P?.openStatusModal();
        break;
      case "job":
      case "build":
        P?.openJobAndBuildModal();
        break;
      case "forge":
        FS?.openForgeModal();
        break;
      case "shop":
        if (SOUND) SOUND.playBgm("shop");
        FS?.openShopModal();
        break;
      case "gacha":
        if (SOUND) SOUND.playBgm("ritual");
        GB?.openGachaModal(null);
        break;
      case "bestiary":
        GB?.openBestiaryModal();
        break;
      case "settings":
        GB?.openSettingsModal();
        break;
      case "news":
        GB?.openNewsModal();
        break;
      case "terms":
        GB?.openTermsModal();
        break;
      case "transfer":
        GB?.openTransferModal();
        break;
      default:
        break;
    }
  }

  function bindUiEvents() {
    const C = core();
    const P = party();
    const FS = forgeShop();
    const GB = gachaBook();
    const hooks = screenHooks();

    // 最初の画面タップ／キー操作でAudioContextを解放
    const unlockOnce = () => {
      if (SOUND) SOUND.unlockAudio();
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });

    document.getElementById("screen-splash")?.addEventListener("click", () => {
      if (C.isSplashTransitioning()) return;
      C.setSplashTransitioning(true);
      if (SOUND) SOUND.playSe("click");
      C.playOpeningMovie(async () => {
        C.showScreen("screen-title", hooks);
        await C.ensureAssetsDownloaded(false);
      });
    });

    document.getElementById("btn-start-game")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      P.renderJobCreator();
      C.showScreen("screen-create", hooks);
    });

    document
      .getElementById("btn-continue-game")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        GB.openSlotSelectModal();
      });

    document
      .getElementById("btn-create-to-title")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        C.showScreen("screen-title", hooks);
      });

    document.querySelectorAll(".gender-selector .btn-choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        P.setSelectedGender(btn.dataset.gender);
        document
          .querySelectorAll(".gender-selector .btn-choice")
          .forEach((b) => {
            b.classList.toggle("active", b === btn);
          });
        P.renderJobCreator();
      });
    });

    document
      .getElementById("btn-confirm-create")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        const st = STATE.get();
        const inputVal = (
          document.getElementById("input-player-name")?.value || ""
        ).trim();
        st.player.name = inputVal || "アビス";
        st.player.gender = P.getSelectedGender();
        st.player.jobId = P.getSelectedJobId();
        st.created = true;
        st.progress.reminiscenceCleared.prologue = true;
        const comp = STATE.getPlayerComputedStats();
        st.player.hp = comp.maxHp;
        st.player.mp = comp.maxMp;
        STATE.saveGame();

        C.playStorySequence(
          "PROLOGUE",
          DATA.prologueStory,
          () => {
            C.showScreen("screen-top", hooks);
          },
          false,
          hooks
        );
      });

    document.getElementById("btn-story-next")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      C.advanceStoryLine();
    });

    document.getElementById("btn-story-skip")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      C.finishStorySequence();
    });

    document.getElementById("btn-story-home")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      C.finishStorySequence();
    });

    document
      .getElementById("btn-endroll-finish")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        C.finishStorySequence();
      });

    document
      .getElementById("top-status-bar")
      ?.addEventListener("click", () => P.openHeroDetailModal());
    document
      .getElementById("camp-hero-art")
      ?.addEventListener("click", () => P.openHeroDetailModal());

    document
      .getElementById("btn-top-settings-circle")
      ?.addEventListener("click", (e) => {
        e.stopPropagation();
        handleModalAction("settings");
      });

    // Adminクイックボタン（ホーム）
    document
      .getElementById("btn-top-admin-quick")
      ?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (SOUND) SOUND.playSe("click");
        GB.openAdminModal();
      });

    // Adminクイックボタン（ダンジョン内：自動で一時停止して開く）
    document
      .getElementById("btn-dng-admin-quick")
      ?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (SOUND) SOUND.playSe("click");
        if (DUNGEON && typeof DUNGEON.setPaused === "function") {
          DUNGEON.setPaused(true);
        }
        GB.openAdminModal();
      });

    if (
      window.ABYSS_ADMIN &&
      typeof window.ABYSS_ADMIN.syncAdminQuickButtons === "function"
    ) {
      window.ABYSS_ADMIN.syncAdminQuickButtons();
    }

    document
      .getElementById("btn-title-news")
      ?.addEventListener("click", () => handleModalAction("news"));
    document
      .getElementById("btn-title-terms")
      ?.addEventListener("click", () => handleModalAction("terms"));
    document
      .getElementById("btn-title-transfer")
      ?.addEventListener("click", () => handleModalAction("transfer"));
    document
      .getElementById("btn-title-settings")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        GB.openTitleSettingsModal();
      });

    document.getElementById("btn-shop-back")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      C.showScreen("screen-top", hooks);
    });
    document.getElementById("btn-gacha-back")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      C.showScreen("screen-top", hooks);
    });

    document.querySelectorAll(".bottom-nav-grid .nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleModalAction(btn.dataset.modal));
    });

    document
      .getElementById("btn-enter-dungeon")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        launchDungeon();
      });

    document
      .getElementById("btn-dungeon-home")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        C.showAbyssConfirm(
          "現在の状態を保存して探索を切り上げ、ホーム（安置エリア）へ戻りますか？",
          "ホーム帰還の確認",
          () => {
            DUNGEON.returnToCamp();
          },
          false
        );
      });

    document.getElementById("btn-dng-bag")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      FS.openBagModal(true);
    });

    document.querySelectorAll(".btn-skillset-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        const idx = Number(btn.dataset.set) || 0;
        if (typeof STATE.setActiveSkillSet === "function") {
          STATE.setActiveSkillSet(idx);
        }
        document.querySelectorAll(".btn-skillset-pill").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        STATE.saveGame();
      });
    });

    document
      .getElementById("btn-open-fullmap")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        C.openModal("全体マップ", DUNGEON.buildFullMapHtml());
      });

    document.getElementById("dng-log-box")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      if (DUNGEON && typeof DUNGEON.setPaused === "function") {
        DUNGEON.setPaused(true);
      }
      const html =
        DUNGEON && typeof DUNGEON.buildFullLogHtml === "function"
          ? DUNGEON.buildFullLogHtml()
          : "<p>ログがありません。</p>";
      C.openModal("戦闘ログ履歴（一時停止中）", html, { fixedHeight: true });
    });

    document.getElementById("dng-party-hud")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      if (DUNGEON && typeof DUNGEON.setPaused === "function") {
        DUNGEON.setPaused(true);
      }
      const html =
        DUNGEON && typeof DUNGEON.buildPartyDetailHtml === "function"
          ? DUNGEON.buildPartyDetailHtml()
          : "<p>パーティー情報がありません。</p>";
      C.openModal("パーティー＆ボス詳細（一時停止中）", html, {
        fixedHeight: true
      });
    });

    document.getElementById("btn-modal-home")?.addEventListener("click", () => {
      if (SOUND) SOUND.playSe("click");
      C.closeModal(true);
      DUNGEON.stop();
      C.showScreen("screen-top", hooks);
    });

    document
      .getElementById("btn-close-modal")
      ?.addEventListener("click", () => {
        if (SOUND) SOUND.playSe("click");
        C.closeModal();
      });

    document
      .getElementById("modal-backdrop")
      ?.addEventListener("click", (e) => {
        if (e.target.id === "modal-backdrop") C.closeModal();
      });

    document
      .getElementById("image-zoom-lightbox")
      ?.addEventListener("click", () => {
        C.closeImageLightbox();
      });

    document.addEventListener(
      "click",
      (e) => {
        const zoomSrcEl = e.target.closest("[data-zoom-src]");
        if (zoomSrcEl) {
          e.stopPropagation();
          if (SOUND) SOUND.playSe("click");
          C.openSingleImageLightbox(
            zoomSrcEl.dataset.zoomSrc,
            zoomSrcEl.dataset.zoomTitle || "イラスト詳細"
          );
          return;
        }
        const zoomSpEl = e.target.closest("[data-zoom-spirit]");
        if (zoomSpEl && !zoomSpEl.closest("#lightbox-stage")) {
          e.stopPropagation();
          if (SOUND) SOUND.playSe("click");
          C.openSpiritLightbox(zoomSpEl.dataset.zoomSpirit);
          return;
        }
        const zoomHeroEl = e.target.closest("[data-zoom-hero]");
        if (zoomHeroEl && !zoomHeroEl.closest("#lightbox-stage")) {
          e.stopPropagation();
          if (SOUND) SOUND.playSe("click");
          C.openHeroLightbox();
        }
      },
      true
    );
  }

  window.addEventListener("DOMContentLoaded", async () => {
    if (typeof STATE.initStorage === "function") {
      await STATE.initStorage();
    }
    const st = STATE.get();
    if (SOUND && st.settings) {
      if (st.settings.soundEnabled === false) SOUND.setEnabled(false);
      if (typeof SOUND.setVolumes === "function") {
        SOUND.setVolumes({
          bgm: st.settings.bgmVolume ?? 0.7,
          se: st.settings.seVolume ?? 0.8,
          env: st.settings.envVolume ?? 0.5
        });
      }
    }

    bindUiEvents();
    core().startSplashSequence();
  });
})();
