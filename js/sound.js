/* =========================================================
   abyss -深淵のダンジョン- Web Audio API シンセサイザーBGM・SE
   ※外部音声ファイル不要で即座に再生可能・ミュート切替対応
========================================================= */
(function () {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let enabled = true;
  let currentBgmMode = null;
  let bgmTimer = null;
  let stepIndex = 0;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx && AudioCtx) {
      ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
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

  function playTone(freq, duration, type, gainVal, delaySec, slideToFreq) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + (delaySec || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal || 0.06, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSe(seName) {
    if (!enabled) return;
    ensureContext();
    switch (seName) {
      case "click":
        playTone(660, 0.06, "sine", 0.05, 0, 880);
        break;
      case "attack":
        playTone(210, 0.09, "sawtooth", 0.07, 0, 75);
        break;
      case "skill":
        playTone(440, 0.12, "triangle", 0.08, 0, 880);
        playTone(660, 0.16, "sine", 0.06, 0.05, 1120);
        break;
      case "chest":
        playTone(523.25, 0.12, "triangle", 0.07, 0);
        playTone(659.25, 0.12, "triangle", 0.07, 0.08);
        playTone(783.99, 0.22, "triangle", 0.08, 0.16);
        break;
      case "gacha_rare":
        playTone(587.33, 0.12, "sine", 0.08, 0);
        playTone(880, 0.14, "sine", 0.08, 0.09);
        playTone(1174.66, 0.28, "triangle", 0.09, 0.18);
        break;
      case "rare":
        playTone(523.25, 0.14, "triangle", 0.09, 0);
        playTone(659.25, 0.14, "triangle", 0.09, 0.1);
        playTone(783.99, 0.14, "triangle", 0.09, 0.2);
        playTone(1046.5, 0.36, "sine", 0.1, 0.3);
        break;
      case "danger":
        playTone(150, 0.18, "sawtooth", 0.08, 0, 90);
        break;
      default:
        playTone(520, 0.07, "sine", 0.05, 0);
    }
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function playBgm(mode) {
    if (!mode || currentBgmMode === mode && bgmTimer) return;
    currentBgmMode = mode;
    stopBgm();
    if (!enabled) return;

    stepIndex = 0;
    const patterns = {
      title: {
        tempo: 420,
        notes: [220, 261.63, 329.63, 293.66, 220, 196.0, 220, 329.63],
        type: "sine",
        vol: 0.03
      },
      camp: {
        tempo: 460,
        notes: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0],
        type: "triangle",
        vol: 0.028
      },
      dungeon: {
        tempo: 260,
        notes: [110, 110, 130.81, 110, 146.83, 130.81, 98.0, 110],
        type: "sawtooth",
        vol: 0.022
      },
      story: {
        tempo: 500,
        notes: [196.0, 246.94, 293.66, 246.94, 220.0, 261.63, 220.0, 196.0],
        type: "sine",
        vol: 0.028
      },
      endroll: {
        tempo: 440,
        notes: [261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 440.0, 523.25],
        type: "triangle",
        vol: 0.032
      }
    };

    const pat = patterns[mode] || patterns.camp;
    bgmTimer = setInterval(() => {
      if (!enabled) return;
      const freq = pat.notes[stepIndex % pat.notes.length];
      playTone(freq, (pat.tempo / 1000) * 0.85, pat.type, pat.vol, 0);
      stepIndex += 1;
    }, pat.tempo);
  }

  window.ABYSS_SOUND = {
    setEnabled,
    isEnabled,
    playSe,
    playBgm,
    stopBgm
  };
})();
