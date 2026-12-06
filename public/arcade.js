(() => {
  const SYMBOLS = ["SEVEN", "WATERMELON", "GRAPES", "ORANGE", "CHERRY"];
  const ARTIFACT_STORAGE_KEY = "lucky_lounge_artifacts_v1";

  const MACHINES = {
    cosmic: {
      gameId: "cosmic-slots",
      title: "Cosmic Fortune",
      kicker: "STARLIGHT CROWN 2× · 10 PAYLINES",
      subtitle: "Payline wins led by Star Crown pay 2× multiplier. Tap Stop 1–5 or Slam Stop once locked.",
      caption: "Cosmic Fortune · Starlight Crown 2× · 10 Fixed Paylines",
      image: "/src/assets/images/slot_machine_cosmic_1796377263400.jpg",
      bonusDesc: "Every spin resolves a 3×3 Nebula Board. Completed rows or columns pay +1× line bet.",
      wheelLabel: "Bonus Wheel (1/20)",
      paytable: [
        ["3 Matching Symbols (L→R)", "1× Line Bet"],
        ["4 Matching Symbols (L→R)", "2× Line Bet"],
        ["5 Matching Symbols (L→R)", "3× Line Bet"],
        ["Star Crown Paylines", "2× Multiplier"],
        ["3×3 Nebula Row/Col", "+1× Line Bet"],
      ],
    },
    pharaoh: {
      gameId: "pharaoh-slots",
      title: "Pharaoh's Golden Tomb",
      kicker: "TOMB RELIC 2× BONUS · 10 PAYLINES",
      subtitle: "Every completed 3×3 Tomb Relic row or column pays double (2× line bet). Tap Stop 1–5 anytime.",
      caption: "Pharaoh's Golden Tomb · 2× Relic Bonus · 10 Fixed Paylines",
      image: "/src/assets/images/slot_machine_pharaoh_1796377265325.jpg",
      bonusDesc: "Tomb Relic Board awards 2× line bet for every completed row or column.",
      wheelLabel: "Bonus Wheel (1/20)",
      paytable: [
        ["3 Matching Symbols (L→R)", "1× Line Bet"],
        ["4 Matching Symbols (L→R)", "2× Line Bet"],
        ["5 Matching Symbols (L→R)", "3× Line Bet"],
        ["3×3 Tomb Relic Row/Col", "+2× Line Bet"],
        ["Bonus Wheel (optional)", "1× – 10×"],
      ],
    },
    dragon: {
      gameId: "dragon-slots",
      title: "Imperial Dragon Dynasty",
      kicker: "DRAGON DYNASTY 3× · 1/18 WHEEL",
      subtitle: "Imperial Dragon paylines pay a 3× triple multiplier and Bonus Wheel triggers every 1 in 18 spins.",
      caption: "Imperial Dragon Dynasty · Dragon 3× · 1/18 Wheel",
      image: "/src/assets/images/slot_machine_dragon_1796377264602.jpg",
      bonusDesc: "3×3 Jade Board awards +1× line bet per completed row or column.",
      wheelLabel: "Dynasty Wheel (1/18)",
      paytable: [
        ["3 Matching Symbols (L→R)", "1× Line Bet"],
        ["4 Matching Symbols (L→R)", "2× Line Bet"],
        ["5 Matching Symbols (L→R)", "3× Line Bet"],
        ["Imperial Dragon Line", "3× Multiplier"],
        ["Dynasty Wheel Trigger", "1 in 18 Spins"],
      ],
    },
    cyber: {
      gameId: "cyber-slots",
      title: "Cyber Vault 2099",
      kicker: "OVERCLOCK WHEEL 1/12 · 10 PAYLINES",
      subtitle: "High-frequency Cyber Vault triggers the 1×–10× Overclock Wheel on 1 in 12 spins automatically.",
      caption: "Cyber Vault 2099 · Overclock Wheel 1/12 · 10 Fixed Paylines",
      image: "/src/assets/images/slot_machine_cyber_1796377270648.jpg",
      bonusDesc: "3×3 Matrix Board awards +1× line bet per completed row or column.",
      wheelLabel: "Overclock Wheel (1/12)",
      paytable: [
        ["3 Matching Symbols (L→R)", "1× Line Bet"],
        ["4 Matching Symbols (L→R)", "2× Line Bet"],
        ["5 Matching Symbols (L→R)", "3× Line Bet"],
        ["Overclock Wheel Odds", "1 in 12 (1×–10×)"],
        ["3×3 Matrix Row/Col", "+1× Line Bet"],
      ],
    },
    pirate: {
      gameId: "pirate-slots",
      title: "Corsair Kraken Plunder",
      kicker: "KRAKEN CHEST SCATTER · 10 PAYLINES",
      subtitle: "Land 3 or more Treasure Chests anywhere across the 5×3 reels for an instant +2× line bet scatter win.",
      caption: "Corsair Kraken Plunder · Chest Scatter +2× · 10 Fixed Paylines",
      image: "/src/assets/images/slot_machine_pirate_1796377265321.jpg",
      bonusDesc: "3×3 Sea Map Board pays +1× line bet per completed row or column.",
      wheelLabel: "Bonus Wheel (1/20)",
      paytable: [
        ["3 Matching Symbols (L→R)", "1× Line Bet"],
        ["4 Matching Symbols (L→R)", "2× Line Bet"],
        ["5 Matching Symbols (L→R)", "3× Line Bet"],
        ["3+ Treasure Chests Any", "+2× Line Bet"],
        ["3×3 Sea Map Row/Col", "+1× Line Bet"],
      ],
    },
    western: {
      gameId: "western-slots",
      title: "Outlaw Gold Rush",
      kicker: "SHERIFF STAR 2× · 1/16 BOUNTY",
      subtitle: "Sheriff Star paylines pay 2× line wins alongside an automatic 1-in-16 Saloon Bounty Wheel.",
      caption: "Outlaw Gold Rush · Sheriff 2× · 1/16 Bounty Wheel",
      image: "/src/assets/images/slot_machine_western_1796377265438.jpg",
      bonusDesc: "3×3 Gold Vault Board awards +1× line bet per completed row or column.",
      wheelLabel: "Bounty Wheel (1/16)",
      paytable: [
        ["3 Matching Symbols (L→R)", "1× Line Bet"],
        ["4 Matching Symbols (L→R)", "2× Line Bet"],
        ["5 Matching Symbols (L→R)", "3× Line Bet"],
        ["Sheriff Star Paylines", "2× Multiplier"],
        ["Bounty Wheel Trigger", "1 in 16 Spins"],
      ],
    },
  };

  const THEME_ALIASES = {
    egypt: "pharaoh",
    emerald: "dragon",
    neon: "cyber",
    abyssal: "pirate",
    crimson: "western",
  };

  const ARTIFACT_CATALOG = [
    { id: "first-spark", name: "First Spark Coin", rarity: "Common" },
    { id: "dealer-medallion", name: "Brass Dealer Medallion", rarity: "Uncommon" },
    { id: "crystal-die", name: "Crystal Luck Die", rarity: "Rare" },
    { id: "crossword-cipher", name: "Crossword Cipher Tile", rarity: "Rare" },
    { id: "royal-seal", name: "Royal Velvet Seal", rarity: "Epic" },
    { id: "sovereign-crown", name: "Starlight Crown", rarity: "Legendary" },
  ];

  const LINE_COLORS = ["#f4d37e", "#5eead4", "#f87171", "#a78bfa", "#38bdf8", "#fb923c", "#4ade80", "#f472b6", "#facc15", "#e2e8f0"];

  const balanceEl = document.getElementById("arcade-balance");
  const currencyTagEl = document.getElementById("arcade-currency-tag");
  const currencyButtons = [...document.querySelectorAll("[data-currency]")];
  const jpMiniEl = document.getElementById("arcade-jp-mini");
  const jpMajorEl = document.getElementById("arcade-jp-major");
  const jpGrandEl = document.getElementById("arcade-jp-grand");
  const freeBadgeEl = document.getElementById("arcade-free-badge");
  const freeSpinBtn = document.getElementById("arcade-free-spin");
  const freeCountEl = document.getElementById("arcade-free-count");
  const trackSelect = document.getElementById("arcade-track");
  const coinShowerEl = document.getElementById("arcade-coin-shower");

  const chassisEl = document.getElementById("cabinet-chassis");
  const heroImgEl = document.getElementById("cabinet-hero-img");
  const featureTagEl = document.getElementById("machine-feature-tag");
  const realmTitleEl = document.getElementById("realm-title");
  const realmSubtitleEl = document.getElementById("realm-subtitle");
  const realmCaptionEl = document.getElementById("realm-caption");
  const reelGridEl = document.getElementById("reel-grid");
  const paylineOverlayEl = document.getElementById("payline-overlay");
  const paylinePins = [...document.querySelectorAll("[data-line-pin]")];
  const bonusGridEl = document.getElementById("arcade-bonus-grid");
  const bonusDescEl = document.getElementById("bonus-board-desc");
  const bonusNoteEl = document.getElementById("arcade-bonus-note");
  const paytableListEl = document.getElementById("machine-paytable-list");
  const resultEl = document.getElementById("arcade-result");
  const streakEl = document.getElementById("arcade-streak");
  const modeLabelEl = document.getElementById("arcade-mode-label");
  const spinBtn = document.getElementById("arcade-spin");
  const slamBtn = document.getElementById("arcade-slam");
  const autoBtn = document.getElementById("arcade-auto");
  const turboBtn = document.getElementById("arcade-turbo");
  const soundBtn = document.getElementById("arcade-sound");
  const fortuneCheck = document.getElementById("arcade-fortune");
  const stopButtons = [...document.querySelectorAll("[data-stop-col]")];
  const betButtons = [...document.querySelectorAll("[data-line-bet]")];
  const realmButtons = [...document.querySelectorAll("[data-realm-btn]")];
  const artifactListEl = document.getElementById("arcade-artifacts");
  const artifactCountEl = document.getElementById("arcade-artifact-count");

  const audio = window.LuckySlotsFX.createEngine();
  const formatMoney = window.LuckySlotsFX.formatMoney;

  let activeCurrency = localStorage.getItem("lucky_slots_currency") === "MXN" ? "MXN" : "USD";
  let activeRealm = "cosmic";
  let balance = null;
  let lineBet = 1;
  let spinning = false;
  let turboMode = false;
  let autoRemaining = 0;
  let winStreak = 0;
  let freeSpins = 0;
  let columnsState = Array.from({ length: 5 }, () => ["SEVEN", "WATERMELON", "GRAPES"]);
  let columnTimers = Array(5).fill(null);
  let targetReels = null;
  let targetOutcome = null;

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

  function symbolArtworkSvg(realm, symbol) {
    if (realm === "pharaoh") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#2b1e0a" stroke="#f4c860" stroke-width="2.5"/><ellipse cx="32" cy="34" rx="11" ry="14" fill="#eab308" stroke="#fef08a" stroke-width="1.6"/><path d="M21 26 C14 20 14 34 21 38 M43 26 C50 20 50 34 43 38" fill="none" stroke="#facc15" stroke-width="2.5"/><circle cx="32" cy="18" r="4" fill="#ef4444"/>`;
      if (symbol === "WATERMELON") return `<polygon points="32,12 52,50 12,50" fill="#d97706" stroke="#fde68a" stroke-width="2.5"/><line x1="22" y1="32" x2="42" y2="32" stroke="#78350f" stroke-width="2"/><line x1="17" y1="41" x2="47" y2="41" stroke="#78350f" stroke-width="2"/>`;
      if (symbol === "GRAPES") return `<path d="M12 32 Q32 16 52 32 Q32 48 12 32 Z" fill="#1e293b" stroke="#60a5fa" stroke-width="2.5"/><circle cx="32" cy="32" r="7" fill="#fbbf24"/><path d="M26 42 L22 50 M34 42 L34 51" stroke="#60a5fa" stroke-width="2.4"/>`;
      if (symbol === "ORANGE") return `<circle cx="32" cy="23" r="9" fill="none" stroke="#facc15" stroke-width="4"/><line x1="32" y1="32" x2="32" y2="52" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/><line x1="19" y1="38" x2="45" y2="38" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/>`;
      return `<rect x="12" y="18" width="40" height="30" rx="6" fill="#7c2d12" stroke="#f59e0b" stroke-width="2.5"/><path d="M12 29 H52 M28 24 H36 V34 H28 Z" stroke="#fde047" stroke-width="2.2" fill="#facc15"/>`;
    }
    if (realm === "dragon") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#3a0a0a" stroke="#facc15" stroke-width="2.5"/><path d="M18 44 C18 28 28 18 44 20 C38 26 42 36 30 38 C38 40 42 46 46 48 L22 48 Z" fill="#fbbf24" stroke="#fef08a" stroke-width="1.5"/><circle cx="36" cy="24" r="2.2" fill="#991b1b"/>`;
      if (symbol === "WATERMELON") return `<circle cx="32" cy="32" r="21" fill="#14532d" stroke="#4ade80" stroke-width="3"/><rect x="26" y="26" width="12" height="12" fill="#052e16" stroke="#facc15" stroke-width="2"/>`;
      if (symbol === "GRAPES") return `<ellipse cx="32" cy="33" rx="16" ry="18" fill="#dc2626" stroke="#fde047" stroke-width="2.4"/><line x1="32" y1="12" x2="32" y2="54" stroke="#facc15" stroke-width="2.5"/><line x1="17" y1="28" x2="47" y2="28" stroke="#fde047" stroke-width="1.5"/><line x1="17" y1="38" x2="47" y2="38" stroke="#fde047" stroke-width="1.5"/>`;
      if (symbol === "ORANGE") return `<path d="M16 48 H48 M20 38 H44 M24 28 H40 M32 14 L44 28 H20 Z" fill="#b91c1c" stroke="#facc15" stroke-width="2.4" stroke-linejoin="round"/>`;
      return `<path d="M14 36 C16 45 48 45 50 36 L44 25 C39 29 25 29 20 25 Z" fill="#facc15" stroke="#fef08a" stroke-width="2.2"/>`;
    }
    if (realm === "cyber") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="10" fill="#0b1f1e" stroke="#4df2c5" stroke-width="2.5"/><path d="M17 20 H47 L28 46 H20 L35 26 H17 Z" fill="#4df2c5"/>`;
      if (symbol === "WATERMELON") return `<rect x="11" y="13" width="42" height="38" rx="6" fill="#1e293b" stroke="#94a3b8" stroke-width="2.5"/><circle cx="32" cy="32" r="10" fill="none" stroke="#4df2c5" stroke-width="2.5"/><line x1="32" y1="22" x2="32" y2="42" stroke="#4df2c5" stroke-width="2"/>`;
      if (symbol === "GRAPES") return `<path d="M32 11 L50 19 V34 C50 44 41 50 32 54 C23 50 14 44 14 34 V19 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/><path d="M25 32 L30 37 L40 26" fill="none" stroke="#4df2c5" stroke-width="3" stroke-linecap="round"/>`;
      if (symbol === "ORANGE") return `<rect x="18" y="18" width="28" height="28" rx="4" fill="#164e63" stroke="#67e8f9" stroke-width="2.4"/><path d="M24 12 V18 M32 12 V18 M40 12 V18 M24 46 V52 M32 46 V52 M40 46 V52 M12 24 H18 M12 36 H18 M46 24 H52 M46 36 H52" stroke="#4df2c5" stroke-width="2.2"/>`;
      return `<circle cx="32" cy="32" r="19" fill="#0f172a" stroke="#facc15" stroke-width="2.5"/><polygon points="32,19 42,32 32,45 22,32" fill="#facc15"/>`;
    }
    if (realm === "pirate") {
      if (symbol === "SEVEN") return `<circle cx="32" cy="29" r="16" fill="#e2e8f0" stroke="#f59e0b" stroke-width="2.5"/><circle cx="26" cy="28" r="3.3" fill="#0f172a"/><circle cx="38" cy="28" r="3.3" fill="#0f172a"/><rect x="24" y="42" width="16" height="8" rx="2" fill="#e2e8f0"/><path d="M16 18 L48 48 M48 18 L16 48" stroke="#cbd5e1" stroke-width="2" opacity="0.5"/>`;
      if (symbol === "WATERMELON") return `<rect x="11" y="21" width="42" height="28" rx="5" fill="#78350f" stroke="#fbbf24" stroke-width="2.5"/><path d="M11 31 H53" stroke="#f59e0b" stroke-width="3"/><circle cx="32" cy="31" r="4" fill="#fef08a"/>`;
      if (symbol === "GRAPES") return `<circle cx="32" cy="32" r="20" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5"/><polygon points="32,15 37,32 32,49 27,32" fill="#38bdf8"/><polygon points="15,32 32,27 49,32 32,37" fill="#fbbf24"/>`;
      if (symbol === "ORANGE") return `<path d="M32 14 V48 M22 24 H42 M18 38 C18 48 46 48 46 38" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="14" r="4" fill="none" stroke="#f59e0b" stroke-width="2.5"/>`;
      return `<circle cx="26" cy="36" r="11" fill="#eab308" stroke="#fef08a" stroke-width="2"/><circle cx="39" cy="28" r="11" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/>`;
    }
    if (realm === "western") {
      if (symbol === "SEVEN") return `<polygon points="32,10 38,24 53,24 41,33 45,48 32,39 19,48 23,33 11,24 26,24" fill="#f59e0b" stroke="#fef3c7" stroke-width="2.2"/><circle cx="32" cy="31" r="5" fill="#78350f"/>`;
      if (symbol === "WATERMELON") return `<polygon points="14,38 22,26 46,26 38,38" fill="#facc15" stroke="#fef08a" stroke-width="2"/><polygon points="18,48 26,36 50,36 42,48" fill="#eab308" stroke="#fef08a" stroke-width="2"/>`;
      if (symbol === "GRAPES") return `<path d="M20 16 V34 C20 45 44 45 44 34 V16" fill="none" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/><circle cx="20" cy="22" r="1.5" fill="#0f172a"/><circle cx="44" cy="22" r="1.5" fill="#0f172a"/>`;
      if (symbol === "ORANGE") return `<rect x="23" y="21" width="18" height="29" rx="3" fill="#b45309" stroke="#fde68a" stroke-width="2"/><rect x="27" y="13" width="10" height="8" fill="#78350f" stroke="#fde68a" stroke-width="1.8"/><rect x="26" y="30" width="12" height="10" fill="#fef3c7"/>`;
      return `<rect x="16" y="11" width="32" height="42" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><path d="M32 23 C25 30 23 35 27 38 C30 40 32 37 32 37 C32 37 34 40 37 38 C41 35 39 30 32 23 Z M30 38 L29 43 H35 L34 38 Z" fill="#0f172a"/>`;
    }
    // Cosmic Fortune default
    if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#171b36" stroke="#f4d37e" stroke-width="2.5"/><polygon points="32,13 37,25 50,25 40,33 44,46 32,38 20,46 24,33 14,25 27,25" fill="#f4d37e"/>`;
    if (symbol === "WATERMELON") return `<circle cx="32" cy="32" r="20" fill="#1e1b4b" stroke="#818cf8" stroke-width="2.5"/><circle cx="32" cy="32" r="10" fill="#38bdf8"/><ellipse cx="32" cy="32" rx="22" ry="7" fill="none" stroke="#c084fc" stroke-width="2" transform="rotate(-24 32 32)"/>`;
    if (symbol === "GRAPES") return `<path d="M38 14 A17 17 0 1 0 49 41 A13 13 0 1 1 38 14 Z" fill="#fde047" stroke="#fef9c3" stroke-width="1.8"/>`;
    if (symbol === "ORANGE") return `<circle cx="32" cy="32" r="13" fill="#fb923c" stroke="#fed7aa" stroke-width="2"/><ellipse cx="32" cy="32" rx="24" ry="7" fill="none" stroke="#93c5fd" stroke-width="2.5" transform="rotate(-18 32 32)"/>`;
    return `<polygon points="32,12 46,28 32,52 18,28" fill="#5eead4" stroke="#ccfbf1" stroke-width="2.2"/><line x1="18" y1="28" x2="46" y2="28" stroke="#0f766e" stroke-width="2"/>`;
  }

  function createSymbolSvg(symbol) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("class", "reel-symbol-svg");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = symbolArtworkSvg(activeRealm, symbol);
    return svg;
  }

  function refreshCurrencyUi() {
    currencyTagEl.textContent = `${activeCurrency} BANKROLL`;
    if (balance !== null) {
      balanceEl.textContent = `${formatMoney(balance, activeCurrency)} (${balance.toLocaleString()} cr)`;
    }
    jpMiniEl.textContent = formatMoney(15 * lineBet, activeCurrency);
    jpMajorEl.textContent = formatMoney(40 * lineBet, activeCurrency);
    jpGrandEl.textContent = formatMoney(100 * lineBet, activeCurrency);

    for (const btn of currencyButtons) {
      const active = btn.dataset.currency === activeCurrency;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    }
    for (const btn of betButtons) {
      const lb = Number(btn.dataset.lineBet) || 1;
      const totalCr = lb * 10;
      btn.innerHTML = `${lb} <small>(${formatMoney(totalCr, activeCurrency)})</small>`;
    }
  }

  function spawnArcadeCoins(count = 22) {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    const sym = activeCurrency === "MXN" ? "P" : "$";
    for (let i = 0; i < count; i += 1) {
      const c = document.createElement("span");
      c.className = "coin-particle";
      c.textContent = sym;
      c.style.left = `${Math.random() * 96}%`;
      c.style.setProperty("--drift-x", `${(-40 + Math.random() * 80).toFixed(0)}px`);
      c.style.setProperty("--fall-ms", `${1500 + Math.floor(Math.random() * 900)}ms`);
      coinShowerEl.appendChild(c);
      setTimeout(() => c.remove(), 2600);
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

  function renderArtifacts(unlocked = loadArtifacts()) {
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

  function renderMachinePaytable(machine) {
    paytableListEl.replaceChildren();
    for (const [label, reward] of machine.paytable) {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.textContent = label;
      const strong = document.createElement("strong");
      strong.textContent = reward;
      li.append(span, strong);
      paytableListEl.appendChild(li);
    }
  }

  function clearPaylineHighlights() {
    paylineOverlayEl.replaceChildren();
    for (const pin of paylinePins) pin.classList.remove("lit");
    chassisEl.classList.remove("is-win");
  }

  function drawWinningPaylines(paylines) {
    clearPaylineHighlights();
    if (!Array.isArray(paylines) || !paylines.length) return;
    chassisEl.classList.add("is-win");
    const litLines = new Set();

    paylines.forEach((win, idx) => {
      litLines.add(String(win.line));
      const color = LINE_COLORS[(win.line - 1) % LINE_COLORS.length] || LINE_COLORS[idx % LINE_COLORS.length];
      const points = win.rows.map((row, col) => `${col * 100 + 50},${row * 100 + 50}`).join(" ");
      const polyline = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      polyline.setAttribute("points", points);
      polyline.setAttribute("fill", "none");
      polyline.setAttribute("stroke", color);
      polyline.setAttribute("stroke-width", "5");
      polyline.setAttribute("stroke-linecap", "round");
      polyline.setAttribute("stroke-linejoin", "round");
      polyline.setAttribute("opacity", "0.92");
      paylineOverlayEl.appendChild(polyline);
    });

    for (const pin of paylinePins) {
      if (litLines.has(pin.dataset.linePin)) pin.classList.add("lit");
    }
  }

  function setRealm(realm) {
    if (spinning) return;
    const normalized = THEME_ALIASES[realm] || realm;
    const key = MACHINES[normalized] ? normalized : "cosmic";
    const machine = MACHINES[key];
    activeRealm = key;
    document.body.dataset.realm = key;

    heroImgEl.src = machine.image;
    heroImgEl.alt = `${machine.title} slot machine cabinet`;
    featureTagEl.textContent = machine.kicker;
    realmTitleEl.textContent = machine.title;
    realmSubtitleEl.textContent = machine.subtitle;
    realmCaptionEl.textContent = machine.caption;
    bonusDescEl.textContent = machine.bonusDesc;
    const wheelSpan = fortuneCheck.parentElement?.querySelector("span");
    if (wheelSpan) wheelSpan.textContent = machine.wheelLabel;

    renderMachinePaytable(machine);
    clearPaylineHighlights();
    renderReels();
    renderBonusBoard();

    for (const btn of realmButtons) {
      const active = btn.dataset.realmBtn === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    }
    try {
      localStorage.setItem("lucky_arcade_realm", key);
    } catch {
      // Ignore storage failures.
    }
  }

  function renderReels(winningCoordinates = new Set(), scatterCoords = new Set()) {
    reelGridEl.replaceChildren();
    for (let col = 0; col < 5; col += 1) {
      const colEl = document.createElement("div");
      colEl.className = "reel-column";
      colEl.dataset.col = String(col);
      if (columnTimers[col]) {
        colEl.classList.add("spinning");
        colEl.style.cursor = "pointer";
        colEl.title = `Tap reel ${col + 1} to stop`;
      }
      for (let row = 0; row < 3; row += 1) {
        const cell = document.createElement("div");
        cell.className = "reel-cell";
        if (winningCoordinates.has(`${col}-${row}`)) cell.classList.add("win");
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
        const symbol = bonusGrid?.[r]?.[c] || SYMBOLS[(r + c) % SYMBOLS.length];
        cell.appendChild(createSymbolSvg(symbol));
        bonusGridEl.appendChild(cell);
      }
    }
  }

  function stopColumn(col) {
    if (!columnTimers[col]) return;
    clearInterval(columnTimers[col]);
    columnTimers[col] = null;
    if (targetReels?.[col]) {
      columnsState[col] = [...targetReels[col]];
    }
    stopButtons[col].disabled = true;
    const hype = col >= 1 && columnsState[0][1] === columnsState[col][1];
    audio.playReelStop(col, hype);
    if (columnTimers.every((t) => t === null) && targetOutcome) {
      finalizeSpin(targetOutcome);
    } else {
      renderReels();
    }
  }

  function slamAllColumns() {
    for (let c = 0; c < 5; c += 1) {
      if (columnTimers[c]) {
        clearInterval(columnTimers[c]);
        columnTimers[c] = null;
        if (targetReels?.[c]) columnsState[c] = [...targetReels[c]];
        stopButtons[c].disabled = true;
      }
    }
    if (targetOutcome) finalizeSpin(targetOutcome);
  }

  function finalizeSpin(data) {
    spinning = false;
    slamBtn.disabled = true;
    spinBtn.disabled = false;
    freeSpinBtn.disabled = false;
    for (const btn of stopButtons) btn.disabled = true;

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
    winStreak = data.streak ?? (data.payout > 0 ? winStreak + 1 : 0);
    freeSpins = data.freeSpinsRemaining ?? freeSpins;
    refreshCurrencyUi();

    const heatMult = winStreak >= 4 ? 3 : winStreak >= 2 ? 2 : 1;
    streakEl.textContent = `STREAK · ${winStreak} (${heatMult}×)`;
    freeBadgeEl.textContent = `FREE SPINS · ${freeSpins}`;
    freeCountEl.textContent = String(freeSpins);
    freeSpinBtn.hidden = freeSpins < 1;

    if (winStreak >= 4 || freeSpins > 0) audio.setMusicState("bonus");
    else audio.setMusicState("idle");

    const unlockedIds = ["first-spark"];
    if (data.payout > 0) {
      resultEl.className = "arcade-result win";
      resultEl.textContent = `Won ${formatMoney(data.payout, activeCurrency)} (${data.payout} cr)! ${data.result?.message || ""}`;
      const isJackpot = Boolean(data.result?.jackpot?.tier);
      const isBig = data.payout >= lineBet * 15;
      audio.playWinFanfare({
        big: isBig,
        wheel: Boolean(data.result?.fortuneWheel?.triggered),
        jackpot: isJackpot,
      });
      ambience?.pulse();

      unlockedIds.push("crossword-cipher");
      if (winStreak >= 2) unlockedIds.push("crystal-die");
      if (winStreak >= 3) unlockedIds.push("dealer-medallion", "royal-seal");
      if (data.payout >= 100 || balance >= 1500) unlockedIds.push("sovereign-crown");

      if (data.result?.fortuneWheel?.triggered || isBig || isJackpot) {
        spawnArcadeCoins(isJackpot ? 34 : 20);
        takeoverFx?.triggerTakeover({ preset: "bonus", intensity: 0.9 });
      }
    } else {
      resultEl.className = "arcade-result loss";
      resultEl.textContent = data.result?.message || "No winning lines matched this round.";
      audio.playLossThud();
    }

    if ((data.result?.bonusLines || []).length > 0) {
      bonusNoteEl.textContent = `Matched ${data.result.bonusLines.join(", ")} (+${formatMoney(data.result.bonusPayout, activeCurrency)})`;
      unlockedIds.push("crossword-cipher");
    } else {
      bonusNoteEl.textContent = "No 3×3 bonus row or column matched this spin.";
    }

    unlockArtifacts(unlockedIds);
    targetOutcome = null;
    targetReels = null;

    if (autoRemaining > 0 && balance >= lineBet * 10) {
      autoRemaining -= 1;
      autoBtn.textContent = autoRemaining > 0 ? `Stop Auto (${autoRemaining})` : "Auto ×5";
      if (autoRemaining > 0) {
        setTimeout(() => {
          if (autoRemaining > 0 && !spinning) launchSpin(false);
        }, turboMode ? 240 : 620);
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
    audio.unlockAndPlay();
    ambience?.pulse();

    const totalBet = lineBet * 10;
    if (!useFreeSpin && balance !== null && balance < totalBet) {
      resultEl.className = "arcade-result loss";
      resultEl.textContent = `Not enough bankroll for a ${formatMoney(totalBet, activeCurrency)} spin. Lower your line bet or refresh credits in Lounge.`;
      autoRemaining = 0;
      autoBtn.textContent = "Auto ×5";
      autoBtn.setAttribute("aria-pressed", "false");
      return;
    }

    spinning = true;
    spinBtn.disabled = true;
    freeSpinBtn.disabled = true;
    slamBtn.disabled = true;
    targetReels = null;
    targetOutcome = null;
    clearPaylineHighlights();
    resultEl.className = "arcade-result";
    resultEl.textContent = useFreeSpin
      ? `Launching FREE BONUS SPIN on ${MACHINES[activeRealm].title}…`
      : `Spinning ${MACHINES[activeRealm].title} (${formatMoney(totalBet, activeCurrency)})…`;

    audio.playSpinLaunch();

    let ticks = 0;
    for (let c = 0; c < 5; c += 1) {
      stopButtons[c].disabled = true;
      columnTimers[c] = setInterval(() => {
        columnsState[c] = [
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        ];
        renderReels();
        if (c === 0 && ticks % 2 === 0) audio.playReelTick(ticks % 5);
        ticks += 1;
      }, turboMode ? 45 : 75);
    }

    const requestId = typeof crypto?.randomUUID === "function"
      ? `arcade-${crypto.randomUUID()}`
      : `arcade-${Date.now()}-${Math.random().toString(16).slice(2)}`;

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
          currency: activeCurrency,
          useFreeSpin,
          requestId,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || `Spin failed (HTTP ${response.status}).`);
      }

      targetReels = payload.result.reels;
      targetOutcome = payload;
      slamBtn.disabled = false;
      for (let c = 0; c < 5; c += 1) stopButtons[c].disabled = false;

      const baseDelay = turboMode ? 200 : 1350;
      const stepDelay = turboMode ? 110 : 420;
      for (let c = 0; c < 5; c += 1) {
        setTimeout(() => stopColumn(c), baseDelay + c * stepDelay);
      }
    } catch (error) {
      for (let c = 0; c < 5; c += 1) {
        if (columnTimers[c]) {
          clearInterval(columnTimers[c]);
          columnTimers[c] = null;
        }
        stopButtons[c].disabled = true;
      }
      renderReels();
      spinning = false;
      spinBtn.disabled = false;
      freeSpinBtn.disabled = false;
      slamBtn.disabled = true;
      resultEl.className = "arcade-result loss";
      resultEl.textContent = error.message || "Could not complete spin.";
    }
  }

  async function loadInitialState() {
    try {
      const response = await fetch("/api/slots/progress", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await response.json();
      balance = data.balance ?? 1000;
      winStreak = data.slotProgress?.streak ?? 0;
      freeSpins = data.slotProgress?.freeSpins ?? 0;
      freeBadgeEl.textContent = `FREE SPINS · ${freeSpins}`;
      freeCountEl.textContent = String(freeSpins);
      freeSpinBtn.hidden = freeSpins < 1;
      refreshCurrencyUi();
    } catch {
      balanceEl.textContent = "Offline";
    }
  }

  for (const btn of currencyButtons) {
    btn.addEventListener("click", () => {
      activeCurrency = btn.dataset.currency === "MXN" ? "MXN" : "USD";
      try {
        localStorage.setItem("lucky_slots_currency", activeCurrency);
      } catch {}
      audio.unlockAndPlay();
      audio.playChipClick();
      refreshCurrencyUi();
    });
  }

  for (const btn of realmButtons) {
    btn.addEventListener("click", () => {
      audio.unlockAndPlay();
      audio.playChipClick();
      setRealm(btn.dataset.realmBtn);
    });
  }
  for (const btn of betButtons) {
    btn.addEventListener("click", () => {
      audio.unlockAndPlay();
      audio.playChipClick();
      lineBet = Number(btn.dataset.lineBet) || 1;
      for (const item of betButtons) {
        const active = item === btn;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      }
      refreshCurrencyUi();
    });
  }
  stopButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => stopColumn(index));
  });
  reelGridEl?.addEventListener("pointerdown", (event) => {
    if (!spinning || !targetOutcome) return;
    const colEl = event.target?.closest?.(".reel-column[data-col]");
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

  fortuneCheck.addEventListener("change", () => {
    modeLabelEl.textContent = fortuneCheck.checked ? "BONUS WHEEL ACTIVE" : "STANDARD 10-LINE";
  });

  turboBtn.addEventListener("click", () => {
    turboMode = !turboMode;
    turboBtn.setAttribute("aria-pressed", String(turboMode));
    turboBtn.textContent = `Turbo: ${turboMode ? "On" : "Off"}`;
  });

  trackSelect.value = audio.getTrack();
  trackSelect.addEventListener("change", () => {
    audio.unlockAndPlay();
    audio.setTrack(trackSelect.value);
    ambience?.pulse();
  });

  soundBtn.setAttribute("aria-pressed", String(audio.isEnabled()));
  soundBtn.textContent = `Sound: ${audio.isEnabled() ? "On" : "Off"}`;
  soundBtn.addEventListener("click", () => {
    const next = !audio.isEnabled();
    audio.setEnabled(next);
    soundBtn.setAttribute("aria-pressed", String(next));
    soundBtn.textContent = `Sound: ${next ? "On" : "Off"}`;
    if (next) audio.playChipClick();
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

  window.addEventListener("keydown", (event) => {
    if (event.code === "Space" && document.activeElement?.tagName !== "BUTTON" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "SELECT") {
      event.preventDefault();
      if (spinning && targetOutcome) slamAllColumns();
      else if (!spinning) launchSpin(false);
    }
  });

  const params = new URLSearchParams(window.location.search);
  const queryRealm = params.get("theme") || (window.location.pathname.includes("cosmic-slots") ? "cosmic" : "");
  const savedRealm = localStorage.getItem("lucky_arcade_realm");
  setRealm(queryRealm || savedRealm || "cosmic");
  refreshCurrencyUi();
  renderReels();
  renderBonusBoard();
  renderArtifacts();
  loadInitialState();
})();
