/* =========================================================
   abyss -深淵のダンジョン- Web Audio API サウンドエンジン
   6パターンBGM（title / camp / story / dungeon / boss / endroll）
========================================================= */
(function () {
  let ctx = null;
  let enabled = true;
  let currentBgmMode = null;
  let bgmTimer = null;
  let stepIndex = 0;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlockAudio() {
    ensureContext();
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    if (!enabled) {
      stopBgm();
    } else if (currentBgmMode) {
      const mode = currentBgmMode;
      currentBgmMode = null;
      playBgm(mode);
    }
  }

  function isEnabled() {
    return enabled;
  }

  function playTone(freq, duration, type, gainPeak, delaySec) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const start = ac.currentTime + (delaySec || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, gainPeak || 0.04), start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.04, duration));

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  const BGM_PATTERNS = {
    title: {
      intervalMs: 520,
      type: "sine",
      gain: 0.032,
      notes: [110, 164.81, 196.0, 246.94, 146.83, 220.0, 174.61, 261.63]
    },
    camp: {
      intervalMs: 460,
      type: "triangle",
      gain: 0.028,
      notes: [261.63, 329.63, 392.0, 493.88, 293.66, 349.23, 440.0, 392.0]
    },
    story: {
      intervalMs: 580,
      type: "sine",
      gain: 0.026,
      notes: [220.0, 261.63, 329.63, 293.66, 246.94, 293.66, 329.63, 196.0]
    },
    dungeon: {
      intervalMs: 310,
      type: "sawtooth",
      gain: 0.022,
      notes: [146.83, 174.61, 220.0, 174.61, 164.81, 196.0, 246.94, 196.0]
    },
    boss: {
      intervalMs: 220,
      type: "sawtooth",
      gain: 0.036,
      notes: [110.0, 116.54, 146.83, 155.56, 164.81, 146.83, 130.81, 123.47]
    },
    endroll: {
      intervalMs: 420,
      type: "triangle",
      gain: 0.034,
      notes: [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 392.0]
    }
  };

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function playBgm(mode) {
    const validMode = BGM_PATTERNS[mode] ? mode : "camp";
    if (currentBgmMode === validMode && bgmTimer) return;
    currentBgmMode = validMode;
    stopBgm();
    stepIndex = 0;

    if (!enabled) return;
    const pat = BGM_PATTERNS[validMode];
    const tick = () => {
      if (!enabled || !ctx || ctx.state !== "running") return;
      const freq = pat.notes[stepIndex % pat.notes.length];
      playTone(freq, (pat.intervalMs / 1000) * 0.92, pat.type, pat.gain, 0);
      stepIndex++;
    };
    tick();
    bgmTimer = setInterval(tick, pat.intervalMs);
  }

  function playSe(kind) {
    if (!enabled) return;
    switch (kind) {
      case "click":
        playTone(660, 0.055, "sine", 0.04, 0);
        break;
      case "attack":
        playTone(210, 0.08, "sawtooth", 0.045, 0);
        break;
      case "skill":
        playTone(440, 0.12, "triangle", 0.05, 0);
        playTone(659.25, 0.14, "sine", 0.045, 0.06);
        break;
      case "chest":
        playTone(523.25, 0.11, "triangle", 0.05, 0);
        playTone(659.25, 0.11, "triangle", 0.05, 0.08);
        playTone(783.99, 0.18, "sine", 0.055, 0.16);
        break;
      case "gacha_rare":
        playTone(587.33, 0.12, "triangle", 0.055, 0);
        playTone(880.0, 0.22, "sine", 0.06, 0.1);
        break;
      case "rare":
        playTone(523.25, 0.12, "triangle", 0.06, 0);
        playTone(659.25, 0.12, "triangle", 0.06, 0.1);
        playTone(783.99, 0.12, "triangle", 0.06, 0.2);
        playTone(1046.5, 0.32, "sine", 0.07, 0.3);
        break;
      default:
        playTone(520, 0.06, "sine", 0.035, 0);
        break;
    }
  }

  window.ABYSS_SOUND = {
    unlockAudio,
    setEnabled,
    isEnabled,
    playBgm,
    stopBgm,
    playSe
  };
})();
