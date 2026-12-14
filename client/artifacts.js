(() => {
  const ARTIFACT_STORAGE_KEY = "lucky_lounge_artifacts_v1";

  const ARTIFACTS = [
    {
      id: "first-spark",
      name: "First Spark Coin",
      rarity: "Common",
      hint: "Complete your first round in any game.",
      svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#0e1f3d" stroke="#22d3ee" stroke-width="2.2"/><circle cx="24" cy="24" r="13" fill="none" stroke="#3b82f6" stroke-dasharray="3 3"/><path d="M24 14 L27 21 L34 24 L27 27 L24 34 L21 27 L14 24 L21 21 Z" fill="#e6f4ff"/></svg>`,
    },
    {
      id: "dealer-medallion",
      name: "Cobalt Dealer Medallion",
      rarity: "Uncommon",
      hint: "Win 3 rounds in a Table Room session.",
      svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><polygon points="24,4 39,12 39,34 24,44 9,34 9,12" fill="#0a162d" stroke="#22d3ee" stroke-width="2.2"/><circle cx="24" cy="24" r="9" fill="#3b82f6"/><path d="M24 18 L27 24 L24 30 L21 24 Z" fill="#e6f4ff"/></svg>`,
    },
    {
      id: "crystal-die",
      name: "Crystal Luck Die",
      rarity: "Rare",
      hint: "Build a 2-win streak or hit Dice / Roulette.",
      svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="10" width="28" height="28" rx="6" fill="#0b2247" stroke="#22d3ee" stroke-width="2.2"/><circle cx="18" cy="18" r="2.2" fill="#e6f4ff"/><circle cx="30" cy="18" r="2.2" fill="#e6f4ff"/><circle cx="24" cy="24" r="2.4" fill="#3b82f6"/><circle cx="18" cy="30" r="2.2" fill="#e6f4ff"/><circle cx="30" cy="30" r="2.2" fill="#e6f4ff"/></svg>`,
    },
    {
      id: "crossword-cipher",
      name: "Crossword Cipher Tile",
      rarity: "Rare",
      hint: "Win on Lucky Slots or match a bonus line.",
      svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="8" width="32" height="32" rx="6" fill="#0a162d" stroke="#3b82f6" stroke-width="2"/><path d="M19 8 V40 M29 8 V40 M8 19 H40 M8 29 H40" stroke="#22d3ee" stroke-opacity="0.45"/><circle cx="24" cy="24" r="4" fill="#67e8f9"/></svg>`,
    },
    {
      id: "royal-seal",
      name: "Royal Sapphire Seal",
      rarity: "Epic",
      hint: "Win a Blackjack or Video Poker hand, or hit a 3× streak.",
      svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="#0e1f3d" stroke="#22d3ee" stroke-width="2.2"/><path d="M24 13 C27 18 32 21 32 26 A8 8 0 0 1 16 26 C16 21 21 18 24 13 Z" fill="#7dd3fc"/></svg>`,
    },
    {
      id: "sovereign-crown",
      name: "Starlight Crown",
      rarity: "Legendary",
      hint: "Win 100+ credits in one round or reach 1,500 credits.",
      svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 34 L12 16 L20 24 L24 12 L28 24 L36 16 L39 34 Z" fill="#3b82f6" stroke="#e6f4ff" stroke-width="1.6"/><rect x="10" y="34" width="28" height="5" rx="2" fill="#0284c7"/><circle cx="24" cy="11" r="2.2" fill="#22d3ee"/></svg>`,
    },
  ];

  const PAYTABLES = {
    blackjack: {
      title: "Blackjack · Felt Rules",
      items: [
        ["Natural Blackjack", "3:2 (2.5× return)"],
        ["Standard Win", "1:1 (2× return)"],
        ["Push", "Stake Returned"],
        ["Dealer Rule", "Draws to 17"],
        ["Special Actions", "Split Pairs · Double Down"],
      ],
    },
    baccarat: {
      title: "Baccarat · Punto Banco",
      items: [
        ["Player Bet Win", "1:1 (2× return)"],
        ["Banker Bet Win", "0.95:1 (1.95× return)"],
        ["Tie Bet Win", "8:1 (9× return)"],
        ["Tie Result Push", "Player & Banker Push"],
        ["Natural 8 or 9", "Automatic Stand"],
      ],
    },
    poker: {
      title: "Jacks or Better · 5-Card Draw",
      items: [
        ["Royal Flush", "250× Bet"],
        ["Straight Flush", "50× Bet"],
        ["Four of a Kind", "25× Bet"],
        ["Full House / Flush", "9× / 6× Bet"],
        ["Jacks or Better", "1× Bet"],
      ],
    },
    threecard: {
      title: "Three Card Poker · Q-High Qualifier",
      items: [
        ["Ante vs Dealer Win", "1:1 (+Ante Bonus)"],
        ["Ante Bonus (SF / Trips / Str)", "5:1 / 4:1 / 1:1"],
        ["Pair Plus Straight Flush", "40:1 (41× return)"],
        ["Pair Plus Trips / Str / Flush", "30:1 / 6:1 / 3:1"],
        ["Pair Plus Pair", "1:1 (2× return)"],
      ],
    },
    roulette: {
      title: "European Roulette · 0–36",
      items: [
        ["Straight-Up Pocket (0–36)", "35:1 (36× return)"],
        ["Dozens (1st / 2nd / 3rd)", "2:1 (3× return)"],
        ["Red/Black · Even/Odd · 1–18/19–36", "1:1 (2× return)"],
        ["Wheel Layout", "37 Single-Zero Pockets"],
      ],
    },
    craps: {
      title: "Craps · Come-Out & Point",
      items: [
        ["Pass Line (7/11 or Point)", "1:1 (2× return)"],
        ["Field (2=2:1, 12=3:1, Other=1:1)", "Up to 3:1"],
        ["Any Seven", "4:1 (5× return)"],
        ["Yo-Eleven (11)", "15:1 (16× return)"],
        ["Snake Eyes (1+1)", "30:1 (31× return)"],
      ],
    },
    dice: {
      title: "Dice Roll · Single Face",
      items: [
        ["Exact Face Match", "4:1 (5× return)"],
        ["Die Faces", "1 through 6"],
        ["Fair Odds", "1 in 6"],
      ],
    },
    coin: {
      title: "Coin Toss · Call the Air",
      items: [
        ["Heads or Tails Hit", "1:1 (2× return)"],
        ["Fair Odds", "50 / 50"],
        ["Instant Replay Guard", "SHA-256 Receipt"],
      ],
    },
  };

  function getArtifactStorageKey() {
    const scope = window.LuckyLoungeShell?.getUserScope?.() || "guest";
    return `${ARTIFACT_STORAGE_KEY}::${scope}`;
  }

  function getUnlockedSet() {
    try {
      const raw = localStorage.getItem(getArtifactStorageKey());
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? new Set(parsed) : new Set();
    } catch {
      return new Set();
    }
  }

  function saveUnlocked(set) {
    try {
      localStorage.setItem(getArtifactStorageKey(), JSON.stringify([...set]));
    } catch {
      // Ignore storage failures.
    }
  }

  function renderVault() {
    const grid = document.getElementById("room-artifacts-grid");
    const countEl = document.getElementById("room-artifacts-count");
    if (!grid) return;

    const unlocked = getUnlockedSet();
    grid.replaceChildren();
    let total = 0;

    for (const artifact of ARTIFACTS) {
      const has = unlocked.has(artifact.id);
      if (has) total += 1;

      const card = document.createElement("article");
      card.className = `artifact-card${has ? " unlocked" : ""}`;

      const iconBox = document.createElement("div");
      iconBox.className = "artifact-icon";
      iconBox.innerHTML = artifact.svg;

      const meta = document.createElement("div");
      meta.className = "artifact-meta";

      const title = document.createElement("strong");
      title.textContent = artifact.name;

      const rarity = document.createElement("span");
      rarity.className = "artifact-rarity";
      rarity.textContent = has ? `${artifact.rarity} · Unlocked` : `${artifact.rarity} · ${artifact.hint}`;

      meta.append(title, rarity);
      card.append(iconBox, meta);
      grid.appendChild(card);
    }

    if (countEl) {
      countEl.textContent = `${total} / ${ARTIFACTS.length} RELICS`;
    }
  }

  function detectActiveGame() {
    const pressed = document.querySelector('.game-tab[aria-pressed="true"]');
    if (!pressed) return "blackjack";
    const id = pressed.id.replace("-tab", "");
    return PAYTABLES[id] ? id : "blackjack";
  }

  function renderPaytable() {
    const root = document.getElementById("room-paytable-body");
    const titleEl = document.getElementById("room-paytable-title");
    if (!root) return;

    const game = detectActiveGame();
    const spec = PAYTABLES[game] || PAYTABLES.blackjack;
    if (titleEl) titleEl.textContent = spec.title;

    root.replaceChildren();
    for (const [label, payout] of spec.items) {
      const li = document.createElement("li");
      const nameSpan = document.createElement("span");
      nameSpan.textContent = label;
      const valStrong = document.createElement("strong");
      valStrong.textContent = payout;
      li.append(nameSpan, valStrong);
      root.appendChild(li);
    }
  }

  function init() {
    renderVault();
    renderPaytable();

    let streak = 0;
    const streakReadout = document.getElementById("room-streak-readout");
    const resultEl = document.getElementById("result");
    const statsWinsEl = document.getElementById("stats-wins");
    const statsRoundsEl = document.getElementById("stats-rounds");
    const balanceEl = document.getElementById("balance");
    const navBalanceEl = document.getElementById("room-nav-balance");
    const autoBtn = document.getElementById("room-auto-spin");
    let autoLeft = 0;
    let autoTimer = null;

    function syncNavBalance() {
      if (balanceEl && navBalanceEl) {
        navBalanceEl.textContent = balanceEl.textContent;
      }
    }

    function evaluateProgress() {
      const unlocked = getUnlockedSet();
      const rounds = Number(statsRoundsEl?.textContent || 0);
      const wins = Number(statsWinsEl?.textContent || 0);
      const balanceText = (balanceEl?.textContent || "").replace(/[^\d]/g, "");
      const bal = Number(balanceText || 0);
      const activeGame = detectActiveGame();
      const isWin = resultEl?.classList.contains("win");

      if (rounds >= 1) unlocked.add("first-spark");
      if (wins >= 3) unlocked.add("dealer-medallion");
      if (isWin) {
        streak += 1;
        if (activeGame === "dice" || activeGame === "roulette" || activeGame === "craps") {
          unlocked.add("crystal-die");
        }
        if (
          activeGame === "blackjack" ||
          activeGame === "poker" ||
          activeGame === "baccarat" ||
          activeGame === "threecard"
        ) {
          unlocked.add("royal-seal");
        }
      } else if (resultEl?.classList.contains("loss")) {
        streak = 0;
      }

      if (streak >= 2) unlocked.add("crystal-die");
      if (streak >= 3) unlocked.add("royal-seal");
      if (bal >= 1500) unlocked.add("sovereign-crown");

      if (streakReadout) {
        streakReadout.textContent = `STREAK · ${streak}`;
      }
      saveUnlocked(unlocked);
      renderVault();
    }

    if (resultEl) {
      const resultObserver = new MutationObserver(() => {
        evaluateProgress();
      });
      resultObserver.observe(resultEl, {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true,
      });
    }

    if (balanceEl) {
      const balObserver = new MutationObserver(syncNavBalance);
      balObserver.observe(balanceEl, { childList: true, characterData: true, subtree: true });
      syncNavBalance();
    }

    window.LuckyLoungeShell?.onChange?.(({ authChanged }) => {
      if (authChanged) {
        streak = 0;
        if (streakReadout) {
          streakReadout.textContent = "STREAK · 0";
        }
        renderVault();
      }
    });

    document.querySelectorAll(".game-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        setTimeout(() => {
          renderPaytable();
          if (autoLeft > 0) {
            autoLeft = 0;
            if (autoTimer) clearTimeout(autoTimer);
            if (autoBtn) {
              autoBtn.textContent = "Auto Play ×5";
              autoBtn.setAttribute("aria-pressed", "false");
            }
          }
        }, 40);
      });
      const tabObserver = new MutationObserver(renderPaytable);
      tabObserver.observe(tab, { attributes: true, attributeFilter: ["aria-pressed"] });
    });

    if (autoBtn) {
      autoBtn.addEventListener("click", () => {
        const game = detectActiveGame();
        if (game === "blackjack" || game === "poker") {
          autoBtn.textContent = "Instant games only";
          setTimeout(() => {
            autoBtn.textContent = "Auto Play ×5";
          }, 1600);
          return;
        }
        if (autoLeft > 0) {
          autoLeft = 0;
          if (autoTimer) clearTimeout(autoTimer);
          autoBtn.textContent = "Auto Play ×5";
          autoBtn.setAttribute("aria-pressed", "false");
          return;
        }
        autoLeft = 5;
        autoBtn.setAttribute("aria-pressed", "true");
        const stepAuto = () => {
          if (autoLeft <= 0) {
            autoBtn.textContent = "Auto Play ×5";
            autoBtn.setAttribute("aria-pressed", "false");
            return;
          }
          const form = document.getElementById("play-form");
          const spinEl = document.getElementById("spin");
          const busy = Boolean(spinEl && spinEl.disabled);
          if (!busy && form) {
            autoLeft -= 1;
            autoBtn.textContent = autoLeft > 0 ? `Stop Auto (${autoLeft})` : "Finishing…";
            form.requestSubmit();
          }
          if (autoLeft > 0) {
            autoTimer = setTimeout(stepAuto, 2300);
          } else {
            autoTimer = setTimeout(() => {
              autoBtn.textContent = "Auto Play ×5";
              autoBtn.setAttribute("aria-pressed", "false");
            }, 1200);
          }
        };
        stepAuto();
      });
    }

    const togglePaytableBtn = document.getElementById("room-paytable-toggle");
    const paytablePanel = document.getElementById("room-paytable-drawer");
    if (togglePaytableBtn && paytablePanel) {
      togglePaytableBtn.addEventListener("click", () => {
        const open = paytablePanel.hidden;
        paytablePanel.hidden = !open;
        togglePaytableBtn.setAttribute("aria-expanded", String(open));
      });
    }

    window.addEventListener("keydown", (event) => {
      if (document.body.dataset.roomView === "gallery") return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const tabMap = {
        "1": "blackjack-tab",
        "2": "baccarat-tab",
        "3": "roulette-tab",
        "4": "poker-tab",
        "5": "threecard-tab",
        "6": "craps-tab",
        "7": "dice-tab",
        "8": "coin-tab",
      };
      if (tabMap[event.key]) {
        document.getElementById(tabMap[event.key])?.click();
      }
    });
  }

  window.LuckyArtifacts = { init, renderVault, renderPaytable };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
