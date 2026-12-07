/* =========================================================
   abyss -深淵のダンジョン- Web Audio API BGM & 効果音管理
========================================================= */
(function () {
  let ctx = null;
  let bgmTimer = null;
  let currentBgmMode = null;

  function isSoundOn() {
    return Boolean(window.ABYSS_STATE && window.ABYSS_STATE.get().settings.soundEnabled);
  }

  function ensureCtx() {
    if (!isSoundOn()) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, delay) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume || 0.08), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playSe(kind) {
    if (!isSoundOn()) return;
    if (kind === "click") playTone(520, 0.07, "triangle", 0.05, 0);
    else if (kind === "attack") playTone(210, 0.11, "sawtooth", 0.06, 0);
    else if (kind === "skill") playTone(440, 0.18, "triangle", 0.08, 0);
    else if (kind === "chest") {
      playTone(523.25, 0.14, "triangle", 0.09, 0);
      playTone(659.25, 0.14, "triangle", 0.09, 0.1);
      playTone(783.99, 0.24, "triangle", 0.1, 0.2);
    } else if (kind === "rare") {
      // レジェンダリー / ミシック獲得ファンファーレ
      playTone(587.33, 0.16, "sawtooth", 0.09, 0);
      playTone(739.99, 0.16, "sawtooth", 0.09, 0.12);
      playTone(880.0, 0.18, "triangle", 0.11, 0.24);
      playTone(1174.66, 0.42, "triangle", 0.12, 0.36);
    } else if (kind === "gacha_rare") {
      playTone(659.25, 0.15, "triangle", 0.1, 0);
      playTone(987.77, 0.32, "sine", 0.12, 0.14);
    } else if (kind === "levelup") {
      playTone(440, 0.12, "triangle", 0.09, 0);
      playTone(554.37, 0.12, "triangle", 0.09, 0.1);
      playTone(659.25, 0.25, "triangle", 0.1, 0.2);
    }
  }

  function startBgm(mode) {
    stopBgm();
    currentBgmMode = mode;
    if (!isSoundOn()) return;
    const notes = mode === "endroll"
      ? [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440.0]
      : [196.0, 220.0, 246.94, 293.66];
    let idx = 0;
    const stepMs = mode === "endroll" ? 560 : 850;
    const tick = () => {
      if (!isSoundOn() || currentBgmMode !== mode) return;
      const f = notes[idx % notes.length];
      playTone(f, mode === "endroll" ? 0.5 : 0.72, mode === "endroll" ? "sine" : "triangle", mode === "endroll" ? 0.055 : 0.035, 0);
      idx += 1;
    };
    tick();
    bgmTimer = setInterval(tick, stepMs);
  }

  function stopBgm() {
    currentBgmMode = null;
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  window.ABYSS_SOUND = {
    playSe,
    startBgm,
    stopBgm
  };
})();
