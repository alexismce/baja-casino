(() => {
  const TRACKS = ["lounge", "velvet", "midnight", "arcade", "neon"];
  const SFX_POOL = {
    chip: [
      "/client/assets/audio/sfx/chip-lay-1.ogg",
      "/client/assets/audio/sfx/chip-lay-2.ogg",
      "/client/assets/audio/sfx/chip-lay-3.ogg",
    ],
    handle: [
      "/client/assets/audio/sfx/chips-handle-1.ogg",
      "/client/assets/audio/sfx/chips-handle-2.ogg",
    ],
    collide: [
      "/client/assets/audio/sfx/chips-collide-1.ogg",
      "/client/assets/audio/sfx/chips-collide-2.ogg",
      "/client/assets/audio/sfx/chips-stack-1.ogg",
    ],
    voiceWin: "/client/assets/audio/voices/slots-big-reel-win.ogg",
    voiceWheel: "/client/assets/audio/voices/bonus-fortune-wheel.ogg",
    voiceDouble: "/client/assets/audio/voices/double-bonus.ogg",
    voicePuzzle: "/client/assets/audio/voices/bonus-puzzle-and-wheel.ogg",
  };

  function formatMoney(credits, currency = "USD") {
    const code = String(currency).toUpperCase() === "MXN" ? "MXN" : "USD";
    const rate = code === "MXN" ? 5.0 : 0.25;
    const val = (Number(credits) || 0) * rate;
    const abs = Math.abs(val).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${val < 0 ? "-" : ""}$${abs} ${code}`;
  }

  function createEngine() {
    let audioCtx = null;
    let masterGain = null;
    let enabled = true;
    let volume = 0.72;
    let musicEnabled = true;
    let currentTrack = "neon";
    let musicState = "idle";
    let activeLoopRunning = false;
    let synthTimer = null;
    let synthStep = 0;
    const bufferCache = new Map();

    try {
      const savedTrack = localStorage.getItem("lucky-lounge-soundtrack");
      if (TRACKS.includes(savedTrack)) currentTrack = savedTrack;
      const savedVol = localStorage.getItem("lucky-lounge-volume");
      if (savedVol !== null) {
        const parsed = Number(savedVol);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) volume = parsed;
      }
      if (localStorage.getItem("lucky-lounge-sound") === "off") enabled = false;
    } catch {
      // Ignore storage failures.
    }

    function ensureContext() {
      if (typeof window === "undefined") return null;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) {
        audioCtx = new Ctx();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(enabled ? volume : 0, audioCtx.currentTime);
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    async function loadOgg(url) {
      const ctx = ensureContext();
      if (!ctx || typeof ctx.decodeAudioData !== "function") return null;
      if (bufferCache.has(url)) return bufferCache.get(url);
      try {
        const res = await fetch(url, { credentials: "same-origin" });
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        bufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      }
    }

    async function playOgg(url, gainAmount = 0.45, rate = 1) {
      if (!enabled || volume <= 0) return;
      const ctx = ensureContext();
      if (!ctx || !masterGain) return;
      const buffer = await loadOgg(url);
      if (!buffer) return;
      try {
        const src = ctx.createBufferSource();
        const g = ctx.createGain();
        src.buffer = buffer;
        src.playbackRate.value = rate;
        g.gain.setValueAtTime(gainAmount, ctx.currentTime);
        src.connect(g);
        g.connect(masterGain);
        src.start();
      } catch {
        // Ignore playback errors.
      }
    }

    function playTone(freq, duration = 0.08, wave = "triangle", gainPeak = 0.12, endFreq = null) {
      if (!enabled || volume <= 0) return;
      const ctx = ensureContext();
      if (!ctx || !masterGain) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
        // Ignore synth errors.
      }
    }

    function stopSynthBackup() {
      if (synthTimer) {
        clearInterval(synthTimer);
        synthTimer = null;
      }
    }

    function startSynthBackup() {
      stopSynthBackup();
      if (!enabled || !musicEnabled) return;
      const ctx = ensureContext();
      if (!ctx || !masterGain || !window.LuckySoundtracks) return;
      const fakeSelect = document.createElement("select");
      TRACKS.forEach((t) => {
        const opt = document.createElement("option");
        opt.value = t;
        fakeSelect.appendChild(opt);
      });
      fakeSelect.value = currentTrack;
      const trackGetter = window.LuckySoundtracks.bind(fakeSelect, () => {});
      const stepMs = currentTrack === "arcade" ? 260 : currentTrack === "neon" ? 300 : 460;
      synthTimer = setInterval(() => {
        if (!enabled || !musicEnabled || activeLoopRunning) return;
        const track = trackGetter();
        window.LuckySoundtracks.playStep(ctx, masterGain, track, synthStep, "slots", musicState);
        synthStep += 1;
      }, stepMs);
    }

    async function startBackgroundMusic(forceRestart = false) {
      if (!enabled || !musicEnabled || volume <= 0) {
        stopBackgroundMusic();
        return;
      }
      const ctx = ensureContext();
      if (!ctx || !masterGain) return;
      if (activeLoopRunning && !forceRestart) return;

      if (window.LuckySoundtracks?.playTrackLoop) {
        const ok = await window.LuckySoundtracks.playTrackLoop(ctx, masterGain, currentTrack, musicState, 0.34);
        if (ok) {
          activeLoopRunning = true;
          stopSynthBackup();
          return;
        }
      }
      activeLoopRunning = false;
      startSynthBackup();
    }

    function stopBackgroundMusic() {
      activeLoopRunning = false;
      stopSynthBackup();
      window.LuckySoundtracks?.stopTrackLoop?.();
    }

    function setTrack(trackName) {
      if (!TRACKS.includes(trackName)) return;
      currentTrack = trackName;
      try {
        localStorage.setItem("lucky-lounge-soundtrack", trackName);
      } catch {}
      startBackgroundMusic(true);
    }

    function setMusicState(nextState) {
      const normalized = nextState === "bonus" ? "bonus" : "idle";
      if (musicState === normalized) return;
      musicState = normalized;
      if (enabled && musicEnabled) startBackgroundMusic(true);
    }

    function setEnabled(nextEnabled) {
      enabled = Boolean(nextEnabled);
      try {
        localStorage.setItem("lucky-lounge-sound", enabled ? "on" : "off");
      } catch {}
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(enabled ? volume : 0, audioCtx.currentTime, 0.03);
      }
      if (enabled && musicEnabled) startBackgroundMusic(true);
      else stopBackgroundMusic();
    }

    function setVolume(nextVal) {
      volume = Math.max(0, Math.min(1, Number(nextVal) || 0));
      try {
        localStorage.setItem("lucky-lounge-volume", String(volume));
      } catch {}
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(enabled ? volume : 0, audioCtx.currentTime, 0.03);
      }
    }

    function unlockAndPlay() {
      ensureContext();
      if (enabled && musicEnabled) startBackgroundMusic();
    }

    return {
      formatMoney,
      unlockAndPlay,
      setTrack,
      getTrack: () => currentTrack,
      setMusicState,
      getMusicState: () => musicState,
      setEnabled,
      isEnabled: () => enabled,
      setMusicEnabled(flag) {
        musicEnabled = Boolean(flag);
        if (musicEnabled && enabled) startBackgroundMusic(true);
        else stopBackgroundMusic();
      },
      isMusicEnabled: () => musicEnabled,
      setVolume,
      getVolume: () => volume,
      getAudioGraph: () => (audioCtx && masterGain ? { context: audioCtx, destination: masterGain } : null),
      playChipClick() {
        const list = SFX_POOL.chip;
        playOgg(list[Math.floor(Math.random() * list.length)], 0.36);
        playTone(620, 0.045, "triangle", 0.08, 420);
      },
      playSpinLaunch() {
        const list = SFX_POOL.handle;
        playOgg(list[Math.floor(Math.random() * list.length)], 0.42);
        playTone(190, 0.14, "sawtooth", 0.09, 520);
      },
      playReelTick(col = 0) {
        playTone(260 + col * 52, 0.03, "square", 0.045, 190);
      },
      playReelStop(col = 0, hype = false) {
        const list = SFX_POOL.chip;
        playOgg(list[col % list.length], 0.32, 0.92 + col * 0.05);
        if (hype) {
          playTone(440 + col * 110, 0.16, "triangle", 0.14, 780 + col * 120);
        } else {
          playTone(145 + col * 24, 0.075, "sine", 0.14, 72);
        }
      },
      playWinFanfare({ big = false, wheel = false, jackpot = false } = {}) {
        const collide = SFX_POOL.collide;
        playOgg(collide[0], 0.48);
        setTimeout(() => playOgg(collide[1], 0.42), 140);
        setTimeout(() => playOgg(collide[2], 0.45), 320);

        const notes = jackpot
          ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
          : big
            ? [440, 554.37, 659.25, 880, 1108.73]
            : [392, 493.88, 587.33, 783.99];

        notes.forEach((freq, i) => {
          setTimeout(() => playTone(freq, 0.18, "triangle", 0.13), i * 85);
        });

        if (jackpot || big) {
          setTimeout(() => playOgg(SFX_POOL.voiceWin, 0.65), 220);
        } else if (wheel) {
          setTimeout(() => playOgg(SFX_POOL.voiceWheel, 0.65), 180);
        }
      },
      playCoinCountTick(progress = 0.5) {
        playTone(680 + progress * 460, 0.032, "sine", 0.06);
      },
      playFeverAlarm() {
        playOgg(SFX_POOL.voiceDouble, 0.65);
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          setTimeout(() => playTone(f, 0.12, "sawtooth", 0.09), idx * 65);
        });
      },
      playLossThud() {
        playTone(170, 0.12, "sine", 0.07, 95);
      },
    };
  }

  window.LuckySlotsFX = { createEngine, formatMoney };
})();
