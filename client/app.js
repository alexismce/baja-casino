const balanceDisplay = document.querySelector("#balance");
const appLoader = document.querySelector("#app-loader");
const appLoaderStatus = document.querySelector("#app-loader-status");
const appLoaderProgress = document.querySelector("#app-loader-progress");
const appLoaderRetry = document.querySelector("#app-loader-retry");
const resultDisplay = document.querySelector("#result");
const achievementToast = document.querySelector("#achievement-toast");
const spinButton = document.querySelector("#spin");
const spinLabel = document.querySelector("#spin-label");
const slotButtonPanel = document.querySelector("#slot-button-panel");
const slotCreditButton = document.querySelector("#slot-credit-button");
const slotCreditValue = document.querySelector("#slot-credit-value");
const slotSpinButton = document.querySelector("#slot-spin-button");
const slotMaxButton = document.querySelector("#slot-max-button");
const betInput = document.querySelector("#bet");
const betPresetButtons = [...document.querySelectorAll("[data-bet-preset]")];
const betPresets = document.querySelector(".bet-presets");
const connectionStatus = document.querySelector("#connection-status");
const connectionDot = document.querySelector("#connection-dot");
const slotsTab = document.querySelector("#slots-tab");
const slotOptions = document.querySelector("#slot-options");
const slotStyle = document.querySelector("#slot-style");
const slotWheel = document.querySelector("#slot-wheel");
const blackjackTab = document.querySelector("#blackjack-tab");
const baccaratTab = document.querySelector("#baccarat-tab");
const rouletteTab = document.querySelector("#roulette-tab");
const pokerTab = document.querySelector("#poker-tab");
const threecardTab = document.querySelector("#threecard-tab");
const crapsTab = document.querySelector("#craps-tab");
const diceTab = document.querySelector("#dice-tab");
const coinTab = document.querySelector("#coin-tab");
const rouletteNumber = document.querySelector("#roulette-number");
const rouletteNumberLabel = document.querySelector("#roulette-number-control");
const diceNumber = document.querySelector("#dice-number");
const diceNumberLabel = document.querySelector("#dice-number-control");
const coinChoice = document.querySelector("#coin-choice");
const coinChoiceLabel = document.querySelector("#coin-choice-control");
const baccaratChoice = document.querySelector("#baccarat-choice");
const threecardChoice = document.querySelector("#threecard-choice");
const crapsChoice = document.querySelector("#craps-choice");
const slotReelStops = document.querySelector("#slot-reel-stops");
const slotStopButtons = slotReelStops
  ? [...slotReelStops.querySelectorAll("[data-stop-col]")]
  : [];
const slotSlamAllButton = document.querySelector("#slot-slam-all");
const soundToggle = document.querySelector("#sound-toggle");
const bonusVoiceToggle = document.querySelector("#bonus-voice-toggle");
const bonusVoiceStatus = document.querySelector("#bonus-voice-status");
const soundVolume = document.querySelector("#sound-volume");
const soundVolumeValue = document.querySelector("#sound-volume-value");
const slotRulesNote = document.querySelector("#slot-rules-note");
const fortuneRulesNote = document.querySelector("#fortune-rules-note");
const mechanicalRulesNote = document.querySelector("#mechanical-rules-note");
const slots3dRulesNote = document.querySelector("#slots-3d-rules-note");
const slots3dStatus = document.querySelector("#slots-3d-status");
const betLabel = document.querySelector("#bet-label");
const betSummary = document.querySelector("#bet-summary");
const gameContainer = document.querySelector("#game-container");
const bonusDisplay = document.querySelector("#bonus-display");
const bonusTitle = document.querySelector("#bonus-title");
const bonusDetail = document.querySelector("#bonus-detail");
const pageCelebration = document.querySelector("#page-celebration");
const experienceOpen = document.querySelector("#experience-open");
const experiencePanel = document.querySelector("#experience-panel");
const loungeTheme = document.querySelector("#lounge-theme");
const effectsIntensity = document.querySelector("#effects-intensity");
const effectsValue = document.querySelector("#effects-value");
const musicEnabled = document.querySelector("#music-enabled");
const effectsEnabled = document.querySelector("#effects-enabled");
const hapticsEnabled = document.querySelector("#haptics-enabled");
const highContrast = document.querySelector("#high-contrast");
const tutorialOpen = document.querySelector("#tutorial-open");
const tutorialDialog = document.querySelector("#tutorial-dialog");
const tutorialClose = document.querySelector("#tutorial-close");
const tutorialStart = document.querySelector("#tutorial-start");
const gameFullscreenButton = document.querySelector("#game-fullscreen");
const gameMarquee = document.querySelector("#game-marquee");
const jackpotValue = document.querySelector("#jackpot-value");
const jackpotFill = document.querySelector("#jackpot-fill");
const statsRounds = document.querySelector("#stats-rounds");
const statsWins = document.querySelector("#stats-wins");
const statsBest = document.querySelector("#stats-best");
const statsRtp = document.querySelector("#stats-rtp");
const blackjackActions = document.querySelector("#blackjack-actions");
const blackjackActionButtons = [
  ...blackjackActions.querySelectorAll("[data-blackjack-action]"),
];
const pokerActions = document.querySelector("#poker-actions");
const pokerCardControls = document.querySelector("#poker-card-controls");
const pokerDrawButton = document.querySelector("#poker-draw");
const gameAccessibleStatus = document.querySelector("#game-accessible-status");
const activeGameHeading = document.querySelector("#active-game-heading");
const activeGameTagline = document.querySelector("#active-game-tagline");
const diceDeck = document.querySelector("#dice-deck");
const diceFaceGrid = document.querySelector("#dice-face-grid");
const diceSelectionBadge = document.querySelector("#dice-selection-badge");
const coinDeck = document.querySelector("#coin-deck");
const coinChoiceGrid = document.querySelector("#coin-choice-grid");
const coinSelectionBadge = document.querySelector("#coin-selection-badge");
const rouletteDeck = document.querySelector("#roulette-deck");
const rouletteBoard = document.querySelector("#roulette-board");
const rouletteSelectionBadge = document.querySelector("#roulette-selection-badge");
const rouletteOutsidePicks = document.querySelector("#roulette-outside-picks");
const baccaratDeck = document.querySelector("#baccarat-deck");
const baccaratSelectionBadge = document.querySelector("#baccarat-selection-badge");
const threecardDeck = document.querySelector("#threecard-deck");
const threecardSelectionBadge = document.querySelector("#threecard-selection-badge");
const crapsDeck = document.querySelector("#craps-deck");
const crapsSelectionBadge = document.querySelector("#craps-selection-badge");
const wagerConsole = document.querySelector("#wager-console");
const betDecButton = document.querySelector("#bet-dec");
const betIncButton = document.querySelector("#bet-inc");
const roomDrawerToggle = document.querySelector("#room-drawer-toggle");
const roomDrawerPanel = document.querySelector("#room-drawer-panel");
const tableGalleryView = document.querySelector("#table-gallery-view");
const tableStageView = document.querySelector("#table-stage-view");
const tableGalleryStatus = document.querySelector("#table-gallery-status");
const tableGalleryCards = [...document.querySelectorAll("[data-gallery-game]")];
const tableFilterTabs = [...document.querySelectorAll("[data-table-filter]")];
const backToGalleryBtn = document.querySelector("#back-to-gallery-btn");
const boardGalleryLink = document.querySelector("#board-gallery-link");
const rouletteQuickPicks = document.querySelector("#roulette-quick-picks");
const currencyModeToggle = document.querySelector("#currency-mode-toggle");
const roomNavBalance = document.querySelector("#room-nav-balance");
const guestRefillBtn = document.querySelector("#guest-refill-btn");
const musicTrackSelect = document.querySelector("#music-track");
const selectedRouletteNumbers = new Set([0]);
const selectedRouletteOutsides = new Set();
function getSelectedRoulettePicks() {
  const numbers = [...selectedRouletteNumbers].sort((a, b) => a - b);
  const outsides = [...selectedRouletteOutsides];
  return [...numbers, ...outsides];
}
const socket = window.io({
  autoConnect: false,
  transports: ["polling", "websocket"],
  tryAllTransports: true,
  withCredentials: true,
  timeout: 15000,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
});
let pendingRequestId;
let loungeScene;
let currentMode = "blackjack";
let blackjackActive = false;
let pokerActive = false;
const disabledLobbyGames = new Set();
let activeGalleryFilter = "all";
let storedSoundPreference = "on";
try {
  storedSoundPreference =
    window.localStorage.getItem("lucky-lounge-sound") ?? "on";
} catch (error) {
  console.warn("Could not read the saved game sound preference:", error);
}
let soundEnabled = storedSoundPreference !== "off";
let audioContext;
let masterGainNode;
let spatialPanner;
let soundVolumeLevel;
let ambientNodes;
let ambienceStopTimer;
let ambientMusicTimer;
let ambientMusicStep = 0;
let bonusMusicUntil = 0;
let achievementToastTimer;
let soundToggleSequence = 0;
let gameRoomConnected = false;
let appLoadingFinishing = false;

function updateAppLoader(status, progress) {
  if (!appLoader || appLoader.classList.contains("is-ready")) return;
  appLoaderStatus.textContent = status;
  appLoaderProgress.style.width = `${Math.max(0, Math.min(100, progress))}%`;
}

function maybeFinishAppLoading() {
  if (
    appLoadingFinishing ||
    !gameRoomConnected ||
    !loungeScene ||
    loungeScene.slot3dLoading
  )
    return;
  appLoadingFinishing = true;
  updateAppLoader("Your table is ready", 100);
  window.setTimeout(() => {
    appLoader.classList.add("is-ready");
    document.body.classList.add("app-ready");
    window.setTimeout(() => appLoader.remove(), 650);
  }, 260);
}

function failAppLoading(error) {
  appLoader.classList.add("is-error");
  appLoaderStatus.textContent =
    "The game room could not connect to the local server.";
  appLoaderProgress.style.width = "100%";
  appLoaderRetry.hidden = false;
  console.error("Could not initialize game session:", error);
}

appLoaderRetry.addEventListener("click", () => window.location.reload());
updateAppLoader("Starting Phaser 4 and the local artwork…", 18);
let legalBlackjackActions = [];
const GAME_MODES = [
  "slots",
  "mechanical-slots",
  "slots-3d",
  "blackjack",
  "baccarat",
  "roulette",
  "poker",
  "threecard",
  "craps",
  "dice",
  "coin",
];
const isSlotMode = (mode) =>
  ["slots", "mechanical-slots", "slots-3d"].includes(mode);
const isWideTableMode = () => true;
const requestedParams = new URLSearchParams(window.location.search);
const requestedMode = requestedParams.get("game");
let slotWheelEnabled =
  requestedMode === "fortune-slots" ||
  (isSlotMode(requestedMode) && requestedParams.get("wheel") === "1");
if (GAME_MODES.includes(requestedMode)) currentMode = requestedMode;
const wantsArtifactsAnchor = window.location.hash === "#artifacts-vault";
let roomView =
  GAME_MODES.includes(requestedMode) || wantsArtifactsAnchor
    ? "stage"
    : "gallery";
let lastSlotMode = isSlotMode(currentMode) ? currentMode : "slots";
const gameTabs = [
  slotsTab,
  blackjackTab,
  baccaratTab,
  rouletteTab,
  pokerTab,
  threecardTab,
  crapsTab,
  diceTab,
  coinTab,
].filter(Boolean);
const gameCard = document.querySelector(".game-card");

const ROULETTE_SEQUENCE = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24,
  16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];
const ROULETTE_RED = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);
const REDUCE_MOTION = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const LOW_POWER_RENDERING =
  REDUCE_MOTION ||
  navigator.connection?.saveData === true ||
  (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
  (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
const RENDER_SCALE = REDUCE_MOTION || navigator.connection?.saveData === true ? 1.5 : 2;
const RENDER_RESOLUTION = RENDER_SCALE;
const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
let displayedBalance;
let rouletteNoiseBuffer;
const SLOT_THEME = {
  label: "Neon Studio",
  backdrop: 0x080c1a,
  cabinet: 0x274159,
  display: 0x101a2d,
  trim: 0x6fdad4,
  glow: 0xa2fff1,
  symbol: 0xf1fffc,
  accent: 0xf178c9,
  reelTone: 210,
  reelWave: "triangle",
  spinFilter: [440, 1500],
  chords: [130.81, 196, 246.94],
  winNotes: [523.25, 659.25, 783.99, 1046.5],
  bonusNotes: [659.25, 880],
};
const getSoundtrack = window.LuckySoundtracks.bind(
  musicTrackSelect,
  () => {
    if (soundEnabled && audioContext?.state === "running" && ambientNodes)
      startLoungeMelody();
  },
);

const CURRENCY_ORDER = ["credits", "USD", "MXN"];
const CURRENCY_RATES = { credits: 1, USD: 0.25, MXN: 5 };
let currencyMode = window.LuckyLoungeShell?.getCurrency()
  ?? (CURRENCY_ORDER.includes(readStoredPreference("lucky-lounge-currency", "USD"))
    ? readStoredPreference("lucky-lounge-currency", "USD")
    : "USD");
let lastKnownBalance;
let studioLoopRunning = false;
let studioLoopVariant = "idle";
let studioBonusRevertTimer;
let activeVoiceSource = null;
let activeVoiceAudio = null;
const oggBufferCache = new Map();
const oggPendingLoads = new Map();
const SFX_POOLS = {
  chip: [
    "/client/assets/audio/sfx/chip-lay-1.ogg",
    "/client/assets/audio/sfx/chip-lay-2.ogg",
    "/client/assets/audio/sfx/chip-lay-3.ogg",
    "/client/assets/audio/sfx/chips-handle-1.ogg",
    "/client/assets/audio/sfx/chips-handle-2.ogg",
  ],
  win: [
    "/client/assets/audio/sfx/chips-collide-1.ogg",
    "/client/assets/audio/sfx/chips-collide-2.ogg",
    "/client/assets/audio/sfx/chips-stack-1.ogg",
  ],
  card: [
    "/client/assets/audio/sfx/card-place-1.ogg",
    "/client/assets/audio/sfx/card-place-2.ogg",
    "/client/assets/audio/sfx/card-place-3.ogg",
    "/client/assets/audio/sfx/card-place-4.ogg",
    "/client/assets/audio/sfx/card-slide-1.ogg",
    "/client/assets/audio/sfx/card-slide-2.ogg",
  ],
  deal: [
    "/client/assets/audio/sfx/card-fan-1.ogg",
    "/client/assets/audio/sfx/card-shuffle.ogg",
  ],
  diceRoll: [
    "/client/assets/audio/sfx/dice-shake-1.ogg",
    "/client/assets/audio/sfx/dice-shake-2.ogg",
    "/client/assets/audio/sfx/dice-throw-1.ogg",
  ],
  diceLand: [
    "/client/assets/audio/sfx/die-throw-1.ogg",
    "/client/assets/audio/sfx/die-throw-2.ogg",
  ],
};

function formatRoomCurrency(credits, mode = currencyMode) {
  if (mode === "credits") return `${credits.toLocaleString()} credits`;
  const rate = CURRENCY_RATES[mode] ?? 1;
  const amount = (Number(credits) || 0) * rate;
  const formatted = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? "-" : ""}$${formatted} ${mode}`;
}

function updateCurrencyButtonLabel() {
  if (!currencyModeToggle) return;
  const labels = {
    credits: "Display: Credits",
    USD: "Display: USD $",
    MXN: "Display: MXN $",
  };
  currencyModeToggle.textContent = labels[currencyMode] ?? "Display: Credits";
}

function loadOggBuffer(url) {
  if (
    !audioContext ||
    typeof audioContext.decodeAudioData !== "function" ||
    typeof fetch !== "function"
  ) {
    return Promise.resolve(null);
  }
  if (oggBufferCache.has(url)) return Promise.resolve(oggBufferCache.get(url));
  if (oggPendingLoads.has(url)) return oggPendingLoads.get(url);

  const job = (async () => {
    try {
      const response = await fetch(url, { credentials: "same-origin" });
      if (!response.ok) return null;
      const bytes = await response.arrayBuffer();
      const buffer = await audioContext.decodeAudioData(bytes);
      oggBufferCache.set(url, buffer);
      return buffer;
    } catch {
      return null;
    } finally {
      oggPendingLoads.delete(url);
    }
  })();
  oggPendingLoads.set(url, job);
  return job;
}

function playOggUrl(url, { gain = 0.42, rate = 1 } = {}) {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") return;
  const cached = oggBufferCache.get(url);
  if (!cached) {
    void loadOggBuffer(url);
    return;
  }
  try {
    const source = audioContext.createBufferSource();
    const gainNode = audioContext.createGain();
    source.buffer = cached;
    source.playbackRate.value = rate;
    gainNode.gain.setValueAtTime(
      Math.min(1, Math.max(0, gain)),
      audioContext.currentTime,
    );
    source.connect(gainNode);
    gainNode.connect(getMasterGainNode());
    source.addEventListener(
      "ended",
      () => {
        try {
          source.disconnect();
          gainNode.disconnect();
        } catch {}
      },
      { once: true },
    );
    source.start();
  } catch {}
}

function playSfxPool(poolName, options = {}) {
  const pool = SFX_POOLS[poolName];
  if (!pool?.length) return;
  const url = pool[Math.floor(Math.random() * pool.length)];
  playOggUrl(url, options);
}

function stopVoiceClip() {
  if (activeVoiceSource) {
    try {
      activeVoiceSource.stop();
      activeVoiceSource.disconnect();
    } catch {}
    activeVoiceSource = null;
  }
  if (activeVoiceAudio) {
    try {
      activeVoiceAudio.pause();
      activeVoiceAudio.currentTime = 0;
    } catch {}
    activeVoiceAudio = null;
  }
}

function playVoiceClip(clip, { volume = 1, onEnd } = {}) {
  if (!clip || !soundEnabled) return false;
  const url = `/client/assets/audio/voices/${clip}.ogg`;
  stopVoiceClip();

  const cached = oggBufferCache.get(url);
  if (cached && audioContext && audioContext.state === "running") {
    try {
      const source = audioContext.createBufferSource();
      const gainNode = audioContext.createGain();
      source.buffer = cached;
      gainNode.gain.setValueAtTime(
        Math.min(1, Math.max(0, volume)),
        audioContext.currentTime,
      );
      source.connect(gainNode);
      gainNode.connect(getMasterGainNode());
      source.addEventListener(
        "ended",
        () => {
          if (activeVoiceSource === source) activeVoiceSource = null;
          try {
            source.disconnect();
            gainNode.disconnect();
          } catch {}
          if (typeof onEnd === "function") onEnd();
        },
        { once: true },
      );
      activeVoiceSource = source;
      source.start();
      return true;
    } catch {}
  }

  void loadOggBuffer(url);
  if (typeof window.Audio === "function") {
    try {
      const audio = new window.Audio(url);
      audio.volume = Math.min(1, Math.max(0, volume * (soundVolumeLevel ?? 0.7)));
      audio.addEventListener(
        "ended",
        () => {
          if (activeVoiceAudio === audio) activeVoiceAudio = null;
          if (typeof onEnd === "function") onEnd();
        },
        { once: true },
      );
      activeVoiceAudio = audio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
      return true;
    } catch {}
  }
  return false;
}

function warmStudioAudioPool() {
  if (!audioContext || audioContext.state !== "running") return;
  [
    ...SFX_POOLS.chip,
    ...SFX_POOLS.card,
    ...SFX_POOLS.deal,
    ...SFX_POOLS.diceRoll,
    ...SFX_POOLS.diceLand,
    ...SFX_POOLS.win,
  ].forEach((url) => {
    void loadOggBuffer(url);
  });
}

function readStoredPreference(key, fallback) {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch (error) {
    console.warn(`Could not read the saved ${key} preference:`, error);
    return fallback;
  }
}

let effectsLevel = Math.min(
  1,
  Math.max(
    0,
    Number(readStoredPreference("lucky-lounge-effects", "100")) / 100,
  ),
);
effectsIntensity.value = String(Math.round(effectsLevel * 100));
effectsValue.value = `${effectsIntensity.value}%`;
const applyStoredCheck = (control, key, fallback) => {
  control.checked = readStoredPreference(key, fallback) === "on";
};
applyStoredCheck(musicEnabled, "lucky-lounge-music", "on");
applyStoredCheck(effectsEnabled, "lucky-lounge-effects-audio", "on");
applyStoredCheck(hapticsEnabled, "lucky-lounge-haptics", "off");
applyStoredCheck(highContrast, "lucky-lounge-contrast", "off");
const selectedTheme = readStoredPreference("lucky-lounge-theme", "neon");
if ([...loungeTheme.options].some((option) => option.value === selectedTheme))
  loungeTheme.value = selectedTheme;
document.body.dataset.theme = loungeTheme.value;
document.body.classList.toggle("high-contrast", highContrast.checked);
document.documentElement.style.setProperty(
  "--effect-scale",
  String(effectsLevel),
);

let sessionStats;
try {
  sessionStats = JSON.parse(
    window.sessionStorage.getItem("lucky-lounge-session-stats") ?? "{}",
  );
} catch (error) {
  sessionStats = {};
  console.warn("Could not read local session statistics:", error);
}
sessionStats = {
  rounds: Number(sessionStats.rounds) || 0,
  wins: Number(sessionStats.wins) || 0,
  best: Number(sessionStats.best) || 0,
  wagered: Number(sessionStats.wagered) || 0,
  paid: Number(sessionStats.paid) || 0,
  showcase: Number(sessionStats.showcase) || 0,
};

function renderSessionStats() {
  statsRounds.textContent = sessionStats.rounds.toLocaleString();
  statsWins.textContent = sessionStats.wins.toLocaleString();
  statsBest.textContent = sessionStats.best.toLocaleString();
  statsRtp.textContent =
    sessionStats.wagered > 0
      ? `${Math.round((sessionStats.paid / sessionStats.wagered) * 100)}%`
      : "—";
  const progress = Math.min(5000, sessionStats.showcase);
  jackpotValue.textContent = `${progress.toLocaleString()} / 5,000`;
  jackpotFill.style.width = `${progress / 50}%`;
}

function recordSessionOutcome(response) {
  sessionStats.rounds += 1;
  sessionStats.wins += Number(response.payout) > Number(response.bet) ? 1 : 0;
  sessionStats.best = Math.max(sessionStats.best, Number(response.payout) || 0);
  sessionStats.wagered += Number(response.bet) || 0;
  sessionStats.paid += Number(response.payout) || 0;
  sessionStats.showcase =
    (sessionStats.showcase + Math.max(0, Number(response.net) || 0)) % 5000;
  try {
    window.sessionStorage.setItem(
      "lucky-lounge-session-stats",
      JSON.stringify(sessionStats),
    );
  } catch (error) {
    console.warn("Could not save local session statistics:", error);
  }
  renderSessionStats();
}

function showAchievementToast(achievements = []) {
  window.clearTimeout(achievementToastTimer);
  if (!achievements.length) return;
  achievementToast.textContent = `Achievement${achievements.length === 1 ? "" : "s"} unlocked: ${achievements.join(", ")}`;
  achievementToast.hidden = false;
  achievementToast.classList.remove("achievement-toast-show");
  void achievementToast.offsetWidth;
  achievementToast.classList.add("achievement-toast-show");
  achievementToastTimer = window.setTimeout(() => {
    achievementToast.hidden = true;
    achievementToast.classList.remove("achievement-toast-show");
  }, 5200);
}

function haptic(pattern) {
  if (hapticsEnabled.checked && navigator.vibrate) navigator.vibrate(pattern);
}

renderSessionStats();

experienceOpen.addEventListener("click", () => {
  const open = experiencePanel.hidden;
  experiencePanel.hidden = !open;
  experienceOpen.setAttribute("aria-expanded", String(open));
  if (open) loungeTheme.focus();
});

loungeTheme.addEventListener("change", () => {
  document.body.dataset.theme = loungeTheme.value;
  try {
    window.localStorage.setItem("lucky-lounge-theme", loungeTheme.value);
  } catch (error) {
    console.warn("Could not save the lounge theme:", error);
  }
  void playCue("ui");
});

effectsIntensity.addEventListener("input", () => {
  effectsLevel = Number(effectsIntensity.value) / 100;
  effectsValue.value = `${effectsIntensity.value}%`;
  document.documentElement.style.setProperty(
    "--effect-scale",
    String(effectsLevel),
  );
  try {
    window.localStorage.setItem("lucky-lounge-effects", effectsIntensity.value);
  } catch (error) {
    console.warn("Could not save effect intensity:", error);
  }
});

[
  [musicEnabled, "lucky-lounge-music"],
  [effectsEnabled, "lucky-lounge-effects-audio"],
  [hapticsEnabled, "lucky-lounge-haptics"],
  [highContrast, "lucky-lounge-contrast"],
].forEach(([control, key]) => {
  control.addEventListener("change", () => {
    try {
      window.localStorage.setItem(key, control.checked ? "on" : "off");
    } catch (error) {
      console.warn(`Could not save the ${key} preference:`, error);
    }
    if (control === highContrast)
      document.body.classList.toggle("high-contrast", control.checked);
    if (control === musicEnabled) {
      if (audioContext?.state === "running" && ambientNodes) {
        rampAmbienceGain(
          ambientNodes.gainNode,
          musicEnabled.checked ? 0.008 : 0.0001,
          0.25,
        );
        ambientNodes.musicGainNode.gain.setTargetAtTime(
          musicEnabled.checked ? 0.14 : 0.0001,
          audioContext.currentTime,
          0.2,
        );
      }
      startLoungeMelody();
    }
    if (control === hapticsEnabled) haptic(20);
  });
});

if (typeof tutorialDialog.showModal === "function") {
  tutorialOpen.addEventListener("click", () => tutorialDialog.showModal());
  tutorialClose.addEventListener("click", () => tutorialDialog.close());
  tutorialStart.addEventListener("click", () => {
    tutorialDialog.close();
    slotSpinButton.focus();
  });
} else {
  tutorialOpen.hidden = true;
}

if (!document.fullscreenEnabled) {
  gameFullscreenButton.hidden = true;
} else {
  gameFullscreenButton.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await gameCard.requestFullscreen();
    } catch (error) {
      console.error("Could not change full-screen game mode:", error);
      resultDisplay.textContent =
        "Full-screen mode is not available in this browser.";
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const active = document.fullscreenElement === gameCard;
    gameFullscreenButton.textContent = active
      ? "Exit full screen"
      : "Full screen";
    gameFullscreenButton.setAttribute(
      "aria-label",
      active ? "Exit full-screen game mode" : "Enter full-screen game mode",
    );
    document.body.classList.toggle("game-fullscreen", active);
    window.setTimeout(() => loungeScene?.scale.refresh(), 50);
  });
}

function updateSlotPresentationForBet() {
  if (
    !isSlotMode(currentMode) ||
    pendingRequestId ||
    blackjackActive ||
    pokerActive ||
    !loungeScene
  )
    return;
  const presentation = window.LuckySlotPresentation.getSlotPresentationForBet(
    betInput.value,
  );
  if (presentation !== currentMode) setMode(presentation);
}

function updateBetAndPresentation() {
  updateBetPresets();
  updateSlotPresentationForBet();
}

const storedVolume = Number(readStoredPreference("lucky-lounge-volume", "70"));
soundVolumeLevel = Number.isFinite(storedVolume)
  ? Math.min(1, Math.max(0, storedVolume / 100))
  : 0.7;
soundVolume.value = String(Math.round(soundVolumeLevel * 100));
soundVolumeValue.value = `${soundVolume.value}%`;
const bonusAudio = window.LuckyBonusAudio.create({
  synth: window.speechSynthesis,
  Utterance: window.SpeechSynthesisUtterance,
  playCue: (cue) => void playCue(cue),
  isSoundEnabled: () => soundEnabled,
  getVolume: () => soundVolumeLevel,
  onVoiceStatus: (message) => {
    bonusVoiceStatus.textContent = message;
  },
  playVoiceClip,
  stopVoiceClip,
});
let bonusVoiceEnabled =
  readStoredPreference("lucky-lounge-bonus-voice", "off") === "on";
if (
  !AudioContextClass &&
  (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
) {
  bonusVoiceEnabled = false;
  bonusVoiceToggle.disabled = true;
  bonusVoiceToggle.textContent = "Arcade voice unavailable";
  bonusVoiceToggle.title = "This browser does not support studio voice audio.";
} else {
  bonusAudio.setVoiceEnabled(bonusVoiceEnabled);
  bonusVoiceToggle.textContent = `Arcade voice: ${bonusVoiceEnabled ? "on" : "off"}`;
  bonusVoiceToggle.setAttribute("aria-pressed", String(bonusVoiceEnabled));
}
bonusVoiceToggle.addEventListener("click", () => {
  bonusVoiceEnabled = !bonusVoiceEnabled;
  bonusAudio.setVoiceEnabled(bonusVoiceEnabled);
  bonusVoiceToggle.textContent = `Arcade voice: ${bonusVoiceEnabled ? "on" : "off"}`;
  bonusVoiceToggle.setAttribute("aria-pressed", String(bonusVoiceEnabled));
  try {
    window.localStorage.setItem(
      "lucky-lounge-bonus-voice",
      bonusVoiceEnabled ? "on" : "off",
    );
  } catch (error) {
    console.warn("Could not save the bonus voice preference:", error);
  }
});

const takeoverFx = window.LuckyTakeoverFX.create({
  getEffectScale: () => effectsLevel,
  isSoundEnabled: () => soundEnabled && effectsEnabled.checked,
  isReducedMotion: () => REDUCE_MOTION,
  getAudioGraph: () =>
    audioContext?.state === "running"
      ? { context: audioContext, destination: getMasterGainNode() }
      : null,
});

function syncGuestRefillVisibility() {
  if (!guestRefillBtn) return;
  const isGuest = !window.LuckyLoungeShell?.isAuthenticated?.();
  guestRefillBtn.hidden = !(
    isGuest &&
    typeof lastKnownBalance === "number" &&
    lastKnownBalance < 100
  );
}

function updateBalanceDisplay(balance) {
  const numeric = Number(balance);
  if (!Number.isFinite(numeric)) return;
  lastKnownBalance = numeric;
  window.LuckyLoungeShell?.setBalance(numeric);
  syncGuestRefillVisibility();
  const nextBalance =
    currencyMode === "credits"
      ? `${numeric.toLocaleString()} credits`
      : `${numeric.toLocaleString()} cr · ${formatRoomCurrency(numeric)}`;
  if (roomNavBalance) {
    roomNavBalance.textContent = window.LuckyLoungeShell
      ? window.LuckyLoungeShell.formatReadout(numeric)
      : nextBalance;
  }
  if (balanceDisplay.textContent === nextBalance) return;
  balanceDisplay.textContent = nextBalance;
  const isCreditIncrease =
    displayedBalance !== undefined && numeric > displayedBalance;
  displayedBalance = numeric;
  if (isCreditIncrease && !REDUCE_MOTION) {
    balanceDisplay.classList.remove("balance-update");
    void balanceDisplay.offsetWidth;
    balanceDisplay.classList.add("balance-update");
  }
}

guestRefillBtn?.addEventListener("click", async () => {
  if (pendingRequestId) return;
  guestRefillBtn.disabled = true;
  try {
    const res = await fetch("/api/guest/refill", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not reset demo credits.");
    updateBalanceDisplay(data.balance);
    resultDisplay.className = "result win";
    resultDisplay.textContent = "Demo credits reset to 1,000. Place your wager when ready!";
    void playCue("ui");
  } catch (error) {
    resultDisplay.className = "result loss";
    resultDisplay.textContent = error.message || "Could not reset demo credits.";
  } finally {
    guestRefillBtn.disabled = false;
  }
});

updateCurrencyButtonLabel();
currencyModeToggle?.addEventListener("click", () => {
  const index = CURRENCY_ORDER.indexOf(currencyMode);
  const nextMode = CURRENCY_ORDER[(index + 1) % CURRENCY_ORDER.length];
  if (window.LuckyLoungeShell) {
    window.LuckyLoungeShell.setCurrency(nextMode);
  } else {
    currencyMode = nextMode;
    updateCurrencyButtonLabel();
    try {
      window.localStorage.setItem("lucky-lounge-currency", currencyMode);
    } catch {}
    if (lastKnownBalance !== undefined) {
      updateBalanceDisplay(lastKnownBalance);
    }
    updateBetPresets();
  }
  void playCue("ui");
});

window.LuckyLoungeShell?.onChange(({ currency, balance, authChanged }) => {
  if (CURRENCY_ORDER.includes(currency)) {
    currencyMode = currency;
    updateCurrencyButtonLabel();
  }
  if (typeof balance === "number") {
    updateBalanceDisplay(balance);
  } else if (lastKnownBalance !== undefined) {
    updateBalanceDisplay(lastKnownBalance);
  } else {
    syncGuestRefillVisibility();
  }
  updateBetPresets();
  if (authChanged && socket.connected) {
    socket.disconnect();
    socket.connect();
  }
});

function updateBetPresets() {
  const isSlots = isSlotMode(currentMode);
  const maximumBet = isSlots ? 10 : 100;
  const presets = isSlots ? [1, 2, 5, 10] : [10, 25, 50, 100];
  betInput.max = String(maximumBet);
  if (Number(betInput.value) > maximumBet) betInput.value = String(maximumBet);
  betPresets.hidden = isSlots;
  const selectedBet = Number(betInput.value);
  slotCreditValue.textContent = `${selectedBet} / LINE`;
  slotCreditButton.disabled =
    Boolean(pendingRequestId) || betInput.disabled || selectedBet >= maximumBet;
  slotMaxButton.disabled =
    Boolean(pendingRequestId) ||
    betInput.disabled ||
    selectedBet === maximumBet;
  betLabel.querySelector("span").textContent = isSlots
    ? "(per line · 10 lines · max 100 total)"
    : currentMode === "roulette"
      ? "(per pick · 1–100 credits)"
      : "(1–100 credits)";
  const showRouletteSummary = currentMode === "roulette";
  betSummary.hidden = !isSlots && !showRouletteSummary;
  if (isSlots) {
    const lineBet = selectedBet;
    betSummary.textContent =
      Number.isSafeInteger(lineBet) && lineBet >= 1 && lineBet <= 10
        ? `Total demo wager: ${lineBet * 10} credits (10 paylines × ${lineBet}).`
        : "Enter a whole-number line bet from 1 to 10 credits.";
  } else if (showRouletteSummary) {
    const picks = getSelectedRoulettePicks();
    if (picks.length === 0) {
      betSummary.textContent =
        "Tap 1 or more roulette numbers or outside bets below to place chips.";
    } else if (
      Number.isSafeInteger(selectedBet) &&
      selectedBet >= 1 &&
      selectedBet <= 100
    ) {
      const totalWager = selectedBet * picks.length;
      const moneyNote =
        currencyMode !== "credits" ? ` (${formatRoomCurrency(totalWager)})` : "";
      betSummary.textContent = `Total roulette wager: ${totalWager.toLocaleString()} credits${moneyNote} (${picks.length} pick${picks.length === 1 ? "" : "s"} × ${selectedBet}).`;
    } else {
      betSummary.textContent =
        "Enter a whole-number chip value from 1 to 100 credits.";
    }
  }

  for (const [index, button] of betPresetButtons.entries()) {
    button.dataset.betPreset = String(presets[index]);
    button.textContent = String(presets[index]);
    const preset = Number(button.dataset.betPreset);
    button.setAttribute("aria-pressed", String(selectedBet === preset));
    button.disabled = Boolean(pendingRequestId) || betInput.disabled;
  }
}

function pulseSlotControl(button) {
  button.classList.remove("slot-tactile-pulse");
  void button.offsetWidth;
  button.classList.add("slot-tactile-pulse");
}

function getMasterGainNode() {
  if (!masterGainNode) {
    masterGainNode = audioContext.createGain();
    masterGainNode.gain.value = soundEnabled ? soundVolumeLevel : 0;
    spatialPanner =
      typeof audioContext.createStereoPanner === "function"
        ? audioContext.createStereoPanner()
        : undefined;
    if (spatialPanner) {
      masterGainNode.connect(spatialPanner);
      spatialPanner.connect(audioContext.destination);
    } else {
      masterGainNode.connect(audioContext.destination);
    }
  }
  return masterGainNode;
}

function setSpatialPan(value) {
  if (!spatialPanner) return;
  spatialPanner.pan.cancelScheduledValues(audioContext.currentTime);
  spatialPanner.pan.setTargetAtTime(
    Math.min(1, Math.max(-1, value)),
    audioContext.currentTime,
    0.02,
  );
}

function setSoundVolume(value) {
  const percentage = Math.min(100, Math.max(0, Number(value)));
  if (!Number.isFinite(percentage)) return;
  soundVolumeLevel = percentage / 100;
  if (soundVolumeLevel === 0) bonusAudio.stopVoice();
  if (activeVoiceAudio) {
    activeVoiceAudio.volume = Math.min(1, Math.max(0, soundVolumeLevel));
  }
  soundVolume.value = String(percentage);
  soundVolumeValue.value = `${percentage}%`;
  if (masterGainNode && audioContext) {
    masterGainNode.gain.setTargetAtTime(
      soundEnabled ? soundVolumeLevel : 0,
      audioContext.currentTime,
      0.025,
    );
  }
  try {
    window.localStorage.setItem("lucky-lounge-volume", String(percentage));
  } catch (error) {
    console.warn("Could not save the game sound volume preference:", error);
  }
}

betInput.addEventListener("input", updateBetAndPresentation);
soundVolume.addEventListener("input", () => setSoundVolume(soundVolume.value));
slotCreditButton.addEventListener("click", () => {
  if (pendingRequestId || betInput.disabled) return;
  pulseSlotControl(slotCreditButton);
  void playCue("ui");
  betInput.value = String(Math.min(10, Number(betInput.value) + 1));
  updateBetAndPresentation();
  gameAccessibleStatus.textContent = `Line bet increased to ${betInput.value} virtual credit${betInput.value === "1" ? "" : "s"} per line; total spin cost ${Number(betInput.value) * 10} credits.`;
});
slotMaxButton.addEventListener("click", () => {
  if (pendingRequestId || betInput.disabled) return;
  pulseSlotControl(slotMaxButton);
  void playCue("ui");
  betInput.value = "10";
  updateBetAndPresentation();
  gameAccessibleStatus.textContent =
    "Maximum slot bet selected: 10 virtual credits per line, 100 credits total across 10 paylines.";
});
slotSpinButton.addEventListener("click", () =>
  pulseSlotControl(slotSpinButton),
);
betPresetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (pendingRequestId || betInput.disabled) return;
    void playCue("ui");
    betInput.value = button.dataset.betPreset;
    updateBetAndPresentation();
    betInput.focus();
  });
});
betInput.addEventListener("change", () => void playCue("ui"));

rouletteNumber.replaceChildren(
  ...Array.from({ length: 37 }, (_, number) => {
    const option = document.createElement("option");
    option.value = String(number);
    option.textContent = String(number);
    return option;
  }),
);
diceNumber.replaceChildren(
  ...Array.from({ length: 6 }, (_, index) => {
    const face = index + 1;
    const option = document.createElement("option");
    option.value = String(face);
    option.textContent = String(face);
    return option;
  }),
);

function createDieSvgMarkup(face) {
  const pipMap = {
    1: [[20, 20]],
    2: [[11, 11], [29, 29]],
    3: [[11, 11], [20, 20], [29, 29]],
    4: [[11, 11], [29, 11], [11, 29], [29, 29]],
    5: [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]],
    6: [[11, 10], [29, 10], [11, 20], [29, 20], [11, 30], [29, 30]],
  };
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 40 40");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("die-face-svg");
  for (const [cx, cy] of pipMap[face] ?? pipMap[1]) {
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", String(cx));
    dot.setAttribute("cy", String(cy));
    dot.setAttribute("r", "3.6");
    svg.appendChild(dot);
  }
  return svg;
}

function buildThematicDecks() {
  if (diceFaceGrid) {
    diceFaceGrid.replaceChildren(
      ...Array.from({ length: 6 }, (_, index) => {
        const face = index + 1;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dice-face-btn";
        btn.dataset.dicePick = String(face);
        btn.setAttribute("aria-pressed", face === 1 ? "true" : "false");
        btn.setAttribute("aria-label", `Pick die face ${face}`);
        const num = document.createElement("span");
        num.className = "dice-face-num";
        num.textContent = String(face);
        btn.append(createDieSvgMarkup(face), num);
        btn.addEventListener("click", () => {
          if (pendingRequestId) return;
          diceNumber.value = String(face);
          syncThematicSelections();
          loungeScene?.refreshSelectionPreview?.();
          void playCue("ui");
        });
        return btn;
      }),
    );
  }

  if (coinChoiceGrid) {
    coinChoiceGrid.querySelectorAll("[data-coin-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (pendingRequestId) return;
        coinChoice.value = btn.dataset.coinPick;
        syncThematicSelections();
        loungeScene?.refreshSelectionPreview?.();
        void playCue("ui");
      });
    });
  }

  if (rouletteBoard) {
    const toggleRouletteNumber = (num) => {
      if (pendingRequestId) return;
      if (selectedRouletteNumbers.has(num)) {
        selectedRouletteNumbers.delete(num);
      } else {
        selectedRouletteNumbers.add(num);
      }
      if (selectedRouletteNumbers.size > 0) {
        rouletteNumber.value = String([...selectedRouletteNumbers].at(-1));
      }
      syncThematicSelections();
      updateBetPresets();
      updateConnection(socket.connected);
      loungeScene?.refreshSelectionPreview?.();
      void playCue("ui");
    };

    const zeroBtn = document.createElement("button");
    zeroBtn.type = "button";
    zeroBtn.className = "roulette-pocket-btn pocket-green pocket-zero";
    zeroBtn.dataset.roulettePick = "0";
    zeroBtn.textContent = "0";
    zeroBtn.setAttribute("aria-label", "Toggle pocket 0 green");
    zeroBtn.addEventListener("click", () => toggleRouletteNumber(0));

    const gridWrap = document.createElement("div");
    gridWrap.className = "roulette-felt-numbers";
    for (let num = 1; num <= 36; num += 1) {
      const btn = document.createElement("button");
      btn.type = "button";
      const isRed = ROULETTE_RED.has(num);
      btn.className = `roulette-pocket-btn ${isRed ? "pocket-red" : "pocket-black"}`;
      btn.dataset.roulettePick = String(num);
      btn.textContent = String(num);
      btn.setAttribute("aria-label", `Toggle pocket ${num} ${isRed ? "red" : "black"}`);
      btn.addEventListener("click", () => toggleRouletteNumber(num));
      gridWrap.appendChild(btn);
    }
    rouletteBoard.replaceChildren(zeroBtn, gridWrap);
  }

  if (rouletteQuickPicks) {
    const allPockets = Array.from({ length: 37 }, (_, i) => i);
    const redPockets = [...ROULETTE_RED];
    const blackPockets = Array.from({ length: 36 }, (_, i) => i + 1).filter(
      (n) => !ROULETTE_RED.has(n),
    );
    const pickUnselected = (pool) => {
      const available = pool.filter((n) => !selectedRouletteNumbers.has(n));
      const candidates = available.length > 0 ? available : pool;
      return candidates[Math.floor(Math.random() * candidates.length)];
    };
    rouletteQuickPicks
      .querySelectorAll("[data-roulette-quick]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          if (pendingRequestId) return;
          const kind = btn.dataset.rouletteQuick;
          if (kind === "clear") {
            selectedRouletteNumbers.clear();
            selectedRouletteOutsides.clear();
          } else {
            let picked = 0;
            if (kind === "zero") {
              picked = 0;
            } else if (kind === "red") {
              picked = pickUnselected(redPockets);
            } else if (kind === "black") {
              picked = pickUnselected(blackPockets);
            } else {
              picked = pickUnselected(allPockets);
            }
            selectedRouletteNumbers.add(picked);
            rouletteNumber.value = String(picked);
          }
          syncThematicSelections();
          updateBetPresets();
          updateConnection(socket.connected);
          loungeScene?.refreshSelectionPreview?.();
          void playCue("ui");
        });
      });
  }

  if (rouletteOutsidePicks) {
    rouletteOutsidePicks
      .querySelectorAll("[data-roulette-outside]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          if (pendingRequestId) return;
          const next = btn.dataset.rouletteOutside;
          if (selectedRouletteOutsides.has(next)) {
            selectedRouletteOutsides.delete(next);
          } else {
            selectedRouletteOutsides.add(next);
          }
          syncThematicSelections();
          updateBetPresets();
          updateConnection(socket.connected);
          loungeScene?.refreshSelectionPreview?.();
          void playCue("ui");
        });
      });
  }

  if (baccaratDeck && baccaratChoice) {
    baccaratDeck.querySelectorAll("[data-baccarat-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (pendingRequestId) return;
        baccaratChoice.value = btn.dataset.baccaratPick;
        syncThematicSelections();
        loungeScene?.refreshSelectionPreview?.();
        void playCue("ui");
      });
    });
  }

  if (threecardDeck && threecardChoice) {
    threecardDeck.querySelectorAll("[data-threecard-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (pendingRequestId) return;
        threecardChoice.value = btn.dataset.threecardPick;
        syncThematicSelections();
        loungeScene?.refreshSelectionPreview?.();
        void playCue("ui");
      });
    });
  }

  if (crapsDeck && crapsChoice) {
    crapsDeck.querySelectorAll("[data-craps-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (pendingRequestId) return;
        crapsChoice.value = btn.dataset.crapsPick;
        syncThematicSelections();
        loungeScene?.refreshSelectionPreview?.();
        void playCue("ui");
      });
    });
  }

  betDecButton?.addEventListener("click", () => {
    if (pendingRequestId || betInput.disabled) return;
    const min = Number(betInput.min) || 1;
    const current = Number(betInput.value) || min;
    const step = current > 25 ? 5 : current > 10 ? 5 : 1;
    betInput.value = String(Math.max(min, current - step));
    updateBetAndPresentation();
    void playCue("ui");
  });

  betIncButton?.addEventListener("click", () => {
    if (pendingRequestId || betInput.disabled) return;
    const max = Number(betInput.max) || 100;
    const current = Number(betInput.value) || 1;
    const step = current >= 10 ? 5 : 1;
    betInput.value = String(Math.min(max, current + step));
    updateBetAndPresentation();
    void playCue("ui");
  });

  roomDrawerToggle?.addEventListener("click", () => {
    if (!roomDrawerPanel) return;
    const open = roomDrawerPanel.hidden;
    roomDrawerPanel.hidden = !open;
    roomDrawerToggle.setAttribute("aria-expanded", String(open));
    roomDrawerToggle.textContent = open ? "Hide Info" : "Stats & Tools";
    void playCue("ui");
  });
}

const ROULETTE_OUTSIDE_LABELS = {
  red: "Red · 1:1",
  black: "Black · 1:1",
  even: "Even · 1:1",
  odd: "Odd · 1:1",
  low: "1–18 Low · 1:1",
  high: "19–36 High · 1:1",
  dozen1: "1st Dozen (1–12) · 2:1",
  dozen2: "2nd Dozen (13–24) · 2:1",
  dozen3: "3rd Dozen (25–36) · 2:1",
};

function syncThematicSelections() {
  const face = Number(diceNumber?.value || 1);
  if (diceFaceGrid) {
    diceFaceGrid.querySelectorAll("[data-dice-pick]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Number(btn.dataset.dicePick) === face));
    });
  }
  if (diceSelectionBadge) {
    diceSelectionBadge.textContent = `Face ${face} · 5× Return`;
  }

  const call = coinChoice?.value || "heads";
  if (coinChoiceGrid) {
    coinChoiceGrid.querySelectorAll("[data-coin-pick]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.coinPick === call));
    });
  }
  if (coinSelectionBadge) {
    coinSelectionBadge.textContent = `${call === "heads" ? "Heads · Crest" : "Tails · Shield"} · 2× Return`;
  }

  const baccaratPick = baccaratChoice?.value || "player";
  if (baccaratDeck) {
    baccaratDeck.querySelectorAll("[data-baccarat-pick]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.baccaratPick === baccaratPick));
    });
  }
  if (baccaratSelectionBadge) {
    baccaratSelectionBadge.textContent = {
      player: "Player · 1:1 Payout",
      banker: "Banker · 0.95:1 Payout",
      tie: "Tie · 8:1 Payout",
    }[baccaratPick] ?? "Player · 1:1";
  }

  const threecardPick = threecardChoice?.value || "ante";
  if (threecardDeck) {
    threecardDeck.querySelectorAll("[data-threecard-pick]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.threecardPick === threecardPick));
    });
  }
  if (threecardSelectionBadge) {
    threecardSelectionBadge.textContent =
      threecardPick === "pairplus"
        ? "Pair Plus · Up to 40:1"
        : "Ante + Bonus · Beat Dealer";
  }

  const crapsPick = crapsChoice?.value || "pass";
  if (crapsDeck) {
    crapsDeck.querySelectorAll("[data-craps-pick]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.crapsPick === crapsPick));
    });
  }
  if (crapsSelectionBadge) {
    crapsSelectionBadge.textContent = {
      pass: "Pass Line · Come-Out & Point",
      field: "Field · 2–4, 9–12",
      any7: "Any Seven · Pays 4:1",
      yo11: "Yo-Eleven · Pays 15:1",
      snakeeyes: "Snake Eyes · Pays 30:1",
    }[crapsPick] ?? "Pass Line";
  }

  if (rouletteBoard) {
    rouletteBoard.querySelectorAll("[data-roulette-pick]").forEach((btn) => {
      const pick = Number(btn.dataset.roulettePick);
      btn.setAttribute("aria-pressed", String(selectedRouletteNumbers.has(pick)));
    });
  }
  if (rouletteOutsidePicks) {
    rouletteOutsidePicks
      .querySelectorAll("[data-roulette-outside]")
      .forEach((btn) => {
        btn.setAttribute(
          "aria-pressed",
          String(selectedRouletteOutsides.has(btn.dataset.rouletteOutside)),
        );
      });
  }
  if (rouletteSelectionBadge) {
    const picks = getSelectedRoulettePicks();
    if (picks.length === 0) {
      rouletteSelectionBadge.textContent = "0 Picks · Tap pockets or outside bets";
    } else if (picks.length === 1) {
      const single = picks[0];
      if (typeof single === "number") {
        const colorName = single === 0 ? "Emerald" : ROULETTE_RED.has(single) ? "Red" : "Black";
        rouletteSelectionBadge.textContent = `1 Pick · #${single} · ${colorName} · 35:1`;
      } else {
        rouletteSelectionBadge.textContent = `1 Pick · ${ROULETTE_OUTSIDE_LABELS[single] ?? single}`;
      }
    } else {
      const formatted = picks.slice(0, 4).map((p) => (typeof p === "number" ? `#${p}` : p.toUpperCase()));
      const extra = picks.length > 4 ? ` +${picks.length - 4}` : "";
      rouletteSelectionBadge.textContent = `${picks.length} Picks · ${formatted.join(", ")}${extra}`;
    }
  }
}

function syncSlotStopControls({ visible = isSlotMode(currentMode), spinning = false, stoppedSet = new Set() } = {}) {
  if (!slotReelStops) return;
  slotReelStops.hidden = !visible;
  slotReelStops.classList.toggle("is-spinning", Boolean(visible && spinning));
  slotStopButtons.forEach((btn) => {
    const col = Number(btn.dataset.stopCol);
    const stopped = stoppedSet.has(col);
    btn.disabled = !visible || !spinning || stopped;
    btn.classList.toggle("is-locked", Boolean(spinning && stopped));
    btn.textContent = stopped && spinning ? `Locked ${col + 1}` : `Stop ${col + 1}`;
  });
  if (slotSlamAllButton) {
    slotSlamAllButton.disabled = !visible || !spinning || stoppedSet.size >= 5;
  }
}

buildThematicDecks();

slotStopButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const col = Number(btn.dataset.stopCol);
    if (Number.isInteger(col)) loungeScene?.manualStopColumn?.(col);
  });
});

slotSlamAllButton?.addEventListener("click", () => {
  loungeScene?.slamAllColumns?.();
});

async function playCue(cue, options = {}) {
  if (!soundEnabled || !effectsEnabled.checked || !AudioContextClass) return;

  try {
    audioContext ??= new AudioContextClass();
    if (audioContext.state === "suspended") await audioContext.resume();
    if (!soundEnabled || audioContext.state !== "running") return;
    warmStudioAudioPool();
    setSpatialPan(
      cue === "bonus"
        ? 0
        : cue === "reel-tick"
          ? -0.25 + Math.random() * 0.5
          : Math.sin(performance.now() / 1000) * 0.2,
    );
    if (cue === "ui") playSfxPool("chip", { gain: 0.28, rate: 1.04 });
    else if (cue === "win") playSfxPool("win", { gain: 0.48 });
    else if (cue === "bonus") playSfxPool("win", { gain: 0.56, rate: 1.08 });
    else if (cue === "deal") playSfxPool("deal", { gain: 0.42 });
    else if (cue === "card" || cue === "card-reveal")
      playSfxPool("card", { gain: 0.42 });
    else if (cue === "dice-roll") playSfxPool("diceRoll", { gain: 0.46 });
    else if (cue === "dice-land") playSfxPool("diceLand", { gain: 0.48 });
    if (cue === "bonus") {
      const now = audioContext.currentTime;
      const tones = [
        {
          frequency: 125,
          end: 38,
          time: 0,
          duration: 0.42,
          level: 0.24,
          wave: "sine",
        },
        {
          frequency: 392,
          end: 784,
          time: 0.02,
          duration: 0.34,
          level: 0.055,
          wave: "sawtooth",
        },
        ...[783.99, 987.77, 1174.66, 1567.98, 2093].map((frequency, index) => ({
          frequency,
          end: frequency * 1.25,
          time: 0.18 + index * 0.085,
          duration: 0.17,
          level: 0.095,
          wave: "triangle",
        })),
        ...[0.7, 0.88, 1.06].map((time, index) => ({
          frequency: 1567.98,
          end: 2400,
          time,
          duration: 0.15,
          level: 0.05 / (index + 1),
          wave: "sine",
        })),
      ];
      for (const tone of tones) {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const start = now + tone.time;
        oscillator.type = tone.wave;
        oscillator.frequency.setValueAtTime(tone.frequency, start);
        oscillator.frequency.exponentialRampToValueAtTime(
          tone.end,
          start + tone.duration,
        );
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(tone.level, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration);
        oscillator.connect(gain);
        gain.connect(getMasterGainNode());
        oscillator.start(start);
        oscillator.stop(start + tone.duration + 0.01);
      }
      return;
    }
    if (cue === "deal" || cue === "dice-roll") {
      const count =
        cue === "deal" ? Math.min(5, Math.max(1, options.count ?? 1)) : 7;
      const now = audioContext.currentTime;
      const sampleCount = Math.ceil(audioContext.sampleRate * 0.045);
      const buffer = audioContext.createBuffer(
        1,
        sampleCount,
        audioContext.sampleRate,
      );
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < sampleCount; index += 1) {
        samples[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount);
      }
      for (let index = 0; index < count; index += 1) {
        const time =
          now +
          (cue === "deal" ? index * 0.07 : index * (0.055 + index * 0.009));
        const source = audioContext.createBufferSource();
        const filter = audioContext.createBiquadFilter();
        const gain = audioContext.createGain();
        source.buffer = buffer;
        filter.type = cue === "deal" ? "lowpass" : "bandpass";
        filter.frequency.setValueAtTime(
          cue === "deal" ? 1700 : 1200 + index * 120,
          time,
        );
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.exponentialRampToValueAtTime(
          cue === "deal" ? 0.07 : 0.045,
          time + 0.003,
        );
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(getMasterGainNode());
        source.start(time);
        source.stop(time + 0.05);
      }
      return;
    }
    if (cue === "coin-spin") {
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(420, now);
      oscillator.frequency.exponentialRampToValueAtTime(1050, now + 0.18);
      oscillator.frequency.exponentialRampToValueAtTime(620, now + 0.42);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      oscillator.connect(gain);
      gain.connect(getMasterGainNode());
      oscillator.start(now);
      oscillator.stop(now + 0.46);
      return;
    }
    if (cue === "coin-flip") {
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(1150 * (options.pitch ?? 1), now);
      oscillator.frequency.exponentialRampToValueAtTime(720, now + 0.075);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      oscillator.connect(gain);
      gain.connect(getMasterGainNode());
      oscillator.start(now);
      oscillator.stop(now + 0.1);
      return;
    }
    if (cue === "dice-land") {
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(190, now);
      oscillator.frequency.exponentialRampToValueAtTime(82, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      oscillator.connect(gain);
      gain.connect(getMasterGainNode());
      oscillator.start(now);
      oscillator.stop(now + 0.13);
      return;
    }
    if (cue === "reel-tick") {
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(930 * (options.pitch ?? 1), now);
      oscillator.frequency.exponentialRampToValueAtTime(210, now + 0.065);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      oscillator.connect(gain);
      gain.connect(getMasterGainNode());
      oscillator.start(now);
      oscillator.stop(now + 0.08);
      return;
    }
    if (cue === "clack") {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      const reelSound = SLOT_THEME;
      oscillator.type = isSlotMode(currentMode)
        ? reelSound.reelWave
        : "triangle";
      oscillator.frequency.setValueAtTime(
        (isSlotMode(currentMode) ? reelSound.reelTone : 135) * options.pitch,
        now,
      );
      oscillator.frequency.exponentialRampToValueAtTime(
        isSlotMode(currentMode) ? reelSound.reelTone * 0.28 : 38,
        now + 0.045,
      );
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      oscillator.connect(gain);
      gain.connect(getMasterGainNode());
      oscillator.start(now);
      oscillator.stop(now + 0.06);
      return;
    }
    if (cue === "spin") {
      const now = audioContext.currentTime;
      const sampleCount = Math.ceil(audioContext.sampleRate * 0.18);
      const buffer = audioContext.createBuffer(
        1,
        sampleCount,
        audioContext.sampleRate,
      );
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < sampleCount; index += 1) {
        samples[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount);
      }
      const source = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      const spinFilter = isSlotMode(currentMode)
        ? SLOT_THEME.spinFilter
        : [420, 1500];
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(spinFilter[0], now);
      filter.frequency.exponentialRampToValueAtTime(spinFilter[1], now + 0.1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(getMasterGainNode());
      source.start(now);
      source.stop(now + 0.19);
      return;
    }
    if (cue === "card") {
      const now = audioContext.currentTime;
      const sampleCount = Math.ceil(audioContext.sampleRate * 0.035);
      const buffer = audioContext.createBuffer(
        1,
        sampleCount,
        audioContext.sampleRate,
      );
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < sampleCount; index += 1) {
        samples[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount);
      }
      const source = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1900, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.05, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(getMasterGainNode());
      source.start(now);
      source.stop(now + 0.09);
      return;
    }
    const soundTheme = SLOT_THEME;
    const cueNotes = {
      ui: {
        notes: [740],
        step: 0.035,
        wave: "sine",
        level: 0.035,
        length: 0.075,
      },
      win: {
        notes: soundTheme.winNotes,
        step: 0.105,
        wave: "sine",
        level: 0.075,
        length: 0.24,
      },
      lose: {
        notes: [293.66, 220],
        step: 0.15,
        wave: "triangle",
        level: 0.035,
        length: 0.2,
      },
      push: {
        notes: [392, 440],
        step: 0.08,
        wave: "sine",
        level: 0.035,
        length: 0.13,
      },
      "card-reveal": {
        notes: soundTheme.bonusNotes,
        step: 0.045,
        wave: "sine",
        level: 0.045,
        length: 0.12,
      },
      "coin-land": {
        notes: [880, 1174.66],
        step: 0.055,
        wave: "sine",
        level: 0.06,
        length: 0.16,
      },
    };
    const { notes, step, wave, level, length } = cueNotes[cue] ?? {
      notes: [330, 440, 550],
      step: 0.09,
      wave: "triangle",
      level: 0.06,
      length: 0.15,
    };
    const start = audioContext.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const time = start + index * step;
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(level, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
      oscillator.connect(gain);
      gain.connect(getMasterGainNode());
      oscillator.start(time);
      oscillator.stop(time + length + 0.01);
    });
  } catch (error) {
    console.error("Could not play the optional sound effect:", error);
  }
}

function playRouletteTick(speed = 1) {
  if (
    !soundEnabled ||
    !audioContext ||
    audioContext.state !== "running" ||
    !AudioContextClass
  )
    return;
  try {
    if (!rouletteNoiseBuffer) {
      const sampleCount = Math.ceil(audioContext.sampleRate * 0.025);
      rouletteNoiseBuffer = audioContext.createBuffer(
        1,
        sampleCount,
        audioContext.sampleRate,
      );
      const samples = rouletteNoiseBuffer.getChannelData(0);
      for (let index = 0; index < sampleCount; index += 1) {
        samples[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount);
      }
    }

    const now = audioContext.currentTime;
    const click = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    click.buffer = rouletteNoiseBuffer;
    filter.type = "bandpass";
    const intensity = Math.min(1.7, Math.max(0.25, speed));
    filter.frequency.setValueAtTime(1500 + intensity * 400, now);
    filter.Q.setValueAtTime(0.8, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.03 * intensity, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    click.connect(filter);
    filter.connect(gain);
    gain.connect(getMasterGainNode());
    click.start(now);
    click.stop(now + 0.03);
    const body = audioContext.createOscillator();
    const bodyGain = audioContext.createGain();
    body.type = "triangle";
    body.frequency.setValueAtTime(780 * intensity, now);
    body.frequency.exponentialRampToValueAtTime(115, now + 0.045);
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.018 * intensity, now + 0.002);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    body.connect(bodyGain);
    bodyGain.connect(getMasterGainNode());
    body.start(now);
    body.stop(now + 0.055);
  } catch (error) {
    console.error("Could not play the roulette wheel tick:", error);
  }
}

function rampAmbienceGain(gainNode, value, duration) {
  const now = audioContext.currentTime;
  if (typeof gainNode.gain.cancelAndHoldAtTime === "function") {
    gainNode.gain.cancelAndHoldAtTime(now);
  } else {
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(gainNode.gain.value, now);
  }
  gainNode.gain.linearRampToValueAtTime(value, now + duration);
}

function showBonusMessage(title, detail) {
  bonusTitle.textContent = title;
  bonusDetail.textContent = detail;
  bonusDisplay.hidden = false;
  bonusDisplay.classList.remove("bonus-reveal");
  void bonusDisplay.offsetWidth;
  bonusDisplay.classList.add("bonus-reveal");
  bonusMusicUntil = performance.now() + 6500;
  if (
    soundEnabled &&
    musicEnabled.checked &&
    audioContext?.state === "running" &&
    ambientNodes &&
    studioLoopVariant !== "bonus"
  ) {
    startLoungeMelody("bonus");
    window.clearTimeout(studioBonusRevertTimer);
    studioBonusRevertTimer = window.setTimeout(() => {
      if (soundEnabled && musicEnabled.checked && ambientNodes) {
        startLoungeMelody("idle");
      }
    }, 6500);
  }
  triggerPageCelebration(true);
  takeoverFx.triggerTakeover({
    preset: "bonus",
    intensity: 1.15,
    durationMs: 6500,
  });
  haptic([35, 45, 80]);
  document.querySelector("#bonus-vault")?.classList.remove("revealed");
  void bonusDisplay.offsetWidth;
  document.querySelector("#bonus-vault")?.classList.add("revealed");
}

function triggerPageCelebration(isBonus = false) {
  if (REDUCE_MOTION || effectsLevel <= 0 || !pageCelebration) return;
  pageCelebration.replaceChildren();
  const count = Math.max(4, Math.round((isBonus ? 42 : 28) * effectsLevel));
  for (let index = 0; index < count; index += 1) {
    const particle = document.createElement("span");
    particle.className = `page-particle ${index % 5 === 0 ? "coin" : index % 3 === 0 ? "star" : "spark"}`;
    particle.style.setProperty("--particle-x", `${10 + Math.random() * 80}vw`);
    particle.style.setProperty(
      "--particle-drift",
      `${-120 + Math.random() * 240}px`,
    );
    particle.style.setProperty("--particle-delay", `${Math.random() * 0.35}s`);
    particle.style.setProperty(
      "--particle-size",
      `${5 + Math.random() * 10}px`,
    );
    pageCelebration.appendChild(particle);
  }
  document.body.classList.remove("celebrating", "bonus-celebrating");
  void document.body.offsetWidth;
  document.body.classList.add(
    "celebrating",
    ...(isBonus ? ["bonus-celebrating"] : []),
  );
  window.setTimeout(
    () => document.body.classList.remove("celebrating", "bonus-celebrating"),
    isBonus ? 1800 : 1200,
  );
}

function presentBonus(result) {
  const puzzle = result.bonusPayout > 0;
  const wheel = result.fortuneWheel?.triggered === true;
  if (!puzzle && !wheel) return;
  showBonusMessage(
    puzzle && wheel
      ? "PATTERN + WHEEL BONUS"
      : puzzle
        ? "PATTERN BONUS"
        : "FORTUNE WHEEL BONUS",
    puzzle
      ? `Pattern award: ${result.bonusPayout.toLocaleString()} demo credits.${wheel ? " Wheel award follows." : ""}`
      : "Wheel award is being revealed.",
  );
  if (!(REDUCE_MOTION && wheel)) bonusAudio.announce(result);
}

function presentFortuneAward(wheel) {
  showBonusMessage(
    wheel.multiplier === 2 ? "DOUBLE BONUS" : "WHEEL BONUS",
    `${wheel.multiplier}× line bet · ${wheel.payout.toLocaleString()} demo credits`,
  );
  bonusAudio.announceAward(wheel);
}

function playAmbientMelodyNote() {
  if (
    studioLoopRunning ||
    !soundEnabled ||
    !musicEnabled.checked ||
    !audioContext ||
    !ambientNodes ||
    audioContext.state !== "running"
  )
    return;
  const track = getSoundtrack();
  try {
    const state =
      performance.now() < bonusMusicUntil
        ? "bonus"
        : pendingRequestId || blackjackActive || pokerActive
          ? "active"
          : "idle";
    window.LuckySoundtracks.playStep(
      audioContext,
      ambientNodes.musicGainNode,
      track,
      ambientMusicStep,
      currentMode,
      state,
    );
    ambientMusicStep = (ambientMusicStep + 1) % (track.notes.length * 4);
  } catch (error) {
    console.error("Could not play the lounge melody:", error);
  }
}

function startLoungeMelody(variant = performance.now() < bonusMusicUntil ? "bonus" : "idle") {
  window.clearInterval(ambientMusicTimer);
  ambientMusicTimer = undefined;
  studioLoopVariant = variant === "bonus" ? "bonus" : "idle";
  if (!soundEnabled || !musicEnabled.checked || !audioContext || !ambientNodes) {
    studioLoopRunning = false;
    window.LuckySoundtracks.stopTrackLoop?.();
    return;
  }

  const requestedVariant = studioLoopVariant;
  const trackName = musicTrackSelect?.value || "lounge";
  if (typeof window.LuckySoundtracks.playTrackLoop === "function") {
    void window.LuckySoundtracks.playTrackLoop(
      audioContext,
      ambientNodes.musicGainNode,
      trackName,
      requestedVariant,
      0.85,
    ).then((started) => {
      if (
        !soundEnabled ||
        !musicEnabled.checked ||
        !ambientNodes ||
        studioLoopVariant !== requestedVariant ||
        (musicTrackSelect?.value || "lounge") !== trackName
      ) {
        if (started) window.LuckySoundtracks.stopTrackLoop?.();
        studioLoopRunning = false;
        return;
      }
      studioLoopRunning = Boolean(started);
      if (!started) {
        ambientMusicStep = 0;
        playAmbientMelodyNote();
        ambientMusicTimer = window.setInterval(
          playAmbientMelodyNote,
          getSoundtrack().interval,
        );
      }
    });
    return;
  }

  studioLoopRunning = false;
  ambientMusicStep = 0;
  playAmbientMelodyNote();
  ambientMusicTimer = window.setInterval(
    playAmbientMelodyNote,
    getSoundtrack().interval,
  );
}

function toggleCasinoAmbience(enabled) {
  if (!audioContext) return;

  if (!enabled) {
    window.clearInterval(ambientMusicTimer);
    ambientMusicTimer = undefined;
    window.clearTimeout(studioBonusRevertTimer);
    studioLoopRunning = false;
    window.LuckySoundtracks.stopTrackLoop?.();
    if (!ambientNodes) return;
    const nodes = ambientNodes;
    rampAmbienceGain(nodes.gainNode, 0.0001, 0.5);
    rampAmbienceGain(nodes.musicGainNode, 0.0001, 0.5);
    window.clearTimeout(ambienceStopTimer);
    ambienceStopTimer = window.setTimeout(() => {
      if (soundEnabled || ambientNodes !== nodes) return;
      nodes.osc1.stop();
      nodes.osc2.stop();
      nodes.osc1.disconnect();
      nodes.osc2.disconnect();
      nodes.filter.disconnect();
      nodes.gainNode.disconnect();
      nodes.musicOscillators.forEach((oscillator) => {
        oscillator.stop();
        oscillator.disconnect();
      });
      nodes.musicGainNode.disconnect();
      ambientNodes = undefined;
      ambienceStopTimer = undefined;
    }, 550);
    return;
  }

  warmStudioAudioPool();
  window.clearTimeout(ambienceStopTimer);
  ambienceStopTimer = undefined;
  if (ambientNodes) {
    rampAmbienceGain(
      ambientNodes.gainNode,
      musicEnabled.checked ? 0.008 : 0.0001,
      1.5,
    );
    rampAmbienceGain(
      ambientNodes.musicGainNode,
      musicEnabled.checked ? 0.14 : 0.0001,
      1.5,
    );
    startLoungeMelody();
    return;
  }

  const now = audioContext.currentTime;
  const gainNode = audioContext.createGain();
  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.linearRampToValueAtTime(
    musicEnabled.checked ? 0.008 : 0.0001,
    now + 1.5,
  );
  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(160, now);
  const osc1 = audioContext.createOscillator();
  osc1.type = "sine";
  osc1.frequency.setValueAtTime(55, now);
  const osc2 = audioContext.createOscillator();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(56.8, now);
  const musicGainNode = audioContext.createGain();
  musicGainNode.gain.setValueAtTime(0.0001, now);
  musicGainNode.gain.linearRampToValueAtTime(
    musicEnabled.checked ? 0.14 : 0.0001,
    now + 1.8,
  );
  const musicOscillators = SLOT_THEME.chords.map((frequency) => {
    const oscillator = audioContext.createOscillator();
    const noteGain = audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, now);
    noteGain.gain.setValueAtTime(0.05, now);
    oscillator.connect(noteGain);
    noteGain.connect(musicGainNode);
    oscillator.start(now);
    return oscillator;
  });
  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(getMasterGainNode());
  musicGainNode.connect(getMasterGainNode());
  ambientNodes = {
    osc1,
    osc2,
    filter,
    gainNode,
    musicGainNode,
    musicOscillators,
  };
  osc1.start(now);
  osc2.start(now);
  startLoungeMelody();
}

function updateConnection(connected) {
  connectionStatus.textContent = connected
    ? "CONNECTED TO GAME SERVER"
    : "RECONNECTING…";
  connectionDot.classList.toggle("offline", !connected);
  const rouletteEmpty =
    currentMode === "roulette" &&
    typeof getSelectedRoulettePicks === "function" &&
    getSelectedRoulettePicks().length === 0;
  const playDisabled =
    !connected ||
    !loungeScene ||
    Boolean(pendingRequestId) ||
    loungeScene.slot3dLoading ||
    rouletteEmpty ||
    (currentMode === "blackjack" && blackjackActive);
  spinButton.disabled = playDisabled;
  slotSpinButton.disabled = playDisabled;
  for (const tab of gameTabs) {
    tab.disabled =
      Boolean(pendingRequestId) ||
      (blackjackActive && currentMode !== tab.id.replace("-tab", "")) ||
      (pokerActive && currentMode !== tab.id.replace("-tab", ""));
  }
  slotStyle.disabled = true;
  slotWheel.disabled =
    Boolean(pendingRequestId) || !loungeScene || blackjackActive || pokerActive;
  blackjackActions.hidden = currentMode !== "blackjack" || !blackjackActive;
  for (const button of blackjackActionButtons) {
    button.disabled =
      !connected ||
      Boolean(pendingRequestId) ||
      !legalBlackjackActions.includes(button.dataset.blackjackAction);
  }
  pokerActions.hidden = currentMode !== "poker" || !pokerActive;
  pokerCardControls.querySelectorAll("button").forEach((button) => {
    button.disabled = Boolean(pendingRequestId);
  });
  pokerDrawButton.disabled =
    !connected || Boolean(pendingRequestId) || !pokerActive;
  if (wagerConsole) {
    wagerConsole.hidden =
      isSlotMode(currentMode) ||
      (currentMode === "blackjack" && blackjackActive) ||
      (currentMode === "poker" && pokerActive);
  }
  const thematicDisabled = !connected || Boolean(pendingRequestId);
  diceFaceGrid?.querySelectorAll("button").forEach((b) => {
    b.disabled = thematicDisabled;
  });
  coinChoiceGrid?.querySelectorAll("button").forEach((b) => {
    b.disabled = thematicDisabled;
  });
  rouletteBoard?.querySelectorAll("button").forEach((b) => {
    b.disabled = thematicDisabled;
  });
  rouletteQuickPicks?.querySelectorAll("button").forEach((b) => {
    b.disabled = thematicDisabled;
  });
  rouletteOutsidePicks?.querySelectorAll("button").forEach((b) => {
    b.disabled = thematicDisabled;
  });
  baccaratDeck?.querySelectorAll("button").forEach((b) => {
    b.disabled = thematicDisabled;
  });
  threecardDeck?.querySelectorAll("button").forEach((b) => {
    b.disabled = thematicDisabled;
  });
  crapsDeck?.querySelectorAll("button").forEach((b) => {
    b.disabled = thematicDisabled;
  });
  if (!connected || !pendingRequestId) {
    syncSlotStopControls({
      visible: isSlotMode(currentMode),
      spinning: false,
      stoppedSet: loungeScene?.stoppedColumns ?? new Set(),
    });
  }
  if (betDecButton) betDecButton.disabled = Boolean(pendingRequestId) || betInput.disabled;
  if (betIncButton) betIncButton.disabled = Boolean(pendingRequestId) || betInput.disabled;
  updateBetPresets();
}

function syncGameModeUI(mode) {
  const tabsByMode = {
    slots: slotsTab,
    "mechanical-slots": slotsTab,
    "slots-3d": slotsTab,
    blackjack: blackjackTab,
    baccarat: baccaratTab,
    roulette: rouletteTab,
    poker: pokerTab,
    threecard: threecardTab,
    craps: crapsTab,
    dice: diceTab,
    coin: coinTab,
  };
  const focusGame = isSlotMode(mode) ? "slots" : mode;
  document.body.dataset.activeGame = focusGame;
  const gameHeaderCopy = {
    slots: ["Lucky Slots", "5 Reels · Touch Reels to Stop Early · Pattern Bonus"],
    "mechanical-slots": ["Classic Brass Reels", "5 Reels · Tap Columns to Lock · 10 Paylines"],
    "slots-3d": ["3D Studio Reels", "5 WebGL Reels · 10 Paylines · Pattern Bonus"],
    blackjack: ["Blackjack 21", "Dealer stands on 17 · Natural pays 3:2"],
    baccarat: ["Punto Banco Baccarat", "Player 1:1 · Banker 0.95:1 · Tie 8:1"],
    roulette: ["European Roulette", "Straight-Up 35:1 · Red/Black & Dozens"],
    poker: ["Video Poker", "Five-Card Jacks or Better · Royal 250×"],
    threecard: ["Three Card Poker", "Ante vs Q-High Dealer + Pair Plus up to 40:1"],
    craps: ["Craps Arena", "Come-Out & Point Progression · Field & Props"],
    dice: ["Single Die Roll", "Pick Die Face 1–6 · Exact Match Pays 5×"],
    coin: ["Sovereign Coin Toss", "Heads or Tails · Fair 50/50 · Pays 2×"],
  }[mode] ?? ["Lucky Lounge", "Modern Casino Table Room."];
  if (activeGameHeading) activeGameHeading.textContent = gameHeaderCopy[0];
  if (activeGameTagline) activeGameTagline.textContent = gameHeaderCopy[1];

  if (slotsTab) slotsTab.hidden = !isSlotMode(mode);
  gameTabs.forEach((tab) => {
    const active = tab === tabsByMode[mode];
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-pressed", String(active));
  });
  gameContainer.setAttribute(
    "aria-label",
    {
      slots: "Lucky Slots game reels",
      "mechanical-slots": "Classic Reels alternate slot presentation",
      "slots-3d": "3D WebGL Slots alternate presentation",
      blackjack: "Blackjack table",
      baccarat: "Punto Banco Baccarat table",
      roulette: "European roulette wheel",
      poker: "Video Poker draw table",
      threecard: "Three Card Poker table",
      craps: "Craps pit table",
      dice: "Dice Roll table",
      coin: "Coin Toss table",
    }[mode] ?? "Casino table",
  );
  rouletteNumber.hidden = mode !== "roulette";
  rouletteNumberLabel.hidden = mode !== "roulette";
  diceNumber.hidden = mode !== "dice";
  diceNumberLabel.hidden = mode !== "dice";
  coinChoice.hidden = mode !== "coin";
  coinChoiceLabel.hidden = mode !== "coin";
  if (diceDeck) diceDeck.hidden = mode !== "dice";
  if (coinDeck) coinDeck.hidden = mode !== "coin";
  if (baccaratDeck) baccaratDeck.hidden = mode !== "baccarat";
  if (threecardDeck) threecardDeck.hidden = mode !== "threecard";
  if (crapsDeck) crapsDeck.hidden = mode !== "craps";
  if (rouletteDeck) rouletteDeck.hidden = mode !== "roulette";
  if (wagerConsole) {
    wagerConsole.hidden =
      isSlotMode(mode) ||
      (mode === "blackjack" && blackjackActive) ||
      (mode === "poker" && pokerActive);
  }
  slotButtonPanel.hidden = !isSlotMode(mode);
  syncSlotStopControls({ visible: isSlotMode(mode), spinning: false });
  slotOptions.hidden = !isSlotMode(mode);
  gameMarquee.hidden = !isSlotMode(mode);
  if (isSlotMode(mode)) {
    slotStyle.value = mode;
    slotStyle.setAttribute(
      "aria-label",
      `Automatic reel presentation: ${
        {
          slots: "modern reels for line bets from 1 to 3",
          "mechanical-slots": "classic reels for line bets from 4 to 7",
          "slots-3d": "3D WebGL reels for line bets from 8 to 10",
        }[mode]
      }`,
    );
  }
  slotWheel.checked = slotWheelEnabled;
  spinButton.hidden = isSlotMode(mode);
  slotRulesNote.hidden = !isSlotMode(mode);
  fortuneRulesNote.hidden = !isSlotMode(mode) || !slotWheelEnabled;
  mechanicalRulesNote.hidden = mode !== "mechanical-slots";
  slots3dRulesNote.hidden = mode !== "slots-3d";
  slots3dStatus.hidden = mode !== "slots-3d";
  syncThematicSelections();
  updateBetPresets();
  if (isSlotMode(mode)) {
    gameAccessibleStatus.textContent = `Lucky Slots: five columns by three rows, ten fixed paylines, and a 3 by 3 row-or-column bonus puzzle. Bet ${betInput.value} credits per line, ${Number(betInput.value) * 10} credits total.`;
  } else {
    gameAccessibleStatus.textContent = "";
  }
  spinLabel.textContent =
    mode === "blackjack" || mode === "poker" || mode === "baccarat" || mode === "threecard"
      ? "Deal Cards"
      : mode === "dice" || mode === "craps"
        ? "Roll Dice"
        : mode === "coin"
          ? "Toss Coin"
          : mode === "roulette"
            ? "Spin Wheel"
            : "Spin";
  resultDisplay.className = "result";
  resultDisplay.textContent = {
    slots: "Choose your line bet with CREDIT or MAX BET, spin, and tap reels to stop early.",
    "mechanical-slots":
      "Classic Reels uses the same rules as Lucky Slots. Tap spinning columns to lock your luck.",
    "slots-3d":
      "3D Slots uses Babylon.js WebGL with the same rules as Lucky Slots. Choose a line bet, then spin.",
    blackjack: "Choose your stake, then deal.",
    baccarat: "Pick Player, Banker, or Tie below, then deal cards.",
    roulette: "Tap one or more pockets or outside bets below, then spin the wheel.",
    poker: "Choose your stake, then deal five cards.",
    threecard: "Pick Ante + Bonus or Pair Plus below, then deal.",
    craps: "Choose Pass Line, Field, or a prop bet below, then roll the dice.",
    dice: "Tap a die face 1–6 below, then roll the die.",
    coin: "Choose Heads or Tails below, then toss the coin.",
  }[mode] ?? "Choose your bet and play.";
}

function describeCards(cards) {
  const suitNames = {
    hearts: "hearts",
    diamonds: "diamonds",
    clubs: "clubs",
    spades: "spades",
  };
  return cards
    .map((card) =>
      card.hidden
        ? "hidden card"
        : `${card.rank} of ${suitNames[card.suit] ?? "unknown suit"}`,
    )
    .join(", ");
}

const SLOT_SYMBOL_TEXTURES = {
  CHERRY: "slot-symbol-cherry",
  ORANGE: "slot-symbol-orange",
  WATERMELON: "slot-symbol-watermelon",
  GRAPES: "slot-symbol-grapes",
  SEVEN: "slot-symbol-seven",
};

const SUIT_SYMBOLS = { hearts: "♥", diamonds: "♦", clubs: "♣", spades: "♠" };
const RED_SUITS = new Set(["hearts", "diamonds"]);
const ROYAL_RANKS = new Set(["A", "K", "Q", "J"]);
const POKER_PAYTABLE = [
  ["Royal Flush", "250×"],
  ["Straight Flush", "50×"],
  ["Four of a Kind", "25×"],
  ["Full House", "9×"],
  ["Flush", "6×"],
  ["Straight", "4×"],
  ["Three of a Kind", "3×"],
  ["Two Pair", "2×"],
  ["Jacks or Better", "1×"],
];

function scoreVisibleCards(cards = []) {
  let total = 0;
  let aces = 0;
  let hasHidden = false;
  for (const card of cards) {
    if (!card || card.hidden) {
      hasHidden = true;
      continue;
    }
    if (card.rank === "A") {
      total += 11;
      aces += 1;
    } else if (["K", "Q", "J"].includes(card.rank)) {
      total += 10;
    } else {
      total += Number(card.rank) || 0;
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return { total, hasHidden };
}

class LoungeScene extends Phaser.Scene {
  constructor() {
    super({ key: "LoungeScene" });
    this.reelTexts = [];
    this.slots3d = undefined;
    this.slot3dGeneration = 0;
    this.slot3dLoading = false;
    this.fortuneOverlay = undefined;
    this.slotFrames = [];
    this.bonusCellTexts = [];
    this.bonusCellFrames = [];
    this.slotLineGraphics = undefined;
    this.slotMascotHalo = undefined;
    this.slotMascotStatus = undefined;
    this.slotWinLights = [];
    this.spinTimer = undefined;
    this.reelSpinTimers = [];
    this.stopTimers = [];
    this.reelSymbolIndexes = [];
    this.stoppedColumns = new Set();
    this.queuedManualStops = new Set();
    this.pendingSlotResult = undefined;
    this.pendingSlotComplete = undefined;
    this.pendingSlotIsWin = false;
    this.slotFinalized = false;
    this.reelHitZones = [];
    this.mode = currentMode;
    this.logicalWidth = 720;
    this.logicalHeight = 440;
    this.cardObjects = [];
    this.baccaratObjects = [];
    this.baccaratStatus = undefined;
    this.baccaratBetLabel = undefined;
    this.threecardObjects = [];
    this.threecardStatus = undefined;
    this.threecardBetLabel = undefined;
    this.crapsObjects = [];
    this.crapsDiceContainers = [];
    this.crapsDiceGraphics = [];
    this.crapsDiceShadows = [];
    this.crapsStatus = undefined;
    this.crapsPointText = undefined;
    this.crapsRollsText = undefined;
    this.crapsBetLabel = undefined;
    this.blackjackState = undefined;
    this.blackjackButtons = [];
    this.dealerScoreBadge = undefined;
    this.playerScoreBadge = undefined;
    this.pokerCards = [];
    this.pokerPaytableRows = new Map();
    this.heldPokerCards = new Set();
    this.pokerDrawButton = undefined;
    this.rouletteWheel = undefined;
    this.rouletteSpinTween = undefined;
    this.rouletteBall = undefined;
    this.rouletteBallTween = undefined;
    this.rouletteBallMotion = undefined;
    this.rouletteCenterX = 224;
    this.rouletteCenterY = 226;
    this.roulettePickBg = undefined;
    this.roulettePickNumberText = undefined;
    this.roulettePickColorText = undefined;
    this.diceFaceGraphics = undefined;
    this.dicePickGraphics = undefined;
    this.dicePickLabel = undefined;
    this.diceShadow = undefined;
    this.diceStatus = undefined;
    this.diceContainer = undefined;
    this.diceRollTween = undefined;
    this.diceBounceTween = undefined;
    this.coinContainer = undefined;
    this.coinShadow = undefined;
    this.coinFace = undefined;
    this.coinCallValue = undefined;
    this.coinStatus = undefined;
    this.coinTossTween = undefined;
    this.coinTossTimer = undefined;
    this.lastRouletteTick = undefined;
    this.lastRouletteRotation = undefined;
  }

  preload() {
    for (const [symbol, file] of Object.entries({
      question: "question",
      seven: "seven",
      cherry: "cherry",
      orange: "orange",
      watermelon: "watermelon",
      grapes: "grapes",
    })) {
      this.load.svg(
        `slot-symbol-${symbol}`,
        `/client/assets/slots/${file}.svg`,
        { width: 128, height: 128 },
      );
    }
  }

  create() {
    const particle = this.add.graphics();
    particle.fillStyle(0xffffff, 1);
    particle.fillCircle(8, 8, 8);
    particle.generateTexture("win-spark", 16, 16);
    particle.destroy();
    const coin = this.make.graphics({ x: 0, y: 0, add: false });
    coin.fillStyle(0x9b7425, 1);
    coin.fillCircle(12, 12, 11);
    coin.fillStyle(0xe6c77e, 1);
    coin.fillCircle(12, 12, 8);
    coin.lineStyle(1, 0x8c6720, 1);
    coin.strokeCircle(12, 12, 5);
    coin.generateTexture("win-coin", 24, 24);
    coin.destroy();
    loungeScene = this;
    updateAppLoader("Canvas ready. Connecting to the live server…", 60);
    this.drawMode();
    syncGameModeUI(this.mode);
    if (typeof syncRoomView === "function" && typeof roomView !== "undefined") {
      syncRoomView(roomView, { updateUrl: false });
    }
    if (
      typeof wantsArtifactsAnchor !== "undefined" &&
      wantsArtifactsAnchor &&
      typeof roomDrawerPanel !== "undefined" &&
      roomDrawerPanel &&
      typeof roomDrawerToggle !== "undefined" &&
      roomDrawerToggle
    ) {
      roomDrawerPanel.hidden = false;
      roomDrawerToggle.setAttribute("aria-expanded", "true");
      roomDrawerToggle.textContent = "Hide Info";
    }
    updateConnection(socket.connected);
    maybeFinishAppLoading();
  }

  addText(x, y, text, style = {}) {
    return this.add.text(x, y, text, {
      resolution: RENDER_SCALE,
      ...style,
      fontFamily: style.fontFamily ?? "Segoe UI, system-ui, sans-serif",
    });
  }

  drawExpeditionTableBackdrop(kind) {
    const backdrop = this.add.graphics();
    const width = 720;
    const height = 440;

    // Outer mahogany walnut rail and recessed brass trim
    backdrop.fillStyle(0x130d09, 1);
    backdrop.fillRoundedRect(0, 0, width, height, 18);
    backdrop.fillStyle(0x2d1f15, 1);
    backdrop.fillRoundedRect(7, 7, width - 14, height - 14, 18);
    backdrop.lineStyle(1, 0x5c4228, 0.75);
    backdrop.strokeRoundedRect(10, 10, width - 20, height - 20, 16);

    // Rich emerald expedition felt with warm center lantern glow
    backdrop.fillStyle(0x0f2d23, 1);
    backdrop.fillRoundedRect(16, 16, width - 32, height - 32, 14);
    backdrop.fillStyle(0x174435, 0.72);
    backdrop.fillEllipse(360, 218, 590, 340);
    backdrop.fillStyle(0x1f5946, 0.36);
    backdrop.fillEllipse(360, 210, 390, 220);

    // Brass inner rail & corner expedition brackets
    backdrop.lineStyle(1.5, 0xd8b66d, 0.72);
    backdrop.strokeRoundedRect(16, 16, width - 32, height - 32, 14);
    backdrop.lineStyle(1, 0xf3d996, 0.16);
    backdrop.strokeRoundedRect(23, 23, width - 46, height - 46, 10);

    const corners = [
      [30, 30],
      [width - 30, 30],
      [30, height - 30],
      [width - 30, height - 30],
    ];
    for (const [cx, cy] of corners) {
      backdrop.fillStyle(0xd8b66d, 0.85);
      backdrop.fillCircle(cx, cy, 3);
      backdrop.lineStyle(1, 0xf3d996, 0.32);
      backdrop.strokeCircle(cx, cy, 7);
    }

    // Subtle cartographer's compass rose watermark behind the playfield
    const compassX = 360;
    const compassY = 216;
    backdrop.lineStyle(1, 0xf3d996, 0.08);
    backdrop.strokeCircle(compassX, compassY, 128);
    backdrop.strokeCircle(compassX, compassY, 96);
    backdrop.lineStyle(1, 0xf3d996, 0.05);
    backdrop.strokeEllipse(compassX, compassY, 540, 290);
    backdrop.lineBetween(96, compassY, 624, compassY);
    backdrop.lineBetween(compassX, 54, compassX, 368);
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? 44 : 28;
      backdrop.lineBetween(
        compassX,
        compassY,
        compassX + Math.cos(a) * len,
        compassY + Math.sin(a) * len,
      );
    }

    // Left prop: Brass & Walnut Expedition Card Shoe
    backdrop.fillStyle(0x091913, 0.65);
    backdrop.fillRoundedRect(38, 134, 46, 78, 8);
    backdrop.fillStyle(0x3a2819, 1);
    backdrop.fillRoundedRect(35, 130, 44, 76, 8);
    backdrop.lineStyle(1.5, 0xd8b66d, 0.72);
    backdrop.strokeRoundedRect(35, 130, 44, 76, 8);
    backdrop.fillStyle(0xf6efe0, 0.92);
    backdrop.fillRoundedRect(41, 138, 32, 54, 4);
    backdrop.fillStyle(0x143a2e, 1);
    backdrop.fillRoundedRect(43, 140, 28, 50, 3);
    backdrop.lineStyle(1, 0xd8b66d, 0.7);
    backdrop.strokeRoundedRect(44, 142, 26, 46, 2);

    // Right prop: Brass Navigator Compass Medallion
    backdrop.fillStyle(0x091913, 0.65);
    backdrop.fillCircle(663, 172, 26);
    backdrop.fillStyle(0x241b12, 1);
    backdrop.fillCircle(661, 168, 25);
    backdrop.lineStyle(2, 0xd8b66d, 0.8);
    backdrop.strokeCircle(661, 168, 24);
    backdrop.lineStyle(1, 0xf3d996, 0.35);
    backdrop.strokeCircle(661, 168, 17);
    backdrop.fillStyle(0xd8b66d, 0.95);
    backdrop.fillTriangle(661, 149, 657, 168, 665, 168);
    backdrop.fillStyle(0xb9565d, 0.95);
    backdrop.fillTriangle(661, 187, 657, 168, 665, 168);
    backdrop.fillStyle(0xfaf5e8, 1);
    backdrop.fillCircle(661, 168, 3);

    if (kind === "blackjack") {
      // Dealer & Player expedition felt zones + center voyage plaque
      backdrop.fillStyle(0x0b221a, 0.55);
      backdrop.fillRoundedRect(130, 56, 460, 126, 16);
      backdrop.fillRoundedRect(110, 232, 500, 132, 16);
      backdrop.lineStyle(1, 0xd8b66d, 0.25);
      backdrop.strokeRoundedRect(130, 56, 460, 126, 16);
      backdrop.strokeRoundedRect(110, 232, 500, 132, 16);

      backdrop.fillStyle(0x091a14, 0.92);
      backdrop.fillRoundedRect(175, 191, 370, 34, 10);
      backdrop.lineStyle(1.2, 0xd8b66d, 0.68);
      backdrop.strokeRoundedRect(175, 191, 370, 34, 10);
      return;
    }

    // Video Poker play bay & expedition card slots
    backdrop.fillStyle(0x0b221a, 0.62);
    backdrop.fillRoundedRect(80, 146, 560, 214, 16);
    backdrop.lineStyle(1, 0xd8b66d, 0.32);
    backdrop.strokeRoundedRect(80, 146, 560, 214, 16);
    for (let i = 0; i < 5; i += 1) {
      const slotX = 136 + i * 112;
      backdrop.lineStyle(1, 0xf3d996, 0.16);
      backdrop.strokeRoundedRect(slotX - 46, 186, 92, 128, 9);
    }
  }

  drawTableBackdrop(kind) {
    if (kind === "blackjack" || kind === "poker") {
      this.drawExpeditionTableBackdrop(kind);
      return;
    }
    const backdrop = this.add.graphics();
    const theme = SLOT_THEME;
    const width = 720;
    backdrop.fillStyle(kind === "slots" ? theme.backdrop : 0x101914, 1);
    backdrop.fillRoundedRect(0, 0, width, 440, 18);

    if (kind === "slots") {
      backdrop.fillStyle(0x020712, 0.8);
      backdrop.fillRoundedRect(7, 11, 706, 423, 24);
      backdrop.fillStyle(theme.cabinet, 1);
      backdrop.fillRoundedRect(9, 7, 702, 426, 22);
      backdrop.fillStyle(0x0d1426, 1);
      backdrop.fillRoundedRect(14, 12, 692, 416, 18);
      backdrop.fillGradientStyle(0x173b4a, 0x392745, 0x0d1426, 0x0d1426, 0.55);
      backdrop.fillRoundedRect(19, 17, 682, 54, 12);
      backdrop.lineStyle(1, theme.trim, 0.75);
      backdrop.strokeRoundedRect(16, 14, 688, 412, 17);
      backdrop.fillStyle(0x263953, 1);
      backdrop.fillRoundedRect(27, 73, 666, 242, 14);
      backdrop.fillStyle(theme.display, 1);
      backdrop.fillRoundedRect(31, 77, 658, 234, 11);
      backdrop.lineStyle(1, theme.trim, 0.7);
      backdrop.strokeRoundedRect(31, 77, 658, 234, 11);
      backdrop.fillStyle(0x141c30, 1);
      backdrop.fillRoundedRect(35, 319, 650, 96, 14);
      backdrop.lineStyle(1, theme.trim, 0.62);
      backdrop.strokeRoundedRect(35, 319, 650, 96, 14);
      return;
    }

    if (kind === "dice" || kind === "craps") {
      // Crimson & Brass Craps Arena (720x440)
      backdrop.fillStyle(0x160a0d, 1);
      backdrop.fillRoundedRect(0, 0, width, 440, 18);
      backdrop.fillStyle(0x32171b, 1);
      backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
      backdrop.fillStyle(0x2d0f18, 1);
      backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x4a1625, 0.72);
      backdrop.fillEllipse(360, 212, 540, 310);
      backdrop.fillStyle(0x631e31, 0.32);
      backdrop.fillEllipse(360, 206, 310, 210);
      backdrop.lineStyle(2, 0xe2b969, 0.75);
      backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.lineStyle(1, 0xf6dda0, 0.2);
      backdrop.strokeRoundedRect(24, 24, width - 48, 392, 10);
      // Recessed central craps pit ring
      backdrop.lineStyle(2, 0xe2b969, 0.35);
      backdrop.strokeRoundedRect(216, 70, 288, 286, 28);
      backdrop.fillStyle(0x1b090f, 0.45);
      backdrop.fillRoundedRect(222, 76, 276, 274, 24);
      return;
    }

    if (kind === "baccarat") {
      // Royal Emerald & Champagne Punto Banco Table (720x440)
      backdrop.fillStyle(0x061410, 1);
      backdrop.fillRoundedRect(0, 0, width, 440, 18);
      backdrop.fillStyle(0x2d1e15, 1);
      backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
      backdrop.fillStyle(0x0c2e25, 1);
      backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x144537, 0.65);
      backdrop.fillEllipse(360, 224, 560, 320);
      backdrop.lineStyle(2, 0xd8b66d, 0.78);
      backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.lineStyle(1, 0xf3d996, 0.22);
      backdrop.strokeRoundedRect(24, 24, width - 48, 392, 10);
      backdrop.fillStyle(0x081e18, 0.75);
      backdrop.fillRoundedRect(54, 92, 282, 230, 16);
      backdrop.fillRoundedRect(384, 92, 282, 230, 16);
      backdrop.lineStyle(1.5, 0xd8b66d, 0.48);
      backdrop.strokeRoundedRect(54, 92, 282, 230, 16);
      backdrop.strokeRoundedRect(384, 92, 282, 230, 16);
      return;
    }

    if (kind === "threecard") {
      // Deep Sapphire & Brass Three Card Poker Felt (720x440)
      backdrop.fillStyle(0x080f1c, 1);
      backdrop.fillRoundedRect(0, 0, width, 440, 18);
      backdrop.fillStyle(0x281c16, 1);
      backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
      backdrop.fillStyle(0x10213a, 1);
      backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x193357, 0.58);
      backdrop.fillEllipse(360, 224, 540, 310);
      backdrop.lineStyle(2, 0xe6c77e, 0.75);
      backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x0a172b, 0.68);
      backdrop.fillRoundedRect(120, 62, 480, 144, 14);
      backdrop.fillRoundedRect(120, 224, 480, 144, 14);
      backdrop.lineStyle(1.2, 0xe6c77e, 0.42);
      backdrop.strokeRoundedRect(120, 62, 480, 144, 14);
      backdrop.strokeRoundedRect(120, 224, 480, 144, 14);
      return;
    }

    if (kind === "coin") {
      // Obsidian & Sunlit Amber Vault Pedestal (720x440)
      backdrop.fillStyle(0x0b0e14, 1);
      backdrop.fillRoundedRect(0, 0, width, 440, 18);
      backdrop.fillStyle(0x1d2331, 1);
      backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
      backdrop.fillStyle(0x121824, 1);
      backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x4b3818, 0.42);
      backdrop.fillEllipse(360, 206, 460, 300);
      backdrop.fillStyle(0x705320, 0.28);
      backdrop.fillCircle(360, 206, 148);
      backdrop.lineStyle(2, 0xe6c77e, 0.72);
      backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.lineStyle(1.5, 0xf6dda0, 0.24);
      backdrop.strokeCircle(360, 206, 134);
      backdrop.strokeCircle(360, 206, 118);
      return;
    }

    // European Roulette Monte Carlo Table (720x440)
    backdrop.fillStyle(0x130d0a, 1);
    backdrop.fillRoundedRect(0, 0, width, 440, 18);
    backdrop.fillStyle(0x2a1c14, 1);
    backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
    backdrop.fillStyle(0x0f281f, 1);
    backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
    backdrop.fillStyle(0x194032, 0.52);
    backdrop.fillEllipse(224, 226, 360, 350);
    backdrop.lineStyle(2, 0xd8b66d, 0.72);
    backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
    backdrop.lineStyle(1, 0xf3d996, 0.18);
    backdrop.strokeRoundedRect(24, 24, width - 48, 392, 10);
    // Right pocket readout panel bay
    backdrop.fillStyle(0x091914, 0.88);
    backdrop.fillRoundedRect(422, 44, 260, 352, 16);
    backdrop.lineStyle(1.5, 0xd8b66d, 0.55);
    backdrop.strokeRoundedRect(422, 44, 260, 352, 16);
  }

  setMode(mode) {
    this.spinTimer?.remove();
    this.spinTimer = undefined;
    this.stopSlotSpinTimers();
    this.stopTimers.forEach((timer) => timer.remove());
    this.rouletteSpinTween?.stop();
    this.rouletteBallTween?.stop();
    this.diceRollTween?.stop();
    this.diceBounceTween?.stop();
    this.coinTossTween?.stop();
    this.coinTossTimer?.remove();
    this.mode = mode;
    this.drawMode();
  }

  drawMode() {
    this.slot3dGeneration += 1;
    this.slot3dLoading = false;
    this.slots3d?.destroy();
    this.slots3d = undefined;
    this.fortuneOverlay = undefined;
    this.children.removeAll(true);
    this.reelTexts = [];
    this.slotFrames = [];
    this.bonusCellTexts = [];
    this.bonusCellFrames = [];
    this.slotLineGraphics = undefined;
    this.slotMascotHalo = undefined;
    this.slotMascotStatus = undefined;
    this.slotWinLights = [];
    this.reelHitZones = [];
    this.stoppedColumns = new Set();
    this.queuedManualStops = new Set();
    this.pendingSlotResult = undefined;
    this.pendingSlotComplete = undefined;
    this.pendingSlotIsWin = false;
    this.slotFinalized = false;
    this.cardObjects = [];
    this.baccaratObjects = [];
    this.baccaratStatus = undefined;
    this.baccaratBetLabel = undefined;
    this.threecardObjects = [];
    this.threecardStatus = undefined;
    this.threecardBetLabel = undefined;
    this.crapsObjects = [];
    this.crapsDiceContainers = [];
    this.crapsDiceGraphics = [];
    this.crapsDiceShadows = [];
    this.crapsStatus = undefined;
    this.crapsPointText = undefined;
    this.crapsRollsText = undefined;
    this.crapsBetLabel = undefined;
    this.blackjackState = undefined;
    this.blackjackButtons = [];
    this.dealerScoreBadge = undefined;
    this.playerScoreBadge = undefined;
    this.pokerCards = [];
    this.pokerPaytableRows = new Map();
    this.heldPokerCards.clear();
    this.pokerDrawButton = undefined;
    this.rouletteWheel = undefined;
    this.rouletteSpinTween = undefined;
    this.rouletteBall = undefined;
    this.rouletteBallTween = undefined;
    this.rouletteBallMotion = undefined;
    this.roulettePickBg = undefined;
    this.roulettePickNumberText = undefined;
    this.roulettePickColorText = undefined;
    this.dicePickGraphics = undefined;
    this.dicePickLabel = undefined;
    this.diceShadow = undefined;
    this.coinContainer = undefined;
    this.coinFace = undefined;
    this.coinCallValue = undefined;
    this.coinStatus = undefined;
    this.coinTossTween = undefined;
    this.coinTossTimer = undefined;
    this.coinShadow = undefined;
    this.lastRouletteTick = undefined;
    this.lastRouletteRotation = undefined;
    if (isSlotMode(this.mode)) this.drawSlots();
    else if (this.mode === "blackjack") this.drawBlackjack();
    else if (this.mode === "baccarat") this.drawBaccarat();
    else if (this.mode === "roulette") this.drawRoulette();
    else if (this.mode === "poker") this.drawVideoPoker();
    else if (this.mode === "threecard") this.drawThreeCardPoker();
    else if (this.mode === "craps") this.drawCraps();
    else if (this.mode === "dice") this.drawDice();
    else this.drawCoin();
    const isSlots = isSlotMode(this.mode);
    const isWide = isWideTableMode(this.mode);
    const isCardTable =
      this.mode === "blackjack" ||
      this.mode === "poker" ||
      this.mode === "baccarat" ||
      this.mode === "threecard";
    if (typeof gameContainer !== "undefined" && gameContainer) {
      gameContainer.classList.toggle("slot-mode", isSlots);
      gameContainer.classList.toggle("wide-mode", isWide);
      gameContainer.classList.toggle("adventure-table", isCardTable);
      gameContainer.classList.toggle("casino-cabinet", isSlots);
    }
    if (typeof document !== "undefined") {
      document
        .querySelector(".game-card")
        ?.classList.toggle("slots-active", isSlots);
      document
        .querySelector(".controls")
        ?.classList.toggle("casino-deck", isSlots);
    }
    if (typeof slotButtonPanel !== "undefined" && slotButtonPanel) {
      slotButtonPanel.classList.toggle("casino-deck", isSlots);
    }
    if (typeof slotSpinButton !== "undefined" && slotSpinButton) {
      slotSpinButton.classList.toggle("spin-button-giant", isSlots);
    }
    this.logicalWidth = 720;
    this.logicalHeight = 440;
    this.scale.resize(
      Math.round(this.logicalWidth * RENDER_SCALE),
      Math.round(this.logicalHeight * RENDER_SCALE),
    );
    if (this.cameras?.main) {
      this.cameras.main.setZoom(RENDER_SCALE);
      this.cameras.main.centerOn(this.logicalWidth / 2, this.logicalHeight / 2);
    }
  }

  drawSlots() {
    this.drawTableBackdrop("slots");
    const theme = SLOT_THEME;
    this.addText(
      315,
      43,
      `LUCKY LOUNGE  •  ${theme.label.toUpperCase()}  •  FIVE REEL SLOTS`,
      {
        color: Phaser.Display.Color.IntegerToColor(theme.trim).rgba,
        fontSize: "14px",
        fontStyle: "bold",
        letterSpacing: 3,
      },
    ).setOrigin(0.5);
    this.addText(360, 63, "3 ROWS  ·  10 FIXED PAYLINES  ·  PATTERN BONUS", {
      color: "#c5d0c4",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.5,
    }).setOrigin(0.5);

    this.add
      .rectangle(655, 56, 88, 52, 0x172b3b)
      .setStrokeStyle(2, theme.trim, 0.88);
    this.addText(655, 38, "TOP BOX", {
      color: Phaser.Display.Color.IntegerToColor(theme.trim).rgba,
      fontSize: "8px",
      fontStyle: "bold",
      letterSpacing: 1.4,
    }).setOrigin(0.5);
    this.slotWinLights = [633, 655, 677].map((x, index) => {
      const light = this.add
        .circle(x, 58, 6, theme.glow, 0.18)
        .setStrokeStyle(1, theme.trim, 0.82);
      this.add.circle(
        x,
        58,
        2.2,
        index === 1 ? theme.accent : theme.trim,
        0.48,
      );
      return light;
    });
    this.addText(655, 77, "PRIZE LIGHTS", {
      color: "#c5d0c4",
      fontSize: "6px",
      fontStyle: "bold",
      letterSpacing: 0.8,
    }).setOrigin(0.5);

    const columns = [130, 245, 360, 475, 590];
    const rows = [137, 204, 271];
    columns.forEach((x, column) => {
      const reelPanel = this.add.graphics();
      reelPanel.fillStyle(0x0a1222, 0.95);
      reelPanel.fillRoundedRect(x - 53, 101, 106, 202, 7);
      reelPanel.fillGradientStyle(0x4a8092, 0x18394a, 0x101c32, 0x101c32, 0.28);
      reelPanel.fillRoundedRect(x - 50, 104, 100, 196, 5);
      reelPanel.lineStyle(1, theme.trim, 0.34);
      reelPanel.strokeRoundedRect(x - 53, 101, 106, 202, 7);
      this.addText(x, 91, `REEL ${column + 1}`, {
        color: "#c5d0c4",
        fontSize: "9px",
        fontStyle: "bold",
        letterSpacing: 1.2,
      }).setOrigin(0.5);
      rows.forEach((y, row) => {
        const frame = this.add
          .rectangle(
            x,
            y,
            100,
            58,
            this.mode === "mechanical-slots" ? 0x211b17 : 0x202c44,
          )
          .setStrokeStyle(1, theme.trim, row === 1 ? 0.55 : 0.18);
        this.slotFrames.push(frame);
        this.add.rectangle(x, y - 25, 94, 1, theme.glow, 0.13);
        const symbol = this.add
          .image(x, y, "slot-symbol-question")
          .setDisplaySize(52, 52);
        if (this.mode === "mechanical-slots") symbol.setTint(0xffe0a3);
        if (this.mode === "slots-3d")
          symbol.setDisplaySize(58, 52).setTint(0xe8fbff);
        this.reelTexts.push(symbol);
      });
      const hitZone = this.add
        .rectangle(x, 204, 102, 202, 0xffffff, 0)
        .setInteractive({ useHandCursor: true });
      hitZone.on("pointerdown", () => {
        if (this.manualStopColumn(column)) {
          hitZone.setFillStyle(theme.glow, 0.14);
          this.tweens?.add?.({
            targets: hitZone,
            alpha: 0,
            duration: 180,
            onComplete: () => hitZone.setFillStyle(0xffffff, 0).setAlpha(1),
          });
        }
      });
      this.reelHitZones.push(hitZone);
    });
    [52, 668].forEach((edgeX) => {
      for (let i = 0; i < 5; i += 1) {
        const y = 122 + i * 38;
        this.add
          .circle(edgeX, y, 7, 0x16243a, 0.92)
          .setStrokeStyle(1, theme.trim, 0.72);
        this.addText(edgeX, y, String(edgeX < 360 ? i + 1 : i + 6), {
          color: "#f6dda0",
          fontSize: "7px",
          fontStyle: "bold",
        }).setOrigin(0.5);
      }
      const edgeZone = this.add
        .rectangle(edgeX, 200, 32, 206, 0xffffff, 0)
        .setInteractive({ useHandCursor: true });
      edgeZone.on("pointerdown", () => this.manualStopNextColumn());
    });
    this.slotLineGraphics = this.add.graphics();
    this.addText(360, 337, "CROSSWORD BONUS  ·  MATCH A FULL ROW OR COLUMN", {
      color: Phaser.Display.Color.IntegerToColor(theme.glow).rgba,
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.2,
    }).setOrigin(0.5);
    this.addText(145, 375, "10 LINES", {
      color: Phaser.Display.Color.IntegerToColor(theme.trim).rgba,
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 2,
    }).setOrigin(0.5);
    this.addText(145, 397, "3→1×  4→2×  5→3×", {
      color: "#c5d0c4",
      fontSize: "9px",
      fontStyle: "bold",
    }).setOrigin(0.5);
    this.addText(575, 375, "BONUS × 1", {
      color: Phaser.Display.Color.IntegerToColor(theme.trim).rgba,
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 1,
    }).setOrigin(0.5);
    this.slotMascotHalo = this.add
      .circle(655, 371, 22, theme.glow, 0.09)
      .setStrokeStyle(1, theme.trim, 0.72);
    const mascot = this.add.graphics();
    mascot.fillStyle(theme.trim, 1);
    mascot.fillCircle(655, 371, 16);
    mascot.fillStyle(theme.display, 1);
    mascot.fillCircle(655, 371, 13);
    mascot.lineStyle(1, theme.trim, 0.9);
    mascot.strokeCircle(655, 371, 10);
    this.addText(655, 371, "L", {
      color: "#f6dda0",
      fontSize: "15px",
      fontStyle: "bold",
    }).setOrigin(0.5);
    this.slotMascotStatus = this.addText(655, 399, "READY", {
      color: Phaser.Display.Color.IntegerToColor(theme.glow).rgba,
      fontSize: "8px",
      fontStyle: "bold",
      letterSpacing: 1,
    }).setOrigin(0.5);
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        const x = 336 + column * 24;
        const y = 374 + row * 20;
        const frame = this.add
          .rectangle(x, y, 21, 17, 0x243650)
          .setStrokeStyle(1, theme.trim, 0.68);
        this.bonusCellFrames.push(frame);
        this.bonusCellTexts.push(
          this.add.image(x, y, "slot-symbol-question").setDisplaySize(13, 13),
        );
      }
    }
    if (this.mode === "slots-3d") void this.loadSlots3D(this.slot3dGeneration);
  }

  async loadSlots3D(generation) {
    this.slot3dLoading = true;
    slots3dStatus.textContent = "Loading the Babylon.js WebGL presentation…";
    updateConnection(socket.connected);
    const active = () =>
      this.mode === "slots-3d" && generation === this.slot3dGeneration;
    const fallback = (error) => {
      if (!active()) return;
      console.error("Could not display 3D Slots:", error);
      this.slots3d?.destroy();
      this.slots3d = undefined;
      this.reelTexts.forEach((symbol) => symbol.setVisible(true));
      slots3dStatus.textContent =
        "3D is unavailable. Showing the Phaser 2D reels instead.";
    };
    try {
      await window.LuckySlots3D.loadBabylon();
      if (!active()) return;
      this.slots3d = new window.LuckySlots3D.Slots3D(
        gameContainer,
        REDUCE_MOTION,
        effectsLevel,
        fallback,
      );
      this.reelTexts.forEach((symbol) => symbol.setVisible(false));
      slots3dStatus.textContent =
        "Babylon.js WebGL presentation · Server-selected results · Virtual credits only.";
    } catch (error) {
      fallback(error);
    } finally {
      if (active()) {
        this.slot3dLoading = false;
        updateConnection(socket.connected);
        if (typeof maybeFinishAppLoading === "function")
          maybeFinishAppLoading();
      }
    }
  }

  drawBlackjack() {
    this.drawTableBackdrop("blackjack");
    this.addText(360, 32, "21  ·  MERIDIAN EXPEDITION", {
      color: "#f3d996",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 3,
    }).setOrigin(0.5);
    this.addText(360, 179, "DEALER STANDS ON 17  ·  BLACKJACK PAYS 3:2", {
      color: "#b7c5bd",
      fontSize: "9px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.dealerScoreBadge = this.addText(162, 72, "DEALER", {
      color: "#f4f1e8",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.2,
    }).setOrigin(0, 0.5);
    this.playerScoreBadge = this.addText(132, 248, "EXPEDITION HAND", {
      color: "#f4f1e8",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.2,
    }).setOrigin(0, 0.5);
    this.statusText = this.addText(360, 208, "Place a bet, then deal.", {
      color: "#f3d996",
      fontSize: "13px",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 350 },
    }).setOrigin(0.5);
    this.hitButton = this.createButton(
      156,
      398,
      "HIT",
      () => requestBlackjackAction("hit"),
      116,
    );
    this.standButton = this.createButton(
      292,
      398,
      "STAND",
      () => requestBlackjackAction("stand"),
      116,
    );
    this.splitButton = this.createButton(
      428,
      398,
      "SPLIT",
      () => requestBlackjackAction("split"),
      116,
    );
    this.doubleButton = this.createButton(
      564,
      398,
      "DOUBLE",
      () => requestBlackjackAction("double"),
      116,
    );
    this.setActionButtons([]);
  }

  drawRoulette() {
    this.drawTableBackdrop("roulette");
    const cx = 224;
    const cy = 226;
    this.rouletteCenterX = cx;
    this.rouletteCenterY = cy;

    this.rouletteWheel = this.add.container(cx, cy);
    const graphics = this.add.graphics();
    const radius = 154;
    const slice = (Math.PI * 2) / ROULETTE_SEQUENCE.length;

    graphics.fillStyle(0x080908, 1);
    graphics.fillCircle(0, 4, 162);
    graphics.fillStyle(0x72572f, 1);
    graphics.fillCircle(0, 0, 160);
    graphics.fillStyle(0xd0ad6b, 1);
    graphics.fillCircle(0, 0, 156);
    graphics.fillStyle(0x251d16, 1);
    graphics.fillCircle(0, 0, radius);
    graphics.lineStyle(2, 0xf3d996, 0.55);
    graphics.strokeCircle(0, 0, 150);
    graphics.lineStyle(8, 0x5e482d, 1);
    graphics.strokeCircle(0, 0, 144);
    graphics.fillStyle(0x100e0c, 1);
    graphics.fillCircle(0, 0, 138);
    ROULETTE_SEQUENCE.forEach((number, index) => {
      const centerAngle = -Math.PI / 2 + index * slice;
      const color =
        number === 0
          ? 0x276d52
          : ROULETTE_RED.has(number)
            ? 0x9c3438
            : 0x181a19;
      graphics.fillStyle(color, 1);
      graphics.lineStyle(1, 0xd8b66d, 0.45);
      graphics.slice(
        0,
        0,
        136,
        centerAngle - slice / 2,
        centerAngle + slice / 2,
        false,
      );
      graphics.fillPath();
      graphics.strokePath();

      const textRadius = 126;
      const label = this.addText(
        Math.cos(centerAngle) * textRadius,
        Math.sin(centerAngle) * textRadius,
        String(number),
        { color: "#fff8e9", fontSize: "10px", fontStyle: "bold" },
      ).setOrigin(0.5);
      label.setRotation(centerAngle + Math.PI / 2);
      this.rouletteWheel.add(label);
    });

    graphics.fillStyle(0x99713e, 1);
    graphics.fillCircle(0, 0, 108);
    graphics.fillStyle(0x2d2117, 1);
    graphics.fillCircle(0, 0, 104);
    graphics.fillStyle(0x4b3321, 1);
    graphics.fillCircle(0, 0, 97);
    graphics.lineStyle(1, 0xe6c77e, 0.35);
    graphics.strokeCircle(0, 0, 92);
    graphics.fillStyle(0x251b15, 1);
    graphics.fillCircle(0, 0, 80);
    graphics.lineStyle(2, 0xd8b66d, 0.75);
    graphics.strokeCircle(0, 0, 80);
    graphics.fillStyle(0x624b2b, 1);
    graphics.fillCircle(0, 0, 22);
    graphics.fillStyle(0xd8b66d, 1);
    graphics.fillCircle(-2, -3, 15);
    graphics.fillStyle(0xffe7ac, 0.65);
    graphics.fillCircle(-6, -7, 4.5);
    graphics.lineStyle(3, 0xb99155, 0.85);
    graphics.lineBetween(-62, 0, 62, 0);
    graphics.lineBetween(0, -62, 0, 62);
    graphics.fillStyle(0xf3d996, 1);
    graphics.fillCircle(0, 0, 6);
    this.rouletteWheel.addAt(graphics, 0);
    this.rouletteBall = this.add
      .circle(cx, cy - 144, 7, 0xf4f1e8)
      .setStrokeStyle(2, 0xe6c77e);
    this.rouletteBallMotion = { angle: -Math.PI / 2, radius: 144 };

    const pointer = this.add.graphics();
    pointer.fillStyle(0xe6c77e, 1);
    pointer.fillTriangle(cx, cy - 156, cx - 12, cy - 178, cx + 12, cy - 178);
    pointer.lineStyle(2, 0xffffff, 0.8);
    pointer.strokeTriangle(cx, cy - 156, cx - 12, cy - 178, cx + 12, cy - 178);

    // Right pocket readout panel
    this.addText(552, 74, "EUROPEAN ROULETTE", {
      color: "#e6c77e",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 2.2,
    }).setOrigin(0.5);
    this.addText(552, 98, "YOUR SELECTED POCKET", {
      color: "#a7b3a9",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.5,
    }).setOrigin(0.5);

    this.roulettePickBg = this.add
      .rectangle(552, 174, 132, 108, 0x276d52)
      .setStrokeStyle(2.5, 0xe6c77e, 0.9);
    this.roulettePickNumberText = this.addText(552, 166, "0", {
      color: "#fff8e9",
      fontSize: "46px",
      fontStyle: "bold",
    }).setOrigin(0.5);
    this.roulettePickColorText = this.addText(552, 210, "EMERALD ZERO", {
      color: "#f3d996",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.4,
    }).setOrigin(0.5);

    this.addText(552, 266, "STRAIGHT-UP PAYOUT", {
      color: "#a7b3a9",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.4,
    }).setOrigin(0.5);
    this.addText(552, 290, "35 : 1  (36×)", {
      color: "#f3d996",
      fontSize: "20px",
      fontStyle: "bold",
    }).setOrigin(0.5);

    this.rouletteStatus = this.addText(
      552,
      348,
      "Pick a pocket below, then spin.",
      {
        color: "#d4dfd8",
        fontSize: "12px",
        align: "center",
        wordWrap: { width: 224 },
      },
    ).setOrigin(0.5);

    this.refreshSelectionPreview();
  }

  drawVideoPoker() {
    this.drawTableBackdrop("poker");
    this.addText(360, 32, "CARTOGRAPHER'S DRAW  ·  FIVE-CARD QUEST", {
      color: "#f3d996",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 3,
    }).setOrigin(0.5);
    this.pokerPaytableRows = new Map();
    const ledger = this.add.graphics();
    ledger.fillStyle(0x091a14, 0.9);
    ledger.fillRoundedRect(46, 50, 628, 48, 10);
    ledger.lineStyle(1, 0xd8b66d, 0.55);
    ledger.strokeRoundedRect(46, 50, 628, 48, 10);
    ledger.lineBetween(58, 74, 662, 74);

    const shortLabels = {
      "Royal Flush": "ROYAL",
      "Straight Flush": "STR FLUSH",
      "Four of a Kind": "4 OF KIND",
      "Full House": "FULL HOUSE",
      Flush: "FLUSH",
      Straight: "STRAIGHT",
      "Three of a Kind": "3 OF KIND",
      "Two Pair": "2 PAIR",
      "Jacks or Better": "JACKS+",
    };
    POKER_PAYTABLE.forEach(([tier, mult], index) => {
      const row = index < 5 ? 0 : 1;
      const cols = row === 0 ? 5 : 4;
      const col = row === 0 ? index : index - 5;
      const x =
        row === 0
          ? 108 + col * 126
          : 152 + col * 138;
      const y = row === 0 ? 62 : 86;
      const text = this.addText(x, y, `${shortLabels[tier]} ${mult}`, {
        color: "#d4dfd8",
        fontSize: "10px",
        fontStyle: "bold",
        letterSpacing: 0.6,
      }).setOrigin(0.5);
      this.pokerPaytableRows.set(tier, text);
    });

    this.pokerStatus = this.addText(
      360,
      121,
      "Deal five cards, then mark any relics to hold.",
      {
        color: "#f3d996",
        fontSize: "13px",
        fontStyle: "bold",
        align: "center",
        wordWrap: { width: 520 },
      },
    ).setOrigin(0.5);
    this.pokerDrawButton = this.createButton(
      360,
      398,
      "DRAW CARDS",
      requestVideoPokerDraw,
      172,
    );
    this.setPokerControls(false);
  }

  drawDice() {
    this.drawTableBackdrop("dice");
    this.addText(360, 42, "CRAPS PIT  ·  HIGH-CONTRAST DICE ROLL", {
      color: "#f3d996",
      fontSize: "14px",
      fontStyle: "bold",
      letterSpacing: 3,
    }).setOrigin(0.5);

    // Left Wing: Live Selected Face Preview
    const leftCard = this.add.graphics();
    leftCard.fillStyle(0x16080d, 0.88);
    leftCard.fillRoundedRect(46, 114, 148, 196, 14);
    leftCard.lineStyle(1.5, 0xe2b969, 0.68);
    leftCard.strokeRoundedRect(46, 114, 148, 196, 14);
    this.addText(120, 138, "YOUR PICK", {
      color: "#e2b969",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 2,
    }).setOrigin(0.5);
    this.dicePickGraphics = this.add.graphics();
    this.dicePickGraphics.setPosition(120, 214);
    this.dicePickLabel = this.addText(120, 286, "FACE 1", {
      color: "#f4f1e8",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 1.5,
    }).setOrigin(0.5);

    // Center Pit: Enlarged 168x168 3D-shaded Die
    this.diceShadow = this.add.ellipse(360, 314, 152, 28, 0x0a0406, 0.55);
    this.diceContainer = this.add.container(360, 206);
    this.diceFaceGraphics = this.add.graphics();
    this.diceContainer.add(this.diceFaceGraphics);
    const initialFace =
      typeof diceNumber !== "undefined" ? Number(diceNumber.value || 1) : 1;
    this.drawDieFace(initialFace);

    // Right Wing: Odds & Return Plaque
    const rightCard = this.add.graphics();
    rightCard.fillStyle(0x16080d, 0.88);
    rightCard.fillRoundedRect(526, 114, 148, 196, 14);
    rightCard.lineStyle(1.5, 0xe2b969, 0.68);
    rightCard.strokeRoundedRect(526, 114, 148, 196, 14);
    this.addText(600, 142, "EXACT HIT", {
      color: "#e2b969",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 2,
    }).setOrigin(0.5);
    this.addText(600, 196, "5×", {
      color: "#fff3c4",
      fontSize: "48px",
      fontStyle: "bold",
      fontFamily: "Georgia, Times New Roman, serif",
    }).setOrigin(0.5);
    this.addText(600, 248, "4 : 1 ODDS", {
      color: "#9bd1a9",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 1.4,
    }).setOrigin(0.5);
    this.addText(600, 278, "INCLUDES STAKE", {
      color: "#c5d0c4",
      fontSize: "9px",
      fontStyle: "bold",
      letterSpacing: 1,
    }).setOrigin(0.5);

    this.diceStatus = this.addText(360, 388, "Pick a face below, then roll.", {
      color: "#f3d996",
      fontSize: "13px",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 500 },
    }).setOrigin(0.5);
    this.refreshSelectionPreview();
  }

  drawCoin() {
    this.drawTableBackdrop("coin");
    this.addText(360, 42, "SOVEREIGN FLIP  ·  HEADS OR TAILS", {
      color: "#f3d996",
      fontSize: "14px",
      fontStyle: "bold",
      letterSpacing: 3,
    }).setOrigin(0.5);

    // Left Wing: Active Call Card
    const leftCard = this.add.graphics();
    leftCard.fillStyle(0x0b0f18, 0.88);
    leftCard.fillRoundedRect(46, 116, 152, 186, 14);
    leftCard.lineStyle(1.5, 0xe6c77e, 0.66);
    leftCard.strokeRoundedRect(46, 116, 152, 186, 14);
    this.addText(122, 148, "YOUR CALL", {
      color: "#e6c77e",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 2,
    }).setOrigin(0.5);
    this.coinCallValue = this.addText(122, 212, "HEADS", {
      color: "#fff3c4",
      fontSize: "26px",
      fontStyle: "bold",
      fontFamily: "Georgia, Times New Roman, serif",
    }).setOrigin(0.5);
    this.addText(122, 260, "50 / 50 FAIR CALL", {
      color: "#a7b3a9",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1,
    }).setOrigin(0.5);

    // Center Pedestal: Large Sculpted Medallion
    this.coinShadow = this.add.ellipse(360, 316, 140, 26, 0x05070c, 0.45);
    this.coinContainer = this.add.container(360, 205);
    const coin = this.add.graphics();
    coin.fillStyle(0x9a7822, 1);
    coin.fillCircle(0, 0, 90);
    coin.fillStyle(0xe6c77e, 1);
    coin.fillCircle(0, 0, 81);
    coin.lineStyle(3, 0x1a2230, 0.85);
    coin.strokeCircle(0, 0, 71);
    coin.lineStyle(1.5, 0xfff3c4, 0.45);
    coin.strokeCircle(0, 0, 63);
    this.coinContainer.add(coin);
    this.coinFace = this.addText(0, 0, "L", {
      color: "#141d2b",
      fontSize: "58px",
      fontStyle: "bold",
      fontFamily: "Georgia, Times New Roman, serif",
    }).setOrigin(0.5);
    this.coinContainer.add(this.coinFace);

    // Right Wing: Payout Plaque
    const rightCard = this.add.graphics();
    rightCard.fillStyle(0x0b0f18, 0.88);
    rightCard.fillRoundedRect(522, 116, 152, 186, 14);
    rightCard.lineStyle(1.5, 0xe6c77e, 0.66);
    rightCard.strokeRoundedRect(522, 116, 152, 186, 14);
    this.addText(598, 148, "CORRECT CALL", {
      color: "#e6c77e",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.addText(598, 204, "2×", {
      color: "#fff3c4",
      fontSize: "48px",
      fontStyle: "bold",
      fontFamily: "Georgia, Times New Roman, serif",
    }).setOrigin(0.5);
    this.addText(598, 260, "1 : 1 RETURN", {
      color: "#9bd1a9",
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 1.4,
    }).setOrigin(0.5);

    this.coinStatus = this.addText(
      360,
      388,
      "Call Heads or Tails below, then toss.",
      {
        color: "#f3d996",
        fontSize: "13px",
        fontStyle: "bold",
        align: "center",
        wordWrap: { width: 500 },
      },
    ).setOrigin(0.5);
    this.refreshSelectionPreview();
  }

  drawBaccarat() {
    this.drawTableBackdrop("baccarat");
    this.addText(360, 42, "PUNTO BANCO BACCARAT  ·  EIGHT-DECK SHOE", {
      color: "#f3d996",
      fontSize: "14px",
      fontStyle: "bold",
      letterSpacing: 2.6,
    }).setOrigin(0.5);
    this.addText(195, 114, "PLAYER (PUNTO)", {
      color: "#8ce3b9",
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.addText(525, 114, "BANKER (BANCO)", {
      color: "#f3d996",
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.baccaratBetLabel = this.addText(
      360,
      70,
      "ACTIVE WAGER: PLAYER (1:1)",
      {
        color: "#dfe8e1",
        fontSize: "11px",
        fontStyle: "bold",
        letterSpacing: 1.4,
      },
    ).setOrigin(0.5);
    this.baccaratStatus = this.addText(
      360,
      368,
      "Select Player, Banker, or Tie below, then deal.",
      {
        color: "#f3d996",
        fontSize: "13px",
        fontStyle: "bold",
        align: "center",
        wordWrap: { width: 580 },
      },
    ).setOrigin(0.5);
    this.refreshSelectionPreview();
  }

  showBaccaratResult(result, complete) {
    this.baccaratObjects.forEach((obj) => obj.destroy(true));
    this.baccaratObjects = [];
    const drawSide = (cards, centerX, label, total) => {
      const spacing = cards.length > 2 ? 78 : 88;
      const startX = centerX - ((cards.length - 1) * spacing) / 2;
      cards.forEach((card, index) => {
        const container = this.drawAdventureCard(startX + index * spacing, 206, card, {
          width: 74,
          height: 104,
        });
        this.baccaratObjects.push(container);
        if (!REDUCE_MOTION) {
          container.setAlpha(0).setScale(0.75);
          this.tweens.add({
            targets: container,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 280,
            delay: index * 130,
            ease: "Back.Out",
            onStart: () => void playCue("card"),
          });
        }
      });
      const scoreBadge = this.addText(centerX, 290, `${label}: ${total}`, {
        color: result.winner === label.toLowerCase() ? "#ffe6a4" : "#d4dfd8",
        fontSize: "14px",
        fontStyle: "bold",
        letterSpacing: 1.4,
      }).setOrigin(0.5);
      this.baccaratObjects.push(scoreBadge);
    };
    drawSide(result.playerCards ?? [], 195, "PLAYER", result.playerTotal ?? 0);
    drawSide(result.bankerCards ?? [], 525, "BANKER", result.bankerTotal ?? 0);
    this.baccaratStatus?.setText(result.message ?? "Hand settled.");
    const revealWait = REDUCE_MOTION ? 0 : 760;
    this.time.delayedCall(revealWait, () => {
      if (result.outcome === "win") this.emitWinEffects();
      complete();
    });
  }

  drawThreeCardPoker() {
    this.drawTableBackdrop("threecard");
    this.addText(360, 38, "THREE CARD POKER  ·  Q-HIGH QUALIFIER", {
      color: "#f3d996",
      fontSize: "14px",
      fontStyle: "bold",
      letterSpacing: 2.6,
    }).setOrigin(0.5);
    this.addText(360, 82, "DEALER HAND", {
      color: "#b7c5d8",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.6,
    }).setOrigin(0.5);
    this.addText(360, 244, "PLAYER HAND", {
      color: "#9bd1a9",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.6,
    }).setOrigin(0.5);
    this.threecardBetLabel = this.addText(
      360,
      213,
      "ACTIVE WAGER: ANTE + BONUS",
      {
        color: "#ffe6a4",
        fontSize: "11px",
        fontStyle: "bold",
        letterSpacing: 1.4,
      },
    ).setOrigin(0.5);
    this.threecardStatus = this.addText(
      360,
      392,
      "Choose Ante + Bonus or Pair Plus below, then deal.",
      {
        color: "#f3d996",
        fontSize: "13px",
        fontStyle: "bold",
        align: "center",
        wordWrap: { width: 580 },
      },
    ).setOrigin(0.5);
    this.refreshSelectionPreview();
  }

  showThreeCardResult(result, complete) {
    this.threecardObjects.forEach((obj) => obj.destroy(true));
    this.threecardObjects = [];
    const drawThree = (cards, y, baseDelay) => {
      const startX = 360 - 96;
      cards.forEach((card, index) => {
        const container = this.drawAdventureCard(startX + index * 96, y, card, {
          width: 72,
          height: 100,
        });
        this.threecardObjects.push(container);
        if (!REDUCE_MOTION) {
          container.setAlpha(0).setScale(0.76);
          this.tweens.add({
            targets: container,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 280,
            delay: baseDelay + index * 100,
            ease: "Back.Out",
            onStart: () => void playCue("card"),
          });
        }
      });
    };
    drawThree(result.dealerCards ?? [], 144, 0);
    drawThree(result.playerCards ?? [], 306, 220);
    const rankTag = this.addText(
      360,
      213,
      `YOU: ${String(result.playerHand || "").toUpperCase()}  ·  DEALER: ${String(result.dealerHand || "").toUpperCase()}`,
      {
        color: "#ffe6a4",
        fontSize: "11px",
        fontStyle: "bold",
        letterSpacing: 1.1,
      },
    ).setOrigin(0.5);
    this.threecardBetLabel?.setVisible(false);
    this.threecardObjects.push(rankTag);
    this.threecardStatus?.setText(result.message ?? "Showdown complete.");
    this.time.delayedCall(REDUCE_MOTION ? 0 : 760, () => {
      if (result.outcome === "win") this.emitWinEffects();
      complete();
    });
  }

  drawCraps() {
    this.drawTableBackdrop("craps");
    this.addText(360, 42, "CRAPS ARENA  ·  COME-OUT & POINT PROGRESSION", {
      color: "#f3d996",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 2.5,
    }).setOrigin(0.5);

    const leftCard = this.add.graphics();
    leftCard.fillStyle(0x16080d, 0.88);
    leftCard.fillRoundedRect(40, 114, 156, 196, 14);
    leftCard.lineStyle(1.5, 0xe2b969, 0.68);
    leftCard.strokeRoundedRect(40, 114, 156, 196, 14);
    this.addText(118, 142, "ACTIVE WAGER", {
      color: "#e2b969",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.crapsBetLabel = this.addText(118, 194, "PASS LINE\n7 / 11 WIN · POINT", {
      color: "#fff3c4",
      fontSize: "15px",
      fontStyle: "bold",
      align: "center",
    }).setOrigin(0.5);
    this.crapsPointText = this.addText(118, 266, "PUCK: OFF", {
      color: "#9bd1a9",
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 1.2,
    }).setOrigin(0.5);

    this.crapsDiceShadows = [
      this.add.ellipse(305, 294, 96, 20, 0x0a0406, 0.55),
      this.add.ellipse(415, 294, 96, 20, 0x0a0406, 0.55),
    ];
    this.crapsDiceContainers = [
      this.add.container(305, 206),
      this.add.container(415, 206),
    ];
    this.crapsDiceGraphics = this.crapsDiceContainers.map((container, idx) => {
      const gfx = this.add.graphics();
      container.add(gfx);
      this.drawDieFaceGraphics(gfx, idx === 0 ? 5 : 2, 92);
      return gfx;
    });

    const rightCard = this.add.graphics();
    rightCard.fillStyle(0x16080d, 0.88);
    rightCard.fillRoundedRect(524, 114, 156, 196, 14);
    rightCard.lineStyle(1.5, 0xe2b969, 0.68);
    rightCard.strokeRoundedRect(524, 114, 156, 196, 14);
    this.addText(602, 142, "ROLL SEQUENCE", {
      color: "#e2b969",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.crapsRollsText = this.addText(602, 214, "Come-out roll\nready to throw.", {
      color: "#d4dfd8",
      fontSize: "12px",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 136 },
    }).setOrigin(0.5);

    this.crapsStatus = this.addText(360, 388, "Pick a Craps bet below, then roll the dice.", {
      color: "#f3d996",
      fontSize: "13px",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 560 },
    }).setOrigin(0.5);
    this.refreshSelectionPreview();
  }

  startCrapsRoll() {
    this.spinTimer?.remove();
    this.spinTimer = undefined;
    this.crapsStatus?.setText("The shooter is throwing the dice…");
    this.crapsRollsText?.setText("Rolling…");
    void playCue("dice-roll");
    if (REDUCE_MOTION) return;
    let step = 0;
    this.spinTimer = this.time.addEvent({
      delay: 95,
      loop: true,
      callback: () => {
        step += 1;
        this.crapsDiceGraphics.forEach((gfx, idx) => {
          this.drawDieFaceGraphics(gfx, ((step + idx * 2) % 6) + 1, 92);
        });
      },
    });
    this.crapsDiceContainers.forEach((container, idx) => {
      this.tweens.add({
        targets: container,
        y: 146,
        rotation: (idx === 0 ? 1 : -1) * Math.PI * 2,
        duration: 240,
        yoyo: true,
        repeat: 2,
        ease: "Sine.easeInOut",
      });
    });
  }

  showCrapsResult(result, complete) {
    this.spinTimer?.remove();
    this.spinTimer = undefined;
    const finalRoll = result.finalRoll ?? { die1: 1, die2: 1, sum: 2 };
    this.crapsDiceContainers.forEach((container, idx) => {
      this.tweens.killTweensOf(container);
      container.rotation = 0;
      container.y = 206;
      const face = idx === 0 ? finalRoll.die1 : finalRoll.die2;
      this.drawDieFaceGraphics(this.crapsDiceGraphics[idx], face, 92);
    });
    this.crapsPointText?.setText(
      result.point ? `POINT: ${result.point}` : `COME-OUT: ${result.comeOut?.sum ?? finalRoll.sum}`,
    );
    const rollTrail = Array.isArray(result.rolls)
      ? result.rolls.map((r) => `${r.sum}`).join(" → ")
      : `${finalRoll.sum}`;
    this.crapsRollsText?.setText(
      `Final: ${finalRoll.die1} + ${finalRoll.die2} = ${finalRoll.sum}\n(${rollTrail.slice(0, 48)})`,
    );
    this.crapsStatus?.setText(result.message ?? `Rolled ${finalRoll.sum}.`);
    void playCue("dice-land");
    this.time.delayedCall(REDUCE_MOTION ? 0 : 420, () => {
      if (result.outcome === "win") this.emitWinEffects();
      complete();
    });
  }

  refreshSelectionPreview() {
    if (this.mode === "dice" && this.dicePickGraphics) {
      const face =
        typeof diceNumber !== "undefined" ? Number(diceNumber.value || 1) : 1;
      this.drawDieFaceGraphics(this.dicePickGraphics, face, 88);
      this.dicePickLabel?.setText(`FACE ${face}`);
    } else if (this.mode === "coin" && this.coinCallValue) {
      const call =
        typeof coinChoice !== "undefined"
          ? String(coinChoice.value || "heads").toUpperCase()
          : "HEADS";
      this.coinCallValue.setText(call);
    } else if (this.mode === "baccarat" && this.baccaratBetLabel) {
      const pick =
        typeof baccaratChoice !== "undefined"
          ? String(baccaratChoice.value || "player").toUpperCase()
          : "PLAYER";
      this.baccaratBetLabel.setText(
        pick === "BANKER"
          ? "ACTIVE WAGER: BANKER (0.95:1)"
          : pick === "TIE"
            ? "ACTIVE WAGER: TIE (8:1)"
            : "ACTIVE WAGER: PLAYER (1:1)",
      );
    } else if (this.mode === "threecard" && this.threecardBetLabel) {
      const pick =
        typeof threecardChoice !== "undefined" ? threecardChoice.value : "ante";
      this.threecardBetLabel.setVisible(true);
      this.threecardBetLabel.setText(
        pick === "pairplus"
          ? "ACTIVE WAGER: PAIR PLUS (UP TO 40:1)"
          : "ACTIVE WAGER: ANTE + BONUS",
      );
    } else if (this.mode === "craps" && this.crapsBetLabel) {
      const pick = typeof crapsChoice !== "undefined" ? crapsChoice.value : "pass";
      this.crapsBetLabel.setText(
        {
          pass: "PASS LINE\n7 / 11 · POINT",
          field: "FIELD BET\n2–4, 9–12",
          any7: "ANY SEVEN\nPAYS 4:1",
          yo11: "YO-ELEVEN\nPAYS 15:1",
          snakeeyes: "SNAKE EYES\nPAYS 30:1",
        }[pick] ?? "PASS LINE",
      );
    } else if (this.mode === "roulette" && this.roulettePickBg) {
      const picks =
        typeof getSelectedRoulettePicks === "function"
          ? getSelectedRoulettePicks()
          : [typeof rouletteNumber !== "undefined" ? Number(rouletteNumber.value || 0) : 0];
      if (picks.length === 0) {
        this.roulettePickBg.setFillStyle(0x16241e);
        this.roulettePickNumberText?.setFontSize?.("38px");
        this.roulettePickNumberText?.setText("—");
        this.roulettePickColorText?.setText("TAP BOARD BELOW");
        return;
      }
      if (picks.length === 1) {
        const single = picks[0];
        if (typeof single === "string") {
          this.roulettePickBg.setFillStyle(
            single === "red" ? 0x9c3438 : single === "black" ? 0x181a19 : 0x194032,
          );
          this.roulettePickNumberText?.setFontSize?.(single.length > 4 ? "26px" : "34px");
          this.roulettePickNumberText?.setText(single.toUpperCase());
          this.roulettePickColorText?.setText(
            single.startsWith("dozen") ? "OUTSIDE · 2:1" : "OUTSIDE · 1:1",
          );
          return;
        }
        const isZero = single === 0;
        const isRed = !isZero && typeof ROULETTE_RED !== "undefined" && ROULETTE_RED.has(single);
        this.roulettePickBg.setFillStyle(
          isZero ? 0x276d52 : isRed ? 0x9c3438 : 0x181a19,
        );
        this.roulettePickNumberText?.setFontSize?.("46px");
        this.roulettePickNumberText?.setText(String(single));
        this.roulettePickColorText?.setText(
          isZero ? "EMERALD ZERO" : isRed ? "RUBY RED" : "OBSIDIAN BLACK",
        );
        return;
      }
      this.roulettePickBg.setFillStyle(0x1b4233);
      this.roulettePickNumberText?.setFontSize?.("40px");
      this.roulettePickNumberText?.setText(`${picks.length}×`);
      const preview = picks
        .slice(0, 3)
        .map((p) => (typeof p === "number" ? `#${p}` : p.toUpperCase()))
        .join(" ");
      this.roulettePickColorText?.setText(
        picks.length > 3 ? `${preview} +${picks.length - 3}` : preview,
      );
    }
  }

  drawDieFaceGraphics(graphics, face, size = 168) {
    if (!graphics) return;
    const half = size / 2;
    const corner = Math.round(size * 0.14);
    const step = Math.round(size * 0.29);
    const pipRadius = Math.max(5.5, Math.round(size * 0.072));
    const pipPositions = [
      [-step, -step],
      [0, -step],
      [step, -step],
      [-step, 0],
      [0, 0],
      [step, 0],
      [-step, step],
      [0, step],
      [step, step],
    ];
    const visiblePips = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 3, 6, 2, 5, 8],
    }[face] ?? [4];

    graphics.clear();
    // 3D beveled edge under-layer
    graphics.fillStyle(0xc8b693, 1);
    graphics.fillRoundedRect(-half + 4, -half + 6, size, size, corner);
    // Warm ivory top face
    graphics.fillStyle(0xfbf6ea, 1);
    graphics.fillRoundedRect(-half, -half, size, size, corner);
    graphics.lineStyle(Math.max(2, size * 0.022), 0xe2b969, 1);
    graphics.strokeRoundedRect(-half, -half, size, size, corner);
    // Inner face bevel line
    graphics.lineStyle(1, 0xffffff, 0.75);
    graphics.strokeRoundedRect(-half + 4, -half + 4, size - 8, size - 8, Math.max(4, corner - 3));
    visiblePips.forEach((position) => {
      const [x, y] = pipPositions[position];
      graphics.fillStyle(face === 1 ? 0x9c2838 : 0x172420, 1);
      graphics.fillCircle(x, y, face === 1 ? pipRadius * 1.32 : pipRadius);
      graphics.fillStyle(0xffffff, 0.22);
      graphics.fillCircle(x - pipRadius * 0.25, y - pipRadius * 0.25, pipRadius * 0.28);
    });
  }

  drawDieFace(face) {
    this.drawDieFaceGraphics(this.diceFaceGraphics, face, 168);
  }

  startDiceRoll() {
    this.spinTimer?.remove();
    this.spinTimer = undefined;
    this.diceRollTween?.stop();
    this.diceBounceTween?.stop();
    this.diceStatus.setText("The server is rolling the die…");
    void playCue("dice-roll");
    if (REDUCE_MOTION) return;
    let face = 0;
    this.spinTimer = this.time.addEvent({
      delay: 90,
      loop: true,
      callback: () => {
        face = (face % 6) + 1;
        this.drawDieFace(face);
      },
    });
    this.diceRollTween = this.tweens.add({
      targets: this.diceContainer,
      x: { from: 292, to: 428 },
      rotation: this.diceContainer.rotation + Math.PI * 4,
      duration: 540,
      yoyo: true,
      repeat: 1,
      ease: "Sine.easeInOut",
    });
    this.diceBounceTween = this.tweens.add({
      targets: this.diceContainer,
      y: 138,
      duration: 210,
      ease: "Quad.easeOut",
      yoyo: true,
      repeat: 3,
      onYoyo: () => void playCue("clack", { pitch: 1.1 }),
      onUpdate: () => {
        const height = Math.max(0, 206 - this.diceContainer.y);
        this.diceContainer.setScale(1 + height / 260, 1 - height / 320);
        this.diceShadow?.setPosition(this.diceContainer.x, 314);
        this.diceShadow?.setScale(Math.max(0.65, 1 - height / 220), 1);
      },
      onComplete: () => {
        this.diceContainer.setScale(1);
        this.diceShadow?.setPosition(360, 314);
        this.diceShadow?.setScale(1);
      },
    });
  }

  showDiceResult(number, complete) {
    this.spinTimer?.remove();
    this.spinTimer = undefined;
    this.diceRollTween?.stop();
    this.diceBounceTween?.stop();
    this.diceContainer.rotation = 0;
    this.diceContainer.x = 360;
    this.diceContainer.y = 206;
    this.diceContainer.setScale(1);
    this.diceShadow?.setPosition(360, 314);
    this.diceShadow?.setScale(1);
    this.drawDieFace(number);
    this.diceStatus.setText(`The die landed on ${number}.`);
    gameAccessibleStatus.textContent = `The die landed on ${number}. Your selected face is ${diceNumber.value}.`;
    void playCue("dice-land");
    if (!REDUCE_MOTION) {
      this.tweens.add({
        targets: this.diceContainer,
        scaleX: { from: 0.86, to: 1 },
        scaleY: { from: 0.86, to: 1 },
        duration: 240,
        ease: "Back.Out",
        onComplete: complete,
      });
    } else {
      complete();
    }
  }

  startCoinToss() {
    this.coinTossTween?.stop();
    this.coinTossTimer?.remove();
    this.coinStatus.setText("The server is tossing the coin…");
    void playCue("coin-spin");
    if (REDUCE_MOTION) return;
    let face = false;
    this.coinTossTimer = this.time.addEvent({
      delay: 145,
      loop: true,
      callback: () => {
        face = !face;
        this.coinFace.setText(face ? "H" : "T");
        void playCue("coin-flip", { pitch: face ? 1 : 1.12 });
      },
    });
    this.coinTossTween = this.tweens.add({
      targets: this.coinContainer,
      scaleX: 0.08,
      y: 130,
      duration: 115,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
      onUpdate: (tween) => {
        this.coinShadow?.setScale(1.5 - tween.progress * 0.5, 1);
        this.coinShadow?.setAlpha(0.35 - tween.progress * 0.17);
      },
    });
  }

  showCoinResult(result, complete) {
    this.coinTossTimer?.remove();
    this.coinTossTimer = undefined;
    this.coinTossTween?.stop();
    this.coinTossTween = undefined;
    this.coinContainer.rotation = 0;
    this.coinContainer.y = 205;
    this.coinContainer.scaleX = 1;
    this.coinContainer.scaleY = 1;
    this.coinShadow?.setScale(1);
    this.coinShadow?.setAlpha(0.35);
    this.coinFace.setText(result === "heads" ? "H" : "T");
    this.coinStatus.setText(`The coin landed ${result}.`);
    gameAccessibleStatus.textContent = `The coin landed ${result}. Your call was ${coinChoice.value}.`;
    if (REDUCE_MOTION) {
      void playCue("coin-land");
      complete();
      return;
    }
    let face = false;
    let flipCount = 0;
    this.coinTossTimer = this.time.addEvent({
      delay: 145,
      loop: true,
      callback: () => {
        face = !face;
        this.coinFace.setText(face ? "H" : "T");
        flipCount += 1;
        if (flipCount <= 8)
          void playCue("coin-flip", { pitch: face ? 1 : 1.12 });
      },
    });
    this.tweens.add({
      targets: this.coinContainer,
      scaleX: 0.08,
      y: 130,
      duration: 115,
      yoyo: true,
      repeat: 7,
      ease: "Sine.easeInOut",
      onUpdate: (tween) => {
        const progress = tween.progress;
        this.coinShadow?.setScale(1.5 - progress * 0.5, 1);
        this.coinShadow?.setAlpha(0.35 - progress * 0.17);
      },
      onComplete: () => {
        this.coinTossTimer?.remove();
        this.coinTossTimer = undefined;
        this.coinFace.setText(result === "heads" ? "H" : "T");
        this.coinContainer.y = 205;
        this.tweens.add({
          targets: this.coinContainer,
          scaleX: 1,
          scaleY: 1.04,
          y: 195,
          duration: 220,
          ease: "Back.Out",
          onUpdate: () => {
            const height = 205 - this.coinContainer.y;
            this.coinShadow?.setScale(1.5 - height / 150, 1);
            this.coinShadow?.setAlpha(0.35 - height / 440);
          },
          onComplete: () => {
            this.coinContainer.y = 205;
            this.coinContainer.setScale(1);
            this.coinShadow?.setScale(1);
            this.coinShadow?.setAlpha(0.35);
            void playCue("coin-land");
            complete();
          },
        });
      },
    });
  }

  createButton(x, y, label, callback, width = 112) {
    const background = this.add
      .rectangle(x, y, width, 40, 0x132b23)
      .setStrokeStyle(1.5, 0xe6c77e, 0.82)
      .setInteractive({ useHandCursor: true });
    const led = this.add
      .circle(x + width / 2 - 10, y - 13, 2.5, 0x9bd1a9)
      .setAlpha(0.35);
    const text = this.addText(x, y, label, {
      color: "#f3d996",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 0.8,
    }).setOrigin(0.5);

    background.on("pointerdown", () => {
      if (!background.input?.enabled) return;
      void playCue("ui");
      this.tweens.add({
        targets: [background, text],
        scale: 0.96,
        duration: 70,
        yoyo: true,
        ease: "Sine.easeOut",
      });
      callback();
    });
    background.on("pointerover", () => {
      if (!background.input?.enabled) return;
      background.setFillStyle(0xf3d996);
      text.setColor("#101914");
    });
    background.on("pointerout", () => {
      background.setFillStyle(0x132b23);
      text.setColor("#f3d996");
    });
    return { background, text, led };
  }

  setActionButtons(enabled) {
    const actions = Array.isArray(enabled)
      ? enabled
      : enabled
        ? ["hit", "stand"]
        : [];
    this.lastLegalActions = actions;
    legalBlackjackActions = actions;
    for (const [action, button] of [
      ["hit", this.hitButton],
      ["stand", this.standButton],
      ["split", this.splitButton],
      ["double", this.doubleButton],
    ]) {
      if (!button) continue;
      const active = actions.includes(action);
      button.background.input.enabled = active;
      button.background.setAlpha(active ? 1 : 0.45);
      button.text.setAlpha(active ? 1 : 0.45);
      this.tweens.killTweensOf(button.led);
      button.led.setAlpha(active ? 0.85 : 0.25);
      if (active && !REDUCE_MOTION) {
        this.tweens.add({
          targets: button.led,
          alpha: 0.45,
          yoyo: true,
          repeat: -1,
          duration: 1300,
          ease: "Sine.easeInOut",
        });
      }
    }
  }

  drawAdventureCard(x, y, card, { width = 84, height = 116, interactive = false } = {}) {
    const container = this.add.container(x, y);
    if (interactive) {
      container.setSize(width, height).setInteractive({ useHandCursor: true });
    }
    const hidden = card.hidden === true;
    const isRed = RED_SUITS.has(card.suit);
    const inkColor = isRed ? "#b23b46" : "#14221d";
    const suitSymbol = SUIT_SYMBOLS[card.suit] ?? "?";
    const halfW = width / 2;
    const halfH = height / 2;

    const gfx = this.add.graphics();
    // Soft grounded shadow
    gfx.fillStyle(0x040b08, 0.58);
    gfx.fillRoundedRect(-halfW + 3, -halfH + 6, width, height, 9);

    if (hidden) {
      // Expedition Compass & Filigree Card Back
      gfx.fillStyle(0x112d28, 1);
      gfx.fillRoundedRect(-halfW, -halfH, width, height, 9);
      gfx.lineStyle(2, 0xd8b66d, 0.92);
      gfx.strokeRoundedRect(-halfW, -halfH, width, height, 9);
      gfx.fillStyle(0x174137, 1);
      gfx.fillRoundedRect(-halfW + 6, -halfH + 6, width - 12, height - 12, 6);
      gfx.lineStyle(1, 0xf3d996, 0.45);
      gfx.strokeRoundedRect(-halfW + 6, -halfH + 6, width - 12, height - 12, 6);
      gfx.lineStyle(1, 0xd8b66d, 0.16);
      for (let d = -24; d <= 24; d += 12) {
        gfx.lineBetween(-halfW + 10, d, halfW - 10, d + 18);
        gfx.lineBetween(-halfW + 10, d + 18, halfW - 10, d);
      }
      gfx.fillStyle(0x0d241f, 0.95);
      gfx.fillCircle(0, 0, 17);
      gfx.lineStyle(1.5, 0xf3d996, 0.85);
      gfx.strokeCircle(0, 0, 17);
      gfx.strokeCircle(0, 0, 12);
      container.add(gfx);
      container.add(
        this.addText(0, 0, "✦", {
          color: "#f3d996",
          fontSize: "19px",
          fontStyle: "bold",
        }).setOrigin(0.5),
      );
      container.add(this.add.circle(-halfW + 13, -halfH + 13, 2, 0xf3d996, 0.72));
      container.add(this.add.circle(halfW - 13, halfH - 13, 2, 0xf3d996, 0.72));
      return container;
    }

    // Warm ivory parchment card face
    gfx.fillStyle(0xfaf5e8, 1);
    gfx.fillRoundedRect(-halfW, -halfH, width, height, 9);
    gfx.lineStyle(2, 0xd8b66d, 0.96);
    gfx.strokeRoundedRect(-halfW, -halfH, width, height, 9);
    gfx.lineStyle(1, 0xd2c3a2, 0.72);
    gfx.strokeRoundedRect(-halfW + 5, -halfH + 5, width - 10, height - 10, 6);

    // Subtle central compass medallion behind suit
    gfx.fillStyle(0xf1e8d3, 0.88);
    gfx.fillCircle(0, 2, Math.round(width * 0.25));
    gfx.lineStyle(1, 0xd8b66d, 0.45);
    gfx.strokeCircle(0, 2, Math.round(width * 0.25));
    container.add(gfx);

    // Top-left corner index
    const cornerX = -halfW + 15;
    const cornerY = -halfH + 17;
    container.add(
      this.addText(cornerX, cornerY, card.rank, {
        color: inkColor,
        fontSize: "15px",
        fontStyle: "bold",
      }).setOrigin(0.5),
    );
    container.add(
      this.addText(cornerX, cornerY + 14, suitSymbol, {
        color: inkColor,
        fontSize: "12px",
      }).setOrigin(0.5),
    );

    // Inverted bottom-right corner index
    container.add(
      this.addText(-cornerX, -cornerY, card.rank, {
        color: inkColor,
        fontSize: "15px",
        fontStyle: "bold",
      })
        .setOrigin(0.5)
        .setAngle(180),
    );
    container.add(
      this.addText(-cornerX, -cornerY - 14, suitSymbol, {
        color: inkColor,
        fontSize: "12px",
      })
        .setOrigin(0.5)
        .setAngle(180),
    );

    // Royal crest flourish for A / K / Q / J
    if (ROYAL_RANKS.has(card.rank)) {
      container.add(
        this.addText(0, -18, "✦", {
          color: "#c5983e",
          fontSize: "11px",
        }).setOrigin(0.5),
      );
    }

    container.add(
      this.addText(0, 3, suitSymbol, {
        color: inkColor,
        fontSize: width >= 90 ? "34px" : "30px",
      }).setOrigin(0.5),
    );

    const highlightFrame = this.add.graphics();
    highlightFrame.lineStyle(3, 0x9bd1a9, 1);
    highlightFrame.strokeRoundedRect(
      -halfW - 1,
      -halfH - 1,
      width + 2,
      height + 2,
      10,
    );
    highlightFrame.setVisible(false);
    container.add(highlightFrame);
    container.highlightFrame = highlightFrame;

    const holdRibbonBg = this.add
      .rectangle(0, -halfH - 11, 64, 20, 0x163f32)
      .setStrokeStyle(1.5, 0xf3d996, 1)
      .setVisible(false);
    const holdRibbonText = this.addText(0, -halfH - 11, "HELD", {
      color: "#f3d996",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.5,
    })
      .setOrigin(0.5)
      .setVisible(false);
    container.add([holdRibbonBg, holdRibbonText]);
    container.holdRibbonBg = holdRibbonBg;
    container.holdRibbonText = holdRibbonText;

    return container;
  }

  showBlackjackState(state, finished) {
    const previousState = this.blackjackState;
    const previousHands =
      previousState?.hands ??
      (previousState ? [{ cards: previousState.player }] : []);
    const dealerRevealIndex = finished
      ? (previousState?.dealer?.findIndex((card) => card.hidden === true) ?? -1)
      : -1;
    this.cardObjects.forEach((card) => card.destroy(true));
    this.cardObjects = [];
    this.dealSequence = 0;

    const dealerScore = scoreVisibleCards(state.dealer);
    const dealerLabel = dealerScore.hasHidden
      ? `DEALER  ·  ${dealerScore.total}+?`
      : `DEALER  ·  ${dealerScore.total}${dealerScore.total > 21 ? " BUST" : ""}`;
    this.dealerScoreBadge?.setText(dealerLabel);

    this.drawHand(state.dealer, 120, 360, {
      animateFromIndex: previousState ? previousState.dealer.length : 0,
      revealIndex: dealerRevealIndex,
      maxSpan: 340,
      maxSpacing: 76,
    });
    const hands = state.hands ?? [{ cards: state.player }];
    if (hands.length === 1) {
      const handTotal = hands[0].total ?? scoreVisibleCards(hands[0].cards).total;
      this.playerScoreBadge?.setVisible(true);
      this.playerScoreBadge?.setText(
        `EXPEDITION HAND  ·  ${handTotal}${handTotal === 21 && hands[0].cards.length === 2 ? " BLACKJACK!" : handTotal > 21 ? " BUST" : ""}`,
      );
      this.drawHand(hands[0].cards, 298, 360, {
        animateFromIndex: previousHands[0]?.cards.length ?? 0,
        maxSpan: 340,
        maxSpacing: 76,
      });
    } else {
      this.playerScoreBadge?.setVisible(false);
      hands.forEach((hand, index) => {
        const bayX = index === 0 ? 235 : 485;
        const activeBay = index === state.activeHandIndex && !finished;
        const bay = this.add.graphics();
        bay.lineStyle(activeBay ? 2 : 1, activeBay ? 0x9bd1a9 : 0xd8b66d, activeBay ? 0.9 : 0.3);
        bay.strokeRoundedRect(bayX - 115, 236, 230, 124, 12);
        this.cardObjects.push(bay);

        this.drawHand(hand.cards, 304, bayX, {
          animateFromIndex: previousHands[index]?.cards.length ?? 0,
          maxSpan: 145,
          maxSpacing: 52,
          cardWidth: 74,
          cardHeight: 102,
        });
        const total = hand.total ?? scoreVisibleCards(hand.cards).total;
        const suffix = finished && hand.outcome
          ? ` · ${hand.outcome.toUpperCase()}`
          : activeBay
            ? " · PLAYING"
            : "";
        const label = this.addText(
          bayX,
          246,
          `HAND ${index + 1} · ${total}${suffix}`,
          {
            color: activeBay ? "#9bd1a9" : "#f3d996",
            fontSize: "10px",
            fontStyle: "bold",
            letterSpacing: 1,
          },
        ).setOrigin(0.5);
        this.cardObjects.push(label);
      });
    }
    this.blackjackState = state;
    blackjackActive = !finished;
    if (finished) {
      const outcomes = {
        blackjack: "Blackjack! You win 3:2.",
        win: "You win!",
        lose: "Dealer wins this hand.",
        bust: "Bust — dealer wins.",
        push: "Push — your bet is returned.",
        multiple: "Split hands settled — check each bay.",
      };
      this.statusText.setText(outcomes[state.outcome] ?? "Hand complete.");
      this.setActionButtons(false);
    } else {
      this.statusText.setText(
        hands.length > 1
          ? `Hand ${state.activeHandIndex + 1} of ${hands.length} — choose an action.`
          : "Your move — hit, stand, split, or double.",
      );
      this.setActionButtons(state.legalActions ?? ["hit", "stand"]);
    }
    gameAccessibleStatus.textContent = `Dealer: ${describeCards(state.dealer)}. Player: ${hands.map((hand) => describeCards(hand.cards)).join("; ")}. ${finished ? this.statusText.text : "Choose an available action."}`;
    updateConnection(socket.connected);
  }

  drawHand(
    cards,
    y,
    centerX = 360,
    {
      animateFromIndex = 0,
      revealIndex = -1,
      maxSpan = 340,
      maxSpacing = 76,
      cardWidth = 84,
      cardHeight = 116,
    } = {},
  ) {
    const spacing =
      cards.length > 1 ? Math.min(maxSpacing, maxSpan / (cards.length - 1)) : 0;
    const startX = centerX - ((cards.length - 1) * spacing) / 2;
    cards.forEach((card, index) => {
      const x = startX + index * spacing;
      const container = this.drawAdventureCard(x, y, card, {
        width: cardWidth,
        height: cardHeight,
      });
      this.cardObjects.push(container);
      const animateCard = index >= animateFromIndex || index === revealIndex;
      if (!REDUCE_MOTION && animateCard) {
        const reveal = index === revealIndex;
        container.setAlpha(0);
        container.setY(y - 10);
        container.setScale(reveal ? 0.06 : 0.78, 1.04);
        this.tweens.add({
          targets: container,
          alpha: 1,
          y,
          scaleX: 1,
          scaleY: 1,
          duration: 320,
          delay: this.dealSequence * 100,
          ease: "Back.Out",
          easeParams: [1.15],
          onStart: () => void playCue(reveal ? "card-reveal" : "card"),
        });
        this.dealSequence += 1;
      }
    });
  }

  setPokerControls(enabled) {
    if (!this.pokerDrawButton) return;
    this.pokerDrawButton.background.input.enabled = enabled;
    this.pokerDrawButton.background.setAlpha(enabled ? 1 : 0.45);
    this.pokerDrawButton.text.setAlpha(enabled ? 1 : 0.45);
    this.tweens.killTweensOf(this.pokerDrawButton.led);
    this.pokerDrawButton.led.setAlpha(enabled ? 0.85 : 0.25);
    if (enabled && !REDUCE_MOTION) {
      this.tweens.add({
        targets: this.pokerDrawButton.led,
        alpha: 0.45,
        yoyo: true,
        repeat: -1,
        duration: 1300,
        ease: "Sine.easeInOut",
      });
    }
  }

  togglePokerCard(index) {
    if (!pokerActive || pendingRequestId) return;
    if (this.heldPokerCards.has(index)) this.heldPokerCards.delete(index);
    else this.heldPokerCards.add(index);
    const held = this.heldPokerCards.has(index);
    const container = this.pokerCards[index];
    container?.highlightFrame?.setVisible(held);
    container?.holdRibbonBg?.setVisible(held);
    container?.holdRibbonText?.setVisible(held);
    const targetY = held ? 236 : 252;
    if (!REDUCE_MOTION && container) {
      this.tweens.add({
        targets: container,
        y: targetY,
        duration: 140,
        ease: "Sine.easeOut",
      });
    } else if (container) {
      container.y = targetY;
    }
    const accessibleButton = pokerCardControls.querySelector(
      `[data-card-index="${index}"]`,
    );
    accessibleButton?.setAttribute("aria-pressed", String(held));
  }

  highlightPokerTier(outcome) {
    for (const [tier, text] of this.pokerPaytableRows.entries()) {
      const won = tier === outcome;
      text.setColor(won ? "#ffe295" : "#d4dfd8");
      text.setScale(won ? 1.08 : 1);
    }
  }

  showVideoPokerState(state, outcome) {
    this.pokerCards.forEach((card) => card.destroy(true));
    this.pokerCards = [];
    this.heldPokerCards.clear();
    this.highlightPokerTier(outcome);
    const cards = state.cards ?? [];
    const spacing = 112;
    const startX = 360 - ((cards.length - 1) * spacing) / 2;
    const canDraw = state.status === "draw";
    cards.forEach((card, index) => {
      const x = startX + index * spacing;
      const container = this.drawAdventureCard(x, 252, card, {
        width: 92,
        height: 128,
        interactive: canDraw,
      });
      if (canDraw) {
        container.on("pointerdown", () => {
          this.togglePokerCard(index);
        });
        container.on("pointerover", () => {
          if (!this.heldPokerCards.has(index) && !REDUCE_MOTION) {
            this.tweens.add({
              targets: container,
              y: 246,
              duration: 90,
              ease: "Sine.easeOut",
            });
          }
        });
        container.on("pointerout", () => {
          if (!this.heldPokerCards.has(index) && !REDUCE_MOTION) {
            this.tweens.add({
              targets: container,
              y: 252,
              duration: 90,
              ease: "Sine.easeOut",
            });
          }
        });
      }
      this.pokerCards.push(container);
      if (!REDUCE_MOTION) {
        container.setAlpha(0);
        container.setY(242);
        this.tweens.add({
          targets: container,
          alpha: 1,
          y: 252,
          duration: 220,
          delay: index * 55,
          ease: "Back.Out",
        });
      }
    });
    pokerCardControls.replaceChildren(
      ...cards.map((card, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.cardIndex = String(index);
        button.textContent = `Hold ${index + 1}: ${card.rank} ${SUIT_SYMBOLS[card.suit] ?? ""}`;
        button.setAttribute(
          "aria-label",
          `Hold card ${index + 1}, ${describeCards([card])}`,
        );
        button.setAttribute("aria-pressed", "false");
        button.addEventListener("click", () => this.togglePokerCard(index));
        return button;
      }),
    );
    this.pokerStatus.setText(
      canDraw
        ? "Tap cards to hold, then draw replacements."
        : outcome && outcome !== "No Win"
          ? `${outcome}! Expedition reward claimed.`
          : "Hand complete — deal again for a new quest.",
    );
    this.setPokerControls(canDraw);
    gameAccessibleStatus.textContent = cards.length
      ? `Video Poker hand: ${describeCards(cards)}. ${canDraw ? "Choose cards to hold, then draw." : "Hand complete."}`
      : "Video Poker is ready to deal.";
    updateConnection(socket.connected);
  }

  stopSlotSpinTimers(column) {
    const columns =
      column === undefined ? this.reelSpinTimers.keys() : [column];
    for (const index of columns) {
      this.reelSpinTimers[index]?.forEach((timer) => timer.remove());
      this.reelSpinTimers[index] = [];
      this.reelTexts
        .slice(index * 3, index * 3 + 3)
        .forEach((symbol) => this.tweens.killTweensOf(symbol));
    }
  }

  startSpin() {
    this.stopSlotSpinTimers();
    this.stopTimers.forEach((timer) => timer.remove());
    this.stopTimers = [];
    this.stoppedColumns = new Set();
    this.queuedManualStops = new Set();
    this.pendingSlotResult = undefined;
    this.pendingSlotComplete = undefined;
    this.pendingSlotIsWin = false;
    this.slotFinalized = false;
    this.reelSymbolIndexes = Array.from({ length: 5 }, () => 0);
    this.reelSpinTimers = Array.from({ length: 5 }, () => []);
    this.slotWinLights.forEach((light) => {
      this.tweens.killTweensOf(light);
      light.setAlpha(1).setScale(1).setFillStyle(SLOT_THEME.glow, 0.18);
    });
    this.slotLineGraphics?.clear();
    this.bonusCellTexts.forEach((symbol) =>
      symbol.setTexture("slot-symbol-question"),
    );
    this.bonusCellFrames.forEach((frame) =>
      frame.setStrokeStyle(1, SLOT_THEME.trim, 0.68),
    );
    this.slotMascotStatus?.setText("TAP REELS");
    this.slots3d?.start();
    if (typeof syncSlotStopControls === "function") {
      syncSlotStopControls({
        visible: true,
        spinning: !REDUCE_MOTION,
        stoppedSet: this.stoppedColumns,
      });
    }
    void playCue("spin");
    if (REDUCE_MOTION) return;
    this.slotFrames.forEach((frame, index) => {
      this.tweens.killTweensOf(frame);
      frame.setScale(1);
      frame.setStrokeStyle(2, 0xf3d996, 0.9);
      this.tweens.add({
        targets: frame,
        alpha: 0.65,
        yoyo: true,
        repeat: -1,
        duration: 180 + Math.floor(index / 3) * 55,
        ease: "Sine.easeInOut",
      });
    });
    const symbols = Object.keys(SLOT_SYMBOL_TEXTURES);
    for (let column = 0; column < 5; column += 1) {
      const startTimer = this.time.delayedCall(column * 72, () => {
        const reelTimer = this.time.addEvent({
          delay: 110 + column * 8,
          loop: true,
          callback: () => {
            const symbolIndex =
              (this.reelSymbolIndexes[column] + 1) % symbols.length;
            this.reelSymbolIndexes[column] = symbolIndex;
            this.reelTexts
              .slice(column * 3, column * 3 + 3)
              .forEach((text, row) => {
                const baseY = [137, 204, 271][row];
                const symbol =
                  symbols[(symbolIndex + column * 2 + row) % symbols.length];
                this.tweens.killTweensOf(text);
                text.setTexture(
                  SLOT_SYMBOL_TEXTURES[symbol] ?? "slot-symbol-question",
                );
                text.setAlpha(0.62 + column * 0.07);
                text.setDisplaySize(this.mode === "slots-3d" ? 58 : 52, 56);
                text.angle = this.mode === "slots-3d" ? (row - 1) * 2 : 0;
                text.y = baseY - 12;
                this.tweens.add({
                  targets: text,
                  y: baseY + 12,
                  duration: 110 + column * 8,
                  ease: "Linear",
                });
              });
          },
        });
        this.reelSpinTimers[column].push(reelTimer);
      });
      this.reelSpinTimers[column].push(startTimer);
    }
  }

  manualStopColumn(column) {
    if (REDUCE_MOTION || column < 0 || column > 4) return false;
    this.stoppedColumns ??= new Set();
    this.queuedManualStops ??= new Set();
    if (this.stoppedColumns.has(column)) return false;
    if (!this.pendingSlotResult) {
      this.queuedManualStops.add(column);
      void playCue("ui");
      return true;
    }
    this.stopTimers[column]?.remove?.();
    this.stopColumnNow(column, true);
    return true;
  }

  manualStopNextColumn() {
    this.stoppedColumns ??= new Set();
    for (let col = 0; col < 5; col += 1) {
      if (!this.stoppedColumns.has(col)) {
        return this.manualStopColumn(col);
      }
    }
    return false;
  }

  slamAllColumns() {
    if (REDUCE_MOTION || !this.pendingSlotResult) return false;
    this.stoppedColumns ??= new Set();
    let stoppedAny = false;
    for (let col = 0; col < 5; col += 1) {
      if (!this.stoppedColumns.has(col)) {
        this.stopTimers[col]?.remove?.();
        this.stopColumnNow(col, true);
        stoppedAny = true;
      }
    }
    return stoppedAny;
  }

  stopColumnNow(column, _isManual = false) {
    const result = this.pendingSlotResult;
    if (!result) return;
    this.stoppedColumns ??= new Set();
    if (this.stoppedColumns.has(column)) return;
    this.stoppedColumns.add(column);
    this.stopTimers[column]?.remove?.();

    this.stopSlotSpinTimers(column);
    this.slots3d?.settle(column, result.reels[column]);
    result.reels[column].forEach((symbol, row) => {
      const index = column * 3 + row;
      this.reelTexts[index].setTexture(
        SLOT_SYMBOL_TEXTURES[symbol] ?? "slot-symbol-question",
      );
      this.reelTexts[index].setAlpha(1);
      this.reelTexts[index].setDisplaySize(
        this.mode === "slots-3d" ? 58 : 52,
        52,
      );
      this.reelTexts[index].angle =
        this.mode === "slots-3d" ? (row - 1) * 2 : 0;
      this.reelTexts[index].y = [137, 204, 271][row];
    });
    this.slotFrames.slice(column * 3, column * 3 + 3).forEach((frame) => {
      this.tweens.killTweensOf(frame);
      frame.setAlpha(1).setStrokeStyle(3, SLOT_THEME.glow, 1);
      if (!REDUCE_MOTION) {
        this.tweens.add({
          targets: frame,
          alpha: { from: 0.45, to: 1 },
          duration: 130,
          ease: "Sine.easeOut",
        });
      }
    });
    void playCue("reel-tick", {
      pitch: column === 4 ? 0.82 : 1 + column * 0.08,
    });
    if (typeof syncSlotStopControls === "function") {
      syncSlotStopControls({
        visible: true,
        spinning: this.stoppedColumns.size < result.reels.length,
        stoppedSet: this.stoppedColumns,
      });
    }

    const targets = this.reelTexts.slice(column * 3, column * 3 + 3);
    const basePositions = targets.map((text) => text.y);
    const completeBounce = () => {
      if (this.stoppedColumns.size >= result.reels.length) {
        this.finalizeSlotReveal();
      }
    };
    const animateOffset = (offset, duration, ease, onComplete) => {
      this.tweens.addCounter({
        from: 0,
        to: offset,
        duration,
        ease,
        onUpdate: (tween) => {
          const shift = tween.getValue();
          targets.forEach((text, row) => {
            text.y = basePositions[row] + shift;
          });
        },
        onComplete,
      });
    };
    animateOffset(12, 100, "Sine.easeOut", () => {
      animateOffset(-6, 90, "Back.easeOut", () => {
        animateOffset(0, 155, "Back.easeOut", completeBounce);
      });
    });
  }

  finalizeSlotReveal() {
    if (this.slotFinalized || !this.pendingSlotResult) return;
    this.slotFinalized = true;
    const result = this.pendingSlotResult;
    const complete = this.pendingSlotComplete ?? (() => {});
    const isNetWin = this.pendingSlotIsWin;

    if (typeof syncSlotStopControls === "function") {
      syncSlotStopControls({
        visible: true,
        spinning: false,
        stoppedSet: this.stoppedColumns,
      });
    }
    this.slots3d?.highlight(result.paylines);
    const graphics = this.slotLineGraphics;
    const theme = SLOT_THEME;
    const winningFrames = new Set();
    result.paylines.forEach((win) => {
      graphics.lineStyle(3, theme.glow, 0.95);
      for (let column = 0; column < win.symbols - 1; column += 1) {
        winningFrames.add(column * 3 + win.rows[column]);
        winningFrames.add((column + 1) * 3 + win.rows[column + 1]);
        graphics.lineBetween(
          130 + column * 115,
          137 + win.rows[column] * 67,
          130 + (column + 1) * 115,
          137 + win.rows[column + 1] * 67,
        );
      }
    });
    if (
      !REDUCE_MOTION &&
      (result.paylines.length || result.bonusPayout > 0)
    ) {
      const lights = this.slotWinLights;
      lights.forEach((light) => light.setFillStyle(theme.glow, 0.82));
      this.tweens.add({
        targets: [
          ...lights,
          ...[...winningFrames].map((index) => this.slotFrames[index]),
        ],
        alpha: { from: 0.42, to: 1 },
        scale: { from: 0.92, to: 1.12 },
        duration: 360,
        yoyo: true,
        repeat: 2,
        ease: "Sine.easeInOut",
        onComplete: () => {
          lights.forEach((light) =>
            light.setAlpha(1).setScale(1).setFillStyle(theme.glow, 0.18),
          );
          winningFrames.forEach((index) =>
            this.slotFrames[index].setAlpha(1).setScale(1),
          );
        },
      });
    }

    if (isNetWin || result.bonusPayout > 0) {
      const renderEffects =
        typeof effectsLevel === "number" ? effectsLevel : 1;
      if (!REDUCE_MOTION && renderEffects > 0) {
        this.cameras?.main?.shake?.(
          180,
          (isNetWin ? 0.003 : 0.0018) * Math.max(0.35, renderEffects),
          true,
        );
        this.cameras?.main?.flash?.(110, 240, 218, 150, false);
      }
    }
    if (isNetWin)
      this.emitWinEffects(
        !(result.bonusPayout > 0 || result.fortuneWheel?.triggered),
      );
    presentBonus(result);
    this.slotMascotStatus?.setText(
      result.bonusLines.length
        ? "PUZZLE!"
        : isNetWin
          ? "GREAT HIT!"
          : "THANKS!",
    );
    if (!REDUCE_MOTION && (isNetWin || result.bonusPayout > 0)) {
      this.tweens.add({
        targets: this.slotMascotHalo,
        scale: 1.16,
        yoyo: true,
        duration: 180,
        repeat: 1,
      });
    }
    this.showFortuneWheel(result.fortuneWheel, complete);
  }

  showResult(result, complete, isNetWin = false) {
    this.stopTimers.forEach((timer) => timer.remove());
    this.slotLineGraphics?.clear();
    this.stoppedColumns = new Set();
    this.slotFinalized = false;
    this.pendingSlotResult = result;
    this.pendingSlotComplete = complete;
    this.pendingSlotIsWin = isNetWin;

    result.bonusGrid.forEach((row, rowIndex) =>
      row.forEach((symbol, columnIndex) => {
        const index = rowIndex * 3 + columnIndex;
        const completed =
          result.bonusLines.includes(`row-${rowIndex + 1}`) ||
          result.bonusLines.includes(`column-${columnIndex + 1}`);
        this.bonusCellTexts[index].setTexture(
          SLOT_SYMBOL_TEXTURES[symbol] ?? "slot-symbol-question",
        );
        this.bonusCellTexts[index].setAlpha(completed ? 1 : 0.72);
        this.bonusCellTexts[index].setDisplaySize(
          completed ? 16 : 13,
          completed ? 16 : 13,
        );
        this.bonusCellFrames[index].setStrokeStyle(
          completed ? 2 : 1,
          completed ? SLOT_THEME.glow : SLOT_THEME.trim,
          completed ? 1 : 0.68,
        );
      }),
    );

    if (REDUCE_MOTION) {
      result.reels.forEach((colSymbols, column) => {
        this.stopSlotSpinTimers(column);
        this.slots3d?.settle(column, colSymbols);
        colSymbols.forEach((symbol, row) => {
          const index = column * 3 + row;
          this.reelTexts[index].setTexture(
            SLOT_SYMBOL_TEXTURES[symbol] ?? "slot-symbol-question",
          );
          this.reelTexts[index].setAlpha(1);
          this.reelTexts[index].setDisplaySize(
            this.mode === "slots-3d" ? 58 : 52,
            52,
          );
          this.reelTexts[index].angle =
            this.mode === "slots-3d" ? (row - 1) * 2 : 0;
          this.reelTexts[index].y = [137, 204, 271][row];
        });
        this.stoppedColumns.add(column);
      });
      this.finalizeSlotReveal();
      return;
    }

    const queued = this.queuedManualStops ?? new Set();
    this.stopTimers = result.reels.map((_, column) =>
      this.time.delayedCall(
        queued.has(column) ? 220 : 1650 + column * 520,
        () => this.stopColumnNow(column, queued.has(column)),
      ),
    );
  }

  showFortuneWheel(wheelResult, complete) {
    if (!wheelResult?.triggered) {
      complete();
      return;
    }
    if (REDUCE_MOTION) {
      presentFortuneAward(wheelResult);
      complete();
      return;
    }
    const values = [1, 2, 3, 5, 8, 10];
    const overlay = this.add.container(360, 220);
    this.fortuneOverlay = overlay;
    const backdrop = this.add.rectangle(0, 0, 720, 440, 0x080705, 0.94);
    const title = this.addText(0, -184, "FORTUNE WHEEL BONUS", {
      color: "#f6dda0",
      fontSize: "19px",
      fontStyle: "bold",
    }).setOrigin(0.5);
    const label = this.addText(0, 173, "Revealing the server-selected award…", {
      color: "#f6dda0",
      fontSize: "13px",
    }).setOrigin(0.5);
    const wheel = this.add.container(0, -4);
    const graphics = this.add.graphics();
    const slice = Math.PI / 3;
    values.forEach((value, index) => {
      const angle = -Math.PI / 2 + index * slice;
      graphics.fillStyle(index % 2 ? 0x6a4621 : 0xb28b4b, 1);
      graphics.slice(0, 0, 132, angle - slice / 2, angle + slice / 2, false);
      graphics.fillPath();
      graphics.lineStyle(2, 0xf6dda0, 0.7);
      graphics.strokePath();
      const text = this.addText(
        Math.cos(angle) * 92,
        Math.sin(angle) * 92,
        `${value}×`,
        {
          color: "#fff5d5",
          fontSize: "18px",
          fontStyle: "bold",
        },
      ).setOrigin(0.5);
      wheel.add(text);
    });
    graphics.lineStyle(5, 0xf6dda0, 1);
    graphics.strokeCircle(0, 0, 132);
    wheel.addAt(graphics, 0);
    const pointer = this.add.graphics();
    pointer.fillStyle(0xffe6a4, 1);
    pointer.fillTriangle(0, -124, -13, -154, 13, -154);
    overlay.add([backdrop, title, wheel, pointer, label]);
    this.tweens.add({
      targets: wheel,
      rotation: Math.PI * 8 - wheelResult.index * slice,
      duration: 3400,
      ease: "Cubic.easeOut",
      onComplete: () => {
        label.setText(
          `${wheelResult.multiplier}× line bet · ${wheelResult.payout} credits`,
        );
        presentFortuneAward(wheelResult);
        this.time.delayedCall(2600, () => {
          overlay.destroy();
          this.fortuneOverlay = undefined;
          complete();
        });
      },
    });
  }

  emitWinEffects(playSound = true) {
    const renderEffects = typeof effectsLevel === "number" ? effectsLevel : 1;
    if (playSound) void playCue("win");
    triggerPageCelebration();
    takeoverFx.triggerTakeover({
      preset: "win",
      intensity: 0.9,
      durationMs: 3200,
    });
    if (REDUCE_MOTION || renderEffects <= 0) return;
    gameContainer.classList.remove("win-vignette");
    void gameContainer.offsetWidth;
    gameContainer.classList.add("win-vignette");
    gameContainer.addEventListener(
      "animationend",
      () => {
        gameContainer.classList.remove("win-vignette");
      },
      { once: true },
    );
    const center = {
      x: (this.logicalWidth ?? 360) / 2,
      y: (this.logicalHeight ?? 440) / 2,
    };
    const particles = this.add.particles(center.x, center.y, "win-spark", {
      speed: { min: 60, max: 150 },
      angle: { min: 200, max: 340 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xaa8c2c, 0xe6c77e, 0x4c8b62, 0xf4f1e8],
      lifespan: 850,
      gravityY: 80,
      emitting: false,
    });
    particles.explode(Math.max(6, Math.round(10 + 12 * renderEffects)));
    const coins = this.add.particles(
      (this.logicalWidth ?? 360) / 2,
      (this.logicalHeight ?? 440) - 14,
      "win-coin",
      {
        speed: { min: 110, max: 230 },
        angle: { min: 245, max: 295 },
        gravityY: 420,
        scale: { start: 0.62, end: 0.2 },
        alpha: { start: 0.95, end: 0 },
        rotate: { start: 0, end: 540 },
        lifespan: 1100,
        blendMode: Phaser.BlendModes.ADD,
        emitting: false,
      },
    );
    coins.explode(Math.max(3, Math.round(4 + 7 * renderEffects)));
    const halo = this.add.circle(center.x, center.y, 22, SLOT_THEME.glow, 0.35);
    halo.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: halo,
      scale: 8,
      alpha: 0,
      duration: 650,
      ease: "Cubic.easeOut",
      onComplete: () => halo.destroy(),
    });
    this.time.delayedCall(1250, () => {
      particles.destroy();
      coins.destroy();
    });
  }

  startRouletteSpin() {
    this.rouletteSpinTween?.stop();
    this.rouletteBallTween?.stop();
    this.rouletteStatus.setText("The server is spinning the wheel…");
    void playCue("spin");
    if (REDUCE_MOTION) return;
    const cx = this.rouletteCenterX ?? 224;
    const cy = this.rouletteCenterY ?? 226;
    this.lastRouletteTick = undefined;
    this.lastRouletteRotation = undefined;
    this.rouletteBallMotion.angle = -Math.PI / 2;
    this.rouletteBallMotion.radius = 144;
    this.rouletteBall.setPosition(cx, cy - 144);
    if (!REDUCE_MOTION) {
      this.rouletteBallTween = this.tweens.add({
        targets: this.rouletteBallMotion,
        angle: (Math.PI * 3) / 2,
        duration: 1050,
        repeat: -1,
        onUpdate: () => this.updateRouletteBall(),
      });
    }
    this.rouletteSpinTween = this.tweens.add({
      targets: this.rouletteWheel,
      rotation: this.rouletteWheel.rotation + Math.PI * 2,
      duration: 2400,
      ease: "Cubic.easeInOut",
      repeat: -1,
      onUpdate: (tween) => this.playRouletteTicks(tween.targets[0].rotation),
    });
  }

  playRouletteTicks(rotation) {
    const pocketAngle = (Math.PI * 2) / ROULETTE_SEQUENCE.length;
    const pocket = Math.floor(rotation / pocketAngle);
    const previousRotation = this.lastRouletteRotation;
    this.lastRouletteRotation = rotation;
    if (this.lastRouletteTick === undefined || pocket < this.lastRouletteTick) {
      this.lastRouletteTick = pocket;
      return;
    }
    const crossedPockets = pocket - this.lastRouletteTick;
    if (crossedPockets > 0) {
      const angularSpeed =
        previousRotation === undefined
          ? 1
          : (Math.abs(rotation - previousRotation) / pocketAngle) * 4;
      for (let tick = 0; tick < Math.min(crossedPockets, 2); tick += 1)
        playRouletteTick(angularSpeed);
      this.lastRouletteTick = pocket;
    }
  }

  updateRouletteBall() {
    const cx = this.rouletteCenterX ?? 224;
    const cy = this.rouletteCenterY ?? 226;
    const { angle, radius } = this.rouletteBallMotion;
    this.rouletteBall.setPosition(
      cx + Math.cos(angle) * radius,
      cy + Math.sin(angle) * radius,
    );
  }

  showRouletteResult(number, complete) {
    this.rouletteSpinTween?.stop();
    this.rouletteBallTween?.stop();
    const slice = (Math.PI * 2) / ROULETTE_SEQUENCE.length;
    const index = ROULETTE_SEQUENCE.indexOf(number);
    const desiredRotation = -index * slice;
    const currentRotation = this.rouletteWheel.rotation;
    const delta = (desiredRotation - currentRotation) % (Math.PI * 2);
    const clockwiseDelta = (delta + Math.PI * 2) % (Math.PI * 2);
    const targetRotation = currentRotation + Math.PI * 2 + clockwiseDelta;

    if (REDUCE_MOTION) {
      this.rouletteWheel.rotation = desiredRotation;
      this.rouletteBallMotion.angle = -Math.PI / 2;
      this.rouletteBallMotion.radius = 124;
      this.updateRouletteBall();
      this.rouletteStatus.setText(`Winning number: ${number}`);
      complete();
      return;
    }

    this.rouletteSpinTween = this.tweens.add({
      targets: this.rouletteWheel,
      rotation: targetRotation,
      duration: 3600,
      ease: "Cubic.easeOut",
      onUpdate: (tween) => this.playRouletteTicks(tween.targets[0].rotation),
      onComplete: () => {
        this.rouletteWheel.rotation = desiredRotation;
        this.rouletteStatus.setText(`Winning number: ${number}`);
        complete();
      },
    });
    const startAngle = this.rouletteBallMotion.angle;
    this.rouletteBallTween = this.tweens.add({
      targets: this.rouletteBallMotion,
      angle: startAngle + Math.PI * 4,
      radius: 124,
      duration: 3600,
      ease: "Cubic.easeOut",
      onUpdate: () => this.updateRouletteBall(),
      onComplete: () => {
        this.rouletteBallMotion.angle = -Math.PI / 2;
        this.rouletteBallMotion.radius = 124;
        this.updateRouletteBall();
      },
    });
  }

  celebrateRouletteWin() {
    this.emitWinEffects();
    this.rouletteWheel.setAlpha(1);
  }
}

function finishPendingRequest() {
  pendingRequestId = undefined;
  updateConnection(socket.connected);
}

function syncGalleryCards() {
  for (const card of tableGalleryCards) {
    const game = card.dataset.galleryGame;
    const category = card.dataset.tableCategory;
    const matchesFilter =
      activeGalleryFilter === "all" || category === activeGalleryFilter;
    card.hidden = !matchesFilter;
    const paused = disabledLobbyGames.has(game);
    const activeHand =
      (game === "blackjack" && blackjackActive) ||
      (game === "poker" && pokerActive);
    card.classList.toggle("is-paused", paused);
    card.classList.toggle("is-active-hand", activeHand);
    card.disabled = paused;
    const cta = card.querySelector(".table-card-cta");
    if (cta) {
      cta.textContent = paused
        ? "Paused"
        : activeHand
          ? "Resume Hand →"
          : "Enter Table →";
    }
  }
  if (tableGalleryStatus) {
    if (disabledLobbyGames.size > 0) {
      tableGalleryStatus.textContent =
        "Some tables are temporarily paused by the operator";
    } else if (blackjackActive || pokerActive) {
      tableGalleryStatus.textContent =
        "Active hand in play · Select your table to resume";
    } else {
      tableGalleryStatus.textContent =
        "Server-settled demo play · 1–100 cr limits";
    }
  }
}

function setGalleryFilter(filter) {
  activeGalleryFilter = filter || "all";
  for (const tab of tableFilterTabs) {
    const active = tab.dataset.tableFilter === activeGalleryFilter;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  }
  syncGalleryCards();
}

function syncRoomView(view, { pushHistory = false, updateUrl = true } = {}) {
  roomView = view === "stage" ? "stage" : "gallery";
  document.body.dataset.roomView = roomView;
  if (tableGalleryView) tableGalleryView.hidden = roomView !== "gallery";
  if (tableStageView) tableStageView.hidden = roomView !== "stage";
  syncGalleryCards();
  if (roomView === "stage") {
    syncGameModeUI(currentMode);
    updateConnection(socket.connected);
    window.requestAnimationFrame(() => {
      loungeScene?.scale?.refresh();
      window.dispatchEvent(new Event("resize"));
    });
    window.setTimeout(() => loungeScene?.scale?.refresh(), 80);
  }
  if (updateUrl) {
    updateGameUrl({ push: pushHistory });
  }
}

function enterTableGame(mode, { pushHistory = true } = {}) {
  if (!GAME_MODES.includes(mode) || pendingRequestId) return;
  if (disabledLobbyGames.has(mode)) {
    if (tableGalleryStatus) {
      tableGalleryStatus.textContent =
        "This table is currently paused by the operator.";
    }
    return;
  }
  if (
    (blackjackActive && mode !== "blackjack") ||
    (pokerActive && mode !== "poker")
  ) {
    const activeTable = blackjackActive ? "blackjack" : "poker";
    if (loungeScene) {
      if (currentMode !== activeTable) setMode(activeTable);
      else syncGameModeUI(activeTable);
    }
    syncRoomView("stage", { pushHistory });
    resultDisplay.className = "result loss";
    resultDisplay.textContent =
      "Finish your active hand before switching to another table.";
    return;
  }
  const switching = mode !== currentMode;
  currentMode = mode;
  if (isSlotMode(mode)) lastSlotMode = mode;
  if (loungeScene) {
    if (switching) {
      bonusDisplay.hidden = true;
      bonusMusicUntil = 0;
      loungeScene.setMode(mode);
    }
    betInput.disabled =
      (blackjackActive && mode === "blackjack") ||
      (pokerActive && mode === "poker");
  }
  syncRoomView("stage", { pushHistory });
  if (blackjackActive && mode === "blackjack") {
    resultDisplay.className = "result";
    resultDisplay.textContent = "Your turn. Choose an available action.";
    spinLabel.textContent = "Hand in play";
  } else if (pokerActive && mode === "poker") {
    resultDisplay.className = "result";
    resultDisplay.textContent = "Choose cards to hold, then draw.";
    spinLabel.textContent = "Draw";
  }
  window.scrollTo({ top: 0, behavior: REDUCE_MOTION ? "auto" : "smooth" });
  void playCue("ui");
}

function returnToTableGallery({ pushHistory = true } = {}) {
  if (pendingRequestId) return;
  syncRoomView("gallery", { pushHistory });
  window.scrollTo({ top: 0, behavior: REDUCE_MOTION ? "auto" : "smooth" });
  void playCue("ui");
}

function setMode(mode) {
  if (
    !GAME_MODES.includes(mode) ||
    pendingRequestId ||
    blackjackActive ||
    pokerActive ||
    mode === currentMode ||
    !loungeScene
  )
    return;
  currentMode = mode;
  if (isSlotMode(mode)) lastSlotMode = mode;
  bonusDisplay.hidden = true;
  bonusMusicUntil = 0;
  syncGameModeUI(mode);
  betInput.disabled = false;
  loungeScene.setMode(mode);
  updateConnection(socket.connected);
  updateGameUrl();
}

function updateGameUrl({ push = false } = {}) {
  const url = new URL(window.location.href);
  if (typeof roomView !== "undefined" && roomView === "gallery") {
    url.searchParams.delete("game");
    url.searchParams.delete("wheel");
    url.hash = "";
  } else {
    url.searchParams.set("game", isSlotMode(currentMode) ? "slots" : currentMode);
    if (isSlotMode(currentMode) && slotWheelEnabled)
      url.searchParams.set("wheel", "1");
    else url.searchParams.delete("wheel");
  }
  if (push) {
    window.history.pushState({ roomView: typeof roomView !== "undefined" ? roomView : "stage", game: currentMode }, "", url);
  } else {
    window.history.replaceState(window.history.state, "", url);
  }
}

function requestBlackjackAction(action) {
  if (!socket.connected || pendingRequestId || !blackjackActive) return;
  pendingRequestId = crypto.randomUUID();
  loungeScene.setActionButtons(false);
  updateConnection(true);
  resultDisplay.className = "result";
  resultDisplay.textContent =
    action === "hit"
      ? "The server is dealing a card…"
      : "The server is playing the dealer hand…";
  socket.emit("blackjack_action", { action, requestId: pendingRequestId });
}

function requestVideoPokerDraw() {
  if (!socket.connected || pendingRequestId || !pokerActive) return;
  pendingRequestId = crypto.randomUUID();
  loungeScene.setPokerControls(false);
  updateConnection(true);
  resultDisplay.className = "result";
  resultDisplay.textContent = "The server is drawing your replacement cards…";
  socket.emit("video_poker_draw", {
    holds: [...loungeScene.heldPokerCards],
    requestId: pendingRequestId,
  });
}

function applyVideoPokerStart(response) {
  if (response.requestId && response.requestId !== pendingRequestId) return;
  pendingRequestId = undefined;
  if (!pokerActive && currentMode !== "poker") setMode("poker");
  pokerActive = true;
  loungeScene.showVideoPokerState(response.state);
  void playCue("deal", { count: 5 });
  resultDisplay.className = "result";
  resultDisplay.textContent = "Choose cards to hold, then draw.";
  spinLabel.textContent = "Draw";
  betInput.disabled = true;
  updateConnection(socket.connected);
  syncGalleryCards();
}

function applyVideoPokerResult(response) {
  if (response.requestId !== pendingRequestId) return;
  pendingRequestId = undefined;
  pokerActive = false;
  loungeScene.showVideoPokerState(response.state, response.outcome);
  resultDisplay.className = response.net > 0 ? "result win" : "result";
  const achievements = response.newAchievements?.length
    ? ` Achievement unlocked: ${response.newAchievements.join(", ")}.`
    : "";
  const moneyNote =
    currencyMode !== "credits" && response.payout > 0
      ? ` (${formatRoomCurrency(response.payout)})`
      : "";
  resultDisplay.textContent = `${response.outcome} · ${response.multiplier}:1 · Payout ${response.payout.toLocaleString()} credits${moneyNote}.${achievements}`;
  showAchievementToast(response.newAchievements);
  if (response.net > 0) loungeScene.emitWinEffects();
  else void playCue("lose");
  bonusAudio.announceOutcome({
    game: "poker",
    outcome: response.outcome,
    net: response.net,
    payout: response.payout,
  });
  recordSessionOutcome(response);
  spinLabel.textContent = "Deal";
  betInput.disabled = false;
  updateConnection(socket.connected);
  syncGalleryCards();
}

function applyBlackjackResponse(response, finished) {
  if (response.requestId && response.requestId !== pendingRequestId) return;
  if (currentMode !== "blackjack") setMode("blackjack");
  pendingRequestId = undefined;
  blackjackActive = !finished;
  syncGalleryCards();
  loungeScene.showBlackjackState(response.state, finished);
  if (finished) {
    const messages = {
      blackjack: "Blackjack! You win 3:2.",
      win: "You beat the dealer!",
      lose: "Dealer wins this hand.",
      bust: "Bust — dealer wins.",
      push: "Push — your bet is returned.",
      multiple: "Split hands settled.",
    };
    const anyWin =
      response.state.outcome === "win" ||
      response.state.outcome === "blackjack" ||
      response.net > 0;
    resultDisplay.className = anyWin ? "result win" : "result";
    const achievements = response.newAchievements?.length
      ? ` Achievement unlocked: ${response.newAchievements.join(", ")}.`
      : "";
    const moneyNote =
      currencyMode !== "credits" && response.payout > 0
        ? ` (${formatRoomCurrency(response.payout)})`
        : "";
    resultDisplay.textContent = `${messages[response.state.outcome] ?? "Hand complete."} Payout: ${response.payout.toLocaleString()} credits${moneyNote}.${achievements}`;
    showAchievementToast(response.newAchievements);
    const outcomeCue =
      response.state.outcome === "push"
        ? "push"
        : anyWin
          ? "win"
          : "lose";
    void playCue(outcomeCue);
    bonusAudio.announceOutcome({
      game: "blackjack",
      outcome: response.state.outcome,
      net: response.net,
      payout: response.payout,
    });
    recordSessionOutcome({ ...response, net: response.payout - response.bet });
    spinLabel.textContent = "Deal";
    betInput.disabled = false;
  } else {
    resultDisplay.className = "result";
    resultDisplay.textContent = "Your turn. Choose an available action.";
    spinLabel.textContent = "Hand in play";
    betInput.disabled = true;
  }
  updateConnection(socket.connected);
}

new Phaser.Game({
  type: LOW_POWER_RENDERING && navigator.connection?.saveData ? Phaser.CANVAS : Phaser.AUTO,
  width: 720,
  height: 440,
  parent: "game-container",
  backgroundColor: 0x173b30,
  scene: LoungeScene,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_HORIZONTALLY,
  },
  render: {
    antialias: true,
    antialiasGL: true,
    pixelArt: false,
    powerPreference: LOW_POWER_RENDERING ? "low-power" : "high-performance",
    roundPixels: false,
  },
});

document.querySelector("#play-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (
    !socket.connected ||
    !loungeScene ||
    loungeScene.slot3dLoading ||
    pendingRequestId
  )
    return;

  const bet = Number(betInput.value);
  const maximumBet = isSlotMode(currentMode) ? 10 : 100;
  if (!Number.isSafeInteger(bet) || bet < 1 || bet > maximumBet) {
    resultDisplay.className = "result loss";
    resultDisplay.textContent = isSlotMode(currentMode)
      ? "Enter a whole-number line bet from 1 to 10 credits."
      : "Enter a whole-number bet from 1 to 100 credits.";
    return;
  }

  if (currentMode === "poker" && pokerActive) {
    requestVideoPokerDraw();
    return;
  }

  let roulettePicks;
  if (currentMode === "roulette") {
    roulettePicks =
      typeof getSelectedRoulettePicks === "function"
        ? getSelectedRoulettePicks()
        : [Number(rouletteNumber.value)];
    if (roulettePicks.length === 0) {
      resultDisplay.className = "result loss";
      resultDisplay.textContent =
        "Select at least one roulette number or outside bet below.";
      return;
    }
    const totalRouletteWager = bet * roulettePicks.length;
    if (typeof lastKnownBalance === "number" && totalRouletteWager > lastKnownBalance) {
      resultDisplay.className = "result loss";
      resultDisplay.textContent = `Insufficient credits for ${roulettePicks.length} picks (${totalRouletteWager.toLocaleString()} credits needed, ${lastKnownBalance.toLocaleString()} available).`;
      return;
    }
  }

  pendingRequestId = crypto.randomUUID();
  bonusDisplay.hidden = true;
  bonusMusicUntil = 0;
  spinButton.disabled = true;
  updateConnection(socket.connected);
  resultDisplay.className = "result";
  if (isSlotMode(currentMode)) {
    resultDisplay.textContent = `The server is spinning 5 reels across 10 paylines. Total wager: ${bet * 10} credits…`;
    loungeScene.startSpin();
    socket.emit("place_bet", {
      game: slotWheelEnabled ? "fortune-slots" : "slots",
      bet,
      requestId: pendingRequestId,
    });
  } else if (currentMode === "blackjack") {
    resultDisplay.textContent = "The server is dealing your hand…";
    socket.emit("blackjack_deal", { bet, requestId: pendingRequestId });
  } else if (currentMode === "baccarat") {
    resultDisplay.textContent = "The server is dealing Punto Banco…";
    const choice = typeof baccaratChoice !== "undefined" ? baccaratChoice.value : "player";
    socket.emit("place_bet", {
      game: "baccarat",
      bet,
      choice,
      requestId: pendingRequestId,
    });
  } else if (currentMode === "roulette") {
    const choice = roulettePicks.length === 1 ? roulettePicks[0] : roulettePicks;
    resultDisplay.textContent =
      roulettePicks.length > 1
        ? `Spinning wheel for ${roulettePicks.length} picks (${(bet * roulettePicks.length).toLocaleString()} credits)…`
        : "The server is spinning the wheel…";
    loungeScene.startRouletteSpin();
    socket.emit("place_bet", {
      game: "roulette",
      bet,
      choice,
      requestId: pendingRequestId,
    });
  } else if (currentMode === "poker") {
    resultDisplay.textContent = "The server is dealing five cards…";
    socket.emit("video_poker_deal", { bet, requestId: pendingRequestId });
  } else if (currentMode === "threecard") {
    resultDisplay.textContent = "The server is dealing Three Card Poker…";
    const choice = typeof threecardChoice !== "undefined" ? threecardChoice.value : "ante";
    socket.emit("place_bet", {
      game: "threecard",
      bet,
      choice,
      requestId: pendingRequestId,
    });
  } else if (currentMode === "craps") {
    resultDisplay.textContent = "The server is throwing the craps dice…";
    loungeScene.startCrapsRoll();
    const choice = typeof crapsChoice !== "undefined" ? crapsChoice.value : "pass";
    socket.emit("place_bet", {
      game: "craps",
      bet,
      choice,
      requestId: pendingRequestId,
    });
  } else if (currentMode === "dice") {
    resultDisplay.textContent = "The server is rolling the die…";
    loungeScene.startDiceRoll();
    socket.emit("place_bet", {
      game: "dice",
      bet,
      choice: Number(diceNumber.value),
      requestId: pendingRequestId,
    });
  } else if (currentMode === "coin") {
    resultDisplay.textContent = "The server is tossing the coin…";
    loungeScene.startCoinToss();
    socket.emit("place_bet", {
      game: "coin",
      bet,
      choice: coinChoice.value,
      requestId: pendingRequestId,
    });
  }
});

slotsTab.addEventListener("click", () =>
  setMode(
    window.LuckySlotPresentation.getSlotPresentationForBet(betInput.value),
  ),
);
slotStyle.addEventListener("change", () => {
  slotStyle.value = isSlotMode(currentMode) ? currentMode : lastSlotMode;
});
slotWheel.addEventListener("change", () => {
  if (
    !isSlotMode(currentMode) ||
    pendingRequestId ||
    blackjackActive ||
    pokerActive
  ) {
    slotWheel.checked = slotWheelEnabled;
    return;
  }
  slotWheelEnabled = slotWheel.checked;
  fortuneRulesNote.hidden = !slotWheelEnabled;
  resultDisplay.className = "result";
  resultDisplay.textContent = slotWheelEnabled
    ? "Fortune Wheel enabled for the next spin. The server selects any wheel award."
    : "Fortune Wheel disabled. The next spin uses standard Lucky Slots rules.";
  updateGameUrl();
  void playCue("ui");
});
blackjackTab.addEventListener("click", () => setMode("blackjack"));
baccaratTab?.addEventListener("click", () => setMode("baccarat"));
rouletteTab.addEventListener("click", () => setMode("roulette"));
pokerTab.addEventListener("click", () => setMode("poker"));
threecardTab?.addEventListener("click", () => setMode("threecard"));
crapsTab?.addEventListener("click", () => setMode("craps"));
diceTab.addEventListener("click", () => setMode("dice"));
coinTab.addEventListener("click", () => setMode("coin"));
tableGalleryCards.forEach((card) => {
  card.addEventListener("click", () => {
    const game = card.dataset.galleryGame;
    if (game) enterTableGame(game, { pushHistory: true });
  });
});
tableFilterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    setGalleryFilter(tab.dataset.tableFilter || "all");
    void playCue("ui");
  });
});
backToGalleryBtn?.addEventListener("click", () => {
  returnToTableGallery({ pushHistory: true });
});
boardGalleryLink?.addEventListener("click", () => {
  returnToTableGallery({ pushHistory: true });
});
window.addEventListener("popstate", () => {
  const params = new URLSearchParams(window.location.search);
  const paramGame = params.get("game");
  if (GAME_MODES.includes(paramGame)) {
    enterTableGame(paramGame, { pushHistory: false });
  } else {
    returnToTableGallery({ pushHistory: false });
  }
});
fetch("/api/lobby-config", { cache: "no-store" })
  .then((res) => (res.ok ? res.json() : null))
  .then((cfg) => {
    disabledLobbyGames.clear();
    for (const item of cfg?.disabledGames ?? []) {
      disabledLobbyGames.add(item);
    }
    syncGalleryCards();
    if (roomView === "stage" && disabledLobbyGames.has(currentMode)) {
      resultDisplay.className = "result loss";
      resultDisplay.textContent =
        "This table is currently paused by the operator. Choose another table from the gallery.";
    }
  })
  .catch(() => {});
blackjackActionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    void playCue("ui");
    requestBlackjackAction(button.dataset.blackjackAction);
  });
});
pokerDrawButton.addEventListener("click", () => {
  void playCue("ui");
  requestVideoPokerDraw();
});
gameTabs.forEach((tab) =>
  tab.addEventListener("click", () => void playCue("ui")),
);
pokerCardControls.addEventListener("click", (event) => {
  if (event.target instanceof HTMLButtonElement) void playCue("ui");
});
[rouletteNumber, diceNumber, coinChoice, baccaratChoice, threecardChoice, crapsChoice]
  .filter(Boolean)
  .forEach((control) => {
    control.addEventListener("change", () => {
      if (control === rouletteNumber) {
        selectedRouletteNumbers.clear();
        selectedRouletteNumbers.add(Number(rouletteNumber.value));
      }
      syncThematicSelections();
      updateBetPresets();
      updateConnection(socket.connected);
      loungeScene?.refreshSelectionPreview?.();
      void playCue("ui");
    });
  });
soundToggle.addEventListener("click", async () => {
  const sequence = ++soundToggleSequence;
  const enable = !soundEnabled;
  soundToggle.disabled = true;
  if (enable && AudioContextClass) {
    try {
      audioContext ??= new AudioContextClass();
      getMasterGainNode();
      await audioContext.resume();
      if (sequence !== soundToggleSequence) return;
      soundEnabled = true;
      getMasterGainNode().gain.setTargetAtTime(
        soundVolumeLevel,
        audioContext.currentTime,
        0.025,
      );
      toggleCasinoAmbience(true);
    } catch (error) {
      if (sequence !== soundToggleSequence) return;
      soundEnabled = false;
      console.error("Could not enable game sounds and lounge music:", error);
    }
  } else {
    soundEnabled = false;
    bonusAudio.stopVoice();
    if (masterGainNode && audioContext)
      masterGainNode.gain.setTargetAtTime(0, audioContext.currentTime, 0.025);
    toggleCasinoAmbience(false);
  }
  soundToggle.textContent = soundEnabled
    ? "Sound on"
    : AudioContextClass
      ? "Sound off"
      : "Sound unavailable";
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.setAttribute(
    "aria-label",
    soundEnabled
      ? "Disable game sounds and lounge music"
      : "Enable game sounds and lounge music",
  );
  soundToggle.title = soundEnabled
    ? "Disables game sounds and fades out the synthesized lounge music"
    : "Enables synthesized game sounds and lounge music";
  try {
    window.localStorage.setItem(
      "lucky-lounge-sound",
      soundEnabled ? "on" : "off",
    );
  } catch (error) {
    console.warn("Could not save the game sound preference:", error);
  }
  soundToggle.disabled = false;
});

if (!soundEnabled) {
  soundToggle.textContent = "Sound off";
  soundToggle.setAttribute("aria-pressed", "false");
  soundToggle.setAttribute("aria-label", "Enable game sounds and lounge music");
} else {
  soundToggle.textContent = "Sound on";
  soundToggle.setAttribute("aria-pressed", "true");
  soundToggle.setAttribute(
    "aria-label",
    "Disable game sounds and lounge music",
  );
}

if (soundEnabled && AudioContextClass) {
  const enableGameSoundOnGesture = async () => {
    try {
      audioContext ??= new AudioContextClass();
      getMasterGainNode();
      await audioContext.resume();
      if (!soundEnabled) return;
      toggleCasinoAmbience(true);
    } catch (error) {
      console.warn(
        "The browser blocked the first automatic game audio start:",
        error,
      );
    }
  };
  window.addEventListener("pointerdown", enableGameSoundOnGesture, {
    once: true,
  });
  window.addEventListener("keydown", enableGameSoundOnGesture, { once: true });
}

socket.on("connect", () => {
  socketConnectFailures = 0;
  gameRoomConnected = true;
  updateAppLoader("Server connected. Restoring your active hand…", 82);
  updateConnection(true);
  socket.emit("blackjack_resume");
  socket.emit("video_poker_resume");
  if (!pendingRequestId && !blackjackActive) {
    resultDisplay.className = "result";
    resultDisplay.textContent = isSlotMode(currentMode)
      ? "Connected. Choose your bet and spin."
      : "Connected to Table Room. Pick a board game above or place your wager.";
  }
  maybeFinishAppLoading();
});
socket.on("disconnect", () => updateConnection(false));
let socketConnectFailures = 0;
let sessionRefreshInFlight = false;
socket.on("connect_error", (error) => {
  updateConnection(false);
  socketConnectFailures += 1;
  const message = String(error?.message ?? "connection error");
  if (/session is missing or invalid/i.test(message) && !sessionRefreshInFlight) {
    sessionRefreshInFlight = true;
    const refresh = window.LuckyLoungeShell?.refreshBalance
      ? window.LuckyLoungeShell.refreshBalance()
      : fetch("/api/state", { credentials: "same-origin", cache: "no-store" })
          .then((response) => (response.ok ? response.json() : null));
    Promise.resolve(refresh)
      .then((state) => {
        if (state && typeof state.balance === "number") {
          updateBalanceDisplay(state.balance);
        }
        if (!socket.connected) {
          socket.connect();
        }
      })
      .catch(() => {})
      .finally(() => {
        sessionRefreshInFlight = false;
      });
    return;
  }
  if (/websocket|timeout/i.test(message) && socketConnectFailures <= 2 && socket.io?.opts) {
    socket.io.opts.transports = ["polling", "websocket"];
    socket.io.opts.tryAllTransports = true;
    return;
  }
  console.warn("Game server connection retrying:", message);
});
socket.on("balance_update", (balance) => {
  updateBalanceDisplay(balance);
});
socket.on("spin_result", (response) => {
  if (response.requestId !== pendingRequestId) return;
  const finish = () => {
    finishPendingRequest();
    recordSessionOutcome(response);
    showAchievementToast(response.newAchievements);
    const moneyNote =
      currencyMode !== "credits" && response.payout > 0
        ? ` (${formatRoomCurrency(response.payout)})`
        : "";
    if (response.net > 0) {
      resultDisplay.className = "result win";
      resultDisplay.textContent = `${response.result.message} Total wager ${response.bet.toLocaleString()} credits; payout ${response.payout.toLocaleString()} credits${moneyNote}.`;
      gameAccessibleStatus.textContent = resultDisplay.textContent;
      if (currentMode === "roulette") loungeScene.celebrateRouletteWin();
      else if (currentMode === "dice") loungeScene.emitWinEffects();
      else if (!isSlotMode(currentMode)) void playCue("win");
    } else if (response.net === 0) {
      resultDisplay.className = "result";
      resultDisplay.textContent = `${response.result.message} Total wager ${response.bet.toLocaleString()} credits; payout ${response.payout.toLocaleString()} credits${moneyNote}.`;
      gameAccessibleStatus.textContent = resultDisplay.textContent;
    } else {
      resultDisplay.className = "result loss";
      resultDisplay.textContent = `${response.result.message} Total demo wager: ${response.bet.toLocaleString()} credits.`;
      gameAccessibleStatus.textContent = resultDisplay.textContent;
      void playCue("lose");
    }
    const hasSlotBonus =
      isSlotMode(currentMode) &&
      (response.result.bonusPayout > 0 ||
        response.result.fortuneWheel?.triggered === true);
    if (!hasSlotBonus) {
      bonusAudio.announceOutcome({
        game: isSlotMode(currentMode) ? "slots" : response.game,
        outcome:
          response.result.outcome ??
          response.result.result ??
          response.result.message,
        net: response.net,
        payout: response.payout,
      });
    }
  };
  if (response.game === "roulette") {
    loungeScene.showRouletteResult(response.result.number, finish);
  } else if (response.game === "baccarat") {
    loungeScene.showBaccaratResult(response.result, finish);
  } else if (response.game === "threecard") {
    loungeScene.showThreeCardResult(response.result, finish);
  } else if (response.game === "craps") {
    loungeScene.showCrapsResult(response.result, finish);
  } else if (response.game === "dice") {
    loungeScene.showDiceResult(response.result.number, finish);
  } else if (response.game === "coin") {
    loungeScene.showCoinResult(response.result.result, finish);
  } else {
    loungeScene.showResult(response.result, finish, response.net > 0);
  }
});
socket.on("game_error", ({ requestId, error }) => {
  if (requestId !== pendingRequestId) return;
  loungeScene?.stopSlotSpinTimers();
  loungeScene?.spinTimer?.remove();
  if (loungeScene) {
    loungeScene.slots3d?.reset();
    loungeScene.spinTimer = undefined;
    loungeScene.stopTimers.forEach((timer) => timer.remove());
    loungeScene.stopTimers = [];
    loungeScene.stoppedColumns = new Set();
    loungeScene.queuedManualStops = new Set();
    loungeScene.pendingSlotResult = undefined;
    loungeScene.pendingSlotComplete = undefined;
    loungeScene.slotFinalized = false;
    syncSlotStopControls({ visible: isSlotMode(currentMode), spinning: false });
    loungeScene.slotFrames.forEach((frame) => {
      loungeScene.tweens.killTweensOf(frame);
      frame.setAlpha(1).setScale(1);
      frame.setStrokeStyle(2, SLOT_THEME.trim, 0.86);
    });
    loungeScene.reelTexts.forEach((text, index) => {
      loungeScene.tweens.killTweensOf(text);
      text.setTexture("slot-symbol-question");
      text.setAlpha(1);
      text.setDisplaySize(52, 52);
      text.y = [137, 204, 271][index % 3];
    });
    loungeScene.bonusCellTexts.forEach((symbol) => {
      symbol.setTexture("slot-symbol-question");
      symbol.setAlpha(1);
      symbol.setDisplaySize(13, 13);
    });
    loungeScene.slotMascotStatus?.setText("READY");
  }
  loungeScene?.rouletteSpinTween?.stop();
  loungeScene?.rouletteBallTween?.stop();
  if (loungeScene?.rouletteWheel) {
    loungeScene.rouletteWheel.rotation = 0;
  }
  if (loungeScene?.rouletteBallMotion) {
    loungeScene.rouletteBallMotion.angle = -Math.PI / 2;
    loungeScene.rouletteBallMotion.radius = 144;
    loungeScene.updateRouletteBall();
  }
  loungeScene?.rouletteStatus?.setText("Pick a pocket below, then spin.");
  loungeScene?.diceRollTween?.stop();
  loungeScene?.diceBounceTween?.stop();
  loungeScene?.coinTossTween?.stop();
  loungeScene?.coinTossTimer?.remove();
  if (loungeScene?.diceContainer) {
    loungeScene.diceContainer.rotation = 0;
    loungeScene.diceContainer.x = 360;
    loungeScene.diceContainer.y = 206;
    loungeScene.diceContainer.setScale(1);
    loungeScene.diceShadow?.setPosition(360, 314);
    loungeScene.diceShadow?.setScale(1);
    loungeScene.diceStatus?.setText("Pick a face below, then roll.");
  }
  if (loungeScene?.coinContainer) {
    loungeScene.coinContainer.y = 205;
    loungeScene.coinContainer.setScale(1);
    loungeScene.coinShadow?.setScale(1);
    loungeScene.coinShadow?.setAlpha(0.35);
    loungeScene.coinFace?.setText("L");
    loungeScene.coinStatus?.setText("Call Heads or Tails below, then toss.");
  }
  loungeScene?.slotFrames?.forEach((frame) => {
    loungeScene.tweens.killTweensOf(frame);
    frame.setAlpha(1);
    frame.setScale(1);
    frame.setStrokeStyle(2, 0xe6c77e, 1);
  });
  loungeScene?.slotWinLights?.forEach((light) => {
    loungeScene.tweens.killTweensOf(light);
    light.setAlpha(1);
    light.setScale(1);
    light.setFillStyle(SLOT_THEME.glow, 0.18);
  });
  finishPendingRequest();
  if (currentMode === "blackjack" && blackjackActive)
    loungeScene?.setActionButtons(
      loungeScene.lastLegalActions ?? ["hit", "stand"],
    );
  if (currentMode === "poker" && pokerActive)
    loungeScene?.setPokerControls(true);
  resultDisplay.className = "result loss";
  resultDisplay.textContent = error;
});
socket.on("blackjack_start", (response) =>
  applyBlackjackResponse(response, false),
);
socket.on("blackjack_update", (response) =>
  applyBlackjackResponse(response, false),
);
socket.on("blackjack_over", (response) =>
  applyBlackjackResponse(response, true),
);
socket.on("video_poker_start", applyVideoPokerStart);
socket.on("video_poker_result", applyVideoPokerResult);

const initRoomSession = window.LuckyLoungeShell?.refreshBalance
  ? window.LuckyLoungeShell.refreshBalance().then((state) => {
      if (!state || typeof state.balance !== "number") {
        throw new Error("Could not initialize the game.");
      }
      return state;
    })
  : fetch("/api/state", { credentials: "same-origin", cache: "no-store" }).then(
      async (response) => {
        const state = await response.json();
        if (!response.ok)
          throw new Error(state.error ?? "Could not initialize the game.");
        return state;
      },
    );

initRoomSession
  .then((state) => {
    updateBalanceDisplay(state.balance);
    socket.connect();
  })
  .catch((error) => {
    balanceDisplay.textContent = "Unavailable";
    connectionStatus.textContent = "SERVER UNAVAILABLE";
    resultDisplay.className = "result loss";
    resultDisplay.textContent =
      "Could not start the game. Please reload to try again.";
    failAppLoading(error);
  });
