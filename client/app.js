const balanceDisplay = document.querySelector("#balance");
const appLoader = document.querySelector("#app-loader");
const appLoaderStatus = document.querySelector("#app-loader-status");
const appLoaderProgress = document.querySelector("#app-loader-progress");
const appLoaderRetry = document.querySelector("#app-loader-retry");
const resultDisplay = document.querySelector("#result");
const achievementToast = document.querySelector("#achievement-toast");
const spinButton = document.querySelector("#spin");
const spinLabel = document.querySelector("#spin-label");
const betInput = document.querySelector("#bet");
const betPresetButtons = [...document.querySelectorAll("[data-bet-preset]")];
const betPresets = document.querySelector(".bet-presets");
const connectionStatus = document.querySelector("#connection-status");
const connectionDot = document.querySelector("#connection-dot");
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
const soundToggle = document.querySelector("#sound-toggle");
const bonusVoiceToggle = document.querySelector("#bonus-voice-toggle");
const bonusVoiceStatus = document.querySelector("#bonus-voice-status");
const soundVolume = document.querySelector("#sound-volume");
const soundVolumeValue = document.querySelector("#sound-volume-value");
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
const exitToLobbyBtn = document.querySelector("#exit-to-lobby-btn");
const gameSplash = document.querySelector("#game-splash");
const splashTitle = document.querySelector("#splash-title");
const splashTagline = document.querySelector("#splash-tagline");
const splashCue = document.querySelector("#splash-cue");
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
let immersiveActive = false;
let usedNativeFullscreen = false;
let gameSplashShown = false;
let gameSplashHidden = false;
let gameSplashShownAt = 0;
let splashFxTimer = undefined;
let stageReady = false;
let sessionReady = false;

function updateAppLoader(status, progress) {
  if (!appLoader || appLoader.classList.contains("is-ready")) return;
  appLoaderStatus.textContent = status;
  appLoaderProgress.style.width = `${Math.max(0, Math.min(100, progress))}%`;
}

function maybeFinishAppLoading() {
  if (appLoadingFinishing || !gameRoomConnected || !loungeScene)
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
  "blackjack",
  "baccarat",
  "roulette",
  "poker",
  "threecard",
  "craps",
  "dice",
  "coin",
];

const GAME_HEADER_COPY = {
  blackjack: ["Blackjack 21", "Dealer stands on 17 · Natural pays 3:2"],
  baccarat: ["Punto Banco Baccarat", "Player 1:1 · Banker 0.95:1 · Tie 8:1"],
  roulette: ["European Roulette", "Straight-Up 35:1 · Red/Black & Dozens"],
  poker: ["Video Poker", "Five-Card Jacks or Better · Royal 250×"],
  threecard: ["Three Card Poker", "Ante vs Q-High Dealer + Pair Plus up to 40:1"],
  craps: ["Craps Arena", "Come-Out & Point Progression · Field & Props"],
  dice: ["Single Die Roll", "Pick Die Face 1–6 · Exact Match Pays 5×"],
  coin: ["Sovereign Coin Toss", "Heads or Tails · Fair 50/50 · Pays 2×"],
};

const isMobile = () =>
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  ) ||
  Boolean(window.matchMedia?.("(pointer: coarse)")?.matches) ||
  window.innerWidth <= 900;
const isWideTableMode = () => gameContainer.classList.contains("wide-mode");
const ensureWideModeOnMobile = () => {
  if (isMobile() && !gameContainer.classList.contains("wide-mode")) {
    gameContainer.classList.add("wide-mode");
    gameContainer.classList.remove("slot-mode");
  }
};
const SLOT_REDIRECT_MAP = {
  slots: "lucky",
  "fortune-slots": "lucky",
  "mechanical-slots": "lucky",
  "slots-3d": "lucky",
  lucky: "lucky",
  "lucky-slots": "lucky",
  "roaring-forties": "roaring",
  roaring: "roaring",
  "aztec-temple": "aztec",
  aztec: "aztec",
  "cyber-vault": "cybervault",
  cybervault: "cybervault",
  cosmic: "cosmic",
  "cosmic-reel": "cosmic",
  pharaoh: "pharaoh",
  "pharaoh-tomb": "pharaoh",
  dragon: "dragon",
  "dragon-fortune": "dragon",
  cyber: "cyber",
  "cyber-jackpot": "cyber",
  pirate: "pirate",
  "pirate-gold": "pirate",
  western: "western",
  "western-gold": "western",
  neon: "neon",
  "neon-royale": "neon",
  jungle: "jungle",
  "jungle-slots": "jungle",
  norse: "norse",
  "norse-slots": "norse",
  loungevault: "loungevault",
  "lounge-vault": "loungevault",
  "lounge-vault-777": "loungevault",
  tenochtitlan: "tenochtitlan",
  "tenochtitlan-sun-stone": "tenochtitlan",
  "tenochtitlan-slots": "tenochtitlan",
  sunstone: "tenochtitlan",
  "sun-stone": "tenochtitlan",
};
const requestedParams = new URLSearchParams(window.location.search);
const requestedMode = requestedParams.get("game");
if (
  requestedMode &&
  (Object.prototype.hasOwnProperty.call(SLOT_REDIRECT_MAP, requestedMode) ||
    /-slots$/i.test(requestedMode))
) {
  const targetUrl = new URL("/slots-club", window.location.origin);
  targetUrl.searchParams.set("machine", SLOT_REDIRECT_MAP[requestedMode] ?? "lucky");
  if (requestedMode === "fortune-slots" || requestedParams.get("wheel") === "1") {
    targetUrl.searchParams.set("wheel", "1");
  }
  if (requestedParams.get("fullscreen") === "1") {
    targetUrl.searchParams.set("fullscreen", "1");
  }
  window.location.replace(targetUrl.toString());
}
if (GAME_MODES.includes(requestedMode)) currentMode = requestedMode;
const wantsArtifactsAnchor = window.location.hash === "#artifacts-vault";
let roomView =
  GAME_MODES.includes(requestedMode) || wantsArtifactsAnchor
    ? "stage"
    : "gallery";
const gameTabs = [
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

// On mobile, always force the wide (720:440) stage so the game fills the screen.
ensureWideModeOnMobile();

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
const TABLE_WIN_COLOR = 0x22d3ee;
const TABLE_AMBIENT_CHORDS = [130.81, 196, 246.94];
const TABLE_WIN_NOTES = [523.25, 659.25, 783.99, 1046.5];
const TABLE_BONUS_NOTES = [659.25, 880];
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
    spinButton.focus();
  });
} else {
  tutorialOpen.hidden = true;
}

let tableFullscreenActive = false;

function setTableFullscreenActive(active) {
  tableFullscreenActive = Boolean(active);
  document.body.classList.toggle("game-fullscreen", tableFullscreenActive);
  if (gameFullscreenButton) {
    gameFullscreenButton.textContent = tableFullscreenActive
      ? "Exit full screen"
      : "Full screen";
    gameFullscreenButton.setAttribute("aria-pressed", String(tableFullscreenActive));
    gameFullscreenButton.setAttribute(
      "aria-label",
      tableFullscreenActive
        ? "Exit full-screen game mode"
        : "Enter full-screen game mode",
    );
  }
  if (exitToLobbyBtn) {
    exitToLobbyBtn.hidden = !tableFullscreenActive && !immersiveActive;
  }
  window.setTimeout(() => loungeScene?.scale?.refresh(), 50);
}

async function toggleTableFullscreen(forceState = null) {
  const nextActive =
    typeof forceState === "boolean" ? forceState : !tableFullscreenActive;
  if (!nextActive && immersiveActive) {
    await exitImmersiveGame();
  }
  setTableFullscreenActive(nextActive);
  if (nextActive) {
    if (
      document.fullscreenEnabled &&
      !document.fullscreenElement &&
      gameCard?.requestFullscreen
    ) {
      try {
        await gameCard.requestFullscreen();
        usedNativeFullscreen = document.fullscreenElement === gameCard;
      } catch {
        usedNativeFullscreen = false;
      }
    }
  } else {
    usedNativeFullscreen = false;
    if (document.fullscreenElement && document.exitFullscreen) {
      try {
        await document.exitFullscreen();
      } catch {}
    }
  }
}

if (gameFullscreenButton) {
  gameFullscreenButton.addEventListener("click", () => {
    void playCue("ui");
    void toggleTableFullscreen();
  });
}

document.addEventListener("fullscreenchange", () => {
  const nativeForCard = document.fullscreenElement === gameCard;
  if (!document.fullscreenElement && usedNativeFullscreen) {
    usedNativeFullscreen = false;
    if (immersiveActive) void exitImmersiveGame();
    if (tableFullscreenActive) setTableFullscreenActive(false);
    return;
  }
  if (nativeForCard !== tableFullscreenActive) {
    setTableFullscreenActive(nativeForCard);
  }
});

let viewportScaleTimer = null;
const refreshViewportLayout = () => {
  ensureWideModeOnMobile();
  window.clearTimeout(viewportScaleTimer);
  viewportScaleTimer = window.setTimeout(() => {
    loungeScene?.scale?.refresh();
  }, 80);
};
window.addEventListener("resize", refreshViewportLayout, { passive: true });
window.addEventListener("orientationchange", refreshViewportLayout, { passive: true });

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (tableFullscreenActive) {
      event.preventDefault();
      void toggleTableFullscreen(false);
      return;
    }
    if (immersiveActive) {
      event.preventDefault();
      void exitImmersiveGame();
      return;
    }
  }
  if (
    roomView === "stage" &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    /^[1-8]$/.test(event.key)
  ) {
    const target = event.target;
    const isEditable =
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
    if (!isEditable) {
      const targetMode = GAME_MODES[Number(event.key) - 1];
      if (targetMode) {
        event.preventDefault();
        setMode(targetMode);
      }
    }
  }
});

function updateBetAndPresentation() {
  updateBetPresets();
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

let lastBalanceScope = window.LuckyLoungeShell?.getUserScope?.() ?? "guest";

function updateBalanceDisplay(balance) {
  const numeric = Number(balance);
  if (!Number.isFinite(numeric)) return;
  lastKnownBalance = numeric;
  const shell = window.LuckyLoungeShell;
  const isAuthed = Boolean(shell?.isAuthenticated?.());
  const currentScope = shell?.getUserScope?.() ?? "guest";
  const sameScope =
    currentScope === lastBalanceScope && displayedBalance !== undefined;
  lastBalanceScope = currentScope;
  shell?.setBalance(numeric);
  syncGuestRefillVisibility();

  if (!isAuthed) {
    displayedBalance = undefined;
    if (shell?.clearBalanceElement) {
      shell.clearBalanceElement(balanceDisplay, "—");
      shell.clearBalanceElement(roomNavBalance, "—");
    } else {
      if (balanceDisplay) balanceDisplay.textContent = "—";
      if (roomNavBalance) roomNavBalance.textContent = "—";
    }
    return;
  }

  const formatStage = (val) => {
    const rounded = Math.round(val);
    return currencyMode === "credits"
      ? `${rounded.toLocaleString()} credits`
      : `${rounded.toLocaleString()} cr · ${formatRoomCurrency(rounded)}`;
  };
  const formatNav = (val) =>
    shell?.formatReadout ? shell.formatReadout(Math.round(val)) : formatStage(val);

  if (shell?.animateBalanceElement) {
    shell.animateBalanceElement(balanceDisplay, numeric, {
      animate: sameScope,
      format: formatStage,
    });
    shell.animateBalanceElement(roomNavBalance, numeric, {
      animate: sameScope,
      format: formatNav,
    });
  } else {
    if (balanceDisplay) balanceDisplay.textContent = formatStage(numeric);
    if (roomNavBalance) roomNavBalance.textContent = formatNav(numeric);
  }
  displayedBalance = numeric;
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

window.LuckyLoungeShell?.onChange(({ currency, balance, authenticated, authChanged }) => {
  if (CURRENCY_ORDER.includes(currency)) {
    currencyMode = currency;
    updateCurrencyButtonLabel();
  }
  if (authChanged) {
    displayedBalance = undefined;
  }
  if (authenticated && typeof balance === "number") {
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
  const maximumBet = 100;
  const presets = [10, 25, 50, 100];
  betInput.max = String(maximumBet);
  if (Number(betInput.value) > maximumBet) betInput.value = String(maximumBet);
  betPresets.hidden = false;
  const selectedBet = Number(betInput.value);
  betLabel.querySelector("span").textContent =
    currentMode === "roulette"
      ? "(per pick · 1–100 credits)"
      : "(1–100 credits)";
  const showRouletteSummary = currentMode === "roulette";
  betSummary.hidden = !showRouletteSummary;
  if (showRouletteSummary) {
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
        const colorName = single === 0 ? "Cobalt" : ROULETTE_RED.has(single) ? "Red" : "Black";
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

buildThematicDecks();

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
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(135 * (options.pitch ?? 1), now);
      oscillator.frequency.exponentialRampToValueAtTime(38, now + 0.045);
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
      const spinFilter = [420, 1500];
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
    const cueNotes = {
      ui: {
        notes: [740],
        step: 0.035,
        wave: "sine",
        level: 0.035,
        length: 0.075,
      },
      win: {
        notes: TABLE_WIN_NOTES,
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
        notes: TABLE_BONUS_NOTES,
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
  const musicOscillators = TABLE_AMBIENT_CHORDS.map((frequency) => {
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
  const modePaused = disabledLobbyGames.has(currentMode);
  const rouletteEmpty =
    currentMode === "roulette" &&
    typeof getSelectedRoulettePicks === "function" &&
    getSelectedRoulettePicks().length === 0;
  const playDisabled =
    !connected ||
    !loungeScene ||
    Boolean(pendingRequestId) ||
    modePaused ||
    rouletteEmpty ||
    (currentMode === "blackjack" && blackjackActive);
  spinButton.disabled = playDisabled;
  for (const tab of gameTabs) {
    const tabMode = tab.dataset.game || tab.id.replace("-tab", "");
    const paused = disabledLobbyGames.has(tabMode);
    const locked = (blackjackActive || pokerActive) && currentMode !== tabMode;
    tab.disabled = Boolean(pendingRequestId) || paused || locked;
    tab.classList.toggle("is-paused", paused);
    tab.classList.toggle("is-locked", locked);
    tab.setAttribute("aria-disabled", String(tab.disabled));
    if (paused) {
      tab.title = "Temporarily paused by an operator";
    } else if (locked) {
      tab.title = "Finish your active hand before switching tables";
    } else {
      tab.removeAttribute("title");
    }
  }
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
  if (betDecButton) betDecButton.disabled = Boolean(pendingRequestId) || betInput.disabled;
  if (betIncButton) betIncButton.disabled = Boolean(pendingRequestId) || betInput.disabled;
  updateBetPresets();
}

function syncGameModeUI(mode) {
  const tabsByMode = {
    blackjack: blackjackTab,
    baccarat: baccaratTab,
    roulette: rouletteTab,
    poker: pokerTab,
    threecard: threecardTab,
    craps: crapsTab,
    dice: diceTab,
    coin: coinTab,
  };
  document.body.dataset.activeGame = mode;
  const gameHeaderCopy = GAME_HEADER_COPY[mode] ?? GAME_HEADER_COPY.blackjack;
  if (activeGameHeading) activeGameHeading.textContent = gameHeaderCopy[0];
  if (activeGameTagline) activeGameTagline.textContent = gameHeaderCopy[1];

  gameTabs.forEach((tab) => {
    const active = tab === tabsByMode[mode];
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-pressed", String(active));
  });
  gameContainer.setAttribute(
    "aria-label",
    {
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
      (mode === "blackjack" && blackjackActive) ||
      (mode === "poker" && pokerActive);
  }
  spinButton.hidden = false;
  syncThematicSelections();
  updateBetPresets();
  gameAccessibleStatus.textContent = "";
  spinLabel.textContent =
    mode === "blackjack" || mode === "poker" || mode === "baccarat" || mode === "threecard"
      ? "Deal Cards"
      : mode === "dice" || mode === "craps"
        ? "Roll Dice"
        : mode === "coin"
          ? "Toss Coin"
          : mode === "roulette"
            ? "Spin Wheel"
            : "Deal";
  resultDisplay.className = "result";
  resultDisplay.textContent = {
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
    this.spinTimer = undefined;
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

  preload() {}

  create() {
    const particle = this.add.graphics();
    particle.fillStyle(0xffffff, 1);
    particle.fillCircle(8, 8, 8);
    particle.generateTexture("win-spark", 16, 16);
    particle.destroy();
    const coin = this.make.graphics({ x: 0, y: 0, add: false });
    coin.fillStyle(0x1d4ed8, 1);
    coin.fillCircle(12, 12, 11);
    coin.fillStyle(0x22d3ee, 1);
    coin.fillCircle(12, 12, 8);
    coin.lineStyle(1, 0xe6f4ff, 0.9);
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
    if (typeof stageReady !== "undefined") {
      stageReady = true;
      completeGameLaunch();
    }
  }

  playStageEntrance() {
    if (REDUCE_MOTION) return;
    const cover = this.add.graphics();
    cover.fillStyle(0x050b18, 1);
    cover.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
    cover.setDepth(1000);
    this.tweens.add({
      targets: cover,
      alpha: 0,
      duration: 650,
      ease: "Cubic.easeOut",
      onComplete: () => cover.destroy(),
    });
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

    // Outer midnight cobalt rail and recessed neon trim
    backdrop.fillStyle(0x050b18, 1);
    backdrop.fillRoundedRect(0, 0, width, height, 18);
    backdrop.fillStyle(0x0a162d, 1);
    backdrop.fillRoundedRect(7, 7, width - 14, height - 14, 18);
    backdrop.lineStyle(1, 0x3b82f6, 0.65);
    backdrop.strokeRoundedRect(10, 10, width - 20, height - 20, 16);

    // Deep sapphire/cobalt table felt with subtle electric cyan center glow
    backdrop.fillStyle(0x0b2247, 1);
    backdrop.fillRoundedRect(16, 16, width - 32, height - 32, 14);
    backdrop.fillStyle(0x103166, 0.72);
    backdrop.fillEllipse(360, 218, 590, 340);
    backdrop.fillStyle(0x153e7a, 0.36);
    backdrop.fillEllipse(360, 210, 390, 220);

    // Neon cyan inner rail & corner precision brackets
    backdrop.lineStyle(1.5, 0x22d3ee, 0.72);
    backdrop.strokeRoundedRect(16, 16, width - 32, height - 32, 14);
    backdrop.lineStyle(1, 0x7dd3fc, 0.18);
    backdrop.strokeRoundedRect(23, 23, width - 46, height - 46, 10);

    const corners = [
      [30, 30],
      [width - 30, 30],
      [30, height - 30],
      [width - 30, height - 30],
    ];
    for (const [cx, cy] of corners) {
      backdrop.fillStyle(0x22d3ee, 0.85);
      backdrop.fillCircle(cx, cy, 3);
      backdrop.lineStyle(1, 0x7dd3fc, 0.35);
      backdrop.strokeCircle(cx, cy, 7);
    }

    // Subtle geometric meridian watermark behind the playfield
    const compassX = 360;
    const compassY = 216;
    backdrop.lineStyle(1, 0x7dd3fc, 0.09);
    backdrop.strokeCircle(compassX, compassY, 128);
    backdrop.strokeCircle(compassX, compassY, 96);
    backdrop.lineStyle(1, 0x3b82f6, 0.08);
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

    // Left prop: Cobalt & Cyan Expedition Card Shoe
    backdrop.fillStyle(0x050b18, 0.65);
    backdrop.fillRoundedRect(38, 134, 46, 78, 8);
    backdrop.fillStyle(0x0e1f3d, 1);
    backdrop.fillRoundedRect(35, 130, 44, 76, 8);
    backdrop.lineStyle(1.5, 0x22d3ee, 0.72);
    backdrop.strokeRoundedRect(35, 130, 44, 76, 8);
    backdrop.fillStyle(0xe6f4ff, 0.92);
    backdrop.fillRoundedRect(41, 138, 32, 54, 4);
    backdrop.fillStyle(0x102850, 1);
    backdrop.fillRoundedRect(43, 140, 28, 50, 3);
    backdrop.lineStyle(1, 0x22d3ee, 0.7);
    backdrop.strokeRoundedRect(44, 142, 26, 46, 2);

    // Right prop: Cobalt & Cyan Medallion
    backdrop.fillStyle(0x050b18, 0.65);
    backdrop.fillCircle(663, 172, 26);
    backdrop.fillStyle(0x0e1f3d, 1);
    backdrop.fillCircle(661, 168, 25);
    backdrop.lineStyle(2, 0x22d3ee, 0.8);
    backdrop.strokeCircle(661, 168, 24);
    backdrop.lineStyle(1, 0x7dd3fc, 0.35);
    backdrop.strokeCircle(661, 168, 17);
    backdrop.fillStyle(0x22d3ee, 0.95);
    backdrop.fillTriangle(661, 149, 657, 168, 665, 168);
    backdrop.fillStyle(0x3b82f6, 0.95);
    backdrop.fillTriangle(661, 187, 657, 168, 665, 168);
    backdrop.fillStyle(0xe6f4ff, 1);
    backdrop.fillCircle(661, 168, 3);

    if (kind === "blackjack") {
      // Dealer & Player cobalt felt zones + center rule plaque
      backdrop.fillStyle(0x071631, 0.65);
      backdrop.fillRoundedRect(130, 56, 460, 126, 16);
      backdrop.fillRoundedRect(110, 232, 500, 132, 16);
      backdrop.lineStyle(1, 0x3b82f6, 0.35);
      backdrop.strokeRoundedRect(130, 56, 460, 126, 16);
      backdrop.strokeRoundedRect(110, 232, 500, 132, 16);

      backdrop.fillStyle(0x050b18, 0.92);
      backdrop.fillRoundedRect(175, 191, 370, 34, 10);
      backdrop.lineStyle(1.2, 0x22d3ee, 0.72);
      backdrop.strokeRoundedRect(175, 191, 370, 34, 10);
      return;
    }

    // Video Poker play bay & card slots
    backdrop.fillStyle(0x071631, 0.68);
    backdrop.fillRoundedRect(80, 146, 560, 214, 16);
    backdrop.lineStyle(1, 0x22d3ee, 0.38);
    backdrop.strokeRoundedRect(80, 146, 560, 214, 16);
    for (let i = 0; i < 5; i += 1) {
      const slotX = 136 + i * 112;
      backdrop.lineStyle(1, 0x7dd3fc, 0.18);
      backdrop.strokeRoundedRect(slotX - 46, 186, 92, 128, 9);
    }
  }

  drawTableBackdrop(kind) {
    if (kind === "blackjack" || kind === "poker") {
      this.drawExpeditionTableBackdrop(kind);
      return;
    }
    const backdrop = this.add.graphics();
    const width = 720;
    backdrop.fillStyle(0x050b18, 1);
    backdrop.fillRoundedRect(0, 0, width, 440, 18);

    if (kind === "dice" || kind === "craps") {
      // Midnight Cobalt & Electric Cyan Craps Arena (720x440)
      backdrop.fillStyle(0x050b18, 1);
      backdrop.fillRoundedRect(0, 0, width, 440, 18);
      backdrop.fillStyle(0x0a162d, 1);
      backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
      backdrop.fillStyle(0x0b2247, 1);
      backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x103166, 0.72);
      backdrop.fillEllipse(360, 212, 540, 310);
      backdrop.fillStyle(0x153e7a, 0.34);
      backdrop.fillEllipse(360, 206, 310, 210);
      backdrop.lineStyle(2, 0x22d3ee, 0.75);
      backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.lineStyle(1, 0x7dd3fc, 0.22);
      backdrop.strokeRoundedRect(24, 24, width - 48, 392, 10);
      backdrop.lineStyle(2, 0x3b82f6, 0.45);
      backdrop.strokeRoundedRect(216, 70, 288, 286, 28);
      backdrop.fillStyle(0x071631, 0.55);
      backdrop.fillRoundedRect(222, 76, 276, 274, 24);
      return;
    }

    if (kind === "baccarat") {
      // Deep Sapphire & Cyan Punto Banco Table (720x440)
      backdrop.fillStyle(0x050b18, 1);
      backdrop.fillRoundedRect(0, 0, width, 440, 18);
      backdrop.fillStyle(0x0a162d, 1);
      backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
      backdrop.fillStyle(0x0b2247, 1);
      backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x103166, 0.68);
      backdrop.fillEllipse(360, 224, 560, 320);
      backdrop.lineStyle(2, 0x22d3ee, 0.78);
      backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.lineStyle(1, 0x7dd3fc, 0.22);
      backdrop.strokeRoundedRect(24, 24, width - 48, 392, 10);
      backdrop.fillStyle(0x071631, 0.78);
      backdrop.fillRoundedRect(54, 92, 282, 230, 16);
      backdrop.fillRoundedRect(384, 92, 282, 230, 16);
      backdrop.lineStyle(1.5, 0x3b82f6, 0.55);
      backdrop.strokeRoundedRect(54, 92, 282, 230, 16);
      backdrop.strokeRoundedRect(384, 92, 282, 230, 16);
      return;
    }

    if (kind === "threecard") {
      // Deep Sapphire & Neon Cyan Three Card Poker Felt (720x440)
      backdrop.fillStyle(0x050b18, 1);
      backdrop.fillRoundedRect(0, 0, width, 440, 18);
      backdrop.fillStyle(0x0a162d, 1);
      backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
      backdrop.fillStyle(0x0b2247, 1);
      backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x103166, 0.62);
      backdrop.fillEllipse(360, 224, 540, 310);
      backdrop.lineStyle(2, 0x22d3ee, 0.75);
      backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x071631, 0.72);
      backdrop.fillRoundedRect(120, 62, 480, 144, 14);
      backdrop.fillRoundedRect(120, 224, 480, 144, 14);
      backdrop.lineStyle(1.2, 0x3b82f6, 0.5);
      backdrop.strokeRoundedRect(120, 62, 480, 144, 14);
      backdrop.strokeRoundedRect(120, 224, 480, 144, 14);
      return;
    }

    if (kind === "coin") {
      // Midnight Cobalt & Electric Cyan Coin Arena (720x440)
      backdrop.fillStyle(0x050b18, 1);
      backdrop.fillRoundedRect(0, 0, width, 440, 18);
      backdrop.fillStyle(0x0a162d, 1);
      backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
      backdrop.fillStyle(0x0b2247, 1);
      backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.fillStyle(0x103166, 0.52);
      backdrop.fillEllipse(360, 206, 460, 300);
      backdrop.fillStyle(0x22d3ee, 0.14);
      backdrop.fillCircle(360, 206, 148);
      backdrop.lineStyle(2, 0x22d3ee, 0.72);
      backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
      backdrop.lineStyle(1.5, 0x7dd3fc, 0.28);
      backdrop.strokeCircle(360, 206, 134);
      backdrop.strokeCircle(360, 206, 118);
      return;
    }

    // European Roulette Cobalt Neon Table (720x440)
    backdrop.fillStyle(0x050b18, 1);
    backdrop.fillRoundedRect(0, 0, width, 440, 18);
    backdrop.fillStyle(0x0a162d, 1);
    backdrop.fillRoundedRect(8, 8, width - 16, 424, 18);
    backdrop.fillStyle(0x0b2247, 1);
    backdrop.fillRoundedRect(16, 16, width - 32, 408, 14);
    backdrop.fillStyle(0x103166, 0.56);
    backdrop.fillEllipse(224, 226, 360, 350);
    backdrop.lineStyle(2, 0x22d3ee, 0.72);
    backdrop.strokeRoundedRect(16, 16, width - 32, 408, 14);
    backdrop.lineStyle(1, 0x7dd3fc, 0.22);
    backdrop.strokeRoundedRect(24, 24, width - 48, 392, 10);
    // Right pocket readout panel bay
    backdrop.fillStyle(0x071631, 0.9);
    backdrop.fillRoundedRect(422, 44, 260, 352, 16);
    backdrop.lineStyle(1.5, 0x22d3ee, 0.62);
    backdrop.strokeRoundedRect(422, 44, 260, 352, 16);
  }

  setMode(mode) {
    this.spinTimer?.remove();
    this.spinTimer = undefined;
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
    this.children.removeAll(true);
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
    if (this.mode === "blackjack") this.drawBlackjack();
    else if (this.mode === "baccarat") this.drawBaccarat();
    else if (this.mode === "roulette") this.drawRoulette();
    else if (this.mode === "poker") this.drawVideoPoker();
    else if (this.mode === "threecard") this.drawThreeCardPoker();
    else if (this.mode === "craps") this.drawCraps();
    else if (this.mode === "dice") this.drawDice();
    else this.drawCoin();
    const isWide = isWideTableMode(this.mode);
    const isCardTable =
      this.mode === "blackjack" ||
      this.mode === "poker" ||
      this.mode === "baccarat" ||
      this.mode === "threecard";
    if (typeof gameContainer !== "undefined" && gameContainer) {
      gameContainer.classList.remove("slot-mode", "casino-cabinet");
      gameContainer.classList.toggle("wide-mode", isWide);
      gameContainer.classList.toggle("adventure-table", isCardTable);
    }
    if (typeof document !== "undefined") {
      document.querySelector(".game-card")?.classList.remove("slots-active");
      document.querySelector(".controls")?.classList.remove("casino-deck");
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

  drawBlackjack() {
    this.drawTableBackdrop("blackjack");
    this.addText(360, 32, "21  ·  MIDNIGHT COBALT TABLE", {
      color: "#22d3ee",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 3,
    }).setOrigin(0.5);
    this.addText(360, 179, "DEALER STANDS ON 17  ·  BLACKJACK PAYS 3:2", {
      color: "#93c5fd",
      fontSize: "9px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.dealerScoreBadge = this.addText(162, 72, "DEALER", {
      color: "#e6f4ff",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.2,
    }).setOrigin(0, 0.5);
    this.playerScoreBadge = this.addText(132, 248, "PLAYER HAND", {
      color: "#e6f4ff",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.2,
    }).setOrigin(0, 0.5);
    this.statusText = this.addText(360, 208, "Place a bet, then deal.", {
      color: "#7dd3fc",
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

    graphics.fillStyle(0x050b18, 1);
    graphics.fillCircle(0, 4, 162);
    graphics.fillStyle(0x1d4ed8, 1);
    graphics.fillCircle(0, 0, 160);
    graphics.fillStyle(0x22d3ee, 1);
    graphics.fillCircle(0, 0, 156);
    graphics.fillStyle(0x0a162d, 1);
    graphics.fillCircle(0, 0, radius);
    graphics.lineStyle(2, 0x7dd3fc, 0.65);
    graphics.strokeCircle(0, 0, 150);
    graphics.lineStyle(8, 0x102850, 1);
    graphics.strokeCircle(0, 0, 144);
    graphics.fillStyle(0x050b18, 1);
    graphics.fillCircle(0, 0, 138);
    ROULETTE_SEQUENCE.forEach((number, index) => {
      const centerAngle = -Math.PI / 2 + index * slice;
      const color =
        number === 0
          ? 0x0284c7
          : ROULETTE_RED.has(number)
            ? 0x9c3438
            : 0x0d1526;
      graphics.fillStyle(color, 1);
      graphics.lineStyle(1, 0x22d3ee, 0.45);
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
        { color: "#e6f4ff", fontSize: "10px", fontStyle: "bold" },
      ).setOrigin(0.5);
      label.setRotation(centerAngle + Math.PI / 2);
      this.rouletteWheel.add(label);
    });

    graphics.fillStyle(0x1e3a8a, 1);
    graphics.fillCircle(0, 0, 108);
    graphics.fillStyle(0x0a162d, 1);
    graphics.fillCircle(0, 0, 104);
    graphics.fillStyle(0x0e2a54, 1);
    graphics.fillCircle(0, 0, 97);
    graphics.lineStyle(1, 0x22d3ee, 0.42);
    graphics.strokeCircle(0, 0, 92);
    graphics.fillStyle(0x071631, 1);
    graphics.fillCircle(0, 0, 80);
    graphics.lineStyle(2, 0x22d3ee, 0.78);
    graphics.strokeCircle(0, 0, 80);
    graphics.fillStyle(0x1d4ed8, 1);
    graphics.fillCircle(0, 0, 22);
    graphics.fillStyle(0x22d3ee, 1);
    graphics.fillCircle(-2, -3, 15);
    graphics.fillStyle(0xe6f4ff, 0.7);
    graphics.fillCircle(-6, -7, 4.5);
    graphics.lineStyle(3, 0x3b82f6, 0.85);
    graphics.lineBetween(-62, 0, 62, 0);
    graphics.lineBetween(0, -62, 0, 62);
    graphics.fillStyle(0x7dd3fc, 1);
    graphics.fillCircle(0, 0, 6);
    this.rouletteWheel.addAt(graphics, 0);
    this.rouletteBall = this.add
      .circle(cx, cy - 144, 7, 0xe6f4ff)
      .setStrokeStyle(2, 0x22d3ee);
    this.rouletteBallMotion = { angle: -Math.PI / 2, radius: 144 };

    const pointer = this.add.graphics();
    pointer.fillStyle(0x22d3ee, 1);
    pointer.fillTriangle(cx, cy - 156, cx - 12, cy - 178, cx + 12, cy - 178);
    pointer.lineStyle(2, 0xe6f4ff, 0.85);
    pointer.strokeTriangle(cx, cy - 156, cx - 12, cy - 178, cx + 12, cy - 178);

    // Right pocket readout panel
    this.addText(552, 74, "EUROPEAN ROULETTE", {
      color: "#22d3ee",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 2.2,
    }).setOrigin(0.5);
    this.addText(552, 98, "YOUR SELECTED POCKET", {
      color: "#93c5fd",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.5,
    }).setOrigin(0.5);

    this.roulettePickBg = this.add
      .rectangle(552, 174, 132, 108, 0x0284c7)
      .setStrokeStyle(2.5, 0x22d3ee, 0.9);
    this.roulettePickNumberText = this.addText(552, 166, "0", {
      color: "#e6f4ff",
      fontSize: "46px",
      fontStyle: "bold",
    }).setOrigin(0.5);
    this.roulettePickColorText = this.addText(552, 210, "COBALT ZERO", {
      color: "#7dd3fc",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.4,
    }).setOrigin(0.5);

    this.addText(552, 266, "STRAIGHT-UP PAYOUT", {
      color: "#93c5fd",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.4,
    }).setOrigin(0.5);
    this.addText(552, 290, "35 : 1  (36×)", {
      color: "#e6f4ff",
      fontSize: "20px",
      fontStyle: "bold",
    }).setOrigin(0.5);

    this.rouletteStatus = this.addText(
      552,
      348,
      "Pick a pocket below, then spin.",
      {
        color: "#bae6fd",
        fontSize: "12px",
        align: "center",
        wordWrap: { width: 224 },
      },
    ).setOrigin(0.5);

    this.refreshSelectionPreview();
  }

  drawVideoPoker() {
    this.drawTableBackdrop("poker");
    this.addText(360, 32, "COBALT DRAW POKER  ·  FIVE-CARD QUEST", {
      color: "#22d3ee",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 3,
    }).setOrigin(0.5);
    this.pokerPaytableRows = new Map();
    const ledger = this.add.graphics();
    ledger.fillStyle(0x050b18, 0.92);
    ledger.fillRoundedRect(46, 50, 628, 48, 10);
    ledger.lineStyle(1, 0x22d3ee, 0.58);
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
        color: "#e6f4ff",
        fontSize: "10px",
        fontStyle: "bold",
        letterSpacing: 0.6,
      }).setOrigin(0.5);
      this.pokerPaytableRows.set(tier, text);
    });

    this.pokerStatus = this.addText(
      360,
      121,
      "Deal five cards, then mark any cards to hold.",
      {
        color: "#7dd3fc",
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
    this.addText(360, 42, "DICE PIT  ·  HIGH-CONTRAST DICE ROLL", {
      color: "#22d3ee",
      fontSize: "14px",
      fontStyle: "bold",
      letterSpacing: 3,
    }).setOrigin(0.5);

    // Left Wing: Live Selected Face Preview
    const leftCard = this.add.graphics();
    leftCard.fillStyle(0x0a162d, 0.9);
    leftCard.fillRoundedRect(46, 114, 148, 196, 14);
    leftCard.lineStyle(1.5, 0x22d3ee, 0.68);
    leftCard.strokeRoundedRect(46, 114, 148, 196, 14);
    this.addText(120, 138, "YOUR PICK", {
      color: "#22d3ee",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 2,
    }).setOrigin(0.5);
    this.dicePickGraphics = this.add.graphics();
    this.dicePickGraphics.setPosition(120, 214);
    this.dicePickLabel = this.addText(120, 286, "FACE 1", {
      color: "#e6f4ff",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 1.5,
    }).setOrigin(0.5);

    // Center Pit: Enlarged 168x168 3D-shaded Die
    this.diceShadow = this.add.ellipse(360, 314, 152, 28, 0x050b18, 0.6);
    this.diceContainer = this.add.container(360, 206);
    this.diceFaceGraphics = this.add.graphics();
    this.diceContainer.add(this.diceFaceGraphics);
    const initialFace =
      typeof diceNumber !== "undefined" ? Number(diceNumber.value || 1) : 1;
    this.drawDieFace(initialFace);

    // Right Wing: Odds & Return Plaque
    const rightCard = this.add.graphics();
    rightCard.fillStyle(0x0a162d, 0.9);
    rightCard.fillRoundedRect(526, 114, 148, 196, 14);
    rightCard.lineStyle(1.5, 0x22d3ee, 0.68);
    rightCard.strokeRoundedRect(526, 114, 148, 196, 14);
    this.addText(600, 142, "EXACT HIT", {
      color: "#22d3ee",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 2,
    }).setOrigin(0.5);
    this.addText(600, 196, "5×", {
      color: "#e6f4ff",
      fontSize: "48px",
      fontStyle: "bold",
      fontFamily: "Georgia, Times New Roman, serif",
    }).setOrigin(0.5);
    this.addText(600, 248, "4 : 1 ODDS", {
      color: "#7dd3fc",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 1.4,
    }).setOrigin(0.5);
    this.addText(600, 278, "INCLUDES STAKE", {
      color: "#93c5fd",
      fontSize: "9px",
      fontStyle: "bold",
      letterSpacing: 1,
    }).setOrigin(0.5);

    this.diceStatus = this.addText(360, 388, "Pick a face below, then roll.", {
      color: "#7dd3fc",
      fontSize: "13px",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 500 },
    }).setOrigin(0.5);
    this.refreshSelectionPreview();
  }

  drawCoin() {
    this.drawTableBackdrop("coin");
    this.addText(360, 42, "NEON COIN TOSS  ·  HEADS OR TAILS", {
      color: "#22d3ee",
      fontSize: "14px",
      fontStyle: "bold",
      letterSpacing: 3,
    }).setOrigin(0.5);

    // Left Wing: Active Call Card
    const leftCard = this.add.graphics();
    leftCard.fillStyle(0x0a162d, 0.9);
    leftCard.fillRoundedRect(46, 116, 152, 186, 14);
    leftCard.lineStyle(1.5, 0x22d3ee, 0.68);
    leftCard.strokeRoundedRect(46, 116, 152, 186, 14);
    this.addText(122, 148, "YOUR CALL", {
      color: "#22d3ee",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 2,
    }).setOrigin(0.5);
    this.coinCallValue = this.addText(122, 212, "HEADS", {
      color: "#e6f4ff",
      fontSize: "26px",
      fontStyle: "bold",
      fontFamily: "Georgia, Times New Roman, serif",
    }).setOrigin(0.5);
    this.addText(122, 260, "50 / 50 FAIR CALL", {
      color: "#93c5fd",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1,
    }).setOrigin(0.5);

    // Center Pedestal: Large Sculpted Medallion
    this.coinShadow = this.add.ellipse(360, 316, 140, 26, 0x050b18, 0.55);
    this.coinContainer = this.add.container(360, 205);
    const coin = this.add.graphics();
    coin.fillStyle(0x1d4ed8, 1);
    coin.fillCircle(0, 0, 90);
    coin.fillStyle(0x22d3ee, 1);
    coin.fillCircle(0, 0, 81);
    coin.lineStyle(3, 0x0a162d, 0.9);
    coin.strokeCircle(0, 0, 71);
    coin.lineStyle(1.5, 0xe6f4ff, 0.65);
    coin.strokeCircle(0, 0, 63);
    this.coinContainer.add(coin);
    this.coinFace = this.addText(0, 0, "L", {
      color: "#050b18",
      fontSize: "58px",
      fontStyle: "bold",
      fontFamily: "Georgia, Times New Roman, serif",
    }).setOrigin(0.5);
    this.coinContainer.add(this.coinFace);

    // Right Wing: Payout Plaque
    const rightCard = this.add.graphics();
    rightCard.fillStyle(0x0a162d, 0.9);
    rightCard.fillRoundedRect(522, 116, 152, 186, 14);
    rightCard.lineStyle(1.5, 0x22d3ee, 0.68);
    rightCard.strokeRoundedRect(522, 116, 152, 186, 14);
    this.addText(598, 148, "CORRECT CALL", {
      color: "#22d3ee",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.addText(598, 204, "2×", {
      color: "#e6f4ff",
      fontSize: "48px",
      fontStyle: "bold",
      fontFamily: "Georgia, Times New Roman, serif",
    }).setOrigin(0.5);
    this.addText(598, 260, "1 : 1 RETURN", {
      color: "#7dd3fc",
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 1.4,
    }).setOrigin(0.5);

    this.coinStatus = this.addText(
      360,
      388,
      "Call Heads or Tails below, then toss.",
      {
        color: "#7dd3fc",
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
      color: "#22d3ee",
      fontSize: "14px",
      fontStyle: "bold",
      letterSpacing: 2.6,
    }).setOrigin(0.5);
    this.addText(195, 114, "PLAYER (PUNTO)", {
      color: "#7dd3fc",
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.addText(525, 114, "BANKER (BANCO)", {
      color: "#22d3ee",
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.baccaratBetLabel = this.addText(
      360,
      70,
      "ACTIVE WAGER: PLAYER (1:1)",
      {
        color: "#e6f4ff",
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
        color: "#7dd3fc",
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
        color: result.winner === label.toLowerCase() ? "#22d3ee" : "#e6f4ff",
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
      color: "#22d3ee",
      fontSize: "14px",
      fontStyle: "bold",
      letterSpacing: 2.6,
    }).setOrigin(0.5);
    this.addText(360, 82, "DEALER HAND", {
      color: "#93c5fd",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.6,
    }).setOrigin(0.5);
    this.addText(360, 244, "PLAYER HAND", {
      color: "#7dd3fc",
      fontSize: "11px",
      fontStyle: "bold",
      letterSpacing: 1.6,
    }).setOrigin(0.5);
    this.threecardBetLabel = this.addText(
      360,
      213,
      "ACTIVE WAGER: ANTE + BONUS",
      {
        color: "#e6f4ff",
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
        color: "#7dd3fc",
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
        color: "#22d3ee",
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
      color: "#22d3ee",
      fontSize: "13px",
      fontStyle: "bold",
      letterSpacing: 2.5,
    }).setOrigin(0.5);

    const leftCard = this.add.graphics();
    leftCard.fillStyle(0x0a162d, 0.9);
    leftCard.fillRoundedRect(40, 114, 156, 196, 14);
    leftCard.lineStyle(1.5, 0x22d3ee, 0.68);
    leftCard.strokeRoundedRect(40, 114, 156, 196, 14);
    this.addText(118, 142, "ACTIVE WAGER", {
      color: "#22d3ee",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.crapsBetLabel = this.addText(118, 194, "PASS LINE\n7 / 11 WIN · POINT", {
      color: "#e6f4ff",
      fontSize: "15px",
      fontStyle: "bold",
      align: "center",
    }).setOrigin(0.5);
    this.crapsPointText = this.addText(118, 266, "PUCK: OFF", {
      color: "#7dd3fc",
      fontSize: "12px",
      fontStyle: "bold",
      letterSpacing: 1.2,
    }).setOrigin(0.5);

    this.crapsDiceShadows = [
      this.add.ellipse(305, 294, 96, 20, 0x050b18, 0.6),
      this.add.ellipse(415, 294, 96, 20, 0x050b18, 0.6),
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
    rightCard.fillStyle(0x0a162d, 0.9);
    rightCard.fillRoundedRect(524, 114, 156, 196, 14);
    rightCard.lineStyle(1.5, 0x22d3ee, 0.68);
    rightCard.strokeRoundedRect(524, 114, 156, 196, 14);
    this.addText(602, 142, "ROLL SEQUENCE", {
      color: "#22d3ee",
      fontSize: "10px",
      fontStyle: "bold",
      letterSpacing: 1.8,
    }).setOrigin(0.5);
    this.crapsRollsText = this.addText(602, 214, "Come-out roll\nready to throw.", {
      color: "#bae6fd",
      fontSize: "12px",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 136 },
    }).setOrigin(0.5);

    this.crapsStatus = this.addText(360, 388, "Pick a Craps bet below, then roll the dice.", {
      color: "#7dd3fc",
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
        this.roulettePickBg.setFillStyle(0x0a162d);
        this.roulettePickNumberText?.setFontSize?.("38px");
        this.roulettePickNumberText?.setText("—");
        this.roulettePickColorText?.setText("TAP BOARD BELOW");
        return;
      }
      if (picks.length === 1) {
        const single = picks[0];
        if (typeof single === "string") {
          this.roulettePickBg.setFillStyle(
            single === "red" ? 0x9c3438 : single === "black" ? 0x0d1526 : 0x0284c7,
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
          isZero ? 0x0284c7 : isRed ? 0x9c3438 : 0x0d1526,
        );
        this.roulettePickNumberText?.setFontSize?.("46px");
        this.roulettePickNumberText?.setText(String(single));
        this.roulettePickColorText?.setText(
          isZero ? "COBALT ZERO" : isRed ? "RUBY RED" : "OBSIDIAN BLACK",
        );
        return;
      }
      this.roulettePickBg.setFillStyle(0x0e2a54);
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
    graphics.fillStyle(0x9cb9df, 1);
    graphics.fillRoundedRect(-half + 4, -half + 6, size, size, corner);
    // Cool ice-white top face
    graphics.fillStyle(0xf2f8ff, 1);
    graphics.fillRoundedRect(-half, -half, size, size, corner);
    graphics.lineStyle(Math.max(2, size * 0.022), 0x22d3ee, 1);
    graphics.strokeRoundedRect(-half, -half, size, size, corner);
    // Inner face bevel line
    graphics.lineStyle(1, 0xffffff, 0.8);
    graphics.strokeRoundedRect(-half + 4, -half + 4, size - 8, size - 8, Math.max(4, corner - 3));
    visiblePips.forEach((position) => {
      const [x, y] = pipPositions[position];
      graphics.fillStyle(face === 1 ? 0x0284c7 : 0x050b18, 1);
      graphics.fillCircle(x, y, face === 1 ? pipRadius * 1.32 : pipRadius);
      graphics.fillStyle(0xffffff, 0.25);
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
      .rectangle(x, y, width, 40, 0x0e1f3d)
      .setStrokeStyle(1.5, 0x22d3ee, 0.85)
      .setInteractive({ useHandCursor: true });
    const led = this.add
      .circle(x + width / 2 - 10, y - 13, 2.5, 0x38bdf8)
      .setAlpha(0.35);
    const text = this.addText(x, y, label, {
      color: "#e6f4ff",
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
      background.setFillStyle(0x22d3ee);
      text.setColor("#050b18");
    });
    background.on("pointerout", () => {
      background.setFillStyle(0x0e1f3d);
      text.setColor("#e6f4ff");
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
    const inkColor = isRed ? "#b23b46" : "#0b1930";
    const suitSymbol = SUIT_SYMBOLS[card.suit] ?? "?";
    const halfW = width / 2;
    const halfH = height / 2;

    const gfx = this.add.graphics();
    // Soft grounded shadow
    gfx.fillStyle(0x050b18, 0.62);
    gfx.fillRoundedRect(-halfW + 3, -halfH + 6, width, height, 9);

    if (hidden) {
      // Cobalt & Electric Cyan Card Back
      gfx.fillStyle(0x0a162d, 1);
      gfx.fillRoundedRect(-halfW, -halfH, width, height, 9);
      gfx.lineStyle(2, 0x22d3ee, 0.92);
      gfx.strokeRoundedRect(-halfW, -halfH, width, height, 9);
      gfx.fillStyle(0x102850, 1);
      gfx.fillRoundedRect(-halfW + 6, -halfH + 6, width - 12, height - 12, 6);
      gfx.lineStyle(1, 0x7dd3fc, 0.48);
      gfx.strokeRoundedRect(-halfW + 6, -halfH + 6, width - 12, height - 12, 6);
      gfx.lineStyle(1, 0x3b82f6, 0.2);
      for (let d = -24; d <= 24; d += 12) {
        gfx.lineBetween(-halfW + 10, d, halfW - 10, d + 18);
        gfx.lineBetween(-halfW + 10, d + 18, halfW - 10, d);
      }
      gfx.fillStyle(0x071631, 0.95);
      gfx.fillCircle(0, 0, 17);
      gfx.lineStyle(1.5, 0x22d3ee, 0.85);
      gfx.strokeCircle(0, 0, 17);
      gfx.strokeCircle(0, 0, 12);
      container.add(gfx);
      container.add(
        this.addText(0, 0, "✦", {
          color: "#22d3ee",
          fontSize: "19px",
          fontStyle: "bold",
        }).setOrigin(0.5),
      );
      container.add(this.add.circle(-halfW + 13, -halfH + 13, 2, 0x7dd3fc, 0.78));
      container.add(this.add.circle(halfW - 13, halfH - 13, 2, 0x7dd3fc, 0.78));
      return container;
    }

    // Crisp ice-white card face
    gfx.fillStyle(0xf4f9ff, 1);
    gfx.fillRoundedRect(-halfW, -halfH, width, height, 9);
    gfx.lineStyle(2, 0x22d3ee, 0.92);
    gfx.strokeRoundedRect(-halfW, -halfH, width, height, 9);
    gfx.lineStyle(1, 0x93c5fd, 0.72);
    gfx.strokeRoundedRect(-halfW + 5, -halfH + 5, width - 10, height - 10, 6);

    // Subtle central medallion behind suit
    gfx.fillStyle(0xe6f0ff, 0.9);
    gfx.fillCircle(0, 2, Math.round(width * 0.25));
    gfx.lineStyle(1, 0x3b82f6, 0.4);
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
          color: "#2563eb",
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
    highlightFrame.lineStyle(3, 0x22d3ee, 1);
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
      .rectangle(0, -halfH - 11, 64, 20, 0x0e1f3d)
      .setStrokeStyle(1.5, 0x22d3ee, 1)
      .setVisible(false);
    const holdRibbonText = this.addText(0, -halfH - 11, "HELD", {
      color: "#e6f4ff",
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
        bay.lineStyle(activeBay ? 2 : 1, activeBay ? 0x22d3ee : 0x3b82f6, activeBay ? 0.9 : 0.35);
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
      tint: [0x22d3ee, 0x3b82f6, 0x7dd3fc, 0xe6f4ff],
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
    const halo = this.add.circle(center.x, center.y, 22, TABLE_WIN_COLOR, 0.35);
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
  void showGameSplash(mode);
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
    if (response.resumed) { resultDisplay.textContent = "Video poker hand resumed. Choose cards to hold, then draw."; } else { resultDisplay.textContent = "Choose cards to hold, then draw."; }
    spinLabel.textContent = "Draw";
  }
  window.scrollTo({ top: 0, behavior: REDUCE_MOTION ? "auto" : "smooth" });
  void playCue("ui");
}

function returnToTableGallery({ pushHistory = true } = {}) {
  if (pendingRequestId) return;
  if (tableFullscreenActive) {
    void toggleTableFullscreen(false);
  }
  exitImmersiveGame();
  syncRoomView("gallery", { pushHistory });
  window.scrollTo({ top: 0, behavior: REDUCE_MOTION ? "auto" : "smooth" });
  void playCue("ui");
}

async function enterImmersiveGame() {
  if (immersiveActive) return;
  immersiveActive = true;
  document.body.classList.add("immersive-game");
  if (document.fullscreenElement === gameCard) {
    try {
      await document.exitFullscreen();
    } catch {}
  }
  try {
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      const target =
        document.documentElement.requestFullscreen
          ? document.documentElement
          : gameCard;
      const fullscreenPromise = target.requestFullscreen();
      const fullscreenTimeout = new Promise((_resolve, reject) => {
        window.setTimeout(() => reject(new Error("Full-screen request timed out.")), 1500);
      });
      await Promise.race([fullscreenPromise, fullscreenTimeout]).catch(() => {});
      await new Promise((resolve) => window.setTimeout(resolve, 60));
      usedNativeFullscreen = Boolean(document.fullscreenElement);
      const isMobileViewport =
        window.matchMedia?.("(pointer: coarse)")?.matches ||
        window.innerWidth <= 960;
      if (usedNativeFullscreen && isMobileViewport && screen.orientation?.lock) {
        await screen.orientation.lock("landscape").catch(() => {});
      }
    }
  } catch (error) {
    usedNativeFullscreen = false;
    console.debug(
      "Native fullscreen unavailable; using CSS 100dvh / 100vw fallback.",
      error,
    );
  }
  if (exitToLobbyBtn) exitToLobbyBtn.hidden = false;
  window.setTimeout(() => loungeScene?.scale?.refresh(), 50);
  window.setTimeout(() => loungeScene?.scale?.refresh(), 180);
}

async function exitImmersiveGame() {
  if (!immersiveActive) return;
  immersiveActive = false;
  usedNativeFullscreen = false;
  document.body.classList.remove("immersive-game");
  if (exitToLobbyBtn) exitToLobbyBtn.hidden = true;
  window.clearInterval(splashFxTimer);
  splashFxTimer = undefined;
  if (typeof takeoverFx !== "undefined") takeoverFx.stop();
  try {
    screen.orientation?.unlock?.();
  } catch {}
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
    }
  } catch {}
  window.setTimeout(() => loungeScene?.scale?.refresh(), 50);
}

function setSplashCue(text) {
  if (splashCue) splashCue.textContent = text;
}

function warmSplashAudio() {
  if (!AudioContextClass) return;
  try {
    audioContext ??= new AudioContextClass();
    void audioContext.resume();
  } catch {}
  warmStudioAudioPool();
}

function armSplashFx() {
  window.clearInterval(splashFxTimer);
  if (typeof takeoverFx !== "undefined") {
    takeoverFx.triggerTakeover({ preset: "ambient", intensity: 0.6 });
  }
  splashFxTimer = window.setInterval(() => {
    if (gameSplashHidden) {
      window.clearInterval(splashFxTimer);
      splashFxTimer = undefined;
      return;
    }
    if (typeof takeoverFx !== "undefined") {
      takeoverFx.triggerTakeover({ preset: "ambient", intensity: 0.55 });
    }
  }, 2600);
}

function showGameSplash(mode) {
  if (!gameSplash) return;
  if (appLoader && !appLoader.classList.contains("is-ready")) {
    window.setTimeout(() => showGameSplash(mode), 40);
    return;
  }
  if (gameSplashShown && !gameSplashHidden) {
    const copy = GAME_HEADER_COPY[mode] ?? GAME_HEADER_COPY.blackjack;
    if (splashTitle) splashTitle.textContent = copy[0];
    if (splashTagline) splashTagline.textContent = copy[1];
    return;
  }
  const copy = GAME_HEADER_COPY[mode] ?? GAME_HEADER_COPY.blackjack;
  if (splashTitle) splashTitle.textContent = copy[0];
  if (splashTagline) splashTagline.textContent = copy[1];
  setSplashCue("Preparing the table…");
  gameSplash.hidden = false;
  gameSplashHidden = false;
  window.requestAnimationFrame(() => {
    gameSplash.classList.add("splash-visible");
    gameSplashShown = true;
    gameSplashShownAt = performance.now();
    armSplashFx();
    warmSplashAudio();
    completeGameLaunch();
  });
}

function hideGameSplash() {
  if (gameSplashHidden || !gameSplashShown || !gameSplash) return;
  gameSplashHidden = true;
  window.clearInterval(splashFxTimer);
  splashFxTimer = undefined;
  if (typeof takeoverFx !== "undefined") takeoverFx.stop();
  gameSplash.classList.remove("splash-visible");
  gameSplash.classList.add("splash-exit");
  window.setTimeout(() => {
    gameSplash.hidden = true;
    gameSplash.classList.remove("splash-exit");
    gameContainer.classList.add("game-stage-enter");
    if (loungeScene && typeof loungeScene.playStageEntrance === "function") {
      loungeScene.playStageEntrance();
    }
    window.setTimeout(() => {
      gameContainer.classList.remove("game-stage-enter");
    }, 900);
  }, 400);
}

function completeGameLaunch() {
  if (gameSplashHidden || !gameSplashShown) return;
  if (!stageReady || !sessionReady) {
    window.setTimeout(completeGameLaunch, 40);
    return;
  }
  if (performance.now() - gameSplashShownAt < 750) {
    window.setTimeout(completeGameLaunch, 40);
    return;
  }
  hideGameSplash();
}

function setMode(mode) {
  if (!GAME_MODES.includes(mode) || pendingRequestId || mode === currentMode || !loungeScene) {
    return;
  }
  if (typeof disabledLobbyGames !== "undefined" && disabledLobbyGames.has(mode)) {
    if (typeof resultDisplay !== "undefined" && resultDisplay) {
      resultDisplay.className = "result loss";
      resultDisplay.textContent =
        "This table is currently paused by the operator. Choose another table from the menu.";
    }
    return;
  }
  if (blackjackActive || pokerActive) {
    if (typeof resultDisplay !== "undefined" && resultDisplay) {
      resultDisplay.className = "result loss";
      resultDisplay.textContent =
        "Finish your active hand before switching to another table.";
    }
    return;
  }
  currentMode = mode;
  bonusDisplay.hidden = true;
  bonusMusicUntil = 0;
  syncGameModeUI(mode);
  betInput.disabled = false;
  loungeScene.setMode(mode);
  updateConnection(socket.connected);
  updateGameUrl();
  window.requestAnimationFrame?.(() => loungeScene?.scale?.refresh());
}

function updateGameUrl({ push = false } = {}) {
  const url = new URL(window.location.href);
  url.searchParams.delete("wheel");
  if (typeof roomView !== "undefined" && roomView === "gallery") {
    url.searchParams.delete("game");
    url.hash = "";
  } else {
    url.searchParams.set("game", currentMode);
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
  if (response.resumed) { resultDisplay.textContent = "Video poker hand resumed. Choose cards to hold, then draw."; } else { resultDisplay.textContent = "Choose cards to hold, then draw."; }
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
  backgroundColor: 0x050b18,
  scene: LoungeScene,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
    antialiasGL: true,
    pixelArt: false,
    powerPreference: LOW_POWER_RENDERING ? "low-power" : "high-performance",
    roundPixels: false,
  },
});

if (roomView === "stage" && GAME_MODES.includes(currentMode)) {
  showGameSplash(currentMode);
  if (requestedParams.get("fullscreen") === "1") {
    setTableFullscreenActive(true);
  }
}

document.querySelector("#play-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!socket.connected || !loungeScene || pendingRequestId)
    return;

  const bet = Number(betInput.value);
  const maximumBet = 100;
  if (!Number.isSafeInteger(bet) || bet < 1 || bet > maximumBet) {
    resultDisplay.className = "result loss";
    resultDisplay.textContent = "Enter a whole-number bet from 1 to 100 credits.";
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
  if (currentMode === "blackjack") {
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
exitToLobbyBtn?.addEventListener("click", () => {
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
    updateConnection(socket.connected);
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
    resultDisplay.textContent =
      "Connected to Table Room. Pick a board game above or place your wager.";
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
      else void playCue("win");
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
    bonusAudio.announceOutcome({
      game: response.game,
      outcome:
        response.result.outcome ??
        response.result.result ??
        response.result.message,
      net: response.net,
      payout: response.payout,
    });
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
    finish();
  }
});
socket.on("game_error", ({ requestId, error }) => {
  if (requestId !== pendingRequestId) return;
  loungeScene?.spinTimer?.remove();
  if (loungeScene) {
    loungeScene.spinTimer = undefined;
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
    document.body?.classList?.remove?.("auth-loading");
    updateBalanceDisplay(state.balance);
    sessionReady = true;
    completeGameLaunch();
    socket.connect();
  })
  .catch((error) => {
    document.body?.classList?.remove?.("auth-loading");
    balanceDisplay.textContent = "Unavailable";
    connectionStatus.textContent = "SERVER UNAVAILABLE";
    sessionReady = true;
    completeGameLaunch();
    resultDisplay.className = "result loss";
    resultDisplay.textContent =
      "Could not start the game. Please reload to try again.";
    failAppLoading(error);
  });
