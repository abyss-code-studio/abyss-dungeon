/* =========================================================
   abyss -深淵のダンジョン- ストーリー楽曲設計版サウンドエンジン
   単調ループ脱却（A→B→C→Dセクション展開・多層シンセ・ハイブリッド外部音源対応）
   全パート専用BGM割り当て＆既存システム・セーブ・B100F非干渉
========================================================= */
(function () {
  let ctx = null;
  let masterGain = null;
  let padBus = null;
  let leadBus = null;
  let bassBus = null;
  let delayNode = null;
  let delayFeedback = null;
  let enabled = true;
  let bgmVolume = 0.7;
  let seVolume = 0.8;
  let envVolume = 0.5;
  let currentTrackKey = null;

  let bgmTimer = null;
  let stepIndex = 0;
  let customAudioEl = null;

  // 外部オーディオファイル（.wav / .mp3 / .ogg）配置用パス（存在しない場合はシンセへ自動フォールバック）
  const EXTERNAL_AUDIO_MAP = {
    bgm_title_grand: "assets/bgm/bgm_title_grand.mp3",
    bgm_home_sanctuary: "assets/bgm/bgm_home_sanctuary.mp3",
    bgm_ritual_spirits: "assets/bgm/bgm_ritual_spirits.mp3",
    bgm_shop_relics: "assets/bgm/bgm_shop_relics.mp3",
    bgm_bio_grass: "assets/bgm/bgm_bio_grass.mp3",
    bgm_bio_waste: "assets/bgm/bgm_bio_waste.mp3",
    bgm_bio_ice: "assets/bgm/bgm_bio_ice.mp3",
    bgm_bio_lava: "assets/bgm/bgm_bio_lava.mp3",
    bgm_bio_mystic: "assets/bgm/bgm_bio_mystic.mp3",
    bgm_monster_house: "assets/bgm/bgm_monster_house.mp3",
    bgm_treasure_room: "assets/bgm/bgm_treasure_room.mp3",
    bgm_mystic_fountain: "assets/bgm/bgm_mystic_fountain.mp3",
    bgm_boss_room: "assets/bgm/bgm_boss_room.mp3",
    bgm_boss_ch01_greedbear: "assets/bgm/bgm_boss_ch01_greedbear.mp3",
    bgm_boss_ch02_valzak: "assets/bgm/bgm_boss_ch02_valzak.mp3",
    bgm_boss_ch03_freyja: "assets/bgm/bgm_boss_ch03_freyja.mp3",
    bgm_boss_ch04_ignis: "assets/bgm/bgm_boss_ch04_ignis.mp3",
    bgm_boss_ch05_luminus: "assets/bgm/bgm_boss_ch05_luminus.mp3",
    bgm_boss_ch06_chronos: "assets/bgm/bgm_boss_ch06_chronos.mp3",
    bgm_boss_ch07_titania: "assets/bgm/bgm_boss_ch07_titania.mp3",
    bgm_boss_ch08_abyssdragon: "assets/bgm/bgm_boss_ch08_abyssdragon.mp3",
    bgm_boss_ch09_nox: "assets/bgm/bgm_boss_ch09_nox.mp3",
    bgm_boss_ch10_abyscore: "assets/bgm/bgm_boss_ch10_abyscore.mp3",
    bgm_talk_story: "assets/bgm/bgm_talk_story.mp3",
    bgm_ending_talk: "assets/bgm/bgm_ending_talk.mp3",
    bgm_ending_credits: "assets/bgm/bgm_ending_credits.mp3"
  };

  let audioUnlocked = false;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        masterGain = ctx.createGain();
        masterGain.gain.value = enabled ? 0.85 : 0.0;
        masterGain.connect(ctx.destination);

        padBus = ctx.createGain();
        padBus.gain.value = 0.26;

        leadBus = ctx.createGain();
        leadBus.gain.value = 0.32;

        bassBus = ctx.createGain();
        bassBus.gain.value = 0.4;

        delayNode = ctx.createDelay(1.0);
        delayNode.delayTime.value = 0.28;
        delayFeedback = ctx.createGain();
        delayFeedback.gain.value = 0.24;
        const delayFilter = ctx.createBiquadFilter();
        delayFilter.type = "lowpass";
        delayFilter.frequency.value = 1900;

        delayNode.connect(delayFilter);
        delayFilter.connect(delayFeedback);
        delayFeedback.connect(delayNode);
        delayFilter.connect(masterGain);

        padBus.connect(masterGain);
        padBus.connect(delayNode);
        leadBus.connect(masterGain);
        leadBus.connect(delayNode);
        bassBus.connect(masterGain);
      }
    }
    if (ctx && (ctx.state === "suspended" || ctx.state === "interrupted")) {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // iOS Safari等でメディアチャンネルを強制有効化するための極小無音WAV
  const SILENT_WAV_DATA_URI =
    "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
  let mediaUnlockEl = null;

  function unlockAudio() {
    if (!mediaUnlockEl) {
      try {
        mediaUnlockEl = new Audio(SILENT_WAV_DATA_URI);
        mediaUnlockEl.setAttribute("playsinline", "");
        mediaUnlockEl.volume = 0.01;
      } catch (e) {}
    }
    if (mediaUnlockEl && !audioUnlocked) {
      mediaUnlockEl.play().catch(() => {});
    }

    const ac = ensureContext();
    if (ac && !audioUnlocked) {
      try {
        const silentBuf = ac.createBuffer(1, 1, 22050);
        const src = ac.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ac.destination);
        src.start(0);
        audioUnlocked = true;
      } catch (e) {}
    }
    if (ac && (ac.state === "suspended" || ac.state === "interrupted")) {
      ac.resume()
        .then(() => {
          if (enabled && currentTrackKey) {
            const key = currentTrackKey;
            currentTrackKey = null;
            playTrack(key);
          }
        })
        .catch(() => {});
    }
    if (
      customAudioEl &&
      enabled &&
      customAudioEl.dataset.ready === "1" &&
      customAudioEl.paused
    ) {
      customAudioEl.play().catch(() => {});
    }
  }

  // スマホ実機の初回タッチ／クリックで確実に音声ロックを解除
  ["touchstart", "touchend", "pointerdown", "click", "keydown"].forEach(
    (evtName) => {
      window.addEventListener(evtName, unlockAudio, {
        capture: true,
        passive: true
      });
    }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && enabled) {
      unlockAudio();
    }
  });

  function setEnabled(val) {
    enabled = Boolean(val);
    if (enabled) unlockAudio();
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(
        enabled ? 0.85 : 0.0,
        ctx.currentTime,
        0.04
      );
    }
    if (!enabled) {
      stopBgm();
    } else if (currentTrackKey) {
      const key = currentTrackKey;
      currentTrackKey = null;
      playTrack(key);
    }
  }

  function isEnabled() {
    return enabled;
  }

  function setVolumes(vols) {
    if (!vols) return;
    if (typeof vols.bgm === "number") {
      bgmVolume = Math.max(0, Math.min(1, vols.bgm));
      if (customAudioEl) customAudioEl.volume = bgmVolume;
    }
    if (typeof vols.se === "number") {
      seVolume = Math.max(0, Math.min(1, vols.se));
    }
    if (typeof vols.env === "number") {
      envVolume = Math.max(0, Math.min(1, vols.env));
    }
  }

  // 多層シンセノート発音（バス・リード・パッド・打撃パルス）
  function triggerVoice(freq, durSec, type, gainPeak, delaySec, bus, cutoffHz) {
    if (!enabled || !freq || freq <= 0) return;
    const ac = ensureContext();
    if (!ac) return;
    const t0 = ac.currentTime + (delaySec || 0);
    const osc = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();

    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, t0);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoffHz || 2400, t0);
    filter.Q.setValueAtTime(1.2, t0);

    const safeDur = Math.max(0.05, durSec);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(
      Math.max(0.0002, gainPeak || 0.03),
      t0 + Math.min(0.035, safeDur * 0.2)
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus || leadBus || masterGain);

    osc.start(t0);
    osc.stop(t0 + safeDur + 0.02);
  }

  // 起承転結（A：導入 / B：展開・高揚 / C：転換・陰影 / D：回帰・余韻）を32ステップで構築
  function buildStorySong(cfg) {
    const stepMs = Math.round(60000 / (cfg.bpm || 90) / 2); // 8分音符基準
    const totalSteps = 32;
    const steps = [];

    for (let s = 0; s < totalSteps; s++) {
      let section = "A";
      if (s >= 8 && s < 16) section = "B";
      else if (s >= 16 && s < 24) section = "C";
      else if (s >= 24) section = "D";

      const bar = Math.floor(s / 4) % 2;
      const rootPool = cfg.roots[section] || cfg.roots.A;
      const scalePool = cfg.scales[section] || cfg.scales.A;
      const rootFreq = rootPool[Math.floor(s / 4) % rootPool.length];
      const leadFreq = scalePool[(s + bar * 2) % scalePool.length];

      let bassFreq = 0;
      let padFreq = 0;
      let leadNote = 0;
      let pulseFreq = 0;

      if (section === "A") {
        bassFreq = s % 4 === 0 ? rootFreq * 0.5 : 0;
        padFreq = s % 8 === 0 ? leadFreq : 0;
        leadNote = s % 2 === 0 ? leadFreq : 0;
        pulseFreq = cfg.hasPulse && s % 4 === 2 ? rootFreq * 1.5 : 0;
      } else if (section === "B") {
        bassFreq = s % 2 === 0 ? rootFreq * 0.5 : rootFreq;
        padFreq = s % 4 === 0 ? leadFreq * 0.75 : 0;
        leadNote = leadFreq;
        pulseFreq = cfg.hasPulse ? rootFreq * 2 : 0;
      } else if (section === "C") {
        bassFreq = s % 2 === 1 ? rootFreq * 0.5 : rootFreq * 0.75;
        padFreq = s % 8 === 0 ? leadFreq * 1.25 : 0;
        leadNote = s % 3 !== 2 ? scalePool[(s * 3 + 1) % scalePool.length] : 0;
        pulseFreq = cfg.hasPulse && s % 2 === 0 ? rootFreq * 1.5 : 0;
      } else {
        bassFreq =
          s % 4 === 0 ? rootFreq * 0.5 : s === 30 ? rootFreq * 0.75 : 0;
        padFreq = s === 24 ? rootFreq * 1.5 : 0;
        leadNote =
          s < 30 && s % 2 === 0
            ? scalePool[(totalSteps - 1 - s) % scalePool.length]
            : 0;
        pulseFreq = 0;
      }

      steps.push({
        section,
        bassFreq,
        padFreq,
        leadNote,
        pulseFreq,
        durSec: (stepMs / 1000) * (section === "C" ? 0.78 : 0.94)
      });
    }

    return {
      stepMs,
      steps,
      leadType: cfg.leadType || "triangle",
      bassType: cfg.bassType || "sine",
      padType: cfg.padType || "sine",
      leadGain: cfg.leadGain || 0.14,
      bassGain: cfg.bassGain || 0.18,
      padGain: cfg.padGain || 0.09,
      cutoff: cfg.cutoff || 2400
    };
  }
  const TRACK_CONFIGS = {
    bgm_title_grand: buildStorySong({
      bpm: 73,
      hasPulse: false,
      leadType: "triangle",
      bassType: "sine",
      padType: "sine",
      cutoff: 1850,
      roots: {
        A: [110.0, 98.0],
        B: [130.81, 146.83],
        C: [123.47, 110.0],
        D: [98.0, 110.0]
      },
      scales: {
        A: [220.0, 261.63, 329.63, 392.0, 329.63, 293.66],
        B: [329.63, 392.0, 440.0, 523.25, 493.88, 392.0],
        C: [293.66, 349.23, 392.0, 329.63, 277.18, 246.94],
        D: [261.63, 246.94, 220.0, 196.0, 220.0, 246.94]
      }
    }),
    bgm_home_sanctuary: buildStorySong({
      bpm: 79,
      hasPulse: false,
      leadType: "sine",
      bassType: "triangle",
      padType: "sine",
      cutoff: 1700,
      roots: {
        A: [130.81, 110.0],
        B: [146.83, 130.81],
        C: [110.0, 98.0],
        D: [130.81, 146.83]
      },
      scales: {
        A: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63],
        B: [392.0, 440.0, 523.25, 493.88, 440.0, 392.0],
        C: [329.63, 293.66, 261.63, 246.94, 220.0, 261.63],
        D: [293.66, 329.63, 392.0, 329.63, 261.63, 293.66]
      }
    }),
    bgm_ritual_spirits: buildStorySong({
      bpm: 88,
      hasPulse: false,
      leadType: "sine",
      bassType: "sine",
      padType: "triangle",
      cutoff: 2300,
      roots: {
        A: [146.83, 130.81],
        B: [174.61, 196.0],
        C: [164.81, 146.83],
        D: [130.81, 146.83]
      },
      scales: {
        A: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23],
        B: [440.0, 523.25, 587.33, 659.25, 587.33, 523.25],
        C: [392.0, 466.16, 523.25, 440.0, 392.0, 349.23],
        D: [349.23, 329.63, 293.66, 329.63, 349.23, 392.0]
      }
    }),
    bgm_shop_relics: buildStorySong({
      bpm: 100,
      hasPulse: true,
      leadType: "triangle",
      bassType: "triangle",
      padType: "sine",
      cutoff: 2500,
      roots: {
        A: [146.83, 164.81],
        B: [196.0, 174.61],
        C: [155.56, 146.83],
        D: [164.81, 146.83]
      },
      scales: {
        A: [293.66, 369.99, 440.0, 493.88, 440.0, 369.99],
        B: [392.0, 493.88, 587.33, 659.25, 587.33, 493.88],
        C: [311.13, 392.0, 466.16, 440.0, 369.99, 311.13],
        D: [329.63, 369.99, 440.0, 369.99, 329.63, 293.66]
      }
    }),

    bgm_bio_grass: buildStorySong({
      bpm: 93,
      hasPulse: false,
      leadType: "triangle",
      bassType: "sine",
      padType: "sine",
      cutoff: 2100,
      roots: {
        A: [130.81, 146.83],
        B: [164.81, 174.61],
        C: [146.83, 123.47],
        D: [130.81, 146.83]
      },
      scales: {
        A: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63],
        B: [329.63, 392.0, 440.0, 523.25, 493.88, 440.0],
        C: [293.66, 349.23, 392.0, 311.13, 293.66, 246.94],
        D: [261.63, 293.66, 329.63, 392.0, 329.63, 261.63]
      }
    }),
    bgm_bio_waste: buildStorySong({
      bpm: 102,
      hasPulse: true,
      leadType: "sawtooth",
      bassType: "triangle",
      padType: "sine",
      cutoff: 1750,
      roots: {
        A: [110.0, 123.47],
        B: [130.81, 110.0],
        C: [103.83, 110.0],
        D: [123.47, 110.0]
      },
      scales: {
        A: [220.0, 261.63, 277.18, 329.63, 277.18, 220.0],
        B: [261.63, 329.63, 392.0, 349.23, 329.63, 261.63],
        C: [207.65, 261.63, 311.13, 277.18, 220.0, 207.65],
        D: [246.94, 220.0, 261.63, 220.0, 196.0, 220.0]
      }
    }),
    bgm_bio_ice: buildStorySong({
      bpm: 85,
      hasPulse: false,
      leadType: "sine",
      bassType: "sine",
      padType: "sine",
      cutoff: 2600,
      roots: {
        A: [146.83, 130.81],
        B: [174.61, 164.81],
        C: [130.81, 116.54],
        D: [146.83, 130.81]
      },
      scales: {
        A: [293.66, 349.23, 440.0, 523.25, 587.33, 440.0],
        B: [440.0, 523.25, 659.25, 587.33, 523.25, 440.0],
        C: [349.23, 311.13, 293.66, 261.63, 233.08, 293.66],
        D: [329.63, 293.66, 349.23, 440.0, 349.23, 293.66]
      }
    }),
    bgm_bio_lava: buildStorySong({
      bpm: 118,
      hasPulse: true,
      leadType: "sawtooth",
      bassType: "sawtooth",
      padType: "triangle",
      cutoff: 1650,
      roots: {
        A: [98.0, 110.0],
        B: [116.54, 130.81],
        C: [123.47, 110.0],
        D: [98.0, 116.54]
      },
      scales: {
        A: [196.0, 233.08, 261.63, 293.66, 261.63, 196.0],
        B: [233.08, 293.66, 349.23, 392.0, 349.23, 293.66],
        C: [246.94, 293.66, 311.13, 261.63, 233.08, 196.0],
        D: [220.0, 196.0, 233.08, 261.63, 220.0, 196.0]
      }
    }),
    bgm_bio_mystic: buildStorySong({
      bpm: 92,
      hasPulse: false,
      leadType: "sine",
      bassType: "triangle",
      padType: "sine",
      cutoff: 2450,
      roots: {
        A: [130.81, 164.81],
        B: [174.61, 196.0],
        C: [155.56, 130.81],
        D: [146.83, 130.81]
      },
      scales: {
        A: [261.63, 329.63, 392.0, 493.88, 587.33, 493.88],
        B: [440.0, 523.25, 659.25, 783.99, 659.25, 523.25],
        C: [392.0, 466.16, 523.25, 440.0, 369.99, 329.63],
        D: [349.23, 329.63, 293.66, 261.63, 293.66, 329.63]
      }
    }),
    bgm_monster_house: buildStorySong({
      bpm: 134,
      hasPulse: true,
      leadType: "sawtooth",
      bassType: "sawtooth",
      padType: "triangle",
      cutoff: 2200,
      roots: {
        A: [110.0, 130.81],
        B: [146.83, 164.81],
        C: [155.56, 130.81],
        D: [123.47, 110.0]
      },
      scales: {
        A: [220.0, 261.63, 329.63, 349.23, 329.63, 261.63],
        B: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23],
        C: [311.13, 392.0, 466.16, 440.0, 349.23, 329.63],
        D: [261.63, 246.94, 220.0, 261.63, 220.0, 196.0]
      }
    }),
    bgm_treasure_room: buildStorySong({
      bpm: 108,
      hasPulse: true,
      leadType: "triangle",
      bassType: "triangle",
      padType: "sine",
      cutoff: 2700,
      roots: {
        A: [130.81, 196.0],
        B: [174.61, 196.0],
        C: [146.83, 164.81],
        D: [130.81, 196.0]
      },
      scales: {
        A: [329.63, 392.0, 523.25, 659.25, 587.33, 523.25],
        B: [523.25, 659.25, 783.99, 659.25, 587.33, 523.25],
        C: [440.0, 493.88, 587.33, 659.25, 587.33, 440.0],
        D: [392.0, 523.25, 659.25, 523.25, 392.0, 329.63]
      }
    }),
    bgm_mystic_fountain: buildStorySong({
      bpm: 74,
      hasPulse: false,
      leadType: "sine",
      bassType: "sine",
      padType: "sine",
      cutoff: 2550,
      roots: {
        A: [130.81, 164.81],
        B: [174.61, 196.0],
        C: [146.83, 130.81],
        D: [130.81, 164.81]
      },
      scales: {
        A: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88],
        B: [440.0, 523.25, 659.25, 783.99, 659.25, 523.25],
        C: [392.0, 493.88, 587.33, 493.88, 392.0, 329.63],
        D: [392.0, 329.63, 293.66, 329.63, 392.0, 329.63]
      }
    }),

    bgm_boss_room: buildStorySong({
      bpm: 86,
      hasPulse: true,
      leadType: "sine",
      bassType: "sine",
      padType: "triangle",
      cutoff: 1450,
      roots: {
        A: [82.41, 87.31],
        B: [98.0, 110.0],
        C: [103.83, 98.0],
        D: [87.31, 82.41]
      },
      scales: {
        A: [164.81, 174.61, 196.0, 220.0, 196.0, 164.81],
        B: [220.0, 246.94, 261.63, 293.66, 261.63, 220.0],
        C: [207.65, 233.08, 261.63, 220.0, 196.0, 174.61],
        D: [196.0, 174.61, 164.81, 146.83, 164.81, 174.61]
      }
    }),
    bgm_boss_ch01_greedbear: buildStorySong({
      bpm: 123,
      hasPulse: true,
      leadType: "sawtooth",
      bassType: "sawtooth",
      padType: "triangle",
      cutoff: 1850,
      roots: {
        A: [98.0, 110.0],
        B: [130.81, 146.83],
        C: [116.54, 98.0],
        D: [110.0, 98.0]
      },
      scales: {
        A: [196.0, 220.0, 261.63, 293.66, 261.63, 220.0],
        B: [261.63, 329.63, 392.0, 349.23, 329.63, 261.63],
        C: [233.08, 293.66, 349.23, 311.13, 261.63, 220.0],
        D: [220.0, 196.0, 261.63, 220.0, 196.0, 174.61]
      }
    }),
    bgm_boss_ch02_valzak: buildStorySong({
      bpm: 127,
      hasPulse: true,
      leadType: "sawtooth",
      bassType: "triangle",
      padType: "sine",
      cutoff: 1950,
      roots: {
        A: [110.0, 103.83],
        B: [123.47, 130.81],
        C: [110.0, 92.5],
        D: [103.83, 110.0]
      },
      scales: {
        A: [220.0, 261.63, 311.13, 277.18, 261.63, 220.0],
        B: [246.94, 311.13, 369.99, 329.63, 311.13, 246.94],
        C: [220.0, 277.18, 329.63, 293.66, 246.94, 220.0],
        D: [207.65, 220.0, 261.63, 220.0, 196.0, 220.0]
      }
    }),
    bgm_boss_ch03_freyja: buildStorySong({
      bpm: 125,
      hasPulse: true,
      leadType: "triangle",
      bassType: "sine",
      padType: "sine",
      cutoff: 2600,
      roots: {
        A: [130.81, 146.83],
        B: [164.81, 174.61],
        C: [146.83, 123.47],
        D: [130.81, 146.83]
      },
      scales: {
        A: [261.63, 349.23, 440.0, 523.25, 440.0, 349.23],
        B: [392.0, 523.25, 659.25, 587.33, 523.25, 440.0],
        C: [349.23, 440.0, 523.25, 466.16, 392.0, 349.23],
        D: [329.63, 293.66, 261.63, 349.23, 329.63, 261.63]
      }
    }),
    bgm_boss_ch04_ignis: buildStorySong({
      bpm: 132,
      hasPulse: true,
      leadType: "sawtooth",
      bassType: "sawtooth",
      padType: "triangle",
      cutoff: 2050,
      roots: {
        A: [92.5, 110.0],
        B: [123.47, 146.83],
        C: [130.81, 110.0],
        D: [110.0, 92.5]
      },
      scales: {
        A: [185.0, 220.0, 277.18, 329.63, 277.18, 220.0],
        B: [246.94, 329.63, 392.0, 440.0, 392.0, 329.63],
        C: [261.63, 311.13, 369.99, 329.63, 277.18, 220.0],
        D: [220.0, 185.0, 246.94, 220.0, 196.0, 185.0]
      }
    }),
    bgm_boss_ch05_luminus: buildStorySong({
      bpm: 122,
      hasPulse: true,
      leadType: "sine",
      bassType: "triangle",
      padType: "sine",
      cutoff: 2400,
      roots: {
        A: [146.83, 164.81],
        B: [174.61, 196.0],
        C: [155.56, 130.81],
        D: [146.83, 164.81]
      },
      scales: {
        A: [293.66, 369.99, 440.0, 554.37, 493.88, 440.0],
        B: [440.0, 554.37, 659.25, 739.99, 659.25, 554.37],
        C: [392.0, 466.16, 523.25, 440.0, 369.99, 329.63],
        D: [369.99, 329.63, 293.66, 369.99, 329.63, 293.66]
      }
    }),
    bgm_boss_ch06_chronos: buildStorySong({
      bpm: 128,
      hasPulse: true,
      leadType: "triangle",
      bassType: "sawtooth",
      padType: "sine",
      cutoff: 1900,
      roots: {
        A: [110.0, 123.47],
        B: [130.81, 146.83],
        C: [116.54, 98.0],
        D: [110.0, 123.47]
      },
      scales: {
        A: [220.0, 246.94, 293.66, 329.63, 293.66, 246.94],
        B: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63],
        C: [233.08, 293.66, 349.23, 311.13, 261.63, 220.0],
        D: [246.94, 220.0, 196.0, 220.0, 246.94, 220.0]
      }
    }),
    bgm_boss_ch07_titania: buildStorySong({
      bpm: 130,
      hasPulse: true,
      leadType: "sine",
      bassType: "triangle",
      padType: "sine",
      cutoff: 2650,
      roots: {
        A: [130.81, 164.81],
        B: [174.61, 196.0],
        C: [164.81, 146.83],
        D: [130.81, 164.81]
      },
      scales: {
        A: [329.63, 392.0, 493.88, 587.33, 523.25, 493.88],
        B: [440.0, 587.33, 659.25, 783.99, 659.25, 587.33],
        C: [392.0, 493.88, 587.33, 523.25, 440.0, 392.0],
        D: [392.0, 329.63, 293.66, 329.63, 392.0, 329.63]
      }
    }),
    bgm_boss_ch08_abyssdragon: buildStorySong({
      bpm: 136,
      hasPulse: true,
      leadType: "sawtooth",
      bassType: "sawtooth",
      padType: "triangle",
      cutoff: 2150,
      roots: {
        A: [98.0, 116.54],
        B: [130.81, 146.83],
        C: [155.56, 130.81],
        D: [116.54, 98.0]
      },
      scales: {
        A: [196.0, 261.63, 293.66, 349.23, 311.13, 261.63],
        B: [261.63, 349.23, 392.0, 523.25, 440.0, 392.0],
        C: [311.13, 392.0, 466.16, 440.0, 349.23, 311.13],
        D: [233.08, 261.63, 293.66, 261.63, 220.0, 196.0]
      }
    }),
    bgm_boss_ch09_nox: buildStorySong({
      bpm: 128,
      hasPulse: true,
      leadType: "sine",
      bassType: "sine",
      padType: "triangle",
      cutoff: 2100,
      roots: {
        A: [110.0, 130.81],
        B: [146.83, 123.47],
        C: [103.83, 110.0],
        D: [130.81, 110.0]
      },
      scales: {
        A: [220.0, 277.18, 329.63, 392.0, 349.23, 329.63],
        B: [293.66, 349.23, 440.0, 392.0, 329.63, 277.18],
        C: [207.65, 261.63, 311.13, 277.18, 220.0, 207.65],
        D: [261.63, 220.0, 277.18, 220.0, 196.0, 220.0]
      }
    }),
    bgm_boss_ch10_abyscore: buildStorySong({
      bpm: 141,
      hasPulse: true,
      leadType: "sawtooth",
      bassType: "sawtooth",
      padType: "triangle",
      cutoff: 2450,
      roots: {
        A: [110.0, 130.81],
        B: [146.83, 164.81],
        C: [174.61, 155.56],
        D: [146.83, 130.81]
      },
      scales: {
        A: [220.0, 329.63, 392.0, 440.0, 392.0, 329.63],
        B: [293.66, 440.0, 523.25, 659.25, 587.33, 523.25],
        C: [349.23, 466.16, 587.33, 659.25, 587.33, 466.16],
        D: [440.0, 392.0, 329.63, 440.0, 523.25, 440.0]
      }
    }),
    bgm_talk_story: buildStorySong({
      bpm: 75,
      hasPulse: false,
      leadType: "sine",
      bassType: "sine",
      padType: "sine",
      cutoff: 1650,
      roots: {
        A: [130.81, 110.0],
        B: [146.83, 130.81],
        C: [110.0, 98.0],
        D: [130.81, 110.0]
      },
      scales: {
        A: [261.63, 293.66, 329.63, 392.0, 329.63, 293.66],
        B: [329.63, 392.0, 440.0, 392.0, 329.63, 293.66],
        C: [293.66, 261.63, 246.94, 220.0, 246.94, 261.63],
        D: [261.63, 293.66, 329.63, 261.63, 220.0, 261.63]
      }
    }),
    bgm_ending_talk: buildStorySong({
      bpm: 77,
      hasPulse: false,
      leadType: "sine",
      bassType: "triangle",
      padType: "sine",
      cutoff: 2100,
      roots: {
        A: [130.81, 146.83],
        B: [164.81, 174.61],
        C: [196.0, 174.61],
        D: [130.81, 196.0]
      },
      scales: {
        A: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63],
        B: [392.0, 440.0, 523.25, 659.25, 587.33, 523.25],
        C: [440.0, 523.25, 587.33, 659.25, 587.33, 440.0],
        D: [392.0, 440.0, 523.25, 440.0, 392.0, 329.63]
      }
    }),
    bgm_ending_credits: buildStorySong({
      bpm: 84,
      hasPulse: false,
      leadType: "triangle",
      bassType: "sine",
      padType: "sine",
      cutoff: 2350,
      roots: {
        A: [130.81, 196.0],
        B: [146.83, 174.61],
        C: [196.0, 164.81],
        D: [130.81, 110.0]
      },
      scales: {
        A: [261.63, 329.63, 392.0, 523.25, 440.0, 392.0],
        B: [392.0, 440.0, 523.25, 587.33, 659.25, 523.25],
        C: [523.25, 659.25, 783.99, 659.25, 587.33, 523.25],
        D: [440.0, 392.0, 329.63, 293.66, 261.63, 293.66]
      }
    })
  };

  function stopCustomAudio() {
    if (customAudioEl) {
      try {
        customAudioEl.pause();
        customAudioEl.currentTime = 0;
      } catch (e) {}
      customAudioEl.dataset.ready = "0";
    }
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    stopCustomAudio();
  }

  function tryPlayExternalAudio(trackKey) {
    const src = EXTERNAL_AUDIO_MAP[trackKey];
    if (!src || !enabled) return false;
    if (!customAudioEl) {
      customAudioEl = new Audio();
      customAudioEl.loop = true;
      customAudioEl.volume = bgmVolume;
    }
    customAudioEl.dataset.ready = "0";
    customAudioEl.src = src;
    customAudioEl.oncanplaythrough = () => {
      if (currentTrackKey !== trackKey || !enabled) return;
      customAudioEl.dataset.ready = "1";
      if (bgmTimer) {
        clearInterval(bgmTimer);
        bgmTimer = null;
      }
      customAudioEl.play().catch(() => {});
    };
    customAudioEl.onerror = () => {
      customAudioEl.dataset.ready = "0";
    };
    return true;
  }

  function playTrack(trackKey) {
    const validKey = TRACK_CONFIGS[trackKey] ? trackKey : "bgm_home_sanctuary";
    if (
      currentTrackKey === validKey &&
      (bgmTimer || (customAudioEl && customAudioEl.dataset.ready === "1"))
    ) {
      return;
    }
    currentTrackKey = validKey;
    stopBgm();
    stepIndex = 0;

    if (!enabled) return;

    const song = TRACK_CONFIGS[validKey];
    const tick = () => {
      if (!enabled) return;
      const ac = ensureContext();
      if (!ac || ac.state !== "running") return;
      const stp = song.steps[stepIndex % song.steps.length];
      const bv = bgmVolume;
      if (bv > 0.001) {
        if (stp.bassFreq) {
          triggerVoice(
            stp.bassFreq,
            stp.durSec * 1.15,
            song.bassType,
            song.bassGain * bv,
            0,
            bassBus,
            750
          );
        }
        if (stp.padFreq) {
          triggerVoice(
            stp.padFreq,
            stp.durSec * 2.4,
            song.padType,
            song.padGain * bv,
            0,
            padBus,
            song.cutoff
          );
        }
        if (stp.leadNote) {
          triggerVoice(
            stp.leadNote,
            stp.durSec,
            song.leadType,
            song.leadGain * bv,
            0,
            leadBus,
            song.cutoff
          );
        }
        if (stp.pulseFreq) {
          triggerVoice(
            stp.pulseFreq,
            stp.durSec * 0.45,
            "triangle",
            song.leadGain * 0.65 * bv,
            0,
            leadBus,
            1500
          );
        }
      }

      stepIndex++;
    };

    tick();
    bgmTimer = setInterval(tick, song.stepMs);
    tryPlayExternalAudio(validKey);
  }

  function resolveDungeonTrack(contextInfo) {
    const info = contextInfo || {};
    if (info.isBossFloor) {
      const ch = Math.max(1, Math.min(10, parseInt(info.chapter || 1, 10)));
      const bossKeyMap = {
        1: "bgm_boss_ch01_greedbear",
        2: "bgm_boss_ch02_valzak",
        3: "bgm_boss_ch03_freyja",
        4: "bgm_boss_ch04_ignis",
        5: "bgm_boss_ch05_luminus",
        6: "bgm_boss_ch06_chronos",
        7: "bgm_boss_ch07_titania",
        8: "bgm_boss_ch08_abyssdragon",
        9: "bgm_boss_ch09_nox",
        10: "bgm_boss_ch10_abyscore"
      };
      return bossKeyMap[ch] || "bgm_boss_room";
    }
    if (info.roomType === "monsterHouse") return "bgm_monster_house";
    if (info.roomType === "treasure") return "bgm_treasure_room";
    if (info.roomType === "fountain") return "bgm_mystic_fountain";
    if (info.roomType === "boss") return "bgm_boss_room";

    const bioId = info.biomeId || "grass";
    const bioMap = {
      grass: "bgm_bio_grass",
      waste: "bgm_bio_waste",
      ice: "bgm_bio_ice",
      lava: "bgm_bio_lava",
      mystic: "bgm_bio_mystic"
    };
    return bioMap[bioId] || "bgm_bio_grass";
  }

  function playBgm(modeOrKey, contextInfo) {
    if (TRACK_CONFIGS[modeOrKey]) {
      playTrack(modeOrKey);
      return;
    }
    switch (modeOrKey) {
      case "title":
        playTrack("bgm_title_grand");
        break;
      case "camp":
        playTrack("bgm_home_sanctuary");
        break;
      case "ritual":
        playTrack("bgm_ritual_spirits");
        break;
      case "shop":
        playTrack("bgm_shop_relics");
        break;
      case "monsterHouse":
        playTrack("bgm_monster_house");
        break;
      case "treasure":
        playTrack("bgm_treasure_room");
        break;
      case "fountain":
        playTrack("bgm_mystic_fountain");
        break;
      case "story":
        playTrack("bgm_talk_story");
        break;
      case "ending":
      case "ending_talk":
        playTrack("bgm_ending_talk");
        break;
      case "endroll":
        playTrack("bgm_ending_credits");
        break;
      case "boss":
        playTrack(
          resolveDungeonTrack(
            Object.assign({ isBossFloor: true }, contextInfo || {})
          )
        );
        break;
      case "dungeon":
      default:
        playTrack(resolveDungeonTrack(contextInfo));
        break;
    }
  }

  function getCurrentTrackKey() {
    return currentTrackKey;
  }

  function playSe(kind) {
    if (!enabled || seVolume <= 0.001) return;
    const sv = seVolume;
    switch (kind) {
      case "click":
        triggerVoice(660, 0.055, "sine", 0.04 * sv, 0, leadBus, 3000);
        break;
      case "attack":
        triggerVoice(210, 0.08, "sawtooth", 0.045 * sv, 0, bassBus, 1400);
        break;
      case "skill":
        triggerVoice(440, 0.12, "triangle", 0.05 * sv, 0, leadBus, 2600);
        triggerVoice(659.25, 0.14, "sine", 0.045 * sv, 0.06, leadBus, 3200);
        break;
      case "chest":
        triggerVoice(523.25, 0.11, "triangle", 0.05 * sv, 0, leadBus, 3000);
        triggerVoice(659.25, 0.11, "triangle", 0.05 * sv, 0.08, leadBus, 3200);
        triggerVoice(783.99, 0.18, "sine", 0.055 * sv, 0.16, leadBus, 3600);
        break;
      case "gacha_rare":
        triggerVoice(587.33, 0.12, "triangle", 0.055 * sv, 0, leadBus, 3200);
        triggerVoice(880.0, 0.22, "sine", 0.06 * sv, 0.1, leadBus, 3800);
        break;
      case "rare":
        triggerVoice(523.25, 0.12, "triangle", 0.06 * sv, 0, leadBus, 3200);
        triggerVoice(659.25, 0.12, "triangle", 0.06 * sv, 0.1, leadBus, 3400);
        triggerVoice(783.99, 0.12, "triangle", 0.06 * sv, 0.2, leadBus, 3600);
        triggerVoice(1046.5, 0.32, "sine", 0.07 * sv, 0.3, leadBus, 4000);
        break;
      case "gacha_start":
        triggerVoice(92.5, 0.55, "sawtooth", 0.05 * sv, 0, bassBus, 480);
        triggerVoice(185.0, 0.45, "triangle", 0.035 * sv, 0.08, padBus, 1100);
        break;
      case "gacha_blackout": {
        const ac = ensureContext();
        if (ac) {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(980, ac.currentTime);
          osc.frequency.exponentialRampToValueAtTime(42, ac.currentTime + 0.55);
          gain.gain.setValueAtTime(0.001, ac.currentTime);
          gain.gain.linearRampToValueAtTime(0.14 * sv, ac.currentTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.62);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start();
          osc.stop(ac.currentTime + 0.65);
        }
        break;
      }
      case "gacha_shatter": {
        const ac = ensureContext();
        if (ac) {
          const len = Math.floor(ac.sampleRate * 0.35);
          const buf = ac.createBuffer(1, len, ac.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
          }
          const src = ac.createBufferSource();
          src.buffer = buf;
          const hp = ac.createBiquadFilter();
          hp.type = "highpass";
          hp.frequency.value = 1800;
          const gain = ac.createGain();
          gain.gain.value = 0.16 * sv;
          src.connect(hp);
          hp.connect(gain);
          gain.connect(masterGain);
          src.start();
        }
        triggerVoice(1320, 0.18, "triangle", 0.05 * sv, 0.02, leadBus, 4500);
        break;
      }
      case "gacha_freeze":
        triggerVoice(130.81, 1.1, "sine", 0.09 * sv, 0, padBus, 900);
        triggerVoice(392.0, 0.9, "triangle", 0.045 * sv, 0.01, leadBus, 1600);
        triggerVoice(196.0, 1.0, "sine", 0.05 * sv, 0.02, bassBus, 700);
        break;
      case "gacha_rainbow":
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((hz, i) => {
          triggerVoice(
            hz,
            0.22,
            "triangle",
            0.055 * sv,
            i * 0.07,
            leadBus,
            3800
          );
        });
        break;
      case "gacha_mythic":
        triggerVoice(65.41, 0.9, "sawtooth", 0.07 * sv, 0, bassBus, 420);
        [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach(
          (hz, i) => {
            triggerVoice(
              hz,
              0.55,
              "triangle",
              0.055 * sv,
              i * 0.06,
              leadBus,
              4200
            );
          }
        );
        break;
      default:
        triggerVoice(520, 0.06, "sine", 0.035 * sv, 0, leadBus, 2800);
        break;
    }
  }

  window.ABYSS_SOUND = {
    unlockAudio,
    setEnabled,
    isEnabled,
    setVolumes,
    playBgm,
    playTrack,
    getCurrentTrackKey,
    stopBgm,
    playSe
  };
})();
