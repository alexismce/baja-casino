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
    let noiseBuffer = null;
    let enabled = true;
    let volume = 0.72;
    let musicEnabled = true;
    let currentTrack = "lounge";
    let currentRealm = "cosmic";
    let musicState = "idle";
    let activeLoopRunning = false;
    let synthTimer = null;
    let synthStep = 0;
    let spinAmbienceTimer = null;
    let spinAmbienceGuardTimer = null;
    let spinAmbienceStep = 0;
    let lobbyAmbiencePlaying = false;
    let lastLobbyVolume = 0.72;
    let lastGameVolume = 0.72;
    const bufferCache = new Map();

    const REALM_SFX_PROFILES = {
      roaring: {
        cue: "champagne",
        tickWave: "triangle",
        tickBase: 245,
        stopWave: "sine",
        stopBase: 142,
        hypeWave: "triangle",
        launchStart: 190,
        launchEnd: 540,
        loopMs: 280,
        fanfareScale: [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66],
      },
      aztec: {
        cue: "rainstick",
        tickWave: "sine",
        tickBase: 215,
        stopWave: "triangle",
        stopBase: 118,
        hypeWave: "sine",
        launchStart: 150,
        launchEnd: 430,
        loopMs: 290,
        fanfareScale: [293.66, 349.23, 440.0, 523.25, 659.25, 880.0],
      },
      cybervault: {
        cue: "airlock",
        tickWave: "sawtooth",
        tickBase: 340,
        stopWave: "square",
        stopBase: 185,
        hypeWave: "sawtooth",
        launchStart: 240,
        launchEnd: 760,
        loopMs: 230,
        fanfareScale: [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51],
      },
      cosmic: {
        cue: "nebula",
        tickWave: "sine",
        tickBase: 310,
        stopWave: "triangle",
        stopBase: 165,
        hypeWave: "sine",
        launchStart: 220,
        launchEnd: 620,
        loopMs: 320,
        fanfareScale: [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98],
      },
      pharaoh: {
        cue: "sistrum",
        tickWave: "triangle",
        tickBase: 230,
        stopWave: "sine",
        stopBase: 128,
        hypeWave: "triangle",
        launchStart: 165,
        launchEnd: 490,
        loopMs: 310,
        fanfareScale: [329.63, 349.23, 440.0, 554.37, 659.25, 880.0],
      },
      dragon: {
        cue: "gong",
        tickWave: "triangle",
        tickBase: 255,
        stopWave: "triangle",
        stopBase: 136,
        hypeWave: "sawtooth",
        launchStart: 180,
        launchEnd: 540,
        loopMs: 280,
        fanfareScale: [329.63, 392.0, 440.0, 587.33, 659.25, 880.0],
      },
      cyber: {
        cue: "modem",
        tickWave: "square",
        tickBase: 360,
        stopWave: "sawtooth",
        stopBase: 195,
        hypeWave: "square",
        launchStart: 260,
        launchEnd: 820,
        loopMs: 220,
        fanfareScale: [493.88, 587.33, 739.99, 987.77, 1174.66, 1479.98],
      },
      pirate: {
        cue: "cannon",
        tickWave: "sawtooth",
        tickBase: 205,
        stopWave: "triangle",
        stopBase: 112,
        hypeWave: "triangle",
        launchStart: 145,
        launchEnd: 420,
        loopMs: 340,
        fanfareScale: [293.66, 369.99, 440.0, 587.33, 739.99, 880.0],
      },
      western: {
        cue: "gallop",
        tickWave: "triangle",
        tickBase: 278,
        stopWave: "triangle",
        stopBase: 152,
        hypeWave: "triangle",
        launchStart: 210,
        launchEnd: 560,
        loopMs: 300,
        fanfareScale: [349.23, 440.0, 523.25, 698.46, 880.0, 1046.5],
      },
      lucky: {
        cue: "stepper",
        tickWave: "triangle",
        tickBase: 280,
        stopWave: "sine",
        stopBase: 155,
        hypeWave: "triangle",
        launchStart: 200,
        launchEnd: 560,
        loopMs: 250,
        fanfareScale: [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66],
      },
      jungle: {
        cue: "marimba",
        tickWave: "sine",
        tickBase: 235,
        stopWave: "triangle",
        stopBase: 126,
        hypeWave: "triangle",
        launchStart: 170,
        launchEnd: 480,
        loopMs: 270,
        fanfareScale: [329.63, 392.0, 493.88, 587.33, 783.99, 987.77],
      },
      norse: {
        cue: "anvil",
        tickWave: "sawtooth",
        tickBase: 190,
        stopWave: "triangle",
        stopBase: 102,
        hypeWave: "sawtooth",
        launchStart: 130,
        launchEnd: 390,
        loopMs: 330,
        fanfareScale: [261.63, 311.13, 392.0, 523.25, 622.25, 783.99],
      },
      neon: {
        cue: "synth",
        tickWave: "square",
        tickBase: 350,
        stopWave: "sawtooth",
        stopBase: 190,
        hypeWave: "square",
        launchStart: 250,
        launchEnd: 790,
        loopMs: 230,
        fanfareScale: [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51],
      },
      loungevault: {
        cue: "shaker",
        tickWave: "triangle",
        tickBase: 330,
        stopWave: "sine",
        stopBase: 175,
        hypeWave: "triangle",
        launchStart: 240,
        launchEnd: 740,
        loopMs: 290,
        fanfareScale: [440.0, 523.25, 659.25, 880.0, 1046.5, 1318.51],
      },
      tenochtitlan: {
        cue: "sunstone",
        tickWave: "triangle",
        tickBase: 252,
        stopWave: "sine",
        stopBase: 128,
        hypeWave: "triangle",
        launchStart: 175,
        launchEnd: 510,
        loopMs: 280,
        fanfareScale: [293.66, 349.23, 440.0, 523.25, 659.25, 880.0],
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
      if (localStorage.getItem("lucky-lounge-music") === "off") musicEnabled = false;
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

    function ensureNoiseBuffer(ctx) {
      if (noiseBuffer) return noiseBuffer;
      if (!ctx || typeof ctx.createBuffer !== "function") return null;
      const sampleRate = ctx.sampleRate || 44100;
      const len = Math.max(1024, Math.floor(sampleRate * 1.2));
      const buf = ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.04 * white) / 1.04;
        data[i] = white * 0.72 + last * 0.68;
      }
      noiseBuffer = buf;
      return noiseBuffer;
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

    function playTone(freq, duration = 0.08, wave = "triangle", gainPeak = 0.12, endFreq = null, delay = 0) {
      if (!enabled || volume <= 0) return;
      const ctx = ensureContext();
      if (!ctx || !masterGain) return;
      try {
        const t0 = (ctx.currentTime || 0) + Math.max(0, delay);
        const safeFreq = Math.max(28, Number(freq) || 220);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(safeFreq, t0);
        if (endFreq && osc.frequency.exponentialRampToValueAtTime) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(24, Number(endFreq)), t0 + duration);
        }
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainPeak), t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(t0);
        osc.stop(t0 + duration + 0.025);
      } catch {
        // Ignore synth errors.
      }
    }

    function playNoiseBurst({
      duration = 0.08,
      filterType = "bandpass",
      freq = 900,
      endFreq = null,
      q = 2.4,
      gainPeak = 0.1,
      delay = 0,
    } = {}) {
      if (!enabled || volume <= 0) return;
      const ctx = ensureContext();
      if (!ctx || !masterGain) return;
      const buf = ensureNoiseBuffer(ctx);
      if (!buf || typeof ctx.createBufferSource !== "function") return;
      try {
        const t0 = (ctx.currentTime || 0) + Math.max(0, delay);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainPeak), t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

        if (typeof ctx.createBiquadFilter === "function") {
          const filter = ctx.createBiquadFilter();
          filter.type = filterType;
          filter.frequency.setValueAtTime(Math.max(40, freq), t0);
          if (endFreq && filter.frequency.exponentialRampToValueAtTime) {
            filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
          }
          if (filter.Q && typeof filter.Q.setValueAtTime === "function") {
            filter.Q.setValueAtTime(q, t0);
          }
          src.connect(filter);
          filter.connect(g);
        } else {
          src.connect(g);
        }
        g.connect(masterGain);
        src.start(t0, Math.random() * 0.4, duration + 0.02);
      } catch {
        // Ignore filtered noise failures.
      }
    }

    // Customized rhythmic & timbral signatures per slot theme
    function playHorseGallopStride(intensity = 1, turbo = false) {
      const gap = turbo ? 0.068 : 0.092;
      // 3-beat hoof cadence ("da-dum-THUD"): crisp foreground clops + dusty canyon hoof thump
      playNoiseBurst({
        duration: 0.036,
        filterType: "bandpass",
        freq: 920,
        endFreq: 680,
        q: 4.5,
        gainPeak: 0.085 * intensity,
        delay: 0,
      });
      playTone(310, 0.032, "triangle", 0.06 * intensity, 138, 0);

      playNoiseBurst({
        duration: 0.034,
        filterType: "bandpass",
        freq: 1180,
        endFreq: 860,
        q: 4.2,
        gainPeak: 0.095 * intensity,
        delay: gap,
      });
      playTone(365, 0.03, "triangle", 0.065 * intensity, 156, gap);

      playNoiseBurst({
        duration: 0.058,
        filterType: "lowpass",
        freq: 420,
        endFreq: 180,
        q: 1.5,
        gainPeak: 0.11 * intensity,
        delay: gap * 1.9,
      });
      playTone(124, 0.065, "sine", 0.095 * intensity, 56, gap * 1.9);
    }

    function playHorseWhinny() {
      // Expressive gliding formant contour for Western big wins / wild surges
      playTone(690, 0.16, "sawtooth", 0.065, 980, 0);
      playTone(980, 0.24, "triangle", 0.075, 510, 0.15);
      playNoiseBurst({
        duration: 0.36,
        filterType: "bandpass",
        freq: 1150,
        endFreq: 650,
        q: 3.8,
        gainPeak: 0.055,
        delay: 0.04,
      });
    }

    function playThemeSpinStep(step = 0, turbo = false) {
      const cue = activeProfile().cue;
      if (cue === "gallop") {
        playHorseGallopStride(0.95, turbo);
        if (step % 2 === 1) {
          // Subtle jingle of steel spurs in rhythm
          playNoiseBurst({ duration: 0.045, filterType: "highpass", freq: 4200, gainPeak: 0.025, delay: 0.04 });
        }
        return;
      }
      if (cue === "cannon") {
        // Pirate ocean surf wash + timber creak
        playNoiseBurst({ duration: 0.24, filterType: "bandpass", freq: 260, endFreq: 520, q: 1.1, gainPeak: 0.05 });
        playTone(step % 2 === 0 ? 112 : 138, 0.09, "triangle", 0.045, 76);
        return;
      }
      if (cue === "anvil") {
        // Norse rolling thunder + crackling lightning pulse
        playNoiseBurst({ duration: 0.26, filterType: "lowpass", freq: 185, endFreq: 95, q: 1.2, gainPeak: 0.08 });
        if (step % 2 === 0) playTone(440, 0.07, "sawtooth", 0.03, 310);
        return;
      }
      if (cue === "marimba") {
        // Jungle log marimba pattern + tropical shaker
        const notes = [330, 392, 494, 440];
        playTone(notes[step % notes.length], 0.08, "sine", 0.065, notes[step % notes.length] * 0.96);
        playNoiseBurst({ duration: 0.045, filterType: "bandpass", freq: 2300, q: 2.5, gainPeak: 0.03 });
        return;
      }
      if (cue === "gong") {
        // Dragon rising flame sweep + temple drum pulse
        playNoiseBurst({ duration: 0.2, filterType: "bandpass", freq: 480, endFreq: 1120, q: 1.6, gainPeak: 0.055 });
        playTone(step % 2 === 0 ? 164 : 196, 0.11, "triangle", 0.055, 110);
        return;
      }
      if (cue === "shaker") {
        // Lounge Vault cocktail ice shaker + smooth pulse
        playNoiseBurst({ duration: 0.04, filterType: "highpass", freq: 3100, gainPeak: 0.055, delay: 0 });
        playNoiseBurst({ duration: 0.04, filterType: "highpass", freq: 3600, gainPeak: 0.045, delay: 0.08 });
        playTone(step % 2 === 0 ? 220 : 277.18, 0.09, "sine", 0.04);
        return;
      }
      if (cue === "sistrum") {
        // Pharaoh desert wind & golden shimmer
        playNoiseBurst({ duration: 0.22, filterType: "bandpass", freq: 620, endFreq: 960, q: 1.8, gainPeak: 0.045 });
        playTone(step % 2 === 0 ? 554.37 : 659.25, 0.06, "triangle", 0.035);
        return;
      }
      if (cue === "champagne") {
        // Roaring Forties fizzy bubbles & upright swing pulse
        playNoiseBurst({ duration: 0.06, filterType: "highpass", freq: 3400, gainPeak: 0.04 });
        playTone(step % 2 === 0 ? 196 : 246.94, 0.075, "triangle", 0.05);
        return;
      }
      if (cue === "rainstick") {
        // Aztec seed rattle + stone drum heartbeat
        playNoiseBurst({ duration: 0.09, filterType: "bandpass", freq: 1950, q: 2.0, gainPeak: 0.045 });
        playTone(118, 0.09, "sine", 0.065, 72);
        return;
      }
      if (cue === "sunstone") {
        // Tenochtitlan teponaztli wooden slit-drum + obsidian shaker
        const slitNotes = [196.0, 233.08, 293.66, 233.08];
        const note = slitNotes[step % slitNotes.length];
        playTone(note, 0.09, "triangle", 0.065, note * 0.92);
        playNoiseBurst({ duration: 0.055, filterType: "bandpass", freq: 2450, q: 2.4, gainPeak: 0.035 });
        return;
      }
      if (cue === "stepper") {
        // Lucky Classic physical reel ratchet gear
        playNoiseBurst({ duration: 0.028, filterType: "bandpass", freq: 1450, q: 3.5, gainPeak: 0.055 });
        playTone(320 + (step % 3) * 40, 0.04, "triangle", 0.045, 180);
        return;
      }
      if (cue === "airlock" || cue === "modem" || cue === "synth") {
        // High-tech cyber / neon synth arpeggio pulse
        const p = activeProfile();
        const note = p.fanfareScale[step % p.fanfareScale.length] * 0.5;
        playTone(note, 0.07, p.tickWave, 0.045, note * 1.06);
        return;
      }
      // Cosmic celestial hum pulse
      const note = activeProfile().fanfareScale[step % 4];
      playTone(note, 0.14, "sine", 0.042, note * 1.02);
    }

    function stopSpinAmbience() {
      if (spinAmbienceTimer) {
        clearInterval(spinAmbienceTimer);
        spinAmbienceTimer = null;
      }
      if (spinAmbienceGuardTimer) {
        clearTimeout(spinAmbienceGuardTimer);
        spinAmbienceGuardTimer = null;
      }
      spinAmbienceStep = 0;
    }

    function startSpinAmbience(realmName = currentRealm, { turbo = false } = {}) {
      if (realmName && REALM_SFX_PROFILES[realmName]) {
        currentRealm = realmName;
      }
      stopSpinAmbience();
      if (!enabled || volume <= 0) return;
      const p = activeProfile();
      const baseMs = p.loopMs || 280;
      const intervalMs = Math.max(150, turbo ? Math.round(baseMs * 0.65) : baseMs);
      playThemeSpinStep(0, turbo);
      spinAmbienceStep = 1;
      spinAmbienceTimer = setInterval(() => {
        if (!enabled || volume <= 0) {
          stopSpinAmbience();
          return;
        }
        playThemeSpinStep(spinAmbienceStep, turbo);
        spinAmbienceStep += 1;
      }, intervalMs);
      // Safety ceiling so an interrupted page never leaks an orphan loop
      spinAmbienceGuardTimer = setTimeout(() => {
        stopSpinAmbience();
      }, 12000);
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
        if (currentRealm !== realmName) stopSpinAmbience();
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
      else {
        stopSpinAmbience();
        stopBackgroundMusic();
      }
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

    let lobbyAmbienceSource = null;
    function startLobbyAmbience() {
      if (!enabled || lobbyAmbiencePlaying) return;
      lobbyAmbiencePlaying = true;
      lastLobbyVolume = volume;
      if (!audioCtx || !masterGain) return;
      try {
        const src = audioCtx.createBufferSource();
        const buf = audioCtx.createBuffer(1, 44100, audioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < buf.length; i++) data[i] = Math.sin((i / buf.length) * Math.PI * 2) * 0.1;
        src.buffer = buf;
        src.loop = true;
        src.connect(masterGain);
        src.start();
        lobbyAmbienceSource = src;
      } catch { }
    }

    function stopLobbyAmbience() {
      lobbyAmbiencePlaying = false;
      if (lobbyAmbienceSource) {
        try {
          lobbyAmbienceSource.stop();
          lobbyAmbienceSource.disconnect();
        } catch { }
        lobbyAmbienceSource = null;
      }
      if (spinAmbienceTimer) {
        clearInterval(spinAmbienceTimer);
        spinAmbienceTimer = null;
      }
      spinAmbienceStep = 0;
    }

    function crossfadeLobbyToGame(duration = 2000) {
      if (!enabled || !audioCtx || !masterGain) return;
      const targetGain = enabled ? lastGameVolume : 0;
      const now = audioCtx.currentTime;
      const seconds = Math.max(0.05, duration / 1000);
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(targetGain, now + seconds);
    }

    async function fadeInGameMusic(duration = 3000) {
      if (!enabled || !musicEnabled || !audioCtx || !masterGain) return;
      if (activeLoopRunning) return;
      const ctx = ensureContext();
      if (!ctx || !masterGain) return;
      const now = ctx.currentTime;
      const seconds = Math.max(0.05, duration / 1000);
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(enabled ? volume : 0, now + seconds);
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

    function handleVisibilityChange() {
      if (typeof document === "undefined") return;
      if (document.hidden) {
        stopLobbyAmbience();
        stopBackgroundMusic();
        if (synthTimer) {
          clearInterval(synthTimer);
          synthTimer = null;
        }
        if (masterGain && audioCtx) {
          masterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.03);
        }
      } else {
        if (masterGain && audioCtx) {
          masterGain.gain.setTargetAtTime(enabled ? volume : 0, audioCtx.currentTime, 0.03);
        }
        if (enabled && musicEnabled) {
          startBackgroundMusic(true);
        }
      }
    }

    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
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
        try {
          localStorage.setItem("lucky-lounge-music", musicEnabled ? "on" : "off");
        } catch {}
        if (musicEnabled && enabled) startBackgroundMusic(true);
        else stopBackgroundMusic();
      },
      isMusicEnabled: () => musicEnabled,
      setVolume,
      getVolume: () => volume,
      getAudioGraph: () => (audioCtx && masterGain ? { context: audioCtx, destination: masterGain } : null),
      startSpinAmbience,
      stopSpinAmbience,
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
        if (p.cue === "gallop") {
          playNoiseBurst({ duration: 0.09, filterType: "highpass", freq: 3800, gainPeak: 0.07 });
          playHorseGallopStride(0.85, false);
        } else if (p.cue === "gong") {
          playTone(146.83, 0.38, "triangle", 0.1, 142);
        } else if (p.cue === "anvil") {
          playNoiseBurst({ duration: 0.28, filterType: "lowpass", freq: 240, endFreq: 95, gainPeak: 0.1 });
        } else if (p.cue === "shaker") {
          playNoiseBurst({ duration: 0.1, filterType: "highpass", freq: 2900, gainPeak: 0.07 });
        } else if (p.cue === "airlock") {
          playNoiseBurst({ duration: 0.14, filterType: "bandpass", freq: 1800, endFreq: 420, gainPeak: 0.07 });
        } else if (p.cue === "sunstone") {
          playTone(196, 0.16, "triangle", 0.09, 293.66);
          playNoiseBurst({ duration: 0.1, filterType: "bandpass", freq: 2100, q: 2.2, gainPeak: 0.05 });
        }
      },
      playReelTick(col = 0) {
        const p = activeProfile();
        if (p.cue === "gallop") {
          const hoofFreq = col % 2 === 0 ? 880 : 1140;
          playNoiseBurst({ duration: 0.028, filterType: "bandpass", freq: hoofFreq, q: 4.0, gainPeak: 0.045 });
          playTone(255 + col * 38, 0.026, "triangle", 0.036, 128);
          return;
        }
        if (p.cue === "marimba") {
          const scale = [330, 392, 440, 494, 587];
          playTone(scale[col % scale.length], 0.042, "sine", 0.046, scale[col % scale.length] * 0.94);
          return;
        }
        if (p.cue === "shaker") {
          playNoiseBurst({ duration: 0.024, filterType: "highpass", freq: 3400, gainPeak: 0.028 });
          playTone(480 + col * 52, 0.022, "triangle", 0.032, 340);
          return;
        }
        playTone(p.tickBase + col * 48, 0.03, p.tickWave, 0.042, Math.max(90, p.tickBase - 65));
      },
      playReelStop(col = 0, hype = false) {
        const list = SFX_POOL.chip;
        const p = activeProfile();
        playOgg(list[col % list.length], 0.32, 0.92 + col * 0.05);

        if (p.cue === "gallop") {
          // Western saddle thud + banjo/saloon pluck (spur ring on hype match!)
          playNoiseBurst({ duration: 0.07, filterType: "lowpass", freq: 360, q: 1.5, gainPeak: 0.1 });
          playTone(293.66 + col * 36, 0.1, "triangle", 0.11, 220);
          if (hype) {
            playTone(587.33 + col * 55, 0.16, "triangle", 0.12, 880, 0.03);
            playNoiseBurst({ duration: 0.08, filterType: "highpass", freq: 4200, gainPeak: 0.055, delay: 0.02 });
          }
          return;
        }
        if (p.cue === "anvil") {
          // Asgardian blacksmith anvil strike
          playTone(880 + col * 60, 0.14, "triangle", 0.09, 860);
          playTone(1320 + col * 90, 0.12, "sine", 0.06, 1300);
          playTone(p.stopBase + col * 18, 0.09, "triangle", 0.12, 56);
          return;
        }
        if (p.cue === "cannon") {
          // Pirate deep hull/cannon boom
          playNoiseBurst({ duration: 0.14, filterType: "lowpass", freq: 240, endFreq: 75, gainPeak: 0.13 });
          playTone(p.stopBase + col * 16, 0.12, "triangle", 0.14, 48);
          return;
        }
        if (p.cue === "gong") {
          // Dragon temple stone + bronze chime
          playTone(p.stopBase + col * 24, 0.11, "triangle", 0.12, 72);
          playTone(587.33 + col * 44, 0.16, "sine", 0.07, 575);
          return;
        }
        if (p.cue === "shaker") {
          // Lounge Vault heavy steel bolt lock click
          playNoiseBurst({ duration: 0.04, filterType: "bandpass", freq: 1950, q: 3.0, gainPeak: 0.07 });
          playTone(p.stopBase + col * 22, 0.085, "sine", 0.13, 82);
          if (hype) playTone(659.25 + col * 65, 0.18, "sine", 0.09, 880, 0.03);
          return;
        }
        if (p.cue === "sunstone") {
          // Carved obsidian stone lock + pentatonic chime on scatter/line hype
          playTone(p.stopBase + col * 22, 0.09, "triangle", 0.12, 68);
          playNoiseBurst({ duration: 0.04, filterType: "bandpass", freq: 1400, q: 2.6, gainPeak: 0.05 });
          if (hype) playTone(587.33 + col * 65, 0.19, "sine", 0.1, 880, 0.025);
          return;
        }

        if (hype) {
          playTone(p.stopBase * 2.8 + col * 100, 0.16, p.hypeWave, 0.14, p.stopBase * 4.5 + col * 115);
        } else {
          playTone(p.stopBase + col * 24, 0.075, p.stopWave, 0.14, Math.max(58, p.stopBase * 0.52));
        }
      },
      playWildExpand() {
        const p = activeProfile();
        if (p.cue === "gallop") playHorseWhinny();
        const notes = p.fanfareScale.slice(0, 4);
        notes.forEach((freq, i) => {
          setTimeout(() => playTone(freq, 0.18, p.hypeWave, 0.11, freq * 1.18), i * 55);
        });
      },
      playScatterChime() {
        const p = activeProfile();
        if (p.cue === "marimba") {
          // Tropical bird trill + chime
          playTone(1320, 0.08, "sine", 0.09, 1760, 0);
          playTone(1680, 0.1, "sine", 0.09, 1180, 0.09);
        }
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

        if (p.cue === "gallop" && (big || jackpot)) {
          playHorseWhinny();
        } else if (p.cue === "gong" && (big || jackpot)) {
          playTone(110, 0.65, "triangle", 0.14, 104);
          playTone(220, 0.55, "sine", 0.1, 215);
        } else if (p.cue === "shaker") {
          // Warm lounge jazz 7th chord bloom
          [261.63, 329.63, 392.0, 466.16].forEach((f, idx) => {
            setTimeout(() => playTone(f, 0.42, "sine", 0.075), idx * 35);
          });
        }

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
