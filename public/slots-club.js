(() => {
  const SYMBOLS = ["SEVEN", "WATERMELON", "GRAPES", "ORANGE", "CHERRY"];
  const { randomUUID } = self.crypto || self.cryptoKit || self.msCrypto;
  const { randomUUID } = self.crypto || self.cryptoKit || self.msCrypto;
  const VARIANCE_SYMBOLS = ["SEVEN", "BELL", "WATERMELON", "GRAPES", "CHERRY", "WILD", "SCATTER"];
  const LOUNGE_VAULT_SYMBOLS = ["VAULT", "CROWN", "777", "COCKTAIL", "DICE", "A", "K", "Q", "J", "10", "WILD", "SCATTER"];
  const TENOCHTITLAN_SYMBOLS = ["wild", "scatter", "montezuma", "quetzal", "jaguar", "eagle", "tlaloc", "pyramid", "jade", "obsidian", "goblet", "tonatiuh"];
  const LOUNGE_VAULT_SPRITES = {
    // Lounge Vault has no per-symbol sprite sheet: every symbol is rendered
    // from dedicated inline SVG (see symbolSvgMarkup / createSymbolSvg). The
    // sprite entries are intentionally null so no symbol ID maps to the
    // composite cabinet/backdrop WebP anymore.
    VAULT: null,
    CROWN: null,
    "777": null,
    COCKTAIL: null,
    DICE: null,
    A: null,
    K: null,
    Q: null,
    J: null,
    10: null,
    WILD: null,
    SCATTER: null,
  };
  const LOUNGE_VAULT_HOST_ART = {
    // VIP host is rendered as inline SVG (lvHostSvg); no composite backdrop.
    idle: null,
    win: null,
    bigwin: null,
  };
  const WHEEL_MULTIPLIERS = [1, 2, 3, 5, 8, 10];
  const WHEEL_COLORS = ["#0a162d", "#0e2a54", "#1d4ed8", "#102850", "#0284c7", "#071631"];
  const LINE_COLORS = ["#22d3ee", "#38bdf8", "#7dd3fc", "#60a5fa", "#93c5fd", "#bae6fd", "#0ea5e9", "#818cf8", "#e6f4ff", "#0284c7"];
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
    "cyber-slots": "cyber",
    abyssal: "pirate",
    "pirate-slots": "pirate",
    crimson: "western",
    "western-slots": "western",
    "cosmic-slots": "cosmic",
    "roaring-forties": "roaring",
    roaringforties: "roaring",
    "aztec-temple": "aztec",
    aztectemple: "aztec",
    "cyber-vault": "cybervault",
    cyberneonvault: "cybervault",
    slots: "lucky",
    "fortune-slots": "lucky",
    "mechanical-slots": "lucky",
    "slots-3d": "lucky",
    "lucky-slots": "lucky",
    "jungle-slots": "jungle",
    "norse-slots": "norse",
    "neon-royale": "neon",
    "lounge-vault-777": "loungevault",
    "lounge-vault": "loungevault",
    "royal-cocktail": "loungevault",
    "midnight-wilds": "loungevault",
    "tenochtitlan-sun-stone": "tenochtitlan",
    "tenochtitlan-slots": "tenochtitlan",
    sunstone: "tenochtitlan",
    "sun-stone": "tenochtitlan",
  };

  const MACHINES = {
    roaring: {
      gameId: "roaring-forties",
      title: "Roaring Forties",
      marqueeTitle: "ROARING FORTIES",
      bonusPill: "BONUS: STACKED WILD",
      isVariance: true,
      rows: 4,
      paylineCount: 40,
      kicker: "CLASSIC · 40 LINES · STACKED WILD",
      subtitle: "5×4 classic variance cabinet with 40 active paylines, Stacked Wilds on reels 2–4, and 500× Golden Scatters.",
      image: "/src/assets/images/slot_cabinet_roaring_1796834631091.jpg",
      bonusDesc: "Stacked Wild covers entire reels 2, 3 & 4 for multi-line combinations.",
      bonusTag: "40 Lines",
      wheelLabel: "Variance Jackpots Active",
      symLabels: {
        SEVEN: "1000x",
        BELL: "300x",
        WATERMELON: "200x",
        GRAPES: "200x",
        CHERRY: "100x",
        WILD: "WILD",
        SCATTER: "SCATTER",
      },
      featureCards: [
        { icon: "7", title: "IMPERIAL SEVEN", lines: ["5x = 1000×", "4x = 200×"] },
        { icon: "🔥", title: "STACKED WILD", lines: ["Covers reels", "2, 3 & 4"] },
        { icon: "⭐", title: "GOLDEN SCATTER", lines: ["4x = 20× Total", "5x = 500× Total"] },
      ],
      previewGrid: [
        ["SEVEN", "BELL", "WATERMELON", "GRAPES"],
        ["BELL", "WATERMELON", "GRAPES", "CHERRY"],
        ["WATERMELON", "GRAPES", "CHERRY", "SEVEN"],
        ["GRAPES", "CHERRY", "SEVEN", "BELL"],
        ["CHERRY", "SEVEN", "BELL", "WATERMELON"],
      ],
      paytable: [
        ["5× Imperial Seven", "1000× Line Bet"],
        ["4× Imperial Seven", "200× Line Bet"],
        ["5× Golden Bell", "300× Line Bet"],
        ["5× Watermelon / Grapes", "200× Line Bet"],
        ["Stacked Wild", "Expands Reels 2, 3 & 4"],
        ["4× / 5× Golden Scatter", "20× / 500× Total Bet"],
      ],
    },
    aztec: {
      gameId: "aztec-temple",
      title: "Aztec Sun Temple",
      marqueeTitle: "AZTEC SUN TEMPLE",
      bonusPill: "SOLAR BONUS: UP TO ×10",
      isVariance: true,
      rows: 4,
      paylineCount: 25,
      kicker: "ADVENTURE · 25 LINES · SOLAR BONUS",
      subtitle: "5×4 adventure variance cabinet with Solar Bonus multipliers up to ×10 and Stacked Center Wilds.",
      image: "/src/assets/images/slot_cabinet_aztec_1796834631869.jpg",
      bonusDesc: "Solar Bonus strikes winning spins with random multipliers up to ×10.",
      bonusTag: "Up to ×10",
      wheelLabel: "Solar Wheel 1/14 (+Odds)",
      symLabels: {
        SEVEN: "800x",
        BELL: "250x",
        WATERMELON: "180x",
        GRAPES: "180x",
        CHERRY: "90x",
        WILD: "WILD",
        SCATTER: "SCATTER",
      },
      featureCards: [
        { icon: "☀", title: "SUN IDOL", lines: ["5x = 800×", "4x = 160×"] },
        { icon: "🔥", title: "SOLAR WILD", lines: ["Expands center", "reel 3"] },
        { icon: "⭐", title: "SOLAR BONUS", lines: ["Multipliers up to", "10× + Free Spins"] },
      ],
      previewGrid: [
        ["SEVEN", "BELL", "WATERMELON", "GRAPES"],
        ["BELL", "SEVEN", "CHERRY", "WATERMELON"],
        ["WATERMELON", "WILD", "SEVEN", "BELL"],
        ["GRAPES", "CHERRY", "BELL", "SEVEN"],
        ["CHERRY", "WATERMELON", "GRAPES", "SEVEN"],
      ],
      paytable: [
        ["5× Sun Idol", "800× Line Bet"],
        ["5× Temple Bell", "250× Line Bet"],
        ["Solar Bonus Surge", "Up to ×10 Line Win"],
        ["Stacked Sun Wild", "Covers Reel 3"],
        ["4× / 5× Scatter", "20× / 500× Total Bet"],
      ],
    },
    cybervault: {
      gameId: "cyber-vault",
      title: "Cyber Neon Vault",
      marqueeTitle: "CYBER NEON VAULT",
      bonusPill: "VAULT HACK: UP TO ×12",
      isVariance: true,
      rows: 4,
      paylineCount: 30,
      kicker: "NEON · 30 LINES · VAULT HACK",
      subtitle: "5×4 neon high-variance vault with Vault Hack multipliers up to ×12 and Stacked Wilds on reels 2–4.",
      image: "/src/assets/images/slot_cabinet_cybervault_1796834632084.jpg",
      bonusDesc: "Vault Hack overrides winning spins with multipliers up to ×12.",
      bonusTag: "Up to ×12",
      wheelLabel: "Hack Wheel 1/12 (+Odds)",
      symLabels: {
        SEVEN: "900x",
        BELL: "280x",
        WATERMELON: "190x",
        GRAPES: "190x",
        CHERRY: "95x",
        WILD: "WILD",
        SCATTER: "SCATTER",
      },
      featureCards: [
        { icon: "⚡", title: "NEON CORE", lines: ["5x = 900×", "4x = 180×"] },
        { icon: "🔥", title: "HACK WILD", lines: ["Covers reels", "2, 3 & 4"] },
        { icon: "⭐", title: "VAULT HACK", lines: ["Up to ×12 Win", "5x = 500× Total"] },
      ],
      previewGrid: [
        ["SEVEN", "CHERRY", "WATERMELON", "BELL"],
        ["BELL", "WATERMELON", "SEVEN", "GRAPES"],
        ["WATERMELON", "GRAPES", "BELL", "SEVEN"],
        ["GRAPES", "SEVEN", "CHERRY", "BELL"],
        ["CHERRY", "BELL", "GRAPES", "WATERMELON"],
      ],
      paytable: [
        ["5× Neon Core", "900× Line Bet"],
        ["5× Vault Key", "280× Line Bet"],
        ["Vault Hack Boost", "Up to ×12 Line Win"],
        ["Stacked Hack Wild", "Expands Reels 2, 3 & 4"],
        ["4× / 5× Scatter", "20× / 500× Total Bet"],
      ],
    },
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
      kicker: "OVERCLOCK 1/10 WHEEL · CYBER MATRIX",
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
    lucky: {
      gameId: "slots",
      title: "Lucky Slots",
      isLuckyOriginal: true,
      rows: 3,
      paylineCount: 10,
      kicker: "CLASSIC ORIGINAL · 5×3 · 10 PAYLINES",
      subtitle: "The Lucky Lounge 5×3 original—tap columns to stop early, match 3×3 crossword lines, and spin the 1-in-20 Fortune Wheel!",
      image: "/src/assets/images/slot_cabinet_lucky_1796861336324.jpg",
      bonusDesc: "3×3 Crossword Board awards +1× line bet per completed row or column.",
      bonusTag: "+1× / Line",
      wheelLabel: "Fortune Wheel 1/20 (+Odds)",
      paytable: [
        ["5× Matching Symbol", "3× Line Bet"],
        ["4× Matching Symbol", "2× Line Bet"],
        ["3× Matching Symbol", "1× Line Bet"],
        ["3×3 Crossword Row/Col", "+1× Line Bet"],
      ],
    },
    jungle: {
      gameId: "jungle-slots",
      title: "Jungle Temple Riches",
      marqueeTitle: "JUNGLE TEMPLE RICHES",
      bonusPill: "VINE WILDS ×2 · SCATTER PAYS ANYWHERE",
      rows: 3,
      paylineCount: 10,
      kicker: "JUNGLE · 5×3 · 10 PAYLINES · VINE WILDS 2×",
      subtitle: "5×3 jungle adventure cabinet with Vine Wilds doubling line wins and 3+ Monkey Scatters awarding bonus payouts & Free Spins.",
      image: "/src/assets/images/slot_cabinet_jungle_1797013646763.jpg",
      bonusDesc: "3×3 Temple Board awards +1× line bet per row/col; 3+ Scatters award +2 Free Spins.",
      bonusTag: "Vine Wilds 2×",
      wheelLabel: "Temple Wheel 1/16 (+Odds)",
      paytable: [
        ["5× Golden Jaguar (w/ Wild)", "24× Line Bet"],
        ["Vine Wild Substitution", "2× Line Payout"],
        ["3 / 4 / 5 Scatters", "3× / 10× / 25× + 2 Free Spins"],
        ["3×3 Temple Row/Col", "+1× Line Bet"],
        ["Mystery Jackpots", "15× / 40× / 100×"],
      ],
    },
    norse: {
      gameId: "norse-slots",
      title: "Asgard Thunder Reels",
      marqueeTitle: "ASGARD THUNDER REELS",
      bonusPill: "HAMMER WILD STACK · RUNE WHEEL 1/14",
      rows: 3,
      paylineCount: 15,
      kicker: "NORSE · 5×3 · 15 PAYLINES · HAMMER WILD",
      subtitle: "5×3 Norse cabinet across 15 paylines with center-reel Hammer Wild stacks, 1-in-14 Rune Wheel, and Free Spins.",
      image: "/src/assets/images/slot_cabinet_norse_1797013648097.jpg",
      bonusDesc: "Hammer Wild expands across the center reel; 3+ Scatters award bonus payouts & Free Spins.",
      bonusTag: "Hammer Stack",
      wheelLabel: "Rune Wheel 1/14 (+Odds)",
      paytable: [
        ["5× Mjölnir Crest", "12× Line Bet"],
        ["Hammer Wild Stack", "Expands Center Reel"],
        ["3 / 4 / 5 Scatters", "3× / 10× / 25× + 2 Free Spins"],
        ["Rune Wheel", "1 in 14 (1×–10×)"],
        ["Mystery Jackpots", "15× / 40× / 100×"],
      ],
    },
    neon: {
      gameId: "neon-royale",
      title: "Neon Royale Jackpot",
      marqueeTitle: "NEON ROYALE JACKPOT",
      bonusPill: "STACKED WILD · JACKPOT SCATTER 500×",
      isVariance: true,
      rows: 4,
      paylineCount: 40,
      kicker: "NEON · 5×4 · 40 PAYLINES · STACKED WILDS",
      subtitle: "5×4 neon high-variance jackpot cabinet with Stacked Wilds on reels 2–4 and Jackpot Scatter up to 500×.",
      image: "/src/assets/images/slot_machine_neon_1797013645520.jpg",
      bonusDesc: "Stacked Wilds cover reels 2–4. Jackpot Scatter pays up to 500× total bet and triggers Free Bonus Spins.",
      bonusTag: "Stacked Wilds",
      wheelLabel: "Neon Wheel 1/11 (+Odds)",
      symLabels: {
        SEVEN: "950x",
        BELL: "300x",
        WATERMELON: "200x",
        GRAPES: "200x",
        CHERRY: "100x",
        WILD: "WILD",
        SCATTER: "SCATTER",
      },
      featureCards: [
        { icon: "💎", title: "NEON CORE", lines: ["5x = 950×", "4x = 190×"] },
        { icon: "🔥", title: "STACKED WILD", lines: ["Covers reels", "2, 3 & 4"] },
        { icon: "⭐", title: "JACKPOT SCATTER", lines: ["500× Total Bet", "Free Spins"] },
      ],
      previewGrid: [
        ["SEVEN", "WILD", "CHERRY", "BELL"],
        ["BELL", "WILD", "SEVEN", "GRAPES"],
        ["WATERMELON", "WILD", "GRAPES", "SEVEN"],
        ["GRAPES", "SEVEN", "CHERRY", "BELL"],
        ["CHERRY", "BELL", "GRAPES", "WILD"],
      ],
      paytable: [
        ["5× Neon Core", "950× Line Bet"],
        ["5× Royale Bell", "300× Line Bet"],
        ["Stacked Wilds", "Expand Reels 2, 3 & 4"],
        ["Jackpot Scatter", "Up to 500× Total Bet"],
        ["Free Bonus Spins", "+2 Spins per Trigger"],
      ],
    },
    loungevault: {
      gameId: "lounge-vault-777",
      title: "Lounge Vault 777",
      marqueeTitle: "LOUNGE VAULT 777",
      bonusPill: "ROYAL COCKTAIL SPINS · MIDNIGHT WILDS",
      isVariance: true,
      rows: 4,
      paylineCount: 40,
      kicker: "DARK NEON LOUNGE · 40 LINES · ROYAL COCKTAIL SPINS",
      subtitle: "5×4 VIP lounge cabinet with Midnight Wilds expanding across reels 2–4, VIP Host multipliers up to 10×, and Royal Cocktail Spins.",
      image: "/assets/aistudio/Gemini_Generated_Image_itgjwkitgjwkitgj_9ac59fe8.jpeg",
      bonusDesc: "Midnight Wilds expand on reels 2–4 with VIP Host multipliers up to 10×; 3+ Royal Scatters trigger Royal Cocktail Spins.",
      bonusTag: "Midnight 10×",
      wheelLabel: "Vault Wheel 1/10 (+Odds)",
      symLabels: {
        VAULT: "1000x",
        CROWN: "650x",
        "777": "420x",
        COCKTAIL: "300x",
        DICE: "220x",
        A: "150x",
        K: "130x",
        Q: "110x",
        J: "95x",
        10: "80x",
        WILD: "WILD",
        SCATTER: "SCATTER",
      },
      featureCards: [
        { icon: "🔐", title: "VAULT DOOR", lines: ["5x = 1000×", "4x = 220×"] },
        { icon: "🍸", title: "MIDNIGHT WILDS", lines: ["Expands reels 2–4", "VIP Host up to 10×"] },
        { icon: "🎲", title: "ROYAL COCKTAIL SPINS", lines: ["3+ Scatters = Free", "5x = 500× Total"] },
      ],
      previewGrid: [
        ["CROWN", "777", "A", "WILD"],
        ["VAULT", "COCKTAIL", "K", "CROWN"],
        ["WILD", "VAULT", "777", "COCKTAIL"],
        ["VAULT", "DICE", "Q", "WILD"],
        ["COCKTAIL", "J", "10", "VAULT"],
      ],
      paytable: [
        ["5× Vault Door", "1000× Line Bet"],
        ["5× Golden Crown", "650× Line Bet"],
        ["5× Lucky 777 / Cocktail", "420× / 300× Line Bet"],
        ["Midnight Wilds (Reels 2–4)", "Stacked + 2×–10× Host"],
        ["3–5× Royal Scatter", "3×–500× + Cocktail Spins"],
      ],
    },
    tenochtitlan: {
      gameId: "tenochtitlan-sun-stone",
      title: "Tenochtitlan: Sun Stone",
      marqueeTitle: "TENOCHTITLAN: SUN STONE",
      bonusPill: "FROZEN WILDS · 3× SOLAR SPINS",
      rows: 3,
      paylineCount: 20,
      supportsFrozenWilds: true,
      kicker: "AZTEC · 5×3 · 20 LINES · FROZEN WILDS",
      subtitle: "5×3 Aztec Sun Stone cabinet with 1-spin sticky Quetzalcoatl Frozen Wilds and 3+ Sun Stone Scatters awarding 8 Solar Free Spins at 3× wins.",
      image: "/src/assets/images/slot_cabinet_tenochtitlan.svg",
      bonusDesc: "Quetzalcoatl Wilds freeze in place for 1 spin; 3+ Sun Stone Scatters trigger 8 Solar Free Spins with 3× payouts.",
      bonusTag: "20 Lines · 3× Solar",
      wheelLabel: "Solar Free Spins (3+ Scatter)",
      previewGrid: [
        ["montezuma", "quetzal", "jaguar"],
        ["wild", "eagle", "tlaloc"],
        ["scatter", "pyramid", "jade"],
        ["obsidian", "goblet", "tonatiuh"],
        ["quetzal", "scatter", "montezuma"],
      ],
      paytable: [
        ["5× Quetzalcoatl Wild", "350× Line Bet"],
        ["5× Montezuma / Quetzal", "220× / 180× Line Bet"],
        ["3–5× Sun Stone Scatter", "15×–200× + 8 Solar Spins (3×)"],
        ["Frozen Wild Lock", "Natural Wilds stick for 1 spin"],
        ["Hot Streak & Jackpots", "Up to 3× · 15–100× Mystery"],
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

  const modeTextEl = document.getElementById("club-mode-text");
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
  const guestRefillBtn = document.getElementById("club-guest-refill");
  const spinBtn = document.getElementById("club-spin-btn");
  const slamBtn = document.getElementById("club-slam-btn");
  const autoBtn = document.getElementById("club-auto-btn");

  const bonusCardEl = document.getElementById("club-bonus-card");
  const bonusTitleEl = document.getElementById("club-bonus-title");
  const clubCheckWrapEl = document.querySelector(".club-check-wrap");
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

  const gameSplash = document.getElementById("game-splash");
  const splashTitle = document.getElementById("splash-title");
  const splashTagline = document.getElementById("splash-tagline");
  const splashCue = document.getElementById("splash-cue");
  const exitToLobbyBtn = document.getElementById("exit-to-lobby-btn");

  let slotSplashShown = false;
  let slotSplashHidden = false;

  const varianceMarqueeEl = document.getElementById("variance-marquee");
  const varianceMarqueeTitleEl = document.getElementById("variance-marquee-title");
  const varianceBonusPillEl = document.getElementById("variance-bonus-pill");
  const varianceFeatureCardsEl = document.getElementById("variance-feature-cards");
  const varianceHudEl = document.getElementById("variance-hud");
  const varianceCreditValEl = document.getElementById("variance-credit-val");
  const varianceLuckMsgEl = document.getElementById("variance-luck-msg");
  const varianceLinesLabelEl = document.getElementById("variance-lines-label");
  const varianceTotalBetEl = document.getElementById("variance-total-bet");
  const varianceLineBetEl = document.getElementById("variance-line-bet");
  const varianceBetMinusBtn = document.getElementById("variance-bet-minus");
  const varianceBetPlusBtn = document.getElementById("variance-bet-plus");
  const varianceGuestRefillBtn = document.getElementById("variance-guest-refill");
  const varianceFreeSpinBtn = document.getElementById("variance-free-spin-btn");
  const varianceFreeCountEl = document.getElementById("variance-free-count");
  const varianceSpinBtn = document.getElementById("variance-spin-btn");
  const varianceAutoBtn = document.getElementById("variance-auto-btn");
  const varianceMuteBtn = document.getElementById("variance-mute-btn");
  const varianceMaxBetBtn = document.getElementById("variance-maxbet-btn");
  const varianceTurboBtn = document.getElementById("variance-turbo-btn");
  const varianceInfoBtn = document.getElementById("variance-info-btn");
  const lvVipStripEl = document.getElementById("lounge-vault-vip-strip");
  const lvHostImgEl = document.getElementById("lv-host-img");
  const lvCrestLogoEl = document.getElementById("lv-crest-logo");
  const lvHostStatusEl = document.getElementById("lv-host-status");
  const lvHostSubEl = document.getElementById("lv-host-sub");
  const lvMultBadgeEl = document.getElementById("lv-mult-badge");
  const lvSuiteBadgeEl = document.getElementById("lv-suite-badge");
  const lvBonusMeterValEl = document.getElementById("lv-bonus-meter-val");
  const lvBonusMeterFillEl = document.getElementById("lv-bonus-meter-fill");
  const lvJackpotStripEl = document.getElementById("lv-jackpot-strip");
  const lvJpMiniEl = document.getElementById("lv-jp-mini");
  const lvJpMinorEl = document.getElementById("lv-jp-minor");
  const lvJpMajorEl = document.getElementById("lv-jp-major");
  const lvJpGrandEl = document.getElementById("lv-jp-grand");
  const lvTopPillEl = document.getElementById("lv-top-pill");
  const lvBottomPillEl = document.getElementById("lv-bottom-pill");
  const lvSidePanelEl = document.getElementById("lv-side-panel");
  const lvStatLastWinEl = document.getElementById("lv-stat-lastwin");
  const lvStatNetEl = document.getElementById("lv-stat-net");
  const lvStatSpinsEl = document.getElementById("lv-stat-spins");
  const lvStatBetEl = document.getElementById("lv-stat-bet");
  const lvRulesBtn = document.getElementById("lv-rules-btn");
  const lvWinBannerEl = document.getElementById("lounge-vault-win-banner");
  const lvWinCrestEl = document.getElementById("lv-win-crest");
  const lvWinTitleEl = document.getElementById("lv-win-title");
  const lvWinDetailEl = document.getElementById("lv-win-detail");

  const fullscreenBtns = [
    document.getElementById("club-fullscreen-btn"),
    document.getElementById("cabinet-fullscreen-btn"),
    document.getElementById("variance-fullscreen-btn"),
  ].filter(Boolean);
  const fsExitBtn = document.getElementById("club-fs-exit-btn");
  const fsMachineNameEl = document.getElementById("fs-machine-name");
  const fsCurrencyLabelEl = document.getElementById("fs-currency-label");
  const fsBalanceValueEl = document.getElementById("fs-balance-value");
  const drawerJpMiniEl = document.getElementById("drawer-jp-mini");
  const drawerJpMajorEl = document.getElementById("drawer-jp-major");
  const drawerJpGrandEl = document.getElementById("drawer-jp-grand");
  const panelBackdropEl = document.getElementById("club-panel-backdrop");
  const machinesDropdownEl = document.getElementById("club-machines-dropdown");
  const panelToggleBtns = [...document.querySelectorAll("[data-panel-toggle]")];
  const panelCloseBtns = [...document.querySelectorAll("[data-panel-close]")];
  const ddMachineBtns = [...document.querySelectorAll("[data-dd-realm]")];
  const fsTurboSyncBtn = document.getElementById("fs-turbo-sync");
  const fsWheelSyncBtn = document.getElementById("fs-wheel-sync");

  const galleryViewEl = document.getElementById("slots-gallery-view");
  const galleryFilterTabs = [...document.querySelectorAll("[data-slots-filter]")];
  const gallerySearchEl = document.getElementById("slots-gallery-search");
  const galleryStatusEl = document.getElementById("slots-gallery-status");
  const galleryEmptyEl = document.getElementById("slots-gallery-empty");
  const galleryCards = [...document.querySelectorAll("[data-gallery-machine]")];
  const backToLobbyBtn = document.getElementById("back-to-slots-lobby-btn");
  const fsLobbyBtn = document.getElementById("fs-lobby-btn");
  const returnLobbyBtns = [...document.querySelectorAll("[data-return-lobby]")];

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
  let slotsView = "gallery";
  let activeGalleryFilter = "all";
  let balance = null;
  let balanceLoaded = false;
  let sessionNetCredits = 0;
  let lineBet = 1;
  let streak = 0;
  let freeSpins = 0;
  let sessionSpinCount = 0;
  let sessionLastWinCredits = 0;
  let spinning = false;
  let pendingSpinData = null;

  function buildCabinetFallbackSvg(label = "Lucky Lounge") {
    const safe = String(label || "Lucky Lounge").replace(/[<>&"']/g, "").slice(0, 32);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0e1f3d"/><stop offset="100%" stop-color="#050b18"/></linearGradient></defs><rect width="320" height="220" rx="16" fill="url(#g)"/><rect x="14" y="14" width="292" height="192" rx="12" fill="none" stroke="#22d3ee" stroke-opacity="0.55" stroke-width="2"/><rect x="44" y="42" width="232" height="96" rx="10" fill="#071631" stroke="#3b82f6" stroke-width="1.5"/><text x="160" y="96" fill="#22d3ee" font-family="system-ui,sans-serif" font-size="24" font-weight="800" text-anchor="middle">7 · 7 · 7</text><text x="160" y="172" fill="#e6f4ff" font-family="system-ui,sans-serif" font-size="14" font-weight="700" text-anchor="middle">${safe}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function attachCabinetArtFallback(img, label) {
    if (!img || img.dataset.fallbackWired === "true") return;
    img.dataset.fallbackWired = "true";
    img.addEventListener("error", () => {
      if (img.dataset.fallbackApplied === "true") return;
      img.dataset.fallbackApplied = "true";
      img.src = buildCabinetFallbackSvg(label || img.alt || "Lucky Lounge Slot");
    });
  }

  document.querySelectorAll(".club-machine-card img, .slots-gallery-card img").forEach((img) => {
    attachCabinetArtFallback(img, img.alt);
  });

  let turboMode = false;
  let autoRemaining = 0;
  let autoNextTimer = null;
  let pendingAutoAfterWheel = false;
  let inFlightStateLoad = null;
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
  let frozenWilds = Array.from({ length: 5 }, () => [false, false, false]);

  const particleCanvasEl = document.getElementById("slots-particle-canvas");
  const particleFx = particleCanvasEl && window.SlotsParticleEngine
    ? new window.SlotsParticleEngine(particleCanvasEl, activeRealm)
    : null;
  particleFx?.start();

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

  function getUserScope() {
    return shell?.getUserScope?.() || "guest";
  }

  function artifactStorageKey() {
    return `${ARTIFACT_STORAGE_KEY}::${getUserScope()}`;
  }

  function realmStorageKey() {
    return `lucky_arcade_realm::${getUserScope()}`;
  }

  function machineSymbolPool(realm = activeRealm, machine = activeMachine()) {
    if (realm === "loungevault") return LOUNGE_VAULT_SYMBOLS;
    if (realm === "tenochtitlan") return TENOCHTITLAN_SYMBOLS;
    if (machine?.isVariance) return VARIANCE_SYMBOLS;
    if (realm === "jungle" || realm === "norse") {
      return ["SEVEN", "WATERMELON", "GRAPES", "ORANGE", "CHERRY", "WILD", "SCATTER"];
    }
    return SYMBOLS;
  }

  function clearAutoTimer() {
    if (autoNextTimer) {
      clearTimeout(autoNextTimer);
      autoNextTimer = null;
    }
    pendingAutoAfterWheel = false;
  }

  function resetAutoSpinState() {
    clearAutoTimer();
    autoRemaining = 0;
    autoBtn.textContent = "Auto ×5";
    autoBtn.setAttribute("aria-pressed", "false");
    if (varianceAutoBtn) {
      varianceAutoBtn.textContent = "AUTO";
      varianceAutoBtn.setAttribute("aria-pressed", "false");
    }
  }

  let winCountRafId = null;

  function cancelWinCounter() {
    if (winCountRafId !== null) {
      window.cancelAnimationFrame(winCountRafId);
      winCountRafId = null;
    }
  }

  function clearScheduledTimers() {
    clearAutoTimer();
    cancelWinCounter();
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

  function activeServerGameId(machine = activeMachine()) {
    if (machine?.isLuckyOriginal) {
      return fortuneCheck?.checked ? "fortune-slots" : "slots";
    }
    return machine?.gameId || "cosmic-slots";
  }

  function isMachineDisabled(machine) {
    if (!machine) return false;
    if (machine.isLuckyOriginal) {
      return disabledGames.has(fortuneCheck?.checked ? "fortune-slots" : "slots")
        || (disabledGames.has("slots") && disabledGames.has("fortune-slots"));
    }
    return disabledGames.has(machine.gameId);
  }

  function isActiveMachinePaused() {
    return maintenanceState.enabled || isMachineDisabled(MACHINES[activeRealm]);
  }

  function renderGalleryCards() {
    const query = (gallerySearchEl?.value || "").trim().toLocaleLowerCase();
    let visibleCount = 0;

    for (const card of galleryCards) {
      const key = card.dataset.galleryMachine;
      const category = card.dataset.machineCategory || "";
      const machine = MACHINES[key];
      const matchesFilter = activeGalleryFilter === "all" || category === activeGalleryFilter;
      const matchesSearch = !query || card.textContent.toLocaleLowerCase().includes(query);
      const visible = matchesFilter && matchesSearch;
      card.hidden = !visible;
      if (visible) visibleCount += 1;

      const paused = maintenanceState.enabled || (machine && (
        machine.isLuckyOriginal
          ? disabledGames.has("slots") && disabledGames.has("fortune-slots")
          : disabledGames.has(machine.gameId)
      ));
      card.classList.toggle("is-paused", Boolean(paused));
      let tag = card.querySelector(".machine-paused-tag");
      if (paused && !tag) {
        tag = document.createElement("span");
        tag.className = "machine-paused-tag";
        tag.textContent = "Paused";
        card.appendChild(tag);
      } else if (!paused && tag) {
        tag.remove();
      }
      const cta = card.querySelector(".slots-card-cta");
      if (cta) {
        cta.textContent = paused ? "Paused" : "Play Cabinet →";
      }
    }

    if (galleryEmptyEl) {
      galleryEmptyEl.hidden = visibleCount > 0;
    }
    if (galleryStatusEl) {
      const scope = activeGalleryFilter === "all" && !query ? "open" : "matching";
      galleryStatusEl.textContent = `${visibleCount} slot ${visibleCount === 1 ? "cabinet" : "cabinets"} ${scope} · Mystery Jackpots & USD / MXN (Pesos) payouts active`;
    }
  }

  function setGalleryFilter(filter) {
    activeGalleryFilter = filter || "all";
    for (const tab of galleryFilterTabs) {
      const active = tab.dataset.slotsFilter === activeGalleryFilter;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    }
    renderGalleryCards();
  }

  function syncAvailabilityUi() {
    const machine = MACHINES[activeRealm];
    const pausedByMaintenance = maintenanceState.enabled;
    const pausedByKillSwitch = isMachineDisabled(machine);

    for (const btn of realmButtons) {
      const key = btn.dataset.realmBtn;
      const item = MACHINES[key];
      const paused = pausedByMaintenance || isMachineDisabled(item);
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
    renderGalleryCards();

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
      const blocked = spinning || isActiveMachinePaused();
      spinBtn.disabled = blocked;
      freeSpinBtn.disabled = blocked;
      autoBtn.disabled = blocked;
      if (varianceSpinBtn) varianceSpinBtn.disabled = blocked;
      if (varianceFreeSpinBtn) varianceFreeSpinBtn.disabled = blocked;
      if (varianceAutoBtn) varianceAutoBtn.disabled = blocked;
      for (const btn of wagerButtons) btn.disabled = blocked;
      for (const btn of realmButtons) btn.disabled = blocked;
    } else {
      // When spinning, keep wagers disabled; re-enable only when settlement completes
      for (const btn of wagerButtons) btn.disabled = true;
      for (const btn of realmButtons) btn.disabled = true;
    }
    const isGuest = !shell?.isAuthenticated?.();
    const showGuestRefill = Boolean(isGuest && balanceLoaded && typeof balance === "number" && balance < 100);
    if (guestRefillBtn) {
      guestRefillBtn.hidden = !showGuestRefill;
    }
    if (varianceGuestRefillBtn) {
      varianceGuestRefillBtn.hidden = !showGuestRefill;
    }
  }

  function loadArtifacts() {
    try {
      const raw = localStorage.getItem(artifactStorageKey());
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
        localStorage.setItem(artifactStorageKey(), JSON.stringify([...unlocked]));
      } catch {
        // Ignore quota errors.
      }
    }
    renderArtifacts(unlocked);
  }

  function symbolSvgMarkup(realm, symbol) {
    if (realm === "roaring") {
      if (symbol === "SEVEN") {
        return `<rect x="8" y="8" width="48" height="48" rx="10" fill="#1e1b4b" stroke="#fbbf24" stroke-width="2.2"/><text x="32" y="48" text-anchor="middle" font-family="Georgia, serif" font-size="44" font-weight="900" fill="#ef4444" stroke="#fde68a" stroke-width="1.4">7</text>`;
      }
      if (symbol === "BELL") {
        return `<path d="M32 10 C22 10 17 18 17 30 L13 42 H51 L47 30 C47 18 42 10 32 10 Z" fill="#facc15" stroke="#b45309" stroke-width="2.4"/><circle cx="32" cy="46" r="5" fill="#92400e"/><path d="M27 12 A5 5 0 0 1 37 12" fill="none" stroke="#fef08a" stroke-width="2"/>`;
      }
      if (symbol === "WATERMELON") {
        return `<path d="M10 34 A22 22 0 0 0 54 34 Z" fill="#16a34a" stroke="#14532d" stroke-width="2"/><path d="M13 34 A19 19 0 0 0 51 34 Z" fill="#f43f5e"/><circle cx="25" cy="39" r="1.7" fill="#1e293b"/><circle cx="32" cy="43" r="1.7" fill="#1e293b"/><circle cx="39" cy="39" r="1.7" fill="#1e293b"/>`;
      }
      if (symbol === "GRAPES") {
        return `<path d="M32 10 V17 M32 14 L40 11" stroke="#15803d" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="24" r="6" fill="#7e22ce"/><circle cx="39" cy="24" r="6" fill="#9333ea"/><circle cx="20" cy="34" r="6" fill="#6b21a8"/><circle cx="32" cy="34" r="6" fill="#7e22ce"/><circle cx="44" cy="34" r="6" fill="#9333ea"/><circle cx="26" cy="44" r="6" fill="#6b21a8"/><circle cx="38" cy="44" r="6" fill="#7e22ce"/><circle cx="32" cy="52" r="5.5" fill="#581c87"/>`;
      }
      if (symbol === "CHERRY") {
        return `<path d="M23 36 Q28 18 39 13 Q39 22 43 36" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="42" r="9.5" fill="#e11d48"/><circle cx="42" cy="42" r="9.5" fill="#f43f5e"/><circle cx="19" cy="39" r="2.5" fill="#ffe4e6"/><circle cx="39" cy="39" r="2.5" fill="#ffe4e6"/>`;
      }
      if (symbol === "WILD") {
        return `<path d="M32 8 C38 18 48 24 44 40 C42 49 36 54 32 54 C24 54 18 46 20 34 C22 25 27 20 32 8 Z" fill="#f59e0b" stroke="#b45309" stroke-width="2.2"/><path d="M32 22 C36 28 40 34 38 43 C36 48 33 50 32 50 C28 50 25 45 27 37 C28 31 30 27 32 22 Z" fill="#fef08a"/>`;
      }
      return `<polygon points="32,8 38,24 55,24 41,34 46,51 32,41 18,51 23,34 9,24 26,24" fill="#eab308" stroke="#a16207" stroke-width="2.2"/>`;
    }
    if (realm === "aztec") {
      if (symbol === "SEVEN") {
        return `<circle cx="32" cy="32" r="22" fill="#78350f" stroke="#f59e0b" stroke-width="2.5"/><circle cx="32" cy="32" r="14" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><circle cx="27" cy="29" r="2.3" fill="#451a03"/><circle cx="37" cy="29" r="2.3" fill="#451a03"/><path d="M26 37 H38" stroke="#451a03" stroke-width="2.5" stroke-linecap="round"/>`;
      }
      if (symbol === "BELL") {
        return `<circle cx="32" cy="34" r="18" fill="#d97706" stroke="#fde68a" stroke-width="2.5"/><circle cx="32" cy="34" r="8" fill="#78350f" stroke="#fbbf24" stroke-width="2"/><path d="M20 14 H44" stroke="#10b981" stroke-width="3.5" stroke-linecap="round"/>`;
      }
      if (symbol === "WATERMELON") {
        return `<polygon points="32,12 52,48 12,48" fill="#059669" stroke="#6ee7b7" stroke-width="2.2"/><polygon points="32,20 44,44 20,44" fill="#10b981"/><circle cx="32" cy="35" r="4" fill="#fde68a"/>`;
      }
      if (symbol === "GRAPES") {
        return `<polygon points="32,10 50,24 44,48 20,48 14,24" fill="#14532d" stroke="#4ade80" stroke-width="2.4"/><circle cx="32" cy="31" r="8" fill="#fbbf24"/>`;
      }
      if (symbol === "CHERRY") {
        return `<ellipse cx="24" cy="38" rx="9" ry="12" fill="#991b1b" stroke="#f87171" stroke-width="2"/><ellipse cx="40" cy="36" rx="9" ry="12" fill="#b91c1c" stroke="#fca5a5" stroke-width="2"/><path d="M24 26 L32 14 L40 24" fill="none" stroke="#16a34a" stroke-width="2.5"/>`;
      }
      if (symbol === "WILD") {
        return `<polygon points="32,6 39,20 54,18 44,32 54,46 39,44 32,58 25,44 10,46 20,32 10,18 25,20" fill="#f59e0b" stroke="#fef08a" stroke-width="1.8"/><circle cx="32" cy="32" r="9" fill="#065f46" stroke="#fde047" stroke-width="2"/>`;
      }
      return `<polygon points="32,12 54,50 10,50" fill="#b45309" stroke="#fde047" stroke-width="2.4"/><rect x="25" y="34" width="14" height="16" fill="#451a03" stroke="#fbbf24" stroke-width="1.6"/>`;
    }
    if (realm === "cybervault") {
      if (symbol === "SEVEN") {
        return `<rect x="8" y="8" width="48" height="48" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="2.4"/><path d="M18 19 H46 L27 47 H19 L34 26 H18 Z" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.2"/>`;
      }
      if (symbol === "BELL") {
        return `<rect x="14" y="18" width="36" height="28" rx="6" fill="#1e1b4b" stroke="#818cf8" stroke-width="2.5"/><circle cx="32" cy="32" r="7" fill="none" stroke="#38bdf8" stroke-width="2.5"/><circle cx="32" cy="32" r="2.5" fill="#f0abfc"/>`;
      }
      if (symbol === "WATERMELON") {
        return `<path d="M12 34 A20 20 0 0 0 52 34 Z" fill="#0e7490" stroke="#22d3ee" stroke-width="2.2"/><path d="M16 34 A16 16 0 0 0 48 34 Z" fill="#10b981"/>`;
      }
      if (symbol === "GRAPES") {
        return `<polygon points="32,12 48,22 48,42 32,52 16,42 16,22" fill="#312e81" stroke="#a855f7" stroke-width="2.4"/><polygon points="32,20 40,26 40,38 32,44 24,38 24,26" fill="#38bdf8"/>`;
      }
      if (symbol === "CHERRY") {
        return `<path d="M22 34 L32 14 L42 34" fill="none" stroke="#38bdf8" stroke-width="2.6"/><circle cx="22" cy="40" r="8.5" fill="#db2777" stroke="#f472b6" stroke-width="2"/><circle cx="42" cy="40" r="8.5" fill="#9333ea" stroke="#c084fc" stroke-width="2"/>`;
      }
      if (symbol === "WILD") {
        return `<polygon points="32,8 52,18 48,42 32,56 16,42 12,18" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.5"/><path d="M22 28 L27 40 L32 30 L37 40 L42 28" fill="none" stroke="#f0abfc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      return `<circle cx="32" cy="32" r="20" fill="#0f172a" stroke="#a855f7" stroke-width="2.4"/><polygon points="32,14 38,26 50,32 38,38 32,50 26,38 14,32 26,26" fill="#38bdf8"/>`;
    }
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
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#271307" stroke="#f59e0b" stroke-width="2.2"/><polygon points="32,12 37,25 51,25 40,33 44,47 32,39 20,47 24,33 13,25 27,25" fill="#fbbf24" stroke="#fef3c7" stroke-width="2"/><circle cx="32" cy="31" r="4.8" fill="#78350f"/>`;
      if (symbol === "WATERMELON") return `<rect x="8" y="8" width="48" height="48" rx="11" fill="#261207" stroke="#f59e0b" stroke-width="2.2"/><path d="M13 43 C15 35 21 30 27 29 L33 22 L40 16 L43 21 L49 19 L46 25 C50 28 53 33 50 42 L45 45 L46 37 L38 35 L33 44 L29 36 L21 45 L17 42 Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 47 H46 M18 50 H38" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`;
      if (symbol === "GRAPES") return `<circle cx="32" cy="32" r="22" fill="#1e120a" stroke="#d97706" stroke-width="2"/><path d="M21 17 V33 C21 44 43 44 43 33 V17" fill="none" stroke="#e2e8f0" stroke-width="5.5" stroke-linecap="round"/><circle cx="23" cy="24" r="1.4" fill="#0f172a"/><circle cx="41" cy="24" r="1.4" fill="#0f172a"/><circle cx="26" cy="36" r="1.4" fill="#0f172a"/><circle cx="38" cy="36" r="1.4" fill="#0f172a"/>`;
      if (symbol === "ORANGE") return `<rect x="19" y="19" width="26" height="30" rx="4" fill="#92400e" stroke="#fde68a" stroke-width="2"/><path d="M24 19 V14 M32 19 V13 M40 19 V14" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/><rect x="24" y="29" width="16" height="10" rx="2" fill="#fef3c7"/><circle cx="43" cy="13" r="2.2" fill="#fde047"/>`;
      return `<rect x="15" y="10" width="34" height="44" rx="5" fill="#fefce8" stroke="#f59e0b" stroke-width="2.2"/><path d="M32 22 C24 29 22 35 26 39 C29 41 31 38 32 37 C33 38 35 41 38 39 C42 35 40 29 32 22 Z" fill="#1c1917"/><path d="M32 36 L29 45 H35 Z" fill="#1c1917"/>`;
    }
    if (realm === "lucky") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#0b281d" stroke="#f3d996" stroke-width="2.5"/><text x="32" y="48" text-anchor="middle" font-family="Georgia, serif" font-size="44" font-weight="900" fill="#f3d996" stroke="#b45309" stroke-width="1.2">7</text>`;
      if (symbol === "WATERMELON") return `<path d="M10 34 A22 22 0 0 0 54 34 Z" fill="#16a34a" stroke="#86efac" stroke-width="2"/><path d="M14 34 A18 18 0 0 0 50 34 Z" fill="#ef4444"/><circle cx="26" cy="39" r="1.8" fill="#0f172a"/><circle cx="32" cy="43" r="1.8" fill="#0f172a"/><circle cx="38" cy="39" r="1.8" fill="#0f172a"/>`;
      if (symbol === "GRAPES") return `<path d="M32 10 V17 M32 14 L40 11" stroke="#22c55e" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="24" r="6" fill="#9333ea"/><circle cx="39" cy="24" r="6" fill="#a855f7"/><circle cx="20" cy="34" r="6" fill="#7e22ce"/><circle cx="32" cy="34" r="6" fill="#9333ea"/><circle cx="44" cy="34" r="6" fill="#a855f7"/><circle cx="26" cy="44" r="6" fill="#7e22ce"/><circle cx="38" cy="44" r="6" fill="#9333ea"/><circle cx="32" cy="52" r="5.5" fill="#6b21a8"/>`;
      if (symbol === "ORANGE") return `<circle cx="32" cy="32" r="19" fill="#f97316" stroke="#fed7aa" stroke-width="2.4"/><circle cx="32" cy="32" r="13" fill="#fb923c"/><path d="M32 19 V45 M19 32 H45" stroke="#ffedd5" stroke-width="1.8"/>`;
      return `<path d="M23 36 Q28 18 39 13 Q39 22 43 36" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="42" r="9.5" fill="#dc2626" stroke="#fca5a5" stroke-width="1.4"/><circle cx="42" cy="42" r="9.5" fill="#ef4444" stroke="#fca5a5" stroke-width="1.4"/>`;
    }
    if (realm === "jungle") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#12311b" stroke="#fbbf24" stroke-width="2.5"/><path d="M20 44 C20 26 28 18 42 20 L34 33 L44 36 C36 44 26 46 20 44 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.6"/>`;
      if (symbol === "WATERMELON") return `<circle cx="32" cy="34" r="19" fill="#15803d" stroke="#bef264" stroke-width="2.4"/><circle cx="32" cy="34" r="11" fill="#f43f5e"/><circle cx="28" cy="32" r="1.8" fill="#052e16"/><circle cx="36" cy="32" r="1.8" fill="#052e16"/><circle cx="32" cy="38" r="1.8" fill="#052e16"/>`;
      if (symbol === "GRAPES") return `<path d="M16 42 Q32 14 48 42 Q32 52 16 42 Z" fill="#4d7c0f" stroke="#bef264" stroke-width="2.2"/><circle cx="32" cy="35" r="7" fill="#a855f7"/>`;
      if (symbol === "ORANGE") return `<ellipse cx="32" cy="34" rx="17" ry="15" fill="#f59e0b" stroke="#fde68a" stroke-width="2.2"/><path d="M32 19 C35 12 42 12 43 17 C38 20 34 20 32 19 Z" fill="#22c55e"/>`;
      if (symbol === "CHERRY") return `<path d="M23 35 Q32 14 41 35" fill="none" stroke="#4ade80" stroke-width="2.8"/><circle cx="22" cy="41" r="8.5" fill="#ef4444" stroke="#fca5a5" stroke-width="1.5"/><circle cx="42" cy="41" r="8.5" fill="#f43f5e" stroke="#fca5a5" stroke-width="1.5"/>`;
      if (symbol === "WILD") return `<polygon points="32,8 52,20 46,48 18,48 12,20" fill="#14532d" stroke="#bef264" stroke-width="2.5"/><path d="M20 26 C26 18 38 18 44 26 C38 34 26 34 20 26 Z" fill="#22c55e"/><text x="32" y="42" text-anchor="middle" font-size="11" font-weight="900" fill="#fef08a">WILD 2×</text>`;
      return `<polygon points="32,9 40,24 56,26 44,37 47,53 32,45 17,53 20,37 8,26 24,24" fill="#eab308" stroke="#fef08a" stroke-width="2"/><circle cx="32" cy="33" r="6" fill="#78350f"/>`;
    }
    if (realm === "norse") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#0f1d38" stroke="#93c5fd" stroke-width="2.5"/><rect x="18" y="16" width="28" height="16" rx="4" fill="#cbd5e1" stroke="#60a5fa" stroke-width="2"/><rect x="29" y="32" width="6" height="18" rx="2" fill="#d97706"/>`;
      if (symbol === "WATERMELON") return `<circle cx="32" cy="32" r="20" fill="#1e3a8a" stroke="#fbbf24" stroke-width="2.6"/><circle cx="32" cy="32" r="9" fill="#93c5fd"/><path d="M12 32 H52 M32 12 V52" stroke="#fbbf24" stroke-width="2"/>`;
      if (symbol === "GRAPES") return `<polygon points="32,10 49,26 42,50 22,50 15,26" fill="#172554" stroke="#60a5fa" stroke-width="2.4"/><path d="M32 18 V44 M24 26 L32 32 L40 26" fill="none" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/>`;
      if (symbol === "ORANGE") return `<path d="M18 46 C18 26 30 18 48 16 C40 28 38 38 28 48 Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="2"/>`;
      if (symbol === "CHERRY") return `<polygon points="22,18 32,32 22,46 12,32" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.8"/><polygon points="42,18 52,32 42,46 32,32" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.8"/>`;
      if (symbol === "WILD") return `<polygon points="32,8 52,18 46,48 18,48 12,18" fill="#1e293b" stroke="#fbbf24" stroke-width="2.5"/><rect x="19" y="17" width="26" height="13" rx="3" fill="#60a5fa" stroke="#e0f2fe" stroke-width="1.6"/><rect x="29" y="30" width="6" height="14" rx="2" fill="#fbbf24"/>`;
      return `<circle cx="32" cy="32" r="20" fill="#0f172a" stroke="#fbbf24" stroke-width="2.4"/><polygon points="32,14 38,26 50,32 38,38 32,50 26,38 14,32 26,26" fill="#93c5fd"/>`;
    }
    if (realm === "neon") {
      if (symbol === "SEVEN") return `<rect x="8" y="8" width="48" height="48" rx="10" fill="#190830" stroke="#22d3ee" stroke-width="2.5"/><path d="M18 19 H46 L28 47 H20 L35 26 H18 Z" fill="#f43f5e" stroke="#fde047" stroke-width="1.5"/>`;
      if (symbol === "BELL") return `<path d="M32 10 C22 10 17 18 17 30 L13 42 H51 L47 30 C47 18 42 10 32 10 Z" fill="#f472b6" stroke="#22d3ee" stroke-width="2.4"/><circle cx="32" cy="46" r="5" fill="#fde047"/>`;
      if (symbol === "WATERMELON") return `<polygon points="32,12 52,48 12,48" fill="#0891b2" stroke="#22d3ee" stroke-width="2.4"/><polygon points="32,21 43,43 21,43" fill="#f43f5e"/>`;
      if (symbol === "GRAPES") return `<circle cx="25" cy="25" r="7" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.8"/><circle cx="39" cy="25" r="7" fill="#22d3ee" stroke="#cffafe" stroke-width="1.8"/><circle cx="32" cy="39" r="8" fill="#f43f5e" stroke="#fecdd3" stroke-width="1.8"/>`;
      if (symbol === "CHERRY") return `<path d="M22 35 L32 13 L42 35" fill="none" stroke="#22d3ee" stroke-width="2.8"/><circle cx="21" cy="41" r="8.5" fill="#f43f5e" stroke="#fbcfe8" stroke-width="2"/><circle cx="43" cy="41" r="8.5" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/>`;
      if (symbol === "WILD") return `<polygon points="32,8 53,20 47,46 17,46 11,20" fill="#4c0519" stroke="#f472b6" stroke-width="2.6"/><path d="M21 27 L27 40 L32 29 L37 40 L43 27" fill="none" stroke="#22d3ee" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `<polygon points="32,10 50,26 32,54 14,26" fill="#3b0764" stroke="#22d3ee" stroke-width="2.5"/><polygon points="32,18 42,27 32,44 22,27" fill="#fde047"/>`;
    }
    if (realm === "loungevault") {
      if (symbol === "VAULT" || symbol === "SEVEN") {
        return `<circle cx="32" cy="32" r="22" fill="#141928" stroke="#2ee6ff" stroke-width="2.5"/><circle cx="32" cy="32" r="15" fill="#d4a243" stroke="#f5c869" stroke-width="2"/><circle cx="32" cy="32" r="6" fill="#141928" stroke="#f5c869" stroke-width="2"/><path d="M32 19 V26 M32 38 V45 M19 32 H26 M38 32 H45" stroke="#141928" stroke-width="2.4" stroke-linecap="round"/>`;
      }
      if (symbol === "CROWN") {
        return `<rect x="8" y="8" width="48" height="48" rx="12" fill="#141928" stroke="#f5c869" stroke-width="2.2"/><path d="M14 44 L17 22 L26 32 L32 18 L38 32 L47 22 L50 44 Z" fill="#f5c869" stroke="#fde68a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="32" cy="34" r="3" fill="#ff3b7f"/>`;
      }
      if (symbol === "777") {
        return `<rect x="8" y="8" width="48" height="48" rx="10" fill="#190e26" stroke="#f5c869" stroke-width="2.4"/><path d="M18 19 H46 L29 47 H20 L35 26 H18 Z" fill="#ff3b7f" stroke="#f5c869" stroke-width="1.8"/><path d="M12 31 L17 26 M52 31 L47 36" stroke="#2ee6ff" stroke-width="2.2" stroke-linecap="round"/>`;
      }
      if (symbol === "COCKTAIL" || symbol === "WATERMELON") {
        return `<circle cx="32" cy="32" r="22" fill="#141928" stroke="#ff3b7f" stroke-width="2.2"/><path d="M17 19 H47 L32 35 Z" fill="#ff3b7f" stroke="#2ee6ff" stroke-width="2" stroke-linejoin="round"/><line x1="32" y1="35" x2="32" y2="49" stroke="#2ee6ff" stroke-width="2.6" stroke-linecap="round"/><line x1="23" y1="49" x2="41" y2="49" stroke="#2ee6ff" stroke-width="2.6" stroke-linecap="round"/><circle cx="43" cy="19" r="4" fill="#f5c869"/>`;
      }
      if (symbol === "DICE" || symbol === "SCATTER") {
        return `<rect x="11" y="21" width="22" height="22" rx="5" fill="#d97706" stroke="#f5c869" stroke-width="2"/><rect x="30" y="13" width="22" height="22" rx="5" fill="#ff3b7f" stroke="#f5c869" stroke-width="2"/><circle cx="18" cy="28" r="2" fill="#fff"/><circle cx="26" cy="36" r="2" fill="#fff"/><circle cx="37" cy="20" r="2" fill="#fff"/><circle cx="45" cy="28" r="2" fill="#fff"/><circle cx="41" cy="24" r="2" fill="#fff"/><text x="32" y="55" text-anchor="middle" font-size="9" font-weight="900" fill="#2ee6ff">${symbol === "SCATTER" ? "SCATTER" : "DICE"}</text>`;
      }
      if (symbol === "WILD") {
        return `<polygon points="32,7 54,19 48,47 32,57 16,47 10,19" fill="#1b1030" stroke="#f5c869" stroke-width="2.5"/><polygon points="32,12 49,21 44,44 32,52 20,44 15,21" fill="none" stroke="#2ee6ff" stroke-width="1.6"/><text x="32" y="37" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="900" fill="#ff3b7f" stroke="#fde68a" stroke-width="0.4">WILD</text>`;
      }
      if (symbol === "A" || symbol === "K" || symbol === "Q" || symbol === "J" || symbol === "10") {
        const strokeMap = { A: "#ff3b7f", K: "#f5c869", Q: "#2ee6ff", J: "#c084fc", 10: "#34d399" };
        const fillColor = strokeMap[symbol] || "#2ee6ff";
        return `<rect x="10" y="10" width="44" height="44" rx="10" fill="#101524" stroke="${fillColor}" stroke-width="2.2"/><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-size="${symbol === "10" ? "24" : "28"}" font-weight="900" fill="${fillColor}" stroke="#f5c869" stroke-width="0.8">${symbol}</text>`;
      }
      return `<rect x="10" y="10" width="44" height="44" rx="10" fill="#141928" stroke="#2ee6ff" stroke-width="2.2"/><text x="32" y="40" text-anchor="middle" font-family="Georgia,serif" font-size="22" font-weight="900" fill="#f5c869">777</text>`;
    }
    if (realm === "tenochtitlan") {
      const alias = {
        SEVEN: "montezuma",
        WATERMELON: "quetzal",
        GRAPES: "obsidian",
        ORANGE: "tonatiuh",
        CHERRY: "goblet",
        BELL: "pyramid",
        WILD: "wild",
        SCATTER: "scatter",
      };
      const id = alias[symbol] || String(symbol || "montezuma").toLowerCase();
      const palettes = {
        wild: { bg: ["#083d30", "#021a14"], accent: "#48e5ff", shape: `<circle cx="50" cy="48" r="26" fill="#0f766e" stroke="#48e5ff" stroke-width="3"/><path d="M28 52 L50 22 L72 52 L60 66 L40 66 Z" fill="#14b8a6" stroke="#fde047" stroke-width="2.5"/><circle cx="40" cy="46" r="4" fill="#fff"/><circle cx="60" cy="46" r="4" fill="#fff"/><path d="M38 58 Q50 66 62 58" fill="none" stroke="#fde047" stroke-width="3"/>` },
        scatter: { bg: ["#633206", "#241002"], accent: "#ffd35c", shape: `<circle cx="50" cy="48" r="28" fill="#854d0e" stroke="#ffd35c" stroke-width="4"/><circle cx="50" cy="48" r="19" fill="none" stroke="#fef08a" stroke-width="2" stroke-dasharray="5 3"/><circle cx="50" cy="48" r="9" fill="#ffd35c"/><path d="M50 12 L54 20 L46 20 Z M50 84 L54 76 L46 76 Z M14 48 L22 52 L22 44 Z M86 48 L78 52 L78 44 Z" fill="#ffd35c"/>` },
        montezuma: { bg: ["#4e1c14", "#1d0906"], accent: "#f6c453", shape: `<path d="M18 36 Q50 6 82 36 L70 42 Q50 24 30 42 Z" fill="#10b981" stroke="#f6c453" stroke-width="2.5"/><circle cx="50" cy="52" r="18" fill="#c27a48" stroke="#f6c453" stroke-width="2"/><circle cx="43" cy="50" r="2.5" fill="#1f120b"/><circle cx="57" cy="50" r="2.5" fill="#1f120b"/><path d="M44 59 Q50 56 56 59" fill="none" stroke="#1f120b" stroke-width="2.5"/>` },
        quetzal: { bg: ["#0d473b", "#051f19"], accent: "#50f2b0", shape: `<ellipse cx="50" cy="50" rx="16" ry="22" fill="#10b981" stroke="#50f2b0" stroke-width="2"/><path d="M48 68 Q38 86 28 84 Q42 74 52 70 Z" fill="#059669"/><path d="M42 54 Q50 66 58 54" fill="#ef4444"/><circle cx="46" cy="39" r="3" fill="#fff"/><polygon points="55,38 66,41 55,44" fill="#facc15"/>` },
        jaguar: { bg: ["#52310b", "#1e1103"], accent: "#f5b041", shape: `<circle cx="32" cy="30" r="8" fill="#d97706"/><circle cx="68" cy="30" r="8" fill="#d97706"/><circle cx="50" cy="48" r="22" fill="#f59e0b" stroke="#fde68a" stroke-width="2"/><circle cx="41" cy="45" r="3.5" fill="#1c1917"/><circle cx="59" cy="45" r="3.5" fill="#1c1917"/><polygon points="46,53 54,53 50,58" fill="#1c1917"/>` },
        eagle: { bg: ["#3b2718", "#170e08"], accent: "#e8c07d", shape: `<path d="M16 46 Q34 24 50 40 Q66 24 84 46 L68 58 L50 50 L32 58 Z" fill="#92400e" stroke="#e8c07d" stroke-width="2.5"/><circle cx="50" cy="42" r="9" fill="#fef3c7"/><polygon points="56,42 66,46 56,48" fill="#facc15"/>` },
        tlaloc: { bg: ["#103347", "#051520"], accent: "#66d9ff", shape: `<rect x="30" y="28" width="40" height="38" rx="8" fill="#0284c7" stroke="#66d9ff" stroke-width="3"/><circle cx="41" cy="44" r="7" fill="none" stroke="#fff" stroke-width="3"/><circle cx="59" cy="44" r="7" fill="none" stroke="#fff" stroke-width="3"/><path d="M36 58 H64" stroke="#bae6fd" stroke-width="3"/>` },
        pyramid: { bg: ["#3d2614", "#170d06"], accent: "#d99b52", shape: `<polygon points="18,70 50,24 82,70" fill="#b45309" stroke="#d99b52" stroke-width="2.5"/><line x1="28" y1="56" x2="72" y2="56" stroke="#fde68a" stroke-width="2"/><line x1="36" y1="42" x2="64" y2="42" stroke="#fde68a" stroke-width="2"/><rect x="44" y="24" width="12" height="10" fill="#fef08a"/>` },
        jade: { bg: ["#113d2e", "#061812"], accent: "#4ade80", shape: `<rect x="34" y="24" width="32" height="44" rx="10" fill="#15803d" stroke="#4ade80" stroke-width="3"/><circle cx="43" cy="40" r="3" fill="#dcfce7"/><circle cx="57" cy="40" r="3" fill="#dcfce7"/><path d="M40 54 H60" stroke="#86efac" stroke-width="3"/>` },
        obsidian: { bg: ["#231936", "#0d0917"], accent: "#b185ff", shape: `<polygon points="50,16 74,48 50,76 26,48" fill="#1e1b4b" stroke="#b185ff" stroke-width="3"/><polygon points="50,24 66,48 50,68 34,48" fill="#312e81"/>` },
        goblet: { bg: ["#472909", "#1a0e02"], accent: "#facc15", shape: `<path d="M34 26 H66 L58 52 H42 Z" fill="#eab308" stroke="#fef08a" stroke-width="2.5"/><rect x="46" y="52" width="8" height="16" fill="#ca8a04"/><rect x="34" y="66" width="32" height="6" rx="2" fill="#facc15"/>` },
        tonatiuh: { bg: ["#4a1e0c", "#1b0903"], accent: "#fb923c", shape: `<circle cx="50" cy="46" r="18" fill="#ea580c" stroke="#fde047" stroke-width="3"/><circle cx="50" cy="46" r="9" fill="#fef08a"/><path d="M50 16 V24 M50 68 V76 M20 46 H28 M72 46 H80" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>` },
      };
      const entry = palettes[id] || palettes.montezuma;
      const gradId = `teno-g-${id}`;
      return `<defs><radialGradient id="${gradId}" cx="50%" cy="35%" r="70%"><stop offset="0%" stop-color="${entry.bg[0]}"/><stop offset="100%" stop-color="${entry.bg[1]}"/></radialGradient></defs><g transform="scale(0.64)"><rect width="100" height="100" rx="14" fill="url(#${gradId})"/><rect x="3" y="3" width="94" height="94" rx="12" fill="none" stroke="${entry.accent}" stroke-opacity="0.38" stroke-width="2.4"/>${entry.shape}</g>`;
    }
    if (realm === "cosmic") {
      if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#121338" stroke="#c084fc" stroke-width="2.5"/><polygon points="32,12 37,24 50,24 40,33 44,46 32,38 20,46 24,33 14,24 27,24" fill="#38bdf8" stroke="#fde68a" stroke-width="1.6"/>`;
      if (symbol === "WATERMELON") return `<circle cx="32" cy="32" r="20" fill="#1e1b4b" stroke="#38bdf8" stroke-width="2.4"/><circle cx="32" cy="32" r="10" fill="#a855f7"/><ellipse cx="32" cy="32" rx="23" ry="7.5" fill="none" stroke="#67e8f9" stroke-width="2.2" transform="rotate(-24 32 32)"/>`;
      if (symbol === "GRAPES") return `<circle cx="32" cy="32" r="20" fill="#0f172a" stroke="#8b5cf6" stroke-width="2.2"/><path d="M38 15 A15 15 0 1 0 48 41 A12 12 0 1 1 38 15 Z" fill="#f5dda5" stroke="#fde68a" stroke-width="1.6"/>`;
      if (symbol === "ORANGE") return `<circle cx="32" cy="32" r="13" fill="#f472b6" stroke="#fbcfe8" stroke-width="2"/><ellipse cx="32" cy="32" rx="24" ry="7" fill="none" stroke="#38bdf8" stroke-width="2.2" transform="rotate(-18 32 32)"/>`;
      return `<polygon points="32,11 48,28 32,53 16,28" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2.2"/><polygon points="32,19 41,28 32,44 23,28" fill="#c084fc"/>`;
    }
    if (symbol === "SEVEN") return `<rect x="7" y="7" width="50" height="50" rx="12" fill="#14231e" stroke="#e8c981" stroke-width="2.5"/><polygon points="32,13 37,25 50,25 40,33 44,46 32,38 20,46 24,33 14,25 27,25" fill="#e8c981"/>`;
    if (symbol === "WATERMELON") return `<circle cx="32" cy="32" r="20" fill="#172d26" stroke="#7ec8c0" stroke-width="2.5"/><circle cx="32" cy="32" r="10" fill="#48d597"/><ellipse cx="32" cy="32" rx="22" ry="7" fill="none" stroke="#e8c981" stroke-width="2" transform="rotate(-24 32 32)"/>`;
    if (symbol === "GRAPES") return `<path d="M38 14 A17 17 0 1 0 49 41 A13 13 0 1 1 38 14 Z" fill="#f5dda5" stroke="#fff4d4" stroke-width="1.8"/>`;
    if (symbol === "ORANGE") return `<circle cx="32" cy="32" r="13" fill="#e59b52" stroke="#fed7aa" stroke-width="2"/><ellipse cx="32" cy="32" rx="24" ry="7" fill="none" stroke="#7ec8c0" stroke-width="2.2" transform="rotate(-18 32 32)"/>`;
    return `<polygon points="32,12 46,28 32,52 18,28" fill="#5eead4" stroke="#ccfbf1" stroke-width="2.2"/><line x1="18" y1="28" x2="46" y2="28" stroke="#0f766e" stroke-width="2"/>`;
  }

  function createSymbolSvg(symbol, realmOverride = activeRealm) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("class", "reel-symbol-svg");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = symbolSvgMarkup(realmOverride, symbol);
    return svg;
  }

  function createLoungeVaultSymbolImg(symbol) {
    // Lounge Vault has no per-symbol sprite sheet: every entry in
    // LOUNGE_VAULT_SPRITES points to the same composite cabinet/WebP backdrop.
    // Render each reel cell from the dedicated per-symbol SVG markup instead so
    // every cell shows exactly one clean, centered, high-contrast symbol.
    return createSymbolSvg(symbol, "loungevault");
  }

  function lvCrestSvg() {
    return `<svg viewBox="0 0 64 64" aria-hidden="true" style="width:100%;height:100%;display:block">${symbolSvgMarkup("loungevault", "VAULT")}</svg>`;
  }

  function lvHostSvg(state = "idle") {
    const accent = state === "bigwin" ? "#ff3b7f" : state === "win" ? "#f5c869" : "#2ee6ff";
    const star = state === "bigwin"
      ? `<polygon points="32 10 34 18 43 19 36 25 39 34 32 30 25 34 28 25 21 19 30 18" fill="#fde68a" stroke="#ff3b7f" stroke-width="1"/>`
      : "";
    return `<svg viewBox="0 0 64 64" aria-hidden="true" style="width:100%;height:100%;display:block">
      <circle cx="32" cy="30" r="24" fill="#141928" stroke="${accent}" stroke-width="2.5"/>
      <circle cx="32" cy="18" r="6.5" fill="#e8c981"/>
      <path d="M26 12 Q32 7 38 12" fill="none" stroke="#141928" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="32 23 29 27 35 27" fill="#ff3b7f"/>
      <path d="M23 30 L23 46 L32 52 L41 46 L41 30 Z" fill="#0f172a" stroke="${accent}" stroke-width="1.8"/>
      <path d="M27 30 L32 42 L37 30" fill="none" stroke="#141928" stroke-width="2" stroke-linejoin="round"/>
      ${star}
    </svg>`;
  }

  function setLoungeVaultHostState(state = "idle") {
    if (!lvHostImgEl) return;
    lvHostImgEl.dataset.hostState = state;
    lvHostImgEl.innerHTML = lvHostSvg(state);
  }

  function updateLoungeVaultBonusMeter(scatterCount = 0, { freeSpinsActive = freeSpins } = {}) {
    const clamped = Math.max(0, Math.min(3, Number(scatterCount) || 0));
    if (lvBonusMeterValEl) {
      lvBonusMeterValEl.textContent = freeSpinsActive > 0
        ? `${freeSpinsActive} FREE SPINS ACTIVE`
        : `${clamped} / 3 SCATTERS`;
    }
    if (lvBonusMeterFillEl) {
      const pct = freeSpinsActive > 0 ? 100 : Math.max(16, Math.round((clamped / 3) * 100));
      lvBonusMeterFillEl.style.width = `${pct}%`;
    }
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
      path.setAttribute("stroke", "#22d3ee");
      path.setAttribute("stroke-width", "2");
      wheelSvgEl.appendChild(path);

      const midRad = ((startDeg + step / 2) * Math.PI) / 180;
      const tx = cx + 70 * Math.cos(midRad);
      const ty = cy + 70 * Math.sin(midRad) + 5;
      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", String(tx));
      text.setAttribute("y", String(ty));
      text.setAttribute("fill", "#e6f4ff");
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
    center.setAttribute("fill", "#050b18");
    center.setAttribute("stroke", "#22d3ee");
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
    const delta = (((360 - wedgeCenter - (wheelRotation % 360)) % 360) + 360) % 360;
    wheelRotation += 1080 + delta;

    wheelTitleEl.textContent = `${MACHINES[activeRealm].title} Bonus Wheel!`;
    wheelPrizeEl.textContent = "Spinning multiplier wheel…";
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

  function spawnCoinShower(count = 16) {
    if (!coinShowerEl || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    while (coinShowerEl.children.length > 18) {
      coinShowerEl.firstElementChild.remove();
    }
    const symbol = activeCurrency === "MXN" ? "P" : activeCurrency === "credits" ? "C" : "$";
    const safeCount = Math.max(6, Math.min(18, Number(count) || 16));
    const fragment = document.createDocumentFragment();
    const spawned = [];
    for (let i = 0; i < safeCount; i += 1) {
      const coin = document.createElement("span");
      coin.className = "coin-particle";
      coin.textContent = symbol;
      coin.style.left = `${Math.random() * 96}%`;
      coin.style.setProperty("--drift-x", `${(-50 + Math.random() * 100).toFixed(0)}px`);
      coin.style.setProperty("--fall-ms", `${1350 + Math.floor(Math.random() * 900)}ms`);
      coin.style.animationDelay = `${Math.floor(Math.random() * 360)}ms`;
      fragment.appendChild(coin);
      spawned.push(coin);
    }
    coinShowerEl.appendChild(fragment);
    setTimeout(() => {
      for (const coin of spawned) {
        if (coin.parentNode) coin.remove();
      }
    }, 2800);
  }

  function animateMoneyCounter(targetCredits) {
    cancelWinCounter();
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
        winCountRafId = window.requestAnimationFrame(step);
      } else {
        winCountRafId = null;
        winAmountEl.textContent = `+${formatDisplayValue(targetCredits, activeCurrency)}`;
      }
    }
    winCountRafId = window.requestAnimationFrame(step);
  }

  function activeMachine() {
    return MACHINES[activeRealm] || MACHINES.cosmic;
  }

  function activePaylineCount() {
    return activeMachine().paylineCount || 10;
  }

  function activeRowCount() {
    return activeMachine().rows || 3;
  }

  function updateWagerButtonLabel(btn, totalCr, lines) {
    btn.replaceChildren();
    if (activeCurrency === "credits") {
      btn.append(`${totalCr.toLocaleString()} credits `);
      const small = document.createElement("small");
      small.textContent = `(${Math.round(totalCr / lines)}/line)`;
      btn.appendChild(small);
    } else {
      btn.append(`${formatDisplayValue(totalCr, activeCurrency)} `);
      const small = document.createElement("small");
      small.textContent = `(${totalCr} cr)`;
      btn.appendChild(small);
    }
  }

  function refreshMoneyDisplay({ animate = true } = {}) {
    const labelCode = activeCurrency === "credits" ? "CREDITS" : activeCurrency;
    const lines = activePaylineCount();
    const totalBetCr = lineBet * lines;
    const isAuthenticated = Boolean(shell?.isAuthenticated?.());
    currencyLabelEl.textContent = `BANKROLL · ${labelCode}`;
    if (isAuthenticated && balanceLoaded && balance !== null) {
      if (shell?.animateBalanceElement) {
        shell.animateBalanceElement(balanceMoneyEl, balance, {
          animate,
          format: (val) => formatDisplayValue(val, activeCurrency),
        });
        shell.animateBalanceElement(balanceCreditsEl, balance, {
          animate,
          format: (val) => `${Math.round(val).toLocaleString("en-US")} credits`,
        });
        shell.animateBalanceElement(varianceCreditValEl, balance, {
          animate,
          format: (val) =>
            activeCurrency === "credits"
              ? Math.round(val).toLocaleString("en-US")
              : `${Math.round(val).toLocaleString("en-US")} (${formatDisplayValue(val, activeCurrency)})`,
        });
      } else {
        balanceMoneyEl.textContent = formatDisplayValue(balance, activeCurrency);
        balanceCreditsEl.textContent = `${balance.toLocaleString()} credits`;
        if (varianceCreditValEl) {
          varianceCreditValEl.textContent =
            activeCurrency === "credits"
              ? balance.toLocaleString("en-US")
              : `${balance.toLocaleString("en-US")} (${formatDisplayValue(balance, activeCurrency)})`;
        }
      }
    } else {
      if (shell?.clearBalanceElement) {
        shell.clearBalanceElement(balanceMoneyEl, "—");
        shell.clearBalanceElement(balanceCreditsEl, "— credits");
        shell.clearBalanceElement(varianceCreditValEl, "—");
      } else {
        balanceMoneyEl.textContent = "—";
        balanceCreditsEl.textContent = "— credits";
        if (varianceCreditValEl) varianceCreditValEl.textContent = "—";
      }
    }
    rateNoteEl.textContent =
      activeCurrency === "MXN"
        ? "1 cr = $5.00 MXN"
        : activeCurrency === "USD"
          ? "1 cr = $0.25 USD"
          : `${lines} fixed paylines`;
    wagerCaptionEl.textContent = `TOTAL SPIN WAGER (${lines} PAYLINES · ${labelCode})`;
    sessionNetEl.textContent = isAuthenticated
      ? `Net: ${formatDisplayValue(sessionNetCredits, activeCurrency)}`
      : "Net: —";

    if (varianceLinesLabelEl) varianceLinesLabelEl.textContent = `TOTAL BET · ${lines} LINES`;
    if (varianceLineBetEl) varianceLineBetEl.textContent = String(lineBet);
    if (varianceTotalBetEl) {
      varianceTotalBetEl.textContent =
        activeCurrency === "credits"
          ? totalBetCr.toLocaleString("en-US")
          : `${totalBetCr.toLocaleString("en-US")} (${formatDisplayValue(totalBetCr, activeCurrency)})`;
    }

    jpMiniEl.textContent = formatDisplayValue(15 * lineBet, activeCurrency);
    jpMajorEl.textContent = formatDisplayValue(40 * lineBet, activeCurrency);
    jpGrandEl.textContent = formatDisplayValue(100 * lineBet, activeCurrency);
    if (lvJpMiniEl) lvJpMiniEl.textContent = jpMiniEl.textContent;
    if (lvJpMinorEl) lvJpMinorEl.textContent = formatDisplayValue(25 * lineBet, activeCurrency);
    if (lvJpMajorEl) lvJpMajorEl.textContent = jpMajorEl.textContent;
    if (lvJpGrandEl) lvJpGrandEl.textContent = jpGrandEl.textContent;
    if (lvStatBetEl) lvStatBetEl.textContent = formatDisplayValue(totalBetCr, activeCurrency);
    if (lvStatLastWinEl) lvStatLastWinEl.textContent = formatDisplayValue(sessionLastWinCredits, activeCurrency);
    if (lvStatNetEl) {
      lvStatNetEl.textContent = isAuthenticated
        ? formatDisplayValue(sessionNetCredits, activeCurrency)
        : "—";
    }
    if (lvStatSpinsEl) lvStatSpinsEl.textContent = String(sessionSpinCount);
    if (drawerJpMiniEl) drawerJpMiniEl.textContent = jpMiniEl.textContent;
    if (drawerJpMajorEl) drawerJpMajorEl.textContent = jpMajorEl.textContent;
    if (drawerJpGrandEl) drawerJpGrandEl.textContent = jpGrandEl.textContent;

    if (fsCurrencyLabelEl) fsCurrencyLabelEl.textContent = `BANKROLL · ${labelCode}`;
    if (fsBalanceValueEl) {
      if (isAuthenticated && balanceLoaded && balance !== null) {
        if (shell?.animateBalanceElement) {
          shell.animateBalanceElement(fsBalanceValueEl, balance, {
            animate,
            format: (val) =>
              activeCurrency === "credits"
                ? `${Math.round(val).toLocaleString("en-US")} cr`
                : `${formatDisplayValue(val, activeCurrency)} (${Math.round(val).toLocaleString("en-US")} cr)`,
          });
        } else {
          fsBalanceValueEl.textContent =
            activeCurrency === "credits"
              ? `${balance.toLocaleString()} cr`
              : `${formatDisplayValue(balance, activeCurrency)} (${balance.toLocaleString()} cr)`;
        }
      } else if (shell?.clearBalanceElement) {
        shell.clearBalanceElement(fsBalanceValueEl, "—");
      } else {
        fsBalanceValueEl.textContent = "—";
      }
    }

    for (const btn of wagerButtons) {
      const lb = Number(btn.dataset.lineBet) || 1;
      updateWagerButtonLabel(btn, lb * lines, lines);
    }
  }

  function updateHeatAndFreeSpins() {
    const machine = activeMachine();
    if (machine.isLuckyOriginal) {
      heatSteps[0].classList.add("active");
      heatSteps[1].classList.remove("active");
      heatSteps[2].classList.remove("active");
      streakReadoutEl.textContent = "Original Mode · 3×3 Crossword & Wheel";
      freeCountEl.textContent = "0";
      freeSpinBtn.hidden = true;
      if (varianceFreeSpinBtn) varianceFreeSpinBtn.hidden = true;
      audio.setMusicState("idle");
      return;
    }
    const heat = streak >= 4 ? 3 : streak >= 2 ? 2 : 1;
    heatSteps[0].classList.toggle("active", heat >= 1);
    heatSteps[1].classList.toggle("active", heat >= 2);
    heatSteps[2].classList.toggle("active", heat >= 3);
    streakReadoutEl.textContent = `Streak ${streak} (${heat}× Heat) · Free Spins: ${freeSpins}`;

    freeCountEl.textContent = String(freeSpins);
    freeSpinBtn.hidden = freeSpins < 1;
    if (varianceFreeCountEl) varianceFreeCountEl.textContent = String(freeSpins);
    if (varianceFreeSpinBtn) varianceFreeSpinBtn.hidden = freeSpins < 1;
    if (lvSuiteBadgeEl) {
      lvSuiteBadgeEl.textContent = `ROYAL COCKTAIL SPINS · ${freeSpins} FREE`;
      lvSuiteBadgeEl.classList.toggle("is-active", freeSpins > 0);
    }

    if (streak >= 4 || freeSpins > 0) audio.setMusicState("bonus");
    else audio.setMusicState("idle");
  }

  function updateReelColumn(
    col,
    winCoords = new Set(),
    scatterCoords = new Set(),
    lockedCols = new Set(),
    stackedCols = new Set(),
  ) {
    const colEl = reelGridEl.children[col];
    if (!colEl) return;
    const machine = activeMachine();
    const isVariance = Boolean(machine.isVariance);
    const rowsCount = activeRowCount();
    const isSpinningCol = Boolean(columnTimers[col]);
    colEl.className = "reel-col";
    if (isSpinningCol) {
      colEl.classList.add("spinning");
      colEl.style.cursor = "pointer";
      colEl.title = `Tap reel ${col + 1} to stop`;
    } else {
      colEl.style.cursor = "";
      colEl.title = "";
    }
    if (lockedCols.has(col)) colEl.classList.add("locked");
    if (stackedCols.has(col)) colEl.classList.add("stacked-wild");

    for (let row = 0; row < rowsCount; row += 1) {
      const symbol = columnsState[col]?.[row] || "SEVEN";
      let cell = colEl.children[row];
      if (!cell) {
        cell = document.createElement("div");
        colEl.appendChild(cell);
      }
      cell.className = `reel-cell${isVariance ? ` sym-${symbol}` : ""}`;
      if (winCoords.has(`${col}-${row}`)) cell.classList.add("win");
      else if (scatterCoords.has(`${col}-${row}`)) cell.classList.add("scatter");
      const isFrozenCell = activeRealm === "tenochtitlan" && Boolean(frozenWilds[col]?.[row]);
      if (isFrozenCell) cell.classList.add("is-frozen-wild");

      const useLvSprite = activeRealm === "loungevault" && Boolean(LOUNGE_VAULT_SPRITES[symbol]);
      if (useLvSprite) {
        const existingImg = cell.firstElementChild?.classList?.contains("reel-symbol-img")
          ? cell.firstElementChild
          : null;
        if (existingImg) {
          if (existingImg.dataset.sym !== symbol) {
            existingImg.dataset.sym = symbol;
            existingImg.src = LOUNGE_VAULT_SPRITES[symbol];
          }
        } else {
          cell.replaceChildren(createLoungeVaultSymbolImg(symbol));
        }
      } else {
        const svg = cell.firstElementChild?.tagName?.toLowerCase() === "svg"
          ? cell.firstElementChild
          : createSymbolSvg(symbol);
        if (svg.parentNode !== cell) {
          cell.replaceChildren(svg);
        } else {
          svg.innerHTML = symbolSvgMarkup(activeRealm, symbol);
        }
      }
      if (isVariance) {
        let mult = cell.children[1];
        if (!mult || !mult.classList?.contains("variance-sym-mult")) {
          mult = document.createElement("span");
          mult.className = "variance-sym-mult";
          cell.appendChild(mult);
        }
        mult.textContent = machine.symLabels?.[symbol] || symbol;
      } else if (isFrozenCell) {
        let badge = cell.children[1];
        if (!badge || !badge.classList?.contains("frozen-badge")) {
          badge = document.createElement("span");
          badge.className = "frozen-badge";
          cell.appendChild(badge);
        }
        badge.textContent = "❄ LOCK";
      } else if (cell.children.length > 1) {
        while (cell.children.length > 1) cell.lastElementChild.remove();
      }
    }
  }

  function renderReels(
    winCoords = new Set(),
    scatterCoords = new Set(),
    lockedCols = new Set(),
    stackedCols = new Set(),
  ) {
    const rowsCount = activeRowCount();
    reelGridEl.setAttribute("aria-label", `5 by ${rowsCount} slot machine reels`);
    const canReuse =
      reelGridEl.children.length === 5 &&
      reelGridEl.firstElementChild?.children?.length === rowsCount;

    if (!canReuse) {
      reelGridEl.replaceChildren();
      for (let col = 0; col < 5; col += 1) {
        const colEl = document.createElement("div");
        colEl.className = "reel-col";
        colEl.dataset.col = String(col);
        for (let row = 0; row < rowsCount; row += 1) {
          const cell = document.createElement("div");
          cell.className = "reel-cell";
          colEl.appendChild(cell);
        }
        reelGridEl.appendChild(colEl);
      }
    }

    for (let col = 0; col < 5; col += 1) {
      updateReelColumn(col, winCoords, scatterCoords, lockedCols, stackedCols);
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
    const boardRealm = activeMachine().isVariance ? "cosmic" : activeRealm;
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const cell = document.createElement("div");
        cell.className = "bonus-cell";
        if (hitRows.has(r) || hitCols.has(c)) cell.classList.add("hit");
        cell.appendChild(createSymbolSvg(bonusGrid?.[r]?.[c] || SYMBOLS[(r + c) % SYMBOLS.length], boardRealm));
        bonusGridEl.appendChild(cell);
      }
    }
  }

  function clearPaylines() {
    paylineSvg.replaceChildren();
    for (const pin of paylinePins) pin.classList.remove("lit");
    cabinetEl.classList.remove("is-win", "is-fever", "has-wild-surge", "has-scatter-burst", "has-mult-surge");
    delete cabinetEl.dataset.realmFx;
    feverBannerEl.hidden = true;
    if (lvWinBannerEl) lvWinBannerEl.hidden = true;
  }

  function drawWinningPaylines(paylines = []) {
    clearPaylines();
    const rowsCount = activeRowCount();
    paylineSvg.setAttribute("viewBox", rowsCount === 4 ? "0 0 500 400" : "0 0 500 300");
    if (!paylines.length) return;
    cabinetEl.classList.add("is-win");
    const lit = new Set();
    paylines.slice(0, 12).forEach((win, i) => {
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

  function renderVarianceMarquee(machine) {
    if (!varianceMarqueeEl || !varianceHudEl) return;
    const isVariance = Boolean(machine.isVariance);
    cabinetEl.classList.toggle("is-variance-cabinet", isVariance);
    varianceMarqueeEl.hidden = !isVariance;
    varianceHudEl.hidden = !isVariance;
    if (!isVariance) return;

    if (varianceMarqueeTitleEl) {
      varianceMarqueeTitleEl.textContent = machine.marqueeTitle || machine.title.toUpperCase();
    }
    if (varianceBonusPillEl) {
      varianceBonusPillEl.textContent = machine.bonusPill || "BONUS ACTIVE";
    }
    if (varianceFeatureCardsEl) {
      varianceFeatureCardsEl.replaceChildren(
        ...(machine.featureCards || []).map((card) => {
          const box = document.createElement("div");
          box.className = "variance-feature-card";
          const strong = document.createElement("strong");
          strong.textContent = `${card.icon} ${card.title}`;
          box.appendChild(strong);
          for (const text of card.lines) {
            const line = document.createElement("span");
            line.textContent = text;
            box.appendChild(line);
          }
          return box;
        }),
      );
    }
    if (varianceLuckMsgEl) {
      varianceLuckMsgEl.textContent = "GOOD LUCK";
    }
  }

  function setRealm(realmKey) {
    if (spinning) return;
    resetAutoSpinState();
    const aliased = THEME_ALIASES[realmKey] || realmKey;
    const key = MACHINES[aliased] ? aliased : "cosmic";
    activeRealm = key;
    document.body.dataset.realm = key;
    audio.setRealm?.(key);
    particleFx?.setTheme(key);
    const machine = MACHINES[key];
    attachCabinetArtFallback(heroImgEl, machine.title);
    delete heroImgEl.dataset.fallbackApplied;
    heroImgEl.src = machine.image;
    heroImgEl.alt = `${machine.title} slot machine cabinet`;
    machineTagEl.textContent = machine.kicker;
    machineTitleEl.textContent = machine.title;
    machineSubEl.textContent = machine.subtitle;
    if (modeTextEl) {
      modeTextEl.textContent = `${machine.paylineCount || 10} FIXED PAYLINES · TAP ANY REEL TO STOP`;
    }
    bonusDescEl.textContent = machine.bonusDesc;
    if (bonusTagEl) bonusTagEl.textContent = machine.bonusTag;
    wheelLabelEl.textContent = machine.wheelLabel;

    const hideWheel = key === "roaring" || key === "tenochtitlan";
    if (clubCheckWrapEl) clubCheckWrapEl.hidden = hideWheel;
    if (fsWheelSyncBtn) fsWheelSyncBtn.hidden = hideWheel;
    if (bonusGridEl) bonusGridEl.hidden = Boolean(machine.isVariance || machine.supportsFrozenWilds);
    if (bonusTitleEl) {
      bonusTitleEl.textContent = machine.supportsFrozenWilds
        ? "Frozen Wilds & 3× Solar Spins"
        : machine.isVariance
          ? (key === "roaring"
              ? "Stacked Wild Mechanics"
              : key === "aztec"
                ? "Solar Wild & Multipliers"
                : key === "neon"
                  ? "Neon Jackpot & Stacked Wilds"
                  : key === "loungevault"
                    ? "Royal Cocktail Spins & Midnight Wilds"
                    : "Vault Hack & Wilds")
          : "3×3 Relic Pattern Board";
    }
    if (bonusStatusEl) {
      if (machine.supportsFrozenWilds) {
        const lockedCount = frozenWilds.flat().filter(Boolean).length;
        bonusStatusEl.textContent = lockedCount > 0
          ? `${lockedCount} Quetzalcoatl Wild${lockedCount === 1 ? "" : "s"} frozen for next spin!`
          : "20 Fixed Lines · Natural Wilds freeze for 1 spin.";
      } else {
        bonusStatusEl.textContent = machine.isVariance
          ? `${machine.paylineCount} Active Lines · Stacked Wilds`
          : "Waiting for spin…";
      }
    }
    const isLoungeVault = key === "loungevault";
    if (lvVipStripEl) {
      lvVipStripEl.hidden = !isLoungeVault;
    }
    if (lvJackpotStripEl) {
      lvJackpotStripEl.hidden = !isLoungeVault;
    }
    if (lvTopPillEl) {
      lvTopPillEl.hidden = !isLoungeVault;
      lvTopPillEl.textContent = "LOUNGE VAULT 777 · 40 LINES";
    }
    if (lvBottomPillEl) {
      lvBottomPillEl.hidden = !isLoungeVault;
      lvBottomPillEl.textContent = "MIDNIGHT WILDS ACTIVE · REELS 2–4 STACKED WILDS";
    }
    if (lvSidePanelEl) {
      lvSidePanelEl.hidden = !isLoungeVault;
    }
    setLoungeVaultHostState("idle");
    if (lvCrestLogoEl) lvCrestLogoEl.innerHTML = lvCrestSvg();
    updateLoungeVaultBonusMeter(0);
    if (lvMultBadgeEl) {
      lvMultBadgeEl.textContent = "MULTIPLIER 1×";
      lvMultBadgeEl.classList.remove("is-active");
    }
    if (lvHostStatusEl) {
      lvHostStatusEl.textContent = "Midnight Wilds Ready";
    }
    if (lvHostSubEl) {
      lvHostSubEl.textContent = "Stacked Wilds on reels 2–4 boost lines up to 10×";
    }

    if (Array.isArray(machine.previewGrid)) {
      columnsState = machine.previewGrid.map((col) => [...col]);
    } else {
      columnsState = Array.from({ length: 5 }, () => ["SEVEN", "WATERMELON", "GRAPES"]);
    }

    renderVarianceMarquee(machine);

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
    for (const btn of ddMachineBtns) {
      const active = btn.dataset.ddRealm === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    }
    if (fsMachineNameEl) {
      fsMachineNameEl.textContent = machine.title;
    }

    clearPaylines();
    renderReels();
    if (!machine.isVariance && !machine.supportsFrozenWilds) renderBonusBoard();
    refreshMoneyDisplay();
    updateHeatAndFreeSpins();
    syncAvailabilityUi();
    window.requestAnimationFrame(() => particleFx?.resize());
    try {
      localStorage.setItem(realmStorageKey(), key);
    } catch {}
  }

  function updateSlotsUrl({ push = false } = {}) {
    const url = new URL(window.location.href);
    url.searchParams.delete("machine");
    url.searchParams.delete("game");
    if (slotsView === "gallery") {
      url.searchParams.delete("theme");
      url.searchParams.delete("wheel");
    } else {
      url.searchParams.set("theme", activeRealm);
      if (activeMachine().isLuckyOriginal && fortuneCheck?.checked) {
        url.searchParams.set("wheel", "1");
      } else {
        url.searchParams.delete("wheel");
      }
    }
    if (push) {
      window.history.pushState({ slotsView, realm: activeRealm }, "", url);
    } else {
      window.history.replaceState(window.history.state, "", url);
    }
  }

  function syncSlotsView(view, { pushHistory = false, updateUrl = true } = {}) {
    slotsView = view === "stage" ? "stage" : "gallery";
    document.body.dataset.slotsView = slotsView;
    if (slotsView === "gallery") {
      renderGalleryCards();
    }
    if (updateUrl) {
      updateSlotsUrl({ push: pushHistory });
    }
  }

  function enterMachine(realmKey, { pushHistory = true, updateUrl = true } = {}) {
    enterSlotImmersive();
    showSlotSplash(realmKey);
    if (spinning) return;
    setRealm(realmKey);
    syncSlotsView("stage", { pushHistory, updateUrl });
    window.requestAnimationFrame(() => particleFx?.resize());
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  function returnToSlotsLobby({ pushHistory = true } = {}) {
    // Prevent exiting to lobby if a spin is in progress
    if (spinning) {
      if (winReadoutEl) {
        winReadoutEl.className = "club-win-readout loss";
        if (resultTextEl) {
          resultTextEl.textContent = "Finish the current spin before returning to Slots Lobby.";
        }
      }
      return;
    }

    // Exit immersive mode if active
    exitSlotImmersive();

    // Reset auto-spin state and close active panels
    resetAutoSpinState();
    closeActivePanel();

    // Toggle fullscreen off if currently active
    if (document.body.classList.contains("club-fullscreen")) {
      void toggleFullscreen(false);
    }

    // Sync to slots lobby view
    syncSlotsView("gallery", { pushHistory, updateUrl: true });

    // Scroll to top with appropriate behavior based on reduced motion preference
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  function stopColumn(col) {
    if (!columnTimers[col]) return;
    clearInterval(columnTimers[col]);
    columnTimers[col] = null;
    if (targetReels?.[col]) columnsState[col] = [...targetReels[col]];
    stopButtons[col].disabled = true;

    let scatterHype = false;
    if (activeRealm === "tenochtitlan") {
      let stoppedScatters = 0;
      for (let c = 0; c <= col; c += 1) {
        if (!columnTimers[c] && columnsState[c]?.includes("scatter")) stoppedScatters += 1;
      }
      scatterHype = stoppedScatters >= 2;
    }
    const hype = scatterHype || (col >= 1 && columnsState[0][1] === columnsState[col][1]);
    audio.playReelStop(col, hype);

    if (columnTimers.every((t) => t === null) && targetOutcome) {
      clearScheduledTimers();
      handleRevealComplete(targetOutcome);
    } else {
      const locked = targetOutcome?._feverShown ? new Set([0, 1]) : new Set();
      updateReelColumn(col, new Set(), new Set(), locked);
      const colEl = reelGridEl.children[col];
      if (colEl) {
        colEl.classList.remove("is-anticipation");
        colEl.classList.add("is-landing");
        setTimeout(() => colEl.classList.remove("is-landing"), 340);
      }
      if (hype && col < 4 && columnTimers[col + 1]) {
        reelGridEl.children[col + 1]?.classList.add("is-anticipation");
      }
    }
  }

  function slamAllColumns() {
    clearScheduledTimers();
    audio.stopSpinAmbience?.();
    for (let c = 0; c < 5; c += 1) {
      if (columnTimers[c]) {
        clearInterval(columnTimers[c]);
        columnTimers[c] = null;
        if (targetReels?.[c]) columnsState[c] = [...targetReels[c]];
        stopButtons[c].disabled = true;
      }
      reelGridEl.children[c]?.classList.remove("is-anticipation");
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
      updateReelColumn(0, new Set(), new Set(), locked);
      updateReelColumn(1, new Set(), new Set(), locked);
      const rowsCount = activeRowCount();
      const symbolPool = machineSymbolPool();
      for (let c = 2; c < 5; c += 1) {
        stopButtons[c].disabled = false;
        columnTimers[c] = setInterval(() => {
          columnsState[c] = Array.from(
            { length: rowsCount },
            () => symbolPool[Math.floor(Math.random() * symbolPool.length)],
          );
          updateReelColumn(c, new Set(), new Set(), locked);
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

  function resetVarianceSpinButton() {
    if (!varianceSpinBtn) return;
    varianceSpinBtn.textContent = "SPIN";
    varianceSpinBtn.classList.remove("is-stop-ready");
  }

  function finalizeSpin(data) {
    clearScheduledTimers();
    clearColumnIntervals();
    audio.stopSpinAmbience?.();
    for (let c = 0; c < 5; c += 1) {
      reelGridEl.children[c]?.classList.remove("is-anticipation");
    }
    spinning = false;
    slamBtn.disabled = true;
    resetVarianceSpinButton();

    if (Array.isArray(data.result?.nextFrozenWilds)) {
      frozenWilds = data.result.nextFrozenWilds.map((col) =>
        Array.from({ length: 3 }, (_, r) => Boolean(col?.[r])),
      );
    }

    const rowsCount = activeRowCount();
    const linesCount = activePaylineCount();
    const winCoords = new Set();
    for (const win of data.result?.paylines || []) {
      for (let c = 0; c < win.symbols; c += 1) {
        winCoords.add(`${c}-${win.rows[c]}`);
      }
    }
    const scatterCoords = new Set();
    const hasScatterFeature =
      activeRealm === "pirate"
      || activeRealm === "jungle"
      || activeRealm === "norse"
      || activeRealm === "tenochtitlan"
      || activeMachine().isVariance;
    if (hasScatterFeature && (data.result?.scatterPayout || 0) > 0) {
      const scatterSym = activeRealm === "pirate"
        ? "WATERMELON"
        : activeRealm === "tenochtitlan"
          ? "scatter"
          : "SCATTER";
      for (let c = 0; c < 5; c += 1) {
        for (let r = 0; r < rowsCount; r += 1) {
          if (columnsState[c][r] === scatterSym) scatterCoords.add(`${c}-${r}`);
        }
      }
    }
    const stackedCols = new Set(Array.isArray(data.result?.expandedWildCols) ? data.result.expandedWildCols : []);

    renderReels(winCoords, scatterCoords, new Set(), stackedCols);
    drawWinningPaylines(data.result?.paylines || []);
    if (!activeMachine().isVariance && !activeMachine().supportsFrozenWilds) {
      renderBonusBoard(data.result?.bonusGrid, data.result?.bonusLines || []);
    }

    const boostMult = Math.max(
      data.result?.varianceMultiplier || 1,
      data.result?.fortuneWheel?.multiplier || 1,
      data.result?.freeSpinMultiplier || 1,
    );
    const hasNewFrozenWild = activeRealm === "tenochtitlan" && frozenWilds.flat().some(Boolean);
    if (stackedCols.size > 0 || hasNewFrozenWild) {
      cabinetEl.classList.add("has-wild-surge");
      audio.playWildExpand?.();
    }
    if (scatterCoords.size > 0) {
      cabinetEl.classList.add("has-scatter-burst");
      audio.playScatterChime?.();
    }
    if (boostMult > 1) {
      cabinetEl.classList.add("has-mult-surge");
      audio.playMultiplierSurge?.(boostMult);
    }

    balance = data.balance;
    balanceLoaded = true;
    shell?.setBalance(balance, { broadcast: true });
    sessionNetCredits += data.net;
    sessionSpinCount += 1;
    sessionLastWinCredits = Math.max(0, Number(data.payout) || 0);
    if (typeof data.streak === "number") streak = data.streak;
    if (typeof data.freeSpinsRemaining === "number") freeSpins = data.freeSpinsRemaining;

    refreshMoneyDisplay();
    updateHeatAndFreeSpins();
    syncAvailabilityUi();

    let lvScattersSeen = 0;
    if (activeRealm === "loungevault") {
      for (let c = 0; c < 5; c += 1) {
        for (let r = 0; r < rowsCount; r += 1) {
          if (columnsState[c]?.[r] === "SCATTER") lvScattersSeen += 1;
        }
      }
      updateLoungeVaultBonusMeter(lvScattersSeen);
    }

    const unlockedIds = ["first-spark"];
    if (data.payout > 0) {
      winReadoutEl.className = "club-win-readout win";
      resultTextEl.textContent = `${data.wasFreeSpin ? "[FREE SPIN] " : ""}${data.result?.message || "Winner!"}`;
      if (varianceLuckMsgEl) {
        varianceLuckMsgEl.textContent = activeRealm === "loungevault"
          ? `WIN: ${formatDisplayValue(data.payout, activeCurrency)}`
          : `WON +${data.payout.toLocaleString("en-US")} (${formatDisplayValue(data.payout, activeCurrency)})`;
        varianceLuckMsgEl.classList.add("is-win");
      }
      animateMoneyCounter(data.payout);
      pushWinLog(data);

      unlockedIds.push("crossword-cipher");
      if (streak >= 2) unlockedIds.push("crystal-die");
      if (streak >= 3) unlockedIds.push("dealer-medallion", "royal-seal");
      if (data.payout >= 100 || balance >= 1500) unlockedIds.push("sovereign-crown");

      const isJackpot = Boolean(data.result?.jackpot?.tier);
      const totalBet = lineBet * activePaylineCnt;
  const isBig = data.payout >= totalBet * 5;
      if (activeRealm === "loungevault") {
        const hostMult = Math.max(1, Number(data.result?.hostMultiplier || data.result?.varianceMultiplier || 1));
        const hostState = data.result?.vipHostState || (isBig || isJackpot || hostMult >= 5 ? "bigwin" : "win");
        setLoungeVaultHostState(hostState);
        if (lvMultBadgeEl) {
          lvMultBadgeEl.textContent = `MULTIPLIER ${hostMult}×!`;
          lvMultBadgeEl.classList.toggle("is-active", hostMult > 1 || stackedCols.size > 0);
        }
        if (lvHostStatusEl) {
          lvHostStatusEl.textContent = isJackpot
            ? `${data.result.jackpot.tier} VAULT JACKPOT!`
            : hostMult > 1
              ? `ACTIVE · ${hostMult}× MULTIPLIER`
              : "Winner in the Lounge!";
        }
        if (lvHostSubEl) {
          lvHostSubEl.textContent = `+${formatDisplayValue(data.payout, activeCurrency)} settled across 40 lines`;
        }
        if (lvTopPillEl) {
          const bestWin = data.result?.paylines?.[0];
          lvTopPillEl.textContent = isJackpot
            ? `${data.result.jackpot.tier} JACKPOT HIT!`
            : bestWin?.symbols >= 5
              ? `5 OF A KIND! ${bestWin.symbol}!`
              : hostMult >= 5
                ? `MIDNIGHT WILDS · ${hostMult}× SURGE!`
                : "LOUNGE VAULT 777 · WINNER!";
        }
        if (lvBottomPillEl) {
          lvBottomPillEl.textContent = (data.result?.freeSpinsAwarded || 0) > 0
            ? `ROYAL COCKTAIL SPINS TRIGGERED · +${data.result.freeSpinsAwarded} FREE SPINS!`
            : `MIDNIGHT WILDS · ${hostMult}× MULTIPLIER ACTIVE · ${freeSpins} FREE SPINS`;
        }
        if (lvWinBannerEl && (isBig || isJackpot || hostMult >= 5 || (data.result?.freeSpinsAwarded || 0) > 0)) {
          if (lvWinCrestEl) {
            lvWinCrestEl.innerHTML = lvCrestSvg();
          }
          if (lvWinTitleEl) {
            lvWinTitleEl.textContent = isJackpot
              ? `${data.result.jackpot.tier} JACKPOT!`
              : hostMult >= 5
                ? `MEGA WIN!`
                : (data.result?.freeSpinsAwarded || 0) > 0
                  ? "FREE SPINS!"
                  : "BIG WIN!";
          }
          if (lvWinDetailEl) {
            lvWinDetailEl.textContent = `+${formatDisplayValue(data.payout, activeCurrency)}${data.result?.freeSpinsAwarded ? ` · +${data.result.freeSpinsAwarded} FREE SPINS` : ""}`;
          }
          lvWinBannerEl.hidden = false;
        }
      }
      cabinetEl.dataset.realmFx = isJackpot
        ? "jackpot"
        : stackedCols.size > 0
          ? "wild"
          : scatterCoords.size > 0
            ? "scatter"
            : boostMult > 1
              ? "surge"
              : "win";
      audio.playWinFanfare({
        big: isBig,
        wheel: Boolean(data.result?.fortuneWheel?.triggered),
        jackpot: isJackpot,
      });
      particleFx?.burst(isJackpot ? "bonus" : isBig ? "bigwin" : "win");
      ambience?.pulse();

      if (isJackpot || isBig) {
        spawnCoinShower(isJackpot ? 18 : 12);
        takeoverFx?.triggerTakeover({ preset: "bonus", intensity: isJackpot ? 0.95 : 0.72 });
      }
      if (data.result?.fortuneWheel?.triggered) {
        showBonusWheel(data.result.fortuneWheel);
      }
    } else {
      winReadoutEl.className = "club-win-readout loss";
      resultTextEl.textContent = data.result?.message || "Spin again to build your Hot Streak!";
      if (varianceLuckMsgEl) {
        varianceLuckMsgEl.textContent = "GOOD LUCK";
        varianceLuckMsgEl.classList.remove("is-win");
      }
      if (activeRealm === "loungevault") {
        setLoungeVaultHostState("idle");
        if (lvMultBadgeEl) {
          lvMultBadgeEl.textContent = "MULTIPLIER 1×";
          lvMultBadgeEl.classList.remove("is-active");
        }
        if (lvHostStatusEl) lvHostStatusEl.textContent = "Midnight Wilds Ready";
        if (lvHostSubEl) lvHostSubEl.textContent = "Stacked Wilds on reels 2–4 boost lines up to 10×";
        if (lvTopPillEl) lvTopPillEl.textContent = "LOUNGE VAULT 777 · 40 LINES";
        if (lvBottomPillEl) {
          lvBottomPillEl.textContent = freeSpins > 0
            ? `ROYAL COCKTAIL SPINS · ${freeSpins} FREE SPINS READY!`
            : "MIDNIGHT WILDS ACTIVE · REELS 2–4 STACKED WILDS";
        }
      }
      winAmountEl.hidden = true;
      audio.playLossThud();
    }

    if ((data.result?.bonusLines || []).length > 0) {
      bonusStatusEl.textContent = `Matched ${data.result.bonusLines.join(", ")} (+${formatDisplayValue(data.result.bonusPayout, activeCurrency)})`;
      unlockedIds.push("crossword-cipher");
    } else if (activeMachine().supportsFrozenWilds) {
      const lockedCount = frozenWilds.flat().filter(Boolean).length;
      bonusStatusEl.textContent = lockedCount > 0
        ? `${lockedCount} Quetzalcoatl Wild${lockedCount === 1 ? "" : "s"} frozen for next spin!`
        : "20 Fixed Lines · Land Quetzalcoatl Wild to freeze 1 spin.";
    } else if (activeMachine().isVariance) {
      bonusStatusEl.textContent = `40/25/30-line 5×4 Cabinet · ${linesCount} Active Lines`;
    } else {
      bonusStatusEl.textContent = "No 3×3 puzzle row/column this spin.";
    }
    unlockArtifacts(unlockedIds);

    targetOutcome = null;
    targetReels = null;

    const canAffordNext = balance >= lineBet * linesCount;
    const canUseFreeNext = !activeMachine().isLuckyOriginal && freeSpins > 0;
    if (autoRemaining > 0 && !isActiveMachinePaused() && (canAffordNext || canUseFreeNext)) {
      autoRemaining -= 1;
      autoBtn.textContent = autoRemaining > 0 ? `Stop Auto (${autoRemaining})` : "Auto ×5";
      if (varianceAutoBtn) {
        varianceAutoBtn.textContent = autoRemaining > 0 ? `STOP (${autoRemaining})` : "AUTO";
        varianceAutoBtn.setAttribute("aria-pressed", String(autoRemaining > 0));
      }
      if (autoRemaining > 0) {
        if (!wheelOverlayEl.hidden) {
          pendingAutoAfterWheel = true;
        } else {
          autoNextTimer = setTimeout(() => {
            autoNextTimer = null;
            if (autoRemaining > 0 && !spinning && wheelOverlayEl.hidden) {
              const useFree = balance < lineBet * activePaylineCount() && !activeMachine().isLuckyOriginal && freeSpins > 0;
              launchSpin(useFree);
            }
          }, turboMode ? 260 : 680);
        }
      } else {
        autoBtn.setAttribute("aria-pressed", "false");
      }
    } else if (autoRemaining > 0) {
      resetAutoSpinState();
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

    const linesCount = activePaylineCount();
    const rowsCount = activeRowCount();
    const symbolPool = machineSymbolPool();
    const totalBet = lineBet * linesCount;
    if (!useFreeSpin && balance < totalBet) {
      winReadoutEl.className = "club-win-readout loss";
      resultTextEl.textContent = shell?.isAuthenticated?.()
        ? `Not enough bankroll for a ${formatDisplayValue(totalBet, activeCurrency)} spin (${totalBet} cr). Lower stake or refill in Wallet!`
        : `Not enough demo credits for a ${formatDisplayValue(totalBet, activeCurrency)} spin (${totalBet} cr). Lower stake or click Reset Demo Credits.`;
      resetAutoSpinState();
      syncAvailabilityUi();
      return;
    }

    clearScheduledTimers();
    clearColumnIntervals();
    spinning = true;
    spinBtn.disabled = true;
    freeSpinBtn.disabled = true;
    autoBtn.disabled = true;
    slamBtn.disabled = true;
    if (varianceSpinBtn) {
      varianceSpinBtn.disabled = true;
      resetVarianceSpinButton();
    }
    if (varianceFreeSpinBtn) varianceFreeSpinBtn.disabled = true;
    if (varianceAutoBtn) varianceAutoBtn.disabled = true;
    if (varianceLuckMsgEl) {
      varianceLuckMsgEl.textContent = "SPINNING…";
      varianceLuckMsgEl.classList.remove("is-win");
    }
    if (activeRealm === "loungevault") {
      if (lvTopPillEl) lvTopPillEl.textContent = useFreeSpin ? "ROYAL COCKTAIL FREE SPIN!" : "SPINNING REELS…";
      setLoungeVaultHostState("idle");
    }
    targetReels = null;
    targetOutcome = null;
    clearPaylines();
    winAmountEl.hidden = true;
    winReadoutEl.className = "club-win-readout";
    resultTextEl.textContent = useFreeSpin
      ? `Launching FREE BONUS SPIN on ${MACHINES[activeRealm].title}…`
      : `Spinning ${MACHINES[activeRealm].title} for ${formatDisplayValue(totalBet, activeCurrency)}…`;

    audio.playSpinLaunch();
    audio.startSpinAmbience?.(activeRealm, { turbo: turboMode });
    particleFx?.burst("spin");

    let tickCounter = 0;
    for (let c = 0; c < 5; c += 1) {
      stopButtons[c].disabled = true;
      columnTimers[c] = setInterval(() => {
        columnsState[c] = Array.from(
          { length: rowsCount },
          (_, r) => (
            activeRealm === "tenochtitlan" && frozenWilds[c]?.[r]
              ? "wild"
              : symbolPool[Math.floor(Math.random() * symbolPool.length)]
          ),
        );
        updateReelColumn(c);
        if (c === 0 && tickCounter % 2 === 0) audio.playReelTick(tickCounter % 5);
        tickCounter += 1;
      }, turboMode ? 45 : 75);
    }

    // Use pending spin data for idempotent retries; generate fresh UUID only if no pending spin
    const requestId = pendingSpinData?.requestId || crypto.randomUUID();
    const idempotencyKey = pendingSpinData?.idempotencyKey || requestId;

    // Store pending spin data for retry if error occurs
    pendingSpinData = { requestId, idempotencyKey };

    try {
      const response = await fetch("/api/play", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: activeServerGameId(),
          bet: lineBet,
          fortune: fortuneCheck.checked,
          currency: serverApiCurrency(activeCurrency),
          useFreeSpin: activeMachine().isLuckyOriginal ? false : useFreeSpin,
          requestId,
          idempotencyKey,
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || `Spin failed (HTTP ${response.status}).`);

      targetReels = payload.result.initialReels || payload.result.reels;
      targetOutcome = payload;
      slamBtn.disabled = false;
      if (varianceSpinBtn) {
        varianceSpinBtn.disabled = false;
        varianceSpinBtn.textContent = "STOP";
        varianceSpinBtn.classList.add("is-stop-ready");
      }
      for (let c = 0; c < 5; c += 1) stopButtons[c].disabled = false;

      const baseDelay = turboMode ? 200 : 1350;
      const stepDelay = turboMode ? 110 : 420;
      for (let c = 0; c < 5; c += 1) {
        const tid = setTimeout(() => stopColumn(c), baseDelay + c * stepDelay);
        autoStopTimers.push(tid);
      }
    } catch (error) {
      // Do NOT reset spinning or reels yet - keep pending spin data
      // so a true retry reuses the same requestId and idempotencyKey
      clearScheduledTimers();
      clearColumnIntervals();
      audio.stopSpinAmbience?.();
      renderReels();
      // spinning stays true so user cannot immediately spin again
      // slamBtn stays disabled until settlement completes
      if (varianceLuckMsgEl) varianceLuckMsgEl.textContent = "CHECKING…";
      resultTextEl.textContent = "Checking last spin settlement…";
      winReadoutEl.className = "club-win-readout";
      // pendingSpinData is preserved for retry with same identifiers
      if (varianceLuckMsgEl) varianceLuckMsgEl.classList.add("is-checking");
    }
  }

  async function loadInitialState() {
    if (inFlightStateLoad) return inFlightStateLoad;
    inFlightStateLoad = (async () => {
      try {
        if (shell?.refreshBalance && !shell.getAuthState?.()?.known) {
          await shell.refreshBalance();
        }
        const [progressRes, lobbyRes] = await Promise.all([
          fetch("/api/slots/progress", { credentials: "same-origin", cache: "no-store" }),
          fetch("/api/lobby-config", { credentials: "same-origin", cache: "no-store" }).catch(() => null),
        ]);
        const data = await progressRes.json().catch(() => ({}));
        if (!progressRes.ok || typeof data.balance !== "number") {
          throw new Error(data.error || `Could not sync bankroll (HTTP ${progressRes.status}).`);
        }
        balance = data.balance;
        balanceLoaded = true;
        shell?.setBalance(balance);
        streak = data.slotProgress?.streak ?? 0;
        freeSpins = data.slotProgress?.freeSpins ?? 0;
        const tenochState = data.slotProgress?.machineStates?.["tenochtitlan-sun-stone"]?.frozenWilds;
        frozenWilds = Array.isArray(tenochState)
          ? tenochState.map((col) => Array.from({ length: 3 }, (_, r) => Boolean(col?.[r])))
          : Array.from({ length: 5 }, () => [false, false, false]);
        if (activeRealm === "tenochtitlan") {
          renderReels();
        }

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
      } catch (error) {
        if (!balanceLoaded) {
          balanceMoneyEl.textContent = "Offline";
        }
        winReadoutEl.className = "club-win-readout loss";
        resultTextEl.textContent = error?.message || "Could not connect to game server. Reload to try again.";
        syncAvailabilityUi();
      } finally {
        document.body?.classList?.remove?.("auth-loading");
        inFlightStateLoad = null;
      }
    })();
    return inFlightStateLoad;
  }

  shell?.onChange(({ currency, balance: syncedBalance, authChanged }) => {
    const currencyChanged = currency !== activeCurrency;
    activeCurrency = currency;
    if (authChanged) {
      sessionNetCredits = 0;
      frozenWilds = Array.from({ length: 5 }, () => [false, false, false]);
      if (winLogEl) {
        winLogEl.innerHTML = '<li class="empty-log">Your big hits and jackpots appear here.</li>';
      }
      renderArtifacts();
      if (!spinning) {
        if (!shell?.isAuthenticated?.()) {
          balance = null;
          balanceLoaded = false;
        }
        void loadInitialState();
      }
    } else if (typeof syncedBalance === "number" && !spinning) {
      balance = syncedBalance;
      balanceLoaded = true;
      syncAvailabilityUi();
    }
    refreshMoneyDisplay({ animate: !currencyChanged && !authChanged });
    if (currencyChanged) {
      audio.unlockAndPlay();
      audio.playChipClick();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      audio.stopSpinAmbience?.();
    } else if (document.visibilityState === "visible" && !spinning) {
      void loadInitialState();
    }
  });

  for (const btn of realmButtons) {
    btn.addEventListener("click", () => {
      audio.unlockAndPlay();
      audio.playChipClick();
      enterMachine(btn.dataset.realmBtn, { pushHistory: true });
    });
  }

  for (const card of galleryCards) {
    card.addEventListener("click", () => {
      audio.unlockAndPlay();
      audio.playChipClick();
      enterMachine(card.dataset.galleryMachine, { pushHistory: true });
    });
  }

  for (const tab of galleryFilterTabs) {
    tab.addEventListener("click", () => {
      audio.unlockAndPlay();
      audio.playChipClick();
      setGalleryFilter(tab.dataset.slotsFilter || "all");
    });
  }

  gallerySearchEl?.addEventListener("input", renderGalleryCards);

  backToLobbyBtn?.addEventListener("click", () => {
    audio.unlockAndPlay();
    audio.playChipClick();
    returnToSlotsLobby({ pushHistory: true });
  });

  fsLobbyBtn?.addEventListener("click", () => {
    audio.unlockAndPlay();
    audio.playChipClick();
    returnToSlotsLobby({ pushHistory: true });
  });

  for (const btn of returnLobbyBtns) {
    btn.addEventListener("click", () => {
      audio.unlockAndPlay();
      audio.playChipClick();
      returnToSlotsLobby({ pushHistory: true });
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

  function syncAudioToggleUi() {
    const soundOn = audio.isEnabled();
    const musicOn = audio.isMusicEnabled();
    if (musicToggleBtn) {
      musicToggleBtn.classList.toggle("active", musicOn);
      musicToggleBtn.setAttribute("aria-pressed", String(musicOn));
      musicToggleBtn.textContent = `Music: ${musicOn ? "On" : "Off"}`;
    }
    if (soundToggleBtn) {
      soundToggleBtn.classList.toggle("active", soundOn);
      soundToggleBtn.setAttribute("aria-pressed", String(soundOn));
      soundToggleBtn.textContent = `Audio: ${soundOn ? "On" : "Off"}`;
    }
    if (varianceMuteBtn) {
      varianceMuteBtn.textContent = soundOn ? "🔊" : "🔇";
      varianceMuteBtn.setAttribute("aria-pressed", String(!soundOn));
    }
  }

  trackSelect.value = audio.getTrack();
  volumeSlider.value = String(Math.round(audio.getVolume() * 100));
  volumeOut.textContent = `${volumeSlider.value}%`;
  syncAudioToggleUi();

  trackSelect.addEventListener("change", () => {
    audio.unlockAndPlay();
    audio.setTrack(trackSelect.value);
    ambience?.pulse();
  });

  musicToggleBtn.addEventListener("click", () => {
    audio.unlockAndPlay();
    audio.setMusicEnabled(!audio.isMusicEnabled());
    syncAudioToggleUi();
  });

  soundToggleBtn.addEventListener("click", () => {
    const next = !audio.isEnabled();
    audio.setEnabled(next);
    syncAudioToggleUi();
    if (next) audio.playChipClick();
  });

  varianceMuteBtn?.addEventListener("click", () => {
    soundToggleBtn.click();
  });

  volumeSlider.addEventListener("input", () => {
    const pct = Number(volumeSlider.value);
    volumeOut.textContent = `${pct}%`;
    audio.setVolume(pct / 100);
  });

  function syncTurboAndWheelUi() {
    if (fsTurboSyncBtn) {
      fsTurboSyncBtn.classList.toggle("active", turboMode);
      fsTurboSyncBtn.setAttribute("aria-pressed", String(turboMode));
      fsTurboSyncBtn.textContent = `Turbo: ${turboMode ? "On" : "Off"}`;
    }
    if (varianceTurboBtn) {
      varianceTurboBtn.classList.toggle("active", turboMode);
      varianceTurboBtn.setAttribute("aria-pressed", String(turboMode));
      varianceTurboBtn.textContent = turboMode ? "⚡ TURBO ON" : "⚡ TURBO";
    }
    if (fsWheelSyncBtn && fortuneCheck) {
      const wheelOn = Boolean(fortuneCheck.checked);
      fsWheelSyncBtn.classList.toggle("active", wheelOn);
      fsWheelSyncBtn.setAttribute("aria-pressed", String(wheelOn));
      fsWheelSyncBtn.textContent = `Bonus Wheel: ${wheelOn ? "+Odds" : "Standard"}`;
    }
  }

  turboBtn.addEventListener("click", () => {
    turboMode = !turboMode;
    turboBtn.classList.toggle("active", turboMode);
    turboBtn.setAttribute("aria-pressed", String(turboMode));
    turboBtn.textContent = `Turbo: ${turboMode ? "On" : "Off"}`;
    syncTurboAndWheelUi();
  });

  fortuneCheck?.addEventListener("change", () => {
    syncTurboAndWheelUi();
    syncAvailabilityUi();
    if (slotsView === "stage") updateSlotsUrl({ push: false });
  });
  fsTurboSyncBtn?.addEventListener("click", () => turboBtn.click());
  varianceTurboBtn?.addEventListener("click", () => turboBtn.click());
  varianceInfoBtn?.addEventListener("click", () => setActivePanel("widgets"));
  lvRulesBtn?.addEventListener("click", () => setActivePanel("widgets"));
  fsWheelSyncBtn?.addEventListener("click", () => {
    if (!fortuneCheck) return;
    fortuneCheck.checked = !fortuneCheck.checked;
    syncTurboAndWheelUi();
    syncAvailabilityUi();
    if (slotsView === "stage") updateSlotsUrl({ push: false });
  });

  spinBtn.addEventListener("click", () => launchSpin(false));
  varianceSpinBtn?.addEventListener("click", () => {
    if (spinning && targetOutcome) slamAllColumns();
    else launchSpin(false);
  });
  freeSpinBtn.addEventListener("click", () => launchSpin(true));
  varianceFreeSpinBtn?.addEventListener("click", () => launchSpin(true));

  function setLineBetValue(nextVal) {
    const clamped = Math.max(1, Math.min(10, Math.round(Number(nextVal) || 1)));
    lineBet = clamped;
    for (const b of wagerButtons) {
      const active = Number(b.dataset.lineBet) === clamped;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    }
    audio.unlockAndPlay();
    audio.playChipClick();
    refreshMoneyDisplay();
  }

  varianceBetMinusBtn?.addEventListener("click", () => setLineBetValue(lineBet - 1));
  varianceBetPlusBtn?.addEventListener("click", () => setLineBetValue(lineBet + 1));
  varianceMaxBetBtn?.addEventListener("click", () => setLineBetValue(10));

  async function handleGuestRefill(triggerBtn) {
    if (spinning) return;
    if (triggerBtn) triggerBtn.disabled = true;
    try {
      const res = await fetch("/api/guest/refill", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not reset demo credits.");
      balance = data.balance;
      balanceLoaded = true;
      shell?.setBalance(balance);
      refreshMoneyDisplay();
      syncAvailabilityUi();
      winReadoutEl.className = "club-win-readout win";
      resultTextEl.textContent = "Demo credits reset to 1,000. Spin when ready!";
    } catch (error) {
      winReadoutEl.className = "club-win-readout loss";
      resultTextEl.textContent = error.message || "Could not reset demo credits.";
    } finally {
      if (triggerBtn) triggerBtn.disabled = false;
    }
  }

  guestRefillBtn?.addEventListener("click", () => handleGuestRefill(guestRefillBtn));
  varianceGuestRefillBtn?.addEventListener("click", () => handleGuestRefill(varianceGuestRefillBtn));
  slamBtn.addEventListener("click", slamAllColumns);

  function toggleAutoSpin() {
    if (autoRemaining > 0) {
      resetAutoSpinState();
      return;
    }
    autoRemaining = 5;
    autoBtn.textContent = "Stop Auto (5)";
    autoBtn.setAttribute("aria-pressed", "true");
    if (varianceAutoBtn) {
      varianceAutoBtn.textContent = "STOP (5)";
      varianceAutoBtn.setAttribute("aria-pressed", "true");
    }
    if (!spinning) launchSpin(false);
  }

  autoBtn.addEventListener("click", toggleAutoSpin);
  varianceAutoBtn?.addEventListener("click", toggleAutoSpin);

  function closeWheelOverlay() {
    if (wheelModalTimer) {
      clearTimeout(wheelModalTimer);
      wheelModalTimer = null;
    }
    wheelOverlayEl.hidden = true;
    if (pendingAutoAfterWheel && autoRemaining > 0 && !spinning && !isActiveMachinePaused()) {
      pendingAutoAfterWheel = false;
      autoNextTimer = setTimeout(() => {
        autoNextTimer = null;
        if (autoRemaining > 0 && !spinning && wheelOverlayEl.hidden) {
          const useFree = balance < lineBet * activePaylineCount() && !activeMachine().isLuckyOriginal && freeSpins > 0;
          launchSpin(useFree);
        }
      }, turboMode ? 240 : 480);
    } else {
      pendingAutoAfterWheel = false;
    }
  }

  wheelCloseBtn.addEventListener("click", closeWheelOverlay);

  let activeFsPanel = null;
  let usedNativeFullscreen = false;

  function setActivePanel(panelName) {
    activeFsPanel = activeFsPanel === panelName ? null : panelName;
    if (activeFsPanel) {
      document.body.dataset.fsPanel = activeFsPanel;
    } else {
      delete document.body.dataset.fsPanel;
    }
    if (machinesDropdownEl) {
      machinesDropdownEl.hidden = activeFsPanel !== "machines";
    }
    if (panelBackdropEl) {
      panelBackdropEl.hidden = !activeFsPanel;
    }
    for (const btn of panelToggleBtns) {
      const isOpen = btn.dataset.panelToggle === activeFsPanel;
      btn.setAttribute("aria-expanded", String(isOpen));
    }
  }

  function closeActivePanel() {
    if (!activeFsPanel) return;
    activeFsPanel = null;
    delete document.body.dataset.fsPanel;
    if (machinesDropdownEl) machinesDropdownEl.hidden = true;
    if (panelBackdropEl) panelBackdropEl.hidden = true;
    for (const btn of panelToggleBtns) {
      btn.setAttribute("aria-expanded", "false");
    }
  }

  function setFullscreenActive(next) {
    const active = Boolean(next);
    document.body.classList.toggle("club-fullscreen", active);
    for (const btn of fullscreenBtns) {
      btn.setAttribute("aria-pressed", String(active));
    }
    if (!active) {
      closeActivePanel();
    }
    refreshMoneyDisplay();
    window.requestAnimationFrame(() => particleFx?.resize());
  }

  function enterSlotImmersive() {
    if (document.body.classList.contains("immersive-game")) return;
    document.body.classList.add("immersive-game");
    setFullscreenActive(true);
    if (exitToLobbyBtn) exitToLobbyBtn.hidden = false;
  }

  function exitSlotImmersive() {
    if (!document.body.classList.contains("immersive-game")) return;
    document.body.classList.remove("immersive-game");
    setFullscreenActive(false);
    if (exitToLobbyBtn) exitToLobbyBtn.hidden = true;
    if (typeof takeoverFx !== "undefined") takeoverFx.stop();
  }

  function showSlotSplash(realmKey) {
    if (!gameSplash) return;
    const machine = MACHINES[realmKey];
    const title = machine ? machine.title : "Slot Machine";
    const kicker = machine ? machine.kicker : "Slot Machine";
    if (splashTitle) splashTitle.textContent = title;
    if (splashTagline) splashTagline.textContent = kicker;
    if (splashCue) splashCue.textContent = "Loading cabinet artwork…";
    gameSplash.hidden = false;
    slotSplashHidden = false;
    slotSplashShown = true;
    gameSplash.classList.add("splash-visible");
    if (typeof takeoverFx !== "undefined") {
      takeoverFx.triggerTakeover({ preset: "ambient", intensity: 0.6 });
    }
    window.setTimeout(hideSlotSplash, 1100);
  }

  function hideSlotSplash() {
    if (slotSplashHidden || !slotSplashShown || !gameSplash) return;
    slotSplashHidden = true;
    if (typeof takeoverFx !== "undefined") takeoverFx.stop();
    gameSplash.classList.remove("splash-visible");
    gameSplash.classList.add("splash-exit");
    window.setTimeout(() => {
      gameSplash.hidden = true;
      gameSplash.classList.remove("splash-exit");
    }, 400);
  }

  async function toggleFullscreen(forceState = null) {
    const next = forceState === null
      ? !document.body.classList.contains("club-fullscreen")
      : Boolean(forceState);
    setFullscreenActive(next);
    if (next) {
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
          usedNativeFullscreen = true;
        }
        const isMobileViewport =
          window.matchMedia?.("(pointer: coarse)")?.matches ||
          window.innerWidth <= 960;
        if (usedNativeFullscreen && isMobileViewport && screen.orientation?.lock) {
          await screen.orientation.lock("landscape").catch(() => {});
        }
      } catch {
        usedNativeFullscreen = false;
      }
      window.setTimeout(() => particleFx?.resize(), 180);
    } else {
      usedNativeFullscreen = false;
      try {
        screen.orientation?.unlock?.();
      } catch {}
      if (document.fullscreenElement && document.exitFullscreen) {
        try {
          await document.exitFullscreen();
        } catch {
          // Ignore fullscreen exit rejections.
        }
      }
    }
  }

  document.addEventListener("fullscreenchange", () => {
    if (usedNativeFullscreen && !document.fullscreenElement && document.body.classList.contains("club-fullscreen")) {
      usedNativeFullscreen = false;
      try {
        screen.orientation?.unlock?.();
      } catch {}
      setFullscreenActive(false);
    }
  });

  for (const btn of fullscreenBtns) {
    btn.addEventListener("click", () => {
      audio.unlockAndPlay();
      void toggleFullscreen();
    });
  }

  fsExitBtn?.addEventListener("click", () => {
    void toggleFullscreen(false);
  });

  for (const btn of panelToggleBtns) {
    btn.addEventListener("click", () => {
      setActivePanel(btn.dataset.panelToggle || null);
    });
  }

  for (const btn of panelCloseBtns) {
    btn.addEventListener("click", closeActivePanel);
  }

  panelBackdropEl?.addEventListener("click", closeActivePanel);

  for (const btn of ddMachineBtns) {
    btn.addEventListener("click", () => {
      if (spinning) return;
      audio.unlockAndPlay();
      audio.playChipClick();
      enterMachine(btn.dataset.ddRealm, { pushHistory: true });
      closeActivePanel();
    });
  }

  window.addEventListener("popstate", () => {
    const nextParams = new URLSearchParams(window.location.search);
    const nextTheme = nextParams.get("theme") || nextParams.get("machine") || nextParams.get("game");
    if (nextTheme && MACHINES[THEME_ALIASES[nextTheme] || nextTheme]) {
      enterMachine(nextTheme, { pushHistory: false, updateUrl: false });
    } else {
      returnToSlotsLobby({ pushHistory: false });
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.code === "Escape") {
      if (!wheelOverlayEl.hidden) {
        closeWheelOverlay();
        return;
      }
      if (activeFsPanel) {
        closeActivePanel();
        return;
      }
      if (document.body.classList.contains("club-fullscreen")) {
        void toggleFullscreen(false);
        return;
      }
    }
    if (
      event.key === "/" &&
      slotsView === "gallery" &&
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "TEXTAREA" &&
      document.activeElement?.tagName !== "SELECT"
    ) {
      event.preventDefault();
      gallerySearchEl?.focus();
      return;
    }
    if (
      event.code === "Space" &&
      (slotsView === "stage" || document.body.classList.contains("club-fullscreen")) &&
      document.activeElement?.tagName !== "BUTTON" &&
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "SELECT"
    ) {
      event.preventDefault();
      if (spinning && targetOutcome) slamAllColumns();
      else if (!spinning) launchSpin(false);
    }
  });

  const params = new URLSearchParams(window.location.search);
  const queryTheme =
    params.get("theme") ||
    params.get("machine") ||
    params.get("game") ||
    (window.location.pathname.includes("cosmic-slots") ? "cosmic" : "");
  const resolvedQueryKey = THEME_ALIASES[queryTheme] || queryTheme;
  const hasExplicitMachine = Boolean(queryTheme && MACHINES[resolvedQueryKey]);
  const wantsFullscreen = params.get("fullscreen") === "1" || params.get("fs") === "1";

  if (queryTheme === "fortune-slots" || params.get("wheel") === "1") {
    if (fortuneCheck) fortuneCheck.checked = true;
  }

  if (hasExplicitMachine || wantsFullscreen) {
    const targetKey = hasExplicitMachine ? resolvedQueryKey : (localStorage.getItem(realmStorageKey()) || "cosmic");
    enterMachine(targetKey, { pushHistory: false, updateUrl: false });
    if (wantsFullscreen) {
      setFullscreenActive(true);
    }
  } else {
    const savedRealm = localStorage.getItem(realmStorageKey());
    setRealm(savedRealm || "cosmic");
    syncSlotsView("gallery", { pushHistory: false, updateUrl: false });
  }
  exitToLobbyBtn?.addEventListener("click", () => {
    returnToSlotsLobby({ pushHistory: true });
  });

  function preloadSlotAssets() {
    // Symbols render from inline SVGs; no network preload required.
  }

  syncTurboAndWheelUi();
  renderArtifacts();
  renderGalleryCards();
  refreshMoneyDisplay();
  updateHeatAndFreeSpins();
  syncAvailabilityUi();
  preloadSlotAssets();
  loadInitialState();
})();

