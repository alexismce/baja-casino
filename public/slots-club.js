(() => {
  const SYMBOLS = ["SEVEN", "WATERMELON", "GRAPES", "ORANGE", "CHERRY"];
  const WHEEL_MULTIPLIERS = [1, 2, 3, 5, 8, 10];
  const WHEEL_COLORS = ["#1e4d3e", "#2b5e4c", "#7c5e25", "#245746", "#9a7630", "#173c30"];
  const LINE_COLORS = ["#e8c981", "#48d597", "#7be3d2", "#f5b942", "#e2858c", "#f3d996", "#6ee7b7", "#fbbf24", "#93c5fd", "#e2e8f0"];
  const ARTIFACT_STORAGE_KEY = "lucky_lounge_artifacts_v1";

  const ARTIFACT_CATALOG = [
    { id: "first-spark", name: "First Spark Coin", rarity: "Common" },
    { id: "dealer-medallion", name: "Brass Dealer Medallion", rarity: "Uncommon" },
    { id: "crystal-die", name: "Crystal Luck Die", rarity: "Rare" },
    { id: "crossword-cipher", name: "Crossword Cipher Tile", rarity: "Rare" },
    { id: "royal-seal", name: "Royal Velvet Seal", rarity: "Epic" },
    { id: "sovereign-crown", name: "Starlight Crown", rarity: "Legendary" },
  ];

  const THEME_ALIASES = {
    egypt: "pharaoh",
    "pharaoh-slots": "pharaoh",
    emerald: "dragon",
    "dragon-slots": "dragon",
    neon: "cyber",
    "cyber-slots": "cyber",
    abyssal: "pirate",
    "pirate-slots": "pirate",
    crimson: "western",
    "western-slots": "western",
    "cosmic-slots": "cosmic",
  };

  const MACHINES = {
    cosmic: {
      gameId: "cosmic-slots",
      title: "Cosmic Fortune",
      kicker: "STARLIGHT CROWN 2× · FEVER RESPIN ACTIVE",
      subtitle: "Payline wins led by Star Crown pay 2× multiplier. Matching cols 1–2 can lock and spark Fever Respins!",
      image: "/src/assets/images/slot_machine_cosmic_1796377263400.jpg",
      bonusDesc: "3×3 Nebula Board pays +1× line bet per completed row or column.",
      bonusTag: "+1× / Line",
      wheelLabel: "Starlight Wheel 1/14 (+Odds)",
      paytable: [
        ["5× Star Crown (2×)", "24× Line Bet"],
        ["5× Nebula / Moon", "8× / 7× Line Bet"],
        ["3–5× Citrus / Gem", "1× – 6× Line Bet"],
        ["3×3 Nebula Row/Col", "+1× Line Bet"],
        ["Hot Streak & Jackpots", "Up to 3× · 15–100×"],
      ],
    },
    pharaoh: {
      gameId: "pharaoh-slots",
      title: "Pharaoh's Golden Tomb",
      kicker: "TOMB RELIC 2× BONUS · 10 PAYLINES",
      subtitle: "Completed 3×3 Tomb Relic rows & columns pay 2× line bet, plus Fever Lock Respins & Jackpots.",
      image: "/src/assets/images/slot_machine_pharaoh_1796377265325.jpg",
      bonusDesc: "Tomb Relic Board awards 2× line bet for every completed row or column.",
      bonusTag: "+2× / Line",
      wheelLabel: "Pharaoh Wheel 1/15 (+Odds)",
      paytable: [
        ["5× Scarab Crest", "12× Line Bet"],
        ["5× Pyramid / Eye", "8× / 7× Line Bet"],
        ["3×3 Relic Row/Col", "+2× Line Bet"],
        ["Fever Lock Respin", "Free 3-Col Respin"],
        ["Hot Streak & Jackpots", "Up to 3× · 15–100×"],
      ],
    },
    dragon: {
      gameId: "dragon-slots",
      title: "Imperial Dragon Dynasty",
      kicker: "DRAGON DYNASTY 3× · HIGH VOLATILITY",
      subtitle: "Imperial Dragon top-symbol paylines ignite a massive 3× multiplier plus Hot Streak escalations.",
      image: "/src/assets/images/slot_machine_dragon_1796377264602.jpg",
      bonusDesc: "3×3 Jade Board awards +1× line bet per completed row or column.",
      bonusTag: "+1× / Line",
      wheelLabel: "Dynasty Wheel 1/14 (+Odds)",
      paytable: [
        ["5× Imperial Dragon (3×)", "36× Line Bet"],
        ["5× Jade Coin / Lantern", "8× / 7× Line Bet"],
        ["3×3 Jade Row/Col", "+1× Line Bet"],
        ["Hot Streak Ladder", "Up to 3× Combo"],
        ["Mystery Jackpots", "15× / 40× / 100×"],
      ],
    },
    cyber: {
      gameId: "cyber-slots",
      title: "Cyber Vault 2099",
      kicker: "OVERCLOCK 1/10 WHEEL · EMERALD MATRIX",
      subtitle: "Triggers the Overclock Multiplier Wheel (up to 10×) on 1 in 10 spins and unlocks Free Bonus Spins!",
      image: "/src/assets/images/slot_machine_cyber_1796377270648.jpg",
      bonusDesc: "3×3 Matrix Board awards +1× line bet per completed row or column.",
      bonusTag: "+1× / Line",
      wheelLabel: "Overclock Wheel 1/10 (+Odds)",
      paytable: [
        ["5× Cyber Core", "12× Line Bet"],
        ["Overclock Wheel", "1 in 10 (1×–10×)"],
        ["3×3 Matrix Row/Col", "+1× Line Bet"],
        ["Hot Streak Ladder", "Up to 3× Combo"],
        ["Mystery Jackpots", "15× / 40× / 100×"],
      ],
    },
    pirate: {
      gameId: "pirate-slots",
      title: "Corsair Kraken Plunder",
      kicker: "CHEST SCATTER +3× · TREASURE REELS",
      subtitle: "Land 3 or more Treasure Chests anywhere across the reels for an instant +3× line bet scatter bounty!",
      image: "/src/assets/images/slot_machine_pirate_1796377265321.jpg",
      bonusDesc: "3×3 Sea Map Board pays +1× line bet per completed row or column.",
      bonusTag: "+1× / Line",
      wheelLabel: "Corsair Wheel 1/15 (+Odds)",
      paytable: [
        ["5× Kraken Skull", "12× Line Bet"],
        ["3+ Chests Anywhere", "+3× Scatter"],
        ["3×3 Map Row/Col", "+1× Line Bet"],
        ["Hot Streak Ladder", "Up to 3× Combo"],
        ["Mystery Jackpots", "15× / 40× / 100×"],
      ],
    },
    western: {
      gameId: "western-slots",
      title: "Outlaw Gold Rush",
      kicker: "SHERIFF STAR 2× · BOUNTY WHEEL 1/12",
      subtitle: "Sheriff Star paylines double to 2× with a 1-in-12 Saloon Bounty Wheel & stacked Free Spins!",
      image: "/src/assets/images/slot_machine_western_1796377265438.jpg",
      bonusDesc: "3×3 Vault Board awards +1× line bet per completed row or column.",
      bonusTag: "+1× / Line",
      wheelLabel: "Bounty Wheel 1/12 (+Odds)",
      paytable: [
        ["5× Sheriff Star (2×)", "24× Line Bet"],
        ["Sheriff Star Line", "2× Multiplier"],
        ["Bounty Wheel", "1 in 12 (1×–10×)"],
        ["Hot Streak Ladder", "Up to 3× Combo"],
        ["Mystery Jackpots", "15× / 40× / 100×"],
      ],
    },
  };

  const currencyLabelEl = document.getElementById("club-currency-label");
  const balanceMoneyEl = document.getElementById("club-balance-money");
  const balanceCreditsEl = document.getElementById("club-balance-credits");
  const maintenanceBannerEl = document.getElementById("club-maintenance-banner");

  const trackSelect = document.getElementById("club-track");
  const musicToggleBtn = document.getElementById("club-music-toggle");
  const soundToggleBtn = document.getElementById("club-sound-toggle");
  const volumeSlider = document.getElementById("club-volume");
  const volumeOut = document.getElementById("club-volume-out");

  const jpMiniEl = document.getElementById("jp-mini");
  const jpMajorEl = document.getElementById("jp-major");
  const jpGrandEl = document.getElementById("jp-grand");

  const cabinetEl = document.getElementById("club-cabinet");
  const heroImgEl = document.getElementById("club-hero-img");
  const machineTagEl = document.getElementById("club-machine-tag");
  const machineTitleEl = document.getElementById("club-machine-title");
  const machineSubEl = document.getElementById("club-machine-sub");
  const streakReadoutEl = document.getElementById("club-streak-readout");
  const heatSteps = [
    document.getElementById("heat-1x"),
    document.getElementById("heat-2x"),
    document.getElementById("heat-3x"),
  ];

  const turboBtn = document.getElementById("club-turbo");
  const fortuneCheck = document.getElementById("club-fortune");
  const wheelLabelEl = document.getElementById("club-wheel-label");
  const reelGridEl = document.getElementById("club-reel-grid");
  const paylineSvg = document.getElementById("club-payline-svg");
  const feverBannerEl = document.getElementById("fever-banner");
  const paylinePins = [...document.querySelectorAll("[data-line-pin]")];
  const stopButtons = [...document.querySelectorAll("[data-stop-col]")];

  const winReadoutEl = document.getElementById("club-win-readout");
  const resultTextEl = document.getElementById("club-result-text");
  const winAmountEl = document.getElementById("club-win-amount");
  const wagerCaptionEl = document.getElementById("club-wager-caption");
  const wagerButtons = [...document.querySelectorAll("[data-line-bet]")];
  const realmButtons = [...document.querySelectorAll("[data-realm-btn]")];

  const freeSpinBtn = document.getElementById("club-free-spin-btn");
  const freeCountEl = document.getElementById("club-free-count");
  const spinBtn = document.getElementById("club-spin-btn");
  const slamBtn = document.getElementById("club-slam-btn");
  const autoBtn = document.getElementById("club-auto-btn");

  const bonusGridEl = document.getElementById("club-bonus-grid");
  const bonusTagEl = document.getElementById("club-bonus-tag");
  const bonusDescEl = document.getElementById("club-bonus-desc");
  const bonusStatusEl = document.getElementById("club-bonus-status");
  const rateNoteEl = document.getElementById("club-rate-note");
  const paytableEl = document.getElementById("club-paytable");
  const artifactListEl = document.getElementById("club-artifacts");
  const artifactCountEl = document.getElementById("club-artifact-count");
  const sessionNetEl = document.getElementById("club-session-net");
  const winLogEl = document.getElementById("club-win-log");
  const coinShowerEl = document.getElementById("coin-shower");

  const wheelOverlayEl = document.getElementById("bonus-wheel-overlay");
  const wheelSvgEl = document.getElementById("wheel-svg");
  const wheelTitleEl = document.getElementById("wheel-modal-title");
  const wheelPrizeEl = document.getElementById("wheel-prize-readout");
  const wheelCloseBtn = document.getElementById("wheel-close-btn");

  const shell = window.LuckyLoungeShell;
  const audio = window.LuckySlotsFX.createEngine();

  function formatDisplayValue(credits, currency = activeCurrency) {
    if (shell?.formatMoney) return shell.formatMoney(credits, currency);
    if (currency === "credits") return `${Math.round(credits).toLocaleString()} cr`;
    return window.LuckySlotsFX.formatMoney(credits, currency);
  }

  function serverApiCurrency(mode = activeCurrency) {
    return mode === "MXN" ? "MXN" : "USD";
  }

  let activeCurrency = shell?.getCurrency() || "USD";
  let activeRealm = "cosmic";
  let balance = null;
  let balanceLoaded = false;
  let sessionNetCredits = 0;
  let lineBet = 1;
  let streak = 0;
  let freeSpins = 0;
  let spinning = false;
  let turboMode = false;
  let autoRemaining = 0;
  let columnsState = Array.from({ length: 5 }, () => ["SEVEN", "WATERMELON", "GRAPES"]);
  let columnTimers = Array(5).fill(null);
  let autoStopTimers = [];
  let feverTimers = [];
  let wheelModalTimer = null;
  let targetReels = null;
  let targetOutcome = null;
  let wheelRotation = 0;
  let disabledGames = new Set();
  let maintenanceState = { enabled: false, message: "" };

  const ambience = window.LuckyLobbyAmbience?.create({
    getTrackName: () => audio.getTrack(),
    getState: () => (spinning ? "active" : audio.getMusicState()),
    isPlaying: () => audio.isEnabled() && audio.isMusicEnabled(),
  });
  ambience?.start();

  const takeoverFx = window.LuckyTakeoverFX?.create({
    getEffectScale: () => 1,
    isSoundEnabled: () => audio.isEnabled(),
    getAudioGraph: () => audio.getAudioGraph(),
    isReducedMotion: () => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false,
  });

  function clearScheduledTimers() {
    while (autoStopTimers.length > 0) {
      clearTimeout(autoStopTimers.pop());
    }
    while (feverTimers.length > 0) {
      clearTimeout(feverTimers.pop());
    }
  }

  function clearColumnIntervals() {
    for (let c = 0; c < 5; c += 1) {
      if (columnTimers[c]) {
        clearInterval(columnTimers[c]);
        columnTimers[c] = null;
      }
      stopButtons[c].disabled = true;
    }
  }

  function isActiveMachinePaused() {
    return maintenanceState.enabled || disabledGames.has(MACHINES[activeRealm].gameId);
  }

  function syncAvailabilityUi() {
    const machine = MACHINES[activeRealm];
    const pausedByMaintenance = maintenanceState.enabled;
    const pausedByKillSwitch = disabledGames.has(machine.gameId);

    for (const btn of realmButtons) {
      const key = btn.dataset.realmBtn;
      const gId = MACHINES[key]?.gameId;
      const paused = pausedByMaintenance || (gId && disabledGames.has(gId));
      btn.classList.toggle("is-paused", Boolean(paused));
      let tag = btn.querySelector(".machine-paused-tag");
      if (paused && !tag) {
        tag = document.createElement("span");
        tag.className = "machine-paused-tag";
        tag.textContent = "Paused";
        btn.appendChild(tag);
      } else if (!paused && tag) {
        tag.remove();
      }
    }

    if (pausedByMaintenance) {
      maintenanceBannerEl.hidden = false;
      maintenanceBannerEl.textContent =
        maintenanceState.message || "Lounge maintenance is currently active. Slot play is temporarily paused.";
    } else if (pausedByKillSwitch) {
      maintenanceBannerEl.hidden = false;
      maintenanceBannerEl.textContent = `${machine.title} is temporarily paused by the operator. Choose another active cabinet below.`;
    } else {
      maintenanceBannerEl.hidden = true;
      maintenanceBannerEl.textContent = "";
    }

    if (!spinning) {
      const blocked = !balanceLoaded || isActiveMachinePaused();
      spinBtn.disabled = blocked;
      freeSpinBtn.disabled = blocked;
      autoBtn.disabled = blocked;
    }
  }

  function loadArtifacts() {
    try {
      const raw = localStorage.getItem(ARTIFACT_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? new Set(parsed) : new Set();
    } catch {
      return new Set();
    }
  }

  function renderArtifacts(unlocked = loadArtifacts()) {
    if (!artifactListEl || !artifactCountEl) return;
    artifactListEl.replaceChildren();
    let count = 0;
    for (const item of ARTIFACT_CATALOG) {
      const has = unlocked.has(item.id);
      if (has) count += 1;
      const li = document.createElement("li");
      if (has) li.className = "unlocked";
      const nameSpan = document.createElement("span");
      nameSpan.textContent = `${has ? "✦" : "◇"} ${item.name}`;
      const rarityStrong = document.createElement("strong");
      rarityStrong.textContent = has ? item.rarity : "Locked";
      li.append(nameSpan, rarityStrong);
      artifactListEl.appendChild(li);
    }
    artifactCountEl.textContent = `${count} / ${ARTIFACT_CATALOG.length}`;
  }

  function unlockArtifacts(ids) {
    const unlocked = loadArtifacts();
    let changed = false;
    for (const id of ids) {
      if (!unlocked.has(id)) {
        unlocked.add(id);
        changed = true;
      }
    }
    if (changed) {
      try {
        localStorage.setItem(ARTIFACT_STORAGE_KEY, JSON.stringify([...unlocked]));
      } catch {
        // Ignore quota errors.
      }
    }
    renderArtifacts(unlocked);
  }

  function symbolSvgMarkup(realm, symbol) {
    if (realm === "pharaoh") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#2b1e0a" stroke="#f4c860" stroke-width="2.5"/><ellipse cx="32" cy="34" rx="11" ry="14" fill="#eab308" stroke="#fef08a" stroke-width="1.6"/><path d="M21 26 C14 20 14 34 21 38 M43 26 C50 20 50 34 43 38" fill="none" stroke="#facc15" stroke-width="2.5"/><circle cx="32" cy="18" r="4" fill="#ef4444"/>`;
      if (symbol === "WATERMELON") return `<polygon points="32,12 52,50 12,50" fill="#d97706" stroke="#fde68a" stroke-width="2.5"/><line x1="22" y1="32" x2="42" y2="32" stroke="#78350f" stroke-width="2"/><line x1="17" y1="41" x2="47" y2="41" stroke="#78350f" stroke-width="2"/>`;
      if (symbol === "GRAPES") return `<path d="M12 32 Q32 16 52 32 Q32 48 12 32 Z" fill="#1e293b" stroke="#60a5fa" stroke-width="2.5"/><circle cx="32" cy="32" r="7" fill="#fbbf24"/>`;
      if (symbol === "ORANGE") return `<circle cx="32" cy="23" r="9" fill="none" stroke="#facc15" stroke-width="4"/><line x1="32" y1="32" x2="32" y2="52" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/><line x1="19" y1="38" x2="45" y2="38" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/>`;
      return `<rect x="12" y="18" width="40" height="30" rx="6" fill="#7c2d12" stroke="#f59e0b" stroke-width="2.5"/><path d="M12 29 H52 M28 24 H36 V34 H28 Z" stroke="#fde047" stroke-width="2.2" fill="#facc15"/>`;
    }
    if (realm === "dragon") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#3a0a0a" stroke="#facc15" stroke-width="2.5"/><path d="M18 44 C18 28 28 18 44 20 C38 26 42 36 30 38 C38 40 42 46 46 48 L22 48 Z" fill="#fbbf24" stroke="#fef08a" stroke-width="1.5"/>`;
      if (symbol === "WATERMELON") return `<circle cx="32" cy="32" r="21" fill="#14532d" stroke="#4ade80" stroke-width="3"/><rect x="26" y="26" width="12" height="12" fill="#052e16" stroke="#facc15" stroke-width="2"/>`;
      if (symbol === "GRAPES") return `<ellipse cx="32" cy="33" rx="16" ry="18" fill="#dc2626" stroke="#fde047" stroke-width="2.4"/><line x1="32" y1="12" x2="32" y2="54" stroke="#facc15" stroke-width="2.5"/>`;
      if (symbol === "ORANGE") return `<path d="M16 48 H48 M20 38 H44 M24 28 H40 M32 14 L44 28 H20 Z" fill="#b91c1c" stroke="#facc15" stroke-width="2.4" stroke-linejoin="round"/>`;
      return `<path d="M14 36 C16 45 48 45 50 36 L44 25 C39 29 25 29 20 25 Z" fill="#facc15" stroke="#fef08a" stroke-width="2.2"/>`;
    }
    if (realm === "cyber") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="10" fill="#0b1f1e" stroke="#4df2c5" stroke-width="2.5"/><path d="M17 20 H47 L28 46 H20 L35 26 H17 Z" fill="#4df2c5"/>`;
      if (symbol === "WATERMELON") return `<rect x="11" y="13" width="42" height="38" rx="6" fill="#1e293b" stroke="#94a3b8" stroke-width="2.5"/><circle cx="32" cy="32" r="10" fill="none" stroke="#4df2c5" stroke-width="2.5"/>`;
      if (symbol === "GRAPES") return `<path d="M32 11 L50 19 V34 C50 44 41 50 32 54 C23 50 14 44 14 34 V19 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/><path d="M25 32 L30 37 L40 26" fill="none" stroke="#4df2c5" stroke-width="3" stroke-linecap="round"/>`;
      if (symbol === "ORANGE") return `<rect x="18" y="18" width="28" height="28" rx="4" fill="#164e63" stroke="#67e8f9" stroke-width="2.4"/><path d="M24 12 V18 M32 12 V18 M40 12 V18 M12 24 H18 M12 36 H18 M46 24 H52 M46 36 H52" stroke="#4df2c5" stroke-width="2.2"/>`;
      return `<circle cx="32" cy="32" r="19" fill="#0f172a" stroke="#facc15" stroke-width="2.5"/><polygon points="32,19 42,32 32,45 22,32" fill="#facc15"/>`;
    }
    if (realm === "pirate") {
      if (symbol === "SEVEN") return `<circle cx="32" cy="29" r="16" fill="#e2e8f0" stroke="#f59e0b" stroke-width="2.5"/><circle cx="26" cy="28" r="3.3" fill="#0f172a"/><circle cx="38" cy="28" r="3.3" fill="#0f172a"/><rect x="24" y="42" width="16" height="8" rx="2" fill="#e2e8f0"/>`;
      if (symbol === "WATERMELON") return `<rect x="11" y="21" width="42" height="28" rx="5" fill="#78350f" stroke="#fbbf24" stroke-width="2.5"/><path d="M11 31 H53" stroke="#f59e0b" stroke-width="3"/><circle cx="32" cy="31" r="4" fill="#fef08a"/>`;
      if (symbol === "GRAPES") return `<circle cx="32" cy="32" r="20" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5"/><polygon points="32,15 37,32 32,49 27,32" fill="#38bdf8"/>`;
      if (symbol === "ORANGE") return `<path d="M32 14 V48 M22 24 H42 M18 38 C18 48 46 48 46 38" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="14" r="4" fill="none" stroke="#f59e0b" stroke-width="2.5"/>`;
      return `<circle cx="26" cy="36" r="11" fill="#eab308" stroke="#fef08a" stroke-width="2"/><circle cx="39" cy="28" r="11" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/>`;
    }
    if (realm === "western") {
      if (symbol === "SEVEN") return `<polygon points="32,10 38,24 53,24 41,33 45,48 32,39 19,48 23,33 11,24 26,24" fill="#f59e0b" stroke="#fef3c7" stroke-width="2.2"/><circle cx="32" cy="31" r="5" fill="#78350f"/>`;
      if (symbol === "WATERMELON") return `<polygon points="14,38 22,26 46,26 38,38" fill="#facc15" stroke="#fef08a" stroke-width="2"/><polygon points="18,48 26,36 50,36 42,48" fill="#eab308" stroke="#fef08a" stroke-width="2"/>`;
      if (symbol === "GRAPES") return `<path d="M20 16 V34 C20 45 44 45 44 34 V16" fill="none" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>`;
      if (symbol === "ORANGE") return `<rect x="23" y="21" width="18" height="29" rx="3" fill="#b45309" stroke="#fde68a" stroke-width="2"/><rect x="26" y="30" width="12" height="10" fill="#fef3c7"/>`;
      return `<rect x="16" y="11" width="32" height="42" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><path d="M32 23 C25 30 23 35 27 38 C30 40 32 37 32 37 C32 37 34 40 37 38 C41 35 39 30 32 23 Z" fill="#0f172a"/>`;
    }
    if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#14231e" stroke="#e8c981" stroke-width="2.5"/><polygon points="32,13 37,25 50,25 40,33 44,46 32,38 20,46 24,33 14,25 27,25" fill="#e8c981"/>`;
    if (symbol === "WATERMELON") return `<circle cx="32" cy="32" r="20" fill="#172d26" stroke="#7ec8c0" stroke-width="2.5"/><circle cx="32" cy="32" r="10" fill="#48d597"/><ellipse cx="32" cy="32" rx="22" ry="7" fill="none" stroke="#e8c981" stroke-width="2" transform="rotate(-24 32 32)"/>`;
    if (symbol === "GRAPES") return `<path d="M38 14 A17 17 0 1 0 49 41 A13 13 0 1 1 38 14 Z" fill="#f5dda5" stroke="#fff4d4" stroke-width="1.8"/>`;
    if (symbol === "ORANGE") return `<circle cx="32" cy="32" r="13" fill="#e59b52" stroke="#fed7aa" stroke-width="2"/><ellipse cx="32" cy="32" rx="24" ry="7" fill="none" stroke="#7ec8c0" stroke-width="2.2" transform="rotate(-18 32 32)"/>`;
    return `<polygon points="32,12 46,28 32,52 18,28" fill="#5eead4" stroke="#ccfbf1" stroke-width="2.2"/><line x1="18" y1="28" x2="46" y2="28" stroke="#0f766e" stroke-width="2"/>`;
  }

  function createSymbolSvg(symbol) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("class", "reel-symbol-svg");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = symbolSvgMarkup(activeRealm, symbol);
    return svg;
  }

  function buildBonusWheelSvg() {
    wheelSvgEl.replaceChildren();
    const cx = 120;
    const cy = 120;
    const r = 112;
    const step = 360 / WHEEL_MULTIPLIERS.length;

    WHEEL_MULTIPLIERS.forEach((mult, idx) => {
      const startDeg = idx * step - 90;
      const endDeg = startDeg + step;
      const rad1 = (startDeg * Math.PI) / 180;
      const rad2 = (endDeg * Math.PI) / 180;
      const x1 = cx + r * Math.cos(rad1);
      const y1 = cy + r * Math.sin(rad1);
      const x2 = cx + r * Math.cos(rad2);
      const y2 = cy + r * Math.sin(rad2);

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`);
      path.setAttribute("fill", WHEEL_COLORS[idx % WHEEL_COLORS.length]);
      path.setAttribute("stroke", "#e8c981");
      path.setAttribute("stroke-width", "2");
      wheelSvgEl.appendChild(path);

      const midRad = ((startDeg + step / 2) * Math.PI) / 180;
      const tx = cx + 70 * Math.cos(midRad);
      const ty = cy + 70 * Math.sin(midRad) + 5;
      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", String(tx));
      text.setAttribute("y", String(ty));
      text.setAttribute("fill", "#f5f3ea");
      text.setAttribute("font-size", "17");
      text.setAttribute("font-weight", "800");
      text.setAttribute("text-anchor", "middle");
      text.textContent = `${mult}×`;
      wheelSvgEl.appendChild(text);
    });

    const center = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    center.setAttribute("cx", String(cx));
    center.setAttribute("cy", String(cy));
    center.setAttribute("r", "22");
    center.setAttribute("fill", "#0c1512");
    center.setAttribute("stroke", "#e8c981");
    center.setAttribute("stroke-width", "4");
    wheelSvgEl.appendChild(center);
  }

  function showBonusWheel(wheelResult) {
    if (!wheelResult?.triggered) return;
    if (wheelModalTimer) {
      clearTimeout(wheelModalTimer);
      wheelModalTimer = null;
    }
    buildBonusWheelSvg();
    const index = wheelResult.index ?? 0;
    const step = 360 / WHEEL_MULTIPLIERS.length;
    const wedgeCenter = index * step + step / 2;
    wheelRotation += 1080 + (360 - wedgeCenter - (wheelRotation % 360));

    wheelTitleEl.textContent = `${MACHINES[activeRealm].title} Bonus Wheel!`;
    wheelPrizeEl.textContent = "Spinning multiplier wheel…";
    wheelSvgEl.style.transform = "rotate(0deg)";
    wheelOverlayEl.hidden = false;

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        wheelSvgEl.style.transform = `rotate(${wheelRotation}deg)`;
      });
    });

    wheelModalTimer = setTimeout(() => {
      wheelModalTimer = null;
      wheelPrizeEl.textContent = `${wheelResult.multiplier}× Line Bet = +${formatDisplayValue(wheelResult.payout, activeCurrency)} (${wheelResult.payout} credits)!`;
      audio.playWinFanfare({ big: wheelResult.multiplier >= 5, wheel: true });
    }, 3200);
  }

  function spawnCoinShower(count = 24) {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    const symbol = activeCurrency === "MXN" ? "P" : activeCurrency === "credits" ? "C" : "$";
    for (let i = 0; i < count; i += 1) {
      const coin = document.createElement("span");
      coin.className = "coin-particle";
      coin.textContent = symbol;
      coin.style.left = `${Math.random() * 96}%`;
      coin.style.setProperty("--drift-x", `${(-50 + Math.random() * 100).toFixed(0)}px`);
      coin.style.setProperty("--fall-ms", `${1500 + Math.floor(Math.random() * 1200)}ms`);
      coin.style.animationDelay = `${Math.floor(Math.random() * 480)}ms`;
      coinShowerEl.appendChild(coin);
      setTimeout(() => coin.remove(), 3200);
    }
  }

  function animateMoneyCounter(targetCredits) {
    if (targetCredits <= 0) {
      winAmountEl.hidden = true;
      return;
    }
    winAmountEl.hidden = false;
    const duration = 680;
    const start = performance.now();
    let lastBeep = 0;
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const current = Math.round(targetCredits * eased);
      winAmountEl.textContent = `+${formatDisplayValue(current, activeCurrency)}`;
      if (now - lastBeep > 70 && t < 0.95) {
        audio.playCoinCountTick(t);
        lastBeep = now;
      }
      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        winAmountEl.textContent = `+${formatDisplayValue(targetCredits, activeCurrency)}`;
      }
    }
    window.requestAnimationFrame(step);
  }

  function updateWagerButtonLabel(btn, totalCr) {
    btn.replaceChildren();
    if (activeCurrency === "credits") {
      btn.append(`${totalCr.toLocaleString()} credits `);
      const small = document.createElement("small");
      small.textContent = `(${lineBet === totalCr / 10 ? totalCr / 10 : totalCr / 10}/line)`;
      btn.appendChild(small);
    } else {
      btn.append(`${formatDisplayValue(totalCr, activeCurrency)} `);
      const small = document.createElement("small");
      small.textContent = `(${totalCr} cr)`;
      btn.appendChild(small);
    }
  }

  function refreshMoneyDisplay() {
    const labelCode = activeCurrency === "credits" ? "CREDITS" : activeCurrency;
    currencyLabelEl.textContent = `BANKROLL · ${labelCode}`;
    if (balanceLoaded && balance !== null) {
      balanceMoneyEl.textContent = formatDisplayValue(balance, activeCurrency);
      balanceCreditsEl.textContent = `${balance.toLocaleString()} credits`;
    }
    rateNoteEl.textContent =
      activeCurrency === "MXN"
        ? "1 cr = $5.00 MXN"
        : activeCurrency === "USD"
          ? "1 cr = $0.25 USD"
          : "10 fixed paylines";
    wagerCaptionEl.textContent = `TOTAL SPIN WAGER (10 PAYLINES · ${labelCode})`;
    sessionNetEl.textContent = `Net: ${formatDisplayValue(sessionNetCredits, activeCurrency)}`;

    jpMiniEl.textContent = formatDisplayValue(15 * lineBet, activeCurrency);
    jpMajorEl.textContent = formatDisplayValue(40 * lineBet, activeCurrency);
    jpGrandEl.textContent = formatDisplayValue(100 * lineBet, activeCurrency);

    for (const btn of wagerButtons) {
      const lb = Number(btn.dataset.lineBet) || 1;
      updateWagerButtonLabel(btn, lb * 10);
    }
  }

  function updateHeatAndFreeSpins() {
    const heat = streak >= 4 ? 3 : streak >= 2 ? 2 : 1;
    heatSteps[0].classList.toggle("active", heat >= 1);
    heatSteps[1].classList.toggle("active", heat >= 2);
    heatSteps[2].classList.toggle("active", heat >= 3);
    streakReadoutEl.textContent = `Streak ${streak} (${heat}× Heat) · Free Spins: ${freeSpins}`;

    freeCountEl.textContent = String(freeSpins);
    freeSpinBtn.hidden = freeSpins < 1;

    if (streak >= 4 || freeSpins > 0) audio.setMusicState("bonus");
    else audio.setMusicState("idle");
  }

  function renderReels(winCoords = new Set(), scatterCoords = new Set(), lockedCols = new Set()) {
    reelGridEl.replaceChildren();
    for (let col = 0; col < 5; col += 1) {
      const colEl = document.createElement("div");
      colEl.className = "reel-col";
      colEl.dataset.col = String(col);
      if (columnTimers[col]) {
        colEl.classList.add("spinning");
        colEl.style.cursor = "pointer";
        colEl.title = `Tap reel ${col + 1} to stop`;
      }
      if (lockedCols.has(col)) colEl.classList.add("locked");
      for (let row = 0; row < 3; row += 1) {
        const cell = document.createElement("div");
        cell.className = "reel-cell";
        if (winCoords.has(`${col}-${row}`)) cell.classList.add("win");
        else if (scatterCoords.has(`${col}-${row}`)) cell.classList.add("scatter");
        cell.appendChild(createSymbolSvg(columnsState[col][row]));
        colEl.appendChild(cell);
      }
      reelGridEl.appendChild(colEl);
    }
  }

  function renderBonusBoard(bonusGrid = null, bonusLines = []) {
    bonusGridEl.replaceChildren();
    const hitRows = new Set();
    const hitCols = new Set();
    for (const label of bonusLines) {
      if (label.startsWith("row-")) hitRows.add(Number(label.slice(4)) - 1);
      if (label.startsWith("column-")) hitCols.add(Number(label.slice(7)) - 1);
    }
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const cell = document.createElement("div");
        cell.className = "bonus-cell";
        if (hitRows.has(r) || hitCols.has(c)) cell.classList.add("hit");
        cell.appendChild(createSymbolSvg(bonusGrid?.[r]?.[c] || SYMBOLS[(r + c) % SYMBOLS.length]));
        bonusGridEl.appendChild(cell);
      }
    }
  }

  function clearPaylines() {
    paylineSvg.replaceChildren();
    for (const pin of paylinePins) pin.classList.remove("lit");
    cabinetEl.classList.remove("is-win", "is-fever");
    feverBannerEl.hidden = true;
  }

  function drawWinningPaylines(paylines = []) {
    clearPaylines();
    if (!paylines.length) return;
    cabinetEl.classList.add("is-win");
    const lit = new Set();
    paylines.forEach((win, i) => {
      lit.add(String(win.line));
      const color = LINE_COLORS[(win.line - 1) % LINE_COLORS.length] || LINE_COLORS[i % LINE_COLORS.length];
      const pts = win.rows.map((row, col) => `${col * 100 + 50},${row * 100 + 50}`).join(" ");
      const polyline = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      polyline.setAttribute("points", pts);
      polyline.setAttribute("fill", "none");
      polyline.setAttribute("stroke", color);
      polyline.setAttribute("stroke-width", "5.5");
      polyline.setAttribute("stroke-linecap", "round");
      polyline.setAttribute("stroke-linejoin", "round");
      paylineSvg.appendChild(polyline);
    });
    for (const pin of paylinePins) {
      if (lit.has(pin.dataset.linePin)) pin.classList.add("lit");
    }
  }

  function pushWinLog(data) {
    if (data.payout <= 0) return;
    const empty = winLogEl.querySelector(".empty-log");
    if (empty) empty.remove();
    const li = document.createElement("li");
    const tag = data.result?.jackpot?.tier
      ? `${data.result.jackpot.tier} JACKPOT`
      : data.result?.fortuneWheel?.triggered
        ? `Wheel ${data.result.fortuneWheel.multiplier}×`
        : data.result?.feverRespin?.triggered
          ? "Fever Respin"
          : MACHINES[activeRealm].title;
    const span = document.createElement("span");
    span.textContent = tag;
    const strong = document.createElement("strong");
    strong.textContent = `+${formatDisplayValue(data.payout, activeCurrency)}`;
    li.append(span, strong);
    winLogEl.prepend(li);
    while (winLogEl.children.length > 5) winLogEl.lastElementChild.remove();
  }

  function setRealm(realmKey) {
    if (spinning) return;
    const aliased = THEME_ALIASES[realmKey] || realmKey;
    const key = MACHINES[aliased] ? aliased : "cosmic";
    activeRealm = key;
    document.body.dataset.realm = key;
    const machine = MACHINES[key];
    heroImgEl.src = machine.image;
    heroImgEl.alt = `${machine.title} slot machine cabinet`;
    machineTagEl.textContent = machine.kicker;
    machineTitleEl.textContent = machine.title;
    machineSubEl.textContent = machine.subtitle;
    bonusDescEl.textContent = machine.bonusDesc;
    if (bonusTagEl) bonusTagEl.textContent = machine.bonusTag;
    wheelLabelEl.textContent = machine.wheelLabel;

    paytableEl.replaceChildren();
    for (const [label, reward] of machine.paytable) {
      const li = document.createElement("li");
      const s = document.createElement("span");
      s.textContent = label;
      const st = document.createElement("strong");
      st.textContent = reward;
      li.append(s, st);
      paytableEl.appendChild(li);
    }

    for (const btn of realmButtons) {
      const active = btn.dataset.realmBtn === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    }

    clearPaylines();
    renderReels();
    renderBonusBoard();
    syncAvailabilityUi();
    try {
      localStorage.setItem("lucky_arcade_realm", key);
    } catch {}
  }

  function stopColumn(col) {
    if (!columnTimers[col]) return;
    clearInterval(columnTimers[col]);
    columnTimers[col] = null;
    if (targetReels?.[col]) columnsState[col] = [...targetReels[col]];
    stopButtons[col].disabled = true;

    const hype = col >= 1 && columnsState[0][1] === columnsState[col][1];
    audio.playReelStop(col, hype);

    if (columnTimers.every((t) => t === null) && targetOutcome) {
      clearScheduledTimers();
      handleRevealComplete(targetOutcome);
    } else {
      renderReels();
    }
  }

  function slamAllColumns() {
    clearScheduledTimers();
    for (let c = 0; c < 5; c += 1) {
      if (columnTimers[c]) {
        clearInterval(columnTimers[c]);
        columnTimers[c] = null;
        if (targetReels?.[c]) columnsState[c] = [...targetReels[c]];
        stopButtons[c].disabled = true;
      }
    }
    if (targetOutcome) handleRevealComplete(targetOutcome);
  }

  function handleRevealComplete(data) {
    // If Fever Lock & Respin triggered, run phase-2 respin on columns 3–5 safely with tracked timers
    if (data.result?.feverRespin?.triggered && !data._feverShown) {
      data._feverShown = true;
      clearScheduledTimers();
      cabinetEl.classList.add("is-fever");
      feverBannerEl.hidden = false;
      audio.playFeverAlarm();

      const locked = new Set([0, 1]);
      for (let c = 2; c < 5; c += 1) {
        stopButtons[c].disabled = false;
        columnTimers[c] = setInterval(() => {
          columnsState[c] = [
            SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
            SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
            SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          ];
          renderReels(new Set(), new Set(), locked);
        }, 55);
      }
      targetReels = data.result.reels;
      for (let c = 2; c < 5; c += 1) {
        const tid = setTimeout(() => stopColumn(c), 420 + (c - 2) * 240);
        feverTimers.push(tid);
      }
      return;
    }

    finalizeSpin(data);
  }

  function finalizeSpin(data) {
    clearScheduledTimers();
    clearColumnIntervals();
    spinning = false;
    slamBtn.disabled = true;

    const winCoords = new Set();
    for (const win of data.result?.paylines || []) {
      for (let c = 0; c < win.symbols; c += 1) {
        winCoords.add(`${c}-${win.rows[c]}`);
      }
    }
    const scatterCoords = new Set();
    if (activeRealm === "pirate" && (data.result?.scatterPayout || 0) > 0) {
      for (let c = 0; c < 5; c += 1) {
        for (let r = 0; r < 3; r += 1) {
          if (columnsState[c][r] === "WATERMELON") scatterCoords.add(`${c}-${r}`);
        }
      }
    }

    renderReels(winCoords, scatterCoords);
    drawWinningPaylines(data.result?.paylines || []);
    renderBonusBoard(data.result?.bonusGrid, data.result?.bonusLines || []);

    balance = data.balance;
    balanceLoaded = true;
    shell?.setBalance(balance, { broadcast: true });
    sessionNetCredits += data.net;
    streak = data.streak ?? 0;
    freeSpins = data.freeSpinsRemaining ?? freeSpins;

    refreshMoneyDisplay();
    updateHeatAndFreeSpins();
    syncAvailabilityUi();

    const unlockedIds = ["first-spark"];
    if (data.payout > 0) {
      winReadoutEl.className = "club-win-readout win";
      resultTextEl.textContent = `${data.wasFreeSpin ? "[FREE SPIN] " : ""}${data.result?.message || "Winner!"}`;
      animateMoneyCounter(data.payout);
      pushWinLog(data);

      unlockedIds.push("crossword-cipher");
      if (streak >= 2) unlockedIds.push("crystal-die");
      if (streak >= 3) unlockedIds.push("dealer-medallion", "royal-seal");
      if (data.payout >= 100 || balance >= 1500) unlockedIds.push("sovereign-crown");

      const isJackpot = Boolean(data.result?.jackpot?.tier);
      const isBig = data.payout >= lineBet * 15;
      audio.playWinFanfare({
        big: isBig,
        wheel: Boolean(data.result?.fortuneWheel?.triggered),
        jackpot: isJackpot,
      });
      ambience?.pulse();

      if (isJackpot || isBig) {
        spawnCoinShower(isJackpot ? 42 : 24);
        takeoverFx?.triggerTakeover({ preset: "bonus", intensity: isJackpot ? 1 : 0.8 });
      }
      if (data.result?.fortuneWheel?.triggered) {
        showBonusWheel(data.result.fortuneWheel);
      }
    } else {
      winReadoutEl.className = "club-win-readout loss";
      resultTextEl.textContent = data.result?.message || "Spin again to build your Hot Streak!";
      winAmountEl.hidden = true;
      audio.playLossThud();
    }

    if ((data.result?.bonusLines || []).length > 0) {
      bonusStatusEl.textContent = `Matched ${data.result.bonusLines.join(", ")} (+${formatDisplayValue(data.result.bonusPayout, activeCurrency)})`;
      unlockedIds.push("crossword-cipher");
    } else {
      bonusStatusEl.textContent = "No 3×3 puzzle row/column this spin.";
    }
    unlockArtifacts(unlockedIds);

    targetOutcome = null;
    targetReels = null;

    if (autoRemaining > 0 && !isActiveMachinePaused() && balance >= lineBet * 10) {
      autoRemaining -= 1;
      autoBtn.textContent = autoRemaining > 0 ? `Stop Auto (${autoRemaining})` : "Auto ×5";
      if (autoRemaining > 0) {
        setTimeout(() => {
          if (autoRemaining > 0 && !spinning) launchSpin(false);
        }, turboMode ? 260 : 680);
      } else {
        autoBtn.setAttribute("aria-pressed", "false");
      }
    } else if (autoRemaining > 0) {
      autoRemaining = 0;
      autoBtn.textContent = "Auto ×5";
      autoBtn.setAttribute("aria-pressed", "false");
    }
  }

  async function launchSpin(useFreeSpin = false) {
    if (spinning) return;
    if (!balanceLoaded || balance === null) {
      winReadoutEl.className = "club-win-readout loss";
      resultTextEl.textContent = "Bankroll is still syncing from server—please try again in a moment.";
      return;
    }
    if (isActiveMachinePaused()) {
      winReadoutEl.className = "club-win-readout loss";
      resultTextEl.textContent = `${MACHINES[activeRealm].title} is paused by the operator. Choose another active machine.`;
      return;
    }

    audio.unlockAndPlay();
    ambience?.pulse();

    const totalBet = lineBet * 10;
    if (!useFreeSpin && balance < totalBet) {
      winReadoutEl.className = "club-win-readout loss";
      resultTextEl.textContent = `Not enough bankroll for a ${formatDisplayValue(totalBet, activeCurrency)} spin. Lower stake or refill in Wallet!`;
      autoRemaining = 0;
      autoBtn.textContent = "Auto ×5";
      autoBtn.setAttribute("aria-pressed", "false");
      return;
    }

    clearScheduledTimers();
    clearColumnIntervals();
    spinning = true;
    spinBtn.disabled = true;
    freeSpinBtn.disabled = true;
    autoBtn.disabled = true;
    slamBtn.disabled = true;
    targetReels = null;
    targetOutcome = null;
    clearPaylines();
    winAmountEl.hidden = true;
    winReadoutEl.className = "club-win-readout";
    resultTextEl.textContent = useFreeSpin
      ? `Launching FREE BONUS SPIN on ${MACHINES[activeRealm].title}…`
      : `Spinning ${MACHINES[activeRealm].title} for ${formatDisplayValue(totalBet, activeCurrency)}…`;

    audio.playSpinLaunch();

    let tickCounter = 0;
    for (let c = 0; c < 5; c += 1) {
      stopButtons[c].disabled = true;
      columnTimers[c] = setInterval(() => {
        columnsState[c] = [
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        ];
        renderReels();
        if (c === 0 && tickCounter % 2 === 0) audio.playReelTick(tickCounter % 5);
        tickCounter += 1;
      }, turboMode ? 45 : 75);
    }

    const requestId = typeof crypto?.randomUUID === "function"
      ? `club-${crypto.randomUUID()}`
      : `club-${Date.now()}-${Math.random().toString(16).slice(2)}`;

    try {
      const response = await fetch("/api/play", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: MACHINES[activeRealm].gameId,
          bet: lineBet,
          fortune: fortuneCheck.checked,
          currency: serverApiCurrency(activeCurrency),
          useFreeSpin,
          requestId,
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || `Spin failed (HTTP ${response.status}).`);

      targetReels = payload.result.initialReels || payload.result.reels;
      targetOutcome = payload;
      slamBtn.disabled = false;
      for (let c = 0; c < 5; c += 1) stopButtons[c].disabled = false;

      const baseDelay = turboMode ? 200 : 1350;
      const stepDelay = turboMode ? 110 : 420;
      for (let c = 0; c < 5; c += 1) {
        const tid = setTimeout(() => stopColumn(c), baseDelay + c * stepDelay);
        autoStopTimers.push(tid);
      }
    } catch (error) {
      clearScheduledTimers();
      clearColumnIntervals();
      renderReels();
      spinning = false;
      slamBtn.disabled = true;
      syncAvailabilityUi();
      winReadoutEl.className = "club-win-readout loss";
      resultTextEl.textContent = error.message || "Spin interrupted.";
      if (autoRemaining > 0) {
        autoRemaining = 0;
        autoBtn.textContent = "Auto ×5";
        autoBtn.setAttribute("aria-pressed", "false");
      }
    }
  }

  async function loadInitialState() {
    try {
      const [progressRes, lobbyRes] = await Promise.all([
        fetch("/api/slots/progress", { credentials: "same-origin", cache: "no-store" }),
        fetch("/api/lobby-config", { credentials: "same-origin", cache: "no-store" }).catch(() => null),
      ]);
      const data = await progressRes.json();
      balance = typeof data.balance === "number" ? data.balance : 1000;
      balanceLoaded = true;
      shell?.setBalance(balance);
      streak = data.slotProgress?.streak ?? 0;
      freeSpins = data.slotProgress?.freeSpins ?? 0;

      if (lobbyRes && lobbyRes.ok) {
        const cfg = await lobbyRes.json();
        disabledGames = new Set(Array.isArray(cfg.disabledGames) ? cfg.disabledGames : []);
        maintenanceState = {
          enabled: Boolean(cfg.maintenance?.enabled),
          message: cfg.maintenance?.message || "",
        };
      }

      refreshMoneyDisplay();
      updateHeatAndFreeSpins();
      syncAvailabilityUi();
      if (!spinning && !isActiveMachinePaused()) {
        resultTextEl.textContent = "Pick your stake and hit Spin Reels, or tap any spinning reel column to stop it!";
      }
    } catch {
      balanceLoaded = false;
      balanceMoneyEl.textContent = "Offline";
      resultTextEl.textContent = "Could not connect to game server. Reload to try again.";
      syncAvailabilityUi();
    }
  }

  shell?.onChange(({ currency, balance: syncedBalance, authChanged }) => {
    const currencyChanged = currency !== activeCurrency;
    activeCurrency = currency;
    if (authChanged && !spinning) {
      void loadInitialState();
    } else if (typeof syncedBalance === "number" && !spinning) {
      balance = syncedBalance;
      balanceLoaded = true;
      syncAvailabilityUi();
    }
    refreshMoneyDisplay();
    if (currencyChanged) {
      audio.unlockAndPlay();
      audio.playChipClick();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && !spinning) {
      void loadInitialState();
    }
  });

  for (const btn of realmButtons) {
    btn.addEventListener("click", () => {
      audio.unlockAndPlay();
      audio.playChipClick();
      setRealm(btn.dataset.realmBtn);
    });
  }

  for (const btn of wagerButtons) {
    btn.addEventListener("click", () => {
      audio.unlockAndPlay();
      audio.playChipClick();
      lineBet = Number(btn.dataset.lineBet) || 1;
      for (const b of wagerButtons) {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      }
      refreshMoneyDisplay();
    });
  }

  stopButtons.forEach((btn, idx) => btn.addEventListener("click", () => stopColumn(idx)));
  reelGridEl?.addEventListener("pointerdown", (event) => {
    if (!spinning || !targetOutcome) return;
    const colEl = event.target?.closest?.(".reel-col[data-col]");
    if (!colEl) return;
    const col = Number(colEl.dataset.col);
    if (Number.isInteger(col) && col >= 0 && col < 5) stopColumn(col);
  });
  paylinePins.forEach((pin) => {
    pin.style.cursor = "pointer";
    pin.title = "Tap to stop next spinning reel";
    pin.addEventListener("pointerdown", () => {
      if (!spinning || !targetOutcome) return;
      const nextCol = columnTimers.findIndex((t) => t !== null);
      if (nextCol >= 0) stopColumn(nextCol);
    });
  });

  trackSelect.value = audio.getTrack();
  volumeSlider.value = String(Math.round(audio.getVolume() * 100));
  volumeOut.textContent = `${volumeSlider.value}%`;

  trackSelect.addEventListener("change", () => {
    audio.unlockAndPlay();
    audio.setTrack(trackSelect.value);
    ambience?.pulse();
  });

  musicToggleBtn.addEventListener("click", () => {
    audio.unlockAndPlay();
    const next = !audio.isMusicEnabled();
    audio.setMusicEnabled(next);
    musicToggleBtn.classList.toggle("active", next);
    musicToggleBtn.setAttribute("aria-pressed", String(next));
    musicToggleBtn.textContent = `Music: ${next ? "On" : "Off"}`;
  });

  soundToggleBtn.addEventListener("click", () => {
    const next = !audio.isEnabled();
    audio.setEnabled(next);
    soundToggleBtn.classList.toggle("active", next);
    soundToggleBtn.setAttribute("aria-pressed", String(next));
    soundToggleBtn.textContent = `Audio: ${next ? "On" : "Off"}`;
    if (next) audio.playChipClick();
  });

  volumeSlider.addEventListener("input", () => {
    const pct = Number(volumeSlider.value);
    volumeOut.textContent = `${pct}%`;
    audio.setVolume(pct / 100);
  });

  turboBtn.addEventListener("click", () => {
    turboMode = !turboMode;
    turboBtn.classList.toggle("active", turboMode);
    turboBtn.setAttribute("aria-pressed", String(turboMode));
    turboBtn.textContent = `Turbo: ${turboMode ? "On" : "Off"}`;
  });

  spinBtn.addEventListener("click", () => launchSpin(false));
  freeSpinBtn.addEventListener("click", () => launchSpin(true));
  slamBtn.addEventListener("click", slamAllColumns);

  autoBtn.addEventListener("click", () => {
    if (autoRemaining > 0) {
      autoRemaining = 0;
      autoBtn.textContent = "Auto ×5";
      autoBtn.setAttribute("aria-pressed", "false");
      return;
    }
    autoRemaining = 5;
    autoBtn.textContent = "Stop Auto (5)";
    autoBtn.setAttribute("aria-pressed", "true");
    if (!spinning) launchSpin(false);
  });

  wheelCloseBtn.addEventListener("click", () => {
    if (wheelModalTimer) {
      clearTimeout(wheelModalTimer);
      wheelModalTimer = null;
    }
    wheelOverlayEl.hidden = true;
  });

  window.addEventListener("keydown", (event) => {
    if (event.code === "Escape" && !wheelOverlayEl.hidden) {
      if (wheelModalTimer) {
        clearTimeout(wheelModalTimer);
        wheelModalTimer = null;
      }
      wheelOverlayEl.hidden = true;
      return;
    }
    if (event.code === "Space" && document.activeElement?.tagName !== "BUTTON" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "SELECT") {
      event.preventDefault();
      if (spinning && targetOutcome) slamAllColumns();
      else if (!spinning) launchSpin(false);
    }
  });

  const params = new URLSearchParams(window.location.search);
  const queryTheme = params.get("theme") || params.get("machine") || (window.location.pathname.includes("cosmic-slots") ? "cosmic" : "");
  const savedRealm = localStorage.getItem("lucky_arcade_realm");
  setRealm(queryTheme || savedRealm || "cosmic");
  renderArtifacts();
  refreshMoneyDisplay();
  updateHeatAndFreeSpins();
  syncAvailabilityUi();
  loadInitialState();
})();
