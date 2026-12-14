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
    let currentRealm = "cosmic";
    let musicState = "idle";
    let activeLoopRunning = false;
    let synthTimer = null;
    let synthStep = 0;
    const bufferCache = new Map();

    const REALM_SFX_PROFILES = {
      roaring: {
        tickWave: "triangle",
        tickBase: 240,
        stopWave: "sine",
        stopBase: 135,
        hypeWave: "triangle",
        launchStart: 175,
        launchEnd: 480,
        fanfareScale: [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66],
      },
      aztec: {
        tickWave: "sine",
        tickBase: 215,
        stopWave: "triangle",
        stopBase: 120,
        hypeWave: "sine",
        launchStart: 150,
        launchEnd: 430,
        fanfareScale: [293.66, 349.23, 440.0, 523.25, 659.25, 880.0],
      },
      cybervault: {
        tickWave: "sawtooth",
        tickBase: 340,
        stopWave: "square",
        stopBase: 185,
        hypeWave: "sawtooth",
        launchStart: 240,
        launchEnd: 760,
        fanfareScale: [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51],
      },
      cosmic: {
        tickWave: "sine",
        tickBase: 310,
        stopWave: "triangle",
        stopBase: 165,
        hypeWave: "sine",
        launchStart: 220,
        launchEnd: 620,
        fanfareScale: [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98],
      },
      pharaoh: {
        tickWave: "triangle",
        tickBase: 230,
        stopWave: "sine",
        stopBase: 130,
        hypeWave: "triangle",
        launchStart: 165,
        launchEnd: 490,
        fanfareScale: [329.63, 392.0, 440.0, 554.37, 659.25, 880.0],
      },
      dragon: {
        tickWave: "triangle",
        tickBase: 250,
        stopWave: "triangle",
        stopBase: 140,
        hypeWave: "sawtooth",
        launchStart: 180,
        launchEnd: 540,
        fanfareScale: [329.63, 392.0, 440.0, 587.33, 659.25, 880.0],
      },
      cyber: {
        tickWave: "square",
        tickBase: 360,
        stopWave: "sawtooth",
        stopBase: 195,
        hypeWave: "square",
        launchStart: 260,
        launchEnd: 820,
        fanfareScale: [493.88, 587.33, 739.99, 987.77, 1174.66, 1479.98],
      },
      pirate: {
        tickWave: "sawtooth",
        tickBase: 205,
        stopWave: "triangle",
        stopBase: 118,
        hypeWave: "triangle",
        launchStart: 145,
        launchEnd: 420,
        fanfareScale: [293.66, 369.99, 440.0, 587.33, 739.99, 880.0],
      },
      western: {
        tickWave: "square",
        tickBase: 270,
        stopWave: "triangle",
        stopBase: 150,
        hypeWave: "triangle",
        launchStart: 195,
        launchEnd: 510,
        fanfareScale: [349.23, 440.0, 523.25, 698.46, 880.0, 1046.5],
      },
      lucky: {
        tickWave: "triangle",
        tickBase: 280,
        stopWave: "sine",
        stopBase: 155,
        hypeWave: "triangle",
        launchStart: 200,
        launchEnd: 560,
        fanfareScale: [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66],
      },
      jungle: {
        tickWave: "sine",
        tickBase: 225,
        stopWave: "triangle",
        stopBase: 128,
        hypeWave: "triangle",
        launchStart: 160,
        launchEnd: 460,
        fanfareScale: [329.63, 392.0, 493.88, 587.33, 783.99, 987.77],
      },
      norse: {
        tickWave: "sawtooth",
        tickBase: 190,
        stopWave: "triangle",
        stopBase: 105,
        hypeWave: "sawtooth",
        launchStart: 130,
        launchEnd: 390,
        fanfareScale: [261.63, 311.13, 392.0, 523.25, 622.25, 783.99],
      },
      neon: {
        tickWave: "square",
        tickBase: 350,
        stopWave: "sawtooth",
        stopBase: 190,
        hypeWave: "square",
        launchStart: 250,
        launchEnd: 790,
        fanfareScale: [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51],
      },
      loungevault: {
        tickWave: "triangle",
        tickBase: 330,
        stopWave: "sine",
        stopBase: 175,
        hypeWave: "triangle",
        launchStart: 240,
        launchEnd: 740,
        fanfareScale: [440.0, 523.25, 659.25, 880.0, 1046.5, 1318.51],
      },
    };

    function activeProfile() {
      return REALM_SFX_PROFILES[currentRealm] || REALM_SFX_PROFILES.cosmic;
    }

    try {
      const savedTrack = localStorage.getItem("lucky-lounge-soundtrack");
      if (TRACKS.includes(savedTrack)) currentTrack = savedTrack;
      const savedSlotsVol = localStorage.getItem("lucky-slots-volume");
      const savedLoungeVol = localStorage.getItem("lucky-lounge-volume");
      if (savedSlotsVol !== null) {
        const parsed = Number(savedSlotsVol);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) volume = parsed;
      } else if (savedLoungeVol !== null) {
        const parsed = Number(savedLoungeVol);
        if (Number.isFinite(parsed) && parsed >= 0) {
          volume = parsed > 1 ? Math.min(1, parsed / 100) : parsed;
        }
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

    function setRealm(realmName) {
      if (realmName && REALM_SFX_PROFILES[realmName]) {
        currentRealm = realmName;
      }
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
        localStorage.setItem("lucky-slots-volume", String(volume));
        localStorage.setItem("lucky-lounge-volume", String(Math.round(volume * 100)));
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
      setRealm,
      getRealm: () => currentRealm,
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
        const p = activeProfile();
        playOgg(list[Math.floor(Math.random() * list.length)], 0.42);
        playTone(p.launchStart, 0.15, p.tickWave, 0.09, p.launchEnd);
      },
      playReelTick(col = 0) {
        const p = activeProfile();
        playTone(p.tickBase + col * 48, 0.03, p.tickWave, 0.042, Math.max(90, p.tickBase - 65));
      },
      playReelStop(col = 0, hype = false) {
        const list = SFX_POOL.chip;
        const p = activeProfile();
        playOgg(list[col % list.length], 0.32, 0.92 + col * 0.05);
        if (hype) {
          playTone(p.stopBase * 2.8 + col * 100, 0.16, p.hypeWave, 0.14, p.stopBase * 4.5 + col * 115);
        } else {
          playTone(p.stopBase + col * 24, 0.075, p.stopWave, 0.14, Math.max(58, p.stopBase * 0.52));
        }
      },
      playWildExpand() {
        const p = activeProfile();
        const notes = p.fanfareScale.slice(0, 4);
        notes.forEach((freq, i) => {
          setTimeout(() => playTone(freq, 0.18, p.hypeWave, 0.11, freq * 1.18), i * 55);
        });
      },
      playScatterChime() {
        const p = activeProfile();
        const base = p.fanfareScale[2] || 587.33;
        [base, base * 1.25, base * 1.5].forEach((freq, i) => {
          setTimeout(() => playTone(freq, 0.2, "sine", 0.11), i * 70);
        });
      },
      playMultiplierSurge(mult = 2) {
        const p = activeProfile();
        const boost = Math.min(1.8, 1 + Math.max(1, Number(mult) || 2) * 0.06);
        const f1 = (p.fanfareScale[0] || 392) * boost;
        const f2 = (p.fanfareScale[3] || 784) * boost;
        playTone(f1, 0.14, p.hypeWave, 0.12, f2);
        setTimeout(() => playTone(f2, 0.22, "triangle", 0.13, f2 * 1.25), 95);
      },
      playWinFanfare({ big = false, wheel = false, jackpot = false } = {}) {
        const collide = SFX_POOL.collide;
        const p = activeProfile();
        playOgg(collide[0], 0.48);
        setTimeout(() => playOgg(collide[1], 0.42), 140);
        setTimeout(() => playOgg(collide[2], 0.45), 320);

        const notes = jackpot
          ? p.fanfareScale
          : big
            ? p.fanfareScale.slice(0, 5)
            : p.fanfareScale.slice(0, 4);

        notes.forEach((freq, i) => {
          setTimeout(() => playTone(freq, 0.18, p.hypeWave, 0.13), i * 85);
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
        const p = activeProfile();
        p.fanfareScale.slice(0, 4).forEach((f, idx) => {
          setTimeout(() => playTone(f, 0.12, p.hypeWave, 0.09), idx * 65);
        });
      },
      playLossThud() {
        const p = activeProfile();
        playTone(Math.max(130, p.stopBase + 25), 0.12, "sine", 0.07, 92);
      },
    };
  }

  window.LuckySlotsFX = { createEngine, formatMoney };
})();
